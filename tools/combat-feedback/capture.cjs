// Run from the repository root against a local static server on port 8061.
const pw = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const dir = process.argv[2];
if (!dir) throw Error('Supply an output directory outside the checkout');
fs.mkdirSync(dir, {
  recursive: true
});
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
// Drive the actual modern title-screen flow. Earlier graphics tests relied
// on automatic gameplay startup and could silently skip preloading entirely.
async function enterPlayableGame(page) {
  await page.waitForFunction(() => !!window.Prototype?.renderer && document.querySelector('#startup-update')?.hidden);
  // Real first-use UI: language welcome precedes the title and new-game hero cards.
  if (await page.locator('#language-welcome').isVisible()) await page.locator('#language-welcome [data-language="en"]').click();
  const title = page.locator('#title-screen');
  if (await title.evaluate(el => !el.hidden)) {
    if (await page.locator('#title-continue').isEnabled()) {
      await page.locator('#title-continue').click();
    } else {
      await page.locator('#title-new').click();
      await page.getByRole('button', {
        name: /Paladin/
      }).first().click();
      await page.locator('#modal[data-view="class-select"] button.menu-primary').click();
      await page.locator('#modal[data-view="new-adventure"] button.menu-primary').click();
    }
  }
  await page.waitForFunction(() => !!window.Prototype?.started && document.querySelector('#title-screen')?.hidden && document.querySelector('#scene-loading')?.hidden !== false, null, {
    timeout: 180000
  });
}
;
(async () => {
  const b = await pw.chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--disable-accelerated-2d-canvas']
  });
  const sheets = [];
  try {
    const page = await b.newPage({
      viewport: {
        width: 1100,
        height: 650
      },
      deviceScaleFactor: 1,
      serviceWorkers: 'block'
    });
    page.on('pageerror', e => console.log('ERR', e.message));
    page.on('console', m => {
      if (m.text().startsWith('debug')) console.log(m.text());
    });
    await page.addInitScript(() => {
      localStorage.setItem('azeroth-render-resolution-v1', '100');
      localStorage.setItem('azeroth-optimization-mode-v1', 'off');
      localStorage.setItem('azeroth-optimization-auto-default-v1', 'applied');
      localStorage.setItem('azeroth-pixi-settings-baseline-v1', 'applied');
      localStorage.setItem('azeroth-renderer-webgl-primary-v1', 'applied');
      localStorage.setItem('azeroth-renderer-choice-v1', 'canvas2d');
    });
    await page.route('**/renderer.js*', async route => {
      let code = fs.readFileSync('src/prototype/renderer.js', 'utf8');
      if (!code.includes('function drawBlockCues() {')) return route.abort();
      code = code.replace('function drawBlockCues() {', read('stage.js') + '\n    function drawBlockCues() {');
      await route.fulfill({
        contentType: 'application/javascript',
        body: code
      });
    });
    await page.goto('http://127.0.0.1:8061/index.html');
    await enterPlayableGame(page);
    await page.waitForFunction(() => document.querySelector('#modal').hidden);
    for (const file of ['pass1.js', 'pass2.js']) await page.addScriptTag({
      content: read(file)
    });
    await page.evaluate(() => {
      const g = Prototype.game;
      g.tick = () => {};
      g.s.time = 15;
      g.tutorialSkipped = () => true;
      g.s.party.forEach(u => u.active = false);
      window.en = g.zone().enemies.filter(e => e.hp > 0 && !e.mini && e.species === 'goblin' && !e.boss && !e.captain);
      console.log('debug', Prototype.experimentalGraphics.mode, Prototype.renderer.metrics().cameraZoom);
    });
    for (let id = 1; id <= 5; id++) {
      await page.evaluate(id => window.prepare(id), id);
      await page.waitForTimeout(220);
      let data = await page.evaluate(id => window.record(id), id);
      sheets.push(data);
      fs.writeFileSync(path.join(dir, id + '.png'), Buffer.from(data.split(',')[1], 'base64'));
    }
    fs.writeFileSync(path.join(dir, 'review.html'), read('viewer.html').replace('DATA_HERE', JSON.stringify(sheets)));
  } finally {
    await b.close();
  }
})();
