'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const rules = Campaign.rules.balance;
for (const fortified of [false, true]) {
  const g = new Campaign('normal', 'ranger', () => 0.95);
  const e = g.zone().enemies.find(u => u.species === 'goblin' && !u.ranged &&
    u.form === 'normal' && !u.guard && !!g.enemyFort(u) === fortified && g.enemyArmor(u) === 8);
  assert.ok(e);
  g.zone().enemies = [e];
  g.s.valeFieldAwakened = true;
  g.s.heroTarget = e.id;
  e.aggro = true;
  Object.assign(g.hero, { x: e.x - 90, y: e.y });
  const hp = [e.hp];
  for (let i = 0; i < 10 && g.targetHp(e) > 0; ++i) {
    assert.ok(g.cast(1, e.id, false, null, true));
    const [arrow] = g.s.projectiles;
    assert.equal(arrow.damage, (g.power() + rules.heroBaseDamageBonus) * [1, 1.1, 1.2][i % 3]);
    for (let j = 0; j < 150; ++j) {
      g.updateProjectiles(1 / 60);
      g.rollHp(e, 1 / 60, true);
      g.s.time += 1 / 60;
      g.hero.basicCd = Math.max(0, g.hero.basicCd - 1 / 60);
    }
    hp.push(+g.targetHp(e).toFixed(3));
    assert.ok(Math.abs(e.hp - g.targetHp(e)) < 1e-6);
  }
  if (rules.heroBaseDamageBonus === 12) {
    assert.deepEqual(hp, fortified ? [101, 86.6, 70.28, 52.04, 37.64, 21.32, 3.08, 0] : [101, 77, 49.8, 19.4, 0]);
  }
  const first = Math.max(3, g.power() + rules.heroBaseDamageBonus -
    8 * rules.classPassives.defaultArmorEffectiveness);
  assert.ok(Math.abs(hp[0] - hp[1] - first * (fortified ? 0.6 : 1)) < 1e-6);
}
