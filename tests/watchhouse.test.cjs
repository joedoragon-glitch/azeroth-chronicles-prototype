const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const room = 'side-march-watchhouse';
const gap = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
function verifyBook(g) {
  const z = g.zone();
  assert.equal(z.id,room);
  const book = g.visibleNPCs().find(n => n.kind === 'critical-codex');
  assert.equal(book.name,'The Waterline Gambit');
  assert.equal(z.enemies.length,8);
  assert.equal(z.props.filter(p => p.structure === 'pillar').length,7);
  assert(!z.props.some(p => ['water','sleep-roll','wallow'].includes(p.structure)));
  assert(!g.interact(book), 'no remote pickup');
  const path = g.route(g.hero,book);
  let steps = 0;
  for (const waypoint of path) {
    while (gap(g.hero,waypoint) > 0.1 && gap(g.hero,book) > 73) {
      assert(++steps < 500);
      assert(g.move(g.hero,waypoint,150,1/30));
      assert(!g.blocked(g.hero.x,g.hero.y));
    }
  }
  console.log('walk',steps,'distance to book',gap(g.hero,book));
  assert(g.interact(book));
  assert.equal(g.criticalCodexCount(),1);
  assert(g.interact(book));
  assert.equal(g.criticalCodexCount(),1);
  const loaded = C.restore(g.snapshot());
  assert.equal(loaded.zone().props.filter(p => p.structure === "pillar").length,7);
  assert(loaded.s.criticalCodices[room]);
  assert(!loaded.visibleNPCs().some(n => n.kind === 'critical-codex'));
  assert.equal(loaded.criticalCodexCount(),1);
  const exit = loaded.zone().npcs.find(n => n.kind === 'exit');
  assert(gap(loaded.route(loaded.hero,exit).at(-1),exit) < 115);
}
for(const mode of ['normal','nightmare']){
  const g = new C(mode,'mage',()=>0.73);
  g.enter('march');
  g.enter(room);
  verifyBook(g);
}
// Simulate a v4 session saved inside a post's new footprint.
{
  const g = new C('normal','mage',()=>0.73);
  g.enter('march');
  g.enter(room);
  const saved = g.snapshot();
  const z = saved.zones[room];
  delete z.watchhouseInteriorVersion;
  Object.assign(z.props.find(p=>p.id==='side-wall-0'),{x:455,y:180});
  Object.assign(saved.hero,{x:470,y:185});
  const old = C.restore(saved);
  assert.equal(old.zone().watchhouseInteriorVersion,1);
  assert(!old.blocked(old.hero.x,old.hero.y));
  verifyBook(old);
}

// The door is painted by the architecture. Only the interaction and label
// need its NPC. A blank procedural bitmap used to force a Canvas fallback.
{
  const sandbox = { module: { exports: {} } };
  const source = require('node:fs').readFileSync(require.resolve('../src/prototype/pixi-experimental'), 'utf8');
  require('node:vm').runInNewContext(
    source.replace('Object.freeze({ create })', 'Object.freeze({ create, candidates })'), sandbox,
  );
  const g = new C('normal','paladin',()=>.73);
  for (const id of [room, 'side-vale-cellars']) {
    g.enter(id);
    const exit = g.visibleNPCs().find(n => n.kind === 'exit');
    assert(exit);
    for (const warm of [true, false]) {
      const list = sandbox.module.exports.candidates(g, p => p, 1100, 650, e => e, 270, warm);
      assert.equal(list.some(v => v.entity === exit), id !== room);
    }
    assert(g.interact(exit));
    assert.equal(g.zoneId, id === room ? 'march' : 'vale');
  }
}
