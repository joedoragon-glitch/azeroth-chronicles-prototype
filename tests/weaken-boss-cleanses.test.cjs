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
Object.assign(g, {hero,s:{time:100,statistics:{deaths:0},challenge:{}},zoneId:'vale',peace:false,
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
assert.equal(ally.hp,570);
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
