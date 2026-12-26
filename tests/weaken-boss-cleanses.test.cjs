'use strict';
// Controlled actors and clock; native release handlers, stubbed final HP contact.
const assert = require('node:assert/strict');
const R = require('../src/prototype/rules.js');
class Fixture {}
for (const n of ['combat','hero-combat','boss-combat','cindermaw-combat','dreadmaw-combat'])
  require('../src/prototype/'+n+'.js').install(Fixture,{R,D:{}});
const g = new Fixture();
const hero = {id:'hero',hp:1000,maxHp:1000,x:10,y:0};
const ally = {id:'ash',hp:500,maxHp:1000,x:5,y:0,cd:8,specialCd:12};
const excluded = {id:'excluded',hp:500,maxHp:1000,x:8,y:0,cd:8,dreadFeedUntil:110};
Object.assign(g, {hero,zone:()=>({enemies:[]}),s:{time:100,statistics:{deaths:0},challenge:{}},zoneId:'vale',peace:false,
  cinderAllies:()=>[ally],cinderCriticalAction:()=>null,worldBossEffect:(_a,v)=>v,
  attackResetProtected:()=>false,line:()=>true,activeLivingParty:()=>[],event:()=>{},hitParty:(target,amount)=>{target.hp-=amount;},
  captainOwnedSummons:()=>[ally,excluded],worldCriticalAction:()=>null});
const boss={type:'boss',family:'cindermaw',id:'cinder',hp:1000,maxHp:1000,aggro:true,damage:100,x:0,y:0};
for(const u of [boss,ally,excluded]){g.applyWeaken(u,3,4);g.applyWeaken(u,2,8);}
boss.telegraph={cinderMechanic:'protection',radius:200,duration:10,protectionCooldown:10,index:2};
g.resolveAttack(boss);
for(const u of [boss,ally]){assert.equal(g.weakenState(u).count,3);assert.equal(g.weakenState(u).until,104);}
assert.equal(g.weakenState(excluded).count,5);
assert.equal(ally.cinderGuard.owner,'cinder');
assert.equal(ally.cinderGuard.until,110);
assert.equal(boss.cinderProtectionCd,10);
boss.telegraph={cinderMechanic:'equalisation',targetId:'hero',x:10,y:0,radius:100,coefficient:1,allyRange:200,index:4};
g.resolveAttack(boss);
assert.equal(hero.hp,930);
// Equalisation transfers actual damage. Three remaining stacks reduce the
// 100 damage to 70, then independently reduce the outgoing heal to 49.
assert.equal(ally.hp,500 + (1000 - hero.hp) * 0.7, 'Weaken applies to each leg once');
const dread={roomCaptain:true,captainProfile:'supply-crown',id:'dread',hp:1000,aggro:true,damage:100,x:0,y:0};
g.applyWeaken(dread,4,10);
Object.assign(ally,{slow:5,slowStacks:3,rogueSlow:2,tauntUntil:108,fractureUntil:108,fractureFraction:.2,mageFractures:{}});
hero.class='rogue';
assert(g.applyConcussion(ally,3,true));
g.applyRogueEnemySilence(ally,10);
assert(g.rogueEnemySilenced(ally));
dread.telegraph={kind:'circle',captainSkill:true,captainProfile:'supply-crown',index:5,dreadMechanic:'feeding',duration:4,cooldown:10};
g.resolveAttack(dread);
assert.equal(g.weakenState(ally).count,0);
assert.equal(ally.slow,0);
for(const key of ['slowStacks','rogueSlow','tauntUntil','fractureUntil','fractureFraction','mageFractures'])assert.equal(ally[key],undefined);
assert.equal(ally.dreadFeedUntil,104);
assert.equal(ally.cd,.25);
assert.equal(ally.specialCd,12);
assert(!g.concussionActive(ally));
assert(!g.rogueEnemySilenced(ally));
assert(!g.applyConcussion(ally,3,true),'early cleanse preserves anti-lock grace');
g.s.time=101.5;
assert(g.applyConcussion(ally,3,true),'ordinary Concussion eligible after grace');
g.s.time=100;
assert.equal(dread.dreadFeedCd,10);
assert.equal(g.weakenState(dread).count,4);
assert.equal(g.weakenState(excluded).count,5);
assert.equal(excluded.cd,8);
console.log('PASS native Parens Patriae, Equalisation and Creep Feeding release interactions');

