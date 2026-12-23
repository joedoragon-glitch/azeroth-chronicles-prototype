'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const R = Campaign.rules.enemySupportHealing;
const near = (a, b, name) => assert(Math.abs(a - b) < 1e-7, name + ': ' + a + ' vs ' + b);
let cases = 0;
function scene() {
  const g = new Campaign('normal', 'paladin', () => 0.9);
  g.enter('supply-vale');
  const z = g.zone();
  // Treasury replacement spawns may be wounded ranged captains; keep this
  // cooldown fixture's roster closed while retaining native healing AI.
  g.zone = () => z;
  g.syncTreasuryRecovery = () => {};
  for (const key of ['props', 'npcs', 'nodes', 'buildings', 'enemies']) z[key] = [];
  g.s.time = 30;
  g.s.clock = 120;
  g.s.mercyTime = 0;
  Object.assign(g.hero, { x: 1300, y: 1200 });
  function mob(species, x, props = {}) {
    const e = g.makeEnemy(
      { species, name: 'Heal study ' + species, hp: 1000, level: 1, damage: 0, gold: 0, xp: 0 },
      { x, y: 300 },
    );
    Object.assign(e, { aggro: true, idleWanderWait: 1000, cd: 1000, specialCd: 1000, ...props });
    z.enemies.push(e);
    return e;
  }
  return { g, z, mob };
}
assert.equal(R.ordinary.missingFraction, 0.75);
assert.equal(R.ordinary.duration, 5);
assert.equal(R.ordinary.cooldown, 7);
assert.equal(R.fraction, 0.05);
assert.equal(R.duration, 5);
assert.equal(R.cooldown, 10);
for (const species of Object.keys(R.species)) {
  const { g, mob } = scene();
  const healer = mob(species, 300, { ranged: true, hp: 1000 });
  const friend = mob('wolf', 330, { hp: 400, pack: 'other-pack' });
  assert(g.enemySupportHeal(healer), species + ' treats other hostile species');
  near(friend.supportHeal.remaining, (friend.maxHp - friend.hp) * 0.75, species + ' 75% of missing HP queued');
  near(friend.supportHeal.seconds, 5, species + ' rapid pulses');
  near(healer.supportHealCd, 7, species + ' faster cast cadence');
  const before = friend.hp;
  g.advanceEnemySupportHeal(friend, 1);
  near(friend.hp - before, (friend.maxHp - before) * 0.75 / 5, 'one fifth of treatment in first second');
  g.advanceEnemySupportHeal(friend, 4);
  near(friend.hp, 850, '40% to 85% HP after five seconds');
  cases++;
}
// A clock belongs to the caster and is shared by all single-target recipients.
for (const kind of ['captain', 'boss', 'field-captain']) {
  const { g, z, mob } = scene();
  const healer = mob('archer', 300, { ranged: true });
  const ordinary = mob('wolf', 320, { hp: 100 });
  const leader = kind === 'boss' ? g.bossEnemy(g.boss('crypt'), 'normal', { x: 340, y: 300 })
    : mob('orc', 340, kind === 'captain' ? { roomCaptain: true } : { fieldCaptain: true });
  if (kind === 'boss') z.enemies.push(leader);
  leader.aggro = true;
  leader.hp = leader.maxHp * 0.3;
  assert(g.enemySupportHeal(healer));
  assert(!ordinary.supportHeal);
  near(leader.supportHeal.remaining, leader.maxHp * (kind === 'boss' ? 0.05 : 0.35), kind);
  near(leader.supportHeal.seconds, 5, kind);
  g.advanceEnemySupportHeal(leader, 5);
  assert(!g.enemySupportHeal(healer));
  healer.supportHealCd = 0;
  assert(g.enemySupportHeal(healer));
  assert(leader.supportHeal && !ordinary.supportHeal, 'no extra ten-second gate');
  cases++;
}
// Boss casters retain 5% / 5s / 10s; captain casters upgrade ordinary
// recipients to full missing HP / 3s / 7s while keeping self-healing separate.
for (const kind of ['captain', 'boss']) {
  const { g, z, mob } = scene();
  const ally = mob('wolf', 320, { hp: 400 });
  let source;
  if (kind === 'boss') {
    source = g.bossEnemy(g.boss('crypt'), 'normal', { x: 300, y: 300 });
    source.aggro = true;
    z.enemies.push(source);
  } else source = mob('goblin', 300, { roomCaptain: true, captain: true, captainProfile: 'supply-vale' });
  assert(g.enemySupportHeal(source), kind + ' authored healer still works');
  near(
    ally.supportHeal.remaining,
    kind === 'captain' ? ally.maxHp - ally.hp : ally.maxHp * 0.05 * g.enemyHealMultiplier(source),
    'captain caster gives ordinary allies complete recovery',
  );
  near(ally.supportHeal.seconds, kind === 'captain' ? 3 : 5, 'leader support duration');
  near(source.supportHealCd, kind === 'captain' ? 7 : 10, 'leader support cast cooldown');
  cases++;
}
// Ordinary melee sources remain non-healers; no new persisted fields.
{
  const { g, mob } = scene();
  const melee = mob('goblin', 300, { ranged: false });
  mob('wolf', 320, { hp: 400 });
  assert(!g.enemySupportHeal(melee));
  const snapshot = g.snapshot();
  assert(snapshot.zones[snapshot.zone].enemies.every(u => !('supportHeal' in u) && !('supportHealCd' in u) && !('leaderSupportHealCd' in u)));
  cases++;
}
console.log('PASS ' + cases + ' ordinary healing: 12 species, cross-species support, leader priority, five-second recovery and save shape');

