'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Skills = require('../src/prototype/skill-reference.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const near = (a,b) => assert(Math.abs(a-b) < 1e-7, a + ' vs ' + b);

function scene(level = 6) {
  const g = new Campaign('normal', 'ranger', () => .9);
  completeFieldOpening(g);
  const h = g.hero;
  Object.assign(h, { x: 500, y: 1200, order: null });
  h.rangerLevels[1] = level;
  g.s.party = [];
  g.s.mercyTime = 0;
  g.zone().props = [];
  g.zone().buildings = [];
  const e = g.makeEnemy({ species: 'goblin', name: 'Target', level: 1,
    hp: 100000, damage: 0, gold: 0, xp: 0 }, { x: 780, y: 1200 });
  g.zone().enemies = [e];
  g.engage(e);
  g.skillBlocks = () => false;
  function fire() {
    h.cd[0] = 0; // Isolate binding from the cooldown between releases.
    assert(g.cast(1,e.id));
    const arrow = g.s.projectiles[0];
    near(h.cd[0], 0);
    assert(!g.skillReady(1) && g.skillReady(1,true));
    for (let i=0; i<25 && g.s.projectiles.length; i++) {
      g.s.time += .025;
      g.updateProjectiles(.025);
    }
    assert(!g.s.projectiles.length);
    near(h.cd[0], 7.92);
    return arrow;
  }
  return {g,h,e,fire};
}

for (const failure of ['sidestep','dead','wall','pinned']) {
  const {g,h,e} = scene(1);
  e.x = h.x + 399;
  e.home.x = e.x;
  assert(g.cast(1,e.id));
  assert(!g.cast(1,e.id) && g.s.projectiles.length === 1);
  if (failure === 'sidestep') e.y += 80;
  if (failure === 'dead') e.hp = 0;
  if (failure === 'wall') g.rangedSegment = () => false;
  if (failure === 'pinned') g.shadowPinned = () => true;
  for (let i=0; i<24 && g.s.projectiles.length; i++) g.updateProjectiles(.025);
  assert(!g.s.projectiles.length && !g._threads && g.skillReady(1), failure);
  near(h.cd[0], 0);
  if (failure === 'sidestep') {
    e.y -= 80;
    assert(g.cast(1,e.id), 'immediate retry');
    for (let i=0; i<24 && g.s.projectiles.length; i++) g.updateProjectiles(.025);
    assert(g.isAbducted(e));
    near(h.cd[0], 7.92);
  }
}
const threadRules = Campaign.rules.heroTactics.ranger.thread;
const originalTired = threadRules.tiredEnabled;
threadRules.tiredEnabled = false;
for (const [index, seconds] of [3,3.7,4.4,5.1,5.8,6.5].entries()) {
  const {g,e,fire} = scene(index+1);
  const card = Skills.describe(g,1);
  assert(!/Tired/.test(JSON.stringify(card)));
  for (let cast = 0; cast < 3; cast++) {
    const arrow = fire();
    assert.equal(arrow.thread.tired,0);
    assert.equal(g.tiredStacks(),0);
    assert.equal(g._tired,undefined);
    near(g._threads.get(e).until-g.s.time, seconds);
    near(g._threads.get(e).damage, 2*arrow.damage);
    g.snapThread(e);
  }
}
console.log('PASS repeated full-duration binds at all six levels without Tired');

// Keep the original penalties covered for the comparison build.
threadRules.tiredEnabled = true;
for (const [index, rested] of [3,3.7,4.4,5.1,5.8,6.5].entries()) {
  const {g,e,fire} = scene(index+1);
  const metrics = Skills.describe(g,1).tap.metrics;
  const times = [];
  for (const [stacks,key] of ['duration','oneTired','twoTired'].entries()) {
    const arrow = fire();
    times.push(g.s.time);
    const seconds = rested * [1,.75,.5][stacks];
    assert.equal(arrow.thread.tired, stacks);
    near(g._threads.get(e).until-g.s.time, seconds);
    near(metrics.find(m=>m.key===key).value, seconds);
    near(g._threads.get(e).damage, 2*arrow.damage);
    g.snapThread(e);
  }
  // The third binding must not restart either timer.
  g.s.time = times[0]+9.999;
  assert.equal(g.tiredStacks(),2);
  g.s.time = times[0]+10;
  assert.equal(g.tiredStacks(),1);
  g.s.time = times[1]+10;
  assert.equal(g.tiredStacks(),0);
}
console.log('PASS six lesson levels, release penalties, journal, cap, independent expiration and damage');

