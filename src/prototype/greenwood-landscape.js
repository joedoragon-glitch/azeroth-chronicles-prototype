/* Greenwood regional reconstruction. Authored geography, parcels and source-aware v4 moves. */
(function (root) {
  'use strict';
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const point = ([x, y]) => ({ x, y });
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const hash = (s) => {
    let h = 2166136261;
    for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return h;
  };
  const wagonExit = [3200, 80];
  const plan = {
    town: [650, 600],
    hamlet: [550, 1750],
    orchard: [780, 2100],
    pond: [900, 1260],
    mill: [1200, 1400],
    north: [1670, 1000],
    south: [1740, 2280],
    goblin: [350, 2820],
    cellars: [1080, 2510],
    den: [920, 2880],
    treasury: [2120, 1250],
    // Scornfang's construction-freight depot: sheltered beside the Crypt approach,
    // not sitting on the eastern trunk road or mistaken for collectible tribute.
    cache: [2600, 2610],
    watch: [2670, 2220],
    crypt: [2830, 2940],
    wagon: [2880, 280],
  };
  const river = [
    [0, 1730, 68],
    [450, 1790, 78],
    [720, 1742, 98],
    [1000, 1670, 67],
    [1300, 1580, 98],
    [1550, 1500, 88],
    [2280, 1740, 64],
    [2730, 1610, 81],
    [3200, 1770, 95],
  ];
  function riverBanks(y, size = 3200) {
    const s = size / 3200,
      at = y / s;
    let j = river.findIndex((p) => p[0] >= at);
    if (j <= 0) j = j < 0 ? river.length - 1 : 1;
    const a = river[j - 1],
      b = river[j],
      t = Math.max(0, Math.min(1, (at - a[0]) / (b[0] - a[0]))),
      f = t * t * (3 - 2 * t);
    const x = (a[1] + (b[1] - a[1]) * f) * s,
      w = a[2] + (b[2] - a[2]) * f;
    return [x - w, x + w];
  }
  function ellipse(x, y, rx, ry) {
    return {
      x,
      y,
      rx,
      ry,
      points: Array.from({ length: 32 }, (_, j) => {
        const a = (j * Math.PI) / 16,
          r = 1 + 0.04 * Math.sin(a * 3);
        return { x: x + Math.cos(a) * rx * r, y: y + Math.sin(a) * ry * r };
      }),
    };
  }
  function ribbon(points, width, { roundedSource = false, subdivisions = 1 } = {}) {
    // Low-sample Catmull–Rom interpolation rounds the natural water channels
    // without large polygon counts in the real collision solver. Engineered
    // gates/headraces retain straight edges.
    let path = points;
    if (subdivisions > 1) {
      path = [];
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[Math.max(i - 1, 0)],
          b = points[i],
          c = points[i + 1],
          d = points[Math.min(i + 2, points.length - 1)];
        for (let j = 0; j < subdivisions; j++) {
          const t = j / subdivisions,
            t2 = t * t,
            t3 = t2 * t;
          const sample = (key) =>
            0.5 *
            (2 * b[key] +
              (c[key] - a[key]) * t +
              (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * t2 +
              (-a[key] + 3 * b[key] - 3 * c[key] + d[key]) * t3);
          path.push({ x: sample('x'), y: sample('y') });
        }
      }
      path.push(points.at(-1));
    }
    const left = [],
      right = [];
    for (let j = 0; j < path.length; j++) {
      const a = path[Math.max(0, j - 1)],
        b = path[Math.min(path.length - 1, j + 1)],
        d = distance(a, b) || 1;
      const w=subdivisions===4 ? width*(1+.17*Math.sin(j*.53)+.07*Math.sin(j*.89)+(width===18?3.5*Math.max(0,j/path.length-.62):0)):width;
      const dx = (-(b.y - a.y) / d) * w, dy = ((b.x - a.x) / d) * w;
      left.push({ x: path[j].x + dx, y: path[j].y + dy });
      right.push({ x: path[j].x - dx, y: path[j].y - dy });
    }
    // An unconnected uphill stream source should end in a soft springhead,
    // not a straight-edged blue trapezoid. Its exact polygon owns collision.
    const cap = [];
    if (roundedSource) {
      const first = path[0],
        next = path[1],
        d = distance(first, next) || 1,
        tx = (next.x - first.x) / d,
        ty = (next.y - first.y) / d,
        nx = -ty,
        ny = tx;
      for (let j = 1; j < 6; j++) {
        const angle = (j * Math.PI) / 6;
        cap.push({
          x: first.x - nx * Math.cos(angle) * width - tx * Math.sin(angle) * width,
          y: first.y - ny * Math.cos(angle) * width - ty * Math.sin(angle) * width,
        });
      }
    }
    // Flare the last five samples of both banks into the millpond inlet.
    if (subdivisions === 4 && width === 18) {
      [[20,892,1091],[21,880,1106],[22,865,1113],[23,845,1116],[24,842,1160]].forEach(([i,x,y])=>left[i]={x,y});
      [[20,935,1110],[21,936,1125],[22,943,1139],[23,957,1149],[24,966,1180]].forEach(([i,x,y])=>right[i]={x,y});
    }
    const polygon = [...left, ...right.reverse(), ...cap];
    const xs = polygon.map((p) => p.x),
      ys = polygon.map((p) => p.y),
      x = (Math.min(...xs) + Math.max(...xs)) / 2,
      y = (Math.min(...ys) + Math.max(...ys)) / 2;
    return { x, y, rx: Math.max(...xs) - x, ry: Math.max(...ys) - y, points: polygon };
  }
  function basin(x,y){
    const points=Array.from({length:64},(_,j)=>{
      const t=j*Math.PI/32, r=1+.095*Math.sin(3*t+.65)+.06*Math.sin(5*t-.8)+.035*Math.cos(7*t);
      return {x:x+151*Math.cos(t)*r+14*Math.sin(t),y:y+130*Math.sin(t)*r};
    });
    return {x,y,rx:185,ry:160,points};
  }
  function configure(D, R, size = 3200) {
    if (R.greenwoodLayout || D.regions[0].size !== 2700)
      throw Error('Configure Greenwood once from original tables');
    if (size < 3200 || size > 4000) throw Error('Unmeasured Greenwood extent');
    const scale = size / 3200,
      q = (p) => ({ x: p[0] * scale, y: p[1] * scale }),
      a = Object.fromEntries(Object.entries(plan).map(([k, p]) => [k, q(p)]));
    const old = {
      town: point(D.towns[0]),
      hamlet: point(D.minors[0]),
      den: point(D.fields[0]),
      crypt: point(D.entrances[0]),
      wagon: point(D.ports[0]),
      north: { x: 1200, y: 750 },
      south: { x: 1200, y: 1750 },
      pond: { x: 630, y: 1320 },
      orchard: { x: 1050, y: 740 },
      goblin: { x: 520, y: 1050 },
      cellars: { x: 540, y: 2220 },
      cache: { x: 1550, y: 1150 },
      watch: { x: 1820, y: 2260 },
      treasury: { x: 1015, y: 1580 },
    };
    const controls = Object.keys(old).map((key) => ({ key, before: old[key], after: a[key] }));
    const map = (p) => {
      const exact = controls.find((c) => distance(c.before, p) < 0.01);
      if (exact) return { ...exact.after };
      const near = controls
        .map((c) => ({ ...c, d: distance(c.before, p) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
      let dx = 0,
        dy = 0,
        sum = 0;
      for (const c of near) {
        const w = 1 / Math.pow(Math.max(40, c.d), 3);
        sum += w;
        dx += (c.after.x - c.before.x) * w;
        dy += (c.after.y - c.before.y) * w;
      }
      return { x: p.x + dx / sum, y: p.y + dy / sum };
    };
    for (const [key, id] of [
      ['towns', 'town'],
      ['minors', 'hamlet'],
      ['fields', 'den'],
      ['entrances', 'crypt'],
      ['ports', 'wagon'],
    ])
      D[key][0] = [a[id].x, a[id].y];
    D.regions[0].size = size;
    R.fieldBossCenters[0] = [a.den.x, a.den.y];
    const siteKeys = {
      'bridge-north': 'north',
      'bridge-south': 'south',
      orchard: 'orchard',
      'den-ruins': 'cellars',
      'mill-pond': 'pond',
      cache: 'cache',
      'goblin-camp': 'goblin',
    };
    for (const s of R.sites[0]) {
      const p = a[siteKeys[s[0]]];
      s[2] = p.x;
      s[3] = p.y;
      if (s[0] === 'orchard') s[1] = 'Orchard expansion';
      if (s[0] === 'cache') s[1] = "Scornfang's Supply Depot";
    }
    const camps = R.creatureStrongholds.filter((h) => h.region === 'vale');
    for (const h of camps) if (h.id === 'skeleton-watch') h.center = [a.watch.x, a.watch.y];
    for (const h of R.worldLifePlans[0].habitats) {
      const p =
        h.id === 'goblin-road-camp' ? a.goblin : h.id === 'crypt-fringe' ? a.watch : a.cellars;
      h.center = [p.x, p.y];
    }
    R.occupationAnchors[0] = [
      [350, 2640],
      [550, 2420],
      [1080, 2730],
      [2550, 620],
      [2870, 980],
      [2740, 1570],
      [2670, 2220],
      [2860, 2940],
      [1080, 2510],
      [1280, 1630],
      [2800, 1850],
      [1370, 2900],
    ].map((p) => [p[0] * scale, p[1] * scale]);
    R.worldLifePlans[0].civilian = R.worldLifePlans[0].civilian.map(([x, y, kind]) => {
      const p = map({ x, y });
      return [p.x, p.y, kind];
    });
    for (const list of [R.greenwoodRuralScenes, R.regionalHandoffScenes.vale])
      for (const p of list) {
        const v = map(point(p));
        p[0] = v.x;
        p[1] = v.y;
      }
    const b = R.barriers[0];
    b.bounds = [1500 * scale, 1800 * scale, 0, size];
    // The actual v2 authored river gaps ARE the walkable bridge widths.
    // Deck painting and pathfinding share this table: no invisible water floor.
    // Give the southern footbridge enough shoulder clearance for real
    // patroller movement (the former 56-unit gap clipped radius-15 actors
    // when their physically routed approach drifted ~17 units off center).
    // Native pathfinding cells are
    // centered at 25 + 50*n, NOT at 50*n; the legal crossing row is at
    // y=2275 in the 3200-unit Vale. Tests verify both actual grid and routes.
    b.gaps = [
      [a.north.y - 50, a.north.y + 50],
      [a.south.y - 40, a.south.y + 40],
    ];
    const pond = basin(a.pond.x, a.pond.y),
      headrace = [
        [1005, 1340],
        [1040, 1390],
        [1110, 1415],
      ].map(q),
      // The tailrace must end just *inside* the same actual river bank used
      // by the collision solver. The old center-river endpoint left a pointed
      // blue tongue and a soil-rim wedge across the water.
      riverMouthY = 1550,
      riverMouthX = riverBanks(riverMouthY * scale, size)[0] / scale + 24,
      tailrace = [
        [1110, 1415],
        [1180, 1510],
        [1320, 1570],
        [riverMouthX, riverMouthY],
      ].map(q),
      stream = [
        [900, 880],
        [884, 920], [890, 963], [939, 1009], [947, 1052], [915, 1102], [895, 1180],
      ].map(q),
      // An upstream, walkable shallow tributary connects to the real millpond.
      upperCreek = [
        [1220, 0], [1240, 180], [1280, 350], [1220, 432], [1228, 505], [1220, 587],
        [1178, 682], [1107, 765], [1040, 816], [964, 821], [921, 850], [900, 880], [896, 892],
      ].map(q),
      shallowCreek = { ...ribbon(upperCreek, 20, { subdivisions: 4 }), shallow: true },
      waters = [
        pond, ribbon(stream, 18, { subdivisions: 4 }),
        ribbon(headrace, 12), ribbon(tailrace, 20, { subdivisions: 3 }), shallowCreek,
      ],
      millBridge = {
        from: q([1210, 1575]), to: q([1250, 1495]),
        width: 84 * scale, kind: 'timber',
      },
      creekCulvert = {
        from: q([1070, 725]), to: q([1145, 805]),
        width: 76 * scale, kind: 'stone-culvert',
      },
      woodlandCulvert = {
        // The north woodland lane crosses the same creek upstream of Millhaven.
        from: q([1232, 258]), to: q([1292, 290]),
        width: 40 * scale, kind: 'stone-culvert',
        flow: { x: 40, y: 170 },
      },
      // One genuine service road branches from the existing west-bank farm road,
      // ends on dry ground; its NARROW footpath crosses the true
      // millrace timber bridge before reaching the loading doorway.
      millServiceLane = [
        [650, 1550], [785, 1595], [990, 1655], [1200, 1660],
      ].map(q),
      // A 24-unit pedestrian trail, NOT a cart road, runs across the
      // 84-unit-wide timber deck and then bends to the actual mill door.
      millDoorFootpath = [
        [1200, 1660], [1210, 1575], [1250, 1495],
        [1210, 1485],
      ].map(q);
    R.terrain[0] = [
      { kind: 'rain-pools', wetland: true, pools: waters,
        blockingPools: waters.filter((pool) => !pool.shallow) },
      // #806: isolated eastern blue disc retired for the dry wolf-scout homestead.
    ];
    R.forests[0] = []; // The authored stands below own nature, not circular forest stamps.
    R.landforms[0] = [
      { kind: 'meadow', shape: 'ellipse', x: a.town.x, y: a.town.y, rx: 560, ry: 420 },
      {
        kind: 'orchard-slope',
        shape: 'rect',
        x1: 270 * scale,
        y1: 1610 * scale,
        x2: 1110 * scale,
        y2: 2320 * scale,
      },
    ];
    // The north-west crossing to Goblin perimeter leg used to cut through
    // Millhaven's domestic edge. This scout-only chain stays on the western
    // woodland rim; it does not draw roads, add NPCs or change public routes.
    // Each original patrol index (and all historical thornLeg values) is kept.
    // Revised captions belong to the 3200-unit Greenwood reconstruction.
    // Legacy 2700-unit campaigns and rollback fixtures keep their names.
    R.thornPatrol.names = [
      'temporary den',
      'Goblin perimeter',
      'Northern freight crossing, west bank',
      'Northern freight crossing, east bank',
      'Winter estate perimeter',
      'Forest Crypt perimeter',
      'Southern crossing, east bank',
      'Southern crossing, west bank',
    ];
    R.thornPatrol.westernWoodlandGuide = [
      [1410, 550],
      [1080, 150],
      [460, 150],
      [120, 430],
      [120, 690],
      [310, 1000],
      [255, 1450],
      [155, 1900],
      [240, 2310],
    ].map(([x, y]) => [x * scale, y * scale]);
    R.thornPatrol.route = [
      a.den,
      q([350, 2450]),
      q([1460, 1000]),
      q([1880, 1000]),
      q([2240, 2280]),
      q([2520, 2590]),
      q([1940, 2280]),
      q([1530, 2280]),
    ].map((p) => [p.x, p.y]);
    R.millhavenOnboarding.orchardDoor = { x: a.hamlet.x + 35, y: a.hamlet.y + 100 };
    R.millhavenOnboarding.orchardTrail = [a.town, q([650, 1550]), a.hamlet];
    const cfg = {
      version: 2,
      sceneVersion: 5,
      size,
      scale,
      anchors: a,
      start: q([520, 600]),
      legacy: old,
      controls,
      waters,
      headrace,
      tailrace,
      upperCreek, stream,
      millBridge,
      millTownPath: [millBridge.to, ...[
        [1320,1440], [1375,1370], [1385,1250], [1300,1120], [1330,1000],
      ].map(q)],
      creekCulvert,
      woodlandCulvert,
      millServiceLane,
      millDoorFootpath,
      millEntrance: q([1210, 1485]),
      map,
      groups: [],
      pond: { ...a.pond, r: 140 },
      mill: a.mill,
      orchard: a.orchard,
      hamlet: a.hamlet,
    };
    R.greenwoodLayout = cfg;
    return cfg;
  }
  function install(C, { D, R }) {
    // Reconcile once per materialized zone, after the four camp defenders
    // have been assigned. Historical kills and queued elites keep their identity.
    const wagonRosters = new WeakSet();
    class Landscape {
      greenwoodCompoundFinish(z) {
        z = relocateGardenerHamlet(this, relocateCompounds(this, z));
        if (z.id !== 'vale' || wagonRosters.has(z)) return z;
        const cfg = R.greenwoodLayout;
        if (cfg?.version === 2 && z.greenwoodWatermillVersion === 2 &&
            z.props.some(p => p.greenwoodFacility === 'mill')) {
          // Append after the authored route slots so existing indices remain stable.
          const path = cfg.millTownPath;
          const matches = points => points?.length === path.length &&
            points.every((p,i) => distance(p, path[i]) < .01);
          if (!z.footpaths.some(matches)) z.footpaths.push(path.map(p => ({ ...p })));
          if (z.greenwoodRoutes && !z.greenwoodRoutes.some(r => matches(r.points)))
            z.greenwoodRoutes.push({ kind: 'path', points: path.map(p => ({ ...p })) });
          // Bank silhouettes are decorative. Never move saved props or add blockers.
          for (const [id, x, y, treeSpecies] of [
            ['west', 786, 1400, 'beech'], ['near', 868, 1450, 'oak'],
            ['east', 1160, 1210, 'sycamore'],
          ]) {
            const key = 'greenwood-mill-bank-' + id;
            const spot = { x: x * cfg.scale, y: y * cfg.scale };
            if (z.props.some(p => p.id === key) ||
                z.buildings.some(b => distance(b,spot) < 110) ||
                z.props.some(p => (p.owned || p.playerOwned || p.custom) && distance(p,spot) < 85)) continue;
            z.props.push({ id: key, ...spot, r: 0, decorative: true,
              greenwoodAuthored: true, greenwoodNature: 'tree', treeSpecies, structure: null });
          }
        }
        const [species, name, icon] = D.species[0].find(([id]) => id === 'skeleton');
        for (const e of z.enemies) {
          if (e.pack !== 'vale-pack-6' && e.pack !== 'vale-pack-10') continue;
          if (e.type !== 'mob' || e.form !== 'normal' || e.species !== 'goblin' ||
              e.summon || e.guard || e.captain || e.neutral) continue;
          Object.assign(e, { species, name, icon });
          if (e.ranged) {
            Object.assign(e, R.rangedProfiles.skeleton);
            e.name += ' ' + e.variant;
          }
        }
        wagonRosters.add(z);
        return z;
      }
      // A one-time exterior-only correction for fresh Vale and saved scene-5
      // campaigns. Repositions the existing dungeon entrance and construction
      // props without regenerating terrain, bosses, player camps or paid state.
      greenwoodEstateFacadeScene(z) {
        const cfg = R.greenwoodLayout;
        if (z.id !== 'vale' || cfg?.version !== 2 ||
            z.greenwoodRedesignScene !== cfg.sceneVersion ||
            z.greenwoodEstateFacadeVersion === 1) return;
        const entry = z.npcs.find((n) => n.id === 'entrance' &&
          n.kind === 'dungeon' && n.family === 'crypt');
        if (!entry) return;
        const previous = {x: 2830 * cfg.scale, y: 2850 * cfg.scale};
        const next = cfg.anchors.crypt;
        // No replacement NPC or revised gameplay ID: old saves must still
        // refer to the same enterable Crypt and the same associated quests.
        if (distance(entry, previous) < 2 || distance(entry, next) < 2)
          Object.assign(entry, next);
        else return; // Preserve an unknown hand-placed or future location.
        // The authoritative road/camera route and the separately serialized
        // movement arrays may not share object identity after a v4 restore.
        // The real depot apron starts on the old road at (2500,2660).
        // Moving the entrance must preserve this *physical* junction.
        const depotJunction = {x: 2500 * cfg.scale, y: 2660 * cfg.scale};
        const reanchor = (path) => {
          if (!Array.isArray(path) || path.length < 2 ||
              distance(path.at(-1), previous) >= 2) return;
          if (distance(path.at(-2), depotJunction) > 1)
            path.splice(path.length - 1, 0, {...depotJunction});
          Object.assign(path.at(-1), next);
        };
        for (const r of z.greenwoodRoutes || [])
          if (r.kind === 'farm') reanchor(r.points);
        for (const road of z.roads || []) reanchor(road);
        for (const path of z.footpaths || []) reanchor(path);
        const work = [
          ['estate-scaffold', 2970, 2830],
          ['stacked-lumber', 2740, 3080],
          ['tool-rack', 2640, 2970],
          ['supply-stack', 3060, 3040],
        ];
        work.forEach(([structure, x, y], j) => {
          const p = z.props.find((p) => p.id === 'greenwood-estate-' + j);
          // User-owned content and unexpected replacement props are never
          // teleported just to tidy an estate screenshot.
          if (p && !p.playerOwned && !p.owned && !p.custom &&
              p.structure === structure)
            Object.assign(p, {x: x * cfg.scale, y: y * cfg.scale});
        });
        z.greenwoodEstateFacadeVersion = 1;
      }
      greenwoodWatermillScene(z) {
        const cfg = R.greenwoodLayout;
        if (z.id !== 'vale' || cfg?.version !== 2 ||
            z.greenwoodRedesignScene !== cfg.sceneVersion) return;
        // A previously saved #824 bridge can still carry its old 56-unit
        // visual deck even though the source river gap now permits 80.
        // Sync ONLY that existing southern crossing on the v4 fast path.
        if (z.bridgeApproaches?.[1] &&
            z.bridgeApproaches[1].width !== 80)
          z.bridgeApproaches[1].width = 80;
        // Apply the bank correction once to saved scene-5 layouts without
        // regenerating scenery or replacing customized or player-owned objects.
        if ((z.greenwoodBankRevision || 0) < 2) {
          const point = ([x, y]) => ({ x: x * cfg.scale, y: y * cfg.scale });
          const former = [
            [1200, 1660], [1210, 1575], [1250, 1495],
            [1400, 1490], [1290, 1490], [1210, 1485],
          ].map(point);
          const shorten = (path) => {
            if (path?.length === former.length &&
                path.every((p, i) => distance(p, former[i]) < 0.01))
              path.splice(0, path.length, ...cfg.millDoorFootpath.map((p) => ({ ...p })));
          };
          z.footpaths.forEach(shorten);
          for (const route of z.greenwoodRoutes || [])
            if (route.kind === 'path') shorten(route.points);
          for (const [id, kind, from, to] of [
            ['settlement-major-5', 'vale-cottage', [970, 360], [905, 420]],
            // Both the original and first bank revision must clear Thornfang's
            // woodland guide at (1410, 550) while keeping the tutorial plot free.
            ['settlement-major-6', 'vale-workshop', [1390, 600], [1416, 604]],
            ['settlement-major-6', 'vale-workshop', [1416, 589], [1416, 604]],
            ['greenwood-carpenter-0', 'woodpile', [1160, 450], [1130, 444]],
            ['greenwood-carpenter-1', 'tool-rack', [1050, 450], [1032, 434]],
            ['greenwood-carpenter-2', 'cart', [1250, 480], [985, 555]],
            ['greenwood-homes-3', 'barrel', [1020, 1080], [1100, 1292]],
            ['greenwood-homes-5', 'woodpile', [1030, 235], [1145, 300]],
            ['greenwood-mill-1', 'supply-stack', [1410, 1380], [1320, 1330]],
            ['greenwood-mill-2', 'barrel', [1390, 1410], [1296, 1350]],
            ['greenwood-composition-flowers-26', 'wildflowers', [850, 920], [831, 937]],
          ]) {
            if (z.greenwoodBankRevision === 1 && id !== 'settlement-major-6') continue;
            const prop = z.props.find((p) => p.id === id);
            if (!prop || prop.structure !== kind || prop.owned || prop.playerOwned ||
                prop.custom || distance(prop, point(from)) > 0.01) continue;
            const next = point(to);
            if (z.buildings.some((b) => distance(b, next) < 190)) continue;
            Object.assign(prop, next);
          }
          z.greenwoodBankRevision = 2;
        }
        if (z.greenwoodWatermillVersion === 2) return;
        const lane = cfg.millServiceLane, footpath = cfg.millDoorFootpath,
          previousLane = [[1200,1660],[1290,1600],[1350,1530],[1400,1490]]
            .map(([x,y])=>({x:x*cfg.scale,y:y*cfg.scale}));
        const same = (path, expected) => Array.isArray(path) &&
          path.length === expected.length &&
          path.every((p,j) => distance(p,expected[j]) < 0.01);
        // Preview v1 briefly contained a disconnected four-point farm lane.
        // Replace ONLY that exact known authored shape, not a player route,
        // command, established road or protected saved object.
        if (z.greenwoodWatermillVersion === 1) {
          z.roads = z.roads.filter((path)=>!same(path,previousLane));
          if (Array.isArray(z.greenwoodRoutes))
            z.greenwoodRoutes = z.greenwoodRoutes.filter((r)=>
              !(r.kind==='farm' && same(r.points,previousLane)));
          if (Array.isArray(z.greenwoodRoadKinds))
            z.greenwoodRoadKinds.length = z.roads.length;
        }
        if (!z.roads.some((path)=>same(path,lane)))
          z.roads.push(lane.map((p)=>({...p})));
        if (!z.footpaths.some((path)=>same(path,footpath)))
          z.footpaths.push(footpath.map((p)=>({...p})));
        if (z.greenwoodRoutes && !z.greenwoodRoutes.some((r)=>same(r.points,lane)))
          z.greenwoodRoutes.push({kind:'farm',points:lane.map((p)=>({...p}))});
        if (z.greenwoodRoutes && !z.greenwoodRoutes.some((r)=>same(r.points,footpath)))
          z.greenwoodRoutes.push({kind:'path',points:footpath.map((p)=>({...p}))});
        const targets = [
          ['greenwood-mill-0',1450,1410],
          ['greenwood-mill-1',1320,1330],
          ['greenwood-mill-2',1296,1350],
        ];
        // Move only replaceable legacy work scenery, never owner objects,
        // actors, residents, saved orders, tribute or physical infrastructure.
        for (const [id,x,y] of targets) {
          const p=z.props.find((item)=>item.id===id);
          if (!p || p.playerOwned || p.owned || p.custom) continue;
          const point={x:x*cfg.scale,y:y*cfg.scale};
          if (this.blocked(point.x,point.y,'vale',p.r||12,true) ||
              z.buildings.some((b)=>distance(b,point)<130)) continue;
          Object.assign(p,point);
        }
        // #824's original four typed roads retain their order/identity.
        if (Array.isArray(z.greenwoodRoadKinds))
          while(z.greenwoodRoadKinds.length<z.roads.length)
            z.greenwoodRoadKinds.push('farm');
        z.greenwoodWatermillVersion=2;
      }
      // #806: reconstruct the old eastern water circle as a coherent, dry
      // wolf-scout homestead without re-running destructive regional generation.
      greenwoodHomesteadScene(z) {
        const cfg = R.greenwoodLayout;
        if (
          z.id !== 'vale' ||
          cfg?.version !== 2 ||
          z.greenwoodRedesignScene !== cfg.sceneVersion ||
          z.greenwoodHomesteadVersion === 1
        )
          return;
        const scale = cfg.scale;
        const point = (x, y) => ({ x: x * scale, y: y * scale });
        const clean = (p, clearance = 0) =>
          !this.blocked(p.x, p.y, 'vale', clearance, true) &&
          this.distanceToRoad(z, p) >= clearance + 42 &&
          this.distanceToRoad({ roads: z.footpaths || [] }, p) >= clearance + 30 &&
          !z.buildings.some((b) => distance(b, p) < clearance + 115) &&
          !z.props.some(
            (v) =>
              (v.playerOwned || v.owned || v.custom) &&
              distance(v, p) < clearance + (v.r || 25) + 45,
          ) &&
          !z.npcs.some((n) => distance(n.servicePoint || n, p) < clearance + 80) &&
          !z.nodes.some((n) => distance(n, p) < clearance + 50) &&
          !z.enemies.some((e) => e.hp > 0 && distance(e.home || e, p) < clearance + 85);
        const alternatives = [
          [0, 0],
          [-65, -25],
          [45, -40],
          [-50, 45],
        ];
        const layouts = [
          ['lodge', 2690, 1170, 55],
          ['rest-bay', 2830, 1245, 23],
          // The former loose gear/training props and two partial rail lengths
          // cluttered this small yard. Existing surrounding farm equipment,
          // shelter and Crown standard already communicate its occupation.
        ];
        const chosen = alternatives.find(([dx, dy]) =>
          layouts.slice(0, 2).every(([, x, y, radius]) => clean(point(x + dx, y + dy), radius)),
        );
        const audit = { dryPond: true, constructed: false, skipped: [], offsets: chosen || null };
        // The plot belongs to saved players and existing residents first.
        // An occupied custom parcel must not be bulldozed to paint a homestead.
        if (!chosen) {
          z.greenwoodHomesteadAudit = {
            ...audit,
            reason: 'owned, road or actor plot needs inspection',
          };
          z.greenwoodHomesteadVersion = 1;
          return;
        }
        const [dx, dy] = chosen;
        const placements = layouts.filter(
          ([kind, x, y, r], index) => index < 2 || clean(point(x + dx, y + dy), r),
        );
        // Remove only replaceable natural scatter from the immediate shelter
        // footprints. No paid object, Quest NPC, beast or existing pasture asset.
        const cleared = placements.filter(([kind]) => kind === 'lodge' || kind === 'rest-bay');
        z.props = z.props.filter(
          (p) =>
            !(
              p.greenwoodNature &&
              cleared.some(
                ([, x, y, r]) => distance(p, point(x + dx, y + dy)) < r * scale + 60 * scale,
              )
            ),
        );
        for (const [kind, x, y, radius] of placements) {
          const blocking = kind === 'lodge' || kind === 'rest-bay';
          z.props.push({
            id: 'greenwood-thorn-homestead-' + kind,
            ...point(x + dx, y + dy),
            structure: 'thorn-homestead-' + kind,
            greenwoodFacility: 'thorn-' + kind,
            greenwoodDistrict: 'thorn-personal-homestead',
            greenwoodAuthored: true,
            r: blocking ? radius * scale : 0,
            decorative: !blocking,
            roadBlocker: blocking,
          });
        }
        audit.constructed = true;
        audit.skipped = layouts
          .filter(([name]) => !placements.some(([kind]) => name === kind))
          .map(([name]) => name);
        z.greenwoodHomesteadAudit = audit;
        z.greenwoodHomesteadVersion = 1;
      }
      greenwoodOwnerCompoundFinish(z) {
        if (z.id === 'vale' && z.greenwoodDepartureClearanceVersion !== 2) {
          const layout = R.greenwoodLayout;
          const end = point(wagonExit.map((value) => value * layout.scale));
          z.props = z.props.filter((p) =>
            !p.greenwoodNature || p.owned || p.playerOwned || p.custom ||
            distanceToRoadSegment(p, layout.anchors.wagon, end) > 105 * layout.scale,
          );
          z.greenwoodDepartureClearanceVersion = 2;
        }
        if (z.id === 'vale' && z.greenwoodOwnerHomesteadLayoutVersion !== 1) {
          const bay = z.props.find((p) => p.id === 'greenwood-thorn-homestead-rest-bay');
          const lodge = z.props.find((p) => p.id === 'greenwood-thorn-homestead-lodge');
          if (bay && lodge && !bay.owned && !bay.playerOwned && !bay.custom) {
            const sc = R.greenwoodLayout.scale;
            const at = { x: lodge.x + 110 * sc, y: lodge.y + 220 * sc };
            if (
              !this.blocked(at.x, at.y, 'vale', bay.r || 23, true) &&
              this.distanceToRoad(z, at) > 65 * sc &&
              !z.buildings.some((p) => distance(p, at) < 100 * sc)
            )
              Object.assign(bay, at);
          }
          z.greenwoodOwnerHomesteadLayoutVersion = 1;
        }
        // Recompose Scornfang's *existing* loose records/store props beside
        // the farm loading apron. Keep exact IDs and never move player property.
        // This is intentionally independent of the already-completed fort pass,
        // so old version-4 saves also receive the modest visual arrangement.
        if (z.id === 'vale' && z.greenwoodTreasuryYardLayoutVersion !== 1) {
          const center = R.greenwoodLayout.anchors.treasury;
          const moves = [
            ['stronghold-treasury-yard-prop-2', -110, 73],
            ['stronghold-treasury-yard-prop-3', -143, 84],
          ];
          const grouped = [];
          const skipped = [];
          for (const [id, dx, dy] of moves) {
            const p = z.props.find((q) => q.id === id);
            if (!p || p.playerOwned || p.owned || p.custom) {
              skipped.push(id);
              continue;
            }
            const at = { x: center.x + dx, y: center.y + dy };
            if (
              this.blocked(at.x, at.y, 'vale', p.r || 0, true) ||
              this.distanceToRoad(z, at) < 45 ||
              z.buildings.some((b) => distance(b, at) < 85) ||
              z.npcs.some((n) => distance(n.servicePoint || n, at) < 65) ||
              z.props.some(
                (q) =>
                  q !== p &&
                  !q.greenwoodWall &&
                  !q.greenwoodNature &&
                  distance(q, at) < (q.r || 0) + (p.r || 0) + 24,
              )
            ) {
              skipped.push(id);
              continue;
            }
            Object.assign(p, at);
            grouped.push(id);
          }
          z.greenwoodTreasuryYardLayoutAudit = { grouped, skipped };
          z.greenwoodTreasuryYardLayoutVersion = 1;
        }
        // Cosmetic-only correction for existing v4 campaigns: remove exactly
        // the four redundant authored homestead decorations. Preserve paid,
        // custom and player-owned objects even if they reuse one of these IDs.
        if (z.id === 'vale' && z.greenwoodHomesteadPresentationVersion !== 1 &&
            z.greenwoodRedesignScene === R.greenwoodLayout?.sceneVersion) {
          const obsolete = new Set([
            'greenwood-thorn-homestead-gear',
            'greenwood-thorn-homestead-training',
            'greenwood-thorn-homestead-rear-rail',
            'greenwood-thorn-homestead-east-rail',
          ]);
          z.props = z.props.filter((p) =>
            !obsolete.has(p.id) || p.playerOwned || p.owned || p.custom);
          z.greenwoodHomesteadPresentationVersion = 1;
        }
        if (
          z.id !== 'vale' ||
          z.greenwoodOwnerCompoundVersion === 2 ||
          z.greenwoodRedesignScene !== R.greenwoodLayout?.sceneVersion
        )
          return;
        const sc = R.greenwoodLayout.scale,
          center = R.greenwoodLayout.anchors.goblin;
        const audit = { shelters: [], standard: false };
        // Joined endpoints transform identically; east gate stays in place.
        if (z.greenwoodOwnerCompoundVersion !== 1)
          for (const wall of z.props.filter(
            (p) => p.stronghold === 'goblin-road-fort' && p.greenwoodWall,
          )) {
            for (const key of ['a', 'b']) {
              const p = wall.greenwoodWall[key],
                dx = p.x - center.x,
                dy = p.y - center.y;
              p.x = center.x + dx * (dx < 0 ? 1.15 : 1);
              p.y = center.y + dy * (dy < 0 ? 1.3 : 1.08);
            }
            wall.x = (wall.greenwoodWall.a.x + wall.greenwoodWall.b.x) / 2;
            wall.y = (wall.greenwoodWall.a.y + wall.greenwoodWall.b.y) / 2;
          }
        for (const [index, dx, dy] of [
          [0, -115, -120],
          [1, 85, -120],
        ]) {
          const p = z.props.find((p) => p.id === 'stronghold-goblin-road-fort-prop-' + index);
          if (!p || p.owned || p.playerOwned || p.custom) continue;
          Object.assign(p, {
            x: center.x + dx * sc,
            y: center.y + dy * sc,
            structure: 'lean-to',
            visualScale: 1.8,
            greenwoodGoblinShelter: true,
          });
          audit.shelters.push(p.id);
        }
        // Real existing outdoor trap resolver, two avoidable defended flanks.
        // The east gate itself remains a clear entry lane.
        z.ownerDefensiveTraps = (z.ownerDefensiveTraps || []).filter(
          (t) => t.owner !== 'goblin-road-fort',
        );
        for (const [j, dy] of [-105, 115].entries()) {
          const at = { x: center.x + 260 * sc, y: center.y + dy * sc };
          if (
            this.blocked(at.x, at.y, 'vale', 45, true) ||
            this.distanceToRoad(z, at) < 70 * sc ||
            z.nodes.some((p) => distance(p, at) < 100 * sc)
          )
            continue;
          z.ownerDefensiveTraps.push({
            ...at,
            kind: 'spikes',
            index: 3100 + j,
            owner: 'goblin-road-fort',
          });
        }
        const lodge = z.props.find((p) => p.id === 'greenwood-thorn-homestead-lodge');
        if (lodge && !lodge.owned && !lodge.playerOwned && !lodge.custom) {
          // A proportionate solid footprint; reserve former loading apron.
          lodge.r = 40 * sc;
          const id = 'greenwood-thorn-homestead-standard';
          const at = { x: lodge.x - 90 * sc, y: lodge.y + 105 * sc };
          if (
            !z.props.some((p) => p.id === id) &&
            !this.blocked(at.x, at.y, 'vale', 12, true) &&
            !z.buildings.some((p) => distance(p, at) < 100 * sc)
          ) {
            z.props.push({
              id,
              ...at,
              r: 0,
              decorative: true,
              structure: 'crown-banner',
              greenwoodAuthored: true,
              greenwoodDistrict: 'thorn-personal-homestead',
            });
            audit.standard = true;
          }
        }
        // Authored civic anchors reuse existing lamps where their light covers
        // the same public role; rejected points never masquerade as placements.
        audit.publicLights = [];
        for (const [key, x, y] of [
          ['square', 650, 600],
          ['market', 810, 730],
          ['village-south', 650, 1400],
          ['hamlet', 550, 1750],
          ['freight-bridge', 1470, 990],
        ]) {
          const anchor = { x: x * sc, y: y * sc };
          const existing = z.props.find(
            (p) =>
              ['roadside-lantern', 'grave-lamp'].includes(p.structure) &&
              distance(p, anchor) < 130 * sc,
          );
          const service = z.npcs.find(
            (p) =>
              ['supplier', 'recruiter', 'quests'].includes(p.kind) &&
              distance(p, anchor) < 150 * sc,
          );
          if (!existing && service && key === 'market') {
            audit.publicLights.push({ key, id: service.id, status: 'existing-mounted-work-lamp' });
            continue;
          }
          if (existing) {
            audit.publicLights.push({ key, id: existing.id, status: 'existing' });
            continue;
          }
          let at = null;
          for (const [dx, dy] of [
            [60, 45],
            [-60, 45],
            [90, -45],
            [-90, -45],
            [120, 100],
            [-120, 100],
          ]) {
            const candidate = { x: anchor.x + dx * sc, y: anchor.y + dy * sc };
            if (
              this.blocked(candidate.x, candidate.y, 'vale', 15, true) ||
              this.distanceToRoad(z, candidate) < 75 * sc ||
              z.buildings.some((p) => distance(p, candidate) < 100 * sc) ||
              z.npcs.some((p) => distance(p.servicePoint || p, candidate) < 60 * sc) ||
              z.nodes.some((p) => distance(p, candidate) < 55 * sc)
            )
              continue;
            at = candidate;
            break;
          }
          const id = 'greenwood-owner-public-light-' + key;
          if (at)
            z.props.push({
              id,
              ...at,
              r: 0,
              decorative: true,
              structure: 'roadside-lantern',
              greenwoodAuthored: true,
              greenwoodPublicLight: true,
            });
          audit.publicLights.push({
            key,
            id: at ? id : null,
            status: at ? 'placed' : 'unresolved',
          });
        }
        // Expanded roof footprints must remain readable; remove only generated
        // replaceable trees already intruding into the new shelter yard.
        const roofs = z.props.filter((p) => p.greenwoodGoblinShelter);
        z.props = z.props.filter(
          (p) =>
            !(
              p.greenwoodNature &&
              p.greenwoodNature === 'tree' &&
              roofs.some((q) => distance(p, q) < 100 * sc)
            ),
        );
        // Replace the array so cached fort geometry observes changed walls.
        z.props = z.props.slice();
        z.greenwoodOwnerCompoundAudit = audit;
        z.greenwoodOwnerCompoundVersion = 2;
      }
      // GV-679 is an additive, nonblocking scene overlay. Never re-run the
      // layout's destructive scene generator or its enemy/home corrections to
      // deliver cosmetic refinements to an existing v4 campaign.
      greenwoodRefinementScene(z) {
        this.greenwoodHomesteadScene(z);
        this.greenwoodOwnerCompoundFinish(z);
        if (
          z.id !== 'vale' ||
          R.greenwoodLayout?.version !== 2 ||
          z.greenwoodRefinementVersion === 1 ||
          z.greenwoodRedesignScene !== R.greenwoodLayout.sceneVersion
        )
          return;
        const scale = R.greenwoodLayout.scale;
        const cards = [
          ['millhaven-poultry', 'poultry-yard', 520, 1170, 'working household yard'],
          ['millhaven-flowers', 'wildflowers', 470, 1140, 'dry domestic verge'],
          ['hamlet-pen', 'animal-pen', 175, 2375, 'sheep / fodder smallhold'],
          ['orchard-flowers', 'wildflowers', 1035, 2380, 'cultivated dry margin'],
          ['pond-reeds-west', 'reeds', 770, 1210, 'slow pond shoreline'],
          ['pond-reeds-east', 'reeds', 1035, 1200, 'slow pond shoreline'],
          ['den-thorn-bed', 'thorn-bed', 1190, 3080, 'sheltered scout den edge'],
        ];
        const audit = [];
        for (const [key, structure, x, y, reason] of cards) {
          const id = 'greenwood-refinement-' + key;
          const point = { x: x * scale, y: y * scale };
          if (z.props.some((p) => p.id === id)) {
            audit.push({ id, placed: true, reason: 'existing candidate retained' });
            continue;
          }
          const conflict =
            this.blocked(point.x, point.y, 'vale', 0, true) ||
            this.distanceToRoad(z, point) < 45 ||
            this.distanceToRoad({ roads: z.footpaths || [] }, point) < 35 ||
            z.buildings.some((b) => distance(b, point) < 135) ||
            z.props.some(
              (p) => (p.owned || p.playerOwned || p.custom) && distance(p, point) < 85,
            ) ||
            z.npcs.some((n) => distance(n.servicePoint || n, point) < 65) ||
            z.nodes.some((n) => distance(n, point) < 35) ||
            z.enemies.some((e) => e.hp > 0 && distance(e.home || e, point) < 60);
          if (conflict) {
            audit.push({
              id,
              placed: false,
              reason: 'protected road, water, owner, service or actor clearance',
            });
            continue;
          }
          z.props.push({
            id,
            structure,
            ...point,
            r: 0,
            decorative: true,
            greenwoodAuthored: true,
            greenwoodRefinement: 1,
          });
          audit.push({ id, placed: true, reason });
        }
        z.greenwoodRefinementAudit = audit;
        z.greenwoodRefinementVersion = 1;
      }
      // Non-destructive, versioned landscape composition: never replay the
      // original scene-5 generator on an established v4 game. Keep stable
      // gameplay/owner IDs and place only bounded, static regional decoration.
      greenwoodCompositionFinish(z) {
        const cfg = R.greenwoodLayout;
        if (
          z.id !== 'vale' ||
          cfg?.version !== 2 ||
          z.greenwoodRedesignScene !== cfg.sceneVersion ||
          z.greenwoodCompositionVersion === 1
        )
          return;
        const scale = cfg.scale;
        const at = (x, y) => ({ x: x * scale, y: y * scale });
        const near = (a, b) => distance(a, b);
        const audit = [];
        // Road/bridge topology and physical deck spans are independently
        // owned by the dedicated Greenwood infrastructure PR #824.
        // This scenery pass observes routes but never edits their geometry.
        // Preserve all 17 #824 canonical corridor indices. The mill adds
        // exactly one farm service spur and one narrow dry-side door footpath.
        const routes = z.greenwoodRoutes || [],
          lane = cfg.millServiceLane || [],
          door = cfg.millDoorFootpath || [],
          matches = (candidate, expected) =>
            candidate?.points?.length === expected.length &&
            candidate.points.every((point,j)=>distance(point,expected[j])<0.01),
          includesMillPair = routes.length === 19 &&
            z.greenwoodWatermillVersion === 2 &&
            routes[17]?.kind === 'farm' && matches(routes[17],lane) &&
            routes[18]?.kind === 'path' && matches(routes[18],door);
        if (![16,17].includes(routes.length) && !includesMillPair) return;
        const change = (id, expected, target, detail = {}) => {
          const p = z.props.find((item) => item.id === id);
          if (!p || p.structure !== expected || p.owned || p.playerOwned || p.custom) {
            audit.push({ id, placed: false, reason: 'missing, changed or owned scene object' });
            return;
          }
          if (target) {
            const desired = at(...target);
            if (
              this.blocked(desired.x, desired.y, 'vale', 4, true) ||
              this.distanceToRoad(z, desired) < (detail.greenwoodField ? 125 : 55) ||
              z.buildings.some((b) => near(b, desired) < 130)
            ) {
              audit.push({
                id,
                placed: false,
                reason: 'target footprint conflicts; original retained',
              });
              return;
            }
            Object.assign(p, desired);
          }
          Object.assign(p, detail);
          audit.push({ id, placed: true, reason: 'existing scene identity retained' });
        };
        // The tiny shared garden/furrow icon is now an intentional household
        // bed or a multi-row rural field, without resizing other regions.
        for (const id of [
          'greenwood-homes-1',
          'greenwood-homes-2',
          'greenwood-homes-4',
          'greenwood-hamlet-2',
        ])
          change(id, 'garden', null, { greenwoodKitchen: true });
        for (const id of ['greenwood-homes-6', 'greenwood-homes-7'])
          change(id, 'furrow-plot', null, { greenwoodField: true });
        change('greenwood-orchard-6', 'furrow-plot', [510, 2080], { greenwoodField: true });
        change('greenwood-refinement-den-thorn-bed', 'thorn-bed', [875, 3070], {
          greenwoodNest: true,
        });
        // Move the entire isolated pond flock to the Hamlet's smallhold, not
        // one animal away from its feed. Avoid the bank and forest occlusion.
        change('greenwood-pasture-0', 'pasture-sheep', [350, 2460]);
        change('greenwood-pasture-1', 'feed-trough', [430, 2500]);
        change('greenwood-pasture-2', 'hay-rick', [250, 2510]);
        const orchard = z.npcs.find((n) => n.id === 'orchard');
        if (orchard) {
          const positions = [
            [1030, 2300],
            [1070, 2360],
            [1040, 2390],
          ];
          const chosen = positions
            .map(([x, y]) => at(x, y))
            .find(
              (p) =>
                !this.blocked(p.x, p.y, 'vale', 14, true) &&
                this.distanceToRoad(z, p) > 88 &&
                this.distanceToRoad({ roads: z.footpaths }, p) > 45 &&
                !z.buildings.some((b) => near(b, p) < 130),
            );
          if (chosen) Object.assign(orchard, chosen);
          audit.push({
            id: 'orchard',
            placed: !!chosen,
            reason: chosen ? 'off-road planted site' : 'no legal marker location',
          });
        }
        const candidates = [
          ['fruit', 510, 1835],
          ['fruit', 820, 1845],
          ['fruit', 425, 2490],
          ['fruit', 760, 2380],
          ['fruit', 1050, 2410],
          ['fruit', 1090, 2110],
          ['fruit', 330, 1930],
          ['fruit', 920, 2570],
          ['fruit', 950, 1940],
          ['fruit', 1180, 2300],
          ['fruit', 670, 2550],
          ['fruit', 1100, 2600],
          ['flowers', 490, 980],
          ['flowers', 730, 1150],
          ['flowers', 350, 1440],
          ['flowers', 470, 1590],
          ['flowers', 1050, 1010],
          ['flowers', 300, 1880],
          ['flowers', 920, 2430],
          ['flowers', 1070, 2630],
          ['flowers', 440, 2700],
          ['flowers', 2210, 640],
          ['flowers', 2600, 790],
          ['flowers', 2900, 1700],
          ['flowers', 2060, 2020],
          ['flowers', 2560, 2880],
          ['flowers', 831, 937],
          ['flowers', 1140, 800],
          ['flowers', 340, 740],
          ['flowers', 2320, 2120],
          ['bush', 1120, 1100],
          ['bush', 420, 1720],
          ['bush', 1130, 2700],
          ['bush', 2440, 650],
          ['bush', 2850, 1800],
          ['bush', 530, 2750],
        ];
        let fruit = 0;
        for (const [i, [kind, x, y]] of candidates.entries()) {
          const id = 'greenwood-composition-' + kind + '-' + i;
          if (z.props.some((p) => p.id === id)) continue;
          const p = at(x, y),
            isTree = kind === 'fruit';
          const limit = isTree ? 110 : kind === 'bush' ? 72 : 46;
          const inUse =
            this.blocked(p.x, p.y, 'vale', isTree ? 18 : 0, true) ||
            this.distanceToRoad(z, p) < limit ||
            this.distanceToRoad({ roads: z.footpaths }, p) < (isTree ? 70 : 28) ||
            z.buildings.some((b) => near(b, p) < (isTree ? 175 : 130)) ||
            z.npcs.some((n) => near(n.servicePoint || n, p) < (isTree ? 100 : 65)) ||
            z.nodes.some((n) => near(n, p) < (isTree ? 65 : 32)) ||
            z.props.some(
              (q) =>
                (q.owned || q.playerOwned || q.custom || q.roadBlocker) &&
                near(q, p) < (isTree ? 155 : 85),
            ) ||
            (isTree &&
              z.props.some(
                (q) =>
                  (q.structure === 'fruit-tree' || q.greenwoodNature === 'tree') &&
                  near(q, p) < 105,
              ));
          if (inUse || z.props.length >= 390) {
            audit.push({
              id,
              placed: false,
              reason: inUse ? 'protected clearance' : 'prop budget',
            });
            continue;
          }
          z.props.push({
            id,
            structure: isTree ? 'fruit-tree' : kind === 'flowers' ? 'wildflowers' : 'bush',
            ...p,
            r: 0,
            decorative: true,
            greenwoodAuthored: true,
            greenwoodComposition: 1,
          });
          if (isTree) fruit++;
          audit.push({ id, placed: true, reason: 'land-use-aware placement' });
        }
        z.greenwoodCompositionAudit = audit;
        z.greenwoodCompositionFruitCount = fruit;
        z.greenwoodCompositionVersion = 1;
      }
      greenwoodRedesignMigrate(z) {
        const cfg = R.greenwoodLayout;
        if (z.id !== 'vale' || cfg?.version !== 2 || z.greenwoodSourceVersion === 2) return;
        // Keep the input export untouched (restore cloned it). Normalize only
        // expanded coordinates, then map complete saved entities to the new basin.
        const expanded = z.greenwoodSourceVersion === 1 && z.greenwoodRollbackVersion !== 1;
        const oldProjection = (
          typeof PrototypeGreenwood !== 'undefined' ? PrototypeGreenwood : require('./greenwood.js')
        ).projection(3200);
        const inverse = (n, f) => {
          let lo = -500,
            hi = 5000;
          for (let j = 0; j < 48; j++) {
            const m = (lo + hi) / 2;
            if (f(m) < n) lo = m;
            else hi = m;
          }
          return (lo + hi) / 2;
        };
        const seen = new Set(),
          groupKey = (p) =>
            p.stronghold === 'goblin-road-fort' || p.habitat === 'goblin-road-camp'
              ? 'goblin'
              : p.stronghold === 'skeleton-watch'
                ? 'watch'
                : null;
        const move = (p, key) => {
          if (!p || seen.has(p) || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
          seen.add(p);
          key = key || groupKey(p);
          let original = { x: p.x, y: p.y };
          if (expanded) {
            if (key) {
              const old = cfg.legacy[key],
                src = oldProjection.point(key === 'goblin' ? { x: 400, y: 1550 } : old);
              original = { x: p.x - src.x + old.x, y: p.y - src.y + old.y };
            } else
              original = { x: inverse(p.x, oldProjection.x), y: inverse(p.y, oldProjection.y) };
          }
          if (key) {
            const a = cfg.anchors[key],
              b = cfg.legacy[key];
            Object.assign(p, { x: original.x + a.x - b.x, y: original.y + a.y - b.y });
          } else Object.assign(p, cfg.map(original));
          if (p.home) move(p.home, key);
          if (p.servicePoint) move(p.servicePoint, key);
          if (p.order && Number.isFinite(p.order.x)) move(p.order, key);
          // Expanded saves keep breadcrumbs in expanded coordinates. The old
          // rollback did not convert these, and later play could replace some
          // with 2700 coordinates: that mixed history cannot be safely inferred.
          // Let native delivery replan only that route; retain order/cargo/costs.
          if (z.greenwoodRollbackVersion === 1 && p.order?.journey) delete p.order.journey;
          else for (const step of p.order?.journey?.points || []) move(step, key);
          for (const k of ['path', 'pathTarget', 'idleWanderTarget']) delete p[k];
        };
        for (const p of [...z.props, ...z.npcs, ...z.enemies, ...z.nodes, ...z.buildings]) move(p);
        for (const m of z.minis || []) {
          move(m);
          move(m.center);
        }
        if (z.thornArrival) {
          move(z.thornArrival.boss, 'den');
          move(z.thornArrival.captive, 'den');
        }
        for (const p of this.s.loot || []) if (p.zone === 'vale') move(p);
        for (const p of Object.values(this.s.pending || {})) if (p.zone === 'vale') move(p.base);
        if (this.s.refugeSite?.zone === 'vale') move(this.s.refugeSite);
        if (this.s.zone === 'vale') for (const p of [this.hero, ...this.s.party]) move(p);
        z.greenwoodSourceVersion = 2;
        delete z.greenwoodRedesignScene;
        z.roads = [];
        z.footpaths = [];
        // Terrain-only correction precedes restore's prune. Owned buildings
        // remain present even when their preferred translated plot needs repair.
        const previous = this.s.zone;
        this.s.zone = 'vale';
        try {
          z.greenwoodMigrationUnresolved = [];
          for (const p of [...z.props, ...z.buildings, ...z.nodes, ...z.npcs, ...z.enemies]) {
            if (!this.blocked(p.x, p.y, 'vale', p.r || 15, true)) continue;
            let found = null;
            for (let r = 35; r <= 700 && !found; r += 35)
              for (let j = 0; j < 32; j++) {
                const a = (j * Math.PI) / 16,
                  q = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
                if (
                  !this.blocked(q.x, q.y, 'vale', p.r || 15, true) &&
                  !z.buildings.some((b) => b !== p && distance(b, q) < 180)
                ) {
                  found = q;
                  break;
                }
              }
            if (found) Object.assign(p, found);
            else z.greenwoodMigrationUnresolved.push(p.id);
          }
        } finally {
          this.s.zone = previous;
        }
      }
      // Independent route/bridge version: existing v4 saves must never replay
      // greenwoodRedesignFinish's destructive scenery and placement passes.
      greenwoodRoadBridgeFinish(z) {
        const cfg = R.greenwoodLayout;
        if (
          z.id !== 'vale' ||
          cfg?.version !== 2 ||
          z.greenwoodRedesignScene !== cfg.sceneVersion ||
          z.greenwoodRoadBridgeVersion === 1
        )
          return;
        const scale = cfg.scale;
        // R07's eastern bank path must leave the south bridge straight before
        // turning toward Skeleton Watch. R08 must not double-paint 200 units
        // of the main cart line before reaching its own Treasury junction.
        // Find the old geometry itself, not its position in the route array.
        // The freight-depot apron added on main changes those positions; old
        // scene-5 v4 saves can legitimately have either 16 or 17 corridors.
        const replacePoints = (expected, newPoints) => {
          const matches = (p, x, y) =>
            Number.isFinite(p?.x) &&
            Number.isFinite(p?.y) &&
            Math.abs(p.x - x * scale) < 0.01 &&
            Math.abs(p.y - y * scale) < 0.01;
          const matchesOld = (points) => expected.every(([j, x, y]) => matches(points?.[j], x, y));
          const route = z.greenwoodRoutes?.find((r) => r.kind === 'path' && matchesOld(r.points));
          const pathIndex = z.footpaths?.findIndex(matchesOld) ?? -1;
          if (!route || pathIndex < 0) return false;
          const points = newPoints.map(([x, y]) => ({ x: x * scale, y: y * scale }));
          z.footpaths[pathIndex] = points;
          route.points = points;
          return true;
        };
        // The farm cart lane ends on solid ground just before the south
        // crossing. A short pedestrian approach takes over from there: carts
        // should not visually continue across this deliberately timber footbridge.
        const farm = z.roads?.[1];
        if (
          farm?.length === 7 &&
          Math.abs(farm.at(-1).x - 1740 * scale) < 0.01 &&
          Math.abs(farm.at(-1).y - 2280 * scale) < 0.01
        ) {
          const adjusted = [...farm.slice(0, -1), { x: 1560 * scale, y: 2280 * scale }];
          z.roads[1] = adjusted;
          if (z.greenwoodRoutes?.[1]?.kind === 'farm') z.greenwoodRoutes[1].points = adjusted;
        }
        replacePoints(
          [
            [0, 1740, 2280],
            [1, 2150, 2350],
          ],
          [
            [1560, 2280],
            [1740, 2280],
            [1950, 2280],
            [2150, 2350],
            [2300, 2220],
            [2670, 2220],
          ],
        );
        replacePoints(
          [
            [0, 2070, 1000],
            [1, 1870, 1000],
          ],
          [
            [1870, 1000],
            [1870, 1250],
            [2120, 1250],
          ],
        );
        z.greenwoodRoadKinds = z.greenwoodRoutes
          ?.filter((r) => r.kind !== 'path')
          .map((r) => r.kind) || ['cart', 'farm', 'farm', 'farm'];

        // Crossing width metadata, collision gap and illustrated deck now
        // describe one physical width. Existing art IDs and discoveries stay.
        if (Array.isArray(z.bridgeApproaches))
          z.bridgeApproaches.forEach((bridge, j) => {
            bridge.width = j === 0 ? 100 : 80;
          });

        // A save can place a traveling actor near the *old* broad bridge
        // edge. Move only an actor stranded by the newly narrower water gap,
        // into the same crossing at its centerline; do not teleport residents,
        // loot, work orders, or owned buildings across the river.
        const affected = [];
        const gaps = R.barriers[0].gaps;
        const actors = [
          ...z.enemies.filter((p) => p.hp > 0),
          ...(this.s.zone === 'vale' ? [this.hero, ...this.s.party] : []),
        ];
        for (const p of actors) {
          if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
          for (const [lo, hi] of gaps) {
            const center = (lo + hi) / 2;
            const [left, right] = riverBanks(center, cfg.size);
            if (
              Math.abs(p.y - center) > 90 ||
              p.x < left - 18 ||
              p.x > right + 18 ||
              !this.blocked(p.x, p.y, 'vale', p.r || 12, true)
            )
              continue;
            if (!this.blocked(p.x, center, 'vale', p.r || 12, true)) {
              p.y = center;
              for (const key of ['path', 'pathTarget', 'idleWanderTarget']) delete p[key];
              affected.push(p.id || 'hero');
            }
            break;
          }
        }
        z.greenwoodRoadBridgeAudit = { snappedActors: affected };
        z.greenwoodRoadBridgeVersion = 1;
      }
      greenwoodRedesignFinish(z) {
        const cfg = R.greenwoodLayout;
        if (z.id !== 'vale' || cfg?.version !== 2 || z.greenwoodRedesignScene === cfg.sceneVersion)
          return;
        const a = cfg.anchors,
          s = cfg.scale,
          q = (p) => ({ x: p[0] * s, y: p[1] * s });
        const previous = this.s.zone;
        this.s.zone = 'vale';
        try {
          const routes = [
            [
              'cart',
              [
                [250, 600],
                [650, 600],
                [1000, 650],
                [1330, 1000],
                [1670, 1000],
                [2070, 1000],
                [2320, 900],
                [2480, 650],
                plan.wagon,
              ],
            ],
            [
              'farm',
              [
                [650, 600],
                [650, 1050],
                [650, 1550],
                [550, 1750],
                [780, 2100],
                [1300, 2280],
                [1740, 2280],
              ],
            ],
            [
              'farm',
              [
                [650, 1550],
                [940, 1660],
                [1200, 1660],
              ],
            ],
            [
              'farm',
              [[2320, 900], [2500, 1350], [2420, 1690], [2240, 1980], [2240, 2510], [2500, 2660], plan.crypt],
            ],
            [
              'path',
              [
                [550, 1750],
                [250, 2100],
                [650, 2450],
                [650, 2640],
                [750, 2850],
                [920, 2880],
                [1080, 2510],
                [1300, 2280],
              ],
            ],
            ['path', [[650, 2640], [550, 2820], plan.goblin]],
            // Short off-road freight apron from the existing Crypt approach.
            ['path', [[2500, 2660], plan.cache]],
            [
              'path',
              [
                [1740, 2280],
                [2150, 2350],
                [2300, 2220],
                [2670, 2220],
              ],
            ],
            [
              'path',
              [
                [2070, 1000],
                [1870, 1000],
                [1870, 1250],
                [2120, 1250],
              ],
            ],
            [
              'path',
              [
                [250, 600],
                [75, 520],
                [75, 180],
                [450, 110],
                [1000, 110],
                [1590, 480],
                [1590, 750],
                [1430, 990],
                [1330, 1000],
              ],
            ],
            [
              'path',
              [
                plan.wagon,
                [3030, 620],
                [3020, 1020],
                [3030, 1480],
                [2920, 1570],
                [2520, 1570],
                [2500, 1350],
              ],
            ],
            [
              'path',
              [
                [460, 480],
                [460, 600],
              ],
            ],
            [
              'path',
              [
                [400, 710],
                [400, 600],
              ],
            ],
            [
              'path',
              [
                [810, 730],
                [810, 623],
              ],
            ],
            [
              'path',
              [
                [780, 470],
                [780, 619],
              ],
            ],
            [
              'path',
              [
                [405, 1660],
                [595, 1660],
              ],
            ],
            [
              'path',
              [
                [1040, 1530],
                [1040, 1660],
              ],
            ],
          ].map(([kind, points]) => ({ kind, points: points.map(q) }));
          z.greenwoodRoutes = routes;
          z.roads = routes.filter((r) => r.kind !== 'path').map((r) => r.points);
          z.footpaths = routes.filter((r) => r.kind === 'path').map((r) => r.points);
          z.bridgeApproaches = [
            ['north', 90],
            ['south', 65],
          ].map(([key, width]) => {
            const [lo, hi] = riverBanks(a[key].y, cfg.size);
            return {
              west: { x: lo - 100, y: a[key].y },
              east: { x: hi + 100, y: a[key].y },
              width,
            };
          });
          const npcPositions = {
            supplier: [400, 710],
            recruiter: [810, 730],
            board: [780, 470],
            rest: [425, 380],
            minor: [370, 1560],
            outbound: plan.wagon,
            entrance: plan.crypt,
            'bridge-north': plan.north,
            'bridge-south': plan.south,
            orchard: plan.orchard,
            'den-ruins': plan.cellars,
            'mill-pond': [1040, 1530],
            cache: plan.cache,
            'goblin-camp': plan.goblin,
            'supply-entrance': plan.treasury,
            'mini-field-thorn': [920, 2880],
          };
          for (const n of z.npcs) {
            if (npcPositions[n.id]) Object.assign(n, q(npcPositions[n.id]));
            if (n.id === 'orchard') n.name = 'Orchard expansion';
            if (n.id === 'rest' || n.id === 'minor') n.servicePoint = { x: n.x + 35, y: n.y + 100 };
            if (n.id.startsWith('thorn-trailhead-')) {
              const p = R.thornPatrol.route[Number(n.id.split('-').at(-1))];
              if (p) Object.assign(n, point(p));
            }
          }
          // Prototype scenery is replaceable. Retain actual user-owned objects;
          // paid/discovered/defeated state and construction live in their owners.
          // Do not scatter the old decoration IDs over the new geography.
          z.props = z.props.filter((p) => p.playerOwned || p.owned || p.custom);
          const audit = [];
          const put = (id, structure, p, extra = {}) => {
            const e = {
              id,
              structure,
              ...q(p),
              r: 0,
              decorative: true,
              greenwoodAuthored: true,
              ...extra,
            };
            z.props.push(e);
            return e;
          };
          const house = (id, kind, p) =>
            put(id, kind, p, { r: 38, decorative: false, roadBlocker: true });
          for (const [id, kind, p] of [
            ['settlement-major-0', 'vale-cottage', [425, 380]],
            ['settlement-major-1', 'vale-cottage', [200, 390]],
            ['settlement-major-2', 'vale-workshop', [1100, 360]],
            ['settlement-major-3', 'vale-cottage', [250, 940]],
            ['settlement-major-4', 'vale-cottage', [380, 1180]],
            ['settlement-major-5', 'vale-cottage', [905, 420]],
            ['settlement-major-6', 'vale-workshop', [1416, 604]],
            ['settlement-major-7', 'vale-cottage', [850, 260]],
            ['settlement-minor-0', 'vale-cottage', [370, 1560]],
            ['settlement-minor-1', 'vale-cottage', [170, 1840]],
            ['settlement-minor-2', 'vale-cottage', [420, 2070]],
            ['settlement-minor-3', 'vale-workshop', [1000, 1920]],
          ])
            house(id, kind, p);
          // Scene cards reserve a small working group of props at authored
          // positions, including recognizable production and service fronts.
          const scenes = {
            civic: [
              ['market', 360, 800],
              ['well', 780, 900],
              ['ration', 700, 420],
              ['roadside-lantern', 650, 500],
            ],
            carpenter: [
              ['woodpile', 1130, 444],
              ['tool-rack', 1032, 434],
              ['cart', 985, 555],
            ],
            homes: [
              ['laundry', 130, 900],
              ['garden', 190, 1070],
              ['garden', 490, 1080],
              ['barrel', 1100, 1292],
              ['garden', 160, 330],
              ['woodpile', 1145, 300],
              ['furrow-plot', 230, 1300],
              ['furrow-plot', 340, 1300],
              ['farm-tool-rack', 400, 1370],
            ],
            hamlet: [
              ['well', 780, 1710],
              ['laundry', 160, 1700],
              ['garden', 180, 2000],
              ['farm-tool-rack', 500, 1500],
              ['hay-rick', 220, 2240],
              ['pasture-sheep', 200, 2330],
              ['feed-trough', 330, 2280],
            ],
            orchard: [
              ['fruit-tree', 620, 2140],
              ['fruit-tree', 680, 2300],
              ['fruit-tree', 850, 2240],
              ['fruit-tree', 880, 2010],
              ['sapling', 750, 1900],
              ['sapling', 900, 1820],
              ['furrow-plot', 1130, 1870],
              ['drying-rack', 960, 2330],
              ['farm-tool-rack', 600, 1960],
              ['crate', 1280, 2140],
            ],
            mill: [
              ['cart', 1340, 1780],
              ['supply-stack', 1350, 1640],
              ['barrel', 1310, 1500],
            ],
            wagon: [
              ['cart', 2790, 260],
              ['barrel', 2970, 380],
              ['crate', 3030, 290],
            ],
            cache: [
              ['cart', 2515, 2570],
              ['supply-stack', 2670, 2570],
              ['scribe-desk', 2600, 2500],
              ['stacked-lumber', 2690, 2660],
            ],
            estate: [
              // A working west-side staging yard and active east-wing roof crew,
              // leaving the approach to the actual doorway visibly open.
              ['estate-scaffold', 2970, 2830],
              ['stacked-lumber', 2740, 3080],
              ['tool-rack', 2640, 2970],
              ['supply-stack', 3060, 3040],
            ],
            cellars: [
              ['stump', 980, 2470],
              ['crate', 1180, 2570],
              ['fallen-log', 1250, 2440],
              ['lean-to', 1380, 2550],
              ['cookfire', 1290, 2450],
              ['sleep-roll', 1220, 2580],
            ],
            den: [
              ['lean-to', 700, 2830],
              ['cookfire', 780, 2750],
              ['sleep-roll', 1060, 2810],
              ['pup-nest', 1020, 3000],
              ['root-table', 780, 3010],
              ['fang-trophy', 1100, 2990],
              ['training-dummy', 1120, 2850],
            ],
            pasture: [
              ['pasture-sheep', 2700, 1500],
              ['feed-trough', 2860, 1410],
              ['hay-rick', 2900, 1160],
            ],
          };
          for (const [scene, props] of Object.entries(scenes))
            props.forEach(([kind, x, y], j) =>
              put('greenwood-' + scene + '-' + j, kind, [x, y], { greenwoodDistrict: scene }),
            );
          put('greenwood-working-mill', 'vale-working-mill', plan.mill, {
            r: 52,
            decorative: false,
            roadBlocker: true,
            greenwoodFacility: 'mill',
          });
          put('greenwood-working-cellar', 'fruit-cellar', [1120, 2040], {
            r: 25,
            decorative: false,
            roadBlocker: true,
          });
          put('greenwood-mill-sluice', 'mill-sluice', [1005, 1340], { greenwoodFacility: 'weir' });
          put('greenwood-orchard-new-planting', 'sapling', [1240, 2070], {
            greenwoodFacility: 'new-planting',
            greenwoodDistrict: 'orchard',
          });
          // Perimeters use shared line segments, with one deliberate gate.
          // Every picket and collision query reads these same world endpoints.
          const perimeter = [
            [-200, -160, -67, -160],
            [-67, -160, 67, -160],
            [67, -160, 200, -160],
            [200, -160, 200, -70],
            [200, 70, 200, 200],
            [200, 200, 67, 200],
            [67, 200, -67, 200],
            [-67, 200, -200, 200],
            [-200, 200, -200, 80],
            [-200, 80, -200, -40],
            [-200, -40, -200, -160],
          ];
          for (const [id, key, material] of [
            ['goblin-road-fort', 'goblin', 'stockade'],
            ['skeleton-watch', 'watch', 'stonewall'],
            ['treasury-yard', 'treasury', 'stockade'],
          ]) {
            const center = a[key],
              rotate = key === 'goblin' ? 1 : -1;
            const walls =
              key === 'goblin'
                ? [
                    [-210, -120, -70, -175],
                    [-70, -175, 130, -150],
                    [130, -150, 200, -80],
                    [200, -80, 200, -65],
                    [200, 75, 185, 200],
                    [185, 200, 40, 220],
                    [40, 220, -190, 170],
                    [-190, 170, -210, -120],
                  ]
                : perimeter;
            walls.forEach(([x1, y1, x2, y2], j) => {
              const start = { x: center.x + x1 * rotate, y: center.y + y1 },
                end = { x: center.x + x2 * rotate, y: center.y + y2 };
              put('stronghold-' + id + '-wall-' + j, material, [0, 0], {
                x: (start.x + end.x) / 2,
                y: (start.y + end.y) / 2,
                r: 28,
                decorative: false,
                stronghold: id === 'treasury-yard' ? undefined : id,
                greenwoodWall: { a: start, b: end, material },
              });
            });
            const interior =
              key === 'goblin'
                ? [
                    ['lean-to', -80, -80],
                    ['sleep-roll', 70, -90],
                    ['cookfire', -80, 80],
                    ['stolen-goods', 80, 110],
                    ['game-table', 0, 130],
                  ]
                : key === 'watch'
                  ? [
                      ['grave-marker', -80, -80],
                      ['grave-lamp', 80, -80],
                      ['caretaker-table', 0, -80],
                      ['ossuary', 100, 110],
                      ['sleep-roll', -90, 110],
                    ]
                  : [
                      ['supply-stack', -70, -80],
                      ['cart', 80, -75],
                      ['scribe-desk', 70, 90],
                      ['barrel', -80, 100],
                    ];
            interior.forEach(([kind, x, y], j) =>
              put('stronghold-' + id + '-prop-' + j, kind, [0, 0], {
                x: center.x + x,
                y: center.y + y,
                stronghold: id === 'treasury-yard' ? undefined : id,
              }),
            );
          }
          let trees = 0,
            low = 0;
          for (let j = 0; j < 260; j++) {
            const id = 'greenwood-nature-' + j,
              h = hash(id),
              stand = stands[j % stands.length],
              kind = j % 4 === 0 ? 'understory' : j % 13 === 0 ? 'fallen-log' : 'tree';
            let selected = null;
            for (let k = 0; k < 160; k++) {
              const angle = (((h % 360) + k * 137.5) * Math.PI) / 180,
                rad = Math.sqrt(((h + k * 37) % 997) / 997),
                candidate = q([
                  stand[0] + Math.cos(angle) * stand[2] * rad,
                  stand[1] + Math.sin(angle) * stand[3] * rad,
                ]);
              if (
                this.blocked(candidate.x, candidate.y, 'vale', 20, true) ||
                this.distanceToRoad(z, candidate) < 105 ||
                this.distanceToRoad({ roads: z.footpaths }, candidate) < 65 ||
                cfg.tailrace.some(
                  (p, j, points) =>
                    j > 0 &&
                    this.distanceToSegment(candidate, points[j - 1], p) <
                      (kind === 'tree' ? 185 : 70),
                ) ||
                z.npcs.some((n) => distance(candidate, n.servicePoint || n) < 170) ||
                z.buildings.some((b) => distance(candidate, b) < 230) ||
                z.enemies.some((e) => distance(candidate, e.home || e) < 70) ||
                z.props.some(
                  (p) =>
                    distance(p, candidate) <
                    (p.greenwoodNature ? (kind === 'tree' ? 65 : 34) : p.roadBlocker ? 220 : 75),
                )
              )
                continue;
              selected = candidate;
              break;
            }
            audit.push({ id, kind, placed: !!selected, essential: false });
            if (!selected) continue;
            put(id, null, [0, 0], {
              ...selected,
              greenwoodNature: kind,
              treeSpecies:
                j === 43 || j === 183
                  ? 'pine'
                  : [
                      'oak',
                      'oak',
                      'oak',
                      'oak',
                      'hickory',
                      'hickory',
                      'hickory',
                      'beech',
                      'tulip',
                      'sycamore',
                    ][h % 10],
              r: kind === 'tree' ? 18 : 0,
              decorative: kind !== 'tree',
              icon: kind === 'tree' ? '🌲' : null,
            });
            if (kind === 'tree') trees++;
            else low++;
          }
          // Keep a migrated paid camp as a complete functional object. Its new
          // plot may change; tearing a mill or perimeter apart is not a safe
          // substitute for a compatible construction migration.
          for (const b of z.buildings) {
            const essential = (p) => p.greenwoodWall || p.greenwoodFacility || p.roadBlocker;
            if (
              z.props.some((p) => essential(p) && distance(p, b) < 190) ||
              this.distanceToRoad(z, b) < 175 ||
              this.blocked(b.x, b.y, 'vale', 50, true) ||
              z.npcs.some((n) => distance(n.servicePoint || n, b) < 120)
            ) {
              const before = { x: b.x, y: b.y };
              const entrance =
                b.dungeonEntrance &&
                z.npcs.find((n) => n.kind === 'dungeon' && n.family === b.dungeonEntrance);
              let plot = null;
              for (let d = 220; d <= 900 && !plot; d += 40)
                for (let j = 0; j < 32; j++) {
                  const angle = (j * Math.PI) / 16,
                    candidate = {
                      x: before.x + Math.cos(angle) * d,
                      y: before.y + Math.sin(angle) * d,
                    };
                  if (
                    this.blocked(candidate.x, candidate.y, 'vale', 50, true) ||
                    this.distanceToRoad(z, candidate) < 175 ||
                    (entrance && distance(candidate, entrance) > R.dungeonCamp.builtRadius) ||
                    z.buildings.some((other) => other !== b && distance(other, candidate) < 190) ||
                    z.npcs.some((n) => distance(n.servicePoint || n, candidate) < 120) ||
                    z.props.some((p) => essential(p) && distance(p, candidate) < 190)
                  )
                    continue;
                  const route = this.route(a.town, candidate);
                  if (route.length && distance(route.at(-1), candidate) < 35) {
                    plot = candidate;
                    break;
                  }
                }
              if (plot) {
                Object.assign(b, plot);
                if (previous === 'vale')
                  for (const u of this.s.party)
                    if (u.order?.id === b.id && distance(u, before) < 220)
                      Object.assign(u, { x: u.x + plot.x - before.x, y: u.y + plot.y - before.y });
              } else
                audit.push({
                  id: b.id,
                  essential: true,
                  placed: false,
                  reason: 'paid camp requires a compatible plot; object retained',
                });
            }
            for (const p of z.props.filter((p) => !p.playerOwned && distance(p, b) < 190)) {
              if (essential(p)) {
                audit.push({
                  id: p.id,
                  essential: true,
                  placed: false,
                  reason: 'fixed compound conflicts with retained paid camp',
                });
                continue;
              }
              let selected = null;
              for (let d = 230; d <= 600 && !selected; d += 40)
                for (let j = 0; j < 24; j++) {
                  const angle = (j * Math.PI) / 12,
                    candidate = { x: b.x + Math.cos(angle) * d, y: b.y + Math.sin(angle) * d };
                  if (
                    !this.blocked(candidate.x, candidate.y, 'vale', p.r || 15, true) &&
                    this.distanceToRoad(z, candidate) > 100 &&
                    !z.props.some((other) => other !== p && distance(other, candidate) < 90)
                  ) {
                    selected = candidate;
                    break;
                  }
                }
              if (selected) Object.assign(p, selected);
              else
                audit.push({
                  id: p.id,
                  essential: true,
                  placed: false,
                  reason: 'owned building parcel conflict',
                });
            }
          }
          z.greenwoodSceneAudit = audit;
          z.greenwoodNatureCensus = { trees, low };
          z.greenwoodRedesignScene = cfg.sceneVersion;
          z.greenwoodSourceVersion = 2;
          z.greenwoodAttemptVersion = cfg.sceneVersion;
          z.greenwoodSceneVersion = cfg.sceneVersion;
          this.setSceneryTraversal(z);
          for (const node of z.nodes)
            if (this.blocked(node.x, node.y, 'vale'))
              Object.assign(node, this.safe(node.x, node.y, 'vale'));
          // Restore's first safety pass saw the old scenery. Resolve against
          // the completed scene now, so a second reload cannot move a resident
          // out of a newly installed mill, house or perimeter.
          for (const enemy of z.enemies)
            for (const p of [enemy.home, enemy])
              if (p && this.blocked(p.x, p.y, 'vale'))
                Object.assign(p, this.safe(p.x, p.y, 'vale'));
          const witness = z.npcs.find((n) => n.id === 'thorn-local-report');
          if (witness) this.positionThornWitness(witness);
          // Shape authored routes and bridge corridors before positioning
          // homestead and botanical overlays against their final road footprint.
          // The method's own version guard keeps restore idempotent.
          this.greenwoodRoadBridgeFinish(z);
          this.greenwoodWatermillScene(z);
          this.greenwoodRefinementScene(z);
          this.greenwoodCompositionFinish(z);
          this.greenwoodTrailLabels?.(z);
        } finally {
          this.s.zone = previous;
        }
      }
    }
    const methods = Object.getOwnPropertyDescriptors(Landscape.prototype);
    delete methods.constructor;
    Object.defineProperties(C.prototype, methods);
  }
  function drawNature(ctx, e, p) {
    const h = hash(e.id),
      species = e.treeSpecies || 'oak';
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const stroke = (pts, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };
    const oval = (x, y, rx, ry, color, rot = 0) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    };
    if (e.greenwoodNature === 'tree') {
      const tall = species === 'hickory' || species === 'tulip',
        pale = species === 'sycamore' || species === 'beech',
        height = tall ? 105 : species === 'oak' ? 76 : 83,
        spread =
          species === 'oak' ? 55 : species === 'hickory' ? 38 : species === 'sycamore' ? 58 : 44;
      oval(3, 8, spread * 0.83, 10, '#112e2440');
      stroke(
        [
          [-14, 9],
          [-4, 1],
          [0, -38],
        ],
        pale ? '#887d63' : '#65513a',
        7,
      );
      stroke(
        [
          [15, 7],
          [5, 0],
          [2, -height + 17],
        ],
        pale ? '#bab89a' : '#765e40',
        8,
      );
      stroke(
        [
          [0, -30],
          [-19, -52],
          [-24, -height + 12],
        ],
        pale ? '#a6a88d' : '#665437',
        5,
      );
      stroke(
        [
          [2, -42],
          [23, -58],
          [32, -height + 10],
        ],
        pale ? '#b4b89a' : '#705b3e',
        4,
      );
      if (!pale)
        for (let j = 0; j < 5; j++)
          stroke(
            [
              [-2 + (j % 3), -7 - j * 8],
              [-3 + (j % 3), -13 - j * 8],
            ],
            '#3f3829',
            0.9,
          );
      if (species === 'pine') {
        for (let j = 0; j < 5; j++) {
          const y = -109 + j * 17,
            w = 13 + j * 6;
          ctx.beginPath();
          ctx.moveTo(-w, y + 20);
          ctx.quadraticCurveTo(-w * 0.8, y + 9, -4, y - 13);
          ctx.quadraticCurveTo(2, y - 21, 8, y - 5);
          ctx.quadraticCurveTo(w * 0.6, y + 7, w, y + 19);
          ctx.quadraticCurveTo(0, y + 31, -w, y + 20);
          ctx.fillStyle = j % 2 ? '#31583e' : '#3b6949';
          ctx.fill();
          stroke(
            [
              [-w * 0.5, y + 16],
              [0, y + 11],
              [w * 0.45, y + 17],
            ],
            '#749052',
            1.5,
          );
        }
        ctx.restore();
        return;
      }
      // Stable, asymmetrical lobed masses. Species alter branch topology and
      // crown proportion, rather than recoloring the generic tree bitmap.
      const palette =
        species === 'oak'
          ? ['#254b35', '#376544', '#507a49', '#7b9958']
          : species === 'hickory'
            ? ['#2f5436', '#486e3c', '#67884b', '#9aa760']
            : species === 'sycamore'
              ? ['#2b5944', '#3e7657', '#689367', '#9aae78']
              : species === 'beech'
                ? ['#254f3d', '#3c7052', '#5e8a61', '#85a46d']
                : ['#2d583c', '#43754c', '#6b945d', '#9ab372'];
      const masses = [
        [-spread * 0.55, -height + 17, spread * 0.57, 24],
        [spread * 0.46, -height + 12, spread * 0.61, 27],
        [-3, -height - 4, spread * 0.62, 28],
        [-spread * 0.6, -height + 36, spread * 0.53, 22],
        [spread * 0.5, -height + 36, spread * 0.57, 23],
        [-1, -height + 30, spread * 0.66, 29],
      ];
      for (const [j, m] of masses.entries()) {
        const [x, y, rx, ry] = m;
        ctx.beginPath();
        const n = 10,
          points = Array.from({ length: n }, (_, k) => {
            const angle = (k * Math.PI * 2) / n;
            const radius = 1 + 0.1 * Math.sin(k * 2.7 + (h % 41) + j);
            return [x + Math.cos(angle) * rx * radius, y + Math.sin(angle) * ry * radius];
          });
        const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        ctx.moveTo(...middle(points[n - 1], points[0]));
        for (let k = 0; k < n; k++)
          ctx.quadraticCurveTo(...points[k], ...middle(points[k], points[(k + 1) % n]));
        ctx.closePath();
        ctx.fillStyle = palette[j % 3];
        ctx.fill();
        for (let k = 0; k < 5; k++) {
          const dx = ((((h >>> k) % 19) - 9) * rx) / 17,
            dy = ((((h >>> (k + 4)) % 13) - 6) * ry) / 15;
          oval(x + dx, y + dy, 3.5 + (k % 3), 1.4, palette[3], -0.3 + k * 0.15);
        }
      }
      if (species === 'hickory')
        stroke(
          [
            [1, -29],
            [14, -42],
            [24, -45],
          ],
          '#817b4c',
          2,
        );
      for (let j = 0; j < 5; j++) oval(-19 + j * 8, 10 + (j % 2) * 3, 4, 1.4, '#8c805344', j * 0.5);
    } else if (e.greenwoodNature === 'fallen-log') {
      oval(0, 8, 35, 7, '#102c2533');
      stroke(
        [
          [-34, 3],
          [26, -5],
        ],
        '#4c4230',
        14,
      );
      stroke(
        [
          [-31, -1],
          [23, -9],
        ],
        '#84734c',
        5,
      );
      oval(27, -5, 5.5, 8, '#baa779', -0.25);
      oval(27, -5, 3, 5, '#78633d', -0.25);
      stroke(
        [
          [-10, 1],
          [-7, -15],
          [0, -21],
        ],
        '#6e603e',
        4,
      );
      stroke(
        [
          [-25, 0],
          [-10, -3],
        ],
        '#526d37',
        4,
      );
    } else {
      const type = h % 4;
      oval(0, 7, 24, 7, '#183c282d');
      for (let j = 0; j < 7; j++) {
        const x = (j - 3) * 7,
          y = (j % 3) * 2 - 3,
          height = type === 0 ? 28 : 12 + (j % 3) * 5;
        stroke(
          [
            [x, 8],
            [x - 3, -height * 0.6],
            [x + ((j % 2) * 2 - 1) * 6, -height],
          ],
          '#566f39',
          1.6,
        );
        oval(x - 4, -height * 0.55, 6, 2.5, j % 2 ? '#71904c' : '#426a3b', -0.55);
        oval(x + 2, -height * 0.8, 5.5, 2.5, '#6f8b49', 0.45);
        if (type === 3 && j % 2) oval(x - 2, -height, 1.7, 1.7, '#d4cc8e');
        if (type === 2 && j % 2) oval(x + 1, -height * 0.7, 1.4, 1.4, '#684c4e');
      }
    }
    ctx.restore();
  }
  // A single coherent native painter for the homestead's actual silhouettes.
  // Shared isometric axes and a fixed palette avoid disconnected box art.
  function drawRoofCourses(stroke, ridge, eave, backRidge, backEave, seam, highlight) {
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const at = (pitch, depth) => mix(mix(ridge, eave, pitch), mix(backRidge, backEave, pitch), depth);
    for (let course = 1; course <= 5; course++) {
      const pitch = course / 6;
      stroke([at(pitch, 0.02), at(pitch, 0.98)], seam, 1.2);
      stroke([at(pitch + 0.025, 0.03), at(pitch + 0.025, 0.97)], highlight, 0.65);
      for (let depth = course % 2 ? 0.16 : 0.28; depth < 0.94; depth += 0.22)
        stroke([at(pitch - 0.14, depth), at(pitch, depth)], seam, 0.8);
    }
  }
  function drawThornHomestead(ctx, e, p) {
    const kind = e.greenwoodFacility;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const poly = (a, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      a.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    };
    const stroke = (a, color, width = 2) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      a.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };
    const oval = (x, y, rx, ry, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    const wood = '#76563d',
      beam = '#4d3c30',
      edge = '#b6956a';
    const lantern = (x, y) => {
      stroke(
        [
          [x, y - 19],
          [x, y - 9],
        ],
        beam,
        2,
      );
      poly(
        [
          [x - 5, y - 9],
          [x + 5, y - 9],
          [x + 6, y + 3],
          [x - 6, y + 3],
        ],
        '#493e32',
      );
      poly(
        [
          [x - 3, y - 6],
          [x + 3, y - 6],
          [x + 4, y],
          [x - 4, y],
        ],
        '#e6b978',
      );
      stroke(
        [
          [x - 5, y + 4],
          [x + 5, y + 4],
        ],
        edge,
        2,
      );
    };
    function straw(x, y, radius) {
      oval(x, y + 1, radius, 6, '#86633c');
      oval(x, y - 1, radius - 1, 5.5, '#c49b59');
      for (let i = 0; i < 34; i++) {
        const angle = i * 2.4, r = Math.sqrt(i / 34);
        const u = x + (radius - 4) * Math.cos(angle) * r, v = y - 2 + 5 * Math.sin(angle) * r;
        stroke([[u - 3, v + Math.sin(i)], [u + 3, v - Math.cos(i)]],
          ['#f1d08a', '#ad7c43', '#e2bc6b'][i % 3], 1);
      }
    }
    if (kind === 'thorn-lodge') {
      // Appropriated agricultural store: the loading opening is retained at
      // wolf scale while the surrounding monumental roof is reauthored.
      // Small body contact under the actual barn walls, not a displaced oval.
      poly(
        [
          [-60, -1],
          [31, 16],
          [85, -2],
          [85, 2],
          [31, 21],
          [-60, 4],
        ],
        '#293a2f66',
      );
      poly(
        [
          [-63, 0],
          [31, 19],
          [87, 0],
          [-7, -20],
        ],
        '#777561',
      );
      poly(
        [
          [-60, -63],
          [31, -45],
          [31, 15],
          [-60, -3],
        ],
        '#927453',
      );
      poly(
        [
          [31, -45],
          [84, -63],
          [84, -3],
          [31, 15],
        ],
        '#65513e',
      );
      poly(
        [
          [-60, -63],
          [-14, -98],
          [31, -45],
        ],
        '#9b7b56',
      );
      for (let j = 0; j < 7; j++) {
        const x = -55 + j * 13;
        stroke(
          [
            [x, -59 + (x + 55) * 0.2],
            [x, -5 + (x + 55) * 0.2],
          ],
          '#71573f',
          1,
        );
      }
      // Raised stone sill and a pinned timber frame follow the wall planes.
      poly([[-60, -9], [31, 9], [84, -9], [84, -3], [31, 15], [-60, -3]], '#83806d');
      for (const x of [-54, -42, 23])
        stroke([[x, -8 + (x + 60) * 0.2], [x, -3 + (x + 60) * 0.2]], '#555349', 1);
      stroke([[-59, -59], [-39, -45]], beam, 4);
      stroke([[31, -43], [82, -60]], '#9b7b59', 3);
      for (const x of [43, 55, 67, 78]) {
        const base = 15 - (x - 31) * 0.34;
        stroke([[x, base - 52], [x, base - 6]], '#4e4033', 1);
      }
      // Broad old loading door, open for a quadruped, not a scaled-down pet door.
      poly(
        [
          [-34, -49],
          [17, -39],
          [17, 11],
          [-34, 1],
        ],
        '#27372e',
      );
      // Recessed doorway, return jamb and dry straw carried across the sill.
      poly([[-34, -49], [-27, -47], [-27, -5], [-34, 1]], '#604832');
      poly([[-34, 1], [-10, -12], [17, -7], [17, 11]], '#746045');
      stroke([[-29, -43], [-29, -5]], '#99714c', 1.5);
      straw(-8, 3, 23);
      stroke(
        [
          [-38, 1],
          [-38, -54],
          [21, -42],
          [21, 13],
        ],
        beam,
        5,
      );
      // Keep the reused granary's front gable solid and legible. The old
      // dark diamond grain hatch overlapped the pitched roof as a false hole.
      // Small side ventilation below remains sufficient farm-building detail.
      for (let j = 0; j < 3; j++)
        stroke(
          [
            [47, -42 + j * 5],
            [69, -49 + j * 5],
          ],
          '#302d28',
          2,
        );
      // The left slope faces away. Only its front rake is visible above the gable.
      const roofFrontLeft = [-64, -67],
        roofFrontRidge = [-14, -98],
        roofFrontRight = [36, -50],
        roofRearRidge = [34, -114],
        roofRearRight = [84, -66];
      poly(
        [roofFrontRidge, roofFrontRight, roofRearRight, roofRearRidge],
        '#624c38',
      );
      poly([roofFrontLeft, roofFrontRidge, [-14, -94], [-60, -59]], '#523e2e');
      stroke([[-59, -62], [31, -45]], beam, 4);
      stroke([[-14, -93], [-14, -54]], beam, 4);
      stroke([[-40, -59], [-14, -80], [12, -49]], '#705036', 3);
      stroke([[-57, -61], [29, -44]], '#d1a875', 1.2);
      // Close the overhanging right eave onto the real side wall. Without
      // this narrow fascia, the backdrop shows through as a green wedge.
      poly([roofFrontRight, roofRearRight, [84, -63], [31, -45]], '#4b3b2d');
      poly([roofFrontRidge, roofFrontRight, [31, -45], [-14, -95]], '#574332');
      stroke([roofFrontLeft, roofFrontRidge, roofFrontRight], edge, 2.5);
      stroke([roofFrontRidge, roofRearRidge], '#b6956a', 2);

      stroke([roofFrontRight, roofRearRight], '#a98c64', 1.6);
      drawRoofCourses(stroke, roofFrontRidge, roofFrontRight, roofRearRidge, roofRearRight,
        '#493a30', '#a68058');

      stroke(
        [
          [-61, -61],
          [-61, -1],
        ],
        beam,
        4,
      );
      stroke(
        [
          [83, -61],
          [83, -2],
        ],
        beam,
        4,
      );
      stroke([[31, -44], [31, 13]], beam, 4);
      stroke([[33, -44], [33, 10]], '#a78559', 1);
      stroke([[46, -23], [63, -12], [80, -38]], '#493727', 4);
      stroke([[46, -24], [63, -13], [80, -39]], '#ac8758', 1.5);
      for (const [x, y] of [[-38, -52], [21, -42], [-14, -55], [31, -45]])
        oval(x, y, 1.35, 1.35, '#c5b58e');
      lantern(40, -25);
    } else if (kind === 'thorn-rest-bay') {
      // Lower former livestock lean-to, now a wolf rest bay: one continuous
      // single-pitch roof on four grounded posts, no fake enclosed cottage.
      // The entrance and dry bedding remain fully visible from the yard.
      poly(
        [
          [-47, -5],
          [7, 13],
          [57, -5],
          [3, -22],
        ],
        '#786f56',
      );
      poly(
        [
          [-44, -3],
          [6, 10],
          [53, -5],
          [3, -19],
        ],
        '#80785c',
      );
      // A short rear windbreak, below the open eaves.
      poly(
        [
          [-40, -40],
          [5, -61],
          [5, -26],
          [-40, -7],
        ],
        '#68513c',
      );
      stroke([[-38, -32], [4, -50]], '#a78a64', 2);
      for (const [x, y, topY] of [
        [3, -19, -78],
        [54, -7, -55],
      ]) {
        oval(x, y + 2, 6, 2.5, '#24372766');
        stroke([[x, y], [x, topY]], beam, 6);
      }
      // Raised, dry bed with a neat bank of old straw behind the open front.
      poly(
        [
          [-34, 0],
          [5, 8],
          [35, -2],
          [-4, -12],
        ],
        '#4e4638',
      );
      for (let j = 0; j < 4; j++)
        stroke([[-39, -13 - j * 8], [4, -31 - j * 8]], '#4e392c', 1.3);
      stroke([[-40, -10], [3, -57]], '#99754c', 3);
      straw(0, -3, 30);
      for (const [x, y, topY] of [
        [-43, -2, -60],
        [7, 12, -32],
      ]) {
        oval(x, y + 2, 6, 2.5, '#24372766');
        stroke([[x, y], [x, topY]], beam, 6);
      }
      stroke([[-43, -48], [-30, -59]], '#8d6947', 4);
      stroke([[7, -19], [21, -40]], '#8d6947', 4);
      // Four eaves are a parallelogram, never crossed roof slopes.
      const restRoof = [
        [-48, -62],
        [4, -86],
        [60, -62],
        [8, -38],
      ];
      stroke([[-43, -58], [7, -34], [54, -57]], beam, 6);
      stroke([[54, -38], [39, -50]], '#906940', 4);
      stroke([[6, -16], [-11, -42]], '#957149', 4);
      poly([restRoof[0], restRoof[3], [8, -32], [-48, -56]], '#573c28');
      poly(restRoof, '#896645');
      poly(
        [
          restRoof[3],
          restRoof[2],
          [60, -56],
          [8, -32],
        ],
        '#4a3b2d',
      );
      stroke(restRoof.concat([restRoof[0]]), '#c5a477', 3);
      drawRoofCourses(stroke, restRoof[0], restRoof[3], restRoof[1], restRoof[2],
        '#5b402c', '#c59c69');
      for (const [x, y, top] of [[-43, -2, -55], [7, 12, -32], [54, -7, -53]]) {
        stroke([[x - 1, top], [x - 1, y]], '#b28b5e', 1.4);
        stroke([[x - 3, y - 2], [x + 3, y - 2]], '#544b3a', 4);
        oval(x, top + 3, 1.3, 1.3, '#ccaf79');
      }
    } else if (kind === 'thorn-gear') {
      // A low open gear rack on the former threshing edge, not another roof.
      poly(
        [
          [-35, 7],
          [4, 14],
          [39, 4],
          [0, -3],
        ],
        '#7e7559',
      );
      for (const [x, ground, top] of [
        [-26, 9, -43],
        [27, 4, -46],
      ]) {
        oval(x, ground + 1, 5, 2.3, '#24372766');
        stroke([[x, ground], [x, top]], beam, 5);
      }
      stroke([[-30, -47], [32, -50]], edge, 6);
      stroke([[-26, -29], [28, -31]], '#ab9066', 3);
      stroke([[-25, 6], [27, -29]], '#634b38', 2);
      for (const x of [-12, 5, 19]) {
        stroke([[x, -47], [x, -25]], '#4a4030', 2);
        oval(x, -23, 4, 2.5, '#aa8a5c');
      }
      // Two rolled canvas bundles and the scout's compact field equipment.
      poly([[-21, 3], [-2, 6], [10, 0], [-8, -3]], '#76664d');
      poly([[7, 5], [23, 7], [31, 2], [15, 0]], '#ac956f');
      stroke([[-18, 1], [-3, 4]], '#c3ac81', 1.5);
    } else if (kind === 'thorn-training') {
      // A coherent practice rail with two low targets; open yard remains clear.
      poly(
        [
          [-42, 7],
          [2, 18],
          [44, 7],
          [0, -5],
        ],
        '#82775a',
      );
      stroke([[-34, -20], [33, -24]], '#836848', 4);
      for (const [x, y, height] of [
        [-32, 8, 36],
        [32, 5, 31],
      ]) {
        oval(x, y + 2, 5, 2.4, '#22352666');
        stroke([[x, y], [x, y - height]], wood, 6);
        poly(
          [
            [x - 8, y - height + 4],
            [x + 8, y - height + 4],
            [x + 10, y - height + 19],
            [x - 10, y - height + 19],
          ],
          '#998369',
        );
        stroke([[x - 6, y - height + 11], [x + 6, y - height + 11]], '#5b5142', 1.5);
      }
      // The practice line meets the posts, not a free-standing row of stakes.
      stroke([[-32, 5], [32, 2]], '#ac8e63', 2);
    } else if (kind === 'thorn-rear-rail' || kind === 'thorn-east-rail') {
      const lean = kind === 'thorn-rear-rail' ? -1 : 1;
      const x1 = -52,
        x2 = 52,
        y1 = lean * 11,
        y2 = -lean * 11;
      stroke(
        [
          [x1, y1 - 13],
          [x2, y2 - 13],
        ],
        '#785e45',
        5,
      );
      stroke(
        [
          [x1, y1 - 27],
          [x2, y2 - 27],
        ],
        '#a2825a',
        4,
      );
      for (let i = 0; i < 4; i++) {
        const x = x1 + i * 34,
          y = y1 + ((y2 - y1) * i) / 3;
        oval(x, y + 7, 5, 2.2, '#24372766');
        stroke(
          [
            [x, y + 6],
            [x, y - 38],
          ],
          '#534435',
          6,
        );
        stroke(
          [
            [x - 4, y - 38],
            [x + 4, y - 38],
          ],
          '#c2a47a',
          3,
        );
      }
    }
    ctx.restore();
  }

  // Eight identical spokes and sixteen paddles repeat every eighth turn.
  const wheelFrames = 20, wheelStep = Math.PI / 4 / wheelFrames;
  function wheelFrame(seconds = 0) {
    return Math.floor(seconds * .34 / wheelStep) % wheelFrames;
  }
  function drawFacility(ctx, e, p, layer) {
    if (e.greenwoodFacility?.startsWith('thorn-')) return drawThornHomestead(ctx, e, p);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.lineJoin = 'round';
    const poly = (pts, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    };
    const line = (a, b, color, w = 1) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.stroke();
    };
    function drawWheel(angle) {
      // Project both rims, spokes and paddle edges in one plane. The
      // mill's fascia, aged oak, ironwork and race supply the palette.
      ctx.save();ctx.translate(6,-6);
      const tau = Math.PI * 2;
      const point=(a,r,d=0)=>[-89+Math.cos(a)*r*.68+d,-34+Math.sin(a)*r+Math.cos(a)*r*.23-d*.34];
      const post=(a,b,w,c)=>{line(a,b,'#49372d',w+2);line(a,b,c,w)};
      const rim=(d)=>{
        const ring=(width,color)=>{
          ctx.beginPath();
          for(let j=0;j<64;j++)ctx.lineTo(...point(j*tau/64,35,d));
          ctx.closePath();
          ctx.lineWidth=width;
          ctx.strokeStyle=color;
          ctx.stroke();
        };
        ring(7,'#49372d');ring(4.5,d?'#795e40':'#987549');
        for(let j=0;j<8;j++){
          const a=angle+j*tau/8;
          post(point(a,0,d),point(a,33,d),3.2,d?'#705739':'#92734b');
          line(point(a,7,d-1),point(a,32,d-1),'#c2a47a',.9);
          line(point(a,32,d),point(a,38,d),'#584231',1.3);
          line(point(a,34,d),point(a,36,d),'#d1ad7b',1.5);
        }
      };
      post(point(0,0,0),point(0,0,46),8,'#544b3b');
      rim(20);
      const paddle=j=>{
        const a=angle+j*tau/16;
        const plank=[point(a,32,-1),point(a,32,21),point(a,41,21),point(a,41,-1)];
        poly(plank,Math.sin(a)>.56?'#525141':Math.cos(a)>.1?'#806342':'#a58559');
        ctx.strokeStyle='#49372d';ctx.lineWidth=1.3;ctx.stroke();
        line(point(a,40,0),point(a,40,20),Math.sin(a)>.56?'#918562':'#d1ad7b',1.4);
        line(point(a,36,2),point(a,36,19),'#58423188',.9);
      };
      for(let j=0;j<16;j++)if(Math.sin(angle+j*tau/16)<0)paddle(j);
      for(let j=0;j<16;j++)if(Math.sin(angle+j*tau/16)>=0)paddle(j);
      rim(0);
      const oval=(x,y,w,h,c)=>{ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);ctx.fillStyle=c;ctx.fill()};
      for(const [r,col] of [[9,'#49372d'],[7,'#ad8864'],[5,'#65665a'],[3,'#393b32']])oval(-90,-34,r*.8,r,col);
      oval(-91,-35,1.3,1.5,'#a5a18b');
      for(let j=0;j<5;j++){
        const t=(angle*16/tau+j*.21)%1;
        oval(-100+j*5-3*t,4+j%2*2+t*4,2.7-t,1,'#a5d1c5ab');
      }
      ctx.restore();
    }
    if (e.greenwoodFacility === 'mill') {
      if (layer?.mode === 'part') {
        drawWheel(layer.index * wheelStep);
        ctx.restore();
        return;
      }
      // One timber-on-stone industrial building with a single coherent
      // three-quarter projection. The old overlapping roof/wall rectangles
      // looked like multiple unrelated houses sharing a wheel.
      ctx.fillStyle = '#17291e66';
      ctx.beginPath();
      ctx.ellipse(10, 12, 74, 13, -0.12, 0, Math.PI * 2);
      ctx.fill();
      // Two masonry foundation faces meet at the same front corner.
      poly(
        [
          [-68, -32],
          [0, -9],
          [0, 20],
          [-68, -3],
        ],
        '#a5a18b',
      );
      poly(
        [
          [0, -9],
          [69, -32],
          [69, -3],
          [0, 20],
        ],
        '#7a8275',
      );
      for (let row = 0; row < 3; row++) {
        const rise = row * 8;
        line([-67, -27 + rise], [-1, -5 + rise], '#626e64', 1.2);
        line([1, -5 + rise], [68, -27 + rise], '#515d56', 1.1);
        for (let j = 0; j < 4; j++) {
          const f = (j + (row % 2) * 0.5) / 4;
          line(
            [-67 + 66 * f, -27 + rise + 22 * f],
            [-67 + 66 * f, -20 + rise + 22 * f],
            '#6e7769',
            0.7,
          );
        }
      }
      // Timber walls have different sun/shade values but identical construction.
      poly(
        [
          [-65, -98],
          [0, -76],
          [0, -9],
          [-65, -31],
        ],
        '#b79b6b',
      );
      poly(
        [
          [0, -76],
          [67, -98],
          [67, -31],
          [0, -9],
        ],
        '#927651',
      );
      // The underside of the overhang closes the gap above both wall plates.
      for(const side of [-1,1]){
        poly([[0,-84],[side*73,-107],[side*67,-94],[0,-71]],'#493c2c');
        line([0,-73],[side*66,-95],'#725439',3);
        for(let i=1;i<5;i++){
          const x=side*i*13, y=-75-i*4.3;
          line([x,y],[x-side*2,y-6],'#886444',3);
        }
        for(let row=0;row<3;row++){
          for(let u=side>0?9:56;u<68;u+=15){
            const x=u+(row%2)*6,y=-6-u/3+row*8;
            if(x<66)line([side*x,y],[side*x,y+7],'#515b52',.85);
          }
        }
      }
      // Vertical planking follows each wall plane, not world-aligned decals.
      for (let j = 1; j < 9; j++) {
        const f = j / 9,
          x = -65 + 65 * f,
          top = -98 + 22 * f,
          foot = -31 + 22 * f;
        line([x, top + 3], [x, foot - 2], j % 3 ? '#927b55' : '#c9b082', 0.9);
      }
      for (let j = 1; j < 8; j++) {
        const f = j / 8,
          x = 67 * f,
          top = -76 - 22 * f,
          foot = -9 - 22 * f;
        line([x, top + 3], [x, foot - 2], j % 3 ? '#725a3d' : '#af8f63', 0.8);
      }
      // Shared corner posts and two level courses prove load continuity.
      for (const [a, b] of [
        [
          [-64, -99],
          [-64, -31],
        ],
        [
          [0, -77],
          [0, -9],
        ],
        [
          [67, -99],
          [67, -31],
        ],
        [
          [-32, -88],
          [-32, -20],
        ],
        [
          [34, -87],
          [34, -20],
        ],
      ])
        line(a, b, '#624b32', 5);
      for (const [a, b] of [
        [
          [-65, -62],
          [0, -40],
        ],
        [
          [0, -40],
          [67, -62],
        ],
        [
          [-65, -32],
          [0, -10],
        ],
        [
          [0, -10],
          [67, -32],
        ],
      ])
        line(a, b, '#664e34', 4);
      line([-62, -96], [-1, -75], '#e0c797', 1.5);
      line([2, -76], [65, -97], '#b5986a', 1.2);
      // Braced lower bays, locked to the projected floor and sill beams.
      for(const [start,end] of [[4,31],[64,37]]){
        const a=[start,-13-start/3],b=[end,-37-end/3];
        line(a,b,'#5f452f',4);line(a,b,'#98734b',2);
      }
      // The live facility painter owns the entrance (Visuals.draw dispatches
      // here before the legacy decoration). Cut it down through the plinth
      // to the dry loading apron, not a closed panel above the foundation.
      poly([[-51, -47], [-18, -36], [-18, 16], [-51, 5]], '#66523b');
      poly([[-47, -43], [-22, -35], [-22, 12], [-47, 4]], '#26362e');
      // A narrow inner jamb gives the opening depth; the timber leaf swings
      // outward from the right hinge and leaves the dark opening visible.
      poly([[-27, -36], [-22, -35], [-22, 12], [-27, 10]], '#413b2e');
      poly([[-21, -35], [-7, -28], [-7, 21], [-21, 12]], '#98764e');
      for (const x of [-17, -12])
        line([x, -33 + (x + 21) * .5], [x, 12 + (x + 21) * .64], '#705638', 1);
      for (const y of [-24, 6])
        line([-20, y], [-8, y + 7], '#514936', 2);
      line([-50, -46], [-18, -35], '#c4a77c', 3);
      line([-49, -45], [-49, 5], '#73583b', 3);
      line([-20, -35], [-20, 15], '#71563a', 2.5);
      ctx.fillStyle = '#d4bc86';
      ctx.beginPath();
      ctx.arc(-10, -3, 1.5, 0, Math.PI * 2);
      ctx.fill();
      // Windows are projected in the orientation of their actual walls.
      poly(
        [
          [-57, -82],
          [-44, -78],
          [-44, -64],
          [-57, -68],
        ],
        '#304239',
      );
      line([-57, -82], [-44, -78], '#e2c18a', 2);
      line([-57, -69], [-44, -65], '#6b5035', 2);
      line([-50, -80], [-50, -66], '#ae9469', 1.5);
      for (const [x, y] of [
        [18, -77],
        [47, -86],
      ]) {
        poly(
          [
            [x, y],
            [x + 14, y - 5],
            [x + 14, y + 13],
            [x, y + 18],
          ],
          '#2d4037',
        );
        line([x, y], [x + 14, y - 5], '#cead79', 2);
        line([x + 7, y - 2], [x + 7, y + 15], '#b59c71', 1.3);
        line([x, y + 17], [x + 14, y + 12], '#634f39', 2);
      }
      for (const [x,y,w,rise,h] of [[-57,-82,13,4,14],[18,-77,14,-5,18],[47,-86,14,-5,18]]) {
        for (const u of [0,1]) {
          const top=y+rise*u;
          line([x+w*u,top],[x+w*u,top+h],'#674931',2);
        }
        line([x,y+h*.5],[x+w,y+rise+h*.5],'#bd9868',1.3);
        line([x-2,y+h],[x+w+2,y+rise+h],'#5a422c',3.2);
        line([x-2,y+h-1],[x+w+2,y+rise+h-1],'#ba9463',1);
      }
      // A coherent hipped roof closes onto both walls. The previous trial
      // left a visible gap between eaves and timber facade; now every eave
      // follows the two actual wall planes and one connected front corner.
      // The material is weathered wooden shingles, lighter on the left face.
      poly(
        [
          [-73, -107],
          [0, -150],
          [0, -84],
        ],
        '#a48052',
      );
      poly(
        [
          [0, -150],
          [74, -107],
          [0, -84],
        ],
        '#76573d',
      );
      // Course ends converge at the hip. Split the shakes on each face separately.
      for(const side of [-1,1]){
        const tile=(t,u)=>[side*(side<0?73:74)*u,-150+66*t-23*u];
        for(let j=1;j<=7;j++){
          const t=j/7,prev=(j-1)/7;
          line(tile(t,0),tile(t,t),side<0?'#6c4b32':'#4b3829',1.3);
          line(tile(t-.02,0),tile(t-.02,t-.02),side<0?'#c59e6c':'#96704e',.75);
          for(let k=0;k<j-1;k++){
            const u=(k+(j%2?.72:.28))/7;
            line(tile(t,u),tile(prev,u),'#56392099',.75);
          }
        }
        line(tile(0,0),tile(1,1),'#523d2d',2.5);
      }
      // Connected timber fascia physically sits beneath both roof planes.
      poly(
        [
          [-73, -107],
          [0, -84],
          [0, -79],
          [-73, -102],
        ],
        '#584231',
      );
      poly(
        [
          [0, -84],
          [74, -107],
          [74, -102],
          [0, -79],
        ],
        '#49372d',
      );
      line([-73, -107], [0, -84], '#d1ad7b', 1.5);
      line([0, -84], [74, -107], '#ad8864', 1.3);
      line([0, -150], [0, -84], '#533d2b', 2.7);
      if (layer?.mode === 'static') {
        for (let index=0; index<wheelFrames; index++)
          layer.onPart({ index, wheel:true, x:0, y:0 });
      } else drawWheel(wheelFrame(e.wheelTime) * wheelStep);
      line([-15,-59],[-15,-51],'#704c30',3);
      // Understated functional lantern on the dry-side door post, not the roof.
      line([-15, -58], [-8, -63], '#544b3b', 2.8);
      line([-8, -63], [-8, -58], '#544b3b', 2);
      poly(
        [
          [-12, -58],
          [-4, -58],
          [-5, -54],
          [-11, -54],
        ],
        '#393b32',
      );
      poly(
        [
          [-11, -54],
          [-5, -54],
          [-6, -42],
          [-10, -42],
        ],
        '#d5ae66',
      );
      line([-12, -42], [-4, -42], '#514d3b', 2);
      // Two shallow masonry treads stop at the foundation. The landing
      // between the doorway and the timber crossing stays exposed.
      for (let step = 0; step < 2; step++) {
        const x = -50 - step * 4, y = 4 + step * 3.5;
        poly([[x,y],[x+31,y+10],[x+27,y+12],[x-4,y+2]], step ? '#b0a389' : '#c4b69a');
        poly([[x-4,y+2],[x+27,y+12],[x+27,y+14],[x-4,y+4]], '#635b49');
        line([x-4,y+2],[x+27,y+12],'#e1cfa9',.9);
      }
    } else if (e.greenwoodFacility === 'weir') {
      // A working timber gate and retaining bank *at the real channel mouth*.
      poly(
        [
          [-36, 7],
          [-33, -5],
          [33, -22],
          [39, -9],
          [7, 16],
        ],
        '#858b75',
      );
      poly(
        [
          [-29, -6],
          [33, -22],
          [32, -14],
          [-29, 2],
        ],
        '#5d665a',
      );
      for (const [x, y] of [
        [-22, -10],
        [26, -24],
      ]) {
        line([x, y + 9], [x, y - 26], '#5c4934', 6);
        line([x + 1, y - 23], [x + 1, y + 6], '#a48b61', 1.2);
      }
      for (let j = 0; j < 6; j++) {
        const x = -19 + j * 9;
        line([x, -13 - j * 2.25], [x, 2 - j * 2.25], '#64472e', 9);
        line([x, -12 - j * 2.25], [x, 1 - j * 2.25], '#ac895d', 7.8);
      }
      line([-29, -32], [35, -48], '#503a27', 6);
      line([-29, -33], [35, -49], '#99744b', 3);
      line([-22,0],[26,-12],'#654932',3);
      line([-22,-12],[26,-24],'#624932',4);
      line([-22,-12],[26,-24],'#bf9862',1);
      line([-2, -40], [-2, -17], '#4c5048', 3);
      line([-4,-39],[-4,-18],'#ae936e',1);
      line([-8, -39], [4, -42], '#adab91', 2);
    } else if (e.greenwoodFacility === 'new-planting') {
      for (const [x, y] of [
        [-26, 4],
        [8, -6],
        [30, 6],
      ]) {
        ctx.fillStyle = '#776344';
        ctx.beginPath();
        ctx.ellipse(x, y, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        line([x - 5, y], [x - 5, y - 24], '#a7905d', 2);
        line([x, y], [x, y - 13], '#55713b', 2);
        line([x - 5, y - 9], [x + 1, y - 9], '#c7b77e', 1);
        poly(
          [
            [x, y - 10],
            [x - 6, y - 15],
            [x - 8, y - 10],
            [x, y - 7],
          ],
          '#72934a',
        );
      }
    } else {
      poly(
        [
          [-32, -2],
          [10, -12],
          [32, -3],
          [-10, 7],
        ],
        '#777b66',
      );
      line([-29, 2], [-29, -32], '#68523a', 5);
      line([29, -10], [29, -44], '#68523a', 5);
      line([-34, -33], [34, -46], '#baa06b', 5);
      poly(
        [
          [-22, -13],
          [22, -22],
          [22, -10],
          [-22, -1],
        ],
        '#8c7249',
      );
      line([0, -40], [0, -6], '#504c3a', 2);
      ctx.strokeStyle = '#b7a879';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -42, 8, 5, -0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  // The regional roads are a small static map. Precompute smooth centerlines
  // and the non-overlapping path fragments once per real geometry revision.
  // Canvas and Pixi consume this same painter; no on-tick pathfinding or meshes.
  let roadPaintCache = null;
  const roadWidths = Object.freeze({ cart: 44, farm: 26, path: 20 });
  function smoothRoad(path, kind) {
    if (!Array.isArray(path) || path.length < 3) return (path || []).slice();
    const limit = kind === 'cart' ? 85 : kind === 'farm' ? 54 : 32;
    const output = [{ ...path[0] }];
    for (let i = 1; i < path.length - 1; i++) {
      const a = path[i - 1],
        b = path[i],
        c = path[i + 1];
      const u = { x: b.x - a.x, y: b.y - a.y };
      const v = { x: c.x - b.x, y: c.y - b.y };
      const la = Math.hypot(u.x, u.y),
        lb = Math.hypot(v.x, v.y);
      if (la < 1 || lb < 1) {
        output.push({ ...b });
        continue;
      }
      const cross = Math.abs(u.x * v.y - u.y * v.x) / (la * lb);
      const dot = (u.x * v.x + u.y * v.y) / (la * lb);
      if (cross < 0.1 && dot > 0) {
        output.push({ ...b });
        continue;
      }
      // The curve stays inside the old corridor by limiting both tangents;
      // short village doorpaths should never become sweeping rural arcs.
      const reach = Math.min(limit, la * 0.26, lb * 0.26);
      const enter = { x: b.x - (u.x * reach) / la, y: b.y - (u.y * reach) / la };
      const leave = { x: b.x + (v.x * reach) / lb, y: b.y + (v.y * reach) / lb };
      output.push(enter);
      const steps = 6;
      for (let k = 1; k < steps; k++) {
        const t = k / steps,
          s = 1 - t;
        output.push({
          x: s * s * enter.x + 2 * s * t * b.x + t * t * leave.x,
          y: s * s * enter.y + 2 * s * t * b.y + t * t * leave.y,
        });
      }
      output.push(leave);
    }
    output.push({ ...path[path.length - 1] });
    return output;
  }
  function distanceToRoadSegment(p, a, b) {
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const n = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / n));
    return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
  }
  function nearWideRoad(a, b, roads) {
    // Split a footpath finely only where it could meet a broad road. Most
    // woodland trails are far from carriageways and keep their original,
    // much cheaper curved segments.
    const cross = (p, q, t) => (q.x - p.x) * (t.y - p.y) - (q.y - p.y) * (t.x - p.x);
    for (const road of roads) {
      const cutoff = roadWidths[road.kind] + roadWidths.path + 12;
      for (let i = 1; i < road.points.length; i++) {
        const c = road.points[i - 1],
          d = road.points[i];
        if (
          distanceToRoadSegment(a, c, d) <= cutoff ||
          distanceToRoadSegment(b, c, d) <= cutoff ||
          distanceToRoadSegment(c, a, b) <= cutoff ||
          distanceToRoadSegment(d, a, b) <= cutoff ||
          (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0)
        )
          return true;
      }
    }
    return false;
  }
  function prepareRoadPaint(roads, footpaths = [], kinds = [], continuous = false) {
    const wide = (roads || []).map((points, i) => ({
      kind: kinds[i] === 'cart' || kinds[i] === 'farm' ? kinds[i] : i === 0 ? 'cart' : 'farm',
      points: smoothRoad(points, kinds[i] === 'cart' || i === 0 ? 'cart' : 'farm'),
    }));
    // Extend the existing carriageway past the wagon at full width. This
    // presentation keeps the wagon as the travel interaction at the same stop.
    const source = roads?.[0],
      destination = source?.at(-1),
      scale = destination?.x / 2880;
    if (wide[0]?.kind === 'cart' && source?.length >= 3 &&
        Number.isFinite(scale) && scale >= 1 && scale <= 1.25 &&
        Math.abs(destination.y - 280 * scale) < 1 &&
        Math.abs(source.at(-2).x - 2480 * scale) < 1 &&
        Math.abs(source.at(-2).y - 650 * scale) < 1) {
      const westStart = source[0];
      const millhavenWest =
        Math.abs(westStart.x - 250 * scale) < 1 && Math.abs(westStart.y - 600 * scale) < 1
          ? [{ x: 0, y: westStart.y }]
          : [];
      const exit = point(wagonExit.map((value) => value * scale));
      wide[0].points = smoothRoad([...millhavenWest, ...source, exit], 'cart');
      wide[0].endsAtEastEdge = true;
    }
    const fragments = [];
    for (const path of footpaths || []) {
      // Keep the actual saved route and its pedestrian classification intact.
      // The southern crossing approaches a wider timber deck from a farm lane;
      // presenting its continuation as a 24-unit stripe creates an abrupt pinch.
      // Paint both banks at farm-lane breadth without altering collision, bridge
      // clearance, navigation, or any historical save.
      // Derive scale from authored route coordinates. The painter is a
      // standalone module and must not depend on a Campaign rules object.
      const southScale = path[0]?.x / 1560;
      const southCrossing =
        path.length >= 6 &&
        southScale > 0 &&
        distance(path[0], { x: 1560 * southScale, y: 2280 * southScale }) < 1 &&
        path.some((p) => distance(p, { x: 1740 * southScale, y: 2280 * southScale }) < 1) &&
        path.some((p) => distance(p, { x: 1950 * southScale, y: 2280 * southScale }) < 1);
      if (southCrossing) {
        wide.push({ kind: 'farm', points: smoothRoad(path, 'farm') });
        continue;
      }
      // The northern woodland connector formerly doubled back parallel to
      // the freight road just before its junction. A short, direct approach
      // makes a proper Y-join without moving the source path or any actors.
      const northScale = path[0]?.x / 250;
      const northernConnector =
        path.length === 9 &&
        northScale > 0 &&
        distance(path[0], { x: 250 * northScale, y: 600 * northScale }) < 1 &&
        distance(path.at(-1), { x: 1330 * northScale, y: 1000 * northScale }) < 1;
      const paintedPath = northernConnector
        ? [
            // Merge into the straight westbound carriageway at a shallow angle.
            { x: 315 * northScale, y: 600 * northScale },
            { x: 225 * northScale, y: 577 * northScale },
            { x: 155 * northScale, y: 515 * northScale },
            { x: 112 * northScale, y: 404 * northScale },
            { x: 108 * northScale, y: 265 * northScale },
            { x: 153 * northScale, y: 187 * northScale },
            ...path.slice(3, -2),
            { x: 1510 * northScale, y: 885 * northScale },
            { x: 1510 * northScale, y: 1000 * northScale },
          ]
        : path;
      const points = smoothRoad(paintedPath, 'path');
      // Short village/service spurs are maintained roads, not moss-colored
      // trails. Include them in the same unioned earth paint as cart/farm
      // roads, retaining their narrower world-space footprint.
      const length = path.reduce(
        (sum, point, i) => (i ? sum + distance(point, path[i - 1]) : sum),
        0,
      );
      const local =
        path.length === 2 && length <= 270 && path.every((p) => p.x < 1250 && p.y < 2050);
      // Layered strokes need complete centerlines so the narrower surface
      // reaches through the wider road's kerb. The ribbon fallback clips as before.
      if (local || continuous) {
        wide.push({ kind: 'path', points });
        continue;
      }
      let run = [];
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1],
          b = points[i];
        const len = distance(a, b);
        const count = nearWideRoad(a, b, wide) ? Math.max(1, Math.ceil(len / 16)) : 1;
        for (let j = 0; j < count; j++) {
          const at = j / count,
            bt = (j + 1) / count;
          const p = { x: a.x * (1 - at) + b.x * at, y: a.y * (1 - at) + b.y * at };
          const q = { x: a.x * (1 - bt) + b.x * bt, y: a.y * (1 - bt) + b.y * bt };
          const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
          const withinRoad = wide.some((road) =>
            road.points.some(
              (end, k) =>
                k > 0 &&
                // Carry the narrow track through the shoulder to the inner
                // worn surface, avoiding a rounded, detached-looking cap.
                distanceToRoadSegment(mid, road.points[k - 1], end) <
                  roadWidths[road.kind] * 0.58,
            ),
          );
          if (withinRoad) {
            if (run.length > 1) fragments.push(run);
            run = [];
          } else {
            if (!run.length) run.push(p);
            run.push(q);
          }
        }
      }
      if (run.length > 1) fragments.push(run);
    }
    return { wide, fragments, widths: roadWidths };
  }
  function appendRoadRibbon(ctx, screen, points, width, endsAtEastEdge = false) {
    if (points.length < 2) return;
    const normals = [];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        dx = b.x - a.x,
        dy = b.y - a.y,
        len = Math.hypot(dx, dy) || 1;
      normals.push({ x: -dy / len, y: dx / len });
    }
    const left = [],
      right = [];
    for (let i = 0; i < points.length; i++) {
      const before = normals[Math.max(0, i - 1)],
        after = normals[Math.min(normals.length - 1, i)];
      const nx = before.x + after.x,
        ny = before.y + after.y,
        len = Math.hypot(nx, ny) || 1;
      const dx = nx / len,
        dy = ny / len,
        denominator = Math.max(0.65, dx * after.x + dy * after.y),
        reach = width / denominator;
      const p = points[i];
      if (endsAtEastEdge && i === points.length - 1) {
        const before = points[i - 1];
        const slope = (p.y - before.y) / (p.x - before.x);
        const edgeOffset = (dy - dx * slope) * reach;
        left.push(screen({ x: p.x, y: p.y + edgeOffset }));
        right.push(screen({ x: p.x, y: p.y - edgeOffset }));
      } else {
        left.push(screen({ x: p.x + dx * reach, y: p.y + dy * reach }));
        right.push(screen({ x: p.x - dx * reach, y: p.y - dy * reach }));
      }
    }
    left.concat(right.reverse()).forEach((p, i) => {
      if (i) ctx.lineTo(p.x, p.y);
      else ctx.moveTo(p.x, p.y);
    });
    ctx.closePath();
  }
  function appendRoadCap(ctx, screen, point, width) {
    // Match the clockwise winding of each quad. Opposite winding would
    // cancel in Canvas's nonzero fill and punch holes at bend/junction caps.
    for (let k = 0; k < 12; k++) {
      const a = (-k * Math.PI) / 6;
      const p = screen({ x: point.x + Math.cos(a) * width, y: point.y + Math.sin(a) * width });
      if (k) ctx.lineTo(p.x, p.y);
      else ctx.moveTo(p.x, p.y);
    }
    ctx.closePath();
  }
  function roadPaintCacheMatches(cache, paths, footpaths, kinds) {
    if (
      !cache ||
      cache.paths.length !== paths.length ||
      cache.footpaths.length !== footpaths.length ||
      cache.kinds.length !== kinds.length
    )
      return false;
    for (let i = 0; i < kinds.length; i++) if (cache.kinds[i] !== kinds[i]) return false;
    for (const [current, saved] of [
      [paths, cache.paths],
      [footpaths, cache.footpaths],
    ])
      for (let i = 0; i < current.length; i++) {
        if (current[i].length !== saved[i].length) return false;
        for (let j = 0; j < current[i].length; j++)
          if (current[i][j].x !== saved[i][j][0] || current[i][j].y !== saved[i][j][1])
            return false;
      }
    return true;
  }
  function drawRoads(ctx, paths, screen, footpaths = [], kinds = []) {
    // Canvas can paint every frame. Validate a tiny numerical snapshot
    // instead of serializing world routes into a fresh JSON string at 60 FPS.
    // In-place saved-route edits still invalidate the precomputed curves.
    if (!roadPaintCacheMatches(roadPaintCache, paths, footpaths, kinds))
      roadPaintCache = {
        paths: paths.map((p) => p.map(({ x, y }) => [x, y])),
        footpaths: footpaths.map((p) => p.map(({ x, y }) => [x, y])),
        kinds: [...kinds],
        geometry: prepareRoadPaint(paths, footpaths, kinds),
      };
    const { wide, fragments } = roadPaintCache.geometry;
    const paint = (widthFactor, color) => {
      ctx.beginPath();
      // All roads and narrow tracks contribute to ONE ground shape per
      // material layer. Separate footpath painting used to lay one colored
      // strip on top of another and left visible seams at T/Y junctions.
      for (const road of wide) {
        const w = roadWidths[road.kind] * widthFactor;
        appendRoadRibbon(ctx, screen, road.points, w, road.endsAtEastEdge);
        // A west-boundary carriageway ends flush with the map edge.
        if (road.points[0].x !== 0) appendRoadCap(ctx, screen, road.points[0], w);
        if (!road.endsAtEastEdge) appendRoadCap(ctx, screen, road.points.at(-1), w);
      }
      const footWidth = roadWidths.path * widthFactor;
      for (const run of fragments) {
        appendRoadRibbon(ctx, screen, run, footWidth);
        appendRoadCap(ctx, screen, run[0], footWidth);
        appendRoadCap(ctx, screen, run[run.length - 1], footWidth);
      }
      ctx.fillStyle = color;
      ctx.fill();
    };
    ctx.save();
    paint(1.12, '#755e49');
    paint(1, '#a27a58');
    paint(0.63, '#b68d66');
    ctx.restore();
  }
  function drawWall(ctx, e, p) {
    const w = e.greenwoodWall,
      project = (q) => ({
        x: p.x + (q.x - e.x - q.y + e.y) * 0.76,
        y: p.y + (q.x - e.x + q.y - e.y) * 0.27,
      }),
      a = project(w.a),
      b = project(w.b),
      wood = w.material === 'stockade';
    const line = (x1, y1, x2, y2, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    ctx.save();
    ctx.lineCap = 'round';
    line(a.x, a.y + 3, b.x, b.y + 3, '#18332544', 12);
    if (wood) {
      const n = Math.ceil(distance(w.a, w.b) / 12);
      for (let j = 0; j <= n; j++) {
        const f = j / n,
          x = a.x + (b.x - a.x) * f,
          y = a.y + (b.y - a.y) * f,
          h = 35 + (hash(e.id + j) % 8);
        line(x, y, x, y - h, j % 3 ? '#8a7349' : '#9a8154', 6);
        ctx.fillStyle = '#d0b982';
        ctx.beginPath();
        ctx.moveTo(x - 3, y - h + 1);
        ctx.lineTo(x, y - h - 7);
        ctx.lineTo(x + 3, y - h + 1);
        ctx.closePath();
        ctx.fill();
        line(x - 1, y - 2, x - 1, y - h + 5, '#b59b64', 1);
      }
      for (const h of [9, 23]) line(a.x, a.y - h, b.x, b.y - h, '#56482e', 4);
    } else {
      for (let h = 3; h < 30; h += 9) {
        line(a.x, a.y - h, b.x, b.y - h, h % 2 ? '#939781' : '#737f70', 10);
        const n = Math.ceil(distance(w.a, w.b) / 30);
        for (let j = 0; j <= n; j++) {
          const f = (j + (h % 2) * 0.5) / n;
          if (f > 1) continue;
          const x = a.x + (b.x - a.x) * f,
            y = a.y + (b.y - a.y) * f;
          line(x, y - h - 4, x, y - h + 4, '#4c5a4b', 1);
        }
      }
      line(a.x, a.y - 31, b.x, b.y - 31, '#bbc0a2', 4);
    }
    ctx.restore();
  }
  const stands = [
    [250, 160, 300, 150],
    [1260, 280, 270, 200],
    [280, 1210, 250, 260],
    [180, 2460, 170, 290],
    [1230, 2920, 270, 210],
    [2300, 240, 300, 180],
    [2940, 1900, 210, 360],
    [2220, 2980, 280, 180],
    [2040, 1780, 260, 240],
    [2100, 680, 200, 240],
    [2940, 2490, 180, 230],
    [1390, 1910, 190, 250],
    [1200, 2200, 190, 190],
    [2870, 120, 220, 100],
  ];
  // Greenwood uses one fixed profile per species at every existing flower anchor.
  const brook = [[1220,0],[1240,195],[1280,350],[1241,433],[1270,518],[1190,680],
    [1107,765],[964,821],[900,880],[890,963],[947,1052],[933,1190]];
  const race = [[1005,1340],[1040,1390],[1110,1415],[1180,1510],[1320,1570],[1436,1550]];
  function nearStream(x,y,path) {
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1], dx=path[i][0]-a, dy=path[i][1]-b;
      if(y<b-106 || y>path[i][1]+106) continue;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
      if((x-a-t*dx)**2+(y-b-t*dy)**2 < 106**2) return true;
    }
    return false;
  }
  function habitat(x,y){
    if (x>1250 && x<2110) {
      const [l,r]=riverBanks(y);
      if(x>=l-105 && x<=r+105) return 1;
    }
    if(x<1500 && (nearStream(x,y,brook)||nearStream(x,y,race)||
       ((x-900)/248)**2+((y-1260)/220)**2<1)) return 1;
    for(const [cx,cy,rx,ry] of stands)
      if(((x-cx)/(rx+100))**2+((y-cy)/(ry+100))**2<1) return 2;
    return 0;
  }
  // Closed ray silhouettes, computed once. The mistflower has a flat cluster.
  function rays(n,inner,outer) {
    const points=[];
    for(let i=0;i<2*n;i++){
      const a=i*Math.PI/n, r=i%2?inner:outer;
      points.push(Math.cos(a)*r,Math.sin(a)*r*.87);
    }
    return points;
  }
  const flowers=[
    {petal:'#dec17b',disk:'#63452e',radius:1.72,shape:rays(9,2.65,4.7)},
    {petal:'#a8abc7',disk:'#c6c6da',radius:0,shape:
      [-4,1,-4.8,-1,-3.8,-.8,-4,-2.6,-2.7,-2,-2.2,-3.6,-1.3,-2.8,-.4,-4,0,-3,1.4,-3.8,1.7,-2.5,3,-3,3,-1.9,4.7,-2,4,-.5,5,0,3,1.6,0,2.4,-2,2]},
    {petal:'#e1dbc5',disk:'#c29253',radius:1.23,shape:rays(8,1.73,4.55)}
  ];
  function head(ctx,x,y,f){
    const v=f.shape;
    ctx.moveTo(x+v[0],y+v[1]);
    for(let i=2;i<v.length;i+=2)ctx.lineTo(x+v[i],y+v[i+1]);
    ctx.closePath();
  }
  function center(ctx,x,y,f){
    if(f.radius){
      ctx.moveTo(x+f.radius,y);ctx.arc(x,y,f.radius,0,Math.PI*2);
    }else{
      for(let i=-1;i<=1;i++){
        const v=y-1.65+Math.abs(i);
        ctx.moveTo(x+i*2-.6,v);ctx.lineTo(x+i*2,v-1.6);
        ctx.lineTo(x+i*2+.85,v+.6);ctx.closePath();
      }
    }
  }
  const cluster=[[-18,-4],[-5,-13],[9,-7],[21,0]];
  const flecks=[[-10,-2.5],[5,5],[15,0]];
  function drawFlowers(ctx,x,y,fallback=false){
    const f=flowers[habitat(x,y)],points=fallback?flecks:cluster;
    ctx.save();
    if(!fallback && ((x*31+y*17)%13)<6)ctx.scale(-1,1);
    if(fallback)ctx.scale(.4,.4);
    else {
    ctx.beginPath();
    for(const [u,v] of cluster){
      ctx.moveTo(u-3,12);ctx.lineTo(u,v);
      ctx.moveTo(u-2,7);ctx.lineTo(u-5,4);
    }
    ctx.strokeStyle='#758c62';ctx.lineWidth=1;ctx.stroke();
    }
    ctx.beginPath();
    for(const [u,v] of points)head(ctx,u,v,f);
    ctx.fillStyle=f.petal;ctx.fill();
    ctx.beginPath();
    for(const [u,v] of points)center(ctx,u,v,f);
    ctx.fillStyle=f.disk;ctx.fill();ctx.restore();
  }
  // Stable unscaled meadow geometry is created once, outside the frame loop.
  // No save fields, runtime noise or per-frame RNG state are involved.
  const meadowSamples = [
    [460, 970, 115, 85],
    [805, 910, 150, 110],
    [345, 1390, 130, 100],
    [450, 1880, 135, 125],
    [735, 2440, 125, 115],
    [1060, 2550, 135, 140],
    [1140, 1010, 135, 95],
    [2250, 740, 190, 135],
    [2420, 2040, 135, 100],
    [2930, 1740, 110, 120],
    [500, 2750, 145, 110],
    [230, 625, 150, 155],
    [940, 420, 155, 125],
    [920, 1470, 135, 140],
    [330, 2200, 165, 145],
    [1160, 2170, 150, 130],
    [1900, 485, 190, 165],
    [2480, 440, 135, 150],
    [2050, 1560, 160, 145],
    [2610, 1650, 180, 160],
    [2750, 2375, 145, 125],
    [2000, 2770, 155, 135],
  ].map(([cx, cy, rx, ry], index) => ({
    cx,
    cy,
    flowers: Array.from({ length: 19 }, (_, j) => {
      const h = hash('greenwood-meadow-' + index + '-' + j);
      const a = j * 2.3999632297 + (h % 23) * 0.017;
      const r = Math.sqrt(((h >>> 8) % 997) / 997);
      const dandelion = j % 7 === 0;
      let fx=cx+Math.cos(a)*rx*r,fy=cy+Math.sin(a)*ry*r;
      if(Math.abs(fx-915)<1&&Math.abs(fy-864)<1){fx=946;fy=883}
      if(Math.abs(fx-885)<1&&Math.abs(fy-967)<1){fx=855;fy=974}
      if(fy>1330&&fy<1370&&fx>880&&fx<982)fy+=66;
      return {
        x: fx,
        y: fy,
        species: dandelion ? -1 : habitat(fx,fy),
        h,
        dandelion,
        stem: dandelion ? 13 + (h % 4) : 8 + (h % 5),
        lean: ((h >>> 5) % 7) - 3,
      };
    }),
  }));
  // Jittered patches give rural ground continuous cover with irregular clumps.
  // These samples are paint only and are shared by Canvas and Pixi terrain.
  const groundTufts = Array.from({ length: 20 * 20 }, (_, index) => {
    const seed = hash('vale-tuft-' + index);
    const x = (index % 20) * 160 + 24 + (seed % 111);
    const y = Math.floor(index / 20) * 160 + 24 + ((seed >>> 8) % 111);
    return { x, y, tufts: Array.from({ length: 8 + (seed % 5) }, (_, i) => {
      const h = hash('vale-blade-' + index + '-' + i);
      return {
        x: x + (h % 135) - 67,
        y: y + ((h >>> 8) % 135) - 67,
        height: 4 + ((h >>> 18) % 8),
        tone: (h >>> 26) % 3,
        leaf: i % 5 === 0,
        bloom: i === 0 && (seed >>> 16) % 3 === 0 ? h : 0,
        species: i===0 && (seed>>>16)%3===0 ? habitat(x+(h%135)-67,y+((h>>>8)%135)-67) : -1,
      };
    }) };
  });
  const litterCache = new Map(); // twelve fixed native ground patches, bounded
  function drawGround(ctx, screen, cfg, bounds) {
    const s = cfg.scale;
    const patches = [
      [260, 200, 430, 280, '#263e2d'],
      [1250, 300, 420, 300, '#30462c'],
      [250, 1200, 360, 420, '#31482f'],
      [230, 2530, 350, 500, '#2b432d'],
      [1180, 2870, 450, 370, '#293d2e'],
      [2250, 240, 430, 300, '#30492e'],
      [2880, 1930, 370, 550, '#253f2f'],
      [2200, 2980, 410, 340, '#2e432d'],
      [2020, 1780, 390, 370, '#34492e'],
      [650, 780, 500, 330, '#78894c'],
      [480, 1900, 420, 490, '#8d8250'],
      [2790, 1310, 365, 295, '#7d8752'],
    ];
    ctx.save();
    for (const [x, y, rx, ry, color] of patches) {
      const p = screen({ x: x * s, y: y * s }),
        r = (rx + ry) * 0.5 * s;
      if (
        p.x + r * 1.1 < 0 ||
        p.x - r * 1.1 > bounds.width ||
        p.y + r * 0.45 < 0 ||
        p.y - r * 0.45 > bounds.height
      )
        continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(1, 0.355);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, color + 'aa');
      g.addColorStop(0.55, color + '66');
      g.addColorStop(1, color + '00');
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      // Broken leaves/blades, not a metallic scatter of identical highlights.
      const key = x + ':' + y;
      if (!litterCache.has(key))
        litterCache.set(
          key,
          Array.from({ length: 34 }, (_, j) => {
            const h = hash(key + ':' + j),
              a = j * 2.39996,
              d = Math.sqrt((h % 991) / 991);
            return { x: x + Math.cos(a) * rx * d, y: y + Math.sin(a) * ry * d, h };
          }),
        );
      ctx.fillStyle = color === '#8d8250' ? '#8b79484a' : '#83915d4a';
      ctx.beginPath();
      for (const sample of litterCache.get(key)) {
        const q = screen({ x: sample.x * s, y: sample.y * s });
        if (q.x < -12 || q.x > bounds.width + 12 || q.y < -12 || q.y > bounds.height + 12) continue;
        const h = sample.h,
          lean = h % 2 ? 1 : -1,
          length = 3 + (h % 4);
        ctx.moveTo(q.x - length, q.y);
        ctx.quadraticCurveTo(q.x, q.y - 2 * lean, q.x + length, q.y + lean);
        ctx.quadraticCurveTo(q.x, q.y + 2 * lean, q.x - length, q.y);
        ctx.closePath();
        if (h % 3 === 0) {
          ctx.moveTo(q.x + 3, q.y);
          ctx.lineTo(q.x + 1, q.y - 5);
          ctx.lineTo(q.x + 4, q.y - 2);
          ctx.closePath();
        }
      }
      ctx.fill();
    }
    // Dry, asymmetric worn ground in the former east pond's actual footprint.
    // Ground is cached with terrain; no added frame animation or water overlay.
    const dirt = [
      [2560, 1270],
      [2625, 1165],
      [2780, 1090],
      [2910, 1180],
      [2925, 1295],
      [2820, 1420],
      [2710, 1460],
      [2590, 1400],
    ].map(([x, y]) => screen({ x: x * s, y: y * s }));
    ctx.fillStyle = '#88704a44';
    ctx.beginPath();
    dirt.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
    const visibleTufts = [[], [], []];
    const meadowVisible = [];
    for (const patch of groundTufts) {
      const center = screen({ x: patch.x * s, y: patch.y * s });
      if (center.x < -130 || center.x > bounds.width + 130 ||
          center.y < -75 || center.y > bounds.height + 75) continue;
      for (const tuft of patch.tufts) {
        if (tuft.x < 10 || tuft.y < 10 || tuft.x > 3190 || tuft.y > 3190) continue;
        const p = screen({ x: tuft.x * s, y: tuft.y * s });
        if (p.x < -10 || p.x > bounds.width + 10 || p.y < -14 || p.y > bounds.height + 10)
          continue;
        visibleTufts[tuft.tone].push({ ...p, height: tuft.height, leaf: tuft.leaf });
        if (tuft.bloom)
          meadowVisible.push({ ...p, species: tuft.species, h: tuft.bloom, stem: 8 + tuft.height / 3, lean: 2 });

      }
    }
    for (const [tone, color] of ['#829456b5', '#a6a9699e', '#5d804ec9'].entries()) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (const { x, y, height, leaf } of visibleTufts[tone]) {
        ctx.moveTo(x - 3, y);
        ctx.quadraticCurveTo(x - 4, y - height * 0.7, x - 7, y - height);
        ctx.quadraticCurveTo(x - 1, y - height * 0.8, x, y);
        ctx.lineTo(x + 2, y);
        ctx.quadraticCurveTo(x + 3, y - height, x + 7, y - height - 1);
        ctx.quadraticCurveTo(x + 5, y - height * 0.5, x + 4, y);
        ctx.closePath();
        if (leaf) {
          ctx.moveTo(x - 1, y - 2);
          ctx.quadraticCurveTo(x - 9, y - 3, x - 10, y - 7);
          ctx.quadraticCurveTo(x - 3, y - 9, x - 1, y - 2);
          ctx.closePath();
        }
      }
      ctx.fill();
    }
    // These meadow samples are computed once and shared by every draw.
    // A bounded number of batched Canvas paths replaces hundreds of
    // per-flower strokes, fills and trig/hash calls on each painted scene.
    for (const patch of meadowSamples) {
      const center = screen({ x: patch.cx * s, y: patch.cy * s });
      if (
        center.x < -240 ||
        center.x > bounds.width + 240 ||
        center.y < -160 ||
        center.y > bounds.height + 160
      )
        continue;
      for (const flower of patch.flowers) {
        const p = screen({ x: flower.x * s, y: flower.y * s });
        if (p.x < -18 || p.x > bounds.width + 18 || p.y < -26 || p.y > bounds.height + 18) continue;
        meadowVisible.push({ ...flower, x: p.x, y: p.y });
      }
    }
    if (meadowVisible.length) {
      ctx.strokeStyle = '#87a267cc';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (const f of meadowVisible) {
        ctx.moveTo(f.x, f.y + 4);
        ctx.quadraticCurveTo(f.x + f.lean * 0.2, f.y - f.stem * 0.4, f.x + f.lean, f.y - f.stem);
      }
      ctx.stroke();
      ctx.fillStyle = '#f1eadc33';
      ctx.beginPath();
      for (const f of meadowVisible)
        if (f.dandelion) {
          ctx.moveTo(f.x + f.lean + 4.6, f.y - f.stem);
          ctx.arc(f.x + f.lean, f.y - f.stem, 4.6, 0, Math.PI * 2);
        }
      ctx.fill();
      ctx.strokeStyle = '#eee9d4be';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      for (const f of meadowVisible)
        if (f.dandelion)
          for (let k = 0; k < 12; k++) {
            const a = (Math.PI * 2 * k) / 12,
              r = 4.5 + (f.h % 3) * 0.2;
            const x = f.x + f.lean,
              y = f.y - f.stem;
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
          }
      ctx.stroke();
      for(let i=0;i<flowers.length;i++){
        const f=flowers[i];
        ctx.beginPath();
        for(const b of meadowVisible)
          if(b.species===i)head(ctx,b.x+b.lean,b.y-b.stem,f);
        ctx.fillStyle=f.petal;ctx.fill();
        ctx.beginPath();
        for(const b of meadowVisible)
          if(b.species===i)center(ctx,b.x+b.lean,b.y-b.stem,f);
        ctx.fillStyle=f.disk;ctx.fill();
      }
    }
    ctx.restore();
  }
  // Owner-approved December 21 compound exchange and garden layout. Only called
  // after regional works have completed. Build in isolation, then commit once.
  const estateRetry = new WeakMap();
  function relocateCompounds(game, live) {
    if (live.id !== 'vale' || live.greenwoodCompoundRevision === 1 ||
        !live.regionalWorks || live.greenwoodRedesignScene !== game.constructor.rules.greenwoodLayout?.sceneVersion) return live;
    if ((estateRetry.get(live) ?? -Infinity) > game.s.time) return live;
    estateRetry.set(live, game.s.time+1);
    const copy = v => JSON.parse(JSON.stringify(v));
    const owned = p => p.owned || p.playerOwned || p.custom;
    const z = {...live};
    for (const k of ['props','npcs','enemies','nodes','roads','footpaths','greenwoodRoutes','greenwoodRoadKinds','minis','ownerDefensiveTraps','perimeters'])
      z[k] = copy(live[k] || []);
    const pending = copy(game.s.pending);
    const move = (items,id,x,y) => {
      const p = items.find(p=>p.id===id);
      if (p && !owned(p)) Object.assign(p,{x,y});
    };
    // Stable pack and home order, not discovery-dependent enemy IDs. Keep
    // health, death flags, roles, and pending ringleader identities intact.
    function station(pack, points) {
      const actors = z.enemies.filter(e=>e.pack===pack && !e.summon)
        .sort((a,b)=>game.idOrder(a,b));
      const bases = Object.values(pending).filter(p=>p.zone==='vale'&&p.kind==='mob'&&p.base?.pack===pack);
      for (let i=0;i<actors.length;i++) {
        const e=actors[i], target=points[Math.min(i,points.length-1)];
        const old=e.home, home={x:target[0],y:target[1]};
        if (!e.aggro && !e.motion && !e.telegraph && e.hp>0 && !e.returning) Object.assign(e,home);
        e.home=home;
        for(const key of ['path','pathTarget','idleWanderTarget']) delete e[key];
        for (const p of bases) if (p.base.id===e.id || Math.hypot(p.base.home.x-old.x,p.base.home.y-old.y)<1) {
          p.base.home={...home}; Object.assign(p.base,home);
        }
      }
    }
const pos={
 'stronghold-treasury-yard-prop-0':[275,2690],
 'stronghold-treasury-yard-prop-1':[380,2730],
 'stronghold-treasury-yard-prop-2':[295,2980],
 'stronghold-treasury-yard-prop-3':[245,2990],
 'stronghold-goblin-road-fort-prop-0':[2018,1180],
 'stronghold-goblin-road-fort-prop-1':[2260,1185],
 'stronghold-goblin-road-fort-prop-2':[2080,1335],
 'stronghold-goblin-road-fort-prop-3':[2295,1350],
 'stronghold-goblin-road-fort-prop-4':[2015,1440],
 'greenwood-composition-flowers-20':[2140,1115],
 'greenwood-composition-bush-35':[2280,1300]
};
for(const [id,[x,y]] of Object.entries(pos))move(z.props,id,x,y);
move(z.npcs,'supply-entrance',205,2840);
move(z.npcs,'goblin-camp',2260,1480);
// The former solo sentry is first in native ID order.
station('stronghold-goblin-road-fort-0', [[2160,1480],[2010,1340],[2180,1220],[2220,1370]]);
// Gate and outside camping gear stay as part of the existing site, along with unrelated field encounter.
move(z.nodes,"tribute-vale-woodland-cache",2110,1455);
// Expand old treasury yard south/east: keep west gate and north alignment.
const wallPrefix='stronghold-treasury-yard-wall-';
const prototype=z.props.find(p=>p.id===wallPrefix+'0');
z.props=z.props.filter(p=>!p.id.startsWith(wallPrefix)||owned(p));
for(const p of z.props.filter(p=>p.id.startsWith('stronghold-goblin-road-fort-wall-')&&!owned(p))) { delete p.stronghold; delete p.belt; p.mini='field-thorn'; }
let eastWallIndex=0;function eastWall(x,y,X,Y){const len=Math.hypot(X-x,Y-y),n=Math.ceil(len/80);for(let i=0;i<n;i++){const a={x:x+(X-x)*i/n,y:y+(Y-y)*i/n},b={x:x+(X-x)*(i+1)/n,y:y+(Y-y)*(i+1)/n};z.props.push({...prototype,id:wallPrefix+(eastWallIndex++),stronghold:'goblin-road-fort',belt:'stronghold-goblin-road-fort-wall-',x:(a.x+b.x)/2,y:(a.y+b.y)/2,greenwoodWall:{a,b,material:'stockade'}});}}
eastWall(1920,1090,2380,1090);eastWall(2380,1090,2380,1580);eastWall(2380,1580,1920,1580);eastWall(1920,1580,1920,1320);eastWall(1920,1180,1920,1090);
// Reuse the original gate artwork, not the mini-dungeon interaction.
z.props.push({id:'greenwood-relocated-goblin-camp-gate',x:1920,y:1250,portArt:'gate',r:0,decorative:true,greenwoodAuthored:true});

const west=[{x:750,y:2850},{x:595,y:2840},{x:425,y:2840},{x:345,y:2900},{x:205,y:2900}];
const east=[{x:1870,y:1000},{x:1870,y:1250},{x:1920,y:1250},{x:2070,y:1250}];
z.footpaths[1]=west;z.footpaths[4]=east;z.greenwoodRoutes[5].points=west;z.greenwoodRoutes[8].points=east;
const left=2300,right=3130,top=2110,bottom=3130;
z.props=z.props.filter(p=>!p.id.startsWith('stronghold-skeleton-watch-') || owned(p));
// Remove only undergrowth originally within construction parcel; keep several mature hardwoods as estate canopy.
const kept=new Set(['greenwood-nature-77','greenwood-nature-105','greenwood-nature-38','greenwood-nature-90']);
z.props=z.props.filter(p=>!(p.greenwoodNature&&p.x>left-15&&p.x<right+20&&p.y>top-15&&p.y<bottom+15&&!kept.has(p.id)&&!owned(p)));
move(z.props,'greenwood-nature-77',2380,3030);move(z.props,'greenwood-nature-105',2490,3010);move(z.props,'greenwood-nature-38',3090,2625);move(z.props,'greenwood-nature-90',3075,2210);
// Layout comes from the drive and its turning radii, not existing planting positions.
const add=(id,x,y,asset,extra={})=>z.props.push({id:'garden-'+id,x,y,r:0,decorative:true,greenwoodAuthored:true,gardenAsset:asset,greenwoodKitchen:true,...extra});
const pts=p=>p.map(([x,y])=>({x,y}));
const P=(x,y)=>({x,y});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function smooth(raw,r=70){let a=pts(raw),out=[a[0]];for(let i=1;i<a.length-1;i++){let A=a[i-1],B=a[i],C=a[i+1],l=dist(A,B),m=dist(B,C),d=Math.min(r,l*.44,m*.44);if(!l||!m)continue;let S=P(B.x+(A.x-B.x)*d/l,B.y+(A.y-B.y)*d/l),E=P(B.x+(C.x-B.x)*d/m,B.y+(C.y-B.y)*d/m);out.push(S);for(let j=1;j<=8;j++){let t=j/8,u=1-t;out.push(P(u*u*S.x+2*u*t*B.x+t*t*E.x,u*u*S.y+2*u*t*B.y+t*t*E.y))}}out.push(a.at(-1));return out}
function bez(a,b,c,d,n=20){return Array.from({length:n+1},(_,i)=>{let t=i/n,u=1-t;return P(u**3*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t**3*d.x,u**3*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t**3*d.y)})}
const footX=left,footY=2280,footW=80,gateX=2760,gateY=top,gateW=126;
let wi=0;function wall(x,y,X,Y){const n=Math.ceil(Math.hypot(X-x,Y-y)/90);for(let i=0;i<n;i++){const a={x:x+(X-x)*i/n,y:y+(Y-y)*i/n},b={x:x+(X-x)*(i+1)/n,y:y+(Y-y)*(i+1)/n};add('wall-'+wi++,(a.x+b.x)/2,(a.y+b.y)/2,'wall',{r:28,decorative:false,stronghold:'skeleton-watch',belt:'stronghold-skeleton-watch-wall-',structure:'stonewall',greenwoodWall:{a,b,material:'stonewall'}})}}
wall(left,top,gateX-gateW/2,top);wall(gateX+gateW/2,top,right,top);wall(right,top,right,bottom);wall(right,bottom,left,bottom);wall(left,bottom,left,footY+footW/2);wall(left,footY-footW/2,left,top);
for(const [i,x,y] of [[0,left,top],[1,right,top],[2,right,bottom],[3,left,bottom]])add('pier-'+i,x,y,'pier');
for(const [i,x,y] of [[0,2530,top],[1,2990,top],[2,right,2365],[3,right,2620],[4,right,2875],[5,2850,bottom],[6,2580,bottom],[7,left,2875],[8,left,2600]])add('intermediate-pier-'+i,x,y,'pier');
add('walk-gate',footX,footY,'gate',{gateWidth:footW,axis:'y'});add('cart-gate',gateX,gateY,'gate',{gateWidth:gateW,axis:'x',carriage:true});
// Native estate drive: a long, rounded approach and a genuine continuous circulation loop.
const main=smooth([[2320,900],[2480,1080],[2500,1350],[2520,1580],[2585,1750],[2700,1890],[2760,2010],[2760,2110],[2760,2280],[2760,2380],[2785,2515],[2830,2575]],90);
const cx=2830,cy=2900,rx=193,ry=168;
const ellipse=t=>P(cx+rx*Math.cos(t),cy+ry*Math.sin(t));
const thetaL=-2.30,thetaR=-.84;
// Keep the long arc only: the two smooth approaches complete one loop, with no duplicate triangular shortcut.
const loopAngles=Array.from({length:49},(_,i)=>thetaR+i*(thetaL+Math.PI*2-thetaR)/48);
const loop=loopAngles.map(ellipse);
const a=ellipse(thetaL),b=ellipse(thetaR),fork=P(2830,2575);
// Splitting drive uses tangent-matched curves into each side of loop.
const leftBranch=bez(fork,P(2810,2635),P(a.x+45,a.y-44),a);
const rightBranch=bez(fork,P(2850,2635),P(b.x-45,b.y-44),b);
z.roads[3]=main;z.greenwoodRoutes[3].points=main;
// Join the existing wagon-side trail at the revised drive instead of leaving a duplicate spur.
const wagonTrail=z.footpaths[6].slice(0,-2);wagonTrail.push(P(2520,1580));z.footpaths[6]=wagonTrail;z.greenwoodRoutes[10].points=wagonTrail;
for(const path of [leftBranch,rightBranch,loop]){z.roads.push(path);z.greenwoodRoadKinds.push('farm');z.greenwoodRoutes.push({kind:'farm',points:path});}
// Reference-led garden: formal parterre rooms (Reynolda/Villandry)
// and a continuous planted border around a winding walk (Monticello).
// Keep estate arrival as one clear axis; do not make the garden a road network.
const walkOutside=smooth([[1560,2280],[1740,2280],[1950,2280],[2100,2305],[2220,2280],[2284,2280]],65);
const walkInside=pts([[2284,2280],[2760,2280]]);
const walk=[...walkOutside,...walkInside.slice(1)];
z.footpaths[3]=walkOutside;z.greenwoodRoutes[7].points=walk;
const service=bez(P(2785,2515),P(2680,2515),P(2595,2580),P(2520,2590),28);
z.footpaths[2]=[];z.greenwoodRoutes[6].points=service;
// Formal garden rooms: one orthogonal cross and restrained perimeter
// walking strips. Every bed shares edges with its actual promenade.
const formalCross=pts([[2525,2134],[2525,2485]]);
const formalFrame=pts([[2345,2280],[2345,2485],[2705,2485],[2705,2134],[2345,2134],[2345,2280]]);
// Winding woodland walk: both borders derived from the exact same path.
const eastStroll=bez(P(2760,2280),P(2870,2280),P(3035,2265),P(3010,2395),36)
 .concat(bez(P(3010,2395),P(2992,2490),P(2890,2515),P(2785,2515),36).slice(1));
const westStroll=bez(P(2525,2485),P(2510,2570),P(2400,2700),P(2435,2830),36)
 .concat(bez(P(2435,2830),P(2470,2900),P(2575,2915),P(2637,2900),30).slice(1));
const doorway=pts([[2860,2970],[2935,3045]]);
const gardenPaths=[{points:walkInside,w:25},{points:formalCross,w:18},{points:formalFrame,w:13,turf:true},{points:service,w:32},{points:westStroll,w:15},{points:eastStroll,w:17},{points:doorway,w:19}];
for(const p of gardenPaths)z.greenwoodRoutes.push({kind:'garden-walk',points:p.points,width:p.w});
// Shift supply depot to a distinct service court beyond the ornamental parterre.
move(z.props,'greenwood-nature-118',2890,1940);move(z.props,'greenwood-nature-230',2850,1850);
move(z.props,'greenwood-nature-38',3055,2635);move(z.props,'greenwood-nature-90',3055,2175);
move(z.props,'greenwood-nature-77',2380,3030);move(z.props,'greenwood-nature-105',2480,3025);
for(const [id,x,y] of [['greenwood-cache-0',2500,2650],['greenwood-cache-1',2560,2635],['greenwood-cache-2',2475,2570],['greenwood-cache-3',2585,2670],['greenwood-estate-0',2920,2830],['greenwood-estate-1',2550,2715],['greenwood-estate-2',2605,2710],['greenwood-estate-3',2490,2710]])move(z.props,id,x,y);
move(z.npcs,'cache',2520,2605);
// The same six Skeletons keep their identities, stationed in passages rather than beds.
station('stronghold-skeleton-watch-0', [[2370,2280],[2525,2280],[2695,2280]]);
station('vale-pack-7', [[2550,2485],[2910,2495],[2420,2860]]);
add('walks',2700,2600,'paths',{gardenPaths});
const plant=(id,type,x,y,scale=1)=>add(id,x,y,type,{scale,r:['dogwood','redbud','holly'].includes(type)?18:0,decorative:!['dogwood','redbud','holly'].includes(type)});
const bed=(id,x,y,w,h,status='planted',extra={})=>add(id,x,y,'bed',{w,h,status,...extra});
// Four integrated rooms. Bed geometry is bounded by the paths, not
// scattered islands of rectangles. Repeated native shrub masses frame
// taller specimens without hiding the promenade.
const formalBeds=[
 ['nw',2435,2207,151,120,'planted','dogwood'],
 ['ne',2615,2207,151,120,'planted','redbud'],
 ['sw',2435,2381,151,174,'planted','redbud'],
 ['se',2615,2381,151,174,'planted','dogwood']
];
for(const [id,x,y,w,h,status,tree] of formalBeds){
 bed('parterre-'+id,x,y,w,h,status,{formal:true});
 plant('formal-tree-'+id,tree,x,y-4,1.15);
 // Low, deliberately repeated border of native shrubs; open center for the specimen.
 for(const [j,dx,dy,type,sc] of [[0,-45,-36,'rhododendron',.85],[1,45,-36,'rhododendron',.85],[2,-44,35,'sweetspire',.84],[3,44,35,'sweetspire',.84],[4,0,h/2-20,'beautyberry',.75],[5,0,-h/2+18,'fern',.85]]){
  plant('formal-'+id+'-'+j,type,x+dx,y+dy,sc);
 }
 if(h>150)for(const [j,dx] of [[0,-39],[1,39]])plant('formal-outer-'+id+'-'+j,'rhododendron',x+dx,y+h/2-25,.85);
}
// A natural border follows both sides of the eastern winding walk.
// Generate the two continuous mulch contours directly from the walk's normals.
function offsetAt(path,i,d){let a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],v=dist(a,b)||1;return P(path[i].x-(b.y-a.y)*d/v,path[i].y+(b.x-a.x)*d/v)}
for(const side of [-1,1]){
 const start=9,end=eastStroll.length-10,inner=[],outer=[];
 for(let i=start;i<=end;i++){
  let u=(i-start)/(end-start),width=38+24*Math.sin(Math.PI*u);
  inner.push(offsetAt(eastStroll,i,side*15));outer.push(offsetAt(eastStroll,i,side*(15+width)));
 }
 const contour=inner.concat(outer.reverse());const x=contour.reduce((s,p)=>s+p.x,0)/contour.length,y=contour.reduce((s,p)=>s+p.y,0)/contour.length;
 bed('woodland-border-'+side,x,y,0,0,'woodland',{contour});
 for(const [j,i] of [13,21,30,39,48,57].entries()){
  let p=offsetAt(eastStroll,i,side*(j%3===1?43:34));
  const type=j===1?'redbud':j===4?'dogwood':j%2?'sweetspire':'rhododendron';
  plant('woodland-'+side+'-'+j,type,p.x,p.y,['dogwood','redbud'].includes(type)?1.03:.9);
  let q=offsetAt(eastStroll,i,side*23);plant('woodland-fern-'+side+'-'+j,'fern',q.x,q.y,.65);
 }
}
// Existing mature hardwood backdrop with holly, rhododendron and native
// shrubs; unfinished planting rooms and supplies are genuinely separate.
bed('work-yard',2520,2650,185,174,'service');
bed('nursery',2360,2690,75,168,'unfinished');
for(const [i,x,y] of [[0,2360,2640],[1,2360,2720]])add('new-tree-'+i,x,y,'sapling');
add('nursery-pots',2360,2680,'nursery');add('work-stakes',2360,2750,'stakes');
bed('south-border',2510,2805,130,120,'planted');
for(const [j,type,x,y,sc] of [[0,'dogwood',2515,2790,1.08],[1,'rhododendron',2475,2820,.85],[2,'sweetspire',2555,2815,.85],[3,'fern',2510,2840,.8]])plant('south-'+j,type,x,y,sc);
bed('woodland-end',2470,3010,215,110,'planted',{formal:false});
for(const [j,type,x,y,sc] of [[0,'holly',2495,2990,1],[1,'rhododendron',2445,2995,.95],[2,'beautyberry',2505,3040,.9],[3,'sweetspire',2540,3015,.9]])plant('end-'+j,type,x,y,sc);
bed('unfinished-east',3060,2730,80,124,'unfinished');add('new-tree-east',3060,2710,'sapling');add('work-stakes-east',3060,2760,'stakes');

    // The physical west gate remains, now describing the Treasury courtyard.
    const mini=z.minis.find(m=>m.id==='field-thorn');
    if (mini) {
      Object.assign(mini,{type:'treasury',name:"Scornfang's Treasury",x:330,y:2840,site:'supply-entrance',trapPosts:[]});
      if (game.s.quests['quest-2']?.paid || game.s.discovered['vale:bundle-0'] || game.s.discovered['vale:bundle-1'] ||
          game.s.treasuryRecovery?.vale?.captainVictories>0) mini.cleared=true;
      station('field-thorn-guard-pair-0',[[170,2760],[460,2690]]);
      station('field-thorn-guard-pair-1',[[465,2980],[170,3020]]);
      for (const e of z.enemies.filter(e=>e.mini===mini.id)) {
        if(mini.cleared) {e.hp=0;e.deathPaid=true;}
      }
      if(mini.cleared) for(const [key,p] of Object.entries(pending))
        if(p.zone==='vale'&&p.base?.mini===mini.id) delete pending[key];
      const gate=z.npcs.find(n=>n.id==='mini-field-thorn');
      if(gate) gate.name=mini.name;
      const door=z.npcs.find(n=>n.id==='supply-entrance');
      if(door) door.mini=mini.id;
    }
    // Defensive permissions and trap geometry follow the compounds, not the
    // historic names of their walls. The estate retains the old watch bonus.
    z.perimeters=z.perimeters.filter(p=>p.id!=='stronghold-goblin-road-fort-wall-');
    z.perimeters.push({id:'stronghold-goblin-road-fort-wall-',x:1920,y:1090,X:2380,Y:1580}, {id:'stronghold-skeleton-watch-wall-',x:2300,y:2110,X:3130,Y:3130});
    for(const t of z.ownerDefensiveTraps) {
      if(t.owner==='goblin-road-fort') Object.assign(t,{x:1900,y:t.index===3100?1115:1390});
      if(t.owner==='skeleton-watch') Object.assign(t,{x:t.index===3202?2635:2890,y:2070});
    }
    // Keep the eight existing patrol indices. Walk to a clear perimeter
    // waypoint through the pedestrian gate instead of the old watch walls.
    for(const [i,x,y,name] of [[4,2240,2280,'Winter estate perimeter'],[5,2520,2590,'Forest Crypt perimeter']]) {
      const n=z.npcs.find(n=>n.id==='thorn-trailhead-'+i);
      if(n) Object.assign(n,{x,y,name:'Scout tracks · '+name});
    }
    // Never put a solid over a player-owned construction, player, active
    // combatant or captive. The pre-rebuild v4 layout can also place idle
    // ordinary enemies against a new wall. Move only those blocked idle
    // positions/homes to the nearest clear spot, preserving their identities.
    const prior=new Map(live.props.map(p=>[p.id,p]));
    const solids=z.props.filter(p=>!p.decorative&&p.r);
    const changed=solids.filter(p=>JSON.stringify(prior.get(p.id))!==JSON.stringify(p));
    const overlaps=(a,p)=>p.greenwoodWall
      ? game.distanceToSegment(a,p.greenwoodWall.a,p.greenwoodWall.b)<(a.r||15)+5
      : Math.hypot(a.x-p.x,a.y-p.y)<p.r+(a.r||15);
    const fixed=[...live.buildings,...(game.zoneId==='vale'?[game.hero,...game.activeParty()]:[]),
      ...z.npcs.filter(n=>n.presentation==='mobile-captive')];
    if(changed.some(p=>fixed.some(a=>overlaps(a,p)))) return live;
    const clear=(a)=>a.x>55&&a.y>55&&a.x<3145&&a.y<3145&&
      !solids.some(p=>overlaps(a,p))&&!fixed.some(p=>Math.hypot(a.x-p.x,a.y-p.y)<(a.r||15)+(p.r||15));
    const nearby=(a)=>{
      for(let r=20;r<=140;r+=20) for(let i=0;i<16;i++){
        const angle=i*Math.PI/8,p={...a,x:a.x+r*Math.cos(angle),y:a.y+r*Math.sin(angle)};
        if(clear(p))return {x:p.x,y:p.y};
      }
      return null;
    };
    for(const e of z.enemies.filter(e=>e.hp>0)){
      const atBlocked=changed.some(p=>overlaps(e,p));
      const homeBlocked=e.home&&changed.some(p=>overlaps({...e.home,r:e.r},p));
      if(!atBlocked&&!homeBlocked)continue;
      if(e.aggro||e.motion||e.telegraph||e.returning||e.type==='boss'||e.summon)return live;
      if(atBlocked){const pos=nearby(e);if(!pos)return live;Object.assign(e,pos);}
      if(homeBlocked){
        const old=e.home,home=nearby({...old,r:e.r});if(!home)return live;e.home=home;
        for(const p of Object.values(pending)) if(p.zone==='vale'&&p.base?.home&&
          (p.base.id===e.id||Math.hypot(p.base.home.x-old.x,p.base.home.y-old.y)<1)){
          p.base.home={...home};Object.assign(p.base,home);
        }
      }
      for(const key of ['path','pathTarget','idleWanderTarget'])delete e[key];
    }
    if(z.props.length>640) return live;
    for (const k of ['props','npcs','enemies','nodes','roads','footpaths','greenwoodRoutes','greenwoodRoadKinds','minis','ownerDefensiveTraps','perimeters'])
      live[k]=z[k];
    game.s.pending=pending;
    if(game.s.zone==='vale')for(const u of game.s.party.filter(u=>u.order?.id==='tribute-vale-woodland-cache')){
      delete u.order.journey;game.clearGatheringIntent(u);
    }
    live.greenwoodCompoundRevision=1;
    return live;
  }
  // Owner-approved follow-up to the compound exchange. Different revision so
  // existing #978 preview saves and historical v4 campaigns receive it once.
  const hamletRetry = new WeakMap();
  function relocateGardenerHamlet(game, z) {
    if (z.id !== 'vale' || z.greenwoodCompoundRevision !== 1) return z;
    const refuge = z.npcs.find(n => n.id === 'minor' && n.kind === 'rest');
    if (!refuge) return z;
    refuge.name = 'Gardener Hamlet';
    if (z.greenwoodGardenerHamletRevision === 1) return z;
    if ((hamletRetry.get(z) ?? -Infinity) > game.s.time) return z;
    hamletRetry.set(z, game.s.time + 1);
    const locations = [
      ['settlement-minor-0', 2055, 2160],
      ['greenwood-working-cellar', 370, 1560],
      ['settlement-minor-3', 1080, 1810],
    ];
    const owned = p => p.owned || p.playerOwned || p.custom;
    const moving = locations.map(([id,x,y]) => {
      const p = z.props.find(p => p.id === id && !owned(p));
      return p && { ...p, x, y };
    });
    const cellars = z.npcs.find(n => n.id === 'den-ruins' && n.sideDungeon);
    const lantern = z.props.find(p => p.id === 'greenwood-owner-public-light-hamlet');
    if (moving.some(p => !p) || !cellars || !lantern || z.props.length >= 640) return z;
    const pack = z.enemies.filter(e => e.pack === 'vale-pack-8' && !e.summon)
      .sort((a,b) => game.idOrder(a,b));
    if (pack.some(e => e.hp > 0 && (e.aggro || e.motion || e.telegraph || e.returning))) return z;
    const targets = [{x:1240,y:2140},{x:1300,y:2060},{x:1175,y:1950}];
    const servicePoint = {x:2090,y:2260};
    const fixed = [...z.buildings, ...z.props.filter(p => !p.decorative && p.r &&
      !locations.some(([id]) => id === p.id)), ...z.enemies.filter(e => e.hp > 0 && !pack.includes(e)),
      ...z.npcs.filter(n => n.presentation === 'mobile-captive'),
      ...(game.zoneId === 'vale' ? [game.hero,...game.activeParty()] : [])];
    const overlaps = (a,b) => b.greenwoodWall
      ? game.distanceToSegment(a,b.greenwoodWall.a,b.greenwoodWall.b)<(a.r||15)+5
      : Math.hypot(a.x-b.x,a.y-b.y)<(a.r||15)+(b.r||15);
    if (moving.some(p => fixed.some(a => overlaps(p,a))) ||
        [servicePoint,{x:1120,y:2040},...targets].some(p => fixed.some(a => overlaps(p,a))))
      return z;
    // No new monsters, rewards, site IDs or interior instances. Existing
    // pending ringleaders follow their original member's new home.
    for (const [i,e] of pack.entries()) {
      const old = e.home, home = targets[Math.min(i, targets.length-1)];
      for (const pending of Object.values(game.s.pending))
        if (pending.zone === 'vale' && pending.base?.pack === e.pack && pending.base.home &&
            (pending.base.id === e.id || Math.hypot(pending.base.home.x-old.x,pending.base.home.y-old.y)<1)) {
          pending.base.home = {...home}; Object.assign(pending.base,home);
        }
      Object.assign(e,home,{home:{...home}});
      for (const key of ['path','pathTarget','idleWanderTarget']) delete e[key];
    }
    z.props = z.props.map(p => moving.find(m => m.id === p.id) || p);
    z.props.push({...lantern,id:'greenwood-gardener-refuge-light',x:2035,y:2350});
    Object.assign(refuge,{x:2055,y:2160,servicePoint});
    Object.assign(cellars,{x:1120,y:2040});
    if (game.s.refugeSite?.zone === 'vale' && game.s.refugeSite.id === 'minor')
      Object.assign(game.s.refugeSite,servicePoint);
    const smoothApproach = raw => {
      const points = raw.map(([x,y]) => ({x,y})), out = [points[0]];
      const d = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
      for (let i=1;i<points.length-1;i++) {
        const [a,b,c] = points.slice(i-1,i+2),
          r = Math.min(45,d(a,b)*.35,d(b,c)*.35),
          s = {x:b.x+(a.x-b.x)*r/d(a,b),y:b.y+(a.y-b.y)*r/d(a,b)},
          e = {x:b.x+(c.x-b.x)*r/d(b,c),y:b.y+(c.y-b.y)*r/d(b,c)};
        out.push(s);
        for (let j=1;j<=8;j++) {
          const t=j/8,u=1-t;
          out.push({x:u*u*s.x+2*u*t*b.x+t*t*e.x,y:u*u*s.y+2*u*t*b.y+t*t*e.y});
        }
      }
      out.push(points.at(-1));
      return out;
    };
    for (const raw of [
      [[1020,2183],[1080,2150],[1120,2090]],
      [[1095,1660],[1120,1715],[1115,1770],[1115,1810]],
      [[2080,2304],[2090,2260],[2090,2240]],
    ]) {
      const points = smoothApproach(raw);
      z.footpaths.push(points);
      z.greenwoodRoutes.push({kind:'path',points});
    }
    z.greenwoodGardenerHamletRevision = 1;
    return z;
  }
  const estateArt=(()=>{
const poly=(c,points,fill,stroke=null,w=1)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
const line=(c,x,y,X,Y,color,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()};
const oval=(c,x,y,rx,ry,fill,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=1;c.strokeStyle=stroke;c.stroke()}};
function drawEstateGround(ctx,screen,props){
 const gardenPaths=props.find(p=>p.gardenAsset==='paths')?.gardenPaths; if(!gardenPaths)return;
 const corners=[[2300,2110],[3130,2110],[2300,3130],[3130,3130]].map(([x,y])=>screen({x,y}));
 const w=ctx.canvas?.width||Infinity,h=ctx.canvas?.height||Infinity;
 if (corners.every(p=>p.x < -200)||corners.every(p=>p.y < -200)||corners.every(p=>p.x > w+200)||corners.every(p=>p.y > h+200)) return;
 const P=(x,y)=>({x,y}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const e of props.filter(p=>p.gardenAsset==='bed')){
  const {x,y,w,h,status}=e,corner=Math.min(w,h)*.15;
  const shape=(e.contour?e.contour.map(p=>[p.x,p.y]):[[x-w/2+corner,y-h/2],[x+w/2-corner,y-h/2],[x+w/2,y-h/2+corner],[x+w/2,y+h/2-corner],[x+w/2-corner,y+h/2],[x-w/2+corner,y+h/2],[x-w/2,y+h/2-corner],[x-w/2,y-h/2+corner]]).map(([x,y])=>{let q=screen({x,y});return[q.x,q.y]});
  poly(ctx,shape,status==='unfinished'?'#89745a':status==='service'?'#80765a':status==='woodland'?'#5d6047':'#625e48',e.formal?'#89936a':status==='woodland'?'#7c8460':'#a6a184',e.formal?3.5:2);
  if(e.formal)poly(ctx,shape.map(([x,y])=>[x,y+1]),null,'#4d6947',1.6);
  if(status==='unfinished'){for(let k=-1;k<=1;k++){let a=screen({x:x-w*.34,y:y+k*h*.22}),b=screen({x:x+w*.34,y:y+k*h*.22});line(ctx,a.x,a.y,b.x,b.y,'#6f5945',2.4);}}
 }
 // Restrained, weathered crushed-stone walks — no full-sized road rendering.
 const origin=screen(P(0,0)),px=screen(P(1,0)),py=screen(P(0,1));
 ctx.save();ctx.transform(px.x-origin.x,px.y-origin.y,py.x-origin.x,py.y-origin.y,origin.x,origin.y);
 ctx.lineJoin=ctx.lineCap='round';
 for(const {points,w,turf} of gardenPaths){
  const trace=()=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));};
  trace();ctx.strokeStyle=turf?'#53664488':'#575d4788';ctx.lineWidth=w+4;ctx.stroke();
  trace();ctx.strokeStyle=turf?'#829568':'#8f896e';ctx.lineWidth=w;ctx.stroke();
  trace();ctx.strokeStyle=turf?'#8c9c71':'#a8a086';ctx.lineWidth=w-4;ctx.stroke();
  if(turf)continue;
  // modest embedded gravel texture, deterministic and much lighter than cart tracks
  let chain=0;
  for(let i=1;i<points.length;i++){let A=points[i-1],B=points[i],d=dist(A,B);
   if(!d)continue;for(let t=(13-chain%13)%13;t<d;t+=13){let f=t/d,off=Math.sin((chain+t)*.13)*w*.24,x=A.x+(B.x-A.x)*f-(B.y-A.y)/d*off,y=A.y+(B.y-A.y)*f+(B.x-A.x)/d*off;
     ctx.fillStyle='#968d7555';ctx.beginPath();ctx.ellipse(x,y,1.5,1,0,0,Math.PI*2);ctx.fill();}
   chain+=d;
  }
 }
 ctx.restore();

};
function bloom(c,x,y,col,center,sz=2.4){for(let k=0;k<4;k++){let a=k*Math.PI/2;oval(c,x+Math.cos(a)*sz*.7,y+Math.sin(a)*sz*.60,sz*.72,sz*.62,col)}oval(c,x,y,sz*.43,sz*.43,center)}
function drawEstateAsset(c,e,p,profile){const a=e.gardenAsset;if(a==='bed'||a==='paths')return;
 c.save();c.translate(p.x,p.y);let seed=0;for(const ch of e.id)seed=(seed*31+ch.charCodeAt(0))>>>0;const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const s=e.scale||1;c.scale(s,s);
 if(a==='wall'){
   const w=e.greenwoodWall,dx=(w.b.x-w.a.x-w.b.y+w.a.y)*.76/2,dy=(w.b.x-w.a.x+w.b.y-w.a.y)*.27/2;
   const A=[-dx,-dy],B=[dx,dy];line(c,A[0],A[1]+4,B[0],B[1]+4,'#20382c66',15);
   poly(c,[[A[0],A[1]],[B[0],B[1]],[B[0],B[1]-44],[A[0],A[1]-44]],'#8b927d','#4d5c4e',1.4);
   for(let h=8;h<44;h+=10){line(c,A[0],A[1]-h,B[0],B[1]-h,'#626e60',1);line(c,A[0],A[1]-h-1,B[0],B[1]-h-1,'#a5aa90',1);}
   const n=Math.ceil(Math.hypot(dx*2,dy*2)/18);for(let row=0;row<4;row++)for(let j=0;j<n;j++){let t=(j+.5*(row%2))/n,x=A[0]+(B[0]-A[0])*t,y=A[1]+(B[1]-A[1])*t-row*10;line(c,x,y-8,x,y,'#626e60',.9)}
   poly(c,[[A[0]-4,A[1]-44],[B[0]-4,B[1]-44],[B[0]+4,B[1]-49],[A[0]+4,A[1]-49]],'#b7b99b','#6e7967',1);c.restore();return;
 }
 if(a==='pier'||a==='gate'){const pier=(x,y,h)=>{poly(c,[[x-9,y],[x,y+4],[x+9,y],[x+9,y-h],[x,y-h-4],[x-9,y-h]],'#818a76','#4e5e50');poly(c,[[x,y+4],[x+9,y],[x+9,y-h],[x,y-h+4]],'#687561');for(let j=10;j<h;j+=11)line(c,x-9,y-j,x,y-j+4,'#566650',1);poly(c,[[x-13,y-h],[x,y-h-7],[x+13,y-h],[x,y-h+6]],'#b8bc9f','#697662');};
 if(a==='pier')pier(0,0,57);
 else{
   const w=e.gateWidth/2,ux=.76,uy=e.axis==='x'?.27:-.27;
   const dx=w*ux,dy=w*uy,h=e.carriage?75:55,arch=e.carriage?21:14;
   const ends=[[-dx,-dy],[dx,dy]];
   for(const [x,y] of ends){pier(x,y,h);poly(c,[[x-15,y-h-3],[x,y-h-10],[x+15,y-h-3],[x,y-h+4]],'#c3c2a0','#657262');oval(c,x,y-h-11,3.8,4.8,'#b4ac83','#6d7862');if(e.carriage){const Lx=x+5,Ly=y-h+25;poly(c,[[Lx-5,Ly-6],[Lx+5,Ly-6],[Lx+4,Ly+5],[Lx-4,Ly+5]],'#d4b77f','#4a5142',1.3);poly(c,[[Lx-7,Ly-6],[Lx,Ly-11],[Lx+7,Ly-6]],'#4b5547','#404b3f');line(c,Lx,Ly-6,Lx,Ly+5,'#555943',1);}}
   const curve=(off)=>Array.from({length:25},(_,i)=>{let t=i/12-1;return [t*dx,t*dy-h-arch*Math.sqrt(Math.max(0,1-t*t))+off]});
   const outer=curve(-5),inner=curve(5);
   poly(c,[...outer,...inner.reverse()],'#9ea58b','#566552',1.4);
   for(let i=0;i<outer.length;i+=3){let o=outer[i],v=curve(5)[i];line(c,o[0],o[1],v[0],v[1],'#707c69',1.1)}
   poly(c,[[-6,-h-arch-6],[6,-h-arch-6],[4,-h-arch+8],[-4,-h-arch+8]],'#c6c4a3','#657461');
   // Both leaves swing inward; horizontal projection follows the wall normal.
   const L=e.gateWidth*.43,inx=e.axis==='x'?-.76:.76,iny=.27;
   for(const [x,y] of ends){const X=x+inx*L,Y=y+iny*L,H=e.carriage?46:38;
     const iron='#3b453d',trim='#a29d77';
     poly(c,[[x,y-2],[X,Y-2],[X,Y-H],[x,y-H]],'#52604b22',iron,1.7);
     for(let i=0;i<=6;i++){let t=i/6,xx=x+(X-x)*t,yy=y+(Y-y)*t;line(c,xx,yy-1,xx,yy-H+3,iron,2);poly(c,[[xx-2.4,yy-H+4],[xx,yy-H-2],[xx+2.4,yy-H+4]],trim,iron,.55)}
     line(c,x,y-11,X,Y-11,iron,2.4);line(c,x,y-H+8,X,Y-H+8,iron,2);
     for(let t of [.25,.72]){let xx=x+(X-x)*t,yy=y+(Y-y)*t-H*.56;oval(c,xx,yy,3.2,5.5,'#8d8f6c',iron)}
     oval(c,X-2,Y-H*.42,2.2,2.4,'#cebb82',iron);
   }
   if(e.carriage){poly(c,[[-12,-h-arch-5],[12,-h-arch-5],[11,-h-arch+12],[0,-h-arch+19],[-11,-h-arch+12]],'#665b80','#c0af80',1.6);c.save();c.translate(0,-h-arch+6);c.scale(.9,.9);profile(c,true);c.restore()}
   else oval(c,0,-h-arch,4,3.6,'#b8b18b','#687461');
 }c.restore();return;}
 if(['dogwood','redbud','holly'].includes(a)){
  oval(c,0,1,20,6,'#273e3044');const holly=a==='holly',red=a==='redbud';
  line(c,0,0,0,-43,'#776b53',5);line(c,-1,-17,-18,-42,'#766b53',3);line(c,0,-24,20,-50,'#766b53',3);line(c,0,-37,-6,-65,'#84745d',3);
  let lobes=holly?[[0,-62,15,30],[-12,-43,13,24],[12,-43,13,23],[0,-34,19,20]]:[[-20,-43,21,15],[17,-46,22,17],[-5,-62,22,18],[6,-40,24,16],[-25,-59,15,12],[21,-65,15,12]];
  for(const [x,y,rx,ry] of lobes){oval(c,x,y,rx,ry,holly?'#385d46':'#526e4c','#40583f');oval(c,x-3,y-3,rx*.82,ry*.82,holly?'#4b7350':'#6d8958');oval(c,x-rx*.22,y-ry*.44,rx*.51,ry*.44,holly?'#608354':'#80965f');
   for(let i=0;i<(holly?8:9);i++){let t=rand()*6.28,r=Math.sqrt(rand())*.85,xx=x+Math.cos(t)*rx*r,yy=y+Math.sin(t)*ry*r;if(holly){oval(c,xx,yy,3.2,1.6,'#78915e')} else if(red){oval(c,xx,yy,3.8,2.6,rand()>.5?'#b981a1':'#c99ab4');oval(c,xx+1,yy-1,1.7,1.2,'#dbb0bd')}else bloom(c,xx,yy,rand()>.4?'#e4ddbb':'#d0d5aa','#9b9c67',2.6);}
  }c.restore();return;
 }
 if(['rhododendron','beautyberry','sweetspire'].includes(a)){
  oval(c,0,2,26,8,'#243b2b38');for(let k=0;k<6;k++){let x=(k-2.5)*8,y=-8-rand()*13;line(c,0,0,x,y,'#827353',2);oval(c,x,y,13,11,k%2?'#506c48':'#5f7d50','#435f46');for(let j=0;j<8;j++){let xx=x+(rand()-.5)*20,yy=y+(rand()-.5)*13;oval(c,xx,yy,4,2,'#7e9661');if(a==='rhododendron'&&j%2===0)bloom(c,xx,yy-3,'#c9a0ab','#936f83',2.8);if(a==='sweetspire'&&j%3===0){for(let n=0;n<4;n++)oval(c,xx+n*2,yy-n*1.8,1.7,1.2,'#dddab6')}}}
  c.restore();return;
 }
 if(a==='fern'){for(let k=0;k<8;k++){const ang=k*Math.PI/4,X=Math.cos(ang)*15,Y=Math.sin(ang)*8-7;line(c,0,0,X,Y,'#80945f',1.4);for(let j=1;j<6;j++){let f=j/6;line(c,X*f,Y*f,X*f+Math.cos(ang+1.1)*4*(1-f),Y*f+Math.sin(ang+1.1)*5*(1-f),'#668d54',2.2);line(c,X*f,Y*f,X*f+Math.cos(ang-1.1)*4*(1-f),Y*f+Math.sin(ang-1.1)*5*(1-f),'#668d54',2.2)}}c.restore();return}
 if(a==='sapling'){oval(c,0,2,12,4,'#605140');line(c,-7,2,-7,-27,'#b39a6c',2);line(c,4,2,4,-27,'#b39a6c',2);line(c,0,0,0,-30,'#786d4c',2.5);for(let j=0;j<6;j++)oval(c,(rand()-.5)*15,-18-rand()*15,5,4,'#789659','#526d4f');line(c,-7,-17,4,-17,'#b6a17d',1);}
 if(a==='stakes'){for(const x of [-12,12])line(c,x,0,x,-15,'#a78b60',2);line(c,-12,-12,12,-12,'#ceb78a',1)}
 if(a==='nursery'){for(let j=0;j<4;j++){const x=(j-1.5)*11;poly(c,[[x-5,-2],[x+5,-2],[x+3,6],[x-3,6]],'#99775c','#705e4b');oval(c,x,-6,6,4,'#657f4f');}}
 c.restore();
}

return {drawEstateGround,drawEstateAsset};
})();

  const api = {
    relocateCompounds,
    ...estateArt,
    configure,
    install,
    riverBanks,
    hash,
    plan,
    drawFlowers,
    drawNature,
    drawFacility,
    wheelFrame,
    drawRoofCourses,
    drawRoads,
    prepareRoadPaint,
    drawWall,
    drawGround,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeGreenwoodLandscape = api;
})(typeof window !== 'undefined' ? window : globalThis);
