'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const R = Campaign.rules;
const g = new Campaign('normal', 'ranger', () => 0.73);
const h = g.hero;
let total = 0, blocked = 0;
for (const [i, region] of Campaign.data.regions.entries()) {
  g.enter(region.id);
  const spans = region.id === 'march' ? [...R.marches.atlas.spans] :
    R.barriers[i].gaps.map(([lo, hi]) => {
      const y = (lo + hi) / 2;
      const [a, b] = R.channelBanks(i, y);
      return [a - 15, y, b + 15, y, hi - lo];
    });
  if (region.id === 'vale') {
    const { from, to, width } = R.greenwoodLayout.millBridge;
    spans.push([from.x, from.y, to.x, to.y, width]);
  }
  if (region.id === 'vale') {
    // Enter slightly outside the usable lane, then release and reverse in play.
    const [left, y] = spans[1];
    Object.assign(h, { x: left - 41, y: y + 32, order: null });
    for (let j = 0; j < 24; j++) g.tick(1 / 60, { x: 1, y: 0 });
    assert.ok(h.x > left && h.y < y + 25, 'assist onto timber deck');
    const stop = { x: h.x, y: h.y };
    g.tick(1 / 60, { x: 0, y: 0 });
    assert.deepEqual({ x: h.x, y: h.y }, stop);
    g.tick(1 / 60, { x: -1, y: 0 });
    assert.ok(h.x < stop.x);
    const mid = { x: left + 50, y: y + 20 };
    Object.assign(h, mid);
    g.manualHeroMove(0, 0, 180, 1 / 60);
    assert.deepEqual([h.x, h.y], [mid.x, mid.y]);
    // On an open bank outside the approach, even parallel input is unchanged.
    Object.assign(h, { x: left - 60, y: y + 20 });
    g.manualHeroMove(1, 0, 180, 1 / 60);
    assert.deepEqual([h.x, h.y], [left - 57, y + 20]);
    // Deliberate turns and inward steering must match unassisted movement.
    for (const angle of [-90, -45, -5, 25, 45, 90, 135]) {
      const a = angle * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
      const start = mid;
      Object.assign(h, start);
      g.move(h, { x: h.x + dx * 180, y: h.y + dy * 180 }, 180, 1 / 60);
      const expected = [h.x, h.y];
      Object.assign(h, start);
      g.manualHeroMove(dx, dy, 180, 1 / 60);
      assert.deepEqual([h.x, h.y], expected, 'deliberate turn ' + angle);
    }
  }
  for (const [id, span] of spans.entries()) {
    for (const reverse of [true, false]) {
      const [x, y, X, Y] = reverse ? [span[2], span[3], ...span] : span;
      const length = Math.hypot(X - x, Y - y);
      const u = (X - x) / length, v = (Y - y) / length;
      const progress = () => (h.x - x) * u + (h.y - y) * v;
      for (const speed of [120, 180, 240]) for (const angle of [-5, -3, 3, 5]) {
        const a = angle * Math.PI / 180;
        h.x = x;
        h.y = y;
        for (let j = 0; j < 1.2 * length * 30 / speed && progress() < length - 2; j++) {
          const before = { x: h.x, y: h.y };
          g.manualHeroMove(u * Math.cos(a) - v * Math.sin(a), v * Math.cos(a) + u * Math.sin(a), speed, 1 / 30);
          assert.ok(Math.hypot(h.x - before.x, h.y - before.y) <= speed / 30 + 1e-8);
        }
        const label = [region.id, id, reverse, speed, angle].join(' ');
        if (region.id === 'march' && x === 1620 && X === 1620) {
          // The Fisher Camp boathouse stands over this pier.
          assert.ok(progress() > 50 && progress() < length / 2, label);
          blocked++;
        } else {
          assert.ok(progress() >= length - 2, label);
          total++;
        }
      }
    }
  }
}
assert.equal(total, 624);
assert.equal(blocked, 24);
