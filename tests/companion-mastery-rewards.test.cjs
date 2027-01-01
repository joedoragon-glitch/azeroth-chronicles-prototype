'use strict';
// Individual companion mastery: earned achievements, guarded encounter
// receipts, three bounded tiers, and old-version-4 save migration.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const R = Campaign.rules;

const game = new Campaign('normal', 'paladin', () => 0.9);
game.s.mercyTime = 0;
game.s.valeFieldAwakened = true;
const [soldier, archer] = game.s.party;
assert(soldier && archer);
assert.equal(soldier.masteryPoints, 0);
assert.equal(archer.masteryPoints, 0);
assert.deepEqual(R.balance.companions.mastery.thresholds, [4, 10, 18]);
assert.equal(game.companionMasteryTier(soldier), 0);

game.awardCompanionMastery(4);
assert.equal(soldier.masteryPoints, 4);
assert.equal(archer.masteryPoints, 4);
assert.equal(game.companionMasteryTier(soldier), 1);
game.awardCompanionMastery(6);
assert.equal(game.companionMasteryTier(soldier), 2);
game.awardCompanionMastery(8);
assert.equal(game.companionMasteryTier(soldier), 3);
assert.equal(soldier.masteryPoints, 18);
game.awardCompanionMastery(1000);
assert.equal(soldier.masteryPoints, 18, 'Tier III does not accumulate unbounded points');

soldier.masteryPoints = archer.masteryPoints = 0;
archer.active = false;
assert.equal(game.awardCompanionMastery(1), 1);
assert.equal(soldier.masteryPoints, 1);
assert.equal(archer.masteryPoints, 0, 'resting companion cannot get credit');
archer.hp = 0;
archer.hpTarget = 0;
assert.equal(game.awardCompanionMastery(1), 1);
assert.equal(archer.masteryPoints, 0, 'fallen reserve cannot get credit');
archer.active = true;
assert.equal(game.awardCompanionMastery(1), 2);
assert.equal(archer.masteryPoints, 1, 'fallen active companion earns credit');
assert.equal(archer.hp, 0, 'mastery must not revive the companion');
assert.equal(archer.hpTarget, 0);

const key = 'crypt:skeleton:500:300';
assert.equal(game.awardCompanionMastery(1, key), 2);
assert.equal(game.awardCompanionMastery(1, key), 0,
  'resurrected/reinforced same guardian never pays twice');
assert.deepEqual(soldier.masteryGuardianKeys, [key]);
assert.deepEqual(archer.masteryGuardianKeys, [key], 'fallen companion receives guardian receipt');
assert.equal(archer.masteryPoints, 2);
assert.equal(game.awardCompanionMastery(1, 'crypt:skeleton:550:300'), 2,
  'a distinct guardian encounter may pay once');
assert.equal(game.awardCompanionMastery(1), 2,
  'repeatable captain defeats are allowed to pay each time');

const first = game.hero.level;
const beforeLevelMastery = soldier.masteryPoints;
const beforeFallenLevel = archer.masteryPoints;
game.xp(game.xpRequired());
assert.equal(game.hero.level, first + 1);
assert.equal(soldier.masteryPoints, beforeLevelMastery + 1,
  'hero level advance pays each active companion exactly once');
assert.equal(archer.masteryPoints, beforeFallenLevel + 1);
assert.equal(archer.hp, 0);

const quest = { id: 'quest-1', kind: 'barracks' };
const progress = { done: true, paid: false, active: true };
const beforeQuestMastery = soldier.masteryPoints;
const beforeFallenQuest = archer.masteryPoints;
assert.equal(game.payQuest(quest, progress), true);
assert.equal(game.payQuest(quest, progress), false);
assert.equal(soldier.masteryPoints, beforeQuestMastery + 1,
  'quest pays once, without a duplicate reward on replay');
