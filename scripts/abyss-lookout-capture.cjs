'use strict';
// Run against this checkout on a loopback server. No HUD, input or simulation ticks.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const views = [
  ['Overview', 1770, 1770],
  ['Pass', 730, 730],
  ['Falls', 1010, 1170],
  ['Training', 1970, 510],
  ['Hatchery', 2630, 650],
  ['Works', 1370, 3110],
  ['Bridge', 2150, 2150],
  ['Aerie', 2960, 2520],
];

async function capture() {
  const output = process.argv[2] || 'artifacts/abyss';
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:8194/');
    await page.evaluate(async () => {
      await PrototypeSprites.preload();
      const g = new Campaign('normal', 'paladin', () => 0.73);
      g.enter('frontier');
      g.enter('abyss');
      g.s.clock = 150;
      const entry = { x: g.hero.x, y: g.hero.y };
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const platform = { cameraZoom: 2, cameraAnchor: () => ({ x: 975, y: 630 }) };
      const renderer = PrototypeRenderer.create({
        getGame: () => g, platform, canvas, ctx,
        chargePresentation: () => null, isPaused: () => false, getGuideRoute: () => null,
        Campaign, PrototypeVisuals, PrototypeCombatVisuals, PrototypeSprites, PrototypeMaterials,
        now: () => 1000,
      });
      window.renderLookout = ([name, x, y], save) => {
        const wide = name === 'Overview';
        canvas.width = wide ? 5100 : 1950;
        canvas.height = wide ? 2460 : 1100;
        platform.cameraZoom = wide ? 1.12 : 1.34;
        platform.cameraAnchor = () => wide ? {
          x: 2550 + 0.8512 * (entry.x - entry.y - x + y),
          y: 1170 + 0.3024 * (entry.x + entry.y - x - y),
        } : { x: 975, y: 630 };
        if (!wide && g.blocked(x, y, 'abyss', 15)) throw Error('Blocked camera point ' + name);
        Object.assign(g.hero, wide ? entry : { x, y });
        const before = JSON.stringify(g.snapshot());
        renderer.draw();
        if (JSON.stringify(g.snapshot()) !== before) throw Error('Draw mutated ' + name);
        if (save) return canvas.toDataURL('image/png');
      };
    });
    for (const view of views) await page.evaluate(v => window.renderLookout(v, false), view);
    await page.waitForTimeout(800);
    for (const view of views) {
      const png = await page.evaluate(v => window.renderLookout(v, true), view);
      const file = path.join(output, 'Abyss-R2-' + view[0] + '.png');
      fs.writeFileSync(file, Buffer.from(png.split(',')[1], 'base64'));
      console.log(file);
    }
  } finally {
    await browser.close();
  }
}
capture().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
