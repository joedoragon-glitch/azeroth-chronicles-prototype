'use strict';
const assert = require('node:assert/strict'),
  C = require('../src/prototype/engine');
function near(g, e) {
  for (const r of [80, 140, 200])
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12,
        p = { x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r };
      if (!g.blocked(p.x, p.y, g.zoneId, 15) && g.line(p, e)) {
        Object.assign(g.hero, p);
        return;
      }
    }
  throw Error('No clear attack origin');
}
function defeat(g, e) {
  near(g, e);
  e.hp = 1;
  g.s.mercyTime = 0;
  assert(g.damage(e, 10000, 'hero', { piercing: true }));
  g.rollHp(e, 5.1, true);
  assert.equal(e.hp, 0);
  assert(e.deathPaid);
  g.syncTreasuryRecovery(g.zone());
}
for (const mode of ['normal', 'nightmare'])
  for (const site of C.rules.treasuryRecovery.sites) {
    let g = new C(mode, 'mage', () => 0.73);
    g.enter(site.region);
    g.hero.gold = 100;
    g.die();
    assert.equal(g.treasuryLostCrowns(site.region), 20);
    assert.equal(g.hero.gold, 80);
    g.hero.gold = 200;
    g.die();
    assert.equal(g.treasuryLostCrowns(site.region), 60);
    assert.equal(g.hero.gold, 160);
    g = C.restore(g.snapshot(), () => 0.73);
    assert.equal(g.treasuryLostCrowns(site.region), 60);
    g.enter(site.zone);
    const z = g.zone(),
      captain = g.treasuryCaptain(z, site),
      cache = z.npcs.find((n) => n.treasuryRecovery);
    if (site.region === 'frontier') {
      assert(!cache, 'the roaming captain drops the first cache only when defeated');
      Object.assign(captain, g.safe(captain.home.x + 200, captain.home.y + 130));
    } else {
      assert(cache, site.zone + ' recovery cache exists');
      assert(
        !z.npcs.some((n) => n !== cache && Math.hypot(n.x - cache.x, n.y - cache.y) < 60),
        'recovery cache has its own interaction space',
      );
      Object.assign(g.hero, cache);
      assert.equal(g.interact(cache), false);
      assert.match(g.messages.at(-1), /Defeat/);
    }
    const deathPoint = { x: captain.x, y: captain.y };
    assert.equal(g.treasuryLostCrowns(site.region), 60);
    defeat(g, captain);
    if (site.region === 'frontier') {
      const drop = z.npcs.find((n) => n.treasuryRecovery);
      assert(drop);
      assert(
        Math.hypot(drop.x - deathPoint.x, drop.y - deathPoint.y) <= 140,
        'cache stays at the kill, rather than at the fixed post',
      );
      assert.deepEqual({ x: drop.x, y: drop.y }, g.treasuryRecoveryState('frontier').cachePoint);
    }
    assert(g.notices.some((n) => n.text === captain.name + ' defeated · 60 crowns recoverable'));
    assert.equal(g.treasuryLostCrowns(site.region), 60, 'victory alone never resets balance');
    // Leaving and reloading after victory must preserve collection permission and money.
    const saved = g.snapshot();
    if (site.region === 'frontier') {
      const field = saved.zones.frontier;
      field.enemies.find(e => e.fieldCaptain).pack = 'frontier-overseer';
      field.packTimers['frontier-overseer'] = 59;
    }
    g = C.restore(saved, () => 0.73);
    if (site.region === 'frontier') {
      Object.assign(g.hero, g.safe(100, 100));
      g.updatePacks(61);
      assert.equal(g.treasuryCaptain(g.zone(), site).hp, 0);
      assert.equal(g.zone().packTimers['frontier-overseer'], undefined);
    }
    g.enter(site.region);
    g.enter(site.zone);
    const cache2 = g.zone().npcs.find((n) => n.treasuryRecovery);
    if (site.region === 'frontier')
      assert.deepEqual(
        { x: cache2.x, y: cache2.y },
        g.treasuryRecoveryState('frontier').cachePoint,
        'dropped position survives reload and reentry',
      );
    Object.assign(g.hero, cache2);
    const originalSupplies = JSON.stringify(g.s.discovered);
    const purse = g.hero.gold;
    assert(g.interact(cache2));
    assert.equal(g.hero.gold, purse + 60);
    assert.equal(g.treasuryLostCrowns(site.region), 0);
    assert(!g.visibleNPCs().some((n) => n.treasuryRecovery));
    assert.equal(
      JSON.stringify(g.s.discovered),
      originalSupplies,
      'recovery is independent of quest cache collection',
    );
    const paid = g.hero.gold;
    assert.equal(g.interact(cache2), false);
    assert.equal(g.hero.gold, paid, 'cannot collect twice');
    g = C.restore(g.snapshot(), () => 0.73);
    assert.equal(g.treasuryLostCrowns(site.region), 0, 'reload never recreates collected money');
    const state = g.treasuryRecoveryState(site.region);
    assert(state.respawnAt > 0);
    // The new garrison does not appear on top of the recovering player.
    const cap = g.treasuryCaptain(g.zone(), site);
    const room = g.zone();
    const attempt = g.respawnTreasuryDefenders;
    let attempts = 0;
    g.respawnTreasuryDefenders = function (...args) {
      attempts++;
      return attempt.apply(this, args);
    };
    assert.equal(state.respawnAt - g.s.time, 120);
    Object.assign(g.hero, { x: cap.home.x + 499, y: cap.home.y });
    for (let frame = 0; frame < 120 * 60; frame++) {
      g.s.time = state.respawnAt - 120 + frame / 60;
      g.syncTreasuryRecovery(room);
    }
    assert.equal(attempts, 0);
    const blocked = g.blocked;
    if (site.zone !== 'frontier') g.blocked = () => true;
    for (let frame = 0; frame < 3 * 60; frame++) {
      g.s.time = state.respawnAt + frame / 60;
      g.syncTreasuryRecovery(room);
    }
    assert.equal(attempts, 3);
    assert.equal(g.treasuryCaptain(room, site).hp, 0);
    for (const e of room.enemies) e.aggro = false;
    g.blocked = blocked;
    if (site.zone === 'frontier') g.hero.x = cap.home.x + 500;
    g.s.time = state.respawnAt + 3;
    g.syncTreasuryRecovery(room);
    assert.equal(attempts, 4);
    const returned = g.treasuryCaptain(g.zone(), site);
    assert(returned.hp > 0, 'captain returns for another recovery cycle');
    assert.equal(returned.id, cap.id);
    if (site.zone !== 'frontier')
      assert(Math.hypot(g.hero.x - returned.x, g.hero.y - returned.y) >= 500);
    const ordinaryPrize = g.regionalEnemyRewards(g.regionIndex(site.region));
    assert.equal(returned.gold, Math.max(1, Math.floor(ordinaryPrize.gold / 2)),
      'named captain return pays only half an ordinary local enemy in crowns');
    assert.equal(returned.xp, Math.max(1, Math.floor(ordinaryPrize.xp / 4)),
      'named captain return pays half the effective ordinary-enemy XP');
    assert(returned.gold < ordinaryPrize.gold && returned.xp < ordinaryPrize.xp,
      'returning captain bonus is deliberately modest');
    const rewarded = g.enemyReward(returned);
    assert(rewarded.gold <= returned.gold && rewarded.xp <= returned.xp,
      'level-gap reductions remain in force');
    assert.equal(returned.level, cap.level + 1, 'first return gains exactly one displayed level');
    assert.equal(returned.rematchTier, 1);
    assert.equal(state.unlocked, false);
    assert(
      !g.blocked(returned.x, returned.y, g.zoneId, g.actorRadius(returned)),
      'return position fits actual body',
    );
    g.enter(site.region);
    g.hero.gold = 100;
    g.die();
    g.enter(site.zone);
    assert.equal(g.treasuryLostCrowns(site.region), 20);
    const again = g.zone().npcs.find((n) => n.treasuryRecovery);
    Object.assign(g.hero, again);
    assert.equal(g.interact(again), false, 'new living captain guards next losses');
    console.log('PASS', mode, site.region, 'death → captain → collect → save → respawn → new loss');
  }
{
  const g = new C('normal', 'mage', () => 0.73);
  g.enter('archive');
  g.hero.gold = 101;
  g.die();
  assert.equal(g.treasuryLostCrowns('march'), 21);
  assert.equal(
    g.treasuryLostCrowns('vale'),
    0,
    'interior deaths credit the parent region, not refuge',
  );
  g.enter('mine');
  g.hero.gold = 101;
  g.die();
  assert.equal(g.treasuryLostCrowns('highlands'), 21);
  assert.equal(g.treasuryLostCrowns('march'), 21, 'banks remain separate');
  g.enter('vale');
  g.hero.gold = 0.5;
  assert.equal(g.applyDeathPenalty(), 0.5);
  assert.equal(g.treasuryLostCrowns('vale'), 0.5, 'never deposit more than actually removed');
  g.hero.gold = 0;
  g.die();
  assert.equal(g.treasuryLostCrowns('vale'), 0.5);
}
{
  const g = new C('normal', 'mage', () => 0.73, { succession: true });
  g.hero.gold = 100;
  g.die();
  assert.equal(g.hero.gold, 100);
  assert.equal(g.treasuryLostCrowns('vale'), 0, 'Succession preserves its no-crown-loss rule');
}
{
  const g = new C('normal', 'mage', () => 0.73),
    legacy = g.snapshot();
  delete legacy.treasuryRecovery;
  const restored = C.restore(legacy, () => 0.73);
  assert.equal(
    restored.treasuryLostCrowns(),
    0,
    'older losses are not guessed from incomplete unregionalized events',
  );
  for (const value of [
    null,
    [],
    { unknown: { crowns: 5, unlocked: false, respawnAt: 0 } },
    { vale: { crowns: -1, unlocked: false, respawnAt: 0 } },
    { vale: { crowns: '50', unlocked: false, respawnAt: 0 } },
    { vale: { crowns: 0, unlocked: 1, respawnAt: 0 } },
    { vale: { crowns: 0, unlocked: false, respawnAt: -1 } },
  ]) {
    const bad = g.snapshot();
    bad.treasuryRecovery = value;
    assert.throws(() => C.restore(bad), /Treasury|save number/);
  }
}
{
  const g = new C('normal', 'mage', () => 0.73);
  g.hero.gold = 100;
  g.die();
  g.enter('supply-vale');
  const site = g.treasuryRecoverySite(),
    captain = g.treasuryCaptain(g.zone(), site);
  defeat(g, captain);
  const state = g.treasuryRecoveryState();
  // A real missing-garrison return restores defeated native guards as well.
  const guard = g.zone().enemies.find((e) => e.roomGuard && !e.roomCaptain && !e.reinforcement);
  guard.hp = 0;
  guard.deathPaid = true;
  for (const e of g.zone().enemies) e.aggro = false;
  g.s.time = state.respawnAt + 1;
  Object.assign(g.hero, g.safe(100, 100));
  g.syncTreasuryRecovery(g.zone());
  const revived = g.zone().enemies.find((e) => e.id === guard.id);
  assert(revived.hp > 0);
  assert.equal(revived.gold, 0);
  assert.equal(revived.xp, 0);
  // Collection never pays another region or changes supply quest rewards.
  assert.equal(
    g.collectTreasuryRecovery({
      id: 'seized-crowns-crown',
      treasuryRecovery: true,
      region: 'crown',
    }),
    false,
  );
  assert.equal(state.crowns, 20);
}
console.log(
  'PASS regional accounting, repeat-proof payout, captain/garrison lifecycle, eligibility feedback, old/malformed saves and Succession',
);

