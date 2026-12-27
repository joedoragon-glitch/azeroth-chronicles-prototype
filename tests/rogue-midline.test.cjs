'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
Campaign.enableRoguePlaytest();
const g = new Campaign('normal', 'rogue', () => 0.9);
completeFieldOpening(g);
const z = g.zone(), h = g.hero;
for (const key of ['props','buildings','nodes','npcs','enemies']) z[key] = [];
Object.assign(h, { x: 500, y: 1400 });
g.formationHeading = { x: 1, y: 0 };
g.s.mercyTime = 0;
function enemy(distance, ranged = false) {
  const e = g.makeEnemy(
    { species: 'goblin', name: 'Attacker', hp: 5000, level: 1, damage: 0, xp: 0, gold: 0 },
    { x: h.x + distance, y: h.y });
  e.ranged = ranged;
  z.enemies.push(e);
  return e;
}
function tick(n = 1) {
  for (let i = 0; i < n; i++) {
    g.s.time += .05;
    g.updateParty(.05);
    g.updateProjectiles(.05);
  }
}
const distance = u => Math.hypot(u.x - h.x, u.y - h.y);
for (let rank = 1; rank <= 8; rank++) {
  h.skills.fill(rank);
  for (const charged of [false, true]) {
    const ranges = Array.from({ length: 8 }, (_, i) => g.heroSkillRange(i + 1, charged));
    assert.equal(Math.min(...ranges), charged ? 275 : 220);
    assert.equal(Math.max(...ranges), charged ? 310 : 240);
  }
}
h.skills.fill(1);
for (const type of ['soldier', 'archer']) {
  const group = Array.from({ length: 7 }, () => g.unit(type, h.x, h.y));
  const points = group.map(u => g.partyFollowPoint(u, group));
  assert.equal(new Set(points.map(p => JSON.stringify(p))).size, 7);
  assert(points.every(p => distance(p) <= 160));
}
for (const ranged of [false, false, true]) {
  g.s.rogueCharmRng = 12345; // Natural success.
  assert(g.rogueCharmAttempt(enemy(60, ranged), 1, g.zoneId));
}
const party = g.activeLivingParty(), [a,b,r] = party;
assert.deepEqual(party.map(u => g.partyFormationOffset(u)), [[-45,60],[45,60],[-55,-45]]);
for (const family of Object.keys(Campaign.rules.petCompanions)) {
  const pet = g.unit('pet', h.x, h.y, family);
  const mixed = [...party,pet];
  assert.deepEqual(g.partyFormationOffset(pet,mixed),
    g.petDefinition(pet).role === 'ranged' ? [55,-45] : [-90,80]);
}
for (const u of party) Object.assign(u, g.partyFollowPoint(u), { skill1Cd:100, skill2Cd:100 });
const near = enemy(220);
g.engage(near);
assert.equal(g.squadDoctrineLabel().label, 'THREATS');
tick(45);
assert(g.targetHp(near) < near.maxHp);
assert(a.y < h.y && b.y > h.y, 'opposite flanks');
for (const u of party) {
  assert(distance(u) <= 180);
  assert(Math.hypot(u.x-near.x,u.y-near.y) <= g.companionCombatReach(u));
  assert(u.cd > 0, 'each Charmed member attacks');
}
assert(g.cast(1,near.id,false));
const until = g.rogueSongBoon(a,'refrain').until;
assert(g.cast(5,near.id,false));
assert(g.rogueStationProtection(a));
a.x = h.x + 300;
g.s.time += 2;
assert.equal(g.rogueStationProtection(a),null);
assert.equal(g.rogueSongBoon(a,'refrain').until,until);
Object.assign(a,g.partyFollowPoint(a));
assert(g.rogueStationProtection(a));
g.s.time = until;
assert.equal(g.rogueSongBoon(a,'refrain'),null);
const atAdvance = n => ({ x:h.x + g.companionCombatReach(a) + n, y:h.y });
for (const boundary of [180,200,220,250]) {
  const inside = atAdvance(boundary), outside = atAdvance(boundary + 1);
  assert.deepEqual(g.rogueScreenTargets(a,[outside,inside],220),[inside]);
}
assert.deepEqual(g.rogueScreenTargets(a,[atAdvance(251)],220),[]);
assert(g.companionPursuitRouteAllowed(a,[{x:h.x+250,y:h.y}]));
assert(!g.companionPursuitRouteAllowed(a,[{x:h.x+251,y:h.y},near]));
const far = enemy(300,true);
g.engage(far);
g.s.heroTarget = far.id;
g.s.expeditionRank = 3;
const chosen = () => g._tacticalPartyTargets.get(a.id);
tick();
assert.equal(chosen(),near.id);
g.toggleSquadDoctrine();
tick();
assert.equal(chosen(),far.id);
far.type = 'boss';
far.family = 'thorn';
tick();
assert.equal(g.squadDoctrineLabel().label,'BOSS');
assert.equal(chosen(),far.id);
g.toggleSquadDoctrine();
tick();
assert.equal(g.squadDoctrineLabel().label,'ADDS');
assert.equal(chosen(),near.id);
far.x = h.x + 316;
assert(g.companionSafetyAssessment(a,far,party).unsafe);
a.hp = a.maxHp * .1;
assert(g.companionSafetyAssessment(a,near,party).unsafe);
a.hp = a.maxHp;
g.s.recallActive = true;
tick();
assert(!chosen());
g.s.recallActive = false;
z.enemies = [near];
g.syncSquadDoctrine();
for (const family of Object.keys(Campaign.rules.petCompanions)) {
  const pet = g.unit('pet', h.x, h.y, family);
  g.s.party = [a,r,pet];
  Object.assign(pet, g.partyFollowPoint(pet), { skill1Cd:100, skill2Cd:100 });
  near.hp = near.hpTarget = near.maxHp;
  g.engage(near);
  let attacked = false;
  for (let i = 0; i < 35; i++) {
    tick();
    attacked ||= pet.cd > 0;
    assert(distance(pet) <= 250, family);
  }
  assert(attacked, family + ' attacks in mixed party');
  assert(distance(pet) <= 180, family);
}
g.s.party = party;
z.enemies = [];
g.formationHeading = { x:0, y:1 };
h.y += 240;
tick(60);
for (const u of party) {
  const p = g.partyFollowPoint(u);
  assert(Math.hypot(p.x-u.x,p.y-u.y) <= 12 + 1e-8);
  assert(distance(g.companionRegroupPoint(u,party,[])) <= 160);
}
console.log('PASS Rogue formation, Charmed combat, performance coverage, doctrine and pursuit');
