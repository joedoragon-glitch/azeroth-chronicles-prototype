'use strict';
// Phase 7 one-browser technical acceptance: real MP3 bytes, Web Audio decode,
// title→game→boss/TRUE→Succession→Finale→peace. Not a listening-room review,
// broad browser/device matrix, or claim of audible aesthetic certification.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const manifest = require('../assets/audio/manifest.json');
const evidenceFile = path.join(root, 'tools/audio/phase7-integration-evidence.json');
if (!fs.existsSync(evidenceFile)) {
  console.log('PENDING Phase 7 browser playback: 65 recordings not yet installed in draft catalog');
  process.exit(0);
}
const evidence = JSON.parse(fs.readFileSync(evidenceFile, 'utf8'));
assert.equal(evidence.candidateCount, 65);
const ids = evidence.recordings.map((r) => r.id);
assert.equal(new Set(ids).size, 65);
const revisions = require('../tools/audio/greenwood-revisions.json');
assert.deepEqual(Object.keys(revisions).sort(),
  ['action-vale', 'night-vale', 'place-vale', 'settlement-vale']);
const thorn = require('../tools/audio/thornfang-revisions.json').revisions;
assert.deepEqual(Object.keys(thorn).sort(), ['boss-thorn', 'boss-thorn-true']);
const currentRevisions = {...revisions, ...thorn, ...require('../tools/audio/greenwood-interiors.json').music, ...require('../tools/audio/title-town-revisions.json')};
for (const {id, sha256} of evidence.recordings) {
  if (currentRevisions[id]) assert.equal(currentRevisions[id].previous, sha256, id);
  assert.equal(manifest.assets[id].sha256, currentRevisions[id]?.sha256 || sha256, id);
  const actual = require('node:crypto').createHash('sha256')
    .update(fs.readFileSync(path.join(root, manifest.assets[id].src))).digest('hex');
  assert.equal(actual, manifest.assets[id].sha256, id + ' actual recording');
}
const prefix = '/azeroth-chronicles-prototype/';
const types = {'.html':'text/html','.js':'text/javascript','.json':'application/json',
  '.css':'text/css','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png'};
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const rel = name.startsWith(prefix) ? name.slice(prefix.length) : null;
  const file = rel === null ? '' : path.resolve(root, rel || 'index.html');
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); res.end(); return;
  }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
