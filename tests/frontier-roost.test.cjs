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
assert.equal(next.regionalWorks, 10);
assert.deepEqual(next.enemies.map(e=>e.id),roster);
assert.equal(ring(next).length,26);
assert.equal(Math.max(...ring(next).map(p=>p.x)),3300);
for(const n of before){
  const dest = next.npcs.find(u=>u.id===n.id);
  assert.deepEqual([dest.x,dest.y],[n.x,n.y]);
  assert(g.route(g.hero,dest).length,n.id);
}
for(const x of [2240,2850]){
  assert(g.clearSegment({x:x-65,y:1590},{x:x+65,y:1590},14));
}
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
