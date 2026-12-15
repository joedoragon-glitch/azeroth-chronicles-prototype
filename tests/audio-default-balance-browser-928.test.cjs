'use strict';
// Real Chromium AudioContext in the current game, isolated scenario fixtures.
// Captures simultaneous pre-master music/bed/effects and post-compressor output.
// No speaker listening, whole campaign playthrough or exact perceptual masking claim.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');
const {defaults} = require('../src/prototype/audio-catalog.js');
const {director} = require('../assets/audio/manifest.json');
const root=path.resolve(__dirname,'..');
const phone=process.env.BALANCE_PROFILE==='phone';
const profile=phone?'phone':'reference';
const prefix='/azeroth-chronicles-prototype/';
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const file=path.resolve(root,decodeURIComponent(url.pathname.slice(prefix.length)));
  if(!url.pathname.startsWith(prefix)||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
    res.writeHead(404);res.end();return;
  }
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
const regions=['vale','march','highlands','frontier','crown'];
const cases=Object.keys(director.places).map(zone=>({name:zone+'/exploration',zone,extra:{}}));
for(const zone of regions) {
  cases.push({name:zone+'/night',zone,extra:{night:true}});
  cases.push({name:zone+'/settlement',zone,extra:{settlement:'refuge'}});
  cases.push({name:zone+'/combat',zone,extra:{engaged:3,nearbyEngaged:3}});
}
cases.push({name:'millhaven/town',zone:'vale',extra:{millhavenTown:true}},
  {name:'vale/estate',zone:'vale',extra:{estateApproach:true}},
  {name:'foundry/menu-bus',zone:'side-crown-foundry',extra:{},mix:'menu'},
  {name:'title',zone:'vale',extra:{started:false,situation:'title'}},
  {name:'defeat',zone:'vale',extra:{gameOver:true,situation:'game-over'}},
  {name:'finale',zone:'vale',extra:{peace:true}});
const bossZones={thorn:'vale',crypt:'crypt',mire:'march',archive:'archive',ridge:'highlands',mine:'mine',warlord:'frontier',abyss:'abyss',citadel:'citadel',cindermaw:'supply-crown',darklord:'citadel'};
for(const family of Object.keys(director.bosses))for(const form of ['normal','true'])
  cases.push({name:'boss/'+family+'/'+form,zone:bossZones[family],extra:{boss:{family,form},engaged:1,nearbyEngaged:1}});
