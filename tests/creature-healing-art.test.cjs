'use strict';
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const FX = require('../src/prototype/combat-visuals');
const cfg = require('../src/prototype/rules').enemySupportHealing;
const { createHash } = require('node:crypto');
const canvas = createCanvas(280, 190), ctx = canvas.getContext('2d');
const patient = { id: 'patient', hp: 10, x: 155, y: 133, aggro: false };
const hero = { id: 'hero', hp: 2, x: 155, y: 133 };
const caster = { id: 'caster', x: 52, y: 140, hp: 10 };
const game = { hero, zone: () => ({ enemies: [patient, caster] }),
  enemyHealingActor: u => u !== hero && u.hp > 0 && !u.neutral, s: { party: [] } };
const blank = frame();
function frame(reduced = false) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  FX.enemySupportStatus(ctx, u => u, game, reduced);
  assert.equal(ctx.globalAlpha, 1);
  assert.equal(ctx.getTransform().a, 1);
  return createHash('sha256').update(canvas.data()).digest('hex');
}
const images = new Set();
for (const [id, skill] of Object.entries({
  ...cfg.species, ...cfg.captains, ...cfg.bosses, ...cfg.hatchling, hybrid: 'Hybrid Recovery',
})) {
  const key = id === 'hybrid' ? 'hybridSelfHeal' : id === 'area' ? 'areaHeal' : 'supportHeal';
  const duration = id === 'hybrid' || cfg.captains[id] ? 3 : 5;
  const h = patient[key] = { skill, remaining: 12, seconds: duration };
  const still = frame(true);
  h.seconds -= 1;
  const art = frame();
  assert.notEqual(art, blank, skill);
  images.add(art);
  assert.equal(frame(true), still, skill + ' reduced geometry');
  h.seconds = .42;
  assert.notEqual(frame(), blank, skill + ' continues after announcement');
  h.seconds = 0;
  assert.equal(frame(), blank);
  delete patient[key];
  if (!cfg.species[id]) continue;
  hero.supportEffects = [{ type: 'health', seconds: 4, remaining: 12 }];
  const receipt = FX.queue([{ type: 'heal', resource: 'health', source: 'friend',
    target: 'hero', charmSpecies: id }], game).at(-1);
  assert.equal(receipt.skill, skill);
  assert.equal(receipt.max, 1.2);
  assert.equal(frame(), art, id + ' Charmed art matches the creature');
  hero.supportEffects = [];
  assert.equal(frame(), blank);
}
assert.equal(images.size, 23);
patient.areaHeal = { skill: cfg.species.mireling, seconds: 4, remaining: 5 };
assert.notEqual(frame(), blank);
patient.neutral = true;
assert.equal(frame(), blank);
delete patient.areaHeal;
assert.equal(FX.queue([{ type: 'heal', target: 'hero' }], game).at(-1).max, .55);
console.log('PASS 23 treatments, 12 Charmed equivalents, active timers and reduced motion');