/* #934: Native Wither admission, damage budget, healing and Dreadmaw cleanup.
 * Controlled encounter: movement, unrelated mitigation, summon production
 * and allied song consequences are outside this regression's scope. */
const Campaign = require('../src/prototype/engine.js');
const near = (a,b,why) => assert(Math.abs(a-b)<1e-7, why+': '+a+' != '+b);
function witherArena() {
  const f = new Fixture();
  const make = (id,x,extra={}) => ({id,name:id,type:'mob',hp:1000,
    maxHp:2000,damage:100,x,y:0,aggro:true,cd:8,specialCd:12,...extra});
  const boss = make('dreadmaw',30,{roomCaptain:true,captainProfile:'supply-crown'});
  const zone = {enemies:[boss]};
  const hero = {id:'hero',class:'rogue',hp:1000,maxHp:1000,x:0,y:0,
    skills:Array(8).fill(8),cd:Array(8).fill(0),chargedCd:Array(8).fill(0)};
  Object.assign(f,{
    hero,zoneId:'crown',peace:false,effects:[],
    s:{time:100,party:[],zones:{crown:zone},statistics:{deaths:0},challenge:{},projectiles:[],hazards:[]},
    // Isolate cleanse timing from armor mitigation in this controlled encounter.
    enemyArmor:()=>0,zone:()=>zone,selectedHeroTarget:()=>null,activeLivingParty:()=>[],
    skillReady:()=>true,skillCooldown:()=>10,independentSkillForms:()=>true,
    tacticalScatterState:()=>null,partyChargeRecovery:()=>0,
    attackResetProtected:()=>false,tacticalDirectTargetable:()=>true,
    line:()=>true,tacticalRogueLeashAllows:()=>true,awaitsHeroAttack:()=>false,
    invalidChargedOpener:()=>false,interruptPatrolReturn(){},engage(){},
    ashMovementFactor:()=>1,skillBlocks:()=>false,enemyFort:()=>null,
    snapshotBossIncomingFactor:()=>1,defendedDamage:(_e,amount)=>amount,
    tacticalRogueRegroup:()=>null,tacticalCompressDamage:(_e,amount)=>amount,
    rogueSongBoon:()=>null,applyRogueSongBoon(){},recordMarchesDamage(){},
    snapshotPassiveRecordHit(){},tacticalRecordHit(){},noteEnemyUnderFire(){},
    recordDeveloperDamage(){},idOrder:(a,b)=>a.id.localeCompare(b.id),
    say(){},event(){},summonCaptainAdds(){},worldCriticalAction:()=>null,
    hitParty(u,amount){u.hp-=amount;},
  });
  for(const name of ['inMillhavenSanctuary','townBlocksOffense','triggerCaptainPhase','captainProfile','captainOwnedSummons',
    'enemyHealingActor','advanceEnemySupportHeal','advanceHybridSelfHeal'])
    f[name]=Campaign.prototype[name];
  const cast=(target,charged=true)=>assert(f.castRoguePerformance(4,target.id,charged),'native Wither cast admitted');
  // Tick EVERY actor on each shared simulation step, including the controls.
  const tick=()=>{
    f.s.time+=1;
    return new Map(zone.enemies.map(u=>{
      const hp=f.targetHp(u),landed=f.tickRogueEnemyDot(u,1);
      return [u,{landed,damage:hp-f.targetHp(u)}];
    }));
  };
  const heal=(target,kind='supportHeal')=>{
    const hp=f.targetHp(target);target[kind]={seconds:1,remaining:100};
    f[kind==='supportHeal'?'advanceEnemySupportHeal':'advanceHybridSelfHeal'](target,1);
    return f.targetHp(target)-hp;
  };
  return {f,boss,zone,make,cast,tick,heal};
}
{
  const {f,boss,zone,make,cast,tick,heal}=witherArena();
  const control=make('unrelated',60);zone.enemies.push(control);
  cast(boss);
  assert(f.rogueEnemyWithered(boss));
  near(f.rogueEnemyHealingFactor(boss),.35,'rank-eight charged anti-heal');
  near(tick().get(boss).damage,160/14,'pre-phase Wither damage');
  near(heal(boss),35,'pre-phase native support heal');
  near(heal(boss,'hybridSelfHeal'),35,'pre-phase native hybrid heal');
  assert(!f.triggerCaptainPhase(boss),'above 45 percent cannot trigger');
  boss.hp=900;
  assert(f.triggerCaptainPhase(boss),'at 45 percent activates native Ash Carapace');
  assert.equal(boss.captainReflect,8);
  assert(!f.rogueEnemyWithered(boss));
  near(f.rogueEnemyHealingFactor(boss),1,'Ash Carapace removes anti-heal');
  const after=tick();
  assert(!after.get(boss).landed);near(after.get(boss).damage,0,'Ash Carapace cancels remaining damage');
  near(heal(boss),100,'normal support healing restored');
  near(heal(boss,'hybridSelfHeal'),100,'normal hybrid healing restored');
  assert(f.rogueEnemyWithered(control),'unrelated actor not cleansed');
  near(f.rogueEnemyHealingFactor(control),.35,'control keeps anti-heal');
  near(after.get(control).damage,160/14,'control keeps damage');
  // Controlled readiness allows a subsequent cast without simulating recovery.
  cast(boss,false);
  assert(f.rogueEnemyWithered(boss));
  near(f.rogueEnemyHealingFactor(boss),.55,'Wither can be reapplied');
  assert(tick().get(boss).damage>0);
  boss.hp=800;
  assert(!f.triggerCaptainPhase(boss),'one-time phase cannot cleanse again');
  assert(f.rogueEnemyWithered(boss));
  console.log('Ash Carapace: 11.428571 damage per second -> 0; support/hybrid healing 35 -> 100; reapplication succeeds');
}
{
  const {f,boss,zone,make,cast,tick,heal}=witherArena();
  const brood=make('eligible',50,{summon:true,owner:boss.id});
  const fed=make('already-fed',60,{summon:true,owner:boss.id,dreadFeedUntil:120});
  const outsider=make('other-owner',70,{summon:true,owner:'other'});
  zone.enemies.push(brood,fed,outsider);
  cast(brood);
  for(const u of [boss,brood,fed,outsider])assert(f.rogueEnemyWithered(u),'charged cast covers original four actors');
  near(tick().get(brood).damage,160/14,'brood takes Wither damage');
  near(heal(brood),35,'brood healing suppressed');
  boss.telegraph={kind:'circle',captainSkill:true,captainProfile:'supply-crown',index:5,dreadMechanic:'feeding',duration:4,cooldown:10};
  f.resolveAttack(boss);
  assert(!f.rogueEnemyWithered(brood));
  assert(brood.dreadFeedUntil>f.s.time);
  const after=tick();
  assert(!after.get(brood).landed);near(after.get(brood).damage,0,'Creep Feeding stops Wither damage');
  near(heal(brood),100,'Creep Feeding restores healing');
  near(heal(brood,'hybridSelfHeal'),100,'Creep Feeding restores hybrid healing');
  for(const u of [boss,fed,outsider]){
    assert(f.rogueEnemyWithered(u),'excluded actor remains Withered');
    near(f.rogueEnemyHealingFactor(u),.35,'excluded actor remains suppressed');
    assert(after.get(u).damage>0,'excluded actor keeps taking damage');
  }
  cast(brood,false);
  assert(f.rogueEnemyWithered(brood));
  near(f.rogueEnemyHealingFactor(brood),.55,'fed brood may be Withered again');
  assert(tick().get(brood).damage>0);
  console.log('Creep Feeding: eligible brood damage stops; healing 35 -> 100; excluded actors remain affected; reapplication succeeds');
}
console.log('PASS native Wither application, tick, healing and one-time Dreadmaw cleanses');

