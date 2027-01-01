/* v5. Derive references lazily from the game generator, isolated from live RNG and progression. */
(function (root) {
  'use strict';
  // A content update can move an entire patrol. Never use coordinates,
  // spawn order, actor IDs or pack assignments to look up shared defaults.
  // v5 bit positions are append-only. Each set bit replaces one repeated field name.
  const fields = ['name', 'icon', 'level', 'baseHp', 'baseDamage', 'maxHp', 'damage', 'gold', 'xp'];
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
  const archetype = (e) =>
    json([
      e.species,
      e.type,
      e.form,
      e.family,
      e.variant,
      !!e.guard,
      !!e.mini,
      !!e.strongholdResident,
      e.captainProfile,
      e.forcedRole,
      !!e.mountedCrownRider,
    ]);

  // Pre-enclosure v5 files reference these exact fixture IDs and order.
  // Reconstruct them only for decoding legacy deltas, before world migration.
  // Ordered references captured before the Foundry's 1600-unit rebuild.
  function legacyFoundryProps(){
    const props = [
      {"id":"side-decor-0","x":180,"y":215,"r":0,"decorative":true,"structure":"forge"},
      {"id":"side-decor-1","x":315,"y":210,"r":0,"decorative":true,"structure":"supply-stack"},
      {"id":"side-decor-2","x":455,"y":220,"r":0,"decorative":true,"structure":"weapon-rack"},
      {"id":"side-decor-3","x":690,"y":210,"r":0,"decorative":true,"structure":"war-table"},
      {"id":"side-decor-4","x":835,"y":235,"r":0,"decorative":true,"structure":"bunk"},
      {"id":"side-decor-5","x":210,"y":550,"r":0,"decorative":true,"structure":"ember-pit"},
      {"id":"side-decor-6","x":390,"y":555,"r":0,"decorative":true,"structure":"field-kitchen"},
      {"id":"side-decor-7","x":640,"y":535,"r":0,"decorative":true,"structure":"crown-foundry-cooling-rack"},
      {"id":"side-decor-8","x":825,"y":565,"r":0,"decorative":true,"structure":"crown-foundry-stock-bay"},
      {"id":"side-decor-9","x":335,"y":835,"r":0,"decorative":true,"structure":"training-dummy"},
      {"id":"side-decor-10","x":720,"y":825,"r":0,"decorative":true,"structure":"crown-banner"},
      {"id":"side-decor-11","x":170,"y":745,"r":0,"decorative":true,"structure":"bunk"},
      {"id":"side-decor-12","x":835,"y":765,"r":0,"decorative":true,"structure":"bunk"},
      {"id":"side-wall-0","x":415,"y":180,"r":30,"structure":"pillar","sideDungeon":"side-crown-foundry","householdPartition":"foundry","sceneRole":"occupied-wall-alcove"},
      {"id":"side-wall-1","x":450,"y":260,"r":30,"structure":"pillar","sideDungeon":"side-crown-foundry","householdPartition":"foundry","sceneRole":"occupied-wall-alcove"},
      {"id":"side-wall-2","x":450,"y":340,"r":30,"structure":"pillar","sideDungeon":"side-crown-foundry","householdPartition":"foundry","sceneRole":"occupied-wall-alcove"},
      {"id":"side-wall-3","x":450,"y":760,"r":30,"structure":"pillar","sideDungeon":"side-crown-foundry","householdPartition":"foundry","sceneRole":"occupied-wall-alcove"},
      {"id":"side-wall-4","x":450,"y":840,"r":30,"structure":"pillar","sideDungeon":"side-crown-foundry","householdPartition":"foundry","sceneRole":"occupied-wall-alcove"},
      {"id":"side-wall-5","x":740,"y":455,"r":30,"structure":"pillar","sideDungeon":"side-crown-foundry","householdPartition":"foundry","sceneRole":"occupied-wall-alcove"},
      {"id":"side-wall-6","x":820,"y":455,"r":30,"structure":"pillar","sideDungeon":"side-crown-foundry","householdPartition":"foundry","sceneRole":"occupied-wall-alcove"},
      {"id":"crown-foundry-work-receiving","x":285,"y":200,"r":0,"decorative":true,"structure":"crown-foundry-receiving","crownFoundryEquipment":true,"crownFoundryRole":"stock-in"},
      {"id":"crown-foundry-work-furnace","x":175,"y":375,"r":0,"decorative":true,"structure":"crown-foundry-furnace","crownFoundryEquipment":true,"crownFoundryRole":"heat-tending"},
      {"id":"crown-foundry-work-forming","x":595,"y":260,"r":0,"decorative":true,"structure":"crown-foundry-forming","crownFoundryEquipment":true,"crownFoundryRole":"hot-forming"},
      {"id":"crown-foundry-work-finishing","x":915,"y":515,"r":0,"decorative":true,"structure":"crown-foundry-finishing","crownFoundryEquipment":true,"crownFoundryRole":"cool-and-inspect"},
      {"id":"crown-foundry-work-dispatch","x":895,"y":875,"r":0,"decorative":true,"structure":"crown-foundry-dispatch","crownFoundryEquipment":true,"crownFoundryRole":"stock-out"},
      {"id":"owner-occupied-light-side-crown-foundry-2:0","x":665,"y":265,"r":0,"decorative":true,"structure":"torch","ownerPracticalLight":true},
      {"id":"owner-occupied-light-side-crown-foundry-2:2","x":760,"y":705,"r":0,"decorative":true,"structure":"torch","ownerPracticalLight":true},
    ];
    return new Map(props.map(p=>[p.id,json(p)]));
  }
  // The old ordered v5 reference included six lights keyed by spatial cell.
  function legacyMineProps(){
    const props=[
      [310, 315, "ore-sorting-bay", "receiving-haulage"],
      [370, 350, "silver-sort-samples", "receiving-haulage"],
      [450, 345, "copper-sort-samples", "receiving-haulage"],
      [535, 330, "caravan-loading-bay", "receiving-haulage"],
      [480, 470, "mine-supports", "standard-workings"],
      [500, 555, "silver-ore-face", "standard-workings"],
      [680, 555, "copper-ore-face", "standard-workings"],
      [700, 670, "mine-supports", "standard-workings"],
      [650, 800, "rail", "standard-workings"],
      [820, 920, "rail", "standard-workings"],
      [920, 280, "mine-old-markings", "old-workings"],
      [1240, 530, "mine-old-markings", "old-workings"],
      [1240, 270, "crystal", "old-workings"],
      [300, 700, "mine-collapse", "collapsed-shafts"],
      [200, 900, "mine-collapse", "collapsed-shafts"],
      [380, 1200, "forge", "repair-forge"],
      [590, 1210, "tool-rack", "repair-forge"],
      [250, 1000, "sleep-roll", "repair-forge"],
      [1060, 1030, "mine-old-markings", "colossus-chamber"],
      [1320, 1160, "crystal", "colossus-chamber"],
      [1150, 1320, "stone-marker", "colossus-chamber"],
      [190, 330, "torch", "receiving-haulage"],
      [590, 460, "rail", "receiving-haulage"],
      [570, 730, "rail", "standard-workings"],
      [530, 850, "torch", "standard-workings"],
      [830, 750, "ore-cart", "standard-workings"],
      [1260, 400, "crystal", "old-workings"],
      [940, 750, "stone-marker", "old-workings"],
      [750, 1100, "supply-stack", "repair-forge"],
      [190, 1190, "ridge-supper", "repair-forge"],
      [900, 1150, "rail", "haulage-loop"],
      [1280, 1340, "torch", "colossus-chamber"],
      [970, 1030, "stone-seat", "colossus-chamber", "geometric-gallery"],
      [1300, 1270, "game-table", "colossus-chamber", "kinetic-collection"],
      [1030, 1280, "crystal", "colossus-chamber", "art-object"],
      [567.2354286469243, 1028.9777747886721, "direwolf-kennel", "repair-forge", "mixed-rider-quarters"],
      [485, 1050, "rider-bunk", "repair-forge", "mixed-rider-quarters"],
      [320, 1100, "rider-tack-rack", "repair-forge", "mixed-rider-quarters"],
    ].map(([x,y,structure,dungeonDistrict,sceneRole],i)=>({
      id:'decor-'+i,x,y,r:0,decorative:true,structure,icon:'🕯️',dungeonDistrict,sceneRole
    }));
    for(const [key,x,y] of [["1:0", 380, 225], ["1:1", 510, 445], ["2:1", 830, 625], ["3:1", 1080, 405], ["0:2", 220, 725], ["2:3", 920, 995]])
      props.push({id:'owner-occupied-light-mine-'+key,x,y,r:0,decorative:true,structure:'torch',ownerPracticalLight:true});
    return new Map(props.map(p=>[p.id,json(p)]));
  }
  function legacyCitadelProps(){
    const props=[
      [400,345,'citadel-muster'], [760,395,'citadel-command'],
      [1010,610,'citadel-ritual-array'], [650,1050,'citadel-barracks-bay'],
      [1000,1070,'citadel-forge-bay'], [1180,1190,'citadel-boss-approach'],
      [1320,520,'tax-post'], [1080,1280,'citadel-vanity-quarters'],
    ].map(([x,y,structure],i)=>({id:'decor-'+i,x,y,r:0,decorative:true,structure,icon:'🕯️'}));
    for(const [key,x,y] of [['0:1',260,415],['1:1',600,395],['1:2',570,705],
      ['2:2',630,845],['3:0',1150,205],['3:1',1230,505],['0:2',250,765],['1:3',550,1025]])
      props.push({id:'owner-occupied-light-citadel-'+key,x,y,r:0,decorative:true,structure:'torch',ownerPracticalLight:true});
    return new Map(props.map(p=>[p.id,json(p)]));
  }
  function layout(C, id, revision) {
    // A v5 ordered delta must expand against the exact pre-trim prop IDs
    // before World can retire them. Never relax order or identity validation.
    // Revision 3 opened the Crown sites. Revision 4 retired outdoor bunks
    // in Crown and Frontier. Only cache the layouts each region actually had.
    // Frontier revision 5 retired the convoy post and extended the roost road.
    // Reconstruct older ordered deltas before applying those edits.
    // Revision 7 expands the redoubt and clears the checkpoint approaches.
    // Revision 8 clears the shrine, Cinder Hold and the southwest crossroads.
    // Revision 9 extends the hamlet road and consolidates the Bastion yard.
    // Revision 10 moves loose farm equipment away from the roads and banks.
    // Revision 11 clears the hamlet fields and rehomes the washing lines.
    // Revision 12 connects the Frontier freight and service roads.
    const reference = id === 'frontier' && revision >= 13 ? 13 :
      id === 'frontier' && revision >= 12 ? 12 :
      id === 'frontier' && revision >= 11 ? 11 :
      id === 'frontier' && revision >= 10 ? 10 :
      id === 'frontier' && revision >= 9 ? 9 :
      id === 'frontier' && revision >= 8 ? 8 :
      id === 'frontier' && revision >= 7 ? 7 :
      id === 'frontier' && revision >= 6 ? 6 :
      id === 'frontier' && revision >= 5 ? 5 :
      (id === 'crown' || id === 'frontier') && !(revision >= 4)
      ? (id === 'crown' && revision === 3 ? 3 : 2)
      : 4;
    const keyForMap = reference === 4 ? id : id + ':works-' + reference;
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
    if (!cache.maps.has(keyForMap)) {
      // Start each map from the same clean campaign regardless of visit order.
      const g = cache.generator;
      g.s = copy(cache.seed);
      g.s.zone = id;
      g.sceneryReferenceRevision = reference;
      const z = g.zone(),
        index = new Map();
      for (const e of z.enemies) {
        const key = archetype(e);
        if (!index.has(key)) {
          index.set(key, Object.fromEntries(fields.map((k) => [k, e[k]])));
        } else {
          // Only values common to every member can be inferred from the group.
          const shared = index.get(key);
          for (const k of fields) if (shared[k] !== e[k]) delete shared[k];
        }
      }
      // Before the Foundry ranks, v5 shared one unassigned marksman
      // template. Expand its old name and ranged stats before world.js
      // converts native slots. Keep live troop identities on their own keys.
      if (id === 'side-crown-foundry') {
        const marksman = z.enemies.find(e => e.sideDungeon && e.forcedRole === 'ranged');
        const legacy = { ...marksman, forcedRole: undefined };
        index.set(archetype(legacy), {
          ...index.get(archetype(marksman)), name: 'Crown soldier resident',
        });
      }
      // Earlier v5 exports omitted level for ordinary Vale skeletons (all
      // level 2). The new wagon packs are level 1. Keep the wire default
      // stable so their distinct level is written explicitly by pack().
      if (id === 'vale') {
        for (const e of z.enemies) {
          if (e.species === 'skeleton' && e.type === 'mob' && e.form === 'normal' &&
              !e.guard && !e.mini && !e.strongholdResident && !e.forcedRole)
            index.get(archetype(e)).level = 2;
        }
      }
      const props = new Map(z.props.map((p) => [p.id, json(p)]));
      check(props.size === z.props.length);
      const shapes = new Map(geometry.filter((k) => z[k]).map((k) => [k, json(z[k])]));
      g.s.zones = {};
      cache.maps.set(keyForMap, { props, index, shapes });
    }
    return cache.maps.get(keyForMap);
  }
  // The save schema has already selected and detached every field.
  function pack(s, C) {
    for (const [id, z] of Object.entries(s.zones)) {
      const def = layout(C, id, z.regionalWorks);
      if (!def || z.id !== id) continue;

      if ((id === 'side-crown-foundry' && z.sideDungeonVersion!==2) || (['mine','citadel'].includes(id) && !z.dungeonSpaceVersion) || (id === 'abyss' && z.dungeonSpaceVersion !== C.rules.dungeonSpace.abyss.version)) continue;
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
        const template = index.get(archetype(e));
        if (!template) continue;
        const healthy = e.hp === e.maxHp && e.hp > 0 && e.hpTarget == null && !e.deathPaid;
        let mask = 0;
        for (const [bit, key] of fields.entries()) {
          if (template[key] === undefined || e[key] !== template[key]) continue;
          // Keep absolute health and its old ceiling together on injured or dead actors.
          if (!healthy && (key === 'maxHp' || key === 'baseHp')) continue;
          if (key === 'maxHp') e.hp = 'full';
          delete e[key];
          mask |= 1 << bit;
        }
        if (mask) e.generated = mask;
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
    check(
      Object.keys(s.zones).length <=
        C.data.regions.length +
          C.dungeonIds.length +
          C.rules.sideDungeons.length +
          C.rules.supplyRooms.length +
          1,
    );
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
      const def = layout(C, id, z.regionalWorks);
      check(def);
      const { index, props, shapes } = def;
      const remaining = id==='side-crown-foundry' && z.sideDungeonVersion!==2
        ? legacyFoundryProps() : id==='mine'&&!z.dungeonSpaceVersion?legacyMineProps() : id==='citadel'&&!z.dungeonSpaceVersion?legacyCitadelProps():new Map(props),
        seen = new Set();
      // Preserve the reference order used before the wetland expansion.
      // All these authored props are replaced by the current scene after
      // decoding. Changes (including owned objects) are still applied below.
      if(id==='march' && !z.marchWetlands){
        remaining.clear();
        for(const key of C.rules.marches.legacyIds)
          remaining.set(key,props.get(key) || json({id:key,x:0,y:0,r:0}));
      }
      // v5 ordered deltas reference the two lights on the old 1650 floor.
      // Restore those IDs before validating order. The world migration then
      // moves the existing decor and regenerates practical lights on the rims.
      if (id === 'abyss' && z.dungeonSpaceVersion === 2) {
        // Rebuild the unscaled reference before applying ordered v5 deltas.
        // Lighting IDs depend on spatial cells, so retain the former layout.
        for (const [key,value] of remaining) {
          if (key.startsWith('owner-occupied-light-abyss-')) remaining.delete(key);
          else if (key.startsWith('decor-')) {
            const p = JSON.parse(value);
            const [u,v] = C.rules.dungeonArchitecture.abyss.fixtures[Number(key.slice(6))];
            // The old floor nudged the aerie supply stack clear of the rim.
            [p.x,p.y] = key === 'decor-35' ? [3700,2330.9807621135333] : [v+u,v-u];
            remaining.set(key,json(p));
          }
        }
        const lights = [
          ['1:3',362,1369],['3:1',1269,452],['4:1',1454,421],['1:5',359,2076],['1:6',356,2259],
          ['2:8',701,2784],['7:2',2446,849],['3:8',1161,2954],['4:9',1511,3244],['7:4',2486,1629],
          ['8:6',2845,2190],['9:5',3362,1913],['10:6',3476,2239],['10:7',3536,2459],['9:6',3147,2408],
        ];
        for (const [suffix,x,y] of lights) {
          const id = 'owner-occupied-light-abyss-'+suffix;
          remaining.set(id,json({id,x,y,r:0,decorative:true,structure:'hurricane-lantern',ownerPracticalLight:true}));
        }
      } else if(id==='abyss' && z.dungeonSpaceVersion!==C.rules.dungeonSpace.abyss.version){
        for(const key of remaining.keys())if(key.startsWith('owner-occupied-light-abyss-'))remaining.delete(key);
        for(const [key,x,y] of [['1:2',590,715],['1:3',392,1221]]){
          const id='owner-occupied-light-abyss-'+key;
          remaining.set(id,json({id,x,y,r:0,decorative:true,structure:'torch',ownerPracticalLight:true}));
        }
      }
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
          const template = index.get(archetype(e));
          const mask = e.generated;
          check(template && Number.isInteger(mask) && mask > 0 && mask < 2 ** fields.length);
          for (const [bit, key] of fields.entries()) {
            if (!(mask & (1 << bit))) continue;
            check(template[key] !== undefined && !Object.hasOwn(e, key));
            if (key === 'maxHp') {
              check(e.hp === 'full' && e.hpTarget == null && !e.deathPaid);
              e.hp = template.maxHp;
            }
            e[key] = template[key];
          }
          delete e.generated;
        }
        for (const [k, v] of Object.entries(defaults))
          if (!Object.hasOwn(e, k)) e[k] = k === 'sequence' ? [] : v;
      }
    }
  }
  const api = { pack, expand };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeSaveLayout = api;
})(typeof window !== 'undefined' ? window : globalThis);
