'use strict';
const assert=require('node:assert/strict'),C=require('../src/prototype/engine');
const fresh=()=>new C('normal','paladin',()=>.9),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const kill=(c,e)=>{e.hp=0;e.heroParticipated=true;c.kill(e);};
let passed=0;function test(name,fn){try{fn();passed++;console.log('PASS '+name);}catch(e){process.exitCode=1;console.error('FAIL '+name+' '+e.stack);}}
for(const r of C.data.regions)test(r.id+' quests: physical objectives, local acceptance and automatic payment',()=>{
 const c=fresh();c.enter(r.id);const qs=c.questDefs().filter(q=>q.region===r.id);assert(qs.every(q=>c.s.quests[q.id]?.active===!q.secondary));
 for(const q of qs){const c=fresh();c.enter(r.id);if(q.secondary)assert(c.accept(q.id));assert(c.s.quests[q.id].active&&!c.s.quests[q.id].done);
  if(q.kind==='rescue'){const b=c.boss(q.target);c.enter(b.kind==='dungeon'?b.id:r.id);if(b.id==='thorn')while(c.hero.level<C.rules.fieldOnboarding.spawnLevel)c.xp(c.xpRequired()-c.hero.xp);const e=c.zone().enemies.find(e=>e.family===b.id);kill(c,e);const n=c.zone().npcs.find(n=>n.kind==='cage'&&n.family===b.id);Object.assign(c.hero,n);assert(c.interact(n));if(q.clear)for(const g of c.zone().enemies.filter(e=>e.mini===q.clear)){g.hp=0;g.heroParticipated=false;c.kill(g);}c.enter(r.id);}
  else if(q.kind==='patrol'){const es=c.zone().enemies.filter(e=>e.type==='mob'&&!e.guard&&!e.nightOnly&&e.hp>0&&(!q.species||e.species===q.species)).slice(0,q.target);assert.equal(es.length,q.target);es.forEach(e=>kill(c,e));if(q.crossing){assert(!c.s.quests[q.id].paid);const bridge=c.zone().npcs.find(n=>n.id===q.crossing);Object.assign(c.hero,{x:bridge.x,y:bridge.y});c.tick(.01);}}
  else if(q.kind==='bundles'){assert.equal(c.zone().npcs.filter(n=>n.kind==='bundle').length,0,q.region+' has no Treasury quest caches outdoors');const entrance=c.zone().npcs.find(n=>n.id==='supply-entrance');assert(entrance);if(q.clear){for(const e of c.zone().enemies.filter(e=>e.mini===q.clear))e.hp=0;c.checkMinis();}Object.assign(c.hero,{x:entrance.x,y:entrance.y});assert(c.interact(entrance));const room=c.zone(),bundles=room.npcs.filter(n=>n.kind==='bundle');assert.equal(bundles.length,q.target,q.region+' Treasury physically contains the authored quest total');assert.equal(room.enemies.filter(e=>e.guard).length,C.rules.treasuryGuardFormations[room.id].length);assert.equal(c.questProgress(q),'0/'+q.target+' supplies recovered');Object.assign(c.hero,bundles[0]);assert(!c.interact(bundles[0]),'guards protect Treasury caches');for(const e of room.enemies.filter(e=>e.guard)){e.hp=0;e.heroParticipated=false;c.kill(e);}for(let j=0;j<bundles.length;j++){const b=bundles[j];Object.assign(c.hero,b);assert(c.interact(b));assert(!c.visibleNPCs().includes(b));assert(!c.interact(b));if(j<bundles.length-1)assert.equal(c.questProgress(q),(j+1)+'/'+q.target+' supplies recovered');}assert(c.questProgress(q).includes('Complete'));const exit=room.npcs.find(n=>n.kind==='exit');Object.assign(c.hero,exit);assert(c.interact(exit));assert.equal(c.zoneId,r.id);}
  else if(q.kind==='sites'){for(const family of q.requiresRescues||[])c.s.rescued[family]=true;for(const id of q.sites){if(id==='port'){Object.assign(c.hero,{x:C.data.ports[c.regionIndex()][0],y:C.data.ports[c.regionIndex()][1]});c.tick(.01);}else if(q.id==='quest-5'&&id!=='minor'&&id!=='bridge-south'){const n=c.estateApproaches().find(n=>n.id===id);Object.assign(c.hero,{x:n.x,y:n.y});c.tick(.01);}else if(id==='minor'){const n=c.zone().npcs.find(n=>n.id===id);Object.assign(c.hero,{x:n.x,y:n.y});c.tick(.01);}else{const n=c.zone().npcs.find(n=>n.id===id);Object.assign(c.hero,{x:n.x,y:n.y});assert(c.interact(n));if(n.sideDungeon){const exit=c.zone().npcs.find(x=>x.kind==='exit');Object.assign(c.hero,exit);assert(c.interact(exit));}}}}
  else if(q.kind==='night'){const n=c.zone().npcs.find(n=>n.id==='night-site');c.s.clock=0;Object.assign(c.hero,{x:n.x,y:n.y});c.interact(n);assert(!c.s.discovered[r.id+':night-site']);c.s.clock=500;c.updateNight();c.interact(n);const es=c.zone().enemies.filter(e=>e.nightOnly&&e.species==='wraith').slice(0,2);es.forEach(e=>kill(c,e));if(q.crossing){assert(!c.s.quests[q.id].paid);const bridge=c.zone().npcs.find(n=>n.id===q.crossing);Object.assign(c.hero,{x:bridge.x,y:bridge.y});c.tick(.01);}}
  else if(q.kind==='escort'){const z=c.zone();z.enemies.forEach(e=>e.hp=0);c.updateEscort(.1);for(let t=0;t<2000&&!c.s.quests[q.id].done;t++){if(z.escort)Object.assign(c.hero,{x:z.escort.x,y:z.escort.y});c.updateEscort(.1);}assert(!z.escort);}
  else if(q.kind==='barracks'){assert.equal(c.barracksBuildCost(),0);assert(c.build());for(let t=0;t<100&&!c.s.quests[q.id].done;t++)c.updateParty(.1);assert(c.hasCompletedBarracks());}
  assert(c.s.quests[q.id].done,q.name);assert(c.s.quests[q.id].paid,q.name+' reward auto-paid');const restored=C.restore(c.snapshot());assert(restored.s.quests[q.id].done&&restored.s.quests[q.id].paid);assert(!c.claim(q.id));
 }
});
test('Outdoor patrol objectives bank credit before acceptance and exclude dungeon kills',()=>{const c=fresh(),q='quest-1';assert(!c.s.quests[q].active);kill(c,c.zone().enemies.find(e=>e.type==='mob'&&!e.guard));assert.equal(c.s.quests[q].count,1);c.enter('crypt');kill(c,c.zone().enemies.find(e=>e.guard));assert.equal(c.s.quests[q].count,1);c.enter('vale');kill(c,c.zone().enemies.find(e=>e.type==='mob'&&!e.guard&&e.hp>0));assert.equal(c.s.quests[q].count,2);});
test('Every biome contains four outdoor Dark Lord Tribute sources matching their regional budgets without a resource mini-fort',()=>{for(const [i,r] of C.data.regions.entries()){const c=fresh();c.enter(r.id);const z=c.zone(),nodes=z.nodes;assert.equal(r.resource,i===0?540:640);assert.equal(nodes.length,4,r.id+' tribute source count');assert.equal(nodes.reduce((sum,n)=>sum+n.amount,0),r.resource,r.id+' tribute total');assert(nodes.every(n=>n.tribute&&n.resourceGroup==='tribute-'+r.id&&!n.mini));const hiddenExpected=r.id==='highlands'?4:2;assert.equal(nodes.filter(n=>n.hidden).length,hiddenExpected,r.id+' hidden source count');assert.equal(c.visibleResourceNodes().length,4-hiddenExpected,r.id+' only authored obvious sources initially exposed');assert(!z.minis.some(m=>m.type==='resource'),r.id+' old resource mini-fort removed');assert(!z.npcs.some(n=>n.kind==='mini'&&n.mini==='resource-'+r.id));for(const n of nodes){assert([C.data.towns[i],C.data.minors[i]].every(([x,y])=>distance(n,{x,y})>=250),r.id+' tribute inside refuge');assert(c.route(c.hero,n).length,r.id+' tribute unreachable');}assert(new Set(nodes.map(n=>n.id)).size===4);}});

