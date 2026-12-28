'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const random = () => 0.73;
const xy = p => [p.x, p.y];
const npc = (z, id) => z.npcs.find(n => n.id === id);
const post = 'frontier-layout-emberwatch-livelihood-5';
const retired = 'frontier-layout-route-convoy-service-50';
const g = new C('normal', 'ranger', random);
completeFieldOpening(g);
g.xp(g.xpRequired());
g.s.party = [];
g.enter('frontier');
const z = g.zone();
function inspect(game) {
  const zone = game.zone();
  assert.equal(zone.regionalWorks, 13);
  assert(zone.footpaths.some(r => r.at(-1).x === 568 && r.at(-1).y === 2802));
  assert.deepEqual(xy(npc(zone, 'minor')), [528, 2762]);
  assert.deepEqual(xy(game.minorRefugePoint()), [425, 2760]);
  assert.deepEqual(xy(zone.props.find(p => p.id === post)), [1060, 1090]);
  assert(!zone.props.some(p => p.id === retired));
  assert.deepEqual(xy(npc(zone, 'outbound')), [2010, 2240]);
  assert.deepEqual(C.data.ports[game.regionIndex()], [2010, 2240]);
  assert.equal(zone.roads.filter(r => r.at(-1).x === 2010 && r.at(-1).y === 2240).length, 1);
  for (const p of [npc(zone, 'minor'), game.minorRefugePoint(), npc(zone, 'outbound')]) {
    assert(!game.blocked(p.x, p.y, zone.id, 16));
    assert(game.route({x:450,y:500}, p).length);
  }
}
inspect(g);
Object.assign(g.hero, g.minorRefugePoint(), { hp: 20 });
g.s.mercyTime = 0;
g.tick(0.016);
assert(g.s.discovered['frontier:minor']);
assert(g.rest('minor'));
assert.equal(g.hero.hp, g.hero.maxHp);
g.die();
assert.deepEqual(xy(g.hero), [425, 2760]);

for (const hub of [true, false]) {
  g.enter('crown');
  g.s.tickets.frontier = true;
  assert(hub ? g.travelHub('frontier') : g.travel(-1));
  assert.deepEqual(xy(g.hero), [2105, 2265]);
  g.s.mercyTime = 0;
  g.tick(0.016);
  assert(g.s.discovered['frontier:port']);
  assert(!g.zone().enemies.some(e => e.aggro));
}

// Recreate an ordered pre-relocation v5 delta with a saved Hamlet refuge.
const old = new C('normal', 'ranger', random);
old.sceneryReferenceRevision = 4;
old.enter('frontier');
old.setRefuge('frontier', 'minor');
const before = old.zone();
assert.deepEqual(xy(old.s.refugeSite), [1300, 1000]);
assert(before.props.some(p => p.id === retired));
before.props.reverse();
const saved = C.storageSnapshot(old.snapshot());
assert(saved.zones.frontier.props.order);
const restored = C.restore(saved, random);
inspect(restored);
assert.deepEqual(xy(restored.s.refugeSite), [425, 2760]);
assert.deepEqual(xy(restored.hero), xy(old.hero));
const moved = new Set(['frontier-pack-6','frontier-pack-9','frontier-pack-2','frontier-pack-4','frontier-pack-7','field-warlord-guard-pair-3','field-warlord-guard-pair-0']);
const unaffected = zone => zone.enemies.filter(e => !moved.has(e.pack)).map(e => e.home);
assert.deepEqual(unaffected(restored.zone()), unaffected(before));
assert.deepEqual(restored.zone().enemies.filter(e => moved.has(e.pack)).map(e => e.home),
  z.enemies.filter(e => moved.has(e.pack)).map(e => e.home));
const currentIds = new Set(z.props.map(p=>p.id));
const oldIds = new Set(before.props.map(p=>p.id));
assert.deepEqual(restored.zone().props.map(p=>p.id), [
  ...before.props.filter(p=>currentIds.has(p.id)), ...z.props.filter(p=>!oldIds.has(p.id))
].map(p=>p.id));
const migrated = restored.snapshot();
assert.deepEqual(C.restore(C.storageSnapshot(structuredClone(migrated)), random).snapshot(), migrated);
console.log('PASS Frontier roads, refuge, both Crown returns and ordered v5 migration');

// Compare the previous draft layout with the new Southwest pass.
const prior = new C('normal','ranger',random);
prior.sceneryReferenceRevision=7;
prior.enter('frontier');
const seven=prior.zone();
assert.equal(seven.regionalWorks,7);
const upgrade=C.restore(C.storageSnapshot(prior.snapshot()),random);
const current=upgrade.zone();
inspect(upgrade);
const wall=zone=>zone.props.filter(p=>p.belt==='stronghold-stalker-cinder-hold-wall-');
assert(wall(seven).length && !wall(current).length);
assert(upgrade.clearSegment({x:1580,y:2160},{x:1720,y:2160},14));
for(const id of ['overlook','minor']){
  const site=npc(current,id);
  assert.deepEqual(xy(site),id==='minor'?xy(npc(seven,id)):[2470,290]);
  assert(upgrade.route(upgrade.hero,site).length);
}
const flowers=zone=>zone.props.filter(p=>p.structure==='battlefield-poppies').map(p=>[p.id,p.x,p.y]);
assert.deepEqual(flowers(current),flowers(seven));
assert(!current.props.some(p=>p.structure?.startsWith('regrowth-') &&
  Math.hypot(p.x-425,p.y-3210)<105));
