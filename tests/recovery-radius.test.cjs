'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const g = new Campaign();
const z = g.zone();
const enemy = { hp: 10, aggro: true };
function threat(distance) {
  z.enemies = [enemy];
  Object.assign(enemy, { x: g.hero.x + distance, y: g.hero.y });
}
threat(399);
assert(g.recoveryThreat());
for (const [key, value] of [['hp', 0], ['neutral', true], ['aggro', false]]) {
  const old = enemy[key];
  enemy[key] = value;
  assert(!g.recoveryThreat());
  enemy[key] = old;
}
assert(!g.build());
const gold = g.hero.gold;
threat(400);
assert(!g.recoveryThreat());
assert(g.refugeThreat());
assert(g.companionServiceReason());
assert(g.build());
const b = z.buildings.at(-1);
const [first, second] = g.s.party;
function at(unit, site) {
  Object.assign(unit, { x: site.x, y: site.y });
}
at(first, b);
at(g.hero, b);
g.updateParty(0.5);
assert.equal(b.progress, 0.5);
const paid = g.hero.gold;
assert(paid <= gold);
g.recallParty();
assert(!g.interact(b));
g.recallParty();
first.hp = 0;
threat(399);
assert(!g.interact(b));
assert(!second.order);
threat(400);
second.order = { type: 'build', id: 'another-site' };
assert(!g.interact(b));
assert.equal(g.notices.at(-1).text, 'No idle companion available');
second.order = null;
const notices = g.noticeId;
assert.equal(g.tapInteractionTarget(b.id), b);
assert(g.interact({ ...b }));
assert.equal(g.noticeId, notices);
assert.equal(second.order.id, b.id);
assert(!g.interact(b));
assert.equal(b.progress, 0.5);
assert.equal(g.hero.gold, paid);
at(second, b);
for (let i = 0; i < 7; i++) g.updateParty(0.5);
assert.equal(b.progress, 4);
assert(!g.tapInteractionTarget(b.id));
assert(!g.interact(b));
g.hero.gold = 200;
for (const source of [b.id, null]) {
  first.hp = first.hpTarget = 0;
  g.hero.hp = g.hero.hpTarget = 50;
  const before = g.hero.gold;
  threat(399);
  assert(!g.requestCompanionCare('treatment', source));
  assert(!g.requestCompanionCare('recovery', source, first.id));
  assert.equal(g.hero.gold, before);
  threat(400);
  assert(g.requestCompanionCare('treatment', source));
  assert.equal(g.hero.gold, before - 30);
  assert(g.requestCompanionCare('recovery', source, first.id));
  assert(first.hp > 0);
  assert.equal(g.hero.gold, before - 70);
}
for (const site of z.npcs.filter(n => n.kind === 'rest')) {
  at(g.hero, site.servicePoint || site);
  g.s.restCooldown = 0;
  threat(399);
  assert(!g.rest(site.id));
  threat(400);
  assert(g.rest(site.id));
  assert.equal(g.s.restCooldown, 90);
  assert(!g.rest(site.id));
}
const fountain = { kind: 'fountain', x: g.hero.x, y: g.hero.y };
threat(399);
assert(!g.interact(fountain));
threat(400);
assert(g.interact(fountain));
assert(!g.interact(fountain));
threat(699);
assert(g.refugeThreat());
assert(!g.recoveryThreat());
threat(700);
assert(!g.refugeThreat());
console.log('PASS recovery radius, paid care, refuge cooldown, fountain, interrupted construction');
