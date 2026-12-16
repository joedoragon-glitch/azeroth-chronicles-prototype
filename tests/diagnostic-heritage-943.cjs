'use strict';
const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), assert=require('node:assert/strict');
const pw=require('playwright'), root=path.resolve(__dirname,'..'), out=path.join(root,'test-results/charm-heritage-943');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const server=http.createServer((req,res)=>{
 const file=path.resolve(root,decodeURIComponent(req.url.split('?')[0]).replace(/^\//,'')||'index.html');
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png'}[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await pw.chromium.launch({headless:true});
 for(const viewport of [{width:1280,height:800},{width:375,height:812}]){
 const page=await browser.newPage({viewport,hasTouch:viewport.width===375,isMobile:viewport.width===375});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/?experience='+(viewport.width===375?'phone':'desktop'));
 await page.waitForFunction(()=>!!window.Prototype);
 await require('./helpers/language-browser.cjs').selectEnglish(page);
 await page.keyboard.press('f');await page.keyboard.press('f');
 await page.waitForFunction(()=>document.querySelector('#modal').hidden);
 await page.evaluate(()=>{Prototype.closeMenu();Prototype.game.tick=()=>{};window.requestAnimationFrame=()=>0;});
 const results=await page.evaluate(()=>{
 const g=Prototype.game,r=Prototype.renderer,C=g.constructor,R=C.rules;
 const report=[], images=[], basicReport=[], failures=[];
 const capture=(name)=>images.push({name,url:document.querySelector('canvas').toDataURL('image/png')});
 const prepare=(cls,dx,dy)=>{
   g.enter('vale');g.s.party=[];g.s.charmCaptures={};g.s.projectiles=[];g.s.hazards=[];g.s.mercyTime=0;g.s.valeFieldAwakened=true;g.s.time+=100;
   const z=g.zone();z.enemies=[];z.props=[];z.buildings=[];z.nodes=[];z.npcs=[];
   Object.assign(g.hero,{class:cls,x:1000,y:1000,order:null,hp:100000,maxHp:100000,immune:0,mp:10000,maxMp:10000,basicCd:0});
   g.line=()=>true;g.rangedLine=()=>true;
   const e=g.makeEnemy({species:'goblin',name:'Melee fixture',hp:10000,level:1,damage:8,gold:0,xp:0},{x:1000+dx,y:1000+dy});
   e.aggro=false;e.returning=false;z.enemies.push(e);
   g.damage(e,1,'hero');g.engage(e,true);e.hp=e.maxHp=10000;
   g.effects=[];r.update(10);g.s.skillBlockRngState=0x12345678;
   return e;
 };
 for(const [kind,dx,dy] of [['paladin',120,0],['paladin',0,-120],['paladin',80,80],['enemy',70,0],['enemy',0,-70],['soldier',70,0],['pet',70,0]]){
   const label='melee-'+kind+'-'+dx+'-'+dy;
   try {
    const e=prepare('paladin',dx,dy);const hp=kind==='enemy'?g.hero.hp:e.hp;
    let accepted=true;
    if(kind==='paladin') accepted=g.cast(1,e.id,false,null,true);
    else if(kind==='enemy') g.enemyStartBasic(e,g.hero,false);
    else {g.s.true.thorn=g.s.normal.thorn=true;const u=g.unit(kind,1000,1000,kind==='pet'?'thorn':null);g.s.party=[u];Object.assign(g.hero,{x:1240,y:1150});accepted=kind==='soldier'?g.companionCoverAttack(u,e,true):g.petDefensiveCounter(u,e);}
    const events=g.effects.slice();
    if(!accepted||!events.some(f=>f.type==='swing'||f.type==='meleeReachCue'||f.type==='heroSkillCast'))throw Error('No committed release');
    r.queue(g.effects.splice(0));r.draw();capture(label+'-release');
    for(const [i,dt] of [0.03,0.03,0.06,0.08,0.09].entries()){r.update(dt);r.draw();capture(label+'-phase-'+i);}
    basicReport.push({label,accepted,events:events.filter(f=>['swing','meleeReachCue','heroSkillCast','melee'].includes(f.type)),targetHpDelta:kind==='enemy'?hp-g.hero.hp:hp-e.hp});
   }catch(e){failures.push(label+': '+String(e));}
 }
 // Additional owner-directed visual scenarios. Real native combat resolvers,
 // multiple phase captures, no substitute drawn attack or mock damage.
 const extraReport=[];
 const frames=(label)=>{
   r.queue(g.effects.splice(0));r.draw();capture(label+'-release');
   for(const [i,dt] of [0.03,0.03,0.06,0.08,0.09].entries()){r.update(dt);r.draw();capture(label+'-phase-'+i);}
 };
 function attempt(label,fn){
   try{const receipt=fn();extraReport.push({label,...receipt});}
   catch(e){failures.push(label+': '+String(e));}
 }
 attempt('paladin-combo',()=>{
   const e=prepare('paladin',85,0);const side=g.makeEnemy({species:'goblin',name:'Side target',hp:10000,level:1,damage:1,gold:0,xp:0},{x:1100,y:1025});
   g.zone().enemies.push(side);g.damage(side,1,'hero');g.engage(side,true);side.hp=side.maxHp=10000;
   const combos=[];
   for(let step=1;step<=3;step++){
     g.hero.basicCd=0;g.s.time+=1;g.effects=[];r.update(10);
     if(!g.cast(1,e.id,false,null,true))throw Error('Basic '+step+' refused');
     const swing=g.effects.find(f=>f.type==='swing');
     if(swing?.combo!==step)throw Error('Incorrect combo step '+step);
     const finish=g.effects.find(f=>f.type==='basicComboFinisher');
     if(step===3&&!finish)throw Error('No third-hit finisher');
     combos.push({step,finish:!!finish});frames('paladin-combo-'+step);
   }
   if(side.hp>=10000)throw Error('No secondary hit');
   return {combos};
 });
 attempt('paladin-radiant-cross',()=>{
   const e=prepare('paladin',100,0);g.s.skillBlockRngState=0x12345678;
   g.hero.cd[0]=0;
   if(!g.cast(1,e.id,true))throw Error('Charged Radiant Cross refused');
   const f=g.effects.find(x=>x.type==='heroSkillArea'&&x.effect==='radiant-cross');
   if(!f)throw Error('No real cross release');
   frames('paladin-radiant-cross');return {arms:f.arms,hits:f.hits};
 });
 for(const role of ['soldier','archer'])for(const skill of role==='archer'?[0,1,2]:[1,2]){
   const label=role+'-skill-'+skill;
   attempt(label,()=>{
     const e=prepare('paladin',role==='soldier'?70:180,0),u=g.unit(role,1000,1000);
     g.s.party=[u];g.hero.skills[1]=1;g.s.skillBlockRngState=0x12345678;
     Object.assign(g.hero,{x:1240,y:1150});
     const ok=skill===0?g.companionCoverAttack(u,e,true):skill===1?g.companionUseFirstSkill(u,e):g.resolveCompanionSecondSkill(u,e);
     if(!ok)throw Error('Skill refused');
     const events=g.effects.map(f=>f.type),shots=g.s.projectiles.length;
     if(role==='archer'){
       if(shots!==(skill===1?3:1))throw Error('Unexpected physical projectile count '+shots);
       r.queue(g.effects.splice(0));r.draw();capture(label+'-release');
       for(let i=0;i<6;i++){g.updateProjectiles(0.055);r.queue(g.effects.splice(0));r.update(0.055);r.draw();capture(label+'-flight-'+i);}
     }else frames(label);
     return {events,shots};
   });
 }
 const names=new Map([...C.data.species.flat().map(row=>[row[0],row[1]]),['wraith','Lantern wraith'],['stalker','Ash stalker']]);
 const defs=[...Object.entries(R.balance.companions.charmHeritage).map(([species,def])=>({species,def,kind:'heritage'})),...Object.entries(R.balance.companions.charmNightNative).map(([species,def])=>({species,def,kind:'native'}))];
 for(const {species,def,kind} of defs){
 try {
 g.enter('vale');g.s.party=[];g.s.charmCaptures={};g.s.projectiles=[];g.s.hazards=[];g.s.mercyTime=0;g.s.valeFieldAwakened=true;g.s.time+=100;
 const z=g.zone();z.enemies=[];z.props=[];z.buildings=[];z.nodes=[];z.npcs=[];
 Object.assign(g.hero,{class:'rogue',x:1000,y:1000,order:null,hp:100000,maxHp:100000});
 g.hero.skills[1]=1;
 const role=species==='wraith'||species==='archer'?'archer':'soldier',u=g.unit(role,1000,1000);
 const variant=role==='archer'?R.rangedProfiles[species]?.variant:null;
 const origin={typeId:'enemy:'+species+':'+(role==='archer'?'ranged':'melee'),species,role,typeName:names.get(species)+(variant?' '+variant:''),sourceEnemyId:'enemy-'+(10000+g.s.nextId++),sourceZone:g.zoneId};
 u.charmOrigin={...origin};u.name=origin.typeName;u.damage=R.balance.companions.charmed[species][role==='archer'?'ranged':'melee'].damage;u.maxHp=g.companionMaxHp(u);u.hp=u.maxHp;
 g.s.party.push(u);g.s.charmCaptures[u.id]={...origin};Object.assign(g.hero,{x:1240,y:1150});r.update(10);
 if(!g.isCharmedCompanion(u))throw Error('Invalid capture ledger '+species);
 const e=g.makeEnemy({species:'goblin',name:'Heritage fixture',hp:10000,level:1,damage:1,gold:0,xp:0},{x:1070,y:1000});
 e.aggro=false;e.returning=false;z.enemies.push(e);g.damage(e,1,'hero');g.engage(e,true);e.hp=e.maxHp=10000;g.effects=[];r.update(10);
 // Deterministic real skill-block stream (not a bypass): high first roll.
 g.s.skillBlockRngState=0x12345678;
 if(!g.charmedSpeciesSpecial(u,e,def,kind))throw Error('Cast refused '+species+'/'+kind);
 const event=g.effects.find(f=>f.type==='charmHeritage');
 if(!event||event.hitCount<1||e.hp>=10000)throw Error('No lawful contact '+species+'/'+kind+'; events='+JSON.stringify(g.effects.map(f=>f.type))+'; hp='+e.hp);
 r.queue(g.effects.splice(0));r.update(0.1);const before=JSON.stringify(g.snapshot());r.draw();
 if(JSON.stringify(g.snapshot())!==before)throw Error('Render mutated state '+species);
 capture(species+'-'+kind+'-early');
 r.update(0.12);r.draw();capture(species+'-'+kind+'-late');
 report.push({species,kind,name:def.name,shape:event.shape,hitCount:event.hitCount,release:[event.releaseX,event.releaseY],center:[event.x,event.y],angle:event.angle});
 }catch(e){failures.push(species+'/'+kind+': '+String(e));}
 }
 return {report,images,basicReport,extraReport,failures};
 });
 fs.writeFileSync(path.join(out,viewport.width+'-receipts.json'),JSON.stringify({revision:process.env.CANDIDATE_SHA,elapsedMs:{phase:[30,60,120,200,290],flight:[55,110,165,220,275,330],heritage:[100,220]},heritage:results.report,melee:results.basicReport,extra:results.extraReport,failures:results.failures,pageErrors:errors},null,2));
 for(const f of results.images)fs.writeFileSync(path.join(out,viewport.width+'-'+f.name+'.png'),Buffer.from(f.url.split(',')[1],'base64'));
 console.log('CAPTURES '+viewport.width+'px: '+results.report.length+'/14 real heritage/native releases, '+results.basicReport.length+'/7 melee scenarios, '+results.extraReport.length+'/7 combo, Cross and troop scenarios');
 if(results.failures.length||errors.length){console.error(JSON.stringify({failures:results.failures,pageErrors:errors}));process.exitCode=1;}
 if(results.report.length!==14||results.basicReport.length!==7||results.extraReport.length!==7)process.exitCode=1;
 await page.close();
 }
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
