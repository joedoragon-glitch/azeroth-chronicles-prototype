'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const hpAtImpact = (g, e) => g.targetHp ? g.targetHp(e) : e.hp;
function arena(cls = 'ranger', distance = 250) {
  const g = new C('normal', cls, () => 0.9);
  completeFieldOpening(g);
  g.rollSkillBlock = () => 0.99;
  const x = C.rules.barriers[0].bounds[1] + 400;
  Object.assign(g.hero, { x, y: 1700, order: null });
  g.hero.skills.fill(1);
  g.hero.cd.fill(0);
  g.s.party = [];
  g.s.mercyTime = 0;
  g.s.time = 30;
  const z = g.zone();
  z.props = [];
  z.buildings = [];
  z.npcs = [];
  const e = g.makeEnemy(
    { species: 'goblin', name: 'Dodger', level: 5, hp: 100000, damage: 0, gold: 0, xp: 0 },
    { x: x + distance, y: 1700 },
  );
  z.enemies = [e];
  g.engage(e);
  return { g, e };
}
function fly(g, seconds = 3.5) {
  for (let t = 0; t < seconds; t += 0.05) {
    g.s.time += 0.05;
    g.updateProjectiles(0.05);
  }
}
// Real cast paths: basics, pin/frost, focused shots, pierce and charged bolts/beams.
for (const cls of ['mage', 'ranger'])
  for (const [slot, charged] of [
    // Skill 1 has its own homing, beam and Hawk coverage.
    ...(cls === 'ranger' ? [[1, false]] : []),
    [2, false],
    ...(cls === 'mage' && C.prototype.arcaneCompressionAtRank ? [] : [[6, false], [6, true]]),
    ...(cls === 'ranger'
      ? [
          [7, false],
          [8, false],
        ]
      : []),
  ])
    for (const dodge of [false, true]) {
      const { g, e } = arena(cls);
      assert(g.cast(slot, e.id, charged), cls + ' ' + slot + ' admission');
      assert(g.s.projectiles.length, 'cast produces actual flight');
      const cooldown = g.hero.cd[slot - 1],
        hp = hpAtImpact(g, e);
      // A sidestep dodges the released arrow. Later shafts aim again at launch.
      const delayed = g.s.projectiles.filter(p => p.rangerDelayedLaunch).length;
      if (dodge) e.y += 180;
      fly(g);
      assert.equal(
        hpAtImpact(g, e) < hp,
        !dodge || delayed > 0,
        cls + ' ' + slot + ' ' + charged + ' damage requires contact',
      );
      if (dodge && delayed) {
        const hits = g.effects.filter(f => f.type === 'projectileImpact' && f.landed);
        assert.equal(hits.length, delayed, 'only arrows aimed after the sidestep land');
      }
      if (dodge && !delayed) {
        assert(!e.slow);
        assert(!g.effects.some((f) => f.type === 'chargedImpact'));
      }
      assert.equal(g.hero.cd[slot - 1], cooldown, 'miss keeps cast cooldown');
      assert.equal(g.s.projectiles.length, 0, 'hits and misses terminate');
    }
// Actual companion Triple Shot and normal/Recall covering arrows use the same flight.
for (const mode of ['triple', 'basic', 'recall'])
  for (const dodge of [false, true]) {
    const { g, e } = arena();
    const u = g.unit('archer', g.hero.x, 1700);
    g.s.party = [u];
    if (mode === 'triple') assert(g.companionUseFirstSkill(u, e));
    else {
      u.skill1Cd = u.skill2Cd = 99;
      g.engage(e);
      g.s.heroTarget = e.id;
      if (mode === 'recall') {
        e.x = g.hero.x + 150;
        g.s.recallActive = true;
      }
      g.updateParty(0.01);
    }
    assert(g.s.projectiles.length, mode + ' really launches');
    const hp = hpAtImpact(g, e);
    if (dodge) e.y += 180;
    fly(g);
    assert.equal(hpAtImpact(g, e) < hp, !dodge || mode === 'triple', mode + ' delayed targeting');
  }
// Newly physical single-target skills spend on release and apply effects only on contact.
for (const [cls, slot] of [
  ['mage', 3],
  ['mage', 4],
  ['paladin', 4],
])
  for (const dodge of [false, true]) {
    const { g, e } = arena(cls);
    e.telegraph = { timer: 2, total: 2 };
    const aim = e.telegraph,
      hp = hpAtImpact(g, e);
    assert(g.cast(slot, e.id));
    assert.equal(hpAtImpact(g, e), hp, 'no instant target damage');
    assert.equal(e.telegraph, aim, 'no instant interrupt');
    assert(!e.fractureUntil && !e.tauntUntil, 'no instant condition');
    if (dodge) e.y += 180;
    fly(g);
    if (slot === 3) {
      assert.equal(e.telegraph === null, !dodge);
      assert.equal(hpAtImpact(g, e), hp, 'interrupt has no damage');
    } else {
      assert.equal(hpAtImpact(g, e) < hp, !dodge);
      assert.equal(!!(cls === 'mage' ? e.fractureUntil : e.tauntUntil), !dodge);
    }
  }
{
  const { g, e } = arena('mage');
  e.telegraph = { timer: 1 };
  assert(g.cast(3, e.id));
  const next = { timer: 2 };
  e.telegraph = next;
  fly(g);
  assert.equal(e.telegraph, next, 'late interrupt cannot cancel a later unrelated action');
}
{
  const { g, e } = arena();
  assert(g.cast(2, e.id));
  const hp = hpAtImpact(g, e);
  g.zone().props.push({ id: 'blocking-rock', x: g.hero.x + 125, y: g.hero.y, r: 32 });
  assert(!g.rangedSegment(g.hero, e));
  fly(g);
  assert.equal(hpAtImpact(g, e), hp);
  assert(!e.slow);
  assert.equal(g.s.projectiles.length, 0, 'terrain blocks friendly shots');
}
{
  const { g, e } = arena();
  assert(g.cast(1, e.id));
  e.hp = 0;
  fly(g);
  assert.equal(g.s.projectiles.length, 0, 'dead-target shots clean up');
}
{
  const { g, e } = arena('mage');
  assert(g.cast(4, e.id, true));
  assert(hpAtImpact(g, e) < e.maxHp && e.fractureUntil, 'charged area skill retains immediate area geometry');
}
console.log(
  'PASS fixed friendly flight, real hero/companion casts, dodge/hit/expiry, effects on contact, terrain, cleanup and area preservation',
);
