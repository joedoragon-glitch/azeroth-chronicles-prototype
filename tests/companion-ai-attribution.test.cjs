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
  ];
  for (const health of [1, 0.4, 0.2, 0.1]) {
    const { g, z, u, e } = scene('archer', 'paladin', true);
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
    let active = null;
    for (const name of names) {
      const original = g[name];
      if (typeof original !== 'function') continue;
      g[name] = function (...args) {
        if (!active) return original.apply(this, args);
        const entry = { start: performance.now(), child: 0 };
        stack.push(entry);
        try {
          return original.apply(this, args);
        } finally {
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
      g.tick(0.05);
      frames.push({ tick: i, hp: u.hp, stats: active });
      active = null;
    }
    const top = frames.filter((f) => f.stats.updateParty)
      .sort((a, b) => b.stats.updateParty.inclusive - a.stats.updateParty.inclusive).slice(0, 5);
    assert(top.length > 0, 'native party update reached');
    console.log('DEV304 COMPANION PROFILE ' + JSON.stringify({ health, top }));
  }
}
