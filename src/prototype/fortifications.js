/* Authored defended areas. Wall permissions apply only to hostile ranged fire. */
(function (root) {
  'use strict';
  const applyCourtyards = (z,areas,m)=>{
 function add(id,walls,boundary){
 // The open roost and approach retain their authored encounter areas.
 // Empty wall sets grant no projectile cover through removed scenery.
 const openSite = z.id === 'crown' && z.regionalWorks >= 3 &&
   (id === 'ashbeast-roost-hold' || id === 'fortress-approach');
 if (!walls.length && !openSite) return;
 const wallEdges=boundary.map((a,i)=>{let b=boundary[(i+1)%boundary.length],dx=b[0]-a[0],dy=b[1]-a[1];return {a,b,dx,dy,len2:dx*dx+dy*dy}})
 const extent=j=>[Math.min(...boundary.map(v=>v[j]))-m,Math.max(...boundary.map(v=>v[j]))+m]
 const [x,X]=extent(0),[y,Y]=extent(1)
 let f={zone:z.id,id,wallBoundary:boundary,wallEdges,points:[[x,y],[X,y],[X,Y],[x,Y]],props:new Set(walls.filter(e=>!e.decorative).map(e=>e.id)),partitions:new Set()}
 const at=areas.findIndex(a=>a.id===id);if(at<0)areas.push(f);else areas[at]=f
 }
 const rect=(x,y,X,Y)=>[[x,y],[X,y],[X,Y],[x,Y]]
 for(let {id,x,y,X,Y} of z.perimeters||[]){
 const key=id.startsWith('stronghold-')?id.slice(11,-6):id.startsWith('mini-')?'field-warlord':id.includes('citadel')?'citadel-command':'fortress-approach'
 add(key,z.props.filter(p=>p.belt===id),rect(x,y,X,Y))}
 for(let [id,prefix,...dims] of [
 ['lantern-wraith-hold','coquina-',2100,2770,2560,3130],
 ['stonecross-mint','mint-',1035,2310,1410,2665],
 ['ogre-hearth-fort','hearth-',628,2880,1180,3260]])
 add(id,z.props.filter(p=>p.id.startsWith(prefix)),rect(...dims))
 for(const [id,b] of [
 ['field-mire',[[1980,880],[2110,770],[2410,770],[2530,900],[2530,1210],[2410,1330],[2080,1330],[1980,1230]]],
 ['field-ridge',rect(2580,930,3140,1570)],['field-cindermaw',rect(2000,1350,2650,2000)]]){
 const walls=z.props.filter(p=>p.mini===id&&['stonewall','palisade'].includes(p.structure))
 if(areas.some(f=>f.id===id))add(id,walls,id==='field-mire'?b.map(([x,y])=>[x+410,y+550]):b)
 }
};
  function install(Campaign, { R }) {
    const frames = new WeakMap();
    const rectangle = (x1, x2, y1, y2) => [
      [x1, y1],
      [x2, y1],
      [x2, y2],
      [x1, y2],
    ];
    // Greenwood's line-built walls are authored from absolute endpoints,
    // not the older individual ten-post ring. Derive the actual exterior
    // envelope once when fortAreas() caches geometry. Convex hull bridges
    // the deliberate gate opening and prevents old wall-index offsets from
    // shifting combat protection away from the visible structure.
    function wallFootprint(walls, margin) {
      const endpoints = walls
        .flatMap((p) => {
          const line = p.greenwoodWall;
          return line ? [line.a, line.b] : [];
        })
        .filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
      if (endpoints.length < 6) return null;
      const sorted = endpoints.map(({ x, y }) => [x, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const half = (points) => {
        const hull = [];
        for (const p of points) {
          while (hull.length >= 2 && cross(hull.at(-2), hull.at(-1), p) <= 0) hull.pop();
          hull.push(p);
        }
        return hull;
      };
      const lower = half(sorted),
        upper = half(sorted.slice().reverse());
      const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
      if (hull.length < 3) return null;
      if (!(margin > 0)) return hull;
      const points = [];
      // A short cached arc at each convex corner gives a physically bounded
      // outdoor apron. Inflate the sampled radius slightly so straight
      // chords never shrink the promised leeway at diagonal approaches.
      for (let i = 0; i < hull.length; i++) {
        const previous = hull[(i + hull.length - 1) % hull.length];
        const at = hull[i],
          next = hull[(i + 1) % hull.length];
        const angle = (a, b) => Math.atan2(-(b[0] - a[0]), b[1] - a[1]);
        let start = angle(previous, at),
          end = angle(at, next);
        while (end <= start) end += 2 * Math.PI;
        const count = Math.max(1, Math.ceil((end - start) / (Math.PI / 10)));
        const step = (end - start) / count;
        const radius = margin / Math.cos(step / 2);
        for (let j = 0; j <= count; j++) {
          const a = start + step * j;
          points.push([at[0] + radius * Math.cos(a), at[1] + radius * Math.sin(a)]);
        }
      }
      return points;
    }
    const contains = (points, p) => {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [x, y] = points[i],
          [a, b] = points[j];
        if (y > p.y !== b > p.y && p.x < ((a - x) * (p.y - y)) / (b - y) + x) inside = !inside;
      }
      return inside;
    };
    class Fortifications {
      fortAreas() {
        const z = this.s.zones[this.zoneId] || this.zone();
        let frame = frames.get(z);
        if (frame?.props === z.props && frame.count === z.props.length) return frame.areas;
        const areas = [],
          cfg = R.balance.fortifications;
        // Expand authored outdoor polygons only when the zone's geometry is cached.
        // Indoor walkable rooms keep their existing exact bounds.
        const outdoorRectangle = (x1, x2, y1, y2) =>
          rectangle(
            x1 - cfg.outdoorLeeway,
            x2 + cfg.outdoorLeeway,
            y1 - cfg.outdoorLeeway,
            y2 + cfg.outdoorLeeway,
          );
        const add = (id, points, walls, partitions = []) =>
          areas.push({
            id,
            zone: z.id,
            points,
            props: new Set(walls.map((p) => p.id)),
            partitions: new Set(partitions),
          });
        for (const plan of R.creatureStrongholds.filter((p) => p.region === z.id)) {
          const walls = z.props.filter((p) => p.stronghold === plan.id && !p.decorative && p.r > 0);
          if (!walls.length) continue;
          const ring =
            plan.defenseStyle === 'fort'
              ? [
                  ...Array.from({ length: 7 }, (_, k) => [-150 + k * 50, -150]).filter(
                    ([x]) => x !== 0 && x !== 50,
                  ),
                  ...Array.from({ length: 7 }, (_, k) => [-150 + k * 50, 150]),
                  ...Array.from({ length: 5 }, (_, k) => [-150, -100 + k * 50]),
                  ...Array.from({ length: 5 }, (_, k) => [150, -100 + k * 50]),
                ]
              : [
                  [-145, -105],
                  [-70, -145],
                  [70, -145],
                  [145, -105],
                  [155, 20],
                  [115, 120],
                  [40, 155],
                  [-40, 155],
                  [-115, 120],
                  [-155, 20],
                ];
          // Infer the current authored anchor from stable wall indices. This
          // follows relocated forts instead of granting protection at old sites.
          const anchors = walls.flatMap((p) => {
            const match = String(p.id).match(/-wall-(\d+)$/),
              offset = match && ring[+match[1]];
            return offset ? [{ x: p.x - offset[0], y: p.y - offset[1] }] : [];
          });
          const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
          // The bank now uses a straight netted defense. Preserve its original bonus polygon.
          const center = plan.id === 'mire-nest-hold' && z.marchFortVersion === 1
            ? { x: 1840, y: 1510 }
            : anchors.length
            ? { x: median(anchors.map((p) => p.x)), y: median(anchors.map((p) => p.y)) }
            : this.creatureStrongholdCenter(z, plan);
          if (!center) continue;
          // Add the configured radial apron to ruin/habitat vertices, following
          // any relocated wall anchor. Per-actor eligibility remains unchanged.
          const actualWallPoints = walls.some((p) => p.greenwoodWall)
            ? wallFootprint(walls, cfg.outdoorLeeway)
            : null;
          const points =
            actualWallPoints ||
            (plan.defenseStyle === 'fort'
              ? outdoorRectangle(center.x - 150, center.x + 150, center.y - 150, center.y + 150)
              : ring.map(([x, y]) => {
                  const scale = 1 + cfg.outdoorLeeway / Math.hypot(x, y);
                  return [center.x + x * scale, center.y + y * scale];
                }));
          add(plan.id, points, walls);
          if (actualWallPoints) {
            // Preserve authored ordering and concavity, closing only gate gaps.
            const ordered = walls
              .filter((p) => p.greenwoodWall)
              .sort(
                (a, b) =>
                  Number(a.id.match(/-wall-(\d+)$/)?.[1] || 0) -
                  Number(b.id.match(/-wall-(\d+)$/)?.[1] || 0),
              );
            const boundary = ordered
              .flatMap((p) => [p.greenwoodWall.a, p.greenwoodWall.b])
              .map((p) => [p.x, p.y]);
            const area = areas.at(-1);
            area.wallBoundary = boundary;
            area.wallEdges = boundary.map((a, i) => {
              const b = boundary[(i + 1) % boundary.length],
                dx = b[0] - a[0],
                dy = b[1] - a[1];
              return { a, b, dx, dy, len2: dx * dx + dy * dy };
            });
          }
        }
        for (const mini of z.minis || []) {
          if (mini.type === 'treasury') {
            const walls=z.props.filter(p=>p.mini===mini.id&&p.greenwoodWall&&!p.decorative);
            const points=wallFootprint(walls,cfg.outdoorLeeway);
            if(points) add(mini.id,points,walls);
            continue;
          }
          const walls = z.props.filter(
            (p) => p.mini === mini.id && String(p.id).startsWith('mini-wall-') && !p.decorative,
          );
          if (mini.type === 'field' && walls.length)
            add(
              mini.id,
              outdoorRectangle(
                mini.x - cfg.compoundHalfSize,
                mini.x + cfg.compoundHalfSize,
                mini.y - cfg.compoundHalfSize,
                mini.y + cfg.compoundHalfSize,
              ),
              walls,
            );
        }
        for (const area of cfg.outdoorAreas.filter((a) => a.zone === z.id)) {
          add(
            area.id,
            outdoorRectangle(...area.bounds),
            z.props.filter(
              (p) =>
                area.districts.includes(p.crownDistrict) &&
                !p.decorative &&
                ['crown-wall', 'stonewall', 'stockade', 'palisade'].includes(p.structure),
            ),
          );
        }
        if (cfg.interiorZones.includes(z.id)) {
          const architecture = R.dungeonArchitecture[z.id] || R.treasuryArchitecture[z.id];
          if (architecture) {
            const partitions = architecture.partitions.map((p) => p.id);
            for (const area of architecture.walkable)
              add(z.id + '-' + area.id, rectangle(...area.bounds), [], partitions);
          } else {
            const size = this.zoneSize(),
              treasury = !!this.supplyRoom(z.id),
              edge = treasury ? 40 : 70;
            add(
              z.id,
              rectangle(edge, size - edge, edge, size - edge),
              z.props.filter((p) => String(p.id).startsWith('side-wall-')),
              treasury ? (R.treasuryWalls[z.id] || []).map((p) => p.id) : [],
            );
          }
        }
        if (z.regionalWorks) applyCourtyards(z, areas, cfg.outdoorLeeway);
        frames.set(z, { time: this.s.time, props: z.props, count: z.props.length, areas });
        return areas;
      }
      enemyFort(e) {
        if (
          !e ||
          e.hp <= 0 ||
          e.neutral ||
          !this.s.zones[this.zoneId]?.enemies.some((u) => u === e || u.id === e.id)
        )
          return null;
        return (
          this.fortAreas().find((f) => {
            if (!f.wallBoundary) return contains(f.points, e);
            if (contains(f.wallBoundary, e)) return true;
            const margin2 = R.balance.fortifications.outdoorLeeway ** 2;
            return f.wallEdges.some(({ a, dx, dy, len2 }) => {
              const t = len2
                ? Math.max(0, Math.min(1, ((e.x - a[0]) * dx + (e.y - a[1]) * dy) / len2))
                : 0;
              return (e.x - a[0] - t * dx) ** 2 + (e.y - a[1] - t * dy) ** 2 <= margin2;
            });
          }) || null
        );
      }
      enemyRanged(e) {
        return e.ranged ?? ['archer', 'crownguard'].includes(e.species);
      }
      enemyRangedRange(e) {
        // One absolute hostile ranged basic distance for every ranged role,
        // including restored actors whose older shotRange metadata differs.
        return (
          R.balance.enemyRangedBasicRange *
          (this.enemyFort(e) ? R.balance.fortifications.rangeMultiplier : 1)
        );
      }
      enemyAcquisitionRange(e) {
        // Eligible ranged detection exactly matches its effective firing range,
        // including a position-derived 30% fortified bonus; NO 10% scalar.
        if (this.enemyRanged(e)) return this.enemyRangedRange(e);
        // Preserve the unrelated melee-enemy awareness baseline.
        return R.balance.enemyAcquisitionRange * R.balance.enemyAcquisitionRangeMultiplier;
      }
      enemyRangedLine(e, target) {
        return this.enemyRanged(e)
          ? this.fortShotClear(e, target, this.enemyShotCover(this.enemyFort(e)))
          : this.line(e, target);
      }
      enemyShotCover(fort = null) {
        this.fortAreas();
        const z = this.s.zones[this.zoneId],
          frame = frames.get(z);
        frame.cover ||= new Map();
        const key = fort?.id || '';
        if (frame.cover.has(key)) return frame.cover.get(key);
        const cfg = R.balance.fortifications,
          architecture = R.dungeonArchitecture[z.id] || R.treasuryArchitecture[z.id];
        const cover = {
          props: new Set([
            ...(fort?.props || []),
            ...z.props
              .filter((p) => !p.decorative && cfg.lowObstacleStructures.includes(p.structure))
              .map((p) => p.id),
          ]),
          partitions: new Set([
            ...(fort?.partitions || []),
            ...(architecture?.partitions || [])
              .filter((p) => cfg.lowPartitionIds.includes(p.id))
              .map((p) => p.id),
          ]),
        };
        frame.cover.set(key, cover);
        return cover;
      }
      fortShotBlocked(p, fort) {
        return this.blocked(p.x, p.y, this.zoneId, 0, false, fort, true);
      }
      fortShotClear(a, b, fort) {
        const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 8));
        for (let j = 0; j <= n; j++)
          if (
            this.fortShotBlocked(
              { x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n },
              fort,
            )
          )
            return false;
        return true;
      }
      prepareFortProjectile(p, enemy, target = null) {
        // Capture launch rights, never grant them to a shot entering from outside.
        p.fortChecked = true;
        const fort = this.enemyFort(enemy);
        p.fortZone = this.zoneId;
        if (fort) p.fortId = fort.id;
        p.fortFromX = p.x;
        p.fortFromY = p.y;
        p.fortBaseSpeed ??= p.speed;
        p.fortBaseLife ??= p.life || 0;
        const baseLife =
            fort && !p.preserveFootprint
              ? Math.max(p.fortBaseLife, this.enemyRangedRange(enemy) / p.fortBaseSpeed + 0.1)
              : p.fortBaseLife,
          span = p.fortBaseSpeed * baseLife;
        p.speed = p.fortBaseSpeed * (fort ? R.balance.fortifications.projectileSpeedMultiplier : 1);
        // Speed up the same flight, preserving special-shot footprints and
        // warning reach rather than extending their range a second time.
        p.life = span / p.speed;
        // Directional lanes have no aimed landing point. Keep their entire
        // warned path straight, including shots launched inside a fort.
        p.rangedArc = !!target && (!!fort || !this.rangedLine(p, target));
        p.fortDistance = Math.max(1, target ? Math.min(span, Math.hypot(target.x - p.x, target.y - p.y)) : span);
        // An arc has one fixed landing point. A dodged shot ends there rather
        // than skating along the floor for the remainder of its range budget.
        if (p.rangedArc) p.life = Math.min(p.life, p.fortDistance / p.speed);
      }
      projectileFort(p) {
        return p.source === 'enemy' && p.fortZone === this.zoneId
          ? this.enemyShotCover(this.fortAreas().find((f) => f.id === p.fortId) || null)
          : null;
      }
      fortProjectileLift(p) {
        if (!p.rangedArc || p.fortZone !== this.zoneId) return 0;
        const along = (p.x - p.fortFromX) * (p.dx || 0) + (p.y - p.fortFromY) * (p.dy || 0);
        const t = Math.max(0, Math.min(1, along / p.fortDistance));
        return (
          R.balance.fortifications.launchHeight * (1 - t) +
          R.balance.fortifications.arcHeight * Math.sin(Math.PI * t)
        );
      }
    }
    for (const key of Object.getOwnPropertyNames(Fortifications.prototype))
      if (key !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          key,
          Object.getOwnPropertyDescriptor(Fortifications.prototype, key),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeFortifications = api;
})(typeof window !== 'undefined' ? window : globalThis);
