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
function impact(g, e) {
  const before = g.targetHp(e);
  assert(g.cast(1, e.id, true));
  for (let i = 0; i < 8 && g._heroSkillEffects.some(f => !f.returning); i++) {
    g.s.time += 0.025;
    g.advanceHeroSkillEffects(0.025);
  }
  assert(g.targetHp(e) < before, `legal hawk contact deals damage: ${e.family || e.species} ${JSON.stringify(g.effects.slice(-3))}`);
}
for (const family of [null, 'thorn', 'abyss']) {
  const { g, e } = arena(family);
  g._tacticalRegroups = new Map([
    [e.id, { phase: 'escape', anchor: { x: e.x, y: e.y }, fleeRemaining: 2 }],
  ]);
  impact(g, e);
  assert.equal(g.tacticalRogueRegroup(e).phase, 'anchored');
  assert(g.hawkRetreatLocked(e, 'regroup'));
  assert(!g.hawkRetreatLocked(e, 'backpedal'), 'only the interrupted family is suppressed');
  g.s.time += 5.01;
  assert(!g.hawkRetreatLocked(e, 'regroup'), 'suppression expires');
}
for (const family of [null, 'thorn', 'abyss']) {
  const { g, e } = arena(family);
  if (!family) e.ranged = true;
  e.rangedAim = { withdrawal: true, timer: 1, x: g.hero.x, y: g.hero.y };
  const warning = e.rangedAim;
  impact(g, e);
  assert(g.hawkRetreatLocked(e, 'backpedal'));
  assert.equal(e.rangedAim, warning, 'committed ranged warning remains');
  assert.equal(warning.timer, 1, 'warning timing is untouched');
  assert.equal(warning.withdrawal, false);
  assert(!g.enemyBackpedal(e, g.hero, 0.1, 1800));
  g.s.time += 5.01;
  assert(!g.hawkRetreatLocked(e, 'backpedal'), 'same retreat lock expires');
  if (!family) assert(g.enemyBackpedal(e, g.hero, 0.1, 1800), 'native ranged retreat resumes');
}
{
  const { g, e } = arena('thorn');
  const a = (e.telegraph = { rogueMove: true, style: 'withdraw', timer: 1, x: 550, y: 1200 });
  impact(g, e);
  assert(g.hawkRetreatLocked(e, 'withdraw'));
  assert.equal(e.telegraph, a, 'hawk never discards the committed attack');
  assert.equal(a.timer, 1);
}
// Every paid rank improves real suppression after a legal contact; no blanket mark.
for (const rank of [1, 2, 3, 4, 5, 6, 7, 8]) {
  const { g, e } = arena();
  g.hero.skills[0] = rank;
  g._tacticalRegroups = new Map([
    [e.id, { phase: 'escape', anchor: { x: e.x, y: e.y }, fleeRemaining: 2 }],
  ]);
  impact(g, e);
  assert(g.hawkRetreatLocked(e, 'regroup'), 'rank ' + rank);
  assert(!g.hawkRetreatLocked(e, 'backpedal'), 'family isolation');
  const duration = 5 + 0.5 * (rank - 1);
  g.s.time += duration - 0.01;
  assert(g.hawkRetreatLocked(e, 'regroup'), 'lock lasts until expected rank deadline');
  g.s.time += 0.02;
  assert(!g.hawkRetreatLocked(e, 'regroup'), 'lock expires at expected rank deadline');
}
{
  const { g, e } = arena();
  g.hero.skills[0] = 8;
  impact(g, e);
  for (const kind of ['regroup', 'backpedal', 'withdraw'])
    assert(!g.hawkRetreatLocked(e, kind), 'no preemptive suppression on nonretreating foe');
}
// Safe lifecycle returns and offensive/healing flights are distinct from
// optional tactical withdrawals, including TRUE-form boss actors.
for (const form of ['normal', 'true']) {
  for (const kind of ['returning', 'thornIntro', 'offensive', 'goAround', 'healing']) {
    const { g, e } = arena('abyss', form);
    if (kind === 'returning') e.returning = 1;
    if (kind === 'thornIntro') {
      e.thornIntroRetreat = 0;
      e.aggro = false;
    }
    if (kind === 'offensive')
      e.motion = { aerial: 'high-yo-yo', life: 2, target: { x: 700, y: 1200 } };
    if (kind === 'goAround')
      e.motion = { aerial: 'go-around', life: 2, healFraction: 0.1, target: { x: 700, y: 1200 } };
    if (kind === 'healing') e.telegraph = { bossHeal: true, timer: 1 };
    const motion = e.motion,
      warning = e.telegraph;
    assert.equal(g.hawkRetreatKind(e), null, kind + ' is not optional tactical withdrawal');
    assert(!g.hawkInterruptRetreat(e, 'backpedal', 4));
    assert.equal(e.motion, motion);
    assert.equal(e.telegraph, warning);
  }
}
console.log(
  'PASS hawk optional mob/boss retreat interruption, family-only expiry, committed warnings and protected return/flight/heal exemptions',
);


