'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const R = C.rules;
C.classes.rogue ||= { ...R.rogueHeroFoundation.stats, icon: '🔔' };
C.talentProfiles.rogue ||= { ...R.rogueHeroFoundation.talents };
// Empty terrain isolates action policy. Real patrol, collision and save tests are separate.
function scene(heroClass = 'rogue') {
  const g = new C('normal', heroClass, () => 0.9);
  g.s.party = [];
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  for (const key of ['enemies', 'props', 'buildings', 'npcs', 'nodes']) g.zone()[key] = [];
  Object.assign(g.hero, { x: 1100, y: 600, order: null });
  return g;
}
function enemy(g, x) {
  const e = g.makeEnemy(
    { species: 'goblin', name: 'goblin', level: 1, hp: 10000, damage: 0, xp: 0, gold: 0 },
    { x, y: 600 },
  );
  Object.assign(e, { ranged: false, aggro: true, returning: false });
  g.zone().enemies = [e];
  return e;
}
function actor(g, type) {
  if (type === 'charm') {
    const foe = enemy(g, 1185);
    g.s.rogueCharmRng = 12345;
    assert(g.cast(1, foe.id, false, null, true));
    assert(g.isCharmedCompanion(g.s.party[0]));
    return g.s.party[0];
  }
  const u = g.unit(type, 1050, 600, type === 'pet' ? 'thorn' : null);
  g.s.party = [u];
  return u;
}
for (const type of ['soldier', 'archer', 'pet', 'charm']) {
  for (const [heroX, x] of [
    [1060, 1050],
    [1008, 1050],
    [1060, 1008],
  ]) {
    const g = scene(),
      u = actor(g, type),
      e = enemy(g, 1056);
    g.hero.x = heroX;
    Object.assign(u, { x, y: 600, cd: 0, order: null });
    const before = e.hp;
    const sheltered = heroX < 1040 || x < 1040;
    if (sheltered) {
      assert(!g.damage(e, 10, u.id));
      assert(!g.companionTrySkill(u, e));
    }
    for (let i = 0; i < 40; i++) {
      // Follow movement can leave sanctuary. Test only frames that start protected.
      if (sheltered && heroX >= 1040 && Math.hypot(u.x - 650, u.y - 600) >= 390) break;
      g.s.time += 0.05;
      g.updateParty(0.05);
      g.updateProjectiles(0.05);
    }
    if (sheltered) {
      assert.equal(e.hp, before, type);
      assert.equal(g.s.projectiles.length, 0);
    } else assert(e.hp < before, type + ' outside positive control');
  }
}
{
  const g = scene(),
    e = enemy(g, 1130);
  g.hero.skills[3] = 1;
  assert(g.cast(4, e.id));
  assert(g.tickRogueEnemyDot(e, 0.05));
  g.hero.x = 1008;
  assert(!g.tickRogueEnemyDot(e, 0.05));
  g.hero.x = 1100;
  assert(!g.tickRogueEnemyDot(e, 0.05), 'no deferred Wither budget');
}
for (const heroClass of ['paladin', 'mage', 'ranger', 'rogue']) {
  for (const x of [1060, 1008]) {
    const g = scene(heroClass),
      e = enemy(g, 1075);
    g.hero.x = x;
    const cast = !!g.cast(1, e.id, false, null, true);
    for (let i = 0; i < 30; i++) g.updateProjectiles(0.05);
    if (x === 1008) {
      assert(!cast && e.hp === 10000 && !g.s.party.length);
      g.hero.skills.fill(1);
      const before = g.snapshot();
      for (let slot = 1; slot <= 8; slot++) {
        for (const charged of [false, true]) {
          if (heroClass === 'ranger' && [3, 4].includes(slot)) continue;
          if (heroClass === 'paladin' && slot === 3 && !charged) continue;
          assert(!g.cast(slot, e.id, charged, null, false, true));
        }
      }
      assert.deepEqual(g.snapshot(), before, 'no cost, approach, Charm or cooldown');
    }
    if (x === 1060) assert(cast && e.hp < 10000);
  }
}
for (const retreat of [false, true]) {
  const g = scene('ranger'),
    e = enemy(g, 1300);
  assert(g.cast(1, e.id));
  assert(g.s.projectiles.length);
  if (retreat) g.hero.x = 1008;
  for (let i = 0; i < 40; i++) g.updateProjectiles(0.05);
  if (retreat) assert.equal(e.hp, 10000);
  if (!retreat) assert(e.hp < 10000);
}
for (const [heroClass, slot] of [
  ['ranger', 3],
  ['ranger', 4],
  ['paladin', 3],
]) {
  const g = scene(heroClass);
  g.hero.x = 1008;
  g.hero.skills[slot - 1] = 1;
  g.hero.hp -= 30;
  const before = g.hero.hp;
  assert(g.cast(slot), heroClass + slot);
  assert(
    slot === 4
      ? g.hero.haste > 0
      : heroClass === 'paladin'
        ? g.hero.shieldStance > 0
        : g.hero.hp > before,
  );
}
{
  const g = scene('ranger');
  const e = enemy(g, 1100);
  g.hero.x = 1039;
  assert(!g.cast(1, e.id), 'outer healing band');
  g.hero.x = 1040;
  assert(g.cast(1, e.id), 'strict boundary');
}
console.log('PASS Millhaven hero, troop, pet, captured ally, flight, Wither and support controls');
