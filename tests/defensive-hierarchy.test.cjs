'use strict';
// Native campaign fixtures. Injected combinations exercise resolver order,
// without claiming class access or earned availability.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
Campaign.enableRoguePlaytest();
const near = (a, b) => assert(Math.abs(a - b) < 1e-7, a + ' != ' + b);
function scene(cls) {
  const g = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  g.s.time = 100;
  const h = g.hero, u = g.unit('soldier', 510, 1200);
  g.s.party = [u];
  Object.assign(h, { x: 500, y: 1200, hp: 1000, maxHp: 1000, order: null });
  Object.assign(u, { x: 510, y: 1200, hp: 1000, maxHp: 1000 });
  const e = g.makeEnemy({ species: 'goblin', name: 'Witness', level: 1,
    hp: 10000, damage: 0, xp: 0, gold: 0 }, { x: 560, y: 1200 });
  Object.assign(g.zone(), { props: [], npcs: [], buildings: [], enemies: [e] });
  assert(!g.inMillhavenSanctuary() && !g.inMillhavenSanctuary(u) && !g.inMillhavenSanctuary(e), 'combat fixture outside Millhaven sanctuary');
  g.engage(e);
  return { g, h, u, e };
}
function loss(g, unit, amount = 100, impact = false) {
  const before = g.targetHp(unit);
  assert(g.hitParty(unit, amount, 0, null, true, null, impact));
  return before - g.targetHp(unit);
}
for (const cls of Object.keys(Campaign.classes)) {
  const { g, h, u, e } = scene(cls);
  for (const unit of [h, u]) {
    g.applyWard(unit, 'first', 0.2, 104);
    g.applyWard(unit, 'second', 0.3, 108);
    near(loss(g, unit), 56);
    g.applyWard(unit, 'first', 0.2, 105);
    assert.equal(g.activeWard(unit).until, 105, 'refresh retains order');
    near(loss(g, unit), 56);
    near(loss(g, unit, 12, true), 12);
  }
  if (cls === 'paladin') {
    h.shieldStance = 8;
    h.shieldRank = 1;
    near(loss(g, h), 19.6);
    const hp = g.targetHp(h);
    g.hitParty(h, 1);
    near(hp - g.targetHp(h), 3 * 0.8 * 0.7 * 0.35);
    h.shieldStance = 0;
  }
  // No native enemy ward grant. Probe the shared branch with a synthetic layer.
  const before = g.targetHp(e);
  g.applyWard(e, 'fixture', 0.2, 105);
  assert(g.damage(e, 10));
  near(before - g.targetHp(e), g.enemyDamageAfterArmor(e, 10) * 0.8);
  g.s.time = 105;
  near(loss(g, u), 70);
  g.applyWard(u, 'first', 0.1, 110);
  assert.equal(g.activeWard(u).until, 108, 'expired source returns at the end');
  g.s.time = 108;
  near(loss(g, u), 90);
  g.s.time = 110;
  assert.equal(g.activeWard(u), null);
  near(loss(g, u), 100);
}
{
  const { g, h, e } = scene('paladin');
  const pet = g.unit('pet', 520, 1200, 'mine');
  g.s.party = [pet];
  g.petSkillContact(pet, e, 1);
  g.s.time = 103;
  h.skills[7] = 1;
  assert(g.cast(8, e.id));
  near(loss(g, pet, 10), 6);
  g.s.time = 104;
  near(loss(g, pet, 10), 8);
  assert.equal(g.activeWard(pet, 'pet:1'), null);
  assert(g.activeWard(pet, 'sanctuary'));
}
{
  const { g, h, u, e } = scene('rogue');
  h.skills[4] = 8;
  g.applyWard(u, 'first', 0.2, 110);
  for (let i = 0; i < 2; i++) {
    h.chargedCd[4] = 0; // force overlap, independent of progression
    assert(g.cast(5, e.id, true));
  }
  g.applyWard(u, 'second', 0.3, 110);
  near(loss(g, u), 33.6);
  near(g.rogueStationProtection(u).resistance, 1);
  near(g.defendedDamage(e, 10, false), 10); // no friendly music on enemies
  h.x += 500;
  near(loss(g, u), 56);
  h.x -= 500;
  near(loss(g, u), 33.6);
  g.die();
  assert(!g.activeWard(u));
  assert.equal(g.rogueMusicFields().length, 0);
}
{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  g.applyWard(g.hero, 'sanctuary', 0.2, g.s.time + 4);
  g.applyWard(g.s.party[0], 'powerStrike', 0.2, g.s.time + 2);
  const save = g.snapshot();
  assert(!JSON.stringify(save).includes('wardUntil'));
  assert(g.activeWard(g.hero), 'saving must not consume live protection');
  save.hero.wardUntil = save.time + 99;
  save.hero.wardReduction = 0.9;
  const r = Campaign.restore(save);
  assert(!r.activeWard(r.hero) && !r.activeWard(r.s.party[0]));
  assert(!r.hero.wardUntil && !r.hero.wardReduction);
  g.enter('march');
  assert(!g.activeWard(g.hero) && !g.activeWard(g.s.party[0]));
}
console.log('PASS ordered defenses, source expiry, pet contact, mobile overlap, impact and v4 cleanup');
const Reference = require('../src/prototype/skill-reference.js');
for (const cls of Object.keys(Campaign.classes)) {
  const { g, h, e } = scene(cls);
  for (let rank = 1; rank <= 8; rank++) {
    near(g.heroConcussionSeconds(rank), 1.5 + 0.2 * (rank - 1));
    if (cls !== 'ranger') continue;
    h.skills[5] = rank;
    const guide = Reference.describe(g, 6);
    for (const charged of [false, true]) {
      h.cd[5] = h.chargedCd[5] = 0;
      g.s.projectiles = [];
      assert(g.cast(6, e.id, charged));
      const pushes = g.s.projectiles.filter(p => p.push);
      assert.equal(pushes.length, 1);
      const expected = (charged ? 150 : 110) + 10 * (rank - 1);
      near(pushes[0].push, expected);
      assert.equal(pushes[0].concussionRank, rank);
      const metrics = charged ? guide.charge.metrics : guide.tap.metrics;
      near(metrics.find(m => m.key === 'push').value, expected);
      near(metrics.find(m => m.key === 'concussion').value, g.heroConcussionSeconds(rank));
    }
  }
}
console.log('PASS every paid Concussion rank and both Ranger displacement forms against the Journal');

