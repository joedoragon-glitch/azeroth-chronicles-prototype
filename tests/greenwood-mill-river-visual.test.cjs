'use strict';
// Focused native-art smoke for the Greenwood mill/river integration candidate.
// Not a substitute for in-game phone artistic acceptance or a full browser suite.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { createCanvas } = require('@napi-rs/canvas');
const C = require('../src/prototype/engine.js');
const V = require('../src/prototype/visuals.js');
const landscape = require('../src/prototype/greenwood-landscape.js');
const { rng } = require('../tools/greenwood-layout/fixtures.cjs');

assert.equal(C.rules.greenwoodLayout.version, 2, 'active reconstructed Greenwood');
assert.equal(C.rules.greenwoodLayout.size, 3200);
const g = new C('normal', 'paladin', rng(0x47564103));
const props = g.zone().props;
const mill = props.find((p) => p.id === 'greenwood-working-mill');
const weir = props.find((p) => p.id === 'greenwood-mill-sluice');
assert(mill && weir, 'actual native Vale mill and sluice must be present in a fresh world');
// World entry initializes lazily; capture state only after lawful zone entry.
const saveHash = () => crypto.createHash('sha256').update(JSON.stringify(g.snapshot())).digest('hex');
const snapshot = saveHash();
const center = { x: 1210, y: 1420 };
const canvas = createCanvas(1120, 760);
const ctx = canvas.getContext('2d');
const bounds = { width: canvas.width, height: canvas.height };
const screen = ({ x, y }) => ({
  x: 540 + ((x - center.x) - (y - center.y)) * 0.76,
  y: 430 + ((x - center.x) + (y - center.y)) * 0.27,
});

const bank = landscape.riverBanks(1550, 3200);
assert(bank[0] < bank[1], 'natural Greenwood river remains two legal banks');
assert.deepEqual(C.rules.channelBanks(0, 1550), bank, 'visual bank and physical bank agree');
const mouth = C.rules.greenwoodLayout.tailrace.at(-1),
  westBank = C.rules.channelBanks(0, mouth.y)[0];
assert(
  mouth.x > westBank + 12 && mouth.x < westBank + 45,
  'real collision water enters the legal river edge, not its center or dry land',
);
const waters = C.rules.terrain[0][0];
assert.equal(waters.kind, 'rain-pools');
assert(waters.wetland && waters.pools.length === 5,
  'one pond, stream, headrace, tailrace, and northern shallow headwater');
assert.equal(waters.blockingPools.length,4,'only the northern source is walkable');
assert.equal(waters.pools[4].shallow,true);
for (const pool of waters.pools) {
  assert(pool.points.length >= 4 && Number.isFinite(pool.x) && Number.isFinite(pool.y));
}

function paint() {
  ctx.fillStyle = '#536b48';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Exercise the real shared native water material path with a frozen clock.
  V.terrain(ctx, screen, 0, 3200, null, bounds, [], 0, true);
  V.draw(ctx, { ...mill, renderKind: 'prop' }, screen(mill), 0);
  V.draw(ctx, { ...weir, renderKind: 'prop' }, screen(weir), 0);
  return crypto.createHash('sha256').update(canvas.toBuffer('image/png')).digest('hex');
}
// Exercise the production dispatch, not the unused legacy mill decoration.
// A dark recess and a separate open leaf must survive on the actual facility.
const doorCanvas = createCanvas(300, 260), doorCtx = doorCanvas.getContext('2d');
V.draw(doorCtx, { ...mill, renderKind: 'prop' }, { x: 150, y: 200 }, 0);
const doorPixel = (x, y) => [...doorCtx.getImageData(150 + x, 200 + y, 1, 1).data];
assert.deepEqual(doorPixel(-38, -12), [38, 54, 46, 255],
  'live mill has an open dark doorway, not the prior closed plank panel');
const leaf = doorPixel(-10, 8);
assert(leaf[0] > 100 && leaf[0] > leaf[1] && leaf[1] > leaf[2],
  'separate warm timber door leaf remains visibly ajar beside the recess');
assert(doorPixel(-48, 11)[3] > 200, 'stone steps beneath the sill');
assert(doorPixel(-48, 22)[3] < 150, 'the old plank no longer projects onto the bridge');
const first = paint();
const second = paint();
assert.equal(first, second, 'same terrain, mill and sluice paint deterministically');
assert(canvas.toBuffer('image/png').byteLength > 9000, 'nonempty painted terrain and mill');
const reviewDir = 'test-artifacts/greenwood-mill-river';
fs.mkdirSync(reviewDir, { recursive: true });
fs.writeFileSync(reviewDir + '/native-daylight.png', canvas.toBuffer('image/png'));