function readyCamp(c) {
 const camp={id:'search-base',kind:'barracks',x:800,y:800,progress:4,full:false,queue:0};
 c.zone().buildings.push(camp);
 return camp.id;
}
test('Barracks scouting reveals a single hidden source on arrival and survives reload',()=>{
 let c=fresh();c.s.rescued.thorn=true;c.trainExpedition('thorn');
 const base=readyCamp(c);
 assert.equal(c.hiddenTributeNodes().length,2);
 for(const count of [2,1]){
  const id=c.hiddenTributeNodes()[0].id;
  assert(c.scoutTribute(id,base));
  c=C.restore(c.snapshot());
  assert.equal(c.s.gatheringTarget.id,id);
  assert.equal(c.hiddenTributeNodes().length,count);
  const n=c.zone().nodes.find(n=>n.id===id),worker=c.s.party.find(u=>u.order?.scouting);
  assert(worker);
  c.zone().enemies=[];
  Object.assign(worker,{x:n.x,y:n.y});
  c.s.time+=.1;c.updateParty(.1);
  assert(c.visibleResourceNodes().includes(n));
  assert.equal(c.hiddenTributeNodes().length,count-1);
  const description=c.siteDescription(c.zone().npcs.find(x=>x.id===n.site));
  assert(description.includes('Dark Lord Tribute has been located here'));
  assert(!description.includes(String(Math.floor(n.amount))+' left'));
  for(const u of c.s.party)u.order=null;
 }
 assert(!c.scoutTribute(null,base));
});