// The outdoor recovery captain does not own the region's unrelated population.
for (const context of require('./helpers/specialist-night-context.cjs').contexts) {
  const g = require('./helpers/specialist-night-context.cjs').campaign(context, 'mage');
  g.enter('frontier');
  g.updateNight(); // Settle the real night-only population before freezing its IDs.
  g.s.party = [];
  g.s.mercyTime = 0;
  const z = g.zone(),
    site = g.treasuryRecoverySite('frontier');
  const captain = g.treasuryCaptain(z, site);
  const unrelated = z.enemies.filter((e) => e !== captain && e.hp > 0 && !e.neutral);
  const boss = unrelated.find((e) => e.type === 'boss');
  assert(boss && unrelated.length > 40, 'use the actual regional roster');
  const alreadyDead = unrelated.find((e) => e !== boss);
  alreadyDead.hp = 0;
  alreadyDead.deathPaid = true;
  const expectedAlive = unrelated
    .filter((e) => e.hp > 0)
    .map((e) => e.id)
    .sort();
  Object.assign(g.hero, g.safe(captain.x + 40, captain.y), { hp: 1e6, maxHp: 1e6, immune: 1e6 });
  g.hero.cd.fill(60);
  assert(g.damage(captain, 1e8, 'hero', { piercing: true }));
  g.rollHp(captain, 5.1, true);
  const savedAfterKill = g.snapshot();
  const assertPopulation = (game) => {
    const roster = game.zone().enemies;
    assert.deepEqual(
      roster
        .filter((e) => e.hp > 0 && !e.neutral)
        .map((e) => e.id)
        .sort(),
      expectedAlive,
      context + ' preserves every unrelated survivor',
    );
    assert(roster.find((e) => e.id === boss.id).hp > 0, 'regional boss remains available to fight');
    assert(!game.s.normal[boss.family], 'captain kill does not award boss victory');
    assert.equal(roster.find((e) => e.id === alreadyDead.id).hp, 0, 'earlier deaths stay dead');
    assert.equal(game.treasuryCaptain(game.zone(), site).hp, 0);
    assert(game.treasuryRecoveryState('frontier').unlocked);
    assert(game.treasuryRecoveryState('frontier').respawnAt > 0);
  };
  g.tick(0.05);
  assertPopulation(g);
  const restored = C.restore(savedAfterKill, () => 0.9);
  assertPopulation(restored);
  restored.tick(0.05);
  assertPopulation(restored);
}
console.log(
  'PASS four explicit phase contexts preserve the outdoor Frontier roster and boss through captain death, full tick and restore',
);
