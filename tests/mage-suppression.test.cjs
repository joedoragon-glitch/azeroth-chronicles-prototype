'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const plans = C.rules.attacks.thorn;
function arena(rank = 1) {
  const g = new C('normal', 'mage', () => 0.91);
  const e = g.bossEnemy(g.boss('thorn'), 'normal', { x: 1170, y: 1200 });
  Object.assign(g.hero, { x: 1100, y: 1200, level: 12, order: null, hp: 5000, maxHp: 5000 });
  g.hero.skills.fill(rank);
  Object.assign(g.zone(), { enemies: [e], props: [], buildings: [], npcs: [] });
  e.aggro = g.s.thornHeroInitiated = true;
  return { g, e };
}
function fly(g) {
  for (let i = 0; i < 20; i++) g.updateProjectiles(0.02);
}
// Same native encounter, with and without the bolt. Do not force later choices.
for (const interrupt of [false, true]) {
  const { g, e } = arena();
  assert(g.startAttack(e, g.hero, 3));
  assert.equal(e.telegraph.total, 0.9);
  if (interrupt) assert(g.cast(3, e.id));
  let hit, retry, summon, prior = e.telegraph;
  const moves = [];
  for (let i = 0; i < 550 && !summon; i++) {
    g.s.time += 0.02;
    g.updateProjectiles(0.02);
    if (!hit && g.magePlanSuppressed(e, plans[3])) {
      hit = g.s.time;
      assert.equal(e.cd, 0);
      assert.equal(e.summonCd, 0);
      assert.equal(g.bossAttackWeights(e, g.hero, true)[3], 0);
      assert(g.bossAttackWeights(e, g.hero, true).slice(0, 3).every(w => w > 0));
    }
    g.updateEnemies(0.02);
    if (e.telegraph && e.telegraph !== prior) {
      if (e.telegraph.index === 3) retry ??= g.s.time;
      else if (hit && g.s.time < hit + 4.5) moves.push(e.telegraph.index);
    }
    prior = e.telegraph;
    if (g.bossOwnedSummons(e).length) summon = g.s.time;
  }
  assert.equal(g.bossOwnedSummons(e).length, 3);
  assert.equal(e.summonCd, 7);
  if (interrupt) {
    assert(hit && retry >= hit + 4.5 && Math.abs(summon - retry - 0.9) < 0.021);
    assert(moves.includes(1) && moves.includes(2));
  } else assert(Math.abs(summon - 0.9) < 0.021 && !hit);
  console.log({ interrupt, hit, moves, retry, summon });
}
for (const mode of ['blocked', 'miss', 'stale', 'queue', 'legacy', 'reset', 'expiry']) {
  const { g, e } = arena(8);
  assert(g.startAttack(e, g.hero, 1));
  const warning = e.telegraph;
  if (mode === 'legacy') {
    assert(g.interruptEnemyAction(e, warning));
    assert.equal(e.cd, 1.1);
    assert(!g.magePlanSuppressed(e, plans[1]));
    continue;
  }
  assert(g.cast(3, e.id));
  if (mode === 'blocked') g.s.skillBlockRngState = 1;
  if (mode === 'miss') e.y += 200;
  if (mode === 'stale') e.telegraph = { ...warning };
  const next = { ...warning, index: 2 };
  if (mode === 'queue') e.sequence = [next];
  fly(g);
  if (mode === 'blocked' || mode === 'miss' || mode === 'stale') {
    assert(e.telegraph && !g.magePlanSuppressed(e, plans[1]));
    continue;
  }
  if (mode === 'queue') assert.equal(e.telegraph, next);
  assert(g.magePlanSuppressed(e, plans[1]));
  assert(!g.magePlanSuppressed({ ...e }, plans[1]));
  assert(!g.startAttack(e, g.hero, 1));
  e.hp = e.maxHp * 0.4;
  g.random = () => 0.1;
  assert.equal(g.bossComboSequence(e, 2, g.hero).length, 0);
  g.snapshot();
  assert(g.magePlanSuppressed(e, plans[1]));
  if (mode === 'reset') g.clearEncounterState(e);
  else {
    g.s.time += 5.89;
    assert(g.magePlanSuppressed(e, plans[1]));
    g.s.time += 0.02;
  }
  assert(!g.magePlanSuppressed(e, plans[1]));
  assert(g.bossComboSequence(e, 2, g.hero).length);
}
for (const profile of Object.keys(C.rules.roomCaptains)) {
  const g = new C('normal', 'mage', () => 0.7);
  g.enter(profile === 'frontier-overseer' ? 'frontier' : profile);
  g.s.skillBlockRngState = 12345; // deterministic non-block roll
  const e = g.zone().enemies.find(u => u.captainProfile === profile);
  assert(e, profile);
  Object.assign(g.hero, { x: e.x - 35, y: e.y, level: 12, order: null });
  g.hero.skills.fill(1);
  Object.assign(g.zone(), { enemies: [e], props: [], buildings: [], npcs: [] });
  g.engage(e);
  assert(g.startCaptainAttack(e, g.hero), profile);
  const w = e.telegraph, plan = C.rules.roomCaptains[profile].attacks[w.index];
  // Frontier population maintenance can clamp specialCd on zone reads.
  // Isolate the clock writes of the actual impact from that existing behavior.
  const resolve = g.interruptEnemyAction;
  g.interruptEnemyAction = function (...args) {
    const before = [e.cd, e.specialCd, e.summonCd];
    const landed = resolve.apply(this, args);
    assert.deepEqual([e.cd, e.specialCd, e.summonCd], before);
    return landed;
  };
  assert(g.cast(3, e.id), profile);
  fly(g);
  assert(g.magePlanSuppressed(e, plan), profile);
  e.lastCaptainAttack = -1;
  e.captainOpeningSummon = false;
  e.sequence = [];
  e.telegraph = null;
  assert(g.startCaptainAttack(e, g.hero));
  assert.notEqual(e.telegraph.index, w.index);
  g.cleanseEnemyNegativeConditions(e);
  assert(!g.magePlanSuppressed(e, plan));
}
console.log('PASS Mage selective suppression, native Thornfang and all captain profiles');
// Controlled identity/selection checks, not full fights or phase playthroughs.
{
  const { g, e } = arena();
  let count = 0;
  for (const [family, attacks] of Object.entries(C.rules.attacks)) {
    e.family = family;
    for (const [index, plan] of attacks.entries()) {
      e.telegraph = { family, index, timer: 1, total: 1 };
      assert(g.interruptEnemyAction(e, e.telegraph, null, 1.1, 4.5));
      assert(g.magePlanSuppressed(e, plan));
      assert.equal(g.bossAttackWeights(e, g.hero, true)[index], 0);
      assert(!g.startAttack(e, g.hero, index));
      if (family === 'citadel' && index === 3) assert.notEqual(g.chooseBossAttack(e), 3);
      for (const other of attacks) if (other !== plan) assert(!g.magePlanSuppressed(e, other));
      g.clearMageSuppression(e);
      count++;
    }
  }
  console.log('PASS controlled suppression gates for', count, 'boss plans');
}


