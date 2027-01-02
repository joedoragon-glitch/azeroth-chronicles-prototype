/* Campaign presentation only. Rendering never owns simulation or saved state. */
(function (root) {
  'use strict';
  // Crowns are portrait-stamped coinage from Ironroot, not generic gold discs.
  // This is intentionally paint-only: older loot objects still use the
  // historical 'gold' amount key, pickup radius, rewards and save schema.
  // Shared presentation-only contracts. Gameplay remains authoritative.
  function ashCloudPresentation(game, project, scale = 1) {
    const clouds = [];
    for (const e of game.zone().enemies)
      if (
        e.type === 'boss' &&
        e.family === 'warlord' &&
        e.aggro &&
        e.hp > 0 &&
        e.ashCloud &&
        e.ashCloud.expires > game.s.time
      ) {
        const center = project(e.ashCloud);
        const edge = project({ x: e.ashCloud.x + 180, y: e.ashCloud.y });
        const span = Math.max(35 * scale, Math.abs(edge.x - center.x));
        clouds.push({
          x: center.x,
          y: center.y,
          rx: span,
          ry: span * 0.48,
          lineWidth: 2.5 * scale,
        });
      }
    return clouds;
  }
  function ledgerMarked(game, actor) {
    return (
      ['hero', 'ally'].includes(actor.renderKind) &&
      game
        .zone()
        .enemies.some(
          (b) =>
            b.family === 'ridge' &&
            b.hp > 0 &&
            b.ledgerMarkUntil > game.s.time &&
            b.ledgerMarkedId === (actor.renderKind === 'hero' ? 'hero' : actor.id),
        )
    );
  }
  function drawCrownLoot(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y - 3);
    // Ground shadow and silvery minted face. A full coin is readable even
    // against dark Crown terrain, and no new sprite manifest is required.
    ctx.fillStyle = '#34363c99';
    ctx.beginPath();
    ctx.ellipse(0, 9, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#687982';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd6d8';
    ctx.beginPath();
    ctx.arc(0, -0.4, 8.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ecf1ee';
    ctx.lineWidth = 1;
    ctx.stroke();
    const visuals = root.PrototypeVisuals || require('./visuals.js');
    visuals.drawDarkLordProfile(ctx);
    ctx.restore();
  }

  // Paint-only TRUE radiance. The hollow corona sits behind the body; its
  // transparent centre leaves silhouettes, floors and attack warnings legible.
  function drawTrueAura(ctx, e, p, height, time, reduced = false) {
    const phase = reduced ? 0 : time * 0.36,
      breath = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 1.3),
      h = Math.max(54, Math.min(130, height)),
      w = Math.max(34, h * 0.44),
      cy = p.y - h * 0.42;
    ctx.save();
    ctx.translate(p.x, cy);
    ctx.scale(w, h * 0.68);
    const glow = ctx.createRadialGradient(0, 0, 0.18, 0, 0, 1.35);
    glow.addColorStop(0, '#ffe8a600');
    glow.addColorStop(0.36, '#ffe8a600');
    glow.addColorStop(0.53, '#f3c66318');
    glow.addColorStop(0.69, '#ffe3a023');
    glow.addColorStop(0.83, '#d9993612');
    glow.addColorStop(1, '#d9993600');
    ctx.globalAlpha = 0.72 + breath * 0.18;
    ctx.fillStyle = glow;
    ctx.fillRect(-1.35, -1.35, 2.7, 2.7);
    ctx.restore();
    ctx.save();
    ctx.lineCap = 'round';
    const thread = ctx.createLinearGradient(0, p.y + 8, 0, p.y - h * 1.08);
    thread.addColorStop(0, '#edb85100');
    thread.addColorStop(0.22, '#edb85138');
    thread.addColorStop(0.62, '#ffe8a75c');
    thread.addColorStop(1, '#fff2cf00');
    ctx.strokeStyle = thread;
    ctx.lineWidth = 1.1;
    for (let j = 0; j < 4; j++) {
      const side = j % 2 ? 1 : -1,
        sway = Math.sin(phase + j * 1.7) * 5,
        spread = w * (0.72 + Math.floor(j / 2) * 0.2);
      ctx.beginPath();
      ctx.moveTo(p.x + side * spread, p.y + 5);
      ctx.bezierCurveTo(
        p.x + side * (spread + 9) + sway,
        p.y - h * 0.3,
        p.x + side * (spread - 8) - sway,
        p.y - h * 0.68,
        p.x + side * spread * 0.62,
        p.y - h * (0.89 + j * 0.045),
      );
      ctx.stroke();
    }
    // Open, feather-light arcs rather than a solid golden landing disc.
    for (let j = 0; j < 3; j++) {
      ctx.strokeStyle = j === 1 ? '#fff0bd55' : '#e7b95635';
      ctx.lineWidth = j === 1 ? 1 : 1.8;
      const angle = phase + j * 2.1;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 8, w + 5 + j * 3, 11 + j * 2, 0, angle, angle + 1.35);
      ctx.stroke();
    }
    // A few slow rising motes frame the body, with no random or saved state.
    for (let j = 0; j < 8; j++) {
      const life = reduced ? (j + 0.5) / 8 : (time * 0.13 + j * 0.127) % 1,
        side = j % 2 ? 1 : -1,
        x = p.x + side * w * (0.75 + Math.sin(j * 2.4 + phase) * 0.15),
        y = p.y + 2 - life * h * 1.12;
      ctx.globalAlpha = Math.sin(life * Math.PI) * 0.62;
      ctx.fillStyle = j % 3 ? '#f5d887' : '#fff2c9';
      ctx.beginPath();
      ctx.ellipse(x, y, 0.8, 1.7, side * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Veyrith's real world-coordinate movements deserve readable banking
  // streaks, not fake airborne hitboxes or an invented altitude simulation.
  // Cues are tied exclusively to active, existing flightPath/aerial motion.
  function drawAbyssFlightCues(ctx, e, p, project) {
    if (
      e?.renderKind !== 'enemy' ||
      e.family !== 'abyss' ||
      e.type !== 'boss' ||
      e.hp <= 0 ||
      !e.motion ||
      (!e.motion.flightPath?.length && !e.motion.aerial)
    )
      return false;
    const waypoint = e.motion.flightPath?.[0] || e.motion.target;
    if (!waypoint) return false;
    const to = project(waypoint);
    const dx = to.x - p.x,
      dy = to.y - p.y,
      length = Math.hypot(dx, dy);
    if (length < 4) return false;
    const ux = dx / length,
      uy = dy / length,
      sx = -uy,
      sy = ux;
    ctx.save();
    ctx.strokeStyle = '#cfb8ec';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.78;
    for (const wing of [-1, 1]) {
      // A paired slant and drag line conveys a real changing bank.
      const baseX = p.x + sx * wing * 17 - ux * 8,
        baseY = p.y + sy * wing * 17 - 37 - uy * 8;
      ctx.beginPath();
      ctx.moveTo(baseX + sx * wing * 5, baseY - 9);
      ctx.lineTo(baseX - ux * 14, baseY - uy * 14);
      ctx.lineTo(baseX - ux * 36 - sx * wing * 8, baseY - uy * 36 + 6);
      ctx.stroke();
    }
    // Short local speedline follows the actor, never the future impact spot.
    ctx.strokeStyle = '#a3c6e6';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p.x - ux * 14, p.y - 23 - uy * 14);
    ctx.lineTo(p.x - ux * 40, p.y - 23 - uy * 40);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  // Projected isometric horizontal direction: a world-space target can lie
  // northwest yet appear screen-right. Only turn the painted body; no gameplay
  // facing, attack geometry or saved campaign field is introduced.
  function bodyFacingSide(from, toward, previous = 1) {
    if (!from || !toward || !Number.isFinite(toward.x) || !Number.isFinite(toward.y))
      return previous;
    const dx = toward.x - from.x - (toward.y - from.y);
    return Math.abs(dx) < 8 ? previous : dx < 0 ? -1 : 1;
  }

  // Large foreground forms can cover actors under the existing depth sort.
  // Keep this list deliberately conservative: small clutter must not trigger UI.
  // Only explicitly decorative, nonblocking, small clutter is eligible for
  // tighter culling. World objects and gameplay eligibility remain untouched.
  function optimizationClutter(e) {
    return !!(
      e &&
      e.decorative === true &&
      !e.r &&
      !['sapling', 'pine-sapling'].includes(e.structure) &&
      !e.roadBlocker &&
      !e.sceneRole &&
      /(?:^|[-_])(?:grass|wildflowers|flowers|reeds?|mushrooms?|pebbles?|fern|shrub|bush|sapling)(?:$|[-_])/i.test(
        String(e.structure || ''),
      )
    );
  }
  function majorOccluder(e) {
    if (!e || e.interactionOnly) return false;
    if (e.renderKind === 'building') return true;
    if (e.renderKind === 'npc')
      return ['rest', 'supplier', 'recruiter', 'mini', 'dungeon', 'exit'].includes(e.kind);
    if (e.renderKind !== 'prop') return false;
    const structure = String(e.structure || '');
    if (['sapling', 'pine-sapling', 'regrowth-birch', 'regrowth-willow'].includes(structure))
      return true;
    // Ground decals and genuinely low clutter never conceal an actor. Use the
    // actual object alpha in drawOcclusionOutlines for the final cover check.
    if (
      /(?:^|[-_])(?:sapling|stump|shrub|grass|flowers|petals|furrows|rune|road|path|floor|ash|poppies|puddle)(?:[-_]|$)/i.test(
        structure,
      )
    )
      return false;
    return (
      /(?:^|[-_])(?:mint-workbench|house|cottage|workshop|smithy|hut|lodge|hall|tower|watchhouse|watchpost|keep|fort|fortress|gatehouse|barracks|chapel|tent|tree|mangrove|wall|stonewall|stockade|palisade|rock|boulder|cliff|pillar|statue|shrine|roost|hatchery|forge|furnace|kiln|kennel|gate|arch|ruin|shelf|wardrobe|large|canopy|wagon|cart|stall|screen|supply-stack|weapon-rack)(?:[-_]|$)/i.test(
        structure,
      ) ||
      (Number(e.r) >= 16 && !/(?:^|[-_])(?:barrel|crate|post|log)(?:[-_]|$)/.test(structure)) ||
      (['🌲', '🌳', '🪨'].includes(e.icon) && Number(e.r) >= 14)
    );
  }

  // The sorted draw order remains authoritative: an obstacle only hides an actor
  // when it is actually painted after that actor.
  function nightLightKind(structure) {
    if (structure === 'active-signal-beacon') return 'work-fire';
    const domestic =
      /(?:^|[-_])(?:house|cottage|workshop|boathouse|smithy|forgehouse|watchhouse|hut|lodge|longhouse|dwelling)(?:$|[-_])/i;
    const fires =
      /(?:^|[-_])(?:cookfire|fireplace|campfire|hearth|brazier|ember-pit|forge|field-kitchen|torch|furnace)(?:$|[-_])/i;
    const lanterns = /(?:^|[-_])(?:lantern|grave-lamp)(?:$|[-_])/i;
    const thermal =
      /^(?:geothermal-heat-intake|crown-glass-kiln|crown-ceramic-kiln|heat-distribution-post|heated-drying-shed|heated-washhouse|thermal-flue)$/;
    // Domestic panes use homeWindow instead of a generic roof glow. Lamps
    // are enumerated from the canonical drawings by lightingFixtures().
    return domestic.test(structure)
      ? null
      : lanterns.test(structure)
        ? 'lantern'
        : thermal.test(structure)
          ? 'work-fire'
          : fires.test(structure)
            ? /forge|field-kitchen/.test(structure)
              ? 'work-fire'
              : 'fire'
            : null;
  }

  function occlusionPairs(entities, project, height) {
    const pairs = [],
      actors = [],
      obstacles = [];
    // These inputs are immutable for this draw. Index only genuine cover once;
    // no retained cache can outlive a camera, sprite-manifest or scene change.
    for (let i = 0; i < entities.length; i++) {
      const entity = entities[i];
      if (
        ['hero', 'ally', 'enemy'].includes(entity.renderKind) &&
        !entity.interactionOnly &&
        !(entity.renderKind === 'enemy' && (entity.hp <= 0 || entity.neutral))
      )
        actors.push({ entity, index: i });
      else if (majorOccluder(entity))
        obstacles.push({ entity, index: i, position: null, height: undefined });
    }
    let first = 0;
    for (const { entity: actor, index } of actors) {
      const p = project(actor),
        front = [];
      while (first < obstacles.length && obstacles[first].index <= index) first++;
      for (let j = first; j < obstacles.length; j++) {
        const obstacle = obstacles[j],
          entity = obstacle.entity;
        if (entity.x + entity.y <= actor.x + actor.y) continue;
        const q = obstacle.position || (obstacle.position = project(entity)),
          dy = q.y - p.y;
        // Broad phase only. The actual artwork's alpha is intersected below,
        // preventing a contour from appearing across empty sprite padding.
        if (obstacle.height === undefined) obstacle.height = height(entity);
        // Broad phase must accommodate tall/wide artwork and overlapping cover,
        // rather than an invariant 155px strip that misses large structures.
        const reach = Math.max(155, obstacle.height * 1.3, Number(entity.r || 0) * 2 + 55);
        if (
          dy < -Math.max(35, obstacle.height * 0.3) ||
          dy > Math.max(120, obstacle.height + 75) ||
          Math.abs(q.x - p.x) > reach
        )
          continue;
        front.push({ entity, position: q });
        if (front.length === 16) break;
      }
      if (front.length) pairs.push({ actor, position: p, front });
    }
    // The party takes priority on busy screens; the effect is intentionally bounded.
    return pairs
      .sort(
        (a, b) =>
          (a.actor.renderKind === 'hero' ? 0 : a.actor.renderKind === 'ally' ? 1 : 2) -
          (b.actor.renderKind === 'hero' ? 0 : b.actor.renderKind === 'ally' ? 1 : 2),
      )
      .slice(0, 24);
  }

  // Constructed ONLY when the developer explicitly enables effect recording.
  // Regular players have no recorder, sampling loops, timers or report storage.
  function createEffectDiagnostics() {
    const limit = 512;
    const rows = new Map();
    const tracked = new WeakMap();
    const receipts = Object.create(null);
    const decisions = { eligibleDraws: 0, fpsLimited: 0, adaptiveSkipped: 0 };
    const stateDraws = { projectiles: 0, telegraphs: 0, motions: 0, hazards: 0, charges: 0 };
    const frames = [],
      callbacks = [];
    let drawNumber = 0,
      eventsSeen = 0,
      excessIdentityRecords = 0,
      sceneResets = 0;
    function key(f) {
      if (f.type === 'enemyVfx')
        return (f.skillId || f.identity?.id || 'enemy/unknown') + ':' + (f.stage || 'unknown');
      if (f.type === 'heroSkill')
        return (
          'hero/' +
          (f.class || '?') +
          '/' +
          (f.slot || '?') +
          '/' +
          (f.charged ? 'charged' : 'normal') +
          ':' +
          (f.stage || 'cast')
        );
      if (f.type === 'petSkill')
        return 'pet/' + (f.petFamily || '?') + '/' + (f.slot || '?') + ':' + (f.stage || 'release');
      if (f.companion) return 'companion/' + (f.role || '?') + ':' + f.type;
      return f.type + (f.actor ? ':' + f.actor : '') + (f.slot ? ':' + f.slot : '');
    }
    function entry(f) {
      const id = key(f);
      let row = rows.get(id);
      if (!row) {
        if (rows.size >= limit) {
          excessIdentityRecords++;
          row = rows.get('[additional-identities]');
          if (!row) {
            row = {
              id: '[additional-identities]',
              queued: 0,
              overflowDropped: 0,
              filtered: 0,
              expiredWithoutDraw: 0,
              painted: 0,
              drawnFrames: 0,
            };
            rows.set(row.id, row);
          }
        } else {
          row = {
            id,
            queued: 0,
            overflowDropped: 0,
            filtered: 0,
            expiredWithoutDraw: 0,
            painted: 0,
            drawnFrames: 0,
          };
          rows.set(id, row);
        }
      }
      return row;
    }
    function finish(f, reason) {
      const meta = tracked.get(f);
      if (!meta || meta.retired) return;
      meta.retired = true;
      if (reason === 'overflow') meta.row.overflowDropped++;
      else if (reason === 'filtered') meta.row.filtered++;
      else if (reason === 'expiry' && !meta.drawn) meta.row.expiredWithoutDraw++;
    }
    return {
      receipts(events) {
        // Only known feedback events; not the entire general gameplay log.
        const types = [
          'heroSkillCast',
          'heroHawk',
          'heroSkillArea',
          'heroProjectileFlight',
          'enemyVfx',
          'petSkill',
          'companionSkill',
          'projectileLaunch',
          'projectileImpact',
          'chargedArea',
          'chargeInterrupted',
          'hit',
          'hurt',
          'heal',
          'spell',
          'swing',
          'basicComboFinisher',
        ];
        for (const e of events) {
          if (!types.includes(e.type)) continue;
          eventsSeen++;
          const label = e.type === 'enemyVfx' && e.audioOnly ? 'enemyVfx:audioOnly' : e.type;
          receipts[label] = (receipts[label] || 0) + 1;
        }
      },
      candidates(next, previous) {
        const prior = new Set(previous);
        for (const f of next) {
          if (prior.has(f)) continue;
          const row = entry(f);
          row.queued++;
          tracked.set(f, { row, drawn: false, retired: false });
        }
      },
      overflow(f) {
        finish(f, 'overflow');
      },
      filtered(previous, next) {
        const retained = new Set(next);
        for (const f of previous) if (!retained.has(f)) finish(f, 'filtered');
      },
      expiry(f) {
        finish(f, 'expiry');
      },
      painted(f) {
        const meta = tracked.get(f);
        if (!meta || meta.retired) return;
        meta.row.drawnFrames++;
        if (!meta.drawn) {
          meta.drawn = true;
          meta.row.painted++;
        }
      },
      draw(game) {
        drawNumber++;
        const enemies = game.zone().enemies;
        const sample = {
          frame: drawNumber,
          gameTime: Math.round(game.s.time * 100) / 100,
          projectiles: game.s.projectiles.length,
          telegraphs: enemies.filter((e) => e.hp > 0 && !!e.telegraph).length,
          motions: enemies.filter((e) => e.hp > 0 && !!e.motion).length,
          hazards: game.s.hazards.length,
          charges: Number(!!game.heroChargeState?.()) + (game._companionCharges?.size || 0),
        };
        for (const field of Object.keys(stateDraws)) stateDraws[field] += sample[field];
        frames.push(sample);
        if (frames.length > 120) frames.shift();
      },
      decision(eligible, skipped) {
        if (!eligible) decisions.fpsLimited++;
        else if (skipped) decisions.adaptiveSkipped++;
        else decisions.eligibleDraws++;
      },
      callback(row, activeEffects = 0) {
        if (!row || !Number.isFinite(row.frameWorkMs)) return;
        const rounded = (value) => Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
        callbacks.push({
          gameTime: rounded(row.gameTime),
          intervalMs: rounded(row.intervalMs),
          frameWorkMs: rounded(row.frameWorkMs),
          simulationMs: rounded(row.simulationMs),
          renderMs: rounded(row.renderMs),
          effectQueueSize: activeEffects,
          drawn: !!row.drawn,
          simulating: !!row.simulating,
          recovering: !!row.recovering,
          fpsLimited: !!row.fpsLimited,
          adaptiveSkipped: !!row.adaptiveSkipped,
        });
        if (callbacks.length > 120) callbacks.shift();
      },
      sceneReset(current) {
        sceneResets++;
        for (const f of current) finish(f, 'filtered');
      },
      report(recording) {
        return {
          version: 1,
          recording,
          scope: 'Developer Mode opt-in, in-memory, no campaign-save changes',
          proof: 'Painter calls; not nontransparent pixels or player visibility',
          interpretation: 'Direct-state counts are not independently queued effects',
          limits: { identities: limit, recentDrawFrames: 120, recentCallbacks: 120 },
          drawFrames: drawNumber,
          eventsSeen,
          receipts: { ...receipts },
          drawDecisions: { ...decisions },
          directStateAtDraw: { ...stateDraws },
          recentDrawFrames: frames.slice(),
          recentCallbacks: callbacks.slice(),
          sceneResets,
          excessIdentityRecords,
          identities: [...rows.values()].map((row) => ({ ...row })),
        };
      },
    };
  }

  // Abyss Bastion, Lookout Mountain study. Coordinates in this painter use
  // unzoomed projected pixels. The engine's floor and gaps own traversal.
  const hatcheryCenter = 1812, aerieCenter = 865;
  function drawLookout(c, plan, visuals) {
    let seed = 1060;
    const rand = () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296;
    const pick = colors => colors[Math.floor(rand()*colors.length)];
    const ink = '#392e30';
    function path(points) {
      c.beginPath();
      for (const [i,[x,y]] of points.entries()) i ? c.lineTo(x,y) : c.moveTo(x,y);
    }
    function stroke(points,color,width=1) {
      path(points); c.strokeStyle=color; c.lineWidth=width; c.stroke();
    }
    function poly(points,color,edge) {
      path(points); c.closePath(); c.fillStyle=color; c.fill();
      if(edge){ c.lineWidth=1; c.strokeStyle=edge; c.stroke(); }
    }
    function dot(x,y,w,h,color) {
      c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2); c.fill();
    }
    function wash(a,b,colors) {
      const g=c.createLinearGradient(0,a,0,b);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    function timber(a,b,w=6) {
      stroke([a,b],ink,w+2);
      stroke([a,b],'#926044',w);
      stroke([a,b],'#dda66b',1);
    }
    function grove(x,y,r) {
      const colors=pick([['#233f39','#406049','#64804b','#9ca857'],
        ['#293f37','#586840','#879446','#b0b859'],
        ['#333e32','#61693b','#87873f','#bea355']]);
      stroke([[x,y],[x-1,y-r*1.45]],'#46332b',Math.max(2,r*.24));
      for(let i=0;i<9;i++){
        const a=x+Math.sin(i*5)*r*.68,b=y-r*(.8+i/8)+rand()*5;
        stroke([[x,y-r*.55],[a,b]],'#392e28',2);
        dot(a,b,r*.62,r*.54,colors[0]);
        for(let j=0;j<4;j++){
          const u=a+(rand()-.5)*r*.88,v=b-rand()*r*.55;
          dot(u,v,r*.29,r*.25,colors[1]);
          dot(u,v-r*.13,r*.23,r*.16,colors[2]);
          if(j%2)dot(u-2,v-r*.23,r*.11,r*.08,colors[3]);
        }
      }
    }
    // Small shelves of broken stone, with a shadow where the rock meets turf.
    function outcrop(x,y,r){
      dot(x+2,y+1,r*1.34,r*.36,'#30292261');
      const left=[x-r,y-r*.27],top=[x-r*.49,y-r*.84],tip=[x+r*.56,y-r*.66];
      const edge=[x+r,y-r*.28],lip=[x+r*.18,y-r*.38];
      poly([left,top,tip,edge,[x+r*.68,y],[x-r*.42,y+r*.07]],'#584739');
      poly([left,top,tip,lip],'#a78560');
      poly([left,lip,[x+r*.12,y],[x-r*.42,y+r*.07]],'#836449');
      stroke([left,top,tip],'#d5b17599',1.8);
    }
    function scree(x,y,size){
      for(let j=0;j<13;j++){
        const a=x+(rand()-.5)*size*2.5,b=y+(rand()-.5)*size*.57;
        const r=size*(.09+rand()*.22);
        if(j%3===0)outcrop(a,b,r);
        else {
          dot(a,b,r,r*.54,pick(['#606137','#727544','#4b5b36']));
          dot(a-1,b-r*.33,r*.73,r*.32,'#cfba667a');
        }
      }
    }
    function falls(x,y,h,w) {
      dot(x,y,w*1.7,13,'#456e68');
      for(let j=0;j<24;j++){
        const u=x+(rand()-.5)*w;
        stroke([[u,y-h],[u-2,y-h*.78],[u+3,y-h*.47],[u+rand()*9,y]],pick(['#88bdba','#b5dcd6','#689898','#d9eee0']),w/14);
        dot(u+rand()*w-w/2,y-rand()*9,4+rand()*8,2+rand()*5,'#dcf5e9aa');
      }
    }
    const xy=([u,v])=>[u*1.52,v*.54];
    const rim=plan.crag.map(xy), [floor,basin]=plan.contours.map(loop=>loop.map(xy));
    // Painting a local change must not re-seed the rest of the mountain.
    function detail(draw){
      const saved=seed;
      draw();
      seed=saved;
    }
    const move=(points,dx,dy)=>points.map(([x,y])=>[x+dx,y+dy]);
    const route=(points,color,w)=>stroke(points.map(xy),color,w);
    c.lineJoin='round';
    c.lineCap='round';
    // Long wooded ridges continue behind the playable rim.
    c.fillStyle=wash(-280,1910,['#bcd5ce','#f4dfb1','#789696','#567979','#324e50']);
    c.fillRect(-2800,-600,5600,3200);
    for(let j=0;j<6;j++){
      const layer=[];
      for(let x=-2800;x<=2800;x+=10){
        const y=-124+j*124+50*Math.cos(x/167+j*2)+28*Math.sin(x/63)+rand()*9;
        layer.push([x,y]);
      }
      poly([...layer,[2800,2600],[-2800,2600]],wash(j*124-159,j*124+115,
        [['#9eb8b2','#809c9e','#67878a','#56767a','#466865','#284d48'][j],'#a3b5a0']));
    }
    // Vary the bedding planes across each face rather than stacking blocks.
    function face(edge,height,shade=0,sideWalls){
      const bands=Math.ceil(height/30);
      let prev=edge;
      for(let i=1;i<=bands;i++){
        const next=edge.map(([x,y],k)=>[x+Math.sin(i*.8+k)*9,y+height*i/bands+rand()*8]);
        bed(prev,next);
        if(sideWalls)detail(()=>{
          // Each stratum turns out from the jamb and dies into the shelf.
          for(const [side,wing] of sideWalls.entries()){
            if(!wing.length)continue;
            const layer=(step,row)=>{
              // Stop each bed at the foot of the slope. Compressing every
              // layer into the narrow end made the rock look pleated.
              const points=wing.map(([x,y,depth],k)=>{
                const drop=Math.min(depth,step*height/bands);
                return [x+5*Math.sin(k+step)*Math.sin(Math.PI*drop/depth),y+drop];
              });
              return side?[row[row.length-1],...points]:[...points,row[0]];
            };
            const top=layer(i-1,prev),base=layer(i,next);
            // Omit any fully buried segments, including their ink outlines.
            const buried=k=>top[k][1]===base[k][1];
            if(side){
              while(top.length>2 && buried(top.length-2)){top.pop();base.pop();}
            }else{
              while(top.length>2 && buried(1)){top.shift();base.shift();}
            }
            bed(top,base);
          }
        });
        prev=next;
      }
      const outline=sideWalls?[
        ...sideWalls[0],...edge,...sideWalls[1],
        ...sideWalls[1].slice().reverse().map(([x,y,d])=>[x,y+d]),
        ...prev.reverse(),...sideWalls[0].slice().reverse().map(([x,y,d])=>[x,y+d])
      ]:[...edge,...prev.reverse()];
      poly(outline,wash(edge[0][1],edge[0][1]+height,
        [shade?'#362c3866':'#41323a14','#2c242e50','#152f36cd']));
      if(sideWalls)detail(()=>{
        for(const wing of sideWalls){
          if(!wing.length)continue;
          stroke(wing.map(([x,y,d])=>[x,y+d]),'#3f342a45',13);
          for(const [x,y,d] of wing)scree(x,y+d,28+rand()*18);
        }
      });
      function bed(prev,next){
        poly([...prev,...next.slice().reverse()],pick(['#9a7559','#ba8963','#856049','#926e59','#ad805d']));
        for(let j=1;j<prev.length;j++){
          const [a,b]=prev[j-1],[d,e]=prev[j],n=Math.ceil(Math.abs(a-d)/65);
          for(let k=0;k<n;k++){
            const t=(k+rand()*.6)/n,x=a+(d-a)*t,y=b+(e-b)*t;
            stroke([[x,y+2],[x-5,y+12],[x+1,y+27]],'#37263061',2);
            if(rand()<.6)stroke([[x+3,y+7],[x+31,y+7+(e-b)*28/((Math.abs(d-a)<28)?1000:d-a)]],'#f9cf9670',1.6);
          }
        }
        stroke(prev,'#4d3930',3);
        stroke(move(prev,0,3),'#e5b57a',2);
      }
    }
    function forest(x,y,w,h,n,scale){
      for(let i=0;i<n;i++){
        const u=x+rand()*w,v=y+h*i/n;
        const r=(14+rand()*24)*scale;
        const tone=pick(['#47613d','#526c41','#385948','#77733b','#3d5d40','#8a7338']);
        dot(u,v,r*1.12,r,'#203f37');
        for(let j=0;j<9;j++){
          const a=u+(rand()-.5)*r*1.67,b=v-rand()*r;
          dot(a,b,r*.43,r*.45,tone);
          dot(a-3,b-r*.23,r*.29,r*.18,'#dfcf625e');
        }
      }
    }
    // Downstream walls frame the water instead of ending at a floating edge.
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const x=s*(2450-i*420), y=520+i*320;
        face([[x-590,y+95],[x-271,y+45],[x-158,y+51],[x+70,y-18],[x+360,y+57],[x+615,y+139]],560,true);
        forest(x-630,y-165,1270,246,430,1.35);
      }
    }
    c.fillStyle=wash(260,1440,['#334a4300','#34534ec9','#304e43']);
    c.fillRect(-2800,260,5600,2300);
    forest(-2670,830,5340,1500,4000,1.2);
    // The far rim, including the escarpment above the two branches.
    for(let i=0;i<rim.length;i++){
      const [x,y]=rim[i],[X,Y]=rim[(i+1)%rim.length];
      if(X<x || i>23)continue;
      const n=Math.ceil(Math.hypot(X-x,Y-y)/50);
      for(let j=0;j<=n;j++){
        const a=x+(X-x)*j/n,b=y+(Y-y)*j/n;
        const h=90+rand()*85+48*Math.sin(a/105);
        face([[a-65,b-h],[a-24,b-h-9],[a+56,b-h+5]],h+38,true);
        forest(a-54,b-h-45,96,52,12,.93);
      }
    }
    // Exposed foreground and hanging sides of the gorge.
    function escarpment(edge,h){
      for(let j=1;j<edge.length;j++){
        const a=edge[j-1],b=edge[j];
        const dx=b[0]-a[0],dy=b[1]-a[1];
        const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/68));
        const points=Array.from({length:n+1},(_,i)=>[a[0]+dx*i/n,a[1]+dy*i/n+(i&&i<n?rand()*9:0)]);
        face(points,h,j%3===0);
        for(let i=0;i<n;i++){
          const [x,y]=points[i];
          if(rand()<.64){
            const ledge=y+h*.65+rand()*72;
            c.save();
            c.beginPath();c.rect(Math.min(a[0],b[0])-5, y, Math.abs(dx)+10,h);c.clip();
            forest(x-22,ledge,63,43,5,.76);
            c.restore();
            if(i>0 && Math.abs(dx)>90)detail(()=>{
              const base=ledge+37;
              stroke([[x-18,base],[x+34,base-4]],'#65523e',7);
              grove(x+6,base,15);
              for(let j=0;j<5;j++){
                const u=x+j*8-9;
                stroke([[u,base],[u-3,base+18],[u-4,base+22+rand()*35]],'#485632',3);
              }
            });
          }
        }
      }
    }
    // The bridge itself is excluded from every vertical rock face.
    const left=rim.slice(46).concat([rim[0]]);
    // Recessed valley-side strata under the two spurs.
    face([[-1960,1000],[-1600,1020],[-1350,1200],[-1150,1290],[-900,1280]],655,true);
    face([[-110,1580],[270,1470],[728,1520],[1010,1500],[1180,1410]],648,true);
    escarpment(left,590);
    escarpment(rim.slice(22,46),560);
    escarpment(basin.slice(1).concat([basin[0]]),462);
    const water=[[0,1804],[-51,1890],[0,2015],[-50,2280],[-170,2410],[-365,2490],
      [-460,2685],[-453,2980],[-642,3380],[-1030,3670],[-1210,4010],[-1580,4700]];
    route(water,'#475b47',172); route(water,'#828365',130);
    route(water,'#91bb9f',99); route(water,'#357676',86);
    route(water,'#275d69',56);
    for(let j=1;j<water.length;j++){
      const [a,b]=xy(water[j-1]),[d,e]=xy(water[j]);
      for(let k=0;k<35;k++){
        const t=rand(), x=a+(d-a)*t,y=b+(e-b)*t;
        dot(x+rand()*70-35,y,4+rand()*10,1.8,'#ceecd970');
        for(const side of [-1,1]){
          const u=x+side*(83+rand()*95);
          dot(u,y,28,18,'#344f42');
          dot(u,y-7,18,13,pick(['#65854c','#567751','#8f8b48']));
        }
      }
    }
    // River disappears into mist beyond the ledges.
    c.fillStyle=wash(1400,2240,['#a3c2ba00','#a3c2ba44','#a3c2baee']);
    c.fillRect(-2800,1400,5600,1200);
    for(let i=0;i<125;i++){
      const a=rand()*Math.PI*2,x=Math.sin(a)*166,y=953+Math.cos(a)*55;
      if(y>985&&Math.abs(x)<80)continue;
      const r=10+rand()*32;
      dot(x,y,r,r*.53,'#4c5140');
      dot(x,y-6,r*.86,r*.4,pick(['#8f8465','#777454','#617345']));
    }
    for(let j=0;j<34;j++)dot(rand()*190-95,940+rand()*35,41+rand()*18,19,'#45847e');
    dot(0,959,110,34,'#387d7d');
    // Continuous grass, scree, and worn trails clipped to the collision rings.
    c.save();c.beginPath();
    for(const loop of [floor,basin]){
      loop.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    }
    c.clip('evenodd');
    c.fillStyle=wash(165,1750,['#839153','#a7995c','#839053','#a17e56']);
    c.fillRect(-2200,0,4800,2000);
    for(let i=0;i<5800;i++){
      dot(rand()*4200-2100,rand()*1800,12+rand()*88,4+rand()*26,
        pick(['#4e613638','#72753f47','#f1c97933','#694e3825','#43603940']));
    }
    // The hill and plateau share a surface and a single outer lip.
    detail(()=>{
      for(let i=0;i<880;i++){
        dot(2100+rand()*460,900+rand()*1100,12+rand()*88,4+rand()*26,
          pick(['#4e613638','#72753f47','#f1c97933','#694e3825','#43603940']));
      }
      const slope=c.createRadialGradient(2310,1870,95,2310,1870,1040);
      slope.addColorStop(0,'#2e4a36a1');slope.addColorStop(1,'#384f3400');
      c.fillStyle=slope;c.fillRect(1250,800,1360,1200);
    });
    for(const loop of [floor,basin]){
      stroke([...loop,loop[0]],'#575b342d',62);
      stroke([...loop,loop[0]],'#ae99592a',35);
      stroke([...loop,loop[0]],'#edd09865',5);
    }
    const roads=[
      [[0,390],[-35,623],[12,800],[-379,940],[-590,1120],[-861,1365],[-902,1580],[-973,1820],[-855,2080],[-921,2325],[-997,2360]],
      [[12,800],[389,929],[706,1160],[833,1250],[883,1350],[907,1480],[894,1610],[838,1775],[711,1964],[533,2150]],
      [[-856,2110],[-487,2150],[321,2150],[533,2150]],
      [[414,2790],[196,2780],[0,2740]],
      [[-920,1647],[-1117,1770],[-1170,1790]]
    ];
    // Round the trail at the survey points and paint the junction in
    // the same passes as the ridge road, so neither has a cap at the fork.
    function bend(points){
      const guide=points.map(xy),curve=[guide[0]];
      for(let i=1;i<guide.length-1;i++){
        const a=guide[i-1],b=guide[i],d=guide[i+1];
        for(let j=0;j<12;j++){
          const t=j/12;
          curve.push(b.map((p,k)=>p+((a[k]-p)*(1-t)**2+(d[k]-p)*t*t)/2));
        }
      }
      curve.push(guide[guide.length-1]);
      return curve;
    }
    const trail=bend(plan.trail);
    const spur=bend([[894,1610],[929,1682],[997,1734],[1050,1728],[1125,1650]]);
    for(const [color,width] of [['#64463766',78],['#bb935e',66],['#d3b47b88',40]]){
      for(const road of roads)route(road,color,width);
      stroke(trail,color,width*.78);
      stroke(spur,color,width*.82);
    }
    detail(()=>{
      for(const road of [trail,spur])for(let i=1;i<road.length;i++){
        const [x,y]=road[i-1],[a,b]=road[i],len=Math.hypot(a-x,b-y);
        if(len<.01)continue;
        for(let j=0;j<len*.64;j++){
          const t=rand(),offset=(j%2?1:-1)*(21+rand()*15);
          const u=x+(a-x)*t-(b-y)*offset/len,v=y+(b-y)*t+(a-x)*offset/len;
          dot(u,v,2+rand()*8,1+rand()*3,pick(['#92723d70','#c4a06a99','#7e803f75']));
          if(j%6===0)dot(u,v-2,2+rand()*2,1.5,'#ead29799');
        }
      }
      for(let i=0;i<1400;i++){
        const x=2100+rand()*420,y=1000+rand()*942;
        dot(x,y,rand()*6+.5,rand()*2+.4,pick(['#523a323b','#f8d58c55','#3739274d']));
      }
    });
    for(let i=0;i<23000;i++){
      const x=rand()*4200-2100,y=rand()*1840;
      dot(x,y,rand()*6+.5,rand()*2+.4,pick(['#523a323b','#f8d58c55','#3739274d']));
      if(i%5===0)stroke([[x-4,y-5],[x,y],[x+3,y-7]],'#455b38a9',1.5);
    }
    // Eroded lips and pockets of brush where the road skirts the drop.
    for(const ring of [rim,basin]) {
      for(let k=0;k<ring.length;k++){
        const [a,b]=ring[k],[x,y]=ring[(k+1)%ring.length];
        if(Math.abs(x-a)>900)continue;
        // Retain the R2 seed sequence but omit the obsolete edge across the hill.
        const joined=ring===rim && (k===25 || k===26);
        for(let j=0;j<72;j++){
          const t=rand(),u=a+(x-a)*t+rand()*56-28,v=b+(y-b)*t+rand()*29-14;
          const r=rand()*7+1,h=rand()*3+1,color=pick(['#56443588','#ceae77','#7c7243','#606938']);
          if(!joined)dot(u,v,r,h,color);
          if(rand()<.36&&!joined)stroke([[u-4,v-7],[u,v],[u+3,v-6]],'#526034',2);
        }
      }
    }
    // The shallow stream between falls.
    const run=[[123,525],[101,633],[100,776],[98,842],[106,928],[65,994],[22,1030],[0,1160]];
    route(run,'#49654f',61);route(run,'#83b6a2',47);route(run,'#418985',34);
    for(let j=0;j<13;j++)timber([95+j*10,394],[96+j*10,474],9);
    for(const y of [394,474]){
      timber([92,y],[220,y],6);
      for(const x of [94,155,218])timber([x,y],[x,y-19],5);
      timber([92,y-19],[220,y-19],4);
    }
    for(let j=0;j<42;j++){
      const a=rand()*Math.PI*2,x=184+Math.sin(a)*46,y=292+Math.cos(a)*23;
      if(y>300&&x<199)continue;
      dot(x,y,15,9,'#435040');dot(x,y-6,12,6,'#9a8a64');
    }
    dot(183,291,38,20,'#68a59b');
    grove(216,285,28);
    for(let i=0;i<44;i++)dot(178+rand()*49-25,293+rand()*10,rand()*9,1,'#d4e6bd99');
    c.restore();
    falls(0,954,334,60);
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const x=side*(148+j*95),y=686+j*42;
        forest(x-36,y,72,18,7,.55);
        for(let v=0;v<7;v++){
          const u=x+rand()*51-25;
          stroke([[u,y],[u-5,y+17],[u-8,y+27+rand()*46]],'#4a613b',3);
        }
      }
    }
    for(let i=0;i<36;i++){
      const x=rand()*490-245;
      if(Math.abs(x)>60)grove(x,967+rand()*39,13+rand()*15);
    }
    for(let j=0;j<110;j++)dot((rand()-.5)*177,955-rand()*43,rand()*21,rand()*12,'#edffef59');
    // Suspension crossing between the high rims.
    function bridge(x,end,y,width){
      // Anchored suspension cables, with hangers ending at the deck.
      for(const a of [x+22,end-22]){
        timber([a,y],[a,y-144],14);
        timber([a-39,y-1],[a,y-75],8);
        timber([a+39,y-1],[a,y-75],8);
        timber([a-15,y-140],[a+15,y-140],9);
        stroke([[a,y-136],[a+(a<0?-106:106),y+5]],ink,4);
      }
      const cable=[];
      for(let i=0;i<=24;i++){
        const a=x+22+(end-x-44)*i/24,b=y-39-97*((i-12)/12)**2;
        cable.push([a,b]);stroke([[a,b],[a,y]],ink,2.7);
      }
      stroke(cable,ink,6);stroke(cable,'#c39664',2);
      for(let a=x;a<end-20;a+=74) {
        timber([a,y+width],[a+37,y+width+24],5);
        timber([a+37,y+width+24],[a+74,y+width],5);
      }
      timber([x+30,y+width+24],[end-15,y+width+24],7);
      for(let a=x;a<end;a+=12){
        c.fillStyle=pick(['#ba8553','#ad784a','#c49660','#986643']);c.fillRect(a,y,12,width);
        stroke([[a,y],[a,y+width]],'#49332d',1.6);
        stroke([[a+2,y],[a+2,y+width]],'#efc185',1);
      }
      for(const b of [y,y+width]){
        timber([x,b],[end,b],9);
        for(let a=x;a<end;a+=99){
          const next=Math.min(end,a+99);
          timber([a,b+5],[a,b-34],7);
          stroke([[a,b-29],[(a+next)/2,b-19],[next,b-29]],ink,3);
        }
      }
    }
    bridge(-774,480,1107,108);
    // The same right-facing insignia as the free-standing Crown standards.
    function standard(x,y,w,h){
      const l=x-w/2,r=x+w/2;
      poly([[l,y],[r,y],[r,y+h-w*.4],[x,y+h],[l,y+h-w*.4]],'#62506f','#dfb664');
      stroke([[l+3,y+3],[l+3,y+h-w*.47],[x,y+h-4],[r-3,y+h-w*.47],[r-3,y+3]],'#c4ad7d',1.4);
      c.save();c.translate(x,y+h*.42);c.scale(w/22,w/22);
      visuals.drawDarkLordProfile(c,true);c.restore();
    }
    function shed(x,y,w,h,side,roof,job) {
      // Stone piers support a boarded workshop and an open loading bay.
      const p=(u,v,z=0)=>[x+side*(u-v),y+.355*(u+v)-z];
      for(const [u,v] of [[w,0],[w,74],[0,74],[w*.5,74]]){
        const [a,b]=p(u,v);
        for(let i=0;i<3;i++){
          c.fillStyle=i%2?'#74604b':'#a09070';c.fillRect(a-11,b+i*4,22,4);
        }
      }
      poly([p(0,74),p(w,74),p(w,74,-10),p(0,74,-10)],'#594231',ink);
      for(const v of [76,83,90])timber(p(0,v,76-v),p(w*.45,v,76-v),7);
      poly([p(0,0),p(w,0),p(w,74),p(0,74)],'#694c36',ink);
      poly([p(0,0),p(w,0),p(w,0,h),p(0,0,h)],'#4f372a',ink);
      poly([p(0,0),p(0,74),p(0,74,h),p(0,0,h)],'#755138',ink);
      for(let j=0;j<w;j+=10) stroke([p(j,0),p(j,0,h)],'#af764c',2);
      for(let j=0;j<74;j+=9)stroke([p(0,j),p(0,j,h)],'#cb905e');
      for(let j=0;j<74;j+=10) stroke([p(0,j),p(w,j)],'#af7b54');
      for(const a of [24,w-38]){
        poly([p(a,8,14),p(a+18,8,14),p(a+18,8,37),p(a,8,37)],'#ffc565','#34252b');
        stroke([p(a+9,8,14),p(a+9,8,37)],ink,2);
        stroke([p(a,8,26),p(a+18,8,26)],ink,2);
      }
      // Distinct silhouettes for the harness rack, chart desk and feed bay.
      if (job==='planning') {
        poly([p(49,18,22),p(w-26,18,22),p(w-26,51,22),p(49,51,22)],'#dac58f',ink);
        for(const j of [49,w-26])timber(p(j,51),p(j,51,22),4);
        stroke([p(57,36,22),p(70,30,22),p(82,41,22),p(124,26,22)],'#944838',2);
      } else if(job==='harness'){
        for(const j of [26,68,110]){
          timber(p(j,41),p(j,41,31),4);
          const [a,b]=p(j,41,31);
          dot(a,b,14,6,'#462b26');dot(a,b-3,12,5,'#af6841');
          stroke([[a-7,b],[a-4,b+16],[a+5,b+15],[a+7,b]],'#e2b16b',2);
        }
      } else {
        for(const j of [25,63,96]){
          const [a,b]=p(j,38);
          dot(a,b,14,5,'#44382b');
          dot(a,b-10,12,13,'#baa070');
          dot(a,b-21,6,3,'#e1bf84');
          stroke([[a-5,b-18],[a+5,b-18]],ink,2);
        }
      }
      const end=w*.5;
      poly([p(end,74),p(w,74),p(w,74,h),p(end,74,h)],'#96613e',ink);
      for(let j=6;j<h;j+=7)stroke([p(end,74,j),p(w,74,j)],'#ce9660',2);
      for(const u of [end+14,w-37]){
        poly([p(u,75,22),p(u+24,75,22),p(u+24,75,52),p(u,75,52)],'#352e30',ink);
        for(const i of [3,13])for(const j of [26,39])
          poly([p(u+i,76,j),p(u+i+8,76,j),p(u+i+8,76,j+11),p(u+i,76,j+11)],'#f4bb68');
        timber(p(u-4,76,21),p(u+28,76,21),4);
      }
      poly([p(w,0),p(w,74),p(w,74,h),p(w,0,h)],'#694331',ink);
      for(let j=2;j<74;j+=7)stroke([p(w,j),p(w,j,h)],'#bd8452',2);
      for(const j of [0,74])timber(p(w,j),p(w,j,h),7);
      timber(p(w,0,3),p(w,74,h-3),6);
      for(const u of [0,w*.5,w]){
        timber(p(u,74),p(u,74,h),6);
        timber(p(u,74,h-24),p(u===w?u-24:u+24,74,h),4);
      }
      timber(p(w,0),p(w,0,h));
      for(const v of [-6,82]){
        poly([p(-8,38,h+35),p(w+9,38,h+35),p(w+9,v,h),p(-8,v,h)],roof,ink);
        for(let j=-8;j<w+9;j+=9)stroke([p(j,38,h+35),p(j,v,h)],'#efbc815e',2);
        timber(p(-8,v,h),p(w+9,v,h),4);
      }
      poly([p(w,0,h),p(w,38,h+34),p(w,74,h)],'#714735',ink);
      timber(p(-9,38,h+35),p(w+10,38,h+35),5);
      timber(p(w,0,h),p(w,74,h),5);
      // One small house standard attached to the lintel, clear of the stairs.
      const [a,b]=p(w*.5,78,h-6);
      timber([a-16,b],[a+16,b],4);
      standard(a,b,27,46);
      if(job==='planning'){
        const [u,v]=p(w*.25,86,30);
        poly([[u-20,v],[u+12,v-9],[u+25,v],[u-9,v+11]],'#dbc381',ink);
        stroke([[u-11,v+2],[u-1,v-2],[u+5,v],[u+12,v-5]],'#884c36',2);
      }
      if(job==='forge'){
        const [f,g]=p(w*.7,29,h+8);
        for(let i=0;i<10;i++){
          c.fillStyle=i%2?'#7e6554':'#9f8064';c.fillRect(f-14,g-i*8,28,8);
        }
        c.fillStyle=ink;c.fillRect(f-19,g-80,38,9);
        poly([[x-13,y+42],[x+44,y+42],[x+34,y+55],[x+13,y+56],[x+7,y+71],[x-7,y+71]],'#424649',ink);
      }
    }
    function hollow(x,y,w,h,sideWalls){
      const cap=[];
      for(let j=-7;j<=7;j++)cap.push([x+w*j/14,y-h-21*Math.cos(j*.29)-rand()*14]);
      // Seat the two passage mouths on the walking surface. Preserve the
      // rock flanks, but cut away the bed that would cross the doorway.
      if(sideWalls){
        dot(x,y+4,w*.54,31,'#33252738');
        c.save();
        const [end,lip,depth]=sideWalls[0].at(-1);
        c.beginPath();c.rect(x-w*2,y-h-120,w*4,h+320);
        c.moveTo(end-14,y+180);
        c.lineTo(end-14,lip+depth);
        c.lineTo(x-w*.42,y+2);
        c.lineTo(x-w*.34,y-2);
        c.lineTo(x+w*.34,y-2);
        c.lineTo(x+w*.42,y+5);
        c.lineTo(x+w*.51,y+24);
        c.lineTo(x+w*.51,y+180);
        c.closePath();c.clip('evenodd');
      }
      face(cap,h+40,true,sideWalls);
      if(sideWalls)c.restore();
      const arc=[[x-w*.41,y],[x-w*.36,y-h*.55],[x-w*.23,y-h*.82],[x+w*.06,y-h*.87],[x+w*.29,y-h*.75],[x+w*.4,y-h*.38],[x+w*.41,y]];
      stroke(arc,'#cb9762',16);stroke(arc,'#4a322c',9);
      poly(arc,wash(y-h*.75,y,['#181a22','#33292b','#6b4936']));
      if(sideWalls){
        const light=wash(y-20,y+33,['#ad815100','#b88f576e','#c3995900']);
        dot(x,y+4,w*.39,29,light);
        detail(()=>{
          for(let i=0;i<85;i++){
            const u=x+(rand()-.5)*w*.78,v=y-3+rand()*20;
            dot(u,v,1+rand()*5,1+rand()*1.5,pick(['#d1a47061','#513c364b']));
          }
        });
      }
      forest(x-w/2,y-h-84,w,47,32,.81);
      for(const sign of [-1,1]){
        const u=x+sign*w*.3;
        timber([u,y+4],[u,y-.57*h],10);
        timber([u,y-.28*h],[u-sign*35,y-.57*h]);
        dot(u,y-37,19,24,'#ffc05135');dot(u,y-37,5,9,'#ffd577');
      }
      timber([x-w*.36,y-.57*h],[x+w*.36,y-.57*h],13);
    }
    // The creek emerges from trees above the original north shelter.
    detail(()=>{
      face([[-398,109],[-324,44],[-245,16],[-162,-4],[-75,-24],[74,-29],[205,-23],[311,30],[388,76]],114,true);
      forest(-307,-46,555,60,96,.94);
    });
    hollow(0,208,326,152);
    detail(()=>{
      // A single drop from under the canopy to the head of the upper stream.
      for(const [x,y] of [[168,43],[193,35],[220,45],[237,66]])grove(x,y,26);
      stroke([[196,57],[195,70],[195,264],[186,285]],'#437d79',33);
      for(let j=0;j<32;j++){
        const u=(rand()-.5)*29;
        stroke([[196+u*.7,57+rand()*12],[196+u*.83,77],[194+u,218],[190+u*1.22,283]],
          pick(['#6fa3a2','#98cbc7','#c2e6dc','#ecf3de']),2+rand()*2);
        dot(188+u*1.78,285-rand()*8,3+rand()*8,2+rand()*5,'#e5ffed9f');
      }
    });
    shed(-345,300,221,84,-1,'#974e36','harness');
    shed(354,289,204,81,1,'#525565','planning');
    shed(-1620,790,194,75,-1,'#8f5434','feed');
    shed(-1640,1136,198,96,-1,'#56636a','forge');
    // The hatchery wall recesses into the wooded shoulder. The spur
    // bends around its foot to reach the open threshold.
    hollow(hatcheryCenter,904,367,211,[
      [[1454,813,20],[1465,773,65],[1483,759,90],[1489,721,131],
        [1516,701,158],[1542,665,196],[1581,669,204],[1605,691,191]],
      [[2016,692,195],[2048,721,146],[2081,751,66],[2096,790,18]]
    ]);
    detail(()=>{
      forest(1462,580,175,113,54,.87);
      for(const [x,y,r] of [[1453,824,17],[1471,799,23],[1496,756,24],[1518,733,34],
        [1542,689,30],[1606,700,29],[2011,769,41],[2041,850,37],[2016,919,38]])
        grove(x,y,r);
      for(const [x,y,r] of [[1461,832,23],[1493,848,19],[1524,862,14],[1597,878,17],
        [1621,883,14],[1644,887,10],[1991,932,21]]){
        outcrop(x,y,r);scree(x,y,r);
      }
    });
    dot(1826,906,128,39,'#b28658');
    for(let j=0;j<24;j++){
      const a=j*Math.PI/23,x=1826+129*Math.cos(a),y=898+42*Math.sin(a);
      dot(x,y,11,7,'#4b3a36');dot(x,y-4,11,6,'#d0b586');
    }
    // A low workshop hearth and stacked timber beside the prisoner.
    for(let i=0;i<4;i++)timber([-1664,1262-i*6],[-1600,1285-i*6],6);
    dot(-1530,1320,31,12,'#594435');
    for(let i=0;i<12;i++)dot(-1530+27*Math.sin(i*.524),1318+9*Math.cos(i*.524),7,5,'#a79177');
    for(let i=0;i<9;i++)dot(-1543+rand()*25,1316-rand()*11,6,9,pick(['#e87331','#ffd571']));
    // The royal roost faces the unfinished cantilever, with enough
    // open rock in front for the dragon to unfold both wings.
    // The high bridge lands at x=480. Only wrap its abutment. Keep
    // the ravine between that footing and the lower launch exposed.
    hollow(aerieCenter,1451,417,191,[
      [[423,1274,22],[440,1235,67],[454,1218,102],[495,1220,104],[525,1210,127],
        [571,1219,136],[591,1216,166],[626,1243,200]],
      [[1112,1263,173],[1143,1278,138],[1170,1308,121],[1221,1340,113],
        [1253,1355,131],[1287,1404,115],[1327,1444,66],[1341,1474,24]]
    ]);
    detail(()=>{
      for(const [x,y] of [[468,1223],[539,1219],[611,1240],[1106,1261],[1186,1316],[1308,1422]]){
        forest(x-31,y-16,62,22,8,.54);
        for(let j=0;j<6;j++)stroke([[x+j*4,y],[x-6+j*4,y+18+rand()*38]],'#465738',2.6);
      }
      for(const [x,y,r] of [[431,1297,17],[452,1309,20],[465,1325,18],[489,1327,12],[635,1444,22],
        [666,1480,16],[1087,1484,23],[1291,1521,20],[1334,1513,25]]){
        outcrop(x,y,r);scree(x,y,r);
      }
    });
    for(const x of [729,995])standard(x,1337,38,94);
    {
      const x=625,y=1540,r=204;
      dot(x,y,r,r*.34,'#9f754544');
      for(const k of [1,.89]){
        c.strokeStyle='#ebcb93ae';c.lineWidth=3;c.beginPath();c.ellipse(x,y,r*k,r*.34*k,0,0,Math.PI*2);c.stroke();
      }
    }
    // Fit the launch to the ledge. The bracing terminates in the rock
    // below the deck, clear of the bridge above it.
    detail(()=>{
      for(const y of [1427,1536]){
        timber([-172,y],[-172,y+86],14);
        timber([-308,y],[-172,y+86],11);
        timber([-238,y],[-172,y+42],8);
        timber([-315,y],[110,y],13);
      }
      for(let x=-186;x<110;x+=12){
        c.fillStyle=pick(['#b88050','#c39258','#a8754a']);c.fillRect(x,1422,12,118);
        stroke([[x,1422],[x,1540]],ink,1.6);
      }
      for(let x=-308;x< -186;x+=36)timber([x,1425],[x,1540],8);
      for(const y of [1422,1540]){
        timber([-313,y],[115,y],10);
        for(let x=-186;x<107;x+=58){
          timber([x,y],[x,y-27],6);
          dot(x,y,3,3,ink);
        }
        timber([-186,y-27],[104,y-27],5);
      }
      for(let j=0;j<4;j++)timber([110+j*8,1442],[110+j*8,1520],8);
      timber([-130,1422],[-130,1300],13);
      timber([-244,1323],[-96,1323],10);
      timber([-130,1382],[-191,1323],8);
      stroke([[-130,1300],[-242,1323],[-242,1400],[-237,1405],[-230,1398]],ink,3);
      dot(-242,1323,9,9,ink);dot(-242,1323,5,5,'#d5a36a');
      // A windsock marks the exposed ridge.
      timber([1030,592],[1030,482],6);
      for(let j=0;j<6;j++){
        const x=1030+j*14,y=482+j*3;
        poly([[x,y],[x+14,y+3],[x+14,y+30-j*3],[x,y+30-j*3]],j%2?'#efcd91':'#aa4733',ink);
      }
    });
    // Irregular tree line follows the ridge rather than lining every road.
    for(const [j,p] of rim.entries()){
      if(j===0||j>23||j===16||j===14||j===11||Math.abs(p[0])<212||j===13||j===15||j===18||j===6||j===5)continue;
      for(let i=0;i<6;i++)grove(p[0]+rand()*100-50,p[1]-rand()*34,16+rand()*28);
    }
    for(const [x,y] of [[-1220,819],[-1050,752],[-920,984],[-1910,980],[-1640,1410],
      [1245,1085],[1488,846],[1232,1300],[634,207],[1718,690],[295,1614],[-954,1263]]){
      for(let i=0;i<5;i++)grove(x+rand()*90,y+rand()*36,14+rand()*19);
    }
    // Shade the bases of the near cliffs with receding forest.
    forest(-1970,1580,810,320,220,1.18);
    forest(-150,1870,1220,260,220,1.06);
    // Outcrops turn the two cliff ends into the shoulders of Ascension Hill.
    detail(()=>{
      // The mature canopy wraps the end of the exposed ledge above the
      // track. Below it, short stone shelves descend into the treetops.
      forest(2060,864,112,155,52,1.1);
      forest(2027,1010,134,122,61,1.06);
      forest(1940,1081,127,87,32,.91);
      forest(2080,1110,155,127,46,1.12);
      forest(1566,1380,108,95,34,.79);
      forest(1607,1260,67,91,19,.61);
      for(const [x,y,r] of [[1836,1054,35],[1816,1093,23],[1794,1115,16],
        [1668,1224,31],[1693,1270,23],[1704,1339,19],[1736,1440,34],[1867,1598,23]]){
        outcrop(x,y,r);scree(x,y+3,r);
      }
      for(const [x,y,r] of [[1845,1057,34],[1873,1091,29],[1816,1087,19],
        [1618,1257,20],[1641,1305,29],[1688,1321,20],[1693,1402,41],[1735,1458,30],
        [1906,1258,26],[1990,1388,28],[1800,1538,36],[1931,1680,34]])
        grove(x,y,r);
    });
    for(const [x,y,w,h,n] of [[1848,1103,166,73,39],[1953,1165,376,350,151],
      [2160,1450,347,160,80],[2284,1601,258,313,115],[1360,1650,364,255,121],[1125,1910,457,235,119],[1702,1930,415,241,112],
      [1586,1476,190,236,83],[1744,1628,178,194,80],[1886,1782,180,181,81]])
      forest(x,y,w,h,n,1.04);
    for(const [x,y] of [[1537,1541],[1631,1451],[1827,1630],[1999,1875],
      [1950,1197],[2053,1320],[2151,1487],[2336,1718]])grove(x,y,28+rand()*14);
    forest(1500,1900,365,158,104,1.15);
    c.fillStyle=wash(1750,2110,['#9db5b000','#a5c2b6cb']);
    c.fillRect(-2700,1750,5400,640);
    for(const side of [-1,1]){
      const fade=c.createLinearGradient(side*2450,0,side*2690,0);
      fade.addColorStop(0,'#a5c2b600');fade.addColorStop(1,'#a5c2b6');
      c.fillStyle=fade;c.fillRect(side*2450,-500,side*550,3000);
    }
    for(const [y,h] of [[-120,-350],[1940,410]]){
      c.fillStyle=wash(y,y+h,['#a5c2b600','#a5c2b6']);
      c.fillRect(-2700,y,5400,h);
    }
  }

  function create({
    canvas: viewport,
    ctx,
    getGame,
    platform,
    chargePresentation,
    queuedChargePresentation = () => [],
    isPaused,
    getGuideRoute = () => null,
    Campaign,
    PrototypeVisuals,
    PrototypeCombatVisuals,
    PrototypeEnemyVfxArt = root.PrototypeEnemyVfxArt ||
      (typeof require === 'function' ? require('./enemy-vfx-art.js') : null),
    PrototypeSprites,
    PrototypeMaterials,
    renderLayer = 'full',
    getPixiPreset = () => false,
    staticTerrainTimeSeconds = null,
    omitTerrainMotion = false,
    PrototypeGroundCache = root.PrototypeGroundCache ||
      (typeof require === 'function' ? require('./ground-cache.js') : null),
    now = () => performance.now(),
    getBlockLabel = () => 'Blocked!',
    passageLabel = n => n.name,
    specialistLabel = name => name,
  }) {
    // Draw in unzoomed presentation units, preserving one transform for the
    // world, artwork and effects. Public coordinates remain CSS pixels.
    const zoom = () => platform.cameraZoom || 1;
    const canvas = {
      get width() {
        return viewport.width / zoom();
      },
      get height() {
        return viewport.height / zoom();
      },
    };
    let game = getGame(),
      visualFx = [],
      // A separate tiny queue: critical cues must not evict 40 existing combat
      // effects or disappear unseen during normal renderer frame skipping.
      criticalCues = [],
      blockCues = [],
      origin = null;
    // Skipped first paint is allowed, but off-screen markers have a hard deadline.
    const criticalCueMaxAgeMs = 1800, blockCueMaxAgeMs = 1400;
    let effectRecorder = null;
    let retainedEffectRecorder = null;
    const heroArt =
      root.PrototypeHeroPresentation ||
      (typeof require === 'function' ? require('./hero-presentation.js') : null);
    const motionPreference = root.matchMedia?.('(prefers-reduced-motion: reduce)');
    const reducedMotion = () => !!motionPreference?.matches;
    const groundCache = PrototypeGroundCache ? new PrototypeGroundCache() : null;
    let cacheGround = true,
      optimized = false;
    // The transparent combat overlay follows Pixi's explicit preset. Full
    // Canvas follows its effective mode, including automatic relief.
    const skillEffectsOptimized = () => renderLayer === 'overlay' ? getPixiPreset() : optimized;
    const phaseSamples = [];
    // Only the existing opt-in renderer recording activates these subpass clocks.
    let overlaySubpassEnabled = false,
      overlaySubpassLast = null;
    let drawCount = 0,
      phaseSample = null,
      phaseAt = 0;
    function finishPhase(name) {
      if (!phaseSample) return;
      const stamp = now();
      phaseSample[name] = Math.max(0, stamp - phaseAt);
      phaseAt = stamp;
    }
    function phaseReport() {
      const quantile = (values, p) => {
        const list = values.slice().sort((a, b) => a - b);
        return Number((list[Math.floor((list.length - 1) * p)] || 0).toFixed(2));
      };
      const labels = ['floor', 'terrain', 'entities', 'effects'];
      return {
        sampledFrames: phaseSamples.length,
        sampleEvery: 12,
        // Sampled renderer phases, not exclusive CPU attribution or simulation time.
        ...Object.fromEntries(
          labels.map((label) => {
            const values = phaseSamples.map((row) => row[label]);
            return [label, { p95Ms: quantile(values, 0.95), p99Ms: quantile(values, 0.99) }];
          }),
        ),
      };
    }
    const stats = {
      tileCandidates: 0,
      tilesDrawn: 0,
      entitiesConsidered: 0,
      entitiesDrawn: 0,
      floorTilesPainted: 0,
      outlineMasks: 0,
      outlineMaskPixels: 0,
    };
    function iso(x, y) {
      return { x: (x - y) * 0.76, y: (x + y) * 0.27 };
    }
    function offset() {
      if (origin) return origin;
      const p = iso(getGame().hero.x, getGame().hero.y),
        anchor = platform.cameraAnchor(viewport.width, viewport.height),
        scale = zoom();
      return { x: anchor.x / scale - p.x, y: anchor.y / scale - p.y };
    }
    function screen(e) {
      const p = iso(e.x, e.y),
        o = offset();
      return { x: p.x + o.x, y: p.y + o.y };
    }
    function localWorld(x, y) {
      const o = offset(),
        xx = x - o.x,
        yy = y - o.y;
      return { x: (xx / 0.76 + yy / 0.27) / 2, y: (yy / 0.27 - xx / 0.76) / 2 };
    }
    // The same small, identity-only nameplate policy covers Canvas and Pixi.
    // A Charmed creature keeps its own species/name, with a readable music cue.
    function companionWorldLabel(e) {
      return (e.charmOrigin ? '♫ ' : '') + game.companionDisplayName(e);
    }
    function charmedCompanion(e) {
      return e.renderKind === 'ally' && !!e.charmOrigin;
    }
    // Named conventional companions retain their established treatment.
    // Captured monsters reuse compact enemy-style text, not the large panel.
    function namedCompanion(e) {
      return e.renderKind === 'ally' && !!e.customName && !charmedCompanion(e);
    }
    function worldLabelWidth(name, e) {
      return Math.min(
        canvas.width - 20,
        Math.max(62, name.length * (namedCompanion(e) ? 8.1 : 6.7) + (namedCompanion(e) ? 18 : 10)),
      );
    }
    function drawNamedCompanionLabel(name, slot) {
      ctx.save();
      ctx.fillStyle = '#15271edb';
      ctx.fillRect(slot.x - slot.width / 2 - 3, slot.y - 16, slot.width + 6, 20);
      ctx.font = 'bold 12px system-ui';
      ctx.fillStyle = '#fff0b6';
      ctx.shadowColor = '#04130b';
      ctx.shadowBlur = 4;
      ctx.fillText(name, slot.x, slot.y, slot.width);
      ctx.restore();
    }
    // Thornfang's homestead is a world prop rather than an NPC. It deserves
    // the same nearby golden label as existing named locations, not a toast,
    // discovery marker or new actor.
    function sceneryPlaceName(e) {
      return e.renderKind === 'prop' &&
        e.id === 'greenwood-thorn-homestead-lodge' &&
        e.greenwoodFacility === 'thorn-lodge'
        ? "Thornfang's Homestead"
        : '';
    }
    function labelHeight(e) {
      if(e.kind==="dungeon")return PrototypeVisuals.height(e);
      // This long, pitched granary fills the upper native phone viewport.
      // Place its name *on* the roof instead of pushing the label offscreen
      // above the building. Canvas and Pixi use the same projected anchor.
      return sceneryPlaceName(e) ? 82 : spriteHeight(e);
    }
    // Read-only presentation gate: a visible boss is not automatically
    // identified, and inactive hostiles must not generate labels or HP bars.
    function enemyHudVisible(e) {
      return e.hp > 0 && !!e.aggro && !e.returning;
    }
    function worldLabelVisible(e) {
      if (e.lockedOrchard || e.orchardRecord) return false;
      if (e.renderKind === 'enemy') return enemyHudVisible(e);
      if (e.renderKind === 'npc' || e.renderKind === 'building' || sceneryPlaceName(e))
        return Math.hypot(e.x - game.hero.x, e.y - game.hero.y) <= 220;
      return true;
    }
    function tileBounds(size, width = canvas.width, height = canvas.height, o = offset()) {
      const local = (x, y) => ({
        x: ((x - o.x) / 0.76 + (y - o.y) / 0.27) / 2,
        y: ((y - o.y) / 0.27 - (x - o.x) / 0.76) / 2,
      });
      const corners = [
        local(-160, -100),
        local(width + 160, -100),
        local(-160, height + 100),
        local(width + 160, height + 100),
      ];
      return {
        x1: Math.max(0, Math.ceil(Math.min(...corners.map((p) => p.x)) / 80) * 80),
        x2: Math.min(size - 1, Math.floor(Math.max(...corners.map((p) => p.x)) / 80) * 80),
        y1: Math.max(0, Math.ceil(Math.min(...corners.map((p) => p.y)) / 80) * 80),
        y2: Math.min(size - 1, Math.floor(Math.max(...corners.map((p) => p.y)) / 80) * 80),
      };
    }
    let lookout;
    function canyonBackdrop() {
      if (!lookout) {
        const surface = document.createElement('canvas');
        surface.width = 4050;
        surface.height = 2160;
        const c = surface.getContext('2d');
        if (!c || typeof c.createLinearGradient !== 'function') return false;
        c.scale(.75,.75);
        c.translate(2700, 500);
        drawLookout(c, Campaign.rules.dungeonArchitecture.abyss, PrototypeVisuals);
        lookout = surface;
      }
      ctx.fillStyle = '#a5c2b6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const scale = Campaign.rules.dungeonArchitecture.abyss.space.scale;
      ctx.drawImage(lookout, origin.x - 2700*scale, origin.y - 500*scale, 5400*scale, 2880*scale);
      return true;
    }
    function draw() {
      game = getGame();
      if (game.zoneId !== 'abyss') lookout = null;
      if (effectRecorder && renderLayer !== 'background') effectRecorder.draw(game);
      phaseSample = ++drawCount % 12 === 0 ? {} : null;
      phaseAt = phaseSample ? now() : 0;
      for (const key of Object.keys(stats)) stats[key] = 0;
      origin = offset();
      PrototypeSprites?.beginFrame?.();
      PrototypeMaterials?.beginFrame?.();
      ctx.save();
      try {
        ctx.scale(zoom(), zoom());
        render();
      } finally {
        ctx.restore();
        if (phaseSample?.effects !== undefined) {
          phaseSamples.push(phaseSample);
          if (phaseSamples.length > 64) phaseSamples.shift();
        }
        phaseSample = null;
        PrototypeSprites?.endFrame?.();
        PrototypeMaterials?.endFrame?.();
        origin = null;
      }
    }
    const phaseMemory = new WeakMap();
    function visualPhase(e) {
      const owner = e.spriteIdentity || e;
      const key = String(e.id || e.name || e.species || e.family || e.type || 'azeroth');
      const previous = phaseMemory.get(owner);
      if (previous?.key === key) return previous.phase;
      let h = 2166136261 >>> 0;
      for (const ch of key) {
        h ^= ch.charCodeAt(0);
        h = Math.imul(h, 16777619);
      }
      const phase = (h % 628) / 100;
      phaseMemory.set(owner, { key, phase });
      return phase;
    }
    function visualPosition(e, p) {
      if (e.renderKind === 'hero' && game.activeWaterball?.())
        return { x: p.x, y: p.y - heroArt.waterballLift(game.s.time, reducedMotion()) };
      const actor =
        e.renderKind === 'hero' ||
        e.renderKind === 'ally' ||
        e.renderKind === 'enemy' ||
        (e.renderKind === 'npc' &&
          ![
            'rest',
            'supplier',
            'recruiter',
            'quests',
            'transport',
            'dungeon',
            'exit',
            'cage',
            'fountain',
            'mini',
            'landmark',
            'bundle',
          ].includes(e.kind));
      if (!actor) return p;
      // Shared Canvas and Pixi body projection. Ground marker, shadow and hitbox stay put.
      if (e.renderKind === 'hero' && game._vault && !reducedMotion()) {
        const v = game._vault, phase = v.elapsed / v.seconds;
        const lift = 4 * phase * (1 - phase);
        return { x: p.x + v.dx * lift * 3, y: p.y - 19 * lift };
      }
      const t = (PrototypeSprites?.timeMs?.() ?? now()) / 1000,
        phase = visualPhase(e),
        busy =
          (e.renderKind === 'enemy' && (e.aggro || e.telegraph)) ||
          (e.renderKind === 'hero' && game.manaCombatActive()),
        amp = e.type === 'boss' ? 1.6 : e.captain || e.roomCaptain ? 1.15 : busy ? 0.85 : 0.6;
      return {
        x: p.x + Math.sin(t * 0.75 + phase) * 0.35,
        y: p.y + Math.sin(t * (busy ? 5.2 : 2.4) + phase) * amp,
      };
    }
    // Original live actors, not per-frame render copies, own ephemeral facing.
    // Attack intent outranks footsteps, so Mirelings never fire through their
    // tails. Idle social/wilderness actors retain their last visible heading.
    const actorFacingMemory = new WeakMap();
    function rangerBodyPosition() {
      const h = game.hero;
      return visualPosition({ renderKind: 'hero', spriteIdentity: h, id: h.id, name: h.name }, screen(h));
    }
    function drawHeroStatuses() {
      heroArt?.statuses(ctx, screen, game, canvas.width, canvas.height, reducedMotion(),
        actorFacingMemory.get(game.hero)?.side || 1, game._threads?.size ? rangerBodyPosition() : null);
    }
    let bowRelease = null;
    function phaseAnchor(id) {
      const owner = game.zone().enemies.find(e => e.id === id);
      if (!owner || owner.neutral) return null;
      const p = visualPosition({ ...owner, renderKind: 'enemy', spriteIdentity: owner }, screen(owner));
      return { ...p, side: actorFacingMemory.get(owner)?.side || 1, scale: owner.visualScale || 1.16 };
    }
    function drawAbyssCrossing() {
      if (game.zoneId !== 'abyss') return;
      const z = game.zone(), carry = z.abyssStage === 'carry';
      if (!carry && z.abyssStage !== 'intercept') return;
      const dragon = z.enemies.find(e => game.abyssAirborne(e));
      if (!dragon) return;
      const { space, interception } = Campaign.rules.dungeonArchitecture.abyss;
      const to = carry ? space.boss : interception.landing;
      const t = Math.min(1, (z.abyssElapsed || 0) / interception.duration);
      const u = t*t*(3-2*t), lift = Math.sin(t*Math.PI);
      const p = screen({ x:dragon.x+(to.x-dragon.x)*u, y:dragon.y+(to.y-dragon.y)*u });
      p.y -= lift * (325 + 6*Math.sin(t*22));
      if (carry) {
        const worker = z.npcs.find(n => n.id === 'cage-abyss');
        const drop = screen(interception.release);
        const a = Math.min(1,t*8), b = Math.max(0, t*8-7);
        const start = screen(worker);
        sprite({ ...worker, kind:'smith', renderKind:'npc' }, {
          x:start.x*(1-a)+(p.x+27)*(a-b)+drop.x*b,
          y:start.y*(1-a)+(p.y+59)*(a-b)+drop.y*b
        }, ctx, false, true);
      }
      sprite({ ...dragon, renderKind:'enemy', flightFacing:carry ? 1 : -1 }, p, ctx, false, true);
    }
    function paintedFacing(e) {
      if (e.flightFacing) return e.flightFacing;
      // Neri turns toward actual bookcases while restoring pages; the other
      // NPCs keep their existing neutral presentation and combat AI is untouched.
      if (e.renderKind === 'npc' && e.presentation === 'archive-restorer')
        return e.bookRestoring && e.bookFacing === -1 ? -1 : 1;
      if (!['hero', 'ally', 'enemy'].includes(e.renderKind)) return 1;
      const owner = e.spriteIdentity || e,
        old = actorFacingMemory.get(owner) || { x: e.x, y: e.y, side: 1 };
      const moved = Math.hypot(e.x - old.x, e.y - old.y) > 0.7;
      let target = null;
      if (e.renderKind === 'hero') {
        target =
          game.selectedHeroTarget?.() ||
          (e.order?.type === 'attack'
            ? game.zone().enemies.find((u) => u.id === e.order.id && u.hp > 0)
            : null);
      } else if (e.renderKind === 'ally') {
        const id = e.order?.type === 'attack' ? e.order.id : game._tacticalPartyTargets?.get(e.id);
        target = id ? game.zone().enemies.find((u) => u.id === id && u.hp > 0) : null;
      } else if (e.hp > 0 && !e.returning) {
        const id = e.telegraph?.targetId || e.rangedAim?.targetId;
        if (id === 'hero') target = game.hero;
        else if (id) target = game.s.party.find((u) => u.id === id && u.hp > 0);
        if (!target && e.rangedAim) target = e.rangedAim;
        if (!target && e.aggro) {
          const combatants = [game.hero, ...game.s.party].filter((u) => u.hp > 0);
          target = combatants.sort(
            (a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y),
          )[0];
        }
      }
      if (!target && e.motion?.target) target = e.motion.target;
      if (!target && e.path?.length) target = e.path[0];
      if (!target && moved) target = { x: e.x + (e.x - old.x) * 4, y: e.y + (e.y - old.y) * 4 };
      // An automatic shot can have no manual lock. Hold its committed
      // heading through string recoil, even while stepping backwards.
      const side = e.renderKind === 'hero' && bowRelease
        ? bodyFacingSide(bowRelease, { x: bowRelease.targetX, y: bowRelease.targetY }, old.side)
        : bodyFacingSide(e, target, old.side);
      actorFacingMemory.set(owner, { x: e.x, y: e.y, side });
      return side;
    }
    function sprite(e, p, target = ctx, bodyOnly = false, stationary = false) {
      const retained = bodyOnly && silhouetteFrames?.get(e.spriteIdentity || e);
      if (retained) {
        // Use the exact currently composited GPU pose, including frame/pivot.
        // Resident CPU images only: no GPU readback or mask texture upload.
        target.save();
        target.translate(
          p.x + retained.dx + (retained.flipX ? retained.width : 0),
          p.y + retained.dy,
        );
        if (retained.flipX) target.scale(-1, 1);
        if (retained.sourceRect)
          target.drawImage(
            retained.image,
            ...retained.sourceRect,
            0,
            0,
            retained.width,
            retained.height,
          );
        else target.drawImage(retained.image, 0, 0, retained.width, retained.height);
        target.restore();
        return;
      }
      const q = stationary ? p : visualPosition(e, p),
        rescued = !!game.s.rescued[e.family];
      const facing = paintedFacing(e);
      // Mirror about the foot anchor, never about the canvas origin. This
      // works for registered images and procedural body drawings alike, while
      // keeping labels, cast bars, hitboxes, shadows and VFX untransformed.
      if (facing < 0) {
        target.save();
        target.translate(2 * q.x, 0);
        target.scale(-1, 1);
      }
      try {
        if (
          PrototypeSprites &&
          PrototypeSprites.draw(
            target,
            e,
            q,
            game.regionIndex(),
            rescued,
            bodyOnly ? { silhouette: true } : undefined,
          )
        ) {
          PrototypeVisuals.frontierTreeShoots?.(target, e, q, game.regionIndex(), true);
          return;
        }
        PrototypeVisuals.draw(target, e, q, game.regionIndex(), rescued);
      } finally {
        if (facing < 0) target.restore();
      }
    }
    function spriteHeight(e) {
      const fallback =
          e.kind === 'keeper' ? 140 : e.kind === 'archive-record' ? 74 :
          ['cage-archive', 'archive-restorer', 'service-archive'].includes(e.id) ? 93 :
          e.type === 'boss' && e.family === 'archive' ? 102 : PrototypeVisuals.height(e),
        rescued = !!game.s.rescued[e.family];
      return PrototypeSprites
        ? PrototypeSprites.height(e, game.regionIndex(), rescued, fallback)
        : fallback;
    }
    // A thin contour *only inside the pixels of the foreground obstacle*.
    // Four reused transparent canvases avoid readback, bright halos, filled
    // ghosts and per-actor allocations. No change to hitboxes or AI visibility.
    const outlineLayers = new Map();
    let silhouetteFrames = null;
    let compactOutlines = true;
    function outlineSize(e) {
      if (!compactOutlines || e.type === 'boss' || e.captain || e.roomCaptain) return 384;
      const ordinary =
        e.renderKind === 'hero' ||
        (e.renderKind === 'ally' && ['soldier', 'archer'].includes(e.type)) ||
        (e.renderKind === 'enemy' &&
          [
            'goblin',
            'archer',
            'skeleton',
            'rogue',
            'crownguard',
            'orc',
            'ogre',
            'ashbeast',
            'hatchling',
            'mireling',
            'wolf',
            'kobold',
            'ghoul',
          ].includes(e.species));
      if (!ordinary || e.mountedCrownRider || (e.visualScale || 1) > 1.25) return 384;
      const entry = PrototypeSprites?.definitionFor?.(
        e,
        game.regionIndex(),
        !!game.s.rescued[e.family],
      )?.entry;
      // Registered artwork can replace a familiar identity with a larger body.
      // Unknown/large actors retain the original full mask, including all bosses.
      if (entry) {
        const scale = (entry.scale || 1) * (e.visualScale || 1);
        const dw = entry.displayWidth * scale,
          dh = entry.displayHeight * scale;
        if (!dw || !dh) return 384;
        const anchors = [[entry.anchorX ?? 0.5, entry.anchorY ?? 0.88]];
        for (const clip of Object.values(entry.clips || {}))
          for (const frame of clip.frames || [])
            anchors.push([frame.pivot[0] / frame.rect[2], frame.pivot[1] / frame.rect[3]]);
        if (
          anchors.some(
            ([x, y]) =>
              dw * Math.max(x, 1 - x) + 8 > 128 || dh * y + 8 > 192 || dh * (1 - y) + 8 > 64,
          )
        )
          return 384;
      }
      return 256;
    }
    function drawOcclusionOutlines(entities, detail = null) {
      const pairsAt = detail ? now() : 0;
      const pairs = game.manaCombatActive() ? [] : occlusionPairs(entities, screen, spriteHeight);
      const npcId = game.hero.order?.tapNPC;
      if (npcId != null) {
        const actor = entities.find(e => e.renderKind === 'npc' && e.id === npcId);
        if (actor) pairs.push({ actor, position: screen(actor), front: [], selected: true });
      }
      if (detail) {
        // Nested opt-in timings belong to occlusionMasks, not additional work.
        // The mask painter still follows the identical sequence when disabled.
        detail.outlinePairs = pairs.length;
        detail.outlineCoverSprites = 0;
        detail.outlinePairMs = Math.max(0, now() - pairsAt);
        for (const name of [
          'outlineBuffersMs', 'outlineClearMs', 'outlineActorMs',
          'outlineTintMs', 'outlineEdgeMs', 'outlineCoverMs', 'outlineCompositeMs',
        ]) detail[name] = 0;
      }
      if (!pairs.length || typeof document === 'undefined') return;
      for (const pair of pairs) {
        const size = outlineSize(pair.actor);
        const retained = silhouetteFrames?.get(pair.actor.spriteIdentity || pair.actor);
        const actor = pair.actor;
        const busy = (actor.renderKind === 'enemy' && (actor.aggro || actor.telegraph)) ||
          (actor.renderKind === 'hero' && game.manaCombatActive());
        const shown = retained && busy ? visualPosition(actor, pair.position) : pair.position;
        // Keep ordinary masks on their shared 256px surface. Compact only
        // known oversized masks whose entire sampling fringe fits.
        let width = size, left = 0, top = 0;
        if (size === 384 && retained) {
          const x = size / 2 + shown.x - pair.position.x + retained.dx;
          const y = 260 + shown.y - pair.position.y + retained.dy;
          const fringe = 4;
          const x0 = Math.max(0, Math.floor(x) - fringe);
          const y0 = Math.max(0, Math.floor(y) - fringe);
          const x1 = Math.min(size, Math.ceil(x + retained.width) + fringe);
          const y1 = Math.min(size, Math.ceil(y + retained.height) + fringe);
          if (x1 > x0 && y1 > y0 && x1 - x0 <= 192 && y1 - y0 <= 192) {
            width = 192;
            left = Math.min(x0, size - width);
            top = Math.min(y0, size - width);
          }
        }
        const height = width;
        const key = width;
        const buffersAt = detail ? now() : 0;
        if (!outlineLayers.has(key)) {
          const layers = [];
          for (let i = 0; i < 4; i++) {
            const surface = document.createElement('canvas');
            surface.width = width;
            surface.height = height;
            const brush = surface.getContext('2d');
            if (!brush) return;
            layers.push({ surface, brush });
          }
          outlineLayers.set(key, layers);
        }
        const layers = outlineLayers.get(key);
        if (detail) detail.outlineBuffersMs += Math.max(0, now() - buffersAt);
        const [actorLayer, tintLayer, edgeLayer, coverLayer] = layers,
          centerX = size / 2 - left,
          footY = (size === 384 ? 260 : 192) - top,
          ring =
            optimized && compactOutlines
              ? [
                  [-1, 0],
                  [1, 0],
                  [0, -1],
                  [0, 1],
                  [-1, -1],
                  [1, -1],
                  [-1, 1],
                  [1, 1],
                ]
              : [
                  [-1.35, 0],
                  [1.35, 0],
                  [0, -1.35],
                  [0, 1.35],
                  [-0.95, -0.95],
                  [0.95, -0.95],
                  [-0.95, 0.95],
                  [0.95, 0.95],
                ];
        stats.outlineMasks++;
        stats.outlineMaskPixels += width * height;
        const clearAt = detail ? now() : 0;
        for (const layer of layers) {
          layer.brush.globalCompositeOperation = 'source-over';
          layer.brush.globalAlpha = 1;
          layer.brush.clearRect(0, 0, width, height);
        }
        if (detail) detail.outlineClearMs += Math.max(0, now() - clearAt);
        // Anchor idle outlines at the resting position. Combat motion still follows the body.
        const actorAt = detail ? now() : 0;
        sprite(
          pair.actor,
          {
            x: centerX + shown.x - pair.position.x,
            y: footY + shown.y - pair.position.y,
          },
          actorLayer.brush,
          true,
          !busy,
        );
        if (detail) detail.outlineActorMs += Math.max(0, now() - actorAt);

        // Color the real actor alpha, not a rectangle or an ellipse.
        const tintAt = detail ? now() : 0;
        const tint = tintLayer.brush;
        tint.drawImage(actorLayer.surface, 0, 0);
        tint.globalCompositeOperation = 'source-in';
        tint.fillStyle = pair.actor.renderKind === 'enemy' ? '#d3a69e' : '#b8cfc2';
        tint.fillRect(0, 0, width, height);
        tint.globalCompositeOperation = 'source-over';
        if (detail) detail.outlineTintMs += Math.max(0, now() - tintAt);

        const edgeAt = detail ? now() : 0;
        const edge = edgeLayer.brush;
        for (const [dx, dy] of ring) edge.drawImage(tintLayer.surface, dx, dy);
        edge.globalCompositeOperation = 'destination-out';
        edge.drawImage(actorLayer.surface, 0, 0);
        edge.globalCompositeOperation = 'source-over';
        if (detail) detail.outlineEdgeMs += Math.max(0, now() - edgeAt);

        // Union the actual foreground artwork. The contour is erased wherever
        // the actor is visible rather than showing a permanent character glow.
        const coverAt = detail ? now() : 0;
        const cover = coverLayer.brush;
        if (detail) detail.outlineCoverSprites += pair.front.length;
        for (const obstacle of pair.front)
          sprite(
            obstacle.entity,
            {
              x: centerX + obstacle.position.x - pair.position.x,
              y: footY + obstacle.position.y - pair.position.y,
            },
            cover,
            true,
          );
        if (detail) detail.outlineCoverMs += Math.max(0, now() - coverAt);
        const compositeAt = detail ? now() : 0;
        edge.globalCompositeOperation = 'destination-in';
        if (!pair.selected) edge.drawImage(coverLayer.surface, 0, 0);
        edge.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.globalAlpha = pair.selected ? 1 : 0.46;
        ctx.drawImage(
          edgeLayer.surface,
          Math.round(pair.position.x - centerX),
          Math.round(pair.position.y - footY),
        );
        ctx.restore();
        if (detail) detail.outlineCompositeMs += Math.max(0, now() - compositeAt);
      }
    }
    // Shared Canvas/Pixi presentation geometry. A GPU actor uses these same
    // accepted feet/ground sizes rather than estimating shadows from sprites.
    function groundPresentation(e) {
      let rx = 18,
        ry = 5.5;
      if (e.type === 'boss') {
        rx = 31;
        ry = 9;
      } else if (e.captain || e.roomCaptain) {
        rx = 25;
        ry = 7;
      } else if (e.renderKind === 'building') {
        rx = 33;
        ry = 9;
      } else if (e.renderKind === 'prop') {
        rx = e.structure === 'house' || e.structure === 'workshop' ? 31 : 22;
        ry = e.structure === 'house' || e.structure === 'workshop' ? 8 : 6;
      } else if (e.kind === 'transport') {
        rx = 30;
        ry = 8;
      }
      const scale = (PrototypeVisuals.featureScale?.(e) || 1) > 1 ? e.visualScale || 1 : 1;
      // Flat paint and low plants are not standing obstacles. A generic
      // building-sized oval on a field, bridge marker or palisade segment
      // reads as an unexplained black patch. Painted walls own a narrow,
      // physically attached base contact in GreenwoodLandscape.drawWall().
      const structure = String(e.structure || '');
      const flatGround = !!(e.greenwoodField || e.greenwoodKitchen ||
        (e.kind === 'landmark' && String(e.id || '').startsWith('bridge-')) ||
        /^(?:furrow-plot|garden|meadow|floor|paving|rune|path|road|ash-patch)$/.test(structure));
      const littlePlant = e.greenwoodNature === 'understory' ||
        /(?:^|[-_])(?:wildflowers|flowers|grass|poppies|reeds|cattails|ferns|shrubs|bush)(?:$|[-_])/i.test(structure);
      const frontierPlant = e.renderKind==='prop' && game.regionIndex()===3 &&
        (e.icon==='🌳' || /^(regrowth-|pioneer-|dead-tree|dry-scrub|burned-log|battlefield-poppies)/.test(structure));
      if (littlePlant || (frontierPlant && /brush|grasses|scrub|log/.test(structure))) { rx = 7; ry = 2; }
      // The farmyard painter now supplies small contact at actual posts and
      // timbers. Generic entity-sized bubbles would double those contacts.
      const frontierFixture = e.renderKind==='prop' && game.regionIndex()===3 &&
        /^(watchpost|checkpoint-standard|royal-flight-standard|laundry|replacement-stakes|crown-banner|banner|frontier-grain-silo|frontier-patched-house|frontier-workshop|frontier-civic-fountain)$/.test(structure);
      const selfGrounded = frontierFixture || e.works?.gate || e.picket || ["sleep-roll","lean-to","highland-wall","crown-wall"].includes(e.structure) || ["supply-entrance","lookout","entrance"].includes(e.id) || e.structure==="stonewall" || e.span || e.tower || e.structure==="highland-stone-house" || e.id === 'archive-ledger' || e.archiveArt || e.furnishingZone || e.roostWall || String(e.greenwoodFacility || '').startsWith('thorn-') ||
        (e.stronghold === 'raider-drill-redoubt' && e.structure === 'stockade');
      const treasuryServiceProp = /^stronghold-treasury-yard-prop-/.test(String(e.id || ''));
      if (treasuryServiceProp) { rx = 11; ry = 3; }
      rx *= scale;
      ry *= scale;
      // Keep only restrained contact darkness at night. Sun-cast ovals
      // cannot remain at full daylight strength beneath moonlight/lanterns.
      // Reading the existing daylight phase adds no saved state or new clock.
      const darkness = !game.isDungeon?.() ? game.daylightPhase?.().darkness || 0 : 0;
      const shadowOpacity = Math.round(16 * (e.greenwoodWall || e.marchSpan || e.marchRail || flatGround || selfGrounded ? 0 :
        frontierPlant ? (ry===2 ? .12 : .32) : treasuryServiceProp ? 0.42 : littlePlant ? 0.30 : 1) *
        (1 - 0.72 * darkness)) / 16;
      const type = e.renderKind,
        important =
          type === 'hero' || e.type === 'boss' || e.captain || e.roomCaptain || e.kind === 'quests';
      const marker = ['hero', 'ally', 'enemy', 'npc', 'node'].includes(type)
        ? {
            color:
              type === 'hero'
                ? '#f5d992bb'
                : type === 'ally'
                  ? '#a7d3a77d'
                  : type === 'enemy'
                    ? e.neutral
                      ? '#b9d8b177'
                      : e.type === 'boss'
                        ? '#ec8b76aa'
                        : '#b8786870'
                    : e.kind === 'quests'
                      ? '#f5d18cbb'
                      : '#d5ca9b66',
            important,
          }
        : null;
      return { rx, ry, marker, shadowOpacity };
    }
    function entityShadow(e, p) {
      if(e.watchExit)return;
      const { rx, ry, shadowOpacity } = groundPresentation(e);
      if (shadowOpacity <= 0) return;
      ctx.save();
      ctx.globalAlpha *= shadowOpacity;
      ctx.fillStyle = '#05100c38';
      ctx.beginPath();
      ctx.ellipse(p.x + 4, p.y + 13, rx * 1.18, ry * 1.35, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#02090666';
      ctx.beginPath();
      ctx.ellipse(p.x + 1, p.y + 11, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    function groundMarker(e, p) {
      const { marker } = groundPresentation(e);
      if (!marker) return;
      const { important } = marker;
      ctx.strokeStyle = marker.color;
      ctx.lineWidth = important ? 2 : 1;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 9, important ? 28 : 21, important ? 11 : 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (important) {
        ctx.strokeStyle = '#f3e2bb44';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 9, 34, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    function entityAura(e, p, brush = ctx) {
      if (e.renderKind !== 'enemy' || (!['true', 'ringleader'].includes(e.form) && !e.frenzy))
        return;
      const t = now() / 1000,
        pulse = 0.5 + 0.5 * Math.sin(t * 3.1 + visualPhase(e));
      brush.save();
      if (e.form === 'true') {
        if (e.type === 'boss') drawTrueAura(brush, e, p, spriteHeight(e), t, reducedMotion());
        else {
          brush.strokeStyle = '#f8dfa059';
          brush.lineWidth = 1;
          brush.beginPath();
          brush.ellipse(p.x, p.y + 8, 26, 8, 0, 0, Math.PI * 2);
          brush.stroke();
        }
      } else {
        brush.globalAlpha = e.frenzy ? 0.65 : 0.4;
        brush.strokeStyle = e.frenzy ? '#ef8b63' : '#d8b66f';
        brush.lineWidth = e.frenzy ? 2.4 : 1.5;
        brush.beginPath();
        brush.ellipse(p.x, p.y + 8, 25 + pulse * 5, 8 + pulse * 2, 0, 0, Math.PI * 2);
        brush.stroke();
        if (e.frenzy)
          for (let j = 0; j < 3; j++) {
            const a = t * 2 + j * 2.09;
            brush.fillStyle = '#ffb075';
            brush.beginPath();
            brush.arc(p.x + Math.cos(a) * 25, p.y - 12 + Math.sin(a) * 9, 1.8, 0, Math.PI * 2);
            brush.fill();
          }
      }
      brush.restore();
    }
    function healthPlate(e, p, renderKind = e.renderKind) {
      if (renderKind === 'enemy' && e.type === 'boss' && e.form === 'true') drawTrueBadge(ctx, e, p);
      const y = p.y - spriteHeight(e),
        w = e.type === 'boss' ? 54 : e.captain || e.roomCaptain ? 50 : 42,
        left = p.x - w / 2;
      if (renderKind === 'hero') {
        const cast = chargePresentation();
        if (cast) {
          const cy = y - 9;
          ctx.fillStyle = '#07100ddd';
          ctx.fillRect(left - 2, cy - 2, w + 4, 7);
          ctx.fillStyle = '#36413b';
          ctx.fillRect(left, cy, w, 3);
          ctx.fillStyle = cast.color;
          ctx.fillRect(left, cy, w * cast.progress, 3);
          ctx.fillStyle = '#ffffffaa';
          ctx.fillRect(left, cy, w * cast.progress, 1);
          if (cast.ready) {
            ctx.strokeStyle = cast.color;
            ctx.lineWidth = 1;
            ctx.strokeRect(left - 0.5, cy - 0.5, w + 1, 4);
          }
        }
      } else if (renderKind === 'ally') {
        const preparing = game._companionCharges?.get(e.id);
        if (preparing) {
          const fraction = Math.max(0, Math.min(1, game.partyChargeProgress(preparing.unit)));
          if (e.type === 'pet') {
            const target = game.zone().enemies.find((u) => u.id === preparing.targetId),
              def = game.petSkillDefinition(e, 2);
            if (target && def) {
              ctx.save();
              ctx.globalAlpha = 0.35;
              PrototypeEnemyVfxArt?.petSkill?.(
                ctx,
                screen,
                {
                  ...def,
                  petFamily: e.petFamily,
                  slot: 2,
                  stage: 'windup',
                  x: target.x,
                  y: target.y,
                  fromX: e.x,
                  fromY: e.y,
                  life: 1 - fraction,
                  max: 1,
                },
                { reduced: reducedMotion(), optimized: skillEffectsOptimized() },
              );
              ctx.globalAlpha *= PrototypeCombatVisuals.warningOpacity(1 - fraction, 1);
              drawPetSkillGeometry({
                ...def,
                x: target.x,
                y: target.y,
                fromX: e.x,
                fromY: e.y,
                color: game.petDefinition(e).color,
                slot: 2,
              });
              ctx.restore();
            }
          }
          const cy = y - 9;
          ctx.fillStyle = '#07100ddd';
          ctx.fillRect(left - 2, cy - 2, w + 4, 7);
          ctx.fillStyle = '#36413b';
          ctx.fillRect(left, cy, w, 3);
          ctx.fillStyle =
            e.type === 'pet'
              ? game.petDefinition(e)?.color || '#b9d6bd'
              : e.type === 'archer'
                ? '#cfe59a'
                : '#f6d77a';
          ctx.fillRect(left, cy, w * fraction, 3);
          ctx.fillStyle = '#ffffffaa';
          ctx.fillRect(left, cy, w * fraction, 1);
        }
      }
      if (renderKind === 'enemy' && game.enemyFort(e)) {
        ctx.save();
        ctx.translate(left - 10, y + 1);
        ctx.fillStyle = '#9dbfcb';
        ctx.strokeStyle = '#e6eddc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.lineTo(4, -5);
        ctx.lineTo(4, 0);
        ctx.quadraticCurveTo(3, 4, 0, 6);
        ctx.quadraticCurveTo(-3, 4, -4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#0c1a19dd';
      ctx.fillRect(left - 2, y - 2, w + 4, 8);
      ctx.fillStyle = '#20302c';
      ctx.fillRect(left, y, w, 4);
      const visibleWidth = w * Math.max(0, Math.min(1, e.hp / e.maxHp));
      const safeWidth = e.hpTarget == null ? visibleWidth :
        Math.min(visibleWidth, w * e.hpTarget / e.maxHp);
      ctx.fillStyle = '#76bf92';
      ctx.fillRect(left, y, safeWidth, 4);
      if (visibleWidth > safeWidth) {
        ctx.fillStyle = e.hpTarget === 0 ? '#e45b52' : '#efb447';
        ctx.fillRect(left + safeWidth, y, visibleWidth - safeWidth, 4);
      }
      ctx.fillStyle = '#ffffff77';
      ctx.fillRect(left, y, visibleWidth, 1);
      if (e.veraEquipment) {
        ctx.fillStyle = '#3c3025dd';
        ctx.fillRect(left, y + 7, w, 3);
        ctx.fillStyle = '#e0b96e';
        ctx.fillRect(
          left,
          y + 7,
          w * Math.max(0, Math.min(1, e.veraEquipment.remaining / e.veraEquipment.max)),
          3,
        );
      }
    }
    function projectileVector(p, project = screen) {
      const dx = Number.isFinite(p.dx) ? p.dx : 1,
        dy = Number.isFinite(p.dy) ? p.dy : 0,
        q = project(p),
        tail = project({ x: p.x - dx * 24, y: p.y - dy * 24 }),
        vx = q.x - tail.x,
        vy = q.y - tail.y,
        len = Math.hypot(vx, vy) || 1;
      return { q, ux: vx / len, uy: vy / len, px: -vy / len, py: vx / len };
    }
    function drawProjectile(p) {
      // A delay reaching zero is not yet a bow release. The simulation first
      // moves pending Ranger/Archer colliders to their live release origins.
      if (p.delay > 0 || p.rangerDelayedLaunch || p.companionDelayedLaunch) return;
      const lift = game.fortProjectileLift(p);
      if (lift > 0) {
        const q = screen(p);
        ctx.save();
        ctx.fillStyle = '#07100e66';
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, 4, 1.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      const project = p.rangedArc
        ? (point) => {
            const q = screen(point);
            return { ...q, y: q.y - game.fortProjectileLift({ ...p, x: point.x, y: point.y }) };
          }
        : screen;
      drawProjectileBody(p, project);
    }
    function drawProjectileBody(p, project) {
      if (heroArt?.projectile(ctx, project, p, game.hero.class, reducedMotion(), game.hero)) return;
      if (p.style === 'pet' && PrototypeEnemyVfxArt?.petProjectile?.(ctx, project, p)) return;
      if (p.style !== 'cargo' && PrototypeEnemyVfxArt?.projectile(ctx, project, p, game)) return;
      const { q, ux, uy, px, py } = projectileVector(p, project),
        style = p.style || 'magic',
        combo = p.combo || 0;
      ctx.save();
      if (p.charged && !p.rapid && style !== 'beam') {
        ctx.translate(q.x, q.y);
        ctx.scale(1.6, 1.6);
        ctx.translate(-q.x, -q.y);
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (style === 'pet') {
        ctx.fillStyle = game.petDefinition(p.petFamily)?.color || '#bdd5d1';
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, 5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e6eece';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(q.x - ux * 10, q.y - uy * 10);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (style === 'cargo') {
        ctx.translate(q.x, q.y);
        ctx.rotate(Math.atan2(uy, ux));
        ctx.fillStyle = '#5e4e40';
        ctx.fillRect(-23, -13, 46, 26);
        ctx.fillStyle = '#98846b';
        ctx.fillRect(-19, -17, 38, 10);
        ctx.fillStyle = '#443a35';
        for (const x of [-14, 14]) {
          ctx.beginPath();
          ctx.arc(x, 14, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = '#c3b097';
        ctx.strokeRect(-23, -13, 46, 26);
        ctx.restore();
        return;
      }
      if (p.effect === 'frost') {
        ctx.strokeStyle = '#b5edf3';
        ctx.lineWidth = 1.5;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(q.x - ux * 13 + px * side * 5, q.y - uy * 13 + py * side * 5);
          ctx.lineTo(q.x - ux * 4, q.y - uy * 4);
          ctx.stroke();
        }
        ctx.fillStyle = '#e5fbff';
        ctx.beginPath();
        ctx.moveTo(q.x + ux * 7, q.y + uy * 7);
        ctx.lineTo(q.x + px * 5, q.y + py * 5);
        ctx.lineTo(q.x - ux * 6, q.y - uy * 6);
        ctx.lineTo(q.x - px * 5, q.y - py * 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        return;
      }
      if (p.effect === 'piercing-shot') {
        ctx.strokeStyle = '#e4efb2';
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(q.x - ux * 42, q.y - uy * 42);
        ctx.lineTo(q.x - ux * 5, q.y - uy * 5);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (style === 'beam') {
        const o = project({ x: p.originX ?? p.x, y: p.originY ?? p.y });
        ctx.strokeStyle = '#9fd8ff';
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.globalAlpha = 0.65;
        ctx.strokeStyle = '#bceaff';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#f4fbff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.fillStyle = '#d9f4ff';
        ctx.beginPath();
        ctx.arc(q.x, q.y, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'holy') {
        ctx.strokeStyle = '#f6d77a';
        ctx.fillStyle = '#fff2b0';
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(q.x - ux * 24, q.y - uy * 24);
        ctx.lineTo(q.x + ux * 5, q.y + uy * 5);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(q.x + ux * 10, q.y + uy * 10);
        ctx.lineTo(q.x + px * 7, q.y + py * 7);
        ctx.lineTo(q.x - ux * 5, q.y - uy * 5);
        ctx.lineTo(q.x - px * 7, q.y - py * 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (style === 'arrow') {
        if (combo === 2) {
          // Projectiles fly independently after release. A curved tail looked
          // like a bent arrow chasing the moving Ranger/Archer's hand.
          ctx.strokeStyle = '#eef0c4';
          ctx.globalAlpha = 0.32;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(q.x - ux * 30 + px * 4, q.y - uy * 30 + py * 4);
          ctx.lineTo(q.x - ux * 9 + px * 4, q.y - uy * 9 + py * 4);
          ctx.stroke();
        } else if (combo === 3) {
          ctx.strokeStyle = '#f5e6b2';
          ctx.globalAlpha = 0.38;
          ctx.lineWidth = 2;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(q.x - ux * 31 + px * 5 * side, q.y - uy * 31 + py * 5 * side);
            ctx.lineTo(q.x - ux * 5 + px * 2 * side, q.y - uy * 5 + py * 2 * side);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = combo === 3 ? '#f0d9a6' : '#d8c69a';
        ctx.fillStyle = combo === 3 ? '#fff2c7' : '#e8e1c6';
        ctx.lineWidth = combo === 3 ? 2.6 : 2;
        ctx.beginPath();
        ctx.moveTo(q.x - ux * (combo === 3 ? 29 : 24), q.y - uy * (combo === 3 ? 29 : 24));
        ctx.lineTo(q.x + ux * 4, q.y + uy * 4);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(q.x + ux * (combo === 3 ? 9 : 7), q.y + uy * (combo === 3 ? 9 : 7));
        ctx.lineTo(
          q.x - ux * 2 + px * (combo === 3 ? 5 : 4),
          q.y - uy * 2 + py * (combo === 3 ? 5 : 4),
        );
        ctx.lineTo(
          q.x - ux * 2 - px * (combo === 3 ? 5 : 4),
          q.y - uy * 2 - py * (combo === 3 ? 5 : 4),
        );
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#9b6f4f';
        ctx.lineWidth = 1.5;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(q.x - ux * 19, q.y - uy * 19);
          ctx.lineTo(q.x - ux * 14 + px * 4 * side, q.y - uy * 14 + py * 4 * side);
          ctx.stroke();
        }
      } else if (style === 'axe') {
        ctx.translate(q.x, q.y);
        ctx.rotate(now() / 90);
        ctx.strokeStyle = '#77563b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(9, 0);
        ctx.stroke();
        ctx.fillStyle = '#c9c5b6';
        ctx.beginPath();
        ctx.moveTo(4, -7);
        ctx.quadraticCurveTo(13, 0, 4, 7);
        ctx.lineTo(0, 4);
        ctx.lineTo(0, -4);
        ctx.closePath();
        ctx.fill();
      } else if (style === 'stone') {
        ctx.fillStyle = '#a9916f';
        ctx.strokeStyle = '#655a4d';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(q.x - 6, q.y - 2);
        ctx.lineTo(q.x - 2, q.y - 6);
        ctx.lineTo(q.x + 5, q.y - 4);
        ctx.lineTo(q.x + 7, q.y + 2);
        ctx.lineTo(q.x + 1, q.y + 6);
        ctx.lineTo(q.x - 5, q.y + 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#d1b98e';
        for (const d of [13, 21]) {
          ctx.beginPath();
          ctx.arc(q.x - ux * d, q.y - uy * d, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (style === 'spit') {
        ctx.translate(q.x, q.y);
        ctx.rotate(Math.atan2(uy, ux));
        ctx.fillStyle = '#9dcc7d';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(-10, 1, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-16, -2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'cinder') {
        ctx.fillStyle = '#e97542';
        ctx.beginPath();
        ctx.moveTo(q.x + ux * 7, q.y + uy * 7);
        ctx.lineTo(q.x - ux * 13 + px * 5, q.y - uy * 13 + py * 5);
        ctx.lineTo(q.x - ux * 8, q.y - uy * 8);
        ctx.lineTo(q.x - ux * 13 - px * 5, q.y - uy * 13 - py * 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd17a';
        ctx.beginPath();
        ctx.arc(q.x, q.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'spectral') {
        ctx.strokeStyle = '#b6b8ff';
        ctx.fillStyle = '#8d90d9';
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(q.x - ux * 20, q.y - uy * 20);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(q.x + ux * 7, q.y + uy * 7);
        ctx.lineTo(q.x + px * 5, q.y + py * 5);
        ctx.lineTo(q.x - ux * 6, q.y - uy * 6);
        ctx.lineTo(q.x - px * 5, q.y - py * 5);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.strokeStyle = '#9fd8ff';
        ctx.fillStyle = '#c7ecff';
        if (combo === 2) {
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(q.x - ux * 24 + px * 7, q.y - uy * 24 + py * 7);
          ctx.quadraticCurveTo(
            q.x - ux * 10 - px * 8,
            q.y - uy * 10 - py * 8,
            q.x + ux * 2,
            q.y + uy * 2,
          );
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(q.x - ux * 20 - px * 5, q.y - uy * 20 - py * 5);
          ctx.quadraticCurveTo(q.x - ux * 8 + px * 6, q.y - uy * 8 + py * 6, q.x, q.y);
          ctx.stroke();
        } else if (combo === 3) {
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(q.x - ux * 30, q.y - uy * 30);
          ctx.lineTo(q.x + ux * 2, q.y + uy * 2);
          ctx.stroke();
          ctx.globalAlpha = 0.8;
          ctx.lineWidth = 1.5;
          for (const side of [-1, 0, 1]) {
            ctx.beginPath();
            ctx.moveTo(
              q.x - ux * (15 + side * 3) + px * side * 6,
              q.y - uy * (15 + side * 3) + py * side * 6,
            );
            ctx.lineTo(
              q.x - ux * (5 + side * 2) + px * side * 2,
              q.y - uy * (5 + side * 2) + py * side * 2,
            );
            ctx.stroke();
          }
        } else {
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(q.x - ux * 18, q.y - uy * 18);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(q.x + ux * (combo === 3 ? 9 : 7), q.y + uy * (combo === 3 ? 9 : 7));
        ctx.lineTo(q.x + px * (combo === 2 ? 6 : 4), q.y + py * (combo === 2 ? 6 : 4));
        ctx.lineTo(q.x - ux * (combo === 3 ? 7 : 6), q.y - uy * (combo === 3 ? 7 : 6));
        ctx.lineTo(q.x - px * (combo === 2 ? 6 : 4), q.y - py * (combo === 2 ? 6 : 4));
        ctx.closePath();
        ctx.fill();
        if (combo === 3) {
          ctx.strokeStyle = '#edf8ff';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    let visualScene = { game, zone: game.zoneId, deaths: game.s.statistics.deaths };
    function queueVisualFx(events) {
      if (
        visualScene.game !== game ||
        visualScene.zone !== game.zoneId ||
        visualScene.deaths !== game.s.statistics.deaths
      ) {
        effectRecorder?.sceneReset(visualFx);
        visualFx = [];
        bowRelease = null;
        criticalCues = [];
        blockCues = [];
        visualScene = { game, zone: game.zoneId, deaths: game.s.statistics.deaths };
      }
      if (effectRecorder && game.s.mode !== 'developer') effectRecorder = null;
      effectRecorder?.receipts(events);
      const previous = visualFx;
      visualFx = PrototypeCombatVisuals.queue(events, game, visualFx, effectRecorder);
      if (game.hero.class === 'ranger' && events.length)
        bowRelease = visualFx.findLast((f) => f.bowRelease) || null;
      effectRecorder?.filtered(previous, visualFx);
      for (const event of events) {
        if (event.type === 'skillBlocked' && event.target &&
            event.zone === game.zoneId && event.deaths === game.s.statistics.deaths) {
          blockCues = blockCues.filter((c) => c.target !== event.target);
          blockCues.push({ target: event.target, life: 0.65,
            drawn: false, expiresAt: now() + blockCueMaxAgeMs });
          if (blockCues.length > 8) blockCues.shift();
          continue;
        }
        if (
          event.type !== 'criticalExecutionRelease' ||
          !event.source ||
          event.zone !== game.zoneId ||
          event.deaths !== game.s.statistics.deaths
        )
          continue;
        // At most ten simultaneous actor cues; retain newest commitments.
        // In-flight source IDs follow the actor instead of locking a cast point.
        criticalCues = criticalCues.filter((c) => c.source !== event.source);
        criticalCues.push({
          source: event.source,
          life: 0.7,
          drawn: false,
          expiresAt: now() + criticalCueMaxAgeMs,
        });
        if (criticalCues.length > 10) criticalCues.shift();
      }
    }
    // One bounded first-paint opportunity for an essential hero cue that would
    // otherwise die between scheduled draws. This NEVER requests a new draw,
    // changes the 40-effect budget, or prolongs an already-painted cue.
    // Deliberately silent cast stages (projectiles/other effects own the art)
    // are excluded rather than holding invisible work in the transient queue.
    function firstPaintEssential(f) {
      if (f.type !== 'heroSkill') return false;
      if (f.stage === 'cast')
        return (
          f.charged ||
          (f.class === 'paladin' && [1, 2, 6].includes(f.slot)) ||
          (['mage', 'ranger'].includes(f.class) && [3, 4].includes(f.slot))
        );
      return ['area', 'impact', 'chain', 'cancel', 'displace', 'skill1-cross'].includes(f.stage);
    }
    const firstPaintGraceSeconds = 0.12;
    const firstPaintMinimumLife = 0.075;
    function updateVisualFx(dt) {
      for (const f of visualFx) {
        if (f._firstPaintOvertime !== undefined) {
          // The drawn cue receives no post-paint extension. Time spent waiting
          // for a permitted draw is bounded by simulated time, even at 20 FPS.
          f._firstPaintOvertime += dt;
          f.life =
            !f._firstPaintPresented && f._firstPaintOvertime < firstPaintGraceSeconds
              ? Math.min(f.max, firstPaintMinimumLife)
              : 0;
        } else if (
          dt > 0 &&
          f.life - dt <= 0 &&
          !f._firstPaintPresented &&
          firstPaintEssential(f) &&
          dt - f.life < firstPaintGraceSeconds
        ) {
          f._firstPaintOvertime = Math.max(0, dt - f.life);
          f.life = Math.min(f.max, firstPaintMinimumLife);
        } else f.life -= dt;
        if (effectRecorder && f.life <= 0) effectRecorder.expiry(f);
      }
      visualFx = visualFx.filter((f) => f.life > 0);
      if (bowRelease?.life <= 0) bowRelease = null;
      // A cue remains pending until it has actually been painted once.
      // This does not force rendering or add a recurring simulation timer.
      for (const cue of criticalCues) if (cue.drawn) cue.life -= Math.max(0, dt);
      const timestamp = now();
      criticalCues = criticalCues.filter((c) => c.life > 0 && timestamp < c.expiresAt);
      for (const cue of blockCues) if (cue.drawn) cue.life -= Math.max(0, dt);
      blockCues = blockCues.filter((c) => c.life > 0 && timestamp < c.expiresAt);
    }
    function drawBlockCues() {
      if (!blockCues.length) return;
      blockCues = blockCues.filter((c) => c.life > 0 && now() < c.expiresAt);
      const enemies = game.zone().enemies, party = game.s.party;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      for (const cue of blockCues) {
        const actor = cue.target === 'hero' ? game.hero :
          party.find((u) => u.id === cue.target) ||
          enemies.find((u) => u.id === cue.target);
        if (!actor || actor.hp <= 0 || actor.active === false) {
          cue.life = 0;
          continue;
        }
        const pos = screen(actor);
        if (pos.x < -35 || pos.x > canvas.width + 35 ||
            pos.y < -80 || pos.y > canvas.height + 80) continue;
        const rise = reducedMotion() ? 0 : (0.65 - cue.life) * 9,
          label = getBlockLabel(),
          y = Math.max(22, Math.min(canvas.height - 24,
            pos.y - spriteHeight(actor) - 18 - rise));
        ctx.globalAlpha = Math.min(1, cue.life / 0.22);
        ctx.font = 'bold 11px system-ui';
        // Respect the longer Spanish label without enlarging the cue or queue.
        const edge = Math.min(canvas.width / 2,
          Math.max(32, Math.ceil(ctx.measureText(label).width / 2) + 3)),
          x = Math.max(edge, Math.min(canvas.width - edge, pos.x));
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#172b2a';
        ctx.fillStyle = '#e0e9eb';
        ctx.strokeText(label, x, y);
        ctx.fillText(label, x, y);
        cue.drawn = true;
      }
      ctx.restore();
      blockCues = blockCues.filter((c) => c.life > 0);
    }
    function drawCriticalCues() {
      if (!criticalCues.length) return;
      // Also expire on paint after an idle/paused simulation.
      const timestamp = now();
      criticalCues = criticalCues.filter((c) => c.life > 0 && timestamp < c.expiresAt);
      if (!criticalCues.length) return;
      const enemies = game.zone().enemies;
      const party = game.s.party;
      ctx.save();
      ctx.textAlign = 'center';
      for (const cue of criticalCues) {
        const actor =
          cue.source === 'hero'
            ? game.hero
            : party.find((u) => u.id === cue.source) || enemies.find((u) => u.id === cue.source);
        if (!actor || actor.hp <= 0 || actor.active === false) {
          cue.life = 0;
          continue;
        }
        const pos = screen(actor);
        if (pos.x < -28 || pos.x > canvas.width + 28 || pos.y < -80 || pos.y > canvas.height + 80)
          continue;
        // A critical healer can also be announcing a skill above its head.
        const announcing = visualFx.some(f => f.authored && f.source === cue.source && f.life > 0);
        const height = combatActorHeight(actor) + (announcing ? 19 : 0);
        const center = {
          x: Math.max(18, Math.min(canvas.width - 18, pos.x)),
          y: Math.max(30, Math.min(canvas.height - 30, pos.y - height - 33)),
        };
        PrototypeCombatVisuals.combatFeedback(ctx, 'critical', center, cue.life / .7,
          reducedMotion());
        cue.drawn = true;
      }
      ctx.restore();
      criticalCues = criticalCues.filter((c) => c.life > 0);
    }
    function drawPetSkillGeometry(f) {
      const from = { x: f.fromX, y: f.fromY },
        angle = Math.atan2(f.y - from.y, f.x - from.x),
        point = (distance, a = angle) => ({
          x: from.x + Math.cos(a) * distance,
          y: from.y + Math.sin(a) * distance,
        }),
        path = (points, close = true) => {
          ctx.beginPath();
          points.forEach((v, i) => {
            const p = screen(v);
            if (i) ctx.lineTo(p.x, p.y);
            else ctx.moveTo(p.x, p.y);
          });
          if (close) ctx.closePath();
          ctx.stroke();
        };
      ctx.strokeStyle = f.color || '#b9d6bd';
      ctx.lineWidth = f.slot === 2 ? 2 : 1.5;
      if (f.shape === 'circle') {
        path(
          Array.from({ length: 24 }, (_, i) => ({
            x: f.x + Math.cos((i * Math.PI) / 12) * f.radius,
            y: f.y + Math.sin((i * Math.PI) / 12) * f.radius,
          })),
        );
      } else if (f.shape === 'cone') {
        path([
          from,
          ...Array.from({ length: 17 }, (_, i) =>
            point(f.range, angle - f.halfAngle + (i * f.halfAngle) / 8),
          ),
        ]);
      } else if (f.shape === 'line') {
        const end = point(f.range),
          sx = -Math.sin(angle) * f.halfWidth,
          sy = Math.cos(angle) * f.halfWidth;
        path([
          { x: from.x + sx, y: from.y + sy },
          { x: end.x + sx, y: end.y + sy },
          { x: end.x - sx, y: end.y - sy },
          { x: from.x - sx, y: from.y - sy },
        ]);
      } else {
        path([from, { x: f.x, y: f.y }], false);
        const p = screen(f);
        ctx.beginPath();
        ctx.arc(p.x, p.y - 8, f.slot === 2 ? 7 : 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Both render paths pass raw simulation actors to combat painters.
    // Resolve the same sprite family and dimensions as the visible body.
    function combatActorHeight(actor) {
      const kind = actor === game.hero ? 'hero' : game.s.party.includes(actor) ? 'ally' : 'enemy';
      return spriteHeight(presentEntity(actor, kind));
    }
    function drawVisualFx() {
      let announced;
      for (const f of visualFx) {
        const a = Math.max(0, f.life / f.max),
          p = screen(f),
          grow = reducedMotion() ? 0.5 : 1 - a;
        if (f.type === 'enemyVfx' || f.type === 'mohs') continue;
        if (
          f.type === 'basicComboFinisher' &&
          heroArt?.basicFinisher(ctx, screen, f, { reduced: reducedMotion(), optimized: skillEffectsOptimized() })
        ) {
          effectRecorder?.painted(f);
          continue;
        }
        if (f.type === 'heroSkill') {
          let presented = f;
          if (f.stage === 'skill1-wide-beam') {
            // Charged Mage Skill 1 uses the live, wall-clipped gameplay
            // corridor even while the caster repositions. The launch receipt
            // only owns duration and styling, never independent geometry.
            const beam = game._heroSkillEffects?.find(
              (effect) =>
                effect.kind === 'wide-beam' &&
                effect.zone === game.zoneId &&
                effect.deaths === game.s.statistics.deaths,
            );
            if (!beam) continue;
            presented = {
              ...f,
              x: beam.from.x,
              y: beam.from.y,
              endX: beam.endX,
              endY: beam.endY,
              halfWidth: beam.halfWidth,
              simulatedFront: true,
            };
          }
          heroArt?.draw(ctx, screen, presented, {
            facing: f.class === 'paladin' || f.class === 'ranger'
              ? actorFacingMemory.get(game.hero)?.side || 1 : 1,
            rangerBody: f.bowRelease ? rangerBodyPosition() : null,
            reduced: reducedMotion(),
            optimized: skillEffectsOptimized(),
            width: canvas.width,
            height: canvas.height,
          });
          // A painter call is not pixel certification. This flag solely limits
          // first-paint grace; the developer recorder retains its own semantics.
          f._firstPaintPresented = true;
          effectRecorder?.painted(f);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = a;
        if (f.type === 'resetCue' || f.type === 'resetArrival') {
          // A restrained ground-level break/settle, not a teleport spell.
          // Both renderers use this same overlay; no simulation or reset clock
          // depends on whether the effect is drawn (including frame skipping).
          const arrival = f.type === 'resetArrival';
          if (arrival) PrototypeCombatVisuals.recoveryFeedback(ctx, p, true, grow, a, reducedMotion());
          // Retain the original departure trace at the former position.
          const q = arrival ? screen({ x: f.fromX, y: f.fromY }) : p;
          ctx.globalAlpha = a * 0.58;
          ctx.strokeStyle = '#aeb4a0';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.ellipse(q.x, q.y + 9, 14 + grow * 8, 5 + grow * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#ded1b4';
          ctx.lineWidth = 1;
          for (const side of [-1, 1]) {
            const drift = reducedMotion() ? 0 : grow * 7;
            ctx.beginPath();
            ctx.moveTo(q.x + side * (7 + drift), q.y - 2 - drift);
            ctx.lineTo(q.x + side * (11 + drift), q.y - 6 - drift);
            ctx.stroke();
          }
        } else if (f.type === 'charmHeritage') {
          PrototypeCombatVisuals.charmHeritage(ctx, screen, f, { reduced: reducedMotion() });
        } else if (f.type === 'petSkill') {
          const outline = f.stage !== 'release' && !f.physicalProjectile;
          if (outline && f.slot !== 2) drawPetSkillGeometry(f);
          const painted = PrototypeEnemyVfxArt?.petSkill?.(ctx, screen, f, { reduced: reducedMotion(), optimized: skillEffectsOptimized() });
          // A charged outline must not flash back to full strength on impact.
          if (outline && f.slot === 2 && !painted) drawPetSkillGeometry(f);
        } else if (f.type === 'ability') {
          PrototypeCombatVisuals.ability(ctx, screen, f);
        } else if (f.type === 'contact') {
          PrototypeCombatVisuals.contact(ctx, screen, f, reducedMotion());
        } else if (f.type === 'impact' && f.soldierSword) {
          PrototypeCombatVisuals.combatFeedback(ctx, 'sword', p, a, reducedMotion());
        } else if (f.type === 'impact') {
          const flash = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 15);
          flash.addColorStop(0, 'rgba(255,247,205,.75)');
          flash.addColorStop(1, 'rgba(255,247,205,0)');
          ctx.fillStyle = flash;
          ctx.fillRect(p.x - 16, p.y - 16, 32, 32);
          ctx.strokeStyle = '#fff0b6';
          ctx.lineWidth = 2;
          for (let j = 0; j < 6; j++) {
            const an = (j * Math.PI) / 3 + 0.25;
            ctx.beginPath();
            ctx.moveTo(p.x + Math.cos(an) * 4, p.y + Math.sin(an) * 4);
            ctx.lineTo(p.x + Math.cos(an) * (13 + grow * 5), p.y + Math.sin(an) * (13 + grow * 5));
            ctx.stroke();
          }
        } else if (f.type === 'chargeInterrupted') {
          const actor = f.target === 'hero' ? game.hero : game.s.party.find(u => u.id === f.target);
          if (actor && actor.hp > 0 && actor.active !== false)
            PrototypeCombatVisuals.chargeInterrupted?.(ctx, screen, f, actor,
              combatActorHeight(actor), reducedMotion());
        } else if (f.type === 'heal') {
          if ((f.actor === 'enemy' || f.authored) && f.resource !== 'mana') {
            const hostile = f.actor === 'enemy';
            const roster = hostile ? game.zone().enemies : game.s.party;
            const recipient = !hostile && f.target === 'hero' ? game.hero :
              roster.find(u => u.id === f.target);
            const caster = roster.find(u => u.id === f.source);
            if (recipient?.hp > 0 && caster?.hp > 0 &&
                (hostile ? game.enemyHealingActor?.(recipient) && game.enemyHealingActor?.(caster)
                  : caster.active !== false && caster.charmOrigin?.species === f.charmSpecies)) {
              // A group cast emits one event per patient. Announce it only once.
              announced ||= new Set();
              if (!announced.has(caster)) {
                announced.add(caster);
                PrototypeCombatVisuals.enemySupportHeal?.(ctx, screen, {
                  ...f, x: recipient.x, y: recipient.y, fromX: caster.x, fromY: caster.y,
                }, caster, combatActorHeight);
              }
            }
          } else if (f.resource !== 'mana') {
            PrototypeCombatVisuals.recoveryFeedback(ctx, p, false, grow, a, reducedMotion());
          } else {
            ctx.strokeStyle = '#9fcfff';
            ctx.fillStyle = '#9fcfff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + 7, 20 + grow * 13, 8 + grow * 4, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = a * 0.45;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + 7, 13 + grow * 8, 5 + grow * 2, 0, 0, Math.PI * 2);
            ctx.stroke();
            for (let j = 0; j < 5; j++) {
              const angle = j * 1.26 + grow * 2.2,
                x = p.x + Math.cos(angle) * (8 + j * 2),
                y = p.y - 8 - grow * (12 + j * 3) + Math.sin(angle) * 3;
              ctx.globalAlpha = a * 0.75;
              ctx.beginPath();
              ctx.arc(x, y, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (f.type === 'swing') {
          PrototypeCombatVisuals.meleeSweep(ctx, screen, f, { reduced: reducedMotion() });
        } else if (f.type === 'basicComboFinisher') {
          const from = screen({ x: f.fromX, y: f.fromY }),
            color = f.class === 'mage' ? '#9fd8ff' : f.class === 'ranger' ? '#e3efaa' : '#ffe39a';
          ctx.strokeStyle = color;
          ctx.fillStyle = color + '24';
          ctx.lineCap = 'round';
          if (f.class === 'ranger') {
            ctx.lineWidth = 2.6;
            for (const off of [-0.32, 0, 0.32]) {
              const an = f.angle + off,
                q = screen({
                  x: f.fromX + Math.cos(an) * f.range,
                  y: f.fromY + Math.sin(an) * f.range,
                });
              ctx.globalAlpha = a * (off === 0 ? 1 : 0.7);
              ctx.beginPath();
              ctx.moveTo(from.x, from.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(q.x, q.y);
              ctx.lineTo(q.x - Math.cos(an - 0.45) * 9, q.y - Math.sin(an - 0.45) * 9);
              ctx.moveTo(q.x, q.y);
              ctx.lineTo(q.x - Math.cos(an + 0.45) * 9, q.y - Math.sin(an + 0.45) * 9);
              ctx.stroke();
            }
          } else {
            ctx.lineWidth = f.class === 'paladin' ? 5 : 3;
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            for (let j = 0; j <= 12; j++) {
              const an = f.angle - f.halfAngle + j * ((f.halfAngle * 2) / 12),
                q = screen({
                  x: f.fromX + Math.cos(an) * f.range,
                  y: f.fromY + Math.sin(an) * f.range,
                });
              ctx.lineTo(q.x, q.y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            if (f.class === 'mage') {
              ctx.globalAlpha = a * 0.7;
              for (const mul of [0.45, 0.72, 1]) {
                ctx.beginPath();
                for (let j = 0; j <= 10; j++) {
                  const an = f.angle - f.halfAngle + j * ((f.halfAngle * 2) / 10),
                    q = screen({
                      x: f.fromX + Math.cos(an) * f.range * mul,
                      y: f.fromY + Math.sin(an) * f.range * mul,
                    });
                  j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
                }
                ctx.stroke();
              }
            } else {
              ctx.globalAlpha = a * 0.8;
              for (const side of [-1, 1]) {
                const an = f.angle + side * 0.24,
                  q = screen({
                    x: f.fromX + Math.cos(an) * f.range * 0.95,
                    y: f.fromY + Math.sin(an) * f.range * 0.95,
                  });
                ctx.beginPath();
                ctx.moveTo(from.x, from.y);
                ctx.lineTo(q.x, q.y);
                ctx.stroke();
              }
            }
          }
        } else if (f.type === 'chargedArea') {
          const color =
              f.class === 'mage' ? '#9fd8ff' : f.class === 'ranger' ? '#cfe59a' : '#f6d77a',
            from = screen({ x: f.fromX, y: f.fromY });
          ctx.strokeStyle = color;
          ctx.fillStyle = color + '28';
          ctx.lineWidth = 3;
          if (f.projectileVolley) {
            // Actual Archer shafts travel independently; show only a bow-release arc.
            ctx.globalAlpha = a * 0.55;
            ctx.beginPath();
            ctx.arc(from.x, from.y - 15, 10, -0.9, 1.1);
            ctx.stroke();
          } else if (f.shape === 'circle') {
            PrototypeCombatVisuals.circlePath(ctx, screen, f, f.radius);
            ctx.fill();
            ctx.stroke();
            ctx.globalAlpha = a * 0.7;
            for (let j = 0; j < 8; j++) {
              const an = (j * Math.PI) / 4,
                q = screen({
                  x: f.x + Math.cos(an) * f.radius * 0.78,
                  y: f.y + Math.sin(an) * f.radius * 0.78,
                });
              ctx.beginPath();
              ctx.moveTo(q.x, q.y);
              ctx.lineTo(q.x + Math.cos(an) * 8, q.y - 10 + Math.sin(an) * 3);
              ctx.stroke();
              if (f.effect === 'frost-burst') {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(q.x - 4, q.y);
                ctx.lineTo(q.x, q.y - 15 - grow * 5);
                ctx.lineTo(q.x + 4, q.y);
                ctx.closePath();
                ctx.fill();
              }
            }
          } else if (f.shape === 'cone') {
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            for (let j = 0; j <= 14; j++) {
              const an = f.angle - f.halfAngle + j * ((f.halfAngle * 2) / 14),
                q = screen({
                  x: f.fromX + Math.cos(an) * f.range,
                  y: f.fromY + Math.sin(an) * f.range,
                });
              ctx.lineTo(q.x, q.y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.globalAlpha = a * 0.65;
            for (const mul of [0.55, 0.82]) {
              ctx.beginPath();
              for (let j = 0; j <= 12; j++) {
                const an = f.angle - f.halfAngle + j * ((f.halfAngle * 2) / 12),
                  q = screen({
                    x: f.fromX + Math.cos(an) * f.range * mul,
                    y: f.fromY + Math.sin(an) * f.range * mul,
                  });
                j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
              }
              ctx.stroke();
            }
          } else if (f.shape === 'line') {
            const side = {
                x: Math.cos(f.angle + Math.PI / 2) * f.halfWidth,
                y: Math.sin(f.angle + Math.PI / 2) * f.halfWidth,
              },
              end = {
                x: f.fromX + Math.cos(f.angle) * f.range,
                y: f.fromY + Math.sin(f.angle) * f.range,
              };
            PrototypeCombatVisuals.polygon(
              ctx,
              screen,
              PrototypeCombatVisuals.capsulePoints({ x: f.fromX, y: f.fromY }, end, f.halfWidth),
            );
            ctx.fill();
            ctx.stroke();
            ctx.globalAlpha = a * 0.75;
            for (const offset of [-0.55, 0, 0.55]) {
              const laneSide = { x: side.x * offset, y: side.y * offset },
                q1 = screen({ x: f.fromX + laneSide.x, y: f.fromY + laneSide.y }),
                q2 = screen({ x: end.x + laneSide.x, y: end.y + laneSide.y });
              ctx.beginPath();
              ctx.moveTo(q1.x, q1.y);
              ctx.lineTo(q2.x, q2.y);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
        effectRecorder?.painted(f);
      }
      const guard = (q, r, cls = 'paladin') => {
        ctx.save();
        const pulse = 0.65 + (reducedMotion() ? 0 : Math.sin(now() / 160)) * 0.15;
        ctx.globalAlpha = pulse;
        ctx.strokeStyle = cls === 'mage' ? '#b3dfff' : '#f6dda0';
        ctx.fillStyle = cls === 'mage' ? '#b3dfff18' : '#f6dda018';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y + 5, r, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(q.x + side * r * 0.75, q.y - 12);
          ctx.lineTo(q.x + side * r, q.y + 3);
          ctx.lineTo(q.x + side * r * 0.65, q.y + 12);
          ctx.stroke();
        }
        ctx.restore();
      };
      const support = (q, e, r) => {
        ctx.save();
        const mana = e.type === 'mana';
        ctx.strokeStyle = mana ? '#82bfff99' : '#8bd99aaa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y + 8, r, r * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.45;
        for (let j = 0; j < 3; j++) {
          const an = (reducedMotion() ? 0 : now() / 550) + j * 2.09;
          ctx.fillStyle = mana ? '#b8ddff' : '#c1efc6';
          ctx.beginPath();
          ctx.arc(q.x + Math.cos(an) * r * 0.6, q.y - 7 + Math.sin(an) * 5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };
      const h = game.hero,
        p = screen(h);
      const ward = (unit, point, radius) => {
        if (!game.activeWard?.(unit)) return;
        ctx.save();
        const bastion = game.activeWard(unit, 'lastBastion');
        ctx.strokeStyle = bastion ? '#a6e3ff' : '#f5df9ecc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(point.x, point.y - 8, radius, radius * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      };
      if (game.activeWaterball?.())
        heroArt.waterball(ctx, p, game.activeWaterball(), game.s.time, reducedMotion(), skillEffectsOptimized());
      if (h.immune > 0) guard(p, 29, h.class);
      ward(h, p, 32);
      if (h.class === 'paladin' && (h.shieldStance || 0) > 0) {
        // Follow the live sprite's facing and reinforce its own shield.
        const side = actorFacingMemory.get(h)?.side || 1;
        heroArt?.kiteShield?.(ctx, p.x - side * 15, p.y - 11, 1.24, -side * 0.08);
      }
      if (
        h.silenceField &&
        h.silenceField.zone === game.zoneId &&
        h.silenceField.until > game.s.time
      ) {
        const q = screen(h.silenceField);
        ctx.save();
        ctx.strokeStyle = '#bd9befaa';
        ctx.fillStyle = '#9d72d013';
        ctx.lineWidth = 2;
        PrototypeCombatVisuals.circlePath(ctx, screen, h.silenceField, h.silenceField.radius);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (h.haste > 0) {
        ctx.save();
        ctx.strokeStyle = '#d9f2ff99';
        ctx.lineWidth = 1.5;
        for (let j = -1; j <= 1; j++) {
          ctx.beginPath();
          ctx.moveTo(p.x - 24, p.y + j * 7);
          ctx.lineTo(p.x - 38, p.y + j * 7 + 3);
          ctx.stroke();
        }
        ctx.restore();
      }
      for (const effect of h.supportEffects || []) {
        if (effect.type === 'mana' && !Campaign.rules.resourceMode.manaEnabled) continue;
        support(p, effect, 25);
      }
      for (const u of game.activeLivingParty()) {
        const q = screen(u);
        if (u.immune > 0) guard(q, 24);
        ward(u, q, 27);
        if (u.rangerRallyZone === game.zoneId && (u.rangerRallyUntil || 0) > game.s.time) {
          ctx.save();
          ctx.strokeStyle = '#b9e7a8bb';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(q.x, q.y + 7, 26, 10, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        for (const effect of u.supportEffects || []) support(q, effect, 22);
      }
    }

    function drawNavigationRoute() {
      const route = getGuideRoute();
      if (!route?.length) return;
      ctx.save();
      ctx.strokeStyle = '#98e2c9';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.75;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      const start = screen(game.hero);
      ctx.moveTo(start.x, start.y);
      for (const point of route.slice(0, 80)) {
        const next = screen(point);
        ctx.lineTo(next.x, next.y);
      }
      ctx.stroke();
      const end = screen(route.at(-1));
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(end.x, end.y, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // A few ink-like brackets, not ground circles. Charge hints appear only
    // while the player is holding an aimed skill; simulation owns the ranges.
    function targetGuidance() {
      const cast = chargePresentation(),
        aimed =
          cast &&
          ([1, 2, 6, 7].includes(cast.slot) ||
            (cast.slot === 4 && game.hero.class !== 'ranger') ||
            (cast.slot === 8 && game.hero.class !== 'paladin')),
        selected = game.selectedHeroTarget();
      if (cast?.slot === 3) {
        const p = screen(game.hero);
        ctx.save();
        ctx.strokeStyle = cast.state === 'no-heal' ? '#bcaba0' : cast.color;
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        if (game.hero.class === 'ranger') {
          ctx.moveTo(p.x - 5, p.y - 34);
          ctx.lineTo(p.x + 5, p.y - 34);
          ctx.moveTo(p.x, p.y - 39);
          ctx.lineTo(p.x, p.y - 29);
        } else {
          ctx.arc(p.x, p.y - 23, 12, 0, Math.PI * 2);
          ctx.moveTo(p.x - 7, p.y - 23);
          ctx.lineTo(p.x + 7, p.y - 23);
        }
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (!selected && !aimed) return;
      const target = aimed
        ? game.zone().enemies.find((e) => e.id === cast.targetId && e.hp > 0 && !e.neutral)
        : selected;
      if (!target) return;
      const p = screen(target),
        range = aimed ? game.heroSkillRange(cast.slot, true) : 0,
        distance = Math.hypot(target.x - game.hero.x, target.y - game.hero.y),
        clear = game.line(game.hero, target),
        inRange = !aimed || distance <= range,
        color = aimed ? (!clear ? '#dc867e' : inRange ? '#f4d894' : '#e2b67b') : '#f4d894',
        valid = !aimed || (inRange && clear);
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (aimed) {
        const h = screen(game.hero);
        ctx.strokeStyle = color;
        ctx.globalAlpha = valid ? 0.38 : 0.26;
        ctx.lineWidth = 1.3;
        ctx.setLineDash?.([3, 6]);
        ctx.beginPath();
        ctx.moveTo(h.x, h.y - 13);
        ctx.lineTo(p.x, p.y - 16);
        ctx.stroke();
        ctx.setLineDash?.([]);
        // Short corner ticks suggest other reachable targets without a reticle
        // or an overdrawn field of radius circles.
        for (const e of game
          .zone()
          .enemies.filter(
            (e) =>
              e.id !== target.id &&
              e.hp > 0 &&
              !e.neutral &&
              !e.returning &&
              Math.hypot(e.x - game.hero.x, e.y - game.hero.y) <= range &&
              game.line(game.hero, e),
          )
          .sort(
            (a, b) =>
              Math.hypot(a.x - game.hero.x, a.y - game.hero.y) -
              Math.hypot(b.x - game.hero.x, b.y - game.hero.y),
          )
          .slice(0, 3)) {
          const q = screen(e);
          if (q.x < 12 || q.x > canvas.width - 12 || q.y < 12 || q.y > canvas.height - 12) continue;
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          ctx.moveTo(q.x - 17, q.y - 13);
          ctx.lineTo(q.x - 12, q.y - 16);
          ctx.moveTo(q.x + 17, q.y - 13);
          ctx.lineTo(q.x + 12, q.y - 16);
          ctx.stroke();
        }
      }
      const halfWidth = target.type === 'boss' ? 34 : target.captain ? 28 : 22,
        top = p.y - (target.type === 'boss' ? 43 : 32),
        bottom = p.y - 3,
        corner = 7;
      ctx.globalAlpha = 0.88;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = '#07140e';
      ctx.shadowBlur = 3;
      ctx.beginPath();
      for (const side of [-1, 1]) {
        const px = p.x + side * halfWidth;
        ctx.moveTo(px, top + corner);
        ctx.lineTo(px, top);
        ctx.lineTo(px - side * corner, top);
        ctx.moveTo(px, bottom - corner);
        ctx.lineTo(px, bottom);
        ctx.lineTo(px - side * corner, bottom);
      }
      ctx.stroke();
      if (selected?.id === target.id && game.manualHeroTargetLocked) {
        ctx.globalAlpha = 0.85;
        ctx.shadowBlur = 2;
        ctx.font = 'bold 9px system-ui';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f4d894';
        ctx.fillText('LOCK', p.x, top - 7);
      }
      if (aimed) {
        const label = !clear
          ? 'BLOCKED'
          : !inRange
            ? 'MOVE CLOSER'
            : cast.state === 'need-mp'
              ? 'NEED MP'
              : cast.state === 'waiting'
                ? 'WAIT'
                : cast.ready
                  ? 'RELEASE'
                  : 'CHARGING';
        ctx.globalAlpha = 0.95;
        ctx.font = 'bold 9px system-ui';
        ctx.textAlign = 'center';
        ctx.fillStyle = color;
        ctx.fillText(label, p.x, bottom + 18);
      }
      ctx.restore();
    }

    // Shared Canvas/Pixi art preparation: preserve authored sizes, transport
    // appearance and safe feature scaling without modifying campaign entities.
    function presentEntity(e, renderKind) {
      const vessel =
        renderKind === 'npc' && e.harbor && e.kind === 'transport'
          ? Campaign.rules?.harbors?.[game.zoneId]?.vessel
          : null;
      const presentation = vessel ? { ...e, ...vessel } : e;
      const visual = {
        ...presentation,
        renderKind,
        ...(renderKind === 'hero' && game.s.throneClaimed ? { crowned: true } : {}),
        ...(Campaign.rules?.ambientLife?.[e.structure || e.id]
          ? { ambientTime: (PrototypeSprites?.timeMs?.() ?? now()) / 1000 }
          : {}),
      };
      if (e.id === 'cage-abyss') {
        if (game.zone().abyssStage === 'final') visual.kind = 'smith';
        else Object.assign(visual, { presentation:'workstation', workKind:'smith' });
      }
      if (renderKind === 'npc' && e.passage) visual.name = passageLabel(e);
      if (renderKind === 'npc' && (e.id === 'cage-mire' || e.id === 'service-mire'))
        visual.name = specialistLabel(e.name);
      if (renderKind === 'prop' && game.zoneId === 'abyss' && e.structure === 'banner')
        visual.structure = 'crown-banner';
      if (renderKind === 'prop') PrototypeVisuals.furnishProp?.(visual, game.zoneId);
      if (game.zoneId === 'archive' && renderKind === 'prop') PrototypeVisuals.archiveArt.place(visual);
      const registered = PrototypeSprites?.definitionFor?.(
        visual,
        game.regionIndex(),
        !!game.s.rescued[e.family],
      );
      if ((PrototypeVisuals.featureScale?.(visual) || 1) > 1)
        visual.visualScale = PrototypeVisuals.assetSafeScale(visual, registered?.entry);
      return { ...visual, spriteIdentity: e };
    }
    // Pixi paints sprites while Canvas retains readable in-world names and
    // interaction symbols. Use the same asset-safe height and zoom contract.
    function drawCarriedBook(ctx, e, p) {
      if (e.renderKind === 'enemy' && e.family === 'ridge' && e.ledgerOpen) {
        // The Ledger of Losses remains visibly carried throughout the fight.
        ctx.save();
        ctx.fillStyle = '#49312c';
        ctx.strokeStyle = '#dcba80';
        ctx.lineWidth = 2;
        ctx.fillRect(p.x + 16, p.y - 53, 23, 28);
        ctx.strokeRect(p.x + 16, p.y - 53, 23, 28);
        ctx.strokeStyle = '#be9674';
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.moveTo(p.x + 21, p.y - 46 + 7 * k);
          ctx.lineTo(p.x + 34, p.y - 46 + 7 * k);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    function drawKeeperCage(ctx, e, p) {
      if (e.renderKind === 'npc' && e.kind === 'keeper') {
        PrototypeVisuals.archiveArt.cage(ctx,p);
      }
    }
    function drawPursuitCue(ctx, e, p) {
      if (e.renderKind === 'enemy' && e.pursuitBurst > 0) {
        ctx.strokeStyle = '#e9d3a8b0';
        ctx.lineWidth = 2;
        for (const dy of [-1, 6, 13]) {
          ctx.beginPath();
          ctx.moveTo(p.x - 32, p.y + dy);
          ctx.lineTo(p.x - 22, p.y + dy - 3);
          ctx.stroke();
        }
      }
    }
    function drawBundleCue(ctx, e, p) {
      if (
        e.renderKind === 'npc' &&
        e.kind === 'bundle' &&
        (game.supplyRoom() || e.treasuryRecovery) &&
        !game.bundleCollected(e)
      ) {
        ctx.save();
        ctx.strokeStyle = '#e7d59aa8';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 2, 18, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 43);
        ctx.lineTo(p.x + 4, p.y - 38);
        ctx.lineTo(p.x, p.y - 33);
        ctx.lineTo(p.x - 4, p.y - 38);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }
    function collectVisibleEntities() {
      const z = game.zone();
      const entities = [];
      function add(list, renderKind) {
        for (const e of list) {
          if (game.zoneId === 'abyss' && game.abyssSceneryOnly(e)) continue;
          stats.entitiesConsidered++;
          if(renderKind==='prop' && game.zoneId==='frontier' && PrototypeVisuals.frontierGroundDetail(e))continue;
          if (renderKind === 'enemy' && e.hp <= 0) continue;
          // Keep culling cheap; resolve and scale sprite artwork only for
          // visible entities, just as the original Canvas renderer did.
          const vessel =
              renderKind === 'npc' && e.harbor && e.kind === 'transport'
                ? Campaign.rules?.harbors?.[game.zoneId]?.vessel
                : null,
            archiveVisual = renderKind === 'prop' && game.zoneId === 'archive' ? presentEntity(e, renderKind) : null,
            p = screen(archiveVisual || (vessel ? { ...e, ...vessel } : e)),
            margin = e.harbor ? Math.max(180, 240 * zoom()) : 180;
          if (
            p.x < -margin ||
            p.x > canvas.width + margin ||
            p.y < -margin ||
            p.y > canvas.height + margin
          )
            continue;
          // Keep the normal draw eligibility for actors, blockers, resources,
          // buildings and all other interactive or identity-bearing objects.
          if (
            optimized &&
            renderKind === 'prop' &&
            optimizationClutter(e) &&
            (p.x < -20 || p.x > canvas.width + 20 || p.y < -40 || p.y > canvas.height + 30)
          )
            continue;
          entities.push(archiveVisual || presentEntity(e, renderKind));
        }
      }
      add(z.props, 'prop');
      if (game.zoneId === 'mine') add(PrototypeVisuals?.riderScenery || [], 'prop');
      if (game.zoneId === 'archive') add(PrototypeVisuals.archiveArt.extras, 'prop');
      if (game.zoneId === 'highlands') add(PrototypeVisuals.caravanScenery || [], 'prop');
      // Authored civic terrain has one fixed, depth-sorted body; no saved duplicate prop.
      if (
        game.s.mode !== 'arena' &&
        !game.isDungeon() &&
        !game.supplyRoom?.(game.zoneId) &&
        !game.sideDungeon?.(game.zoneId)
      )
        add(
          (Campaign.rules.terrain[game.regionIndex()] || [])
            .filter((p) => ['fountain', 'grain-silo', 'orrery'].includes(p.kind))
            .map((p) => ({
              id:
                p.kind === 'orrery'
                  ? 'crown-orrery'
                  : p.kind === 'grain-silo'
                    ? 'frontier-grain-silo'
                    : 'frontier-civic-fountain',
              x: p.x,
              y: p.y,
              r: p.r,
              structure:
                p.kind === 'orrery'
                  ? 'crown-orrery'
                  : p.kind === 'grain-silo'
                    ? 'frontier-grain-silo'
                    : 'frontier-civic-fountain',
              decorative: true,
            })),
          'prop',
        );
      add(game.visibleNPCs(), 'npc');
      add(game.visibleResourceNodes(), 'node');
      if (game.s.mode !== 'arena') add(z.buildings, 'building');
      add(z.enemies, 'enemy');
      add(game.activeLivingParty(), 'ally');
      if (!game.heroRescue) add([game.hero], 'hero');
      if (z.escort) add([{ ...z.escort, icon: '🧑‍🌾', name: 'Supply escort' }], 'ally');
      entities.sort((a, b) => a.x + a.y + (a.province?70:a.tower?48:0) - b.x - b.y - (b.province?70:b.tower?48:0));
      stats.entitiesDrawn = entities.length;
      return entities;
    }
    function drawAllyName(ctx, e, slot) {
      const label = companionWorldLabel(e);
      ctx.font = charmedCompanion(e) ? 'bold 10px system-ui' : '10px system-ui';
      ctx.fillStyle = charmedCompanion(e) ? '#99efcf' : '#dcebcf';
      ctx.shadowColor = '#091510';
      ctx.shadowBlur = 3;
      if (slot && namedCompanion(e)) drawNamedCompanionLabel(label, slot);
      else if (slot) ctx.fillText(label, slot.x, slot.y, slot.width);
      ctx.shadowBlur = 0;
    }
    function drawTrueBadge(ctx, e, p) {
      ctx.save();
      ctx.font = 'bold 9px system-ui';
      ctx.textAlign = 'center';
      const w = ctx.measureText('TRUE').width + 12, y = p.y - spriteHeight(e) - 25;
      ctx.fillStyle = '#3a2d12dd';
      ctx.fillRect(p.x - w / 2, y - 11, w, 15);
      ctx.strokeStyle = '#ffe08a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x - w / 2, y - 11, w, 15);
      ctx.fillStyle = '#fff1b4';
      ctx.fillText('TRUE', p.x, y);
      ctx.restore();
    }
    function drawPixiNameplates(townCue) {
      const zone = game.zone(),
        records = [];
      const add = (list, kind) => {
        for (const entity of list || []) {
          if (entity.interactionOnly) continue;
          const e = presentEntity(entity, kind);
          if (e.presentation === 'scout-tracks') continue;
          if (kind === 'npc' && millhavenCue(e, townCue)) townCue.point = screen(e);
          if (!worldLabelVisible(e)) continue;
          const p = screen(e);
          if (p.x < -40 || p.x > canvas.width + 40 || p.y < -100 || p.y > canvas.height + 100)
            continue;
          const name =
            kind === 'prop'
              ? sceneryPlaceName(e)
              : kind === 'npc'
                ? e.kind === 'mini'
                ? e.name +
                  (game.peace
                    ? ' · Peaceful'
                    : game.miniCleared(e.mini)
                      ? ' · Cleared'
                      : ' · Guardians')
                : e.presentation === 'mobile-captive'
                  ? 'Mira · captive'
                  : e.presentation === 'mobile-forge'
                    ? e.veraRepairUntil > game.s.time
                      ? 'Vera · repairing defenses'
                      : 'Vera · captive field engineer'
                    : e.name || ''
              : kind === 'ally'
                ? companionWorldLabel(e)
                : kind === 'building'
                  ? e.name || 'Barracks'
                  : kind === 'node'
                    ? 'Dark Lord Tribute'
                    : e.name || '';
          records.push({ e, kind, p, name });
        }
      };
      // Add the single authored homestead label through the existing
      // Canvas/Pixi nameplate pass, without turning the building into an NPC.
      if (game.zoneId === 'vale') {
        const home = zone.props.find((p) => p.id === 'greenwood-thorn-homestead-lodge');
        if (home) add([home], 'prop');
      }
      add(game.visibleNPCs(), 'npc');
      add(game.visibleResourceNodes(), 'node');
      add(zone.buildings, 'building');
      add(game.activeLivingParty(), 'ally');
      const priority = (r) =>
        r.kind === 'npc'
          ? 0
          : r.kind === 'prop'
            ? 0.5
            : r.kind === 'ally' && namedCompanion(r.e) ? 1.5
            : r.kind === 'ally' ? 2 : r.kind === 'building' ? 4 : 5;
      const claimed = [];
      ctx.save();
      ctx.textAlign = 'center';
      for (const { e, kind, p, name } of records.sort((a, b) => priority(a) - priority(b))) {
        const width = worldLabelWidth(name, e);
        const baseY = kind === 'node' ? p.y - 25 : p.y - labelHeight(e) - 5;
        let slot = null;
        if (name && charmedCompanion(e)) {
          // The nickname follows its creature exactly. Never search alternate
          // offsets as nearby fighters move, since that makes labels jump.
          const x = Math.max(width / 2 + 6, Math.min(canvas.width - width / 2 - 6, p.x));
          if (baseY >= 18 && baseY <= canvas.height - 8) {
            slot = { x, y: baseY, width };
            claimed.push({
              l: x - width / 2 - 3,
              r: x + width / 2 + 3,
              t: baseY - 17,
              b: baseY + 3,
            });
          }
        } else if (name)
          for (const dy of [0, -20, -40, -60, -80, 20, 40, 60, -100]) {
            for (const dx of [0, -42, 42, -84, 84]) {
              const x = Math.max(width / 2 + 6, Math.min(canvas.width - width / 2 - 6, p.x + dx)),
                y = baseY + dy,
                box = { l: x - width / 2 - 3, r: x + width / 2 + 3, t: y - 17, b: y + 3 };
              if (
                y < 18 ||
                y > canvas.height - 8 ||
                claimed.some((q) => box.l < q.r && box.r > q.l && box.t < q.b && box.b > q.t)
              )
                continue;
              slot = { x, y, width };
              claimed.push(box);
              break;
            }
            if (slot) break;
          }
        if (slot) {
          ctx.shadowColor = '#07140e';
          ctx.shadowBlur = 4;
          if (kind === 'npc' || kind === 'prop') {
            ctx.font = 'bold 11px system-ui';
            ctx.fillStyle = '#ffe4a2';
            ctx.fillText(name, slot.x, slot.y, slot.width);
          } else if (kind === 'building') {
            ctx.font = 'bold 10px system-ui';
            ctx.fillStyle = '#e8ddb8';
            ctx.fillText(name, slot.x, slot.y, slot.width);
          } else if (kind === 'node') {
            ctx.font = '10px system-ui';
            ctx.fillStyle = '#f5e7b8';
            ctx.fillText(name, slot.x, slot.y, slot.width);
          } else if (kind === 'ally') {
            if (namedCompanion(e)) drawNamedCompanionLabel(name, slot);
            else {
              ctx.font = charmedCompanion(e) ? 'bold 10px system-ui' : '10px system-ui';
              ctx.fillStyle = charmedCompanion(e) ? '#99efcf' : '#dcebcf';
              ctx.fillText(name, slot.x, slot.y, slot.width);
            }
          }
          ctx.shadowBlur = 0;
        }
      }
      ctx.restore();
    }
    function millhavenCue(entity, townCue) {
      // Guidance has its own reach. Neither NPC labels nor hostile health
      // plates decide when a player can spot the next objective.
      if (!townCue || Math.hypot(entity.x - game.hero.x, entity.y - game.hero.y) > 286)
        return false;
      const board = entity.kind === 'quests' && entity.id === 'board';
      const supplies = entity.kind === 'supplier';
      const refuge = entity.kind === 'rest' && entity.id === 'rest';
      const captain = entity.kind === 'recruiter';
      if ((!board && !supplies && !refuge && !captain) || game.s.discovered['npe:v1:skip']) return false;
      if (townCue.visit === undefined) townCue.visit = game.tutorialTownVisit();
      if (townCue.visit === 'board') return board;
      if (townCue.visit === 'supplies') return supplies;
      if (townCue.visit === 'refuge') return refuge;
      if (captain) {
        const stage = game.tutorialStage(townCue.visit);
        return stage === 'captain' || stage === 'return-captain' || stage === 'brief-barracks';
      }
      if (board) {
        const chapter = game.s.quests['quest-tutorial-board'];
        return !!game.s.quests['quest-barracks']?.paid &&
          !!chapter && !chapter.paid &&
          !chapter.boardOpened;
      }
      return false;
    }
    function drawQuestCue(p) {
      if (!p || p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) return;
      // On a short viewport put the marker beside the NPC if its normal
      // position above the roof would be behind the tutorial banner.
      const beside = p.y - 80 < 74;
      const x = beside ? p.x + (p.x < canvas.width / 2 ? 31 : -31) : p.x;
      const y = beside ? Math.max(74, p.y - 26) : p.y - 80;
      ctx.save();
      ctx.fillStyle = '#f9ce72';
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff1b4';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#19291e';
      ctx.font = 'bold 23px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('!', x, y + 8);
      ctx.restore();
    }
    function drawArenaBoundary() {
      if (game.s.mode !== 'arena') return;
      // The arena has a black low-spec floor; its playable perimeter must
      // remain visible in either Canvas or the transparent Pixi cue layer.
      // These four edges exactly match Navigation.blocked's 40px inset.
      const far = game.zoneSize() - 40,
        corners = [
          { x: 40, y: 40 },
          { x: far, y: 40 },
          { x: far, y: far },
          { x: 40, y: far },
        ].map(screen);
      ctx.save();
      ctx.strokeStyle = '#9dc9df';
      ctx.lineWidth = 3;
      ctx.setLineDash?.([13, 9]);
      ctx.beginPath();
      for (const [i, corner] of corners.entries()) {
        if (i === 0) ctx.moveTo(corner.x, corner.y);
        else ctx.lineTo(corner.x, corner.y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash?.([]);
      for (const corner of corners) {
        ctx.fillStyle = '#d3eaf3';
        ctx.beginPath();
        ctx.arc(corner.x, corner.y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    // Shared, paint-only pause cue; renderer mode never owns pause state.
    function drawPausePresentation() {
      if (!isPaused()) return;
      ctx.save();
      ctx.fillStyle = '#0006';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = 'bold 25px system-ui';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', canvas.width * 0.65, canvas.height * 0.45);
      ctx.restore();
    }
    function render() {
      // Shared only within this draw. Resolve lazily at the first eligible site.
      const townCue = game.zoneId === 'vale' ? {} : null;
      // Bounded by this one permitted draw. Never cache mutable attack shapes
      // between simulation steps or change warning/damage geometry.
      const warningFrameShapes = new Map();
      if (renderLayer === 'overlay') {
        // Do not time ordinary frames or create an opt-in sample unless requested.
        overlaySubpassLast = null;
        const overlayStages = overlaySubpassEnabled ? {} : null;
        let overlayMarkAt = overlayStages ? now() : 0;
        const overlayMark = overlayStages
          ? (name) => {
              const next = now();
              overlayStages[name] = Math.max(0, next - overlayMarkAt);
              overlayMarkAt = next;
            }
          : null;
        // On the experimental PixiJS path, keep essential native combat cues
        // above the independent GPU world instead of hiding player warnings.
        // The full normal Canvas path below is unchanged.
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawArenaBoundary();
        const z = game.zone();
        PrototypeCombatVisuals.ground(ctx, screen, game, 'fill', now() / 1000, warningFrameShapes);
        PrototypeCombatVisuals.ground(
          ctx,
          screen,
          game,
          'underlay-cue',
          game.s.time,
          warningFrameShapes,
        );
        PrototypeEnemyVfxArt?.ground(ctx, screen, game, visualFx, effectRecorder);
        if (overlayMark) overlayMark('groundAndClear');
        // The Pixi cue layer receives raw Campaign actors, unlike Canvas's
        // presented entities. Pass the actor kind explicitly so hostile bars
        // and the position-derived fortress shield use the shared drawing path.
        // The overlay only needs engaged hostiles for HP drawing. Filter
        // before screen projection, not inside the paint loop.
        const enemies = z.enemies.filter((u) => enemyHudVisible(u));
        const allies = game.activeLivingParty();
        const actors = [...enemies, ...allies];
        if (!game.heroRescue) actors.push(game.hero);
        for (let index = 0; index < actors.length; index++) {
          const e = actors[index];
          if (e !== game.hero && e.hp <= 0) continue;
          if (e !== game.hero && e.neutral) continue;
          const renderKind =
            index < enemies.length
              ? 'enemy'
              : index < enemies.length + allies.length
                ? 'ally'
                : 'hero';
          const p = screen(e);
          if (p.x > -120 && p.x < canvas.width + 120 && p.y > -120 && p.y < canvas.height + 120)
            healthPlate(e, p, renderKind);
        }
        if (overlayMark) overlayMark('healthPlates');
        drawPixiNameplates(townCue);
        if (overlayMark) overlayMark('nameplates');
        // Reuse the bounded alpha-mask painter: no GPU readback or new texture.
        const overlayVisible = collectVisibleEntities();
        if (overlayMark) overlayMark('occlusionCandidates');
        if (game.hero.order?.tapNPC != null || !game.manaCombatActive()) drawOcclusionOutlines(overlayVisible, overlayStages);
        drawAbyssCrossing();
        if (overlayMark) overlayMark('occlusionMasks');
        if (overlayStages) {
          // Per-draw denominators: an expensive zero-mask draw falsifies the
          // hypothesis that outline compositing alone explains its cost.
          // These existing counters reset at draw entry; no extra scan.
          overlayStages.occlusionMasksDrawn = stats.outlineMasks;
          overlayStages.occlusionMaskPixels = stats.outlineMaskPixels;
          overlayStages.occlusionVisibleEntities = overlayVisible.length;
        }
        PrototypeEnemyVfxArt?.actors(ctx, screen, game, visualFx, effectRecorder, phaseAnchor);
        for (const projectile of game.s.projectiles) drawProjectile(projectile);
        drawVisualFx();
        heroArt?.musicFields(ctx, screen, game, { reduced: reducedMotion(), optimized: skillEffectsOptimized() });
        if (!game.heroRescue) drawHeroStatuses();
        heroArt?.charge(ctx, screen, game.hero, chargePresentation(), reducedMotion(), !!game.activeWaterball?.());
        heroArt?.queued(ctx, screen, game.hero, queuedChargePresentation());
        PrototypeCombatVisuals.enemySupportStatus?.(ctx, screen, game, reducedMotion(), combatActorHeight);
        PrototypeCombatVisuals.actorCues?.(ctx, screen, game, spriteHeight);
        drawCriticalCues();
      drawBlockCues();
        targetGuidance();
        drawNavigationRoute();
        drawQuestCue(townCue?.point);
        drawPausePresentation();
        if (overlayMark) {
          overlayMark('remainingCombatCues');
          overlaySubpassLast = overlayStages;
        }
        finishPhase('effects');
        return;
      }
      ctx.fillStyle = game.s.mode === 'arena' ? '#000000' : '#0c1913';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const z = game.zone(),
        room = !!game.supplyRoom(),
        dungeon = game.isDungeon(),
        size = game.zoneSize(),
        i = game.regionIndex(),
        authoredFloor =
          Campaign.dungeonIds.includes(game.zoneId) ||
          !!Campaign.rules?.treasuryArchitecture?.[game.zoneId];
      if (game.s.mode !== 'arena') {
        if (game.zoneId === 'abyss' && typeof document !== 'undefined' && canyonBackdrop()) {
          finishPhase('floor');
        } else {
          ctx.save();
          if (authoredFloor) {
            PrototypeVisuals.dungeonFloorPath(ctx, screen, game.zoneId, size);
            ctx.clip();
          } else if (!dungeon && !room && ['highlands', 'frontier', 'crown'].includes(game.zoneId)) {
            // Edge tiles straddle their anchors. Clip them to the same map boundary
            // as the channel, so a final half-tile cannot cap its open mouth.
            ctx.beginPath();
            for (const [j, q] of [
              { x: 0, y: 0 },
              { x: size, y: 0 },
              { x: size, y: size },
              { x: 0, y: size },
            ].entries()) {
              const p = screen(q);
              if (j) ctx.lineTo(p.x, p.y);
              else ctx.moveTo(p.x, p.y);
            }
            ctx.closePath();
            ctx.clip();
          }
          const bounds = tileBounds(size);
          const paintFloor = (target, o, width, height) => {
            const b = tileBounds(size, width, height, o);
            for (let x = b.x1; x <= b.x2; x += 80)
              for (let y = b.y1; y <= b.y2; y += 80) {
                const p = iso(x, y);
                p.x += o.x;
                p.y += o.y;
                if (p.x < -160 || p.x > width + 160 || p.y < -100 || p.y > height + 100) continue;
                PrototypeVisuals.floor(
                  target,
                  p,
                  x,
                  y,
                  i,
                  false,
                  '',
                  false,
                  optimized ? null : PrototypeMaterials,
                );
                stats.floorTilesPainted++;
              }
          };
          let reused = false;
          const interior = PrototypeVisuals.hasInteriorFloor?.(game.zoneId);
          if (interior) {
            // Keep the authored clip on the destination. The cached surface and
            // direct fallback share world coordinates and exclude actors and walls.
            const paint = (target, anchor) => {
              PrototypeVisuals.drawInteriorFloor(target, anchor, game.zoneId, size);
              stats.floorTilesPainted++;
            };
            const cached = cacheGround && groundCache?.draw(ctx, {
              width: canvas.width,
              height: canvas.height,
              origin,
              scene: z,
              revision: 'furnished-' + game.zoneId,
              paint,
            });
            if (!cached) paint(ctx, origin);
          } else if (cacheGround && !dungeon && !room && groundCache) {
            const key = 'terrain:ground:' + ['vale', 'march', 'highlands', 'frontier', 'crown'][i];
            reused = groundCache.draw(ctx, {
              width: canvas.width,
              height: canvas.height,
              origin,
              scene: z,
              revision: i === 4 && root.PrototypeDarkCrownLandscape
                ? 'crown-landscape-' + root.PrototypeDarkCrownLandscape.PAINT_REVISION
                : optimized
                  ? 'optimization-procedural-v1'
                  : PrototypeMaterials?.surfaceRevision?.(key) || 'procedural',
              paint: paintFloor,
            });
          } else groundCache?.clear();
          if (!interior) for (let x = bounds.x1; x <= bounds.x2; x += 80)
            for (let y = bounds.y1; y <= bounds.y2; y += 80) {
              stats.tileCandidates++;
              const p = screen({ x, y });
              if (p.x < -160 || p.x > canvas.width + 160 || p.y < -100 || p.y > canvas.height + 100)
                continue;
              const blocked =
                dungeon &&
                !authoredFloor &&
                game.blocked(x + 40, y + 40, game.zoneId, 0) &&
                !z.props.some((q) => Math.hypot(x + 40 - q.x, y + 40 - q.y) < q.r);
              stats.tilesDrawn++;
              if (reused) continue;
              stats.floorTilesPainted++;
              PrototypeVisuals.floor(
                ctx,
                p,
                x,
                y,
                i,
                room,
                room ? game.zoneId : dungeon ? game.zoneId : '',
                blocked,
                optimized ? null : PrototypeMaterials,
              );
            }
          ctx.restore();
          finishPhase('floor');
          if (authoredFloor) PrototypeVisuals.dungeonArchitecture(ctx, screen, game.zoneId, size);
        }
        // Optional #294 viewport integration is disabled: exact art parity was
        // restored, but paired controls did not establish a reliable speed gain.
        if (!game.isDungeon())
          PrototypeVisuals.terrain(
            ctx,
            screen,
            i,
            size,
            optimized ? null : PrototypeMaterials,
            i === 2 ? { width: canvas.width, height: canvas.height } : null,
            z.crownInheritedDecks || [],
            staticTerrainTimeSeconds,
            omitTerrainMotion,
            z.props,
          );
        const pathsPainted = PrototypeVisuals.roads(
          ctx,
          z.roads || [],
          screen,
          i,
          optimized ? null : PrototypeMaterials,
          null,
          z.footpaths || [],
          z.greenwoodRoadKinds || [],
        );
        if (!pathsPainted) PrototypeVisuals.footpaths(ctx, z.footpaths || [], screen, i);
        if (!game.isDungeon())
          PrototypeVisuals.bridges(ctx, screen, i, optimized ? null : PrototypeMaterials);
      } else {
        // No tile iteration, terrain sprites, road rasterization or scenery compositing.
        groundCache?.clear();
        finishPhase('floor');
      }
      drawArenaBoundary();
      // Moving combat warnings cannot be frozen into the PixiJS cached terrain.
      // Their real, current state is drawn by the transparent 2D cue overlay.
      if (renderLayer !== 'background') {
        PrototypeCombatVisuals.ground(ctx, screen, game, 'fill', now() / 1000, warningFrameShapes);
        PrototypeCombatVisuals.ground(
          ctx,
          screen,
          game,
          'underlay-cue',
          game.s.time,
          warningFrameShapes,
        );
      }
      finishPhase('terrain');
      if (renderLayer === 'background') return;
      const entities = collectVisibleEntities();
      // Reserve nameplates once in screen space, with interactable NPCs first. Entity draw/depth order must not decide which nearby
      // title wins when two names would occupy the same pixels.
      const labelSlots = new Map();
      const claimedLabels = [];
      const labelText = (e) => {
        if (e.renderKind === 'prop') return sceneryPlaceName(e);
        if (e.renderKind === 'npc')
          return e.presentation === 'mobile-captive'
            ? 'Mira · captive'
            : e.presentation === 'mobile-forge'
              ? 'Vera · captive field engineer'
              : e.name || '';
        if (e.renderKind === 'building') return e.name || 'Barracks';
        if (e.renderKind === 'node') return 'Dark Lord Tribute';
        if (e.renderKind === 'ally') return companionWorldLabel(e);
        return '';
      };
      const labelPriority = (e) =>
        e.renderKind === 'npc'
          ? 0
          : sceneryPlaceName(e)
            ? 0.5
            : e.renderKind === 'ally' && namedCompanion(e) ? 1.75
            : e.renderKind === 'ally' ? 2 : e.renderKind === 'building' ? 4 : 5;
      for (const e of entities.slice().sort((a, b) => labelPriority(a) - labelPriority(b))) {
        if (
          (!['npc', 'ally', 'building', 'node'].includes(e.renderKind) &&
            !sceneryPlaceName(e)) ||
          e.presentation === 'scout-tracks' ||
          !worldLabelVisible(e)
        )
          continue;
        const name = labelText(e);
        if (!name) continue;
        const anchor = screen(e);
        // The interactable points are left of the doorways, under the flags.
        // Center the Canvas label between the jambs without moving the target.
        if (e.passage === 'abyss')
          anchor.x = offset().x + (e.id === 'abyss-ascent' ? aerieCenter : hatcheryCenter);
        if (
          anchor.x < -40 ||
          anchor.x > canvas.width + 40 ||
          anchor.y < -100 ||
          anchor.y > canvas.height + 100
        )
          continue;
        const w = worldLabelWidth(name, e);
        const h = namedCompanion(e) ? 20 : 17;
        const baseY = e.renderKind === 'node' ? anchor.y - 25 : anchor.y - (e.watchExit?98:labelHeight(e)) - 5;
        let slot = null;
        if (charmedCompanion(e)) {
          // A Charmed nickname stays above the actor, even in a crowd.
          // Other nameplates may yield to it; it never changes lanes.
          const x = Math.max(w / 2 + 6, Math.min(canvas.width - w / 2 - 6, anchor.x));
          if (baseY >= 18 && baseY <= canvas.height - 8) {
            slot = { x, y: baseY, width: w };
            claimedLabels.push({
              l: x - w / 2 - 3,
              r: x + w / 2 + 3,
              t: baseY - h,
              b: baseY + 3,
            });
          }
        } else
          for (const dy of [0, -20, -40, -60, -80, 20, 40, 60, -100]) {
            for (const dx of [0, -42, 42, -84, 84]) {
              const x = Math.max(w / 2 + 6, Math.min(canvas.width - w / 2 - 6, anchor.x + dx));
              const y = baseY + dy;
              if (y < 18 || y > canvas.height - 8) continue;
              const box = { l: x - w / 2 - 3, r: x + w / 2 + 3, t: y - h, b: y + 3 };
              if (
                claimedLabels.some((q) => box.l < q.r && box.r > q.l && box.t < q.b && box.b > q.t)
              )
                continue;
              slot = { x, y, width: w };
              claimedLabels.push(box);
              break;
            }
            if (slot) break;
          }
        if (slot) labelSlots.set(e, slot);
      }

      // Tracks are flat ground decals. Draw them before every standing object,
      // without the NPC shadow, selection ring, aura or idle motion treatment.
      for (const e of entities) if (e.presentation === 'scout-tracks') sprite(e, screen(e));
      for (const e of entities) {
        if (e.presentation === 'scout-tracks') continue;
        const p = screen(e);
        if (p.x < -180 || p.x > canvas.width + 180 || p.y < -180 || p.y > canvas.height + 180)
          continue;
        if (!e.interactionOnly) {
          drawBundleCue(ctx, e, p);
          if (e.kind !== 'critical-codex') {
            groundMarker(e, p);
            entityShadow(e, p);
            entityAura(e, p);
          }
          drawAbyssFlightCues(ctx, e, p, screen);
        }
        ctx.font = (e.renderKind === 'prop' ? 34 : 30) + 'px system-ui';
        ctx.textAlign = 'center';
        drawPursuitCue(ctx, e, p);
        if (!e.interactionOnly)
          sprite(
            e.kind === 'archive-record'
              ? {
                  ...e,
                  renderKind: 'prop',
                  structure: 'scroll-stack',
                  decorative: true,
                  sceneRole: 'dry-stacks',
                }
              : e.kind === 'keeper'
                ? { ...e, renderKind: 'enemy', type: 'boss', family: 'archive', form: 'normal' }
                : e,
            p,
          );
        drawCarriedBook(ctx, e, p);
        if (ledgerMarked(game, e)) {
          ctx.save();
          ctx.strokeStyle = '#ebc479';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 3, 23, 10, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        drawKeeperCage(ctx, e, p);
        if (['enemy', 'ally', 'hero'].includes(e.renderKind)) {
          const visibleCombat = e.renderKind !== 'enemy' || worldLabelVisible(e);
          if (visibleCombat && !e.neutral) healthPlate(e, p);
          if (e.renderKind === 'ally') drawAllyName(ctx, e, labelSlots.get(e));
        }
        if (e.renderKind === 'npc') {
          const label = !e.thornFootprint && worldLabelVisible(e),
            name =
              e.kind === 'mini'
                ? e.name +
                  (game.peace
                    ? ' · Peaceful'
                    : game.miniCleared(e.mini)
                      ? ' · Cleared'
                      : ' · Guardians')
                : e.presentation === 'mobile-forge'
                  ? e.veraRepairUntil > game.s.time
                    ? 'Vera · repairing defenses'
                    : 'Vera · captive field engineer'
                  : e.presentation === 'mobile-captive'
                    ? 'Mira · captive'
                    : e.name;
          if (label) {
            ctx.font = 'bold 11px system-ui';
            ctx.fillStyle = '#ffe4a2';
            ctx.shadowColor = '#07140e';
            ctx.shadowBlur = 4;
            const width =
              e.presentation === 'workstation' ||
              e.presentation === 'mobile-captive' ||
              e.presentation === 'mobile-forge' ||
              e.kind === 'keeper' ||
              e.kind === 'archive-record'
                ? Math.min(ctx.measureText(name).width, canvas.width - 24)
                : 0;
            const labelX = width
              ? Math.max(width / 2 + 12, Math.min(canvas.width - width / 2 - 12, p.x))
              : p.x;
            const slot = labelSlots.get(e);
            if (slot) ctx.fillText(name, slot.x, slot.y, Math.min(slot.width, width || slot.width));
            ctx.shadowBlur = 0;
          }
          if (millhavenCue(e, townCue)) townCue.point = p;
        }
        if (sceneryPlaceName(e) && worldLabelVisible(e)) {
          const slot = labelSlots.get(e);
          if (slot) {
            ctx.font = 'bold 11px system-ui';
            ctx.fillStyle = '#ffe4a2';
            ctx.shadowColor = '#07140e';
            ctx.shadowBlur = 4;
            ctx.fillText(sceneryPlaceName(e), slot.x, slot.y, slot.width);
            ctx.shadowBlur = 0;
          }
        }
        if (e.renderKind === 'building' && worldLabelVisible(e)) {
          ctx.font = 'bold 10px system-ui';
          ctx.fillStyle = '#e8ddb8';
          ctx.shadowColor = '#07140e';
          ctx.shadowBlur = 3;
          const slot = labelSlots.get(e);
          if (slot)
            ctx.fillText(
              e.name || (/^barracks/.test(e.id || '') ? 'Barracks' : 'Building'),
              slot.x,
              slot.y,
              slot.width,
            );
          ctx.shadowBlur = 0;
        }
        if (e.renderKind === 'node') {
          ctx.font = '10px system-ui';
          ctx.fillStyle = '#f5e7b8';
          const slot = labelSlots.get(e);
          if (slot) ctx.fillText('Dark Lord Tribute', slot.x, slot.y, slot.width);
        }
      }
      for (const l of game.s.loot.filter((l) => l.zone === game.zoneId))
        drawCrownLoot(ctx, screen(l));
      finishPhase('entities');
      // Regional night life is not a blanket of torches. Real homes carry
      // occupied window light, services have sheltered lanterns, and existing
      // fires/forges illuminate their own work. All sources are presentational:
      // no generated actors, blockers, saved flags or combat visibility changes.
      const nightNow = game.night(),
        daylight = !dungeon && !room ? game.daylightPhase?.() : null;
      const localSources = !((i === 0 || i === 1) && (dungeon || room)) && !(daylight ? daylight.darkness > 0 : nightNow)
        ? []
        : [
            ...(PrototypeVisuals.atmosphereScenery?.(z) || z.props).flatMap((source) => {
              const prop = PrototypeVisuals.atmosphereProp?.(source, game.zoneId) || source;
              const projected = screen(prop);
              const fixtures = PrototypeVisuals.lightingFixtures?.(prop, projected, 1, game.regionIndex()) || [];
              const pane = !dungeon && !room && PrototypeVisuals.homeWindow?.(prop, projected, 1, i);
              if (pane) fixtures.push(pane);
              if (fixtures.length) return fixtures;
              const kind = nightLightKind(String(prop.structure || ''));
              return kind ? [{ ...projected, kind, structure: prop.structure, id: prop.id }] : [];
            }),
            ...z.buildings.flatMap((b) =>
              b.progress >= 4 ? PrototypeVisuals.lightingFixtures?.(b, screen(b), 1, game.regionIndex()) || [] : [],
            ),
            ...game.visibleNPCs().flatMap((n) =>
              !n.interactionOnly
                ? PrototypeVisuals.lightingFixtures?.(n, screen(n), 1, game.regionIndex()) || []
                : [],
            ),
          ]
            .filter(
              (p) =>
                p.lit !== false && p.x > -140 && p.x < canvas.width + 140 && p.y > -160 && p.y < canvas.height + 140,
            )
            .sort((a, b) => {
              const da = (a.x - canvas.width / 2) ** 2 + (a.y - canvas.height / 2) ** 2;
              const db = (b.x - canvas.width / 2) ** 2 + (b.y - canvas.height / 2) ** 2;
              return da - db || String(a.id).localeCompare(String(b.id));
            })
            .slice(0, 44);
      // Use the carried glass's actual painted position, including facing,
      // captain scale and idle bob; do not invent a second service lantern.
      const carriedLanterns = entities
        .filter(
          (e) =>
            e.renderKind === 'enemy' && e.species === 'wraith' && e.type !== 'boss' && e.hp > 0,
        )
        .map((e) => {
          const p = visualPosition(e, screen(e)),
            scale = e.captain || e.roomCaptain ? e.visualScale || 1.18 : 1;
          return {
            x: p.x + paintedFacing(e) * 22.5 * scale,
            y: p.y + 1.5 * scale,
            kind: 'carried-lantern',
            id: e.id,
          };
        })
        .sort(
          (a, b) =>
            Math.hypot(a.x - canvas.width / 2, a.y - canvas.height / 2) -
              Math.hypot(b.x - canvas.width / 2, b.y - canvas.height / 2) ||
            String(a.id).localeCompare(String(b.id)),
        )
        .slice(0, 8);
      PrototypeVisuals.atmosphere(ctx, canvas, i, {
        zone: z, size,
        screen,
        lightTime: lightTime(),
        night: nightNow,
        daylight,
        peace: game.peace,
        dungeon,
        room,
        optimized,
        hero: screen(game.hero),
        lights: [...carriedLanterns, ...localSources],
      });
      // Original Canvas composition retained; GPU places this field below actors.
      for (const cloud of ashCloudPresentation(game, screen)) {
        ctx.save();
        ctx.fillStyle = '#786d64a0';
        ctx.strokeStyle = '#d4bba088';
        ctx.lineWidth = cloud.lineWidth;
        ctx.beginPath();
        ctx.ellipse(cloud.x, cloud.y, cloud.rx, cloud.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      PrototypeEnemyVfxArt?.ground(ctx, screen, game, visualFx, effectRecorder);
      if (game.hero.order?.tapNPC != null || !game.manaCombatActive()) drawOcclusionOutlines(entities);
      drawAbyssCrossing();
      // Critical outlines and transient effects retain contrast through the night grade.
      PrototypeEnemyVfxArt?.actors(ctx, screen, game, visualFx, effectRecorder, phaseAnchor);
      for (const p of game.s.projectiles) drawProjectile(p);
      drawVisualFx();
      heroArt?.musicFields(ctx, screen, game, { reduced: reducedMotion(), optimized: skillEffectsOptimized() });
      if (!game.heroRescue) drawHeroStatuses();
      heroArt?.charge(ctx, screen, game.hero, chargePresentation(), reducedMotion(), !!game.activeWaterball?.());
      heroArt?.queued(ctx, screen, game.hero, queuedChargePresentation());
      PrototypeCombatVisuals.enemySupportStatus?.(ctx, screen, game, reducedMotion(), combatActorHeight);
      PrototypeCombatVisuals.actorCues?.(ctx, screen, game, spriteHeight);
      drawCriticalCues();
      drawBlockCues();
      targetGuidance();
      drawNavigationRoute();
      drawQuestCue(townCue?.point);
      drawPausePresentation();
      finishPhase('effects');
    }
    function lightTime() { return reducedMotion() ? null : now()/1000; }
    return {
      lightTime, draw,
      setOverlaySubpassProfiling(enabled) {
        overlaySubpassEnabled = !!enabled;
        if (!overlaySubpassEnabled) overlaySubpassLast = null;
      },
      consumeOverlaySubpassProfile() {
        const profile = overlaySubpassLast;
        overlaySubpassLast = null;
        return profile;
      },
      // No diagnostic object is constructed outside an explicit developer opt-in.
      setEffectDiagnostics(enabled) {
        if (enabled && getGame().s.mode === 'developer') {
          retainedEffectRecorder ||= createEffectDiagnostics();
          effectRecorder = retainedEffectRecorder;
        } else effectRecorder = null;
        return !!effectRecorder;
      },
      resetEffectDiagnostics() {
        effectRecorder = null;
        retainedEffectRecorder = null;
      },
      effectDiagnosticsReport: () =>
        retainedEffectRecorder
          ? retainedEffectRecorder.report(!!effectRecorder)
          : { version: 1, recording: false, captured: false, identities: [] },
      noteEffectDrawDecision(eligible, skipped) {
        effectRecorder?.decision(eligible, skipped);
      },
      noteEffectFrame(row) {
        effectRecorder?.callback(row, visualFx.length);
      },
      presentEntity,
      setSilhouetteFrames: (frames) => {
        silhouetteFrames = frames;
      },
      facingFor: (visual) => {
        game = getGame();
        return paintedFacing(visual);
      },
      // Keep carried Wraith lanterns attached to the same idle/bob position
      // Canvas paints. Pixi needs the live presentation point, not just the
      // collision/foot anchor, and the result is in screen pixels.
      touchActor(x, y, assist = null) {
        game = getGame();
        let hit = null, best = Infinity;
        const contacts = assist ? [] : null;
        const consider = (e, kind) => {
          if (e.id == null || (kind === 'enemy' && (e.hp <= 0 || e.neutral))) return;
          const scale = zoom(), foot = screen(e);
          if (!e.harbor && (Math.abs(foot.x * scale - x) > 180 * scale ||
              Math.abs(foot.y * scale - y) > 360 * scale)) return;
          const visual = presentEntity(e, kind), p = screen(visual);
          const height = spriteHeight(visual) * scale;
          const dx = Math.abs(x - p.x * scale), dy = y - p.y * scale;
          if (dx > Math.max(22, height * 0.38) || dy > 10 || dy < -Math.max(34, height)) return;
          const score = Math.hypot(dx, dy + height * 0.4);
          if (contacts && kind === 'enemy') contacts.push({ e, score });
          if (score < best) {
            hit = { kind: kind === 'building' ? 'npc' : kind, id: e.id };
            best = score;
          }
        };
        for (const n of game.visibleNPCs()) consider(n, 'npc');
        if (game.s.mode !== 'arena')
          for (const b of game.zone().buildings)
            if (b.kind === 'barracks' && b.progress < 4) consider(b, 'building');
        for (const e of game.zone().enemies) consider(e, 'enemy');
        // Never expand the hit boxes, override an NPC, or move a direct
        // center hit. Only a near tie in screen pixels merits a second look.
        if (contacts?.length > 1 && hit?.kind === 'enemy' && best > 4) {
          const close = contacts.filter(c => c.score <= best + 6);
          if (close.length > 1) {
            const legal = close.filter(({ e }) => !e.returning && !game.attackResetProtected(e) &&
              game.tacticalDirectTargetable(e) &&
              Math.hypot(e.x - game.hero.x, e.y - game.hero.y) <= Math.min(680, assist.range) &&
              game.line(game.hero, e));
            if (legal.length) {
              const nearest = legal.reduce((a, b) => a.score <= b.score ? a : b);
              const choices = [nearest.e];
              for (const c of legal) if (c !== nearest) choices.push(c.e);
              const target = game.chooseControlTarget(assist.kind, choices, true);
              return { kind: 'enemy', id: target.id };
            }
          }
        }
        return hit;
      },
      heroBounds() {
        game = getGame();
        const hero = presentEntity(game.hero, 'hero'), scale = zoom();
        const foot = visualPosition(hero, screen(hero)), height = spriteHeight(hero) * scale;
        return { x: foot.x * scale, y: foot.y * scale, height };
      },
      visualPositionFor: (visual) => {
        game = getGame();
        const p = visualPosition(visual, screen(visual));
        return { x: p.x * zoom(), y: p.y * zoom() };
      },
      actorDetailsFor: (e) => {
        game = getGame();
        const aura =
          e.renderKind === 'enemy' && (['true', 'ringleader'].includes(e.form) || e.frenzy);
        const flight =
          e.family === 'abyss' && e.motion && (e.motion.flightPath?.length || e.motion.aerial);
        const bundle =
          e.renderKind === 'npc' &&
          e.kind === 'bundle' &&
          (game.supplyRoom() || e.treasuryRecovery) &&
          !game.bundleCollected(e);
        const underlay = !!(aura || flight || bundle || e.pursuitBurst > 0);
        const overlay = !!((e.family === 'ridge' && e.ledgerOpen) || e.kind === 'keeper');
        if (!underlay && !overlay) return null;
        // Stable details must not inherit the aura's changing clock. Only
        // TRUE bosses have animated TRUE geometry; ordinary TRUE enemies have
        // a static ring. Ringleader/frenzy pulses intentionally keep moving.
        const trueBoss = aura && e.form === 'true' && e.type === 'boss';
        const stillTrueBoss = trueBoss && reducedMotion();
        const animatedAura = aura && (e.form !== 'true' || (trueBoss && !stillTrueBoss));
        return {
          underlay,
          overlay,
          visual: e,
          underlaySignature: underlay
            ? JSON.stringify([
                e.form,
                e.type,
                !!e.frenzy,
                bundle,
                e.pursuitBurst > 0,
                // Flight streaks depend on the actor-to-waypoint vector, not
                // just the next waypoint. Keep them attached as the boss moves.
                flight ? [e.x, e.y, e.motion.flightPath?.[0] || e.motion.target] : null,
                animatedAura ? now() : 0,
                trueBoss ? spriteHeight(e) : 0,
                stillTrueBoss,
              ])
            : null,
          // The Ridge book and Keeper cage are fixed local geometry; their
          // position/zoom is handled by the retained Pixi Graphics transform.
          overlaySignature: overlay
            ? JSON.stringify([e.family === 'ridge' && !!e.ledgerOpen, e.kind === 'keeper'])
            : null,
        };
      },
      paintActorDetails: (brush, e, layer) => {
        game = getGame();
        const p = { x: 0, y: 0 };
        if (layer === 'underlay') {
          drawBundleCue(brush, e, p);
          if (!e.interactionOnly && e.kind !== 'critical-codex') entityAura(e, p, brush);
          const base = screen(e);
          drawAbyssFlightCues(brush, e, p, (point) => {
            const q = screen(point);
            return { x: q.x - base.x, y: q.y - base.y };
          });
          drawPursuitCue(brush, e, p);
        } else {
          drawCarriedBook(brush, e, p);
          drawKeeperCage(brush, e, p);
        }
      },
      groundPresentation,
      ledgerMarked: (actor) => ledgerMarked(getGame(), actor),
      ashCloudPresentation: () =>
        ashCloudPresentation(
          getGame(),
          (p) => {
            const point = screen(p);
            return { x: point.x * zoom(), y: point.y * zoom() };
          },
          zoom(),
        ),
      // Presentation-only layer split for the opt-in PixiJS experiment.
      setRenderLayer: (layer) => {
        if (layer !== 'full' && layer !== 'overlay' && layer !== 'background')
          throw Error('Unknown Canvas paint layer');
        renderLayer = layer;
      },
      world: (x, y) => localWorld(x / zoom(), y / zoom()),
      screen: (e) => {
        const p = screen(e),
          scale = zoom();
        return { x: p.x * scale, y: p.y * scale };
      },
      tileBounds,
      // Development A/B control; both paths use identical art and gameplay.
      setOutlineCompaction: (enabled) => {
        compactOutlines = !!enabled;
      },
      setGroundReuse: (enabled) => {
        cacheGround = !!enabled;
        groundCache?.clear();
      },
      setOptimizationMode: (enabled) => {
        if (optimized === !!enabled) return;
        optimized = !!enabled;
        phaseSamples.length = 0;
        drawCount = 0;
        groundCache?.clear();
      },
      labelVisible: (e) => {
        game = getGame();
        return worldLabelVisible(e);
      },
      queue: (events) => {
        game = getGame();
        queueVisualFx(events);
        PrototypeSprites?.noteEvents?.(events);
      },
      update: updateVisualFx,
      metrics: () => ({
        ...stats,
        cameraZoom: zoom(),
        optimizationMode: optimized ? 'on' : 'off',
        skillEffectDetail: skillEffectsOptimized() ? 'optimized' : 'normal',
        transientEffects: visualFx.length,
        criticalCues: criticalCues.length,
        blockCues: blockCues.length,
        enemyVfxEffects: visualFx.filter((f) => f.type === 'enemyVfx').length,
        groundCache: groundCache?.status() || null,
        outlineBuffers: {
          surfaces: outlineLayers.size * 4,
          bytes: [...outlineLayers.values()].reduce((sum, layers) => sum + layers[0].surface.width * layers[0].surface.height * 4 * 4, 0),
        },
        phases: phaseReport(),
      }),
    };
  }
  const api = {
    create,
    ashCloudPresentation,
    ledgerMarked,
    createEffectDiagnostics,
    nightLightKind,
    bodyFacingSide,
    drawAbyssFlightCues,
    drawCrownLoot,
    drawTrueAura,
    majorOccluder,
    occlusionPairs,
    optimizationClutter,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeRenderer = api;
})(typeof window !== 'undefined' ? window : globalThis);
