'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const g = new Campaign('normal', 'ranger', () => .73);
require('./helpers/field-opening.cjs').completeFieldOpening(g);
g.xp(g.xpRequired());
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
const watchPack = z => z.enemies.filter(e => e.pack === 'march-pack-2');
const expected = {
  // Strongholds, named patrols, independent patrols, compound pairs
  vale: [2,3,5,2], march: [2,1,9,3], highlands: [2,1,7,4],
  frontier: [2,1,9,5], crown: [3,2,8,6],
};
let inherited = 0;
for (const [region, counts] of Object.entries(expected)) {
  g.enter(region);
  const z = g.zone();
  const groups = Object.groupBy(z.enemies.filter(e => e.pack && !e.captain && !e.fieldCaptain &&
    !e.nightOnly && !e.summon && e.form === 'normal'), e => e.pack);
  const actual = [0,0,0,0];
  for (const [pack, members] of Object.entries(groups)) {
    const first = members[0];
    for (const e of members) assert(!g.blocked(e.home.x,e.home.y,region,g.actorRadius(e)), pack);
    if (first.guard) {
      actual[3]++;
      const compound = z.minis.find(m => m.id === first.mini);
      assert(compound && members.length === 2);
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
    const local = z.enemies.filter(e => e.site === n.id && !e.guard && !e.neutral &&
      e.hp > 0 && distance(e.home,n) < 300);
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
assert.equal(inherited,36);
console.log('PASS 77 daytime groups, 36 inherited site tags, two night strongholds');

g.enter('march');
const old = g.snapshot();
const zone = old.zones.march;
zone.watchhousePondVersion = 2;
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
assert.deepEqual([a.home,b.home],[{x:1350,y:1000},{x:1550,y:1000}]);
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
current.buildings.push({ id:'old-camp', kind:'barracks', x:1350, y:1000, r:32 });
restored.zone();
assert.deepEqual([fighter.x,fighter.y],[2600,1805]);
assert(fighter.aggro);
for (const e of [fighter,idle]) assert(distance(e.home,current.buildings.at(-1)) > 54);
assert.equal(distance(idle,idle.home),0);
assert(distance(fighter.home,idle.home) > 45);
console.log('PASS occupied post fallback and active encounter continuity');
