'use strict';
// Focused watermill geography, traversal and one-time v4 scene repair.
// This is not a visual/artistic acceptance test or a full campaign suite.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { rng } = require('../tools/greenwood-layout/fixtures.cjs');
const cfg = C.rules.greenwoodLayout;
assert.equal(cfg.version, 2, 'new geography is the active layout');
assert.equal(C.data.regions[0].size, 3200);
assert.equal(cfg.upperCreek[0].y, 0, 'northern tributary starts at map edge');
assert(cfg.upperCreek.at(-1).y < cfg.pond.y, 'creek feeds upstream pond');
assert.deepEqual(
  cfg.waters.filter((p) => p.shallow).length,
  1,
  'only northern source extension is walkable shallow water',
);
assert.equal(C.rules.terrain[0][0].pools.length, 5);
assert.equal(C.rules.terrain[0][0].blockingPools.length, 4);
// #820 established the approved DRY Thornfang homestead at the former
// eastern pond. A mill improvement must never resurrect its retired lake.
assert.equal(C.rules.terrain[0].length, 1, 'no retired eastern water circle');
assert.equal(C.rules.barriers[0].gaps.length, 2, 'no third main-river bridge');

const crossMid = (c) => ({
  x: (c.from.x + c.to.x) / 2,
  y: (c.from.y + c.to.y) / 2,
});
const isSame = (p, lane) => Array.isArray(p) && p.length === lane.length &&
  p.every((q, j) => Math.hypot(q.x - lane[j].x, q.y - lane[j].y) < 0.01);
