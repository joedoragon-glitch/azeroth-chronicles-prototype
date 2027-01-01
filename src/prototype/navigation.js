/* Collision, line-of-sight and pathfinding. Same rules for every platform. */
(function (root) {
  'use strict';
  function install(Campaign, D, R, dungeonIds) {
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    // Runtime collision applies to terrain and scenery only, not other actors.
    // Opt-in and unsaved. Navigation/terrain diagnostics no longer inspect actors.
    // Crowd diagnostics are disabled without their per-call wrappers.
    // The separate opt-in enemy route observer below adds only a cheap
    // WeakMap guard to native route/planner calls when not recording.
    const diagnosticSessions = new WeakMap();
    // Renderer-recording-only, per-update route attribution. Never saved and
    // never enabled by ordinary gameplay or by the separate crowd recorder.
    const enemyRouteTraces = new WeakMap();
    const diagnosticMetrics = [
      'moveCalls',
      'moveMs',
      'moveSegmentCalls',
      'segmentCalls',
      'segmentMs',
      'segmentPoints',
      'blockedCalls',
      'blockedMs',
      'routeCalls',
      'routeMs',
      'companionRouteCalls',
      'companionRouteMs',
      'companionFollowCalls',
      'companionFollowMs',
      'companionTravelClearCalls',
      'companionTravelClearMs',
    ];
    const diagnosticNow = () => performance.now();
    function diagnosticSummary(values) {
      if (!values.length) return { samples: 0, mean: 0, p95: 0, max: 0 };
      const sorted = values.slice().sort((a, b) => a - b);
      const round = (x) => Math.round(x * 100) / 100;
      return {
        samples: values.length,
        mean: round(values.reduce((a, b) => a + b, 0) / values.length),
        p95: round(sorted[Math.floor((values.length - 1) * 0.95)]),
        max: round(sorted.at(-1)),
      };
    }
    const watchedMethods = [
      ['move', 'moveCalls', 'moveMs'],
      ['clearSegment', 'segmentCalls', 'segmentMs'],
      ['blocked', 'blockedCalls', 'blockedMs'],
      ['route', 'routeCalls', 'routeMs'],
      // Follow includes path planning and segment checks; these are nested
      // timings, never additive. In particular, the companion A* search does
      // not use the normal route() method.
      ['companionRoute', 'companionRouteCalls', 'companionRouteMs'],
      ['followCompanion', 'companionFollowCalls', 'companionFollowMs'],
      ['companionTravelClear', 'companionTravelClearCalls', 'companionTravelClearMs'],
    ];
    // Non-critical route planning shares one finite budget across live
    // companion, delivery and tactical consumers. Keep unrelated gameplay
    // balance and sprite-scope fingerprints untouched.
    const routePlanningLimits = Object.freeze({
      groundProbesPerTick: 256,
      groundNodesPerTick: 48,
      terrainProbesPerTick: 768,
      terrainProbesPerSearch: 512,
      routeNodesPerTick: 240,
      routeNodesPerSearch: 120,
      // Enemy pursuit cannot consume the companion/delivery/regroup pool or
      // wait behind it indefinitely in a crowded active fight.
      pursuitTerrainProbesPerTick: 1024,
      pursuitRouteNodesPerTick: 320,
      // The authored Thorn introductory withdrawal has its own strict
      // frame budget; it must not steal ordinary pursuit/companion planning.
      thornRetreatProbesPerTick: 768,
      thornRetreatNodesPerTick: 240,
      // Passive patrol and captive each own a finite search pool;
      // neither blocks a frame with complete routes nor steals combat budget.
      thornPatrolProbesPerTick: 512,
      thornPatrolNodesPerTick: 160,
      thornEscortProbesPerTick: 512,
      thornEscortNodesPerTick: 160,
      // Active elites and the Frontier captain's patrol are independent
      // of ordinary pursuit, companions, Thorn's retreat and Mira's escort.
      eliteProbesPerTick: 768,
      eliteNodesPerTick: 240,
      captainPatrolProbesPerTick: 512,
      captainPatrolNodesPerTick: 160,
      // #615: each native asynchronous consumer has a separate ceiling.
      // Treasury support, Crown inspection, minister return, Vera and the
      // two guards cannot steal elite/ordinary/Thorn or companion budgets.
      supportApproachProbesPerTick: 512,
      supportApproachNodesPerTick: 160,
      cinderSelectionProbesPerTick: 512,
      cinderSelectionNodesPerTick: 160,
      cinderPatrolProbesPerTick: 512,
      cinderPatrolNodesPerTick: 160,
      cinderEscortProbesPerTick: 512,
      cinderEscortNodesPerTick: 160,
      cinderGuardProbesPerTick: 512,
      cinderGuardNodesPerTick: 160,
      cinderResponseProbesPerTick: 1024,
      cinderResponseNodesPerTick: 240,
      cinderAttackProbesPerTick: 1024,
      cinderAttackNodesPerTick: 240,
      cinderReturnProbesPerTick: 512,
      cinderReturnNodesPerTick: 160,
    });
    const groundTrips = new WeakMap(),
      terrainTrips = new WeakMap(),
      movementPlanFrames = new WeakMap(),
      routePlanningFrames = new WeakMap();
    const patrolResumes = new WeakMap();
    const sceneryReady = new WeakSet();
    // Sight samples can be 20 units apart. Strict distance tests need more
    // than 10 on either side for rays. Keep the original walking clearance.
    const wallHalfWidth = radius => radius === 0 ? 11 : 5;
    // This shortlist exists only during one synchronous line/segment query.
    // No cache survives the return, so subsequent in-place geometry edits are fresh.
    const propQueries = new WeakMap();
    function collisionProps(game, z, x, y, radius, cells) {
      const query = propQueries.get(game),
        props = z?.props;
      if (
        (!query && !cells) ||
        !props ||
        props.length < 80 ||
        !Number.isFinite(radius) ||
        radius < 0 ||
        !Number.isFinite(x) ||
        !Number.isFinite(y)
      )
        return props;
      // Neighbouring Cindermaw probes share a conservative prop shortlist
      // only until this synchronous advance yields. Keep exact collision tests.
      if (cells && z.id === 'crown' && radius === 15) {
        const left = Math.floor(x / 256) * 256, top = Math.floor(y / 256) * 256,
          key = left + ':' + top;
        if (!cells.has(key))
          cells.set(key, propsInBounds(props, {
            left, top, right: left + 256, bottom: top + 256, padding: radius,
          }));
        return cells.get(key);
      }
      if (!query) return props;
      if (query.props !== props || query.length !== props.length) {
        query.props = props;
        query.length = props.length;
        query.reads = 0;
        query.candidates = null;
      }
      // Early obstructions and short moves don't pay for a shortlist.
      if (++query.reads <= (z?.id === 'vale' && z.greenwoodRedesignScene ? 2 : 8)) return props;
      if (!query.candidates) query.candidates = propsInBounds(props, query);
      return query.candidates;
    }
    function propsInBounds(props, query) {
      return props.filter((p) => {
        const r =
          Math.max(
            0,
            p.r || 0,
            R.sceneryTraversal.radii[p.structure] || 0,
            p.greenwoodWall
              ? Math.hypot(
                  p.greenwoodWall.a.x - p.greenwoodWall.b.x,
                  p.greenwoodWall.a.y - p.greenwoodWall.b.y,
                ) /
                  2 +
                  wallHalfWidth(query.padding)
              : 0,
          ) + query.padding;
        return (
          ![r, p.x, p.y, p.r].every(Number.isFinite) ||
          (p.x + r >= query.left &&
            p.x - r <= query.right &&
            p.y + r >= query.top &&
            p.y - r <= query.bottom)
        );
      });
    }
    const companionTrips = new WeakMap(),
      laborThreatFrames = new WeakMap(),
      unsupportedPursuits = new WeakSet();
    // Clip the entire segment against the wall footprint. A sampled ray can
    // miss a corner even when the partition itself is many samples thick.
    function crosses(a, b, x1, x2, y1, y2, radius, wall) {
      const dx = b.x - a.x, dy = b.y - a.y;
      let lo = 0, hi = 1;
      if (dx === 0) {
        if (a.x <= x1 - radius || a.x >= x2 + radius) return false;
      } else {
        const l = (x1 - radius - a.x) / dx, h = (x2 + radius - a.x) / dx;
        lo = Math.max(lo, Math.min(l, h));
        hi = Math.min(hi, Math.max(l, h));
      }
      if (dy === 0) {
        if (a.y <= y1 - radius || a.y >= y2 + radius) return false;
      } else {
        const l = (y1 - radius - a.y) / dy, h = (y2 + radius - a.y) / dy;
        lo = Math.max(lo, Math.min(l, h));
        hi = Math.min(hi, Math.max(l, h));
      }
      if (lo >= hi) return false;
      if (!wall?.gaps?.length) return true;
      // Both ends of the clipped interval must fit inside the same opening.
      const axis = wall.axis, delta = b[axis] - a[axis];
      const start = a[axis] + delta * lo, end = a[axis] + delta * hi;
      return !wall.gaps.some(([l,h]) =>
        Math.min(start,end) > l + radius && Math.max(start,end) < h - radius);
    }
    const masonry = new Map(R.sideDungeons.filter(s => s.masonry).map(s => [s.id, s.masonry]));
    const sideRooms = new Set(R.sideDungeons.map(s => s.id));
    class Navigation {
      // Attacks that normally skip sight (airborne strikes, area effects)
      // still respect room boundaries and structural posts. Ignore furniture.
      interiorAttackBlocked(a, b) {
        if (this.interiorWallBetween(a, b)) return true;
        const id = this.s.zone;
        if (sideRooms.has(id)) {
          for (const p of this.s.zones[id]?.props || [])
            if (!p.decorative && p.id?.startsWith('side-wall-') &&
                this.distanceToSegment(p, a, b) < p.r) return true;
        }
        const layout = R.dungeonArchitecture[id] || R.treasuryArchitecture[id];
        if (!layout) return false;
        const steps = Math.ceil(dist(a, b) / 8);
        for (let i = 1; i < steps; i++)
          if (this.blocked(a.x + (b.x - a.x) * i / steps,
              a.y + (b.y - a.y) * i / steps, id, 0, true)) return true;
        return false;
      }
      interiorWallBetween(a, b, radius = 0) {
        const id = this.s.zone;
        const walls = R.dungeonArchitecture[id]?.partitions ??
          R.treasuryArchitecture[id]?.partitions ?? R.treasuryWalls[id];
        if (walls) {
          for (const w of walls)
            if (crosses(a,b,w.x1,w.x2,w.y1,w.y2,radius,w)) return true;
        } else if (masonry.has(id)) {
          for (const [x,y,u,v] of masonry.get(id))
            if (crosses(a,b,x,u,y,v,radius + 15)) return true;
        }
        return false;
      }
      startCrowdDiagnostics() {
        const existing = diagnosticSessions.get(this);
        if (existing?.recording) return;
        const session = existing || { rows: [], originals: [] };
        session.rows = [];
        session.current = null;
        session.recording = true;
        diagnosticSessions.set(this, session);
        for (const [name, count, elapsed] of watchedMethods) {
          const hadOwn = Object.hasOwn(this, name),
            original = this[name];
          session.originals.push({ name, hadOwn, original });
          // Capture the original implementation. No wrapper remains after Stop.
          this[name] = function (...args) {
            const row = session.current;
            if (!row) return original.apply(this, args);
            if (count) row[count]++;
            const started = elapsed ? diagnosticNow() : 0;
            const beforeSegments = row.segmentCalls;
            const beforeBlocked = row.blockedCalls;
            let result;
            try {
              result = original.apply(this, args);
            } finally {
              if (elapsed) row[elapsed] += diagnosticNow() - started;
              if (name === 'move') row.moveSegmentCalls += row.segmentCalls - beforeSegments;
              if (name === 'clearSegment') row.segmentPoints += row.blockedCalls - beforeBlocked;
            }
            return result;
          };
        }
      }
      stopCrowdDiagnostics() {
        const session = diagnosticSessions.get(this);
        if (!session?.recording) return;
        session.current = null;
        session.recording = false;
        for (const { name, hadOwn, original } of session.originals) {
          if (hadOwn) this[name] = original;
          else delete this[name];
        }
        session.originals = [];
      }
      crowdDiagnosticsBeginFrame() {
        const session = diagnosticSessions.get(this);
        if (!session?.recording) return;
        session.current = Object.fromEntries(diagnosticMetrics.map((key) => [key, 0]));
      }
      crowdDiagnosticsEndFrame() {
        const session = diagnosticSessions.get(this);
        if (!session?.current) return;
        session.rows.push(session.current);
        if (session.rows.length > 120) session.rows.shift();
        session.current = null;
      }
      crowdDiagnosticsReport() {
        const session = diagnosticSessions.get(this);
        const rows = session?.rows || [],
          metrics = {};
        for (const key of diagnosticMetrics)
          metrics[key] = diagnosticSummary(rows.map((row) => row[key]));
        return {
          recording: !!session?.recording,
          sampledSimulationTicks: rows.length,
          sampleLimit: 120,
          metrics,
          note: 'Opt-in, device-local only. Terrain and route timings are nested and include observation overhead; do not add timings or treat them as FPS. No actor-to-actor collision instrumentation remains.',
        };
      }
      crowdDiagnosticsDescribe() {
        const r = this.crowdDiagnosticsReport(), m = r.metrics;
        if (!r.sampledSimulationTicks)
          return 'Navigation diagnostics: no active gameplay ticks recorded. Start sampling, return to the game, and test movement or combat.';
        return (
          'Navigation diagnostics · ' + r.sampledSimulationTicks + ' ticks' +
          (r.recording ? ' (recording)' : '') +
          '\nMove ms mean/p95 ' + m.moveMs.mean + '/' + m.moveMs.p95 +
          ' · terrain segment ' + m.segmentMs.mean + '/' + m.segmentMs.p95 +
          ' · route ' + m.routeMs.mean + '/' + m.routeMs.p95 +
          '\nCompanion follow ms mean/p95 ' + m.companionFollowMs.mean + '/' +
          m.companionFollowMs.p95 + ' · companion A* ' +
          m.companionRouteMs.mean + '/' + m.companionRouteMs.p95 +
          '\nCalls/tick mean: move ' + m.moveCalls.mean +
          ', blocked terrain checks ' + m.blockedCalls.mean +
          ', segment points ' + m.segmentPoints.mean +
          '. Timings overlap; opt-in sampling has overhead.'
        );
      }
      reserveMovementPlan(unit) {
        // Keep general route-search limits without retaining actor grid state.
        const zone = this.s.zones[this.zoneId], at = this.s.time,
          limit = R.navigationPlanning.movementPlansPerTick;
        let frame = movementPlanFrames.get(this);
        if (!frame || frame.zone !== zone || frame.at !== at) {
          frame = { zone, at, plans: 0, otherPlans: 0 };
          movementPlanFrames.set(this, frame);
        }
        if (frame.plans >= limit || (unit !== this.hero && frame.otherPlans >= limit - 1))
          return false;
        frame.plans++;
        if (unit !== this.hero) frame.otherPlans++;
        return true;
      }
      gatheringUnit(u) {
        return u?.order?.type === 'gather' || u?.order?.type === 'deposit';
      }
      gatheringThreats() {
        let frame = laborThreatFrames.get(this);
        const z = this.s.zones[this.zoneId];
        if (frame?.zone === z && frame.time === this.s.time && frame.enemies === z.enemies)
          return frame.threats;
        const cfg = R.gatheringTravel;
        const threats = this.peace
          ? []
          : z.enemies
              .filter((e) => e.hp > 0 && !e.neutral && !e.returning)
              .map((e) => ({
                x: e.x,
                y: e.y,
                r:
                  Math.max(
                    this.enemyAcquisitionRange(e),
                    this.enemyRanged(e) ? this.enemyRangedRange(e) : 0,
                    e.type === 'boss' ? R.bossCadence.specialRange : 0,
                  ) + cfg.enemyMargin,
              }));
        laborThreatFrames.set(this, { zone: z, time: this.s.time, enemies: z.enemies, threats });
        return threats;
      }
      companionTravelClear(a, b, threats = [], origin = a) {
        if (!this.clearSegment(a, b)) return false;
        // A troop already caught inside awareness can leave it, while routes
        // from safety never deliberately enter the enemy's acquisition radius.
        return threats.every(
          (e) => this.distanceToSegment(e, a, b) >= Math.min(e.r, dist(e, origin)) - 0.001,
        );
      }
      // Incremental searches use the same collision geometry as the native
      // solvers. The caller controls how many authoritative blocked() probes
      // and node expansions may run in one simulation update.
      *budgetedRouteSafe(x, y) {
        if (!(yield { kind: 'blocked', args: [x, y, this.zoneId, 15] })) return { x, y };
        for (let r = 30; r < 450; r += 30)
          for (let i = 0; i < 24; i++) {
            const angle = (i * Math.PI) / 12,
              p = { x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r };
            if (!(yield { kind: 'blocked', args: [p.x, p.y, this.zoneId, 15] })) return p;
          }
        throw Error('No safe arrival');
      }
      *budgetedRouteSegment(a, b, radius = 15) {
        const n = Math.max(1, Math.ceil(dist(a, b) / 8));
        for (let j = 0; j <= n; j++) {
          const x = a.x + ((b.x - a.x) * j) / n,
            y = a.y + ((b.y - a.y) * j) / n;
          if (yield { kind: 'blocked', args: [x, y, this.zoneId, radius] }) return false;
        }
        return true;
      }
      *budgetedCompanionRoute(a, b, gathering = false) {
        const target = yield* this.budgetedRouteSafe(b.x, b.y),
          threats = gathering ? this.gatheringThreats() : [],
          step = R.gatheringTravel.gridStep,
          n = Math.ceil(this.zoneSize() / step),
          point = (id) => ({
            x: (id % n) * step + step / 2,
            y: Math.floor(id / n) * step + step / 2,
          }),
          game = this,
          clear = function* (p, q) {
            if (!(yield* game.budgetedRouteSegment(p, q))) return false;
            return threats.every((e) =>
              game.distanceToSegment(e, p, q) >= Math.min(e.r, dist(e, a)) - 0.001);
          },
          valid = new Map(),
          free = function* (id) {
            if (!valid.has(id)) {
              const p = point(id);
              valid.set(id, !(yield { kind: 'blocked', args: [p.x, p.y, game.zoneId, 15] }));
            }
            return valid.get(id);
          };
        if (yield* clear(a, target)) return [target];
        const near = function* (p) {
          const out = [],
            cx = Math.floor(p.x / step), cy = Math.floor(p.y / step);
          for (let dx = -2; dx <= 2; dx++)
            for (let dy = -2; dy <= 2; dy++) {
              const x = cx + dx, y = cy + dy, id = y * n + x;
              if (x >= 0 && y >= 0 && x < n && y < n &&
                  (yield* free(id)) && (yield* clear(p, point(id)))) out.push(id);
            }
          return out.sort((i, j) => dist(point(i), p) - dist(point(j), p)).slice(0, 8);
        };
        const starts = yield* near(a), ends = new Set(yield* near(target));
        if (!starts.length || !ends.size) return [];
        const heap = [], cost = new Map(), parents = new Map(),
          push = (id, g) => {
            const item = { id, g, f: g + dist(point(id), target) };
            let i = heap.length;
            heap.push(item);
            while (i) {
              const p = (i - 1) >> 1;
              if (heap[p].f <= item.f) break;
              heap[i] = heap[p];
              i = p;
            }
            heap[i] = item;
          },
          pop = () => {
            const first = heap[0], last = heap.pop();
            if (heap.length) {
              let i = 0;
              while (i * 2 + 1 < heap.length) {
                let j = i * 2 + 1;
                if (j + 1 < heap.length && heap[j + 1].f < heap[j].f) j++;
                if (heap[j].f >= last.f) break;
                heap[i] = heap[j];
                i = j;
              }
              heap[i] = last;
            }
            return first;
          };
        for (const id of starts) {
          const g = dist(a, point(id));
          cost.set(id, g);
          parents.set(id, null);
          push(id, g);
        }
        while (heap.length) {
          yield { kind: 'node' };
          const current = pop(), id = current.id;
          if (current.g !== cost.get(id)) continue;
          if (ends.has(id)) {
            const path = [target];
            for (let at = id; at !== null; at = parents.get(at)) path.push(point(at));
            path.reverse();
            const smooth = [];
            let from = a, j = 0;
            while (j < path.length) {
              let far = j;
              for (let k = path.length - 1; k > j; k--)
                if (yield* clear(from, path[k])) { far = k; break; }
              smooth.push(path[far]);
              from = path[far];
              j = far + 1;
            }
            return smooth;
          }
          const x = id % n, y = Math.floor(id / n), from = point(id);
          for (const [dx, dy] of [
            [1, 0], [-1, 0], [0, 1], [0, -1],
            [1, 1], [1, -1], [-1, 1], [-1, -1],
          ]) {
            const xx = x + dx, yy = y + dy, next = yy * n + xx;
            if (xx < 0 || yy < 0 || xx >= n || yy >= n || !(yield* free(next))) continue;
            const g = current.g + step * (dx && dy ? Math.SQRT2 : 1);
            if (g >= (cost.get(next) ?? Infinity) || !(yield* clear(from, point(next))))
              continue;
            cost.set(next, g);
            parents.set(next, id);
            push(next, g);
          }
        }
        return [];
      }
      *budgetedTacticalRoute(a, b, directed = false) {
        const target = yield* this.budgetedRouteSafe(b.x, b.y),
          step = 50, n = Math.ceil(this.zoneSize() / step),
          point = (id) => ({ x: (id % n) * step + 25, y: Math.floor(id / n) * step + 25 }),
          game = this;
        if (yield* this.budgetedRouteSegment(a, target)) return [target];
        // Test nearest anchors first for Crown combat. Expand to every
        // lawful anchor if the nearest pair cannot connect.
        const nearby = function* (p, firstOnly = false) {
          const out = [], cx = Math.floor(p.x / step), cy = Math.floor(p.y / step);
          for (let dx = -2; dx <= 2; dx++)
            for (let dy = -2; dy <= 2; dy++) {
              const x = cx + dx, y = cy + dy;
              if (x >= 0 && y >= 0 && x < n && y < n) out.push(y * n + x);
            }
          const byDistance = (x, y) => dist(point(x), p) - dist(point(y), p);
          if (firstOnly) out.sort(byDistance);
          const valid = [];
          for (const id of out) {
            const q = point(id);
            if (!(yield { kind: 'blocked', args: [q.x, q.y, game.zoneId, 15] }) &&
                (yield* game.budgetedRouteSegment(p, q))) {
              valid.push(id);
              if (firstOnly) break;
            }
          }
          return valid.sort(byDistance);
        };
        const starts = yield* nearby(a, directed), ends = yield* nearby(target, directed);
        if (!starts.length || !ends.length) return [];
        const search = function* (sources, goals) {
          const queue = [...sources],
            parents = new Map(sources.map((id) => [id, null])),
            destinations = new Set(goals), valid = new Map(),
            free = function* (id) {
              if (!valid.has(id)) {
                const p = point(id);
                valid.set(id, !(yield { kind: 'blocked', args: [p.x, p.y, game.zoneId, 15] }));
              }
              return valid.get(id);
            };
          // Crown combat needs a legal approach, not a shortest grid path.
          // Prefer cells near the goal. Keep every remaining cell for detours.
          const score = id => (id % n * step + 25 - target.x) ** 2 +
            (Math.floor(id / n) * step + 25 - target.y) ** 2;
          for (let at = 0; at < queue.length; at++) {
            yield { kind: 'node' };
            if (directed) {
              let best = at;
              for (let i = at + 1; i < queue.length; i++)
                if (score(queue[i]) < score(queue[best])) best = i;
              [queue[at], queue[best]] = [queue[best], queue[at]];
            }
            const id = queue[at];
            if (destinations.has(id)) {
              const path = [target];
              for (let j = id; j !== null; j = parents.get(j)) path.push(point(j));
              path.reverse();
              const smooth = [];
              let current = a, j = 0;
              while (j < path.length) {
                let far = j;
                for (let k = j + 1; k < path.length; k++) {
                  if (!(yield* game.budgetedRouteSegment(current, path[k]))) break;
                  far = k;
                }
                smooth.push(path[far]);
                current = path[far];
                j = far + 1;
              }
              return smooth;
            }
            const x = id % n, y = Math.floor(id / n), from = point(id);
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const xx = x + dx, yy = y + dy, next = yy * n + xx;
              if (xx < 0 || yy < 0 || xx >= n || yy >= n || parents.has(next) ||
                  !(yield* free(next)) ||
                  !(yield* game.budgetedRouteSegment(from, point(next)))) continue;
              parents.set(next, id);
              queue.push(next);
            }
          }
          return [];
        };
        const primary = yield* search([starts[0]], [ends[0]]);
        if (primary.length) return primary;
        return directed ? yield* search(yield* nearby(a), yield* nearby(target))
          : yield* search(starts, ends);
      }
      *groundRoute(origin, target) {
        // Direct sight first, then diagonal A*. Keep the alternate grid for narrow crossings.
        const path = yield* this.budgetedCompanionRoute(origin, target);
        if (path.length) return path;
        return yield* this.budgetedTacticalRoute(origin, target);
      }
      advanceGroundMove(order, dt) {
        const h = this.hero;
        if (order.zone !== this.zoneId || !Number.isFinite(order.x) ||
            !Number.isFinite(order.y) || order.neutral || dist(h, order) <= 25) {
          h.order = null;
          return;
        }
        // A fresh click, manual takeover or load drops the entire transient plan.
        let trip = groundTrips.get(order);
        if (!trip) {
          trip = { attempts: 0, slices: 0 };
          groundTrips.set(order, trip);
        }
        const blocked = () => {
          h.order = null;
          this.say('Path blocked.');
        };
        if (!trip.path) {
          // Bound total work too, so an isolated destination cannot search forever.
          if (++trip.slices > 90) return blocked();
          const result = this.advanceBudgetedRoute(h, order, 'ground', trip.pending);
          trip.pending = result.state;
          if (result.pending) return;
          if (!result.path.length) return blocked();
          trip.path = result.path;
        }
        const next = trip.path[0], before = dist(h, next);
        const speed = this.heroMoveSpeed() * this.hasteMovementFactor() *
          this.slowMovementFactor(h) * this.mireBogMovementFactor(h) * this.ashMovementFactor(h);
        if (dt <= 0 || speed <= 0 || this.masonRooted(h) || (this._shadowPins && this.shadowPinned(h))) return;
        // move checks the actual step. Only a stalled step needs a new plan.
        const moved = this.walkLeg(h, next, speed, dt, trip.path.length === 1 ? 20 : 0);
        if (dist(h, order) <= 25) h.order = null;
        else if (dist(h, next) < 1 && trip.path.length > 1) trip.path.shift();
        else if (dist(h, next) >= before && !(moved && this._stoneTurns?.has(h))) {
          if (++trip.attempts > 1) return blocked();
          trip.path = null;
        }
      }
      routePlanningLimits() {
        return routePlanningLimits;
      }
      advanceBudgetedRoute(a, b, mode, pending = null, gathering = false) {
        const cfg = routePlanningLimits, now = this.s.time,
          zone = this.zoneId, origin = { x: a.x, y: a.y },
          target = { x: b.x, y: b.y };
        let frame = routePlanningFrames.get(this);
        if (!frame || frame.zone !== zone || frame.time !== now) {
          frame = {
            zone, time: now,
            groundProbes: cfg.groundProbesPerTick,
            groundNodes: cfg.groundNodesPerTick,
            probes: cfg.terrainProbesPerTick,
            nodes: cfg.routeNodesPerTick,
            pursuitProbes: cfg.pursuitTerrainProbesPerTick,
            pursuitNodes: cfg.pursuitRouteNodesPerTick,
            thornRetreatProbes: cfg.thornRetreatProbesPerTick,
            thornRetreatNodes: cfg.thornRetreatNodesPerTick,
            thornPatrolProbes: cfg.thornPatrolProbesPerTick,
            thornPatrolNodes: cfg.thornPatrolNodesPerTick,
            thornEscortProbes: cfg.thornEscortProbesPerTick,
            thornEscortNodes: cfg.thornEscortNodesPerTick,
            eliteProbes: cfg.eliteProbesPerTick,
            eliteNodes: cfg.eliteNodesPerTick,
            captainPatrolProbes: cfg.captainPatrolProbesPerTick,
            captainPatrolNodes: cfg.captainPatrolNodesPerTick,
            supportApproachProbes: cfg.supportApproachProbesPerTick,
            supportApproachNodes: cfg.supportApproachNodesPerTick,
            cinderSelectionProbes: cfg.cinderSelectionProbesPerTick,
            cinderSelectionNodes: cfg.cinderSelectionNodesPerTick,
            cinderPatrolProbes: cfg.cinderPatrolProbesPerTick,
            cinderPatrolNodes: cfg.cinderPatrolNodesPerTick,
            cinderEscortProbes: cfg.cinderEscortProbesPerTick,
            cinderEscortNodes: cfg.cinderEscortNodesPerTick,
            cinderGuardProbes: cfg.cinderGuardProbesPerTick,
            cinderGuardNodes: cfg.cinderGuardNodesPerTick,
            cinderResponseProbes: cfg.cinderResponseProbesPerTick,
            cinderResponseNodes: cfg.cinderResponseNodesPerTick,
            cinderAttackProbes: cfg.cinderAttackProbesPerTick,
            cinderAttackNodes: cfg.cinderAttackNodesPerTick,
            cinderReturnProbes: cfg.cinderReturnProbesPerTick,
            cinderReturnNodes: cfg.cinderReturnNodesPerTick,
          };
          routePlanningFrames.set(this, frame);
        }
        let plan = pending;
        if (!plan || plan.zone !== zone || plan.mode !== mode ||
            plan.gathering !== gathering ||
            dist(plan.origin, origin) > 20 || dist(plan.target, target) > 20) {
          const generator = mode === 'ground' ? this.groundRoute(origin, target)
            : ['tactical', 'pursuit', 'thorn-retreat', 'thorn-patrol', 'thorn-escort',
              'elite-pursuit', 'captain-patrol', 'support-approach',
              'cinder-selection', 'cinder-patrol', 'cinder-escort',
              'cinder-guard', 'cinder-response', 'cinder-attack', 'cinder-return'].includes(mode)
            ? this.budgetedTacticalRoute(origin, target, mode === 'cinder-response' || mode === 'cinder-attack')
            : this.budgetedCompanionRoute(origin, target, gathering);
          plan = { zone, mode, gathering, origin, target, generator, request: null, reply: undefined };
        }
        const pool = mode === 'ground' ? 'ground'
          : mode === 'cinder-response' ? 'cinderResponse'
          : mode === 'cinder-attack' ? 'cinderAttack'
          : mode === 'thorn-retreat' ? 'thornRetreat'
          : mode === 'thorn-patrol' ? 'thornPatrol'
            : mode === 'thorn-escort' ? 'thornEscort'
              : mode === 'elite-pursuit' ? 'elite'
                : mode === 'captain-patrol' ? 'captainPatrol'
                  : mode === 'support-approach' ? 'supportApproach'
                    : mode === 'cinder-selection' ? 'cinderSelection'
                      : mode === 'cinder-patrol' ? 'cinderPatrol'
                        : mode === 'cinder-escort' ? 'cinderEscort'
                          : mode === 'cinder-guard' ? 'cinderGuard'
                            : mode === 'cinder-return' ? 'cinderReturn'
                              : mode === 'pursuit' ? 'pursuit' : '';
        const probeKey = pool ? pool + 'Probes' : 'probes',
          nodeKey = pool ? pool + 'Nodes' : 'nodes';
        let probes = Math.min(frame[probeKey],
            mode === 'thorn-retreat' ? cfg.thornRetreatProbesPerTick :
              mode === 'cinder-response' ? cfg.cinderResponseProbesPerTick :
              mode === 'cinder-attack' ? cfg.cinderAttackProbesPerTick : cfg.terrainProbesPerSearch),
          nodes = Math.min(frame[nodeKey], cfg.routeNodesPerSearch);
        // Collision is read-only during this synchronous planner advance.
        // Reuse exact duplicate probes only until this invocation returns:
        // no stale geometry across actors, ticks, phase changes or save/load.
        // Every yielded request still consumes its ORIGINAL probe budget,
        // preserving per-tick search completion and AI scheduling exactly.
        const checked = new Map(),
          cells = zone === 'crown' && pool.startsWith('cinder') ? new Map() : null;
        while (true) {
          if (!plan.request) {
            const next = plan.generator.next(plan.reply);
            plan.reply = undefined;
            if (next.done) return { pending: false, path: next.value, state: null };
            plan.request = next.value;
          }
          if (plan.request.kind === 'node') {
            if (!nodes) break;
            nodes--;
            frame[nodeKey]--;
            plan.reply = undefined;
          } else if (plan.request.kind === 'blocked') {
            if (!probes) break;
            probes--;
            frame[probeKey]--;
            const args = plan.request.args;
            const key = args.join(':');
            if (checked.has(key)) plan.reply = checked.get(key);
            else {
              plan.reply = cells
                ? this.blocked(...args, false, null, false, cells)
                : this.blocked(...args);
              checked.set(key, plan.reply);
            }
          } else throw Error('Unknown route planning step');
          plan.request = null;
        }
        return { pending: true, path: null, state: plan };
      }
      companionRoute(a, b, gathering = false) {
        const target = this.safe(b.x, b.y),
          threats = gathering ? this.gatheringThreats() : [],
          step = R.gatheringTravel.gridStep,
          n = Math.ceil(this.zoneSize() / step),
          point = (id) => ({
            x: (id % n) * step + step / 2,
            y: Math.floor(id / n) * step + step / 2,
          }),
          clear = (p, q) => this.companionTravelClear(p, q, threats, a),
          valid = new Map(),
          free = (id) => {
            if (!valid.has(id)) {
              const p = point(id);
              valid.set(id, !this.blocked(p.x, p.y));
            }
            return valid.get(id);
          };
        if (clear(a, target)) return [target];
        const near = (p) => {
            const out = [],
              cx = Math.floor(p.x / step),
              cy = Math.floor(p.y / step);
            for (let dx = -2; dx <= 2; dx++)
              for (let dy = -2; dy <= 2; dy++) {
                const x = cx + dx,
                  y = cy + dy,
                  id = y * n + x;
                if (x >= 0 && y >= 0 && x < n && y < n && free(id) && clear(p, point(id)))
                  out.push(id);
              }
            return out.sort((i, j) => dist(point(i), p) - dist(point(j), p)).slice(0, 8);
          },
          starts = near(a),
          ends = new Set(near(target));
        if (!starts.length || !ends.size) return [];
        // Eight-direction A* minimizes actual travel distance rather than the
        // old four-direction breadth-first hop count. Every diagonal and every
        // smoothed segment still obeys physical collision and hostile clearance.
        const heap = [],
          cost = new Map(),
          parents = new Map(),
          push = (id, g) => {
            const item = { id, g, f: g + dist(point(id), target) };
            let i = heap.length;
            heap.push(item);
            while (i) {
              const p = (i - 1) >> 1;
              if (heap[p].f <= item.f) break;
              heap[i] = heap[p];
              i = p;
            }
            heap[i] = item;
          },
          pop = () => {
            const first = heap[0],
              last = heap.pop();
            if (heap.length) {
              let i = 0;
              while (i * 2 + 1 < heap.length) {
                let j = i * 2 + 1;
                if (j + 1 < heap.length && heap[j + 1].f < heap[j].f) j++;
                if (heap[j].f >= last.f) break;
                heap[i] = heap[j];
                i = j;
              }
              heap[i] = last;
            }
            return first;
          };
        for (const id of starts) {
          const g = dist(a, point(id));
          cost.set(id, g);
          parents.set(id, null);
          push(id, g);
        }
        while (heap.length) {
          const current = pop(),
            id = current.id;
          if (current.g !== cost.get(id)) continue;
          if (ends.has(id)) {
            const path = [target];
            for (let at = id; at !== null; at = parents.get(at)) path.push(point(at));
            path.reverse();
            const smooth = [];
            let from = a,
              j = 0;
            while (j < path.length) {
              let far = j;
              for (let k = path.length - 1; k > j; k--)
                if (clear(from, path[k])) {
                  far = k;
                  break;
                }
              smooth.push(path[far]);
              from = path[far];
              j = far + 1;
            }
            return smooth;
          }
          const x = id % n,
            y = Math.floor(id / n),
            from = point(id);
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ]) {
            const xx = x + dx,
              yy = y + dy,
              next = yy * n + xx;
            if (xx < 0 || yy < 0 || xx >= n || yy >= n || !free(next)) continue;
            // Unit cardinal/diagonal edge lengths are fixed; avoid repeated hypot in A*'s hot loop.
            const g = current.g + step * (dx && dy ? Math.SQRT2 : 1);
            if (g >= (cost.get(next) ?? Infinity) || !clear(from, point(next))) continue;
            cost.set(next, g);
            parents.set(next, id);
            push(next, g);
          }
        }
        return [];
      }
      clearCompanionTravel(u) {
        companionTrips.delete(u);
        unsupportedPursuits.delete(u);
        u.path = [];
        u.routeAge = 0;
      }
      companionPursuitAnchors(u) {
        return [
          this.hero,
          ...this.activeLivingParty().filter(
            (ally) =>
              ally !== u &&
              !ally.order &&
              ally.hp / ally.maxHp > R.companionJudgment.woundedFraction &&
              dist(ally, u) <= R.companionJudgment.supportRadius &&
              this.clearSegment(ally, u),
          ),
        ];
      }
      companionSupportDistance(u, p, anchors = this.companionPursuitAnchors(u)) {
        return Math.min(...anchors.map((a) => dist(p, a)));
      }
      companionPursuitDetour(u) {
        return unsupportedPursuits.has(u);
      }
      companionPursuitRouteAllowed(u, path, stop = 0, target = null) {
        if (target && this._intercepts?.get(u) === target && !this.s.recallActive) return true;
        const midline = this.hero.class === 'rogue' && !u.order && !this.s.recallActive,
          max = R.companionJudgment.maxAdvanceFromHero,
          intercept = this.soldierInterceptRange(u, target),
          anchors = this.companionPursuitAnchors(u),
          supported = p => midline ? dist(p, this.hero) <= R.rogueFormation.pursuit :
            intercept ? dist(p, this.hero) <= intercept :
            this.companionSupportDistance(u, p, anchors) <= max;
        return path.every((p, j) => {
          if (j < path.length - 1) return supported(p);
          const from = path[j - 1] || u,
            d = Math.max(1, dist(from, p)),
            reach = Math.min(stop, d),
            end = { x: p.x + ((from.x - p.x) * reach) / d, y: p.y + ((from.y - p.y) * reach) / d };
          return supported(end);
        });
      }
      followCompanion(u, target, speed, dt, stop, avoidHostiles = false) {
        if (dist(u, target) <= stop) return true;
        const gathering = this.gatheringUnit(u),
          cautious = avoidHostiles,
          pursuing =
            !gathering &&
            !this.s.recallActive &&
            !this.companionRetreating(u) &&
            this._tacticalPartyTargets?.has(u.id),
          threats = cautious ? this.gatheringThreats() : [];
        if (!pursuing) unsupportedPursuits.delete(u);
        if (this.companionTravelClear(u, target, threats)) {
          if (pursuing && !this.companionPursuitRouteAllowed(u, [target], stop, target)) {
            unsupportedPursuits.add(u);
            u.path = [{ x: target.x, y: target.y }];
            return false;
          }
          companionTrips.delete(u);
          u.path = [];
          return this.walkLeg(u, target, speed, dt, stop);
        }
        let trip = companionTrips.get(u);
        if (
          !trip ||
          trip.zone !== this.zoneId ||
          trip.cautious !== cautious
        ) {
          trip = {
            zone: this.zoneId,
            cautious,
            target: { x: target.x, y: target.y },
            age: 0,
            path: [],
          };
          companionTrips.set(u, trip);
        }
        // Moving heroes and workers cannot invalidate a search every few
        // ticks. Keep walking a previously validated path while refreshing
        // the destination, and finish any in-progress search against its
        // frozen origin/target before considering another update.
        if (!trip.search && dist(trip.target, target) > 30) {
          trip.target = { x: target.x, y: target.y };
          trip.age = 0;
        }
        trip.age -= dt;
        if (trip.path.length && !this.companionTravelClear(u, trip.path[0], threats)) {
          trip.path = [];
          trip.age = 0;
        }
        if (trip.age <= 0 || trip.search) {
          if (trip.search || this.reserveMovementPlan(u)) {
            // Incomplete searches retain their frontier and are not mistaken
            // for an unreachable destination. Actual movement remains native.
            const origin = trip.search?.origin || u,
              destination = trip.search?.target || target,
              result = this.advanceBudgetedRoute(origin, destination, 'companion', trip.search, cautious);
            if (result.pending) {
              trip.search = result.state;
              trip.age = 0;
              if (!trip.path.length) return false;
            } else {
              trip.search = null;
              trip.path = result.path;
              // The route may have been computed while the actor/hero moved.
              // A stale first leg is not permission to bypass collision.
              if (trip.path.length && !this.companionTravelClear(u, trip.path[0], threats))
                trip.path = [];
              // A failed cautious search is not a reason to restart on every tick.
              // Direct clearance above remains live; changed destination,
              // mode or zone still invalidates this short retry interval.
              trip.age = trip.path.length ? R.gatheringTravel.replanSeconds
                : cautious && !gathering && !result.path.length
                  ? R.companionJudgment.criticalTerrainRetrySeconds : 0;
              trip.target = { x: target.x, y: target.y };
              u.path = trip.path;
            }
          } else if (!trip.path.length) return false;
        }
        while (trip.path.length && dist(u, trip.path[0]) < 1) trip.path.shift();
        if (!trip.path.length) {
          if (gathering && this.s.time >= (this._gatherRouteNoticeAt || 0)) {
            this._gatherRouteNoticeAt = this.s.time + R.gatheringTravel.noticeSeconds;
            this.notice(
              'Gathering route is blocked by terrain.',
              2.8,
              'Try another resource site or Recall the squad.',
              'feedback',
            );
          }
          return false;
        }
        if (pursuing && !this.companionPursuitRouteAllowed(u, trip.path, stop, target)) {
          unsupportedPursuits.add(u);
          return false;
        }
        unsupportedPursuits.delete(u);
        const moved = this.walkLeg(u, trip.path[0], speed, dt);
        if (dist(u, trip.path[0]) < 1) trip.path.shift();
        return moved;
      }
      roamingBoss(e) {
        return this.thornPatroller(e) || this.cinderPatroller(e);
      }
      failedLeaderRoute(e, target) {
        const trip = terrainTrips.get(e);
        return trip?.kind === 'elite-pursuit' && trip.zone === this.zone() &&
          trip.engagement === e.fightStart && !trip.pending && trip.noRoute &&
          dist(trip.target, target) <= 80 && !this.clearSegment(e, target);
      }
      attackResetProtected(e) {
        return (
          (e.returning && this.patrolResume(e)?.townReset === true) ||
          this.fieldBossReturning(e) ||
          (!!(e.returning || e.thornReturn || e.cinderReturn) && !this.roamingBoss(e))
        );
      }
      patrolResume(e) {
        const state = patrolResumes.get(this)?.get(e.id);
        return state?.zone === this.zoneId ? state : null;
      }
      capturePatrolResume(e) {
        if (!this.roamingBoss(e)) return;
        if (!patrolResumes.has(this)) patrolResumes.set(this, new Map());
        patrolResumes.get(this).set(e.id, {
          zone: this.zoneId,
          point: { x: e.x, y: e.y },
          leg: e.thornLeg ?? R.thornPatrol.startLeg,
          pause: e.thornPause || 0,
          destination: e.cinderDestination ? { ...e.cinderDestination } : null,
          stop: e.cinderStop ?? 0,
          inspectionPause: e.cinderInspectionPause || 0,
        });
      }
      releasePatrolResume(e) {
        patrolResumes.get(this)?.delete(e.id);
      }
      clearPatrolResumes() {
        patrolResumes.delete(this);
      }
      interruptPatrolReturn(e) {
        if (!this.roamingBoss(e)) return;
        e.returning = 0;
        delete e.thornReturn;
        delete e.cinderReturn;
        e.path = [];
        e.routeAge = 0;
      }
      // Both touch commands are transient move orders. Input cancellation, saves
      // and zone transitions use the same lifecycle as ordinary tap-to-move.
      advanceTapOrder(order, dt) {
        const h = this.hero, npc = order.tapNPC != null;
        const target = npc ? this.tapInteractionTarget(order.tapNPC) : this.selectedHeroTarget();
        if (order.zone !== this.zoneId || !target || h.hp <= 0 ||
            (!npc && (target.id !== order.tapEnemy || !this.manualHeroTargetLocked ||
              target.returning || this.basicInReach(target)))) {
          h.order = null;
          return;
        }
        if (npc && this.interactionDistance(target) < 115) return;
        const before = { x: h.x, y: h.y };
        const speed = this.heroMoveSpeed() * this.hasteMovementFactor() *
          this.slowMovementFactor(h) * this.mireBogMovementFactor(h) * this.ashMovementFactor(h);
        this.follow(h, npc ? order : target, speed, dt, 10);
        order.stalled = dist(h, before) < 0.1 ? order.stalled + dt : 0;
        if (order.stalled >= 2 || (!npc && this.basicInReach(target))) h.order = null;
      }
      tapInteractionTarget(id) {
        return this.visibleNPCs().find(n => n.id === id) ||
          this.zone().buildings.find(b => b.id === id && b.kind === 'barracks' && b.progress < 4);
      }
      interactionDistance(place) {
        const d=Math.min(dist(place, this.hero), dist(place.servicePoint || place, this.hero));
        return this.zoneId==='march' && place.harbor && place.id==='outbound' && place.kind==='transport' ? Math.max(0,d-20):d;
      }
      // Identity follows the artwork/role, never an actor ID or a spawn coordinate.
      atlasIdentity(e) {
        if (
          !e ||
          e.summon ||
          e.developerSummon ||
          e.arenaFixture ||
          e.reinforcement ||
          e.rogueEmergencyReinforcement ||
          e.form === 'ringleader'
        )
          return null;
        if (e.type === 'boss') return 'boss:' + e.family + ':' + e.form;
        if (e.captainProfile) return 'captain:' + e.captainProfile;
        if (e.type !== 'mob' || !e.species) return null;
        // Crown troops rotate posts without changing ancestry, loadout or title.
        return [
          e.species,
          e.crownAncestry || '',
          e.guard && e.species !== 'crownguard' ? 'guard' : 'field',
          e.ranged ? 'ranged' : 'melee',
        ].join(':');
      }

      atlasKnown(e) {
        const id = this.atlasIdentity(e);
        if (!id) return false;
        if (this.s.discovered['atlas:' + id]) return true;
        if (e.type === 'boss') return !!this.s.victories[e.family + ':' + e.form];
        if (!e.captainProfile) return false;
        // Surrender is his permanent defeat. Earlier saves already record it.
        if (e.captainProfile === 'vale-mason') return !!this.s.discovered['vale:mason-spared'];
        const site = this.treasuryRecoverySite();
        const state = this.s.treasuryRecovery?.[site?.region];
        return (
          site?.profile === e.captainProfile &&
          !!(state?.captainVictories || state?.unlocked || state?.respawnAt > 0)
        );
      }

      // Derive a few populations only when the atlas opens. Never poll live positions,
      // generate an unexplored interior, or treat a death/respawn as a change of habitat.
      atlasPopulations() {
        const zone = this.zone(),
          size = this.zoneSize(),
          outside = !this.isDungeon();
        const actors = zone.enemies.slice(),
          site = this.treasuryRecoverySite();
        const entrance = outside && zone.npcs.find((n) => n.id === 'supply-entrance');
        if (entrance && site && site.zone !== zone.id) {
          const profile = R.roomCaptains[site.profile];
          const captain = this.s.zones[site.zone]?.enemies.find((e) => e.roomCaptain && !e.summon);
          const slot = R.treasuryGuardFormations[site.zone]?.find((s) => s.captain);
          actors.push({
            type: 'mob',
            form: 'normal',
            species: profile.species || D.species[this.regionIndex()][0][0],
            captain: true,
            roomCaptain: true,
            captainProfile: site.profile,
            captainVisualIdol: profile.visualIdol || profile.mentor,
            visualScale: profile.visualScale || 1.16,
            name: profile.name,
            ranged: !!slot?.ranged,
            level: this.regionIndex() * 3 + 2,
            ...captain,
            home: entrance,
          });
        }
        if (
          zone.thornArrival?.boss &&
          !actors.some((e) => e.family === 'thorn' && e.type === 'boss')
        )
          actors.push(zone.thornArrival.boss);
        const groups = new Map();
        for (const e of actors) {
          const id = this.atlasIdentity(e);
          if (!id || !Number.isFinite(e.home?.x) || !Number.isFinite(e.home?.y)) continue;
          const leader = e.type === 'boss' || !!e.captainProfile;
          const key = leader ? id : id.slice(0, id.lastIndexOf(':'));
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(e);
        }
        const result = [];
        for (const group of groups.values()) {
          // Split only well-separated habitats, at most once per family.
          const sorted = group.slice().sort((a, b) => a.home.x - b.home.x);
          let cut = 0,
            gap = size * (outside ? 0.21 : 0.31);
          // Crown troops are already grouped by ancestry. Do not multiply them
          // again for individual posts in a city or fortress.
          for (
            let j = 1;
            j < sorted.length && !sorted[0].crownAncestry && sorted[0].species !== 'crownguard';
            j++
          ) {
            const delta = sorted[j].home.x - sorted[j - 1].home.x;
            if (delta > gap) {
              cut = j;
              gap = delta;
            }
          }
          for (const pack of cut ? [sorted.slice(0, cut), sorted.slice(cut)] : [sorted]) {
            const center = (axis) => pack.reduce((sum, e) => sum + e.home[axis], 0) / pack.length;
            const faces = [];
            for (const ranged of [false, true]) {
              const members = pack.filter((e) => !!e.ranged === ranged);
              if (!members.length) continue;
              const e = members[0],
                levels = members.map((u) => u.level);
              const low = Math.min(...levels),
                high = Math.max(...levels);
              faces.push({
                e,
                known: this.atlasKnown(e),
                level: low === high ? String(low) : low + '–' + high,
              });
            }
            // Snap a dispersed group's centroid toward an occupied habitat,
            // so opposite banks don't produce a marker in the middle of a river.
            const mid = { x: center('x'), y: center('y') };
            const nearest = pack.reduce((a, b) => (dist(a.home, mid) <= dist(b.home, mid) ? a : b));
            const anchor = dist(nearest.home, mid) > size * 0.12 ? nearest.home : mid;
            result.push({ x: anchor.x, y: anchor.y, faces });
          }
        }
        return result.sort(
          (a, b) =>
            Number(!!(b.faces[0].e.captainProfile || b.faces[0].e.type === 'boss')) -
            Number(!!(a.faces[0].e.captainProfile || a.faces[0].e.type === 'boss')),
        );
      }

      mapDestinations() {
        const zone = this.zone(),
          region = this.definition(),
          storyPlaces = {
            vale: ['thorn-local-report', 'mill-pond', 'goblin-camp', 'cache'],
            march: ['mire-nests', 'night-site', 'shore-board'],
            highlands: ['ogre-hearth', 'ore'],
            frontier: ['convoy', 'orc-bivouac'],
            crown: ['siege', 'fortress-gate'],
          }[region.id] || [];
        const places = this.visibleNPCs()
          .filter((n) =>
            ['rest', 'transport', 'exit', 'dungeon', 'mini'].includes(n.kind) ||
            (!this.isDungeon() && storyPlaces.includes(n.id)),
          )
          .map((n) =>
            n.kind === 'rest' && n.id === 'rest' ? { ...n, name: region.town, icon: '🏘️' } : n,
          );
        const bases = zone.buildings.map((b) => ({
          ...b,
          kind: 'barracks',
          name: b.name || 'Barracks',
          icon: b.progress < 4 ? '🏗️' : '🏕️',
        }));
        // Thornfang's moving patrol is handled by the roadside witness.
        const bosses = zone.enemies
          .filter((e) => e.hp > 0 && e.type === 'boss' && !e.neutral && e.family !== 'thorn')
          .map((e) => ({
            ...e,
            name: e.name || this.boss(e.family)?.name || 'Boss',
            kind: 'boss',
            icon: '⚔️',
          }));
        return [...places, ...bases, ...bosses]
          .filter((n) => Number.isFinite(n.x) && Number.isFinite(n.y) && n.name)
          .sort((a, b) => dist(a, this.hero) - dist(b, this.hero));
      }
      navigationTarget(place) {
        if (!place || !Number.isFinite(place.x) || !Number.isFinite(place.y)) return null;
        const size = this.zoneSize(),
          anchor = place.servicePoint || place,
          harbor = place.kind === 'transport' && place.harbor ? R.harbors?.[this.zoneId] : null;
        // The authored ferry vessel floats offshore. Its ordinary offsets can
        // all land in water even when the adjacent *existing dock* is walkable.
        // Use the same boarding allowance as interactionDistance. Only the
        // smaller Lantern Shore landing has 20 extra units of reach.
        if (harbor?.dock && dist(place, harbor.boat) < 1) {
          const dock = harbor.dock,
            clearance = 16, // A radius-15 actor stays strictly inside the dock.
            point = {
              x: Math.max(dock.x1 + clearance, Math.min(place.x, dock.x2 - clearance)),
              y: Math.max(dock.y1 + clearance, Math.min(place.y, dock.y2 - clearance)),
            };
          // The move order stops within 20 units: its final position must still
          // be within reach of the departure point.
          if (
            point.x >= 0 &&
            point.y >= 0 &&
            point.x <= size &&
            point.y <= size &&
            dist(point, place) + 20 < (this.zoneId==='march' && place.id==='outbound'?135:115) &&
            !this.blocked(point.x, point.y)
          ) {
            const path = this.route(this.hero, point);
            if (path.length) return { point, path };
          }
        }
        for (const [dx, dy] of [
          [0, 0],
          [0, 65],
          [65, 0],
          [-65, 0],
          [0, -65],
          [65, 65],
          [-65, 65],
          [65, -65],
          [-65, -65],
        ]) {
          const point = { x: anchor.x + dx, y: anchor.y + dy };
          if (
            point.x < 0 ||
            point.y < 0 ||
            point.x > size ||
            point.y > size ||
            this.blocked(point.x, point.y)
          )
            continue;
          const path = this.route(this.hero, point);
          if (path.length) return { point, path };
        }
        return null;
      }
      // Attack contact and terrain clearance still need actor dimensions.
      // This helper no longer participates in actor-to-actor movement blocking.
      actorRadius(unit) {
        const cfg = R.actorContactRadii;
        return unit === this.hero
          ? cfg.hero
          : unit.type === 'boss'
            ? cfg.boss
            : unit.mountedCrownRider
              ? cfg.mounted
              : unit.captain || unit.roomCaptain || unit.species === 'ogre'
                ? cfg.large
                : cfg.normal;
      }
      setSceneryTraversal(z, ready = true) {
        if (ready) sceneryReady.add(z);
        else sceneryReady.delete(z);
      }
      sceneryMovementRadius(p, z) {
        const cfg = R.sceneryTraversal,
          r = cfg.radii[p.structure];
        if (r > 0 && !p.decorative) return p.r;
        if (r === undefined) return p.decorative ? null : p.r;
        if (r === 0) return null;
        // Keep mixed-use sites for the later case-by-case pass. This decision
        // depends on authored homes/services, never moving actors or frame rate.
        if (
          this.distanceToRoad(z, p) < cfg.roadClearance ||
          this.distanceToRoad({ roads: z.footpaths || [] }, p) < cfg.roadClearance ||
          z.npcs.some((n) => dist(p, n.servicePoint || n) < cfg.serviceClearance) ||
          z.nodes.some((n) => dist(p, n) < cfg.resourceClearance) ||
          z.buildings.some((b) => dist(p, b) < cfg.campClearance) ||
          z.enemies.some((e) => e.home && dist(p, e.home) < cfg.homeClearance)
        )
          return p.decorative ? null : p.r;
        return r;
      }
      blocked(x, y, zone = this.s.zone, radius = 15, terrainOnly = false, fort = null, rangedRay = false, cells = null) {
        if (this.s.mode === 'arena' && zone === 'arena') {
          const size = this.zoneSize(zone);
          return !Number.isFinite(x) || !Number.isFinite(y) ||
            x < 40 + radius || y < 40 + radius ||
            x > size - 40 - radius || y > size - 40 - radius;
        }
        const i = this.regionIndex(zone),
          room = this.supplyRoom(zone),
          side = this.sideDungeon(zone),
          dungeon = dungeonIds.includes(zone),
          size = this.zoneSize(zone);
        if (
          !size ||
          x < 40 + radius ||
          y < 40 + radius ||
          x > size - 40 - radius ||
          y > size - 40 - radius
        )
          return true;
        if (room) {
          const architecture = R.treasuryArchitecture?.[zone];
          if (architecture) {
            const inside = (architecture.walkable || []).some((a) => {
              const [x1, x2, y1, y2] = a.bounds;
              return x > x1 + radius && x < x2 - radius && y > y1 + radius && y < y2 - radius;
            });
            if (!inside) return true;
            for (const w of architecture.partitions || []) {
              const hit =
                x > w.x1 - radius && x < w.x2 + radius && y > w.y1 - radius && y < w.y2 + radius;
              if (!hit) continue;
              const v = w.axis === 'x' ? x : y;
              if (!(w.gaps || []).some(([l, h]) => v > l + radius && v < h - radius)) return true;
            }
          } else
            for (const w of R.treasuryWalls?.[zone] || []) {
              const hit =
                x > w.x1 - radius && x < w.x2 + radius && y > w.y1 - radius && y < w.y2 + radius;
              if (!hit) continue;
              const v = w.axis === 'x' ? x : y;
              if (!(w.gaps || []).some(([l, h]) => v > l + radius && v < h - radius)) return true;
            }
        } else if (dungeon) {
          const architecture = R.dungeonArchitecture?.[zone];
          if (architecture) {
            const inside = architecture.contains ? architecture.contains(x,y,radius) : (architecture.walkable || []).some((a) => {
              const [x1, x2, y1, y2] = a.bounds;
              return x > x1 + radius && x < x2 - radius && y > y1 + radius && y < y2 - radius;
            });
            if (!inside) return true;
            for (const w of architecture.partitions || []) {
              const hit =
                x > w.x1 - radius && x < w.x2 + radius && y > w.y1 - radius && y < w.y2 + radius;
              if (!hit) continue;
              const v = w.axis === 'x' ? x : y;
              if (!(w.gaps || []).some(([l, h]) => v > l + radius && v < h - radius)) return true;
            }
          } else {
            const [a, b, gaps] = R.dungeonWalls[zone];
            if (
              x > a - radius &&
              x < b + radius &&
              y > 120 &&
              y < 1260 &&
              !gaps.some(([l, h]) => y > l + radius && y < h - radius)
            )
              return true;
          }
        } else if (side) {
          if (side.masonry) {
            const d = 15 + radius;
            for (const [a,b,u,v] of side.masonry)
              if (x > a-d && x < u+d && y > b-d && y < v+d) return true;
          }
        } else if(zone==='march' && this.s.zones.march?.marchWetlands===1){
          if(!rangedRay && R.marches.blocked(x,y,radius))return true;
        } else {
          const {
            bounds: [, , c, e],
            gaps,
          } = R.barriers[i];
          const onInheritedDeck =
            zone === 'crown' &&
            this.s.zones[zone]?.crownInheritedDecks?.some(
              (d) =>
                x > d.x1 + radius && x < d.x2 - radius && y > d.y1 + radius && y < d.y2 - radius,
            );
          if (
            !(rangedRay && (R.barriers[i].kind === 'water' || R.barriers[i].kind === 'lava')) &&
            !onInheritedDeck &&
            y > c - radius &&
            y < e + radius &&
            !gaps.some(([l, h]) => y > l + radius && y < h - radius)
          ) {
            for (let at = y - radius; at <= y + radius + 0.01; at += Math.max(1, radius / 2)) {
              const [a, b] = R.channelBanks(i, at);
              if (x > a - radius && x < b + radius) return true;
            }
          }
        }
        if (!dungeon && !room && !side && !(zone==='march'&&this.s.zones.march?.marchWetlands===1))
          for (const p of R.terrain[i])
            if (
              !(rangedRay && (p.kind === 'water' || p.kind === 'lava' || p.kind === 'rain-pools')) &&
              (p.kind === 'rain-pools'
                ? // The added upstream creek is expressly shallow/walkable.
                  // The lower millrace remains solid water except on its true
                  // short timber bridge. Evaluate the bridge only after a
                  // water hit; do not add a search cost to the normal hot path.
                  R.rainPoolBlocked(p.blockingPools || p.pools, x, y, radius) &&
                  !(zone === 'vale' && R.greenwoodLayout?.millBridge &&
                    (() => {
                      const deck = R.greenwoodLayout.millBridge;
                      const dx = deck.to.x - deck.from.x;
                      const dy = deck.to.y - deck.from.y;
                      const len2 = dx * dx + dy * dy;
                      const t = ((x - deck.from.x) * dx + (y - deck.from.y) * dy) / len2;
                      if (t < 0 || t > 1) return false;
                      const cx = deck.from.x + dx * t;
                      const cy = deck.from.y + dy * t;
                      return (x-cx)*(x-cx) + (y-cy)*(y-cy) <=
                        Math.pow(Math.max(0, deck.width / 2 - radius), 2);
                    })())
                : p.r
                  ? // Reject obstacles far outside the circle's bounding box
                    // without invoking a square root.
                    Math.abs(x - p.x) < p.r + radius &&
                    Math.abs(y - p.y) < p.r + radius &&
                    Math.hypot(x - p.x, y - p.y) < p.r + radius
                  : x > p.x1 - radius &&
                    x < p.x2 + radius &&
                    y > p.y1 - radius &&
                    y < p.y2 + radius &&
                    !(p.gaps || []).some(([l, h]) => y > l + radius && y < h - radius)
              )
            )
              return true;
        if (!dungeon && !room && !side) {
          const harbor = zone==='march'?(this.s.zones.march?.marchWetlands?null:R.legacyHarbor):R.harbors?.[D.regions[i]?.id];
          if (harbor) {
            const w = harbor.water,
              d = harbor.dock,
              onDock =
                x > d.x1 + radius && x < d.x2 - radius && y > d.y1 + radius && y < d.y2 - radius;
            if (!rangedRay && !onDock && R.harborWaterBlocked(w, x, y, radius)) return true;
          }
        }
        const z = this.s.zones[zone];
        return (
          (!terrainOnly &&
            collisionProps(this, z, x, y, radius, cells)?.some((p) => {
              if (fort?.props.has(p.id)) return false;
              if (z.id === 'vale' && p.greenwoodWall) {
                const { a, b } = p.greenwoodWall,
                  reach = radius + wallHalfWidth(radius);
                // Exact segment distance is unnecessary outside its expanded
                // box. Read current endpoints: moved saved walls stay correct.
                if (
                  x < Math.min(a.x, b.x) - reach ||
                  x > Math.max(a.x, b.x) + reach ||
                  y < Math.min(a.y, b.y) - reach ||
                  y > Math.max(a.y, b.y) + reach
                ) return false;
                return this.distanceToSegment({ x, y }, a, b) < reach;
              }
              // Zero-radius queries are the existing LOS/projectile contract.
              // Only positive-radius outdoor movement receives this first pass.
              const candidate =
                sceneryReady.has(z) &&
                radius > 0 &&
                !dungeon &&
                !room &&
                !side &&
                R.sceneryTraversal.radii[p.structure] !== undefined;
              const r = candidate
                ? Math.max(R.sceneryTraversal.radii[p.structure], p.decorative ? 0 : p.r)
                : p.decorative
                  ? null
                  : p.r;
              if (r === null || (candidate && R.sceneryTraversal.radii[p.structure] === 0))
                return false;
              const reach = r + radius,
                dx = x - p.x,
                dy = y - p.y;
              // A circle never overlaps a point outside its enclosing square.
              // Query current prop coordinates/radii every time: no stale cache.
              if (Number.isFinite(reach) && (Math.abs(dx) >= reach || Math.abs(dy) >= reach))
                return false;
              const distance = Math.hypot(dx, dy);
              if (distance >= reach) return false;
              const body = candidate ? this.sceneryMovementRadius(p, z) : r;
              // Reuse the precise distance. Authored collision rules and
              // boundary handling remain unchanged.
              return body !== null && distance < body + radius;
            })) ||
          false
        );
      }
      safe(x, y, zone = this.s.zone) {
        if (!this.blocked(x, y, zone)) return { x, y };
        for (let r = 30; r < 450; r += 30)
          for (let i = 0; i < 24; i++) {
            const a = (i * Math.PI) / 12,
              p = { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
            if (!this.blocked(p.x, p.y, zone)) return p;
          }
        throw Error('No safe arrival');
      }
      line(a, b) {
        if (this.interiorWallBetween(a, b)) return false;
        const n = Math.ceil(dist(a, b) / 20);
        for (let i = 1; i < n; i++)
          if (
            this.blocked(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, this.s.zone, 0)
          )
            return false;
        return true;
      }
      // Line-of-fire geometry does not inherit water/lava movement collisions.
      // Keep line()/clearSegment() unchanged for melee, routes and physical travel.
      rangedLine(a, b) {
        if (this.interiorWallBetween(a, b)) return false;
        const n = Math.ceil(dist(a, b) / 20);
        for (let i = 1; i < n; i++)
          if (this.blocked(
            a.x + ((b.x - a.x) * i) / n,
            a.y + ((b.y - a.y) * i) / n,
            this.s.zone, 0, false, null, true,
          )) return false;
        return true;
      }
      rangedSegment(a, b, fort = null) {
        if (this.interiorWallBetween(a, b)) return false;
        const n = Math.max(1, Math.ceil(dist(a, b) / 8));
        for (let j = 0; j <= n; j++)
          if (this.blocked(
            a.x + ((b.x - a.x) * j) / n,
            a.y + ((b.y - a.y) * j) / n,
            this.s.zone, 0, false, fort, true,
          )) return false;
        return true;
      }
      clearSegment(a, b, radius = 15, terrainOnly = false, cells = null) {
        if (this.interiorWallBetween(a, b, radius)) return false;
        const n = Math.max(1, Math.ceil(dist(a, b) / 8));
        for (let j = 0; j <= n; j++)
          if (
            this.blocked(
              a.x + ((b.x - a.x) * j) / n,
              a.y + ((b.y - a.y) * j) / n,
              this.s.zone,
              radius,
              terrainOnly, null, false, cells,
            )
          )
            return false;
        return true;
      }
      route(a, b, options = {}) {
        if (this.zoneId === 'abyss') {
          const { below } = R.dungeonArchitecture.abyss;
          if (below(a) !== below(b)) return [];
        }
        const terrainOnly = !!options.terrainOnly,
          target = this.safe(b.x, b.y),
          step = 50,
          size = this.zoneSize(),
          n = Math.ceil(size / step),
          point = (id) => ({ x: (id % n) * step + 25, y: Math.floor(id / n) * step + 25 });
        if (!options.road && this.clearSegment(a, target, 15, terrainOnly)) return [target];
        const nearby = (p) => {
          const out = [],
            cx = Math.floor(p.x / step),
            cy = Math.floor(p.y / step);
          for (let dx = -2; dx <= 2; dx++)
            for (let dy = -2; dy <= 2; dy++) {
              const x = cx + dx,
                y = cy + dy;
              if (x < 0 || y < 0 || x >= n || y >= n) continue;
              const id = y * n + x,
                q = point(id);
              if (
                !this.blocked(q.x, q.y, this.s.zone, 15, terrainOnly) &&
                this.clearSegment(p, q, 15, terrainOnly)
              )
                out.push(id);
            }
          return out.sort((x, y) => dist(point(x), p) - dist(point(y), p));
        };
        const starts = nearby(a),
          ends = nearby(target);
        if (!starts.length || !ends.length) return [];
        const search = (sources, goals) => {
          const queue = [...sources],
            parents = new Map(sources.map((id) => [id, null])),
            destinations = new Set(goals),
            valid = new Map();
          const free = (id) => {
            if (!valid.has(id)) {
              const p = point(id);
              valid.set(id, !this.blocked(p.x, p.y, this.s.zone, 15, terrainOnly));
            }
            return valid.get(id);
          };
          // Only for boolean reachability: favor cells near the requested
          // endpoint rather than building the shortest route. Every reachable
          // cell is still considered, with the exact native blocked/edge tests.
          const reachOnly = !!options.reachabilityOnly,
            distanceScore = (id) => {
              const p = point(id),
                dx = p.x - target.x,
                dy = p.y - target.y;
              return dx * dx + dy * dy;
            },
            // A binary min-heap keeps the reachability-only frontier at
            // O(log N) insertion/removal rather than scanning the full
            // remaining queue on every node. Normal BFS is unchanged.
            priority = [],
            pushPriority = (id) => {
              const item = { id, cost: distanceScore(id) };
              let index = priority.length;
              priority.push(item);
              while (index > 0) {
                const parent = (index - 1) >> 1;
                if (priority[parent].cost <= item.cost) break;
                priority[index] = priority[parent];
                index = parent;
              }
              priority[index] = item;
            },
            popPriority = () => {
              const first = priority[0],
                last = priority.pop();
              if (priority.length) {
                let index = 0;
                while (index * 2 + 1 < priority.length) {
                  let child = index * 2 + 1;
                  if (
                    child + 1 < priority.length &&
                    priority[child + 1].cost < priority[child].cost
                  )
                    child++;
                  if (priority[child].cost >= last.cost) break;
                  priority[index] = priority[child];
                  index = child;
                }
                priority[index] = last;
              }
              return first.id;
            };
          if (reachOnly) for (const id of sources) pushPriority(id);
          for (let at = 0; at < queue.length; at++) {
            const id = reachOnly ? popPriority() : queue[at];
            if (destinations.has(id)) {
              if (reachOnly) return [target];
              let path = [target];
              for (let j = id; j !== null; j = parents.get(j)) path.push(point(j));
              path.reverse();
              if (options.road) {
                const compact = [{ x: a.x, y: a.y }];
                for (let j = 0; j < path.length; j++) {
                  const prev = compact.at(-1),
                    q = path[j],
                    next = path[j + 1];
                  if (
                    next &&
                    ((prev.x === q.x && q.x === next.x) || (prev.y === q.y && q.y === next.y))
                  )
                    continue;
                  compact.push(q);
                }
                return compact;
              }
              const smooth = [];
              let current = a,
                j = 0;
              while (j < path.length) {
                let far = j;
                for (let k = j + 1; k < path.length; k++) {
                  if (!this.clearSegment(current, path[k], 15, terrainOnly)) break;
                  far = k;
                }
                smooth.push(path[far]);
                current = path[far];
                j = far + 1;
              }
              return smooth;
            }
            const x = id % n,
              y = Math.floor(id / n),
              from = point(id);
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ]) {
              const xx = x + dx,
                yy = y + dy,
                j = yy * n + xx;
              if (
                xx < 0 ||
                yy < 0 ||
                xx >= n ||
                yy >= n ||
                parents.has(j) ||
                !free(j) ||
                !this.clearSegment(from, point(j), 15, terrainOnly)
              )
                continue;
              parents.set(j, id);
              queue.push(j);
              if (reachOnly) pushPriority(j);
            }
          }
          return [];
        };
        // Preserve all successful legacy routes and generated road geometry.
        // Only a false no-route retries with the other collision-validated
        // nearby anchors. Each seed and goal already has a clear end segment.
        // Existence does not depend on the primary-anchor preference. All
        // candidate anchors are already native collision-validated; one
        // complete graph search is sufficient for a yes/no answer.
        if (options.reachabilityOnly) return search(starts, ends);
        const primary = search([starts[0]], [ends[0]]);
        return primary.length ? primary : search(starts, ends);
      }
      masonRooted(u) {
        if (this.tacticalStatus(u, 'root')) return true;
        const root = this._masonRoots?.get(u);
        return !!root && root.until > this.s.time && root.zone === this.zoneId &&
          root.source.hp > 0 && !root.source.returning && !root.source.neutral && !this.peace;
      }
      // Temporary cover blocks movement and friendly shots in flight. Keep sight and targeting clear.
      raiseBarricades(e, a) {
        const party = [this.hero, ...this.s.party].filter(u => u.hp > 0);
        const fixed = [...this.zone().enemies, ...this.zone().npcs].filter(u => u.hp !== 0);
        const overlaps = (r,u) => {
          const dx = u.x-r.fromX, dy = u.y-r.fromY, along = dx*r.ux+dy*r.uy;
          return along > -12 && along < r.length+12 && Math.abs(dy*r.ux-dx*r.uy) < 22;
        };
        // Fit to the terrain first so missing stones cannot shove anyone.
        const fit = (line, actors, terrain) => {
          const length = Math.hypot(line.x-line.fromX, line.y-line.fromY);
          const ux = (line.x-line.fromX)/length, uy = (line.y-line.fromY)/length;
          const point = d => ({ x:line.fromX+ux*d, y:line.fromY+uy*d });
          let start = 0, best = 0, count = 0;
          for (let i=0; i<Math.round(length/24); i++) {
            const p = point(12+i*24), tile = {fromX:p.x-12*ux, fromY:p.y-12*uy, ux, uy, length:24};
            if ((terrain && (this.blocked(p.x,p.y,this.zoneId,58) || this.barricadeCrossing(p,p,40))) ||
                actors.some(u => overlaps(tile,u))) {
              start = i+1;
            } else if (i+1-start > count) {
              best = start;
              count = i+1-start;
            }
          }
          if (!count) return null;
          const from = point(best*24), end = point((best+count)*24);
          return { fromX:from.x, fromY:from.y, ...end, ux, uy, length:count*24, halfWidth:10 };
        };
        const planned = a.arenaLines.map(l => fit(l,fixed,true)).filter(Boolean);
        const occupied = p => planned.some(r => overlaps(r,p));
        // One short outward ray per occupant. Never slide sideways, pull inward,
        // or move partially if there is no clear landing beyond the stones.
        for (const u of party) {
          if (!occupied(u) || u.immune > 0 || u.motion || u.deathRollHeld || u.keeperHeld ||
              this.masonRooted(u)) continue;
          const d = dist(e,u);
          if (!d) continue;
          for (let step=4; step<=52; step+=4) {
            const p = { x:u.x+(u.x-e.x)*step/d, y:u.y+(u.y-e.y)*step/d };
            if (occupied(p)) continue;
            if (this.clearSegment(u,p) && !this.barricadeCrossing(u,p)) Object.assign(u,p);
            break;
          }
        }
        // Any occupant still in the footprint takes priority over the row.
        const rows = planned.map(r => fit(r,party,false)).filter(Boolean);
        if (!rows.length) return;
        this._hasBarricades = true;
        this.s.hazards.push({ kind:'paving', sourceId:e.id, x:a.x, y:a.y,
          index:0, life:3, arenaLines:rows });
      }
      // Clip the whole step against each expanded stone rectangle, including fast dashes.
      barricadeCrossing(a,b,pad=10) {
        if (!this._hasBarricades) return false;
        let active = false;
        for (const h of this.s.hazards) {
          if (h.kind !== 'paving') continue;
          active = true;
          for (const row of h.arenaLines) {
            const {fromX,fromY,ux,uy,length,halfWidth} = row;
            const x = a.x-fromX, y = a.y-fromY, dx = b.x-a.x, dy = b.y-a.y;
            const along = x*ux+y*uy, across = y*ux-x*uy;
            const width = halfWidth+pad;
            // A scripted relocation inside a row must always have a way out.
            if (along > -pad && along < length+pad && Math.abs(across) < width) {
              if (a === b || pad !== 10) return true;
              continue;
            }
            let first = 0, last = 1;
            const clip = (p,v,min,max) => {
              if (Math.abs(v)<1e-9) return p >= min && p <= max;
              const t = (min-p)/v, u = (max-p)/v;
              first = Math.max(first, Math.min(t,u));
              last = Math.min(last, Math.max(t,u));
              return first <= last;
            };
            if (clip(along,dx*ux+dy*uy,-pad,length+pad) &&
                clip(across,dy*ux-dx*uy,-width,width)) return true;
          }
        }
        this._hasBarricades = active;
        return false;
      }
      // Route only blocked walking orders. Reuse the next corner until it is reached
      // or a direct step is available. Forced motion and manual input never auto-steer.
      walkLeg(u, goal, speed, dt, stop=0) {
        if (!this._hasBarricades) return this.move(u,goal,speed,dt,stop);
        if (this.masonRooted(u)) return false;
        if (dist(u,goal) <= stop) return true;
        if (!this.barricadeCrossing(u,goal)) {
          this._stoneTurns?.delete(u);
          return this.move(u,goal,speed,dt,stop);
        }
        if (this.barricadeCrossing(goal,goal)) return this.move(u,goal,speed,dt,stop);
        this._stoneTurns ||= new WeakMap();
        const turn = this._stoneTurns.get(u);
        if (turn && dist(turn.goal,goal)<24) {
          if (turn.retry > this.s.time) return false;
          const path = turn.path;
          while (path.length && dist(u,path[0].point)<=0.5) path.shift();
          if (path.length && this.s.hazards.includes(path[0].wall) &&
              !this.barricadeCrossing(u,path[0].point) && this.move(u,path[0].point,speed,dt))
            return true;
        }
        // Side midpoints allow a straight approach through a narrow gate. Search only the local bypasses.
        const nodes = [{ point:u, cost:0 }, { point:goal, cost:Infinity }];
        for (const wall of this.s.hazards) if (wall.kind === 'paving') {
          for (const r of wall.arenaLines) {
            for (const t of [-15,r.length/2,r.length+15]) for (const side of [-25,25]) {
              const point = { x:r.fromX+r.ux*t-r.uy*side, y:r.fromY+r.uy*t+r.ux*side };
              nodes.push({ point, wall, cost:Infinity });
            }
          }
        }
        for (;;) {
          let next = null;
          for (const node of nodes)
            if (!node.done && node.cost < (next?.cost ?? Infinity)) next = node;
          if (!next || next === nodes[1]) {
            const path = [];
            for (let n=next?.previous; n?.wall; n=n.previous)
              path.unshift({point:n.point, wall:n.wall});
            this._stoneTurns.set(u,{path,goal:{x:goal.x,y:goal.y},retry:next ? 0 : this.s.time+0.25});
            return !!path.length && this.move(u,path[0].point,speed,dt);
          }
          next.done = true;
          for (const node of nodes) {
            if (node.done) continue;
            const cost = next.cost + dist(next.point,node.point);
            if (cost >= node.cost || this.barricadeCrossing(next.point,node.point) ||
                !this.clearSegment(next.point,node.point)) continue;
            node.cost = cost;
            node.previous = next;
          }
        }
      }
      // Manual input only. Use the same spans and 15-unit footprint as blocked().
      // No retained heading or destination: releasing or reversing takes effect now.
      manualHeroMove(dx, dy, speed, dt) {
        if (!dx && !dy) return false;
        const h = this.hero, zone = this.s.zone;
        const raw = { x: h.x + dx * speed, y: h.y + dy * speed };
        let best = Infinity, target = raw;
        const consider = (x, y, X, Y, width) => {
          if (h.x < Math.min(x, X) - 55 || h.x > Math.max(x, X) + 55 ||
              h.y < Math.min(y, Y) - 55 || h.y > Math.max(y, Y) + 55) return;
          const length = Math.hypot(X - x, Y - y);
          if (!length) return;
          const u = (X - x) / length, v = (Y - y) / length;
          const forward = dx * u + dy * v, lateral = dy * u - dx * v;
          // Full help within ~10 degrees, fading to zero by ~20 degrees.
          const weight = Math.min(1, (0.342 - Math.abs(lateral)) / 0.168);
          if (weight <= 0) return;
          const along = (h.x - x) * u + (h.y - y) * v;
          const entry = forward > 0 ? -along : along - length;
          const remaining = length + entry;
          if (entry >= 42 || remaining <= 0) return;
          const offset = (h.y - y) * u - (h.x - x) * v;
          const room = width / 2 - 15;
          // Short approach funnel. Do not pull someone off a parallel bank.
          if (Math.abs(offset) > room + (entry > 0 ? 10 : 0.01)) return;
          const score = Math.abs(offset) + Math.max(0, entry) + Math.abs(lateral) * 20;
          if (score >= best) return;
          best = score;
          target = raw;
          // Keep fine positioning in the middle and any input already steering
          // back to safety. Blend only as drift threatens the deck edge.
          const safe = room * 0.55;
          const lookAhead = entry > 0 ? Math.min(36, entry + 6) : 36;
          const drift = offset + lateral * lookAhead;
          if (Math.abs(drift) <= safe) return;
          if (entry <= 0 && offset * lateral < 0 && drift * offset >= 0) return;
          const correction = Math.max(-0.38, Math.min(0.38, (Math.sign(drift) * safe - drift) / lookAhead));
          const blend = weight * Math.min(1, (42 - entry) / 14, remaining / 12);
          const side = lateral + correction * blend;
          const ahead = Math.sign(forward) * Math.sqrt(1 - side * side);
          target = { x: h.x + (ahead * u - side * v) * speed, y: h.y + (ahead * v + side * u) * speed };
        };
        if (zone === 'march' && this.s.zones.march?.marchWetlands === 1) {
          for (const span of R.marches.atlas.spans) consider(...span);
        } else {
          const i = D.regions.findIndex(r => r.id === zone);
          if (i >= 0) {
            for (const [lo, hi] of R.barriers[i].gaps) {
              const y = (lo + hi) / 2;
              if (Math.abs(h.y - y) > (hi - lo) / 2) continue;
              const [left, right] = R.channelBanks(i, y);
              consider(left - 15, y, right + 15, y, hi - lo);
            }
            if (zone === 'vale') {
              const deck = R.greenwoodLayout?.millBridge;
              if (deck) consider(deck.from.x, deck.from.y, deck.to.x, deck.to.y, deck.width);
            }
          }
        }
        return this.move(h, target, speed, dt);
      }
      move(entity, target, speed, dt, stop = 0) {
        if (this.masonRooted(entity) || (this._shadowPins && this.shadowPinned(entity))) return false;
        const d = dist(entity, target);
        if (d <= stop) return true;
        const step = Math.min(d - stop, speed * dt),
          nx = entity.x + ((target.x - entity.x) / d) * step,
          ny = entity.y + ((target.y - entity.y) / d) * step;
        const clear = p => !this.barricadeCrossing(entity,p) &&
          this.clearSegment(entity,p);
        if (clear({ x: nx, y: ny })) {
          entity.x = nx;
          entity.y = ny;
          return true;
        }
        let moved = false;
        if (clear({ x: nx, y: entity.y })) {
          entity.x = nx;
          // Finish the slide on this axis. Joining both legs in one
          // captive step cuts the blocked corner at a bridge landing.
          if (entity.presentation === 'mobile-captive') return true;
          moved = true;
        }
        if (clear({ x: entity.x, y: ny })) {
          entity.y = ny;
          moved = true;
        }
        return moved;
      }
      thornPatroller(e) {
        return e?.type === 'boss' && e.family === 'thorn' && this.zoneId === 'vale';
      }
      thornCaptive(z = this.zone()) {
        return z.npcs.find((n) => n.id === 'cage-thorn');
      }
      thornCaptiveFollowing() {
        return !this.peace && !this.s.rescued.thorn && !this.s.keys.thorn;
      }
      // Existing v4 saves with a completed scene skip the full authored
      // migration. Keep only their map/witness captions current, once.
      greenwoodTrailLabels(z) {
        if (z?.id !== 'vale' || R.greenwoodLayout?.version !== 2 ||
            z.greenwoodTrailTextVersion === 1) return;
        for (let i = 0; i < R.thornPatrol.route.length; i++) {
          const n = z.npcs.find((p) => p.id === 'thorn-trailhead-' + i);
          if (n) n.name = 'Scout tracks · ' + R.thornPatrol.names[i];
        }
        const witness = z.npcs.find((p) => p.id === 'thorn-local-report');
        if (witness) witness.name = 'Western road observer';
        z.greenwoodTrailTextVersion = 1;
      }
      migrateThornPatrol(z) {
        if (z.id !== 'vale') return;
        for (const e of z.enemies)
          if (e.type === 'boss' && e.family === 'thorn' && e.form === 'true')
            e.home = { ...this.fieldCenter(0) };
        const n = this.thornCaptive(z);
        if (n) {
          n.presentation = 'mobile-captive';
          n.workKind = 'teacher';
          n.context =
            'Mira is paid for compulsory security-compliance inspections under Thornfang’s supervision. Wages do not make her free.';
        }
        // Static trailheads remain useful when footprints have faded. They are
        // physical clues, never destinations derived from the boss’s live position.
        for (const [i, [x, y]] of R.thornPatrol.route.entries()) {
          const id = 'thorn-trailhead-' + i;
          let trailhead = z.npcs.find((n) => n.id === id);
          if (!trailhead) {
            trailhead = {
              id,
              kind: 'landmark',
              x,
              y,
              icon: '🐾',
              presentation: 'scout-tracks',
              thornTrail: i,
            };
            z.npcs.push(trailhead);
          }
          // Old v4 exports can retain outdated bridge captions. Keep the same
          // landmark identity and saved progress while refreshing only its name.
          trailhead.name = 'Scout tracks · ' + R.thornPatrol.names[i];
        }
        let witness = z.npcs.find((n) => n.id === 'thorn-local-report');
        if (!witness) {
          z.npcs.push(
            (witness = {
              id: 'thorn-local-report',
              kind: 'patrol-report',
              name: 'Orchard trail witness',
              icon: '🧑',
              thornReport: true,
            }),
          );
        }
        this.positionThornWitness(witness);
      }
      positionThornWitness(witness) {
        const layout = R.greenwoodLayout;
        // The west road shoulder is outside the Captain's interaction radius.
        witness.name = layout?.version === 2 ? 'Western road observer' : 'Orchard trail witness';
        const position = layout?.version === 2
          ? this.safe(680 * layout.scale, 1020 * layout.scale, 'vale')
          : this.safe(780, 740, 'vale');
        Object.assign(witness, position);
      }
      thornWitnessLead() {
        if (this.s.keys.thorn || this.s.rescued.thorn || this.peace) return null;
        const thorn = this.s.zones.vale?.enemies.find(
          (e) => e.type === 'boss' && e.family === 'thorn' && e.hp > 0 &&
            !e.neutral && !e.developerSummon,
        );
        if (!thorn) return null;
        const cfg = R.thornPatrol;
        const heading = !(thorn.aggro || thorn.returning || thorn.thornReturn ||
          thorn.thornIntroRetreat != null || thorn.thornPause > 0);
        let leg = cfg.startLeg;
        if (heading) {
          if (cfg.route[thorn.thornLeg]) leg = thorn.thornLeg;
        } else {
          leg = cfg.route.reduce(
            (best, [x, y], i) =>
              dist(thorn, { x, y }) < dist(thorn, { x: cfg.route[best][0], y: cfg.route[best][1] })
                ? i
                : best,
            0,
          );
        }
        const [x, y] = cfg.route[leg];
        return { id: 'thorn-lead-' + leg, name: cfg.names[leg], x, y, heading };
      }
      thornReport(concise = false, sighting = concise ? this.thornWitnessLead() : null) {
        if (this.s.rescued.thorn) return 'Mira is free. Find her teaching in Millhaven.';
        if (this.s.keys.thorn) {
          const n = this.thornCaptive(), cfg = R.thornPatrol;
          const i = n
            ? cfg.route.map(([x, y], i) => ({ i, d: dist(n, { x, y }) }))
                .sort((a, b) => a.d - b.d)[0].i
            : 0;
          return 'Thornfang was defeated. Mira waits near ' + cfg.names[i] +
            '. Your journal can guide you to her last known waiting place.';
        }
        const z = this.s.zones.vale;
        if (concise) {
          const lead = sighting
            ? (sighting.heading ? 'Thornfang’s patrol is heading toward ' : 'Last word puts Thornfang near ') +
              sighting.name + '.'
            : 'I haven’t seen Thornfang on the trail lately. Check back and I’ll tell you when he’s out on patrol.';
          return lead + '\n\n' +
            'He used to scout for the Crown. Now he takes Mira along to inspect security at the Dark Lord’s winter estate. He pays her, then tells her she can’t leave. Some employer. If you catch up with him, get her out of there.';
        }
        const fresh = z?.npcs.some((n) => n.thornFootprint &&
          n.expires > this.s.time && Number.isFinite(n.x) && Number.isFinite(n.y) &&
          dist(n, this.hero) <= 230);
        const context = 'Thornfang once served as a Crown wilderness scout. He takes Mira from his temporary southern den through the southern footbridge, the Forest Crypt perimeter, Skeleton watch, the northern freight crossing and Goblin territory. They avoid Millhaven. Mira performs paid but compulsory inspections. When the winter estate is finished and its inhabitants can keep it secure, he intends to return to his distant home.';
        return (fresh ? 'Fresh pawprints mark this nearby path. Follow their direction. ' : '') + context;
      }
      updateThornCaptive(dt) {
        if (this.zoneId !== 'vale') return;
        const z = this.zone(),
          n = this.thornCaptive(z);
        if (!n || !this.thornCaptiveFollowing()) return;
        const e = z.enemies.find((u) => this.thornPatroller(u) && u.hp > 0 && !u.neutral);
        if (e) this.follow(n, e, R.thornPatrol.captiveSpeed, dt, R.thornPatrol.separation, 'thorn-escort');
      }
      updateThornPatrol(e, dt) {
        if (!this.thornPatroller(e) || e.aggro || e.neutral || this.peace || e.hp <= 0)
          return false;
        if (e.thornReturn) {
          this.disengage(e, dt);
          return true;
        }
        const cfg = R.thornPatrol,
          n = this.thornCaptive();
        if (n && this.thornCaptiveFollowing() && dist(n, e) > cfg.waitForCaptive) return true;
        e.thornPause = Math.max(0, (e.thornPause || 0) - dt);
        if (e.thornPause) return true;
        const i =
          Number.isInteger(e.thornLeg) && e.thornLeg >= 0 && e.thornLeg < cfg.route.length
            ? e.thornLeg
            : cfg.startLeg;
        // Only the existing 2 -> 1 northern-crossing-to-Goblin leg uses
        // private woodland guidepoints. Historical thornLeg values stay 0..7.
        // A saved mid-leg actor without a guide index completes its *existing*
        // destination; never rewind or teleport an old campaign mid-patrol.
        const guide = i === 1 ? (cfg.westernWoodlandGuide || []) : [];
        if (i !== 1) delete e.thornGuideStep;
        if (guide.length && !Number.isInteger(e.thornGuideStep))
          e.thornGuideStep = dist(e, { x: cfg.route[2][0], y: cfg.route[2][1] }) < 95 ? 0 : -1;
        if (guide.length && (e.thornGuideStep < -1 || e.thornGuideStep > guide.length))
          e.thornGuideStep = -1;
        const guided = guide.length && e.thornGuideStep >= 0 && e.thornGuideStep < guide.length;
        const [x, y] = guided ? guide[e.thornGuideStep] : cfg.route[i];
        const before = { x: e.x, y: e.y };
        this.follow(e, { x, y }, cfg.speed * (e.slow > 0 || e.dizzy > 0 ? 0.5 : 1), dt, cfg.arrival, 'thorn-patrol');
        if (dist(before, e) > 0) this.recordThornTracks(e, before);
        if (dist(e, { x, y }) <= cfg.arrival + 1e-7) {
          if (guided) {
            // Continue along the same saved leg, without an extra two-second
            // patrol pause at each hidden navigation guidepoint.
            e.thornGuideStep++;
            e.path = [];
            e.routeAge = 0;
          } else {
            e.thornLeg = (i + cfg.direction + cfg.route.length) % cfg.route.length;
            e.thornPause = cfg.pause;
            delete e.thornGuideStep;
            delete e.path;
          }
        } else e.thornLeg = i;
        return true;
      }
      recordThornTracks(e, before) {
        const z = this.zone(),
          cfg = R.thornPatrol;
        z.npcs = z.npcs.filter((n) => !n.thornFootprint || n.expires > this.s.time);
        const prior = z.npcs.filter((n) => n.thornFootprint).at(-1);
        if (prior && dist(prior, e) < cfg.trackSpacing) return;
        z.npcs.push({
          id: 'thorn-footprint-' + this.s.nextId++,
          kind: 'landmark',
          name: 'Scout footprints',
          icon: '🐾',
          presentation: 'scout-tracks',
          thornFootprint: true,
          x: e.x,
          y: e.y,
          angle: Math.atan2(e.y - before.y, e.x - before.x),
          expires: this.s.time + cfg.trackLife,
        });
        const marks = z.npcs.filter((n) => n.thornFootprint);
        const remove = new Set(
          marks.slice(0, Math.max(0, marks.length - cfg.trackLimit)).map((n) => n.id),
        );
        z.npcs = z.npcs.filter((n) => !remove.has(n.id));
      }
      // Reuse an already completed, collision-validated route from another
      // bounded planner (Cindermaw's ordered inspection-stop selection).
      // This is transient actor-scoped state, never a saved path or second
      // navigation solver. The ordinary follow() safety check still rejects
      // the first leg if the actor was displaced before its next update.
      adoptBudgetedRoute(entity, target, mode, path) {
        if (!path?.length || !this.clearSegment(entity, path[0])) return false;
        entity.path = path.slice();
        entity.routeAge = R.navigationPlanning.routeRetrySeconds;
        terrainTrips.set(entity, {
          zone: this.s.zones[this.zoneId], kind: mode,
          engagement: entity.fightStart, target: { x: target.x, y: target.y }, pending: null,
        });
        return true;
      }
      cinderSearchPending(entity) {
        return terrainTrips.get(entity)?.kind === 'cinder-response' &&
          !!terrainTrips.get(entity).pending;
      }
      follow(entity, target, speed, dt, stop = 45, planningMode = null) {
        if (this._shadowPins && this.shadowPinned(entity)) return false;
        if (this.s.party.includes(entity))
          return this.followCompanion(entity, target, speed, dt, stop);
        if (dist(entity, target) <= stop) return true;
        const zone = this.s.zones[this.zoneId],
          // Only real enemy actors use this bounded combat planner. Hero
          // orders, authored roads and non-enemy scripted routes retain the
          // original synchronous route API and movement behavior.
          enemyPursuit = entity.aggro && !entity.returning &&
            entity.type !== 'boss' && !entity.captain && !entity.roomCaptain &&
            !entity.veraEscort && !this.thornPatroller(entity) &&
            !this.cinderPatroller(entity) && zone.enemies.includes(entity),
          // This isolated exemption is only for the established passive
          // opening-withdrawal path. Active bosses retain their authored
          // phases; a separate incremental planner bounds their route cost.
          thornRetreat = planningMode === 'thorn-retreat' &&
            entity.thornIntroRetreat !== undefined &&
            !entity.aggro && zone.enemies.includes(entity),
          thornPatrol = planningMode === 'thorn-patrol' &&
            this.thornPatroller(entity) && !entity.aggro && !entity.returning &&
            entity.thornIntroRetreat === undefined && entity.hp > 0,
          thornEscort = planningMode === 'thorn-escort' &&
            entity === this.thornCaptive() && this.thornCaptiveFollowing() && !this.peace,
          // Only route calculation changes. Native boss/captain attacks,
          // special phases, telegraphs and reset logic still own each tick.
          elitePursuit = entity.aggro && !entity.returning &&
            (entity.type === 'boss' || entity.captain || entity.roomCaptain || entity.fieldCaptain) &&
            zone.enemies.includes(entity),
          captainPatrol = planningMode === 'captain-patrol' && entity.fieldCaptain &&
            !entity.aggro && !entity.returning && zone.enemies.includes(entity),
          scriptedVale = thornRetreat || thornPatrol || thornEscort,
          supportApproach = planningMode === 'support-approach' &&
            entity.hp > 0 && !entity.returning && zone.enemies.includes(entity),
          cinderPatrol = planningMode === 'cinder-patrol' &&
            this.cinderPatroller(entity) && !entity.aggro && !entity.returning && entity.hp > 0,
          cinderEscort = planningMode === 'cinder-escort' &&
            this.zoneId === 'crown' && entity === this.veraCaptive() && this.veraHeld(),
          cinderResponse = planningMode === 'cinder-response' && zone.enemies.includes(entity),
          cinderGuard = (planningMode === 'cinder-guard' || entity.aggro) &&
            this.zoneId === 'crown' && entity.veraEscort && entity.hp > 0 &&
            zone.enemies.includes(entity),
          cinderReturn = planningMode === 'cinder-return' &&
            this.cinderPatroller(entity) && (entity.returning || entity.cinderReturn),
          scriptedCinder = cinderResponse || cinderPatrol || cinderEscort || cinderGuard || cinderReturn,
          incremental = enemyPursuit || scriptedVale || elitePursuit || captainPatrol ||
            supportApproach || scriptedCinder;
        let trip = terrainTrips.get(entity);
        // A hero-first interruption must retire its unsaved pending search,
        // including when the new engagement has a clear direct approach.
        if (!thornRetreat && trip?.kind === 'thorn-retreat') {
          terrainTrips.delete(entity);
          entity.path = [];
          entity.routeAge = 0;
          trip = null;
        }
        // During the passive opening withdrawal, keep the collision-validated
        // waypoints rather than discarding them on a transient direct-line
        // success. Segment sampling may alternate near obstacle corners;
        // oscillating to "direct" movement repeatedly restarted long routes.
        if ((!(thornRetreat || thornPatrol) || !entity.path?.length) &&
            this.clearSegment(entity, target)) {
          entity.path = [];
          if (incremental) terrainTrips.delete(entity);
          return this.walkLeg(entity, target, speed, dt, stop);
        }
        entity.routeAge = (entity.routeAge || 0) - dt;
        // The authored destination stays fixed throughout an intro retreat.
        // An already-computed, still-clear path is not made obsolete by the
        // generic 1.3s retry timer. Replan only if its next leg is obstructed
        // or the original path has been consumed.
        if ((thornRetreat || thornPatrol || cinderPatrol || cinderResponse) &&
            entity.routeAge <= 0 && entity.path?.length) {
          if (this.clearSegment(entity, entity.path[0]))
            entity.routeAge = R.navigationPlanning.routeRetrySeconds;
          else entity.path = [];
        }
        if (incremental) {
          const kind = cinderResponse ? 'cinder-response'
            : thornRetreat ? 'thorn-retreat'
            : thornPatrol ? 'thorn-patrol'
              : thornEscort ? 'thorn-escort'
                : captainPatrol ? 'captain-patrol'
                  : elitePursuit ? 'elite-pursuit'
                    : supportApproach ? 'support-approach'
                      : cinderPatrol ? 'cinder-patrol'
                        : cinderEscort ? 'cinder-escort'
                          : cinderGuard ? 'cinder-guard'
                            : cinderReturn ? 'cinder-return' : 'pursuit';
          // A moving hero must not reset the entire search frontier every
          // update. A pending search uses its frozen origin and destination;
          // its result is validated against the actor's actual position.
          const invalid = !trip || trip.zone !== zone ||
            trip.kind !== kind || (!thornRetreat && trip.engagement !== entity.fightStart);
          const changed = !invalid && dist(trip.target, target) > 80;
          if (invalid || (changed && !trip.pending)) {
            entity.path = [];
            trip = { zone, kind, engagement: entity.fightStart,
              target: { x: target.x, y: target.y }, pending: null };
            terrainTrips.set(entity, trip);
            entity.routeAge = 0;
          }
          if (trip.pending || entity.routeAge <= 0) {
            // The elite pool also owns admission: combat leaders cannot consume
            // the companion/delivery shared route-plan count.
            if (scriptedVale || captainPatrol || elitePursuit || supportApproach || scriptedCinder ||
                trip.pending || this.reserveMovementPlan(entity)) {
              const origin = trip.pending?.origin || entity,
                destination = trip.pending?.target || target,
                result = this.advanceBudgetedRoute(origin, destination, kind, trip.pending);
              if (result.pending) {
                trip.pending = result.state;
              } else {
                trip.pending = null;
                trip.target = { x: target.x, y: target.y };
                entity.path = result.path;
                if (elitePursuit) trip.noRoute = !result.path.length;
                // The actor might have escaped or been displaced while the
                // frontier was suspended. Never accept a stale obstructed leg.
                const staleFirstLeg =
                  entity.path.length && !this.clearSegment(entity, entity.path[0]);
                if (staleFirstLeg) entity.path = [];
                // Preserve the original no-route cooldown: a closed or
                // unreachable arena must not be searched four times as often.
                // Only a search invalidated by the actor's own movement may
                // retry sooner, after fresh native collision validation.
                entity.routeAge = staleFirstLeg
                  ? Math.min(0.25, R.navigationPlanning.routeRetrySeconds)
                  : R.navigationPlanning.routeRetrySeconds;
              }
            }
          }
        } else if (!trip || trip.zone !== zone || dist(trip.target, target) > 80 || entity.routeAge <= 0) {
          if (!trip || trip.zone !== zone || dist(trip.target, target) > 80) entity.path = [];
          if (this.reserveMovementPlan(entity)) {
            entity.path = this.route(entity, target);
            entity.routeAge = R.navigationPlanning.routeRetrySeconds;
            terrainTrips.set(entity, { zone, target: { x: target.x, y: target.y } });
          }
        }
        while (entity.path?.length && dist(entity, entity.path[0]) < 1) entity.path.shift();
        if (!entity.path?.length) {
          // A pending search is not a failed patrol leg: retain the authored
          // destination instead of immediately skipping the checkpoint.
          // A still-running Treasury support search is not a failed approach:
          // hold the healer's position instead of starting idle wandering
          // and invalidating its next legitimate route frontier.
          return !!((captainPatrol || supportApproach) && trip?.pending);
        }
        const moved = this.walkLeg(entity, entity.path[0], speed, dt);
        if (dist(entity, entity.path[0]) < 1) entity.path.shift();
        return moved;
      }
    }
    const methods = Object.getOwnPropertyDescriptors(Navigation.prototype);
    for (const name of ['line', 'clearSegment']) {
      const original = methods[name].value;
      methods[name].value = function (...args) {
        if (propQueries.has(this)) return original.apply(this, args);
        const [a, b] = args;
        // Sparse interiors, tiny moves and terrain-only sweeps cannot benefit
        // from this shortlist. Leave their original cheap path allocation-free.
        if (
          (this.s.zones?.[this.s.zone]?.props.length || 0) < 80 ||
          (name === 'clearSegment' && args[3]) ||
          Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= 48
        )
          return original.apply(this, args);
        propQueries.set(this, {
          left: Math.min(a.x, b.x),
          right: Math.max(a.x, b.x),
          top: Math.min(a.y, b.y),
          bottom: Math.max(a.y, b.y),
          padding: name === 'line' ? 0 : (args[2] ?? 15),
          reads: 0,
        });
        try {
          return original.apply(this, args);
        } finally {
          propQueries.delete(this);
        }
      };
    }
    // The native route implementation is untouched; observe only calls made
    // while the app explicitly brackets a recorded enemy-update substage.
    const originalRoute = methods.route.value;
    methods.route.value = function (...args) {
      const trace = enemyRouteTraces.get(this);
      if (!trace) return originalRoute.apply(this, args);
      const started = performance.now();
      try {
        return originalRoute.apply(this, args);
      } finally {
        const row = trace.phases[trace.phase];
        if (row) {
          const ms = Math.max(0, performance.now() - started);
          row.routeCalls++;
          row.routeMs += ms;
          row.maxRouteMs = Math.max(row.maxRouteMs, ms);
        }
      }
    };
    // The incremental planner has a separate cost: zero full-route calls must
    // not be mistaken for zero enemy pathfinding. This is also observer-only.
    const originalBudgetedRoute = methods.advanceBudgetedRoute.value;
    methods.advanceBudgetedRoute.value = function (...args) {
      const trace = enemyRouteTraces.get(this);
      if (!trace) return originalBudgetedRoute.apply(this, args);
      const started = performance.now();
      try {
        return originalBudgetedRoute.apply(this, args);
      } finally {
        const row = trace.phases[trace.phase];
        if (row) {
          const ms = Math.max(0, performance.now() - started);
          row.budgetedCalls++;
          row.budgetedMs += ms;
          row.maxBudgetedMs = Math.max(row.maxBudgetedMs, ms);
        }
      }
    };
    methods.setEnemyRouteTrace = {
      configurable: true,
      writable: true,
      value(trace) {
        if (trace) enemyRouteTraces.set(this, trace);
        else enemyRouteTraces.delete(this);
      },
    };
    delete methods.constructor;
    Object.defineProperties(Campaign.prototype, methods);
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeNavigation = api;
})(typeof window !== 'undefined' ? window : globalThis);
