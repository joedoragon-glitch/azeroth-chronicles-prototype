'use strict';
// Heal is a companion ability: ordinary Rangers, lawful Charmed ranged monsters,
// and pets with an authored ally heal can answer H and the same touch command.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Critical = require('../src/prototype/critical-executions.js');
const Levels = require('../src/prototype/critical-levels.js');
const Native = require('../src/prototype/critical-party-native.js');
const R = Campaign.rules;
const addedRogue = !Campaign.classes.rogue;
if (addedRogue) {
  Campaign.classes.rogue = { ...R.rogueHeroFoundation.stats, icon: '🔔' };
  Campaign.talentProfiles.rogue = { ...R.rogueHeroFoundation.talents };
}
function scene(cls = 'rogue') {
  const g = new Campaign('normal', cls, () => 0.9);
  g.s.party = [];
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  for (const key of ['enemies', 'props', 'buildings', 'npcs', 'nodes']) g.zone()[key] = [];
  Object.assign(g.hero, { x: 500, y: 1200, order: null });
  assert(!g.inMillhavenSanctuary() && !g.blocked(g.hero.x, g.hero.y), 'heal/Charm fixture must be on legal hostile ground');
  return g;
}
function capture(g, species, ranged) {
  const enemy = g.makeEnemy(
    { species, name: species, level: 1, hp: 10000, damage: 0, gold: 0, xp: 0 },
    { x: 585, y: 1200 },
  );
  if (species === 'wraith') {
    enemy.nightOnly = true;
    g.night = () => true;
  }
  Object.assign(enemy, { ranged, aggro: true, returning: false });
  g.zone().enemies = [enemy];
  g.s.rogueCharmRng = 12345;
  g.hero.basicCd = 0;
  const previous = g.s.party.length;
  assert.equal(g.cast(1, enemy.id, false, null, true), true);
  assert.equal(g.s.party.length, previous + 1);
  g.zone().enemies = [];
  const unit = g.s.party.at(-1);
  assert(g.isCharmedCompanion(unit));
  return unit;
}
const effects = (g) => g.effects.filter((e) =>
  e.type === 'heal' && e.resource === 'health' && e.target === 'hero');
