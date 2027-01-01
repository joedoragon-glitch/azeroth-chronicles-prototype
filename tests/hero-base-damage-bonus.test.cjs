'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Skills = require('../src/prototype/skill-reference.js');
const { balance, rogueHeroFoundation } = Campaign.rules;
const initial = balance.heroBaseDamageBonus;
assert.ok(Number.isFinite(initial));
Campaign.enableRoguePlaytest();

try {
  for (const heroClass of ['paladin', 'mage', 'ranger', 'rogue']) {
    const g = new Campaign('normal', heroClass, () => 0.95);
    const enemy = g.zone().enemies.find(e => e.species === 'goblin' && !e.ranged);
    g.zone().enemies = [enemy];
    g.s.valeFieldAwakened = true;
    g.s.heroTarget = enemy.id;
    Object.assign(g.hero, { x: enemy.x - 45, y: enemy.y });
    const power = g.power();
    for (const bonus of [initial, 0, initial + 4]) {
      balance.heroBaseDamageBonus = bonus;
      g.hero.basicCd = 0;
      g.resetBasicCombo();
      g.s.projectiles = [];
      let contact;
      g.damage = (_, amount) => { contact = amount; return true; };
      assert.ok(g.cast(1, enemy.id, false, null, true), heroClass);
      const expected = power + bonus;
      const factor = heroClass === 'rogue' ? rogueHeroFoundation.basic.primaryMultiplier : 1;
      assert.equal(contact ?? g.s.projectiles[0]?.damage, expected * factor, heroClass);
      assert.equal(g.terrainAttackPower(g.hero, true), expected);
      assert.equal(g.power(), power);
      if (heroClass === 'ranger') {
        const metrics = Skills.describe(g, 1).tap.metrics;
        assert.equal(metrics.find(m => m.key === 'damage').value, expected);
        assert.equal(metrics.find(m => m.key === 'snapDamage').value, expected * 2);
      }
    }
    balance.heroBaseDamageBonus = initial;
  }
} finally {
  balance.heroBaseDamageBonus = initial;
}
