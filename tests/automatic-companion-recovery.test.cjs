'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const make = () => new Campaign('normal', 'ranger', () => 0.2);
function ticks(g, count) {
  for (let i = 0; i < count; i++) g.tick(0.1);
}

for (const zone of ['vale', 'crypt']) {
  const g = make();
  if (zone !== 'vale') g.enter(zone);
  const [soldier, archer] = g.s.party;
  const gold = g.hero.gold;
  soldier.hp = 0;
  g.finishPartyDeath(soldier);
  ticks(g, 20);
  archer.hp = 0;
  g.finishPartyDeath(archer);
  ticks(g, 29);
  assert.equal(soldier.hp, 0);
  g.tick(0);
  assert.equal(soldier.hp, 0);
  ticks(g, 1);
  assert.equal(soldier.hp, soldier.maxHp * 0.3);
  assert.equal(archer.hp, 0);
  assert.ok(Math.hypot(soldier.x - g.hero.x, soldier.y - g.hero.y) < 100);
  ticks(g, 20);
  assert.equal(archer.hp, archer.maxHp * 0.3);
  assert.equal(g.zoneId, zone);
  assert.equal(g.hero.gold, gold);
  assert.equal(g.s.party[0], soldier);
  assert.equal(g.s.party[1], archer);
  const restored = Campaign.restore(g.snapshot());
  assert.equal(restored.s.party[1].hp, archer.hp);
}

{
  const g = make();
  const [u, reserve] = g.s.party;
  u.hp = reserve.hp = 0;
  reserve.active = false;
  g.s.companionCareRequests.recovery = g.companionCareCandidate('recovery', null, u.id);
  const enemy = g.zone().enemies.find(e => e.hp > 0 && !e.neutral);
  const advance = n => {
    for (let i = 0; i < n; i++) g.advanceCompanionRecovery(0.1);
  };
  advance(49);
  Object.assign(enemy, { aggro: true, x: g.hero.x + 399, y: g.hero.y });
  advance(55);
  assert.equal(u.hp, 0);
  enemy.x = g.hero.x + 400;
  advance(49);
  assert.equal(u.hp, 0);
  advance(1);
  assert.equal(u.hp, u.maxHp * 0.3);
  assert.equal(reserve.hp, 0);
  assert.equal(g.s.companionCareRequests.recovery, null);
  u.hp = 0;
  advance(49);
  g.restoreFallenCompanion(u);
  assert.equal(u.hp, u.maxHp);
  u.hp = 0;
  advance(1);
  assert.equal(u.hp, 0);
}

{
  const g = make();
  const [u] = g.s.party;
  u.hpTarget = 0;
  g.advanceCompanionRecovery(5);
  assert.equal(u.hpTarget, 0);
  g.rollHp(u, 6);
  assert.equal(u.hp, 0);
  ticks(g, 40);
  const resumed = Campaign.restore(g.snapshot());
  ticks(resumed, 49);
  assert.equal(resumed.s.party[0].hp, 0);
  ticks(resumed, 1);
  assert.equal(resumed.s.party[0].hp, resumed.s.party[0].maxHp * 0.3);
}
console.log('PASS automatic companion recovery across field, dungeon, combat, roster and v5 reload');