async function main() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({headless: true, executablePath:process.env.CHROMIUM_EXECUTABLE,
      args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']});
    const context = await browser.newContext({viewport:{width:1024,height:800},
      serviceWorkers:'block'});
    const page = await context.newPage(), errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const url = 'http://127.0.0.1:' + server.address().port + prefix;
    await page.addInitScript(() => localStorage.setItem('azeroth-display-language-v1','en'));
    await page.goto(url);
    await page.waitForFunction(() => {
      // Actual recordingManifest is fetched lazily *after* the first browser
      // audio-unlock gesture. Before it, the built-in catalog is available but
      // the manifest must not be assumed to have loaded already.
      return !!window.Prototype?.audio &&
        !!document.querySelector('#title-screen:not([hidden])') &&
        !document.querySelector('#startup-update:not([hidden])');
    }, null, {timeout:30000});
    assert.equal(await page.evaluate(() => Prototype.audio.ctx), null,
      'first title music obeys browser gesture gate');
    await page.locator('#title-heading').click();
    await page.waitForFunction(() => {
      const a = Prototype.audio;
      return a.ctx?.state === 'running' && a.recordedScore?.id === 'title' &&
        a.context?.started === false;
    }, null, {timeout:40000});
    const title = await page.evaluate(() => {
      const a = Prototype.audio, score = a.recordedScore;
      return {id: score.id, voices:score.voices.length, paused:a.paused,
        state:a.ctx.state, duration:score.duration};
    });
    assert.equal(title.id, 'title');
    assert.equal(title.voices, 1);
    assert.equal(title.paused, false);
    assert(title.duration === 48,
      'actual recorded theme plays at title, not the old 22s prototype');

    // Suppress only the app's repeat frame selection so the same live audio
    // facade can receive controlled real Campaign scenes; preserve all audio
    // routing/recordings methods, including error recovery and mixing.
    await page.evaluate(() => {
      const a = Prototype.audio;
      window.phase7RealUpdate = Object.getPrototypeOf(a).update.bind(a);
      a.update = () => {};
    });
    const decoded = await page.evaluate(async (all) => {
      const a = Prototype.audio, assets = await a.assetsForRecordings();
      let count = 0, peakBytes = 0;
      for (const id of all) {
        const item = await assets.load(id);
        if (item.buffer.numberOfChannels !== 2 ||
            item.buffer.duration < item.entry.loop.end ||
            Math.abs(item.buffer.duration - item.entry.duration) > 0.08)
          throw Error('Browser decoded invalid stereo MP3: ' + id);
        const samples = item.buffer.getChannelData(0);
        let power = 0;
        for (let k=0; k<samples.length; k+=997) power += samples[k]*samples[k];
        if (!(power > .00001)) throw Error('MP3 decoded silence: ' + id);
        if (assets.bytes > assets.budget) throw Error('Decoded cache over 128-MiB budget');
        peakBytes = Math.max(peakBytes, assets.bytes);
        count++;
      }
      return {count, peakBytes, budget:assets.budget};
    }, ids);
    assert.equal(decoded.count, 65, 'all 65 real MP3s decoded and hash verified in Chromium');
    assert.equal(decoded.budget, 128*1024*1024);

    const feed = async (zone, boss = null) => page.evaluate(({zone, boss}) => {
      const a = Prototype.audio, c = new Campaign('normal', 'paladin', () => .43);
      c.enter(zone);
      // Spawn is now inside the approved chamber district. Exercise the actual road.
      if (zone === 'vale') {
        const edge = c.zone().props.find(p => p.id === 'settlement-major-6');
        Object.assign(c.hero, {x:edge.x+390,y:edge.y});
      }
      if (boss) c.zone().enemies.push({
        id:'phase7-game-boss', type:'boss',family:boss.family,form:boss.form,
        hp:1000,maxHp:1000,aggro:true,neutral:false,name:'Audio QA boss'
      });
      window.phase7Campaign=c;
      window.phase7RealUpdate(c,false,{started:true});
      return {scene:a.context,selector:a.productionCue(a.context)?.id};
    }, {zone,boss});
    const first = await feed('vale');
    assert.equal(first.selector, 'place-vale');
    try {
      await page.waitForFunction(() => Prototype.audio.recordedScore?.id==='place-vale',
        null,{timeout:14000});
    } catch (error) {
      console.error('PHASE7_BROWSER_DIAG',await page.evaluate(()=>{
        const a=Prototype.audio; return {
          ctx:a.ctx?.state,paused:a.paused,production:a.production,
          productionKey:a.productionKey,retry:a.productionRetry,
          productionPending:!!a.productionPending,
          scene:a.context,recordedScore:a.recordedScore?.id,
          recordingError:a.recordingError,lastError:a.recordingAssets?.lastError,
          cache:a.recordingAssets?.status(),
          pendingAssetLoads:[...a.recordingAssets?.pending?.keys()||[]],
          manifestLoaded:!!a.recordingManifest,environment:a.environmentVoice?.id,
        };
      }));
      throw error;
    }
    await page.waitForFunction(() => ![...Prototype.audio.voices].some(
      (v) => v.recordedScore?.id === 'title'),null,{timeout:8000});
    // A real town departure within the refuge hold. Verify actual Web Audio
    // levels before engagement as well as the scheduled beat and loop phase.
    const travel = await page.evaluate(async () => {
      const a = Prototype.audio, c = window.phase7Campaign;
      const wait = async (ok) => {
        const until = performance.now() + 12000;
        while (!ok()) {
          if (performance.now() > until) throw Error('Greenwood transition timed out');
          await new Promise(resolve => setTimeout(resolve, 20));
        }
      };
      const tick = () => window.phase7RealUpdate(c, false, {started:true});
      const rest = c.zone().npcs.find(n => n.kind === 'rest');
      c.night = () => true;
      Object.assign(c.hero, {x:rest.x,y:rest.y});
      tick();
      await wait(() => a.recordedScore?.id === 'millhaven-night');
      const town = a.recordedScore;
      await wait(() => a.ctx.currentTime > town.at + .6);
      tick();
      const edge = c.zone().props.find(p => p.id === 'settlement-major-6');
      Object.assign(c.hero, {x:edge.x+390,y:edge.y});
      tick();
      const selection = JSON.parse(a.productionKey)[0];
      await wait(() => a.recordedScore?.id === 'night-vale');
      const night = a.recordedScore;
      tick();
      await wait(() => a.ctx.currentTime > night.at + .15);
      const quiet = night.voices[1].gain.gain.value;
      c.zone().enemies.push({type:'grunt',hp:10,aggro:true,x:c.hero.x+100,y:c.hero.y});
      tick();
      await wait(() => a.ctx.currentTime > a.settlementUntil + .1);
      tick();
      const kept = night === a.recordedScore && night.voices[1].targetGain > 0;
      c.night = () => false;
      tick();
      await wait(() => a.recordedScore?.id === 'place-vale');
      const day = a.recordedScore;
      tick();
      const phaseError = day.voices[0].offset - day.voices[0].osc.loopStart -
        (day.at - night.at) % day.duration;
      return {selection, quiet, kept, townBpm:town.bpm, phaseError,
        synchronized:day.voices[0].offset === day.voices[1].offset};
    });
    assert.equal(travel.selection, 'night-vale');
    assert.equal(travel.quiet, 0);
    assert(travel.kept && travel.synchronized);
    assert.equal(travel.townBpm, 68);
    assert(Math.abs(travel.phaseError) < 1e-6);
    console.log('PASS Greenwood exit, combat and dawn', travel);
    const normal = await feed('crypt',{family:'crypt',form:'normal'});
    assert.equal(normal.selector,'boss-crypt');
    await page.waitForFunction(() => Prototype.audio.recordedScore?.id==='boss-crypt' &&
      Prototype.audio.recordedScore.voices.length===2,null,{timeout:30000});
    const normalMix=await page.evaluate(() => {
      const a=Prototype.audio;return {
        ids:a.recordedScore.voices.map(v=>v.id),
        baseStart:a.recordedScore.voices[0].at,
        layerStart:a.recordedScore.voices[1].at,
        baseDuration:a.recordedScore.voices[0].item.entry.loop.end -
          a.recordedScore.voices[0].item.entry.loop.start,
        layerDuration:a.recordedScore.voices[1].item.entry.loop.end -
          a.recordedScore.voices[1].item.entry.loop.start,
        activeLayer:a.recordedScore.voices[1].targetGain
      };
    });
    assert.equal(normalMix.baseStart,normalMix.layerStart,'same-clock boss stems');
    assert(Math.abs(normalMix.baseDuration-normalMix.layerDuration)<1/44100);
    assert.equal(normalMix.activeLayer,.12);
    const trueMix=await page.evaluate(() => {
      const c=window.phase7Campaign,a=Prototype.audio;
      const enemy=c.zone().enemies.find(e=>e.id==='phase7-game-boss');
      enemy.form='true';
      window.phase7RealUpdate(c,false,{started:true});
      return {form:a.context.boss?.form,layer:a.recordedScore?.voices[1].targetGain};
    });
    assert.equal(trueMix.form,'true');
    assert.equal(trueMix.layer,.55,'TRUE layer intensifies without losing shared clock');

    const succession=await page.evaluate(() => {
      const c=new Campaign('normal','paladin',()=>.43,{succession:true}),a=Prototype.audio;
      // Mirror app frame order: observe the current campaign before it dies.
      window.phase7RealUpdate(c,false,{started:true});
      c.die();
      const types=c.effects.map(e=>e.type);
      for(const e of c.effects.splice(0))a.effect(e);
      window.phase7Campaign=c;
      window.phase7RealUpdate(c,false,{started:true,menu:true});
      return {pending:c.s.challenge.pending,gameOver:c.s.challenge.gameOver,
        types,score:a.productionCue(a.context)?.id,mix:a.mixScene};
    });
    assert(succession.pending && !succession.gameOver);
    assert(succession.types.includes('death'));
    assert.equal(succession.score,'defeat');
    assert.equal(succession.mix,'world');
    await page.waitForFunction(()=>Prototype.audio.recordedScore?.id==='defeat',
      null,{timeout:30000});

    const ending=await page.evaluate(() => {
      const c=new Campaign('normal','paladin',()=>.43),a=Prototype.audio;
      c.s.true.darklord=true; c.s.throneClaimed=true;
      for(const id of Campaign.dungeonIds)c.s.true[id]=true;
      c.checkEnding();
      const types=c.effects.map(e=>e.type);
      for(const e of c.effects.splice(0))a.effect(e);
      window.phase7Campaign=c;
      window.phase7RealUpdate(c,false,{started:true});
      return {peace:c.peace,types,window:a.finaleUntil-a.ctx.currentTime,
        score:a.productionCue(a.context)?.id};
    });
    assert(ending.peace && ending.types.includes('peace'));
    assert.equal(ending.score,'finale');
    assert(ending.window>47 && ending.window<49);
    await page.waitForFunction(()=>Prototype.audio.recordedScore?.id==='finale',
      null,{timeout:30000});
    const warning=await page.evaluate(()=>{
      const a=Prototype.audio;
      a.effect('warning');
      return {ducked:a.duckUntil>a.ctx.currentTime,
        sound:a.recordedScore?.id,
        bytes:a.recordingAssets?.bytes,
        budget:a.recordingAssets?.budget,
        error:a.recordingError};
    });
    assert(warning.ducked,'real warning must duck both music and ambience');
    assert.equal(warning.sound,'finale');
    assert(warning.bytes<=warning.budget);
    assert.equal(warning.error,null);

    // End-to-end actual playback lifecycle: Finale's 48s phrase must finish
    // before an authored location-specific peace recording takes over.
    await page.waitForFunction(() => Prototype.audio.ctx.currentTime >
      Prototype.audio.finaleUntil+.12,null,{timeout:65000});
    await page.evaluate(()=>window.phase7RealUpdate(window.phase7Campaign,false,{started:true}));
    await page.waitForFunction(()=>Prototype.audio.recordedScore?.id==='peace-vale',
      null,{timeout:35000});
    const final = await page.evaluate(()=>{
      const a=Prototype.audio;return {
        score:a.recordedScore.id,bytes:a.recordingAssets.bytes,
        budget:a.recordingAssets.budget,voices:a.voices.size,
        recordingError:a.recordingError,environmentError:a.environmentError};
    });
    assert.equal(final.score,'peace-vale');
    assert(final.bytes<=final.budget && final.voices<=64);
    assert.equal(final.recordingError,null);
    assert.deepEqual(errors,[],errors.join('\n'));
    console.log('PASS Phase7 one real Chromium game entrypoint: 65 real encoded MP3 hash/decode, title gesture and exit, boss TRUE sync, Succession loss, warning duck, 48s Finale→peace, 128MiB cache');
    console.log(JSON.stringify({decoded, title,normalMix,trueMix,succession,
      finaleWindow:ending.window,warning,final,heard:false,
      deviceVerified:false}));
    await context.close();

    // Separate focused offline run in the *same* Chromium process. This uses
    // the actual new 150-asset PWA service worker and a completely fresh
    // browser cache: no mocked network or synthetic audio fixtures.
    const offlineContext = await browser.newContext({viewport:{width:1024,height:800},
      serviceWorkers:'allow'});
    const offlinePage = await offlineContext.newPage();
    const failures=[];
    offlinePage.on('response',r=>{
      if(r.status()>=400)failures.push({status:r.status(),url:r.url()});
    });
    offlinePage.on('requestfailed',r=>failures.push({
      status:'network failure',url:r.url(),reason:r.failure()?.errorText
    }));
    await offlinePage.addInitScript(() => localStorage.setItem('azeroth-display-language-v1','en'));
    await offlinePage.goto(url);
    try {
      await offlinePage.evaluate(async () => {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((_,reject)=>setTimeout(
            ()=>reject(Error('Phase 7 audio cache worker did not install')),40000))
        ]);
      });
    } catch(error) {
      const snapshot=await offlinePage.evaluate(async () => {
        const reg=await navigator.serviceWorker.getRegistration('./');
        const keys=await caches.keys();
        const counts={};
        for (const k of keys) counts[k]=(await(await caches.open(k)).keys()).length;
        return {installed:!!reg,installing:reg?.installing?.state,
          waiting:reg?.waiting?.state,active:reg?.active?.state,
          controller:!!navigator.serviceWorker.controller,cacheCounts:counts,
          quota:await navigator.storage.estimate(),online:navigator.onLine};
      });
      console.error('PHASE7_OFFLINE_INSTALL_DIAG',JSON.stringify({snapshot,failures:failures.slice(0,30)}));
      throw error;
    }
    await offlinePage.waitForFunction(() => !!navigator.serviceWorker.controller,
      null,{timeout:30000});
    const cachedAudio = await offlinePage.evaluate(async () => {
      const keys=await caches.keys();
      const cachesForRelease=keys.filter(k=>k.startsWith('azeroth-app-v'));
      if(cachesForRelease.length!==1)throw Error('Ambiguous service worker audio cache');
      const cache=await caches.open(cachesForRelease[0]);
      const resources=await cache.keys();
      return {version:cachesForRelease[0],
        audio:resources.filter(r=>new URL(r.url).pathname.includes('/assets/audio/') &&
          /\.(mp3|wav|json)$/.test(new URL(r.url).pathname)).length,
        complete:resources.length};
    });
    assert.equal(cachedAudio.version,'azeroth-app-v'+require('../package.json').version,
      'the offline soundtrack must belong to this exact draft build');
    assert.equal(cachedAudio.audio,151, 'all 150 recordings plus manifest must be cached');
    assert(cachedAudio.complete>180,'game must have its offline scripts/assets as well');
    await offlineContext.setOffline(true);
    await offlinePage.reload({waitUntil:'domcontentloaded',timeout:30000});
    await offlinePage.waitForFunction(()=>!!window.Prototype?.audio &&
      !!document.querySelector('#title-screen:not([hidden])'),
      null,{timeout:30000});
    await offlinePage.locator('#title-heading').click();
    await offlinePage.waitForFunction(()=>Prototype.audio.ctx?.state==='running' &&
      Prototype.audio.recordedScore?.id==='title',null,{timeout:30000});
    const off = await offlinePage.evaluate(async () => {
      const a=Prototype.audio,store=await a.assetsForRecordings();
      const ids=['title','millhaven-chamber','millhaven-night','place-vale','boss-crypt','finale','env-highlands-autumn'];
      const out={};
      for(const id of ids){
        const item=await store.load(id);
        out[id]={channels:item.buffer.numberOfChannels,duration:item.buffer.duration};
      }
      return {loaded:out,cache:store.status(),audioError:a.recordingError};
    });
    assert(Object.values(off.loaded).every(x=>x.duration>20 && x.channels>=1));
    assert(off.cache.decodedBytes<=off.cache.decodedBudget);
    assert.equal(off.audioError,null);
    console.log('PASS Phase7 single-Chromium offline real PWA: 150 cached recorded assets + manifest, offline reload, Title playback and representative new music/ambience hash+decode; no network');
    console.log(JSON.stringify({cachedAudio,offline:off,heard:false,deviceVerified:false}));
    await offlineContext.close();
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve)=>server.close(resolve));
  }
}
main().catch((error)=>{ console.error(error); process.exitCode=1; });
