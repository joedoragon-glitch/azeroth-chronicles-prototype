'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const roll = () => .73;
const pack = C.rules.cinderInspection.escortPack;
const minister = z => z.enemies.find(e => e.family === 'cindermaw' && e.type === 'boss');
const guards = z => z.enemies.filter(e => e.veraEscort);
const save = g => JSON.parse(JSON.stringify(C.storageSnapshot(g.snapshot())));
for (const mode of ['normal','nightmare']) {
  const g = new C(mode, 'ranger', roll);
  g.enter('crown');
  const z = g.zone(), b = minister(z), pair = guards(z);
  const original = z.enemies.map(e => e.id);
  assert.equal(b.pack, pack);
  assert.deepEqual(z.enemies.filter(e => e.pack === pack), [...pair,b]);
  assert.deepEqual(pair.map(e => [e.species, !!e.ranged, !!e.hybrid]),
    [['ashbeast',false,false],['ashbeast',true,true]]);
  const former = z.enemies.filter(e => e.pack === 'crown-pack-2');
  assert.equal(former.length, 3);
  assert(pair.every(e => e.veraHomePack === 'crown-pack-2'));
  assert.equal(z.enemies.filter(e => e.pack?.startsWith('field-cindermaw-guard-pair-')).length,12);
  const ids = pair.map(e => e.id);
  const restored = C.restore(save(g),roll);
  assert.deepEqual(restored.veraCaptive().escortGuardIds,ids.slice().reverse());
  assert.deepEqual(guards(restored.zone()).map(e=>e.veraHomePack),pair.map(e=>e.veraHomePack));
  // An earlier assigned pair wins over both proximity and fresh roster slots.
  const raw = g.snapshot(), old = raw.zones.crown;
  old.cinderInspectionVersion = 1;
  delete minister(old).pack;
  for (const u of guards(old)) {
    u.pack = u.veraHomePack;
    delete u.veraHomePack;
    delete u.veraEscort;
  }
  const selected = old.enemies.filter(e => e.pack === 'crown-pack-2').slice(0,2);
  const previous = selected.map(e=>e.id);
  old.npcs.find(n=>n.id==='cage-cindermaw').escortGuardIds = previous;
  for (const u of selected) u.veraEscort = true;
  selected[0].hp = 0;
  old.packTimers[selected[0].id] = 37;
  const migrated = C.restore(C.storageSnapshot(raw),roll);
  const current = migrated.zone();
  assert.deepEqual(current.enemies.map(e=>e.id),original);
  assert.deepEqual(guards(current).map(e=>e.id),previous);
  assert(guards(current).every(e=>e.pack===pack));
  assert.equal(guards(current)[0].hp,0);
  assert.equal(current.packTimers[previous[0]],37);
  const leader = minister(current);
  leader.hp = 0;
  migrated.kill(leader);
  assert(!current.enemies.some(e=>e.pack===pack));
  assert(guards(current).every(e=>e.pack==='crown-pack-2'));
  assert.equal(current.packTimers[previous[0]],37);
  const after = C.restore(save(migrated),roll);
  assert(!after.zone().enemies.some(e=>e.pack===pack));
  assert.equal(after.zone().enemies.filter(e=>e.pack==='crown-pack-2').length,5);
  console.log('PASS',mode,'Cindermaw fixed pack, old IDs, timer, defeat and reload');
}
