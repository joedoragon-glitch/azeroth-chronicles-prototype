'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const g = new C('normal', 'ranger', () => 0.73);
let count = 0;
for (const [i, { id }] of C.data.regions.entries()) {
  g.enter(id);
  const z = g.zone();
  for (const [lo, hi] of C.rules.barriers[i].gaps) {
    const y = (lo + hi) / 2;
    const [left, right] = C.rules.channelBanks(i, y);
    const a = { x: left - 25, y }, b = { x: right + 25, y };
    assert(g.clearSegment(a, b, 14) && g.clearSegment(b, a, 14), id);
    assert(g.blocked((left + right) / 2, lo + 5, id, 14), id + ' bridge edge');
    for (const [start, target] of [[a, b], [b, a]]) {
      const actor = { ...start };
      for (let step = 0; step < 150 && Math.abs(actor.x - target.x) > 2; step++)
        g.follow(actor, target, 300, 0.1, 1);
      assert(Math.hypot(actor.x - target.x, actor.y - target.y) <= 2, id + ' crossing traversal');
    }
    count++;
  }
  if (i < 3) continue;
  const walls = z.props.filter(p => i === 3
    ? p.stronghold === 'raider-drill-redoubt' && p.structure === 'stockade'
    : p.roostWall);
  assert.equal(walls.length, i === 3 ? 22 : 50);
  const north = i === 3 ? 800 : 1350;
  const x = i === 3 ? 3075 : 2175;
  const ends = [];
  for (const w of walls) {
    const degree = walls.filter(v => Math.hypot(w.x - v.x, w.y - v.y) === 50).length;
    if (degree === 1) ends.push([w.x, w.y]);
    else assert.equal(degree, 2);
  }
  assert.deepEqual(ends.sort(), [[x - 75, north], [x + 75, north]]);
  assert(g.clearSegment({x, y: north - 65}, {x, y: north + 65}, 14));
  if (i === 4) {
    const guards = z.enemies.filter(e => e.mini === 'field-cindermaw' && e.guard);
    assert.equal(guards.length, 6);
    const sentries = z.enemies.filter(e => e.guard && e.site === 'entrance' && !e.mini);
    assert.equal(sentries.length, 6);
    const door = z.npcs.find(n => n.id === 'entrance');
    for (const { home } of sentries) assert(g.route(door,home).length);
    for (const { home } of guards) {
      assert(!g.blocked(home.x, home.y, id, 14));
      assert(g.route({x, y: north - 65}, home).length);
    }
    assert(g.cinderGapPlan({x: 2260, y: 1750}, {x: 2330, y: 1750}));
  }
}
assert.equal(count, 10);
const old = g.snapshot();
Object.assign(old.hero, {x: 1355, y: 875, gold: 1234});
const restored = C.restore(old, () => 0.73);
assert(!restored.blocked(restored.hero.x, restored.hero.y, 'crown', 14));
assert.equal(restored.hero.gold, 1234);
assert.equal(restored.zone().props.filter(p => p.roostWall).length, 50);
console.log('PASS ten crossings, two single gates, guardian access and save repair');
