'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
Campaign.enableRoguePlaytest();

// Keep the normal encounter and damage handlers. Only advance song effects
// so that unrelated movement and automatic attacks cannot mask HP changes.
function opening(slot, kind, timing) {
  const g = new Campaign('normal', 'rogue', () => .99);
  g.s.valeFieldAwakened = true;
  g.s.mercyTime = 0;
  const h = g.hero;
  Object.assign(h, { x: 1200, y: 1000, hp: h.maxHp / 2 });
  h.skills[slot - 1] = 1;
  const ally = g.unit('soldier', 1210, 1000);
  ally.hp = ally.maxHp / 2;
  g.s.party = [ally];
  const mob = x => g.makeEnemy(
    { species: 'goblin', name: 'Guard', level: 1, hp: 1000, damage: 1, gold: 0, xp: 0 },
    { x, y: 1000 },
  );
  const target = kind === 'field' || kind === 'room'
    ? Object.assign(mob(1310), kind === 'field'
      ? { captain: true, fieldCaptain: true, captainProfile: 'frontier-overseer' }
      : { roomCaptain: true, captainProfile: 'supply-vale' })
    : g.bossEnemy(g.boss('thorn'), kind, { x: 1310, y: 1000 });
  const ordinary = mob(1270);
  g.zone().enemies = [target, ordinary];
  if (timing === 'engaged') assert(g.damage(target, 1, 'hero'));
  const receipt = g.chargedEncounterSnapshot();
  if (timing === 'late') assert(g.damage(target, 1, 'hero'));
  assert.equal(g.invalidChargedOpener(target, receipt), timing !== 'engaged');
  const hp = target.hp, heroHp = h.hp, allyHp = ally.hp;
  assert(g.cast(slot, target.id, timing !== 'tap', receipt));
  for (let step = 0; step < 40; step++) {
    g.s.time += .1;
    g.tickRogueStations();
    g.advanceRogueMending(.1);
    for (const e of [target, ordinary]) g.tickRogueEnemyDot(e, .1);
  }
  if (slot === 4) {
    assert(h.hp > heroHp && ally.hp > allyHp, 'Mending reaches both recipients');
    assert(g.rogueEnemyHealingFactor(target) < 1, 'non-damage healing suppression remains');
  }
  assert(ordinary.hp < ordinary.maxHp, 'other targets take their own damage');
  const label = [slot, kind, timing].join(' ');
  if (slot === 5 || timing === 'engaged' || timing === 'tap')
    assert(target.hp < hp, label);
  else assert.equal(target.hp, hp, label);
}
for (const kind of ['normal', 'true', 'field', 'room']) {
  for (const slot of [4, 8]) {
    for (const timing of ['late', 'engaged', 'tap']) opening(slot, kind, timing);
  }
  opening(5, kind, 'late');
}
for (const slot of [4, 5, 8]) opening(slot, 'normal', 'passive');
console.log('PASS 31 Rogue openings, including passive Thornfang, late aggro and Mending');