assert.equal(archer.masteryPoints, beforeFallenQuest + 1);
assert.equal(archer.hp, 0);
const restoredFallen = Campaign.restore(game.snapshot());
const fallenArcher = restoredFallen.s.party.find(u => u.id === archer.id);
assert.equal(fallenArcher.hp, 0);
assert.equal(fallenArcher.masteryPoints, archer.masteryPoints);
assert.deepEqual(fallenArcher.masteryGuardianKeys, archer.masteryGuardianKeys);
assert(restoredFallen.restoreFallenCompanion(fallenArcher));
assert.equal(fallenArcher.hp, fallenArcher.maxHp);
assert.equal(fallenArcher.masteryPoints, archer.masteryPoints);
assert.equal(fallenArcher.maxHp, restoredFallen.companionMaxHp(fallenArcher));

// Old version-4 snapshots do not have mastery fields.
const saved = game.snapshot();
const old = structuredClone(saved);
for (const u of old.party) {
  delete u.masteryPoints;
  delete u.masteryGuardianKeys;
}
const migrated = Campaign.validate(old);
assert.equal(migrated.party[0].masteryPoints, 0);
assert.deepEqual(migrated.party[0].masteryGuardianKeys, []);
assert.equal(Campaign.validate(saved).party[0].masteryPoints,
  soldier.masteryPoints, 'progress survives a v4 save');

const invalid = structuredClone(saved);
invalid.party[0].masteryPoints = 19;
assert.throws(() => Campaign.validate(invalid), /mastery/i,
  'past-tier inflation must be rejected');
const duplicate = structuredClone(saved);
duplicate.party[0].masteryGuardianKeys = [key, key];
assert.throws(() => Campaign.validate(duplicate), /guardian mastery/i,
  'duplicate guardian receipts must be rejected');

// Compare the same hero level across hired troops and monster role aliases.
{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  const [s, a] = g.s.party;
  assert.deepEqual([s.maxHp, a.maxHp], [120, 105]);
  for (const role of ['soldier', 'archer']) {
    const monster = { type: role, charmOrigin: { role, species: 'goblin' } };
    assert.equal(g.companionMaxHp(monster, 10) - g.companionMaxHp(monster, 1), 108);
  }
  assert.equal(g.companionMaxHp('pet', 10), 220);
  g.xp(g.xpRequired());
  assert.deepEqual([s.maxHp, a.maxHp], [148, 126]);
  assert.deepEqual([g.companionMaxHp('soldier', 10), g.companionMaxHp('archer', 10)], [336, 267]);
  const prior = g.snapshot();
  Object.assign(prior.party[0], { maxHp: 132, hp: 102 });
  Object.assign(prior.party[1], { maxHp: 117, hp: 0 });
  const restored = Campaign.restore(prior);
  for (const run of [restored, Campaign.restore(restored.snapshot())]) {
    assert.deepEqual(run.s.party.map(u => [u.maxHp, u.hp]), [[148, 118], [126, 0]]);
  }
  const pet = g.unit('pet', s.x, s.y, 'mine');
  let ward;
  g.applyWard = (unit, key, amount) => { ward = amount; };
  const basic = g.companionBasicAttackDamage(s);
  for (const [tier, points] of [0, 4, 10, 18].entries()) {
    s.masteryPoints = a.masteryPoints = pet.masteryPoints = points;
    for (const troop of [s, a])
      assert(Math.abs(g.rogueCompanionSpecialDamage(troop, 100) - (100 + tier * 5)) < 1e-8);
    const strike = g.rogueCompanionSpecialDamage(s, 100 * R.companionSkills.first.multiplier);
    assert(Math.abs(strike - [300, 315, 330, 345][tier]) < 1e-8);
    assert.equal(g.companionBasicAttackDamage(s), basic);
    g.petSkillContact(pet, g.hero, 1);
    assert.equal(ward, 0.25 + tier * 0.01);
    assert(g.petSkillSummary('mine', 1, true, pet).includes((25 + tier) + '%'));
  }
}

