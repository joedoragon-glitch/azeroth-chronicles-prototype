'use strict';
const assert = require('node:assert/strict');
const R = require('../src/prototype/rules.js');
const limit = R.warningLimit;
assert.equal(limit, 1.25);
assert.equal(limit, Math.max(...Object.values(R.chargedSkills.heroPreparation).flatMap(Object.values)));
assert(R.chargedSkills.holdSeconds <= limit);
assert.equal(R.boardWarning, limit);
let checked = 0;
function check(group,path) {
  for (const [name,value] of Object.entries(group)) {
    if (typeof value === 'number' && /warning$/i.test(name)) {
      assert(value >= 0 && value <= limit, path+'.'+name);
      checked++;
    } else if (value && typeof value === 'object') check(value,path+'.'+name);
  }
}
for (const name of ['attacks','roomCaptains','bossRecovery','tacticalFoundation'])
  check(R[name],name);
assert(checked > 100);
assert.deepEqual(R.attacks.thorn.map(a=>a.warning), [.8,1.25,1.2,.9]);
assert.deepEqual(R.roomCaptains['vale-mason'].attacks.map(a=>a.warning),[1.25,1.25,1.25]);
assert.equal(R.roomCaptains['vale-mason'].overtime.warning,limit);
assert.equal(R.roomCaptains['supply-march'].attacks.some(a=>a.warning===0),true);
assert.equal(R.attacks.crypt[3].pairWarning,.85);
const rematch = plan => R.rematchWarning(plan,plan.warning,R.rematchAdaptation.field);
assert(Math.abs(rematch(R.attacks.thorn[1])-1.17)<1e-9);
assert.equal(rematch(R.attacks.mire[3]),limit);
assert(Math.abs(rematch(R.attacks.thorn[0])-.72)<1e-9);
console.log('PASS',checked,'combat warning values, hero and companion preparation, board and rematches');

// Environmental traps share the cap. Keep the active window and cadence intact.
const C = require('../src/prototype/engine.js');
const game = new C();
game.enter('crypt');
const tune = R.dungeonTrapTuning.crypt;
const original = game.traps()[0];
assert.equal(original.warningTime,.93);
for (const table of [R.dungeonTrapTuning,R.outdoorMiniTrapTuning,R.sideDungeonTrapTuning])
  for (const cfg of Object.values(table)) assert(cfg.warning <= limit);
const saved = tune.warning;
try {
  for (const seconds of [2,undefined,.7]) {
    tune.warning = seconds;
    const trap = game.traps()[0];
    assert.equal(trap.warningTime,seconds===.7 ? .7 : limit);
    for (const key of ['cycleLength','activeTime','phase','damageFraction'])
      assert.equal(trap[key],original[key]);
  }
} finally {
  tune.warning = saved;
}
console.log('PASS regional, over-limit, fallback and shorter trap warnings');
// The first active frame, and only that cycle's first contact, applies damage.
const t = game.traps()[0];
game.s.party = [];
Object.assign(game.hero,{x:t.x,y:t.y,immune:0,hp:1000,maxHp:1000});
game.s.mercyTime = 0;
game.traps = () => [t];
t.phase = t.warningTime-.001;
game.updateTraps(.001);
assert.equal(game.targetHp(game.hero),1000);
t.phase = t.warningTime;
game.updateTraps(.001);
const after = game.targetHp(game.hero);
assert(after < 1000);
t.phase += .05;
game.updateTraps(.05);
assert.equal(game.targetHp(game.hero),after);
console.log('PASS trap contact at the warning boundary and once per cycle');
