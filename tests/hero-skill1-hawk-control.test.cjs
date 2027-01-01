'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
function arena(family = null, form = 'normal') {
  const g = new C('normal', 'ranger', () => 0.9);
  if (family === 'abyss') g.enter('abyss');
  completeFieldOpening(g);
  g.zone().props = [];
  g.zone().buildings = [];
  g.zone().npcs = [];
  Object.assign(g.hero, { x: 500, y: 1200, order: null });
  g.s.party = [];
  g.s.mercyTime = 0;
  const e = family
    ? g.bossEnemy(g.boss(family), form, { x: 600, y: 1200 })
    : g.makeEnemy(
        {
          species: 'skeleton',
          name: 'Retreat test',
          level: 1,
          hp: 10000,
          damage: 0,
          gold: 0,
          xp: 0,
        },
        { x: 600, y: 1200 },
      );
  if (!family) e.ranged = true;
  g.zone().enemies = [e];
  assert(g.damage(e, 1, 'hero'), 'fixture native hero engagement');
  e.hp = e.maxHp = 10000;
  return { g, e };
}
function reactiveRetreat(g, e) {
  g._tacticalRegroups = new Map([[e.id, {
    phase: 'escape', anchor: { x: e.x, y: e.y }, fleeRemaining: 2,
  }]]);
}
function returnHome(g) {
  assert(g.hawkAway());
  g.hero.x -= 40;
  for (let i = 0; i < 150 && g.hawkAway(); i++) {
    g.s.time += 0.025;
    g.advanceHeroSkillEffects(0.025);
  }
  assert(!g.hawkAway());
}
function patient(g, e, id) {
  const u = { ...e, id, hp: 5000, ranged: false, x: e.x + 20 };
  delete u.hpTarget;
  g.zone().enemies.push(u);
  return u;
}
const clocks = h => [h.chargedCd[0], h.hawkHealCd, h.hawkRetreatCd];
const near = (x, y) => assert(Math.abs(x - y) < 1e-6, x + ' vs ' + y);
{
  const { g, e } = arena();
  g.rollSkillBlock = () => 0.99;
  const a = patient(g, e, 'a'), b = patient(g, e, 'b');
  reactiveRetreat(g, b);
  assert(g.castReactiveHawk());
  assert(g.enemySupportHeal(e));
  assert(!g.castReactiveHawk());
  assert(!g.cast(1, a.id, true));
  g.line = g.clearSegment = g.rangedLine = () => false;
  returnHome(g);
  assert(g.castReactiveHawk());
  const cd = g.skillCooldown(1, true);
  assert.deepEqual(clocks(g.hero), [0, cd, cd]);
  returnHome(g);
  assert.equal(e.dizzyStacks ?? e.slowStacks, 1);
  near(e.dizzy ?? e.slow, 2);
  near(g.witherHealingFactor(e), 0.5);
  near(g.witherHealingFactor(b), 1); // Retreat interception.
  near(g.witherHealingFactor(a), 1); // Healer's patient.
  assert(g.cast(1, a.id, true));
  returnHome(g);
  assert.equal(a.dizzyStacks ?? a.slowStacks, 1);
  near(g.witherHealingFactor(a), 0.5);
  assert.deepEqual(clocks(g.hero), [cd, cd, cd]);
  g.hero.hawkHealCd = 0;
  g.advanceEnemySupportHeal(a, 0.1);
  assert(!g.castReactiveHawk(), 'one reaction per cast');
}
{
  const { g, e } = arena();
  g.rollSkillBlock = () => 0;
  assert(g.cast(1, e.id, true));
  returnHome(g);
  assert(!(e.dizzyStacks || e.slowStacks));
  near(g.witherHealingFactor(e), 1);
  assert(!g.cast(1, e.id, true));
}
{
  const { g, e } = arena();
  g.hero.skills[0] = 8;
  g.hero.rangerLevels[g.skillLesson(1,true)] = 6;
  assert(g.cast(1, e.id, true));
  returnHome(g);
  assert.equal(e.dizzyStacks ?? e.slowStacks, 4);
  near(e.dizzy ?? e.slow, 3.4);
  near(g.witherHealingFactor(e), 0.5); // Four stacks still mean one Wither.
}
{
  const { g, e } = arena();
  e.hp = 4000;
  delete e.hpTarget;
  e.hybrid = true;
  assert(g.enemyHybridSelfHeal(e));
  g.ordinaryStatusResidual = () => 0.5;
  e.dizzy = 8;
  g.applyHawkDizzy(e, 3);
  near(e.dizzy, 8);
  const start = g.targetHp(e);
  g.advanceHybridSelfHeal(e, 0.3);
  near(g.targetHp(e) - start, 50);
  g.applyWither(e, 3, 0.25);
  near(g.healHp(e, 100), 25);
  g.s.time += 1.2; // This Hawk's 2.4 seconds after 50% resistance.
  near(g.healHp(e, 100), 75);
  g.s.time += 2;
  near(g.healHp(e, 100), 100);
}
{
  const { g, e } = arena();
  const h = g.hero;
  h.chargedCd[0] = h.hawkHealCd = h.hawkRetreatCd = 4;
  assert(g.applyConcussion(h, 0.15));
  g.tick(0.1);
  g.tick(0.1);
  clocks(h).forEach(v => near(v, 3.95));
  (g.applyDizzy || g.applySlow).call(g, h, 2);
  assert(h.hawkHealCd > 3.95);
  g.tick(0.1);
  clocks(h).forEach(v => near(v, h.chargedCd[0]));
}
{
  const { g, e } = arena();
  const a = patient(g, e, 'patient');
  g.hero.hawkHealCd = 5;
  g.applyWeaken(e, 3, 10);
  g.rogueEnemyHealingFactor = () => 0.5;
  assert(g.enemySupportHeal(e));
  assert(g.applyConcussion(e, 2, true));
  const cd = e.supportHealCd;
  g.tick(0.1);
  near(e.supportHealCd, cd);
  g.advanceEnemySupportHeal(a, 3);
}
console.log('PASS single Hawk, three clocks, blocked contact, aerial return, Dizzy and treatment timing');
{
  const g = new C('normal', 'ranger', () => 0.9);
  const h = g.hero;
  h.chargedCd[0] = 3;
  h.hawkHealCd = 2;
  h.hawkRetreatCd = 1;
  const save = g.snapshot();
  assert.deepEqual(clocks(C.restore(save).hero), [3, 2, 1]);
  const old = g.snapshot();
  delete old.hero.hawkRetreatCd;
  delete old.hero.hawkHealCd;
  assert.deepEqual(clocks(C.restore(old).hero), [3, 3, 3]);
  const broken = g.snapshot();
  broken.hero.hawkHealCd = -1;
  assert.throws(() => C.restore(broken));
}
{
  const { g, e } = arena();
  g.noticeHawkHeal(e);
  reactiveRetreat(g, e);
  g.hero.silenceField = { zone: g.zoneId, until: g.s.time + 2,
    x: g.hero.x, y: g.hero.y, radius: 300 };
  assert(!g.cast(1, e.id, true));
  assert(!g.castReactiveHawk());
  assert.deepEqual(clocks(g.hero), [0, 0, 0]);
  delete g.hero.silenceField;
  assert(g.castReactiveHawk());
  assert(g.hero.hawkHealCd > 0 && !g.hero.hawkRetreatCd);
}
console.log('PASS Ranger v4 migration, malformed clock rejection, Silence and reaction priority');
{
  const { g } = arena();
  const u = g.unit('archer', 520, 1200);
  g.s.party = [u];
  g.hero.hp = g.hero.maxHp / 2;
  delete g.hero.hpTarget;
  g.applyWeaken(u, 7, 5);
  assert(g.castCompanionHeal(u, g.hero));
  const treatment = g.hero.supportEffects.find(f => f.type === 'health');
  const budget = g.rangerSupportAmount('health') * 0.3;
  near(treatment.remaining, budget);
  const cd = u.healCd;
  u.skill1Cd = 4;
  assert(g.applyConcussion(u, 1.5));
  g.tick(0.1);
  near(u.healCd, cd);
  near(u.skill1Cd, 4);
  assert(treatment.remaining < budget);
}
console.log('PASS allied healer at seven stacks, active treatment and independent clocks');
{
  const { statuses } = require('../src/prototype/hero-presentation.js');
  const { g, e } = arena();
  const draw = () => {
    const labels = [];
    const ctx = new Proxy({
      fillText: text => labels.push(text),
      stroke() { if (this.strokeStyle === '#ff5656') labels.push('boot'); },
      fillRect() { assert.fail('unexpected timer or label background'); },
    }, {
      get: (target, key) => target[key] ?? (() => {}),
    });
    statuses(ctx, u => ({ x: u.x, y: u.y - 1000 }), g, 800, 400, true);
    return labels;
  };
  assert.deepEqual(draw(), []);
  reactiveRetreat(g, e);
  assert(g.hawkInterruptRetreat(e, 'regroup', 5));
  assert.deepEqual(draw(), ['boot']);
  g.s.time += 1;
  e.telegraph = { withdrawal: true };
  assert(g.hawkInterruptRetreat(e, 'backpedal', 8.5));
  e.slow = 2;
  assert.deepEqual(draw(), ['boot', '×1']);
  e.slow = 0;
  g.s.time += 8;
  assert.deepEqual(draw(), ['boot']);
  g.s.time += 0.5;
  assert.deepEqual(draw(), []);
}
