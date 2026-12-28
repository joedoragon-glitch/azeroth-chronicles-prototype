'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');

function approach(game, target) {
  const distance = p => Math.hypot(game.hero.x - p.x, game.hero.y - p.y);
  let steps = 0;
  for (const point of game.route(game.hero, target)) {
    while (distance(point) > 0.1 && distance(target) > 68) {
      assert(++steps < 800, 'route stalled at ' + target.id);
      assert(game.move(game.hero, point, 150, 1 / 30));
      assert(!game.blocked(game.hero.x, game.hero.y));
    }
  }
  assert(distance(target) <= 69, target.id + ' accessible');
}

for (const room of Campaign.rules.supplyRooms) {
  // Greenwood has its own two-stage encounter in greenwood-compound-relocation.
  if (room.region === 'vale') continue;
  let game = new Campaign('normal', 'mage', () => 0.73);
  game.enter(room.region);
  const quest = game.questDefs().find(q => q.kind === 'bundles' && q.region === room.region);
  assert(game.accept(quest.id));
  const entrance = game.zone().npcs.find(n => n.id === 'supply-entrance');
  Object.assign(game.hero, { x: entrance.x, y: entrance.y });
  assert(game.interact(entrance));
  const z = game.zone();
  assert.equal(z.id, room.id);
  const caches = z.npcs.filter(n => n.kind === 'bundle' && !n.treasuryRecovery);
  assert.equal(caches.length, quest.target);
  if (room.id === 'supply-march') {
    for (const x of [355, 730]) assert(game.clearSegment({ x, y: 410 }, { x, y: 520 }, 15));
    assert(!z.props.some(p => ['mire-pool', 'wallow', 'sleep-roll'].includes(p.structure)));
    assert(game.blocked(680, 810));
    assert(game.blocked(105, 495));
  }

  // Take the last cache first. A migration that preserves only the total would
  // silently swap the first and last pickup on reload.
  caches.reverse();
  approach(game, caches[0]);
  assert(!game.interact(caches[0]));
  const captain = z.enemies.find(e => e.roomCaptain);
  captain.hp = 0;
  game.kill(captain);
  assert(!z.enemies.some(e => e.guard && e.hp > 0));
  for (const [index, cache] of caches.entries()) {
    const current = game.visibleNPCs().find(n => n.id === cache.id);
    assert(current);
    approach(game, current);
    assert(game.interact(current));
    assert(!game.interact(current));
    const snapshot = game.snapshot();
    const legacy = index === 0 && room.id === 'supply-march';
    if (legacy) {
      const saved = snapshot.zones[room.id];
      delete saved.mirejawFloorVersion;
      Object.assign(saved.props.find(p => p.structure === 'boss-chest'), { x: 785, y: 760 });
      Object.assign(snapshot.hero, { x: 680, y: 810 });
    }
    game = Campaign.restore(snapshot);
    if (legacy) {
      assert.equal(game.zone().mirejawFloorVersion, 1);
      assert(!game.blocked(game.hero.x, game.hero.y));
      assert(game.blocked(680, 810));
    }
    for (const [j, item] of caches.entries())
      assert.equal(game.visibleNPCs().some(n => n.id === item.id), j > index);
    if (index + 1 < quest.target)
      assert.equal(game.questProgress(quest), (index + 1) + '/' + quest.target + ' supplies recovered');
  }
  assert(game.questProgress(quest).includes('Complete'));
  assert(game.s.quests[quest.id].done);
  const state = game.treasuryRecoveryState(room.region);
  game.s.time = state.respawnAt + 1;
  game.syncTreasuryRecovery(game.zone());
  assert(game.zone().enemies.some(e => e.roomCaptain && e.hp > 0));
  assert(game.s.quests[quest.id].done);
  assert(!game.visibleNPCs().some(n => caches.some(item => item.id === n.id)));
  const exit = game.zone().npcs.find(n => n.kind === 'exit');
  approach(game, exit);
  assert(game.interact(exit));
  assert.equal(game.zoneId, room.region);
  console.log('PASS', room.id, caches.length, 'supplies, reloads, completion and exit');
}
