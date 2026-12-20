'use strict';
// Diagnostic characterization, not a correction or earned campaign playthrough.
// Owner playtest dev.294: use only sanitized encounter geometry and aggregate facts.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
Campaign.enableRoguePlaytest();
const origin = { x: 1480.4662592476313, y: 1879.916330279588 };
const heroPoint = { x: 1329.085439547848, y: 1791.1233944446767 };
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const log = (kind, value) => console.log(kind + ' ' + JSON.stringify(value));
function setup(roll = 0.91) {
  const c = new Campaign('normal', 'rogue', () => roll);
  c.enter('vale');
  const z = c.zone();
  c.s.valeFieldAwakened = true;
  c.s.thornHeroInitiated = true;
  c.s.mercyTime = 0;
  c.s.time = 626;
  c.s.clock = 100;
  Object.assign(c.hero, { ...heroPoint, level: 2, hp: 115, maxHp: 115,
    immune: 1000, power: 18, order: null });
  c.s.party = [
    c.unit('archer', 1314, 1748),
    c.unit('soldier', 1274, 1731),
    c.unit('soldier', 1270, 1732),
  ];
  for (const a of c.s.party) {
    a.active = true;
    a.hp = a.maxHp = 124;
    a.order = null;
  }
  return { c, z };
}
for (const roll of [0.25, 0.75, 0.91]) {
  const { c, z } = setup(roll);
  const movement = [];
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    const destination = { x: origin.x + 145 * Math.cos(angle), y: origin.y + 145 * Math.sin(angle) };
    const actor = { ...origin };
    c.move(actor, destination, 262.5, 0.1, 0);
    movement.push({ i, delta: +distance(actor, origin).toFixed(3),
      clear: c.clearSegment(origin, destination) });
  }
  const near = z.enemies.filter(e => e.hp > 0 && !e.neutral && distance(e, origin) < 800)
    .sort((a, b) => distance(a, origin) - distance(b, origin));
  const routes = near.slice(0, 5).map(e => {
    const start = Date.now();
    const path = c.route(origin, e.home || e);
    return { name: e.name, home: e.home, points: path.length,
      length: Math.round(path.reduce((sum, p, i) => sum + distance(i ? path[i - 1] : origin, p), 0)),
      ms: Date.now() - start };
  });
  log('VALE_GEOMETRY', { roll, props: z.props.length, origin,
    terrainOnly: c.blocked(origin.x, origin.y, 'vale', 15, true),
    blocked: [0, 12, 15, 20].map(radius => [radius, c.blocked(origin.x, origin.y, 'vale', radius)]),
    nearbyProps: z.props.filter(p => distance(p, origin) < 100)
      .map(p => ({ id: p.id, structure: p.structure, x: p.x, y: p.y, r: p.r, decorative: p.decorative })),
    heroLine: c.line(heroPoint, origin), movement, routes });
  assert.equal(movement.length, 16);
}
// Native enemy/terrain fixture. Record each actual call to disengage before the
// original implementation runs, including tactical state, distance and HP.
for (const removeProps of [false, true]) {
  const { c, z } = setup();
  const e = c.makeEnemy({ name: 'Goblin Ringleader', species: 'goblin',
    form: 'ringleader', level: 3, hp: 250, damage: 10, gold: 0, xp: 0 }, origin);
  c.configureEnemy(e, 0);
  c.upgradeRingleader(e);
  // Retain actual authored defenders but exclude those initially within 420 so
  // the isolated leader has the same initial pressure as the reported fight.
  z.enemies = [e, ...z.enemies.filter(u => distance(u, origin) > 420)];
  if (removeProps) z.props = []; // explicit terrain-only control
  c.zone = () => z; // no migration of synthetic enemy/home
  const resets = [], transitions = [];
  const nativeDisengage = c.disengage;
  c.disengage = function(actor, dt, point) {
    if (actor === e && !actor.returning) resets.push({
      time: +this.s.time.toFixed(2), hp: actor.hp, x: actor.x, y: actor.y,
      phase: this.tacticalRogueRegroup(actor)?.phase, noProgress: actor.noProgress,
      heroDistance: distance(actor, this.hero), heroHomeDistance: distance(this.hero, actor.home),
      stack: new Error().stack.split('\n').slice(2, 5)
    });
    return nativeDisengage.call(this, actor, dt, point);
  };
  c.engage(e, true, false);
  let phase, moved = 0, landed = 0, rejected = 0;
  for (let i = 0; i < 300 && e.hp > 0; i++) {
    c.s.time += 0.1;
    if (e.surrendered) break;
    if (i % 7 === 0) {
      if (c.damage(e, 8, 'hero')) landed++;
      else rejected++;
    }
    c.updateEnemies(0.1);
    const next = c.tacticalRogueRegroup(e)?.phase || (e.returning ? 'returning' : e.aggro ? 'combat' : 'idle');
    if (next !== phase) {
      transitions.push({ time: +c.s.time.toFixed(2), phase: next, x: e.x, y: e.y, hp: e.hp });
      phase = next;
    }
    moved = Math.max(moved, distance(e, origin));
  }
  log('VALE_COMBAT', { removeProps, landed, rejected, moved, hp: e.hp,
    maxHp: e.maxHp, resets, transitions, calls: c.s.statistics.events.filter(x =>
      x.type === 'rogueEmergencyCall' && x.actor === e.id) });
  assert(landed + rejected > 0, 'diagnostic must exercise actual native damage');
  if (!removeProps) {
    assert(transitions.length > 2 || e.surrendered,
      'authored scenery cannot pin a Ringleader in its initial thinking decision for 30s');
    assert.equal(resets.length, 0,
      'the native scenery fixture under continuing legal fire cannot restore HP through the watchdog');
    const calls = c.s.statistics.events.filter(x => x.type === 'rogueEmergencyCall' && x.actor === e.id);
    for (let i = 1; i < calls.length; i++)
      assert(calls[i].time - calls[i-1].time >= 15,
        'blocked retreat cannot clear the 16-second reinforcement readiness clock');
  }
}
console.log('PASS Vale Ringleader diagnostic completed; inspect findings, not a bug-fix certification');
