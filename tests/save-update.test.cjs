'use strict';
// Simulate two builds in a private Node process. The second build must
// reconstruct its own map without borrowing the first build's cached data.
const assert = require('node:assert/strict');
const Before = require('../src/prototype/engine');
const P = require('../src/prototype/persistence');
const game = new Before('normal', 'mage', () => 0.2);
game.xp(game.xpRequired());
game.hero.gold = 567;
game.hero.weapon = 1;
game.hero.armorTier = 1;
game.hero.customName = 'Iris';
game.s.rescued.thorn = true;
Object.assign(game.s.quests['quest-0'], { active: false, count: 1, done: true, paid: true });
game.s.discovered['vale:arrival'] = true;
const oldCooldown = game.skillCooldown(6);
const region = game.zone();
const treeIds = region.props.filter((p) => p.treeSpecies).map((p) => p.id);
assert(treeIds.length > 0);
const goblin = region.enemies.find((e) => e.name === 'Goblin');
const fallen = region.enemies.find((e) => e !== goblin && e.type === 'mob');
fallen.hp = 0;
fallen.deathPaid = true;
fallen.respawn = 12;
const data = new Map();
const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
const session = P.create({ storage, Campaign: Before });
const baseline = P.prepareExternalExport(game, Before).text;
// Instrumentation must not be read, even before serialization.
for (const target of [
  game.s,
  game.hero,
  region,
  goblin,
  goblin.home,
  region.props[0],
  region.npcs[0],
  game.s.party[0],
  game.s.quests['quest-0'],
  game.s.statistics,
]) {
  target.futureDebugCache = 'x'.repeat(100000);
  target.futureNavigation = { owner: target };
  Object.defineProperty(target, 'futureEffect', {
    enumerable: true,
    get() {
      throw Error('read a live effect');
    },
  });
}
game.s.projectiles.push({ owner: game.s });
game.s.hazards.push({ owner: game.s });
assert(session.save(game, {}));
const key = P.saveKey('normal');
assert.equal(data.get(key), baseline);
assert.deepEqual(JSON.parse(data.get(P.checkpointKey('normal'))).snapshot, JSON.parse(baseline));
assert.equal(P.prepareExternalExport(game, Before).text, baseline);
assert.equal(region.futureNavigation.owner, region);
assert(!baseline.includes('greenwood-nature-0'));
assert(!baseline.includes('futureDebugCache'));
console.log(
  'PASS untouched save bytes with unknown large, circular and throwing fields, including checkpoint and export',
  Buffer.byteLength(baseline),
);

delete require.cache[require.resolve('../src/prototype/engine')];
const After = require('../src/prototype/engine');
const rules = After.rules;
rules.heroTactics.mage.earthSurge.recovery = oldCooldown + 2;
const newQuest = 'quest-' + After.data.quests.length;
After.data.quests.push(['vale', 'New assignment', 'Explore the new room', 10, 1]);
rules.quests.push({ ...rules.quests[0], target: 'cindermaw' });
const room = {
  ...rules.sideDungeons[0],
  site: 'test-door',
  id: 'side-test-cellar',
  name: 'New room',
};
rules.sideDungeons.push(room);
rules.sites[0].push([room.site, room.name, 600, 800]);
const generate = After.prototype.zone;
After.prototype.zone = function () {
  const fresh = !this.s.zones[this.s.zone];
  const z = generate.call(this);
  if (fresh && z.id === 'vale') {
    for (const p of z.props) if (p.treeSpecies) p.treeSpecies = 'new-tree';
    for (const e of z.enemies)
      if (e.species === 'goblin') {
        e.name = 'New goblin';
        e.icon = 'test-art';
      }
  }
  return z;
};
const after = P.create({ storage, Campaign: After });
const resumed = after.load('normal');
assert(resumed);
function verify(c) {
  assert.equal(c.hero.level, 2);
  assert.equal(c.hero.customName, 'Iris');
  assert.equal(c.hero.weapon, 1);
  assert.equal(c.hero.armorTier, 1);
  assert.equal(c.hero.gold, 567);
  assert.equal(c.s.rescued.thorn, true);
  assert.equal(c.s.quests['quest-0'].paid, true);
  assert.equal(c.s.quests[newQuest].active, true);
  assert.equal(c.skillCooldown(6), oldCooldown + 2);
  const z = c.s.zones.vale;
  const trees = new Map(z.props.map((p) => [p.id, p.treeSpecies]));
  for (const id of treeIds) assert.equal(trees.get(id), 'new-tree', id);
  const actor = z.enemies.find((e) => e.id === goblin.id);
  assert.equal(actor.icon, 'test-art');
  assert.equal(actor.name, 'New goblin');
  const dead = z.enemies.find((e) => e.id === fallen.id);
  assert.equal(dead.hp, 0);
  assert.equal(dead.respawn, 12);
  assert(dead.deathPaid);
  assert.equal(z.npcs.filter((n) => n.family === room.id).length, 1);
}
verify(resumed);
verify(After.restore(JSON.parse(baseline)));
const entrance = resumed.zone().npcs.find((n) => n.family === room.id);
Object.assign(resumed.hero, { x: entrance.x, y: entrance.y });
resumed.interact(entrance);
assert.equal(resumed.zoneId, room.id);
assert(after.save(resumed, {}));
const reloaded = P.create({ storage, Campaign: After }).load('normal');
assert.equal(reloaded.zoneId, room.id);
verify(reloaded);
console.log(
  'PASS updated trees, monster, Mage balance, added quest, new dungeon entrance and second restart with progress intact',
);
