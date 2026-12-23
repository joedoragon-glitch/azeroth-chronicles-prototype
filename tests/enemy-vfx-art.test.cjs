'use strict';
const assert = require('node:assert/strict'),
  { createCanvas } = require('@napi-rs/canvas'),
  C = require('../src/prototype/engine.js'),
  V = require('../src/prototype/enemy-vfx.js'),
  Art = require('../src/prototype/enemy-vfx-art.js'),
  FX = require('../src/prototype/combat-visuals.js'),
  Inventory = require('../scripts/enemy-vfx-inventory.cjs');
const current = Inventory.collect();
const rows = [
  ...current,
  ...require('./fixtures/enemy-vfx-rogue-signatures.json').filter(
    (r) => !current.some((c) => c.id === r.id),
  ),
];
for (const r of rows)
  assert(
    Art.recipe(
      { id: r.id, variant: 'normal', role: r.id.includes('/ranged/') ? 'ranged' : 'melee' },
      { kind: r.kind, style: r.kind, effect: r.kind },
    ),
    r.id + ' authored recipe',
  );
for (const family of Object.keys(C.rules.attacks)) {
  const basic = V.describe({ type: 'boss', family }, { kind: 'melee', basic: true });
  assert.equal(Art.recipe(basic).action, 'contact', family + ' basic cannot repeat a special');
}
assert.equal(Art.recipe({ id: 'boss/crypt/5' }).action, 'ward');
assert.equal(Art.recipe({ id: 'boss/cindermaw/2' }).action, 'ward');
assert.equal(Art.petRecipe('crypt', 2).action, 'frost');
const c = new C('normal', 'paladin', () => 0.5);
c.s.party = [];
c.s.projectiles = [];
c.s.hazards = [];
c.zone().enemies = [];
c.line = () => true;
c.blocked = () => false;
Object.assign(c.hero, { x: 1500, y: 1700, hp: 100000, maxHp: 100000 });
const canvas = createCanvas(900, 600),
  ctx = canvas.getContext('2d'),
  screen = (p) => ({ x: 450 + (p.x - p.y - -200) * 0.76, y: 300 + (p.x + p.y - 3200) * 0.27 });
let count = 0;
for (const b of C.data.bosses)
  for (const form of ['normal', 'true'])
    for (let index = 0; index < C.rules.attacks[b.id].length; index++) {
      c.s.hazards = [];
      c.s.projectiles = [];
      c.effects = [];
      const e = c.bossEnemy(b, form, { x: 1400, y: 1700 });
      e.aggro = true;
      c.zone().enemies = [e];
      c.startAttack(e, c.hero, index);
      const before = JSON.stringify(c.s);
      Art.actors(ctx, screen, c, []);
      assert.equal(JSON.stringify(c.s), before, 'windup drawing stays pure');
      c.resolveAttack(e);
      e.telegraph = null;
      if (e.motion) for (let j = 0; j < 25 && e.motion; j++) c.advanceMotion(e, 0.05);
      let effects = FX.queue(c.effects, c);
      if (b.id === 'crypt' && index === 4) {
        // Exercise the boss hazard after release. The pet preview and the
        // generic combat outlines cannot satisfy this check.
        c.updateProjectiles(0.35);
        const ring = c.s.hazards.find((h) => h.slowOnly && h.kind === 'ring');
        assert(ring?.radius > 0);
        const paint = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          Art.ground(ctx, screen, c, []);
          return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        };
        const frost = paint();
        assert(frost.some((value, i) => i % 4 === 3 && value > 0));
        Art.rollback('boss/crypt/4', 'travel');
        assert(paint().every((value) => value === 0));
        Art.rollback('boss/crypt/4', 'travel', false);
        c.updateProjectiles(0.15);
        assert.notDeepEqual(paint(), frost);
      }
      assert(effects.length <= 40);
      for (let j = 0; j < 8; j++) {
        for (const f of effects) f.life = Math.max(0.01, f.max - j * 0.04);
        const before = JSON.stringify(c.s);
        Art.ground(ctx, screen, c, effects);
        Art.actors(ctx, screen, c, effects);
        for (const p of c.s.projectiles) Art.projectile(ctx, screen, p, c);
        assert.equal(JSON.stringify(c.s), before, 'resolved draw stays pure');
      }
      count++;
    }
