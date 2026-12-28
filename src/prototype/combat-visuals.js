/* Procedural combat presentation. Geometry stays in world coordinates until projection. */
(function (root) {
  'use strict';
  const R = typeof PrototypeRules !== 'undefined' ? PrototypeRules : require('./rules.js'),
    G = R.combatGeometry;
  // Reuse read-only trap derivation only within a single renderer draw.
  // Keep it separate from the existing attack-shape Map and its invariants.
  const drawTraps = new WeakMap();
  function polygon(ctx, screen, points) {
    ctx.beginPath();
    points.forEach((q, j) => {
      const p = screen(q);
      j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
    });
    ctx.closePath();
  }
  // Fixed-size angular lookup avoids repeated trig for the many static-circle
  // footprints. Cache only bounded native subdivisions; allocate no new state
  // in the gameplay/save model and preserve the source's exact vertex count.
  const circleDirections = new Map();
  function circlePoints(center, radius, steps = 48) {
    let directions = circleDirections.get(steps);
    if (!directions) {
      directions = Array.from({ length: steps }, (_, j) => {
        const a = (j * Math.PI * 2) / steps;
        return { x: Math.cos(a), y: Math.sin(a) };
      });
      if (steps >= 3 && steps <= 128) circleDirections.set(steps, directions);
    }
    return directions.map((d) => ({
      x: center.x + d.x * radius, y: center.y + d.y * radius,
    }));
  }
  function circlePath(ctx, screen, center, radius) {
    polygon(ctx, screen, circlePoints(center, Math.max(0, radius)));
  }
  function capsulePoints(from, to, radius) {
    const a = Math.atan2(to.y - from.y, to.x - from.x),
      points = [];
    for (let j = 0; j <= 16; j++) {
      const t = a - Math.PI / 2 + (j * Math.PI) / 16;
      points.push({ x: to.x + Math.cos(t) * radius, y: to.y + Math.sin(t) * radius });
    }
    for (let j = 0; j <= 16; j++) {
      const t = a + Math.PI / 2 + (j * Math.PI) / 16;
      points.push({ x: from.x + Math.cos(t) * radius, y: from.y + Math.sin(t) * radius });
    }
    return points;
  }
  function sectorPoints(center, radius, angle, halfAngle) {
    return [
      center,
      ...Array.from({ length: 33 }, (_, j) => {
        const a = angle - halfAngle + (j * halfAngle) / 16;
        return { x: center.x + Math.cos(a) * radius, y: center.y + Math.sin(a) * radius };
      }),
    ];
  }
  // A warning belongs only to the pending cast. Once the native release
  // clock expires, impact/travel/hazard art takes over; no stale floor mark,
  // cast bar or aiming line should survive even for one presentation frame.
  function pendingWarning(a) {
    return !!a && Number.isFinite(a.timer) && a.timer > 0;
  }
  // Ease out on the simulation clock. A queued strike starts a fresh
  // countdown, even if its predecessor is still animating underneath it.
  function warningOpacity(remaining, total) {
    if (!Number.isFinite(remaining) || !Number.isFinite(total) || total <= 0) return 1;
    if (remaining <= 0) return 0;
    const t = Math.min(1, remaining / total);
    return 0.08 + 0.92 * t * t * (3 - 2 * t);
  }
  function visibleWarning(e) {
    return (
      pendingWarning(e.telegraph) &&
      !e.telegraph.anonymousCast &&
      (e.telegraph.total > 0 || !e.telegraph.captainSkill)
    );
  }
  function cordonPoints(a, filled = false) {
    const center = a,
      start = a.gapAngle + a.gapWidth / 2,
      span = Math.PI * 2 - a.gapWidth,
      outer = a.radius + a.width,
      inner = filled ? 0 : Math.max(0, a.radius - a.width),
      arc = (radius, reverse = false) =>
        Array.from({ length: 65 }, (_, j) => {
          const angle = start + span * (reverse ? 1 - j / 64 : j / 64);
          return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
        });
    return [...arc(outer), ...arc(inner, true)];
  }
  function warningShapes(a, patches) {
    if (a.kind === 'summon' || a.selfDefense) return [];
    if (a.arenaLines)
      return a.arenaLines.map((line) =>
        capsulePoints({ x: line.fromX, y: line.fromY }, line, line.halfWidth),
      );
    if (a.dreadMechanic === 'closure') return dreadClosureShapes(a);
    if (a.cinderMechanic === 'cordon' && Number.isFinite(a.gapAngle))
      return [cordonPoints({ ...a, radius: a.initialRadius })];
    if (a.kind === 'pattern-charge') {
      const points = [{ x: a.fromX, y: a.fromY }, ...(a.path || [])];
      return points.slice(1).map((to, i) => capsulePoints(points[i], to, G.chargeHalfWidth));
    }
    if (a.kind === 'canister') {
      const from = { x: a.fromX, y: a.fromY };
      return Array.from({ length: 9 }, (_, i) => {
        const angle = a.angle + (i - 4) * 0.115;
        return capsulePoints(
          from,
          { x: from.x + Math.cos(angle) * a.radius, y: from.y + Math.sin(angle) * a.radius },
          G.canisterHalfWidth,
        );
      });
    }
    if (a.kind === 'formation' || a.kind === 'checkerboard') return [];
    if (a.kind === 'line' || a.kind === 'volley')
      return (
        a.kind === 'volley'
          ? a.tracking
            ? [0]
            : [-0.22, 0, 0.22]
          : a.count === 2
            ? [-85, 85]
            : [0]
      ).map((o) => {
        const angle = a.angle + (a.kind === 'volley' ? o : 0),
          offset = a.kind === 'volley' ? 0 : o,
          side = { x: -Math.sin(angle), y: Math.cos(angle) },
          from = { x: a.fromX + side.x * offset, y: a.fromY + side.y * offset },
          to =
            a.kind === 'volley'
              ? {
                  x:
                    from.x +
                    Math.cos(angle) * R.volleyReach(a),
                  y:
                    from.y +
                    Math.sin(angle) * R.volleyReach(a),
                }
              : { x: a.x + side.x * offset, y: a.y + side.y * offset },
          width =
            a.kind === 'volley'
              ? 22
              : a.charge
                ? a.dreadMechanic === 'rush'
                  ? a.radius
                  : G.chargeHalfWidth
                : a.count === 2
                  ? G.dualLineHalfWidth
                  : G.lineHalfWidth;
        return capsulePoints(from, to, width);
      });
    if (a.kind === 'cone' || a.kind === 'sector') {
      if (a.angleDegrees === 360) return [circlePoints(a, a.radius)];
      const halfAngle = a.angleDegrees
        ? (a.angleDegrees * Math.PI) / 360
        : a.kind === 'sector'
          ? 0.65
          : 1.1;
      return [sectorPoints(a, a.radius, a.angle, halfAngle)];
    }
    if (a.kind === 'ring')
      return [
        circlePoints(
          { x: a.fromX, y: a.fromY },
          (a.slowOnly
            ? a.waveSpeed * a.waveLife
            : G.ringSpeed * R.bossAreaGeometry.ringLife) + G.ringHalfWidth,
        ),
      ];
    return patches.map((p) => circlePoints(p, p.radius));
  }
  function dreadClosureShapes(a) {
    const gaps = [...a.gaps]
      .map((angle) => (angle + Math.PI * 2) % (Math.PI * 2))
      .sort((x, y) => x - y);
    return gaps.map((angle, index) => {
      const start = angle + a.gapWidth / 2,
        end =
          gaps[(index + 1) % gaps.length] +
          (index === gaps.length - 1 ? Math.PI * 2 : 0) -
          a.gapWidth / 2,
        arc = (radius, reverse) =>
          Array.from({ length: 49 }, (_, j) => {
            const t = start + (end - start) * (reverse ? 1 - j / 48 : j / 48);
            return { x: a.x + Math.cos(t) * radius, y: a.y + Math.sin(t) * radius };
          });
      return [...arc(a.radius + a.width, false), ...arc(Math.max(0, a.radius - a.width), true)];
    });
  }
  function strokeWorld(ctx, screen, a, b, color, width = 1) {
    const p = screen(a),
      q = screen(b);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.stroke();
  }
  function hazardKind(a) {
    return a.slowOnly
      ? 'cold'
      : a.manaDrain
        ? 'spectral'
        : a.slow
          ? 'mire'
          : a.family === 'abyss' || a.family === 'cindermaw'
            ? 'ember'
            : a.family === 'mine' || a.family === 'ridge'
              ? 'stone'
              : 'ritual';
  }
  // Presentation-only status for Royal Taxation. The marked recipients
  // remain on the original combat roster, not a separate targeting list.
  // These are actor labels, never false ground-impact warnings.
  function royalTaxStatus(ctx, screen, game) {
    let drawn = 0;
    for (const lord of game
      .zone()
      .enemies.filter((e) => e.family === 'darklord' && e.type === 'boss' && e.hp > 0)) {
      const tax = lord.royalTaxation,
        active = tax && tax.expires > game.s.time && tax.marked?.length;
      if (active) {
        for (const unit of [game.hero, ...game.activeLivingParty()]) {
          const identity = unit === game.hero ? 'hero' : unit.id;
          if (unit.hp <= 0 || !tax.marked.includes(identity)) continue;
          const p = screen(unit);
          ctx.save();
          ctx.translate(p.x, p.y - 58);
          ctx.fillStyle = '#e0c0fa';
          ctx.strokeStyle = '#5b366b';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, -11);
          ctx.lineTo(7, -4);
          ctx.lineTo(0, 3);
          ctx.lineTo(-7, -4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.font = 'bold 9px system-ui';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#f1d9ff';
          ctx.fillText('TAX', 0, -15);
          ctx.restore();
          drawn++;
        }
        const p = screen(lord);
        ctx.save();
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f1d9ff';
        ctx.fillText('ROYAL TAX · ' + Math.ceil(tax.expires - game.s.time) + 's', p.x, p.y - 82);
        ctx.restore();
      }
      if (lord.royalTaxShield > 0) {
        const p = screen(lord);
        ctx.save();
        ctx.strokeStyle = '#d6b7f2';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 14, 30, 34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#f0d6ff';
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('ROYAL SHIELD', p.x, p.y - 82);
        ctx.restore();
        drawn++;
      }
    }
    return drawn;
  }
  // Floating cast information is separate from floor warnings, so danger
  // geometry can sit beneath every actor/prop without burying the cast clock.
  function castName(a) {
    if ((!a.wedge && a.captainProfile !== 'vale-mason') || !root.document?.documentElement?.lang?.startsWith('es'))
      return a.name;
    return R.masonSpanish[a.name] || a.name;
  }
  // Three hammer blows tied to the live cast clock. No damaging floor marker.
  function overtimeHammer(ctx, p, a) {
    const beat = ((a.total - a.timer) * 3 / a.total) % 1;
    const lift = Math.abs(Math.cos(beat * Math.PI));
    const x = p.x + 34, y = p.y - 4;
    ctx.save();
    ctx.translate(x,y);
    if (beat >= .5) {
      const t = (beat-.5)*2;
      ctx.save();
      ctx.globalAlpha *= 1-t;
      ctx.strokeStyle = '#ffe697';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0,0,9+38*t,4+13*t,0,0,Math.PI*2);
      ctx.stroke();
      for (let i=0;i<5;i++) {
        const angle = Math.PI*(.13+i*.18);
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle)*(9+15*t),-Math.sin(angle)*(9+17*t));
        ctx.lineTo(Math.cos(angle)*(13+17*t),-Math.sin(angle)*(13+21*t));
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.translate(0,-7-29*lift);
    ctx.rotate(-.8*lift);
    ctx.fillStyle = '#2c2130';
    ctx.fillRect(-3,-30,6,30);
    ctx.fillStyle = '#dfab68';
    ctx.fillRect(-1,-29,2,24);
    ctx.fillStyle = '#302433';
    ctx.fillRect(-12,-7,24,14);
    ctx.fillStyle = '#f6c46e';
    ctx.fillRect(-10,-5,20,10);
    ctx.fillStyle = '#fff2c0';
    ctx.fillRect(-10,-5,20,3);
    ctx.fillStyle = '#26685f';
    ctx.fillRect(-4,-5,8,10);
    ctx.fillStyle = '#84f0c4';
    ctx.fillRect(-2,-3,4,5);
    ctx.restore();
  }
  function actorCues(ctx, screen, game, heightFor = null) {
    // Most exploration frames have no cast: avoid three filtered rosters and
    // layout reads until the combat engine has committed a pending warning.
    let casts = null;
    let hasCompactBar = false;
    for (const e of game.zone().enemies) {
      if (!pendingWarning(e.telegraph)) continue;
      (casts ||= []).push(e);
      if (e.telegraph.anonymousCast || e.telegraph.mobileRogueCast) hasCompactBar = true;
    }
    if (!casts) {
      // Royal Taxation is a live status, not a pending cast. Keep it visible.
      royalTaxStatus(ctx, screen, game);
      return;
    }
    const cueHeight = (e) =>
      Math.max(
        e.type === 'boss' ? 105 : e.captain || e.roomCaptain ? 78 : 65,
        (heightFor?.(e) || 0) + (e.form === 'true' && e.type === 'boss' ? 46 : 26),
      );
    // Read the real presentation obstacle once per cue pass. Headless Canvas
    // callers have no DOM; their full viewport remains available.
    const hudRect = hasCompactBar
        ? ctx.canvas?.ownerDocument?.getElementById?.('hud')?.getBoundingClientRect?.()
        : null,
      canvasRect = hasCompactBar ? ctx.canvas?.getBoundingClientRect?.() : null;
    ctx.save();
    for (const e of casts) {
      if (!e.telegraph.anonymousCast && !e.telegraph.mobileRogueCast) continue;
      const a = e.telegraph,
        p = screen(e);
      const transform = ctx.getTransform?.(),
        scaleX = Math.abs(transform?.a || 1),
        scaleY = Math.abs(transform?.d || 1),
        left = (4 - (transform?.e || 0)) / scaleX,
        right = ((ctx.canvas?.width || 1280) - 4 - (transform?.e || 0)) / scaleX,
        top = (4 - (transform?.f || 0)) / scaleY,
        bottom = ((ctx.canvas?.height || 800) - 4 - (transform?.f || 0)) / scaleY;
      ctx.font = 'bold 11px system-ui';
      const label = a.anonymousCast ? 'Preparing…' : castName(a),
        maxWidth = Math.max(24, Math.min(240, right - left)),
        textWidth = Math.min(ctx.measureText(label).width, maxWidth),
        halfWidth = Math.max(37, textWidth / 2);
      let center = Math.max(left + halfWidth, Math.min(right - halfWidth, p.x));
      const width = 70,
        height = 8;
      // Keep the complete label and progress border inside the backing canvas
      // even when tall artwork reaches above a landscape phone viewport.
      let y = Math.max(
        top + 44,
        Math.min(bottom - height - 2, p.y - (heightFor ? cueHeight(e) : 65)),
      );
      if (hudRect?.width && canvasRect?.width) {
        const ratioX = ctx.canvas.width / canvasRect.width,
          ratioY = ctx.canvas.height / canvasRect.height,
          hud = {
            left: ((hudRect.left - canvasRect.left) * ratioX - (transform?.e || 0)) / scaleX,
            right: ((hudRect.right - canvasRect.left) * ratioX - (transform?.e || 0)) / scaleX,
            top: ((hudRect.top - canvasRect.top) * ratioY - (transform?.f || 0)) / scaleY,
            bottom: ((hudRect.bottom - canvasRect.top) * ratioY - (transform?.f || 0)) / scaleY,
          };
        if (
          center - halfWidth < hud.right &&
          center + halfWidth > hud.left &&
          y - 17 < hud.bottom &&
          y + height + 2 > hud.top
        ) {
          if (right - hud.right >= halfWidth * 2 + 8)
            center = Math.max(center, hud.right + halfWidth + 8);
          else if (hud.left - left >= halfWidth * 2 + 8)
            center = Math.min(center, hud.left - halfWidth - 8);
          else y = Math.min(bottom - height - 2, Math.max(y, hud.bottom + 18));
        }
      }
      const x = center - width / 2,
        fill = Math.max(0, Math.min(1, 1 - a.timer / a.total));
      ctx.fillStyle = '#1b233080';
      ctx.fillRect(x - 2, y - 2, width + 4, height + 4);
      ctx.fillStyle = '#e5b963';
      ctx.fillRect(x, y, width * fill, height);
      ctx.strokeStyle = '#f2d99b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, width, height);
      ctx.font = 'bold 11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff1c7';
      const labelX = Math.max(left + textWidth / 2, Math.min(right - textWidth / 2, center));
      ctx.fillText(label, labelX, y - 5, maxWidth);
    }
    royalTaxStatus(ctx, screen, game);
    // Ledger of Losses deliberately obscures Ridge's ground footprints,
    // including separate rogue moves. It must NEVER obscure the cast itself:
    // attach a high-contrast progress bar to the actual boss, not the terrain.
    for (const e of casts) {
      if (!(e.family === 'ridge' && e.ledgerOpen &&
        !e.telegraph.mobileRogueCast && visibleWarning(e) && e.hp > 0)) continue;
      const a = e.telegraph,
        p = screen(e),
        w = 84,
        y = p.y - (heightFor ? cueHeight(e) : 82),
        total = Math.max(0.001, a.total || a.timer || 1),
        ready = Math.max(0, Math.min(1, 1 - a.timer / total));
      ctx.fillStyle = '#18212980';
      ctx.fillRect(p.x - w / 2 - 3, y - 3, w + 6, 15);
      ctx.fillStyle = '#6e5c3f';
      ctx.fillRect(p.x - w / 2, y, w, 8);
      ctx.fillStyle = a.rogueMove ? '#a8d7e6' : '#f4d085';
      ctx.fillRect(p.x - w / 2, y, w * ready, 8);
      ctx.strokeStyle = '#f4e4b5';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x - w / 2, y, w, 8);
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px system-ui';
      ctx.fillStyle = '#fff4d7';
      ctx.fillText('LEDGER CAST', p.x, y - 8);
    }
    for (const e of casts) {
      if (!(visibleWarning(e) && !e.telegraph.mobileRogueCast &&
        !(e.family === 'ridge' && e.ledgerOpen))) continue;
      const a = e.telegraph;
      // The skill belongs to the caster, not the player's marked landing point.
      const p = screen(e);
      if (a.masonCall) overtimeHammer(ctx,p,a);
      ctx.font = 'bold 12px system-ui';
      ctx.textAlign = 'center';
      const transform = ctx.getTransform?.(),
        scale = transform?.a || 1,
        viewWidth = (ctx.canvas?.width || 1280) / scale,
        viewHeight = (ctx.canvas?.height || 800) / scale,
        maxWidth = Math.max(60, Math.min(240, viewWidth - 16)),
        words = (
          castName(a) +
          (a.stages ? ' · ' + a.stage + '/' + a.stages : '') +
          (a.rogueMove && !a.wedge ? '' : ' · ' + Math.max(0, a.timer).toFixed(1) + 's')
        ).split(' '),
        lines = [];
      let current = '';
      for (const word of words) {
        const next = current ? current + ' ' + word : word;
        if (current && ctx.measureText(next).width > maxWidth - 16) {
          lines.push(current);
          current = word;
        } else current = next;
      }
      if (current) lines.push(current);
      if (a.rogueMove && !a.wedge)
        lines.push(
          (a.rogueSignature ? 'SIGNATURE' : 'ROGUE') +
            ' · ' +
            Math.max(0, a.timer).toFixed(1) +
            's',
        );
      const w = Math.min(maxWidth, Math.max(...lines.map((t) => ctx.measureText(t).width)) + 16),
        h = 8 + lines.length * 15,
        left = Math.max(4, Math.min(viewWidth - w - 4, p.x - w / 2)),
        top = Math.max(4, Math.min(viewHeight - h - 4, p.y - cueHeight(e) - h));
      ctx.fillStyle = a.rogueMove ? '#192a367a' : '#241d1a7a';
      ctx.fillRect(left, top, w, h);
      ctx.strokeStyle =
        a.kind === 'summon'
          ? '#a8bb9b'
          : a.rogueSignature
            ? '#9cf1f0'
            : a.rogueMove
              ? '#8ecde6'
              : '#f4c984';
      ctx.lineWidth = 1;
      ctx.strokeRect(left, top, w, h);
      ctx.fillStyle = a.rogueMove ? '#f2fbff' : '#fff3c8';
      lines.forEach((t, j) => ctx.fillText(t, left + w / 2, top + 16 + j * 15));
    }
    ctx.restore();
  }
  // Cheap paint-only proximity check for each authored trap, never per
  // enemy/companion. No square roots or polygon construction for distant traps.
  // A jet's hazardous footprint is a horizontal capsule, not a center point.
  const trapRevealMargin = 40;
  function trapCueNearHero(game, t) {
    const hero = game.hero;
    if (!hero) return false;
    let dx = hero.x - t.x;
    const dy = hero.y - t.y;
    let dangerRadius = t.radius || 0;
    if (t.kind === 'jet') {
      dx = Math.max(0, Math.abs(dx) - t.length / 2);
      dangerRadius = t.halfWidth || 28;
    }
    const reach = dangerRadius + trapRevealMargin;
    return dx * dx + dy * dy <= reach * reach;
  }
  // Keep the gold contour authoritative. Only the solid specimen gets a shadow.
  // No fake collision lane is sent to the movement planner.
  // Project the entire footprint, including the joints. Only the finished
  // stone caps rise vertically. The mortar stays on the contact plane.
  function masonRow(ctx, screen, l, raised) {
    const dx = l.x-l.fromX, dy = l.y-l.fromY, length = Math.hypot(dx,dy);
    const count = Math.max(1,Math.round(length/24)), step = length/count;
    const point = (d,w) => ({
      x:l.fromX+(dx*d-dy*w)/length, y:l.fromY+(dy*d+dx*w)/length,
    });
    function slab(left,right,w,color,edge) {
      polygon(ctx,screen,[point(left,-w),point(right,-w),point(right,w),point(left,w)]);
      ctx.fillStyle=color; ctx.fill();
      ctx.strokeStyle=edge; ctx.lineWidth=1.5; ctx.stroke();
    }
    slab(-2,length+2,13,'#231b16ac','#33271e99');
    const order = screen(l).y >= screen(point(0,0)).y;
    for (let j=0;j<count;j++) {
      const i=order ? j : count-1-j, d=i*step;
      ctx.save();
      if (raised) {
        slab(d,d+step,10,'#42473f','#241e23');
        ctx.translate(0,-5);
        slab(d,d+step,10,'#6c7969','#34282a');
        ctx.translate(0,-6);
        slab(d,d+step,10,i%2 ? '#a6b49d' : '#c6c8a9','#322c29');
        slab(d+3,d+step-3,7,'#859789','#fff1c8');
      } else {
        slab(d+1,d+step-1,10,'#8b5029','#ffc861');
        slab(d+4,d+step-4,6,'#513420','#c08b48');
      }
      ctx.restore();
    }
  }
  function masonStone(ctx, screen, a, impact = null) {
    const lines = a.arenaLines;
    if (!lines?.length) return;
    ctx.save();
    const t = impact === null ? 0 : Math.min(1,impact*1.8);
    if (impact !== null) ctx.globalAlpha *= Math.min(1,(1-impact)*2.5);
    for (const l of lines) {
      const start = screen({x:l.fromX,y:l.fromY}), end = screen(l);
      ctx.strokeStyle = '#26191cce';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(start.x,start.y); ctx.lineTo(end.x,end.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(start.x,start.y); ctx.lineTo(end.x,end.y);
      ctx.strokeStyle = impact === null ? '#fff0bdac' : '#ffebbc';
      ctx.lineWidth = impact === null ? 1.4 : 3;
      ctx.stroke();
      const dx = l.x-l.fromX, dy = l.y-l.fromY;
      if (a.index && impact === null) {
        // Branching score marks sit within each seam, projected like the floor.
        for (let i=1; i<=8; i++) {
          const u=i/9, sign=i%2 ? 1 : -1, k=sign*12/Math.hypot(dx,dy);
          const notch = (step,side) => screen({
            x:l.fromX+dx*(u+step)-dy*k*side,
            y:l.fromY+dy*(u+step)+dx*k*side,
          });
          const base=notch(0,0), knee=notch(.023,.44), tip=notch(.012,1);
          ctx.beginPath(); ctx.moveTo(base.x,base.y); ctx.lineTo(knee.x,knee.y);
          ctx.lineTo(tip.x,tip.y); ctx.lineWidth=3; ctx.strokeStyle='#352635'; ctx.stroke();
          ctx.lineWidth=1; ctx.strokeStyle=a.index===1 ? '#85edff' : '#e2afff'; ctx.stroke();
        }
      }
      if (a.index === 0) {
        if (impact === null) masonRow(ctx,screen,l,false);
      } else if (a.index === 1) {
        // Both rays stay inside the one damaging lane. No false second target.
        const ox = 10*Math.sin(a.angle), oy = -10*Math.cos(a.angle);
        for (const sign of [-1,1]) {
          const x = l.fromX+dx*0.48, y = l.fromY+dy*0.48;
          const m = screen({x:x+sign*ox,y:y+sign*oy});
          ctx.beginPath(); ctx.moveTo(start.x,start.y); ctx.lineTo(m.x,m.y);
          ctx.lineTo(end.x,end.y);
          ctx.strokeStyle = impact === null ? '#aaf4ff' : '#7feaff';
          ctx.lineWidth = impact === null ? 1.4 : 8*(1-t)+2;
          ctx.stroke();
          if (impact !== null) {
            ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
          }
        }
      } else if (impact !== null) {
        // Six complementary facets separate along the actual projected seams.
        for (const sign of [-1,1]) {
          const p = screen({x:a.x+dx*t*sign*0.43,y:a.y+dy*t*sign*0.43});
          ctx.save(); ctx.translate(p.x,p.y);
          ctx.rotate(Math.atan2(sign*(end.y-start.y),sign*(end.x-start.x)));
          ctx.beginPath(); ctx.moveTo(-8,0); ctx.lineTo(5,-6); ctx.lineTo(13,-2);
          ctx.lineTo(4,5); ctx.closePath(); ctx.fillStyle = '#8743bd'; ctx.fill();
          ctx.strokeStyle = '#401e54'; ctx.lineWidth = 1.3; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-8,0); ctx.lineTo(5,-6); ctx.lineTo(4,0);
          ctx.lineTo(13,-2); ctx.lineTo(4,5); ctx.closePath();
          ctx.fillStyle = '#e8bcff'; ctx.fill();
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }
  function ground(ctx, screen, game, pass = 'fill', time = 0, frameWarningShapes = null) {
    const cue = pass === 'cue' || pass === 'underlay-cue';
    const baseAlpha = ctx.globalAlpha ?? 1;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    let traps = frameWarningShapes && drawTraps.get(frameWarningShapes);
    if (!traps) {
      traps = game.traps();
      if (frameWarningShapes) drawTraps.set(frameWarningShapes, traps);
    }
    for (const t of traps) {
      // Both full Canvas and the Pixi cue overlay use this painter.
      // Cull before allocating polygons for distant, undiscovered traps.
      if (!trapCueNearHero(game, t)) continue;
      const active = t.phase >= t.warningTime && t.phase < t.warningTime + t.activeTime,
        warning = t.phase < t.warningTime,
        p = screen(t);
      const points =
        t.kind === 'jet'
          ? capsulePoints(
              { x: t.x - t.length / 2, y: t.y },
              { x: t.x + t.length / 2, y: t.y },
              t.halfWidth,
            )
          : circlePoints(t, t.radius);
      polygon(ctx, screen, points);
      if (warning) ctx.globalAlpha = baseAlpha * warningOpacity(t.warningTime - t.phase, t.warningTime);
      ctx.lineWidth = active ? 2.7 : 1.7;
      ctx.strokeStyle = active ? '#ffb27c' : warning ? '#f5cc79' : '#979d8666';
      ctx.fillStyle = active ? '#e64c414d' : warning ? '#e8bd5f26' : '#777b6519';
      if (cue) {
        if (active || warning) {
          ctx.setLineDash(warning ? [5, 4] : []);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        ctx.fill();
        ctx.strokeStyle = active ? '#ffae71' : warning ? '#dfc07a' : '#92957a';
        ctx.fillStyle = ctx.strokeStyle;
        if (t.kind === 'spikes')
          for (const dx of [-12, 0, 12]) {
            ctx.beginPath();
            ctx.moveTo(p.x + dx - 4, p.y + 5);
            ctx.lineTo(p.x + dx, p.y - (active ? 18 : 5));
            ctx.lineTo(p.x + dx + 4, p.y + 5);
            ctx.fill();
          }
        else if (t.kind === 'seal') {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - 7);
          ctx.lineTo(p.x + 12, p.y);
          ctx.lineTo(p.x, p.y + 7);
          ctx.lineTo(p.x - 12, p.y);
          ctx.closePath();
          ctx.stroke();
        } else if (active)
          for (let j = 0; j < 7; j++) {
            const q = screen({ x: t.x - t.length * 0.4 + (j * t.length * 0.8) / 6, y: t.y });
            ctx.strokeStyle = j % 2 ? '#ffc987' : '#f59361';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(q.x, q.y);
            ctx.quadraticCurveTo(
              q.x + 5 * Math.sin(time * 9 + j),
              q.y - 12,
              q.x + Math.sin(time * 7 + j) * 8,
              q.y - 22 - (j % 3) * 4,
            );
            ctx.stroke();
          }
      }
      if (warning) ctx.globalAlpha = baseAlpha;
    }
    // Garun's projected works are passable plans; completed supports block travel.
    // These cues follow the actual props, not an invented damage footprint.
    for (const prop of (game.zone().props || []).filter(
      (p) => p.garunPreview || p.garunTemporary,
    )) {
      const solid = !!prop.garunTemporary;
      // Planned supports become solid only after the final Collapse beat.
      if (!solid) {
        const owner = game.zone().enemies.find((e) =>
          e.family === 'mine' && e.telegraph?.index === 1 &&
          !e.sequence?.some((next) => next.index === 1));
        if (owner) ctx.globalAlpha = baseAlpha * warningOpacity(owner.telegraph.timer, owner.telegraph.total);
      }
      circlePath(ctx, screen, prop, solid ? Math.max(24, prop.r || 0) : 28);
      ctx.strokeStyle = solid ? '#e8b77b' : '#8bd9e4';
      ctx.lineWidth = solid ? 3 : 1.8;
      ctx.setLineDash(solid ? [] : [5, 5]);
      if (!cue && solid) {
        ctx.fillStyle = '#b77d4d58';
        ctx.fill();
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = baseAlpha;
      if (cue) {
        const p = screen(prop);
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.fillStyle = solid ? '#ffe4b5' : '#b8f5ff';
        ctx.fillText(solid ? 'BLOCKED' : 'PLANNED', p.x, p.y - 18);
      }
    }
    // The core's combat opening is a genuine e.open timer, so never show it
    // simply because Garun is charging or an unrelated effect is resolving.
    for (const boss of game
      .zone()
      .enemies.filter((e) => e.family === 'mine' && e.hp > 0 && e.open > 0)) {
      circlePath(ctx, screen, boss, 44);
      ctx.strokeStyle = '#aef0ff';
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (cue) {
        const p = screen(boss);
        ctx.fillStyle = '#d9faff';
        ctx.font = 'bold 11px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('CORE EXPOSED', p.x, p.y - 62);
      }
    }
    // Persistent board and real formation movement use the authoritative world positions.
    for (const boss of game
      .zone()
      .enemies.filter(
        (e) => e.family === 'citadel' && e.hp > 0 && e.board && game.sentinelBoardCells,
      ))
      for (const cell of game.sentinelBoardCells(boss)) {
        const h = cell.size / 2;
        polygon(ctx, screen, [
          { x: cell.x - h, y: cell.y - h },
          { x: cell.x + h, y: cell.y - h },
          { x: cell.x + h, y: cell.y + h },
          { x: cell.x - h, y: cell.y + h },
        ]);
        const warning = cell.selected && boss.board.phase === 'warn' && boss.board.timer > 0;
        const impact = cell.selected && boss.board.phase === 'rest';
        // Rest begins exactly when the selected cells inflict their hit.
        // Remove the old red footprint immediately; an impact spark, not
        // another danger tile, communicates the already-resolved strike.
        // Each Sentinel beat starts its own warning in sentinelUpdateBoard.
        if (warning) ctx.globalAlpha = baseAlpha * warningOpacity(boss.board.timer, R.boardWarning);
        ctx.lineWidth = warning ? 2.2 : 1.1;
        ctx.strokeStyle = warning ? '#fff1a7' : '#8794a766';
        ctx.fillStyle = warning ? '#df795655' : '#536b8917';
        if (!cue) ctx.fill();
        ctx.stroke();
        if (warning) ctx.globalAlpha = baseAlpha;
        if (impact && !cue) {
          const center = screen(cell);
          ctx.strokeStyle = '#ffb078';
          ctx.lineWidth = 2.4;
          for (let j = 0; j < 4; j++) {
            const angle = (Math.PI * j) / 2;
            ctx.beginPath();
            ctx.moveTo(center.x + Math.cos(angle) * 5, center.y + Math.sin(angle) * 5);
            ctx.lineTo(center.x + Math.cos(angle) * 15, center.y + Math.sin(angle) * 11);
            ctx.stroke();
          }
        }
      }
    if (cue)
      for (const guard of game
        .zone()
        .enemies.filter((e) => e.hp > 0 && e.dressPost && e.dressPost.expires > game.s.time)) {
        const from = screen(guard),
          to = screen(guard.dressPost);
        ctx.strokeStyle = '#b8d5eb';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.setLineDash([]);
        circlePath(ctx, screen, guard.dressPost, 15);
        ctx.stroke();
      }
    for (const e of game.zone().enemies.filter((e) => pendingWarning(e.rangedAim))) {
      const p = screen(e),
        q = screen(e.rangedAim);
      if (cue) {
        ctx.globalAlpha = baseAlpha * warningOpacity(e.rangedAim.timer, e.rangedAim.total);
        ctx.strokeStyle = '#f0d092cc';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 15);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = baseAlpha;
      }
    }
    // One fine-grained presentation pass paints both the restrained interior
    // and a stable outline. The old separate full-area fill + dashed outline
    // prepared/projected the same polygon twice every permitted draw.
    if (cue) for (const e of game
      .zone()
      .enemies.filter(
        (e) =>
          visibleWarning(e) &&
          !e.telegraph?.mobileRogueCast &&
          !(e.family === 'ridge' && e.ledgerOpen),
      )) {
      const a = e.telegraph;
      // These two presentation passes use the same telegraph state within one
      // renderer draw. Reuse only that draw's exact geometry, never a later
      // gameplay tick: moving warnings must still track their live hitboxes.
      if (a.masonCall) continue;
      const frameEntry = frameWarningShapes?.get(a);
      const patches = frameEntry?.patches ?? game.attackPatches(a);
      const shapes = frameEntry?.shapes ?? warningShapes(a, patches);
      if (frameWarningShapes && !frameEntry) frameWarningShapes.set(a, { patches, shapes });
      // Rogue warnings need an identity distinct from ordinary boss attacks:
      // cool outlines for basic disruption, brighter double-width for signature.
      // Muted, coherent palette: a thin clear contour and low-alpha interior.
      // No dashed-path stipple, glow, or second geometry traversal.
      ctx.globalAlpha = baseAlpha * warningOpacity(a.timer, a.total);
      ctx.strokeStyle = a.bossHeal
        ? '#add9b7'
        : a.rogueSignature
          ? '#91d9dc'
          : a.rogueMove
            ? '#a0c7d4'
            : '#efd29b';
      ctx.fillStyle = a.bossHeal
        ? '#82b99417'
        : a.rogueSignature
          ? '#6cb9bb1a'
          : a.rogueMove
            ? '#79b4bf17'
            : '#d7a96b1c';
      ctx.lineWidth = a.rogueSignature ? 2.2 : e.type === 'boss' ? 2 : 1.7;
      const mason = a.captainProfile === 'vale-mason' && a.arenaLines;
      if (mason) {
        // Keep the full contact width visible through the last dodge frame.
        ctx.globalAlpha = baseAlpha;
        ctx.fillStyle = ['#f6b54952','#38cbed50','#cf71ff4d'][a.index];
      }
      for (const points of shapes) {
        polygon(ctx, screen, points);
        if (mason) {
          ctx.lineWidth = 3.6; ctx.strokeStyle = '#241932cb'; ctx.stroke();
          ctx.lineWidth = 1.7;
          ctx.strokeStyle = ['#ffe597','#b2faff','#f3c6ff'][a.index];
        }
        if (a.kind !== 'ring') ctx.fill();
        ctx.stroke();
      }
      ctx.globalAlpha = baseAlpha;
      if (a.wedge) {
        // A seam inside the warning shows the split. The entire disk is dangerous.
        const dx = a.radius * Math.cos(a.angle), dy = a.radius * Math.sin(a.angle);
        const p = screen({x:a.x-dx,y:a.y-dy}), q = screen({x:a.x+dx,y:a.y+dy});
        ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke();
      }
      if (a.captainProfile === 'vale-mason' && a.arenaLines) masonStone(ctx,screen,a);
      if (a.royalTerritory && a.kind === 'sector') {
        // Opposite geometry is safe from this sector strike, not from
        // all surrounding Crown soldiers or other attacks.
        // The safe sector must use the very same attack patches as the danger
        // sector. A moving target still gets a fresh cache on the next draw.
        let protectedShapes = frameWarningShapes?.get(a)?.protectedShapes;
        if (!protectedShapes) {
          protectedShapes = warningShapes({ ...a, angle: a.protectedAngle }, patches);
          const entry = frameWarningShapes?.get(a);
          if (entry) entry.protectedShapes = protectedShapes;
        }
        for (const points of protectedShapes) {
          polygon(ctx, screen, points);
          ctx.fillStyle = '#4c9f6730';
          ctx.strokeStyle = '#a9e7b0';
          ctx.lineWidth = 2;
          cue ? ctx.stroke() : ctx.fill();
        }
        if (cue) {
          const spot = screen({
            x: e.x + Math.cos(a.protectedAngle) * Math.min(115, a.radius * 0.5),
            y: e.y + Math.sin(a.protectedAngle) * Math.min(115, a.radius * 0.5),
          });
          ctx.fillStyle = '#bdf4bc';
          ctx.font = 'bold 11px system-ui';
          ctx.textAlign = 'center';
          ctx.fillText('PROTECTED SIDE', spot.x, spot.y);
        }
      }
      if (cue && a.tracking) {
        const p = screen(a);
        ctx.strokeStyle = '#f4c984';
        ctx.lineWidth = 2;
        // Below the target footprint, clear of the full attack caption above it.
        ctx.fillStyle = '#241d1af2';
        ctx.fillRect(p.x - 14, p.y + 12, 28, 22);
        ctx.strokeRect(p.x - 14, p.y + 12, 28, 22);
        ctx.fillStyle = '#fff3c8';
        ctx.font = 'bold 12px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(String(a.shotNumber) + '/' + String(a.shots), p.x, p.y + 29);
      }
    }
    for (const e of game.zone().enemies) {
      if (e.hp > 0 && !e.returning) {
        const closure =
          e.dreadClosure ||
          (pendingWarning(e.telegraph) && e.telegraph.dreadMechanic === 'closure'
            ? e.telegraph
            : null);
        if (closure) {
          if (!e.dreadClosure) ctx.globalAlpha = baseAlpha * warningOpacity(closure.timer, closure.total);
          for (const points of dreadClosureShapes(closure)) {
            polygon(ctx, screen, points);
            ctx.fillStyle = '#dd7e4650';
            ctx.strokeStyle = '#ffc28a';
            ctx.lineWidth = 2;
            cue ? ctx.stroke() : ctx.fill();
          }
          if (cue) {
            circlePath(ctx, screen, closure, closure.finalBlastRadius);
            ctx.setLineDash([3, 5]);
            ctx.strokeStyle = '#efb678';
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.globalAlpha = baseAlpha;
            for (const angle of closure.gaps) {
              const end = {
                x: closure.x + Math.cos(angle) * (closure.initialRadius + closure.width + 15),
                y: closure.y + Math.sin(angle) * (closure.initialRadius + closure.width + 15),
              };
              strokeWorld(ctx, screen, closure, end, '#aef1d5', 2);
            }
          }
          ctx.globalAlpha = baseAlpha;
        }
        for (const vapor of e.dreadVapors || []) {
          polygon(
            ctx,
            screen,
            vapor.kind === 'cone'
              ? sectorPoints(vapor, vapor.radius, vapor.angle, (vapor.angleDegrees * Math.PI) / 360)
              : circlePoints(vapor, vapor.radius),
          );
          ctx.fillStyle = vapor.slow ? '#9eaf8050' : '#df965544';
          ctx.strokeStyle = vapor.slow ? '#c7d8a1' : '#f7c293';
          ctx.lineWidth = 1.5;
          cue ? ctx.stroke() : ctx.fill();
          if (cue) {
            const p = screen(vapor);
            ctx.font = 'bold 10px system-ui';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fff0d4';
            ctx.fillText(vapor.slow ? 'ENSILING VAPOR' : 'VENTING STEAM', p.x, p.y - 12);
          }
        }
        if (cue && e.dreadFeedUntil > game.s.time) {
          const p = screen(e);
          ctx.strokeStyle = '#e9bf6c';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y - 20, 24, 28, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#fbe7b8';
          ctx.font = 'bold 10px system-ui';
          ctx.textAlign = 'center';
          ctx.fillText('FED BROOD', p.x, p.y + 18);
        }
      }
      const cordon = e.hp > 0 && !e.returning && e.cinderCordon;
      if (cordon) {
        polygon(ctx, screen, cordonPoints(cordon));
        ctx.strokeStyle = '#ffb783';
        ctx.fillStyle = '#e4683d58';
        ctx.lineWidth = 2;
        cue ? ctx.stroke() : ctx.fill();
        if (cue && cordon.warning) {
          const end = {
            x: cordon.x + Math.cos(cordon.nextGap) * (cordon.radius + cordon.width + 30),
            y: cordon.y + Math.sin(cordon.nextGap) * (cordon.radius + cordon.width + 30),
          };
          ctx.setLineDash([5, 4]);
          strokeWorld(ctx, screen, cordon, end, '#aef1d5', 3);
          ctx.setLineDash([]);
          const p = screen(end);
          const scale = ctx.getTransform?.().a || 1,
            width = (ctx.canvas?.width || 1280) / scale,
            height = (ctx.canvas?.height || 800) / scale,
            x = Math.max(56, Math.min(width - 56, p.x)),
            y = Math.max(20, Math.min(height - 12, p.y - 10));
          ctx.fillStyle = '#15271ff2';
          ctx.fillRect(x - 54, y - 14, 108, 20);
          ctx.fillStyle = '#aef1d5';
          ctx.textAlign = 'center';
          ctx.font = 'bold 11px system-ui';
          ctx.fillText('NEXT OPENING', x, y);
        }
        // The final inner blast is announced throughout the contraction.
        if (cue) {
          polygon(ctx, screen, cordonPoints({ ...cordon, radius: cordon.finalRadius }, true));
          ctx.setLineDash([3, 5]);
          ctx.strokeStyle = '#f5c48988';
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      if (e.hp > 0 && game.cinderProtection?.(e)) {
        const p = screen(e);
        ctx.strokeStyle = '#ace5c4';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 23, 28, 33, 0, 0, Math.PI * 2);
        ctx.stroke();
        if (cue) {
          ctx.fillStyle = '#d4f7df';
          ctx.font = 'bold 10px system-ui';
          ctx.textAlign = 'center';
          ctx.fillText('PROTECTED', p.x, p.y + 18);
        }
      }
      if (cue && pendingWarning(e.telegraph) && e.telegraph.cinderMechanic === 'delegation') {
        ctx.globalAlpha = baseAlpha * warningOpacity(e.telegraph.timer, e.telegraph.total);
        for (const delegate of e.telegraph.delegates || []) {
          circlePath(ctx, screen, delegate.point, 18);
          ctx.strokeStyle = '#a5d5ed';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.globalAlpha = baseAlpha;
      }
      if (cue && e.hp > 0 && !e.returning) {
        const keeper =
            e.type === 'boss' &&
            e.family === 'archive' &&
            e.emergencyStabilizationUntil > game.s.time,
          direjaw =
            e.roomCaptain &&
            e.captainProfile === 'supply-march' &&
            e.strainHardeningUntil > game.s.time;
        if (keeper || direjaw) {
          const p = screen(e),
            reduction = keeper
              ? R.marchesPassives.emergencyStabilization[e.form === 'true' ? 'true' : 'normal']
                  .reduction
              : Math.min(
                  R.marchesPassives.strainHardening.maxStacks,
                  e.strainHardeningStacks || 0,
                ) * R.marchesPassives.strainHardening.perHit;
          ctx.strokeStyle = keeper ? '#97cee9' : '#d0b477';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y - 22, 27, 31, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#18252bf2';
          ctx.fillRect(p.x - 17, p.y + 12, 34, 20);
          ctx.fillStyle = keeper ? '#d6f3ff' : '#fff0c3';
          ctx.font = 'bold 11px system-ui';
          ctx.textAlign = 'center';
          ctx.fillText(String(Math.round(reduction * 100)) + '%', p.x, p.y + 26);
        }
      }
      if (
        e.hp <= 0 ||
        e.returning ||
        !(
          e.anastylosis > 0 ||
          (pendingWarning(e.telegraph) &&
            e.telegraph.selfDefense &&
            !e.telegraph.cinderMechanic &&
            !e.telegraph.dreadMechanic)
        )
      )
        continue;
      const p = screen(e),
        active = e.anastylosis > 0;
      ctx.strokeStyle = active ? '#b7ddd5' : '#9aafbf';
      ctx.fillStyle = active ? '#81b8ad' : '#7a8d9a';
      ctx.lineWidth = 1.5;
      for (let j = 0; j < 6; j++) {
        const angle = (j * Math.PI) / 3,
          x = p.x + Math.cos(angle) * 27,
          y = p.y - 25 + Math.sin(angle) * 12;
        ctx.fillRect(x - 4, y - 5, 8, 10);
        ctx.strokeRect(x - 4, y - 5, 8, 10);
      }
    }
    if (!cue && game._masonRoots) for (const u of [game.hero, ...game.s.party]) {
      if (!game.masonRooted(u)) continue;
      polygon(ctx,screen,circlePoints(u,23,8));
      ctx.fillStyle='#64288e94'; ctx.fill();
      ctx.strokeStyle='#edd4ff'; ctx.lineWidth=2; ctx.stroke();
    }
    for (const a of game.s.hazards) {
      if (a.kind === 'paving') {
        if (!cue) for (const row of a.arenaLines) masonRow(ctx, screen, row, true);
        continue;
      }
      const kind = hazardKind(a),
        color =
          kind === 'cold'
            ? '#acebf0'
            : kind === 'spectral'
              ? '#bf94df'
              : kind === 'mire'
                ? '#b8bd77'
                : kind === 'ember'
                  ? '#ff9b61'
                  : kind === 'stone'
                    ? '#e0b587'
                    : '#ee9675';
      if (a.kind === 'ring') {
        polygon(ctx, screen, circlePoints(a, a.radius + G.ringHalfWidth));
        const inner = circlePoints(a, Math.max(0, a.radius - G.ringHalfWidth));
        inner.forEach((q, j) => {
          const p = screen(q);
          j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fillStyle = a.slowOnly ? '#8adaef35' : '#e4683d35';
        if (cue) {
          ctx.strokeStyle = a.slowOnly ? '#bceeff' : '#ffb783';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else ctx.fill('evenodd');
      } else {
        circlePath(ctx, screen, a, a.radius);
        ctx.fillStyle = color + '38';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        if (cue) ctx.stroke();
        else {
          ctx.fill();
          for (let j = 0; j < 7; j++) {
            const angle = (j * Math.PI * 2) / 7 + time * 0.35,
              r = a.radius * (0.25 + (j % 3) * 0.22),
              q = screen({ x: a.x + Math.cos(angle) * r, y: a.y + Math.sin(angle) * r });
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.4;
            if (kind === 'ember') {
              ctx.beginPath();
              ctx.moveTo(q.x - 3, q.y + 2);
              ctx.quadraticCurveTo(q.x - 4, q.y - 7, q.x + Math.sin(time * 7 + j) * 2, q.y - 12);
              ctx.quadraticCurveTo(q.x + 6, q.y - 4, q.x + 3, q.y + 2);
              ctx.fill();
            } else if (kind === 'mire') {
              ctx.beginPath();
              ctx.ellipse(q.x, q.y, 4 + Math.sin(time * 2 + j), 1.8, 0, 0, Math.PI * 2);
              ctx.stroke();
            } else if (kind === 'spectral') {
              ctx.beginPath();
              ctx.arc(q.x, q.y - 4 - Math.sin(time * 2 + j) * 4, 1.8, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.beginPath();
              ctx.moveTo(q.x - 4, q.y);
              ctx.lineTo(q.x, q.y - 4);
              ctx.lineTo(q.x + 5, q.y + 2);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }
        }
      }
    }
    if (pass === 'cue') actorCues(ctx, screen, game);
    ctx.restore();
  }
  // Authored at the preview's 128px actor height. Both rendering paths
  // paint this same geometry in the world-space combat overlay.
  const healProfiles = new Map();
  for (const [id, color] of Object.entries({
    'archer': '#ffe2a6',
    'stalker': '#d39cff',
    'wolf': '#bcf3a2',
    'skeleton': '#ffe4ad',
    'mireling': '#7affea',
    'ashbeast': '#ffad45',
    'goblin': '#ffc073',
    'wraith': '#a7ebf6',
    'reedbeast': '#bcf36a',
    'crownguard': '#ffdc77',
    'orc': '#ffb861',
    'ogre': '#ffd797',
    'supply-vale': '#a6e3ff',
    'supply-march': '#8ae4d6',
    'supply-crown': '#ff9679',
    'crypt': '#f5deaa',
    'mire': '#54efdf',
    'archive': '#87d8ff',
    'ridge': '#ffd578',
    'abyss': '#debaff',
    'hybrid': '#a8e8be'
  })) {
    const cfg = R.enemySupportHealing;
    const name = id === 'hybrid' ? 'Hybrid Recovery' : cfg.species[id] || cfg.captains[id] || cfg.bosses[id];
    healProfiles.set(name, {
      id,
      color
    });
  }
  const flight = R.enemySupportHealing.hatchling;
  healProfiles.set(flight.single, { id: 'wingman', color: '#dfb1ff' });
  healProfiles.set(flight.area, { id: 'formation', color: '#ffd58d' });
  const HealPath = typeof Path2D === 'function' ? Path2D : typeof require === 'function' ? require('@napi-rs/canvas').Path2D : null;
  function paintTreatment(c, profile, elapsed, seconds, reduced) {
    const {
        id,
        color
      } = profile,
      {
        PI,
        sin,
        cos
      } = Math,
      T = PI * 2;
    const k = x => Math.max(0, Math.min(x, 1)),
      ease = x => 1 - (1 - k(x)) ** 3;
    const u = reduced ? 1.32 : elapsed,
      beat = .5 + .5 * cos(T * (u - .14)),
      q = u % 1,
      a = ease(u / .88),
      lift = sin(T * u) * 2,
      ink = '#342f2e';
    function layer(a, f) {
      c.save();
      try {
        c.globalAlpha *= k(a);
        f();
      } finally {
        c.restore();
      }
    }
    function path(d, col, w) {
      let p = new HealPath(d);
      if (w) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke(p);
      } else {
        c.fillStyle = col;
        c.fill(p);
      }
    }
    function oval(x, y, r, h, col, w) {
      c.beginPath();
      c.ellipse(x, y, r, h, 0, 0, T);
      if (w) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke();
      } else {
        c.fillStyle = col;
        c.fill();
      }
    }
    function glow(x, y, r, col) {
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + '00');
      oval(x, y, r, r, g);
    }
    function line(d, a, b, w) {
      path(d, a, w + 2.4);
      path(d, b, w);
    }
    function glint(x, y, r) {
      layer(1, () => {
        c.translate(x, y);
        c.scale(r, r);
        path('M0 -1.5 Q.1 -.1 1 0 Q.1 .1 0 1.5 Q-.1 .1 -1 0 Q-.1 -.1 0 -1.5', '#fffde0');
      });
    }
    function at(x, y, r, z, f) {
      layer(1, () => {
        c.translate(x, y);
        c.rotate(r);
        c.scale(z, z);
        f();
      });
    }
    function mirror(f) {
      for (let s of [-1, 1]) layer(1, () => {
        c.scale(s, 1);
        f(s);
      });
    }
    function shape(d, b, h = ink, w = 1.7) {
      path(d, h, w * 2);
      path(d, b);
    }
    function gem(x, y, r, b) {
      oval(x, y, r + 1, r + 1, ink);
      oval(x, y, r, r, b);
      oval(x - 1, y - 1, r * .45, r * .45, '#fff9cf');
    }
    layer(k(seconds * 3) * (.25 + .35 * beat), () => {
      glow(0, 6, 58, color + '97');
      oval(0, 42, 35, 13, color, 1.3);
    });
    const alpha = reduced ? .78 : k(u * 5) * (1 - k((u - 1.4) / .78) * (.73 - .3 * beat));
    layer(alpha * k(seconds * 3), () => {
      switch (id) {
        case 'archer':
          {
            for (let i = 0; i < 4; i++) {
              let a = k((u - .22 * i) / .35),
                h = 9 - i * 8;
              layer(k(a * 6), () => {
                if (i % 2) c.scale(-1, 1);
                c.rotate(i % 2 ? .18 : .24);
                let d = 'M-48 ' + (h - 9) + ' Q-13 ' + (h + 13) + ' 47 ' + (h - 3);
                c.setLineDash([102 * a, 150]);
                c.lineCap = 'butt';
                line(d, '#644329', '#d3ae74', 11);
                path(d, '#fff1cb', 8);
                c.translate(0, -2.5);
                path(d, '#fffdf1', 1.4);
                if (a < 1) {
                  let x = -48 + 95 * a;
                  oval(x, h, 8, 10, '#825933');
                  oval(x, h, 6, 8, '#fff1c3');
                  oval(x, h, 3, 4, '#aa7b48');
                }
              });
            }
            if (u > 1) layer(beat, () => {
              glint(-31 + 63 * ((u - 1) % 1), -11, 5);
            });
            break;
          }
        case 'stalker':
          {
            let g = 13 * (1 - ease((u - .55) / 1.1)) + 2;
            path('M0 -31 Q' + -2 * g + ' -5 0 23 Q' + 2 * g + ' -1 0 -31', '#291837');
            for (let i = 0; i < 7; i++) {
              let a = k((u - .11 * i) / .17),
                s = i % 2 ? -1 : 1,
                y = 18 - i * 6,
                h = g * sin((i + 1) * PI / 9) + 8;
              layer(k(5 * a), () => {
                let d = 'M' + -s * h + ' ' + y + ' q' + s * h * a + ' ' + (-a * 4 - 12 * sin(a * PI)) + ' ' + s * h * 2 * a + ' ' + -6 * a;
                line(d, '#331641', '#dbabff', 2.6);
                if (a < 1) glint(-s * h + 2 * s * h * a, y - 6 * a, 6);
              });
            }
            glow(0, 14 - 40 * (u % 1), 16, '#e5afffad');
            glint(0, 14 - 40 * (u % 1), 4);
            break;
          }
        case 'wolf':
          {
            for (let i = 0; i < 3; i++) {
              let a = (u + i / 3) % 1;
              layer((1 - a) * .85, () => {
                for (let s of [-1, 1]) layer(1, () => {
                  c.scale(s, 1);
                  c.translate(27 + 50 * a, 0);
                  path('M0 -36 Q33 -4 0 25 Q22 -4 0 -36', '#dbffb3');
                });
              });
            }
            glow(0, -3, 45, '#ccffaf77');
            for (let i = 0; i < 3; i++) {
              let a = (u + i / 3) % 1;
              layer(sin(a * PI) * .86, () => {
                let y = 22 - 56 * a;
                path('M-42 ' + y + ' q42 ' + (30 - 45 * a) + ' 84 0', '#e3ffbf', 3 * (1 - a) + 1);
              });
            }
            break;
          }
        case 'skeleton':
          {
            for (let s of [-1, 1]) layer(1, () => {
              c.scale(s, 1);
              for (let i = 0; i < 4; i++) {
                let a = ease((u - i * .15) / .58);
                layer(a, () => {
                  c.translate((1 - a) * 49 + beat * 2, 0);
                  let y = 14 - i * 10;
                  let d = 'M3 ' + y + ' C24 ' + (y + 6) + ' ' + (43 + i) + ' ' + (y - 7) + ' ' + (30 + i * 3) + ' ' + (y - 14);
                  line(d, '#603f30', '#ead19b', 6);
                  c.translate(0, -1);
                  path(d, '#fff7d7', 2.6);
                });
              }
            });
            layer(ease(u - .6), () => {
              line('M0 -22 L0 15', '#653f2d', '#fff0c5', 5);
              glint(0, -16 + 29 * (u % 1), 5);
            });
            break;
          }
        case 'mireling':
          {
            for (let i = 0; i < 2; i++) {
              let a = (u + i * .5) % 1;
              layer(1 - a, () => {
                oval(0, 43, 32 + a * 42, 11 + a * 14, '#9efded', 2);
              });
            }
            for (let s of [-1, 1]) layer(1, () => {
              c.scale(s, 1);
              c.translate(0, beat * 6);
              c.scale(1, ease(u / .55));
              let d = 'M-3 36 C35 27 69 8 44 -28 Q51 -13 34 -8 Q43 -7 40 0 Q20 19 -3 36';
              line(d, '#215b54', '#50b9aa', 1);
              path(d, '#51beadc9');
              path('M-3 36 C35 27 69 8 44 -28', '#c3fff0', 3);
              for (let i = 0; i < 4; i++) {
                let a = (u + .23 * i) % 1;
                layer(sin(a * PI), () => {
                  oval(39 + 13 * sin(a * 4 + i), 12 - 65 * a, 4, 5, '#6ed9c8');
                  oval(38 + 13 * sin(a * 4 + i), 10 - 65 * a, 1.6, 2, '#e6fff4');
                });
              }
            });
            path('M-42 12 Q0 37 42 12 Q10 48 -42 12', '#b4ffee');
            break;
          }
        case 'ashbeast':
          {
            glow(0, 0, 54, '#ff7200ca');
            for (let i = 0; i < 13; i++) {
              let a = (i * .37 + u * 1.33) % 1;
              layer(sin(a * PI), () => {
                let x = sin(i * 5) * 43 * a;
                oval(x, 10 - 54 * a, 1.7, 3, '#ffe475');
              });
            }
            c.scale(.87 + .2 * beat, .87 + .2 * beat);
            for (let i = 0; i < 3; i++) {
              let w = sin(u * 9 + i) * 9;
              let d = 'M0 17 Q-33 11 -17 -19 Q-16 -8 -10 -9 Q-2 -15 ' + w + ' -41 Q16 -24 13 -10 Q19 -13 20 -20 Q27 13 0 17';
              path(d, ['#b6421a', '#ff9422', '#fff5a6'][i]);
              c.translate(0, 6);
              c.scale(.7, .66);
            }
            break;
          }
        case 'goblin':
          {
            for (let i = 0; i < 3; i++) {
              let v = ease((u - i * .16) / .56);
              layer(v, () => at((i - 1) * (17 + 49 * (1 - v)), 7 - i % 2 * 15 - 26 * (1 - v), [.45, -.18, -.49][i] + (1 - v) * 2, .92, () => {
                shape('M-17 -10 L-8 -15 13 -13 18 -5 15 13 -9 15 -18 7Z', ['#b66e3d', '#e3bd75', '#ac7345'][i]);
                path('M-12 -7 L9 -9 12 7 -11 10Z', '#ffdfa9', 1.3);
                for (let r = -1; r <= 1; r++) path('M' + (r * 8 - 2) + ' 5 l3 -9', '#75412f', 2);
              }));
            }
            layer(beat, () => glint(12, -14, 5));
            break;
          }
        case 'wraith':
          {
            for (let i = 0; i < 3; i++) {
              let v = (u * .85 + i / 3) % 1;
              layer(sin(v * PI) * .82, () => {
                mirror(() => {
                  let x = 5 + (1 - v) * 55;
                  let d = 'M' + x + ' -33 q-24 25 0 57 Q' + (x - 43) + ' -6 ' + x + ' -33';
                  shape(d, i % 2 ? '#b6f8ff' : '#ada1ff', '#384565', 1);
                });
              });
            }
            glow(0, 0, 33, '#8fffffb8');
            glint(0, 0, 3 + beat * 6);
            break;
          }
        case 'reedbeast':
          {
            mirror(s => {
              for (let i = 0; i < 3; i++) {
                let v = ease((u - .14 * i) / .6);
                at(5 + 11 * i, 14 - i * 6, 1.04 - i * .55, v * (1 - .14 * i), () => {
                  shape('M0 0 Q-14 -21 5 -35 Q21 -9 0 0', '#78aa43', '#284a28');
                  path('M0 0 Q11 -15 5 -35 Q21 -9 0 0', '#c9ed71');
                  path('M0 0 L5 -27', '#365e3d', 1.3);
                });
              }
            });
            for (let i = 0; i < 5; i++) {
              let v = (u * .79 + i * .2) % 1;
              layer(sin(v * PI), () => gem(37 * sin(i * 7 + 1) * v, 10 - v * 44, 3.2, '#ffb336'));
            }
            break;
          }
        case 'crownguard':
          {
            mirror(() => {
              let v = ease(u / .73);
              at(43 * (1 - v), 0, 0, 1, () => {
                shape('M0 4 Q25 4 44 -19 L41 -1 Q30 15 0 16', '#304e8b', '#312738');
                path('M0 5 Q25 5 44 -18 M0 15 Q28 15 41 -2', '#ffd879', 2.2);
                path('M12 6 L17 10 21 3', '#f8c770', 1.6);
              });
            });
            at(0, 6, 0, ease((u - .4) / .42), () => {
              shape('M-12 -11 L-5 -5 0 -16 6 -5 12 -11 9 5 -9 5Z', '#fdd36c');
              gem(0, 0, 3, '#4486b5');
              glint(0, -13, beat * 5);
            });
            break;
          }
        case 'orc':
          {
            mirror(s => {
              let v = ease(u / .65),
                w = sin(7 * u + s) * 6;
              at(0, 8, -.06 * beat, v, () => {
                let d = 'M0 0 Q15 -18 27 -14 T52 ' + (-23 + w) + ' L46 ' + (-8 + w) + ' 53 ' + (-3 + w) + ' Q36 5 24 0 Q13 0 0 14Z';
                shape(d, '#b03f2d', '#562c25');
                path('M0 1 Q15 -17 27 -13 T51 ' + (-22 + w), '#ffcb76', 2.5);
                path('M15 -5 L21 -11 19 0Z M26 -10 L34 -9 28 -2Z', '#ffd07a');
                path('M38 -11 L46 ' + (-14 + w) + ' 39 -3Z', '#752b2b');
              });
            });
            for (let i = 0; i < 4; i++) {
              let v = (u * .94 + i * .25) % 1;
              layer(sin(v * PI), () => {
                let x = (i - 1.5) * 10;
                path('M' + x + ' ' + (7 - 38 * v) + ' l4 -9', '#ffc67c', 2);
              });
            }
            break;
          }
        case 'ogre':
          {
            let g = 21 * (1 - ease((u - .1) / .9));
            mirror(s => at(g - 4, 0, .035 * s, 1, () => {
              shape('M0 -18 L18 -15 36 -5 30 11 13 18 0 15 6 6 -1 0 4 -7Z', '#827566');
              path('M0 -18 L18 -15 36 -5 20 -8 5 -7Z', '#cbbba1');
              path('M30 11 L13 18 0 15 6 6 18 10Z', '#5d5148');
              path('M14 -10 L19 -1 27 0 M19 -1 L13 5', '#453e39', 1.8);
              path('M0 -18 L4 -7 -1 0 6 6 0 15', '#ffc464', 2.4);
            }));
            glow(0, 0, 29, '#ffce6399');
            glint(0, -15 + 28 * q, beat * 5);
            break;
          }
        case 'supply-vale':
          {
            for (let i = 0; i < 3; i++) {
              let v = ease((u - .2 * i) / .55),
                s = i % 2 ? -1 : 1;
              layer(v, () => at(s * (1 - v) * 60, 14 - i * 12, s * (1 - v), 1 - i * .06, () => {
                shape('M-31 -5 L-20 -12 25 -9 32 0 18 9 -18 8Z', '#50657c');
                path('M-30 -5 L-20 -11 24 -8 14 -3 -29 0Z', '#bddee1');
                path('M-25 3 L15 6 28 -1', '#85abbc', 2);
                for (let x of [-20, 19]) gem(x, 0, 2.8, '#da923e');
              }));
            }
            for (let i = 0; i < 5; i++) {
              let v = (u * 1.6 + i * .2) % 1;
              layer(sin(PI * v), () => glint((i % 2 ? 1 : -1) * (20 + 22 * v), -12 - 14 * v + 6 * i, 4));
            }
            break;
          }
        case 'supply-march':
          {
            for (let i = 0; i < 3; i++) {
              let v = (u * .87 + i / 3) % 1;
              layer(sin(PI * v), () => {
                let y = 37 - 45 * v;
                oval(0, y, 46 - 17 * v, 10, '#754d35', 6);
                oval(0, y - 2, 46 - 17 * v, 10, '#e3ac6e', 3);
                oval(0, y - 5, 45 - 17 * v, 10, '#9af4e7', 2);
                for (let m = 0; m < 4; m++) oval(40 * sin(m * 7 + v * 3), y - 10 - 10 * cos(m), 3, 2, '#e8c798');
              });
            }
            break;
          }
        case 'supply-crown':
          {
            mirror(() => {
              for (let i = 0; i < 4; i++) {
                let v = ease((u - .13 * i) / .6);
                at(2 + beat * (4 - i) + (1 - v) * 42, 16 - i * 8, 0, v, () => {
                  shape('M0 0 Q18 -18 39 -9 L32 -2 Q19 -7 0 9Z', '#ae5546');
                  path('M1 0 Q17 -16 38 -9', '#ffb67b', 2.5);
                });
              }
            });
            layer(a, () => {
              shape('M0 -21 L10 -4 0 15 -10 -4Z', '#8c4276');
              path('M0 -21 L0 2 -9 -4Z', '#ffb5ac');
              glint(0, -5, beat * 6);
            });
            break;
          }
        case 'crypt':
          {
            for (let i = 0; i < 4; i++) {
              let v = ease((u - i * .15) / .73);
              mirror(s => {
                layer(v, () => at((1 - v) * 45, 15 - i * 9, (1 - v) * s * .8, 1, () => {
                  let d = 'M1 1 Q' + (28 + i * 6) + ' 8 ' + (21 + i * 5) + ' -8';
                  line(d, '#4b392e', '#f5d59d', 5);
                  path(d, '#fff9da', 1.6);
                }));
              });
            }
            for (let i = 0; i < 5; i++) {
              let v = ease((u - .38 - i * .09) / .53);
              layer(v, () => at(0, 18 - 9 * i - 40 * (1 - v), 0, v, () => {
                shape('M-6 -3 L1 -5 6 -3 5 3 0 4 -5 3Z', '#fff2ce', '#794f36', 1);
              }));
            }
            glow(0, 0, 33, '#ffdf905c');
            glint(0, 17 - 39 * q, beat * 6);
            break;
          }
        case 'mire':
          {
            for (let i = 0; i < 3; i++) {
              let v = (u * .61 + i / 3) % 1;
              layer(sin(v * PI), () => {
                let y = 42 - 44 * v;
                at(0, y, 0, 1, () => {
                  let d = 'M-49 -1 Q-26 12 0 -5 T49 -2 Q26 -11 0 7 T-49 -1';
                  shape(d, '#38acb3', '#205463');
                  path('M-49 -1 Q-26 12 0 -5 T49 -2', '#b5fff4', 2);
                  oval(27 * cos(v * T), 6 * sin(v * T), 4, 2, '#c4ffef');
                });
              });
            }
            oval(0, 39, 54, 13, '#8cfdea', 2);
            break;
          }
        case 'archive':
          {
            mirror(() => {
              for (let i = 0; i < 4; i++) {
                let v = ease((u - .1 * i) / .65);
                layer(v, () => at((1 - v) * 38, 8, 0, v, () => {
                  c.rotate(-.14 * i + .1 * beat);
                  c.scale(.8 + .2 * cos(5 * u - i * .8), 1);
                  shape('M0 0 Q12 -9 32 -6 L32 -30 Q12 -32 0 -22Z', i ? '#eddfaf' : '#313e69', '#372a23', 1.2);
                  path('M5 -16 Q16 -23 26 -22 M5 -10 Q16 -17 26 -16', '#877656', 1);
                }));
              }
            });
            layer(k(u * 2), () => {
              line('M0 14 L0 -18', '#2b3446', '#69e7ff', 3);
              glint(0, -18 + 32 * q, 6);
            });
            break;
          }
        case 'ridge':
          {
            mirror(() => {
              let v = ease(u / .9);
              at((1 - v) * 50, lift, 0, 1, () => {
                let d = 'M0 16 Q29 16 48 -25';
                line(d, '#4c3021', '#dfae59', 7);
                path(d, '#73532b', 1.6);
                for (let i = 0; i < 5; i++) {
                  let x = i * 8,
                    y = 16 - x * x / 60;
                  path('M' + x + ' ' + (y - 4) + ' l5 5', '#fff0a9', 2);
                }
              });
            });
            at(0, 13 + lift, 0, ease((u - .36) / .6), () => {
              shape('M-10 -8 H10 V9 H-10Z', '#ac6c31');
              path('M-9 -7 L9 8 M-9 8 L9 -7', '#fcd782', 3);
              glint(7, -6, beat * 4);
            });
            break;
          }
        case 'abyss':
          {
            mirror(() => {
              at(0, 18, -.23 * beat + .12, a, () => {
                shape('M0 0 Q14 -40 57 -46 Q40 -26 54 -15 Q31 -20 34 -5 Q14 -14 0 0', '#8d5aa8', '#392445');
                path('M1 0 Q15 -39 57 -46 M16 -26 Q31 -29 52 -16 M16 -26 L33 -6', '#f0c5ff', 2);
                path('M16 -26 Q28 -36 53 -44 Q29 -31 16 -26', '#ffdfed');
              });
            });
            glint(0, 16, 4 + beat * 4);
            break;
          }
        case 'wingman':
        case 'formation': {
          const group = id === 'formation';
          glow(0, 0, 45, group ? '#ffc07690' : '#c78af890');
          mirror(() => {
            at(0, lift, -.18 * beat, 1, () => {
              shape('M4 2 Q19 -18 45 -22 Q39 -13 36 -5 Q27 -9 25 2 Q15 -2 9 9 Z', color);
              line('M6 2 Q19 -12 44 -21', ink, '#fff5c4', 2);
            });
          });
          gem(0, 3, 6, color);
          if (group) for (const x of [-19,19]) gem(x, 16, 4, color);
          break;
        }
        case 'hybrid':
          {
            for (let i = 0; i < 2; i++) {
              let v = (u * .74 + i * .5) % 1;
              layer(sin(v * PI), () => {
                mirror(() => {
                  at(43 * (1 - v), 19 - 38 * v, v * .7, 1, () => {
                    let d = 'M-5 0 Q2 -14 23 -14 Q18 -1 -5 0';
                    shape(d, i ? '#94d7a9' : '#b5dfa2', '#344635', 1.2);
                    path('M-5 0 L17 -11', '#edf7a8', 1.6);
                  });
                });
              });
            }
            glow(0, -3, 39, '#aff4b7aa');
            glint(0, -3, beat * 6);
            break;
          }
      }
    });
  }

  // A receipt owns only the short announcement. Treatment time belongs to
  // the patient and may differ even among recipients of one captain cast.
  const treatmentArt = new WeakMap();
  const spanishHealNames = {
    wolf: 'Aullido de la manada', goblin: 'Cataplasma improvisada', skeleton: 'Unión ósea',
    wraith: 'Eco reparador', stalker: 'Sutura sombría', mireling: 'Bálsamo del pantano',
    reedbeast: 'Brote de savia', archer: 'Vendaje de campaña', crownguard: 'Triaje real',
    ashbeast: 'Corazón de brasa', orc: 'Llamada del clan', ogre: 'Ungüento de piedra',
    'supply-vale': 'Chatarra al rescate', 'supply-march': 'Pulso de cieno',
    'supply-crown': 'Injerto', crypt: 'Reconstitución', mire: 'Caudal de base',
    archive: 'Reencuadernación', ridge: 'Rescate', abyss: 'Auxilio alado',
    hybrid: 'Recuperación híbrida', wingman: 'Compañero de vuelo', formation: 'Recuperación en formación',
  };

  function enemySupportHeal(ctx, screen, f, caster, height) {
    const profile = healProfiles.get(f.skill);
    if (!profile || !caster || caster.hp <= 0) return;
    const p = screen(caster), h = height(caster);
    const label = root.document?.documentElement?.lang?.startsWith('es')
      ? spanishHealNames[profile.id] : f.skill;
    const scale = ctx.getTransform?.().a || 1;
    const w = (ctx.canvas?.width || 1280) / scale, bottom = (ctx.canvas?.height || 800) / scale;
    if (p.x < -15 || p.x > w + 15 || p.y < 0 || p.y > bottom + h) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, f.life * 4);
    const y = p.y - h * .43, radius = Math.max(19, h * .42);
    const light = ctx.createRadialGradient(p.x, y, 0, p.x, y, radius);
    light.addColorStop(0, profile.color + '98');
    light.addColorStop(1, profile.color + '00');
    ctx.fillStyle = light;
    ctx.fillRect(p.x - radius, y - radius, radius * 2, radius * 2);
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#24211c';
    ctx.fillStyle = '#fff1cb';
    const half = Math.min(w / 2, ctx.measureText(label).width / 2 + 4);
    const x = Math.max(half, Math.min(w - half, p.x));
    const above = p.y - h - 32;
    const top = (caster.type === 'boss' || caster.captain || caster.roomCaptain || above < 14)
      && p.y + 31 < bottom ? p.y + 28 : Math.max(14, above);
    ctx.strokeText(label, x, top);
    ctx.fillText(label, x, top);
    ctx.restore();
  }

  function enemySupportStatus(ctx, screen, game, reduced = false, height = () => 54) {
    let visible = 0;
    const scale = ctx.getTransform?.().a || 1;
    const right = (ctx.canvas?.width || 1280) / scale, bottom = (ctx.canvas?.height || 800) / scale;
    function show(u, treatment) {
      if (!treatment || !(treatment.seconds > 0) || !Number.isFinite(treatment.seconds) ||
          !(treatment.remaining > 0) || !(u.hp > 0) || u.active === false || visible >= 32) return;
      let art = treatmentArt.get(treatment);
      if (!art) {
        const profile = healProfiles.get(treatment.skill);
        if (!profile) return;
        art = { profile, duration: treatment.seconds };
        treatmentArt.set(treatment, art);
      }
      const p = screen(u);
      if (p.x < -65 || p.x > right + 65 || p.y < -30 || p.y > bottom + 180) return;
      visible++;
      const size = Math.min(1, Math.max(.43, height(u) / 128));
      ctx.save();
      try {
        ctx.translate(p.x, p.y - 35 * size);
        ctx.scale(size, size);
        ctx.lineCap = ctx.lineJoin = 'round';
        paintTreatment(ctx, art.profile, Math.max(.025, art.duration - treatment.seconds),
          treatment.seconds, reduced);
      } finally {
        ctx.restore();
      }
    }
    function ally(u) {
      if (!u?.supportEffects) return;
      for (const effect of u.supportEffects)
        if (!effect.lingering && treatmentArt.has(effect)) show(u, effect);
    }
    ally(game.hero);
    for (const u of game.s.party) ally(u);
    if (game.peace) return;
    for (const u of game.zone().enemies) {
      if (visible >= 32) break;
      // One readable silhouette per actor. Other clocks keep advancing.
      const effect = u.supportHeal || u.areaHeal || u.hybridSelfHeal;
      if (effect && game.enemyHealingActor?.(u)) show(u, effect);
    }
  }
  // Animation progress stays fixed under reduced motion. Opacity still follows lifetime.
  function recoveryFeedback(c, point, arrival, t, opacity, reduced) {
    c.save();
    c.translate(point.x, point.y);
    const fade = Math.min(1, opacity * 2),
      out = 1 - (1 - t) ** 3,
      turn = Math.PI * 2;
    function oval(x, y, w, h, col) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, turn);
      c.fill();
    }
    function glow(x, y, r, col) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col + 'aa');
      g.addColorStop(1, col + '00');
      oval(x, y, r, r, g);
    }
    if (!arrival) {
      c.save();
      c.translate(0, 6);
      c.scale(1, .35);
      c.globalAlpha = fade;
      glow(0, 0, 32, '#56ce8b');
      for (let k = 0; k < 3; k++) {
        c.rotate(turn / 3);
        const a = .08 + out * .55;
        for (const [w, color] of [[4, '#194638'], [2.5, '#56ce8b'], [1, '#e7ffd3']]) {
          c.lineCap = 'round';
          c.strokeStyle = color;
          c.lineWidth = w;
          c.beginPath();
          c.arc(0, 0, 15 + 9 * out, a, a + 1.77);
          c.stroke();
        }
      }
      c.restore();
      for (let j = 0; j < 3; j++) {
        const u = Math.min(1, Math.max(0, (t - j * .09) * 1.26)),
          x = [-21, 21, -10][j] * (1 - .18 * u),
          y = 4 - (1 - (1 - u) ** 1.5) * [38, 32, 21][j];
        c.save();
        c.translate(x, y);
        c.globalAlpha = Math.sin(u * Math.PI) ** .52 * (reduced ? fade : 1);
        glow(0, 0, 11, '#75ff99');
        const s = (j === 2 ? .75 : 1) * (.82 + .2 * Math.sin(u * Math.PI));
        c.scale(s, s);
        for (const [w, h, col] of [[2.4, 5.6, '#133f33'], [1.55, 4.75, '#7cec99'], [.85, 3.9, '#f7ffda']]) {
          c.fillStyle = col;
          c.fillRect(-w, -h, 2 * w, 2 * h);
          c.fillRect(-h, -w, 2 * h, 2 * w);
        }
        c.restore();
      }
    } else {
      for (let j = 0; j < 12; j++) {
        const a = j * 2.4,
          r = 8 + out * (13 + j % 5 * 3.6),
          x = Math.cos(a) * r,
          y = 7 + Math.sin(a) * r * .27 - Math.sin(Math.PI * t) * (2 + j % 4),
          size = (4 + j % 4) * (.6 + .51 * out);
        c.save();
        c.translate(x, y);
        c.scale(1.28, .68);
        c.globalAlpha = fade * .56;
        glow(0, 0, size + 3, '#966644');
        glow(0, -2, size + 1, '#f1d49a');
        c.restore();
        if (j % 2 === 0) {
          const h = 4 * Math.sin(Math.PI * t) * (j % 3 + 1);
          c.save();
          c.globalAlpha = fade;
          c.translate(x * 1.12, y - h);
          c.rotate(a + t * 4);
          oval(0, 0, 1.85, 1.2, '#79533e');
          oval(.3, -.3, 1.55, .75, '#edd49e');
          c.restore();
        }
      }
    }
    c.restore();
  }

  // Only the existing cue owner calls this painter. No second impact queue.
  function combatFeedback(c, kind, p, remaining, reduced, height = 0, angle = 0) {
    if (!(remaining > 0)) return;
    const fade = Math.min(1, remaining),
      t = reduced ? .35 : 1 - fade,
      v = 1 - (1 - t) ** 3,
      ink = '#202631',
      gold = '#f7c56c',
      white = '#fff8d6',
      pi = Math.PI;
    c.save();
    c.translate(p.x, p.y);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    function poly(col, a, edge, w = 1) {
      c.beginPath();
      for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      if (edge) {
        c.lineWidth = w;
        c.strokeStyle = edge;
        c.stroke();
      }
    }
    function ray(x, y, a, len, w, col) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      poly(col, [0, 0, len * .34, w, len, 0, len * .34, -w]);
      c.restore();
    }
    function halo(col, r) {
      let g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + '00');
      c.fillStyle = g;
      c.fillRect(-r, -r, 2 * r, 2 * r);
    }
    function line(a, col, w) {
      c.beginPath();
      for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
    if (kind === 'critical') {
      // The renderer anchors the badge above the actor and clamps it to the viewport.
      c.globalAlpha = Math.min(1, fade * 3.5);
      const k = 1 + .16 * Math.sin(Math.min(t * 5, 1) * pi);
      c.scale(k, k);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        let x = 5 + v * 2;
        poly('#a85830', [x, -2, x + 8, -5, x + 5, 0, x + 1, 2], ink, 1.5);
        poly('#ffdc83', [x, -2, x + 8, -5, x + 3, -1, x, 0]);
        c.restore();
      }
      poly(ink, [0, -12, 8, 0, 0, 12, -8, 0], '#222821', 2);
      poly('#943a25', [0, -10, 6.3, 0, 0, 10, -6.3, 0], gold, 1.6);
      poly('#ea6e36', [0, -9, 0, 1, -5.6, 0]);
      poly('#c3542c', [0, 1, 5.6, 0, 0, 9]);
      poly(white, [-1.6, -5, 1.6, -5, .85, 1, -.85, 1]);
      poly(white, [0, 2, 1.55, 3.6, 0, 5.4, -1.55, 3.6]);
      if (!reduced && t < .38) {
        c.globalAlpha = 1 - t / .38;
        line([-4, -4, 0, -10, 4, -4], white, 1.35);
      }
    } else if (kind === 'interrupted') {
      const y = -height - 21 - v * 3;
      c.globalAlpha = Math.min(1, fade * 3.2);
      c.textAlign = 'center';
      c.font = 'bold 11px system-ui';
      c.strokeStyle = ink;
      c.lineWidth = 3.2;
      const label = root.document?.documentElement?.lang?.startsWith('es') ? 'Interrumpida' : 'Interrupted';
      c.strokeText(label, 0, y);
      c.fillStyle = '#ffdda9';
      c.fillText(label, 0, y);
      c.translate(0, -24);
      for (let s of [-1, 1]) {
        c.save();
        c.scale(s, s);
        c.translate(12 + v * 11, 0);
        c.rotate(.14 + v * .31);
        c.fillStyle = '#cf5d39';
        c.strokeStyle = '#562e2a';
        c.lineWidth = 1.25;
        c.beginPath();
        c.moveTo(-2, -16);
        c.quadraticCurveTo(10, -9, 10, -2);
        c.lineTo(6, 1);
        c.lineTo(8, 4);
        c.quadraticCurveTo(5, 11, -2, 15);
        c.quadraticCurveTo(10, 0, -2, -16);
        c.closePath();
        c.stroke();
        c.fill();
        c.beginPath();
        c.moveTo(-2, -16);
        c.quadraticCurveTo(10, -9, 10, -2);
        c.strokeStyle = '#ffdf97';
        c.lineWidth = 1.65;
        c.stroke();
        ray(5, -11 - v * 7, -1, 6 * (1 - t), 1.5, '#ffc47a');
        ray(12 + v * 2, -3, .2, 5, 1.3, '#ff9354');
        c.restore();
      }
    } else if (kind === 'sword') {
      c.translate(0, -13);
      c.globalAlpha = fade ** .65;
      halo('#ffc463bc', 18);
      for (const [a, l, w] of [[-.92, 32, 2.4], [2.2, 22, 1.6], [-.24, 17, 1.3], [.63, 22, 1.5], [3.9, 18, 1.2]]) {
        const d = l * .72 * v;
        c.save();
        c.rotate(a);
        c.translate(d, 0);
        ray(0, 0, 0, l * (1 - v * .68), w, '#eb923c');
        ray(0, 0, 0, l * (1 - v * .66), w * .56, white);
        c.restore();
      }
      c.rotate(-.92);
      poly(white, [-18 * (1 - t), 0, -3, -2, 0, -6, 2, -2, 20 * (1 - t), 0, 3, 2, 0, 6, -2, 2]);
    } else if (kind === 'arrow') {
      c.rotate(angle);
      c.globalAlpha = Math.min(1, fade * 1.75);
      halo('#ffd97491', 13 * (1 - t));
      for (const [a, r, len] of [[-2.36, 25, 10], [2.65, 22, 8], [-2.93, 18, 6], [2.06, 14, 5]]) {
        c.save();
        c.rotate(a);
        c.translate(r * v, 0);
        c.rotate((t - .1) * .9);
        const l = len * (1 - .62 * t);
        poly('#dca35a', [-l, 0, 1, -1.8, 3, 0, 0, 1.4], '#673c20', .65);
        poly('#ffe9af', [-l, 0, 1, -1.8, 3, 0]);
        c.restore();
      }
      if (t < .6) {
        c.globalAlpha = (1 - t / .6) * (reduced ? fade : 1);
        poly('#ffefb7', [-19, 0, -1, -1.5, 0, -8, 2, -1, 9, 0, 2, 1, 0, 8, -1, 1.5]);
      }
    } else if (kind === 'water') {
      c.globalAlpha = fade ** .68;
      halo('#61efe3d0', 20);
      for (let j = 0; j < 3; j++) {
        c.save();
        c.rotate(j * 2 * pi / 3 + v * .95);
        let r = 5 + v * 17;
        c.beginPath();
        c.moveTo(r, -3);
        c.quadraticCurveTo(r, 9, r * .2, r);
        c.quadraticCurveTo(r + 4, 10, r + 2, 1);
        c.closePath();
        c.fillStyle = '#8de0df';
        c.fill();
        c.beginPath();
        c.arc(0, 0, r, .05, 1.03);
        c.strokeStyle = '#dbfff3';
        c.lineWidth = 1.45;
        c.stroke();
        c.beginPath();
        c.ellipse(r + 4, -5, 1.75, 3.4, .43, 0, 2 * pi);
        c.fillStyle = '#b6f5ec';
        c.fill();
        c.restore();
      }
      c.rotate(-.22);
      c.scale(1 - t, 1 - t);
      poly('#effff1', [0, -11, 2, -2, 9, 0, 2, 2, 0, 11, -2, 2, -9, 0, -2, -2]);
    }
    c.restore();
  }
  function chargeInterrupted(ctx, screen, f, actor = f, height = 54, reduced = false) {
    combatFeedback(ctx, 'interrupted', screen(actor), f.life / f.max, reduced, height);
  }
  function queue(events, game, current = [], observer = null) {
    const art =
      root.PrototypeEnemyVfxArt ||
      (typeof require === 'function' ? require('./enemy-vfx-art.js') : null);
    const next = art
        ? art.queue(
            events,
            game,
            current.filter((f) => f.life > 0),
          )
        : current.filter((f) => f.life > 0),
      contacts = new Set(
        events.filter((e) => e.type === 'projectileImpact').map((e) => e.x + ':' + e.y),
      ),
      push = (e, type, duration, priority) =>
        next.push({ ...e, type, life: duration, max: duration, priority });
    const heroArt =
      root.PrototypeHeroPresentation ||
      (typeof require === 'function' ? require('./hero-presentation.js') : null);
    // A flight sample replaces the previous silhouette, including samples
    // left from the outbound leg or an earlier launch in this same frame.
    heroArt?.queue(events, (e, type, duration, priority) => {
      if (e.type === 'heroHawk' && e.phase !== 'retaliation') {
        for (let i = next.length - 1; i >= 0; i--)
          if (next[i].stage?.startsWith('skill1-hawk-') && next[i].phase !== 'retaliation') next.splice(i, 1);
      }
      push(e, type, duration, priority);
    });
    for (const e of events) {
      if (heroArt?.owns(e)) continue;
      if (e.type === 'mohs' && e.zone === game.zoneId) {
        push(e, 'mohs', 0.46, 2);
        continue;
      }
      if (e.type === 'hit' && Number.isFinite(e.x) &&
          (e.soldierSword || !contacts.has(e.x + ':' + e.y)))
        push(e, 'impact', 0.2, 1);
      else if (
        e.type === 'projectileImpact' &&
        Number.isFinite(e.x) &&
        // Water Jet has a physical petSkill impact. Only its basic uses the splash.
        !(e.actor === 'companion' && e.petFamily === 'archive' && e.petSkillSlot &&
          events.some(other => other.type === 'petSkill' && other.stage === 'impact' &&
            other.source === e.source && other.slot === e.petSkillSlot && other.physicalProjectile)) &&
        !events.some(
          (f) =>
            f.type === 'enemyVfx' &&
            f.stage === 'impact' &&
            f.target === e.target &&
            f.source === e.source,
        )
      )
        push(e, 'contact', 0.32, 1);
      else if (
        e.type === 'resetCue' && e.zone === game.zoneId &&
        Number.isFinite(e.x) && Number.isFinite(e.y)
      )
        push(e, 'resetCue', 0.2, 2);
      else if (
        e.type === 'resetArrival' && e.zone === game.zoneId &&
        [e.x, e.y, e.fromX, e.fromY].every(Number.isFinite)
      )
        push(e, 'resetArrival', 0.28, 2);
      else if (e.type === 'chargeInterrupted' && (!e.zone || e.zone === game.zoneId))
        push(e, 'chargeInterrupted', 0.45, 5);
      else if (e.type === 'heal') {
        const target =
          e.actor === 'enemy'
            ? game.zone()?.enemies.find((u) => u.id === e.target && game.enemyHealingActor?.(u))
            : e.target === 'hero'
              ? game.hero
              : game.s.party.find((u) => u.id === e.target);
        // Hostile recovery never borrows the player's location when its
        // recipient has died, departed, or cannot be resolved.
        if (e.actor === 'enemy' && !target) continue;
        let skill = e.skill;
        if (e.charmSpecies && target) {
          skill = R.enemySupportHealing.species[e.charmSpecies];
          const profile = healProfiles.get(skill);
          const effect = target.supportEffects?.findLast(h =>
            h.type === 'health' && !h.lingering && !h.lastBreath && !h.rangerTicks);
          if (profile && effect)
            treatmentArt.set(effect, { profile, duration: R.rangerSupport.duration });
        }
        const authored = (e.actor === 'enemy' || e.charmSpecies) && healProfiles.has(skill);
        push(
          {
            ...e,
            ...(authored ? { skill, authored: true } : {}),
            resource: e.resource || 'health',
            x: target?.x ?? e.x ?? game.hero.x,
            y: target?.y ?? e.y ?? game.hero.y,
          },
          'heal',
          authored ? 1.2 : 0.55,
          4,
        );
      } else if (e.type === 'spell' && e.kind === 'soldierGuard')
        push(e, 'ability', .43, 4);
      else if (e.type === 'spell' && [5, 7, 8].includes(e.slot) && Number.isFinite(e.radius))
        push(e, 'ability', e.slot === 8 ? 0.85 : 0.65, 5);
      else if (e.type === 'swing' || e.type === 'meleeReachCue') {
        const species = e.type === 'meleeReachCue' && e.weapon === 'claw' && !e.petFamily
          ? game.s.party?.find((u) => u.id === e.source)?.charmOrigin?.species : null;
        const kit = species && ['mireling', 'wolf', 'orc', 'ogre'].includes(species)
          ? { species, ...R.enemyMeleeEquipment({ species }) } : null;
        const swing = kit ? { ...e, ...kit } : e;
        push(swing, 'swing', e.combo === 3 || swing.weapon === 'club' ||
          (swing.species === 'orc' && swing.weapon === 'sword') ? 0.34 : 0.26, 2);
      }
      else if (e.type === 'basicComboFinisher') push(e, e.type, 0.45, 4);
      else if (e.type === 'petSkill') {
        // Ranged roles do not turn their instant line skills into traveling
        // beams/cargo. Their hit is already complete at cast/charge release,
        // so keep the full-line afterimage brief (the separate 0.65s windup
        // remains unchanged). Circle/cone/local skills retain their cadence.
        const lineAfterimage = e.shape === 'line' && (e.stage === 'release' || e.stage === 'impact');
        const life = lineAfterimage
          ? e.stage === 'release'
            ? 0.32
            : 0.3
          : e.slot === 2
            ? 0.85
            : 0.65;
        push(e, e.type, life, e.slot === 2 ? 5 : 4);
      }
      else if (e.type === 'charmHeritage') {
        // A real committed companion hit owns the bounded cue. No phantom
        // warning on an aborted cast; damage/status comes only from combat.
        push(e, 'charmHeritage', 0.6, 5);
      }
      else if (e.type === 'projectileLaunch' && e.actor === 'companion' &&
          e.role === 'archer' && e.style === 'arrow') {
        const shot = game.s?.projectiles?.find(p => p.source === e.source && p.target === e.target &&
          p.style === 'arrow' && !(p.delay > 0 || p.companionDelayedLaunch) &&
          (!e.projectileId || p.id === e.projectileId));
        if (shot && Number.isFinite(shot.dx) && Number.isFinite(shot.dy))
          push({ ...e, stage: 'archer-release', angle: Math.atan2(shot.dy, shot.dx) }, 'heroSkill', 0.14, 2);
      }
      else if (e.type === 'chargedArea') {
        if (e.companion && e.role === 'soldier' && e.shape === 'cone')
          push({ ...e, stage: 'sword-sector' }, 'heroSkill', 0.28, 5);
        else if (e.companion && e.role === 'archer' && e.projectileVolley)
          push({ ...e, x: e.fromX, y: e.fromY, stage: 'archer-release' }, 'heroSkill', 0.16, 4);
        else push(e, e.type, e.projectileVolley ? 0.16 : 0.7, 5);
      }
    }
    // Only an opted-in developer recorder scans candidates.
    observer?.candidates(next, current);
    // The 40-slot budget still wins under overload. Reserve at most ONE
    // newest hero execution and ONE player/ally recovery receipt so a burst
    // of tier-5 accents cannot erase both before their first permitted draw.
    // This runs ONLY on actual overflow; all other priority/eviction behavior
    // remains unchanged. Warnings and physical projectiles are state-owned,
    // outside this transient queue. No additional frame is requested.
    if (next.length > 40) {
      // Some NORMAL cast stages intentionally paint nothing: their
      // projectile, area or living status owns the real art. Do not reserve a
      // scarce slot for one of those deliberately silent receipts.
      const visibleHeroCue = (f) =>
        f.type === 'heroSkill' && (
          f.stage !== 'cast' ||
          f.charged ||
          (f.class === 'paladin' && [1, 2, 3, 4, 6].includes(f.slot)) ||
          (['mage', 'ranger'].includes(f.class) && [3, 4].includes(f.slot))
        );
      let hero = null, recovery = null;
      for (let j = next.length - 1; j >= 0 && (!hero || !recovery); j--) {
        if (!hero && visibleHeroCue(next[j])) hero = next[j];
        if (!recovery && next[j].type === 'heal' && next[j].actor !== 'enemy')
          recovery = next[j];
      }
      while (next.length > 40) {
        let index = -1;
        for (let j = 0; j < next.length; j++) {
          if (next[j] === hero || next[j] === recovery) continue;
          if (index < 0 || (next[j].priority || 1) < (next[index].priority || 1))
            index = j;
        }
        // At most two cues are protected, so a >40-item list always has
        // evictable transients. Keep diagnostic drop receipts exact.
        observer?.overflow(next[index]);
        next.splice(index, 1);
      }
    }
    return next;
  }
  // Presentation-only geometry from the committed release receipt. Both
  // Canvas and the Pixi overlay use this painter; never infer a hit from it.
  function meleeSweepGeometry(screen, f, reduced = false) {
    if (![f.x, f.y, f.targetX, f.targetY].every(Number.isFinite)) return [];
    const from = screen({ x: f.x, y: f.y }),
      to = screen({ x: f.targetX, y: f.targetY }),
      origin = { x: from.x, y: from.y - (f.boss ? 24 : 16) },
      end = { x: to.x, y: to.y - 13 },
      dx = end.x - origin.x, dy = end.y - origin.y,
      distance = Math.hypot(dx, dy);
    if (!Number.isFinite(distance)) return [];
    // Coincident actors do not have a meaningful aim. Retain a compact swipe.
    if (Math.hypot(to.x - from.x, to.y - from.y) < 0.001)
      return [{
        start: { x: origin.x - 12, y: origin.y + 6 },
        control: { x: origin.x - 7, y: origin.y - 14 },
        end: { x: origin.x, y: origin.y - 8 },
        followControl: { x: origin.x + 9, y: origin.y - 3 },
        followEnd: { x: origin.x + 12, y: origin.y + 6 },
      }];
    const ux = dx / distance, uy = dy / distance,
      nx = -uy, ny = ux,
      organic = ['claw', 'wet', 'ash', 'spectral'].includes(f.material) ||
        f.role === 'pet' || f.weapon === 'claw',
      sides = f.combo === 3 || organic ? [-1, 1] : [f.combo === 2 ? -1 : 1],
      // A foreshortened weapon-tip arc: approach near the wielder, cross the
      // intended contact tangentially, then turn inward on follow-through.
      // Side excursions are bounded at close range and do not grow into AoE.
      span = Math.min(f.boss ? 35 : 26, Math.max(3, distance * (organic ? 0.29 : 0.40))),
      point = (forward, lateral) => ({
        x: origin.x + ux * forward + nx * lateral,
        y: origin.y + uy * forward + ny * lateral,
      });
    return sides.map((side) => ({
      start: point(Math.min(14, distance * 0.24), span * side * 0.52),
      control: point(distance, span * side * 1.42),
      end,
      followControl: point(distance, -span * side * 0.66),
      followEnd: point(distance * 0.45, -span * side * 0.78),
    }));
  }
  // Local +X points from the attacker to the committed target. The hinge
  // stays at the rear while the two free tips close around the target.
  function snapJaws(ctx, screen, f, age, fade, reduced) {
    const from = screen(f), to = screen({ x: f.targetX, y: f.targetY });
    const dx = to.x - from.x, dy = to.y - from.y, reach = Math.hypot(dx, dy);
    if (reach < 0.001) return false;
    const canine = f.weapon === 'fangs' || f.petFamily === 'thorn';
    const scale = Math.min(f.boss ? 1.28 : f.petFamily ? .78 : 1, reach / 23);
    const t = reduced ? .18 : age;
    const length = Math.min((canine ? 33 : 48) * scale, reach * .85);
    const gap = scale * (2 + 11 * (1 - Math.min(1, t * 2.6)) ** 2);
    ctx.save();
    ctx.translate(to.x, to.y - 13);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.translate(-length * .26 * t, 0);
    ctx.globalAlpha *= fade;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      ctx.beginPath();
      ctx.moveTo(-length, 0);
      ctx.quadraticCurveTo(-length * .55, -gap * .65 - 8 * scale, 0, -gap - 3 * scale);
      ctx.quadraticCurveTo(5 * scale, -gap, 0, -gap + scale);
      ctx.lineTo(-length, 0);
      ctx.fillStyle = canine ? '#49352d' : '#344534';
      ctx.fill();
      ctx.strokeStyle = canine ? '#e2bb8c' : side < 0 ? '#bbca83' : '#93ab65';
      ctx.lineWidth = 2 * scale;
      ctx.stroke();
      const count = canine ? 3 : 5;
      for (let j = 0; j < count; j++) {
        const u = (j + (side > 0 ? .35 : .72)) / (count + 1);
        const x = -length * u, y = (-gap + scale) * (1 - u);
        const depth = canine && j === 0 ? 9 : j % 2 ? 3 : 5;
        ctx.beginPath();
        ctx.moveTo(x - length * .065, y - scale);
        ctx.lineTo(x + length * .05, y - scale);
        ctx.lineTo(x + length * .033, y + Math.min(depth * scale, -y + scale));
        ctx.fillStyle = '#fff1c6';
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
    return true;
  }
  function meleeSweep(ctx, screen, f, { reduced = false, color } = {}) {
    const curves = meleeSweepGeometry(screen, f, reduced);
    if (!curves.length) return false;
    const age = Math.max(0, Math.min(1, 1 - f.life / f.max)),
      fade = Math.max(0, Math.min(1, f.life / Math.min(f.max, 0.15))),
      club = (f.species === 'ogre' && f.weapon === 'club') || f.weapon === 'mason’s hammer',
      cleaver = f.species === 'orc' && f.weapon === 'sword',
      heavy = f.boss || f.combo === 3 || club || cleaver,
      organic = ['claw', 'wet', 'ash', 'spectral'].includes(f.material) ||
        f.role === 'pet' || f.weapon === 'claw',
      palette = {
        steel: '#d4e3eb', wood: '#d4b48b', stone: '#c0b9ae',
        bone: '#e5dec7', claw: '#e4b5a1', wet: '#b2d1c6',
        ash: '#e8ad91', spectral: '#b7d0e8',
      },
      petColor = f.petFamily && R.petCompanions[f.petFamily]?.color,
      stroke = color || petColor || (f.companionSkill === 'power-strike' ? '#ffe29c' : null) || palette[f.material] || (organic ? palette.claw : palette.steel),
      width = club ? 9 : cleaver ? 7 : heavy ? 4.4 : organic ? 2.3 : 3.6,
      // Release is synchronous with actual contact. Begin at the cut, with
      // the approach visible as afterimage, then reveal the follow-through
      // and retire the trailing edge. Never delay or predict a hit marker.
      lo = reduced ? 0 : Math.max(0, (age - 0.34) * 0.98),
      hi = reduced ? 1 : Math.min(1, 0.56 + age * 1.04),
      at = (curve, t) => {
        const first = t <= 0.5, v = first ? 2 * t : 2 * t - 1,
          u = 1 - v,
          a = first ? curve.start : curve.end,
          b = first ? curve.control : curve.followControl,
          c = first ? curve.end : curve.followEnd;
        return { x: u*u*a.x + 2*u*v*b.x + v*v*c.x,
          y: u*u*a.y + 2*u*v*b.y + v*v*c.y };
      };
    if ((f.weapon === 'jaws' || f.weapon === 'fangs' || f.petFamily === 'mire' ||
        f.petFamily === 'thorn' || f.species === 'mireling') &&
        snapJaws(ctx, screen, f, age, fade, reduced)) return true;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const curve of curves) {
      if (club) {
        // Drop the weight vertically and rebound on the near side of contact.
        curve.control = { x: (curve.start.x + curve.end.x) / 2, y: curve.end.y - 46 };
        curve.followControl = { x: curve.end.x, y: curve.end.y + 7 };
        curve.followEnd.y = curve.end.y - 6;
      } else if (cleaver) {
        curve.control.y -= 19;
        curve.followControl.y += 9;
      }
      // Bounded tapered ribbon rather than a uniformly bright connecting
      // line. Darker materials retain their own color and organic double rake.
      const left = [], right = [], mid = [], n = 16;
      for (let i = 0; i <= n; i++) {
        const q = i / n, t = lo + (hi - lo) * q,
          p = at(curve, t),
          a = at(curve, Math.max(0, t - 0.004)),
          b = at(curve, Math.min(1, t + 0.004)),
          dx = b.x - a.x, dy = b.y - a.y,
          len = Math.hypot(dx, dy) || 1,
          w = width * (0.08 + 0.92 * Math.sin(Math.PI * q)) *
            (0.78 + 0.22 * Math.sin(Math.PI * t));
        left.push({ x: p.x - dy / len * w, y: p.y + dx / len * w });
        right.push({ x: p.x + dy / len * w * 0.42, y: p.y - dx / len * w * 0.42 });
        mid.push(p);
      }
      // Keep a shaded bevel on the leading edge of equipment swings.
      const equipment = f.actor === 'enemy' || f.actor === 'companion';
      if (equipment && !reduced) {
        ctx.strokeStyle = organic ? '#4d3028' : '#293540';
        ctx.globalAlpha = fade * .68;
        ctx.lineWidth = heavy ? 4.5 : 3;
        ctx.beginPath();
        left.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
        ctx.stroke();
      }
      ctx.fillStyle = stroke;
      ctx.globalAlpha = fade * (equipment ? .79 : organic ? 0.43 : 0.49);
      ctx.beginPath();
      [...left, ...right.reverse()].forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.globalAlpha = fade * 0.88;
      ctx.lineWidth = heavy ? 1.8 : 1.3;
      ctx.beginPath();
      mid.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.stroke();
      if (equipment && !reduced) {
        ctx.strokeStyle = organic ? '#ffe0b7' : '#fffce3';
        ctx.lineWidth = heavy ? 2.3 : 1.45;
        ctx.beginPath();
        left.slice(6,15).forEach((p, i) => i ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y));
        ctx.stroke();
      }
    }
    ctx.restore();
    return true;
  }
  // A release sector is an authored attack footprint, not a danger warning.
  // Draw a swept blade edge inside it, with a low-key wash at full legal reach.
  function swordSector(ctx, screen, f, { reduced = false, color = '#e9c37b', light = '#fff0c7' } = {}) {
    const origin = { x: f.fromX ?? f.x, y: f.fromY ?? f.y },
      range = f.range || f.radius, angle = f.angle, half = f.halfAngle;
    if (![origin.x, origin.y, range, angle, half].every(Number.isFinite) || range <= 0 || half <= 0) return false;
    const age = Math.max(0, Math.min(1, 1 - f.life / f.max)),
      fade = Math.max(0, Math.min(1, f.life / Math.min(f.max, 0.15))),
      point = (r, theta) => screen({ x: origin.x + Math.cos(theta) * r, y: origin.y + Math.sin(theta) * r }),
      from = screen(origin), tip = point(range, angle);
    ctx.save();
    polygon(ctx, screen, sectorPoints(origin, range, angle, half));
    ctx.clip();
    const wash = ctx.createLinearGradient(from.x, from.y, tip.x, tip.y);
    wash.addColorStop(0, color + '00');
    wash.addColorStop(0.52, color + '27');
    wash.addColorStop(0.88, color + '36');
    wash.addColorStop(1, color + '0b');
    ctx.globalAlpha = fade;
    ctx.fillStyle = wash;
    ctx.fill();
    // The broad cleaving arc traverses the actual sector. Its trailing edge
    // opens inward, rather than outlining a triangle with straight spokes.
    const head = reduced ? 1 : Math.min(1, 0.56 + age * 0.82),
      tail = reduced ? 0 : Math.max(0, age * 0.50 - 0.16),
      n = 20, outer = [], inner = [];
    for (let i = 0; i <= n; i++) {
      const q = i / n, phase = tail + (head - tail) * q,
        an = angle - half + 2 * half * phase,
        outerR = range * (0.10 + 0.90 * Math.sin(Math.PI * phase)),
        thickness = range * (0.008 + 0.105 * Math.sin(Math.PI * q));
      outer.push(point(outerR, an));
      inner.push(point(Math.max(0, outerR - thickness), an));
    }
    if (f.companion && !reduced) {
      ctx.strokeStyle = '#975421';
      ctx.globalAlpha = fade * .75;
      ctx.lineWidth = 5;
      ctx.beginPath();
      outer.forEach((p,i) => i ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y));
      ctx.stroke();
      ctx.strokeStyle = '#fff3bd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      inner.forEach((p,i) => i ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y));
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.globalAlpha = fade * (f.companion ? .78 : .49);
    ctx.beginPath();
    [...outer, ...inner.reverse()].forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = light; ctx.lineWidth = f.effect === 'cross-cleave' ? 2.1 : 1.6;
    ctx.globalAlpha = fade * 0.9; ctx.lineCap = 'round';
    ctx.beginPath();
    outer.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y));
    ctx.stroke();
    ctx.restore();
    return true;
  }
  // Local release accent only. All real flight and hit positions remain
  // owned by the projectile simulation (including staggered Triple Shot).
  function bowRelease(ctx, screen, f, { reduced = false } = {}) {
    if (![f.x, f.y, f.angle].every(Number.isFinite)) return;
    const p = screen(f), q = screen({ x: f.x + Math.cos(f.angle) * 24, y: f.y + Math.sin(f.angle) * 24 }),
      angle = Math.atan2(q.y - p.y, q.x - p.x), fade = Math.max(0, Math.min(1, f.life / f.max));
    ctx.save();
    ctx.translate(p.x, p.y - 13); ctx.rotate(angle);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#56361f';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1,-13); ctx.quadraticCurveTo(16,0,1,13); ctx.stroke();
    ctx.strokeStyle = f.projectileVolley ? '#defaa7' : '#f3ce85';
    ctx.lineWidth = 1.5; ctx.stroke();
    if (!reduced) {
      const snap = 4 * Math.sin(14 * fade) * fade;
      ctx.beginPath(); ctx.moveTo(1,-13); ctx.lineTo(snap,0); ctx.lineTo(1,13);
      ctx.strokeStyle = '#fff7cf'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.restore();
  }
  // Heritage release shapes use the same world coordinates as the resolver.
  // The existing hit event supplies actual contact; the shape never claims damage.
  function charmHeritage(ctx, screen, f, { reduced = false } = {}) {
    if (![f.x, f.y, f.fromX, f.fromY].every(Number.isFinite)) return;
    const from = { x: f.fromX, y: f.fromY },
      center = { x: f.x, y: f.y },
      angle = Number.isFinite(f.angle) ? f.angle : Math.atan2(f.y - f.fromY, f.x - f.fromX),
      hue = f.species === 'wraith' ? '#bbb6ff' :
        f.species === 'stalker' ? '#a88fe5' :
        f.species === 'ashbeast' ? '#ffad72' :
        ['reedbeast', 'mireling', 'goblin'].includes(f.species) ? '#a9d6a1' : '#e5d0a7',
      fade = Math.max(0, Math.min(1, f.life / f.max));
    ctx.save();
    ctx.strokeStyle = hue;
    if (!reduced) {
      const q = screen(from);
      for (const side of [-1,1]) {
        const x=q.x+side*(13+11*(1-fade));
        ctx.fillStyle=hue; ctx.globalAlpha=fade*.85;
        ctx.beginPath(); ctx.moveTo(x,q.y-9);
        ctx.quadraticCurveTo(x+side*9,q.y-19,x-side*4,q.y-32);
        ctx.lineTo(x,q.y-19); ctx.fill();
      }
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = f.critical ? 3 : 2;
    ctx.globalAlpha = fade * 0.85;
    if (f.shape === 'circle') {
      // Keep the true rim visible, with two opposing glints fading into it.
      const rim = circlePoints(center, f.radius, 48);
      polygon(ctx, screen, rim);
      ctx.globalAlpha = fade * 0.35;
      ctx.lineWidth = 1;
      ctx.stroke();
      const offset = reduced ? 0 : Math.floor((1 - fade) * 12);
      for (let i = 0; i < 12; i++) {
        const weight = Math.sin(Math.PI * (i + 0.5) / 12);
        ctx.globalAlpha = fade * weight * 0.8;
        ctx.lineWidth = weight * (f.critical ? 3 : 2);
        ctx.beginPath();
        for (const start of [offset, offset + 24]) {
          const a = screen(rim[(start + i) % rim.length]), b = screen(rim[(start + i + 1) % rim.length]);
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();
      }
    } else if (f.shape === 'cone') {
      swordSector(ctx, screen, { ...f, angle }, { reduced, color: hue, light: hue });
    } else if (f.shape === 'line') {
      const end = {
        x: from.x + Math.cos(angle) * f.range,
        y: from.y + Math.sin(angle) * f.range,
      };
      polygon(ctx, screen, capsulePoints(from, end, f.halfWidth));
      ctx.clip();
      const a = screen(from), b = screen(end),
        trail = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      trail.addColorStop(0, hue + '00');
      trail.addColorStop(reduced ? 0.6 : 0.4 + (1 - fade) * 0.5, hue);
      trail.addColorStop(1, hue + '22');
      ctx.globalAlpha = fade * 0.23;
      ctx.fillStyle = trail;
      ctx.fill();
      ctx.globalAlpha = fade * 0.82;
      ctx.strokeStyle = trail;
      ctx.stroke();
    } else if (f.shape === 'single') {
      const release = {
        x: f.releaseX ?? from.x,
        y: f.releaseY ?? from.y,
      };
      if (release.x !== from.x || release.y !== from.y) {
        const p = screen(from), q = screen(release);
        ctx.globalAlpha = fade * 0.3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 16);
        ctx.lineTo(q.x, q.y - 16);
        ctx.stroke();
      }
      const material = ['skeleton', 'orc', 'crownguard'].includes(f.species) ? 'steel' : 'claw';
      meleeSweep(ctx, screen, {
        ...f, ...release, targetX: center.x, targetY: center.y, material,
      }, { reduced, color: hue });
    }
    ctx.restore();
  }
  function contact(ctx, screen, f, reduced = false) {
    const p = screen(f),
      a = Math.max(0, f.life / f.max),
      grow = 1 - a,
      style = f.effect === 'frost' ? 'frost' : f.style || 'magic',
      colors = {
        arrow: '#d7c69f',
        axe: '#cbc9ae',
        stone: '#b7ac8f',
        spit: '#abd184',
        cinder: '#ffb16c',
        spectral: '#beabd9',
        magic: '#aedfff',
        beam: '#dcf5ff',
        holy: '#ffe29a',
        frost: '#b9edf1',
      },
      c = colors[style] || colors.magic;
    if (f.actor === 'companion' && f.landed) {
      if (style === 'pet' && f.petFamily === 'archive' && !f.petSkillSlot)
        return combatFeedback(ctx, 'water', p, a, reduced);
      if (style === 'arrow' && Number.isFinite(f.directionX) && Number.isFinite(f.directionY) &&
          (f.directionX || f.directionY)) {
        const tail = screen({ x: f.x - f.directionX * 12, y: f.y - f.directionY * 12 });
        return combatFeedback(ctx, 'arrow', p, a, reduced, 0,
          Math.atan2(p.y - tail.y, p.x - tail.x));
      }
    }
    ctx.save();
    ctx.globalAlpha = a;
    if (style === 'arrow' && Number.isFinite(f.directionX) && Number.isFinite(f.directionY)) {
      const tail = screen({ x: f.x - f.directionX * 15, y: f.y - f.directionY * 15 });
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.atan2(p.y - tail.y, p.x - tail.x));
      for (const side of [-1, 1]) {
        const d = 4 + grow * 13;
        ctx.beginPath();
        ctx.moveTo(-d, side * d * 0.4);
        ctx.lineTo(-d - 6, side * d * 0.9);
        ctx.lineTo(-d + 2, side * d * 0.8);
        ctx.closePath();
        ctx.fillStyle = f.landed === false ? '#a7b6bd' : c;
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    ctx.strokeStyle = c;
    ctx.fillStyle = c;
    ctx.lineWidth = 1.8;
    for (let j = 0; j < 6; j++) {
      const an = (j * Math.PI) / 3 + 0.2,
        r = 6 + grow * 18,
        x = p.x + Math.cos(an) * r,
        y = p.y + Math.sin(an) * r * 0.65;
      if (style === 'spit') {
        ctx.beginPath();
        ctx.ellipse(x, y, 2.5 * (1 - grow * 0.5), 1.6, an, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'stone' || style === 'axe') {
        ctx.beginPath();
        ctx.moveTo(x - 3, y + 2);
        ctx.lineTo(x - 1, y - 3);
        ctx.lineTo(x + 4, y);
        ctx.closePath();
        ctx.fill();
      } else if (style === 'arrow') {
        if (j % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(x - 3, y - 2);
          ctx.lineTo(x + 3, y + 2);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(an) * 4, p.y + Math.sin(an) * 4);
        ctx.lineTo(x, y);
        ctx.stroke();
        if (style === 'frost') {
          ctx.beginPath();
          ctx.moveTo(x - 3, y);
          ctx.lineTo(x + 3, y);
          ctx.moveTo(x, y - 3);
          ctx.lineTo(x, y + 3);
          ctx.stroke();
        }
      }
    }
    if (!['arrow', 'axe', 'stone', 'spit'].includes(style)) {
      ctx.globalAlpha = a * 0.45;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5 + grow * 13, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  function ability(ctx, screen, f) {
    const a = Math.max(0, f.life / f.max),
      grow = 1 - a,
      p = screen(f),
      cls = f.class,
      slot = f.slot,
      color =
        cls === 'paladin'
          ? '#ffe09b'
          : cls === 'ranger'
            ? '#dce9ad'
            : slot === 5
              ? '#b5e9f3'
              : '#d1b5f3';
    ctx.save();
    ctx.globalAlpha = a * 0.8;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    if (f.kind === 'soldierGuard') {
      for(const side of [-1,1]){
        const x=p.x+side*(17+6*a*a);
        ctx.beginPath();
        ctx.moveTo(x-side*5,p.y-37); ctx.lineTo(x+side*8,p.y-32);
        ctx.lineTo(x+side*6,p.y-16); ctx.lineTo(x-side*5,p.y-7);
        ctx.closePath(); ctx.fillStyle='#466782'; ctx.strokeStyle='#ffe1a0';
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      return;
    }
    // The outer footprint is stable; animation expands inside the actual affected area.
    circlePath(ctx, screen, f, f.radius);
    ctx.globalAlpha = a * 0.28;
    ctx.stroke();
    circlePath(ctx, screen, f, f.radius * (0.25 + grow * 0.7));
    ctx.fillStyle = color + '14';
    ctx.globalAlpha = a * 0.65;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    if (cls !== 'ranger') {
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 50 + grow * 35);
      glow.addColorStop(0, color + '66');
      glow.addColorStop(1, color + '00');
      ctx.fillStyle = glow;
      ctx.globalAlpha = a * 0.55;
      ctx.fillRect(p.x - 90, p.y - 90, 180, 180);
      ctx.fillStyle = color;
    }
    for (let j = 0; j < (slot === 8 ? 12 : 8); j++) {
      const angle = (j * Math.PI * 2) / (slot === 8 ? 12 : 8),
        r = f.radius * (0.3 + grow * 0.6),
        q = screen({ x: f.x + Math.cos(angle) * r, y: f.y + Math.sin(angle) * r });
      ctx.globalAlpha = a * 0.8;
      if (cls === 'ranger') {
        const from = slot === 8 ? { x: q.x - 10, y: q.y - 35 * (1 - grow) } : p,
          dx = q.x - from.x,
          dy = q.y - from.y,
          len = Math.hypot(dx, dy) || 1;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x - (dx / len) * 7 - (dy / len) * 3, q.y - (dy / len) * 7 + (dx / len) * 3);
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x - (dx / len) * 7 + (dy / len) * 3, q.y - (dy / len) * 7 - (dx / len) * 3);
        ctx.stroke();
      } else if (cls === 'mage' && slot === 5) {
        const height = 22 + grow * 9;
        ctx.beginPath();
        ctx.moveTo(q.x - 6, q.y + 2);
        ctx.lineTo(q.x - 1, q.y - height);
        ctx.lineTo(q.x + 7, q.y + 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#f0fcff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(q.x - 1, q.y - height);
        ctx.lineTo(q.x + 1, q.y + 1);
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(q.x + side * 8, q.y + 3);
          ctx.lineTo(q.x + side * 11, q.y - 9);
          ctx.lineTo(q.x + side * 14, q.y + 3);
          ctx.stroke();
        }
      } else if (cls === 'mage') {
        ctx.beginPath();
        if (slot === 8) {
          ctx.moveTo(q.x - 4, q.y - 55);
          ctx.lineTo(q.x + 4, q.y - 38);
          ctx.lineTo(q.x - 5, q.y - 24);
          ctx.lineTo(q.x + 3, q.y - 12);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(q.x - 5, q.y - 24);
          ctx.lineTo(q.x - 14, q.y - 19);
          ctx.lineTo(q.x - 19, q.y - 9);
          ctx.stroke();
          ctx.lineWidth = 2;
        } else {
          ctx.moveTo(p.x + (q.x - p.x) * 0.3, p.y + (q.y - p.y) * 0.3);
          ctx.lineTo(q.x - 5, q.y - 10);
          ctx.lineTo(q.x + 3, q.y - 18);
          ctx.lineTo(q.x - 2, q.y - 31);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(q.x, q.y, 3 + grow * 5, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        if (slot === 7) {
          ctx.beginPath();
          ctx.moveTo(q.x - 5, q.y);
          ctx.lineTo(q.x, q.y - 27);
          ctx.lineTo(q.x + 5, q.y);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(q.x - 7, q.y - 1);
          ctx.lineTo(q.x + 7, q.y - 1);
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x, q.y + 7);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(q.x - 6, q.y - 10);
          ctx.lineTo(q.x + 6, q.y - 10);
          ctx.moveTo(q.x, q.y + 2);
          ctx.lineTo(q.x, q.y - (slot === 8 ? 43 : 22));
          ctx.stroke();
          if (slot === 8) {
            ctx.globalAlpha = a * 0.15;
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(q.x, q.y);
            ctx.lineTo(q.x, q.y - 40);
            ctx.stroke();
            ctx.lineWidth = 2;
            ctx.globalAlpha = a * 0.8;
          }
        }
      }
    }
    ctx.restore();
  }
  root.PrototypeCombatVisuals = {
    polygon,
    circlePoints,
    circlePath,
    capsulePoints,
    sectorPoints,
    masonStone,
    warningShapes,
    pendingWarning,
    warningOpacity,
    visibleWarning,
    royalTaxStatus,
    trapCueNearHero,
    ground,
    actorCues,
    enemySupportHeal,
    enemySupportStatus,
    recoveryFeedback,
    combatFeedback,
    chargeInterrupted,
    queue,
    meleeSweepGeometry,
    meleeSweep,
    swordSector,
    bowRelease,
    charmHeritage,
    contact,
    ability,
    hazardKind,
  };
  if (typeof module !== 'undefined') module.exports = root.PrototypeCombatVisuals;
})(typeof window !== 'undefined' ? window : globalThis);
