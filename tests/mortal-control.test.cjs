'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
function scene(cls = 'paladin') {
  const g = new C('normal', cls, () => 0.95);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  Object.assign(g.hero, {x:500,y:1200,order:null});
  g.zone().enemies = [];
  g.s.party = [];
  return g;
}
function mob(g) {
  const e = g.makeEnemy({species:'goblin',name:'Patient',level:1,hp:100,damage:0,gold:0,xp:0},{x:570,y:1200});
  g.zone().enemies.push(e);
  return e;
}
C.enableRoguePlaytest();
function mortal(g) {
  const e=mob(g);
  e.aggro=true;
  assert(g.damage(e,2000));
  assert(e.hp>0 && e.hpTarget===0);
  return e;
}
function fly(g) {
  for(let i=0;i<15;i++) g.updateProjectiles(.02);
}
for(const cls of ['mage','ranger','paladin']) {
  for(const other of [true,false]) {
    const g=scene(cls), e=mortal(g), live=other && mob(g);
    g.hero.skills.fill(1);
    g.rollSkillBlock=()=>.99;
    const slot=cls==='paladin'?1:2;
    if(cls==="ranger")g.hero.rangerLevels[g.skillLesson(slot,false)]=1;
    assert(g.cast(slot,e.id,false),cls);
    const victim=cls==='ranger'?e:(live||e);
    assert.equal(g.s.projectiles[0].target,victim.id);
    fly(g);
    assert(cls==='paladin'?g.concussionActive(live||e):cls==='ranger'?g.shadowPinned(victim):victim.slow>0,cls);
    assert.equal(e.hpTarget,0);
    assert.equal(e.hp,100);
  }
}
for(const charged of [false,true]) {
  const g=scene('rogue'), e=mortal(g), live=mob(g);
  g.hero.skills.fill(1);
  assert(g.cast(5,e.id,charged));
  g.tickRogueStations();
  for (const victim of [live,e]) assert(victim[charged?'dizzy':'slow']>0);
  assert.equal(e.hpTarget,0);
}
{
  const g=scene(), e=mortal(g), pet=g.unit('pet',520,1200,'mire');
  g.s.party=[pet];
  g.rollSkillBlock=()=>.99;
  pet.skill1Cd=pet.skillGlobalCd=0;
  assert(g.recallParty());
  g.updateParty(.05);
  assert(!e.dizzy);
  g.recallParty();
  g.updateParty(.05);
  assert(e.dizzy>0 && e.hpTarget===0,'in-place pet control');
}
{
  const g=scene(), h=g.hero, e=mob(g);
  g.hitParty(h,1e6,0,null,true);
  const fatal=g._fatalHits.get(h);
  g.s.hazards.push({kind:'circle',x:h.x,y:h.y,radius:100,tick:0,life:2,slow:true,damage:5,sourceId:e.id});
  g.updateProjectiles(.05);
  assert(h.slow>0);
  assert.equal(g._fatalHits.get(h),fatal);
  assert.equal(h.hpTarget,0);
  assert(!g.hitParty(h,1));
  Object.assign(e,{nightOnly:true,species:'wraith',aggro:true,specialCd:0});
  assert(g.tryMortalControl(e,g.combatTargets()));
  assert.equal(e.telegraph.nightSkill,'drain');
}
{
  const g=scene(), h=g.hero, boss=g.bossEnemy(g.boss('thorn'),'normal',{x:570,y:1200});
  g.zone().enemies=[boss];
  g.admitOpeningHeroAttack(boss);
  Object.assign(boss,{aggro:true,cd:0,basicCd:0});
  g.hitParty(h,1e6,0,null,true);
  const ally=g.unit('soldier',530,1200);
  g.s.party=[ally];
  assert(!g.tryMortalControl(boss,g.combatTargets()),'prefer a surviving party member');
  g.hitParty(ally,1e6,0,null,true);
  assert(!g.startAttack(boss,h,0),'do not initiate a damage-only cone');
  g.updateEnemies(.02);
  assert.equal(boss.telegraph?.index,2,'only the control line is eligible');
  g.resolveAttack(boss);
  assert(h.dizzy>0 && h.hpTarget===0);
}
{
  const g=scene('mage'), e=mortal(g);
  g.hero.skills.fill(1);
  assert(!g.cast(1,e.id,false,null,true),'no automatic basic');
  assert(!g.cast(7,e.id,false),'no damage-only chain');
  assert(!g.damage(e,5,'hero',{area:true}));
  assert(g.cast(2,e.id,false));
  g.rollSkillBlock=()=>0;
  e.immune=1;
  fly(g);
  assert(!e.slow,'immunity still applies');
}
{
  const g=scene('rogue'), e=mortal(g);
  g.hero.skills.fill(1);
  assert(!g.cast(8,e.id,false),'unmodified Finale only damages foes');
  assert(g.cast(5,e.id,false));
  g.tickRogueStations();
  assert(e.slow>0);
}
{
  const g=scene('rogue'), creature=mob(g);
  // Blinding Dust now grants cover. Use a species with a slowing projectile.
  creature.species='mireling';
  creature.ranged=true;
  creature.aggro=true;
  g.s.rogueCharmRng=12345;
  assert(g.cast(1,creature.id,false,null,true));
  const u=g.s.party.at(-1);
  assert(g.isCharmedCompanion(u));
  g.zone().enemies=[];
  const e=mortal(g);
  Object.assign(u,{x:520,y:1200,skillGlobalCd:0,skill1Cd:0,hpTarget:0});
  g.rollSkillBlock=()=>.99;
  g.updateParty(.05);
  fly(g);
  assert(e.slow>0 && e.hpTarget===0,'Charmed control projectile');
}
{
  const g=scene(), e=mortal(g), archer=g.unit('archer',520,1200);
  g.s.party=[archer];
  archer.hpTarget=0;
  g.s.expeditionRank=C.rules.companionSkills.veteran.expeditionRank;
  g.rollSkillBlock=()=>.99;
  archer.skill1Cd=archer.skillGlobalCd=0;
  g.updateParty(.05);
  fly(g);
  assert(g.activeArmorBreak(e)?.percent===20 && e.hpTarget===0,'veteran covering shot');
}
{
  const g=scene(), e=mortal(g), live=mob(g), pet=g.unit('pet',520,1200,'thorn');
  live.aggro=true;
  g.s.party=[pet];
  g.s.companionCombatTraining=2;
  g.rollSkillBlock=()=>.99;
  pet.skill2Cd=pet.skillGlobalCd=0;
  assert(g.usePetSkill(pet,live,2));
  assert(e.dizzy>0 && live.dizzy>0 && e.hpTarget===0,'Tripwire overlaps both enemies');
}
for (const [slot, charged] of [[6, false], [6, true], [7, false], [7, true]]) {
  const g = scene('mage'), e = mortal(g);
  g.hero.skills.fill(1);
  g.skillBlocks = () => false;
  if (slot === 7) assert(g.cast(8, null, false));
  assert(g.cast(slot, e.id, charged));
  assert.equal(g.targetHp(e), 0);
  if (slot === 7) assert.equal(e.dizzyStacks, 1);
  else {
    assert(!e.dizzy);
    if (charged) assert.equal(g.witherHealingFactor(e), 0.7);
    else assert(g.weakenState(e));
  }
}
// Control travels in both directions without adding damage or resetting the roll.
{
  const g=scene('ranger'), h=g.hero, e=mortal(g);
  h.rangerLevels[g.skillLesson(7,true)]=1;
  g.hitParty(h,1e5,0,null,true);
  g.rollSkillBlock=()=>.99;
  assert(g.cast(7,e.id,true));
  fly(g);
  assert(g.activeArmorBreak(e) && e.hpTarget===0);
  assert(g.hitParty(h,200,0,e.id,false,{shape:'single',control:true}));
  g.applySlow(h,2);
  assert(h.slow>0 && h.hpTarget===0);
  assert(!g.hitParty(h,200));
  assert(h.hpDebt > 0);
  g.healHp(h,h.hpDebt + 10);
  assert(h.slow>0 && g.targetHp(h)===10);
}
{
  const g=scene(), e=mortal(g), h=g.hero;
  e.x=h.x+30;
  e.cd=0;
  g.enemyParallelBasic(e,h);
  assert(e.cd>0 && g.targetHp(h)<h.maxHp,'a dying monster can attack');
  assert(!g.damage(e,99,'hero',{automaticBasic:true}));
}
console.log('PASS mortal control targeting, status contact and damage exclusion');
