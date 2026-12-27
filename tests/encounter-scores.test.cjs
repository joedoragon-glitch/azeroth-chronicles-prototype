'use strict';
// Staged selections, no claim about campaign difficulty. Run with optional family IDs.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const R = require('../src/prototype/rules.js');
const classes = ['paladin', 'mage', 'ranger', 'rogue'];
const filter = process.argv.slice(2);
const g = new C('normal', 'mage', () => .95);
const z = g.zone();
g.line = () => true; // Isolate target priority in an open lane.
g.clearSegment = () => true;
g.blocked = () => false;
g.route = (_,point) => [point];
for (const key of ['props','buildings','npcs','enemies']) z[key] = [];
g.s.party = [];
g.s.mercyTime = 0;
g.s.time = 30;
const pos = {x:1400, y:1700};
function scene(id, mode, cls, gap) {
  g.s.phase = mode === 'awakening' ? 'awakening' : 'adventure';
  Object.assign(g.hero,{class:cls, x:pos.x + gap, y:pos.y, hp:10000, maxHp:10000});
  const e = R.roomCaptains[id] ? Object.assign(g.makeEnemy(
    {species:'goblin',name:id,level:4,hp:10000,damage:100,xp:0,gold:0},pos),
    {captain:true,roomCaptain:id !== 'frontier-overseer',fieldCaptain:id === 'frontier-overseer',
      captainProfile:id,captainOpeningSummon:true}) :
    g.bossEnemy(g.boss(id),mode === 'normal' ? 'normal' : 'true',pos);
  z.enemies = [e];
  return e;
}
function check(id, mode, rows) {
  if (filter.length && !filter.includes(id)) return;
  const captain = R.roomCaptains[id], plans = captain?.attacks || R.attacks[id];
  assert.deepEqual(Object.keys(rows).sort(), [...classes].sort());
  const samples = [];
  for (const cls of classes) {
    const row = rows[cls];
    assert.equal(row.length, plans.length);
    assert(row.every(n => Number.isInteger(n) && n >= 1 && n <= 5));
    const gap = cls === 'ranger' || cls === 'mage' ? 370 : 95;
    const e = scene(id, mode, cls, gap);
    let weights;
    if (captain) {
      if (id === 'supply-crown') {
        e.neutral = false;
        weights = row.map((w,i) => g.dreadEligible(e,g.hero,i) ? w : 0);
      } else weights = row.map((w,i) => plans[i].kind === 'cone' && gap > plans[i].radius + 25 ? 0 : w);
    } else {
      assert.equal(g.bossSkillScores(e), rows);
      if (id === 'citadel') {
        assert.equal(g.chooseBossAttack(e,g.hero),3); // Compulsory board first.
        e.board = {phase:'warn'};
      }
      weights = g.bossAttackWeights(e, g.hero);
      weights.forEach((w,i) => { if (w) assert.equal(w,row[i],id+' '+cls+' '+i); });
    }
    const total = weights.reduce((a,b) => a+b,0);
    assert(total > 0);
    let offset = 0;
    for (const [i,w] of weights.entries()) {
      if (!w) continue;
      // Sample each interval with its own move also recorded as the previous one.
      const value = (offset + w/2) / total;
      offset += w;
      g.random = () => value;
      e.telegraph = null;
      e.sequence = [];
      e.lastCaptainAttack = e.lastAttackIndex = i;
      if (captain) assert(g.startCaptainAttack(e,g.hero), id+' '+i);
      else assert(g.startAttack(e,g.hero), id+' '+i);
      assert.equal(e.telegraph.index, i, id+' '+cls+' repeat '+i);
    }
    samples.push(weights.join('')+'/'+total);
  }
  console.log('PASS', mode, id, ...samples);
}
for (const [id,p] of Object.entries(R.roomCaptains))
  if (p.targetWeights && id !== 'vale-mason') check(id,'normal',p.targetWeights);
for (const [mode,group] of Object.entries(R.bossScores))
  for (const [id,rows] of Object.entries(group)) check(id,mode,rows);

