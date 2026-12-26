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
  g.s.quests['quest-tutorial-board'].paid = true;
  d['npe:v1:cellarReturn'] = true;
  assert(!stair(g));
  delete d['npe:v1:cellarReturn'];
  d['npe:v1:observerIntro'] = true;
  assert(!stair(g));
  delete d['npe:v1:observerIntro'];
  assert(stair(g));
  g.s.quests['quest-tutorial-board'].paid = false;
  g.skipTutorial();
  assert(stair(g));
}
for (const cls of ['mage','ranger','paladin','rogue']) {
  let g = new Campaign('normal',cls,()=>0.45);
  g.s.party = [g.unit('soldier',0,0),g.unit('archer',0,0)];
  g.enter(cellar);
  g.treasuryRecoveryState('vale').captainVictories = 1;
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
  g.treasuryRecoveryState('vale').captainVictories = 1;
  g.enter(cellar);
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
}
console.log('PASS EN/ES map, Interact and scene transition in both directions');
