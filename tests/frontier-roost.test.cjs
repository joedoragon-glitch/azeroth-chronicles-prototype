'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const make = () => {
  const g = new C('normal','paladin',()=>.73);
  g.sceneryReferenceRevision = 6;
  g.enter('frontier');
  return g;
};
const load = game => C.restore(C.storageSnapshot(game.snapshot()),()=>.73);
const ring = z => z.props.filter(p=>p.stronghold==='raider-drill-redoubt' && p.structure==='stockade');
const old = make();
const z = old.zone();
assert.equal(ring(z).length,22);
const roster = z.enemies.map(e=>e.id);
const before = z.npcs.filter(n=>['cage-warlord','outbound','mini-field-warlord'].includes(n.id));
assert.equal(before.length,3);
const g = load(old);
const next = g.zone();
assert.equal(next.regionalWorks, 13);
assert.deepEqual(next.enemies.map(e=>e.id),roster);
assert.equal(ring(next).length,0);
assert.equal(next.perimeters.length,1);
assert.deepEqual(g.fortAreas().map(f=>f.id),['field-warlord']);
for(const n of before){
  const dest=next.npcs.find(u=>u.id===n.id);
  const target={outbound:[2010,2240],'mini-field-warlord':[1620,750]}[n.id]||[n.x,n.y];
  assert.deepEqual([dest.x,dest.y],target);
  assert(g.route(g.hero,dest).length,n.id);
}
for(const [a,b,open] of [
  [[1530,750],[1740,750],true], [[2975,1740],[2975,1960],true],
  [[1540,1200],[1720,1200],false], [[2440,1730],[2440,1980],false],
  [[3200,970],[3380,970],false], [[2300,10],[2300,165],false]
]){
  const point=([x,y])=>({x,y});
  assert.equal(g.clearSegment(point(a),point(b),15),open,JSON.stringify(a));
}
const dock=next.npcs.find(n=>n.id==='outbound');
assert(g.route({x:1500,y:2160},dock).length);
assert(next.props.some(p=>p.structure==='frontier-civic-fountain' && p.r && p.y>1850));
assert(next.props.find(p=>p.structure==='egg-cradle').y<1850);
const stations = next.props.filter(p=>p.id.startsWith('frontier-landing-'));
assert.equal(stations.length,6);
assert(stations.every(p=>p.decorative && !p.r));
assert.deepEqual(load(g).zone().props,next.props);
// Expanding into a saved actor must leave the whole old enclosure intact.
const occupied = make();
Object.assign(occupied.hero,{x:3300,y:950});
const safe = load(occupied);
assert.equal(ring(safe.zone()).length,22);
assert(!safe.blocked(safe.hero.x,safe.hero.y,'frontier',14));
assert.equal(ring(load(safe).zone()).length,22);
console.log('PASS prior map, occupied expansion, both gates, cage and dragon travel access');

// The preceding draft used the old four enclosures.
const previous=new C('normal','ranger',()=>.73);
previous.sceneryReferenceRevision=12;
previous.enter('frontier');
assert.equal(previous.fortAreas().length,4);
const upgraded=load(previous);
assert.deepEqual(upgraded.zone().perimeters,next.perimeters);
assert.deepEqual(load(upgraded).zone().props,upgraded.zone().props);
const checkpoint=upgraded.zone().npcs.find(n=>n.id==='mini-field-warlord');
Object.assign(upgraded.hero,{x:checkpoint.x,y:checkpoint.y});
upgraded.tick(.01);
assert(upgraded.s.discovered['frontier:checkpoint']);
upgraded.s.clock=C.rules.dayCycle.nightAt+1;
upgraded.updateNight();
const night=upgraded.zone().enemies.filter(e=>e.nightOnly);
assert.equal(night.length,4);
assert(night.every(e=>Math.hypot(e.home.x-2470,e.home.y-290)<200));
console.log('PASS revision 12 upgrade, checkpoint discovery and nighttime overlook patrol');

// Follow the actual patrol. A waypoint inside the curtain kept the captain
// moving toward a point he could never reach, even when a route was returned.
const patrolGame=new C('normal','ranger',()=>.73);
patrolGame.enter('frontier');
const captain=patrolGame.zone().enemies.find(e=>e.fieldCaptain);
const stops=patrolGame.captainProfile(captain).patrol;
const perimeter=patrolGame.zone().perimeters[0];
const inspections=[[923,716],[1620,750],[1450,2160],[975,1180]];
let visits=0;
for(let i=0;i<2600 && visits<stops.length+1;i++){
  const index=captain.captainPatrolIndex||0;
  patrolGame.s.time+=.05;
  patrolGame.updateCaptainPatrol(captain,.05);
  assert(captain.x<perimeter.x-30,'the inspector stays outside the garrison');
  if(index===(captain.captainPatrolIndex||0))continue;
  for(const stop of inspections)
    if(Math.hypot(captain.x-stop[0],captain.y-stop[1])<160)stop.visited=true;
  const [x,y]=stops[index];
  assert(Math.hypot(captain.x-x,captain.y-y)<30,'skipped inspection '+index);
  visits++;
}
assert(inspections.every(s=>s.visited),'inspect cart, gate deliveries, south bridge and workshop');
assert.equal(visits,stops.length+1,'complete the inspection and return to the first stop');

// Start on the last draft with the flight quest accepted but still unpaid.
const rider=new C('normal','mage',()=>.73);
rider.sceneryReferenceRevision=12;
rider.enter('frontier');
assert(rider.accept('quest-23'));
assert.equal(rider.zone().npcs.find(n=>n.id==='outbound').y,360);
const active=load(rider);
const landing=active.zone().npcs.find(n=>n.id==='outbound');
const waypoint=active.questDestination('quest-23');
assert.deepEqual([waypoint.x,waypoint.y],[landing.x,landing.y]);
assert(!active.s.quests['quest-23'].paid);
Object.assign(active.hero,{x:landing.x+75,y:landing.y});
active.tick(.016);
assert(active.s.quests['quest-23'].paid);
const paid=load(active);
assert.equal(paid.questDestination('quest-23'),null);
assert.equal(paid.hero.gold,active.hero.gold);
assert.equal(paid.storyReadings().filter(r=>r.text.includes('cross the southern bridge')).length,1);
console.log('PASS full inspection circuit and active flight quest through save, arrival and payment');
