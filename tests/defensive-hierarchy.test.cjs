'use strict';
// Native campaign fixtures. Injected combinations exercise resolver order,
// without claiming class access or earned availability.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
Campaign.enableRoguePlaytest();
const near = (a, b) => assert(Math.abs(a - b) < 1e-7, a + ' != ' + b);
function scene(cls) {
  const g = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  g.s.time = 100;
  const h = g.hero, u = g.unit('soldier', 510, 500);
  g.s.party = [u];
  Object.assign(h, { x: 500, y: 500, hp: 1000, maxHp: 1000, order: null });
  Object.assign(u, { x: 510, y: 500, hp: 1000, maxHp: 1000 });
  const e = g.makeEnemy({ species: 'goblin', name: 'Witness', level: 1,
    hp: 10000, damage: 0, xp: 0, gold: 0 }, { x: 560, y: 500 });
  Object.assign(g.zone(), { props: [], npcs: [], buildings: [], enemies: [e] });
  g.engage(e);
  return { g, h, u, e };
}
function loss(g, unit, amount = 100, impact = false) {
  const before = unit.hp;
  assert(g.hitParty(unit, amount, 0, null, true, null, impact));
  return before - unit.hp;
}
for (const cls of Object.keys(Campaign.classes)) {
  const { g, h, u, e } = scene(cls);
  for (const unit of [h, u]) {
    g.applyWard(unit, 'first', 0.2, 104);
    g.applyWard(unit, 'second', 0.3, 108);
    near(loss(g, unit), 56);
    g.applyWard(unit, 'first', 0.2, 105);
    assert.equal(g.activeWard(unit).until, 105, 'refresh retains order');
    near(loss(g, unit), 56);
    near(loss(g, unit, 12, true), 12);
  }
  if (cls === 'paladin') {
    h.shieldStance = 8;
    h.shieldRank = 1;
    near(loss(g, h), 19.6);
    const hp = h.hp;
    g.hitParty(h, 1);
    near(hp - h.hp, 3 * 0.8 * 0.7 * 0.35);
    h.shieldStance = 0;
  }
  // No native enemy ward grant. Probe the shared branch with a synthetic layer.
  const before = e.hp;
  g.applyWard(e, 'fixture', 0.2, 105);
  assert(g.damage(e, 10));
  near(before - e.hp, 8);
  g.s.time = 105;
  near(loss(g, u), 70);
  g.applyWard(u, 'first', 0.1, 110);
  assert.equal(g.activeWard(u).until, 108, 'expired source returns at the end');
  g.s.time = 108;
  near(loss(g, u), 90);
  g.s.time = 110;
  assert.equal(g.activeWard(u), null);
  near(loss(g, u), 100);
}
{
  const { g, h, e } = scene('paladin');
  const pet = g.unit('pet', 520, 500, 'mine');
  g.s.party = [pet];
  g.petSkillContact(pet, e, 1);
  g.s.time = 103;
  h.skills[7] = 1;
  assert(g.cast(8, e.id));
  near(loss(g, pet, 10), 6);
  g.s.time = 104;
  near(loss(g, pet, 10), 8);
  assert.equal(g.activeWard(pet, 'pet:1'), null);
  assert(g.activeWard(pet, 'sanctuary'));
}
{
  const { g, h, u, e } = scene('rogue');
  h.skills[4] = 8;
  g.applyWard(u, 'first', 0.2, 110);
  for (let i = 0; i < 2; i++) {
    h.chargedCd[4] = 0; // force overlap, independent of progression
    assert(g.cast(5, e.id, true));
  }
  g.applyWard(u, 'second', 0.3, 110);
  near(loss(g, u), 33.6);
  near(g.rogueStationProtection(u).resistance, 1);
  near(g.defendedDamage(e, 10, false), 10); // no friendly music on enemies
  h.x += 500;
  near(loss(g, u), 56);
  h.x -= 500;
  near(loss(g, u), 33.6);
  g.die();
  assert(!g.activeWard(u));
  assert.equal(g.rogueMusicFields().length, 0);
}
{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  g.applyWard(g.hero, 'sanctuary', 0.2, g.s.time + 4);
  g.applyWard(g.s.party[0], 'powerStrike', 0.2, g.s.time + 2);
  const save = g.snapshot();
  assert(!JSON.stringify(save).includes('wardUntil'));
  assert(g.activeWard(g.hero), 'saving must not consume live protection');
  save.hero.wardUntil = save.time + 99;
  save.hero.wardReduction = 0.9;
  const r = Campaign.restore(save);
  assert(!r.activeWard(r.hero) && !r.activeWard(r.s.party[0]));
  assert(!r.hero.wardUntil && !r.hero.wardReduction);
  g.enter('march');
  assert(!g.activeWard(g.hero) && !g.activeWard(g.s.party[0]));
}
console.log('PASS ordered defenses, source expiry, pet contact, mobile overlap, impact and v4 cleanup');
const Reference = require('../src/prototype/skill-reference.js');
for (const cls of Object.keys(Campaign.classes)) {
  const { g, h, e } = scene(cls);
  for (let rank = 1; rank <= 8; rank++) {
    near(g.heroConcussionSeconds(rank), 1.5 + 0.2 * (rank - 1));
    if (cls !== 'ranger') continue;
    h.skills[5] = rank;
    const guide = Reference.describe(g, 6);
    for (const charged of [false, true]) {
      h.cd[5] = h.chargedCd[5] = 0;
      g.s.projectiles = [];
      assert(g.cast(6, e.id, charged));
      const pushes = g.s.projectiles.filter(p => p.push);
      assert.equal(pushes.length, 1);
      const expected = (charged ? 150 : 110) + 10 * (rank - 1);
      near(pushes[0].push, expected);
      assert.equal(pushes[0].concussionRank, rank);
      const metrics = charged ? guide.charge.metrics : guide.tap.metrics;
      near(metrics.find(m => m.key === 'push').value, expected);
      near(metrics.find(m => m.key === 'concussion').value, g.heroConcussionSeconds(rank));
    }
  }
}
console.log('PASS every paid Concussion rank and both Ranger displacement forms against the Journal');
