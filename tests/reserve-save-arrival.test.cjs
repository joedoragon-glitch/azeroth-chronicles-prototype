'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const P = require('../src/prototype/persistence');

function roundTrip(game) {
  const s = game.snapshot();
  C.validate(s);
  const copy = C.restore(JSON.parse(JSON.stringify(C.storageSnapshot(s))));
  C.validate(copy.snapshot());
  return copy;
}
function expeditionBase(hero = 'ranger') {
  const g = new C('normal', hero, () => 0.4);
  g.s.rescued.crypt = g.s.rescued.thorn = true;
  g.s.expeditionRank = 3;
  assert(g.enter('march'));
  const point = g.safe(830, 2810);
  const b = {
    id: 'barracks-' + g.s.nextId++, kind: 'barracks', ...point, progress: 4,
    full: true, upgradeProgress: 4, upgradePaid: true, queue: 0,
  };
  g.zone().buildings.push(b);
  Object.assign(g.hero, point);
  return { g, b };
}
{
  const { g, b } = expeditionBase();
  const p = g.safe(b.x + 50, b.y + 50);
  const archer = g.unit('archer', p.x, p.y);
  archer.active = true;
  g.s.party.push(archer);
  assert(g.restCompanion(archer.id));
  assert(g.enter('archive'));
  assert(p.y > g.zoneSize() + 420);
  const loaded = roundTrip(g);
  const reserve = loaded.s.party.find(u => u.id === archer.id);
  assert.equal(reserve.active, false);
  assert.deepEqual({ x: reserve.x, y: reserve.y }, p);
  assert(loaded.enter('march'));
  assert(loaded.activateCompanion(archer.id, b.id));
  assert(reserve.active && !loaded.blocked(reserve.x, reserve.y));
  assert.deepEqual({ x: reserve.x, y: reserve.y }, loaded.safe(b.x + 45, b.y + 45));

  // An inactive member still needs valid data. Keep placement for fallen
  // active members and for supported older snapshots without the active flag.
  const bad = g.snapshot();
  bad.party.at(-1).x = -1;
  assert.throws(() => C.restore(bad));
  const active = g.snapshot();
  active.party[0].x = active.party[0].y = 0;
  active.party[0].hp = 0;
  delete active.party[0].active;
  const fixed = C.restore(active);
  const fallen = fixed.s.party[0];
  assert(fallen.active && fallen.hp === 0 && !fixed.blocked(fallen.x, fallen.y));
}
for (const petWorker of [false, true]) {
  const { g, b } = expeditionBase();
  let worker = g.activeParty()[0];
  if (petWorker) {
    const family = C.rules.gatheringTravel.petWorkerFamily;
    g.victory(family, 'normal');
    g.victory(family, 'true');
    assert(g.recruitPet(family, b.id));
    worker = g.s.party.at(-1);
    assert(worker.active);
  }
  Object.assign(worker, g.safe(b.x + 40, b.y + 40));
  assert(g.startResourceExpedition(b.id, 'vale', worker.id));
  assert(g.enter('supply-march'));
  const loaded = roundTrip(g);
  const away = loaded.s.party.find(u => u.id === worker.id);
  assert(!away.active && away.expeditionId === worker.expeditionId);
  assert.equal(away.y, worker.y);
  loaded.s.time = loaded.s.resourceExpeditions[0].finishAt;
  const returned = roundTrip(loaded);
  const member = returned.s.party.find(u => u.id === worker.id);
  assert(member.active && !member.expeditionId && !returned.blocked(member.x, member.y));
  assert.equal(returned.s.resourceExpeditions.length, 0);
}
{
  const g = new C('normal', 'paladin', () => 0.4, { nightmare: true });
  g.victory('thorn', 'normal');
  g.victory('thorn', 'true');
  const pet = g.unit('pet', 2700, 2700, 'thorn');
  pet.active = false;
  g.s.party.push(pet);
  assert(g.enter('side-vale-cellars'));
  const map = new Map();
  const storage = { getItem: k => map.get(k) ?? null, setItem: (k,v) => map.set(k,v) };
  const create = () => P.create({storage, Campaign: C});
  assert(create().save(g, {}));
  const loaded = create().load('normal');
  assert(loaded && loaded.isNightmare());
  const backup = P.prepareExternalExport(loaded, C);
  assert.equal(C.restore(JSON.parse(backup.text)).s.party.at(-1).x, pet.x);
  map.delete(P.saveKey('normal'));
  const p = create();
  const option = p.recoveryOptions('normal').find(o => o.source === 'checkpoint');
  assert(option);
  assert.equal(p.recover('normal', option.id).s.party.at(-1).active, false);
}
console.log('PASS reserve cross-map reload, reactivation, active placement, worker return and pet checkpoint');

