// Focused Chromium touch acceptance for the default phone floating joystick.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const name = decodeURIComponent((req.url || '/').split('?')[0].replace(/^\//, ''));
  const file = path.resolve(root, name || 'phone.html');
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
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
    '.json': 'application/json',
  };
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
(async () => {
  let browser;
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
    for (const size of [
      { width: 800, height: 375 },
      { width: 740, height: 360 },
      { width: 844, height: 390, leftHand: true },
    ]) {
      const page = await browser.newPage({ viewport: size, isMobile: true, hasTouch: true });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await require('./helpers/hud-browser.cjs').start(
        page,
        'http://127.0.0.1:' + server.address().port,
      );
      assert.equal(await page.evaluate(() => Prototype.input.preferences.joystickMode), 'floating');
      await page.evaluate((leftHand) => {
        const game = Prototype.game;
        game.enter('vale');
        game.zone().enemies = [];
        game.zone().npcs = [];
        game.zone().nodes = [];
        game.zone().buildings = [];
        game.s.party = [];
        Object.assign(game.hero, { x: 1100, y: 600, order: null, path: [] });
        if (leftHand) {
          Prototype.input.select('phoneLayout', 'left-hand');
          document.body.dataset.phoneLayout = 'left-hand';
        }
        Prototype.updateHUD();
      }, !!size.leftHand);
      const start = { x: 60, y: size.height - 48 };
      const before = await page.evaluate(() => ({
        x: Prototype.game.hero.x,
        y: Prototype.game.hero.y,
      }));
      const session = await page.context().newCDPSession(page);
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: start.x, y: start.y, id: 11 }],
      });
      await page.waitForFunction(() =>
        document.body.classList.contains('floating-joystick-active'),
      );
      assert(
        await page.locator('#target-button').isVisible(),
        'stationary accepted touch reveals Target',
      );
      assert(await page.locator('#recall-button').isVisible());
      assert.equal(
        await page.locator('#joystick').evaluate((e) => getComputedStyle(e).pointerEvents),
        'none',
      );
      assert.equal(
        await page.evaluate(() => Prototype.game.hero.order),
        null,
        'stationary touch does not issue route',
      );
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: start.x + 55, y: start.y - 8, id: 11 }],
      });
      await page.waitForFunction(
        (p) => {
          const hero = Prototype.game.hero;
          return Math.hypot(hero.x - p.x, hero.y - p.y) > 1;
        },
        before,
        { timeout: 4000 },
      );
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForFunction(
        () => !document.body.classList.contains('floating-joystick-active'),
      );
      assert.equal(await page.evaluate(() => Prototype.game.hero.order), null);
      await page.evaluate(() => {
        Prototype.game.hero.order = null;
        Prototype.game.hero.path = [];
      });
      await page.touchscreen.tap(start.x, start.y);
      assert.equal(
        await page.evaluate(() => Prototype.game.hero.order),
        null,
        'tap in thumb zone does not navigate',
      );
      // Sweep the real input layer after the adaptive command buttons appear.
      // Synthetic contacts can exercise capture loss without a physical pointer.
      const grid = await page.evaluate(() => {
        const w = document.getElementById('world'),
          prior = w.setPointerCapture;
        w.setPointerCapture = () => {};
        const event = (type, id, x, y, isPrimary = false) =>
          w.dispatchEvent(
            new PointerEvent(type, {
              pointerType: 'touch',
              pointerId: id,
              clientX: x,
              clientY: y,
              bubbles: true,
              cancelable: true,
              isPrimary,
            }),
          );
        const active = () => document.body.classList.contains('floating-joystick-active');
        const test = (x, y) => {
          event('pointerdown', 44, x, y);
          const ok = active();
          event('pointercancel', 44, x, y);
          return ok;
        };
        const miss = [];
        let count = 0;
        try {
          for (let y = innerHeight - 115; y < innerHeight; y += 10)
            for (let x = 5; x < 200; x += 10) {
              if (document.elementFromPoint(x, y) !== w) continue;
              count++;
              if (!test(x, y)) miss.push([x, y]);
            }
          event('pointerdown', 88, innerWidth * 0.55, innerHeight * 0.53, true);
          const second = test(60, innerHeight - 48);
          event('pointerup', 88, innerWidth * 0.55, innerHeight * 0.53);
          event('pointerdown', 71, 54, innerHeight - 52, true);
          event('pointerdown', 72, 64, innerHeight - 52, true);
          event('pointercancel', 71, 54, innerHeight - 52);
          const recovered = active();
          event('pointercancel', 72, 64, innerHeight - 52);
          return {
            count,
            miss,
            second,
            recovered,
            ended: !active(),
            order: Prototype.game.hero.order,
          };
        } finally {
          w.setPointerCapture = prior;
        }
      });
      assert(grid.count > 150);
      assert.deepEqual(grid.miss, []);
      assert(grid.second && grid.recovered && grid.ended);
      assert.equal(grid.order, null);
      const dispatch = (type, points) =>
        session.send('Input.dispatchTouchEvent', { type, touchPoints: points });
      const active = () =>
        page.evaluate(() => document.body.classList.contains('floating-joystick-active'));
      const held = { x: Math.round(size.width * 0.55), y: Math.round(size.height * 0.53), id: 12 };
      await dispatch('touchStart', [held]);
      await dispatch('touchStart', [held, { ...start, id: 13 }]);
      assert(await active(), 'world contact cannot lock out the movement thumb');
      await dispatch('touchEnd', [{ ...start, id: 13 }]);
      assert(!(await active()), 'lifting only the movement thumb releases the ring');
      await dispatch('touchEnd', []);
      assert.equal(await page.evaluate(() => Prototype.game.hero.order), null);
      const edge = { x: 231, y: size.height - 132, id: 15 };
      await dispatch('touchStart', [edge]);
      assert(!(await active()), 'outside the core a touch starts as a tap');
      await dispatch('touchMove', [{ ...edge, x: edge.x + 5 }]);
      assert(!(await active()), 'small thumb tremor does not steal the tap');
      await dispatch('touchMove', [{ ...edge, x: edge.x + 8 }]);
      await page.waitForFunction(
        () => document.body.classList.contains('floating-joystick-active'),
        null,
        { timeout: 2000 },
      );
      await dispatch('touchEnd', []);
      assert(!(await active()));
      assert.equal(await page.evaluate(() => Prototype.game.hero.order), null);
      // Place a real NPC under the thumb and test both interpretations.
      const hit = await page.evaluate(({ x, y }) => {
        const { game, renderer } = Prototype;
        const pos = renderer.world(x, y + 12);
        game.zone().npcs.push({ ...pos, id: 'thumb-npc', kind: 'supplier', name: 'Supplies' });
        return renderer.touchActor(x, y);
      }, start);
      assert.equal(hit?.id, 'thumb-npc');
      await dispatch('touchStart', [{ ...start, id: 20 }]);
      assert(await active());
      await dispatch('touchMove', [{ ...start, x: start.x + 36, id: 20 }]);
      await dispatch('touchMove', [{ ...start, id: 20 }]);
      await dispatch('touchEnd', []);
      assert.equal(
        await page.evaluate(() => Prototype.game.hero.order),
        null,
        'returning drag never approaches an NPC',
      );
      await page.touchscreen.tap(start.x, start.y);
      assert.equal(await page.evaluate(() => Prototype.game.hero.order?.tapNPC), 'thumb-npc');
      await page.evaluate(() => {
        const g = Prototype.game;
        g.hero.order = null;
        g.hero.path = [];
        g.zone().npcs = [];
      });
      assert.equal(await page.locator('#menu-button').isVisible(), true);
      await page.locator('#menu-button').tap();
      assert(await page.locator('#joystick').isHidden(), 'menus hide gameplay movement');
      assert.equal(await page.locator('#joystick').getAttribute('aria-hidden'), 'true');
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#joystick').getAttribute('aria-hidden'), 'true');
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS floating touch input/menu override ' + size.width + 'x' + size.height);
    }
  } finally {
    await browser?.close();
    server.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
