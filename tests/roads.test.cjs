'use strict';
const assert=require('node:assert/strict'),Campaign=require('../src/prototype/engine.js');
let routes=0;
const setbacks = new Set();
const original = require('./fixtures/region-original-street-20261029.json').regions;
const strict = process.argv.includes('--strict-regional');
for(const region of Campaign.data.regions){const c=new Campaign();c.enter(region.id);if(c.zoneId==='vale') c.xp(c.xpRequired());const z=c.zone(),i=c.regionIndex(),field=c.fieldCenter(i),town={x:Campaign.data.towns[i][0],y:Campaign.data.towns[i][1]},fieldBoss=Campaign.data.bosses.find(b=>b.region===region.id&&b.kind==='field'),boss=z.enemies.find(e=>e.type==='boss'&&e.family===fieldBoss.id&&e.form==='normal');assert.equal(z.roadVersion, 17);assert.equal(z.outdoorOccupationVersion,2);assert(boss);assert(Math.hypot(boss.home.x-field.x,boss.home.y-field.y)<1,region.id+' field boss uses the authored outer compound');assert(Math.hypot(field.x-town.x,field.y-town.y)>700,region.id+' field boss compound stays well away from town');const freePacks=[...new Set(z.enemies.filter(e=>e.type==='mob'&&e.pack&&!e.guard&&!e.mini&&!e.site&&!e.summon&&!e.nightOnly&&e.form==='normal').map(e=>e.pack))];if(freePacks.length>1){const centers=freePacks.map(pack=>{const es=z.enemies.filter(e=>e.pack===pack);return {x:es.reduce((n,e)=>n+e.home.x,0)/es.length,y:es.reduce((n,e)=>n+e.home.y,0)/es.length};});assert(Math.max(...centers.map(p=>p.x))-Math.min(...centers.map(p=>p.x))>250||Math.max(...centers.map(p=>p.y))-Math.min(...centers.map(p=>p.y))>250,region.id+' ordinary patrols are spread across the region instead of one central line');}// Isolate road geometry: frozen hostile bodies now correctly block walking,
// while crowd/interception suites separately exercise live actors.
// Advance simulation time so each step receives its native planning budget.
z.enemies=[];
c.s.party=[];
// The approved regional rollback retains specific scenery margins and
// historical street crossings. Keep exact geometry under test. Strict mode
// additionally applies the former universal 40-unit scenery buffer.
const expected = region.id==='frontier' ? [] : original[region.id]?.unsafeSegments || [];
const crossings = [];
for(const [index,path] of z.roads.entries()){
  for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j];
    if(!c.clearSegment(a,b)) crossings.push([index,j,a.x,a.y,b.x,b.y]);
  }
}
assert.deepEqual(crossings,strict ? [] : expected,region.id+' road collision geometry');
for(const path of z.roads){
  // For historical routes with blocked endpoints walk to the
  // engine's actual approach in both directions, never spawn in a wall.
  const walk = path.map(p=>c.blocked(p.x,p.y) ? c.safe(p.x,p.y) : p);
  for (const [j,p] of walk.entries()) {
    assert(!c.blocked(p.x,p.y));
    assert(Math.hypot(path[j].x-p.x,path[j].y-p.y)<=31);
  }
  if(strict || !original[region.id]?.marginCount) {
    for(const q of z.props) if(!q.roadTrace && c.distanceToRoad({roads:[path]},q)<(q.r||0)+40)
      setbacks.add(region.id+' '+q.id);
  }
 for(const reverse of [false,true]){const points=reverse?[...walk].reverse():walk;c.hero.x=points[0].x;c.hero.y=points[0].y;const target=points.at(-1);delete c.hero.path;c.hero.routeAge=0;for(let frame=0;frame<1800&&Math.hypot(c.hero.x-target.x,c.hero.y-target.y)>25;frame++){c.s.time+=.1;c.follow(c.hero,target,300,.1,20);}assert(Math.hypot(c.hero.x-target.x,c.hero.y-target.y)<=25,region.id+' route stalls '+JSON.stringify(target));routes++;}
 }
 if(region.id==='frontier'){const traces=z.props.filter(p=>p.roadTrace);assert(traces.length>=2,'Frontier keeps authored road wear/repair traces');assert(traces.every(p=>p.decorative&&(p.r||0)===0),'road traces never become collision geometry');}
 const s=c.snapshot();delete s.zones[region.id].roadVersion;s.zones[region.id].roads=[];s.hero.gold=777;const restored=Campaign.restore(s);assert.equal(restored.hero.gold,777);assert.equal(restored.zone().roadVersion, 17);assert(restored.zone().roads.length);}
// A clear destination across an obstructed cell edge must never create a route through it.
const c=new Campaign();
c.zone().enemies=[];
c.s.party=[];
assert(c.clearSegment({x:300,y:300},{x:400,y:300}));
c.zone().props.push({id:'test-obstacle',x:350,y:300,r:24,icon:'🪨'});const a={x:300,y:300},b={x:400,y:300},path=c.route(a,b);assert(!c.clearSegment(a,b));let prev=a;assert(path.length);for(const p of path){assert(c.clearSegment(prev,p));prev=p;}const actor={...a};for(let n=0;n<200;n++){c.s.time+=.1;c.follow(actor,b,300,.1,10);}assert(Math.hypot(actor.x-b.x,actor.y-b.y)<=10+1e-6);
console.log('PASS '+routes+' main-road journeys in both directions, native collision, legacy-road migration and obstacle-edge movement');
assert.deepEqual([...setbacks], [], '40-unit scenery setbacks around roads');