const seen = new Set();
for (const seed of [0x47564101,0x47564102,0x47564103,0x47564104]) {
  const g = new C('normal', 'paladin', rng(seed)), z = g.zone();
  const bridge = cfg.millBridge;
  assert(z.greenwoodWatermillVersion === 2, 'new scene repair marker set');
  assert.equal(z.greenwoodHomesteadVersion,1,'current dry eastern homestead retained');
  assert(!C.rules.terrain[0].some((water)=>water.kind==='water' &&
    water.x===2720 && water.y===1320),'retired eastern pond stays absent');
  assert.equal(z.bridgeApproaches.length, 2);
  assert.equal(z.roads.filter((p) => isSame(p, cfg.millServiceLane)).length, 1);
  assert.equal(z.footpaths.filter((p) => isSame(p, cfg.millDoorFootpath)).length, 1);
  assert.equal(z.greenwoodRoutes.length,33,'existing 32 routes plus mill-to-town path');
  assert(z.roads.slice(0,4).some((road)=>road.some((point)=>
    Math.hypot(point.x-cfg.millServiceLane[0].x,point.y-cfg.millServiceLane[0].y)<0.01)),
    'the mill farm spur branches from an EXISTING road, not isolated terrain');
  assert.deepEqual(cfg.millDoorFootpath[0],cfg.millServiceLane.at(-1),
    'pedestrian path starts exactly at the dry farm-track terminus');
  assert.deepEqual(cfg.millDoorFootpath.at(-1),cfg.millEntrance,
    'footpath reaches the actual mill entrance landing');
  assert.equal(z.props.filter((p) => p.id === 'greenwood-working-mill').length,1);
  assert.equal(z.props.filter((p) => p.id === 'greenwood-mill-sluice').length,1);
  assert.equal(z.enemies.filter((e) => e.type === 'mob' && !e.summon && e.captainProfile !== 'vale-mason').length, 32);
  assert.equal(z.nodes.reduce((n,p)=>n+p.amount,0),540);
  assert(z.props.length <= 499 + 3, 'seeded baseline plus three bank trees');
  for (const id of ['greenwood-working-mill','greenwood-mill-0','greenwood-mill-1','greenwood-mill-2']) {
    const p = z.props.find((e)=>e.id===id);
    assert(p, 'retained unique mill work object '+id);
    assert(g.distanceToRoad(z,p)+0.01>=g.roadSetback(p),
      'mill/working objects keep visual space beside road: '+id);
  }

  const center = crossMid(bridge);
  assert.equal(C.rules.rainPoolBlocked(C.rules.terrain[0][0].blockingPools,
    center.x,center.y,0),true,
    'bridge is over actual deep tailrace water, not a dry decorative crossing');
  assert.equal(g.blocked(center.x,center.y,'vale',12,true),false,
    'timber deck genuinely passes the deep tailrace');
  assert.equal(g.blocked(cfg.tailrace[1].x,cfg.tailrace[1].y,'vale',0,true),true,
    'tailrace beyond deck remains impassable');
  assert.equal(g.blocked(cfg.upperCreek[2].x,cfg.upperCreek[2].y,'vale',0,true),false,
    'upper source is deliberately shallow, not an unmarked new strategic barrier');
  assert.equal(g.clearSegment(bridge.from, bridge.to, 12),true,
    'whole bridge crossing, not only the center, is physically usable');
  assert.equal(bridge.width, 84 * cfg.scale);
  const dx = bridge.to.x - bridge.from.x, dy = bridge.to.y - bridge.from.y;
  const length = Math.hypot(dx, dy);
  for (const offset of [-23, 23]) {
    const shift = (point) => ({ x: point.x - dy / length * offset, y: point.y + dx / length * offset });
    assert(g.clearSegment(shift(bridge.from), shift(bridge.to), 15),
      'an off-center hero can walk across the full timber deck');
  }
  assert(!g.blocked(cfg.millEntrance.x,cfg.millEntrance.y,'vale',12,true),
    'the visible mill loading entrance has dry terrain');
  assert(!g.blocked(cfg.millEntrance.x,cfg.millEntrance.y,'vale',12),
    'the entrance also has a real body-clear landing outside mill scenery');
  const approach=g.route(cfg.millServiceLane[0],cfg.millEntrance);
  assert(approach.length>0 &&
    Math.hypot(approach.at(-1).x-cfg.millEntrance.x,
      approach.at(-1).y-cfg.millEntrance.y)<0.01,
    'the real native route ends AT the entrance, not at a substituted safe point');
  for (let i=1;i<cfg.millDoorFootpath.length;i++)
    assert(g.clearSegment(cfg.millDoorFootpath[i-1],cfg.millDoorFootpath[i],12,true),
      'every footpath leg physically follows dry ground or the real timber deck: '+i);

  const culvert = cfg.creekCulvert;
  const streamPoint = crossMid(culvert);
  assert.equal(g.blocked(streamPoint.x, streamPoint.y, 'vale', 12, true), false,
    'northern freight road remains traversable over the shallow creek culvert');
  assert.equal(g.clearSegment(culvert.from, culvert.to, 12), true,
    'culvert road surface is passable end to end, not just at its midpoint');
  const woodland = cfg.woodlandCulvert;
  const woodlandCenter = crossMid(woodland);
  assert.equal(woodland.kind, culvert.kind);
  assert(woodland.width < culvert.width, 'the woodland culvert matches the narrower lane');
  assert(g.clearSegment(woodland.from, woodland.to, 12, true),
    'the second culvert spans the already walkable creek without creating a barrier');
  assert(Math.abs(woodlandCenter.x / cfg.scale - 1262) < 1 &&
    Math.abs(woodlandCenter.y / cfg.scale - 274.5) < 1,
    'the deck is centered on the upstream road and creek intersection');
  assert.equal(g.blocked(cfg.millServiceLane[0].x,cfg.millServiceLane[0].y,'vale',12,true),
    false,'farm route starts on dry, walkable ground');

  const snap = g.snapshot();
  const key = JSON.stringify([
    snap.zones.vale.nodes.map((p)=>[p.id,p.amount]),
    snap.zones.vale.npcs.map((p)=>[p.id,p.x,p.y]),
    snap.zones.vale.enemies.map((p)=>[p.id,p.home?.x,p.home?.y]),
  ]);
  delete snap.zones.vale.greenwoodWatermillVersion;
  snap.zones.vale.roads = snap.zones.vale.roads.filter((p)=>!isSame(p,cfg.millServiceLane));
  snap.zones.vale.footpaths = snap.zones.vale.footpaths.filter((p)=>!isSame(p,cfg.millDoorFootpath) && !isSame(p,cfg.millTownPath));
  snap.zones.vale.greenwoodRoutes = (snap.zones.vale.greenwoodRoutes || []).filter(
    (r)=>!isSame(r.points,cfg.millServiceLane) && !isSame(r.points,cfg.millTownPath));
  snap.zones.vale.props = snap.zones.vale.props.filter(p => !p.id?.startsWith('greenwood-mill-bank-'));
  const original = JSON.stringify(snap);
  const old = C.restore(snap,rng(seed)),oz=old.zone();
  assert.equal(JSON.stringify(snap),original,'no input save mutation');
  assert.equal(oz.greenwoodWatermillVersion,2,'one-time additive connected upgrade applied');
  assert.equal(oz.roads.filter((p)=>isSame(p,cfg.millServiceLane)).length,1);
  const again=C.restore(old.snapshot(),rng(seed));
  for (const scene of [oz, again.zone()]) {
    assert.equal(scene.footpaths.filter(p => isSame(p,cfg.millTownPath)).length,1);
    assert.equal(scene.greenwoodRoutes.filter(r => isSame(r.points,cfg.millTownPath)).length,1);
    assert.equal(scene.props.filter(p => p.id?.startsWith('greenwood-mill-bank-')).length,3);
  }
  assert.equal(again.zone().roads.filter((p)=>isSame(p,cfg.millServiceLane)).length,1,
    'repeat restoration never duplicates mill access');
  assert.equal(again.zone().footpaths.filter((p)=>isSame(p,cfg.millDoorFootpath)).length,1,
    'repeat restoration never duplicates a mill door path');
  assert.equal(JSON.stringify([
    again.zone().nodes.map((p)=>[p.id,p.amount]),
    again.zone().npcs.map((p)=>[p.id,p.x,p.y]),
    again.zone().enemies.map((p)=>[p.id,p.home?.x,p.home?.y]),
  ]),key,'resource, sites and enemy homes remain stable');
  seen.add(oz.props.length);
}
assert(seen.size >= 1);
console.log('PASS Greenwood mill: source-to-edge, two original crossings, genuine local deck, shallow upstream, preserved counts, stable repeated v4 restoration');

