'use strict';
// Dedicated basic-attack reach regression. The balanced Soldier and pet
// values may differ; Archer, ranged pets and skill ranges stay unchanged.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

const companion = Campaign.rules.balance.companions;
const tuning = Campaign.rules.meleeReach;
const soldierRange = companion.soldierMeleeBasicRange;
const petRange = companion.petMeleeBasicRange;
assert.equal(soldierRange, tuning.soldier, 'Soldier range derives from central tuning');
assert.equal(petRange, tuning.pet, 'melee pet range derives from central tuning');
assert.equal(Campaign.rules.balance.meleeBasicRange, tuning.enemy, 'hostile basic derives from central tuning');
assert.equal(companion.petBasicRange, 280, 'ranged pet basic reach remains unchanged');

function scene(type, distance, family) {
  const g = new Campaign('normal', 'paladin', () => 0.9);
  // Native Vale opening forbids companion damage until the first hero kill.
  // Complete it rather than disabling the gameplay safeguard in the test.
  completeFieldOpening(g);
  const zone = g.zone();
  for (const key of ['props', 'npcs', 'nodes', 'buildings', 'enemies']) zone[key] = [];
  // Use a clear field lane outside Millhaven sanctuary for all reach cases.
  Object.assign(g.hero, { x: 1100, y: 900 });
  g.s.mercyTime = 0;
  g.s.expeditionRank = 6;
  const u = g.unit(type, 1120, 900, family);
  u.cd = 0;
  u.skill1Cd = u.skill2Cd = 100; // Test basic only, not a pet/soldier skill.
  g.s.party = [u];
  const enemy = g.makeEnemy(
    { species: 'goblin', name: 'Reach test target', level: 1,
      hp: 10000, damage: 0, gold: 0, xp: 0 },
    { x: u.x + distance, y: u.y },
  );
  zone.enemies = [enemy];
  g.engage(enemy);
  assert(g.line(u, enemy), 'clear native attack line');
  return { g, u, enemy };
}

// Both real Soldier basic paths use the chosen range and keep a hard limit.
for (const distance of [soldierRange - 5, soldierRange + 5]) {
  const { g, u, enemy } = scene('soldier', distance);
  assert.equal(g.companionCombatReach(u), soldierRange, 'Soldier reach');
  const hp = g.targetHp(enemy);
  const attacked = g.companionCoverAttack(u, enemy, true);
  assert.equal(attacked, distance <= soldierRange, 'Soldier defensive basic at ' + distance);
  assert.equal(g.targetHp(enemy) < hp, distance <= soldierRange, 'Soldier contact damage at ' + distance);
  const normal = scene('soldier', distance);
  const before = normal.g.targetHp(normal.enemy);
  // Directly exercise the normal owner with the transient tactical map that
  // updateParty initializes before invoking companionFight in production.
  normal.g._tacticalPartyTargets = new Map();
  normal.g.companionFight(normal.u, normal.enemy, [normal.u], 0);
  assert.equal(normal.g.targetHp(normal.enemy) < before, distance <= soldierRange,
    'Soldier ordinary sword basic at ' + distance);
}

// All melee pet families share their configurable actual defensive and ordinary basic reach.
const meleeFamilies = Object.keys(Campaign.rules.petCompanions)
  .filter(family => Campaign.rules.petCompanions[family].role === 'melee');
const rangedFamilies = Object.keys(Campaign.rules.petCompanions)
  .filter(family => Campaign.rules.petCompanions[family].role === 'ranged');
assert(meleeFamilies.length > 0 && rangedFamilies.length > 0);
for (const family of meleeFamilies) {
  for (const distance of [petRange - 5, petRange + 5]) {
    const { g, u, enemy } = scene('pet', distance, family);
    assert.equal(g.companionCombatReach(u), petRange, family + ' basic reach');
    const hp = g.targetHp(enemy);
    const attacked = g.petDefensiveCounter(u, enemy);
    assert.equal(attacked, distance <= petRange, family + ' defensive basic at ' + distance);
    assert.equal(g.targetHp(enemy) < hp, distance <= petRange, family + ' contact damage at ' + distance);
    const normal = scene('pet', distance, family);
    const before = normal.g.targetHp(normal.enemy);
    normal.g.updatePetCombat(normal.u, normal.enemy, [normal.u], 0);
    assert.equal(normal.g.targetHp(normal.enemy) < before, distance <= petRange,
      family + ' ordinary basic at ' + distance);
  }
}

