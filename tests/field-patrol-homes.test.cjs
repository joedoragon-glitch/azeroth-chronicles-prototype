'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const g = new Campaign('normal', 'ranger', () => .73);
require('./helpers/field-opening.cjs').completeFieldOpening(g);
g.xp(g.xpRequired());
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const watchPack = z => z.enemies.filter(e => e.pack === 'march-pack-2');
const coverage = {
  // Residents, then [guardians, ordinary] within 500 of boss, dungeon and Treasury.
  vale: [32,[2,0],[0,4],[4,0]],
  march: [40,[2,2],[2,3],[2,3]],
  highlands: [48,[6,0],[2,2],[0,4]],
  frontier: [56,[8,0],[0,8],[2,1]],
  crown: [64,[6,2],[6,1],[6,2]],
};
const expected = {
  // Strongholds, named patrols, independent patrols, guardian pairs (compound and detached)
  vale: [2,3,5,2], march: [2,1,9,3], highlands: [2,1,7,4],
  frontier: [2,1,9,5], crown: [3,3,8,6],
};
let inherited = 0, transferred = 0;
for (const [region, counts] of Object.entries(expected)) {
  g.enter(region);
  const z = g.zone();
  const groups = Object.groupBy(z.enemies.filter(e => e.type === 'mob' && e.pack && !e.captain && !e.fieldCaptain &&
    !e.nightOnly && !e.summon && e.form === 'normal'), e => e.pack);
  const residents = Object.values(groups).flat();
  const [population,...around] = coverage[region];
  assert.equal(residents.length,population);
  const centers = [
    z.enemies.find(e => e.type === 'boss').home,
    z.npcs.find(n => n.id === 'entrance'),
    z.npcs.find(n => n.id === 'supply-entrance') || z.enemies.find(e => e.fieldCaptain).home,
  ];
  // Count Vera’s live escort at the forge, even though their homes lie farther away.
  assert.deepEqual(centers.map(p => {
    const near = residents.filter(e => distance(e,p) <= 500);
    const guards = near.filter(e => e.guard).length;
    return [guards,near.length-guards];
  }),around,region);
  const actual = [0,0,0,0];
  for (const [pack, members] of Object.entries(groups)) {
    const first = members[0];
    for (const e of members) assert(!g.blocked(e.home.x,e.home.y,region,g.actorRadius(e)), pack);
    if (first.guard) {
      actual[3]++;
      const compound = z.minis.find(m => m.id === first.mini);
      assert.equal(members.length,2);
      if (!compound) {
        const post = first.site ? z.npcs.find(n => n.id === first.site) :
          z.enemies.find(e => e.fieldCaptain)?.home;
        assert(post && members.every(e => e.guard && !e.mini && e.site === first.site &&
          distance(e.home,post) <= 500),pack);
        transferred += members.length;
        continue;
      }
      assert(members.every(e => e.guard && e.mini === compound.id && distance(e.home,compound) <= 425),pack);
      inherited += members.filter(e => e.site).length;
    } else if (first.stronghold) {
      actual[0]++;
      assert(members.every(e => e.stronghold === first.stronghold && e.strongholdResident));
    } else if (pack === 'crown-pack-4') {
      actual[2]++;
      assert(members.every(e => e.species === 'ashbeast' && e.home.y < 600));
    } else if (first.site) {
      actual[1]++;
      const site = z.npcs.find(n => n.id === first.site);
      assert(site && members.every(e => e.site === site.id && distance(e.home,site) < 270),pack);
    } else {
      actual[2]++;
      assert(members.every(e => !e.site && !e.mini && !e.stronghold));
    }
  }
  assert.deepEqual(actual,counts,region);
  for (const n of z.npcs.filter(n => n.id)) {
    const local = z.enemies.filter(e => e.site === n.id && !e.mini && !e.neutral &&
      e.hp > 0 && distance(e.home,n) <= 500);
    assert.equal(g.localGuardCount(n,z),local.length,n.id);
  }
  if (region === 'crown') assert.equal(g.localGuardCount(z.npcs.find(n => n.id === 'crown-barracks')),4);
  if (region === 'march') {
    const w = z.npcs.find(n => n.id === 'watch');
    assert.equal(g.localGuardCount(w),2);
    for (const e of watchPack(z)) {
      assert(distance(e.home,w) < 170 && distance(e,e.home) < 1);
      assert(g.route(g.hero,e.home).length && g.line(e.home,w));
    }
  }
  const hold = Campaign.rules.creatureStrongholds.find(h => h.region === region && h.night);
  if (hold) {
    g.s.clock = Campaign.rules.dayCycle.nightAt + 1;
    g.updateNight();
    const residents = z.enemies.filter(e => e.nightOnly);
    assert.equal(residents.length,4);
    const center = g.creatureStrongholdCenter(z,hold);
    assert(residents.every(e => e.stronghold === hold.id && distance(e.home,center) < 200));
    g.s.clock = 0;
    g.updateNight();
  }
}
assert.equal(inherited,22);
assert.equal(transferred,14);
console.log('PASS 78 daytime groups, 14 transferred guardians, two night strongholds');

