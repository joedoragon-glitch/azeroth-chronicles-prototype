'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
for (const mode of ['normal', 'nightmare']) {
  for (const state of ['normal', 'early', 'awakening']) {
    const g = new C(mode, 'paladin', () => .73);
    g.enter('frontier');
    g.enter('abyss');
    const z = g.zone();
    if (state !== 'normal') {
      z.enemies = z.enemies.filter(e => e.type !== 'boss');
      g.victory('abyss', 'normal');
      if (state === 'awakening') g.awaken(20);
      else g.s.pending.abyss = {kind: 'dungeon', count: 1};
      g.activatePending();
      assert.equal(g.s.origins.abyss, state);
    }
    z.abyssStage = 'final';
    const b = z.enemies.find(e => e.type === 'boss');
    assert(!z.enemies.some(e => e.species === 'hatchling'));
    Object.assign(g.hero, {x: b.x + 80, y: b.y, immune: 60});
    g.engage(b, true, false);
    const owned = () => g.bossOwnedSummons(b);
    const cast = () => {
      assert(g.startAttack(b, g.hero, 3));
      assert.equal(b.telegraph.name, 'Scramble Order');
      g.resolveAttack(b);
      b.telegraph = null;
    };
    cast();
    const n = state === 'normal' ? 3 : 6;
    assert.equal(owned().length, n);
    for (const u of owned()) {
      assert(u.summon && u.ranged && u.hybrid && !u.guard && (!u.pack || u.pack === b.id + '-summons'));
      assert.equal(u.species, 'hatchling');
      assert.equal(u.xp + u.gold, 0);
      assert.equal(u.shotRange, 320);
      assert.equal(u.shotSpeed, 680);
    }
    const leaders = owned().filter(u => u.form === 'ringleader');
    assert.equal(leaders.length, n === 6 ? 2 : 0);
    const e = owned().find(u => u.form === 'normal');
    Object.assign(e, {x: b.x, y: b.y});
    g.enemyStartBasic(e, g.hero, true);
    const p = g.s.projectiles.at(-1);
    assert.deepEqual([p.species, p.style, p.speed, p.manaDrain, p.slow],
      ['hatchling', 'cinder', 884, 0, 0]);
    g.enemyStartBasic(e, g.hero, false);
    assert(g.effects.some(f => f.type === 'swing' && f.source === e.id));
    e.hp *= .5;
    b.hp *= .5;
    assert(g.enemyHybridSelfHeal(e));
    assert.equal(e.hybridSelfHeal.seconds, 3);
    assert.equal(e.hybridSelfHealCd, 7);
    assert(g.enemySupportHeal(e));
    assert.equal(b.supportHeal.skill, 'Wingman');
    assert.equal(b.supportHeal.source, e.id);
    for (const u of [e, ...leaders]) {
      Object.assign(u, {x: b.x, y: b.y});
      if (u !== e) {
        u.supportHealCd = 5;
        if (u === leaders[0]) {
          assert(g.enemySupportHeal(u));
          assert.equal(b.areaHeal.skill, 'Formation Recovery');
          assert.equal(u.areaHealCd, 8);
        }
      }
      assert(g.tacticalRogueMove(u, g.hero, true));
      assert.equal(u.telegraph.name, u === e ? 'Break Turn' : 'Crosswind');
      g.tacticalResolveRogueMove(u, u.telegraph);
    }
    e.hp = 0;
    g.kill(e);
    assert.equal(owned().length, n - 1);
    g.summonBossAdds(b, g.trueSummonPlan(b), n);
    assert.equal(owned().length, n);
    assert.equal(g.summonBossAdds(b, g.trueSummonPlan(b), n), 0);
    b.hp = 0;
    g.kill(b);
    assert.equal(owned().length, 0);
    console.log('PASS', mode, state);
  }
}
assert.equal(C.rules.trueBossSummons.families.cindermaw.species, 'ashbeast');
