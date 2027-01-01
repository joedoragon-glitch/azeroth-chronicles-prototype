'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const random = () => .74;

for (const zone of ['crypt', 'supply-highlands']) {
  const g = new Campaign('normal', 'ranger', random);
  g.enter(zone);
  const e = g.zone().enemies.find(u => u.type === 'boss' || u.roomCaptain);
  const leader = game => game.zone().enemies.find(u => u.id === e.id);
  e.hp = e.maxHp * .38;
  const wound = e.hp;
  Object.assign(e, { aggro:true, healCd:5, supportHealCd:4, cd:3, noProgress:11.99 });
  if (e.roomCaptain) assert(g.triggerCaptainPhase(e));
  const phase = e.captainPhase;
  g.pinShadow(e, 8);
  assert(g.shadowPinned(e));
  // Even a requested recovery cannot treat a currently controlled actor as stuck.
  g.disengage(e, .2, null, false, true);
  g.disengage(e, .9);
  assert.equal(e.hp, wound);
  assert.equal(e.captainPhase, phase);
  assert.equal(e.noProgress, 0);
  assert.equal(e.supportHealCd, 4);
  assert.equal(e.healCd, 5);
  assert(!e.aggro && !e.returning && !e.telegraph && !e.motion);
  g.die();
  assert.equal(g.zoneId, zone);
  assert.equal(leader(g), e);
  assert.equal(e.hp, wound);
  assert.equal(e.captainPhase, phase);
  assert.equal(e.supportHealCd, 4);
  const resumed = Campaign.restore(Campaign.storageSnapshot(g.snapshot()), random);
  const saved = leader(resumed);
  assert.equal(saved.hp, wound);
  assert.equal(saved.captainPhase, phase);
  assert.equal(saved.supportHealCd, 4);
  resumed.applyHpGain(saved, 5);
  assert.equal(saved.hp, wound + 5);
  resumed.die();
  assert.notEqual(resumed.zoneId, zone);
  resumed.enter(zone);
  assert.equal(leader(resumed).hp, leader(resumed).maxHp);
  g.disengage(e, .1, null, false, true);
  g.disengage(e, 1);
  assert.equal(e.hp, e.maxHp);
}
console.log('PASS boss and room captain control, cooldowns, healing, retry, save and full restart');

// Same obstacle, two outcomes. The route planner must fail after control ends.
{
  const g = new Campaign('normal', 'ranger', random);
  g.enter('crypt');
  const z = g.zone(), e = z.enemies.find(u => u.type === 'boss');
  z.enemies = [e];
  g.s.party = [];
  g.s.mercyTime = 0;
  const center = g.safe(900, 900), wound = e.maxHp * .72;
  Object.assign(e, center, {home:center, aggro:true, cd:99, healCd:99,
    summonCd:99, hp:wound, basicCd:99});
  Object.assign(g.hero, g.safe(center.x + 430, center.y));
  for (let i = 0; i < 32; i++) {
    const a = i * Math.PI / 16;
    z.props.push({id:'sealed-' + i, x:center.x + 90 * Math.cos(a),
      y:center.y + 90 * Math.sin(a), r:38});
  }
  assert(!g.clearSegment(e, g.hero));
  for (let i = 0; i < 140; i++) {
    if (i % 70 === 0) g.pinShadow(e, 8);
    g.s.time += .1;
    g.updateEnemies(.1);
    assert(g.shadowPinned(e) && e.aggro && !e.returning);
    assert.equal(e.noProgress, 0);
    assert.equal(e.hp, wound);
  }
  for (let i = 0; i < 150 && !e.returning; i++) {
    g.s.time += .1;
    g.updateEnemies(.1);
  }
  assert(e.returning && e.noProgress >= 12 && g.failedLeaderRoute(e, g.hero));
  g.disengage(e, 1);
  assert.equal(e.hp, e.maxHp);
}
console.log('PASS chained Shadow Pins versus confirmed failed pursuit');
