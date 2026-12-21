/* Read-only skill descriptions projected from native hero-combat formulas and rules.
   No casts, purchases, temporary hero mutation or saved presentation state. */
(function (root) {
  'use strict';
  const skillCards = {
    paladin: [
      [
        'Radiant Strike',
        'Automatic sword combo / holy projectile / Radiant Cross',
        'Fire one focused holy projectile; inflict Concussion on eligible contact',
        'Radiant Cross: two holy pulses along four arms; approaches the selected or nearest eligible enemy if needed',
      ],
      [
        'Sundering Strike',
        'Weaken / frontal cleave',
        'Hit one foe; weaken its damage',
        'Holy Cleave: weaken a frontal group',
      ],
      [
        'Shield Stance',
        'Defense / shield knockback',
        'Raise your shield to reduce incoming damage and shorten new Slow and Dizzy effects',
        'Shield Bash: strike and push a cone',
        'No Skill 1 while raised; other damage ×0.6. Tap to lower; cooldown starts on lowering.',
      ],
      [
        'Judgment',
        'Taunt / group taunt',
        'Dodgeable holy shot: hit + draw attention',
        'Grand Judgment: splash + group taunt',
        'Boss taunt redirects new eligible attacks and specials; committed and fixed patterns remain.',
      ],
      [
        'Holy Area',
        'Area hit / weakening wave',
        'Damage nearby foes',
        'Consecrated Wave: wider damage and weaken',
      ],
      [
        'Vanguard Rush',
        'Approach / impact push',
        'Rush to a foe and strike',
        'Vanguard Impact: rush + short push wave',
      ],
      [
        'Holy Assault',
        'Area hit / radial knockback',
        'Damage nearby foes',
        'Oath Strike: wider damage and radial knockback',
      ],
      [
        'Sanctuary Oath',
        'Party ward / Last Bastion',
        'Holy area damage, party healing over 3s and immediate ward',
        'Last Bastion: bigger blast, party healing over 5s, ward and partial cleanse',
        'Wards resist new Slow, Dizzy, knockback and Concussion. Last Bastion shortens existing Slow, Dizzy and Concussion without refunding debt. No immunity.',
      ],
    ],
    mage: [
      [
        'Arcane Beam',
        'Automatic magic combo / narrow beam / wide beam',
        'Fire one narrow Arcane Beam',
        'Wide Arcane Beam: hit every enemy along the broad line',
      ],
      [
        'Frost Bolt',
        'Single slow / frost burst',
        'Hit and slow one foe',
        'Frost Burst: damage and slow around the target',
      ],
      [
        'Spell Interrupt',
        'Interrupt / silence field',
        'Fast dodgeable bolt: interrupt a prepared special (not basic attacks or Rogue maneuvers) and temporarily suppress that boss or captain skill',
        'Silence Field: block nearby special skills',
        'The Mage and companions recover 0.75s after release. Enemies inside stay silenced. Unfinished specials pause and resume. Basic attacks still work.',
      ],
      [
        'Arcane Fracture',
        'Vulnerability / group rupture',
        'Dodgeable bolt: damage and vulnerability',
        'Arcane Rupture: area damage and vulnerability',
        'Fracture, Rupture and Cataclysm add their vulnerability percentages while active. Each technique refreshes its own duration; Fracture and Rupture recover independently.',
      ],
      [
        'Implosion',
        'Pull together / push away',
        'Damage enemies around the target, then pull them together and inflict Concussion',
        'Force Wave: damage and push enemies away from the Mage. Both forms can cause Concussion.',
      ],
      [
        'Earth Surge',
        'Earth Surge / Arcane Compression',
        'Ride stone to the target. The target and foes in the cone behind it take full damage, interruption and Weaken. Gain Haste on the first hit.',
        'Arcane Compression: strike one foe at close range. Wither deals a percentage of its maximum HP over time and reduces healing.',
      ],
      [
        'Arcane Chain',
        'Chain / wider chainstorm',
        'Jump to the nearest new foe visible from the previous target.',
        'Chainstorm: hit harder and jump farther. In Waterball, the two forms become Razor Current and Abyssal Torrent.',
        'A block negates that hit. The blocker takes the hits meant for other reachable enemies.',
      ],
      [
        'Waterball',
        'Mobile defense / area burst',
        'Move, attack and cast inside Waterball. Damage and Concussion cannot interrupt preparation. Both chains become water jets.',
        'Arcane Cataclysm: area damage and brief vulnerability',
        'Water hits, including redirected hits, add Dizzy and delay recovery. After six stacks, hits only refresh Dizzy. Cataclysm stacks with Fracture and Rupture.',
      ],
    ],
    // Working prototype names until the owner revisits bell-staff lore.
    rogue: [
      ['Ding and Sting', 'Bell burst / basic-damage refrain for Rogue and companions',
       'Perform a self-centered pulse, harming foes and boosting Rogue\'s and nearby allies\' basics',
       'Raise a Racket: larger self-centered pulse, stronger basics for Rogue and nearby allies'],
    ],
    ranger: [
      [
        'Rapid Arrows',
        'Automatic bow combo / rapid arrows / hunting hawk',
        'Fire three rapid arrows at one foe',
        'Hawk Interception: automatically intercept an eligible retreat when ready; hold to launch manually',
      ],
      [
        'Pinning Shot',
        'Two slowing arrows / line',
        'Two arrows slow one foe',
        'Pinning Volley: line hit + slow',
      ],
      [
        'Self-Heal',
        'Personal / party healing',
        'Heal yourself',
        'Party Heal: you + wounded living allies',
        'Cannot revive fallen companions.',
      ],
      [
        'Movement Haste',
        'Personal speed / companion rally',
        'Move faster',
        'Companion Rally: nearby companions move and attack faster',
        'Nearby living allies only; no dash and no faster special skills.',
      ],
      [
        'Arrow Volley',
        'Area arrows / slowing rain',
        'Hit nearby foes',
        'Arrow Rain: wider hits and slow',
      ],
      [
        'Repelling Shot',
        'Single push / repelling volley',
        'Shoot one foe and push it back',
        'Repelling Volley: 3 arrows + stronger push',
      ],
      [
        'Piercing Arrow',
        'Pierce / slowing piercing burst',
        'A powerful arrow that pierces defense',
        'Stronger defense-piercing arrow and slow',
      ],
      [
        'Hunter’s Salvo',
        'Multi-target / grand hunt',
        'Fire arrows at several foes',
        'Grand Hunt: fire two arrows per foe',
        'When isolated, fire 2 normal or 3 charged arrows at one foe. No piercing.',
      ],
    ],
  };

  const rogueNotes = {
    1: "You need an enemy in reach. You and nearby companions keep the bonus even if you move apart. Against a boss or captain, start charging after the fight begins or the charged damage will be deflected.",
    2: "Your companions keep the bonus if they move away after you play.",
    3: "Play while the enemy is preparing an attack. The charged form also silences ordinary enemies. They can still use basic attacks. Bosses and captains resist the silence.",
    4: "The damage and healing shown are spread over the whole song. You cannot revive a fallen companion. Against a boss or captain, start charging after the fight begins or the charged damage will be deflected.",
    5: "Both fields follow you and can overlap. Companions benefit even if they enter after activation. They lose the benefit as soon as they leave. You can start a fight with a boss using the violet field.",
    6: "Play just after the enemy uses a skill. Once the skill is ready, it is too late to delay it.",
    7: "Even if you cannot push an enemy back, you can still weaken it.",
    8: "Last Laugh keeps ordinary enemies from using special skills. Bosses and captains are immune to this silence. Against a boss or captain, start charging after the fight begins or the charged damage will be deflected.",
  };
  function card(game, slot) {
    // Repertoire labels are working descriptions, not owner-final names.
    const experimental = {
      2: ['Lead Feet', 'Slow / Quickstep',
        'Slow nearby enemies. The Rogue and nearby companions move faster and recover skills sooner.',
        'Can\'t Dance: wider Dizzy and stronger movement/recovery for Rogue and nearby allies'],
      5: ['Sticky Shuffle', 'Mobile music / Rogue and nearby allied protection',
        'The golden field slows enemies. The Rogue and companions inside it resist Slow and Dizzy.',
        'Briar Boogie inflicts Dizzy and damages enemies. The Rogue and companions inside the wider violet field resist Slow and Dizzy and take less damage.'],
      8: ['Bad Bell Day', 'Enemy blast / Rogue and allied Finale',
        'Damage nearby enemies. The Rogue and nearby companions gain critical chance and deal more damage with special skills.',
        'Last Laugh deals more damage, silences ordinary enemies and strengthens the bonuses for the Rogue and nearby companions.'],
      4: ['Sour Note', 'Enemy wither / Rogue and allied Mending',
        'Enemies lose health over time and receive less healing. The Rogue and nearby companions regain health and receive more healing.',
        'Rotten Chorus: stronger wither and healing benefits for Rogue and nearby allies'],
      3: ['Beat Breaker', 'Interrupt / preparation protection',
        'Interrupt foes and protect Rogue\'s and nearby allies\' charged preparations',
        'Shut the Band Up reaches farther, silences ordinary enemies and protects the Rogue and nearby companions longer.'],
      7: ['Wrong Foot', 'Push + Weaken / Firm Footing',
        'Displace and weaken foes; bolster Rogue\'s and nearby allies\' strikes',
        'Panic Party: wider shove/Weaken and stronger Rogue and ally damage'],
      6: ['Stolen Beat', 'Cooldown debt / Borrowed Time',
        'Delay enemy skills that are still recovering. The Rogue and nearby companions recover special skills faster.',
        'Time Out delays enemies longer and helps the Rogue and nearby allies recover their special skills faster.'],
    };
    const row = game.hero.class === 'rogue' && slot !== 1
      ? (game.constructor.rules.roguePerformances[slot] ? experimental[slot] : null)
      : skillCards[game.hero.class]?.[slot - 1];
    return row
      ? { name: row[0], role: row[1], tap: row[2], charge: row[3],
          note: game.hero.class === 'rogue' ? rogueNotes[slot] : row[4] || '' }
      : null;
  }
  // Read-only projection of the same action registry used by native release.
  function rogueCriticalMetric(game, slot, charged, x) {
    const Levels = typeof module !== 'undefined' ? require('./critical-levels.js') : root.PrototypeCriticalLevels;
    if (!Levels) return null;
    const mode = Levels.MODES.includes(game.s.mode) ? game.s.mode : 'normal';
    const tuning = Levels.createTuning(game._criticalPartyNative?.criticalLevels?.());
    const effect = tuning.effectFor('hero/rogue/' + slot + (charged ? '-charged' : '-tap'), 'rogue', mode);
    const spec = ({
      1: [['seconds','Critical boon duration','s'], ['seconds','Critical boon duration','s']],
      2: [['slow','Critical enemy Slow','s'], ['seconds','Critical boon duration','s']],
      3: [['debt','Critical interrupt cooldown','s'], ['silence','Critical enemy Hush','s']],
      4: [['healFraction','Total healing on a critical','% max HP'], ['healFraction','Total healing on a critical','% max HP']],
      5: [['slow','Critical enemy Slow','s'], ['ward','Critical damage reduction','%']],
      6: [['debt','Critical cooldown debt','s'], ['seconds','Critical boon duration','s']],
      7: [['outgoing','Critical outgoing damage bonus','%'], ['weaken','Critical Weaken duration','s']],
      8: [['seconds','Critical boon duration','s'], ['silence','Critical enemy Hush','s']],
    })[slot][charged ? 1 : 0];
    const [field,label,unit] = spec;
    let value = Levels.enhanceExisting({critical:true,effect},x[field],effect.lever,
      field === 'ward' ? {max:0.28} : {});
    if (field === 'slow') value += game.constructor.rules.cooldownBalance.slowDurationBonusSeconds;
    if (unit.startsWith('%')) value *= 100;
    return {key:'criticalEffect',label,value,unit};
  }
  function describe(game, slot, rank = game.hero.skills[slot - 1]) {
    const c = card(game, slot);
    if (game.hero.class === 'rogue' && slot !== 1) {
      if (!c || !Number.isInteger(rank) || rank < 1 || rank > 8) return null;
      const R = game.constructor.rules;
      const show = (charged) => {
        const x = game.roguePerformanceAtRank(slot, charged, rank),
          metrics = [
            { key: 'reach', label: 'Reach', value: x.range, unit: '' },
            { key: 'radius', label: 'Area radius', value: x.radius, unit: '' },
            { key: 'targets', label: 'Maximum hostile targets', value: x.cap, unit: '' },
            { key: 'duration', label: slot === 5 ? 'Field duration' : 'Your / companion boon', value: x.seconds, unit: 's' },
            { key: 'cooldown', label: 'Cooldown',
              value: game.skillCooldown(slot, charged), unit: 's' },
          ];
        if (charged) metrics.push({ key: 'preparation', label: 'Preparation time', value: game.skillPreparationTime(slot), unit: 's' });
        if (slot === 2) metrics.push(
          { key: 'slow', label: charged ? 'Enemy Dizzy' : 'Enemy Slow',
            value: x.slow + R.cooldownBalance.slowDurationBonusSeconds, unit: 's' },
          { key: 'move', label: 'Your / companion movement', value: x.move * 100, unit: '%' },
          { key: 'recovery', label: 'Your / companion cooldown recovery',
            value: x.recovery * 100, unit: '%' },
        );
        if (slot === 5) metrics.push(
          { key: 'slow', label: charged ? 'Dizzy per pulse' : 'Slow per pulse', value: x.slow + R.cooldownBalance.slowDurationBonusSeconds, unit: 's' },
          { key: 'resistance', label: 'Inside Slow and Dizzy resistance', value: x.slowResistance * 100, unit: '%' },
          { key: 'ward', label: 'Inside received damage reduction', value: x.ward * 100, unit: '%' },
          { key: 'pulseDamage', label: 'Damage per field pulse', value: (game.power()+8)*x.pulseDamage, unit: ' HP before defenses' },
          { key: 'stations', label: 'Maximum active fields', value: 2, unit: '' },
        );
        if (slot === 8) metrics.push(
          { key: 'damage', label: 'Enemy damage per hit',
            value: (game.power() + 12) * x.damage * (1 + 0.15 * (rank - 1)), unit: ' HP before defenses' },
          { key: 'criticalChance', label: 'Your / companion critical chance', value: x.criticalChance * 100, unit: 'pp' },
          { key: 'specialDamage', label: 'Your / companion special damage', value: x.specialDamage * 100, unit: '%' },
          { key: 'silence', label: 'Silence against ordinary enemies', value: x.silence || 0, unit: 's' },
        );
        if (slot === 4) metrics.push(
          { key: 'dot', label: 'Total Wither damage', value: x.dotFraction * 100, unit: '% max HP' },
          { key: 'antiHeal', label: 'Enemy healing reduced', value: x.antiHeal * 100, unit: '%' },
          { key: 'heal', label: 'Total healing per recipient', value: x.healFraction * 100, unit: '% max HP' },
          { key: 'incomingHealing', label: 'Other incoming heals increased', value: x.incomingHealing * 100, unit: '%' },
        );
        if (slot === 3) metrics.push(
          { key: 'interruptDebt', label: 'Interrupted enemy cooldown', value: x.debt, unit: 's' },
          { key: 'silence', label: 'Silence against ordinary enemies', value: x.silence || 0, unit: 's' },
          { key: 'protection', label: 'Your / companion cast protection', value: x.seconds, unit: 's' },
        );
        if (slot === 7) metrics.push(
          { key: 'push', label: 'Enemy push', value: x.push, unit: '' },
          { key: 'concussion', label: 'Concussion duration', value: game.heroConcussionSeconds(rank), unit: 's' },
          { key: 'weaken', label: 'Enemy Weaken', value: x.weaken, unit: 's' },
          { key: 'weakenStrength', label: 'Enemy damage reduced', value: game.rogueWeakenStacks(x.weakenFraction) * 10, unit: '%' },
          { key: 'outgoing', label: 'Your / companion outgoing damage', value: x.outgoing * 100, unit: '%' },
        );
        if (slot === 6) metrics.push(
          { key: 'debt', label: 'Enemy cooldown debt', value: x.debt, unit: 's' },
          { key: 'specialRecovery', label: 'Your / companion special recovery',
            value: x.specialRecovery * 100, unit: '%' },
        );
        const crit = rogueCriticalMetric(game,slot,charged,x);
        if (crit) metrics.push(crit);
        return { title: charged ? 'Charged' : 'Tap',
          effect: charged ? c.charge : c.tap, metrics };
      };
      return { ...c, rank, auto: null, tap: show(false), charge: show(true) };
    }
    if (!c || !Number.isInteger(rank) || rank < 1 || rank > 8) return null;
    const R = game.constructor.rules,
      cls = game.hero.class,
      power = game.power(),
      scale = 1 + 0.15 * (rank - 1),
      steps = game.tacticMilestones(rank),
      tactics = R.heroTactics[cls],
      advanced = R.advancedCharges[slot]?.[cls];
    if (cls === 'rogue' && slot !== 1) return null;
    const tap = { title: 'Tap', effect: c.tap, metrics: [] },
      charge = { title: 'Charged', effect: c.charge, metrics: [] };
    function add(form, key, label, value, unit = '') {
      // Slow's shared application owner adds this duration to every landed effect.
      if (key === 'slow') value += R.cooldownBalance.slowDurationBonusSeconds;
      form.metrics.push({ key, label, value, unit });
    }
    const damage = (f, coefficient, label = 'Base damage', key = 'damage') =>
      add(f, key, label, power * coefficient * scale);
    const radius = (f, cfg) =>
      add(f, 'radius', 'Radius', cfg.radius + (cfg.radiusStep || 0) * steps);
    function weaken(f, form) {
      const spec = game.paladinWeakenSpec(rank, form);
      add(f, 'weakenStacks', 'Weaken stacks', spec.stacks);
      add(f, 'weaken', 'Enemy damage reduced', spec.stacks * 10, '%');
      add(f, 'weakenDuration', 'Weaken duration', spec.duration, 's');
    }
    function fracture(f, cfg, ultimate = false) {
      add(
        f,
        'fracture',
        'Enemy damage taken',
        (ultimate
          ? cfg.fracture + cfg.fractureStep * steps
          : cfg.fraction + cfg.fractionStep * steps) * 100,
        '% bonus',
      );
      add(
        f,
        'fractureDuration',
        'Vulnerability duration',
        ultimate ? cfg.fractureDuration + cfg.fractureDurationStep * steps : cfg.duration + cfg.durationStep * steps,
        's',
      );
    }
    for (const [f, charged] of [
      [tap, false],
      [charge, true],
    ])
      add(f, 'cooldown', 'Cooldown', game.skillCooldown(slot, charged), 's');
    add(charge, 'preparation', 'Preparation time', game.skillPreparationTime(slot), 's');
    let auto = null;
    if (slot === 1 && cls === 'rogue') {
      const cfg = R.rogueHeroFoundation.basic,
        base = (power + 12) * scale * cfg.primaryMultiplier,
        tapCfg = game.rogueSkill1Config(false, rank),
        chargeCfg = game.rogueSkill1Config(true, rank);
      auto = {
        title: 'Automatic basics',
        effect: 'Each bell strike can hit your target and two nearby enemies. The third reaches farther and can hit five in all. A critical hit briefly boosts basic attacks for the Rogue and nearby companions. Charm normally has a 12% chance on eligible primary contact before damage, even on a would-be killing blow.',
        metrics: [],
      };
      add(auto, 'basicInterval', 'Basic attack interval', game.basicSkillCooldown(), 's');
      add(auto, 'comboDamage', 'Primary combo damage',
        R.basicAttackCombo.multipliers.map((v) => base * v));
      add(auto, 'splashDamage', 'Secondary combo damage',
        R.basicAttackCombo.multipliers.map((v) => base * v * cfg.splashMultiplier));
      add(auto, 'reach', 'Reach / normal pulse radius', cfg.range);
      add(auto, 'finisherRadius', 'Third-hit pulse radius', cfg.finisherSplashRadius);
      add(auto, 'criticalCadence', 'Critical-only self / ally basic-damage bonus',
        game.rogueCadenceAtRank(rank).basicDamage * 100, '%');
      add(auto, 'criticalCadenceDuration', 'Critical-only boon duration',
        game.rogueCadenceAtRank(rank).seconds, 's');
      for (const [form, x] of [[tap, tapCfg], [charge, chargeCfg]]) {
        add(form, 'damage', 'Damage per enemy', (power + 12) * scale * x.damage);
        add(form, 'reach', 'Reach', x.range);
        add(form, 'radius', 'Area radius', x.radius);
        add(form, 'targets', 'Maximum enemy hits', x.cap);
        add(form, 'allyBuff', 'Your / companion basic-hit bonus', x.allyDamage * 100, '%');
        add(form, 'allyDuration', 'Your / companion boon duration', x.seconds, 's');
        const crit = rogueCriticalMetric(game,1,form===charge,x);
        if (crit) form.metrics.push(crit);
      }
    } else if (slot === 1) {
      const base = (power + 12) * scale,
        first = R.chargedSkills.first;
      auto = {
        title: 'Automatic basics',
        effect:
          'Attacks independently while moving or standing. Three same-target hits build a finishing splash; Skill 1 Tap and Charged do not reset the combo.',
        metrics: [],
      };
      add(auto, 'basicInterval', 'Basic attack interval', game.basicSkillCooldown(), 's');
      add(
        auto,
        'comboDamage',
        'Combo damage',
        R.basicAttackCombo.multipliers.map((v) => base * v),
      );
      add(
        auto,
        'splashDamage',
        'Third-hit splash',
        base * R.basicAttackCombo.finisher.secondaryMultiplier,
      );
      add(auto, 'reach', 'Reach', game.heroBasicRange());
      if (cls === 'mage' || cls === 'paladin')
        add(auto, 'finisherReach', 'Third-hit splash reach', game.basicFinisherRange(cls, rank));
      if (cls === 'paladin')
        add(auto, 'finisherAngle', 'Third-hit cleave angle', game.basicFinisherHalfAngle(cls, rank) * 360 / Math.PI, '°');
      if (cls === 'ranger') {
        add(tap, 'damage', 'Damage per arrow', base);
        add(tap, 'arrows', 'Arrows', 3);
      } else add(tap, 'damage', 'Base damage', base * R.chargedSkills.basicDamageMultiplier);
      add(tap, 'reach', 'Reach', game.heroSkillRange(1, false));
      if (cls === 'paladin') {
        const c = first.paladin;
        add(tap, 'concussion', 'Concussion duration', game.heroConcussionSeconds(rank), 's');
        add(charge, 'damage', 'Damage per pulse', base * c.damagePerPulse);
        add(charge, 'pulses', 'Pulses', c.pulses);
        add(charge, 'reach', 'Reach', c.reach + c.reachStep * steps);
        add(charge, 'width', 'Width', 2 * (c.halfWidth + c.halfWidthStep * steps));
        add(charge, 'targets', 'Max targets', c.maxTargets);
      } else if (cls === 'mage') {
        const c = first.mage;
        add(charge, 'damage', 'Damage per enemy', base * c.damage);
        add(charge, 'reach', 'Reach', c.reach + c.reachStep * steps);
        add(charge, 'width', 'Width', 2 * (c.halfWidth + c.halfWidthStep * steps));
      } else {
        const c = first.ranger;
        add(charge, 'damage', 'Base damage', base * c.damage);
        add(charge, 'reach', 'Initial target range', c.launchRange);
        add(charge, 'flight', 'Maximum flight path', c.pathBudget + c.pathStep * steps);
        add(charge, 'flightLife', 'Flight lifetime', c.lifetime, 's');
        add(charge, 'retreatLock', 'Retreat lockout', c.retreatLock + c.retreatStep * (rank - 1), 's');
      }
    } else if (slot === 2) {
      damage(
        tap,
        cls === 'ranger' ? 1.2 : 2.2,
        cls === 'ranger' ? 'Damage per arrow' : 'Base damage',
      );
      damage(charge, cls === 'ranger' ? 2.4 : 2.2);
      if (cls === 'paladin') {
        weaken(tap, 'tap');
        weaken(charge, 'charged');
      } else if (cls === 'mage') {
        add(tap, 'slow', 'Slow duration', tactics.frostBolt.slow + steps * tactics.frostBolt.slowStep, 's');
        add(charge, 'slow', 'Slow duration', R.chargedSkills.second.mage.slow + steps * R.chargedSkills.second.mage.slowStep, 's');
      } else {
        add(tap, 'arrows', 'Arrows', 2);
        add(tap, 'slow', 'Slow duration', tactics.pin.slow + steps * tactics.pin.slowStep, 's');
        add(
          charge,
          'slow',
          'Slow duration',
          tactics.volley.slow + steps * tactics.volley.slowStep,
          's',
        );
      }
      const cfg = R.chargedSkills.second[cls];
      if (cfg.range) add(charge, 'reach', 'Reach', cfg.range + steps * 5);
      if (cfg.radius) add(charge, 'radius', 'Radius', cfg.radius + steps * (cfg.radiusStep || 5));
      if (cfg.halfWidth) add(charge, 'width', 'Width', (cfg.halfWidth + steps * 2) * 2);
    } else if (slot === 3) {
      if (cls === 'paladin') {
        add(
          tap,
          'protection',
          'Incoming damage reduced',
          (tactics.shield.reduction + steps * tactics.shield.reductionStep) * 100,
          '%',
        );
        add(tap, 'duration', 'Duration', tactics.shield.duration, 's');
        add(
          tap,
          'slowResistance',
          'New Slow and Dizzy duration and Dizzy delay reduction',
          (tactics.shield.slowResistance + steps * tactics.shield.slowResistanceStep) * 100,
          '%',
        );
        damage(charge, tactics.bash.damage);
        damage(
          charge,
          tactics.bash.damage * tactics.bash.eliteDamage,
          'Damage vs elites',
          'eliteDamage',
        );
        add(charge, 'reach', 'Reach', tactics.bash.reach + steps * tactics.bash.reachStep);
        add(charge, 'push', 'Push distance', tactics.bash.push + steps * tactics.bash.pushStep);
        add(charge, 'concussion', 'Concussion duration', game.heroConcussionSeconds(rank), 's');
      } else if (cls === 'mage') {
        add(tap, 'reach', 'Reach', tactics.interrupt.range + steps * tactics.interrupt.rangeStep);
        add(tap, 'suppression', 'Boss or captain skill suppression', tactics.interrupt.suppression + steps * tactics.interrupt.recoveryStep, 's');
        add(tap, 'interruptDebt', 'Other interrupt recovery', tactics.interrupt.enemyRecovery + steps * tactics.interrupt.recoveryStep, 's');
        radius(charge, tactics.silence);
        add(
          charge,
          'duration',
          'Silence duration',
          tactics.silence.duration + steps * tactics.silence.durationStep,
          's',
        );
        add(charge, 'casterSilence', 'Party silence', tactics.silence.casterDuration, 's');
      } else {
        for (const f of [tap, charge])
          add(
            f,
            'healing',
            f === tap ? 'Self-healing' : 'Healing per ally',
            (45 + power * 0.5) * scale,
            ' HP',
          );
      }
    } else if (slot === 4) {
      if (cls === 'ranger') {
        add(tap, 'movement', 'Movement speed', 25, '% bonus');
        add(tap, 'duration', 'Duration', Math.min(6, 4 + 0.25 * (rank - 1)), 's');
        const cfg = tactics.rally;
        add(
          charge,
          'movement',
          'Companion movement',
          (cfg.movementBonus + cfg.movementStep * steps) * 100,
          '% bonus',
        );
        add(
          charge,
          'attackSpeed',
          'Companion basic attack speed',
          (cfg.attackSpeedBonus + cfg.attackSpeedStep * steps) * 100,
          '% bonus',
        );
        add(charge, 'duration', 'Duration', cfg.duration + cfg.durationStep * steps, 's');
        radius(charge, cfg);
      } else {
        const a = cls === 'paladin' ? tactics.judgment : tactics.fracture,
          b = cls === 'paladin' ? tactics.grandJudgment : tactics.rupture;
        damage(tap, a.damage);
        damage(charge, b.primaryDamage, 'Primary damage');
        damage(charge, b.splashDamage, 'Other targets', 'splashDamage');
        radius(charge, b);
        if (cls === 'paladin') {
          add(tap, 'taunt', 'Taunt duration', a.taunt + steps * a.tauntStep, 's');
          add(charge, 'taunt', 'Taunt duration', b.taunt + steps * b.tauntStep, 's');
          add(tap, 'bossTaunt', 'Boss taunt duration', a.bossTaunt, 's');
          add(charge, 'bossTaunt', 'Boss taunt duration', b.bossTaunt, 's');
        } else {
          fracture(tap, a);
          fracture(charge, b);
        }
      }
    } else if (slot === 5 || (slot === 7 && cls === 'paladin')) {
      damage(tap, slot === 7 ? 6 : 2.3);
      damage(charge, advanced.damage);
      add(
        tap,
        'targets',
        'Max targets',
        slot === 5 ? R.heroAreaTargetCaps[5].normal : R.heroAreaTargetCaps[7].paladinNormal,
      );
      add(
        charge,
        'targets',
        'Max targets',
        slot === 5 ? R.heroAreaTargetCaps[5].charged : R.heroAreaTargetCaps[7].paladinCharged,
      );
      if (cls === 'mage') radius(tap, advanced);
      else add(tap, 'radius', 'Radius', slot === 5 ? 350 : 500);
      radius(charge, advanced);
      if (cls === 'paladin' && slot === 5) weaken(charge, 'wave');
      if (cls === 'paladin' && slot === 7) {
        add(charge, 'push', 'Push distance', advanced.push + advanced.pushStep * game.heroControlSteps(rank));
        add(charge, 'concussion', 'Concussion duration', game.heroConcussionSeconds(rank), 's');
      }
      if (cls === 'mage') {
        add(tap, 'range', 'Range', tactics.implosion.range);
        add(tap, 'concussion', 'Concussion duration', game.heroConcussionSeconds(rank), 's');
        add(charge, 'push', 'Push distance', advanced.push + advanced.pushStep * game.heroControlSteps(rank));
        add(charge, 'concussion', 'Concussion duration', game.heroConcussionSeconds(rank), 's');
      }
      if (cls === 'ranger')
        add(charge, 'slow', 'Slow duration', advanced.slow + advanced.slowStep * steps, 's');
    } else if (slot === 6) {
      add(tap, 'damage', 'Base damage', (cls === 'mage'
        ? power * tactics.earthSurge.damage + tactics.earthSurge.flatDamage
        : power * 1.8 + 20) * scale);
      damage(
        charge,
        advanced.damage / (cls === 'ranger' ? advanced.arrows : 1),
        cls === 'ranger' ? 'Damage per arrow' : 'Base damage',
      );
      if (cls === 'paladin') {
        radius(charge, advanced);
        add(charge, 'push', 'Push distance', advanced.push + advanced.pushStep * game.heroControlSteps(rank));
        add(charge, 'concussion', 'Concussion duration', game.heroConcussionSeconds(rank), 's');
      }
      if (cls === 'mage') {
        const surge = tactics.earthSurge;
        add(tap, 'reach', 'Dash reach', game.heroSkillRange(6, false));
        add(tap, 'angle', 'Impact cone angle', surge.halfAngle * 360 / Math.PI, '°');
        add(tap, 'weakenStacks', 'Weaken stacks', 1);
        add(tap, 'weaken', 'Enemy damage reduced', 10, '%');
        add(tap, 'weakenDuration', 'Weaken duration', surge.weaken + steps * surge.weakenStep, 's');
        add(tap, 'movement', 'Movement speed', 25, '% bonus');
        add(tap, 'duration', 'Haste duration', surge.haste + steps * surge.hasteStep, 's');
        add(tap, 'radius', 'Impact cone reach', surge.radius);
        const form = game.arcaneCompressionAtRank(rank);
        add(charge, 'range', 'Range', advanced.range);
        add(charge, 'dot', 'Total Wither damage', form.dotFraction * 100, '% max HP');
        add(charge, 'duration', 'Wither duration', form.seconds, 's');
        add(charge, 'antiHeal', 'Enemy healing reduced', form.antiHeal * 100, '%');
      }
      if (cls === 'ranger') {
        add(tap, 'push', 'Push distance', 110 + game.heroControlSteps(rank) * 10);
        add(tap, 'concussion', 'Concussion duration', game.heroConcussionSeconds(rank), 's');
        add(charge, 'arrows', 'Arrows', advanced.arrows);
        add(charge, 'push', 'Final arrow push', advanced.push + advanced.pushStep * game.heroControlSteps(rank));
        add(charge, 'concussion', 'Concussion duration', game.heroConcussionSeconds(rank), 's');
      }
    } else if (slot === 7) {
      if (cls === 'mage')
        for (const [f, cfg] of [
          [tap, R.classUltimates.mage.chain],
          [charge, R.classUltimates.mage.chargedChain],
        ]) {
          add(
            f,
            'damage',
            'Damage: first / second / later',
            [cfg.primaryDamage, cfg.secondaryDamage, cfg.tertiaryDamage || cfg.extraDamage].map(
              (v) => power * v * scale,
            ),
          );
          add(f, 'targets', 'Max targets', cfg.targets);
          add(f, 'reach', 'Initial target range', game.heroSkillRange(7, f === charge));
          add(f, 'radius', 'Jump range', cfg.radius + cfg.radiusStep * steps);
        }
      else {
        damage(tap, 10);
        damage(charge, advanced.damage);
        add(charge, 'slow', 'Slow duration', advanced.slow + advanced.slowStep * steps, 's');
      }
    } else if (slot === 8) {
      for (const [f, cfg] of [
        [tap, R.classUltimates[cls].normal],
        [charge, R.classUltimates[cls].charged],
      ]) {
        if (cls === 'mage' && f === tap) {
          const water = game.waterballSpec(rank);
          add(f, 'protection', 'Incoming damage reduced', water.reduction * 100, '%');
          add(f, 'duration', 'Duration', water.duration, 's');
          add(f, 'dizzy', 'Dizzy duration per hit', water.dizzy + R.cooldownBalance.slowDurationBonusSeconds, 's');
          continue;
        }
        radius(f, cfg);
        add(f, 'targets', 'Max targets', cfg.maxTargets || cfg.targets);
        if (cls === 'ranger') {
          damage(f, cfg.damagePerArrow, 'Damage per arrow');
          add(f, 'arrows', 'Arrows per target', cfg.arrowsPerTarget || 1);
          add(f, 'isolated', 'Arrows if one foe', cfg.isolatedArrows);
        } else if (cls === 'paladin') {
          damage(f, cfg.damage);
          add(f, 'healing', 'Self-heal', game.hero.maxHp * (cfg.heal + cfg.healStep * steps), ' HP');
          add(f, 'ward', 'Party damage reduced', (cfg.wardReduction + cfg.wardReductionStep * steps) * 100, '%');
          add(f, 'wardDuration', 'Ward duration', cfg.wardDuration + cfg.wardStep * steps, 's');
          add(f, 'allyHeal', 'Companion healing (% max HP)', (cfg.allyHeal + cfg.allyHealStep * steps) * 100, '%');
          add(f, 'statusResistance', 'New ordinary status resistance', (cfg.statusResistance + cfg.statusResistanceStep * steps) * 100, '%');
          if (cfg.cleanse) add(f, 'cleanse', 'Remaining Slow, Dizzy and Concussion reduced', (cfg.statusResistance + cfg.statusResistanceStep * steps) * 100, '%');
        } else {
          damage(f, cfg.primaryDamage, 'Primary damage');
          damage(f, cfg.splashDamage, 'Other targets', 'splashDamage');
          if (cfg.fracture) fracture(f, cfg, true);
        }
      }
    }
    return { ...c, rank, auto, tap, charge };
  }
  function number(value) {
    return String(Math.round((value + Number.EPSILON) * 100) / 100);
  }
  function value(metric) {
    return (
      (Array.isArray(metric.value) ? metric.value.map(number).join(' / ') : number(metric.value)) +
      metric.unit
    );
  }
  function changes(game, slot, rank = game.hero.skills[slot - 1]) {
    if (rank < 1 || rank >= 8) return [];
    const before = describe(game, slot, rank),
      after = describe(game, slot, rank + 1);
    return (slot === 1 ? ['auto', 'tap', 'charge'] : ['tap', 'charge']).map((form) => ({
      title: before[form].title,
      rows: after[form].metrics.flatMap((m) => {
        const old = before[form].metrics.find((p) => p.key === m.key);
        return JSON.stringify(old.value) === JSON.stringify(m.value)
          ? []
          : [{ label: m.label, value: value(old) + ' → ' + value(m) }];
      }),
    }));
  }
  const api = { card, describe, changes, value };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeSkillReference = api;
})(typeof window !== 'undefined' ? window : globalThis);
