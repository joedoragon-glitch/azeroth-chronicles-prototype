'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Renderer = require('../src/prototype/renderer.js');
const Visuals = require('../src/prototype/visuals.js');

const game = {
  hero: { id: 'hero', x: 334, y: 298 },
  zoneId: 'vale',
  s: { rescued: {}, loot: [], projectiles: [], throneClaimed: false, statistics: { deaths: 0 } },
  zone: () => ({
    props: game.props || [],
    enemies: game.enemies || [],
    buildings: game.buildings || [],
  }),
  visibleNPCs: () => game.npcs || [],
  visibleResourceNodes: () => [],
  activeLivingParty: () => [],
  regionIndex: () => (game.zoneId === 'frontier' ? 3 : game.zoneId === 'highlands' ? 1 : 0),
  isDungeon: () => !!game.inDungeon,
  supplyRoom: () => false,
  sideDungeon: () => false,
  night: () => false,
  daylightPhase: () => ({ darkness: 0 }),
};
const view = { width: 912, height: 420 },
  platform = {
    cameraZoom: 1.5,
    cameraAnchor: () => ({ x: 456, y: 210 }),
  };
const sprites = {
  definitionFor: (e) => ({
    entry: {
      width: e.id === 'home' ? 816 : 192,
      height: e.id === 'home' ? 816 : 192,
      displayWidth: 192,
      displayHeight: 192,
    },
  }),
  timeMs: () => 1000,
};
const painter = Renderer.create({
  canvas: view,
  ctx: {},
  getGame: () => game,
  platform,
  chargePresentation: () => null,
  isPaused: () => false,
  Campaign: {
    rules: {
      ambientLife: {},
      harbors: { highlands: { vessel: { x: 260, y: 2020 } } },
    },
  },
  PrototypeVisuals: Visuals,
  PrototypeSprites: sprites,
  PrototypeCombatVisuals: {},
  PrototypeEnemyVfxArt: null,
  PrototypeGroundCache: null,
});
const cottage = { id: 'home', structure: 'vale-cottage', x: 180, y: 260 };
const image = painter.presentEntity(cottage, 'prop');
assert.equal(image.visualScale, 1.4, 'Pixi must share the Canvas cottage scale');
assert.equal(cottage.visualScale, undefined, 'art presentation must not mutate game entities');
assert.equal(image.spriteIdentity, cottage);
const oldImage = painter.presentEntity({ structure: 'vale-cottage' }, 'prop');
assert.equal(oldImage.visualScale, 1, 'low-density art must not be blindly enlarged');

const inits = [],
  draws = [],
  resizes = [],
  frames = [],
  moteFrames = [],
  resources = new Set(),
  approvedTextures = new Map();
const gpuUploadBatches = [],
  worldIndicatorFrames = [];
let idleCallback = null,
  backgroundCopies = 0,
  textureUpdates = 0,
  stagingGroundReuseDisabled = 0;
let desiredHeroFacing = 1,
  desiredEnemyFacing = 1,
  coinStampPaints = 0;
const facingOptions = [];
let prepareRegistrations = 0,
  holdGpuUpload = false,
  resolveGpuUpload = null;
let syntheticClock = null, loadYields = 0;
let holdWarmFrames = false,
  deferredWarmFrame = null;
let currentActorTextures = new Set(),
  destroyedProcedural = 0,
  lastApplicationCanvas = null,
  rejectWebGLContext = false,
  failApplicationInit = false,
  failSceneDraw = false,
  syntheticSceneDelayMs = 0;
