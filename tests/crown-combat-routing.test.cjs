'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');

function scene() {
  let seed = 42;
  const g = new Campaign('developer', 'mage', () =>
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
  return { g, z, boss, modes };
}

for (const held of [true, false]) {
  const { g, z, modes } = scene();
  const guards = z.enemies.filter((u) => u.veraEscort);
  assert.equal(guards.length, 2);
  const pack = z.enemies.filter((u) => !u.veraEscort && u.pack === guards[0].pack);
  assert(pack.length > 1);
  g.s.mercyTime = 0;
  g.s.rescued.cindermaw = !held;
  g.engage(pack[0], true);
  assert(pack.every((u) => u.aggro));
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
  g.engage(boss, true, false);
  assert(g.tacticalRogueMove(boss, g.hero, true));
  const warning = boss.telegraph;
  assert.equal(warning.total, 1.5);
  const steps = Math.round(1.5 / dt);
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
