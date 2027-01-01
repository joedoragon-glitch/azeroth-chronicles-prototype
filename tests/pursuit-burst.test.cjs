'use strict';
const assert=require('node:assert/strict'),C=require('../src/prototype/engine');
const boss=new C();boss.enter('frontier');boss.zone().props=[];boss.s.party=[];const warlord=boss.zone().enemies.find(x=>x.family==='warlord'&&x.form==='normal');boss.zone().enemies=[warlord];Object.assign(warlord,{x:1900,y:1400,home:{x:1900,y:1400},cd:1});Object.assign(boss.hero,{x:2400,y:1400});boss.engage(warlord);boss.updateEnemies(.1);assert(warlord.pursuitBurstUsed);assert(Math.abs(warlord.x-(1900 + 166.75 * 1.5 * 0.1))<.01,'boss also bursts at 50% extra speed');
assert.equal(warlord.pursuitBurstReadyAt, boss.s.time + 5.5,
  'authored boss pursuit renewal is unchanged');
console.log('PASS native boss pursuit speed and cadence');