test('Assigned troops recover one selected known source per order',()=>{const c=fresh(),z=c.zone(),u=c.s.party[0];c.s.rescued.thorn=true;c.trainExpedition('thorn');c.s.party=[u];z.enemies.forEach(e=>e.hp=0);const visible=c.visibleResourceNodes(),hidden=c.hiddenTributeNodes();for(const n of z.nodes)n.amount=0;visible[0].amount=38;visible[1].amount=38;hidden[0].amount=38;c.checkQuests();const gold=c.hero.gold;Object.assign(u,{x:visible[0].x,y:visible[0].y});u.order=null;assert(c.gather(visible[0].id));for(let t=0;t<12000&&(visible[0].amount>0||u.carry>.001||u.order);t++){c.s.time+=.1;c.updateParty(.1);}assert.equal(visible[0].amount,0);assert.equal(visible[1].amount,38);assert.equal(hidden[0].amount,38,'undiscovered tribute is never auto-selected');assert.equal(c.hero.gold,gold+38);assert(c.scoutTribute(hidden[0].id,readyCamp(c)));Object.assign(u,{x:hidden[0].x,y:hidden[0].y});for(let t=0;t<6000&&(hidden[0].amount>0||u.carry>.001||u.order);t++){c.s.time+=.1;c.updateParty(.1);}assert.equal(hidden[0].amount,0);assert.equal(c.hero.gold,gold+76);});

test('Legacy gathering progress becomes credit against the new 640-gold regional tribute pool',()=>{const c=fresh();c.enter('crown');c.s.gathered.crown=137;const snap=c.snapshot(),rz=snap.zones.crown;rz.nodes=[{id:'gather-crown',x:600,y:760,amount:999,icon:'💎'}];delete rz.resourceDepositsVersion;delete rz.resourceMiniRetiredVersion;const restored=C.restore(snap);assert.equal(restored.zone().nodes.length,4);assert.equal(restored.zone().nodes.reduce((sum,n)=>sum+n.amount,0),503,'640 minus already gathered value');assert(restored.zone().nodes.every(n=>n.tribute&&!n.mini));const next=C.restore(restored.snapshot());assert.deepEqual(next.zone().nodes,restored.zone().nodes);});

