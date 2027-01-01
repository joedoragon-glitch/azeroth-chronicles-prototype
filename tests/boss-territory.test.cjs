'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

for (const zone of ['vale', 'crypt']) {
  const g = new Campaign('normal', 'ranger', () => 0.45);
  completeFieldOpening(g);
  if (zone === 'crypt') assert(g.enter(zone));
  assert.equal(g.isDungeon(), zone === 'crypt');
  // Isolate the territory check from cover, patrol routes and attack range.
  g.line = () => true;
  const e = g.bossEnemy(g.boss('mire'), 'normal', { x: 400, y: 1000 });
  g.zone().enemies = [e];
  Object.assign(e, { home: { x: 400, y: 1000 }, x: 1300, y: 1000,
    aggro: true, tauntUntil: g.s.time + 10 });
  assert.equal(g.enemyTargetTerritory(e), 1000, zone);
  assert.equal(g.tacticalDefenderTerritory(e), zone === 'crypt' ? 650 : 700);
  for (const distance of [1001, 1000]) {
    Object.assign(g.hero, { x: e.home.x + distance, y: e.home.y });
    const allowed = distance === 1000;
    assert.equal(g.tacticalRogueLeashAllows(e, g.hero, g.enemyTargetTerritory(e)), allowed);
    assert.equal(g.enemyTauntTargetAllowed(e), allowed);
    assert.equal(g.rainTargetAllowed(e, g.chargedEncounterSnapshot()), allowed);
    assert.equal(!!g.damage(e, 5, 'hero'), allowed);
  }
  g.s.party = [];
  g.s.mercyTime = 0;
  g.updateEnemies(1 / 60);
  assert(e.aggro && !e.returning, 'still engaged at 1,000 in ' + zone);
  g.hero.x++;
  g.updateEnemies(1 / 60);
  assert(e.returning, 'return starts at 1,001 in ' + zone);
  const target = g.targetHp(e);
  assert(target < e.maxHp);
  g.disengage(e, 1);
  assert.equal(g.targetHp(e), target, 'territory preserves pending damage');
  assert.equal(g.enemyTargetTerritory({ fieldCaptain: true }), 900);
  assert.equal(g.enemyTargetTerritory({}), 500);
}
console.log('PASS field and dungeon boss territory, taunt, Arrow Rain and damage');
