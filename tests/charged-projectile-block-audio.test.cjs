'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

// Read the resolved hit even on builds that animate the displayed HP separately.
const hp = (g, unit) => g.targetHp(unit);
function shot(cls, blocked) {
  const g = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(g);
  const x = Campaign.rules.barriers[0].bounds[1] + 400, y = 1700;
  Object.assign(g.hero, { x, y, order: null });
  g.hero.skills.fill(1);
  if (cls === 'ranger') g.hero.rangerLevels[g.skillLesson(6, true)] = 1;
  g.s.party = [];
  g.s.mercyTime = 0;
  g.s.time = 30;
  const zone = g.zone();
  zone.props = [];
  zone.enemies = [];
  // Part Two replaces the travelling beam with point-blank Arcane Compression.
  const compression = cls === 'mage';
  const enemy = g.makeEnemy(
    { species: 'goblin', name: 'Charge contact', level: 5,
      hp: 100000, damage: 0, gold: 0, xp: 0 },
    { x: x + (compression ? 60 : 250), y },
  );
  zone.enemies = [enemy];
  assert(g.clearSegment(g.hero, enemy) && g.line(g.hero, enemy));
  g.engage(enemy);
  const before = hp(g, enemy);
  const start = g.effects.length;
  g.rollSkillBlock = () => blocked ? 0 : 0.99;
  assert(g.cast(6, enemy.id, true, g.chargedEncounterSnapshot()));
  const shots = g.s.projectiles.filter(p => p.source === 'hero' && p.charged);
  if (compression) {
    assert.equal(shots.length, 0);
    assert(hp(g, enemy) < before);
    assert(!g.effects.slice(start).some(e => e.type === 'chargedImpact'));
    return before - hp(g, enemy);
  }
  for (let t = 0; t < 3.5 && g.s.projectiles.length; t += 0.05) {
    g.s.time += 0.05;
    g.updateProjectiles(0.05);
  }
  const events = g.effects.slice(start);
  const contacts = events.filter(e => e.type === 'projectileImpact' && e.target === enemy.id);
  assert.equal(contacts.length, shots.length);
  assert(contacts.every(e => e.landed === !blocked));
  assert.equal(events.filter(e => e.type === 'skillBlocked').length, blocked ? shots.length : 0);
  assert(hp(g, enemy) < before);
  assert(!events.some(e => e.type === 'chargedImpact'));
  const contact = contacts[0];
  const visuals = require('../src/prototype/combat-visuals').queue([contact], g);
  assert.equal(visuals.length, 1);
  assert.equal(visuals[0].life, blocked ? 0.12 : 0.36);
  class Audio {}
  require('../src/prototype/audio-hero').install(Audio);
  const audio = new Audio(), sounds = [];
  Object.assign(audio, { ctx: { state: 'running', currentTime: 2 }, settings: {},
    mixLevel: () => 1, voices: new Set(), allowSfx: () => true, playSoundEvent: () => false });
  for (const key of ['tone', 'sweep', 'noiseBurst']) audio[key] = () => sounds.push(key);
  audio.heroSkillEffect(contact);
  assert.deepEqual(sounds, blocked ? ['noiseBurst'] : ['noiseBurst', 'tone']);
  return before - hp(g, enemy);
}
for (const cls of ['ranger', 'mage']) {
  const normal = shot(cls, false), blocked = shot(cls, true);
  assert(Math.abs(blocked - normal * 0.25) < 1e-7, cls + ' blocked damage');
}
console.log('PASS charged Ranger and Mage impacts, native Skill Block and success cues');
