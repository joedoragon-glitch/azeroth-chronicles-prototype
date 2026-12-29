'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const fresh = () => new Campaign('normal', 'paladin', () => .37);
const pack = g => g.zone().enemies.filter(e => e.pack === 'vale-pack-2');
const defeat = (g, e) => { e.hp = 0; g.kill(e); };
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

{
  let g = fresh();
  let [a, b, survivor] = pack(g);
  defeat(g, a);
  g.updatePacks(20);
  defeat(g, b);
  g.updatePacks(15);
  const home = { ...a.home };
  const reward = [a.gold, a.xp];
  g = Campaign.restore(g.snapshot(), () => .37);
  [a, b, survivor] = pack(g);
  const saved = { ...survivor };
  g.updatePacks(24.99);
  assert.equal(a.hp, 0);
  g.updatePacks(.01);
  assert.equal(a.hp, a.baseHp);
  assert(!a.deathPaid && !a.aggro && !a.heroParticipated);
  assert.deepEqual(a.home, home);
  assert.deepEqual([a.gold, a.xp], reward);
  assert.deepEqual(survivor, saved);
  assert.equal(b.hp, 0);
  survivor.aggro = true;
  g.updatePacks(19.99);
  assert.equal(b.hp, 0);
  g.updatePacks(.01);
  assert(b.hp > 0 && survivor.aggro, 'a packmate still fighting does not delay the return');
  assert(distance(b, g.hero) >= 350);
  defeat(g, b);
  const away = { x: g.hero.x, y: g.hero.y };
  Object.assign(g.hero, b.home);
  g.updatePacks(60);
  assert.equal(b.hp, 0, 'hero clearance still applies during combat');
  Object.assign(g.hero, away);
  g.updatePacks(.24);
  assert.equal(b.hp, 0);
  g.updatePacks(.01);
  assert(b.hp > 0 && survivor.aggro && distance(b, g.hero) >= 350);
  assert.equal(Object.keys(g.zone().packTimers).length, 0);
}

{
  const g = fresh(), [a, b] = pack(g);
  defeat(g, a);
  defeat(g, b);
  g.zone().packTimers[a.pack] = 47;
  const restored = Campaign.restore(g.snapshot(), () => .37);
  restored.updatePacks(12.99);
  assert(pack(restored).slice(0, 2).every(e => !e.hp));
  restored.updatePacks(.01);
  assert(pack(restored).every(e => e.hp > 0));
  assert.deepEqual(Object.keys(restored.zone().packTimers), []);
}

{
  const g = fresh(), z = g.zone(), [e] = pack(g);
  const home = { ...e.home };
  defeat(g, e);
  let calls = 0;
  const place = g.ordinaryRespawnPoint.bind(g);
  g.ordinaryRespawnPoint = (...args) => { calls++; return place(...args); };
  Object.assign(g.hero, home);
  for (let frame = 0; frame < 62 * 60; frame++) g.updatePacks(1 / 60);
  assert.equal(calls, 9); // At 60 seconds, then four retries per second.
  assert.equal(e.hp, 0);
  Object.assign(g.hero, { x: 120, y: 140 });
  Object.assign(g.s.party[0], home);
  const clear = g.clearSegment;
  g.clearSegment = () => false;
  g.updatePacks(.25);
  assert.equal(calls, 10);
  assert.equal(e.hp, 0);
  g.clearSegment = clear;
  const positions = new Set();
  let seed = 42;
  g.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let n = 0; n < 12; n++) {
    if (n) defeat(g, e);
    g.updatePacks(n ? 60 : .25);
    assert(e.hp > 0);
    assert.deepEqual(e.home, home);
    assert(distance(e, home) <= 150 && distance(e, g.hero) >= 350);
    assert(!g.blocked(e.x, e.y, z.id, g.actorRadius(e)));
    assert(g.clearSegment(home, e, g.actorRadius(e)));
    positions.add(e.x);
  }
  assert(positions.size > 1);
}

{
  const g = fresh(), [e] = pack(g);
  defeat(g, e);
  Object.assign(g.hero, e.home);
  g.updatePacks(60);
  g.updatePacks(.10);
  const restored = Campaign.restore(g.snapshot(), () => .37);
  Object.assign(restored.hero, { x: 120, y: 140 });
  restored.updatePacks(.14);
  assert.equal(pack(restored)[0].hp, 0, 'reload preserves the remaining retry delay');
  restored.updatePacks(.01);
  assert(pack(restored)[0].hp > 0, 'blocked return succeeds at 0.25 seconds across reload');
}

{
  // Force a first candidate 75 units from home, on the far side of the hero.
  const g = fresh(), [e] = pack(g);
  const z = { ...g.zone(), enemies: [e] };
  g.blocked = () => false;
  g.clearSegment = () => true;
  const sample = [0, .25];
  g.random = () => sample.shift() ?? 0;
  Object.assign(g.hero, { x: e.home.x - 275, y: e.home.y });
  const p = g.ordinaryRespawnPoint(e, z);
  assert.equal(distance(p, g.hero), 350);
  g.hero.x++;
  sample.push(0, .25);
  const q = g.ordinaryRespawnPoint(e, z);
  assert(!q || distance(q, g.hero) >= 350);
}
{
  const g = fresh(), [e] = pack(g);
  defeat(g, e);
  g.updatePacks(30);
  g.enter('crypt');
  const guard = g.zone().enemies.find(u => u.guard);
  defeat(g, guard);
  g.updatePacks(120);
  assert.equal(guard.hp, 0, 'main dungeon guardians never renew through ordinary timers');
  g.enter('vale');
  g.updatePacks(29);
  assert.equal(e.hp, 0, 'time in another zone does not advance the clock');
  g.updatePacks(1);
  assert(e.hp > 0);
}

console.log('PASS staggered ordinary renewal, legacy timers, combat, placement, retry and hero clearance');
