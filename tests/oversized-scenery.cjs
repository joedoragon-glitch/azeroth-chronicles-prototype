// Focused engine checks for #1008. Zone entry here is scripted, not earned progress.
'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const art = require('../src/prototype/visuals.js');

const g = new Campaign('normal', 'ranger');
const tent = g.zone().props.find(p => p.id === 'greenwood-den-0');
const copy = { ...tent };
art.furnishProp(copy, 'vale');
assert.equal(copy.bivouac, 1);
assert.equal(copy.portArt, undefined);
assert.equal(tent.portArt, 'tent');

assert(g.enter('highlands'));
const iron = g.zone();
assert.equal(iron.props.find(p => p.id === 'stronghold-ogre-hearth-fort-prop-0').portArt, 'tent');
assert.equal(art.caravanScenery.length, 2);
for (const beast of art.caravanScenery) {
  assert(beast.decorative && !beast.r && !beast.kind);
  assert.equal(art.featureScale(beast), 1.08);
  assert(!iron.props.some(p => p.id === beast.id));
}
function checkTransport(zone) {
  const camels = zone.npcs.filter(n => n.icon === '🐫');
  assert.equal(camels.length, 1);
  assert.equal(art.featureScale(camels[0]), 1.08);
}
checkTransport(iron);
g.hero.gold = g.travelFare(2, 1);
assert(g.travel(1));
checkTransport(g.zone());
assert.equal(g.hero.gold, 0);
const snapshot = g.snapshot();
const frontier = snapshot.zones.frontier;
const posts = zone => zone.props.filter(p => p.structure === 'watchpost');
const expected = posts(g.zone()).map(p => [p.id, p.x, p.y]);
assert.equal(expected.length, 6);
frontier.regionalWorks = 1;
for (const p of posts(frontier)) {
  if (p.id === 'frontier-layout-route-inspection-spur-55') p.x = 2580;
  if (p.id === 'frontier-layout-roadworks-yard-22') Object.assign(p, {x: 1100.817, y: 434.442});
}
const restored = Campaign.restore(snapshot);
assert.deepEqual(posts(restored.zone()).map(p => [p.id, p.x, p.y]), expected);
assert(restored.travel(-1));
checkTransport(Campaign.restore(restored.snapshot()).zone());
console.log('PASS scenery, v4 placement upgrade and paid caravan round trip');
