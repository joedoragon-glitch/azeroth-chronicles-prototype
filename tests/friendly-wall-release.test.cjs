// Run with node tests/friendly-wall-release.test.cjs
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');

// Skeleton Watch's west wall at x=2300 falls between the sight samples.
// Keep range constant and turn parallel to the wall for the clear control.
for (const heroClass of ['mage', 'ranger', 'paladin']) {
  const game = new Campaign('normal', heroClass, () => 0.45);
  const h = game.hero;
  const foe = game.zone().enemies.find(e => game.enemyRanged(e) && !e.neutral);
  game.zone().enemies = [foe];
  game.admitOpeningHeroAttack(foe);
  Object.assign(h, { x: 2210, y: 2208 });
  game.s.companionCombatTraining = 2;
  for (const blocked of [true, false]) {
    const pos = blocked ? { x: 2390, y: 2208 } : { x: 2210, y: 2388 };
    Object.assign(foe, pos, { home: pos, aggro: true, immune: 0 });
    assert.equal(game.line(h, foe), !blocked);
    assert.equal(game.rangedLine(h, foe), !blocked);
    assert.equal(game.rangedSegment(h, foe), !blocked);
    if (blocked) assert.ok(game.enemyRangedLine(foe, h), 'garrison fires outward');

    const moves = [[1, false, false]];
    if (heroClass !== 'paladin') moves.push([1, false, true], [2, false, false]);
    if (heroClass !== 'ranger') moves.push([4, false, false]);
    if (heroClass === 'mage') moves.push([1, true, false]);
    if (heroClass === 'ranger') moves.push([6, false, false], [7, true, false]);
    for (const [slot, charged, basic] of moves) {
      const label = [heroClass, slot, charged, basic, blocked].join('/');
      if (heroClass === 'ranger') h.rangerLevels[game.skillLesson(slot, charged)] = 1;
      h.skills[slot - 1] = 1;
      h.mp = 200;
      h.basicCd = h.cd[slot - 1] = h.chargedCd[slot - 1] = 0;
      game.s.projectiles = [];
      h.order = null;
      const accepted = game.cast(slot, foe.id, charged, null, basic);
      // A manual order can approach a blocked target without releasing.
      if (blocked && accepted) assert.equal(h.order?.type, 'skill-approach', label);
      if (!blocked) assert.ok(accepted, label);
      if (blocked) {
        assert.equal(h.mp, 200);
        assert.equal(h.basicCd + h.cd[slot - 1] + h.chargedCd[slot - 1], 0);
        assert.equal(game.s.projectiles.length, 0);
      } else if (!charged || heroClass !== 'mage') assert.ok(game.s.projectiles.length, label);
    }
    if (heroClass !== 'mage') continue;
    const outside = { x: 2260, y: 2280 }, inside = { x: 2340, y: 2280 };
    assert.ok(game.clearSegment(outside, inside, 15), 'walk through west gate');
    assert.ok(game.rangedLine(outside, inside), 'fire through west gate');
    assert.ok(game.rangedSegment(outside, inside), 'flight through west gate');
    const archer = game.s.party.find(u => u.type === 'archer');
    Object.assign(archer, { x: h.x, y: h.y, cd: 0 });
    game.s.projectiles = [];
    archer.skillGlobalCd = 1;
    game._tacticalPartyTargets = new Map();
    game.companionFight(archer, foe, game.s.party, 1 / 60);
    archer.skillGlobalCd = 0;
    Object.assign(archer, { x: h.x, y: h.y });
    assert.equal(archer.cd > 0, !blocked);
    assert.equal(game.s.projectiles.length, Number(!blocked));
    assert.equal(game.companionUseFirstSkill(archer, foe), !blocked);
    archer.skillGlobalCd = 0;
    assert.equal(game.resolveCompanionSecondSkill(archer, foe), !blocked);
    assert.equal(archer.skill2Cd > 0, !blocked);
    const pet = { ...archer, type: 'pet', petFamily: 'crypt', cd: 0, skill1Cd: 0 };
    assert.equal(game.petSkillTargets(pet, foe, 1).length, Number(!blocked));
    game.petDefensiveCounter(pet, foe);
    assert.equal(pet.cd > 0, !blocked);
    if (blocked) assert.equal(game.s.projectiles.length, 0);
  }
}

Campaign.enableRoguePlaytest();
const rogue = new Campaign('normal', 'rogue', () => 0.45);
const enemy = rogue.zone().enemies.find(e => rogue.rogueCharmProfile(e)?.role === 'archer');
const ally = rogue.unit('archer', 2210, 2208);
ally.charmOrigin = rogue.rogueCharmProfile(enemy);
rogue.s.charmCaptures = { [ally.id]: { ...ally.charmOrigin } };
rogue.s.party = [ally];
Object.assign(rogue.hero, { x: ally.x, y: ally.y });
const target = rogue.zone().enemies.find(e => e !== enemy && !e.neutral);
rogue.admitOpeningHeroAttack(target);
for (const blocked of [true, false]) {
  const pos = blocked ? { x: 2390, y: 2208 } : { x: 2210, y: 2388 };
  Object.assign(target, pos, { home: pos, aggro: true, immune: 0 });
  assert.equal(rogue.charmedCompanionSkill(ally, target), !blocked);
  const dust = ally.charmOrigin.species === "goblin";
  if (dust) assert.equal(rogue.tacticalHidden(ally), !blocked);
  assert.equal(rogue.s.projectiles.length, Number(!blocked && !Campaign.rules.tacticalUtility[Campaign.rules.tacticalFoundation.rogueMoves.ranged[ally.charmOrigin.species]?.name]));
}
