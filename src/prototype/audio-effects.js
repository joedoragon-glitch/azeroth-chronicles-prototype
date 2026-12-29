/* Audio owner: effects. Keep campaign rules outside this module. */
(function (root) {
  'use strict';
  const R = typeof module !== 'undefined' ? require('./rules.js') : root.PrototypeRules;
  // One mono voice per gesture, including its short room reflections. Cache
  // by timbre only. Pitch, size and warning duck are applied at playback.
  function renderGesture(ctx, name) {
    const rate = 24000,
      samples = new Float32Array(rate * 0.72);
    let seed = 317,
      end = 0;
    function layer(start, duration, hz, to, gain, air = 0, rise = 0.002) {
      const first = Math.round(rate * start),
        length = Math.round(rate * duration);
      let phase = 0,
        low = 0,
        slow = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length,
          f = to + (hz - to) * (1 - t) ** 3;
        phase += (2 * Math.PI * f) / rate;
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        low += Math.min(0.97, (5 * f) / rate) * (seed / 2147483648 - 1 - low);
        slow += 0.09 * (low - slow);
        const signal = air ? (low - slow) * air : Math.sin(phase) + 0.17 * Math.sin(2.013 * phase);
        samples[first + i] += gain * signal * Math.min(1, i / (rate * rise)) * (1 - t) ** 2;
      }
      end = Math.max(end, first + length);
    }
    switch (name) {
      case 'bone':
        // Dry joint, then a lighter pair of loose fragments.
        for (const t of [0, 0.034, 0.109]) {
          layer(t, 0.058, 3700, 1150, 0.087, 1.6);
          layer(t, 0.083, 900 - t * 2600, 660 - t * 1800, 0.036);
          layer(t, 0.105, 432 - t * 900, 254, 0.023);
        }
        break;
      case 'drain':
        layer(0, 0.6, 580, 107, 0.043, 0, 0.042);
        layer(0.028, 0.54, 877, 160, 0.023, 0, 0.065);
        layer(0.02, 0.5, 2700, 720, 0.084, 1.7, 0.09);
        layer(0.26, 0.28, 160, 72, 0.039);
        break;
      case 'hoarfrost':
        layer(0, 0.57, 1100, 6200, 0.117, 1.6, 0.075);
        for (let j = 0; j < 7; j++) {
          const t = j * 0.059,
            f = [1490, 2230, 1780, 2940, 2420, 3190, 3580][j];
          layer(t, 0.24, f * 1.04, f, 0.019);
          layer(t, 0.067, 5300, 1370, 0.065, 1.5);
        }
        break;
      case 'call':
        for (const hz of [174, 261, 348]) layer(0, 0.56, hz * 0.65, hz, 0.026, 0, 0.064);
        layer(0.12, 0.46, 2250, 600, 0.058, 1.5, 0.05);
        break;
      case 'command':
        for (const t of [0, 0.117]) {
          layer(t, 0.25, 245, 95, 0.068);
          layer(t, 0.099, 3800, 820, 0.085, 1.6);
          layer(t, 0.24, 738, 709, 0.013);
        }
        break;
      case 'shove':
        layer(0, 0.139, 700, 3600, 0.069, 2, 0.042);
        layer(0.063, 0.2, 209, 75, 0.064);
        layer(0.068, 0.11, 2700, 740, 0.084, 1.5);
        break;
      case 'bog':
        layer(0, 0.38, 2300, 340, 0.085, 1.7, 0.018);
        for (const t of [0, 0.066, 0.16, 0.264]) {
          layer(t, 0.109, 95 + t * 160, 343 + t * 620, 0.043, 0, 0.01);
          layer(t, 0.07, 2800, 670, 0.052, 1.4);
        }
        break;
      case 'snap':
        // Wet compression, paired tooth clicks and a short hollow thump.
        layer(0, 0.125, 1650, 440, 0.074, 1.6);
        layer(0.004, 0.156, 264, 83, 0.075);
        for (const t of [0.008, 0.029]) {
          layer(t, 0.052, 4240, 1630, 0.093, 1.8);
          layer(t, 0.06, 810, 390, 0.032);
        }
        layer(0.049, 0.13, 470, 1340, 0.055, 1.4);
        break;
      case 'maul':
        layer(0, 0.265, 193, 58, 0.097);
        layer(0.007, 0.18, 338, 131, 0.044);
        layer(0, 0.12, 3250, 540, 0.092, 1.8);
        layer(0.043, 0.15, 520, 242, 0.026);
        layer(0.072, 0.13, 970, 310, 0.047, 1.9);
        break;
      case 'chop':
        layer(0, 0.18, 4200, 740, 0.11, 1.6);
        layer(0.004, 0.22, 238, 78, 0.075);
        for (const hz of [627, 1033, 1708]) layer(0.012, 0.34, hz * 1.06, hz, 0.016);
        break;
      case 'chain':
        layer(0, 0.44, 3100, 410, 0.085, 1.7, 0.036);
        layer(0.018, 0.28, 162, 72, 0.068);
        for (const t of [0, 0.042, 0.106, 0.193]) {
          layer(t, 0.12, 4200, 1080, 0.061, 1.6);
          layer(t, 0.174, 1240 - t * 620, 1180 - t * 620, 0.017);
          layer(t, 0.115, 2300, 2190, 0.011);
        }
        break;
      case 'coins':
        for (let j = 0; j < 5; j++) {
          const hz = [1870, 2480, 1690, 2900, 2110][j],
            t = j * j * 0.012;
          layer(t, 0.21, hz * 1.015, hz, 0.019);
          layer(t, 0.055, 5350, 2260, 0.044, 1.6);
        }
        break;
      case 'stone':
        layer(0, 0.38, 164, 64, 0.075);
        layer(0.007, 0.21, 265, 132, 0.031);
        layer(0, 0.22, 3900, 550, 0.097, 2);
        for (let j = 0; j < 6; j++) {
          const t = 0.038 + j * j * 0.012;
          layer(t, 0.092, 2700 - j * 210, 800, 0.044 - j * 0.004, 2);
          layer(t, 0.105, 360 + j * 49, 190 + j * 42, 0.019 - j * 0.002);
        }
        break;
      case 'claw':
        for (const t of [0, 0.044, 0.093]) {
          layer(t, 0.143, 5100, 810, 0.067, 1.7, 0.012);
          layer(t, 0.126, 460, 140, 0.019);
        }
        layer(0.02, 0.24, 155, 78, 0.037);
        break;
      case 'wood':
        layer(0, 0.14, 320, 166, 0.057);
        layer(0.004, 0.13, 640, 470, 0.026);
        layer(0, 0.097, 3450, 550, 0.087, 2);
        break;
      case 'bow':
        layer(0, 0.08, 4300, 1200, 0.072, 2);
        for (const ratio of [1, 2.04, 3.09])
          layer(0.005, 0.235, 430 * ratio, 298 * ratio, 0.037 / ratio);
        layer(0.018, 0.154, 2600, 810, 0.04, 1.7, 0.025);
        break;
      case 'steel':
        layer(0, 0.185, 4300, 830, 0.093, 1.6);
        layer(0.006, 0.17, 210, 89, 0.038);
        for (const hz of [865, 1431, 2276]) layer(0.009, 0.43, hz * 1.03, hz, 0.014);
        break;
      case 'ice':
        for (let j = 0; j < 5; j++) {
          const hz = [1180, 1760, 2330, 1570, 3520][j];
          layer(j * 0.035, 0.33, hz * 1.07, hz, 0.019);
          layer(j * 0.035, 0.069, 4500, 1800, 0.056, 1.7);
        }
        break;
      case 'water':
        layer(0, 0.41, 880, 3400, 0.078, 2, 0.045);
        for (let j = 0; j < 6; j++)
          layer(0.023 + j * 0.041, 0.086, 310 + j * 61, 520 + j * 99, 0.013);
        break;
      case 'ember':
        layer(0, 0.42, 960, 410, 0.11, 3, 0.05);
        layer(0.012, 0.33, 184, 74, 0.042);
        for (const t of [0.049, 0.118, 0.147, 0.29]) layer(t, 0.047, 5400, 1180, 0.057, 2);
        break;
      case 'vortex':
        for (let j = 0; j < 3; j++) {
          layer(0.1 * j, 0.395, 850 + 430 * j, 310, 0.09, 3, 0.076);
          layer(0.07 * j, 0.44, 380 + j * 4, 152 + j * 4, 0.021, 0, 0.06);
        }
        break;
      case 'ward':
        for (const hz of [392, 588, 785])
          layer((hz - 392) / 3600, 0.53, hz * 0.98, hz, 0.021, 0, 0.027);
        layer(0.01, 0.31, 2700, 980, 0.043, 2, 0.06);
        break;
      case 'roots':
        for (const t of [0, 0.034, 0.14, 0.19]) {
          layer(t, 0.074, 2550, 430, 0.073, 2);
          layer(t, 0.113, 218 + t * 560, 125, 0.029);
        }
        break;
      case 'flight':
        layer(0, 0.172, 850, 4300, 0.054, 2, 0.048);
        layer(0, 0.133, 390, 680, 0.02, 0, 0.024);
        break;
      default:
        layer(0, 0.38, 1450, 440, 0.066, 2, 0.023);
        for (const hz of [331, 335, 497]) layer(0.018, 0.51, hz * 1.42, hz, 0.019, 0, 0.042);
    }
    const buffer = ctx.createBuffer(1, end + 907, rate),
      out = buffer.getChannelData(0);
    for (let i = 0; i < out.length; i++)
      out[i] = samples[i] + 0.17 * (samples[i - 389] || 0) - 0.094 * (samples[i - 907] || 0);
    return buffer;
  }
  const timbres = {
    wet: 'water',
    ash: 'ember',
    bone: 'bone',
    arrow: 'bow',
    root: 'roots',
    dust: 'wood',
    holy: 'ward',
    spectral: 'spirit',
    arcane: 'spirit',
    wood: 'wood',
    steel: 'steel',
    stone: 'stone',
    claw: 'claw',
  };
  function install(Audio, catalog) {
    const { eventNotes, contextualEffectTypes } = catalog;
    class Owner {
      encounterGesture(name, level = 1, pitch = 1) {
        const ctx = this.ctx;
        if (
          !ctx.createBuffer ||
          !ctx.createBufferSource ||
          !ctx.createGain ||
          !this.buses?.effects ||
          !this.voices
        )
          return false;
        const priority = this.sourcePriority || 1,
          now = ctx.currentTime;
        if (
          !this.allowSfx('gesture:' + name, now, 0.032) ||
          !this.reserveVoice(priority)
        )
          return true;
        const cache = (this.encounterBuffers ??= new Map());
        if (!cache.has(name)) cache.set(name, renderGesture(ctx, name));
        const osc = ctx.createBufferSource(),
          gain = ctx.createGain();
        osc.buffer = cache.get(name);
        if (osc.playbackRate) osc.playbackRate.value = pitch;
        gain.gain.value = level * (this.eventLevel ?? 1) * (now - this.lastWarning < 0.4 ? 0.43 : 1);
        osc.connect(gain);
        gain.connect(this.buses.effects);
        const voice = { osc, gain, bus: 'effects', score: null, priority };
        this.trackVoice(voice, now, now + osc.buffer.duration / pitch);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
          this.voices.delete(voice);
        };
        osc.start(now);
        return true;
      }
      soundKind(input) {
        const e = typeof input === 'string' ? { type: input } : input || {},
          type = e.type;
        if (e.presentationHandled) return null;
        if (type === 'masonKnock') return 'masonKnock';
        if (type === 'enemyVfx') {
          const d = this.enemySoundDecision(e);
          return d?.mode === 'shared' ? d.key : null;
        }
        if (type === 'melee') {
          if (e.special === 'power-strike') return 'powerStrike';
          if (e.special === 'holy-cleave') return null;
          if (e.actor === 'hero' && e.class === 'paladin') return 'heroSteelImpact';
          if (e.actor === 'companion' && e.role === 'soldier') return 'soldierSteelImpact';
          if (e.actor === 'enemy') {
            const kit = R.enemyMeleeEquipment(e),
              weapon = String(e.weapon || kit.weapon).toLowerCase(),
              material =
                e.material ||
                (/steel|sword|blade|saber|dagger|axe|lance/.test(weapon)
                  ? 'steel'
                  : /stone/.test(weapon)
                    ? 'stone'
                    : /club|wood/.test(weapon)
                      ? 'wood'
                      : kit.material);
            if (material === 'steel') return 'enemyWeaponImpact';
            if (material === 'wood' || material === 'stone') return 'enemyHeavyImpact';
            if (['spectral', 'ash', 'wet', 'bone'].includes(material)) return 'enemyElementImpact';
            return 'creatureImpact';
          }
          return 'meleeImpact';
        }
        if (type === 'swing') {
          if (e.companionSkill === 'power-strike') return null;
          if (e.actor === 'enemy')
            return e.material === 'steel' ? 'enemySteelSwing' : 'enemyBodySwing';
          return e.class === 'paladin' || e.actor === 'hero' ? 'swordSwing' : null;
        }
        if (type === 'projectileLaunch') {
          if (e.style === 'cargo') return 'rollingCargoLaunch';
          if (e.beam) return 'arcaneBeamLaunch';
          if (e.special === 'triple-shot') return 'tripleShot';
          if (e.rapid && e.style === 'arrow') return 'rapidBow';
          if (e.style === 'arrow') return e.actor === 'hero' ? 'heroBow' : 'bow';
          if (['axe', 'stone'].includes(e.style)) return 'heavyProjectileLaunch';
          if (e.style === 'spit') return 'organicProjectileLaunch';
          return ['magic', 'holy', 'spectral', 'cinder'].includes(e.style)
            ? 'magicLaunch'
            : 'projectileLaunch';
        }
        if (type === 'cargoTravel') return 'rollingCargoTravel';
        if (type === 'cargoMiss') return 'rollingCargoMiss';
        if (type === 'cargoWindup') return 'rollingCargoWindup';
        if (type === 'projectileImpact') {
          if (e.style === 'cargo') return 'rollingCargoImpact';
          // Ranged pet projectiles use the gameplay-only "pet" travel style;
          // their existing magic launch must have its matching contact foley.
          if (e.style === 'pet') return 'magicImpact';
          if (e.style === 'beam') return 'arcaneBeamImpact';
          if (e.style === 'arrow') return 'arrowImpact';
          if (['axe', 'stone'].includes(e.style)) return 'heavyProjectileImpact';
          if (e.style === 'spit') return 'organicProjectileImpact';
          return ['magic', 'holy', 'spectral', 'cinder'].includes(e.style)
            ? 'magicImpact'
            : 'projectileImpact';
        }
        if (type === 'spell') {
          // One base action per real heritage cast. The shared timbre layer follows species.
          if (e.kind === 'charmHeritage')
            return ['wraith', 'stalker'].includes(e.species)
              ? 'magicCast'
              : ['skeleton', 'ogre', 'orc', 'crownguard'].includes(e.species)
                ? 'powerStrike'
                : 'creatureImpact';
          if (e.special === 'piercing-volley') return null;
          if (e.kind === 'soldierGuard') return 'guardCast';
          return e.class === 'paladin'
            ? 'holyCast'
            : e.class === 'ranger'
              ? 'rangerCast'
              : 'magicCast';
        }
        if (type === 'chargedArea' && e.companion && e.effect === 'holy-cleave')
          return 'companionHolyCleave';
        if (type === 'chargedArea' && e.companion && e.effect === 'piercing-volley')
          return 'piercingVolley';
        if (type === 'basicComboFinisher')
          return e.class === 'paladin'
            ? 'paladinComboFinisher'
            : e.class === 'ranger'
              ? 'rangerComboFinisher'
              : 'mageComboFinisher';
        if (
          [
            'companionSkill',
            'charmHeritage',
            'petSkill',
            'companionChargeStart',
            'hit',
            'rogueRegroup',
            'rogueMove',
            'rogueSupport',
            'actionFailed',
            'attackPlacementFailed',
            'archiveKnowledge',
            'concussion',
          ].includes(type)
        )
          return null;
        if (type === 'charged' || type === 'chargedArea')
          return e.class === 'paladin'
            ? 'holyBurst'
            : e.class === 'ranger'
              ? 'rangerBurst'
              : 'magicBurst';
        if (type === 'hurt') return 'bodyHit';
        return type;
      }
      supportsType(type) {
        return (
          type === 'enemyVfx' || type === 'companionDeath' ||
          ['heroSkillCast', 'heroProjectileFlight', 'heroCharge', 'heroDisplace'].includes(type) ||
          ['cargoTravel', 'cargoMiss', 'cargoWindup', 'impactDamage', 'concussion'].includes(
            type,
          ) ||
          contextualEffectTypes.has(type) ||
          Object.prototype.hasOwnProperty.call(eventNotes, type)
        );
      }
      allowSfx(key, now, gap) {
        // A background contact in the preceding frame must not consume the
        // cooldown of an incoming hit or the selected opponent's response.
        if (this.eventAttention >= 3) key += ':foreground';
        const last = this.lastSfx[key] ?? -Infinity;
        if (now - last < gap) return false;
        this.lastSfx[key] = now;
        return true;
      }
      steelImpact(now, hero = false, weight = 1) {
        const boost = Math.max(0.75, Math.min(1.65, weight));
        if (hero) {
          this.noiseBurst(now, 0.045, 0.065 * boost, 'highpass', 1600, 0.7);
          for (const [pitch, level] of [
            [89.65, 0.052],
            [96.7, 0.035],
            [103.43, 0.023],
            [110.3, 0.014],
          ])
            this.tone(pitch, now, 0.14, level * boost, 'sine', 'effects', 0.002);
          this.tone(58, now, 0.035, 0.022 * boost, 'sine', 'effects', 0.002);
          return;
        }
        this.noiseBurst(
          now,
          0.075 * (0.9 + boost * 0.1),
          (hero ? 0.095 : 0.065) * boost,
          'bandpass',
          hero ? 1900 : 1600,
          1.1,
        );
        this.tone(
          hero ? 40 : 43,
          now,
          0.11,
          (hero ? 0.09 : 0.06) * boost,
          'triangle',
          'effects',
          0.002,
        );
        this.tone(
          hero ? 70 : 67,
          now + 0.006,
          0.075,
          (hero ? 0.045 : 0.03) * (0.85 + boost * 0.15),
          'triangle',
          'effects',
          0.002,
        );
      }
      creatureImpact(now) {
        this.noiseBurst(now, 0.09, 0.07, 'lowpass', 720, 0.5);
        this.tone(36, now, 0.1, 0.055, 'triangle', 'effects', 0.002);
      }
      petFoley(now, e) {
        const pet = R.petCompanions[e.petFamily];
        if (!pet) return false;
        const slot = e.petSkillSlot;
        const skill = slot === 2 ? pet.second : slot === 1 ? pet.first : null;
        const launch = e.type === 'projectileLaunch';
        // The landed spell owns physical skill contact. No second magic burst.
        if (e.type === 'projectileImpact' && slot && e.landed) return true;
        if (!this.allowSfx('pet:' + e.type, now, 0.052)) return true;
        const [pitch, hz] = {
          thorn: [48, 1360],
          crypt: [73, 2350],
          mire: [46, 680],
          archive: [65, 1640],
          ridge: [42, 2860],
          mine: [35, 460],
          warlord: [51, 2100],
          abyss: [54, 790],
          citadel: [64, 3200],
          cindermaw: [39, 1190],
          darklord: [57, 930],
        }[e.petFamily] || [54, 1100];
        const pair = {
          thorn: ['claw', 'roots'],
          crypt: ['bone', 'ice'],
          mire: ['water', 'bog'],
          archive: ['water', 'vortex'],
          ridge: ['steel', 'stone'],
          mine: ['shove', 'stone'],
          warlord: ['steel', 'flight'],
          abyss: ['flight', 'vortex'],
          citadel: ['steel', 'ember'],
          cindermaw: ['ember', 'stone'],
          darklord: ['spirit', 'vortex'],
        }[e.petFamily];
        if (
          pair &&
          this.encounterGesture(
            launch ? 'flight' : !slot && e.petFamily === 'mire' ? 'snap' : pair[slot === 2 ? 1 : 0],
            launch ? 0.46 : skill ? 0.89 : 0.52,
            (0.93 + pitch / 260) * (launch ? 1.24 : slot === 2 ? 0.91 : skill ? 1.05 : 1.38),
          )
        )
          return true;
        const arc = skill?.shape === 'circle',
          line = skill?.shape === 'line';
        const length = launch ? 0.105 : arc ? 0.23 : line ? 0.175 : skill ? 0.145 : 0.083;
        const rising = launch || line || skill?.heal;
        const start = pitch + (rising ? -3 : skill ? 14 : 8);
        this.noiseBurst(
          now,
          length,
          launch ? 0.027 : 0.049,
          'bandpass',
          hz,
          1.1,
          'effects',
          rising ? 'rise' : 'fall',
        );
        this.sweep(
          start,
          pitch + (rising ? 12 : -5),
          now,
          length,
          0.036,
          pet.role === 'ranged' ? 'sine' : 'triangle',
        );
        if (skill && !launch)
          this.tone(
            pitch + (skill.ward ? 19 : arc ? 12 : 7),
            now + 0.035,
            length,
            0.021,
            'sine',
            'effects',
            0.004,
          );
        return true;
      }
      bowRelease(now, hero = false, weight = 1) {
        const boost = Math.max(0.8, Math.min(1.5, weight));
        this.noiseBurst(
          now,
          0.055,
          (hero ? 0.055 : 0.038) * boost,
          'bandpass',
          hero ? 2600 : 2200,
          1.4,
        );
        this.sweep(
          hero ? 78 : 75,
          hero ? 64 : 62,
          now,
          0.065,
          (hero ? 0.045 : 0.032) * boost,
          'triangle',
        );
      }
      magicLaunch(now, kind = 'magic', weight = 1) {
        const holy = kind === 'holyCast' || kind === 'holyBurst',
          base = holy ? 67 : 60,
          boost = Math.max(0.8, Math.min(1.5, weight));
        this.sweep(base, base + 17, now, 0.16, 0.045 * boost, 'sine');
        this.noiseBurst(now + 0.025, 0.09, 0.018 * boost, 'highpass', 1700, 0.7);
      }
      rapidBow(now, hero = false, count = 3, weight = 1) {
        for (let i = 0; i < Math.max(2, Math.min(3, count || 3)); i++) {
          const at = now + i * 0.055;
          this.noiseBurst(
            at,
            0.045,
            (hero ? 0.038 : 0.03) * weight,
            'bandpass',
            hero ? 2850 : 2450,
            1.5,
          );
          this.sweep(
            hero ? 80 : 77,
            hero ? 66 : 64,
            at,
            0.05,
            (hero ? 0.034 : 0.026) * weight,
            'triangle',
          );
        }
      }
      beam(now, impact = false) {
        if (impact) {
          this.noiseBurst(now, 0.12, 0.04, 'bandpass', 1550, 0.7);
          this.sweep(76, 48, now, 0.11, 0.045, 'sine');
          return;
        }
        this.sweep(54, 84, now, 0.22, 0.05, 'sine');
        this.sweep(66, 90, now + 0.025, 0.18, 0.025, 'triangle');
        this.noiseBurst(now + 0.02, 0.16, 0.018, 'highpass', 2200, 0.8);
      }
      heavyProjectile(now, impact = false) {
        if (impact) {
          this.noiseBurst(now, 0.1, 0.07, 'lowpass', 650, 0.55);
          this.tone(34, now, 0.1, 0.055, 'triangle', 'effects', 0.002);
        } else {
          this.noiseBurst(now, 0.075, 0.045, 'bandpass', 850, 0.7);
          this.sweep(49, 36, now, 0.09, 0.035, 'triangle');
        }
      }
      organicProjectile(now, impact = false) {
        this.noiseBurst(
          now,
          impact ? 0.09 : 0.07,
          impact ? 0.045 : 0.03,
          'lowpass',
          impact ? 700 : 1050,
          0.6,
        );
        this.sweep(
          impact ? 48 : 58,
          impact ? 36 : 50,
          now,
          impact ? 0.09 : 0.07,
          impact ? 0.025 : 0.018,
          'sine',
        );
      }
      comboFinisher(now, heroClass) {
        if (heroClass === 'paladin') {
          this.noiseBurst(now, 0.12, 0.075, 'bandpass', 1350, 0.85);
          this.tone(38, now, 0.16, 0.075, 'triangle', 'effects', 0.002);
          this.tone(76, now + 0.025, 0.2, 0.035, 'sine', 'effects', 0.006);
          return;
        }
        if (heroClass === 'ranger') {
          // Answer the D bow pluck with its fifth and octave on actual contact.
          const volume = now - this.lastWarning < 0.4 ? 0.4 : 1;
          this.tone(81, now, 0.36, 0.026 * volume, 'sine', 'effects', 0.005);
          this.tone(86, now + 0.025, 0.29, 0.014 * volume, 'sine', 'effects', 0.009);
          return;
        }
        this.sweep(55, 86, now, 0.2, 0.06, 'sine');
        this.noiseBurst(now + 0.04, 0.14, 0.03, 'highpass', 1900, 0.75);
        this.tone(45, now, 0.16, 0.035, 'triangle', 'effects', 0.004);
      }
      // Rank only emitted receipts. No world scan, delayed sounds or campaign mutations.
      effectBatch(events, game) {
        if (!events.length) return;
        const now = this.ctx?.currentTime ?? 0;
        const manual = game.manualHeroTargetZone === game.zoneId ? game.manualHeroTargetId : null;
        let a = this.attention;
        if (!a || a.hero !== game.hero || a.zone !== game.zoneId) {
          a = this.attention = { hero: game.hero, zone: game.zoneId, last: new Map() };
        }
        if (a.manual !== manual) {
          if (a.manual) {
            a.previous = a.manual;
            a.changed = now;
          }
          a.manual = manual;
          a.auto = null;
        }
        if (!manual) for (const e of events) {
          if (!(e.automaticBasic && e.target && (e.type === 'heroSkillCast' ||
              e.type === 'rogueBellBasic'))) continue;
          a.hits = a.auto === e.target && now - a.hitAt < 2 ? Math.min(3, a.hits + 1) : 1;
          a.auto = e.target;
          a.hitAt = now;
        }
        const focus = manual || (now - a.hitAt < 2 ? a.auto : null);
        const crowd = Math.min(1, Math.max(0, ((this.context?.nearbyEngaged || 0) - 3) / 9));
        const picks = new Map(), batch = [];
        for (const e of events) {
          if (e.presentationHandled || (e.skillPresentation && e.type === 'heal')) continue;
          const source = e.source ?? e.audio?.source;
          const focused = focus && (source === focus || e.target === focus);
          const urgent = e.target === 'hero' || e.type === 'warning' || e.type === 'companionDeath' ||
            e.type === 'death' || e.type === 'gameOver' || e.style === 'cargo' ||
            (e.dangerous && (!e.target || e.stage === 'windup'));
          const leader = e.audio?.leader || e.boss || e.captain || e.form === 'ringleader' ||
            ['boss', 'captain', 'ringleader'].includes(e.tier);
          const primary = e.actor === 'hero' || source === 'hero' || focused;
          const special = leader || e.special || e.companionSkill || e.signature ||
            e.identity?.presentation?.signature || e.type === 'companionSkill' ||
            e.type === 'petSkill';
          const rank = urgent ? 4 : primary ? 3 : special ? 2 : 1;
          const routine = rank === 1 && ['reset', 'hurt', 'heal', 'melee', 'swing', 'projectileLaunch',
            'projectileImpact', 'enemyVfx', 'meleeReachCue'].includes(e.type);
          const x = e.sourceX ?? e.fromX ?? e.audio?.x ?? e.x;
          const y = e.sourceY ?? e.fromY ?? e.audio?.y ?? e.y;
          const distance = Number.isFinite(x) && Number.isFinite(y)
            ? Math.hypot(x - game.hero.x, y - game.hero.y) : 0;
          const near = 1 / (1 + (distance / 520) ** 2);
          const fade = a.previous && source === a.previous ? Math.max(0, 1 - (now - a.changed) / .6) : 0;
          let level = routine ? (.28 + .72 * near) * (1 - .32 * crowd) : 1;
          if (fade) level += (1 - level) * fade;
          if (focused && !manual && !urgent && e.actor !== 'hero') level = .70 + .09 * a.hits;
          // One receipt per real treatment, even in a duel. The hero or
          // focused patient wins over a less informative recipient.
          const cast = e.audio?.cast;
          const family = routine && !fade && (crowd || e.type === 'reset')
            ? [e.type, e.stage, !!e.contact, e.identity?.presentation?.material ||
                e.material || e.weapon || e.element || e.style || e.skill || e.role].join('/')
            : null;
          const last = family && a.last.get(family);
          const gap = e.type === 'reset' ? .12 : .04 + crowd * .09;
          if (!cast && last && now - last.time < gap) continue;
          const key = cast || family;
          const weight = rank * 10 + near + (e.actor === 'companion' ? .08 : 0) -
            (last && last.source === source && now - last.time < .8 ? .22 : 0);
          const item = { e, rank, level, weight, source, family, gap };
          if (!key) batch.push(item);
          else if (!picks.has(key) || picks.get(key).weight < weight) picks.set(key, item);
        }
        for (const item of picks.values()) batch.push(item);
        // Keep intentional sequences in event order within each attention tier.
        batch.sort((x, y) => y.rank - x.rank);
        try {
          for (const { e, rank, level, source, family, gap } of batch) {
            if (family) {
              if (now - a.last.get(family)?.time < gap) continue;
              if (a.last.size >= 96) a.last.delete(a.last.keys().next().value);
              a.last.set(family, { source, time: now });
            }
            this.eventAttention = rank;
            this.eventLevel = level;
            this.eventReason = e.type;
            this.effect(e);
          }
        } finally {
          this.eventAttention = this.eventLevel = this.eventReason = undefined;
        }
      }
      effect(input) {
        const previous = this.sourcePriority;
        const type = typeof input === 'string' ? input : input?.type;
        // Narrative events are owned by the campaign. Observe them even if effect
        // playback is muted or the sound effect has no synthesized note.
        if (this.ctx && type === 'death' && this.context?.succession) {
          const entry = this.recordingManifest?.assets?.defeat;
          const seconds = entry?.loop ? entry.loop.end - entry.loop.start : 25.3;
          this.defeatUntil = this.ctx.currentTime + Math.min(30, Math.max(4, seconds));
        }
        if (this.ctx && type === 'successor' && this.defeatUntil > this.ctx.currentTime) {
          // Automatic succession can follow death in the same event batch. Give
          // the cue time to load and establish itself before returning to place music.
          this.defeatUntil = Math.min(this.defeatUntil, this.ctx.currentTime + 5);
        }
        if (this.ctx && type === 'peace') {
          // The game emits peace only after its real TRUE/throne/dungeon gate.
          // The new Finale is ~48s, not the older 12s effect-sting window.
          const entry = this.recordingManifest?.assets?.finale;
          const seconds = entry?.loop ? entry.loop.end - entry.loop.start : 48;
          this.finaleUntil = this.ctx.currentTime + Math.max(12, Math.min(60, seconds));
          this.key = null;
        }
        this.sourcePriority = ['warning', 'death', 'gameOver'].includes(type)
          ? 3
          : this.eventAttention === 4 ? 3
          : this.eventAttention >= 2 || input?.actor === 'hero' || input?.style === 'cargo' ? 2 : 1;
        try {
          if (type === 'enemyVfx') return this.enemyExpression(input);
          return this.renderEffect(input);
        } finally {
          this.sourcePriority = previous;
        }
      }
      renderEffect(input) {
        if (input?.type === 'heal' && input.skillPresentation) return;
        if (input && typeof input === 'object' && this.heroSkillEffect?.(input)) return;
        if (!this.ctx || this.paused || this.settings.muted || this.ctx.state !== 'running') return;
        const e = typeof input === 'string' ? { type: input } : input || {},
          type = e.type,
          kind = this.soundKind(e),
          now = this.ctx.currentTime;
        if (!kind) return;
        if (kind === 'masonKnock') {
          // A dry hammer blow and short steel ring. The final call lands harder.
          const last = e.strike === 3;
          this.sweep(57, 35, now, .085, last ? .076 : .059, 'triangle');
          this.noiseBurst(now, .045, .045, 'bandpass', 1800, 1.2, 'effects', 'fall');
          this.tone(87.5, now, last ? .21 : .12, .023, 'sine', 'effects', .002);
          return;
        }
        if (e.style === 'cargo' && type === 'projectileLaunch' && !e.stage) this.duck(0.4);
        const actorKey =
            e.actor === 'hero'
              ? ':hero'
              : e.actor === 'companion'
                ? ':ally'
                : e.actor === 'enemy'
                  ? ':enemy'
                  : '',
          comboWeight = e.combo === 3 ? 1.28 : e.combo === 2 ? 1.12 : 1,
          crowdGap = e.actor === 'hero' ? 0.018 : 0.045;
        if (
          [
            'heroSteelImpact',
            'soldierSteelImpact',
            'enemyWeaponImpact',
            'enemyHeavyImpact',
            'enemyElementImpact',
            'enemySteelSwing',
            'enemyBodySwing',
            'creatureImpact',
            'meleeImpact',
            'bodyHit',
            'bow',
            'heroBow',
            'arrowImpact',
            'magicImpact',
            'heavyProjectileLaunch',
            'heavyProjectileImpact',
            'rollingCargoLaunch',
            'rollingCargoImpact',
            'rollingCargoTravel',
            'rollingCargoMiss',
            'organicProjectileLaunch',
            'organicProjectileImpact',
          ].includes(kind) &&
          !this.allowSfx(kind + actorKey, now, crowdGap)
        )
          return;
        if (type === 'warning') {
          if (!this.claimCastWarning(now)) return;
          if (!this.playSoundEvent('effect.warning', e) &&
              !this.playSoundEvent('effect.enemyWindup', { ...e, dangerous: true }))
            this.castIntake(now);
          return;
        }
        if (kind === 'skillBlocked') {
          if (!this.allowSfx(kind, now, 0.1)) return;
          this.noiseBurst(now, 0.064, 0.035, 'bandpass', 2650, 1.8);
          this.tone(83, now, 0.12, 0.024, 'sine', 'effects', 0.002);
          return;
        }
        if (kind === 'impactDamage') {
          if (!this.allowSfx('impactDamage', now, 0.1)) return;
          this.sweep(112, 43, now, 0.14, 0.038, 'triangle');
          this.noiseBurst(now, 0.075, 0.018, 'lowpass', 850, 0.7);
          return;
        }
        if (kind === 'chargeInterrupted') {
          if (!this.allowSfx('chargeInterrupted', now, 0.08)) return;
          this.sweep(74, 46, now, 0.12, 0.025, 'triangle');
          this.noiseBurst(now, 0.045, 0.012, 'highpass', 1500, 0.6);
          return;
        }
        if (kind === 'footstep' && !this.allowSfx('footstep', now, 0.16)) return;
        if (
          e.role === 'pet' &&
          e.petFamily &&
          ['melee', 'projectileLaunch', 'projectileImpact', 'spell'].includes(type) &&
          this.petFoley(now, e)
        )
          return;
        if (e.actor === 'enemy' && type === 'melee') {
          const voice =
            e.weapon === 'jaws'
              ? 'snap'
              : e.species === 'ogre' && e.weapon === 'club'
                ? 'maul'
                : e.species === 'orc' && e.weapon === 'sword'
                  ? 'chop'
                  : null;
          this.encounterGesture(
            voice || timbres[e.material] || 'claw',
            e.boss ? 0.76 : voice ? 0.62 : 0.48,
            e.boss ? 0.86 : voice ? 1 : 1.28,
          );
        }
        if (e.kind === 'soldierGuard') this.encounterGesture('ward', 0.72, 0.87);
        if (e.kind === 'charmHeritage') {
          const name = {
            wolf: 'claw',
            reedbeast: 'water',
            mireling: 'water',
            archer: 'bow',
            goblin: 'wood',
            ogre: 'stone',
            orc: 'steel',
            skeleton: 'bone',
            crownguard: 'steel',
            ashbeast: 'ember',
            hatchling: 'ember',
          }[e.species];
          this.encounterGesture(name || 'spirit', 0.65, 1.14);
        } else if (
          kind === 'soldierSteelImpact' ||
          kind === 'powerStrike' ||
          kind === 'companionHolyCleave'
        )
          this.encounterGesture(
            'steel',
            kind === 'soldierSteelImpact' ? 0.52 : 0.89,
            kind === 'powerStrike' ? 0.82 : kind === 'companionHolyCleave' ? 1.18 : 1,
          );
        if (kind === 'piercingVolley' && e.arrows > 0) this.encounterGesture('bow', 0.94, 0.81);
        if (e.role === 'archer' && e.actor === 'companion') {
          if (kind === 'bow' || kind === 'tripleShot')
            this.encounterGesture('bow', 0.67, kind === 'tripleShot' ? 1.18 : 1);
          if (type === 'projectileImpact' && e.landed) this.encounterGesture('wood', 0.47, 1.27);
        }
        if (kind === 'tripleShot' && e.releasedCount === 1) {
          if (this.allowSfx('archer-string', now, 0.027)) this.bowRelease(now, false, 1.08);
          return;
        }
        if (kind === 'piercingVolley' && e.arrows > 0) {
          // Simultaneous shafts share a single draw. Weight follows real count.
          this.bowRelease(now, false, 1.12 + Math.min(3, e.arrows) * 0.12);
          this.sweep(89, 60, now, 0.145, 0.03, 'sine');
          return;
        }
        if (kind === 'powerStrike' || kind === 'companionHolyCleave') {
          this.sweep(kind === 'powerStrike' ? 61 : 74, 39, now, 0.13, 0.033, 'triangle');
        }
        if (this.playSoundEvent('effect.' + kind, e)) return;
        if (kind === 'heroSteelImpact') {
          this.steelImpact(now, true, comboWeight);
          return;
        }
        if (
          kind === 'soldierSteelImpact' ||
          kind === 'enemyWeaponImpact' ||
          kind === 'meleeImpact'
        ) {
          this.steelImpact(now, false, 1);
          return;
        }
        if (kind === 'powerStrike') {
          this.steelImpact(now, false, 1.5);
          this.tone(36, now, 0.13, 0.045, 'triangle', 'effects', 0.002);
          return;
        }
        if (kind === 'creatureImpact') {
          this.creatureImpact(now);
          return;
        }
        if (kind === 'swordSwing') {
          const boost = e.combo === 3 ? 1.25 : e.combo === 2 ? 1.08 : 1;
          this.noiseBurst(now, 0.11, 0.05 * boost, 'highpass', 1800, 0.7);
          this.tone(97.6, now, 0.065, 0.008 * boost, 'sine', 'effects', 0.004);
          return;
        }
        if (kind === 'heroBow') {
          this.bowRelease(now, true, comboWeight);
          return;
        }
        if (kind === 'bow') {
          this.bowRelease(now, false, 1);
          return;
        }
        if (kind === 'tripleShot') {
          this.rapidBow(now, false, e.count || 3, 1.05);
          return;
        }
        if (kind === 'rapidBow') {
          this.rapidBow(now, true, e.count || 3, 1.08);
          return;
        }
        if (kind === 'piercingVolley') {
          this.rapidBow(now, false, 3, 1.18);
          this.sweep(52, 69, now, 0.16, 0.035, 'triangle');
          return;
        }
        if (kind === 'arrowImpact') {
          this.noiseBurst(now, 0.075, 0.052, 'bandpass', 900, 0.8);
          this.tone(44, now, 0.06, 0.035, 'triangle', 'effects', 0.002);
          return;
        }
        if (kind === 'arcaneBeamLaunch') {
          this.beam(now, false);
          return;
        }
        if (kind === 'arcaneBeamImpact') {
          this.beam(now, true);
          return;
        }
        if (kind === 'enemySteelSwing' || kind === 'enemyBodySwing') {
          const pitch =
            { steel: 81, bone: 74, wood: 56, stone: 47, wet: 51, claw: 62, ash: 53, spectral: 78 }[
              e.material
            ] || 59;
          this.sweep(
            pitch,
            e.boss ? pitch - 24 : pitch - 15,
            now,
            e.boss ? 0.14 : 0.085,
            0.021,
            'sine',
          );
          this.noiseBurst(
            now,
            0.07,
            0.025,
            'bandpass',
            kind === 'enemySteelSwing' ? 2100 : 580,
            0.7,
          );
          return;
        }
        if (kind === 'enemyHeavyImpact') {
          this.noiseBurst(now, 0.11, 0.055, 'lowpass', e.material === 'stone' ? 680 : 420, 0.8);
          this.tone(
            e.material === 'stone' ? 34 : 42,
            now,
            0.12,
            0.045,
            'triangle',
            'effects',
            0.004,
          );
          return;
        }
        if (kind === 'enemyElementImpact') {
          if (e.material === 'wet') this.organicProjectile(now, true);
          else if (e.material === 'bone') this.noiseBurst(now, 0.07, 0.05, 'bandpass', 2350, 0.8);
          else {
            this.sweep(
              e.material === 'spectral' ? 76 : 46,
              e.material === 'spectral' ? 59 : 32,
              now,
              0.13,
              0.034,
              'sine',
            );
            this.noiseBurst(
              now,
              0.07,
              0.025,
              'bandpass',
              e.material === 'spectral' ? 1500 : 1000,
              0.7,
            );
          }
          return;
        }
        if (kind === 'rollingCargoWindup') {
          this.noiseBurst(now, 0.12, 0.025, 'bandpass', 1700, 1.1);
          this.sweep(39, 49, now, 0.18, 0.026, 'triangle');
          return;
        }
        if (kind === 'rollingCargoTravel') {
          for (let i = 0; i < 2; i++)
            this.noiseBurst(now + i * 0.045, 0.055, 0.022, 'bandpass', 1200 + i * 450, 1.1);
          this.tone(55, now, 0.08, 0.018, 'triangle', 'effects', 0.003);
          return;
        }
        if (kind === 'rollingCargoMiss') {
          this.noiseBurst(now, 0.12, 0.028, 'bandpass', 800, 0.7);
          return;
        }
        if (kind === 'rollingCargoLaunch') {
          // Three staggered axle/chain knocks under the heavy wooden launch.
          this.heavyProjectile(now, false);
          for (let i = 0; i < 3; i++)
            this.tone(55 + i * 5, now + i * 0.045, 0.075, 0.035, 'triangle', 'effects', 0.004);
          return;
        }
        if (kind === 'rollingCargoImpact') {
          this.heavyProjectile(now, true);
          this.noiseBurst(now, 0.17, 0.075, 'bandpass', 430, 0.45);
          this.tone(33, now, 0.22, 0.06, 'triangle', 'effects', 0.006);
          return;
        }
        if (kind === 'heavyProjectileLaunch') {
          this.heavyProjectile(now, false);
          return;
        }
        if (kind === 'heavyProjectileImpact') {
          this.heavyProjectile(now, true);
          return;
        }
        if (kind === 'organicProjectileLaunch') {
          this.organicProjectile(now, false);
          return;
        }
        if (kind === 'organicProjectileImpact') {
          this.organicProjectile(now, true);
          return;
        }
        if (
          kind === 'magicLaunch' ||
          kind === 'magicCast' ||
          kind === 'rangerCast' ||
          kind === 'holyCast'
        ) {
          this.magicLaunch(now, kind, comboWeight);
          return;
        }
        if (kind === 'magicImpact') {
          this.noiseBurst(now, 0.11, 0.035, 'bandpass', 1300, 0.6);
          this.tone(48, now, 0.12, 0.04, 'sine', 'effects', 0.004);
          this.tone(76, now + 0.02, 0.12, 0.025, 'sine', 'effects', 0.004);
          return;
        }
        if (kind === 'companionHolyCleave') {
          this.steelImpact(now, false, 1.15);
          this.magicLaunch(now, 'holyBurst', 0.9);
          return;
        }
        if (
          kind === 'paladinComboFinisher' ||
          kind === 'mageComboFinisher' ||
          kind === 'rangerComboFinisher'
        ) {
          this.comboFinisher(now, e.class);
          return;
        }
        if (kind === 'holyBurst' || kind === 'rangerBurst' || kind === 'magicBurst') {
          this.magicLaunch(now, kind);
          this.tone(kind === 'holyBurst' ? 52 : 47, now, 0.18, 0.06, 'triangle', 'effects', 0.003);
          return;
        }
        if (kind === 'guardCast') {
          this.tone(52, now, 0.12, 0.04, 'triangle', 'effects', 0.003);
          this.tone(64, now + 0.045, 0.16, 0.025, 'sine', 'effects', 0.003);
          return;
        }
        if (kind === 'companionDeath') {
          // Retain the impact timbre with a falling tail distinct from hero defeat.
          this.noiseBurst(now, .09, .04, 'lowpass', 520, .5);
          this.sweep(55, 32, now, .3, .034, 'triangle');
          return;
        }
        if (kind === 'bodyHit') {
          this.noiseBurst(now, 0.065, 0.045, 'lowpass', 520, 0.5);
          this.tone(33, now, 0.07, 0.035, 'triangle', 'effects', 0.002);
          return;
        }
        if (kind === 'footstep') {
          this.noiseBurst(now, 0.045, 0.022, 'lowpass', 430, 0.4);
          this.tone(29, now, 0.045, 0.014, 'sine', 'effects', 0.002);
          return;
        }
        const notes = eventNotes[type];
        if (!notes) return;
        notes.forEach((n, i) =>
          this.tone(
            n,
            now + i * 0.09,
            type === 'peace' ? 0.8 : 0.2,
            0.035,
            'sine',
            'effects',
          ),
        );
      }
    }
    for (const name of Object.getOwnPropertyNames(Owner.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Audio.prototype,
          name,
          Object.getOwnPropertyDescriptor(Owner.prototype, name),
        );
  }
  if (typeof module !== 'undefined') module.exports = { install };
  else root.PrototypeAudioEffects = { install };
})(typeof window !== 'undefined' ? window : globalThis);
