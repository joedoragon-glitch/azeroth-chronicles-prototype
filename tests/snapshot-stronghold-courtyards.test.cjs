'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const R = C.rules;
const { layout } = require('./helpers/stronghold-layout.cjs');
const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
assert.equal(R.creatureStrongholds.length,13);
// Preserve the procedural 90-unit rule outside the close pairs already
// authored into these regional layouts. Floors are rounded down to whole units.
const authoredSpacing = {
  'mire-nest-hold': { '1,2': 60 },
  'reedbeast-wallow-hold': { '2,4': 62 },
  'lantern-wraith-hold': { '3,4': 68 },
  'wolf-packhold': { '1,5': 44 },
  'orc-road-fort': { '1,5': 88 },
  'stalker-cinder-hold': { '0,1': 79, '3,4': 64 },
  'crown-field-barracks-hold': { '2,4': 76 },
};
let inspected=0;
for(const region of C.data.regions){
  const game = new C('normal','paladin',()=>0.9);
  game.enter(region.id);
  const z = game.zone();
  const enemies = z.enemies.map(e=>e.id);
  for(const hold of R.creatureStrongholds.filter(h=>h.region===region.id)){
    inspected++;
    const { center, walls, decor, open } = layout(game, z, hold);
    assert(center);
    if(region.id==='frontier'){
      const [base]=z.perimeters;
      assert.equal(base.id,'mini-occupation-wall-');
      assert.equal(walls.length,0,'no separate enclosure around '+hold.id);
      assert(center.x>base.x && center.x<base.X && center.y>base.y && center.y<base.Y);
      if(hold.night){
        assert.equal(decor.length,0);
        assert(z.nodes.some(p=>p.tributeId==='overlook-cache' && dist(p,center)<120));
        assert(game.route(game.hero,center).length && game.route(center,game.hero).length);
        continue;
      }
    } else if (open) assert.equal(walls.length, 0, hold.id + ' retains its open layout');
    else assert(walls.length >= 3, hold.id + ' keeps defensible remains');
    assert(decor.length >= (hold.id === 'lantern-wraith-hold' ? 4 : 5), hold.id + ' has site furnishings');
    if (hold.id === 'skeleton-watch') {
      assert(decor.some(p => p.gardenAsset === 'gate'), 'winter estate keeps its garden entrance');
      assert(!z.props.some(p => p.id.startsWith('stronghold-skeleton-watch-')), 'retired watch stays removed');
    }
    assert(['fort', 'ruin', 'habitat'].includes(hold.defenseStyle));
    // Regional walls use authored segments and belts instead of generated styles.
    for (const w of walls) {
      assert(w.strongholdDefenseStyle === hold.defenseStyle || w.greenwoodWall || w.belt, w.id);
      const distance = game.distanceToRoad(z, w);
      // The estate drive and Redoubt approach run through authored gates.
      const clearance = ['skeleton-watch', 'raider-drill-redoubt'].includes(hold.id)
        ? w.r + 30 : 85;
      assert(distance >= clearance, w.id + ' leaves room for travel');
    }
    // The estate uses continuous planted borders rather than isolated props.
    for (const [i, a] of decor.entries()) for (const b of decor.slice(i + 1)) {
      const pair = [a, b].map(p => p.id.split('-prop-').pop()).sort().join(',');
      const minimum = authoredSpacing[hold.id]?.[pair] ?? 90;
      assert(hold.id === 'skeleton-watch' ? dist(a, b) > 0 : dist(a, b) >= minimum,
        a.id + ' too close to ' + b.id);
    }
    assert(game.route(game.hero, center).length, hold.id + ' reachable from arrival');
    assert(game.route(center, game.hero).length, hold.id + ' exit remains available');
  }
  assert.deepEqual(z.enemies.map(e=>e.id),enemies,'no extra enemy population');
  const before=z.props.filter(p=>p.stronghold).map(p=>[p.id,p.x,p.y]);
  game.zone();
  assert.deepEqual(z.props.filter(p=>p.stronghold).map(p=>[p.id,p.x,p.y]),before,
    'unchanged repeat zone reads');
}
console.log('PASS '+inspected+' stronghold courtyard layouts, defensive identities, safe exits and native garrisons');
