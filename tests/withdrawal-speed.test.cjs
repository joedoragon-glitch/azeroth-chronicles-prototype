'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const near = (a,b) => assert.ok(Math.abs(a-b)<1e-7, a+' vs '+b);
const g = new C('normal','paladin',()=>.9);
completeFieldOpening(g);
const x = C.rules.barriers[0].bounds[1]+400, y = 1700;
const e = g.makeEnemy({species:'goblin',name:'Runner',level:5,hp:1000,damage:0,xp:0,gold:0},{x,y});
const ally = {...e,id:'ally',x:x+320,y};
g.zone().enemies = [e,ally];
g.zone().props = [];
g.s.party = [];
g.s.mercyTime = 0;
g.s.time = 30;
g.s.clock = 100;
Object.assign(g.hero,{x:x-100,y,level:5});
Object.assign(e,{aggro:true,ranged:false,returning:false});
g.tacticalNeedsMoreSupport = () => true;
function step(phase,expected) {
  Object.assign(e,{x,y,path:[],routeAge:0});
  const state = {phase,allyId:ally.id,destination:{x:ally.x,y},travelRemaining:12,
    fleeRemaining:5,seekDelay:1,stalled:0};
  g._tacticalRegroups = new Map([[e.id,state]]);
  if (phase==='extended') g.tacticalAdvanceExtendedRetreat(e,g.hero,.1);
  else g.tacticalAdvanceRogueRegroup(e,g.hero,.1,true);
  near((e.x-x)*10,expected);
}
for (const phase of ['travel','extended','escape']) {
  for (const [slow,dizzy] of [[0,0],[2,0],[0,2],[2,2]]) {
    const base = slow || dizzy ? 100.625 : 201.25;
    Object.assign(e,{slow,dizzy,pursuitBurst:0,pursuitBurstReadyAt:0});
    step(phase,base*1.5);
    near(e.pursuitBurst,2.4);
    near(e.pursuitBurstReadyAt,34.4);
    e.pursuitBurst = 0;
    step(phase,base);
  }
}
Object.assign(e,{slow:2,dizzy:0,pursuitBurst:.35,pursuitBurstReadyAt:32,mountedCrownRider:true});
g.s.clock = 500;
for (const phase of ['escape','travel','extended']) {
  step(phase,100.625*1.5*1.3*1.1);
  near(e.pursuitBurst,.35);
  near(e.pursuitBurstReadyAt,32);
}
e.pursuitBurst = 0;
step('travel',100.625*1.3*1.1);
g.s.time = 32;
step('travel',100.625*1.5*1.3*1.1);
near(e.pursuitBurstReadyAt,36.4);
Object.assign(e,{mountedCrownRider:false,slow:0,dizzy:2,pursuitBurst:0,pursuitBurstReadyAt:0});
g.s.clock = 100;
for (const [type,ranged,pace,interval] of [['mob',true,201.25,3.2],['boss',false,166.75,5.5]]) {
  Object.assign(e,{type,ranged,pursuitBurst:0,pursuitBurstReadyAt:0});
  near(g.tacticalWithdrawalSpeed(e),pace*.5*1.5);
  near(e.pursuitBurstReadyAt,g.s.time+interval);
}
console.log('PASS local and extended regroup, escape, statuses, mounted night travel and shared burst timing');

// Start in a real chase, turn away in mid-burst and stay in retreat through recovery.
{
  const c = new C('normal','paladin',()=>.9);
  completeFieldOpening(c);
  const runner = c.makeEnemy({species:'goblin',name:'Pursuer',level:5,hp:2000,damage:5,xp:0,gold:0},{x,y});
  Object.assign(c.hero,{x:x+350,y,level:5});
  c.s.party = [];
  c.zone().enemies = [runner];
  c.zone().props = [];
  c.s.time = 30;
  c.s.clock = 100;
  c.s.mercyTime = 0;
  c.tacticalAutoRogue = () => false;
  Object.assign(runner,{aggro:true, fightStart:0, ranged:false, cd:100});
  const tick = () => { c.s.time += .1; c.updateEnemies(.1); };
  tick();
  near(runner.pursuitBurst,2.4);
  const ready = runner.pursuitBurstReadyAt;
  c._tacticalRegroups = new Map([[runner.id,{phase:'escape',anchor:{x,y},fleeRemaining:5,seekDelay:5,stalled:0}]]);
  runner.slow = 4;
  const before = runner.x;
  tick();
  near(runner.pursuitBurst,2.3);
  near(before-runner.x,15.09375);
  near(runner.pursuitBurstReadyAt,ready);
  for (let i=0;i<25;i++) {
    // Keep the shooter beyond the 320-unit covering cast during the longer retreat.
    c.hero.x = runner.x+350;
    tick();
  }
  const recovering = runner.x;
  tick();
  near(recovering-runner.x,10.0625);
  near(runner.pursuitBurstReadyAt,ready);
  c.disengage(runner,1.1);
  assert.ok(!runner.pursuitBurst && !runner.pursuitBurstReadyAt);
}
