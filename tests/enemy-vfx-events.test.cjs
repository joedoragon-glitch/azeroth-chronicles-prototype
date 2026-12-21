'use strict';
const assert = require('node:assert/strict'),
  C = require('../src/prototype/engine.js'),
  V = require('../src/prototype/enemy-vfx-events.js');
const fresh = (enabled = true) => {
  const c = new C('normal', 'paladin', () => 0.5);
  c.enemyVfxEnabled = enabled;
  c.s.party = [];
  c.zone().enemies = [];
  // Isolate the VFX sidecar from Vale scenery: Cindermaw's seven native
  // seal placements require traversable ground, not a random room obstacle.
  // Gameplay state/route selection is still exercised; no route mock is used.
  c.zone().props = [];
  Object.assign(c.hero, { x: 1480, y: 1700, hp: 100000, maxHp: 100000, mp: 10000, maxMp: 10000 });
  c.line = () => true;
  return c;
};
// Every boss plan including TRUE: visual bridge cannot mutate snapshots, RNG or event statistics.
for (const b of C.data.bosses)
  for (const form of ['normal', 'true'])
    for (let index = 0; index < C.rules.attacks[b.id].length; index++) {
      const run = (enabled) => {
        const c = fresh(enabled);
        // Cindermaw's seven native seal placements require a reachable
        // arena. Use the original Crown roost exercised by the existing
        // cindermaw-ministry test; Greenwood is not its authored battlefield.
        // Keep genuine floor geometry, route checks and cast legality.
        const nativeSeals = b.id === 'cindermaw' && index === 3;
        if (nativeSeals) c.enter('crown');
        const e = c.bossEnemy(
          c.boss(b.id), form,
          nativeSeals ? { x: 2200, y: 1750 } : { x: 1400, y: 1700 },
        );
        if (nativeSeals) Object.assign(c.hero, c.safe(e.x + 70, e.y));
        c.zone().enemies = [e];
        e.aggro = true;
        assert(c.startAttack(e, c.hero, index), b.id + '/' + form + '/' + index + ': eligible native cast begins');
        c.resolveAttack(e);
        if (e.motion) for (let j = 0; j < 30 && e.motion; j++) c.advanceMotion(e, 0.05);
        c.updateProjectiles(0.1);
        return {
          snapshot: c.snapshot(),
          events: c.effects.filter((f) => f.type === 'enemyVfx'),
          c,
          e,
        };
      };
      const on = run(true),
        off = run(false);
      assert.deepEqual(
        on.snapshot,
        off.snapshot,
        b.id + '/' + form + '/' + index + ' gameplay equivalence',
      );
      assert(
        on.events.some((f) => f.stage === 'release'),
        b.id + '/' + form + '/' + index + ': release even without victim',
      );
      for (const f of on.events) {
        assert(Object.isFrozen(f));
        assert(Object.isFrozen(f.geometry));
        assert.equal(f.identity.id, 'boss/' + b.id + '/' + index);
        assert.equal(f.identity.variant, form);
        assert(!('damage' in f.geometry));
      }
    }
