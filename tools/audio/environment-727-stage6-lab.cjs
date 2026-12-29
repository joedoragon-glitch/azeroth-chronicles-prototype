'use strict';
// #727 permanent source-locked game and independent Sound Library promotion QA.
// Historic A/B masters are registered already; NEVER modify a playable file
// in this test. This script writes only its disposable evidence report.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),
  assert=require('node:assert/strict'),cp=require('node:child_process');
const ROOT=path.resolve(__dirname,'../..'),read=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const live=read('assets/audio/manifest.json'),map=read('tools/audio/environment-727-production-routing.json');
const receipt=read('tools/audio/greenwood-interiors.json');
const joint=receipt.environment;
const routes=Object.fromEntries(Object.entries(joint).map(([id,r])=>[r.rule,id]));
const ledgers=[
 ['outdoors-day','environment-727-outdoor-studies.json','encodedPreviews'],
 ['outdoors-night-crown','environment-727-outdoor-expansion.json','encodedPreviewEvidence'],
 ['dungeons','environment-727-dungeon-studies.json','encodedPreviewEvidence'],
 ['side-interiors','environment-727-side-interiors.json','encodedPreviewEvidence'],
 ['treasuries','environment-727-treasury-studies.json','encodedPreviewEvidence']
];
const studies=[];
for(const [stage,file,key] of ledgers){
 const ledger=read('tools/audio/'+file),output=ledger[key]?.outputs;
 assert.equal(output?.length,ledger.studies.length,'Incomplete archival source ledger '+file);
 for(const s of ledger.studies){
  const proof=output.find(v=>v.id===s.id);
  const asset=live.assets[s.id],fileName=s.id+'.mp3';
  assert(proof && proof.bytes===1158381 && /^[a-f0-9]{64}$/.test(proof.sha256));
  const revision=joint[s.id];
  if(revision) assert.equal(revision.previous,proof.sha256);
  assert(asset?.kind==='ambience' && asset.sha256===(revision?.sha256 ?? proof.sha256));
  assert.equal(asset.src,'./assets/audio/ambience/'+fileName);
  assert.equal(asset.creationMethod,'imported-recording');
  assert.equal(asset.loop.start,revision ? 0 : 0.15);
  assert.equal(asset.loop.end,asset.loop.start+72);
  for(const folder of ['assets/audio/ambience','tools/audio/frozen-preview']){
   const bytes=fs.readFileSync(path.join(ROOT,folder,fileName));
   if(revision && folder==='assets/audio/ambience'){
    assert.equal(sha(bytes),revision.sha256);
    continue;
   }
   assert.equal(bytes.length,proof.bytes,'Changed frozen MP3 byte length '+fileName);
   assert.equal(sha(bytes),proof.sha256,'Changed frozen MP3 hash '+fileName);
  }
  const sourceIds=[s.mainSource,s.secondarySource,...(s.events||[]).map(e=>e.source)].filter(Boolean);
  const inputs=sourceIds.map(id=>{
   const original=ledger.sources.find(x=>x.id===id);
   assert(original&&/CC0|public domain/i.test(original.license));
   assert(/^[a-f0-9]{64}$/.test(original.sha256));
   return {id,creator:original.creator||original.author,license:original.license,
     sha256:original.sha256,evidence:original.evidence||original.url};
  });
  if(process.argv.includes('--materialize')){
   const result=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_entries',
     'format=duration:stream=codec_name,channels,sample_rate','-of','json',
     path.join(ROOT,'tools/audio/frozen-preview',fileName)],{encoding:'utf8'}));
   assert(result.streams[0].codec_name==='mp3'&&result.streams[0].channels===1);
   assert(Number(result.format.duration)>=72.15&&Number(result.format.duration)<74);
  }
  studies.push({id:s.id,stage,sceneId:s.sceneId||s.region||null,referenceBed:s.referenceBed,
    sha256:proof.sha256,bytes:proof.bytes,inputs});
 }
}
assert.equal(studies.length,16);
assert.equal(Object.keys(live.assets).length,150);
assert.equal(live.director.environment.rules.length,22);
assert.equal(Object.keys(live.director.places).length,19);
assert.equal(Object.values(live.assets).filter(x=>x.kind==='ambience').length,35);
assert.equal(Object.values(live.assets).filter(x=>x.kind==='music').length,85);
assert.equal(Object.values(live.assets).filter(x=>x.kind==='effect').length,30);
assert.equal(live.director.environment.combatGain,.45);
assert.equal(live.director.environment.bossGain,.25);
assert.deepEqual(Object.keys(map.treasuryReuse).sort(),['supply-highlands','supply-vale']);
for(const [rule,asset] of Object.entries(map.existingRuleReplacements)){
 assert.equal(live.director.environment.rules.find(r=>r.id===rule)?.asset,asset,
   'Promoted playable route did not match source-locked study '+rule);
}
for(const [rule,asset] of Object.entries(map.treasurySpecificRules)){
 const spec=live.director.environment.rules.find(r=>r.id===rule);
 assert(spec&&spec.when.zone===rule&&spec.asset===(routes[rule] ?? asset),'Missing new Treasury route '+rule);
 assert.notEqual(asset,'env-home','No existing Treasury uses old home bed');
}
assert.equal(live.director.environment.rules.find(r=>r.id==='homes')?.asset,'env-home',
 'Only unknown future Treasury routes retain original generic fallback');
