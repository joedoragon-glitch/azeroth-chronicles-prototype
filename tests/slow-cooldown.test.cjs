// Diagnostic selection only: re-execute existing Slow and basic timer regression on current main.
'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');

const R = Campaign.rules;
const Persistence = require('../src/prototype/persistence');
const closeBound = (value, expected, label) =>
  assert(Math.abs(value - expected) < 1e-8, label + ': expected ' + expected + ', got ' + value);
for (const mode of ['normal', 'nightmare']) {
  const game = new Campaign(mode, 'mage', () => 0.9);
  game.hero.cd[7] = 40;
  for (let hit = 0; hit < 20; hit++)
    assert(game.applyRogueSlow(game.hero, R.tacticalFoundation.eliteRogueSlowSeconds, { form: 'ringleader' }));
  const expectedDebt = R.cooldownBalance.partyDizzyMaxStacks *
    (R.tacticalFoundation.eliteRogueSlowSeconds + R.cooldownBalance.slowDurationBonusSeconds) *
    R.cooldownBalance.slowDebtFraction;
  closeBound(game.hero.cd[7], 40 + expectedDebt, 'Rogue debt stops at the finite stack ceiling');
  assert.equal(game.hero.dizzyStacks, R.cooldownBalance.partyDizzyMaxStacks);
  const values = new Map(),
    p = Persistence.create({
      Campaign,
      storage: {
        getItem: (k) => values.get(k),
        setItem: (k, v) => values.set(k, v),
      },
    });
  assert(p.save(game, {}));
  const restored = p.load(mode);
  assert(restored, 'A successful debt-bearing save loads in ' + mode);
  assert.equal(restored.hero.cd[7], game.hero.cd[7], 'Do not cap or erase authorized debt');
  for (const value of [60, 60.001, 500, 1e9]) {
    const snapshot = game.snapshot();
    snapshot.hero.cd[7] = value;
    assert.equal(Campaign.restore(snapshot).hero.cd[7], value);
  }
  for (const value of [-1, Infinity, NaN, 1e9 + 1]) {
    const snapshot = game.snapshot();
    snapshot.hero.cd[7] = value;
    assert.throws(() => Campaign.restore(snapshot), /Invalid cooldown/);
  }
}
assert.equal(R.cooldownBalance.slowRecoveryMultiplier, 0.65);
assert.equal(R.cooldownBalance.enemySlowRecoveryMultiplier, 0.85);
const close = (value, expected, label) =>
  assert(Math.abs(value - expected) < 1e-8, label + ': expected ' + expected + ', got ' + value);

