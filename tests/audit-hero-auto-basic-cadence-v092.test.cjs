// Recheck on current main: historical cadence/Slow fixtures preserved; excluded old lock/probe cases superseded by #908.
'use strict';
// v0.9.2 read-only, engine-native timing measurement. No game source changes.
// The shell probe matches app.js: successful attacks are immediate; failed
// probes wait 100ms. Synthetic frame schedules are NOT physical-device tests.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
Campaign.enableRoguePlaytest();
const classes = ['paladin', 'mage', 'ranger', 'rogue'];
const near = (a,b, tol=1e-6) => assert(Math.abs(a-b)<=tol, String(a)+' vs '+String(b));
const ranges = { paladin: 120, mage: 400, ranger: 450, rogue: 220 };
let fixtures = 0;
function arena(cls, training=0, farOffset=null) {
  const g = new Campaign('normal', cls, () => 0.99);
  g.s.valeFieldAwakened = true;
  g.s.thornHeroInitiated = true;
  g.s.mercyTime = 0;
  g.s.party = [];
  const z = g.zone();
  z.props = []; z.buildings = []; z.npcs = [];
  Object.assign(g.hero, {x:500, y:500, hp:1000, maxHp:1000,
    immune:0, order:null, basicCd:0});
  g.hero.skills[0] = 1;
  g.hero.talents[1] = training;
  // Isolate cadence from the Rogue's separate lawful 12% enemy capture RNG.
  if(cls==='rogue') g.rogueCharmAttempt=()=>false;
  const make = (name, distance) => {
    const e = g.makeEnemy({
      species:'goblin', name, level:1, hp:100000000,
      damage:0, gold:0, xp:0
    }, {x:500+distance,y:500});
    e.aggro=true; e.returning=false; e.home={x:e.x,y:e.y};
    return e;
  };
  const primary = make('Near lawful foe',80);
  const far = farOffset === null ? null : make('Far selected foe',farOffset);
  z.enemies = far ? [primary,far] : [primary];
  // Preserve true hero simulation and cast/target/Slow resolvers while
  // isolating moving enemies, companion AI, incoming damage and projectile hits.
  g.updateEnemies=()=>{};
  g.updateParty=()=>{};
  g.updateProjectiles=()=>{};
  fixtures++;
  return {g,primary,far};
}
function lock(g,foe,isLocked=true) {
  g.manualHeroTargetId=foe.id;
  g.manualHeroTargetZone=g.zoneId;
  g.manualHeroTargetLocked=isLocked;
  g.s.heroTarget=foe.id;
}
function measure(cls,training,frameMs,slowStacks=0,durationMs=11000) {
  const {g}=arena(cls,training);
  if (slowStacks) {
    g.hero.slow=100;
    g.hero.slowStacks=slowStacks;
  }
  const stamp=[],dt=Math.min(0.1,frameMs/1000);
  let nextProbeAt=0,failed=0,attempts=0;
  for(let i=0;i*frameMs<=durationMs;i++) {
    const now=i*frameMs;
    g.tick(dt);
    if(g.hero.basicCd<=0 && now>=nextProbeAt) {
      attempts++;
      if(g.castMovementBasic()) stamp.push(now);
      else {failed++;nextProbeAt=now+100;}
    }
    if(g.effects.length>200) g.effects.length=0;
  }
  const gaps=stamp.slice(1).map((time,i)=>(time-stamp[i])/1000);
  assert(gaps.length>=1,cls+' insufficient auto attacks');
  const mean=gaps.reduce((a,b)=>a+b,0)/gaps.length;
  const base=g.basicSkillCooldown();
  const recovery=slowStacks ? g.cooldownRecoveryElapsed(
    {slow:100,slowStacks},1
  ) : 1;
  const expected=base/recovery;
  const theoreticalFrame=Math.ceil(expected/dt-1e-7)*(frameMs/1000);
  const result={class:cls,training,frameMs,slowStacks,
    baseSeconds:+base.toFixed(5),
    recoveryFactor:+recovery.toFixed(5),
    expectedCooldownSeconds:+expected.toFixed(5),
    observedMeanSeconds:+mean.toFixed(5),
    minGap:+Math.min(...gaps).toFixed(5),
    maxGap:+Math.max(...gaps).toFixed(5),
    hits:stamp.length,attempts,failed,
    observedVsTheoreticalFrameSeconds:+(mean-theoreticalFrame).toFixed(5)};
  // A controlled continuous target should have no unexplained attack omissions.
  assert.equal(failed,0,cls+' unexpected failed probe');
  near(mean,theoreticalFrame,0.00011);
  return result;
}
const measurements=[];
for(const cls of classes)for(const training of [0,5])
  for(const frameMs of [1000/60,1000/30,200])
    measurements.push(measure(cls,training,frameMs));
for(const cls of classes)for(const stacks of [1,4])
  measurements.push(measure(cls,5,1000/60,stacks));
console.log('TIMING_MEASUREMENTS '+JSON.stringify(measurements));

// A legitimate stack of four Slow hits while the basic is cooling adds
// persistent cooldown debt. Measure the first next attack, not just algebra.
const slowImpact=[];
for(const cls of classes)for(const hits of [0,1,4]){
  const {g}=arena(cls,5);
  assert(g.castMovementBasic());
  const firstCd=g.hero.basicCd;
  g.tick(0.1);
  for(let i=0;i<hits;i++) assert(g.applySlow(g.hero,2));
  const pendingAfterHits=g.hero.basicCd;
  const dt=1/60;
  let next=null;
  for(let i=1;i<900;i++){
    g.tick(dt);
    if(g.hero.basicCd<=0 && g.castMovementBasic()){
      next=0.1+i*dt;break;
    }
  }
  assert(next!==null,cls+' Slow attack should eventually recover');
  assert(hits===0||pendingAfterHits>firstCd,cls+' debt should increase active cooldown');
  slowImpact.push({class:cls,slowHits:hits,
    firstCd:+firstCd.toFixed(5),
    pendingAfterHits:+pendingAfterHits.toFixed(5),
    nextAttackSeconds:+next.toFixed(4)});
}
console.log('SLOW_IMPACT '+JSON.stringify(slowImpact));

console.log('PASS current cadence and Slow pressure recheck: '+fixtures+' native fixtures');
