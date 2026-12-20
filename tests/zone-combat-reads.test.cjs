'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
Campaign.enableRoguePlaytest();

for (const [index, region] of ['vale', 'march', 'highlands', 'frontier', 'crown'].entries()) {
  const g = new Campaign(
    'developer',
    ['paladin', 'mage', 'rogue', 'ranger', 'ranger'][index],
    () => 0.73,
  );
  g.enter(region);
  const z = g.zone();
  const original = g.zone;
  let lookups = 0;
  g.zone = function () {
    lookups++;
    return original.call(this);
  };
  g.updateEnemies(1 / 30);
  assert(lookups < z.enemies.length, region + ' should not prepare the map per enemy');
  const enemy = z.enemies.find((e) => !e.neutral && e.hp > 0);
  for (const e of z.enemies) e.aggro = false;
  assert.equal(g.manaCombatActive(), false);
  Object.assign(enemy, { x: g.hero.x, y: g.hero.y, aggro: true, returning: 0 });
  assert.equal(g.manaCombatActive(), true);
  enemy.returning = 1;
  assert.equal(g.manaCombatActive(), false);
  const loaded = Campaign.restore(g.snapshot(), () => 0.73);
  assert.equal(loaded.liveZone(), loaded.zone());
  assert.notEqual(loaded.liveZone(), z);
}

// A replaced zone can have the same name. Stop before touching the next enemy.
for (const sameId of [true, false]) {
  const g = new Campaign('normal', 'ranger', () => 0.73);
  g.enter('frontier');
  g.enter('crown');
  const old = g.zone();
  let visits = 0;
  const original = g.cooldownRecoveryElapsed;
  g.cooldownRecoveryElapsed = function (unit, dt, hostile) {
    if (hostile && old.enemies.includes(unit) && ++visits === 1) {
      if (sameId) this.s.zones.crown = { ...old, enemies: [] };
      else this.s.zone = 'frontier';
    }
    return original.call(this, unit, dt, hostile);
  };
  g.updateEnemies(1 / 30);
  assert.equal(visits, 1);
}
console.log('PASS live combat reads, roster cost, restored zones and mid-update replacement');
