'use strict';
const assert = require('node:assert/strict'),
  C = require('../src/prototype/engine'),
  R = C.rules,
  oldRoot = process.env.MARCHES_PREVIOUS_ROOT,
  Old = oldRoot ? require(oldRoot + '/src/prototype/engine') : null;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  fresh = (seed = 0.73) => {
    const g = new C('normal', 'mage', () => seed);
    g.enter('march');
    return g;
  };
for (const seed of [0.13, 0.43, 0.73, 0.93]) {
  const g = fresh(seed),
    z = g.zone(),
    arrival = { ...g.hero };
  for (const id of [
    'rest',
    'supplier',
    'minor',
    'entrance',
    'watch',
    'supply-entrance',
    'outbound',
  ]) {
    const n = z.npcs.find((n) => n.id === id);
    assert(n, id);
    const path = g.route(arrival, n);
    if (id === 'outbound') {
      assert(R.harborWaterBlocked(R.harbors.march.water, n.x, n.y, 0), 'ferry floats in water');
      const target = g.navigationTarget(n);
      assert(target?.path.length && dist(target.point, n) + 20 < 135, 'board from reachable dock');
    } else assert(!g.blocked(n.x, n.y, 'march', 12), id + ' dry entrance');
    assert(path.length, id + ' reachable');
  }
  for (const road of z.roads)
    for (let j = 1; j < road.length; j++) {
      const a = road[j - 1],
        b = road[j],
        l = dist(a, b);
      for (let d = 0; d < l; d += 30) {
        const x = a.x + ((b.x - a.x) * d) / l,
          y = a.y + ((b.y - a.y) * d) / l;
        assert(!g.blocked(x, y, 'march', 10, true), 'road cannot pave over water');
      }
    }
  g.s.clock = 500;
  g.updateNight();
  const wave = z.enemies.filter((e) => e.nightOnly && e.species === 'wraith');
  assert.equal(wave.length, 4);
  const mire = z.enemies.find((e) => e.family === 'mire' && e.type === 'boss');
  for (const e of wave) {
    assert(dist(e.home, mire.home) > 1250);
    assert(!g.blocked(e.x, e.y, 'march', 15));
    assert(g.route(g.hero, e).length);
  }
  const count = z.enemies.length;
  g.updateNight();
  assert.equal(z.enemies.length, count, 'no duplicate wave');
  assert(g.lanternFerryReason(1));
  assert.equal(g.lanternFerryReason(-1), '');
  g.hero.gold = 1000;
  const gold = g.hero.gold;
  assert.equal(g.travel(1), false);
  assert.equal(g.hero.gold, gold);
  assert.equal(g.zoneId, 'march');
  g.s.rescued.mire = true;
  g.s.rescued.archive = true;
  g.hero.gold = 0;
  assert.equal(g.travel(1, { workPassage: true }), false, 'work cannot bypass the Wraiths');
  const h = C.restore(g.snapshot());
  assert(h.lanternFerryReason(1));
  assert.deepEqual(
    h
      .zone()
      .enemies.filter((e) => e.nightOnly)
      .map((e) => e.id),
    wave.map((e) => e.id),
  );
  h.s.clock = 100;
  const beforeGold = h.hero.gold,
    beforeXp = h.hero.xp;
  h.zone().enemies.find((e) => e.nightOnly).aggro = true;
  h.updateNight();
  assert(!h.zone().enemies.some((e) => e.nightOnly && e.species === 'wraith'));
  assert.equal(h.hero.gold, beforeGold);
  assert.equal(h.hero.xp, beforeXp);
  assert.equal(h.lanternFerryReason(1), '');
  h.hero.gold = 1000;
  assert(h.travel(1), 'daylight departure');
  assert.equal(h.zoneId, 'highlands');
}
{
  const g = fresh();
  g.xp(g.xpRequired());
  g.s.clock = 500;
  g.updateNight();
  g.hero.gold = 1000;
  for (const e of g.zone().enemies.filter((e) => e.nightOnly)) {
    e.hp = 0;
    e.heroParticipated = true;
    g.kill(e);
  }
  assert(g.lanternFerryReason(1), 'normal pending night reinforcements are part of the challenge');
  g.updateElites(3);
  for (const e of g.zone().enemies.filter((e) => e.nightOnly && e.hp > 0)) {
    e.hp = 0;
    e.heroParticipated = true;
    g.kill(e);
  }
  assert.equal(g.lanternFerryReason(1), '');
  assert(g.travel(1), 'clearing the night encounter permits departure');
}
{
  const g = fresh();
  g.s.clock = 500;
  g.updateNight();
  g.s.rescued.mire = true;
  g.s.rescued.archive = true;
  g.hero.gold = 0;
  const Menus = require('../src/prototype/menus');
  let opened,
    closed = 0;
  const catalog = Menus.create({
    getGame: () => g,
    Campaign: C,
    D: C.data,
    action: (label, action, detail = '', disabled = false) => ({ label, action, detail, disabled }),
    openMenu: (title, description, actions) => (opened = { title, description, actions }),
    closeMenu: () => closed++,
    recallSquad() {},
    showMap() {},
    finaleMenu() {},
  });
  const ferry = g.zone().npcs.find((n) => n.id === 'outbound');
  catalog.transport(ferry);
  assert.equal(opened.actions.length, 3);
  assert.equal(opened.actions[2].label, R.marchReadings.outbound.title[0]);
  assert(!opened.actions[2].disabled, 'the optional reading stays available at night');
  assert(
    opened.actions.slice(0, 2).every((a) => a.disabled && a.detail.includes('daylight')),
    'fare and work rows explain night hold',
  );
  g.s.clock = 100;
  g.updateNight();
  g.hero.gold = 1000;
  catalog.transport(ferry);
  const daytimeAction = opened.actions[0];
  assert(!daytimeAction.disabled);
  g.s.clock = 500;
  g.updateNight();
  daytimeAction.action();
  assert.equal(g.zoneId, 'march');
  assert.equal(closed, 0, 'old open menu cannot bypass a new night');
}
// Match optimized collision against the full authored polygon, including shore margins.
for (let x = 50; x < 3000; x += 81)
  for (let y = 50; y < 3000; y += 83)
    assert.equal(
      R.harborWaterBlocked(R.harbors.march.water, x, y, 15),
      R.rainPoolBlocked([R.harbors.march.water], x, y, 15),
    );