// #976. No manual casts. The first wave spends every available single.
// Use the normal enemy update with fixed positions and no party attacks.
for (const count of [1, 2, 4]) {
  const { g, mob } = scene();
  g.s.party = [];
  Object.assign(g.hero, { x: 520, y: 300, hp: 100000, maxHp: 100000 });
  const group = Array.from({ length: 4 }, (_, i) =>
    mob(i < count ? 'archer' : 'wolf', 300 + 12 * i, { hp: 500, ranged: i < count }));
  const advance = (n) => {
    for (let i = 0; i < n; ++i) {
      g.s.time += 0.05;
      g.updateEnemies(0.05);
    }
  };
  advance(1);
  assert.equal(group.filter(u => u.supportHeal).length, count);
  assert.equal(group.filter(u => u.supportHealCd > 0).length, count);
  advance(101);
  assert.equal(group.filter(u => Math.abs(u.hp - 875) < 1e-6).length, count);
  for (const u of group) u.hp = 500;
  advance(23);
  assert(group.every(u => !u.supportHeal && u.hp === 500), 'no reserve pair at 6.25s');
  advance(17);
  assert.equal(group.filter(u => u.supportHeal).length, count);
}
{
  const { g, mob } = scene();
  const caster = mob('archer', 300, { ranged: true });
  const u = mob('wolf', 330, { hp: 999 });
  assert(!g.enemySupportHeal(caster));
  u.hpTarget = 600;
  assert(!g.enemySupportHeal(caster));
  u.hpTarget = 599;
  assert(g.enemySupportHeal(caster));
  assert.equal(u.supportHeal.remaining, 300.75);
}
console.log('PASS two waves with one, two and four casters, plus rolling HP triage');
{
  const { g, z, mob } = scene();
  const healer = mob('archer', 300, { ranged: true });
  const ordinary = mob('wolf', 320, { hp: 30 });
  const melee = mob('orc', 350, { form: 'ringleader', ranged: false, hp: 100 });
  const captain = mob('orc', 330, { roomCaptain: true, hp: 250 });
  const boss = g.bossEnemy(g.boss('crypt'), 'normal', { x: 340, y: 300 });
  Object.assign(boss, { aggro: true, hp: boss.maxHp * 0.45 });
  z.enemies.push(boss);
  const ranged = mob('archer', 310, { ranged: true, form: 'ringleader', hp: 550 });
  for (const patient of [ranged, boss, captain, melee, ordinary]) {
    healer.supportHealCd = 0;
    assert(g.enemySupportHeal(healer));
    assert.equal(patient.supportHeal?.source, healer.id);
  }
}
