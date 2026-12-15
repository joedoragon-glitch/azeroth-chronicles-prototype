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
  const h = g.hero, u = g.unit('soldier', 510, 500);
  g.s.party = [u];
  Object.assign(h, { x: 500, y: 500, hp: 1000, maxHp: 1000, order: null });
  Object.assign(u, { x: 510, y: 500, hp: 1000, maxHp: 1000 });
  const e = g.makeEnemy({ species: 'goblin', name: 'Witness', level: 1,
    hp: 10000, damage: 0, xp: 0, gold: 0 }, { x: 560, y: 500 });
  Object.assign(g.zone(), { props: [], npcs: [], buildings: [], enemies: [e] });
  g.engage(e);
  return { g, h, u, e };
}
function loss(g, unit, amount = 100, impact = false) {
  const before = unit.hp;
  assert(g.hitParty(unit, amount, 0, null, true, null, impact));
  return before - unit.hp;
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
    const hp = h.hp;
    g.hitParty(h, 1);
    near(hp - h.hp, 3 * 0.8 * 0.7 * 0.35);
    h.shieldStance = 0;
  }
  // No native enemy ward grant. Probe the shared branch with a synthetic layer.
  const before = e.hp;
  g.applyWard(e, 'fixture', 0.2, 105);
  assert(g.damage(e, 10));
  near(before - e.hp, 8);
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
  const pet = g.unit('pet', 520, 500, 'mine');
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
  near(h.cd[7], 11.2); near(h.chargedCd[7], 16);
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
  e.x = 530; u.x = 535;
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
  g.s.time = e.tauntUntil;
  attack();
  assert.deepEqual(attacks, [[e.id, u.id]], 'native target selection resumes');
}
console.log('PASS Paladin approved healing, ward prevention, cleanse, overlap, Judgment clocks and native melee targeting');