// Every captain plan and live tactical basic preserves the exact underlying resolution.
const rows = require('../scripts/enemy-vfx-inventory.cjs').collect();
let additional = 0;
for (const row of rows.filter((r) =>
  ['captain', 'rogue-basic', 'rogue-signature', 'night'].includes(r.group),
)) {
  const run = (enabled) => {
    const c = fresh(enabled),
      parts = row.id.split('/');
    let e = c.makeEnemy(
      { species: 'orc', level: 5, hp: 10000, damage: 20, gold: 0, xp: 0 },
      { x: 1400, y: 1700 },
    );
    if (parts[0] === 'rogue') {
      if (parts[1] === 'boss') e = c.bossEnemy(c.boss(parts[2]), 'normal', { x: 1400, y: 1700 });
      else if (parts[1] === 'captain')
        Object.assign(e, { captain: true, captainProfile: parts[2] });
      else
        Object.assign(e, {
          species: parts[3],
          guard: parts[1] === 'guardian',
          form: parts[1] === 'ringleader' ? 'ringleader' : 'normal',
          ranged: parts[2] === 'ranged',
        });
    } else if (row.group === 'captain')
      Object.assign(e, { captain: true, captainProfile: parts[1] });
    else e.species = parts[1];
    c.zone().enemies = [e];
    c.zone();
    e.aggro = true;
    if (row.group === 'rogue-basic' || row.group === 'rogue-signature')
      assert(c.tacticalRogueMove(e, c.hero, row.group === 'rogue-signature'));
    else if (row.group === 'night') assert(c.startNightSkill(e, c.hero));
    else {
      const index = Number(parts[2]),
        plan = C.rules.roomCaptains[parts[1]].attacks[index];
      e.telegraph = {
        ...plan,
        captainSkill: true,
        index,
        fromX: e.x,
        fromY: e.y,
        x: c.hero.x,
        y: c.hero.y,
        radius: (plan.radius || C.rules.bossAreaGeometry.captainDefaultOtherRadius),
        angle: 0,
        timer: plan.warning,
        total: plan.warning,
      };
    }
    c.resolveAttack(e);
    if (e.motion) for (let j = 0; j < 30 && e.motion; j++) c.advanceMotion(e, 0.05);
    c.updateProjectiles(0.1);
    return { snapshot: c.snapshot(), events: c.effects.filter((f) => f.type === 'enemyVfx') };
  };
  const on = run(true),
    off = run(false);
  assert.deepEqual(on.snapshot, off.snapshot, row.id + ' gameplay equivalence');
  assert(
    on.events.some((f) => f.identity.id === row.id && f.stage === 'release'),
    row.id + ' release identity',
  );
  additional++;
}
// True misses still produce ground payoff; repeated delivery is bounded and idempotent.
{
  const c = fresh(),
    e = c.bossEnemy(c.boss('thorn'), 'normal', { x: 1400, y: 1700 });
  c.zone().enemies = [e];
  c.hero.x = 2000;
  c.startAttack(e, { x: 1470, y: 1700 }, 0);
  c.resolveAttack(e);
  const n = c.effects.length;
  c.resolveAttack(e);
  assert.equal(c.effects.length, n);
  assert(c.effects.some((f) => f.stage === 'impact' && !f.target));
  assert(!c.effects.some((f) => f.type === 'hurt'));
}
// Source-centered summon cast, actual (not predicted) landing points.
{
  const c = fresh(),
    e = c.bossEnemy(c.boss('mire'), 'normal', { x: 1400, y: 1700 });
  c.zone().enemies = [e];
  c.startAttack(e, c.hero, 3);
  c.resolveAttack(e);
  const births = c.effects.filter((f) => f.stage === 'spawn');
  assert(births.length);
  for (const f of births) {
    const u = c.zone().enemies.find((u) => u.id === f.target);
    assert.deepEqual([f.x, f.y], [u.x, u.y]);
  }
  const release = c.effects.find((f) => f.stage === 'release');
  assert.deepEqual([release.x, release.y], [e.x, e.y]);
}
// Captain phase starts once; all actual summon identities kept.
for (const [id, p] of Object.entries(C.rules.roomCaptains)) {
  const c = fresh(),
    e = c.makeEnemy(
      { species: 'ashbeast', name: p.name, level: 5, hp: 1000, damage: 20, gold: 0, xp: 0 },
      { x: 1400, y: 1700 },
    );
  Object.assign(e, { captain: true, captainProfile: id, hp: 400 });
  c.zone().enemies = [e];
  assert(c.triggerCaptainPhase(e));
  assert(!c.triggerCaptainPhase(e));
  assert.equal(c.effects.filter((f) => f.stage === 'phase').length, 1);
}
// Defeat in the current refuge zone must not re-emit contact into the revived encounter.
for (const succession of [false, true]) {
  const run = (enabled) => {
    const c = fresh(enabled);
    c.s.challenge.succession = succession;
    c.s.challenge.fallen = [];
    c.s.refuge = 'vale';
    c.s.refugeSite = { zone: 'vale', id: 'rest' };
    const e = c.bossEnemy(c.boss('thorn'), 'normal', { x: 1400, y: 1700 });
    c.zone().enemies = [e];
    Object.assign(c.hero, { x: 1450, y: 1700, hp: 1 });
    c.startAttack(e, c.hero, 0);
    c.resolveAttack(e);
    assert(c.targetHp(c.hero) <= 0, 'lethal damage registered at impact');
    c.rollHp(c.hero, 0.1);
    assert.equal(c.s.statistics.deaths, 1);
    return c;
  };
  const on = run(true),
    off = run(false);
  assert.deepEqual(on.snapshot(), off.snapshot(), 'fatal encounter stays identical');
  assert(
    !on.effects.some((f) => f.type === 'enemyVfx' && f.epoch === on.enemyVfxEpoch()),
    'no stale impact after same-zone revival or succession defeat',
  );
}
// Projectile contacts happen after hitParty: fatal contacts must retain their original epoch.
{
  const run = (enabled) => {
    const c = fresh(enabled);
    c.s.refuge = 'vale';
    c.s.refugeSite = { zone: 'vale', id: 'rest' };
    c.clearSegment = () => true;
    const e = c.bossEnemy(c.boss('crypt'), 'normal', { x: 1400, y: 1700 });
    c.zone().enemies = [e];
    Object.assign(c.hero, { x: 1450, y: 1700, hp: 1 });
    c.startAttack(e, c.hero, 1);
    c.resolveAttack(e);
    e.telegraph = null;
    c.updateProjectiles(0.4);
    assert(c.targetHp(c.hero) <= 0, 'lethal damage registered at impact');
    c.rollHp(c.hero, 0.1);
    assert.equal(c.s.statistics.deaths, 1);
    return c;
  };
  const on = run(true),
    off = run(false);
  assert.deepEqual(on.snapshot(), off.snapshot());
  assert(
    !on.effects.some((f) => f.type === 'enemyVfx' && f.epoch === on.enemyVfxEpoch()),
    'projectiles cannot emit an old hit at the revived hero',
  );
}
// Basic-hit callbacks after revival are also from the defeated encounter.
{
  const run = (enabled) => {
    const c = fresh(enabled);
    c.s.refuge = 'vale';
    c.s.refugeSite = { zone: 'vale', id: 'rest' };
    const e = c.makeEnemy(
      { species: 'wolf', name: 'Wolf', level: 1, hp: 100, damage: 1000, gold: 0, xp: 0 },
      { x: 1400, y: 1700 },
    );
    c.zone().enemies = [e];
    c.zone();
    Object.assign(c.hero, { x: 1450, y: 1700, hp: 1 });
    // A real opening hit admits the wolf under the normal field-combat rules.
    // Forcing aggro alone sends an unadmitted enemy back to its home.
    assert(c.damage(e, 1), 'hero admits the encounter with a deliberate hit');
    assert(e.aggro, 'wolf stays engaged for the lethal basic');
    c.updateEnemies(0.1);
    assert(c.targetHp(c.hero) <= 0, 'lethal damage registered at impact');
    c.rollHp(c.hero, 0.1);
    assert.equal(c.s.statistics.deaths, 1);
    return c;
  };
  const on = run(true),
    off = run(false);
  assert.deepEqual(on.snapshot(), off.snapshot());
  assert(
    !on.effects.some((f) => f.type === 'enemyVfx' && f.epoch === on.enemyVfxEpoch()),
    'no basic or post-update cue leaks after defeat',
  );
}
// Presentation sidecar is not serialized and can be entirely disabled.
assert(!JSON.stringify(fresh().snapshot()).includes('enemyVfx'));
assert.deepEqual(V.geometry({ x: 3, y: 4, kind: 'cone', damage: 999, coefficient: 2 }), {
  x: 3,
  y: 4,
  kind: 'cone',
});
console.log(
  'PASS enemy VFX bridge: 92 boss/TRUE and ' +
    additional +
    ' captain/rogue/night equivalence runs, miss/dedupe, spawn origins, phase delivery, save exclusion',
);
