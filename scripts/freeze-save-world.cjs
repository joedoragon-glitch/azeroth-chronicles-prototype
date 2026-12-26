// Historical fixture generator for main a8cb6320, dev.347. Run on that source
// only. Future layouts need a NEW revision, never regenerate a released one.
'use strict';
const C = require('../src/prototype/engine');
const game = new C('normal', 'mage', () => 0.2);
const zones = [
  ...C.data.regions,
  ...C.dungeonIds.map((id) => ({ id })),
  ...C.rules.sideDungeons,
  ...C.rules.supplyRooms,
];
const fields =
  'family species name icon form type level baseHp baseDamage maxHp damage gold xp home pack guard site stronghold strongholdResident variant shotRange shotSpeed projectileStyle ranged mini sideDungeon hybrid projectileSlow nightOnly mountedCrownRider crownTroop crownAncestry forcedRole roomGuard captain roomCaptain captainProfile captainMentor captainVisualIdol visualScale fieldCaptain'.split(
    ' ',
  );
const lines = [];
for (const { id } of zones) {
  game.s.zone = id;
  const z = game.zone();
  const layout = {
    props: z.props,
    enemies: z.enemies.map((e) =>
      Object.fromEntries(fields.filter((k) => Object.hasOwn(e, k)).map((k) => [k, e[k]])),
    ),
  };
  for (const k of [
    'roads',
    'greenwoodRoutes',
    'footpaths',
    'bridgeApproaches',
    'greenwoodRoadKinds',
    'perimeters',
    'crownIndustrialRoutes',
  ])
    if (z[k]) layout[k] = z[k];
  lines.push('    ' + JSON.stringify(id) + ': ' + JSON.stringify(JSON.stringify(layout)));
}
console.log(`/* Frozen dev.347 definitions. See scripts/freeze-save-world.cjs. Never overwrite. */
(function (root) {
  'use strict';
  const layouts = {
${lines.join(',\n')}
  };
  const read = id => Object.hasOwn(layouts, id) ? JSON.parse(layouts[id]) : null;
  if (typeof module !== 'undefined') module.exports = read;
  else root.PrototypeSaveWorld347 = read;
})(typeof window !== 'undefined' ? window : globalThis);`);
