'use strict';

const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');

// v0.9 regression: the Bastion's functional wings must stay reachable without
// requiring the player to accept a trap hit. This intentionally uses the same
// pessimistic, permanently-active inflated hazards as dungeon-pressure tests.
for (const mode of ['normal', 'nightmare']) {
  const c = new Campaign(mode, 'paladin', () => 0.9);
  c.enter('abyss');
  const traps = c.traps();
  assert.equal(traps.length, 18, mode + " must exercise all 18 Bastion traps");
  const zone = c.zone();
  const start = { x: c.hero.x, y: c.hero.y };
  const exit = zone.npcs.find(n => n.kind === 'exit');
  const cage = zone.npcs.find(n => n.kind === 'cage');
  const dragon = zone.enemies.find(e => e.type === 'boss' && e.family === 'abyss');
  assert(exit && cage && dragon, 'authored exit, Eren and the Abyss Dragon must exist');
  assert.deepEqual(start, { x: exit.x, y: exit.y }, 'test the actual entrance and return point');
  const rawBlocked = c.blocked.bind(c);
  const inflate = (t, r = 24) => ({
    ...t,
    radius: t.radius + r,
    length: t.length + 2 * r,
    halfWidth: (t.halfWidth || 28) + r,
  });

  c.blocked = (x, y, zone, r = 15, terrain) =>
    rawBlocked(x, y, zone, r, terrain) ||
    traps.some((t) => c.trapContains(inflate(t, 24 + r), { x, y }));

  // Check genuine landing points *inside* the functional wings; do not use
  // c.safe() to silently move an unsafe requested destination elsewhere.
  const plan=Campaign.rules.dungeonArchitecture.abyss;
  const [upper, lower]=plan.passages.map(({x,y})=>({x,y}));
  const at=(x,y)=>({x:x*plan.space.scale,y:y*plan.space.scale});
  const destinations = [
    ["upper cave",upper],
    ["lower cave",lower],
    ["hatchery", at(2630,650)],
    ["feeding terraces", at(805,2695)],
    ["training", at(1970,510)],
    ["bridge", at(2150,2150)],
    ["launch", at(2750,2750)],
    ["aerie rescue", Campaign.rules.dungeonArchitecture.abyss.interception.release],
    ["workshop interception", Campaign.rules.dungeonArchitecture.abyss.interception.landing],
    ['Eren', { x: cage.x, y: cage.y }],
    ['Abyss Dragon', { x: dragon.x, y: dragon.y }],
  ];
  assert(!c.blocked(start.x, start.y, 'abyss', 15), 'entrance must be safe');

  for (const [name, destination] of destinations) {
    assert(
      !c.blocked(destination.x, destination.y, 'abyss', 15),
      mode + ' ' + name + ' checkpoint must be clear of geometry and inflated traps',
    );
    const origin=plan.below(destination)?lower:start;
    if(plan.below(destination)) assert(!c.route(start,destination).length);
    if(name==='lower cave') continue;
    for (const [from, to, direction] of [
      [origin, destination, 'entry'],
      [destination, origin, 'return'],
    ]) {
      const route = c.route(from, to);
      assert(route.length > 0, mode + ' ' + name + ' must have a trap-free ' + direction + ' route');
      assert.deepEqual(route.at(-1), to, name + ' route must reach the actual checkpoint');
      let previous = from;
      for (const waypoint of route) {
        assert(!c.blocked(waypoint.x, waypoint.y, 'abyss', 15), name + ' route waypoint must be safe');
        assert(c.clearSegment(previous, waypoint, 15), name + ' route segment must be clear');
        previous = waypoint;
      }
    }
  }
  c.blocked = rawBlocked;
  console.log('PASS ' + mode + ' Abyss wings, Eren and dragon have round-trip inflated-hazard routes');
}
