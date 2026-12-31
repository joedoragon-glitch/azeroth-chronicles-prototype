'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const near = (a,b) => assert(Math.abs(a-b)<1e-6, a+' != '+b);
function scene(cls = 'paladin') {
  const g = new C('normal', cls, () => 0.95);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  Object.assign(g.hero, {x:500,y:1200,order:null});
  g.zone().enemies = [];
  g.s.party = [];
  return g;
}
// Sanctuary Oath shares one critical across the party, retaining each recipient's base heal.
{
  const levels=require('../src/prototype/critical-levels.js');
  const g=scene(), h=g.hero, ally=g.unit('soldier',510,1200);
  g.s.party=[ally];
  h.skills[7]=8;
  h.hp=h.maxHp*0.1;
  ally.hp=ally.maxHp*0.1;
  g._criticalPartyNative={enhance:levels.enhanceExisting};
  const critical={critical:true,effect:levels.createTuning().effectFor('hero/paladin/8-tap','hero')};
  g.castHeroUltimate(null,1,7,1,false,null,critical);
  near(h.oathHeals[0].remaining/h.maxHp,0.319);
  near(ally.oathHeals[0].remaining/ally.maxHp,0.2175);
  g.applyWither(ally,4,0.5);
  g.advanceOathHeals(h,3);
  g.advanceOathHeals(ally,3);
  near(h.hp/h.maxHp,0.419);
  near(ally.hp/ally.maxHp,0.20875);
}
function mob(g) {
  const e = g.makeEnemy({species:'goblin',name:'Patient',level:1,hp:100,damage:0,gold:0,xp:0},{x:570,y:1200});
  g.zone().enemies.push(e);
  return e;
}
{
  const g=scene(), h=g.hero;
  for(const fps of [30,60,120]){
    g.restoreFullHp(h);
    assert(g.hitParty(h,10000,0,null,true));
    assert.equal(h.hp,h.maxHp);
    assert.equal(g.targetHp(h),0);
    for(let i=0;i<fps;i++)g.rollHp(h,1/fps);
    near(h.hp,h.maxHp*0.8);
    assert(!g.combatTargets().includes(h));
    assert(g.combatTargets(true).includes(h));
    assert(g.companionHealEligible(h));
    near(h.hpDebt, h.maxHp * 0.3);
    g.healHp(h,h.maxHp * 0.3);
    assert.equal(h.hpTarget,0);
    g.healHp(h,30);
    assert(g.combatTargets().includes(h));
    near(g.targetHp(h),30);
    g.rollHp(h,5);
    near(h.hp,30);
  }
  g.restoreFullHp(h);
  assert(g.beginPartyCharge(h,8));
  g.hitParty(h,10,0,null,true);
  assert(g.partyChargeState(h).interrupted);
  g.clearPartyCharges();
  g.advancePartyChargeClock(1);
  assert(g.beginPartyCharge(h,8));
  g.rollHp(h,0.5);
  assert(!g.partyChargeState(h).interrupted);
}
{
  const g=scene(), e=mob(g), kills=g.s.statistics.kills;
  assert(g.lockTappedEnemy(e));
  assert(g.damage(e,2000));
  assert(!g.tacticalDirectTargetable(e));
  assert(!g.selectedHeroTarget());
  assert(!g.damage(e,5,'hero',{area:true}));
  assert.equal(e.hp,100);
  g.rollHp(e,4.99,true);
  assert.equal(g.s.statistics.kills,kills);
  g.rollHp(e,0.01,true);
  assert.equal(g.s.statistics.kills,kills+1);
  g.rollHp(e,1,true);
  assert.equal(g.s.statistics.kills,kills+1);
}
// Recall basics must not spend a cooldown on a mortal pursuer. Cover
// both troop roles, both pet ranges and the separate Concussion path.
for (const role of ['soldier','archer','thorn','crypt']) {
  const g=scene(), dying=mob(g), live=mob(g);
  const u=['thorn','crypt'].includes(role)
    ? g.unit('pet',520,1200,role) : g.unit(role,520,1200);
  g.s.party=[u];
  u.cd=0;
  dying.x=545;
  dying.aggro=true;
  assert(g.damage(dying,2000));
  assert.equal(g.targetHp(dying),0);
  assert(dying.hp>0);
  assert(g.recallParty());
  g.updateParty(0.05);
  assert.equal(u.cd,0,role+' waits when only a mortal pursuer is attacking');
  assert.equal(g.s.projectiles.length,0);
  live.aggro=true;
  g.updateParty(0.05);
  g.updateProjectiles(0.1);
  assert(g.targetHp(live)<live.maxHp,role+' counters the second pursuer');
  assert(u.cd>0);
  g.healHp(dying,80);
  near(g.targetHp(dying),50);
  u.cd=0;
  g.updateParty(0.05);
  g.updateProjectiles(0.1);
  assert(g.targetHp(dying)<50,role+' can counter a rescued pursuer');
}
{
  const g=scene(), dying=mob(g), live=mob(g), pet=g.unit('pet',520,1200,'thorn');
  g.s.party=[pet];
  dying.x=545;
  dying.aggro=live.aggro=true;
  assert(g.damage(dying,2000));
  assert(g.recallParty());
  assert(g.applyConcussion(pet,1));
  pet.cd=0;
  pet.controlRolls={cd:{critical:true,chance:0.1}};
  g.updateParty(0.05);
  assert(g.targetHp(live)<live.maxHp,'critical Recall counter during Concussion');
}
{
  const g=scene(), h=g.hero, ally=g.unit('soldier',510,1200);
  g.s.party=[ally];
  h.skills[7]=8;
  h.hp=h.maxHp*0.1;
  ally.hp=ally.maxHp*0.1;
  assert(g.cast(8,null,false));
  near(h.hp/h.maxHp,0.1);
  assert(g.activeWard(h));
  ally.x+=600;
  g.advanceOathHeals(h,1.5);
  g.advanceOathHeals(ally,1.5);
  near(h.hp/h.maxHp,0.21);
  near(ally.hp/ally.maxHp,0.175);
  g.advanceOathHeals(ally,1.5);
  near(ally.hp/ally.maxHp,0.25);
  assert(g.cast(8,null,true));
  g.advanceOathHeals(h,1.5);
  near(h.hp/h.maxHp,0.32+0.305*0.3);
  g.advanceOathHeals(h,3.5);
  near(h.hp/h.maxHp,0.625);
}
{
  const g=new C('normal','mage',()=>0.95), h=g.hero;
  const old=g.snapshot();
  assert.equal(C.restore(old).hero.hp,h.hp);
  g.hitParty(h,1e5,0,null,true);
  g.rollHp(h,1);
  const resumed=C.restore(JSON.parse(JSON.stringify(g.snapshot())));
  near(resumed.hero.hp,h.hp);
  near(resumed.hero.hpDebt,h.maxHp * 0.3);
  assert.equal(resumed.hero.hpTarget,0);
  const bad=g.snapshot();
  bad.hero.hpTarget=-1;
  assert.throws(()=>C.validate(bad));
  assert(resumed.enter('vale',{x:500,y:1200}));
  assert.equal(resumed.hero.hpTarget,0);
  const deaths=resumed.s.statistics.deaths;
  resumed.zone().enemies=[];
  resumed.s.party=[];
  for(let i=0;i<39;i++)resumed.tick(0.1);
  assert.equal(resumed.s.statistics.deaths,deaths);
  resumed.tick(0.1);
  assert.equal(resumed.s.statistics.deaths,deaths+1);
}
{
  C.enableRoguePlaytest();
  const g=scene('rogue'), h=g.hero;
  g.hitParty(h,1e6,0,null,true);
  g.rollHp(h,4.99);
  assert(!h.rogueEndureUsed);
  g.rollHp(h,0.01);
  assert(h.rogueEndureUsed && h.hp>0);
}
// Concussion outside Recall. Keep skills cooling down to isolate basic attacks.
for (const role of ['soldier','archer','thorn','crypt','charmed melee','charmed ranged']) {
  const g=scene('rogue');
  let u;
  if (role.startsWith('charmed')) {
    const goblin=mob(g);
    goblin.ranged=role==='charmed ranged';
    goblin.aggro=true;
    g.s.rogueCharmRng=12345;
    assert(g.cast(1,goblin.id,false,null,true));
    u=g.s.party.at(-1);
    assert(g.isCharmedCompanion(u));
    assert.equal(u.type,goblin.ranged?'archer':'soldier');
    g.zone().enemies=[];
  } else {
    u=['thorn','crypt'].includes(role) ? g.unit('pet',520,1200,role) : g.unit(role,520,1200);
  }
  g.s.party=[u];
  Object.assign(u,{x:520,y:1200,cd:0,skillGlobalCd:20,skill1Cd:20,skill2Cd:20,skill3Cd:20,skillNightCd:20});
  const dying=mob(g);
  dying.x=545;
  dying.aggro=true;
  assert(g.damage(dying,2000));
  assert(g.applyConcussion(u,1));
  u.controlRolls={cd:{critical:true,chance:0.1}};
  g.updateParty(0.05);
  assert.equal(u.cd,0,role+' waits without spending its attack');
  assert.equal(g.s.projectiles.length,0);
  const live=mob(g);
  live.aggro=true;
  g.updateParty(0.05);
  for (let i=0;i<10;i++) g.updateProjectiles(0.02);
  assert(g.concussionActive(u));
  assert(u.cd>0 && g.targetHp(live)<live.maxHp,role+' releases a critical basic against the viable enemy');
}

