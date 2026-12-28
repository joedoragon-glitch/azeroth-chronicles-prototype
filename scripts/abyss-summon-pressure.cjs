'use strict';
// Matched stress test. Start at the lower landing with a full flight.
// Inject post-mitigation damage to isolate healing from hero class/DPS.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const plan = C.rules.dungeonArchitecture.abyss;
for (const mode of ['normal','nightmare']) for (const form of ['normal','true','awakened']) {
  for (const focus of ['boss','summons','ringleaders'].slice(0,form==='normal'?2:3)) {
    let seed = 73;
    const g = new C(mode,'paladin',()=>.73);
    g.enter('frontier');
    g.enter('abyss');
    const z = g.zone();
    z.abyssStage = 'final';
    Object.assign(z.npcs.find(n=>n.kind==='cage'),plan.interception.release);
    const slot = z.enemies.findIndex(e=>e.type==='boss');
    if (form !== 'normal') {
      z.enemies.splice(slot,1);
      g.victory('abyss','normal');
      if (form==='awakened') g.awaken(20);
      else g.s.pending.abyss = {kind:'dungeon', count:1};
      g.activatePending();
    }
    const b = z.enemies.find(e=>e.type==='boss');
    assert.equal(b.form,form==='normal'?'normal':'true');
    if (form==='awakened') assert.equal(b.awakeningStatsLevel,22);
    const down = plan.passages[0];
    g.s.expeditionRank = 6;
    Object.assign(g.hero,{x:down.x,y:down.y,level:b.level,immune:100});
    g.s.party = Array.from({length:6},(_,i)=>g.unit(i%2?'archer':'soldier',down.x,down.y));
    for (const ally of g.s.party) ally.immune = 100;
    assert(g.interact(down));
    g.engage(b,true,false);
    g.summonBossAdds(b,g.trueSummonPlan(b),g.bossSummonCap(b));
    const adds = ()=>g.bossOwnedSummons(b);
    assert.equal(adds().length,form==='normal'?3:6);
    const species = adds()[0].species;
    let paid = 0, source, other = 0, peak = 0, shots = 0;
    const advance = g.advanceEnemySupportHeal, heal = g.healHp, fire = g.releaseEnemyRangedBasic;
    g.advanceEnemySupportHeal = function(e,dt,key='supportHeal'){
      source = e===b && adds().some(u=>u.id===e[key]?.source);
      try {return advance.call(this,e,dt,key)} finally {source=false}
    };
    g.healHp = function(u,...args) {
      const amount = heal.call(this,u,...args);
      if (u===b && amount>0) {
        if (source) paid+=amount;
        else other+=amount;
      }
      return amount;
    };
    g.releaseEnemyRangedBasic = function(e,...args) {
      if (e.owner===b.id) shots++;
      return fire.call(this,e,...args);
    };
    g.random = ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    let ticks = 0;
    for (;ticks<900 && b.hp>0;ticks++) {
      peak = Math.max(peak,z.enemies.filter(e=>e.guard && e.hp>0 && e.aggro && plan.below(e)).length);
      const target = focus!=='boss' && adds().find(u=>g.targetHp(u)>0 && (focus==='summons'||u.form==='ringleader')) || b;
      if (g.targetHp(target)>0) g.commitEnemyHpDamage(target,b.maxHp*.05*.05,'hero',g.hero);
      g.tick(.05);
    }
    assert.equal(g.zone(),z);
    const percent = n=>Math.round(1000*n/b.maxHp)/10;
    console.log(JSON.stringify({mode,form,focus,species,seconds:ticks/20,hp:percent(b.hp),
      ownedHealing:percent(paid),otherHealing:percent(other),peak,shots}));
  }
}
