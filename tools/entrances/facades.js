// Projected world units. Only the field NPC owns this illustration. All sprites
// share the original painter, alpha crop, occlusion pass and Pixi cache.
const exteriorHeights = {
  crypt: 148,
  'side-vale-cellars': 82,
  'supply-vale': 118,
  archive: 128,
  'side-march-watchhouse': 124,
  'supply-march': 126,
  mine: 138,
  'side-highlands-signal': 137,
  'supply-highlands': 126,
  abyss: 164,
  'side-frontier-shrine': 97,
  citadel: 155,
  'side-crown-foundry': 171,
  'supply-crown': 108,
};
function exteriorPortrait(c, e, p, args) {
  const id = e.family;
  if (!Object.hasOwn(exteriorHeights, id)) return false;
  const ink = ['#30352a', '#253a36', '#313331', '#332e30', '#292631'][args[0]];
  const wood = '#886345',
    oak = '#bc9261',
    gold = '#dab371',
    dark = '#352e30';
  const palettes = [
    ['#87826a', '#b6b298', '#635f52', '#5b634f', '#7a8167'],
    ['#788d7e', '#b1b89c', '#4c6059', '#406461', '#658781'],
    ['#8b8b78', '#c3bfa1', '#575954', '#4b5553', '#748080'],
    ['#736565', '#b59b89', '#504449', '#584452', '#896976'],
    ['#71677d', '#aea0a3', '#4c445d', '#513448', '#844955'],
  ];
  const [stone, light, shade, roof, tile] = palettes[args[0]];
  c.save();
  c.translate(p.x, p.y);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  function path(a, fill, stroke = ink, w = 1.3) {
    c.beginPath();
    c.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  const line = (a, col = ink, w = 1) => path(a, null, col, w);
  const rect = (x, y, w, h, f, s = ink) => path([x, y, x + w, y, x + w, y + h, x, y + h], f, s);
  function oval(x, y, w, h, f, s) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = f;
    c.fill();
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = 1;
      c.stroke();
    }
  }
  function slab(x, y, w, h) {
    rect(x, y, w, h, stone);
    for (let j = 0; j < h - 5; j += 8) {
      line([x + 1, y + j + 1, x + w - 1, y + j + 1], light, 0.75);
      for (let i = j % 16 ? 6 : 14; i < w; i += 16)
        line([x + i, y + j, x + i, y + Math.min(h, j + 8)], shade, 0.85);
      if (j + 8 < h) line([x, y + j + 8, x + w, y + j + 8], shade, 0.95);
    }
  }
  function cap(x, y, w, h, col = roof, lit = tile) {
    path([x, y, x + 13, y - h, x + w - 13, y - h, x + w, y], col);
    for (let t = 0; t < h; t += 5) {
      let l = x + (13 * t) / h,
        r = x + w - (13 * t) / h;
      line([l, y - t - 1, r, y - t - 1], lit, 1.4);
      for (let i = l + 7 + (t % 10); i < r - 3; i += 15)
        line([i, y - t - 1, i + 1, y - Math.min(t + 5, h)], ink, 0.7);
    }
    line([x + 13, y - h, x + w - 13, y - h], oak, 2);
    rect(x - 1, y, w + 2, 3, shade);
  }
  function arch(x, y, r, h, f = '#192421', rim = light) {
    function arc(R) {
      let a = [x - R, y];
      for (let j = 0; j <= 10; j++)
        a.push(x - R * Math.cos((j * Math.PI) / 10), y - h - R * Math.sin((j * Math.PI) / 10));
      return a.concat(x + R, y);
    }
    path(arc(r + 5), rim);
    for (let i = 1; i < 10; i++) {
      const t = (i * Math.PI) / 10;
      line(
        [
          x + (r + 5) * Math.cos(t),
          y - h - (r + 5) * Math.sin(t),
          x + r * Math.cos(t),
          y - h - r * Math.sin(t),
        ],
        shade,
      );
    }
    path(arc(r), f);
    line([x - r + 2, y, x - r + 2, y - h, x - r + 5, y - h - 7], shade, 1.6);
    path([x - 3, y - h - r - 6, x + 3, y - h - r - 6, x + 2, y - h - r + 2, x - 2, y - h - r + 2], rim);
  }
  function stair(x, y, w, n) {
    for (let i = 0; i < n; i++) {
      rect(x - w / 2 - i * 2, y + i * 4, w + 4 * i, 4, shade);
      line([x - w / 2 - i * 2 + 1, y + i * 4 + 1, x + w / 2 + i * 2 - 1, y + i * 4 + 1], light, 1.6);
    }
  }
  function slit(x, y, col = '#d8ae66') {
    rect(x - 4, y - 7, 8, 14, shade);
    rect(x - 2, y - 5, 4, 10, col, null);
    rect(x - 5, y + 6, 10, 2, light);
  }
  function pennant(x, y, d = 1) {
    line([x, y, x, y - 30], ink, 3);
    line([x, y, x, y - 30], oak, 1);
    path(
      [
        x,
        y - 28,
        x + 12 * d,
        y - 30,
        x + 26 * d,
        y - 25,
        x + 20 * d,
        y - 19,
        x + 24 * d,
        y - 13,
        x + 11 * d,
        y - 17,
        x,
        y - 15,
      ],
      '#654768',
    );
    path(
      [
        x + 5 * d,
        y - 25,
        x + 9 * d,
        y - 22,
        x + 12 * d,
        y - 26,
        x + 15 * d,
        y - 22,
        x + 18 * d,
        y - 24,
        x + 15 * d,
        y - 19,
        x + 8 * d,
        y - 19,
      ],
      gold,
      null,
    );
  }
  function crate(x, y, w = 16) {
    rect(x, y - w, w, w, wood);
    for (let j = 3; j < w; j += 5) line([x + j, y - w, x + j, y], dark, 0.7);
    line([x + 1, y - 1, x + w - 1, y - w + 1], oak, 2.4);
    rect(x - 1, y - w, w + 2, 2, oak);
    rect(x - 1, y - 2, w + 2, 2, oak);
  }
  function timber(x, y, u, v, w = 5) {
    line([x, y, u, v], ink, w + 2);
    line([x, y, u, v], wood, w);
    line([x - 1, y - 1, u - 1, v - 1], oak, 1);
  }
  function rock(x, y, w, h, a = shade, b = stone, l = light) {
    path(
      [
        x - w,
        y - 2,
        x - w * 0.68,
        y - h * 0.71,
        x - w * 0.21,
        y - h,
        x + w * 0.46,
        y - h * 0.86,
        x + w,
        y - 4,
        x + w * 0.6,
        y + 3,
        x - w * 0.42,
        y + 4,
      ],
      a,
    );
    path(
      [
        x - w,
        y - 2,
        x - w * 0.68,
        y - h * 0.71,
        x - w * 0.21,
        y - h,
        x - w * 0.07,
        y - h * 0.43,
        x - w * 0.42,
        y + 4,
      ],
      b,
    );
    path(
      [
        x - w * 0.68,
        y - h * 0.71,
        x - w * 0.21,
        y - h,
        x + w * 0.46,
        y - h * 0.86,
        x + w * 0.12,
        y - h * 0.68,
      ],
      l,
    );
    line([x + w * 0.12, y - h * 0.68, x + w * 0.37, y - h * 0.3, x + w * 0.23, y], ink, 0.9);
  }
  function deck(x, y, w, d) {
    path([x, y, x + w, y, x + w + 8, y + d, x - 8, y + d], wood);
    for (let t = 1; t < d; t += 4) line([x - (8 * t) / d, y + t, x + w + (8 * t) / d, y + t], oak, 1.4);
    rect(x - 8, y + d, w + 16, 4, '#644734');
  }
  function original() {
    c.save();
    c.translate(-p.x, -p.y);
    draw(c, e, p, ...args);
    c.restore();
  }
  function sealedDoor(x, y, r, h) {
    arch(x, y, r, h, '#523d33');
    for (let i = -r + 4; i < r; i += 5)
      line([x + i, y - 1, x + i, y - h - Math.sqrt(r * r - i * i) + 2], wood, 2);
    for (let j of [y - 6, y - h + 1]) {
      rect(x - r, j, r * 2, 4, shade);
      for (let d of [-1, 1]) oval(x + d * (r - 4), j + 2, 1, 1, gold);
    }
    line([x, y, x, y - h - r + 1], ink, 2);
    rect(x - 5, y - 18, 10, 10, gold);
    oval(x, y - 14, 1.7, 2, ink);
  }
  function banner(x, y) {
    path([x - 8, y, x + 8, y, x + 8, y + 23, x, y + 29, x - 8, y + 23], '#573957', gold, 1);
    path(
      [x - 6, y + 7, x - 2, y + 11, x, y + 6, x + 3, y + 11, x + 6, y + 7, x + 4, y + 15, x - 4, y + 15],
      gold,
      null,
    );
    line([x - 10, y, x + 10, y], ink, 3);
    line([x - 10, y - 1, x + 10, y - 1], gold);
  }
  function apron(w, y = 8) {
    oval(0, y, w + 6, 12, 'rgba(29,24,23,.24)');
    path([-w + 13, y - 12, w - 13, y - 12, w, y + 3, w * 0.61, y + 8, -w * 0.76, y + 8, -w, y + 2], shade);
    for (let t = -w + 14; t < w - 10; t += 15) line([t, y, t + 3, y + 7], ink, 0.7);
    line([-w + 4, y + 1, w - 2, y + 1], stone, 2);
  }
  switch (id) {
    case 'archive': {
      // The old stone records hall continues down under the wet bank.
      oval(0, 6, 105, 19, '#41696199');
      for (let d of [-1, 1]) {
        const x = d < 0 ? -79 : 27;
        slab(x, -49, 52, 54);
        cap(x - 4, -50, 60, 16);
        for (let k of [12, 38]) {
          arch(x + k, -16, 6, 13, '#425c53');
          line([x + k, -34, x + k, -17], light, 1);
          line([x + k - 5, -27, x + k + 5, -27], light);
        }
        rect(x, -9, 52, 14, '#42665d99', null);
        for (let j of [1, 5, 8]) line([x + j, -10 + j * 2, x + 43 + j, -10 + j * 2], '#89a89c', 0.9);
      }
      slab(-32, -75, 64, 82);
      path([-38, -74, 0, -100, 38, -74], shade);
      path([-29, -76, 0, -95, 29, -76], stone, light);
      rect(-37, -75, 74, 5, light);
      for (let d of [-1, 1]) {
        path([0, -81, d * 4, -84, d * 11, -84, d * 11, -78, d * 5, -78, 0, -76], '#e4d7aa');
        rect(25 * d - 4, -65, 8, 68, light);
        rect(25 * d - 6, -69, 12, 6, stone);
      }
      arch(0, 2, 17, 37);
      for (let j = 0; j < 5; j++) line([-9 - j * 2, -14 + j * 4, 9 + j * 2, -14 + j * 4], '#49675c', 1.8);
      stair(0, 3, 39, 4);
      for (let d of [-1, 1]) {
        for (let k = 0; k < 5; k++) line([d * 78, 10, d * (72 + 3 * k), -4 - ((k * 7) % 14)], '#90905f', 2);
        line([d * 35, 11, d * 69, 11], '#89ada4', 1.6);
      }
      break;
    }
    case 'supply-march': {
      oval(0, 16, 105, 17, '#29413c66');
      for (let x of [-78, -53, -25, 24, 53, 78]) {
        timber(x, -28, x, 20, 7);
        rect(x - 5, 8, 10, 4, shade);
        if (x < 66) timber(x, 15, x + 20, -3, 3);
      }
      rect(-68, -58, 136, 55, '#705640');
      for (let j = -64; j < 68; j += 6) line([j, -57, j, -4], '#ad8558', 1.6);
      cap(-76, -60, 152, 25);
      for (let d of [-1, 1]) {
        timber(65 * d, -57, 65 * d, -4);
        timber(65 * d, -38, 42 * d, -56, 4);
        rect(d * 48 - 10, -39, 20, 16, '#303f35');
        for (let k = -7; k <= 8; k += 5) line([d * 48 + k, -38, d * 48 + k, -24], oak, 2);
      }
      rect(-28, -61, 56, 57, shade);
      rect(-21, -48, 42, 43, '#5b483a');
      for (let k = -43; k < -4; k += 6) line([-20, k, 20, k], oak, 1.5);
      for (let d of [-1, 1]) {
        timber(19 * d, -46, d * 3, -9, 3);
        rect(d * 17 - 2, -48, 4, 43, wood);
      }
      line([0, -48, 0, -4], ink, 2);
      rect(-19, -32, 38, 5, shade);
      rect(-5, -31, 10, 9, gold);
      oval(0, -27, 1.5, 2, ink);
      path([-34, -57, 0, -91, 34, -57], roof);
      line([-36, -57, 0, -92, 36, -57], oak, 3);
      for (let j of [-1, 0, 1]) path([j * 10 - 4, -62, j * 10, -71, j * 10 + 4, -62], light);
      deck(-80, -6, 160, 10);
      deck(-21, 6, 42, 16);
      crate(39, -2);
      crate(55, 1, 12);
      timber(-77, -40, -77, 2, 4);
      timber(-43, -40, -43, 2, 4);
      timber(-77, -40, -43, -40, 3);
      for (let x = -76; x <= -50; x += 6) line([x, -38, x + 4, -15], gold);
      for (let y = -34; y < -13; y += 5) line([-75, y, -60, y + 4, -46, y], gold);
      rect(77, -24, 6, 43, '#e1d3a8');
      for (let t = -21; t < 19; t += 5) line([78, t, 81, t], dark, 1.5);
      break;
    }
    case 'supply-highlands': {
      apron(88);
      slab(-71, -60, 142, 63);
      cap(-75, -60, 150, 23);
      for (const d of [-1, 1]) {
        const x = d * 55;
        rect(x - 12, -43, 24, 22, shade);
        for (let k = -8; k <= 8; k += 4) line([x + k, -41, x + k, -21], gold, 1.4);
        rect(x - 15, -21, 30, 4, oak);
        rect(x - 14, -16, 28, 16, wood);
        for (let k of [-12, 12]) rect(x + k - 2, -15, 4, 15, oak);
        if (d < 0) {
          line([x, -21, x, -35], gold, 2);
          line([x - 10, -32, x + 10, -32], gold, 2);
          for (let i of [-7, 7]) path([x + i - 4, -26, x + i + 4, -26, x + i, -23], gold, null);
        } else crate(x - 6, -17, 12);
      }
      slab(-34, -84, 68, 90);
      rect(-37, -87, 74, 6, light);
      for (let x = -34; x < 35; x += 14) rect(x, -94, 11, 8, stone);
      sealedDoor(0, 4, 21, 31);
      stair(0, 4, 45, 3);
      banner(0, -80);
      for (let d of [-1, 1]) {
        path([d * 27, -60, d * 36, -66, d * 43, -82, d * 42, -66, d * 36, -56, d * 28, -51], '#e3d8b7');
        slit(d * 29, -28);
      }
      break;
    }
    case 'abyss': {
      // Upper eyrie, exposed launching frame, landing, then a stair
      // climbing across the scarp from the one ground-level entrance.
      oval(0, 12, 139, 16, '#28202555');
      rock(9, 0, 93, 118);
      rock(76, 1, 41, 89);
      rock(-72, 0, 49, 77);
      rock(111, 3, 25, 36);
      rock(-112, 5, 28, 39);
      for (const [x, y] of [
        [-109, -13],
        [-81, -47],
        [82, -51],
        [61, -11],
        [113, -16],
      ]) {
        line([x - 4, y, x + 5, y - 1, x + 8, y - 4], stone, 1.4);
        line([x - 3, y + 4, x + 3, y + 3], ink, 0.8);
      }
      slab(2, -112, 66, 39);
      cap(-3, -112, 76, 18);
      for (let a of [15, 35, 55]) arch(a, -81, 5, 14, '#302932', stone);
      pennant(47, -129);
      // Wind vane and open takeoff truss. No finished fleet.
      timber(-61, -98, -25, -60);
      timber(-23, -98, -23, -54);
      path([-59, -108, 5, -108, 5, -98, -82, -98], wood);
      for (let x = -52; x <= 2; x += 8) line([x, -108, x - 9, -98], oak, 2);
      timber(-84, -98, 6, -98, 6);
      for (let a = -79; a < 2; a += 13) timber(a, -101, a - 3, -108, 3);
      timber(-58, -108, 5, -108, 3);
      line([-65, -98, -65, -78, -59, -72, -54, -77], ink, 2);
      oval(-65, -89, 4, 4, oak, ink);
      rect(-29, -84, 100, 7, shade);
      for (let j = -26; j <= 67; j += 13) rect(j, -90, 8, 8, stone);
      const flight = (x, y, d, n) => {
        path([x - 13, y, x + 13, y, x + 13 + d * n * 7, y - n * 4, x - 13 + d * n * 7, y - n * 4], shade);
        for (let i = 0; i < n; i++) {
          const u = x + i * d * 7,
            v = y - i * 4;
          line([u - 12, v, u + 12, v], light, 2.4);
          line([u - 12, v + 1.5, u + 12, v + 1.5], ink, 0.85);
        }
      };
      line([-86, -50, -21, -87], ink, 4);
      line([-86, -50, -21, -87], light, 2);
      flight(-68, -44, 1, 9);
      rect(-86, -46, 40, 6, stone);
      for (let x of [-85, -72, -59]) rect(x, -50, 8, 5, stone);
      flight(-28, -19, -1, 7);
      rock(-88, 8, 24, 31);
      rock(80, 2, 46, 54);
      // Portcullis raised so the steps are visible through it.
      for (let d of [-1, 1]) {
        const x = d * 32;
        path([x - 9, 9, x - 7, -40, x, -67, x + 7, -40, x + 9, 9], roof);
        line([x, -63, x, -38, x + 2, 7], tile, 2);
        for (let y = -34; y < 6; y += 13) rect(x - 8, y, 16, 3, stone);
      }
      path([-30, -36, -18, -54, 0, -47, 18, -54, 30, -36, 24, -27, -24, -27], tile);
      path([-20, -45, -6, -41, 0, -46, 6, -41, 20, -45, 7, -35, 0, -33, -7, -35], gold);
      rect(-23, -27, 46, 35, '#211f26');
      for (let k = 0; k < 7; k++) line([-8 - k * 2, -17 + 4 * k, 6 + k * 2, -17 + 4 * k], stone, 2.2);
      for (let k = -18; k < 20; k += 9) path([k - 2, -27, k + 2, -27, k, -18], light);
      stair(0, 7, 48, 3);
      break;
    }
    case 'citadel': {
      // Foreshortened academy court. Keep the middle open to the gateway.
      apron(125, 12);
      slab(-77, -93, 154, 55);
      cap(-86, -94, 172, 23);
      for (let x = -65; x < 70; x += 13) slit(x, -74, '#302b3e');
      for (let d of [-1, 1]) {
        const x = d * 76;
        slab(x - 13, -110, 26, 61);
        rect(x - 16, -113, 32, 7, shade);
        path([x - 21, -113, x, -135, x + 21, -113], roof);
        line([x - 22, -113, x + 22, -113], gold, 2);
        line([x, -134, x + 8, -114], tile, 1.7);
        slit(x, -93);
      }
      slab(-105, -54, 210, 58);
      rect(-107, -56, 214, 5, shade);
      for (let x = -104; x < 105; x += 14) rect(x, -63, 9, 8, light);
      for (let d of [-1, 1]) {
        const x = d * 97;
        for (let t of [52, 71]) slit(d * t, -31, '#302b3e');
        slab(x - 17, -73, 34, 83);
        rect(x - 20, -76, 40, 7, light);
        for (let t of [-10, 0, 10]) rect(x + t - 3, -67, 6, 13, '#282236');
        path([x - 25, -76, x, -103, x + 25, -76], roof);
        path([x - 25, -76, x, -103, x - 6, -76], tile);
        line([x - 25, -76, x + 25, -76], gold, 2);
        line([x - 16, -85, x + 16, -85], gold, 1);
        slit(x, -28, '#332a3c');
        rect(x - 20, 4, 40, 7, shade);
      }
      slab(-40, -77, 80, 89);
      rect(-43, -80, 86, 7, light);
      for (let x = -40; x < 41; x += 15) rect(x, -87, 10, 9, stone);
      arch(0, 10, 23, 37, '#272234');
      for (let i = -19; i < 21; i += 6) {
        const y = -27 - Math.sqrt(22 * 22 - i * i);
        rect(i, y, 2, -22 - y, stone);
      }
      rect(-23, -26, 46, 3, shade);
      for (let x of [-32, 32]) banner(x, -62);
      path([-11, -68, 11, -68, 9, -57, 0, -51, -9, -57], roof, gold);
      path([-7, -65, -3, -61, 0, -66, 3, -61, 7, -65, 5, -58, -5, -58], gold, null);
      for (let j = 0; j < 4; j++) line([-11 - j * 3, -2 + j * 4, 11 + j * 3, -2 + j * 4], shade, 2);
      stair(0, 11, 50, 3);
      break;
    }
    case 'supply-crown': {
      oval(0, 7, 94, 14, '#18152088');
      rock(-8, 1, 71, 82);
      rock(-59, 6, 33, 48);
      rock(54, 3, 38, 52);
      rock(28, -38, 35, 36);
      // Reinforced inner cut and volcanic side roost.
      slab(-34, -45, 68, 53);
      path([-24, 7, -24, -23, -12, -38, 12, -38, 24, -23, 24, 7], shade, gold, 2);
      path([-20, 7, -20, -22, -10, -34, 10, -34, 20, -22, 20, 7], '#312738');
      for (let d of [-1, 1]) {
        line([d * 18, -19, d * 5, -12, d * 5, 7], tile, 3);
        for (let j of [-18, -4]) rect(d * 13 - 6, j, 12, 4, '#886349');
      }
      line([0, -33, 0, 6], stone, 2);
      oval(0, -11, 9, 9, gold, ink);
      oval(0, -11, 6, 6, roof, ink);
      rect(-1, -13, 2, 5, gold, null);
      for (let x of [-31, 31]) {
        rect(x - 4, -44, 8, 51, shade);
        rect(x - 5, -24, 10, 4, gold);
      }
      rect(-37, -52, 74, 9, stone);
      banner(0, -72);
      arch(-59, 5, 14, 9, '#292331', shade);
      oval(-59, 5, 17, 5, '#988356', ink);
      for (let j = -10; j < 8; j += 5) line([-59 + j, 3, -54 + j, 7], gold, 1.5);
      deck(38, 1, 39, 5);
      crate(43, 0, 18);
      crate(62, 0, 13);
      rect(48, -14, 8, 8, '#973d35', gold);
      timber(40, -36, 40, 2, 3);
      timber(78, -36, 78, 2, 3);
      cap(33, -34, 52, 9);
      for (let x = 46; x < 78; x += 8) path([x, -32, x - 3, -26, x, -20, x + 3, -27], '#c9a57d');
      stair(0, 7, 40, 3);
      break;
    }
    case 'mine': {
      rock(-12, 0, 92, 101);
      rock(-83, 6, 35, 56);
      rock(73, 4, 44, 69);
      rock(-106, 8, 18, 25);
      rock(109, 6, 22, 24);
      original();
      // Flush last ties and transfer pad, without covering the portal rails.
      path([-35, 27, 35, 27, 42, 42, -42, 42], shade);
      for (let y of [29, 34, 39]) line([-35, y, 35, y], wood, 3);
      for (let d of [-1, 1]) line([d * 23, 27, d * 27, 41], '#adb0a2', 3);
      oval(-78, 11, 6, 6, shade, ink);
      oval(-51, 11, 6, 6, shade, ink);
      path([-86, -9, -44, -9, -49, 7, -80, 7], wood);
      for (let j = 0; j < 5; j++) rock(-80 + j * 7, -9, 5, 6 + (j % 2) * 4);
      rect(-87, -10, 44, 4, stone);
      break;
    }
    case 'side-frontier-shrine': {
      original();
      // A drilled squad keeps its equipment off the ritual stair.
      timber(54, -21, 54, 12, 3);
      timber(85, -21, 85, 12, 3);
      timber(52, -19, 87, -19, 3);
      for (let x of [59, 70, 81]) {
        path([x - 6, -14, x + 6, -14, x + 5, 0, x, 6, x - 5, 0], roof, oak);
        oval(x, -7, 2, 2, light, ink);
      }
      break;
    }
    case 'side-highlands-signal': {
      original();
      // Stacked beacon fuel beneath its own lean-to.
      timber(51, -22, 51, 12, 3);
      timber(78, -22, 78, 12, 3);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4 - j; i++) oval(53 + i * 8 + j * 4, 8 - j * 7, 4, 4, oak, ink);
      path([44, -19, 44, -25, 85, -19, 85, -13], roof);
      break;
    }
    case 'side-march-watchhouse': {
      original();
      for (let d of [-1, 1]) {
        const x = d < 0 ? -45 : 20;
        rect(x, 5, 25, 10, '#566e6299', null);
        line([x, 6, x + 10, 4, x + 17, 6, x + 25, 5], '#b1b49a', 1.3);
        for (let j = 0; j < 4; j++) line([d * 43, 16, d * (39 + j * 4), -j * 4], '#9a965e', 1.8);
      }
      break;
    }
    case 'side-vale-cellars': {
      original();
      c.translate(-16, 19);
      oval(-47, 13, 14, 4, '#24241c4d');
      path([-58, -2, -36, -2, -39, 11, -55, 11], wood);
      for (let y of [0, 4, 8]) line([-55, y, -39, y], oak, 1.5);
      for (let i = 0; i < 6; i++)
        oval(-55 + i * 3, -2 - (i % 3) * 2, 3, 3, i % 2 ? '#c35532' : '#d89747', ink);
      line([-57, -3, -53, -12, -44, -12, -37, -3], oak, 2);
      break;
    }
    case 'side-crown-foundry': {
      path([-39, 10, 39, 10, 56, 36, -56, 36], shade);
      for (let x of [-28, 28]) line([x, 10, x * 1.32, 36], gold, 2);
      for (let y of [19, 26, 33]) line([-32, y, 32, y], stone, 1);
      original();
      break;
    }
    case 'crypt':
    case 'supply-vale':
      // Approved silhouettes. Only the shared label clearance changes.
      original();
      break;
    default:
      c.restore();
      return false;
  }
  c.restore();
  return true;
}
