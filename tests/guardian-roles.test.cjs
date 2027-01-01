'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const R = Campaign.rules;
const c = new Campaign('normal', 'paladin', () => .2);
for (const id of [...Campaign.data.regions.map(r => r.id), ...Campaign.dungeonIds,
  'supply-vale', 'supply-march', 'supply-highlands', 'supply-crown']) {
  c.enter(id);
  const i = c.regionIndex();
  const guards = c.zone().enemies.filter(e => e.guard && !e.captain && !e.roomCaptain);
  assert(guards.length, id);
  for (const e of guards) {
    const role = (e.ranged ? R.ordinaryRangedScaling : R.ordinaryMeleeScaling)[i];
    const hp = Math.round((65 + i * 105) * role.hp);
    const power = Math.round((7 + i * 8) * role.damage);
    assert.equal(e.baseHp, Math.round(hp * 1.3), id);
    assert.equal(e.baseDamage, Math.ceil(power * 118 / 100), id);
    assert.equal(c.enemyBaseArmor(e), Math.round(R.enemyArmor.regular[e.species][+!!e.ranged] * 1.25));
  }
  const front = guards.find(e => !e.ranged);
  const back = guards.find(e => e.ranged);
  if (front && back) assert(back.maxHp < front.maxHp, id);
}
for (const [species, row] of Object.entries(R.enemyArmor.regular))
  assert.deepEqual(R.enemyArmor.guardian[species], row.map(x => Math.round(x * 1.25)));
console.log('PASS field, dungeon and Treasury roles plus ordinary and Ringleader armor');

const g = new Campaign('normal', 'paladin', () => .2);
g.enter('crypt');
const pair = g.zone().enemies.filter(e => e.guard && e.species === 'goblin');
const first = pair.find(e => e.ranged), second = pair.find(e => !e.ranged);
g.streak(first);
g.streak(second);
const raw = g.snapshot(), z = raw.zones.crypt;
const actors = z.enemies.filter(e => e.guard);
for (const e of [...actors, raw.pending['crypt:goblin'].base])
  Object.assign(e, { baseHp: 107, maxHp: 107, hp: 107, baseDamage: 9, damage: 9, guardianBalanceVersion: 2 });
Object.assign(raw.pending['crypt:goblin'].first, { baseHp: 107, baseDamage: 9 });
Object.assign(actors[0], { hp: 53.5, hpTarget: 26.75 });
Object.assign(actors[1], { hp: 20, hpTarget: 0, hpDebt: 107 * .3 });
actors[2].hp = 0;
const restored = Campaign.restore(raw, () => .2);
const find = (game, index) => game.zone().enemies.find(e => e.id === actors[index].id);
const wounded = find(restored, 0), dying = find(restored, 1);
assert.equal(wounded.hp, wounded.maxHp / 2);
assert.equal(wounded.hpTarget, wounded.maxHp / 4);
assert.equal(dying.hpTarget, 0);
assert(Math.abs(dying.hpDebt / dying.maxHp - .3) < 1e-9);
assert.equal(find(restored, 2).hp, 0);
restored.updateElites(3);
const leaders = restored.zone().enemies.filter(e => e.form === 'ringleader');
assert.equal(leaders.length, 2);
const again = Campaign.restore(restored.snapshot());
for (const e of leaders) {
  const source = e.ranged ? first : second;
  assert.equal(e.baseHp, source.baseHp * 2.5);
  assert.equal(e.baseDamage, Math.ceil(source.baseDamage * 1.5));
  assert.equal(again.zone().enemies.find(u => u.id === e.id).baseHp, e.baseHp);
}
assert.equal(find(again, 0).hp, wounded.hp);
console.log('PASS v4 rolling HP, overkill, death, mixed pending Ringleaders and repeat load');

const previous = restored.snapshot();
for (const e of previous.zones.crypt.enemies.filter(e => e.guard)) {
  e.baseDamage = (e.ranged ? 8.26 : 9.44) * (e.form === 'ringleader' ? 1.5 : 1);
  e.damage = e.baseDamage * 1.25;
}
const upgraded = Campaign.restore(previous);
for (const e of upgraded.zone().enemies.filter(e => e.guard)) {
  const power = e.ranged ? 9 : 10;
  assert.equal(e.baseDamage, e.form === 'ringleader' ? Math.ceil(power * 1.5) : power);
}
assert.equal(find(upgraded, 0).hpTarget, wounded.hpTarget);
assert.equal(find(upgraded, 1).hpDebt, dying.hpDebt);
assert.equal(find(upgraded, 2).hp, 0);
console.log('PASS dev.439 fractional guardian and Ringleader migration');