{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  const hero = g.hero;
  hero.dizzy = 2;
  close(g.cooldownRecoveryElapsed(hero, 1), 0.65, 'full second under Dizzy');
  hero.dizzy = 0.25;
  close(g.cooldownRecoveryElapsed(hero, 1), 0.9125, 'partial second at expiry');
  hero.dizzy = 0;
  close(g.cooldownRecoveryElapsed(hero, 1), 1, 'normal recovery after expiry');
  hero.dizzy = 3;
  close(
    g.cooldownRecoveryElapsed(hero, 0.1) * 10,
    g.cooldownRecoveryElapsed(hero, 1),
    'fractional cooldown recovery is frame-rate stable',
  );
  hero.dizzy = 0;
  hero.immune = 3;
  assert.equal(g.applyDizzy(hero, 4), false, 'immunity prevents Dizzy and cooldown penalty');
  close(g.cooldownRecoveryElapsed(hero, 1), 1, 'immunity keeps normal cooldown recovery');
}
for (const cls of ['paladin', 'mage', 'ranger']) {
  const g = new Campaign('normal', cls, () => 0.9);
  g.zone().enemies = [];
  g.s.party = [];
  g.hero.cd = Array(8).fill(3);
  g.hero.dizzy = 0.05;
  g.updateParty = () => {};
  g.updateEnemies = () => {};
  g.tick(0.1);
  close(g.hero.cd[0], 3 - 0.0825, cls + ' active cooldown only pays for Dizzy overlap');
  close(g.hero.cd[7], 3 - 0.0825, cls + ' all skills share cooldown Dizzy');
  close(g.hero.dizzy, 0, cls + ' Dizzy duration still expires normally');
  g.tick(0.1);
  close(g.hero.cd[0], 3 - 0.1825, cls + ' ordinary recovery resumes immediately');
}
{
  const g = new Campaign('normal', 'ranger', () => 0.9);
  g.zone().enemies = [];
  const ally = g.unit('soldier', g.hero.x, g.hero.y);
  Object.assign(ally, {
    active: true,
    dizzy: 3,
    cd: 4,
    skill1Cd: 5,
    skill2Cd: 6,
    skillGlobalCd: 2,
    healCd: 10,
    manaCd: 10,
    survivalCd: 10,
  });
  g.s.party = [ally];
  g.updateEnemies = () => {};
  g.updateProjectiles = () => {};
  g.tick(0.1);
  for (const [key, start] of [
    ['cd', 4],
    ['skill1Cd', 5],
    ['skill2Cd', 6],
    ['skillGlobalCd', 2],
    ['healCd', 10],
    ['manaCd', 10],
    ['survivalCd', 10],
  ]) {
    close(ally[key], start - 0.065, 'slowed companion ' + key);
  }
}
{
  const g = new Campaign('normal', 'mage', () => 0.9);
  const e = g.makeEnemy(
    { species: 'goblin', name: 'Dizzy test foe', level: 1, hp: 1000, damage: 0, gold: 0, xp: 0 },
    { x: 2100, y: 2100 },
  );
  g.zone().enemies = [e];
  Object.assign(e, { dizzy: 3, cd: 5, specialCd: 6, summonCd: 7, healCd: 8 });
  g._tacticalRogueNext = new Map([[e.id, g.s.time + 10]]);
  const before = g._tacticalRogueNext.get(e.id);
  g.s.time += 0.1;
  g.updateEnemies(0.1);
  for (const [key, start] of [
    ['cd', 5],
    ['specialCd', 6],
    ['summonCd', 7],
    ['healCd', 8],
  ]) {
    close(e[key], start - (key === 'summonCd' ? 0.1 : 0.085), 'slowed monster ' + key);
  }
  close(g._tacticalRogueNext.get(e.id), before + 0.015, 'pending monster rogue cadence slows');
  // Old logic skipped Dizzy whenever a deadline crossed this particular tick.
  // A nearly-ready ability must remain unavailable if Dizzy still owes time.
  e.dizzy = 3;
  g._tacticalRogueNext.set(e.id, g.s.time + 0.09);
  e.royalPrerogativeReadyAt = g.s.time + 0.09;
  g.s.time += 0.1;
  g.updateEnemies(0.1);
  assert(g._tacticalRogueNext.get(e.id) > g.s.time, 'Rogue readiness does not skip a slow frame');
  assert(e.royalPrerogativeReadyAt > g.s.time, 'Royal interception does not skip a slow frame');
  const future = g._tacticalRogueNext.get(e.id);
  e.dizzy = 0;
  g.s.time += 0.1;
  g.updateEnemies(0.1);
  close(g._tacticalRogueNext.get(e.id), future, 'finished Dizzy adds no further rogue debt');
}
{
  const g = new Campaign('normal', 'mage', () => 0.9);
  g.hero.slow = 2.5;
  g.hero.cd[1] = 4;
  const restored = Campaign.restore(g.snapshot(), () => 0.9);
  close(restored.hero.slow, 2.5, 'legacy slow duration survives save/load');
  close(restored.hero.cd[1], 4, 'no new save field is required for cooldown Dizzy');
}
{
  const g = new Campaign('normal', 'mage', () => 0.9);
  const foe = g.makeEnemy(
    { species: 'goblin', name: 'New-cast target', level: 1, hp: 100000, damage: 0, gold: 0, xp: 0 },
    { x: 570, y: 1200 },
  );
  g.zone().enemies = [foe];
  g.zone().props = [];
  g.line = () => true;
  Object.assign(g.hero, { x: 500, y: 1200, dizzy: 2, immune: 0 });
  g.hero.cd = Array(8).fill(0);
  assert(g.cast(1, foe.id), 'new skill can be cast while already slowed');
  const freshlyStarted = g.hero.cd[0];
  assert(freshlyStarted > 0, 'freshly cast ability begins its normal cooldown');
  g.updateEnemies = () => {};
  g.updateParty = () => {};
  g.tick(0.1);
  close(g.hero.cd[0], freshlyStarted - 0.065, 'newly cast ability also recovers slowly');
}
console.log(
  'PASS Dizzy reduces remaining skill recovery on heroes, companions, enemy and rogue cooldowns; immunity, expiry and save contract',
);

