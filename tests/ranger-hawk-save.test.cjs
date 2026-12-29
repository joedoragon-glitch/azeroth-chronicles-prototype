'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const Persistence = require('../src/prototype/persistence');

const clocks = ['hawkHealCd', 'hawkRetreatCd'];
const game = new Campaign('normal', 'ranger', () => 0.4);
// Start the independently paid reactive clocks, then let the real Dizzy and
// per-frame cooldown code produce debt. No handcrafted debt in the valid case.
game.hero.hawkHealCd = 4;
game.hero.hawkRetreatCd = 7;
assert(game.applyDizzy(game.hero, 2));
game.tick(0.1);

const snapshot = game.snapshot();
for (const key of clocks) assert(snapshot.hero.dizzyDebt[key] > 0, key + ' has native debt');

const values = new Map();
const storage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: (key) => values.delete(key),
};
const persistence = Persistence.create({ Campaign, storage });
assert(persistence.save(game, {}), 'a legit Ranger Hawk recovery state must save');
assert(values.has(Persistence.checkpointKey('normal')), 'recovery checkpoint exists');
const restored = Persistence.create({ Campaign, storage }).load('normal');
const exported = Campaign.restore(
  JSON.parse(Persistence.prepareExternalExport(game, Campaign).text),
);
for (const candidate of [restored, exported]) {
  assert(candidate);
  for (const key of clocks) {
    assert.equal(candidate.hero[key], snapshot.hero[key], key + ' survives');
    assert.equal(candidate.hero.dizzyDebt[key], snapshot.hero.dizzyDebt[key], key + ' debt survives');
  }
}
restored.tick(0.1);
assert(persistence.save(restored, {}), 'subsequent save of restored progress succeeds');

for (const key of clocks) {
  const invalid = structuredClone(snapshot);
  invalid.party[0].dizzyDebt = { [key]: 0.1 };
  assert.throws(() => Campaign.validate(invalid), /Invalid control timer/);
  const wrongClass = new Campaign('normal', 'mage').snapshot();
  wrongClass.hero.dizzyDebt = { [key]: 0.1 };
  assert.throws(() => Campaign.validate(wrongClass), /Invalid control timer/);
  const badRoll = structuredClone(snapshot);
  badRoll.hero.controlRolls = { [key]: { critical: false, chance: 0 } };
  assert.throws(() => Campaign.validate(badRoll), /Invalid control timer/);
  for (const bad of [-1, Infinity, NaN]) {
    const corrupt = structuredClone(snapshot);
    corrupt.hero.dizzyDebt[key] = bad;
    assert.throws(() => Campaign.validate(corrupt), /Invalid save number/);
  }
}
const unknown = structuredClone(snapshot);
unknown.hero.dizzyDebt.bogusClock = 0.1;
assert.throws(() => Campaign.validate(unknown), /Invalid control timer/);
console.log('PASS Ranger reactive Hawk Dizzy debt: primary, checkpoint, reload, export and validation bounds');
