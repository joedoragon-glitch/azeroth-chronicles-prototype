'use strict';
// A genuine skill contact can be blocked, but basics and criticals still resolve.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');

const game = new Campaign('normal', 'mage', () => 0.99);
game.enter('crypt');
const boss = game.zone().enemies.find((e) => e.type === 'boss');
assert(boss, 'Crypt boss exists for real damage integration');
game.zone().enemies = [boss];
game.zone().props = [];
game.line = () => true;
game.hero.x = boss.x + 30;
game.hero.y = boss.y;
game.hero.immune = 15;
game.hero.maxHp = game.hero.hp = 1000;
let samples = 0;
game.rollSkillBlock = () => { samples++; return 0; };
const near = (a, b) => assert(Math.abs(a - b) < 1e-7, a + ' vs ' + b);
const original = game.targetHp(boss);
assert.equal(game.damage(boss, 8, 'hero', { skillShape: 'single' }), false,
  'legal single-target skill can be blocked');
const chip = original - game.targetHp(boss);
assert(chip > 0 && boss.hp === original, 'reduced damage enters rolling HP');
assert.equal(samples, 1, 'one legal skill contact samples once');
assert.equal(game.effects.filter((e) => e.type === 'skillBlocked' && e.target === boss.id).length, 1,
  'only a genuine block emits a Blocked! receipt');
assert(game.damage(boss, 8, 'hero', { automaticBasic: true, skillShape: 'single' }),
  'a basic attack never inherits a skill block');
assert.equal(samples, 1, 'automatic basic does not sample');
const afterBasic = game.targetHp(boss);
assert(game.damage(boss, 8, 'hero', {
  skillShape: 'single', criticalExecution: { critical: true },
}), 'critical skill bypasses Block');
near(afterBasic - game.targetHp(boss), chip * 4);
assert.equal(samples, 1, 'critical hit does not sample block');

const soldier = game.unit('soldier', game.hero.x, game.hero.y);
const archer = game.unit('archer', game.hero.x + 5, game.hero.y + 5);
for (const u of [soldier, archer]) {
  u.active = true;
  u.hp = u.maxHp = 350;
  u.immune = 0;
  u.slow = 0;
}
game.s.party = [soldier, archer];
const start = soldier.hp;
assert.equal(game.hitParty(soldier, 40, 0, boss.id, false, { shape: 'single' }), false,
  'a Soldier can avoid a genuine hostile skill');
const afterBlock = game.targetHp(soldier);
assert(afterBlock < start);
assert.equal(samples, 2, 'one roll for the Soldier');
assert(game.hitParty(soldier, 40, 0, boss.id, false, {
  shape: 'single', criticalExecution: { critical: true },
}), 'hostile critical bypasses companion block');
near(afterBlock - game.targetHp(soldier), 4 * (start - afterBlock));
assert.equal(samples, 2, 'no extra Block roll on a critical');
// Legal Soldier specials must not retry for free when the defender blocks.
game.companionSurvivalMode = () => false;
soldier.skill1Cd = 0;
const beforeStrike = game.targetHp(boss);
assert(game.companionUseFirstSkill(soldier, boss),
  'Power Strike is committed even if its opponent blocks');
