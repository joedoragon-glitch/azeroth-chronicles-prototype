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
  const before = g.criticalPartyChance('hero');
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
  assert(Math.abs(g.criticalPartyChance('hero') - before - 0.01) < 1e-8);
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