// Reactive release preserves the published geometry, damage, rank lockout,
// manual input priority, target selection and independent automatic recovery.
function reactiveRetreat(g, e) {
  g._tacticalRegroups = new Map([[e.id, {
    phase: 'escape', anchor: { x: e.x, y: e.y }, fleeRemaining: 2,
  }]]);
}
{
  const { g, e } = arena();
  reactiveRetreat(g, e);
  g.hero.skills[0] = 8;
  g.hero.cd[0] = 2;
  g.hero.basicCd = .4;
  const oldTarget = g.s.heroTarget, order = g.hero.order, mp = g.hero.mp;
  const before = g.targetHp(e);
  assert(g.castReactiveHawk(), 'Hawk reacts despite tap/basic recovery');
  assert.equal(g.hero.cd[0], 2);
  assert.equal(g.hero.basicCd, .4);
  assert.equal(g.s.heroTarget, oldTarget);
  assert.equal(g.hero.order, order);
  assert.equal(g.hero.mp, mp - g.skillManaCost(1, 8, true));
  assert(g.hero.hawkRetreatCd > 0);
  assert(!g.castReactiveHawk(), 'active Hawk prevents duplicate launch');
  for (let i = 0; i < 40 && g._heroSkillEffects.some(f => !f.returning); i++) {
    g.s.time += .025;
    e.x += 2;
    g.advanceHeroSkillEffects(.025);
  }
  assert(g.targetHp(e) < before, 'moving retreat receives native Hawk contact');
  assert(g.hawkRetreatLocked(e, 'regroup'));
  g.s.time += 8.49;
  assert(g.hawkRetreatLocked(e, 'regroup'), 'published rank-8 duration');
  g.s.time += .02;
  assert(!g.hawkRetreatLocked(e, 'regroup'));
}
for (const kind of ['ordinary', 'neutral', 'returning', 'outside', 'unengaged', 'manual']) {
  const { g, e } = arena();
  if (kind !== 'ordinary') reactiveRetreat(g, e);
  if (kind === 'neutral') e.neutral = true;
  if (kind === 'returning') e.returning = 1;
  if (kind === 'outside') e.x = g.hero.x + g.heroSkillRange(1, true) + 1;
  if (kind === 'unengaged') e.aggro = false;
  if (kind === 'manual') assert(g.beginPartyCharge(g.hero, 1));
  const mp = g.hero.mp;
  assert(!g.castReactiveHawk(), kind + ' must not trigger Hawk');
  assert.equal(g.hero.hawkRetreatCd, 0);
  assert.equal(g.hero.mp, mp);
}
{
  const { g, e } = arena();
  reactiveRetreat(g, e);
  g.hero.cd[0] = 2;
  g.hero.basicCd = 100;
  // Controlled state for the native simulation admission, without changing
  // the retreat itself before the reaction is evaluated.
  g.updateEnemies = () => {};
  g.tick(.025, { x: 0, y: 0, suppressReactiveHawk: true });
  assert.equal(g.hero.hawkRetreatCd, 0, 'pending manual input has priority');
  g.tick(.025);
  assert(g.hero.hawkRetreatCd > 0, 'native simulation reacts');
}
console.log('PASS reactive Hawk eligibility, native tick, input priority, independent recovery and approved rank lockout');
{
  const { g, e } = arena();
  reactiveRetreat(g, e);
  assert(g.applyConcussion(g.hero, 1.5));
  assert(!g.castReactiveHawk(), 'a retreat cannot bypass Concussion');
  g.s.time += 1.5;
  assert(g.castReactiveHawk());
  const paid = g.hero.hawkRetreatCd;
  assert(paid > 0);
  g.enter('march');
  assert.equal(g._heroSkillEffects.length, 0, 'no in-flight Hawk after travel');
  assert.equal(g.hero.hawkRetreatCd, paid);
}
{
  const { g, e } = arena();
  reactiveRetreat(g, e);
  // The eastward edge intersects native Vale terrain. Use the open south lane
  // at the same launch distance, preserving the moving-target escape test.
  e.x = g.hero.x;
  e.y = g.hero.y + g.heroSkillRange(1, true) - 1;
  assert(!g.blocked(e.x, e.y) && g.line(g.hero, e), 'legal near-range retreat fixture');
  assert(g.castReactiveHawk());
  const hp = g.targetHp(e);
  for (let i = 0; i < 60; i++) {
    g.s.time += 0.025;
    e.y += 16;
    g.advanceHeroSkillEffects(0.025);
  }
  assert.equal(g.targetHp(e), hp);
  assert(!g.hawkRetreatLocked(e, 'regroup'), 'no contact, no suppression');
}

