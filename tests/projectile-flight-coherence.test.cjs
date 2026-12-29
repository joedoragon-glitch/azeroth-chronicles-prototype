'use strict';
// #892: source-authoritative velocity, time-independent reach, saved v4
// speed-field compatibility, and independent global tuning controls.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const R = C.rules;
const close = (a, b, why) => assert(Math.abs(a - b) < 1e-7, why + ': ' + a + ' vs ' + b);
const room = () => {
  const g = new C('normal', 'paladin', () => 0.9);
  g.enter('crypt');
  g.zone().enemies = [];
  g.zone().props = [];
  g.s.party = [];
  Object.assign(g.hero, { x: 500, y: 500, hp: 100000, maxHp: 100000 });
  return g;
};
const ranged = (g, species, staleSpeed) => {
  const e = g.makeEnemy(
    { species, name: species + ' test', level: 4, hp: 1000, damage: 5, gold: 0, xp: 0 },
    { x: 700, y: 500 },
  );
  g.configureEnemy(e, 2);
  e.aggro = true;
  e.ranged = true;
  if (staleSpeed !== undefined) e.shotSpeed = staleSpeed;
  e.cd = 0;
  e.specialCd = 99;
  g.zone().enemies.push(e);
  g.updateEnemies(0.01);
  return { e, shot: g.s.projectiles.find((p) => p.sourceId === e.id) };
};

assert.equal(R.projectileFlight.globalSpeedScale, 1);
assert.equal(R.projectileFlight.hostileSpeedScale, 1);
assert.equal(R.rangedEnemyCombat.projectileMultiplier, undefined);
assert.equal(R.enemyProjectileMultiplier, undefined);
assert.equal(R.balance.goblinSlingerProjectileSpeedMultiplier, undefined);

for (const species of [
  'goblin', 'skeleton', 'reedbeast', 'mireling', 'ogre',
  'orc', 'ashbeast', 'archer', 'crownguard', 'wraith',
]) {
  const g = room();
  const { e, shot } = ranged(g, species, 17); // Old v4 persisted fields are not authoritative.
  assert(shot, species + ' has a genuine hostile physical shot');
  assert(!e.rangedAim, species + ' launched without entering aim');
  close(shot.dx, -1, species + ' fires toward the current position');
  close(shot.dy, 0, species + ' has no lead');
  close(e.cd, 1.15, species + ' pays the full interval after firing');
  const expected = R.rangedProfiles[species]?.shotSpeed ??
    (species === 'wraith'
      ? R.projectileFlight.ordinaryDefault.spectral
      : R.projectileFlight.ordinaryDefault.arrow);
  assert.equal(shot.speed, expected, species + ' ignores stale shotSpeed');
  close(shot.speed * shot.life, R.projectileFlight.ordinaryDistance[species], species + ' original reach');
  g.hero.y += 50;
  g.updateProjectiles(0.04);
  close(shot.dy, 0, species + ' does not turn after release');
}
// Only the native basic cooldown is scaled. Phase and overtime used to
// scale the retired aim extension and must not multiply the remaining base.
{
  const g = room();
  const { e } = ranged(g, 'skeleton');
  Object.assign(e, { form: 'ringleader', frenzy: true });
  g.releaseEnemyRangedBasic(e, g.hero, 1);
  close(e.cd, 0.69, 'frenzied ranged basic');
  Object.assign(e, { frenzy: false, captain: true, captainAttackRate: .82, quotaOvertime: 3, cd: 4 });
  g.releaseEnemyRangedBasic(e, g.hero, 1.25);
  close(e.basicCd, 0.92, 'night captain ranged basic');
  close(e.cd, 4, 'captain special timer remains independent');
}
// A straight shot stays committed even when the target steps aside. Only
// the next ready basic can use the new position.
{
  const g = room();
  const { e, shot } = ranged(g, 'skeleton');
  g.hero.y += 50;
  const shots = () => g.s.projectiles.filter(p => p.sourceId === e.id);
  for (let i = 0; i < 22; i++) {
    g.s.time += 0.05;
    g.updateEnemies(0.05);
  }
  assert.equal(shots().length, 1, 'no early repeat during recovery');
  g.s.time += 0.05;
  g.updateEnemies(0.05);
  assert.equal(shots().length, 2, 'next shot at 1.15 seconds with no second windup');
  assert(shots()[1].dy > 0 && Math.abs(shot.dy) < 1e-7, 'only the new shot changes direction');
}