test('Five consolidated occupied side interiors have traps, lived-in regional decor, ordinary mobs and no gathering nodes or boss slot',()=>{for(const cfg of C.rules.sideDungeons){const c=fresh();c.enter(cfg.region);const entrance=c.zone().npcs.find(n=>n.family===cfg.id);assert(entrance&&entrance.sideDungeon);Object.assign(c.hero,entrance);assert(c.interact(entrance));assert.equal(c.zoneId,cfg.id);assert.equal(c.zone().nodes.length,0);assert(!c.zone().npcs.some(n=>n.kind==='cage'));assert(!c.zone().enemies.some(e=>e.type==='boss'));assert.equal(c.zone().enemies.filter(e=>e.hp>0).length,cfg.enemyCount);assert(c.zone().props.filter(p=>String(p.id).startsWith('side-decor-')).length>=8);assert(c.traps().length>=3);const exit=c.zone().npcs.find(n=>n.kind==='exit');Object.assign(c.hero,exit);assert(c.interact(exit));assert.equal(c.zoneId,cfg.region);}});

test('Treasury entrances are reachable and legacy outdoor-crate progress migrates inside without loss',()=>{for(const room of C.rules.supplyRooms){const c=fresh();c.enter(room.region);const old=c.snapshot(),z=old.zones[room.region],entrance=z.npcs.find(n=>n.id==='supply-entrance');assert.equal(z.npcs.filter(n=>n.kind==='bundle').length,0);assert(c.route(c.hero,entrance).length,room.name+' entrance');const field=c.fieldCenter(c.regionIndex(room.region));if(room.region==='vale' && C.rules.greenwoodLayout?.version===2) assert(distance(entrance,{x:205,y:2840})<1,'Greenwood uses its authored treasury yard');else if(room.region==='march') assert(distance(entrance,{x:3080,y:535})<1,'Mirejaw uses the guarded provision landing');else assert(distance(entrance,field)<Math.hypot(...room.entryOffset)+195,room.id+' Treasury stays within its boss neighborhood plus the approved full-frontage setback');assert(c.distanceToRoad(c.zone(),entrance)>=190,room.id+' Treasury roof clears the carriageway (actual '+c.distanceToRoad(c.zone(),entrance).toFixed(1)+' at '+entrance.x.toFixed(1)+','+entrance.y.toFixed(1)+')');const board=z.npcs.find(n=>n.kind==='quests');assert(distance(board,z.npcs.find(n=>n.kind==='rest'&&n.id==='rest'))>150);assert(distance(board,z.npcs.find(n=>n.kind==='supplier'))>115);z.supplyRoomVersion=2;z.npcs.push({id:'bundle-0',kind:'bundle',index:0,x:entrance.x+20,y:entrance.y+20,name:'Legacy outdoor crate'});old.discovered[room.region+':bundle-0']=true;const restored=C.restore(old);assert.equal(restored.s.zones[room.region].npcs.filter(n=>n.kind==='bundle').length,0,room.id+' removes legacy outdoor crate');restored.enter(room.id);const inside=restored.zone().npcs.filter(n=>n.kind==='bundle');assert.equal(inside.length,room.count);assert.equal(restored.visibleNPCs().filter(n=>n.kind==='bundle').length,room.count-1,room.id+' preserves one collected item as inside progress');assert.equal(restored.questProgress(restored.questDefs().find(q=>q.region===room.region&&q.kind==='bundles')),'1/'+room.count+' supplies recovered'+(room.region==='vale'?' · clear courtyard guardians':''));}});
test('Field-boss Treasuries are named homes with authored furnishings and migrate old storehouse saves in place',()=>{for(const room of C.rules.supplyRooms){const c=fresh();c.enter(room.region);let z=c.zone(),entrance=z.npcs.find(n=>n.id==='supply-entrance');assert(entrance&&entrance.treasury&&entrance.treasuryBoss===room.boss,room.id+' themed entrance');assert.equal(entrance.name,room.name);assert(room.name.includes(room.id==='supply-vale'?'Scornfang':C.data.bosses.find(b=>b.id===room.boss).name),room.id+' named for its approved owner');c.enter(room.id);z=c.zone();assert.equal(z.treasury,room.boss);const furnishings=z.props.filter(p=>String(p.id).startsWith('treasury-'));assert.equal(furnishings.length,C.rules.treasuryDecor[room.id].length,room.id+' complete furnishing set');assert(new Set(furnishings.map(p=>p.structure)).size>=5,room.id+' lived-in variety');assert(!z.props.some(p=>/^room-(pillar|crate)-/.test(String(p.id))),room.id+' generic mini-dungeon props removed');for(const n of z.npcs.filter(n=>n.kind==='bundle'))assert(c.route(c.hero,n).length,room.id+' cache reachable around furniture');const raw=c.snapshot(),rz=raw.zones[room.id],outer=raw.zones[room.region],oldEntrance=outer.npcs.find(n=>n.id==='supply-entrance');delete rz.treasury;delete rz.treasuryVersion;rz.props=rz.props.filter(p=>!String(p.id).startsWith('treasury-'));rz.props.push({id:'room-pillar-old',x:275,y:480,r:27,structure:'pillar',icon:'🪨'},{id:'room-crate-old',x:575,y:330,r:0,decorative:true,structure:'crate',icon:'📦'});rz.npcs.find(n=>n.id==='exit').name='Return to old storehouse';for(const n of rz.npcs.filter(n=>n.kind==='bundle'))n.name='Old storehouse supplies '+n.index;outer.supplyRoomVersion=1;oldEntrance.name='Old storehouse';delete oldEntrance.treasury;delete oldEntrance.treasuryBoss;for(const e of rz.enemies.filter(e=>e.roomGuard&&!e.roomCaptain))e.name=e.name.replace(/ treasury guard/i,' store guard');const restored=C.restore(raw);const restoredRoom=restored.s.zones[room.id],restoredEntrance=restored.s.zones[room.region].npcs.find(n=>n.id==='supply-entrance');assert.equal(restoredEntrance.name,room.name,room.id+' old entrance renamed');assert(restoredEntrance.treasury&&restoredEntrance.treasuryBoss===room.boss);assert.equal(restoredRoom.treasury,room.boss);assert(restoredRoom.props.some(p=>String(p.id).startsWith('treasury-')));assert(!restoredRoom.props.some(p=>/^room-(pillar|crate)-/.test(String(p.id))));const restoredGuards=restoredRoom.enemies.filter(e=>e.roomGuard&&!e.roomCaptain).map(e=>e.name).sort(),authored=z.enemies.filter(e=>e.roomGuard&&!e.roomCaptain).sort((a,b)=>c.idOrder(a,b)).map((e,j)=>{const slot=C.rules.treasuryGuardFormations[room.id].filter(g=>!g.captain)[j];return slot.name || (C.data.species[c.regionIndex(room.id)].find(sp=>sp[0]===e.species)?.[1] || e.species)+' treasury guard';}).sort();if(authored.length)assert.deepEqual(restoredGuards,authored,room.id+' old guards migrate to authored Treasury formation names');else assert(restoredGuards.every(name=>/ treasury guard/i.test(name)),room.id+' old guards renamed');}});
test("Cindermaw's Treasury is an irregular den with distinct hoard spaces and safe cache circulation",()=>{const c=fresh();c.enter('supply-crown');const z=c.zone(),a=C.rules.treasuryArchitecture['supply-crown'],caches=z.npcs.filter(n=>n.kind==='bundle').sort((x,y)=>x.index-y.index),captain=z.enemies.find(e=>e.roomCaptain);assert(a&&a.walkable.length>=6&&a.partitions.length>=3,'Treasury uses overlapping volcanic chambers rather than the generic storehouse cross-wall');assert.equal(caches.length,3);assert(c.blocked(470,95,'supply-crown',12),'space outside the authored den footprint is solid');assert(!c.blocked(150,180,'supply-crown',12)&&!c.blocked(700,285,'supply-crown',12)&&!c.blocked(705,650,'supply-crown',12),'entrance, hoard and inner vault floors are walkable');const exit=z.npcs.find(n=>n.kind==='exit');for(const cache of caches)assert(c.route(exit,cache).length,'each Treasury cache is reachable through the den');assert(captain&&captain.name==='Dreadmaw'&&Math.hypot(captain.home.x-985,captain.home.y-980)<5,'Dreadmaw keeps the inner vault');assert(c.route(exit,captain).length,'Dreadmaw is reachable without a blocked chamber');const structures=new Set(z.props.filter(p=>String(p.id).startsWith('treasury-')).map(p=>p.structure));for(const s of ['ashbeast-roost-scene','cindermaw-hoard-scene','cindermaw-ash-den','dreadmaw-vault-post'])assert(structures.has(s),s+' establishes a distinct Treasury function');});
test("legacy Cindermaw Treasury occupants migrate into the irregular den without losing cache progress",()=>{const c=fresh();c.enter('crown');c.enter('supply-crown');const raw=c.snapshot(),z=raw.zones['supply-crown'];z.treasuryVersion=3;raw.zone='supply-crown';raw.hero.x=470;raw.hero.y=95;const guard=z.enemies.find(e=>e.roomGuard&&!e.roomCaptain);guard.home={x:470,y:95};guard.x=470;guard.y=95;raw.discovered['crown:bundle-0']=true;const r=C.restore(raw),rz=r.zone();assert(!r.blocked(r.hero.x,r.hero.y,'supply-crown',12),'hero migrates onto valid Treasury floor');assert(!r.blocked(rz.enemies.find(e=>e.id===guard.id).home.x,rz.enemies.find(e=>e.id===guard.id).home.y,'supply-crown',12),'old guard home migrates onto valid Treasury floor');assert.equal(rz.treasuryVersion,5);assert.equal(r.visibleNPCs().filter(n=>n.kind==='bundle').length,2,'collected Treasury cache progress survives the layout migration');});
test('Frontier supply quest is route reconnaissance and stale escort NPCs are retired',()=>{const c=fresh();const q=c.questDefs().find(q=>q.id==='quest-19');assert.equal(q.kind,'sites');assert.deepEqual(q.sites,['convoy','bridge-north','checkpoint']);c.enter('frontier');assert(c.accept(q.id));c.zone().escort={id:'supply-escort',x:1000,y:800,hp:1,maxHp:250};c.updateEscort(.1);assert.equal(c.zone().escort,undefined);for(const id of q.sites)c.discover(id);assert(c.s.quests[q.id].done&&c.s.quests[q.id].paid);});
test('Warlord compound is the single player-facing checkpoint while the old checkpoint name survives only as a quest trigger',()=>{const c=fresh();c.enter('frontier');const hidden=c.zone().npcs.find(n=>n.id==='checkpoint'),compound=c.zone().npcs.find(n=>n.kind==='mini'&&n.mini==='field-warlord');assert(hidden&&hidden.internalSite);assert(compound&&compound.name==='Warlord checkpoint');assert(!c.visibleNPCs().includes(hidden),'duplicate Occupied checkpoint is hidden from map/world rendering');assert(Math.hypot(hidden.x-compound.x,hidden.y-compound.y)<220,'quest trigger belongs to the same compound');Object.assign(c.hero,{x:hidden.x,y:hidden.y});c.tick(.01);assert(c.s.discovered['frontier:checkpoint'],'approaching the visible compound still fulfills the checkpoint visit');});


