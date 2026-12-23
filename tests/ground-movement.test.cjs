'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const Input = require('../src/prototype/input');
let seed = 42;
const g = new Campaign('normal', 'paladin',
  () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
g.zone();
const h = g.hero, start = { x: 792.5, y: 1413 }, detour = { x: 1130, y: 1280 };
g.s.party = [];
h.immune = 999;
const blocked = g.blocked, route = g.route, advance = g.advanceBudgetedRoute;
let checks = 0, peak = 0, plans = 0;
g.blocked = function (...args) { checks++; return blocked.apply(this, args); };
g.route = function (from, ...args) {
  assert.notEqual(from, h, 'ground movement must never call synchronous routing');
  return route.call(this, from, ...args);
};
g.advanceBudgetedRoute = function (from, to, mode, pending, ...rest) {
  const before = checks;
  const result = advance.call(this, from, to, mode, pending, ...rest);
  if (mode === 'ground') {
    if (!pending) plans++;
    peak = Math.max(peak, checks - before);
    assert(peak <= 256);
  }
  return result;
};
function request(point) {
  const before = checks;
  assert(Input.requestMove(g, point));
  assert.equal(checks - before, 1, 'only validate the endpoint on release');
}
Object.assign(h, { x: 600, y: 900 });
request({ x: 660, y: 1040 });
g.tick(1 / 60);
assert(h.y > 900, 'clear ground starts on the first update');
Object.assign(h, start);
assert(!g.clearSegment(h, detour));
request(detour);
g.tick(1 / 60);
assert.equal(h.x, start.x);
assert.equal(g.snapshot().hero.order, null);
g.tick(1 / 60, { x: 1, y: 0 });
assert.equal(h.order, null);
Object.assign(h, start);
request(detour);
g.tick(1 / 60);
request({ x: 925, y: 1470 });
g.tick(1 / 60);
assert(h.x > start.x && h.y > start.y, 'replacement takes over pending search');
for (const target of [detour, { x: 2260, y: 1480 }]) {
  Object.assign(h, start);
  plans = peak = 0;
  request(target);
  let frames = 0;
  while (h.order && frames++ < 550) {
    g.s.time += 1 / 60;
    g.advanceGroundMove(h.order, 1 / 60);
    assert(!g.blocked(h.x, h.y));
  }
  assert.equal(h.order, null);
  assert(Math.hypot(h.x - target.x, h.y - target.y) <= 25);
  assert.equal(plans, 1, 'no periodic rebuild on long walks');
  console.log('PASS ground route', target, { frames, peak, plans });
}
Object.assign(h, start);
g.blocked = (x, y) => { checks++; return Math.abs(x - 900) < 25; };
request(detour);
for (let i = 0; i < 92 && h.order; i++) {
  g.s.time += 1 / 60;
  g.advanceGroundMove(h.order, 1 / 60);
}
assert.equal(h.order, null, 'unreachable destination terminates');
assert.equal(h.x, start.x);
assert.equal(Input.requestMove(g, { x: 900, y: 1400 }), false);
