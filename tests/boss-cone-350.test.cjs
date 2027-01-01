'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const g = new C('normal', 'ranger', () => 0.9), z = g.zone();
z.props = [];
z.nodes = [];
z.buildings = [];
g.s.mercyTime = 0;
g.s.valeFieldAwakened = true;
g.blocked = () => false;
g.line = () => true;
g.clearSegment = () => true;
Object.assign(g.hero, { x: 1400, y: 1500 });
for (const family of ['thorn', 'crypt', 'mire', 'archive', 'ridge', 'warlord', 'abyss', 'darklord']) {
  for (const form of ['normal', 'true']) {
    const boss = g.bossEnemy(g.boss(family), form, { x: 1000, y: 1500 });
    z.enemies = [boss];
    const cast = g.buildBossAttack(boss, 0, { x: 1320, y: 1500 }, false).first;
    assert.equal(cast.kind, 'cone', family + '/' + form);
    assert.equal(cast.radius, 350);
  }
}

function scene(type, angle = 0) {
  const boss = g.bossEnemy(g.boss('thorn'), 'normal', { x: 1000, y: 1500 });
  boss.aggro = true;
  z.enemies = [boss];
  const u = g.unit(type, 1000 + 320 * Math.cos(angle), 1500 + 320 * Math.sin(angle), 'crypt');
  u.skill1Cd = u.skill2Cd = u.skill3Cd = 10;
  g.s.party = [u];
  g.startAttack(boss, g.hero, 0);
  const cast = boss.telegraph;
  const step = () => {
    g.s.time += 0.05;
    g.updateParty(0.05);
    cast.timer -= 0.05;
  };
  return { boss, u, cast, step };
}
for (const type of ['archer', 'pet']) {
  const { boss, u, cast, step } = scene(type);
  assert(g.companyRanged(u));
  for (let i = 0; i < 12; i++) {
    assert.equal(g.companionAreaDanger(u), 0, 'no early reaction via survival planning');
    step();
    assert.equal(u.x, 1320, type + ' waits for 600 ms of warning');
  }
  assert(g.companionAreaDanger(u) > 0);
  step();
  assert.equal(u.x, 1320 + 255 * 0.05, type + ' dodges at ordinary speed');
  while (cast.timer > 0) {
    step();
    if (cast.timer < 0.051) assert(u.x > 1350, type + ' stays clear until impact');
  }
  const hp = g.targetHp(u);
  g.resolveAttack(boss);
  assert.equal(g.targetHp(u), hp);
  boss.telegraph = null;
  const safeX = u.x;
  for (let i = 0; i < 6; i++) step();
  assert(u.x < safeX, type + ' resumes pursuit');
}
{
  const { u, cast, step } = scene('archer', 1.08);
  cast.timer = cast.total - 0.6;
  assert(g.companionAreaDanger(u) > 0);
  step();
  step();
  assert.equal(g.companionAreaDanger(u), 0, 'near the side, take the shorter lateral exit');
}
for (const type of ['archer', 'pet']) {
  const { boss, u, cast, step } = scene(type);
  // An identical preparation bar must provoke the same response even when
  // the real attack points away or is an entirely different shape.
  Object.assign(cast, { anonymousCast: true, total: 1.1, timer: 1.1,
    kind: type === 'archer' ? 'cone' : 'circle', angle: Math.PI, radius: 10 });
  if (type === 'pet') Object.assign(cast, { x: u.x, y: u.y, radius: 200 });
  for (let i = 0; i < 12; i++) step();
  assert.equal(u.x, 1320);
  assert.equal(g.companionAreaDanger(u), 0);
  // The hero is behind the caster. Retreat must break formation.
  g.hero.x = 990;
  step();
  assert.equal(u.x, 1332.75);
  for (let i = 0; i < 8; i++) step();
  assert.equal(u.x, 1400, 'stop at 400 and wait for release');
  boss.telegraph = null;
  const hazard = { kind: 'circle', ...g.partyFollowPoint(u), radius: 50, life: 2 };
  g.s.hazards.push(hazard);
  step();
  assert.equal(u.x, 1400, 'avoid an unsafe formation point');
  g.s.hazards.pop();
  g.s.hazards.push({ kind: 'circle', x: 1360, y: 1500, radius: 25, life: 2 });
  step();
  assert.equal(u.x, 1400, 'do not step into a hazard on a clear route');
  g.s.hazards.pop();
  step();
  assert(u.x < 1400, 'move toward current formation once safe');
  const returning = u.x;
  boss.telegraph = { ...cast, timer: 0.4 };
  step();
  assert(u.x > returning, 'a subsequent warning can disrupt the return');
  boss.telegraph = null;
  for (let i = 0; i < 6; i++) step();
  assert(u.x - g.hero.x <= 320, 'restore support distance');
  g.hero.x = 1400;
}
{
  const { u, cast, step } = scene('archer');
  u.hp = u.maxHp * 0.15;
  Object.assign(cast, { kind: 'circle', x: u.x, y: u.y, radius: 100,
    anonymousCast: true, timer: cast.total - 0.6 });
  assert.equal(g.companionAreaDanger(u), 0, 'critical planning cannot see the hidden circle');
  assert.equal(g.companionAreaDanger(g.unit('soldier', u.x, u.y)), 0,
    'no hidden geometry in melee survival planning either');
  g.hero.x = 950;
  step();
  assert(u.x > 1320, 'critical follow cannot override evasion');
  g.hero.x = 1400;
}

