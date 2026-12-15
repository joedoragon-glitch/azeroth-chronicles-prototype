'use strict';
// Test-only comparative audit for #928. Real encoded assets + native route policy.
// Integrated source LUFS and independent-stem energy approximation, NOT mixed
// output LUFS or perceived loudness. No runtime or persisted setting is modified.
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const manifest = require('../assets/audio/manifest.json');
const { defaults } = require('../src/prototype/audio-catalog.js');
const { profiles } = require('../src/prototype/audio-mixer.js');
const { audio } = require('./helpers/audio-context.cjs');
const a = audio();
const dir = manifest.director;
const root = path.resolve(__dirname, '..');
const db = g => 20 * Math.log10(g);
const energyDb = values => 10 * Math.log10(values.reduce((n, v) => n + 10 ** (v / 10), 0));
const candidates = [1, .5, .35, .25];
const cache = new Map();
function source(id) {
  if (cache.has(id)) return cache.get(id);
  const entry = manifest.assets[id];
  assert(entry && ['music','ambience'].includes(entry.kind), 'unregistered audio ' + id);
  const file = path.join(root, entry.src.replace(/^\.\//, ''));
  assert(fs.existsSync(file), 'asset absent: ' + file);
  const res = cp.spawnSync('ffmpeg', ['-nostdin','-hide_banner','-nostats','-i',file,
    '-af','loudnorm=I=-23:TP=-2:LRA=11:print_format=json','-f','null','-'],
    { encoding:'utf8', timeout:90000, maxBuffer:4*1024*1024 });
  assert.equal(res.status, 0, id + ': ' + res.stderr.slice(-400));
  const m = res.stderr.match(/"input_i"\s*:\s*"([^"]+)"/);
  const p = res.stderr.match(/"input_tp"\s*:\s*"([^"]+)"/);
  assert(m && p && Number.isFinite(+m[1]) && Number.isFinite(+p[1]), 'invalid measurements: ' + id);
  const v = { lufs:+m[1], truePeak:+p[1] };
  cache.set(id, v);
  return v;
}
const regions = ['vale','march','highlands','frontier','crown'];
const scene = (zone, extra={}) => ({
  zone, region: regions.includes(zone) ? zone : (regions.find(x => zone.includes(x)) || 'vale'),
  interior: regions.includes(zone) ? 'outdoors' : zone.startsWith('supply-') ? 'treasury' : zone.startsWith('side-') ? 'side-dungeon' : 'dungeon',
  night:false, peace:false, settlement:null, engaged:0, nearbyEngaged:0, boss:null,
  started:true, gameOver:false, situation:'exploration', ...extra,
});
const cases = [];
for (const zone of Object.keys(dir.places)) {
  cases.push([zone + '/exploration',scene(zone)]);
  cases.push([zone + '/peace',scene(zone,{peace:true})]);
  if (dir.places[zone].action) cases.push([zone + '/combat',scene(zone,{engaged:3,nearbyEngaged:3})]);
  if (regions.includes(zone)) {
    cases.push([zone + '/night',scene(zone,{night:true})]);
    cases.push([zone + '/settlement',scene(zone,{settlement:'refuge'})]);
  }
}
cases.push(['millhaven/town',scene('vale',{millhavenTown:true})],
  ['vale/estate',scene('vale',{estateApproach:true})],
  ['title',scene('vale',{started:false,situation:'title'})],
  ['defeat',scene('vale',{gameOver:true,situation:'game-over'})],
  ['finale',scene('vale',{peace:true})]);
