'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

const g = new Campaign('normal', 'ranger', () => 0.91);
g.enter('vale');
completeFieldOpening(g);
g.s.party = [];
g.s.mercyTime = 0;
g.s.time = 30;
g.s.thornHeroInitiated = true;
const z = g.zone();
const skeletons = z.enemies.filter(e => e.species === 'skeleton' && !e.guard && !e.captain);
const home = { x: 1000, y: 990 };
const tick = x => g.tick(1 / 60, { x, y: 0, suppressReactiveHawk: true });
for (const ranged of [false, true]) {
  const e = skeletons.find(u => !!u.ranged === ranged && u.form === 'normal');
  z.enemies = [e];
  Object.assign(e, home, { home: { ...home }, idleWanderWait: 99, cd: 0 });
  Object.assign(g.hero, { x: home.x + 395, y: home.y, level: 4, basicCd: 0, order: null });
  g.hero.skills[0] = 1;
  assert(!g.enemyFort(e));
  assert(g.cast(1, e.id, false, null, true));
  for (let i = 0; i < 90 && !e.returning; i++) tick(g.hero.x - e.x < 395 ? 1 : 0);
  assert(e.returning && e.hpTarget > 0 && e.hpTarget < e.hp, 'damage still rolls during return');
  for (let i = 0; i < 90 && e.returning; i++) tick(0);
  assert(!e.returning && !e.aggro);
  assert.equal(e.hp, e.baseHp);
  assert.equal(e.maxHp, e.baseHp);
  assert.equal(e.hpTarget, undefined);
  tick(0);
  assert.equal(e.hp, e.baseHp);
}

// A lethal roll can finish before arrival. Only a survivor receives the reset.
const e = z.enemies[0];
g.applyRollingLoss(e, e.hp + 5);
g.disengage(e, 0.1);
assert(e.hpDebt > 0 && e.hpTarget === 0);
for (let i = 0; i < 80 && e.returning; i++) tick(0);
assert(!e.returning && e.hp === e.baseHp);
assert.equal(e.hpDebt, undefined);
assert.equal(e.hpTarget, undefined);
e.hp = 2;
g.applyRollingLoss(e, 3);
g.disengage(e, 0.1);
for (let i = 0; i < 80; i++) tick(0);
assert.equal(e.hp, 0);
console.log('PASS territorial reset HP, melee and ranged, survival and death timing');
