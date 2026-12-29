/* Stage-aligned enemy expression. Shared identities/profiles belong to enemy-presentation. */
(function (root) {
  'use strict';
  const P =
    typeof module !== 'undefined'
      ? require('./enemy-presentation.js')
      : root.PrototypeEnemyPresentation;
  // Motifs identify a creature/faction, never a second list of skill names.
  const motifs = Object.freeze({
    thorn: [45, 52],
    crypt: [62, 61],
    mire: [42, 39],
    archive: [68, 63],
    ridge: [38, 45],
    mine: [33, 40],
    warlord: [46, 41],
    abyss: [39, 51],
    citadel: [55, 50],
    cindermaw: [44, 56],
    darklord: [58, 65],
    'supply-vale': [70, 66],
    'supply-march': [48, 43],
    'supply-highlands': [43, 38],
    'supply-crown': [52, 64],
    'vale-mason': [62, 61], // Lifebinder's falling semitone
    'frontier-overseer': [50, 45],
    wraith: [73, 68],
    stalker: [47, 42],
    wolf: [45, 52],
    goblin: [70, 66],
    skeleton: [62, 61],
    reedbeast: [48, 43],
    mireling: [48, 43],
    ogre: [38, 45],
    orc: [46, 41],
    archer: [55, 50],
    crownguard: [55, 50],
    ashbeast: [44, 56],
    hatchling: [64, 71],
  });
  const textures = Object.freeze({
    steel: [1800, 52, 36],
    wood: [640, 48, 31],
    claw: [950, 44, 33],
    bone: [2400, 67, 49],
    stone: [480, 38, 28],
    wet: [760, 48, 35],
    arrow: [2300, 76, 55],
    spectral: [1500, 74, 56],
    ash: [1150, 45, 30],
    holy: [2100, 72, 60],
    arcane: [1700, 67, 48],
    root: [620, 49, 34],
    dust: [3200, 65, 52],
  });
  const personalities = Object.freeze({
    wolf: 38,
    skeleton: 69,
    mire: 41,
    ogre: 32,
    orc: 43,
    dragon: 36,
    military: 54,
    spectral: 73,
    shadow: 47,
    goblin: 65,
    stone: 30,
  });
  // A skill can use a different material from its caster's usual attacks.
  function releaseTimbre(d, g) {
    if (g.selfDefense || d.action === 'cover') return 'ward';
    if (d.skillId === 'boss/archive/0') return 'chain';
    if (d.skillId === 'boss/mire/0') return 'snap';
    if (d.skillId === 'boss/abyss/2') return 'flight';
    if (d.skillId === 'captain/supply-highlands/1') return 'coins';
    if (g.slowOnly || d.skillId === 'boss/crypt/4') return 'hoarfrost';
    if (d.skillId === 'boss/crypt/1') return 'bone';
    if (d.skillId === 'boss/crypt/3' || d.skillId === 'night/wraith/drain') return 'drain';
    if (d.skillId === 'boss/mire/2' || d.skillId === 'captain/supply-march/2') return 'bog';
    if (d.action === 'shove') return 'shove';
    if (d.action === 'snare' || d.action === 'bind') {
      if (d.material === 'wet') return 'bog';
      if (d.material === 'bone') return 'bone';
      if (d.material === 'ash') return 'ember';
      return 'roots';
    }
    if (d.action === 'scatter') return 'call';
    if (
      d.action === 'rally' ||
      d.action === 'command' ||
      (d.summon && ['warlord', 'citadel', 'darklord'].includes(d.family))
    )
      return 'command';
    if (g.sabotage) return 'roots';
    if (d.summon || ['howl', 'frenzy'].includes(d.action)) return 'call';
    if (g.charge || ['dash', 'pivot', 'withdraw'].includes(d.action)) return 'flight';
    if (d.family === 'archive' && ['line', 'cone', 'circle'].includes(d.action)) return 'water';
    if (d.family === 'abyss' && g.index === 1) return 'vortex';
    if (d.family === 'warlord' && g.index === 1) return 'ember';
    if (d.family === 'citadel' && g.index === 0) return 'steel';
    return (
      {
        claw: 'claw',
        wet: 'water',
        ash: 'ember',
        bone: 'bone',
        arrow: 'bow',
        steel: 'steel',
        wood: 'wood',
        stone: 'stone',
        root: 'roots',
        dust: 'wood',
        holy: 'ward',
      }[d.material] || 'spirit'
    );
  }
  function install(Audio) {
    class Owner {
      enemySoundDecision(e) {
        return P.route(e);
      }
      claimCastWarning(now) {
        // One sound across all simultaneous and staggered enemy casts.
        if (now - this.lastWarning < 2) return false;
        this.lastWarning = now;
        this.lastEnemyDuck = now;
        this.duck();
        return true;
      }
      castIntake(now) {
        this.noiseBurst(now, 0.36, 0.075, 'bandpass', 1550, 0.72, 'effects', 'fall');
      }
      enemyExpression(e) {
        if (
          !this.ctx ||
          this.paused ||
          this.settings.muted ||
          this.ctx.state !== 'running' ||
          ['menu', 'title'].includes(this.mixScene)
        )
          return;
        const d = this.enemySoundDecision(e);
        if (!d || d.mode === 'silent') return;
        // Event objects are frozen. Keep delivery dedupe outside the campaign and
        // reset it with the audio lifecycle; WeakSet has no accumulating ID map.
        this.enemyAudioSeen ||= new WeakSet();
        if (this.enemyAudioSeen.has(e)) return;
        this.enemyAudioSeen.add(e);
        const now = this.ctx.currentTime,
          warning = e.stage === 'windup' && e.dangerous,
          important = ['boss', 'captain'].includes(e.tier) || d.signature,
          gap = e.stage === 'windup' ? 0.035 : e.stage === 'spawn' ? 0.09 : 0.045;
        if (!this.allowSfx('enemy:' + d.key + ':' + d.material, now, gap)) return;
        if (warning && !d.cargo && !this.claimCastWarning(now)) return;
        if (
          important &&
          e.dangerous &&
          ['release', 'travel', 'phase'].includes(e.stage) &&
          now - (this.lastEnemyDuck ?? -Infinity) > 0.22
        ) {
          this.lastEnemyDuck = now;
          this.duck(e.stage === 'travel' ? 0.3 : 0.24);
        }
        const previous = this.sourcePriority;
        this.sourcePriority = Math.max(previous ?? 1, warning ? 3 : important ? 2 : 1);
        try {
          const details = {
            ...e,
            ...d,
            material: d.material,
            personality: d.personality,
            action: d.action,
            accent: d.accent,
          };
          if (d.cargo && ['windup', 'release', 'travel', 'impact', 'miss'].includes(e.stage)) {
            this.renderEffect({
              ...details,
              type: {
                windup: 'cargoWindup',
                release: 'projectileLaunch',
                travel: 'cargoTravel',
                impact: 'projectileImpact',
                miss: 'cargoMiss',
              }[e.stage],
              style: 'cargo',
              presentationHandled: false,
            });
            return;
          }
          if (this.playSoundEvent('effect.' + d.key, details)) {
            this.enemyAccent(now, details, e.stage, e.variant);
            return;
          }
          this.enemyMaterial(now, details, e.stage, warning, e.variant);
        } finally {
          this.sourcePriority = previous;
        }
      }
      enemyMaterial(now, d, stage, warning = false, variant = 'normal') {
        const [hz, high, low] = textures[d.material] || textures.claw;
        const impact = stage === 'impact',
          release = stage === 'release',
          movement = stage === 'travel',
          miss = stage === 'miss',
          phase = stage === 'phase',
          spawn = stage === 'spawn';
        const weight = variant === 'true' ? 1.08 : 1;
        if (movement || miss) {
          this.noiseBurst(now, movement ? 0.12 : 0.075, 0.025, 'bandpass', hz, 0.7);
          if (movement) this.sweep(high + 5, low, now, 0.14, 0.024, 'triangle');
        } else if (stage === 'windup') {
          if (warning) this.castIntake(now);
          else this.noiseBurst(now, 0.09, 0.025, 'bandpass', hz, 0.8);
        } else {
          this.noiseBurst(
            now,
            impact ? 0.1 : spawn ? 0.065 : 0.11,
            impact ? (d.contact ? 0.058 : 0.033) : phase ? 0.04 : 0.035,
            'bandpass',
            hz,
            0.8,
          );
          if (['spectral', 'arcane', 'holy'].includes(d.material))
            this.sweep(impact ? high : low, impact ? low : high, now, 0.15, 0.035 * weight, 'sine');
          else
            this.sweep(
              release ? high : low + 8,
              low,
              now,
              impact ? 0.1 : 0.08,
              0.025 * weight,
              'triangle',
            );
        }
        this.enemyAccent(now, d, stage, variant);
      }
      // Shape the tail of both recorded and synthesised releases. Two voices
      // replace the old uniform note pair, with no added per-victim layers.
      enemyGesture(now, d, variant) {
        const [hz, high, low] = textures[d.material] || textures.claw;
        const notes = motifs[d.accent] || motifs[d.personality] || [low, low + 7];
        const pitch = notes[0] + (variant === 'true' ? -3 : 0);
        const g = d.geometry || {};
        // The warning and recorded foundation keep their original scheduling.
        // Only a release receives the long material tail, never each victim.
        if (g.wedge) {
          // Hammer head, then a short dry split. One pair per cast even on a miss.
          this.sweep(60, 37, now, 0.10, 0.066, 'triangle');
          this.noiseBurst(now + 0.075, 0.135, 0.064, 'bandpass', 2350, 1.1, 'effects', 'rake');
          return true;
        }
        if (d.accent === 'vale-mason' && d.action === 'line') {
          // A mallet seats the row together. The heaviest blow also splits crystal.
          const glass = d.material === 'spectral';
          if (g.index === 2) {
            this.sweep(64, 39, now, 0.14, 0.072, 'triangle');
            // A short brittle snap with two inharmonic resonances, once per fracture.
            this.noiseBurst(now, 0.046, 0.058, 'highpass', 3350, 0.8, 'effects', 'fall');
            this.tone(91, now, 0.13, 0.034, 'sine', 'effects', 0.002);
            this.tone(98.4, now + 0.018, 0.20, 0.017, 'sine', 'effects', 0.002);
            return true;
          }
          if (!glass) this.sweep(55, 38, now, 0.09, 0.055, 'triangle');
          const count = glass ? 2 : 3;
          for (let i=0; i<count; i++) {
            const at = now + i * (glass ? 0.058 : 0.024);
            this.noiseBurst(at, glass ? 0.032 : 0.055, glass ? 0.019 : 0.047,
              'bandpass', glass ? 3600 : 580, 1.3, 'effects', 'fall');
            this.tone(glass ? 87-i*0.65 : 44+i%2, at, glass ? 0.22 : 0.095,
              0.032, glass ? 'sine' : 'triangle', 'effects', 0.003);
          }
          return true;
        }
        const voice = releaseTimbre(d, g);
        if (
          this.encounterGesture?.(
            voice,
            d.accent ? 1 : 0.59,
            (variant === 'true' ? 0.86 : 1) * (0.79 + pitch / 230),
          )
        )
          return true;
        const air = (delay, length, freq, level = 0.054, texture = 'fall') =>
          this.noiseBurst(now + delay, length, level, 'bandpass', freq, 1.15, 'effects', texture);
        const bend = (a, b, length, delay = 0, wave = 'triangle') =>
          this.sweep(a, b, now + delay, length, 0.033, wave);
        if (g.selfDefense || d.action === 'cover') {
          this.tone(pitch + 7, now, 0.54, 0.042, 'sine', 'effects', 0.032);
          this.tone(pitch + 14, now + 0.065, 0.62, 0.029, 'sine', 'effects', 0.042);
        } else if (g.sabotage || ['snare', 'bind'].includes(d.action)) {
          bend(high + 9, high - 5, 0.115);
          air(0.09, 0.052, 2200);
        } else if (d.summon || ['rally', 'howl', 'frenzy'].includes(d.action)) {
          bend(pitch - 3, notes[1], 0.23, 0, 'sine');
          bend(pitch + 9, notes[1] + 12, 0.19, 0.055);
        } else if (
          g.charge ||
          ['dash', 'pivot', 'withdraw', 'pattern-charge', 'shove'].includes(d.action)
        ) {
          air(0, 0.15, 620);
          air(0.053, 0.105, 1950, 0.025);
        } else if (d.action === 'line') {
          air(0, 0.29, hz, 0.069, 'rise');
          air(0.044, 0.245, 1800, 0.057);
        } else if (d.action === 'ring' || g.slowOnly) {
          bend(pitch + 19, pitch + 7, 0.25, 0, 'sine');
          bend(pitch + 26, pitch + 14, 0.19, 0.055, 'sine');
        } else if (['volley', 'canister', 'scatter', 'projectile'].includes(d.action)) {
          air(0, 0.045, hz * 1.4);
          bend(high + 7, high - 12, 0.085);
        } else if (['cone', 'sector', 'sweep'].includes(d.action)) {
          if (d.material === 'claw') {
            air(0, 0.225, 2800, 0.082, 'rake');
            air(0.013, 0.19, 900, 0.068);
          } else {
            air(0, 0.19, hz * 1.25);
            bend(high + 4, low, 0.16, 0.017);
          }
        } else if (['circle', 'slab', 'checkerboard', 'formation'].includes(d.action)) {
          bend(pitch + 17, pitch - 7, 0.2);
          air(0.034, 0.28, hz * 1.2, 0.078, 'rake');
        } else return false;
        return true;
      }
      enemyAccent(now, d, stage, variant = 'normal') {
        if (stage === 'release' && this.enemyGesture(now, d, variant)) return;
        // Phase changes have no release. Keep the existing phase foundation
        // and captain motif, with one local gesture for the transition.
        if (stage === 'phase') {
          const voice =
            {
              scramble: 'flight',
              molt: 'bog',
              howl: 'call',
              carapace: 'ward',
              overtime: 'command',
            }[d.action] ||
            {
              arrow: 'command',
              ash: 'ember',
              steel: 'command',
              dust: 'wood',
              wet: 'bog',
              stone: 'stone',
              bone: 'bone',
              claw: 'call',
              spectral: 'spirit',
            }[d.material];
          if (voice)
            this.encounterGesture?.(
              voice,
              d.accent ? 0.78 : 0.59,
              0.76 + (personalities[d.personality] || 44) / 205,
            );
        }
        const release = stage === 'release',
          phase = stage === 'phase',
          impact = stage === 'impact',
          spawn = stage === 'spawn',
          low = textures[d.material]?.[2] || 36;
        // Common creatures get a local texture; important casts get a short motif.
        const accent = d.accent && (release || phase || (stage === 'windup' && d.summon)),
          notes = motifs[d.accent] || motifs[d.personality] || [low, low + 7];
        if (accent) {
          const spacing =
            {
              summon: 0.125,
              volley: 0.045,
              line: 0.06,
              ring: 0.05,
              cone: 0.07,
              sector: 0.1,
              circle: 0.095,
              scatter: 0.045,
              pivot: 0.035,
              sweep: 0.075,
              bind: 0.115,
              rally: 0.135,
            }[d.action] || 0.085;
          this.tone(
            notes[0],
            now + 0.016,
            variant === 'true' ? 0.145 : 0.13,
            0.025,
            'triangle',
            'effects',
            0.004,
          );
          this.tone(
            notes[1],
            now + spacing,
            0.14,
            0.02,
            variant === 'true' ? 'triangle' : 'sine',
            'effects',
            0.004,
          );
        } else if (impact || spawn) {
          // The ground has its own material sound. Reserve the contact accent for a hit.
          if (impact && d.accent === 'vale-mason' && (d.action === 'line' || d.geometry?.wedge) && !d.contact) return;
          const pitch = personalities[d.personality];
          if (pitch) this.tone(pitch, now + 0.01, 0.065, 0.017, 'triangle', 'effects', 0.003);
        }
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
  const api = { install, motifs, textures, personalities };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeAudioEnemy = api;
})(typeof window !== 'undefined' ? window : globalThis);
