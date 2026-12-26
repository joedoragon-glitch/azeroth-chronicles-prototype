'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const cellar = 'side-vale-cellars';
const stair = g => g.visibleNPCs().find(n => n.passage);
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
Campaign.enableRoguePlaytest();
{
  const g = new Campaign('normal','mage',()=>0.45);
  g.enter(cellar);
  assert(!stair(g));
  const d = g.s.discovered;
  d['npe:v1:enabled'] = d['npe:v1:guidedSequence'] = true;
  g.enter('supply-vale');
  const captain = g.treasuryCaptain(g.zone(), g.treasuryRecoverySite());
  Object.assign(g.hero,g.safe(captain.x+60,captain.y));
  captain.hp = 1;
  g.s.mercyTime = 0;
  assert(g.damage(captain,10000,'hero',{piercing:true}));
  g.rollHp(captain,1,true);
  assert.equal(g.s.treasuryRecovery.vale.captainVictories,1);
  g.enter(cellar);
  assert(!stair(g));
  assert(g.visibleNPCs().some(n=>n.kind==='critical-codex'));
  assert(!g.mapDestinations().some(n=>n.lockedOrchard || n.passage));
  assert(!g.notices.some(n=>n.text.includes('key opens')));
  Object.assign(g.hero,{x:325,y:115});
  assert(!g.breakOrchardDoor());
  g.skipTutorial();
  assert(!stair(g));
  g.enter('crypt');
  assert(!stair(g) && !g.breakOrchardDoor());
}
function train(g,lesson) {
  g.s.rescued.thorn = true;
  g.hero.gold = 2000;
  if (!g.skillLevel(lesson)) assert(g.learn(lesson,'thorn'));
  assert(!g.orchardStrike());
  assert(g.upgrade(lesson,'thorn'));
  assert(g.orchardStrike());
}
for (const id of [2,9,10]) {
  const g = new Campaign('normal','ranger',()=>.45);
  g.enter(cellar);
  train(g,id);
  assert(!g.breakOrchardDoor());
  Object.assign(g.hero,{x:325,y:115});
  assert(g.breakOrchardDoor());
  assert.equal(g.effects.at(-1).charged,id>8);
}
for (const cls of ['mage','ranger','paladin','rogue']) {
  let g = new Campaign('normal',cls,()=>0.45);
  g.s.party = [g.unit('soldier',0,0),g.unit('archer',0,0)];
  g.enter(cellar);
  train(g,cls==='mage'?2:1);
  Object.assign(g.hero,{x:325,y:115});
  const before = [g.hero.gold,g.hero.xp,g.notices.length];
  assert(g.breakOrchardDoor());
  assert(!g.breakOrchardDoor());
  assert.deepEqual(before,[g.hero.gold,g.hero.xp,g.notices.length]);
  assert.equal(g.effects.at(-2).type,'heroSkillCast');
  for (const id of ['crypt',cellar,'crypt',cellar]) {
    const n = stair(g);
    assert.equal(n.passage,id);
    assert(g.route(g.hero,n).length || distance(g.hero,n)<115);
    Object.assign(g.hero,{x:n.x,y:n.y});
    assert(g.interact(n));
    assert.equal(g.zoneId,id);
    assert(!g.interact(n));
    const start = {x:g.hero.x,y:g.hero.y};
    assert.deepEqual(start,n.landing);
    assert.equal(g.zone().enemies.length,id==='crypt'?11:6);
    assert(g.zone().enemies.every(e=>distance(start,e)>=660));
    assert([g.hero,...g.activeLivingParty()].every(u=>!g.blocked(u.x,u.y,id,g.actorRadius(u))));
    assert(g.route(start,g.zone().npcs.find(e=>e.kind==='exit')).length);
    for(let i=0;i<110;i++){
      g.tick(.05,{x:0,y:i>=100?1:0});
      assert(!Campaign.rules.movementBasicClasses[cls] || !g.castMovementBasic());
      assert(!g.zone().enemies.some(e=>e.aggro));
    }
    assert(distance(start,g.hero)>=145);
    g = Campaign.restore(JSON.parse(JSON.stringify(g.snapshot())),()=>0.45);
    assert.equal(g.zoneId,id);
    assert.equal(g.visibleNPCs().filter(e=>e.passage).length,1);
    assert.equal(g.zone().npcs.filter(e=>e.kind==='exit').length,1);
  }
}
console.log('PASS Scornfang, guided opening, skip, both stair landings, four classes, repeat travel and v5 reload');
const { shell } = require('./helpers/production-shell.cjs');
for (const language of ['en','es']) {
  const {scope, elements, frame} = shell(language);
  const g = scope.Prototype.game;
  g.skipTutorial();
  g.enter(cellar);
  function inspect(n) {
    Object.assign(g.hero,{x:n.x,y:n.y});
    scope.Prototype.closeMenu();
    elements.get('touch-interact-button').click();
  }
  function hit() {
    inspect(g.orchardStair());
    const buttons = elements.get('modal-actions').children;
    buttons.find(b=>b.textContent.includes(language==='es'?'Darle un golpe':'Hit the door')).click();
  }
  hit();
  assert(elements.get('modal-description').textContent.includes(language==='es'?'entrenar':'training'));
  train(g,1);
  hit();
  assert(stair(g));
  for (const [i,id] of ['crypt',cellar].entries()) {
    const door = g.mapDestinations().find(n=>n.passage);
    assert(g.navigationTarget(door));
    Object.assign(g.hero,{x:door.x,y:door.y});
    scope.Prototype.closeMenu();
    elements.get('touch-interact-button').click();
    assert.equal(g.zoneId,id);
    frame(80+i*80);
    assert(!scope.Prototype.sceneLoading);
  }
  const found = new Set();
  for (const id of [cellar,'crypt','supply-vale']) {
    g.enter(id);
    for (const n of g.visibleNPCs().filter(n=>n.orchardRecord)) {
      const approach = g.navigationTarget(n);
      assert(approach && !g.blocked(approach.point.x,approach.point.y,id,14));
      inspect(approach.point);
      assert(g.s.discovered['vale:orchard-read:'+n.orchardRecord],n.name);
      assert(elements.get('modal-description').textContent.length>60);
      found.add(n.orchardRecord);
    }
  }
  assert.equal(found.size,6);
  const restored = Campaign.restore(g.snapshot());
  for(const key of found) assert(restored.s.discovered['vale:orchard-read:'+key]);
}
console.log('PASS EN/ES map, Interact and scene transition in both directions');
