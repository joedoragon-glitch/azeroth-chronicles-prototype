'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const g = new Campaign('normal', 'mage', () => 0.73);
g.skipTutorial();
g.s.rescued.thorn = true;
g.trainExpedition('thorn');
g.enter('highlands');
const z = g.zone(), supplier = z.npcs.find(p => p.kind === 'supplier');
const balances = game => game.zone().nodes.map(n => n.amount);
const current = [220, 110, 90, 220];
assert.deepEqual(balances(g), current);
assert.deepEqual(z.nodes.map(n => [n.tributeId, n.x, n.y]), [
  ['ore-shipment', 810, 520], ['stone-toll', 1465, 1050],
  ['timber-toll', 1735, 2420], ['ogre-cache', 3020, 2135],
]);
assert.equal(g.hiddenTributeNodes().length, 4);
const old = g.snapshot(), region = old.zones.highlands;
region.nodes.forEach((n, i) => { n.amount = [220, 160, 130, 130][i]; });
assert.deepEqual(balances(Campaign.restore(old)), current);
region.nodes[1].amount = 145;
old.gathered.highlands = 15;
old.discovered['highlands:tribute:stone-toll'] = true;
const reload = data => Campaign.restore(Campaign.restore(data).snapshot());
const partial = reload(old);
assert.deepEqual(balances(partial), [220, 145, 130, 130]);
assert.deepEqual(partial.visibleResourceNodes().map(n => n.tributeId), ['stone-toll']);
// A pre-layout save can have harvested tribute but no explicit discovery flag.
delete region.highlandsTributeVersion;
delete old.discovered['highlands:tribute:stone-toll'];
const legacy = reload(old);
assert.deepEqual(legacy.visibleResourceNodes().map(n => n.tributeId), ['stone-toll']);
assert.deepEqual(balances(legacy), [220, 145, 130, 130]);
for (const n of z.nodes) {
  let h = Campaign.restore(g.snapshot());
  h.zone().buildings.push({ id: 'camp', kind: 'barracks', progress: 4, full: false,
    queue: 0, x: supplier.x, y: supplier.y });
  h.s.party = [h.unit('soldier', supplier.x, supplier.y)];
  assert(!h.scoutTribute(n.id));
  assert(h.scoutTribute(n.id, 'camp'));
  h = Campaign.restore(h.snapshot());
  assert(!h.tributeKnown(n));
  assert.equal(h.s.gatheringTarget.id, n.id);
  h.zone().enemies = []; // Isolate worker navigation from combat.
  const source = h.zone().nodes.find(p => p.id === n.id), worker = h.s.party[0];
  for (let tick = 0; tick < 650 && !worker.carry; tick++) {
    h.s.time += 0.1;
    h.updateParty(0.1);
  }
  assert(h.tributeKnown(source) && worker.carry > 0 && source.amount < n.amount, n.id);
  assert(Math.hypot(worker.x - n.x, worker.y - n.y) <= 48 && h.line(worker, source));
  assert.equal(h.hero.gold, g.hero.gold);
}
console.log('PASS Ironroot balances, legacy discoveries, unchanged coordinates and four physical searches across reload');
