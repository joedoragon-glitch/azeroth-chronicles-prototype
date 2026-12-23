'use strict';
// Focused real-shell input, dispatch and visible-form checks. No game/device matrix.
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const relative = new URL(req.url, 'http://localhost').pathname;
  const file = path.resolve(root, '.' + (relative === '/' ? '/index.html' : relative));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    'Content-Type',
    {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.webp': 'image/webp',
    }[path.extname(file)] || 'application/octet-stream',
  );
  fs.createReadStream(file).pipe(res);
});
(async () => {
  let browser;
  try {
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE,
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
    });
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://127.0.0.1:' + server.address().port + '/phone-game.html');
    await page.waitForFunction(() => window.Prototype?.game);
    await page.locator('#language-welcome [data-language=en]').click();
    await page.locator('#title-new').click();
    await page
      .getByRole('button', { name: /paladin/i })
      .first()
      .click();
    await page.locator('#modal-actions button.menu-primary').click();
    await page.waitForFunction(
      () => Prototype.started && !Prototype.sceneLoading && document.getElementById('modal').hidden,
    );
    // Real touch dispatch through the phone canvas with the renderer running.
    const pos = await page.evaluate(async () => {
      const g = Prototype.game;
      const npc = g.visibleNPCs().find((n) => n.kind === 'recruiter');
      Object.assign(g.hero, { x: npc.x - 185, y: npc.y, order: null });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const p = Prototype.renderer.screen(npc);
      return { x: p.x, y: p.y - 14, id: npc.id, el: document.elementFromPoint(p.x, p.y - 14)?.id };
    });
    assert.equal(pos.el, 'world', JSON.stringify(pos));
    await page.touchscreen.tap(pos.x, pos.y);
    await page.waitForFunction((id) => Prototype.game.hero.order?.tapNPC === id, pos.id, {
      timeout: 4000,
    });
    await page.waitForFunction(() => !document.querySelector('#modal').hidden, null, {
      timeout: 8000,
    });
    assert.equal(await page.evaluate(() => Prototype.game.hero.order), null);
    await page.evaluate(() => Prototype.closeMenu());
    assert.deepEqual(errors, []);
    await page.evaluate(() => {
      const g = Prototype.game;
      window.queueClock = 100;
      g.castMovementBasic = () => false; // Count only player-requested casts.
      g.setPartyChargeClock(() => queueClock);
      g.tick = () => {};
      Prototype.renderer.draw = () => {}; // Exercise live input and HUD without painting the frozen world.
      g.blocked = () => false;
      g.line = () => true;
      g.clearSegment = () => true;
      window.queueCasts = [];
      const cast = g.cast;
      g.cast = function (slot, target, charged, ...rest) {
        const ok = cast.call(this, slot, target, charged, ...rest);
        if (ok)
          queueCasts.push({
            slot,
            charged: !!charged,
            time: queueClock,
            cd: (charged ? this.hero.chargedCd : this.hero.cd)[slot - 1],
          });
        return ok;
      };
      window.queueReset = (cls = 'mage', cd = 1, slot = 2) => {
        Prototype.openMenu('Input reset', '', []);
        Prototype.closeMenu();
        g.clearPartyCharges();
        g.enter('vale');
        Prototype.updateHUD(); // Entering town clears the previous case. Menus preserve the queue.
        g.s.mercyTime = 0;
        g.s.recallActive = false;
        Prototype.frameSkip.suspend(); // Reset frame history after synchronous fixture transitions.
        Object.assign(g.hero, {
          class: cls,
          x: 600,
          y: 1400,
          hp: 50,
          maxHp: 1000,
          mp: 1000,
          maxMp: 1000,
          order: null,
          shieldStance: 0,
          shieldRank: 0,
          supportEffects: [],
          deathRollHeld: false,
          keeperHeld: false,
        });
        delete g.hero.silenceField;
        g.hero.skills = Array(8).fill(1);
        g.hero.talents = [0, 0, 0, 0];
        g.hero.cd = Array(8).fill(0);
        g.hero.chargedCd = Array(8).fill(0);
        g.hero.cd[slot - 1] = cd;
        g.hero.chargedCd[slot - 1] = cd; // Independent forms must both be cooling in this fixture.
        g.s.party = [g.unit('soldier', 620, 1400)];
        g.zone().props = [];
        g.zone().npcs = [];
        g.zone().nodes = [];
        g.zone().buildings = [];
        const e = g.makeEnemy(
          {
            species: 'goblin',
            name: 'Input target',
            level: 1,
            hp: 100000,
            damage: 0,
            gold: 0,
            xp: 0,
          },
          { x: 680, y: 1400 },
        );
        g.zone().enemies = [e];
        g.engage(e);
        g.manualHeroTargetId = e.id;
        g.manualHeroTargetLocked = true;
        g.s.heroTarget = e.id;
        g.s.projectiles = [];
        g.effects = [];
        queueCasts = [];
        Prototype.updateHUD();
      };
    });
    const reset = async (cls = 'mage', cd = 1, slot = 2) => {
      await page.evaluate((a) => queueReset(...a), [cls, cd, slot]);
      await page.waitForFunction(() => !Prototype.frameSkip.emergency);
    };

    const state = () =>
      page.evaluate(() => ({
        queue: Prototype.queuedChargePresentation(),
        charge: Prototype.chargePresentation(),
        casts: queueCasts,
        normal: document.querySelector('#skill-2 small').textContent,
        charged: document.querySelector('#charged-skill-2 small')?.textContent,
        normalForm: document.querySelector('#skill-2').dataset.queuedForm,
        chargedForm: document.querySelector('#charged-skill-2')?.dataset.queuedForm,
      }));
    const tap = async (slot = 2, charged = false) => {
      await page.locator('#' + (charged ? 'charged-skill-' : 'skill-') + slot).tap();
    };
    const step = (dt) =>
      page.evaluate(async (dt) => {
        queueClock += dt;
        const h = Prototype.game.hero;
        h.cd = h.cd.map((x) => Math.max(0, x - dt));
        h.chargedCd = h.chargedCd.map((x) => Math.max(0, x - dt));
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        Prototype.updateHUD();
      }, dt);
    fs.mkdirSync(path.join(root, 'test-artifacts'), { recursive: true });
    // Normal is immediate even during independent Charged recovery.
    await reset('mage', 0);
    await page.evaluate(() => {
      Prototype.game.hero.chargedCd[1] = 3;
      Prototype.updateHUD();
    });
    assert.equal((await state()).charged, '3.0s');
    await tap();
    assert.deepEqual(
      (await state()).casts.map((c) => c.charged),
      [false],
    );
    assert.equal((await state()).charged, '3.0s');

    // Charged can begin immediately despite Normal recovery. No gesture delay.
    await reset('mage', 0);
    await page.evaluate(() => {
      Prototype.game.hero.cd[1] = 3;
      Prototype.updateHUD();
    });
    await tap(2, true);
    assert.equal((await state()).charge.state, 'charging');
    assert.equal((await state()).charged, '0%');
    assert.equal((await state()).normal, '3.0s');
    await step(0.64);
    assert.equal((await state()).casts.length, 0);
    await step(0.02);
    assert.deepEqual(
      (await state()).casts.map((c) => c.charged),
      [true],
    );

    // Opposite forms are explicit, independently displayed and ordered per slot.
    await reset('mage', 1);
    await tap(2, true);
    await tap(2);
    assert.deepEqual(
      (await state()).queue.map((q) => q.charged),
      [true, false],
    );
    assert.equal((await state()).normalForm, 'normal');
    assert.equal((await state()).chargedForm, 'charged');
    await step(1);
    await step(0.66);
    await step(0.02);
    assert.deepEqual(
      (await state()).casts.map((c) => c.charged),
      [true, false],
    );

    // A sustained touch to the normal button never upgrades it to Charged.
    await reset('mage', 1);
    const box = await page.locator('#skill-2').boundingBox();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 7 }],
    });
    await step(0.7);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.deepEqual(
      (await state()).queue.map((q) => q.charged),
      [false],
    );
    await step(0.31);
    assert.deepEqual(
      (await state()).casts.map((c) => c.charged),
      [false],
    );
    await cdp.detach();

    // Even a hit before the old selection threshold can interrupt phone preparation.
    await reset('mage', 0);
    await tap(2, true);
    await step(0.1);
    await page.evaluate(() => {
      const g = Prototype.game;
      g.hero.hp = 500;
      g.recordPartyChargeDamage(g.hero, 100);
    });
    await step(0.01);
    assert.equal((await state()).charge, null);
    await step(1);
    assert.equal((await state()).casts.length, 0);

    // Every learned slot is independently addressable on the two rows.
    for (let slot = 1; slot <= 8; slot++) {
      for (const charged of [false, true]) {
        await reset('ranger', 1, slot);
        await tap(slot, charged);
        assert.deepEqual(
          (await state()).queue.map((q) => [q.slot, q.charged]),
          [[slot, charged]],
        );
        await step(1);
        if (charged) {
          const time = await page.evaluate(
            (slot) => Prototype.game.skillPreparationTime(slot),
            slot,
          );
          await step(time + 0.02);
        }
        assert.deepEqual(
          (await state()).casts.map((c) => [c.slot, c.charged]),
          [[slot, charged]],
        );
      }
    }

    // Shared recovery is not converted into independent recovery by the UI.
    await reset('paladin', 0, 2);
    await tap(2, true);
    await step(0.66);
    assert(
      await page.evaluate(
        () =>
          Prototype.game.skillFormWait(2, false) > 0 && Prototype.game.skillFormWait(2, true) > 0,
      ),
    );

    // Both forms are concealed by rank and remain at their corresponding slot.
    await reset('mage', 0);
    await page.evaluate(() => {
      Prototype.game.hero.skills = [1, 0, 0, 0, 0, 0, 0, 0];
      Prototype.updateHUD();
    });
    assert(await page.locator('#skill-2').isHidden());
    assert(await page.locator('#charged-skill-2').isHidden());

    // Shared cooldown relationships, advanced skill timing, and row geometry.
    for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
      await reset(cls, 0, 8);
      const timing = await page.evaluate(() => Prototype.game.skillPreparationTime(8));
      await tap(8, true);
      await step(timing - 0.01);
      assert.equal((await state()).casts.length, 0, cls);
      await step(0.02);
      assert.deepEqual(
        (await state()).casts.map((c) => c.charged),
        [true],
        cls,
      );
    }
    await reset('mage', 0);
    for (const size of [
      { width: 844, height: 390 },
      { width: 375, height: 800 },
    ]) {
      await page.setViewportSize(size);
      for (const layout of ['right-hand', 'left-hand']) {
        await page.evaluate((layout) => {
          document.body.dataset.phoneLayout = layout;
          Prototype.updateHUD();
        }, layout);
        const bounds = await page.evaluate(() => {
          return Array.from({ length: 8 }, (_, i) => {
            const a = document.getElementById('skill-' + (i + 1)).getBoundingClientRect();
            const b = document.getElementById('charged-skill-' + (i + 1)).getBoundingClientRect();
            return {
              x: a.x,
              y: a.y,
              w: a.width,
              h: a.height,
              cx: b.x,
              cy: b.y,
              cw: b.width,
              ch: b.height,
            };
          });
        });
        for (const b of bounds) {
          assert(b.cy + b.ch <= b.y + 1 && Math.abs(b.cx - b.x) < 1, JSON.stringify(b));
          assert(
            b.x >= 0 &&
              b.x + b.w <= size.width &&
              b.y + b.h <= size.height &&
              b.w >= 39 &&
              b.h >= 40,
            JSON.stringify(b),
          );
        }
        await page.screenshot({
          path: path.join(
            root,
            'test-artifacts',
            'phone-skill-' + size.width + '-' + layout + '.png',
          ),
        });
      }
    }
    await page.locator('#menu-button').click();
    await page.getByRole('button', { name: /^Settings/ }).click();
    await page.getByRole('button', { name: /^Language/ }).click();
    await page.getByRole('button', { name: /^Español/ }).click();
    await page.evaluate(() => Prototype.closeMenu());
    await reset('mage', 0);
    assert((await page.locator('#charged-skill-2').getAttribute('aria-label')).includes('Cargada'));
    assert((await page.locator('#skill-2').getAttribute('aria-label')).includes('Normal'));
    await page.evaluate(() => Prototype.platform.select('desktop'));
    assert.equal(await page.locator('#charged-skill-1').count(), 0);
    await reset('mage', 0);
    await page.keyboard.down('k');
    await step(0.36);
    await page.keyboard.up('k');
    await step(0.3);
    assert.deepEqual(
      (await state()).casts.map((c) => c.charged),
      [true],
    );
    await page.evaluate(() => Prototype.platform.select('phone'));
    assert.equal(await page.locator('#charged-skill-1').count(), 1);
    assert.deepEqual(errors, []);
    console.log(
      'PASS explicit phone forms: immediate input, full charge preparation, mixed order, interruption, four classes, portrait/landscape and desktop gesture.',
    );
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
