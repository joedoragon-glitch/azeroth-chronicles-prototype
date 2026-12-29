'use strict';
// PR #997: outdoor Greenwood lighting, version C.
// Test the real Canvas painter and Pixi's GPU command description together.
const assert = require('node:assert/strict');
const Visuals = require('../src/prototype/visuals.js');
const Bridge = require('../tools/webgl-pilot/pixi-scene-bridge.js');

const parseRgba = (s) => {
  const m = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(String(s));
  assert(m, 'invalid color stop: ' + s);
  return m.slice(1).map(Number);
};
const almost = (a, b, description) =>
  assert(Math.abs(a - b) <= 1e-5, description + ': ' + a + ' vs ' + b);

function canvasGrade({ region, darkness, phase = 'night', peace = false, warmth = 0 }) {
  let alpha = 1;
  const drawings = [];
  const makeGradient = () => ({
    stops: [],
    addColorStop(at, rgba) { this.stops.push({ at, rgba }); },
  });
  const ctx = {
    save() {}, restore() {}, translate() {}, scale() {},
    get globalAlpha() { return alpha; },
    set globalAlpha(value) { alpha = value; },
    createLinearGradient: makeGradient,
    createRadialGradient: makeGradient,
    fillRect() { drawings.push({ fill: this.fillStyle, alpha }); },
  };
  Visuals.atmosphere(ctx, { width: 960, height: 540 }, region, {
    night: darkness >= 1,
    peace,
    daylight: { phase, darkness, warmth, progress: peace ? 0.5 : 1 },
    optimized: true, // Keeps mandatory night grade, omits only decorative effects.
    hero: null,
    lights: [],
    dungeon: false,
    room: false,
  });
  return drawings;
}

for (let region = 0; region < 5; region++) {
  for (const darkness of [0.0001, 0.25, 0.5, 0.75, 0.9999, 1]) {
    const native = canvasGrade({ region, darkness })[1];
    const pixi = Bridge.atmosphereLayers({ region, darkness }).find((l) => l.type === 'night');
    assert.equal(pixi.type, 'night');
    assert.equal(native.fill.stops.length, 2);
    for (let index = 0; index < 2; index++) {
      const canvasStop = parseRgba(native.fill.stops[index].rgba);
      const pixiStop = parseRgba(pixi.colorStops[index].color);
      assert.deepEqual(pixiStop.slice(0, 3), canvasStop.slice(0, 3),
        'Canvas and Pixi RGB must match for region ' + region);
      almost(pixiStop[3], canvasStop[3] * native.alpha,
        'Canvas/Pixi composite alpha region=' + region + ', darkness=' + darkness);
    }
  }
}
// Regional skies retain local differences over a common world.
for (const [region, top, bottom] of [
  [1, [27, 56, 89, .49], [18, 34, 62, .49]],
  [2, [32, 57, 100, .49], [16, 30, 60, .49]],
  [3, [26, 65, 129, .42], [12, 46, 97, .42]],
  [4, [35, 56, 82, .49], [20, 35, 53, .49]],
]) {
  const [moon, night] = Bridge.atmosphereLayers({ region, darkness: 1 });
  assert.equal(moon.blendMode, 'multiply');
  assert.equal(canvasGrade({ region, darkness: 1 })[0].fill, 'rgb(' + moon.rgb + ')');
  assert.deepEqual(parseRgba(night.colorStops[0].color), top);
  assert.deepEqual(parseRgba(night.colorStops[1].color), bottom);
}
const atNight = Bridge.atmosphereLayers({ region: 0, darkness: 1 });
assert.deepEqual(parseRgba(atNight[1].colorStops[0].color), [39, 52, 98, 0.49]);
assert.deepEqual(parseRgba(atNight[1].colorStops[1].color), [19, 28, 62, 0.49]);

