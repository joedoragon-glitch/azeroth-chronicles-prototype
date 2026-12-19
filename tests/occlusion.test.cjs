'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { majorOccluder, occlusionPairs } = require('../src/prototype/renderer.js');

const obj = (renderKind, x, y, other = {}) => ({
  renderKind,
  x,
  y,
  sx: x,
  sy: y,
  ...other,
});
const project = (e) => ({ x: e.sx, y: e.sy });
const height = () => 85;
const hero = obj('hero', 100, 100, { id: 'hero', sx: 160, sy: 150 });
const house = obj('prop', 120, 120, { structure: 'house', sx: 164, sy: 172 });
const tree = obj('prop', 125, 125, { structure: 'dead-tree', decorative: true, sx: 180, sy: 178 });
const enemy = obj('enemy', 110, 110, { hp: 30, sx: 162, sy: 163 });
const civilian = obj('npc', 110, 110, { kind: 'teacher', sx: 161, sy: 163 });

assert(majorOccluder(house), 'houses are foreground obstacles');
assert(majorOccluder(tree), 'full-sized trees can hide characters');
assert(
  majorOccluder(obj('prop', 0, 0, { id: 'forest-0-0', r: 24, icon: '🌲' })),
  'Greenwood forests count as cover',
);
assert(
  majorOccluder(obj('prop', 0, 0, { id: 'forest-2-7', r: 24, icon: '🌳' })),
  'regional full-sized trees count as cover',
);
assert(
  !majorOccluder(obj('prop', 0, 0, { r: 10, icon: '🌲' })),
  'small tree-like clutter remains excluded',
);
assert(majorOccluder(obj('prop', 0, 0, { structure: 'vale-cottage', decorative: true })));
for (const structure of [
  'highland-wall',
  'crown-wall',
  'highland-smithy',
  'watchpost',
  'command-tent',
]) {
  assert(majorOccluder(obj('prop', 0, 0, { structure, decorative: true })), structure);
}
for (const structure of ['rock-cluster', 'mangrove']) {
  assert(
    majorOccluder(obj('prop', 0, 0, { structure, decorative: true })),
    'substantial natural cover: ' + structure,
  );
}
assert(majorOccluder(obj('building', 0, 0, { kind: 'barracks' })));
assert(majorOccluder(obj('npc', 0, 0, { kind: 'supplier' })), 'service building counts as cover');
for (const structure of ['sapling', 'pine-sapling', 'regrowth-birch', 'regrowth-willow']) {
  assert(
    majorOccluder(obj('prop', 0, 0, { structure, decorative: true })),
    'authored tree canopy: ' + structure,
  );
}
for (const structure of ['grass', 'stump', 'barrel', 'market']) {
  assert(!majorOccluder(obj('prop', 0, 0, { structure, decorative: true })), structure);
}
assert(!majorOccluder(obj('npc', 0, 0, { kind: 'quests' })), 'quest board is not cover');
assert(!majorOccluder({ ...house, interactionOnly: true }));

assert.equal(occlusionPairs([hero, house], project, height).length, 1, 'hero concealed by house');
assert.equal(
  occlusionPairs([house, hero], project, height).length,
  0,
  'no contour when hero draws in front',
);
assert.equal(occlusionPairs([hero, tree], project, height).length, 1, 'trees are supported');
assert.equal(occlusionPairs([hero, civilian], project, height).length, 0, 'NPC is not outlined');
assert.equal(
  occlusionPairs([hero, { ...house, sx: 400 }], project, height).length,
  0,
  'horizontal separation suppresses effect',
);
assert.equal(
  occlusionPairs([hero, { ...house, sy: 400 }], project, height).length,
  0,
  'distant foreground objects do not make outlines',
);
assert.equal(occlusionPairs([civilian, house], project, height).length, 0, 'NPCs never outlined');
assert.equal(
  occlusionPairs([enemy, house], project, height).length,
  1,
  'enemies get their own contour',
);
assert.equal(
  occlusionPairs([{ ...enemy, neutral: true }, house], project, height).length,
  0,
  'neutral creatures are not marked hostile',
);
assert.equal(
  occlusionPairs([hero, enemy, house], project, height)[0].actor.id,
  'hero',
  'hero takes priority in visually busy scenes',
);

// Regression guard: masks use actual transparent artwork. The character's
// interior is subtracted and the remaining rim intersects the foreground alpha.
const renderer = fs.readFileSync(path.join(__dirname, '../src/prototype/renderer.js'), 'utf8');
const sprites = fs.readFileSync(path.join(__dirname, '../src/prototype/sprites.js'), 'utf8');
assert(renderer.includes("edge.globalCompositeOperation = 'destination-out'"));
assert(renderer.includes("edge.globalCompositeOperation = 'destination-in'"));
assert(renderer.includes('ctx.globalAlpha = pair.selected ? 1 : 0.46'), 'a soft translucent rim, not a neon marker');
assert(renderer.includes('drawOcclusionOutlines(entities);'));
assert(sprites.includes('if (!options?.silhouette) overlay(ctx, e, p, entry, scale);'));

