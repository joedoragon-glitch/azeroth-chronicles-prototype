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
function reset(rank=8){
  g.zone().enemies=[];
  g.s.projectiles=[];
  g.s.heroTarget=null;
  g.effects.length=0;
  g.skillBlocks=()=>false;
  h.cd[6]=h.chargedCd[6]=0;
  h.skills[6]=rank;
  h.order=null;
}
function shoot(e){
  assert(g.cast(7,e.id));
  assert.equal(g.s.projectiles.length,1);
  const [p]=g.s.projectiles;
  assert(p.piercing && !p.charged && !p.slow);
  near(h.cd[6],11.88);
  assert(g.skillReady(7,true));
  return p;
}
function finish(dt){
  for(let i=0;i<120 && g.s.projectiles.length;i++)g.updateProjectiles(dt);
  assert.equal(g.s.projectiles.length,0);
}
const impacts=()=>g.effects.filter(e=>e.type==='projectileImpact' && e.landed);
reset(1);
const closeTarget=make('close',0,.25);
make('behind',0,145);
shoot(closeTarget);
finish(.025);
assert.deepEqual(impacts().map(e=>e.target),['close','behind']);
for(let rank=1;rank<=8;rank++)for(const dt of [1/60,1/30,1/20,1]){
  reset(rank);
  const cap=[2,2,3,3,4,4,5,5][rank-1];
  const foes=[80,154,270,540,750,751].map((x,i)=>make('unit-'+i,x));
  foes[2].ranged=true;
  const arrow=shoot(foes[2]);
  const m=k=>Skills.describe(g,7,rank).tap.metrics.find(x=>x.key===k).value;
  near(m('targets'),cap);
  near(m('travel'),750);
  near(m('reach'),480);
  near(m('retained'),70);
  near(m('damage'),10*g.power()*(1+.15*(rank-1)));
  assert.equal(impacts().length,0);
  finish(dt);
  assert.deepEqual(impacts().map(x=>x.target),foes.slice(0,cap).map(x=>x.id));
}
// The first body entered can have a farther center. Order by circle entry, not list or center.
reset();
const glancing=make('side',100,21),direct=make('front',105),aim=make('aim',300);
shoot(aim);
finish(1);
assert.deepEqual(impacts().map(e=>e.target),[direct.id,glancing.id,aim.id]);
// A wall in the same frame must leave the earlier hit intact. An overlapping
// collision circle on the far side must never let a shaft pass the wall.
reset();
const close=make('close',80),covered=make('covered',145),far=make('far',250);
shoot(close);
const segment=g.rangedSegment;
g.rangedSegment=(a,b)=>b.x<635;
finish(1);
assert.deepEqual(impacts().map(e=>e.target),[close.id]);
g.rangedSegment=segment;
reset();
const lost=make('lost',150),behind=make('behind',620),outside=make('outside',751);
const shaft=shoot(lost);
lost.hp=0;
finish(.05);
near(shaft.x,1250);
near(outside.hp,outside.maxHp);
reset();
const blocked=make('block',50),next=make('next',200);
make('neutral',65).neutral=true;
make('returning',100).returning=true;
make('dying',120).hpTarget=0;
make('hidden',130).rogueDustCoverUntil=g.s.time+5;
make('idle',150).captain=true;
let attempts=0;
g.skillBlocks=e=>e===blocked && ++attempts>0;
const arrow=shoot(next);
finish(1/60);
assert.equal(attempts,1);
near(blocked.maxHp-g.targetHp(blocked),arrow.damage*.25);
assert.equal(g.targetHp(next),next.maxHp);
assert.equal(impacts().length,0);
for(const dt of [1/60,1]) for(const position of [0,1,2,3,4]) {
  reset(8);
  const line=Array.from({length:6},(_,i)=>make('line'+i,60+i*65));
  let rolls=0;
  delete g.skillBlocks;
  g.rollSkillBlock=()=>rolls++===position ? 0 : .99;
  const shaft=shoot(line[0]);
  shaft.damage=1000;
  finish(dt);
  assert.equal(rolls,position+1);
  line.forEach((foe,i)=>near(foe.maxHp-g.targetHp(foe),
    i>position ? 0 : 1000*.7**i*(i===position ? .25 : 1)));
  const contacts=g.effects.filter(e=>e.type==='projectileImpact');
  assert.equal(contacts.length,position+1);
  assert.equal(contacts.at(-1).blocked,true);
  assert.equal(contacts.at(-1).target,line[position].id);
}
reset();
const runner=make('moving',200);
g._threadMotion=new WeakMap([[runner,{x:runner.x,y:runner.y-2.5,time:g.s.time,dt:.025}]]);
const lead=shoot(runner),heading=lead.dy;
assert(heading>0);
for(let i=0;i<15;i++){
  runner.y+=2.5;
  g.updateProjectiles(.025);
}
runner.y-=90;
finish(.05);
near(lead.dy,heading);
assert.equal(impacts().length,1);
reset();
const original=make('original',160),extra=make('extra',310);
assert(g.cast(7,original.id,true));
finish(.05);
assert(!original.slow && g.activeArmorBreak(original) && extra.hp===extra.maxHp && !g.activeArmorBreak(extra));
assert(g.skillReady(7,false));
reset();
let rolls=0;
g._criticalPartyNative=require('../src/prototype/critical-party-native.js').createSession(
  require('../src/prototype/critical-executions.js'),require('../src/prototype/critical-levels.js'),
  {enabled:true,stream:{next(){rolls++;return 0;}}});
const a=make('a',120),b=make('b',200);
const critical=shoot(b);
assert(critical.damage>g.power()*20.5);
const ctx=createCanvas(300,200).getContext('2d');
for(const reduced of [false,true])
  assert(HeroArt.projectile(ctx,p=>({x:p.x-350,y:p.y-1100}),critical,'ranger',reduced));
finish(.05);
assert.equal(rolls,1);
assert.deepEqual(impacts().map(e=>e.pierceIndex),[1,2]);
HeroArt.queue(impacts(),(fx,type,life)=>{
  for(const reduced of [true,false])
    HeroArt.draw(ctx,u=>({x:u.x-450,y:u.y-1100}),{...fx,max:life,life:life/2},{reduced});
});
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
for(const e of impacts())sound.effect(e);
assert.deepEqual(played.filter(([op,note])=>op==='tone' && note>70).map(x=>x[1]),[81,78]);
const description=Skills.describe(g,7,8).tap.effect;
assert(Archive.translateArchive('Tap Piercing Arrow. '+description+
  ' Aim within 480. The arrow travels up to 750 and can hit 2 to 5 enemies by rank. Hold for Armorbreaker. One piercing hit reduces armor by 30–65% for 4–5.4 s. The whole company benefits.').includes('70 %'));
console.log('PASS 32 rank/frame combinations, physical order, lead, cover, protection, charge, critical, Canvas, sound and Spanish');
