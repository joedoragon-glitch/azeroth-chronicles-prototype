'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const g=new C('normal','ranger',()=>.9);
completeFieldOpening(g);
for (const k of ['props','buildings','npcs','enemies']) g.zone()[k]=[];
g.s.party=[];
g.s.mercyTime=0;
const h=g.hero;
Object.assign(h,{x:500,y:1200,skills:Array(8).fill(8),basicCd:10,order:null});
const make=(id,x,dy=0)=>{
  const e=g.makeEnemy({species:'goblin',name:id,level:1,hp:100000,damage:0,xp:0,gold:0},
    {x:h.x+x,y:h.y+dy});
  e.id=id;
  e.hp=e.maxHp=100000;
  g.zone().enemies.unshift(e);
  return e;
};
const close=make('close',64),far=make('far',175),archer=make('bow',56);
Object.assign(close,{damage:14,testArmor:20});
Object.assign(far,{damage:14,testArmor:50});
Object.assign(archer,{damage:22,testArmor:10,ranged:true});
g.enemyBaseArmor = enemy => enemy.testArmor;
const choices=[archer,far,close];
const choose=(slot,charged,touch=false)=>g.chooseControlTarget(g.controlAim(slot,charged),choices,touch);
for(const touch of [false,true]){
 assert.equal(choose(2,false,touch).id,'close');
 assert.equal(choose(6,true,touch).id,'close');
 assert.equal(choose(7,true,touch).id,'far');
}
g.pinShadow(close,3);
assert.equal(choose(2,false).id,'far');
g.applyArmorBreak(far,{percent:20,duration:4});
assert.equal(choose(7,true).id,'close');
g.s.time+=5;
assert.equal(choose(7,true).id,'far');
assert.equal(choose(2,false).id,'close');
assert(g.cast(2,archer.id,false));assert.equal(g.s.projectiles.at(-1).target,archer.id);
console.log('PASS Ranger assisted targets, touch tie scoring, pin and armor expiry, explicit selection');

// A fatal destination during flight does not remove a living control target.
g.skillBlocks = () => false;
archer.hpTarget = 0;
g.tacticalDropDustTarget(archer, true);
for (let i=0; i<30 && g.s.projectiles.length; i++) g.updateProjectiles(.016);
assert(g.shadowPinned(archer));
assert.equal(g.targetHp(archer),0);
archer.hp=0;
assert(!g.shadowPinned(archer));

// Two drops, one replacement. A block consumes the one contact for this cast.
for (const blocked of [false,true]) {
  g.clearTransientHeroEffects();
  g.zone().enemies=[];
  h.cd.fill(0);
  h.chargedCd.fill(0);
  const a=make('a',120), b=make('b',140);
  assert(g.cast(5,undefined,true,g.chargedEncounterSnapshot()));
  a.y+=200;
  b.y+=200;
  const newcomer=make('new',130);
  newcomer.testArmor=0;
  let contacts=0;
  g.skillBlocks=()=>{ contacts++; return blocked; };
  g.s.time+=.46;
  g.advanceHeroSkillEffects(.46);
  assert.equal(contacts,1);
  assert(g.targetHp(newcomer)<newcomer.maxHp);
  assert.equal(newcomer.slowStacks||0,blocked?0:1);
  assert.equal(g.targetHp(a),a.maxHp);
  assert.equal(g.targetHp(b),b.maxHp);
}
console.log('PASS fatal drain, replacement contacts and blocked Rain');
