'use strict';
const assert = require('node:assert/strict');
const R = { attacks: { cindermaw: [{}, {}, {}, {}, { cinderMechanic: 'equalisation' }] } };
class Fixture {}
require('../src/prototype/boss-combat.js').install(Fixture, { R });
// The real boss selector now consults the native per-actor suppression owner.
require('../src/prototype/hero-combat.js').install(Fixture, { R: require('../src/prototype/rules.js') });
const g = new Fixture();
g.s = { time: 0 };
Object.assign(g, {
  bossAttackTarget: (_e, target) => target,
  buildBossAttack: () => ({ first: { cinderMechanic: 'equalisation' }, sequence: [] }),
  bossComboSequence: () => [],
  prepareAttackSequence: () => false,
  event: () => {},
});
const enemy = { family: 'cindermaw', tauntUntil: 20 };
assert.equal(g.startAttack(enemy, {}, 4), false);
assert.equal(enemy.tauntUntil, 20);
g.prepareAttackSequence = () => true;
assert.equal(g.startAttack(enemy, {}, 4), true);
assert.equal(enemy.tauntUntil, undefined);
assert.equal(enemy.telegraph.cinderMechanic, 'equalisation');
enemy.tauntUntil = 30;
g.buildBossAttack = () => ({ first: { cinderMechanic: 'distraint' }, sequence: [] });
assert(g.startAttack(enemy, {}, 1));
assert.equal(enemy.tauntUntil, 30);
console.log('PASS native Equalisation commitment and failed-plan Taunt preservation');
