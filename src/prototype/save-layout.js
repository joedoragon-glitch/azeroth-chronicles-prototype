/* Local v4 representation only. Public exports remain fully materialized.
   A released layout is immutable. Never substitute the current world generator. */
(function (root) {
  'use strict';
  const read =
    typeof module !== 'undefined' ? require('./save-world-347.js') : root.PrototypeSaveWorld347;
  const cache = new Map();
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
  function layout(id) {
    if (!cache.has(id)) {
      const base = read(id);
      if (!base) return null;
      const index = new Map();
      base.enemies.forEach((e, i) => {
        const key = spawn(e);
        index.set(key, index.has(key) ? -1 : i);
      });
      cache.set(id, { base, index, props: base.props.map((p) => json(p)) });
    }
    return cache.get(id);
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
  function pack(s) {
    clean(s);
    for (const [id, z] of Object.entries(s.zones)) {
      const def = layout(id);
      if (!def || z.id !== id) continue;
      const { base, index, props } = def;
      const changes = [];
      z.props.forEach((p, i) => {
        if (json(p) !== props[i]) changes.push([i, p]);
      });
      const ref = { layout: 'world-347', zone: id, count: z.props.length, changes, geometry: [] };
      if (json(ref).length >= json(z.props).length) continue;
      z.props = ref;
      for (const key of Object.keys(base)) {
        if (key === 'props' || key === 'enemies') continue;
        if (json(z[key]) === json(base[key])) {
          ref.geometry.push(key);
          delete z[key];
        }
      }
      for (const e of z.enemies) {
        if (Object.hasOwn(e, 'spawn347')) throw Error('Reserved save field');
        for (const [k, value] of Object.entries(defaults))
          if (e[k] === value || (k === 'sequence' && Array.isArray(e[k]) && !e[k].length))
            delete e[k];
        const i = index.get(spawn(e));
        if (!(i >= 0)) continue;
        const template = base.enemies[i];
        // Preserve the difference between an absent field and an explicit override.
        if (Object.keys(template).some((k) => !Object.hasOwn(e, k))) continue;
        for (const [k, value] of Object.entries(template))
          if (e[k] === value || (k === 'home' && json(e[k]) === json(value))) delete e[k];
        e.spawn347 = i;
      }
    }
    return s;
  }
  function check(ok) {
    if (!ok) throw Error('Invalid saved layout');
  }
  // Operate on the validator's private clone. Templates must never alias game objects.
  function expand(s) {
    if (!s?.zones) return;
    check(Object.keys(s.zones).length <= 20);
    for (const [id, z] of Object.entries(s.zones)) {
      const ref = z.props;
      if (Array.isArray(ref)) continue;
      check(ref?.layout === 'world-347' && ref.zone === id && z.id === id);
      const def = layout(id);
      check(
        def &&
          Number.isInteger(ref.count) &&
          ref.count >= 0 &&
          ref.count <= 640 &&
          Array.isArray(ref.changes) &&
          ref.changes.length <= ref.count &&
          Array.isArray(ref.geometry) &&
          Array.isArray(z.enemies) &&
          z.enemies.length <= 2000,
      );
      const { base } = def;
      const props = base.props.slice(0, ref.count);
      let previous = -1;
      for (const [i, p] of ref.changes) {
        check(
          Number.isInteger(i) &&
            i > previous &&
            i < ref.count &&
            i <= props.length &&
            p &&
            typeof p === 'object' &&
            !Array.isArray(p),
        );
        props[i] = p;
        previous = i;
      }
      check(props.length === ref.count);
      z.props = copy(props);
      for (const k of ref.geometry) {
        check(
          typeof k === 'string' &&
            k !== 'props' &&
            k !== 'enemies' &&
            Object.hasOwn(base, k) &&
            !Object.hasOwn(z, k),
        );
        z[k] = copy(base[k]);
      }
      for (const e of z.enemies) {
        if (Object.hasOwn(e, 'spawn347')) {
          const i = e.spawn347;
          check(Number.isInteger(i) && i >= 0 && i < base.enemies.length);
          for (const [k, v] of Object.entries(base.enemies[i]))
            if (!Object.hasOwn(e, k)) e[k] = v && typeof v === 'object' ? copy(v) : v;
          delete e.spawn347;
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
