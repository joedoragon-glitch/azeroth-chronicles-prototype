'use strict';
// This suite checks authored hit geometry independently of Skill Block. Dedicated
// Skill Block suites verify the new probability and blocked-contact rules.
require('./helpers/legacy-skill-evasion.cjs')();
const assert = require('node:assert/strict');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const Campaign = require('../src/prototype/engine');
const R = Campaign.rules;

assert.equal(R.resourceMode.manaEnabled, false, 'cooldown-only mode is active by default');
assert.equal(R.balance.disciplines.maxRanks[1], 5, 'reassigned talent has five ranks');
assert.equal(R.cooldownBalance.reductionPerTalentRank, 0.04);
const classes = ['paladin', 'mage', 'ranger'];

function targetArena(cls) {
  const g = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(g);
  g.s.party = [g.unit('soldier', 510, 1200)];
  g.zone().props = [];
  g.hero.skills = Array(8).fill(1);
  g.hero.cd = Array(8).fill(0);
  g.hero.mp = 0;
  g.hero.hp = Math.max(1, g.hero.maxHp - 45);
  Object.assign(g.hero, { x: 500, y: 1200 });
  const foe = g.makeEnemy(
    {
      species: 'goblin',
      name: 'Cooldown validation target',
      level: 1,
      hp: 1000000,
      damage: 0,
      gold: 0,
      xp: 0,
    },
    { x: 580, y: 1200 },
  );
  g.zone().enemies = [foe];
  return { g, foe };
}

for (const cls of classes) {
  const fresh = new Campaign('normal', cls, () => 0.9);
  assert.deepEqual(fresh.hero.skills, [1, 0, 0, 0, 0, 0, 0, 0], cls + ' unchanged unlocks');
  assert.equal(fresh.skillManaCost(1), 0, cls + ' basic has no cost');
  assert.equal(fresh.skillManaCost(8), 0, cls + ' final special has no cost');
  assert.equal(fresh.skillManaCost(3, 1, true), 0, cls + ' charged heals have no cost');
  for (const talentRank of [0, 1, 2, 3, 4, 5]) {
    const ratio = 1 - 0.04 * talentRank - (cls === 'ranger' ? 0.01 : 0);
    for (const [slot, charged] of [
      ...Array.from({ length: 8 }, (_, i) => [i + 1, false]),
      ...Array.from({ length: 8 }, (_, i) => [i + 1, true]),
    ]) {
      const { g, foe } = targetArena(cls);
      g.hero.talents[1] = talentRank;
      const baseNormal = cls === 'ranger' && slot === 8 ? 40 :
        cls === 'ranger' && slot <= 2 ? 8 :
        slot === 1 ? (cls === 'paladin' ? 2 : 3) :
        cls === 'paladin' && slot === 3 ? 6 :
        cls === 'paladin' && slot === 4 ? 6 :
        cls === 'paladin' && slot === 8 ? 14 :
        cls === 'mage' && slot === 6 ? 3 : R.balance.skills.cooldowns[slot];
      const nominal = !charged ? baseNormal :
        cls === 'ranger' && slot === 8 ? 45 :
        cls === 'ranger' && slot === 2 ? 8 :
        slot === 1 ? { paladin: 5, mage: 7, ranger: 5 }[cls] :
        cls === 'paladin' && slot === 4 ? 10 :
        cls === 'paladin' && slot === 8 ? 20 :
        cls === 'mage' && slot === 6 ? 7 : R.cooldownBalance.chargedSeconds[slot];
      const expected = nominal * ratio;
      assert(
        Math.abs(g.skillCooldown(slot, charged) - expected) < 1e-9,
        cls + ' rank ' + talentRank + ' slot ' + slot + ' charged ' + charged + ' cooldown',
      );
      if (cls === 'mage' && slot === 3 && !charged) {
        foe.species = 'wraith';
        assert(g.startNightSkill(foe, g.hero), 'native warned special for Spell Interrupt');
      }
      const before = g.hero.mp;
      assert(g.cast(slot, foe.id, charged), cls + ' slot ' + slot + ' casts without MP');
      assert.equal(g.hero.mp, before, cls + ' no resource consumed');
      if (cls === 'paladin' && slot === 3 && !charged) {
        assert.equal(g.hero.cd[2], 0, 'stance cooldown waits for lowering');
        assert(g.cast(3));
      }
      const normalExpected = charged && g.independentSkillForms(slot) ? 0 : baseNormal * ratio;
      assert(
        Math.abs(g.hero.cd[slot - 1] - normalExpected) < 1e-9,
        'normal cooldown begins with correct value',
      );
      assert(
        Math.abs(g.hero.chargedCd[slot - 1] - (charged ? expected : 0)) < 1e-9,
        'independent charged lock',
      );
      if (cls === 'ranger' && slot === 3 && !charged) {
        assert(g.cast(slot, foe.id, false) && g._reserveRangerHeal);
        assert.equal(g.hero.supportEffects.length, 1, 'reservation never adds a second treatment');
      } else assert(!g.cast(slot, foe.id, charged), 'cooldown rejects immediate repeat');
    }
  }
}
console.log('PASS three hero classes × all eight normal and charged skills × six talent ranks');

