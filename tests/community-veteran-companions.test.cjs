'use strict';
// Focused live veteran skill and AI checks.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
function scenario(type, rank, distance = 55) {
  const g = new C('normal', 'paladin', () => 0.9);
  require('./helpers/field-opening.cjs').completeFieldOpening(g);
  g.rollSkillBlock = () => 0.99; // Isolate successful contacts from the separate Dodge stream.
  g.zone().props = [];
  g.zone().npcs = [];
  g.zone().buildings = [];
  Object.assign(g.hero, { x: 500, y: 1200 });
  g.s.expeditionRank = rank;
  const u = g.unit(type, 520, 1200);
  g.s.party = [u];
  const e = g.makeEnemy(
    { species: 'goblin', name: 'Pursuer', level: 1, hp: 10000, damage: 0, xp: 0, gold: 0 },
    { x: u.x + distance, y: u.y },
  );
  g.zone().enemies = [e];
  assert(!g.inMillhavenSanctuary() && !g.inMillhavenSanctuary(u) && !g.inMillhavenSanctuary(e), 'combat fixture outside Millhaven sanctuary');
  g.engage(e);
  return { g, u, e };
}
for (const rank of [3, 4, 6]) {
  const { g, u, e } = scenario('soldier', rank);
  assert(g.companionUseFirstSkill(u, e));
  assert.equal(g.activeWard(u)?.reduction || 0, rank >= 4 ? 0.2 : 0);
  assert.equal(u.skill1Cd, 4);
  if (rank >= 4) {
    assert.equal(g.activeWard(u).until, g.s.time + 2);
    const hp = u.hp;
    g.hitParty(u, 20, 0, null, true);
    assert.equal(hp - u.hpTarget, 16);
  }
}
{
  const { g, u, e } = scenario('soldier', 4);
  g.applyWard(u, 'sanctuary', 0.5, 10);
  g.companionUseFirstSkill(u, e);
  assert.equal(g.activeWard(u)?.reduction, 0.5);
  assert.equal(g.activeWard(u).until, 10);
  assert.equal(g.activeWard(u, 'powerStrike').reduction, 0.2);
}
for (const rank of [3, 4]) {
  const { g, u } = scenario('archer', rank, 90);
  const before = { x: u.x, y: u.y };
  g.updateParty(0.1);
  const arrows = g.s.projectiles.filter((p) => p.source === u.id);
  assert.equal(arrows.length, rank >= 4 ? 3 : 1);
  if (rank >= 4) {
    assert.deepEqual(arrows.map(p => p.veteranArrow), [1, 2, 3]);
    assert.equal(u.skill1Cd, 4);
  }
  assert(
    Math.hypot(u.x - before.x, u.y - before.y) > 0,
    'covering fire never cancels fallback movement',
  );
}
console.log(
  'PASS veteran troop techniques honor updated cooldowns, stronger wards and retreat movement',
);
// Actual projectile contact, defensive regroup AI and activation boundaries.
{
  const { g, u, e } = scenario('archer', 4, 90);
  assert(g.companionCoveringShot(u, e));
  const hp = e.hp;
  g.updateProjectiles(0.18);
  assert(e.hpTarget < hp);
  assert.equal(g.activeArmorBreak(e)?.percent, 20, 'first arrow breaks armor');
  assert(!g.companionCoveringShot(u, e), 'normal four-second recovery prevents reuse');
}
{
  const { g, u, e } = scenario('archer', 4, 90);
  assert(g.companionCoveringShot(u, e));
  e.y += 90;
  g.updateProjectiles(0.25);
  assert(!g.activeArmorBreak(e), 'dodged covering shot leaves armor intact');
}
for (const reason of [
  'rank',
  'distance',
  'cooldown',
  'global',
  'silence',
  'wall',
  'dead',
  'dust',
]) {
  const { g, u, e } = scenario('archer', 4, 90);
  if (reason === 'rank') g.s.expeditionRank = 3;
  if (reason === 'distance') e.x = u.x + 150;
  if (reason === 'cooldown') u.skill1Cd = 1;
  if (reason === 'global') u.skillGlobalCd = 1;
  if (reason === 'silence')
    g.s.hazards.push({ type: 'silence', x: u.x, y: u.y, radius: 100, life: 3 });
  if (reason === 'wall') g.zone().props.push({ id: 'wall', x: u.x + 45, y: u.y, r: 22 });
  if (reason === 'dead') e.hp = 0;
  if (reason === 'dust') e.rogueDustCoverUntil = g.s.time + 3;
  if (reason === 'silence') {
    // Use the same live status predicate exercised by the companion AI.
    const original = g.mageSilenceActive;
    g.mageSilenceActive = (a) => a === u || original.call(g, a);
  }
  assert(!g.companionCoveringShot(u, e), reason);
  assert.equal(g.s.projectiles.length, 0, reason);
}
{
  const { g, u, e } = scenario('archer', 4, 90);
  u.hp = u.maxHp * 0.2;
  g.hero.x = 300;
  for (let i = 0; i < 3; i++) {
    const foe = g.makeEnemy(
      { species: 'goblin', name: 'Pressure', level: 1, hp: 10000, damage: 0, gold: 0, xp: 0 },
      { x: e.x, y: e.y + 30 * (i + 1) },
    );
    foe.aggro = true;
    g.zone().enemies.push(foe);
  }
  const before = { x: u.x, y: u.y };
  g.updateParty(0.1);
  assert.equal(
    g.s.projectiles.filter((p) => p.companionSkill === 'triple-shot').length,
    3,
    'critical veteran covers the escape without delaying movement',
  );
  assert(Math.hypot(u.x - before.x, u.y - before.y) > 0, 'regroup keeps moving');
}
{
  const { g, u, e } = scenario('soldier', 4);
  g.companionUseFirstSkill(u, e);
  g.s.time += 2.01;
  const hp = u.hp;
  g.hitParty(u, 20, 0, null, true);
  assert.equal(hp - u.hpTarget, 20, 'ward expires after two seconds');
}
{
  const { g, u } = scenario('archer', 4, 90);
  const restored = C.restore(g.snapshot(), () => 0.9);
  const archer = restored.s.party.find((p) => p.id === u.id);
  restored.engage(restored.zone().enemies[0]);
  restored.updateParty(0.1);
  assert(
    restored.s.projectiles.some((p) => p.source === archer.id && p.veteranArrow === 1),
    'existing roster has veteran skill after reload',
  );
}
console.log(
  'PASS Expedition IV real hit/miss Armor Break, retreat AI, gates, ward expiry and existing roster',
);

