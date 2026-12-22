// Phase 4: narrowly scoped, real-browser acceptance of the combined phone HUD.
// This is not the full-game/browser matrix or a physical iOS/Android certification.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'test-results', 'adaptive-hud-phase4');
fs.mkdirSync(output, { recursive: true });
const server = http.createServer((req, res) => {
  const name = decodeURIComponent((req.url || '/').split('?')[0].replace(/^\//, ''));
  const file = path.resolve(root, name || 'phone.html');
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end(); return;
  }
  const mime = {
    '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
    '.json': 'application/json', '.webmanifest': 'application/manifest+json',
    '.png': 'image/png', '.webp': 'image/webp',
  };
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
function closeTo(a, b, label) {
  assert(Math.abs(a - b) < 1.5, label + ': ' + a + ' vs ' + b);
}
const rect = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height };
};
async function snapshot(page) {
  return page.evaluate(() => {
    const ids = ['menu-button', 'recall-button', 'target-button', 'skill-1'];
    return Object.fromEntries(ids.map((id) => {
      const el = document.getElementById(id), r = el.getBoundingClientRect();
      return [id, { x: r.x, y: r.y, width: r.width, height: r.height }];
    }));
  });
}
async function run(browserType, name, viewport, leftHand) {
  const browser = await browserType.launch(browserType === chromium ? {executablePath: process.env.CHROMIUM_EXECUTABLE} : {});
  let page;
  try {
    page = await browser.newPage({ viewport, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (e) => {console.error(e.message); errors.push(e.message);});
    const capture = (state) => page.screenshot({ path: path.join(output, name + '-' + state + '.png') });
    const visible = (id) => page.locator('#' + id).isVisible();
    const language = leftHand ? 'es' : 'en';
    await require('./helpers/hud-browser.cjs').start(page, 'http://127.0.0.1:' + server.address().port, language);
    assert.equal(await page.evaluate(() => Prototype.input.preferences.hudStyle), 'adaptive');
    assert.equal(await page.evaluate(() => Prototype.input.preferences.joystickMode), 'floating');
    await page.evaluate((left) => {
      if (left) {
        Prototype.input.select('phoneLayout', 'left-hand');
        document.body.dataset.phoneLayout = 'left-hand';
      }
      Prototype.updateHUD();
    }, leftHand);
    for (const id of ['skill-1','health-potion','recall-button','target-button'])
      assert(!await visible(id), id + ' concealed on arrival');
    await capture('arrival');
    await page.evaluate(() => {
      const g = Prototype.game;
      const captain = g.zone().npcs.find(n => n.kind === 'recruiter');
      Object.assign(g.hero, {x: captain.x, y: captain.y});
      Prototype.updateHUD();
    });
    assert(await page.locator('#touch-interact-button').evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.locator('#touch-interact-button').tap();
    const practice = page.getByRole('button', {name: /Practice Recall squad|Probar Reagrupar/});
    if (!await practice.count())
      await page.locator('#modal-actions button').first().tap();
    await practice.tap();
    await capture('practice');
    await page.locator('#recall-button').tap();
    await page.waitForFunction(() => Prototype.game.s.quests['quest-barracks'].recallPracticed, null, {timeout:3000});
    assert(await page.evaluate(() => Prototype.game.s.quests['quest-barracks'].recallPracticed));
    await page.locator('#modal-actions button').first().tap();
    if (await visible('modal')) await page.keyboard.press('Escape');
    assert(!await visible('modal'), 'dismiss the Captain without reopening Adventure');
    await page.evaluate(() => {
      const g = Prototype.game;
      Object.assign(g.hero,{x:1100,y:600,order:null,basicCd:100});
      g.zone().enemies = [];
      Prototype.updateHUD();
    });
    assert(!await visible('skill-1'), 'no introduction from leaving town');
    assert.equal(await page.locator('#health-potion, #quick-items').count(), 0);
    assert(await page.locator('#skill-1').evaluate(el => getComputedStyle(el).pointerEvents === 'none'));
    await page.evaluate(() => {
      const g = Prototype.game;
      const enemy = g.makeEnemy({species:'goblin',name:'Training',level:1,hp:5000,damage:0,gold:0,xp:0},
        {x:g.hero.x+62,y:g.hero.y});
      g.s.mercyTime = 0;
      g.zone().enemies = [enemy];
      Prototype.updateHUD();
    });
    await page.locator('#skill-1').waitFor({state:'visible'});
    assert(!await visible('target-button'), 'combat alone never reveals Target');
    assert(!await visible('skill-2'));
    await capture('combat');
    await page.locator('#skill-1').tap();
    await page.waitForFunction(() => Prototype.game.hero.cd[0] > 0,null,{timeout:4000});
    await page.locator('#skill-1').tap();
    await page.waitForFunction(() => Prototype.queuedChargePresentation().length > 0);
    await capture('queue');
    await page.evaluate(() => {
      const g = Prototype.game;
      Object.assign(g.hero, {x:650,y:600});
      Prototype.updateHUD();
      if (Prototype.queuedChargePresentation().length) throw Error('town retained queue');
      g.zone().enemies = [];
      Object.assign(g.hero, {x:1100,y:600,hp:g.hero.maxHp});
      Prototype.updateHUD();
    });
    await page.waitForFunction(() => document.body.dataset.hudPressure === 'quiet' && !Prototype.game.s.recallActive);
    assert(await visible('skill-1'));
    assert(!await visible('health-potion'));
    await page.locator('#recall-button').waitFor({state:'hidden',timeout:1200});
    assert(!await visible('recall-button'));
    await page.locator('#message .notice-feedback').filter({
      hasText: language === 'es' ? 'Reagrupar terminó' : 'Recall expired',
    }).waitFor({timeout: 3000});
    await capture('field');
    const baseline = await snapshot(page);
    await page.touchscreen.tap(55, viewport.height-35);
    const after = await snapshot(page);
    for (const id of Object.keys(baseline)) for (const key of Object.keys(baseline[id]))
      closeTo(baseline[id][key], after[id][key], id + '.' + key);
    assert(await visible('target-button'));
    assert(await visible('recall-button'));
    await capture('commands');
    await page.locator('#recall-button').tap();
    await page.waitForFunction(() => Prototype.game.s.recallActive,null,{timeout:2000});
    assert(await page.evaluate(() => Prototype.game.s.recallActive));
    await page.waitForFunction(() => document.querySelector('#target-button').classList.contains('hud-concealed'));
    assert(await visible('recall-button'), 'countdown outlasts command grace');
    await page.waitForFunction(() => !Prototype.game.s.recallActive);
    await page.locator('#recall-button').waitFor({state:'hidden'});
    await page.evaluate(() => { const g=Prototype.game; g.hero.hp=g.hero.maxHp*0.2; Prototype.updateHUD(); });
    assert.equal(await page.locator('body').getAttribute('data-hud-low-hp'), 'true');
    assert(await page.locator('#hero-stats .hud-low-health').isVisible());
    assert.equal(await page.locator('#health-potion, #quick-items').count(), 0);
    await capture('injury');
    await page.waitForFunction(() => Prototype.game.hasSupportEffect(Prototype.game.hero, 'health'));
    // A real warning must take priority and be readable over live world art.
    await page.evaluate(() => {
      Prototype.game.notice('PHASE4: incoming strike', 2, 'Dodge immediately', 'warning');
      Prototype.updateHUD();
    });
    const warning = page.locator('#message .notice-card.notice-warning');
    await warning.waitFor();
    const palette = await warning.evaluate((el) => {
      const text = getComputedStyle(el);
      return { color: text.color, background: text.backgroundColor, role: el.getAttribute('role') };
    });
    assert.equal(palette.color, 'rgb(48, 24, 12)');
    assert.equal(palette.background, 'rgb(255, 224, 167)');
    assert.equal(palette.role, 'alert');
    // Activate a floating ring through the same canvas pointer listeners;
    // WebKit synthetic pointer checks complement Chromium's real CDP swipe.
    await page.evaluate(() => {
      const canvas = document.getElementById('world');
      Prototype.input.select('joystickMode', 'floating');
      document.body.dataset.joystickMode = 'floating';
      canvas.setPointerCapture = () => {};
      const height = window.innerHeight;
      const contact = (type, id, x, y) => new PointerEvent(type, {
        pointerType: 'touch', pointerId: id, isPrimary: id === 77,
        bubbles: true, cancelable: true, clientX: x, clientY: y,
      });
      canvas.dispatchEvent(contact('pointerdown', 77, 55, height - 35));
      window.__hudPhase4Active = document.body.classList.contains('floating-joystick-active');
      canvas.dispatchEvent(contact('pointermove', 77, 105, height - 43));
      window.__hudPhase4Stick = document.getElementById('stick').style.transform;
      canvas.dispatchEvent(contact('pointerdown', 78, 60, height - 30));
      window.__hudPhase4StillActive = document.body.classList.contains('floating-joystick-active');
      document.dispatchEvent(contact('pointercancel', 77, 105, height - 43));
      window.__hudPhase4Released = !document.body.classList.contains('floating-joystick-active');
    });
    const gesture = await page.evaluate(() => ({
      active: window.__hudPhase4Active,
      stillActive: window.__hudPhase4StillActive,
      moved: window.__hudPhase4Stick,
      released: window.__hudPhase4Released,
    }));
    assert(gesture.active && gesture.stillActive && gesture.released,
      'floating gesture must start, reject second touch and release');
    assert(gesture.moved.includes('translate(') && !gesture.moved.includes('translate(0px,0px)'),
      'floating gesture uses nonzero movement vector');
    await page.locator('#menu-button').tap();
    assert.equal(await page.locator('#joystick').getAttribute('aria-hidden'), 'true',
      'menus hide gameplay movement');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#joystick').getAttribute('aria-hidden'), 'true');
    // The input preference is separate from the v4 save; both must survive refresh.
    assert(await page.evaluate(() => Prototype.save()));
    await page.reload();
    await page.waitForFunction(() => !!window.Prototype);
    assert.equal(await page.evaluate(() => Prototype.input.preferences.hudStyle), 'adaptive');
    assert.equal(await page.evaluate(() => Prototype.input.preferences.joystickMode), 'floating');
    assert.equal(await page.evaluate(() => Prototype.input.preferences.phoneLayout),
      leftHand ? 'left-hand' : 'two-thumb');
    await page.locator('#title-continue').tap();
    await page.waitForFunction(() => Prototype.started && document.querySelector('#scene-loading')?.hidden !== false,null,{timeout:90000});
    assert(await page.evaluate(() => Prototype.game.s.discovered['npe:v1:combatIntro']));
    assert(await visible('skill-1'), 'learned control survives load');
    const grid = await page.evaluate(() => {
      const g = Prototype.game;
      const before = g.hero.skills;
      const bottom = document.querySelector('#skill-1').getBoundingClientRect().bottom;
      g.hero.skills = Array(8).fill(1);
      Prototype.updateHUD();
      const bar = document.querySelector('#skills').getBoundingClientRect();
      const last = document.querySelector('#skill-8').getBoundingClientRect();
      const above = document.elementFromPoint(bar.left + 38, bar.top - 25)?.id;
      g.hero.skills = before;
      Prototype.updateHUD();
      return { bottom, last: last.bottom, above };
    });
    assert(Math.abs(grid.bottom - grid.last) < 1, 'one and eight skills share the bottom edge');
    if (!leftHand) assert.equal(grid.above, 'world', 'reclaimed row accepts terrain touches');
    assert.deepEqual(errors, [], 'no browser runtime errors');
    await page.screenshot({ path: path.join(output, name + '.png'), fullPage: false });
    console.log('PASS Phase 4 integrated HUD ' + name + ' ' + viewport.width + 'x' + viewport.height);
  } catch (e) {
    await page?.screenshot({ path: path.join(output, name + '-failure.png') }).catch(() => {});
    throw e;
  } finally {
    await browser.close();
  }
}
(async () => {
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    await run(chromium, 'chromium-landscape-two-thumb', { width: 800, height: 375 }, false);
    await run(chromium, 'chromium-left', { width: 844, height: 390 }, true);
    if (!process.env.CHROMIUM_ONLY) await run(webkit, 'webkit-left', { width: 852, height: 393 }, true);
  } finally {
    server.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
