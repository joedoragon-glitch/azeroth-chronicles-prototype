'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const random = () => 0.73;
const game = new Campaign('normal', 'ranger', random);
require('./helpers/field-opening.cjs').completeFieldOpening(game);
game.xp(game.xpRequired());
const original = { vale: 32, march: 40, highlands: 48, frontier: 56, crown: 64 };
const slots = z => z.enemies.filter(e => e.type === 'mob' && e.pack && !e.captain && !e.nightOnly && e.form === 'normal');
const roster = z => slots(z).map(e => [e.id, e.pack, e.species, e.name, e.crownAncestry,
  !!e.ranged, !!e.hybrid, !!e.mountedCrownRider, e.baseHp, e.baseDamage, e.xp, e.gold, e.home]);
// Ordinary packs, ordinary ranged, field guardian ranged, all hybrids.
const regions = {
  vale: [10, 9, 2, 0], march: [12, 15, 3, 18], highlands: [10, 8, 4, 10],
  frontier: [12, 17, 5, 9], crown: [14, 18, 5, 11],
};
const packs = {};
for (const [id, count] of Object.entries(original)) {
  game.enter(id);
  const z = game.zone();
  assert.equal(slots(z).length, count, id);
  const ordinary = slots(z).filter(e => !e.guard);
  assert.deepEqual([
    new Set(ordinary.map(e => e.pack)).size,
    ordinary.filter(e => game.enemyRanged(e)).length,
    slots(z).filter(e => e.guard && game.enemyRanged(e)).length,
    slots(z).filter(e => e.hybrid).length,
  ], regions[id], id + ' field roles');
  for (const e of slots(z)) {
    (packs[e.pack] ??= []).push(e);
    if (e.species === 'archer') assert(game.enemyRanged(e), 'Raiders always carry bows');
  }
}
const groups = Object.values(packs);
assert.equal(groups.length, 78);
assert(!groups.some(group => group.every(e => game.enemyRanged(e))));
const forts = groups.filter(group => group.length === 4 && group[0].strongholdResident);
assert.equal(forts.length, 8);
for (const group of forts) {
  assert(group.every(e => e.stronghold === group[0].stronghold));
}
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
check('stronghold-raider-drill-redoubt-0', ['orc'], ['archer', 'archer', 'archer']);
check('frontier-pack-7', ['orc'], ['archer']);
check('frontier-pack-9', ['orc', 'orc', 'orc'], ['archer']);
check('frontier-pack-11', ['orc', 'orc'], ['wolf', 'wolf']);
check('frontier-pack-13', ['orc', 'orc', 'ogre'], ['archer']);
check('stronghold-crown-field-barracks-hold-0', ['crownguard', 'crownguard'], ['crownguard', 'crownguard']);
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
// Level and HP caps alone cannot detect two multipliers on one soldier.
function checkBudgets(zones) {
  const riders = slots(zones.highlands).filter(e => e.mountedCrownRider && e.ranged);
  const shield = slots(zones.crown).find(e => e.pack === 'crown-pack-7');
  assert.equal(riders.length, 2);
  for (const e of riders)
    assert.deepEqual([e.baseHp, e.baseDamage, e.level], [330, 25, 7]);
  assert.deepEqual([shield.baseHp, shield.baseDamage, shield.level], [1067, 70, 14]);
  for (const z of Object.values(zones)) {
    for (const e of slots(z).filter(e => e.crownTroop && !e.guard))
      assert.deepEqual([!!e.meleeBalanceVersion, !!e.rangedBalanceVersion],
        [!e.ranged, !!e.ranged], e.name + ' gets exactly one role multiplier');
  }
}
checkBudgets(game.s.zones);
const save = game.snapshot();
const expected = Object.fromEntries(Object.keys(original).map(id => [id, roster(save.zones[id])]));
// Legacy mounted archers were scaled as wolves first, shield guards as
// marksmen first. Preserve rolling wounds and a dead rider's own timer.
const [rider, fallen] = save.zones.highlands.enemies.filter(e => e.mountedCrownRider && e.ranged);
for (const e of [rider, fallen])
  Object.assign(e, { baseHp: 545, maxHp: 545, baseDamage: 35, damage: 35, meleeBalanceVersion: 1 });
