'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const roll = () => .73;
function setup() {
  const g = new C('normal', 'ranger', roll);
  completeFieldOpening(g);
  g.xp(g.xpRequired());
  g.s.streak = { key: null, count: 0 };
  return g;
}
function kill(g, e, hero = true) {
  e.heroParticipated = hero;
  e.hp = 0;
  g.kill(e);
}
const reload = g => C.restore(C.storageSnapshot(g.snapshot()), roll);
const living = g => g.zone().enemies.filter(e => e.hp > 0 && !e.neutral);
const regular = g => living(g).filter(e => e.type === 'mob' && !e.captain &&
  !e.roomCaptain && !e.summon && e.form === 'normal');
const leaders = g => living(g).filter(e => e.form === 'ringleader');
function pair(g) {
  return Object.values(Object.groupBy(regular(g), e => e.species)).find(a => a.length >= 2).slice(0, 2);
}
const profile = e => [e.id, e.species, e.level, e.baseHp, e.baseDamage, !!e.ranged];
for (const [i, region] of C.data.regions.entries()) {
  const rooms = [[C.dungeonIds[i], [10,14,18,26,32][i]], [C.rules.sideDungeons[i].id, 6 + i*2]];
  const vault = C.rules.supplyRooms.find(s => s.region === region.id);
  if (vault) rooms.push([vault.id, [7,7,6,null,10][i]]);
  for (const [id, count] of rooms) {
    let g = setup();
    g.enter(region.id);
    g.enter(id);
    const roster = regular(g).map(profile);
    assert.equal(roster.length, count, id);
    pair(g).forEach(e => kill(g, e));
    g.updateElites(2.1);
    assert.equal(leaders(g).length, 1);
    g.enter(region.id);
    assert(!Object.values(g.s.pending).some(p => p.zone === id));
    g.enter(id);
    assert.deepEqual(regular(g).map(profile), roster);
    assert.equal(leaders(g).length, 0);
    // Exercise refill independently of the optional reward-exhaustion clear.
    if (g.sideDungeon()) {
      g = setup();
      g.enter(region.id);
      g.enter(id);
      g.hero.level = 25;
    }
    for (const e of regular(g)) kill(g, e, false);
    g.updatePacks(65);
    assert.equal(regular(g).length, 0);
    g.updateGuardianReinforcements(17);
    assert.equal(regular(g).length, 0);
    g = reload(g);
    assert.equal(g.zone().guardianReinforcementTimer, 17);
    g.updateGuardianReinforcements(1);
    const wave = regular(g);
    assert(wave.length > 0 && wave.length <= Math.min(4, Math.ceil(count / 2)), id);
    assert(wave.every(e => e.reinforcement));
    if (g.sideDungeon()) {
      assert(wave.every(e => e.xp > 0 && e.gold > 0));
      assert(wave.every(e => g.enemyReward(e).xp === 0 && g.enemyReward(e).gold === 0));
    } else assert(wave.every(e => !e.xp && !e.gold));
    assert(wave.every(e => roster.some(r => r[1] === e.species)));
    g.enter(region.id);
    g.enter(id);
    assert.deepEqual(regular(g).map(profile), roster);
    const boss = living(g).find(e => e.type === 'boss' || e.roomCaptain);
    if (boss) {
      const kills = g.s.statistics.kills;
      kill(g, boss);
      assert.equal(g.s.statistics.kills, kills + 1);
      assert.equal(living(g).length, id === "mine" ? 10 : 0);
      g.updateGuardianReinforcements(60);
      assert.equal(living(g).length, id === "mine" ? 10 : 0);
      if (boss.roomCaptain) {
        const home = { ...boss.home };
        Object.assign(g.hero, home);
        const state = g.treasuryRecoveryState(region.id);
        state.crowns = 123;
        const keys = { ...g.s.keys };
        g.s.time += 119;
        g.syncTreasuryRecovery(g.zone());
        assert.equal(living(g).length, 0);
        g.s.time += 1;
        g.syncTreasuryRecovery(g.zone());
        assert.equal(living(g).length, count + 1);
        const c = living(g).find(e => e.roomCaptain);
        assert(Math.hypot(c.x - home.x, c.y - home.y) >= 500);
        assert(!g.blocked(c.x, c.y, id, g.actorRadius(c)));
        assert.deepEqual(c.home, home);
        assert.deepEqual(g.s.keys, keys);
        assert.equal(state.crowns, 123);
        g.enter(region.id);
        g.enter(id);
        assert.equal(living(g).find(e => e.roomCaptain).rematchTier, 1);
        kill(g, living(g).find(e => e.roomCaptain));
        Object.assign(g.hero, { x: 100, y: 100 });
        g.s.time += 121;
        g.syncTreasuryRecovery(g.zone());
        const returned = living(g).find(e => e.roomCaptain);
        assert.equal(returned.rematchTier, 2);
        assert.deepEqual({ x: returned.x, y: returned.y }, home);
      }
    } else {
      pair(g).forEach(e => kill(g, e));
      g.updateElites(2.1);
      const kills = g.s.statistics.kills;
      kill(g, leaders(g)[0]);
      assert.equal(g.s.statistics.kills, kills + 1);
      assert(g.zone().sideCleared);
      g = reload(g);
      g.enter(region.id);
      g.enter(id);
      g.updateGuardianReinforcements(60);
      assert.equal(living(g).length, 0);
    }
    console.log('PASS', id);
  }
}

