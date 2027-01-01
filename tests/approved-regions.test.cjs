'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const g = new Campaign('normal', 'mage', () => 0.73);
const expected = { march: 4, highlands: 4, frontier: 1, crown: 7 };
for (const [id, count] of Object.entries({ vale: null, ...expected })) {
  g.enter(id);
  const z = g.zone();
  assert.equal(z.regionalWorks, id === 'frontier' ? 13 : id === 'crown' ? 4 : 1, id);
  if (count !== null) assert.equal(new Set(g.fortAreas().map(a => a.id)).size, count, id);
  assert.equal(new Set(z.props.map(p => p.id)).size, z.props.length);
  if (id === 'frontier') {
    for (const [site, visible] of [['checkpoint', 'mini-field-warlord'], ['minor', 'minor']]) {
      const door = z.npcs.find(n => n.id === visible);
      const approach = g.route(g.hero, door).at(-1);
      assert(approach && !g.blocked(approach.x, approach.y), visible);
      Object.assign(g.hero, { x: approach.x, y: approach.y });
      g.tick(0.01);
      assert(g.s.discovered['frontier:' + site], visible + ' gives exploration credit');
    }
  }
  if (id === 'highlands') {
    const reserve = z.nodes.find(n => n.tributeId === 'ogre-cache');
    assert(g.distanceToRoad(z, reserve) > 85 && !g.blocked(reserve.x, reserve.y));
  }
  if (id === 'march') {
    const watch = z.npcs.find(n => n.id === 'watch');
    assert.deepEqual([watch.x, watch.y], [2110, 541]);
    const previous = g.snapshot();
    const old = previous.zones.march;
    delete old.watchhousePondVersion;
    delete old.marchWetlands;
    Object.assign(old.npcs.find(n => n.id === 'watch'), {x:2600, y:1720});
    Object.assign(old.props.find(p => p.id === 'settlement-minor-5'), {x:1321, y:741});
    const restored = Campaign.restore(previous);
    const pond = restored.zone().npcs.find(n => n.id === 'watch');
    assert.deepEqual([pond.x, pond.y], [2110, 541]);
    assert.equal(restored.zone().props.find(p => p.id === 'settlement-minor-5').x, 1580);
    const point = restored.route(restored.hero, pond).at(-1);
    Object.assign(restored.hero, {x:point.x,y:point.y});
    assert(restored.interact(pond));
    assert.equal(restored.zone().id, 'side-march-watchhouse');
    assert(restored.s.discovered['march:watch']);
    const inside = Campaign.restore(restored.snapshot());
    const exit = inside.zone().npcs.find(n => n.kind === 'exit');
    Object.assign(inside.hero, {x:exit.x,y:exit.y});
    assert(inside.interact(exit));
    assert.equal(inside.zone().id, 'march');
    assert(Math.hypot(inside.hero.x - pond.x, inside.hero.y - pond.y) < 115);
    assert(!inside.blocked(inside.hero.x, inside.hero.y));
    const store = z.props.find(p => p.portArt === 'textile');
    const tower = z.npcs.find(n => n.portArt === 'beacon');
    assert(store && tower && Math.hypot(store.x - tower.x, store.y - tower.y) > 110);
    assert(!z.props.some(p => ['lantern-coast-172', 'stronghold-lantern-wraith-hold-lived-3'].includes(p.id)));
    const pack = z.enemies.filter(e => e.pack === 'march-pack-6');
    assert.equal(pack.length, 3);
    assert(pack.every(e => e.home.y < 2550 && !g.blocked(e.x,e.y,id,15)));
    assert(g.clearSegment({x:2010,y:2969}, {x:2190,y:2969}, 15));
  }
}
const round = Campaign.restore(g.snapshot());
const saved = round.snapshot();
assert.deepEqual(Campaign.restore(saved).snapshot(), saved);
const props = saved.zones.crown.props;
// The Crown revision took Crown below the former 512-prop ceiling.
// Exercise that historical boundary explicitly as well as the current limit.
assert(props.length < 640);
while (props.length < 640) {
  props.push({id:'extra-'+props.length,x:500,y:500,r:0,decorative:true,structure:'reeds'});
  if (props.length === 513) assert.doesNotThrow(() => Campaign.restore(saved));
}
assert.doesNotThrow(() => Campaign.restore(saved));
props.push({...props.at(-1),id:'extra-640'});
assert.throws(() => Campaign.restore(saved), /Invalid zone assets/);
console.log('PASS five regions, regional perimeters, Lantern Shore, v5 reload, 640/641 boundary');