// Combined #306/#307 cooldowns use the same pre-expiry Dizzy sample exactly once.
{
  const g = new Campaign('normal', 'mage', () => 0.9);
  const e = g.makeEnemy(
    {
      species: 'goblin',
      name: 'Combined cooldown probe',
      level: 1,
      hp: 1000,
      damage: 0,
      xp: 0,
      gold: 0,
    },
    { x: 2100, y: 2100 },
  );
  g.zone().enemies = [e];
  Object.assign(e, { dizzy: 0.05, cd: 100, specialCd: 100, supportHealCd: 10 });
  const readyKeys = [
    'royalPrerogativeReadyAt',
    'passiveRepairReadyAt',
    'passiveVeteranReadyAt',
    'ledgerNextAt',
    'ashNextAt',
  ];
  for (const key of readyKeys) e[key] = g.s.time + 0.095;
  g._tacticalRogueNext = new Map([[e.id, g.s.time + 0.095]]);
  g.s.time += 0.1;
  g.updateEnemies(0.1);
  close(e.supportHealCd, 10 - 0.0925, 'support healing uses partial Dizzy overlap once');
  for (const key of readyKeys)
    close(e[key], g.s.time + 0.0025, key + ' keeps its final-frame debt');
  close(
    g._tacticalRogueNext.get(e.id),
    g.s.time + 0.0025,
    'Rogue partial expiry is not consumed twice',
  );
  assert.equal(e.dizzy, 0);
}
{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  let now = 0;
  g.setPartyChargeClock(() => now);
  g.hero.dizzy = 5;
  assert(g.beginPartyCharge(g.hero, 2));
  now = 0.65;
  assert.equal(g.partyChargeProgress(g.hero), 1, 'Dizzy never extends fixed preparation');
  assert(
    !g.recordPartyChargeDamage(g.hero, 100),
    'post-deadline damage is distinct from cooldown Dizzy',
  );
}
console.log(
  'Deferred combined cases: support healing, new passive cooldowns, partial expiry and fixed preparation',
);

{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  let now = 0;
  g.setPartyChargeClock(() => now);
  Object.assign(g.hero, { x: 500, y: 1200 });
  g.hero.skills[1] = 1;
  g.s.companionCombatTraining = 2;
  g.line = () => true;
  const u = g.unit('soldier', 520, 1200);
  u.dizzy = 3;
  g.s.party = [u];
  const foe = g.makeEnemy(
    {
      species: 'goblin',
      name: 'Fresh charged target',
      level: 1,
      hp: 10000,
      damage: 0,
      gold: 0,
      xp: 0,
    },
    { x: 585, y: 1200 },
  );
  g.zone().enemies = [foe];
  // Fresh Vale foes await a hero-initiated opening; that is unrelated to Dizzy.
  g.admitOpeningHeroAttack(foe);
  g.engage(foe);
  assert(g.companionUseSecondSkill(u, foe), 'already slowed companion begins its real preparation');
  now = 0.65;
  g.resolveCompanionCharges();
  close(
    u.skill2Cd,
    Campaign.rules.companionSkills.second.cooldown,
    'release starts the normal full cooldown',
  );
  g.updateParty(0.1);
  close(
    u.skill2Cd,
    Campaign.rules.companionSkills.second.cooldown - 0.065,
    'new charged cooldown is impaired even though Dizzy preceded activation',
  );
}

