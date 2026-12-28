'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const L = require('../src/prototype/save-layout');
const rng = () => .73;
function enter() {
  const g = new C('normal', 'paladin', rng);
  g.enter('crown');
  g.enter('citadel');
  return g;
}
const g = enter(), z = g.zone();
const guards = z.enemies.filter(e => e.guard);
const boss = z.enemies.find(e => e.type === 'boss');
assert.equal(guards.length, 32);
assert.equal(guards.filter(e => e.ranged).length, 16);
const office = guards.filter(e => Math.hypot(e.x-boss.x, e.y-boss.y) <= 500);
assert.equal(office.length, 6);
assert.equal(office.filter(e => e.ranged).length, 3);
for (const atCommand of [false, true]) {
  const c = enter();
  if (atCommand) Object.assign(c.hero, {x:boss.x-130, y:boss.y});
  c.hero.maxHp = c.hero.hp = 1000000;
  for (let i=1; i<=100; i++) {
    c.tick(.05, {x:0,y:0});
    if (i===10 || i===100) {
      const responding = c.zone().enemies.filter(e => e.guard && !e.summon && e.aggro);
      assert.equal(responding.length, atCommand ? (i===10 ? 6 : 12) : 0);
    }
  }
}
console.log('PASS Citadel entry and command response');
const old = g.snapshot(), room = old.zones.citadel;
delete room.dungeonSpaceVersion;
Object.assign(old.hero, {x:120, y:140});
room.enemies[4].hp = 0;
room.enemies[7].hp = 12;
const order = Array.from({length:8}, (_,i) => 'decor-'+i);
for (const key of ['0:1','1:1','1:2','2:2','3:0','3:1','0:2','1:3'])
  order.push('owner-occupied-light-citadel-'+key);
room.props = {layout:5, zone:'citadel', removed:[], changes:[], geometry:[], order:order.reverse()};
const restored = C.restore(old, rng);
for (const c of [restored, C.restore(L.pack(restored.snapshot(), C), rng)]) {
  const r = c.zone();
  assert.equal(r.enemies[4].hp, 0);
  // Restore retains raw wounds. The next standard snapshot heals living guards.
  assert.equal(r.enemies[7].hp, c===restored ? 12 : r.enemies[7].maxHp);
  assert.deepEqual(r.props.map(p=>p.id), z.props.map(p=>p.id));
  assert.equal(r.dungeonSpaceVersion, z.dungeonSpaceVersion);
}
console.log('PASS legacy Citadel ordered fixtures and guard health across two loads');
