'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const Skills = require('../src/prototype/skill-reference');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const near = (x, y) => assert(Math.abs(x - y) < 1e-7, x + ' vs ' + y);

function scene(rank = 8) {
  const g = new Campaign('normal', 'ranger', () => .9);
  completeFieldOpening(g);
  const z = g.zone();
  for (const k of ['props','npcs','enemies','buildings']) z[k] = [];
  const h = g.hero;
  Object.assign(h, { x: 500, y: 1200, order: null });
  h.skills.fill(1);
  h.skills[3] = rank;
  g.s.mercyTime = 0;
  const add = (x,y) => {
    const e = g.makeEnemy({species:'goblin', name:'Rally test', level:1,
      hp:10000, damage:1, gold:0, xp:0}, {x,y});
    Object.assign(e, {aggro:true, cd:10, specialCd:10});
    z.enemies.push(e);
    return e;
  };
  const a = add(540,1200), b = add(500,1280);
  const u = g.unit('soldier',510,1210);
  g.s.party = [u];
  const tick = () => {g.s.time += .025; g.updateParty(.025);};
  const focus = unit => g._tacticalPartyTargets.get(unit.id);
  return {g,h,z,a,b,u,tick,focus};
}
for (let rank=1; rank<=8; rank++) {
  const {g,h,u} = scene(rank), step=rank-1;
  const move=[15,17,19,21,23,25,26,27][step], attack=[8,10,12,14,16,18,19,20][step];
  const radius=350+20*step, duration=4+.2*step;
  const metrics=Skills.describe(g,4,rank).charge.metrics;
  for (const [key,value] of Object.entries({radius,duration,movement:move,attackSpeed:attack}))
    near(metrics.find(m=>m.key===key).value,value);
  u.x=h.x; u.y=h.y+radius+1;
  assert(!g.cast(4,null,true));
  assert(!h.chargedCd[3]);
  u.y--;
  const before=g.companionRallyMoveSpeed(u,250);
  assert(g.cast(4,null,true));
  near(g.companionRallyMoveSpeed(u,250),before*(1+move/100));
  near(g.companionRallyAttackSpeed(u),1+attack/100);
  near(u.rangerRallyUntil-g.s.time,duration);
  near(h.chargedCd[3],16*(1-g.heroCooldownReduction()));
  assert(!h.cd[3]);
}
{
  const {g,a,b,u,tick,focus} = scene();
  const archer=g.unit('archer',500,1020), pet=g.unit('pet',505,1210,'thorn');
  g.s.party.push(archer,pet);
  for (const unit of g.s.party)
    Object.assign(unit,{skill1Cd:20,skill2Cd:20,cd:0});
  assert(g.lockTappedEnemy(b,{approach:false}));
  assert(g.cast(4,null,true));
  tick();
  for (const unit of g.s.party) assert.equal(focus(unit),b.id);
  assert(g.effects.some(x=>x.type==='melee' && x.source===u.id && x.target===b.id));
  assert(g.s.projectiles.some(x=>x.source===archer.id && x.target===b.id));
  assert(g.lockTappedEnemy(a,{approach:false}));
  tick();
  for (const unit of g.s.party) assert.equal(focus(unit),a.id);
  assert(g.s.projectiles.some(x=>x.source===archer.id && x.target===b.id));
  assert.equal(g.s.squadDoctrine,'guard');
  g.hero.hp=g.hero.maxHp*.2;
  g.autoRangerSupport();
  assert(g.hero.supportEffects.some(x=>x.type==='health'));
  g.s.recallActive=true;
  tick();
  assert(!focus(u));
}
{
  const {g,a,b,u,tick,focus} = scene();
  assert(g.cast(4,null,true));
  assert(g.cast(1,null,false,null,true));
  tick();
  assert.equal(focus(u),a.id);
  a.hp=0;
  g.hero.basicCd=0;
  assert(g.cast(1,null,false,null,true));
  tick();
  assert.equal(g.s.heroTarget,b.id);
  assert.equal(focus(u),b.id);
  assert(g.rangerRallyActive(u));
}
{
  const {g,h,a,b,u,tick,focus} = scene();
  const blocked=g.unit('soldier',510,1215);
  g.s.party.push(blocked);
  const line=g.line.bind(g);
  g.line=(x,y)=>y!==blocked && line(x,y);
  assert(g.lockTappedEnemy(b,{approach:false}));
  assert(g.cast(4,null,true));
  assert(!g.rangerRallyActive(blocked));
  tick();
  assert.equal(focus(u),b.id);
  assert.equal(focus(blocked),a.id);
  b.aggro=false;
  tick();
  assert.equal(focus(u),a.id);
  assert(g.rangerRallyActive(u));
  b.aggro=true;
  g.s.time=u.rangerRallyUntil;
  tick();
  assert(!g.rangerRallyActive(u));
  assert.equal(focus(u),a.id);
}
console.log('PASS ranked Rally bonuses, eligibility, manual and automatic focus, pet, Archer, Soldier, healing, Recall and expiry');
{
  const {g,h,a,b,u,tick,focus} = scene();
  const boss=g.bossEnemy(g.boss('thorn'),'normal',{x:610,y:1200});
  boss.aggro=true;
  Object.assign(u,{skill1Cd:20,skill2Cd:20,cd:10});
  g.zone().enemies.push(boss);
  g.syncSquadDoctrine();
  g.s.squadDoctrine='focus';
  assert(g.cast(4,null,true));
  tick();
  assert.equal(focus(u),boss.id);
  assert(g.lockTappedEnemy(b,{approach:false}));
  tick();
  assert.equal(focus(u),b.id);
  assert.equal(g.s.squadDoctrine,'focus');
  u.hp=1;
  tick();
  assert(g.companionRetreatMode(u));
  u.hp=u.maxHp;
  for(let i=0;i<80;i++)tick();
  g.s.time=u.rangerRallyUntil;
  tick();
  assert.equal(focus(u),boss.id);
}
{
  const {g,u,a,b,tick,focus} = scene();
  const {createCanvas}=require('@napi-rs/canvas');
  const art=require('../src/prototype/hero-presentation');
  const Audio=require('../src/prototype/audio');
  const archive=require('../src/prototype/archive');
  assert(g.lockTappedEnemy(b,{approach:false}));
  assert(g.cast(4,null,true));
  tick();
  const event=g.effects.find(e=>e.type==='chargedArea' && e.slot===4);
  assert.equal(event.hits,1);
  const sound=new Audio(), notes=[];
  sound.ctx={currentTime:1,state:'running'};
  sound.allowSfx=()=>true;
  sound.lastWarning=-100;
  sound.voices=new Set();
  sound.playSoundEvent=()=>false;
  sound.tone=pitch=>notes.push(pitch);
  sound.heroSkillEffect(event);
  assert.deepEqual(notes,[62,69,74]);
  const screen=e=>({x:e.x-400,y:e.y-1100});
  for (const reduced of [false,true]) {
    const ctx=createCanvas(300,300).getContext('2d');
    art.statuses(ctx,screen,g,300,300,reduced);
    const mark=e=>ctx.getImageData(screen(e).x-8,screen(e).y+10,16,16).data.some((v,i)=>i%4===3 && v);
    assert(mark(b));
    assert(!mark(a));
  }
  const text=archive.conditionTopics(Campaign.rules).flat().find(x=>typeof x==='string' && x.includes('Rally reaches'));
  assert(archive.translateArchive(text).includes('15–27 %'));
}
console.log('PASS Rally preserves safety and doctrine, marks current focus, plays one call and teaches updated Spanish values');

