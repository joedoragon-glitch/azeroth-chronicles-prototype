'use strict';
// Actual native rules and methods; controlled actors and clock.
const assert = require('node:assert/strict');
const R = require('../src/prototype/rules.js');
class Fixture {}
require('../src/prototype/combat.js').install(Fixture, { R });
require('../src/prototype/hero-combat.js').install(Fixture, { R });
const g = new Fixture();
Object.assign(g, { s: { time: 100 }, zoneId: 'vale', hero: { class: 'paladin', hp: 100 }, peace: false });
const near = (a, b) => assert(Math.abs(a-b) < 1e-8, a + ' != ' + b);
const actor = { hp: 100, damage: 100, cd: 8, specialCd: 12 };
assert.equal(g.applyWeaken(actor, 3, 2), 3);
near(g.weakenedEnemyDamage(actor), 70);
assert.equal(g.applyWeaken(actor, 3, 5), 3);
assert.equal(g.applyWeaken(actor, 4, 9), 1);
assert.equal(g.applyWeaken(actor, 1, 20), 0);
assert.equal(g.weakenState(actor).count, 7);
near(g.weakenedEnemyDamage(actor), 30);
g.s.time = 102;
assert.equal(g.weakenState(actor).count, 4);
assert.equal(g.cleanseWeaken(actor, 2), 2);
assert.equal(g.weakenState(actor).until, 105);
assert.equal(g.weakenState(actor).count, 2);
g.s.time = 105;
assert.equal(g.weakenState(actor).count, 0);
for (let rank = 1; rank <= 8; rank++) {
  for (const [form, stacks, duration] of [
    ['tap', rank === 8 ? 3 : rank >= 3 ? 2 : 1, 3],
    ['charged', rank >= 3 ? 2 : 1, 4], ['wave', 2, 5],
  ]) {
    g.clearWeaken(actor);
    assert.equal(g.weakenEnemy(actor, rank, null, form), stacks);
    assert.equal(g.weakenState(actor).count, stacks);
    near(g.weakenState(actor).until, g.s.time + duration + (rank - 1) * 0.5);
  }
}
g.applyWeaken(actor, 2, 10);
Object.assign(actor, { slow: 5, slowStacks: 4, rogueSlow: 3, tauntUntil: 999,
  fractureUntil: 999, fractureFraction: 0.25, mageFractures: {} });
g.cleanseEnemyNegativeConditions(actor);
assert.equal(g.weakenState(actor).count, 0);
assert.equal(actor.slow, 0);
for (const key of ['slowStacks','rogueSlow','tauntUntil','mageFractures'])
  assert.equal(actor[key], undefined);
assert.equal(actor.cd, 8);
assert.equal(actor.specialCd, 12);
assert.equal(g.rogueWeakenStacks(0.28), 3);
assert.equal(g.rogueWeakenStacks(0.30), 3);
assert.equal(g.rogueWeakenStacks(0.40), 4);
g.applyWeaken(g.hero, 1, 4);
near(g.weakenFactor(g.hero), 0.9);
g.zoneId = 'crown';
assert.equal(g.weakenState(g.hero).count, 0);
assert.equal(g.applyWeaken({ hp: 0 }, 1, 3), 0);
console.log('PASS native independent Weaken stacks, cap, cleanse ordering, all Paladin ranks, migration and zone scope');
