'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const R = Campaign.rules;
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-8, actual + ' vs ' + expected);
const g = new Campaign('normal','ranger',()=>.9);
require('./helpers/field-opening.cjs').completeFieldOpening(g);
const z = g.zone();
z.props=[]; z.buildings=[]; g.s.party=[]; g.s.mercyTime=0;
g.blocked=()=>false;
g.line=g.clearSegment=()=>true;
Object.assign(g.hero,{x:1100,y:1500,hp:1e6,maxHp:1e6,immune:0});
const e=g.bossEnemy(g.boss('crypt'),'normal',{x:1000,y:1500});
e.aggro=true;
z.enemies=[e];
for (const form of [false,true]) {
  e.form = form ? 'true' : 'normal';
  g.s.projectiles=[];
  e.telegraph=g.buildBossAttack(e,1,g.hero,form).first;
  g.resolveAttack(e);
  assert.equal(g.s.projectiles.length,3);
  const total=1+(1.2+2*(form ? .28 : .55))/.75;
  for (const p of g.s.projectiles) close(p.damage,16*total/3);
}
e.form='normal';
const hits=[];
g.s.projectiles=[];
g.hitParty=(u,d)=>{hits.push(d);return true;};
e.telegraph=g.buildBossAttack(e,3,g.hero,false).first;
e.telegraph.arenaPatches=Array.from({length:2},()=>({x:g.hero.x,y:g.hero.y,radius:86.4}));
g.resolveAttack(e);
for(let i=0;i<80;i++) g.updateProjectiles(.05);
const impact=16*(1+(1.25+.85+1.4*.25)/.75)/4;
assert.equal(hits.length,5);
close(hits[0],impact);
for(const d of hits.slice(1)) close(d,impact/4);
close(R.attacks.mire[0].rollCoefficient,1+(.9+1.5)/.75);
for(const [species,def] of Object.entries(R.balance.companions.charmNightNative))
  close(def.multiplier,R.nightEnemyCombat[species].coefficient);
const dread=R.roomCaptains['supply-crown'].attacks;
const cone=dread[2];
close(cone.coefficient+4*(cone.floorCoefficient+cone.vaporCoefficient),1+(cone.warning+cone.recovery)/1.15);
for(const plans of [...Object.values(R.attacks),...Object.values(R.roomCaptains).map(p=>p.attacks)]) {
  for(const p of plans) {
    assert(Number.isFinite(p.coefficient) && p.coefficient>=0);
    if(p.kind==='summon') assert.equal(p.coefficient,0);
    if(p.persistent) assert(p.floorCoefficient>0);
  }
}
console.log('PASS baseline volleys, overlapping pads, vapor, summons and damage plans');
