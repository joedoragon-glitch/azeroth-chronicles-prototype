'use strict';
// #463: arrows leave the moving Ranger's current bow, then remain independent.
// The same physical coordinates drive native hits and both Canvas/Pixi-overlay art.
require('./helpers/legacy-skill-evasion.cjs')(); // Geometry checks isolate Skill Block.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Audio = require('../src/prototype/audio.js');
const HeroArt = require('../src/prototype/hero-presentation.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

const near = (a, b, message) =>
  assert(Math.abs(a - b) < 1e-6, message + ': ' + a + ' vs ' + b);

function arena(cls = 'ranger') {
  const game = new Campaign('normal', cls, () => 0.9);
  // Ranger/Archer combat must occur after the actual protected Vale opening.
  // A companion cannot legally initiate damage while that intro is active.
  completeFieldOpening(game);
  game.zone().props = [];
  game.zone().buildings = [];
  game.zone().npcs = [];
  game.zone().enemies = [];
  game.s.party = [];
  Object.assign(game.hero, {
    x: 500, y: 1200, hp: 1000, maxHp: 1000, mp: 10000,
    skills: Array(8).fill(8),
    cd: Array(8).fill(0), chargedCd: Array(8).fill(0), order: null,
  });
  game.s.mercyTime = 0;
  const enemy = game.makeEnemy(
    { species: 'goblin', name: 'Flight target', level: 1, hp: 1000000, damage: 0, gold: 0, xp: 0 },
    { x: 780, y: 1200 },
  );
  enemy.hp = enemy.maxHp = 1000000;
  game.zone().enemies.push(enemy);
  game.engage(enemy);
  return { game, enemy };
}

let verified = 0;
for (const dt of [1 / 20, 1 / 30, 1 / 60]) {
  const { game, enemy } = arena();
  assert(game.cast(8, enemy.id, true));
  assert.equal(game.s.projectiles.length, 0);
  assert.equal(enemy.hp, enemy.maxHp);
  for (let i = 0; i < 1/dt && !game._countermand; i++) game.advanceHeroSkillEffects(dt);
  assert(game._countermand && enemy.hp < enemy.maxHp);
  assert.equal(game.effects.filter(e => e.type === 'heroHawk' && e.phase === 'impact').length, 1);
  verified++;
}

// Original collision rules remain authoritative after release.
{
  const { game, enemy } = arena();
  assert(game.cast(2, enemy.id, false));
  const [p] = game.s.projectiles;
  assert(p.shadowPin && !p.rangerDelayedLaunch);
  game.hero.y = 1250;
  game.updateProjectiles(0.2);
  game.rangedSegment = () => false;
  const beforeHp = enemy.hp;
  game.updateProjectiles(0.05);
  assert(!game.s.projectiles.includes(p), 'terrain blocks the physical launched arrow');
  assert.equal(enemy.hp, beforeHp, 'blocked arrow never creates phantom damage');
}

// The two other heroes must not acquire the Ranger-only bow behavior.
{
  for (const cls of ['paladin', 'mage']) {
    const { game, enemy } = arena(cls);
    assert(game.cast(1, enemy.id, false));
    assert(game.s.projectiles.every(p => !p.rangerDelayedLaunch));
  }
  const cross = [];
  HeroArt.queue([{
    type: 'heroSkillArea', actor: 'hero', class: 'paladin', slot: 1,
    phase: 'launch', x: 500, y: 500, angle: 0, reach: 200, halfWidth: 20,
  }], (effect, type, life) => cross.push({ effect, type, life }));
  assert.equal(cross[0].effect.stage, 'skill1-cross');
  assert.equal(cross[0].life, 0.36, 'fixed Paladin cross stays unchanged');
}

// Bow volleys should not teleport their damage to their targets before the
// arrows arrive. The real collider and its trajectory own every contact.
for (const dt of [1 / 20, 1 / 30, 1 / 60]) {
  for (const { slot, charged } of [
    { slot: 2, charged: true }, // target-centered Arrow Volley
    { slot: 5, charged: false }, // Heartseeker
  ]) {
    const { game, enemy } = arena();
    assert(game.cast(slot, enemy.id, charged), 'Ranger volley must cast ' + slot);
    // First engagement can legally scale full HP at the release boundary.
    // Compare against the encounter-adjusted baseline, not pre-cast HP.
    const hp = enemy.hp;
    const arrows = game.s.projectiles.filter(p => p.source === 'hero' && p.slot === slot);
    assert(arrows.length > 0, 'Volley must emit real arrows for slot ' + slot);
    assert.equal(enemy.hp, enemy.maxHp, 'no phantom instant arrow damage for slot ' + slot);
    assert(arrows.every(p => p.style === 'arrow' && (slot === 2 ? p.area : p.skillShape === 'single' && !p.area)), 'use real arrow colliders');
    if (slot === 2) assert(game.effects.some(e =>
      e.slot === slot && e.projectileVolley && (e.type === 'chargedArea' || e.type === 'spell')),
      'presentation must suppress fake flying shafts'
    );
    const first = arrows[0];
    const dx = first.dx, dy = first.dy;
    game.hero.y += 140; // independent arrow remains where originally released
    for (let step = 0; step < 30 && game.s.projectiles.includes(first); step++) {
      game.updateProjectiles(dt);
    }
    assert(enemy.hp < hp, 'physical arrow must eventually contact enemy for slot ' + slot);
    near(first.dx, dx, 'volley did not tether to displaced Ranger');
    near(first.dy, dy, 'volley did not turn into homing beam');
    verified++;
  }
}
// Blocked shots may show a wall impact, never phantom target damage.
for (const slot of [2, 5]) {
  const { game, enemy } = arena();
  assert(game.cast(slot, enemy.id, slot === 2));
  const hp = enemy.hp;
  game.rangedSegment = () => false;
  game.updateProjectiles(0.05);
  assert.equal(enemy.hp, hp, 'terrain obstruction protects enemy for slot ' + slot);
  assert(!game.s.projectiles.some(p => p.slot === slot), 'the blocked arrow is removed');
}

// Companion Archer Triple Shot uses the same real release rule as Ranger,
// but checks its own living actor rather than incorrectly following the hero.
for (const dt of [1 / 20, 1 / 30, 1 / 60]) {
  const { game, enemy } = arena();
  const archer = game.unit('archer', 500, 1210);
  game.s.party = [archer];
  assert(game.companionUseFirstSkill(archer, enemy), 'Archer Triple Shot activates');
  const pending = game.s.projectiles.filter(p => p.companionDelayedLaunch);
  assert.equal(pending.length, 2, 'only the second/third shots await bow release');
  const p = pending[0];
  const initial = game.effects.filter(e =>
    e.type === 'projectileLaunch' && e.actor === 'companion' && e.source === archer.id);
  assert.equal(initial.length, 1, 'one first Archer arrow/volley sound receipt at admission');
  assert.equal(initial[0].count, 3, 'legacy triple-shot sound remains intact');
  assert.equal(initial[0].releasedCount, 1, 'only first Archer arrow actually leaves immediately');
  assert.equal(initial[0].pendingCount, 2, 'two Archer arrows remain pending');
  assert.equal(new Audio().soundKind(initial[0]), 'tripleShot',
    'the original single planned volley retains its three-shot sound');
  archer.x = 525;
  archer.y = 1270;
  enemy.y = 1240;
  while (p.delay > 0) game.updateProjectiles(dt);
  assert(p.companionDelayedLaunch, 'the delayed shaft remains physically unreleased');
  assert(!game.effects.some(e => e.type === 'projectileLaunch' && e.projectileId === p.id),
    'no pre-release individual Archer receipt');
  const x = archer.x, y = archer.y;
  game.updateProjectiles(dt);
  assert.equal(p.companionDelayedLaunch, undefined, 'Archer released its real arrow');
  const archerLaunches = game.effects.filter(e =>
    e.type === 'projectileLaunch' && e.projectileId === p.id);
  assert.equal(archerLaunches.length, 1, 'exactly one independent Archer subrelease receipt');
  near(archerLaunches[0].x, x, 'Archer actual launch receipt X');
  near(archerLaunches[0].y, y, 'Archer actual launch receipt Y');
  assert.equal(archerLaunches[0].releasedCount, 1);
  assert.equal(archerLaunches[0].presentationHandled, true,
    'actual Archer subrelease must not schedule another whole-volley foley');
  assert.equal(new Audio().soundKind(archerLaunches[0]), null,
    'existing audio router suppresses bookkeeping-only later departures');
  // Exercise the actual audio consumer, not merely its static type mapping:
  // original batch can sound once, subrelease is diagnostic-only.
  const audio = new Audio();
  const heard = [];
  audio.ctx = { currentTime: 1, state: 'running' };
  audio.playSoundEvent = () => false;
  audio.rapidBow = (_time, heroic, count) => heard.push({ heroic, count });
  audio.effect(initial[0]);
  audio.ctx.currentTime += 0.1;
  audio.effect(archerLaunches[0]);
  assert.deepEqual(heard, [{ heroic: false, count: 3 }],
    'actual audio.effect dispatch plays one original triple volley only');
  near(p.x, x + p.dx * p.speed * dt, 'Archer moving release x');
  near(p.y, y + p.dy * p.speed * dt, 'Archer moving release y');
  const launched = { x: p.x, y: p.y, dx: p.dx, dy: p.dy };
  archer.x += 100;
  archer.y -= 50;
  game.updateProjectiles(dt);
  near(p.x, launched.x + launched.dx * p.speed * dt, 'Archer arrow flies independently x');
  near(p.y, launched.y + launched.dy * p.speed * dt, 'Archer arrow flies independently y');
  verified++;
}
{
  const { game, enemy } = arena();
  const archer = game.unit('archer', 500, 1210);
  game.s.party = [archer];
  assert(game.resolveCompanionSecondSkill(archer, enemy, [enemy]),
    'Archer charged Piercing Volley releases after its existing charge');
  const hp = enemy.hp;
  const arrow = game.s.projectiles.find(p => p.companionSkill === 'piercing-volley');
  assert(arrow?.area, 'charged Archer uses one real area-compatible arrow');
  assert.equal(enemy.hp, hp, 'no damage before the companion arrow hits');
  assert(game.effects.some(e => e.type === 'chargedArea' && e.projectileVolley),
    'companion presentation must avoid fake full-corridor shafts');
  for (let i = 0; i < 20 && game.s.projectiles.includes(arrow); i++) {
    game.updateProjectiles(0.05);
  }
  assert(enemy.hp < enemy.maxHp, 'Archer charged arrow damages on physical contact');
  assert(game.effects.some(e =>
    e.type === 'projectileImpact' && e.source === archer.id && e.landed === true),
    'the Archer skill requires an actual registered projectile impact');
}
{
  const { game, enemy } = arena();
  const soldier = game.unit('soldier', 705, 1200);
  game.s.party = [soldier];
  const hp = enemy.hp;
  assert(game.resolveCompanionSecondSkill(soldier, enemy, [enemy]), 'Soldier Holy Cleave');
  assert(enemy.hp < hp, 'Soldier sword melee strike legitimately resolves at impact');
  assert(!game.s.projectiles.some(p => p.source === soldier.id),
    'Soldier has no invented sword or spell projectile');
}


// Delayed companions and Ranger ultimates must not leave false departure
// receipts if the source dies or target becomes invalid before subrelease.
for (const cause of ['source-dead', 'target-gone']) {
  const { game, enemy } = arena();
  const archer = game.unit('archer', 500, 1210);
  game.s.party = [archer];
  assert(game.companionUseFirstSkill(archer, enemy));
  const delayed = game.s.projectiles.find(p => p.companionDelayedLaunch);
  assert(delayed);
  if (cause === 'source-dead') archer.hp = 0;
  else game.zone().enemies = [];
  game.updateProjectiles(0.2);
  game.updateProjectiles(0.05);
  assert(!game.s.projectiles.includes(delayed), cause + ' discards unreleased Archer arrow');
  assert(!game.effects.some(e => e.type === 'projectileLaunch' && e.projectileId === delayed.id),
    cause + ' never emits a phantom launch');
}
// Native pack load checks both real moving entities and the unchanged
// 40-effect visual queue budget; this does not claim device FPS certification.
{
  const { game, enemy } = arena();
  const crowd = [enemy];
  for (let i = 0; i < 28; i++) {
    const foe = game.makeEnemy(
      { species: 'goblin', name: 'Corridor foe ' + i, level: 1,
        hp: 1000000, damage: 0, gold: 0, xp: 0 },
      { x: 585 + (i % 15) * 19, y: 1200 + (Math.floor(i / 15) ? 18 : -18) },
    );
    foe.hp = foe.maxHp = 1000000;
    crowd.push(foe);
    game.zone().enemies.push(foe);
  }
  assert(game.cast(2, enemy.id, true), 'charged Ranger releases the native crowded volley');
  const arrows = game.s.projectiles.filter(p => p.source === 'hero' && p.slot === 2);
  assert.equal(arrows.length, 6);
  assert(crowd.every(e => e.hp === e.maxHp), 'none of the crowded foes suffers pre-flight damage');
  for (let i = 0; i < 40 && arrows.some(p => game.s.projectiles.includes(p)); i++)
    game.updateProjectiles(1 / 30);
  assert(arrows.every(p => !game.s.projectiles.includes(p)),
    'crowd removes completed physical missiles within their authored lifetime');
  assert(crowd.some(e => e.hp < e.maxHp), 'at least one physical crowded hit resolves');
  const effects = require('../src/prototype/combat-visuals.js').queue(game.effects, game, []);
  assert(effects.length <= 40, 'many real arrow impacts obey the original transient VFX budget');
  assert(game.effects.filter(e => e.type === 'projectileImpact' && e.landed).length === 6,
    'crowd generates native physical impact receipts, not merely synthetic test effects');
}


console.log('PASS #463 real Ranger bow origins, independent arrows, target/terrain safety, 20/30/60 FPS (' + verified + ' cases), truthful delayed release receipts, capped Arrow Volley and native crowd queue');
