'use strict';
// Exercise the common Canvas/Pixi status painter with an instrumented context.
const assert = require('node:assert/strict');
const P = require('../src/prototype/hero-presentation.js');
const A = require('../src/prototype/archive.js');
for (const label of ['Weaken stacks','Weaken duration','Area hit / radial knockback',
  'Oath Strike: wider damage and radial knockback','Last Bastion: bigger blast, party healing over 5s, ward and partial cleanse'])
  assert(A.translateArchiveLabel(label) !== label, label + ' translated');
let count = 7;
const e = {id:'foe',hp:10,x:100,y:100,slow:4,slowStacks:3,tauntUntil:110,fractureUntil:110,type:'boss'};
const hero = {id:'hero',hp:10,x:150,y:100};
const g = {s:{time:100},hero,zoneId:'vale',zone:()=>({enemies:[e]}),activeLivingParty:()=>[],
  concussionActive:u=>u===e,mageSilenceActive:u=>u===e,rogueEnemySilenced:()=>false,
  rogueEnemyWithered:()=>false,fractureState:()=>({count:3}),weakenState:u=>({count:u===e?count:0})};
let drawn = [];
const ctx = new Proxy({fillText:t=>drawn.push(t)},{get:(o,k)=>k in o?o[k]:(()=>{})});
ctx.fillRect = ctx.roundRect = () => assert.fail('no status label background');
const paint=()=>{drawn=[];P.statuses(ctx,u=>({x:u.x,y:u.y}),g,320,240);};
paint();
assert.deepEqual(drawn, ['×3'], 'four oldest statuses, no overflow label');
e.slowStacks = 4;
paint();
assert.deepEqual(drawn, ['×4'], 'refresh keeps its row');
g.concussionActive = () => false;
e.dizzy = 5;
paint();
assert.deepEqual(drawn, ['×4', '×3'], 'waiting Fracture precedes new Dizzy');
g.mageSilenceActive = () => false;
paint();
assert.deepEqual(drawn, ['×4', '×3', '×7'], 'waiting Weaken is next');
count = 1;
paint();
assert(drawn.includes('×1'), 'single stack visible');
count = 0;
paint();
assert.deepEqual(drawn, ['×4', '×3', '×1'], 'expiry admits Dizzy');
e.slow = 0;
paint();
e.slow = 2;
paint();
assert.deepEqual(drawn, ['×3', '×1', '×4'], 'reapplied effect joins the tail');
e.hp = 0;
const ally = { x: 70, y: 100, hp: 10 };
g.activeLivingParty = () => [ally];
for (const unit of [hero, ally]) {
  unit.slow = 3;
  paint();
  unit.dizzy = 2;
  paint();
  unit.immune = 1;
  g.masonRooted = u => u === unit;
  paint();
  unit.haste = 1;
  g.concussionActive = u => u === unit;
  paint();
  g.weakenState = u => ({ count: u === unit ? 2 : 0 });
  paint();
  assert.deepEqual(drawn, ['×1', '×1']);
  unit.slow = 0;
  paint();
  assert.deepEqual(drawn, ['×1', '×2']);
  unit.dizzy = unit.immune = unit.haste = 0;
  g.concussionActive = g.masonRooted = () => false;
  g.weakenState = () => ({ count: 0 });
  paint();
}
// Four buffs and four debuffs fit simultaneously, with no text over the actor.
Object.assign(hero, { x: 155, slow: 2, dizzy: 3, immune: 1, haste: 1 });
g.tacticalHidden = g.activeWard = g.masonRooted = g.concussionActive = u => u === hero;
const colors = [], labels = [];
ctx.fill = () => colors.push(ctx.fillStyle);
ctx.stroke = () => colors.push(ctx.strokeStyle);
ctx.fillText = (text, x) => labels.push([text, x]);
paint();
assert(colors.includes('#fff6a3') && colors.includes('#a2e6ee'), 'buffs keep their own rows');
assert.equal(labels.length, 2);
assert(labels.every(([, x]) => x < hero.x - 37), 'debuff text extends left');
g.tiredStacks = () => 2;
g.masonRooted = g.concussionActive = () => false;
paint();
assert(labels.some(([text]) => text === '2'), 'Tired keeps its count');
console.log('PASS four status rows, FIFO promotion, refresh, expiry and bilingual labels');
