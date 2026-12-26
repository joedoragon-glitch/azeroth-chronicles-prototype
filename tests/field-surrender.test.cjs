'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const Presentation = require('../src/prototype/hero-presentation');
Campaign.enableRoguePlaytest();
function fixture(mode='normal', heroClass='paladin', form='ringleader') {
  const c = new Campaign(mode, heroClass, () => 0.91);
  c.enter('vale');
  const z = c.zone();
  c.s.valeFieldAwakened = c.s.thornHeroInitiated = true;
  c.s.mercyTime = 0;
  c.s.time = 40;
  const origin = {x: 1480.4662592476313, y: 1879.916330279588};
  const hero = {x:1329.085439547848,y:1791.1233944446767};
  z.props = []; // terrain-only controlled positive/negative cases
  Object.assign(c.hero, hero, {immune:0, order:null});
  if (heroClass === 'rogue')
    c.s.party = [c.unit('soldier', hero.x-25, hero.y), c.unit('archer', hero.x-10, hero.y+20)];
  for (const u of c.s.party) Object.assign(u, {x:hero.x-20,y:hero.y,active:true,order:null});
  const e = c.makeEnemy({name:'Goblin '+form,species:'goblin',form,level:3,hp:400,damage:1,gold:7,xp:15},origin);
  c.configureEnemy(e,0);
  if (form === 'ringleader') e.ringleaderHealthVersion=3;
  z.enemies=[e];
  c.zone=()=>z;
  assert(c.damage(e,8,'hero'), 'native damage legally starts fight');
  assert(e.heroParticipated,'hero must actually participate');
  return {c,z,e};
}
function escape(c,e,blocked=true) {
  if(blocked) c.zone().props=[{id:'synthetic-obstruction',x:e.x+25,y:e.y+15,r:55}];
  c._tacticalRegroups=new Map([[e.id,{phase:'escape',anchor:{x:e.x,y:e.y},fleeRemaining:5.5,seekDelay:100,stalled:1.75}]]);
  c.s.time+=0.1;
  return c.tacticalAdvanceRogueRegroup(e,c.hero,.1,true);
}
for (const mode of ['normal','nightmare']) for (const form of ['normal','ringleader']) {
  const {c,z,e}=fixture(mode,'paladin',form);
  e.hp=e.maxHp*.2;
  const hp=e.hp, kills=c.s.statistics.kills, loot=c.s.loot.length;
  const q=c.questDefs().find(q=>q.region==='vale'&&q.kind==='patrol');
  const before=q?c.s.quests[q.id].count:0;
  c.s.heroTarget=e.id;
  assert(c.tacticalRogueOutnumbered(e));
  assert(escape(c,e));
  assert(e.surrendered&&e.neutral&&e.deathPaid&&!e.aggro&&!e.returning);
  assert.equal(e.hp,hp,'surrender is not death or full healing');
  assert.equal(e.hpTarget,undefined,'no pending roll after surrender');
  assert.equal(c.s.statistics.kills,kills,'no false kill statistic');
  assert.equal(c.s.loot.length,loot+1,'ordinary reward paid exactly once');
  if(q) assert.equal(c.s.quests[q.id].count,before+1,'patrol progression counts resolved combat');
  assert.equal(c.s.heroTarget,null);
  assert.equal(c.damage(e,100,'hero'),false,'neutral target cannot be hit');
  assert.equal(c.engage(e,true),false,'neutral target cannot reengage');
  assert.equal(c.tacticalSurrender(e),false,'cannot pay twice');
  c.kill(e);
  assert.equal(c.s.loot.length,loot+1,'paid receipt protects duplicate reward');
  c.updateEnemies(.1);
  assert.equal(e.hp,hp);
  assert(c.notices.some(n=>n.text.includes('Surrendered')));
  const prior=c.snapshot();
  const stale=prior.zones.vale.enemies.find(u=>u.id===e.id);
  stale.hpTarget=hp-1;
  stale.hpRollLeftAt=prior.time;
  const restored=Campaign.restore(prior,()=>.91);
  const saved=restored.s.zones.vale.enemies.find(u=>u.id===e.id);
  assert.equal(saved.hpTarget,undefined);
  assert.equal(saved.hpRollLeftAt,undefined);
  assert(saved?.surrendered&&saved.neutral&&saved.deathPaid&&saved.hp===hp,'v4 round trip retains neutral flag');
}
{
  const {c,e}=fixture();
  const hp=e.hp;
  assert.equal(escape(c,e),false,'healthy blocked foe returns to defense');
  assert.equal(c.tacticalRogueRegroup(e).phase,'defend');
  assert(!e.neutral&&!e.returning&&e.hp===hp);
}
{
  const {c,e}=fixture();
  e.hp=e.maxHp*.2;
  c.s.party=[];
  assert.equal(escape(c,e),false,'wounded alone against one opponent not automatic surrender');
  assert(!e.neutral);
}
{
  const {c,e}=fixture();
  e.hp=e.maxHp*.2;
  c.hero.x=e.x-501;c.hero.y=e.y;
  assert(escape(c,e,false));
  assert(e.returning&&!e.surrendered,'actual separation retains normal escape reset');
}
for(const flags of [{type:'boss'},{captain:true},{roomCaptain:true},{fieldCaptain:true},
  {guard:true},{summon:true},{mini:'site'},{nightOnly:true},{arenaFixture:true}]) {
  const {c,e}=fixture();
  Object.assign(e,flags,{hp:e.maxHp*.2});
  assert(!c.tacticalSurrender(e),'protected actor must not surrender: '+JSON.stringify(flags));
}
// A pending candidate must be resumed, never overwritten by the first failed ally.
{
  const {c,e}=fixture();
  c._tacticalRegroups=new Map([[e.id,{phase:'thinking'}]]);
  const a={id:'first'}, b={id:'second'};
  c.tacticalRegroupGroups=()=>[{members:[a,b]}];
  const calls=[];
  c.tacticalBeginRogueRegroup=(_e,ally)=>{
    calls.push(ally.id);
    if(ally===a)return false;
    return calls.filter(id=>id===b.id).length===1?null:true;
  };
  assert.equal(c.tacticalSeekRogueSupport(e,4),null);
  assert.equal(c.tacticalSeekRogueSupport(e,4),true);
  assert.deepEqual(calls,['first','second','second']);
}
// The status owner is invoked by both the Canvas and Pixi overlay renderer.
// Test the actual shared paint call, including the neutral-only marker.
{
  const e={id:'enemy-flag',hp:25,neutral:true,surrendered:true,x:100,y:100};
  const strokes=[];
  const ctx=new Proxy({strokeStyle:'',stroke(){strokes.push(this.strokeStyle)}},{
    get(o,k){return k in o?o[k]:(()=>{});}
  });
  const game={hero:{x:10,y:10},s:{time:40},zoneId:'vale',
    zone:()=>({enemies:[e]}),activeLivingParty:()=>[],mageSilenceActive:()=>false};
  Presentation.statuses(ctx,p=>p,game,300,300);
  assert(strokes.includes('#ffffff'),'white flag is painted on a living neutral');
  strokes.length=0;
  delete e.surrendered;
  game.rogueEnemySilenced=()=>false;game.rogueEnemyWithered=()=>false;
  Presentation.statuses(ctx,p=>p,game,300,300);
  assert(!strokes.includes('#ffffff'),'ordinary neutral not falsely marked surrendered');
}
// Generated elite cohort completes without losing a nearby living surrender.
{
  const {c,z,e}=fixture();
  e.hp=e.maxHp*.2;e.eliteKey='goblin';
  c.s.pending.goblin={kind:'mob',zone:'vale',active:true,count:1,base:{...e},delay:0};
  const add=c.makeEnemy({name:'Called guard',species:'goblin',level:1,hp:100,damage:1,gold:0,xp:0},
    {x:e.x+30,y:e.y});
  Object.assign(add,{summon:true,owner:e.id,rogueEmergencyReinforcement:true,guard:true,aggro:true});
  z.enemies.push(add);
  // Force clear numerical advantage even with one nearby reinforcement.
  assert(escape(c,e));
  assert(e.surrendered);
  assert(!z.enemies.some(u=>u.owner===e.id&&u.hp>0),'owned reinforcement retired');
  c.updateElites(.1);
  assert(!c.s.pending.goblin,'surrender resolves generated cohort');
  assert(z.enemies.includes(e),'white flag remains nearby');
  Object.assign(c.hero,{x:100,y:100});
  for(const u of c.s.party)Object.assign(u,{x:100,y:100});
  c.updateElites(.1);
  assert(!z.enemies.includes(e),'distant generated surrender can retire without unbounded save history');
}
// Native pack renewal must neither revive a surrender near the party nor
// permanently prevent the original pack from returning on its normal cycle.
{
  const {c,z,e}=fixture('normal','paladin','normal');
  e.hp=e.maxHp*.2;e.pack='surrender-fixture';
  assert(escape(c,e));
  assert(e.surrendered);
  z.packTimers[e.pack]=59.99;
  c.updatePacks(.1);
  assert(e.surrendered&&e.neutral,'no hostile revival within view');
  Object.assign(c.hero,{x:100,y:100});
  for(const u of c.s.party)Object.assign(u,{x:100,y:100});
  z.packTimers[e.pack]=59.99;
  c.updatePacks(.1);
  assert(!e.surrendered&&!e.neutral&&!e.deathPaid&&e.hp===e.baseHp,
    'normal offscreen renewal begins a new encounter');
}

console.log('PASS trapped field surrender, reward/save/exclusion, decision ledger and shared white flag');