try {
  function attach(g, roll = 0, level = 1) {
    let count = 0;
    const session = Native.createSession(Critical, Levels, {
      enabled: true,
      stream: { next() { count++; return roll; } },
    });
    session.setCriticalLevel('companion', level);
    g._criticalPartyNative = session;
    return { count: () => count };
  }
  // Shared Heal owns its roll independently of the caster's recruitment type.
  for (const kind of ['pet', 'archer']) for (const manual of [true, false]) {
    for (const critical of [true, false]) {
      const g = scene();
      g.s.normal.crypt = g.s.true.crypt = true;
      const healer = g.unit(kind, 505, 1200, 'crypt');
      g.s.party.push(healer);
      const tally = attach(g, critical ? 0 : 0.99);
      g.hero.hp -= 40;
      healer.healCd = 0.15;
      healer.dizzy = 2;
      if (manual) g.requestRangerHeal();
      g.tick(0.1);
      assert.equal(!!g.hero.supportEffects?.length, critical);
      for (let i = 0; i < 20 && !g.hero.supportEffects?.length; i++) g.tick(0.1);
      assert.equal(g.hero.supportEffects[0].remaining, critical ? 66 : 60);
      assert.equal(effects(g).at(-1).charmSpecies, undefined);
      assert.equal(tally.count(), 1);
      assert.equal(healer.controlRolls?.healCd, undefined);
      assert.equal(healer.skill1Cd, 0);
    }
  }
  // A Charmed Heal must spend the same roll for Dizzy readiness and strength.
  for (const [species, forms] of Object.entries(R.balance.companions.charmed)) {
    if (!forms.ranged) continue;
    for (const manual of [false, true]) for (const critical of [false, true]) {
      const g = scene(), healer = capture(g, species, true);
      const tally = attach(g, critical ? 0 : 0.99);
      g.hero.hp = g.hero.maxHp - 40;
      healer.charmSupportCd = 0.15;
      healer.dizzy = 2;
      if (manual) assert.equal(g.requestRangerHeal(), true);
      g.tick(0.05);
      assert.equal(tally.count(), 0, 'ordinary cooldown still applies');
      g.tick(0.05);
      assert.equal(!!g.hero.supportEffects?.length, critical, species + ' bypasses only Dizzy debt on critical');
      if (!critical) {
        assert.equal(healer.controlRolls?.charmSupportCd?.critical, false);
        for (let i = 0; i < 20 && !g.hero.supportEffects?.length; i++) g.tick(0.1);
      }
      assert.equal(g.hero.supportEffects[0].remaining, critical ? 66 : 60);
      const cast = effects(g).at(-1);
      assert.equal(cast.source, healer.id);
      assert.equal(cast.charmSpecies, species, 'Charmed Heal carries its original species');
      assert.equal(tally.count(), 1);
      assert.equal(healer.controlRolls?.charmSupportCd, undefined);
      assert.equal(healer.healCd || 0, 0);
      assert.equal(g.queuedRangerHeal(), null);
    }
  }

  // Shared Training inherits the capped total, including Ranger's passive.
  for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
    const g = scene(cls);
    for (const level of [1, 20, 40, 80]) {
      g.hero.level = level;
      for (let talent = 0; talent <= 5; talent++) {
        g.hero.talents[1] = talent;
        const passive = cls === 'ranger' ? level * R.balance.classPassives.ranger.cooldownReductionPerLevel : 0;
        const total = Math.min(R.balance.classPassives.maxTotalCooldownReduction,
          talent * R.cooldownBalance.reductionPerTalentRank + passive);
        for (let rank = 0; rank <= 5; rank++) {
          g.s.expeditionSkills.sharedTraining = rank;
          const expected = total * rank / 5;
          assert(Math.abs(g.companionInheritedCooldownReduction() - expected) < 1e-9);
          assert(Math.abs(g.companionSpecialCooldown(10) - 10 * (1 - expected)) < 1e-9);
        }
      }
    }
    assert.equal(g.companionInheritedCooldownReduction(), g.heroCooldownReduction());
  }
  // Commit a shortened real Heal clock for all three authorized caster types.
  for (const kind of ['ranger', 'charm', 'pet']) {
    const g = scene(kind === 'charm' ? 'rogue' : 'ranger');
    let caster;
    if (kind === 'charm') caster = capture(g, 'goblin', true);
    else {
      if (kind === 'pet') {
        g.s.normal.crypt = true;
        g.s.true.crypt = true;
      }
      caster = kind === 'pet' ? g.unit('pet', 505, 1200, 'crypt') : g.unit('archer', 505, 1200);
      g.s.party.push(caster);
    }
    g.hero.level = 20;
    g.hero.talents[1] = 5;
    g.s.expeditionSkills.sharedTraining = 5;
    g.hero.hp = g.hero.maxHp * 0.5;
    const expected = R.rangerSupport.cooldown * (kind === 'charm' ? 0.8 : 0.6);
    assert(g.castCompanionHeal(caster, g.hero));
    assert(Math.abs(g.companionHealCooldown(caster) - expected) < 1e-9);
    assert.equal(g.hero.supportEffects.length, 1);
    // A talent reset does not retroactively rewrite committed remaining seconds.
    g.hero.talents[1] = 0;
    assert(Math.abs(g.companionHealCooldown(caster) - expected) < 1e-9);
  }
  // The exact player failure: Rogue with a genuine ranged Charmed healer,
  // no ordinary Ranger, must be able to use H's game command.
  {
    const g = scene();
    const healer = capture(g, 'goblin', true);
    assert.equal(g.availableRangers('health').length, 0, 'no ordinary Ranger');
    assert(g.healCompanionCasters().includes(healer));
    g.hero.hp = g.hero.maxHp - 40;
    assert.equal(g.requestRangerHeal(), true);
    assert.equal(effects(g).length, 1);
    assert.equal(g.hero.supportEffects[0].remaining, g.rangerSupportAmount('health'));
    assert.equal(g.hero.supportEffects[0].seconds, R.rangerSupport.duration);
    assert.equal(healer.charmSupportCd, R.rangerSupport.cooldown);
    assert.equal(healer.healCd, 0, 'no invented second cooldown');
    assert.equal(g.rangerSupport('mana', true), false, 'no Charm mana recovery');
    const saved = Campaign.restore(g.snapshot(), () => 0.9);
    assert(saved, 'the lawful Charmed healer survives save/restore');
    assert.equal(saved.companionHealCooldown(saved.s.party[0]), R.rangerSupport.cooldown);
  }
  // Automatic healing still uses the same support effect and one cooldown,
  // without requiring combat or a separate Ranger in the party.
  {
    const g = scene();
    const healer = capture(g, 'goblin', true);
    g.hero.hp = g.hero.maxHp - 40;
    g.autoRangerSupport();
    assert(g.hasSupportEffect(g.hero, 'health'), 'Charmed ranged auto-Heal still works');
    assert.equal(healer.charmSupportCd, R.rangerSupport.cooldown);
    g.autoRangerSupport();
    assert.equal(effects(g).length, 1, 'manual/auto routes cannot stack healing');
  }
  {
    const g = scene();
    g.s.normal.crypt = true;
    g.s.true.crypt = true;
    const pet = g.unit('pet', 505, 1200, 'crypt');
    g.s.party.push(pet);
    g.hero.hp = g.hero.maxHp - 40;
    g.autoRangerSupport();
    assert(g.hasSupportEffect(g.hero, 'health'), 'authored healer pet joins idle triage');
    assert.equal(pet.healCd, R.rangerSupport.cooldown);
  }
  // The *same* Heal cooldown recovers faster between fights for the three
  // eligible caster families. Threats near the hero or company restore
  // ordinary combat-speed recovery; attacks and native skills are untouched.
  {
    const fixtures = [
      () => {
        const g = scene('paladin'), ally = g.unit('archer', 510, 1200);
        g.s.party.push(ally);
        return { g, ally };
      },
      () => {
        const g = scene(), ally = capture(g, 'goblin', true);
        return { g, ally };
      },
      () => {
        const g = scene();
        g.s.normal.crypt = g.s.true.crypt = true;
        const ally = g.unit('pet', 510, 1200, 'crypt');
        g.s.party.push(ally);
        return { g, ally };
      },
    ];
    for (const [index, fixture] of fixtures.entries()) {
      const { g, ally } = fixture();
      assert(g.healCompanionCasters().includes(ally), 'eligible healer ' + index);
      const key = ally.charmOrigin ? 'charmSupportCd' : 'healCd';
      ally[key] = R.rangerSupport.cooldown;
      ally.cd = 1;
      ally.skill1Cd = 3;
      assert.equal(g.alliedHealCooldownRecoveryMultiplier(),
        R.rangerSupport.idleHealCooldownRecoveryMultiplier);
      g.tick(0.05);
      assert(Math.abs(ally[key] - (10 - 0.05 *
        R.rangerSupport.idleHealCooldownRecoveryMultiplier)) < 1e-6,
        'idle Heal clock accelerates for caster ' + index);
      assert(ally.cd > 0.9 && ally.skill1Cd > 2.9,
        'idle recovery does not accelerate combat skills ' + index);
      const foe = g.makeEnemy(
        { species: 'goblin', name: 'Threat', level: 1,
          hp: 2000, damage: 1, gold: 0, xp: 0 },
        { x: 590, y: 1200 },
      );
      foe.aggro = true;
      g.zone().enemies = [foe];
      assert.equal(g.alliedHealCooldownRecoveryMultiplier(), 1,
        'engaged party never earns idle multiplier ' + index);
      const hostileShot = { source: 'enemy' };
      g.zone().enemies = [];
      g.s.projectiles.push(hostileShot);
      assert.equal(g.alliedHealCooldownRecoveryMultiplier(), 1,
        'in-flight hostile shot prevents premature idle recovery ' + index);
      g.s.projectiles.pop();
      g.zone().enemies = [foe];
      const before = ally[key];
      g.tick(0.05);
      assert(Math.abs(ally[key] - (before - 0.05)) < 1e-6,
        'combat Heal recovery remains native ' + index);
    }
  }
  // One active shared treatment per recipient. Spare healers remain available.
  {
    const g = scene('paladin');
    const first = g.unit('archer', 505, 1200),
      second = g.unit('archer', 510, 1200),
      third = g.unit('archer', 515, 1200),
      patient = g.unit('soldier', 520, 1200);
    g.s.party.push(first, second, third, patient);
    for (let i = 1; i < 12; i++) g.xp(g.xpRequired());
    g.manaCombatActive = () => true;
    g.hero.hp = 5;
    patient.hp = 5;
    g.autoRangerSupport();
    assert.equal(R.rangerSupport.maxConcurrentHeals, 1);
    assert.equal(g.hero.supportEffects.length, 1, 'one treatment on the critical hero');
    assert.equal(patient.supportEffects.length, 1, 'second healer treats the other patient');
    assert(first.healCd > 0 && second.healCd > 0);
    assert.equal(third.healCd, 0, 'spare healer remains available');
    assert(!g.castCompanionHeal(third, g.hero), 'cannot stack even on a critical patient');
    assert.equal(third.healCd, 0);
    const before = g.hero.hp, due = g.hero.supportEffects[0];
    const tick = due.remaining / due.seconds;
    g.updateRangerSupport(1);
    assert(Math.abs(g.hero.hp - before - tick) < 1e-6, 'exactly one treatment tick');
    assert.equal(g.hero.supportEffects.length, 1);
    // Adequate coverage blocks a second Heal, including manual calls.
    g.hero.hp = g.hero.maxHp * 0.65;
    g.hero.supportEffects = [{ type: 'health', remaining: g.hero.maxHp * 0.1, seconds: 4 }];
    assert(!g.castCompanionHeal(third, g.hero));
    // An uncovered critical companion outranks a moderately injured hero.
    g.hero.supportEffects = [];
    patient.supportEffects = [];
    g.hero.hp = g.hero.maxHp * 0.5;
    patient.hp = patient.maxHp * 0.15;
    assert.equal(g.selectCompanionHealTarget([g.hero, patient]), patient);
    assert.equal(g.selectCompanionHealTarget([g.hero, patient], true), g.hero);
    patient.hp = patient.maxHp * 0.8;
    assert.equal(g.selectCompanionHealTarget([patient]), null);
    assert.equal(g.selectCompanionHealTarget([patient], false, false), patient);
  }
  // While healing is on cooldown H queues one hero request and gives it
  // priority over automatic treatment of a wounded different-species ally.
  {
    const g = scene();
    const healer = capture(g, 'goblin', true);
    const other = capture(g, 'skeleton', false);
    g.hero.hp = g.hero.maxHp - 20;
    other.hp = other.maxHp * 0.2;
    healer.charmSupportCd = 0.2;
    assert(g.requestRangerHeal());
    assert(g.requestRangerHeal());
    assert(g.queuedRangerHeal());
    assert.equal(effects(g).length, 0);
    healer.charmSupportCd = 0;
    assert(g.resolveQueuedRangerHeal());
    assert.equal(effects(g).length, 1);
    assert(g.hasSupportEffect(g.hero, 'health'));
    assert(!g.hasSupportEffect(other, 'health'));
    assert.equal(g.queuedRangerHeal(), null);
    assert.equal(healer.charmSupportCd, 10);
    assert.equal(g.castCompanionHeal(healer, other), false, 'cannot bypass cooldown');
    g.updateRangerSupport(1);
    assert(g.hero.hp > g.hero.maxHp - 20);
  }
  // No healing from a melee Charm, forged Charm metadata, a resting,
  // dead, working, or silenced healer.
  {
    const g = scene();
    const ranged = capture(g, 'goblin', true);
    const melee = capture(g, 'skeleton', false);
    const fake = g.unit('archer', 510, 1200);
    fake.charmOrigin = { ...ranged.charmOrigin };
    g.s.party.push(fake);
    assert(!g.healCompanionCasters().includes(melee));
    assert(!g.healCompanionCasters().includes(fake));
    g.hero.hp = g.hero.maxHp - 25;
    ranged.order = { type: 'build', id: 'work' };
    assert(!g.requestRangerHeal(), 'workers cannot stop work to heal');
    ranged.order = null;
    ranged.active = false;
    assert(!g.requestRangerHeal(), 'reserve cannot heal');
    ranged.active = true;
    ranged.hp = 0;
    assert(!g.requestRangerHeal(), 'dead cannot heal');
    ranged.hp = ranged.maxHp;
    const original = g.mageSilenceActive;
    g.mageSilenceActive = (u) => u === ranged || original.call(g, u);
    assert(!g.requestRangerHeal(), 'Silence blocks manual healing');
    g.mageSilenceActive = original;
  }
  // Only the authored ally-healing pet receives H. The combat attack that
  // normally delivers its on-hit ally-heal is not replaced or put on cooldown.
  {
    const g = scene();
    g.s.normal.crypt = true;
    g.s.normal.thorn = true;
    g.s.true.crypt = true;
    g.s.true.thorn = true;
    const pet = g.unit('pet', 505, 1200, 'crypt');
    const ordinary = g.unit('pet', 520, 1200, 'thorn');
    g.s.party.push(pet, ordinary);
    assert(g.healCompanionCasters().includes(pet));
    assert(!g.healCompanionCasters().includes(ordinary));
    g.hero.hp = g.hero.maxHp - 33;
    assert(g.requestRangerHeal());
    assert.equal(pet.healCd, 10);
    assert.equal(pet.skill1Cd, 0);
    assert.equal(effects(g).length, 1);
    const restored = Campaign.restore(g.snapshot(), () => 0.9);
    assert(restored);
    assert.equal(restored.s.party.find((u) => u.petFamily === 'crypt').healCd, 10);
  }
  // Native Stay Alive must account for already committed shared restoration
  // at contact, without changing its damage, self heal or independent clock.
  {
    const g = scene('paladin');
    g.s.normal.crypt = true;
    g.s.true.crypt = true;
    const pet = g.unit('pet', 505, 1200, 'crypt');
    const other = g.unit('soldier', 515, 1200);
    g.s.party.push(pet, other);
    const target = { id: 'native-heal-witness', x: 550, y: 1200 };
    g.line = () => true;
    const impact = () => g.petSkillContact(pet, target, 1);
    const setHealth = (heroHp, otherHp, incoming = 0) => {
      g.hero.hp = g.hero.maxHp * heroHp;
      other.hp = other.maxHp * otherHp;
      g.hero.supportEffects = incoming > 0
        ? [{ type: 'health', remaining: incoming, seconds: 4 }] : [];
      other.supportEffects = [];
    };
    setHealth(0.2, 0.4, g.hero.maxHp);
    let heroBefore = g.hero.hp, otherBefore = other.hp;
    assert(impact());
    assert.equal(g.hero.hp, heroBefore, 'covered hero does not waste native heal');
    assert(other.hp > otherBefore, 'native heal redirects to uncovered companion');
    setHealth(0.65, 0.15);
    heroBefore = g.hero.hp; otherBefore = other.hp;
    assert(impact());
    assert.equal(g.hero.hp, heroBefore);
    assert(other.hp > otherBefore, 'critical companion outranks moderate hero');
    setHealth(0.2, 0.1, g.hero.maxHp * 0.1);
    heroBefore = g.hero.hp; otherBefore = other.hp;
    assert(impact());
    assert(g.hero.hp > heroBefore, 'under-covered critical hero receives instant support');
    assert.equal(other.hp, otherBefore, 'hero wins within critical tier');
    setHealth(0.2, 0.2, g.hero.maxHp);
    other.supportEffects = [{ type: 'health', remaining: other.maxHp, seconds: 4 }];
    assert.equal(g.petSupportSkillNeeded(pet, 1), false, 'covered patients do not preempt a charged attack');
    other.supportEffects[0].remaining = 1;
    assert(g.petSupportSkillNeeded(pet, 1), 'inadequate coverage still merits instant aid');
    other.supportEffects[0].remaining = other.maxHp;
    heroBefore = g.hero.hp; otherBefore = other.hp;
    assert(impact());
    assert.equal(g.hero.hp, heroBefore);
    assert.equal(other.hp, otherBefore, 'no redundant native ally heal');
    assert.equal(g.hero.supportEffects.length, 1, 'native heal does not add a shared Heal stack');
    assert.equal(pet.healCd, 0, 'native contact does not spend shared Heal cooldown');
  }
  // A fake pet unlock, or a real pet without ally Heal, cannot grant H.
  {
    const g = scene();
    const locked = g.unit('pet', 505, 1200, 'crypt');
    g.s.party.push(locked);
    assert.equal(g.healCompanionCasters().length, 0);
  }
  // A shared Heal never grants troop attacks or spends the Stay Alive roll.
  {
    const g = scene(), tally = attach(g, 0, 3);
    const pet = g.unit('pet', 505, 1200, 'crypt');
    const other = g.unit('pet', 520, 1200, 'thorn');
    g.s.party.push(pet, other);
    g.hero.hp -= 40;
    assert(!g.castCompanionHeal(pet, g.hero));
    g.s.normal.crypt = g.s.true.crypt = g.s.normal.thorn = g.s.true.thorn = true;
    assert(!g.castCompanionHeal(other, g.hero));
    assert.equal(g.troopCriticalRelease(pet, 'first'), null);
    assert.equal(tally.count(), 0);
    assert(g.castCompanionHeal(pet, g.hero));
    assert.equal(g.hero.supportEffects[0].remaining, 87);
    assert.equal(tally.count(), 1);
    assert.equal(g.petCriticalRelease(pet, '1').key, 'pet/crypt/1');
    assert.equal(tally.count(), 2);
    g.updateRangerSupport(1);
    assert.equal(tally.count(), 2);
  }
  // Original three-class Ranger H behavior and hero priority are unchanged.
  for (const cls of ['paladin', 'mage', 'ranger']) {
    const g = scene(cls);
    const ranger = g.unit('archer', 505, 1200);
    const wounded = g.unit('soldier', 515, 1200);
    g.s.party.push(ranger, wounded);
    g.hero.hp = g.hero.maxHp - 20;
    wounded.hp = wounded.maxHp * 0.2;
    assert(g.requestRangerHeal(), cls);
    assert(g.hasSupportEffect(g.hero, 'health'));
    assert(!g.hasSupportEffect(wounded, 'health'));
    assert.equal(ranger.healCd, 10);
  }
  console.log('PASS shared H Heal: Rogue Charm, Lifebinder, queued priority, safeguards, saves and ordinary Rangers');
} finally {
  if (addedRogue) {
    delete Campaign.classes.rogue;
    delete Campaign.talentProfiles.rogue;
  }
}
