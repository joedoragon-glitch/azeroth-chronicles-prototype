'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const random = () => 0.73;
const xy = p => [p.x, p.y];
const npc = (z, id) => z.npcs.find(n => n.id === id);
const post = 'frontier-layout-emberwatch-livelihood-5';
const retired = 'frontier-layout-route-convoy-service-50';
const g = new C('normal', 'ranger', random);
completeFieldOpening(g);
g.xp(g.xpRequired());
g.s.party = [];
g.enter('frontier');
const z = g.zone();
function inspect(game) {
  const zone = game.zone();
  assert.equal(zone.regionalWorks, 8);
  assert(zone.footpaths.some(r => r.at(-1).x === 568 && r.at(-1).y === 2802));
  assert.deepEqual(xy(npc(zone, 'minor')), [528, 2762]);
  assert.deepEqual(xy(game.minorRefugePoint()), [425, 2760]);
  assert.deepEqual(xy(zone.props.find(p => p.id === post)), [1060, 1090]);
  assert(!zone.props.some(p => p.id === retired));
  assert.deepEqual(xy(npc(zone, 'outbound')), [3100, 360]);
  assert.deepEqual(C.data.ports[game.regionIndex()], [3100, 360]);
  assert.equal(zone.roads.filter(r => r.at(-1).x === 3100 && r.at(-1).y === 360).length, 1);
  for (const p of [npc(zone, 'minor'), game.minorRefugePoint(), npc(zone, 'outbound')]) {
    assert(!game.blocked(p.x, p.y, zone.id, 16));
    assert(game.route({x:450,y:500}, p).length);
  }
}
inspect(g);
Object.assign(g.hero, g.minorRefugePoint(), { hp: 20 });
g.s.mercyTime = 0;
g.tick(0.016);
assert(g.s.discovered['frontier:minor']);
assert(g.rest('minor'));
assert.equal(g.hero.hp, g.hero.maxHp);
g.die();
assert.deepEqual(xy(g.hero), [425, 2760]);

for (const hub of [true, false]) {
  g.enter('crown');
  g.s.tickets.frontier = true;
  assert(hub ? g.travelHub('frontier') : g.travel(-1));
  assert.deepEqual(xy(g.hero), [3195, 385]);
  g.s.mercyTime = 0;
  g.tick(0.016);
  assert(g.s.discovered['frontier:port']);
  assert(!g.zone().enemies.some(e => e.aggro));
}

// Recreate an ordered pre-relocation v5 delta with a saved Hamlet refuge.
const old = new C('normal', 'ranger', random);
old.sceneryReferenceRevision = 4;
old.enter('frontier');
old.setRefuge('frontier', 'minor');
const before = old.zone();
assert.deepEqual(xy(old.s.refugeSite), [1300, 1000]);
assert(before.props.some(p => p.id === retired));
before.props.reverse();
const saved = C.storageSnapshot(old.snapshot());
assert(saved.zones.frontier.props.order);
const restored = C.restore(saved, random);
inspect(restored);
assert.deepEqual(xy(restored.s.refugeSite), [425, 2760]);
assert.deepEqual(xy(restored.hero), xy(old.hero));
const moved = new Set(['frontier-pack-2','frontier-pack-4','frontier-pack-7','field-warlord-guard-pair-3','field-warlord-guard-pair-0']);
const unaffected = zone => zone.enemies.filter(e => !moved.has(e.pack)).map(e => e.home);
assert.deepEqual(unaffected(restored.zone()), unaffected(before));
assert.deepEqual(restored.zone().enemies.filter(e => moved.has(e.pack)).map(e => e.home),
  z.enemies.filter(e => moved.has(e.pack)).map(e => e.home));
const currentIds = new Set(z.props.map(p=>p.id));
const oldIds = new Set(before.props.map(p=>p.id));
assert.deepEqual(restored.zone().props.map(p=>p.id), [
  ...before.props.filter(p=>currentIds.has(p.id)), ...z.props.filter(p=>!oldIds.has(p.id))
].map(p=>p.id));
const migrated = restored.snapshot();
assert.deepEqual(C.restore(C.storageSnapshot(structuredClone(migrated)), random).snapshot(), migrated);
console.log('PASS Frontier roads, refuge, both Crown returns and ordered v5 migration');

// Compare the previous draft layout with the new Southwest pass.
const prior = new C('normal','ranger',random);
prior.sceneryReferenceRevision=7;
prior.enter('frontier');
const seven=prior.zone();
assert.equal(seven.regionalWorks,7);
const upgrade=C.restore(C.storageSnapshot(prior.snapshot()),random);
const eight=upgrade.zone();
inspect(upgrade);
const wall=zone=>zone.props.filter(p=>p.belt==='stronghold-stalker-cinder-hold-wall-');
assert.deepEqual(wall(eight),wall(seven));
assert(upgrade.clearSegment({x:1580,y:2160},{x:1720,y:2160},14));
for(const id of ['overlook','shrine','minor']){
  const site=npc(eight,id);
  assert.deepEqual(xy(site),xy(npc(seven,id)));
  assert(upgrade.route(upgrade.hero,site).length);
}
const flowers=zone=>zone.props.filter(p=>p.structure==='battlefield-poppies').map(p=>[p.id,p.x,p.y]);
assert.deepEqual(flowers(eight),flowers(seven));
assert(!eight.props.some(p=>p.structure?.startsWith('regrowth-') &&
  Math.hypot(p.x-1050,p.y-1850)<180));
assert.deepEqual(eight.enemies.map(e=>e.home),seven.enemies.map(e=>e.home));
assert.deepEqual(C.restore(C.storageSnapshot(upgrade.snapshot()),random).zone().props,eight.props);
console.log('PASS prior Southwest draft, Cinder Hold crossing, shrine clearance and poppy retention');
