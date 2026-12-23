'use strict';
const assert = require('node:assert/strict');
const { audio } = require('./helpers/audio-context.cjs');
const a = audio();
a.ctx.createBuffer = (channels, length, rate) => {
  assert.equal(channels, 1);
  assert.equal(rate, 24000);
  assert(length <= rate * 0.75);
  const data = new Float32Array(length);
  return { getChannelData: () => data };
};
const names = [
  'bone',
  'drain',
  'hoarfrost',
  'call',
  'command',
  'shove',
  'bog',
  'snap',
  'maul',
  'chop',
  'chain',
  'coins',
  'stone',
  'wood',
  'steel',
  'bow',
  'claw',
  'ice',
  'water',
  'ember',
  'vortex',
  'ward',
  'roots',
  'flight',
  'spirit',
];
const rendered = new Set();
for (const name of names) {
  assert(a.encounterGesture(name));
  const [voice] = a.voices;
  assert.equal(a.voices.size, 1);
  const clip = voice.osc.buffer;
  const data = clip.getChannelData(0);
  assert(
    data.every((x) => Number.isFinite(x) && Math.abs(x) < 0.5),
    name,
  );
  assert(
    data.some((x) => Math.abs(x) > 0.01),
    name,
  );
  assert(Math.abs(data.at(-1)) < 0.001);
  rendered.add(Buffer.from(data.buffer).toString('base64'));
  a.encounterGesture(name);
  assert.equal(a.voices.size, 1, 'same-tick accents share one voice');
  voice.osc.onended();
  a.ctx.currentTime += 1;
  a.lastWarning = a.ctx.currentTime;
  a.encounterGesture(name, 1, 0.84);
  const [repeat] = a.voices;
  assert.equal(repeat.osc.buffer, clip);
  assert(repeat.gain.gain.value < 0.5);
  repeat.osc.onended();
  a.ctx.currentTime += 1;
}
assert.equal(rendered.size, names.length);
assert.equal(a.voices.size, 0);
// The phase path has no release. A gesture tested only through enemyGesture
// would miss every Ringleader frenzy.
const phases = audio(),
  heard = [];
phases.encounterGesture = (name) => heard.push(name);
for (const material of ['bone', 'wet', 'steel', 'spectral'])
  phases.enemyAccent(0, { action: 'frenzy', material }, 'phase');
assert.deepEqual(heard, ['bone', 'bog', 'command', 'spirit']);
for (const slot of [1, 3, 4])
  phases.enemyGesture(
    0,
    { skillId: 'boss/crypt/' + slot, material: 'bone', geometry: {} },
    'normal',
  );
assert.deepEqual(heard.slice(-3), ['bone', 'drain', 'hoarfrost']);
const guard = { type: 'spell', kind: 'soldierGuard', x: 91, y: 47 };
const fx = require('../src/prototype/combat-visuals.js');
const cues = fx.queue([guard], {}, []);
assert.equal(cues.length, 1);
assert.equal(cues[0].type, 'ability');
const ctx = require('@napi-rs/canvas').createCanvas(180, 90).getContext('2d');
fx.ability(ctx, (p) => p, cues[0]);
assert(ctx.getImageData(0, 0, 180, 90).data.some((v) => v > 0));
console.log('PASS encounter material buffers, warning duck, cooldown, cleanup and Soldier guard');
