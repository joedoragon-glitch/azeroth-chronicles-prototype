'use strict';
// #1006. Disposable storage, real title/menu handlers and Pixi. The simulated
// visibility interval exercises the app clock, not physical iOS suspension.
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const root = path.resolve(__dirname, '..');
(async () => {
  const browser = await require('playwright').chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
    args: [
      '--enable-unsafe-swiftshader',
      '--disable-accelerated-2d-canvas',
      '--disable-gpu-compositing',
    ],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 912, height: 420 },
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    });
    page.on('pageerror', (e) => console.error(e.message));
    await page.route('**/*', async (route) => {
      const name = new URL(route.request().url()).pathname;
      const file = path.resolve(root, '.' + name);
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.abort();
      if (name === '/src/prototype/app.js') {
        const body = fs
          .readFileSync(file, 'utf8')
          .replace(
            'window.Prototype = {',
            'window.returnToTitle = returnToTitleScreen; window.Prototype = {',
          );
        return route.fulfill({ body, contentType: 'text/javascript' });
      }
      return route.fulfill({ path: file });
    });
    page.setDefaultTimeout(240000);
    let replace = false;
    const answers = [];
    page.on('dialog', async (dialog) => {
      answers.push(replace);
      if (replace) await dialog.accept();
      else await dialog.dismiss();
    });
    await page.addInitScript(() => {
      localStorage.setItem('azeroth-display-language-v1', 'en');
      const now = Date.now;
      let hidden = false, elapsed = 0;
      Object.defineProperty(document, 'hidden', { get: () => hidden });
      Date.now = () => now() + elapsed;
      window.background = (ms) => {
        hidden = true;
        document.dispatchEvent(new Event('visibilitychange'));
        elapsed += ms;
        hidden = false;
        document.dispatchEvent(new Event('visibilitychange'));
      };
    });
    const title = (id) => page.evaluate((key) => document.getElementById('title-' + key).click(), id);
    const choose = (label) => page.evaluate((name) => {
      const buttons = [...document.querySelectorAll('#modal-actions button')];
      const found = buttons.find((button) => button.textContent.includes(name));
      if (!found || found.disabled) throw Error('Unavailable action ' + name);
      found.click();
    }, label);
    const ready = async (route, hero) => {
      await page.waitForFunction(() => Prototype.started && !Prototype.sceneLoading);
      const row = await page.evaluate(() => {
        const g = Prototype.experimentalGraphics;
        return {
          hero: Prototype.game.hero.class, mode: g.mode, active: g.active,
          bound: g.campaignBound, rebinds: g.campaignRebinds, reused: g.campaignTextureReuses,
          textures: g.proceduralTextures, uploads: g.proceduralGpuPrepared, bakes: g.proceduralBakes,
          retries: g.recoveryAttempts, pending: g.recoveryPending, failure: g.lastFailure,
          surfaces: document.querySelectorAll('#world-pixi-experimental').length,
        };
      });
      console.log(route, JSON.stringify(row));
      assert.equal(row.hero, hero);
      assert.equal(row.mode, 'webgl2');
      assert(row.active && row.bound && !row.pending && !row.failure);
      assert.equal(row.retries, 0);
      assert.equal(row.surfaces, 1);
      return row;
    };
    const back = () => page.evaluate(() => { Prototype.closeMenu(); window.returnToTitle(); });
    const save = () => page.evaluate(() => localStorage.getItem(PrototypePersistence.saveKey('developer')));
    await page.goto('http://localhost/phone-game.html');
    const waitTitle = () => page.waitForFunction(
      () => window.Prototype && !Prototype.started && !document.getElementById('title-new').disabled,
    );
    await waitTitle();
    await title('developer');
    await choose('Ranger');
    const first = await ready('fresh', 'ranger');
    await page.evaluate(() => { Prototype.closeMenu(); window.background(1222703); });
    await waitTitle();
    await title('continue');
    const direct = await ready('direct after background', 'ranger');
    assert.equal(direct.rebinds, 0);
    assert.equal(direct.uploads, first.uploads);
    await back();
    await title('developer');
    await choose('Continue');
    const loaded = await ready('same save reloaded', 'ranger');
    assert.equal(loaded.rebinds, 1);
    assert(loaded.reused > 0);
    await back();
    const original = await save();
    assert.equal(JSON.parse(original).hero.class, 'ranger');
    await title('developer');
    await choose('New Developer Mode run');
    await choose('Mage');
    assert.deepEqual(answers, [false]);
    assert.equal(await save(), original);
    assert.equal(await page.evaluate(() => Prototype.started), false);
    await page.evaluate(() => window.background(21000));
    await page.reload();
    await waitTitle();
    assert.equal(await save(), original);
    await title('developer');
    await choose('Continue');
    await ready('reload after cancel', 'ranger');
    await back();
    replace = true;
    await title('developer');
    await choose('New Developer Mode run');
    await choose('Mage');
    assert.deepEqual(answers, [false, true]);
    const changed = await ready('replacement', 'mage');
    assert.equal(changed.rebinds, 1);
    assert(changed.reused > 0);
    assert.equal(JSON.parse(await save()).hero.class, 'mage');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
