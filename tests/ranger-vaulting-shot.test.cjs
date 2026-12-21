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
const input={x:0,y:0,suppressReactiveHawk:true};
function arena(rank=8,x=680){
  const g=new C('normal','ranger',()=>.9), h=g.hero;
  completeFieldOpening(g);
  for(const key of ['props','buildings','npcs','enemies']) g.zone()[key]=[];
  g.s.party=[];
  Object.assign(h,{x:500,y:1200,skills:Array(8).fill(rank),order:null,basicCd:10});
  g.s.mercyTime=0;
  const e=g.makeEnemy({species:'goblin',name:'Runner',level:1,hp:100000,damage:0,xp:0,gold:0},{x,y:1200});
  g.zone().enemies=[e];
  g.engage(e);
  g.skillBlocks=()=>false;
  g.effects.length=0;
  const cast=()=>g.cast(6,e.id,true,g.chargedEncounterSnapshot());
  const step=(n,dt=.05)=>{for(let i=0;i<n;i++)g.tick(dt,input);};
  const bind=()=>{
    assert(g.cast(1,e.id));
    const [arrow]=g.s.projectiles;
    for(let i=0;i<30 && g.s.projectiles.length;i++)g.updateProjectiles(.025);
    assert(g._threads.has(e));
    return arrow.damage;
  };
  return {g,h,e,cast,step,bind};
}
for(let rank=1;rank<=8;rank++){
  const {g,h,e,cast,step}=arena(rank);
  const m=k=>Skills.describe(g,6,rank).charge.metrics.find(row=>row.key===k)?.value;
  const distance=140+rank*10;
  near(m('leap'),distance);
  near(m('duration'),.35);
  near(m('preparation'),.65);
  near(m('cooldown'),9.9);
  assert.equal(m('concussion'),undefined);
  assert(cast());
  assert.equal(h.cd[5],0);
  assert.equal(g.s.projectiles.length,1);
  const [p]=g.s.projectiles;
  assert(!p.push && !p.concussionSeconds && !p.delay);
  near(p.damage,g.power()*4.2*(1+.15*(rank-1)));
  near(m('damage'),p.damage);
  near(p.x,500);
  near(h.chargedCd[5],9.9);
  step(6);
  near(h.x,500-distance*6/7);
  assert(!g.concussionActive(e));
  step(1);
  near(h.x,500-distance);
  assert(!g._vault);
  assert(g.skillReady(6,false));
  assert(!g.skillReady(6,true));
}
for(const dt of [.05,1/30,1/60]){
  const {g,h,e,cast,step,bind}=arena();
  const base=bind(),hp=e.hp;
  g.applyConcussion(e,2,true);
  const tired=g._tired;
  assert(cast());
  const [p]=g.s.projectiles;
  step(Math.ceil(.35/dt)-1,dt);
  assert(g._threads.has(e));
  step(1,dt);
  near(h.x,280);
  near(e.x,460);
  near(hp-e.hp,p.damage+base*2);
  assert.equal(g._threads,undefined);
  assert.equal(g._tired,tired);
  assert.equal(g.effects.filter(f=>f.type==='threadSnap').length,1);
}
for(const room of [0,72,220]){
  const {g,h,e,cast,step,bind}=arena();
  const base=bind(),hp=e.hp;
  g.applyConcussion(e,2,true);
  const blocked=g.blocked.bind(g);
  g.blocked=(x,...args)=>x<500-room-.00001 || blocked(x,...args);
  assert(cast());
  const [p]=g.s.projectiles;
  step(7);
  assert(Math.abs(h.x-(500-room))<.11);
  assert(Math.abs(e.x-(680-room))<.11);
  near(hp-e.hp,p.damage+base*2);
  assert(!g._threads && !g._vault && !g.concussionActive(h));
}
{
  const {g,h,e,cast,step,bind}=arena();
  const slack={...e,id:'slack',x:740},stone={...e,id:'stone',x:710};
  g.zone().enemies.push(slack,stone);
  bind();
  assert.equal(g._threads.size,3);
  slack.x-=100;
  Object.assign(stone,{type:'boss',family:'mine'});
  const x=stone.x;
  assert(cast());
  // Isolate the displacement from the Colossus boss AI.
  for(let i=0;i<7;i++){
    const start={x:h.x,y:h.y};
    g.advanceVault(.05);
    g.pullThreads(start,.05,true);
    if(g._vault.landing)g.finishVault();
  }
  near(slack.x,520);
  near(stone.x,x);
  assert.equal(g.effects.filter(f=>f.type==='threadSnap').length,3);
  assert(!g._threads);
}
{
  const {g,h,e,cast,step}=arena();
  assert(g.cast(6,e.id,false));
  near(h.cd[5],3.96);
  assert(cast());
  near(h.cd[5],3.96);
  step(1);
  const hp=h.hp;
  assert(g.hitParty(h,8,0,null,true));
  assert(h.hp<hp);
  assert(!h.immune);
  assert(g.applyConcussion(h,1));
  const interruptedX=h.x;
  step(1);
  assert(!g._vault);
  near(h.x,interruptedX);
  const restored=C.restore(g.snapshot());
  assert(!restored._vault);
  near(restored.hero.chargedCd[5],h.chargedCd[5]);
  g.clearTransientHeroEffects();
  assert(!g._vault);
}
{
  const {g,e,cast,step}=arena(8,980);
  assert(cast());
  const hp=e.hp;
  step(13);
  assert(e.returning && e.hp===hp,'an encounter reset still protects the enemy');
}
{
  const {g,e,cast,step}=arena(8,980);
  e.aggro=false;
  assert(cast());
  const hp=e.hp;
  step(10);
  assert(e.hp<hp,'a legal opening shot uses the original bow position');
}
{
  const {g,h,e,cast,step}=arena();
  let rolls=0;
  g._criticalPartyNative=require('../src/prototype/critical-party-native.js').createSession(
    require('../src/prototype/critical-executions.js'),require('../src/prototype/critical-levels.js'),
    {enabled:true,stream:{next(){rolls++;return 0;}}});
  g._threadMotion=new WeakMap([[e,{x:e.x,y:e.y-2.5,dt:.025,time:g.s.time}]]);
  assert(cast());
  const [p]=g.s.projectiles;
  assert(p.dy>0 && p.damage>4.2*2.05*g.power());
  assert.equal(rolls,1);
  step(3);
  const ctx=createCanvas(600,400).getContext('2d');
  const screen=u=>({x:u.x-200,y:u.y-1000});
  HeroArt.statuses(ctx,screen,g,600,400);
  assert(ctx.getImageData(0,0,600,400).data.some(x=>x));
  step(4);
  near(h.x,280);
  const landing=g.effects.find(f=>f.effect==='vault-land');
  assert(landing);
  HeroArt.queue([landing],(fx,type,life)=>HeroArt.draw(ctx,screen,{...fx,max:life,life:life/2},{}));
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
  sound.effect(g.effects.find(f=>f.type==='heroProjectileFlight'));
  sound.effect(landing);
  assert(played.some(([op])=>op==='bow'));
  assert(played.some(([op,note])=>op==='tone' && note===43));
  const desc=Skills.describe(g,6,8).charge.effect;
  assert(Archive.translateArchive('Tap Repelling Shot: push one enemy with an arrow. '+desc).includes('Todos se rompen'));
  assert.equal(Archive.translateArchive('Repelling Shot / Vaulting Shot'),'Disparo repulsivo / Disparo acrobático');
}
{
  const {g,h,e,cast,step}=arena();
  const hp=e.hp;
  assert(cast());
  g.rangedSegment=()=>false;
  step(7);
  near(h.x,280);
  near(e.hp,hp);
  assert(h.chargedCd[5]>0);
}
console.log('PASS Vaulting Shot travel, protection, cooldowns, contact, critical, thread pull, slack, Colossus, walls, persistence, art and audio');
