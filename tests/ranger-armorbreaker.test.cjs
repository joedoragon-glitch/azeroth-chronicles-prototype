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
// Exercise the campaign armor hook even before the armor tables join this draft.
class Armored extends C {
  enemyArmor(e) { return e.testArmor; }
}
require('../src/prototype/hero-combat.js').install(Armored,{R:C.rules});
const g=new Armored('normal','ranger',()=>.9);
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
function reset(level=6){
  g.zone().enemies=[];
  g.s.projectiles=[];
  g.s.heroTarget=null;
  g.effects.length=0;
  g.skillBlocks=()=>false;
  h.cd[6]=h.chargedCd[6]=0;
  h.rangerLevels[15]=level;
  h.order=null;
}
function finish(dt){
  for(let i=0;i<120 && g.s.projectiles.length;i++)g.updateProjectiles(dt);
  assert.equal(g.s.projectiles.length,0);
}
const ctx=createCanvas(300,200).getContext('2d');
const screen=p=>({x:p.x-450,y:p.y-1100});
const cast=e=>{
  assert(g.cast(7,e.id,true));
  const [shot]=g.s.projectiles;
  assert(shot.charged && shot.piercing && !shot.slow);
  near(h.chargedCd[6],17.82);
  assert.equal(h.cd[6],0);
  return shot;
};
for(let level=1;level<=6;level++){
  const rank=1+(level-1)*7/5;
  reset(level);
  const e=make('target',150), percent=25+rank*5, duration=3.8+.2*rank;
  e.testArmor=100;
  near(g.heroSkillRange(7,true),480);
  near(g.skillPreparationTime(7),.85);
  const shot=cast(e);
  near(shot.damage,12*g.power()*(1+.15*(rank-1)));
  near(g.enemyArmor(e),100);
  const card=Skills.describe(g,15,level).charge;
  const metric=key=>card.metrics.find(m=>m.key===key)?.value;
  near(metric('armorReduction'),percent);
  near(metric('duration'),duration);
  assert.equal(metric('slow'),undefined);
  assert(Archive.translateArchive(card.effect).includes('Rompearmaduras'));
  h.rangerLevels[15]=1;
  assert(HeroArt.projectile(ctx,screen,shot,'ranger',false));
  finish(.025);
  near(e.maxHp-(e.hpTarget ?? e.hp),shot.damage);
  assert(!e.slow);
  near(g.enemyArmor(e),100-percent);
  near(g.activeArmorBreak(e).until-g.s.time,duration);
  for(const reduced of [true,false])HeroArt.statuses(ctx,screen,g,300,200,reduced);
  e.testArmor=120;
  near(g.enemyArmor(e),1.2*(100-percent));
  g.s.time+=duration-.01;
  assert(g.activeArmorBreak(e));
  g.s.time+=.01;
  near(g.enemyArmor(e),120);
  g.updateProjectiles(.025);
  assert(!g._armorBreaks);
}
reset();
const foe=make('foe',160);
foe.testArmor=100;
g.skillBlocks=()=>true;
cast(foe);
finish(.025);
assert(!g.activeArmorBreak(foe));
reset();
const recipient=make('recipient',160);
recipient.testArmor=100;
for(const flags of [{},{form:'ringleader'},{captain:true},{type:'boss'}]){
  Object.assign(recipient,flags);
  g.applyArmorBreak(recipient,g.armorbreakerSpec(8));
  near(g.enemyArmor(recipient),35);
  g.s.time+=1;
  g.applyArmorBreak(recipient,g.armorbreakerSpec(8));
  near(g.enemyArmor(recipient),35);
  near(g.activeArmorBreak(recipient).until-g.s.time,5.4);
}
g.clearTransientHeroEffects();
near(g.enemyArmor(recipient),100);
reset();
const crit=make('crit',140);
g._criticalPartyNative=require('../src/prototype/critical-party-native.js').createSession(
  require('../src/prototype/critical-executions.js'),require('../src/prototype/critical-levels.js'),
  {enabled:true,stream:{next(){return 0;}}});
const arrow=cast(crit);
assert(arrow.damage>12*g.power()*2.05);
finish(.025);
near(g.activeArmorBreak(crit).duration,5.4);
near(g.activeArmorBreak(crit).percent,65);
const impact=g.effects.find(e=>e.type==='projectileImpact' && e.armorBreak);
assert(impact);
HeroArt.queue([impact],(fx,type,life)=>HeroArt.draw(ctx,screen,{...fx,max:life,life:life/2},{reduced:false}));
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
assert.deepEqual(played.filter(x=>x[0]==='tone').map(x=>x[1]),[88,66,45]);
console.log('PASS Armorbreaker rank snapshot, recovery, contact, critical, block, refresh, aura changes, expiry, visuals, sound and Spanish');