function canvas() {
  const surface = {
    width: 0,
    height: 0,
    style: {},
    getContext(type) {
      if (type !== '2d') return null;
      return {
        set ink(value) { surface.ink = value; },
        set shift(value) { surface.shift = value; },
        setTransform(ratio) {
          this.ratio = ratio;
        },
        save() {},
        restore() {},
        clearRect() {},
        drawImage(...args) {
          if (args.length === 3) backgroundCopies++;
          if (args.length === 9) {
            surface.ink = args[0].ink;
            surface.shift = args[0].shift;
          }
        },
        getImageData() {
          const data = new Uint8ClampedArray(surface.width * surface.height * 4);
          // Simulate different transparent spacing with the same visible
          // pixel sequence, bounds and fingerprint in a finished crop.
          const x = Math.floor(surface.width / 2) + (surface.width === 5 && surface.shift ? 1 : 0),
            y = Math.floor(surface.height * 0.8);
          data[(y * surface.width + x) * 4] = surface.ink || 0;
          data[(y * surface.width + x) * 4 + 3] = 255;
          return { data };
        },
      };
    },
    handlers: {},
    setAttribute() {},
    addEventListener(name, handler) {
      surface.handlers[name] = handler;
    },
    remove() {},
  };
  return surface;
}
class Application {
  constructor() {
    this.canvas = canvas();
    lastApplicationCanvas = this.canvas;
    this.canvas.getContext = (type) =>
      type === 'webgl2' && !rejectWebGLContext
        ? {
            VERSION: 1,
            RENDERER: 2,
            VENDOR: 3,
            SHADING_LANGUAGE_VERSION: 4,
            MAX_TEXTURE_SIZE: 5,
            MAX_RENDERBUFFER_SIZE: 6,
            getParameter(token) {
              return {
                1: 'WebGL 2.0 test',
                2: 'Test masked renderer',
                3: 'Test vendor',
                4: 'GLSL test',
                5: 4096,
                6: 8192,
                7: 'Test GPU',
                8: 'Test GPU vendor',
              }[token];
            },
            getExtension(name) {
              return name === 'WEBGL_debug_renderer_info'
                ? { UNMASKED_RENDERER_WEBGL: 7, UNMASKED_VENDOR_WEBGL: 8 }
                : null;
            },
          }
        : null;
    this.renderer = {
      prepare: {
        upload: (textures) => {
          assert(
            prepareRegistrations > 0,
            'GPU preparation must be installed before renderer init',
          );
          gpuUploadBatches.push(textures);
          return holdGpuUpload
            ? new Promise((resolve) => {
                resolveGpuUpload = resolve;
              })
            : Promise.resolve();
        },
      },
      resize: (w, h, ratio) => {
        resizes.push(ratio);
        this.screen = { width: w, height: h };
        this.canvas.width = Math.round(w * ratio);
        this.canvas.height = Math.round(h * ratio);
      },
    };
  }
  async init(options) {
    inits.push(options);
    if (failApplicationInit) {
      this.renderer = undefined;
      Object.defineProperty(this, 'canvas', {
        get() {
          return this.renderer.canvas;
        },
      });
      throw Error('No available renderer for the current environment');
    }
    this.renderer.resize(options.width, options.height, options.resolution);
  }
  destroy() {}
}
const textureFrom = (image) => ({
  source: {
    width: image.width,
    height: image.height,
    update() {
      textureUpdates++;
    },
  },
  destroy(releaseSource) {
    if (releaseSource) destroyedProcedural++;
  },
});
// Give the mock painter distinct pixels for the distinct scenery used by
// upload and eviction tests. Explicit inks exercise whole-image equality.
const sceneryInks = new Map();
const runtime = {
  Campaign: { rules: { terrain: [] }, data: { regions: [{ id: 'vale' }, { id: 'highlands' }] } },
  PIXI: {
    Application,
    PrepareSystem: class PrepareSystem {},
    PrepareBase: { uploadsPerFrame: 4 },
    extensions: {
      add() {
        prepareRegistrations++;
      },
    },
    Texture: { from: textureFrom },
    Assets: {
      load: async (src) => {
        const texture = { source: { width: 816, height: 816 } };
        approvedTextures.set(src, texture);
        return texture;
      },
      get: (src) => approvedTextures.get(src),
    },
  },
  PrototypeRenderer: {
    create: ({ canvas, ctx }) => ({
      setOptimizationMode() {},
      setGroundReuse(value) {
        if (value === false) stagingGroundReuseDisabled++;
      },
      draw() {
        draws.push({ width: canvas.width, height: canvas.height, ratio: ctx.ratio });
      },
    }),
    nightLightKind: () => null,
    drawCrownLoot: (_ctx, point) => {
      coinStampPaints++;
      assert.equal(point.x, 20);
      assert.equal(point.y, 20);
    },
  },
  PrototypeSprites: { timeMs: () => 1000 },
  PrototypeVisuals: {
    draw(ctx, entity) {
      if (entity.renderKind === 'prop') {
        if (!sceneryInks.has(entity.id)) sceneryInks.set(entity.id, sceneryInks.size % 240 + 1);
        ctx.ink = entity.testInk ?? sceneryInks.get(entity.id);
        ctx.shift = entity.testShift;
      }
      if (entity.renderKind === 'building')
        ctx.ink = Math.floor(entity.progress) + (entity.full ? 10 : 0);
      // Model one changed pixel for each distinct combat pose.
      if (entity.species === 'orc')
        ctx.ink = (entity.rangedAim ? 1 : 0) + (entity.frenzy ? 2 : 0) +
          (entity.form === 'ringleader' ? 4 : 0);
    },
    atmosphereMotes: Visuals.atmosphereMotes,
    barracksVisualState: Visuals.barracksVisualState,
    terrainMotionLines: () => [],
  },
  AzerothNativeWebGLCore: { lampGlowCommands: () => [] },
  AzerothGpuSpriteAdapter: {
    create: () => ({
      commandFor: (entity, point, { facing = 1 } = {}) => {
        facingOptions.push({ id: entity.id, facing });
        return (entity.renderKind === 'prop' && entity.structure !== 'dead-tree') ||
          (entity.renderKind === 'hero' && entity.class && !require('../src/prototype/sprites.js').definitionFor(entity)) ||
          entity.species === 'orc' ||
          entity.renderKind === 'building'
          ? { supported: false, reason: 'original-game-procedural-art' }
          : {
              supported: true,
              texture: { src: './assets/sprites/test.png' },
              command: {
                x: point.x,
                y: point.y,
                width: 120,
                height: 100,
                opacity: 1,
                flipX: facing < 0,
                sourceRect: null,
              },
            };
      },
    }),
  },
  AzerothPixiSceneBridge: {
    create: () => ({
      registerTexture(id) {
        resources.add(id);
      },
      hasTexture: (id) => resources.has(id),
      unregisterTexture(id) {
        assert(!currentActorTextures.has(id), 'cannot destroy texture still used by a live sprite');
        return resources.delete(id);
      },
      setBackground() {},
      moveBackground() {},
      syncActors(list) {
        for (const actor of list)
          assert(
            resources.has(actor.textureId),
            'an actor needs a registered texture before being drawn',
          );
        currentActorTextures = new Set(list.map((actor) => actor.textureId));
        frames.push(list);
      },
      syncWorldIndicators(list) {
        worldIndicatorFrames.push(list);
      },
      syncLamps() {},
      setAtmosphere() {},
      syncMotes(motes, zoom) {
        moteFrames.push({ motes, zoom });
      },
      syncLiquidMotion() {},
      setVignette() {},
      draw() {
        if (syntheticSceneDelayMs > 0) syntheticClock += syntheticSceneDelayMs;
        if (failSceneDraw)
          throw Error(
            failSceneDraw === 'context' ? 'WebGL context lost' : 'Synthetic Pixi scene draw error',
          );
      },
      destroy() {},
    }),
  },
};
const mockDocument = { createElement: () => canvas(), head: { append() {} } };
const manifest = { sprites: { hero: { src: './assets/sprites/test.png' } } };
const pixiSource = fs.readFileSync(
  path.join(__dirname, '../src/prototype/pixi-experimental.js'),
  'utf8',
);
vm.runInNewContext(
  pixiSource,
  {
    window: runtime,
    document: mockDocument,
    performance: { now: () => syntheticClock == null ? Date.now() : (syntheticClock += 0.2) },
    requestAnimationFrame: (done) => {
      if (syntheticClock != null) loadYields++;
      if (holdWarmFrames) deferredWarmFrame = done;
      else done();
    },
    fetch: async () => ({ ok: true, json: async () => manifest }),
  },
  { filename: 'pixi-experimental.js' },
);
const canvasSurface = { width: 1368, height: 630, parentNode: { insertBefore() {} } };
let r783TraceActive = false;
const gpuOptions = {
  worldCanvas: canvasSurface,
  getDiagnosticRecording: () => r783TraceActive,
  viewport: view,
  platform,
  getGame: () => game,
  canvasRenderer: {
    screen: (e) => ({ x: 456 + (e.x - game.hero.x) * 1.5, y: 210 + (e.y - game.hero.y) * 1.5 }),
    presentEntity: painter.presentEntity,
    groundPresentation: painter.groundPresentation,
    ashCloudPresentation: () => game.testClouds || [],
    facingFor: (e) =>
      e.renderKind === 'hero' ? desiredHeroFacing : e.species === 'orc' ? desiredEnemyFacing : 1,
  },
  getRendererOptions: () => ({}),
  getOptimizationMode: () => false,
  onFailure: () => {},
};
// One offscreen procedural actor represents the first unseen scenery while
// stepping west from Millhaven. It must be cached before the Pixi trial opens.
game.props = [
  {
    id: 'cold-west-fringe',
    x: game.hero.x - 580,
    y: game.hero.y,
    structure: 'lumber-pile',
  },
];
const gpu = runtime.PrototypePixiExperimental.create(gpuOptions);
(async () => {
  assert.equal(gpu.status().deviceGraphics, null, 'reading status before startup never probes GPU');
  assert.equal(await gpu.prepare(), true, 'retina Pixi scene must prepare');
  assert.equal(gpu.status().deviceGraphics.source, 'existing-game-webgl2-context');
  assert.equal(gpu.status().deviceGraphics.unmaskedRenderer, 'Test GPU');
  assert.equal(gpu.status().deviceGraphics.maxTextureSize, 4096);
  assert.equal(
    gpu.status().neighborhoodPrepared,
    1,
    'near-west fringe is prepared while simulation remains frozen',
  );
  assert.equal(prepareRegistrations, 1, 'register the optional Pixi prepare system exactly once');
  assert.equal(
    gpu.status().approvedGpuPrepared,
    1,
    'approved sprite must be uploaded before the Pixi reveal',
  );
  assert.equal(
    gpu.status().proceduralGpuPrepared,
    1,
    'the nearby raster must also be uploaded before the Pixi reveal',
  );
  assert.equal(
    gpu.status().gpuPreparationBatches,
    2,
    'approved and procedural GPU preparation must be measured separately',
  );
  assert.equal(gpuUploadBatches[0].length, 1);
  assert.equal(gpuUploadBatches[1].length, 1);
  assert.equal(
    gpu.status().proceduralTextures,
    1,
    'offscreen procedural image is cached without drawing it in the live scene',
  );
  assert(gpu.status().neighborhoodWarmupMs >= 0);
  // Preparation timings are cumulative synchronous measurements, not GPU upload receipts.
  for (const metric of [
    'syncProceduralBakeMs',
    'maxProceduralBakeMs',
    'syncBackgroundPaintMs',
    'maxBackgroundPaintMs',
    'startupSpritePreloadMs',
    'startupFirstSceneMs',
  ])
    assert(
      Number.isFinite(gpu.status()[metric]) && gpu.status()[metric] >= 0,
      'Pixi preparation metric must be a finite nonnegative sample: ' + metric,
    );
  assert.equal(frames[0].length, 1, 'prewarming must not add offscreen actors to the world');
  const heroStartX = game.hero.x;
  game.hero.x -= 470;
  gpu.activate();
  game.testClouds = [{ x: 44, y: 55, rx: 136.8, ry: 65.664, lineWidth: 2.5 }];
  gpu.draw();
  assert.deepEqual(
    worldIndicatorFrames.at(-1),
    game.testClouds,
    'native frame builder must actually submit shared world indicators',
  );
  game.testClouds = [];
  gpu.draw();
  assert.deepEqual(worldIndicatorFrames.at(-1), [], 'expired fields clear on the next real frame');
  assert.equal(
    gpu.status().proceduralTextures,
    1,
    'westward first visit must reuse the prewarmed identity instead of baking again',
  );
  game.hero.x = heroStartX;
  game.props = [];
  const barracks = { id: 'test-barracks', kind: 'barracks', x: game.hero.x + 85, y: game.hero.y };
  game.buildings = [barracks];
  const barracksTextures = new Set();
  for (const [progress, full] of [
    [0, false],
    [1, false],
    [2, false],
    [3, false],
    [4, false],
    [4, true],
  ]) {
    Object.assign(barracks, { progress, full });
    gpu.draw();
    const texture = frames.at(-1).find((actor) => actor.key === 'building:test-barracks').textureId;
    assert(!barracksTextures.has(texture), 'each visible Barracks stage needs fresh art');
    barracksTextures.add(texture);
    if (progress < 4) {
      barracks.progress += 0.5;
      gpu.draw();
      assert.equal(
        frames.at(-1).find((actor) => actor.key === 'building:test-barracks').textureId,
        texture,
        'progress within one visual stage reuses the texture',
      );
    }
  }
  game.buildings = [];
  // New Stage 5 hostile-entry GPU path: cold nearby procedural art must
  // receive an actual Pixi PrepareSystem upload while the game remains still.
  game.props = [
    {
      id: 'arrival-near-combat',
      x: game.hero.x + 600,
      y: game.hero.y,
      structure: 'lumber-pile',
    },
  ];
  const priorArrivalBakes = gpu.status().proceduralTextures;
  const priorArrivalGpuUploads = gpu.status().proceduralGpuPrepared;
  const priorArrivalFrames = frames.length;
  assert.equal(await gpu.warmArrival(), true, 'confirmed WebGL can stage imminent nearby art');
  assert.equal(
    gpu.status().proceduralTextures,
    priorArrivalBakes + 1,
    'near-arrival art was actually baked beyond the normal camera fringe',
  );
  assert.equal(
    gpu.status().proceduralGpuPrepared,
    priorArrivalGpuUploads + 1,
    'newly baked encounter-adjacent art was uploaded, not just CPU decoded',
  );
  assert.equal(
    frames.length,
    priorArrivalFrames,
    'warming must not inject actors or advance a gameplay frame',
  );
  game.props = [];
  assert.equal(inits[0].resolution, 1.5, 'Pixi must use Canvas output ratio');
  assert.equal(draws[0].width, 1352, 'CSS-space terrain dimensions stay unchanged');
  assert.equal(draws[0].height, 860);
  assert.equal(draws[0].ratio, 1.5, 'background painting must be retina');
  assert.equal(gpu.status().backdropWidth, 2028);
  assert.equal(frames[0][0].width, 180, 'camera zoom applies without double DPI scaling');
  assert.equal(frames[0][0].ground.rx, 18, 'Pixi uses the same hero shadow footprint as Canvas');
  assert.equal(frames[0][0].ground.scale, 1.5, 'contact shadow scales with physical camera zoom');
  assert.equal(
    frames[0][0].ground.marker.color,
    '#f5d992bb',
    'hero ground ring must have the original approved Canvas color',
  );
  assert.equal(frames[0][0].ground.x, 456, 'shadow tracks camera projection, not sprite crop');
  assert.equal(moteFrames[0].zoom, 1.5, 'motes follow Canvas physical camera zoom');
  assert.equal(moteFrames[0].motes.length, 14, 'Pixi receives the 14 original Vale outdoor motes');
  assert.equal(moteFrames[0].motes[0].alpha, 0.18, 'daytime Pixi pollen uses original alpha');
  assert.deepEqual(
    moteFrames[0].motes[0].rgb,
    [234, 223, 158],
    'approved daylight Vale palette is forwarded unchanged',
  );
  const regionMote = moteFrames[0].motes[0];
  assert(
    // The artist adds two independent horizontal drifts of up to 6 and 10.
    regionMote.x >= -56 && regionMote.x <= 912 / 1.5 + 56,
    'motes originate in the Canvas logical viewport, not the pixel backing',
  );
  gpu.activate();
  gpu.draw();
  const evictionsBeforeQuality = gpu.status().proceduralEvictions;
  canvasSurface.width = 912;
  canvasSurface.height = 420;
  gpu.draw();
  assert.equal(gpu.status().pixelRatio, 1);
  assert.equal(
    gpu.status().proceduralEvictions,
    evictionsBeforeQuality,
    'quality scaling must not discard reusable images from prior densities',
  );
  assert.deepEqual(resizes, [1.5, 1], 'quality change resizes GPU in place');
  assert.equal(draws.at(-1).ratio, 1, 'background raster follows changed quality');
  // Mimic a confirmed iPhone returning from another app at a new viewport.
  // The renderer must rebuild its viewport-dependent layers without a new
  // graphics trial or a fall back to Canvas.
  view.width = 844;
  view.height = 390;
  canvasSurface.width = 844;
  canvasSurface.height = 390;
  assert.doesNotThrow(() => gpu.draw(), 'confirmed viewport change must remain usable');
  assert.equal(gpu.status().active, true);
  assert.equal(draws.at(-1).width, 844 + 440, 'terrain painter must use new logical width');
  assert.equal(draws.at(-1).height, 390 + 440, 'terrain painter must use new logical height');
  assert.equal(inits.length, 1, 'resize must reuse the same GPU application/context');
  assert.equal(resizes.at(-1), 1, 'resized GPU must match Canvas density');
  assert.equal(gpu.status().loadedTextures, 1, 'approved sprites must survive viewport rebuild');
  assert.equal(
    gpu.status().proceduralEvictions,
    evictionsBeforeQuality,
    'viewport rebuild does not throw away cached overworld artwork',
  );
  // Normalizing back to the original landscape viewport is also safe.
  view.width = 912;
  view.height = 420;
  canvasSurface.width = 912;
  canvasSurface.height = 420;
  gpu.draw();
  assert.equal(gpu.status().active, true);
  game.zoneSize = () => 200; // Tiny world keeps the atlas test deterministic.
  // A whole-region preparation test: a prop well outside even the previous
  // 4000-pixel lookahead is still baked and GPU-uploaded on arrival.
  game.zoneId = 'vale';
  game.props = [{ id: 'far-outdoor', x: 9200, y: 8100, structure: 'lumber-pile' }];
  const beforeEntireRegion = gpu.status().proceduralBakes;
  assert.equal(
    await gpu.warmArrival(),
    true,
    'active region completion awaits all known outdoor procedural art',
  );
  assert(
    gpu.status().terrainTilesPrepared > 0,
    'complete outdoor region terrain tiles are painted during loading',
  );
  assert.equal(gpu.status().cachedTerrainRegion, 'vale');
  assert.equal([...gpu.status().cachedTerrainZones].join(','), 'vale');
  assert(
    gpu.status().proceduralBakes > beforeEntireRegion,
    'entire region, not a margin around the starting camera, is prepared',
  );
  const retainedOutdoor = gpu.status().proceduralBakes;
  const retainedBytes = gpu.status().proceduralBytes;
  // Dungeon admission must neither remove the overworld graphics nor
  // require a future replay of the exterior's expensive original painter.
  game.zoneId = 'crypt';
  game.inDungeon = true;
  game.props = [{ id: 'far-crypt', x: 9200, y: 8100, structure: 'lumber-pile' }];
  gpu.draw();
  assert.equal(
    await gpu.warmArrival(),
    true,
    'whole admitted dungeon prepares behind its own loading surface',
  );
  assert(
    gpu.status().cachedTerrainZones.includes('vale') &&
      gpu.status().cachedTerrainZones.includes('crypt'),
    'interior cache must not throw away the exterior terrain tiles',
  );
  assert(
    gpu.status().proceduralBytes > retainedBytes,
    'dungeon graphics are added without destroying the outdoor graphics',
  );
  game.zoneId = 'vale';
  game.inDungeon = false;
  game.props = [{ id: 'far-outdoor', x: 9200, y: 8100, structure: 'lumber-pile' }];
  const revisitedBakes = gpu.status().proceduralBakes;
  const beforeTileReuse = gpu.status().terrainTileReuses;
  const previousRepaints = gpu.status().backgroundRepaints;
  gpu.draw();
  assert.equal(await gpu.warmArrival(), true);
  assert(
    gpu.status().terrainTileReuses > beforeTileReuse,
    'return must actually composite retained exterior tiles',
  );
  assert.equal(
    gpu.status().backgroundRepaints,
    previousRepaints,
    'return must not invoke expensive original terrain painting',
  );
  assert.equal(gpu.status().cachedTerrainRegion, 'vale');
  assert.equal(
    gpu.status().proceduralBakes,
    revisitedBakes,
    'return to overworld reuses the original prepared region artwork',
  );
  assert(
    gpu.status().proceduralBakes > retainedOutdoor,
    'the newly admitted dungeon had its own cached graphics',
  );
  // Simulate another region without altering saved combat state.
  game.props = [{ id: 'post', x: game.hero.x + 10, y: game.hero.y + 5, structure: 'lumber-pile' }];
  game.zoneId = 'highlands';
  gpu.draw();
  assert.equal(await gpu.warmArrival(), true);
  assert.equal(gpu.status().cachedTerrainRegion, 'highlands');
  assert.equal(
    [...gpu.status().cachedTerrainZones].join(','),
    'highlands',
    'interregional travel replaces old exterior and dungeon terrain atlas',
  );
  assert(
    gpu.status().proceduralTextures >= 3,
    'region changes retain earlier prepared outdoor and dungeon images',
  );
  assert(gpu.status().proceduralBytes > 0);
  const initialBakes = gpu.status().proceduralBakes;
  for (const zone of ['vale', 'highlands', 'vale', 'highlands']) {
    game.zoneId = zone;
    gpu.draw();
    assert(
      gpu.status().proceduralBytes <= gpu.status().proceduralBudget,
      'cross-zone texture retention stays within its hard memory ceiling',
    );
  }
  assert(
    gpu.status().proceduralTextures >= 2,
    'the two repeatedly visited regions retain their procedural art',
  );
  assert(
    gpu.status().proceduralBakes <= initialBakes + 1,
    'returning to a room must reuse its earlier procedural artwork',
  );
  assert(gpu.status().proceduralCacheHits > 0, 'revisited region uses cached art');
  assert.equal(gpu.status().loadedTextures, 1, 'canonical original sprite remains warmed');
  gpu.release();
  assert.equal(prepareRegistrations, 1, 'repeated Pixi preparations reuse the registered plugin');

  // Issue #481: model the first westward approach from Millhaven as a cold
  // crowd, not merely one offscreen prop. This is a deterministic Pixi/Canvas
  // mock contract test; actual iPhone frame pacing remains device acceptance.
  resources.clear();
  currentActorTextures.clear();
  const coldStart = { ...game.hero };
  game.zoneId = 'vale';
  game.inDungeon = false;
  game.zoneSize = () => 2000;
  game.hero.x = 1500;
  game.hero.y = 1200;
  game.props = Array.from({ length: 24 }, (_, i) => ({
    id: 'cold-west-prop-' + i,
    x: 870 + (i % 12) * 18,
    y: 1200 + Math.floor(i / 12) * 18,
    decorative: true,
    structure: 'cart',
  }));
  game.enemies = Array.from({ length: 24 }, (_, i) => ({
    id: 'cold-west-orc-' + i,
    x: 880 + (i % 12) * 14,
    y: 1240 + Math.floor(i / 12) * 18,
    species: 'orc',
    type: 'mob',
    renderKind: 'enemy',
    hp: 20,
    maxHp: 20,
  }));
  const unmodifiedColdCampaign = JSON.stringify({
    hero: game.hero,
    props: game.props,
    enemies: game.enemies,
    state: game.s,
  });
  const coldCrowdGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert.equal(
    await coldCrowdGpu.prepare(),
    true,
    'the admitted region must be ready before the crowded west approach',
  );
  assert.equal(
    JSON.stringify({ hero: game.hero, props: game.props, enemies: game.enemies, state: game.s }),
    unmodifiedColdCampaign,
    'crowd preparation must not advance or alter campaign state',
  );
  const coldReady = coldCrowdGpu.status();
  assert.equal(
    coldReady.proceduralBakes,
    48,
    'all 24 westward props and 24 westward enemies are pre-baked',
  );
  assert.equal(
    coldReady.proceduralGpuPrepared,
    25,
    '24 individual carts and one identical monster image are uploaded',
  );
  assert(
    coldReady.cachedTerrainZones.includes('vale'),
    'terrain is also cached before the scene is revealed',
  );
  assert.equal(coldReady.sharedMonsterRevisions, 23);
  assert.equal(coldReady.proceduralTextures, 25);
  coldCrowdGpu.activate();
  game.hero.x -= 625;
  coldCrowdGpu.draw();
  assert.equal(frames.at(-1).filter((item) => item.key.startsWith('prop:cold-west-')).length, 24);
  assert.equal(frames.at(-1).filter((item) => item.key.startsWith('enemy:cold-west-')).length, 24);
  assert.equal(
    coldCrowdGpu.status().proceduralBakes,
    48,
    'first crowded entry must reuse prepared art instead of baking during combat',
  );
  game.hero.x += 625;
  coldCrowdGpu.draw();
  game.hero.x -= 625;
  coldCrowdGpu.draw();
  assert.equal(
    coldCrowdGpu.status().proceduralBakes,
    48,
    'warm revisit must retain all admitted procedural art',
  );
  assert(
    coldCrowdGpu.status().proceduralCacheHits > 48,
    'cold and warm visible draws must hit the prepared texture cache',
  );
  const crowd = () => frames.at(-1).filter((a) => a.key.startsWith('enemy:cold-west-'));
  assert.equal(new Set(crowd().map((a) => a.textureId)).size, 1);
  game.enemies[1].frenzy = true;
  coldCrowdGpu.draw();
  assert.equal(new Set(crowd().map((a) => a.textureId)).size, 2, 'one pixel separates textures');
  game.enemies.shift();
  coldCrowdGpu.draw();
  assert.equal(crowd().length, 23, 'removing the original actor preserves its shared image');
  assert.equal(new Set(crowd().map((a) => a.textureId)).size, 2);
  coldCrowdGpu.release();
  assert.equal(coldCrowdGpu.status().sharedMonsterRevisions, 0);
  // #783 R1: reproduce the reported *scene shape* at night in Greenwood.
  // This is a Pixi/Canvas mock, not a real Safari GPU/CPU timing benchmark.
  // The historical #481 westward crowd above remains an independent control.
  const previousNight = game.night;
  const previousDaylight = game.daylightPhase;
  const previousNpcs = game.npcs;
  game.night = () => true;
  game.daylightPhase = () => ({ phase: 'night', darkness: 1 });
  game.zoneId = 'vale';
  game.hero.x = 2160;
  game.hero.y = 2359;
  game.props = Array.from({ length: 4 }, (_, i) => ({
    id: 'r783-vale-prop-' + i,
    x: 2160 + (i - 2) * 26,
    y: 2359 + (i % 2) * 24,
    structure: 'cart',
    decorative: true,
  }));
  game.npcs = Array.from({ length: 15 }, (_, i) => ({
    id: 'r783-vale-npc-' + i,
    kind: 'service',
    x: 2160 + ((i % 5) - 2) * 22,
    y: 2359 + (Math.floor(i / 5) - 1) * 20,
  }));
  game.enemies = Array.from({ length: 2 }, (_, i) => ({
    id: 'r783-vale-skeleton-' + i,
    species: 'skeleton',
    type: 'mob',
    hp: 20,
    maxHp: 20,
    x: 2250 + i * 24,
    y: 2360 + i * 24,
  }));
  view.width = 912;
  view.height = 420;
  canvasSurface.width = 912;
  canvasSurface.height = 420;
  const r783State = JSON.stringify({
    hero: game.hero,
    props: game.props,
    npcs: game.npcs,
    enemies: game.enemies,
    state: game.s,
  });
  const valeNightGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert.equal(await valeNightGpu.prepare(), true, 'R783 night Vale scene must prepare');
  const r783Prepared = valeNightGpu.status();
  assert.equal(r783Prepared.pixelRatio, 1, 'reported optimized iPhone backing ratio is 1');
  assert.equal(r783Prepared.proceduralBakes, 4, 'all four distinct Vale props are staged');
  assert.equal(r783Prepared.proceduralGpuPrepared, 4, 'prepared prop sources are submitted for upload');
  assert.equal(
    JSON.stringify({
      hero: game.hero,
      props: game.props,
      npcs: game.npcs,
      enemies: game.enemies,
      state: game.s,
    }),
    r783State,
    'night-time graphics preparation must never mutate the campaign',
  );
  valeNightGpu.activate();
  r783TraceActive = true;
  let r783FirstTrace = null;
  for (const dx of [0, -30, -60, -30, 0]) {
    game.hero.x = 2160 + dx;
    const trace = valeNightGpu.draw();
    if (!r783FirstTrace) r783FirstTrace = trace;
  }
  assert(r783FirstTrace, 'opt-in trace returns exact draw stages in normal mode');
  assert.equal(r783FirstTrace.bakesDuringDraw, 0);
  assert.equal(r783FirstTrace.ratioBefore, 1);
  assert.equal(r783FirstTrace.ratioAfter, 1);
  for (const stageName of [
    'viewport', 'resolution', 'background', 'actors', 'liquid',
    'atmosphere', 'scene', 'predictive',
  ])
    assert(Number.isFinite(r783FirstTrace.phaseMs[stageName]),
      'opt-in capture measures synchronous Pixi stage: ' + stageName);
  const r783Cold = valeNightGpu.status();
  const r783Visible = frames.at(-1);
  assert.equal(r783Visible.filter((actor) => actor.key.startsWith('npc:r783-')).length, 15);
  assert.equal(r783Visible.filter((actor) => actor.key.startsWith('enemy:r783-')).length, 2);
  assert.equal(r783Visible.filter((actor) => actor.key.startsWith('prop:r783-')).length, 4);
  assert.equal(r783Cold.proceduralBakes, 4, 'camera motion at fixed quality reuses prepared art');
  assert.ok(!r783Cold.lastFailure, 'mocked night scene has no render exception');
  const r783BeforeRevisit = r783Cold.proceduralBakes;
  for (const dx of [-60, 0, -60, 0]) {
    game.hero.x = 2160 + dx;
    valeNightGpu.draw();
  }
  assert.equal(
    valeNightGpu.status().proceduralBakes,
    r783BeforeRevisit,
    'warm Vale revisit must not create new procedural images',
  );
  // Manually vary the existing Canvas backing ratio to exercise the SAME
  // Pixi resolution-change path, without claiming to exercise app.js Auto policy.
  canvasSurface.width = 1368;
  canvasSurface.height = 630;
  const r783SharperTrace = valeNightGpu.draw();
  const r783Sharper = valeNightGpu.status();
  assert.equal(r783SharperTrace.resolutionChanged, true);
  assert.equal(r783SharperTrace.ratioAfter, 1.5);
  assert.equal(r783SharperTrace.bakesDuringDraw, 4);
  assert.equal(r783Sharper.pixelRatio, 1.5);
  assert(
    r783Sharper.proceduralBakes > r783BeforeRevisit,
    'new backing density requires separate procedural revisions in native Pixi source',
  );
  canvasSurface.width = 912;
  canvasSurface.height = 420;
  const r783ReturnedTrace = valeNightGpu.draw();
  const r783Returned = valeNightGpu.status();
  assert.equal(r783ReturnedTrace.resolutionChanged, true);
  assert.equal(r783ReturnedTrace.ratioAfter, 1);
  assert.equal(r783ReturnedTrace.bakesDuringDraw, 0);
  assert.equal(r783Returned.pixelRatio, 1);
  assert.equal(
    r783Returned.proceduralBakes,
    r783Sharper.proceduralBakes,
    'returning to retained 1x density reuses its original textures',
  );
  assert.equal(r783Returned.proceduralEvictions, 0);
  assert.ok(!r783Returned.lastFailure);
  game.hero.x = 2160;
  assert.equal(
    JSON.stringify({
      hero: game.hero,
      props: game.props,
      npcs: game.npcs,
      enemies: game.enemies,
      state: game.s,
    }),
    r783State,
    'cold/warm and resolution-only drawing must preserve simulation state',
  );
  console.log(
    'PIXI_783_R1_JSON ' +
      JSON.stringify({
        scenario: 'mocked-vale-night-912x420-zoom1.5',
        npcs: game.npcs.length,
        skeletons: game.enemies.length,
        props: game.props.length,
        preparedBakes: r783Prepared.proceduralBakes,
        coldBakes: r783Cold.proceduralBakes,
        resolutionUpBakes: r783Sharper.proceduralBakes,
        resolutionDownBakes: r783Returned.proceduralBakes,
        texturesRetained: r783Returned.proceduralTextures,
        failures: r783Returned.lastFailure,
        measurement: 'mock-only; no real GPU or iPhone frame timing',
      }),
  );
  // One new cold procedural identity proves that the measured actor substage
  // is emitted only on-demand, and never during subsequent ordinary draws.
  game.props.push({
    id: 'r783-unique-unprepared',
    x: 2160, y: 2359, structure: 'lumber-pile',
  });
  const newTrace = valeNightGpu.draw();
  assert.equal(newTrace.bakesDuringDraw, 1);
  assert(Number.isFinite(newTrace.phaseMs.proceduralRasterMs));
  assert(Number.isFinite(newTrace.phaseMs.proceduralRegisterMs));
  assert(Number.isFinite(newTrace.phaseMs.actorCandidatesMs));
  assert(Number.isFinite(newTrace.phaseMs.actorSubmitMs));
  syntheticClock = 0;
  syntheticSceneDelayMs = 18;
  const syntheticStall = valeNightGpu.draw();
  syntheticClock = null;
  syntheticSceneDelayMs = 0;
  assert(syntheticStall.phaseMs.scene >= 15,
    'opt-in timings expose a deliberate 18ms Pixi scene submission stall');
  assert(syntheticStall.phaseMs.scene > syntheticStall.phaseMs.actors,
    'scene delay is not falsely classified as actor rasterization');
  r783TraceActive = false;
  assert.equal(valeNightGpu.draw(), undefined, 'opt-out leaves ordinary draws untimed');
  assert.equal(valeNightGpu.status().drawCpuProfile.sampledFrames, 0,
    'normal-mode capture must not contaminate sampled developer percentiles');
  valeNightGpu.release();
  game.night = previousNight;
  game.daylightPhase = previousDaylight;
  game.npcs = previousNpcs;
  game.hero.x = coldStart.x;
  game.hero.y = coldStart.y;
  game.enemies = [];
  game.props = [];
  game.zoneSize = () => 200;
  resources.clear();
  currentActorTextures.clear();
  // Confirm *authored draw instructions*, not just common structure labels,
  // remain identical for the tiny explicit shared-decoration allowlist.
  function visualCommands(entity, region) {
    const operations = [],
      ctx = new Proxy(
        {},
        {
          get(_object, property) {
            if (property === 'createLinearGradient' || property === 'createRadialGradient')
              return (...args) => {
                operations.push([String(property), ...args]);
                return {
                  addColorStop(...stops) {
                    operations.push(['addColorStop', ...stops]);
                  },
                };
              };
            return (...args) => operations.push([String(property), ...args]);
          },
          set(_object, property, value) {
            operations.push(['set', String(property), value]);
            return true;
          },
        },
      );
    Visuals.draw(ctx, entity, { x: 288, y: 460 }, region, false);
    return JSON.stringify(operations);
  }
  for (const structure of ['crate', 'barrel', 'woodpile', 'stacked-lumber', 'scroll-stack']) {
    const first = { id: 'one', x: 50, y: 100, renderKind: 'prop', decorative: true, structure };
    const second = {
      ...first,
      id: 'two',
      x: 800,
      y: 900,
      name: 'Different label',
      sceneRole: 'sorting',
    };
    for (const region of [0, 3])
      assert.equal(
        visualCommands(first, region),
        visualCommands(second, region),
        structure + ' must have byte-equivalent authored drawing commands across identities',
      );
  }
  resources.clear();
  currentActorTextures.clear();
  game.zoneId = 'vale';
  game.props = [
    {
      id: 'shared-crate-a',
      x: game.hero.x + 5,
      y: game.hero.y + 4,
      decorative: true,
      structure: 'crate',
    },
    {
      id: 'shared-crate-b',
      x: game.hero.x + 28,
      y: game.hero.y + 14,
      decorative: true,
      structure: 'crate',
    },
    {
      id: 'unique-crate',
      x: game.hero.x + 51,
      y: game.hero.y + 8,
      decorative: true,
      structure: 'crate',
      form: 'true',
    },
    {
      id: 'unique-cart-a',
      x: game.hero.x + 70,
      y: game.hero.y + 8,
      decorative: true,
      structure: 'cart',
    },
    {
      id: 'unique-cart-b',
      x: game.hero.x + 92,
      y: game.hero.y + 8,
      decorative: true,
      structure: 'cart',
    },
  ];
  const sharedGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert.equal(await sharedGpu.prepare(), true);
  const shareFrame = frames.at(-1);
  const byKey = (id) => shareFrame.find((x) => x.key === 'prop:' + id);
  assert(byKey('shared-crate-a') && byKey('shared-crate-b'));
  assert.equal(
    byKey('shared-crate-a').textureId,
    byKey('shared-crate-b').textureId,
    'fixed decorative props share one GPU image but remain separate world actors',
  );
  assert.notEqual(
    byKey('shared-crate-a').textureId,
    byKey('unique-crate').textureId,
    'special form bypasses the safe shared cache',
  );
  assert.notEqual(
    byKey('unique-cart-a').textureId,
    byKey('unique-cart-b').textureId,
    'identity-variant carts must never share raster textures',
  );
  assert.equal(
    sharedGpu.status().proceduralTextures,
    4,
    'five visible actors need only four unique procedural texture sources',
  );
  assert(
    sharedGpu.status().sharedProceduralHits >= 1,
    'an identical decorative actor must reuse a previously baked texture',
  );
  assert.equal(
    sharedGpu.status().proceduralBakes,
    4,
    'a shared decoration avoids one first-encounter Canvas bake',
  );
  sharedGpu.activate();
  sharedGpu.draw();
  assert.equal(
    sharedGpu.status().proceduralBakes,
    4,
    'warm frames preserve sharing without rebaking the two actors',
  );
  sharedGpu.release();

  // Unknown scenery with distinct IDs uses the normal painter. A one-pixel
  // change splits the texture even when the structure name stays the same.
  game.props = [250, 250, 251, 250].map((testInk, i) => ({
    id: 'regional-' + i, structure: 'future-crop', testInk, testShift: i === 3,
    x: game.hero.x + i * 20, y: game.hero.y,
  }));
  const crops = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert(await crops.prepare());
  const cropIds = () => frames.at(-1).filter((a) => a.key.startsWith('prop:regional-'))
    .map((a) => a.textureId);
  assert.equal(cropIds().length, 4);
  assert.equal(cropIds()[0], cropIds()[1]);
  assert.notEqual(cropIds()[1], cropIds()[2]);
  assert.notEqual(cropIds()[0], cropIds()[3], 'matching fingerprints still require all pixels');
  assert.equal(crops.status().sharedRegionalRevisions, 1);
  assert.equal(crops.status().sharedMonsterRevisions, 0);
  assert.equal(crops.status().proceduralGpuPrepared, 3);
  assert.equal(crops.status().proceduralTextures, 3);
  crops.activate();
  const retained = cropIds()[0];
  game.props.shift();
  for (let i = 0; i < 20; i++) crops.draw();
  assert.equal(cropIds()[0], retained);
  assert.equal(crops.status().liveBakes, 0);
  crops.release();

  // #1006: identical IDs can describe different artwork in a different save.
  // Direct Continue retains the same object. Mode-specific Continue loads a clone.
  const campaign = (ink) => ({
    ...game,
    hero: { ...game.hero },
    zone: () => ({
      props: [ink, 240].map((testInk, i) => ({
        id: 'same-id-' + i, structure: 'future-crop', testInk,
        x: game.hero.x + i * 12, y: game.hero.y,
      })),
      enemies: [], buildings: [],
    }),
  });
  let owner = campaign(241);
  const switching = runtime.PrototypePixiExperimental.create({ ...gpuOptions, getGame: () => owner });
  assert(await switching.prepare());
  switching.activate();
  const ids = () => frames.at(-1).filter((a) => a.key.startsWith('prop:same-id-'))
    .map((a) => a.textureId);
  const before = ids();
  assert.equal(before.length, 2);
  assert(await switching.warmArrival());
  switching.draw();
  assert.equal(switching.status().campaignRebinds, 0);
  assert.equal(switching.status().proceduralBakes, 2);
  for (const ink of [242, 242, 241, 242]) {
    owner = campaign(ink);
    assert(!switching.status().campaignBound);
    assert(await switching.warmArrival());
    switching.draw();
    assert(switching.status().campaignBound);
    assert.equal(switching.status().proceduralTextures, 2);
    assert.equal(ids()[1], before[1], 'unchanged artwork survives the campaign switch');
    assert.equal(switching.status().liveBakes, 0);
  }
  assert.notEqual(ids()[0], before[0], 'different pixels cannot reuse an old actor ID');
  assert.equal(switching.status().proceduralGpuPrepared, 5);
  assert.equal(switching.status().campaignTextureReuses, 5);
  switching.release();
  assert.equal(crops.status().sharedRegionalRevisions, 0);
  game.props = [];
  // A complete region is cached during readiness. Roaming and combat do
  // not trigger the retired idle camera-window painter or repeat native
  // terrain rasterization; the same GPU source receives tile composites.
  game.zoneId = 'vale';
  game.zoneSize = () => 2000; // Realistic extent around the test hero.
  runtime.requestIdleCallback = (cb) => {
    idleCallback = cb;
    return 7;
  };
  runtime.cancelIdleCallback = () => {
    idleCallback = null;
  };
  // Real campaign heroes have no entity ID. Walking must change the transform
  // without replacing the body, even across a long sequence of unique points.
  const Campaign = require('../src/prototype/engine.js');
  Campaign.enableRoguePlaytest();
  const savedHero = game.hero;
  for (const role of ['paladin', 'mage', 'ranger', 'rogue']) {
    game.hero = new Campaign('normal', role, () => 0.73).hero;
    assert.equal(game.hero.class, role);
    const travel = runtime.PrototypePixiExperimental.create(gpuOptions);
    assert(await travel.prepare());
    travel.activate();
    const before = travel.status();
    assert(before.proceduralBakes > 0);
    for (let i = 0; i < 240; i++) {
      game.hero.x++;
      travel.draw();
    }
    const after = travel.status();
    console.log(role, 'new textures in 240 moves:', after.proceduralBakes - before.proceduralBakes);
    assert.equal(after.proceduralBakes, before.proceduralBakes);
    assert.equal(after.proceduralBytes, before.proceduralBytes);
    assert.equal(after.liveBakes, 0);
    game.s.throneClaimed = true;
    travel.draw();
    assert.equal(travel.status().proceduralBakes, before.proceduralBakes + 1);
    assert.equal(travel.status().liveBakes, 1);
    game.s.throneClaimed = false;
    travel.release();
  }
  game.hero = savedHero;
  // Admitted combat variants must reuse exactly the live painter's keys.
  game.enemyRanged = Campaign.prototype.enemyRanged;
  const leader = {
    id: 'ranged-leader', species: 'orc', form: 'ringleader', ranged: true,
    hp: 12, maxHp: 12, x: game.hero.x + 15, y: game.hero.y,
  };
  game.enemies = [leader, { ...leader, id: 'melee', form: 'normal', ranged: false }];
  const initialEnemies = JSON.stringify(game.enemies);
  const combatGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert(await combatGpu.prepare());
  assert.equal(JSON.stringify(game.enemies), initialEnemies);
  assert.equal(combatGpu.status().preparationBakes, 5);
  assert.equal(combatGpu.status().proceduralGpuPrepared, 5);
  combatGpu.activate();
  const bodies = new Set();
  for (const frenzy of [false, true]) {
    for (const rangedAim of [null, { x: 15, y: 20 }]) {
      Object.assign(leader, { frenzy, rangedAim });
      combatGpu.draw();
      bodies.add(frames.at(-1).find((a) => a.key === 'enemy:ranged-leader').textureId);
    }
  }
  assert.equal(bodies.size, 4);
  assert.equal(combatGpu.status().liveBakes, 0);
  game.enemies = [];
  delete game.enemyRanged;
  combatGpu.release();

  // Verify generic artwork added after preparation, with no asset registry edits.
  let covered = true;
  const late = runtime.PrototypePixiExperimental.create({ ...gpuOptions, isLoading: () => covered });
  assert(await late.prepare());
  late.activate();
  game.props = [{ id: 'late-visible', x: game.hero.x + 5, y: game.hero.y, structure: 'cart' }];
  late.draw();
  assert.equal(late.status().coveredDrawBakes, 1);
  assert.equal(late.status().liveBakes, 0);
  covered = false;
  game.props[0] = { ...game.props[0], id: 'replacement', structure: 'lumber-pile' };
  late.draw();
  late.draw();
  assert.equal(late.status().liveBakes, 1);
  assert.equal(late.status().liveSceneryBakes, 1);
  assert.equal(late.status().recentLiveArtwork[0].art, 'lumber-pile');
  late.release();
  game.props = [];
  const optional = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert(await optional.prepare());
  optional.activate();
  optional.draw();
  game.hero.x += 200;
  optional.draw();
  await idleCallback();
  assert.equal(optional.status().predictiveEmptyScans, 1);
  game.hero.x -= 200;
  optional.draw();
  assert.equal(optional.status().predictiveBackoffSkips, 1);
  assert.equal(optional.status().predictiveScans, 1);
  game.props = Array.from({ length: 4 }, (_, i) => ({
    id: 'late-' + i, structure: 'lumber-pile', x: game.hero.x + 1100 + i, y: game.hero.y,
  }));
  game.hero.x += 200;
  optional.draw();
  assert.equal(typeof idleCallback, 'function');
  holdWarmFrames = true;
  const pending = idleCallback();
  assert.equal(optional.status().predictiveBakes, 2);
  game.s.projectiles = [{ id: 'incoming' }];
  holdWarmFrames = false;
  deferredWarmFrame();
  deferredWarmFrame = null;
  await pending;
  assert.equal(optional.status().predictiveCombatStops, 1);
  assert.equal(optional.status().predictiveScans, 2);
  assert(optional.status().predictiveCandidates >= 4);
  assert.equal(optional.status().predictiveBakes, 2);
  assert(await optional.warmArrival(), 'mandatory work can finish in combat');
  assert.equal(optional.status().preparationBakes, 2);
  assert.equal(optional.status().proceduralBakes, 4);
  optional.release();
  game.props = [];
  game.s.projectiles = [];
  game.hero.x -= 200;
  const terrainGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert.equal(await terrainGpu.prepare(), true);
  terrainGpu.activate();
  assert(
    terrainGpu.status().cachedTerrainZones.includes('vale'),
    'full current-region background tiles were prepared before activation',
  );
  assert.equal(terrainGpu.status().backgroundLookaheadMisses, 0);
  const terrainBase = terrainGpu.status().backgroundRepaints,
    initialReuses = terrainGpu.status().terrainTileReuses,
    oldX = game.hero.x,
    updates = textureUpdates;
  for (const distance of [100, 40, 160]) {
    game.hero.x += distance;
    terrainGpu.draw();
  }
  assert(
    terrainGpu.status().terrainTileReuses > initialReuses,
    'movement across camera windows composites the retained region tiles',
  );
  assert.equal(
    terrainGpu.status().backgroundRepaints,
    terrainBase,
    'ordinary movement does not re-run full original terrain painter',
  );
  assert.equal(
    terrainGpu.status().backgroundLookaheadPaints,
    0,
    'obsolete camera-window idle painter is unnecessary with complete atlas',
  );
  assert(
    textureUpdates > updates,
    'cached tiles update the existing GPU background source in place',
  );
  game.s.projectiles = [{ id: 'danger-cue' }];
  game.hero.x += 100;
  terrainGpu.draw();
  assert.equal(
    terrainGpu.status().backgroundRepaints,
    terrainBase,
    'combat while moving continues to reuse prepared terrain',
  );
  game.s.projectiles = [];
  assert.equal(terrainGpu.status().backgroundLookaheadMisses, 0);
  terrainGpu.release();
  assert.equal(terrainGpu.status().backgroundLookaheadBytes, 0);
  game.hero.x = oldX;
  game.zoneSize = () => 200;
  delete runtime.requestIdleCallback;
  delete runtime.cancelIdleCallback;
  // Approximately 100 pixel-bytes per miniature procedural texture suffice for the
  // deterministic mock. This intentionally tiny *test-only* budget forces
  // the same LRU path that real towns would take under sustained roaming.
  resources.clear();
  currentActorTextures.clear();
  const tinyGpu = runtime.PrototypePixiExperimental.create({
    ...gpuOptions,
    proceduralTextureBudgetBytes: 800,
  });
  game.zoneId = 'vale';
  game.props = [{ id: 'walk-0', x: game.hero.x + 8, y: game.hero.y + 6, structure: 'lumber-pile' }];
  assert.equal(await tinyGpu.prepare(), true);
  tinyGpu.activate();
  const baseline = tinyGpu.status();
  assert(baseline.proceduralBytes > 0 && baseline.proceduralBytes <= 800);
  // Reuse cached artwork both during and after combat; retire only when
  // a genuine hard-cap allocation needs the space.
  const combatEvictions = tinyGpu.status().proceduralCacheEvictions;
  game.s.projectiles = [{ id: 'active-attack' }];
  game.props = [1, 2, 3, 4, 5, 6, 7].map((i) => ({
    id: 'fight-' + i,
    x: game.hero.x + 8 + i * 12,
    y: game.hero.y + 6,
    structure: 'lumber-pile',
  }));
  tinyGpu.draw();
  const fightCache = tinyGpu.status();
  assert(
    fightCache.proceduralBytes > fightCache.proceduralBudget * 0.75,
    'combat holds nearby repeat-use art above the soft trim mark',
  );
  assert(fightCache.proceduralBytes <= 800, 'combat never raises the strict image budget');
  assert.equal(
    fightCache.proceduralCacheEvictions,
    combatEvictions,
    'near-fight soft eviction cannot churn cached attack frames',
  );
  game.s.projectiles = [];
  game.props = [
    { id: 'fight-7', x: game.hero.x + 92, y: game.hero.y + 6, structure: 'lumber-pile' },
  ];
  tinyGpu.draw();
  assert(
    tinyGpu.status().proceduralBytes >= fightCache.proceduralBytes,
    'non-combat frames retain already baked images for future reuse',
  );
  const previousSceneTextures = destroyedProcedural;
  const seen = [];
  for (let i = 1; i <= 65; i++) {
    game.props = [
      { id: 'walk-' + i, x: game.hero.x + 8, y: game.hero.y + 6, structure: 'lumber-pile' },
      { id: 'walk-' + (i - 1), x: game.hero.x + 20, y: game.hero.y + 12, structure: 'lumber-pile' },
    ];
    tinyGpu.draw();
    const state = tinyGpu.status();
    assert.equal(state.active, true);
    assert(
      state.proceduralBytes <= state.proceduralBudget,
      'long same-zone walks must stay under the hard procedural budget',
    );
    assert(state.proceduralTextures <= 8, 'same-zone cache must not grow indefinitely');
    seen.push(state.proceduralBytes);
  }
  assert(
    tinyGpu.status().proceduralCacheEvictions > 0,
    'same-zone movement must evict old offscreen images',
  );
  assert(
    destroyedProcedural > previousSceneTextures,
    'eviction must release actual GPU source textures',
  );
  // Revisiting an evicted identity must work and not leave dangling references.
  game.props = [
    { id: 'walk-0', x: game.hero.x + 8, y: game.hero.y + 6, structure: 'lumber-pile' },
    { id: 'walk-65', x: game.hero.x + 20, y: game.hero.y + 12, structure: 'lumber-pile' },
  ];
  tinyGpu.draw();
  assert.equal(tinyGpu.status().active, true);
  assert(tinyGpu.status().proceduralBytes <= 800);
  // Only an alias is visible while the tiny cache repeatedly evicts scenery.
  const twins = ['original', 'copy'].map((id) => ({
    id, species: 'orc', type: 'mob', x: game.hero.x + 10, y: game.hero.y, hp: 20, maxHp: 20,
  }));
  game.enemies = twins;
  tinyGpu.draw();
  assert.equal(tinyGpu.status().sharedMonsterRevisions, 1);
  const copyTexture = () => frames.at(-1).find((a) => a.key === 'enemy:copy').textureId;
  const originalImage = copyTexture();
  game.enemies = [twins[1]];
  for (let i = 0; i < 16; i++) {
    game.props[0].id = 'pressure-' + i;
    tinyGpu.draw();
    assert.equal(copyTexture(), originalImage);
    assert.equal(tinyGpu.status().sharedMonsterRevisions, 1);
  }
  game.enemies = [];
  for (let i = 0; i < 16; i++) {
    game.props[0].id = 'away-' + i;
    tinyGpu.draw();
  }
  assert.equal(tinyGpu.status().sharedMonsterRevisions, 0, 'eviction removes aliases');
  game.enemies = twins;
  tinyGpu.draw();
  assert.equal(tinyGpu.status().sharedMonsterRevisions, 1);
  assert.equal(tinyGpu.status().active, true);
  game.enemies = [];
  // A zone change must still clear retained old-zone assets.
  game.zoneId = 'highlands';
  tinyGpu.draw();
  assert(
    tinyGpu.status().proceduralBytes <= tinyGpu.status().proceduralBudget,
    'zone switching must preserve bounded art while reusing recent scenes',
  );
  tinyGpu.release();
  // Controlled loading clock. Keep a real upload promise pending across
  // slices to check both overlap and the final barrier before returning control.
  const pipelineGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  game.zoneId = 'vale';
  game.props = [];
  assert(await pipelineGpu.prepare());
  pipelineGpu.activate();
  const previousBakes = pipelineGpu.status().preparationBakes;
  const firstBatch = gpuUploadBatches.length;
  game.props = Array.from({length: 48}, (_,i) => ({
    id: 'pipeline-' + i, structure:'lumber-pile', x:game.hero.x + 610 + i, y:game.hero.y,
  }));
  syntheticClock = 0;
  holdGpuUpload = true;
  let revealed = false;
  const waiting = pipelineGpu.warmArrival().then(ok => { revealed = true; return ok; });
  for (let j=0; j<80 && !resolveGpuUpload; j++) await Promise.resolve();
  assert.equal(runtime.PIXI.PrepareBase.uploadsPerFrame, 8);
  assert(gpuUploadBatches[firstBatch].length > 2 && gpuUploadBatches[firstBatch].length < 48);
  for (let j=0; j<80; j++) await Promise.resolve();
  assert.equal(pipelineGpu.status().preparationBakes - previousBakes, 48);
  assert(loadYields > 0 && loadYields < 24);
  assert.equal(revealed, false);
  holdGpuUpload = false;
  resolveGpuUpload();
  resolveGpuUpload = null;
  assert(await waiting);
  assert.equal(runtime.PIXI.PrepareBase.uploadsPerFrame, 4);
  const submitted = gpuUploadBatches.slice(firstBatch).flat();
  assert.equal(submitted.length, 48);
  assert.equal(new Set(submitted).size, 48);
  assert(await pipelineGpu.warmArrival());
  assert.equal(gpuUploadBatches.slice(firstBatch).flat().length, 48, 'warm return skips submitted textures');
  pipelineGpu.release();
  // If iOS backgrounds the PWA during a loading slice,
  // the removed GPU scene may never be rebuilt by a stale async callback.
  resources.clear();
  currentActorTextures.clear();
  game.zoneId = 'vale';
  game.props = [
    { id: 'fringe-a', x: game.hero.x - 580, y: game.hero.y, structure: 'lumber-pile' },
    { id: 'fringe-b', x: game.hero.x - 600, y: game.hero.y, structure: 'lumber-pile' },
  ];
  // Force a yield on the small cancellation fixture.
  game.props = Array.from({ length: 32 }, (_, i) => ({ ...game.props[0], id: 'cancel-' + i }));
  holdWarmFrames = true;
  const interruptedGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  const pendingWarm = interruptedGpu.prepare();
  for (let j = 0; j < 30 && !deferredWarmFrame; j++) await Promise.resolve();
  assert.equal(
    typeof deferredWarmFrame,
    'function',
    'the time budget yields before a trial can be revealed',
  );
  interruptedGpu.release();
  assert.equal(runtime.PIXI.PrepareBase.uploadsPerFrame, 4);
  syntheticClock = null;
  const resumeFrame = deferredWarmFrame;
  holdWarmFrames = false;
  deferredWarmFrame = null;
  resumeFrame();
  assert.equal(await pendingWarm, false, 'released GPU rejects stale neighborhood preparation');
  assert.equal(interruptedGpu.status().active, false);
  game.props = [];
  const failures = [];
  const failedDrawGpu = runtime.PrototypePixiExperimental.create({
    ...gpuOptions,
    onFailure: (detail) => failures.push(detail),
  });
  assert.equal(await failedDrawGpu.prepare(), true);
  failedDrawGpu.activate();
  failSceneDraw = true;
  assert.throws(() => failedDrawGpu.draw(), /Synthetic Pixi scene draw error/);
  failSceneDraw = false;
  assert.equal(failures.at(-1).type, 'render-exception');
  assert.equal(failures.at(-1).stage, 'scene-render');
  assert.match(failures.at(-1).message, /Synthetic Pixi scene draw error/);
  assert.equal(failedDrawGpu.failureDetails().type, 'render-exception');
  assert.equal(failedDrawGpu.status().lastError, failures.at(-1).message);
  failedDrawGpu.release();
  // Some WebGL drivers report context loss by throwing from Pixi's draw
  // loop before dispatching webglcontextlost. The first failure is still
  // context-loss, and the ensuing Canvas release must not be overwritten.
  const contextDrawFailures = [];
  let contextDrawGpu;
  contextDrawGpu = runtime.PrototypePixiExperimental.create({
    ...gpuOptions,
    onFailure: (detail) => {
      contextDrawFailures.push(detail);
      contextDrawGpu.release();
    },
  });
  assert.equal(await contextDrawGpu.prepare(), true);
  contextDrawGpu.activate();
  failSceneDraw = 'context';
  assert.doesNotThrow(
    () => contextDrawGpu.draw(),
    'a lost context must recover safely without rethrowing a drawing fault',
  );
  failSceneDraw = false;
  assert.equal(contextDrawFailures.length, 1, 'report one root context failure');
  assert.equal(contextDrawFailures[0].type, 'context-loss');
  assert.equal(contextDrawFailures[0].stage, 'scene-render');
  assert.equal(contextDrawFailures[0].resources.loadedTextures, 1);
  assert.equal(contextDrawGpu.failureDetails().type, 'context-loss');
  assert.doesNotThrow(() => contextDrawGpu.draw(), 'late draw after context loss is ignored');
  assert.equal(contextDrawFailures.length, 1, 'late render cannot replace the original loss');
  const lostGpu = runtime.PrototypePixiExperimental.create({
    ...gpuOptions,
    onFailure: (detail) => failures.push(detail),
  });
  assert.equal(await lostGpu.prepare(), true);
  lostGpu.activate();
  assert.equal(typeof lastApplicationCanvas.handlers.webglcontextlost, 'function');
  let prevented = false;
  lastApplicationCanvas.handlers.webglcontextlost({
    preventDefault() {
      prevented = true;
    },
  });
  assert(prevented);
  assert.equal(failures.at(-1).type, 'context-loss');
  assert.equal(failures.at(-1).stage, 'webglcontextlost');
  assert.equal(failures.at(-1).resources.loadedTextures, 1);
  assert.equal(lostGpu.failureDetails().type, 'context-loss');
  lostGpu.release();
  // A late contextlost event from a retired GPU canvas must not tear down
  // the newly prepared replacement after bounded automatic recovery.
  const replayFailures = [];
  const replayGpu = runtime.PrototypePixiExperimental.create({
    ...gpuOptions,
    onFailure: (detail) => replayFailures.push(detail),
  });
  assert.equal(await replayGpu.prepare(), true);
  replayGpu.activate();
  const retiredCanvas = lastApplicationCanvas;
  replayGpu.release();
  assert.equal(await replayGpu.prepare(), true);
  replayGpu.activate();
  retiredCanvas.handlers.webglcontextlost({ preventDefault() {} });
  assert.equal(replayFailures.length, 0, 'obsolete context event is ignored after reprepare');
  assert.equal(replayGpu.status().active, true, 'replacement GPU remains active');
  replayGpu.draw();
  assert.equal(replayGpu.status().active, true);
  replayGpu.release();
  // The Pixi prepare system may still be waiting for ticker-driven GPU uploads
  // when the PWA is backgrounded. Release must unblock the guarded transition.
  holdGpuUpload = true;
  const interruptedUploadGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  const pendingGpuPrepare = interruptedUploadGpu.prepare();
  for (let j = 0; j < 40 && !resolveGpuUpload; j++) await Promise.resolve();
  assert.equal(
    typeof resolveGpuUpload,
    'function',
    'preparation waits for a real GPU upload promise before enabling Pixi',
  );
  interruptedUploadGpu.release();
  assert.equal(
    await pendingGpuPrepare,
    false,
    'a discarded context must cancel unfinished GPU preparation',
  );
  holdGpuUpload = false;
  resolveGpuUpload();
  resolveGpuUpload = null;
  rejectWebGLContext = true;
  const startupGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert.equal(await startupGpu.prepare(), false);
  rejectWebGLContext = false;
  assert.equal(startupGpu.failureDetails().type, 'context-unavailable');
  assert.equal(startupGpu.failureDetails().stage, 'webgl2-context');
  assert.match(startupGpu.failureDetails().message, /WebGL2 context not available/);
  failApplicationInit = true;
  const partialGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert.equal(
    await partialGpu.prepare(),
    false,
    'partial init cleanup must not throw over the first error',
  );
  assert.equal(partialGpu.failureDetails().type, 'preparation-failed');
  assert.equal(partialGpu.failureDetails().stage, 'application-init');
  assert.equal(
    partialGpu.failureDetails().message,
    'No available renderer for the current environment',
  );
  assert.doesNotThrow(() => partialGpu.release(), 'failed partial app is safely releasable twice');
  failApplicationInit = false;
  assert.equal(
    await partialGpu.prepare(),
    true,
    'a later supported attempt must not be stranded on partial cleanup',
  );
  partialGpu.release();
  // Narrow presentation acceptance on the real Pixi actorFrame path.
  resources.clear();
  currentActorTextures.clear();
  view.width = 912;
  view.height = 420;
  canvasSurface.width = 1368;
  canvasSurface.height = 630;
  platform.cameraZoom = 1.5;
  game.zoneId = 'vale';
  game.props = [];
  game.enemies = [
    {
      id: 'visible-orc',
      species: 'orc',
      type: 'mob',
      renderKind: 'enemy',
      x: game.hero.x + 20,
      y: game.hero.y + 10,
      hp: 20,
      maxHp: 20,
    },
  ];
  game.s.loot = [
    { id: 'crown-one', zone: 'vale', x: game.hero.x + 30, y: game.hero.y },
    { id: 'crown-two', zone: 'vale', x: game.hero.x + 40, y: game.hero.y },
  ];
  const originalLoot = JSON.stringify(game.s.loot);
  desiredHeroFacing = desiredEnemyFacing = -1;
  const priorCoinStamps = coinStampPaints;
  const parityGpu = runtime.PrototypePixiExperimental.create(gpuOptions);
  assert.equal(await parityGpu.prepare(), true);
  const parityFrame = frames.at(-1);
  const leftOrc = parityFrame.find((item) => item.key === 'enemy:visible-orc');
  const portraitCoins = parityFrame.filter((item) => item.key.startsWith('crown-loot:'));
  assert(parityFrame.find((item) => item.key === 'hero:hero')?.flipX);
  assert(leftOrc?.flipX, 'procedural body uses original facing');
  assert.equal(portraitCoins.length, 2, 'both live drops visible');
  assert.equal(portraitCoins[0].textureId, portraitCoins[1].textureId);
  assert.equal(coinStampPaints, priorCoinStamps + 1, 'only one stamp painted');
  assert(portraitCoins.every((item) => item.depth === Number.MAX_SAFE_INTEGER));
  assert.equal(JSON.stringify(game.s.loot), originalLoot, 'GPU paint never changes loot');
  assert(facingOptions.some((item) => item.id === 'hero' && item.facing === -1));
  parityGpu.activate();
  desiredHeroFacing = desiredEnemyFacing = 1;
  parityGpu.draw();
  const rightOrc = frames.at(-1).find((item) => item.key === 'enemy:visible-orc');
  assert.equal(rightOrc.flipX, false);
  assert.equal(frames.at(-1).find((item) => item.key === 'hero:hero').flipX, false);
  const orcAnchor = gpuOptions.canvasRenderer.screen(game.enemies[0]).x;
  assert(
    Math.abs(leftOrc.x + leftOrc.width + rightOrc.x - 2 * orcAnchor) < 0.001,
    'procedural reflection uses the ground anchor',
  );
  assert.equal(coinStampPaints, priorCoinStamps + 1, 'steady frames reuse the coin stamp');
  canvasSurface.width = 912;
  canvasSurface.height = 420;
  parityGpu.draw();
  assert.equal(coinStampPaints, priorCoinStamps + 2, 'DPR refreshes the coin stamp');
  view.width = 844;
  view.height = 390;
  canvasSurface.width = 844;
  canvasSurface.height = 390;
  parityGpu.draw();
  assert.equal(coinStampPaints, priorCoinStamps + 3, 'viewport rebuild remakes coin texture');
  game.s.loot = [];
  parityGpu.draw();
  assert(
    !frames.at(-1).some((item) => item.key.startsWith('crown-loot:')),
    'collected Crown drops must disappear immediately',
  );
  // Issue #708: the same registered tree must have shoots only in Frontier.
  game.enemies = [];
  game.props = [
    { id: 'burned-12', structure: 'dead-tree', x: game.hero.x + 12, y: game.hero.y + 9 },
  ];
  game.zoneId = 'frontier';
  parityGpu.draw();
  const shoots = frames.at(-1).find((item) => item.key === 'prop:burned-12')?.frontierShoots;
  assert(shoots, 'Frontier registered raster receives native shoot geometry');
  assert.equal(shoots.id, 'burned-12');
  assert.equal(shoots.zoom, platform.cameraZoom);
  assert.equal(shoots.flipX, false);
  game.zoneId = 'vale';
  parityGpu.draw();
  assert.equal(
    frames.at(-1).find((item) => item.key === 'prop:burned-12')?.frontierShoots,
    null,
    'same tree in non-Frontier region has no foliage overlay',
  );
  game.zoneId = 'frontier';
  game.props = [{ id: 'scrub', structure: 'lumber-pile', x: game.hero.x + 12, y: game.hero.y + 9 }];
  parityGpu.draw();
  assert(
    !frames.at(-1).some((item) => item.frontierShoots),
    'procedural art never receives a duplicate overlay',
  );
  game.props = [];
  game.zoneId = 'vale';
  // #752 Highlands ferry: world boarding coordinates must remain reachable
  // while the original hull's visual location owns both body and ground.
  const originalHeroPosition = { x: game.hero.x, y: game.hero.y };
  const ferry = { id: 'return', kind: 'transport', harbor: true, x: 300, y: 1995 };
  game.zoneId = 'highlands';
  game.hero.x = ferry.x;
  game.hero.y = ferry.y;
  game.npcs = [ferry];
  parityGpu.draw();
  const ferryVisual = painter.presentEntity(ferry, 'npc');
  const ferryPoint = gpuOptions.canvasRenderer.screen(ferryVisual);
  const boardingPoint = gpuOptions.canvasRenderer.screen(ferry);
  const ferryRecord = frames.at(-1).find((actor) => actor.key === 'npc:return');
  assert(ferryRecord, 'visible ferry has a native actor record');
  assert.equal(ferryRecord.ground.x, ferryPoint.x, 'ferry shadow follows the hull X, not boarding');
  assert.equal(ferryRecord.ground.y, ferryPoint.y, 'ferry shadow follows the hull Y');
  assert.equal(ferryRecord.x, ferryPoint.x, 'registered ferry body and shadow share an anchor');
  assert.equal(ferryRecord.depth, 260 + 2020, 'ferry depth matches its displayed hull, not boarding');
  // A neighboring dock NPC between the two depth positions must be in front
  // of the hull; sorting by the boarding point reverses the original Canvas order.
  game.npcs = [ferry, { id: 'pier-hand', kind: 'service', x: 280, y: 2006 }];
  parityGpu.draw();
  const pierOrder = frames.at(-1).map((actor) => actor.key);
  assert(
    pierOrder.indexOf('npc:return') < pierOrder.indexOf('npc:pier-hand'),
    'native ferry and dock NPC use original Canvas visual-depth order',
  );
  game.npcs = [ferry];
  assert.notEqual(ferryRecord.ground.x, boardingPoint.x, 'boarding remains a separate world point');
  assert.deepEqual([ferry.x, ferry.y], [300, 1995], 'rendering cannot move ferry interaction');
  // At this camera position the boarding point is beyond Pixi's ordinary
  // +270px fringe but the actual hull is still eligible to be rendered.
  game.hero.x = -220;
  parityGpu.draw();
  assert(
    frames.at(-1).some((actor) => actor.key === 'npc:return'),
    'visual hull remains eligible at camera edge even if boarding point is outside fringe',
  );
  game.hero.x = ferry.x;
  game.npcs = [{ ...ferry, id: 'ordinary', harbor: false }];
  parityGpu.draw();
  const ordinary = frames.at(-1).find((actor) => actor.key === 'npc:ordinary');
  assert.equal(
    ordinary.ground.x,
    gpuOptions.canvasRenderer.screen(game.npcs[0]).x,
    'normal transport still uses its own unmodified world anchor',
  );
  game.npcs = [];
  game.hero.x = originalHeroPosition.x;
  game.hero.y = originalHeroPosition.y;
  game.zoneId = 'vale';
  // Profiling must be bounded and exclusive to developer mode. The same
  // native Pixi draw() and already-verified texture/facing logic executes.
  assert.equal(parityGpu.status().drawCpuProfile.sampledFrames, 0);
  game.s.mode = 'developer';
  for (let i = 0; i < 24; i++) parityGpu.draw();
  const developerPhases = parityGpu.status().drawCpuProfile;
  assert.equal(developerPhases.sampleEvery, 12);
  assert.equal(developerPhases.sampledFrames, 2);
  for (const name of ['viewport', 'resolution', 'background', 'actors', 'atmosphere', 'scene']) {
    assert(Number.isFinite(developerPhases.phases[name].p50Ms));
    assert(Number.isFinite(developerPhases.phases[name].p95Ms));
    assert(developerPhases.phases[name].p95Ms >= 0);
  }
  assert.match(developerPhases.note, /not GPU time/);
  game.s.mode = 'normal';
  parityGpu.draw();
  assert.equal(
    parityGpu.status().drawCpuProfile.sampledFrames,
    2,
    'ordinary gameplay must not create new timing samples',
  );
  game.s.mode = 'developer';
  for (let i = 0; i < 1440; i++) parityGpu.draw();
  assert.equal(
    parityGpu.status().drawCpuProfile.sampledFrames,
    120,
    'developer history is capped to the last 120 timed frames',
  );
  game.s.mode = 'normal';
  parityGpu.release();
  game.enemies = [];
  desiredHeroFacing = desiredEnemyFacing = 1;
  // Overlay and Canvas use the same pause painter rather than separate text.
  const rendererSource = fs.readFileSync(
    path.join(__dirname, '../src/prototype/renderer.js'),
    'utf8',
  );
  const start = rendererSource.indexOf("if (renderLayer === 'overlay')");
  const end = rendererSource.indexOf('ctx.fillStyle = game.s.mode', start);
  assert(start >= 0 && end > start);
  assert.match(rendererSource.slice(start, end), /drawPausePresentation\(\);/);
  assert.match(rendererSource, /function drawPausePresentation\(\)/);
  console.log('PASS Pixi/Canvas cache, Crown/facing/pause parity and failure diagnostics');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
