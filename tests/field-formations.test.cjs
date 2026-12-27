'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const random = () => 0.73;
const game = new Campaign('normal', 'ranger', random);
const original = { vale: 32, march: 40, highlands: 48, frontier: 56, crown: 64 };
const slots = z => z.enemies.filter(e => e.pack && !e.captain && !e.nightOnly && e.form === 'normal');
const roster = z => slots(z).map(e => [e.id, e.pack, e.species, e.name, e.crownAncestry,
  !!e.ranged, !!e.hybrid, !!e.mountedCrownRider, e.baseHp, e.baseDamage, e.xp, e.gold, e.home]);
const packs = {};
for (const [id, count] of Object.entries(original)) {
  game.enter(id);
  const z = game.zone();
  assert.equal(slots(z).length, count, id);
  for (const e of slots(z)) {
    (packs[e.pack] ??= []).push(e);
    if (e.species === 'archer') assert(game.enemyRanged(e), 'Raiders always carry bows');
  }
}
const groups = Object.values(packs);
assert.equal(groups.length, 85);
assert.deepEqual(groups.filter(group => group.every(e => game.enemyRanged(e)))
  .map(group => [group[0].pack, group.length]), [
  ['stronghold-ogre-hearth-fort-1', 1],
  ['stronghold-raider-drill-redoubt-1', 1],
  ['stronghold-crown-field-barracks-hold-1', 1],
]);
function check(key, melee, ranged) {
  const group = packs[key];
  const roles = group.map(e => (e.crownAncestry || e.species) + (e.ranged ? 'R' : 'M'));
  assert.deepEqual(roles, [...melee.map(s => s + 'M'), ...ranged.map(s => s + 'R')], key);
  for (const e of group) {
    assert.equal(!!game.enemyHealProfile(e), !!e.ranged, key);
    if (!e.ranged) assert(!e.hybrid && !e.shotRange && !e.projectileStyle, key);
  }
}
for (const [family, indices, front, back] of [
  ['thorn', [1], 'skeleton', 'skeleton'],
  ['mire', [0, 1, 2], 'reedbeast', 'reedbeast'],
  ['ridge', [1, 3], 'ogre', 'ogre'],
  ['warlord', [0, 1, 2, 3, 4], 'orc', 'archer'],
  ['cindermaw', [3, 5], 'crownguard', 'orc'],
]) for (const index of indices) check('field-' + family + '-guard-pair-' + index, [front], [back]);
check('stronghold-raider-drill-redoubt-0', ['orc'], ['archer', 'archer']);
check('frontier-pack-7', ['orc'], ['archer']);
check('frontier-pack-9', ['orc', 'orc', 'orc'], ['archer']);
check('frontier-pack-11', ['orc', 'orc'], ['wolf', 'wolf']);
check('frontier-pack-13', ['orc', 'orc', 'ogre'], ['archer']);
check('stronghold-crown-field-barracks-hold-0', ['crownguard', 'crownguard'], ['crownguard']);
check('stronghold-crown-toll-redoubt-0', ['crownguard', 'crownguard'], ['goblin']);
check('crown-pack-9', ['crownguard', 'crownguard', 'ogre'], ['ogre', 'archer']);
check('crown-pack-11', ['orc', 'orc', 'goblin'], ['goblin', 'archer']);

const ranged = groups.flat().filter(e => game.enemyRanged(e));
assert.equal(ranged.length, 86);
assert.equal(ranged.filter(e => e.hybrid).length, 48);
assert.equal(ranged.filter(e => e.mountedCrownRider).length, 4);
assert(packs['frontier-pack-11'].filter(e => e.ranged).every(e =>
  e.mountedCrownRider && e.crownTroop && e.projectileStyle === 'arrow'));
const beasts = slots(game.s.zones.crown).filter(e => e.species === 'ashbeast' && e.ranged);
assert.equal(beasts.length, 11);
assert(beasts.every(e => e.hybrid && e.projectileStyle === 'cinder'));
for (const [key, group] of Object.entries(packs)) {
  if (/^field-(mire|ridge)-guard-pair-/.test(key)) {
    assert(group.some(e => e.ranged && e.hybrid), key + ' retains a hybrid');
  }
}
const save = game.snapshot();
const expected = Object.fromEntries(Object.keys(original).map(id => [id, roster(save.zones[id])]));
// A pre-change archer awaiting return and a wounded guard with legacy double scaling.
for (const e of save.zones.frontier.enemies.filter(e => e.pack === 'frontier-pack-11' && e.ranged)) {
  delete e.mountedCrownRider;
  e.species = e.crownAncestry = 'archer';
  e.name = 'Crown archer marksman';
}
const old = save.zones.frontier.enemies.find(e => e.pack === 'frontier-pack-9');
Object.assign(old, { species: 'archer', name: 'Raider archer', ranged: true, shotRange: 280,
  hp: 0, baseHp: 513, maxHp: 513, baseDamage: 37, damage: 37, rangedBalanceVersion: 1 });
delete old.meleeBalanceVersion;
delete old.forcedRole;
save.zones.frontier.packTimers[old.id] = 45;
const guard = save.zones.crown.enemies.find(e => e.pack === 'stronghold-crown-toll-redoubt-0');
Object.assign(guard, { ranged: true, baseHp: 1654, maxHp: 1654, hp: 827, baseDamage: 95,
  damage: 95, rangedBalanceVersion: 1, meleeBalanceVersion: 1 });
let restored = Campaign.restore(save, random);
const wounded = restored.zone().enemies.find(e => e.id === guard.id);
assert.equal(wounded.hp, wounded.maxHp / 2);
restored = Campaign.restore(JSON.parse(JSON.stringify(Campaign.exportSnapshot(restored.snapshot()))), random);
for (const id of Object.keys(original).reverse()) {
  restored.enter(id);
  assert.deepEqual(roster(restored.zone()), expected[id], id + ' after reload');
  const single = slots(restored.zone()).find(e => packs[e.pack].length === 1 && e.ranged);
  if (single) {
    single.hp = 0;
    restored.kill(single);
  }
  if (id === 'frontier') {
    const returning = restored.zone().enemies.find(e => e.id === old.id);
    assert.equal(returning.hp, 0);
    restored.updatePacks(15);
    assert(returning.hp > 0 && !returning.ranged && returning.species === 'orc');
    assert.deepEqual(roster(restored.zone()), expected[id]);
  }
  if (single) {
    restored.updatePacks(60);
    assert(single.hp > 0 && single.ranged, single.pack);
    assert.deepEqual(roster(restored.zone()), expected[id]);
  }
}
console.log('PASS 22 mixed formations, 85 groups, 240 slots, lone posts, save migration and return');