// The familiar olive-green meadow should no longer dominate the cool moonlit grade.
// This is a bounded compositing diagnostic, not a substitute for artistic screenshots.
const mix = (under, over) => under.map((n, i) => n * (1 - over[3]) + over[i] * over[3]);
assert.equal(canvasGrade({ region: 0, darkness: 1 })[0].fill, 'rgb(166,176,220)');
assert.equal(atNight[0].blendMode, 'multiply');
assert.deepEqual(atNight[0].rgb, [166, 176, 220]);
const moonlit = (base) => mix(base.map((v, i) => v * atNight[0].rgb[i] / 255),
  parseRgba(atNight[1].colorStops[0].color));
const newGrass = moonlit([80, 114, 72]);
assert(newGrass[2] > newGrass[1], 'full night meadow must read blue over green');
const newRoad = moonlit([155, 133, 92]);
const luma = ([red, green, blue]) => red * 0.2126 + green * 0.7152 + blue * 0.0722;
assert(luma(newRoad) - luma(newGrass) > 7, 'path must remain readable from grass');

// Outdoor sun crosses opposite edges of the same sky in all five regions.
for (let region = 0; region < 5; region++) {
  for (const phase of ['sunset','sunrise','victory-sunrise']) {
  const c = canvasGrade({ region, darkness: 0.5, phase, warmth: 1 });
  const canvasWarmth = c.find((draw) => draw.fill?.stops?.length === 4);
  assert(canvasWarmth, 'Canvas sunset gradient required');
  const p = Bridge.atmosphereLayers({ region, darkness: 0.5, phase, warmth: 1 })
    .find((layer) => layer.type === 'warmth');
  assert(p, 'Pixi sunset gradient required');
  assert.equal(p.style, 'radial');
  assert.equal(p.center.x < .5, phase === 'sunset');
  for (let i = 0; i < 4; i++) {
    const fromCanvas = parseRgba(canvasWarmth.fill.stops[i].rgba);
    const fromPixi = parseRgba(p.colorStops[i].color);
    assert.deepEqual(fromPixi.slice(0, 3), fromCanvas.slice(0, 3));
    almost(fromPixi[3], fromCanvas[3] * canvasWarmth.alpha, phase + ' intensity parity');
  }
  }
}
const motes = Visuals.atmosphereMotes({
  ...require('./atmosphere-fixture.cjs'),
  width: 960, height: 540, region: 0, darkness: 1, time: 7,
});
assert.equal(motes.length, 28);
assert.deepEqual(motes[0].rgb, [247, 255, 152], 'fireflies replace pollen at night');
assert.equal(Visuals.atmosphereMotes({
  ...require('./atmosphere-fixture.cjs'),
  width: 960, height: 540, region: 0, darkness: 1, time: 7, optimized: true,
}).length, 0);

// At the 30-second phase boundaries, the night grade has no sudden alpha change.
for (const [a, b] of [[0, 0.000001], [0.999999, 1]]) {
  const first = Bridge.atmosphereLayers({ region: 0, darkness: a }).find((l) => l.type === 'night');
  const second = Bridge.atmosphereLayers({ region: 0, darkness: b }).find((l) => l.type === 'night');
  if (!first) assert(a === 0, 'no night layer at daylight endpoint');
  if (first && second)
    almost(parseRgba(first.colorStops[0].color)[3],
      parseRgba(second.colorStops[0].color)[3], 'continuous boundary darkness');
}
console.log('PASS Greenwood day/night Canvas+Pixi grades, sunset, motes, and five regional skies');


