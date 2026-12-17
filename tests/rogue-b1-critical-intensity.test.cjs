'use strict';
// B1 owner contract: all three Rogue critical intensities must improve the
// same native outcome, at low/mid/max skill ranks. Independent expectations;
// verify real released effects and the read-only skill journal, not just registry.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Levels = require('../src/prototype/critical-levels.js');
const Critical = require('../src/prototype/critical-executions.js');
const Native = require('../src/prototype/critical-party-native.js');
const Reference = require('../src/prototype/skill-reference.js');
const R = Campaign.rules;
Campaign.enableRoguePlaytest();
const close = (a,b,context) => assert(Math.abs(a-b)<1e-5, context+': '+a+' != '+b);
function arena(rank,level) {
  const g=new Campaign('normal','rogue',()=>0.9);
  // Controlled post-opening fixture, not an earned skill-training playthrough.
  g.s.valeFieldAwakened=true; g.s.mercyTime=0;
  Object.assign(g.hero,{x:500,y:1200,order:null});
  g.hero.skills=Array(8).fill(rank);
  g.hero.hp=g.hero.maxHp*0.4;
  g.zone().props=[]; g.zone().buildings=[];
  const ally=g.unit('soldier',520,1200);
  ally.hp=ally.maxHp*0.4;
  g.s.party=[ally];
  const foe=g.makeEnemy({species:'goblin',name:'Critical fixture',level:1,
    hp:1000000,damage:0,gold:0,xp:0},{x:590,y:1200});
  foe.aggro=true; foe.cd=0.1; foe.specialCd=0.1;
  g.zone().enemies=[foe];
  assert(!g.inMillhavenSanctuary() && !g.inMillhavenSanctuary(ally) && !g.inMillhavenSanctuary(foe), 'combat fixture outside Millhaven sanctuary');
  let rolls=0;
  const native=Native.createSession(Critical,Levels,{enabled:true,stream:{next(){
    rolls++;return level===0?0.99:0;
  }}});
  native.setCriticalLevel('rogue',level||2);
  g._criticalPartyNative=native;
  return {g,ally,foe,native,rolls:()=>rolls};
}
// [rank-1 base, rank-8 base, L1 increment, L2 increment, L3 increment].
// Healing uses multiplicative increments; all other entries are absolute.
// Durations already include native +0.25s Slow extension.
const table={
  1:[[8,10,1,2,3],[12,14,1,2,3]],
  2:[[3,4,.5,1,1.5],[11,14,1,2,3]],
  3:[[1.2,2,.5,1,1.5],[2,3,.25,.5,.75]],
  4:[[.06,.10,.20,.35,.50],[.10,.16,.20,.35,.50]],
  5:[[1.15,1.55,.25,.5,.75],[.12,.20,.03,.05,.08]],
  6:[[.9,1.5,.3,.6,.9],[12,14,1,2,3]],
  7:[[.15,.25,.03,.05,.08],[9,11,1,2,3]],
  8:[[9,12,1,2,3],[1.5,2.5,.25,.5,.75]],
};
const pct=(slot,charged)=>slot===4||(slot===5&&charged)||(slot===7&&!charged);
const expect=(slot,charged,rank,level)=>{
  const [lo,hi,...delta]=table[slot][+charged];
  // Native rank authorship quantizes to six decimal places BEFORE applying
  // the critical lever. Compare the same precision using independent endpoints.
  const base=Number((lo+(hi-lo)*(rank-1)/7).toFixed(6));
  const bonus=level?delta[level-1]:0;
  return slot===4?base*(1+bonus):base+bonus;
};
let releases=0;
for(const rank of [1,4,8]) for(let slot=1;slot<=8;slot++) for(const charged of [false,true]){
  let prev=-1;
  for(const level of [0,1,2,3]){
    const {g,ally,foe,native,rolls}=arena(rank,level);
    const start=g.s.time, h=g.hero, target=expect(slot,charged,rank,level);
    const context='R'+rank+' slot '+slot+' '+(charged?'charged':'tap')+' L'+level;
    const form=slot===1?g.rogueSkill1Config(charged,rank):g.roguePerformanceAtRank(slot,charged,rank);
    if(slot===3&&!charged)foe.rangedAim={remaining:.4,max:.4,targetId:'hero'};
    const before=JSON.stringify(g.snapshot());
    const card=Reference.describe(g,slot,rank)[charged?'charge':'tap'];
    assert.equal(JSON.stringify(g.snapshot()),before,context+' journal is read-only');
    if(level)close(card.metrics.find(m=>m.key==='criticalEffect').value,target*(pct(slot,charged)?100:1),context+' journal');
    assert(g.cast(slot,foe.id,charged),context+' legal release');
    releases++;
    assert.equal(rolls(),1,context+' one roll');
    close(g.hero.cd[slot-1],charged && g.independentSkillForms(slot) ? 0 : g.skillCooldown(slot,false),context+' normal cooldown');
    close(g.hero.chargedCd[slot-1],charged?g.skillCooldown(slot,true):0,context+' charged cooldown');
    let actual;
    const family={1:'refrain',2:'quickstep',3:'steadyBeat',4:'mending',6:'borrowedTime',7:'firmFooting',8:'finale'}[slot];
    const boon=family?g.rogueSongBoon(h,family):null;
    const other=family?g.rogueSongBoon(ally,family):null;
    if(family)assert(boon&&other,context+' recipients');
    if(slot===1||(charged&&(slot===2||slot===6))||(!charged&&slot===8)){
      actual=boon.until-start;
      close(other.until-start,target,context+' ally duration');
      // A later tuning change must not retroactively alter a released song.
      native.setCriticalLevel('rogue',level===3?1:3);
      close(g.rogueSongBoon(h,family).until-start,target,context+' frozen receipt');
    } else if(slot===2)actual=foe.slow;
    else if(slot===3&&!charged){
      actual=foe.specialCd;
      assert.equal(foe.rangedAim,null,context+' interrupted real aim fixture');
    } else if((slot===3||slot===8)&&charged){
      g.s.time=start+target-.0001;assert(g.rogueEnemySilenced(foe),context+' hush lives');
      g.s.time=start+target+.0001;assert(!g.rogueEnemySilenced(foe),context+' hush expires');
      actual=target;
    } else if(slot===4){
      actual=boon.remainingHeal/h.maxHp;
      close(other.remainingHeal/ally.maxHp,target,context+' ally heal budget');
      close(boon.incomingHealing,form.incomingHealing,context+' unrelated healing unchanged');
    } else if(slot===5&&!charged){g.tickRogueStations();actual=foe.slow;}
    else if(slot===5&&charged){
      actual=g.rogueStationProtection(h).ward;
      close(g.rogueStationProtection(ally).ward,target,context+' ally ward');
    } else if(slot===6)actual=foe.specialCd-.1;
    else if(slot===7&&!charged){
      actual=boon.outgoing;close(other.outgoing,target,context+' ally outgoing');
      close(g.rogueEnemyWeakenFraction(foe),g.rogueWeakenStacks(form.weakenFraction)/10,context+' unchanged Weaken');
    } else if(slot===7&&charged){
      actual=g.weakenState(foe).until-start;
      close(g.rogueEnemyWeakenFraction(foe),g.rogueWeakenStacks(form.weakenFraction)/10,context+' unchanged Weaken potency');
      g.s.time=start+target-.0001;assert(g.rogueEnemyWeakenFraction(foe)>0,context+' Weaken lives');
      g.s.time=start+target+.0001;assert.equal(g.rogueEnemyWeakenFraction(foe),0,context+' Weaken expires');
    }
    close(actual,target,context+' live outcome');
    assert(actual>prev,context+' strict monotonic improvement');
    prev=actual;
    assert.doesNotThrow(()=>Campaign.validate(g.snapshot()),context+' save compatibility');
    assert.equal(native.criticalLevels().hero,1);
    assert.equal(native.criticalLevels().companion,1);
    assert.equal(native.criticalLevels().world,1);
  }
}
// Automatic critical damage intensity is independent of Cadence rank scaling.
for(const rank of [1,4,8])for(const level of [0,1,2,3]){
  const {g,ally,foe,rolls}=arena(rank,level);
  let amount;
  const damage=g.damage.bind(g);
  g.damage=(e,n,...rest)=>{if(e===foe)amount=n;return damage(e,n,...rest);};
  g.rogueCharmAttempt=()=>false; // isolate the ordinary attack from conversion
  assert(g.cast(1,foe.id,false,null,true));
  const expected=(g.power()+12)*R.rogueHeroFoundation.basic.primaryMultiplier*(1+.15*(rank-1))*[1,1.08,1.20,1.40][level];
  close(amount,expected,'automatic rank '+rank+' intensity '+level);
  assert.equal(rolls(),1);
  for(const u of [g.hero,ally]){
    const cadence=g.rogueSongBoon(u,'cadence');
    if(!level)assert.equal(cadence,null);
    else {
      close(cadence.basicDamage,.04+.02*(rank-1)/7,'Cadence rank potency');
      close(cadence.until-g.s.time,2+(rank-1)/7,'Cadence rank duration');
    }
  }
}
console.log('PASS B1 critical intensity: '+releases+' manual releases, 12 automatic releases, strict L0<1<2<3, journal parity and group isolation');
