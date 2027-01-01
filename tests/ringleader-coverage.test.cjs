'use strict';
const assert=require('node:assert/strict'),Campaign=require('../src/prototype/engine');
for(const level of [1,2]){
 for(const [roll,count] of [[.499,2],[.5,1]]){
  const c=new Campaign('normal','paladin',()=>roll);
  if(level===2)c.xp(c.xpRequired());
  const pair=c.zone().enemies.filter(e=>e.species==='goblin'&&!e.guard).slice(0,2);
  for(const [i,e] of pair.entries()){
   e.hp=0;e.heroParticipated=true;c.kill(e);
   assert.equal(c.hero.level,level);
   assert.equal(c.effects.filter(effect=>effect.type==='eliteWarning').length,i);
   if(!i)assert(!c.s.pending.goblin);
  }
  assert.equal(c.s.pending.goblin.count,count);
  c.updateElites(.5);
  const restored=Campaign.restore(c.snapshot(),()=>roll);
  assert.equal(restored.s.pending.goblin.delay,1.5);
  const leaders=()=>restored.zone().enemies.filter(e=>e.form==='ringleader');
  restored.updateElites(1.4);
  assert.equal(leaders().length,0);
  restored.updateElites(.11);
  assert.equal(leaders().length,count);
 }
}
console.log('PASS matching level-one and level-two waves, warnings and saved timers');
const zones=[...Campaign.data.regions.map(r=>r.id),...Campaign.dungeonIds];
let cases=0;
for(const zone of zones){
 const probe=new Campaign('normal','paladin',()=>.9);probe.enter(zone);
 if(['march','frontier'].includes(zone)){probe.s.clock=500;probe.updateNight();}
 const profiles=new Set(probe.zone().enemies.filter(e=>e.type==='mob'&&e.form==='normal').map(e=>e.species+':'+!!e.guard));
 for(const profile of profiles){
  const [species,guard]=profile.split(':');
  for(const [roll,count]of [[.9,1],[.2,2]]){
   const c=new Campaign('normal','paladin',()=>roll);c.xp(c.xpRequired());c.enter(zone);
   if(['march','frontier'].includes(zone)){c.s.clock=500;c.updateNight();}
   const victims=c.zone().enemies.filter(e=>e.species===species&&e.form==='normal'&&String(!!e.guard)===guard).slice(0,2);
   // A singleton field post can supply both kills across its individual return.
   if(victims.length===1&&!c.isDungeon()&&guard==='false'){
     const first=victims[0];first.hp=0;first.heroParticipated=true;c.kill(first);
     c.updatePacks(60);
     assert(first.hp>0,zone+' '+profile+' returns');
     victims.push(first);
   }else assert.equal(victims.length,2,zone+' '+profile+' has a matching pair');
   for(const e of new Set(victims)){e.hp=0;e.heroParticipated=true;c.kill(e);}
   const pending=c.s.pending[c.isDungeon()?zone+':'+species:species];assert(pending,zone+' '+profile+' schedules its own leader');assert.equal(pending.count,count);
   const restored=Campaign.restore(c.snapshot(),()=>roll);restored.updateElites(3);
   const leaders=restored.zone().enemies.filter(e=>e.species===species&&e.form==='ringleader'&&e.hp>0);
   assert.equal(leaders.length,count,zone+' '+profile+' spawns the saved roll');
   for(const [index,e] of leaders.entries()){const source=count===2&&index===0&&!!victims[0].ranged!==!!victims[1].ranged?victims[0]:victims[1];assert.equal(!!e.guard,guard==='true');assert.equal(!!e.nightOnly,!!victims[1].nightOnly);assert.equal(e.baseHp,source.baseHp*Campaign.rules.ringleaderScaling.hp);const power=source.baseDamage*Campaign.rules.ringleaderScaling.damage;assert.equal(e.baseDamage,e.nightOnly?power:Math.ceil(power));assert.equal(e.gold,source.gold*1.5);assert.equal(e.xp,source.xp*1.5);assert.equal(!!e.ranged,!!source.ranged);}
   cases++;
  }
 }
}
assert(cases>=44,'all regional, night and guardian species were covered');

for(const zone of ['march','frontier']){
 const c=new Campaign('normal','paladin',()=>.9);c.xp(c.xpRequired());c.enter(zone);c.s.clock=599.9;c.updateNight();
 const species=zone==='march'?'wraith':'stalker',victims=c.zone().enemies.filter(e=>e.species===species).slice(0,2);
 for(const e of victims){e.hp=0;e.heroParticipated=true;c.kill(e);}
 const nightBonus=c.s.pending[species].nightBonus;assert(nightBonus.hp>1&&nightBonus.damage>1);
 const restored=Campaign.restore(c.snapshot());restored.s.clock=0;restored.updateNight();restored.updateElites(3);
 if(zone==="march"){
  assert(!restored.s.pending.wraith,"Marches dawn cancels pending Wraiths");
  assert(!restored.zone().enemies.some(e=>e.nightOnly&&e.species==="wraith"));
  continue;
 }
 const leader=restored.zone().enemies.find(e=>e.species===species&&e.form==='ringleader');assert(leader,zone+' delayed night leader appears');
 assert.deepEqual(leader.eliteNightBonus,nightBonus);assert.equal(leader.hp,leader.baseHp*nightBonus.hp);assert.equal(leader.damage,leader.baseDamage*nightBonus.damage);
 restored.engage(leader);assert.equal(leader.maxHp,leader.baseHp*nightBonus.hp);
}
console.log('PASS '+cases+' one/two ringleader outcomes for every ordinary, night and guardian species, including reload and dawn');
