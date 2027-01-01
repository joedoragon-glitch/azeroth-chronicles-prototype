'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const persistence = require('../src/prototype/persistence');
let g = new Campaign('normal', 'ranger', () => 0.8);
g.s.valeFieldAwakened = true;
const normal = g.bossEnemy(g.boss('thorn'), 'normal', g.fieldCenter(0));
normal.hp = 0;
g.zone().enemies.push(normal);
g.fieldBossStreak(normal);
g.fieldBossStreak(normal);
const live = () => g.zone().enemies.filter(e => e.family === 'thorn' && e.hp > 0);
const reload = () => { g = Campaign.restore(JSON.parse(JSON.stringify(g.snapshot()))); };
reload();
g.updateElites(4);
assert.equal(live().length, 0);
g.updateElites(1);
assert.equal(live().length, 1);
const original = live()[0].id;
assert.equal(live()[0].form, 'true');
for (let i = 0; i < 2; i++) {
  reload();
  g.updateElites(6);
  assert.deepEqual(live().map(e => e.id), [original], 'Continue must preserve the active TRUE boss');
}
const legacy = g.snapshot();
assert.equal(legacy.pending.thorn.active, true);
delete legacy.pending.thorn.active;
g = Campaign.restore(legacy);
g.updateElites(1);
assert.deepEqual(live().map(e => e.id), [original]);
const duplicate = structuredClone(live()[0]);
duplicate.id = 'enemy-' + g.s.nextId++;
g.zone().enemies.push(duplicate);
const doubled = g.snapshot();
reload();
assert.deepEqual(live().map(e => e.id), [original]);
const paid = doubled.zones.vale.enemies.find(e => e.id === duplicate.id);
Object.assign(paid, { hp: 0, deathPaid: true, respawn: 0.01 });
doubled.normal.thorn = true;
doubled.true.thorn = true;
delete doubled.pending.thorn;
g = Campaign.restore(doubled);
assert.equal(live().length, 0);
g.updateEnemies(0.033);
assert.equal(live().length, 1);
assert.equal(live()[0].form, 'normal');
assert.equal(g.s.true.thorn, true);
persistence.prepareExternalExport(g, Campaign);
// A living sibling still vetoes a rematch if two records coexist at runtime.
const dead = g.zone().enemies.find(e => e.family === 'thorn' && e.hp <= 0);
dead.respawn = 0.01;
g.updateEnemies(0.033);
assert.equal(dead.respawn, 0);
assert.equal(live().length, 1);
persistence.prepareExternalExport(g, Campaign);
const memory = new Map();
const store = persistence.create({
  Campaign,
  storage: {
    getItem: key => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  },
});
assert.equal(store.save(g, {}), true);
assert.equal(store.load('normal').s.true.thorn, true);
const invalid = g.snapshot();
invalid.zones.vale.enemies.find(e => e.id === dead.id).respawn = -0.001;
assert.throws(() => Campaign.validate(invalid), /Invalid save number/);