{
  const { u, cast, boss } = scene('archer');
  u.hp = u.maxHp * 0.15;
  cast.timer = cast.total - 0.599;
  assert.equal(g.companionAreaDanger(u), 0);
  assert.equal(g.companionAreaDanger(g.unit('soldier', u.x, u.y)), 0, 'melee waits for 600 ms too');
  cast.timer = cast.total - 0.6;
  assert(g.companionAreaDanger(u) > 0, 'wounded ranged unit recognizes cone at 600 ms');
  boss.telegraph = { ...cast, timer: cast.total };
  assert.equal(g.companionAreaDanger(u), 0, 'fresh warning starts its own clock');
  boss.telegraph.kind = 'sector';
  assert.equal(g.companionAreaDanger(u), 0, 'sector waits for its warning');
  boss.telegraph.kind = 'cone';
  boss.type = 'captain';
  assert.equal(g.companionAreaDanger(u), 0, 'captain warning also waits');
}

// Ranged companions use public world geometry with a fresh delay per warning.
for (const plan of [
  {kind:'sector', radius:386.4},
  {kind:'line'}, {kind:'line', charge:true},
  {kind:'volley'}, {kind:'canister', radius:432},
  {kind:'pattern-charge', path:[{x:1400,y:1500}]},
  {kind:'circle', x:1320, radius:124.2},
  {kind:'circle', arenaPatches:[{x:1300,y:1500,radius:80},{x:1340,y:1500,radius:80}]},
]) {
  const { u, cast, step } = scene('archer');
  Object.assign(cast, {x:1400, y:1500, fromX:1000, fromY:1500,
    angle:0, total:1.4, timer:0.801, count:1}, plan);
  if (plan.kind === 'sector') cast.x = 1000;
  assert.equal(g.companionAreaDanger(u), 0, plan.kind + ' at 599ms');
  cast.timer = 0.8;
  assert(g.companionAreaDanger(u) > 0, plan.kind + ' exposed');
  step();
  assert(Math.hypot(u.x - 1320, u.y - 1500) > 0, plan.kind + ' reacts');
  while (cast.timer > 0.051) step();
  assert.equal(g.companionAreaDanger(u), 0, plan.kind + ' reached safety');
}
{
  const { u, boss, step } = scene('pet');
  boss.telegraph = null;
  boss.board = { x:1470, y:1650, size:100, beat:0, phase:'warn', timer:C.rules.boardWarning };
  assert.equal(g.companionAreaDanger(u), 0);
  boss.board.timer -= 0.6;
  step();
  assert(Math.hypot(u.x - 1320, u.y - 1500) > 0, 'leave lit tile');
  boss.board.beat++;
  boss.board.timer = C.rules.boardWarning;
  assert.equal(g.companionAreaDanger(u), 0);
}
{
  const { u, cast, step } = scene('archer');
  Object.assign(cast,{kind:'ring',dreadMechanic:'closure',radius:345,initialRadius:345,
    width:18,gaps:[0.3,Math.PI],gapWidth:0.4,timer:0.2});
  step();
  assert(u.y > 1500, 'steer toward the nearer public gap');
}
for (const mode of ['damage','immune','slow']) {
  const { boss, u, cast, step } = scene('archer');
  Object.assign(cast,{kind:'ring',timer:0.2});
  step();
  assert.equal(u.x,1320,'no running from solid ring');
  assert(!u.healCd);
  boss.telegraph = null;
  if (mode === 'immune') u.immune = 1;
  g.s.hazards.push({ kind:'ring', sourceId:boss.id, x:1000, y:1500,
    age:1.75, radius:315, life:0.45, tick:0, hit:[], skillShape:'area', damage:15,
    slowOnly:mode === 'slow', slowDuration:1, waveSpeed:180, waveLife:2.2 });
  g.updateProjectiles(0.05);
  assert.equal(u.healCd > 0, mode === 'damage', 'self Heal only after HP loss: '+mode);
  g.s.hazards.length = 0;
  g.s.projectiles.length = 0;
}

// Force the regroup decision and a clear destination while retaining real movement.
function retreatSpeed(type) {
  const { u, boss } = scene(type);
  boss.telegraph = null;
  g.companionSafetyAssessment = () => ({ unsafe: true, enemies: [boss] });
  g.companionRegroupPoint = () => ({ x: 1450, y: 1500 });
  const start = u.x;
  assert(g.companionCautiousCombat(u, boss, [u], 0.05));
  return (u.x - start) / 0.05;
}

// Isolate the talent contribution from inherited Ranger passive speed.
g.s.expeditionSkills.sharedTraining = 3;
for (const type of ['archer', 'pet']) {
  g.hero.talents[3] = 0;
  const passive = g.companionInheritedSpeedBonus();
  const before = retreatSpeed(type);
  assert(Math.abs(before - 255 - passive) < 1e-8);
  g.hero.talents[3] = 2;
  const bonus = g.heroTalentSpeedBonus() * g.expeditionSupportFraction('sharedTraining');
  assert(bonus > 0);
  assert(Math.abs(retreatSpeed(type) - before - bonus) < 1e-8,
    type + ' inherits the same talent share during tactical retreat');
  const { u, cast, step } = scene(type);
  cast.timer = cast.total - 0.6;
  step();
  assert(Math.abs(u.x - 1320 - (255 + passive + bonus) * 0.05) < 1e-8,
    type + ' inherits the movement talent once while dodging');
}