assert.equal(R.rangedProfiles.goblin.shotSpeed, 816, 'approved fast Goblin stone remains effective');
assert(R.rangedProfiles.skeleton.shotSpeed >= R.rangedProfiles.goblin.shotSpeed,
  'ordinary bow is not artificially slower than the corrected sling');

{
  const g = room();
  const { e } = ranged(g, 'skeleton', 40);
  g.s.projectiles = [];
  const restored = C.restore(g.snapshot());
  const e2 = restored.zone().enemies.find((u) => u.id === e.id);
  assert(e2, 'saved ranged mob remains present');
  assert(!e2.rangedAim, 'restores without a pending aim');
  close(e2.cd, 1.15, 'save preserves remaining shot cooldown');
  e2.cd = 0;
  e2.aggro = true;
  restored.updateEnemies(0.01);
  const shot = restored.s.projectiles.find((p) => p.sourceId === e.id);
  assert(shot, 'restored save can still launch');
  assert.equal(shot.speed, R.rangedProfiles.skeleton.shotSpeed,
    'restored enemy uses current authored bow flight');
}

{
  const g = room();
  const boss = g.bossEnemy(g.boss('crypt'), 'normal', { x: 700, y: 500 });
  g.zone().enemies = [boss];
  g.startAttack(boss, g.hero, 1);
  const warning = boss.telegraph.total;
  g.resolveAttack(boss);
  const shots = g.s.projectiles;
  assert.equal(shots.length, 3, 'bone volley is three actual physical missiles');
  for (const p of shots) {
    assert.equal(p.speed, R.projectileFlight.boss.cryptBoneVolley);
    close(p.speed * p.life, 780,
      'bone volley preserved maximum flight distance');
  }
  assert.equal(warning, 1.2, 'Lifebinder retains original early-game telegraph');
  close(shots[1].delay, R.attacks.crypt[1].normalShotInterval,
    'Normal inter-shot stagger unchanged');
}

{
  const g = room();
  const e = g.bossEnemy(g.boss('ridge'), 'normal', { x: 700, y: 500 });
  g.zone().enemies = [e];
  e.telegraph = {
    ...R.attacks.ridge[1], index: 1, cargo: true, kind: 'line',
    angle: Math.PI, x: 500, y: 500, fromX: e.x, fromY: e.y,
  };
  g.resolveAttack(e);
  const p = g.s.projectiles.find((p) => p.style === 'cargo');
  assert(p, 'Ridge Tyrant retains real Rolling Cargo');
  assert.equal(p.speed, R.projectileFlight.boss.ridgeCargo);
  close(p.speed * p.life, 520, 'Rolling Cargo preserves original travel budget');
}

{
  const g = room();
  const p = {
    id: 'projectile-scalar-test', source: 'enemy', x: 510, y: 550,
    dx: 1, dy: 0, speed: 100, life: 1, damage: 0, style: 'stone',
  };
  g.s.projectiles = [p];
  try {
    R.projectileFlight.globalSpeedScale = 2;
    R.projectileFlight.hostileSpeedScale = 1.5;
    g.updateProjectiles(0.1);
    close(p.x, 540, 'tuning controls compose to 3x physical velocity');
    close(p.life, 0.7, 'same flight-clock consumption preserves maximum range');
  } finally {
    R.projectileFlight.globalSpeedScale = 1;
    R.projectileFlight.hostileSpeedScale = 1;
  }
}
console.log('PASS #892 authored missile speeds, legacy v4 launches, independent reach, boss identities and global dials');
