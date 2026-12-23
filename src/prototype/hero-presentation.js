/* Hero presentation catalog and Canvas art. No simulation writes, timers or assets. */
(function (root) {
  'use strict';
  const C =
    typeof module !== 'undefined' ? require('./combat-visuals.js') : root.PrototypeCombatVisuals;
  const palettes = {
    water: ['#6adff8', '#e3ffff'],
    earth: ['#c59360', '#f7d99f'],
    steel: ['#d4e3eb', '#7798b1'],
    holy: ['#f4d690', '#fff0be'],
    frost: ['#a7e2ed', '#e2fbff'],
    arcane: ['#ba9ee9', '#e3ceff'],
    force: ['#86d5db', '#ccf3f0'],
    arrow: ['#d5c29a', '#f0e4c8'],
    nature: ['#a9ce96', '#daebbd'],
    jingle: ['#d5a15d', '#fff0bd'],
    song: ['#a987c7', '#e7caee'],
  };
  // One row per slot, tap/charged pairs: name, silhouette, material.
  const catalog = {
    paladin: [
      [
        ['Radiant Strike', 'lance', 'holy'],
        ['Radiant Cross', 'holy-cross', 'holy'],
      ],
      [
        ['Sundering Strike', 'sunder', 'holy'],
        ['Holy Cleave', 'cleave', 'holy'],
      ],
      [
        ['Shield Stance', 'shield', 'steel'],
        ['Shield Bash', 'bash', 'steel'],
      ],
      [
        ['Judgment', 'judgment', 'holy'],
        ['Grand Judgment', 'judgment', 'holy'],
      ],
      [
        ['Holy Area', 'consecrate', 'holy'],
        ['Consecrated Wave', 'consecrate', 'holy'],
      ],
      [
        ['Vanguard Rush', 'rush', 'steel'],
        ['Vanguard Impact', 'bash', 'holy'],
      ],
      [
        ['Holy Assault', 'oath', 'holy'],
        ['Oath Strike', 'oath', 'holy'],
      ],
      [
        ['Sanctuary Oath', 'sanctuary', 'holy'],
        ['Last Bastion', 'bastion', 'holy'],
      ],
    ],
    mage: [
      [
        ['Arcane Beam', 'beam', 'arcane'],
        ['Wide Arcane Beam', 'wide-beam', 'arcane'],
      ],
      [
        ['Frost Bolt', 'ice', 'frost'],
        ['Frost Burst', 'ice', 'frost'],
      ],
      [
        ['Spell Interrupt', 'interrupt', 'arcane'],
        ['Silence Field', 'silence', 'arcane'],
      ],
      [
        ['Arcane Fracture', 'fracture', 'arcane'],
        ['Arcane Rupture', 'fracture', 'arcane'],
      ],
      [
        ['Implosion', 'force', 'force'],
        ['Force Wave', 'force', 'force'],
      ],
      [
        ['Earth Surge', 'earth', 'earth'],
        ['Arcane Compression', 'fracture', 'arcane'],
      ],
      [
        ['Arcane Chain', 'chain', 'arcane'],
        ['Arcane Chainstorm', 'chain', 'arcane'],
      ],
      [
        ['Waterball', 'waterball', 'water'],
        ['Arcane Cataclysm', 'cataclysm', 'arcane'],
      ],
    ],
    rogue: [
      [['Ding and Sting', 'jingle', 'jingle'], ['Raise a Racket', 'jingle', 'song']],
      [['Lead Feet', 'jingle', 'jingle'], ["Can't Dance", 'jingle', 'song']],
      [['Beat Breaker', 'jingle', 'jingle'], ['Shut the Band Up', 'jingle', 'song']],
      [['Sour Note', 'jingle', 'jingle'], ['Rotten Chorus', 'jingle', 'song']],
      [['Sticky Shuffle', 'jingle', 'jingle'], ['Briar Boogie', 'jingle', 'song']],
      [['Stolen Beat', 'jingle', 'jingle'], ['Time Out', 'jingle', 'song']],
      [['Wrong Foot', 'jingle', 'jingle'], ['Panic Party', 'jingle', 'song']],
      [['Bad Bell Day', 'jingle', 'jingle'], ['Last Laugh', 'jingle', 'song']],
    ],
    ranger: [
      [
        ['Rapid Arrows', 'arrow', 'arrow'],
        ['Hawk Interception', 'hawk', 'nature'],
      ],
      [
        ['Pinning Shot', 'pin', 'arrow'],
        ['Pinning Volley', 'pin', 'arrow'],
      ],
      [
        ['Self-Heal', 'restore', 'nature'],
        ['Party Heal', 'restore', 'nature'],
      ],
      [
        ['Movement Haste', 'haste', 'nature'],
        ['Companion Rally', 'rally', 'nature'],
      ],
      [
        ['Arrow Volley', 'volley', 'arrow'],
        ['Arrow Rain', 'volley', 'arrow'],
      ],
      [
        ['Repelling Shot', 'repel', 'arrow'],
        ['Repelling Volley', 'repel', 'arrow'],
      ],
      [
        ['Piercing Arrow', 'pierce', 'arrow'],
        ['Charged Piercing Arrow', 'pierce', 'arrow'],
      ],
      [
        ["Hunter's Salvo", 'hunt', 'arrow'],
        ['Grand Hunt', 'hunt', 'arrow'],
      ],
    ],
  };
  function profile(e) {
    if (e.class === 'mage' && e.slot === 7 && e.water)
      return { name: e.charged ? 'Abyssal Torrent' : 'Razor Current',
        motif: 'jet', material: 'water', colors: palettes.water };
    // Automatic combo receipts are their own basic attack, not the promoted
    // normal Tap skill. Keep original sword/orb/bow silhouettes and foley.
    if ((e.slot || 1) === 1 && (e.automaticBasic || e.combo) && !e.charged) {
      const basics = {
        paladin: ['Sword Combo', 'slash', 'steel'],
        mage: ['Arcane Combo', 'orb', 'arcane'],
        ranger: ['Bow Combo', 'arrow', 'arrow'],
        rogue: ['Jingle Bell Combo', 'jingle', 'jingle'],
      };
      const row = basics[e.class];
      if (row) return { name: row[0], motif: row[1], material: row[2], colors: palettes[row[2]] };
    }
    const row = catalog[e.class]?.[(e.slot || 1) - 1]?.[e.charged ? 1 : 0];
    return row ? { name: row[0], motif: row[1], material: row[2], colors: palettes[row[2]] } : null;
  }
  function isHero(e) {
    return (
      e.actor === 'hero' ||
      e.source === 'hero' ||
      (e.type === 'chargedArea' && !e.companion && !!catalog[e.class])
    );
  }
  const legacyTypes = new Set([
    'spell',
    'melee',
    'swing',
    'projectileLaunch',
    'projectileImpact',
    'charged',
    'chargedArea',
  ]);
  function owns(e) {
    return (
      [
        'heroSkillCast',
        'heroProjectileFlight',
        'heroCharge',
        'heroDisplace',
        'heroSkillArea',
        'heroHawk',
        'hawkRetreatInterrupted',
        'skill1Tap',
      ].includes(e.type) ||
      (e.class === 'rogue' &&
        ['rogueBellBasic', 'rogueBellSkill1', 'rogueBellPerformance'].includes(e.type)) ||
      (isHero(e) && legacyTypes.has(e.type))
    );
  }
  function queue(events, push) {
    for (const original of events) {
      if (!owns(original)) continue;
      const e = {
          ...original,
          charged:
            original.charged ||
            (original.slot === 1 && ['heroSkillArea', 'heroHawk'].includes(original.type)) ||
            original.type === 'chargedArea' ||
            original.type === 'heroCharge' ||
            (original.class === 'rogue' && original.form === 'charged'),
        },
        p = profile(e);
      if (!p) continue;
      const emit = (stage, life, extra = {}) =>
        push({ ...e, ...extra, stage, ...p }, 'heroSkill', life, 4);
      // Frost Burst also emits a legacy spell receipt at the same instant.
      if (e.class === 'mage' && e.type === 'spell' && e.slot === 2 && e.charged) continue;
      if (e.class === 'rogue' && e.type === 'rogueBellBasic') {
        // A landed basic releases one self-centered visible pulse, not a
        // distant target impact or one separate VFX per splash victim.
        emit('cast', 0.24);
        if (e.landed && Number.isFinite(e.radius) && e.radius > 0)
          emit('area', e.combo === 3 ? 0.34 : 0.26, { charged: e.combo === 3 });
      } else if (e.class === 'rogue' &&
        ['rogueBellSkill1', 'rogueBellPerformance'].includes(e.type)) {
        // One bounded circle per lawful release; no per-contact effects.
        emit('area', e.charged ? 0.54 : 0.38);
      } else if (e.type === 'heroSkillArea' && e.slot === 1) {
        // Completion documents real impacts but must not restart the visual.
        if (e.phase !== 'complete')
          emit(
            e.class === 'paladin' ? 'skill1-cross' : 'skill1-wide-beam',
            e.class === 'paladin' ? 0.36 : (e.travelSeconds || 0.625) + 0.08,
          );
      }
      else if (e.type === 'heroHawk' && e.slot === 1)
        emit('skill1-hawk-' + e.phase, e.phase === 'flight' ? 0.13 : 0.28);
      else if (e.type === 'hawkRetreatInterrupted') {
        // Contact already shows the interruption marker; avoid duplicate flashes.
      } else if (e.type === 'skill1Tap') {
        // Prior charged projectile now carries its own normal launch/contact.
      } else if (e.type === 'heroSkillCast') {
        // Slot 1 tap launches a real projectile; only its automatic form
        // is a direct sword attack. Other charged shapes own their geometry.
        const directMelee = e.class === 'paladin' && !e.charged &&
          (e.automaticBasic || [2, 6].includes(e.slot));
        const swing = directMelee && events.find((f) =>
          f.type === 'swing' && f.actor === 'hero' && f.slot === e.slot &&
          f.x === e.x && f.y === e.y && f.targetX === e.targetX && f.targetY === e.targetY);
        emit('cast', directMelee ? 0.32 : e.charged ? 0.3 : 0.22,
          directMelee ? { directMelee: true, combo: swing?.combo || 0 } : {});
      }
      else if (e.type === 'heroCharge' && e.stage === 'cancel') emit('cancel', 0.18);
      else if (e.type === 'heroDisplace') emit('displace', 0.22);
      else if (e.type === 'heroProjectileFlight') emit('launch', 0.12);
      else if (e.type === 'projectileImpact')
        emit('impact', e.landed === false ? 0.12 : e.charged ? 0.36 : 0.24);
      else if (e.type === 'melee') emit('impact', 0.25);
      else if (e.chain) emit('chain', 0.38 + e.chain.length * 0.04);
      else if (e.type === 'chargedArea' || e.type === 'spell') {
        if (e.effect === 'shield-lowered') emit('cancel', 0.18);
        else if (e.projectileVolley && e.class === 'ranger') {
          // Only the physical arrow objects may travel and announce contact.
          // Never display pre-hit or detached full-corridor decorative arrows.
          emit('cast', 0.16);
        } else emit(e.radius || e.shape ? 'area' : 'impact', e.slot === 8 ? 0.65 : 0.45);
      }
    }
  }
  function line(ctx, a, b) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  function glyph(ctx, x, y, motif, size = 10) {
    ctx.beginPath();
    if (motif === 'white-flag') {
      ctx.moveTo(x - size, y + size * 1.3);
      ctx.lineTo(x - size, y - size);
      ctx.lineTo(x + size * 1.2, y - size);
      ctx.lineTo(x + size * 1.2, y + size * 0.25);
      ctx.lineTo(x - size, y + size * 0.25);
    } else if (motif === 'vault') {
      for (const side of [-1, 1]) {
        ctx.moveTo(x + size * side * 0.8, y + size * 0.8);
        ctx.quadraticCurveTo(x + size * side, y - size * 0.55, x, y - size);
      }
    } else if (motif === 'oath-blade') {
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
      ctx.moveTo(x - size * 0.7, y - size * 0.4);
      ctx.lineTo(x + size * 0.7, y - size * 0.4);
    } else if (motif === 'cleave-edge') {
      ctx.moveTo(x - size, y + size * 0.4);
      ctx.quadraticCurveTo(x, y - size * 1.6, x + size, y - size * 0.2);
      ctx.quadraticCurveTo(x, y - size * 0.7, x - size, y + size * 0.4);
    } else if (['shield', 'bash', 'sanctuary', 'bastion'].includes(motif)) {
      ctx.moveTo(x - size * 0.7, y - size);
      ctx.lineTo(x + size * 0.7, y - size);
      ctx.lineTo(x + size * 0.6, y);
      ctx.lineTo(x, y + size * 0.8);
      ctx.lineTo(x - size * 0.6, y);
      ctx.closePath();
    } else if (motif === 'jingle') {
      // Round, slotted handheld jingle bell with its suspension eye and
      // internal rattle. Not a hanging/conical church or handbell silhouette.
      ctx.moveTo(x + size * 0.2, y - size * 0.7);
      ctx.arc(x, y - size * 0.7, size * 0.2, 0, Math.PI * 2);
      ctx.moveTo(x + size * 0.78, y + size * 0.12);
      ctx.arc(x, y + size * 0.12, size * 0.78, 0, Math.PI * 2);
      ctx.moveTo(x - size * 0.53, y - size * 0.02);
      ctx.quadraticCurveTo(x, y + size * 0.28, x + size * 0.53, y - size * 0.02);
      ctx.moveTo(x, y - size * 0.48);
      ctx.lineTo(x, y + size * 0.6);
      ctx.moveTo(x + size * 0.13, y + size * 0.57);
      ctx.arc(x, y + size * 0.57, size * 0.13, 0, Math.PI * 2);
    } else if (motif === 'holy-cross') {
      ctx.moveTo(x - size, y);
      ctx.lineTo(x + size, y);
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
      ctx.moveTo(x - size * 0.38, y - size * 0.36);
      ctx.lineTo(x + size * 0.38, y + size * 0.36);
      ctx.moveTo(x - size * 0.38, y + size * 0.36);
      ctx.lineTo(x + size * 0.38, y - size * 0.36);
    } else if (motif === 'wide-beam') {
      ctx.moveTo(x - size * 0.9, y - size * 0.65);
      ctx.lineTo(x + size * 0.9, y - size * 0.32);
      ctx.moveTo(x - size * 0.9, y + size * 0.65);
      ctx.lineTo(x + size * 0.9, y + size * 0.32);
      ctx.moveTo(x - size * 0.9, y);
      ctx.lineTo(x + size * 0.9, y);
    } else if (motif === 'hawk') {
      ctx.moveTo(x + size, y);
      ctx.lineTo(x + size * 0.25, y - size * 0.12);
      ctx.lineTo(x - size * 0.65, y - size);
      ctx.lineTo(x - size * 0.37, y - size * 0.18);
      ctx.lineTo(x - size * 0.75, y);
      ctx.lineTo(x - size * 0.37, y + size * 0.18);
      ctx.lineTo(x - size * 0.65, y + size);
      ctx.lineTo(x + size * 0.25, y + size * 0.12);
      ctx.closePath();
    } else if (motif === 'restore') {
      ctx.moveTo(x - size, y);
      ctx.lineTo(x + size, y);
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
    } else if (['oath', 'judgment', 'lance'].includes(motif)) {
      ctx.moveTo(x, y - size * 1.4);
      ctx.lineTo(x + size * 0.22, y - size * 0.4);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.22, y - size * 0.4);
      ctx.closePath();
      ctx.moveTo(x - size * 0.6, y + size * 0.3);
      ctx.lineTo(x + size * 0.6, y + size * 0.3);
    } else if (['astral', 'cataclysm'].includes(motif)) {
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          r = size * (j % 2 ? 0.35 : 1);
        j ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.moveTo(x + r, y);
      }
      ctx.closePath();
      if (motif === 'cataclysm') {
        ctx.moveTo(x - size * 0.9, y - size * 0.9);
        ctx.lineTo(x + size * 0.9, y + size * 0.9);
      }
    } else if (motif === 'force') {
      for (const side of [-1, 1]) {
        ctx.moveTo(x + side * size * 0.3, y - size);
        ctx.lineTo(x + side * size, y);
        ctx.lineTo(x + side * size * 0.3, y + size);
      }
    } else if (['pin', 'pierce'].includes(motif)) {
      ctx.moveTo(x - size, y + size * 0.7);
      ctx.lineTo(x + size, y - size * 0.7);
      ctx.lineTo(x + size * 0.3, y - size * 0.6);
      ctx.moveTo(x + size, y - size * 0.7);
      ctx.lineTo(x + size * 0.6, y);
      if (motif === 'pin') {
        ctx.moveTo(x - size, y - size * 0.5);
        ctx.lineTo(x + size, y + size * 0.5);
      }
    } else if (motif === 'consecrate') {
      ctx.moveTo(x - size, y);
      ctx.lineTo(x + size, y);
      ctx.moveTo(x, y - size);
      ctx.lineTo(x, y + size);
      ctx.moveTo(x - size * 0.5, y - size * 0.5);
      ctx.lineTo(x + size * 0.5, y + size * 0.5);
    } else if (motif === 'fracture') {
      // Jagged break: greater incoming damage.
      ctx.moveTo(x - size * 0.6, y - size);
      ctx.lineTo(x + 1, y - 2);
      ctx.lineTo(x - 3, y + 2);
      ctx.lineTo(x + size * 0.6, y + size);
    } else if (motif === 'sunder') {
      // Three descending bars: reduced outgoing damage.
      ctx.moveTo(x - size, y - size * 0.7);
      ctx.lineTo(x + size, y - size * 0.7);
      ctx.moveTo(x - size * 0.7, y);
      ctx.lineTo(x + size * 0.7, y);
      ctx.moveTo(x - size * 0.35, y + size * 0.7);
      ctx.lineTo(x + size * 0.35, y + size * 0.7);
    } else if (motif === 'wither') {
      // Broken leaf and stem: sustained harm / healing suppression.
      ctx.moveTo(x, y + size);
      ctx.quadraticCurveTo(x - size * 1.2, y, x - size * 0.4, y - size);
      ctx.quadraticCurveTo(x + size, y - size * 0.6, x, y + size);
      ctx.moveTo(x - size * 0.6, y + size);
      ctx.lineTo(x + size * 0.6, y - size);
    } else if (motif === 'dizzy') {
      for (let j = 0; j <= 28; j++) {
        const a = j * 0.46, r = size * j / 28;
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
    } else if (motif === 'concussion') {
      ctx.moveTo(x - size * 0.8, y + size);
      ctx.lineTo(x - size * 0.8, y + size * 0.2);
      ctx.quadraticCurveTo(x - size * 1.25, y - size * 0.7, x - size * 0.15, y - size * 0.75);
      ctx.quadraticCurveTo(x + size * 0.65, y - size * 0.7, x + size * 0.55, y + size * 0.1);
      ctx.lineTo(x + size * 0.8, y + size * 0.4);
      ctx.lineTo(x + size * 0.35, y + size * 0.45);
      ctx.lineTo(x + size * 0.35, y + size);
      ctx.moveTo(x + size * 0.2, y - size * 1.3);
      ctx.lineTo(x + size * 0.5, y - size * 0.75);
      ctx.lineTo(x + size * 1.15, y - size * 0.9);
      ctx.lineTo(x + size * 0.8, y - size * 0.35);
      ctx.lineTo(x + size * 1.25, y + size * 0.05);
    } else if (motif === 'interrupt' || motif === 'silence') {
      ctx.arc(x, y, size, 0.3, 2.8);
      ctx.moveTo(x - size, y - size);
      ctx.lineTo(x + size, y + size);
    } else if (motif === 'dizzy') {
      for (let i = 0; i <= 32; i++) {
        const a = i * Math.PI / 9, r = size * (0.08 + i / 35);
        ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
      }
      const sx = x + size * 0.9, sy = y - size * 0.9;
      ctx.moveTo(sx - 2, sy); ctx.lineTo(sx + 2, sy);
      ctx.moveTo(sx, sy - 2); ctx.lineTo(sx, sy + 2);
    } else if (motif === 'ice') {
      for (let j = 0; j < 3; j++) {
        const a = (j * Math.PI) / 3,
          dx = Math.cos(a) * size,
          dy = Math.sin(a) * size;
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
      }
    } else if (['haste', 'rally', 'repel'].includes(motif)) {
      for (const dx of [-4, 4]) {
        ctx.moveTo(x + dx - 3, y + size * 0.5);
        ctx.lineTo(x + dx + 2, y);
        ctx.lineTo(x + dx - 3, y - size * 0.5);
      }
    } else {
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.6, y);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.6, y);
      ctx.closePath();
    }
    ctx.stroke();
  }
  function arrow(ctx, from, to, width = 1.8) {
    const angle = Math.atan2(to.y - from.y, to.x - from.x),
      tail = { x: to.x - Math.cos(angle) * 17, y: to.y - Math.sin(angle) * 17 };
    ctx.lineWidth = width;
    line(ctx, tail, to);
    for (const side of [-1, 1])
      line(ctx, to, {
        x: to.x - Math.cos(angle + side * 0.5) * 6,
        y: to.y - Math.sin(angle + side * 0.5) * 6,
      });
    line(ctx, tail, {
      x: tail.x + Math.cos(angle + 2.5) * 5,
      y: tail.y + Math.sin(angle + 2.5) * 5,
    });
  }
  function ring(ctx, screen, center, radius) {
    C.circlePath(ctx, screen, center, radius);
    ctx.stroke();
  }
  function shards(ctx, p, progress, count, ice = false) {
    for (let j = 0; j < count; j++) {
      const angle = (j * Math.PI * 2) / count + 0.3,
        r = 7 + progress * 19,
        x = p.x + Math.cos(angle) * r,
        y = p.y + Math.sin(angle) * r * 0.6;
      if (ice) {
        ctx.beginPath();
        ctx.moveTo(x - 3, y);
        ctx.lineTo(x, y - 9);
        ctx.lineTo(x + 2, y + 2);
        ctx.closePath();
        ctx.stroke();
      } else line(ctx, { x, y }, { x: x + Math.cos(angle) * 5, y: y + Math.sin(angle) * 5 });
    }
  }
  // Alt B: Arcane Lance Helix. All curves are drawn with the same Canvas 2D
  // primitives used by the other hero VFX (including the Pixi Canvas overlay).
  // Never owns hit detection, saved state, random particles, or a new asset.
  function arcaneLanceHelix(ctx, points, width, phase, reduced, optimized, wide) {
    if (points.length < 2) return;
    const lengths = [0];
    for (let i = 1; i < points.length; i++)
      lengths.push(lengths[i - 1] + Math.hypot(
        points[i].x - points[i - 1].x, points[i].y - points[i - 1].y,
      ));
    const total = lengths[lengths.length - 1];
    if (!(total > 5) || !Number.isFinite(total)) return;
    const origin = points[0],
      amplitude = wide ? Math.max(3, Math.min(18, width * 0.55))
        : Math.max(2, Math.min(6, width * 0.65)),
      turns = Math.max(1, Math.min(3.25, total / (wide ? 145 : 125))),
      // Preserve the recognized double helix and runes in Optimization Mode.
      samples = reduced ? 0 : 18,
      diamonds = reduced ? 0 : (wide ? 4 : 3);
    // Samples move monotonically along the REAL rendered path. This retains
    // the ordinary homing bend and the charged beam's wall-clipped head.
    let segment = 1;
    const sample = (distance) => {
      while (segment < lengths.length - 1 && lengths[segment] < distance)
        segment++;
      const before = points[segment - 1], after = points[segment],
        length = Math.max(0.0001, lengths[segment] - lengths[segment - 1]),
        fraction = Math.max(0, Math.min(1, (distance - lengths[segment - 1]) / length));
      return {
        x: before.x + (after.x - before.x) * fraction,
        y: before.y + (after.y - before.y) * fraction,
        nx: -(after.y - before.y) / length,
        ny: (after.x - before.x) / length,
      };
    };
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (samples) {
      for (const side of [-1, 1]) {
        segment = 1;
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const t = i / samples,
            center = sample(t * total),
            // Opposing strands wind around the core; they cannot widen
            // the actual charged hit corridor.
            wave = side * Math.sin(t * turns * Math.PI * 2 + phase)
              * amplitude * Math.sin(Math.PI * t),
            x = center.x + center.nx * wave,
            y = center.y + center.ny * wave;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = side < 0 ? '#bb8af5' : '#e3b5ff';
        ctx.globalAlpha = wide ? 0.72 : 0.67;
        ctx.lineWidth = wide ? 1.65 : 1.3;
        ctx.stroke();
      }
    }
    ctx.strokeStyle = '#eed4ff';
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 1.1;
    for (let j = 0; j < diamonds; j++) {
      segment = 1;
      const t = (j + 0.7) / (diamonds + 0.5),
        center = sample(t * total),
        offset = (j % 2 ? -1 : 1) * amplitude * 0.7,
        x = center.x + center.nx * offset,
        y = center.y + center.ny * offset,
        r = wide ? 3.8 : 2.9;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r * 0.68, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r * 0.68, y);
      ctx.closePath();
      ctx.stroke();
    }
    // An open, bounded casting sigil follows the live Mage, never the old
    // projectile launch coordinate. Reduced motion keeps this static cue.
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = '#d9aaff';
    ctx.lineWidth = wide ? 1.5 : 1.2;
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, wide ? 12 : 8, 0, Math.PI * 2);
    ctx.stroke();
    if (!reduced) {
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, wide ? 17 : 12, -0.75, Math.PI + 0.75);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Class Skill 1 physical spell geometry is supplied by simulation receipts,
  // not inferred from cosmetic particles or a separate targeting resolver.
  function skill1Signature(ctx, screen, f, reduced = false, optimized = false) {
    const age = f.max - f.life,
      fade = Math.min(1, f.life / Math.min(f.max, 0.17)),
      grow = reduced ? 1 : Math.min(1, age / 0.12);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (f.stage === 'skill1-cross') {
      const center = { x: f.x, y: f.y }, half = f.halfWidth,
        ends = Array.isArray(f.arms) && f.arms.length === 4 ? f.arms :
          Array.from({ length: 4 }, (_, j) => ({
            x: center.x + Math.cos(f.angle + j * Math.PI / 2) * f.reach,
            y: center.y + Math.sin(f.angle + j * Math.PI / 2) * f.reach,
          }));
      // Each arm follows the simulation's own clipped endpoint. Tapered gold
      // light and a narrow pale spine replace the flat rectangular plus sign.
      for (const end of ends) {
        const dx = end.x - center.x, dy = end.y - center.y, len = Math.hypot(dx, dy);
        if (!(len > 0.001 && half > 0)) continue;
        const nx = -dy / len, ny = dx / len,
          at = (t, w) => ({ x: center.x + dx * t + nx * half * w, y: center.y + dy * t + ny * half * w }),
          root = screen(center), tip = screen(end);
        ctx.save();
        C.polygon(ctx, screen, [at(0, 1), at(1, 1), at(1, -1), at(0, -1)]);
        ctx.clip();
        const wash = ctx.createLinearGradient(root.x, root.y, tip.x, tip.y);
        wash.addColorStop(0, '#efcc7838');
        wash.addColorStop(0.52, '#efcc7830');
        wash.addColorStop(1, '#efcc780c');
        ctx.fillStyle = wash; ctx.globalAlpha = fade; ctx.fill();
        const decay = reduced ? 1 : Math.max(0, f.life / f.max);
        const ribbon = (scale) => {
          const outline = [], reverse = [];
          for (let j = 0; j <= 12; j++) {
            const t = j / 12,
              w = scale * (0.32 + 0.68 * decay) * (0.04 + 0.77 * Math.sin(Math.PI * t) + 0.1 * (1 - t));
            outline.push(at(t, w)); reverse.push(at(t, -w));
          }
          C.polygon(ctx, screen, [...outline, ...reverse.reverse()]);
          ctx.fill();
        };
        ctx.globalAlpha = fade * decay * (f.pulse ? 0.55 : 0.40); ctx.fillStyle = '#dcb45f'; ribbon(0.9);
        ctx.globalAlpha = fade * (0.35 + decay * 0.5); ctx.fillStyle = '#fff0be'; ribbon(0.21);
        if (!reduced && !optimized) {
          ctx.strokeStyle = '#fff1c5'; ctx.lineWidth = 1.15;
          ctx.globalAlpha = fade * decay * 0.65;
          const tail = Math.max(0, grow - 0.35);
          for (const side of [-1, 1])
            line(ctx, screen(at(tail, side * 0.2)), screen(at(Math.min(1, grow + 0.12), side * 0.12)));
        }
        ctx.restore();
      }
    } else if (f.stage === 'skill1-wide-beam') {
      const from = { x: f.x, y: f.y },
        // Render the same advancing front that simulation uses for contact.
        // Reduced motion removes decorative shimmer, never the travel delay.
        progress = Math.min(1, age / Math.max(0.01, f.travelSeconds || 0.625)),
        to = f.simulatedFront
          ? { x: f.endX, y: f.endY }
          : {
              x: f.x + (f.endX - f.x) * progress,
              y: f.y + (f.endY - f.y) * progress,
            },
        start = screen(from),
        end = screen(to),
        shift = {
          x: from.x - f.halfWidth * Math.sin(Math.atan2(to.y - from.y, to.x - from.x)),
          y: from.y + f.halfWidth * Math.cos(Math.atan2(to.y - from.y, to.x - from.x)),
        };
      // The low-opacity wash still marks the FULL gameplay hit corridor.
      // Concentrated light and two procedural helix strands replace the old
      // solid-looking violet slab without changing width, range or contacts.
      ctx.globalAlpha = fade * 0.16;
      ctx.fillStyle = '#9368db';
      const dx = to.x - from.x,
        dy = to.y - from.y,
        len = Math.max(1, Math.hypot(dx, dy)),
        nx = (-dy / len) * f.halfWidth,
        ny = (dx / len) * f.halfWidth;
      C.polygon(ctx, screen, [
        { x: from.x + nx, y: from.y + ny },
        { x: to.x + nx, y: to.y + ny },
        { x: to.x - nx, y: to.y - ny },
        { x: from.x - nx, y: from.y - ny },
      ]);
      ctx.fill();
      ctx.translate(0, -16);
      const visibleHalfWidth = Math.hypot(
        screen(shift).x - start.x, screen(shift).y - start.y,
      );
      ctx.globalAlpha = fade * 0.35;
      ctx.strokeStyle = '#a46de7';
      ctx.lineWidth = Math.max(5, Math.min(15, visibleHalfWidth * 0.27));
      line(ctx, start, end);
      ctx.globalAlpha = fade * 0.93;
      ctx.strokeStyle = '#ead0ff';
      ctx.lineWidth = Math.max(2.4, Math.min(5.5, visibleHalfWidth * 0.095));
      line(ctx, start, end);
      ctx.strokeStyle = '#fff7ff';
      ctx.lineWidth = 1.25;
      line(ctx, start, end);
      arcaneLanceHelix(
        ctx, [start, end], visibleHalfWidth, age * 8,
        reduced, optimized, true,
      );
    } else if (f.stage.startsWith('skill1-hawk-')) {
      const p = screen(f),
        a = f.angle || 0;
      ctx.translate(p.x, p.y - 12);
      ctx.rotate(a);
      ctx.globalAlpha = fade * (f.phase === 'expire' ? 0.25 : 0.9);
      ctx.strokeStyle = f.phase === 'impact' ? '#f2ecb0' : '#d9e4ac';
      ctx.fillStyle = '#b9d29f';
      ctx.lineWidth = reduced ? 1.8 : 2.5;
      if (f.phase === 'flight' && !reduced) {
        const q = screen({ x: f.fromX ?? f.x, y: f.fromY ?? f.y });
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(q.x - p.x, q.y - p.y);
        ctx.stroke();
      }
      // Original top-down angular raptor silhouette: head, swept wings,
      // feathers and tapered tail, oriented in the actual chase direction.
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(5, -3);
      ctx.quadraticCurveTo(-4, -17, -17, -18);
      ctx.lineTo(-9, -6);
      ctx.lineTo(-14, -2);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-14, 2);
      ctx.lineTo(-9, 6);
      ctx.lineTo(-17, 18);
      ctx.quadraticCurveTo(-4, 17, 5, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (f.phase === 'impact') {
        ctx.strokeStyle = '#fff5bd';
        ctx.lineWidth = 2;
        for (const side of [-1, 1]) line(ctx, { x: 0, y: 0 }, { x: 16, y: side * 13 });
        if (f.interrupted) {
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.stroke();
          line(ctx, { x: -7, y: 12 }, { x: 8, y: -12 });
        }
      }
    }
    ctx.restore();
  }
  // Paladin art is driven by committed release, contact and displacement
  // events. A radius describes reach, never a promise that everyone was hit.
  function kiteShield(ctx, x, y, scale, turn = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(9, -8);
    ctx.quadraticCurveTo(10, 6, 0, 13);
    ctx.quadraticCurveTo(-10, 6, -9, -8);
    ctx.closePath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#152938';
    ctx.stroke();
    ctx.fillStyle = '#27608a';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#d9f6ff';
    ctx.stroke();
    ctx.fillStyle = '#83cced88';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-7, -7);
    ctx.quadraticCurveTo(-7, 5, 0, 11);
    ctx.fill();
    ctx.fillStyle = '#ffe19a';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(2, -3);
    ctx.lineTo(6, -1);
    ctx.lineTo(2, 1);
    ctx.lineTo(0, 8);
    ctx.lineTo(-2, 1);
    ctx.lineTo(-6, -1);
    ctx.lineTo(-2, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function oathBlade(ctx, x, y, length, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(length / 40, length / 40);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-3.5, -24);
    ctx.lineTo(0, -30);
    ctx.lineTo(3.5, -24);
    ctx.closePath();
    ctx.fillStyle = '#ffe59d';
    ctx.strokeStyle = '#79471e';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -29);
    ctx.lineTo(3, -24);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.quadraticCurveTo(0, -30, 9, -24);
    ctx.moveTo(0, -26);
    ctx.lineTo(0, -38);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffdd88';
    ctx.stroke();
    ctx.restore();
  }

  // Short, tapered wake along an already completed move. Close-range
  // Vanguard casts have identical endpoints and get no invented travel.
  function wake(ctx, a, b, age, width, color) {
    const dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
    if (!(length > 3)) return;
    ctx.save();
    ctx.translate(b.x, b.y - 10);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = color;
    for (const side of [-1, 1]) {
      const w = width * side;
      ctx.beginPath();
      ctx.moveTo(-length * (1 - age * 0.8), w * 0.3);
      ctx.quadraticCurveTo(-length * 0.32, w * 1.1, 0, w * 0.55);
      ctx.quadraticCurveTo(-length * 0.32, w * 0.65, -length * (1 - age * 0.8), w * 0.3);
      ctx.fill();
    }
    ctx.restore();
  }

  function paladinArea(ctx, screen, f, t, fade, reduced, optimized, facing) {
    const p = screen(f), r = f.radius || f.range, detail = !reduced && !optimized;
    const point = (angle, scale) => screen({
      x: f.x + r * scale * Math.cos(angle), y: f.y + r * scale * Math.sin(angle),
    });
    if (!(r > 0)) return;
    if (f.slot === 3 && f.shape === 'cone') {
      // A broad shield rim drives forward in the real sector. No sword sweep.
      const progress = reduced ? 1 : Math.min(1, 0.28 + t * 3);
      const q = point(f.angle, 1);
      ctx.save();
      C.polygon(ctx, screen, C.sectorPoints(f, r, f.angle, f.halfAngle));
      ctx.clip();
      ctx.globalAlpha = fade * 0.22;
      ctx.fillStyle = '#86cfff';
      ctx.fill();
      for (const s of detail ? [1, 0.84] : [1]) {
        ctx.beginPath();
        for (let i = -10; i <= 10; i++) {
          const b = point(f.angle + f.halfAngle * i / 10, s * progress);
          if (i === -10) ctx.moveTo(b.x, b.y);
          else ctx.lineTo(b.x, b.y);
        }
        ctx.globalAlpha = fade * (s === 1 ? 0.95 : 0.42);
        ctx.strokeStyle = '#c2efff';
        ctx.lineWidth = s === 1 ? 3 : 1;
        ctx.stroke();
      }
      ctx.restore();
      // Keep the shield on the arm. Only the shock front crosses the cone.
      const thrust = reduced ? 0 : Math.sin(Math.min(1, t * 2) * Math.PI);
      const side = Math.sign(q.x - p.x);
      ctx.globalAlpha = fade;
      kiteShield(ctx, p.x - facing * 15 + side * thrust * 4, p.y - 11, 1.24, side * 0.15);
      return;
    }
    ctx.globalAlpha = fade * 0.42;
    ctx.lineWidth = 1.5;
    ring(ctx, screen, f, r);
    if (f.slot === 4) {
      // Center the verdict on the chosen enemy, even on a partial block.
      // Only a confirmed hit receives the vertical strike.
      if (f.primaryLanded) {
        ctx.globalAlpha = fade;
        ctx.strokeStyle = '#fff1b4';
        ctx.lineWidth = 2.6;
        line(ctx, { x: p.x, y: p.y - 42 }, { x: p.x, y: p.y - 6 });
        ctx.lineWidth = 1.6;
        line(ctx, { x: p.x - 11, y: p.y - 26 }, { x: p.x + 11, y: p.y - 26 });
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 30, 14, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const q = point(Math.PI / 4 + i * Math.PI / 2, 0.9);
        ctx.globalAlpha = fade * 0.85;
        glyph(ctx, q.x, q.y, 'judgment', 6);
      }
    } else if (f.slot === 5) {
      // Sunlight on the ground. The outer edge appears at release, with
      // a second crest for the Weaken wave inside the same footprint.
      const petals = detail ? 12 : 8;
      const reach = reduced ? 0.84 : 0.45 + 0.5 * Math.min(1, t * 3);
      for (let i = 0; i < petals; i++) {
        const a = i * Math.PI * 2 / petals;
        const l = point(a - 0.13, 0.36), h = point(a + 0.13, 0.36);
        const tip = point(a, reach * (i % 2 ? 0.68 : 1)), root = point(a, 0.09);
        ctx.beginPath();
        ctx.moveTo(root.x, root.y);
        ctx.quadraticCurveTo(l.x, l.y, tip.x, tip.y);
        ctx.quadraticCurveTo(h.x, h.y, root.x, root.y);
        ctx.fillStyle = i % 2 ? '#ffd26e' : '#fff5bd';
        ctx.globalAlpha = fade * (i % 2 ? 0.19 : 0.34);
        ctx.fill();
      }
      if (f.charged) {
        ctx.globalAlpha = fade * 0.8;
        ctx.lineWidth = 2.4;
        ring(ctx, screen, f, r * reach);
      }
      for (const hit of f.contacts || []) {
        const q = screen(hit);
        ctx.globalAlpha = fade * 0.9;
        glyph(ctx, q.x, q.y - 12, f.charged ? 'sunder' : 'consecrate', 7);
      }
    } else if (f.slot === 6) {
      // Broken, low shock front at the arrival point. No defensive icons.
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, scale = reduced ? 1 : Math.min(1, 0.52 + t * 2.6);
        const l = point(a - 0.26, scale * 0.86), h = point(a + 0.26, scale * 0.86);
        const tip = point(a, scale);
        ctx.globalAlpha = fade * 0.85;
        ctx.fillStyle = '#ffe6a4';
        ctx.beginPath();
        ctx.moveTo(l.x, l.y);
        ctx.quadraticCurveTo(tip.x, tip.y - 9, h.x, h.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.fill();
      }
    } else if (f.slot === 7) {
      // The blade is already at contact on the first frame. In particular
      // it must not follow a pushed victim or arrive after impact damage.
      for (const contact of f.contacts || []) {
        const q = screen(contact);
        ctx.globalAlpha = fade * (1 - t * 0.46);
        oathBlade(ctx, q.x, q.y - 7, f.charged ? 42 : 32, f.charged ? 0 : -0.35);
        if (detail && f.charged) {
          ctx.globalAlpha = fade * 0.62;
          ctx.strokeStyle = '#ffe189';
          for (const side of [-1, 1])
            line(ctx, { x: q.x, y: q.y - 7 }, { x: q.x + side * 16, y: q.y - 14 });
        }
      }
    } else if (f.slot === 8) {
      // Sanctuary is a warm arch over the caster. Last Bastion adds a
      // steel-blue vaulted wall. Persistent protection is drawn per recipient.
      const lift = reduced ? 1 : Math.min(1, 0.88 + t * 0.8);
      const count = f.charged ? 5 : 1;
      for (let i = 0; i < count; i++) {
        const offset = i - (count - 1) / 2;
        const x = p.x + offset * 54, y = p.y + 5 - Math.abs(offset) * 4;
        const height = (90 - Math.abs(offset) * 17) * lift;
        const edge = offset ? '#b4deff' : '#ffe096';
        const glow = ctx.createLinearGradient(x, y - height, x, y);
        glow.addColorStop(0, edge);
        glow.addColorStop(0.7, edge + '9a');
        glow.addColorStop(1, edge + '00');
        ctx.beginPath();
        ctx.moveTo(x - 27, y);
        ctx.lineTo(x - 27, y - height * 0.55);
        ctx.quadraticCurveTo(x - 26, y - height * 0.81, x, y - height);
        ctx.quadraticCurveTo(x + 26, y - height * 0.81, x + 27, y - height * 0.55);
        ctx.lineTo(x + 27, y);
        ctx.globalAlpha = fade * 0.15;
        ctx.fillStyle = glow;
        ctx.fill();
        ctx.globalAlpha = fade * (offset ? 0.56 : 0.9);
        ctx.strokeStyle = glow;
        ctx.lineWidth = offset ? 1.5 : 2;
        ctx.stroke();
        if (detail) {
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (const side of [-1, 1]) {
            ctx.moveTo(x + 22 * side, y);
            ctx.bezierCurveTo(x + 22 * side, y - height * 0.56,
              x + 23 * side, y - height * 0.67, x, y - height + 7);
          }
          ctx.stroke();
          if (offset) glyph(ctx, x, y - height + 19, 'sanctuary', 5);
        }
      }
    }
  }

  // A projection only. Both renderer paths use the same clock and body lift.
  function waterballLift(time, reduced) {
    return 11 + (reduced ? 0 : 1.8 * Math.sin(time * 3.3));
  }
  function waterball(ctx, p, water, time, reduced, optimized) {
    if (!water) return;
    const t = reduced ? 0 : time, r = 40, lift = waterballLift(time, reduced);
    ctx.save();
    ctx.translate(p.x, p.y + 13);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 6, 0, 0, 2 * Math.PI);
    ctx.fillStyle = '#031b2b58';
    ctx.fill();
    ctx.translate(0, -30 - lift);
    ctx.lineCap = 'round';
    const skin = ctx.createRadialGradient(-6, -8, 7, 0, 0, r);
    skin.addColorStop(0, '#bcffff09');
    skin.addColorStop(0.65, '#38aee524');
    skin.addColorStop(0.88, '#087bb16a');
    skin.addColorStop(1, '#8af1ffab');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.strokeStyle = '#aff8ffde';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.clip();
    // Refracted arcs and streams of entrained bubbles hug the outer surface.
    for (let i = 0; i < (optimized ? 2 : 4); i++) {
      const a = t * (0.76 + i * 0.13) + i * 1.76;
      ctx.beginPath();
      ctx.ellipse(0, 0, r - 2, r - 6, a, 0.15, 1.65);
      ctx.strokeStyle = i % 2 ? '#117cafab' : '#c9ffffa0';
      ctx.lineWidth = 1 + (i % 2);
      ctx.stroke();
      if (optimized) continue;
      for (let j = 0; j < 4; j++) {
        const angle = a + j * 0.16, d = r - 5 - (j * 7 + i) % 10;
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * d, Math.sin(angle) * d, j === 0 ? 1.65 : 0.85, 0, Math.PI * 2);
        ctx.fillStyle = '#d4fbffcb';
        ctx.fill();
      }
    }
    ctx.beginPath();
    ctx.ellipse(-21, -26, 10, 3.2, -0.62, 0, Math.PI * 2);
    ctx.fillStyle = '#edffffdc';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r - 3, 0.41, 1.26);
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#ecffffbc';
    ctx.stroke();
    const age = time - water.rippleAt;
    if (!reduced && age >= 0 && age < 0.29) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r - 1, 5 + age * 112, -0.26, 0, Math.PI * 2);
      ctx.strokeStyle = '#edffff';
      ctx.globalAlpha = 1 - age / 0.29;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
  // Mage signatures use the simulation's centers and paths. Only fragments
  // leave the ground plane. No extra particles persist between frames.
  function ink(ctx, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function spark(ctx, x, y, r, tint, turn = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.quadraticCurveTo(-1, -1, 0, -r * 0.72);
    ctx.quadraticCurveTo(1, -1, r, 0);
    ctx.quadraticCurveTo(1, 1, 0, r * 0.72);
    ctx.quadraticCurveTo(-1, 1, -r, 0);
    ctx.fillStyle = tint;
    ctx.fill();
    ctx.restore();
  }
  function splinter(ctx, x, y, angle, size, stone = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    const tip = stone ? 0.73 : 1;
    ctx.beginPath();
    ctx.moveTo(-0.32, 0);
    ctx.lineTo(-0.26, -0.61);
    ctx.lineTo(0.13, -1);
    ctx.lineTo(0.33, -tip * 0.65);
    ctx.lineTo(0.25, -0.08);
    ctx.closePath();
    ctx.fillStyle = stone ? '#714337' : '#2865a4';
    ctx.fill();
    ink(ctx, stone ? '#482e27' : '#bcfbff', 1.1 / size);
    ctx.beginPath();
    ctx.moveTo(-0.32, 0);
    ctx.lineTo(-0.26, -0.61);
    ctx.lineTo(0.13, -1);
    ctx.lineTo(0, -0.38);
    ctx.fillStyle = stone ? '#ca8351' : '#62dfff';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.26, -0.61);
    ctx.lineTo(0.13, -1);
    ctx.lineTo(0.33, -tip * 0.65);
    ctx.lineTo(0, -0.38);
    ctx.fillStyle = stone ? '#ffe09a' : '#edffff';
    ctx.fill();
    ctx.restore();
  }
  function mageMissile(ctx, p, reduced) {
    const frost = p.slot === 2, cut = p.slot === 3, crack = p.slot === 4;
    const tint = frost ? '#5aeaff' : cut ? '#ffe393' : crack ? '#f384ea' : '#bd90ff';
    const r = p.combo === 3 ? 10 : p.combo === 2 ? 8 : 7;
    if (!reduced) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-13, side * r, -r * 4, side * 2);
        ctx.quadraticCurveTo(-14, side * 2, 0, 0);
        ctx.fillStyle = tint + 'bd';
        ctx.fill();
      }
      spark(ctx, -21, -4, 3, '#fff6ff');
    }
    if (frost) splinter(ctx, -13, 0, Math.PI / 2, 25);
    else if (cut || crack) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-12, side * 8);
        ctx.lineTo(cut ? 4 : -4, side * 3);
        ctx.lineTo(10, 0);
        ink(ctx, tint, 5);
        ink(ctx, '#fffbe8', 1.6);
      }
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#7247c6';
      ctx.fill();
      ink(ctx, tint, 2);
      spark(ctx, 0, 0, r + 2, '#fff6ff', 0.25);
    }
  }
  function discharge(ctx, a, b, age, charged, reduced, optimized) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (len < 1) return;
    ctx.save();
    ctx.translate(a.x, a.y - 16);
    ctx.rotate(Math.atan2(dy, dx));
    const phase = reduced ? 0 : Math.floor(age * 11) + Math.floor(len) % 7;
    const n = optimized || reduced ? 7 : 13;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 1; i < n; i++) {
      const u = i / n, x = len * u;
      const y = Math.sin(phase * 3 + i * 14.37) * Math.min(len * 0.09, charged ? 12 : 8)
        * (i % 2 ? 1 : -0.65);
      ctx.lineTo(x, y);
      if (charged && !reduced && !optimized && (i === 3 || i === 9)) {
        ctx.lineTo(x + 9, y * 1.6);
        ctx.lineTo(x + 7, y * 2);
        ctx.lineTo(x + 19, y * 2.4);
        ctx.moveTo(x, y);
      }
    }
    ctx.lineTo(len, 0);
    if (!optimized) ink(ctx, '#7750ef57', charged ? 15 : 9);
    ink(ctx, charged ? '#997aff' : '#709aff', charged ? 6 : 4);
    ink(ctx, '#f7fcff', charged ? 2.6 : 1.6);
    ctx.restore();
  }
  function mageArt(ctx, screen, f, p, t, reduced, optimized) {
    const tau = Math.PI * 2, n = reduced ? 4 : optimized ? 7 : 12;
    const bloom = 1 - (1 - t) ** 3, r = f.radius || 0;
    const at = (a, d) => screen({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d });
    if (f.stage === 'displace') {
      const a = screen({ x: f.fromX, y: f.fromY });
      if (!reduced) {
        ctx.beginPath();
        ctx.moveTo(a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t - 9);
        ctx.quadraticCurveTo((a.x + p.x) / 2, (a.y + p.y) / 2 - 21, p.x, p.y - 9);
        ink(ctx, '#75ebec75', 8);
        ink(ctx, '#dcffff', 1.7);
      }
      return true;
    }
    if (f.stage === 'cast' && f.slot === 6 && !f.charged) {
      const a = screen({ x: f.fromX, y: f.fromY });
      const dx = p.x - a.x, dy = p.y - a.y;
      if (!reduced && Math.hypot(dx, dy) > 8) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(a.x + dx * 0.6, a.y + dy * 0.6 + 10, p.x, p.y);
        ink(ctx, '#743f28a1', 16);
        ink(ctx, '#ffcc82', 3);
        for (let i = 1; i < n; i++) {
          const u = i / n;
          splinter(ctx, a.x + dx * u, a.y + dy * u + (i % 3) * 3,
            Math.atan2(dy, dx) + 0.72, 5 + u * 13, true);
        }
      }
      for (let i = -1; i <= 1; i++)
        splinter(ctx, p.x + i * 13, p.y + 11, 1.25 + i * 0.24, 17, true);
      return true;
    }
    if (f.stage === 'cast' && f.motif === 'waterball') {
      if (!reduced) for (let i = 0; i < n; i++) {
        const a = i * tau / n, x = p.x + Math.cos(a) * 39;
        ctx.beginPath();
        ctx.moveTo(x, p.y + Math.sin(a) * 8);
        ctx.quadraticCurveTo(x * 2 - p.x, p.y - 43 * bloom, p.x + 21 * Math.cos(a), p.y - 58 * bloom);
        ink(ctx, '#93efffa8', 2);
      }
      return true;
    }
    if (f.stage === 'impact' && f.landed !== false) {
      const crush = f.effect === 'compression', frost = f.slot === 2;
      const x = p.x, y = p.y - 16;
      if (crush) {
        const size = 8 + 27 * (1 - Math.min(t * 2.4, 1));
        for (let i = 0; i < 3; i++) {
          const a = i * tau / 3 + t * 3;
          ctx.beginPath();
          ctx.arc(x, y, size, a, a + 1.54);
          ink(ctx, '#52278fd9', 9);
          ink(ctx, '#ef9aff', 4);
          ink(ctx, '#fff4ff', 1.3);
        }
        spark(ctx, x, y, 14 + 27 * Math.sin(t * Math.PI), '#fff5ff', -0.29);
      } else if (f.slot === 3) {
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(x + side * (7 + t * 13), y - 17);
          ctx.lineTo(x - side * 4, y);
          ctx.lineTo(x + side * 12, y + 12);
          ink(ctx, '#6836aa', 6);
          ink(ctx, '#ffedac', 2.5);
        }
      } else if (f.slot === 4) {
        for (let i = 0; i < 5; i++) {
          const a = tau * i / 5;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.cos(a + 0.5) * 11, y + Math.sin(a + 0.5) * 11);
          ctx.lineTo(x + Math.cos(a) * 31 * bloom, y + Math.sin(a) * 31 * bloom);
          ink(ctx, '#621b82', 5);
          ink(ctx, '#ffbbfb', 2);
        }
      } else {
        spark(ctx, x, y, (f.style === 'beam' ? 28 : 17) * (1 - t * 0.5), '#fffaff', 0.4);
      }
      if (!reduced) for (let i = 0; i < n; i++) {
        const a = tau * i / n, d = (i % 2 ? 30 : 19) * bloom;
        const u = x + d * Math.cos(a), v = y + d * Math.sin(a) + 14 * t * t;
        if (frost) splinter(ctx, u, v, a + 1.57, 6 + i % 5);
        else spark(ctx, u, v, 3.5, f.slot === 3 ? '#ffeca5' : '#f4bfff', a);
      }
      return true;
    }
    if (f.stage !== 'area' || !r) return false;
    if (f.effect === 'earthSurge') {
      const fan = optimized || reduced ? 5 : 9;
      for (let i = 0; i < fan; i++) {
        const a = f.angle + f.halfAngle * (2 * i / (fan - 1) - 1) * 0.94;
        const q = at(a, r * bloom * (i % 2 ? 0.58 : 0.91));
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ink(ctx, '#643f2eaa', 7);
        ink(ctx, '#ffd180', 2);
        splinter(ctx, q.x, q.y, Math.atan2(q.y - p.y, q.x - p.x) + 0.93,
          (i % 2 ? 17 : 27) * (1 - t * 0.48), true);
      }
      return true;
    }
    if (![2, 3, 4, 5, 8].includes(f.slot)) return false;
    const frost = f.slot === 2, force = f.slot === 5, seal = f.slot === 3;
    const star = f.slot === 8, inward = f.effect === 'implosion';
    const tint = frost ? '#87ecff' : force ? '#65f6eb' : seal ? '#ceb8ff' : star ? '#ffce8e' : '#fa96fb';
    C.circlePath(ctx, screen, f, r);
    ctx.fillStyle = tint + '14';
    ctx.fill();
    ink(ctx, tint + '94', 1.4);
    if (force || seal) {
      const u = seal ? 0.92 : inward ? (1 - t) ** 2 : 1 - (1 - t) ** 2;
      for (let i = 0; i < n; i++) {
        const a = tau * i / n + (inward ? -t : t);
        const q = at(a, r * u), b = at(a + 2.7 / n, r * u);
        const c = at(a + 4.9 / n, r * u);
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.quadraticCurveTo(b.x, b.y - 10, c.x, c.y);
        ink(ctx, seal ? '#7653c3ad' : '#2781a99c', 9);
        ink(ctx, tint, 3);
        if (seal) {
          ctx.beginPath();
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x, q.y - 31 * (1 - t));
          ink(ctx, '#e4cbff', 1.6);
          spark(ctx, q.x, q.y - 31 * (1 - t), 6, '#fff3ff');
        } else if (!reduced) {
          const v = at(a + 0.19, r * (inward ? Math.min(1, u + 0.32) : Math.max(0, u - 0.32)));
          ctx.beginPath();
          ctx.moveTo(v.x, v.y);
          ctx.quadraticCurveTo(b.x, b.y, q.x, q.y);
          ink(ctx, '#abfffe9e', 2.5);
        }
      }
      if (inward) spark(ctx, p.x, p.y - 14, 31 * bloom, '#b0ffff', -0.2);
    } else {
      for (let i = 0; i < n; i++) {
        const a = tau * i / n + 0.36, d = r * (i % 2 ? 0.92 : 0.57) * bloom;
        const q = at(a, d), mid = at(a + 0.19, d * 0.55);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mid.x, mid.y);
        ctx.lineTo(q.x, q.y);
        ink(ctx, frost ? '#317ccf80' : '#501487a6', 6);
        ink(ctx, tint, 1.9);
        if (frost) splinter(ctx, q.x, q.y, Math.cos(a + 0.79) * 0.6,
          (16 + i % 4 * 7) * Math.sin(Math.PI * t) + 5);
        else {
          const end = at(a - 0.2, d * 0.79);
          ctx.beginPath();
          ctx.moveTo(mid.x, mid.y);
          ctx.lineTo(end.x, end.y);
          ink(ctx, tint, 1.3);
          spark(ctx, q.x, q.y - 16 * t, 6, '#fff3ff', a);
        }
      }
      if (star) {
        ctx.beginPath();
        ctx.moveTo(p.x - 48, p.y - 210);
        ctx.quadraticCurveTo(p.x - 14, p.y - 112, p.x, p.y);
        ink(ctx, '#7620af57', 45 * (1 - t));
        ink(ctx, '#f88dffa6', 23 * (1 - t));
        ink(ctx, '#fff6cf', 9 * (1 - t));
        spark(ctx, p.x, p.y - 9, 58 * (1 - t), '#fffbe9', -0.13);
      }
    }
    return true;
  }
  function waterJet(ctx, a, b, charged, age, reduced, optimized, first) {
    const x = b.x - a.x, y = b.y - a.y + (first ? 12 : 0);
    const d = Math.hypot(x, y);
    if (!d) return;
    const start = first ? Math.min(37, d * 0.65) : 0, length = d - start;
    const width = charged ? 9 : 5.5;
    ctx.save();
    ctx.translate(a.x, a.y - (first ? 28 : 16));
    ctx.rotate(Math.atan2(y, x));
    const wave = reduced ? 0 : Math.sin(age * 23) * Math.min(4, length * 0.03);
    ctx.beginPath();
    ctx.moveTo(start, 0);
    ctx.bezierCurveTo(start + length * 0.26, wave, d - length * 0.34, -wave, d, 0);
    ctx.strokeStyle = '#065a95';
    ctx.lineWidth = width + 2;
    ctx.stroke();
    ctx.strokeStyle = '#39cbed';
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.strokeStyle = '#ebffff';
    ctx.lineWidth = width * 0.38;
    ctx.stroke();
    if (charged && !reduced) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(start, 0);
        ctx.bezierCurveTo(start + length * 0.2, side * 17 + wave,
          d - length * 0.3, -side * 17 - wave, d, 0);
        ink(ctx, '#a5faff', 2);
      }
    }
    if (!optimized && !reduced) {
      ctx.fillStyle = '#b7faff';
      for (let j = 0; j < 8; j++) {
        const u = (age * 3.2 + j * 0.137) % 1;
        ctx.beginPath();
        ctx.ellipse(start + length * u, (j % 2 ? 1 : -1) * (width + u * 3), 3.2, 0.92, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function draw(
    ctx,
    screen,
    f,
    { reduced = false, optimized = false, facing = 1, width = 1280, height = 800 } = {},
  ) {
    if (f.stage === 'sword-sector') {
      C.swordSector(ctx, screen, f, { reduced });
      return;
    }
    if (f.stage === 'archer-release') {
      C.bowRelease(ctx, screen, f, { reduced });
      return;
    }
    if (f.stage?.startsWith('skill1-')) {
      skill1Signature(ctx, screen, f, reduced, optimized);
      return;
    }
    const p = screen(f),
      age = f.max - f.life,
      fade = Math.max(0, Math.min(1, f.life / 0.15)),
      t = reduced ? 0.55 : Math.min(1, age / f.max),
      [color, light] = f.colors || palettes.arcane,
      count = reduced ? 0 : optimized ? 3 : 6;
    // Bounded footprints can straddle the viewport even when their center is offscreen.
    if (p.x < -800 || p.x > width + 800 || p.y < -800 || p.y > height + 800) return;
    ctx.save();
    ctx.globalAlpha = fade * 0.85;
    ctx.strokeStyle = color;
    ctx.fillStyle = light;
    ctx.lineWidth = f.charged ? 2.3 : 1.7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (f.class === 'mage' && mageArt(ctx, screen, f, p, t, reduced, optimized)) {
      ctx.restore();
      return;
    }
    if (f.stage === 'chain') {
      const points = [{ x: f.fromX, y: f.fromY }, ...f.chain];
      for (let i = 1; i < points.length; i++) {
        if (!reduced && age < (i - 1) * 0.045) continue;
        const a = screen(points[i - 1]),
          b = screen(points[i]);
        ctx.globalAlpha = fade * (i === points.length - 1 ? 0.85 : 0.65);
        if (f.water) {
          waterJet(ctx, a, b, f.charged, age, reduced, optimized, i === 1);
        } else {
          discharge(ctx, a, b, age, f.charged, reduced, optimized);
        }
        if (!points[i].blocked) {
          spark(ctx, b.x, b.y - 16, f.charged ? 15 : 10, '#f5ffff', -0.4);
          if (f.water && !reduced) {
            for (const side of [-1, 1]) {
              ctx.beginPath();
              ctx.moveTo(b.x, b.y - 16);
              ctx.quadraticCurveTo(b.x + side * 12, b.y - 44, b.x + side * 19, b.y - 18);
              ink(ctx, '#a8faff', 2);
            }
          }
        }
        else if (points[i].intercepted) {
          // Keep the arc at the blocker. Stagger only the impact accents.
          const elapsed = age - (i - 1) * 0.045;
          if (reduced) glyph(ctx, b.x, b.y - 16, 'orb', 6);
          else for (let k = 1; k <= points[i].intercepted; k++) {
            const phase = (elapsed - k * 0.075) / 0.12;
            if (phase < 0 || phase >= 1) continue;
            ctx.globalAlpha = fade * (1 - phase);
            glyph(ctx, b.x, b.y - 16, 'orb', 5 + 10 * phase);
          }
        }
      }
    } else if (f.stage === 'cancel') {
      ctx.globalAlpha = fade * 0.45;
      glyph(ctx, p.x, p.y - 19, f.motif, reduced ? 8 : 10 - t * 5);
    } else if (f.stage === 'displace' && f.class === 'paladin') {
      const from = screen({ x: f.fromX, y: f.fromY });
      if (reduced) line(ctx, from, p);
      else wake(ctx, from, p, t, 7, '#ffdf93');
    } else if (f.stage === 'displace') {
      const from = screen({ x: f.fromX, y: f.fromY });
      ctx.globalAlpha = fade * 0.5;
      line(ctx, from, p);
      glyph(ctx, p.x, p.y - 10, f.effect === 'implosion' ? 'force' : 'repel', 7);
    } else if (f.stage === 'launch' && f.class === 'paladin') {
      // A brief spark at origin. The moving projectile owns the weapon.
      glyph(ctx, p.x, p.y - 15, 'consecrate', 4);
    } else if (f.stage === 'launch') {
      const physical = f.class === 'ranger';
      glyph(ctx, p.x, p.y - 15, physical ? 'repel' : f.motif, f.charged ? 8 : 5);
    } else if (f.stage === 'cast') {
      if (f.water || f.motif === 'waterball') {
        // The attached sphere and the resolved jet own this presentation.
        ctx.restore();
        return;
      }
      if (f.projectileVolley && f.class === 'ranger') {
        // A bow-release glint only. Real shafts are drawn by the projectile
        // renderer using the same coordinates as their collision segments.
        ctx.globalAlpha = fade * 0.55;
        glyph(ctx, p.x, p.y - 16, 'arrow', 8);
      } else if (f.class === 'rogue') {
        glyph(ctx, p.x, p.y - 24, 'jingle', 9);
        ctx.globalAlpha = fade * 0.55;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 17, 16 + 9 * t, -1.15, 0.25);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x, p.y - 17, 16 + 9 * t, Math.PI - 0.25, Math.PI + 1.15);
        ctx.stroke();
      } else if (f.class === 'paladin' && f.slot === 6) {
        const from = screen({ x: f.fromX, y: f.fromY });
        if (reduced) line(ctx, from, p);
        else wake(ctx, from, p, t, 17, f.charged ? '#ffde8c' : '#c3e5ff');
        if (f.directMelee) C.meleeSweep(ctx, screen, f, { reduced, color });
      } else if (f.directMelee) {
        C.meleeSweep(ctx, screen, f, { reduced, color });
      } else if (f.class === 'paladin' && f.slot === 2) {
        // A short gold edge at the hilt leads into the actual Cleave cone.
        const target = screen({ x: f.targetX ?? f.x + 50, y: f.targetY ?? f.y }),
          a = Math.atan2(target.y - p.y, target.x - p.x),
          swing = reduced ? 0 : (t - 0.5) * 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 16, f.charged ? 33 : 25, a - 0.8 + swing, a + 0.3 + swing);
        ctx.stroke();
      } else if (f.class === 'paladin' && !f.charged && [1, 4].includes(f.slot)) {
        glyph(ctx, p.x + facing * 16, p.y - 24, f.slot === 1 ? 'consecrate' : 'judgment', 7);
      } else if (f.class === 'paladin' && f.slot !== 1) {
        // Light the weapon or braced shield without obscuring the helmet.
        const side = f.slot === 3 ? -facing : facing;
        ctx.globalAlpha = fade * 0.65;
        ctx.beginPath();
        ctx.arc(p.x + side * 14, p.y - 15, 11, -2.6, 0.4);
        ctx.stroke();
      } else if ([3, 4].includes(f.slot) || f.charged) {
        glyph(ctx, p.x, p.y - 22, f.motif, f.charged ? 13 : 9);
      }
    } else if (f.stage === 'impact') {
      if (f.landed === false) {
        ctx.globalAlpha *= 0.35;
        glyph(ctx, p.x, p.y - 12, 'shield', 6);
      } else {
        if (f.class === 'paladin' && f.slot === 2) {
          // A split edge on confirmed contact. The persistent bars and stack
          // count above it are owned by the actual Weaken state.
          for (const side of [-1, 1]) {
            const x = p.x + side * (2 + t * 5);
            ctx.beginPath();
            ctx.moveTo(x + side * 7, p.y - 22);
            ctx.lineTo(x, p.y - 16);
            ctx.lineTo(x + side * 4, p.y - 14);
            ctx.lineTo(x - side * 2, p.y - 6);
            ctx.stroke();
          }
        } else if (!(f.class === 'paladin' && f.slot === 3)) {
          glyph(ctx, p.x, p.y - 13, f.motif, (f.charged ? 14 : 10) * (0.85 + t * 0.3));
        }
        if (f.class !== 'paladin' || f.slot !== 3)
          shards(ctx, { x: p.x, y: p.y - 12 }, t, count, f.material === 'frost');
        if (f.motif === 'judgment') {
          line(ctx, { x: p.x, y: p.y - (f.charged ? 67 : 45) }, { x: p.x, y: p.y - 8 });
          line(ctx, { x: p.x - 9, y: p.y - 32 }, { x: p.x + 9, y: p.y - 32 });
        }
        if (f.motif === 'pierce') {
          const a = screen({
            x: f.x - (f.directionX || 1) * 25,
            y: f.y - (f.directionY || 0) * 25,
          });
          line(ctx, a, { x: p.x + (p.x - a.x) * 0.5, y: p.y + (p.y - a.y) * 0.5 });
        }
      }
    } else if (f.stage === 'area') {
      const radius = Math.max(0, f.radius || f.range || 0),
        origin = { x: f.fromX ?? f.x, y: f.fromY ?? f.y };
      ctx.globalAlpha = fade * 0.3;
      if (f.class === 'paladin' && f.slot >= 3) {
        paladinArea(ctx, screen, f, t, fade, reduced, optimized, facing);
        ctx.restore();
        return;
      }
      if (f.shape === 'cone' && f.class === 'paladin') {
        C.swordSector(ctx, screen, { ...f, range: radius }, { reduced, color, light });
      } else if (f.shape === 'cone') {
        C.polygon(ctx, screen, C.sectorPoints(origin, radius, f.angle, f.halfAngle));
        ctx.stroke();
        if (!reduced) {
          ctx.globalAlpha = fade * 0.65;
          C.polygon(
            ctx,
            screen,
            C.sectorPoints(origin, radius * (0.4 + t * 0.6), f.angle, f.halfAngle),
          );
          ctx.stroke();
        }
      } else if (f.shape === 'line') {
        const end = {
          x: origin.x + Math.cos(f.angle) * radius,
          y: origin.y + Math.sin(f.angle) * radius,
        };
        C.polygon(ctx, screen, C.capsulePoints(origin, end, f.halfWidth));
        ctx.stroke();
        for (const lane of [-0.6, 0, 0.6]) {
          const side = lane * f.halfWidth,
            a = screen({
              x: origin.x - Math.sin(f.angle) * side,
              y: origin.y + Math.cos(f.angle) * side,
            }),
            b = screen({
              x: end.x - Math.sin(f.angle) * side,
              y: end.y + Math.cos(f.angle) * side,
            });
          ctx.globalAlpha = fade * 0.85;
          const flight = reduced ? 0.65 : Math.min(1, t * 3);
          arrow(ctx, a, { x: a.x + (b.x - a.x) * flight, y: a.y + (b.y - a.y) * flight });
        }
      } else if (radius && !(f.class === 'ranger' && [5, 8].includes(f.slot))) {
        // Open rings, never opaque arena-sized fills or white screen flashes.
        ring(ctx, screen, f, radius);
        ctx.globalAlpha = fade * 0.62;
        const expansion = f.effect === 'implosion'
          ? (reduced ? 0.35 : 1 - Math.min(1, t * 1.3) * 0.93)
          : f.motif === 'silence' ? 1 : 0.22 + Math.min(1, t * 2) * 0.78;
        ring(ctx, screen, f, radius * expansion);
        if (f.charged && ['force', 'cataclysm', 'consecrate'].includes(f.motif)) {
          ctx.globalAlpha = fade * 0.28;
          ring(ctx, screen, f, radius * Math.max(0.15, expansion - 0.17));
        }
        // Rogue performances are broad sound/dance waves: a few light
        // perimeter accents make the larger circle legible without a
        // screenful of oversized bell glyphs or per-target particles.
        const accents = f.class === 'rogue'
          ? (reduced || optimized ? 2 : f.charged ? 4 : 3)
          : (reduced ? 4 : count);
        for (let j = 0; j < accents; j++) {
          const angle = (j * Math.PI * 2) / accents,
            q = screen({
              x: f.x + Math.cos(angle) * radius * 0.8,
              y: f.y + Math.sin(angle) * radius * 0.8,
            });
          ctx.globalAlpha = fade * (f.class === 'rogue' ? 0.4 : 0.65);
          glyph(ctx, q.x, q.y - 5, f.motif,
            f.class === 'rogue' ? (f.charged ? 4.5 : 3.5) : (f.charged ? 8 : 5));
        }
      }
      if (f.class === 'ranger' && f.slot === 5 && f.contacts) {
        // Existing tap damage is instant. These brief streaks visualize its actual
        // contacts and never become simulated projectiles or delay the damage.
        for (const hit of f.contacts.slice(0, 8)) {
          const q = screen(hit);
          ctx.globalAlpha = fade * 0.7;
          arrow(ctx, { x: p.x, y: p.y - 14 }, { x: q.x, y: q.y - 10 });
          glyph(ctx, q.x, q.y - 10, 'arrow', 5);
        }
      }
      if (
        [
          'judgment',
          'fracture',
          'astral',
          'cataclysm',
          'restore',
          'sanctuary',
          'bastion',
          'rally',
        ].includes(f.motif)
      ) {
        ctx.globalAlpha = fade * 0.8;
        glyph(ctx, p.x, p.y - 18, f.motif, f.slot === 8 ? 19 : 13);
        if (f.motif === 'judgment') line(ctx, { x: p.x, y: p.y - 75 }, { x: p.x, y: p.y - 10 });
      }
      if (f.material === 'frost') shards(ctx, p, t, count, true);
    }
    ctx.restore();
  }
  // The combo's contact cone uses the same arcane material as its flying orbs.
  // Paint within the actual hit sector; this never owns hit tests or damage.
  function basicFinisher(ctx, screen, f, { reduced = false, optimized = false } = {}) {
    if (f.class === 'paladin') return C.swordSector(ctx, screen, f, { reduced });
    if (f.class !== 'mage') return false;
    const origin = { x: f.fromX, y: f.fromY },
      from = screen(origin),
      [color, light] = palettes.arcane,
      age = Math.max(0, Math.min(1, 1 - f.life / f.max)),
      fade = Math.max(0, Math.min(1, f.life / 0.15)),
      front = reduced ? 0.8 : 0.3 + 0.7 * (1 - (1 - age) ** 2),
      point = (distance, angle) =>
        screen({
          x: origin.x + Math.cos(angle) * distance,
          y: origin.y + Math.sin(angle) * distance,
        }),
      tip = point(f.range, f.angle);
    ctx.save();
    C.polygon(ctx, screen, C.sectorPoints(origin, f.range, f.angle, f.halfAngle));
    ctx.clip();
    // A translucent violet fan, without the old opaque-looking blue perimeter.
    const wash = ctx.createLinearGradient(from.x, from.y, tip.x, tip.y);
    wash.addColorStop(0, '#9956db08');
    wash.addColorStop(0.38, '#9956db3d');
    wash.addColorStop(1, '#9956db00');
    ctx.globalAlpha = fade;
    ctx.fillStyle = wash;
    ctx.fill();
    const arc = (distance) => {
      ctx.beginPath();
      for (let j = 0; j <= 20; j++) {
        const q = point(distance, f.angle - f.halfAngle + (j / 20) * f.halfAngle * 2);
        j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
      }
      ctx.stroke();
    };
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.globalAlpha = fade * 0.24;
    ctx.lineWidth = reduced ? 3 : 7;
    arc(f.range * front);
    ctx.strokeStyle = light;
    ctx.globalAlpha = fade * 0.8;
    ctx.lineWidth = 1.5;
    arc(f.range * front);
    // Bounded outward streaks and small arcane sparks give the hit movement.
    const count = reduced ? 0 : optimized ? 3 : 7;
    for (let j = 0; j < count; j++) {
      const angle = f.angle + ((j + 0.5) / count - 0.5) * f.halfAngle * 1.7,
        head = point(f.range * front * (0.76 + (j % 3) * 0.1), angle),
        tail = point(f.range * Math.max(0.12, front - 0.28), angle);
      ctx.globalAlpha = fade * 0.55;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      line(ctx, tail, head);
      ctx.strokeStyle = light;
      glyph(ctx, head.x, head.y, 'orb', j % 2 ? 2 : 3);
    }
    ctx.restore();
    return true;
  }
  // Physical Ranger arrows are rigid world-locked objects, not ribbons.
  // Auto-attack combos and each delayed normal Skill 1 shaft share this art.
  function rangerFlightArrow(ctx, q, angle, piercing = false, charged = false, shot = {}) {
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(angle);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#57462f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-21, 0);
    ctx.lineTo(2, 0);
    ctx.stroke();
    ctx.strokeStyle = piercing ? '#e6edbe' : '#dacb9f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-21, -0.35);
    ctx.lineTo(2, -0.35);
    ctx.stroke();
    ctx.fillStyle = piercing ? '#f2f4ce' : '#c3c5b2';
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(0, -3.3);
    ctx.lineTo(1, 0);
    ctx.lineTo(0, 3.3);
    ctx.closePath();
    ctx.fill();
    // Identify the physical shaft by head and fletching, never by a beam.
    if (piercing || shot.push || shot.slow || shot.rangerVolleySlow) {
      ctx.strokeStyle = piercing ? '#faffdc' : shot.push ? '#ffd595' : '#c6eff0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (const side of [-1, 1]) {
        ctx.moveTo(-6, side * (shot.push ? 4 : 1));
        ctx.lineTo(1, side * (shot.push ? 4 : 3));
        ctx.lineTo(piercing ? 10 : 3, 0);
      }
      ctx.stroke();
    }
    ctx.fillStyle = shot.companionSkill === 'triple-shot' ? '#f1c780'
      : piercing ? '#c9ee92' : shot.push ? '#e9ad73'
      : shot.slow || shot.rangerVolleySlow ? '#a7e4e2' : '#b4b8a4';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(-27, side * 3.1);
      ctx.lineTo(-23, side * 0.55);
      ctx.closePath();
      ctx.fill();
    }
    if (charged) {
      ctx.strokeStyle = '#c4dda4';
      ctx.globalAlpha *= 0.55;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(3, -5);
      ctx.lineTo(5, -3);
      ctx.stroke();
    }
    ctx.restore();
  }
  function projectile(ctx, screen, p, heroClass, reduced = false, caster = null) {
    if (p.source !== 'hero') {
      // Friendly physical shafts share the same readable, rigid weapon art.
      // Never intercept enemy, pet magic, cargo or non-arrow missiles.
      if (!p.source || p.source === 'enemy' || p.style !== 'arrow') return false;
      if (p.delay > 0 || p.companionDelayedLaunch) return true;
      const q = screen(p), tail = screen({ x: p.x - p.dx * 28, y: p.y - p.dy * 28 });
      rangerFlightArrow(ctx, q, Math.atan2(q.y - tail.y, q.x - tail.x),
        !!p.piercing || p.companionSkill === 'piercing-volley', p.companionSkill === 'piercing-volley', p);
      return true;
    }
    // Crossing the delay threshold does not release a staggered arrow until
    // simulation places its actual collider at the moving Ranger's bow.
    if (p.delay > 0 || p.rangerDelayedLaunch) return true;
    const def = profile({ class: heroClass, slot: p.slot || 1, charged: p.charged });
    if (!def) return false;
    const q = screen(p),
      tail = screen({ x: p.x - p.dx * 28, y: p.y - p.dy * 28 }),
      angle = Math.atan2(q.y - tail.y, q.x - tail.x);
    ctx.save();
    ctx.strokeStyle = def.colors[0];
    ctx.fillStyle = def.colors[1];
    ctx.lineWidth = p.charged ? 2.2 : 1.5;
    if (heroClass === 'mage' && p.style !== 'beam') {
      ctx.translate(q.x, q.y - 16);
      ctx.rotate(angle);
      mageMissile(ctx, p, reduced);
      ctx.restore();
      return true;
    }
    if (heroClass === 'ranger' && p.style === 'arrow') {
      // This is the actual renderer for ALL physical Ranger arrows; the
      // generic renderer fallback never sees these basic/Skill 1 projectiles.
      rangerFlightArrow(ctx, q, angle, !!p.piercing, !!p.charged, p);
    } else if (heroClass === 'ranger') {
      arrow(ctx, tail, q, p.piercing ? 2.4 : 1.7);
    } else if (p.style === 'beam') {
      const start = {
          x: p.originX ?? p.x,
          y: p.originY ?? p.y,
        },
        attached = p.mageSkill1Homing && caster && caster.hp > 0,
        origin = attached ? caster : start,
        width = p.beamWidthScale || 1,
        path = p.mageSkill1Homing ? p.trailPoints || [] : [];
      // The spell's damaging head follows its physical homing flight, while
      // its luminous tail is visually tethered to the moving caster.
      // Old flight breadcrumbs bend proportionally toward the live origin;
      // the distant head stays fixed, so it never teleports with the hero.
      if (p.mageSkill1Homing) ctx.translate(0, -16);
      const beamPoints = [screen(origin)],
        stride = Math.max(1, Math.ceil(path.length / 18));
      for (let i = 1; i < path.length; i += stride) {
        const fraction = i / Math.max(1, path.length),
          pull = attached ? (1 - fraction) ** 2 : 0,
          point = path[i];
        beamPoints.push(screen({
          x: point.x + (origin.x - start.x) * pull,
          y: point.y + (origin.y - start.y) * pull,
        }));
      }
      beamPoints.push(q);
      const strokeBeam = () => {
        ctx.beginPath();
        ctx.moveTo(beamPoints[0].x, beamPoints[0].y);
        for (let i = 1; i < beamPoints.length; i++)
          ctx.lineTo(beamPoints[i].x, beamPoints[i].y);
        ctx.stroke();
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = (reduced ? 4 : 7) * width;
      strokeBeam();
      ctx.globalAlpha = 0.94;
      ctx.lineWidth = 2 * width;
      ctx.strokeStyle = '#ead0ff';
      strokeBeam();
      // Only Mage Skill 1 is caster-tethered; Skill 6 keeps its distinct art.
      if (p.mageSkill1Homing)
        arcaneLanceHelix(
          ctx, beamPoints, (reduced ? 4 : 7) * width * 0.55,
          (p.traveled || 0) * 0.03, reduced, false, false,
        );
      ctx.strokeStyle = '#fff7ff';
      ctx.lineWidth = 1.05;
      strokeBeam();
      glyph(ctx, q.x, q.y, 'orb', 5.2 * Math.sqrt(width));
    } else if (heroClass === 'paladin' && p.style === 'holy' && [1, 4].includes(p.slot)) {
      // Draw the leading edge at the real projectile, never at its destination.
      if (p.slot === 1) {
        oathBlade(ctx, q.x, q.y - 14, 30, angle - Math.PI / 2);
      } else {
        ctx.translate(q.x, q.y - 14);
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, 2 * Math.PI);
        ctx.fillStyle = '#633b20';
        ctx.fill();
        ctx.stroke();
        glyph(ctx, 0, 0, 'judgment', 6);
      }
    } else if (p.style === 'holy') {
      ctx.translate(q.x, q.y);
      ctx.rotate(angle);
      glyph(ctx, 0, 0, 'orb', 11);
      line(ctx, { x: -8, y: 0 }, { x: 10, y: 0 });
    } else if (p.effect === 'frost') {
      ctx.translate(q.x, q.y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-2, -5);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-2, 5);
      ctx.closePath();
      ctx.fill();
      if (!reduced) {
        ctx.globalAlpha = 0.5;
        line(ctx, { x: -13, y: -4 }, { x: -5, y: 0 });
        line(ctx, { x: -13, y: 4 }, { x: -5, y: 0 });
      }
    } else {
      glyph(ctx, q.x, q.y, p.slot === 6 ? 'fracture' : 'orb', p.combo === 3 ? 8 : 6);
      if (!reduced) {
        ctx.globalAlpha = 0.4;
        line(ctx, tail, q);
      }
    }
    ctx.restore();
    return true;
  }
  function charge(ctx, screen, hero, cast, reduced = false, water = false) {
    if (!cast || cast.waiting) return;
    const def = profile({ class: hero.class, slot: cast.slot, charged: true, water }),
      p = screen(hero);
    if (!def) return;
    // Distinguish the two shield actions and the two sword actions at
    // preparation time, without changing the HUD's charge or queue clocks.
    const motif = hero.class === 'paladin'
      ? ({ 2: 'cleave-edge', 6: 'repel', 7: 'oath-blade', 8: 'vault' }[cast.slot] || def.motif)
      : def.motif;
    const progress = cast.progress,
      valid = cast.state === 'charging' || cast.ready;
    ctx.save();
    ctx.strokeStyle = valid ? def.colors[0] : '#a39b91';
    ctx.lineWidth = cast.ready ? 2.5 : 1.5;
    ctx.globalAlpha = 0.8;
    // Fixed glyph and filling arc stay readable when motion is reduced.
    glyph(ctx, p.x + 23, p.y - 26, motif, 6 + progress * 2);
    ctx.beginPath();
    ctx.arc(p.x + 23, p.y - 26, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.stroke();
    if (!reduced && valid && !cast.ready) {
      for (let j = 0; j < 3; j++) {
        const a = (j * Math.PI * 2) / 3,
          r = 27 - progress * 12;
        line(
          ctx,
          { x: p.x + 23 + Math.cos(a) * r, y: p.y - 26 + Math.sin(a) * r },
          { x: p.x + 23 + Math.cos(a) * (r + 3), y: p.y - 26 + Math.sin(a) * (r + 3) },
        );
      }
    }
    if (cast.ready) {
      ctx.strokeStyle = def.colors[1];
      glyph(ctx, p.x + 23, p.y - 26, motif, 4);
    }
    ctx.restore();
  }
  function queued(ctx, screen, hero, requests) {
    if (!requests?.length) return;
    const p = screen(hero),
      columns = Math.min(8, requests.length),
      firstX = p.x - ((columns - 1) * 25) / 2;
    ctx.save();
    ctx.font = 'bold 9px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < requests.length; i++) {
      const request = requests[i],
        x = firstX + (i % columns) * 25,
        y = p.y + 15 + Math.floor(i / columns) * 19;
      ctx.fillStyle = request.ready ? request.color : '#14232de8';
      ctx.strokeStyle = request.color;
      ctx.lineWidth = request.charging ? 2 : 1;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = request.ready ? '#14232d' : request.color;
      ctx.fillText(request.slot + (request.charged ? 'C' : 'N'), x, y + 0.5);
    }
    ctx.restore();
  }
  // Persistent read-only rings, shared by both rendering paths. No particles,
  // glow surfaces, filters or assets; at most two fields and eight accents.
  function musicFields(ctx, screen, game, { reduced = false, optimized = false } = {}) {
    const fields = game.rogueMusicFields?.() || [];
    if (!fields.length) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let index = 0; index < fields.length; index++) {
      const f = fields[index], same = index > 0 && fields[0].radius === f.radius,
        colors = f.charged ? palettes.song : palettes.jingle,
        remaining = Math.max(0, f.until - game.s.time),
        fade = Math.min(1, remaining / 0.4),
        phase = reduced ? 0 : (game.s.time - f.started) * (f.charged ? -0.48 : 0.62);
      // Identical forms share a real boundary; the second ribbon is inset.
      const radius = f.radius - (same ? 9 : 0);
      ctx.strokeStyle = '#171b26';
      ctx.globalAlpha = 0.45 * fade;
      ctx.lineWidth = 3.8;
      ring(ctx, screen, f, radius);
      ctx.strokeStyle = colors[0];
      ctx.globalAlpha = 0.78 * fade;
      ctx.lineWidth = f.charged ? 2.1 : 1.7;
      ring(ctx, screen, f, radius);
      ctx.strokeStyle = colors[1];
      ctx.globalAlpha = 0.4 * fade;
      ctx.lineWidth = 0.9;
      ring(ctx, screen, f, radius - 5);
      const accents = optimized || reduced ? 3 : 4;
      for (let j = 0; j < accents; j++) {
        const angle = phase + (same ? Math.PI / accents : 0) + j * Math.PI * 2 / accents;
        const q = screen({ x: f.x + Math.cos(angle) * (radius - 2),
          y: f.y + Math.sin(angle) * (radius - 2) });
        ctx.globalAlpha = 0.9 * fade;
        ctx.strokeStyle = colors[1];
        ctx.lineWidth = 1.25;
        if (!f.charged) glyph(ctx, q.x, q.y, 'jingle', 4);
        else {
          ctx.beginPath();
          ctx.ellipse(q.x - 2, q.y + 3, 2.4, 1.5, -0.3, 0, Math.PI * 2);
          ctx.moveTo(q.x, q.y + 3);
          ctx.lineTo(q.x, q.y - 5);
          ctx.quadraticCurveTo(q.x + 5, q.y - 4, q.x + 3, q.y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  function statuses(ctx, screen, game, width, height) {
    // Preserve the existing budgets: at most three markers per enemy and 24
    // enemies per draw. Reserve those slots for consequential active statuses
    // and the selected target / bosses rather than raw world-array order.
    const now = game.s.time;
    // The held Target button is tracked separately from the squad focus.
    // Read its current-zone id without calling selectedHeroTarget(), which
    // can mutate stale selection and must not run as a rendering side effect.
    const selectedId =
      (game.manualHeroTargetZone === game.zoneId && game.manualHeroTargetId) ||
      game.s.heroTarget ||
      (game.hero.order?.type === 'skill-approach' ? game.hero.order.id : null);
    const chosen = [];
    const flags = [];
    const limit = 24;
    for (const e of game.zone().enemies) {
      if (e.hp <= 0 || e.returning) continue;
      if (e.surrendered && e.neutral) {
        const p = screen(e);
        if (p.x >= -35 && p.x <= width + 35 && p.y >= -70 && p.y <= height + 35)
          flags.push({ p, marks: [['white-flag', '#ffffff']] });
        continue;
      }
      const priority = e.id === selectedId ? 4 :
        e.type === 'boss' ? 3 : e.captain || e.roomCaptain ? 2 : 0;
      // Once the budget is full, normal enemies cannot replace another
      // normal enemy. Keep scanning cheaply for a late boss or hero target.
      if (chosen.length >= limit && !priority) continue;
      const p = screen(e);
      if (p.x < -35 || p.x > width + 35 || p.y < -70 || p.y > height + 35) continue;
      const marks = [];
      // Concussion is the immediate action-blocking priority; preserve the other bounded status marks.
      if (game.concussionActive?.(e)) marks.push(['concussion', '#ffd17a']);
      if (game.mageSilenceActive(e) || game.rogueEnemySilenced(e))
        marks.push(['silence', palettes.arcane[0]]);
      if (e.dizzy > 0) marks.push(['dizzy', '#ffce61', e.dizzyStacks || 1, e.dizzy]);
      if (e.slow > 0) marks.push(['ice', palettes.frost[0], e.slowStacks || 1, e.slow]);
      if ((e.tauntUntil || 0) > now) marks.push(['judgment', palettes.holy[0]]);
      if (game.rogueEnemyWithered(e)) marks.push(['wither', palettes.jingle[0]]);
      if ((e.fractureUntil || 0) > now)
        marks.push(['fracture', palettes.arcane[0], game.fractureState?.(e).count || 1]);
      const weaken = game.weakenState?.(e).count || 0;
      if (weaken) {
        // Keep the active stack count visible even under overflow, without
        // increasing the marker budget or hiding the highest-priority mark.
        const mark = ['sunder', palettes.holy[0], weaken];
        if (marks.length >= 3) marks.splice(1, 0, mark);
        else marks.push(mark);
      }
      if (!marks.length) continue;
      const item = { p, marks, priority };
      if (chosen.length < limit) {
        chosen.push(item);
      } else {
        let lowest = 0;
        for (let i = 1; i < chosen.length; i++)
          if (chosen[i].priority < chosen[lowest].priority) lowest = i;
        if (priority > chosen[lowest].priority) chosen[lowest] = item;
      }
    }
    ctx.save();
    ctx.lineWidth = 1.6;
    for (const { p, marks } of [...flags, ...chosen]) {
      const visible = marks.length > 3 ? 2 : marks.length;
      for (let i = 0; i < visible; i++) {
        const [motif, color, stacks, seconds] = marks[i],
          x = p.x + 25,
          y = p.y - 17 + i * 13;
        ctx.strokeStyle = '#17242b';
        ctx.lineWidth = 3.5;
        const size = motif === 'judgment' ? 5.5 : 4;
        glyph(ctx, x, y, motif, size);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        glyph(ctx, x, y, motif, size);
        if (seconds || (motif === 'fracture' && stacks > 1) || (motif === 'sunder' && stacks > 0)) {
          ctx.fillStyle = '#17242be8';
          ctx.fillRect(x + 6, y - 5, seconds ? 44 : 21, 10);
          ctx.fillStyle = '#e2fbff';
          ctx.font = 'bold 9px system-ui';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('×' + stacks + (seconds ? ' ' + Math.ceil(seconds) + 's' : ''),
            x + (seconds ? 28 : 16), y);
        }
      }
      if (marks.length > 3) {
        // One overflow marker replaces the third full-size glyph. No extra
        // icon slot, screen-wide aura or additional per-enemy drawing pass.
        const x = p.x + 25, y = p.y + 9;
        ctx.fillStyle = '#17242be8';
        ctx.fillRect(x - 8, y - 7, 16, 12);
        ctx.fillStyle = '#f4f6e5';
        ctx.font = 'bold 9px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+' + (marks.length - 2), x, y - 1);
      }
    }
    for (const ally of [game.hero, ...game.activeLivingParty()]) {
      const p = screen(ally);
      if (p.x < -35 || p.x > width + 35 || p.y < -70 || p.y > height + 35)
        continue;
      if (game.concussionActive?.(ally)) {
        ctx.strokeStyle = '#17242b'; ctx.lineWidth = 3.2;
        glyph(ctx, p.x - 22, p.y - 34, 'concussion', 5);
        ctx.strokeStyle = '#ffd17a'; ctx.lineWidth = 1.7;
        glyph(ctx, p.x - 22, p.y - 34, 'concussion', 5);
      }
      const weaken = game.weakenState?.(ally).count || 0;
      if (weaken) {
        ctx.strokeStyle = '#17242b'; ctx.lineWidth = 3.2;
        glyph(ctx, p.x - 22, p.y + 6, 'sunder', 5);
        ctx.strokeStyle = palettes.holy[0]; ctx.lineWidth = 1.7;
        glyph(ctx, p.x - 22, p.y + 6, 'sunder', 5);
        ctx.fillStyle = '#17242be8'; ctx.fillRect(p.x - 13, p.y + 1, 18, 10);
        ctx.fillStyle = '#e2fbff'; ctx.font = 'bold 9px system-ui';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('×' + weaken, p.x - 4, p.y + 6);
      }
      if (game.activeWard?.(ally)) {
        ctx.strokeStyle = palettes.holy[0];
        glyph(ctx, p.x + 22, p.y - 24, 'shield', 6);
      }
      if (ally.rangerRallyZone === game.zoneId && ally.rangerRallyUntil > now) {
        ctx.strokeStyle = palettes.nature[0];
        glyph(ctx, p.x + 22, p.y - 10, 'rally', 6);
      }
      if (game.mageSilenceActive(ally)) {
        ctx.strokeStyle = palettes.arcane[0];
        glyph(ctx, p.x - 22, p.y - 20, 'silence', 5);
      }
      for (const effect of ['slow', 'dizzy']) {
        if (!(ally[effect] > 0)) continue;
        const dizzy = effect === 'dizzy', y = p.y - 7 + (dizzy && ally.slow > 0 ? 12 : 0);
        const stacks = ally[effect + 'Stacks'] || 1;
        ctx.strokeStyle = '#17242b';
        ctx.lineWidth = 3.2;
        glyph(ctx, p.x - 22, y, dizzy ? 'dizzy' : 'ice', 5);
        ctx.strokeStyle = dizzy ? '#ffce61' : palettes.frost[0];
        ctx.lineWidth = 1.7;
        glyph(ctx, p.x - 22, y, dizzy ? 'dizzy' : 'ice', 5);
        ctx.fillStyle = '#17242be8';
        ctx.fillRect(p.x - 15, y - 5, 44, 10);
        ctx.fillStyle = '#e2fbff';
        ctx.font = 'bold 9px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('×' + stacks + ' ' + Math.ceil(ally[effect]) + 's', p.x + 7, y);
      }
    }
    ctx.restore();
  }
  // The mobile skill reference reuses the existing combat glyphs and
  // palette at text size without adding a new asset or affecting world marks.
  function conditionIcon(ctx, condition) {
    // #970's Tired badge uses two amber downward chevrons. Use the same
    // motif here without the live stack count.
    if (ctx && condition === 'tired') {
      ctx.save();
      ctx.translate(16, 16);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ffc679';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (const y of [-6, 3]) {
        ctx.moveTo(-7, y);
        ctx.lineTo(0, y + 5);
        ctx.lineTo(7, y);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }
    const mark = {
      slow: ['ice', palettes.frost[0]],
      dizzy: ['dizzy', '#ffce61'],
      concussion: ['concussion', '#ffd17a'],
      silence: ['silence', palettes.arcane[0]],
      wither: ['wither', palettes.jingle[0]],
      weaken: ['sunder', palettes.holy[0]],
      fracture: ['fracture', palettes.arcane[0]],
      taunt: ['judgment', palettes.holy[0]],
      haste: ['haste', palettes.nature[0]],
      ward: ['shield', palettes.holy[0]],
    }[condition];
    if (!ctx || !mark) return;
    ctx.save();
    ctx.translate(16, 16);
    ctx.scale(2, 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#17242b';
    ctx.lineWidth = 3;
    glyph(ctx, 0, 0, mark[0], 4.5);
    ctx.strokeStyle = mark[1];
    ctx.lineWidth = 1.5;
    glyph(ctx, 0, 0, mark[0], 4.5);
    ctx.restore();
  }
  const api = {
    waterball, waterballLift,
    kiteShield,
    catalog,
    profile,
    owns,
    queue,
    draw,
    basicFinisher,
    projectile,
    charge,
    queued,
    musicFields,
    statuses,
    conditionIcon,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeHeroPresentation = api;
})(typeof window !== 'undefined' ? window : globalThis);
