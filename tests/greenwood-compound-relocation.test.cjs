'use strict';
const assert=require('node:assert/strict');
const C=require('../src/prototype/engine');
const {rng}=require('../tools/greenwood-layout/fixtures.cjs');
const kill=(g,e)=>{e.hp=0;e.heroParticipated=false;g.kill(e)};
for(const mode of ['normal','nightmare']){
 const g=new C(mode,'paladin',rng(0x47564103)),z=g.zone();
 assert.equal(z.greenwoodCompoundRevision,1);
 assert.equal(z.enemies.filter(e=>e.type==='mob'&&!e.summon).length,32);
 assert.equal(new Set(z.props.map(p=>p.id)).size,z.props.length);
 assert(z.props.length<=640);
 const mini=z.minis[0], guards=z.enemies.filter(e=>e.mini===mini.id),gate=z.npcs.find(n=>n.id==='mini-field-thorn'),door=z.npcs.find(n=>n.id==='supply-entrance');
 assert.equal(mini.type,'treasury');assert.equal(guards.length,4);
 assert.equal(gate.name,door.name);assert.equal(door.mini,mini.id);
 assert(guards.every(e=>e.home.x>65&&e.home.x<595&&e.home.y>2575&&e.home.y<3110&&!g.blocked(e.home.x,e.home.y,'vale',15)));
 assert.equal(z.enemies.filter(e=>e.site==='goblin-camp'&&e.home.x>1920&&e.home.x<2380&&e.home.y>1090&&e.home.y<1580).length,4);
 for(const [x,y] of [[595,2840],[1920,1250],[2300,2280],[2760,2110]]) assert(!g.blocked(x,y,'vale',15));
 for(const path of [z.roads[3],...z.roads.slice(-3)]) for(let j=1;j<path.length;j++)for(let i=0;i<=10;i++){
 const a=path[j-1],b=path[j];assert(!g.blocked(a.x+(b.x-a.x)*i/10,a.y+(b.y-a.y)*i/10,'vale',30));
 }
 assert.equal(z.props.filter(p=>p.gardenAsset==='bed'&&p.formal).length,4);
 const gates=z.props.filter(p=>p.gardenAsset==='gate');
 assert.equal(gates.length,2);
 for(const gate of gates) assert(!g.blocked(gate.x,gate.y,'vale',15),'both garden gates are walkable');
 for(const tree of z.props.filter(p=>p.id.startsWith('garden-formal-tree-'))) {
   assert(tree.r>0&&!tree.decorative);
   assert(g.blocked(tree.x,tree.y,'vale',15),'formal specimens remain physical obstacles');
 }
 const gardenRoute=g.route(gates[0],gates[1]);
 assert(gardenRoute.length&&Math.hypot(gardenRoute.at(-1).x-gates[1].x,gardenRoute.at(-1).y-gates[1].y)<1);
 const crypt=z.npcs.find(n=>n.family==='crypt');
 const cryptRoute=g.route(gates[0],crypt);
 assert(cryptRoute.length&&Math.hypot(cryptRoute.at(-1).x-crypt.x,cryptRoute.at(-1).y-crypt.y)<1,'garden route reaches Crypt');
 assert.equal(z.props.filter(p=>p.id.startsWith('stronghold-skeleton-watch-')).length,0);
 assert.equal(z.nodes.reduce((s,n)=>s+n.amount,0),640);
 assert.equal(g.questDefs().find(q=>q.id==='quest-0').clear,undefined);
 assert.equal(g.questDefs().find(q=>q.id==='quest-2').clear,mini.id);
 Object.assign(g.hero,door);assert(!g.interact(door));assert.equal(g.zoneId,'vale');
 g.s.keys.thorn=true;g.rescue('thorn');g.checkQuests();assert(g.s.quests['quest-0'].paid);assert(!mini.cleared);
 for(const e of guards)kill(g,e);
 g.checkMinis();assert(mini.cleared);assert(!g.s.quests['quest-2'].paid);
 assert(!g.s.normal.thorn,'Treasury clear does not require a Thornfang victory');
 Object.assign(g.hero,door);assert(g.interact(door));assert.equal(g.zoneId,'supply-vale');
 const interior=g.zone();assert.equal(interior.enemies.filter(e=>e.guard).length,8);
 const cache=interior.npcs.find(n=>n.id==='bundle-0');Object.assign(g.hero,cache);assert(!g.interact(cache));
 for(const e of interior.enemies) if(e.hp>0)kill(g,e);
 for(const n of interior.npcs.filter(n=>n.kind==='bundle'&&!n.treasuryRecovery)){Object.assign(g.hero,n);assert(g.interact(n));}
 assert(g.s.quests['quest-2'].paid);
 const exit=interior.npcs.find(n=>n.kind==='exit');Object.assign(g.hero,exit);assert(g.interact(exit));
 assert(g.zone().minis[0].cleared);
 const restored=C.restore(g.snapshot(),rng(0x47564103));assert(restored.zone().minis[0].cleared);
 assert(restored.s.quests['quest-0'].paid&&restored.s.quests['quest-2'].paid);
 assert(restored.zone().enemies.filter(e=>e.mini===mini.id).every(e=>e.hp<=0));
 console.log('PASS',mode,'two-stage Treasury, Mira independence, permanent clearance, two quest caches, estate geometry and v4 reload');
}