const isolated=require('../../scripts/audio-assets.cjs').publishedFiles(ROOT,live);
assert.equal(isolated.filter(x=>x.startsWith('assets/audio/ambience/')&&x.endsWith('.mp3')).length,35);
console.log('PASS #727 PERMANENT SOURCE PREFLIGHT: 16 archival hashes, 12 original and 4 revised live recordings, 19/19 places and 22 rules, original 14 preserved, both missing Treasuries accounted for; no deploy.');
for(const [id,rev] of Object.entries(joint)){
 const a=live.assets[id];
 assert.equal(live.director.environment.rules.find(r=>r.id===rev.rule).asset,id);
 assert.equal(a.sha256,rev.sha256);
 assert.equal(sha(fs.readFileSync(path.join(ROOT,a.src))),rev.sha256);
 assert.deepEqual(a.loop,{start:0,end:72});
}
if(!process.argv.includes('--materialize'))process.exit(0);
// The former dev.248 trial pack has its own archived format. Never give its
// readers a current report under that old filename or treat main as the baseline.
const previous=JSON.parse(cp.execFileSync('git',
 ['show',receipt.base+':assets/audio/manifest.json'],{cwd:ROOT,encoding:'utf8'}));
const reviewed={...receipt.music,...joint};
const changed=Object.keys(live.assets).filter(id=>live.assets[id].sha256!==previous.assets[id]?.sha256);
assert.deepEqual(changed.sort(),Object.keys(reviewed).sort(),'Unreviewed recording changes');
for(const id of Object.keys(previous.assets)) assert(live.assets[id],'Removed recording '+id);
for(const [id,revision] of Object.entries(reviewed)){
 assert.equal(previous.assets[id]?.sha256 ?? null,revision.previous,id+' baseline');
 assert.equal(live.assets[id].sha256,revision.sha256,id+' candidate');
 assert.equal(sha(fs.readFileSync(path.join(ROOT,live.assets[id].src))),revision.sha256,id+' bytes');
}
const rules=live.director.environment.rules;
const previousRules=previous.director.environment.rules;
const expected=previousRules.map(rule=>rule.id==='supply-vale'
 ? {...rule,asset:'studio-scornfang-office'} : rule);
assert.deepEqual(rules,expected,'Only the Greenwood Treasury changes its environment route');
const report={
 sourceBase:receipt.base,version:read('package.json').version,
 originalAssetCount:Object.keys(previous.assets).length,
 registeredAssetCount:Object.keys(live.assets).length,
 registeredEnvironmentRules:rules.length,registeredPlayablePlaces:Object.keys(live.director.places).length,
 originalRouting:previousRules,currentRouting:rules,
 reviewedChanges:reviewed,archivalStudies:studies
};
const output=path.join(ROOT,'test-results/greenwood-audio-integration.json');
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log('PASS Greenwood audio report: '+changed.length+' reviewed files, '+report.registeredAssetCount+
 ' registered assets, separate Treasury route. Wrote '+output);
