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
const paint=()=>{drawn=[];P.statuses(ctx,u=>({x:u.x,y:u.y}),g,320,240);};
paint();
assert.deepEqual(drawn, ['×3 4s'], 'four oldest statuses, no overflow label');
e.slowStacks = 4;
paint();
assert.deepEqual(drawn, ['×4 4s'], 'refresh keeps its row');
g.concussionActive = () => false;
e.dizzy = 5;
paint();
assert.deepEqual(drawn, ['×4 4s', '×3'], 'waiting Fracture precedes new Dizzy');
g.mageSilenceActive = () => false;
paint();
assert.deepEqual(drawn, ['×4 4s', '×3', '×7'], 'waiting Weaken is next');
count = 1;
paint();
assert(drawn.includes('×1'), 'single stack visible');
count = 0;
paint();
assert.deepEqual(drawn, ['×4 4s', '×3', '×1 5s'], 'expiry admits Dizzy');
e.slow = 0;
paint();
e.slow = 2;
paint();
assert.deepEqual(drawn, ['×3', '×1 5s', '×4 2s'], 'reapplied effect joins the tail');
e.hp = 0;
const ally = { x: 70, y: 100, hp: 10 };
g.activeLivingParty = () => [ally];
for (const unit of [hero, ally]) {
  unit.slow = 3;
  paint();
  unit.dizzy = 2;
  paint();
  unit.immune = 1;
  paint();
  unit.haste = 1;
  paint();
  g.weakenState = u => ({ count: u === unit ? 2 : 0 });
  paint();
  assert.deepEqual(drawn, ['×1 3s', '×1 2s']);
  unit.slow = 0;
  paint();
  assert.deepEqual(drawn, ['×1 2s', '×2']);
  unit.dizzy = unit.immune = unit.haste = 0;
  g.weakenState = () => ({ count: 0 });
  paint();
}
console.log('PASS four status rows, FIFO promotion, refresh, expiry and bilingual labels');
