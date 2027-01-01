'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

function scene() {
  const g = new Campaign('normal', 'ranger', () => 0.99);
  completeFieldOpening(g);
  g.zone().props = [];
  g.s.party = [];
  g.s.time = 30;
  Object.assign(g.hero, { level: 5, y: 1800, hp: 5000, maxHp: 5000 });
  return g;
}

{
  const g = scene();
  function actor(species, guard, form) {
    const e = g.makeEnemy({ species, name: species, level: 5, hp: 1000,
      damage: 20, gold: 0, xp: 0 }, { x: 1850, y: 1800 });
    Object.assign(e, { aggro: true, guard, ranged: true, form, cd: 0, hp: 400,
      hpTarget: 400, supportHealCd: 10, fightStart: 0 });
    g.zone().enemies = [e];
    return e;
  }
  for (const species of Object.keys(Campaign.rules.enemySupportHealing.species)) {
    const e = actor(species, false, 'ringleader');
    const reach = Campaign.rules.tacticalFoundation.rogueRingleaderSignatures.ranged[species].radius;
    e.dizzyDebt = { rogue: 0.5 };
    g.hero.x = e.x + reach + 1;
    assert(!g.tacticalRogueMove(e, g.hero, true), species + ' outside contact range');
    assert(!e.telegraph);
    assert.equal(e.dizzyDebt.rogue, 0.5);
    assert(!g._tacticalRogueLastCast?.has(e.id));
    delete e.dizzyDebt;
    g.hero.x--;
    assert(g.tacticalRogueMove(e, g.hero, true), species + ' boundary still available');
    assert(e.telegraph.rogueSignature);
  }
  const regular = actor('skeleton', false, 'normal');
  g.hero.x = regular.x + 250;
  assert(g.tacticalRogueMove(regular, g.hero, true), 'fixed ground warning retains its range');
  let wards = 0;
  const apply = g.applyWard;
  g.applyWard = function (...args) {
    if (args[1] === 'maneuver') wards++;
    return apply.apply(this, args);
  };
  const escape = actor('skeleton', true, 'normal');
  g.hero.x = escape.x + 75;
  assert(g.tacticalRogueMove(escape, g.hero, true));
  g.hero.x = escape.x + 250;
  g.resolveAttack(escape);
  assert.equal(wards, 0, 'moving out during preparation still works');
  for (const gap of [250, 75]) {
    const e = actor('skeleton', true, 'normal');
    g.hero.x = e.x + gap;
    g.s.projectiles = [];
    let cast = false;
    for (let i = 0; i < 25; i++) {
      g.s.time += 0.1;
      g.updateEnemies(0.1);
      if (e.telegraph?.rogueMove) cast = true;
      else if (cast) break;
    }
    assert.equal(cast, gap === 75);
    assert.equal(wards, gap === 75 ? 1 : 0);
    if (gap === 75) assert(e.x < 1850);
    else assert(g.s.projectiles.some(p => p.sourceId === e.id), 'basic still fires');
  }
}
console.log('PASS maneuver reach, cooldown admission, escape, ordinary warning and native Guardian loop');

for (const [species, rangedFirst] of [['mireling', true], ['reedbeast', false]]) {
  const random = () => 0.2;
  let g = new Campaign('normal', 'ranger', random);
  g.enter('march');
  const candidates = g.zone().enemies.filter(e => e.species === species && !e.guard);
  for (const ranged of [rangedFirst, !rangedFirst]) {
    const e = candidates.find(u => !!u.ranged === ranged);
    if (ranged) {
      assert.equal(e.projectileSlow, 1.6);
      const fresh = g.freshDungeonDefender(e, e.home);
      assert.equal(fresh.projectileSlow, 1.6, 'replacement keeps the native projectile');
    }
    e.hp = 0;
    e.heroParticipated = true;
    g.kill(e);
  }
  const pending = g.snapshot();
  const profile = rangedFirst ? pending.pending[species].first : pending.pending[species].base;
  assert.equal(profile.projectileSlow, 1.6, 'saved wave carries the ranged role');
  if (rangedFirst) delete profile.projectileSlow; // Earlier first-kill records omitted it.
  g = Campaign.restore(pending, random);
  g.updateElites(3);
  const active = g.snapshot();
  const actors = active.zones.march.enemies.filter(e => e.form === 'ringleader' && e.species === species);
  assert.equal(actors.find(e => e.ranged).projectileSlow, 1.6, 'present before any shot');
  assert.equal(actors.find(e => !e.ranged).projectileSlow, undefined);
  delete actors.find(e => e.ranged).projectileSlow;
  g = Campaign.restore(active, random);
  const pair = g.zone().enemies.filter(e => e.form === 'ringleader' && e.species === species);
  assert.equal(pair.length, 2);
  const melee = pair.find(e => !e.ranged), ranged = pair.find(e => e.ranged);
  assert(melee && ranged && ranged.eliteKey && ranged.eliteKey === melee.eliteKey);
  assert(!melee.pack && !ranged.pack);
  assert.equal(ranged.projectileSlow, 1.6, 'legacy live actor repaired on restore');
  g.s.party = [];
  g.zone().props = [];
  g.zone().enemies = pair;
  const spot = g.safe(1800, 1800, 'march');
  for (const e of pair) Object.assign(e, spot, { home: { ...spot }, aggro: true });
  Object.assign(g.hero, { x: spot.x + 40, y: spot.y, immune: 0 });
  g.releaseEnemyRangedBasic(ranged, g.hero, 1);
  const shot = g.s.projectiles.at(-1);
  assert.equal(shot.style, 'spit');
  assert.equal(shot.slow, 1.6);
  for (let i = 0; i < 8; i++) g.updateProjectiles(0.02);
  assert(g.hero.dizzy > 0, 'Ringleader control resolves as Dizzy');
  const hit = () => assert(g.damage(ranged, 20, 'hero', { area: true }));
  hit();
  assert(g.healerProtectionTarget(melee, 500) === g.hero);
  melee.eliteKey = 'unrelated';
  hit();
  assert(!g.healerProtectionTarget(melee, 500), 'unrelated waves stay separate');
  delete melee.eliteKey;
  delete ranged.eliteKey;
  hit();
  assert(!g.healerProtectionTarget(melee, 500), 'missing keys never match');
  console.log('PASS', species, 'mixed wave, pending and active saves, projectile contact and sibling protection');
}