for (const cls of classes) {
  const g = new Campaign('normal', cls, () => 0.9);
  g.hero.talents[1] = 5;
  g.hero.mp = 0;
  const snapshot = g.snapshot();
  assert.equal(snapshot.hero.mp, 0, 'legacy MP retained in save');
  const next = Campaign.restore(snapshot, () => 0.9);
  assert.equal(next.hero.talents[1], 5, 'Cool-down Training investment survives reload');
  assert.equal(next.hero.mp, 0, 'legacy MP state persists without refill');
  const mpBefore = next.hero.mp,
    maxBefore = next.hero.maxMp;
  next.zone().enemies = [];
  next.updateParty = () => {};
  next.updateEnemies = () => {};
  next.tick(0.1);
  assert.equal(next.hero.mp, mpBefore, 'passive recovery disabled');
  next.xp(120);
  assert.equal(
    next.hero.maxMp,
    maxBefore + R.manaBalance.perLevel,
    'dormant capacity still grows for future MP reactivation',
  );
  assert.equal(next.hero.mp, mpBefore, 'level-up does not refill dormant MP');
  const expectedReduction = 0.2 + (cls === 'ranger' ? 0.02 : 0);
  assert(Math.abs(next.skillCooldown(8) - (cls === 'paladin' ? 14 : cls === 'ranger' ? 40 : 18) * (1 - expectedReduction)) < 1e-9);
  next.hero.gold = 500;
  next.s.rescued.archive = true;
  const gold = next.hero.gold;
  assert.equal(
    next.trainRangerSupport('mana', 'archive'),
    false,
    'retired mana-support training is unavailable',
  );
  assert.equal(next.hero.gold, gold, 'retired support training spends no crowns');
  assert.equal(next.rangerSupport('mana'), false, 'mana recovery cannot activate');
  assert.equal(next.drainMana(next.hero, 0.12), 0, 'enemy mana drains are retired');
  assert.equal(next.hero.mp, mpBefore, 'enemy mana drains do not alter dormant MP');
}
console.log('PASS legacy saves, talent preservation, disabled mana restoration and drain');

{
  const g = new Campaign('normal', 'mage', () => 0.9);
  g.hero.mp = 0;
  const foe = g.zone().enemies.find((e) => e.type === 'mob');
  Object.assign(foe, { x: g.hero.x + 80, y: g.hero.y, aggro: true, damage: 0, baseDamage: 0 });
  const hp = g.targetHp(g.hero);
  g.hero.immune = 0;
  assert(g.hitParty(g.hero, 20, 0.12), 'magical damage still hurts hero');
  assert(g.targetHp(g.hero) < hp, 'enemy health threat preserved');
  assert.equal(g.hero.mp, 0, 'no hidden MP drain');
}
console.log('PASS enemy attacks preserve health damage while resource effect remains dormant');

