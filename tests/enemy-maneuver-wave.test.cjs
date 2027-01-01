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
    const reach = 320;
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
    assert.equal(e.telegraph.radius, Campaign.rules.tacticalFoundation.rogueRingleaderSignatures.ranged[species].radius);
  }
  // Use native position-based fort detection on a controlled footprint.
  const fortAreas = g.fortAreas;
  g.fortAreas = () => [{points: [[1800,1700],[1900,1700],[1900,1900],[1800,1900]]}];
  for (const [guard, form] of [[false, 'normal'], [true, 'normal'], [false, 'ringleader']]) {
    const e = actor('goblin', guard, form);
    assert.equal(g.enemyRangedRange(e), 416);
    g.hero.x = e.x + 417;
    assert(!g.tacticalRogueMove(e, g.hero, true));
    g.hero.x--;
    assert(g.tacticalRogueMove(e, g.hero, true));
    if (guard) assert(!e.telegraph);
    else assert(e.telegraph.radius < 200, 'fortification does not enlarge the hit area');
  }
  const anchored = actor('goblin', false, 'normal');
  g.hero.x = anchored.x + 416;
  g._tacticalRegroups = new Map([[anchored.id, {
    phase: 'anchored', anchor: {x: anchored.x, y: anchored.y},
    holdRemaining: 10, recruited: true, moveUsed: false,
  }]]);
  g._tacticalWoundedUsed = new Set([anchored.id]);
  anchored.hp = anchored.hpTarget = anchored.maxHp;
  g.tacticalAdvanceRogueRegroup(anchored, g.hero, 0.05);
  assert(anchored.telegraph?.rogueMove, 'the anchored decision also reaches 416');
  g._tacticalRegroups.clear();
  g.fortAreas = fortAreas;
  {
    const e = actor('goblin', false, 'normal');
    g.hero.x = e.x + 321;
    assert(!g.tacticalRogueMove(e, g.hero));
    g.hero.x--;
    assert(g.tacticalRogueMove(e, g.hero));
  }
  // Observe the actual raw impact, before defense and status application.
  const strikes = [];
  const hit = g.hitParty;
  g.hitParty = function (target, amount, ...args) {
    strikes.push(amount);
    return hit.call(this, target, amount, ...args);
  };
  for (const species of ['archer', 'orc', 'ogre']) {
    const e = actor(species, false, 'normal');
    g.hero.x = e.x + 250;
    g.effects = [];
    e.cd = 0.4;
    const x = e.x, count = strikes.length;
    assert(g.tacticalRogueMove(e, g.hero), species);
    assert(!e.telegraph && !g.effects.some(f => f.type === 'warning'));
    assert.equal(strikes.length, count + 1);
    assert(Math.abs(strikes[count] - g.weakenedEnemyDamage(e) * (1 + 0.8 / 1.15)) < 1e-8);
    assert(e.x < x);
    assert.equal(e.cd, 0.4);
    assert(!g.tacticalRogueMove(e, g.hero));
    assert.equal(strikes.length, count + 1);
  }
  g.hitParty = hit;
  const regular = actor('goblin', false, 'normal');
  g.hero.x = regular.x + 250;
  assert(g.tacticalRogueMove(regular, g.hero, true), 'fixed ground warning retains its range');
  let wards = 0;
  const apply = g.applyWard;
  g.applyWard = function (...args) {
    if (args[1] === 'maneuver') wards++;
    return apply.apply(this, args);
  };
  const escape = actor('skeleton', false, 'ringleader');
  g.hero.x = escape.x + 75;
  assert(g.tacticalRogueMove(escape, g.hero, true));
  assert(escape.telegraph.rogueSignature);
  g.hero.x = escape.x + 321;
  const hp = g.targetHp(g.hero);
  g.resolveAttack(escape);
  assert.equal(g.targetHp(g.hero), hp, 'escaping an offensive move still works');
  const inReach = actor('skeleton', false, 'ringleader');
  g.hero.x = inReach.x + 250;
  assert(g.tacticalRogueMove(inReach, g.hero, true));
  g.resolveAttack(inReach);
  assert(g.targetHp(g.hero) < hp, 'a 174-unit impact radius does not limit a shot at 250');
  const boundary = actor('skeleton', true, 'normal');
  g.hero.x = boundary.x + 321;
  assert(!g.tacticalRogueMove(boundary, g.hero));
  g.hero.x--;
  assert(g.tacticalRogueMove(boundary, g.hero));
  assert(!boundary.telegraph);
  assert.equal(boundary.x, 1850);
  assert.equal(wards, 1);
  assert(!g.tacticalRogueMove(boundary, g.hero), 'instant withdrawal observes tactical floor');
  const moving = actor('skeleton', true, 'normal');
  const attacker = g.unit('soldier', moving.x + 100, moving.y);
  g.s.party = [attacker];
  g.hero.x = moving.x - 60;
  assert(g.tacticalRogueMove(moving, attacker));
  assert.equal(g.hawkRetreatKind(moving), 'withdraw');
  g.updateEnemies(0.1);
  assert.equal(moving.x, 1780, 'retreat from the attacking companion, not the closer hero');
  attacker.x = moving.x;
  attacker.y = moving.y + 80;
  g.updateEnemies(0.04);
  assert.equal(moving.x, 1780);
  assert.equal(moving.y, 1772, 'follow the new bearing at 700 units per second');
  assert(g.hawkInterruptRetreat(moving, 'withdraw', 1));
  assert(!g.advanceGuardianWithdrawal(moving, 0.1, 500));
  g.s.party = [];

  const blocked = actor('skeleton', true, 'normal');
  g.hero.x = blocked.x + 50;
  assert(g.tacticalRogueMove(blocked, g.hero));
  const clear = g.clearSegment;
  g.clearSegment = () => false;
  assert(g.advanceGuardianWithdrawal(blocked, 0.1, 500));
  g.clearSegment = clear;
  assert.equal(blocked.x, 1850, 'no step through terrain');
  assert(!g.advanceGuardianWithdrawal(blocked, 0.1, 500), 'no stale movement after blockage');

  for (const gap of [250, 75]) {
    wards = 0;
    const e = actor('skeleton', true, 'normal');
    g.hero.x = e.x + gap;
    g.s.projectiles = [];
    let cast = false;
    g.effects = [];
    for (let i = 0; i < 25; i++) {
      g.s.time += 0.1;
      g.updateEnemies(0.1);
      if (e.telegraph?.rogueMove) cast = true;
      if (wards) break;
    }
    assert(!cast && !g.effects.some(f => f.type === 'warning'), 'no withdrawal warning');
    assert.equal(wards, 1, 'instant self-ward');
    assert.equal(e.x, 1850, 'no instant movement');
    assert(g.s.projectiles.some(p => p.sourceId === e.id), 'basic still fires');
    for (let i = 1; i <= 6; i++) {
      g.s.time += 0.1;
      g.updateEnemies(0.1);
      assert.equal(g.hero.x - e.x, Math.min(250, gap + i * 70));
    }
    assert.equal(wards, 1);
    const stop = e.x;
    g.hero.x = stop - 151;
    g.updateEnemies(0.05);
    assert.equal(e.x, stop, 'no continuous backpedaling');
    g.hero.x++;
    g.updateEnemies(0.05);
    assert.equal(e.x, stop + 35, 'chase triggers another dash on the same ward');
    g.updateEnemies(0.1);
    assert.equal(e.x - g.hero.x, 250);
    assert.equal(wards, 1);
    g.hero.x = e.x + 100;
    g.s.time = g.activeWard(e, 'maneuver').until;
    assert(!g.advanceGuardianWithdrawal(e, 0.05, 500), 'ward expiry ends pursuit response');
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