if (Old) {
  const old = new Old('normal', 'mage', () => 0.73);
  old.enter('march');
  old.s.clock = 500;
  old.updateNight();
  const z = old.zone();
  const node = z.nodes.find((n) => n.tributeId === 'lantern-cache');
  node.amount = 47.5;
  old.s.discovered['march:tribute:lantern-cache'] = true;
  const ws = z.enemies.filter((e) => e.nightOnly && e.species === 'wraith');
  ws[0].hp = 17;
  ws[1].hp = 0;
  ws[1].deathPaid = true;
  old.s.pending.wraith = {
    kind: 'mob',
    zone: 'march',
    count: 1,
    base: JSON.parse(JSON.stringify(ws[0])),
    delay: 1,
  };
  const n = z.npcs.find((n) => n.id === 'entrance');
  Object.assign(old.hero, n);
  z.enemies.forEach((e) => (e.aggro = false));
  old.s.party = [old.unit('soldier', n.x, n.y)];
  assert(old.prepareDungeonCamp(n));
  const camp = z.buildings.at(-1);
  camp.progress = 4;
  delete camp.recoveryOnComplete;
  old.setBarracksRespawn(camp.id);
  const before = old.snapshot();
  before.zones.march.enemies.find((e) => e.id === ws[0].id).hp = 17; // raw historical wounds are legal; normal snapshots rest idle enemies
  const ids = before.zones.march.enemies.map((e) => e.id).sort(),
    g = C.restore(before),
    nz = g.zone();
  assert.deepEqual(nz.enemies.map((e) => e.id).sort(), ids, 'old native identities preserved');
  assert.equal(nz.nodes.find((n) => n.id === node.id).amount, 47.5);
  assert(g.s.discovered['march:tribute:lantern-cache']);
  for (const e of ws) {
    const moved = nz.enemies.find((n) => n.id === e.id);
    assert.equal(moved.hp, e.hp);
    assert(dist(moved.home, { x: 1880, y: 2600 }) < 220);
  }
  assert(dist(g.s.pending.wraith.base.home, { x: 1880, y: 2600 }) < 220);
  const entrance = nz.npcs.find((n) => n.id === 'entrance');
  assert(dist(entrance, { x: 500, y: 2350 }) < 1);
  assert(dist(g.hero, entrance) < 400);
  assert(
    dist(
      nz.buildings.find((b) => b.id === camp.id),
      entrance,
    ) < 650,
    'player camp follows Archive',
  );
  assert.equal(g.selectedBarracksRespawn().barracks.id, camp.id);
  assert(
    nz.props
      .filter((p) => p.regionalDistrict === 'archive-relief')
      .every((p) => dist(p, entrance) < 420),
  );
  const copy = C.restore(g.snapshot());
  assert.deepEqual(copy.snapshot(), g.snapshot(), 'migration is idempotent');
}
console.log(
  'PASS coastal Marches: four seeds, principal routes, water/roads, Wraith separation, night clear/day wait, fare/work guards, exact collision and ' +
    (Old ? 'actual dev133 migration/camp/idempotence' : 'current save lifecycle'),
);
// Sample inside the dry bank at every turn, where independent rectangular
// shore segments used to leave triangular holes between adjacent faces.
{
  const { createCanvas } = require('@napi-rs/canvas');
  const V = require('../src/prototype/visuals');
  const water = R.harbors.march.water;
  const bank = water.points.slice(0, water.bankCount);
  const canvas = createCanvas(3200, 3200), ctx = canvas.getContext('2d');
  V.terrain(ctx, ({ x, y }) => ({ x: x + 100, y: y + 100 }), 1, 3000, null, canvas, [], 0, true);
  for (let j = 1; j < bank.length - 1; j++) {
    const p = bank[j];
    const normal = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
    const a = normal(bank[j - 1], p), b = normal(p, bank[j + 1]);
    const angle = Math.atan2(Math.sin(a) + Math.sin(b), Math.cos(a) + Math.cos(b));
    for (const distance of [12, 32]) {
      const x = p.x + distance * Math.cos(angle), y = p.y + distance * Math.sin(angle);
      const alpha = ctx.getImageData(Math.round(x) + 100, Math.round(y) + 100, 1, 1).data[3];
      assert.equal(alpha, 255, 'continuous Marches tide margin at bend ' + j + ', offset ' + distance);
    }
  }
}
// The visible gate is also the only gap in the movement perimeter.
{
  const old = new C('normal', 'mage', () => 0.73);
  old.marchArrivalLayout = old.marchRedoubtLayout = old.marchSceneryLayout = () => {};
  old.enter('march');
  const bounds = old.fortAreas().map((f) => [f.id, f.points]);
  const original = old.zone().props.map((p) => p.id);
  Object.assign(old.hero, { x: 2200, y: 770 });
  const paused = C.restore(old.snapshot());
  assert(!paused.zone().marchFortVersion, 'do not build on a returning player');
  assert(!paused.blocked(paused.hero.x, paused.hero.y));
  Object.assign(paused.hero, { x: 350, y: 1100 });
  const upgraded = C.restore(paused.snapshot());
  for (const g of [fresh(), upgraded, C.restore(upgraded.snapshot())]) {
    const z = g.zone();
    const board = z.npcs.find((n) => n.id === 'board');
    const wagon = z.npcs.find((n) => n.id === 'return');
    assert.equal(dist(wagon, R.travelArrivalStands.march), 0);
    assert.equal(g.distanceToRoad(z, wagon), 0);
    for (const p of [wagon, ...z.props.filter((p) => ['market', 'well'].includes(p.structure))]) {
      const bank = R.drainageBanks(p.x);
      assert(p.y + 100 < bank.y - bank.width && !g.blocked(p.x, p.y, 'march', 65, true));
    }
    assert(g.inTownProtection(board) && g.route(g.hero, board).length);
    assert(z.enemies.every((e) => dist(e, board) > 170));
    assert.deepEqual(g.fortAreas().map((f) => [f.id, f.points]), bounds);
    const walls = z.props.filter((p) => p.marchSpan);
    assert(walls.length > 20);
    for (const [i, wall] of walls.entries()) {
      if (i) assert(dist(wall, walls[i - 1]) <= wall.r + walls[i - 1].r + 0.01);
      assert(g.blocked(wall.x, wall.y, 'march', 15));
    }
    const cage = z.npcs.find((n) => n.id === 'cage-mire');
    const gate = z.npcs.find((n) => n.id === 'mini-field-mire');
    const east = { x: 2640, y: 1100 };
    assert(!g.clearSegment(east, cage, 15));
    for (const [from, to] of [[east, cage], [cage, east]]) {
      const path = [from, ...g.route(from, to)];
      assert(dist(path.at(-1), to) < 45);
      assert(path.some((p, i) => i && g.distanceToSegment(gate, path[i - 1], p) < 85));
    }
    assert(g.traps().some((p) => dist(p, gate) < 30));
    assert(g.traps().some((p) => dist(p, cage) < 60));
    assert.equal(z.props.filter((p) => p.structure === 'garden').length, 2);
    assert(original.every((id) => z.props.some((p) => p.id === id)));
  }
}

{
  const g = new C('normal', 'mage', () => 0.73);
  g.hero.gold = 500;
  g.s.discovered['vale:mason-spared'] = true;
  assert(g.travel(1));
  const wagon = g.zone().npcs.find((n) => n.id === 'return');
  assert(g.inTownProtection() && g.clearSegment(g.hero, wagon, 15));
  const previous = g.snapshot();
  previous.zones.march.marchSceneryVersion = 1;
  const layout = (z) => z.props.map(({id, x, y}) => [id, x, y]);
  assert.deepEqual(layout(C.restore(previous).zone()), layout(g.zone()));
}
