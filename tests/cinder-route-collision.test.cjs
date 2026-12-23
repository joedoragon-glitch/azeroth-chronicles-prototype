'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const g = new Campaign('developer', 'ranger', () => 0.73);
g.enter('crown');
const z = g.zone();
const blocked = g.blocked;
let probes = 0;
const batches = new Set();
g.blocked = function (x, y, zone, radius, terrainOnly, fort, ray, cells) {
  const result = blocked.apply(this, arguments);
  if (cells) {
    probes++;
    batches.add(cells);
    assert.equal(result, blocked.call(this, x, y, zone, radius, terrainOnly, fort, ray));
  }
  return result;
};
for (let i = 0; i < 12; i++) g.tick(1 / 30);
assert(probes > 512 && batches.size > 1);
const previous = new Set(batches);
batches.clear();
// Change geometry while a route is pending. Each resumed search must
// consult current props and agree with an unfiltered collision test.
z.props.push({ id: 'temporary-rock', x: 2225, y: 1865, r: 75 });
for (let i = 0; i < 12; i++) g.tick(1 / 30);
assert(batches.size > 0);
for (const batch of batches) assert(!previous.has(batch));
console.log('PASS Cindermaw route collision parity across', probes, 'probes');