// Seed the unlocks, then use actual Barracks recruitment, rest and activation.
// Every family visits a smaller map both active and in reserve.
{
  const { g, b } = expeditionBase();
  const families = Object.keys(C.rules.petCompanions);
  for (const family of families) {
    g.victory(family, 'normal');
    g.victory(family, 'true');
    assert(g.recruitPet(family, b.id), family);
    const pet = g.s.party.at(-1);
    if (pet.active) assert(g.restCompanion(pet.id));
  }
  assert(g.enter('archive'));
  g.awaken();
  const restored = roundTrip(g);
  const pets = restored.s.party.filter(u => u.type === 'pet');
  assert.deepEqual(pets.map(u => u.petFamily), families);
  assert(pets.every(u => !u.active && u.y > restored.zoneSize() + 420));
  assert(restored.enter('march'));
  for (const pet of pets) {
    assert(restored.activateCompanion(pet.id, b.id), pet.name);
    assert(restored.enter('archive'));
    const copy = roundTrip(restored);
    const live = copy.activeParty().find(u => u.id === pet.id);
    assert(live && live.petFamily === pet.petFamily && !copy.blocked(live.x, live.y));
    assert.equal(copy.s.party.filter(u => u.type === 'pet').length, families.length);
    assert(restored.enter('march'));
    assert(restored.restCompanion(pet.id));
  }
  console.log('PASS active and reserve reload for', families.length, 'pet families');
}

// Capture both roles through the combat path. Exercise manual rest, release
// on death, and retaining a fallen ally's active slot across a map change.
C.enableRoguePlaytest();
for (const policy of ['release', 'keep']) {
  const { g, b } = expeditionBase('rogue');
  assert(g.setRogueFallenCharmSlotPolicy(policy, b.id));
  const capture = role => {
    const foe = g.zone().enemies.find(e => e.y > 2000 && g.rogueCharmProfile(e)?.role === role);
    assert(foe);
    g.s.rogueCharmRng = 1972; // deterministic successful capture
    assert(g.rogueCharmAttempt(foe, 1, g.zoneId));
    return g.s.party.at(-1);
  };
  const ranged = capture('archer');
  const melee = capture('soldier');
  assert(g.restCompanion(ranged.id));
  melee.hp = 0;
  g.finishPartyDeath(melee);
  assert.equal(melee.active, policy === 'keep');
  assert(g.enter('archive'));
  const loaded = roundTrip(g);
  for (const original of [ranged, melee]) {
    const ally = loaded.s.party.find(u => u.id === original.id);
    assert.equal(ally.active, original.active);
    assert.equal(ally.hp, original.hp);
    assert.deepEqual(ally.charmOrigin, original.charmOrigin);
    assert.deepEqual(loaded.s.charmCaptures[ally.id], original.charmOrigin);
    if (ally.active) assert(!loaded.blocked(ally.x, ally.y));
    else assert.equal(ally.y, original.y);
  }
  const invalid = loaded.snapshot();
  delete invalid.charmCaptures[ranged.id];
  assert.throws(() => C.restore(invalid), /charm provenance/i);
}
console.log('PASS melee and ranged Charm ownership, manual rest and both fallen slot policies');

// Optional broader checks. Direct map entry isolates restoration from unlocks.
if (process.argv.includes('--all-maps')) {
  const maps = [
    ...C.data.regions.map(r => r.id),
    ...C.dungeonIds,
    ...C.rules.supplyRooms.map(r => r.id),
    ...C.rules.sideDungeons.map(r => r.id),
  ];
  let count = 0;
  for (const hero of Object.keys(C.classes)) {
    const g = new C('normal', hero, () => 0.4);
    const point = g.safe(874, 2864);
    const u = g.unit('archer', point.x, point.y);
    u.active = false;
    g.s.party.push(u);
    for (const id of maps) {
      assert(g.enter(id));
      const loaded = roundTrip(g);
      assert.equal(loaded.zoneId, id);
      assert.equal(loaded.s.party.find(p => p.id === u.id).y, point.y);
      count++;
    }
    const succession = new C('normal', hero, () => 0.4, { succession: true, nightmare: true });
    succession.enter('march');
    succession.enter('archive');
    succession.die();
    const pending = roundTrip(succession);
    assert(pending.s.challenge.pending);
    const next = hero === 'rogue' ? 'mage' : 'rogue';
    assert(pending.successor(next));
    assert.equal(roundTrip(pending).hero.class, next);
  }
  const retry = new C('normal', 'ranger', () => 0.4);
  retry.enter('march');
  retry.enter('archive');
  retry.die();
  assert.equal(roundTrip(retry).zoneId, 'archive');
  retry.die();
  assert.equal(roundTrip(retry).zoneId, 'march');
  console.log('PASS', count, 'class/map pairs, Nightmare succession and dungeon retries');
}
