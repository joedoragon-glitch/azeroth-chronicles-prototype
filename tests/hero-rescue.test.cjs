'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const make = (options = {}) => new C('normal', 'ranger', () => 0.4, options);
function lethal(u) {
  u.hp = 1;
  u.hpTarget = 0;
}
function ticks(g, count) {
  for (let i = 0; i < count; i++) g.tick(0.1, { x: 1, y: 0 });
}
for (const dungeon of [false, true]) {
  const g = make({ nightmare: true, succession: true });
  g.hero.gold = 120;
  assert(g.buyRecoveryCredit());
  assert(g.buyRecoveryCredit());
  if (dungeon) g.enter('crypt');
  const [leader, healer] = g.s.party;
  healer.healCd = 8;
  lethal(g.hero);
  ticks(g, 1);
  assert.equal(g.heroRescue.leader, leader);
  assert.equal(g.heroRescue.healer, healer);
  assert.equal(g.hero.hp, 0);
  assert(!g.combatTargets(true).includes(g.hero));
  assert.throws(() => g.snapshot(), /rescue/);
  const attempt = g.heroRescue;
  lethal(leader);
  lethal(healer);
  ticks(g, 1);
  assert.equal(g.heroRescue, attempt);
  assert.equal(attempt.elapsed, 0.2);
  assert.equal(g.s.companionCareRequests.credits, 0);
  assert.equal(leader.hp, leader.maxHp);
  assert.equal(healer.hp, healer.maxHp);
  assert.equal(g.hero.x, leader.x);
  assert.equal(g.hero.y, leader.y);
  for (let i = 0; i < 40 && g.heroRescue; i++) ticks(g, 1);
  assert(!g.heroRescue);
  assert.equal(g.hero.hp, 0.3 * g.hero.maxHp);
  assert.equal(g.hero.gold, 40);
  assert.equal(g.s.statistics.deaths, 0);
  assert(!g.s.challenge.pending);
  assert.equal(C.restore(g.snapshot()).s.companionCareRequests.credits, 0);
}
{
  const g = make(), [a,b] = g.s.party;
  const next = g.unit('soldier', a.x, a.y);
  g.s.party.push(next);
  lethal(g.hero);
  ticks(g, 1);
  assert.equal(g.heroRescue.leader, a);
  lethal(a);
  ticks(g, 1);
  assert.equal(g.heroRescue.leader, next);
  lethal(b);
  ticks(g, 1);
  assert(!g.heroRescue);
  assert.equal(g.s.statistics.deaths, 1);
  assert(g.hero.hp > 0);
}
{
  const g = make({ succession: true });
  g.s.party[1].active = false;
  lethal(g.hero);
  ticks(g, 1);
  assert(!g.heroRescue);
  assert(g.s.challenge.pending);
  assert.equal(g.s.statistics.deaths, 1);
}
{
  const g = make();
  g.enter('crypt');
  const [leader] = g.s.party;
  const e = g.zone().enemies.find(e => e.type === 'mob' && !e.neutral);
  g.zone().enemies = [e];
  const start = {x:leader.x, y:leader.y};
  Object.assign(e, {x:leader.x+95, y:leader.y, aggro:true, damage:1});
  lethal(g.hero);
  ticks(g, 1);
  assert.equal(g.heroRescue.safe, 0);
  assert(Math.hypot(leader.x-start.x, leader.y-start.y) > 0);
  for (let i=0; i<149 && g.heroRescue; i++) ticks(g,1);
  assert.equal(g.hero.hp, g.hero.maxHp * 0.3);
  assert.equal(g.s.statistics.deaths, 0);
}
{
  const g = make();
  g.enter('crypt');
  lethal(g.hero);
  ticks(g, 1);
  const [a,b] = g.s.party;
  const foe = g.zone().enemies.find(e => e.hp && !e.neutral);
  Object.assign(foe, {x:a.x, y:a.y, aggro:true});
  for (let i = 0; i < 148; i++) g.settleHeroRescue(0.1);
  assert(g.heroRescue);
  g.settleHeroRescue(0.1);
  assert(!g.heroRescue);
  assert.equal(g.s.statistics.deaths, 1);
  assert.equal(g.s.lastDungeonDeathAt, g.s.time);
  assert.equal(g.zoneId, 'crypt');
  assert(a.hp && b.hp);
}
{
  const g = make(), [,healer] = g.s.party;
  g.hero.hp = 0;
  healer.keeperHeld = 'captor';
  g.finishPartyDeath(g.hero);
  assert(g.heroRescue);
  g.settleHeroRescue(2);
  assert.equal(g.heroRescue.safe, 0);
  assert(!g.healCompanionCasters().includes(healer));
  healer.keeperHeld = null;
  ticks(g, 20);
  assert.equal(g.hero.hp, g.hero.maxHp * 0.3);
  assert.equal(g.s.statistics.deaths, 0);
}
console.log('PASS rescue, prepaid pair, succession, leadership, dungeon withdrawal and timeout');
