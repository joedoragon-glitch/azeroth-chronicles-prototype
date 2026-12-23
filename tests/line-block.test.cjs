'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

function setup(type = 'soldier', heroClass = 'mage') {
  const g = new C('normal',heroClass,()=>.9);
  completeFieldOpening(g);
  for (const k of ['props','buildings','npcs','enemies']) g.zone()[k] = [];
  g.s.mercyTime = 0;
  g.line = g.clearSegment = () => true;
  g.s.time = 30;
  Object.assign(g.hero,{ x:800, y:1200, immune:0 });
  const guard = g.unit(type,650,1200,type === 'pet' ? 'crypt' : undefined);
  g.s.party = [guard];
  const enemy = (id,x) => {
    const e = g.makeEnemy({species:'goblin',name:id,level:1,hp:10000,damage:40,xp:0,gold:0},
      {x,y:1200});
    e.id = id;
    g.zone().enemies.unshift(e);
    return e;
  };
  const foe = enemy('caster',500);
  g.rollSkillBlock = () => 0;
  assert.ok(g.combatTargets().includes(guard));
  return {g,guard,foe,enemy};
}

for (const type of ['soldier','archer','pet']) {
  for (const kind of ['line','cone','dual','critical','immune']) {
    const {g,guard,foe} = setup(type);
    const cone = kind === 'cone', dual = kind === 'dual';
    if (dual) g.hero.y += 170;
    if (kind === 'immune') guard.immune = 1;
    g.resolveArea(foe,{kind:cone ? 'cone' : 'line',fromX:500,fromY:dual ? 1285 : 1200,
      x:cone ? 500 : 900,y:dual ? 1285 : 1200,angle:0,radius:450,count:dual ? 2 : 1,
      coefficient:1,criticalExecution:kind === 'critical' ? {critical:true} : null});
    assert.equal(g.targetHp(g.hero) < g.hero.hp,kind !== 'line',type+' '+kind);
    if (kind !== 'immune') assert.ok(g.targetHp(guard) < guard.hp);
  }
}
for (const kind of ['charge','pattern-charge','dread','finisher']) {
  const {g,guard,foe} = setup('pet');
  if (kind === 'dread') Object.assign(foe,{roomCaptain:true,captainProfile:'supply-crown'});
  foe.motion = {kind,charge:true,hit:[],hits:[],speed:1000,life:2,radius:55,
    target:{x:900,y:1200},coefficient:1,recovery:1,leg:0,path:[{}, {x:500,y:1200}],
    dreadMotion:kind === 'dread', cinderMotion:kind === 'finisher' ? kind : null};
  g.advanceMotion(foe,.4);
  assert.equal(foe.x,595,kind);
  assert.ok(g.targetHp(guard) < guard.hp);
  assert.equal(g.targetHp(g.hero),g.hero.hp);
  if (kind === 'pattern-charge') assert.equal(foe.motion.leg,1);
  else assert.ok(!foe.motion);
}
for (const dt of [.02,.6]) {
  const {g,foe,enemy} = setup();
  g.hero.x = 400;
  const rear = enemy('rear',640);
  g.resolveWideArcaneBeam({from:{x:400,y:1200},angle:0,reach:400,halfWidth:40,
    damage:100,zone:g.zoneId,deaths:g.s.statistics.deaths});
  for (let i=0;i<40;i++) g.advanceHeroSkillEffects(dt);
  assert.ok(g.targetHp(foe) < foe.hp);
  assert.equal(g.targetHp(rear),rear.hp);
  assert.equal(g._heroSkillEffects.length,0);
}
{
  const {g,foe,enemy} = setup();
  const pet = g.unit('pet',400,1200,'archive');
  g.s.party = [pet];
  g.companionSecondSkillUnlocked = () => true;
  const marked = enemy('marked',680);
  assert.equal(g.petSkillTargets(pet,marked,2)[0],foe);
  assert.ok(g.usePetSkill(pet,marked,2));
  assert.ok(g.targetHp(foe) < foe.hp);
  assert.equal(g.targetHp(marked),marked.hp);
}

// Aim behind a blocker. Each arm and each pulse has its own block outcome.
{
  const {g,foe,enemy} = setup('soldier','paladin');
  foe.x = 870;
  const rear = enemy('selected',960), west = enemy('west',660),
    north = enemy('north',800), south = enemy('south',800);
  north.y -= 120;
  south.y += 120;
  g.hero.skills.fill(1);
  g.hero.chargedCd.fill(0);
  let rolls = 0;
  g.rollSkillBlock = () => rolls++ === 0 ? 0 : .99;
  assert.ok(g.cast(1,rear.id,true));
  assert.equal(rolls,4);
  assert.equal(g.targetHp(rear),rear.hp);
  for (const e of [west,north,south,foe]) assert.ok(g.targetHp(e) < e.hp);
  const pulses = () => g.effects.filter(e => e.effect === 'radiant-cross');
  assert.equal(pulses()[0].arms[0].x,foe.x);
  g.s.time += .36;
  g.advanceHeroSkillEffects(.36);
  assert.equal(rolls,9);
  assert.ok(g.targetHp(rear) < rear.hp);
  assert.ok(pulses()[1].arms[0].x > rear.x);
}
{
  const {g,foe,enemy} = setup('soldier','paladin');
  foe.x = 805; // Inside all four arms.
  const others = Array.from({length:8},(_,i)=>enemy('east'+i,830+18*i));
  const f = {from:{x:800,y:1200},zone:g.zoneId,deaths:g.s.statistics.deaths,damage:40,
    angle:0,reach:190,halfWidth:35,targetId:others[7].id,admitted:[]};
  let rolls = 0;
  g.rollSkillBlock = () => { rolls++; return .99; };
  g.resolveHeroCrossPulse(f,0);
  assert.equal(f.admitted.length,8);
  assert.equal(f.admitted[0],others[7].id);
  assert.equal(rolls,8);
  foe.x = 1100;
  g.resolveHeroCrossPulse(f,1);
  assert.equal(rolls,15);
  assert.equal(g.targetHp(others[6]),others[6].hp);
}
