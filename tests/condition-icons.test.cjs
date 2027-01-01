'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const Art = require('../src/prototype/hero-presentation.js');
const { createCanvas } = require('@napi-rs/canvas');
Campaign.enableRoguePlaytest();
function fixture() {
  const g = new Campaign('normal', 'rogue', () => .84);
  completeFieldOpening(g);
  Object.assign(g.zone(), {props: [], buildings: [], npcs: []});
  Object.assign(g.s, {time:30, mercyTime:0, thornHeroInitiated:true});
  Object.assign(g.hero, {x:1375, y:990, order:null});
  g.hero.skills.fill(1);
  const u = g.unit('soldier',1315,990);
  g.s.party = [u];
  const e = g.makeEnemy({species:'skeleton',name:'Skeleton',level:1,hp:99999,damage:1,gold:0,xp:0},{x:1450,y:990});
  g.zone().enemies = [e];
  return {g,u,e};
}
// Observe actual drawn rows on the receiver, including deduplication and expiry.
function marks(g,u) {
  const ctx = createCanvas(480,240).getContext('2d');
  const original = ctx.translate, rows = [];
  ctx.translate = function(x,y) {
    if (x === 137) rows.push(y);
    return original.call(this,x,y);
  };
  Art.statuses(ctx, unit=>({x:unit===u?100:310,y:110}), g,480,240);
  return rows.length;
}
{
  const {g,u,e} = fixture();
  assert(g.castRogueSkill1(e.id));
  assert.equal(marks(g,u),1);
  g.applyRogueSongBoon(u,'cadence',{basicDamage:.1,seconds:1});
  assert.equal(marks(g,u),1);
  g.s.time+=1.1;
  assert.equal(marks(g,u),1);
  assert(g.castRoguePerformance(2,e.id));
  assert(g.castRoguePerformance(4,e.id));
  assert.equal(marks(g,u),4);
  assert.equal(marks(g,g.hero),4);
  assert(e.slow>0 && g.witherHealingFactor(e)<1);
  g.s.time+=30;
  assert.equal(marks(g,u),0);
}
{
  const {g,u,e} = fixture();
  assert(g.castRoguePerformance(5,e.id,true));
  assert(g.castRoguePerformance(7,e.id));
  assert.equal(marks(g,u),3);
  u.x-=800;
  assert.equal(marks(g,u),1);
  u.x+=800;
  assert.equal(marks(g,u),3);
  g.s.time+=30;
  assert.equal(marks(g,u),0);
}
{
  const {g,u,e} = fixture();
  for(const slot of [3,6,8]) assert(g.castRoguePerformance(slot,e.id));
  assert.equal(marks(g,u),4);
}
const seen = new Set();
for (const key of ['ward','immunity','slow','dizzy','retreat-prevented','basicPower',
  'haste','recovery','mending','resistance','power','specialPower','critical','protection']) {
  const ctx = createCanvas(32,32).getContext('2d');
  Art.conditionIcon(ctx,key);
  const pixels = ctx.getImageData(0,0,32,32).data;
  assert(pixels.some(Boolean),key);
  assert(!seen.has(String(pixels)),key);
  seen.add(String(pixels));
}
console.log('PASS Rogue recipient icons, overlapping songs, field exit, re-entry and expiry');
