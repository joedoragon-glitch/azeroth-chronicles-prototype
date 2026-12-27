'use strict';
// This suite checks authored hit geometry independently of Skill Block. Dedicated
// Skill Block suites verify the new probability and blocked-contact rules.
require('./helpers/legacy-skill-evasion.cjs')();
// Area 1 focused native gameplay checks; no browser, presentation or audio dependency.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const R = Campaign.rules;
const close = (a, b) => assert(Math.abs(a - b) < 1e-7, a + ' differs from ' + b);
// Accepted level-1 contract: only Ranger has an innate 1% cooldown reduction.
// This oracle must never call the production cooldown helper to predict itself.
const levelOneReduction = { paladin: 0, mage: 0, ranger: 0.01 };
function checkLevelOneReduction(game, cls) {
  const expected = levelOneReduction[cls];
  close(game.heroCooldownReduction(), expected);
  return expected;
}

function arena(cls = 'paladin', count = 1) {
  const g = new Campaign('normal', cls, () => 0.9);
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  Object.assign(g.hero, { x: 500, y: 1200, hp: g.hero.maxHp, order: null });
  g.s.party = [];
  g.zone().props = [];
  g.zone().buildings = [];
  const enemies = Array.from({ length: count }, (_, i) => {
    const e = g.makeEnemy(
      { species: 'goblin', name: 'Skill 1 test foe', level: 1,
        hp: 10000, damage: 0, gold: 0, xp: 0 },
      { x: 585 + i * 30, y: 1200 },
    );
    e.aggro = true;
    e.returning = false;
    e.hp = e.maxHp; // Native engage may refill authored scaling on initial contact.
    e.home = { x: e.x, y: e.y };
    return e;
  });
  g.zone().enemies = enemies;
  return { g, enemies };
}

for (const cls of ['paladin', 'mage', 'ranger']) {
  const { g, enemies: [e] } = arena(cls);
  const reduction = checkLevelOneReduction(g, cls);
  assert(g.cast(1, e.id, true), cls + ' charged Skill 1');
  close(g.hero.cd[0], 0);
  close(g.hero.chargedCd[0], { paladin: 5, mage: 7, ranger: 5 }[cls] * (1 - reduction));
  assert(!g.cast(1, e.id, true), 'cannot charge again during charged recovery');
  const oldLock = g.hero.chargedCd[0];
  assert(g.cast(1, e.id, false), 'promoted Tap returns during longer charged cooldown');
  close(g.hero.cd[0], (cls === 'paladin' ? 2 : cls === 'ranger' ? 8 : 3) * (1 - reduction));
  close(g.hero.chargedCd[0], oldLock);
  // A separate automatic combo must never change either activated timer.
  g.hero.basicCd = 0;
  const oldNormal = g.hero.cd[0];
  assert(g.castMovementBasic(), 'basic continues while both activated forms are cooling');
  assert(g.hero.basicCd > 0);
  close(g.hero.cd[0], oldNormal);
  close(g.hero.chargedCd[0], oldLock);
  assert(g.hero.skills.length === 8, 'no additional learned slot');
}

{
  // A wrong production formula must be rejected by the original independent
  // oracle, rather than becoming the expected value for the cooldown timers.
  const { g } = arena('ranger');
  const actual = g.heroCooldownReduction.bind(g);
  g.heroCooldownReduction = () => actual() + 0.02;
  assert.throws(
    () => checkLevelOneReduction(g, 'ranger'),
    /differs from 0\.01/,
    'Ranger cooldown oracle rejects a deliberately incorrect production reduction',
  );
}

{
  const { g, enemies: [e] } = arena('paladin');
  assert(g.cast(1, e.id, true));
  const first = g.effects.filter(f => f.type === 'hit').length;
  assert(first > 0, 'first cross pulse emits native hit');
  g.s.time += R.chargedSkills.first.paladin.pulseGap + 0.01;
  g.advanceHeroSkillEffects(R.chargedSkills.first.paladin.pulseGap + 0.01);
  assert.equal(g.effects.filter(f => f.type === 'hit').length, first * 2);
  assert.equal(g._heroSkillEffects.length, 0, 'no third pulse');
}

