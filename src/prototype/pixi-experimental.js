/* Primary PixiJS/WebGL2 world presentation for the live Campaign.
 * The original Canvas renderer supplies critical gameplay-cue overlays and
 * remains an independent selectable fallback; gameplay state is unchanged.
 * Default selection does not prove higher FPS or physical-device acceptance.
 */
(function (root) {
  'use strict';

  const PIXI_SCRIPT = './assets/vendor/pixi-8.22.0.min.js';
  const BG_MARGIN = 220;
  const REGION_TILE = 512;
  const BG_SHIFT = BG_MARGIN * 0.6;
  const BG_PREFETCH_TRIGGER = BG_MARGIN * 0.33;
  // Two CPU windows, one GPU source. Never provision a second regional GPU atlas.
  const BG_TWO_WINDOW_BUDGET = 256 * 1024 * 1024;
  const iso = (point) => ({
    x: (point.x - point.y) * 0.76,
    y: (point.x + point.y) * 0.27,
  });
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function requireValue(value, message) {
    if (!value) throw Error(message);
    return value;
  }
  function makeCanvas(width, height) {
    const element = document.createElement('canvas');
    element.width = width;
    element.height = height;
    return element;
  }
  // Explicit proof-bounded reuse: only fixed authored decorative shapes that
  // never read entity identity, world coordinates, animation or game state.
  // Variable carts, wildlife, poppies, enemies, heroes and living props retain
  // their original per-entity keys. Unknown appearance fields opt OUT.
  const shareableDecorations = new Set([
    'crate',
    'barrel',
    'woodpile',
    'stacked-lumber',
    'scroll-stack',
  ]);
  const inertDecorationFields = new Set([
    'id',
    'name',
    'x',
    'y',
    'r',
    'renderKind',
    'structure',
    'decorative',
    'spriteIdentity',
    'visualScale',
    'group',
    'sceneRole',
    'roadTrace',
    'frontierDistrict',
    'crownDistrict',
  ]);
  function sharedDecorationKey(visual) {
    if (
      visual.renderKind !== 'prop' ||
      visual.decorative !== true ||
      !shareableDecorations.has(visual.structure) ||
      Object.keys(visual).some((field) => !inertDecorationFields.has(field))
    )
      return null;
    const scale = visual.visualScale == null ? 1 : visual.visualScale;
    if (!Number.isFinite(scale) || scale <= 0) return null;
    return visual.structure + ':' + scale;
  }
  let libraryRequest;
  let prepareExtensionLibrary = null;
  function loadPixi() {
    if (root.PIXI?.Application) return Promise.resolve(root.PIXI);
    if (!libraryRequest) {
      libraryRequest = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = PIXI_SCRIPT;
        script.async = true;
        script.onload = () =>
          root.PIXI?.Application ? resolve(root.PIXI) : reject(Error('PixiJS did not initialize'));
        script.onerror = () =>
          reject(Error('Local PixiJS runtime unavailable; Canvas remains active'));
        document.head.append(script);
      }).catch((error) => {
        libraryRequest = null;
        throw error;
      });
    }
    return libraryRequest;
  }
  function candidates(
    game,
    project,
    width,
    height,
    presentEntity,
    margin = 270,
    preloadEncounters = false,
    cameraZoom = 1,
  ) {
    const zone = game.zone();
    const result = [],
      used = new Map();
    // Only already admitted enemies are inspected. Never trigger an unentered
    // zone or roll future spawns just to manufacture a preload candidate.
    const knownEnemies = preloadEncounters
      ? (zone.enemies || []).filter((e) => e.hp > 0 && Number.isFinite(e.x) && Number.isFinite(e.y))
      : [];
    const hotSpots = knownEnemies
      .filter((e) => e.type === 'boss' || e.fieldCaptain || e.roomCaptain || e.captain)
      .flatMap((e) => [e, e.home].filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y)))
      .map(project);
    function add(entities, kind) {
      for (const entity of entities || []) {
        if (game.zoneId === 'abyss' && game.abyssSceneryOnly(entity)) continue;
        if (kind === 'enemy' && entity.hp <= 0) continue;
        if(kind==='prop' && game.zoneId==='frontier' && root.PrototypeVisuals?.frontierGroundDetail?.(entity))continue;
        // The Watchhouse wall already includes its door. Keep the NPC for labels and interaction.
        if (kind === 'npc' && entity.kind === 'exit' && entity.watchExit) continue;
        // drawEstateGround paints these once. They intentionally have no actor bitmap.
        if (kind === 'prop' && (entity.gardenAsset === 'bed' || entity.gardenAsset === 'paths'))
          continue;
        // A ferry's reachable boarding point is not its displayed hull.
        // Use the canonical Canvas presentation for visual culling/grounding
        // but never change transport coordinates, interactions or save state.
        const harborVessel =
          kind === 'npc' && entity.kind === 'transport' && entity.harbor;
        const positionedVisual =
          harborVessel || (game.zoneId === 'archive' && kind === 'prop') ? presentEntity(entity, kind) : null;
        const point = project(positionedVisual || entity);
        // Canvas grants full-size harbor artwork an enlarged logical fringe.
        // Convert that to the CSS-pixel projection used by this GPU stage.
        const edge = harborVessel
          ? Math.max(margin, Math.max(180, 240 * cameraZoom) * cameraZoom)
          : margin;
        const inCameraFringe =
          point.x >= -edge &&
          point.x <= width + edge &&
          point.y >= -edge &&
          point.y <= height + edge;
        const encounterActor = preloadEncounters && kind === 'enemy';
        const bossTerritory =
          preloadEncounters &&
          kind === 'prop' &&
          hotSpots.some((p) => Math.hypot(point.x - p.x, point.y - p.y) <= 1600);
        if (!inCameraFringe && !encounterActor && !bossTerritory) continue;
        // The campaign hero is a singleton without an ID. Position belongs
        // to the transform, never to the retained sprite or its artwork.
        const identity =
          kind === 'hero'
            ? 'hero'
            : entity.id == null
              ? String(entity.name || entity.structure || 'object') +
                ':' +
                entity.x +
                ':' +
                entity.y
              : String(entity.id);
        const stem = kind + ':' + identity;
        const count = used.get(stem) || 0;
        used.set(stem, count + 1);
        const visual = positionedVisual || presentEntity(entity, kind);
        result.push({ entity, visual, kind, point, key: count ? stem + '#' + count : stem });
      }
    }
    if (game.s.mode !== 'arena') {
      add(zone.props, 'prop');
      if (game.zoneId === 'mine') add(root.PrototypeVisuals?.riderScenery || [], 'prop');
      if (game.zoneId === 'archive') add(root.PrototypeVisuals?.archiveArt?.extras, 'prop');
      if (game.zoneId === 'highlands') add(root.PrototypeVisuals?.caravanScenery, 'prop');
    }
    // Same permanent civic features included by the Canvas depth sorter.
    if (
      game.s.mode !== 'arena' &&
      !game.isDungeon() &&
      !game.supplyRoom?.(game.zoneId) &&
      !game.sideDungeon?.(game.zoneId)
    )
      add(
        (root.Campaign?.rules?.terrain?.[game.regionIndex()] || [])
          .filter((p) => ['fountain', 'grain-silo', 'orrery'].includes(p.kind))
          .map((p) => ({
            id:
              p.kind === 'orrery'
                ? 'crown-orrery'
                : p.kind === 'grain-silo'
                  ? 'frontier-grain-silo'
                  : 'frontier-civic-fountain',
            x: p.x,
            y: p.y,
            r: p.r,
            structure:
              p.kind === 'orrery'
                ? 'crown-orrery'
                : p.kind === 'grain-silo'
                  ? 'frontier-grain-silo'
                  : 'frontier-civic-fountain',
            decorative: true,
          })),
        'prop',
      );
    add(game.visibleNPCs(), 'npc');
    add(game.visibleResourceNodes(), 'node');
    if (game.s.mode !== 'arena') add(zone.buildings, 'building');
    add(zone.enemies, 'enemy');
    add(game.activeLivingParty(), 'ally');
    if (!game.heroRescue) add([game.hero], 'hero');
    if (zone.escort) add([{ ...zone.escort, icon: '🧑‍🌾', name: 'Supply escort' }], 'ally');
    // Canvas sorts the presented body, not a ferry's separate boarding location.
    return result.sort((a, b) => a.visual.x + a.visual.y - (b.visual.x + b.visual.y));
  }
  // Observe conservative device-pixel bounds while the original artist paints.
  // Curves stay within their control-point hull; clips only remove pixels.
  // Unknown operations/effects fall back to the original alpha readback. No
  // guessed sprite sizes, alternate artwork, or lower-resolution rasterization.
  function proceduralBoundsContext(context) {
    if (typeof context.getTransform !== 'function') return { ctx: context, bounds: () => null };
    let matrix = context.getTransform(),
      path = null,
      painted = null,
      pathScale = 1,
      safe = true;
    const methods = new Map();
    const union = (a, b) =>
      !a
        ? b
        : !b
          ? a
          : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
    const scale = () => Math.hypot(matrix.a, matrix.b, matrix.c, matrix.d);
    const point = (x, y) => {
      const px = matrix.a * x + matrix.c * y + matrix.e,
        py = matrix.b * x + matrix.d * y + matrix.f;
      if (!Number.isFinite(px) || !Number.isFinite(py)) safe = false;
      return [px, py, px, py];
    };
    const rectangle = (x, y, w, h) =>
      union(union(point(x, y), point(x + w, y)), union(point(x, y + h), point(x + w, y + h)));
    const addPath = (...coordinates) => {
      for (let i = 0; i < coordinates.length; i += 2)
        path = union(path, point(coordinates[i], coordinates[i + 1]));
      pathScale = Math.max(pathScale, scale());
    };
    const paint = (bounds, stroke = false) => {
      if (
        (context.filter && context.filter !== 'none') ||
        context.shadowBlur ||
        context.shadowOffsetX ||
        context.shadowOffsetY
      )
        safe = false;
      if (!bounds) return;
      const pad = stroke
        ? context.lineWidth *
          Math.max(pathScale, scale()) *
          (context.lineJoin === 'miter' ? Math.max(1, context.miterLimit) : 1)
        : 0;
      painted = union(painted, [bounds[0] - pad, bounds[1] - pad, bounds[2] + pad, bounds[3] + pad]);
    };
    const transforms = new Set([
      'setTransform',
      'resetTransform',
      'translate',
      'scale',
      'rotate',
      'transform',
      'restore',
    ]);
    const inert = new Set([
      'save',
      'closePath',
      'clip',
      'clearRect',
      'createLinearGradient',
      'createRadialGradient',
      'createPattern',
      'measureText',
      'getTransform',
      'setLineDash',
      'getLineDash',
    ]);
    const ctx = new Proxy(context, {
      get(object, key) {
        const value = object[key];
        if (key === 'canvas') safe = false; // another context could paint unseen
        if (typeof value !== 'function') return value;
        if (!methods.has(key))
          methods.set(key, (...args) => {
            if (key === 'beginPath') {
              path = null;
              pathScale = scale();
            } else if (
              key === 'moveTo' ||
              key === 'lineTo' ||
              key === 'quadraticCurveTo' ||
              key === 'bezierCurveTo'
            )
              addPath(...args);
            else if (key === 'rect' || key === 'roundRect') {
              path = union(path, rectangle(...args.slice(0, 4)));
              pathScale = Math.max(pathScale, scale());
            } else if (key === 'arc' || key === 'ellipse') {
              const [x, y, rx] = args,
                ry = key === 'arc' ? rx : args[3];
              // A full radius-square encloses any rotation and partial arc.
              const r = Math.max(Math.abs(rx), Math.abs(ry));
              path = union(path, rectangle(x - r, y - r, 2 * r, 2 * r));
              pathScale = Math.max(pathScale, scale());
            } else if (key === 'fill' || key === 'stroke') {
              if (args.length && typeof args[0] !== 'string') safe = false; // external Path2D
              paint(path, key === 'stroke');
            } else if (key === 'fillRect' || key === 'strokeRect')
              paint(rectangle(...args), key === 'strokeRect');
            else if (key === 'drawImage') {
              const image = args[0];
              const r =
                args.length === 3
                  ? [args[1], args[2], image.videoWidth || image.naturalWidth || image.width, image.videoHeight || image.naturalHeight || image.height]
                  : args.length === 5
                    ? args.slice(1)
                    : args.slice(5);
              if (r.length !== 4) safe = false;
              else paint(rectangle(...r));
            } else if (!transforms.has(key) && !inert.has(key)) safe = false;
            const result = value.apply(object, args);
            if (transforms.has(key)) matrix = context.getTransform();
            return result;
          });
        return methods.get(key);
      },
      set(object, key, value) {
        object[key] = value;
        return true;
      },
    });
    return { ctx, bounds: () => (safe ? painted || [] : null) };
  }
  function bake(visual, game, density = 1, trace = null, clock = null) {
    // Bake lives outside create(); the opt-in high-resolution clock is passed by its caller.
    const readClock = trace ? clock || Date.now : null;
    // The procedural artist draws vectors. Bake at the same final display
    // density as Canvas (camera zoom × backing ratio), not a 1x bitmap.
    // Only the wheel moves. Bake its small crop independently of the mill.
    const mill = visual.greenwoodFacility === 'mill';
    const wheel = mill && Number.isInteger(visual._ambientPart);
    const width = Math.round((wheel ? 128 : 576) * density),
      work = makeCanvas(width, width),
      raw = work.getContext('2d');
    requireValue(raw, 'Original procedural artist is unavailable');
    const tracked = proceduralBoundsContext(raw),
      c = tracked.ctx;
    requireValue(c, 'Original procedural artist is unavailable');
    c.setTransform(density, 0, 0, density, 0, 0);
    const center = wheel ? { x: 136, y: 108 } : { x: 288, y: 460 };
    const ambientParts = [];
    const painterAt = trace ? readClock() : 0;
    const ambient = mill || root.Campaign?.rules?.ambientLife?.[visual.structure || visual.id];
    root.PrototypeVisuals.draw(
      c,
      visual,
      center,
      game.regionIndex(),
      !!game.s.rescued[visual.family],
      ambient
        ? Number.isInteger(visual._ambientPart)
          ? { mode: 'part', index: visual._ambientPart }
          : { mode: 'static', onPart: (part) => ambientParts.push(part) }
        : null,
    );
    if (trace)
      trace.proceduralPainterMs =
        (trace.proceduralPainterMs || 0) + Math.max(0, readClock() - painterAt);
    const bounds = tracked.bounds();
    // Read only the conservative painted rectangle, then retain the original
    // exact alpha-tight crop. This avoids full-bitmap transfer/scan without
    // trading cold stalls for larger resident CPU images and GPU textures.
    const readLeft = bounds?.length ? Math.max(0, Math.min(width - 1, Math.floor(bounds[0]) - 2)) : 0;
    const readTop = bounds?.length ? Math.max(0, Math.min(width - 1, Math.floor(bounds[1]) - 2)) : 0;
    const readRight = bounds?.length
      ? Math.max(readLeft + 1, Math.min(width, Math.ceil(bounds[2]) + 2))
      : width;
    const readBottom = bounds?.length
      ? Math.max(readTop + 1, Math.min(width, Math.ceil(bounds[3]) + 2))
      : width;
    const readWidth = readRight - readLeft,
      readHeight = readBottom - readTop;
    const readbackAt = trace ? readClock() : 0;
    const { data } = raw.getImageData(readLeft, readTop, readWidth, readHeight);
    if (trace)
      trace.proceduralReadbackMs =
        (trace.proceduralReadbackMs || 0) + Math.max(0, readClock() - readbackAt);
    const alphaScanAt = trace ? readClock() : 0;
    // Filter candidates during the existing alpha scan. Unique images need
    // no second readback, and the fingerprint never decides equality.
    const rgba = new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
    let fingerprint = 0;
    let left = width,
      top = width,
      right = -1,
      bottom = -1;
    for (let y = 0; y < readHeight; y++)
      for (let x = 0; x < readWidth; x++) {
        if (data[(y * readWidth + x) * 4 + 3] > 0) {
          fingerprint = (Math.imul(fingerprint, 31) + rgba[y * readWidth + x]) | 0;
          left = Math.min(left, x + readLeft);
          right = Math.max(right, x + readLeft);
          top = Math.min(top, y + readTop);
          bottom = Math.max(bottom, y + readTop);
        }
      }
    if (trace)
      trace.proceduralAlphaScanMs =
        (trace.proceduralAlphaScanMs || 0) + Math.max(0, readClock() - alphaScanAt);
    if (right < left || bottom < top) {
      if (!ambientParts.length) return null;
      // Animal-only groups still need a tiny, transparent retained home node.
      return {
        image: makeCanvas(1, 1),
        dx: 0,
        dy: 0,
        logicalWidth: 1 / density,
        logicalHeight: 1 / density,
        ambientParts,
      };
    }
    const cropAt = trace ? readClock() : 0;
    left = Math.max(0, left - 2);
    top = Math.max(0, top - 2);
    right = Math.min(width - 1, right + 2);
    bottom = Math.min(width - 1, bottom + 2);
    const image = makeCanvas(right - left + 1, bottom - top + 1);
    image
      .getContext('2d')
      .drawImage(work, left, top, image.width, image.height, 0, 0, image.width, image.height);
    if (trace)
      trace.proceduralCropMs = (trace.proceduralCropMs || 0) + Math.max(0, readClock() - cropAt);
    return {
      image,
      fingerprint,
      dx: left / density - center.x,
      dy: top / density - center.y,
      logicalWidth: image.width / density,
      logicalHeight: image.height / density,
      ambientParts,
    };
  }
  function create(options) {
    const motionPreference = root.matchMedia?.('(prefers-reduced-motion: reduce)');
    const { worldCanvas, viewport, platform, getGame, canvasRenderer, getRendererOptions } =
      options;
    let app = null,
      scene = null,
      adapter = null,
      backgroundRenderer = null,
      backdrop = null,
      aheadRenderer = null,
      aheadCanvas = null,
      aheadTarget = null,
      aheadReady = null,
      aheadIdle = null,
      aheadEpoch = 0,
      terrainAtlas = null,
      terrainTilesPrepared = 0,
      terrainTileReuses = 0,
      predictiveIdle = null,
      predictiveRunning = false,
      predictionAnchor = null,
      skipNextPrediction = false,
      backing = null,
      basePosition = null,
      baseZone = null,
      baseZoom = null,
      baseOptimization = null,
      backingRatio = 1,
      bakedZoom = null,
      active = false,
      lastError = null,
      lastFailure = null;
    let silhouetteFrames = null;
    const baked = new Map(),
      imageAliases = new Map(),
      imageGroups = new Map(),
      previousImages = new Map(),
      loaded = new Set();
    // Prefer retained graphics over repeated CPU bakes during play.
    // This is an emergency allocation guard, not an eager eviction target.
    const proceduralBudget = Number.isSafeInteger(options.proceduralTextureBudgetBytes)
      ? Math.max(1, options.proceduralTextureBudgetBytes)
      : 1024 * 1024 * 1024;
    const trimAt = proceduralBudget;
    const trimTo = Math.floor(proceduralBudget * 0.9);
    let sharedMonsterRevisions = 0,
      imageBytes = 0,
      disposed = false,
      boundGame = null,
      campaignSerial = 0,
      reuses = 0,
      arrivalPending = false,
      retryUploads = false,
      baseGame = null,
      bakeZone = null,
      actorFrameNumber = 0,
      contextEpoch = 0,
      proceduralEvictions = 0,
      proceduralCacheEvictions = 0,
      proceduralBakes = 0,
      preparationBakes = 0,
      predictiveBakes = 0,
      liveBakes = 0,
      coveredDrawBakes = 0,
      liveNpcBakes = 0,
      liveEnemyBakes = 0,
      liveSummonBakes = 0,
      liveSceneryBakes = 0,
      predictiveScans = 0,
      predictiveCandidates = 0,
      predictiveEmptyScans = 0,
      predictiveBackoffSkips = 0,
      predictiveCombatSkips = 0,
      predictiveCombatStops = 0,
      proceduralCacheHits = 0,
      sharedProceduralHits = 0,
      backgroundRepaints = 0,
      backgroundLookaheadPaints = 0,
      backgroundLookaheadPromotions = 0,
      backgroundLookaheadMisses = 0,
      backgroundLookaheadFailures = 0,
      backgroundLookaheadSkips = {
        idleUnavailable: 0,
        memoryBudget: 0,
        combat: 0,
        excluded: 0,
        hidden: 0,
        invalidated: 0,
      },
      backgroundLookaheadPaintMs = 0,
      backgroundLookaheadPromoteMs = 0,
      maxBackgroundLookaheadPromoteMs = 0,
      neighborhoodPrepared = 0,
      neighborhoodWarmupMs = 0,
      // Synchronous preparation costs only; not GPU completion/presented frames.
      syncProceduralBakeMs = 0,
      maxProceduralBakeMs = 0,
      syncBackgroundPaintMs = 0,
      maxBackgroundPaintMs = 0,
      startupSpritePreloadMs = 0,
      startupFirstSceneMs = 0,
      approvedGpuPrepared = 0,
      proceduralGpuPrepared = 0,
      gpuPreparationMs = 0,
      gpuPreparationBatches = 0;
    const gpuCancellations = new Set();
    let deviceGraphics = null;
    // One portrait-stamped Crown coin texture, reused for every visible drop.
    const crownLootTextureId = 'pixi-world-crown-loot';
    let crownLootTexture = null,
      crownLootDensity = 0;
    const measureNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    // Developer-mode percentiles remain sampled every 12th draw. #783 also
    // captures EVERY stage on the existing opt-in player renderer recording;
    // no extra timing clock or row allocation on ordinary normal-mode draws.
    // JavaScript submission timings never measure GPU completion or presented FPS.
    const drawCpuSamples = [];
    let developerDrawFrames = 0;
    const drawCpuSampleEvery = 12;
    function drawCpuReport() {
      const names = ['viewport', 'resolution', 'background', 'actors', 'liquid', 'atmosphere', 'scene', 'predictive'];
      const quantile = (values, p) => {
        const list = values.slice().sort((a, b) => a - b);
        return +(list[Math.floor((list.length - 1) * p)] || 0).toFixed(2);
      };
      return {
        sampleEvery: drawCpuSampleEvery,
        sampledFrames: drawCpuSamples.length,
        phases: Object.fromEntries(
          names.map((name) => {
            const values = drawCpuSamples.map((row) => row[name]);
            return [name, { p50Ms: quantile(values, 0.5), p95Ms: quantile(values, 0.95) }];
          }),
        ),
        note: 'Developer-only JavaScript submission cost, not GPU time, frame pacing or device FPS.',
      };
    }
    function recordBackgroundPaint(started) {
      const elapsed = Math.max(0, measureNow() - started);
      syncBackgroundPaintMs += elapsed;
      maxBackgroundPaintMs = Math.max(maxBackgroundPaintMs, elapsed);
    }
    // Pixi 8.22 PrepareSystem uploads TextureSources to the active renderer,
    // unlike Assets.load (CPU decode) and Texture.from (source registration).
    // A context can be released while the system ticker is still processing:
    // race its completion with local cancellation so the renderer guard does
    // not remain stuck in its 'preparing' phase on background/context loss.
    async function prepareGpuTextures(epoch, textures, group) {
      if (!textures.length) return epoch === contextEpoch;
      if (epoch !== contextEpoch || !app?.renderer?.prepare?.upload) return false;
      const started = measureNow();
      let cancel;
      const cancelled = new Promise((resolve) => {
        cancel = () => resolve(false);
      });
      gpuCancellations.add(cancel);
      try {
        const upload = app.renderer.prepare.upload(textures);
        const completed = await Promise.race([Promise.resolve(upload).then(() => true), cancelled]);
        if (!completed || epoch !== contextEpoch || !scene || !app) return false;
        const elapsed = Math.max(0, measureNow() - started);
        gpuPreparationMs += elapsed;
        gpuPreparationBatches++;
        if (group === 'approved') approvedGpuPrepared += textures.length;
        else proceduralGpuPrepared += textures.length;
        return true;
      } finally {
        gpuCancellations.delete(cancel);
      }
    }
    function noteFailure(type, stage, error) {
      const message = String(error?.message || error).slice(0, 240);
      lastError = message;
      // Capture counts BEFORE Canvas fallback disposes the GPU scene.
      lastFailure = Object.freeze({
        type,
        stage,
        message,
        timestampMs: Date.now(),
        resources: {
          loadedTextures: loaded.size,
          proceduralTextures: baked.size,
          proceduralBytes: imageBytes,
        },
      });
      return lastFailure;
    }
    function project(entity) {
      return canvasRenderer.screen(entity);
    }
    function releaseCrownLootTexture() {
      if (!crownLootTexture) return;
      // Detach actors before destroying a texture that could still be in use.
      if (scene) {
        scene.syncActors([]);
        scene.unregisterTexture(crownLootTextureId);
      }
      crownLootTexture.destroy?.(true);
      crownLootTexture = null;
      crownLootDensity = 0;
    }
    function effectiveRatio() {
      // Use the same device-specific backing-pixel density as Canvas.
      return worldCanvas.width / Math.max(1, viewport.width);
    }
    function dropBackgroundLookahead(release = false) {
      ++aheadEpoch;
      if (aheadIdle != null) root.cancelIdleCallback?.(aheadIdle);
      aheadIdle = null;
      aheadReady = null;
      aheadTarget = null;
      if (release) {
        if (aheadCanvas) aheadCanvas.width = aheadCanvas.height = 0;
        aheadCanvas = null;
        aheadRenderer = null;
      }
    }
    function createBackgroundPainter() {
      dropBackgroundLookahead(true);
      const width = viewport.width + BG_MARGIN * 2,
        height = viewport.height + BG_MARGIN * 2;
      backdrop = makeCanvas(Math.round(width * backingRatio), Math.round(height * backingRatio));
      const bgContext = requireValue(backdrop.getContext('2d'), 'Background canvas unsupported');
      // Keep the same logical camera coordinates while rasterizing more sharply.
      bgContext.setTransform(backingRatio, 0, 0, backingRatio, 0, 0);
      const bgViewport = { width, height };
      const bgPlatform = {
        get cameraZoom() {
          return platform.cameraZoom;
        },
        cameraAnchor() {
          const a = platform.cameraAnchor(viewport.width, viewport.height);
          return { x: a.x + BG_MARGIN, y: a.y + BG_MARGIN };
        },
      };
      backgroundRenderer = root.PrototypeRenderer.create({
        ...getRendererOptions(),
        canvas: bgViewport,
        ctx: bgContext,
        platform: bgPlatform,
        renderLayer: 'background',
        omitTerrainMotion: true,
      });
      basePosition = null;
    }
    function syncResolution() {
      const next = effectiveRatio();
      if (Math.abs(next - backingRatio) < 0.001) return;
      // Change resolution without falling back or changing the camera zoom.
      app.renderer.resize(viewport.width, viewport.height, next);
      backingRatio = next;
      const previous = backing;
      backing = null;
      if (game().s.mode !== 'arena') createBackgroundPainter();
      drawBackground();
      previous?.destroy?.(false);
      // Keep the previous density warm: revisionFor includes backingRatio,
      // so only matching raster sizes are reused. The shared LRU trims memory.
      // An actual viewport/context reconstruction still clears resources.
    }
    // Confirmed mobile WebGL must survive normal iOS viewport changes after
    // switching apps. Rebuild viewport-sized scene layers in the SAME GPU
    // context; Canvas remains available if any resize or render step fails.
    function syncViewport() {
      if (app.screen.width === viewport.width && app.screen.height === viewport.height) return;
      requireValue(viewport.width > 0 && viewport.height > 0, 'Invalid PixiJS viewport');
      // Validate cached approved textures before touching the existing scene.
      const originals = [...loaded].map((src) => {
        const texture = root.PIXI.Assets.get(src);
        requireValue(texture?.source, 'Approved artwork unavailable after resize: ' + src);
        return [src, texture];
      });
      // Rebuild viewport-sized objects but keep the previously uploaded
      // procedural artwork. The new bridge gets the same registered textures;
      // no dungeon visit or display resize should force a full rebake.
      scene.syncActors([]);
      releaseCrownLootTexture();
      scene.destroy();
      scene = null;
      const previous = backing;
      backing = null;
      previous?.destroy?.(false);
      const ratio = effectiveRatio();
      app.renderer.resize(viewport.width, viewport.height, ratio);
      backingRatio = ratio;
      scene = root.AzerothPixiSceneBridge.create({
        PIXI: root.PIXI,
        app,
        width: viewport.width,
        height: viewport.height,
      });
      for (const [src, texture] of originals) scene.registerTexture(src, texture);
      for (const body of baked.values()) scene.registerTexture(body.id, body.texture);
      for (const group of previousImages.values())
        for (const body of group) scene.registerTexture(body.id, body.texture);
      if (game().s.mode !== 'arena') createBackgroundPainter();
      bakedZoom = null;
      drawBackground();
    }
    function game() {
      return getGame();
    }
    // Actor IDs are local to a Campaign. A new game can have an enemy-1
    // with different artwork. Keep only candidate textures, never ID bindings.
    function discardPrevious() {
      for (const group of previousImages.values()) {
        for (const body of group) {
          scene?.unregisterTexture(body.id);
          body.texture.destroy?.(true);
          imageBytes -= body.bytes;
          proceduralEvictions++;
        }
      }
      previousImages.clear();
    }
    function changeCampaign(current) {
      cancelWork();
      scene.syncActors([]);
      adapter.reset?.();
      silhouetteFrames = null;
      canvasRenderer.setSilhouetteFrames?.(null);
      for (const body of baked.values()) {
        if (body.imageKey) {
          body.aliases.clear();
          if (!previousImages.has(body.imageKey)) previousImages.set(body.imageKey, new Set());
          previousImages.get(body.imageKey).add(body);
        } else {
          scene.unregisterTexture(body.id);
          body.texture.destroy?.(true);
          imageBytes -= body.bytes;
          proceduralEvictions++;
        }
      }
      baked.clear();
      imageAliases.clear();
      imageGroups.clear();
      sharedMonsterRevisions = 0;
      terrainAtlas = null;
      baseGame = basePosition = baseZone = bakeZone = null;
      boundGame = current;
      campaignSerial++;
      skipNextPrediction = false;
      // The backing texture still points at the old painter's canvas.
      backing?.destroy?.(false);
      backing = null;
      createBackgroundPainter();
    }
    function clearBakes(keepLoaded = false) {
      discardPrevious();
      // Remove actor references before destroying their GPU source textures.
      if (scene && baked.size) {
        scene.syncActors([]);
        for (const body of baked.values()) scene.unregisterTexture(body.id);
      }
      proceduralEvictions += baked.size;
      for (const body of baked.values()) body.texture.destroy?.(true);
      baked.clear();
      imageAliases.clear();
      sharedMonsterRevisions = 0;
      imageGroups.clear();
      skipNextPrediction = false;
      imageBytes = 0;
      bakeZone = null;
      if (!keepLoaded) loaded.clear();
    }
    const liveSamples = [];
    function revisionFor(entity, visual, key, current, zoom) {
      const shared = sharedDecorationKey(visual);
      if (shared !== null)
        return backingRatio + ':' + zoom + ':shared-decor:' + shared + ':' + current.zoneId;
      // Barracks artwork changes at whole construction stages, not every tick.
      let barracksStage = '';
      if (visual.renderKind === 'building' && visual.kind === 'barracks') {
        barracksStage = root.PrototypeVisuals.barracksVisualState(visual);
        if (barracksStage === 'construction')
          barracksStage += ':' + Math.max(0, Math.floor(visual.progress));
      }
      return (
        backingRatio +
        ':' +
        zoom +
        ':' +
        key +
        ':' +
        current.zoneId +
        (visual.renderKind === 'hero' ? ':' + visual.class : '') +
        ':' +
        !!current.s.rescued[entity.family] +
        ':' +
        (entity.form || '') +
        ':' +
        (entity.presentation || '') +
        ':' +
        !!visual.crowned +
        ':' +
        !!visual.rangedAim +
        ':' +
        !!visual.frenzy +
        (visual.bookRestoring ? ':restoring' : '') +
        (barracksStage ? ':' + barracksStage : '')
      );
    }
    // Keep independent revisions and transforms. Only complete single-image
    // artwork of the same render kind can share a texture across actors.
    function imagePixels(image) {
      const { data } = image.getContext('2d').getImageData(0, 0, image.width, image.height);
      return new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
    }
    function matchImage(kind, body, revision, protectedRevisions) {
      const { image, dx, dy, logicalWidth, logicalHeight, fingerprint } = body;
      const key = [
        kind, image.width, image.height, dx, dy, logicalWidth, logicalHeight, fingerprint,
      ].join(':');
      body.imageKey = key;
      body.imageKind = kind;
      let pixels;
      // The hash only narrows the search. Verify every RGBA pixel, even on collisions.
      for (const owner of imageGroups.get(key) || []) {
        const cached = baked.get(owner);
        pixels ??= imagePixels(image);
        const other = imagePixels(cached.image);
        if (!pixels.every((pixel, i) => pixel === other[i])) continue;
        imageAliases.set(revision, owner);
        cached.aliases.add(revision);
        if (kind === 'enemy') sharedMonsterRevisions++;
        protectedRevisions?.add(owner);
        return cached;
      }
      // Adopt an already uploaded source only after the new painter has
      // independently proved equality. Unclaimed sources expire at reveal.
      const previous = previousImages.get(key);
      if (previous) {
        pixels ??= imagePixels(image);
        for (const cached of previous) {
          const other = imagePixels(cached.image);
          if (!pixels.every((pixel, i) => pixel === other[i])) continue;
          previous.delete(cached);
          if (!previous.size) previousImages.delete(key);
          if (!imageGroups.has(key)) imageGroups.set(key, new Set());
          imageGroups.get(key).add(revision);
          cached.lastUsedFrame = actorFrameNumber;
          baked.set(revision, cached);
          reuses++;
          return cached;
        }
      }
      return null;
    }
    function evictUnused(protectedRevisions, bytesNeeded) {
      if (bytesNeeded <= 0) return 0;
      // Caller must have already synchronized the actor scene (or cleared
      // its sprites): retired textures cannot be referenced by live actors.
      const eligible = [...baked.entries()]
        .filter(([revision]) => !protectedRevisions.has(revision))
        .sort((a, b) => a[1].lastUsedFrame - b[1].lastUsedFrame);
      let freed = 0;
      for (const [revision, body] of eligible) {
        if (freed >= bytesNeeded) break;
        scene.unregisterTexture(body.id);
        body.texture.destroy?.(true);
        if (body.imageKey) {
          if (body.imageKind === 'enemy') sharedMonsterRevisions -= body.aliases.size;
          for (const alias of body.aliases) imageAliases.delete(alias);
          const owners = imageGroups.get(body.imageKey);
          owners.delete(revision);
          if (!owners.size) imageGroups.delete(body.imageKey);
        }
        baked.delete(revision);
        imageBytes -= body.bytes;
        freed += body.bytes;
        proceduralEvictions++;
        proceduralCacheEvictions++;
      }
      return freed;
    }

    // Pre-render exactly one major region and its visited interiors in 512px
    // tiles, with no mutation of the live hero or a hidden dungeon admission.
    function parentRegion(current) {
      return (
        root.Campaign?.data?.regions?.[current.regionIndex()]?.id ||
        (current.isDungeon() ? null : current.zoneId)
      );
    }
    function terrainSignature(current) {
      // Hot-path cache checks must not repeatedly rebuild the authored zone
      // or stringify full roads/paths on every frame of Chromebook travel.
      // The admitted layout owns stable revision/count metadata. Camera
      // quality/zoom changes still invalidate the appropriate raster scale.
      const zone = current.s.zones?.[current.zoneId];
      return [
        current.zoneId,
        platform.cameraZoom,
        backingRatio,
        !!options.getOptimizationMode(),
        current.zoneSize?.(),
        zone?.roads?.length || 0,
        zone?.footpaths?.length || 0,
        zone?.crownInheritedDecks?.length || 0,
        zone?.roadNetworkVersion || 0,
        zone?.destinationLayoutVersion || 0,
        zone?.dungeonSpaceVersion || 0,
        zone?.highlandsLandscapeVersion || 0,
        zone?.frontierSceneVersion || 0,
        zone?.crownSceneVersion || 0,
        current.zoneId === 'crown' ? root.PrototypeDarkCrownLandscape?.VERSION || 0 : 0,
      ].join('|');
    }
    function tileCache(current) {
      if (!terrainAtlas || terrainAtlas.region !== parentRegion(current)) return null;
      const found = terrainAtlas.zones.get(current.zoneId);
      return found?.signature === terrainSignature(current) ? found : null;
    }
    // Only covered scenes use this clock. Give the paused game most of a
    // 60 Hz frame, backing off when the previous paint took too long.
    function loadingSlice() {
      let start = measureNow(), budget = 12;
      return {
        due: () => typeof requestAnimationFrame === 'function' && measureNow() - start >= budget,
        async yieldFrame() {
          await new Promise((done) => requestAnimationFrame(done));
          const now = measureNow();
          budget = now - start > 28 ? Math.max(6, budget - 2) : Math.min(12, budget + 1);
          start = now;
        },
      };
    }
    async function prepareTerrainTiles(epoch, progress) {
      const current = game();
      if (current.s.mode === 'arena' || !current.zoneSize?.()) {
        progress?.('skipped', { reason: 'no-regional-terrain' });
        return true;
      }
      const region = parentRegion(current);
      if (!region) {
        progress?.('skipped', { reason: 'no-parent-region' });
        return true;
      }
      if (terrainAtlas?.region !== region) terrainAtlas = { region, zones: new Map() };
      if (tileCache(current)) {
        progress?.('skipped', { reason: 'cached' });
        return true;
      }
      if(current.zoneId==='march'){
        await root.Campaign.rules.marches.ready();
        if(game()!==current || current.zoneId!=='march')return false;
      }
      const signature = terrainSignature(current),
        zoneId = current.zoneId,
        zoom = platform.cameraZoom || 1,
        ratio = backingRatio,
        size = current.zoneSize(),
        gutter = 320 * zoom;
      const minX = -size * 0.76 * zoom - gutter,
        minY = -gutter,
        columns = Math.ceil((size * 1.52 * zoom + 2 * gutter) / REGION_TILE),
        // The cutaway ends at the near parapet. Do not cache an empty
        // bottom row that can echo the preceding tile on WebGL.
        rows = Math.ceil((size * 0.54 * zoom + (["side-crown-foundry", "mine"].includes(zoneId) ? 1 : 2) * gutter) / REGION_TILE);
      progress?.('started', { completed: 0, total: columns * rows });
      const tiles = new Map(),
        viewportTile = { width: REGION_TILE, height: REGION_TILE };
      let tileX = minX,
        tileY = minY;
      const tilePlatform = {
        get cameraZoom() {
          return platform.cameraZoom;
        },
        cameraAnchor() {
          const hero = iso(current.hero);
          return { x: hero.x * zoom - tileX, y: hero.y * zoom - tileY };
        },
      };
      const canvas = makeCanvas(Math.round(REGION_TILE * ratio), Math.round(REGION_TILE * ratio));
      const ctx = requireValue(canvas.getContext('2d'), 'Terrain cache unavailable');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const painter = root.PrototypeRenderer.create({
        ...getRendererOptions(),
        canvas: viewportTile,
        ctx,
        platform: tilePlatform,
        renderLayer: 'background',
        staticTerrainTimeSeconds: measureNow() / 1000,
        omitTerrainMotion: true,
      });
      painter.setGroundReuse?.(false);
      painter.setOptimizationMode(!!options.getOptimizationMode());
      const slice = loadingSlice();
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < columns; x++) {
          if (
            epoch !== contextEpoch ||
            current !== game() ||
            current.zoneId !== zoneId ||
            root.document?.hidden ||
            platform.cameraZoom !== zoom ||
            backingRatio !== ratio
          )
            return false;
          tileX = minX + x * REGION_TILE;
          tileY = minY + y * REGION_TILE;
          painter.draw();
          const tile = makeCanvas(canvas.width, canvas.height);
          requireValue(tile.getContext('2d'), 'Terrain tile unavailable').drawImage(canvas, 0, 0);
          const finished = y * columns + x + 1;
          tiles.set(finished - 1, tile);
          if (finished === 1 || finished === rows * columns || finished % 4 === 0)
            progress?.('started', { completed: finished });
          if (finished === 1 || finished === rows * columns || finished % 4 === 0)
            options.onPreparationProgress?.({
              zone: zoneId,
              stage: 'terrain',
              prepared: finished,
              total: rows * columns,
            });
          if (slice.due()) await slice.yieldFrame();
        }
      if (epoch !== contextEpoch || current.zoneId !== zoneId || current !== game()) return false;
      terrainAtlas.zones.set(zoneId, {
        signature,
        minX,
        minY,
        columns,
        rows,
        tiles,
        tileWidth: REGION_TILE,
      });
      terrainTilesPrepared += tiles.size;
      return true;
    }
    function paintFromTiles(current, cache) {
      const ctx = backdrop?.getContext('2d');
      if (!ctx?.drawImage || !ctx?.clearRect) return false;
      const zoom = platform.cameraZoom || 1,
        ratio = backingRatio,
        anchor = platform.cameraAnchor(viewport.width, viewport.height),
        hero = iso(current.hero),
        left = hero.x * zoom - anchor.x - BG_MARGIN,
        top = hero.y * zoom - anchor.y - BG_MARGIN,
        c1 = Math.max(0, Math.floor((left - cache.minX) / REGION_TILE)),
        c2 = Math.min(
          cache.columns - 1,
          Math.floor((left + viewport.width + BG_MARGIN * 2 - cache.minX) / REGION_TILE),
        ),
        r1 = Math.max(0, Math.floor((top - cache.minY) / REGION_TILE)),
        r2 = Math.min(
          cache.rows - 1,
          Math.floor((top + viewport.height + BG_MARGIN * 2 - cache.minY) / REGION_TILE),
        );
      if (c1 > c2 || r1 > r2) return false;
      ctx.save?.();
      try {
        ctx.setTransform?.(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, backdrop.width, backdrop.height);
        // Outside the authored square there is still the original dark
        // background, never a transparent hole around the tile atlas.
        ctx.fillStyle = '#0c1913';
        ctx.fillRect?.(0, 0, backdrop.width, backdrop.height);
        for (let y = r1; y <= r2; y++)
          for (let x = c1; x <= c2; x++) {
            const tile = cache.tiles.get(y * cache.columns + x);
            if (!tile) return false;
            ctx.drawImage(
              tile,
              Math.round((cache.minX + x * REGION_TILE - left) * ratio),
              Math.round((cache.minY + y * REGION_TILE - top) * ratio),
            );
          }
      } finally {
        ctx.restore?.();
      }
      terrainTileReuses++;
      return true;
    }
    function drawBackground() {
      dropBackgroundLookahead();
      const started = measureNow();
      const current = game(),
        zoom = platform.cameraZoom || 1;
      if (current.s.mode === 'arena') {
        if (!scene) throw Error('Missing arena scene');
        baseGame = current;
        basePosition = { x: current.hero.x, y: current.hero.y };
        baseZone = current.zoneId;
        baseZoom = zoom;
        baseOptimization = true;
        scene.setSolidBackground(0x000000, viewport.width, viewport.height);
        recordBackgroundPaint(started);
        return;
      }
      if (!backgroundRenderer || !backdrop || !scene)
        throw Error('Missing original terrain painter');
      baseGame = current;
      basePosition = { x: current.hero.x, y: current.hero.y };
      baseZone = current.zoneId;
      baseZoom = zoom;
      baseOptimization = !!options.getOptimizationMode();
      backgroundRenderer.setOptimizationMode(baseOptimization);
      const cache = tileCache(current);
      if (!cache || !paintFromTiles(current, cache)) {
        backgroundRepaints++;
        backgroundRenderer.draw();
      }
      if (backing) {
        backing.source.update?.();
        scene.setBackground(
          backing,
          -BG_MARGIN,
          -BG_MARGIN,
          viewport.width + BG_MARGIN * 2,
          viewport.height + BG_MARGIN * 2,
        );
      } else {
        backing = root.PIXI.Texture.from(backdrop);
        backing.source.scaleMode = 'nearest';
        scene.setBackground(
          backing,
          -BG_MARGIN,
          -BG_MARGIN,
          viewport.width + BG_MARGIN * 2,
          viewport.height + BG_MARGIN * 2,
        );
      }
      recordBackgroundPaint(started);
    }
    // This optional presentation-only painter looks ahead in the SAME zone
    // without moving the campaign hero, advancing the world or touching RNG.
    // An idle callback runs one complete original terrain painter invocation;
    // it is intentionally not claimed to be incremental or frame-free.
    function buildLookaheadPainter() {
      if (aheadRenderer) return true;
      if (!backdrop || !root.requestIdleCallback || !root.cancelIdleCallback) return false;
      const windowBytes = backdrop.width * backdrop.height * 4;
      if (windowBytes * 2 > BG_TWO_WINDOW_BUDGET) return false;
      const width = viewport.width + BG_MARGIN * 2,
        height = viewport.height + BG_MARGIN * 2;
      aheadCanvas = makeCanvas(backdrop.width, backdrop.height);
      const ctx = aheadCanvas.getContext('2d');
      if (!ctx) {
        dropBackgroundLookahead(true);
        return false;
      }
      ctx.setTransform(backingRatio, 0, 0, backingRatio, 0, 0);
      const platformAhead = {
        get cameraZoom() {
          return platform.cameraZoom;
        },
        cameraAnchor() {
          const anchor = platform.cameraAnchor(viewport.width, viewport.height),
            heroIso = iso(game().hero),
            targetIso = iso(aheadTarget || game().hero),
            zoom = platform.cameraZoom || 1;
          return {
            x: anchor.x + BG_MARGIN + (heroIso.x - targetIso.x) * zoom,
            y: anchor.y + BG_MARGIN + (heroIso.y - targetIso.y) * zoom,
          };
        },
      };
      aheadRenderer = root.PrototypeRenderer.create({
        ...getRendererOptions(),
        canvas: { width, height },
        ctx,
        platform: platformAhead,
        renderLayer: 'background',
        omitTerrainMotion: true,
      });
      // Keep the native ground cache only; the second CPU canvas fits in a
      // combined 64 MiB two-window cap without another ground cache.
      aheadRenderer.setGroundReuse?.(false);
      return true;
    }
    // Read-only current-zone threat check: never generate a destination.
    // Optional work can wait; mandatory drawing and hard resource limits cannot.
    function nearActiveFight(current) {
      return (
        !!current.s.projectiles?.length ||
        (current.zone()?.enemies || []).some(
          (enemy) =>
            enemy.hp > 0 && Math.hypot(enemy.x - current.hero.x, enemy.y - current.hero.y) <= 420,
        )
      );
    }
    function canPrepareLookahead(current) {
      if (
        !active ||
        !scene ||
        !backing ||
        !backdrop ||
        root.document?.hidden ||
        current.s.mode === 'arena' ||
        current.isDungeon() ||
        current.supplyRoom?.() ||
        current.sideDungeon?.(current.zoneId)
      )
        return false;
      return !nearActiveFight(current);
    }
    function queueBackgroundLookahead(current, dx, dy) {
      // Only count blockers after the camera actually asks for lookahead.
      if (
        aheadReady ||
        aheadIdle != null ||
        !backdrop ||
        Math.max(Math.abs(dx), Math.abs(dy)) < BG_PREFETCH_TRIGGER
      )
        return;
      if (backdrop.width * backdrop.height * 8 > BG_TWO_WINDOW_BUDGET) {
        backgroundLookaheadSkips.memoryBudget++;
        return;
      }
      if (!root.requestIdleCallback || !root.cancelIdleCallback) {
        backgroundLookaheadSkips.idleUnavailable++;
        return;
      }
      if (root.document?.hidden) {
        backgroundLookaheadSkips.hidden++;
        return;
      }
      if (nearActiveFight(current)) {
        backgroundLookaheadSkips.combat++;
        return;
      }
      if (!canPrepareLookahead(current)) {
        backgroundLookaheadSkips.excluded++;
        return;
      }
      const epoch = aheadEpoch,
        zone = current.zoneId,
        zoom = platform.cameraZoom || 1,
        optimization = !!options.getOptimizationMode(),
        ratio = backingRatio;
      aheadIdle = root.requestIdleCallback(() => {
        aheadIdle = null;
        if (
          epoch !== aheadEpoch ||
          game() !== current ||
          current.zoneId !== zone ||
          (platform.cameraZoom || 1) !== zoom ||
          !!options.getOptimizationMode() !== optimization ||
          backingRatio !== ratio
        ) {
          backgroundLookaheadSkips.invalidated++;
          return;
        }
        if (!canPrepareLookahead(current)) {
          backgroundLookaheadSkips[nearActiveFight(current) ? 'combat' : 'excluded']++;
          return;
        }
        const started = measureNow();
        try {
          if (!buildLookaheadPainter()) return;
          aheadTarget = { x: current.hero.x, y: current.hero.y };
          aheadRenderer.setOptimizationMode(optimization);
          aheadRenderer.draw();
          if (epoch !== aheadEpoch) return;
          aheadReady = { point: aheadTarget, zone, zoom, optimization, ratio, game: current };
          backgroundLookaheadPaints++;
          backgroundLookaheadPaintMs += Math.max(0, measureNow() - started);
        } catch (_) {
          // Lookahead must never break active gameplay or Canvas recovery.
          backgroundLookaheadFailures++;
          dropBackgroundLookahead(true);
        }
      });
    }
    function promoteBackgroundLookahead(current, zoom) {
      const candidate = aheadReady,
        displacement =
          candidate &&
          iso({
            x: current.hero.x - candidate.point.x,
            y: current.hero.y - candidate.point.y,
          });
      if (
        !candidate ||
        candidate.game !== current ||
        candidate.zone !== current.zoneId ||
        candidate.zoom !== zoom ||
        candidate.ratio !== backingRatio ||
        candidate.optimization !== !!options.getOptimizationMode() ||
        Math.max(Math.abs(displacement.x * zoom), Math.abs(displacement.y * zoom)) > BG_SHIFT
      )
        return false;
      const ctx = backdrop?.getContext('2d');
      if (
        !ctx?.save ||
        !ctx.restore ||
        !ctx.setTransform ||
        !ctx.drawImage ||
        !ctx.clearRect ||
        !aheadCanvas
      )
        return false;
      const started = measureNow();
      ctx.save();
      try {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, backdrop.width, backdrop.height);
        ctx.drawImage(aheadCanvas, 0, 0);
      } finally {
        ctx.restore();
      }
      // Retain the SAME source and GPU allocation; only its pixel content changes.
      backing.source.update?.();
      basePosition = { ...candidate.point };
      baseZone = candidate.zone;
      baseZoom = candidate.zoom;
      baseOptimization = candidate.optimization;
      aheadReady = null;
      backgroundLookaheadPromotions++;
      const promotionMs = Math.max(0, measureNow() - started);
      backgroundLookaheadPromoteMs += promotionMs;
      maxBackgroundLookaheadPromoteMs = Math.max(maxBackgroundLookaheadPromoteMs, promotionMs);
      return true;
    }
    function syncBackground() {
      const current = game(),
        zoom = platform.cameraZoom || 1;
      if (baseGame && baseGame !== current)
        throw Error('Campaign changed; reset to Canvas before switching again');
      if (current.s.mode === 'arena') return; // No scrolling or rebaking black.
      // A presentation-quality transition must invalidate the retained
      // background even when the hero has not moved or changed zoom.
      if (
        !basePosition ||
        baseZone !== current.zoneId ||
        baseZoom !== zoom ||
        baseOptimization !== !!options.getOptimizationMode()
      )
        drawBackground();
      const d = iso({ x: current.hero.x - basePosition.x, y: current.hero.y - basePosition.y });
      let dx = -d.x * zoom,
        dy = -d.y * zoom;
      if (Math.abs(dx) > BG_SHIFT || Math.abs(dy) > BG_SHIFT) {
        if (!promoteBackgroundLookahead(current, zoom)) {
          if (!tileCache(current)) backgroundLookaheadMisses++;
          drawBackground();
        }
        const movement = iso({
          x: current.hero.x - basePosition.x,
          y: current.hero.y - basePosition.y,
        });
        dx = -movement.x * zoom;
        dy = -movement.y * zoom;
      }
      scene.moveBackground(-BG_MARGIN + dx, -BG_MARGIN + dy);
      if (!tileCache(current)) queueBackgroundLookahead(current, dx, dy);
    }
    function paintedVisual(visual) {
      return visual.kind === 'archive-record'
        ? {
            ...visual,
            renderKind: 'prop',
            structure: 'scroll-stack',
            decorative: true,
            sceneRole: 'dry-stacks',
          }
        : visual.kind === 'keeper'
          ? { ...visual, renderKind: 'enemy', type: 'boss', family: 'archive', form: 'normal' }
          : visual;
    }
    // First-time procedural art is drawn on a temporary 2D bitmap before
    // being usable as a Pixi texture. A bounded prewarm cannot evict current
    // onscreen sprites; only the live actor pass may trim scene resources.
    function ensureProcedural(
      painted,
      revision,
      current,
      zoom,
      source,
      protectedRevisions = null,
      detach = null,
      trace = null,
    ) {
      const owner = imageAliases.get(revision) || revision;
      if (baked.has(owner)) {
        proceduralCacheHits++;
        if (revision.includes(':shared-decor:')) sharedProceduralHits++;
        return baked.get(owner);
      }
      const started = measureNow();
      const body = bake(painted, current, backingRatio * zoom, trace, trace ? measureNow : null);
      if (trace) {
        trace.proceduralRasterMs =
          (trace.proceduralRasterMs || 0) + Math.max(0, measureNow() - started);
      }
      if (!body) return null;
      const kind = painted.renderKind;
      const match =
        (kind === 'enemy' || kind === 'prop' || kind === 'npc' ||
          kind === 'node' || kind === 'building') &&
        !body.ambientParts.length &&
        painted._ambientPart == null &&
        matchImage(kind, body, revision, protectedRevisions);
      if (!match) {
        const bytes = body.image.width * body.image.height * 4;
        if (imageBytes + bytes > proceduralBudget && detach) {
          detach();
          evictUnused(protectedRevisions, imageBytes + bytes - trimTo);
        }
        if (imageBytes + bytes > proceduralBudget) {
          if (!detach) return null;
          throw Error('Visible procedural artwork exceeds Pixi image budget');
        }
        const id = 'pixi-procedural:' + campaignSerial + ':' + revision;
        const textureStarted = trace ? measureNow() : 0;
        const texture = root.PIXI.Texture.from(body.image);
        texture.source.scaleMode = 'nearest';
        scene.registerTexture(id, texture);
        if (trace)
          trace.proceduralRegisterMs =
            (trace.proceduralRegisterMs || 0) + Math.max(0, measureNow() - textureStarted);
        imageBytes += bytes;
        if (body.imageKey) {
          if (!imageGroups.has(body.imageKey)) imageGroups.set(body.imageKey, new Set());
          imageGroups.get(body.imageKey).add(revision);
          body.aliases = new Set();
        }
        baked.set(revision, { ...body, id, bytes, texture, lastUsedFrame: actorFrameNumber });
      }
      // Count actual CPU paints even when an identical texture already exists.
      proceduralBakes++;
      if (source === 'preparation') preparationBakes++;
      else if (source === 'predictive') predictiveBakes++;
      else if (source === 'covered') coveredDrawBakes++;
      else {
        liveBakes++;
        if (painted.renderKind === 'npc') liveNpcBakes++;
        else if (painted.renderKind === 'enemy') {
          liveEnemyBakes++;
          if (painted.summon) liveSummonBakes++;
        } else if (painted.renderKind === 'prop') liveSceneryBakes++;
      }
      const elapsed = Math.max(0, measureNow() - started);
      if (source === 'live') {
        if (liveSamples.length >= 16) liveSamples.shift();
        liveSamples.push({ zone: current.zoneId, kind: painted.renderKind,
          art: painted.presentation || painted.species || painted.structure || painted.kind || painted.renderKind,
          summon: !!painted.summon, zoom, ratio: backingRatio, ms: elapsed });
      }
      syncProceduralBakeMs += elapsed;
      maxProceduralBakeMs = Math.max(maxProceduralBakeMs, elapsed);
      for (const part of body.ambientParts || []) {
        const partRevision = revision + ':ambient:' + part.index;
        protectedRevisions?.add(partRevision);
        ensureProcedural(
          { ...painted, _ambientPart: part.index },
          partRevision,
          current,
          zoom,
          source,
          protectedRevisions,
          detach,
          trace,
        );
      }
      return match || baked.get(revision);
    }
    // Match the optional-work gate proposed in #876, including after
    // cooperative yields. Required region preparation runs even in combat.
    function predictiveFightActive(current) {
      return (
        !!current.s.squadEngagement || nearActiveFight(current) || current.manaCombatActive?.()
      );
    }
    function* warmCandidates(fringe, current, arrival) {
      yield* fringe;
      if (!arrival) return;
      // Current appearances take priority. Only admitted ranged enemies and
      // Ringleaders have these transient body changes. Never roll a new form.
      for (const item of fringe) {
        if (item.kind !== 'enemy') continue;
        const e = item.entity;
        const ranged = current.enemyRanged?.(e) || !!e.rangedAim;
        const canEnrage = e.form === 'ringleader' && !e.frenzy;
        if (!ranged && !canEnrage) continue;
        for (const frenzy of canEnrage ? [false, true] : [!!e.frenzy]) {
          for (const aim of ranged ? [false, true] : [false]) {
            if (aim === !!e.rangedAim && frenzy === !!e.frenzy) continue;
            const entity = { ...e, rangedAim: aim ? {} : null, frenzy };
            yield { ...item, entity, visual: canvasRenderer.presentEntity(entity, 'enemy') };
          }
        }
      }
    }
    async function warmNeighborhood(epoch, arrival = false, heading = null, progress, pipeline) {
      const started = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const current = game(),
        zoom = platform.cameraZoom || 1;
      const originZone = current.zoneId,
        origin = project(current.hero);
      const ahead = heading ? iso(heading) : null;
      const headingLength = ahead ? Math.hypot(ahead.x, ahead.y) || 1 : 1;
      const width = viewport.width,
        height = viewport.height;
      // Prepare the WHOLE admitted zone before revealing gameplay: every
      // outdoor actor/scenery record in the active region, or every actor and
      // prop in the bounded dungeon. Keep these bakes across interior visits.
      const fringe = candidates(
        current,
        project,
        width,
        height,
        canvasRenderer.presentEntity,
        arrival ? Infinity : heading ? 4000 : 900,
        arrival || !!heading,
        platform.cameraZoom || 1,
      )
        .filter(
          ({ entity, point }) =>
            !entity.interactionOnly &&
            !(entity.kind === 'landmark' && String(entity.id || '').startsWith('bridge-')) &&
            (arrival ||
              point.x < -270 ||
              point.x > width + 270 ||
              point.y < -270 ||
              point.y > height + 270) &&
            (!ahead ||
              ((point.x - origin.x) * ahead.x) / headingLength +
                ((point.y - origin.y) * ahead.y) / headingLength >=
                -250),
        )
        .sort((a, b) => {
          if (arrival) {
            const priority = (item) =>
              item.kind === 'enemy' &&
              (item.entity.type === 'boss' ||
                item.entity.fieldCaptain ||
                item.entity.roomCaptain ||
                item.entity.captain)
                ? 0
                : item.kind === 'enemy' && item.entity.hp > 0
                  ? 1
                  : item.kind === 'hero' || item.kind === 'ally'
                    ? 2
                    : 3;
            const dist = (item) =>
              Math.hypot(item.entity.x - current.hero.x, item.entity.y - current.hero.y);
            return priority(a) - priority(b) || dist(a) - dist(b);
          }
          const distance = (p) =>
            Math.hypot(Math.max(0, -p.x, p.x - width), Math.max(0, -p.y, p.y - height));
          if (ahead) {
            const threat = (item) =>
              item.kind === 'enemy' && (item.entity.type === 'boss' || item.entity.fieldCaptain)
                ? 0
                : item.kind === 'enemy'
                  ? 1
                  : 2;
            return threat(a) - threat(b) || distance(a.point) - distance(b.point);
          }
          return distance(a.point) - distance(b.point);
        });
      if (!arrival) predictiveCandidates += fringe.length;
      const slice = arrival && loadingSlice();
      let prepared = 0, examined = 0, limited = false,
        steps = 0;
      for (const { entity, visual, point, key } of warmCandidates(fringe, current, arrival)) {
        if (
          epoch !== contextEpoch ||
          !scene ||
          !app ||
          game() !== current ||
          current.zoneId !== originZone ||
          platform.cameraZoom !== zoom ||
          root.document?.hidden
        )
          return false;
        // Actual loss of the GPU context cancels above; there is no deadline.
        // The emergency byte guard still prevents a failed allocation loop.
        if (imageBytes >= trimAt) { limited = true; break; }
        examined++;
        const painted = paintedVisual(visual);
        const chosen = adapter.commandFor(
          painted,
          { x: point.x / zoom, y: point.y / zoom },
          { region: current.regionIndex(), rescued: !!current.s.rescued[entity.family] },
        );
        if (chosen.supported) continue; // Canonical sprites already preloaded.
        if (chosen.reason !== 'original-game-procedural-art') continue;
        const revision = revisionFor(entity, visual, key, current, zoom);
        if (baked.has(revision) || imageAliases.has(revision)) continue;
        // The warm-up never evicts current-frame art to make room.
        const cached = ensureProcedural(
          painted,
          revision,
          current,
          zoom,
          arrival ? 'preparation' : 'predictive',
        );
        if (!cached) continue;
        prepared++;
        if (prepared % 8 === 0) progress?.('started', { examined, completed: prepared });
        if (arrival ? slice.due() : ++steps % 2 === 0 && typeof requestAnimationFrame === 'function') {
          if (arrival) {
            pipeline.submit();
            await slice.yieldFrame();
          } else await new Promise((resolve) => requestAnimationFrame(resolve));
          if (epoch !== contextEpoch || game() !== current || current.zoneId !== originZone)
            return false;
          if (!arrival && predictiveFightActive(current)) {
            predictiveCombatStops++;
            return false;
          }
        }
      }
      progress?.(limited ? 'partial' : 'started', {
        examined, completed: prepared, ...(limited ? { reason: 'byte-guard' } : {}),
      });
      neighborhoodPrepared += prepared;
      neighborhoodWarmupMs +=
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) - started;
      return epoch === contextEpoch && current.zoneId === originZone;
    }
    // Outdoor predictive graphics work is strictly opportunistic and uses
    // browser idle time. It never changes enemies, campaign state, RNG or the
    // game clock. Move the lookahead toward the player's actual direction and
    // upload fresh procedural textures before they appear in the viewport.
    function queuePredictiveWarm(current) {
      if (
        !active ||
        !app ||
        !scene ||
        !root.requestIdleCallback ||
        root.document?.hidden ||
        current.s.mode === 'arena' ||
        current.isDungeon()
      )
        return;
      const pose = {
        x: current.hero.x,
        y: current.hero.y,
        zone: current.zoneId,
        zoom: platform.cameraZoom || 1,
      };
      if (
        !predictionAnchor ||
        predictionAnchor.zone !== pose.zone ||
        predictionAnchor.zoom !== pose.zoom
      ) {
        predictionAnchor = pose;
        skipNextPrediction = false;
        return;
      }
      const heading = { x: pose.x - predictionAnchor.x, y: pose.y - predictionAnchor.y };
      if (Math.hypot(heading.x, heading.y) < 180 || predictiveIdle !== null || predictiveRunning)
        return;
      predictionAnchor = pose;
      // An empty pass earns just one skipped opportunity. Never infer that a
      // region stays unchanged from object counts or a list of known assets.
      if (skipNextPrediction) {
        skipNextPrediction = false;
        predictiveBackoffSkips++;
        return;
      }
      if (predictiveFightActive(current)) {
        predictiveCombatSkips++;
        return;
      }
      const epoch = contextEpoch;
      predictiveIdle = root.requestIdleCallback(async () => {
        predictiveIdle = null;
        if (
          epoch !== contextEpoch ||
          !active ||
          game() !== current ||
          current.zoneId !== pose.zone ||
          options.isLoading?.() ||
          predictiveFightActive(current)
        )
          return;
        predictiveRunning = true;
        try {
          predictiveScans++;
          const before = new Set(baked.keys());
          const priorBakes = predictiveBakes;
          if (
            !(await warmNeighborhood(epoch, false, heading)) ||
            epoch !== contextEpoch ||
            current.zoneId !== pose.zone ||
            predictiveFightActive(current)
          )
            return;
          if (predictiveBakes === priorBakes) {
            predictiveEmptyScans++;
            skipNextPrediction = true;
            return;
          }
          const fresh = [...baked]
            .filter(([key]) => !before.has(key))
            .map(([, body]) => body.texture);
          await prepareGpuTextures(epoch, fresh, 'procedural');
        } catch (_) {
          // Optional idle work must never interrupt play; mandatory visible
          // graphics still use the normal renderer/fallback path.
        } finally {
          predictiveRunning = false;
        }
      });
    }
    // Keep each attempt local. A late completion cannot finish a subsequent load.
    function preparationLog(entry) {
      let update;
      return {
        start(phase, info = {}) {
          update?.('ready');
          update = options.onLoadingStage?.('pixi-' + phase, { entry, zone: game()?.zoneId, ...info });
          return update;
        },
        end(state, detail) {
          update?.(state, detail);
          update = null;
        },
      };
    }
    // Pixi 8.22 uses a shared PrepareBase setting. Hold the higher limit only
    // while the screen is covered. Disposal must restore it even if RAF stops.
    async function prepareRegion(epoch, log, activation) {
      const current = game(), zone = current.zoneId, zoom = platform.cameraZoom,
        valid = () => epoch === contextEpoch && current === game() && current.zoneId === zone &&
          platform.cameraZoom === zoom && !root.document?.hidden && (activation || active);
      if (!(await prepareTerrainTiles(epoch, log.start('region-terrain-preparation'))) || !valid())
        return false;
      const base = root.PIXI.PrepareBase;
      const previous = base?.uploadsPerFrame;
      const restore = () => {
        if (gpuCancellations.delete(restore) && base) base.uploadsPerFrame = previous;
      };
      // Activation includes the first painted scene. Travel retains the parent
      // cache, so only queue newly created textures (including ambient parts).
      const seen = new Set();
      if (!activation && !retryUploads) {
        for (const body of baked.values()) seen.add(body.texture);
        for (const group of previousImages.values())
          for (const body of group) seen.add(body.texture);
      }
      let scanned = -1;
      let pending = null, failure = null, total = 0;
      const pipeline = {
        submit() {
          if (pending || failure || !valid() || scanned === baked.size) return;
          scanned = baked.size;
          const batch = [];
          for (const body of baked.values()) {
            if (seen.has(body.texture)) continue;
            seen.add(body.texture);
            batch.push(body.texture);
          }
          if (!batch.length) return;
          total += batch.length;
          // One in-flight upload at a time. While the ticker drains it the
          // next CPU slice can paint more artwork. Join both before reveal.
          pending = prepareGpuTextures(epoch, batch, 'procedural')
            .then((ok) => { if (!ok) failure = Error('Region upload cancelled'); })
            .catch((error) => { failure = error; })
            .finally(() => { pending = null; });
        },
      };
      try {
        if (base && Number.isFinite(previous)) {
          gpuCancellations.add(restore);
          base.uploadsPerFrame = Math.max(previous, 8);
        }
        pipeline.submit();
        if (!(await warmNeighborhood(epoch, true, null, log.start('region-art-preparation'), pipeline)) ||
            !valid()) return false;
        // This stage is the remaining wait only, not the overlapping upload time.
        log.start('gpu-procedural-upload');
        if (pending) await pending;
        pipeline.submit();
        if (pending) await pending;
        if (!valid()) return false;
        if (failure) throw failure;
        skipNextPrediction = false;
        predictionAnchor = null;
        log.end('ready', { total, completed: total });
        return true;
      } finally {
        restore();
      }
    }
    async function prepareDestination(epoch, log, activation) {
      const current = game(), zone = current.zoneId;
      while (epoch === contextEpoch && current === game() && current.zoneId === zone &&
             !root.document?.hidden) {
        syncViewport();
        syncResolution();
        const { width, height } = viewport;
        const zoom = platform.cameraZoom;
        const ready = await prepareRegion(epoch, log, activation);
        if (epoch !== contextEpoch || current !== game() || current.zoneId !== zone ||
            root.document?.hidden) return false;
        if (zoom === platform.cameraZoom && width === viewport.width &&
            height === viewport.height && Math.abs(effectiveRatio() - backingRatio) < 0.001)
          return ready;
        // A rotation changes the target, not the health of the GPU. Only
        // retry under cover and never replay the campaign/travel action.
        retryUploads = !ready;
      }
      return false;
    }
    async function warmArrival() {
      if (!active || !scene || !app || root.document?.hidden) return false;
      const log = preparationLog('arrival');
      let epoch = contextEpoch;
      try {
        if (boundGame !== game()) changeCampaign(game());
        epoch = contextEpoch;
        arrivalPending = true;
        const ready = await prepareDestination(epoch, log, false);
        if (epoch !== contextEpoch || boundGame !== game()) return false;
        retryUploads = !ready;
        return ready;
      } catch (error) {
        if (epoch !== contextEpoch) return false;
        log.end('failed');
        noteFailure('arrival-preparation-failed', 'nearby-enemies', error);
        return false;
      } finally {
        if (epoch === contextEpoch) {
          arrivalPending = false;
          discardPrevious();
        }
        log.end('stopped');
      }
    }
    function ensureCrownLootTexture(zoom) {
      const density = Math.max(1, backingRatio * zoom);
      if (crownLootTexture && crownLootDensity === density && scene.hasTexture(crownLootTextureId))
        return crownLootTextureId;
      releaseCrownLootTexture();
      const painter = requireValue(
        root.PrototypeRenderer?.drawCrownLoot,
        'Original Crown coin painter unavailable',
      );
      const stamp = makeCanvas(Math.round(40 * density), Math.round(40 * density));
      const ctx = requireValue(stamp.getContext('2d'), 'Crown coin canvas unavailable');
      ctx.setTransform(density, 0, 0, density, 0, 0);
      painter(ctx, { x: 20, y: 20 });
      const texture = root.PIXI.Texture.from(stamp);
      texture.source.scaleMode = 'nearest';
      scene.registerTexture(crownLootTextureId, texture);
      crownLootTexture = texture;
      crownLootDensity = density;
      return crownLootTextureId;
    }
    function appendCrownLoot(records, current, zoom) {
      let ordinal = 0;
      for (const loot of current.s.loot || []) {
        ordinal++;
        if (loot.zone !== current.zoneId || !Number.isFinite(loot.x) || !Number.isFinite(loot.y))
          continue;
        const point = project(loot);
        if (
          point.x < -40 * zoom ||
          point.x > viewport.width + 40 * zoom ||
          point.y < -40 * zoom ||
          point.y > viewport.height + 40 * zoom
        )
          continue;
        records.push({
          key: 'crown-loot:' + (loot.id == null ? ordinal : loot.id),
          textureId: ensureCrownLootTexture(zoom),
          x: point.x - 20 * zoom,
          y: point.y - 20 * zoom,
          width: 40 * zoom,
          height: 40 * zoom,
          opacity: 1,
          flipX: false,
          // Same layering as Canvas: above actors and below world lighting.
          depth: Number.MAX_SAFE_INTEGER,
        });
      }
    }
    function actorFrame(trace = null, source = 'live') {
      const candidateStarted = trace ? measureNow() : 0;
      const current = game(),
        zoom = platform.cameraZoom || 1;
      // Keep already prepared outdoor and dungeon artwork resident across
      // normal entrances/exits. Only an actual hard allocation limit can
      // retire cold images; changing zoom uses a distinct density key.
      // Revision identities include zoom too: changing camera scale never
      // aliases raster sizes, and revisits can reuse images until LRU trimming.
      bakedZoom = zoom;
      bakeZone = current.zoneId;
      actorFrameNumber++;
      const visible = candidates(
        current,
        project,
        viewport.width,
        viewport.height,
        canvasRenderer.presentEntity,
        270,
        false,
        zoom,
      ).filter(
        ({ entity }) =>
          !entity.interactionOnly &&
          !(entity.kind === 'landmark' && String(entity.id || '').startsWith('bridge-')),
      );
      if (trace)
        trace.actorCandidatesMs = Math.max(0, measureNow() - candidateStarted);
      // Protect ALL current-frame identities, including entries encountered
      // later in the loop, from accidental eviction during a capacity trim.
      const protectedRevisions = new Set();
      for (const { entity, visual, key } of visible) {
        const revision = revisionFor(entity, visual, key, current, zoom);
        protectedRevisions.add(imageAliases.get(revision) || revision);
        for (const part of baked.get(revision)?.ambientParts || [])
          protectedRevisions.add(revision + ':ambient:' + part.index);
      }
      scene.syncWorldIndicators?.(canvasRenderer.ashCloudPresentation?.() || []);
      const records = [];
      const nextSilhouettes = new WeakMap();
      let detachedForEviction = false;
      const detachForEviction = () => {
        if (!detachedForEviction) {
          scene.syncActors([]);
          detachedForEviction = true;
        }
      };
      for (const item of visible) {
        const { entity, visual, point, key } = item;
        // Share Canvas's presentation-only idle/busy movement for artwork.
        // Ground shadows, hit positions and saved world coordinates do not move.
        const bodyPoint = canvasRenderer.visualPositionFor?.(visual) || point;
        item.bodyPoint = bodyPoint;
        // The approved Canvas feet treatment is independent of sprite art.
        // Pixi draws it below each body at the same depth in world space.
        const ground =
          visual.presentation === 'scout-tracks' || visual.kind === 'critical-codex'
            ? null
            : {
                x: point.x,
                y: point.y,
                scale: zoom,
                ledgerMarked: !!canvasRenderer.ledgerMarked?.(visual),
                ...canvasRenderer.groundPresentation(visual),
              };
        // Canvas repaints these identities as their actual in-world objects.
        const painted = paintedVisual(visual);
        // Share the original Canvas attack/motion/idle facing decision.
        const facing = canvasRenderer.facingFor?.(painted) ?? 1;
        const chosen = adapter.commandFor(
          painted,
          { x: bodyPoint.x / zoom, y: bodyPoint.y / zoom },
          { region: current.regionIndex(), rescued: !!current.s.rescued[entity.family], facing },
        );
        if (chosen.supported) {
          if (!scene.hasTexture(chosen.texture.src))
            throw Error('New sprite needs Pixi preload: ' + chosen.texture.src);
          const c = chosen.command;
          const image = root.PIXI.Assets.get?.(chosen.texture.src)?.source?.resource;
          if (image)
            nextSilhouettes.set(entity, {
              image,
              sourceRect: c.sourceRect,
              dx: c.x - bodyPoint.x / zoom,
              dy: c.y - bodyPoint.y / zoom,
              width: c.width,
              height: c.height,
              flipX: c.flipX,
            });
          const frontierTree =
            current.regionIndex() === 3 &&
            painted.renderKind === 'prop' &&
            (painted.structure === 'dead-tree' ||
              (!painted.structure && /🌲|🌳/.test(painted.icon || '')));
          records.push({
            key,
            textureId: chosen.texture.src,
            sourceRect: c.sourceRect,
            x: c.x * zoom,
            y: c.y * zoom,
            width: c.width * zoom,
            height: c.height * zoom,
            opacity: c.opacity,
            flipX: c.flipX,
            ground,
            spriteAccessories: chosen.additionalArt?.spriteAccessories
              ? {
                  ...chosen.additionalArt.spriteAccessories,
                  x: bodyPoint.x,
                  y: bodyPoint.y,
                  zoom,
                  flipX: facing < 0,
                }
              : null,
            // Original Canvas overlays these on the registered raster only.
            // Procedural fallback textures already include their own leaves.
            frontierShoots: frontierTree
              ? {
                  id: String(painted.id || 'tree'),
                  x: bodyPoint.x,
                  y: bodyPoint.y,
                  zoom,
                  visualScale:
                    Number.isFinite(painted.visualScale) && painted.visualScale > 0
                      ? painted.visualScale
                      : 1,
                  flipX: facing < 0,
                }
              : null,
            depth: visual.x + visual.y,
          });
        } else if (chosen.reason === 'original-game-procedural-art') {
          const revision = revisionFor(entity, visual, key, current, zoom);
          const b = ensureProcedural(
            painted,
            revision,
            current,
            zoom,
            source,
            protectedRevisions,
            detachForEviction,
            trace,
          );
          if (!b) {
            if (entity.renderKind === 'landmark' || entity.kind === 'landmark') continue;
            throw Error('Unrendered procedural entity: ' + key);
          }
          b.lastUsedFrame = actorFrameNumber;
          nextSilhouettes.set(entity, {
            image: b.image,
            dx: facing < 0 ? -(b.dx + b.logicalWidth) : b.dx,
            dy: b.dy,
            width: b.logicalWidth,
            height: b.logicalHeight,
            flipX: facing < 0,
          });
          records.push({
            key,
            textureId: b.id,
            // Reflect procedural bodies about the foot anchor, not crop center.
            x: facing < 0 ? bodyPoint.x - (b.dx + b.logicalWidth) * zoom : bodyPoint.x + b.dx * zoom,
            y: bodyPoint.y + b.dy * zoom,
            width: b.logicalWidth * zoom,
            height: b.logicalHeight * zoom,
            opacity: 1,
            flipX: facing < 0,
            ground,
            depth: visual.x + visual.y,
          });
          // Select one retained wheel frame or move each original animal.
          const wheelIndex = painted.greenwoodFacility === 'mill' && !motionPreference?.matches
            ? root.PrototypeVisuals.wheelFrame(root.PrototypeSprites.timeMs() / 1000) : 0;
          for (const part of b.ambientParts || []) {
            if (part.wheel && part.index !== wheelIndex) continue;
            const partRevision = revision + ':ambient:' + part.index;
            protectedRevisions.add(partRevision);
            const body = ensureProcedural(
              { ...painted, _ambientPart: part.index },
              partRevision,
              current,
              zoom,
              source,
              protectedRevisions,
              detachForEviction,
              trace,
            );
            requireValue(body, 'Missing animated scenery part: ' + partRevision);
            body.lastUsedFrame = actorFrameNumber;
            const motion = part.wheel ? { x:0, y:0, facing:1 } : root.PrototypeVisuals.ambientAnimalPose(
              painted,
              part.index,
              painted.ambientTime || 0,
            );
            const scale =
              root.PrototypeVisuals.featureScale(painted) > 1 ? painted.visualScale || 1 : 1;
            const homeX = part.x * scale;
            records.push({
              key: key + (part.wheel ? ':wheel' : ':ambient:' + part.index),
              textureId: body.id,
              x:
                bodyPoint.x +
                (motion.x * scale +
                  (motion.facing < 0 ? 2 * homeX - body.dx - body.logicalWidth : body.dx)) *
                  zoom,
              y: bodyPoint.y + (body.dy + motion.y * scale) * zoom,
              width: body.logicalWidth * zoom,
              height: body.logicalHeight * zoom,
              opacity: 1,
              flipX: motion.facing < 0,
              depth: visual.x + visual.y,
            });
          }
        } else throw Error('Missing original game artwork: ' + key);
      }
      appendCrownLoot(records, current, zoom);
      const visibleByKey = new Map(visible.map((item) => [item.key, item]));
      for (const record of records) {
        const source = visibleByKey.get(record.key);
        if (!source) continue;
        const details = canvasRenderer.actorDetailsFor?.(source.visual);
        if (details)
          record.details = {
            ...details,
            x: source.bodyPoint.x,
            y: source.bodyPoint.y,
            zoom,
            paint: canvasRenderer.paintActorDetails,
          };
        if (source.visual.presentation === 'scout-tracks') record.depth = -Number.MAX_SAFE_INTEGER;
      }
      const syncActorsStarted = trace ? measureNow() : 0;
      scene.syncActors(records);
      if (trace)
        trace.actorSubmitMs = Math.max(0, measureNow() - syncActorsStarted);
      silhouetteFrames = nextSilhouettes;
      if (active) canvasRenderer.setSilhouetteFrames?.(silhouetteFrames);
      // Keep offscreen and previously visited artwork resident for reuse.
      // Only a real emergency hard-budget allocation needs LRU retirement;
      // that path protects all currently visible texture identities.
    }
    // #708: keep the native water/lava glints live while retaining immutable
    // regional terrain tiles. Work is viewport-culled, not a full repaint.
    function syncLiquidMotion() {
      const current = game();
      if (current.s.mode === 'arena' || current.isDungeon() || current.supplyRoom()) {
        scene.syncLiquidMotion([]);
        return;
      }
      const zoom = platform.cameraZoom || 1;
      const lines = root.PrototypeVisuals.terrainMotionLines(
        current.regionIndex(),
        (point) => {
          // Public screen coordinates already include camera zoom. Generate
          // in Canvas logical space and scale once in the bridge.
          const p = canvasRenderer.screen(point);
          return { x:p.x / zoom, y:p.y / zoom };
        },
        {width:viewport.width/zoom,height:viewport.height/zoom},
        measureNow() / 1000,
        current.zone().props,
      );
      scene.syncLiquidMotion(lines, zoom);
    }
    function syncAtmosphere() {
      const current = game(),
        region = current.regionIndex(),
        z = current.zone();
      const zoom = platform.cameraZoom || 1;
      if (current.s.mode === 'arena') {
        scene.syncLamps([]);
        scene.syncLightFixtures?.([], zoom, 0);
        scene.syncMotes([], zoom);
        scene.clearAtmosphere();
        return;
      }
      const phase = current.daylightPhase?.() || {};
      const darkness =
        current.isDungeon() || current.supplyRoom()
          ? current.night()
            ? 1
            : 0
          : (phase.darkness ?? (current.night() ? 1 : 0));
      const indoor = !!(current.isDungeon() || current.supplyRoom());
      const lights = [];
      const localFirelight = indoor && (region === 0 || region === 1);
      if (darkness > 0 || localFirelight) {
        for (const source of root.PrototypeVisuals.atmosphereScenery?.(z) || z.props) {
          const p = root.PrototypeVisuals.atmosphereProp?.(source, current.zoneId) || source;
          const projected = project(p);
          const fixtures = root.PrototypeVisuals.lightingFixtures?.(p, projected, zoom, region) || [];
          const pane = !indoor && root.PrototypeVisuals.homeWindow?.(p, projected, zoom, region);
          if (pane) fixtures.push(pane);
          if (fixtures.length) {
            lights.push(...fixtures.filter((lamp) => lamp.lit !== false));
            continue;
          }
          const kind = root.PrototypeRenderer.nightLightKind(String(p.structure || ''));
          if (kind) lights.push({ ...projected, kind, structure: p.structure, id: p.id });
        }
        for (const b of z.buildings)
          if (b.progress >= 4)
            lights.push(...(root.PrototypeVisuals.lightingFixtures?.(b, project(b), zoom, region) || []).filter((lamp) => lamp.lit !== false));
        for (const n of current.visibleNPCs())
          if (!n.interactionOnly)
            lights.push(...(root.PrototypeVisuals.lightingFixtures?.(n, project(n), zoom, region) || []).filter((lamp) => lamp.lit !== false));
      }
      // Canvas already lights the glass actually carried by living, nonboss
      // Wraiths. Reuse its facing and idle presentation rather than inventing
      // a disconnected floor lantern at the creature's collision anchor.
      const carriedLanterns = [];
      for (const e of z.enemies) {
        if (e.species !== 'wraith' || e.type === 'boss' || e.hp <= 0) continue;
        const visual = canvasRenderer.presentEntity(e, 'enemy');
        const p = canvasRenderer.visualPositionFor(visual);
        const facing = canvasRenderer.facingFor(visual);
        const scale = e.captain || e.roomCaptain ? visual.visualScale || 1.18 : 1;
        carriedLanterns.push({
          x: p.x + facing * 22.5 * scale * zoom,
          y: p.y + 1.5 * scale * zoom,
          kind: 'carried-lantern',
          id: e.id,
        });
      }
      const nearby = (p) =>
        p.x > -140 * zoom &&
        p.x < viewport.width + 140 * zoom &&
        p.y > -160 * zoom &&
        p.y < viewport.height + 140 * zoom;
      const byDistance = (a, b) =>
        (a.x - viewport.width / 2) ** 2 +
          (a.y - viewport.height / 2) ** 2 -
          ((b.x - viewport.width / 2) ** 2 + (b.y - viewport.height / 2) ** 2) ||
        String(a.id).localeCompare(String(b.id));
      // Match Canvas source priority: at most eight carried lights followed
      // by the nearest authored civic lights, within the existing 36-light
      // source budget. Greenwood and Marches interiors also keep their fires by day.
      const local = [
        ...carriedLanterns.filter(nearby).sort(byDistance).slice(0, 8),
        ...lights.filter(nearby).sort(byDistance).slice(0, 44),
      ]
        .slice(0, 36)
        .map((p) => ({ ...p, x: p.x / zoom, y: p.y / zoom }));
      const hero = project(current.hero);
      const peaceBlend = current.peace ? (phase.phase === 'victory-sunrise' ? phase.progress || 0 : 1) : 0;
      const heat = region === 4 && !indoor && darkness > 0
        ? root.PrototypeVisuals.lavaGlows((point) => {
            const p = canvasRenderer.screen(point);
            return { x: p.x / zoom, y: p.y / zoom };
          }, { width: viewport.width / zoom, height: viewport.height / zoom }, darkness)
        : [];
      const lightTime = canvasRenderer.lightTime?.();
      const pools = localFirelight ? root.PrototypeVisuals.interiorFirelight(local,darkness,lightTime) : heat;
      const generic = localFirelight ? local.filter(p=>p.kind==='carried-lantern') : local;
      const lamps = pools.concat(root.AzerothNativeWebGLCore.lampGlowCommands(generic, region, {
        darkness, indoor, peaceBlend, lightTime,
        hero: { x: hero.x / zoom, y: hero.y / zoom },
      })).map((p) => ({
        ...p, x: p.x * zoom, y: p.y * zoom, radius: p.radius * zoom,
        radiusY: (p.radiusY ?? p.radius) * zoom,
      }));
      scene.syncLamps(lamps);
      scene.syncLightFixtures?.(local, zoom, darkness);
      scene.setAtmosphere({
        region, indoor, darkness, peaceBlend,
        optimized: !!options.getOptimizationMode(),
        warmth: phase.warmth || 0,
        phase: phase.phase || 'day',
      });
      // Project live scenery to logical Canvas coordinates,
      // then get enlarged by the current camera zoom on the final surface.
      // Presentation time keeps the motion independent of camera travel.
      const zoomedWidth = viewport.width / zoom,
        zoomedHeight = viewport.height / zoom;
      const motes =
        options.getAtmosphericParticles?.() === false
          ? []
          : root.PrototypeVisuals.atmosphereMotes({
              zone: z, size: current.zoneSize?.(), screen: project, scale: zoom,
              width: zoomedWidth,
              height: zoomedHeight,
              region,
              darkness,
              dungeon: !!current.isDungeon(),
              room: !!current.supplyRoom(),
              optimized: !!options.getOptimizationMode(),
              time: (typeof performance !== 'undefined' ? performance.now() : 0) / 1000,
            });
      scene.syncMotes(motes, zoom);
      scene.setVignette({ region, indoor, darkness, optimized: !!options.getOptimizationMode() });
    }
    function readDeviceGraphics(gl) {
      if (typeof gl?.getParameter !== 'function') return null;
      const read = (token) => {
        try {
          if (token === undefined) return null;
          const value = gl.getParameter(token);
          return typeof value === 'string'
            ? value.slice(0, 240)
            : Number.isFinite(value)
              ? value
              : null;
        } catch (_) {
          return null;
        }
      };
      let debug = null;
      try {
        debug = gl.getExtension?.('WEBGL_debug_renderer_info');
      } catch (_) {}
      return Object.freeze({
        source: 'existing-game-webgl2-context',
        observedAt: new Date().toISOString(),
        version: read(gl.VERSION),
        renderer: read(gl.RENDERER),
        vendor: read(gl.VENDOR),
        shaderVersion: read(gl.SHADING_LANGUAGE_VERSION),
        unmaskedRenderer: read(debug?.UNMASKED_RENDERER_WEBGL),
        unmaskedVendor: read(debug?.UNMASKED_VENDOR_WEBGL),
        maxTextureSize: read(gl.MAX_TEXTURE_SIZE),
        maxRenderbufferSize: read(gl.MAX_RENDERBUFFER_SIZE),
        note: 'Last observed actual game context, not a new probe. May describe software rendering; values can be masked/unavailable. This does not certify device speed or current context health.',
      });
    }
    async function prepare() {
      if (disposed) throw Error('Experimental renderer disposed');
      // A previous WebGL context can dispatch an asynchronous contextlost
      // event after its Canvas fallback. Once a new attempt begins, signals
      // from the old context must not take down the new confirmed session.
      // A second opt-in trial must release the previous GPU context and scene.
      if (app) disposeResources();
      const thisEpoch = ++contextEpoch;
      const current = game();
      let initializing = null;
      const valid = () => thisEpoch === contextEpoch && current === game() && !disposed;
      boundGame = current;
      const log = preparationLog('activation');
      let stage = 'library-load';
      log.start(stage);
      try {
        const PIXI = await loadPixi();
        if (!valid()) return false;
        stage = 'prepare-plugin';
        requireValue(
          PIXI.PrepareSystem && PIXI.extensions?.add,
          'PixiJS GPU preparation extension unavailable',
        );
        // The pinned non-module Pixi bundle exports PrepareSystem, but unlike
        // `import pixi.js/prepare` it does not install the optional system.
        if (prepareExtensionLibrary !== PIXI) {
          PIXI.extensions.add(PIXI.PrepareSystem);
          prepareExtensionLibrary = PIXI;
        }
        stage = 'application-init';
        log.start(stage);
        requireValue(
          root.AzerothPixiSceneBridge &&
            root.AzerothGpuSpriteAdapter &&
            root.AzerothNativeWebGLCore,
          'PixiJS scene modules not loaded',
        );
        // Keep init local so cancellation cannot destroy a half-initialized
        // app or let an older continuation mutate the next WebGL context.
        const instance = new PIXI.Application();
        initializing = instance;
        await instance.init({
          width: viewport.width,
          height: viewport.height,
          preference: ['webgl'],
          preferWebGLVersion: 2,
          resolution: effectiveRatio(),
          autoDensity: true,
          autoStart: false,
          antialias: false,
          background: 0x0c1913,
        });
        initializing = null;
        if (!valid()) {
          instance.destroy(true);
          return false;
        }
        app = instance;
        stage = 'webgl2-context';
        const actualContext = app.canvas.getContext('webgl2');
        requireValue(actualContext, 'WebGL2 context not available');
        deviceGraphics = readDeviceGraphics(actualContext);
        requireValue(
          typeof app.renderer.prepare?.upload === 'function',
          'PixiJS GPU preparation system not installed',
        );
        app.canvas.id = 'world-pixi-experimental';
        app.canvas.setAttribute('aria-hidden', 'true');
        app.canvas.style.cssText =
          'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:none';
        worldCanvas.parentNode.insertBefore(app.canvas, worldCanvas);
        app.canvas.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          if (app !== instance) return;
          active = false;
          options.onFailure(noteFailure('context-loss', 'webglcontextlost', 'WebGL context lost'));
        });
        stage = 'scene-setup';
        scene = root.AzerothPixiSceneBridge.create({
          PIXI,
          app,
          width: viewport.width,
          height: viewport.height,
        });
        adapter = root.AzerothGpuSpriteAdapter.create({
          sprites: root.PrototypeSprites,
          gpuCore: root.AzerothNativeWebGLCore,
          clock: () => root.PrototypeSprites.timeMs(),
          isReducedMotion: () =>
            root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false,
        });
        backingRatio = effectiveRatio();
        if (game().s.mode !== 'arena') createBackgroundPainter();
        // Warm all canonical sprites once (~46 MiB decoded across 38 files).
        // Otherwise entering any previously unseen neighborhood forces fallback.
        stage = 'sprite-manifest';
        log.start(stage);
        const response = await fetch('./assets/sprites/manifest.json');
        if (!valid()) return false;
        requireValue(response.ok, 'Original sprite manifest unavailable');
        const manifest = await response.json(),
          urls = new Set();
        if (!valid()) return false;
        function collect(value) {
          if (!value || typeof value !== 'object') return;
          if (
            typeof value.src === 'string' &&
            value.src.startsWith('./assets/sprites/') &&
            /\.(?:png|webp)$/i.test(value.src)
          )
            urls.add(value.src);
          for (const child of Object.values(value))
            if (typeof child === 'object')
              Array.isArray(child) ? child.forEach(collect) : collect(child);
        }
        if (game().s.mode === 'arena') {
          // GPU arena is opt-in; even there, never preload the scenery collection.
          // Enemy, hero, party, pet and specialist artwork stays available.
          for (const [key, entry] of Object.entries(manifest.sprites))
            if (!/^(?:prop|building|structure|terrain):/.test(key)) collect(entry);
        } else collect(manifest.sprites);
        requireValue(urls.size > 0, 'Approved sprite manifest is empty');
        requireValue(urls.size <= 128, 'Unexpected sprite resource count');
        stage = 'sprite-preload';
        const pending = new Set(urls);
        const progress = log.start(stage, { total: urls.size, completed: 0,
          pendingFiles: [...pending].slice(0, 4) });
        const approvedTextures = [];
        const preloadStarted = measureNow();
        await Promise.all(
          [...urls].map(async (src) => {
            let texture;
            try {
              texture = await PIXI.Assets.load(src);
              if (!valid()) return;
              requireValue(texture?.source, 'Approved sprite decode failed: ' + src);
            } catch (error) {
              pending.delete(src);
              progress?.('failed', { completed: approvedTextures.length, failed: 1,
                failedFiles: [src], pendingFiles: [...pending].slice(0, 4) });
              throw error;
            }
            texture.source.scaleMode = 'nearest';
            scene.registerTexture(src, texture);
            loaded.add(src);
            approvedTextures.push(texture);
            pending.delete(src);
            progress?.('started', { completed: approvedTextures.length,
              pendingFiles: [...pending].slice(0, 4) });
          }),
        );
        if (!valid()) return false;
        startupSpritePreloadMs = Math.max(0, measureNow() - preloadStarted);
        stage = 'gpu-approved-upload';
        log.start(stage, { total: approvedTextures.length });
        if (!(await prepareGpuTextures(thisEpoch, approvedTextures, 'approved'))) return false;
        log.end('ready', { completed: approvedTextures.length });
        stage = 'region-preparation';
        if (!(await prepareDestination(thisEpoch, log, true)) || !valid()) return false;
        retryUploads = false;
        stage = 'first-scene';
        log.start(stage);
        const firstSceneStarted = measureNow();
        drawBackground();
        actorFrame(null, 'preparation');
        syncLiquidMotion();
        syncAtmosphere();
        scene.draw();
        startupFirstSceneMs = Math.max(0, measureNow() - firstSceneStarted);
        log.end('ready');
        return true;
      } catch (error) {
        if (initializing?.renderer) initializing.destroy(true);
        if (!valid()) return false;
        log.end('failed', { reason: stage });
        noteFailure(
          stage === 'webgl2-context' ? 'context-unavailable' : 'preparation-failed',
          stage,
          error,
        );
        disposeResources();
        return false;
      } finally {
        log.end('stopped');
      }
    }
    function draw() {
      // A WebGL context-loss event already initiated Canvas recovery. A
      // late callback must not replace that precise failure with "inactive".
      if (!active && lastFailure?.type === 'context-loss') return;
      let stage = 'active-check';
      try {
        if (!active || !scene) throw Error('Inactive PixiJS renderer');
        // A viewport rebuild can repaint the background. Validate ownership
        // first so that resize cannot mask an out-of-band campaign change.
        if (boundGame !== game()) {
          stage = 'background';
          throw Error('Campaign changed; reset to Canvas before switching again');
        }
        // #783: the normal-mode recorder is explicitly opt-in. Keep the
        // existing developer percentile cadence independent of that capture.
        const capture = options.getDiagnosticRecording?.() === true;
        const developerSample =
          game()?.s?.mode === 'developer' && ++developerDrawFrames % drawCpuSampleEvery === 0;
        const observe = capture || developerSample;
        const row = observe ? {} : null;
        let stamp = observe ? measureNow() : 0;
        const startedAtMs = stamp;
        const bakesBefore = capture ? proceduralBakes : 0;
        const bytesBefore = capture ? imageBytes : 0;
        const paintsBefore = capture ? backgroundRepaints : 0;
        const ratioBefore = backingRatio;
        const viewportChanged =
          app.screen.width !== viewport.width || app.screen.height !== viewport.height;
        // Ordinary frames never create a profiler callback or read a clock.
        const record = row
          ? (name) => {
              const next = measureNow();
              row[name] = Math.max(0, next - stamp);
              stamp = next;
            }
          : null;
        stage = 'viewport-check';
        syncViewport();
        if (record) record('viewport');
        stage = 'resolution';
        syncResolution();
        if (record) record('resolution');
        stage = 'background';
        syncBackground();
        if (record) record('background');
        stage = 'actors';
        const covered = !!options.isLoading?.();
        actorFrame(capture ? row : null, covered ? 'covered' : 'live');
        if (record) record('actors');
        stage = 'liquid';
        syncLiquidMotion();
        if (record) record('liquid');
        stage = 'atmosphere';
        syncAtmosphere();
        if (record) record('atmosphere');
        stage = 'scene-render';
        scene.draw();
        if (record) record('scene');
        stage = 'predictive-preparation';
        if (!covered) queuePredictiveWarm(game());
        if (record) record('predictive');
        if (developerSample && row) {
          drawCpuSamples.push(row);
          if (drawCpuSamples.length > 120) drawCpuSamples.shift();
        }
        if (capture) {
          const finishedAtMs = measureNow();
          return {
            startedAtMs,
            finishedAtMs,
            totalMs: Math.max(0, finishedAtMs - startedAtMs),
            phaseMs: row,
            ratioBefore,
            ratioAfter: backingRatio,
            viewportChanged,
            resolutionChanged: Math.abs(backingRatio - ratioBefore) >= 0.001,
            bakesDuringDraw: proceduralBakes - bakesBefore,
            proceduralBytesDelta: imageBytes - bytesBefore,
            backgroundRepaintsDuringDraw: backgroundRepaints - paintsBefore,
            note: 'Synchronous JavaScript draw and resource preparation, not GPU completion.',
          };
        }
      } catch (error) {
        // Pixi/ANGLE can signal context loss through its draw exception
        // BEFORE the browser fires webglcontextlost. Preserve that cause
        // and avoid a second failure after the event released the scene.
        if (!active && lastFailure?.type === 'context-loss') return;
        const message = String(error?.message || error),
          contextLost =
            /WebGL context lost/i.test(message) ||
            app?.canvas?.getContext?.('webgl2')?.isContextLost?.() === true,
          type = contextLost
            ? 'context-loss'
            : stage === 'viewport-check'
              ? 'viewport-changed'
              : stage === 'active-check'
                ? 'inactive-renderer'
                : 'render-exception';
        options.onFailure(noteFailure(type, stage, error));
        if (!contextLost) throw error;
      }
    }
    function activate() {
      requireValue(
        app?.canvas && scene && boundGame === game() && baseGame === boundGame,
        'PixiJS scene not prepared',
      );
      app.canvas.style.display = 'block';
      active = true;
      canvasRenderer.setSilhouetteFrames?.(silhouetteFrames);
      predictionAnchor = null;
    }
    function deactivate() {
      active = false;
      canvasRenderer.setSilhouetteFrames?.(null);
      silhouetteFrames = null;
      if (app?.renderer && app.canvas) app.canvas.style.display = 'none';
    }
    function cancelWork() {
      dropBackgroundLookahead(true);
      if (predictiveIdle !== null) root.cancelIdleCallback?.(predictiveIdle);
      predictiveIdle = null;
      predictionAnchor = null;
      ++contextEpoch; // Cancel any asynchronous neighborhood preparation.
      for (const cancel of gpuCancellations) cancel();
      gpuCancellations.clear();
      if (arrivalPending) retryUploads = true;
      arrivalPending = false;
      discardPrevious();
    }
    function disposeResources() {
      cancelWork();
      boundGame = null;
      retryUploads = false;
      deactivate();
      releaseCrownLootTexture();
      scene?.destroy?.();
      scene = null;
      clearBakes();
      backing?.destroy?.(false);
      backing = null;
      if (app) {
        // Pixi's canvas getter dereferences renderer.canvas. If init rejected
        // before a renderer existed, calling it (or destroy) masks the root
        // startup error and strands the next retry on a half-created app.
        const previous = app;
        app = null;
        if (previous.renderer) {
          const node = previous.canvas;
          previous.destroy(true);
          node?.remove();
        }
      }
      backgroundRenderer = null;
      backdrop = null;
      terrainAtlas = null;
      basePosition = null;
      baseOptimization = null;
      baseGame = null;
      backingRatio = 1;
      bakedZoom = null;
      bakeZone = null;
    }
    function dispose() {
      disposed = true;
      disposeResources();
    }
    function noteEvents(events) {
      adapter?.noteEvents?.(events);
    }
    return Object.freeze({
      prepare,
      warmArrival,
      cancelArrival() {
        if (active && arrivalPending) cancelWork();
      },
      draw,
      activate,
      deactivate,
      release: disposeResources,
      dispose,
      noteEvents,
      failureDetails: () => lastFailure,
      status: () => ({
        active,
        campaignRebinds: campaignSerial,
        campaignTextureReuses: reuses,
        campaignBound: !!boundGame && boundGame === game() && baseGame === boundGame,
        lastError,
        deviceGraphics,
        // Actual Pixi scene counters; Canvas overlay counters are separate.
        sceneMetrics: scene?.metrics?.() || null,
        drawCpuProfile: drawCpuReport(),
        loadedTextures: loaded.size,
        proceduralBytes: imageBytes,
        proceduralTextures: baked.size,
        sharedMonsterRevisions,
        sharedRegionalRevisions: imageAliases.size - sharedMonsterRevisions,
        proceduralEvictions,
        proceduralCacheEvictions,
        proceduralBakes,
        preparationBakes,
        predictiveBakes,
        liveBakes,
        coveredDrawBakes,
        liveNpcBakes,
        liveEnemyBakes,
        liveSummonBakes,
        liveSceneryBakes,
        predictiveScans,
        predictiveCandidates,
        predictiveEmptyScans,
        predictiveBackoffSkips,
        predictiveCombatSkips,
        predictiveIdleAvailable: typeof root.requestIdleCallback === 'function',
        recentLiveArtwork: liveSamples.slice(),
        predictiveCombatStops,
        proceduralCacheHits,
        sharedProceduralHits,
        backgroundRepaints,
        terrainTilesPrepared,
        terrainTileReuses,
        cachedTerrainRegion: terrainAtlas?.region || null,
        cachedTerrainZones: [...(terrainAtlas?.zones.keys() || [])],
        backgroundLookaheadPaints,
        backgroundLookaheadPromotions,
        backgroundLookaheadMisses,
        backgroundLookaheadFailures,
        backgroundLookaheadSkips: { ...backgroundLookaheadSkips },
        backgroundLookaheadPaintMs,
        backgroundLookaheadPromoteMs,
        maxBackgroundLookaheadPromoteMs,
        backgroundLookaheadBytes: aheadCanvas ? aheadCanvas.width * aheadCanvas.height * 4 : 0,
        neighborhoodPrepared,
        neighborhoodWarmupMs,
        syncProceduralBakeMs,
        maxProceduralBakeMs,
        syncBackgroundPaintMs,
        maxBackgroundPaintMs,
        startupSpritePreloadMs,
        startupFirstSceneMs,
        approvedGpuPrepared,
        proceduralGpuPrepared,
        gpuPreparationMs,
        gpuPreparationBatches,
        proceduralBudget,
        proceduralTrimAt: trimAt,
        pixelRatio: backingRatio,
        backdropWidth: backdrop?.width || 0,
        backdropHeight: backdrop?.height || 0,
        backgroundOptimized: baseOptimization,
      }),
    });
  }
  const api = Object.freeze({ create });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PrototypePixiExperimental = api;
})(typeof window !== 'undefined' ? window : globalThis);
