'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
function scene(cls = 'paladin') {
  const g = new Campaign('normal',cls,()=>.9);
  completeFieldOpening(g);
  for (const k of ['props','buildings','npcs','enemies']) g.zone()[k] = [];
  g.s.mercyTime = 0;
  g.s.time = 30;
  g.s.party = [];
  Object.assign(g.hero,{ x:800,y:1200,immune:0 });
  const e = g.makeEnemy({species:'goblin',name:'Test',level:1,hp:1000,damage:40,xp:0,gold:0},
    {x:740,y:1200});
  g.zone().enemies.push(e);
  g.rangedSegment = g.enemyRangedLine = g.line = () => true;
  g.worldCriticalRelease = () => null;
  return {g,e};
}
function loss(ranged,roll,cls) {
  const {g,e} = scene(cls);
  let rolls = 0;
  g.rollSkillBlock = () => { rolls++; return roll; };
  g.enemyStartBasic(e,g.hero,ranged);
  if (ranged) {
    assert.equal(rolls,0);
    g.updateProjectiles(.25);
  }
  assert.equal(rolls,cls === 'paladin' ? 1 : 0);
  const blocked = cls === 'paladin' && roll < .20;
  assert.equal(g.effects.some(f=>f.type==='skillBlocked' && f.target==='hero'),blocked);
  const amount = g.hero.hp - g.targetHp(g.hero);
  assert.ok(amount > 0);
  return amount;
}
for (const ranged of [false,true]) {
  assert.ok(Math.abs(loss(ranged,.199,'paladin') * 4 - loss(ranged,.20,'paladin')) < 1e-7);
  for (const cls of ['mage','ranger']) loss(ranged,0,cls);
}
const {g,e} = scene();
assert.equal(g.basicBlockChance(g.hero),.20);
for (let i=1;i<=10;i++) {
  g.xp(g.xpRequired());
  assert.equal(Math.round(100*g.basicBlockChance(g.hero)),20+i);
}
g.rollSkillBlock = () => assert.fail('unexpected block roll');
for (const options of [null, {shape:'single'}, {shape:'area'},
  {basicAttack:true,criticalExecution:{critical:true}}])
  assert.ok(g.hitParty(g.hero,15,0,e.id,false,options));
console.log('PASS Paladin basic attack block, level growth, melee, ranged, critical and skill exclusions');

const near = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' vs '+b);
const soldier = g.unit('soldier',750,1200), archer = g.unit('archer',750,1200),
  melee = g.unit('pet',750,1200,'thorn'), ranged = g.unit('pet',750,1200,'archive');
g.s.party = [soldier,archer,melee,ranged];
for (let rank=0; rank<=5; rank++) {
  g.s.expeditionSkills.sharedTraining = rank;
  // The melee restriction applies only to the added effect of Fortitude.
  near(g.armorEffectivenessFor(g.hero),.46);
  near(g.companionInheritedHpBonus(),rank*11);
  for (const u of g.s.party) near(g.armorEffectivenessFor(u),.35+.11*rank/5);
  for (const u of [soldier,melee]) near(g.basicBlockChance(u),rank*.06);
  for (const u of [archer,ranged]) assert.equal(g.basicBlockChance(u),0);
}
g.rollSkillBlock = () => .29;
assert.equal(g.hitParty(soldier,30,0,e.id,false,{basicAttack:true}),false);
assert.equal(g.hitParty(archer,30,0,e.id,false,{basicAttack:true}),true);
assert.equal(g.skillBlocks(soldier,'single'),false);
assert.equal(g.skillBlocks(archer,'area'),true);
const campaign = new Campaign('normal','paladin',()=>.9,{succession:true});
campaign.s.expeditionSkills.sharedTraining = 5;
campaign.xp(campaign.xpRequired());
campaign.die();
assert.ok(campaign.successor('mage'));
campaign.xp(campaign.xpRequired());
const restored = Campaign.restore(campaign.snapshot(),()=>.9);
near(restored.basicBlockChance(restored.s.party.find(u=>u.type==='soldier')),.21);
assert.equal(restored.basicBlockChance(restored.hero),0);
Campaign.enableRoguePlaytest();
for (const ranged of [false,true]) {
  const {g,e} = scene('rogue');
  g.s.challenge.succession = true;
  g.s.challenge.fallen = ['paladin'];
  g.s.expeditionSkills.sharedTraining = 5;
  Object.assign(e,{ranged,aggro:true,returning:false});
  g.s.rogueCharmRng = 12345;
  assert.ok(g.cast(1,e.id,false,null,true));
  const ally = g.s.party[0];
  assert.ok(g.isCharmedCompanion(ally));
  near(g.basicBlockChance(ally),ranged ? 0 : .20);
}
console.log('PASS melee-only inheritance, all ranks, captured allies, Succession and v4 restore');
