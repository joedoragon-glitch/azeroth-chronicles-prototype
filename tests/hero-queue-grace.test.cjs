'use strict';
const assert = require('node:assert/strict');
const { shell } = require('./helpers/production-shell.cjs');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

function field() {
  let now = 0;
  const { scope, events, frame } = shell('en', 'mage', { now: () => now });
  const p = scope.Prototype, g = p.game;
  completeFieldOpening(g);
  const home = { x: g.hero.x, y: g.hero.y };
  g.s.mercyTime = 0;
  Object.assign(g.hero, { x: 500, y: 1400, order: null, hp: 5000, maxHp: 5000, level: 32, basicCd: 100 });
  g.hero.skills.fill(8);
  g.s.party = [];
  Object.assign(g.zone(), { props: [], buildings: [], enemies: [], npcs: [] });
  const enemy = g.makeEnemy({ species: 'goblin', name: 'Opponent', level: 1, hp: 100000,
    damage: 1, gold: 0, xp: 0 }, { x: 580, y: 1400 });
  function engage() {
    g.zone().enemies = [enemy];
    g.engage(enemy);
  }
  g.updateEnemies = () => {}; // Position, telegraph and withdrawal are controlled here.
  const casts = [], cast = g.cast;
  g.cast = function (...args) {
    const ok = cast.apply(this, args);
    if (ok) casts.push([args[0], !!args[2]]);
    return ok;
  };
  function step(seconds) {
    for (let i = 0; i < Math.round(seconds * 50); i++) frame(now += 20);
  }
  function emit(type, event = {}) { events[type].forEach(fn => fn(event)); }
  function key(code, hold = 0.08) {
    for (const type of ['keydown', 'keyup']) {
      emit(type, { code, key: code.slice(-1).toLowerCase(), target: { tagName: 'BODY' }, preventDefault() {} });
      step(type === 'keydown' ? hold : 0.04);
    }
  }
  function queue() { return Array.from(p.queuedChargePresentation(), r => [r.slot, r.charged]); }
  step(0.1);
  return { g, p, step, emit, key, queue, casts, enemy, engage, home };
}
{
  const { g, step, key, queue, casts, engage, enemy } = field();
  key('KeyK');
  assert.deepEqual(queue(), [[2, false]]);
  assert.equal(g.hero.cd[1], 0);
  step(5.5);
  engage();
  step(0.22);
  assert.deepEqual(casts, [[2, false]]);
  assert.deepEqual(queue(), []);
  key('KeyL'); // No eligible cast. Let another slot fire first.
  g.hero.cd[3] = 0.3;
  key('KeyU');
  step(7);
  assert.deepEqual(queue(), [[3, false]]);
  assert.deepEqual(casts.at(-1), [4, false]);
  enemy.telegraph = { timer: 1, total: 1, family: 'thorn', index: 0 };
  step(0.2);
  assert.deepEqual(casts.at(-1), [3, false]);
  assert.deepEqual(queue(), []);
}
{
  const { g, step, key, queue, casts, engage } = field();
  g.hero.cd[1] = g.hero.chargedCd[1] = 0.4;
  key('KeyK', 0.36);
  key('KeyK');
  g.hero.cd[7] = 0.35;
  key('KeyN');
  step(1);
  assert.deepEqual(casts, [[8, false]]);
  assert.deepEqual(queue(), [[2, true], [2, false]]);
  engage();
  step(0.5);
  assert.equal(casts.length, 1); // No preloaded preparation.
  step(0.5);
  assert.deepEqual(casts, [[8, false], [2, true], [2, false]]);
}
{
  const { g, step, key, queue, casts, engage, enemy } = field();
  engage();
  g.hero.cd[3] = 40;
  key('KeyU');
  step(7);
  enemy.aggro = false;
  key('Backquote');
  assert(g.s.recallActive);
  step(5.5);
  assert.equal(queue().length, 1);
  engage();
  step(0.3);
  enemy.aggro = false;
  step(5.94);
  assert.equal(queue().length, 1);
  step(0.2);
  assert.equal(queue().length, 0);
  assert.deepEqual(casts, []);
}
{
  const { p, key, step, queue, emit, g, home } = field();
  key('KeyK');
  step(3);
  p.openMenu('Journal', '', []);
  step(9);
  p.closeMenu();
  key('KeyP');
  step(8);
  key('KeyP');
  emit('blur');
  step(8);
  emit('focus');
  step(2);
  assert.deepEqual(queue(), [[2, false]]);
  step(1.2);
  assert.deepEqual(queue(), []);
  key('KeyK');
  Object.assign(g.hero, home);
  step(0.04);
  assert.deepEqual(queue(), []);
}
for (const effect of ['keeperHeld', 'deathRollHeld', 'scatter', 'silence', 'concussion']) {
  const { g, key, step, queue, casts, engage, enemy } = field();
  engage();
  g.hero.cd[1] = 0.3;
  key('KeyK');
  if (effect === 'scatter') g.tacticalBeginScatter(enemy, g.hero, 60);
  else if (effect === 'silence') g.hero.silenceField = { ...g.hero, zone: g.zoneId,
    radius: 165, until: g.s.time + 0.7, casterUntil: g.s.time + 0.7 };
  else if (effect === 'concussion') g.applyConcussion(g.hero, 0.7);
  else if (effect === 'keeperHeld') g.hero.keeperHeld = enemy.id;
  else { enemy.family = 'mire'; enemy.deathRoll = { victim: 'hero' }; g.hero.deathRollHeld = true; }
  step(0.42);
  assert.deepEqual(queue(), [[2, false]], effect);
  if (effect === 'keeperHeld' || effect === 'deathRollHeld') g.hero[effect] = null;
  step(0.44);
  if (effect === "concussion") { assert.deepEqual(queue(), [[2, false]]); step(0.2); }
  assert.deepEqual(casts, [[2, false]], effect);
}
{
  const { g, p, key, step, queue, casts, engage } = field();
  engage();
  g.hero.cd[1] = g.hero.chargedCd[1] = 0.8;
  g.hero.cd[3] = 2;
  key('KeyK', 0.36);
  key('KeyU');
  step(0.42);
  const progress = p.chargePresentation().progress;
  assert(progress > 0 && progress < 1);
  p.openMenu('Journal', '', []);
  step(9);
  p.closeMenu();
  assert(Math.abs(p.chargePresentation().progress - progress) < 1e-6);
  g.applyConcussion(g.hero, 0.4);
  step(0.6);
  assert.deepEqual(queue(), [[4, false]]);
  step(1);
  assert.deepEqual(casts, [[4, false]]);
}
{
  const { g, key, queue, step, casts, engage } = field();
  engage();
  key('KeyK', 0.38);
  g.zone().enemies = [];
  step(0.45);
  assert.deepEqual(queue(), [[2, true]]);
  assert.equal(g.hero.chargedCd[1], 0);
  step(2);
  engage();
  step(0.32);
  assert.deepEqual(casts, []);
  step(0.6);
  assert.deepEqual(casts, [[2, true]]);
}
console.log('PASS waiting, same-slot order, six-second grace, re-entry, Recall, menus, pause, blur, controls and interruption');