// Stacking is one scalar per target, with impact-time debt and no per-stack timers.
{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  g.zone().enemies = [];
  g.s.party = [];
  const h = g.hero;
  h.cd = Array(8).fill(10);
  h.cd[7] = 0;
  const bonus = R.cooldownBalance.slowDurationBonusSeconds;
  close(bonus, 0.25, 'all Dizzy applications gain one quarter second');
  assert(g.applyDizzy(h, 2));
  close(h.dizzy, 2.25, 'ordinary Dizzy receives duration bonus');
  assert.equal(h.dizzyStacks, 1);
  close(h.cd[0], 10 + 2.25 * 0.35, 'first hit adds lasting ally cooldown debt');
  close(h.cd[7], 0, 'Dizzy does not restart a ready skill');
  assert(g.applyDizzy(h, 2));
  assert.equal(h.dizzyStacks, 2, 'repeat hit strengthens Dizzy');
  close(h.cd[0], 10 + 2 * 2.25 * 0.35, 'each successful hit adds debt once');
  close(g.cooldownRecoveryElapsed(h, 1), 0.65 / 1.35, 'second stack has diminishing recovery');
  const restored = Campaign.restore(g.snapshot(), () => 0.9);
  assert.equal(restored.hero.dizzyStacks, 2, 'save/load retains shared stack strength');
  close(restored.hero.cd[0], h.cd[0], 'save/load retains accumulated cooldown debt');
  g.updateEnemies = () => {};
  g.updateParty = () => {};
  h.dizzy = 0.05;
  g.tick(0.1);
  assert.equal(h.dizzy, 0, 'Dizzy expiry remains real-time');
  assert.equal(h.dizzyStacks, undefined, 'expiry clears stack strength');
  assert(h.cd[0] > 10, 'previously earned debt remains after Dizzy expires');
  assert(g.applyDizzy(h, 2));
  assert.equal(h.dizzyStacks, 1, 'a fresh Dizzy starts a fresh stack window');
}
{
  const g = new Campaign('normal', 'ranger', () => 0.9);
  const u = g.unit('soldier', g.hero.x, g.hero.y);
  g.s.party = [u];
  Object.assign(u, { cd: 0, skill1Cd: 4, skill2Cd: 8, healCd: 6, survivalCd: 5 });
  assert(g.applyDizzy(u, 2));
  close(u.skill1Cd, 4 + 2.25 * 0.35, 'companion first skill pays cooldown debt');
  close(u.skill2Cd, 8 + 2.25 * 0.35, 'companion charged skill pays cooldown debt');
  close(u.healCd, 6 + 2.25 * 0.35, 'companion healing pays cooldown debt');
  close(u.survivalCd, 5 + 2.25 * 0.35, 'companion survival pays cooldown debt');
  close(u.cd, 0, 'a ready companion attack remains ready');
  assert(g.applyRogueSlow(u, 2, { form: 'ringleader' }));
  close(u.rogueSlow, 2.25, 'Rogue movement Dizzy gets the same duration bonus');
  assert.equal(u.dizzyStacks, 2, 'Rogue hits share the same Dizzy stack counter');
  close(g.cooldownRecoveryElapsed(u, 1), 0.65 / 1.35, 'companion stack recovery');
}
{
  const g = new Campaign('normal', 'mage', () => 0.9);
  const e = g.makeEnemy(
    {
      species: 'goblin',
      name: 'Stacking cooldown foe',
      level: 1,
      hp: 1000,
      damage: 0,
      gold: 0,
      xp: 0,
    },
    { x: 2100, y: 2100 },
  );
  g.zone().enemies = [e];
  Object.assign(e, { cd: 10, specialCd: 9, supportHealCd: 6 });
  e.royalPrerogativeReadyAt = g.s.time + 7;
  g._tacticalRogueNext = new Map([[e.id, g.s.time + 4]]);
  assert(g.applyDizzy(e, 2.7));
  assert(g.applyDizzy(e, 2.7));
  close(e.dizzy, 2.95, 'strong Rogue source receives quarter-second bonus');
  assert.equal(e.dizzyStacks, 2);
  const debt = 2 * 2.95 * 0.15;
  close(e.cd, 10 + debt, 'enemy basic pays accumulated cooldown debt');
  close(e.specialCd, 9 + debt, 'enemy special pays accumulated cooldown debt');
  close(e.supportHealCd, 6 + debt, 'enemy healer cooldown pays accumulated debt');
  close(e.royalPrerogativeReadyAt, g.s.time + 7 + debt, 'enemy passive deadline pays debt');
  close(
    g._tacticalRogueNext.get(e.id),
    g.s.time + 4 + debt,
    'enemy Rogue readiness deadline pays debt',
  );
  close(
    g.cooldownRecoveryElapsed(e, 1, true),
    0.85 / 1.15,
    'second enemy stack suppresses recovery',
  );
  const before = e.cd;
  e.immune = 1;
  assert.equal(g.applyDizzy(e, 2.7), false, 'immune targets cannot gain more stacks');
  assert.equal(e.dizzyStacks, 2);
  close(e.cd, before, 'immune targets receive no extra debt');
}
{
  const g = new Campaign('normal', 'ranger', () => 0.9);
  const h = g.hero;
  h.cd.fill(0);
  for (let i = 0; i < 100; i++) assert(g.applyDizzy(h, 1));
  assert.equal(h.dizzyStacks, R.cooldownBalance.partyDizzyMaxStacks, 'even 100 overlapping Slows cap stack strength');
  assert(Number.isFinite(h.dizzyStacks), 'stack storage remains a scalar');
  close(
    g.cooldownRecoveryElapsed(h, 1),
    R.cooldownBalance.slowRecoveryMultiplier /
      (1 + (R.cooldownBalance.partyDizzyMaxStacks - 1) * R.cooldownBalance.slowStackPenalty),
    'perpetual Dizzy cannot suppress recovery past the stack ceiling',
  );
  assert.equal(
    h.cd.filter((c) => c > 0).length,
    0,
    'even extensive stacking never starts completed cooldowns',
  );
}
{
  const signatures = R.tacticalFoundation.rogueRingleaderSignatures;
  for (const role of ['melee', 'ranged'])
    for (const signature of Object.values(signatures[role]))
      if (signature.slowSeconds)
        close(
          signature.slowSeconds + R.cooldownBalance.slowDurationBonusSeconds,
          2.95,
          role + ' elite signature matches stronger Rogue Dizzy',
        );
  close(
    R.tacticalFoundation.eliteRogueSlowSeconds + R.cooldownBalance.slowDurationBonusSeconds,
    2.95,
    'elite Rogue basics share signature Dizzy duration',
  );
}
// Sustained overlapping Rogue hits cannot continue increasing cooldown debt.
// Both a regular ally and a boss pet share the protection; further strikes
// still refresh the timed Dizzy without becoming permanent skill lockouts.
{
  const g = new Campaign('normal', 'mage', () => 0.9);
  const ally = g.unit('soldier', g.hero.x, g.hero.y);
  const pet = g.unit('pet', g.hero.x, g.hero.y, 'thorn');
  g.s.party = [ally, pet];
  for (const unit of [g.hero, ally, pet]) {
    if (unit === g.hero) unit.cd[0] = 10;
    else unit.skill1Cd = 10;
    for (let i = 0; i < 80; i++) assert(g.applyRogueSlow(unit, 2.7, { form: 'ringleader' }));
    const actual = unit === g.hero ? unit.cd[0] : unit.skill1Cd;
    close(actual, 10 + R.cooldownBalance.partyDizzyMaxStacks * 2.95 * 0.35,
      unit === g.hero ? 'hero capped' : unit.type + ' capped');
    assert.equal(unit.dizzyStacks, R.cooldownBalance.partyDizzyMaxStacks);
    assert.equal(unit.rogueSlow, 2.95);
    assert.equal(g.slowMovementFactor(unit), R.tacticalFoundation.rogueSlowMovementFactor);
    const before = actual;
    assert(g.applyRogueSlow(unit, 2.7, { form: 'ringleader' }));
    close(unit === g.hero ? unit.cd[0] : unit.skill1Cd, before,
      'extra impacts refresh Dizzy without extending a cooldown');
    if (unit !== g.hero) {
      const latest = g.partyDiagnosticsReport().slowApplications.at(-1);
      assert.equal(latest.targetId, unit.id);
      assert.equal(latest.cooldownDebtSeconds, 0,
        'At the ceiling, the report must not invent cooldown debt');
    }
  }
  // Older saved snapshots may contain uncapped stacks. Clamp their effective
  // recovery and the next real hit, without altering unrelated saved timers.
  const old = g.hero;
  old.dizzy = 2;
  old.dizzyStacks = 100;
  close(g.cooldownRecoveryElapsed(old, 1),
    R.cooldownBalance.slowRecoveryMultiplier /
      (1 + (R.cooldownBalance.partyDizzyMaxStacks - 1) * R.cooldownBalance.slowStackPenalty),
    'legacy inflated stacks are bounded at consumption');
  assert(g.applyRogueSlow(old, 2.7, { form: 'ringleader' }));
  assert.equal(old.dizzyStacks, R.cooldownBalance.partyDizzyMaxStacks);
  // Repeated enemy applications stop adding debt at six.
  const enemy = g.makeEnemy(
    { species: 'goblin', name: 'Offense control', level: 1, hp: 500, damage: 0 },
    { x: 950, y: 700 },
  );
  enemy.cd = 10;
  for (let i = 0; i < 8; i++) assert(g.applyDizzy(enemy, 2));
  assert.equal(enemy.dizzyStacks, 6, 'enemy Dizzy stacking stops at six');
  close(enemy.cd, 10 + 6 * 2.25 * R.cooldownBalance.enemySlowDebtFraction,
    'enemy cooldown debt still responds to every successful hit');
}
console.log('PASS capped party Dizzy, six-stack enemy Dizzy, legacy readiness, expiry and elite durations');