/* Owner-approved Paladin party protection: actual native casts and contact paths. */
for (const rank of [1, 4, 8]) {
  for (const charged of [false, true]) {
    const { g, h, u, e } = scene('paladin');
    h.skills[7] = rank;
    h.hp = u.hp = 400;
    u.slow = 4; u.rogueSlow = 2; u.slowStacks = 2; u.healCd = 9;
    const remote = g.unit('soldier', 1500, 1500);
    remote.hp = remote.maxHp / 2;
    const remoteHp = remote.hp;
    g.s.party.push(remote);
    assert(g.applyConcussion(u, 3));
    const steps = rank - 1;
    const cfg = Campaign.rules.classUltimates.paladin[charged ? 'charged' : 'normal'];
    const res = charged ? 0.30 + 0.04 * steps : 0.20 + 0.03 * steps;
    const dur = charged ? 7 + 0.75 * steps : 5 + 0.5 * steps;
    assert(g.cast(8, e.id, charged));
    g.advanceOathHeals(h, charged ? 5 : 3);
    g.advanceOathHeals(u, charged ? 5 : 3);
    near(h.hp, 400 + 1000 * (charged ? 0.20 + 0.015 * steps : 0.15 + 0.01 * steps));
    near(u.hp, 400 + 1000 * (charged ? 0.12 + 0.015 * steps : 0.08 + 0.01 * steps));
    near(remote.hp, remoteHp);
    assert(!g.activeWard(remote));
    near(g.activeWard(u).until, 100 + dur);
    near(g.ordinaryStatusResidual(u), 1 - res);
    near(u.slow, charged ? 4 * (1 - res) : 4);
    near(u.rogueSlow, charged ? 2 * (1 - res) : 2);
    near(u.healCd, 9);
    near(g._concussions.get(u).until, 100 + (charged ? 3 * (1 - res) : 3));
    near(g._concussions.get(u).graceUntil, g._concussions.get(u).until + 1.5);
    const diag = {};
    u.slow = 0; delete u.slowStacks;
    assert(g.applySlow(u, 2, diag));
    near(diag.appliedDuration, (2 + Campaign.rules.cooldownBalance.slowDurationBonusSeconds) * (1 - res));
    near(u.healCd, 9 + diag.appliedDebt);
    near(loss(g, u, 100), 100 * (1 - cfg.wardReduction - cfg.wardReductionStep * steps));
    h.shieldStance = 8; h.shieldRank = rank;
    near(g.ordinaryStatusResidual(h), (1 - res) * (1 - (0.35 + 0.05 * steps)));
    const oldX = u.x;
    g.clearConcussion(u);
    assert(g.ordinaryKnockback(e, u, 50, false, { damage: 0, seconds: 2 }));
    near(Math.abs(u.x - oldX), 50 * (1 - res));
    near(g._concussions.get(u).until, 100 + 2 * (1 - res));
    g.s.time = 100 + dur;
    near(g.ordinaryStatusResidual(u), 1);
    assert(!g.activeWard(u));
  }
}
{
  const { g, h, u, e } = scene('paladin');
  h.skills[7] = 8;
  g.heroCooldownReduction = () => 0.2; // arithmetic fixture, not earned training
  assert(g.cast(8, e.id, true));
  near(h.cd[7], 0); near(h.chargedCd[7], 16);
  // Advance exactly the ordinary recovery; use native casts, no independent ward injection.
  g.s.time += 11.2; h.cd[7] = 0; h.chargedCd[7] -= 11.2;
  assert(g.cast(8, e.id, false));
  near(g.ordinaryStatusResidual(u), 0.42 * 0.59);
  near(loss(g, u), 100 * 0.56 * 0.695);
  g.s.time = 112.25;
  near(g.ordinaryStatusResidual(u), 0.59);
}
for (const rank of [1, 8]) {
  const { g, h, e } = scene('paladin');
  h.skills[3] = rank;
  g.rollSkillBlock = () => 0.999;
  assert(g.cast(4, e.id, false));
  near(h.cd[3], 6);
  assert(g.skillReady(4, true));
  for (let i = 0; i < 20; i++) g.updateProjectiles(0.05);
  near(e.tauntUntil, 100 + 4 + 0.5 * (rank - 1));
  assert(g.cast(4, e.id, true));
  near(h.cd[3], 6); near(h.chargedCd[3], 10);
  near(e.tauntUntil, 100 + 6 + (rank - 1));
}
// Observe actual free enemy decisions, retaining the real attack resolver.
{
  const { g, h, u, e } = scene('paladin');
  h.skills[3] = 8;
  // Clear Greenwood settlement's native safety radius.
  h.x = 1000; h.y = 1000;
  e.x = 1030; e.y = 1000; e.home = { x: e.x, y: e.y };
  u.x = 1035; u.y = 1000;
  g.rollSkillBlock = () => 0.999;
  const attacks = [], native = g.enemyStartBasic.bind(g);
  g.enemyStartBasic = (foe, target, ranged) => {
    attacks.push([foe.id, target === h ? 'hero' : target.id]);
    return native(foe, target, ranged);
  };
  const attack = () => { attacks.length = 0; e.cd = 0; g.updateEnemies(0.05); };
  attack();
  assert.deepEqual(attacks, [[e.id, u.id]], 'nearby companion initially targeted');
  assert(g.cast(4, e.id, false));
  for (let i = 0; i < 20; i++) g.updateProjectiles(0.05);
  assert(e.tauntUntil > g.s.time);
  assert(g.damage(e, 5, u.id), 'companion damages the taunted foe');
  attack();
  assert.deepEqual(attacks, [[e.id, 'hero']], 'active taunt overrides recent attacker');
  // A native special can preempt a basic after time advances. Observe its
  // actual target-decision input too, while letting it resolve normally.
  const decisions = [], nativeTactics = g.tacticalAutoRogue.bind(g);
  g.tacticalAutoRogue = (foe, target) => {
    decisions.push([foe.id, target === h ? 'hero' : target.id]);
    return nativeTactics(foe, target);
  };
  g.s.time = e.tauntUntil;
  attack();
  assert.deepEqual(decisions, [[e.id, u.id]], 'native target selection resumes');
  if (attacks.length) assert.deepEqual(attacks, [[e.id, u.id]]);
}
console.log('PASS Paladin approved healing, ward prevention, cleanse, overlap, Judgment clocks and native melee targeting');

