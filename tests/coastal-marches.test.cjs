'use strict';
const assert = require('node:assert/strict'),
  C = require('../src/prototype/engine'),
  R = C.rules,
  oldRoot = process.env.MARCHES_PREVIOUS_ROOT,
  Old = oldRoot ? require(oldRoot + '/src/prototype/engine') : null;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  fresh = (seed = 0.73) => {
    const g = new C('normal', 'mage', () => seed);
    g.enter('march');
    return g;
  };
for (const seed of [0.13, 0.43, 0.73, 0.93]) {
  const g = fresh(seed),
    z = g.zone(),
    arrival = { ...g.hero };
  for (const id of [
    'rest',
    'supplier',
    'minor',
    'entrance',
    'watch',
    'supply-entrance',
    'outbound',
  ]) {
    const n = z.npcs.find((n) => n.id === id);
    assert(n, id);
    const path = g.route(arrival, n);
    if (id === 'outbound') {
      assert(R.harborWaterBlocked(R.harbors.march.water, n.x, n.y, 0), 'ferry floats in water');
      const target = g.navigationTarget(n);
      assert(target?.path.length && dist(target.point, n) + 20 < 135, 'board from reachable dock');
    } else assert(!g.blocked(n.x, n.y, 'march', 12), id + ' dry entrance');
    assert(path.length, id + ' reachable');
  }
  for (const road of z.roads)
    for (let j = 1; j < road.length; j++) {
      const a = road[j - 1],
        b = road[j],
        l = dist(a, b);
      for (let d = 0; d < l; d += 30) {
        const x = a.x + ((b.x - a.x) * d) / l,
          y = a.y + ((b.y - a.y) * d) / l;
        assert(!g.blocked(x, y, 'march', 10, true), 'road cannot pave over water');
      }
    }
  g.s.clock = 500;
  g.updateNight();
  const wave = z.enemies.filter((e) => e.nightOnly && e.species === 'wraith');
  assert.equal(wave.length, 4);
  const mire = z.enemies.find((e) => e.family === 'mire' && e.type === 'boss');
  for (const e of wave) {
    assert(dist(e.home, mire.home) > 1250);
    assert(!g.blocked(e.x, e.y, 'march', 15));
    assert(g.route(g.hero, e).length);
  }
  const count = z.enemies.length;
  g.updateNight();
  assert.equal(z.enemies.length, count, 'no duplicate wave');
  assert(g.lanternFerryReason(1));
  assert.equal(g.lanternFerryReason(-1), '');
  g.hero.gold = 1000;
  const gold = g.hero.gold;
  assert.equal(g.travel(1), false);
  assert.equal(g.hero.gold, gold);
  assert.equal(g.zoneId, 'march');
  g.s.rescued.mire = true;
  g.s.rescued.archive = true;
  g.hero.gold = 0;
  assert.equal(g.travel(1, { workPassage: true }), false, 'work cannot bypass the Wraiths');
  const h = C.restore(g.snapshot());
  assert(h.lanternFerryReason(1));
  assert.deepEqual(
    h
      .zone()
      .enemies.filter((e) => e.nightOnly)
      .map((e) => e.id),
    wave.map((e) => e.id),
  );
  h.s.clock = 100;
  const beforeGold = h.hero.gold,
    beforeXp = h.hero.xp;
  h.zone().enemies.find((e) => e.nightOnly).aggro = true;
  h.updateNight();
  assert(!h.zone().enemies.some((e) => e.nightOnly && e.species === 'wraith'));
  assert.equal(h.hero.gold, beforeGold);
  assert.equal(h.hero.xp, beforeXp);
  assert.equal(h.lanternFerryReason(1), '');
  h.hero.gold = 1000;
  assert(h.travel(1), 'daylight departure');
  assert.equal(h.zoneId, 'highlands');
}
{
  const g = fresh();
  g.xp(g.xpRequired());
  g.s.clock = 500;
  g.updateNight();
  g.hero.gold = 1000;
  for (const e of g.zone().enemies.filter((e) => e.nightOnly)) {
    e.hp = 0;
    e.heroParticipated = true;
    g.kill(e);
  }
  assert(g.lanternFerryReason(1), 'normal pending night reinforcements are part of the challenge');
  g.updateElites(3);
  for (const e of g.zone().enemies.filter((e) => e.nightOnly && e.hp > 0)) {
    e.hp = 0;
    e.heroParticipated = true;
    g.kill(e);
  }
  assert.equal(g.lanternFerryReason(1), '');
  assert(g.travel(1), 'clearing the night encounter permits departure');
}
{
  const g = fresh();
  g.s.clock = 500;
  g.updateNight();
  g.s.rescued.mire = true;
  g.s.rescued.archive = true;
  g.hero.gold = 0;
  const Menus = require('../src/prototype/menus');
  let opened,
    closed = 0;
  const catalog = Menus.create({
    getGame: () => g,
    Campaign: C,
    D: C.data,
    action: (label, action, detail = '', disabled = false) => ({ label, action, detail, disabled }),
    openMenu: (title, description, actions) => (opened = { title, description, actions }),
    closeMenu: () => closed++,
    recallSquad() {},
    showMap() {},
    finaleMenu() {},
  });
  const ferry = g.zone().npcs.find((n) => n.id === 'outbound');
  catalog.transport(ferry);
  assert.equal(opened.actions.length, 3);
  assert.equal(opened.actions[2].label, R.marchReadings.outbound.title[0]);
  assert(!opened.actions[2].disabled, 'the optional reading stays available at night');
  assert(
    opened.actions.slice(0, 2).every((a) => a.disabled && a.detail.includes('daylight')),
    'fare and work rows explain night hold',
  );
  g.s.clock = 100;
  g.updateNight();
  g.hero.gold = 1000;
  catalog.transport(ferry);
  const daytimeAction = opened.actions[0];
  assert(!daytimeAction.disabled);
  g.s.clock = 500;
  g.updateNight();
  daytimeAction.action();
  assert.equal(g.zoneId, 'march');
  assert.equal(closed, 0, 'old open menu cannot bypass a new night');
}
// Match optimized collision against the full authored polygon, including shore margins.
for (let x = 50; x < 3600; x += 81)
  for (let y = 50; y < 3600; y += 83)
    assert.equal(
      R.harborWaterBlocked(R.harbors.march.water, x, y, 15),
      R.rainPoolBlocked([R.harbors.march.water], x, y, 15),
    );
