'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
Campaign.enableRoguePlaytest();
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const { shell } = require('./helpers/production-shell.cjs');

function setup(g, offsets = [60, 85]) {
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  Object.assign(g.hero, { x: 500, y: 1400, hp: 5000, maxHp: 5000, order: null, level: 32, basicCd: 100 });
  g.hero.skills.fill(8);
  g.s.party = [];
  const enemies = offsets.map((dx, i) => g.makeEnemy(
    { species: 'goblin', name: 'Test', level: 1, hp: 100000, damage: i ? 100 : 10, xp: 0, gold: 0 },
    { x: 500 + dx, y: 1400 }));
  Object.assign(g.zone(), { props: [], buildings: [], enemies, npcs: [] });
  g.rollSkillBlock = () => 0.99;
  for (const e of enemies) e.aggro = true;
  return enemies;
}

const forms = [
  ['paladin', 2, false, 'weaken'], ['paladin', 4, false, 'taunt'],
  ['mage', 2, false, 'slow'], ['mage', 3, false, 'interrupt'],
  ['mage', 4, false, 'fracture'], ['mage', 6, true, 'wither'],
  ['ranger', 1, true, 'hawk'], ['ranger', 2, false, 'slow'],
  ['ranger', 6, false, 'repel'], ['ranger', 6, true, 'repel'],
  ['ranger', 7, true, 'pierce'],
];
for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
  const g = new Campaign('normal', cls, () => 0.91);
  for (let slot = 1; slot <= 8; slot++)
    for (const charged of [false, true])
      assert.equal(g.controlAim(slot, charged),
        forms.find(([c, n, h]) => c === cls && n === slot && h === charged)?.[3] ?? null);
}
for (const [cls, slot, charged, kind] of forms) {
  for (const locked of [false, true]) {
    const g = new Campaign('normal', cls, () => 0.91);
    const [near, far] = setup(g);
    if (kind === 'taunt' || kind === 'fracture') {
      const ally = g.unit('soldier', 630, 1400);
      ally.hp = 1;
      g.s.party = [ally];
      near.damage = far.damage;
      g._tacticalPartyTargets = new Map([[ally.id, far.id]]);
    }
    if (kind === 'interrupt') {
      near.telegraph = { timer: 0.01, total: 1 };
      far.telegraph = { timer: 0.8, total: 1 };
    }
    if (kind === 'hawk') far.rangedAim = { withdrawal: true };
    if (kind === 'wither') {
      far.hp -= 800;
      far.supportHeal = { remaining: 800, seconds: 2 };
    }
    if (kind === 'pierce') {
      near.damage = far.damage;
      Object.assign(far, { roomCaptain: true, captainGuard: 1 });
    }
    if (locked) assert(g.lockTappedEnemy(near, { approach: false }));
    g.effects = [];
    assert(g.cast(slot, undefined, charged, g.chargedEncounterSnapshot()), kind);
    assert.equal(g.effects.find(f => f.type === 'heroSkillCast').target, (locked ? near : far).id, kind);
    assert.equal(g.selectedHeroTarget(), locked ? near : null);
  }
}
{
  const g = new Campaign('normal', 'paladin', () => 0.91);
  const [a,b] = setup(g);
  g.applyWeaken(b, 7, 4);
  assert.equal(g.chooseControlTarget('weaken', [a,b]), a);
  g.clearWeaken(b);
  b.aggro = false;
  assert.equal(g.chooseControlTarget('weaken', [a,b]), a);
  b.aggro = true;
  b.rogueDustCoverUntil = g.s.time + 3;
  assert(g.cast(2));
  assert.equal(g.effects.find(f => f.type === 'heroSkillCast' && f.slot === 2).target, a.id);
}

function scenario() {
  let now = 0;
  const { scope, elements, events, frame } = shell('en', 'mage', { now: () => now });
  const g = scope.Prototype.game, renderer = scope.Prototype.renderer;
  const pack = setup(g, [75, 95]);
  g.updateEnemies = () => {}; // Keep overlap fixed. Real inputs, queue, aim and casts.
  const scores = [], casts = [], score = g.controlAimScore, cast = g.cast;
  g.controlAimScore = function (kind, e, ...rest) {
    scores.push(kind);
    return score.call(this, kind, e, ...rest);
  };
  g.cast = function (...args) {
    const ok = cast.apply(this, args);
    if (ok) casts.push(args.slice(0, 3));
    return ok;
  };
  function advance(ms) {
    for (let i = 0; i < ms; i += 20) frame(now += 20);
  }
  function key(code, held = 80) {
    for (const type of ['keydown', 'keyup']) {
      events[type].forEach(fn => fn({ code, key: code.slice(-1).toLowerCase(),
        target: { tagName: 'BODY' }, preventDefault() {} }));
      advance(type === 'keydown' ? held : 80);
    }
  }
  function touch(precise = false) {
    const [a, b] = pack.map(e => renderer.screen(e));
    const x = precise ? a.x : (a.x + b.x) / 2 - 1, y = a.y - 16;
    assert.equal(renderer.touchActor(x, y).id, pack[0].id);
    const canvas = elements.get('world');
    const e = { pointerId: 3, pointerType: 'touch', button: 0, clientX: x, clientY: y,
      preventDefault() {}, timeStamp: now };
    canvas.onpointerdown(e);
    canvas.onpointerup({ ...e, timeStamp: now + 90 });
  }
  advance(100);
  return { g, pack, scores, casts, advance, key, touch };
}
for (const precise of [false, true]) {
  const { g, pack, scores, casts, advance, key, touch } = scenario();
  g.hero.cd[1] = 5;
  g.hero.cd[3] = 8;
  key('KeyU'); // Fracture entered first, Frost Bolt will be ready first.
  key('KeyK');
  advance(1500);
  assert.deepEqual(scores, []);
  touch(precise);
  const id = pack[precise ? 0 : 1].id;
  assert.equal(g.selectedHeroTarget().id, id);
  advance(7000);
  assert.deepEqual(casts, [[2, id, false], [4, id, false]]);
  assert.deepEqual(scores, precise ? [] : ['slow', 'slow']);
}
{
  const { g, pack, scores, advance, key, casts } = scenario();
  g.hero.cd[1] = 4;
  key('KeyK');
  advance(3000);
  assert.deepEqual(scores, []);
  advance(1500);
  assert.deepEqual(scores, ['slow', 'slow']);
  assert.equal(casts[0][1], pack[1].id);
}
{
  const { g, pack, scores, touch } = scenario();
  touch();
  assert.equal(g.selectedHeroTarget(), pack[0]);
  assert.deepEqual(scores, []);
}
// Reconsider the enemy receiving healing only at release. A manual choice
// during preparation is final and does not restart the charge.
for (const retarget of [false, true]) {
  const { g, pack, scores, advance, key, touch, casts } = scenario();
  pack[1].x = 585;
  pack[1].hp -= 500;
  pack[1].supportHeal = { remaining: 500, seconds: 4 };
  g.hero.cd[5] = 1;
  g.hero.chargedCd[5] = 1;
  key('Space', 400);
  advance(600);
  assert(g.partyChargeState(g.hero));
  const start = g.partyChargeState(g.hero).started;
  if (retarget) touch(true);
  assert.equal(g.partyChargeState(g.hero).started, start);
  assert.deepEqual(scores, []);
  advance(1800);
  assert.deepEqual(casts, [[6, pack[retarget ? 0 : 1].id, true]]);
  assert.deepEqual(scores, retarget ? [] : ['wither', 'wither']);
}
console.log('PASS 64 form classifications, control priorities, locks, queue focus and bounded touch scoring');
