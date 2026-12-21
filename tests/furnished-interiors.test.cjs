'use strict';
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const Campaign = require('../src/prototype/engine');
const Renderer = require('../src/prototype/renderer');
const PrototypeVisuals = require('../src/prototype/visuals');
const PrototypeCombatVisuals = require('../src/prototype/combat-visuals');
const sprites = require('../src/prototype/sprites');
const Ground = require('../src/prototype/ground-cache');
class NativeCache extends Ground {
  constructor() {
    super({ createCanvas });
  }
}
sprites.installManifest(require('../assets/sprites/manifest.json'));
const game = new Campaign('normal', 'mage', () => 0.73);
const designs = new Set();
const offsets = {};
for (const id of [
  'archive',
  'crypt',
  'supply-vale',
  'supply-march',
  'side-vale-cellars',
  'side-march-watchhouse',
  'side-highlands-signal',
  'side-frontier-shrine',
  'side-crown-foundry',
  'frontier',
  'highlands',
]) {
  game.enter(id);
  const canvas = createCanvas(640, 360),
    ctx = canvas.getContext('2d');
  const renderer = Renderer.create({
    canvas,
    ctx,
    getGame: () => game,
    Campaign,
    PrototypeVisuals,
    PrototypeCombatVisuals,
    PrototypeGroundCache: NativeCache,
    platform: { cameraZoom: 1, cameraAnchor: () => ({ x: 320, y: 180 }) },
    chargePresentation: () => null,
    isPaused: () => false,
    now: () => 16000,
  });
  const z = game.zone(),
    state = JSON.stringify(game.s);
  for (const e of z.props) {
    const v = renderer.presentEntity(e, 'prop');
    if (id === 'archive' && v.archiveArt) {
      assert.equal(e.r, 0);
      assert(!game.blocked(v.x, v.y, id, 8), v.structure + ' clear anchor');
    }
    if (!v.furnishingZone) continue;
    assert.equal(v.furnishingZone, id);
    assert(!sprites.definitionFor(v, game.regionIndex()), e.structure + ' raster override');
    assert.equal(renderer.groundPresentation(v).shadowOpacity, 0);
    if (e.x !== v.x || e.y !== v.y) {
      offsets[id] = (offsets[id] || 0) + 1;
      assert.equal(e.r, 0);
      assert(!game.blocked(v.x, v.y, id, 12), v.structure + ' clear anchor');
    }
    if (designs.has(v.structure)) continue;
    designs.add(v.structure);
    ctx.clearRect(0, 0, 640, 360);
    PrototypeVisuals.draw(ctx, v, { x: 320, y: 220 }, game.regionIndex());
    assert(
      ctx.getImageData(0, 0, 640, 360).data.some((n) => n),
      'empty ' + v.structure,
    );
  }
  assert.equal(PrototypeVisuals.hasInteriorFloor(id), game.isDungeon());
  if (game.isDungeon()) {
    renderer.draw();
    renderer.draw();
    const metrics = renderer.metrics();
    assert.equal(metrics.groundCache.builds, 1);
    assert.equal(metrics.groundCache.hits, 1);
    assert.equal(metrics.floorTilesPainted, 0);
    const cached = ctx.getImageData(0, 0, 640, 360).data;
    renderer.setGroundReuse(false);
    renderer.draw();
    assert.equal(renderer.metrics().floorTilesPainted, 1);
    const direct = ctx.getImageData(0, 0, 640, 360).data;
    let error = 0;
    for (let i = 0; i < direct.length; i++) error += Math.abs(direct[i] - cached[i]);
    assert(error / direct.length < 1, id + ' cache/direct mismatch');
  }
  assert.equal(JSON.stringify(game.s), state, id + ' render mutation');
}
assert.deepEqual(offsets, {
  crypt: 2,
  'supply-vale': 2,
  'supply-march': 5,
  'side-vale-cellars': 1,
  'side-march-watchhouse': 12,
});
assert.equal(designs.size, 29);
assert(designs.has('boss-chest'));
for (const id of ['mine', 'supply-crown', 'citadel', 'abyss'])
  assert(!PrototypeVisuals.hasInteriorFloor(id));
console.log(
  'PASS nine cached and direct floors, 29 procedural designs, 22 visual offsets, unchanged world state',
);