{
  const { g, enemies } = arena('mage', 3);
  assert(g.cast(1, enemies[0].id, true));
  assert.equal(g.effects.filter(f => f.type === 'hit').length, 0, 'no instant corridor damage');
  assert.equal(g._heroSkillEffects?.[0]?.kind, 'wide-beam', 'charged corridor advances over time');
  for (let i = 0; i < 10 && g._heroSkillEffects.length; i++) {
    g.s.time += 0.1;
    g.advanceHeroSkillEffects(0.1);
  }
  const beamHits = g.effects.filter(f => f.type === 'hit');
  assert.equal(beamHits.length, enemies.length, 'beam hits each line enemy exactly once on arrival');
  assert.equal(g._heroSkillEffects?.length || 0, 0, 'single traveling beam, no extra pulses');
}

{
  const { g, enemies: [e] } = arena('ranger');
  g._tacticalRegroups = new Map([[e.id, { phase: 'escape',
    anchor: { x: e.x, y: e.y }, fleeRemaining: 2 }]]);
  assert(g.cast(1, e.id, true));
  g.s.time += 0.1;
  g.advanceHeroSkillEffects(0.1);
  assert(g.effects.some(f => f.type === 'hit'), 'hawk damages on legal contact');
  assert.equal(g.tacticalRogueRegroup(e)?.phase, 'anchored',
    'hawk cancels actual Rogue escape');
  assert(g.hawkRetreatLocked(e, 'regroup'));
  assert(!g.tacticalAutoRogue(e, g.hero),
    'Rogue may not immediately restart from new wound');
  assert(g.hawkAway() && g._heroSkillEffects[0].returning);
  g.advanceHeroSkillEffects(.1);
  assert(!g.hawkAway(), 'Hawk returns to the Ranger');
}

{
  const { g, enemies: [e] } = arena('mage');
  g.hero.skills[1] = 1;
  assert(g.cast(2, e.id, true), 'existing charged Skill 2');
  close(g.hero.cd[1], 0); // Owner-approved independent Frost forms.
  close(g.hero.chargedCd[1], 6);
  g.hero.cd[1] = 0;
  assert(g.cast(2, e.id, false), 'normal Skill 2 usable during charged recovery');
  close(g.hero.chargedCd[1], 6);
}

{
  const { g, enemies: [e] } = arena('paladin');
  g.hero.skills[2] = 1;
  assert(g.cast(3, e.id, true), 'charged Shield Bash');
  close(g.hero.cd[2], 0);
  close(g.hero.chargedCd[2], 14);
  g.hero.cd[2] = 0;
  assert(g.cast(3), 'normal Shield Stance available before charged Bash');
  assert(g.hero.shieldStance > 0);
  close(g.hero.chargedCd[2], 14);
}

{
  const g = new Campaign('normal', 'mage', () => 0.9);
  g.hero.cd[0] = 2.6;
  g.hero.chargedCd[0] = 7;
  g.hero.basicCd = 0.4;
  const now = Campaign.validate(g.snapshot());
  close(now.hero.cd[0], 2.6);
  close(now.hero.chargedCd[0], 7);
  close(now.hero.basicCd, 0.4);
  const old = g.snapshot();
  delete old.hero.chargedCd;
  delete old.hero.basicCd;
  old.hero.cd[0] = 8;
  const migrated = Campaign.validate(old);
  close(migrated.hero.cd[0], 3);
  close(migrated.hero.chargedCd[0], 8);
  close(migrated.hero.basicCd, 8);
}

console.log('PASS stage 1 Skill 1 forms, independent cooldowns, cross, beam, hawk, Shield Stance and v4 timers');

/* Owner-approved beginner Paladin: assisted Cross, independent clocks and
 * contact-only native Concussion. Native terrain and target admission remain. */
