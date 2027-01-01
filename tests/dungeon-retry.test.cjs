'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const random = () => 0.73;
const ids = [...C.dungeonIds, ...[...C.rules.supplyRooms, ...C.rules.sideDungeons].map(d => d.id)];
const point = u => [u.x, u.y];
function defeat(g) {
  const deaths = g.s.statistics.deaths;
  // Exercise the defeat boundary after the rescue opportunity has failed.
  for (const u of g.activeParty()) u.hp = 0;
  Object.assign(g.hero, { hp: 1, hpTarget: 0 });
  g.tick(0.1);
  assert.equal(g.s.statistics.deaths, deaths + 1);
}
for (const mode of ['normal', 'nightmare']) {
  for (const id of ids) {
    const g = new C(mode, 'ranger', random);
    g.enter(id);
    const entrance = point(g.hero);
    const party = g.activeParty();
    const leader = g.zone().enemies.find(e => e.type === 'boss' || e.roomCaptain);
    const guard = g.zone().enemies.find(e => e !== leader && !e.neutral);
    guard.heroParticipated = true;
    guard.hp = 0;
    g.kill(guard);
    const deadline = guard.respawn;
    if (leader) Object.assign(leader, { hp: 30, hpTarget: 10, aggro: true });
    Object.assign(g.hero, { x: guard.x, y: guard.y, gold: 100 });
    party[0].hp = 0;
    Object.assign(party[1], { hp: 4, hpTarget: 0 });
    defeat(g);
    assert.equal(g.zoneId, id);
    assert.deepEqual(point(g.hero), entrance);
    assert.match(g.notices.at(-1).textEs, /entrada/);
    assert.equal(g.hero.gold, 80);
    assert.equal(g.treasuryLostCrowns(), 20);
    for (const u of [g.hero, ...party]) {
      assert.equal(u.hp, u.maxHp);
      assert.equal(u.hpTarget, undefined);
      assert.ok(Math.hypot(u.x - g.hero.x, u.y - g.hero.y) < 150);
    }
    const dead = g.zone().enemies.find(e => e.id === guard.id);
    assert.ok(!dead || (dead.hp === 0 && dead.respawn === deadline), id);
    if (leader) {
      const reset = g.zone().enemies.find(e => e.id === leader.id);
      assert.equal(reset, leader);
      assert.ok(reset.hp <= 30 && reset.hp >= 10);
      assert.equal(g.targetHp(reset), 10);
      assert.deepEqual(point(reset), point(reset.home));
      assert.ok(!reset.aggro);
    }
    const resumed = C.restore(g.snapshot(), random);
    assert.equal(resumed.s.lastDungeonDeathAt, g.s.time);
    if (leader) assert.equal(resumed.targetHp(resumed.zone().enemies.find(e => e.id === leader.id)), 10);
    defeat(resumed);
    assert.equal(resumed.zoneId, g.definition().id);
    assert.equal(resumed.hero.gold, 64);
    console.log('PASS', mode, id);
  }
}

{
  let g = new C('normal', 'mage', random);
  g.enter('crypt');
  g.die();
  assert.equal(g.s.lastDungeonDeathAt, 0);
  const saved = g.snapshot();
  assert.throws(() => C.restore({ ...saved, lastDungeonDeathAt: 1 }), /Invalid save number/);
  g = C.restore(saved, random);
  g.s.time = 89.999;
  g.die();
  assert.equal(g.zoneId, 'vale');
  assert.equal(g.s.lastDungeonDeathAt, 89.999);
  g.enter('side-vale-cellars');
  g.s.time += 1;
  g.die();
  assert.equal(g.zoneId, 'vale', 'outside fallback restarted the shared clock');
  const last = g.s.lastDungeonDeathAt;
  g.s.time += 60;
  g.die();
  assert.equal(g.s.lastDungeonDeathAt, last, 'field death leaves retry unchanged');
  g.enter('crypt');
  g.s.time = last + 89.9;
  defeat(g);
  assert.equal(g.zoneId, 'crypt', 'exactly 90 seconds including outdoor play');
  const reserve = g.s.party[0];
  reserve.active = false;
  reserve.hp = 0;
  g.s.time += 91;
  g.die();
  assert.equal(g.zoneId, 'crypt');
  assert.equal(reserve.hp, 0);
}
{
  const g = new C('normal', 'paladin', random);
  g.enter('crypt');
  const boss = g.zone().enemies.find(e => e.type === 'boss');
  boss.hp = 0;
  boss.heroParticipated = true;
  g.kill(boss);
  g.die();
  assert.ok(g.s.normal.crypt);
  assert.ok(!g.zone().enemies.some(e => e.type === 'boss' && e.hp > 0));
}
{
  const s = new C('normal', 'mage', random, { succession: true });
  s.enter('crypt');
  s.die();
  assert.ok(s.s.challenge.pending);
  assert.equal(s.s.lastDungeonDeathAt, undefined);
  const a = new C('arena', 'ranger', random);
  a.die();
  assert.equal(a.s.arenaStage, 'hub');
  assert.equal(a.s.lastDungeonDeathAt, undefined);
}
{
  const g = new C('normal', 'paladin', random);
  g.s.normal.crypt = true;
  g.s.phase = 'awakening';
  g.s.awakeningLevel = 20;
  g.s.pending.crypt = { kind: 'dungeon', count: 1 };
  g.enter('crypt');
  const boss = g.zone().enemies.find(e => e.type === 'boss' && e.form === 'true');
  boss.hp = 2;
  g.die();
  const reset = g.zone().enemies.find(e => e.id === boss.id);
  assert.equal(reset.form, 'true');
  assert.equal(reset.level, boss.level);
  assert.equal(reset.hp, 2);
  assert.equal(g.s.normal.crypt, true);
}
{
  const P = require('../src/prototype/persistence');
  const data = new Map();
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  const session = P.create({ storage, Campaign: C });
  const g = new C('normal', 'mage', random);
  g.enter('crypt');
  g.s.time = 1000;
  g.die();
  assert.ok(session.save(g, {}));
  const restored = session.load('normal');
  assert.equal(restored.s.lastDungeonDeathAt, 1000);
  restored.die();
  assert.equal(restored.zoneId, 'vale');
}
console.log('PASS timing, persistence, victories, reserves, Succession and Arena');
