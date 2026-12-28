'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const cases = {
  frontier: {
    old: [220, 150, 150, 120], current: [140, 200, 130, 170],
    moved: [[0, 790, 380, 1880, 2140], [1, 1670, 570, 1770, 500], [2, 1565, 2255, 1280, 2240]],
  },
  crown: {
    old: [220, 180, 140, 100], current: [230, 110, 200, 100],
    moved: [[2, 2833.0384757729335, 1305, 3180, 1370], [3, 1600, 2560, 1490, 2440]],
  },
};
for (const [id, spec] of Object.entries(cases)) {
  const g = new Campaign('normal', 'mage', () => 0.73);
  g.skipTutorial();
  g.s.rescued.thorn = true;
  g.trainExpedition('thorn');
  g.enter(id);
  const z = g.zone(), supplier = z.npcs.find(p => p.kind === 'supplier');
  const amounts = game => game.zone().nodes.map(n => n.amount);
  assert.deepEqual(amounts(g), spec.current);
  assert.equal(g.visibleResourceNodes().length, 2);
  const old = g.snapshot(), region = old.zones[id];
  delete region.lateTributeVersion;
  region.nodes.forEach((n, i) => {
    delete n.concealedTribute;
    n.amount = spec.old[i];
  });
  for (const [i, x, y, tx, ty] of spec.moved) {
    Object.assign(region.nodes[i], { x, y });
    assert.deepEqual([z.nodes[i].x, z.nodes[i].y], [tx, ty]);
  }
  assert.deepEqual(amounts(Campaign.restore(old)), spec.current);
  old.discovered[id + ':tribute:' + region.nodes[2].tributeId] = true;
  region.nodes[2].amount = 47.5;
  const resumed = Campaign.restore(Campaign.restore(old).snapshot());
  assert.deepEqual(amounts(resumed), [spec.old[0], spec.old[1], 47.5, spec.old[3]]);
  assert.equal(resumed.hiddenTributeNodes().length, 1);
  assert(resumed.tributeKnown(resumed.zone().nodes[2]));
  assert.deepEqual(resumed.zone().nodes.map(n => [n.x, n.y]), z.nodes.map(n => [n.x, n.y]));
  for (const n of z.nodes) {
    let h = Campaign.restore(g.snapshot());
    const camp = { id: 'base', kind: 'barracks', x: supplier.x, y: supplier.y,
      full: false, queue: 0, progress: 3 };
    h.zone().buildings.push(camp);
    h.s.party = [h.unit('soldier', supplier.x, supplier.y)];
    assert(!h.blocked(n.x, n.y, id, 15), n.id);
    if (n.hidden) {
      assert(!h.gather(n.id));
      assert(!h.scoutTribute(n.id));
      assert(!h.scoutTribute(n.id, camp.id));
      camp.progress = 4;
      assert(h.scoutTribute(n.id, camp.id));
      h = Campaign.restore(h.snapshot());
      assert.equal(h.s.gatheringTarget.id, n.id);
      assert(h.s.party[0].order.scouting && !h.tributeKnown(n));
    } else assert(h.gather(n.id));
    h.zone().enemies = []; // Isolate movement and delivery from combat.
    const source = h.zone().nodes.find(p => p.id === n.id), worker = h.s.party[0];
    const cash = h.hero.gold;
    for (let tick = 0; tick < 2400 && worker.order; tick++) {
      const searching = !h.tributeKnown(source);
      h.s.time += 0.1;
      h.updateParty(0.1);
      if (searching && h.tributeKnown(source)) {
        assert(Math.hypot(worker.x - n.x, worker.y - n.y) <= 48 && h.line(worker, source));
        assert.equal(h.hero.gold, cash);
      }
    }
    assert(h.tributeKnown(source), n.id);
    assert.equal(source.amount, 0, n.id);
    assert.equal(h.hero.gold - cash, n.amount, n.id);
    console.log('PASS', n.id, n.amount);
  }
}
