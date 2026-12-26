/* v5. Derive references lazily from the game generator, isolated from live RNG and progression. */
(function (root) {
  'use strict';
  const fields =
    'family species name icon form type level baseHp baseDamage maxHp damage gold xp home pack guard site stronghold strongholdResident variant shotRange shotSpeed projectileStyle ranged mini sideDungeon hybrid projectileSlow nightOnly mountedCrownRider crownTroop crownAncestry forcedRole roomGuard captain roomCaptain captainProfile captainMentor captainVisualIdol visualScale fieldCaptain'.split(
      ' ',
    );

  const caches = new WeakMap();
  const geometry = [
    'roads',
    'greenwoodRoutes',
    'footpaths',
    'bridgeApproaches',
    'greenwoodRoadKinds',
    'perimeters',
    'crownIndustrialRoutes',
  ];
  const defaults = {
    telegraph: null,
    motion: null,
    sequence: [],
    rangedAim: null,
    aggro: false,
    frenzy: false,
    returning: 0,
  };
  const json = JSON.stringify;
  const copy = (value) => JSON.parse(json(value));
  const spawn = (e) => json([e.species, e.form, e.type, e.home]);

  function layout(C, id) {
    if (
      ![...C.data.regions, ...C.rules.sideDungeons, ...C.rules.supplyRooms].some(
        (r) => r.id === id,
      ) &&
      !C.dungeonIds.includes(id)
    )
      return null;
    let cache = caches.get(C);
    if (!cache) {
      const generator = new C('normal', 'mage', () => 0.2, { deferZone: true });
      // Only retain one clean starting state. Discard generated runtime objects.
      cache = { generator, seed: copy({ ...generator.s, zones: {} }), maps: new Map() };

      caches.set(C, cache);
    }
    if (!cache.maps.has(id)) {
      // Start each map from the same clean campaign regardless of visit order.
      const g = cache.generator;
      g.s = copy(cache.seed);
      g.s.zone = id;
      const z = g.zone(),
        index = new Map();
      for (const e of z.enemies) {
        const key = spawn(e);
        index.set(
          key,
          index.has(key)
            ? null
            : copy(
                Object.fromEntries(fields.filter((k) => Object.hasOwn(e, k)).map((k) => [k, e[k]])),
              ),
        );
      }
      const props = new Map(z.props.map((p) => [p.id, json(p)]));
      check(props.size === z.props.length);
      const shapes = new Map(geometry.filter((k) => z[k]).map((k) => [k, json(z[k])]));
      g.s.zones = {};
      cache.maps.set(id, { props, index, shapes });
    }
    return cache.maps.get(id);
  }
  // Called only on a disposable, validated snapshot. Never edit live state.
  function clean(s) {
    s.statistics.events = s.statistics.events.filter(
      (e) => e?.type === 'bossDefeat' || e?.type === 'rescue',
    );
    for (const z of Object.values(s.zones)) {
      for (const key of [
        'greenwoodSceneAudit',
        'greenwoodRoadBridgeAudit',
        'greenwoodHomesteadAudit',
        'greenwoodTreasuryYardLayoutAudit',
        'greenwoodOwnerCompoundAudit',
        'greenwoodRefinementAudit',
        'greenwoodCompositionAudit',
        'ownerOccupiedLightingAudit',
        'greenwoodNatureCensus',
        'greenwoodCompositionFruitCount',
      ])
        delete z[key];
    }
    return s;
  }
  function pack(s, C) {
    clean(s);
    for (const [id, z] of Object.entries(s.zones)) {
      const def = layout(C, id);
      if (!def || z.id !== id) continue;

      const { index, props, shapes } = def;
      const ids = z.props.map((p) => p.id),
        live = new Set(ids);
      if (live.size !== ids.length || ids.some((k) => typeof k !== 'string')) continue;
      const changes = z.props.filter((p) => props.get(p.id) !== json(p));
      const removed = [...props.keys()].filter((k) => !live.has(k));
      const ref = { layout: 5, zone: id, removed, changes, geometry: [] };
      const natural = [
        ...[...props.keys()].filter((k) => live.has(k)),
        ...ids.filter((k) => !props.has(k)),
      ];
      if (json(ids) !== json(natural)) ref.order = ids;
      if (json(ref).length >= json(z.props).length) continue;
      z.props = ref;
      for (const [key, value] of shapes) {
        if (json(z[key]) === value) {
          ref.geometry.push(key);
          delete z[key];
        }
      }
      for (const e of z.enemies) {
        if (Object.hasOwn(e, 'generated')) throw Error('Reserved save field');
        for (const [k, value] of Object.entries(defaults))
          if (e[k] === value || (k === 'sequence' && Array.isArray(e[k]) && !e[k].length))
            delete e[k];
        const template = index.get(spawn(e));
        if (!template) continue;
        // Preserve the difference between an absent field and an explicit override.
        if (Object.keys(template).some((k) => !Object.hasOwn(e, k))) continue;
        for (const [k, value] of Object.entries(template))
          if (!['species', 'form', 'type', 'home'].includes(k) && e[k] === value) delete e[k];
        e.generated = true;
      }
    }
    return s;
  }
  function check(ok) {
    if (!ok) throw Error('Invalid saved layout');
  }
  // Operate on the validator's private clone. Templates must never alias game objects.
  function expand(s, C) {
    if (!s?.zones) return;
    check(Object.keys(s.zones).length <= 20);
    for (const [id, z] of Object.entries(s.zones)) {
      const ref = z.props;
      if (Array.isArray(ref)) {
        check(Array.isArray(z.enemies) && z.enemies.every((e) => !Object.hasOwn(e, 'generated')));
        continue;
      }

      check(ref?.layout === 5 && ref.zone === id && z.id === id);
      for (const list of [ref.removed, ref.changes, ref.geometry])
        check(Array.isArray(list) && list.length <= 640);
      check(Array.isArray(z.enemies) && z.enemies.length <= 2000);
      const def = layout(C, id);
      check(def);
      const { index, props, shapes } = def;
      const remaining = new Map(props),
        seen = new Set();
      for (const k of ref.removed) {
        check(typeof k === 'string' && !seen.has(k));
        seen.add(k);
        remaining.delete(k);
      }
      for (const p of ref.changes) {
        check(typeof p?.id === 'string' && !seen.has(p.id));
        seen.add(p.id);
        remaining.set(p.id, json(p));
      }
      check(remaining.size <= 640);
      const ids = ref.order === undefined ? [...remaining.keys()] : ref.order;
      check(
        Array.isArray(ids) && ids.length === remaining.size && new Set(ids).size === ids.length,
      );
      z.props = ids.map((k) => {
        check(remaining.has(k));
        return JSON.parse(remaining.get(k));
      });
      for (const k of ref.geometry) {
        check(shapes.has(k) && !Object.hasOwn(z, k));
        z[k] = JSON.parse(shapes.get(k));
      }
      for (const e of z.enemies) {
        if (Object.hasOwn(e, 'generated')) {
          const template = index.get(spawn(e));
          check(e.generated === true && template);
          for (const [k, v] of Object.entries(template))
            if (!Object.hasOwn(e, k)) e[k] = v && typeof v === 'object' ? copy(v) : v;
          delete e.generated;
        }
        for (const [k, v] of Object.entries(defaults))
          if (!Object.hasOwn(e, k)) e[k] = k === 'sequence' ? [] : v;
      }
    }
  }
  const api = { pack, expand, clean };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeSaveLayout = api;
})(typeof window !== 'undefined' ? window : globalThis);
