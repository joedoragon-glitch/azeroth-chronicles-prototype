'use strict';
require("./helpers/legacy-skill-evasion.cjs")();
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Campaign = require('../src/prototype/engine');

function encounter(cls = 'paladin', make = null) {
  const game = new Campaign('normal', cls, () => 0.9);
  require('./helpers/field-opening.cjs').completeFieldOpening(game); game.s.mercyTime = 0;
  game.zone().buildings = []; game.zone().npcs = [];
  const enemy = make
    ? make(game)
    : game.makeEnemy(
        { species: 'goblin', name: 'Rogue test', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 },
        { x: 500, y: 1200 },
      );
  game.zone().props = [];
  game.zone().enemies = [enemy];
  game.s.party = [];
  game.s.time = 30;
  Object.assign(enemy, { aggro: true, fightStart: 0, summonCd: 100, cd: 100 });
  Object.assign(game.hero, {
    x: enemy.x + 70, y: enemy.y, level: enemy.level + 1,
    hp: 10000, maxHp: 10000, immune: 0, slow: 0,
  });
  return { game, enemy };
}
const cases = [
  ['ordinary', (g) => g.makeEnemy(
    { species: 'wolf', name: 'Wolf', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 },
    { x: 500, y: 1200 },
  ), false],
  ['ordinary ranged', (g) => {
    const e = g.makeEnemy({ species: 'goblin', name: 'Slinger', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.ranged = true; return e;
  }, false],
  ['melee guardian', (g) => {
    const e = g.makeEnemy({ species: 'wolf', name: 'Wolf guard', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.guard = true; return e;
  }, true],
  ['ranged guardian', (g) => {
    const e = g.makeEnemy({ species: 'archer', name: 'Archer guard', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.guard = true; e.ranged = true; return e;
  }, true],
  ['ranged Crown guardian', (g) => {
    const e = g.makeEnemy({ species: 'goblin', name: 'Slinger', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.guard = e.ranged = e.crownTroop = true; return e;
  }, true],
  ['melee ringleader', (g) => {
    const e = g.makeEnemy({ species: 'wolf', name: 'Ringleader', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.form = 'ringleader'; return e;
  }, true],
  ['ranged ringleader', (g) => {
    const e = g.makeEnemy({ species: 'goblin', name: 'Ringleader', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.form = 'ringleader'; e.ranged = true; return e;
  }, true],
  ['captain', (g) => {
    const e = g.makeEnemy({ species: 'wolf', name: 'Crag', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.captain = true; e.captainProfile = 'supply-highlands'; return e;
  }, true],
  ['normal boss', (g) => g.bossEnemy(g.boss('crypt'), 'normal', { x: 500, y: 1200 }), true],
  ['TRUE boss', (g) => g.bossEnemy(g.boss('crypt'), 'true', { x: 500, y: 1200 }), true],
];
for (const [name, make, elite] of cases) {
  const { game, enemy } = encounter('paladin', make);
  assert(game.tacticalRogueMove(enemy, game.hero), name + ' casts');
  const cast = enemy.telegraph;
  if (name === 'ranged guardian') {
    assert(!cast && enemy.x === 500, 'Covering Withdrawal has no warning or teleport');
    game.updateEnemies(0.1);
    assert.equal(enemy.x, 430);
    continue;
  }
  assert.equal(cast.mobileRogueCast, elite, name + ' uses correct actor-only policy');
  assert.equal(cast.timer, cast.total, name + ' warning time unchanged');
  {
    const mark = [cast.x, cast.y];
    const spot = { x: enemy.x, y: enemy.y };
    game.hero.x = spot.x + (enemy.ranged ? 45 : 250);
    game.s.time += 0.1;
    game.updateEnemies(0.1);
    assert(Math.hypot(enemy.x - spot.x, enemy.y - spot.y) > 0, name + ' cast movement');
    if (!elite) assert.deepEqual([cast.x, cast.y], mark, 'ground warning stays fixed');
    if (enemy.ranged) assert(enemy.x < spot.x, 'ranged spacing during preparation');
    assert(enemy.telegraph === cast, name + ' cast remains in progress during warning');
    assert(cast.timer < cast.total, name + ' progress advances during preparation');
  }
}
for (const cls of ['paladin', 'mage', 'ranger']) {
  const { game, enemy } = encounter(cls, (g) => {
    const e = g.makeEnemy({ species: 'wolf', name: 'Wolf ringleader', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.form = 'ringleader';
    return e;
  });
  assert(game.tacticalRogueMove(enemy, game.hero));
  const cast = enemy.telegraph;
  game.tacticalResolveRogueMove(enemy, cast);
  assert.equal(game.weakenState(game.hero).count, 1, cls + ' receives Flanking Snap Weaken');
  assert.equal(game.hero.slow, 0, 'no obsolete Slow');

  const { game: escaped, enemy: chaser } = encounter(cls, (g) => {
    const e = g.makeEnemy({ species: 'wolf', name: 'Wolf ringleader', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 }, { x: 500, y: 1200 });
    e.form = 'ringleader';
    return e;
  });
  assert(escaped.tacticalRogueMove(chaser, escaped.hero));
  const failed = chaser.telegraph;
  escaped.hero.x = chaser.x + 450;
  const hp = escaped.hero.hp;
  escaped.tacticalResolveRogueMove(chaser, failed);
  assert.equal(escaped.hero.hp, hp, cls + ' escaped live melee reach');
  assert.equal(escaped.weakenState(escaped.hero).count, 0, cls + ' escaped Weaken');
  escaped.hero.x = chaser.x + 70;
  escaped.hero.immune = 5;
  escaped.tacticalResolveRogueMove(chaser, failed);
  assert.equal(escaped.weakenState(escaped.hero).count, 0, 'immune actor cannot acquire Weaken');

  // A cast may complete, but a solid world obstacle must reject the hit and
  // its Weaken, including on a stationary cast.
  const { game: covered, enemy: blocked } = encounter(cls, (g) => {
    const e = g.makeEnemy(
      { species: 'wolf', name: 'Covered ringleader', level: 5, hp: 10000, damage: 50, xp: 0, gold: 0 },
      { x: 500, y: 1200 },
    );
    e.form = 'ringleader';
    return e;
  });
  assert(covered.tacticalRogueMove(blocked, covered.hero));
  covered.zone().props.push({
    id: 'rogue-test-solid-cover', x: blocked.x + 35, y: blocked.y, r: 12,
  });
  assert(!covered.line(blocked, covered.hero), cls + ' real cover blocks line of sight');
  const beforeCoverHp = covered.hero.hp;
  covered.tacticalResolveRogueMove(blocked, blocked.telegraph);
  assert.equal(covered.hero.hp, beforeCoverHp, cls + ' protected target suffers no damage');
  assert.equal(covered.weakenState(covered.hero).count, 0, cls + ' protected target never receives Weaken');
}
const t = Campaign.rules.tacticalFoundation;
for (const section of [t.rogueRingleaderSignatures.melee, t.rogueRingleaderSignatures.ranged, t.rogueSignatures.captains, t.rogueSignatures.bosses])
  for (const skill of Object.values(section))
    if (skill.slowSeconds) assert(skill.slowSeconds >= 2.2, skill.name + ' distinct elite duration');
assert.equal(Campaign.rules.tacticalUtility[t.rogueMoves.rangedGuardian.name].ward, .2);
assert.equal(Campaign.rules.tacticalUtility[t.rogueMoves.rangedFallback.name].haste, .2);
assert.equal(t.rogueMoves.ranged.goblin.blinds, 2);
const visual = fs.readFileSync(path.join(__dirname, '../src/prototype/combat-visuals.js'), 'utf8');
assert(visual.includes('!e.telegraph?.mobileRogueCast'), 'Rogue cast removes terrain telegraphs');
assert(visual.includes("a.anonymousCast ? 'Preparing…' : castName(a)"), 'actor cast bar names the real skill while anonymous preparation stays concealed');
assert(!visual.includes("'ROGUE CAST'"), 'generic Rogue cast label is removed');
console.log('PASS Rogue cast tier, fixed warnings and movement, contact Weaken and avoidance regression');
