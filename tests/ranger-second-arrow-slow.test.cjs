'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Skills = require('../src/prototype/skill-reference.js');
const Archive = require('../src/prototype/archive.js');
const {completeFieldOpening} = require('./helpers/field-opening.cjs');
const g = new Campaign('normal', 'ranger', () => 0.91);
g.enter('vale');
completeFieldOpening(g);
g.s.time = 30;
g.s.mercyTime = 0;
g.s.party = [];
g.s.thornHeroInitiated = true;
Object.assign(g.hero, {x: 1375, y: 990, order: null, basicCd: 0});
const z = g.zone();
const targets = [990, 1070].map(y => g.makeEnemy({
  species: 'skeleton', name: 'Combo target', level: 2, hp: 5000, damage: 1, gold: 0, xp: 0,
}, {x: 1150, y}));
z.enemies = targets;
const [a,b] = targets;
const slow = u => u.slow > 0 ? u.slowStacks : 0;
function shoot(u, step, miss = false) {
  const before = slow(u);
  g.hero.basicCd = 0;
  assert(g.cast(1, u.id, false, null, true));
  assert.equal(g.basicComboStep, step);
  assert.equal(slow(u), before, 'launch alone cannot slow');
  const y = u.y;
  if (miss) u.y += 180;
  for (let i = 0; i < 18; ++i) {
    g.s.time += .05;
    g.updateProjectiles(.05);
    for (const t of targets) g.tickControl(t, .05);
  }
  u.y = y;
}
shoot(a,1);
assert.equal(slow(a),0);
shoot(a,2);
assert.equal(slow(a),1);
assert(a.slow > 1 && a.slow < 2);
shoot(a,3);
assert.equal(slow(a),1);
assert.equal(slow(b),0,'Resonant Shot splash adds no Slow');
shoot(a,1);
shoot(a,2);
assert.equal(slow(a),1,'the prior Slow expires before the next second arrow');
assert.equal(g.slowDamageFactor(a), .9);
shoot(b,1);
assert.equal(slow(b),0);
shoot(b,2,true);
assert.equal(slow(b),0,'a missed arrow adds no Slow');
shoot(a,1);
g.s.time += 4.1;
g.tickControl(a,4.1);
assert.equal(slow(a),0);
shoot(a,1);
shoot(b,1);
assert.equal(slow(b),0);
assert(g.applySlow(b,8));
shoot(b,2);
assert.equal(slow(b),2);
assert.equal(g.slowDamageFactor(b), .8);
assert(b.slow>7,'existing longer Slow is preserved');
const metric = Skills.describe(g,1).auto.metrics.find(m => m.key === 'secondSlow');
assert.equal(metric.value,2);
assert.match(Archive.translateArchiveLabel(metric.label), /Ralentización/);
console.log('PASS Ranger hit two, stacking, splash, target change, miss, timeout and skill reference');