rider.hp = 545 * 0.75;
rider.hpTarget = 545 * 0.5;
fallen.hp = 0;
save.zones.highlands.packTimers[fallen.id] = 42;
const shield = save.zones.crown.enemies.find(e => e.pack === 'crown-pack-7');
Object.assign(shield, { baseHp: 1654, maxHp: 1654, hp: 827, baseDamage: 95, damage: 95,
  rangedBalanceVersion: 1 });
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
checkBudgets(restored.s.zones);
const corrected = restored.s.zones.highlands.enemies.find(e => e.id === rider.id);
assert.deepEqual([corrected.hp, corrected.hpTarget], [247.5, 165]);
assert.equal(restored.s.zones.crown.enemies.find(e => e.id === shield.id).hp, 533.5);
const wounded = restored.zone().enemies.find(e => e.id === guard.id);
assert.equal(wounded.hp, wounded.maxHp / 2);
restored = Campaign.restore(JSON.parse(JSON.stringify(Campaign.exportSnapshot(restored.snapshot()))), random);
checkBudgets(restored.s.zones);
for (const id of Object.keys(original).reverse()) {
  restored.enter(id);
  restored.s.mercyTime = 0; // Test normal pack alerts after travel protection expires.
  assert.deepEqual(roster(restored.zone()), expected[id], id + ' after reload');
  if (id === 'highlands') {
    const dead = restored.zone().enemies.find(e => e.id === fallen.id);
    restored.updatePacks(17);
    assert.equal(dead.hp, 0);
    restored.updatePacks(1);
    assert.equal(dead.hp, 330);
    checkBudgets(restored.s.zones);
  }
  if (id === 'frontier') {
    const returning = restored.zone().enemies.find(e => e.id === old.id);
    assert.equal(returning.hp, 0);
    restored.updatePacks(15);
    assert(returning.hp > 0 && !returning.ranged && returning.species === 'orc');
    assert.deepEqual(roster(restored.zone()), expected[id]);
  }
  for (const group of forts) {
    const defenders = restored.zone().enemies.filter(e => e.pack === group[0].pack);
    if (!defenders.length) continue;
    const sentry = id === 'vale' ? defenders[0] : defenders[3];
    restored.engage(sentry);
    assert(defenders.every(e => e.aggro), sentry.pack + ' alerts the full garrison');
    for (const e of defenders) e.aggro = false;
  }
}

// Restore all eight old 3+1 groups. The old solo clock differs from the
// trio's shared clock, and an individual timer must take priority over both.
const split = game.snapshot();
for (const group of forts) {
  const pack = group[0].pack;
  const zone = Object.values(split.zones).find(z => z.enemies.some(e => e.pack === pack));
  const members = zone.enemies.filter(e => e.pack === pack);
  const solo = zone.id === 'vale' ? members.shift() : members.pop();
  solo.pack = pack.slice(0, -1) + '1';
  solo.hp = members[0].hp = members[1].hp = 0;
  zone.packTimers[solo.pack] = 45;
  zone.packTimers[pack] = 30;
  zone.packTimers[members[1].id] = 10;
}
const migrated = Campaign.restore(split, random);
for (const id of Object.keys(original)) {
  migrated.enter(id);
  migrated.s.mercyTime = 0;
  const z = migrated.zone();
  assert.deepEqual(roster(z), expected[id]);
  const posts = forts.map(group => z.enemies.filter(e => e.pack === group[0].pack))
    .filter(members => members.length);
  for (const members of posts) {
    const solo = id === 'vale' ? members.shift() : members.pop();
    members.unshift(solo);
    assert.deepEqual(members.map(e => z.packTimers[e.id]), [45, 30, 10, undefined]);
    migrated.engage(members[3]);
  }
  for (const [seconds, alive] of [[15, 2], [15, 3], [20, 4]]) {
    migrated.updatePacks(seconds);
    for (const members of posts) {
      assert.equal(members.filter(e => e.hp > 0).length, alive, members[0].pack);
      assert(members[3].aggro, 'survivor keeps fighting');
    }
  }
  assert.deepEqual(roster(z), expected[id]);
}
console.log('PASS 78 packs, 240 slots, eight unified garrisons, alerts and independent returns');
