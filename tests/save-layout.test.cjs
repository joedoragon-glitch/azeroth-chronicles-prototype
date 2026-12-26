'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const P = require('../src/prototype/persistence');
const L = require('../src/prototype/save-layout');
const clone = structuredClone;
const memory = new Map([['diagnostic-load', 'a'.repeat(130000)]]);
let now = 1700000000000;
const storage = {
  getItem: (k) => memory.get(k) ?? null,
  setItem(k, v) {
    const size = [...memory].reduce(
      (n, [a, b]) => (a === k ? n : n + a.length + b.length),
      k.length + v.length,
    );
    if (size > 2621440) throw Error('quota');
    memory.set(k, v);
  },
};
function session() {
  return P.create({ Campaign: C, storage, now: () => now });
}
function checkLayout(game) {
  const snapshot = game.snapshot();
  const expected = L.clean(clone(snapshot));
  const packed = L.pack(clone(snapshot));
  const raw = JSON.stringify(packed);
  const expanded = JSON.parse(raw);
  L.expand(expanded);
  assert.deepEqual(expanded, expected);
  assert.deepEqual(C.validate(packed), C.validate(expected));
  assert.deepEqual(
    C.restore(packed, () => 0.2).snapshot(),
    C.restore(expected, () => 0.2).snapshot(),
  );
  return packed;
}
const dev = new C('developer', 'paladin', () => 0.2);
for (const { id } of [
  ...C.data.regions,
  ...C.dungeonIds.map((id) => ({ id })),
  ...C.rules.sideDungeons,
  ...C.rules.supplyRooms,
])
  dev.enter(id);
assert.equal(Object.keys(dev.s.zones).length, 19);
const packed = checkLayout(dev);
assert(JSON.stringify(packed).length < JSON.stringify(dev.snapshot()).length * 0.55);
assert.equal(packed.zones.vale.props.layout, 'world-347');
const altered = clone(packed);
altered.zones.vale.props.layout = 'future';
assert.throws(() => C.restore(altered));
const bad = clone(packed);
bad.zones.vale.props.changes = [[9999, {}]];
assert.throws(() => C.restore(bad));
const invalid = clone(packed);
invalid.zones.vale.enemies[0].spawn347 = 99999;
assert.throws(() => C.restore(invalid));
const normal = new C('normal', 'mage', () => 0.8);
const z = normal.zone();
z.props[0].custom = true;
z.props[0].x++;
z.props.pop();
z.props.push({ id: 'custom-original', custom: true, structure: 'tree', x: 800, y: 800, r: 0 });
z.enemies[0].hp = 0;
z.enemies[0].deathPaid = true;
z.enemies[0].respawn = 17;
z.enemies[0].gold = 123;
z.enemies[0].name = 'Changed name';
normal.event('swing', { x: 300 });
normal.event('rescue', { family: 'thorn' });
normal.event('bossDefeat', { family: 'thorn', form: 'normal' });
const local = checkLayout(normal);
assert.deepEqual(
  local.statistics.events.map((e) => e.type),
  ['rescue', 'bossDefeat'],
);
assert(normal.s.statistics.events.some((e) => e.type === 'swing'));
const restored = C.validate(local);
restored.zones.vale.props[1].x += 90;
assert.equal(C.validate(local).zones.vale.props[1].x, z.props[1].x);
const exported = JSON.parse(P.prepareExternalExport(normal, C).text);
assert(Array.isArray(exported.zones.vale.props));
assert(exported.zones.vale.enemies.every((e) => !Object.hasOwn(e, 'spawn347')));
assert(C.restore(exported));
const nightmare = new C('nightmare', 'ranger', () => 0.2, { succession: true });
checkLayout(nightmare);
for (const game of [dev, normal, nightmare]) {
  const mode = game.s.mode;
  const p = session();
  assert(p.save(game, {}));
  now += 61000;
  game.hero.gold++;
  assert(p.save(game, {}));
  assert.equal(JSON.parse(storage.getItem(P.saveKey(mode))).hero.gold, game.hero.gold);
  assert(memory.has(P.checkpointKey(mode)));
}
for (const game of [dev, normal, nightmare]) {
  const mode = game.s.mode;
  memory.set(P.saveKey(mode), '{');
  const p = session();
  assert(!p.load(mode));
  const option = p.recoveryOptions(mode)[0];
  assert(option);
  assert.equal(p.recover(mode, option.id).hero.gold, game.hero.gold - 1);
  assert.equal(session().load(mode).hero.gold, game.hero.gold - 1);
}
console.log(
  'PASS frozen layout round trips, exceptions, identities, exports, shared capacity and recovery',
);
