'use strict';
// Physical Ranger volleys inherit ONE opt-in critical receipt. No early hit.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Critical = require('../src/prototype/critical-executions.js');
const Levels = require('../src/prototype/critical-levels.js');
const Native = require('../src/prototype/critical-party-native.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
function arena() {
  const g = new Campaign('normal', 'ranger', () => .9);
  completeFieldOpening(g);
  for (const k of ['props', 'buildings', 'npcs', 'enemies']) g.zone()[k] = [];
  g.s.party = [];
  Object.assign(g.hero, {
    x: 500, y: 1200, hp: 1000, maxHp: 1000, mp: 10000,
    skills: Array(8).fill(8), cd: Array(8).fill(0),
    chargedCd: Array(8).fill(0), order: null,
  });
  g.s.mercyTime = 0;
  const enemy = g.makeEnemy(
    { species: 'goblin', name: 'Ranger physical target', level: 1,
      hp: 1000000, damage: 0, xp: 0, gold: 0 },
    { x: 780, y: 1200 },
  );
  enemy.hp = enemy.maxHp = 1000000;
  g.zone().enemies = [enemy];
  assert(!g.inMillhavenSanctuary() && !g.inMillhavenSanctuary(enemy), 'combat fixture outside Millhaven sanctuary');
  g.engage(enemy);
  return { g, enemy };
}
function attach(g) {
  let samples = 0;
  const session = Native.createSession(Critical, Levels, {
    enabled: true, stream: { next() { samples++; return 0; } },
  });
  g._criticalPartyNative = session;
  return () => samples;
}
for (const [slot, charged] of [[2, true], [5, false]]) {
  const base = arena(), enhanced = arena(), count = attach(enhanced.g);
  const hp = enhanced.enemy.hp;
  assert(base.g.cast(slot, base.enemy.id, charged));
  assert(enhanced.g.cast(slot, enhanced.enemy.id, charged));
  assert.equal(count(), 1, 'one Ranger action release, not one roll per arrow');
  assert.equal(base.enemy.hp, hp, 'no baseline damage before flight');
  assert.equal(enhanced.enemy.hp, hp, 'no critical damage before flight');
  const shots = enhanced.g.s.projectiles.filter(p => p.slot === slot && p.style === 'arrow');
  const ordinary = base.g.s.projectiles.filter(p => p.slot === slot && p.style === 'arrow');
  assert(shots.length > 0, 'real Ranger projectiles were admitted');
  assert.equal(shots.length, ordinary.length, 'critical adds no shafts');
  const receipt = shots[0].criticalExecution;
  assert.equal(receipt.key, 'hero/ranger/' + slot + (charged ? '-charged' : '-tap'));
  assert(Object.isFrozen(receipt));
  shots.forEach((p, i) => {
    assert.strictEqual(p.criticalExecution, receipt, 'original arrows share frozen receipt');
    assert.equal(p.dx, ordinary[i].dx, 'flight direction unchanged');
    assert.equal(p.dy, ordinary[i].dy, 'flight direction unchanged');
    assert(p.damage > ordinary[i].damage);
    assert(!p.slow);
  });
  if (slot === 2) assert(enhanced.g.effects.some(e => e.projectileVolley && e.source === 'hero'));
  else assert.equal(shots[0].effect, 'heartseeker');
  for (let i = 0; i < 20 &&
    (base.g.s.projectiles.length || enhanced.g.s.projectiles.length); i++) {
    base.g.updateProjectiles(.1);
    enhanced.g.updateProjectiles(.1);
  }
  assert.equal(count(), 1, 'individual impacts do not reroll');
  assert(enhanced.enemy.hp < base.enemy.hp);
  assert(!enhanced.enemy.slow);
}
console.log('PASS Ranger physical critical volleys: no early hits, one receipt, normal collision');

// Silver Thread replaces the former staggered Skill 1 arrows.
const near = (a,b) => assert(Math.abs(a-b) < 1e-6, a + ' vs ' + b);
function threadArena() {
  const {g, enemy:e} = arena();
  g.hero.rangerLevels[1] = 6;
  g.skillBlocks = () => false;
  g.enemyBaseArmor = () => 0; // Compare raw impact and snap damage.
  e.ranged = false;
  g.hero.basicCd = 100;
  const add = (id, dy, attrs = {}) => {
    const u = { ...structuredClone(e), id, y: e.y - dy, ...attrs };
    g.zone().enemies.push(u);
    return u;
  };
  function fire(target = e) {
    assert(g.cast(1, target.id));
    assert.equal(g.s.projectiles.length, 1);
    const p = g.s.projectiles[0];
    assert(p.thread);
    for (let i = 0; i < 25 && g.s.projectiles.length; i++) {
      g.s.time += .025;
      g.updateProjectiles(.025);
    }
    return p;
  }
  return {g,e,add,fire};
}
{
  const {g,e,add,fire} = threadArena();
  const far = add('far',181,{ranged:true}), healer = add('healer',180,{ranged:true}),
    leader = add('leader',90,{form:'ringleader'}), nearFoe = add('near',30),
    other = add('other',45);
  const hp = g.targetHp(e), shot = fire();
  near(g.hero.cd[0],7.92);
  assert.deepEqual([...g._threads.keys()].map(u => u.id), [e.id, healer.id, leader.id, nearFoe.id]);
  assert(!g.isAbducted(far));
  near(hp-g.targetHp(e),shot.damage);
  near(hp-g.targetHp(healer),0);
  assert.equal(g.tiredStacks(),1);
  assert(!g.enemyHealTeammate(healer,leader));
  assert(g.enemyHealTeammate(healer,other));
  assert.equal(g._threads.get(leader).length,Math.hypot(280,90));
  near(g._threads.get(e).until-g.s.time,6.5);
  g.hero.cd[0] = 0;
  assert(!g.cast(1,e.id));
  assert.equal(g.hero.cd[0],0);
  assert.equal(g._threads.size,4);
  fire(other);
  near(hp-g.targetHp(e),3*shot.damage);
  near(hp-g.targetHp(nearFoe),2*shot.damage);
  assert(!g.isAbducted(e) && !g.isAbducted(leader) && !g.isAbducted(healer));
  assert(g.isAbducted(other));
  near(g._threads.get(other).until-g.s.time,4.875);
  assert.equal(g.tiredStacks(),2);
  g.hero.cd[0] = 0;
  fire(e);
  near(g._threads.get(e).until-g.s.time,3.25);
  assert.equal(g.tiredStacks(),2);
  g.s.time += 3.25;
  g.settleThreads();
  assert(!g._threads);
  g.s.time += 11;
  assert.equal(g.tiredStacks(),0);
}
{
  const {g,e,fire} = threadArena();
  fire();
  const line = g._threads.get(e);
  e.x -= 100;
  const walk = dx => {
    const old = {x:g.hero.x,y:g.hero.y};
    g.hero.x += dx;
    g.pullThreads(old,.1);
  };
  walk(-60);
  near(line.length,280);
  near(e.x,680);
  walk(30);
  near(line.length,250);
  near(e.x,680);
  walk(-40);
  g.hero.haste = 5;
  walk(-40);
  near(g.hero.x,397.7);
  near(e.x,647.7);
  e.x += 40;
  g.settleThreads();
  near(e.x,647.7);
  g.move = () => false;
  for (let i=0;i<14;i++) walk(-10);
  assert(g.isAbducted(e));
  const hp = g.targetHp(e);
  g.pullThreads({x:g.hero.x,y:g.hero.y},.1);
  assert(!g.isAbducted(e) && g.targetHp(e) < hp);
}
{
  const {g,e,fire} = threadArena();
  Object.assign(e,{type:'boss',family:'mine',form:'normal'});
  fire();
  assert(g.isAbducted(e));
  const hp = g.targetHp(e);
  g.hero.x -= 12;
  g.pullThreads({x:500,y:1200},.05);
  assert(!g.isAbducted(e) && g.targetHp(e) < hp);
  near(e.x,780);
}
{
  const {g,e,fire} = threadArena();
  g.skillBlocks = () => true;
  fire();
  assert(!g._threads && !g.tiredStacks() && g.hero.cd[0] > 0);
}
{
  const {g,e,fire} = threadArena();
  const samples = attach(g);
  const p = fire();
  assert.equal(samples(),1);
  assert(p.criticalExecution.critical);
  const hp = g.targetHp(e);
  g.snapThread(e);
  near(hp-g.targetHp(e),2*p.damage);
  assert.equal(samples(),1);
}
console.log('PASS Silver Thread priorities, release, Tired, snap, dragging, terrain, Colossus, block and critical');
{
  const {g,e} = threadArena();
  g._threadMotion = new WeakMap([[e, {x:e.x,y:e.y+2.5,dt:.025,time:g.s.time}]]);
  g.hero.basicCd = 0;
  assert(g.cast(1,e.id,false,null,true));
  near(g.s.projectiles.pop().dy,0);
  assert(g.cast(1,e.id));
  assert(g.s.projectiles[0].dy < 0);
  for (let i=0;i<25 && g.s.projectiles.length;i++) {
    e.y -= 2.5;
    g.s.time += .025;
    g.updateProjectiles(.025);
  }
  assert(g.isAbducted(e));
  const hp = g.targetHp(e);
  Object.assign(g.hero,{x:500,y:500});
  assert(g.inTownProtection());
  g.pullThreads(g.hero,.025);
  assert(!g._threads && !g.tiredStacks());
  near(g.targetHp(e),hp);
}
console.log('PASS moving target, unchanged basic aim and safe cleanup');

function shootPin(g,e) {
  g.clearSegment=()=>true; // Isolate root expiry from the fixture terrain.
  const hp = e.hp;
  assert(g.cast(2,e.id));
  const [p] = g.s.projectiles;
  assert.equal(g.s.projectiles.length,1);
  assert(!p.delay && p.shadowPin);
  assert(!g.shadowPinned(e) && e.hp === hp);
  for (let i=0;i<30 && g.s.projectiles.length;i++) {
    g.s.time += .025;
    g.updateProjectiles(.025);
  }
  return p;
}
for (let rank=1;rank<=8;rank++) {
  const {g,e} = threadArena();
  g.hero.skills[1] = rank;
  g.hero.talents[1] = Math.min(rank-1,5);
  const recovery = .99 - .04*g.hero.talents[1];
  near(g.skillCooldown(1),8*recovery);
  near(g.skillCooldown(1,true),5*recovery);
  near(g.skillCooldown(2,true),8*recovery);
  const hp=e.hp, p=shootPin(g,e);
  near(g.hero.cd[1],8*recovery);
  near(hp-e.hp,p.damage);
  if (rank===1) near(p.damage,2.4*g.power());
  assert(!e.slow && g.shadowPinned(e));
  near(p.shadowPin,2+.2*(rank-1));
  g.s.time+=p.shadowPin-.01;
  const x=e.x;
  g.move(e,g.hero,160,.1);
  near(e.x,x);
  g.s.time+=.01;
  g.move(e,g.hero,160,.1);
  assert(e.x<x);
}
for (const attrs of [{captain:true},{fieldCaptain:true},{roomCaptain:true},{type:'boss',family:'mine'}]) {
  const {g,e} = threadArena();
  Object.assign(e,attrs);
  g.hero.level=40;
  g.hero.talents[1]=5;
  shootPin(g,e);
  near(g.hero.cd[1],6.4);
  assert(g.shadowPinned(e));
  g.move(e,g.hero,160,.1);
  near(e.x,780);
}
{
  const {g,e,add,fire} = threadArena();
  const ally = add('ally',80);
  shootPin(g,e);
  assert(!g.cast(1,e.id));
  near(g.hero.cd[0],0);
  fire(ally);
  assert(g.isAbducted(ally) && !g.isAbducted(e) && g.shadowPinned(e));
  assert.equal(g.tiredStacks(),1);
}
{
  const {g,e}=threadArena();
  g.skillBlocks=()=>true;
  shootPin(g,e);
  assert(!g.shadowPinned(e) && g.hero.cd[1]>0);
}
{
  const {g,e}=threadArena(), samples=attach(g);
  const p=shootPin(g,e);
  assert.equal(samples(),1);
  assert(p.criticalExecution.critical);
  near(p.shadowPin,3.4);
  assert(p.damage>98.4);
  g.clearTransientHeroEffects();
  assert(!g.shadowPinned(e));
}
console.log('PASS Shadow Pin ranks, root, costs, critical, block, Silver Thread exclusion and cleanup');
{
  const g = new Campaign('normal','ranger',()=>.9);
  g.hero.cd[1]=15.84;
  g._shadowPins=new Map([[g.zone().enemies[0],{x:1,y:1,until:g.s.time+2}]]);
  const restored=Campaign.restore(g.snapshot());
  near(restored.hero.cd[1],15.84);
  assert(!restored._shadowPins && g._shadowPins.size===1);
}
console.log('PASS v4 retains paid recovery and discards transient pins');

// Real roster ticks must continue hostile support and telegraphs during a root.
for (const family of [null, 'mine', 'thorn']) {
  const {g,e:ordinary,add}=threadArena();
  const e=family ? g.bossEnemy(g.boss(family),'normal',{x:600,y:1200}) : ordinary;
  e.x=600;
  e.hp=e.maxHp=10000;
  e.ranged=!family;
  g.zone().enemies=[e];
  g.engage(e,true);
  g.hero.immune=30;
  const patient=family ? null : add('patient',25,{ranged:false,hp:5000});
  assert(g.cast(2,e.id));
  for(let i=0;i<6;i++) {
    g.s.time+=.025;
    g.updateProjectiles(.025);
  }
  assert(g.shadowPinned(e));
  if (family) {
    e.cd=0;
    assert(g.startAttack(e,g.hero,0));
  } else {
    assert(g.enemySupportHeal(e));
    assert(patient.supportHeal);
  }
  const before=e.telegraph?.timer, {x,y}=e;
  for(let i=0;i<65;i++) {
    g.tick(.05,{x:0,y:0,suppressReactiveHawk:true});
    near(e.x,x);
    near(e.y,y);
    assert(g.shadowPinned(e));
  }
  if (family) assert(!e.telegraph || e.telegraph.timer<before);
  for(let i=0;i<5;i++) g.tick(.05);
  assert(!g.shadowPinned(e));
}
console.log('PASS Shadow Pin live enemy support, boss attacks and release');

// Test every rank with more and fewer enemies than arrows. Deliberately
// reverse roster order to distinguish distance from iteration order.
{
  const {g,e,add}=threadArena();
  const party=[e,...Array.from({length:6},(_,i)=>add('additional-'+i,25*(i+1)))];
  g.rangedLine=g.rangedSegment=()=>true;
  for(let rank=1;rank<=8;rank++) for(let n=1;n<=7;n++) {
    g.hero.skills[1]=rank;
    g.zone().enemies=party.slice(0,n).reverse();
    g.hero.chargedCd[1]=0;
    g.s.projectiles=[];
    assert(g.cast(2,e.id,true));
    const shots=g.s.projectiles;
    const expected=Array(n).fill(0), budget=3+Math.floor((rank-1)/2);
    for(let i=0;i<Math.min(budget,3*n);i++) expected[i%n]++;
    assert.deepEqual(party.slice(0,n).map(u=>shots.filter(p=>p.target===u.id).length),expected);
    near(g.hero.chargedCd[1],7.92);
    near(g.hero.cd[1],0);
    for(const p of shots) {
      assert(!p.delay && !p.slow && p.area);
      near(p.damage,2.4*g.power()*(1+.15*(rank-1)));
    }
    assert(!g.cast(2,e.id,true));
  }
  assert(g.cast(2,e.id));
}
{
  const {g,e,add}=threadArena();
  g.hero.level=40;
  g.hero.talents[1]=5;
  const other=add('moving',90);
  g.rangedLine=g.rangedSegment=()=>true;
  g._threadMotion=new WeakMap([[e,{x:e.x,y:e.y-2.5,dt:.025,time:g.s.time}],
    [other,{x:other.x,y:other.y+2.5,dt:.025,time:g.s.time}]]);
  assert(g.cast(2,e.id));
  g.s.projectiles=[];
  assert(g.cast(2,e.id,true));
  near(g.hero.cd[1],3.2);
  near(g.hero.chargedCd[1],3.2);
  const hp=e.hp, shots=[...g.s.projectiles];
  for (const foe of [e,other]) assert.equal(new Set(shots.filter(p=>p.target===foe.id).map(p=>p.y)).size,3);
  for(let i=0;i<25;i++) {
    e.y+=2.5;
    other.y-=2.5;
    g.s.time+=.025;
    g.updateProjectiles(.025);
  }
  for(const foe of [e,other]) {
    near(hp-foe.hp,3*shots[0].damage);
    assert(!foe.slow);
  }
}
{
  const {g,e,add}=threadArena();
  g.rangedSegment=g.rangedLine=()=>true;
  const edge=add('edge',0,{x:1230}), outside=add('outside',0,{x:1230.01});
  e.x=980;
  add('return',35,{returning:true});
  add('dead',25,{hp:0});
  add('neutral',15,{neutral:true});
  assert(g.cast(2,e.id,true));
  assert.deepEqual(g.s.projectiles.map(p=>p.target),[e.id,e.id,e.id,edge.id,edge.id,edge.id]);
  const hp=edge.hp;
  for(let i=0;i<40;i++)g.updateProjectiles(.025);
  near(hp-edge.hp,3*98.4);
  near(outside.hp,hp);
}
console.log('PASS 56 Volley allocations, independent clocks, separate leads, converging hits and range boundary');
