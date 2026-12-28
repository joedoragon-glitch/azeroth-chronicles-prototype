'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const id = 'side-crown-foundry', roll = () => .73;
const rank = e => [e.species, e.crownTroop, e.crownAncestry, e.forcedRole, e.ranged,
  e.name, e.baseHp, e.baseDamage, e.gold, e.xp];
const roster = g => g.zone().enemies.filter(e => !e.reinforcement)
  .map(e => [e.id, e.pack, e.home, ...rank(e)]);
for (const mode of ['normal', 'nightmare']) {
  const g = new C(mode, 'ranger', roll);
  completeFieldOpening(g);
  g.enter('crown');
  g.enter(id);
  const z = g.zone(), expected = roster(g);
  assert.equal(expected.length, 14);
  assert.equal(z.enemies.filter(e => g.enemyHealProfile(e)).length, 7);
  assert.equal(new Set(z.enemies.map(e => e.crownAncestry)).size, 5);
  for (const e of z.enemies) {
    assert(e.crownTroop && e.sideDungeon && !e.guard && e.species === 'crownguard');
    assert.equal(e.ranged, e.forcedRole === 'ranged');
    assert.equal(g.enemyHealProfile(e), e.ranged ? 'Crown Triage' : null);
    assert(z.enemies.some(u => u.pack === e.pack && u.ranged !== e.ranged));
  }
  const raw = g.snapshot();
  // Simulate pre-formation saves, including the old v5 shared template.
  for (const e of raw.zones[id].enemies) {
    for (const k of ['crownTroop','crownAncestry','forcedRole','meleeBalanceVersion']) delete e[k];
    Object.assign(e, { name: 'Crown soldier resident', ranged: true, rangedBalanceVersion: 1,
      baseHp: 752, hp: 752, maxHp: 752, baseDamage: 53, damage: 53,
      shotRange: 280, shotSpeed: 850, projectileStyle: 'arrow' });
  }
  raw.zones[id].enemies[0].hp = 0;
  for (const save of [raw, C.storageSnapshot(structuredClone(raw))]) {
    const restored = C.restore(structuredClone(save), roll);
    assert.equal(restored.zone().enemies[0].hp, 0);
    assert.deepEqual(roster(restored), expected);
    assert.deepEqual(g.sideRewardLimits(z), restored.sideRewardLimits(restored.zone()));
    assert.deepEqual(roster(C.restore(C.storageSnapshot(restored.snapshot()), roll)), expected);
  }
  for (const e of z.enemies) e.hp = 0;
  g.updateGuardianReinforcements(18);
  const wave = z.enemies.filter(e => e.reinforcement);
  assert.equal(wave.length, 4);
  assert.deepEqual(wave.map(rank), z.enemies.slice(0, 4).map(rank));
  g.enter('crown');
  g.enter(id);
  assert.deepEqual(roster(g), expected);
  assert.equal(g.zone().enemies.length, 14);
  console.log('PASS Foundry', mode, 'mixed ranks, saves, relief and re-entry');
}
