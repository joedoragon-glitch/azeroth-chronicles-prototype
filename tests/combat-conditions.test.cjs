'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');

function cryptEncounter(mode = 'normal') {
  const game = new Campaign(mode, 'mage', () => 0.9);
  game.enter('crypt');
  const boss = game.zone().enemies.find((enemy) => enemy.type === 'boss');
  assert(boss, 'Crypt Guardian is present');
  game.zone().enemies = [boss];
  game.zone().props = [];
  game.s.party = [];
  game.line = () => true;
  Object.assign(game.hero, {
    x: boss.x + 30,
    y: boss.y,
    hp: 1000,
    maxHp: 1000,
    slow: 0,
    immune: 5,
    order: null,
  });
  return { game, boss, hero: game.hero };
}

for (const mode of ['normal', 'nightmare']) {
  const { game, boss, hero } = cryptEncounter(mode);
  const area = {
    kind: 'circle',
    count: 1,
    x: hero.x,
    y: hero.y,
    radius: 145,
    coefficient: 1,
    slow: true,
    persistent: true,
  };
  const before = game.targetHp(hero);
  game.resolveArea(boss, area);
  assert.equal(game.targetHp(hero), before, 'immunity blocks boss area damage in ' + mode);
  assert.equal((hero.dizzy || 0), 0, 'immunity blocks boss area Dizzy in ' + mode);
  assert.equal(game.s.hazards.length, 1, 'persistent patch still exists');

  const patch = game.s.hazards[0];
  patch.tick = 0;
  game.updateProjectiles(0.1);
  assert.equal((hero.dizzy || 0), 0, 'immunity blocks persistent hazard Dizzy');
  assert.equal(game.targetHp(hero), before, 'immunity blocks persistent hazard damage');

  hero.immune = 0;
  hero.dizzy = 6;
  patch.tick = 0;
  game.updateProjectiles(0.1);
  assert(game.targetHp(hero) < before, 'a vulnerable actor takes normal hazard damage');
  assert.equal((hero.dizzy || 0), 6, 'a three-second hazard cannot shorten a six-second Dizzy');

  hero.dizzy = 0;
  patch.tick = 0;
  game.updateProjectiles(0.1);
  assert.equal((hero.dizzy || 0), 3.25, 'the authored hazard gains the universal quarter-second Dizzy bonus');

  assert(game.applySlow(hero, 7));
  assert(game.applySlow(hero, 2));
  assert.equal(hero.slow, 7.25, 'Slow refresh retains the longest duration plus its hit bonus');
  assert.equal(game.applySlow(hero, -2), false, 'negative durations are rejected');
  assert.equal(game.applySlow(hero, NaN), false, 'non-finite durations are rejected');

  const fallen = game.unit('soldier', hero.x, hero.y);
  fallen.hp = 1;
  fallen.slow = 0;
  game.s.party = [fallen];
  game.resolveArea(boss, { ...area, persistent: false });
  game.rollHp(fallen, 0.1);
  assert.equal(fallen.hp, 0, 'lethal area damage still resolves');
  assert.equal(fallen.dizzy || 0, 0, 'a fallen companion does not retain Dizzy');
}

{
  const { game, hero } = cryptEncounter();
  const seal = {
    kind: 'seal',
    x: hero.x,
    y: hero.y,
    radius: 80,
    index: 99,
    cycle: 1,
    phase: 1.5,
    warningTime: 1,
    activeTime: 1,
    damageFraction: 0.05,
    slowSeconds: 2.75,
  };
  game.traps = () => [seal];
  game.updateTraps(0.1);
  assert.equal(hero.slow, 0, 'immune hero resists an active trap seal');

  seal.cycle = 2;
  hero.immune = 0;
  hero.slow = 4;
  game.updateTraps(0.1);
  assert.equal(hero.slow, 4, 'trap seal cannot shorten an existing Slow');

  seal.cycle = 3;
  hero.slow = 0;
  game.updateTraps(0.1);
  assert.equal(hero.slow, seal.slowSeconds + Campaign.rules.cooldownBalance.slowDurationBonusSeconds,
    'unprotected trap seal also receives the shared Slow duration bonus');
}

{
  const game = new Campaign('normal', 'paladin', () => 0.9);
  game.hero.skills[2] = 1;
  game.hero.immune = 3.5;
  assert(game.cast(3), 'Paladin Shield Stance can be activated');
  assert.equal(game.hero.immune, 3.5, 'a shorter guard cannot cancel a longer immunity');
}

{
  const { game, boss } = cryptEncounter();
  boss.rogueDustCoverUntil = game.s.time + 1.65;
  assert.equal(game.tacticalDirectTargetable(boss), false, 'dust blocks direct targeting');
  assert.equal(game.damage(boss, 25), false, 'direct attacks respect dust cover');
  const hp = game.targetHp(boss);
  assert(game.damage(boss, 25, 'hero', { area: true }), 'area attacks still hit through dust');
  assert(game.targetHp(boss) < hp, 'dust cover is not invulnerability');
}

{
  const game = new Campaign('normal', 'ranger', () => 0.9);
  game.zone().enemies = [];
  game.s.party = [];
  const hero = game.hero;
  hero.haste = 3;
  let directSpeed = 0;
  let orderedSpeed = 0;
  game.move = (unit, _destination, speed) => {
    if (unit === hero) directSpeed = speed;
    return true;
  };
  game.tick(0.1, { x: 1, y: 0, speedFactor: 1 });
  game.follow = (unit, _destination, speed) => {
    if (unit === hero) orderedSpeed = speed;
    return true;
  };
  hero.order = { type: 'move', x: hero.x + 500, y: hero.y };
  game.tick(0.1);
  assert(directSpeed > 0 && orderedSpeed > 0, 'both movement modes were exercised');
  assert.equal(orderedSpeed, directSpeed, 'Ranger Haste also increases ordered movement speed');
}

console.log('PASS v0.9 condition contracts: immunity, slows, traps, stacking, death and dust targeting');
