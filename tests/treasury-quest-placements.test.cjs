'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');

for (const [region, former] of Object.entries({
  highlands: [[745, 190], [780, 800], [195, 780]],
  crown: [[860, 300], [270, 700], [1190, 1170]],
})) {
  const game = new Campaign('normal', 'mage', () => 0.73);
  const room = 'supply-' + region;
  game.enter(room);
  const previous = game.snapshot();
  const bundles = z => z.npcs.filter(n => n.kind === 'bundle' && !n.treasuryRecovery);
  for (const n of bundles(previous.zones[room])) [n.x, n.y] = former[n.index];
  previous.discovered[region + ':bundle-1'] = true;
  const restored = Campaign.restore(previous);
  const z = restored.zone();
  assert.equal(bundles(z).length, 3);
  assert(!restored.visibleNPCs().some(n => n.id === 'bundle-1'));
  assert.equal(restored.hero.gold, game.hero.gold);
  assert.deepEqual(z.enemies.map(e => e.hp), game.zone().enemies.map(e => e.hp));
  for (const n of bundles(z)) {
    assert.deepEqual([n.x,n.y], Campaign.rules.treasuryCacheSpots[room][n.index]);
    assert(!restored.blocked(n.x,n.y));
    const end = restored.route(restored.hero,n).at(-1);
    assert(end && Math.hypot(end.x-n.x,end.y-n.y) < 115);
    for (const p of z.props.filter(p => ['boss-chest','sealed-crown-consignment'].includes(p.structure))) {
      const dx = n.x-p.x, dy = n.y-p.y;
      assert(Math.abs((dx-dy)*.76) > 58 || Math.abs((dx+dy)*.27) > 50, n.id);
    }
  }
  console.log('PASS',region,'cache access, separation and partial-save retention');
}