/* Native group redirection from distinct allies, preserving committed aims. */
{
  const { g, h, u, e } = scene('paladin');
  h.x = 1000; h.y = 1000; h.skills[3] = 8;
  e.x = 1030; e.y = 1000; e.home = { x: e.x, y: e.y };
  u.x = 1035; u.y = 1000;
  const v = g.unit('soldier', 1040, 1055);
  const f = g.makeEnemy({ species: 'goblin', name: 'Second witness', level: 1,
    hp: 10000, damage: 0, xp: 0, gold: 0 }, { x: 1040, y: 1050 });
  g.s.party.push(v); g.zone().enemies.push(f); g.engage(f);
  g.rollSkillBlock = () => 0.999;
  const attacks = [], native = g.enemyStartBasic.bind(g);
  g.enemyStartBasic = (foe, target, ranged) => {
    attacks.push([foe.id, target === h ? 'hero' : target.id]);
    return native(foe, target, ranged);
  };
  const attack = () => { attacks.length = 0; e.cd = f.cd = 0; g.updateEnemies(0.05); };
  attack();
  assert.deepEqual(attacks, [[e.id, u.id], [f.id, v.id]]);
  assert(g.cast(4, e.id, true));
  near(e.tauntUntil, 113); near(f.tauntUntil, 113);
  assert(g.damage(e, 5, u.id)); assert(g.damage(f, 5, v.id));
  attack();
  assert.deepEqual(attacks, [[e.id, 'hero'], [f.id, 'hero']]);
}
{
  const { g, h, u } = scene('paladin');
  h.x = 1000; h.y = 1000; h.skills[3] = 8;
  u.x = 1040; u.y = 1000;
  const e = g.makeEnemy({ species: 'archer', name: 'Ranged witness', level: 1,
    hp: 10000, damage: 0, xp: 0, gold: 0 }, { x: 1240, y: 1000 });
  g.zone().enemies = [e]; g.engage(e);
  g.rollSkillBlock = () => 0.999;
  const attacks = [], native = g.enemyStartBasic.bind(g);
  g.enemyStartBasic = (foe, target, ranged) => {
    attacks.push([foe.id, target === h ? 'hero' : target.id, ranged]);
    return native(foe, target, ranged);
  };
  e.cd = 0; g.updateEnemies(0.05);
  assert.deepEqual(attacks, [[e.id, u.id, true]], 'ranged companion aim');
  const committed = g.s.projectiles.find(p => p.sourceId === e.id);
  assert(committed && !e.rangedAim);
  const vector = [committed.dx, committed.dy];
  assert(g.cast(4, e.id, true));
  near(e.tauntUntil, 113);
  g.updateEnemies(0.05);
  assert.deepEqual([committed.dx, committed.dy], vector, 'taunt leaves the flying shot alone');
  assert(g.s.projectiles.some(p => p.sourceId === e.id), 'native projectile launches');
  e.cd = 0; g.updateEnemies(0.05);
  assert.deepEqual(attacks.at(-1), [e.id, 'hero', true], 'next ranged attack redirected');
}
console.log('PASS native Grand Judgment group and committed ranged attack redirection');

