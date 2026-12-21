'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const Skills = require('../src/prototype/skill-reference.js');
const HeroArt = require('../src/prototype/hero-presentation.js');
const Audio = require('../src/prototype/audio.js');
const Archive = require('../src/prototype/archive.js');
const { createCanvas } = require('@napi-rs/canvas');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const near = (a,b) => assert(Math.abs(a-b)<1e-7, a+' vs '+b);
const g = new C('normal','ranger',()=>.9);
completeFieldOpening(g);
for (const key of ['props','buildings','npcs','enemies']) g.zone()[key]=[];
g.s.party=[];
Object.assign(g.hero,{x:500,y:1200,skills:Array(8).fill(1),mp:10000,order:null});
g.s.mercyTime=0;
const e=g.makeEnemy({species:'goblin',name:'Runner',level:1,hp:100000,damage:0,xp:0,gold:0},{x:940,y:1200});
g.zone().enemies=[e];
g.engage(e);
const reset=()=>{
  g.hero.cd[4]=g.hero.chargedCd[4]=0;
  e.hp=e.maxHp=100000;
  delete e.hpTarget;
  g.effects.length=0;
};
const land=()=>{
  for(let i=0;i<60 && g.s.projectiles.length;i++) g.updateProjectiles(.025);
  assert.equal(g.s.projectiles.length,0);
  return g.effects.find(f=>f.type==='projectileImpact' && f.landed);
};
let raw;
const hit=g.damage;
g.damage=function(victim,amount,source,options){
  raw=amount;
  assert.equal(options.skillShape,'single');
  return hit.call(this,victim,amount,source,options);
};
let impact;
const secondary={...e,id:'nearer',x:600,y:1270};
g.zone().enemies.push(secondary);
g._threadMotion=new WeakMap([[e,{x:e.x,y:e.y-2.5,time:g.s.time,dt:.025}]]);
assert(g.cast(5,e.id,false));
assert.equal(g.s.projectiles.length,1);
const arrow=g.s.projectiles[0];
assert.equal(arrow.target,e.id);
assert(arrow.dy>0);
const heading=arrow.dy;
for(let i=0;i<40 && g.s.projectiles.length;i++){
  e.y+=2.5;
  g.s.time+=.025;
  g.updateProjectiles(.025);
}
near(arrow.dy,heading);
assert(e.hp<e.maxHp);
assert.equal(secondary.hp,secondary.maxHp);
g.zone().enemies=[e];
e.y=1200;
delete g._threadMotion;
const nativeBlock=g.skillBlocks;
g.skillBlocks=()=>false; // Isolate the damage curve from repeated-hit defenses.
for(let rank=1;rank<=8;rank++) {
  g.hero.skills[4]=rank;
  const m=key=>Skills.describe(g,5,rank).tap.metrics.find(row=>row.key===key)?.value;
  const power=g.power()*(1+.15*(rank-1));
  near(m('damage'),power*2.3);
  near(m('maximumDamage'),power*8.3);
  assert.equal(m('radius'),undefined);
  for(const hp of [100,80,60,40,30,20,5]){
    reset();
    assert(g.cast(5,e.id,false));
    near(g.hero.cd[4],9*(1-g.heroCooldownReduction()));
    assert.equal(g.hero.chargedCd[4],0);
    assert.equal(g.s.projectiles.length,1);
    const p=g.s.projectiles[0];
    assert.equal(p.effect,'heartseeker');
    assert(!p.slow && !p.area && !p.wither);
    e.hp=hp*1000;
    impact=land();
    assert(impact);
    near(raw,power*(2.3+.075*Math.min(100-hp,80)));
    near(impact.wound,Math.min(1,(100-hp)/80));
  }
}
reset();
g.skillBlocks=()=>true;
assert(g.cast(5,e.id,false));
assert.equal(land(),undefined);
assert.equal(e.hp,e.maxHp);
g.skillBlocks=()=>false;
reset();
e.hpTarget=0;
assert(!g.cast(5,e.id,false));
assert.equal(g.hero.cd[4],0);
reset();
// A treatment changes the final destination after release, before contact.
const original=g.targetHp;
g.targetHp=u=>u.hpTarget??u.hp;
e.hpTarget=30000;
assert(g.cast(5,e.id,false));
e.hpTarget=60000;
near(land().wound,.5);
if(original) g.targetHp=original;
else delete g.targetHp;
reset();
g.skillBlocks=nativeBlock;
e.x=780;
assert(g.cast(5,e.id,true));
assert.equal(g.hero.cd[4],0);
assert.equal(g.s.projectiles.length,0);
assert(g._heroSkillEffects.some(f=>f.kind==='arrow-rain' && f.slow>0));
assert.equal(Archive.translateArchive('Heartseeker / Arrow Rain'),'Buscacorazones / Lluvia de flechas');
const ctx=createCanvas(180,180).getContext('2d');
assert(HeroArt.projectile(ctx,p=>p,{source:'hero',slot:5,effect:'heartseeker',style:'arrow',x:90,y:90,dx:1,dy:0},'ranger'));
let drewImpact=false;
HeroArt.queue([impact],(fx,type,life)=>{
  drewImpact=true;
  assert.equal(fx.motif,'heartseeker');
  for(const reduced of [true,false]) HeroArt.draw(ctx,()=>({x:90,y:90}),{...fx,life:life/2,max:life},{reduced,width:180,height:180});
});
assert(drewImpact);
const sound = new Audio(),
  played = [];
sound.ctx = { currentTime: 1, state: 'running' };
sound.paused = false;
sound.settings.muted = false;
sound.mixLevel = () => 1;
sound.voices = new Set();
sound.lastWarning = -100;
sound.allowSfx = () => true;
sound.playSoundEvent = () => false;
for (const method of ['tone', 'sweep', 'noiseBurst'])
  sound[method] = (...args) => played.push([method, ...args]);
sound.effect(impact);
assert(played.some(([op,note])=>op==='tone' && note===72));
console.log('PASS Heartseeker ranks, wounds at contact, cooldowns, block, physical arrow, Spanish title, impact art and sound');
