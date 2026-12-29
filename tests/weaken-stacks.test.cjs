'use strict';
// Actual native rules and methods; controlled actors and clock.
const assert = require('node:assert/strict');
const R = require('../src/prototype/rules.js');
class Fixture {
  skillFormRank(slot) { return this.hero.skills[slot - 1] || 1; }
  enemyLeaderAuraBonuses() { return {powerPercent:0}; }
  enemyAttackDamage(e) { return e.damage; }
}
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

/* #934: actual projectile flight and HP resolver, controlled neutral encounter. */
function projectileFixture() {
  const f = new Fixture();
  const enemy = { id: 'target', type: 'mob', x: 280, y: 0, hp: 1000, maxHp: 1000 };
  const zone = { enemies: [enemy] };
  Object.assign(f, {
    s: { time: 100, nextId: 1, party: [], projectiles: [], hazards: [],
      statistics: { deaths: 0 }, challenge: {} },
    zoneId: 'vale', hero: { class: 'ranger', hp: 100, x: 0, y: 0, skills: [1] },
    peace: false, effects: [], zone: () => zone,
    townBlocksOffense: () => false, // controlled neutral field fixture, not town geometry
    tacticalDirectTargetable: () => true, automaticHeroTargetAllowed: () => true,
    attackResetProtected: () => false, tacticalRogueLeashAllows: () => true,
    rangedLine: () => true, rangedSegment: () => true, line: () => true,
    awaitsHeroAttack: () => false, invalidChargedOpener: () => false,
    interruptPatrolReturn() {}, engage() {}, ashMovementFactor: () => 1,
    skillBlocks: () => false, enemyFort: () => null,
    snapshotBossIncomingFactor: () => 1, defendedDamage: (u, amount) => amount,
    tacticalRogueRegroup: () => null, tacticalCompressDamage: (e, amount) => amount,
    rogueSongBoon: () => null, recordMarchesDamage() {}, snapshotPassiveRecordHit() {},
    tacticalRecordHit() {}, noteEnemyUnderFire() {}, recordDeveloperDamage() {},
    event() {}, rechargeOwnMud() {}, snapshotPassiveRegen() {},
  });
  return { f, enemy };
}
function finish(f) {
  for (let i = 0; i < 50 && f.s.projectiles.length; i++) f.updateProjectiles(.05);
  assert.equal(f.s.projectiles.length, 0);
}
function releasedDamage(before, after) {
  const { f, enemy } = projectileFixture();
  if (before) f.applyWeaken(f.hero, before, 10);
  f.launchHuntArrow(enemy, 100);
  f.clearWeaken(f.hero);
  if (after) f.applyWeaken(f.hero, after, 10);
  finish(f);
  return 1000 - f.targetHp(enemy);
}
near(releasedDamage(0, 0), 100);
near(releasedDamage(0, 3), 100);
near(releasedDamage(3, 0), 70);
near(releasedDamage(3, 3), 70);
near(releasedDamage(7, 0), 30);
{
  const { f, enemy } = projectileFixture();
  f.applyWeaken(f.hero, 3, .1);
  f.launchHuntArrow(enemy, 100);
  f.s.time += .2;
  finish(f);
  near(f.targetHp(enemy), 930);
}
{
  const { f, enemy } = projectileFixture();
  f.launchHuntArrow(enemy, 100, false, .1);
  const shot = f.s.projectiles[0];
  assert.equal(shot.weakenAtRelease, undefined);
  f.applyWeaken(f.hero, 4, 10);
  f.updateProjectiles(.1);
  assert.equal(shot.weakenAtRelease, undefined);
  f.updateProjectiles(.01);
  near(shot.weakenAtRelease, .6);
  f.clearWeaken(f.hero);
  f.snapshotProjectileWeaken(shot, f.hero);
  near(shot.weakenAtRelease, .6);
  finish(f);
  near(f.targetHp(enemy), 940);
}
{
  const { f, enemy } = projectileFixture();
  f.applyWeaken(f.hero, 3, 10);
  assert(f.damage(enemy, 100));
  near(f.targetHp(enemy), 930);
  f.hero.class = 'mage';
  f.launchTargetedHeroSkill(enemy, 2, 100, 'magic', {});
  near(f.s.projectiles[0].weakenAtRelease, .7);
  f.clearWeaken(f.hero);
  finish(f);
  near(f.targetHp(enemy), 860);
}
{
  const { f, enemy } = projectileFixture();
  const second = { id: 'secondary', type: 'mob', x: enemy.x + 60, y: 0, hp: 1000, maxHp: 1000 };
  f.zone().enemies.push(second);
  f.idOrder = () => 0;
  f.applyWeaken(f.hero, 3, 10);
  f.launchHuntArrow(enemy, 100);
  Object.assign(f.s.projectiles[0], { basicComboFinisher: true, finisherBaseDamage: 100,
    finisherFromX: 0, finisherFromY: 0, comboClass: 'ranger' });
  f.clearWeaken(f.hero);
  finish(f);
  near(f.targetHp(enemy), 930);
  near(f.targetHp(second), 1000 - 100 * (R.basicAttackCombo.finisher.secondaryMultiplier || .55) * .7);
}
console.log('PASS Ranger release-time Weaken: real launch, flight, HP loss, stagger, expiry, cleanse, cap, combo and Mage release');

