'use strict';
// Real Campaign World basic combat owners; headless sessions attach explicitly.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Critical = require('../src/prototype/critical-executions.js');
const Levels = require('../src/prototype/critical-levels.js');
const World = require('../src/prototype/critical-world-native.js');
const Party = require('../src/prototype/critical-party-native.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

function arena(ranged = false) {
  const g = new Campaign('normal', 'ranger', () => 0.9);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  for (const key of ['props','buildings','npcs','enemies']) g.zone()[key] = [];
  // Use a clear Greenwood lane beyond Millhaven's sanctuary.
  const x = Campaign.rules.barriers[0].bounds[1] + 400, y = 1700;
  Object.assign(g.hero, { x: x + (ranged ? 140 : 40), y, hp: 2000, maxHp: 2000, immune: 0 });
  g.s.party = [];
  const e = g.makeEnemy(
    { species: ranged ? 'archer' : 'goblin', name: 'Native World attacker',
      level: 1, hp: 10000, damage: 140, gold: 0, xp: 0 },
    { x, y },
  );
  e.damage = 140;
  e.ranged = ranged;
  e.aggro = true;
  e.cd = 0;
  e.supportHealCd = 100;
  g.zone().enemies = [e];
  assert(g.clearSegment(e, g.hero), 'native combat lane is unobstructed');
  return {g,e};
}
function attach(g, level = 1, roll = 0) {
  let rolls = 0;
  const session = World.createSession(Critical, Levels, {
    enabled: true, stream: { next() { rolls++; return roll; } },
  });
  session.setCriticalLevel('world', level);
  g._criticalWorldNative = session;
  return {count:()=>rolls, session};
}
function close(a,b,msg) {
  assert(Math.abs(a-b)<1e-6,msg + ': ' + a + ' != ' + b);
}
assert.equal(Campaign.prototype._criticalWorldNative, undefined);
assert.equal(World.createSession(Critical,Levels,{enabled:false}).release(), null);
assert.throws(()=>World.createSession(Critical,Levels,{enabled:true}), /isolated random/);
for(const level of [1,2,3]) {
  const a=arena(), b=arena(), tally=attach(b.g,level);
  const hpA=a.g.targetHp(a.g.hero), hpB=b.g.targetHp(b.g.hero);
  a.g.enemyStartBasic(a.e,a.g.hero,false);
  b.g.enemyStartBasic(b.e,b.g.hero,false);
  assert.equal(tally.count(),1,'world melee exactly one committed action');
  assert(hpA-a.g.targetHp(a.g.hero)>0,'real melee contact');
  assert(hpB-b.g.targetHp(b.g.hero)>hpA-a.g.targetHp(a.g.hero),'world melee stronger at level '+level);
  close(a.e.cd,b.e.cd,'no cooldown change');
  assert.equal(b.g.s.projectiles.length,0,'no phantom ranged shots');
  const base=arena(true), crit=arena(true), tally2=attach(crit.g,level);
  base.g.enemyStartBasic(base.e,base.g.hero,true);
  crit.g.enemyStartBasic(crit.e,crit.g.hero,true);
  assert.equal(tally2.count(),0,'aim must not roll');
  assert(base.e.rangedAim && crit.e.rangedAim,'real aim pending');
  base.g.updateEnemies(1);
  crit.g.updateEnemies(1);
  assert.equal(tally2.count(),1,'ranged releases only on real shot');
  assert.equal(base.g.s.projectiles.length,1);
  assert.equal(crit.g.s.projectiles.length,1,'no added enemy missiles');
  const shot=crit.g.s.projectiles[0], original=base.g.s.projectiles[0];
  assert.equal(shot.criticalExecution.key,'world/basic/ranged');
  assert.equal(shot.criticalExecution.domain,'world');
  assert.equal(shot.criticalExecution.intensity,level);
  assert(Object.isFrozen(shot.criticalExecution));
  close(shot.damage,original.damage*Levels.LEVERS.damage.values[level-1],
    'world ranged damage retains release level');
  assert.equal(shot.speed,original.speed);
  assert.equal(shot.life,original.life);
  const releaseReceipt=shot.criticalExecution;
  tally2.session.setCriticalLevel('world',3);
  for(let i=0;i<10;i++){
    base.g.updateProjectiles(.1);
    crit.g.updateProjectiles(.1);
  }
  assert.equal(tally2.count(),1,'flight and impact do not reroll');
  assert.strictEqual(shot.criticalExecution,releaseReceipt);
  assert(crit.g.targetHp(crit.g.hero)<base.g.targetHp(base.g.hero),'native ranged impact carries increased damage');
}
{
  const a=arena(true), tally=attach(a.g);
  a.g.enemyStartBasic(a.e,a.g.hero,true);
  assert.equal(tally.count(),0);
  // Withheld legal line at actual release: no shot, cooldown change only.
  a.g.enemyRangedLine=()=>false;
  a.g.updateEnemies(1);
  assert.equal(tally.count(),0,'blocked ranged aim is not a committed shot');
  assert.equal(a.g.s.projectiles.length,0);
  assert.equal(a.e.rangedAim,null,'blocked aim resolves instead of remaining queued');
  assert(a.e.aggro && !a.e.returning,'blocked-shot negative control remains in combat');
}
{
  const a=arena(), tally=attach(a.g,2,0.99);
  const b=arena();
  a.g.enemyStartBasic(a.e,a.g.hero,false);
  b.g.enemyStartBasic(b.e,b.g.hero,false);
  assert.equal(tally.count(),1);
  close(a.g.targetHp(a.g.hero),b.g.targetHp(b.g.hero),'world non-critical hit is identical');
}
{
  const a=arena(), tally=attach(a.g);
  assert.throws(()=>tally.session.release(a.g,'world/unknown/special',a.e.id),/Unknown/);
  assert.throws(()=>tally.session.release(a.g,'hero/ranger/auto',a.e.id),/Unknown/);
  assert.throws(()=>tally.session.setCriticalLevel('hero',2),/World session/);
  assert.equal(tally.count(),0,'rejected world actions never consume RNG');
  const party=Party.createSession(Critical,Levels,{
    enabled:true,stream:{next(){return 0.99;}},
  });
  const prior = tally.session.criticalLevels().companion;
  const alternate = prior === 3 ? 2 : 3;
  party.setCriticalLevel('companion',alternate);
  assert.equal(party.criticalLevels().companion,alternate);
  assert.equal(tally.session.criticalLevels().companion,prior,
    'independent World and Party intensity controllers');
}
console.log('PASS native World melee/ranged: three levels, LOS admission, aimed release, flight, separate pool and OFF contract');

// Leader Aura uses actual Campaign actors, not presentation names.
function addLeader(g, rank, x, y) {
  const leader = g.makeEnemy({
    species: 'goblin', name: 'Leader fixture', level: 1, hp: 10000, damage: 10,
    gold: 0, xp: 0, type: rank >= 3 ? 'boss' : 'mob',
    form: rank === 4 ? 'true' : rank === 1 ? 'ringleader' : 'normal',
  }, {x,y});
  if (rank === 2) leader.captain = true;
  leader.cd = leader.specialCd = leader.healCd = 100;
  g.zone().enemies.push(leader);
  return leader;
}
{
  const {g,e} = arena();
  const ring = addLeader(g,1,e.x,e.y+100);
  const captain = addLeader(g,2,e.x,e.y+100);
  const boss = addLeader(g,3,e.x,e.y+100);
  const trueBoss = addLeader(g,4,e.x,e.y+100);
  const secondCaptain = addLeader(g,2,e.x,e.y+100);
  close(g.enemyLeaderAuraBonus(e),.40,'all four superior ranks stack once');
  close(g.enemyLeaderAuraBonus(ring),.30,'Ringleader receives Captain, Boss, TRUE');
  close(g.enemyLeaderAuraBonus(captain),.20,'Captain receives Boss and TRUE, not peers');
  close(g.enemyLeaderAuraBonus(boss),.10,'Boss receives only TRUE');
  close(g.enemyLeaderAuraBonus(trueBoss),0,'TRUE has no superior');
  close(g.enemyLeaderBasicFrequency(e),1.55,'basic rate is additive');
  assert.equal(g.enemyLeaderAuraBonuses(e).powerPercent,58);
  assert.equal(g.enemyLeaderAuraBonuses(ring).powerPercent,50);
  assert.equal(g.enemyLeaderAuraBonuses(captain).powerPercent,37);
  assert.equal(g.enemyLeaderAuraBonuses(boss).powerPercent,20);
  assert.equal(g.enemyLeaderAuraBonuses(trueBoss).powerPercent,0);
  trueBoss.hp=0;
  close(g.enemyLeaderAuraBonus(e),.30,'dead TRUE no longer contributes');
  boss.neutral=true;
  secondCaptain.returning=1;
  close(g.enemyLeaderAuraBonus(e),.20,'neutral/returning leaders excluded');
  captain.x=e.x+600; captain.y=e.y;
  close(g.enemyLeaderAuraBonus(e),.20,'exact 600 boundary included');
  captain.x+=.01;
  close(g.enemyLeaderAuraBonus(e),.10,'outside boundary excluded');
  ring.x=e.x+401;
  close(g.enemyLeaderAuraBonus(e),0,'recipient loses contribution outside range');
  ring.x=e.x+10;
  g.zone().enemies=g.zone().enemies.filter(u=>u!==ring);
  close(g.enemyLeaderAuraBonus(e),0,'off-zone leader cannot contribute');
  close(g.enemyLeaderAuraBonus(g.hero),0,'hero cannot receive hostile aura');
}
{
  const {g,e} = arena();
  const leader = addLeader(g,1,e.x,e.y+350);
  const tally = attach(g,1,.25);
  const receipt = g.worldCriticalRelease(e,'melee');
  close(receipt.chance,.30,'aura feeds the actual World resolver');
  assert(receipt.critical);
  close(g.worldCriticalRelease(leader,'melee').chance,.20,'leader cannot buff itself');
  leader.x=e.x+401; leader.y=e.y;
  const after = g.worldCriticalRelease(e,'melee');
  close(after.chance,.20,'new releases lose aura outside radius');
  assert(!after.critical);
  assert(receipt.critical,'previous immutable receipt remains critical');
  assert.equal(tally.count(),3,'one World roll per release');
}
{
  const a=arena(), b=arena();
  const ring=addLeader(b.g,1,b.e.x,b.e.y+100);
  addLeader(b.g,2,b.e.x,b.e.y+100);
  addLeader(b.g,3,b.e.x,b.e.y+100);
  a.e.specialCd=b.e.specialCd=8;
  a.e.healCd=b.e.healCd=7;
  a.g.enemyStartBasic(a.e,a.g.hero,false);
  b.g.enemyStartBasic(b.e,b.g.hero,false);
  close(b.e.cd,a.e.cd/1.35,'35% faster real melee basic recovery');
  assert.equal(b.e.specialCd,8);
  assert.equal(b.e.healCd,7);
  assert.equal(b.g.enemyLeaderAuraRank(ring),1);
}
{
  const a=arena(true), b=arena(true);
  addLeader(b.g,1,b.e.x-390,b.e.y);
  const tally=attach(b.g,1,.25);
  a.g.enemyStartBasic(a.e,a.g.hero,true);
  b.g.enemyStartBasic(b.e,b.g.hero,true);
  const warning=a.e.rangedAim.total;
  close(b.e.rangedAim.total,warning,'aura preserves ranged aim warning');
  assert.equal(tally.count(),0);
  a.g.updateEnemies(1);
  b.g.updateEnemies(1);
  const shot=b.g.s.projectiles.find(p=>p.sourceId===b.e.id);
  assert(shot,'real aimed shot released');
  close(shot.criticalExecution.chance,.30,'ranged release receives live aura chance');
  assert(shot.criticalExecution.critical);
  close(b.e.cd,(a.e.cd+warning)/1.1-warning,'10% faster complete ranged cycle');
}
console.log('PASS native hostile Leader Aura hierarchy, range, critical release and melee/ranged cadence');

{
  // Actual combat owner calls inside the same scope used by updateEnemies.
  // Count deterministic work, not timing noise from CI machines.
  const {g,e}=arena();
  g.hero.hp=g.hero.maxHp=10000000;
  const attackers=[e];
  for(let i=1;i<240;i++){
    const unit=g.makeEnemy({species:'goblin',name:'Load fixture',level:1,hp:10000,
      damage:1,gold:0,xp:0},{x:e.x,y:e.y});
    g.zone().enemies.push(unit);
    attackers.push(unit);
  }
  addLeader(g,1,e.x,e.y+100);
  addLeader(g,2,e.x,e.y+100);
  addLeader(g,3,e.x,e.y+100);
  const roll=attach(g,1,.99);
  let classifications=0, queries=0;
  const tier=g.enemyLeaderAuraTier.bind(g), bonuses=g.enemyLeaderAuraBonuses.bind(g);
  g.enemyLeaderAuraTier=unit=>{classifications++;return tier(unit);};
  g.enemyLeaderAuraBonuses=unit=>{queries++;return bonuses(unit);};
  g.withEnemyLeaderAuraFrame(()=>{});
  assert.equal(classifications,0,'idle frame performs no aura roster work');
  g.withEnemyLeaderAuraFrame(()=>{
    for(const unit of attackers.slice(0,100))g.enemyStartBasic(unit,g.hero,false);
  });
  assert.equal(roll.count(),100,'real basic actions still roll once');
  assert.equal(queries,100,'one shared bonus lookup per basic, never two');
  const originalVisits=2*243*100;
  assert.equal(classifications,243+100*4,'one roster indexing pass plus recipient and three leaders per action');
  assert(classifications<originalVisits*.02,'at least 98% fewer roster classification visits in this stress case');
  console.log('LEADER_AURA_WORKLOAD '+JSON.stringify({roster:243,leaders:3,actions:100,
    previousRosterVisits:originalVisits,currentClassifications:classifications,queries}));
}
{
  const {g,e}=arena();
  const ring=addLeader(g,1,e.x,e.y+100);
  g.withEnemyLeaderAuraFrame(()=>{
    close(g.enemyLeaderAuraBonus(e),.1,'initial indexed leader');
    ring.x=e.x+401;ring.y=e.y;
    close(g.enemyLeaderAuraBonus(e),0,'live movement is not cached');
    ring.x=e.x+100;
    ring.hp=0;
    close(g.enemyLeaderAuraBonus(e),0,'live death is not cached');
    ring.hp=ring.maxHp;
    close(g.enemyLeaderAuraBonus(e),.1,'same actor revived during frame');
    ring.returning=true;
    close(g.enemyLeaderAuraBonus(e),0,'returning leader excluded');
    ring.returning=false;
    ring.neutral=true;
    close(g.enemyLeaderAuraBonus(e),0,'neutral leader excluded');
    ring.neutral=false;
    const captain=addLeader(g,2,e.x,e.y+100);
    close(g.enemyLeaderAuraBonus(e),.2,'in-place summon append rebuilds index');
    g.zone().enemies=g.zone().enemies.filter(u=>u!==ring);
    close(g.enemyLeaderAuraBonus(e),.1,'roster replacement removes old leader');
    // The native TRUE summon path explicitly invalidates before same-length
    // composition replacement; exercise that cache boundary directly.
    g.invalidateEnemyLeaderAuraFrame();
    const roster=g.zone().enemies;
    roster.splice(roster.indexOf(captain),1);
    const boss=addLeader(g,3,e.x,e.y+100);
    close(g.enemyLeaderAuraBonus(e),.10,'same-length composition replacement');
    const ordinary=g.makeEnemy({species:'goblin',name:'Late promotion',level:1,hp:1000,
      damage:1,gold:0,xp:0},{x:e.x,y:e.y+80});
    roster.push(ordinary);
    close(g.enemyLeaderAuraBonus(e),.10,'ordinary does not emit');
    g.invalidateEnemyLeaderAuraFrame();
    ordinary.captain=true;
    close(g.enemyLeaderAuraBonus(e),.20,'in-place promotion visible after native invalidation');
    boss.hp=0;
    close(g.enemyLeaderAuraBonus(e),.1,'new leader dies');
  });
  g.zone().enemies=[e];
  close(g.enemyLeaderAuraBonus(e),0,'no retained index outside scoped frame');
}
console.log('PASS Leader Aura bounded workload, live eligibility and roster invalidation');

// #965 reservations survive leadership changes, consume one roll and never leak
// party crit into World. Rolling deaths stop projecting before the bar drains.
{
  const {g,e}=arena(), tally=attach(g,1,.29);
  const ring=addLeader(g,1,e.x+400,e.y);
  assert(g.reserveControlRoll(e,'cd'));
  ring.hpTarget=0;
  close(g.enemyLeaderAuraBonus(e),0,'dying leader');
  const retained=g.worldCriticalRelease(e,'melee');
  assert(retained.critical);
  close(retained.chance,.30,'reserved roll keeps the original aura');
  assert.equal(tally.count(),1);
  assert(!g.worldCriticalRelease(e,'melee').critical);
  assert.equal(tally.count(),2);
}
{
  const {g,e}=arena(), ring=addLeader(g,1,e.x,e.y+60);
  const captain=addLeader(g,2,e.x+600,e.y);
  const boss=addLeader(g,4,e.x+800,e.y);
  assert.equal(g.enemyBaseArmor(e),7);
  assert.equal(g.enemyArmor(e),10);
  close(g.weakenedEnemyDamage(e),140*1.41,'attack scales once');
  close(g.enemyLeaderBasicFrequency(e),1.4,'combined tempo');
  close(g.enemyLeaderAuraBonus(e),.30,'flat crit per rank');
  const before=g.targetHp(e);
  assert(g.damage(e,50,'hero',{automaticBasic:true}));
  close(before-g.targetHp(e),46.5,'armor applies before rolling');
  const after=g.targetHp(e);
  assert(g.damage(e,50,'hero',{piercing:true,automaticBasic:true}));
  close(after-g.targetHp(e),50,'explicit piercing bypass');
  ring.hp=0;
  captain.x+=1;
  boss.x+=1;
  assert.equal(g.enemyArmor(e),7);
  close(g.enemyDamageAfterArmor(e,1),3,'same minimum as hero');
  close(g.weakenedEnemyDamage(e),140,'no baked-in attack');
}
{
  const {g,e}=arena(true);
  const leader=addLeader(g,2,e.x-500,e.y);
  g.enemyStartBasic(e,g.hero,true);
  g.updateEnemies(1);
  const shot=g.s.projectiles.find(p=>p.sourceId===e.id);
  close(shot.damage,140*1.13,'ranged attack boosted at release');
  leader.hp=0;
  close(shot.damage,140*1.13,'flight retains launch power');
}
console.log('PASS live attack, armor, piercing, projectile snapshot and Dizzy reservations');
