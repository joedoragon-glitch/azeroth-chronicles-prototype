'use strict';
const assert = require('node:assert/strict');
class Campaign {}
require('../src/prototype/hero-combat.js').install(Campaign, { R: { balance: { skills: {} } } });

const mob = (id, x, flags = {}) => ({ id, x, y: 0, hp: 10, type: 'mob', ...flags });
const enemies = [mob('add', 10), mob('ring', 20, { ringleader: true })];
const game = Object.assign(new Campaign(), {
  hero: { hp: 10, x: 0, y: 0 }, zoneId: 'test', s: { heroTarget: 'add' },
  zone: () => ({ enemies }),
  attackResetProtected: e => e.protected,
  tacticalDirectTargetable: e => !e.hidden,
  line: (_, e) => !e.blocked,
  idOrder: (a, b) => a.id.localeCompare(b.id),
});
const tap = () => game.cycleHeroTarget(e => !e.offscreen)?.id;
const boss = mob('boss', 680, { type: 'boss' });
enemies.push(boss, mob('room', 120, { roomCaptain: true }),
  mob('field', 90, { fieldCaptain: true }), mob('cap', 90, { captain: true }));
assert.equal(tap(), 'boss');
assert.deepEqual(Array.from({ length: 6 }, tap), ['cap', 'field', 'room', 'add', 'ring', 'boss']);
boss.x = 681;
for (const flags of [{ blocked: true }, { hidden: true }, { offscreen: true },
  { neutral: true }, { hp: 0 }, { hpTarget: 0 }, { protected: true }])
  enemies.push(mob('excluded' + enemies.length, 1, { type: 'boss', ...flags }));
assert.equal(tap(), 'cap');
assert.equal(game.lockTappedEnemy(enemies[0], { approach: false }), true);
assert.equal(game.holdHeroTarget().id, 'add');
assert.equal(tap(), 'cap');
assert.equal(game.manualHeroTargetLocked, false);
enemies.splice(2);
assert.equal(tap(), 'add');
boss.x = 650;
enemies.push(boss);
assert.equal(tap(), 'boss');
assert.equal(tap(), 'add');
assert.equal(tap(), 'ring');
assert.equal(game.cycleHeroTarget(() => false), null);
assert.equal(game.s.heroTarget, null);
console.log('PASS hero target priority');