test('All 30 quest slots and regional XP/crown budgets remain stable after exploration redesign',()=>{
 const c=fresh(),expected={vale:[260,600],march:[380,1200],highlands:[700,1800],frontier:[1200,2400],crown:[1900,3000]};
 assert.equal(c.questDefs().length,31);
 for(const [region,[crowns,xp]] of Object.entries(expected)){
  const qs=c.questDefs().filter(q=>q.region===region&&!q.tutorial);
  assert.equal(qs.length,6,region+' unchanged quest count');
  assert.equal(qs.reduce((sum,q)=>sum+q.gold,0),crowns,region+' crown budget');
  assert.equal(qs.reduce((sum,q)=>sum+q.xp,0),xp,region+' XP budget');
  for(const q of qs.filter(q=>q.kind==='sites')){
   assert((q.minSites||q.sites.length)<=q.sites.length);
   assert.equal(new Set(q.sites).size,q.sites.length,q.id+' unique discoveries');
   for(const id of q.sites){
    if(['port','minor'].includes(id))continue;
    if(q.id==='quest-5' && c.estateApproaches().some(n=>n.id===id)) continue;
    assert(C.rules.sites[c.regionIndex(q.region)].some(s=>s[0]===id),q.id+' unknown landmark '+id);
   }
  }
 }
});
test('Legacy Greenwood and four regional explorations complete through any three natural discoveries, with automatic once-only rewards and save safety',()=>{
 const ids=['quest-5','quest-11','quest-16','quest-22','quest-28'];
 const experience=c=>c.hero.xp+120*c.hero.level*(c.hero.level-1)/2;
 for(const id of ids){
  let c=fresh();delete c.s.discovered['quests:regional-objectives-v2'];if(id==='quest-5')delete c.s.discovered['greenwood:estate-survey-v2'];let q=c.questDefs().find(q=>q.id===id);
  c.enter(q.region);
  assert(c.accept(id));
  c.zone().enemies.forEach(e=>e.hp=0); // Isolate reward accounting from lethal Dark Crown combat.
  for(const [other,p] of Object.entries(c.s.quests))if(other!==id)Object.assign(p,{done:true,paid:true,active:false});
  const sites=q.sites.filter(id=>!['port','minor'].includes(id)).slice(0,3);
  assert.equal(q.minSites,3,id+' three natural discoveries');
  assert.equal(sites.length,3);
  const beforeGold=c.hero.gold,beforeXp=experience(c);
  for(let i=0;i<sites.length;i++){
   const n=c.zone().npcs.find(n=>n.id===sites[i]);
   assert(n,id+' physical landmark '+sites[i]);
   assert(c.route(c.hero,n).length,id+' reachable landmark '+sites[i]);
   Object.assign(c.hero,{x:n.x,y:n.y});
   c.tick(.01); // Auto-discovery on proximity; no board, quest UI, or Interact call.
   if(i===0){
    assert(!c.s.quests[id].paid,id+' not prematurely rewarded');
    c=C.restore(c.snapshot()); // Discovery survives reload before completion.
    q=c.questDefs().find(q=>q.id===id);
   }
  }
  assert(c.s.quests[id].done&&c.s.quests[id].paid,id+' auto-completes on exploration');
  assert.equal(c.hero.gold,beforeGold+q.gold,id+' correct crowns');
  assert.equal(experience(c),beforeXp+q.xp,id+' correct XP');
  assert(!c.claim(id),id+' cannot double-claim');
  const saved=C.restore(c.snapshot());
  saved.checkQuests();
  assert.equal(saved.hero.gold,c.hero.gold,id+' no repeated payment after reload');
  assert.equal(experience(saved),experience(c),id+' no repeated XP after reload');
 }
});