// Early field AI. A ready clock survives a missing target and a blocked path.
for (const [role, distance] of [['soldier', 55], ['archer', 220], ['archer', 310]]) {
  const { g, u, e } = scenario(role, 1, distance);
  assert(!g.companionTrySkill(u, null));
  assert(!g.companionTrySkill(u, { ...e, hpTarget: 0 }));
  assert(!g.companionTrySkill(u, { ...e, x: u.x + 350 }));
  g.zone().props.push({ id: 'wall', x: u.x + distance / 2, y: u.y, r: 18 });
  assert(!g.companionTrySkill(u, e));
  assert.equal(u.skill1Cd, 0);
  assert.equal(u.skillGlobalCd, 0);
  g.zone().props.pop();
  const start = { x: u.x, y: u.y };
  g.updateParty(0.02);
  assert.equal(u.skill1Cd, 4, role + ' at ' + distance);
  assert.equal(u.skillGlobalCd, 0);
  if (role === 'archer') {
    assert(Math.hypot(u.x - start.x, u.y - start.y) > 0, 'shot preserves movement');
    assert.equal(g.s.projectiles.filter(p => p.companionSkill === 'triple-shot').length, 3);
    for (let i = 0; i < 110; i++) g.updateProjectiles(0.01);
    const hit = g.enemyDamageAfterArmor(e, g.companionAttackDamage(u));
    assert(Math.abs(e.maxHp - e.hpTarget - 3 * hit) < 1e-7);
  } else assert(e.hpTarget < e.hp);
}
{
  const { g, u } = scenario('soldier', 1, 420);
  u.hp = u.maxHp / 2;
  g.updateParty(0.01);
  assert.equal(u.survivalCd, 8);
  assert.equal(u.immune, 2.5);
  assert.equal(u.skill1Cd, 0);
  u.skill1Cd = 8;
  u.survivalCd = 14;
  const saved = C.restore(g.snapshot()).s.party.find(x => x.id === u.id);
  assert.equal(saved.skill1Cd, 8);
  assert.equal(saved.survivalCd, 14);
}
for (const role of ['soldier', 'archer']) {
  for (const order of ['guard', 'focus', 'recall']) {
    const { g, u, e } = scenario(role, 1, role === 'soldier' ? 140 : 340);
    g.hero.x = u.x + (role === 'soldier' ? 125 : 180);
    const other = g.makeEnemy(
      { species: 'goblin', name: 'Second', level: 1, hp: 10000, damage: 0, gold: 0, xp: 0 },
      { x: u.x + (role === 'soldier' ? 55 : 0), y: u.y + (role === 'archer' ? 210 : 0) },
    );
    g.zone().enemies.push(other);
    g.engage(other);
    g.s.squadEngagement = 'field';
    g.s.squadDoctrine = order === 'focus' ? 'focus' : 'guard';
    g.s.heroTarget = e.id;
    g.s.recallActive = order === 'recall';
    g.updateParty(0.02);
    assert.equal(u.skill1Cd, order === 'guard' ? 4 : 0, role + ' ' + order);
    if (order === 'guard') {
      assert.equal(g._tacticalPartyTargets.get(u.id), e.id);
      assert(g.effects.some(x => x.type === 'companionSkill' && x.targetId === other.id));
    }
  }
}
console.log('PASS field targeting, recovery, movement, Guard and legacy timers');

