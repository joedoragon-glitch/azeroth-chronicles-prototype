'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const near = (a,b) => assert(Math.abs(a-b)<1e-7, a+' != '+b);
function scene() {
  const g = new Campaign('normal','paladin',()=>0.95);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  Object.assign(g.hero,{x:500,y:1200,order:null});
  g.zone().enemies = [];
  g.s.party = [];
  return g;
}
function mob(g,species,x) {
  const e = g.makeEnemy({species,name:species,hp:1000,level:1,damage:10,xp:0,gold:0},{x,y:1200});
  Object.assign(e,{ranged:true,aggro:true,supportHealCd:0});
  g.zone().enemies.push(e);
  return e;
}
{
  const g=scene(), h=g.hero;
  g.applySlow(h,2);
  g.applyDizzy(h,2);
  near(h.slow,2);
  near(h.dizzy,2.25);
  h.skills[1]=1;
  h.cd[0]=1;
  h.chargedCd[0]=2;
  h.controlRolls={tap0:{critical:true,chance:1},tap1:{critical:true,chance:1}};
  h.dizzyDebt={tap0:1};
  assert(g.applyConcussion(h,0.15));
  g.tick(0.1);
  near(h.cd[0],1);
  near(h.chargedCd[0],2);
  assert(!g.skillReady(1,false),'a critical cannot skip a frozen timer');
  assert(g.skillReady(2,false),'ready critical stays available');
  g.tick(0.1);
  near(h.chargedCd[0],2-0.05*0.65);
  near(h.dizzy,2.05);
}
{
  const g=scene(), u=g.unit('soldier',510,1200), e=mob(g,'wolf',605);
  g.s.party=[u];
  u.cd=e.cd=0.04;
  e.summonCd=1;
  u.controlRolls={cd:{critical:true,chance:1}};
  e.controlRolls={cd:{critical:true,chance:1}};
  assert(g.applyConcussion(u,1));
  assert(g.applyConcussion(e,1,true));
  g.tick(0.1);
  near(e.cd,0.04);
  near(u.cd,0.04);
  near(e.summonCd,1);
  assert(!e.dizzyDebt && !u.dizzyDebt,'frozen time is never Dizzy debt');
}
{
  const g=scene(), h=g.hero, u=g.unit('soldier',510,1200);
  g.s.party=[u];
  h.skills[7]=8;
  h.hp=u.hp=1;
  g.applyWeaken(h,3,0.05);
  g.castHeroUltimate(null,1,7,1,false,null,null);
  near(u.oathHeals[0].remaining,u.maxHp*0.15*0.7);
  g.applyConcussion(u,2);
  g.applyWither(u,1,0.5);
  g.tick(0.1);
  near(u.hp,1+u.maxHp*0.15*0.7/30*0.5);
  g.clearWither(u);
  g.advanceOathHeals(u,2.9);
  near(u.hp,1+u.maxHp*0.15*0.7*29.5/30);
}
{
  const g=scene(), caster=mob(g,'ogre',600), patient=mob(g,'wolf',620);
  patient.captain=true;
  patient.hp=400;
  g.line=()=>true;
  g.applyWeaken(caster,3,1);
  assert(g.enemySupportHeal(caster));
  near(patient.supportHeal.remaining,210);
  g.applyWither(patient,10,0.5);
  g.advanceEnemySupportHeal(patient,patient.supportHeal.seconds);
  near(patient.hp,505);
}
{
  const g=scene();
  g.s.normal.crypt=g.s.true.crypt=true;
  const pet=g.unit('pet',505,1200,'crypt');
  g.s.party=[pet];
  g.line=()=>true;
  const impact=()=>g.petSkillContact(pet,{id:'witness',x:550,y:1200},1);
  g.hero.hp=1;
  assert(impact());
  const restored=g.hero.hp-1;
  assert(restored>0);
  g.hero.hp=1;
  g.applyWeaken(pet,3,5);
  g.applyWither(g.hero,5,0.5);
  assert(impact());
  near(g.hero.hp-1,restored*0.7*0.5);
}
console.log('PASS separate durations, frozen timers, ready criticals and healing across Weaken and Wither');