{
  // Uncapped cinder and boss lifesteal uses actual HP taken; only missing HP limits healing.
  const g = new Campaign('normal', 'mage', () => 0.9);
  g.zone().props = [];
  g.hero.maxHp = g.hero.hp = 10000;
  g.hero.immune = 0;
  const ash = g.makeEnemy(
    { species: 'ashbeast', name: 'Cinder Spitter', level: 1, hp: 1000, damage: 30, gold: 0, xp: 0 },
    { x: g.hero.x + 80, y: g.hero.y },
  );
  Object.assign(ash, { hp: 200, maxHp: 1000, projectileStyle: 'cinder' });
  g.zone().enemies = [ash];
  // Complete the area's lazy enemy normalization before measuring a direct hit;
  // the world may adjust authored monster HP when first revisited.
  g.zone();
  const beforeHero = g.targetHp(g.hero),
    beforeAsh = ash.hp;
  assert(g.hitParty(g.hero, 160, 0.04, ash.id));
  const taken = beforeHero - g.targetHp(g.hero);
  assert(
    Math.abs(ash.hp - beforeAsh - taken * 0.15) < 1e-8,
    'Cinder Siphon heals full 15% of real HP damage ' +
      JSON.stringify({
        actualHeal: ash.hp - beforeAsh,
        expected: taken * 0.15,
        lostHp: taken,
        source: ash.species,
        projectileStyle: ash.projectileStyle,
        activeEvents: g.effects.filter((e) => e.type === 'ashFeeding'),
      }),
  );
  assert(ash.hp - beforeAsh > 0.01 * ash.maxHp, 'Cinder Siphon is NOT capped to 1% of max HP');
  const soldier = g.s.party.find((u) => u.type === 'soldier');
  soldier.hp = soldier.maxHp;
  const soldierBefore = g.targetHp(soldier),
    ashBefore = ash.hp;
  assert(g.hitParty(soldier, 30, 0.04, ash.id));
  assert(
    Math.abs(ash.hp - ashBefore - (soldierBefore - g.targetHp(soldier)) * 0.15) < 1e-8,
    'Ash-beasts also siphon companions',
  );
  g.hero.immune = 2;
  const immuneBefore = ash.hp;
  assert(!g.hitParty(g.hero, 160, 0.04, ash.id));
  assert.equal(ash.hp, immuneBefore, 'immune target cannot feed the Ash-beast');
  g.hero.immune = 0;
  ash.hp = ash.maxHp - 1;
  assert(g.hitParty(g.hero, 160, 0.04, ash.id));
  assert.equal(ash.hp, ash.maxHp, 'natural missing-HP limit prevents overheal');
}
console.log(
  'PASS uncapped 15% Cinder Siphon, companions, immunity, and natural missing-health bound',
);

