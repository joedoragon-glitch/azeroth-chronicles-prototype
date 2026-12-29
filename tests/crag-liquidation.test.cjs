'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const World = require('../src/prototype/critical-world-native');
const Crit = require('../src/prototype/critical-executions');
const Levels = require('../src/prototype/critical-levels');
const Art = require('../src/prototype/hero-presentation');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const near = (x,y) => assert(Math.abs(x-y)<1e-6, x+' vs '+y);
function scene() {
  const g = new C('normal','ranger',()=>.99);
  completeFieldOpening(g);
  g.enter('supply-highlands');
  g.s.time = 30;
  g.s.mercyTime = 0;
  g.s.party = [];
  const z = g.zone(), e = z.enemies.find(u=>u.roomCaptain);
  Object.assign(g.hero,{x:e.x-70,y:e.y,hp:10000,maxHp:10000,immune:0});
  g.engage(e,true,false);
  return {g,z,e,guards:z.enemies.filter(u=>u.roomGuard && u!==e)};
}
function cast(g,e,index) {
  g.random = ()=>[.01,.55,.99][index];
  assert(g.startCaptainAttack(e,g.hero));
  const a=e.telegraph;
  assert.equal(a.index,index);
  if(index===1) Object.assign(g.hero,{x:a.arenaPatches[0].x,y:a.arenaPatches[0].y});
  g.random = ()=>.99;
  g.resolveAttack(e);
  for(let i=0;i<50 && e.motion;i++) g.advanceMotion(e,.05);
  return a;
}
for(const level of [0,1,2,3]){
  const {g,e} = scene(), h=g.hero;
  const session=World.createSession(Crit,Levels,{enabled:true,stream:{next:()=>level?0:.99}});
  session.setCriticalLevel('world',level||1);
  g._criticalWorldNative=session;
  const extra = [0,.2,.5,1][level], boon = [0,.3,.75,1.4][level];
  const a=cast(g,e,0);
  near(g.weakenState(h).fraction,.1);
  near(g.weakenState(h).until-g.s.time,4+extra);
  near(g._cragHaste.get(e)-g.s.time,3+boon);
  near(g.mountedMovementFactor(e),1.25);
  const b=cast(g,e,1);
  near(g.witherHealingFactor(h),.7);
  near(g.witherEffects(h)[0].until-g.s.time,5+extra);
  near(g.cragWardHP(e),e.maxHp*.03);
  near(g._cragWards.get(e)[0].until-g.s.time,6+boon);
  const old={x:h.x,y:h.y};
  const c=cast(g,e,2);
  near(h.dizzy,3+extra);
  assert(Math.hypot(h.x-old.x,h.y-old.y)>0);
  assert(!g.blocked(h.x,h.y));
  for(const attack of [a,b,c]) assert.equal(!!attack.criticalExecution?.critical,!!level);
  g.s.time+=8;
  near(g.cragWardHP(e),0);
  near(g.witherHealingFactor(h),1);
  near(g.mountedMovementFactor(e),1);
}
console.log('PASS all three native attacks, noncritical and World levels 1–3');
{
  const {g,e,guards}=scene();
  assert.equal(e.maxHp,1650);
  assert.equal(g.enemyArmor(e),37);
  assert.equal(guards.length,6);
  e.hp=908;
  assert(!g.triggerCaptainPhase(e));
  e.hp=907;
  assert(g.triggerCaptainPhase(e));
  near(g.cragWardHP(e),247.5);
  assert(guards.every(u=>u.aggro && g._cragHaste.get(u)===36));
  const drawn=[];
  const ctx=new Proxy({ellipse:(...args)=>drawn.push(args)}, {get:(obj,k)=>obj[k]??(()=>{})});
  Art.statuses(ctx,u=>u,g,1500,1500);
  assert(drawn.length>=6);
  const hp=g.targetHp(e);
  g.damage(e,100,'hero');
  assert(g.cragWardHP(e)<247.5 && g.cragWardHP(e)>0);
  near(g.targetHp(e),hp);
  const remaining=g.cragWardHP(e);
  g.s.time+=5;
  g.grantCragWard(e,'margin',6,6);
  near(g.cragWardHP(e),remaining+247.5);
  g.s.time+=5;
  near(g.cragWardHP(e),247.5);
  assert(guards.every(u=>g.mountedMovementFactor(u)===C.rules.balance.mountedMovementMultiplier));
  g.s.time++;
  near(g.cragWardHP(e),0);
  assert(!g.triggerCaptainPhase(e));
}
for(const before of [true,false]){
  const {g,e,guards}=scene();
  for(const u of guards)u.hp=0;
  const recall=()=>g.tacticalRogueCommanderSupport(e,C.rules.tacticalFoundation.rogueSignatures.captains['supply-highlands']);
  if(before) recall();
  e.hp=800;
  assert(g.triggerCaptainPhase(e));
  if(!before) recall();
  const live=guards.filter(u=>u.hp>0);
  assert(live.length>0);
  near(g.cragWardHP(e),before?live.length*49.5:0);
  assert(live.every(u=>!!g._cragHaste?.has(u)===before));
  assert(!g.triggerCaptainPhase(e));
  if(before){
    const u=live[0];
    u.hp=0;
    g.kill(u);
    assert(!g._cragHaste.has(u));
    near(g.cragWardHP(e),live.length*49.5);
  }
}
console.log('PASS phase cap, pulse, damage absorption, expiry and Paid Screen before/after');
{
  const {g,e,guards} = scene();
  const A = require('../src/prototype/archive');
  const ctx = {D:C.data,R:C.rules};
  const entry = A.sections(g,ctx).flatMap(s=>s.topics.flat()).find(t=>t.includes('Disgorgement'));
  const spanish = A.translateArchive(entry,A.translationNames(g,ctx));
  for(const name of ['Adquisición hostil','Llamada de margen','Mal negocio','Liquidación de emergencia','Horas extra obligatorias'])
    assert(spanish.includes(name),name);
  for(const u of guards)u.hp=0;
  e.hp=800;
  assert(g.triggerCaptainPhase(e));
  near(g.cragWardHP(e),0);
  g.updateGuardianReinforcements(30);
  const wave=g.zone().enemies.filter(u=>u.reinforcement);
  assert(wave.length);
  assert(wave.every(u=>!g._cragHaste?.has(u)));
  near(g.cragWardHP(e),0);
  g.finishDisengage(e);
  e.hp=800;
  assert(g.triggerCaptainPhase(e));
  near(g.cragWardHP(e),49.5*Math.min(5,wave.length));
  for(const data of [g.snapshot(),C.storageSnapshot(g.snapshot())]){
    const restored=C.restore(data);
    const captain=restored.zone().enemies.find(u=>u.roomCaptain);
    near(restored.cragWardHP(captain),0);
    assert(!restored._cragHaste);
  }
  g.enter('mine');
  near(g.cragWardHP(e),0);
  assert(!g._cragHaste);
}
console.log('PASS translations, later waves, new encounter, save and underground exit');
{
  const {g,e}=scene();
  g.skillBlocks=()=>true;
  cast(g,e,0);
  assert.equal(g.weakenState(g.hero).count,0);
  assert.equal(g.mountedMovementFactor(e),1);
  cast(g,e,1);
  near(g.cragWardHP(e),0);
  near(g.witherHealingFactor(g.hero),1);
  cast(g,e,2);
  assert(!g.hero.dizzy);
}
{
  const {g,e}=scene();
  g.skillBlocks=()=>false; // Every contact lands in this cap check.
  g.s.expeditionRank=6;
  g.s.party=Array.from({length:5},()=>g.unit('soldier',g.hero.x,g.hero.y));
  for(const u of g.s.party)Object.assign(u,{active:true,hp:5000,maxHp:5000,immune:0});
  assert.equal(g.activeLivingParty().length,5);
  cast(g,e,1);
  near(g.cragWardHP(e),247.5);
  for(const u of g.s.party)near(g.witherHealingFactor(u),.7);
  g.s.party=[];
  g.s.time+=1;
  cast(g,e,1);
  near(g.cragWardHP(e),49.5);
}
console.log('PASS block, distinct targets, Margin Call cap and replacement');
{
  const {g,e}=scene(), h=g.hero;
  // Crag may finish Takeover on the target. Keep him as the source even
  // when the push needs the warning bearing for its direction.
  Object.assign(h,{x:e.x,y:e.y});
  g.line=()=>true;
  g.clearSegment=()=>false;
  const before=g.targetHp(h);
  const power=g.terrainAttackPower(e,false);
  cast(g,e,2);
  const impact=g.effects.filter(f=>f.type==='impactDamage');
  assert.equal(impact.length,1);
  near(impact[0].amount,2*power);
  assert(before-g.targetHp(h)>2*power);
  assert(!g.concussionActive(h));
}
console.log('PASS Bad Deal terrain damage, shared position and caster attribution');
