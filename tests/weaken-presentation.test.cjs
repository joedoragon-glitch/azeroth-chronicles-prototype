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
assert(drawn.includes('×7'),'count survives crowded status overflow');
assert(drawn.some(x=>String(x).startsWith('+')),'overflow budget retained');
count=1;paint();assert(drawn.includes('×1'),'single stack visible');
count=0;paint();assert(!drawn.includes('×1')&&!drawn.includes('×7'),'expired icon absent');
console.log('PASS Weaken status overflow, expiry and bilingual labels');
