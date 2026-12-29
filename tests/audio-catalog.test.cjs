'use strict';
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os'),
  cp = require('node:child_process');
const { audio } = require('./helpers/audio-context.cjs'),
  fixtures = require('../tools/audio/fixtures.js');
const { validateCatalog, runtimeCatalog } = require('../src/prototype/audio-contract.js');
const { register, registerBatch, bind, main } = require('../scripts/audio-library.cjs');
const production = require('../assets/audio/manifest.json');
const copy = (v) => structuredClone(v),
  flush = () => new Promise((resolve) => setImmediate(resolve));
(async () => {
  validateCatalog(production);
  // Owner-approved #953: verify actual bytes, original historical hashes and
  // unchanged shared clock/gains. No historical Phase 5 evidence is rewritten.
  const thorn = require('../tools/audio/thornfang-revisions.json');
  const previous = require('../tools/audio/phase7-integration-evidence.json').recordings;
  const sha = (file) => require('node:crypto').createHash('sha256')
    .update(fs.readFileSync(path.resolve(__dirname, '..', file))).digest('hex');
  assert.equal(thorn.selection, 'Candidate B (Fuller)');
  assert.deepEqual(Object.keys(thorn.revisions).sort(), ['boss-thorn', 'boss-thorn-true']);
  for (const [id, revision] of Object.entries(thorn.revisions)) {
    const asset = production.assets[id];
    assert.equal(revision.previous, previous.find(x => x.id === id).sha256);
    assert.equal(asset.sha256, revision.sha256);
    assert.equal(sha(asset.src), revision.sha256);
    assert.equal(asset.sourceScore, 'tools/audio/thornfang-revisions.json');
    assert.equal(asset.bpm, 116);
    assert.deepEqual(asset.loop, revision.metrics.loop);
    assert.equal(revision.metrics.channels, 2);
    assert(revision.metrics.decodedPeak < .98 && revision.metrics.loopEdgeDelta < .005);
  }
  const approved = thorn.revisions;
  assert.equal(approved['boss-thorn'].sha256, '4ff49afcd321bcea676e163e954f66e363791e54ba9637b813cc0cf629541d63');
  assert.equal(approved['boss-thorn-true'].sha256, 'acf268b17f5ed4f0ac0a93778a92859e3cacc09b1e3099d0da5309f2d34e6ea6');
  assert.deepEqual(production.assets['boss-thorn'].loop, production.assets['boss-thorn-true'].loop);
  assert.equal(thorn.mix.transfer, .88);
  assert(thorn.mix.trueMixMaxDifferencePCM < 1e-12);
  console.log('PASS #953 exact approved Thornfang pair, provenance and synchronized loop');
  assert(!runtimeCatalog(production).director.eventGuides);
  // The 30 sound-effect masters are now re-authored under the phase-one source
  // manager; their exact previous assets are hash-frozen in the rollback ledger.
  // Four existing source-recorded Stage1 beds and sixteen #727 frozen masters
  // are deliberately not owned by the old procedural environment renderer.
  // Derive the promoted IDs from the versioned source ledger, then require
  // their exact manifest provenance rather than loosening the assertion.
  const promotion = require('../tools/audio/environment-727-production-routing.json');
  const joint = require('../tools/audio/regional-revisions.cjs');
  for (const [id, revision] of Object.entries({...joint.music, ...joint.environment})) {
    const asset = production.assets[id];
    const bytes = fs.readFileSync(path.resolve(__dirname, '..', asset.src));
    assert.equal(require('crypto').createHash('sha256').update(bytes).digest('hex'), revision.sha256, id);
    assert.equal(asset.sha256, revision.sha256, id);
    if (joint.environment[id]) {
      assert.deepEqual(asset.loop, {start:0,end:72});
      assert.equal(production.director.environment.rules.find(x => x.id === revision.rule).asset, id);
      if (revision.detail) {
        assert.match(asset.credits.author, /OpenAI Sound/);
        assert.notEqual(asset.credits.license, 'CC0-1.0');
      }
    }
  }
  const importedEnvironment = new Set([
    'env-highlands-autumn','env-frontier-recovery',
    'env-signal-occupied','env-shrine-occupied',
    ...promotion.recordings.map(x => x.id),
  ]);
  assert.equal(promotion.recordings.length,16);
  assert.equal(importedEnvironment.size,20);
  assert(
    Object.entries(production.assets).every(
      ([id,a]) =>
        a.generationGuide &&
        (joint.music[id] ? a.kind === 'music' && a.managedBy === 'approved-masters' &&
          a.sourceScore === (require('../tools/audio/marches-revisions.json').music[id] ? 'tools/audio/marches-revisions.json' : 'tools/audio/greenwood-interiors.json')
        : joint.environment[id] ? a.kind === 'ambience' && a.creationMethod === 'imported-recording'
        : importedEnvironment.has(id)
          ? a.kind==='ambience' && a.creationMethod==='imported-recording' &&
            a.managedBy===undefined &&
            a.credits?.author?.includes('SIBDLP') &&
            a.credits?.license?.includes('CC0')
          : id in require('../tools/audio/title-town-revisions.json')
            ? a.kind === 'music' && a.managedBy === 'approved-masters' &&
              a.creationMethod === 'approved-chamber-arrangement' &&
              a.sourceScore === 'tools/audio/title-town-revisions.json'
            : a.managedBy ===
              (a.kind === 'ambience'
                ? 'environment-book'
                : a.kind === 'effect'
                  ? 'sfx-phase1-original-hybrid'
                  : 'score-book')),
    ),
    'Preserve provenance for 30 phase-one effects, original score and all 21 source-authored environmental recordings',
  );
  assert(
    Object.keys(production.director.events).every((key) => production.director.eventGuides[key]),
  );
  for (const edit of [
    (m) => {
      m.director.places.vale.base = 'missing';
    },
    (m) => {
      m.assets['action-vale'].loop.end -= 0.01;
    },
    (m) => {
      m.assets['action-vale'].bpm++;
    },
    (m) => {
      m.assets['place-vale'].loop.start = Infinity;
    },
    (m) => {
      m.director.events['step.grass'] = [{ asset: 'place-vale' }];
    },
    (m) => {
      m.director.events['step.grass'] = [{ asset: 'missing' }];
    },
    (m) => {
      m.director.rules = [
        { id: 'x', when: { typo: true }, score: { stems: [{ id: 'title', gain: 0.5 }] } },
      ];
    },
  ]) {
    const invalid = copy(production);
    edit(invalid);
    assert.throws(() => validateCatalog(invalid));
  }
  console.log(
    'PASS catalog references, shared loop/tempo contracts and complete creative provenance/guides',
  );
  const f = await fixtures.create(),
    manifest = copy(f.manifest);
  for (const entry of Object.values(manifest.assets)) if (entry.kind === 'music') entry.bpm = 120;
  manifest.director = {
    fallbackPlace: 'vale',
    places: { vale: { base: 'diagnostic-a', action: 'diagnostic-b', peace: 'diagnostic-a' } },
    bosses: { thorn: { base: 'diagnostic-a', true: 'diagnostic-b' } },
    specials: {
      title: { asset: 'diagnostic-a', gain: 0.7 },
      defeat: { asset: 'diagnostic-b', gain: 0.5 },
      finale: { asset: 'diagnostic-a', gain: 0.7 },
    },
    rules: [],
    events: {
      'effect.heroSteelImpact': [
        { asset: 'diagnostic-click', when: { actor: 'hero', class: 'paladin' }, gain: 0.2 },
      ],
      'effect.warning': [{ asset: 'diagnostic-click', gain: 0.15 }],
      'effect.peace': [{ asset: 'diagnostic-click' }],
      'interface.confirm': [{ asset: 'diagnostic-click' }],
      'step.grass': [{ asset: 'diagnostic-click' }],
      'ambience.birds': [{ asset: 'diagnostic-click' }],
    },
  };
  const a = audio(),
    options = { baseUrl: 'https://example.test/game/', fetch: f.fetch },
    scene = {
      region: 'vale',
      zone: 'vale',
      interior: 'outdoors',
      started: true,
      engaged: 0,
      situation: 'world',
    };
  a.configureRecordings(manifest, options);
  a.enableProduction();
  a.sceneDetails = () => {};
  const original = a.setRecordedScore.bind(a),
    requests = [];
  a.setRecordedScore = (spec) => {
    const pending = original(spec);
    requests.push(pending);
    return pending;
  };
  a.updateProduction(scene);
  assert(await requests.at(-1));
  await flush();
  const group = a.recordedScore;
  a.setPaused(true);
  a.setPaused(false);
  await flush();
  a.updateProduction(scene);
  assert.equal(requests.length, 1);
  assert.equal(a.recordedScore, group);
  const invalid = copy(manifest);
  invalid.director.places.vale.base = 'missing';
  assert.throws(() => a.configureRecordings(invalid, options));
  assert.equal(a.recordedScore, group);
  a.configureRecordings(manifest, options);
  a.updateProduction(scene);
  assert.equal(requests.length, 2);
  assert(await requests.at(-1));
  await flush();
  a.setRecordedCueRules([
    {
      id: 'custom',
      when: { region: 'vale' },
      score: { stems: [{ id: 'diagnostic-a', gain: 0.25 }], bpm: 120 },
    },
  ]);
  const before = requests.length;
  a.updateRecordedCue(scene);
  a.updateProduction(scene);
  assert.equal(requests.length, before + 1);
  assert(await requests.at(-1));
  await flush();
  assert.equal(a.recordedScore.id, 'custom');
  assert.equal(a.recordedScore.voices[0].targetGain, 0.25);
  a.updateProduction({ ...scene, engaged: 3 });
  assert.equal(a.recordedScore.voices[0].targetGain, 0.25);
  a.setRecordedCueRules([]);
  a.updateProduction(scene);
  assert(await requests.at(-1));
  await flush();
  assert.equal(a.recordedScore.id, 'diagnostic-a');
  console.log(
    'PASS catalog replacement restarts same-scene music, invalid replacement is atomic, pause keeps transport and override selection has one owner',
  );
  a.context = scene;
  let fallback = 0,
    ducks = 0;
  a.steelImpact = () => fallback++;
  a.duck = () => ducks++;
  const count = a.voices.size;
  a.effect({ type: 'melee', actor: 'hero', class: 'paladin' });
  assert.equal(fallback, 1);
  assert.equal(a.voices.size, count);
  while (a.soundLoads.size) await flush();
  assert.equal(a.voices.size, count); // Loading never replays a stale event.
  a.ctx.currentTime += 0.1;
  a.effect({ type: 'melee', actor: 'hero', class: 'paladin' });
  assert.equal(fallback, 1);
  let voice = [...a.voices].find((v) => v.id === 'diagnostic-click');
  assert.equal(voice.bus, 'effects');
  assert.equal(voice.targetGain, 0.2);
  a.effect('warning');
  assert.equal(ducks, 1);
  assert([...a.voices].some((v) => v.id === 'diagnostic-click' && v.priority === 3));
  a.effect('warning');
  assert.equal(ducks, 1);
  a.effect('peace');
  assert.equal(a.finaleUntil, a.ctx.currentTime + 48); // Synthetic fixture has no Finale; actual manifest uses its loop span.
  a.interfaceSound('confirm');
  assert([...a.voices].some((v) => v.id === 'diagnostic-click' && v.bus === 'interface'));
  a.stepDistance = 0;
  a.footstep({}, 42);
  a.ctx.currentTime += 0.1;
  assert(a.playSoundEvent('ambience.birds'));
  assert([...a.voices].some((v) => v.id === 'diagnostic-click' && v.bus === 'ambience'));
  a.setPaused(true);
  assert.equal(a.playSoundEvent('step.grass'), false);
  a.dispose();
  assert.equal(a.voices.size, 0);
  const failing = audio(),
    bad = copy(manifest);
  bad.assets['diagnostic-click'].sha256 = '0'.repeat(64);
  let fetches = 0;
  failing.configureRecordings(bad, {
    ...options,
    fetch: async (...args) => {
      fetches++;
      return f.fetch(...args);
    },
  });
  assert.equal(failing.playSoundEvent('step.grass'), false);
  while (failing.soundLoads.size) await flush();
  assert.equal(failing.playSoundEvent('step.grass'), false);
  assert.equal(fetches, 1);
  failing.dispose();
  console.log(
    'PASS timely recorded effect/UI/step/ambience replacement, cold fallback, no delayed replay, retained warning/finale behavior and bounded failure retries',
  );
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'azeroth-catalog-'));
  try {
    fs.mkdirSync(path.join(root, 'assets/audio'), { recursive: true });
    for (const [src, bytes] of f.files)
      fs.writeFileSync(path.join(root, src.slice(2)), Buffer.from(bytes));
    const file = path.join(root, 'assets/audio/manifest.json');
    manifest.assets['diagnostic-a'].managedBy = 'score-book';
    fs.writeFileSync(file, JSON.stringify(manifest));
    const registered = register(root, 'diagnostic-a', 'assets/audio/diagnostic-a.wav', {}, () => 2);
    assert(!registered.assets['diagnostic-a'].managedBy);
    assert.equal(registered.assets['diagnostic-a'].sha256, manifest.assets['diagnostic-a'].sha256);
    assert.throws(() =>
      register(root, 'diagnostic-a', 'assets/audio/diagnostic-a.wav', { bpm: 110 }, () => 2),
    );
    const batch = registerBatch(
      root,
      [
        { id: 'diagnostic-a', file: 'assets/audio/diagnostic-a.wav', bpm: 110 },
        { id: 'diagnostic-b', file: 'assets/audio/diagnostic-b.wav', bpm: 110 },
      ],
      () => 2,
    );
    assert.equal(batch.assets['diagnostic-a'].bpm, 110);
    assert.equal(batch.assets['diagnostic-b'].bpm, 110);
    const custom = register(
      root,
      'new-click',
      'assets/audio/diagnostic-click.wav',
      { kind: 'effect', author: 'Joel', license: 'CC0-1.0' },
      () => 0.18,
    );
    assert(custom.assets['new-click']);
    const prior = fs.readFileSync(file, 'utf8');
    assert.throws(() => register(root, 'bad', '../outside.wav', {}, () => 2));
    assert.throws(() => bind(root, 'step.grass', 'missing'));
    assert.equal(fs.readFileSync(file, 'utf8'), prior);
    main(
      ['bind', 'step.grass', 'diagnostic-click', '--gain', '.2', '--when', '{"region":"vale"}'],
      root,
    );
    assert.equal(JSON.parse(fs.readFileSync(file)).director.events['step.grass'][0].gain, 0.2);
    assert.equal(JSON.parse(fs.readFileSync(file)).director.events['step.grass'].length, 2);
    console.log(
      'PASS registration computes hashes, protects manual overrides, validates before writing and retains broader event bindings',
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
  cp.execFileSync(
    'python3',
    [
      '-c',
      `
import sys
sys.path.insert(0, 'tools/audio')
from score_registry import can_render, merge_registry
m={'schemaVersion':1,'director':{'events':{'step.grass':[]}},'creativeSource':'keep','assets':{'owned':{'managedBy':'score-book','generationGuide':'edited guide'},'removed':{'managedBy':'score-book'},'custom':{'src':'custom.mp3'}}}
assert not can_render(m,'custom')
r=merge_registry(m,{'owned':{'src':'new.mp3'}},['owned'])
assert r['assets']['custom']==m['assets']['custom']
assert r['assets']['owned']['generationGuide']=='edited guide'
assert 'removed' not in r['assets'] and 'removed' in m['assets']
assert r['director']==m['director'] and r['creativeSource']=='keep'
assert 'removed' in merge_registry(m,{},[],partial=True)['assets']
try: merge_registry(m,{'custom':{}},['custom'])
except ValueError: pass
else: raise AssertionError('custom overwrite')
`,
    ],
    { cwd: path.resolve(__dirname, '..') },
  );
  console.log(
    'PASS full/partial score renders retain custom sounds, edited guides and routing; remove only obsolete managed entries',
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