assert.deepEqual(unaffected(current),unaffected(seven));
assert.deepEqual(C.restore(C.storageSnapshot(upgrade.snapshot()),random).zone().props,current.props);
console.log('PASS prior Southwest draft, Cinder Hold crossing, shrine clearance and poppy retention');

// Resume a previous draft save inside the shrine and use its real exit.
const visitor=new C('normal','ranger',random);
visitor.sceneryReferenceRevision=8;
visitor.enter('frontier');
const door=npc(visitor.zone(),'shrine');
assert.deepEqual(xy(door),[1050,1850]);
Object.assign(visitor.hero,{x:door.x,y:door.y});
assert(visitor.interact(door));
assert.equal(visitor.s.zone,'side-frontier-shrine');
const resume=C.restore(C.storageSnapshot(visitor.snapshot()),random);
assert.equal(resume.zone().enemies.length,12);
const exit=resume.zone().npcs.find(n=>n.kind==='exit');
Object.assign(resume.hero,{x:exit.x,y:exit.y});
assert(resume.interact(exit));
assert.equal(resume.s.zone,'frontier');
assert.deepEqual(xy(npc(resume.zone(),'shrine')),[425,3210]);
assert.deepEqual(xy(resume.hero),[470,3245]);
assert(resume.route(resume.hero,resume.minorRefugePoint()).length);
assert(!resume.zone().props.some(p=>p.structure==='bone-pile'));
console.log('PASS revision 8 shrine save, exit and return to Burned Hamlet');

// Existing saves retain the bridge approaches, deep channel and defensive positions.
const farm=new C('normal','ranger',random);
farm.sceneryReferenceRevision=9;
farm.enter('frontier');
const original=farm.zone();
const revised=C.restore(C.storageSnapshot(farm.snapshot()),random);
const village=revised.zone();
assert.equal(village.regionalWorks, 13);
assert.deepEqual(village.bridgeApproaches,original.bridgeApproaches);
assert.deepEqual(unaffected(village),unaffected(original));
assert.deepEqual(village.props.filter(p=>p.r),z.props.filter(p=>p.r));
assert.deepEqual(flowers(village),flowers(original));
assert.deepEqual(xy(village.props.find(p=>p.id==='frontier-layout-roadworks-yard-17')),[560,180]);
for(const y of [750,2160]){
  assert(revised.clearSegment({x:1340,y},{x:1570,y},14));
}
assert.deepEqual(C.restore(C.storageSnapshot(revised.snapshot()),random).zone().props,village.props);
console.log('PASS Emberwatch revision 9 migration, both bridge decks and scenery round trip');

const hamlet=new C('normal','ranger',random);
hamlet.sceneryReferenceRevision=10;
hamlet.enter('frontier');
const priorHamlet=hamlet.zone();
const active=C.restore(C.storageSnapshot(hamlet.snapshot()),random);
const revisedHamlet=active.zone();
assert.equal(revisedHamlet.regionalWorks, 13);
assert.deepEqual(revisedHamlet.props.filter(p=>p.r),z.props.filter(p=>p.r));
assert.deepEqual(xy(revisedHamlet.props.find(p=>p.id==='regional-handoff-1')),[260,2625]);
const shrine=npc(revisedHamlet,'shrine');
assert(active.route(active.minorRefugePoint(),shrine).length);
assert.equal(require('../src/prototype/sprites').definitionFor({...shrine,renderKind:'npc'},3),null);
assert.deepEqual(C.restore(C.storageSnapshot(active.snapshot()),random).zone().props,revisedHamlet.props);
console.log('PASS previous Emberwatch draft, hamlet yard relocation and procedural shrine access');

const V=require('../src/prototype/visuals');
const last=new C('normal','ranger',random);
last.sceneryReferenceRevision=11;
last.enter('frontier');
const network=C.restore(C.storageSnapshot(last.snapshot()),random);
const roads=network.zone().roads;
assert.deepEqual(roads,z.roads);
assert.deepEqual(C.restore(C.storageSnapshot(network.snapshot()),random).zone().roads,roads);
network.zone().enemies=[];
network.s.party=[];
for(const r of roads){
  assert.equal(V.frontierCarriageRoad(r),V.frontierCarriageRoad([...r].reverse()));
  for(let j=1;j<r.length;j++)assert(network.clearSegment(r[j-1],r[j],15),JSON.stringify(r));
}
const mainAt=(x,y)=>roads.some(r=>V.frontierCarriageRoad(r) &&
  network.distanceToRoad({roads:[r]},{x,y})<0.1);
for(const [x,y] of [[1455,750],[1455,2160],[1595,2000],[2700,2275],[2240,1590],
  [2850,1590],[2975,2450],[2975,2680]])assert(mainAt(x,y),[x,y].join(','));
assert(!mainAt(1875,1200));
assert(mainAt(1750,2160));
last.zone().buildings.push({id:'saved-road-camp',x:2375,y:2800,r:45,kind:'barracks',progress:4,queue:0,full:false});
const fallback=C.restore(last.snapshot(),random);
assert.deepEqual(fallback.zone().roads.slice(0,-1),last.zone().roads);
assert.deepEqual(C.restore(C.storageSnapshot(fallback.snapshot()),random).zone().roads,fallback.zone().roads);
console.log('PASS both bridge widths, gates, Bastion, saved road network and occupied plot');