console.log(
  'PASS Soft occlusion contours are depth-gated, alpha-clipped and limited to major cover.',
);

// Pixel-level integration audit: exercise the real renderer with painted alpha
// masks, then compare its result to the exact same scene with the helper off.
const { createCanvas } = require('@napi-rs/canvas');
const Renderer = require('../src/prototype/renderer.js');
function rasterScene({
  actorKind = 'hero',
  structure = 'house',
  foreground = true,
  renderLayer = 'full',
  nowMs = 1000,
  inCombat = false,
  tapped = false,
  visit = null,
} = {}) {
  const surface = createCanvas(400, 330);
  const actor = obj(actorKind, 200, 200, {
    id: 'test-actor',
    name: 'Test actor',
    class: 'paladin',
    hp: 100,
    maxHp: 100,
  });
  const obstacle = obj('prop', foreground ? 220 : 180, foreground ? 220 : 180, {
    id: 'test-cover',
    structure,
    decorative: true,
  });
  const game = {
    hero:
      actorKind === 'hero'
        ? actor
        : obj('hero', 350, 350, { id: 'camera-hero', hp: 100, maxHp: 100 }),
    zoneId: 'vale',
    s: { time: 0, discovered: {}, quests: {}, statistics: { deaths: 0 }, rescued: {}, projectiles: [], loot: [], party: [] },
    mageSilenceActive: () => false,
    tutorialTownVisit: () => visit,
    // The original renderer's read-only Rogue status contract is present in the real Campaign.
    rogueEnemySilenced: () => false,
    rogueEnemyWithered: () => false,
    regionIndex: () => 0,
    zone: () => ({
      props: [obstacle],
      buildings: [],
      enemies: actorKind === 'enemy' ? [actor] : [],
      roads: [],
    }),
    supplyRoom: () => null,
    isDungeon: () => false,
    zoneSize: () => 450,
    visibleNPCs: () => (actorKind === 'npc' ? [actor] : []),
    visibleResourceNodes: () => [],
    activeLivingParty: () => (actorKind === 'ally' ? [actor] : []),
    night: () => false,
    manaCombatActive: () => inCombat,
    companionDisplayName: (unit) => unit.name,
    selectedHeroTarget: () => null,
    peace: false,
  };
  if (tapped) game.hero.order = { type: 'move', tapNPC: actor.id };
  const visuals = {
    height: (e) => (e.renderKind === 'prop' ? 85 : 65),
    draw(ctx, e, p) {
      ctx.save();
      if (e.renderKind === 'prop') {
        ctx.fillStyle = '#405d45';
        ctx.fillRect(p.x - 40, p.y - 75, 80, 90);
      } else {
        ctx.fillStyle = '#496593';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 36, 17, 24, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
    floor() {},
    terrain() {},
    roads() {},
    footpaths() {},
    bridges() {},
    atmosphere() {},
  };
  const painter = Renderer.create({
    renderLayer,
    canvas: surface,
    ctx: surface.getContext('2d'),
    getGame: () => game,
    platform: { cameraZoom: 1, cameraAnchor: () => ({ x: 190, y: 210 }) },
    chargePresentation: () => null,
    isPaused: () => false,
    Campaign: { dungeonIds: [], rules: require('../src/prototype/rules') },
    PrototypeVisuals: visuals,
    PrototypeCombatVisuals: { ground() {} },
    PrototypeSprites: null,
    PrototypeMaterials: null,
    now: () => nowMs,
  });
  return { surface, painter, actor };

}
function pixelsWithAndWithoutHelper(sceneOptions) {
  const previousDocument = global.document;
  try {
    const base = rasterScene(sceneOptions);
    // Disable only the outline helper, preserving the exact painter's order.
    delete global.document;
    base.painter.draw();
    const untouched = base.surface.getContext('2d').getImageData(0, 0, 400, 330).data;
    const assisted = rasterScene(sceneOptions);
    global.document = { createElement: () => createCanvas(384, 384) };
    assisted.painter.draw();
    const out = assisted.surface.getContext('2d').getImageData(0, 0, 400, 330).data;
    let changed = 0;
    for (let i = 0; i < out.length; i += 4) {
      if (
        Math.abs(out[i] - untouched[i]) +
          Math.abs(out[i + 1] - untouched[i + 1]) +
          Math.abs(out[i + 2] - untouched[i + 2]) >
        8
      )
        changed++;
    }
    return changed;
  } finally {
    if (previousDocument === undefined) delete global.document;
    else global.document = previousDocument;
  }
}
assert(
  pixelsWithAndWithoutHelper({ actorKind: 'hero', structure: 'sapling' }) > 25,
  'a character behind an authored tree canopy receives the bounded contour',
);
for (const renderLayer of ['full', 'overlay']) {
  for (const inCombat of [false, true]) {
    const scene = { actorKind: 'npc', renderLayer, foreground: false, inCombat };
    assert.equal(pixelsWithAndWithoutHelper(scene), 0, 'untapped NPC has no contour');
    const edge = pixelsWithAndWithoutHelper({ ...scene, tapped: true });
    assert(edge > 25 && edge < 650, 'selected NPC gets a silhouette edge in ' + renderLayer);
  }
  for (const actorKind of ['hero', 'enemy', 'ally']) {
    assert(
      pixelsWithAndWithoutHelper({ actorKind, renderLayer }) > 25,
      'peaceful ' + actorKind + ' keeps its outline in ' + renderLayer,
    );
    assert.equal(
      pixelsWithAndWithoutHelper({ actorKind, renderLayer, inCombat: true }),
      0,
      'combat suppresses ' + actorKind + ' outline in ' + renderLayer,
    );
  }
}
const behindHouse = pixelsWithAndWithoutHelper({ actorKind: 'hero' });
assert(behindHouse > 25, 'actual painted hero contour must be visible behind a house');
assert(behindHouse < 650, 'outline may touch edges but must not fill the character');
assert(
  pixelsWithAndWithoutHelper({ actorKind: 'enemy' }) > 25,
  'actual painted hostile contour must be visible',
);
assert.equal(
  pixelsWithAndWithoutHelper({ actorKind: 'npc' }),
  0,
  'a civilian behind cover must not acquire a halo',
);
assert.equal(
  pixelsWithAndWithoutHelper({ actorKind: 'hero', structure: 'grass' }),
  0,
  'a small prop must not trigger the overlay',
);
assert.equal(
  pixelsWithAndWithoutHelper({ actorKind: 'hero', foreground: false }),
  0,
  'cover behind the hero in painter order must never trigger the helper',
);
console.log(
  'PASS Painted masks reveal only bounded contour pixels behind genuine foreground cover.',
);



// #763 — retained Pixi silhouettes must follow the body's canonical visual
// position, rather than the still world/shadow foot. Record the exact 2D
// translate of the first mask canvas (the actor) without GPU readbacks.
function retainedMaskPlacement(nowMs, flipX = false, sourceRect = null) {
  const scene = rasterScene({ renderLayer: 'overlay', nowMs });
  const image = createCanvas(32, 48),
    brush = image.getContext('2d');
  brush.fillStyle = '#fff';
  brush.fillRect(4, 5, 24, 40);
  const retained = {
    image,
    dx: -16,
    dy: -48,
    width: 32,
    height: 48,
    flipX,
    ...(sourceRect ? { sourceRect } : {}),
  };
  scene.painter.setSilhouetteFrames(new WeakMap([[scene.actor, retained]]));
  const priorDocument = global.document,
    translations = [], surfaces = [], composites = [];
  const destination = scene.surface.getContext('2d');
  const drawImage = destination.drawImage.bind(destination);
  destination.drawImage = (image, ...args) => {
    if (image === surfaces[2]) composites.push({ x: args[0], y: args[1] });
    return drawImage(image, ...args);
  };
  let firstMask = true;
  try {
    global.document = {
      createElement() {
        const surface = createCanvas(384, 384),
          getContext = surface.getContext.bind(surface);
        surfaces.push(surface);
        surface.getContext = (...args) => {
          const ctx = getContext(...args);
          if (firstMask) {
            firstMask = false;
            const translate = ctx.translate.bind(ctx);
            ctx.translate = (x, y) => {
              translations.push({ x, y, size: surface.width });
              return translate(x, y);
            };
          }
          return ctx;
        };
        return surface;
      },
    };
    scene.painter.draw();
  } finally {
    if (priorDocument === undefined) delete global.document;
    else global.document = priorDocument;
  }
  assert.equal(scene.painter.metrics().outlineMasks, 1, 'real foreground cover engages mask path');
  assert.equal(translations.length, 1, 'one retained actor placement, not a re-bake or duplicate');
  const ground = scene.painter.screen(scene.actor),
    body = scene.painter.visualPositionFor(scene.actor);
  assert.equal(composites.length, 1, 'one final outline submission');
  return { position: translations[0], destination: composites[0], retained, ground, body };
}
const poseA = retainedMaskPlacement(1000),
  poseB = retainedMaskPlacement(7000),
  flipped = retainedMaskPlacement(7000, true, [0, 0, 32, 48]);
for (const pose of [poseA, poseB, flipped]) {
  const dx = 0, dy = 0;
  // Compare the final screen placement, independent of offscreen crop origin.
  const expectedX = Math.round(pose.ground.x - 128) + 128 + pose.retained.dx + dx +
    (pose.retained.flipX ? pose.retained.width : 0) - pose.destination.x;
  const expectedY = Math.round(pose.ground.y - 192) + 192 + pose.retained.dy + dy - pose.destination.y;
  assert(
    Math.abs(pose.position.x - expectedX) < 0.00001 &&
    Math.abs(pose.position.y - expectedY) < 0.00001,
    'Pixi silhouette mask must stay at the resting anchor, including flip/crop: ' +
      JSON.stringify({ position: pose.position, expectedX, expectedY, body: pose.body, ground: pose.ground }),
  );
}
assert(
  Math.abs(poseA.body.y - poseB.body.y) > 0.1 &&
  Math.abs(poseA.position.y + poseA.destination.y - poseB.position.y - poseB.destination.y) < 0.00001,
  'idle body moves while the outline stays anchored',
);
assert.deepEqual(poseA.ground, poseB.ground, 'ground and interaction anchor stay fixed');
console.log('PASS retained Pixi occlusion masks stay anchored during idle motion, facing and crop.');

for (const renderLayer of ['full', 'overlay']) {
  assert(pixelsWithAndWithoutHelper({ renderLayer, actorKind: 'hero' }) > 25);
  assert.equal(pixelsWithAndWithoutHelper({ renderLayer, foreground: false }), 0);
  assert.equal(pixelsWithAndWithoutHelper({ renderLayer, actorKind: 'npc' }), 0);
}
console.log(
  'PASS identical cover eligibility and real alpha contours on full Canvas and Pixi cue overlay',
);

// P0 #839: opt-in subpass timestamps must not alter a single output pixel.
// Use the actual four-layer contour painter, not a synthetic stand-in.
{
  const priorDocument = global.document;
  try {
    global.document = { createElement: () => createCanvas(384, 384) };
    const paint = (record) => {
      const scene = rasterScene({ renderLayer: 'overlay', actorKind: 'hero' });
      if (record) scene.painter.setOverlaySubpassProfiling(true);
      scene.painter.draw();
      return {
        pixels: Buffer.from(scene.surface.getContext('2d').getImageData(0, 0, 400, 330).data),
        trace: scene.painter.consumeOverlaySubpassProfile(),
      };
    };
    const ordinary = paint(false);
    const profiled = paint(true);
    assert.deepEqual(profiled.pixels, ordinary.pixels, 'opt-in outline sampling changes no painted pixels');
    assert.equal(ordinary.trace, null, 'no per-mask trace outside opt-in recording');
    assert.equal(profiled.trace.occlusionMasksDrawn, 1);
    assert.equal(profiled.trace.outlinePairs, 1);
    assert(profiled.trace.outlineCoverSprites > 0);
    for (const name of [
      'outlinePairMs', 'outlineBuffersMs', 'outlineClearMs', 'outlineActorMs',
      'outlineTintMs', 'outlineEdgeMs', 'outlineCoverMs', 'outlineCompositeMs',
    ]) assert(Number.isFinite(profiled.trace[name]) && profiled.trace[name] >= 0, name);
  } finally {
    if (priorDocument === undefined) delete global.document;
    else global.document = priorDocument;
  }
}
console.log('PASS opt-in overlay attribution preserves pixel-identical silhouettes.');

for (const renderLayer of ['full', 'overlay']) {
  const stops = [
    ['board', 'quests', 'board'],
    ['supplies', 'supplier', 'supply-vale'],
    ['refuge', 'rest', 'rest'],
  ];
  for (const [visit] of stops) {
    for (const [stop, kind, id] of [...stops, ['minor', 'rest', 'minor']]) {
      const { surface, painter, actor } = rasterScene({
        actorKind: 'npc', renderLayer, foreground: false, visit,
      });
      Object.assign(actor, { kind, id });
      painter.draw();
      const pixels = surface.getContext('2d').getImageData(0, 0, 400, 330).data;
      let gold = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i] === 249 && pixels[i + 1] === 206 && pixels[i + 2] === 114) gold++;
      }
      assert(visit === stop ? gold > 100 : gold === 0,
        renderLayer + ' tour ' + visit + ' at ' + id + ': ' + gold + ' gold pixels');
    }
  }
}
console.log('PASS only the current town stop receives the gold marker in Canvas and the Pixi cue overlay');
