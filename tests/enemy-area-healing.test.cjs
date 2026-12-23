'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const g = new C('normal', 'mage', () => 0.9);
g.enter('supply-vale');
const z = g.zone();
z.enemies = [];
const add = (species, x, hp = 400, extra = {}) => {
  const e = g.makeEnemy(
    { species, name: species, level: 1, hp: 1000, damage: 10, gold: 0, xp: 0 },
    { x, y: 300 },
  );
  Object.assign(e, { hp, aggro: true, ...extra });
  z.enemies.push(e);
  return e;
};
const healer = add('goblin', 300, 1000, { ranged: true });
const first = add('wolf', 330);
const second = add('ogre', 400, 500);
const outside = add('goblin', 651);
const covered = add('goblin', 340);
const healthy = add('goblin', 340, 1000);
const dead = add('goblin', 340, 0);
const returning = add('goblin', 340, 400, { returning: 1 });
g.line = (_, target) => target !== covered;
assert(g.enemySupportHeal(healer));
assert(first.supportHeal && !second.supportHeal, 'one cast treats one patient');
assert.equal(healer.supportHealCd, 7);
assert.equal(first.supportHeal.seconds, 5);
assert.equal(first.supportHeal.remaining, 450);
g.advanceEnemySupportHeal(first, 1);
assert.equal(first.hp, 490);
g.advanceEnemySupportHeal(first, 4);
assert.equal(first.hp, 850);
first.hp = first.maxHp; // Keep a healthy control for the independent area cast.
Object.assign(healer, { form: 'ringleader', hp: 400, supportHealCd: 0 });
outside.x = 701;
const edge = add('wolf', 700, 980);
const captain = add('orc', 360, 700, { roomCaptain: true });
const boss = g.bossEnemy(g.boss('crypt'), 'true', { x: 390, y: 300 });
boss.aggro = true;
boss.hp = boss.maxHp * 0.9;
z.enemies.push(boss);
assert(g.enemySupportHeal(healer));
for (const u of [edge, second, healer, captain, boss]) {
  assert.equal(u.areaHeal.remaining, u.maxHp * 0.1);
  assert.equal(u.areaHeal.seconds, 5);
  assert(!u.supportHeal);
}
for (const u of [outside, covered, healthy, dead, returning, first]) assert(!u.areaHeal);
assert.equal(healer.areaHealCd, 8);
assert.equal(healer.supportHealCd, 0);
assert(g.enemySupportHeal(healer), 'single remains ready');
assert.equal(healer.supportHeal.remaining, 450, 'wounded healer competes for the single');
assert.equal(healer.supportHealCd, 7);
const other = add('archer', 300, 1000, { ranged: true, form: 'ringleader', supportHealCd: 7 });
assert(!g.enemySupportHeal(other), 'no area stacking');
g.advanceEnemySupportHeal(healer, 1);
g.advanceEnemySupportHeal(healer, 1, 'areaHeal');
assert.equal(healer.hp, 510);
const saved = g.snapshot();
for (const u of saved.zones[saved.zone].enemies)
  for (const key of ['areaHeal', 'areaHealCd', 'supportHeal', 'supportHealCd']) assert(!(key in u));
assert(C.restore(saved));
assert(healer.areaHeal && healer.supportHeal);
g.cancelEncounter(healer);
assert(!healer.areaHeal && !healer.areaHealCd && !boss.areaHeal);
console.log('PASS Ringleader area range, overlap, cooldowns, self, TRUE boss, v4 and reset');

// Boss can trigger a group heal at exactly 90% with no other wounded units.
z.enemies = [healer, boss, captain];
healer.hp = healer.maxHp;
captain.hp = captain.maxHp;
boss.hp = boss.maxHp * 0.91;
assert(!g.enemySupportHeal(healer));
boss.hp = boss.maxHp * 0.9;
assert(g.enemySupportHeal(healer) && boss.areaHeal);
assert.equal(healer.supportHealCd || 0, 0);
g.cancelEncounter(healer);
boss.hp = boss.maxHp;
captain.hp = captain.maxHp * 0.71;
assert(!g.enemySupportHeal(healer));
captain.hp = captain.maxHp * 0.70;
assert(g.enemySupportHeal(healer) && captain.areaHeal);
assert(!g.enemySupportHeal(healer), 'incoming treatment covers the wound');

// Independent casters, with rolling damage already pending at release.
z.enemies = [];
const regular = add('archer', 300, 1000, { ranged: true });
const ring = add('goblin', 320, 1000, { ranged: true, form: 'ringleader' });
const wounded = add('wolf', 340, 800, { hpTarget: 400 });
assert(g.enemySupportHeal(ring));
assert(g.enemySupportHeal(regular));
assert.equal(wounded.areaHeal.remaining, 100);
assert.equal(wounded.supportHeal.remaining, 450);
wounded.hpTarget -= 100;
g.advanceEnemySupportHeal(wounded, 5);
g.advanceEnemySupportHeal(wounded, 5, 'areaHeal');
assert.equal(g.targetHp(wounded), 850, 'later damage does not increase either heal');
