'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const g = new Campaign('normal', 'mage', () => 0.73);
g.skipTutorial();
g.s.rescued.thorn = true;
g.trainExpedition('thorn');
g.enter('march');
const z = g.zone(), supplier = z.npcs.find(p => p.kind === 'supplier');
const amounts = game => game.zone().nodes.map(n => n.amount);
const current = [180, 100, 200, 160];
assert.deepEqual(amounts(g), current);
assert.equal(g.visibleResourceNodes().length, 2);
const old = g.snapshot(), region = old.zones.march;
delete region.marchTributeVersion;
region.nodes.forEach((n, i) => {
  delete n.concealedTribute;
  n.amount = [200, 150, 160, 130][i];
});
Object.assign(region.nodes[1], { x: 1790, y: 1680 });
Object.assign(region.nodes[3], { x: 2025, y: 2685 });
assert.deepEqual(amounts(Campaign.restore(old)), current);
old.discovered['march:tribute:lantern-cache'] = true;
region.nodes[3].amount = 47.5;
const restored = Campaign.restore(Campaign.restore(old).snapshot());
assert.deepEqual(amounts(restored), [200, 150, 160, 47.5]);
assert(restored.tributeKnown(restored.zone().nodes[3]));
assert.deepEqual(restored.zone().nodes.map(n => [n.x, n.y]), z.nodes.map(n => [n.x, n.y]));
assert.deepEqual([z.nodes[1], z.nodes[3]].map(n => [n.x, n.y]), [[880, 2240], [2260, 3030]]);
for (const n of z.nodes) {
  let h = Campaign.restore(g.snapshot());
  const camp = { id: 'search-base', kind: 'barracks', progress: 3, full: false, queue: 0,
    x: supplier.x, y: supplier.y };
  h.zone().buildings.push(camp);
  h.s.party = [h.unit('soldier', supplier.x, supplier.y)];
  assert(!h.blocked(n.x, n.y, 'march', 15));
  if (n.hidden) {
    assert(!h.gather(n.id));
    assert(!h.scoutTribute(n.id));
    assert(!h.scoutTribute(n.id, camp.id));
    camp.progress = 4;
    assert(h.scoutTribute(n.id, camp.id));
    h = Campaign.restore(h.snapshot());
    assert.equal(h.s.gatheringTarget.id, n.id);
    assert(h.s.party[0].order.scouting);
    assert(!h.tributeKnown(n));
  } else assert(h.gather(n.id));
  h.zone().enemies = []; // Isolate real navigation from encounters.
  const source = h.zone().nodes.find(p => p.id === n.id), worker = h.s.party[0];
  for (let tick = 0; tick < 650 && !worker.carry; tick++) {
    h.s.time += 0.1;
    h.updateParty(0.1);
  }
  assert(h.tributeKnown(source) && worker.carry > 0 && source.amount < n.amount, n.id);
  if (n.hidden) assert(Math.hypot(worker.x - n.x, worker.y - n.y) <= 48 && h.line(worker, source));
  assert.equal(h.hero.gold, g.hero.gold);
  for(let tick=0;tick<1000 && h.hero.gold===g.hero.gold;tick++){
    h.s.time+=.1;
    h.updateParty(.1);
  }
  assert(h.hero.gold>g.hero.gold,n.id+' delivered');
  assert(Math.abs(n.amount-source.amount-(h.hero.gold-g.hero.gold)-worker.carry-(h.s.tributeRemainder||0))<1e-5);

}

// The first expanded layout used temporary coordinates. Preserve cargo and
// assigned work, but discard the old trail across the changed channels.
{
  const h=Campaign.restore(g.snapshot()), node=h.zone().nodes[0];
  h.s.party=[h.unit('soldier',supplier.x,supplier.y)];
  assert(h.gather(node.id));
  const snapshot=h.snapshot(), m=snapshot.zones.march, u=snapshot.party[0];
  m.marchTributeVersion=1;
  Object.assign(m.nodes[0],{x:1130,y:1440,amount:167.5});
  u.carry=12.5;
  u.order.type='deposit';
  u.order.journey={returning:false,points:[{x:1130,y:1440}]};
  const r=Campaign.restore(snapshot);
  assert.equal(r.s.party[0].carry,12.5);
  assert.equal(r.s.party[0].order.id,node.id);
  assert(!r.s.party[0].order.journey);
  assert.equal(r.zone().nodes[0].amount,167.5);
  assert.equal(r.s.gatheringTarget.id,node.id);
  assert.deepEqual(r.zone().nodes.map(n=>[n.x,n.y]),[[1160,2270],[880,2240],[1810,1530],[2260,3030]]);
  const ancient=g.snapshot();
  ancient.gathered.march=137;
  ancient.zones.march.nodes=[{id:'gather-march',x:600,y:760,amount:223,icon:'💎'}];
  delete ancient.zones.march.resourceDepositsVersion;
  const converted=Campaign.restore(ancient);
  assert.equal(converted.zone().nodes.reduce((a,n)=>a+n.amount,0),503);
  assert.equal(converted.hiddenTributeNodes().length,2);
}
console.log('PASS Marches tribute, migrated cargo and orders, four searches or harvests and deliveries');