const bossZones = {thorn:'vale',crypt:'crypt',mire:'march',archive:'archive',ridge:'highlands',mine:'mine',warlord:'frontier',abyss:'abyss',citadel:'citadel',cindermaw:'supply-crown',darklord:'citadel'};
for (const family of Object.keys(dir.bosses)) for (const form of ['normal','true']) {
  assert(bossZones[family], 'unmapped boss fixture: ' + family);
  cases.push(['boss/'+family+'/'+form,scene(bossZones[family],{boss:{family,form},engaged:1,nearbyEngaged:1})]);
}
const report = [];
for (const [name,s] of cases) {
  a.ctx.currentTime += 10;
  a.combatUntil = a.environmentCombatUntil = 0;
  a.finaleUntil = name==='finale' ? a.ctx.currentTime+5 : 0;
  const cue = a.productionCue(s);
  assert(cue && cue.stems.length, name + ' missing score');
  const bed = a.environmentCue(s);
  // Mirror the existing combat gain expression for the SOURCE approximation.
  // Native browser test independently observes the actual stem targets.
  let stems = cue.stems.map(x=>({...x}));
  if (!s.boss && stems.length > 1 && s.nearbyEngaged > 0) {
    const intensity = Math.min(.55,.28+s.nearbyEngaged*.045);
    stems[0].gain *= 1-Math.min(1,intensity/.55)*.65;
    stems[1].gain = intensity;
  }
  stems = stems.filter(x=>x.gain>0);
  assert(stems.length);
  const envGain = bed ? a.environmentGain(bed,s) : 0;
  for (const profile of ['reference','phone']) {
    a.setMixProfile(profile);
    a.setSceneMix(name==='title'?'title':'world');
    const levels = [];
    for (const music of candidates) {
      a.setSettings({...defaults,music,muted:false});
      const master = a.mixLevel('master');
      const musicG = master*a.mixLevel('music');
      const bedG = master*a.mixLevel('ambience')*envGain;
      const musicLUFS=energyDb(stems.map(stem=>source(stem.id).lufs+db(musicG*stem.gain)));
      const bedLUFS=bed ? source(bed.asset).lufs+db(bedG) : null;
      const peakBound=db(stems.reduce((n,stem)=>n+10**(source(stem.id).truePeak/20)*musicG*stem.gain,0) +
        (bed ? 10**(source(bed.asset).truePeak/20)*bedG : 0));
      assert(Number.isFinite(musicLUFS)&&Number.isFinite(peakBound),name);
      if(bed) assert(Number.isFinite(bedLUFS),name);
      levels.push({music, musicLUFS:+musicLUFS.toFixed(2), bedLUFS:bedLUFS===null?null:+bedLUFS.toFixed(2),
        deltaDb:bedLUFS===null?null:+(musicLUFS-bedLUFS).toFixed(2), linearPeakBoundDb:+peakBound.toFixed(2)});
    }
    assert(Math.abs(levels[2].musicLUFS-levels[0].musicLUFS-db(.35))<.02,name+' reduction');
    assert.equal(levels[0].bedLUFS,levels[2].bedLUFS,name+' unchanged bed');
    const row={name,profile,score:cue.id,stems,bed:bed?.asset||null,levels};
    report.push(row);
    console.log('BALANCE_SOURCE '+JSON.stringify(row));
  }
}
const exploration=report.filter(x=>/exploration|night|settlement|town|estate/.test(x.name)&&x.bed);
const worst=exploration.slice().sort((x,y)=>y.levels[2].deltaDb-x.levels[2].deltaDb).slice(0,10)
 .map(x=>({name:x.name,profile:x.profile,deltaDb:x.levels[2].deltaDb}));
console.log('BALANCE_SOURCE_SUMMARY '+JSON.stringify({cases:cases.length,rows:report.length,
  decodedAssets:cache.size,explorationWorst35:worst,
  explorationReview20dB:exploration.filter(x=>x.levels[2].deltaDb>=20).length,
  explorationBedAboveMusic:exploration.filter(x=>x.levels[2].deltaDb<0).length,
  peakBoundAtOrAboveZero:report.filter(x=>x.levels[2].linearPeakBoundDb>=0).map(x=>x.name+'/'+x.profile)}));
console.log('PASS source matrix arithmetic and real decoding; 20 dB is an investigation flag, not a perceptual pass. True-peak sum is an upper bound before compressor/reverb. Output capture remains separate.');
a.dispose();
