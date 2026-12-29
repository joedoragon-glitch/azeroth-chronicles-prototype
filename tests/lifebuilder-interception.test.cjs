'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

function setup(cls = 'mage') {
  const g = new Campaign('normal', cls, () => .99);
  completeFieldOpening(g);
  g.skipTutorial();
  g.s.time = 30;
  g.s.mercyTime = 0;
  g.s.companionCombatTraining = 2;
  const m = g.zone().enemies.find(e => e.captainProfile === 'vale-mason');
  g.zone().enemies = [m];
  m.aggro = true;
  const h = g.hero;
  Object.assign(h, { x: m.x - 150, y: m.y, immune: 0, hp: 500, maxHp: 500, mp: 200 });
  h.skills[0] = 1;
  h.basicCd = h.cd[0] = 0;
  const a = g.unit('archer', h.x, h.y);
  g.s.party = [a];
  g.random = () => .01;
  assert(g.startCaptainAttack(m,h));
  g.random = () => .99;
  g.resolveAttack(m);
  m.telegraph = null;
  g.admitOpeningHeroAttack(m);
  assert(g.barricadeCrossing(h,m,0));
  assert(g.rangedLine(h,m) && g.rangedSegment(h,m));
  return {g,h,m,a};
}
function finish(g,dt) {
  assert(g.s.projectiles.length);
  for (let i=0; i<100 && g.s.projectiles.length; i++) g.updateProjectiles(dt);
  assert.equal(g.s.projectiles.length,0);
}
for (const action of ['basic','skill','archer','volley']) {
  for (const blocked of [true,false]) {
    const {g,h,m,a} = setup();
    const hp = g.targetHp(m);
    if (action === 'basic' || action === 'skill') {
      assert(g.cast(1,m.id,false,null,action === 'basic'));
    } else if (action === 'archer') {
      a.skillGlobalCd = 1;
      g._tacticalPartyTargets = new Map();
      g.companionFight(a,m,g.s.party,1/60);
    } else {
      assert(g.companionUseFirstSkill(a,m));
      assert.equal(g.s.projectiles.length,3);
    }
    // A row can disappear after launch but before contact.
    if (!blocked) { g.s.hazards[0].life = .001; g.updateProjectiles(.002); }
    finish(g,.025);
    assert.equal(g.targetHp(m) === hp, blocked, action);
    assert(({basic:h.basicCd,skill:h.cd[0],archer:a.cd,volley:a.skill1Cd})[action] > 0, action);
    assert.equal(h.mp,200); // Mana is disabled. Only the normal cooldown is spent.
  }
}
console.log('PASS Mage and Archer basics, spell and volley spend resources, expiry in flight');
{
  const {g,h,m} = setup();
  const hp = g.targetHp(h);
  g.s.projectiles.push({source:'enemy',sourceId:m.id,x:m.x,y:m.y,dx:-1,dy:0,
    speed:500,life:1,damage:20,hitRadius:22,style:'arrow'});
  finish(g,.025);
  assert(g.targetHp(h) < hp);
  const from = {x:h.x-100,y:h.y};
  assert(!g.barricadeStopsShot(from,m,h,12),'a row beyond the victim cannot block an earlier hit');
  assert(g.barricadeStopsShot(from,m,m,12),'one long step crosses the row');
}
{
  const {g,h,m} = setup('ranger');
  const hp = g.targetHp(m);
  const near = g.makeEnemy({species:'goblin',name:'near',level:1,hp:200,damage:0,xp:0,gold:0},
    {x:h.x,y:h.y});
  g.zone().enemies.push(near);
  g.random = () => 0;
  assert(g.rangerGearPierce(m,4));
  g.random = () => .99;
  const shot = g.s.projectiles[0];
  finish(g,1);
  assert.deepEqual(shot.pierceFlight.touched,[near.id]);
  assert.equal(g.targetHp(m),hp);
  assert(h.cd[6] > 0);
}
console.log('PASS hostile fire, contact order and Piercing Arrow');
// A flying hawk and falling arrows resolve above the stones.
for (const skill of ['hawk','rain']) {
  const {g,h,m} = setup('ranger');
  assert(g.damage(m,1,'hero'));
  const hp = g.targetHp(m);
  if (skill === 'hawk') {
    assert(g.cast(1,m.id,true));
    assert(g.hawkAway());
  } else {
    h.rangerGearTraining.rain = 4;
    assert(g.rangerGearRain(true));
  }
  for (let i=0; i<80 && g.targetHp(m) === hp; i++) {
    g.s.time += .025;
    g.advanceHeroSkillEffects(.025);
    g.updateProjectiles(.025);
  }
  assert(g.barricadeCrossing(h,m,0));
  assert(g.targetHp(m)<hp,skill);
}
console.log('PASS Hawk Interception and Arrow Rain land over active stones');
