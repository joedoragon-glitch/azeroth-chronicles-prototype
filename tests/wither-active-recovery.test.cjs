'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
Campaign.enableRoguePlaytest();

function scene(family) {
  const g = new Campaign('normal', 'rogue', () => 0.95);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  g.s.party = [];
  Object.assign(g.hero, { x: 500, y: 1200, order: null });
  g.hero.skills.fill(1);
  const e = g.bossEnemy(g.boss(family), 'normal', { x: 570, y: 1200 });
  g.zone().enemies = [e];
  Object.assign(e, { aggro: true, maxHp: 1000, hp: 200, healCd: 0 });
  return { g, e };
}
function check(g, e, amount) {
  const before = g.targetHp(e);
  g.resolveAttack(e);
  if (e.family === 'abyss') {
    assert.equal(e.motion?.aerial, 'go-around');
    assert.equal(g.targetHp(e), before);
    e.telegraph = null;
    for (let i = 0; i < 160 && e.motion; i++) g.advanceMotion(e, 0.02);
    assert(!e.motion);
  }
  assert.equal(g.targetHp(e) - before, amount, e.family);
  const heals = g.effects.filter(x => x.type === 'heal' && x.target === e.id);
  assert.deepEqual(heals.map(x => x.amount), amount ? [amount] : []);
}
for (const [family, base] of [['citadel',100], ['darklord',50], ['abyss',80]]) {
  const {g,e} = scene(family);
  assert(g.startBossRecovery(e));
  assert(g.cast(4, e.id, false));
  check(g,e,base * 0.7);
}
{
  const {g,e} = scene('citadel');
  // Isolate overlapping applications from shared skill cooldowns.
  assert(g.cast(4,e.id,true));
  g.hero.cd[3] = 0;
  assert(g.cast(4,e.id,false));
  assert(g.startBossRecovery(e));
  e.hpTarget = 0;
  check(g,e,25);
  assert.equal(e.hp,200);
}
{
  const {g,e} = scene('darklord');
  assert(g.startBossRecovery(e));
  assert(g.cast(4,e.id,false));
  g.s.time += 30;
  check(g,e,50);
}
for (const [effect, advance] of [['supportHeal','advanceEnemySupportHeal'],
    ['hybridSelfHeal','advanceHybridSelfHeal']]) {
  const {g,e} = scene('citadel');
  assert(g.cast(4,e.id,false));
  e[effect] = { seconds:1, remaining:100 };
  g[advance](e,1);
  assert.equal(g.targetHp(e),270, effect + ' applies Wither exactly once');
  assert(!e[effect]);
}
{
  const {g,e} = scene('darklord');
  assert(g.startBossRecovery(e));
  e.secondWindCancelled = true;
  check(g,e,0);
}
{
  const {g,e} = scene('citadel');
  assert(g.startBossRecovery(e));
  for (let i = 0; i < 4; i++) {
    g.hero.cd[3] = 0;
    assert(g.cast(4,e.id,false));
  }
  e.hpTarget = 0;
  check(g,e,0);
}
console.log('PASS active self-healing, Wither stacking, rolling HP rescue, expiry and heal events');