// Approved split. The same actor may have both conditions. Zero damage
// remains a landed hit so follow-up control can still reach the target.
{
  const g = new Campaign('normal', 'mage', () => 0.9);
  const h = g.hero;
  Object.assign(h, { x: 500, y: 1200, immune: 0 });
  const e = g.makeEnemy(
    { species: 'goblin', name: 'Control target', level: 1, hp: 1000, damage: 10, gold: 0, xp: 0 },
    { x: 550, y: 1200 },
  );
  g.zone().enemies = [e];
  g.line = () => true;
  g.s.mercyTime = 0;
  h.cd[0] = 5;
  for (let i = 0; i < 12; i++) {
    assert(g.applyHostileControl(h, 2, e));
    assert(g.applySlow(e, 2));
  }
  assert.equal(h.slowStacks, 12);
  assert.equal(e.slowStacks, 12);
  assert.equal(h.cd[0], 5);
  assert.equal(g.cooldownRecoveryElapsed(h, 1), 1);
  const before = g.targetHp(e), health = g.targetHp(h);
  assert(g.damage(e, 20));
  assert(g.hitParty(h, 20, 0, e.id, true));
  assert.equal(g.targetHp(e), before);
  assert.equal(g.targetHp(h), health);
  const crit = { criticalExecution: { critical: true } };
  assert(g.damage(e, 20, 'hero', crit));
  assert(g.hitParty(h, 20, 0, e.id, true, crit));
  close(g.targetHp(e), before - (20 - 7 * 0.35), 'critical bypasses Slow and retains Goblin armor');
  close(g.targetHp(h), health - 20, 'critical monster damage');
  for (const source of [{ type: 'boss' }, { captain: true }, { roomCaptain: true }, { form: 'ringleader' }])
    assert(g.applyHostileControl(h, 1, source));
  assert.equal(h.dizzyStacks, 4);
  assert.equal(h.slowStacks, 12);
  assert(h.cd[0] > 5);
  g.tickControl(h, 1.5);
  assert.equal(h.dizzyStacks, undefined);
  assert.equal(h.slowStacks, 12);
  assert(h.cd[0] > 5, 'earned delay survives expiry');
  e.summonCd = 3;
  e.cd = 1;
  e.type = 'boss';
  e.family = 'thorn';
  for (let i = 0; i < 9; i++) g.applyDizzy(e, 2);
  assert.equal(e.summonCd, 3);
  assert.equal(e.dizzyStacks, 6);
  close(e.cd, 1 + 6 * 2.25 * 0.15, 'refresh does not increase debt');
  assert(!g.ordinaryReady(e, 'cd'));
  e.cd = g.controlTick(e, 'cd', e.cd, g.cooldownRecoveryElapsed(e, 1, true), 1);
  assert(e.cd > 0 && g.ordinaryReady(e, 'cd'));
  e.summonCd = 0;
  assert(g.startAttack(e, h, null, false, true));
  assert.equal(e.telegraph.kind, 'summon');
}
console.log('PASS independent Slow and Dizzy, legal zero damage, critical bypass and summon timing');
