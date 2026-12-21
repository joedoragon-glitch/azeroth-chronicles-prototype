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
 assert.equal(z.props.filter(p=>p.gardenAsset==='gate').length,2);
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
