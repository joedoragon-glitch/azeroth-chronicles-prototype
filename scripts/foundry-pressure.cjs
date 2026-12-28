'use strict';
// Copy next to the baseline scripts to compare the same walks on both builds.
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('../tests/helpers/field-opening.cjs');
const routes = { entry: [120,150], gap: [450,485], manual: [680,650], west: [285,730] };
for (const mode of ['normal','nightmare']) for (const size of [2,6]) {
  for (const [route,[x,y]] of Object.entries(routes)) {
    const g = new C(mode,'ranger',()=>.73);
    completeFieldOpening(g);
    g.enter('crown');
    g.enter('side-crown-foundry');
    const team = g.zone().enemies.slice(), h = g.hero;
    g.s.mercyTime = 0;
    h.level = 14;
    h.immune = 90;
    if (size === 6) {
      g.s.expeditionRank = size;
      g.s.party = Array.from({length:size},(_,i)=>g.unit(i%2?'archer':'soldier',h.x,h.y));
    }
    for (const a of g.s.party) a.immune = 90;
    const heal = g.enemySupportHeal, fire = g.releaseEnemyRangedBasic;
    const shots = new Map(), alerted = [];
    let step, casts = 0, peak = 0, volley = 0, close = 0;
    g.enemySupportHeal = function(e,...args) {
      const ok = heal.call(this,e,...args);
      if (ok && team.includes(e)) casts++;
      return ok;
    };
    g.releaseEnemyRangedBasic = function(e,...args) {
      const n = g.s.projectiles.length;
      const result = fire.call(this,e,...args);
      if (team.includes(e) && g.s.projectiles.length > n) shots.set(e.id,step);
      return result;
    };
    for (step=1;step<=200;step++) {
      const d = Math.hypot(h.x-x,h.y-y);
      g.tick(.05,d>10 ? {x:(x-h.x)/d,y:(y-h.y)/d} : {x:0,y:0});
      const active = team.filter(e=>e.hp>0 && e.aggro);
      peak = Math.max(peak,active.length);
      close = Math.max(close,active.filter(e=>Math.hypot(e.x-h.x,e.y-h.y)<=120).length);
      volley = Math.max(volley,[...shots.values()].filter(t=>t>step-20).length);
      if ([50,100,200].includes(step)) alerted.push(active.length);
    }
    console.log(mode,g.activeLivingParty().length,route,alerted.join('/'),peak,shots.size,volley,
      casts,close,team.filter(e=>e.hp<=0).length,g.zone().enemies.filter(e=>!team.includes(e)).length);
  }
}