const motion = V.terrainMotionLines(0, screen, bounds, 12);
assert(motion.length > 0 && motion.length <= 320, 'bounded motion overlay');
assert(motion.some(s => s.kind === 'current'));
for (const stroke of motion) {
  if (stroke.kind === 'current') {
    assert(stroke.points.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)));
    continue;
  }
  assert.equal(stroke.kind, 'reflection');
  assert([stroke.x, stroke.y, stroke.angle, stroke.rx, stroke.ry, stroke.alpha].every(Number.isFinite));
  assert(stroke.rx > stroke.ry && stroke.alpha <= .24);
}
const fixtures = V.lightingFixtures(
  { id: 'greenwood-working-mill', structure: 'vale-working-mill', greenwoodFacility: 'mill' },
  screen(mill), 1, 0,
);
assert.equal(fixtures.length, 1, 'one physical mill fixture');
assert.equal(fixtures[0].fixture, 'glass', 'shared Canvas/Pixi glass contract');
assert.equal(fixtures[0].role, 'mill');
V.drawLightFixtures(ctx, fixtures);
V.atmosphere(ctx, canvas, 0, {
  night: true,
  hero: { x: 650, y: 440 },
  lights: fixtures,
  optimized: true,
});
fs.writeFileSync(reviewDir + '/native-night.png', canvas.toBuffer('image/png'));
assert.equal(saveHash(), snapshot, 'art and lights never mutate gameplay/save state');
// Verify that source intentionally avoids the known generic 58-unit sawtooth
// motif for Greenwood. Other regions continue using their existing painter.
const source = fs.readFileSync('src/prototype/visuals.js', 'utf8');
const nativeSourceSha = crypto.createHash('sha256').update(source).digest('hex');
const documentedSourceSha =
  JSON.parse(fs.readFileSync('docs/evidence/SPRITE_SCOPE_RECONCILIATION.json', 'utf8'))
    .sources['src/prototype/visuals.js'];
console.log('Greenwood artwork provenance SHA256:', nativeSourceSha);
assert.equal(nativeSourceSha, documentedSourceSha, 'reviewed visual source SHA256 must match native Node digest');
assert.match(source, /if \(greenwoodShore\) \{/);
assert.match(source, /ribbon\(-22, '#465a49'\)/);
assert.match(source, /else if \(region !== 1\) \{\s*for \(let y = y1; y < y2; y \+= 58\)/);
console.log('PASS Greenwood mill/sluice, connected wetland, shared banks, deterministic native artwork and night lamp');

// Pixi retains the building and selects a single wheel crop each tick.
// Canvas gameplay uses pose zero. The title supplies elapsed seconds.
const millArt = { ...mill, renderKind: 'prop' };
const paintLayer = (layer, actor = millArt) => {
  const canvas = createCanvas(300,240);
  V.draw(canvas.getContext('2d'),actor,{x:150,y:200},0,false,layer);
  return canvas;
};
const poses = [];
const housing = paintLayer({mode:'static',onPart: part => poses.push(part)});
assert.equal(poses.length,20);
const cycle = Math.PI / 4 / .34;
const fingerprints = new Set();
for (const part of poses) {
  assert(part.wheel);
  const t = (part.index+.5)*cycle/poses.length;
  assert.equal(V.wheelFrame(t),part.index);
  assert.equal(V.wheelFrame(t+cycle),part.index);
  const wheel = paintLayer({mode:'part',index:part.index});
  fingerprints.add(crypto.createHash('sha256').update(wheel.data()).digest('hex'));
  const merged = createCanvas(300,240);
  const ctx = merged.getContext('2d');
  ctx.drawImage(housing,0,0);
  ctx.drawImage(wheel,0,0);
  const direct = paintLayer(null,{...millArt,wheelTime:t}).data();
  const composite = merged.data();
  let differences = 0;
  for (let i=0;i<direct.length;i++)
    if (Math.abs(direct[i]-composite[i])>3) differences++;
  assert(differences < 500,'wheel and mill layers match the title artwork');
}
assert.equal(fingerprints.size,poses.length);
assert.deepEqual(paintLayer(null).data(),paintLayer(null,{...millArt,wheelTime:0}).data());