{
  const g = new Campaign('normal', 'paladin', () => 0.9);
  g.zone().props = [];
  g.hero.maxHp = g.hero.hp = 10000;
  g.hero.immune = 0;
  Object.assign(g.hero, { x: 500, y: 1200 });
  const def = Campaign.data.bosses.find((b) => b.id === 'crypt');
  const crypt = g.bossEnemy(def, 'normal', { x: 480, y: 1200 });
  crypt.hp = crypt.maxHp * 0.5;
  // Stress a high-damage AoE so its 15% transfer demonstrably exceeds 2%.
  crypt.damage = 160;
  g.zone().enemies = [crypt];
  const soldier = g.s.party.find((u) => u.type === 'soldier');
  soldier.hp = soldier.maxHp = 10000;
  Object.assign(soldier, { x: 510, y: 1215, active: true });
  for (const u of g.s.party.filter((u) => u !== soldier)) u.active = false;
  const heroBefore = g.targetHp(g.hero),
    soldierBefore = g.targetHp(soldier),
    bossBefore = crypt.hp;
  g.resolveArea(crypt, {
    kind: 'circle',
    count: 1,
    x: 500,
    y: 1205,
    fromX: 480,
    fromY: 1200,
    radius: 160,
    coefficient: 1,
    manaDrain: 0.05,
    persistent: false,
  });
  const actualLoss = heroBefore - g.targetHp(g.hero) + (soldierBefore - g.targetHp(soldier));
  assert(actualLoss > 0, 'boss area hits active hero and companion');
  const gained = crypt.hp - bossBefore;
  assert(
    Math.abs(gained - actualLoss * 0.15) < 1e-8,
    'boss heals from aggregate actual party HP damage',
  );
  assert(gained > crypt.maxHp * 0.02, 'boss AoE healing is NOT capped at 2% of boss maximum HP');

  crypt.hp = crypt.maxHp - 2;
  const nearlyFull = crypt.hp;
  assert(g.hitParty(g.hero, 160, 0.05, crypt.id));
  assert.equal(crypt.hp, crypt.maxHp, 'boss cannot heal beyond maximum HP');
  assert(crypt.hp - nearlyFull <= 2, 'only missing HP constrains healing');
  g.hero.immune = 2;
  crypt.hp = crypt.maxHp * 0.5;
  const frozen = crypt.hp;
  assert(!g.hitParty(g.hero, 160, 0.05, crypt.id));
  assert.equal(crypt.hp, frozen, 'immunity denies boss life-steal');

  const dragonDef = Campaign.data.bosses.find((b) => b.id === 'abyss');
  const dragon = g.bossEnemy(dragonDef, 'normal', { x: 480, y: 1200 });
  dragon.hp = dragon.maxHp / 2;
  g.zone().enemies = [dragon];
  g.hero.immune = 0;
  const dragonBefore = dragon.hp;
  assert(g.hitParty(g.hero, 160, 0.08, dragon.id));
  assert.equal(
    dragon.hp,
    dragonBefore,
    'non-siphoning dragon does not gain implausible drain; separate cooldown heal remains deferred',
  );
}
console.log(
  'PASS uncapped 15% supernatural boss AoE lifesteal, natural heal bound and non-siphoning bosses',
);

{
  // Worst-case seven-target AoE: a Dark Lord siphon scales with real aggregate
  // party damage and never applies the rejected 2%-of-boss-max-HP cast cap.
  const g = new Campaign('normal', 'mage', () => 0.9);
  const bossDef = Campaign.data.bosses.find((b) => b.id === 'darklord');
  const darkLord = g.bossEnemy(bossDef, 'normal', { x: 500, y: 1200 });
  darkLord.hp = darkLord.maxHp * 0.5;
  g.s.expeditionRank = 6;
  g.zone().props = [];
  g.zone().enemies = [darkLord];
  Object.assign(g.hero, { x: 500, y: 1200, hp: 10000, maxHp: 10000, immune: 0 });
  g.s.party = Array.from({ length: 6 }, (_, i) => {
    const u = g.unit(
      i % 2 ? 'archer' : 'soldier',
      520 + (i % 3) * 10,
      1210 + Math.floor(i / 3) * 20,
    );
    u.maxHp = u.hp = 10000;
    return u;
  });
  const victims = [g.hero, ...g.s.party];
  const previousHP = victims.map((u) => g.targetHp(u));
  const bossBefore = darkLord.hp;
  darkLord.damage = 500;
  g.resolveArea(darkLord, {
    kind: 'circle',
    count: 1,
    x: 520,
    y: 1210,
    fromX: 500,
    fromY: 1200,
    radius: 200,
    coefficient: 1,
    manaDrain: 0.12,
    persistent: false,
  });
  const totalActualDamage = victims.reduce((sum, u, i) => sum + previousHP[i] - g.targetHp(u), 0);
  const totalHealing = darkLord.hp - bossBefore;
  assert(
    totalActualDamage > 0 && victims.every((u, i) => g.targetHp(u) < previousHP[i]),
    'the area damages the hero and all six active companions',
  );
  assert(
    Math.abs(totalHealing - totalActualDamage * R.vitalitySiphon.healFraction) < 1e-7,
    'boss heals from each actual HP loss without an artificial per-skill limit',
  );
  assert(
    totalHealing > darkLord.maxHp * 0.02,
    'seven-target life drain legitimately exceeds the rejected 2% boss-HP ceiling',
  );
}
console.log('PASS 7-target Dark Lord life-siphon stress case with no percent-max-HP cap');

