'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const dt = .05;
function fixture(zone = 'vale', captain = false) {
  const g = new C('normal','mage',() => .45);
  completeFieldOpening(g);
  g.hero.level = 3;
  g.s.thornHeroInitiated = true;
  g.s.party = [];
  g.s.mercyTime = 0;
  if (zone !== 'vale') assert(g.enter(zone));
  const z = g.zone(), e = z.enemies.find(a => captain ? a.fieldCaptain : a.type === 'boss');
  assert(e, zone);
  z.enemies = [e];
  Object.assign(g.hero, { hp:100000, maxHp:100000, order:null });
  const stats = { scans:0, resets:0, attacks:0, probes:0 };
  for (const [fn,key] of [['fieldBossOpenDirections','scans'],['beginFieldBossReturn','resets'],
    ['fieldRelocationPoint','probes'],['resolveAttack','attacks'],['enemyStartBasic','attacks']]) {
    const native = g[fn];
    g[fn] = function(...args) {
      if (key === 'scans' || args[0] === e) stats[key]++;
      return native.apply(this,args);
    };
  }
  function step(count, canFight = false) {
    let held = false;
    for (let i = 0; i < count; i++) {
      g.s.time += dt;
      held = g.advanceFieldRecovery(e,g.hero,dt,canFight,1);
    }
    return held;
  }
  return { g,e,z,stats,step };
}
// Southern footbridge (report), main crossing, and a representative inside
// corner of the garden wall. Run native AI including attacks and pursuit.
for (const [x,y,hx,hy] of [[1722,2271,1867,2245],[1698,1000,1738,1000],[2356,3070,2396,3070]]) {
  const {g,e,stats} = fixture();
  Object.assign(e,{x,y});
  Object.assign(g.hero,{x:hx,y:hy});
  g.engage(e,true); assert(e.aggro);
  for (let i = 0; i < 160; i++) { g.s.time += dt; g.updateEnemies(dt); }
  assert(e.aggro && stats.attacks > 0, 'can retaliate at '+x);
  assert.equal(stats.resets,0);
  assert.equal(stats.scans,0,'no terrain scans in working combat');
}
// Cross both gaps at 35 units/s, slow enough to provoke the old detector.
{
  const {g,e,stats,step} = fixture();
  e.aggro = true;
  for (const y of [1000,2280]) {
    Object.assign(e,{x:1525,y});
    for (let i=0;i<195;i++) {
      assert(g.move(e,{x:1870,y},35,dt));
      assert(!step(1));
    }
    assert(e.x > 1860);
  }
  assert.equal(stats.scans,0);
}
for (const [zone,captain] of [['vale'],['march'],['highlands'],['frontier'],['crown'],['frontier',true]]) {
  const {g,e,stats,step} = fixture(zone,captain);
  e.aggro = true;
  for (let i=0; i<100; i++) { e.x += 2; step(1); }
  assert.equal(stats.scans,0, 'moving '+zone);
  step(100,true);
  assert.equal(stats.scans,0,'retaliating '+zone);
  // Controlled geometry isolates movement policy from encounter-specific AI.
  g.fieldBossOpenDirections = () => 1;
  assert(!step(49));
  assert(step(1), '2.5s threshold '+zone);
  assert(!step(1,true),'retaliation cancels relocation');
  assert(!step(49));
  assert.equal(stats.resets,0);
}
{
  const {g,e,stats,step} = fixture();
  Object.assign(e,{x:1722,y:2271,aggro:true});
  Object.assign(g.hero,{x:1867,y:2245});
  e.thornFightAnchor = {x:e.x,y:e.y};
  g.pinShadow(e,8);
  assert(g.shadowPinned(e));
  step(140);
  assert(g.shadowPinned(e));
  step(20);
  g._threads = new Map([[e,{length:150}]]);
  step(80);
  assert(g.isAbducted(e));
  delete g._threads;
  for (const key of ['slow','dizzy']) { e[key] = 4; step(80); delete e[key]; }
  assert(!g.applyConcussion(e,4,true), "boss keeps innate immunity");
  assert.equal(stats.scans,0);
  assert.equal(stats.resets,0);
  assert(!step(49));
  assert(step(1));
  g.pinShadow(e,8);
  assert(!step(1),'fresh pin interrupts escape without being cleansed again');
  assert(g.shadowPinned(e));
}
{
  const {g,e,step} = fixture();
  Object.assign(e,{x:1722,y:2271,aggro:true,hp:600});
  Object.assign(g.hero,{x:1867,y:2245});
  e.thornFightAnchor = {x:e.x,y:e.y};
  assert(step(50));
  const hp = e.hp;
  assert(g.damage(e,40,'hero'));
  assert(g.targetHp(e) < hp);
  let moved = 0;
  for (let i=0;i<60;i++) {
    const before = {x:e.x,y:e.y};
    const held = step(1);
    g.rollHp(e,dt,true);
    const delta = Math.hypot(e.x-before.x,e.y-before.y);
    assert(delta <= C.rules.balance.pursuit.bossSpeed*dt + 1e-8 && g.clearSegment(before,e));
    moved += delta;
    if (!held) break;
  }
  assert(moved > 0 && moved <= 350 && e.aggro && !e.returning, 'physical escape');
  assert(e.hp < hp && e.hpTarget == null,'rolling damage settles during escape');
}
{
  const {g,e,step,stats} = fixture('frontier',true);
  e.aggro = true;
  assert(g.applyConcussion(e,4,true));
  step(60);
  assert.equal(stats.scans,0);
  g.clearConcussion(e);
  g.fieldBossOpenDirections = () => 12;
  assert(!step(59));
  assert(step(1),'open pursuit still requires 3s');
  assert.equal(stats.resets,0);
}
{
  const {g,e,step,stats} = fixture('frontier',true);
  e.aggro = true;
  e.hp = e.baseHp / 2;
  const native = g.fieldBossOpenDirections.bind(g);
  g.fieldBossOpenDirections = (p,n) => p === e ? 0 : native(p,n);
  const clear = g.clearSegment.bind(g);
  g.clearSegment = (from,...rest) => from !== e && clear(from,...rest);
  assert(step(50));
  step(59);
  assert(!e.returning && e.aggro);
  step(1);
  assert.equal(stats.resets,1);
  assert(stats.probes <= 6,'sealed directions checked once each');
  assert(e.returning && !e.aggro);
  for(let i=0;i<22 && e.returning;i++) g.disengage(e,dt);
  assert(!e.returning && !e.aggro);
  assert.equal(e.hp,e.baseHp);
}
// Bounded candidate search, including the exceptional outer ring.
{
  const {g,e} = fixture('frontier',true);
  g.clearSegment = () => true;
  for (const limit of [150,200,250,350,351]) {
    const state = { x:e.x, y:e.y, angle:0, probe:0, blocked:0 };
    const radius = p => Math.hypot(p.x-e.x,p.y-e.y);
    g.fieldBossOpenDirections = p => radius(p) + 1e-8 >= limit ? 4 : 0;
    let point;
    for (let i=0;i<24 && !point;i++) {
      const before = state.probe;
      point = g.fieldRelocationPoint(e,state);
      assert(state.probe - before <= 2);
    }
    if (limit === 351) assert(!point);
    else assert(Math.abs(radius(point)-limit) < 1e-8);
  }
}
console.log('PASS field leader recovery, real crossings, garden, controls, damage and reset');