// Exact truthful summon/ring warning language and real collision dimensions.
assert.deepEqual(
  FX.warningShapes({ kind: 'summon', x: 1, y: 2, radius: 100 }, [{ x: 1, y: 2, radius: 100 }]),
  [],
);
const ring = FX.warningShapes({ kind: 'ring', fromX: 0, fromY: 0 }, [])[0],
  max = Math.max(...ring.map((p) => p.x));
assert.equal(
  max,
  C.rules.combatGeometry.ringSpeed * C.rules.bossAreaGeometry.ringLife +
    C.rules.combatGeometry.ringHalfWidth,
);
// Death, travel, same-zone reentry and old event delivery cannot retain decoration.
const e = c.bossEnemy(c.boss('thorn'), 'normal', { x: 1400, y: 1700 });
c.zone().enemies = [e];
c.effects = [];
c.startAttack(e, c.hero, 0);
c.resolveAttack(e);
const events = c.effects.filter((f) => f.type === 'enemyVfx');
assert(Art.queue(events, c, []).length);
e.hp = 0;
assert.equal(Art.queue(events, c, []).length, 0);
e.hp = e.maxHp;
c.enter(c.zoneId);
assert.equal(Art.queue(events, c, []).length, 0);
// Crowd/dedup ceiling is shared with hero cues and no stage alters danger overlays.
c.zone().enemies = [e];
c.effects = [];
c.startAttack(e, c.hero, 0);
c.resolveAttack(e);
const fresh = c.effects.filter((f) => f.type === 'enemyVfx');
// Launch accents stay on the firing side and expire before contact decoration.
{
  const previousCast = e.telegraph;
  e.telegraph = null;
  const shotCtx = createCanvas(120, 120).getContext('2d');
  const project = (p) => ({ x: p.x - e.x + 60, y: p.y - e.y + 60 });
  const painted = () => shotCtx.getImageData(0, 0, 120, 120).data.some(Boolean);
  const renderRelease = (id, geometry = {}) => {
    const cue = {
      ...fresh.find((f) => f.stage === 'release'),
      x: e.x,
      y: e.y,
      identity: { id, variant: 'normal' },
      geometry: { x: e.x, y: e.y, ...geometry },
      life: 0.8,
      max: 1,
    };
    shotCtx.clearRect(0, 0, 120, 120);
    Art.actors(shotCtx, project, c, [cue]);
  };
  for (const id of [
    'boss/crypt/3',
    'boss/archive/4',
    'boss/citadel/3',
    'boss/cindermaw/3',
    'boss/cindermaw/4',
    'boss/darklord/5',
    'captain/supply-vale/4',
    'captain/supply-crown/4',
  ]) {
    renderRelease(id);
    assert(!painted(), id + ' does not display protection plates');
  }
  renderRelease('boss/crypt/5');
  assert(painted(), 'Anastylosis keeps its protection');
  renderRelease('rogue/ordinary/ranged/goblin/basic', {
    style: 'snare',
    rogueMove: true,
    radius: 64,
  });
  assert(
    shotCtx.getImageData(0, 0, 120, 40).data.some(Boolean),
    'Blinding Dust rises clear of the floor',
  );
  for (const row of rows.filter((r) => r.id.startsWith('projectile/'))) {
    const [, species, style] = row.id.split('/');
    const shot = { x: e.x, y: e.y, species, style, source: 'enemy', dx: 1, dy: 0, life: 1 };
    const identity = V.projectile({ species }, shot);
    const cue = {
      ...fresh.find((f) => f.stage === 'release'),
      identity,
      geometry: shot,
      x: e.x,
      y: e.y,
      life: 1,
      max: 1,
    };
    shotCtx.clearRect(0, 0, 120, 120);
    Art.actors(shotCtx, project, c, [cue]);
    assert(!painted(), row.id + ' does not guess a direction');
    for (const side of [-1, 1]) {
      const release = { ...cue, geometry: { ...shot, angle: side === 1 ? 0 : Math.PI } };
      Art.actors(shotCtx, project, c, [release]);
      assert(painted(), row.id + ' has a launch cue');
      assert(
        !shotCtx.getImageData(side === 1 ? 0 : 60, 0, 60, 120).data.some(Boolean),
        row.id + ' no mirrored marks',
      );
      shotCtx.clearRect(0, 0, 120, 120);
      Art.actors(shotCtx, project, c, [{ ...release, life: 0.8 }]);
      assert(!painted(), row.id + ' dissipates');
    }
    assert(Art.projectile(shotCtx, project, shot, c) && painted(), row.id + ' travels');
    shotCtx.clearRect(0, 0, 120, 120);
    Art.actors(shotCtx, project, c, [{ ...cue, stage: 'impact', target: 'hero' }]);
    assert(painted(), row.id + ' keeps contact');
    // A world heading can project onto the opposite screen half.
    const iso = (p) => ({
      x: 60 + 0.76 * (p.x - e.x - (p.y - e.y)),
      y: 60 + 0.27 * (p.x - e.x + p.y - e.y),
    });
    const turns = [];
    const rotate = shotCtx.rotate;
    shotCtx.rotate = function (angle) {
      turns.push(angle);
      return rotate.call(this, angle);
    };
    try {
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4,
          dx = Math.cos(angle),
          dy = Math.sin(angle);
        const heading = Math.atan2(0.27 * (dx + dy), 0.76 * (dx - dy));
        turns.length = 0;
        Art.projectile(shotCtx, iso, { ...shot, dx, dy }, c);
        assert(Math.cos(turns[0] - heading) > 0.999, row.id + ' projected flight ' + i);
        if (style === 'spit') {
          turns.length = 0;
          Art.actors(shotCtx, iso, c, [
            { ...cue, stage: 'impact', target: 'hero', geometry: { ...shot, angle, dx, dy } },
          ]);
          assert(
            turns.filter((v) => Math.cos(v - heading) > 0.999).length >= 3,
            row.id + ' impact follows flight ' + i,
          );
        }
      }
    } finally {
      shotCtx.rotate = rotate;
    }
  }
  e.telegraph = previousCast;
}
const many = Array.from({ length: 1000 }, (_, j) => ({
  ...fresh.find((f) => f.stage === 'release'),
  eventId: 1000 + j,
}));
const bounded = FX.queue(many, c);
assert.equal(bounded.length, 40);
assert.equal(FX.queue(many, c, bounded).length, 40);
const id = V.describe(e, e.telegraph);
Art.rollback(id.id, 'release');
assert(!Art.queue(fresh, c, []).some((f) => f.stage === 'release'));
Art.rollback(id.id, 'release', false);
assert.equal(
  Art.installManifest({
    version: 1,
    effects: { bad: { stages: { impact: { type: 'sprite', spriteKey: 'https://bad' } } } },
  }),
  false,
);
assert(Art.installManifest({ version: 1, effects: {} }));
// Distant world populations cannot multiply native body clipping work.
const originalEnemies = c.zone().enemies;
const clip = ctx.clip.bind(ctx);
let clips = 0;
ctx.clip = (...args) => {
  clips++;
  return clip(...args);
};
c.zone().enemies = [
  ...originalEnemies,
  ...Array.from({ length: 1000 }, (_, j) => ({
    id: 'far-' + j,
    hp: 100,
    x: 100000 + j,
    y: 100000,
    visualScale: 1,
  })),
];
Art.ground(ctx, screen, c, [
  { ...fresh[0], stage: 'impact', target: undefined, life: 0.3, max: 0.4 },
]);
assert(clips <= 4, 'body exclusions only rasterize visible actors, not 1,000 distant mobs');
ctx.clip = clip;
c.zone().enemies = originalEnemies;
console.log(
  'PASS ' +
    rows.length +
    ' authored recipes, ' +
    count +
    ' normal/TRUE animation draws, exact summon/ring cues, purity, death/travel/dedupe/crowd/rollback/fallback',
);
