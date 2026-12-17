'use strict';
const assert = require('node:assert/strict'),
  C = require('../src/prototype/engine');
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function scene(type = 'soldier', cls = 'mage', native = false) {
  const g = new C('developer', cls, () => 0.9),
    z = g.zone();
  z.props = [];
  z.nodes = [];
  z.npcs = [];
  z.buildings = [];
  z.enemies = [];
  if (!native)
    g.blocked = (x, y, zone, r = 15) => x < 50 + r || y < 50 + r || x > 2450 - r || y > 2450 - r;
  g.s.mercyTime = 0;
  Object.assign(g.hero, { x: 1000, y: 1500, cd: g.hero.cd.map(() => 60) });
  const u = type.startsWith('pet:')
    ? g.unit('pet', 1000, 1500, type.slice(4))
    : g.unit(type, 1000, 1500);
  u.hp = u.maxHp * 0.2;
  g.s.party = [u];
  const e = g.makeEnemy(
    { species: 'goblin', name: 'Survival foe', level: 1, hp: 100000, damage: 0, gold: 0, xp: 0 },
    { x: 1050, y: 1500 },
  );
  // This is an isolated companion survival probe. Vale's hero-first
  // onboarding guard must be complete: otherwise the first friendly hit
  // triggers openingCompanionHit() and makes the enemy return home.
  g.s.valeFieldAwakened = true;
  e.aggro = true;
  z.enemies = [e];
  assert(!g.awaitsHeroAttack(e), 'fixture is beyond hero-first field onboarding');
  g.zone();
  return { g, z, u, e };
}
function step(g, n = 1) {
  for (let i = 0; i < n; i++) {
    g.s.time += 0.05;
    g.updateParty(0.05);
  }
}
// Diagnostic-only: dev.304 wounded-Archer attribution, no runtime changes.
// Native terrain and party methods, paired healthy/wounded synthetic scenarios.
// Exclusive time excludes nested instrumented calls; instrumentation adds overhead.
{
  const { performance } = require('node:perf_hooks');
  const names = [
    'updateParty', 'companionCautiousCombat', 'companionSafetyAssessment',
    'companionSurvivalThreats', 'companionSurvivalPoint', 'companionSurvivalScore',
    'companionPositionProtected', 'companionDangerShapes', 'companionAreaDanger',
    'withCriticalRetreatBudget', 'followCriticalCompanion', 'companionRegroupPoint',
    'companionFight', 'archerCombatPoint', 'archerFallbackPoint', 'partyFollowPoint',
    'followPartyMember', 'follow', 'followCompanion', 'companionRoute',
    'blocked', 'line', 'rangedLine', 'safe', 'move', 'traps',
    'syncSquadDoctrine', 'squadThreats', 'companionCriticalContribution',
    'advanceBudgetedRoute', 'companionTravelClear', 'reserveMovementPlan',
  ];
  for (const role of ['archer', 'soldier', ...Object.keys(C.rules.petCompanions).map(x => 'pet:' + x)])
  for (const health of [1, 0.4, 0.2, 0.1]) {
    const { g, z, u, e } = scene(role, 'paladin', true);
    const origin = g.safe(600, 900);
    Object.assign(g.hero, origin);
    Object.assign(u, origin);
    Object.assign(e, { x: origin.x + 50, y: origin.y });
    u.hp = u.maxHp * health;
    u.healCd = 60;
    const fallen = g.unit('soldier', origin.x, origin.y);
    fallen.hp = 0;
    g.s.party.push(fallen);
    for (let i = 0; i < 5; i++) {
      const point = g.safe(origin.x + 90 + i * 30, origin.y + 50);
      const foe = g.makeEnemy(
        { species: 'goblin', name: 'Diagnostic foe', level: 1, hp: 100000, damage: 0, gold: 0, xp: 0 },
        point,
      );
      foe.aggro = true;
      z.enemies.push(foe);
    }
    const stack = [], frames = [];
    let active = null, detail = null;
    let lastTarget = null;
    const searches = new WeakMap();
    let nextSearch = 0;
    for (const name of names) {
      const original = g[name];
      if (typeof original !== 'function') continue;
      g[name] = function (...args) {
        if (!active) return original.apply(this, args);
        const entry = { name, start: performance.now(), child: 0 };
        const inParty = stack.some((x) => x.name === 'updateParty');
        const inFollow = stack.some((x) => x.name === 'followCompanion');
        if (name === 'blocked' && inParty) {
          const phase = stack.some(x => x.name === 'advanceBudgetedRoute') ? 'planning' :
            stack.some(x => x.name === 'move') ? 'movement' : inFollow ? 'follow-validation' : 'other-party';
          const key = JSON.stringify([args[0], args[1], args[2] ?? g.s.zone, args[3] ?? 15,
            args[4] ?? false, args[5] ?? null, args[6] ?? false]);
          const group = detail.probes[phase] ||= { calls: 0, duplicates: 0, keys: new Set() };
          group.calls++;
          if (group.keys.has(key)) group.duplicates++;
          group.keys.add(key);
        }
        if (name === 'followCompanion' && inParty && args[0] === u) {
          const target = { x: args[1].x, y: args[1].y, cautious: !!args[5] };
          detail.follows.push({ target, shift: lastTarget ? distance(lastTarget, target) : null,
            pathBefore: u.path?.length || 0, hp: u.hp, position: { x: u.x, y: u.y } });
          lastTarget = target;
        }
        let result;
        stack.push(entry);
        try {
          result = original.apply(this, args);
          return result;
        } finally {
          if (name === 'advanceBudgetedRoute' && inParty && inFollow && result) {
            const prior = args[3];
            let id = prior && searches.get(prior);
            if (!id) id = ++nextSearch;
            if (result.state) searches.set(result.state, id);
            detail.plans.push({ id, resumed: !!prior, pending: !!result.pending,
              pathLength: result.path?.length ?? null, origin: { x: args[0].x, y: args[0].y },
              target: { x: args[1].x, y: args[1].y }, cautious: !!args[4] });
          }
          const elapsed = performance.now() - entry.start;
          stack.pop();
          if (stack.length) stack.at(-1).child += elapsed;
          const s = (active[name] ||= { calls: 0, inclusive: 0, self: 0 });
          s.calls++;
          s.inclusive += elapsed;
          s.self += Math.max(0, elapsed - entry.child);
        }
      };
    }
    for (let i = 0; i < 120; i++) {
      active = {};
      detail = { probes: {}, plans: [], follows: [] };
      g.tick(0.05);
      for (const group of Object.values(detail.probes)) delete group.keys;
      frames.push({ tick: i, hp: u.hp, stats: active, detail });
      active = null;
    }
    const top = frames.filter((f) => f.stats.updateParty)
      .sort((a, b) => b.stats.updateParty.inclusive - a.stats.updateParty.inclusive).slice(0, 5);
    assert(top.length > 0, 'native party update reached');
    console.log('DEV304 COMPANION PROFILE ' + JSON.stringify({ role, health, top: top.slice(0, 2) }));
    const totals = {}, plans = [], follows = [];
    for (const f of frames) {
      for (const [phase, counts] of Object.entries(f.detail.probes)) {
        const t = totals[phase] ||= { calls: 0, duplicates: 0 };
        t.calls += counts.calls; t.duplicates += counts.duplicates;
      }
      plans.push(...f.detail.plans.map(p => ({ tick: f.tick, ...p })));
      follows.push(...f.detail.follows.map(p => ({ tick: f.tick, ...p })));
    }
    console.log('DEV304 ROUTE PROFILE ' + JSON.stringify({ role, health, totals, plans, followCount: follows.length,
      destinationChanges: follows.filter(f => f.shift > 30).length,
      final: { hp: u.hp, x: u.x, y: u.y, heroDistance: distance(u, g.hero) } }));
  }
}
