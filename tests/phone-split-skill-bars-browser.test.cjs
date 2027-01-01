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
    }).catch(async (error) => {
      console.error('NPC contact diagnostic', pos, errors, await page.evaluate(() => ({
        order: Prototype.game.hero.order, hero: [Prototype.game.hero.x, Prototype.game.hero.y],
        modal: document.querySelector('#modal').hidden, emergency: Prototype.frameSkip.emergency,
        paused: Prototype.paused, started: Prototype.started,
      })));
      throw error;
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
        // These post-introduction cases inspect unlocked bars, including Rogue.
        g.s.discovered['npe:v1:combatIntro'] = true;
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
          slow: 0, slowStacks: 0, dizzy: 0, dizzyStacks: 0,
          shieldRank: 0,
          supportEffects: [],
          deathRollHeld: false,
          keeperHeld: false,
        });
        delete g.hero.silenceField;
        g.hero.skills = Array(8).fill(1);
        if (cls === 'ranger') {
          g.hero.rangerLevels = Object.fromEntries(PrototypeRules.rangerTraining.lessons.map(l => [l.id,1]));
          g.hero.rangerGearTraining = { heart:0, pierce:0, rain:0 };
          g.hero.hawkHealCd = g.hero.hawkRetreatCd = 0;
        }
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
        g._heroSkillEffects = [];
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
    // Check compact button geometry independently of later class-specific combat scenarios.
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
        // Exercise every unlock plus gaps without moving a previously learned pair.
        const positions = await page.evaluate(() => {
          const g = Prototype.game;
          return [1, 3, 7, 15, 31, 63, 127, 129, 255].map(mask => {
            g.hero.skills = Array.from({length: 8}, (_, i) => (mask >> i) & 1);
            Prototype.updateHUD();
            return Array.from(document.querySelectorAll('#skills > button[data-skill-form]'), b => {
              const r = b.getBoundingClientRect();
              return r.width ? [b.id, r.x, r.y, r.width, r.height] : null;
            });
          });
        });
        for (const row of positions)
          row.forEach((box, i) => { if (box) assert.deepEqual(box, positions.at(-1)[i]); });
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
        const landscape = size.width > size.height;
        const anchor = await page.locator('#skills').boundingBox();
        if (landscape) assert.equal(anchor.width, 444);
        for (const [i,b] of bounds.entries()) {
          assert.equal(b.h, 46);
          assert.equal(b.ch, 46);
          assert.equal(b.w, b.cw);
          if (landscape) assert.equal(b.w, 52);
          assert(Math.abs(b.x - anchor.x - i * (b.w + (landscape ? 4 : 2))) < 0.5);
        }
        assert.deepEqual(await page.locator('#skills [data-skill-form="charged"] small').allTextContents(), Array(8).fill(''));
        assert.equal(new Set(bounds.map(b => b.x)).size, 8);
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
    await page.setViewportSize({ width: 844, height: 390 });
    await page.evaluate(() => {
      document.body.dataset.phoneLayout = 'right-hand';
      Prototype.updateHUD();
    });
    console.log('PASS phone skill rows, unlock positions and both handedness layouts');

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

    // A subsecond touch remains uncommitted until release, and never upgrades to Charged.
    await reset('mage', 1);
    const box = await page.locator('#skill-2').boundingBox();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 7 }],
    });
    await step(0.7);
    assert.equal((await state()).queue.length, 0, 'down alone is not activation');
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

    // Recovery fill follows the native clock for each form. The actual cast
    // starts at zero, half recovery at 50%, and readiness at the full rectangle.
    await reset('mage', 0);
    await tap(2);
    const fill = (charged = false, slot = 2) =>
      page.locator('#' + (charged ? 'charged-skill-' : 'skill-') + slot).getAttribute('data-cooldown-fill');
    assert.equal(await fill(), '0.0%');
    assert.equal(await fill(true), '100.0%');
    const full = await page.evaluate(() => Prototype.game.skillCooldown(2));
    await step(full / 2);
    assert.equal(await fill(), '50.0%');
    assert.equal(await fill(true), '100.0%');
    await step(full / 2);
    assert.equal(await fill(), '100.0%');

    const inspectSession = await page.context().newCDPSession(page);
    const contact = async (slot, charged = false) => {
      const loc = page.locator('#' + (charged ? 'charged-skill-' : 'skill-') + slot);
      const b = await loc.boundingBox();
      const point = { x: b.x + b.width / 2, y: b.y + b.height / 2, id: 11 };
      await inspectSession.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      return point;
    };
    const endContact = (type = 'touchEnd') =>
      inspectSession.send('Input.dispatchTouchEvent', { type, touchPoints: [] });
    const panel = page.locator('#phone-skill-description');
    const inspect = async (slot, charged, expected, conditions) => {
      const prior = await state();
      await contact(slot, charged);
      await panel.waitFor({ state: 'visible', timeout: 3000 });
      assert.match(await panel.locator('strong').textContent(), expected);
      for (const condition of conditions) {
        const icon = panel.locator('canvas[data-condition="' + condition + '"]').first();
        assert(await icon.isVisible(), condition);
        assert(await icon.evaluate(el => {
          const style = getComputedStyle(el), parent = el.parentElement;
          const font = parseFloat(getComputedStyle(parent).fontSize);
          const data = el.getContext('2d').getImageData(0,0,32,32).data;
          return el.nextSibling.nodeType === Node.TEXT_NODE &&
            parseFloat(style.width) >= font && parseFloat(style.width) <= font*1.3 &&
            data.some((v,i) => i % 4 === 3 && v > 0);
        }), 'existing combat glyph precedes status text at font scale');
      }
      const layout = await page.evaluate(() => {
        const panel = document.querySelector('#phone-skill-description').getBoundingClientRect();
        const row = document.querySelector('#charged-skill-1').getBoundingClientRect();
        return { panel: panel.toJSON(), row: row.toJSON() };
      });
      assert(layout.panel.bottom <= layout.row.top && layout.panel.left >= 0 &&
        layout.panel.right <= (await page.viewportSize()).width, JSON.stringify(layout));
      await endContact();
      const after = await state();
      assert.deepEqual(after.casts, prior.casts);
      assert.deepEqual(after.queue, prior.queue);
      assert.deepEqual(after.charge, prior.charge);
      assert(await panel.isVisible(), 'briefly remains after release');
      return layout.panel;
    };
    await reset('mage', 0);
    const normalPanel = await inspect(2, false, /Frost Bolt/, ['slow']);
    // A cooling skill can be inspected too, without a queued request.
    await reset('mage', 2);
    const chargedPanel = await inspect(2, true, /Frost Burst/, ['slow']);
    await panel.locator('div').tap();
    assert.match(await page.locator('#modal-title').textContent(), /Skill 2.*Frost Bolt/);
    assert.match(await page.locator('#modal-description').textContent(), /Cooldown/);
    assert.equal((await state()).casts.length, 0);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#modal-title').textContent(), 'Skill journal');
    await page.keyboard.press('Escape');
    assert.equal(chargedPanel.x, normalPanel.x);
    assert.equal(chargedPanel.bottom, normalPanel.bottom);
    await page.screenshot({ path: path.join(root, 'test-artifacts', 'phone-skill-feedback.png') });
    await reset('mage', 0);
    await inspect(3, true, /Silence Field/, ['silence']);
    await reset('paladin', 0);
    await inspect(2, false, /Sundering Strike/, ['weaken']);
    await reset('rogue', 0);
    await inspect(2, true, /Can.t Dance/, ['dizzy', 'haste', 'recovery']);
    await panel.locator('div').tap();
    const firstForm = page.locator('#modal-description section').first();
    for (const key of ['dizzy','haste','recovery']) {
      const icon = firstForm.locator('canvas[data-condition="' + key + '"]');
      assert.equal(await icon.count(), 1, key + ' shown once in the selected form');
      assert(await icon.evaluate(c => c.clientWidth > 0 && c.clientWidth <=
        1.4 * parseFloat(getComputedStyle(c.parentElement).fontSize)), 'inline journal icon');
    }
    await page.evaluate(() => Prototype.closeMenu());
    await reset('rogue',0);
    const self = await page.evaluate(() => {
      const {game, renderer} = Prototype;
      game.applySlow(game.hero, 4);
      game.applyDizzy(game.hero, 3);
      Prototype.updateHUD();
      const {x,y,height} = renderer.heroBounds();
      return {x, y:y-height/2};
    });
    assert.doesNotMatch(await page.locator('#hero-stats').innerText(), /SLOW|DIZZY/i);
    await page.touchscreen.tap(self.x,self.y);
    for (const key of ['slow','dizzy']) {
      const row = page.locator('#hero-inspection .harmful div').filter({
        has: page.locator('canvas[data-condition="' + key + '"]'),
      });
      assert.match(await row.innerText(), /×1 .*s/);
    }
    const sheet = page.locator('#hero-inspection').getByRole('button', {name:'Character'});
    assert.equal(await sheet.innerText(), '');
    assert(await sheet.locator('svg').isVisible());
    const bounds = await sheet.boundingBox();
    assert(bounds.width <= 32 && bounds.height <= 29);
    await sheet.tap({timeout:3000});
    assert.equal(await page.locator('#modal').getAttribute('data-view'), 'character');
    assert.equal(await page.locator('#hero-inspection').count(),0);
    await page.evaluate(() => Prototype.closeMenu());

    // Drag/cancel and menu transitions never complete an orphaned tap.
    await reset('mage', 0);
    const dragged = await contact(2, true);
    await inspectSession.send('Input.dispatchTouchEvent', {
      type: 'touchMove', touchPoints: [{ ...dragged, x: dragged.x + 40 }],
    });
    await endContact();
    assert.equal((await state()).charge, null);
    await contact(2);
    await endContact('touchCancel');
    assert.equal((await state()).casts.length, 0);
    await contact(2, true);
    await page.evaluate(() => { Prototype.openMenu('Inspection cancellation', '', []); Prototype.closeMenu(); });
    await endContact();
    assert.equal((await state()).charge, null);
    assert.equal((await state()).queue.length, 0);
    assert(await panel.isHidden());
    await inspectSession.detach();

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
    // Ranger has five visible buttons per row. Check both the public
    // arrangement and the actual dispatch for every addressable form.
    for (const [charged, slots] of [[false,[1,2,4,6,8]], [true,[1,3,6,7,8]]]) {
      for (const slot of slots) {
        await reset('ranger', 1, slot);
        const row = page.locator('#skills > button[data-skill-form="' +
          (charged ? 'charged' : 'normal') + '"]:visible');
        assert.deepEqual(await row.evaluateAll(nodes => nodes.map(n => Number(n.id.split('-').pop()))),slots);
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

    await reset('mage', 0);
    await page.setViewportSize({ width: 375, height: 800 });
    await page.evaluate(() => {
      document.body.dataset.phoneLayout = 'left-hand';
      Prototype.updateHUD();
    });
    await page.locator('#menu-button').click();
    await page.getByRole('button', { name: /^Settings/ }).click();
    await page.getByRole('button', { name: /^Language/ }).click();
    await page.getByRole('button', { name: /^Español/ }).click();
    await page.evaluate(() => Prototype.closeMenu());
    // Check the visible rows in slot order, including the temporary Waterball swap.
    const spanishRows = {
      paladin: ['GOLPE MERMA ESCUDO RETA SACRO CARGA ASALTO AMPARO', 'CRUZ CORTE EMPUJA PROVOCA ONDA IMPACTO VOTO BASTIÓN'],
      mage: ['RAYO HIELO CORTA GRIETA ATRAE CARGA CADENA AGUA', 'ANCHO RÁFAGA CALLA RUPTURA EMPUJA DRENA RAYOS CATA'],
      ranger: ['HILO CLAVA SEÑUELO REPELE MANDO', 'HALCÓN GRUPO SALTO QUIEBRA ANULA'],
      rogue: ['TILÍN FRENA CORTA DRENA PEGAJ. ROBA EMPUJA FINAL', 'JALEO MAREO CALLA CORO ZARZA RETRASA PÁNICO RISA'],
    };
    const readRows = () => page.evaluate(() => ['skill-', 'charged-skill-'].map(prefix =>
      Array.from({ length: 8 }, (_, i) => document.getElementById(prefix + (i + 1)))
        .filter(button => !button.disabled).map(button => button.firstChild.textContent).join(' ')));
    for (const [cls, expected] of Object.entries(spanishRows)) {
      await reset(cls, 0);
      assert.deepEqual(await readRows(), expected);
    }
    await reset('mage', 0);
    await page.evaluate(() => {
      const g = Prototype.game;
      g._waterball = { hero: g.hero, zone: g.zoneId, until: g.s.time + 5 };
      Prototype.updateHUD();
    });
    assert.deepEqual((await readRows()).map(row => row.split(' ')[6]), ['CHORRO', 'RIADA']);
    await page.evaluate(() => {
      Prototype.game._waterball = null;
      Prototype.updateHUD();
    });
    assert.deepEqual(await readRows(), spanishRows.mage);
    assert((await page.locator('#charged-skill-2').getAttribute('aria-label')).includes('Cargada'));
    assert((await page.locator('#skill-2').getAttribute('aria-label')).includes('Normal'));
    const spanish = await page.locator('#charged-skill-2').boundingBox();
    await page.mouse.move(spanish.x + spanish.width / 2, spanish.y + spanish.height / 2);
    await page.mouse.down();
    await panel.waitFor({ state: 'visible', timeout: 3000 });
    assert.match(await panel.textContent(), /Escarcha|Ralent|lentitud/i);
    assert(await panel.locator('canvas[data-condition="slow"]').isVisible());
    await page.mouse.up();
    assert.equal((await state()).casts.length, 0);
    await page.evaluate(() => Prototype.platform.select('desktop'));
    assert.equal(await page.locator('#charged-skill-1').count(), 1);
    await reset('mage', 0);
    for (const [width,height] of [[1366,768],[1920,1080],[1024,600]]) {
      await page.setViewportSize({width,height});
      const boxes = await page.locator('#skills > button').evaluateAll(buttons =>
        buttons.map(b => ({...b.getBoundingClientRect().toJSON(), slot:b.style.gridColumn,
          form:b.dataset.skillForm, fits:b.scrollWidth <= b.clientWidth && b.scrollHeight <= b.clientHeight})));
      assert.equal(boxes.length,16);
      for (const b of boxes) {
        assert(b.fits && b.height === 34 && b.width <= 65 && b.left >= 0 &&
          b.right < width - 190 && b.bottom <= height, JSON.stringify(b));
        if (b.form === 'normal') {
          const upper = boxes.find(u=>u.slot===b.slot && u.form==='charged');
          assert(upper.bottom < b.top && upper.x === b.x);
        }
      }
      await page.screenshot({path:path.join(root,'test-artifacts','desktop-bars-'+width+'.png')});
    }
    await page.locator('#charged-skill-2').hover();
    await panel.waitFor({state:'visible',timeout:2500});
    assert(await panel.locator('canvas[data-condition="slow"]').isVisible());
    await panel.locator('div').click();
    assert.match(await page.locator('#modal-title').textContent(), /Habilidad 2.*Escarcha/i);
    assert.match(await page.locator('#modal-description').textContent(), /recuperaci|recarga/i);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#modal-title').textContent(), 'Diario de habilidades');
    await page.keyboard.press('Escape');
    await page.mouse.move(100,100);
    await panel.waitFor({state:'hidden',timeout:1500});
    assert.equal((await state()).casts.length,0);
    await page.locator('#charged-skill-2').click();
    await step(0.67);
    assert.deepEqual((await state()).casts.map(c=>c.charged),[true]);
    await page.locator('#skill-2').click();
    assert.deepEqual((await state()).casts.map(c=>c.charged),[true,false]);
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
      'PASS explicit phone forms: tap release, native cooldown fill, long-press inspection, bilingual glyphs, cancellation, full preparation, mixed queue, four classes, layouts and desktop gesture.',
    );
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
