'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const g = new Campaign('normal', 'ranger', () => .91);
const z = g.zone();
const actor = (id, flags = {}) => ({
  id, type: 'mob', form: 'normal', species: 'skeleton', aggro: true,
  x: 1200, y: 1200, hp: 100, maxHp: 100, ...flags,
});
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-8, actual + ' vs ' + expected);
const unit = actor('unit'), ring = actor('ring', {form:'ringleader'}),
  cap = actor('cap', {captain:true}), peer = actor('peer', {roomCaptain:true}),
  boss = actor('boss', {type:'boss'}), crown = actor('true', {type:'boss',form:'true'});
z.enemies = [unit, ring];
close(g.enemyPursuitSpeed(unit), 201.25);
z.enemies.push(cap, peer);
close(g.enemyPursuitSpeed(unit), 221.375);
close(g.enemyPursuitSpeed(ring), 221.375);
close(g.enemyPursuitSpeed(cap), 201.25);
z.enemies.push(boss);
close(g.enemyPursuitSpeed(unit), 241.5);
close(g.enemyPursuitSpeed(cap), 221.375);
close(g.enemyPursuitSpeed(boss), 166.75);
z.enemies.push(crown);
close(g.enemyPursuitSpeed(unit), 261.625);
close(g.enemyPursuitSpeed(boss), 183.425);
close(g.enemyPursuitSpeed(crown), 166.75);
for (const [leader, radius] of [[cap,600],[boss,600],[crown,800]]) {
  z.enemies = [unit, leader];
  g.withEnemyLeaderAuraFrame(() => {
    leader.x = unit.x + radius;
    close(g.enemyPursuitSpeed(unit), 221.375);
    leader.x += .01;
    close(g.enemyPursuitSpeed(unit), 201.25);
    leader.x = unit.x;
    leader.hpTarget = 0;
    close(g.enemyPursuitSpeed(unit), 221.375);
    delete leader.hpTarget;
    leader.hp = 0;
    close(g.enemyPursuitSpeed(unit), 201.25);
    leader.hp = 100;
    leader.returning = 1;
    close(g.enemyPursuitSpeed(unit), 201.25);
    leader.returning = 0;
  });
}
for (const [flags, duration] of [[{},2.4],[{ranged:true},1.2],[{captain:true},1.2],[{summon:true},1.2]]) {
  const e = actor('chaser', flags);
  z.enemies = [e, cap, boss];
  g.s.time = 10;
  g.tryEnemyMovementBurst(e, true);
  close(e.pursuitBurst, duration);
  e.pursuitBurst = 0;
  g.s.time = 10 + duration + 1.49;
  g.tryEnemyMovementBurst(e, true);
  assert.equal(e.pursuitBurst, 0, 'overlap cannot shorten recovery further');
  g.s.time = 10 + duration + 1.5;
  z.enemies = [e];
  g.tryEnemyMovementBurst(e, true);
  assert.equal(e.pursuitBurst, 0, 'no retained cooldown discount');
  z.enemies.push(boss);
  g.tryEnemyMovementBurst(e, true);
  close(e.pursuitBurst, duration);
}
console.log('PASS leader pursuit aura, ranks, radii and live burst recovery');
