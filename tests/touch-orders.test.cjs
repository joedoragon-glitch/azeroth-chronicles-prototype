'use strict';
const assert = require('node:assert/strict');
const { shell } = require('./helpers/production-shell.cjs');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const { scope, elements, events, frame } = shell('es', 'paladin', {
  navigator: { maxTouchPoints: 5 },
});
const p = scope.Prototype,
  g = p.game,
  z = g.zone(),
  w = elements.get('world');
let time = 0;
function step(n = 1) {
  while (n--) frame((time += 50));
}
function tap(actor, duration = 50, during = () => {}) {
  const pt = p.renderer.screen(actor);
  const ev = {
    pointerType: 'touch',
    pointerId: 2,
    clientX: pt.x,
    clientY: pt.y - 12,
    button: 0,
    preventDefault() {},
  };
  w.onpointerdown({ ...ev, timeStamp: time });
  during();
  w.onpointerup({ ...ev, timeStamp: time + duration });
}
function key(type, code) {
  events[type].forEach((fn) => fn({ code, preventDefault() {} }));
}
step(10);
const c = z.npcs.find((n) => n.kind === 'recruiter');
Object.assign(g.hero, { x: c.x - 160, y: c.y });
step(10);
tap(c);
assert.equal(g.hero.order?.tapNPC, c.id);
assert.equal(g.snapshot().hero.order, null, 'temporary movement stays out of saves');
step();
assert(g.hero.x > c.x - 160);
key('keydown', 'KeyA');
assert.equal(g.hero.order, null);
key('keyup', 'KeyA');
tap(c);
const ground = { x: c.x - 200, y: c.y + 100 };
tap(ground, 349);
assert.equal(g.hero.order?.tapNPC, c.id, 'a missed tap leaves travel alone');
tap(ground, 350);
assert.equal(g.hero.order?.tapNPC, undefined);
tap(c);
step(14);
assert.equal(g.hero.order, null);
assert.equal(elements.get('modal')?.hidden, false);
assert(g.interactionDistance(c) < 115);
p.closeMenu();
completeFieldOpening(g);
g.s.thornHeroInitiated = true;
g.s.mercyTime = 0;
z.props = [];
z.buildings = [];
z.npcs = [];
g.s.party = [];
Object.assign(g.hero, { x: 1100, y: 600, order: null, basicCd: 0 });
const enemy = (x) =>
  g.makeEnemy(
    { species: 'goblin', name: 'Target', level: 1, hp: 10000, damage: 0, gold: 0, xp: 0 },
    { x, y: 600 },
  );
const near = enemy(1160),
  far = enemy(1280);
assert(!g.inMillhavenSanctuary(), 'touch combat fixture is outside sanctuary');
z.enemies = [near, far];
g.updateEnemies = () => {};
step(5);
tap(near);
assert.equal(g.selectedHeroTarget(), near);
const initialX = g.hero.x;
tap(far, 349);
assert.equal(g.selectedHeroTarget(), far);
assert.equal(g.hero.order, null);
step(4);
assert.equal(g.hero.x, initialX, 'locking a distant enemy does not close the gap');
const other = enemy(far.x + 10);
z.enemies.push(other);
tap(far, 50, () => { other.x = far.x; far.x += 15; });
assert.equal(g.selectedHeroTarget(), far, 'keep the original hit when enemies overlap');
assert.equal(g.hero.order, null);
z.enemies.pop();
far.x -= 15;
tap(far, 350);
assert.equal(g.hero.order?.tapEnemy, far.id);
assert.equal(g.snapshot().hero.order, null, 'temporary movement stays out of saves');
assert(g.manualHeroTargetLocked);
assert.equal(g.selectedHeroTarget(), far);
key('keydown', 'KeyA');
key('keyup', 'KeyA');
assert.equal(g.hero.order, null);
assert.equal(g.selectedHeroTarget(), far);
tap(far, 350);
step(12);
assert.equal(g.hero.order, null);
assert(g.basicInReach(far));
step(20);
assert(g.targetHp(far) < far.maxHp);
const x = g.hero.x;
far.x += 200;
step(20);
assert.equal(g.hero.x, x, 'no pursuit after initial approach');
assert.equal(g.selectedHeroTarget(), far);
console.log(
  'PASS NPC selection, manual override, replacement, arrival, lock transfer and one-time approach',
);
for (const charged of [false, true]) {
  const { scope, events, frame } = shell('en', 'paladin');
  const p = scope.Prototype,
    g = p.game,
    z = g.zone();
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  z.props = [];
  z.buildings = [];
  z.npcs = [];
  g.s.party = [];
  Object.assign(g.hero, { x: 1100, y: 600, mp: 1000, maxMp: 1000, order: null, basicCd: 100 });
  g.hero.skills[1] = 1;
  g.hero.cd[1] = 1;
  const e = g.makeEnemy(
    { species: 'goblin', name: 'Target', level: 1, hp: 10000, damage: 0, gold: 0, xp: 0 },
    { x: 1175, y: 600 },
  );
  z.enemies = [e];
  g.updateEnemies = () => {};
  g.engage(e);
  g.lockTappedEnemy(e);
  let t = 0;
  g.setPartyChargeClock(() => t / 1000);
  const step = (n) => {
    while (n--) frame((t += 50));
  };
  step(2);
  for (const fn of events.keydown) fn({ code: 'KeyK', preventDefault() {} });
  if (charged) step(8); // 400 ms clears the 350 ms selection threshold.
  for (const fn of events.keyup) fn({ code: 'KeyK', preventDefault() {} });
  assert.equal(p.queuedChargePresentation()[0]?.charged, charged);
  e.x = 1550;
  assert.equal(g.hero.order, null);
  for (let i = 0; i < 55 && !g.hero.order; i++) step(1);
  assert.equal(g.hero.order?.type, 'skill-approach');
  assert.equal(g.snapshot().hero.order, null, 'temporary movement stays out of saves');
  assert.equal(g.hero.order.id, e.id);
  assert.equal(g.hero.order.charged, charged);
  assert.equal(g.hero.mp, 1000);
  assert.equal(g.hero.cd[1], 0);
  for (let i = 0; i < 70 && g.hero.order; i++) step(1);
  assert.equal(g.hero.order, null);
  assert(g.hero.x > 1100 && g.hero.cd[1] > 0 && g.hero.mp === 1000 - g.skillManaCost(2, 1, charged));
  assert.equal(g.hero.chargedCd[1] > 0, charged);
  assert.equal(p.queuedChargePresentation().length, 0);
}
console.log('PASS normal and charged queue follow the same moving target once and pay on cast');

const Campaign = require('../src/prototype/engine');
const ranger = new Campaign('normal', 'ranger', () => 0.9);
completeFieldOpening(ranger);
ranger.s.mercyTime = 0;
ranger.s.party = [];
ranger.zone().props = [];
ranger.zone().buildings = [];
for (const d of [30, 90, 149, 150, 450, 451]) {
  Object.assign(ranger.hero, { x: 1100, y: 600, basicCd: 0, order: null });
  const e = ranger.makeEnemy(
    { species: 'goblin', name: 'Target', level: 1, hp: 10000, damage: 0, gold: 0, xp: 0 },
    { x: 1100 + d, y: 600 },
  );
  ranger.zone().enemies = [e];
  ranger.engage(e);
  ranger.s.projectiles = [];
  assert.equal(ranger.castMovementBasic(), d <= 450);
  assert.equal(ranger.s.projectiles.length, d <= 450 ? 1 : 0);
}
console.log('PASS Ranger close and maximum basic range');
