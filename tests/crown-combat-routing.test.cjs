'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');

function scene(cls = 'mage') {
  let seed = 42;
  const g = new Campaign('developer', cls, () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  g.s.zone = 'crown';
  const z = g.zone(), boss = z.enemies.find((u) => u.type === 'boss' && u.family === 'cindermaw');
  Object.assign(g.hero, { x: 2050, y: 1710, immune: 999 });
  g.s.party.forEach((u) => { u.hp = 0; });
  const limits = g.routePlanningLimits(), totals = new Map(), modes = new Set();
  const advance = g.advanceBudgetedRoute, blocked = g.blocked;
  let probes = 0;
  g.blocked = function (...args) {
    probes++;
    return blocked.apply(this, args);
  };
  g.advanceBudgetedRoute = function (a, b, mode, ...args) {
    const before = probes, result = advance.call(this, a, b, mode, ...args);
    if (['cinder-guard', 'cinder-response', 'cinder-attack'].includes(mode)) {
      modes.add(mode);
      const key = mode + ':' + g.s.time;
      const sum = (totals.get(key) || 0) + probes - before;
      totals.set(key, sum);
      assert(sum <= limits[mode.replace(/-(.)/, (_, ch) => ch.toUpperCase()) + 'ProbesPerTick']);
    }
    return result;
  };
  g.route = () => assert.fail('unexpected synchronous route');
  return { g, z, boss, modes, probes: () => probes };
}

for (const held of [true, false]) {
  const { g, z, boss, modes } = scene();
  const guards = z.enemies.filter((u) => u.veraEscort);
  assert.equal(guards.length, 2);
  const pack = z.enemies.filter((u) => !u.veraEscort && u.pack === guards[0].veraHomePack);
  assert(pack.length > 1);
  g.s.mercyTime = 0;
  if (!held) {
    g.s.keys.cindermaw = true;
    g.releaseCinderPack(z);
    g.s.rescued.cindermaw = true;
  }
  g.engage(pack[0], true);
  assert(pack.every((u) => u.aggro));
  assert(!boss.aggro);
  assert(guards.every((u) => !!u.aggro === !held));
  if (held) {
    for (const u of guards) {
      g.engage(u, true);
      assert(u.aggro);
      g.follow(u, pack[0], 150, 0.05);
    }
    assert(modes.has('cinder-guard'));
  }
}
{
  const { g, boss, modes } = scene();
  // Exercise the seal route regardless of the incidental combat RNG.
  // Still run the complete planner and require seals to be legal.
  const weights = g.bossAttackWeights;
  g.bossAttackWeights = function (e, target) {
    const options = weights.call(this, e, target);
    if (e !== boss) return options;
    assert(options[3] > 0);
    return options.map((weight, i) => i === 3 ? weight : 0);
  };
  let scans = 0;
  const gaps = g.cinderGapPlan;
  g.cinderGapPlan = function (...args) {
    scans++;
    return gaps.apply(this, args);
  };
  for (let n = 0; n < 20 && !boss.telegraph; n++) g.tick(0.05, { x: 0, y: 0 });
  assert(modes.has('cinder-attack'));
  assert.equal(scans, 1);
  assert.equal(boss.telegraph?.index, 3);
  assert.equal(boss.attackIndex, 1);
}
for (const dt of [0.05, 0.1]) {
  const { g, boss, modes } = scene();
  g.engage(boss);
  assert(g.tacticalRogueMove(boss, g.hero, true));
  const warning = boss.telegraph;
  assert.equal(warning.total, 1.25);
  const steps = Math.ceil(warning.total / dt);
  for (let n = 1; n < steps; n++) {
    g.tick(dt, { x: 0, y: 0 });
    assert.equal(boss.telegraph, warning);
    assert.equal(g._tacticalCinderResponses.size, 0);
  }
  assert(modes.has('cinder-response'));
  assert(g._cinderRecruitment);
  assert(!JSON.stringify(g.snapshot()).includes('_cinderRecruitment'));
  g.tick(dt, { x: 0, y: 0 });
  assert(boss.telegraph !== warning);
  const immediate = g._tacticalCinderResponses.size;
  assert.equal(immediate, 6);

  assert(!g._cinderRecruitment);
  console.log({ dt, immediate, complete: g.s.time });
}
{
  const { g, boss } = scene();
  g.engage(boss, true, false);
  assert(g.tacticalRogueMove(boss, g.hero, true));
  g.tick(0.05, { x: 0, y: 0 });
  assert(g._cinderRecruitment);
  g.cancelEncounter(boss);
  assert(!g._cinderRecruitment);
  assert.equal(g._tacticalCinderResponses.size, 0);
}
// Skipping the warning leaves too little planning time. A native that
// starts casting before its admission must stay ineligible.
{
  const { g, boss } = scene();
  g.engage(boss, true, false);
  assert(g.tacticalRogueMove(boss, g.hero, true));
  const candidates = g.cinderCandidates(boss, boss.telegraph);
  g.resolveAttack(boss);
  boss.telegraph = null;
  assert(g._cinderRecruitment?.order);
  const busy = candidates.find((u) => !g._tacticalCinderResponses.has(u.id));
  const warning = busy.telegraph = { timer: 1 };
  for (let n = 0; n < 60 && g._cinderRecruitment; n++) {
    g.s.time += 0.05;
    g.planCinderResponses(boss, g._cinderRecruitment.move, true);
  }
  assert(!g._cinderRecruitment);
  assert.equal(g._tacticalCinderResponses.size, 6);
  assert(!g._tacticalCinderResponses.has(busy.id));
  assert.equal(busy.telegraph, warning);
}
console.log('PASS Dark Crown pack isolation, combat routing, warning, admission and cancellation');

// One real Ranger opener at a time. Do not pre-engage the other members.
// The distant boss and east guard shots previously split the encounter.
for (const [member, x, y] of [[0, 2195, 1310], [1, 2095, 1660], [2, 2505, 1690]]) {
  const { g, z, boss, probes } = scene('ranger');
  g.s.mercyTime = 0;
  Object.assign(g.hero, { x, y });
  const guards = z.enemies.filter((u) => u.veraEscort);
  const group = [boss, ...guards], target = group[member];
  const former = z.enemies.filter((u) => u.pack === guards[0].veraHomePack && !u.veraEscort);
  assert(former.length && group.every((u) => !u.aggro));
  assert(g.cast(1, target.id));
  assert(g.s.projectiles.some((p) => p.target === target.id));
  assert(group.every((u) => u.aggro), 'the opener alerts all three before proximity checks');
  let peak = 0;
  for (let i = 0; i < 24; i++) {
    const before = probes();
    g.tick(0.05, { x: 0, y: 0 });
    peak = Math.max(peak, probes() - before);
    assert(group.every((u) => u.aggro && !u.returning));
    assert(former.every((u) => !u.aggro));
  }
  assert(guards.some((u) => u.veraEquipment?.owner === boss.id));
  assert(!boss.veraEquipment && !g.combatTargets().includes(g.veraCaptive()));
  if (member === 2) {
    const gear = target.veraEquipment;
    assert(gear.remaining < gear.max, 'the arrow spent equipment protection');
    const depleted = gear.remaining, wounded = g.targetHp(target);
    g.s.time += 4;
    g.updateVeraFieldwork(4);
    assert(gear.remaining > depleted && gear.remaining <= gear.max);
    assert.equal(g.targetHp(target), wounded, 'Vera repairs equipment only');
  }
  console.log({ member, peak });
}
{
  const { g, z, boss } = scene();
  const [guard, lost] = z.enemies.filter((u) => u.veraEscort);
  Object.assign(g.hero, { x: guard.x, y: guard.y - 30 });
  lost.hp = 0;
  g.kill(lost);
  // A direct damage contact can precede target acquisition. Home is far away.
  assert(Math.hypot(g.hero.x - guard.home.x, g.hero.y - guard.home.y) > 500);
  assert(g.damage(guard, 30));
  assert(guard.aggro && boss.aggro && !lost.aggro && lost.hp <= 0);
  assert(z.enemies.filter((u) => u.veraEscort && u.hp > 0).length === 1);
}
console.log('PASS Cindermaw group alert, live Ranger shots, fieldwork and guard loss');