// Native real-Campaign review frames: preserve the pre-change main artist as
// an actual render reference, not a simulated color swatch or invented art.
if (process.env.CI_BASE_SHA) {
  const fs = require('node:fs');
  const path = require('node:path');
  const cp = require('node:child_process');
  const vm = require('node:vm');
  const { createRequire } = require('node:module');
  const { createCanvas } = require('@napi-rs/canvas');
  const Campaign = require('../src/prototype/engine.js');
  const Renderer = require('../src/prototype/renderer.js');
  const CombatVisuals = require('../src/prototype/combat-visuals.js');
  const source = cp.execFileSync('git', [
    'show', process.env.CI_BASE_SHA + ':src/prototype/visuals.js',
  ], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  const virtualModule = { exports: {} };
  vm.runInNewContext(source, {
    module: virtualModule,
    require: createRequire(path.join(__dirname, '../src/prototype/visuals.js')),
    performance: { now: () => 16000 },
  }, { filename: 'main-before-greenwood-moonlight.js' });
  const oldVisuals = virtualModule.exports;
  assert.equal(typeof oldVisuals.atmosphere, 'function');
  const output = path.join(__dirname, '..', 'test-artifacts', 'greenwood-809');
  fs.mkdirSync(output, { recursive: true });
  const frames = [], width = 880, height = 560;
  const game = new Campaign('normal', 'paladin', () => 0.73);
  assert(game.enter('vale'));
  const spots = [
    ['millhaven', Campaign.data.towns[0]],
    ['orchard', [780, 2100]],
  ];
  const clocks = [
    ['day', 245], ['sunset', 345], ['night', 480], ['sunrise', 585],
  ];
  const render = (visuals, x, y) => {
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    const artist = Renderer.create({
      canvas: { width, height }, ctx, getGame: () => game,
      platform: {
        cameraZoom: 1.5,
        cameraAnchor: (w, h) => ({ x: w * 0.56, y: h * 0.52 }),
      },
      Campaign,
      PrototypeVisuals: visuals,
      PrototypeCombatVisuals: CombatVisuals,
      chargePresentation: () => null,
      isPaused: () => false,
      now: () => 16000,
    });
    artist.setOptimizationMode(true); // stable before/after grade comparison
    const state = JSON.stringify(game.s);
    artist.draw();
    assert.equal(JSON.stringify(game.s), state, 'painting must not change game state');
    return canvas.toBuffer('image/png');
  };
  // Native Canvas terrain and atmospheric motion normally consult the real
  // wall clock. Freeze it for paired visual evidence, without changing gameplay.
  const performanceDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'performance');
  Object.defineProperty(globalThis, 'performance', {
    configurable: true, writable: true, value: { now: () => 16000 },
  });
  try {
    for (const [spot, coord] of spots) {
      assert(coord && coord.length === 2);
      game.hero.x = coord[0]; game.hero.y = coord[1];
      for (const [phase, clock] of clocks) {
        game.s.clock = clock;
        const previous = render(oldVisuals, ...coord);
        const proposed = render(Visuals, ...coord);
        // Isolate the grade from the deliberate daytime water changes.
        if (phase === 'day') {
          const reference = render({...Visuals, atmosphere:oldVisuals.atmosphere}, ...coord);
          assert(reference.equals(proposed), 'Greenwood daytime grade must remain pixel-identical');
        }
        const filename = spot + '-' + phase;
        fs.writeFileSync(path.join(output, filename + '-before.png'), previous);
        fs.writeFileSync(path.join(output, filename + '-candidate.png'), proposed);
        frames.push({ spot, phase, identical: previous.equals(proposed) });
      }
    }
  } finally {
    if (performanceDescriptor)
      Object.defineProperty(globalThis, 'performance', performanceDescriptor);
    else delete globalThis.performance;
  }
  assert(frames.every((f) => f.phase === 'day' || !f.identical),
    'sunset/night/sunrise must render a visible grading change');
  fs.writeFileSync(path.join(output, 'review-index.json'),
    JSON.stringify({ contract: 'PR #997 version C, source-native Canvas screenshots at 150%',
      base: process.env.CI_BASE_SHA, generatedFrom: process.env.GITHUB_SHA || 'local',
      optimizedForDeterminism: true,
      approvedDirection: 'C', pixiDeviceVerification: false, frames }, null, 2) + '\n');
  console.log('PASS 16 native aligned before/candidate Greenwood screenshots; review in CI artifact');
}
