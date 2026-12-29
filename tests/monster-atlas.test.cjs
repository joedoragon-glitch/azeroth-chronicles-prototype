'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const storageAPI = require('../src/prototype/persistence');
const g = new Campaign('normal', 'paladin', () => 0.9);
const entries = () => g.atlasPopulations().flatMap((p) => p.faces);
const positions = () => g.atlasPopulations().map((p) => [p.x, p.y]);
const defeat = (e) => {
  e.hp = 0;
  e.heroParticipated = true;
  g.kill(e);
};
const melee = g.zone().enemies.find((e) => e.name === 'Goblin');
const slinger = g.zone().enemies.find((e) => e.name === 'Goblin slinger');
const captain = entries().find((f) => f.e.captainProfile === 'supply-vale');
assert(!captain.known && !g.s.zones['supply-vale']);
assert(entries().length < g.zone().enemies.length);
const before = positions();
melee.x += 230;
melee.aggro = true;
assert.deepEqual(positions(), before);
assert(!g.atlasKnown(melee));
for (const flags of [
  { summon: true },
  { developerSummon: true, summon: true },
  { arenaFixture: true },
  { form: 'ringleader' },
])
  assert.equal(g.atlasIdentity({ ...slinger, ...flags }), null);
defeat(melee);
assert(g.atlasKnown(melee) && !g.atlasKnown(slinger));
assert.deepEqual(positions(), before);
const data = new Map();
const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
const session = storageAPI.create({ storage, Campaign });
assert(session.save(g, {}));
const resumed = storageAPI.create({ storage, Campaign }).load('normal');
assert(resumed.atlasKnown(melee) && !resumed.atlasKnown(slinger));
const exported = storageAPI.prepareExternalExport(g, Campaign);
assert(Campaign.restore(JSON.parse(exported.text)).atlasKnown(melee));
g.enter('supply-vale');
defeat(g.zone().enemies.find((e) => e.roomCaptain));
g.enter('vale');
assert(entries().find((f) => f.e.captainProfile === 'supply-vale').known);
g.enter('crypt');
const boss = g.zone().enemies.find((e) => e.type === 'boss');
assert(!g.atlasKnown(boss));
defeat(boss);
assert(g.atlasKnown(boss));
assert(!g.atlasKnown({ ...boss, form: 'true' }));
const fresh = new Campaign('normal', 'paladin', () => 0.9);
assert(!fresh.atlasKnown(melee));
fresh.s.victories['crypt:normal'] = true;
assert(fresh.atlasKnown(boss));
assert(!fresh.atlasKnown(captain.e));
fresh.s.treasuryRecovery.vale = { captainVictories: 1 };
assert(fresh.atlasKnown(captain.e));
for (const id of [
  ...Campaign.data.regions.map((r) => r.id),
  ...Campaign.dungeonIds,
  ...Campaign.rules.sideDungeons.map((s) => s.id),
  ...Campaign.rules.supplyRooms.map((s) => s.id),
]) {
  g.enter(id);
  const previous = JSON.stringify(g.snapshot());
  const packs = g.atlasPopulations();
  assert(packs.length, id);
  assert.equal(JSON.stringify(g.snapshot()), previous, id + ' read-only');
  for (const pack of packs) {
    assert(pack.faces.length <= 2 && Number.isFinite(pack.x + pack.y));
    for (const f of pack.faces) assert(f.level && !f.e.summon && g.atlasIdentity(f.e));
  }
}
console.log(
  'PASS atlas discovery, variants, home positions, all areas, campaign isolation, save and export',
);