// A field pair can straddle a visit, but neither half belongs to the Cellars.
{
  let g = setup();
  const id = 'side-vale-cellars';
  const goblin = () => regular(g).find(e => e.species === 'goblin' && !e.guard);
  kill(g, goblin());
  g.enter(id);
  kill(g, goblin());
  g = reload(g);
  assert.equal(g.s.streak.count, 1);
  assert(!Object.values(g.s.pending).some(p => p.kind === 'mob'));
  g.enter('vale');
  kill(g, goblin());
  assert.equal(g.s.pending.goblin.zone, 'vale');
  g.enter(id);
  pair(g).forEach(e => kill(g, e));
  g = reload(g);
  assert.equal(g.s.pending.goblin.zone, 'vale');
  assert.equal(g.s.pending[id + ':goblin'].zone, id);
  g.updateElites(3);
  assert.equal(leaders(g).length, 1);
  g = reload(g);
  g.updateElites(3);
  assert.equal(leaders(g).length, 1);
  kill(g, leaders(g)[0]);
  assert(g.zone().sideCleared);
  g.enter('vale');
  g.updateElites(3);
  assert.equal(leaders(g).length, 1);
  g.enter('crypt');
  pair(g).forEach(e => kill(g, e));
  assert.equal(g.s.pending['crypt:goblin'].zone, 'crypt');
  assert(g.s.pending.goblin.active);
  console.log('PASS field pair, pending and active isolation across doors and reload');
}
{
  let g = setup();
  const id = 'side-vale-cellars';
  g.enter(id);
  g.hero.level = 25;
  regular(g).forEach(e => kill(g, e, false));
  g.updateGuardianReinforcements(18);
  pair(g).forEach(e => kill(g, e));
  const old = g.snapshot();
  delete old.fieldStreak;
  old.pending.goblin = old.pending[id + ':goblin'];
  delete old.pending[id + ':goblin'];
  g = C.restore(old, roll);
  assert(!g.s.pending.goblin);
  g.updateElites(3);
  assert.equal(leaders(g).length, 1);
  assert(leaders(g)[0].reinforcement);
  const legacy = g.snapshot();
  delete legacy.fieldStreak;
  legacy.pending.goblin = legacy.pending[id + ':goblin'];
  delete legacy.pending[id + ':goblin'];
  delete legacy.pending.goblin.active;
  legacy.zones[id].enemies.find(e => e.form === 'ringleader').eliteKey = 'goblin';
  g = C.restore(legacy, roll);
  g.updateElites(3);
  assert.equal(leaders(g).length, 1);
  assert(g.s.pending[id + ':goblin'].active);
  kill(g, leaders(g)[0]);
  assert(g.zone().sideCleared);
  console.log('PASS replacement kills, legacy pending and active wave migration');
}
{
  let g = setup();
  g.enter('side-vale-cellars');
  const [first, second] = pair(g);
  const prize = g.enemyReward(first);
  assert(prize.gold > 0 && prize.xp > 0);
  kill(g, first);
  g.enter('vale');
  g = reload(g);
  g.enter('side-vale-cellars');
  const returned = regular(g).find(e => e.id === first.id);
  assert.deepEqual(g.enemyReward(returned), prize);
  assert.deepEqual(g.enemyReward(regular(g).find(e => e.id === second.id)), g.enemyReward(second));
  assert(!g.zone().sideCleared);
  const balance = g.zone().sideGoldLeft;
  kill(g, returned);
  assert.equal(g.zone().sideGoldLeft, balance - prize.gold);
  kill(g, regular(g).find(e => e.id === second.id));
  const wave = Object.values(g.s.pending).find(p => p.kind === 'mob');
  wave.count = 2;
  g.updateElites(3);
  assert.equal(leaders(g).length, 2);
  kill(g, leaders(g)[0]);
  assert(!g.zone().sideCleared);
  g = reload(g);
  assert.equal(leaders(g).length, 1);
  kill(g, leaders(g)[0]);
  assert(g.zone().sideCleared);
  console.log('PASS re-entry rewards and last surviving Ringleader');
}

