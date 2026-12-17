'use strict';
// Read-only world geometry. Controlled region selection, no progression claim.
const C = require('../../src/prototype/engine.js');
const rng = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
for (const seed of [0x47564101, 0x47564102, 0x47564103]) {
  const g = new C('normal', 'ranger', rng(seed));
  for (const [i, region] of C.data.regions.entries()) {
    g.s.zone = region.id;
    const zone = g.zone();
    const [x, y] = C.data.towns[i];
    const distance = (p) => Math.hypot(p.x - x, p.y - y);
    const core = g.townSafetyRadius('disengage');
    const healing = g.townSafetyRadius('healing');
    const services = {};
    const routes = {};
    const start = g.safe(x, y);
    for (const kind of ['supplier', 'recruiter', 'quests', 'rest', 'transport']) {
      const npc = zone.npcs
        .filter((n) => n.kind === kind)
        .sort((a, b) => distance(a) - distance(b))[0];
      if (!npc) continue;
      const point = npc.servicePoint || npc;
      // Sample walkable standing positions in the strict core. This does
      // not certify a continuous route, visibility, or quest availability.
      let overlap = false;
      for (let dx = -115; dx <= 115 && !overlap; dx += 5) {
        for (let dy = -115; dy <= 115; dy += 5) {
          const p = { x: point.x + dx, y: point.y + dy };
          if (
            dx * dx + dy * dy <= 115 * 115 &&
            distance(p) < core &&
            !g.blocked(p.x, p.y, region.id, 15)
          ) {
            overlap = true;
            break;
          }
        }
      }
      if (kind !== 'transport' || distance(point) < 600) {
        const path = g.route(start, point);
        const end = path.at(-1) || start;
        routes[kind] = {
          reaches:
            Math.hypot(end.x - point.x, end.y - point.y) <= 115 &&
            path.every((p, j) => g.clearSegment(j ? path[j - 1] : start, p, 15)),
          points: [start, ...path].map((p) => [Math.round(p.x), Math.round(p.y)]),
        };
      }
      services[kind] = [
        Math.round(point.x),
        Math.round(point.y),
        Math.round(distance(point)),
        overlap,
        Math.round(distance(npc)),
      ];
    }
    const hostile = zone.enemies
      .filter((e) => !e.neutral && e.hp > 0)
      .sort((a, b) => distance(a) - distance(b))[0];
    console.log(
      JSON.stringify({
        seed,
        town: region.town,
        x,
        y,
        core,
        healing,
        services,
        routes,
        nearest: hostile && [hostile.name, Math.round(distance(hostile))],
      }),
    );
  }
}