{
  const { g, h, u, e } = scene('paladin');
  h.x = 1000; h.y = 1000; h.skills[3] = 8;
  e.x = 1030; e.y = 1000; e.home = { x: e.x, y: e.y };
  u.x = 1035; u.y = 1000;
  const v = g.unit('soldier', 1090, 1000);
  g.s.party.push(v);
  g.rollSkillBlock = () => 0.999;
  assert(g.cast(4, e.id, true)); near(e.tauntUntil, 113);
  // Still within the 620-unit provocation range, but outside native home leash.
  h.x = 1600;
  assert(!g.tacticalRogueLeashAllows(e, h, 500));
  assert(g.damage(e, 5, v.id));
  const attacks = [], native = g.enemyStartBasic.bind(g);
  g.enemyStartBasic = (foe, target, ranged) => {
    attacks.push([foe.id, target === h ? 'hero' : target.id]);
    return native(foe, target, ranged);
  };
  e.cd = 0; g.updateEnemies(0.05);
  assert.deepEqual(attacks, [[e.id, v.id]], 'unlawful taunt cannot suppress valid recent attacker');
  assert(e.aggro && !e.returning, 'taunt does not force retreat');
}
for (const charged of [false, true]) {
  const { g, h, e } = scene('paladin');
  h.skills[3] = 8; g.rollSkillBlock = () => 0;
  assert(g.cast(4, e.id, charged));
  if (!charged) for (let i = 0; i < 20; i++) g.updateProjectiles(0.05);
  assert(!(e.tauntUntil > g.s.time), 'blocked hit must not taunt');
}
// Fixed boss caps at every paid rank. Ordinary taunt progression stays ranked.
// Simulate an enhanced duration receipt too: a critical cannot extend the boss cap.
for (let rank = 1; rank <= 8; rank++) for (const charged of [false, true])
  for (const enhanced of [false, true]) {
    const { g, h } = scene('paladin');
    h.skills[3] = rank; g.rollSkillBlock = () => 0.999;
    const e = g.bossEnemy(g.boss('thorn'), 'normal', { x: 1060, y: 1000 });
    h.x = 1000; h.y = 1000; g.s.party = [];
    g.zone().enemies = [e]; g.engage(e, true, false);
    if (enhanced) {
      const native = g.criticalHeroValue.bind(g);
      g.criticalHeroValue = (receipt, value, lever, ...args) =>
        native(receipt, value, lever, ...args) + (lever === 'tauntDuration' ? 1 : 0);
    }
    assert(g.cast(4, e.id, charged));
    if (!charged) for (let i = 0; i < 20; i++) g.updateProjectiles(0.05);
    near(e.tauntUntil, 100 + (charged ? 4 : 3));
  }