for (const rank of [1, 8]) {
  const { g, enemies: [e] } = arena('paladin');
  g.hero.skills[0] = rank;
  const normal = g.skillCooldown(1), charge = g.skillCooldown(1, true);
  close(normal, 2);
  close(charge, 5);
  close(g.skillPreparationTime(1), 0.65);
  const hp = g.targetHp(e);
  assert(g.cast(1, e.id, false));
  const projectile = g.s.projectiles.find(p => p.source === 'hero' && p.slot === 1);
  assert(projectile);
  close(projectile.concussionSeconds, 1.5 + 0.2 * (rank - 1));
  assert(!g.concussionActive(e), 'no debuff at launch');
  for (let i = 0; i < 20 && g.targetHp(e) >= hp; i++) g.updateProjectiles(0.025);
  assert(g.targetHp(e) < hp, 'actual holy projectile contact');
  assert(g.concussionActive(e), 'eligible contact inflicts Concussion');
  close(g._concussions.get(e).until - g.s.time, projectile.concussionSeconds);
  assert(!g.applyConcussion(e, 10, true), 'native grace prevents immediate reapplication');
  assert(g.cast(1, undefined, true), 'Cross can release while tap cools');
  close(g.hero.cd[0], normal);
  close(g.hero.chargedCd[0], charge);
}
{
  const { g, enemies: [near, far] } = arena('paladin', 2);
  far.x = 730;
  far.home = { x: far.x, y: far.y };
  g.manualHeroTargetId = far.id;
  g.manualHeroTargetZone = g.zoneId;
  g.manualHeroTargetLocked = true;
  g.s.heroTarget = far.id;
  assert.equal(g.radiantCrossAim().id, far.id, 'out-of-range deliberate selection takes priority over a nearer foe');
  assert(!g.radiantCrossCanHit(far));
  assert(g.route(g.hero, far).length, 'real approach route exists');
  assert(g.cast(1, undefined, true));
  assert.equal(g.hero.order?.type, 'skill-approach');
  assert.equal(g.hero.order.id, far.id);
  assert.equal(g.hero.chargedCd[0], 0, 'no cooldown before reaching the target');
  assert.equal(g.selectedHeroTarget()?.id, far.id);
  assert.equal(g.s.heroTarget, far.id);
  g.updateEnemies = g.updateParty = g.updatePacks = g.updateElites = g.updateNight = () => {};
  g.tick(0.05, { x: -1, y: 0 });
  assert.equal(g.hero.order, null, 'manual movement cancels approach');
  assert.equal(g.hero.chargedCd[0], 0, 'cancelled pursuit spends nothing');
  assert(g.cast(1, undefined, true), 'new deliberate command can approach again');
  for (let i = 0; i < 180 && g.hero.chargedCd[0] <= 0; i++) g.tick(1 / 60, { x: 0, y: 0 });
  assert(g.hero.chargedCd[0] > 0, 'approach releases when in effective reach');
  assert.equal(g.hero.order, null);
  assert.equal(g.selectedHeroTarget()?.id, far.id);
}
{
  const { g, enemies: [e] } = arena('paladin');
  e.x = 730;
  e.home = { x: e.x, y: e.y };
  assert(g.line(g.hero, e), 'unselected approach fixture visible');
  assert.equal(g.radiantCrossAim()?.id, e.id);
  assert(g.cast(1, undefined, true), 'unselected nearby enemy can be approached');
  assert.equal(g.hero.order?.id, e.id);
  assert.equal(g.hero.chargedCd[0], 0);
  e.hp = 0;
  g.tick(0.05, { x: 0, y: 0 });
  assert.equal(g.hero.order, null, 'lost enemy cancels approach');
  assert.equal(g.hero.chargedCd[0], 0);
}
{
  const { g, enemies: [a, b] } = arena('paladin', 2);
  g.manualHeroTargetId = b.id;
  g.manualHeroTargetZone = g.zoneId;
  g.manualHeroTargetLocked = true;
  g.s.heroTarget = b.id;
  assert.equal(g.radiantCrossAim().id, b.id, 'eligible selection takes priority');
  g.zone().enemies = [];
  assert(!g.cast(1, undefined, true), 'empty field rejects');
  assert.equal(g.hero.chargedCd[0], 0);
}
console.log('PASS Paladin beginner Skill 1 independent recovery, native Concussion, assisted Cross and empty-field rejection');

Campaign.enableRoguePlaytest();
for (const [cls, [tap, hold]] of Object.entries({
  paladin: [2, 5], mage: [3, 7], ranger: [7.92, 4.95], rogue: [3, 7],
})) {
  for (const first of [false, true]) {
    const {g, enemies: [target]} = arena(cls);
    assert(g.cast(1, target.id, first), cls);
    assert(!g.skillReady(1, first));
    assert(g.skillReady(1, !first));
    const running = first ? g.hero.chargedCd : g.hero.cd;
    running[0] -= 0.5;
    assert(g.cast(1, target.id, !first), cls + ' second form');
    close(g.hero.cd[0], tap - (first ? 0 : 0.5));
    close(g.hero.chargedCd[0], hold - (first ? 0.5 : 0));
    assert(!g.skillReady(1, false) && !g.skillReady(1, true));
    close(g.hero.basicCd, 0);
  }
}
console.log('PASS independent Skill 1 in both orders for all four classes');
