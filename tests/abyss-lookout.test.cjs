'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const layout = require('../src/prototype/save-layout');
const plan = C.rules.dungeonArchitecture.abyss;
const g = new C('normal', 'paladin', () => .73);
g.enter('frontier');
g.enter('abyss');
const z=g.zone();
{
  const V=require('../src/prototype/visuals');
  const painter=require('../src/prototype/renderer').create({
    getGame:()=>g, Campaign:C, PrototypeVisuals:V,
  });
  const banners=z.props.filter(p=>p.structure==='banner' && !g.abyssSceneryOnly(p));
  assert.deepEqual(banners.map(p=>p.dungeonDistrict),['flight-training','hatchery']);
  for(const p of banners){
    assert.equal(painter.presentEntity(p,'prop').structure,'crown-banner');
    assert.equal(p.structure,'banner','retain the ordered save identity');
  }
  const lamps=zone=>zone.props.filter(p=>p.structure==='hurricane-lantern');
  const positions=zone=>lamps(zone).map(({id,x,y})=>[id,x,y]);
  assert.equal(lamps(z).filter(p=>!p.ownerPracticalLight).length,4);
  assert(lamps(z).some(p=>p.ownerPracticalLight));
  assert(!z.props.some(p=>p.structure==='torch'));
  for(const lamp of lamps(z)){
    assert(!g.abyssSceneryOnly(lamp));
    const [f]=V.lightingFixtures(lamp,{x:10,y:100},2,3);
    assert.equal(f.fixture,'glass');
    assert.equal(f.y,54);
  }
  const old=g.snapshot();
  old.zones.abyss.ownerOccupiedEnvironmentVersion=2;
  for(const p of lamps(old.zones.abyss)){
    p.structure='torch';
    if(p.ownerPracticalLight){p.x+=34;p.y-=34;}
  }
  const updated=C.restore(old);
  assert.deepEqual(positions(updated.zone()),positions(z));
  const roundTrip=C.restore(layout.pack(updated.snapshot(),C));
  assert.deepEqual(positions(roundTrip.zone()),positions(z));
}
const root=plan.world(0,480), mid=plan.world(0,2150);
const west=plan.world(-700,2150), east=plan.world(480,2150);
assert.equal(g.zoneSize(),6480);
const trail=plan.trail.map(p=>plan.world(...p));
assert.deepEqual(trail[1],plan.space.exit);
for(let i=1;i<trail.length;i++)assert(g.clearSegment(trail[i-1],trail[i],24),"wooded descent "+i);
assert.equal(z.enemies.filter(e=>e.guard).length,26);
assert.equal(g.traps().length,18);
for(const p of [...z.enemies,...z.npcs,...z.props,...g.traps()]){
  assert(!g.blocked(p.x,p.y,'abyss',p.hp?g.actorRadius(p):0), p.id || 'trap');
}
assert(g.clearSegment(west,east,15));
assert(!g.clearSegment(root,mid,15));
assert(g.blocked(2049*plan.space.scale,2049*plan.space.scale,'abyss',0));
assert(g.blocked(2056*plan.space.scale,2056*plan.space.scale,'abyss',15));
assert(!g.blocked(2070*plan.space.scale,2070*plan.space.scale,'abyss',15));
assert(g.blocked(2251*plan.space.scale,2251*plan.space.scale,'abyss',0));
assert(g.route(root,mid).length);
const [upper,lower]=plan.passages;
for(const p of z.enemies)assert(g.route(plan.below(p)?lower:root,p).length,p.id);
assert(!g.route(g.hero,lower).length);
assert(!g.clearSegment(plan.world(400,2250),plan.world(400,2400)));
assert(!g.interact(upper));
const original=g.activeParty().map(u=>[u,u.x,u.y]);
const ally=g.unit('soldier',g.hero.x,g.hero.y);
g.s.party.push(ally);
for(const gate of [upper,lower]){
  Object.assign(g.hero,{x:gate.x,y:gate.y});
  assert(g.visibleNPCs().includes(gate));
  assert(g.interact(gate));
  assert.equal(g.hero.x,gate.landing.x);
  assert.equal(g.hero.y,gate.landing.y);
  assert(!g.blocked(ally.x,ally.y,'abyss',15));
  assert.equal(plan.below(ally),plan.below(g.hero));
  assert(!g.interact(gate));
}
Object.assign(g.hero,plan.space.exit);
g.s.party.pop();
for(const [u,x,y] of original)Object.assign(u,{x,y});
const nearBoss=z.enemies.find(e=>e.type==='boss');
console.log('guards inside 500',z.enemies.filter(e=>e.guard&&Math.hypot(e.x-nearBoss.x,e.y-nearBoss.y)<=500).length);
for(let i=0;i<100;i++)g.tick(.05,{x:0,y:0});
assert(!z.enemies.some(e=>e.aggro));
const snap=g.snapshot(), room=snap.zones.abyss;
room.dungeonSpaceVersion=1;
room.defenderLayoutVersion=1;
const oldOrder=Array.from({length:38},(_,i)=>'decor-'+i);
oldOrder.push('owner-occupied-light-abyss-1:2','owner-occupied-light-abyss-1:3');
room.props={layout:5,zone:'abyss',removed:[],changes:[],geometry:[],order:oldOrder.reverse()};
room.enemies[0].hp=0;
room.enemies[1].hp=12;
const ids=room.enemies.map(e=>e.id);
Object.assign(snap.hero,{x:120,y:140});
const r=C.restore(snap);
assert.equal(r.zone().dungeonSpaceVersion,3);
assert.deepEqual(r.zone().enemies.map(e=>e.id),ids);
assert.equal(r.zone().enemies[0].hp,0);
assert.equal(r.zone().enemies[1].hp,12);
assert.deepEqual([r.hero.x,r.hero.y],[5664,2160]);
for(const p of [...r.activeParty(),...r.zone().enemies,...r.zone().props,...r.zone().npcs])
  assert(!r.blocked(p.x,p.y,'abyss',0),p.id);
