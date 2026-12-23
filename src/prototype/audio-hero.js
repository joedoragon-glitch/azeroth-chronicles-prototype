/* Original procedural hero foley. Uses the existing mixer, voice pool and cleanup. */
(function (root) {
  'use strict';
  // Render each original mono layer once, at first use. Reuse the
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
    // Stagger quieter overtones so the decay remains audible after contact.
    function shimmer(ms, root, weight) {
      [1, 1.009, 1.502, 2.01].forEach((m, i) =>
        layer(ms + i * 23, 637 - 47 * i, 35, root * m, root * (m + .008), weight / (1 + .43 * i)));
    }
    // Ranger. A short wood transient and detuned string sit under feather air.
    // Keep the same materials on the heavy draw, with a slower limb rebound.
    function draw(hz, mass) {
      air(0, 52, 1, 3480, 720, .44);
      layer(0, 105, 1, 362, 124, .45 * mass);
      ring(4, hz, 270, .23, [1, 1.014, 2.02, 3.06]);
      air(11, 165, 12, 2800, 490, .29);
    }
    function reed(at, hz, length, strength) {
      layer(at, length, 18, hz * .967, hz, strength);
      layer(at + 5, length, 25, hz * 2.01, hz * 2, strength * .22);
      air(at, length, 21, hz * 3, hz * 1.4, strength * .46);
    }
    function wing(at) {
      air(at, 143, 24, 1140, 180, .56);
      air(at + 9, 91, 12, 2650, 590, .21);
    }
    function cry(at, hz) {
      layer(at, 97, 23, hz * .77, hz, .16);
      layer(at + 48, 435, 35, hz, hz * .49, .32);
      layer(at + 52, 310, 29, hz * 2.04, hz * 1.24, .068);
      air(at + 32, 332, 38, 3900, 980, .16);
    }
    switch (name) {
      case 'r:bow': draw(292,.83); break;
      case 'r:songbow': draw(367,.94); ring(34,735,334,.11); break;
      case 'r:wood': blow(0,178,.42); air(7,88,1,1640,400,.24); break;
      case 'r:resonate': ring(0,367,662,.29,[1,1.5,2.004,3]); reed(57,551,490,.1); break;
      case 'r:spool': draw(440,.8); air(16,247,27,840,3450,.33); break;
      case 'r:silk': ring(0,659,462,.22,[1,2,3]); ring(59,988,357,.16); break;
      case 'r:cut': air(0,71,1,4400,1250,.71); layer(2,171,2,1130,168,.4); blow(12,195,.48); break;
      case 'r:wing': wing(0); wing(130); break;
      case 'r:stoop': wing(0); cry(10,1670); break;
      case 'r:talon': blow(0,188,.67); air(7,153,3,3140,590,.58); break;
      case 'r:command': cry(0,1300); wing(200); wing(378); break;
      case 'r:answer': air(0,98,7,3100,644,.6); blow(32,171,.54); ring(43,880,183,.19); break;
      case 'r:pin-draw': draw(234,1); air(13,220,12,1700,225,.45); break;
      case 'r:stake': blow(0,102,.72); ring(6,293,400,.2,[1,1.06,2.8]); layer(11,290,9,185,64,.37); break;
      case 'r:volley': draw(323,1); for (const t of [15,34,62]) air(t,148,7,3600-t*22,445,.37); break;
      case 'r:mend': reed(0,440,386,.24); reed(86,659,436,.22); ring(4,1320,340,.06); break;
      case 'r:grove': wing(0); for (const [i,f] of [330,440,554,659].entries()) reed(44+i*66,f,540,.19); break;
      case 'r:dew': ring(0,880,380,.17,[1,2.004,3]); break;
      case 'r:slip': air(0,308,44,230,2580,.49); wing(94); layer(43,263,32,205,62,.44); break;
      case 'r:call': reed(0,493,237,.24); reed(107,739,387,.31); blow(0,129,.28); break;
      case 'r:pulse': draw(218,1.3); layer(70,169,3,132,68,.57); break;
      case 'r:heart': blow(0,118,.55); blow(101,89,.41); ring(23,329,275,.14); break;
      case 'r:loft': draw(247,1.22); air(20,279,58,530,3780,.6); break;
      case 'r:shower': for(let i=0;i<7;i++){air(i*29,127,8,2860+i*90,453,.39); blow(88+i*29,104+i*21,.29);} break;
      case 'r:ram': draw(172,1.45); air(18,152,18,640,170,.7); break;
      case 'r:shove': blow(0,97,.8); air(29,248,29,1500,180,.58); break;
      case 'r:leap': draw(330,.96); wing(15); air(28,293,34,370,2190,.31); break;
      case 'r:land': blow(0,121,.56); air(18,166,7,1140,240,.36); break;
      case 'r:lance': draw(215,1.25); layer(14,188,18,1670,357,.14); break;
      case 'r:through': blow(0,179,.49); air(7,142,11,3610,760,.41); break;
      case 'r:bodkin': draw(185,1.28); ring(12,774,230,.12); break;
      case 'r:split': blow(0,142,.6); ring(2,580,230,.23); ring(34,408,308,.24); air(60,208,2,3000,600,.24); break;
      case 'r:lesson': reed(0,294,660,.28); reed(112,440,585,.24); reed(211,587,614,.2); wing(0); break;
      case 'r:breath': layer(0,226,7,159,69,.4); reed(59,440,448,.18); reed(160,880,515,.13); break;
      case 'r:tension': air(0,312,63,394,1955,.45); layer(0,293,69,159,255,.26); break;
      case 'r:nock': ring(0,440,205,.17,[1,1.5,2]); air(0,59,1,2200,620,.39); break;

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
      // Mage. A detuned fifth ties the arcane spells together. Ice uses
      // inharmonic modes, stone uses short clustered, low pitched transients.
      case 'gather': air(0, 283, 120, 450, 2100, .3); layer(0, 315, 108, 215, 324, .2); break;
      case 'lift': layer(0, 213, 50, 324, 486, .25); air(0, 200, 67, 840, 2710, .25); break;
      case 'focus': ring(0, 648, 320, .31, [1, 1.505, 2.02]); break;
      case 'lost': layer(0, 124, 7, 324, 96, .22); air(0, 176, 11, 1230, 180, .37); break;
      case 'orb':
        shimmer(4, 486, .079);
        layer(0, 164, 12, 335, 633, .3);
        layer(4, 169, 13, 502, 948, .13);
        air(0, 183, 6, 1530, 530, .42);
        break;
      case 'touch': shimmer(4, 432, .12); ring(0, 432, 223, .31, [1, 1.505, 2.07]); air(0, 98, 1, 1810, 304, .57); break;
      case 'fan':
        shimmer(24, 324, .23);
        air(0, 335, 9, 2100, 260, .81);
        layer(0, 294, 4, 279, 83, .58);
        ring(22, 324, 438, .28, [1, 1.505, 2.005, 3]);
        break;
      case 'ray':
      case 'corridor': {
        const wide = name === 'corridor', d = wide ? 726 : 311;
        shimmer(26, wide ? 216 : 432, .19);
        air(0, d, 13, 3100, 790, .36);
        for (const m of [1, 1.012, 1.504]) {
          layer(0, d, 24, 219 * m, 482 * m, .21);
          if (wide) layer(19, d, 17, 162 * m, 108 * m, .16);
        }
        break;
      }
      case 'flare': ring(0, 648, 337, .36, [1, 1.505, 2.021]); blow(0, 163, .42); break;
      case 'iceNeedle':
        air(0, 280, 11, 3700, 1280, .61);
        ring(0, 1197, 251, .22, [1, 1.46, 2.32]);
        break;
      case 'shiver':
      case 'glacier': {
        const big = name === 'glacier';
        if (big) { blow(0, 133, .83); air(21, 527, 67, 4100, 1290, .42); }
        for (let i = 0; i < (big ? 9 : 4); i++) {
          const at = 13 * i + 3 * i * i;
          ring(at, 805 + i * 541 % 940, 253, .24, [1, 1.453, 2.09]);
          air(at, 83, 1, 4280, 1020, .37);
        }
        break;
      }
      case 'flick': air(0, 87, 5, 1750, 3730, .6); layer(0, 65, 3, 870, 1410, .21); break;
      case 'cutoff':
        layer(0, 90, 2, 966, 86, .62);
        air(0, 61, 1, 3650, 270, .74);
        ring(13, 513, 89, .35, [1, 1.31, 2.2]);
        break;
      case 'hush':
        shimmer(45, 216, .21);
        air(0, 412, 34, 2390, 105, .64);
        for (const f of [324, 328, 486]) layer(0, 613, 14, f, f * .51, .24);
        break;
      case 'rift':
        air(0, 226, 14, 890, 2030, .46);
        layer(0, 245, 8, 531, 395, .34);
        layer(0, 211, 12, 517, 670, .21);
        break;
      case 'crack':
      case 'fault':
      case 'nova': {
        const nova = name === 'nova', small = name === 'crack';
        blow(0, small ? 212 : 111, .62);
        for (let i = 0; i < (small ? 2 : 5); i++) {
          air(i * 27, 107, 1, 3640 - i * 500, 460, .6);
          ring(i * 27, 410 + i * 97, 325, .18, [1, 1.36, 2.68]);
        }
        if (!small) shimmer(73, nova ? 216 : 342, .19);
        if (nova) {
          layer(0, 741, 9, 183, 39, .75);
          air(36, 856, 81, 1360, 135, .92);
          ring(33, 216, 907, .41, [1, 1.505, 2.01, 3]);
        }
        break;
      }
      case 'inward':
        air(0, 360, 164, 240, 2480, .7);
        layer(0, 296, 156, 107, 444, .43);
        blow(157, 131, .81);
        break;
      case 'outward':
        blow(0, 137, .75);
        air(0, 513, 10, 2850, 217, 1);
        layer(2, 368, 12, 427, 71, .43);
        break;
      case 'strata':
        air(0, 593, 34, 334, 74, 1.21);
        layer(7, 443, 27, 151, 51, .48);
        blow(0, 109, .9);
        for (let i = 0; i < 7; i++) {
          const at = i * 14 + i * i * 3;
          air(at, 145, 2, 510 + i * 251 % 1300, 170, .64);
          layer(at, 99, 1, 180 + i * 101 % 170, 60, .46);
        }
        break;
      case 'collapse':
        shimmer(89, 162, .24);
        layer(0, 206, 7, 654, 79, .5);
        air(0, 191, 73, 1900, 248, .63);
        blow(74, 89, 1);
        ring(87, 162, 552, .33, [1, 1.505, 2.005, 3]);
        break;
      case 'spark':
      case 'thunder':
        // Uneven electrical arcs and a low, resonant discharge beneath the snap.
        layer(0, 198, 3, 183, 63, .43);
        layer(21, 226, 9, 522, 118, .18);
        for (let i = 0; i < 9; i++) {
          air(i * i * 3, 23, 1, i % 2 ? 3930 : 1490, 221, .73 / (1 + i * .14));
          layer(i * i * 3, 13, 1, 1600 - 89 * i, 104, .36);
        }
        if (name === 'thunder') { air(16, 636, 54, 510, 90, 1.25); blow(0, 107, .73); }
        break;
      case 'bubble':
      case 'current':
      case 'torrent': {
        const sphere = name === 'bubble', wide = name === 'torrent';
        air(0, sphere ? 578 : wide ? 428 : 297, sphere ? 69 : 5, sphere ? 630 : 3530, 415, .73);
        if (wide) air(15, 507, 14, 946, 250, .92);
        for (let i = 0; i < 8; i++) {
          const f = 279 + i * 307 % 681;
          layer(i * (sphere ? 43 : 20), 80, 3, f, f * 1.51, sphere ? .26 : .13);
        }
        break;
      }
      default: throw Error('Unknown hero layer ' + name);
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
  // One sound per physical gesture. A volley shares a release, a pierce
  // articulates each contact and a missed shot never plays a landed strike.
  function ranger(audio, e) {
    const ctx = audio.ctx, now = ctx.currentTime;
    const quiet = now - audio.lastWarning < .4 ? .4 : 1;
    function play(name, level = 1) {
      if (audio.voices.size > 38 || !audio.reserveVoice(1) ||
          !audio.allowSfx('ranger:' + name, now, name === 'through' ? .018 : name === 'shower' ? .22 : .065)) return;
      const cache = audio.rangerBuffers ??= new Map();
      if (!cache.has(name)) cache.set(name, forge(ctx, name === 'cancel' ? name : 'r:' + name));
      const osc = ctx.createBufferSource(), gain = ctx.createGain();
      osc.buffer = cache.get(name);
      gain.gain.value = level * quiet;
      if (e.pierceIndex && osc.playbackRate)
        osc.playbackRate.value = 1.1 - .055 * Math.min(6, e.pierceIndex);
      if (name === 'heart' && osc.playbackRate) osc.playbackRate.value = 1 - .19 * (e.wound || 0);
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
    switch (e.type) {
      case 'heroCharge':
        if (e.stage === 'build') play('tension', .32);
        if (e.stage === 'rise') play('tension', .19);
        if (e.stage === 'ready') play('nock', .38);
        if (e.stage === 'cancel') play('cancel', .28);
        break;
      case 'basicComboFinisher': play('resonate', .89); break;
      case 'heroProjectileFlight':
        if (e.slot === 1) play(e.silverThread ? 'spool' : e.resonant ? 'songbow' : 'bow', .76);
        if (e.slot === 2) play(e.charged ? 'volley' : 'pin-draw');
        if (e.slot === 5) play('pulse');
        if (e.slot === 6) play(e.charged ? 'leap' : 'ram');
        if (e.slot === 7) play(e.charged ? 'bodkin' : 'lance');
        break;
      case 'heroHawk':
        if (e.phase === 'launch') play(e.slot === 8 ? 'command' : 'wing');
        if (e.phase === 'impact' && e.landed !== false) play(e.slot === 8 ? 'stoop' : 'talon');
        if (e.phase === 'retaliation') play('answer', .84);
        break;
      case 'threadBind': play('silk', .78); break;
      case 'threadSnap': play('cut'); break;
      case 'shadowPin': play('stake'); break;
      case 'heroDisplace': if (e.effect === 'vault-land') play('land', .76); break;
      case 'heroSkillCast': if (e.slot === 3) play(e.charged ? 'grove' : 'mend', .82); break;
      case 'spell':
        if (e.effect === 'lingering-care') play('dew', .36);
        if (e.slot === 4) play('slip');
        if (e.slot === 8) play(e.effect === 'last-breath' ? 'breath' : 'lesson');
        break;
      case 'chargedArea':
        if (e.effect === 'companion-rally') play('call');
        if (e.effect === 'arrow-rain') play('loft');
        break;
      case 'projectileImpact':
        if (e.landed === false) break;
        if (e.effect === 'arrow-rain') play('shower');
        else if (e.armorBreak) play('split');
        else if (e.pierceIndex) play('through', .8);
        else if (e.wound != null) play('heart');
        else if (e.slot === 6 && !e.charged) play('shove');
        else if (e.slot !== 2 || e.charged) play('wood', .62);
        break;
    }
  }

  function player(audio, owner) {
    const ctx = audio.ctx, now = ctx.currentTime;
    const quiet = now - audio.lastWarning < .4 ? .4 : 1;
    return function play(name, level = 1, delay = 0) {
      if (audio.voices.size > 38 || !audio.reserveVoice(1) ||
          (!delay && !audio.allowSfx(owner + ':' + name, now, .045))) return;
      const cache = audio[owner + 'Buffers'] ??= new Map();
      if (!cache.has(name)) cache.set(name, forge(ctx, name));
      const osc = ctx.createBufferSource(), gain = ctx.createGain();
      osc.buffer = cache.get(name);
      gain.gain.value = level * quiet * (owner === 'mage' ? .62 : 1);
      osc.connect(gain);
      gain.connect(audio.buses.effects);
      const voice = { osc, gain, bus: 'effects', score: null, priority: 1 };
      audio.voices.add(voice);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
        audio.voices.delete(voice);
      };
      osc.start(now + delay);
      return true;
    };
  }

  // Sound the actual release, not the input or duplicate cast summary.
  // Relay accents share a buffer. Cap their count at the five legal contacts.
  function mage(audio, e) {
    const cast = e.type === 'heroSkillCast', area = e.type === 'chargedArea';
    let name, level = 0.84;
    if (e.type === 'heroCharge') {
      name = { build: 'gather', rise: 'lift', ready: 'focus', cancel: 'lost' }[e.stage];
      level = 0.36;
    } else if (e.type === 'basicComboFinisher') name = 'fan';
    else if (cast && e.slot === 8 && !e.charged) name = 'bubble';
    else if (e.type === 'heroSkillArea' && e.phase === 'launch') name = 'corridor';
    else if (e.type === 'heroProjectileFlight') {
      name = e.style === 'beam' ? 'ray' : [null, 'orb', 'iceNeedle', 'flick', 'rift'][e.slot];
      level = name === 'orb' ? 0.5 : 0.72;
    } else if (e.type === 'projectileImpact') {
      name = e.landed === false ? 'glance' : e.style === 'beam' ? 'flare'
        : [null, 'touch', 'shiver', 'cutoff', 'crack'][e.slot];
      level = name === 'touch' || name === 'glance' ? 0.46 : 0.79;
    } else if (e.type === 'spell' || area) {
      if (e.chain?.length) {
        name = e.water ? (area ? 'torrent' : 'current') : (area ? 'thunder' : 'spark');
        const end = e.chain[e.chain.length - 1];
        const play = player(audio, 'mage');
        if (!play(name, level)) return;
        for (let i = 1; i < Math.min(5, e.chain.length); i++)
          play(e.water ? 'current' : 'spark', 0.31, i * 0.045);
        for (let i = 1; i <= Math.min(5 - e.chain.length, end.intercepted || 0); i++)
          play(e.water ? 'current' : 'spark', 0.32, (e.chain.length - 1) * 0.045 + i * 0.075);
        return;
      }
      if (area) name = { 2: 'glacier', 3: 'hush', 4: 'fault', 5: 'outward', 8: 'nova' }[e.slot];
      else if (e.effect === 'implosion') name = 'inward';
      else if (e.effect === 'earthSurge') name = 'strata';
      else if (e.effect === 'compression') name = 'collapse';
    }
    if (name) player(audio, 'mage')(name, level);
  }

  function paladin(audio, e) {
    const play = player(audio, 'paladin');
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
        const mageFinish = e.class === 'mage' && e.type === 'basicComboFinisher';
        const pcm = e.class === 'mage' && this.ctx?.createBuffer &&
          this.ctx.createBufferSource && this.ctx.createGain;
        const resonant = e.class === 'ranger' && e.type === 'basicComboFinisher';
        if (!finisher && !resonant && !(mageFinish && pcm) && !art?.owns(e)) return false;
        if (
          !this.ctx ||
          this.paused ||
          this.settings.muted ||
          this.ctx.state !== 'running' ||
          !this.mixLevel('effects')
        )
          return true;
        if (pcm && (mageFinish || (e.slot >= 1 && e.slot <= 8))) {
          mage(this, e);
          return true;
        }
        // Preserve legacy unnumbered event bindings and the lightweight
        // oscillator path on contexts without PCM source support.
        if (e.class === 'paladin' && (finisher || (e.slot >= 1 && e.slot <= 8)) &&
            this.ctx.createBuffer && this.ctx.createBufferSource && this.ctx.createGain) {
          if (!finisher) paladin(this, e);
          return true;
        }
        if (e.class === 'ranger' && (resonant || (e.slot >= 1 && e.slot <= 8)) &&
            this.ctx.createBuffer && this.ctx.createBufferSource && this.ctx.createGain && this.buses?.effects) {
          ranger(this, e);
          return true;
        }
        if (finisher || resonant) return false;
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
        const sphere = e.class === 'mage' && slot === 8 && !event.charged;
        if (cast && !sphere && !(event.charged || (e.class === 'ranger' && slot === 3))) return true;
        if (cast && e.water) return true; // The actual jet owns the sound.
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
          if (sphere || (area && e.water)) {
            if (sphere) {
              this.noiseBurst(now, 0.34, 0.034 * quiet, 'bandpass', 760, 1.3);
              this.sweep(48, 68, now, 0.29, 0.032 * quiet, 'sine');
              this.sweep(65, 80, now + 0.08, 0.18, 0.016 * quiet, 'sine');
            } else {
              const length = event.charged ? 0.34 : 0.23;
              this.noiseBurst(now, length, 0.055 * weight, 'bandpass', 2200, 0.65);
              this.sweep(75, 44, now, length, 0.032 * weight, 'triangle');
              this.noiseBurst(now + 0.06, length, 0.035 * weight, 'lowpass', 830, 0.9);
            }
            return true;
          }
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
              if (slot === 2) this.sweep(76, 83, now, 0.065, 0.018 * weight, 'sine');
              if (slot === 6) this.noiseBurst(now, 0.105, 0.03 * weight, 'bandpass', 580, 0.9);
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
