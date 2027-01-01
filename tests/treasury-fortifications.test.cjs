'use strict';
const assert = require('node:assert/strict'),
  C = require('../src/prototype/engine');
const census = [];
for (const room of C.rules.supplyRooms) {
  const g = new C('developer', 'mage', () => 0.9);
  g.enter(room.id);
  g.s.party = [];
  g.s.mercyTime = 0;
  const z = g.zone(),
    residents = z.enemies.filter((e) => e.hp > 0 && !e.neutral),
    areas = g.fortAreas();
  assert(
    residents.every((e) => g.enemyFort(e)),
    room.id + ' every guard/captain is fortified',
  );
  assert(
    residents.some((e) => e.roomCaptain),
    'native captain present',
  );
  const architecture = C.rules.treasuryArchitecture[room.id];
  if (architecture)
    assert.equal(areas.length, architecture.walkable.length, 'authored rooms define fort coverage');
  const partitions = architecture?.partitions || C.rules.treasuryWalls[room.id];
  for (const wall of partitions) {
    const point = { x: wall.x1 + 1, y: wall.y1 + 1 };
    assert(g.blocked(point.x, point.y), wall.id + ' blocks movement');
    for (const area of areas)
      assert(g.fortShotBlocked(point, g.enemyShotCover(area)), wall.id + ' blocks garrison fire');
  }
  assert(
    g.fortShotBlocked({ x: 20, y: 20 }, g.enemyShotCover(areas[0])),
    'outer walls remain solid',
  );
  for (const e of residents) {
    Object.assign(g.hero, { x: e.x, y: e.y });
    const before = g.targetHp(e);
    const expected = g.enemyDamageAfterArmor(e, 10) * 0.6 * g.snapshotBossIncomingFactor(e);
    assert(g.damage(e, 10));
    assert(
      Math.abs(before - g.targetHp(e) - expected) < 1e-7,
      'fort reduction composes with native defenses for ' + e.name,
    );
    const piercing = g.targetHp(e);
    assert(g.damage(e, 10, 'hero', { piercing: true }));
    assert(Math.abs(piercing - g.targetHp(e) - 10) < 1e-7, 'piercing bypass remains');
    assert(
      Math.abs(
        g.enemyRangedRange(e) -
          C.rules.balance.enemyRangedBasicRange * 1.3,
      ) < 1e-8,
    );
    const p = {
      source: 'enemy',
      sourceId: e.id,
      x: e.x,
      y: e.y,
      dx: 1,
      dy: 0,
      speed: 300,
      life: 1,
    };
    g.prepareFortProjectile(p, e, { x: e.x + 50, y: e.y });
    assert.equal(p.speed, 390, 'full garrison projectile bonus');
    assert(p.fortId && p.rangedArc, 'fort flight and launch rights');
  }
  const restored = C.restore(g.snapshot(), () => 0.9);
  assert(
    restored
      .zone()
      .enemies.filter((e) => e.hp > 0 && !e.neutral)
      .every((e) => restored.enemyFort(e)),
    'existing save receives bonus',
  );
  const e = residents[0];
  e.x = 20;
  e.y = 20;
  assert.equal(g.enemyFort(e), null, 'outside floor gets no fort rights');
  census.push({
    id: room.id,
    residents: residents.length,
    areas: areas.length,
    captains: residents.filter((e) => e.roomCaptain).length,
  });
}
// Native posts, no arrival protection or companion drawing attention.
{
  const g = new C('normal', 'ranger', () => .9);
  g.enter('supply-march');
  g.s.mercyTime = 0;
  g.s.party = [];
  const guards = g.zone().enemies;
  const captain = guards.find(e => e.roomCaptain);
  Object.assign(g.hero, {x:530, y:400});
  assert(g.enemyAcquisitionRange(captain) > Math.hypot(captain.x-530, captain.y-400));
  assert(!g.enemyRangedLine(captain, g.hero));
  g.updateEnemies(.02);
  const witness = guards.find(e => e.aggro && e.roomGuard && g.line(g.hero,e));
  assert(witness, 'a visible guard can still spot the Ranger');
  assert(!captain.aggro, 'no passive alert through the central divider');
  assert(g.damage(witness, 10));
  assert(captain.aggro, 'assaulting an alerted guard still raises the alarm');
}
{
  const g = new C('normal', 'ranger', () => .9);
  g.enter('supply-march');
  g.s.mercyTime = 0;
  g.s.party = [];
  const captain = g.zone().enemies.find(e => e.roomCaptain);
  g.zone().enemies = [captain];
  Object.assign(g.hero, {x:530, y:400});
  for (let i=0; i<50; i++) g.updateEnemies(.02);
  assert(!captain.aggro, 'Direjaw cannot see through stone');
  Object.assign(g.hero, {x:725, y:410});
  g.updateEnemies(.02);
  assert(captain.aggro, 'Direjaw sees through the open bridge');
}
// The request covers the four treasuries; other main dungeons remain pending.
for (const id of ['crypt', 'archive', 'mine']) {
  const g = new C('developer', 'mage', () => 0.9);
  g.enter(id);
  assert.equal(g.fortAreas().length, 0);
}
console.log(
  'PASS all four Treasury garrisons/captains, reduction/piercing, ranged/projectile bonuses, own walls, floor coverage and save lifecycle',
  JSON.stringify(census),
);
