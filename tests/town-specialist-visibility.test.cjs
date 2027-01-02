'use strict';
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const Campaign = require('../src/prototype/engine');
const visuals = require('../src/prototype/visuals');
const g = new Campaign('normal', 'ranger');
function pixels(entities, index) {
  const ctx = createCanvas(120, 130).getContext('2d');
  for (const [e, x, y] of entities) {
    ctx.save();
    visuals.draw(ctx, e, { x: x + 60, y: y + 110 }, index, !!g.s.rescued[e.family]);
    ctx.restore();
  }
  return ctx.getImageData(0, 0, 120, 130).data;
}
let count = 0;
for (const { id } of Campaign.data.regions) {
  g.enter(id);
  const zone = g.zone(), index = g.regionIndex(id);
  for (const b of Campaign.data.bosses.filter(b => b.region === id && b.captive)) {
    g.s.keys[b.id] = true;
    assert(g.rescue(b.id));
  }
  const services = g.visibleNPCs().filter(n => n.id.startsWith('service-'));
  assert.equal(services.length, 2, id);
  for (const n of services) {
    assert(!g.blocked(n.x, n.y), n.name);
    const actor = pixels([[{ ...n, renderKind: 'npc' }, 0, 0]], index);
    if (n.family === 'archive') {
      assert.deepEqual([n.x, n.y], [530, 1290]);
      const drawAs = id => pixels([[{ ...n, renderKind: 'npc', id }, 0, 0]], index);
      // A neutral ID exercises the original family-based specialist painter.
      assert.deepEqual(actor, drawAs('reference-town-alchemist'));
      assert.notDeepEqual(actor, drawAs('archive-restorer'));
      assert.notDeepEqual(drawAs('cage-archive'), drawAs('archive-restorer'));
    }
    const nearby = [];
    for (const [kind, items] of [['prop', zone.props], ['npc', g.visibleNPCs()], ['building', zone.buildings], ['node', zone.nodes]]) {
      for (const item of items) {
        if (item.id === n.id) continue;
        const dx = item.x - n.x, dy = item.y - n.y;
        const x = (dx - dy) * 0.76, y = (dx + dy) * 0.27;
        if (Math.abs(x) > 240 || y < -180 || y > 300) continue;
        const e = { ...item, renderKind: kind };
        if (kind === 'prop') visuals.furnishProp(e, id);
        nearby.push([e, x, y]);
      }
    }
    const other = pixels(nearby, index);
    let body = 0, overlap = 0;
    for (let j = 3; j < actor.length; j += 4) {
      if (actor[j] <= 150) continue;
      body++;
      if (other[j] > 150) overlap++;
    }
    console.log(n.id, n.x, n.y, body, overlap);
    assert(body > 500, n.name);
    assert.equal(overlap, 0, n.name);
    count++;
  }
}
assert.equal(count, 10);
