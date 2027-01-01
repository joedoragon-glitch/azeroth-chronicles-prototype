'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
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
const base=g.makeEnemy({species:'goblin',name:'Runner',level:1,hp:100000,damage:0,xp:0,gold:0},{x:580,y:1200});
const reset=(count=1)=>{
  g.hero.x=500;
  g.hero.cd[4]=g.hero.chargedCd[4]=0;
  g.effects.length=0;
  g.zone().enemies=Array.from({length:count},(_,i)=>({...base,aggro:true,introHeroProvoked:true,id:'foe'+i,x:580+i*24,hp:100000,maxHp:100000}));
  return g.zone().enemies;
};
const advance=dt=>{g.s.time+=dt;g.advanceHeroSkillEffects(dt);};
const cast=()=>g.rangerGearRain(true);
const rain=()=>g.effects.find(f=>f.effect==='arrow-rain' && f.type==='chargedArea');
reset();
assert(!cast(),'untrained armor must not trigger rain');
assert(!g.cast(5,undefined,true),'no manual Arrow Rain');
const nativeBlock=g.skillBlocks;
g.skillBlocks=()=>false;
const raw=[],damage=g.damage;
g.damage=function(e,n,source,opts){
  assert(opts.area && opts.arrowRain && opts.skillShape==='area');
  raw.push(n);
  return damage.call(this,e,n,source,opts);
};
for(const [tier,rank] of [[1,1],[2,3],[3,5],[4,8]]) {
  g.hero.armorTier=g.hero.rangerGearTraining.rain=tier;
  const cap=[4,5,6,8][tier-1], radius=360+10*rank;
  const slow=2+.2*(rank-1);
  const foes=reset(10).slice();
  g.zone().enemies.reverse();
  raw.length=0;
  assert(cast());
  near(g.hero.chargedCd[4],15*(1-g.heroCooldownReduction()));
  assert.equal(g.hero.cd[4],0);
  assert.equal(rain().drops.length,2*cap);
  assert.equal(g.s.projectiles.length,0);
  advance(.44);
  assert.equal(raw.length,0);
  advance(.01);
  assert.equal(raw.length,2*cap);
  for(const n of raw) near(n,1.45*g.power()*(1+.15*(rank-1)));
  foes.forEach((e,i)=>{
    if(i<cap) { near(e.slow,slow); assert.equal(e.slowStacks,2); near(g.slowDamageFactor(e),.8); }
    else { assert.equal(e.hp,100000); assert(!e.slow); }
  });
  const [edge]=reset();
  edge.x=500+radius+.01;
  assert(!cast());
  assert.equal(g.hero.chargedCd[4],0);
  edge.x=500+radius;
  assert(cast());
  advance(.45);
  assert(edge.slow);
}
reset(0);
assert(!cast());
assert.equal(g.hero.chargedCd[4],0);
for(const flags of [{neutral:true},{hp:0},{returning:true},{type:'boss',aggro:false}]){
  Object.assign(reset()[0],flags);
  assert(!cast(),JSON.stringify(flags));
  assert.equal(g.hero.chargedCd[4],0);
}
// Impact belongs to the occupant, even if the original target ran away.
const [original,replacement]=reset(2);
replacement.x=1100;
assert(cast());
assert.equal(rain().drops.length,2);
replacement.x=original.x;
original.x+=80;
raw.length=0;
advance(.45);
assert.equal(raw.length,2);
assert.equal(g.targetHp(original),100000);
assert(!original.slow);
assert.equal(replacement.slowStacks,2);
// Two overlapping points cannot deliver four hits to the same occupant.
const [stay,leave]=reset(2);
leave.x=stay.x;
assert(cast());
leave.x+=80;
raw.length=0;
advance(.45);
assert.equal(raw.length,2);
assert.equal(stay.slowStacks,2);
assert(!leave.slow);
const [dying]=reset();
dying.hpTarget=0;
assert(cast());
advance(.45);
assert(dying.slow>0 && dying.hpTarget===0 && dying.hp===100000);
const [run,dodge,removed]=reset(3);
g._threadMotion=new WeakMap([run,dodge].map(e=>[e,{x:e.x,y:e.y-5,dt:.05,time:g.s.time}]));
const line=g.line,ranged=g.rangedLine;
g.line=g.rangedLine=()=>false;
assert(cast());
near(rain().drops[0].y,1245);
g.hero.x=420;
run.y+=45;
dodge.y-=45;
removed.returning=true;
advance(.45);
assert(run.slow);
assert(!dodge.slow && !removed.slow);
near(rain().x,500);
g.line=line;
g.rangedLine=ranged;
// Compare with a single full hit against the same flat defense.
const armor=g.enemyArmor;
g.enemyArmor=()=>7;
const [armored]=reset();
const full=2.9*g.power()*(1+.15*7);
assert(cast());
advance(.45);
near(100000-g.targetHp(armored),g.enemyDamageAfterArmor(armored,full));
g.enemyArmor=armor;
for(const blockedArrow of [1,2]){
  let checks=0;
  g.skillBlocks=()=>++checks===blockedArrow;
  const [partial]=reset();
  assert(cast());
  advance(.45);
  assert.equal(checks,2);
  assert.equal(partial.slowStacks,1);
  near(partial.slow,3.4);
}
g.skillBlocks=()=>true;
const [blocked]=reset();
assert(cast());
advance(.45);
assert(!blocked.slow && blocked.hp===100000);
g.skillBlocks=nativeBlock;
const [safe]=reset();
assert(cast());
g.s.statistics.deaths++;
advance(.45);
assert.equal(safe.hp,100000);
assert.equal(g._heroSkillEffects.length,0);
let rolls=0;
g._criticalPartyNative=require('../src/prototype/critical-party-native.js').createSession(
  require('../src/prototype/critical-executions.js'),require('../src/prototype/critical-levels.js'),
  {enabled:true,stream:{next(){rolls++;return 0;}}});
reset(0);
assert(!cast());
assert.equal(rolls,0);
const pair=reset(2);
assert(cast());
const event=rain();
advance(.45);
assert.equal(rolls,0,'armor passive has no independent skill critical roll');
for (const e of pair) near(e.slow,3.4);
let draws=0;
HeroArt.queue([event],(fx,type,life)=>{
  assert.equal(fx.stage,'area');
  for(const reduced of [true,false]) for(const age of [.08,.36,.46]){
    const ctx=createCanvas(600,400).getContext('2d');
    HeroArt.draw(ctx,p=>({x:p.x-300,y:p.y-1000}),{...fx,max:life,life:life-age},{reduced});
    if(!reduced || age>.3)assert(ctx.getImageData(0,0,600,400).data.some(x=>x));
    draws++;
  }
});
assert.equal(draws,6);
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
sound.bowRelease=(...args)=>played.push(['bow',...args]);
sound.effect(event);
assert.equal(played.filter(x=>x[0]==='bow').length,1);
assert(played.some(x=>x[0]==='sweep'));
assert.equal(played.filter(x=>x[0]==='noiseBurst').length,5);
assert(Archive.translateArchive('Heartseeker / Arrow Rain').includes('Lluvia de flechas'));
console.log('PASS Arrow Rain caps, radius, clock, flight, lead, dodge, cover, protections, critical, art and audio');
