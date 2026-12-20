/* World-anchored Dark Crown geology and older-ground habitat. */
(function (root) {
  'use strict';

  const VERSION = 2;
  const PAINT_REVISION = 5;
  const WORLD_SIZE = 3800;
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const smooth = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  function hash2(x, y, salt = 0) {
    let h = Math.imul(x | 0, 0x1f123bb5) ^ Math.imul(y | 0, 0x5f356495) ^ (salt | 0);
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Continuous across 80-unit floor diamonds and 512px Pixi background tiles.
  // Sample by world coordinates, never by screen coordinates or elapsed time.
  function noise(x, y, wavelength, salt = 0) {
    const gx = x / wavelength;
    const gy = y / wavelength;
    const ix = Math.floor(gx);
    const iy = Math.floor(gy);
    const u = smooth(gx - ix);
    const v = smooth(gy - iy);
    return mix(
      mix(hash2(ix, iy, salt), hash2(ix + 1, iy, salt), u),
      mix(hash2(ix, iy + 1, salt), hash2(ix + 1, iy + 1, salt), u),
      v,
    );
  }

  // Elliptical lava-flow lobes are authored shapes, not actor-blocking terrain.
  // age: 0 = new black lava; 1 = old weathered mineral ground.
  function flowMask(x, y, flow) {
    const c = Math.cos(flow.angle || 0);
    const s = Math.sin(flow.angle || 0);
    const dx = x - flow.x;
    const dy = y - flow.y;
    const ax = (dx * c + dy * s) / Math.max(1, flow.rx);
    const ay = (-dx * s + dy * c) / Math.max(1, flow.ry);
    const edge = 0.075 * (noise(x, y, 275, 301) - 0.5);
    return clamp((1.06 - Math.hypot(ax, ay) + edge) / 0.16);
  }

  // Kīpuka-like older-ground habitat: irregular concentric island edge with
  // a soil/vegetation core. The island objects are explicitly authored later.
  function islandMask(x, y, islands) {
    let mask = 0;
    for (const island of islands) {
      const dx = (x - island.x) / Math.max(1, island.rx);
      const dy = (y - island.y) / Math.max(1, island.ry);
      const bend = (noise(x, y, 120, island.seed || 79) - 0.5) * 0.16;
      const d = Math.hypot(dx, dy) + bend;
      mask = Math.max(mask, smooth(clamp((1.1 - d) / 0.38)));
    }
    return mask;
  }

  // The view/terrain owner must supply site-aware heat/hazard intensity and
  // vegetation exclusions at integration. In particular no plants may appear
  // on the real lava river, the two crossings, roads or hot industrial pads.
  function sample(x, y, options = {}) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    const flows = options.flows || [];
    const islands = options.islands || [];
    let age = clamp(0.33 + 0.55 * noise(x, y, 680, 17) + 0.12 * (noise(x, y, 245, 23) - 0.5));
    let flow = 0;
    for (const lobe of flows) {
      const influence = flowMask(x, y, lobe);
      age = mix(age, clamp(lobe.age), influence);
      flow = Math.max(flow, influence);
    }
    const island = islandMask(x, y, islands);
    age = mix(age, Math.max(age, 0.88), island);
    const cinder = clamp(0.25 + 0.76 * noise(x, y, 390, 41) - 0.24 * flow);
    const fracture = clamp(0.3 * noise(x, y, 95, 53) + 0.7 * noise(x, y, 205, 59));
    const oxidization = clamp((age - 0.3) * noise(x, y, 290, 71));
    const hazard = clamp(typeof options.hazardAt === 'function' ? options.hazardAt(x, y) : 0);
    const excluded = clamp(
      typeof options.exclusionAt === 'function' ? options.exclusionAt(x, y) : 0,
    );
    const cool = (1 - hazard) * (1 - excluded);
    const soil = clamp((age - 0.5) * 0.54 + island * 0.8 + cinder * 0.12) * cool;
    const pioneer = clamp(soil * 0.4 + island * 0.36) * cool;
    const shrubs = clamp((soil - 0.28) * 0.75 + island * 0.25) * cool;
    const trees = clamp((island - 0.68) * 0.65) * cool;
    return {
      age,
      flow,
      cinder,
      fracture,
      oxidization,
      island,
      soil,
      pioneer,
      shrubs,
      trees,
      // Material classification is a painter suggestion, not physical collision.
      material:
        age < 0.3
          ? 'young-basalt'
          : cinder > 0.66
            ? 'cinder-ash'
            : fracture > 0.64
              ? 'clinker'
              : 'weathered-basalt',
    };
  }

  // Long flows travel away from the main fissure. Short overlapping lobes
  // leave pockets of weathered rock between successive eruptions.
  const flows = [
    { x: 1060, y: 380, rx: 560, ry: 225, angle: -0.35, age: 0.35 },
    { x: 1600, y: 880, rx: 780, ry: 310, angle: -0.53, age: 0.14 },
    { x: 2130, y: 1150, rx: 940, ry: 310, angle: 0.19, age: 0.24 },
    { x: 800, y: 1740, rx: 710, ry: 300, angle: 0.24, age: 0.19 },
    { x: 660, y: 2520, rx: 560, ry: 310, angle: -0.49, age: 0.23 },
    { x: 1740, y: 2960, rx: 760, ry: 310, angle: 0.58, age: 0.14 },
    { x: 3000, y: 3210, rx: 730, ry: 350, angle: 0.31, age: 0.34 },
  ];
  const islands = Object.freeze([
    Object.freeze({ id: 'ash-refuge', x: 365, y: 2010, rx: 205, ry: 160, seed: 111 }),
    Object.freeze({ id: 'southwest', x: 710, y: 3120, rx: 275, ry: 205, seed: 143 }),
    Object.freeze({ id: 'southern-fold', x: 1770, y: 3410, rx: 240, ry: 195, seed: 181 }),
  ]);
  const authored = { flows, islands };
  const crownwatchShelf = { x: 940, y: 390, rx: 310, ry: 145, angle: 0.24 };
  const workyardMargins = [
    { x: 2930, y: 890, rx: 270, ry: 180, angle: -0.38 },
    { x: 3000, y: 1280, rx: 220, ry: 135, angle: 0.23 },
    { x: 1980, y: 2730, rx: 270, ry: 180, angle: 0.27 },
    { x: 2230, y: 2200, rx: 210, ry: 160, angle: -0.37 },
  ];
  const roostScar = { x: 1780, y: 3270, rx: 185, ry: 95, angle: 0.35 };

  function samplePaintField(x, y) {
    const field = sample(x, y, authored);
    const shelf = flowMask(x, y, crownwatchShelf);
    const scoria = workyardMargins.reduce(
      (coverage, margin) => Math.max(coverage, flowMask(x, y, margin)),
      0,
    );
    const scar = flowMask(x, y, roostScar);
    // Mineral gradients are underlays. Roads, yards and the lava channel
    // keep their original geometry and overpaint the local geology.
    return {
      ...field,
      cinder: Math.max(field.cinder, scoria * 0.84, scar * 0.92),
      island: field.island * (1 - scar),
      shelf,
      scoria,
      scar,
    };
  }
  function pigment(field) {
    const { age, oxidization, island, shelf, scoria, scar } = field;
    return [
      48 + age * 21 + oxidization * 18 - island * 5 - shelf * 9 + scoria * 9 - scar * 8,
      47 + age * 17 + island * 18 - shelf * 10 - scoria * 5 - scar * 11,
      57 + age * 19 - island * 20 - shelf * 8 - scoria * 8 - scar * 9,
    ];
  }
  const rgb = (channels) => 'rgb(' + channels.map(Math.round).join(',') + ')';
  // Cache only the finite world lattice of tile centers and shared vertices.
  // The authored field is immutable, so the cache is independent of camera,
  // renderer, save and time. Arbitrary coordinates remain uncached.
  const paintedFields = new Map();
  function authoredPaintField(x, y) {
    if (x < 0 || y < 0 || x > WORLD_SIZE + 80 || y > WORLD_SIZE + 80 || x % 80 !== y % 80 || x % 40)
      return samplePaintField(x, y);
    const key = x * (WORLD_SIZE + 81) + y;
    let field = paintedFields.get(key);
    if (!field) {
      field = samplePaintField(x, y);
      paintedFields.set(key, field);
    }
    return field;
  }
  function tilePigment(ctx, p, x, y, field) {
    if (typeof ctx.createLinearGradient !== 'function') return rgb(pigment(field));
    // Adjacent diamonds sample their shared world vertices. Shade across the
    // dominant axis to soften seams while keeping the mineral colors local.
    const left = pigment(authoredPaintField(x, y + 80));
    const right = pigment(authoredPaintField(x + 80, y));
    const top = pigment(authoredPaintField(x, y));
    const bottom = pigment(authoredPaintField(x + 80, y + 80));
    const delta = (a, b) => a.reduce((sum, value, index) => sum + Math.abs(value - b[index]), 0);
    const horizontal = delta(left, right) >= delta(top, bottom);
    const gradient = horizontal
      ? ctx.createLinearGradient(p.x - 60.8, p.y, p.x + 60.8, p.y)
      : ctx.createLinearGradient(p.x, p.y, p.x, p.y + 43.2);
    gradient.addColorStop(0, rgb(horizontal ? left : top));
    gradient.addColorStop(0.5, rgb(pigment(field)));
    gradient.addColorStop(1, rgb(horizontal ? right : bottom));
    return gradient;
  }
  // Lay down overlapping tongues of solid rock in the direction of each
  // authored flow. Neighbouring diamonds see the same shapes through a clip.
  let crust;
  function buildCrust() {
    const tiles = new Map();
    for (const [i, f] of flows.entries()) {
      const ca = Math.cos(f.angle),
        sa = Math.sin(f.angle);
      for (let j = 0; j < Math.ceil((f.rx * f.ry) / 5150); j++) {
        const rnd = (k) => hash2(i, j, 3170 + k);
        const angle = rnd(0) * Math.PI * 2,
          rad = Math.sqrt(rnd(1)) * 0.94;
        const a = f.rx * Math.cos(angle) * rad,
          b = f.ry * Math.sin(angle) * rad;
        const x = f.x + ca * a - sa * b,
          y = f.y + sa * a + ca * b;
        const direction = f.angle + (b / f.ry) * 0.42 + (rnd(2) - 0.5) * 0.65;
        const len = 50 + rnd(3) * 96,
          width = 36 + rnd(4) * 51;
        const c = Math.cos(direction),
          s = Math.sin(direction);
        const shape = { x, y, len, width, c, s, shade: rnd(5), split: rnd(6), bend: rnd(7) - 0.5 };
        const dx = Math.abs(c) * len + Math.abs(s) * width,
          dy = Math.abs(s) * len + Math.abs(c) * width;
        for (let u = Math.floor((x - dx) / 80); u <= Math.floor((x + dx) / 80); u++)
          for (let v = Math.floor((y - dy) / 80); v <= Math.floor((y + dy) / 80); v++) {
            const key = u * 64 + v;
            if (!tiles.has(key)) tiles.set(key, []);
            tiles.get(key).push(shape);
          }
      }
    }
    return tiles;
  }
  function paintCrust(ctx, p, x, y) {
    crust ||= buildCrust();
    const shapes = crust.get((x / 80) * 64 + y / 80);
    if (!shapes?.length) return;
    ctx.save();
    ctx.clip();
    for (const { x: cx, y: cy, len, width, c, s, shade, split, bend } of shapes) {
      const point = (a, b) => {
        const u = cx - x + c * len * a - s * width * b,
          v = cy - y + s * len * a + c * width * b;
        return [p.x + (u - v) * 0.76, p.y + (u + v) * 0.27];
      };
      const start = point(-0.98, -0.11),
        end = point(0.93, bend * 0.5);
      ctx.beginPath();
      ctx.moveTo(...start);
      ctx.bezierCurveTo(...point(-0.42, -0.28), ...point(-0.16, -0.94), ...point(0.24, -0.66));
      ctx.bezierCurveTo(...point(0.56, -0.55), ...point(0.83, -0.86), ...end);
      ctx.bezierCurveTo(...point(0.99, 0.61), ...point(0.47, 0.38), ...point(0.24, 0.65));
      ctx.bezierCurveTo(...point(-0.1, 0.91), ...point(-0.61, 0.02), ...start);
      const [mx, my] = point(0, 0),
        vertical = 0.27 * (Math.abs(s + c) * len * 0.7 + Math.abs(c - s) * width * 0.62);
      const grad = ctx.createLinearGradient(mx, my - vertical, mx, my + vertical);
      grad.addColorStop(0, '#1c1b3055');
      grad.addColorStop(0.24, shade < 0.5 ? '#8177883d' : '#685c7542');
      grad.addColorStop(0.75, '#3533405c');
      grad.addColorStop(1, '#19192370');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(...point(-0.46, -0.26));
      ctx.bezierCurveTo(...point(-0.11, -0.74), ...point(0.09, -0.62), ...point(0.35, -0.51));
      ctx.quadraticCurveTo(...point(0.02, -0.52), ...point(-0.46, -0.26));
      ctx.fillStyle = '#b2a1a538';
      ctx.fill();
      if (split > 0.24) {
        const plate = point(0.18 + bend * 0.33, 0.08);
        ctx.beginPath();
        ctx.moveTo(...point(-0.55, 0.12));
        ctx.lineTo(...point(-0.07, 0.26));
        ctx.lineTo(...plate);
        ctx.lineTo(...point(0.13, -0.44));
        ctx.lineTo(...point(-0.22, -0.34 - bend * 0.2));
        ctx.lineTo(...point(-0.31, -0.08));
        ctx.closePath();
        ctx.fillStyle = shade > 0.48 ? '#97859631' : '#1f1c2b45';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(...point(0.21 + bend * 0.33, 0.06));
        ctx.lineTo(...point(0.42, 0.15));
        ctx.lineTo(...point(0.76, -0.09));
        ctx.lineTo(...point(0.48, -0.36));
        ctx.lineTo(...point(0.13, -0.44));
        ctx.closePath();
        ctx.fillStyle = '#71677940';
        ctx.fill();
        const joint = point(0.18 + bend * 0.33, 0.08);
        ctx.beginPath();
        ctx.moveTo(...point(-0.55, 0.12));
        ctx.lineTo(...point(-0.07, 0.26));
        ctx.lineTo(...joint);
        ctx.lineTo(...point(0.13, -0.44));
        ctx.lineTo(...point(0.21 + bend * 0.33, 0.06));
        ctx.lineTo(...point(0.42, 0.15));
        ctx.lineTo(...point(0.76, -0.09));
        ctx.lineTo(...point(0.43, 0.21));
        ctx.lineTo(...point(0.18 + bend * 0.33, 0.15));
        ctx.lineTo(...point(-0.06, 0.29));
        ctx.closePath();
        ctx.fillStyle = '#1b1927bb';
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function paintTile(ctx, p, x, y) {
    // The renderer owns the 80-unit world diamond. Anchoring the grain to
    // this lattice keeps Canvas windows and overlapping Pixi tiles consistent.
    const field = authoredPaintField(x + 40, y + 40);
    ctx.fillStyle = tilePigment(ctx, p, x, y, field);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 60.8, p.y + 21.6);
    ctx.lineTo(p.x, p.y + 43.2);
    ctx.lineTo(p.x - 60.8, p.y + 21.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 1;
    ctx.stroke();
    paintCrust(ctx, p, x, y);
    const tileX = x / 80,
      tileY = y / 80;
    // Select marks by substrate so a lava lobe, a broken flow edge and a
    // cinder bed read differently at gameplay zoom. All share the tile cache.
    const smoothFlow = field.material === 'young-basalt' && field.fracture < 0.58 && field.cinder < 0.66;
    const clinker = !smoothFlow && field.fracture > 0.58 && field.cinder < 0.66;
    const grainCount = Math.round(3 + 5 * field.cinder);
    const mineralGlint = field.scoria > 0.35 ? '#c384653d' : '#c7b0a92c';
    for (let n = 0; n < grainCount; n++) {
      const u = 10 + hash2(tileX, tileY, 401 + n * 23) * 60;
      const v = 10 + hash2(tileX, tileY, 719 + n * 31) * 60;
      const px = p.x + (u - v) * 0.76,
        py = p.y + (u + v) * 0.27;
      const variation = hash2(tileX, tileY, 907 + n * 47);
      ctx.beginPath();
      if (clinker && n === 0 && variation > 0.45) {
        const span = 3 + variation * 8;
        const bend = variation > 0.72 ? 1 : -1;
        ctx.strokeStyle = bend > 0 ? '#91839228' : '#191a2645';
        ctx.lineWidth = 1.2;
        ctx.moveTo(px - span, py + bend * 2);
        ctx.lineTo(px - span * 0.25, py - bend * 3);
        ctx.lineTo(px + span * 0.25, py + bend * 2);
        ctx.lineTo(px + span, py - bend);
      } else {
        ctx.strokeStyle = n % 3 === 0 ? mineralGlint : '#20202d42';
        ctx.lineWidth = 0.8 + variation * 0.6;
        ctx.moveTo(px, py);
        ctx.lineTo(px + 0.6 + variation * 2.4, py - variation);
      }
      ctx.stroke();
    }
  }

  const api = Object.freeze({
    VERSION,
    PAINT_REVISION,
    WORLD_SIZE,
    hash2,
    noise,
    flowMask,
    islandMask,
    sample,
    islands,
    paintTile,
  });
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeDarkCrownLandscape = api;
})(typeof window !== 'undefined' ? window : globalThis);
