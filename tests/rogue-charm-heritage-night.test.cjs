'use strict';
// Issue #589: all twelve owner-chosen heritage effects, independent timers,
// two lawful night captures, exact v4 identity and visible contact receipts.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const R = Campaign.rules;
const Critical = require('../src/prototype/critical-executions.js');
const Levels = require('../src/prototype/critical-levels.js');
const Native = require('../src/prototype/critical-party-native.js');

assert.deepEqual(Object.keys(Campaign.classes), ['paladin', 'mage', 'ranger']);
Campaign.classes.rogue = { ...R.rogueHeroFoundation.stats, icon: '🔔' };
Campaign.talentProfiles.rogue = { ...R.rogueHeroFoundation.talents };
try {
  const selected = {
    goblin: 'Dust Entrainment',
    skeleton: 'Disarticulation',
    mireling: 'Hydraulic Jump',
    reedbeast: 'Mud Pumping',
    wolf: 'Crowd Dispersal',
    ogre: 'Lateral Load Transfer',
    orc: 'Flank Command',
    archer: 'Bad Deal',
    ashbeast: 'Broodscreen Roar',
    crownguard: 'Reversal',
    wraith: 'Pressure Grouting',
    stalker: 'Flank Command',
  };
  assert.deepEqual(Object.keys(R.balance.companions.charmHeritage).sort(),
    Object.keys(selected).sort(), 'exactly 12 owner-approved selections');
  for (const [species, name] of Object.entries(selected))
    assert.equal(R.balance.companions.charmHeritage[species].name, name);

  const names = new Map([...Campaign.data.species.flat()
    .map((row) => [row[0], row[1]]),
    ['wraith', 'Lantern wraith'], ['stalker', 'Ash stalker']]);
  function fresh() {
    const game = new Campaign('normal', 'rogue', () => 0.9);
    game.s.party = [];
    game.s.charmCaptures = {};
    game.s.mercyTime = 0;
    game.s.valeFieldAwakened = true;
    game.zone().enemies = [];
    game.zone().props = [];
    game.zone().buildings = [];
    Object.assign(game.hero, { x: 1000, y: 1000, order: null });
    // Critical rolls and skill blocks are independent. Geometry and mastery
    // need two legal landed rolls (0.5172, 0.9486) for the wolf's two targets.
    game.s.skillBlockRngState = 0x12345680;
    return game;
  }
  function ally(game, species) {
    const role = species === 'wraith' || species === 'archer' ? 'archer' : 'soldier',
      u = game.unit(role, 1000, 1000),
      variant = role === 'archer' ? R.rangedProfiles[species]?.variant : null;
    const origin = {
      typeId: 'enemy:' + species + ':' + (role === 'archer' ? 'ranged' : 'melee'),
      species, role, typeName: names.get(species) + (variant ? ' ' + variant : ''),
      sourceEnemyId: 'enemy-' + (10000 + game.s.nextId++),
      sourceZone: game.zoneId,
    };
    u.charmOrigin = { ...origin };
    u.name = origin.typeName;
    u.damage = R.balance.companions.charmed[species][
      role === 'archer' ? 'ranged' : 'melee'].damage;
    u.maxHp = game.companionMaxHp(u);
    u.hp = u.maxHp;
    game.s.party.push(u);
    game.s.charmCaptures[u.id] = { ...origin };
    assert.equal(game.isCharmedCompanion(u), true, species + ' authorized ledger');
    return u;
  }
  function foe(game, x = 1070, y = 1000) {
    const e = game.makeEnemy({
      species: 'goblin', name: 'Skill test dummy', hp: 10000, level: 1,
      damage: 1, gold: 0, xp: 0,
    }, { x, y });
    e.aggro = false;
    e.returning = false;
    game.zone().enemies.push(e);
    // Let a genuine engagement freeze regional/night statistics exactly once.
    // An already-aggro dummy skips this and gets healed on the first attack.
    // Engaging an unconfigured mock triggers native regional stat scaling.
    // Normalize it BEFORE measuring ability damage; never infer healing
    // from the initial encounter's 1.25x melee HP adjustment.
    game.engage(e, true);
    e.maxHp = e.hp = 10000;
    return e;
  }
  function attachCritical(game, roll) {
    let rolls = 0;
    game._criticalPartyNative = Native.createSession(Critical, Levels, {
      enabled: true, stream: { next() { rolls++; return roll; } },
    });
    return () => rolls;
  }

  // Each companion gets one action per decision, even when two allies
  // choose the same move at the same time. Advance only the AI decision.
  {
    const g = fresh();
    g.hero.skills[1] = 1;
    const companions = [ally(g, 'wraith'), ally(g, 'wraith')];
    const target = foe(g, 1050);
    for (const [key, seconds] of [
      ['skill2Cd', 10], ['skill1Cd', 6], ['skillNightCd', 6], ['skill3Cd', 16],
    ]) {
      for (const u of companions) {
        Object.assign(u, { x: 1000, y: 1000, cd: 0.12 });
        assert.equal(u[key], 0);
        assert(g.companionTrySkill(u, target), key + ' independently ready');
        assert.equal(u[key], seconds);
        assert.equal(u.cd, 0.12, 'special preserves basic timer');
        assert.equal(u.skillGlobalCd, R.tacticalFoundation.thinkingSeconds);
        assert(!g.companionTrySkill(u, target), 'one special per decision');
        u.skillGlobalCd = g.controlTick(u, 'skillGlobalCd', u.skillGlobalCd, 0.3, 0.3, false);
      }
    }
    for (const u of companions) assert(!g.companionTrySkill(u, target), 'personal cooldowns still block repeats');
  }
  for (const [species, seconds] of Object.entries({
    goblin: 12, skeleton: 13, mireling: 15, reedbeast: 16, wolf: 15, ogre: 14,
    orc: 13, archer: 14, ashbeast: 16, crownguard: 13, wraith: 16, stalker: 14,
  })) assert.equal(R.balance.companions.charmHeritage[species].cooldown, seconds);

  for (const species of Object.keys(selected)) {
    const game = fresh(), u = ally(game, species), e = foe(game);
    const def = R.balance.companions.charmHeritage[species];
    const rolls = attachCritical(game, 0);
    game.hero.skills[1] = 1;
    assert.equal(game.charmedEliteTrained(u), true, species);
    const hp = game.targetHp(e), originalSkill1 = u.skill1Cd, originalSkill2 = u.skill2Cd;
    assert.equal(game.charmedSpeciesSpecial(u, e, def), true,
      species + ' selected heritage must land');
    const utility = R.tacticalUtility[def.name];
    if (utility) assert.equal(game.targetHp(e), hp, species + ' utility');
    else assert(game.targetHp(e) < hp, species + ' actual damage: before=' + hp + ' after=' + game.targetHp(e) + ' value=' + game.companionAttackDamage(u) + ' landed=' + (game.effects.find(x=>x.type === 'charmHeritage')?.hitCount));
    assert.equal(u.skill3Cd, def.cooldown, species + ' own third cooldown');
    assert.equal(u.skill1Cd, originalSkill1, species + ' Skill 1 untouched');
    assert.equal(u.skill2Cd, originalSkill2, species + ' Skill 2 untouched');
    assert.equal(rolls(), 1, species + ' exactly one critical roll per cast');
    const fx = game.effects.find(x => x.type === 'charmHeritage');
    assert(fx && fx.species === species && fx.shape === def.shape,
      species + ' shape-specific visual event');
    assert(game.effects.some(x => x.type === 'spell' &&
      x.kind === 'charmHeritage' && x.species === species),
      species + ' audible cast event');
    assert.equal(game.charmedSpeciesSpecial(u, e, def), false,
      species + ' cooldown stops repeat');
    assert.equal(rolls(), 1, species + ' invalid recast draws nothing');
    assert.equal(Campaign.validate(game.snapshot()).party[0].skill3Cd,
      def.cooldown, species + ' v4 cooldown persisted');
    // Personal mastery is saved, while every legitimate effect gets a small,
    // bounded potency gain without changing radius, target count or timers.
    const tierDamage = [], rawDamage = [];
    for (const points of [0, 4, 10, 18]) {
      const tierGame = fresh(), tierAlly = ally(tierGame, species);
      const tierEnemy = foe(tierGame);
      tierGame.hero.skills[1] = 1;
      tierAlly.masteryPoints = points;
      // Flat armor magnifies percentage differences on the remaining HP loss.
      // Measure mastery at the damage call and still check real HP loss below.
      const apply = tierGame.damage.bind(tierGame);
      tierGame.damage = (victim, amount, source, ...args) => {
        if (victim === tierEnemy && source === tierAlly.id) rawDamage.push(amount);
        return apply(victim, amount, source, ...args);
      };
      const before = tierGame.targetHp(tierEnemy);
      assert(tierGame.charmedSpeciesSpecial(tierAlly, tierEnemy, def),
        species + ' tier ' + points + ' legal hit');
      tierDamage.push(before - tierGame.targetHp(tierEnemy));
      assert.equal(Campaign.validate(tierGame.snapshot()).party[0].masteryPoints,
        points, 'mastery points persisted at ' + points);
      assert.equal(tierGame.companionMasteryTier(tierAlly),
        [0, 4, 10, 18].indexOf(points));
      assert.equal(tierAlly.skill3Cd, def.cooldown, 'mastery never shortens cooldown');
    }
    assert(tierDamage.every((n, i) => i === 0 || n >= tierDamage[i - 1]),
      species + ' mastery never weakens on-hit damage');
    if (utility) {
      assert.deepEqual(tierDamage, [0,0,0,0]);
      if (utility.root) assert(game.masonRooted(e));
      continue;
    }
    assert.equal(rawDamage.length, 4, species + ' one strike per mastery case');
    assert(tierDamage[0] > 0, species + ' attack penetrates armor');
    const perTier = def.slow || def.push ? 0.04 : 0.06;
    rawDamage.forEach((hit, tier) => {
      assert(Math.abs(hit - rawDamage[0] * (1 + tier * perTier)) < 1e-6,
        species + ' exact heritage damage at tier ' + tier);
    });
    if (def.slow) assert(e.slow > 0, species + ' real Slow on contact');
  }

  // Exercise real Charmed releases, independent party critical stream and
  // both sides of a blocked composite cast. No basic-attack substitutions.
  for (const level of [1,2,3]) {
    for (const species of ['orc','ashbeast','stalker']) {
      const g=fresh(), caster=ally(g,species), friend=ally(g,'skeleton'), target=foe(g);
      g.hero.skills[1]=1;
      attachCritical(g,0);
      g._criticalPartyNative.setCriticalLevel('companion',level);
      const def=R.balance.companions.charmHeritage[species];
      assert(g.charmedSpeciesSpecial(caster,target,def));
      assert.equal(g.tacticalStatus(friend,'rally').until-g.s.time,
        R.tacticalUtility[def.name].rally+Levels.LEVERS.hasteDuration.values[level-1]);
      assert.equal(g.companionRallyAttackSpeed(friend),1.08);
      assert(!g.tacticalStatus(target,'rally'));
    }
    const g=fresh(), goblin=ally(g,'goblin'), target=foe(g);
    const rolls=attachCritical(g,0);
    g._criticalPartyNative.setCriticalLevel('companion',level);
    assert(g.charmedCompanionSkill(goblin,target));
    assert.equal(rolls(),1);
    assert(g.tacticalHidden(goblin) && !g.activeWard(goblin));
    assert.equal(g.tacticalStatus(goblin,'cover').until-g.s.time,2+Levels.LEVERS.coverDuration.values[level-1]);
    assert.equal(g.targetHp(target),target.maxHp);
  }

  // Short-range ranged heritage must fire WHILE the Charmed Ranger retreats.
  // It cannot require the actor to stand inside its own retreat threshold.
  const retreat = fresh(), raider = ally(retreat, 'archer'), close = foe(retreat);
  retreat.hero.skills[1] = 1;
  raider.skill1Cd = 100;
  raider.skill2Cd = 100;
  retreat._tacticalPartyTargets = new Map();
  const oldHp = retreat.targetHp(close);
  retreat.companionFight(raider, close, [raider], 1 / 60);
  assert.equal(raider.skill3Cd, R.balance.companions.charmHeritage.archer.cooldown,
    'ranged Bad Deal fires at close quarters while retreating');
  assert(retreat.targetHp(close) < oldHp, 'defensive heritage actually hits');

  // Real AoE geometry and a strict two-target budget, not a radius shortcut.
  const cone = fresh(), caster = ally(cone, 'goblin'), near = foe(cone);
  const far = foe(cone, 925, 1000);
  const side = foe(cone, 1070, 1070);
  assert(cone.charmedSpeciesSpecial(caster, near,
    R.balance.companions.charmHeritage.goblin));
  assert(cone.targetHp(near) < near.maxHp);
  assert.equal(cone.targetHp(far), far.maxHp, 'cone excludes enemies behind caster');
  assert.equal(cone.targetHp(side), side.maxHp, 'cone excludes outside angle');
  // Skill Block leaves a quarter of the same strike, with one damage cue and no linked effects.
  const blocked = fresh(), thrower = ally(blocked, 'goblin'), guarded = foe(blocked);
  blocked.s.skillBlockRngState = 1;
  const dust = R.balance.companions.charmHeritage.goblin;
  assert(blocked.charmedSpeciesSpecial(thrower, guarded, dust));
  assert(Math.abs((guarded.maxHp - blocked.targetHp(guarded)) - (near.maxHp - cone.targetHp(near)) / 4) < 1e-9, "Block retains exactly a quarter within HP rounding");
  assert.equal(thrower.skill3Cd, dust.cooldown);
  assert(blocked.effects.some(e => e.type === 'skillBlocked'));
  assert(blocked.effects.some(e => e.type === 'charmHeritage'));
  assert.equal(blocked.effects.filter(e => e.type === 'hit').length, 1);
  assert.equal(blocked.effects.find(e => e.type === 'charmHeritage').hitCount, 0);

  const crowd = fresh(), wolf = ally(crowd, 'wolf'), victims = [
    foe(crowd, 1045, 1000), foe(crowd, 1045, 1020),
    foe(crowd, 1035, 1040),
  ];
  assert(crowd.charmedSpeciesSpecial(wolf, victims[0],
    R.balance.companions.charmHeritage.wolf));
  assert(victims.every(e => crowd.targetHp(e) === e.maxHp));
  assert.equal(victims.filter(e => crowd.tacticalScatterState(e) && crowd.weakenFactor(e) === .8).length, 2,
    'only two targets scatter and receive Weaken');

  // Capturing night enemies is an exception ONLY for exact ordinary species
  // while genuinely nighttime, not a blanket bypass for any nightOnly mob.
  for (const species of ['wraith', 'stalker']) {
    const game = fresh();
    const enemy = game.makeEnemy({ species, name: names.get(species), level: 4,
      hp: 200, damage: 12, gold: 0, xp: 0 }, { x: 1070, y: 1000 });
    enemy.nightOnly = true;
    game.night = () => false;
    assert.equal(game.rogueCharmProfile(enemy), null,
      species + ' cannot be captured by day');
    game.night = () => true;
    const profile = game.rogueCharmProfile(enemy);
    assert(profile && profile.species === species, species + ' night admission');
    assert.equal(profile.role, species === 'wraith' ? 'archer' : 'soldier');
    enemy.form = 'ringleader';
    assert.equal(game.rogueCharmProfile(enemy), null,
      'elite night monster is still protected');
    enemy.form = 'normal';
    enemy.summon = true;
    assert.equal(game.rogueCharmProfile(enemy), null,
      'summoned night monster is still protected');
    game.night = () => false;
    const companion = ally(game, species);
    assert(game.isCharmedCompanion(companion),
      species + ' stays on party after sunrise');
    assert(Campaign.validate(game.snapshot()).party[0].charmOrigin,
      species + ' save survives daylight');
    const old = game.snapshot();
    delete old.party[0].skill3Cd;
    delete old.party[0].skillNightCd;
    assert.equal(Campaign.validate(old).party[0].skill3Cd, 0,
      'old v4 save migrates third cooldown');
    assert.equal(Campaign.validate(old).party[0].skillNightCd, 0,
      'old v4 save migrates separate night cooldown');
  }

  for (const species of ['wraith', 'stalker']) {
    const game = fresh(), u = ally(game, species), e = foe(game);
    const def = R.balance.companions.charmNightNative[species];
    const rolls = attachCritical(game, 0);
    u.hp -= 20;
    assert(game.charmedSpeciesSpecial(u, e, def, 'native'),
      species + ' native night skill lands in ally form');
    assert.equal(rolls(), 1, species + ' one night critical roll');
    assert.equal(u.skillNightCd, R.balance.companions.charmedSkills.basicCooldown);
    assert.equal(u.skill1Cd, 0, species + ' innate cannot replace its Rogue basic');
    assert.equal(u.skill2Cd, 0, species + ' innate cannot consume Ringleader');
    assert.equal(u.skill3Cd, 0, species + ' innate cannot consume heritage');
    assert(game.effects.some(x => x.type === 'charmHeritage' &&
      x.kind === 'native' && x.species === species));
    if (species === 'wraith') assert(game.targetHp(u) > u.maxHp - 20,
      'Soul Drain recovers real dealt damage');
    if (species === 'stalker') assert(u.x > 1000,
      'Shadow Pounce physically moves its Charmed owner');
  }
  // Full scheduler: a third move fills an opening ONLY when the native and
  // Ringleader abilities have been used/cooling, never replaces them.
  const game = fresh(), u = ally(game, 'goblin'), e = foe(game);
  game.hero.skills[1] = 1;
  u.skill1Cd = 100;
  u.skill2Cd = 100;
  assert.equal(game.companionTrySkill(u, e), true);
  assert.equal(u.skill3Cd, R.balance.companions.charmHeritage.goblin.cooldown);
  assert.equal(u.skill1Cd, 100);
  assert.equal(u.skill2Cd, 100);

  console.log('PASS issue #589: twelve native effect identities, VFX/audio, cooldowns, critical ownership, two night captures/daylight saves');
} finally {
  delete Campaign.classes.rogue;
  delete Campaign.talentProfiles.rogue;
}
