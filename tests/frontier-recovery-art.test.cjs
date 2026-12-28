'use strict';
const assert = require('node:assert/strict');
const V = require('../src/prototype/visuals');
const S = require('../src/prototype/sprites');
const Campaign = require('../src/prototype/engine');
const g = new Campaign('normal', 'paladin', () => .73);
g.enter('frontier');
const homes = g.zone().props.filter(e => e.structure === 'frontier-patched-house');
assert(homes.some(e => e.id.startsWith('settlement-major')));
assert(homes.some(e => e.id.startsWith('settlement-minor')));
const point = { x: 100, y: 100 };
const lights = homes.map(e => V.lightingFixtures(e, point, 1, 3)[0]);
assert(lights.some(e => e.lit) && lights.some(e => !e.lit));
for (const [i, e] of homes.entries()) {
  assert.deepEqual(V.lightingFixtures(e, point, 1, 3), [lights[i]]);
  assert.equal(V.lightingFixtures(e, point, 1, 2).length, 0);
}
for (const id of ['rest','minor']) {
  const e = { ...g.visibleNPCs().find(n => n.id === id), renderKind: 'npc' };
  assert.equal(S.height(e, 3), 112);
  assert.equal(V.lightingFixtures(e, point, 1, 3).length, 1);
}
assert(V.frontierGroundRecoveryAt(528,2762) > .7);
console.log('PASS Frontier home lights, refuge labels and southwest regrowth');

// Upgrade an actual revision-5 delta while one escort fights and another is down.
const old = new Campaign('normal','paladin',()=>.73);
old.sceneryReferenceRevision=5;
old.enter('frontier');
const escorts = game => game.zone().enemies.filter(e=>e.pack==='frontier-pack-2');
const [active,down]=escorts(old);
Object.assign(active,{aggro:true,hp:30});
Object.assign(down,{hp:0,respawn:17,deathPaid:true});
old.zone().nodes[0].amount=41;
const resumed=Campaign.restore(Campaign.storageSnapshot(old.snapshot()));
const [fighting,fallen]=escorts(resumed);
assert.deepEqual([fighting.x,fighting.y,fighting.hp],[fighting.home.x,fighting.home.y,fighting.maxHp]);
assert.deepEqual([fallen.hp,fallen.respawn,fallen.deathPaid],[0,17,true]);
assert.equal(resumed.zone().nodes[0].amount,41);
assert.equal(resumed.zone().regionalWorks, 12);
for(const game of [resumed,g]){
  const z=game.zone();
  const units=z.enemies.filter(e=>['frontier-pack-2','frontier-pack-4','frontier-pack-7','field-warlord-guard-pair-3'].includes(e.pack));
  assert.equal(units.length,12);
  assert(units.every(e=>e.home.x>1550 && !game.blocked(e.home.x,e.home.y,z.id,24)));
  const convoy=z.npcs.find(n=>n.id==='convoy');
  assert.equal(convoy.x,1710);
  assert(game.route({x:450,y:500},convoy).length);
}
console.log('PASS Emberwatch escort, east bank stations, prior save and ordinary encounter reset');

const canopy = g.zone().props.filter(p => (!p.structure && p.icon === '🌳') ||
  ['regrowth-birch','regrowth-willow'].includes(p.structure));
assert(canopy.length > 0);
for (const tree of canopy) {
  assert(V.frontierGroundRecoveryAt(tree.x,tree.y) >= .14,
    tree.id + ' should stand on ground that supports grass');
}

const beds = g.zone().props.filter(V.frontierGroundDetail);
assert(beds.some(p=>p.structure==='garden'));
assert(beds.some(p=>p.structure==='battlefield-poppies'));
assert(beds.every(p=>!p.r), 'only bake nonblocking details into the terrain');
assert(g.zone().props.filter(p=>p.structure==='battlefield-poppies').every(V.frontierGroundDetail));
