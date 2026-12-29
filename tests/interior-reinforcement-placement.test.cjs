'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const roll = () => 0.73;
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Any points covered by the same actor must be less than its exclusion
// diameter apart. If even that weaker partition is impossible, at least
// one reachable cell survives every possible arrangement of the two actors.
function canCover(points, leader, i = 0, heroGroup = [], leaderGroup = []) {
  if (i === points.length) return true;
  const p = points[i], cfg = C.rules.dungeonReinforcement;
  return (heroGroup.every(q => gap(p, q) < 2 * cfg.spawnDistance) &&
      canCover(points, leader, i + 1, [...heroGroup, p], leaderGroup)) ||
    (!!leader && leaderGroup.every(q => gap(p, q) < 2 * cfg.leaderDistance) &&
      canCover(points, leader, i + 1, heroGroup, [...leaderGroup, p]));
}
for (const [i, region] of C.data.regions.entries()) {
  const vault = C.rules.supplyRooms.find(s => s.region === region.id);
  for (const id of [C.dungeonIds[i], C.rules.sideDungeons[i].id, vault?.id].filter(Boolean)) {
    let g = new C('normal', 'ranger', roll);
    completeFieldOpening(g);
    g.enter(region.id);
    g.enter(id);
    // The lower aerie is a distinct walking surface reached by the hatchery passage.
    const canyon = id === 'abyss' ? C.rules.dungeonArchitecture.abyss : null;
    const from = (start, end) => canyon?.below(end) ? canyon.passages[1] : start;
    if (canyon) {
      assert(g.route(g.hero, canyon.passages[0], {reachabilityOnly: true}).length);
      assert(!g.route(g.hero, canyon.passages[1], {reachabilityOnly: true}).length);
    }
    const roster = g.zone().enemies.filter(e => e.type === 'mob' && !e.roomCaptain && !e.captain);
    let leader = g.zone().enemies.find(e => e.type === 'boss' || e.roomCaptain);
    const target = Math.ceil(roster.length / 2);
    for (const e of roster.slice(target)) e.hp = 0;
    for (const e of roster.slice(0, target)) e.aggro = true;
    if (leader) leader.aggro = true;
    g.zone().guardianReinforcementTimer = 12;
    g.updateGuardianReinforcements(1);
    assert.equal(g.zone().guardianReinforcementTimer, 0, id + ' half strength resets clock');
    roster[target - 1].hp = 0;
    g.updateGuardianReinforcements(17);
    assert.equal(g.zone().guardianReinforcementTimer, 17, id + ' combat advances clock');
    for (const e of roster) {
      assert(g.route(from(g.hero, e.home), e.home, {reachabilityOnly: true}).length, id + ' isolated home');
      e.hp = 0;
    }
    // Include every fallback cell before applying either exclusion circle.
    const entry = { x: g.hero.x, y: g.hero.y };
    const radius = Math.max(...roster.map(e => g.actorRadius(e)));
    Object.assign(g.hero, { x: -1000, y: -1000 });
    const grid = g.reinforcementSites(g.zone(), null, [], true).sites;
    Object.assign(g.hero, entry);
    const anchors = roster.map(e => e.home);
    const reachable = grid.map(s => s.p).filter(p => {
      const home = anchors.reduce((a, b) => gap(p, a) <= gap(p, b) ? a : b);
      return !g.blocked(p.x, p.y, id, radius) && g.clearSegment(home, p, radius) &&
        g.route(from(entry, p), p, {reachabilityOnly: true}).length;
    });
    assert(!canCover(reachable, leader), id + ' needs a new coverage check after layout changes');
    const wave = () => g.zone().enemies.filter(e => e.reinforcement && e.hp > 0);
    let calls = 0, searches = 0;
    const search = g.reinforcementSites.bind(g);
    g.reinforcementSites = (...args) => {
      searches++;
      g.blocked = () => { calls++; return true; };
      try { return search(...args); } finally { delete g.blocked; }
    };
    g.zone().guardianReinforcementTimer = 18;
    for (let tick = 0; tick < 60; tick++) {
      g.updateGuardianReinforcements(1 / 60);
      assert.equal(searches, 2 * (1 + Math.floor(tick / 15)), id);
    }
    assert.equal(wave().length, 0);
    assert(calls > 0 && calls <= 112);
    delete g.reinforcementSites;
    if (id === 'crypt') {
      g = C.restore(C.storageSnapshot(g.snapshot()), roll);
      // Continue preserves the clock but clears aggro. Resume the boss fight.
      leader = g.zone().enemies.find(e => e.type === 'boss');
      leader.aggro = true;
    }
    const realSearch = g.reinforcementSites.bind(g);
    g.reinforcementSites = (...args) => args[3] ? realSearch(...args) : {sites: []};
    g.updateGuardianReinforcements(0.01);
    assert.equal(wave().length, 0);
    g.updateGuardianReinforcements(1 / 60 - 0.01);
    assert(wave().length > 0 && wave().length <= (leader ? 2 : 4), id);
    assert.equal(g.zone().guardianReinforcementTimer, 0);
    for (const e of wave()) {
      assert(gap(e, g.hero) >= 320 && !g.blocked(e.x, e.y, id, g.actorRadius(e)), id);
      if (leader) assert(gap(e, leader) >= 180);
      assert(g.route(from(g.hero, e), e, {reachabilityOnly: true}).length, id + ' unreachable');
    }
    console.log('PASS', id, reachable.length, 'reachable cells,', calls, 'blocked terrain checks, then', wave().length, 'arrivals');
  }
}
// The current fight outranks an idle leader. A busy leader takes priority.
const g = new C('normal', 'ranger', roll);
g.enter('crypt');
const z = g.zone();
const guard = { x: 700, y: 400, aggro: true };
const boss = { x: 1000, y: 1000 };
assert.equal(g.reinforcementSites(z, boss, [guard]).focus, guard);
assert.equal(g.reinforcementSites(z, boss, []).focus, boss);
assert.equal(g.reinforcementSites(z, null, []).focus, g.hero);
boss.aggro = true;
const { focus, sites } = g.reinforcementSites(z, boss, [guard]);
assert.equal(focus, boss);
assert(sites.length > 1);
assert(sites.every(({p}, i) => !i || gap(p, boss) >= gap(sites[i - 1].p, boss)));
g.zoneSize = () => 1024;
g.blocked = () => false;
g.random = () => 0.5;
const allowsCenter = () => g.reinforcementSites(z, boss, []).sites.some(({p}) => p.x === 512 && p.y === 512);
Object.assign(g.hero, {x: 193, y: 512});
assert(!allowsCenter());
g.hero.x = 192;
Object.assign(boss, {x: 691, y: 512});
assert(!allowsCenter());
boss.x++;
assert(allowsCenter());
console.log('PASS defense priorities, sorting and exact distance boundaries');
// Recompute candidates after resizing and cutting away part of the same room.
Object.assign(g.hero, {x: -1000, y: -1000});
const before = g.reinforcementSites(z, null, [], true).sites;
assert.equal(before.length, 16);
g.zoneSize = () => 2048;
g.blocked = (x, y) => x < 1024 && y < 1024;
const after = g.reinforcementSites(z, null, [], true).sites;
assert.equal(after.length, 12);
assert(after.every(({p}) => p.x >= 1024 || p.y >= 1024));
console.log('PASS rescaled room and L-shaped floor');

// Real boss summons count as combatants but cannot stall the last missing guard.
{
  const c = new C('normal', 'ranger', roll);
  c.enter('crypt');
  const room = c.zone();
  for (const e of room.enemies.filter(e => e.guard).slice(4)) e.hp = 0;
  const owner = room.enemies.find(e => e.type === 'boss');
  owner.aggro = true;
  c.updateGuardianReinforcements(12);
  c.summonBossAdds(owner, {species: 'skeleton'}, 2);
  assert.equal(room.enemies.filter(e => e.summon && e.aggro).length, 2);
  c.updateGuardianReinforcements(6);
  assert.equal(room.enemies.filter(e => e.reinforcement).length, 1);
  assert.equal(room.guardianReinforcementTimer, 0);
  console.log('PASS boss and two summons do not stall the last missing guard');
}
