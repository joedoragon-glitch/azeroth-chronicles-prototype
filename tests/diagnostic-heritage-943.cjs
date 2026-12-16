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
 const report=[], images=[];
 const names=new Map([...C.data.species.flat().map(row=>[row[0],row[1]]),['wraith','Lantern wraith'],['stalker','Ash stalker']]);
 const defs=[...Object.entries(R.balance.companions.charmHeritage).map(([species,def])=>({species,def,kind:'heritage'})),...Object.entries(R.balance.companions.charmNightNative).map(([species,def])=>({species,def,kind:'native'}))];
 for(const {species,def,kind} of defs){
 g.enter('vale');g.s.party=[];g.s.charmCaptures={};g.s.projectiles=[];g.s.hazards=[];g.s.mercyTime=0;g.s.valeFieldAwakened=true;g.s.time+=100;
 const z=g.zone();z.enemies=[];z.props=[];z.buildings=[];z.nodes=[];z.npcs=[];
 Object.assign(g.hero,{class:'rogue',x:1000,y:1000,order:null,hp:100000,maxHp:100000});
 g.hero.skills[1]=1;
 const role=species==='wraith'||species==='archer'?'archer':'soldier',u=g.unit(role,1000,1000);
 const variant=role==='archer'?R.rangedProfiles[species]?.variant:null;
 const origin={typeId:'enemy:'+species+':'+(role==='archer'?'ranged':'melee'),species,role,typeName:names.get(species)+(variant?' '+variant:''),sourceEnemyId:'enemy-'+(10000+g.s.nextId++),sourceZone:g.zoneId};
 u.charmOrigin={...origin};u.name=origin.typeName;u.damage=R.balance.companions.charmed[species][role==='archer'?'ranged':'melee'].damage;u.maxHp=g.companionMaxHp(u);u.hp=u.maxHp;
 g.s.party.push(u);g.s.charmCaptures[u.id]={...origin};
 if(!g.isCharmedCompanion(u))throw Error('Invalid capture ledger '+species);
 const e=g.makeEnemy({species:'goblin',name:'Heritage fixture',hp:10000,level:1,damage:1,gold:0,xp:0},{x:1070,y:1000});
 e.aggro=false;e.returning=false;z.enemies.push(e);g.engage(e,true);e.hp=e.maxHp=10000;g.effects=[];r.update(10);
 if(!g.charmedSpeciesSpecial(u,e,def,kind))throw Error('Cast refused '+species+'/'+kind);
 const event=g.effects.find(f=>f.type==='charmHeritage');
 if(!event||event.hitCount<1||e.hp>=10000)throw Error('No lawful contact '+species+'/'+kind);
 r.queue(g.effects.splice(0));r.update(0.1);const before=JSON.stringify(g.snapshot());r.draw();
 if(JSON.stringify(g.snapshot())!==before)throw Error('Render mutated state '+species);
 images.push({name:species+'-'+kind,url:document.querySelector('canvas').toDataURL('image/png')});
 report.push({species,kind,name:def.name,shape:event.shape,hitCount:event.hitCount,release:[event.releaseX,event.releaseY],center:[event.x,event.y],angle:event.angle});
 }
 return {report,images};
 });
 assert.equal(results.report.length,14);assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,viewport.width+'-receipts.json'),JSON.stringify(results.report,null,2));
 for(const f of results.images)fs.writeFileSync(path.join(out,viewport.width+'-'+f.name+'.png'),Buffer.from(f.url.split(',')[1],'base64'));
 console.log('PASS '+viewport.width+'px: all 14 real heritage/native releases and browser draws');
 await page.close();
 }
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
