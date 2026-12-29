if (renderLayer === 'full') {
  const W = 480,
    H = 272;
  window.prepare = id => {
    const g = getGame(),
      h = g.hero;
    Object.assign(h, {
      x: 1135,
      y: 840,
      class: id === 2 ? 'mage' : 'paladin'
    });
    const place = (u, x, y) => Object.assign(u, {
      x: h.x + x / 1.52 + y / .54,
      y: h.y - x / 1.52 + y / .54
    });
    if (id === 5 && !g.s.party.some(u => u.type === "pet")) g.s.party.push(g.unit("pet", h.x, h.y, "archive"));
    g.s.party.forEach(u => {
      u.active = id === 5 && u.type === "pet" || id === 3 && u.type === "soldier" || id === 4 && u.type === "archer";
      if (u.active) place(u, 60, 0);
    });
    en.forEach((e, i) => {
      if (i < 4) place(e, ...[[id === 3 ? 125 : id === 4 || id === 5 ? 182 : 77, 7], [440, -44], [490, 48], [475, 0]][i]);
    });
    for (const u of g.zone().enemies) if (!en.slice(0, 4).includes(u) && Math.hypot(u.x - h.x, u.y - h.y) < 460) u.hp = 0;
  };
  window.record = id => {
    draw();
    const g = game,
      h = game.hero,
      t = en[0],
      q = screen(h),
      z = zoom(),
      sx = Math.round(q.x * z) - (id === 4 || id === 5 ? 80 : id === 3 ? 115 : 194),
      sy = Math.round(q.y * z) - 171;
    const pic = (w, h) => Object.assign(document.createElement('canvas'), {
      width: w,
      height: h
    });
    const plate = pic(W, H),
      base = plate.getContext('2d'),
      out = pic(W * 3, H * 29),
      o = out.getContext('2d');
    if (ctx.getTransform().a !== 1 || ctx.canvas.width !== 1100) throw Error("Unexpected density " + ctx.canvas.width);
    base.drawImage(ctx.canvas, -sx, -sy);
    const u = id === 4 || id === 5 ? g.s.party.find(u => u.active) : h,
      point = {
        x: t.x,
        y: t.y
      },
      dx = t.x - u.x,
      dy = t.y - u.y,
      an = Math.atan2(dy, dx);
    const events = [[], [], [{
      type: 'chargeInterrupted',
      zone: game.zoneId,
      target: 'hero',
      x: h.x,
      y: h.y
    }], [{
      type: 'meleeReachCue',
      actor: 'companion',
      x: g.s.party.find(u => u.type === 'soldier').x,
      y: g.s.party.find(u => u.type === 'soldier').y,
      targetX: t.x,
      targetY: t.y,
      material: 'steel'
    }, {
      type: 'hit',
      soldierSword: true,
      ...point
    }], [{
      type: 'projectileImpact',
      actor: 'companion',
      source: u.id,
      target: t.id,
      landed: true,
      style: 'arrow',
      directionX: Math.cos(an),
      directionY: Math.sin(an),
      ...point
    }], [{
      type: 'projectileImpact',
      actor: 'companion',
      source: u.id,
      petFamily: 'archive',
      target: t.id,
      style: 'pet',
      landed: true,
      ...point
    }]][id];
    const list = PrototypeCombatVisuals.queue(events, game),
      saved = {
        ctx,
        visualFx,
        blockCues,
        criticalCues
      };
    console.log('debug', id, z, sx, sy, JSON.stringify(list.map(e => e.type)));
    try {
      for (let i = 0; i < 29; i++) for (let after = 0; after < 3; after++) {
        const pane = pic(W, H);
        ctx = pane.getContext('2d');
        ctx.drawImage(plate, 0, 0);
        ctx.translate(-sx, -sy);
        ctx.scale(z, z);
        if (i >= 24 && id >= 4) {
          const d = (29 - i) * (id === 5 ? 700 : 850) / 30;
          if (d < Math.hypot(dx, dy)) drawProjectileBody({
            source: u.id,
            style: id === 5 ? 'pet' : 'arrow',
            petFamily: id === 5 ? 'archive' : undefined,
            slot: 1,
            x: t.x - d * Math.cos(an),
            y: t.y - d * Math.sin(an),
            dx: Math.cos(an),
            dy: Math.sin(an)
          }, screen);
        }
        const age = i / 30;
        visualFx = list.map(f => ({
          ...f,
          life: f.max - age
        })).filter(f => f.life > 0);
        blockCues = [];
        criticalCues = id === 1 && age < .7 ? [{
          source: 'hero',
          life: .7 - age,
          expiresAt: Infinity
        }] : [];
        if (after && i !== 23) {
          const fx = visualFx;
          visualFx = fx.filter(f => f.type === 'swing');
          drawVisualFx();
          (after === 1 ? window.paint : window.firstPaint)(ctx, screen, id, age, fx, h, spriteHeight(h));
        } else {
          drawVisualFx();
          drawCriticalCues();
          drawBlockCues();
        }
        o.drawImage(pane, W * after, H * i);
      }
    } finally {
      ({
        ctx,
        visualFx,
        blockCues,
        criticalCues
      } = saved);
    }
    return out.toDataURL();
  };
}
