/* Restrained material/action VFX. Reads authoritative combat shapes; never resolves a hit. */
(function (root) {
  'use strict';
  const R = root.PrototypeRules || require('./rules.js'),
    V = root.PrototypeEnemyVfx || require('./enemy-vfx.js'),
    FX = root.PrototypeCombatVisuals || require('./combat-visuals.js');
  const boss = Object.freeze({
    thorn: [
      ['claw', 'fur'],
      ['landing', 'fur'],
      ['roots', 'root'],
      ['call', 'fur'],
    ],
    crypt: [
      ['cleave', 'bone'],
      ['volley', 'bone'],
      ['call', 'bone'],
      ['seal', 'spectral'],
      ['rupture', 'water'],
      ['ward', 'bone'],
    ],
    mire: [
      ['bite', 'mire'],
      ['rush', 'mire'],
      ['pool', 'mire'],
      ['call', 'mire'],
    ],
    archive: [
      ['sweep', 'water'],
      ['channel', 'water'],
      ['pool', 'water'],
      ['call', 'spectral'],
      ['seal', 'spectral'], // Cooldown Sabotage: targeted scholarly binding, no hit damage.
    ],
    ridge: [
      ['slam', 'steel'],
      ['fall', 'stone'],
      ['rush', 'stone'],
      ['call', 'steel'],
    ],
    mine: [
      ['slam', 'stone'],
      ['fall', 'stone'],
      ['rupture', 'stone'],
      ['rush', 'stone'],
      ['call', 'stone'],
    ],
    warlord: [
      ['cleave', 'steel'],
      ['bombard', 'ember'],
      ['command', 'steel'],
      ['rush', 'steel'],
    ],
    abyss: [
      ['breath', 'ember'],
      ['pressure', 'ash'],
      ['landing', 'stone'],
      ['call', 'ember'],
    ],
    citadel: [
      ['fan', 'steel'],
      ['command', 'steel'],
      ['rush', 'steel'],
      ['seal', 'ash'],
      ['call', 'steel'],
    ],
    cindermaw: [
      ['pressure', 'ember'],
      ['rush', 'ash'],
      ['ward', 'ember'],
      ['seal', 'ember'],
      ['seal', 'ash'],
      ['rush', 'ash'],
      ['call', 'ember'],
    ],
    darklord: [
      ['cleave', 'shadow'],
      ['landing', 'shadow'],
      ['command', 'steel'],
      ['sweep', 'shadow'],
      ['rush', 'shadow'],
      ['seal', 'shadow'],
    ],
  });
  const captains = Object.freeze({
    'vale-mason': [['seal', 'stone'], ['seal', 'spectral'], ['fall', 'stone']],
    'supply-vale': [
      ['rush', 'fur'],
      ['roots', 'root'],
      ['fan', 'dust'],
      ['volley', 'stone'],
      ['seal', 'ember'],
    ],
    'supply-march': [
      ['rush', 'mire'],
      ['fan', 'mire'],
      ['pool', 'mire'],
    ],
    'supply-highlands': [
      ['rush', 'stone'],
      ['fall', 'stone'],
      ['claw', 'fur'],
    ],
    'supply-crown': [
      ['fall', 'stone'],
      ['rush', 'ash'],
      ['fan', 'ash'],
      ['call', 'ember'],
      ['seal', 'ash'],
      ['command', 'ember'],
      ['bombard', 'ember'],
    ],
    'frontier-overseer': [
      ['cleave', 'steel'],
      ['bombard', 'ember'],
      ['rush', 'steel'],
    ],
  });
  const phases = Object.freeze({
    'vale-mason': ['command', 'bone'],
    'supply-vale': ['scramble', 'dust'],
    'supply-march': ['molt', 'mire'],
    'supply-highlands': ['howl', 'fur'],
    'supply-crown': ['carapace', 'ash'],
    'frontier-overseer': ['command', 'steel'],
  });
  const captainBasics = Object.freeze({
    'vale-mason': ['slam', 'stone'],
    'supply-vale': ['cleave', 'fur'],
    'supply-march': ['bite', 'mire'],
    'supply-highlands': ['claw', 'fur'],
    'supply-crown': ['claw', 'ember'],
    'frontier-overseer': ['cleave', 'steel'],
  });
  const basicActions = Object.freeze({
    wolf: 'bite',
    goblin: 'cleave',
    skeleton: 'cleave',
    reedbeast: 'bite',
    mireling: 'bite',
    ogre: 'slam',
    orc: 'cleave',
    archer: 'sweep',
    crownguard: 'cleave',
    ashbeast: 'claw',
    hatchling: 'claw',
    wraith: 'claw',
    stalker: 'claw',
  });
  const species = Object.freeze({
    wolf: 'fur',
    goblin: 'dust',
    skeleton: 'bone',
    reedbeast: 'mire',
    mireling: 'mire',
    ogre: 'stone',
    orc: 'steel',
    archer: 'steel',
    crownguard: 'steel',
    ashbeast: 'ember',
    hatchling: 'ember',
    wraith: 'spectral',
    stalker: 'shadow',
  });
  const palette = Object.freeze({
    fur: ['#c8b58e', '#645b49'],
    bone: ['#e0d7b8', '#736d60'],
    root: ['#a8b877', '#596247'],
    mire: ['#9dab72', '#485c4d'],
    water: ['#b6dcdb', '#4c8e98'],
    stone: ['#cfbb98', '#736756'],
    steel: ['#d8d3bb', '#687677'],
    ember: ['#efb16e', '#884d3d'],
    ash: ['#b2aba0', '#625c57'],
    shadow: ['#b9a6c3', '#61526b'],
    spectral: ['#c4c8df', '#767394'],
    dust: ['#c7b187', '#77694e'],
  });
  const familyMaterial = Object.fromEntries(Object.entries(boss).map(([k, a]) => [k, a[0][1]]));
  function recipe(identity, a = {}, source = {}) {
    if (!identity) return null;
    const parts = identity.id.split('/');
    let pair;
    if (parts[0] === 'boss')
      pair = parts[2] === 'basic' ? boss[parts[1]]?.[0] : boss[parts[1]]?.[Number(parts[2])];
    else if (parts[0] === 'captain')
      pair =
        parts[2] === 'phase'
          ? phases[parts[1]]
          : parts[2] === 'basic'
            ? captainBasics[parts[1]]
            : captains[parts[1]]?.[Number(parts[2])];
    else if (parts[0] === 'night')
      pair = [parts[2] === 'drain' ? 'drain' : 'landing', species[parts[1]]];
    else if (parts[0] === 'projectile')
      pair = [
        'projectile',
        {
          arrow: 'bone',
          axe: 'steel',
          stone: 'stone',
          spit: 'mire',
          cinder: 'ember',
          spectral: 'spectral',
        }[parts[2]] || species[parts[1]],
      ];
    else if (parts[0] === 'rogue') {
      const material =
        parts[1] === 'boss'
          ? familyMaterial[parts[2]]
          : parts[1] === 'captain'
            ? captains[parts[2]]?.[0]?.[1]
            : species[parts[3]];
      const action =
        { scatter: 'howl', sweep: 'sweep', bind: 'roots', pivot: 'pivot', rally: 'command' }[
          a.effect
        ] ||
        { slab: 'slam', snare: 'bind', shove: 'shove', dash: 'pivot', withdraw: 'withdraw' }[
          a.style
        ] ||
        'shove';
      pair = [action, material];
    } else if (parts[0] === 'enemy')
      pair = [parts[2] === 'frenzy' ? 'frenzy' : basicActions[parts[1]], species[parts[1]]];
    // A basic hit has its own equipment sweep. Never replay a boss opener.
    if (identity.kind === 'melee' && !a.rogueMove) {
      const material = identity.presentation?.material;
      pair = [
        'contact',
        { claw: 'fur', wet: 'mire', wood: 'dust', arcane: 'shadow' }[material] ||
          (palette[material] ? material : pair?.[1]),
      ];
    }
    if (a.selfDefense || a.effect === 'cover') pair = ['ward', pair?.[1]];
    if (a.sabotage) pair = ['seal', 'spectral'];
    if (a.slowOnly) pair = ['frost', 'water'];
    if (!pair?.[0] || !palette[pair[1]]) return null;
    // Individual species keep their actual material even when sharing a tactical action.
    return Object.freeze({
      action: pair[0],
      material: pair[1],
      colors: palette[pair[1]],
      trueForm: identity.variant === 'true',
      signature: !!a.rogueSignature,
      role: identity.role,
      ...(source.profile ? { profile: source.profile } : {}),
    });
  }
  let manifest = { version: 1, effects: {} },
    manifestSerial = 0;
  const disabled = new Set();
  function installManifest(m) {
    manifestSerial++;
    const valid = !V.validateManifest(m).length;
    manifest = valid ? m : { version: 1, effects: {} };
    return valid;
  }
  async function loadManifest() {
    const serial = ++manifestSerial;
    try {
      const res = await fetch('./assets/vfx/manifest.json');
      if (!res.ok) {
        if (serial === manifestSerial) installManifest({ version: 1, effects: {} });
        return false;
      }
      const m = await res.json();
      return serial === manifestSerial && installManifest(m);
    } catch {
      if (serial === manifestSerial) installManifest({ version: 1, effects: {} });
      return false;
    }
  }
  function stageAsset(ctx, screen, f, stage, elapsed) {
    const entry = manifest.effects?.[f.identity?.id];
    const asset =
      (f.identity?.variant === 'true' && entry?.variants?.true?.[stage]) || entry?.stages?.[stage];
    const sprites = root.PrototypeSprites;
    if (!V.validAsset(asset) || !sprites?.definition) return false;
    const definition = sprites.definition(asset.spriteKey);
    if (!definition || (asset.clip && !definition.clips?.[asset.clip])) return false;
    return sprites.drawStage(ctx, asset.spriteKey, screen(f), {
      clip: asset.clip,
      elapsedMs: elapsed * 1000,
      scale: asset.scale || 1,
    });
  }
  function localVisible(ctx, screen, f, stage) {
    const transform = ctx.getTransform?.(),
      sx = Math.abs(transform?.a || 1),
      sy = Math.abs(transform?.d || sx),
      width = (ctx.canvas?.width || 900) / sx,
      height = (ctx.canvas?.height || 600) / sy,
      entry = manifest.effects?.[f.identity?.id],
      asset =
        (f.identity?.variant === 'true' && entry?.variants?.true?.[stage]) ||
        entry?.stages?.[stage],
      definition = V.validAsset(asset) && root.PrototypeSprites?.definition?.(asset.spriteKey),
      scale = (asset?.scale || 1) * (definition?.scale || 1),
      margin = Math.max(
        96,
        (definition?.displayWidth || 0) * scale,
        (definition?.displayHeight || 0) * scale,
      ),
      p = screen(f);
    return (
      p.x + margin >= 0 && p.x - margin <= width && p.y + margin >= 0 && p.y - margin <= height
    );
  }
  function enabled(game, identity, stage) {
    return game.enemyVfxEnabled !== false && !disabled.has(identity.id + ':' + stage);
  }
  function rollback(id, stage, value = true) {
    const key = id + ':' + stage;
    value ? disabled.add(key) : disabled.delete(key);
  }
  function active(game) {
    return (
      typeof game.enemyVfxEpoch === 'function' &&
      game.enemyVfxEnabled !== false &&
      game.hero.hp > 0 &&
      !game.s.challenge?.pending &&
      !game.s.challenge?.gameOver
    );
  }
  function valid(game, f) {
    return (
      !f.audioOnly &&
      f.zone === game.zoneId &&
      f.epoch === (game.enemyVfxEpoch?.() || 0) &&
      game.hero.hp > 0 &&
      !game.s.challenge?.pending &&
      !game.s.challenge?.gameOver &&
      game.zone().enemies.some((e) => e.id === f.source && e.hp > 0 && !e.returning)
    );
  }
  const deliveries = new WeakMap();
  function queue(events, game, current) {
    const epoch = game.enemyVfxEpoch?.() || 0;
    let delivered = deliveries.get(game);
    if (!delivered || delivered.epoch !== epoch) {
      delivered = { epoch, ids: new Set() };
      deliveries.set(game, delivered);
    }
    const next = current.filter((f) => f.type !== 'enemyVfx' || valid(game, f)),
      ids = new Set(next.filter((f) => f.type === 'enemyVfx').map((f) => f.eventId));
    for (const f of events)
      if (
        f.type === 'enemyVfx' &&
        f.stage !== 'windup' &&
        valid(game, f) &&
        !ids.has(f.eventId) &&
        !delivered.ids.has(f.eventId) &&
        game.s.time - f.at <= f.duration &&
        recipe(f.identity, f.geometry, f) &&
        enabled(game, f.identity, f.stage)
      ) {
        // Ground footprint is already the payoff: victim accents remain tiny and subordinate.
        next.push({
          ...f,
          life: f.duration,
          max: f.duration,
          priority: f.identity.tier === 'boss' || f.identity.tier === 'captain' ? 5 : 3,
        });
        ids.add(f.eventId);
        delivered.ids.add(f.eventId);
        while (delivered.ids.size > 512) delivered.ids.delete(delivered.ids.values().next().value);
      }
    return next;
  }
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function line(ctx, screen, points, color, width = 1.6) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach((p, j) => {
      const q = screen(p);
      j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
    });
    ctx.stroke();
  }
  function curve(ctx, screen, a, b, c, color, width = 1.6) {
    const p = screen(a),
      q = screen(b),
      r = screen(c);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(q.x, q.y, r.x, r.y);
    ctx.stroke();
  }
  function ellipse(ctx, screen, point, rx, ry, color, width = 1.5) {
    const p = screen(point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  function chip(ctx, screen, p, size, colors, height = 0) {
    const q = screen(p);
    ctx.fillStyle = colors[1];
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(q.x - size, q.y - height);
    ctx.lineTo(q.x - size * 0.35, q.y - size * 0.8 - height);
    ctx.lineTo(q.x + size, q.y - size * 0.3 - height);
    ctx.lineTo(q.x + size * 0.65, q.y + size * 0.5 - height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  function offset(p, r, angle) {
    return { x: p.x + Math.cos(angle) * r, y: p.y + Math.sin(angle) * r };
  }
  function arc(ctx, screen, p, r, angle, half, color, width = 2) {
    line(
      ctx,
      screen,
      Array.from({ length: 13 }, (_, j) => offset(p, r, angle - half + (j * half) / 6)),
      color,
      width,
    );
  }
  function dust(ctx, screen, p, r, progress, colors, n = 4) {
    for (let j = 0; j < n; j++) {
      const q = offset(p, r * (0.3 + progress * 0.5), j * 2.4);
      ellipse(ctx, screen, q, 4 + progress * 5, 2 + progress, colors[j % 2], 1.4);
    }
  }
  // Ground anchors stay in world space. Lift and planar highlights are in
  // screen pixels so even the far side of an isometric fracture has relief.
  function facet(ctx, points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const [x, y] = points[i];
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  function fracture(ctx, screen, p, r, t, n, ice = false) {
    const lift = Math.sin(Math.PI * Math.pow(t, 0.7)),
      scale = Math.min(1.25, r / 88);
    const [seam, face, top, glint] = ice
      ? ['#285384', '#528fd0', '#9ce4fc', '#efffff']
      : ['#392c29', '#97694b', '#e1b57b', '#fff0bc'];
    for (let j = 0; j < n; j++) {
      const a = 0.45 + (j * 2 * Math.PI) / n + 0.13 * Math.sin(j * 7),
        end = offset(p, r * (0.74 + 0.18 * Math.sin(j * 5)), a),
        bend = offset(p, r * 0.43, a + 0.19),
        crack = [offset(p, r * 0.1, a), bend, offset(p, r * 0.56, a - 0.06), end];
      line(ctx, screen, crack, seam, 4 * scale);
      line(ctx, screen, [bend, offset(p, r * 0.68, a + 0.48)], seam, 2 * scale);
      line(ctx, screen, crack, top, 1.3 * scale);
      const q = screen(offset(p, r * (0.39 + 0.19 * t + 0.09 * (j % 2)), a)),
        w = scale * (ice ? 6 : 8 + (j % 3)),
        h = scale * (ice ? 32 : 13 + (j % 3) * 6) * (0.23 + 0.77 * lift),
        x = q.x,
        y = q.y + 3,
        lean = w * 1.45 * Math.cos(a + 0.75),
        left = [x - w, y - 2],
        foot = [x + w * 0.25, y + 4],
        right = [x + w, y],
        tip = [x + lean, y - h],
        ridge = [x + lean * 0.5 + w * 0.2, y - h * 0.62],
        back = [x - w * 0.74 + lean * 0.6, y - h * (ice ? 0.46 : 0.66)],
        lip = [x + w * 0.75 + lean * 0.5, y - h * (0.35 + 0.18 * (j % 3))];
      facet(ctx, [left, back, ridge, foot], face);
      facet(ctx, [foot, ridge, lip, right], seam);
      facet(ctx, [back, tip, lip, ridge], top);
      facet(ctx, [back, tip, ridge], glint);
      if (!ice) {
        facet(ctx, [left, [x - w * 1.5, y + 2], [x - w * 0.8, y - h * 0.44], foot], '#643d2e');
        facet(ctx, [[x - w * 1.5, y + 2], [x - w * 0.8, y - h * 0.44], left], top);
        facet(ctx, [ridge, [x + w * 0.45, y - h * 0.16], foot], '#75452d');
      }
      chip(
        ctx,
        screen,
        offset(p, r * (0.55 + t * 0.29), a - 0.18),
        scale * (2 + (j % 3)),
        [glint, face],
        lift * (9 + (j % 3) * 9) * scale,
      );
    }
  }
  // A curled crest with a thick leading lip and a tapered, broken tail.
  // Rotation stays local. No travelling damage wave or inward pull.
  function crest(ctx, screen, p, r, rec, t, n) {
    const ash = rec.material === 'ash',
      flame = rec.material === 'ember',
      root = rec.material === 'root';
    const [light, dark] = ash
      ? ['#ddcaff', '#644583']
      : flame
        ? ['#ffdc87', '#b24326']
        : root
          ? ['#dcf39c', '#486136']
          : rec.material === 'water'
            ? ['#c2faff', '#247d9e']
            : rec.colors;
    for (let j = 0; j < n; j++) {
      const a = (j * 2 * Math.PI) / n + (root ? 0.5 : t * 3.4),
        outer = [],
        inner = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14,
          swell = Math.sin(Math.PI * u),
          theta = a + u * (root ? 1 : 2.45),
          dist = r * (0.38 + 0.4 * u + 0.05 * Math.sin(7 * u + j)),
          q = screen(offset(p, dist, theta)),
          b = screen(offset(p, dist - r * 0.16 * swell, theta)),
          h =
            Math.min(32, r * 0.34) *
            swell *
            (0.56 + 0.44 * Math.sin(Math.PI * t)) *
            (ash ? 1.35 : 1);
        outer.push([q.x, q.y - h]);
        inner.push([b.x, b.y - h * 0.57]);
        if (i === 10 || i === 12) {
          const x = q.x,
            y = q.y - h,
            side = Math.sign(Math.cos(theta + 0.8)) || 1;
          facet(
            ctx,
            [
              [x - 3, y + 1],
              [x + side * 7, y - (root ? 13 : 8)],
              [x + 3, y],
            ],
            light,
          );
        }
      }
      // Leave the creature readable through the curl, with a solid leading lip.
      ctx.save();
      ctx.globalAlpha *= ash ? 0.46 : 0.68;
      facet(ctx, outer.concat([...inner].reverse()), dark);
      ctx.restore();
      facet(
        ctx,
        outer.concat(
          inner
            .map(([x, y], i) => [(x + outer[i][0] * 3) / 4, (y + outer[i][1] * 3) / 4])
            .reverse(),
        ),
        light,
      );
      chip(
        ctx,
        screen,
        offset(p, r * 0.8, a + 1.4),
        2.7,
        [light, dark],
        8 + Math.sin(t * Math.PI) * 25,
      );
    }
  }
  function surface(ctx, screen, p, r, rec, progress, n = 5, angle = 0) {
    const [light, dark] = rec.colors,
      mat = rec.material;
    for (let j = 0; j < n; j++) {
      const t = j * 2.399,
        q = offset(p, r * (0.22 + (j % 3) * 0.2), t);
      if (mat === 'stone' || rec.action === 'frost') {
        const ice = rec.action === 'frost';
        chip(
          ctx,
          screen,
          q,
          ice ? 5 : 6,
          ice ? ['#eaffff', '#70b6eb'] : rec.colors,
          14 * Math.sin(progress * Math.PI),
        );
      }
      if (rec.action === 'frost') {
        const end = offset(q, 10 + progress * 9, t);
        line(ctx, screen, [q, end], dark, 3);
        line(ctx, screen, [q, end], light, 1.5);
        for (const side of [-1, 1])
          line(ctx, screen, [offset(q, 7, t), offset(q, 12, t + side * 0.5)], light, 1.4);
      } else if (mat === 'stone' || mat === 'steel' || mat === 'bone') {
        if (rec.action === 'fall' || rec.action === 'bombard')
          chip(ctx, screen, q, 4 + (j % 2) * 2, rec.colors, (1 - progress) * 18);
        else
          line(
            ctx,
            screen,
            [q, offset(q, 8 + progress * 10, t + 0.45), offset(q, 15 + progress * 17, t + 0.2)],
            j % 2 ? light : dark,
            1.8,
          );
      } else if (mat === 'root') {
        curve(
          ctx,
          screen,
          offset(q, 16, t + Math.PI),
          offset(q, 11, t + 0.8),
          offset(q, 17 + progress * 12, t),
          dark,
          3.2,
        );
        curve(
          ctx,
          screen,
          offset(q, 16, t + Math.PI),
          offset(q, 11, t + 0.8),
          offset(q, 17 + progress * 12, t),
          light,
          1.2,
        );
        line(ctx, screen, [q, offset(q, 10, t + 1.1)], light, 1.3);
      } else if (mat === 'water' || mat === 'mire') {
        if (mat === 'water') arc(ctx, screen, q, 9 + progress * 17, angle + j, 0.65, light, 1.6);
        else {
          ellipse(ctx, screen, q, 7 + progress * 7, 2 + progress * 2, dark, 2.6);
          ellipse(ctx, screen, q, 5 + progress * 5, 1.7, light, 1.2);
        }
      } else if (mat === 'ember') {
        const a = screen(q);
        ctx.fillStyle = j % 2 ? dark : light;
        ctx.beginPath();
        ctx.moveTo(a.x - 3, a.y + 1);
        ctx.quadraticCurveTo(
          a.x - 5,
          a.y - 5,
          a.x + (j % 2 ? 3 : -2),
          a.y - 9 - (1 - progress) * 9,
        );
        ctx.quadraticCurveTo(a.x + 5, a.y - 3, a.x + 3, a.y + 1);
        ctx.fill();
      } else if (mat === 'shadow' || mat === 'spectral') {
        curve(ctx, screen, offset(q, 14, t), offset(q, 7, t + 0.8), offset(q, 2, t), dark, 3.5);
        curve(ctx, screen, offset(q, 13, t), offset(q, 7, t + 0.8), q, light, 1.5);
      } else dust(ctx, screen, q, 6, progress, rec.colors, 1);
    }
  }
  function clipShapes(ctx, screen, shapes) {
    ctx.beginPath();
    for (const points of shapes) {
      points.forEach((q, j) => {
        const p = screen(q);
        j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
      });
      ctx.closePath();
    }
    ctx.clip();
  }
  // Project both edges from world space so the stroke respects foreshortening.
  function rake(ctx, screen, center, radius, angle, half, rec, t) {
    const claws = rec.action === 'claw',
      jaws = rec.action === 'bite';
    if (jaws) {
      // Both rows start near the caster and close towards the cone axis.
      // Project after constructing the teeth so oblique bites stay inside the cone.
      const spread = Math.min(half * 0.84, 0.53) * (0.08 + 0.92 * (1 - Math.min(1, t * 2.3)) ** 2);
      const end = radius * (0.94 - 0.12 * t);
      const gap = end * Math.sin(spread);
      for (const side of [-1, 1]) {
        const row = Array.from({ length: 17 }, (_, i) => {
          const u = i / 16;
          const axis = offset(center, radius * 0.19 * (1 - u) + end * Math.cos(spread) * u, angle);
          return offset(axis, gap * u, angle + (side * Math.PI) / 2);
        });
        line(ctx, screen, row, '#32452d', 7);
        line(ctx, screen, row, '#a5b978', 4);
        for (let i = 3; i < 16; i += 2) {
          const a = screen(row[i - 1]),
            b = screen(row[i + 1]);
          const depth = Math.min(i % 4 === 1 ? 12 : 18, (gap * i) / 16);
          const tip = screen(offset(row[i], depth, angle - (side * Math.PI) / 2));
          facet(
            ctx,
            [
              [a.x, a.y],
              [b.x, b.y],
              [tip.x, tip.y],
            ],
            '#fff3c5',
          );
        }
      }
      return;
    }
    const count = claws ? 3 : 1;
    for (let j = 0; j < count; j++) {
      const path = [],
        edge = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16,
          along = -1 + u * (1.25 + 0.75 * Math.min(1, t * 3)) + 0.15 * t;
        const a = angle + half * along * 0.94;
        const r =
          radius * ((claws ? 0.51 + j * 0.13 : 0.7) + 0.12 * t + 0.06 * Math.sin(u * Math.PI));
        const width = Math.min(13, radius * 0.085) * Math.sin(u * Math.PI) * (claws ? 1.05 : 1.45);
        path.push(offset(center, r, a));
        edge.push(offset(center, r - width, a));
      }
      line(ctx, screen, path, claws ? '#5d3625' : rec.colors[1], 5);
      if (claws) {
        for (const i of [6, 11, 14])
          chip(ctx, screen, path[i], 3.2, ['#ffe6ae', '#8d532d'], (i - 2) * Math.sin(t * Math.PI));
        line(ctx, screen, path, '#9d6036', 3);
      }
      for (const point of edge.reverse()) {
        const q = screen(point);
        ctx.lineTo(q.x, q.y);
      }
      ctx.fillStyle = claws ? '#ffc57c' : rec.colors[0];
      ctx.fill();
      line(ctx, screen, path, '#fff2d3', 1.45);
    }
  }
  // Instant line hits leave a full-length wake. No travelling damage front.
  function wake(ctx, screen, from, to, rec, t, width) {
    const dx = to.x - from.x,
      dy = to.y - from.y,
      len = Math.hypot(dx, dy) || 1;
    for (const side of [-1, 1]) {
      const points = [];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18,
          w =
            side * width * Math.sin(Math.PI * u) * (0.56 + 0.32 * Math.sin(11 * u - 6 * t + side));
        points.push({ x: from.x + u * dx - (dy * w) / len, y: from.y + u * dy + (dx * w) / len });
      }
      const bank = points.map((p, i) => ({
        x: p.x + ((side * dy) / len) * width * 0.44 * Math.sin((i * Math.PI) / 18),
        y: p.y - ((side * dx) / len) * width * 0.44 * Math.sin((i * Math.PI) / 18),
      }));
      facet(
        ctx,
        points.concat(bank.reverse()).map((p) => {
          const q = screen(p);
          return [q.x, q.y];
        }),
        rec.material === 'water' ? '#2784ac' : rec.colors[1],
      );
      for (let j = 3; j < 18; j += 5)
        chip(ctx, screen, points[j], 3, rec.colors, (5 + j) * Math.sin(t * Math.PI));
      line(ctx, screen, points, rec.colors[1], 5);
      line(ctx, screen, points, rec.colors[0], 1.9);
    }
  }
  // Each tactical action leaves a short-lived mark inside its resolved area.
  // Use the release footprint, never a target prediction during a mobile cast.
  function tacticalMark(ctx, screen, a, rec, t, density) {
    const [light, dark] = rec.colors,
      r = a.radius,
      heading = a.angle || 0;
    if (!(r > 0)) return;
    const ring = (range, angle) => offset(a, r * range, angle);
    const dust = rec.material === 'dust',
      root = rec.action === 'bind' || rec.action === 'roots';
    if (root) {
      for (let j = 0; j < density; j++) {
        const angle = j * 2.4;
        const base = screen(ring(0.75, angle)),
          tip = screen(ring(0.16 + 0.48 * (1 - t) ** 2, angle + 0.82));
        const x = base.x,
          y = base.y,
          dx = tip.x - x,
          dy = tip.y - y;
        if (dust) {
          ctx.save();
          ctx.globalAlpha *= 0.55;
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.ellipse(
              x + dx * k * 0.32,
              y + dy * k * 0.32 - 13 * t,
              7 + 5 * t,
              5 + k,
              0,
              0,
              Math.PI * 2,
            );
            ctx.fillStyle = k === 1 ? dark : light;
            ctx.fill();
          }
          ctx.restore();
        } else {
          const knee = screen(ring(0.48, angle + 0.12));
          facet(
            ctx,
            [
              [x, y],
              [knee.x, knee.y - 6],
              [tip.x, tip.y - 13],
              [knee.x + 4, knee.y + 3],
            ],
            dark,
          );
          facet(
            ctx,
            [
              [x, y],
              [knee.x, knee.y - 6],
              [tip.x, tip.y - 13],
              [knee.x, knee.y - 3],
            ],
            light,
          );
          facet(
            ctx,
            [
              [knee.x, knee.y],
              [knee.x - 3, knee.y - 14],
              [knee.x + 5, knee.y - 4],
            ],
            light,
          );
        }
      }
    } else if (['shove', 'pivot', 'withdraw', 'howl', 'command'].includes(rec.action)) {
      const spread = rec.action === 'howl' || rec.action === 'command';
      for (let j = 0; j < (spread ? density : 3); j++) {
        const angle = spread
          ? (j * 2 * Math.PI) / density
          : heading + (j - 1) * 0.58 + (rec.action === 'withdraw' ? Math.PI : 0);
        const travel = 0.31 + 0.58 * Math.sqrt(t),
          curl = rec.action === 'pivot' ? 0.85 : 0;
        const at = (dist, delta) => {
          const p = screen(ring(dist, angle + delta));
          return [p.x, p.y];
        };
        const tip = at(travel, 0),
          back = at(travel - 0.24, -curl);
        for (const side of [-1, 1]) {
          const wing = at(travel - 0.29, -curl + side * 0.31);
          facet(ctx, [tip, wing, back], dark);
          facet(ctx, [tip, wing, at(travel - 0.12, -curl * 0.35)], light);
        }
      }
    }
  }
  function wedgeSplit(ctx, screen, a, t) {
    const at = (forward, side) => offset(offset(a, forward, a.angle), side, a.angle + Math.PI/2);
    ctx.save();
    ctx.globalAlpha *= Math.min(1, (1-t)*2);
    const length = Math.min(1, 0.55 + 2*t);
    for (const sign of [-1,1]) {
      const path = [[30,0],[48,21],[41,37],[57,54],[49,72],[59,94]]
        .map(([x,y]) => at(x, sign*y*length));
      line(ctx, screen, path, '#332635', 5);
      line(ctx, screen, path, '#e9c48b', 1.5);
    }
    const point = (x,y) => {
      const p = screen(at(x,y));
      return [p.x, p.y - 6*(1-t)];
    };
    facet(ctx, [point(17,-16),point(54,0),point(17,16)], '#302537');
    facet(ctx, [point(20,-12),point(48,0),point(20,12)], '#63bfaa');
    facet(ctx, [point(20,-12),point(48,0),point(23,0)], '#fff0c4');
    ctx.restore();
  }
  function footprint(ctx, screen, f, game, progress, density) {
    const a = f.geometry,
      rec = recipe(f.identity, a, f),
      fx = FX;
    if (!rec || !fx) return;
    if (a.wedge) return wedgeSplit(ctx, screen, a, progress);
    if (a.captainProfile === 'vale-mason' && a.arenaLines)
      return fx.masonStone(ctx, screen, a, progress);
    if (rec.action === 'bind' && rec.material === 'dust') return;
    if (a.selfDefense || a.kind === 'summon' || a.kind === 'volley' || a.kind === 'ring') return;
    const patches = game.attackPatches(a),
      // The floor has its own animation. Clip the direct strike to its cone.
      shapes = fx.warningShapes(a, patches, false);
    ctx.save();
    clipShapes(ctx, screen, shapes);
    ctx.globalAlpha = 0.96 * Math.min(1, (1 - progress) * 1.6);
    if (a.rogueMove && a.kind === 'circle') tacticalMark(ctx, screen, a, rec, progress, density);
    if (a.kind === 'cone' || a.kind === 'sector') {
      const center = { x: a.x, y: a.y },
        half = a.angleDegrees ? (a.angleDegrees * Math.PI) / 360 : a.kind === 'sector' ? 0.65 : 1.1;
      // The actor-sized weapon stays local. Carry its material to the
      // actual impact boundary inside the same world-space clip as the warning.
      if (a.kind === 'cone' && (a.captainSkill || f.identity.id.startsWith('boss/')) && !a.rogueMove) {
        const t = Math.min(1, progress * 2.5);
        const front = a.radius * (1 - 0.14 * (1 - t) ** 2);
        ctx.save();
        ctx.globalAlpha *= 0.8 * (1 - progress);
        arc(ctx, screen, center, front, a.angle, half, rec.colors[1], 4);
        arc(ctx, screen, center, front, a.angle, half, rec.colors[0], 1.8);
        if (rec.action === 'slam') {
          for (let j = -3; j <= 3; j++) {
            const angle = a.angle + j * half / 3.5;
            const edge = offset(center, front, angle);
            line(ctx, screen, [offset(center, front * 0.68, angle),
              offset(center, front * 0.83, angle + 0.04), edge], rec.colors[0], 1.5);
            chip(ctx, screen, edge, 4, rec.colors, j + progress * 7);
          }
        }
        ctx.restore();
      }
      if (f.identity.id === 'boss/archive/0') anchorWake(ctx, screen, a, half, progress);
      else if (['cleave', 'claw', 'bite', 'sweep'].includes(rec.action)) {
        rake(ctx, screen, center, a.radius, a.angle, half, rec, progress);
      } else {
        for (let j = 0; j < density; j++) {
          const p = offset(
            center,
            a.radius * (0.2 + progress * 0.55),
            a.angle + ((j - (density - 1) / 2) * half) / density,
          );
          if (rec.action === 'breath' || rec.action === 'pressure') {
            const ray = a.angle + ((j - (density - 1) / 2) * half) / density;
            // Flickering tongues overlap at the mouth and break into embers.
            const fire = rec.action === 'breath',
              length = 0.69 + 0.19 * Math.sin(progress * 9 + j * 4);
            for (const inner of [false, true]) {
              const left = [],
                right = [];
              for (let k = 0; k <= 12; k++) {
                const u = k / 12,
                  reach =
                    a.radius *
                    ((fire ? 0.26 : 0.09) + (length - (fire ? 0.17 : 0)) * u * (inner ? 0.77 : 1)),
                  tilt = ray + 0.12 * Math.sin(8 * u - 9 * progress + j),
                  width =
                    (inner ? 0.13 : 0.26) *
                    Math.sin(Math.PI * u) *
                    (0.81 + 0.19 * Math.cos(11 * u + j));
                for (const sign of [-1, 1]) {
                  const q = screen(offset(center, reach, tilt + sign * width));
                  (sign === 1 ? left : right).push([q.x, q.y - 10 * Math.sin(u * Math.PI)]);
                }
              }
              facet(
                ctx,
                left.concat(right.reverse()),
                fire
                  ? inner
                    ? '#ffcb62'
                    : j % 2
                      ? '#ee7739'
                      : '#bb4025'
                  : inner
                    ? '#dfcadd'
                    : '#775d87',
              );
            }
            chip(
              ctx,
              screen,
              offset(center, a.radius * (length + 0.09), ray),
              3,
              rec.colors,
              11 * progress,
            );
          }
          surface(ctx, screen, p, 18, rec, progress, 2, a.angle);
        }
      }
    } else if (a.kind === 'line') {
      for (const o of a.count === 2 ? [-85, 85] : [0]) {
        const side = { x: -Math.sin(a.angle) * o, y: Math.cos(a.angle) * o },
          from = { x: a.fromX + side.x, y: a.fromY + side.y },
          to = { x: a.x + side.x, y: a.y + side.y };
        for (let j = 0; j < density; j++) {
          const t = (j + 0.5) / density,
            p = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
          surface(ctx, screen, p, 18, rec, progress, 2, a.angle);
        }
        if (rec.action === 'channel' || rec.action === 'rush')
          wake(ctx, screen, from, to, rec, progress, 24);
      }
    } else
      for (const p of patches) {
        if (groundAccent(ctx, screen, p, p.radius, progress, f.identity.id, density)) continue;
        if (rec.action === 'frost' || f.identity.id === 'boss/mine/0') {
          fracture(ctx, screen, p, p.radius, progress, density + 2, rec.action === 'frost');
          continue;
        }
        if (['pool', 'pressure', 'roots', 'rupture', 'bombard'].includes(rec.action))
          crest(ctx, screen, p, p.radius, rec, progress, 3);
        if (['slam', 'landing', 'bombard'].includes(rec.action)) {
          arc(ctx, screen, p, p.radius * (0.25 + progress * 0.4), 0.6, 2.5, rec.colors[1], 3);
          arc(ctx, screen, p, p.radius * (0.28 + progress * 0.4), 0.6, 2.4, rec.colors[0], 1.3);
        }
        if (['slam', 'landing', 'bombard', 'rupture'].includes(rec.action)) {
          for (let j = 0; j < density; j++) {
            const a = j * 2.4,
              base = offset(p, p.radius * (0.18 + 0.49 * progress), a);
            chip(
              ctx,
              screen,
              base,
              3 + (j % 3),
              rec.colors,
              Math.sin(progress * Math.PI) * (9 + (j % 3) * 5),
            );
          }
        }
        if (rec.action === 'landing' && rec.material === 'fur')
          for (let j = 0; j < 3; j++)
            line(
              ctx,
              screen,
              [offset(p, p.radius * 0.15, j * 0.22 + 2), offset(p, p.radius * 0.6, j * 0.22 + 2)],
              rec.colors[0],
              2,
            );
        else surface(ctx, screen, p, p.radius, rec, progress, density, a.angle);
      }
    ctx.restore();
  }
  // Fold each ridge along the projected front. Its feet always sit inside
  // the live collision band. The dark face keeps the crest legible at night.
  function movingFront(ctx, screen, h, rec, density) {
    const r = h.radius,
      width = Math.min(R.combatGeometry.ringHalfWidth * 0.8, r * 0.55);
    if (!(width > 0) || h.gaps || h.gapAngle != null) return;
    const frost = h.slowOnly || rec.action === 'frost',
      rock = rec.material === 'stone';
    const [edge, face, shade] = frost
      ? ['#e4ffff', '#79c6de', '#285478']
      : rock
        ? ['#ffe0a3', '#af7950', '#442f30']
        : ['#ffdfb0', '#dc865c', '#623640'];
    const n = density * 9,
      step = (2 * Math.PI) / n;
    const point = (a, dr, lift = 0) => {
      const p = screen(offset(h, r + dr, a));
      return [p.x, p.y - lift];
    };
    for (let j = 0; j < n; j++) {
      const a = j * step,
        b = a + step,
        beat = Math.sin(7 * h.age + 2.4 * j),
        height = Math.min(width, (rock ? 9 : 12) + beat * 5 + (j % 3) * 2);
      const foot = point(a, -width * 0.8),
        lip = point(a + step * 0.42, width * 0.66),
        end = point(b, -width * 0.58);
      if (!rock && !frost) {
        const mid = point(b, width * 0.5, height * 0.55);
        facet(ctx, [foot, lip, mid, point(b + step * 0.65, -width * 0.4), end], shade);
        facet(ctx, [foot, lip, mid, point(b + step * 0.65, -width * 0.4), point(b, 0)], face);
        facet(ctx, [lip, mid, point(b + step * 0.34, 0), point(b, 0, height * 0.36)], edge);
      } else {
        const peak = point(a + step * (0.53 + beat * 0.21), width * 0.12, height);
        const shoulder = point(a + step * 0.32, -width * 0.2, height * (rock ? 0.9 : 0.43));
        facet(ctx, [foot, shoulder, peak, end, lip], shade);
        facet(ctx, [shoulder, peak, lip, foot], face);
        facet(ctx, [shoulder, peak, rock ? point(a + step * 0.55, 0, height * 0.64) : lip], edge);
        if (frost)
          facet(
            ctx,
            [end, point(b, -width * 0.46, height * 0.57), point(b - step * 0.14, 0)],
            face,
          );
      }
      const [x, y] = point(a, -width * 0.27, height + 3 + 4 * beat);
      facet(
        ctx,
        [
          [x - 2, y],
          [x + 1, y - 3],
          [x + 3, y + 1],
          [x, y + 2],
        ],
        edge,
      );
    }
  }

  // A draining floor pulls light into broken seams. In the marsh, bubbles
  // rise out of the mud. The caller clips both to the real patch.
  function basin(ctx, screen, h, rec, density) {
    const drain = rec.material === 'spectral',
      mud = rec.material === 'mire',
      t = h.age || 0;
    if (!drain && !mud && rec.material !== 'water' && rec.material !== 'ember') return;
    const [light, body, shade] = drain
      ? ['#ffe2ff', '#ba79ee', '#341e50']
      : mud
        ? ['#d4da82', '#899450', '#263e31']
        : [...rec.colors, '#282134'];
    ctx.globalAlpha = 0.74 * Math.min(1, h.life * 4);
    const p = screen(h);
    for (let j = 0; j < density + 2; j++) {
      const a = j * 2.4 + h.x * 0.01,
        k = (t * 0.74 + j * 0.39) % 1;
      const at = (r, da = 0) => {
        const q = screen(offset(h, h.radius * r, a + da));
        return [q.x, q.y];
      };
      const start = at(0.12),
        fork = at(0.46, 0.36),
        tip = at(0.9 - (j % 3) * 0.08, 0.18);
      if (drain) {
        facet(ctx, [[p.x, p.y], at(0.45, 0.23), tip, fork, at(0.62, 0.83), at(0.34, 0.5)], shade);
        facet(ctx, [start, fork, tip, at(0.47, 0.43)], body);
        const [x, y] = at(0.74 - k * 0.54, 0.23 + k * 0.19),
          w = 3 * Math.sin(Math.PI * k),
          l = w * 6;
        facet(
          ctx,
          [
            [x - w, y],
            [x - 2 * w, y - l * 0.53],
            [x + w, y - l],
            [x + w * 0.25, y - l * 0.49],
            [x + w, y],
          ],
          body,
        );
        facet(
          ctx,
          [
            [x - w, y],
            [x - w, y - l * 0.57],
            [x + w * 0.4, y],
          ],
          light,
        );
      } else {
        const [x, y] = fork;
        facet(ctx, [start, at(0.52, 0.62), tip, at(0.46, 0.76)], shade);
        facet(ctx, [fork, tip, at(0.55, 0.53)], body);
        const size = 1 + 4 * Math.sin(Math.PI * k);
        ctx.beginPath();
        ctx.arc(x, y - k * 11, size, 0, Math.PI * 2);
        ctx.fillStyle = body;
        ctx.fill();
        ctx.strokeStyle = light;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y - k * 11, size, 3.4, 5);
        ctx.stroke();
      }
    }
  }

  // Compact, actor-owned activations. Most physical swings and tactical
  // actions have no aura. Preserve their actual weapon and ground language.
  function activation(ctx, screen, f, rec, t, stage) {
    const id = f.identity?.id || '',
      q = screen(f),
      x = q.x,
      y = q.y;
    const rise = stage === 'windup' ? t : 1 - t;
    if (id === 'boss/archive/0') {
      // The Keeper drags the chain up from a pool before sweeping the anchor.
      const side = Math.cos(f.geometry.angle) - Math.sin(f.geometry.angle) < 0 ? -1 : 1;
      for (let i = 0; i < 4; i++) {
        const px = x + side * (19 + i * 4),
          py = y - 9 - i * 5 - rise * 7;
        ctx.beginPath();
        ctx.ellipse(px, py, i % 2 ? 1.7 : 3.4, 4.6, -side * 0.53, 0, Math.PI * 2);
        ctx.strokeStyle = '#243c44';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = '#bdd6cc';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      arc(ctx, screen, f, 24 + rise * 15, f.geometry.angle, 1.1, '#94ccc9', 2);
      return;
    }
    if (stage !== 'phase' && !['call', 'command', 'howl', 'frenzy'].includes(rec.action)) return;
    const [light, dark] = rec.colors;
    if (rec.material === 'mire' || rec.material === 'water') {
      for (let j = 0; j < 3; j++) {
        const p = offset(f, 18 + j * 8, j * 2.4 + t);
        ellipse(ctx, screen, p, 5 + t * 10, 2 + t * 3, light);
        const a = screen(p);
        ctx.beginPath();
        ctx.arc(a.x, a.y - 6 - t * (16 + j * 5), 2 + j * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = dark;
        ctx.fill();
        ctx.strokeStyle = light;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    } else if (rec.material === 'spectral' || rec.material === 'shadow') {
      for (let j = 0; j < 3; j++) {
        const dir = j % 2 ? 1 : -1,
          base = x + dir * (19 + j * 5),
          top = y - 15 - 31 * rise;
        ctx.beginPath();
        ctx.moveTo(base, y);
        ctx.bezierCurveTo(base + 18 * dir, y - 18, base - 13 * dir, top + 14, base + 5 * dir, top);
        ctx.bezierCurveTo(base - 3 * dir, top + 14, base + 26 * dir, y - 14, base, y);
        ctx.fillStyle = j === 1 ? light : dark;
        ctx.fill();
      }
    } else if (rec.material === 'ember' || rec.material === 'ash') {
      for (let j = 0; j < 7; j++) {
        const s = screen(offset(f, 25 + (j % 3) * 4, j * 2.4)),
          b = s.y - ((t * (23 + j * 5) + j * 7) % 39);
        facet(
          ctx,
          [
            [s.x - 3, b],
            [s.x + 2, b - 7],
            [s.x + 1, b],
          ],
          j % 2 ? '#ffba57' : '#d45532',
        );
      }
    } else if (rec.material === 'bone') {
      for (let j = 0; j < 5; j++) {
        const p = screen(offset(f, 34, j * 1.257)),
          h = rise * (12 + (j % 2) * 7);
        facet(
          ctx,
          [
            [p.x - 4, p.y],
            [p.x - 3, p.y - h],
            [p.x + 3, p.y - h - 2],
            [p.x + 5, p.y],
          ],
          dark,
        );
        facet(
          ctx,
          [
            [p.x - 2, p.y],
            [p.x - 2, p.y - h + 1],
            [p.x + 1, p.y - h],
            [p.x + 1, p.y],
          ],
          light,
        );
      }
    } else if (rec.material === 'steel') {
      // A glint across the raised weapon, not a halo of projectiles.
      const k = 5 + 5 * rise,
        px = x + 26,
        py = y - 19 - 16 * rise;
      facet(
        ctx,
        [
          [px - k, py + 4],
          [px + 2, py - 2],
          [px + k, py - 4],
          [px, py + 2],
        ],
        '#ffebb7',
      );
      facet(
        ctx,
        [
          [px - 2, py - 8],
          [px + 1, py],
          [px + 2, py + 8],
          [px - 1, py],
        ],
        '#fff9ef',
      );
    } else if (rec.material === 'stone' || rec.material === 'dust') {
      dust(ctx, screen, f, 40, t, rec.colors, 5);
    }
  }

  function anchorWake(ctx, screen, a, half, t) {
    const angle = a.angle + half * (1.6 * Math.min(1, t * 1.65) - 0.8),
      r = a.radius;
    for (let j = 0; j < 3; j++) {
      const rail = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        rail.push(
          offset(
            a,
            r * (0.56 + j * 0.115 + 0.036 * Math.sin(u * 9 + j)),
            angle - half * (1 - u) * 1.25,
          ),
        );
      }
      line(ctx, screen, rail, '#22515e', 6 - j);
      line(ctx, screen, rail, j === 1 ? '#fcffef' : '#85c8c7', 3 - j * 0.6);
    }
    for (let j = 0; j < 7; j++) {
      const p = screen(offset(a, r * (0.64 + j * 0.038), angle - j * 0.062)),
        h = 5 + 11 * Math.sin(j * 2 + t * 4) ** 2;
      facet(
        ctx,
        [
          [p.x - 3, p.y],
          [p.x + 4, p.y - h],
          [p.x + 2, p.y],
        ],
        '#d2faf2',
      );
    }
  }

  // The slam compresses a single point. Falling rubble, buffeting wings
  // and money scattered from a treasury each have their own motion.
  function groundAccent(ctx, screen, p, r, t, id, density) {
    const lift = Math.sin(Math.PI * t);
    if (id === 'boss/abyss/2') {
      for (const side of [-1, 1])
        for (let j = 0; j < 3; j++) {
          const path = [];
          for (let i = 0; i <= 12; i++) {
            const u = i / 12;
            path.push(
              offset(
                p,
                r * (0.18 + 0.56 * u + 0.1 * t),
                side * (0.85 + u * 1.8 + t * 0.56 + j * 0.16),
              ),
            );
          }
          line(ctx, screen, path, j === 0 ? '#ffd896' : '#a7654b', 3 - j * 0.75);
        }
    } else if (id === 'captain/supply-highlands/1' || id === 'ridge') {
      for (let j = 0; j < density + 2; j++) {
        const a = screen(offset(p, r * (0.24 + t * 0.55), j * 2.4));
        const y = a.y - (12 + 7 * (j % 3)) * lift,
          w = 1 + 4 * Math.abs(Math.cos(8 * t + j));
        ctx.beginPath();
        ctx.ellipse(a.x, y, w, 5, j, 0, Math.PI * 2);
        ctx.fillStyle = '#bf752e';
        ctx.fill();
        ctx.strokeStyle = '#ffe79c';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    } else if (id === 'boss/mine/1' || id === 'captain/supply-crown/0') {
      const fall = id === 'boss/mine/1';
      for (let j = 0; j < density; j++) {
        const a = screen(offset(p, r * (0.27 + (j % 3) * 0.21), j * 2.4));
        const y = a.y - (fall ? Math.max(0, 1 - t * 3 + j * 0.19) * 29 : lift * 8),
          x = a.x,
          w = 6 + (j % 3) * 3;
        facet(
          ctx,
          [
            [x - w, y - 6],
            [x + 1, y - 3],
            [x + w, y - 6],
            [x + w - 2, y + 3],
            [x - 3, y + 5],
            [x - w, y],
          ],
          fall ? '#574947' : '#723228',
        );
        facet(
          ctx,
          [
            [x - w, y - 6],
            [x + 2, y - 11],
            [x + w, y - 6],
            [x + 1, y - 2],
          ],
          fall ? '#c1b09a' : '#f89141',
        );
        if (!fall)
          line(
            ctx,
            screen,
            [offset(p, r * 0.08, j * 2.4), offset(p, r * 0.66, j * 2.4)],
            '#ffbf62',
            2,
          );
      }
    } else if (id === 'mine') {
      for (let j = 0; j < 3; j++)
        arc(ctx, screen, p, r * (0.35 + 0.4 * t), j * 2.094, 0.86, '#d5c5a2', 4);
      dust(ctx, screen, p, r * 0.8, t, ['#c9ae86', '#795f52'], density);
    } else return false;
    return true;
  }
  // Screen offsets from the front-facing weapon hand, snout or lantern.
  // Some forced ranged roles shoot arrows without a bow in the sprite.
  const launchPoints = {
    skeleton: [24, 1],
    archer: [23, 0],
    crownguard: [24, 0],
    goblin: [30, -16],
    orc: [28, -12],
    ogre: [30, 0],
    mireling: [44, -2],
    reedbeast: [18, -6],
    ashbeast: [16, 0],
    hatchling: [16, -4],
    wolf: [34, -4],
    stalker: [16, 4],
    wraith: [26, -5],
  };
  function launchCue(ctx, screen, f) {
    const { angle, visualScale = 1 } = f.geometry,
      age = f.max - f.life;
    if (!Number.isFinite(angle) || age >= 0.145) return;
    const [, species, style] = f.identity.id.split('/'),
      mount = launchPoints[species];
    if (!mount) return;
    const origin = screen(f),
      aim = screen(offset(f, 60, angle)),
      dx = aim.x - origin.x,
      dy = aim.y - origin.y;
    const side = dx < 0 ? -1 : 1,
      t = age / 0.145,
      scale = clamp(visualScale, 0.6, 1.6);
    ctx.save();
    ctx.translate(origin.x + side * mount[0] * scale, origin.y + mount[1] * scale);
    ctx.scale(scale, scale);
    ctx.globalAlpha *= 1 - t * t;
    ctx.lineCap = 'round';
    if (style === 'arrow' && ['skeleton', 'archer', 'crownguard'].includes(species)) {
      // Single string under tension. The projectile owns the arrowhead.
      ctx.beginPath();
      ctx.moveTo(-side * 5, -19);
      ctx.lineTo(side * (4 - 8 * t), Math.sin(6 * t) * 2);
      ctx.lineTo(-side * 5, 19);
      ctx.lineWidth = 1.65;
      ctx.strokeStyle = '#ffefc1';
      ctx.stroke();
    }
    ctx.rotate(Math.atan2(dy, dx));
    if (['spit', 'cinder', 'spectral'].includes(style)) {
      for (let j = 0; j < 3; j++) {
        const x = 3 + j * 4 + t * (10 + j * 5),
          y = (j - 1) * (3 + t * 5);
        ctx.beginPath();
        ctx.ellipse(x, y, 3.6 - t * 2, 1.9 - t, (j - 1) * 0.34, 0, Math.PI * 2);
        ctx.fillStyle =
          style === 'cinder'
            ? j === 1
              ? '#fff0a1'
              : '#ff8738'
            : style === 'spectral'
              ? '#9df6ed'
              : '#deed94';
        ctx.fill();
      }
    } else {
      const thrown = style === 'stone' || style === 'axe',
        bend = thrown ? 14 : 4;
      ctx.beginPath();
      ctx.moveTo(2 * t, -bend * 0.6);
      ctx.quadraticCurveTo(4 + 7 * t, 4, 19 + 11 * t, 0);
      ctx.quadraticCurveTo(5 + 7 * t, 9, 2 * t, -bend * 0.6);
      ctx.fillStyle = style === 'axe' ? '#d6edff' : thrown ? '#f3d59e' : '#fff2c8';
      ctx.fill();
      if (thrown) {
        ctx.beginPath();
        ctx.moveTo(-4, -bend);
        ctx.quadraticCurveTo(0, 1, 10 + t * 8, 0);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = style === 'axe' ? '#94bbc3' : '#cca46b';
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function thrownBone(ctx, age) {
    // Tumble about the collision centre. Round paired ends and a narrow
    // curved shaft keep the silhouette readable against the crypt floor.
    ctx.rotate(0.4 + age * 9);
    ctx.beginPath();
    ctx.moveTo(-9, -2.4);
    ctx.quadraticCurveTo(0, -1, 9, -2.8);
    ctx.bezierCurveTo(10, -10, 20, -6, 15, 0);
    ctx.bezierCurveTo(20, 6, 10, 10, 9, 2.5);
    ctx.quadraticCurveTo(0, 4, -9, 2.5);
    ctx.bezierCurveTo(-11, 10, -20, 5, -15, 0);
    ctx.bezierCurveTo(-20, -6, -10, -9, -9, -2.4);
    ctx.closePath();
    ctx.strokeStyle = '#38283b';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#c2a881';
    ctx.fill();
    ctx.translate(0, -1);
    ctx.fillStyle = '#fff0c7';
    for (const x of [-12, 12])
      for (const y of [-2.2, 2.2]) {
        ctx.beginPath();
        ctx.arc(x, y, 3.3, 0, Math.PI * 2);
        ctx.fill();
      }
    ctx.strokeStyle = '#fff1d1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-11, 0.25);
    ctx.quadraticCurveTo(0, 1.5, 11, 0);
    ctx.stroke();
  }
  // Blinding Dust is airborne. Keep the warning footprint on the floor,
  // then lift the powder above it, with a tighter puff on confirmed hits.
  function blindingDust(ctx, screen, f, t, stage) {
    if (stage !== 'release' && stage !== 'impact') return;
    const hit = stage === 'impact',
      a = f.geometry,
      q = screen(hit ? f : a);
    if (!Number.isFinite(q.x + q.y)) return;
    const spread = hit ? 19 : Math.min(70, (a.radius || 60) * 0.72);
    ctx.save();
    const opacity = ctx.globalAlpha;
    for (let j = 0; j < (hit ? 5 : 9); j++) {
      const phase = j * 2.4,
        lift = Math.sqrt(t),
        x = q.x + Math.cos(phase) * spread * (0.38 + t * 0.72) + t * 13,
        y = q.y - (hit ? 29 : 6) - lift * (17 + 8 * (j % 3)) + Math.sin(phase) * 7,
        r = (hit ? 10 : 14) + lift * 10 + (j % 3) * 2;
      ctx.globalAlpha = opacity * (hit ? 0.6 : 0.46);
      const cloud = ctx.createRadialGradient?.(x, y, 0, x, y, r);
      if (cloud) {
        cloud.addColorStop(0, '#ffe9ac');
        cloud.addColorStop(0.48, 'rgba(241,201,131,.63)');
        cloud.addColorStop(1, 'rgba(225,189,126,0)');
      }
      ctx.fillStyle = cloud || '#f8dca3';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = opacity;
      for (let k = 0; k < 3; k++) {
        const angle = phase + k * 2.1;
        ctx.fillStyle = k === 1 ? '#e6b66c' : '#fff2bf';
        ctx.beginPath();
        ctx.arc(
          x + r * Math.cos(angle) * 0.83,
          y + r * Math.sin(angle) * 0.72 + 12 * t * t,
          1 + k * 0.27,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
    ctx.restore();
  }
  // Mobile preparations must stay on the actor. Do not draw a target,
  // path or landing point before the movement actually resolves.
  function prepareMovement(ctx, screen, f, t) {
    const id = f.identity?.id;
    if (f.geometry.anonymousCast) return;
    const { x, y } = screen(f);
    ctx.save();
    if (id === 'rogue/boss/archive/signature') {
      ctx.translate(0, 9);
      // The current banks up around the hem as the Keeper turns.
      const w = 35 - 9 * t,
        h = 5 + 17 * t * t;
      ctx.beginPath();
      ctx.moveTo(x - w, y - 3);
      ctx.bezierCurveTo(x - w + 7, y + 6, x + w + 6, y + 2, x + w - 7, y - h);
      ctx.bezierCurveTo(x + w + 17, y + 4, x - 13, y + 21, x - w, y - 3);
      ctx.fillStyle = '#347a88';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - w, y - 3);
      ctx.bezierCurveTo(x - w + 7, y + 6, x + w + 6, y + 2, x + w - 7, y - h);
      ctx.quadraticCurveTo(x + w + 3, y - h + 6, x + w - 1, y - 4);
      ctx.strokeStyle = '#b2eeec';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (id === 'rogue/ringleader/ranged/stalker/basic') {
      // Shadow Screen gathers a dark fold of the cloak before withdrawal.
      ctx.translate(0, 13);
      for (const side of [-1, 1]) {
        const h = (side === 1 ? 28 : 40) * t + 6;
        ctx.beginPath();
        ctx.moveTo(x - side * 11, y);
        ctx.bezierCurveTo(x + side * 24, y - 3, x + side * 10, y - h * 0.65, x + side * 26, y - h);
        ctx.bezierCurveTo(x + side * 18, y - h * 0.53, x + side * 36, y + 7, x - side * 11, y);
        ctx.fillStyle = side === 1 ? 'rgba(74,45,90,.85)' : 'rgba(39,24,56,.85)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(202,152,221,.65)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function local(ctx, screen, f, rec, progress, stage) {
    // Wedge has a fixed ground split, not the mobile forward shove streaks.
    if (f.geometry?.wedge) return;
    if (
      stage === 'windup' &&
      f.geometry?.rogueMove &&
      ['pivot', 'withdraw', 'rush', 'advance', 'shove'].includes(rec.action)
    )
      return prepareMovement(ctx, screen, f, progress);
    if (rec.action === 'bind' && rec.material === 'dust')
      return blindingDust(ctx, screen, f, progress, stage);
    if (rec.action === 'projectile' && stage === 'release') return launchCue(ctx, screen, f);
    const [light, dark] = rec.colors,
      p = { x: f.x, y: f.y },
      actorStage = stage === 'phase' || stage === 'windup' || stage === 'release';
    const q = screen(p);
    ctx.save();
    ctx.globalAlpha = stage === 'windup' ? 0.63 : 0.94 * (f.life / f.max || 1);
    if (actorStage && !f.geometry?.anonymousCast && !f.geometry?.mobileRogueCast)
      activation(ctx, screen, f, rec, progress, stage);
    if (
      rec.action === 'contact' &&
      ['enemy/mireling/melee', 'captain/supply-march/basic', 'boss/mire/basic'].includes(
        f.identity?.id,
      )
    ) {
      if (stage === 'impact' && f.target)
        for (let j = 0; j < 5; j++) {
          const x = q.x + (j - 2) * (5 + progress * 11),
            y = q.y - 10 - (j % 2 ? 16 : 9) * Math.sin(progress * Math.PI);
          ctx.beginPath();
          ctx.ellipse(x, y, 1.8, 3, j, 0, Math.PI * 2);
          ctx.fillStyle = '#afdfcb';
          ctx.fill();
        }
      ctx.restore();
      return;
    }
    if (
      stage === 'impact' &&
      f.target &&
      rec.action === 'contact' &&
      ['ogre', 'orc'].includes(f.species)
    ) {
      const club = f.species === 'ogre';
      for (let j = 0; j < 7; j++) {
        const angle = j * 2.4,
          dx = Math.cos(angle),
          dy = Math.sin(angle),
          r = 6 + progress * 32;
        const x = q.x + dx * r,
          y = q.y - 13 + dy * r * 0.67 + progress * progress * 12;
        const len = club ? 6 : 15,
          w = club ? 4 : 1.7;
        facet(
          ctx,
          [
            [x - dy * w, y + dx * w],
            [x + dx * len, y + dy * len],
            [x + dy * w, y - dx * w],
          ],
          club ? '#e0af72' : '#ffe2a0',
        );
      }
      ctx.restore();
      return;
    }
    if (
      stage === 'impact' &&
      f.target &&
      (rec.action === 'contact' || rec.action === 'projectile')
    ) {
      const fangs = rec.action === 'contact' && (f.species === 'wolf' || f.family === 'thorn');
      const organic = ['fur', 'mire', 'ember', 'shadow'].includes(rec.material);
      // Follow the release vector, not a fixed diagonal on the canvas.
      const aim = Number.isFinite(f.geometry?.angle)
        ? screen(offset(f, 24, f.geometry.angle))
        : null;
      for (let j = 0; j < 3; j++) {
        if (organic) {
          if (!fangs && aim) {
            ctx.save();
            ctx.translate(q.x, q.y - 16);
            ctx.rotate(Math.atan2(aim.y - q.y, aim.x - q.x));
            const x = -14 + progress * 10 - Math.abs(j - 1) * 4,
              y = (j - 1) * 6;
            facet(
              ctx,
              [
                [x, y + 2],
                [x + 7, y - 3],
                [x + 28, y - 5],
                [x + 9, y],
              ],
              dark,
            );
            facet(
              ctx,
              [
                [x, y + 2],
                [x + 7, y - 2],
                [x + 28, y - 5],
              ],
              light,
            );
            ctx.restore();
          }
        } else {
          const x = q.x + (j - 1) * (8 + progress * 18),
            y = q.y - 22 - 12 * Math.sin(progress * Math.PI + j * 0.5);
          facet(
            ctx,
            [
              [x - 4, y],
              [x + 1, y - 6],
              [x + 4, y],
              [x, y + 6],
            ],
            dark,
          );
          facet(
            ctx,
            [
              [x - 4, y],
              [x + 1, y - 6],
              [x, y + 5],
            ],
            light,
          );
        }
        const a = j * 2.094 + 0.8,
          d = 8 + progress * 15,
          x = q.x + d * Math.cos(a),
          y = q.y - 17 + d * Math.sin(a);
        facet(
          ctx,
          [
            [x - 2, y + 1],
            [x + 2, y - 1],
            [x + 8 * Math.cos(a), y + 8 * Math.sin(a)],
          ],
          light,
        );
      }
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (rec.action === 'contact') {
      if (stage === 'impact' && f.target) {
        for (const side of [-1, 1])
          chip(
            ctx,
            screen,
            offset(p, 6 + progress * 9, side * 1.8),
            3,
            rec.colors,
            13 + 7 * Math.sin(progress * Math.PI),
          );
      }
    } else if (rec.action === 'seal') {
      // The skill's own field or control marker carries the warning.
      // Bracing plates would incorrectly signal protection.
    } else if (rec.action === 'ward') {
      const size = 38;
      const open = stage === 'windup' ? 1 - progress : 0;
      for (const side of [-1, 1]) {
        const x = q.x + side * (size + open * 10);
        ctx.beginPath();
        ctx.moveTo(x - side * 8, q.y - 44);
        ctx.quadraticCurveTo(x + side * 14, q.y - 24, x - side * 7, q.y - 4);
        ctx.quadraticCurveTo(x + side * 3, q.y - 24, x - side * 8, q.y - 44);
        ctx.fillStyle = dark;
        ctx.fill();
        ctx.strokeStyle = '#bbe8d8';
        ctx.lineWidth = 2;
        ctx.stroke();
        facet(
          ctx,
          [
            [x - side * 6, q.y - 43],
            [x + side * 8, q.y - 25],
            [x, q.y - 20],
          ],
          '#98dbcb',
        );
        facet(
          ctx,
          [
            [x + side * 8, q.y - 25],
            [x, q.y - 20],
            [x - side * 6, q.y - 6],
          ],
          '#487d78',
        );
      }
    } else if (stage === 'spawn') {
      surface(ctx, screen, p, 24, { ...rec, action: 'fall' }, progress, 3);
      ellipse(ctx, screen, p, 12 + progress * 5, 4, light, 1.3);
    } else if (stage === 'phase' && rec.action === 'carapace') {
      // Two settling shell plates, leaving the face and central body visible.
      for (const side of [-1, 1]) {
        ctx.strokeStyle = dark;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(q.x + side * (23 + (1 - progress) * 7), q.y - 12);
        ctx.lineTo(q.x + side * (31 + (1 - progress) * 8), q.y - 26);
        ctx.lineTo(q.x + side * 22, q.y - 45);
        ctx.stroke();
        ctx.strokeStyle = light;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      dust(ctx, screen, p, 24, progress, rec.colors, 3);
    } else if (stage === 'phase' && rec.action === 'molt') {
      for (const side of [-1, 1])
        curve(
          ctx,
          screen,
          { x: p.x + side * 14, y: p.y },
          { x: p.x + side * (25 + progress * 12), y: p.y - 6 },
          { x: p.x + side * (32 + progress * 16), y: p.y + 7 },
          light,
          2.2,
        );
      dust(ctx, screen, p, 24, progress, rec.colors, 3);
    } else if (['howl', 'call', 'command', 'frenzy'].includes(rec.action) || stage === 'phase') {
      if (rec.action === 'howl' || (rec.action === 'call' && rec.material === 'fur'))
        for (let j = 0; j < 2; j++) {
          ctx.strokeStyle = j ? light : dark;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(q.x, q.y - 36, 10 + progress * 14 + j * 6, -2.7, -0.45);
          ctx.stroke();
        }
      else if (rec.material === 'fur') dust(ctx, screen, p, 30, progress, rec.colors, 3);
    } else if (rec.action === 'drain') {
      for (let j = 0; j < 3; j++) {
        const from = offset(p, 28 - progress * 18, j * 2.1);
        chip(ctx, screen, from, 4, rec.colors, progress * 19);
        curve(ctx, screen, from, offset(p, 18, j * 2.1 + 0.5), offset(p, 5, j * 2.1), light, 1.8);
      }
    } else if (
      actorStage &&
      ['claw', 'cleave', 'bite', 'sweep', 'volley', 'breath', 'fan'].includes(rec.action)
    ) {
      const angle = f.geometry?.angle || 0;
      if (stage === 'windup') {
        if (rec.action === 'claw' || rec.action === 'breath')
          for (const side of [-1, 1])
            line(
              ctx,
              screen,
              [offset(p, 14, angle + side * 0.7), offset(p, 23, angle + side * 0.5)],
              light,
              1.8,
            );
      } else if (rec.action === 'breath') {
        // Join the raised snout to the near edge of the ground flames.
        const near = screen(offset(p, Math.min(68, f.geometry.radius * 0.3), angle));
        const x = q.x + (near.x < q.x ? -41 : 41),
          y = q.y - 39;
        for (const hot of [false, true]) {
          const w = hot ? 4 : 10;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x - w, y + 18, near.x - w, near.y - 4);
          ctx.lineTo(near.x + w, near.y - 1);
          ctx.quadraticCurveTo(x + w * 1.6, y + 15, x, y);
          ctx.fillStyle = hot ? '#ffdf81' : '#df662f';
          ctx.fill();
        }
      } else if (rec.action === 'volley')
        for (const delta of f.geometry?.tracking ? [0] : [-0.22, 0, 0.22])
          line(ctx, screen, [offset(p, 8, angle + delta), offset(p, 28, angle + delta)], light, 2);
      else arc(ctx, screen, p, 25 + progress * 15, angle, 0.7, light, 2.6);
    } else if (rec.action === 'bind' || rec.action === 'roots') {
      surface(
        ctx,
        screen,
        p,
        26,
        rec.material === 'dust'
          ? rec
          : { ...rec, material: rec.material === 'water' ? 'water' : 'root' },
        progress,
        3,
      );
    } else if (
      rec.action === 'shove' ||
      rec.action === 'pivot' ||
      rec.action === 'withdraw' ||
      rec.action === 'rush' ||
      rec.action === 'advance'
    ) {
      const angle = (f.geometry?.angle || 0) + (rec.action === 'withdraw' ? Math.PI : 0);
      for (const side of [-1, 1])
        line(
          ctx,
          screen,
          [offset(p, 8, angle + side * 0.7), offset(p, 22 + progress * 10, angle + side * 0.4)],
          light,
          2,
        );
      if (rec.material === 'dust' || rec.material === 'ash' || rec.material === 'fur')
        dust(ctx, screen, p, 18, progress, rec.colors, 3);
    } else surface(ctx, screen, p, actorStage ? 22 : 14, rec, progress, actorStage ? 3 : 2);
    if (rec.trueForm && stage === 'release') {
      line(
        ctx,
        screen,
        [
          { x: p.x - 5, y: p.y + 7 },
          { x: p.x, y: p.y + 10 },
          { x: p.x + 5, y: p.y + 7 },
        ],
        '#dcc58b',
        1.4,
      );
    }
    ctx.restore();
  }
  function ground(ctx, screen, game, effects, observer = null) {
    if (!active(game)) return;
    if (
      !effects.some((f) => f.type === 'enemyVfx' && f.stage === 'impact' && !f.target) &&
      !game.s.hazards.length &&
      !game.zone().enemies.some((e) => e.motion)
    )
      return;
    ctx.save();
    // Keep material action visible through night grading without painting over bodies.
    const transform = ctx.getTransform?.(),
      scaleToCanvas = transform?.a || 1,
      viewWidth = (ctx.canvas?.width || 900) / scaleToCanvas,
      viewHeight = (ctx.canvas?.height || 600) / scaleToCanvas;
    for (const u of [game.hero, ...game.s.party, ...game.zone().enemies])
      if (u.hp > 0 && u.active !== false) {
        const p = screen(u),
          scale = u.visualScale || 1;
        if (
          p.x + 18 * scale < 0 ||
          p.x - 18 * scale > viewWidth ||
          p.y + 7 * scale < 0 ||
          p.y - 57 * scale > viewHeight
        )
          continue;
        ctx.beginPath();
        ctx.rect(-10000, -10000, 20000, 20000);
        ctx.moveTo(p.x + 18 * scale, p.y - 25 * scale);
        ctx.ellipse(p.x, p.y - 25 * scale, 18 * scale, 32 * scale, 0, 0, Math.PI * 2);
        // Intersect exclusions: overlapping squad silhouettes must stay protected.
        ctx.clip('evenodd');
      }
    const density =
      game.zone().enemies.filter((e) => e.hp > 0 && (e.telegraph || e.motion)).length > 5 ? 3 : 5;
    for (const f of effects)
      if (
        f.type === 'enemyVfx' &&
        valid(game, f) &&
        f.stage === 'impact' &&
        !f.target &&
        enabled(game, f.identity, 'impact')
      ) {
        if (!stageAsset(ctx, screen, f, 'impact', f.max - f.life))
          footprint(ctx, screen, f, game, 1 - f.life / f.max, density);
        observer?.painted(f);
      }
    for (const h of game.s.hazards) {
      if (h.kind === 'paving') continue; // Draw the actual row in the ground pass.
      const m = game.enemyVfxHazard?.(h);
      if (
        !m ||
        m.epoch !== game.enemyVfxEpoch() ||
        !game.zone().enemies.includes(m.e) ||
        m.e.hp <= 0 ||
        m.e.returning ||
        !enabled(game, m.identity, h.kind === 'ring' ? 'travel' : 'linger')
      )
        continue;
      const rec = recipe(m.identity, m.a, m.e);
      if (!rec) continue;
      ctx.save();
      ctx.globalAlpha = h.kind === 'ring' ? 0.75 : 0.45;
      const stage = h.kind === 'ring' ? 'travel' : 'linger';
      if (!stageAsset(ctx, screen, { ...h, identity: m.identity }, stage, h.age || 0)) {
        if (h.kind === 'ring') {
          movingFront(ctx, screen, h, rec, density);
        } else {
          ctx.save();
          FX.circlePath(ctx, screen, h, h.radius);
          ctx.clip();
          basin(ctx, screen, h, rec, density);
          surface(ctx, screen, h, h.radius, rec, clamp((h.age || 0) * 0.6, 0, 1), density);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    for (const e of game.zone().enemies)
      if (e.hp > 0 && !e.returning && e.motion) {
        const a = e.motion,
          m = game.enemyVfxMotion?.(a),
          id = m?.identity || V.describe(e, a.rogueAttack || a);
        if (!id || !enabled(game, id, 'travel')) continue;
        const f = { x: e.x, y: e.y, geometry: a, identity: id, life: 1, max: 1 };
        if (m && m.epoch !== game.enemyVfxEpoch()) continue;
        if (!stageAsset(ctx, screen, f, 'travel', Math.max(0, (m?.initialLife ?? a.life) - a.life)))
          local(ctx, screen, f, { ...recipe(id, a, e), action: 'rush' }, 0.5, 'travel');
      }
    ctx.restore();
  }
  function polish(ctx, actor, progress, color = '#fffdd2') {
    ctx.save();
    ctx.translate(actor.x, actor.y);
    ctx.scale(actor.side * actor.scale, actor.scale);
    // Shared actor coordinates: loupe, hat pin, hammer inlay.
    for (const [x,y,start] of [[-3,-32,0],[7,-40,0.19],[22,-24,0.35]]) {
      const t = (progress-start)/0.65;
      if (t < 0 || t > 1) continue;
      const r = Math.sin(Math.PI*t)*8;
      ctx.save(); ctx.translate(x,y); ctx.rotate(0.55*t);
      ctx.beginPath();
      for (let i=0;i<8;i++) {
        const angle = i*Math.PI/4, length = i%2 ? r*0.23 : r;
        ctx.lineTo(Math.cos(angle)*length,Math.sin(angle)*length);
      }
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function actors(ctx, screen, game, effects, observer = null, actorAnchor = null) {
    if (!active(game)) return;
    for (const e of game.zone().enemies)
      if (
        e.hp > 0 &&
        !e.returning &&
        FX.pendingWarning(e.telegraph) && !e.telegraph.masonCall &&
        !e.telegraph.anonymousCast &&
        !(e.family === 'ridge' && e.ledgerOpen)
      ) {
        const a = e.telegraph,
          id = V.describe(e, a),
          rec = recipe(id, a, e);
        if (!rec || !enabled(game, id, 'windup')) continue;
        const progress = clamp(1 - a.timer / Math.max(0.01, a.total), 0, 1),
          f = { x: e.x, y: e.y, identity: id, geometry: a, life: 1, max: 1 };
        if (!localVisible(ctx, screen, f, 'windup')) continue;
        if (!stageAsset(ctx, screen, f, 'windup', Math.max(0, a.total - a.timer)))
          local(ctx, screen, f, rec, progress, 'windup');
      }
    for (const f of effects)
      if (f.type === 'mohs' && actorAnchor) {
        const actor = actorAnchor(f.source);
        if (actor) polish(ctx, actor, 1-f.life/f.max, f.color);
        observer?.painted(f);
      } else if (
        f.type === 'enemyVfx' &&
        valid(game, f) &&
        !(f.stage === 'impact' && !f.target) &&
        enabled(game, f.identity, f.stage)
      ) {
        if (actorAnchor && f.stage === 'phase' && f.skillId === 'captain/vale-mason/phase') {
          const actor = actorAnchor(f.source);
          // Corundum and High Polish usually activate on the same frame.
          if (actor && !effects.some(v => v.type === 'mohs' && v.source === f.source))
            polish(ctx, actor, 1-f.life/f.max);
          observer?.painted(f);
          continue;
        }
        if (!localVisible(ctx, screen, f, f.stage)) continue;
        const rec = recipe(f.identity, f.geometry, f);
        if (!rec) continue;
        ctx.save();
        ctx.globalAlpha = f.life / f.max;
        if (!stageAsset(ctx, screen, f, f.stage, f.max - f.life))
          local(ctx, screen, f, rec, 1 - f.life / f.max, f.stage);
        ctx.restore();
        observer?.painted(f);
      }
  }
  function projectile(ctx, screen, p, game) {
    if (p.source !== 'enemy' || p.delay > 0 || game.enemyVfxEnabled === false) return false;
    const m = game.enemyVfxProjectile?.(p),
      e = m?.e || game.zone().enemies.find((e) => e.id === p.sourceId),
      id = m?.identity || V.projectile(e, p),
      rec = recipe(id, m?.a || p, e || {});
    if (!rec || !enabled(game, id, 'travel')) return false;
    const f = { ...p, identity: id };
    if (stageAsset(ctx, screen, f, 'travel', Math.max(0, (m?.initialLife ?? p.life) - p.life)))
      return true;
    const q = screen(p),
      tail = screen({ x: p.x - (p.dx || 0) * 20, y: p.y - (p.dy || 0) * 20 }),
      angle = Math.atan2(q.y - tail.y, q.x - tail.x);
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(angle);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = rec.colors[0];
    ctx.fillStyle = rec.colors[1];
    if (rec.material === 'bone' && m?.a.kind === 'volley') {
      thrownBone(ctx, Math.max(0, (m.initialLife ?? p.life) - p.life));
      ctx.restore();
      return true;
    }
    if (p.species === 'hatchling' && p.style === 'cinder') {
      // A short violet wake leaves the point of contact visible.
      facet(ctx, [[2,-3],[-10,-5],[-23,-2],[-16,-1],[-27,2],[-8,4],[2,3]], '#9962cd');
      facet(ctx, [[1,-3],[-7,-3],[-17,1],[-6,3],[1,3]], '#f69a43');
      ctx.fillStyle = '#ff7927';
      ctx.beginPath();
      ctx.arc(0,0,5,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#ffe487';
      ctx.beginPath();
      ctx.arc(1,-1,3,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
      return true;
    }
    // One directional glint on the moving object, never in front of it.
    facet(
      ctx,
      [
        [-6, -1],
        [-21, -2],
        [-28, 0],
        [-12, 0],
      ],
      rec.colors[0],
    );
    ctx.fillStyle = rec.colors[1];
    if (['cinder', 'spectral', 'spit'].includes(p.style)) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(1, side * 3);
        ctx.quadraticCurveTo(-12, side * 6, -23, side * 2);
        ctx.lineTo(-4, 0);
        ctx.fill();
      }
    }
    if (p.style === 'arrow') {
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(9, 0);
      ctx.moveTo(4, -3);
      ctx.lineTo(10, 0);
      ctx.lineTo(4, 3);
      ctx.moveTo(-8, 0);
      ctx.lineTo(-12, -3);
      ctx.moveTo(-8, 0);
      ctx.lineTo(-12, 3);
      ctx.strokeStyle = '#482d25';
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.strokeStyle = '#ffd6a1';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (p.style === 'axe') {
      ctx.rotate(p.life * 8);
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1, -5);
      ctx.quadraticCurveTo(11, -6, 11, 4);
      ctx.lineTo(3, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.style === 'stone') {
      ctx.beginPath();
      ctx.moveTo(-5, -4);
      ctx.lineTo(3, -5);
      ctx.lineTo(7, 0);
      ctx.lineTo(2, 4);
      ctx.lineTo(-6, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.style === 'spit') {
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.quadraticCurveTo(1, -6, 6, -2);
      ctx.quadraticCurveTo(10, 3, 3, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = rec.colors[0];
      ctx.fillRect(-13, -1, 3, 2);
    } else {
      ctx.beginPath();
      ctx.moveTo(-13, -3);
      ctx.quadraticCurveTo(-3, 1, 5, -4);
      ctx.quadraticCurveTo(11, 0, 5, 4);
      ctx.quadraticCurveTo(-3, 2, -13, 3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }
  // Pet-sized versions share their bosses' action/material drawing vocabulary.
  // These are observation-only recipes: never invoke hostile attack controllers.
  const petRecipes = Object.freeze({
    thorn: [
      ['landing', 'fur'],
      ['roots', 'root'],
    ],
    crypt: [
      ['drain', 'spectral'],
      ['frost', 'water'],
    ],
    mire: [
      ['landing', 'mire'],
      ['pool', 'water'],
    ],
    archive: [
      ['channel', 'water'],
      ['drain', 'water'],
    ],
    ridge: [
      ['slam', 'steel'],
      ['rush', 'stone'],
    ],
    mine: [
      ['slam', 'stone'],
      ['rupture', 'stone'],
    ],
    warlord: [
      ['cleave', 'steel'],
      ['sweep', 'ember'],
    ],
    abyss: [
      ['pressure', 'ash'],
      ['pool', 'ash'],
    ],
    citadel: [
      ['fan', 'steel'],
      ['rupture', 'ember'],
    ],
    cindermaw: [
      ['seal', 'ember'],
      ['slam', 'ash'],
    ],
    darklord: [
      ['cleave', 'shadow'],
      ['rush', 'shadow'],
    ],
  });
  function petRecipe(family, slot) {
    const pair = Object.hasOwn(petRecipes, family) && petRecipes[family]?.[slot - 1];
    return pair
      ? {
          action: pair[0],
          material: pair[1],
          colors: family === 'crypt' && slot === 2 ? ['#c4e8ed', '#7397b5'] : palette[pair[1]],
        }
      : null;
  }
  function petSkill(ctx, screen, f, options = {}) {
    const rec = petRecipe(f.petFamily, f.slot === 0 ? 1 : f.slot);
    if (!rec) return false;
    const progress = options.reduced ? 0.5 : clamp(1 - f.life / f.max, 0, 1),
      from = { x: f.fromX, y: f.fromY },
      to = { x: f.x, y: f.y },
      angle = Math.atan2(to.y - from.y, to.x - from.x),
      releasing = f.stage === 'release' || f.stage === 'windup',
      count = options.optimized ? 3 : f.slot === 2 ? 6 : 4;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (f.slot === 0) {
      // Brief family debris at committed melee contact. The swing owns reach.
      ctx.globalAlpha *= Math.max(0, 1 - progress * 3);
      if (f.hits)
        for (let j = 0; j < 3; j++)
          chip(
            ctx,
            screen,
            offset(to, 8 + progress * 47, angle + j * 2.1),
            2.8,
            rec.colors,
            14 + progress * 22,
          );
    } else if (releasing) {
      local(
        ctx,
        screen,
        { ...f, ...from, geometry: { angle } },
        rec,
        progress,
        f.stage === 'windup' ? 'windup' : 'release',
      );
      ellipse(ctx, screen, from, 20 + progress * 9, 7 + progress * 3, rec.colors[0], 1.7);
      if (f.stage !== 'windup') {
        const p = screen(from);
        ctx.globalAlpha *= 0.9;
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#10201b';
        ctx.shadowBlur = 3;
        ctx.fillStyle = '#e1f2dc';
        ctx.fillText(f.skill || '', p.x, p.y - 88 - (options.reduced ? 0 : progress * 6));
      }
    } else {
      // Keep the existing true shape outline; add recognizable local materials
      // inside it, never a boss-sized or invented damage footprint.
      if (f.shape === 'line') {
        for (let n = 0; n < count; n++) {
          const distance = f.range * ((n + 0.5) / count),
            p = offset(from, distance, angle);
          surface(ctx, screen, p, Math.min(18, f.halfWidth * 0.6), rec, progress, 1, angle);
        }
        if (['archive', 'darklord', 'ridge', 'citadel'].includes(f.petFamily))
          wake(ctx, screen, from, offset(from, f.range, angle), rec, progress, f.halfWidth * 0.8);
        if (f.petFamily === 'ridge')
          for (let j = 1; j <= 3; j++)
            chip(
              ctx,
              screen,
              offset(from, (j * f.range) / 4, angle),
              6,
              rec.colors,
              6 * Math.sin(progress * Math.PI),
            );
        if (f.petFamily === 'citadel')
          line(ctx, screen, [from, offset(from, f.range, angle)], rec.colors[0], 2.5);
      } else if (f.shape === 'cone') {
        for (let n = 0; n < count; n++) {
          const a = angle - f.halfAngle + 2 * f.halfAngle * ((n + 0.5) / count),
            p = offset(from, f.range * (0.45 + progress * 0.35), a);
          surface(ctx, screen, p, 12, rec, progress, 1, a);
        }
        rake(ctx, screen, from, f.range, angle, f.halfAngle, rec, progress);
      } else if (f.shape === 'circle') {
        ctx.globalAlpha *= Math.min(1, (1 - progress) * 1.6);
        if (rec.action === 'frost' || f.petFamily === 'mine')
          fracture(ctx, screen, to, f.radius, progress, count, rec.action === 'frost');
        else crest(ctx, screen, to, f.radius, rec, progress, options.optimized ? 2 : 3);
      } else {
        if (['ridge', 'mine'].includes(f.petFamily))
          groundAccent(ctx, screen, to, 42, progress, f.petFamily, count);
        else crest(ctx, screen, to, 42, rec, progress, 2);
        surface(ctx, screen, to, 20, rec, progress, count, angle);
        local(ctx, screen, { ...f, geometry: { angle } }, rec, progress, 'impact');
      }
    }
    ctx.restore();
    return true;
  }
  function petProjectile(ctx, screen, p, options = {}) {
    if (p.delay > 0 || (!p.petSkillSlot && p.style !== 'pet')) return false;
    const rec = petRecipe(p.petFamily, p.petSkillSlot || 1);
    if (!rec) return false;
    const q = screen(p),
      tail = screen({ x: p.x - p.dx * 22, y: p.y - p.dy * 22 });
    ctx.save();
    ctx.translate(q.x, q.y);
    ctx.rotate(Math.atan2(q.y - tail.y, q.x - tail.x));
    const scale = p.petSkillSlot ? 1 : 0.66;
    ctx.scale(scale, scale);
    const [light, dark] = rec.colors;
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = light;
    ctx.fillStyle = dark;
    // Swept split tail remains attached to this projectile.
    for (const side of [-1, 1])
      facet(
        ctx,
        [
          [-6, 0],
          [-13, side * 3],
          [-35, side * (p.petFamily === 'abyss' ? 7 : 2)],
          [-15, side],
        ],
        p.petFamily === 'abyss' ? '#ad85e4' : light,
      );
    const fins = p.petFamily === 'abyss' ? 3 : p.petFamily === 'crypt' ? 2 : 1;
    for (let j = 0; j < fins; j++) {
      const d = (j - (fins - 1) / 2) * 6;
      ctx.beginPath();
      ctx.moveTo(-24 + Math.abs(d), d);
      ctx.quadraticCurveTo(-6, d - 7, 7, 0);
      ctx.quadraticCurveTo(-2, d + 6, -24 + Math.abs(d), d);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#fffce4';
    ctx.beginPath();
    ctx.ellipse(1, 0, 4, 2, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
    return true;
  }
  const api = {
    petRecipe,
    petSkill,
    petProjectile,
    recipe,
    boss,
    captains,
    phases,
    palette,
    queue,
    valid,
    ground,
    actors,
    projectile,
    installManifest,
    loadManifest,
    rollback,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeEnemyVfxArt = api;
  if (typeof document !== 'undefined') loadManifest();
})(typeof window !== 'undefined' ? window : globalThis);