for (const hz of [20,30,60]) {
  const {g,h,e,fire} = scene();
  fire();
  const tick = fraction => {
    const start = {x:h.x,y:h.y};
    h.x -= 20/hz;
    g.move = (unit, target, step) => { unit.x -= step*fraction; };
    g.s.time += 1/hz;
    g.pullThreads(start,1/hz);
    if (g._threads) g.settleThreads();
  };
  for (let i=0;i<hz*1.5-1;i++) tick(.49);
  assert(g.isAbducted(e));
  tick(.5);
  near(g._threads.get(e).blocked,0);
  for (let i=0;i<hz*1.5;i++) tick(.95);
  assert(g.isAbducted(e));
  for (let i=0;i<hz*1.5-1;i++) tick(0);
  assert(g.isAbducted(e));
  tick(0);
  assert(!g.isAbducted(e));
  assert.equal(g.effects.filter(x=>x.type==='threadSnap').length,1);
}
console.log('PASS 49%, 50%, 95%, complete obstruction and 1.5 s boundary at 20/30/60 Hz');

{
  const {g,h,e,fire} = scene();
  const other = {...e,id:'other',x:e.x+45,home:{x:e.x+45,y:e.y}};
  g.zone().enemies.push(other);
  g.line = () => true; // Isolate the two pulls from secondary line-of-sight checks.
  fire();
  assert.equal(g._threads.size,2);
  assert.equal(g.tiredStacks(),1);
  g.move = (unit,target,step) => { if (unit===other) unit.x-=step; };
  for(let i=0;i<30;i++) {
    const start = {x:h.x,y:h.y};
    h.x--;
    g.pullThreads(start,.05);
  }
  assert(!g.isAbducted(e) && g.isAbducted(other));
  g.finishVault();
  assert(!g.isAbducted(other));
}
{
  const {g,e,fire} = scene();
  g.skillBlocks = () => true;
  fire();
  assert(!g.tiredStacks() && !g.isAbducted(e));
  g.skillBlocks = () => false;
  g._tired = [g.s.time + .1];
  fire();
  near(g._threads.get(e).until-g.s.time,4.875);
  assert.equal(g.tiredStacks(),1);
  Object.assign(g.hero,{x:500,y:500});
  g.pullThreads(g.hero,.05);
  assert(!g.tiredStacks() && !g.isAbducted(e));
}
console.log('PASS per-target break, Vault landing, blocked shot, expiry in flight and town cleanup');

threadRules.tiredEnabled = originalTired;

// Rolling HP keeps the victim alive for control even when damage is settled.
for (const timing of ['before cast', 'in flight', 'at impact', 'after bind']) {
  const {g,h,e} = scene(1);
  const healer = {...e, id:'healer', x:e.x+80};
  g.zone().enemies.push(healer);
  if (timing === 'before cast') e.hpTarget = 0;
  if (timing === 'at impact') e.hpTarget = 1;
  assert(g.enemyHealTeammate(healer,e));
  assert(g.cast(1,e.id), timing);
  assert.equal(g.s.projectiles[0].target,e.id);
  if (timing === 'in flight') e.hpTarget = 0;
  for (let i=0;i<25 && g.s.projectiles.length;i++) {
    g.s.time += .025;
    g.updateProjectiles(.025);
  }
  if (timing === 'after bind') e.hpTarget = 0;
  assert.equal(g.targetHp(e),0);
  assert(e.hp > 0 && g.isAbducted(e),timing);
  assert(!g.threadEligible(e), 'damage-only attacks still exclude dying enemies');
  g.pullThreads({...h},.05);
  g.settleThreads();
  assert(g.isAbducted(e) && !g.enemyHealTeammate(healer,e),timing);
  near(g._threads.get(e).until-g.s.time,3);
  if (timing === 'at impact') {
    g.healHp(e,50 + (e.hpDebt || 0)); // Clear overkill before restoring 50 HP.
    assert(g.isAbducted(e) && g.targetHp(e)===50);
    g.s.time += 3;
    g.settleThreads();
    assert(!g.isAbducted(e) && g.enemyHealTeammate(healer,e));
    assert(g.effects.some(f=>f.type==='threadSnap'));
  } else {
    e.hp = 0;
    g.settleThreads();
    assert(!g.isAbducted(e) && !g.effects.some(f=>f.type==='threadSnap'));
  }
}
{
  const {g,e,fire} = scene();
  const second = {...e,id:'dying-secondary',x:e.x-50,hpTarget:0};
  g.zone().enemies.push(second);
  fire();
  assert(g.isAbducted(second));
  g.snapThread(second);
  assert(!g.effects.some(f=>f.type==='threadSnap'));
}
{
  const {g,e,fire} = scene(1);
  e.hpTarget = 0;
  assert(!g.cast(1,e.id,false,null,true), 'automatic basic cannot acquire a dying enemy');
  g.skillBlocks = () => true;
  fire();
  assert(!g.isAbducted(e));
  e.hp = 0;
  g.hero.cd[0] = 0;
  assert(!g.cast(1,e.id) && g.hero.cd[0] === 0);
}
console.log('PASS Silver Thread rolling HP, secondary binds, healing exclusions, blocks, death and snap cleanup');