// Critical withdrawal uses the actual release range without stopping to aim.
for (const [rank, gap, arrows] of [[3, 149, 1], [4, 149, 3], [3, 150, 3], [3, 320, 3], [4, 321, 0]]) {
  const { g, u } = scenario('archer', rank, gap);
  Object.assign(u, { hp: u.maxHp * 0.2, hpTarget: 0, skill2Cd: 0 });
  g.updateCompanionHeroGuidance();
  g.hero.y -= 20;
  const y = u.y;
  g.updateParty(0.05);
  const shots = g.s.projectiles.filter(p => p.source === u.id);
  assert.equal(shots.length, arrows, 'rank ' + rank + ' at ' + gap);
  assert.equal(shots[0]?.veteranArrow || 0, arrows && rank >= 4 ? 1 : 0);
  assert(u.y < y && !g.partyChargeState(u));
}
for (const [family, def] of Object.entries(C.rules.petCompanions)) {
  if (def.role !== 'ranged') continue;
  for (const basic of [true, false]) {
    const { g, u: prior } = scenario('archer', 3, 170);
    const u = g.unit('pet', prior.x, prior.y, family);
    g.s.party = [u];
    Object.assign(u, { hp: u.maxHp * 0.1, skill1Cd: basic ? 60 : 0, skill2Cd: 0 });
    g.updateCompanionHeroGuidance();
    g.hero.y -= 20;
    const y = u.y;
    g.updateParty(0.05);
    assert(u.y < y && !g.partyChargeState(u), family);
    if (basic) assert(g.s.projectiles.some(p => p.source === u.id), family);
    else assert(u.skill1Cd > 0, family);
  }
}
console.log('PASS critical moving fire, veteran boundaries and all ranged pet families');
{
  const { g, u } = scenario('archer', 4, 160);
  u.hp = u.maxHp * 0.2;
  g.zone().props.push({ id: 'wall', x: u.x + 80, y: u.y, r: 22 });
  g.updateCompanionHeroGuidance();
  g.hero.y -= 20;
  g.updateParty(0.05);
  assert(!g.s.projectiles.some(p => p.source === u.id), 'walls block mobile fire');
}

