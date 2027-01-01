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
    await page.locator('#modal[data-view="class-select"] button.menu-primary').click();
    await page.locator('#modal[data-view="new-adventure"] button.menu-primary').click();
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
        document.activeElement?.blur(); // Space activates a focused menu control.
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
    // Exercise keyboard thresholds separately from explicit button clicks.
    await page.evaluate(() => Prototype.platform.select('desktop'));
    const keys = ['j','k','l','u','i','Space','o','n'];
    const down = (slot = 2) => page.keyboard.down(keys[slot-1]);
    const up = (slot = 2) => page.keyboard.up(keys[slot-1]);
    const tap = async (slot = 2, id = 91) => {
      await down(slot, id);
      await up(slot, id);
    };
    const step = (dt) =>
      page.evaluate(async (dt) => {
        queueClock += dt;
        Prototype.game.hero.cd = Prototype.game.hero.cd.map((x) => Math.max(0, x - dt));
        Prototype.game.hero.chargedCd = Prototype.game.hero.chargedCd.map((x) =>
          Math.max(0, x - dt),
        );
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        Prototype.updateHUD();
      }, dt);
    const state = () =>
      page.evaluate(() => ({
        queue: Prototype.queuedChargePresentation(),
        charge: Prototype.chargePresentation(),
        casts: queueCasts,
        order: Prototype.game.hero.order,
        label: document.querySelector('#skill-2 small').textContent,
        upper: document.querySelector('#charged-skill-2 small').textContent,
        upperForm: document.querySelector('#charged-skill-2').dataset.queuedForm,
        form: document.querySelector('#skill-2').dataset.queuedForm,
      }));
    let cases = 0;
    const hold = async (slot = 2, seconds = 0.37, id = 91) => {
      await down(slot, id);
      await step(seconds);
      await up(slot, id);
    };
    for (const cls of ['paladin', 'mage', 'ranger'])
      for (const seconds of [0, 0.37, 0.7]) {
        await reset(cls);
        if (seconds) await hold(2, seconds);
        else await tap();
        let s = await state();
        const charged = seconds > 0;
        assert.equal(s.queue.length, 1);
        assert.equal(s.queue[0].charged, charged);
        assert.equal(charged ? s.upperForm : s.form, charged ? 'charged' : 'normal');
        assert((charged ? s.upper : s.label).startsWith('Q1'));
        assert.equal(s.queue[0].color, charged ? '#f6d77a' : '#9dc6dd');
        await step(1);
        s = await state();
        if (charged) {
          assert.equal(s.casts.length, 0);
          assert.equal(s.charge.state, 'charging');
          await step(0.64);
          assert.equal((await state()).casts.length, 0);
          await step(0.02);
          s = await state();
        }
        assert.equal(s.casts.length, 1);
        assert.equal(s.casts[0].charged, charged);
        assert.equal(
          s.casts[0].cd,
          await page.evaluate((charged) => Prototype.game.skillCooldown(2, charged), charged),
        );
        await step(0.8);
        assert.equal((await state()).casts.length, 1);
        cases++;
      }
    for (let slot = 1; slot <= 8; slot++)
      for (const charged of [false, true]) {
        await reset('ranger', 1, slot);
        if (charged) await hold(slot);
        else await tap(slot);
        await step(1);
        if (charged) await step((await page.evaluate(slot => Prototype.game.skillPreparationTime(slot), slot)) + 0.02);
        const casts = (await state()).casts;
        assert.equal(casts.length, 1, `slot ${slot}`);
        assert.equal(casts[0].charged, charged);
        cases++;
      }
    // No second-tap delay: normal fires at cooldown expiry after release.
    await reset('mage', 0.05);
    await tap();
    await step(0.06);
    assert.equal((await state()).casts.length, 1);
    assert(!(await state()).casts[0].charged);
    cases++;
    // Hold across expiry: no normal release or charge preload.
    await reset('mage', 0.05);
    await down();
    await step(0.34);
    assert.equal((await state()).casts.length, 0);
    await step(0.02);
    assert((await state()).queue[0].charged);
    assert.equal((await state()).charge.state, 'charging');
    await up();
    await step(0.66);
    assert((await state()).casts[0].charged);
    cases++;
    await reset('mage', 0.05);
    await down();
    await step(0.34);
    await up();
    await step(0.01);
    assert.equal((await state()).casts.length, 0, 'ambiguous release cancels');
    assert.equal((await state()).queue.length, 0);
    cases++;
    // Boundaries and forgiving long holds select exactly one matching form.
    for (const seconds of [0.1, 0.29, 0.3, 0.349, 0.35, 0.351, 0.4, 0.65, 0.9]) {
      await reset('mage', 2);
      await hold(2, seconds);
      const charged = seconds >= 0.35;
      if (seconds >= 0.3 && !charged) {
        assert.equal((await state()).queue.length, 0);
        assert.equal((await state()).casts.length, 0);
        cases++;
        continue;
      }
      assert.equal((await state()).queue[0].charged, charged, `hold ${seconds}`);
      await step(2);
      if (charged) await step(0.66);
      const casts = (await state()).casts;
      assert.equal(casts.length, 1);
      assert.equal(casts[0].charged, charged);
      cases++;
    }
    // Double/repeated taps always remain normal. No hidden alternate gesture.
    await reset('mage', 2);
    for (const dt of [0, 0.05, 0.1, 0.3]) {
      await step(dt);
      await tap();
      assert(!(await state()).queue[0].charged);
    }
    await step(2);
    assert.equal((await state()).casts.length, 1);
    assert(!(await state()).casts[0].charged);
    cases++;
    // Ready-skill deliberate short hold commits full preparation.
    await reset('mage', 0);
    await tap();
    assert.equal((await state()).casts.length, 1);
    assert(!(await state()).casts[0].charged);
    await reset('mage', 0);
    await hold(2, 0.36);
    assert.equal((await state()).casts.length, 0);
    await step(0.28);
    assert.equal((await state()).casts.length, 0, 'no early release');
    await step(0.03);
    assert.equal((await state()).casts.length, 1, 'short hold finishes automatically');
    assert((await state()).casts[0].charged);
    await reset('mage', 0);
    await down();
    await step(0.66);
    assert.equal((await state()).casts.length, 0);
    await up();
    assert((await state()).casts[0].charged);
    cases++;
    // Mixed forms are independent; a longer unrelated cooldown never blocks readiness.
    await reset('mage', 2);
    await tap();
    await page.evaluate(() => (Prototype.game.hero.cd[0] = 0.5));
    await hold(1);
    await step(0.5);
    await step(0.66);
    assert.deepEqual(
      (await state()).casts.map((c) => [c.slot, c.charged]),
      [[1, true]],
    );
    await step(1);
    assert.deepEqual(
      (await state()).casts.map((c) => [c.slot, c.charged]),
      [
        [1, true],
        [2, false],
      ],
    );
    cases++;
    // Already-charged requests cannot be downgraded/restarted by repeated taps.
    await reset();
    await hold();
    await step(1);
    await step(0.3);
    const before = (await state()).charge.progress;
    await tap(2, 93);
    assert((await state()).charge.progress >= before);
    assert((await state()).queue[0].charged);
    await step(0.36);
    await step(0.02);
    assert.deepEqual((await state()).casts.map(c => c.charged), [true, false]);
    cases++;
    // Ready manual skills preserve pending requests.
    await reset();
    await tap();
    await tap(4, 92);
    assert((await state()).queue.some((x) => x.slot === 2 && !x.charged));
    await step(1);
    assert.deepEqual(
      (await state()).casts.map((c) => [c.slot, c.charged]),
      [
        [4, false],
        [2, false],
      ],
    );
    cases++;
    // A second pointer cannot release an existing contact.
    const pointer = (method, pointerId) => page.locator('#charged-skill-2').evaluate((el, [method, pointerId]) => {
      el.setPointerCapture = () => {};
      el[method]({pointerId,button:0,preventDefault(){}});
    }, [method,pointerId]);
    await reset();
    await pointer('onpointerdown',91);
    await pointer('onpointerup',92);
    assert.equal((await state()).queue.length,0);
    await pointer('onpointerup',91);
    assert((await state()).queue[0].charged);
    cases++;
    await reset();
    await pointer('onpointerdown',91);
    await pointer('onpointercancel',91);
    assert.equal((await state()).queue.length,0);
    cases++;
    for (const charged of [false, true]) {
      await reset();
      if (charged) await hold();
      else await tap();
      await page.keyboard.press('Backquote');
      assert.equal((await state()).queue.length, 1, 'Recall preserves hero requests');
      await reset();
      if (charged) await hold();
      else await tap();
      await page.evaluate(() => Prototype.openMenu('Inspect', '', []));
      assert.equal((await state()).queue.length, 1);
      await page.evaluate(() => Prototype.closeMenu());
      assert.equal((await state()).queue.length, 1);
      await reset();
      if (charged) await hold();
      else await tap();
      await page.evaluate(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA' }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyA' }));
        Prototype.game.hero.x = 200;
        Prototype.game.hero.y = 500;
      });
      await step(1);
      if (charged) await step(0.66);
      assert.equal((await state()).casts.length, 0);
      assert.equal((await state()).order, null);
      cases += 3;
    }
    await reset();
    await hold();
    await step(1);
    await step(0.3);
    await page.evaluate(() => {
      Prototype.game.hero.hp = 500;
      Prototype.game.hitParty(Prototype.game.hero, 100, 0, null, true);
    });
    await step(0.02);
    assert.equal((await state()).queue.length, 0);
    assert.equal((await state()).casts.length, 0);
    assert(
      await page.evaluate(
        () =>
          Prototype.game.hero.hp > 0 && Prototype.game.partyChargeRecovery(Prototype.game.hero) > 0,
      ),
    );
    cases++;
    // Genuine keyboard input follows the same tap/hold path.
    await reset();
    await page.keyboard.press('k');
    await step(0.1);
    await page.keyboard.press('k');
    assert(!(await state()).queue[0].charged);
    cases++;
    await reset();
    await page.keyboard.down('k');
    await step(0.36);
    await page.keyboard.up('k');
    assert((await state()).queue[0].charged);
    cases++;
    // Genuine touch double taps remain normal; upper button selects charged.
    await reset('mage', 2);
    let box = await page.locator('#skill-2').boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await step(0.15);
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    assert(!(await state()).queue[0].charged);
    cases++;
    await reset();
    box = await page.locator('#charged-skill-2').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await step(0.37);
    await page.mouse.up();
    assert((await state()).queue[0].charged);
    cases++;
    // Native emulated finger hold exercises browser touch -> pointer capture -> release.
    await reset();
    const touchSession = await page.context().newCDPSession(page);
    await touchSession.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        {
          x: box.x + box.width / 2,
          y: box.y + box.height / 2,
          id: 7,
          radiusX: 1,
          radiusY: 1,
          force: 1,
        },
      ],
    });
    await step(0.37);
    await touchSession.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert((await state()).queue[0].charged);
    await touchSession.detach();
    cases++;
    // Long frame / low cadence cannot turn a held request into an ordinary cast.
    await reset('mage', 0.05);
    await down();
    await step(2);
    assert((await state()).queue[0].charged);
    assert.equal((await state()).casts.length, 0);
    await up();
    await step(0.66);
    assert((await state()).casts[0].charged);
    cases++;
    for (const kind of ['death', 'zone']) {
      await reset();
      await tap();
      await page.evaluate((kind) => {
        if (kind === 'death') Prototype.game.hero.hp = 0;
        else Prototype.game.enter('march');
      }, kind);
      await step(0.02);
      assert.equal((await state()).queue.length, 0, kind);
      cases++;
    }
    // Real defeat/recovery may reuse the same hero and region.
    await reset();
    await tap();
    await page.evaluate(() => {
      Prototype.game.hero.hp = 5;
      Prototype.game.hitParty(Prototype.game.hero, 999999, 0, null, true);
      // This fixture disables tick. Advance the lethal roll through visible zero.
      Prototype.game.rollHp(Prototype.game.hero, 0.05);
    });
    await step(0.02);
    assert.equal((await state()).queue.length, 0);
    cases++;
    // Actual companion Heal keyboard shortcut queues one hero-directed request.
    await reset();
    await tap();
    await page.evaluate(() => {
      const g = Prototype.game,
        r = g.unit('archer', 630, 1400);
      r.healCd = 1;
      g.s.party.push(r);
      Prototype.updateHUD();
    });
    assert.equal(await page.locator('#health-potion').count(), 0);
    await page.keyboard.press('h');
    assert(await page.evaluate(() => !!Prototype.game.queuedRangerHeal()));
    await page.keyboard.press('h');
    await page.keyboard.press('h');
    await page.evaluate(() => {
      const g = Prototype.game;
      g.s.party.find((u) => u.type === 'archer').healCd = 0;
      g.autoRangerSupport();
      Prototype.updateHUD();
    });
    assert.equal(await page.evaluate(() => Prototype.game.queuedRangerHeal()), null);
    assert.equal(
      await page.evaluate(
        () => Prototype.game.hero.supportEffects.filter((e) => e.type === 'health').length,
      ),
      1,
    );
    assert.equal(
      await page.evaluate(() => Prototype.game.s.party.find((u) => u.type === 'archer').healCd),
      10,
    );
    assert(
      (await state()).queue.some((r) => r.slot === 2 && !r.charged),
      'companion healing preserves the independent hero skill request',
    );
    cases++;
    for (const cancel of ['recall', 'menu']) {
      await reset();
      await page.evaluate(() => {
        const g = Prototype.game,
          r = g.unit('archer', 630, 1400);
        r.healCd = 1;
        g.s.party.push(r);
        Prototype.updateHUD();
      });
      await page.keyboard.press('h');
      if (cancel === 'recall') await page.keyboard.press('Backquote');
      else await page.evaluate(() => Prototype.openMenu('Heal cancel', '', []));
      assert.equal(await page.evaluate(() => Prototype.game.queuedRangerHeal()), null);
      if (cancel === 'menu') await page.evaluate(() => Prototype.closeMenu());
      cases++;
    }
    // Preserve legacy gesture label coverage, then check real phone form controls.
    const out = path.join(root, 'test-artifacts/skill-queue-forms');
    fs.mkdirSync(out, { recursive: true });
    await reset('ranger', 3);
    await tap();
    await page.evaluate(() => (Prototype.game.hero.chargedCd[3] = 3));
    await down(4);
    await step(0.37);
    await up(4);
    await page.evaluate(() => {
      const g = Prototype.game,
        r = g.unit('archer', 630, 1400);
      r.healCd = 2.8;
      g.s.party.push(r);
      Prototype.updateHUD();
    });
    await page.keyboard.press('h');
    await page.screenshot({
      path: path.join(out, 'desktop-compact-queued-en.jpg'),
      type: 'jpeg',
      quality: 85,
    });
    const bounds = await page.locator('#skills > button').evaluateAll((els) =>
      els
        .filter((e) => !e.classList.contains('locked'))
        .map((e) => ({
          width: e.querySelector('small').clientWidth,
          scroll: e.querySelector('small').scrollWidth,
          text: e.querySelector('small').textContent,
        })),
    );
    assert(
      bounds.every((e) => e.scroll <= e.width + 1),
      JSON.stringify(bounds),
    );
    await page.locator('#menu-button').click();
    await page.getByRole('button', { name: /^Settings/ }).click();
    await page.getByRole('button', { name: /^Language/ }).click();
    await page.getByRole('button', { name: /^Español/ }).click();
    await page.evaluate(() => Prototype.closeMenu());
    await reset('ranger', 3);
    await tap();
    await page.evaluate(() => (Prototype.game.hero.chargedCd[3] = 3));
    await down(4);
    await step(0.37);
    await up(4);
    await page.evaluate(() => {
      const g = Prototype.game,
        r = g.unit('archer', 630, 1400);
      r.healCd = 2.8;
      g.s.party.push(r);
      Prototype.updateHUD();
    });
    await page.keyboard.press('h');
    assert((await state()).label.startsWith('Q1'));
    assert((await page.locator('#charged-skill-4 small').textContent()).startsWith('Q1'));
    await page.screenshot({
      path: path.join(out, 'desktop-compact-queued-es.jpg'),
      type: 'jpeg',
      quality: 85,
    });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.screenshot({
      path: path.join(out, 'desktop-queued-es.jpg'),
      type: 'jpeg',
      quality: 85,
    });
    const desktopBounds = await page.locator('#skills > button.skill-queued').evaluateAll((els) =>
      els.map((e) => ({
        width: e.querySelector('small').clientWidth,
        scroll: e.querySelector('small').scrollWidth,
        text: e.querySelector('small').textContent,
      })),
    );
    assert(
      desktopBounds.every((e) => e.scroll <= e.width + 1),
      JSON.stringify(desktopBounds),
    );
    await page.reload();
    await page.waitForFunction(() => Prototype?.game);
    assert.equal((await page.evaluate(() => Prototype.queuedChargePresentation())).length, 0);
    cases++;
    // All browser exceptions are failures.
    assert.deepEqual(errors, []);
    fs.writeFileSync(
      path.join(out, 'checks.json'),
      JSON.stringify(
        {
          cases,
          desktopBounds,
          errors,
          bounds,
          scope:
            'Focused Chromium phone targeting setup and desktop gesture shell; deterministic active clock, actual dispatch and selected physical inputs. Explicit phone forms have their own focused browser test.',
        },
        null,
        2,
      ) + '\n',
    );
    console.log(
      'PASS ' + cases + ' focused skill queue input/dispatch/lifecycle cases; no page errors.',
    );
  } finally {
    if (browser) await browser.close();
    await new Promise((r) => server.close(r));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