{
  const g=scene(), h=g.hero;
  h.skills[7]=8;
  h.hp=h.maxHp*0.1;
  assert(g.cast(8,null,true));
  near(g.skillFormWait(8,false),0);
  near(g.skillFormWait(8,true),20);
  g.advanceOathHeals(h,2.5);
  near(h.hp/h.maxHp,0.2525);
  g.advanceOathHeals(h,2.5);
  near(h.hp/h.maxHp,0.405);
  assert(g.cast(8,null,false));
  near(g.skillFormWait(8,false),14);
  near(g.skillFormWait(8,true),20);
}
{
  const g=new C('normal','paladin',()=>0.95), h=g.hero;
  completeFieldOpening(g);
  Object.assign(h,{x:500,y:1200,hp:h.maxHp*0.1});
  g.s.mercyTime=0;
  h.skills[7]=8;
  assert(g.cast(8,null,true));
  assert(g.cast(8,null,false));
  g.advanceOathHeals(h,1);
  const restored=C.restore(JSON.parse(JSON.stringify(g.snapshot())));
  assert.deepEqual(restored.hero.oathHeals,h.oathHeals);
  restored.advanceOathHeals(restored.hero,4);
  near(restored.hero.hp/restored.hero.maxHp,0.625);
}
{
  const g=scene(), ally=g.unit('soldier',510,1200);
  g.s.party=[ally];
  g.hero.skills[7]=8;
  ally.hp=ally.maxHp*0.1;
  assert(g.cast(8,null,true));
  assert(g.cast(8,null,false));
  ally.x+=600;
  g.advanceOathHeals(ally,3);
  near(ally.hp/ally.maxHp,0.1+0.15+0.225*0.6);
  g.advanceOathHeals(ally,2);
  near(ally.hp/ally.maxHp,0.475);
}
// The phone HUD has no Heal button. Triage must see the injury before
// the displayed bar falls, including on a run that skipped the tutorial.
{
  const g = scene(), h = g.hero;
  g.skipTutorial();
  g.s.party = [g.unit('archer', h.x + 20, h.y)];
  assert(g.hitParty(h, 10000, 0, null, true));
  assert.equal(h.hp, h.maxHp);
  assert.equal(g.targetHp(h), 0);
  g.autoRangerSupport();
  assert(g.hasSupportEffect(h, 'health'));
  assert(!g.queuedRangerHeal());
  const saved = C.restore(JSON.parse(JSON.stringify(g.snapshot())));
  assert(saved.tutorialSkipped());
  assert.equal(saved.barracksBuildCost(), 20);
  const deaths = saved.s.statistics.deaths;
  for (let i = 0; i < 55; i++) saved.tick(0.1);
  assert.equal(saved.s.statistics.deaths, deaths);
  assert(saved.targetHp(saved.hero) > 0);
}
// Actual HP controls death. A lethal destination remains eligible for new care.
{
  const g = scene('ranger'), h = g.hero;
  const a = g.unit('archer', h.x + 5, h.y), s = g.unit('soldier', h.x + 10, h.y);
  g.s.party = [a, s];
  for (const u of [h, s]) {
    assert(g.hitParty(u, u.hp + 2, 0, null, true));
    g.hitParty(u, 10000, 0, null, true);
    near(u.hpDebt, 2);
    g.healHp(u, 1);
    near(u.hpDebt, 1);
    g.healHp(u, 1);
    assert.equal(g.targetHp(u), 0);
    assert(g.partyHealTargets().includes(u));
    assert(g.castCompanionHeal(a, u));
    near(g.companionHealCooldown(a), 7);
    assert(!g.companionHealEligible(u, true));
    g.rollHp(u, 1 / 60);
    g.updateRangerSupport(1 / 60);
    assert(g.targetHp(u) > 0 && g.combatTargets().includes(u));
    a[g.companionHealClock(a)] = 0;
  }
  s.hp = 0;
  s.supportEffects = [];
  assert(!g.castCompanionHeal(a, s));
  assert(!g.partyHealTargets().includes(s));
}
{
  const g = scene('ranger'), h = g.hero;
  const soldier = (dx) => g.unit('soldier', h.x + dx, h.y);
  const donor = soldier(5), ally = soldier(10), far = soldier(800), dead = soldier(15);
  g.s.party = [donor, ally, far, dead];
  dead.hp = 0;
  donor.hp /= 2;
  donor.supportEffects = [{ type: 'health', remaining: 20, seconds: 5, rangerTicks: 2, tickAmount: 1 }];
  g.startLastLesson(1);
  const field = g.activeLastLesson();
  for (const u of [h, ally, far]) u.hpTarget = 0;
  assert.equal(g.activeLastLesson(), field);
  g.updateRangerSupport(0.1);
  for (const u of [h, ally]) near(g.targetHp(u), 0.4 * field.echo / 100);
  assert.equal(g.targetHp(far), 0);
  assert.equal(dead.hp, 0);
  assert.equal(g.activeLastLesson(), field);
  h.hpTarget = 0;
  g.s.time = field.until + 1;
  g.updateRangerSupport(0.1);
  assert.equal(g.targetHp(h), 0);
  assert(!g._lastLesson);
}
// A lethal destination is a targeting constraint, not the end of the actor's turn.
{
  const g=scene('ranger'), h=g.hero, pin=mob(g), bound=mob(g);
  bound.x=610;
  g.pinShadow(pin,2);
  g.bindSilverThread({target:bound.id, damage:20, thread:{rank:1,excluded:[],length:110}},bound,bound);
  g.startVault(pin,1);
  const x=h.x, vault=g._vault, thread=g._threads.get(bound), root=g._shadowPins.get(pin);
  g.hitParty(h,1e5,0,null,true);
  g.tick(1/60);
  assert(h.hp>0 && h.hpTarget===0 && h.x<x);
  assert.equal(g._vault,vault);
  assert.equal(g._threads.get(bound),thread);
  assert.equal(g._shadowPins.get(pin),root);
  g.healHp(h,20);
  assert(g.shadowPinned(pin) && g._threads.has(bound));
  for(let i=0;i<24;i++)g.tick(1/60);
  assert(!g._vault && !g._threads?.has(bound),'landing still snaps the thread');
  assert(g.targetHp(bound)<bound.maxHp);
  assert(g.shadowPinned(pin));
  g.s.time=root.until+0.1;
  g.settleShadowPins();
  assert(!g.shadowPinned(pin));
}
{
  const g=scene('ranger'), h=g.hero;
  h.rangerLevels[g.skillLesson(3,false)]=1;
  g.hitParty(h,h.hp,0,null,true);
  assert(g.cast(3,null,false,null,true));
  g.updateRangerSupport(0.05);
  assert(g.targetHp(h)>0 && h.cd[2]>0);
}
for(const [cls,slot] of [['mage',8],['paladin',3],['rogue',5]]) {
  const g=scene(cls), h=g.hero, e=mob(g);
  h.skills.fill(1);
  const live=()=>cls==='mage'?g.activeWaterball():cls==='paladin'?h.shieldStance:g.rogueMusicFields().length;
  assert(g.cast(slot,e.id,false),cls);
  assert(live());
  g.hitParty(h,1e5,0,null,true);
  const x=h.x;
  g.tick(0.05,{x:-1,y:0});
  assert(h.hp>0 && h.hpTarget===0 && h.x<x && live(),cls+' movement and ongoing skill');
  g.rollSkillBlock=()=>.99;
  assert(g.cast(2,e.id,false),cls+' cast while dying');
  g.healHp(h,10);
  assert(live());
}
{
  const g=scene('ranger'), e=mob(g), leader=mob(g);
  leader.form='ringleader';
  const power=g.enemyLeaderAuraBonuses(e).powerPercent;
  assert(power>0);
  g.applyArmorBreak(e,g.armorbreakerSpec(1));
  const mark=g.activeArmorBreak(e);
  g.withEnemyLeaderAuraFrame(()=>{
    e.hpTarget=leader.hpTarget=0;
    g.expireArmorBreaks();
    assert(mark && g.activeArmorBreak(e)===mark);
    near(g.enemyLeaderAuraBonuses(e).powerPercent,power);
    g.grantCragWard(leader,'liquidation',2,3);
    assert(g.cragWardHP(leader)>0);
    g.healHp(e,10);
    assert.equal(g.activeArmorBreak(e),mark);
    leader.hp=0;
    near(g.enemyLeaderAuraBonuses(e).powerPercent,0);
    e.hp=0;
    assert(!g.activeArmorBreak(e));
  });
}
for(const role of ['soldier','archer','pet']) {
  const g=scene(), u=g.unit(role,520,1200,...(role==='pet'?['mire']:[])), e=mob(g);
  g.s.party=[u];
  e.aggro=true;
  g.hitParty(u,1e5,0,null,true);
  g.applyWard(u,'test',.2,g.s.time+4);
  g.applyWither(u,2,.5);
  assert(u.hp>0 && u.hpTarget===0 && g.activeWard(u) && g.witherHealingFactor(u)<1);
  u.skill1Cd=u.skillGlobalCd=0;
  assert(g.companionUseFirstSkill(u,e),role);
  assert(u.skill1Cd>0);
  g.rollHp(u,6);
  assert(!u.hp && !g.activeWard(u) && !g.activeLivingParty().includes(u));
}
for(const cls of ['paladin','mage','ranger','rogue']){
  const g=scene(cls), h=g.hero, e=mob(g);
  e.x=h.x+35;
  e.aggro=true;
  g.rollSkillBlock=()=>.99;
  if(cls==='ranger'){
    h.weapon=h.armorTier=4;
    h.rangerGearTraining={heart:4,pierce:4,rain:4};
    g.random=()=>.1;
  }
  g.hitParty(h,1e5,0,null,true);
  assert.equal(h.hpTarget,0);
  assert(g.cast(1,e.id,false,null,true),cls+' basic during fatal drain');
  if(cls==='ranger'){
    assert(g.s.projectiles.some(p=>p.heartBonus>0));
    assert(g.s.projectiles.some(p=>p.pierceFlight));
    assert(g.rangerGearRain(true));
  }
}
console.log('PASS rolling HP, target selection, timing, interruption, delayed rewards, healing and v4 continuity');