// Review reel, scene 09. Formation is inside the nearby foe's retreat
// distance. A target switch used to reverse movement on successive frames.
for (const fps of [20,25,30,60]) {
  const {g,h,z,a,b,u,focus}=scene();
  Object.assign(h,{x:530,y:1200});
  Object.assign(a,{x:720,y:1090});
  Object.assign(b,{x:579,y:1100});
  Object.assign(u,{x:640,y:1212});
  const archer=g.unit('archer',420,1212);
  g.s.party=[archer,u];
  for(const unit of g.s.party) Object.assign(unit,{skill1Cd:20,skill2Cd:20,cd:0});
  g.engage(a);
  g.s.heroTarget=a.id;
  const anchor=g.partyFollowPoint(archer,g.s.party);
  assert(g.distanceToSegment(b,archer,anchor)<150);
  g.updateEnemies=g.updatePacks=g.updateElites=g.updateNight=()=>{};
  const step=()=>g.tick(1/fps);
  for(let i=0;i<fps;i++)step();
  near(archer.x,420);
  near(archer.y,1212);
  assert(g.cast(4,a.id,true));
  for(let i=0;i<fps;i++)step();
  assert.equal(focus(archer),a.id);
  assert(archer.x>450,'safe formation rejoin');
  g.s.heroTarget=b.id;
  for(let i=0;i<fps;i++)step();
  assert.equal(focus(archer),b.id);
  const x=archer.x,y=archer.y;
  assert(Math.hypot(x-b.x,y-b.y)>=150);
  for(let i=0;i<fps;i++){
    step();
    near(archer.x,x);
    near(archer.y,y);
  }
  assert(z.enemies.includes(b));
  assert(g.effects.some(v=>v.type==='projectileLaunch' && v.source===archer.id));
}
console.log('PASS Archer holds a safe shot, rejoins formation and retreats once after Rally retargeting');
