'use strict';
// Same deterministic staging as #1082's trained Paladin probe, plus intact household runs.
const root = require('node:path').resolve(process.argv[2] || '.');
const Campaign = require(root + '/src/prototype/engine');
const { completeFieldOpening } = require(root + '/tests/helpers/field-opening.cjs');
Campaign.enableRoguePlaytest();
// Optional one-move rollback in this process only. No change to the checked-out game.
if (process.argv[5] === 'short') {
  Campaign.rules.roomCaptains['supply-highlands'].attacks[2].dizzySeconds = 1.5;
} else if (process.argv[5] === 'no-push') {
  // Preserve targeting flags. Only skip the native displacement.
  const knockback = Campaign.prototype.ordinaryKnockback;
  Campaign.prototype.ordinaryKnockback = function (origin, victim, distance, ...args) {
    if (!this._testingBadDeal) return knockback.call(this,origin,victim,distance,...args);
  };
} else if (process.argv[5] === 'no-dizzy') {
  const apply = Campaign.prototype.applyDizzy;
  Campaign.prototype.applyDizzy = function (...args) {
    if (!this._testingBadDeal) return apply.apply(this,args);
  };
}
if (['no-dizzy','no-push'].includes(process.argv[5])) {
  const resolve = Campaign.prototype.resolveArea;
  Campaign.prototype.resolveArea = function (unit, attack) {
    this._testingBadDeal = attack.captainProfile === 'supply-highlands' && attack.index === 2;
    try { return resolve.call(this,unit,attack); } finally { this._testingBadDeal = false; }
  };
} else if (/^[012]$/.test(process.argv[5])) {
  const i = Number(process.argv[5]);
  const original = require(require('node:path').resolve(process.argv[6]) + '/src/prototype/rules');
  Campaign.rules.roomCaptains['supply-highlands'].attacks[i] =
    original.roomCaptains['supply-highlands'].attacks[i];
}
function fight(mode, cls, i, scenario) {
  const seed = (113 + i * 2654435761) >>> 0;
  let state = seed;
  const g = new Campaign(mode, cls, () => (state = (Math.imul(state,1664525) + 1013904223) >>> 0) / 4294967296);
  completeFieldOpening(g);
  g.skipTutorial();
  g.enter('supply-highlands');
  const z = g.zone(), e = z.enemies.find(u => u.roomCaptain), h = g.hero;
  g.s.mercyTime = 0;
  g.s.time = 30;
  g.s.party = [];
  if (scenario === 'isolated') {
    z.enemies = [e];
    g.zone = () => z;
    g.syncTreasuryRecovery = () => {};
  }
  for (let j = 0; j < 40; j++) {
    g.s.time += .05;
    g.updateEnemies(.05);
  }
  while (h.level < e.level) g.xp(g.xpRequired());
  Object.assign(h, {x:e.x - 55, y:e.y, immune:0, order:null, weapon:2, armorTier:2});
  h.skills[0] = 3;
  g.s.expeditionRank = 3;
  if (scenario !== 'isolated') h.gold = 500;
  const trained = scenario === 'trained';
  if (trained) {
    g.s.expeditionRank = 6;
    g.s.companionVitalityRank = 3;
    g.s.companionCombatTraining = 3;
    h.skills.fill(3);
    if (h.rangerLevels) for (const k of Object.keys(h.rangerLevels)) h.rangerLevels[k]=3;
    for(const slot of [2,0,1,2,0,1,2]) g.talent(slot);
  }
  for (const type of ['archer','soldier','archer','soldier','archer','soldier'].slice(0,g.expeditionPartyCap())) {
    const ally = g.unit(type,h.x - 20,h.y + g.s.party.length * 15);
    ally.active = true;
    g.s.party.push(ally);
  }
  const out = {mode,cls,seed,scenario,gold:h.gold,party:g.activeParty().length,phase:false,casts:[0,0,0],end:'time'};
  const deaths = g.s.statistics.deaths, start = g.startCaptainAttack;
  g.startCaptainAttack = function(u,...args) {
    const ok = start.call(this,u,...args);
    if (ok && u === e) out.casts[u.lastCaptainAttack]++;
    return ok;
  };
  g.lockTappedEnemy(e);
  for(let n=0;n<1200;n++){
    if(n%10===0) g.cast(trained ? 1 + (n/10)%5 : 1,e.id);
    const dx=e.x-h.x, dy=e.y-h.y, d=Math.hypot(dx,dy)||1;
    let input;
    if(scenario==='mobile' || trained){
      const range=['ranger','mage'].includes(cls)?240:60;
      const radial=Math.sign(d-range);
      input=e.telegraph && !e.telegraph.rogueMove ? {x:-dy/d,y:dx/d}
        : Math.abs(d-range)>20 ? {x:radial*dx/d,y:radial*dy/d} : undefined;
    }
    g.tick(.05,input);
    out.time=(n+1)/20;
    out.phase ||= !!e.captainPhase;
    out.remaining=Math.round(e.hp);
    if (g.s.statistics.deaths!==deaths || h.hp<=0) { out.end='hero'; break; }
    if (e.surrendered || e.hp<=0) { out.end='captain'; break; }
    if (g.zoneId!==z.id || !z.enemies.includes(e)) { out.end='exit'; break; }
  }
  console.log(JSON.stringify(out));
}
for(const scenario of process.argv[3]?[process.argv[3]]:['isolated','household','mobile','trained'])
  for(const mode of process.argv[5] ? ['normal'] : ['normal','nightmare'])
    for(const cls of process.argv[5] ? ['paladin'] : ['paladin','mage','ranger','rogue'])
      for(let i=0;i<Number(process.argv[4]||6);i++)fight(mode,cls,i,scenario);
