'use strict';
// Exterior-only Winter Estate scene acceptance; scoped native engine and art test.
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const C = require('../src/prototype/engine.js');
const V = require('../src/prototype/visuals.js');
const { rng } = require('../tools/greenwood-layout/fixtures.cjs');

const before = { x: 2830, y: 2850 }, after = { x: 2830, y: 2940 };
const fixtures = [
  ['estate-scaffold', 2920, 2830],
  ['stacked-lumber', 2550, 2715],
  ['tool-rack', 2605, 2710],
  ['supply-stack', 2490, 2710],
];
assert.equal(C.rules.greenwoodLayout.sceneVersion, 5,
  'estate pass does not rebuild the main Greenwood scene');
assert.deepEqual(C.rules.greenwoodLayout.anchors.crypt, after);
const material = (z) => ({
  enemies: z.enemies.map((e) => [e.id, e.x, e.y, e.home?.x, e.home?.y, e.hp]),
  nodes: z.nodes.map((e) => [e.id, e.amount, e.x, e.y]),
  buildings: z.buildings.map((e) => [e.id, e.x, e.y, e.progress]),
});
const entrance = (z) => z.npcs.find((n) =>
  n.id === 'entrance' && n.kind === 'dungeon' && n.family === 'crypt');
const end = (z) => z.roads[3].at(-1);
const checkScene = (z) => {
  assert.equal(z.greenwoodEstateFacadeVersion, 1, 'versioned estate pass applied');
  assert.deepEqual({ x: entrance(z).x, y: entrance(z).y }, after);
  assert.equal(z.greenwoodCompoundRevision,1);
  assert.deepEqual(end(z),{x:2830,y:2575}, 'carriage drive joins turnaround loop');
  assert(z.greenwoodRoutes.some(r=>r.kind==='garden-walk'), 'garden promenade retained');
  assert.equal(z.roads.length,8);
  for (let j = 0; j < fixtures.length; j++) {
    const [structure, x, y] = fixtures[j],
      prop = z.props.find((p) => p.id === 'greenwood-estate-' + j);
    assert(prop && prop.structure === structure);
    assert.deepEqual({ x: prop.x, y: prop.y }, { x, y });
  }
  assert(z.props.length <= 640, 'existing Greenwood scenery budget');
};
for (const seed of [0x47564101, 0x47564103]) {
  const g = new C('normal', 'paladin', rng(seed)), z = g.zone();
  checkScene(z);
  const snapshot = g.snapshot(), original = JSON.stringify(snapshot);
  const old = JSON.parse(original), oldVale=old.zones.vale;
  oldVale.props.push({id:'owner-retained-estate-test',x:2740,y:3005,r:0,structure:'barrel',playerOwned:true,decorative:true});
  const originalOld=JSON.stringify(old),oldState=material(oldVale),restored=C.restore(old,rng(seed)),updated=restored.zone();
  assert.equal(JSON.stringify(old),originalOld);
  checkScene(updated);
  assert.deepEqual(material(updated),oldState);
  assert(updated.props.some(p=>p.id==='owner-retained-estate-test'&&p.playerOwned));
  const second = C.restore(restored.snapshot(), rng(seed)).zone();
  checkScene(second);
  assert.deepEqual(second.roads, updated.roads, 'road shift idempotent');
  assert.deepEqual(material(second), material(updated), 'functional state idempotent');
  assert.equal(JSON.stringify(snapshot), original, 'fresh snapshot untouched');
}
// Verify the actual native dungeon paint, rather than an unused preview branch.
const scene = new C('normal', 'paladin', rng(0x47564103));
const gate = entrance(scene.zone());
const canvas = createCanvas(600, 360), ctx = canvas.getContext('2d');
V.draw(ctx, { ...gate, renderKind: 'npc' }, { x: 300, y: 260 }, 0);
const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
let left = canvas.width, right = -1, top = canvas.height, bottom = -1;
for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
  if (!pixels[(y * canvas.width + x) * 4 + 3]) continue;
  left = Math.min(left, x); right = Math.max(right, x);
  top = Math.min(top, y); bottom = Math.max(bottom, y);
}
assert(right - left > 150, 'estate reads as a broad building, not a tomb-sized door');
assert(bottom - top > 90, 'residential wings and roof extend above the old crypt entrance');
console.log('PASS native winter estate facade, southward route, four work props and old v4 restore');