for (const [i, room] of C.rules.sideDungeons.entries()) {
  let g = setup();
  g.enter(room.region);
  g.enter(room.id);
  const roster = regular(g);
  const gold = Math.ceil(roster.reduce((n,e) => n + e.gold, 0) * 115 / 100);
  const xp = Math.ceil(roster.reduce((n,e) => n + Math.floor(e.xp * C.rules.progression.ordinaryXpMultiplier), 0) * 115 / 100);
  const first = roster[0], prize = g.enemyReward(first);
  kill(g, first);
  assert.equal(g.zone().sideGoldLeft, gold - prize.gold);
  assert.equal(g.zone().sideXpLeft, xp - prize.xp);
  g.enter(room.region);
  g = reload(g);
  g.enter(room.id);
  assert.equal(g.zone().sideGoldLeft, gold - prize.gold);
  assert.equal(g.zone().sideXpLeft, xp - prize.xp);
  const pool = i % 2 ? 'sideGoldLeft' : 'sideXpLeft';
  const other = i % 2 ? 'sideXpLeft' : 'sideGoldLeft';
  pair(g).forEach(e => kill(g,e));
  g.updateElites(3);
  assert.equal(leaders(g).length, 1);
  g.zone()[pool.replace('Left', 'Paid')] += g.zone()[pool] - 1;
  g.zone()[pool] = 1;
  const oldGold = g.s.loot.reduce((n,l) => n + l.gold, 0), oldXp = g.hero.xp;
  kill(g, regular(g)[0]);
  assert.equal(g.zone()[pool], 0);
  assert(g.zone()[other] > 0);
  if (i % 2) assert.equal(g.s.loot.reduce((n,l) => n + l.gold, 0) - oldGold, 1);
  else assert.equal(g.hero.xp - oldXp, 1);
  assert(!g.zone().sideCleared);
  g = reload(g);
  const speaker = i % 2 ? regular(g)[0] : leaders(g)[0];
  const kills = g.s.statistics.kills, bags = g.s.loot.length, before = g.hero.xp;
  const survivors = living(g).map(e => e.id);
  for (const e of living(g)) e.hpTarget = 0;
  g.rollHp(speaker, 10, true);
  assert.equal(speaker.hp, 1);
  assert.equal(g.zone().sideSpeaker, speaker.id);
  assert(g.zone().sideCleared);
  assert.equal(g.s.statistics.kills, kills);
  assert.equal(g.s.loot.length, bags);
  assert.equal(g.hero.xp, before);
  assert(!Object.values(g.s.pending).some(p => p.zone === room.id));
  g = reload(g);
  assert.equal(g.zone().sideSpeaker, speaker.id);
  delete g.zone().sideSpeaker;
  g.enter(room.region);
  g.enter(room.id);
  g = reload(g);
  g.updateElites(10);
  g.updatePacks(90);
  g.updateGuardianReinforcements(90);
  assert(!g.zone().sideSpeaker);
  assert.equal(living(g).length, 0);
  assert.deepEqual(g.zone().enemies.filter(e => e.hp > 0 && e.neutral && e.surrendered &&
    e.hpTarget == null).map(e => e.id), survivors);
  const bad = g.snapshot();
  bad.zones[room.id].sideXpLeft = -1;
  assert.throws(() => C.restore(bad), /mini dungeon rewards/);
  console.log('PASS', room.id, pool, 'depletion, rolling HP surrender and durable flags');
}

// Earn the entire allowance by repeatedly taking the first resident at the door.
{
  let g = setup();
  g.enter('side-vale-cellars');
  const initial = regular(g);
  const gold = Math.ceil(initial.reduce((n,e) => n + e.gold, 0) * 115 / 100);
  const xp = Math.ceil(initial.reduce((n,e) => n + Math.floor(e.xp / 2), 0) * 115 / 100);
  const baseline = g.s.loot.length;
  const initialXp = g.hero.xp;
  for (let i = 0; i < 30; i++) {
    kill(g, regular(g)[0]);
    if (g.zone().sideCleared) break;
    g.enter('vale');
    g.enter('side-vale-cellars');
  }
  assert(g.zone().sideCleared && g.zone().sideSpeaker);
  assert(g.zone().sideXpLeft === 0 || g.zone().sideGoldLeft === 0);
  assert.equal(g.s.loot.slice(baseline).reduce((n,l) => n + l.gold, 0), gold - g.zone().sideGoldLeft);
  assert.equal(g.hero.xp - initialXp, xp - g.zone().sideXpLeft);
  console.log('PASS actual repeated entrance payouts stop at first exhausted pool');
}