// Mage-only eligibility, priority, mana-free no-target attempts and flight.
assert.equal(C.rules.resourceMode.manaEnabled, false);
assert.equal(C.rules.heroTactics.mage.interrupt.projectileSpeed, 2000);
assert.equal(C.rules.balance.friendlyProjectiles.skillSpeed, 550);
{
  const { g, e } = arena();
  const other = g.makeEnemy({ species: 'wraith', name: 'Special caster', level: 1,
    hp: 10000, damage: 0, gold: 0, xp: 0 }, { x: 1280, y: 1200 });
  g.zone().enemies.push(other);
  other.aggro = true;
  g.manualHeroTargetId = g.s.heroTarget = e.id;
  g.manualHeroTargetZone = g.zoneId;
  g.manualHeroTargetLocked = true;
  e.telegraph = null;
  e.rangedAim = { timer: 0.5 };
  const cd = g.hero.cd[2], mp = g.hero.mp;
  assert.equal(g.skillManaCost(3), 0);
  assert.equal(g.cast(3), false, 'ordinary aim is not a special');
  assert.equal(g.hero.cd[2], cd);
  assert.equal(g.hero.mp, mp);
  e.rangedAim = null;
  e.telegraph = { rogueMove: true, timer: 0.5 };
  assert.equal(g.cast(3), false, 'prepared enemy Rogue move is excluded');
  assert.equal(g.hero.cd[2], cd);
  assert(g.startNightSkill(other, g.hero));
  assert(g.cast(3), 'falls back to a lawful prepared special');
  const p = g.s.projectiles.find(p => p.effect === 'interrupt');
  assert.equal(p.target, other.id);
  assert.equal(p.speed, 2000);
  assert.equal(g.manualHeroTargetId, e.id);
  assert.equal(g.s.heroTarget, e.id);
  assert.equal(g.manualHeroTargetLocked, true);
  assert.equal(g.hero.mp, mp);
}
{
  const { g, e } = arena();
  const other = g.makeEnemy({ species: 'wraith', name: 'Near caster', level: 1,
    hp: 10000, damage: 0, gold: 0, xp: 0 }, { x: 1120, y: 1200 });
  g.zone().enemies.push(other);
  other.aggro = true;
  assert(g.startAttack(e, g.hero, 3));
  assert(g.startNightSkill(other, g.hero));
  g.manualHeroTargetId = g.s.heroTarget = e.id;
  g.manualHeroTargetZone = g.zoneId;
  g.manualHeroTargetLocked = true;
  assert(g.cast(3));
  assert.equal(g.s.projectiles.find(p => p.effect === 'interrupt').target, e.id,
    'selected eligible caster wins over a closer warning');
}
{
  const { g, e } = arena(8);
  const point = Array.from({length: 16}, (_, i) => ({
    x: g.hero.x + 580 * Math.cos(i * Math.PI / 8),
    y: g.hero.y + 580 * Math.sin(i * Math.PI / 8),
  })).find(p => g.line(g.hero, p) && g.rangedSegment(g.hero, p));
  assert(point, 'long-range test needs a clear native ray');
  Object.assign(e, point, { home: {...point} });
  assert(g.startAttack(e, g.hero, 3));
  assert(g.cast(3, e.id));
  for (let i = 0; i < 16; i++) {
    g.s.time += 0.02;
    g.updateProjectiles(0.02);
  }
  assert(g.magePlanSuppressed(e, plans[3]), 'interrupt arrives within 0.32s near maximum reach');
}
{
  const { g, e } = arena();
  for (const role of ['paladin', 'mage', 'ranger', 'rogue']) {
    g.hero.class = role;
    const order = { type: 'move', x: 1200, y: 1300 };
    g.hero.order = order;
    assert(g.lockTappedEnemy(e, { approach: false }));
    assert.equal(g.hero.order, order);
    assert.equal(g.manualHeroTargetId, e.id);
    assert(g.manualHeroTargetLocked);
  }
}
console.log('PASS Mage reactive eligibility, targeting, flight and selection-only contract');
