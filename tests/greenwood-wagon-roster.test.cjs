'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
function wagon(z) {
  return z.enemies.filter(e => ['vale-pack-6', 'vale-pack-10'].includes(e.pack));
}
function check(g) {
  const z = g.zone(), group = wagon(z);
  assert.equal(z.enemies.length, 33);
  assert.equal(group.length, 5);
  assert.equal(group.filter(e => e.pack === 'vale-pack-6').length, 3);
  assert.equal(z.enemies.filter(e => e.species === 'goblin').length, 12);
  assert.equal(z.enemies.filter(e => e.pack?.startsWith('stronghold-goblin-road-fort') &&
    e.species === 'goblin').length, 4);
  assert.equal(group.filter(e => g.enemyRanged(e)).length, 1);
  for (const e of group) {
    assert.equal(e.species, 'skeleton');
    assert.equal(e.icon, C.data.species[0][1][2]);
    if (g.enemyRanged(e)) {
      assert.equal(e.pack, 'vale-pack-6');
      assert.equal(e.name, 'Skeleton bow guard');
      for (const [key, value] of Object.entries(C.rules.rangedProfiles.skeleton))
        assert.equal(e[key], value);
    } else assert.equal(e.name, 'Skeleton');
  }
}
for (const mode of ['normal', 'nightmare']) {
  const g = new C(mode, 'mage');
  check(g);
  const older = g.snapshot();
  const prior = wagon(older.zones.vale);
  for (const e of prior) {
    Object.assign(e, { species: 'goblin', name: 'Goblin', icon: C.data.species[0][0][2] });
    if (e.ranged) Object.assign(e, C.rules.rangedProfiles.goblin, { name: 'Goblin slinger' });
  }
  prior[0].hp -= 5;
  prior[0].hpTarget = prior[0].hp - 3;
  const trace = group => group.map(e => [e.id, e.pack, e.home, e.hp, e.hpTarget, e.level, e.gold, e.xp]);
  const expected = trace(prior);
  const wire = JSON.parse(JSON.stringify(C.exportSnapshot(older)));
  // Pre-swap v5 skeletons omitted level (mask bit 2). Never let a test
  // silently switch to a full snapshot that bypasses this compatibility case.
  const skeletons = wire.zones.vale.enemies.filter(e => e.species === 'skeleton' && !e.guard &&
    !e.strongholdResident);
  assert.ok(skeletons.length && skeletons.every(e => (e.generated & 4) && e.level === undefined));
  const restored = C.restore(wire);
  check(restored);
  assert.deepEqual(trace(wagon(restored.zone())), expected);
  const updated = C.exportSnapshot(restored.snapshot());
  assert.ok(wagon(updated.zones.vale).every(e => e.level === 1));
  const again = C.restore(updated);
  check(again);
  assert.deepEqual(trace(wagon(again.zone())), expected);
}
console.log('PASS Greenwood merchant wagon roster and saved campaigns');