(async()=>{
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    browser=await chromium.launch({headless:true});
    const context=await browser.newContext({viewport:phone?{width:912,height:420}:{width:1280,height:800},isMobile:phone,hasTouch:phone,serviceWorkers:'block'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      localStorage.setItem('azeroth-display-language-v1','en');
      localStorage.setItem('azeroth-pixi-settings-baseline-v1','applied');
      localStorage.setItem('azeroth-renderer-webgl-primary-v1','applied');
      localStorage.setItem('azeroth-renderer-choice-v1','canvas2d');
    });
    await page.goto('http://127.0.0.1:'+server.address().port+prefix+(phone?'phone-game.html':'index.html'));
    await page.waitForFunction(()=>window.Prototype?.audio&&window.Campaign&&!document.querySelector('#startup-update:not([hidden])'),null,{timeout:60000});
    if(await page.locator('#language-welcome').isVisible())await page.locator('#language-welcome [data-language="en"]').click();
    await page.locator('#title-heading').waitFor({state:'visible'});
    await page.locator('#title-heading').click();
    await page.waitForFunction(()=>Prototype.audio.ctx?.state==='running'&&Prototype.audio.recordedScore?.id==='title',null,{timeout:45000});
    const original=await page.evaluate(()=>({...Prototype.audio.settings}));
    assert.equal(original.master,defaults.master,'fresh profile master');
    assert.equal(original.music,defaults.music,'fresh profile music');
    assert.equal(original.ambience,defaults.ambience,'fresh profile ambience');
    const storageBefore=await page.evaluate(()=>localStorage.getItem(PrototypePersistence.profileKey));
    await page.evaluate(({profile,defaults})=>{
      const a=Prototype.audio;
      a.update=()=>{}; // read-only scenario owner, not an earned playthrough
      a.setPaused(false);
      a.setOptimizationMode(false);
      a.setMixProfile(profile);
      a.setSettings({...defaults,muted:false});
    },{profile,defaults});
    const report=[];
    for(const x of cases){
      const selected=await page.evaluate(x=>{
        const a=Prototype.audio,g=new Campaign('normal','paladin',()=>.73);
        g.enter(x.zone);
        if(x.zone==='vale'){
          const east=g.zone().props.find(p=>p.id==='settlement-major-6');
          if(!east)throw Error('Millhaven eastern civic house missing');
          g.hero.x=east.x+390;g.hero.y=east.y;
        }
        const before=JSON.stringify(g.s);
        const s={...a.describe(g,{started:true}),night:false,peace:false,engaged:0,nearbyEngaged:0,boss:null,settlement:null,
          millhavenTown:false,estateApproach:false,situation:'exploration',started:true,gameOver:false,...x.extra};
        if(JSON.stringify(g.s)!==before)throw Error('audio mutated campaign');
        a.setPaused(false);
        a.combatUntil=a.environmentCombatUntil=a.settlementUntil=0;
        a.finaleUntil=x.name==='finale'?a.ctx.currentTime+120:0;
        a.context=s;
        a.updateProduction(s);
        return {zone:s.zone,score:a.productionCue(s)?.id,bed:a.environmentCue(s)?.asset||null};
      },x);
      assert.equal(selected.zone,x.zone,x.name+' entered zone');
      assert(selected.score,x.name+' selected score');
      if(x.name==='millhaven/town')assert.equal(selected.score,'millhaven-chamber');
      if(x.name==='title')assert.equal(selected.score,'title');
      if(x.name==='finale')assert.equal(selected.score,'finale');
      if(x.name==='defeat')assert.equal(selected.score,'defeat');
      if(x.extra.boss)assert.equal(selected.score,director.bosses[x.extra.boss.family].base);
      try{
        await page.waitForFunction(({score,bed})=>{
          const a=Prototype.audio;
          a.updateProduction(a.context);
          return a.ctx?.state==='running'&&a.recordedScore?.id===score&&
            (bed?a.environmentVoice?.id===bed:!a.environmentVoice)&&!a.productionRetry?.pending;
        },selected,{timeout:45000});
      }catch(error){
        console.error('BALANCE_ROUTE_FAILURE',x,selected,await page.evaluate(()=>{const a=Prototype.audio;return {score:a.recordedScore?.id,env:a.environmentVoice?.id,recordingError:a.recordingError,environmentError:a.environmentError,paused:a.paused,ctx:a.ctx?.state,productionRetry:a.productionRetry};}));
        throw error;
      }
      // Keep real transitions and wet tail out of the steady-state windows.
      await page.waitForTimeout(4300);
      const result=await page.evaluate(async({x,defaults})=>{
        const a=Prototype.audio,ctx=a.ctx,delay=ms=>new Promise(r=>setTimeout(r,ms));
        if(x.mix)a.setSceneMix(x.mix); // separate synthetic bus-policy probe
        const nodes={music:a.buses.music,bed:a.buses.ambience,effects:a.buses.effects,output:a.compressor};
        const meters={};
        for(const [key,node] of Object.entries(nodes)){
          const m=ctx.createAnalyser();m.fftSize=4096;m.smoothingTimeConstant=0;
          node.connect(m);meters[key]=m;
        }
        const bands=[[125,500],[500,2000],[2000,8000]];
        const db=(x)=>+(10*Math.log10(Math.max(x,1e-20))).toFixed(2);
        const capture=async(n,ms)=>{
          const acc=Object.fromEntries(Object.keys(meters).map(k=>[k,{sum:0,count:0,peak:0,bands:[0,0,0]}]));
          for(let j=0;j<n;j++){
            await delay(ms);
            for(const [k,m] of Object.entries(meters)){
              const time=new Float32Array(m.fftSize),freq=new Float32Array(m.frequencyBinCount),o=acc[k];
              m.getFloatTimeDomainData(time);m.getFloatFrequencyData(freq);
              for(const v of time){o.sum+=v*v;o.count++;o.peak=Math.max(o.peak,Math.abs(v));}
              const hz=ctx.sampleRate/m.fftSize;
              bands.forEach(([lo,hi],i)=>{for(let b=Math.ceil(lo/hz);b<Math.min(freq.length,Math.ceil(hi/hz));b++)o.bands[i]+=10**(freq[b]/10);});
            }
          }
          return Object.fromEntries(Object.entries(acc).map(([k,o])=>[k,{rmsDb:db(o.sum/o.count),peakDb:db(o.peak*o.peak),bandsDb:o.bands.map(v=>db(v/n))}]));
        };
        const measurements=[];
        try{
          for(const music of [1,.5,.35,.25]){
            a.setSettings({...defaults,music,muted:false});
            await delay(300);
            const v=await capture(24,50);
            measurements.push({music,levels:v,deltaDb:+(v.music.rmsDb-v.bed.rmsDb).toFixed(2),
              bandDeltaDb:v.music.bandsDb.map((z,i)=>+(z-v.bed.bandsDb[i]).toFixed(2))});
          }
          let warning=null;
          if(['vale/exploration','side-crown-foundry/exploration','boss/darklord/true'].includes(x.name)){
            a.setSceneMix('world');
            warning=[];
            for(const music of [1,.5,.35,.25]){
              a.setSettings({...defaults,music,muted:false});
              await delay(800);
              a.effect('warning');
              const duck=a.duckUntil>ctx.currentTime;
              const v=await capture(12,35);
              warning.push({music,duck,levels:v,effectAboveMusicDb:+(v.effects.rmsDb-v.music.rmsDb).toFixed(2)});
            }
          }
          return {measurements,warning,stemTargets:a.recordedScore?.voices.map(v=>({id:v.id,gain:v.targetGain})),bedTarget:a.environmentVoice?.targetGain??null};
        }finally{
          for(const [key,m] of Object.entries(meters)){nodes[key].disconnect(m);m.disconnect();}
          a.setSettings(defaults);
          a.setSceneMix('world');
        }
      },{x,defaults});
      for(const m of result.measurements){
        assert(m.levels.music.rmsDb>-100,x.name+' nonzero live music');
        if(selected.bed)assert(m.levels.bed.rmsDb>-100,x.name+' nonzero live bed');
        assert(m.levels.output.peakDb<0,x.name+' no sampled digital clipping');
      }
      if(result.warning)for(const w of result.warning){
        assert(w.duck,x.name+' native warning duck');
        assert(w.levels.effects.rmsDb>-100,x.name+' warning generated real effect signal');
        assert(w.levels.output.peakDb<0,x.name+' warning no sampled clipping');
      }
      const row={profile,name:x.name,...selected,...result};report.push(row);
      console.log('BALANCE_BROWSER '+JSON.stringify(row));
    }
    assert.equal(await page.evaluate(()=>localStorage.getItem(PrototypePersistence.profileKey)),storageBefore,'isolated measurement must not persist volume overrides');
    await page.evaluate(original=>{const a=Prototype.audio;a.setSettings(original);a.dispose();},original);
    assert.deepEqual(errors,[]);
    const out=path.join(root,'test-artifacts','audio-default-balance-928');
    fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,profile+'.json'),JSON.stringify(report,null,2));
    console.log('BALANCE_BROWSER_SUMMARY '+JSON.stringify({profile,scenes:report.length,warningCases:report.filter(x=>x.warning).length,
      worst35:report.filter(x=>x.bed&&!/combat|boss|menu/.test(x.name)).sort((x,y)=>y.measurements[2].deltaDb-x.measurements[2].deltaDb).slice(0,10).map(x=>({name:x.name,deltaDb:x.measurements[2].deltaDb}))}));
    console.log('PASS native sampled graph signal/clip/duck/persistence checks; short-window spectral ratios are not psychoacoustic or hardware acceptance.');
    await context.close();
  }finally{
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
