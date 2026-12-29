'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const L = require('../src/prototype/save-layout');


const rng = () => 0.73;
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function verify(g, id) {
  const z = g.zone(),
    n = z.npcs.find((n) => n.family === id && n.kind === 'dungeon');
  const pos = { citadel: [1930, 590], 'supply-highlands': [2210, 290] }[id];
  if (pos) assert.deepEqual([n.x, n.y], pos);
  console.log(g.s.mode, id, n.x, n.y);
  assert(!g.blocked(n.x, n.y, z.id, 15), id + ' center');
  const roads = [...z.roads, ...(z.footpaths || [])].flat().sort((a, b) => near(a, n) - near(b, n));
  assert(
    roads.some((p) => near(p, n) > 25 && g.route(p, n).length),
    id + ' road',
  );
  Object.assign(g.hero, g.safe(n.x + 30, n.y + 30));
  assert(near(g.hero, n) <= 115);
  if (n.mini && !g.miniCleared(n.mini)) assert(g.enter(n.family));
  else assert(g.interact(n), id + ' interact');
  assert.equal(g.zoneId, id);
  let exit = g.zone().npcs.find((p) => p.kind === 'exit' && !p.passage);
  Object.assign(g.hero, { x: exit.x, y: exit.y });
  assert(g.interact(exit), id + ' exit');
  assert.equal(g.zoneId, z.id);
  assert(near(g.hero, n) < 115);
}
for (const mode of ['normal', 'nightmare']) {
  let g = new C(mode, 'paladin', rng);
  g.skipTutorial();
  for (const region of ['vale', 'march', 'highlands', 'frontier', 'crown']) {
    g.enter(region);
    const z = g.zone();
    for (const n of z.npcs.filter((n) => n.kind === 'dungeon')) verify(g, n.family);
    if (region === 'highlands' && mode === 'normal') {
      assert(g.accept('quest-15'));
      assert.equal(g.questDestination('quest-15'), z.npcs.find(n => n.family === 'supply-highlands'));
    }
    if (region === 'crown') {
      const guards = z.enemies.filter((e) => e.guard && e.site === 'entrance' && !e.mini);
      assert.equal(guards.length, 6);
      const n = z.npcs.find((p) => p.family === 'citadel');
      assert.equal(g.questDestination('quest-24'), n);
      g.s.rescued.cindermaw = true;
      assert.equal(g.questDestination('quest-29'), n);
      g.s.rescued.citadel = true;
      assert.equal(g.questDestination('quest-29').id, 'fortress-gate');
      delete g.s.rescued.cindermaw;
      delete g.s.rescued.citadel;
      for (let e of guards)
        assert(
          near(e.home, n) <= 500 && !g.blocked(e.home.x, e.home.y, z.id, 20) && g.route(e.home, n).length,
          e.id,
        );
      assert(g.route({ x: 1970, y: 983 }, n).length);
      assert(g.route({ x: 2400, y: 1100 }, n).length);
    }
  }
  // Isolate a return trip with all outdoor defenders alive.
  const fight = new C(mode, 'paladin', rng);
  fight.skipTutorial();
  fight.enter('crown');
  verify(fight, 'citadel');
  fight.hero.hp = fight.hero.maxHp = 1000000;
  for (let i = 1; i <= 100; i++) {
    fight.tick(.05, {x:0,y:0});
    if (i === 10 || i === 100) {
      const active = fight.zone().enemies.filter(e => e.aggro && e.hp > 0);
      assert.equal(active.length, 2);
      assert(active.every(e => e.pack === 'field-cindermaw-guard-pair-3'));
    }
  }
  const s = g.snapshot();
  const packed = L.pack(structuredClone(s), C);
  const expanded = JSON.parse(JSON.stringify(packed));
  L.expand(expanded, C);
  assert.deepEqual(expanded, s);
  const again = C.restore(packed, rng);
  assert.equal(again.zone().roads.length, g.zone().roads.length);
  console.log('PASS round trip', mode);
}
// Supply an absolute path to the dev.408 checkout for cross-version fixtures.
if (!process.argv[2]) return;
const Old = require(process.argv[2] + '/src/prototype/engine');
const OL = require(process.argv[2] + '/src/prototype/save-layout');
const old = new Old('normal', 'paladin', rng);
old.skipTutorial();
old.enter('highlands');
old.enter('crown');
const original = old.snapshot();
const pair = original.zones.crown.enemies.filter((e) => e.pack === 'field-cindermaw-guard-pair-3');
pair[0].aggro = true;
pair[1].hp = 0;
pair[1].deathPaid = true;
for (const data of [structuredClone(original), OL.pack(structuredClone(original), Old)]) {
  const g = C.restore(data, rng);
  const z = g.zone();
  assert.equal(z.npcs.find((n) => n.id === 'entrance').x, 1930);
  const now = z.enemies.filter((e) => e.pack === 'field-cindermaw-guard-pair-3');
  assert.equal(now[1].hp, 0);
  assert.equal(now[0].x, now[0].home.x);
  assert.equal(z.props.length, original.zones.crown.props.length);
  assert.equal(z.roads.length, original.zones.crown.roads.length + 1);
  g.enter('highlands');
  assert.equal(g.zone().npcs.find((n) => n.id === 'supply-entrance').x, 2210);
  console.log('PASS prior snapshot and guard continuity', data.version);
}
for (const [region, family] of [
  ['crown', 'citadel'],
  ['highlands', 'supply-highlands'],
]) {
  old.enter(region);
  old.enter(family);
  const g = C.restore(OL.pack(old.snapshot(), Old), rng);
  const exit = g.zone().npcs.find((n) => n.kind === 'exit' && !n.passage);
  Object.assign(g.hero, { x: exit.x, y: exit.y });
  assert(g.interact(exit));
  const n = g.zone().npcs.find((n) => n.family === family && n.kind === 'dungeon');
  assert(near(n, g.hero) < 80);
  console.log('PASS inside legacy exit', family, n.x, n.y);
}
for (const occupied of [false, true]) {
  const s = structuredClone(original);
  const site = { x: occupied ? 1930 : 2560, y: occupied ? 590 : 1150 };
  s.zones.crown.buildings.push({
    id: 'camp-71',
    kind: 'barracks',
    name: 'Barracks',
    progress: 4,
    queue: 0,
    ...site,
    ...(occupied ? {} : { dungeonEntrance: 'citadel' }),
  });
  const g = C.restore(s, rng),
    z = g.zone(),
    n = z.npcs.find((n) => n.id === 'entrance');
  assert.equal(n.x, occupied ? 2400 : 1930);
  Object.assign(g.hero, { x: n.x, y: n.y });
  if (!occupied) assert.equal(g.dungeonCamp(n)?.id, 'camp-71');
  const again = C.restore(g.snapshot(), rng);
  assert.equal(again.zone().buildings.at(-1).id, 'camp-71');
  console.log('PASS', occupied ? 'legacy site occupied' : 'camp carried');
}
