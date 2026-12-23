'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createCanvas } = require('@napi-rs/canvas');
const { drawEstateGround } = require('../src/prototype/greenwood-landscape');

// Exercise the private collector without exposing a new runtime API.
const source = fs.readFileSync(require.resolve('../src/prototype/pixi-experimental'), 'utf8');
const sandbox = { module: { exports: {} } };
require('node:vm').runInNewContext(
  source.replace('Object.freeze({ create })', 'Object.freeze({ create, candidates })'),
  sandbox,
);
const { candidates } = sandbox.module.exports;
const props = [
  { id: 'garden-parterre-nw', gardenAsset: 'bed', x: 2435, y: 2207, w: 151, h: 120, formal: true },
  {
    id: 'garden-walks',
    gardenAsset: 'paths',
    x: 2450,
    y: 2280,
    gardenPaths: [{ points: [{ x: 2300, y: 2280 }, { x: 2600, y: 2280 }], w: 25 }],
  },
  { id: 'garden-formal-tree-nw', gardenAsset: 'dogwood', x: 2435, y: 2203 },
  { id: 'ordinary-prop', x: 2430, y: 2290 },
];
const game = {
  zone: () => ({ props }),
  zoneId: 'vale',
  regionIndex: () => 0,
  s: { mode: 'normal' },
  hero: { x: 2420, y: 2280 },
  isDungeon: () => false,
  visibleNPCs: () => [],
  visibleResourceNodes: () => [],
  activeLivingParty: () => [],
};
const project = ({ x, y }) => ({ x: x - 2250, y: y - 2100 });
for (const preload of [false, true]) {
  const items = candidates(game, project, 400, 240, (e) => e, 270, preload);
  const actors = Array.from(items.filter((item) => item.kind === 'prop'), (item) => item.entity.id);
  assert.deepEqual(actors, ['garden-formal-tree-nw', 'ordinary-prop']);
}
const ctx = createCanvas(400, 240).getContext('2d');
drawEstateGround(ctx, project, props);
assert(ctx.getImageData(185, 107, 1, 1).data[3], 'Bed remains visible on the ground');
assert(ctx.getImageData(200, 180, 1, 1).data[3], 'Walk remains visible on the ground');
