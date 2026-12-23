// Preview IDs in order: release badge, interruption, Soldier, Archer, Pocket Keeper.
window.paint = (c, screen, id, age, fx, h, height) => {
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
    c.globalAlpha = Math.min(1, (1 - t) * 3.5);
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
    if (t < .38) {
      c.globalAlpha = 1 - t / .38;
      line([-4, -4, 0, -10, 4, -4], white, 1.35);
    }
  } else if (id === 2) {
    const y = -height - 21 - v * 3;
    c.globalAlpha = Math.min(1, (1 - t) * 3.2);
    c.textAlign = 'center';
    c.font = 'bold 11px system-ui';
    c.strokeStyle = ink;
    c.lineWidth = 3.2;
    c.strokeText('Interrupted', 0, y);
    c.fillStyle = '#ffdda9';
    c.fillText('Interrupted', 0, y);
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
  } else if (id === 3) {
    c.translate(0, -13);
    c.globalAlpha = (1 - t) ** .65;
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
  } else if (id === 4) {
    const tail = screen({
      x: f.x - f.directionX * 12,
      y: f.y - f.directionY * 12
    });
    c.rotate(Math.atan2(p.y - tail.y, p.x - tail.x));
    c.globalAlpha = Math.min(1, (1 - t) * 1.75);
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
      c.globalAlpha = 1 - t / .6;
      poly('#ffefb7', [-19, 0, -1, -1.5, 0, -8, 2, -1, 9, 0, 2, 1, 0, 8, -1, 1.5]);
    }
  } else {
    c.globalAlpha = (1 - t) ** .68;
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
};
