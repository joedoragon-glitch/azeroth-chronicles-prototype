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
  assert.deepEqual(f.perimeters.find(p => p.id === orc),
    { id: orc, x: 1610, y: 180, X: 2066, Y: 600 });
  assert.equal(belt(f, overlook).length, 7);
  assert(belt(f, overlook).every(p => p.x === 1650));
  open(g, 1870, 655, 1870, 552);
  open(g, 1590, 2160, 1730, 2160);
  open(g, 2090, 2200, 2220, 2200);
  for (const x of [1610, 2066]) {
    for (let y = 180; y <= 600; y++) assert(g.blocked(x, y, f.id, 15));
  }
  for (const n of f.nodes.filter(n => ['ravine-toll', 'overlook-cache'].includes(n.tributeId)))
    assert(!g.blocked(n.x, n.y, f.id, 15));
  g.enter('crown');
  const z = g.zone();
  for (const id of ['settlement-major-8', 'settlement-minor-5'])
    assert(!z.props.some(p => p.id === id || p.belt === id));
  assert.equal(belt(z, roost).length, 7);
  assert(belt(z, roost).every(p => p.y === 3170 && p.works.h === 16));
  assert.equal(belt(z, approach).length, 5);
  assert(belt(z, approach).every(p => p.x === 3130));
  open(g, 265, 220, 360, 220);
  open(g, 700, 2150, 700, 2260);
  open(g, 1960, 3585, 1960, 3680);
  open(g, 3060, 2780, 3210, 2780);
  open(g, 2760, 2730, 2860, 2730);
  assert.equal(g.fortAreas().find(a => a.id === 'dark-fortress-court').props.size, 1);
  assert.equal(g.fortAreas().find(a => a.id === 'fortress-approach').props.size, 5);
}
inspect(game);
const old = new C('normal', 'ranger', random);
old.legacyWallReference = true;
old.enter('crown');
old.enter('frontier');
old.hero.gold = 3789;
const prior = old.snapshot();
for (const id of ['frontier', 'crown']) prior.zones[id].props.reverse();
const ordered = C.storageSnapshot(structuredClone(prior));
for (const id of ['frontier', 'crown']) assert(ordered.zones[id].props.order);
const restored = C.restore(ordered, random);
inspect(restored);
assert.equal(restored.hero.gold, 3789);
const saved = restored.snapshot();
assert.deepEqual(C.restore(C.storageSnapshot(structuredClone(saved)), random).snapshot(), saved);
// The new north wall would overlap a returning player. Do not seal them in.
Object.assign(prior.hero, { x: 1648, y: 190 });
const paused = C.restore(prior, random);
assert.equal(paused.zone().regionalWorks, 2);
assert(!paused.blocked(paused.hero.x, paused.hero.y));
Object.assign(paused.hero, { x: 1870, y: 650 });
assert.equal(C.restore(C.storageSnapshot(paused.snapshot()), random).zone().regionalWorks, 3);
console.log('PASS six sites, access, protection, ordered v5 saves and occupied stockade');
