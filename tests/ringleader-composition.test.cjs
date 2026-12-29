'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const R = require('../src/prototype/rules');
const fresh = () => new C('normal', 'ranger', () => 0.8);
const reload = g => C.restore(JSON.parse(JSON.stringify(C.exportSnapshot(g.snapshot()))), () => 0.8);
const mob = (g, role) => g.zone().enemies.find(e =>
  e.species === 'goblin' && e.form === 'normal' && !!e.ranged === (role === 'R'));
const live = g => g.zone().enemies.filter(e => e.eliteKey === 'goblin' && e.hp > 0 && !e.surrendered);
for (const pair of ['MM', 'MR', 'RM', 'RR']) {
  for (const roll of [0.49999, 0.5]) {
    let g = fresh();
    g.streak(mob(g, pair[0]));
    g = reload(g);
    let rolls = 0;
    g.random = () => { rolls++; return roll; };
    g.streak(mob(g, pair[1]));
    const expected = roll < 0.5 ? pair : pair[1];
    assert.equal(rolls, 1);
    assert.equal(g.s.pending.goblin.count, expected.length);
    g.streak(mob(g, 'M'));
    g.streak(mob(g, 'R'));
    assert.equal(rolls, 1);
    g.updateElites(1);
    assert.equal(live(g).length, 0);
    g = reload(g);
    g.updateElites(1);
    const roles = () => live(g).map(e => e.ranged ? 'R' : 'M').join('');
    assert.equal(roles(), expected);
    for (const e of live(g)) {
      const base = mob(g, e.ranged ? 'R' : 'M');
      assert.equal(e.name, base.name + ' Ringleader');
      assert.equal(e.baseHp, base.baseHp * R.ringleaderScaling.hp);
      assert.equal(e.baseDamage, base.baseDamage * R.ringleaderScaling.damage);
      assert.equal(e.projectileStyle, base.projectileStyle);
      assert.equal(!!g.enemyHealProfile(e), !!e.ranged);
    }
    const old = g.snapshot();
    delete old.pending.goblin.active;
    g = C.restore(old);
    g.updateElites(3);
    assert.equal(roles(), expected);
    if (expected.length === 2) {
      Object.assign(live(g)[0], { hp: 0, deathPaid: true });
      g = reload(g);
      g.updateElites(3);
      assert.equal(roles(), expected[1]);
    }
    const current = g.s.pending.goblin;
    g.streak(mob(g, 'R'));
    g.streak(mob(g, 'M'));
    assert.equal(g.s.pending.goblin, current);
    g.settleSurrender(live(g)[0]);
    g.updateElites(0.1);
    assert.equal(g.s.pending.goblin, undefined);
    g.streak(mob(g, 'M'));
    g.streak(mob(g, 'R'));
    assert.ok(g.s.pending.goblin);
  }
}
// A complete pair is consumed during the lock. One unfinished kill only
// survives if the last leader dies without hero participation.
for (const participated of [true, false]) {
  const game = fresh();
  game.streak(mob(game, 'M'));
  game.streak(mob(game, 'R'));
  game.updateElites(2);
  game.streak(mob(game, 'M'));
  const leader = live(game)[0];
  Object.assign(leader, { heroParticipated: participated, hp: 0 });
  game.kill(leader);
  game.updateElites(0.1);
  assert.equal(game.s.pending.goblin, undefined);
  game.streak(mob(game, 'R'));
  assert.equal(!!game.s.pending.goblin, !participated);
}
const g = fresh();
g.s.streak = { key: 'goblin', count: 1 };
g.random = () => 0.1;
g.streak(mob(g, 'R'));
g.updateElites(2);
assert.deepEqual(live(g).map(e => e.ranged), [true, true]);
console.log('PASS Ringleader composition, roll boundary, lock, old and new save continuity');