// Real replacement pair, then a save with its Ringleader still pending.
{
  let g = setup();
  g.enter('side-vale-cellars');
  g.hero.level = 3;
  for (const e of regular(g).slice(0, 5)) kill(g, e, false);
  g.updateGuardianReinforcements(18);
  const wave = regular(g).filter(e => e.reinforcement);
  assert.equal(wave.length, 2);
  function paidKill(e) {
    const z = g.zone(), xp = z.sideXpLeft, gold = z.sideGoldLeft;
    const before = g.hero.xp, bags = g.s.loot.length;
    const prize = g.enemyReward(e);
    assert(prize.xp > 0 && prize.gold > 0);
    kill(g, e);
    assert.equal(g.hero.xp - before, Math.min(xp, prize.xp));
    assert.equal(g.s.loot.length, bags + 1);
    assert.equal(g.s.loot.at(-1).gold, Math.min(gold, prize.gold));
    assert.equal(z.sideXpLeft, Math.max(0, xp - prize.xp));
    assert.equal(z.sideGoldLeft, Math.max(0, gold - prize.gold));
  }
  wave.forEach(paidKill);
  const saved = g.snapshot();
  const id = g.zoneId, z = saved.zones[id];
  const key = id + ':goblin';
  const spentXp = z.sideXpPaid, spentGold = z.sideGoldPaid;
  assert.equal(z.sideXpLeft + spentXp, 63);
  assert.equal(z.sideGoldLeft + spentGold, 42);
  // Simulate the earlier PR save with balances only and an unpaid pending wave.
  delete z.sideXpPaid;
  delete z.sideGoldPaid;
  saved.pending[key].base.gold = saved.pending[key].base.xp = 0;
  const old = C.storageSnapshot(saved);
  g = C.restore(old, roll);
  assert.equal(g.zone().sideXpPaid, spentXp);
  assert.equal(g.zone().sideGoldPaid, spentGold);
  g.updateElites(3);
  const elite = leaders(g)[0];
  assert(elite.reinforcement);
  assert.equal(elite.xp, g.ringleaderRewards(wave[1]).xp);
  assert.equal(elite.gold, g.ringleaderRewards(wave[1]).gold);
  const active = C.storageSnapshot(g.snapshot());
  paidKill(elite);
  assert(g.zone().sideCleared);
  const cleared = C.storageSnapshot(g.snapshot());

  // Simulate an update to each Goblin role without touching pool code.
  const original = C.prototype.sideResidentRewards;
  try {
    C.prototype.sideResidentRewards = function(zoneId, e) {
      if (e.species !== 'goblin') return original.call(this, zoneId, e);
      return e.ranged ? { xp: 39, gold: 17 } : { xp: 25, gold: 10 };
    };
    for (const snapshot of [old, active]) {
      let updated = C.restore(snapshot, roll);
      // Four melee and two ranged. Round each ordinary EXP award down first.
      const xp = Math.ceil((4 * 12 + 2 * 19) * 1.15) - spentXp;
      const gold = Math.ceil((4 * 10 + 2 * 17) * 1.15) - spentGold;
      assert.equal(updated.zone().sideXpLeft, xp);
      assert.equal(updated.zone().sideGoldLeft, gold);
      updated.updateElites(3);
      assert.equal(leaders(updated).length, 1);
      assert.equal(leaders(updated)[0].gold, (wave[1].ranged ? 17 : 10) * C.rules.balance.rewards.ringleaderMultiplier);
      updated.enter('vale');
      updated = reload(updated);
      updated.enter(id);
      assert.equal(updated.zone().sideXpLeft, xp);
      assert.equal(updated.zone().sideGoldLeft, gold);
      assert(regular(updated).every(e => e.xp === (e.ranged ? 39 : 25)));
    }
    assert(C.restore(cleared, roll).zone().sideCleared);
    C.prototype.sideResidentRewards = () => ({ xp: 2, gold: 1 });
    const reduced = C.restore(active, roll);
    assert.equal(reduced.zone().sideXpLeft, 0);
    assert.equal(reduced.zone().sideGoldLeft, 0);
    kill(reduced, leaders(reduced)[0]);
    assert(reduced.zone().sideSpeaker);
  } finally {
    C.prototype.sideResidentRewards = original;
  }
  console.log('PASS shared wave payouts and repricing pending and active v5 encounters');
}
