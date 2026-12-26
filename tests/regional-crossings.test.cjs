const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const V = require('../src/prototype/visuals');
const { createCanvas } = require('@napi-rs/canvas');
const game = new C('normal', 'ranger', () => 0.73);
let departure;
for (const [i, r] of C.data.regions.entries()) {
  game.enter(r.id);
  const z = game.zone();
  for (const [lo, hi] of C.rules.barriers[i].gaps) {
    const y = (lo + hi) / 2;
    const [west, east] = C.rules.channelBanks(i, y);
    const a = { x: west - 35, y }, b = { x: east + 35, y };
    assert(game.clearSegment(a, b, 15) && game.clearSegment(b, a, 15),
      r.id + ' must have a clear two-way crossing at ' + y);
  }
  const surface = createCanvas(640, 480);
  V.bridges(surface.getContext("2d"), p => ({ x: (p.x - p.y) * .1 + 320, y: (p.x + p.y) * .06 }), i);
  const render = (n, renderKind = 'npc') => {
    const c = createCanvas(500, 320),
      ctx = c.getContext('2d');
    ctx.translate(245, 200);
    ctx.scale(1.8, 1.8);
    V.draw(ctx, { ...n, renderKind }, { x: 0, y: 0 }, i);
    const pixels = Buffer.from(ctx.getImageData(0, 0, 500, 320).data);
    assert(pixels.some((v, index) => index % 4 === 3 && v), n.id);
    return pixels;
  };
  if (i)
    assert(
      departure.equals(
        render(z.npcs.find((n) => n.id === (i === 4 ? 'crown-travel-frontier-return' : 'return'))),
      ),
      r.id,
    );
  if (i < 4) {
    const outbound = z.npcs.find(n => n.id === 'outbound');
    departure = render(outbound);
    if (i === 0) {
      // Only the Greenwood departure displays the merchant's cloth.
      const carriage = render({ ...outbound, id: 'return' });
      assert(!carriage.equals(departure));
      departure = carriage;
    }
  }
  if (r.id === 'highlands') {
    const landing = z.props.filter((p) => p.id?.startsWith('appalachian-shore-'));
    assert(landing.some((p) => p.structure === 'rope-coil'));
    for (const prop of landing) render(prop, 'prop');
  }
  if (i === 1 || i === 2) {
    for (const [lo, hi] of C.rules.barriers[i].gaps) {
      const [l, h] = C.rules.channelBanks(i, (lo + hi) / 2);
      for (const e of [...z.props, ...z.nodes]) {
        assert(!(e.x > l - 18 && e.x < h + 18 && e.y > lo && e.y < hi), e.id);
      }
    }
  }
}
const raw = game.snapshot();
const chest = (z) => z.nodes.find((n) => n.id === 'tribute-march-causeway-toll');
Object.assign(chest(raw.zones.march), { x: 1552, y: 1737, amount: 43 });
const restored = C.restore(raw);
restored.enter('march');
const t = chest(restored.zone());
assert.equal(t.amount, 43);
assert(t.x > 1708 && !restored.blocked(t.x, t.y, 'march', 14));
assert.deepEqual(chest(C.restore(restored.snapshot()).zone()), t);
console.log('PASS four transport pairs, unobstructed decks, restored causeway toll balance and position');
