'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
function arena(family = null, form = 'normal') {
  const g = new C('normal', 'ranger', () => 0.9);
  completeFieldOpening(g);
  g.zone().props = [];
  g.zone().buildings = [];
  g.zone().npcs = [];
  Object.assign(g.hero, { x: 500, y: 1200, order: null });
  g.s.party = [];
  g.s.mercyTime = 0;
  const e = family
    ? g.bossEnemy(g.boss(family), form, { x: 600, y: 1200 })
    : g.makeEnemy(
        {
          species: 'skeleton',
          name: 'Shadow test',
          level: 1,
          hp: 10000,
          damage: 0,
          gold: 0,
          xp: 0,
        },
        { x: 600, y: 1200 },
      );
  if (!family) e.ranged = true;
  g.zone().enemies = [e];
  assert(g.damage(e, 1, 'hero'), 'fixture native hero engagement');
  e.hp = e.maxHp = 10000;
  return { g, e };
}
function reactiveRetreat(g, e) {
  g._tacticalRegroups = new Map([[e.id, {
    phase: 'escape', anchor: { x: e.x, y: e.y }, fleeRemaining: 2,
  }]]);
}
function returnHome(g) {
  assert(g.hawkAway());
  g.hero.x -= 40;
  for (let i = 0; i < 150 && g.hawkAway(); i++) {
    g.s.time += 0.025;
    g.advanceHeroSkillEffects(0.025);
  }
  assert(!g.hawkAway());
}
const near = (a,b) => assert(Math.abs(a-b)<1e-6, a+' vs '+b);
function step(g, rank=8) {
  g.hero.skills[3]=rank;
  assert(g.cast(4));
  near(g.hero.haste,4+.25*(rank-1));
  near(g.hero.cd[3],12*(1-g.heroCooldownReduction()));
  near(g.hasteMovementFactor(),1.3);
  assert(!g.hero.chargedCd[3]);
}
{
  const g=new C('normal','ranger',()=>.9);
  step(g,1);
  const restored=C.restore(g.snapshot());
  assert(!restored.activeShadow());
  near(restored.hero.cd[3],g.hero.cd[3]);
}
for(let r=1;r<=8;r++){
  const {g,e}=arena();
  step(g,r);
  const point=g.shadowTarget(e);
  assert(point);
  g.hero.y+=180;
  assert.equal(point.y,1200);
  assert(!g.combatTargets().includes(point));
  g.s.time+=1.5+.25*(r-1)-.001;
  assert(g.shadowTarget(e));
  g.s.time+=.002;
  assert(!g.shadowTarget(e));
  assert.equal(g.hasteMovementFactor(),1.3);
}
{
  const {g,e}=arena();
  const ally=g.unit('soldier',490,1200);
  g.s.party=[ally];
  const other={...e,id:'other',x:480};
  g.zone().enemies.push(other);
  step(g);
  assert(!g.shadowTarget(other));
  assert(g.shadowTarget(e));
  assert(g.cast(4,null,true));
  assert(g.rangerRallyActive(ally));
  assert(g.shadowTarget(e));
  assert(!JSON.stringify(g.snapshot()).includes('shadow-step'));
  g.clearTransientHeroEffects();
  assert(!g.shadowTarget(e));
}
{
  const {g,e}=arena();
  Object.assign(e,{cd:0,specialCd:100});
  step(g);
  g.hero.y+=200;
  g.updateEnemies(.025);
  assert(e.rangedAim);
  near(e.rangedAim.y,1200);
  assert(g.damage(e,2,'hero',{skillShape:'single'}));
  assert(g.shadowTarget(e));
  e.form='ringleader';
  assert(g.damage(e,2,'hero',{skillShape:'area'}));
  assert(g.shadowTarget(e));
}
{
  const {g,e}=arena();
  g.enemyStartBasic(e,g.hero,true);
  const before={...e.rangedAim};
  step(g);
  assert.deepEqual(e.rangedAim,before);
  e.sequence=[{tracking:true,targetId:'shadow-step',x:500,y:1200}];
  g.hero.y+=80;
  const next=g.advanceQueuedAttack(e);
  assert.equal(next.y,1200);
  e.rangedAim=null;
  e.damage=80;
  const hp=g.hero.hp;
  g.enemyStartBasic(e,g.shadowTarget(e),false);
  assert.equal(g.hero.hp,hp);
  assert(e.cd>0);
}
for(const route of ['manual','heal','retreat']){
  const {g,e}=arena('thorn');
  g.hero.skills[0]=8;
  step(g);
  assert(g.shadowTarget(e));
  if(route==='manual')assert(g.cast(1,e.id,true));
  else {
    if(route==='heal')g.noticeHawkHeal(e,true);
    else reactiveRetreat(g,e);
    assert(g.castReactiveHawk());
  }
  const before=e.hp;
  returnHome(g);
  assert(e.hp<before);
  assert.equal(!!g.shadowTarget(e),route!=='manual');
}
{
  const {g,e}=arena('thorn');
  const captain=g.makeEnemy({species:'goblin',name:'Captain',hp:5000,level:1,damage:0,xp:0,gold:0},{x:500,y:1350});
  Object.assign(captain,{captain:true,aggro:true});
  g.zone().enemies.push(captain);
  step(g);
  assert(g.shadowTarget(captain));
  assert(g.shadowTarget(e));
  g.hero.y-=90;
  assert.equal(g.bossAttackTarget(e,g.shadowTarget(e),0),g.shadowTarget(e));
  g.hero.y+=90;
  const ally=g.unit('soldier',510,1200);
  g.s.party=[ally];
  assert(g.damage(e,1,ally.id,{skillShape:'single'}));
  assert(g.damage(e,1,'hero',{automaticBasic:true}));
  assert(g.shadowTarget(e));
  g.hero.skills[1]=1;
  g.rollSkillBlock=()=>.99;
  assert(g.cast(2,e.id));
  assert(g.shadowTarget(e));
  for(let i=0;i<24;i++)g.updateProjectiles(.02);
  assert(g.shadowPinned(e));
  assert(!g.shadowTarget(e));
  assert(g.shadowTarget(captain));
  const pet=g.unit('pet',510,1200,'crypt');
  g.s.party.push(pet);
  assert(g.damage(captain,1,pet.id,{skillShape:'single'}));
  assert(g.shadowTarget(captain));
  assert(g.damage(captain,1,'hero',{skillShape:'area'}));
  assert(!g.shadowTarget(captain));
}
{
  const {g,e}=arena('thorn');
  step(g);
  g.rollSkillBlock=()=>0;
  assert(!g.damage(e,15,'hero',{skillShape:'single'}));
  assert(g.shadowTarget(e));
  const hp=e.hp;
  g.basicComboFinisher({x:550,y:1200},g.hero,100,'hero','ranger',true);
  assert(e.hp<hp);
  assert(g.shadowTarget(e));
}
{
  const {g,e}=arena();
  step(g);
  const art=require('../src/prototype/hero-presentation');
  const {createCanvas}=require('@napi-rs/canvas');
  const skills=require('../src/prototype/skill-reference');
  const archive=require('../src/prototype/archive');
  const Audio=require('../src/prototype/audio');
  require('../src/prototype/visuals');
  const event=g.effects.find(x=>x.type==='spell' && x.slot===4);
  assert.equal(art.profile(event).name,'Shadow Step');
  assert.equal(archive.translateArchive('Shadow Step'),'Paso sombrío');
  for(let rank=1;rank<=8;rank++){
    const tap=skills.describe(g,4,rank).tap;
    near(tap.metrics.find(m=>m.key==='movement').value,30);
    near(tap.metrics.find(m=>m.key==='decoy').value,1.5+.25*(rank-1));
  }
  const sound=new Audio(), notes=[];
  sound.ctx={currentTime:1,state:'running'};
  sound.allowSfx=()=>true;
  sound.lastWarning=-100;
  sound.voices=new Set();
  for(const key of ['tone','sweep','noiseBurst']) sound[key]=()=>notes.push(key);
  sound.heroSkillEffect(event);
  assert.deepEqual(notes,['noiseBurst','sweep','tone']);
  const point=g.shadowTarget(e);
  const screen=u=>u===point?{x:90,y:90}:{x:-500,y:-500};
  for(const reduced of [false,true]){
    const ctx=createCanvas(180,180).getContext('2d');
    art.statuses(ctx,screen,g,180,180,reduced);
    assert(ctx.getImageData(80,60,20,20).data.some((v,i)=>i%4===3 && v));
    g.s.time+=.15;
  }
}
console.log('PASS Shadow Step: eight ranks, selective pursuit, elite contact, Hawk routes, Resonant Shot, expiry, Rally, art and audio');
