'use strict';
// Phase 5 first executable musical families. The fourth class remains
// test-only/unregistered, and these tests must never open public selection.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const Reference = require('../src/prototype/skill-reference.js');
const R = Campaign.rules;
assert.deepEqual(Object.keys(Campaign.classes), ['paladin', 'mage', 'ranger']);
Campaign.classes.rogue = { ...R.rogueHeroFoundation.stats, icon: '🔔' };
Campaign.talentProfiles.rogue = { ...R.rogueHeroFoundation.talents };
try {
  function fresh() {
    const g = new Campaign('normal', 'rogue', () => 0.9);
    g.s.party = [];
    g.s.mercyTime = 0;
    g.s.valeFieldAwakened = true;
    Object.assign(g.hero, { x: 500, y: 1200, order: null });
    g.zone().props = [];
    g.zone().buildings = [];
    const unit = g.unit('soldier', 590, 1200);
    g.s.party = [unit];
    const foe = g.makeEnemy(
      { species: 'goblin', name: 'Hostile for song', level: 1,
        hp: 10000, damage: 0, gold: 0, xp: 0 },
      { x: 590, y: 1200 },
    );
    foe.aggro = true;
    foe.returning = false;
    g.zone().enemies = [foe];
    return {g,unit,foe};
  }
  const { g,unit,foe } = fresh();
  assert.equal(g.heroSkillRange(2), 225);
  assert.equal(g.cast(2, foe.id), false, 'unlearned song barred');
  g.hero.skills[1] = 1;
  g.hero.skills[5] = 1;
  g.hero.skills[6] = 1;
  g.hero.skills[2] = 1;
  g.hero.skills[3] = 1;
  g.hero.skills[7] = 1;
  g.hero.skills[4] = 1;
  const card2 = Reference.describe(g,2);
  assert(card2 && card2.tap.metrics.some((m)=>m.key==='slow'));
  assert(Reference.describe(g,3)?.tap.metrics.some((m)=>m.key==='interruptDebt'));
  assert(Reference.describe(g,7)?.tap.metrics.some((m)=>m.key==='push'));
  assert(Reference.describe(g,6)?.charge.metrics.some((m)=>m.key==='specialRecovery'));
  const initialSpeed = g.companionRallyMoveSpeed(unit, 230);
  const originalCharmStream = g.s.rogueCharmRng;
  assert.equal(g.cast(2, foe.id), true, 'song requires legal engaged hostile');
  assert(foe.slow > 0, 'native hostile slow');
  assert(g.rogueSongBoon(unit,'quickstep'), 'real nearby living ally receives boon');
  assert(g.rogueSongBoon(g.hero,'quickstep'), 'Rogue receives her own legal Quickstep');
  assert(g.heroMoveSpeed() > g.hero.speed, 'Rogue movement is faster inside the timed boon');
  assert(g.companionRallyMoveSpeed(unit,230) > initialSpeed);
  assert(g.cooldownRecoveryElapsed(unit,1) > 1);
  assert.equal(g.cast(2,foe.id), false, 'normal cooldown enforced');
  assert.equal(g.s.rogueCharmRng,originalCharmStream,'songs never trigger Charm');
  const songEffects = g.effects.filter((e)=>e.type==='rogueBellPerformance');
  assert.equal(songEffects.length,1);
  assert.equal(songEffects[0].allies,1);
  const boon = g.rogueSongBoon(unit,'quickstep');
  assert(boon.move === 0.12 && boon.recovery === 0.06);
  g.hero.cd[1] = 0;
  assert.equal(g.cast(2, foe.id, true), true,'charged family available');
  assert(Math.abs(g.rogueSongBoon(unit,'quickstep').move - 0.30) < 1e-8,
    'normal and charged movement bonuses add while both last');
  assert(Math.abs(g.cooldownRecoveryElapsed(unit,1) - 1.16) < 1e-8,
    'normal and charged generic cooldown recovery contributions add');
  const earlySave = g.snapshot();
  assert(!JSON.stringify(earlySave).includes('quickstep'),
    'transient song family does not become a new save entitlement');
  assert.doesNotThrow(()=>Campaign.validate(earlySave));
  const restored = Campaign.restore(earlySave,()=>0.9);
  assert.equal(restored.rogueSongBoon(restored.s.party[0],'quickstep'),null,
    'no song revival on reload');
  // Skill 6 accelerates only real special timers, does not grant readiness.
  g.hero.cd[5] = 0;
  foe.specialCd = 3;
  unit.skill1Cd = 6;
  unit.cd = 6;
  assert.equal(g.cast(6, foe.id),true);
  assert(foe.specialCd > 3, 'native enemy special gets finite readiness debt');
  assert(g.rogueSongBoon(unit,'borrowedTime'));
  assert(g.rogueSongBoon(g.hero,'borrowedTime'));
  assert(g.cooldownRecoveryElapsed(g.hero,1,false,true) >
    g.cooldownRecoveryElapsed(g.hero,1), 'Rogue specials recover faster than her basic');
  assert(g.cooldownRecoveryElapsed(unit,1,false,true) >
    g.cooldownRecoveryElapsed(unit,1,false,false),'special-only acceleration');
  assert(Math.abs(g.cooldownRecoveryElapsed(unit,1,false,true)-1.28)<1e-8,
    'both Quicksteps and tap Borrowed Time contribute exactly 28%');
  g.hero.cd[5] = 0;
  assert.equal(g.cast(6,foe.id,true),true,'charged Skill 6 stacks with both tap songs');
  assert(Math.abs(g.cooldownRecoveryElapsed(unit,1,false,true)-1.46)<1e-8,
    'four song contributions add below the B1 recovery ceiling');
  assert.equal(g.cast(6,foe.id),false);
  g.s.time += 12.1;
  assert.equal(g.rogueSongBoon(unit,'quickstep'),null);
  assert.equal(g.rogueSongBoon(unit,'borrowedTime'),null);
  assert.equal(g.cooldownRecoveryElapsed(unit,1),1);
  assert.equal(g.cooldownRecoveryElapsed(unit,1,false,true),1);
  // Skill 7 shares native collision-safe push and Weaken. Its timed ally
  // damage advantage never mutates companion base power.
  g.hero.cd[6] = 0;
  const priorEnemyAttack = foe.damage, previousUnitDamage = unit.damage;
  assert.equal(g.cast(7,foe.id),true);
  assert.equal(g.weakenState(foe).count, 2);
  assert(g.weakenState(foe).until > g.s.time);
  assert(g.rogueSongBoon(unit,'firmFooting')?.outgoing === 0.15);
  assert.equal(g.rogueSongBoon(g.hero,'firmFooting')?.outgoing, 0.15);
  assert.equal(unit.damage,previousUnitDamage,'no permanent stat modification');
  assert.equal(foe.damage,priorEnemyAttack,'hostile native attack untouched');
  assert(Reference.describe(g,7)?.charge.metrics.some((m)=>m.key==='outgoing'));
  g.hero.cd[6] = 0;
  assert.equal(g.cast(7,foe.id,true),true);
  assert(Math.abs(g.rogueSongBoon(unit,'firmFooting').outgoing - 0.37) < 1e-8,
    'normal +15% and charged +22% outgoing bonuses combine');
  // Prior Skill 7 knockbacks can put the heroine beyond the next song's
  // friendly radius. Move into the real footprint before testing self-buffs.
  g.hero.x = foe.x - 80;
  // Skill 3 interrupts only a real warned enemy action; Steady Beat
  // protects a lawful living companion charge, never grants invulnerability.
  foe.rangedAim = { warning: true };
  g.hero.cd[2] = 0;
  assert.equal(g.cast(3,foe.id),true);
  assert.equal(foe.rangedAim,null);
  assert(g.rogueSongBoon(unit,'steadyBeat')?.protection);
  assert(g.rogueSongBoon(g.hero,'steadyBeat')?.protection);
  g.hero.cd[2] = 0;
  assert.equal(g.cast(3,foe.id,true),true);
  assert(g.rogueEnemySilenced(foe),'eligible enemy special hush is active');
  const protectedSnapshot = g.snapshot();
  assert(!JSON.stringify(protectedSnapshot).includes('steadyBeat'));
  // Skill 4 uses separate finite wither/mend budgets; only outside healing
  // receives the capped boost. No friend/enemy status enters a campaign save.
  g.hero.cd[3] = 0;
  unit.hp = Math.max(1, unit.hp - 25);
  const beforeMend = unit.hp, beforeWither = g.targetHp(foe);
  assert.equal(g.cast(4,foe.id),true);
  assert(g.rogueSongBoon(unit,'mending')?.remainingHeal > 0);
  assert(g.rogueSongBoon(g.hero,'mending')?.remainingHeal > 0);
  g.hero.hp = Math.max(1, g.hero.hp - 24);
  const heroBeforeMend = g.hero.hp;
  assert(g.rogueEnemyHealingFactor(foe) < 1);
  assert.equal(g.tickRogueEnemyDot(foe,0.5),true);
  assert(g.targetHp(foe) < beforeWither);
  g.advanceRogueMending(0.5);
  assert(unit.hp > beforeMend);
  assert(g.hero.hp > heroBeforeMend, 'the original Mending heal also reaches Rogue');
  assert(!JSON.stringify(g.snapshot()).includes('remainingHeal'));
  // Skill 8: actual AoE blast and bounded per-companion Finale; the bonus
  // applies to the native critical chance source without changing the Rogue's.
  g.hero.cd[7] = 0;
  const chanceBefore = g.criticalPartyChance(unit.id), heroChance = g.criticalPartyChance('hero');
  const hitBefore = g.targetHp(foe);
  assert.equal(g.cast(8,foe.id),true);
  assert(g.targetHp(foe) < hitBefore);
  assert(Math.abs(g.criticalPartyChance(unit.id)-chanceBefore-0.08) < 1e-8);
  assert(Math.abs(g.criticalPartyChance('hero')-heroChance-0.08) < 1e-8,
    'Finale grants Rogue the same temporary critical chance as companions');
  assert(g.rogueCompanionSpecialDamage(unit,100) > 100);
  g.hero.cd[7] = 0;
  assert.equal(g.cast(8,foe.id,true),true);
  assert(Math.abs(g.rogueSongBoon(unit,'finale').criticalChance - 0.20) < 1e-8,
    'both distinct Finale critical opportunities combine');
  // Skill 5: ephemeral two-station ceiling, no benefit outside footprints,
  // and direct native slow pulses rather than a new permanent actor.
  g.hero.cd[4] = 0;
  assert.equal(g.cast(5,foe.id),true);
  assert(g.rogueStationProtection(unit)?.resistance === 0.35);
  assert(g.rogueStationProtection(g.hero)?.resistance === 0.35);
  const originalLine = g.line;
  let heroSightlineChecks = 0;
  g.line = function(from, to, ...args) {
    if (to === g.hero && from !== g.hero) heroSightlineChecks++;
    return originalLine.call(this, from, to, ...args);
  };
  for (let i = 0; i < 40; i++)
    assert(g.rogueStationProtection(g.hero)?.resistance === 0.35);
  assert.equal(heroSightlineChecks, 0,
    'unchanged hero position/time reuses the prior sightline result');
  g.hero.x += 1;
  assert(g.rogueStationProtection(g.hero)?.resistance === 0.35);
  assert(heroSightlineChecks <= 2, 'one position change checks at most two stations');
  g.hero.x -= 1;
  g.line = originalLine;
  g.tickRogueStations();
  assert(foe.slow > 0);
  g.hero.cd[4] = 0;
  assert.equal(g.cast(5,foe.id,true),true);
  assert(Math.abs(g.rogueStationProtection(unit).resistance - 0.85) < 1e-8,
    'overlapping normal and charged station Slow protection adds');
  assert(g.rogueStationProtection(g.hero)?.ward === 0.12);
  const savedStation = g.snapshot();
  assert(!JSON.stringify(savedStation).includes('pulseDamage'));
  unit.x = g.hero.x + 400;
  assert.equal(g.rogueStationProtection(unit),null);
  unit.x = g.hero.x + 20;
  g.hero.x -= 400;
  assert.equal(g.rogueStationProtection(g.hero).ward, 0.12,
    'the mobile field follows its performer');
  assert.equal(g.rogueStationProtection(unit), null, 'ally left behind loses both fields');
  g.hero.x += 400;
  assert(g.rogueStationProtection(g.hero), 'performer remains protected while moving');
  // Empty legal hostile range never yields a free party boon or consumes CD.
  g.zone().enemies = [];
  g.hero.cd[1]=0;
  const before = g.snapshot();
  assert.equal(g.cast(2), false);
  assert.deepEqual(g.snapshot(),before);
  // A resting/off-field unit cannot retain active song benefits.
  g.s.party[0].active=false;
  assert.equal(g.rogueSongBoon(g.s.party[0],'quickstep'),null);
  // A performance only releases with a lawful hostile inside the Rogue's
  // own circle. Both hostile consequences and self-buffs share that center.
  g.s.time += 12;
  g.hero.x = 309;
  foe.x = 590;
  g.zone().enemies = [foe];
  g.hero.cd[1] = 0;
  g.hero.chargedCd[1] = 0;
  assert.equal(g.cast(2,foe.id,true),false,
    'charged song cannot be projected 281 units from the performer');
  g.hero.x = 320;
  assert(g.cast(2,foe.id,true));
  assert(g.rogueSongBoon(g.hero,'quickstep'),
    'the performer receives her own song at 270 units when the enemy is inside 280');
  // Full-party Skill 5 must not turn every gameplay query into terrain scans.
  // Four additional companions plus the original unit and heroine stand in one
  // charged music station; repeated frame reads should reuse one sightline.
  const many = fresh(), partyGame = many.g;
  partyGame.hero.skills[4] = 1;
  for (let i = 0; i < 4; i++) {
    const ally = partyGame.unit('soldier', 595 + i * 4, 1200);
    partyGame.s.party.push(ally);
  }
  assert(partyGame.cast(5, many.foe.id, true));
  const actors = [partyGame.hero, ...partyGame.s.party];
  const partyLine = partyGame.line;
  let partyVisibilityCalls = 0;
  partyGame.line = function(from, to, ...args) {
    if (actors.includes(to) && from !== to) partyVisibilityCalls++;
    return partyLine.call(this, from, to, ...args);
  };
  for (const actor of actors)
    assert(partyGame.rogueStationProtection(actor), 'all six actors within station');
  const warmedCalls = partyVisibilityCalls;
  assert(warmedCalls <= actors.length * 2, 'initial warmup bounded by two stations');
  for (let frame = 0; frame < 15; frame++) {
    partyGame.s.time += 0.01;
    partyGame.tickRogueStations();
    for (let repeated = 0; repeated < 40; repeated++)
      for (const actor of actors)
        assert(partyGame.rogueStationProtection(actor));
  }
  assert.equal(partyVisibilityCalls, warmedCalls,
    '240 repeated protection reads per frame across full party avoid terrain calls');
  partyGame.s.time += 0.26;
  for (const actor of actors) assert(partyGame.rogueStationProtection(actor));
  assert(partyVisibilityCalls - warmedCalls <= actors.length * 2,
    'each actor refreshes no more than two lines after the quarter-second interval');
  const leaving = partyGame.s.party.at(-1);
  leaving.x += 600;
  const afterRefresh = partyVisibilityCalls;
  assert.equal(partyGame.rogueStationProtection(leaving), null,
    'companion leaving the field immediately loses protection');
  assert.equal(partyVisibilityCalls, afterRefresh,
    'outside-circle check never calls terrain sightline');
  leaving.x -= 600;
  assert(partyGame.rogueStationProtection(leaving),
    'companion re-entering the field regains protection immediately');
  assert(partyVisibilityCalls > afterRefresh,
    're-entry invalidates cached visibility even without waiting');
  // A newly placed station invalidates every actor cache without an extra scan.
  partyGame.hero.cd[4] = 0;
  assert(partyGame.cast(5, many.foe.id, false));
  const placed = partyVisibilityCalls;
  assert(partyGame.rogueStationProtection(leaving));
  assert(partyVisibilityCalls > placed, 'new station invalidates stale visibility');
  partyGame.s.time += R.roguePerformances[5].charged.seconds + 0.5;
  assert.equal(partyGame.rogueStationProtection(leaving), null,
    'expired fields cannot retain a cached ward');
  partyGame.line = partyLine;
  // Independent full-repertoire self-benefit audit: 8 skills x both forms
  // x ordinary/critical releases. One frozen critical action per cast.
  const Critical = require('../src/prototype/critical-executions.js');
  const Levels = require('../src/prototype/critical-levels.js');
  const Native = require('../src/prototype/critical-party-native.js');
  const families = {1:'refrain',2:'quickstep',3:'steadyBeat',4:'mending',
    6:'borrowedTime',7:'firmFooting',8:'finale'};
  for (const critical of [false,true])
    for (const charged of [false,true])
      for (let slot=1; slot<=8; slot++) {
        const sample=fresh(), campaign=sample.g;
        campaign.hero.skills=Array(8).fill(1);
        let rolls=0;
        if (critical) {
          const native=Native.createSession(Critical,Levels,{
            enabled:true,stream:{next(){rolls++;return 0;}},
          });
          native.setCriticalLevel('rogue',3);
          campaign._criticalPartyNative=native;
        }
        assert.equal(campaign.cast(slot,sample.foe.id,charged),true,
          'Rogue slot '+slot+' should cast in '+(charged?'charged':'tap')+' form');
        if(slot===5) {
          assert(campaign.rogueStationProtection(campaign.hero),
            'Rogue receives Skill 5 station protection');
          assert(campaign.rogueStationProtection(sample.unit),
            'companion retains station protection');
        } else {
          assert(campaign.rogueSongBoon(campaign.hero,families[slot]),
            'Rogue receives Skill '+slot+' timed self-buff');
          assert(campaign.rogueSongBoon(sample.unit,families[slot]),
            'companion retains Skill '+slot+' song boon');
        }
        assert.equal(rolls,critical?1:0,'only one critical roll per cast');
        campaign.s.time+=20;
        assert.equal(slot===5
          ? campaign.rogueStationProtection(campaign.hero)
          : campaign.rogueSongBoon(campaign.hero,families[slot]),null,
          'Rogue self-benefit does not persist after expiry');
      }
  // Self-centered geometry stays anchored to Rogue even after Skill 7
  // displaces its primary enemy at the outer radius.
  for (const charged of [false,true]) {
    const sample=fresh(),h=sample.g.hero,
      radius=R.roguePerformances[7][charged?'charged':'tap'].radius;
    h.skills[6]=1;
    sample.foe.x=h.x+radius-5;
    const prior=sample.foe.x;
    assert.equal(sample.g.cast(7,sample.foe.id,charged),true);
    const receipt=sample.g.effects.filter(e=>e.type==='rogueBellPerformance').at(-1);
    assert.equal(receipt.x,h.x,'music wave never moves with knocked-back enemy');
    assert.equal(receipt.y,h.y);
    assert.equal(receipt.radius,radius);
    assert.equal(sample.g.rogueSongBoon(h,'firmFooting')?.outgoing,
      charged?0.22:0.15,'performer retains damage buff after target displacement');
    assert(sample.foe.x>=prior,'enemy push must not move primary toward Rogue');
  }
  // Every performance needs a lawful hostile within Rogue's own area.
  // A remote target cannot give Rogue a free buff; a remote ally is excluded.
  for (const charged of [false,true]) {
    const remote=fresh(),h=remote.g.hero,
      radius=R.roguePerformances[2][charged?'charged':'tap'].radius;
    h.skills[1]=1;
    remote.foe.x=h.x+radius+1;
    const previous=h.cd[1];
    assert.equal(remote.g.cast(2,remote.foe.id,charged),false);
    assert.equal(remote.g.rogueSongBoon(h,'quickstep'),null);
    assert.equal(h.cd[1],previous,'invalid cast does not consume recovery');
    const near=fresh(),singer=near.g.hero;
    singer.skills[1]=1;
    near.unit.x=singer.x+radius+1;
    assert(near.g.cast(2,near.foe.id,charged));
    assert(near.g.rogueSongBoon(singer,'quickstep'));
    assert.equal(near.g.rogueSongBoon(near.unit,'quickstep'),null);
  }
  // Every player-facing normal and charged effect must explicitly name Rogue.
  for (let slot=1; slot<=8; slot++) {
    const guide=Reference.describe(g,slot);
    assert(guide.tap.effect.includes('Rogue'),
      'Skill '+slot+' normal guidance names Rogue');
    assert(guide.charge.effect.includes('Rogue'),
      'Skill '+slot+' charged guidance names Rogue');
  }
  const skill5Guide=Reference.describe(g,5);
  assert(skill5Guide.note.includes('even if they enter after activation'));
  assert(skill5Guide.tap.metrics.some(m=>m.key==='duration'&&
    m.label==='Field duration' && m.value === g.roguePerformanceAtRank(5, false).seconds));

  // Exercise the same callbacks as Character > Skill journal, including
  // preview-only actions. Browsing a rank must never train or mutate the hero.
  for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
    const game = new Campaign('normal', cls, () => 0.9);
    let page;
    const menus = require('../src/prototype/menus').create({
      Campaign, D: Campaign.data, getGame: () => game,
      action: (label, run, detail, disabled) => ({ label, run, detail, disabled }),
      openMenu: (title, description, actions) => { page = { title, description, actions }; },
      closeMenu: () => {},
    });
    for (let rank = 1; rank <= 8; rank++) {
      game.hero.skills.fill(rank);
      const before = game.snapshot();
      menus.skillBook();
      const list = page.actions;
      for (let slot = 1; slot <= 8; slot++) {
        list[slot - 1].run();
        const { summary, sections, note } = page.description;
        assert.doesNotMatch(note, /prototype|owner review|receipt|provisional/i);
        assert.equal(sections.length, slot === 1 ? 4 : 3);
        assert.equal(sections.at(-1).text.includes('independently'), game.independentSkillForms(slot));
        if (rank < 8) {
          assert.equal(summary.includes('Automatic basics'), slot === 1);
          page.actions[0].run();
          assert.deepEqual(page.description.sections.map(s => s.rows),
            Reference.changes(game, slot).map(s => s.rows));
        }
      }
      assert.deepEqual(game.snapshot(), before);
    }

    // Buy every lesson through the NPC callbacks. Derive expected rows from
    // the actual ranks before and after payment, not the preview generator.
    game.hero.skills.fill(0);
    game.hero.skills[0] = 1;
    game.hero.gold = 100000;
    const families = Object.keys(R.teachers);
    for (const family of families) game.s.rescued[family] = true;
    for (let slot = 1; slot <= 8; slot++) {
      for (let rank = slot === 1 ? 1 : 0; rank < 8; rank++) {
        const family = families.find(id => R.teachers[id].maxRank > rank &&
          R.teachers[id][rank ? 'train' : 'learn'].includes(slot));
        const before = rank && Reference.describe(game, slot);
        const gold = game.hero.gold, cost = game.skillTrainingCost(slot, rank);
        menus.teacher({ family, name: game.boss(family).captive });
        page.actions.find(a => a.label === 'Hero skills').run();
        const choice = page.actions.find(a => a.detail.startsWith('Skill ' + slot + ' ·'));
        assert(!choice.disabled);
        choice.run();
        const preview = page.description;
        assert.equal(game.hero.gold, gold);
        assert.equal(game.hero.skills[slot - 1], rank);
        assert(page.actions[0].label.endsWith(' · ' + cost + ' crowns'));
        assert(!page.actions[0].disabled);
        if (!rank && slot === 2)
          assert.equal(preview.note.includes('trained as Ringleaders'), cls !== 'rogue');
        page.actions[0].run();
        assert.equal(game.hero.gold, gold - cost);
        assert.equal(game.hero.skills[slot - 1], rank + 1);
        const after = Reference.describe(game, slot);
        for (const form of ['auto', 'tap', 'charge'].filter(key => after[key])) {
          const displayed = preview.sections.find(block => block.title === after[form].title);
          const expected = after[form].metrics.flatMap(metric => {
            const old = rank && before[form].metrics.find(m => m.key === metric.key);
            if (old && Reference.value(old) === Reference.value(metric)) return [];
            return [{ label: metric.label, value:
              (old ? Reference.value(old) + ' → ' : '') + Reference.value(metric) }];
          });
          assert.deepEqual(displayed.rows, expected, [cls, slot, rank, form].join('/'));
        }
        if (rank + 1 === R.teachers[family].maxRank)
          assert(page.actions.find(a => a.detail.startsWith('Skill ' + slot + ' ·')).disabled);
      }
    }
  }
  console.log('PASS 256 Journal entries, 224 rank previews and 252 NPC lessons with actual costs and effects');
  // The bell's secondary damage follows each beat of the live combo.
  for (const rank of [1, 8]) {
    const { g: game, foe: primary } = fresh();
    game.hero.skills[0] = rank;
    const second = { ...primary, id: 'second', x: primary.x + 10 };
    game.zone().enemies.push(second);
    const metrics = Reference.describe(game, 1).auto.metrics;
    const hits = [];
    game.damage = (target, amount) => { hits.push([target.id, amount]); return true; };
    for (let beat = 0; beat < 3; beat++) {
      game.hero.basicCd = 0;
      assert(game.castRogueBasic(primary.id));
      for (const [enemy, key] of [[primary, 'comboDamage'], [second, 'splashDamage']]) {
        const [id, actual] = hits.shift();
        assert.equal(id, enemy.id);
        assert(Math.abs(metrics.find(m => m.key === key).value[beat] - actual) < 1e-7);
      }
      assert.equal(hits.length, 0);
    }
  }

  // Audit actual effect consumption, not merely the presence of buff records.
  {
    const sample=fresh(), campaign=sample.g, hero=campaign.hero;
    hero.skills[0]=1;
    assert(campaign.cast(1,sample.foe.id));
    campaign.rogueCharmAttempt=()=>false;
    hero.basicCd=0;
    const previous=sample.g.targetHp(sample.foe);
    assert(campaign.castRogueBasic(sample.foe.id));
    const actual=previous-sample.g.targetHp(sample.foe);
    const expected=(campaign.power()+12)*R.rogueHeroFoundation.basic.primaryMultiplier*1.15;
    assert(Math.abs(actual-expected)<1e-6,
      'Skill 1 heroine refrain actually increases her automatic basic hit');
  }
  {
    const sample=fresh(), campaign=sample.g, hero=campaign.hero;
    hero.skills[2]=1;
    assert(campaign.cast(3,sample.foe.id));
    assert(campaign.beginPartyCharge(hero,1));
    assert.equal(campaign.recordPartyChargeDamage(hero,hero.maxHp*.5),false,
      'Skill 3 self protection prevents nonlethal preparation interruption');
    campaign.s.time+=R.roguePerformances[3].tap.seconds+.1;
    // The protected preparation completed long before the boon expired.
    // Start a NEW charge to test the unprotected state correctly.
    campaign.clearPartyCharge(hero);
    assert(campaign.beginPartyCharge(hero,1));
    assert.equal(campaign.recordPartyChargeDamage(hero,hero.maxHp*.5),true,
      'a new charge is interruptible after the timed self-buff expires');
  }
  {
    const sample=fresh(), campaign=sample.g, hero=campaign.hero;
    hero.hp-=25;
    hero.skills[3]=1;
    assert(campaign.cast(4,sample.foe.id));
    const before=hero.hp;
    campaign.s.time+=.5;
    campaign.advanceRogueMending(.5);
    assert(hero.hp>before,'Skill 4 heals Rogue herself with a finite budget');
  }
  // Exact expiry must deliver Skill 4's final finite healing slice to
  // Rogue AND living companions; no post-expiry revival or extra heal.
  for(const charged of [false,true]){
    const sample=fresh(), campaign=sample.g, hero=campaign.hero,
      ally=sample.unit, form=R.roguePerformances[4][charged?'charged':'tap'];
    hero.skills[3]=1;
    hero.hp *= 0.5;
    ally.hp *= 0.5;
    const beforeHero=hero.hp, beforeAlly=ally.hp;
    assert(campaign.cast(4,sample.foe.id,charged));
    for(let second=0;second<form.seconds;second++){
      campaign.s.time+=1;
      campaign.advanceRogueMending(1);
    }
    assert(Math.abs(hero.hp-beforeHero-hero.maxHp*form.healFraction)<1e-6,
      'Rogue receives full finite healing budget through exact expiry');
    assert(Math.abs(ally.hp-beforeAlly-ally.maxHp*form.healFraction)<1e-6,
      'companion retains the same complete normal/charged healing budget');
    assert.equal(campaign.rogueSongBoon(hero,'mending'),null,
      'final delivery does not extend the expired buff');
  }
  {
    const sample=fresh(), campaign=sample.g, hero=campaign.hero;
    hero.skills[6]=1;
    assert(campaign.cast(7,sample.foe.id));
    const first=sample.g.targetHp(sample.foe);
    assert(campaign.damage(sample.foe,100,'hero'));
    const buffed=first-sample.g.targetHp(sample.foe);
    campaign.s.time+=R.roguePerformances[7].tap.seconds+.1;
    const second=sample.g.targetHp(sample.foe);
    assert(campaign.damage(sample.foe,100,'hero'));
    const unbuffed=second-sample.g.targetHp(sample.foe);
    assert(Math.abs(buffed/unbuffed-1.15)<1e-6,
      'Skill 7 heroine damage multiplier applies in the shared damage resolver');
  }
  {
    const sample=fresh(), campaign=sample.g, hero=campaign.hero;
    hero.skills[7]=1;
    const beforeChance=campaign.criticalPartyChance('hero');
    assert(campaign.cast(8,sample.foe.id));
    assert(Math.abs(campaign.criticalPartyChance('hero')-beforeChance-.08)<1e-8);
    const first=sample.g.targetHp(sample.foe);
    assert(campaign.damage(sample.foe,100,'hero'));
    const special=first-sample.g.targetHp(sample.foe);
    const second=sample.g.targetHp(sample.foe);
    assert(campaign.damage(sample.foe,100,'hero',{automaticBasic:true}));
    const basic=second-sample.g.targetHp(sample.foe);
    assert(Math.abs(special/basic-1.12)<1e-6,
      'Skill 8 heroine bonus affects special hits but not automatic basics');
  }
  // Non-Rogue classes retain their exact original cooldown/movement behavior.
  for(const cls of ['paladin','mage','ranger']) {
    const normal = new Campaign('normal',cls,()=>0.9);
    const native = normal.unit('soldier',500,1200);
    assert.equal(normal.companionRallyMoveSpeed(native,230),
      normal.companionMoveSpeed(230));
    assert.equal(normal.cooldownRecoveryElapsed(native,1,false,true),1);
  }
  console.log('PASS Phase 5 Quickstep/Borrowed Time: legal dual-sided AoE, cap, cooldown, save isolation');
} finally {
  delete Campaign.classes.rogue;
  delete Campaign.talentProfiles.rogue;
}