if (Old) {
  const old = new Old('normal', 'mage', () => 0.73);
  old.enter('march');
  old.s.clock = 500;
  old.updateNight();
  const z = old.zone();
  const node = z.nodes.find((n) => n.tributeId === 'lantern-cache');
  node.amount = 47.5;
  old.s.discovered['march:tribute:lantern-cache'] = true;
  const ws = z.enemies.filter((e) => e.nightOnly && e.species === 'wraith');
  ws[0].hp = 17;
  ws[1].hp = 0;
  ws[1].deathPaid = true;
  old.s.pending.wraith = {
    kind: 'mob',
    zone: 'march',
    count: 1,
    base: JSON.parse(JSON.stringify(ws[0])),
    delay: 1,
  };
  const n = z.npcs.find((n) => n.id === 'entrance');
  Object.assign(old.hero, n);
  z.enemies.forEach((e) => (e.aggro = false));
  old.s.party = [old.unit('soldier', n.x, n.y)];
  assert(old.prepareDungeonCamp(n));
  const camp = z.buildings.at(-1);
  camp.progress = 4;
  delete camp.recoveryOnComplete;
  old.setBarracksRespawn(camp.id);
  const before = old.snapshot();
  before.zones.march.enemies.find((e) => e.id === ws[0].id).hp = 17; // raw historical wounds are legal; normal snapshots rest idle enemies
  const ids = before.zones.march.enemies.map((e) => e.id).sort(),
    g = C.restore(before),
    nz = g.zone();
  assert.deepEqual(nz.enemies.map((e) => e.id).sort(), ids, 'old native identities preserved');
  assert.equal(nz.nodes.find((n) => n.id === node.id).amount, 47.5);
  assert(g.s.discovered['march:tribute:lantern-cache']);
  for (const e of ws) {
    const moved = nz.enemies.find((n) => n.id === e.id);
    assert.equal(moved.hp, e.hp);
    assert(dist(moved.home, { x: 2320, y: 2930 }) < 220);
  }
  assert(dist(g.s.pending.wraith.base.home, { x: 2320, y: 2930 }) < 220);
  const entrance = nz.npcs.find((n) => n.id === 'entrance');
  assert(dist(entrance, { x: 500, y: 2620 }) < 1);
  assert(dist(g.hero, entrance) < 400);
  assert(
    dist(
      nz.buildings.find((b) => b.id === camp.id),
      entrance,
    ) < 650,
    'player camp follows Archive',
  );
  assert.equal(g.selectedBarracksRespawn().barracks.id, camp.id);
  assert(
    nz.props
      .filter((p) => p.regionalDistrict === 'archive-relief')
      .every((p) => dist(p, entrance) < 420),
  );
  const copy = C.restore(g.snapshot());
  assert.deepEqual(copy.snapshot(), g.snapshot(), 'migration is idempotent');
}
console.log(
  'PASS coastal Marches: four seeds, principal routes, water/roads, Wraith separation, night clear/day wait, fare/work guards, exact collision and ' +
    (Old ? 'previous checkout migration/camp/idempotence' : 'current save lifecycle'),
);
// The depth raster now covers all waterways. Check every bank transition
// against the shipped image, including narrow channels and outer corners.
{
  const {createCanvas,loadImage}=require('@napi-rs/canvas');
  const {rows,spans}=require('../src/prototype/marches-depth');
  assert.equal(rows.length,600);
  loadImage(require('node:path').resolve(__dirname,'../assets/ui/flooded-marches.webp')).then(img=>{
    const ctx=createCanvas(img.width,img.height).getContext('2d');
    ctx.drawImage(img,0,0);
    const rgba=ctx.getImageData(0,0,img.width,img.height).data;
    rows.forEach((row,i)=>{
      assert.equal(row.length%2,0);
      for(const x of row){
        if(x<12||x>3588||i<2||i>597)continue;
        const y=i*6+3;
        const index=Math.round(48+.27*(x+y))*img.width+Math.round(2752+.76*(x-y));
        assert.equal(rgba[index*4+3],255,'unbroken tidal margin');
      }
    });
  }).catch(err=>{console.error(err);process.exitCode=1;});
  const g=fresh();
  const z=g.zone();
  assert.equal(g.zoneSize(),3600);
  assert.equal(z.enemies.length,41);
  assert.equal(z.marchWetlands,1);
  // Compare ink to world coordinates, independent of the isometric field bitmap.
  // Keep marks on both sides of Mirejaw, the main basin, the coast and the
  // western arrival. Test every crossing, including the short landing decks.
  const visuals = require('../src/prototype/visuals');
  const canvas = createCanvas(1504,558), pen = canvas.getContext('2d');
  const project = ({x,y}) => ({x:x*752/3600,y:y*279/3600});
  pen.scale(2,2);
  const priorPath2D = globalThis.Path2D;
  try {
    globalThis.Path2D = require('@napi-rs/canvas').Path2D;
    // Test the ground under the buildings. The Fisher Camp boathouse at
    // (1610,315) deliberately stands over the north pier.
    visuals.atlasLandscape(pen,{ ...z, props: [], npcs: [] },project,1,g.zoneSize());
  } finally {
    if (priorPath2D === undefined) delete globalThis.Path2D;
    else globalThis.Path2D = priorPath2D;
  }
  const pixels=pen.getImageData(0,0,1504,558).data;
  function blue(x,y) {
    const p=project({x,y});
    const i=4*(Math.floor(p.y*2)*1504+Math.floor(p.x*2));
    return pixels[i+2]>pixels[i];
  }
  for(const [x,y] of [[1200,2000],[2100,1400],[3200,1600],[3000,3200],
      [900,200],[2700,1650],[20,1240],[500,700]]) {
    assert.equal(blue(x,y),R.marches.deep(x,y),'atlas bank at '+[x,y]);
  }
  for(const [x,y,X,Y] of spans)
    assert(!blue((x+X)/2,(y+Y)/2),'atlas deck at '+[x,y]);
  assert.equal(z.props.find(p=>p.id==='settlement-minor-3').structure,'march-boathouse');
  assert(!z.props.some(p=>p.id==='settlement-minor-4'));
  // Check projected silhouettes. World distance alone misses plants lined up
  // along the viewing axis. Wildlife can still shelter behind the vegetation.
  const palms=z.props.filter(p=>p.structure==='marsh-bush');
  assert.equal(palms.length,16);
  for(const p of palms){
    for(const q of z.props){
      if(p===q)continue;
      const tree=q.icon==='🌲'||['regrowth-willow','mangrove'].includes(q.structure);
      if(!tree && !['marsh-bush','reeds','cattails','wet-grass'].includes(q.structure))continue;
      const dx=.76*(p.x-p.y-q.x+q.y),dy=.27*(p.x+p.y-q.x-q.y);
      const radius=tree || q.structure==='marsh-bush' ? 63 : 40;
      assert(Math.hypot(dx/radius,(dy+(tree?38:0))/26)>=1,p.id+' hidden by '+q.id);
    }
  }
  const prior=g.snapshot();
  const palm=prior.zones.march.props.find(p=>p.id==='aesthetic-nature-49');
  Object.assign(palm,{x:2038,y:2274});
  const refreshed=C.restore(prior).zone().props.find(p=>p.id===palm.id);
  assert.equal(dist(refreshed,palms.find(p=>p.id===palm.id)),0);
  const houses=[z.npcs.find(n=>n.id==='minor'), ...z.props.filter(p=>p.id.startsWith('settlement-minor')&&p.structure!=='march-boardwalk')];
  houses.forEach((a,i)=>houses.slice(i+1).forEach(b=>{
    assert(Math.abs(a.x-a.y-b.x+b.y)*.76>119 || Math.abs(a.x+a.y-b.x-b.y)*.27>115,'Fisher Camp roof clearance');
  }));
  for(const [x,y,X,Y,w] of spans.slice(0,10)){
    assert(g.clearSegment({x,y},{x:X,y:Y},15,true),'walkable crossing '+x+','+y);
  }
  for(const n of z.npcs)assert(g.companionRoute(g.hero,n).length,n.id+' companion route');
  for(const e of z.enemies)assert(!g.blocked(e.home.x,e.home.y),'dry home '+e.id);
  const old=g.snapshot();delete old.zones.march.marchWetlands;
  Object.assign(old.hero,{x:2390,y:1440});
  const upgraded=C.restore(old);
  assert(!upgraded.blocked(upgraded.hero.x,upgraded.hero.y),'safe returning player');
  const bounds=g.fortAreas().map(f=>[f.id,f.points]);
  const original=z.props.map(p=>p.id);
  for (const g of [fresh(), upgraded, C.restore(upgraded.snapshot())]) {
    const z = g.zone();
    const board = z.npcs.find((n) => n.id === 'board');
    const wagon = z.npcs.find((n) => n.id === 'return');
    assert.equal(dist(wagon, R.travelArrivalStands.march), 0);
    assert.equal(g.distanceToRoad(z, wagon), 0);
    for (const p of [wagon, ...z.props.filter((p) => ['market', 'well'].includes(p.structure))]) {
      assert(!g.blocked(p.x, p.y, 'march', 65, true));
    }
    assert(g.inTownProtection(board) && g.route(g.hero, board).length);
    assert(z.enemies.every((e) => dist(e, board) > 170));
    assert.deepEqual(g.fortAreas().map((f) => [f.id, f.points]), bounds);
    const walls = z.props.filter((p) => p.marchSpan);
    assert(walls.length > 20);
    for (const [i, wall] of walls.entries()) {
      if (i) assert(dist(wall, walls[i - 1]) <= wall.r + walls[i - 1].r + 0.01);
      assert(g.blocked(wall.x, wall.y, 'march', 15));
    }
    const cage = z.npcs.find((n) => n.id === 'cage-mire');
    const gate = z.npcs.find((n) => n.id === 'mini-field-mire');
    const east = { x: 3050, y: 1650 };
    assert(!g.clearSegment(east, cage, 15));
    for (const [from, to] of [[east, cage], [cage, east]]) {
      const path = [from, ...g.route(from, to)];
      assert(dist(path.at(-1), to) < 45);
      assert(path.some((p, i) => i && g.distanceToSegment(gate, path[i - 1], p) < 85));
    }
    assert(g.traps().some((p) => dist(p, gate) < 30));
    assert(g.traps().some((p) => dist(p, cage) < 60));
    assert.equal(z.props.filter((p) => p.structure === 'garden').length, 2);
    assert(original.every((id) => z.props.some((p) => p.id === id)));
  }
}