{
  // Elemental and construct bosses heal without acquiring implausible life-steal.
  for (const family of ['abyss', 'citadel']) {
    const g = new Campaign('normal', 'mage', () => 0.9);
    const cfg = R.bossRecovery[family];
    const def = Campaign.data.bosses.find((b) => b.id === family);
    const boss = g.bossEnemy(def, 'normal', { x: 500, y: 1200 });
    g.zone().enemies = [boss];
    boss.hp = boss.maxHp * 0.5;
    assert(g.startBossRecovery(boss), family + ' starts its own heal when wounded');
    assert.equal(boss.telegraph.bossHeal, true, 'healing warns separately from damage');
    assert.equal(boss.telegraph.name, cfg.name);
    assert.equal(boss.healCd, cfg.cooldown, family + ' independent heal cooldown starts');
    assert(!g.startBossRecovery(boss), family + ' cannot queue a duplicate');
    const before = boss.hp;
    g.resolveAttack(boss);
    if (family === 'abyss') {
      assert.equal(boss.hp, before, 'Go-Around defers healing until withdrawal ends');
      assert.equal(boss.motion?.aerial, 'go-around');
      boss.telegraph = null;
      for (let tick = 0; tick < 160 && boss.motion; tick++) g.advanceMotion(boss, 0.02);
      assert.equal(boss.motion, null, 'Go-Around withdrawal terminates');
    }
    assert(
      Math.abs(boss.hp - (before + cfg.healFraction * boss.maxHp)) < 1e-9,
      family + ' heals exactly the authored fraction',
    );
    assert(
      g.effects.some((e) => e.type === 'heal' && e.target === boss.id),
      'boss recovery emits visible healing',
    );
    boss.telegraph = null;
    assert(!g.startBossRecovery(boss), family + ' heal cooldown prevents repeats');
    boss.healCd = 0;
    boss.hp = boss.maxHp * 0.9;
    assert(!g.startBossRecovery(boss), family + ' cannot heal when not sufficiently injured');
    assert.equal(g.targetHp(g.hero), g.hero.maxHp, 'self-heal does not damage the party');
  }
}
console.log('PASS independently telegraphed Dragon and Sentinel cooldown healing');

for (const slot of [5, 7]) {
  const { g, foe } = targetArena('mage');
  const neutral = g.makeEnemy(
    { species: 'goblin', name: 'Neutral bystander', level: 1, hp: 1000, damage: 0, gold: 0, xp: 0 },
    { x: 550, y: 1220 },
  );
  neutral.neutral = true;
  g.zone().enemies.push(neutral);
  const neutralHp = g.targetHp(neutral);
  assert(g.cast(slot, foe.id), 'Mage frost area ' + slot + ' casts');
  assert.equal(foe.slow || 0, 0, 'force and chain do not invent frost');
  assert.equal(g.targetHp(neutral), neutralHp, 'neutral target receives no damage');
  assert.equal(neutral.slow || 0, 0, 'neutral target does not receive frost');

  const rejected = targetArena('mage');
  rejected.g.damage = () => false;
  assert(rejected.g.cast(slot, rejected.foe.id), 'Mage frost area can resolve a rejected hit');
  assert.equal(rejected.foe.slow || 0, 0, 'rejected area hit does not apply frost');
}
{
  const { g, foe } = targetArena('mage');
  assert(g.cast(2, foe.id), 'Mage frost projectile launches');
  g.updateProjectiles(0.2);
  assert.equal(g.s.projectiles.length, 0);
  assert.equal(foe.slow, 2, 'landed frost projectile keeps its authored Slow duration');
}
{
  const { g, foe } = targetArena('mage');
  assert(g.cast(2, foe.id), 'Mage frost projectile launches');
  g.damage = () => false;
  g.updateProjectiles(0.2);
  assert.equal(g.s.projectiles.length, 0);
  assert.equal(foe.slow || 0, 0, 'rejected projectile hit does not apply frost');
}
console.log('PASS Mage frost effects require a landed hit in cooldown-only combat');
