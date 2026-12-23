'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const claimThrone = require('./helpers/claim-throne.cjs');
const fresh = (mode = 'normal') => new C(mode, 'paladin', () => .9);
function prepared(mode) {
  const g = fresh(mode);
  g.xp(g.xpRequired());
  g.enter('vale');
  const z = g.zone();
  const boss = z.enemies.find(e => e.family === 'thorn' && e.type === 'boss');
  const mira = z.npcs.find(n => n.id === 'cage-thorn');
  assert(boss && mira, 'native arrival gate has admitted the encounter');
  const guardians = z.enemies.filter(e => e.mini === 'field-thorn');
  assert.equal(guardians.length, 4);
  assert.equal(guardians.filter(e => e.ranged).length, 3);
  return {g,z,boss,mira,guardians};
}
function defeatAndRescue(g,boss,mira) {
  boss.hp = 0;
  boss.heroParticipated = true;
  g.kill(boss);
  assert(!g.s.quests['quest-0'].done, 'defeat alone is insufficient');
  const crowns = g.hero.gold;
  Object.assign(g.hero, {x:mira.x,y:mira.y});
  assert(g.interact(mira));
  return crowns;
}
for (const mode of ['normal','nightmare']) {
  const {g,z,boss,mira,guardians} = prepared(mode);
  const q = g.questDefs().find(q => q.id === 'quest-0');
  assert.equal(q.objective,'Defeat Thornfang; free Mira');
  assert.equal(q.clear,undefined);
  assert(!g.questProgress(q).includes('guardians'));
  assert(!g.miniStatus('field-thorn').includes('local quest reward'));
  assert(!g.rescue('thorn'),'no rescue before the key');
  const homes = guardians.map(e=>({...e.home}));
  const crowns = defeatAndRescue(g,boss,mira);
  assert(g.s.quests[q.id].done && g.s.quests[q.id].paid);
  assert.equal(g.hero.gold,crowns+q.gold);
  assert.equal(g.questDestination(q.id),null);
  assert(guardians.every(e=>e.hp>0));
  assert.deepEqual(guardians.map(e=>e.home),homes);
  assert(!z.minis[0].cleared);
  const restored = C.restore(g.snapshot());
  restored.checkQuests();
  assert.equal(restored.hero.gold,g.hero.gold);
  assert(!restored.claim(q.id));
  assert(restored.s.quests[q.id].paid);
  assert.equal(restored.zone().enemies.filter(e=>e.mini==='field-thorn'&&e.hp>0).length,4);
}
// Simulate the actual old rule, then restore against the new rule.
let legacy;
const rule=C.rules.quests[0];
try {
  rule.clear='field-thorn';
  const {g,boss,mira}=prepared('normal');
  defeatAndRescue(g,boss,mira);
  assert(g.s.rescued.thorn && !g.s.quests['quest-0'].paid);
  legacy=g.snapshot();
} finally {delete rule.clear;}
const upgraded=C.restore(legacy);
assert(upgraded.s.quests['quest-0'].paid);
assert.equal(upgraded.hero.gold,legacy.hero.gold+45);
assert.equal(C.restore(upgraded.snapshot()).hero.gold,upgraded.hero.gold);
for (const q of upgraded.questDefs().filter(q=>q.kind==='rescue'&&['mire','ridge','warlord','cindermaw'].includes(q.target)))
  assert.equal(q.clear,'field-'+q.target);
// Peace must not turn an unearned rescue into a quest reward.
const peaceful=fresh();
for(const b of C.data.bosses)peaceful.victory(b.id,'normal');
for(const id of ['darklord',...C.dungeonIds])peaceful.victory(id,'true');
claimThrone(peaceful);
peaceful.checkEnding();
assert(peaceful.s.quests['quest-0'].closedByPeace);
const gold=peaceful.hero.gold;
assert(peaceful.rescue('thorn'));
assert(!peaceful.s.quests['quest-0'].paid);
assert.equal(peaceful.hero.gold,gold);
console.log('PASS Mira quest: Normal/Nightmare, living guardians, v4 unpaid rescue migration, once-only rewards, other field quests and peace');