// Archer defensive and ordinary basics now share the native 280 reach;
// its separately authored covering skill retains its original 185 reach.
for (const distance of [275, 285]) {
  const { g, u, enemy } = scene('archer', distance);
  assert.equal(g.companionCombatReach(u), 280, 'Archer unified basic reach');
  const shots = g.s.projectiles.length;
  assert.equal(
    g.companionCoverAttack(u, enemy, true),
    distance <= 280,
    'Archer defensive basic at ' + distance,
  );
  assert.equal(
    g.s.projectiles.length - shots,
    distance <= 280 ? 1 : 0,
    'Archer defensive projectile count at ' + distance,
  );
  const regular = scene('archer', distance);
  // Move the real hero/formation anchor away so the Archer does not first
  // reposition within its legal firing band (a separate movement decision).
  Object.assign(regular.g.hero, { x: 920, y: 900 });
  assert(
    Math.hypot(
      regular.g.partyFollowPoint(regular.u, [regular.u]).x - regular.enemy.x,
      regular.g.partyFollowPoint(regular.u, [regular.u]).y - regular.enemy.y,
    ) > 280,
    'ordinary Archer fixture avoids a legitimate formation reposition',
  );
  regular.g._tacticalPartyTargets = new Map();
  const first = regular.g.s.projectiles.length;
  regular.g.companionFight(regular.u, regular.enemy, [regular.u], 0);
  assert.equal(
    regular.g.s.projectiles.length - first,
    distance <= 280 ? 1 : 0,
    'Archer normal basic at ' + distance,
  );
}
for (const family of rangedFamilies) {
  for (const distance of [270, 285]) {
    const { g, u, enemy } = scene('pet', distance, family);
    assert.equal(g.companionCombatReach(u), 280, family + ' ranged basic unchanged');
    const shots = g.s.projectiles.length;
    assert.equal(g.petDefensiveCounter(u, enemy), distance <= 280,
      family + ' ranged attack at ' + distance);
    assert.equal(g.s.projectiles.length - shots, distance <= 280 ? 1 : 0,
      family + ' projectile count unchanged at ' + distance);
  }
}
console.log('PASS Soldier and ' + meleeFamilies.length +
  ' melee pet families at configured boundaries, ranged pet basics at 270/285, Archer basic paths unified');

// Basic shots use the actual firing position, including during retreat.
// Keep special skills on cooldown so they cannot mask a skipped basic.
for (const family of [
  null,
  ...Object.keys(Campaign.rules.petCompanions).filter(
    (f) => Campaign.rules.petCompanions[f].role === 'ranged',
  ),
]) {
  const { g, u, enemy } = scene(family ? 'pet' : 'archer', 30, family);
  g._tacticalPartyTargets = new Map();
  for (const distance of [30, 90, 149, 150, 200, 280, 281]) {
    for (const dt of [0, 0.05]) {
      Object.assign(u, { x: 1120, y: 900, cd: 0, path: [] });
      enemy.x = u.x + distance;
      g.s.projectiles = [];
      g.companionFight(u, enemy, [u], dt);
      const shot = g.s.projectiles.find((p) => p.source === u.id);
      const gap = Math.hypot(u.x - enemy.x, u.y - enemy.y);
      assert.equal(
        !!shot,
        (family ? gap : distance) <= 280,
        (family || 'archer') + ' at ' + distance,
      );
      if (shot) {
        assert.equal(shot.target, enemy.id);
        assert.equal(shot.x, family ? u.x : 1120);
        assert(u.cd > 0);
        g.companionFight(u, enemy, [u], 0);
        assert.equal(g.s.projectiles.length, 1, 'no duplicate fire during recovery');
      }
    }
  }
  Object.assign(u, { x: 1120, y: 900, cd: 0, path: [] });
  enemy.x = 1150;
  g.hero.x = 920;
  g.s.projectiles = [];
  g.recallParty();
  g.updateParty(0.05);
  assert(u.x < 1120 && g.s.projectiles.some((p) => p.source === u.id), 'defensive return shot');
}
console.log(
  'PASS Archer and every ranged pet at close range, in motion, at range limit and on Recall',
);
