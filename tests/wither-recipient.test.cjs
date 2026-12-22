'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
function scene() {
  const g = new Campaign('normal', 'paladin', () => 0.95);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  g.s.party = [];
  g.zone().enemies = [];
  Object.assign(g.hero, { x:500, y:1200, hp:500, maxHp:1000, order:null });
  return g;
}
function enemy(g, family, species = 'ashbeast') {
  const pos = { x:550, y:1200 };
  const e = family ? g.bossEnemy(g.boss(family), 'normal', pos) :
    g.makeEnemy({species, name:'Test', level:1, hp:1000, damage:100, xp:0, gold:0}, pos);
  Object.assign(e, { hp:200, maxHp:1000, aggro:true });
  g.zone().enemies.push(e);
  return e;
}
const near = (a,b) => assert(Math.abs(a-b)<1e-7, a+' vs '+b);

// Direct application tests the receiver contract without adding an enemy move.
{
  const g=scene(), h=g.hero, ally=g.unit('archer',520,1200), pet=g.unit('pet',530,1200,'thorn');
  g.s.party=[ally,pet];
  assert(g.applyWither(h,2,0.3));
  assert(g.applyWither(ally,3,0.5));
  assert(g.applyWither(pet,2,1));
  for (const u of [h,ally,pet]) {
    u.hpTarget=0;
    u.supportEffects=[{type:'health',remaining:40,seconds:1}];
  }
  g.updateRangerSupport(1);
  near(g.targetHp(h),28);
  near(g.targetHp(ally),20);
  near(g.targetHp(pet),0);
  g.startOathHeal(h,40,2);
  g.advanceOathHeals(h,1);
  near(g.targetHp(h),42);
  g.s.time+=2;
  g.advanceOathHeals(h,1);
  near(g.targetHp(h),62);
  near(g.healHp(pet,10),10);
  near(g.healHp(ally,10),5);
  g.clearWither(ally);
  near(g.healHp(ally,10),10);
  g.applyWither(h,10,0.5);
  g.enter('supply-march');
  assert.equal(g.witherHealingFactor(h),1);
}
for (const suppression of [0,0.5,1]) {
  const g=scene();
  g.enter('supply-march');
  const direjaw = g.zone().enemies.find(e => e.captainProfile === 'supply-march');
  const max = direjaw.maxHp;
  direjaw.hp = max*0.55;
  direjaw.hpTarget = max*0.3;
  direjaw.specialCd=3;
  if (suppression) g.applyWither(direjaw,10,suppression);
  assert(g.triggerCaptainPhase(direjaw));
  near(g.targetHp(direjaw),max*(0.3+0.5*(1-suppression)));
  near(direjaw.captainPhaseMove,1.2);
  near(direjaw.specialCd,0);
  near(g.witherHealingFactor(direjaw),1-suppression);
  assert.equal(direjaw.maxHp,max);
  assert(!g.triggerCaptainPhase(direjaw));
}
{
  const g=scene(), boss=enemy(g,'cindermaw'), ally=enemy(g);
  g.applyWither(boss,5,0.5);
  g.applyWither(ally,5,0.25);
  g.snapshotPassiveRegen(1);
  near(boss.hp,205);
  near(ally.hp,206);
  const before=g.targetHp(g.hero);
  boss.telegraph={cinderMechanic:'equalisation',targetId:'hero',x:500,y:1200,
    radius:100,coefficient:1,allyRange:200,index:4};
  g.resolveAttack(boss);
  const loss=before-g.targetHp(g.hero);
  assert(loss>0);
  near(ally.hp-206,loss*0.75);
  near(g.effects.find(x=>x.cinderEqualisation).amount,loss*0.75);
}
{
  const g=scene(), mire=enemy(g,'mire'), mine=enemy(g,'mine');
  g.applyWither(mire,5,0.5);
  g.s.hazards=[{family:'mire',index:2,kind:'circle',sourceId:mire.id,
    x:mire.x,y:mire.y,radius:100,life:2}];
  g.rechargeOwnMud(1);
  near(mire.hp-200,500*Campaign.rules.marchesPassives.groundwaterRecharge.normal);
  g.applyWither(mine,5,1);
  g.snapshotPassiveCoreRelock(mine);
  near(mine.hp,200);
  assert(mine.passiveRepairReadyAt>g.s.time);
  assert(!g.effects.some(x=>x.type==='heal' && x.target===mine.id));
}
for (const species of ['wraith','ashbeast']) {
  const g=scene(), source=enemy(g,null,species);
  if (species==='ashbeast') source.projectileStyle='cinder';
  g.applyWither(source,5,0.4);
  g.applyWither(g.hero,5,1);
  assert(g.hitParty(g.hero,100,0.05,source.id,true));
  near(g.targetHp(g.hero),400);
  near(source.hp,209);
  near(g.effects.find(x=>x.type==='lifeSiphon'||x.type==='ashFeeding').amount,9);
}
console.log('PASS recipient Wither on allied healing, regeneration, repair, transfer and siphons');
