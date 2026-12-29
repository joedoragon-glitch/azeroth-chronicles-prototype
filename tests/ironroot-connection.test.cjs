'use strict';
const assert=require('node:assert/strict');
const C=require('../src/prototype/engine');
const game=(mode='normal')=>{
  const g=new C(mode,'ranger',()=>.73);
  g.s.expeditionRank=6;
  g.s.party=Array.from({length:6},(_,i)=>g.unit(i%2?'archer':'soldier',0,0));
  g.enter('highlands');
  return g;
};
function cross(g){
  const p=g.visibleNPCs().find(n=>n.passage);
  assert(p);
  assert(g.route(g.hero,p).length);
  Object.assign(g.hero,{x:p.x,y:p.y});
  assert(g.interact(p));
  assert.equal(g.zoneId,p.passage);
  for(const u of [g.hero,...g.activeLivingParty()])
    assert(!g.blocked(u.x,u.y,g.zoneId,g.actorRadius(u)));
}
for(const id of ['mine','supply-highlands']){
  const g=game();
  g.enter(id);
  const z=g.zone(),fallen=z.enemies[0],wounded=z.enemies[1];
  fallen.hp=0;
  wounded.hp/=2;
  const hp=wounded.hp;
  cross(g);
  cross(g);
  assert.equal(g.zoneId,id);
  assert.equal(z.enemies.find(e=>e.id===fallen.id).hp,0);
  assert.equal(z.enemies.find(e=>e.id===wounded.id).hp,hp);
  assert(g.route(g.hero,z.npcs.find(n=>n.kind==='exit')).length);
}
const g=game();
g.enter('mine');
const hall={x:1415,y:1930},gate={x:1415,y:2380};
for(const p of [g.hero,g.ironrootPassage(),gate,{x:1700,y:1950},{x:1160,y:1950}]){
  assert(g.route(p,hall).length&&g.route(hall,p).length);
}
assert(!g.rangedLine(hall,{x:1690,y:2080}));
assert(g.clearSegment(hall,gate,23));
Object.assign(g.hero,gate);
assert(g.visibleNPCs().some(n=>n.id==="dispatch-ramp"));
assert.equal(C.restore(C.storageSnapshot(g.snapshot())).hero.y,2380);
console.log('PASS two-way passage, six companions, wounds, floor, cut, ramp, packed save');
function defeat(g,e){
  e.hp=0;
  e.heroParticipated=true;
  g.kill(e);
}
const riders=g=>g.s.zones.mine.enemies.filter(e=>e.hp>0&&e.mountedCrownRider);
for(const first of ['mine','supply-highlands']){
  const g=game();
  g.enter(first);
  if(first==='mine'){
    defeat(g,g.zone().enemies.find(e=>e.type==='boss'));
    assert.equal(riders(g).length,10);
    assert(!g.cragDefeated());
    cross(g);
  }
  const crag=g.zone().enemies.find(e=>e.roomCaptain);
  defeat(g,crag);
  assert(g.cragDefeated());
  cross(g);
  assert.equal(riders(g).length,0);
  if(first!=='mine')assert.equal(g.zone().enemies.filter(e=>e.hp>0&&e.guard).length,8);
  const saved=C.restore(C.storageSnapshot(g.snapshot()));
  assert(saved.cragDefeated());
  assert.equal(riders(saved).length,0);
  saved.enter('highlands');
  saved.enter('mine');
  assert.equal(riders(saved).length,0);
  if(first!=='mine'){
    for(const e of saved.zone().enemies)if(e.guard)e.hp=0;
    saved.updateGuardianReinforcements(30);
    assert.equal(riders(saved).length,0);
    assert(saved.zone().enemies.some(e=>e.reinforcement&&e.species==='ogre'));
  }
}
console.log('PASS both victory orders, save, re-entry and Ogre reinforcements');
const ramp=g.dispatchDoors()[0];
assert(!g.interact({...ramp,destination:'vale'}));
assert.equal(g.ironrootPosts().length,6);
for(const post of g.ironrootPosts()){
  Object.assign(g.hero,gate);
  assert(g.interact({...ramp,destination:post.id}));
  assert.equal(g.zoneId,'highlands');
  assert(Math.hypot(g.hero.x-post.x,g.hero.y-post.y)<115,post.id);
  for(const u of [g.hero,...g.activeLivingParty()])assert(!g.blocked(u.x,u.y,g.zoneId,g.actorRadius(u)),post.id);
  if(post.id==='entrance')g.enter('mine');
  else{
    const door=g.dispatchDoors().find(p=>p.id==='wing-'+post.id);
    assert(g.interact(door),post.id);
    assert.equal(g.hero.y,2260);
    assert.equal(g.zoneId,'mine');
  }
}
console.log('PASS six surface destinations and five return shortcuts');
{
  const g=game();
  g.s.party=[];
  const z=g.zone(),t=g.safe(2220,970);
  Object.assign(g.hero,t,{immune:90});
  g.s.mercyTime=0;
  const a=z.enemies.find(e=>e.type==='mob'&&!e.neutral);
  Object.assign(a,{...t,home:t,hp:100000,maxHp:100000,baseHp:100000});
  g.engage(a,true,false);
  g.updateIronrootDispatch(z);
  assert(g._dispatchCall);
  a.aggro=false;
  g.s.time+=1;
  g.updateIronrootDispatch(z);
  assert(!g._dispatchCall);
  g.engage(a,true,false);
  const response=()=>z.enemies.filter(e=>e.dispatchOrder);
  let joined=0,peak=0;
  for(let n=0;n<320;n++){
    g.tick(.05);
    if(n<78)assert.equal(response().length,0);
    peak=Math.max(peak,response().length);
    joined=Math.max(joined,response().filter(e=>e.dispatchOrder.joined).length);
  }
  assert.equal(peak,6);
  assert.equal(joined,6);
  assert.equal(response().filter(e=>e.ranged).length,2);
  assert(response().every(e=>e.summon && e.mountedCrownRider && !e.gold && !e.xp));
  const timers=Object.keys(z.packTimers).filter(k=>k.startsWith('dispatch:'));
  assert.equal(timers.length,2);
  const saved=C.restore(C.storageSnapshot(g.snapshot()));
  assert(!saved.zone().enemies.some(e=>e.dispatchOrder));
  for(const key of timers)assert.equal(saved.zone().packTimers[key],z.packTimers[key]);
  g.enter('supply-highlands');
  defeat(g,g.zone().enemies.find(e=>e.roomCaptain));
  g.enter('highlands');
  g.s.time+=65;
  g.engage(a,true,false);
  g.updateIronrootDispatch(z);
  assert(!g._dispatchCall && !response().length);
}
console.log('PASS interrupted calls, two mounted squads, arrivals, post clocks and stand-down');
