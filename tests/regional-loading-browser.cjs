'use strict';
// Focused Playwright check. A seeded save and direct scene admissions exercise the
// real interlude, GPU preparation, map caches and render loop without earning quests.
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const Campaign = require('../src/prototype/engine');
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
            'window.testTravel = sceneTransitionTo; window.testGpu = pixiGame; window.Prototype = {',
          );
        return route.fulfill({ body, contentType: 'text/javascript' });
      }
      return route.fulfill({ path: file });
    });
    let seed = 42;
    const game = new Campaign(
      'normal',
      'paladin',
      () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
    );
    game.zone();
    await page.addInitScript((save) => {
      localStorage.setItem('azeroth-display-language-v1', 'en');
      localStorage.setItem('azeroth-v4-normal', save);
    }, JSON.stringify(game.snapshot()));
    await page.goto('http://localhost/phone-game.html');
    await page.waitForFunction(
      () => window.Prototype && !document.getElementById('title-continue').disabled,
    );
    await page.evaluate(() => {
      window.loadStart = performance.now();
      document.getElementById('title-continue').click();
    });
    await page.waitForFunction(() => Prototype.started && !Prototype.sceneLoading, null, {
      timeout: 240000,
    });
    for (const [i, region] of Campaign.data.regions.entries()) {
      let interiorTiles;
      for (const [j, zone] of [region.id, Campaign.dungeonIds[i], region.id].entries()) {
        if (i || j) {
          assert(
            await page.evaluate((id) => {
              Prototype.closeMenu();
              window.loadStart = performance.now();
              return window.testTravel(id, id, () => Prototype.game.enter(id));
            }, zone),
          );
          await page.waitForFunction(() => !Prototype.sceneLoading, null, { timeout: 240000 });
        }
        const report = await page.evaluate(
          async ({ zone, j }) => {
            const g = Prototype.game,
              start = Prototype.experimentalGraphics;
            const ms = Math.round(performance.now() - window.loadStart);
            if (!start.active)
              throw Error(JSON.stringify([start.lastError, start.lastFailure, start.reason]));
            const work = [],
              before = g.s.time;
            Prototype.closeMenu();
            const enemy = g.zone().enemies.find((e) => e.hp > 0 && e.type === 'mob' && !e.neutral);
            if (j !== 2 && enemy) {
              Object.assign(g.hero, g.safe(enemy.x + 45, enemy.y));
              g.hero.immune = 60;
              g.s.mercyTime = 0;
              g.damage(enemy, 1);
            }
            // Step the real simulation explicitly. The emergency FPS governor can
            // pause a software WebGL runner before it reaches the encounter.
            const origin = { x: g.hero.x, y: g.hero.y };
            for (let k = 0; k < 12; k++) {
              await new Promise(requestAnimationFrame);
              const t = performance.now();
              g.tick(1 / 30, { x: k < 6 ? 1 : 0, y: k < 6 ? 0 : 1 });
              window.testGpu.draw();
              work.push(performance.now() - t);
            }
            const end = Prototype.experimentalGraphics;
            return {
              zone: g.zoneId,
              ms,
              prepared: start.proceduralGpuPrepared,
              covered: start.coveredDrawBakes,
              cumulativeLive: start.liveBakes,
              backoffSkips: end.predictiveBackoffSkips,
              tiles: start.terrainTilesPrepared,
              cache: start.cachedTerrainZones,
              active: end.active,
              uploads: end.gpuPreparationBatches - start.gpuPreparationBatches,
              live: end.liveBakes - start.liveBakes,
              tick: g.s.time - before,
              limit: PIXI.PrepareBase.uploadsPerFrame,
              moved: Math.round(Math.hypot(origin.x - g.hero.x, origin.y - g.hero.y)),
              median: Math.round(work.sort((a, b) => a - b)[6]),
              max: Math.round(work[11]),
            };
          },
          { zone, j },
        );
        console.log(JSON.stringify(report));
        assert.equal(report.zone, zone);
        assert(report.active && report.cache.includes(zone) && report.cache.includes(region.id));
        assert.equal(report.limit, 4);
        assert(report.tick >= 0.39);
        assert(report.moved > 0);
        assert.equal(report.covered, 0, 'first draw must follow full preparation');
        assert.equal(report.cumulativeLive, 0, 'no earlier unaccounted live work');
        assert.equal(report.live, 0, 'no on-demand artwork during movement');
        if (j === 1) interiorTiles = report.tiles;
        if (j === 2) assert.equal(report.tiles, interiorTiles, 'reuse outdoor terrain on return');
        assert.equal(report.uploads, 0, 'no loading queue work after reveal');
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