{
  const g = new C('normal', 'mage', () => 0.73);
  g.hero.gold = 500;
  g.s.discovered['vale:mason-spared'] = true;
  assert(g.travel(1));
  const wagon = g.zone().npcs.find((n) => n.id === 'return');
  assert(g.inTownProtection() && g.clearSegment(g.hero, wagon, 15));
  const board=g.zone().npcs.find(n=>n.id==='board');
  assert(Math.abs(g.hero.x-g.hero.y-board.x+board.y)*.76>100,'arrival clears the quest board');
  assert(g.distanceToRoad(g.zone(),board)>55 && g.route(g.hero,board).length);
  const first=g.activeParty()[0];
  assert(first&&!g.blocked(first.x,first.y)&&Math.abs(first.x-first.y-g.hero.x+g.hero.y)*.76>55);
  for(const p of R.travelArrivals['vale>march'].party)assert(!g.blocked(p.x,p.y,'march',15));
  const previous = g.snapshot();
  previous.zones.march.marchSceneryVersion = 1;
  const layout = (z) => z.props.map(({id, x, y}) => [id, x, y]);
  assert.deepEqual(layout(C.restore(previous).zone()), layout(g.zone()));
}

{
  const g=fresh(), z=g.zone(), door=z.npcs.find(n=>n.id==='supply-entrance');
  const landing={x:2910,y:565};
  assert(g.clearSegment(landing,{x:2910,y:790},15,true));
  assert(g.clearSegment(landing,door,15,true));
  assert.equal(z.enemies.filter(e=>e.guard&&e.site===door.id&&dist(e.home,door)<300).length,2);
  Object.assign(g.hero,{x:door.x,y:door.y});
  assert(g.interact(door)&&g.zoneId==='supply-march');
  const exit=g.zone().npcs.find(n=>n.kind==='exit');
  Object.assign(g.hero,{x:exit.x,y:exit.y});
  assert(g.interact(exit)&&g.zoneId==='march');
  assert(!g.blocked(g.hero.x,g.hero.y)&&dist(g.hero,door)<100);
}