/* #934: full encounter return must not preserve old Rogue conditions.
 * Actual cast, cancellation and post-return methods; controlled actors/clock. */
{
  const {f,zone,make,cast,tick,heal}=witherArena();
  const e=make('reset-probe',60,{baseHp:2000,baseDamage:100,home:{x:60,y:0}});
  const control=make('reset-control',70,{baseHp:2000,baseDamage:100});
  zone.enemies.push(e,control);
  cast(e);
  for(const u of [e,control]){
    f.applyRogueEnemySilence(u,10);
    f.applyWeaken(u,3,10);
    assert(f.rogueEnemyWithered(u));
    assert(f.rogueEnemySilenced(u));
    near(f.rogueEnemyHealingFactor(u),.35,'active Wither suppresses healing');
  }
  f.applyConcussion(e,2,true);
  f.fractureEnemy(e,.2,10);
  e.tauntUntil=110;
  f.clearEnemyUnderFire=()=>{};
  f.releasePatrolResume=()=>{};
  f.clearCinderResponses=()=>{};
  f.finishDisengage=Campaign.prototype.finishDisengage;
  assert(tick().get(e).damage>0,'Wither is damaging before reset');
  f.cancelEncounter(e);
  assert(!f.rogueEnemyWithered(e),'encounter cancellation clears Wither');
  assert(!f.rogueEnemySilenced(e),'encounter cancellation clears Hush');
  near(f.rogueEnemyHealingFactor(e),1,'cancellation restores healing factor');
  e.returning=1;
  f.clearConcussion(e);
  f.s.time+=1;
  f.rollHp(e,1,true); // Settle the recorded hit during the elapsed return second.
  f.finishDisengage(e);
  assert.equal(e.hp,2000);
  assert.equal(f.weakenState(e).count,0);
  assert(!f.concussionActive(e));
  near(f.fractureState(e).fraction,0,'fracture reset');
  assert.equal(e.tauntUntil,undefined);
  const after=tick();
  assert(!after.get(e).landed);
  near(after.get(e).damage,0,'reset enemy takes no residual Wither damage');
  assert(f.rogueEnemyWithered(control));
  assert(f.rogueEnemySilenced(control));
  assert.equal(f.weakenState(control).count,3);
  near(f.rogueEnemyHealingFactor(control),.35,'unrelated enemy retains anti-heal');
  assert(after.get(control).damage>0);
  // Model a new engagement and wound before calling actual heal handlers.
  e.aggro=true;
  e.hp=1500;
  near(heal(e),100,'ordinary healing restored');
  near(heal(e,'hybridSelfHeal'),100,'hybrid healing restored');
  cast(e,false);
  assert(f.rogueEnemyWithered(e),'new encounter allows a fresh cast');
  near(f.rogueEnemyHealingFactor(e),.55,'new Wither has no old stacks');
  assert(tick().get(e).damage>0);
  console.log('PASS encounter reset clears Wither and Silence without immunity or affecting unrelated actors');
}
{
  const {f,boss,zone,make,cast}=witherArena();
  const e=make('save-probe',60,{baseHp:2000,baseDamage:100,home:{x:60,y:0}});
  zone.enemies.push(e);boss.home={x:30,y:0};zone.props=[];zone.npcs=[];
  Object.assign(f.s,{zone:'crown',version:5,mode:'normal',phase:'adventure',hero:f.hero,rogueCharmFailures:5});
  f.hero.cd[0]=2.375;f.hero.chargedCd[0]=7.125;
  f.squadDefaultDoctrine=()=>null;f.sentinelValidBoard=()=>false;
  cast(e);f.applyWeaken(f.hero,3,10);f.applyWeaken(e,2,10);
  f.applyRogueEnemySilence(e,10);f.fractureEnemy(e,.2,10);e.tauntUntil=110;
  f.s.projectiles.push({id:'probe',damage:100,weakenAtRelease:.7});
  f.s.hazards.push({id:'probe'});
  require('../src/prototype/save.js').install(Fixture,{R,D:{},classes:R.balance.classes});
  const snap=JSON.parse(JSON.stringify(f.snapshot()));
  const se=snap.zones.crown.enemies.find(u=>u.id===e.id);
  assert.equal(snap.version,5);
  assert.equal(snap.rogueCharmFailures,5);
  near(snap.hero.cd[0],2.375,'tap timer');
  near(snap.hero.chargedCd[0],7.125,'charge timer');
  assert.equal(snap.projectiles.length,0);assert.equal(snap.hazards.length,0);
  assert.equal(f.weakenState(snap.hero).count,0);assert.equal(f.weakenState(se).count,0);
  assert(!f.rogueEnemyWithered(se));assert(!f.rogueEnemySilenced(se));
  assert.equal(se.tauntUntil,undefined);assert.equal(se.mageFractures,undefined);
  assert.equal(f.weakenState(f.hero).count,3);assert.equal(f.weakenState(e).count,2);
  assert(f.rogueEnemyWithered(e));assert(f.rogueEnemySilenced(e));
  near(f.rogueEnemyHealingFactor(e),.35,'saving does not cleanse live enemy');
  console.log('PASS v5 snapshot retains pity and timers, excludes transient combat and preserves live effects');
}