g.enter('march');
const old = g.snapshot();
const zone = old.zones.march;
zone.watchhousePondVersion = 2;
delete zone.marchWetlands;
const [fallen, living] = watchPack(zone);
fallen.home = {x:2600,y:1805};
living.home = {x:2569,y:1836};
Object.assign(fallen,fallen.home,{hp:0,deathPaid:true});
Object.assign(living,living.home);
zone.packTimers[fallen.id] = 43;
let restored = Campaign.restore(old, () => .73);
const [a,b] = watchPack(restored.zone());
assert.equal(a.hp,0);
assert.equal(restored.zone().packTimers[a.id],43);
assert.deepEqual([a.id,b.id],[fallen.id,living.id]);
assert.deepEqual([a.home,b.home],[{x:1970,y:510},{x:2198,y:542}]);
assert.equal(distance(b,b.home),0);
restored = Campaign.restore(restored.snapshot(), () => .73);
const [returned, survivor] = watchPack(restored.zone());
assert.deepEqual([returned.home,survivor.home],[a.home,b.home]);
restored.updatePacks(16.99);
assert.equal(returned.hp,0);
restored.updatePacks(.01);
assert(returned.hp > 0 && distance(returned,returned.home) <= 150);
console.log('PASS old Watchhouse homes, preserved death, remaining clock and independent return');

// A live encounter keeps its position. Player construction takes precedence.
const current = restored.zone();
const [fighter, idle] = watchPack(current);
current.watchhousePondVersion = 2;
fighter.home = { x:2600, y:1805 };
Object.assign(fighter, fighter.home, { aggro:true });
idle.home = { x:2569, y:1836 };
Object.assign(idle, idle.home);
current.buildings.push({ id:'old-camp', kind:'barracks', x:1970, y:510, r:32 });
restored.zone();
assert.deepEqual([fighter.x,fighter.y],[2600,1805]);
assert(fighter.aggro);
for (const e of [fighter,idle]) assert(distance(e.home,current.buildings.at(-1)) > 54);
assert.equal(distance(idle,idle.home),0);
assert(distance(fighter.home,idle.home) > 45);
console.log('PASS occupied post fallback and active encounter continuity');

// Recreate pre-transfer posts with a dead patrol member, a fallen guardian,
// and a player structure on the new Archive watch. Changes are one-time.
const previous = g.snapshot();
const marsh = previous.zones.march;
delete marsh.exteriorPostsVersion;
delete marsh.marchWetlands;
const pair = marsh.enemies.filter(e => e.pack === 'field-mire-guard-pair-0');
const patrol = marsh.enemies.filter(e => e.pack === 'march-pack-9');
for (const [i,e] of pair.entries()) {
  e.mini = 'field-mire';
  e.site = 'wagon';
  e.home = {x:1930,y:1020+i*75};
  Object.assign(e,e.home);
}
for (const [i,e] of patrol.entries()) {
  e.home = {x:1505+i*40,y:745-i*28};
  Object.assign(e,e.home);
}
for (const e of [pair[0],patrol[0]]) Object.assign(e,{hp:0,deathPaid:true});
marsh.packTimers[patrol[0].id] = 35;
marsh.buildings.push({id:'test-camp',kind:'barracks',x:359,y:2491,r:32,progress:4,queue:0,full:false});
const migrated = Campaign.restore(previous,()=>.73);
const state = game => game.zone().enemies.filter(e => e.pack === pair[0].pack || e.pack === patrol[0].pack);
const moved = state(migrated);
assert.equal(moved.length,5);
for (const e of moved) {
  assert(!e.mini);
  assert(distance(e.home,marsh.buildings.at(-1)) >= 60);
  assert(!migrated.blocked(e.home.x,e.home.y,'march',migrated.actorRadius(e)));
  const door = migrated.zone().npcs.find(n => n.id === (e.guard ? 'entrance' : 'supply-entrance'));
  assert(distance(e.home,door) <= 500);
}
assert.equal(migrated.zone().packTimers[patrol[0].id],35);
const again = Campaign.restore(migrated.snapshot(),()=>.73);
const identity = e => [e.id,e.pack,e.home,e.hp,e.maxHp,e.gold,e.xp,e.site,e.mini];
assert.deepEqual(state(again).map(identity),moved.map(identity));
again.updatePacks(25);
assert.equal(state(again).find(e => e.id === pair[0].id).hp,0);
assert(state(again).find(e => e.id === patrol[0].id).hp > 0);
console.log('PASS field reassignment, occupied approach, independent clocks and no guardian revival');
