'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const g = new C('normal','ranger',()=>.73);
g.enter('highlands');
g.enter('mine');
const point = ([x,y])=>({x,y});
const loop = [[285,390],[580,390],[580,800],[285,800],[285,390]];
const deep = [[580,420],[1250,420],[1250,1110],[580,1110],[580,420]];
for(const path of [loop,deep])for(const route of [path,[...path].reverse()]){
  for(let i=1;i<route.length;i++){
    const a=point(route[i-1]),b=point(route[i]);
    assert(g.clearSegment(a,b,23),JSON.stringify([a,b]));
    assert(g.rangedLine(a,b));
    assert(g.route(a,b).length);
  }
}
for(const [a,b] of [[[285,550],[580,550]],[[630,690],[950,690]],[[900,580],[1150,580]],[[800,1220],[1050,1220]]]){
  assert(!g.rangedLine(point(a),point(b)));
  assert(!g.rangedSegment(point(a),point(b)));
}
console.log('PASS mounted clearance and projectile cuts');
const z=g.zone();
const exit=z.npcs.find(n=>n.kind==='exit');
const native=z.enemies.filter(e=>e.guard);
assert.equal(native.length,18);
assert.equal(native.filter(e=>e.mountedCrownRider).length,10);
assert.equal(native.filter(e=>e.ranged).length,9);
assert.equal(g.traps().length,18);
for (const p of [...z.props,...g.traps()]) assert(!g.blocked(p.x,p.y,'mine',12,true),p.id);
for (const [j,e] of native.entries()){
  assert.deepEqual([e.x,e.y],C.rules.arrivalPosts.mine[j]);
  assert(!g.blocked(e.x,e.y,'mine',g.actorRadius(e)));
  assert(Math.hypot(e.x-exit.x,e.y-exit.y)>=600);
  assert([...z.props,...g.traps()].every(p=>Math.hypot(e.x-p.x,e.y-p.y)>=60));
}
for(const goal of [...z.npcs.filter(n=>n.kind==='cage'),...z.enemies,point([301,850]),point([1200,600])]){
  for(const [start,end] of [[exit,goal],[goal,exit]]){
    const actor={x:start.x,y:start.y};
    for(let step=0;step<500&&Math.hypot(actor.x-end.x,actor.y-end.y)>20;step++){
      g.s.time+=.1;
      g.follow(actor,end,300,.1,18);
    }
    assert(Math.hypot(actor.x-end.x,actor.y-end.y)<=20,JSON.stringify([start.id,end.id]));
  }
}
console.log('PASS bare floor, safe posts, every return route');
const old=g.snapshot();
delete old.zones.mine.dungeonSpaceVersion;
Object.assign(old.hero,{x:780,y:650});
const guards=old.zones.mine.enemies.filter(e=>e.guard);
guards[0].hp=0;
guards[1].hp=guards[1].maxHp*.5;
guards[1].hpTarget=guards[1].hp-10; // settled foes reset on snapshot, rolling damage survives
guards[2].hp=guards[2].maxHp*.6;
const migrated=C.restore(old);
assert(!migrated.blocked(migrated.hero.x,migrated.hero.y,'mine',15));
assert.equal(migrated.zone().enemies[2].hp,guards[2].hp);
const packed=C.storageSnapshot(migrated.snapshot());
const again=C.restore(packed);
assert.equal(again.zone().dungeonSpaceVersion,1);
assert.equal(again.zone().props.filter(p=>p.id.startsWith('decor-')).length,38);
assert.deepEqual(again.zone().enemies.filter(e=>e.guard).map(e=>[e.id,e.hp]),guards.map((e,i)=>[e.id,i===2?e.maxHp:e.hp]));
assert.equal(again.zone().enemies[1].hpTarget,guards[1].hpTarget);
again.enter('highlands');
again.enter('mine');
assert.equal(again.zone().enemies.filter(e=>e.guard).length,18);
assert(again.zone().enemies.filter(e=>e.guard).every(e=>e.hp===e.maxHp), "uncleared dungeon resets on actual exit");
console.log('PASS legacy relocation, packed restore and re-entry');