console.log('PASS unlawful taunt fallback, blocked contact and fixed boss taunt caps at all ranks');

// Owner-approved new special target selection: use native boss builders,
// while preserving already committed warnings, fixed patterns and native victims.
{
  const { g, h, u, e } = scene('paladin');
  h.x = 1000; h.y = 1100; u.x = 1100; u.y = 1000;
  Object.assign(e, { x: 1000, y: 1000, home: { x: 1000, y: 1000 }, type: 'boss', family: 'thorn', form: 'normal' });
  g.line = () => true; g.tacticalRogueLeashAllows = () => true; g.isDungeon = () => true;
  assert.equal(g.bossAttackTarget(e, u, 0), u);
  e.tauntUntil = 103;
  assert.equal(g.bossAttackTarget(e, u, 0), h);
  assert.equal(g.bossAttackTarget(e, u, 3), u, 'summon retains native fallback');
  const cast = g.buildBossAttack(e, 0, g.bossAttackTarget(e, u, 0));
  near(cast.first.angle, Math.PI / 2);
  e.telegraph = cast.first;
  const snapshot = JSON.stringify(e.telegraph);
  g.s.time = 104;
  assert.equal(g.bossAttackTarget(e, u, 0), u);
  assert.equal(JSON.stringify(e.telegraph), snapshot, 'expiry cannot retarget committed warning');
  e.telegraph = null; g.s.time = 100;
  e.family = 'mine';
  assert.equal(g.bossAttackTarget(e, u, 2), u, 'radial wave retains native reference');
  assert.equal(g.bossAttackTarget(e, u, 0), h, 'new ground mark redirects');
  e.family = 'archive'; u.type = 'archer';
  assert.equal(g.bossAttackTarget(e, u, 0), h, 'fresh hook aim follows taunt');
  e.hookedVictim = u.id;
  assert.equal(g.bossAttackTarget(e, u, 0), u, 'existing capture retains native target rules');
  e.hookedVictim = null;
  assert.equal(g.bossAttackTarget(e, u, 4), h, 'fresh sabotage mark follows taunt, native victim resolution unchanged');
  assert.equal(g.bossAttackTarget(e, u, 1), h, 'ordinary offensive special redirects');
  e.family = 'thorn'; g.tacticalRogueLeashAllows = () => false;
  assert.equal(g.bossAttackTarget(e, u, 0), u, 'illegal taunt falls back');
  g.tacticalRogueLeashAllows = () => true; g.line = () => false;
  assert.equal(g.bossAttackTarget(e, u, 0), u, 'blocked taunt falls back');
  g.line = () => true; h.hp = 0;
  assert.equal(g.bossAttackTarget(e, u, 0), u, 'dead Paladin cannot attract a fresh special');
}
console.log('PASS eligible boss special target selection and native exceptions');

 // Approved gameplay counterplay: Concussion may delay, but never forfeit,
 // Dreadmaw's single HP-triggered defensive phase. Use native enemy updates.
{
  const { g, h, e } = scene('mage');
  h.x = 1000; h.y = 1000;
  g.s.party = [];
  Object.assign(e, { x: 1060, y: 1000, home: { x: 1060, y: 1000 },
    roomCaptain: true, captainProfile: 'supply-crown', hp: 480, maxHp: 1000,
    cd: 8, specialCd: 12, aggro: true, returning: false });
  h.silenceField = { zone: g.zoneId, x: e.x, y: e.y, radius: 400,
    until: 120, casterUntil: 100 };
  let phaseCalls = 0;
  const nativePhase = g.triggerCaptainPhase.bind(g);
  g.triggerCaptainPhase = foe => {
    const activated = nativePhase(foe);
    if (foe === e && activated) phaseCalls++;
    return activated;
  };
  // Keep the fixture's summons local without substituting the phase resolver.
  assert(g.applyConcussion(e, 2, true));
  g.applyWeaken(e, 7, 10);
  g.applySlow(e, 5);
  g.fractureEnemy(e, .2, 10, 'fracture');
  e.tauntUntil = 110;
  e.hp = 420;
  g.updateEnemies(.05);
  assert(!e.captainPhase && g.concussionActive(e), 'threshold crossing while concussed');
  g.s.time = 101;
  e.hp = 280;
  g.updateEnemies(.05);
  assert(!e.captainPhase && g.concussionActive(e), 'further damage does not force phase');
  g.s.time = 102;
  g.updateEnemies(.05);
  assert(e.captainPhase && phaseCalls === 1, 'first eligible update below threshold');
  assert.equal(g.weakenState(e).count, 0);
  assert.equal(e.slow, 0);
  assert.equal(g.fractureState(e).count, 0);
  assert.equal(e.tauntUntil, undefined);
  assert(g.mageSilenceActive(e), 'cleanse does not remove positional field');
  assert(!g.applyConcussion(e, 2, true), 'natural anti-lock grace survives phase cleanse');
  g.updateEnemies(.05);
  assert.equal(phaseCalls, 1, 'phase never repeats');
}
{
  const { g, e } = scene('paladin');
  Object.assign(e, { roomCaptain: true, captainProfile: 'supply-crown',
    hp: 420, maxHp: 1000, cd: 8, specialCd: 12 });
  assert(g.applyConcussion(e, 2, true));
  e.hp = 0;
  g.s.time = 103;
  g.updateEnemies(.05);
  assert(!e.captainPhase, 'a dead captain cannot force defensive phase');
}
{
  const { g, h, u, e } = scene('paladin');
  g.rollSkillBlock = () => .999;
  g.applyWeaken(h, 3, 5);
  g.applyWeaken(u, 2, 5);
  let before = g.targetHp(e);
  assert(g.damage(e, 100, 'hero'));
  near(before - g.targetHp(e), g.enemyDamageAfterArmor(e, 70));
  before = g.targetHp(e);
  assert(g.damage(e, 100, u.id));
  near(before - g.targetHp(e), g.enemyDamageAfterArmor(e, 80));
  g.s.time += 5;
  before = g.targetHp(e);
  assert(g.damage(e, 100, 'hero'));
  near(before - g.targetHp(e), g.enemyDamageAfterArmor(e, 100));
}
console.log('PASS delayed Ash Carapace, cleanse boundaries and native party Weaken contacts');