// Opt in to the slower paired cast matrix. Keep the default focused run fast.
if (process.env.ROLLING_CAST_MATRIX === '1') {
  C.enableRoguePlaytest();
  for (const cls of ['paladin','mage','rogue','ranger']) {
    for (let slot=1;slot<=8;slot++) for (const charged of [false,true]) {
      const gearOnly=cls==='ranger' && (slot===5 || (slot===7 && !charged));
      for (const red of [false,true]) {
        const g=scene(cls), h=g.hero;
        h.hp=50;
        h.skills.fill(1);
        if (cls==='ranger') for (const id of Object.keys(C.rules.rangerTraining.byId)) h.rangerLevels[id]=1;
        const ally=g.unit('soldier',525,1200);
        ally.hp=25;
        g.s.party=[ally];
        const e=g.makeEnemy({species:'goblin',name:'Test',level:1,hp:5000,damage:1,gold:0,xp:0},{x:560,y:1200});
        g.zone().enemies=[e];
        Object.assign(e,{aggro:true,introHeroProvoked:true,cd:5,specialCd:5});
        if (cls==='mage' && slot===3) e.telegraph={timer:3,total:3,kind:'formation'};
        if (red) g.hitParty(h,1e5,0,null,true);
        assert(h.hp>0 && (g.targetHp(h)===0)===red);
        const accepted=cls==='ranger' && slot===2 && charged
          ? g.autoArrowVolley(e)
          : g.cast(slot,e.id,charged,null,cls==='ranger' && slot===3 && !charged);
        assert.equal(!!accepted,!gearOnly,JSON.stringify({cls,slot,charged,red}));
      }
    }
    console.log('PASS paired rolling HP cast eligibility',cls);
  }
}
