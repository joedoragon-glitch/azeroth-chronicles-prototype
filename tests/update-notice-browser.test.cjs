'use strict';
// Focused real-PWA update: current shell -> changed worker/cache, notice,
// user acceptance, save-before-reload and offline reopening on both entries.
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http'),
  crypto = require('node:crypto'),
  { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'),
  version = require('../package.json').version;
let generation = 'a',
  failUpdateCheck = false;
const cacheName = () => 'azeroth-app-v' + version + '-notice-' + generation;
const requestLog = [];

// In the Chromium harness an async waitForFunction predicate can return
// its first false result. Poll the resolved value in the active document.
async function waitForWorkerState(page, read, label, timeout = 30000) {
  const deadline = Date.now() + timeout;
  do {
    try {
      const state = await page.evaluate(read);
      if (state) return state;
    } catch (error) {
      // Activation can replace the document while CacheStorage is being read.
      if (!error.message.includes('Execution context was destroyed')) throw error;
    }
    await page.waitForTimeout(100);
  } while (Date.now() < deadline);
  assert.fail('Timed out waiting for ' + label);
}
const waitingWorker = async () => !!(await navigator.serviceWorker.getRegistration())?.waiting;

const releaseFile = (relative) => {
  const file = path.resolve(root, '.' + (relative === '/' ? '/index.html' : relative));
  const source = fs.readFileSync(file, 'utf8');
  if (generation !== 'c') return source;
  if (['/', '/index.html', '/phone-game.html'].includes(relative))
    return source.replace('<nav aria-label="Main menu">',
      '<nav aria-label="Main menu" data-menu-revision="c">');
  if (relative === '/phone.html')
    return source.replace('id="phone-game-frame"',
      'data-shell-revision="c" id="phone-game-frame"');
  if (relative === '/src/prototype/app.js')
    return source + "\ndocument.body.dataset.menuRevision = 'c';\n";
  return source;
};
const gitBlobHash = (source) => {
  const bytes = Buffer.from(source);
  return crypto.createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
};
const releaseWorker = (file) => {
  let worker = fs.readFileSync(file, 'utf8')
    .replace('"azeroth-app-v' + version + '"', JSON.stringify(cacheName()));
  if (generation !== 'c') return worker;
  // Model real published bytes: changed HTML and JS also change the worker's
  // build-generated content fingerprints. Otherwise the fixture is not a release.
  const prefix = 'const APP_FINGERPRINTS = ';
  const before = worker.split(prefix)[1].split(';')[0],
    hashes = JSON.parse(before);
  for (const [asset, relative] of [
    ['./', '/index.html'], ['./index.html', '/index.html'],
    ['./phone.html', '/phone.html'],
    ['./phone-game.html', '/phone-game.html'],
    ['./src/prototype/app.js', '/src/prototype/app.js'],
  ]) hashes[asset] = gitBlobHash(releaseFile(relative));
  worker = worker.replace(prefix + before + ';', prefix + JSON.stringify(hashes) + ';');
  return worker;
};
const server = http.createServer((req, res) => {
  const relative = new URL(req.url, 'http://localhost').pathname,
    file = path.resolve(root, '.' + (relative === '/' ? '/index.html' : relative));
  requestLog.push({ generation, relative });
  if (relative === '/sw.js' && failUpdateCheck) {
    res.writeHead(503);
    return res.end('offline update fixture');
  }
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, {
    'Cache-Control': 'no-store',
    'Content-Type':
      {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.webp': 'image/webp',
        '.png': 'image/png',
        '.mp3': 'audio/mpeg',
        '.ogg': 'audio/ogg',
        '.webmanifest': 'application/manifest+json',
      }[path.extname(file)] || 'application/octet-stream',
  });
  if (relative === '/sw.js') return res.end(releaseWorker(file));
  if (generation === 'c' &&
      ['/', '/index.html', '/phone.html', '/phone-game.html',
        '/src/prototype/app.js'].includes(relative))
    return res.end(releaseFile(relative));
  fs.createReadStream(file).pipe(res);
});
(async () => {
  let browser;
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
    const url = 'http://127.0.0.1:' + server.address().port;
    for (const phone of [false, true]) {
      generation = 'a';
      failUpdateCheck = false;
      const context = await browser.newContext({
          viewport: phone ? { width: 375, height: 800 } : { width: 1280, height: 800 },
          isMobile: phone,
          hasTouch: phone,
        }),
        page = await context.newPage(),
        errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      // Count full document navigations. A coherent update MUST trigger its
      // controllerchange reload, beyond the player's ordinary page reload.
      await page.addInitScript(() => sessionStorage.setItem(
        'pwa-browser-boot-count',
        String(Number(sessionStorage.getItem('pwa-browser-boot-count') || 0) + 1)));
      if (phone)
        await page.addInitScript(() => localStorage.setItem('azeroth-display-language-v1', 'es'));
      // Test the real game frame directly; the public phone.html wrapper's
      // physical rotation and pointer mapping are covered separately by
      // hud-option-b-visual.cjs.
      await page.goto(url + (phone ? '/phone-game.html' : '/index.html'));
      await page.waitForFunction(() => window.Prototype && !!navigator.serviceWorker.controller);
      // The current player flow begins on the title screen, not directly in-game.
      // Create a real saved run before testing manual updates during gameplay.
      await page.waitForFunction(() =>
        document.getElementById('startup-update').hidden &&
        (!document.getElementById('language-welcome').hidden ||
          !document.getElementById('title-screen').hidden));
      // A new browser chooses its language once, before the title screen.
      // A previously configured phone bypasses this welcome entirely.
      if (await page.locator('#language-welcome').isVisible())
        await page.locator('#language-welcome [data-language="en"]').click();
      await page.waitForFunction(() =>
        !document.getElementById('title-screen').hidden &&
        !document.getElementById('title-new').disabled);
      await page.locator('#title-new').click();
      await page.locator('#modal-actions button.class-character-choice').first().click();
      await page.locator('#modal[data-view="class-select"] button.menu-primary').click();
      await page.locator('#modal[data-view="new-adventure"] button.menu-primary').click();
      await page.waitForFunction(() => window.Prototype?.started, null, { timeout: 90000 });
      await page.evaluate(() => {
        Prototype.game.hero.gold = 42424;
        Prototype.game.tick = () => {};
      });
      assert(await page.locator('#update-button').isHidden(), 'first install has no update notice');
      generation = 'b';
      await page.evaluate(async () => {
        const r = await navigator.serviceWorker.getRegistration();
        await r.update();
      });
      await waitForWorkerState(page, waitingWorker, 'manual update');
      await page.waitForFunction(() => !document.getElementById('update-button').hidden);
      const ready = await page.evaluate(async () => ({
        gold: Prototype.game.hero.gold,
        waiting: !!(await navigator.serviceWorker.getRegistration()).waiting,
        language: document.documentElement.lang,
      }));
      assert.equal(ready.gold, 42424);
      assert(ready.waiting, 'new worker waits for player acceptance');
      assert.equal(
        await page.locator('#update-button').textContent(),
        phone ? 'Actualización disponible' : 'Update available',
      );
      const layout = await page.evaluate(() => {
        const b = document.getElementById('update-button').getBoundingClientRect(),
          h = document.getElementById('hud').getBoundingClientRect();
        return {
          inside: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight,
          separate:
            b.left >= h.right || b.right <= h.left || b.top >= h.bottom || b.bottom <= h.top,
          height: b.height,
        };
      });
      assert(layout.inside && layout.separate && layout.height >= 40, 'notice fits beside HUD');
      if (process.env.UPDATE_NOTICE_EVIDENCE_DIR) {
        fs.mkdirSync(process.env.UPDATE_NOTICE_EVIDENCE_DIR, { recursive: true });
        await require('sharp')(await page.screenshot())
          .webp({ quality: 88 })
          .toFile(
            path.join(
              process.env.UPDATE_NOTICE_EVIDENCE_DIR,
              phone ? 'update-phone.webp' : 'update-desktop.webp',
            ),
          );
      }
      await page.locator('#menu-button').click();
      const label = phone ? 'Instalar actualización' : 'Install available game update';
      assert(
        await page
          .locator('#modal-actions')
          .getByRole('button', { name: label, exact: true })
          .isVisible(),
        'update is first-level menu action',
      );
      await page
        .locator('#modal-actions')
        .getByRole('button', { name: phone ? 'Ajustes' : 'Settings', exact: true })
        .click();
      assert(
        await page
          .locator('#modal-actions')
          .getByRole('button', { name: label, exact: true })
          .isVisible(),
        'settings retain direct update action',
      );
      await page.evaluate(() => Prototype.closeMenu());
      await page.evaluate(() => {
        const write = Storage.prototype.setItem;
        window.failUpdateSave = true;
        Storage.prototype.setItem = function (key, value) {
          if (window.failUpdateSave && key.startsWith('azeroth-v5-'))
            throw Error('storage unavailable');
          return write.call(this, key, value);
        };
      });
      await page.locator('#update-button').click();
      assert(
        await page.evaluate(
          async () => !!(await navigator.serviceWorker.getRegistration()).waiting,
        ),
        'failed save prevents activation',
      );
      assert(!(await page.evaluate(() => Prototype.paused)), 'failed install leaves play unpaused');
      await page.evaluate(() => {
        window.failUpdateSave = false;
      });
      // Ready installation must not need a successful network check.
      await context.setOffline(true);
      const loaded = page.waitForEvent('domcontentloaded');
      await page.locator('#update-button').click();
      await loaded;
      await page.waitForFunction(() =>
        document.getElementById('startup-update').hidden &&
        !document.getElementById('title-screen').hidden &&
        window.Prototype?.game.hero.gold === 42424);
      assert(await page.locator('#update-button').isHidden());
      await page.locator('#title-continue').click();
      await page.waitForFunction(() => window.Prototype?.started);
      const cachesAfter = await page.evaluate(() => caches.keys());
      assert(cachesAfter.includes(cacheName()));
      assert(!cachesAfter.includes('azeroth-app-v' + version + '-notice-a'));
      await page.reload();
      await page.waitForFunction(() =>
        document.getElementById('startup-update').hidden &&
        !document.getElementById('title-screen').hidden &&
        window.Prototype?.game.hero.gold === 42424);
      const offlineState = await page.evaluate(async () => ({
        notice: document.getElementById('startup-update-notice').textContent,
        noticeHidden: document.getElementById('startup-update-notice').hidden,
        online: navigator.onLine,
        controller: !!navigator.serviceWorker.controller,
        waiting: !!(await navigator.serviceWorker.getRegistration()).waiting,
        titleVisible: !document.getElementById('title-screen').hidden,
        lang: document.documentElement.lang,
      }));
      assert.match(offlineState.notice, phone
        ? /Sin conexión.*No se pudieron buscar actualizaciones/i
        : /offline.*could not check for updates/i,
      'offline status after reloading a cached release: ' + JSON.stringify(offlineState));
      await page.locator('#title-continue').click();
      await page.waitForFunction(() => window.Prototype?.started);
      failUpdateCheck = true;
      await page.locator('#menu-button').click();
      await page.locator('#modal-actions').getByRole('button', {
        name: phone ? 'Ajustes' : 'Settings', exact: true,
      }).click();
      assert.equal(await page.locator('#modal-actions').getByRole('button', {
        name: phone ? 'Buscar actualización' : 'Check for game update',
        exact: true,
      }).count(), 0, 'Settings has no redundant manual check; startup owns discovery');
      // A rejected Service Worker check does not pause the current campaign.
      // Failure is exercised at the original browser API boundary, not through
      // a user control which no longer exists.
      await page.evaluate(async () => {
        try { await (await navigator.serviceWorker.getRegistration()).update(); }
        catch (_) {}
      });
      await page.evaluate(() => Prototype.closeMenu());
      assert(!(await page.evaluate(() => Prototype.paused)),
        'failed network check does not freeze play');
      assert.equal(await page.evaluate(() => Prototype.game.hero.gold), 42424,
        'automatic update check failure cannot change campaign progress');

      // An ordinary next launch discovers another release automatically.
      // Changed HTML and JS must both be present before unlocking its menu.
      failUpdateCheck = false;
      await context.setOffline(false);
      generation = 'c';
      requestLog.length = 0;
      const bootsBefore = await page.evaluate(() =>
        Number(sessionStorage.getItem('pwa-browser-boot-count') || 0));
      if (phone) {
        // Exercise the foreground policy without navigating the old document.
        await page.evaluate(() => {
          Object.defineProperty(document, 'hidden', { configurable: true, value: true });
          document.dispatchEvent(new Event('visibilitychange'));
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        });
      } else await page.reload();
      // The new HTML/JS cannot be judged until the waiting worker activates
      // and the game performs its coherent second navigation.
      await page.waitForFunction((before) =>
        Number(sessionStorage.getItem('pwa-browser-boot-count') || 0) >= before + 1,
        bootsBefore + (phone ? 0 : 1), { timeout: 90000 });
      // Capture progress in the same ready document. A second page.evaluate
      // can land in the next navigation before its game scripts initialize.
      const releaseState = await waitForWorkerState(page, async () => {
        // controllerchange triggers a genuine full-document navigation. The
        // old/new document may briefly be visible before the production game
        // scripts initialize; that is expected, not an update failure.
        if (!window.PrototypeBuild?.version || !window.Prototype) return false;
        const name = 'azeroth-app-v' + window.PrototypeBuild.version + '-notice-c';
        if (!(await caches.keys()).includes(name)) return false;
        const cache = await caches.open(name);
        const files = await Promise.all(['./index.html', './phone.html',
          './phone-game.html', './src/prototype/app.js']
          .map((file) => cache.match(file)));
        // Cache names appear at the *beginning* of installation; wait for
        // the required bytes, not merely a newly created empty cache.
        const registration = await navigator.serviceWorker.getRegistration();
        const cacheReady = files.every(Boolean) && !registration?.installing &&
          !registration?.waiting;
        return cacheReady &&
          document.getElementById('startup-update').hidden &&
          !document.getElementById('title-screen').hidden &&
          document.querySelector('#title-screen nav')?.dataset.menuRevision === 'c' &&
          document.body.dataset.menuRevision === 'c' &&
          { gold: window.Prototype.game.hero.gold };
      }, 'updated title, scripts and offline cache', 90000);
      assert.equal(releaseState.gold, 42424);
      const releaseRequests = requestLog.filter((entry) => entry.generation === 'c')
        .map((entry) => entry.relative);
      const releaseCache = await page.evaluate(async () => {
        const cache = await caches.open('azeroth-app-v' + PrototypeBuild.version + '-notice-c');
        const inspect = async (file, marker) => {
          const response = await cache.match('./' + file);
          return response ? (await response.text()).includes(marker) : null;
        };
        return {
          index: await inspect('index.html', 'data-menu-revision="c"'),
          phone: await inspect('phone.html', 'data-shell-revision="c"'),
          phoneGame: await inspect('phone-game.html', 'data-menu-revision="c"'),
          script: await inspect('src/prototype/app.js', "dataset.menuRevision = 'c'"),
        };
      });
      const workerStatus = await page.evaluate(async () => {
        const reg = await navigator.serviceWorker.getRegistration();
        const cache = await caches.open('azeroth-app-v' + PrototypeBuild.version + '-notice-c');
        return {
          controller: navigator.serviceWorker.controller?.state,
          active: reg.active?.state,
          installing: reg.installing?.state,
          waiting: reg.waiting?.state,
          cacheEntries: (await cache.keys()).length,
        };
      });
      console.log('Release c service worker: ' + JSON.stringify(workerStatus));
      console.log('Release c transfers and offline cache: ' +
        JSON.stringify({ phone, releaseRequests, releaseCache }));
      for (const changed of ['/index.html', '/phone.html', '/phone-game.html',
        '/src/prototype/app.js'])
        assert(releaseRequests.includes(changed), 'changed release bytes must download: ' + changed);
      for (const unchanged of [
        '/src/prototype/renderer.js',
        '/assets/audio/music/title.mp3',
        '/tools/webgl-pilot/native-webgl2-core.js',
        '/tools/webgl-pilot/native-sprite-adapter.js',
        '/tools/webgl-pilot/pixi-scene-bridge.js',
        '/tools/webgl-pilot/renderer-switch-guard.js',
      ])
        assert(!releaseRequests.includes(unchanged),
          'unchanged browser-cached assets must not download: ' + unchanged);
      assert(await page.locator('#update-button').isHidden(),
        'automatic preflight never asks for an update tap');
      // One real multi-tab takeover: installing a release elsewhere must not
      // reload an active campaign here. The player can install deliberately.
      if (phone) {
        await page.locator('#title-continue').click();
        await page.waitForFunction(() => window.Prototype?.started, null, { timeout: 90000 });
        await page.evaluate(() => { Prototype.game.hero.gold = 53535; Prototype.game.tick = () => {}; });
        const currentBoot = await page.evaluate(() =>
          Number(sessionStorage.getItem('pwa-browser-boot-count') || 0));
        const other = await context.newPage();
        await other.goto(url + '/phone-game.html');
        await other.waitForFunction(() =>
          document.getElementById('startup-update').hidden &&
          !document.getElementById('title-screen').hidden &&
          !!navigator.serviceWorker.controller);
        generation = 'b';
        await other.evaluate(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          await reg.update();
        });
        await waitForWorkerState(other, waitingWorker, 'update in second tab');
        await other.waitForFunction(() => !document.getElementById('update-button').hidden);
        // On the title screen, the full-screen title panel covers the HUD.
        // Install via the visible Settings action, not a hidden-behind-title HUD click.
        await other.locator('#title-settings').click();
        await other.locator('#modal-actions').getByRole('button', {
          name: 'Instalar actualización', exact: true,
        }).click();
        // The playing tab owns the save lock. Settings in a second game
        // must respect the conflict guard, leaving the new worker waiting.
        assert.equal(await other.locator('#modal-title').textContent(),
          'La partida guardada está protegida');
        assert(await other.evaluate(waitingWorker));
        // Simulate an independent activation at the service worker boundary.
        // The playing tab must still retain control over its own reload.
        await other.evaluate(async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        });
        // Check the shared registration from the stable playing document.
        // An updatefound notification alone must not masquerade as takeover.
        await waitForWorkerState(page, async () => {
          const reg = await navigator.serviceWorker.getRegistration();
          const names = await caches.keys();
          return reg?.active?.state === 'activated' && !reg.waiting &&
            names.includes('azeroth-app-v' + PrototypeBuild.version + '-notice-b') &&
            !names.includes('azeroth-app-v' + PrototypeBuild.version + '-notice-c');
        }, 'activation across tabs', 90000);
        // The other tab may change controller without reporting a new load.
        // Verify the *playing* tab remains alive and offers an optional update.
        await page.waitForFunction(() =>
          !document.getElementById('update-button').hidden, null, { timeout: 90000 });
        const ongoing = await page.evaluate(async () => {
          const response = await fetch('./assets/sprites/manifest.json');
          const manifest = await response.json();
          return {
            started: Prototype.started,
            gold: Prototype.game.hero.gold,
            boot: Number(sessionStorage.getItem('pwa-browser-boot-count') || 0),
            newWorkerControlsPage: !!navigator.serviceWorker.controller,
            lazyAssetReadable: response.ok && !!manifest.sprites,
          };
        });
        assert.equal(ongoing.started, true, 'a different tab must not stop the campaign');
        assert.equal(ongoing.gold, 53535, 'a different tab must not lose game state');
        assert.equal(ongoing.boot, currentBoot, 'no document reload from another tab activation');
        assert(ongoing.newWorkerControlsPage && ongoing.lazyAssetReadable,
          'old play session remains usable after the other tab changes the worker');
        const chosenReload = page.waitForEvent('domcontentloaded');
        await page.locator('#update-button').click();
        await chosenReload;
        await page.waitForFunction(() => !document.getElementById('title-screen').hidden);
        assert.equal(await page.evaluate(() => Prototype.game.hero.gold), 53535,
          'explicit acceptance retains the saved run');
        await other.close();
      }
      assert.deepEqual(errors, []);
      console.log(
        'PASS ready notice, localized layout/menu access, waiting activation, offline install, save retention and offline reload: ' +
          (phone ? 'phone' : 'desktop'),
      );
      await context.close();
    }
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