test('Quest titles express motivations while objectives stay short, explicit and compatible with completion rules',()=>{
 const c=fresh(),quests=c.questDefs(),intended=[
  ["A Teacher Taken", "Defeat Thornfang; free Mira"],
  ["For the Satisfaction of It", "Defeat 5 outdoor enemies in Greenwood"],
  ["First in Line", "Clear Scornfang’s Treasury courtyard and interior guards. Recover both caches"],
  ["An Unfinished Retreat", "Defeat Lifebinder; free Borin"],
  ["A New Pair of Eyes", "Visit Mill bridge and the merchant wagon"],
  ["A Winter Residence", "Visit Gardener Hamlet, the southern footbridge"],
  ["The Island Prisoner", "Defeat Mirejaw; free Sela"],
  ["Unsafe Crossings", "Defeat 6 Reed Beasts outdoors in the Flooded Marches"],
  ["Records at Risk", "Defeat Drowned Keeper; free Neri"],
  ["Hidden Provisions", "Clear the guards and recover 3 caches from Mirejaw’s Treasury."],
  ["Shadows After Sundown", "Visit Lantern Shore at night and defeat 2 Lantern Wraiths"],
  ["Beyond the Main Road", "Find the nesting bank and two other marked sites in the Marches."],
  ["The Tyrant's Grip", "Defeat Ridge Tyrant; free Orin"],
  ["Ore Workers at Risk", "Visit the timber haul crossing and defeat 7 enemies outdoors in Ironroot."],
  ["An Unwilling Hand", "Defeat Stone Colossus; free Dara"],
  ["The Master's Reserve", "Clear the guards and recover 3 caches from Ridge Tyrant’s Treasury."],
  ["Whose Mountain?", "Find the Ogre hearth and two other marked sites in Ironroot."],
  ["Follow the Crowns", "Visit the Stonecross ore vein and the caravan stand."],
  ["Captive at the Front", "Defeat Ashen Warlord; free Lyss"],
  ["An Army Needs Supplies", "Visit the convoy, guarded ravine bridge and occupied checkpoint in any order."],
  ["Wings of War", "Defeat Abyss Dragon; free Eren"],
  ["Roads Still Contested", "Visit the burned forest crossing and defeat 8 enemies outdoors in the Frontier."],
  ["Rebuilding Under Guard", "Reach Burned Hamlet and two other marked sites in the Frontier."],
  ["A Different Kind of Flight", "Visit the passenger landing across the southern bridge."],
  ["The Last Lesson", "Defeat Ash Sentinel; free Tovan"],
  ["Hostile Ground", "Visit the lava ridge bridge and defeat 8 enemies outdoors in Dark Crown."],
  ["A Smith in Chains", "Defeat Cindermaw; free Vera"],
  ["Dreadmaw's Duty", "Clear the guards and recover 3 caches from Cindermaw’s Treasury."],
  ["The Machinery of Rule", "Find the Crown Foundry and two other marked sites in Dark Crown."],
  ["Ready for the Dark Lord", "Free Tovan and Vera and reach the fortress gate."]
 ];
 assert.equal(quests.length,31);
 assert.equal(quests[0].name,'Your First Company');
 assert.equal(quests[0].objective,'Meet the Captain, try Recall squad, then build your first Basic Barracks.');
 for(let i=0;i<intended.length;i++){
  const q=quests[i+1],[name,description]=intended[i];
  assert.equal(q.name,name,'quest '+i+' narrative title');
  assert(q.name.length<=30,'quest '+i+' title is compact');
  assert(!/^(Visit|Defeat|Recover|Discover|Free|Find) /i.test(q.name),'quest '+i+' title is not a repeated instruction');
  assert(q.objective.startsWith(description),'quest '+i+' functional objective');
  assert(q.objective.length<=(['quest-2','quest-5'].includes(q.id)?140:85),'quest '+i+' objective is concise');
  if(q.clear && q.id!=='quest-2')assert(q.objective.endsWith('; clear compound guards'),'field guardian requirement is explicit');
  if(q.minSites)assert(q.anchor && q.sites.includes(q.anchor) && q.objective.includes('two other'),'flexible survey is described accurately');
 }
});


test('Highlands Treasury frontage migrates old saves exactly once without changing ownership or quest progress',()=>{const c=fresh();c.enter('highlands');const previous=c.snapshot(),old=previous.zones.highlands,door=old.npcs.find(n=>n.id==='supply-entrance');delete old.highlandsTreasuryFrontageVersion;Object.assign(door,{x:1920,y:330});const r=C.restore(previous),z=r.zone(),m=z.npcs.find(n=>n.id==='supply-entrance');assert.equal(m.id,'supply-entrance');assert.equal(m.name,C.rules.supplyRooms.find(x=>x.id==='supply-highlands').name);assert(r.distanceToRoad(z,m)>=190);assert(r.route(r.hero,m).length,'Highlands Treasury frontage is truly reachable');assert.equal(z.highlandsTreasuryFrontageVersion,1);const snap=r.snapshot(),again=C.restore(snap);assert.deepEqual(again.snapshot(),snap,'second load never repositions a restored Treasury');assert.equal(again.hero.gold,r.hero.gold);});

console.log(passed+' local quest and expedition scenarios passed.');
