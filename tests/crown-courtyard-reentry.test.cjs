'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const game = new Campaign('developer', 'ranger', () => 0.73);
game.enter('crown');
const zone = game.zone();
const courtyard = () => zone.props.filter((p) => p.id.startsWith('crown-ash-courtyard-'));
const initial = structuredClone(courtyard());
assert.equal(initial.length, 2);
const blocked = game.blocked;
let checks = 0;
game.blocked = function (...args) {
  checks++;
  return blocked.apply(this, args);
};
game.crownAshCourtyard(zone);
assert.equal(checks, 0);
for (const prop of initial) {
  zone.props = zone.props.filter((p) => p.id !== prop.id);
  game.zone();
  assert.equal(courtyard().length, 2);
  assert.deepEqual(courtyard().find((p) => p.id === prop.id), prop);
}
assert(checks > 0);
console.log('PASS complete and partially missing Dark Crown courtyard');