Object.assign(r.hero,mid);
const loaded=C.restore(layout.pack(r.snapshot(),C));
assert.deepEqual([loaded.hero.x,loaded.hero.y],[mid.x,mid.y]);
assert.equal(loaded.zone().enemies[0].hp,0);
console.log('PASS Abyss crossing, posts, old ordered delta and bridge save');

// R8 packed v5 floor, before the uniform scale increase. Keep Veyrith
// at the workshop through a reload and avoid applying scale twice.
{
  const draft=g.snapshot(), room=draft.zones.abyss;
  room.dungeonSpaceVersion=2;
  room.abyssStage='works';
  room.props={layout:5,zone:'abyss',removed:[],changes:[],geometry:[]};
  const boss=room.enemies.find(e=>e.type==='boss');
  const before=p=>{
    p.x/=plan.space.scale;
    p.y/=plan.space.scale;
  };
  for(const p of [draft.hero,...draft.party,...room.npcs,...room.enemies]){
    before(p);
    if(p.home)before(p.home);
  }
  Object.assign(boss,{x:1465,y:3155,home:{x:1465,y:3155}});
  Object.assign(draft.hero,{x:1385,y:3215});
  room.enemies[0].hp=0;
  const resized=C.restore(draft);
  for(const state of [resized,C.restore(layout.pack(resized.snapshot(),C))]){
    const floor=state.zone();
    assert.equal(floor.abyssStage,'works');
    assert.deepEqual(floor.enemies.find(e=>e.type==='boss').home,plan.interception.landing);
    assert.equal(floor.enemies[0].hp,0);
    assert.equal(floor.enemies.filter(e=>e.guard).length,26);
    assert.deepEqual([state.hero.x,state.hero.y],[1662,3858]);
    assert.equal(floor.props.find(p=>p.id==='decor-35').x,4440);
    assert.equal(floor.props.find(p=>p.id==='owner-occupied-light-abyss-1:3').x,362*1.2);
  }
  const invalid=resized.snapshot();
  invalid.zones.abyss.npcs.find(n=>n.kind==='exit').x=plan.space.size+1;
  assert.throws(()=>C.restore(invalid),/Invalid save number/);
}
console.log('PASS scaled R8 workshop, legacy props and bounds');
