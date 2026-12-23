'use strict';
// Same outcomes on the immediate-HP Ranger draft and the rolling-HP candidate.
// A combined run must exercise the native armor, aura, Dizzy and save owners.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const rolling = typeof C.prototype.targetHp === 'function';
const near = (x,y) => assert(Math.abs(x-y) < 1e-7, x+' vs '+y);
function fresh() {
  const g = new C('normal','ranger',()=>.9);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  Object.assign(g.hero,{x:500,y:1200,hp:95,order:null,skills:Array(8).fill(8)});
  g.s.party = [];
  return g;
}
function wound(u,hp) {
  if (rolling) u.hpTarget = hp;
  else u.hp = hp;
}

// Restore twice, once in primary care and once while the emergency treatment
// and lingering ticks coexist. Neither restore may grant another rescue.
{
  const g = fresh(), h = g.hero;
  wound(h,20);
  h.supportEffects = [{type:'health',seconds:5,remaining:30,rangerTicks:5,tickAmount:1.5}];
  assert(!g.companionHealEligible(h,true));
  g.startLastLesson(8);
  g.hitParty(h,900,0,null,true);
  assert.equal(g.careHp(h),1);
  if (rolling) assert.equal(h.hp,95);
  const first = C.restore(g.snapshot());
  assert.equal(first.careHp(first.hero),1);
  assert.equal(first.hero.supportEffects.length,2);
  assert(!first.activeLastLesson());
  first.updateRangerSupport(5);
  near(first.careHp(first.hero),31);
  assert(first.hero.supportEffects.some(e=>e.lingering));
  assert(!first.companionHealEligible(first.hero,true));
  const second = C.restore(first.snapshot());
  assert(!second.activeLastLesson());
  second.updateRangerSupport(3);
  near(second.careHp(second.hero),31 + .36 * second.hero.maxHp + 3 * 1.5);
  assert(second.companionHealEligible(second.hero,true));
}

const a = fresh(), z = a.zone();
const mob = x => a.makeEnemy({species:'goblin',name:'Test',level:2,hp:1000,
  damage:10,gold:1,xp:1},{x,y:1200});
const e = mob(620), leader = mob(640);
leader.form = 'ringleader';
z.enemies = [e,leader];
e.aggro = leader.aggro = true;
for (const patient of [leader,e]) {
  const healer = patient===e ? leader : e;
  assert(a.enemyHealTeammate(healer,patient));
  a._threads = new Map([[patient,{}]]);
  assert(!a.enemyHealTeammate(healer,patient));
  a._threads.clear();
  assert(a.enemyHealTeammate(healer,patient));
}
if (rolling) {
  const g = fresh();
  for (let rank=1; rank<=8; rank++) {
    const h = g.hero;
    const units = [h,g.unit('soldier',500,1210),g.unit('archer',500,1210),g.unit('pet',500,1210,'thorn')];
    g.s.party = units.slice(1);
    g.startLastLesson(rank);
    for (const u of units) {
      Object.assign(u,{hp:90,hpTarget:30,maxHp:100,active:true,supportEffects:[]});
      g.hitParty(u,800,0,null,true);
      assert.equal(u.hp,90);
      assert.equal(u.hpTarget,1);
      near(u.supportEffects[0].remaining,15+3*(rank-1));
    }
    for (const u of units.reverse()) {
      g.hitParty(u,800,0,null,true);
      assert.equal(u.hpTarget,0);
    }
    delete h.hpTarget;
  }
  a.withEnemyLeaderAuraFrame(()=>{
    const bonuses = a.enemyLeaderAuraBonuses(e);
    assert(bonuses.powerPercent>0);
    for (const unit of [leader,e]) {
      a._threads = new Map([[unit,{}]]);
      assert.equal(a.enemyLeaderAuraBonuses(e).powerPercent,0);
      a._threads.clear();
      assert.deepEqual(a.enemyLeaderAuraBonuses(e),bonuses);
    }
    a._countermand = {anchor:e,radius:300,zone:a.zoneId,deaths:a.s.statistics.deaths};
    for (const [key,value] of Object.entries(bonuses))
      near(a.enemyLeaderAuraBonuses(e)[key],-value);
    const armor = a.enemyArmor(e);
    assert(armor>0);
    a.applyArmorBreak(e,a.armorbreakerSpec(8));
    near(a.enemyArmor(e),armor*.35);
    delete a._countermand;
    assert.deepEqual(a.enemyLeaderAuraBonuses(e),bonuses);
  });
  a.applyHawkDizzy(e,8);
  assert.equal(e.dizzyStacks,4);
  assert(!e.slowStacks);
  console.log('PASS 32 rolling rescues, cached aura suppression, inversion, armor and Hawk Dizzy');
}
console.log('PASS Ranger v4 treatment continuity and external healing exclusion',rolling?'rolling':'immediate');
