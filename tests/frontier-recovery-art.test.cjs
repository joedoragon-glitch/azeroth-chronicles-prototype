'use strict';
const assert = require('node:assert/strict');
const V = require('../src/prototype/visuals');
const S = require('../src/prototype/sprites');
const Campaign = require('../src/prototype/engine');
const g = new Campaign('normal', 'paladin', () => .73);
g.enter('frontier');
const homes = g.zone().props.filter(e => e.structure === 'frontier-patched-house');
assert(homes.some(e => e.id.startsWith('settlement-major')));
assert(homes.some(e => e.id.startsWith('settlement-minor')));
const point = { x: 100, y: 100 };
const lights = homes.map(e => V.lightingFixtures(e, point, 1, 3)[0]);
assert(lights.some(e => e.lit) && lights.some(e => !e.lit));
for (const [i, e] of homes.entries()) {
  assert.deepEqual(V.lightingFixtures(e, point, 1, 3), [lights[i]]);
  assert.equal(V.lightingFixtures(e, point, 1, 2).length, 0);
}
for (const id of ['rest','minor']) {
  const e = { ...g.visibleNPCs().find(n => n.id === id), renderKind: 'npc' };
  assert.equal(S.height(e, 3), 112);
  assert.equal(V.lightingFixtures(e, point, 1, 3).length, 1);
}
assert(V.frontierGroundRecoveryAt(528,2762) > .7);
console.log('PASS Frontier home lights, refuge labels and southwest regrowth');