// Use the real enemy update before flight. A direct cast alone misses the
// one-step race between a retreat, acquisition and the 480-unit escape check.
function escapingAtRange(rank, night = false) {
  const { g, e } = arena();
  g.hero.skills[0] = rank;
  g.hero.basicCd = 100;
  const range = 450 + 5 * (rank - 1);
  assert.equal(g.heroSkillRange(1, true), range);
  e.x = g.hero.x;
  e.y = g.hero.y + range;
  e.home = { x: e.x, y: e.y };
  reactiveRetreat(g, e);
  Object.assign(g.tacticalRogueRegroup(e), { seekDelay: 1, stalled: 0 });
  if (night) {
    g.night = () => true;
    g.nightPoints = () => 100;
  }
  return { g, e };
}
for (const rank of [1, 2, 3, 4, 5, 6, 7, 8]) {
  const { g, e } = escapingAtRange(rank);
  const start = e.y;
  g.tick(.025);
  const flight = g._heroSkillEffects.find((f) => f.kind === 'hawk');
  assert.equal(flight.targetId, e.id);
  assert.equal(flight.budget, 680 + 10 * (rank - 1));
  assert.equal(flight.traveled, (800 + 40 * (rank - 1)) * .025);
  assert(e.y > start && !g.hawkRetreatLocked(e, 'regroup'));
  for (let i = 0; i < 42 && g._heroSkillEffects.length; i++) g.tick(.025);
  assert(g.hawkRetreatLocked(e, 'regroup'), 'stationary Ranger rank ' + rank);
  assert.equal(g.hero.y, 1200);
}
for (const mode of ['queued', 'cooldown', 'obstructed', 'manual', 'night']) {
  const { g, e } = escapingAtRange(1, mode === 'night');
  if (mode === 'manual') assert(g.cast(1, e.id, true));
  if (mode === 'cooldown') g.hero.hawkRetreatCd = 5;
  for (let i = 0; i < 45 && !e.returning; i++) {
    if (mode === 'obstructed' && i === 5) g.clearSegment = () => false;
    g.tick(.025, { x: 0, y: 0, suppressReactiveHawk: mode === 'queued' });
    if (g.hawkRetreatLocked(e, 'regroup')) break;
  }
  assert.equal(g.hawkRetreatLocked(e, 'regroup'), mode === 'manual' || mode === 'obstructed', mode);
  if (mode !== 'manual' && mode !== 'obstructed') assert(e.returning, mode);
  if (mode === 'queued') assert.equal(g.hero.hawkRetreatCd, 0);
  if (mode === 'night')
    assert(g.effects.some((f) => f.type === 'heroHawk' && f.phase === 'expire'));
}
console.log('PASS ranked Hawk pursuit, input priority, escape and missed flights');
{
  const { g, e } = escapingAtRange(1);
  const other = { ...structuredClone(e), id: 'other-escape', y: e.y - 10 };
  g.zone().enemies.push(other);
  g._tacticalRegroups.set(other.id, structuredClone(g.tacticalRogueRegroup(e)));
  for (let i = 0; i < 8; i++) g.tick(.025);
  assert(e.returning, 'an untargeted enemy escapes normally');
  assert(!other.returning && other.y > 1680, 'only the pursued enemy keeps running');
  assert.equal(g._heroSkillEffects.find((f) => f.kind === 'hawk').targetId, other.id);
}

// The normal tick reuses combatants from the enemy pass, including a mob
// that starts fighting during this turn. No extra idle roster traversal.
{
  const { g, e } = arena();
  delete e.hpTarget; // Full-health acquisition fixture. A pending wound triggers hybrid self-care first.
  const idle = Array.from({ length: 32 }, (_, i) => ({
    ...e, id: 'idle-' + i, aggro: false, hp: 0, neutral: true, surrendered: true,
  }));
  g.zone().enemies.push(...idle);
  g.hero.basicCd = 100;
  e.aggro = false;
  e.mercyProvoked = true;
  g.enemyRangedLine = () => true;
  const react = g.castReactiveHawk.bind(g);
  let calls = 0;
  g.castReactiveHawk = candidates => {
    calls++;
    assert.deepEqual(candidates?.map(u => u.id), [e.id]);
    return react(candidates);
  };
  g.tick(.025);
  assert.equal(calls, 1);
}
{
  const { g, e } = arena();
  const second = { ...e, id: 'nearer', x: e.x - 35 };
  g.zone().enemies.push(second);
  reactiveRetreat(g, e);
  g._tacticalRegroups.set(second.id, { ...g.tacticalRogueRegroup(e) });
  g.hero.basicCd = 100;
  g.tick(.025);
  assert.equal(g._heroSkillEffects.find(f => f.kind === 'hawk').targetId, second.id,
    'urgent escape still considers a nearer enemy later in the update');
}
for (let rank = 1; rank <= 8; rank++) {
  const { g, e } = arena();
  g.hero.skills[0] = rank;
  reactiveRetreat(g, e);
  const range = g.heroSkillRange(1, true);
  e.x = g.hero.x + range;
  e.y = g.hero.y + 1;
  assert(!g.castReactiveHawk([e]), 'outside the circle at rank ' + rank);
  e.y = g.hero.y;
  assert(g.castReactiveHawk([e]), 'exact range at rank ' + rank);
}
console.log('PASS Hawk shortlist, urgent nearest target and all eight circular range boundaries');
