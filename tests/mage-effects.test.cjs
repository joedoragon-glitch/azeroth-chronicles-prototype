'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Audio = require('../src/prototype/audio.js');
const art = require('../src/prototype/hero-presentation.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

// Route live campaign receipts through both production owners. Check drawing
// contracts here. Pixel appearance and sound still warrant a separate review.
const audio = new Audio({ muted: false, effects: 1 });
const starts = [];
audio.buses = { effects: {} };
audio.ctx = {
  state: 'running', currentTime: 1,
  createBuffer: (_, length) => {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  },
  createBufferSource: () => ({
    connect() {}, disconnect() {}, start(time) { starts.push(time); },
  }),
  createGain: () => ({ gain: {}, connect() {}, disconnect() {} }),
};
function release() {
  for (const v of audio.voices) v.osc.onended();
  assert.equal(audio.voices.size, 0);
}
let depth = 0, strokes = 0;
const ctx = new Proxy({
  save() { depth++; }, restore() { assert(depth-- > 0); },
  createRadialGradient() { return { addColorStop() {} }; },
}, {
  get(obj, k) {
    return obj[k] ?? ((...args) => {
      if (k === 'stroke' || k === 'fill') strokes++;
      for (const v of args) if (typeof v === 'number') assert(Number.isFinite(v), k);
    });
  },
});
const screen = ({ x, y }) => ({ x: (x - y + 900) * .76 + 280, y: (x + y - 1900) * .27 + 180 });
const modes = [{}, { optimized: true }, { reduced: true }];
for (let index = 0; index < 19; index++) {
  const wet = index > 16, slot = wet ? 7 : Math.ceil(index / 2) || 1;
  const charged = index > 0 && index % 2 === 0;
  const g = new Campaign('normal', 'mage', () => .95);
  completeFieldOpening(g);
  const h = g.hero;
  Object.assign(h, { x: 500, y: 1400, order: null, hp: 2000, maxHp: 2000, level: 32 });
  h.skills.fill(8);
  g.s.party = [];
  g.s.mercyTime = 0;
  g.updateEnemies = () => {};
  g.rollSkillBlock = () => .99;
  const foes = [0, 1, 2, 3, 4].map(i => {
    const d = (index === 12 ? 44 : 115) + 41 * i;
    return g.makeEnemy({ species: 'goblin', name: 'Relay', level: 1, hp: 100000,
      damage: 1, xp: 0, gold: 0 }, { x: h.x + d, y: h.y - d });
  });
  Object.assign(g.zone(), { enemies: foes, props: [], buildings: [], npcs: [] });
  g.engage(foes[0]);
  if (wet) assert(g.cast(8, null, false));
  g.effects.length = 0;
  if (index === 5) foes[0].telegraph = { timer: 1, total: 1, family: 'thorn', index: 0 };
  assert(g.cast(slot, foes[0].id, charged, null, index === 0));
  h.basicCd = 50;
  const before = starts.length;
  strokes = 0;
  const receipts = [];
  let beamContacts = 0;
  for (let frame = 0; frame < 30; frame++) {
    g.tick(1 / 30, { x: 0, y: 0, speedFactor: 1 });
    audio.ctx.currentTime += 1 / 30;
    const events = g.effects.splice(0).filter(art.owns);
    for (const e of events) {
      if (e.type === 'heroSkillArea' && e.phase === 'complete') beamContacts += e.hits;
      audio.effect(e);
    }
    art.queue(events, (effect, type, life) => receipts.push({ ...effect, type, max: life, life: life / 2 }));
    for (const p of g.s.projectiles || [])
      if (p.source === 'hero') art.projectile(ctx, screen, p, 'mage', false, h);
  }
  for (const mode of modes) {
    for (const f of receipts) art.draw(ctx, screen, f, mode);
    if (g.activeWaterball()) art.waterball(ctx, screen(h), g.activeWaterball(), g.s.time, mode.reduced, mode.optimized);
    assert.equal(depth, 0);
  }
  if (index === 2) {
    assert(beamContacts > 0);
    assert(g._heroSkillEffects?.every(e => e.kind !== 'wide-beam'));
  }
  if (index === 4) assert.equal(receipts.filter(e => e.stage === 'area').length, 1);
  assert(strokes > 0, 'silent painter ' + index);
  assert(starts.length > before && starts.length <= before + 5, 'audio count ' + index);
  release();
}
for (const stage of ['build', 'rise', 'ready', 'cancel'])
  audio.effect({ type: 'heroCharge', class: 'mage', slot: 6, stage });
assert.equal(audio.voices.size, 4);
release();
audio.ctx.currentTime += 1;
const blocked = { type: 'chargedArea', class: 'mage', slot: 7, water: true,
  chain: [{ blocked: false }, { blocked: true, intercepted: 3 }] };
const at = audio.ctx.currentTime;
audio.effect(blocked);
assert.deepEqual(starts.slice(-5).map(t => Math.round((t - at) * 1000)), [0, 45, 120, 195, 270]);
release();
audio.effect(blocked);
assert.equal(audio.voices.size, 0, 'duplicate suppression also covers relay accents');
for (const buffer of audio.mageBuffers.values()) {
  const samples = buffer.getChannelData(0);
  assert(samples.every(Number.isFinite) && samples.some(x => Math.abs(x) > .01));
  assert(samples.every(x => Math.abs(x) <= .171));
}
audio.effect({ type: 'swing', actor: 'hero', class: 'paladin', slot: 1, combo: 1 });
assert(audio.paladinBuffers.has('cut'));
release();
console.log('PASS 19 Mage presentations, charge, interception, PCM bounds, cleanup and Paladin routing');
