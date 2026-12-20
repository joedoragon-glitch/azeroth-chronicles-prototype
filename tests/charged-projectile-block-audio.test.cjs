'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

// Read the resolved hit even on builds that animate the displayed HP separately.
const hp = (g, unit) => g.targetHp ? g.targetHp(unit) : unit.hp;
function shot(cls, blocked) {
  const g = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(g);
  const x = Campaign.rules.barriers[0].bounds[1] + 400, y = 1700;
  Object.assign(g.hero, { x, y, order: null });
  g.hero.skills.fill(1);
  g.s.party = [];
  g.s.mercyTime = 0;
  g.s.time = 30;
  const zone = g.zone();
  zone.props = [];
  zone.enemies = [];
  // Part Two replaces the travelling beam with point-blank Arcane Compression.
  const compression = cls === 'mage' && typeof g.arcaneCompressionAtRank === 'function';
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
    assert.equal(hp(g, enemy) < before, !blocked);
    assert(!g.effects.slice(start).some(e => e.type === 'chargedImpact'));
    return;
  }
  assert.equal(shots.length, cls === 'ranger' ? 3 : 1, cls + ' charged releases');
  for (let t = 0; t < 3.5 && g.s.projectiles.length; t += 0.05) {
    g.s.time += 0.05;
    g.updateProjectiles(0.05);
  }
  const events = g.effects.slice(start);
  const contacts = events.filter(e => e.type === 'projectileImpact' && e.target === enemy.id);
  assert.equal(contacts.length, shots.length);
  assert(contacts.every(e => e.landed === !blocked));
  assert.equal(events.filter(e => e.type === 'skillBlocked').length, blocked ? shots.length : 0);
  if (blocked) assert.equal(hp(g, enemy), before);
  else assert(hp(g, enemy) < before);
  assert.equal(events.filter(e => e.type === 'chargedImpact').length, blocked ? 0 : 1,
    cls + ' emits one success burst only on a landed finisher');
}
for (const cls of ['ranger', 'mage']) for (const blocked of [true, false]) shot(cls, blocked);
console.log('PASS charged Ranger and Mage impacts, native Skill Block and success cues');
