'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
Campaign.enableRoguePlaytest();
const failures = [];
function check(condition, label) { if (!condition) failures.push(label); }

function scene(role, family) {
  const charmed = role.startsWith('charmed');
  const g = new Campaign('normal', charmed ? 'rogue' : 'ranger', () => 0.9);
  completeFieldOpening(g);
  const z = g.zone();
  for (const key of ['enemies', 'props', 'buildings', 'npcs', 'nodes']) z[key] = [];
  Object.assign(g.hero, { x: 500, y: 1200 });
  g.s.mercyTime = 0;
  g.s.party = [];
  function enemy(dx) {
    const e = g.makeEnemy(
      { species: 'goblin', name: 'Pursuer', level: 1, hp: 10000, damage: 0, xp: 0, gold: 0 },
      { x: 500 + dx, y: 1200 });
    e.aggro = true;
    z.enemies.push(e);
    return e;
  }
  if (charmed) {
    const foe = enemy(85);
    foe.ranged = role === 'charmed ranged';
    g.s.rogueCharmRng = 12345;
    g.hero.basicCd = 0;
    assert(g.cast(1, foe.id, false, null, true));
    assert(g.isCharmedCompanion(g.s.party[0]));
    z.enemies = [];
  } else g.s.party = [g.unit(role, 500, 1200, family)];
  const u = g.s.party[0];
  Object.assign(u, { x: 500, y: 1200, cd: 0, hp: u.maxHp * 0.35, skill1Cd: 100, skill2Cd: 100 });
  const near = enemy(30), far = enemy(50);
  near.rogueDustCoverUntil = g.s.time + 10;
  g._tacticalPartyTargets = new Map();
  const regroup = () => assert(g.companionCautiousCombat(u, far, [u], 0.05));
  return { g, u, near, far, regroup };
}

for (const role of ['archer', 'soldier', 'charmed melee', 'charmed ranged', ...Object.keys(Campaign.rules.petCompanions)]) {
  const { g, u, near, far, regroup } = scene(...(Campaign.rules.petCompanions[role] ? ['pet', role] : [role]));
  regroup();
  check(u.cd > 0 && g._tacticalPartyTargets.get(u.id) === far.id, role + ' skips Dust Cover');
  check(g.targetHp(near) === near.maxHp, role + ' leaves concealed foe alone');
}
{
  const { g, u, near, far, regroup } = scene('archer');
  near.x = 652;
  far.x = 687;
  regroup();
  check(g.s.projectiles.some(p => p.source === u.id && p.target === far.id), 'Archer at 152/187');
}
for (const reason of ['dying', 'blocked', 'both hidden', 'veteran', 'Recall', 'Concussion']) {
  const { g, u, near, far, regroup } = scene('archer');
  if (reason === 'dying') { near.rogueDustCoverUntil = 0; near.hpTarget = 0; }
  if (reason === 'blocked') {
    near.rogueDustCoverUntil = 0;
    const line = g.line.bind(g);
    g.line = (a,b) => b !== near && line(a,b);
  }
  if (reason === 'both hidden') far.rogueDustCoverUntil = near.rogueDustCoverUntil;
  if (reason === 'veteran') { g.s.expeditionRank = 4; u.skill1Cd = 0; }
  if (reason === 'Recall' || reason === 'Concussion') {
    if (reason === 'Recall') g.recallParty();
    else {
      assert(g.applyConcussion(u, 1));
      u.controlRolls = { cd: { critical: true, chance: 1 } };
    }
    g.updateParty(0.05);
  } else regroup();
  const shots = g.s.projectiles.filter(p => p.source === u.id);
  if (reason === 'both hidden') check(!shots.length && u.cd === 0, reason);
  else check(shots.length === (reason === 'veteran' ? 3 : 1) && shots.every(p => p.target === far.id), reason);
}
{
  const { g, u, near, far, regroup } = scene('archer');
  near.rogueDustCoverUntil = 0;
  near.hpTarget = 0;
  far.rogueDustCoverUntil = g.s.time + 10;
  g.s.expeditionRank = 4;
  u.skill1Cd = 0;
  regroup();
  const shots = g.s.projectiles.filter(p => p.source === u.id);
  check(shots.length === 3 && shots.every(p => p.target === near.id), 'veteran control on dying foe');
}
assert.deepEqual(failures, []);
console.log('PASS defensive targeting for troops, Charmed units, all pet families, covering fire, Recall and Concussion');
