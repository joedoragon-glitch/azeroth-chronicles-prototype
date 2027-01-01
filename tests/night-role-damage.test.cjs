'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const R = Campaign.rules;
let seed = 42;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const g = new Campaign('normal', 'ranger', random);
require('./helpers/field-opening.cjs').completeFieldOpening(g);
g.s.zone = 'march';
g.s.clock = R.dayCycle.nightAt + 1;
g.zone();
g.updateNight();
const wild = game => game.zone().enemies.filter(e => e.nightOnly);
const group = wild(g);
assert.equal(group.length, 4);
const posts = group.map(e => e.home);
assert.deepEqual(posts, R.marches.night.map(([x,y]) => ({x,y})));
for (const post of posts) {
  assert(!g.blocked(post.x, post.y, 'march', 18));
  assert(g.route({x:1960, y:2970}, post).length);
  for (const other of posts)
    if (post !== other) assert(Math.hypot(post.x-other.x,post.y-other.y) > 252);
}
const drain = 1 + (0.85 + 0.55) / 1.15;
function spectral(game, e) {
  assert.equal(game.enemyRanged(e), true);
  assert.equal(e.projectileStyle, 'spectral');
  assert.equal(e.shotSpeed, R.projectileFlight.ordinaryDefault.spectral);
}
function checkBasic(game, e, ranged) {
  // Isolate the release and nominal interval from map cover and night tempo.
  game.nightTempo = () => 1;
  game.line = game.enemyRangedLine = () => true;
  Object.assign(game.hero, { x: e.x + (ranged ? 200 : 20), y: e.y });
  game.s.projectiles = [];
  game.enemyParallelBasic(e, game.hero);
  assert.equal(e.cd, ranged ? 1.15 : .75);
  assert.equal(game.s.projectiles.length, ranged ? 1 : 0);
  if (ranged) assert.equal(game.s.projectiles[0].style, 'spectral');
  assert(game.startNightSkill(e, game.hero));
  assert.equal(e.telegraph.coefficient, ranged ? drain : R.nightEnemyCombat.stalker.coefficient);
}
for (const e of group) spectral(g, e);
assert.equal(R.balance.companions.charmNightNative.wraith.multiplier, drain);
assert.equal(R.maneuverDamage['Soul Drain'], drain);
g.streak(group[0]);
const legacy = g.snapshot();
function strip(e) {
  for (const key of ['ranged', 'projectileStyle', 'shotRange', 'shotSpeed']) delete e[key];
}
strip(legacy.streak.first);
const prior = [[2190,2905],[2270,3000],[2430,2994],[2210,3045]];
legacy.zones.march.enemies.filter(e => e.nightOnly).forEach((e,i) => {
  strip(e);
  const [x,y] = prior[i];
  Object.assign(e,{x,y,home:{x,y}});
});
const restored = Campaign.restore(legacy, random);
assert.deepEqual(wild(restored).map(e => e.home), posts);
spectral(restored, restored.s.streak.first);
for (const e of wild(restored)) spectral(restored, e);
restored.streak(wild(restored)[1]);
const pending = restored.snapshot();
const wave = pending.pending.wraith;
assert.deepEqual([wave.base.baseHp, wave.base.baseDamage], [528, 34]);
strip(wave.base);
const resumed = Campaign.restore(pending, random);
spectral(resumed, resumed.s.pending.wraith.base);
resumed.updateElites(3);
const leaders = wild(resumed).filter(e => e.form === 'ringleader');
assert.equal(leaders.length, wave.count);
for (const e of leaders) spectral(resumed, e);
const active = resumed.snapshot();
Campaign.validate(active);
for (const e of active.zones.march.enemies.filter(e => e.eliteKey === 'wraith')) strip(e);
const continued = Campaign.restore(active, () => .99);
const elites = wild(continued).filter(e => e.form === 'ringleader');
assert.deepEqual(elites.map(e => e.id), leaders.map(e => e.id));
for (const e of elites) spectral(continued, e);
const leader = elites[0];
assert.equal(leader.baseDamage, 51);
checkBasic(continued, leader, true);
const expected = continued.weakenedEnemyDamage(leader);
assert.equal(continued.s.projectiles[0].damage, expected);
const hits = [];
continued.hitParty = (u, amount) => {
  if (u === continued.hero) hits.push(amount);
  return true;
};
continued.resolveAttack(leader);
assert.deepEqual(hits, [expected * drain]);
Campaign.validate(continued.snapshot());
checkBasic(g, group[0], true);
const arena = new Campaign('arena', 'ranger', random);
for (const stage of arena.arenaStages().filter(s => s.kind === 'night')) {
  arena.s.arenaStage = stage.id;
  arena.s.arenaRegion = stage.region;
  const e = arena.arenaZone().enemies[0];
  checkBasic(arena, e, e.species === 'wraith');
}
console.log('PASS night roles, v5 first kill, pending wave, Ringleaders, arena and shared damage');