assert(soldier.skill1Cd > 0, 'blocked Power Strike still spends cooldown');
assert(game.targetHp(boss) < beforeStrike, 'blocked Power Strike deals reduced damage');
assert.equal(samples, 3, 'Power Strike samples block exactly once');
game.restoreFullHp(soldier);
samples = 0;
const values = [0, 0.99];
game.rollSkillBlock = () => { samples++; return values.shift(); };
const area = {
  kind: 'circle', count: 1,
  x: soldier.x, y: soldier.y,
  radius: 145, coefficient: 1,
  slow: true, persistent: false,
};
const sHp = soldier.hp, aHp = archer.hp;
game.resolveArea(boss, area);
assert.equal(samples, 2, 'same boss AoE samples once per eligible companion');
assert(game.targetHp(soldier) < sHp && !soldier.slow && !soldier.dizzy);
assert(game.targetHp(archer) < aHp, 'second target independently took its blast hit');
// Real Mage area owner: the charged Mage beam must keep its authored
// footprint, but resolve a separate Block roll at every enemy contact.
{
  const { completeFieldOpening } = require('./helpers/field-opening.cjs');
  const mage = new Campaign('normal', 'mage', () => 0.9);
  completeFieldOpening(mage);
  mage.s.mercyTime = 0;
  mage.zone().props = [];
  mage.zone().buildings = [];
  mage.zone().npcs = [];
  mage.s.party = [];
  Object.assign(mage.hero, { x: 500, y: 1200, order: null });
  mage.hero.skills.fill(1);
  mage.hero.cd.fill(0);
  mage.hero.chargedCd.fill(0);
  const foes = Array.from({ length: 3 }, (_, i) =>
    mage.makeEnemy({
      species: 'goblin', name: 'Area block target', level: 1,
      hp: 100000, damage: 0, gold: 0, xp: 0,
    }, { x: 580 + i * 8, y: 1200 }));
  mage.zone().enemies = foes;
  for (const foe of foes) assert(mage.damage(foe, 1, 'hero'), 'engage beam fixture');
  const before = foes.map(e => mage.targetHp(e));
  const values = [0.05, 0.85, 0.1];
  mage.rollSkillBlock = () => {
    assert(values.length, 'one area Block roll per contact, not each frame');
    return values.shift();
  };
  assert(mage.cast(1, foes[0].id, true), 'charged Mage beam releases');
  for (let step = 0; step < 10 && mage._heroSkillEffects.length; step++) {
    mage.s.time += 0.1;
    mage.advanceHeroSkillEffects(0.1);
  }
  assert.equal(values.length, 0, 'all three legitimate AoE contacts rolled');
  const losses = foes.map((foe, i) => before[i] - mage.targetHp(foe));
  assert(losses[1] > 0);
  near(losses[0], losses[1] * 0.25);
  near(losses[2], losses[1] * 0.25);
}

// Block only the direct hit. Include wards, existing wounds and a lethal result.
game.s.normal.crypt = game.s.true.crypt = true;
const pet = game.unit('pet', soldier.x, soldier.y, 'crypt');
game.s.party.push(pet);
for (const unit of [soldier, archer, pet]) {
  game.applyWard(unit, 'test', 0.2, game.s.time + 5);
  const hit = (roll) => {
    game.restoreFullHp(unit);
    unit.hpTarget = unit.hp - 1;
    const start = game.targetHp(unit);
    game.rollSkillBlock = () => roll;
    const knockbackReceipt = {};
    const landed = game.hitParty(unit, 40, 0, boss.id, false, {shape: 'single', knockbackReceipt});
    assert.equal(landed, roll > 0);
    if (!landed) assert.equal(knockbackReceipt.damage, 0);
    return start - game.targetHp(unit);
  };
  const damage = hit(0.99);
  assert(damage > 0);
  near(hit(0), damage / 4);
}
pet.hpTarget = 1;
assert(!game.hitParty(pet, 40, 0, boss.id, false, { shape: 'area' }));
assert.equal(game.targetHp(pet), 0);
assert(pet.hp > 0);
{
  const g = new Campaign('normal', 'mage', () => 0.99);
  g.enter('crypt');
  const jaw = g.bossEnemy(g.boss('mire'), 'normal', {x: 800, y: 800});
  g.zone().enemies = [jaw];
  const ally = g.unit('soldier', jaw.x + 20, jaw.y);
  g.s.party = [ally];
  g.hero.immune = 10;
  g.line = () => true;
  const bite = {kind: 'circle', index: 0, x: ally.x, y: ally.y, radius: 60, coefficient: 1};
  let rolls = 0;
  g.rollSkillBlock = () => { rolls++; return 0; };
  g.resolveArea(jaw, bite);
  assert.equal(rolls, 1);
  assert(!jaw.deathRoll && !ally.deathRollHeld);
  near(ally.hp - g.targetHp(ally), g.damageAfterArmor(ally, g.weakenedEnemyDamage(jaw), g.companionArmor(ally)) / 4);
}
console.log('PASS partial blocks, criticals, basics, area hits, pet wards and Jaw Snap');
