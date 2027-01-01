'use strict';
// Product regression: live Rogue skill producers to pixels, Slow and Dizzy debt rules,
// bounded stack display, expiry and special-action gates. No mock UI flags.
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const Campaign = require('../src/prototype/engine.js');
const Art = require('../src/prototype/hero-presentation.js');
const R = Campaign.rules;
if (!Campaign.classes.rogue) {
  Campaign.classes.rogue = { ...R.rogueHeroFoundation.stats, icon:'🔔' };
  Campaign.talentProfiles.rogue = { ...R.rogueHeroFoundation.talents };
}
function near(value, expected, label) {
  assert(Math.abs(value - expected) < 1e-8, label + ': ' + value + ' vs ' + expected);
}
function fresh() {
  const g = new Campaign('normal', 'rogue', () => 0.9);
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  Object.assign(g.hero, { x:1200, y:500, order:null });
  g.zone().props = [];
  g.zone().buildings = [];
  g.s.party = [];
  const enemy = g.makeEnemy({
    species:'goblin', name:'Status test target', level:1,
    hp:10000, damage:0, xp:0, gold:0,
  }, { x:1290, y:500 });
  enemy.aggro = true;
  enemy.returning = false;
  g.zone().enemies = [enemy];
  return { g, enemy };
}
function paint(g) {
  const canvas = createCanvas(800, 680), ctx = canvas.getContext('2d');
  const labels = [];
  const old = ctx.fillText;
  ctx.fillText = function (message, ...args) {
    labels.push(String(message));
    return old.call(this, message, ...args);
  };
  const saved = JSON.stringify(g.snapshot());
  Art.statuses(ctx, u => ({x:u.x-700, y:u.y}), g, 800, 680);
  assert.equal(JSON.stringify(g.snapshot()), saved, 'painter may not alter saves');
  return { labels, pixels:Buffer.from(ctx.getImageData(0,0,800,680).data) };
}
{
  const {g,enemy} = fresh();
  assert(!g.inMillhavenSanctuary(), 'Offensive songs need a field target');
  g.hero.skills[2] = 1;
  const before = paint(g);
  assert.equal(g.cast(3, enemy.id, true), true, 'Shut the Band Up release');
  assert(g.rogueEnemySilenced(enemy), 'real Hush producer active');
  assert(!paint(g).pixels.equals(before.pixels), 'Hush must paint Silence in world');
  g.s.time += 20;
  assert(!g.rogueEnemySilenced(enemy), 'Hush must expire');
  assert(paint(g).pixels.equals(before.pixels), 'expired Hush removes world cue');
}
{
  const {g,enemy} = fresh();
  g.hero.skills[3] = 1;
  const before = paint(g);
  assert.equal(g.cast(4, enemy.id), true, 'lawful actual Wither release');
  assert(g.rogueEnemyWithered(enemy), 'actual timed Wither producer active');
  assert(!paint(g).pixels.equals(before.pixels), 'active Wither must paint in world');
  g.s.time += 20;
  assert(!g.rogueEnemyWithered(enemy), 'Wither expires');
  assert(paint(g).pixels.equals(before.pixels), 'expired Wither icon disappears');
}
{
  const {g,enemy} = fresh();
  enemy.hybrid = true;
  enemy.hp = enemy.maxHp * 0.25;
  enemy.hybridSelfHealCd = 0;
  g.applyRogueEnemySilence(enemy, 3);
  assert(!g.enemyHybridSelfHeal(enemy), 'Hush blocks new hybrid self-heal');
  assert.equal(enemy.hybridSelfHealCd, 0, 'no cooldown consumed while silenced');
  g.s.time += 4;
  assert(g.enemyHybridSelfHeal(enemy), 'healing starts after Hush expires');
}
{
  const {g} = fresh();
  const ally = g.unit('archer', 1210, 500);
  g.s.party = [ally];
  ally.charmSupportCd = 10;
  const before = paint(g);
  assert(g.applySlow(ally, 2));
  near(ally.charmSupportCd, 10, 'Slow leaves the support cooldown alone');
  assert(!paint(g).pixels.equals(before.pixels), 'ally world Slow must draw');
  assert(g.applySlow(ally, 2));
  assert(paint(g).labels.includes('×2'), 'Slow stack count visible');
  ally.slow = 0; delete ally.slowStacks;
  assert(paint(g).pixels.equals(before.pixels), 'world Slow expires');
  assert(g.applyDizzy(ally, 2));
  const debt = 2.25 * R.cooldownBalance.slowDebtFraction;
  near(ally.charmSupportCd, 10 + debt, 'Charmed support Dizzy hit-time debt');
  assert(g.applyDizzy(ally, 2));
  near(ally.charmSupportCd, 10 + 2 * debt, 'two active Dizzy hit debts');
  assert(paint(g).labels.includes('×2'), 'Dizzy stack count visible');
  ally.charmSupportCd = 0;
  assert(g.applyDizzy(ally, 2));
  assert.equal(ally.charmSupportCd, 0, 'ready allied support unaffected');
}
{
  const {g,enemy} = fresh();
  enemy.hybridSelfHealCd = 10;
  assert(g.applySlow(enemy, 2));
  near(enemy.hybridSelfHealCd, 10, "Slow leaves hybrid cooldown alone");
  assert(g.applyDizzy(enemy, 2));
  near(enemy.hybridSelfHealCd, 10 + 2.25 * R.cooldownBalance.enemySlowDebtFraction,
    'hybrid self-heal Dizzy hit-time debt');
  enemy.hybridSelfHealCd = 0;
  assert(g.applyDizzy(enemy, 2));
  assert.equal(enemy.hybridSelfHealCd, 0, 'ready hybrid self-heal stays ready');
}
{
  const {g,enemy} = fresh();
  enemy.ranged = true;
  const ally = g.makeEnemy({
    species:'goblin', name:'Wounded target', level:1,
    hp:10000, damage:0, xp:0, gold:0,
  }, {x:enemy.x + 35,y:enemy.y});
  ally.hp = ally.maxHp * 0.4;
  ally.neutral = false;
  g.zone().enemies.push(ally);
  enemy.supportHealCd = 0;
  g.applyRogueEnemySilence(enemy, 3);
  assert.equal(g.enemySupportHeal(enemy), false, 'Hush blocks new ordinary support cast');
  assert.equal(enemy.supportHealCd, 0, 'Hush does not consume denied heal cooldown');
  g.s.time += 4;
  assert.equal(g.enemySupportHeal(enemy), true, 'support healing resumes after Hush');
}
{
  const {g,enemy} = fresh();
  enemy.nightOnly = true;
  enemy.species = 'wraith';
  enemy.ranged = true;
  enemy.cd = enemy.specialCd = 0;
  let startedNight = 0;
  g.startNightSkill = () => { startedNight++; return true; };
  g.applyRogueEnemySilence(enemy, 3);
  assert.equal(g.enemyWithdrawalAction(enemy, g.hero), true,
    'ordinary covering basic remains available while Hushed');
  assert.equal(startedNight, 0, 'retreat cannot start a Wraith special during Hush');
  g.s.time += 4;
  enemy.cd = enemy.specialCd = 0;
  enemy.rangedAim = null;
  assert.equal(g.enemyWithdrawalAction(enemy, g.hero), true,
    'legal retreat special resumes after Hush expires');
  assert.equal(startedNight, 1, 'night special starts exactly once after Hush');
}
console.log('PASS live status effects: Rogue Hush/Wither pixels and expiry, Dizzy debt/Slow stack/ally visibility, support/withdrawal gates');
