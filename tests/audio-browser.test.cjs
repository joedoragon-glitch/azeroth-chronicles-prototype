'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http'),
  assert = require('node:assert/strict'),
  pw = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'),
  engine = process.env.AUDIO_BROWSER_ENGINE || 'chromium';
(async () => {
  const server = http.createServer((req, res) => {
    const file = path.resolve(
      root,
      (req.url || '/').split('?')[0].replace(/^\//, '') || 'index.html',
    );
    if (
      !file.startsWith(root + path.sep) ||
      !fs.existsSync(file) ||
      fs.statSync(file).isDirectory()
    ) {
      res.writeHead(404);
      res.end();
      return;
    }
    const types = {
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.mp3': 'audio/mpeg',
      '.ogg': 'audio/ogg',
      '.wav': 'audio/wav',
      '.png': 'image/png',
    };
    res.setHeader('Content-Type', types[path.extname(file)] || 'text/html');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    const launch = { headless: true };
    if (engine === 'chromium' && process.env.CHROMIUM_EXECUTABLE) {
      launch.executablePath = process.env.CHROMIUM_EXECUTABLE;
      launch.args = ['--no-sandbox', '--disable-dev-shm-usage'];
    }
    browser = await pw[engine].launch(launch);
    // phone.html is now a separate safe-area wrapper whose game and Prototype
    // globals live inside the same-origin phone-game.html iframe. Exercise
    // the actual game document under mobile viewport/touch instead of trying
    // to access a non-existent top-level Prototype on the outer frame.
    for (const entry of ['index.html', 'phone-game.html']) {
      const phone = entry === 'phone-game.html',
        page = await browser.newPage({
          viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 800 },
          hasTouch: phone,
          isMobile: phone,
        }),
        errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('http://127.0.0.1:' + server.address().port + '/' + entry);
      // The alternate phone shell can bootstrap via an asynchronous script.
      // Test the locked/no-autoplay audio state only AFTER the real game object
      // exists; otherwise a fast network load races the phone initializer.
      await page.waitForFunction(() => !!window.Prototype?.audio, null, { timeout: 15000 });
      assert.equal(await page.evaluate(() => Prototype.audio.ctx), null);
      // Current game shows an independent bilingual first-run welcome, then a
      // title screen, then direct hero selection and Begin Adventure.
      // This original audio test predates those steps; two blind modal clicks
      // never actually started a game and timed out before testing any sound.
      await page.waitForFunction(() => !!window.Prototype && !!document.querySelector('#language-welcome'));
      if (await page.locator('#language-welcome').isVisible()) {
        await page.locator('#language-welcome button[data-language="en"]').click();
      } else {
        await require('./helpers/language-browser.cjs').selectEnglish(page);
      }
      await page.locator('#title-new').waitFor({ state: 'visible' });
      await page.locator('#title-new').click();
      await page.locator('#modal-actions button').filter({ hasText: 'Paladin' }).first().click();
      await page.locator('#modal[data-view="class-select"] button.menu-primary').click();
      await page.locator('#modal[data-view="new-adventure"] button.menu-primary').click();
      await page.waitForFunction(() => Prototype.audio.ctx?.state === 'running');
      try {
        await page.waitForFunction(() => !!Prototype.audio.recordedScore);
      } catch (error) {
        throw Error(
          engine +
            ' ' +
            entry +
            ': recorded score failed: ' +
            JSON.stringify(await page.evaluate(() => Prototype.audio.status())),
          { cause: error },
        );
      }
      await page.waitForFunction(() => Prototype.audio.environmentVoice?.id === 'study-vale-day-727');
      assert(await page.evaluate(() => Prototype.audio.noise === null));
      await page.waitForTimeout(120);
      const before = await page.evaluate(() => ({
        status: Prototype.audio.status(),
        scene: Prototype.game.snapshot(),
      }));
      assert(before.status.voices > 0);
      assert(before.status.voices <= 64);
      assert(before.status.context.region === 'vale');
      // Freeze the campaign after startup selection settles; do not race the title/refuge transition.
      await page.evaluate(() => Prototype.openMenu('Audio housekeeping check', '', []));
      await page.waitForFunction(() => {
        const a = Prototype.audio;
        return a.mixScene === 'world' && a.recordedScore?.selectionKey === a.productionKey;
      });
      const replaced = await page.evaluate(() => {
        const a = Prototype.audio,
          current = { id: a.recordedScore.id, at: a.recordedScore.at };
        a.configureRecordings(a.recordingManifest);
        return current;
      });
      await page.waitForFunction((id) => Prototype.audio.recordedScore?.id === id, replaced.id);
      assert((await page.evaluate(() => Prototype.audio.recordedScore.at)) > replaced.at);
      await page.evaluate(() => Prototype.openMenu('Audio housekeeping check', '', []));
      await page.waitForFunction(
        () => Prototype.audio.ctx.state === 'running' && Prototype.audio.mixScene === 'world',
      );
      await page.waitForFunction(() => !!Prototype.audio.environmentVoice);
      const environmentalStart = await page.evaluate(() => Prototype.audio.environmentVoice.at);
      const saved = await page.evaluate(() => JSON.stringify(Prototype.game.snapshot()));
      await page.waitForTimeout(150);
      assert.equal(await page.evaluate(() => JSON.stringify(Prototype.game.snapshot())), saved);
      await page.evaluate(() => Prototype.closeMenu());
      await page.waitForFunction(() => Prototype.audio.ctx.state === 'running');
      await page.evaluate(() => dispatchEvent(new Event('blur')));
      await page.waitForFunction(() => Prototype.audio.ctx.state === 'suspended');
      await page.evaluate(() => dispatchEvent(new Event('focus')));
      await page.waitForFunction(() => Prototype.audio.ctx.state === 'running');
      assert.equal(
        await page.evaluate(() => Prototype.audio.environmentVoice.at),
        environmentalStart,
      );
      await page.evaluate(() => {
        const a = Prototype.audio;
        for (let i = 0; i < 300; i++) a.noiseBurst(a.ctx.currentTime);
      });
      assert(await page.evaluate(() => Prototype.audio.voices.size <= 64));
      // This is a *settling* invariant, not a frame-rate assertion: audio
      // callbacks may be delayed by CPU-loaded CI/browser environments. Keep
      // the original <20-voice threshold; allow the finite one-shots to end.
      await page.waitForFunction(() => Prototype.audio.voices.size < 20, null, { timeout: 4000 });
      const recordings = await page.evaluate(async () => {
        const results = [];
        for (const theme of PrototypeAudio.themes)
          for (const peace of [false, true]) {
            const context = new OfflineAudioContext(1, 4 * 22050, 22050),
              audio = new PrototypeAudio();
            let now = 0;
            audio.ctx = new Proxy(context, {
              get(target, key) {
                if (key === 'currentTime') return now;
                if (key === 'state') return 'running';
                if (key === 'close') return () => Promise.resolve();
                const value = Reflect.get(target, key, target);
                return typeof value === 'function' ? value.bind(target) : value;
              },
            });
            audio.buses = {};
            for (const key of ['master', 'music', 'ambience', 'effects'])
              audio.buses[key] = context.createGain();
            audio.buses.master.connect(context.destination);
            for (const key of ['music', 'ambience', 'effects'])
              audio.buses[key].connect(audio.buses.master);
            audio.applySettings();
            audio.cue = { id: theme.id, region: 'vale', peace, night: false };
            audio.transitionScore(audio.cue);
            audio.next = 0.05;
            for (now = 0; now < 2.5; now += 0.05) audio.schedule();
            const buffer = await context.startRendering(),
              data = buffer.getChannelData(0);
            let square = 0,
              peak = 0;
            for (const n of data) {
              if (!Number.isFinite(n)) throw Error('Non-finite sample');
              square += n * n;
              peak = Math.max(peak, Math.abs(n));
            }
            results.push({ id: theme.id, peace, rms: Math.sqrt(square / data.length), peak });
          }
        return results;
      });
      assert.equal(recordings.length, 28);
      for (const r of recordings) {
        assert(r.rms > 0.0001, 'silent score ' + r.id);
        assert(r.peak < 1, 'clipped score ' + r.id);
      }
      const enemyAudio = await page.evaluate(async (phone) => {
        const materials = Object.keys(PrototypeAudioEnemy.textures),
          results = [],
          ctx = new AudioContext();
        const manifest = await (await fetch('./assets/audio/manifest.json')).json();
        for (const [id, entry] of Object.entries(manifest.assets).filter(
          ([, x]) => x.kind === 'effect',
        )) {
          const pcm = await ctx.decodeAudioData(await (await fetch(entry.src)).arrayBuffer());
          let peak = 0,
            square = 0;
          for (const x of pcm.getChannelData(0)) {
            if (!Number.isFinite(x)) throw Error('Bad SFX ' + id);
            peak = Math.max(peak, Math.abs(x));
            square += x * x;
          }
          if (peak >= 0.85 || Math.sqrt(square / pcm.length) < 0.003)
            throw Error('Unusable SFX ' + id);
          results.push({ id, peak });
        }
        await ctx.close();
        const render = async (
          material,
          stage,
          contact = true,
          variant = 'normal',
          warm = false,
          accent = 'darklord',
        ) => {
          const context = new OfflineAudioContext(1, 22050, 22050),
            a = new PrototypeAudio();
          a.ctx = new Proxy(context, {
            get(target, key) {
              if (key === 'state') return 'running';
              if (key === 'close') return () => Promise.resolve();
              const v = Reflect.get(target, key, target);
              return typeof v === 'function' ? v.bind(target) : v;
            },
          });
          a.buses = {};
          for (const key of ['master', 'music', 'ambience', 'effects', 'interface'])
            a.buses[key] = context.createGain();
          a.buses.master.connect(context.destination);
          for (const key of ['music', 'ambience', 'effects', 'interface'])
            a.buses[key].connect(a.buses.master);
          a.setMixProfile(phone ? 'phone' : 'reference');
          a.applySettings();
          const recordingId =
              stage === 'windup' ? 'sfx-critical-warning' : 'sfx-' + material + '-' + stage,
            hasRecording = !!manifest.assets[recordingId];
          if (warm) {
            a.configureRecordings(manifest, { baseUrl: new URL('./', location.href).href });
            const store = await a.assetsForRecordings();
            if (hasRecording) await store.load(recordingId);
          } else a.playSoundEvent = () => false;
          // Freeze cosmetic noise for reproducible cross-engine level comparisons.
          const noiseBurst = a.noiseBurst;
          a.noiseBurst = function (...args) {
            let seed = 9300;
            const random = Math.random;
            Math.random = () => {
              seed = (seed * 1664525 + 1013904223) >>> 0;
              return seed / 4294967296;
            };
            try {
              return noiseBurst.apply(this, args);
            } finally {
              Math.random = random;
            }
          };
          const p = {
            material,
            personality: 'military',
            action: 'circle',
            accent,
            summon: false,
          };
          const expression = {
            type: 'enemyVfx',
            skillId: 'boss/darklord/0',
            identity: { id: 'boss/darklord/0', presentation: p },
            stage,
            contact,
            variant,
            dangerous: true,
            target: stage === 'spawn' ? 'born-unit' : undefined,
          };
          const decision = a.enemySoundDecision(expression);
          a.effect(expression);
          if (warm && hasRecording && ![...a.voices].some((v) => v.recorded))
            throw Error('Warm enemy recording did not dispatch');
          if (warm && !hasRecording && [...a.voices].some((v) => v.recorded))
            throw Error('Unrecorded material borrowed an unrelated recording');
          const pcm = (await context.startRendering()).getChannelData(0);
          let peak = 0,
            square = 0;
          for (const x of pcm) {
            if (!Number.isFinite(x)) throw Error('Invalid enemy render');
            peak = Math.max(peak, Math.abs(x));
            square += x * x;
          }
          const windowRms = (start, end) => {
            const samples = pcm.slice(Math.round(start * 22050), Math.round(end * 22050));
            return Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length);
          };
          const value = {
            material,
            stage,
            route: decision?.key,
            warm,
            peak,
            rms: Math.sqrt(square / pcm.length),
            intake: windowRms(0.005, 0.24),
            afterIntake: windowRms(0.4, 0.6),
          };
          a.dispose();
          return value;
        };
        for (const material of materials)
          for (const stage of ['windup', 'release', 'impact', 'phase', 'spawn']) {
            const value = await render(material, stage);
            // Spawn needs an actual entity ID; expression cannot invent one.
            if (value.rms < 0.00005 || value.peak >= 1)
              throw Error('Bad enemy stage ' + JSON.stringify(value));
          }
        const comparisons = [];
        const levelMismatches = [];
        for (const material of materials)
          for (const stage of ['windup', 'release', 'impact']) {
            const cold = await render(material, stage),
              warm = await render(material, stage, true, 'normal', true);
            if (warm.rms < 0.00005 || warm.peak >= 1) throw Error('Invalid warm output');
            const deltaDb = 20 * Math.log10(warm.rms / cold.rms);
            if (Math.abs(deltaDb) > 4)
              levelMismatches.push({ material, stage, deltaDb: +deltaDb.toFixed(2),
                coldRms: +cold.rms.toFixed(7), warmRms: +warm.rms.toFixed(7) });
            if (stage === 'windup') {
              for (const cue of [cold, warm])
                if (cue.intake < 0.00005 || cue.afterIntake > cue.intake * 0.01)
                  throw Error('Warning intake missing or lingering ' + JSON.stringify(cue));
            }
            comparisons.push({
              material,
              stage,
              cold,
              warm,
              deltaDb: 20 * Math.log10(warm.rms / cold.rms),
            });
          }
        for (const material of materials) {
          const cold = await render(material, 'release', true, 'normal', false, null),
            warm = await render(material, 'release', true, 'normal', true, null);
          if (Math.abs(20 * Math.log10(warm.rms / cold.rms)) > 4)
            levelMismatches.push({ material, stage: 'common-release',
              deltaDb: +(20 * Math.log10(warm.rms / cold.rms)).toFixed(2),
              coldRms: +cold.rms.toFixed(7), warmRms: +warm.rms.toFixed(7) });
          comparisons.push({
            material,
            stage: 'common-release',
            cold,
            warm,
            deltaDb: 20 * Math.log10(warm.rms / cold.rms),
          });
        }
        if (levelMismatches.length)
          throw Error('Recorded/procedural level jumps in actual browser engine (>4dB): ' +
            JSON.stringify(levelMismatches));
        const missed = await render('steel', 'impact', false);
        const contact = await render('steel', 'impact', true);
        if (missed.route !== 'enemyGroundImpact' || !(missed.rms > 0 && missed.rms < contact.rms))
          throw Error('Ground payoff must remain quieter and distinct from victim contact');
        const cleanMiss = await render('steel', 'miss', false);
        if (cleanMiss.route !== 'enemyMiss') throw Error('Miss borrowed a victim-contact route');
        const a = Prototype.audio;
        for (let i = 0; i < 200; i++) {
          const identity = PrototypeEnemyVfx.describe(
            { species: 'orc', ranged: true },
            { kind: 'projectile', style: 'axe' },
          );
          a.effect({
            type: 'enemyVfx',
            skillId: identity.id,
            identity,
            stage: 'release',
            variant: 'normal',
            dangerous: true,
          });
        }
        if (a.voices.size > 64) throw Error('Enemy audio exceeded voice bound');
        return {
          files: results.length,
          materials: materials.length,
          comparisons,
          missed,
          voices: a.voices.size,
        };
      }, phone);
      fs.mkdirSync(path.join(root, 'test-results'), { recursive: true });
      fs.writeFileSync(
        path.join(
          root,
          'test-results',
          'enemy-audio-mix-' + engine + '-' + (phone ? 'phone' : 'desktop') + '.json',
        ),
        JSON.stringify(enemyAudio.comparisons, null, 2) + '\n',
      );
      console.log(
        'Enemy recorded/procedural mix:',
        engine,
        phone ? 'phone' : 'desktop',
        JSON.stringify(
          enemyAudio.comparisons.map((x) => ({
            material: x.material,
            stage: x.stage,
            deltaDb: +x.deltaDb.toFixed(2),
          })),
        ),
      );
      assert.equal(enemyAudio.files, 30);
      assert.equal(enemyAudio.materials, 13);
      // Real rendering proves audio output, not musical polish or actual iPhone speaker comfort.
      assert.deepEqual(errors, []);
      console.log(
        'PASS ' +
          engine +
          ' ' +
          entry +
          ': gesture unlock, soft menu/background suspend, unchanged frozen saves, bounded/released voices and 28 non-silent finite unclipped score renders',
      );
      await page.close();
    }
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
