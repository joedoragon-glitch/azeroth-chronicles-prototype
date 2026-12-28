'use strict';
// Run here or copy beside the original dev.395 scripts to compare both floors.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const plan = C.rules.dungeonArchitecture.abyss;
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const point = (x,y) => ({x,y});
const fresh = mode => {
  const g = new C(mode,'paladin',()=>.73);
  g.enter('frontier');
  g.enter('abyss');
  g.hero.hp = g.hero.maxHp = 1e6;
  return g;
};
function pathTo(g, stops) {
  const traps = g.traps().map(t=>({...t,radius:t.radius+39,length:t.length+78,halfWidth:t.halfWidth+39}));
  const raw = g.blocked.bind(g);
  g.blocked = (x,y,...args)=>raw(x,y,...args)||traps.some(t=>g.trapContains(t,{x,y}));
  let from = g.hero;
  try {
    return stops.flatMap(to=>{
      const path = g.route(from,to);
      assert(path.length, JSON.stringify([from.x,from.y,to.x,to.y]));
      from = to;
      return path;
    });
  } finally {
    delete g.blocked;
  }
}
function measure(mode,name,position,stops,stress=false) {
  const g = fresh(mode), z = g.zone();
  const guards = z.enemies.filter(e=>e.guard);
  assert.equal(guards.length,26);
  if (position) {
    Object.assign(g.hero,point(position.x,position.y));
    g.activeLivingParty().forEach((u,i)=>Object.assign(u,point(position.x-25,position.y+25*i)));
  }
  const route = pathTo(g,stops);
  const heal = g.enemySupportHeal, sources = new Set();
  let casts = 0;
  g.enemySupportHeal = function(e,...args) {
    const success = heal.call(this,e,...args);
    if (success && guards.includes(e)) {
      casts++;
      sources.add(e);
    }
    return success;
  };
  const active = ()=>guards.filter(e=>e.hp>0 && e.aggro);
  let peak = 0, posts, early, elapsed = 0, summons = 0, others = 0, injured = 0;
  for (let i=0; elapsed<100; i++) {
    assert(i<1800,name+' stalled at '+[g.hero.x,g.hero.y,JSON.stringify(route[0])]);
    while (route.length && distance(g.hero,route[0])<9) route.shift();
    if (!route.length) elapsed++;
    if (elapsed===11 && stress) {
      for (const e of active().filter(e=>!e.ranged)) {
        e.hp = e.hpTarget = e.maxHp*.25;
        injured++;
      }
    }
    const t = route[0];
    g.tick(.05,t ? point((t.x-g.hero.x)/distance(t,g.hero),(t.y-g.hero.y)/distance(t,g.hero)) : point(0,0));
    const live = active();
    if (live.length>peak) {
      peak = live.length;
      posts = [...new Set(live.map(e=>e.pack.slice(6)))];
    }
    if (elapsed===10) early=live.length;
    summons = Math.max(summons,z.enemies.filter(e=>e.hp>0 && e.summon).length);
    others = Math.max(others,z.enemies.filter(e=>e.hp>0 && !e.summon && e.type!=='boss' && !guards.includes(e)).length);
  }
  console.log(mode,name,early,active().length,peak,summons,others,injured,casts,sources.size,z.abyssStage||'-',posts?.join(',')||'-');
  if (plan.passages && (name==='rush-bridge' || name==='rush-academy')) {
    // Inject workshop damage only. Keep healing, pursuit and travel live.
    const boss = z.enemies.find(e=>e.type==='boss');
    const [down] = plan.passages;
    for (let i=0;i<180 && z.abyssStage==='works';i++) {
      g.commitEnemyHpDamage(boss,1000,'hero',g.hero);
      g.tick(.05);
    }
    assert.equal(z.abyssStage,'carry');
    const path = pathTo(g,[point(2150,2150),down]);
    let backPeak = 0;
    for (let i=0;path.length;i++) {
      assert(i<1200,'stalled returning '+[g.hero.x,g.hero.y,JSON.stringify(path[0])]);
      const t=path[0], d=distance(g.hero,t);
      if (d<9) { path.shift(); continue; }
      g.tick(.05,point((t.x-g.hero.x)/d,(t.y-g.hero.y)/d));
      backPeak=Math.max(backPeak,active().length);
    }
    assert.equal(z.abyssStage,'final');
    assert(g.interact(down));
    const sampled = [];
    let bottomPeak=0;
    for(let i=1;i<=100;i++) {
      g.tick(.05);
      bottomPeak=Math.max(bottomPeak,active().length);
      if (i===10 || i===100) sampled.push([active().length,...new Set(active().map(e=>e.pack))]);
    }
    console.log(mode,name,'return peak',backPeak,'lower',sampled,bottomPeak,'boss',boss.hp,boss.maxHp,boss.aggro,'total casts',casts);
  }
}
for (const mode of ['normal','nightmare']) {
  const base = fresh(mode), z = base.zone(), guards = z.enemies.filter(e=>e.guard);
  const boss = z.enemies.find(e=>e.type==='boss');
  const eren = z.npcs.find(n=>n.kind==='cage');
  const aerie = point(boss.x-130,boss.y);
  const upper = plan.passages;
  const hatchery = upper ? point(2630,650) : point(1122,676.5);
  const feeding = upper ? point(805,2695) : point(748,1188);
  const overlap = predicate=>Math.max(...guards.map(a=>guards.filter(b=>distance(a,b)<=400 && predicate(a,b)).length));
  console.log('local, other healers, within 500 of boss',overlap(()=>true),overlap((a,b)=>a!==b && base.enemyHealProfile(b)),guards.filter(e=>distance(e,boss)<=500).length);
  console.log('mode post +0.5s +5s peak summons other injured casts healers stage peak-posts');
  const posts = {entry:base.hero,hatchery,feeding,eren,aerie};
  if (upper) Object.assign(posts,{bridge:point(2150,2150),training:point(1970,510),descent:upper[0],ascent:upper[1]});
  for (const [name,p] of Object.entries(posts)) measure(mode,name,p,[]);
  for (const [name,p] of Object.entries({aerie,eren})) measure(mode,name+'-stress',p,[],true);
  const routes = upper ? {bridge:[point(2150,2150),eren],academy:[point(1970,510),point(730,730),feeding,eren],hatchery:[upper[0]]}
    : {direct:[boss],hatchery:[hatchery,boss],feeding:[feeding,boss]};
  for (const [name,stops] of Object.entries(routes)) measure(mode,'rush-'+name,null,stops);
}
