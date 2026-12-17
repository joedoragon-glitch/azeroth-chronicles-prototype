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
  Object.assign(g.hero, { hp: 2000, maxHp: 2000, immune: 0 });
  g.s.party = [];
  const e = g.makeEnemy(
    { species: ranged ? 'archer' : 'goblin', name: 'Native World attacker',
      level: 1, hp: 10000, damage: 140, gold: 0, xp: 0 },
    { x: ranged ? 510 : 610, y: 500 },
  );
  e.damage = 140;
  e.ranged = ranged;
  e.aggro = true;
  e.cd = 0;
  e.supportHealCd = 100;
  g.zone().enemies = [e];
  // The old (650,500) hero fixture is 100 units from the redesigned
  // Millhaven center (650,600); updateEnemies correctly disengages there.
  // Pick a real open lane outside town instead of bypassing the safety or
  // projectile geometry. Leave space behind the shooter for the aura test.
  const D = require('../src/prototype/data.js');
  const [tx,ty] = D.towns[g.regionIndex()];
  let lane = false;
  for (let y = 1500; y <= 2600 && !lane; y += 100) {
    for (let x = 650; x <= 1250 && !lane; x += 50) {
      const ex = x - (ranged ? 140 : 40);
      if (Math.hypot(x-tx,y-ty) <= 700 ||
          g.blocked(x,y) || g.blocked(ex,y) ||
          (ranged && g.blocked(ex-390,y))) continue;
      Object.assign(g.hero,{x,y});
      Object.assign(e,{x:ex,y,home:{x:ex,y}});
      lane = g.line(e,g.hero) && (!ranged || g.enemyRangedLine(e,g.hero)) &&
        (!ranged || g.rangedSegment(e,g.hero));
    }
  }
  assert(lane,'native combat lane outside Millhaven safety and solid terrain');
  assert(Math.hypot(g.hero.x-tx,g.hero.y-ty)>160,'hero outside native disengage radius');
  assert(g.tacticalRogueLeashAllows(e,g.hero,500),'target within native leash');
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
  const hpA=a.g.hero.hp, hpB=b.g.hero.hp;
  a.g.enemyStartBasic(a.e,a.g.hero,false);
  b.g.enemyStartBasic(b.e,b.g.hero,false);
  assert.equal(tally.count(),1,'world melee exactly one committed action');
  assert(hpA-a.g.hero.hp>0,'real melee contact');
  assert(hpB-b.g.hero.hp>hpA-a.g.hero.hp,'world melee stronger at level '+level);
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
  assert(crit.g.hero.hp<base.g.hero.hp,'native ranged impact carries increased damage');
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
  close(a.g.hero.hp,b.g.hero.hp,'world non-critical hit is identical');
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
  party.setCriticalLevel('companion',3);
  assert.equal(tally.session.criticalLevels().companion,1,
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
  close(g.enemyLeaderAuraBonus(e),.55,'all four superior ranks stack once');
  close(g.enemyLeaderAuraBonus(ring),.45,'Ringleader receives Captain, Boss, TRUE');
  close(g.enemyLeaderAuraBonus(captain),.35,'Captain receives Boss and TRUE, not peers');
  close(g.enemyLeaderAuraBonus(boss),.20,'Boss receives only TRUE');
  close(g.enemyLeaderAuraBonus(trueBoss),0,'TRUE has no superior');
  close(g.enemyLeaderBasicFrequency(e),1.55,'basic rate is additive');
  trueBoss.hp=0;
  close(g.enemyLeaderAuraBonus(e),.35,'dead TRUE no longer contributes');
  boss.neutral=true;
  secondCaptain.returning=1;
  close(g.enemyLeaderAuraBonus(e),.20,'neutral/returning leaders excluded');
  captain.x=e.x+400; captain.y=e.y;
  close(g.enemyLeaderAuraBonus(e),.20,'exact 400 boundary included');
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
  const tally = attach(g,1,.15);
  const receipt = g.worldCriticalRelease(e,'melee');
  close(receipt.chance,.20,'aura feeds the actual World resolver');
  assert(receipt.critical);
  close(g.worldCriticalRelease(leader,'melee').chance,.10,'leader cannot buff itself');
  leader.x=e.x+401; leader.y=e.y;
  const after = g.worldCriticalRelease(e,'melee');
  close(after.chance,.10,'new releases lose aura outside radius');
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
  const tally=attach(b.g,1,.15);
  a.g.enemyStartBasic(a.e,a.g.hero,true);
  b.g.enemyStartBasic(b.e,b.g.hero,true);
  const warning=a.e.rangedAim.total;
  close(b.e.rangedAim.total,warning,'aura preserves ranged aim warning');
  assert.equal(tally.count(),0);
  a.g.updateEnemies(1);
  b.g.updateEnemies(1);
  const shot=b.g.s.projectiles.find(p=>p.sourceId===b.e.id);
  assert(shot,'real aimed shot released');
  close(shot.criticalExecution.chance,.20,'ranged release receives live aura chance');
  assert(shot.criticalExecution.critical);
  close(b.e.cd,(a.e.cd+warning)/1.1-warning,'10% faster complete ranged cycle');
}
console.log('PASS native hostile Leader Aura hierarchy, range, critical release and melee/ranged cadence');
