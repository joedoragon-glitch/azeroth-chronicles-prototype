'use strict';
const fs = require('node:fs'),
  assert = require('node:assert/strict');
const { chromium } = require('playwright');
const Campaign = require('../src/prototype/engine');
const source = fs.readFileSync('src/prototype/pixi-experimental.js', 'utf8');
function bakeCode(s) {
  return s.slice(
    s.indexOf('  function proceduralBoundsContext(') >= 0
      ? s.indexOf('  function proceduralBoundsContext(')
      : s.indexOf('  function bake('),
    s.indexOf('  function create(options)'),
  );
}
const fixtures = [];
for (const zone of ['march', 'vale', 'highlands', 'frontier', 'crown']) {
  const g = new Campaign('normal', 'paladin', () => 0.73);
  g.enter(zone);
  const seen = new Set();
  for (const e of g.zone().props) {
    const key = JSON.stringify([
      e.structure,
      e.decorative,
      e.highlandsNature,
      e.greenwoodNature,
      e.greenwoodFacility,
      e.icon,
      e.miningFacility,
      e.greenwoodWall,
      e.treasuryBoss,
    ]);
    if (seen.has(key)) continue;
    seen.add(key);
    fixtures.push({ zone, region: g.regionIndex(), visual: { ...e, renderKind: 'prop' } });
  }
}
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}),
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage();
    const scripts = require('../scripts/site-assets.cjs').scripts;
    for (const file of scripts
      .slice(1, scripts.indexOf('src/prototype/engine.js') + 1)
      .concat(['src/prototype/visuals.js']))
      await page.addScriptTag({ path: require('node:path').resolve(file) });
    const report = await page.evaluate(
      ({ newCode, fixtures }) => {
        function make(code) {
          return new Function('root', 'makeCanvas', 'requireValue', code + ';return bake;')(
            window,
            (w, h) => {
              const c = document.createElement('canvas');
              c.width = w;
              c.height = h;
              return c;
            },
            (v, msg) => {
              if (!v) throw Error(msg);
              return v;
            },
          );
        }
        const bake = make(newCode);
        return fixtures
          .filter((f) =>
            [1, 2.25].some(
              (density) =>
                !bake(f.visual, { regionIndex: () => f.region, s: { rescued: {} } }, density),
            ),
          )
          .map((f) => [f.zone, f.visual.id, f.visual.structure]);
      },
      { newCode: bakeCode(source), fixtures },
    );
    assert(fixtures.some((f) => f.visual.id === 'stronghold-wolf-packhold-prop-0'));
    assert(fixtures.some((f) => f.visual.id === 'appalachian-shore-rope'));
    console.log('Regional prop fixtures', fixtures.length);
    assert.deepEqual(report, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
