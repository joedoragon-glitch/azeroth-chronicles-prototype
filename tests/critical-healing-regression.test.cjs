'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Critical = require('../src/prototype/critical-executions.js');
const Levels = require('../src/prototype/critical-levels.js');
const Party = require('../src/prototype/critical-party-native.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

// Neither a successful nor a failed basic roll belongs to automatic Heal.
for (const [heal, basic] of [[true, true], [true, false], [false, true]]) {
  const g = new Campaign('normal', 'ranger', () => 0.9);
  completeFieldOpening(g);
  const h = g.hero;
  Object.assign(h, { x: 500, y: 1200, hp: h.maxHp / 2 });
  h.rangerLevels[g.skillLesson(3, false)] = 1;
  g._criticalPartyNative = Party.createSession(Critical, Levels, {
    enabled: true, stream: { next: () => assert.fail('reserved roll must not reroll') },
  });
  const reserved = { critical: basic, chance: 0.1 };
  h.controlRolls = { basicCd: reserved, tap2: { critical: heal, chance: 0.1 } };
  const spec = g.rangerHealSpec(g.skillFormRank(3, false));
  const multiplier = Levels.createTuning().effectFor('hero/ranger/3-tap', 'hero').value;
  g.autoRangerSupport();
  assert.deepEqual(h.controlRolls, { basicCd: reserved });
  assert.equal(h.supportEffects.length, 1);
  assert.equal(h.supportEffects[0].remaining, g.outgoingHeal(h, spec.amount * (heal ? multiplier : 1)));
  assert(h.cd[2] > 0);
}

const World = require('../src/prototype/critical-world-native.js');
function treatment(kind, roll) {
  const g = new Campaign('normal', 'paladin', () => 0.9);
  completeFieldOpening(g);
  Object.assign(g.hero, { x: 900, y: 900, hp: 20 });
  g.s.mercyTime = 0;
  g.line = () => true;
  const z = g.zone();
  z.enemies = [];
  const options = { enabled: true, stream: { next: () => roll } };
  if (kind === 'archer') {
    g._criticalPartyNative = Party.createSession(Critical, Levels, options);
    const caster = g.unit('archer', 920, 900);
    g.s.party = [caster];
    assert(g.castCompanionHeal(caster, g.hero));
    return g.hero.supportEffects[0];
  }
  g._criticalWorldNative = World.createSession(Critical, Levels, options);
  function mob(extra) {
    const unit = g.makeEnemy(
      { species: 'goblin', name: 'Fixture', level: 1, hp: 1000, damage: 10, gold: 0, xp: 0 },
      { x: 980 + 15 * z.enemies.length, y: 900 },
    );
    z.enemies.push(unit);
    return Object.assign(unit, { aggro: true, pack: 'test' }, extra);
  }
  const boss = Object.hasOwn(Campaign.rules.enemySupportHealing.bosses, kind);
  let caster;
  if (boss) {
    caster = g.bossEnemy(g.boss(kind), 'normal', { x: 980, y: 900 });
    caster.aggro = true;
    z.enemies.push(caster);
  } else if (kind === 'captain') {
    caster = mob({ captain: true, roomCaptain: true, captainProfile: 'supply-vale' });
  } else {
    caster = mob({ ranged: true, form: kind });
  }
  const target = mob({ hp: 100, ...(boss ? { owner: caster.id } : {}) });
  if (kind === 'ringleader') mob({ hp: 100 });
  assert(g.enemySupportHeal(caster), kind);
  const effect = kind === 'ringleader' ? target.areaHeal : target.supportHeal;
  assert(effect, kind);
  return effect;
}

for (const kind of ['archer', 'normal', 'ringleader', 'captain', 'crypt', 'mire', 'archive', 'ridge', 'abyss']) {
  const normal = treatment(kind, 0.99);
  const critical = treatment(kind, 0);
  if (kind === 'archer') {
    assert(critical.remaining > normal.remaining);
    assert.equal(critical.seconds, normal.seconds);
  } else {
    assert.equal(critical.remaining, normal.remaining, kind);
    assert(critical.seconds < normal.seconds, kind);
  }
}
