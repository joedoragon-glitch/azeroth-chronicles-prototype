'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const {completeFieldOpening} = require('./helpers/field-opening.cjs');
const g = new Campaign('normal','mage',()=>.99);
completeFieldOpening(g);
g.skipTutorial();
g.s.time = 30;
g.s.mercyTime = 0;
const m = g.zone().enemies.find(e => e.captainProfile === 'vale-mason');
g.zone().enemies = [m];
m.aggro = true;
const h = g.hero;
const start = {x:m.x-150,y:m.y};
const distance = (u,v) => Math.hypot(u.x-v.x,u.y-v.y);
const party = ['soldier','archer','pet'].map(type => g.unit(type,start.x,start.y,type==='pet' ? 'thorn' : null));
g.s.party = party;
function cast(index, beforeRelease) {
  Object.assign(m,{lastCaptainAttack:null,specialCd:0,cd:0,telegraph:null});
  Object.assign(h,start,{immune:0,hp:500,maxHp:500});
  delete h.hpTarget;
  g.random = () => [.01,.48,.99][index];
  assert(g.startCaptainAttack(m,h));
  g.random = () => .99;
  assert.equal(m.telegraph.index,index);
  beforeRelease?.();
  g.resolveAttack(m);
  m.telegraph = null;
}
cast(0);
assert.equal(g.s.hazards[0].arenaLines.length,2);
assert(g.rangedLine(h,m) && g.line(h,m));
assert(g.barricadeCrossing(h,m));
g.move(h,m,500,1);
assert.equal(distance(h,start),0,'no tunneling on a long step');
function around(unit,goal) {
  for(let i=0;i<60;i++) {
    const before = {x:unit.x,y:unit.y};
    g.follow(unit,goal,155,.05,4);
    assert(!g.barricadeCrossing(before,unit),'no step crosses masonry');
    if(distance(unit,goal)<5) return i+1;
  }
  assert.fail([unit.type,unit.x,unit.y,goal.x,goal.y].join(' '));
}
for(const u of [h,...party]) {
  around(u,m);
  around(u,start);
}
h.order = {x:m.x,y:m.y,type:'move',zone:g.zoneId};
for (let i=0; h.order && i<60; i++) g.advanceGroundMove(h.order,.05);
assert(distance(h,m)<26,'ground orders survive sideways movement');
g.cancelEncounter(m);
assert(!g.barricadeCrossing(h,m));
g.s.party = [];
cast(1);
assert.equal(h.dizzy,1.25);
assert(Math.abs(h.x-start.x+100)<.01);
g.s.party = [party[1]];
Object.assign(party[1],start);
cast(2);
assert(g.masonRooted(h));
assert(g.masonRooted(party[1]));
assert(!g.followCompanion(party[1],m,150,.1,4));
g.s.time += 1.49;
assert(!g.move(h,m,100,.1));
g.s.time += .01;
assert(g.move(h,m,100,.1));
console.log('PASS Greenwood crew detours, line of fire, knockback and root');
// Walk into both rows during windup. Contact must resolve before displacement.
g.s.party = party;
const units = [h,...party];
const before = [];
cast(0, () => {
  for (const [i,u] of units.entries()) {
    Object.assign(u,{x:start.x+(i<2 ? 28 : 105),y:m.y+(i%2 ? 20 : -20),immune:0});
    before.push({x:u.x,y:u.y});
  }
});
assert(g.targetHp(h)<500,'the strike lands before the stones rise');
assert.deepEqual(g.s.hazards[0].arenaLines.map(r=>r.length),[192,192]);
for (const [i,u] of units.entries()) {
  assert(distance(u,m)>distance(before[i],m),'push away from the captain');
  assert(distance(u,before[i])<=52.001);
  assert(!g.barricadeCrossing(u,u));
}
for (const u of units) around(u,m);
g.cancelEncounter(m);
// Place a unit on a future stone during the warning. Recasting cannot seal the gap.
g.s.party = party;
const build = (from,target) => {
  const a = {...target,index:0,fromX:from.x,fromY:from.y,
    angle:Math.atan2(target.y-from.y,target.x-from.x)};
  a.arenaLines = g.masonLines(a);
  g.raiseBarricades(m,a);
};
const soldier = party[0];
Object.assign(soldier,{x:start.x+28,y:start.y});
build(m,start);
assert(g.s.hazards.length);
assert(soldier.x<start.x+28);
build(m,start);
for (const u of [m,h,...party]) assert(!g.barricadeCrossing(u,u),'no occupied tile');
around(soldier,m);
g.cancelEncounter(m);

// When the only outward path is blocked, leave the actor in place with a gap.
const clear = g.clearSegment;
Object.assign(soldier,{x:start.x+28,y:start.y});
g.clearSegment = function (u,p,...args) {
  if (u===soldier) return false;
  return clear.call(this,u,p,...args);
};
build(m,start);
g.clearSegment = clear;
assert.equal(soldier.x,start.x+28);
assert.equal(soldier.y,start.y);
assert(!g.barricadeCrossing(soldier,soldier));
around(soldier,m);
g.cancelEncounter(m);

// A permanent gate must remain passable, even with the first row centered in it.
const outside = {x:2272,y:2280}, inside = {x:2400,y:2280};
assert(g.clearSegment(outside,inside));
build(inside,outside);
assert(!g.barricadeCrossing(outside,{x:2320,y:2280}));
Object.assign(soldier,outside);
around(soldier,inside);
g.cancelEncounter(m);

// Use the native arena boundary for repeatable corner and oblique approach checks.
g.s.mode = 'arena';
g.s.zones.arena = {...g.zone(),id:'arena',enemies:[m],npcs:[],props:[]};
g.s.zone = 'arena';
g.s.party = [soldier];
for (const angle of [0,.4,1.2,Math.PI/2,2.4,Math.PI,4.7,5.83]) {
  const target = {x:550,y:550};
  Object.assign(m,{x:550+180*Math.cos(angle),y:550+180*Math.sin(angle)});
  Object.assign(soldier,{x:550+28*Math.cos(angle),y:550+28*Math.sin(angle)});
  Object.assign(h,target);
  build(m,target);
  assert.equal(g.s.hazards[0].arenaLines.length,2);
  assert(distance(soldier,m)>152.01);
  assert(!g.barricadeCrossing(soldier,soldier));
  around(soldier,m);
  around(soldier,target);
  g.cancelEncounter(m);
}
for (const y of [58,81,110]) {
  const target = {x:90,y};
  Object.assign(m,{x:260,y});
  Object.assign(soldier,target);
  build(m,target);
  assert(g.s.hazards.length);
  assert(g.s.hazards[0].arenaLines.some(r=>r.length<192));
  around(soldier,m);
  around(soldier,target);
  g.cancelEncounter(m);
}
console.log('PASS occupied stones, repeated placement, gate, eight angles and boundary detours');
