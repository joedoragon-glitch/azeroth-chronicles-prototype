'use strict';
const assert = require('node:assert/strict');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const Campaign = require('../src/prototype/engine.js');
const Visuals = require('../src/prototype/combat-visuals.js');
const near = (a, b) => assert(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
const Critical = require('../src/prototype/critical-executions.js');
const Levels = require('../src/prototype/critical-levels.js');
const Native = require('../src/prototype/critical-party-native.js');
function attach(g, roll = 0, tuning = Levels.createTuning()) {
  let rolls = 0;
  const session = Native.createSession(Critical, Levels, {
    enabled: true,
    tuning,
    stream: { next() { rolls++; return roll; } },
  });
  g._criticalPartyNative = session; // explicit in-test only, no prototype patch
  return { session, count: () => rolls };
}

function arena(rank = 8, count = 0) {
  const g = new Campaign('normal', 'mage', () => 0.95);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  const h = g.hero;
  Object.assign(h, { x: 500, y: 1200, order: null, hp: 1000, maxHp: 1000, level: 32 });
  h.skills.fill(rank);
  g.s.party = [];
  const foes = Array.from({ length: count }, (_, i) =>
    g.makeEnemy({ species: 'goblin', name: 'Relay', level: 1, hp: 100000,
      damage: 1, xp: 0, gold: 0 }, { x: 570 + i * 100, y: 1200 }));
  Object.assign(g.zone(), { enemies: foes, props: [], buildings: [], npcs: [] });
  g.line = () => true;
  g.rollSkillBlock = () => 0.99;
  return { g, h, foes };
}

for (let rank = 1; rank <= 8; rank++) {
  const { g, h } = arena(rank);
  assert(!g.cast(8, null, true));
  assert(g.cast(8, null, false));
  const water = g.activeWaterball();
  near(water.until - g.s.time, 5 + 0.5 * (rank - 1));
  near(water.dizzy, 1.5 + 0.1 * (rank - 1));
  near(h.cd[7], 18);
  near(h.chargedCd[7], 0);
  assert(g.beginPartyCharge(h, 7));
  g.hitParty(h, 400, 0, null, true);
  near(g.targetHp(h), 1000 - 400 * (0.60 - 0.03 * (rank - 1)));
  assert(!g.partyChargeState(h).interrupted);
  g.applyConcussion(h, 0.4);
  assert(g.concussionActive(h));
  assert(!g.partyChargeState(h).interrupted);
  g.clearPartyCharge(h);
  g.s.time = water.until;
  assert.equal(g.activeWaterball(), null);
  h.concussion = 0;
  assert(g.beginPartyCharge(h, 7));
  g.hitParty(h, 400, 0, null, true);
  assert(g.partyChargeState(h).interrupted);
}

// Compare identical lightning and water paths, including every interception.
for (const charged of [false, true]) {
  const cap = charged ? 5 : 3;
  for (let stop = 0; stop <= cap; stop++) {
    let lightning;
    for (const wet of [false, true]) {
      const { g, h, foes } = arena(8, cap + 1);
      if (wet) assert(g.cast(8, null, false));
      let rolls = 0;
      g.rollSkillBlock = () => rolls++ === stop ? 0 : 0.99;
      assert(g.cast(7, foes[0].id, charged));
      const cue = Visuals.queue(g.effects, g, []).find(f => f.stage === 'chain');
      assert.equal(!!cue.water, wet);
      if (wet) assert.equal(cue.motif, 'jet');
      near(h.cd[6], charged ? 0 : 12);
      near(h.chargedCd[6], charged ? 18 : 0);
      const hp = foes.map(e => g.targetHp(e));
      if (wet) assert.deepEqual(hp, lightning);
      else lightning = hp;
      foes.forEach((e, i) => {
        const stacks = !wet || i >= cap || i > stop ? 0 : i === stop ? cap - stop - 1 : 1;
        assert.equal(e.dizzyStacks || 0, stacks);
        near(e.dizzy || 0, stacks ? 2.45 : 0);
        assert(!e.slow);
      });
    }
  }
}
{
  const { g, foes: [e] } = arena(1, 1);
  assert(g.cast(8, null, false));
  g.rollSkillBlock = () => 0;
  assert(g.cast(7, e.id, true));
  assert(!e.dizzy);
  near(100000 - g.targetHp(e), 0.25 * g.enemyDamageAfterArmor(e, 9 * g.power()));
  g.rollSkillBlock = () => 0.99;
  assert(g.cast(7, e.id, false));
  near(e.dizzy, 1.75);
  assert(g.cast(8, e.id, true));
  assert(g.activeWaterball());
  near(g.hero.chargedCd[7], 25);
}
{
  const { g, foes: [e] } = arena(8, 1);
  e.cd = e.summonCd = 10;
  for (let i = 0; i < 6; i++) g.applyDizzy(e, 2.2);
  e.dizzy = 0.1;
  g.applyDizzy(e, 2.2);
  near(e.dizzy, 2.45);
  assert.equal(e.dizzyStacks, 6);
  near(e.cd, 10 + 6 * 2.45 * 0.15);
  near(e.summonCd, 10);
  for (let i = 0; i < 50; i++) g.updateEnemies(0.05);
  assert(!e.dizzy && !e.dizzyStacks);
}
{
  const { g } = arena();
  attach(g);
  assert(g.cast(8, null, false));
  near(g.activeWaterball().until - g.s.time, 9.9);
}
// The same treatment spans impact and expiry. Suppression is evaluated once per dose.
for (const rank of [1, 8]) {
  const { g, foes: [e] } = arena(rank, 1);
  e.hp = 50000;
  e.oathHeals = [{remaining: 300, seconds: 3}];
  g.skillBlocks = () => false;
  g.advanceOathHeals(e, 1);
  near(g.targetHp(e), 50100);
  assert(g.cast(6, e.id, true));
  const before = g.targetHp(e);
  g.advanceOathHeals(e, 1);
  near(g.targetHp(e) - before, rank === 1 ? 70 : 0);
  g.s.time += rank === 1 ? 3 : 6.5;
  const after = g.targetHp(e);
  g.advanceOathHeals(e, 1);
  near(g.targetHp(e) - after, 100);
  assert(!e.dizzy);
}
console.log('PASS Waterball ranks, charge protection, independent casts, water interception and Dizzy');