// Isolate the basic shot from Triple Shot, and keep shorter pet skills ready.
for (const family of [null, ...Object.keys(C.rules.petCompanions).filter(
  id => C.rules.petCompanions[id].role === 'ranged')]) {
  const { g, u: prior, e } = scenario('archer', 3, 320);
  const u = family ? g.unit('pet', prior.x, prior.y, family) : prior;
  g.s.party = [u];
  Object.assign(u, { hp: u.maxHp * 0.2, hpTarget: 0, skill1Cd: family && C.rules.petCompanions[family].first.range < 320 ? 0 : 60, cd: 0 });
  g.updateCompanionHeroGuidance();
  g.hero.y -= 20;
  const y = u.y;
  g.updateParty(0.05);
  assert.equal(g.s.projectiles.filter(p => p.source === u.id).length, 1, family || 'archer');
  assert(u.y < y && !g.partyChargeState(u));
  assert(Math.hypot(u.x - e.x, u.y - e.y) > 320);
  u.cd = 0;
  g.criticalRangedFire(u);
  assert.equal(g.s.projectiles.filter(p => p.source === u.id).length, 1);
}
for (const role of ['soldier', 'archer']) {
  const { g, u, e } = scenario(role, 3);
  for (const advance of [320, 321]) {
    u.x = g.hero.x + advance;
    e.x = u.x + 50;
    assert.equal(g.companionSafetyAssessment(u, e, [u]).unsafe, advance > 320, role + ' advance ' + advance);
  }
}
console.log('PASS critical basics at 320, no chase, ordinary advance at 320/321');

// Each physical contact owns exactly one debuff. The next arrow keeps its
// identity even if the previous one was blocked. Range is inclusive at 320.
for (const blocked of [0, 1, 2, 3]) {
  const { g, u, e } = scenario('archer', 4, 320);
  const armor = g.enemyArmor(e);
  let contacts = 0;
  g.skillBlocks = () => ++contacts === blocked;
  assert(g.companionUseFirstSkill(u, e));
  assert(!g.activeArmorBreak(e) && !g.weakenState(e).count && !g.witherEffects(e));
  for (let i = 0; i < 120; i++) {
    g.s.time += 0.01;
    g.updateProjectiles(0.01);
  }
  assert.equal(contacts, 3);
  assert.equal(g.enemyArmor(e), (blocked === 1 ? armor : armor * 80 / 100));
  assert.equal(g.weakenState(e).fraction, blocked === 2 ? 0 : 0.1);
  assert.equal(g.witherHealingFactor(e), blocked === 3 ? 1 : 0.75);
  assert(!e.slow);
  g.s.time += 3;
  assert.equal(g.enemyArmor(e), armor);
  assert.equal(g.weakenState(e).count, 0);
  assert.equal(g.witherHealingFactor(e), 1);
}
{
  const { g, u, e } = scenario('archer', 4, 200);
  g.applyArmorBreak(e, g.armorbreakerSpec(8));
  const mark = g.activeArmorBreak(e);
  assert(g.companionUseFirstSkill(u, e));
  for (let i = 0; i < 100; i++) g.updateProjectiles(0.01);
  assert.equal(g.activeArmorBreak(e), mark, 'preserve stronger hero Armor Break');
}
console.log('PASS veteran Triple Shot at full range, independent blocks, expiry and hero overlap');
{
  const { g, u } = scenario('archer', 4, 220);
  const e = g.bossEnemy(g.boss('thorn'), 'normal', { x: u.x + 220, y: u.y });
  g.zone().enemies = [e];
  g.engage(e, true);
  assert(g.damage(e, 5, 'hero'));
  assert(g.companionUseFirstSkill(u, e));
  for (let i = 0; i < 120; i++) {
    g.s.time += 0.01;
    g.updateProjectiles(0.01);
  }
  assert.equal(g.activeArmorBreak(e)?.percent, 20);
  assert.equal(g.weakenState(e).count, 1);
  assert.equal(g.witherHealingFactor(e), 0.75);
}
