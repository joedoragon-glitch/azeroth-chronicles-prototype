'use strict';
// Compare the runtime painters to the approved, isolated second pass.
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const FX = require('../src/prototype/combat-visuals');
const window = {};
require('node:vm').runInNewContext(
  require('node:fs').readFileSync(require.resolve('../tools/combat-feedback/pass2.js'), 'utf8'),
  { window },
);
const reference = createCanvas(200, 200), result = createCanvas(200, 200);
const ref = reference.getContext('2d'), ctx = result.getContext('2d');
const screen = ({ x, y }) => ({ x: 100 + .76 * (x - y), y: 120 + .27 * (x + y) });
const actor = { x: 0, y: 0 }, height = 54;
const point = screen(actor);
const specs = [
  ['critical', .7], ['interrupted', .45], ['sword', .2], ['arrow', .32], ['water', .32],
];
let samples = 0;
for (const [index, [kind, max]] of specs.entries()) {
  for (let step = 0; step < 24; step++) {
    const age = max * step / 24, angle = step * Math.PI / 12;
    const f = { ...actor, actor: 'companion', landed: true, max, life: max - age,
      directionX: Math.cos(angle), directionY: Math.sin(angle),
      ...(kind === 'water' ? { style: 'pet', petFamily: 'archive' } : { style: 'arrow' }) };
    ref.clearRect(0, 0, 200, 200);
    ctx.clearRect(0, 0, 200, 200);
    window.paint(ref, screen, index + 1, age, [f], actor, height);
    if (kind === 'arrow' || kind === 'water') FX.contact(ctx, screen, f);
    else if (kind === 'interrupted') FX.chargeInterrupted(ctx, screen, f, actor, height);
    else FX.combatFeedback(ctx, kind, kind === 'critical' ?
      { ...point, y: point.y - height - 33 } : point, f.life / f.max, false);
    assert(result.data().equals(reference.data()), kind + ' sample ' + step);
    assert.equal(ctx.globalAlpha, 1);
    samples++;
  }
}
const impact = { type: 'projectileImpact', actor: 'companion', source: 'keeper',
  target: 'enemy', x: 0, y: 0, style: 'pet', petFamily: 'archive', landed: true };
const game = { s: { party: [] }, zone: () => ({ enemies: [] }) };
const hits = [{ type: 'hit', ...actor }, { type: 'hit', ...actor, soldierSword: true }];
const pair = FX.queue([...hits, impact], game);
assert.equal(pair.filter(f => f.type === 'contact').length, 1);
assert.equal(pair.filter(f => f.type === 'impact' && f.soldierSword).length, 1);
const jet = FX.queue([...hits.slice(0, 1), { ...impact, petSkillSlot: 1 },
  { type: 'petSkill', source: 'keeper', stage: 'impact', petFamily: 'archive',
    physicalProjectile: true, slot: 1, ...actor }], game);
assert.deepEqual(jet.map(f => f.type), ['petSkill']);
const hero = FX.queue([{ ...impact, actor: 'hero', source: 'hero', class: 'ranger',
  slot: 1, style: 'arrow', petFamily: undefined }], game);
assert(hero.some(f => f.type === 'heroSkill'));
assert(!hero.some(f => f.type === 'contact'));
console.log('PASS ' + samples + ' approved artwork samples, simultaneous contact and skill ownership');

// The Spanish interruption follows the live actor even if the original point is stale.
const priorDocument = global.document;
try {
  global.document = { documentElement: { lang: 'es-419' } };
  const draw = life => {
    const trace = [];
    const spy = new Proxy({}, { get: (_, key) => (...args) => trace.push([key, ...args]) });
    FX.chargeInterrupted(spy, screen, { x: -900, y: -900, life, max: .45 }, actor, height, true);
    return trace;
  };
  const still = draw(.33);
  assert.deepEqual(still.find(op => op[0] === 'translate'), ['translate', point.x, point.y]);
  assert.equal(still.find(op => op[0] === 'fillText')[1], 'Interrumpida');
  assert.deepEqual(draw(.08), still);
} finally {
  if (priorDocument === undefined) delete global.document;
  else global.document = priorDocument;
}
