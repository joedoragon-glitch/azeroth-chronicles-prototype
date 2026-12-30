'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
for (const cls of ['mage', 'ranger', 'paladin']) {
  const c = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(c);
  const z = c.zone();
  for (const key of ['props','buildings','nodes','npcs','enemies']) z[key] = [];
  Object.assign(c.hero, { x: 500, y: 1400 });
  c.s.mercyTime = 0;
  const soldier = c.unit('soldier',450,1400);
  c.s.party = [soldier];
  const range = cls === 'paladin' ? 400 : c.heroBasicRange();
  const enemy = c.makeEnemy(
    { species: 'goblin', name: 'Attacker', hp: 1000, level: 1, damage: 0, xp: 0, gold: 0 },
    { x: 500 + range, y: 1400 },
  );
  z.enemies = [enemy];
  const unsafe = () => c.companionSafetyAssessment(soldier, enemy, [soldier]).unsafe;
  assert(unsafe(), 'idle targets do not extend pursuit');
  c.engage(enemy);
  c.s.squadDoctrine = 'guard';
  if (cls === 'paladin') {
    assert(unsafe(), 'Paladin retains ordinary Guard limits');
    continue;
  }
  assert(!unsafe(), cls+' can be covered at basic range');
  enemy.x++;
  assert(unsafe(), 'do not chase beyond the firing envelope');
  enemy.x--;
  c.s.recallActive = true;
  assert(unsafe());
  c.s.recallActive = false;
  c.s.squadDoctrine = 'focus';
  assert(unsafe());
  c.s.squadDoctrine = 'guard';
  soldier.hp = soldier.maxHp * 0.35;
  assert(unsafe());
  soldier.hp = soldier.maxHp;
  enemy.returning = 1;
  assert(unsafe());
  enemy.returning = 0;
  assert(!c.companionPursuitRouteAllowed(soldier,[{ x: 500,y: 1950 },enemy],55,enemy));
  for (let i = 0; i < 8; i++) z.enemies.push({...enemy,id:'pressure-'+i});
  assert(!unsafe(), 'supported Soldier recognizes commitment at basic range');
  const line = c.line;
  c.line = () => false;
  assert(unsafe(), 'obstructed support cannot override pressure');
  c.line = line;
  z.enemies = [enemy];
  soldier.skill1Cd = soldier.skill2Cd = 100;
  for (let i = 0; i < 60; i++) {
    c.s.time += 0.05;
    c.updateParty(0.05);
  }
  assert(c.targetHp(enemy) < enemy.maxHp, cls+' Soldier must actually hit the attacker');
  console.log(cls, soldier.x, c.targetHp(enemy));
}

// An Archer can reach these targets without a Soldier's Guard exception.
// Use overwhelming pressure to isolate commitment from ordinary safe attacks.
Campaign.enableRoguePlaytest();
for (const [cls, limit] of Object.entries({ paladin: 165, rogue: 220, mage: 400, ranger: 450 })) {
  const c = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(c);
  const z = c.zone();
  for (const key of ['props', 'buildings', 'nodes', 'npcs', 'enemies']) z[key] = [];
  Object.assign(c.hero, { x: 500, y: 1400 });
  const archer = c.unit('archer', 600, 1400);
  c.s.party = [archer];
  const enemy = c.makeEnemy(
    { species: 'goblin', name: 'Attacker', hp: 1000, level: 1, damage: 0, xp: 0, gold: 0 },
    { x: 500 + limit, y: 1400 },
  );
  enemy.aggro = true;
  z.enemies = [enemy, ...Array.from({ length: 8 }, (_, i) => ({ ...enemy, id: 'pressure-' + i }))];
  const assess = () => c.companionSafetyAssessment(archer, enemy, [archer]);
  assert(assess().safe, cls + ' recognizes commitment at the inclusive boundary');
  enemy.x++;
  assert(assess().unsafe, cls + ' outside the boundary');
  enemy.x--;
  archer.hp = archer.maxHp * 0.1;
  assert(assess().unsafe, cls + ' preserves critical retreat');
  archer.hp = archer.maxHp;
  c.line = () => false;
  assert(assess().unsafe, cls + ' requires a clear hero-to-target line');
  console.log('PASS commitment, obstruction and retreat', cls, limit);
}