// Mastery belongs to the individual. Paid ranks follow the company across saves.
{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  const [veteran, reserve] = g.s.party;
  reserve.active = false;
  veteran.hp -= 13;
  for (const [points, hp] of [[1, 2], [4, 8], [9, 18], [10, 20], [11, 25], [18, 60]]) {
    g.awardCompanionMastery(points - veteran.masteryPoints);
    const share = Math.min(1, points / 10);
    assert.equal(g.expeditionSupportFraction('sharedTraining', veteran), share);
    assert.equal(g.expeditionSupportFraction('sharedStrength', veteran), share);
    assert.equal(g.companionMasteryHpPercent(veteran), hp);
    assert.equal(veteran.maxHp, Math.round((120 + Math.round(5 * share)) * (1 + hp / 100)));
    assert.equal(veteran.maxHp - veteran.hp, 13);
    assert.equal(g.basicBlockChance(veteran), 0.2 * share);
    assert.equal(g.armorEffectivenessFor(veteran), 1 + 0.03 * share);
    assert.equal(reserve.maxHp, 105);
  }
  assert.equal(veteran.maxHp, 200);
  g.s.rescued.archive = true;
  g.hero.gold = 200;
  assert(g.trainCompanionVitality());
  assert.equal(g.hero.gold, 0);
  assert.equal(veteran.maxHp, 213, '60% earned plus 10% paid on 125 HP');
  assert.equal(reserve.maxHp, 116);
  assert.equal(g.unit('soldier', 0, 0).maxHp, 132);
  veteran.hp = 0;
  assert(g.restoreFallenCompanion(veteran));
  assert.equal(veteran.maxHp, 213);
  assert.equal(veteran.hp, 213);
  assert.equal(veteran.masteryPoints, 18);
}
{
  const g = new Campaign('normal', 'ranger', () => 0.9);
  const [s, a] = g.s.party;
  g.s.rescued.thorn = g.s.rescued.crypt = true;
  g.hero.gold = 1000;
  s.active = false;
  g.awardCompanionMastery(4);
  assert(g.trainExpeditionSupport('sharedTraining', 'thorn'));
  assert(g.trainExpeditionSupport('sharedStrength', 'crypt'));
  assert.equal(g.expeditionSupportFraction('sharedTraining', s), 0.2);
  assert.equal(g.expeditionSupportFraction('sharedTraining', a), 0.6);
  assert.equal(g.expeditionSupportFraction('sharedStrength', a), 0.65);
  assert.equal(g.companionMoveSpeed(200, a), 201.8);
  assert.equal(g.companionSpecialCooldown(10, a), 10 * (1 - 0.006));
  g.hero.armorTier = 1;
  assert.equal(g.companionArmor(a), 5 + g.heroEquipmentArmorBonus() * 0.65);
  g.awardCompanionMastery(4);
  assert.equal(g.expeditionSupportFraction('sharedTraining', a), 1);
  assert.equal(g.expeditionSupportFraction('sharedStrength', a), 1);
  assert.equal(g.companionMasteryHpPercent(a), 16);
}
{
  const g = new Campaign('normal', 'mage', () => 0.9);
  const raw = g.snapshot();
  raw.companionVitalityRank = 11;
  raw.expeditionSkills = { sharedTraining: 1, sharedStrength: 2 };
  Object.assign(raw.party[0], { masteryPoints: 10, maxHp: 252, hp: 232, skill1Cd: 3 });
  Object.assign(raw.party[1], { masteryPoints: 0, hp: 0 });
  const loaded = Campaign.restore(raw);
  for (const run of [loaded, Campaign.restore(loaded.snapshot())]) {
    const [s, a] = run.s.party;
    assert.equal(run.companionVitalityRank(), 11);
    assert.equal(run.expeditionSupportRank('sharedStrength'), 2);
    assert.equal(run.expeditionSupportRank('sharedTraining'), 1);
    assert.equal(run.companionAttackDamage(s), 16);
    assert.equal(s.skill1Cd, 3);
    assert.deepEqual([s.maxHp, s.hp, a.maxHp, a.hp], [276, 256, 221, 0]);
    assert.equal(run.unit('soldier', 0, 0).maxHp, 252);
  }
}
{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  const [s, a] = g.s.party;
  Object.assign(s, { hp: 110, hpTarget: 75 });
  Object.assign(a, { hp: 10, hpTarget: 0, hpDebt: 7 });
  g.awardCompanionMastery(2);
  assert.equal(s.hp - g.targetHp(s), 35);
  assert.equal(s.maxHp - s.hp, 10);
  assert.deepEqual([a.hp, a.hpTarget, a.hpDebt], [10, 0, 7]);
}

console.log('PASS individual mastery: four companion-family model, 0–III thresholds, active-only rewards, quest/level, guardian receipts, v4 save validation');