// The normal focused PR workflow already uploads greenwood-mill-river/.
// Run the five-scene native capture only on this feature branch in CI;
// standalone local execution is available for visual review as well.
if (process.env.CI && process.env.GITHUB_HEAD_REF ===
  'design/greenwood-watermill-district-20261105')
  require('../tools/greenwood-layout/watermill-review.cjs');

// Existing scene-5 campaigns can carry both copies of the older mill path.
{
  const game = new C('normal', 'mage', () => 0.73);
  game.enter('vale');
  const z = game.zone();
  const oldPath = [[1200,1660],[1210,1575],[1250,1495],[1400,1490],[1290,1490],[1210,1485]]
    .map(([x, y]) => ({ x, y }));
  delete z.greenwoodBankRevision;
  z.greenwoodRoutes[18].points = oldPath;
  const doorIndex = z.footpaths.findIndex((path) =>
    JSON.stringify(path) === JSON.stringify(cfg.millDoorFootpath));
  assert(doorIndex >= 0);
  z.footpaths[doorIndex] = oldPath;
  const prop = (zone, id) => zone.props.find((p) => p.id === id);
  Object.assign(prop(z, 'settlement-major-6'), { x: 1390, y: 600 });
  Object.assign(prop(z, 'greenwood-carpenter-0'), { x: 1160, y: 450, custom: true });
  const residents = (zone) => zone.npcs.map(({ id, x, y, servicePoint }) => [id, x, y, servicePoint]);
  const saved = JSON.parse(JSON.stringify(game.snapshot()));
  const prior = JSON.parse(JSON.stringify(saved));
  prior.zones.vale.greenwoodBankRevision = 1;
  Object.assign(prop(prior.zones.vale, 'settlement-major-6'), { x: 1416, y: 589 });
  const repaired = C.restore(prior, () => 0.73).zone();
  assert.equal(prop(repaired, 'settlement-major-6').y, 604);
  assert.equal(repaired.greenwoodBankRevision, 2);
  const loaded = C.restore(saved, () => 0.73);
  for (const scene of [loaded.zone(), C.restore(loaded.snapshot(), () => 0.73).zone()]) {
    assert.deepEqual(residents(scene), residents(z));
    assert.equal(prop(scene, 'settlement-major-6').x, 1416);
    assert.equal(prop(scene, 'settlement-major-6').y, 604);
    assert.equal(prop(scene, 'greenwood-carpenter-0').x, 1160);
    assert.deepEqual(scene.greenwoodRoutes[18].points, cfg.millDoorFootpath);
    assert(scene.footpaths.some((path) => JSON.stringify(path) === JSON.stringify(cfg.millDoorFootpath)));
    assert.equal(scene.greenwoodRoutes.length, 33);
  }
}
for (const [lo, hi] of C.rules.barriers[0].gaps) {
  const game = new C('normal', 'mage', () => 0.73);
  game.enter('vale');
  const y = (lo + hi) / 2;
  const [west, east] = C.rules.channelBanks(0, y);
  const a = { x: west - 50, y }, b = { x: east + 50, y };
  assert(game.clearSegment(a, b, 15) && game.clearSegment(b, a, 15));
}
console.log('PASS Millhaven bank migration, custom scenery, service anchors and both Greenwood decks');
