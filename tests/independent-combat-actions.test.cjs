'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const g = new Campaign('normal', 'paladin', () => 0.9);
completeFieldOpening(g);
g.s.mercyTime = 0;
g.s.party = [];
const zone = g.zone();
zone.props = [];
g.line = g.enemyRangedLine = () => true;
Object.assign(g.hero, { x: 1100, y: 500, hp: 10000, maxHp: 10000, hpTarget: 10000 });
function spawn(species, ranged, tier) {
  const e = g.makeEnemy({ species, name: species, level: 1, hp: 10000, damage: 1, gold: 0, xp: 0 },
    { x: ranged ? 1260 : 1140, y: 500 });
  Object.assign(e, { ranged, aggro: true, cd: 0, guard: tier === 'guardian' });
  if (tier === 'ringleader') e.form = tier;
  zone.enemies = [e];
  return e;
}
for (const tier of ['ordinary', 'guardian', 'ringleader']) {
  for (const ranged of [false, true]) {
    const e = spawn('goblin', ranged, tier);
    assert.equal(g.tacticalProtectionTier(e), tier);
    assert(g.tacticalRogueMove(e, g.hero, true));
    assert(!g.tacticalRogueMove(e, g.hero), 'no overlapping maneuvers');
    const warning = e.telegraph;
    if (tier === 'guardian' && ranged) {
      assert(!warning && e.x === 1260, 'instant ward without a position jump');
    } else assert(warning);
    g.updateEnemies(0.01);
    assert(e.cd > 0, tier + ' basic remains independent, ranged=' + ranged);
    assert.equal(e.telegraph, warning);
    if (tier === 'guardian' && ranged) {
      assert.equal(e.x, 1267, '700 units/s while firing');
      for (let i = 0; i < 5; i++) g.updateEnemies(0.05);
      assert.equal(e.x - g.hero.x, 250, 'last step stops at exact separation');
    }
    const cd = e.cd;
    g.updateEnemies(0.01);
    assert(e.cd < cd, 'no duplicate basic');
    // An interrupted warning must not let a regroup bypass the cast floor.
    e.telegraph = null;
    const start = g.s.time;
    g.s.time = start + 1.99;
    assert(!g.tacticalRogueMove(e, g.hero, true), 'two-second minimum survives interruption');
    g.s.time = start + 2;
    if (tier === 'guardian' && ranged) {
      assert(!g.tacticalRogueMove(e, g.hero, true), 'cannot refresh an active withdrawal');
      g.s.time = g.activeWard(e, 'maneuver').until;
    }
    assert(g.tacticalRogueMove(e, g.hero, true), 'eligible after the cast floor and active maneuver');
    g.hero.x = 1100;
  }
}
// A heal takes priority over other specials without consuming the basic.
for (const tier of ['ordinary', 'guardian', 'ringleader']) {
  const healer = spawn('goblin', true, tier);
  healer.hp = healer.hpTarget = healer.maxHp * 0.4;
  g.updateEnemies(0.01);
  assert(healer.cd > 0 && healer.supportHealCd > 0, tier + ' shoots and heals');
  assert(!g.tacticalRogueMove(healer, g.hero, true), 'one special at a time');
  g.s.time += 0.31;
  assert(g.tacticalRogueMove(healer, g.hero, true), 'heal cooldown does not block a maneuver');
}
const w = spawn('wraith', true, 'guardian');
Object.assign(w, { nightOnly: true, cd: 0.9, specialCd: 0 });
assert(g.enemyWithdrawalAction(w, g.hero));
assert.equal(w.telegraph.nightSkill, 'drain');
assert.equal(w.cd, 0.9);
const foe = spawn('goblin', false, 'ordinary');
g.s.companionCombatTraining = 1;
zone.buildings = [];
g.rangedLine = g.rangedSegment = () => true;
const archer = g.unit('archer', 1100, 500);
g.s.party = [archer];
archer.cd = 0;
assert(g.companionCombatAction(archer, foe));
assert(archer.cd > 0 && archer.skill1Cd > 0);
assert(g.effects.some(event => event.type === 'projectileLaunch' && event.source === archer.id &&
  !event.special && event.role === 'archer' && event.style === 'arrow' && event.target === foe.id), 'basic launch cue');
for (const family of Object.keys(Campaign.rules.petCompanions)) {
  const pet = g.unit('pet', 1100, 500, family);
  g.s.party = [pet];
  pet.cd = 0;
  foe.hp = foe.hpTarget = foe.maxHp;
  assert(g.companionCombatAction(pet, foe), family);
  assert(pet.cd > 0 && pet.skill1Cd > 0, family + ' basic and special');
  assert.equal(pet.skillGlobalCd, 0.3);
  assert(!g.companionCombatAction(pet, foe));
}
console.log('PASS melee/ranged ordinary, guardian, ringleader, retreating Wraith and boss pets');
