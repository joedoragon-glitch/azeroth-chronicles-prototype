'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

function setup(type = 'soldier') {
  const g = new C('normal','mage',()=>.9);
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