// New follow-up: actual location, access, selected refuge, side-dungeon
// identity and migration from the previous #978 layout. Reverse only the
// newly introduced revision to make a small reproducible legacy fixture.
{
 const g=new C('normal','paladin',rng(0x47564103)),z=g.zone();
 const minor=z.npcs.find(n=>n.id==='minor'),door=z.npcs.find(n=>n.id==='den-ruins');
 const coords=p=>[p.x,p.y];
 assert.equal(z.greenwoodGardenerHamletRevision,1);
 assert.equal(minor.name,'Gardener Hamlet');assert.deepEqual(coords(minor),[2055,2160]);
 assert.deepEqual(coords(minor.servicePoint),[2090,2260]);
 assert.equal(door.family,'side-vale-cellars');assert.deepEqual(coords(door),[1120,2040]);
 for(const [id,x,y] of [['settlement-minor-0',2055,2160],['greenwood-working-cellar',370,1560],
   ['settlement-minor-3',1080,1810],['greenwood-gardener-refuge-light',2035,2350]])
   assert.deepEqual(coords(z.props.find(p=>p.id===id)),[x,y]);
 const pack=z.enemies.filter(e=>e.pack==='vale-pack-8');
 assert.deepEqual(pack.map(e=>coords(e.home)),[[1240,2140],[1300,2060],[1175,1950]]);
 assert.equal(pack.filter(e=>e.ranged).length,1);
 for(const p of [minor.servicePoint,door,...pack.map(e=>e.home)]) {
   assert(!g.blocked(p.x,p.y,'vale',15));
   const route=g.route(g.hero,p);assert(route.length&&Math.hypot(route.at(-1).x-p.x,route.at(-1).y-p.y)<1);
 }
 g.setRefuge('vale','minor');g.s.discovered['vale:minor']=true;
 g.s.restCooldown=42;g.s.hero.gold=555;
 const legacy=g.snapshot(),old=legacy.zones.vale;
 delete old.greenwoodGardenerHamletRevision;
 for(const [id,x,y] of [['settlement-minor-0',370,1560],['greenwood-working-cellar',1120,2040],['settlement-minor-3',1000,1920]])
   Object.assign(old.props.find(p=>p.id===id),{x,y});
 old.props=old.props.filter(p=>p.id!=='greenwood-gardener-refuge-light');
 Object.assign(old.npcs.find(n=>n.id==='minor'),{name:'Orchard Hamlet',x:370,y:1560,servicePoint:{x:405,y:1660}});
 Object.assign(old.npcs.find(n=>n.id==='den-ruins'),{x:1080,y:2510});
 old.footpaths.splice(-3);old.greenwoodRoutes.splice(-3);
 old.enemies.filter(e=>e.pack==='vale-pack-8').forEach((e,i)=>{
   const [x,y]=[[1315,1630],[1254,1654],[1285,1597]][i];Object.assign(e,{x,y,home:{x,y}});
 });
 Object.assign(legacy.refugeSite,{x:405,y:1660});
 const before=JSON.stringify(legacy),restored=C.restore(legacy,rng(0x47564103));
 assert.equal(JSON.stringify(legacy),before);
 assert.equal(restored.zone().greenwoodGardenerHamletRevision,1);
 assert.deepEqual(coords(restored.s.refugeSite),[2090,2260]);
 assert.equal(restored.s.restCooldown,42);assert.equal(restored.hero.gold,555);
 assert(restored.s.discovered['vale:minor']);
 restored.arriveRefuge(restored.s.refugeSite);assert.deepEqual(coords(restored.hero),[2090,2260]);
 const q=restored.zone().npcs.find(n=>n.id==='den-ruins');Object.assign(restored.hero,q);
 assert(restored.interact(q));assert.equal(restored.zoneId,'side-vale-cellars');
 const inside=restored.snapshot();inside.zones.vale=JSON.parse(JSON.stringify(old));
 Object.assign(inside.refugeSite,{x:405,y:1660});
 const fromInside=C.restore(inside,rng(0x47564103)),exit=fromInside.zone().npcs.find(n=>n.kind==='exit');
 Object.assign(fromInside.hero,exit);assert(fromInside.interact(exit));
 assert.equal(fromInside.zoneId,'vale');assert.deepEqual(coords(fromInside.hero),[1165,2075]);
 assert.deepEqual(coords(fromInside.s.refugeSite),[2090,2260]);
 assert.equal(fromInside.zone().greenwoodGardenerHamletRevision,1);
 const again=C.restore(fromInside.snapshot(),rng(0x47564103));
 assert.equal(again.zone().props.filter(p=>p.id==='greenwood-gardener-refuge-light').length,1);
 assert.equal(again.zone().greenwoodRoutes.length,32);
 console.log('PASS Gardener Hamlet relocation, actual clear routes, old refuge and dungeon-save exit, unchanged economy and discovery');
}
