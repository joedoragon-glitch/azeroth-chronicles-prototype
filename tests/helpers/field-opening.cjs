'use strict';
const assert = require('node:assert/strict');
// Post-opening isolated fixtures must earn admission through the native kill
// boundary. Merely raising hero level or setting aggro does not finish it.
function completeFieldOpening(game) {
  if (game.zoneId !== 'vale' || game.s.valeFieldAwakened) return;
  const zone = game.zone();
  // Exercise the real opening outside Millhaven, then restore the caller's position.
  const { x, y } = game.hero;
  if (game.inMillhavenSanctuary()) Object.assign(game.hero, { x: 1067, y: 567 });
  const enemy = game.makeEnemy(
    { species: 'goblin', name: 'Fixture opening', level: 1, hp: 1, damage: 0, gold: 0, xp: 0 },
    { x: game.hero.x + 50, y: game.hero.y },
  );
  zone.enemies.push(enemy);
  // The first hit initializes the current regional health and armor.
  for (let i=0; i<6 && (enemy.hpTarget ?? enemy.hp)>0; i++) game.damage(enemy, enemy.maxHp * 5, "hero");
  game.rollHp(enemy, 7, true);
  Object.assign(game.hero, { x, y });
  assert(enemy.hp <= 0, 'The native hero hit kills the opening fixture');
  assert.equal(game.s.valeFieldAwakened, true, 'Native first-kill admission must complete');
  zone.enemies = zone.enemies.filter((e) => e !== enemy);
}
module.exports = { completeFieldOpening };
