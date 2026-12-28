'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const random = () => 0.73;
const game = new C('normal', 'ranger', random);
const orc = 'stronghold-orc-road-fort-wall-';
const overlook = 'stronghold-stalker-cinder-hold-wall-';
const approach = 'crown-layout-fortress-approach-14';
const roost = 'stronghold-ashbeast-roost-hold-wall-';
const belt = (z, id) => z.props.filter(p => p.belt === id);
function open(g, x, y, X, Y) {
  const a = { x, y }, b = { x: X, y: Y };
  assert(g.clearSegment(a, b, 15) && g.clearSegment(b, a, 15), JSON.stringify([a,b]));
}
function inspect(g) {
  g.enter('frontier');
  const f = g.zone();
  assert.equal(belt(f, orc).length, 23);
  assert.equal(f.regionalWorks, 12);
  assert(!f.props.some(p => p.structure === 'bunk'));
  assert(f.props.some(p => p.structure === 'sleep-roll'));
  assert(!f.props.some(p => p.id === 'frontier-layout-inspection-yard-26'));
  assert(f.props.some(p => p.id === 'frontier-layout-route-inspection-spur-56' && p.structure === 'war-table'));
  assert.deepEqual(f.perimeters.find(p => p.id === orc),
    { id: orc, x: 1580, y: 145, X: 2110, Y: 620 });
  assert.equal(belt(f, overlook).length, 30);
  assert(belt(f, overlook).some(p => p.works?.gate));
  open(g, 1870, 655, 1870, 552);
  open(g, 1590, 2160, 1730, 2160);
  assert(g.blocked(2160, 2150, f.id, 15));
  g.enter('crown');
  const z = g.zone();
  assert.equal(z.regionalWorks, 4);
  assert(!z.props.some(p => p.structure === 'bunk'));
  assert(!z.props.some(p => p.id === 'crown-layout-fortress-logistics-13'));
  assert(z.props.some(p => p.id === 'world-life-habitat-22' && p.structure === 'war-table'));
  assert(z.props.some(p => p.structure === 'sleep-roll'));
  for (const id of ['settlement-major-8', 'settlement-minor-5'])
    assert(!z.props.some(p => p.id === id || p.belt === id));
  assert.equal(belt(z, roost).length, 0);
  assert.equal(belt(z, approach).length, 0);
  assert(!z.props.some(p => p.structure === 'crown-fortress-checkpoint'));
  assert(!z.roads.some(r => r.some(p => p.x === 3015 && p.y === 2780)));
  assert(z.roads.some(r => r.some(p => p.x === 3130 && p.y === 3080)));
  const gate = z.npcs.find(n => n.id === 'fortress-gate');
  assert.equal(gate.x, 3050);
  assert.equal(gate.y, 3080);
  assert(!g.hasSiteReading(gate.id));
  g.s.rescued.citadel = g.s.rescued.cindermaw = true;
  assert(g.hasSiteReading(gate.id));
  delete g.s.rescued.citadel;
  delete g.s.rescued.cindermaw;
  open(g, 1970, 3110, 1970, 3220);
  open(g, 3060, 2680, 3200, 2680);
  open(g, 265, 220, 360, 220);
  open(g, 700, 2150, 700, 2260);
  open(g, 1960, 3585, 1960, 3680);
  open(g, 3060, 2780, 3210, 2780);
  open(g, 2760, 2730, 2860, 2730);
  for (const id of ['dark-fortress-court', 'fortress-approach', 'ashbeast-roost-hold']) {
    const area = g.fortAreas().find(a => a.id === id);
    assert(area && area.props.size === 0, id);
  }
  assert(g.route(g.hero, gate).length);
}
inspect(game);
const old = new C('normal', 'ranger', random);
old.sceneryReferenceRevision = 2;
old.enter('crown');
old.enter('frontier');
old.hero.gold = 3789;
const prior = old.snapshot();
for (const id of ['frontier', 'crown']) assert(prior.zones[id].props.some(p => p.structure === 'bunk'));
for (const id of ['frontier', 'crown']) prior.zones[id].props.reverse();
const ordered = C.storageSnapshot(structuredClone(prior));
for (const id of ['frontier', 'crown']) assert(ordered.zones[id].props.order);
const restored = C.restore(ordered, random);
inspect(restored);
assert.equal(restored.hero.gold, 3789);
const saved = restored.snapshot();
assert.deepEqual(C.restore(C.storageSnapshot(structuredClone(saved)), random).snapshot(), saved);
restored.enter('citadel');
assert(restored.zone().props.some(p => p.structure === 'citadel-barracks-bay'));
console.log('PASS outdoor bunk cleanup, Citadel quarters, four Crown sites, no phantom walls, final quest gate, Frontier retention and ordered v5 reload');
