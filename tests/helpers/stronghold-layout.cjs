'use strict';

// The regional art passes moved some garrisons into larger enclosures.
// Use their final footprint for access, including the now open Ash Beast roost.
function layout(game, zone, hold) {
  const bounds = zone.perimeters?.find(p => p.id === 'stronghold-' + hold.id + '-wall-');
  const center = bounds
    ? { x: (bounds.x + bounds.X) / 2, y: (bounds.y + bounds.Y) / 2 }
    : game.creatureStrongholdCenter(zone, hold);
  const walls = zone.props.filter(p => p.stronghold === hold.id && p.r > 0);
  const decor = zone.props.filter(p => !p.r && (hold.id === 'skeleton-watch'
    ? p.gardenAsset && p.id.startsWith('garden-')
    : p.stronghold === hold.id));
  const open = ['lantern-wraith-hold', 'ogre-hearth-fort', 'ashbeast-roost-hold'].includes(hold.id);
  return { bounds, center, walls, decor, open };
}
module.exports = { layout };