if (!filter.length || filter.includes('supply-vale')) {
  const e = scene('supply-vale','normal','mage',180);
  const soldier = {id:'guard',type:'soldier',hp:90,x:1490,y:1700};
  // Mixed row 3,4,5,2,5. The second circle uses Mage priority.
  g.random = () => .76;
  assert(g.startCaptainAttack(e,soldier));
  assert.equal(e.telegraph.index,4);
  const wolf = scene('thorn','normal','mage',370);
  assert.deepEqual(g.bossAttackWeights(wolf,soldier),[5,5,3,3]);
  wolf.summonCd = 1;
  assert.equal(g.bossAttackWeights(wolf,soldier)[3],0);
}
if (!filter.length || filter.includes('thorn')) {
  // One identical roll in melee. Pressure the front line or close on a Ranger.
  for (const [cls,index] of [['paladin',0],['ranger',1]]) {
    const e = scene('thorn','normal',cls,95);
    g.random = () => .2;
    assert(g.startAttack(e,g.hero));
    assert.equal(e.telegraph.index,index);
    if (index === 1) assert(e.telegraph.landing);
  }
  const e = scene('crypt','normal','mage',370);
  e.anastylosisCd = 8;
  assert.equal(g.bossAttackWeights(e)[5],0);
}
if (!filter.length || filter.includes('archive')) {
  // Same long lane, direct Mage cooldown pressure vs Ranger movement denial.
  const e = scene('archive','normal','mage',370);
  g.random = () => .94;
  assert(g.startAttack(e,g.hero));
  assert(e.telegraph.sabotage);
  assert.equal(g.bossAttackWeights(e)[4],0);
  const before = g.hero.cd.reduce((a,b) => a+b,0);
  g.resolveAttack(e);
  assert.equal(g.hero.cd.reduce((a,b) => a+b,0),before+3);
  const croc = scene('mire','normal','ranger',370);
  g.random = () => .35;
  assert(g.startAttack(croc,g.hero));
  assert(croc.telegraph.charge);
  const caster = scene('mire','normal','mage',370);
  assert(g.startAttack(caster,g.hero));
  assert(caster.telegraph.persistent);
}
if (!filter.length || filter.includes('ridge')) {
  g.random = () => .35;
  const caster = scene('ridge','normal','mage',370);
  assert(g.startAttack(caster,g.hero));
  assert(caster.telegraph.cargo);
  g.resolveAttack(caster);
  assert.equal(g.s.projectiles.pop().style,'cargo');
  const kiter = scene('ridge','normal','ranger',370);
  assert(g.startAttack(kiter,g.hero));
  assert(kiter.telegraph.charge);
  const stone = scene('mine','normal','paladin',95);
  g.random = () => .55;
  assert(g.startAttack(stone,g.hero));
  assert(stone.telegraph.doubleWave);
  assert.equal(stone.sequence[0].timer,.7);
}
if (!filter.length || filter.includes('abyss')) {
  g.random = () => .4;
  for (const cls of ['mage','ranger']) {
    const captain = scene('frontier-overseer','normal',cls,370);
    assert(g.startCaptainAttack(captain,g.hero));
    assert.equal(captain.telegraph.index,cls === 'mage' ? 1 : 2);
    const dragon = scene('abyss','normal',cls,370);
    assert(g.startAttack(dragon,g.hero));
    assert.equal(dragon.telegraph.index,cls === 'mage' ? 1 : 2);
    if (cls === 'ranger') {
      assert(dragon.telegraph.flightPath.length);
      assert(dragon.sequence[0].flightPath.length);
    }
  }
  const chief = scene('warlord','normal','ranger',370);
  chief.hp = chief.maxHp * .4;
  chief.summonCd = 4;
  assert.deepEqual(g.bossAttackWeights(chief),[0,3*2.25,0,5*2.25]);
}
if (!filter.length || filter.includes('darklord')) {
  const herd = scene('supply-crown','normal','ranger',370);
  herd.captainOpeningSummon = false;
  g.random = () => .01;
  assert(g.startCaptainAttack(herd,g.hero));
  assert.equal(herd.telegraph.index,3);
  const minister = scene('cindermaw','normal','ranger',370);
  minister.cinderCordon = {};
  minister.summonCd = 5;
  assert.equal(g.chooseBossAttack(minister,g.hero),-1);
  for (const cls of ['mage','ranger']) {
    const lord = scene('darklord','normal',cls,370);
    assert.equal(g.bossAttackWeights(lord)[4],0);
    g.random = () => .43;
    assert(g.startAttack(lord,g.hero));
    assert.equal(lord.telegraph.index,cls === 'mage' ? 2 : 1);
    lord.hp = .3 * lord.maxHp;
    assert(g.bossAttackWeights(lord)[4] > 0);
  }
}
if (!filter.length || filter.includes('cindermaw')) {
  const e = scene('cindermaw','normal','mage',240);
  const ash = g.makeEnemy({species:'ashbeast',name:'responder',level:5,hp:100,damage:5},
    {x:e.x+60,y:e.y});
  Object.assign(ash,{type:'mob',species:'ashbeast',neutral:false,hp:40,maxHp:100});
  z.enemies.push(ash);
  const soldier = {id:'soldier',type:'soldier',hp:80,x:e.x+80,y:e.y};
  const w = g.bossAttackWeights(e,soldier);
  assert.equal(w[4],5,'Equalisation uses healthiest Mage rather than the Soldier');
  assert.equal(w[1],4);
  assert(w[2] && w[5],'a real ally unlocks protection and delegation');
}
if (!filter.length || filter.includes('darklord')) {
  assert.deepEqual(Object.keys(R.bossScores.true).sort(),C.data.bosses.map(b => b.id).sort());
  for (const cls of ['mage','ranger']) {
    const lord = scene('darklord','true',cls,370);
    assert.equal(g.bossSummonCap(lord),6);
    g.random = () => .4;
    assert(g.startAttack(lord,g.hero));
    assert.equal(lord.telegraph.index,cls === 'mage' ? 2 : 1);
    lord.hp = lord.maxHp * .31;
    assert.equal(g.bossAttackWeights(lord)[4],0);
    lord.hp = lord.maxHp * .3;
    assert.equal(g.bossAttackWeights(lord)[4],cls === 'mage' ? 5*2.25 : 4*2.25);
  }
  const keeper = scene('archive','true','mage',370);
  g.random = () => .12;
  assert(g.startAttack(keeper,g.hero));
  assert.equal(keeper.sequence[0].name,'Shifting water channels');
  const dragon = scene('abyss','true','paladin',95);
  assert(g.startAttack(dragon,g.hero));
  assert.equal(dragon.sequence[0].name,'Delayed flame patch');
  const sentinel = scene('citadel','true','ranger',370);
  sentinel.board = {phase:'warn'};
  g.random = () => .48;
  assert(g.startAttack(sentinel,g.hero));
  assert.equal(sentinel.telegraph.opening,2.5);
}
if (!filter.length || filter.includes('awakening')) {
  assert.deepEqual(Object.keys(R.bossScores.awakening).sort(),[...C.dungeonIds].sort());
  assert.deepEqual(Object.keys(R.bossScores.normal).sort(),Object.keys(R.attacks).sort());
  for (const profile of Object.values(R.roomCaptains)) assert(profile.targetWeights);
  const field = scene('thorn','true','ranger',370);
  g.s.phase = 'awakening';
  assert.equal(g.bossSkillScores(field),R.bossScores.true.thorn);
  const early = scene('crypt','true','ranger',370);
  g.random = () => .285;
  assert(g.startAttack(early,g.hero));
  assert.equal(early.telegraph.index,2);
  const late = scene('crypt','awakening','ranger',370);
  assert(g.startAttack(late,g.hero));
  assert.equal(late.telegraph.index,1);
  assert(late.telegraph.staggered);
  const sentinel = scene('citadel','awakening','paladin',95);
  sentinel.board = {phase:'warn'};
  assert.equal(g.bossAttackWeights(sentinel)[1],0);
  const guard = g.makeEnemy({species:'crownguard',level:14,hp:500,damage:10},
    {x:sentinel.x+30,y:sentinel.y+30});
  Object.assign(guard,{species:'crownguard',awakenedGuard:true,neutral:false});
  z.enemies.push(guard);
  assert.equal(g.bossAttackWeights(sentinel)[1],4);
}
