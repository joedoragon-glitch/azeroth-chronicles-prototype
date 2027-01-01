'use strict';
// Bounded menu-only acceptance; no combat, GPU certification or full browser journey.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const playwright = require('playwright');
const root = path.resolve(__dirname, '..');
const engine = process.env.BROWSER_ENGINE || 'chromium';
const output = path.join(root, 'test-artifacts', 'regional-atlas', engine);
fs.mkdirSync(output, { recursive: true });
const mime = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
};
const server = http.createServer((req, res) => {
  try {
    const rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '');
    const file = path.resolve(root, rel || 'index.html');
    if (
      !file.startsWith(root + path.sep) ||
      !fs.existsSync(file) ||
      fs.statSync(file).isDirectory()
    ) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    res.writeHead(500);
    res.end();
  }
});
function overlaps(a, b) {
  if (!a || !b) return false;
  return (
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1 &&
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1
  );
}
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  let browser;
  try {
    // The focused Ubuntu runner provides Chrome without a Playwright download.
    const executablePath = engine === 'chromium'
      ? process.env.CHROMIUM_EXECUTABLE ||
        (process.env.GITHUB_ACTIONS && fs.existsSync('/usr/bin/google-chrome')
          ? '/usr/bin/google-chrome'
          : undefined)
      : undefined;
    browser = await playwright[engine].launch({ executablePath });
    for (const phone of [true, false]) {
      const lang = phone ? 'es' : 'en';
      const page = await browser.newPage({
        viewport: phone ? { width: 800, height: 375 } : { width: 1280, height: 720 },
        hasTouch: phone,
        deviceScaleFactor: phone ? 2 : 1,
      });
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      await page.addInitScript((l) => {
        localStorage.setItem('azeroth-display-language-v1', l);
        localStorage.setItem('azeroth-pixi-settings-baseline-v1', 'applied');
        localStorage.setItem('azeroth-renderer-webgl-primary-v1', 'applied');
        localStorage.setItem('azeroth-renderer-choice-v1', 'canvas2d');
      }, lang);
      await page.goto(
        'http://127.0.0.1:' + server.address().port + (phone ? '/phone.html' : '/index.html'),
      );
      if (phone)
        await page
          .frameLocator('#phone-game-frame')
          .locator('#title-screen')
          .waitFor({ state: 'attached', timeout: 15000 });
      const f = phone ? page.frame({ url: /phone-game.html/ }) : page.mainFrame();
      await f.waitForFunction(
        () => window.Prototype?.renderer && document.querySelector('#startup-update')?.hidden,
      );
      await f.locator('#title-new').click();
      await f.getByRole('button', { name: /Palad/i }).click();
      await f.locator('#modal[data-view="class-select"] button.menu-primary').click();
      await f.locator('#modal[data-view="new-adventure"] button.menu-primary').click();
      await f.waitForFunction(
        () =>
          window.Prototype?.started &&
          document.querySelector('#title-screen')?.hidden &&
          document.querySelector('#scene-loading')?.hidden !== false,
        null,
        { timeout: 90000 },
      );
      assert.equal(await f.locator('#order-button').count(), 0);
      assert.equal(await f.locator('#touch-interact-button').count(), 1);
      // Exercise the real two cue painters, independent of GPU availability.
      const samples = await f.evaluate(() => {
        const { game, renderer } = Prototype;
        const captain = game.visibleNPCs().find((n) => n.kind === 'recruiter');
        const origin = { x: game.hero.x, y: game.hero.y };
        const proto = CanvasRenderingContext2D.prototype,
          fill = proto.fillText;
        const rows = [];
        let marks = 0;
        try {
          proto.fillText = function (text, ...args) {
            if (text === '!' && this.font.includes('23px')) marks++;
            return fill.call(this, text, ...args);
          };
          for (const layer of ['full', 'overlay']) {
            renderer.setRenderLayer(layer);
            for (const distance of [220, 221, 286, 287]) {
              game.hero.x = captain.x + distance;
              game.hero.y = captain.y;
              marks = 0;
              renderer.draw();
              rows.push([
                layer,
                distance,
                marks,
                renderer.labelVisible({ ...captain, renderKind: 'npc' }),
              ]);
            }
          }
        } finally {
          proto.fillText = fill;
          Object.assign(game.hero, origin);
          renderer.setRenderLayer('full');
        }
        return rows;
      });
      for (const [layer, distance, marks, label] of samples) {
        assert.equal(marks, Number(distance <= 286), JSON.stringify({ layer, distance, marks }));
        assert.equal(label, distance <= 220);
      }
      console.log('PASS', lang, 'objective and label boundaries, Canvas and Pixi overlay');
      for (const id of ['vale', 'march', 'highlands', 'frontier', 'crown']) {
        await f.evaluate((id) => {
          Prototype.closeMenu();
          const g = Prototype.game;
          g.tick = () => {};
          g.enter(id);
          Prototype.updateHUD();
        }, id);
        await page.keyboard.press('z');
        await f.locator('.atlas-ground').waitFor({ timeout: 5000 });
        // Check the actual ground layer underneath badges, at both pixel ratios.
        const edgeLeaks = await f.locator('.atlas-ground').evaluate((canvas) => {
          const { width, height } = canvas;
          const data = canvas.getContext('2d').getImageData(0, 0, width, height).data;
          const inset = Math.floor(12 * width / canvas.clientWidth);
          for (let y = 0; y < height; y++)
            for (let x = 0; x < width; x++) {
              if (x >= inset && x < width - inset && y >= inset && y < height - inset) continue;
              const offset = 4 * (y * width + x);
              if (data[offset] !== 33 || data[offset + 1] !== 22 ||
                  data[offset + 2] !== 45 || data[offset + 3] !== 255) return { x, y };
            }
          return null;
        });
        assert.equal(edgeLeaks, null, id + ' must keep terrain out of all four margins');
        const capture = (suffix) =>
          page.screenshot({ path: path.join(output, lang + id + suffix + '.png') });
        const visible = f.locator('.atlas-pin:visible');
        const geometry = () =>
          visible.evaluateAll((buttons) =>
            buttons.map((b) => {
              const { x, y, width, height } = b.getBoundingClientRect();
              return { x, y, width, height, title: b.title };
            }),
          );
        const press = (b) => (phone ? b.tap() : b.click());
        const before = await geometry();
        const initialCount = await f.locator('.atlas-pin').count();
        if (phone && id === 'vale') {
          await page.setViewportSize({ width: 375, height: 800 });
          await page.waitForFunction(() => innerWidth < innerHeight);
          await page.setViewportSize({ width: 800, height: 375 });
          await f.waitForFunction(
            (w) => document.querySelector('.atlas-ground').clientWidth === w,
            800,
          );
        }
        assert(before.length >= 2);
        assert.equal(await f.locator('#message').isVisible(), false);
        assert.equal(
          await f
            .locator('.atlas-pin')
            .evaluateAll((bs) => bs.some((b) => b.textContent.includes('?'))),
          false,
        );
        const check = (list) =>
          list.forEach((b, i) => {
            assert(b.width >= 44 && b.height >= 44, JSON.stringify(b));
            for (const a of list.slice(0, i))
              assert(
                Math.abs(a.x - b.x) >= 43.95 || Math.abs(a.y - b.y) >= 43.95,
                JSON.stringify([a, b]),
              );
          });
        check(before);
        const unknown = f.locator('.atlas-face.unknown').first();
        assert(await unknown.isVisible());
        await press(unknown);
        assert.match(await f.locator('.atlas-fact').innerText(), /Defeat it|Derrótalo/);
        // Previous regions can reveal a shared species. An unknown face must
        // not add a caption, but known packs keep their desktop labels.
        const knownPacks = await f.evaluate(() =>
          Prototype.game.atlasPopulations().filter(p => p.faces.some(face => face.known)).length,
        );
        assert.equal(await f.locator('.atlas-species').count(), phone ? 0 : knownPacks);
        assert.deepEqual(await geometry(), before);
        await press(unknown);
        assert.equal(await f.locator('.atlas-fact').count(), 0);
        await capture('');
        await press(f.locator('.atlas-key'));
        assert.deepEqual(await geometry(), before);
        assert.match(
          await f.locator('#modal-actions').innerText(),
          /Sites visited|Lugares visitados/,
        );
        // Generic menu canvas margins once pushed the drawings below their badges.
        const misaligned = await f.locator('.atlas-pin:visible .atlas-icon > canvas, .atlas-face > canvas')
          .evaluateAll(nodes => nodes.filter(node => {
            const a = node.getBoundingClientRect(), b = node.parentElement.getBoundingClientRect();
            return Math.abs(a.x + a.width / 2 - b.x - b.width / 2) > 1 ||
              Math.abs(a.y + a.height / 2 - b.y - b.height / 2) > 1;
          }).length);
        assert.equal(misaligned, 0, id + ' centered artwork');
        assert.equal(await f.locator('.atlas-column').count(), 2);
        await capture('key');
        await press(f.locator('.atlas-dismiss'));
        assert.deepEqual(await geometry(), before);
        const minor = lang === 'es' && id === 'frontier'
          ? 'Aldea quemada' : await f.evaluate(() => Prototype.game.definition().minor);
        const pin = f.locator('.atlas-pin:visible').filter({ hasText: minor });
        if (phone) await press(pin);
        else {
          await pin.focus();
          await page.keyboard.press('Enter');
        }
        assert.equal(
          await pin.getAttribute('aria-pressed'),
          (await f.locator('.atlas-choice').count()) ? 'false' : 'true',
        );
        if (await f.locator('.atlas-choice').count())
          await press(f.locator('.atlas-choice').filter({ hasText: minor }));
        assert.equal(await f.locator('#modal-actions h3').textContent(), minor);
        assert.equal(await f.evaluate(() => Prototype.game.hero.order), null);
        assert(await f.locator('.atlas-go').isVisible());
        await capture('route');
        await press(f.locator('.atlas-key'));
        await press(f.locator('.atlas-dismiss'));
        assert.equal(await f.locator('#modal-actions h3').textContent(), minor);
        assert.deepEqual(await geometry(), before);
        await press(f.locator('.atlas-dismiss'));
        await f.evaluate(() => {
          Prototype.closeMenu();
          const g = Prototype.game;
          // Dense layout fixture. Real kill/restore receipts are exercised in monster-atlas.
          for (const { faces } of g.atlasPopulations())
            for (const { e } of faces) g.s.discovered['atlas:' + g.atlasIdentity(e)] = true;
          for (const n of g.visibleNPCs())
            if (n.kind === 'landmark' || n.sideDungeon)
              g.s.discovered[g.zoneId + ':' + n.id] = true;
        });
        await page.keyboard.press('z');
        await f.locator('.atlas-ground').waitFor();
        const dense = await geometry();
        check(dense);
        const face = f.locator('.atlas-face').first();
        assert.equal(await f.locator('.atlas-face.unknown').count(), 0);
        assert.equal(await f.locator('.atlas-species').count() > 0, !phone);
        assert.equal(await f.locator('.atlas-face').count(),
          await f.evaluate(() => Prototype.game.atlasPopulations().flatMap(p => p.faces).length));
        await press(face);
        assert.match(await f.locator('.atlas-fact').innerText(), /Level |Nivel /);
        await press(face);
        assert.deepEqual(await geometry(), dense);
        await capture('visited');
        assert((await f.locator('.atlas-pin').count()) > initialCount);
        console.log('PASS', lang, id, before.length, dense.length);
        if (id === 'vale') {
          if (phone) {
            await f.evaluate(() => Prototype.input.select('phoneLayout', 'left-hand'));
          }
          const destination = f.locator('.atlas-pin:visible').filter({ hasText: minor });
          await press(destination);
          if (await f.locator('.atlas-choice').count())
            await press(f.locator('.atlas-choice').filter({ hasText: minor }));
          await press(f.locator('.atlas-go'));
          assert(await f.evaluate(() => Prototype.navigationState.active));
          const cancel = f.locator('#cancel-navigation-button');
          assert(await cancel.isVisible());
          const box = await cancel.boundingBox();
          for (const selector of [
            '#hud',
            '#joystick',
            '#skills',
            '#target-button',
            '#recall-button',
          ]) {
            const control = f.locator(selector);
            if (await control.isVisible())
              assert(!overlaps(box, await control.boundingBox()), selector + ' overlaps cancel');
          }
          await page.keyboard.press('w');
          assert(
            await f.evaluate(
              () => Prototype.navigationState.active && !Prototype.navigationState.autopilot,
            ),
          );

          await page.keyboard.press('z');
          assert(await cancel.isHidden());
          if (phone) await press(f.locator('.atlas-tools button').last());
          else {
            await page.keyboard.press('Escape');
            await press(cancel);
          }
          assert.equal(await f.evaluate(() => Prototype.trackedWaypoint), null);
        }
      }
      await page.close();
      assert.deepEqual(errors, []);
    }
  } finally {
    await browser?.close();
  }
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
