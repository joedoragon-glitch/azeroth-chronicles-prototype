'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const profiles = C.rules.roomCaptains;
const crag = 'supply-highlands';
const close = (a, b) => assert(Math.abs(a - b) < 1e-7, a + ' != ' + b);
function lane(id, mode = 'normal') {
  const g = new C(mode, 'paladin', () => 0.91);
  completeFieldOpening(g);
  g.skipTutorial();
  if (id !== 'vale-mason') g.enter(id === 'frontier-overseer' ? 'frontier' : id);
  const z = g.zone(),
    e = z.enemies.find((u) => u.captainProfile === id && u.captain);
  assert(e);
  g.s.mercyTime = 0;
  g.s.time = 30;
  g.s.party = [];
  z.enemies = [e];
  g.zone = () => z;
  g.syncTreasuryRecovery = () => {};
  Object.assign(g.hero, { x: e.x - 55, y: e.y, hp: 100000, maxHp: 100000, immune: 0 });
  g._tacticalRogueNext = new Map([[e.id, Infinity]]);
  const step = () => {
    g.s.time += 0.05;
    g.updateEnemies(0.05);
  };
  return { g, e, step };
}
// Run the actual AI including complete sequences, aim, motion and fallback.
// Change only the seeded draw. Check recovery at every exit and the next selection.
for (const mode of ['normal', 'nightmare']) {
  for (const [id, p] of Object.entries(profiles)) {
    const { g, e, step } = lane(id, mode);
    assert(!('specialCooldown' in p));
    const seen = new Set();
    const finish = g.finishCaptainSpecial,
      start = g.startCaptainAttack;
    let committed,
      readyAt = 0,
      seed = 12;
    g.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    g.startCaptainAttack = function (u, ...args) {
      if (u === e) {
        assert(!committed, id + ' did not finish ' + committed?.name);
        assert(g.s.time + 1e-7 >= readyAt, id + ' repeated early');
      }
      const ok = start.call(this, u, ...args);
      if (u === e && ok) {
        assert(!u.specialCd);
        committed = p.attacks[e.lastCaptainAttack];
      }
      return ok;
    };
    g.finishCaptainSpecial = function (u, a) {
      if (u === e) {
        assert(committed && !u.telegraph && !u.motion);
        close(a.recovery, committed.recovery);
        finish.call(this, u, a);
        close(u.cd, committed.recovery);
        readyAt = g.s.time + u.cd;
        seen.add(committed.name);
        committed = null;
      } else finish.call(this, u, a);
    };
    for (let i = 0; i < 3000 && seen.size < p.attacks.length; i++) {
      step();
      if (i === 0) assert(e.telegraph?.captainSkill, id + ' can respond immediately');
    }
    assert.deepEqual(seen, new Set(p.attacks.map((a) => a.name)), id);
    console.log('PASS', mode, id, seen.size);
  }
}
// Crag: commit A, B, A, A. Keep fixed draws local to the weighted selector.
{
  const { g, e, step } = lane(crag);
  const times = [],
    ids = [],
    start = g.startCaptainAttack;
  g.startCaptainAttack = function (u, ...args) {
    const random = g.random;
    g.random = () => [0.3, 0.8, 0.3, 0.3][times.length];
    const ok = start.call(this, u, ...args);
    g.random = random;
    if (ok) {
      times.push(g.s.time);
      ids.push(e.lastCaptainAttack);
    }
    return ok;
  };
  for (let i = 0; i < 200 && times.length < 4; i++) step();
  assert.deepEqual(ids, [1, 2, 1, 1]);
  for (let i = 1; i < 4; i++) {
    const delay = times[i] - times[i - 1];
    const expected = 0.9 + profiles[crag].attacks[ids[i - 1]].recovery;
    assert(delay >= expected - 1e-7 && delay <= expected + 0.101, 'frame quantization ' + delay);
  }
  g.finishDisengage(e);
  assert(!e.cd && !e.specialCd);
  step();
  assert(e.telegraph?.captainSkill);
  console.log(
    'PASS Crag first warnings',
    times.slice(0, 4).map((t) => (t - times[0]).toFixed(2)),
  );
}
for (const critical of [true, false]) {
  const g = new C('normal', 'mage', () => 0.91);
  g.enter(crag);
  const e = g.zone().enemies.find((u) => u.captain);
  Object.assign(e, {
    cd: 0.6,
    specialCd: 2.4,
    dizzyDebt: { cd: 0.2, specialCd: 0.4 },
    controlRolls: { specialCd: { critical, chance: 0.25 } },
  });
  const restore = (c) => C.restore(JSON.parse(JSON.stringify(C.exportSnapshot(c.snapshot()))));
  const c = restore(restore(g)),
    u = c.zone().enemies.find((x) => x.id === e.id);
  close(u.cd, 0.6);
  assert(!u.specialCd && !u.dizzyDebt.specialCd);
  close(u.dizzyDebt.cd, 0.2);
  assert(!c.ordinaryReady(u, 'cd'));
  assert.equal(c.consumeControlRoll(u.id, 'world/captain/test').critical, critical);
  assert.equal(c.consumeControlRoll(u.id, 'world/captain/test'), null);
  assert.equal(e.specialCd, 2.4);
}
console.log('PASS captain recovery and prior v5 pending success/failure');
// Selective interruption allows an alternative immediately. Ordinary interruption
// and Dizzy cannot silently switch back to a second recovery clock.
{
  const { g, e, step } = lane(crag);
  step();
  const first = e.telegraph;
  assert(g.interruptEnemyAction(e, first, null, 0.5, 4.5));
  assert(g.magePlanSuppressed(e, profiles[crag].attacks[first.index]));
  step();
  assert(e.telegraph && e.telegraph.index !== first.index);
  assert(g.interruptEnemyAction(e, e.telegraph, null, 0.5));
  close(e.cd, 0.5);
  assert(!e.specialCd);
  for (let i = 0; i < 9; i++) step();
  assert(!e.telegraph);
  e.cd = 0.25;
  assert(g.applyConcussion(e, 0.5, true));
  e.controlRolls = { cd: { critical: true, chance: 0.5 } };
  step();
  assert(!e.telegraph);
  close(e.cd, 0.25);
  e.cd = 0;
  step();
  assert(e.telegraph?.captainSkill && !e.controlRolls.specialCd);
}
{
  const { g, e, step } = lane(crag);
  e.cd = 0.8;
  e.rematchTier = 2;
  e.hp = e.maxHp * 0.5;
  assert(g.triggerCaptainPhase(e));
  close(e.cd, 0.15);
  g.finishCaptainSpecial(e, profiles[crag].attacks[0]);
  close(e.cd, 1.25 * 0.75 * 0.76);
  const line = g.line;
  g.line = () => false;
  for (let i = 0; i < 20; i++) step();
  assert(!e.telegraph && !e.cd);
  g.line = line;
  step();
  assert(e.telegraph?.captainSkill);
}
// Ridge Tyrant's native release remains at a quarter of his attack recovery.
{
  const { g, e, step } = lane(crag);
  const ridge = g.bossEnemy(g.boss('ridge'), 'normal', { x: e.x, y: e.y });
  g.zone().enemies = [ridge];
  g.engage(ridge, true, false);
  assert(g.startAttack(ridge, g.hero, 0));
  const attack = ridge.telegraph;
  attack.timer = 0.01;
  step();
  close(ridge.cd, attack.recovery * 0.25);
}
console.log('PASS interruption, Concussion, rematch, visibility and Ridge control');
