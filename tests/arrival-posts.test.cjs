'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const R = Campaign.rules;
const interiors = [...Campaign.dungeonIds, ...R.supplyRooms.map(r => r.id),
  ...R.sideDungeons.map(r => r.id)];
const distance = (p,q) => Math.hypot(p.x-q.x,p.y-q.y);
Campaign.enableRoguePlaytest();
for (const cls of ['mage', 'ranger', 'paladin', 'rogue']) {
  const c = new Campaign('normal', cls, () => 0.45);
  c.s.party = [c.unit("soldier",0,0), c.unit("archer",0,0)];
  for (const id of interiors) {
    assert(c.enter(id));
    const z = c.zone(), start = { x: c.hero.x, y: c.hero.y };
    assert(z.enemies.length);
    const nearest = Math.min(...z.enemies.map(e => distance(e,start)));
    assert(nearest >= 600, id+' initial distance '+nearest);
    if (cls === 'mage') {
      for (const e of z.enemies) {
        if (distance(e,start)>860) continue;
        assert(!c.blocked(e.x,e.y,id,c.actorRadius(e)), id+' blocked '+e.id);
        assert(c.route(start,e).length,id+' isolated '+e.x+','+e.y);
      }
    }
    // Reproduce the post-tick app probe even with no movement.
    for (let i=0;i<110;i++) {
      c.tick(0.05, { x: i>=100 ? 1 : 0, y: 0 });
      assert(!R.movementBasicClasses[cls] || !c.castMovementBasic(), cls+' '+id+' fired on arrival at '+i);
      assert(!z.enemies.some(e=>e.aggro), cls+' '+id+' alert at '+i);
    }
    assert(distance(start,c.hero) >= 145, cls+' '+id+' first steps');
    const homes = z.enemies.map(e => [e.id, e.home.x, e.home.y]);
    c.enter('vale');
    c.enter(id);
    assert.deepEqual(c.zone().enemies.map(e => [e.id, e.home.x, e.home.y]), homes);
    console.log(cls, id, Math.round(nearest), Math.round(distance(start,c.hero)));
  }
}
