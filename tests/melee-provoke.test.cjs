'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
Campaign.enableRoguePlaytest();
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
function scene(cls='ranger', type='soldier') {
  const g = new Campaign('normal',cls,()=>.9), z = g.zone();
  require('./helpers/field-opening.cjs').completeFieldOpening(g);
  for (const key of ['props','buildings','nodes','npcs','enemies']) z[key]=[];
  Object.assign(g.hero,{x:1000,y:1500});
  g.s.mercyTime=0;
  g.blocked=()=>false; g.line=g.clearSegment=()=>true;
  const u=g.unit(type,1210,1500,'thorn');
  u.hp=u.maxHp*.1;
  const e=g.makeEnemy({species:'goblin',level:1,name:'Pursuer',damage:1,hp:10000,xp:0,gold:0},
    {x:1050,y:1500});
  e.aggro=true; e.fightStart=0;
  z.enemies=[e];
  g.s.party=[u];
  const step=()=>{g.s.time+=.05; g.updateParty(.05);};
  return {g,z,u,e,step};
}
for (const cls of ['ranger','mage','rogue']) {
  const {g,u,e,step}=scene(cls,cls==='mage'?'pet':'soldier');
  const other=g.unit('soldier',1250,1500);
  g.s.party.unshift(other);
  g.s.squadDoctrine='focus';
  g.updateEnemies(.05);
  assert(g._heroPursuers.has(e),cls);
  const hp=g.targetHp(e);
  step();
  assert.equal(g.provokeTarget(e)?.id,u.id,cls);
  assert.equal(g.targetHp(e),hp);
  assert.equal(u.provokeCd,cls === 'mage' ? 6 : 5);
  assert.equal(other.provokeCd,0);
  const hits=[];
  g.enemyStartBasic=(mob,target)=>{hits.push(target.id);return true;};
  e.cd=0; u.x=1090;
  g.updateEnemies(.05);
  assert.deepEqual(hits,[u.id]);
  step();
  assert.equal(other.provokeCd,0);
  g.s.time+=4;
  assert.equal(g.provokeTarget(e),null);
  g.recallParty();
  step();
  assert(!g._intercepts.size);
}
{
  const {g,u,e,step}=scene('rogue');
  Object.assign(e,{x:1400,ranged:true,shotRange:400});
  u.x=880;
  g.updateEnemies(.05);
  step();
  assert.equal(g._intercepts.get(u)?.id,e.id);
  assert.equal(u.provokeCd,0);
  assert(g.companionPursuitRouteAllowed(u,[e],55,e));
  for(let i=0;i<30 && !u.provokeCd;i++) step();
  assert.equal(g.provokeTarget(e)?.id,u.id);
  g.recallParty();
  assert(!g.provokeTarget(e));
  step();
  assert(!g._intercepts.size);
  g.recallParty();
  assert(!g.companionPursuitRouteAllowed(u,[e],55,e));
}
{
  const {g,u,e,step}=scene('paladin');
  g.updateEnemies(.05);
  step();
  assert(u.x<1210);
  assert(!u.provokeCd);
  u.x=1010;
  step();
  assert(u.skill1Cd>0,'critical Paladin escort uses Power Strike');
}
{
  const {g,u,z,step}=scene();
  const b=g.bossEnemy(g.boss('thorn'),'normal',{x:1050,y:1500});
  b.aggro=true; z.enemies=[b];
  assert(g.startAttack(b,g.hero,0));
  const committed=b.telegraph;
  step();
  assert.equal(g.provokeTarget(b)?.id,u.id);
  assert.equal(b.telegraph,committed);
  assert.equal(g.bossAttackTarget(b,g.hero,0),u);
  assert.equal(g.bossAttackTarget(b,g.hero,3),g.hero);
  g.s.time+=3;
  assert(!g.provokeTarget(b));
  u.x=b.x+55;
  u.cd=u.skill1Cd=u.skill2Cd=60;
  b.telegraph=g.buildBossAttack(b,0,u,false).first;
  b.telegraph.timer=b.telegraph.total-.59;
  const y=u.y;
  step();
  assert.equal(u.y,y);
  b.telegraph.timer=b.telegraph.total-.6;
  for(let i=0;i<8;i++){
    const r=distance(u,b);
    step();
    assert(distance(u,b)<=r+1e-7);
  }
  assert.notEqual(u.y,y);
}
{
  const {g,u,e,step}=scene('rogue');
  const origin={typeId:'enemy:skeleton:melee',species:'skeleton',role:'soldier',
    typeName:Campaign.data.species.flat().find(row=>row[0]==='skeleton')[1],
    sourceEnemyId:'enemy-10000',sourceZone:g.zoneId};
  u.charmOrigin={...origin};
  g.s.charmCaptures={[u.id]:origin};
  u.name=origin.typeName;
  u.x=e.x+48;
  u.maxHp=g.companionMaxHp(u);
  u.hp=u.maxHp*.1;
  assert(g.isCharmedCompanion(u));
  step();
  assert(u.skill1Cd>0 || u.skill3Cd>0,'wounded Charmed melee uses a native skill');
  assert(!u.provokeCd, 'mere proximity is insufficient');
}
{
  const {g,u,e,step}=scene();
  u.x=e.x+48;
  u.hpTarget=0;
  step();
  assert(u.skill1Cd>0, 'dying soldier still uses melee skills while HP rolls');
}
{
  const {g,u,e,step}=scene();
  g.updateEnemies(.05);
  step();
  assert(g.provokeTarget(e));
  u.hp=0;
  assert(!g.provokeTarget(e),'no dangling taunt after loss of defender');
}
console.log('PASS melee emergency protection, Rogue formation, Recall, pack, boss, dodge and critical skills');