/* #934: universal derived offense, independent actors and physical releases. */
{
  const { f } = projectileFixture();
  const hero = f.hero, ally = { id: 'ally', hp: 100, damage: 100 },
    pet = { id: 'pet', hp: 100, damage: 100 },
    foe = { id: 'foe', hp: 100, damage: 100 },
    summon = { id: 'summon', hp: 100, damage: 100, owner: foe.id };
  f.applyWeaken(hero, 3, 10);
  f.applyWeaken(ally, 2, 10);
  f.applyWeaken(pet, 7, 10);
  f.applyWeaken(foe, 4, 10);
  near(f.effectiveDamage(hero, 32), 22.4);
  near(f.effectiveDamage(ally, 100), 80);
  near(f.effectiveDamage(pet, 100), 30);
  near(f.weakenedEnemyDamage(foe), 60);
  near(f.weakenedEnemyDamage(summon), 100);
  near(f.effectiveDamage(hero, 100, 1), 100);
  assert.equal(hero.hp, 100);
  for (const u of [ally, pet, foe, summon]) assert.equal(u.damage, 100);
  f.clearWeaken(hero);
  near(f.effectiveDamage(hero, 32), 32);
  near(f.effectiveDamage(ally, 100), 80);
}
for (const klass of ['paladin', 'mage', 'ranger', 'rogue']) {
  for (const [before, after, expected] of [[0, 3, 100], [3, 0, 70], [3, 3, 70]]) {
    const { f, enemy } = projectileFixture();
    f.hero.class = klass;
    if (before) f.applyWeaken(f.hero, before, 10);
    f.launchTargetedHeroSkill(enemy, 2, 100, 'magic', {});
    f.clearWeaken(f.hero);
    if (after) f.applyWeaken(f.hero, after, 10);
    finish(f);
    near(1000 - f.targetHp(enemy), expected);
  }
}
function allyShot(f, enemy, owner, extra = {}) {
  f.queueFriendlyProjectile(owner, {
    id: 'test-' + f.s.nextId++, source: owner.id, target: enemy.id,
    damage: 100, x: owner.x, y: owner.y, dx: 1, dy: 0,
    speed: 400, life: 2, style: owner.type === 'pet' ? 'pet' : 'arrow', ...extra,
  });
  return f.s.projectiles.at(-1);
}
for (const type of ['archer', 'pet']) {
  for (const [before, after, expected] of [[0, 3, 100], [3, 0, 70], [3, 3, 70]]) {
    const { f, enemy } = projectileFixture();
    const owner = { id: type, type, hp: 100, x: 0, y: 0 };
    f.s.party.push(owner);
    f.applyWeaken(f.hero, 7, 10);
    if (before) f.applyWeaken(owner, before, 10);
    const p = allyShot(f, enemy, owner);
    near(p.weakenAtRelease, 1 - before / 10);
    f.clearWeaken(owner);
    if (after) f.applyWeaken(owner, after, 10);
    finish(f);
    near(1000 - f.targetHp(enemy), expected);
  }
}
{
  const { f, enemy } = projectileFixture();
  const owner = { id: 'archer', type: 'archer', hp: 100, x: 0, y: 0 };
  f.s.party.push(owner);
  const shot = allyShot(f, enemy, owner, { delay: .1, companionDelayedLaunch: true });
  assert.equal(shot.weakenAtRelease, undefined);
  f.applyWeaken(owner, 4, 10);
  f.updateProjectiles(.1);
  assert.equal(shot.weakenAtRelease, undefined);
  f.updateProjectiles(.01);
  near(shot.weakenAtRelease, .6);
  f.clearWeaken(owner);
  finish(f);
  near(f.targetHp(enemy), 940);
}
{
  const { f, enemy } = projectileFixture();
  const owner = { id: 'archer', type: 'archer', hp: 100, x: 0, y: 0 };
  f.s.party.push(owner);
  const shot = allyShot(f, enemy, owner, { delay: .1, companionDelayedLaunch: true });
  owner.hp = 0;
  finish(f);
  assert.equal(shot.weakenAtRelease, undefined);
  near(f.targetHp(enemy), 1000);
}
{
  const { f, enemy } = projectileFixture();
  const owner = { id: 'archer', type: 'archer', hp: 100, x: 0, y: 0 };
  f.s.party.push(owner);
  f.applyWeaken(owner, 3, 10);
  allyShot(f, enemy, owner);
  f.s.party = [];
  f.applyWeaken(f.hero, 7, 10);
  finish(f);
  near(f.targetHp(enemy), 930);
}
{
  const { f, enemy } = projectileFixture();
  const owner = { id: 'soldier', type: 'soldier', hp: 100, x: 0, y: 0 };
  f.s.party.push(owner);
  f.applyWeaken(f.hero, 7, 10);
  f.applyWeaken(owner, 2, 10);
  assert(f.damage(enemy, 100, owner.id));
  near(f.targetHp(enemy), 920);
  f.clearWeaken(owner);
  assert(f.damage(enemy, 100, owner.id));
  near(f.targetHp(enemy), 820);
}
console.log('PASS universal derived damage, four hero classes, ally/pet ownership, stagger, cancellation, direct damage');
