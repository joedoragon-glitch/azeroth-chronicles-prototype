'use strict';
const assert = require('node:assert/strict');
const { recoveryFeedback } = require('../src/prototype/combat-visuals');

// Record geometry separately from opacity. Reduced motion must still fade out.
function trace(arrival, life, reduced) {
  const paths = [], alpha = [], stack = [];
  const ctx = {
    globalAlpha: 1,
    save() { stack.push(this.globalAlpha); },
    restore() { this.globalAlpha = stack.pop(); },
    createRadialGradient() { return { addColorStop() {} }; },
  };
  for (const name of ['translate','scale','rotate','arc','ellipse','fillRect','beginPath','stroke','fill'])
    ctx[name] = (...args) => {
      assert(args.every(Number.isFinite));
      paths.push([name, ...args]);
      if (['fillRect','fill','stroke'].includes(name)) alpha.push(ctx.globalAlpha);
    };
  recoveryFeedback(ctx, { x: 12, y: 30 }, arrival, reduced ? 0.5 : 1 - life, life, reduced);
  assert.equal(stack.length, 0);
  assert.equal(ctx.globalAlpha, 1);
  assert(alpha.length > 0 && alpha.every(a => a >= 0 && a <= 1));
  assert.equal(paths.some(([name]) => name === 'arc'), !arrival);
  return { paths, alpha };
}
for (const arrival of [true, false]) {
  const steady = trace(arrival, .9, true);
  const fading = trace(arrival, .1, true);
  assert.deepEqual(steady.paths, fading.paths);
  assert(Math.max(...steady.alpha) > Math.max(...fading.alpha));
  assert.notDeepEqual(trace(arrival, .9, false).paths, trace(arrival, .1, false).paths);
}
console.log('PASS recovery and return motion, fade and Canvas state');
