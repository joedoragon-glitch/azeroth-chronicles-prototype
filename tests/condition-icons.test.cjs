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
{
  const {g,e} = fixture(), h = g.hero;
  for (const slot of [2,4,8]) assert(g.castRoguePerformance(slot,e.id));
  g.applySlow(h, 2);
  g.applyWeaken(h, 2, 4);
  const before = JSON.stringify(g.snapshot());
  const rows = Art.heroStatusRows(g);
  assert.equal(rows.filter(r=>r.buff).length,5,'inspection includes hidden benefits');
  assert.equal(rows.find(r=>r.key==='weaken').stacks,2);
  assert.equal(rows.find(r=>r.key==='weaken').remaining,4);
  assert(rows.every(r=>r.remaining>0));
  Art.inspectHero(h,true);
  assert.equal(marks(g,h),0,'no duplicate compact rows');
  Art.inspectHero(h,false);
  assert.equal(marks(g,h),4,'compact cap restored');
  assert.equal(JSON.stringify(g.snapshot()),before,'inspection never changes the save');
  g.s.time+=1;
  assert.equal(Art.heroStatusRows(g).find(r=>r.key==='weaken').remaining,3);
}
{
  const {g} = fixture(), h=g.hero;
  g.applyWard(h,'first',.1,g.s.time+1);
  g.applyWard(h,'second',.2,g.s.time+4);
  g.applyRogueSongBoon(h,'quickstep',{seconds:3,move:.1,recovery:.1});
  g.applyRogueSongBoon(h,'borrowedTime',{seconds:5,specialRecovery:.1});
  const timers=()=>Object.fromEntries(Art.heroStatusRows(g).map(r=>[r.key,r.remaining]));
  assert.deepEqual(timers(),{ward:4,haste:3,recovery:5});
  g.s.time+=4;
  assert.deepEqual(timers(),{recovery:1});
  g.s.time++;
  assert.deepEqual(timers(),{});
}
{
  const ref = require('../src/prototype/skill-reference.js'), {g}=fixture();
  const icons = ref.changes(g,2,1).map(section=>section.rows.map(row=>row.condition).filter(Boolean));
  assert(icons[0].includes('slow') && icons[1].includes('dizzy'));
  assert(icons.every(keys=>keys.includes('haste') && keys.includes('recovery')));
}
console.log('PASS expanded hero rows, live timers, shared expiry and journal previews');
