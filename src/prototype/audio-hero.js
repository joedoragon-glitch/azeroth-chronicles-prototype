/* Original procedural hero foley. Uses the existing mixer, voice pool and cleanup. */
(function (root) {
  'use strict';
  // Paladin. Render each original mono layer once, at first use. Reuse the
  // PCM across ranks, targets and mix changes. No decoder, fetch or timers.
  const rate = 24000;
  function forge(ctx, name) {
    const pcm = new Float32Array(rate);
    let end = 0, seed = 723;
    for (const c of name) seed = Math.imul(seed, 31) + c.charCodeAt(0);
    // Damped modes for plate, shell and blade. Linear glide for the body
    // of a hit. Filtered air uses two moving low passes with a common input.
    function layer(ms, duration, attack, start, finish, level, air = false) {
      const offset = ms * 24, n = duration * 24, rise = attack * 24;
      const decay = Math.exp(-5 / Math.max(1, n - rise));
      let env = 1, phase = 0, low = 0, high = 0;
      end = Math.max(end, offset + n);
      for (let i = 0; i < n; i++) {
        const f = (start + (finish - start) * i / n) * (2 * Math.PI / rate);
        let sample;
        if (air) {
          seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
          const x = seed / 2147483648;
          high += Math.min(1, f * 1.8) * (x - high);
          low += f * 0.44 * (x - low);
          sample = (high - low) * 2.8;
        } else {
          phase += f;
          sample = Math.sin(phase);
        }
        if (i >= rise) env *= decay;
        pcm[offset + i] += sample * level * (i < rise ? i / rise : env);
      }
    }
    const air = (...args) => layer(...args, true);
    function ring(at, base, length, volume, modes = [1, 1.51, 2.37, 3.89, 5.12]) {
      modes.forEach((r, i) => layer(at + i, Math.round(length / (1 + i * .26)),
        2, base * r, base * r * .99, volume / (1 + i * .48)));
    }
    function blow(at, f, weight) {
      // Low compression, audible midrange crack and ragged trailing grit.
      layer(at, 114, 2, f * 1.8, f * .48, weight);
      layer(at, 78, 1, f * 3.4, f * 1.24, weight * .52);
      air(at, 63, 1, 1860, 410, weight * 1.12);
      air(at + 6, 170, 4, 510, 125, weight * 1.45);
      air(at + 23, 96, 2, 2700, 700, weight * .34);
    }
    function blade(at, size, pitch) {
      air(at, size, 23, pitch, pitch * .21, .65);
      air(at + 13, size, 35, pitch * 2.8, pitch * .42, .31);
      layer(at, size, 26, pitch * .66, pitch * .12, .12);
    }
    function light(at, root, length, lift = 16) {
      // Slight beating and staggered open fifths tie the sacred skills together.
      [1, 1.004, 1.5, 2.005, 3].forEach((r, i) =>
        layer(at + i * 9, length, lift, root * r, root * r * .997, .24 / (1 + i * .4)));
      air(at, length, lift, 2600, 900, .11);
    }
    switch (name) {
      case 'cut': blade(0, 177, 650); break;
      case 'return': blade(0, 151, 865); air(7, 104, 10, 410, 1200, .44); break;
      case 'cross': blade(0, 228, 490); blade(64, 155, 990); break;
      case 'edge': blow(0, 126, .8); ring(3, 478, 194, .19); break;
      case 'bite': blow(0, 110, .9); ring(6, 369, 172, .23); air(17, 100, 4, 1150, 440, .55); break;
      case 'finish': blow(0, 92, 1); ring(5, 299, 288, .29); air(39, 183, 6, 610, 240, .74); break;
      case 'lance': air(0, 219, 9, 3300, 520, .6); layer(0, 158, 5, 430, 1190, .22); light(4, 440, 234); break;
      case 'pin': blow(0, 139, .76); ring(4, 659, 310, .29); break;
      case 'dawn': blade(0, 250, 860); light(0, 293.66, 384); break;
      case 'zenith': blade(0, 264, 580); light(0, 440, 523); ring(9, 587, 273, .14); break;
      case 'sunder': blade(0, 206, 550); air(30, 210, 16, 2300, 510, .28); break;
      case 'split': blow(0, 112, 1); ring(2, 332, 248, .31); ring(29, 254, 161, .22); air(26, 107, 1, 3450, 930, .64); break;
      case 'cleave': blade(0, 332, 490); air(20, 360, 67, 1920, 310, .37); light(5, 220, 412); break;
      case 'brace': air(0, 118, 15, 780, 1500, .45); ring(34, 207, 204, .43); ring(72, 397, 119, .32); break;
      case 'unbrace': ring(0, 313, 112, .24); air(10, 210, 41, 990, 190, .43); ring(89, 147, 145, .27); break;
      case 'ram': air(0, 165, 17, 390, 140, .86); ring(0, 232, 118, .21); break;
      case 'shieldHit': blow(0, 91, 1); ring(1, 184, 352, .52); ring(9, 512, 216, .21); break;
      case 'hammer': ring(0, 392, 267, .35); air(5, 249, 33, 870, 2300, .28); break;
      case 'verdict': blow(0, 105, .94); ring(1, 293.66, 473, .4, [1, 2.01, 2.71, 4.1]); break;
      case 'court': light(0, 196, 570); air(0, 308, 15, 3100, 210, .51); break;
      case 'sentence': blow(0, 76, 1); ring(1, 147, 657, .44); air(23, 421, 27, 620, 130, .67); break;
      case 'circle': light(0, 330, 451, 32); air(0, 348, 24, 390, 1860, .41); break;
      case 'wave': air(0, 475, 46, 440, 1750, .6); light(0, 247, 495, 36);
        air(129, 399, 41, 1620, 260, .46); light(140, 370, 407, 36); break;
      case 'closeCut': blade(0, 133, 510); ring(9, 319, 131, .26); break;
      case 'rush': air(0, 259, 12, 1650, 140, .88); blade(0, 159, 430); ring(29, 240, 106, .13); break;
      case 'landing': air(0, 342, 12, 680, 145, .94); air(34, 258, 17, 1910, 590, .46); ring(2, 114, 283, .44); break;
      case 'quake': blow(0, 78, 1); air(34, 306, 23, 290, 89, 1.1); air(66, 226, 4, 2420, 290, .38); break;
      case 'assault': blade(0, 196, 930); ring(5, 440, 301, .28); air(14, 194, 9, 3400, 540, .45); break;
      case 'oath': ring(0, 220, 458, .36); blade(0, 276, 770); air(14, 390, 32, 990, 90, .72); break;
      case 'ward': light(0, 293.66, 682, 58); light(66, 440, 535, 70); break;
      case 'bastion': ring(0, 146.83, 472, .29); light(9, 196, 786, 47); light(104, 294, 703, 72); break;
      case 'mend': light(68, 587, 361, 25); light(153, 880, 413, 26); break;
      case 'contact': blow(0, 116, .83); break;
      case 'glance': air(0, 103, 4, 2450, 610, .43); break;
      case 'build': air(0, 341, 103, 320, 1220, .44); layer(0, 324, 88, 146, 219, .3); break;
      case 'rise': air(0, 237, 71, 750, 2640, .32); layer(0, 239, 61, 220, 440, .22); break;
      case 'ready': ring(0, 587, 375, .26); light(0, 440, 298); break;
      case 'cancel': air(0, 201, 12, 1260, 110, .46); layer(0, 177, 9, 293, 97, .19); break;
      default: throw Error('Unknown Paladin layer ' + name);
    }
    const buffer = ctx.createBuffer(1, end, rate), data = buffer.getChannelData(0);
    let peak = .001, power = 0;
    for (let i = 0; i < end; i++) {
      // Small, unequal early reflections give the strike a short tail.
      const reflected = pcm[i] + .18 * (pcm[i - 379] || 0) -
        .12 * (pcm[i - 617] || 0) + .09 * (pcm[i - 1069] || 0);
      const v = reflected * Math.min(1, (end - 1 - i) / 144);
      data[i] = v / (1 + Math.abs(v));
      peak = Math.max(peak, Math.abs(data[i]));
      power += data[i] ** 2;
    }
    // Bound energy while retaining headroom for simultaneous layers.
    const scale = Math.min(.17 / peak, .025 * Math.sqrt(Math.min(4800, end) / power));
    for (let i = 0; i < end; i++) data[i] *= scale;
    return buffer;
  }

  // Each gameplay receipt contributes only its own sound. Movement and
  // contact arrive in the same simulation tick, so never delay damage foley.
  function paladin(audio, e) {
    const ctx = audio.ctx, now = ctx.currentTime;
    const quiet = now - audio.lastWarning < .4 ? .4 : 1;
    function play(name, level = 1) {
      if (audio.voices.size > 38 || !audio.reserveVoice(1) ||
          !audio.allowSfx('paladin:' + name, now, .045)) return;
      const cache = audio.paladinBuffers ??= new Map();
      if (!cache.has(name)) cache.set(name, forge(ctx, name));
      const osc = ctx.createBufferSource(), gain = ctx.createGain();
      osc.buffer = cache.get(name);
      gain.gain.value = level * quiet;
      osc.connect(gain);
      gain.connect(audio.buses.effects);
      const voice = { osc, gain, bus: 'effects', score: null, priority: 1 };
      audio.voices.add(voice);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
        audio.voices.delete(voice);
      };
      osc.start(now);
    }
    const hit = e.hits > 0 || e.contacts?.length > 0;
    const charged = e.type === 'chargedArea';
    switch (e.type) {
      case 'heroCharge':
        if (['build', 'rise', 'ready', 'cancel'].includes(e.stage))
          play(e.stage, e.stage === 'ready' ? .52 : .32);
        break;
      case 'swing':
        if (e.slot === 6) play(e.dash ? 'rush' : 'closeCut', .87);
        else if (e.slot === 2) play('sunder', .74);
        else play(e.combo === 3 ? 'cross' : e.combo === 2 ? 'return' : 'cut', .7);
        break;
      case 'melee':
        if (e.slot === 2) play('split', 1.06);
        else if (e.slot === 6) play('bite');
        else if (e.combo === 3) play('finish', 1.18);
        else if (e.combo === 2) play('bite', .98);
        else play('edge', .89);
        break;
      case 'heroProjectileFlight':
        play(e.slot === 4 ? 'hammer' : 'lance', .67);
        break;
      case 'projectileImpact':
        if (e.landed) play(e.slot === 4 ? 'verdict' : 'pin');
        else play('glance', .31);
        break;
      case 'heroSkillArea':
        if (e.phase === 'complete' || (e.pulse !== 0 && e.pulse !== 1)) break;
        play(e.pulse ? 'zenith' : 'dawn', .83);
        if (hit) play('contact', .77);
        break;
      case 'spell':
      case 'chargedArea':
        switch (e.slot) {
          case 2:
            // Primary contact belongs to melee. A blocked primary still
            // sweeps the arc without a false armor break.
            play('cleave', .87);
            break;
          case 3:
            if (!charged) play(e.effect === 'shield-lowered' ? 'unbrace' : 'brace', .65);
            else {
              play('ram', .61);
              if (hit) play('shieldHit');
            }
            break;
          case 4:
            play('court', .83);
            if (e.primaryLanded) play('sentence', 1.12);
            else if (hit) play('contact', .55);
            break;
          case 5:
            play(charged ? 'wave' : 'circle', .8);
            if (hit) play('contact', .63);
            break;
          case 6:
            play('landing', .78);
            if (hit) play('quake', 1.08);
            break;
          case 7:
            play(charged ? 'oath' : 'assault', .82);
            if (hit) play(charged ? 'finish' : 'edge', .82);
            break;
          case 8:
            play(charged ? 'bastion' : 'ward', .83);
            if (hit) play('contact', .69);
            if (e.healed) play('mend', .51);
            break;
        }
        break;
    }
  }

  function install(Audio) {
    class Owner {
      heroSkillEffect(e) {
        const art =
          root.PrototypeHeroPresentation ||
          (typeof require === 'function' ? require('./hero-presentation.js') : null);
        // The third sword stroke already includes the cross-cut tail.
        const finisher = e.class === 'paladin' && e.type === 'basicComboFinisher';
        if (!finisher && !art?.owns(e)) return false;
        if (
          !this.ctx ||
          this.paused ||
          this.settings.muted ||
          this.ctx.state !== 'running' ||
          !this.mixLevel('effects')
        )
          return true;
        // Preserve legacy unnumbered event bindings and the lightweight
        // oscillator path on contexts without PCM source support.
        if (e.class === 'paladin' && (finisher || (e.slot >= 1 && e.slot <= 8)) &&
            this.ctx.createBuffer && this.ctx.createBufferSource && this.ctx.createGain) {
          if (!finisher) paladin(this, e);
          return true;
        }
        if (finisher) return false;
        if (e.class === 'rogue' &&
          ['rogueBellBasic', 'rogueBellSkill1', 'rogueBellPerformance'].includes(e.type)) {
          // The hero shakes a small *jingle bell*, not a resonant handbell:
          // short, separated high-metallic rattles with tiny inharmonic ticks.
          // Only genuine gameplay release receipts sound; never enemy-by-enemy.
          const now = this.ctx.currentTime;
          if (!this.allowSfx('rogue:' + e.type + ':' + (e.form || 'auto'), now, 0.075) ||
            this.voices.size > 38) return true;
          const basic = e.type === 'rogueBellBasic',
            emphatic = e.form === 'charged' || (basic && e.combo === 3),
            quiet = now - this.lastWarning < 0.4 ? 0.4 : 1,
            weight = (emphatic ? 1.08 : 0.88) * quiet,
            ticks = emphatic ? 3 : 2,
            prior = this.sourcePriority;
          this.sourcePriority = 1;
          try {
            for (let i = 0; i < ticks; i++) {
              const at = now + (i === 0 ? 0 : i === 1 ? 0.037 : 0.082);
              // A pair/triple of tiny metal-shell collisions. These filtered
              // noise taps are the body of the sound, not sustained notes.
              this.noiseBurst(at, i === 0 ? 0.043 : 0.032,
                (i === 0 ? 0.024 : 0.018) * weight, 'bandpass',
                i % 2 ? 3650 : 2850, 1.4);
              if (i === 0 || i === ticks - 1)
                this.tone(i === 0 ? 94 : 99, at + 0.004, 0.052,
                  0.011 * weight, 'triangle', 'effects', 0.001);
            }
          } finally {
            this.sourcePriority = prior;
          }
          return true;
        }
        if (e.class === 'ranger' && e.slot === 8 && e.charged &&
            (e.type === 'heroHawk' || e.type === 'heroSkillCast')) {
          if (e.type === 'heroSkillCast' || e.phase === 'flight') return true;
          const now = this.ctx.currentTime;
          if (this.voices.size > 38 || !this.allowSfx('countermand:' + e.phase, now, .07)) return true;
          const level = now - this.lastWarning < .4 ? .4 : 1;
          if (e.phase === 'impact') {
            this.sweep(93, 74, now, .34, .024 * level, 'sine');
            this.sweep(88, 70, now + .07, .27, .009 * level, 'triangle');
          } else if (e.phase === 'retaliation') {
            this.sweep(84, 62, now, .105, .015 * level, 'triangle');
          } else this.sweep(66, 85, now, .18, .016 * level, 'sine');
          return true;
        }
        // New Skill 1 gameplay receipts sound only at their actual mechanical
        // stages. Bounded single-voice accents prevent crowd hit multiplication.
        if (e.slot === 1 && ['heroSkillArea', 'heroHawk'].includes(e.type)) {
          // The wide beam finishes over time; its bookkeeping completion
          // must not trigger a second launch sound.
          if (e.type === 'heroSkillArea' && e.phase === 'complete') return true;
          if (e.type === 'heroHawk' && (e.phase === 'flight' || e.phase === 'expire')) return true;
          if (
            !this.allowSfx(
              'skill1:' +
                e.class +
                ':' +
                (e.type === 'heroSkillArea' ? (e.pulse ?? 'beam') : e.phase),
              this.ctx.currentTime,
              0.05,
            )
          )
            return true;
          if (this.voices.size > 38) return true;
          const now = this.ctx.currentTime,
            quiet = now - this.lastWarning < 0.4 ? 0.4 : 1,
            old = this.sourcePriority;
          this.sourcePriority = 1;
          try {
            const phase =
              e.type === 'heroSkillArea'
                ? e.class === 'paladin'
                  ? 'pulse' + e.pulse
                  : 'wideBeam'
                : e.phase;
            if (this.playSoundEvent('hero.' + e.class + '.1.charged.' + phase, e)) return true;
            if (e.class === 'paladin') {
              this.tone(
                e.pulse === 0 ? 57 : 61,
                now,
                0.13,
                0.026 * quiet,
                'triangle',
                'effects',
                0.004,
              );
              this.tone(
                e.pulse === 0 ? 76 : 80,
                now + 0.02,
                0.17,
                0.016 * quiet,
                'sine',
                'effects',
                0.005,
              );
              this.noiseBurst(now, 0.06, 0.012 * quiet, 'bandpass', 1200, 0.7);
            } else if (e.class === 'mage') {
              this.sweep(48, 86, now, 0.22, 0.032 * quiet, 'sine');
              this.noiseBurst(now + 0.03, 0.16, 0.026 * quiet, 'bandpass', 1250, 0.8);
              this.tone(62, now + 0.025, 0.2, 0.019 * quiet, 'triangle', 'effects', 0.006);
            } else if (e.phase === 'launch') {
              this.sweep(83, 67, now, 0.09, 0.014 * quiet, 'triangle');
              this.noiseBurst(now, 0.08, 0.011 * quiet, 'highpass', 2300, 0.8);
            } else if (e.phase === 'impact' && e.landed) {
              this.noiseBurst(now, 0.05, 0.026 * quiet, 'bandpass', 1500, 0.75);
              this.tone(65, now, 0.08, 0.021 * quiet, 'triangle', 'effects', 0.003);
              if (e.interrupted)
                this.tone(88, now + 0.04, 0.13, 0.018 * quiet, 'sine', 'effects', 0.005);
            }
          } finally {
            this.sourcePriority = old;
          }
          return true;
        }
        if (e.type === 'shadowPin') {
          const now = this.ctx.currentTime;
          if (this.allowSfx(e.type, now, .1) && this.voices.size < 38) {
            const level = now - this.lastWarning < .4 ? .4 : 1;
            this.noiseBurst(now, .055, .03 * level, 'bandpass', 790, .9);
            this.sweep(66, 42, now, .13, .026 * level, 'triangle');
            this.tone(54, now + .025, .32, .014 * level, 'sine', 'effects', .005);
          }
          return true;
        }
        if (e.type === 'threadBind' || e.type === 'threadSnap') {
          const now = this.ctx.currentTime, snap = e.type === 'threadSnap';
          if (!this.allowSfx(e.type, now, .09) || this.voices.size > 38) return true;
          const volume = now - this.lastWarning < .4 ? .4 : 1;
          this.tone(snap ? 81 : 74, now, snap ? .14 : .34, .024 * volume, 'triangle', 'effects', .003);
          this.tone(snap ? 74 : 81, now + .034, .25, .016 * volume, 'sine', 'effects', .006);
          if (snap) this.noiseBurst(now, .038, .02 * volume, 'highpass', 2200, .7);
          return true;
        }
        if (e.type === 'hawkRetreatInterrupted' || e.type === 'skill1Tap') return true;
        const event = { ...e, charged: e.charged || e.type === 'chargedArea' },
          def = art.profile(event);
        if (!def) return true;
        const now = this.ctx.currentTime,
          slot = e.slot || 1,
          flight = e.type === 'heroProjectileFlight',
          impact = e.type === 'projectileImpact' || e.type === 'melee',
          area = e.type === 'spell' || e.type === 'chargedArea' || e.effect === 'vault-land',
          cast = e.type === 'heroSkillCast',
          swing = e.type === 'swing',
          charge = e.type === 'heroCharge';
        // Original launch receipts remain available to sprites/other consumers.
        // Foley follows the actual delayed projectile departure, never batch creation.
        if (!flight && !impact && !area && !cast && !swing && !charge) return true;
        if (cast && !(event.charged || (e.class === 'ranger' && slot === 3))) return true;
        const phase = charge
          ? e.stage
          : flight
            ? 'launch'
            : impact
              ? 'impact'
              : cast || swing
                ? 'release'
                : 'area';
        if (
          !this.allowSfx(
            'hero:' + e.class + ':' + slot + ':' + phase,
            now,
            phase === 'impact' ? 0.065 : phase === 'launch' ? 0.035 : 0.08,
          )
        )
          return true;
        // Reserve headroom before the existing 60/64 shared voice ceilings.
        if (this.voices.size > 38) return true;
        if (now - (this.heroSoundWindow || -Infinity) > 0.25) {
          this.heroSoundWindow = now;
          this.heroSoundCount = 0;
        }
        if ((this.heroSoundCount || 0) >= 9) return true;
        this.heroSoundCount = (this.heroSoundCount || 0) + 1;
        const quiet = now - this.lastWarning < 0.4 ? 0.4 : 1,
          weight = (event.charged ? 1.12 : 0.88) * quiet,
          previous = this.sourcePriority;
        this.sourcePriority = 1;
        try {
          if (flight && e.resonant)
            this.tone(74, now, 0.19, 0.021 * weight, 'triangle', 'effects', 0.003);
          if (e.effect === 'vault-land') {
            this.noiseBurst(now, .086, .025 * weight, 'bandpass', 580, .7);
            this.tone(43, now, .075, .016 * weight, 'triangle', 'effects', .004);
            return true;
          }
          if (flight && def.motif === 'vault-shot') {
            this.bowRelease(now, true, weight);
            this.sweep(66, 83, now, .14, .014 * weight, 'triangle');
            this.noiseBurst(now, .18, .015 * weight, 'bandpass', 2400, .8);
            return true;
          }
          if (def.motif === 'rain' && area && e.drops) {
            this.bowRelease(now, true, weight);
            this.sweep(65, 90, now, .18, .016 * weight, 'triangle');
            this.noiseBurst(now + .21, .23, .018 * weight, 'bandpass', 2950, .8);
            for (let i = 0; i < 4; i++)
              this.noiseBurst(now + e.flight - .03 + i * .023, .055, .016 * weight,
                'bandpass', 760 + i * 290, .9);
            return true;
          }
          if (e.effect === 'lingering-care') {
            this.tone(81, now, .125, .012 * weight, 'sine', 'effects', .012);
            return true;
          }
          if (def.motif === 'lesson' && e.type === 'spell') {
            const notes = e.effect === 'last-breath' ? [76, 83] : [55, 62, 71];
            notes.forEach((note, i) => this.tone(note, now + i * .075, .29,
              .026 * weight, i ? 'sine' : 'triangle', 'effects', .01));
            return true;
          }
          if (def.motif === 'rally' && e.type === 'chargedArea') {
            // One rising call at release. Target changes stay silent.
            this.tone(62, now, .14, .023 * weight, 'triangle', 'effects', .012);
            this.tone(69, now + .082, .24, .026 * weight, 'triangle', 'effects', .012);
            this.tone(74, now + .105, .24, .013 * weight, 'sine', 'effects', .015);
            return true;
          }
          if (def.motif === 'shadow-step' && e.type === 'spell') {
            // Air at the bow, followed by a quieter, falling echo.
            this.noiseBurst(now, .16, .023 * weight, 'bandpass', 2050, .85);
            this.sweep(74, 86, now, .105, .016 * weight, 'sine');
            this.tone(69, now + .075, .24, .014 * weight, 'triangle', 'effects', .014);
            return true;
          }
          // Optional future recorded replacement; cold/missing recordings retain synthesis.
          if (
            this.playSoundEvent(
              'hero.' +
                e.class +
                '.' +
                slot +
                '.' +
                (event.charged ? 'charged.' : 'normal.') +
                phase,
              event,
            )
          )
            return true;
          if (charge) {
            const base = e.class === 'paladin' ? 57 : e.class === 'mage' ? 66 : 73;
            if (e.stage === 'cancel') this.sweep(base, base - 5, now, 0.065, 0.012 * quiet, 'sine');
            else if (e.stage === 'ready') {
              this.tone(base + 12, now, 0.11, 0.023 * quiet, 'sine', 'effects', 0.005);
              this.tone(base + 19, now + 0.025, 0.09, 0.012 * quiet, 'sine', 'effects', 0.004);
            } else
              this.sweep(
                base + (e.stage === 'rise' ? 5 : 0),
                base + 9,
                now,
                0.09,
                0.012 * quiet,
                e.class === 'ranger' ? 'triangle' : 'sine',
              );
            return true;
          }
          // A short release accent; the real flight/area/impact supplies the body.
          if (cast && event.charged) {
            this.tone(
              e.class === 'paladin' ? 48 : e.class === 'mage' ? 57 : 62,
              now,
              0.1,
              0.021 * weight,
              'triangle',
              'effects',
              0.003,
            );
            return true;
          }
          if (e.landed === false) {
            this.noiseBurst(now, 0.045, 0.015 * quiet, 'bandpass', 1350, 0.8);
            return true;
          }
          if (e.effect === 'shield-lowered') {
            this.tone(47, now, 0.08, 0.022 * weight, 'triangle', 'effects', 0.002);
            return true;
          }
          const motif = def.motif;
          if (e.class === 'ranger' && [1, 2, 5, 6, 7, 8].includes(slot)) {
            if (flight) {
              if (motif === 'heartseeker') this.sweep(72, 87, now, .11, .013 * weight, 'triangle');
              this.bowRelease(now, true, weight * (slot === 7 ? 1.2 : 1));
              if (slot === 7) this.sweep(85, 64, now, 0.12, 0.018 * weight, 'triangle');
            } else if (impact) {
              if (e.armorBreak && e.landed) {
                this.tone(88, now, .063, .019 * weight, 'triangle', 'effects', .002);
                this.tone(66, now + .034, .135, .024 * weight, 'triangle', 'effects', .002);
              }
              if (e.pierceIndex && e.landed)
                this.tone(81 - 3 * (e.pierceIndex - 1), now, .105,
                  .021 * weight / Math.sqrt(e.pierceIndex), 'triangle', 'effects', .002);
              if (e.wound != null && e.landed && motif === 'heartseeker')
                this.tone(60 + 12 * e.wound, now + .025, .18, (.012 + .018 * e.wound) * weight, 'sine', 'effects', .003);
              this.noiseBurst(
                now,
                slot === 7 ? 0.09 : 0.055,
                0.033 * weight,
                'bandpass',
                slot === 7 ? 1550 : slot === 6 ? 620 : 970,
                0.8,
              );
              this.tone(
                slot === 6 ? 36 : 45,
                now,
                0.07,
                0.024 * weight,
                'triangle',
                'effects',
                0.002,
              );
            } else if (area && slot === 2 && e.projectileVolley) {
              // One string release. Layer a brief rush under the actual bow sound.
              this.noiseBurst(now, .14, .012 * weight, 'bandpass', 2100, .7);
              this.sweep(81, 68, now, .16, .011 * weight, 'triangle');
            }
            return true;
          }
          if (e.class === 'paladin' && (swing || impact) && [1, 2, 6].includes(slot)) {
            // Retain the approved recorded sword foley when warm; synthesis is
            // immediate on cold/offline decode and stays quieter after warnings.
            if (
              quiet === 1 &&
              this.playSoundEvent(swing ? 'effect.swordSwing' : 'effect.heroSteelImpact', event)
            )
              return true;
            if (swing) {
              this.noiseBurst(now, 0.08, 0.028 * weight, 'bandpass', slot === 2 ? 1150 : 1500, 1);
              this.sweep(62, 45, now, 0.09, 0.017 * weight, 'triangle');
            } else this.steelImpact(now, true, weight * (e.combo === 3 ? 1.2 : 1));
            return true;
          }
          if (def.material === 'frost') {
            this.noiseBurst(
              now,
              impact || area ? 0.13 : 0.08,
              0.035 * weight,
              'highpass',
              flight ? 2900 : 1800,
              1.5,
            );
            this.tone(flight ? 88 : 82, now, 0.13, 0.025 * weight, 'sine', 'effects', 0.003);
            if (event.charged)
              this.tone(94, now + 0.035, 0.16, 0.016 * weight, 'sine', 'effects', 0.003);
          } else if (motif === 'interrupt') {
            this.noiseBurst(now, 0.035, 0.04 * weight, 'highpass', 2200, 1);
            this.sweep(86, 48, now, 0.065, 0.032 * weight, 'triangle');
          } else if (motif === 'silence') {
            this.sweep(76, 43, now, 0.18, 0.032 * weight, 'sine');
            this.tone(55, now, 0.22, 0.024 * weight, 'sine', 'effects', 0.006);
          } else if (motif === 'fracture') {
            this.tone(76, now, 0.1, 0.027 * weight, 'triangle', 'effects', 0.002);
            this.tone(77, now + 0.018, 0.12, 0.02 * weight, 'sine', 'effects', 0.002);
            this.noiseBurst(now, 0.065, 0.024 * weight, 'bandpass', 2000, 1.2);
          } else if (motif === 'force') {
            this.noiseBurst(now, 0.14, 0.04 * weight, 'lowpass', 560, 0.6);
            this.sweep(47, 32, now, 0.16, 0.045 * weight, 'sine');
          } else if (motif === 'chain') {
            const points = Math.min(5, e.chain?.length || 1);
            for (let i = 0; i < points; i++) {
              this.tone(
                68 + i * 3,
                now + i * 0.045,
                0.09,
                0.022 * weight,
                'triangle',
                'effects',
                0.002,
              );
            }
          } else if (motif === 'astral' || motif === 'cataclysm') {
            this.sweep(83, 38, now, 0.22, 0.043 * weight, 'sine');
            this.noiseBurst(now, 0.18, 0.036 * weight, 'bandpass', 800, 0.65);
            this.tone(72, now + 0.06, 0.23, 0.022 * weight, 'sine', 'effects', 0.004);
          } else if (['restore', 'haste', 'rally'].includes(motif)) {
            this.tone(
              motif === 'rally' ? 67 : 72,
              now,
              0.16,
              0.026 * weight,
              'sine',
              'effects',
              0.009,
            );
            this.tone(
              motif === 'haste' ? 86 : 79,
              now + 0.05,
              0.17,
              0.017 * weight,
              'sine',
              'effects',
              0.009,
            );
            this.noiseBurst(now, 0.1, 0.012 * weight, 'highpass', 3300, 0.6);
          } else if (e.class === 'paladin') {
            if (['shield', 'bash'].includes(motif)) {
              this.steelImpact(now, true, 0.9 * weight);
              this.tone(38, now, 0.13, 0.025 * weight, 'triangle', 'effects', 0.002);
            } else {
              this.tone(
                ['sanctuary', 'bastion'].includes(motif) ? 55 : 64,
                now,
                0.18,
                0.034 * weight,
                'triangle',
                'effects',
                0.004,
              );
              this.tone(76, now + 0.025, 0.21, 0.024 * weight, 'sine', 'effects', 0.006);
              this.noiseBurst(now, 0.08, 0.019 * weight, 'bandpass', 1200, 0.7);
            }
          } else if (motif === 'beam') {
            this.sweep(
              flight ? 54 : 78,
              flight ? 87 : 48,
              now,
              flight ? 0.17 : 0.1,
              0.035 * weight,
              'sine',
            );
            this.noiseBurst(now, 0.08, 0.018 * weight, 'highpass', 1900, 0.8);
          } else {
            this.sweep(flight ? 66 : 78, flight ? 82 : 57, now, 0.11, 0.028 * weight, 'sine');
            this.tone(
              slot === 6 ? 70 : 64,
              now + 0.01,
              0.1,
              0.017 * weight,
              'triangle',
              'effects',
              0.004,
            );
          }
        } finally {
          this.sourcePriority = previous;
        }
        return true;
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
  else root.PrototypeAudioHero = { install };
})(typeof window !== 'undefined' ? window : globalThis);
