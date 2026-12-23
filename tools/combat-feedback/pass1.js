// Preview IDs in order: release badge, interruption, Soldier, Archer, Pocket Keeper.
window.firstPaint = (c, screen, id, age, fx, h, height) => {
  const f = fx.find(e => e.type !== 'swing'),
    life = [0, .7, .45, .20, .32, .32][id];
  if (age >= life) return;
  const t = age / life,
    v = 1 - (1 - t) ** 3,
    p = screen(id <= 2 ? h : f),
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
  if (id === 1) {
    c.translate(0, -height - 33);
    c.globalAlpha = Math.min(1, (1 - t) * 3);
    const k = 1 + .24 * Math.sin(Math.min(t * 4, 1) * pi);
    c.scale(k, k);
    poly(ink, [0, -13, 9, 0, 0, 13, -9, 0], gold, 1.3);
    poly('#be4c32', [0, -10, 6, 0, 0, 10, -6, 0]);
    poly(white, [-1.7, -6, 1.7, -6, .9, 1, -.9, 1]);
    poly(white, [0, 2, 1.65, 4, 0, 5.8, -1.65, 4]);
    for (const s of [-1, 1]) ray(8 * s, 0, s > 0 ? 0 : pi, 11 * (1 - t), 2, gold);
  } else if (id === 2) {
    c.globalAlpha = Math.min(1, (1 - t) * 2.5);
    c.textAlign = 'center';
    c.font = 'bold 11px system-ui';
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeText('Interrupted', 0, -height - 19);
    c.fillStyle = '#ffd3a6';
    c.fillText('Interrupted', 0, -height - 19);
    c.translate(0, -21);
    for (let s of [-1, 1]) {
      c.save();
      c.scale(s, s);
      c.translate(3 + v * 14, 0);
      c.rotate(v * .5);
      line([0, -12, 9, 0, 0, 12], ink, 4);
      line([0, -12, 9, 0, 0, 12], '#ffb679', 2);
      c.restore();
    }
  } else {
    c.translate(0, -13);
    c.globalAlpha = (1 - t) ** .75;
    halo(id === 5 ? '#6bedffce' : '#ffb738cc', 19);
    const angles = id === 4 ? [2.35, 2.85, 3.66, 4.08] : [.1, .89, 2.4, 3.5, 4.4, 5.47];
    angles.forEach((ang, i) => {
      let d = v * (i % 2 ? 19 : 13);
      ray(Math.cos(ang) * d, Math.sin(ang) * d, ang, (i % 2 ? 16 : 10) * (1 - t), 1.9, id === 5 ? '#b0f5ff' : i % 2 ? gold : white);
    });
    for (let j = 0; j < 4; j++) ray(0, 0, j * pi / 2 - .4, 13 * (1 - t), 3.1, white);
  }
  c.restore();
};
