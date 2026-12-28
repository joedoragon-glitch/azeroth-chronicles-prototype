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
