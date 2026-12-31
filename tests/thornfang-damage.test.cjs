'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const game = new Campaign('normal', 'ranger', () => 0.9);
game.hero.level = 2;
game.s.valeFieldAwakened = true;
const boss = game.zone().enemies.find(u => u.family === 'thorn' && u.type === 'boss');
const saved = game.snapshot();
const old = saved.zones.vale.enemies.find(u => u.id === boss.id);
old.damage = old.baseDamage = 10;
for (let i = 0, snapshot = saved; i < 2; i++) {
  const restored = Campaign.restore(snapshot);
  const e = restored.zone().enemies.find(u => u.family === 'thorn' && u.type === 'boss');
  assert.equal(e.id, boss.id);
  assert.deepEqual([e.baseDamage, e.damage, e.maxHp], [15, 15, 1200]);
  snapshot = Campaign.storageSnapshot(restored.snapshot());
}
assert.equal(game.bossEnemy(game.boss('thorn'), 'true', boss.home).baseDamage, 18.75);
assert.deepEqual([boss.baseDamage, boss.maxHp, game.enemyBaseArmor(boss)], [15, 1200, 18]);
const z = game.zone();
z.props = [];
z.buildings = [];
game.s.party = [];
game.s.mercyTime = 0;
game.line = game.clearSegment = () => true;
game.blocked = () => false;
const hits = [];
game.hitParty = (u, damage) => { hits.push(damage); return true; };
for (let index = 0; index < 4; index++) {
  const e = game.bossEnemy(game.boss('thorn'), 'normal', {x: 1000, y: 1500});
  e.aggro = true;
  z.enemies = [e];
  Object.assign(game.hero, {x: 1080, y: 1500});
  e.telegraph = game.buildBossAttack(e, index, game.hero, false).first;
  if (index < 2) assert.equal(e.telegraph.radius, [350, 158.7][index]);
  game.resolveAttack(e);
  for (let step = 0; e.motion && step < 50; step++) game.advanceMotion(e, 0.05);
}
assert.deepEqual(hits.map(d => +d.toFixed(8)), [35, 79.5, 44]);
assert.deepEqual(z.enemies.filter(u => u.summon).map(u => u.baseDamage), [8, 8, 8]);
assert.equal(Campaign.rules.balance.companions.charmHeritage.wolf.multiplier, 0);
console.log('PASS Thornfang impacts, pups, defenses, legacy restore and compact reload');
