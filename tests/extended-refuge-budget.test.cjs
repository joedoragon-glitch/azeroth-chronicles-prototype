'use strict';
const assert=require('node:assert/strict');
const C=require('../src/prototype/engine');
const c=new C('normal','paladin',()=>.91);
c.enter('vale');
c.s.time=40;
c.s.valeFieldAwakened=c.s.thornHeroInitiated=true;
const z=c.zone();
const origin={x:868,y:1541};
const candidates=[{x:1480,y:1879},{x:1315,y:1630},{x:1035,y:1450},
  {x:1400,y:2100},{x:650,y:2000}];
const start=c.safe(origin.x,origin.y,'vale');
const refuge=c.safe(650,2200,'vale');
const add=(p)=>c.makeEnemy({species:'goblin',name:'route probe',level:3,
  hp:400,damage:1,gold:0,xp:0},p);
const a=add(start), b=add({x:start.x+10,y:start.y}), far=add(refuge);
for (const e of [a,b]) {e.aggro=true;e.fightStart=1;}
Object.assign(c.hero,{x:start.x+70,y:start.y,level:5});
c.s.party=[c.unit('soldier',start.x+55,start.y),c.unit('archer',start.x+50,start.y+15)];
z.enemies=[a,b,far];c.zone=()=>z;
c._tacticalRegroups=new Map([[a.id,{phase:'thinking'}],[b.id,{phase:'thinking'}]]);
assert(c.tacticalNeedsMoreSupport(a));
const originalRoute=c.route.bind(c), originalBlocked=c.blocked.bind(c);
let probes=0;
c.blocked=(...args)=>{probes++;return originalBlocked(...args);};
const baseline=originalRoute(a,far.home);
const baselineProbes=probes;
assert(baseline.length,'native Vale fixture must have reachable distant refuge');
let syncCalls=0;
c.route=()=>{syncCalls++;throw Error('extended selection used synchronous route');};
let maxProbes=0, pending=0, ticks=0, doneA=null,doneB=null;
for(;ticks<4000&&(doneA===null||doneB===null);ticks++){
  c.s.time+=.05;probes=0;
  if(doneA===null)doneA=c.tacticalBeginExtendedRetreat(a);
  if(doneB===null)doneB=c.tacticalBeginExtendedRetreat(b);
  if(doneA===null||doneB===null)pending++;
  maxProbes=Math.max(maxProbes,probes);
}
assert.equal(syncCalls,0);
assert.equal(doneA,true,'native reachable distant route eventually selected');
assert.equal(doneB,true,'second actor eventually selects actual living refuge');
assert.equal(c.tacticalRogueRegroup(a).allyId,far.id);
assert.equal(c.tacticalRogueRegroup(b).allyId,far.id);
assert(maxProbes<=c.routePlanningLimits().terrainProbesPerTick+750,
  'global probe budget plus bounded first-leg revalidation');
console.log('EXTENDED_ROUTE_COST '+JSON.stringify({baselineProbes,maxProbes,pending,ticks,baselineWaypoints:baseline.length,syncCalls}));
// Deterministic pending vs exhausted contract independent of hardware timing.
{
 const x=add(start);
 x.aggro=true;x.fightStart=2;z.enemies=[x,far];
 c._tacticalRegroups.set(x.id,{phase:'thinking'});
 let count=0;
 c.advanceBudgetedRoute=(_a,d,_mode,plan)=>{
   count++;
   return count===1?{pending:true,state:{origin:{...start},target:{...d}}}:
      {pending:false,path:[],state:null};
 };
 assert.equal(c.tacticalBeginExtendedRetreat(x),null);
 c.s.time+=.1;
 assert.equal(c.tacticalBeginExtendedRetreat(x),null);
 c.s.time+=.1;
 assert.equal(c.tacticalBeginExtendedRetreat(x),false);
 assert.equal(count,2);
}
console.log('PASS budgeted extended refuge selection, shared budget, pending/exhausted and living refuge');
