'use strict';
// Controlled post-opening combat fixture, not an earned campaign playthrough.
// Admit the actual Rogue registry, cast through real resolvers and advance
// native time/cooldowns/charge clocks. No cooldown resets during the rotation.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const Levels = require('../src/prototype/critical-levels.js');
const Critical = require('../src/prototype/critical-executions.js');
const Native = require('../src/prototype/critical-party-native.js');
const R = Campaign.rules;
Campaign.enableRoguePlaytest();
const close = (a,b,label) => assert(Math.abs(a-b)<1e-6, label + ': '+a+' vs '+b);

function arena(rank, trained, critical) {
  const g = new Campaign('normal', 'rogue', () => 0.99);
  completeFieldOpening(g);
  g.s.mercyTime=0;
  Object.assign(g.hero,{x:500,y:1200,order:null});
  g.hero.skills=Array(8).fill(rank);
  g.hero.talents[1]=trained;
  const z=g.zone();
  z.props=[]; z.buildings=[]; z.npcs=[]; z.enemies=[];
  // The stationary endurance target avoids conflating balance with pursuit,
  // aggro reset and lethal damage in this clock-specific fixture.
  const foe=g.makeEnemy({species:'goblin',name:'Rotation fixture',level:1,
    hp:1000000,damage:0,gold:0,xp:0},{x:590,y:1200});
  z.enemies=[foe];
  assert(!g.inMillhavenSanctuary() && !g.inMillhavenSanctuary(foe), 'combat fixture outside Millhaven sanctuary');
  g.engage(foe);
  if (critical) g._criticalPartyNative=Native.createSession(Critical,Levels,{
    enabled:true,stream:{next(){return 0;}},
  });
  // No artificial skill recovery: engine.tick still advances all clocks,
  // releases native effects, and processes the actual combat damage resolver.
  // Isolate encounter movement only, with a target kept in a legal footprint.
  g.updateEnemies = () => {};
  g.updateElites = () => {};
  g.updatePacks = () => {};
  g.updateGuardianReinforcements = () => {};
  return {g,foe};
}

for (const [rank,trained,critical] of [[1,0,false],[8,5,false],[8,5,true]]) {
  const {g,foe}=arena(rank,trained,critical);
  const h=g.hero, base=g.s.time, receipts=[];
  const tick=()=>{const before=g.s.time;g.tick(0.05);assert(g.s.time>before,'simulation remains live');};
  const cast=(slot,charged)=>{
    assert(g.skillReady(slot,charged), 'cast only when both applicable timers ready');
    if(charged){
      assert(g.beginPartyCharge(h,slot));
      const start=g.partyChargeNow();
      while(g.partyChargeProgress(h)<1) {
        tick();
        assert(g.partyChargeState(h) && !g.partyChargeState(h).interrupted);
        assert(g.partyChargeNow()-start<g.skillPreparationTime(slot)+0.1, 'preparation is finite');
      }
      assert(g.partyChargeNow()-start>=g.skillPreparationTime(slot)-1e-8);
      g.clearPartyCharge(h);
    }
    assert(g.cast(slot,foe.id,charged),'eligible native release '+slot+'/'+charged);
    receipts.push({slot,charged,t:g.s.time-base});
    // Same form cannot be recast immediately.
    assert(!g.skillReady(slot,charged));
  };
  const normal=[0,3,3,6,10,7,4,10,18], charged=[0,7,5,12,16,12,9,16,24];
  for(let i=1;i<=8;i++){
    close(g.skillCooldown(i),normal[i]*(1-trained*.04),'normal cooldown '+i);
    close(g.skillCooldown(i,true),charged[i]*(1-trained*.04),'charged cooldown '+i);
  }
  const priority=[2,6,1,7,8,4,5,3];
  let peakRefrain=0,peakRecovery=1,peakWeaken=0,peakFinale=0,peakMove=1;
  // All 16 forms have independent real readiness. A completed charge starts
  // both locks; normal never extends the charged lock. Charge priority is
  // deliberate, not a claim that this is the optimal player rotation.
  while(g.s.time-base<60){
    // Skill 7 may shove the controlled target. Reposition only the fixture
    // between performances; production targeting and all timing remain native.
    foe.x=h.x+90; foe.y=h.y;
    const slot=priority.find(s=>g.skillReady(s,true));
    if(slot) cast(slot,true);
    else {
      const tap=priority.find(s=>g.skillReady(s));
      if(tap) cast(tap,false);
      else tick();
    }
    peakRefrain=Math.max(peakRefrain,g.rogueSongBoon(h,'refrain')?.basicDamage||0);
    peakRecovery=Math.max(peakRecovery,g.cooldownRecoveryElapsed(h,1,false,true));
    peakWeaken=Math.max(peakWeaken,g.rogueEnemyWeakenFraction(foe));
    peakFinale=Math.max(peakFinale,g.rogueSongBoon(h,'finale')?.specialDamage||0);
    peakMove=Math.max(peakMove,g.heroMoveSpeed()/h.speed);
    assert(g.cooldownRecoveryElapsed(h,1,false,true)<=2+1e-9);
    assert(Number.isFinite(g.heroMoveSpeed()) && Number.isFinite(g.weakenedEnemyDamage(foe)));
    assert(g.weakenedEnemyDamage(foe)>=0,'no negative enemy damage');
    assert(foe.hp>0 && h.hp>0,'controlled endurance fixture remains alive');
  }
  assert(receipts.length>16,'actual cooldown recovery permits repeated releases');
  assert(receipts.some(x=>x.slot===1&&x.charged));
  assert(receipts.some(x=>x.slot===1&&!x.charged));
  assert(peakRefrain>(rank===8?.40:.22),'normal+charged overlap achieved without resetting timers');
  assert(peakRecovery>1,'actual Quickstep/Borrowed Time stack');
  assert(peakWeaken>0 && peakFinale>0);
  const saved=g.snapshot();
  assert.doesNotThrow(()=>Campaign.validate(saved));
  const restored=Campaign.restore(saved,()=>0.99);
  assert.equal(restored.rogueSongBoon(restored.hero,'refrain'),null,'song state not persisted');
  console.log('B1_ROTATION',JSON.stringify({rank,trained,critical,releases:receipts.length,
    peakRefrain,peakRecovery,peakWeaken,peakFinale,peakMove,receiptCounts:
    Object.fromEntries(priority.map(s=>[s,receipts.filter(r=>r.slot===s).length]))}));
}
console.log('PASS B1 native-clock rotation with normal/charged recovery and finite temporary effects');
