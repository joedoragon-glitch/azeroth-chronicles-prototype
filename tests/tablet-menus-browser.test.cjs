'use strict';
// Focused real-DOM responsive menu checks. Family probes use the native openMenu
// shell, not mock CSS/HTML; they are layout checks, not quest/service playthroughs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const tabletRule = '/* Roomy touch viewports (tablets, including iPad Safari).';
const candidate = fs.readFileSync(path.join(root, 'styles/phone.css'), 'utf8');
const marker = candidate.indexOf(tabletRule);
assert(marker >= 0, 'tablet CSS must have a deliberate isolated boundary');
const base = process.env.TABLET_BASE_CSS
  ? fs.readFileSync(process.env.TABLET_BASE_CSS, 'utf8')
  : candidate.slice(0, marker);
assert.equal(
  candidate.slice(0, marker).trimEnd(),
  base.trimEnd(),
  'existing phone CSS is unchanged',
);
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    'Content-Type',
    {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.webp': 'image/webp',
      '.png': 'image/png',
    }[path.extname(file)] || 'application/octet-stream',
  );
  fs.createReadStream(file).pipe(res);
});
const rows = [
  // [view, number, expected columns, title owned, kind, long text]
  ['title-help', 6, 2, true],
  ['title-saves', 6, 2, true, 'save'],
  ['new-adventure', 4, 2, true],
  ['title-help-reading', 2, 1, true, null, true],
  ['title-credits', 1, 1, true, null, true],
  ['save-conflict', 4, 1, true],
  ['save-recovery', 2, 1, true],
  ['save-recovery-options', 4, 1, true],
  ['save-recovery-review', 2, 1, true],
  ['save-import-preview', 2, 1, true],
  ['report-problem', 3, 1, true, 'form'],
  ['settings', 6, 2, true],
  ['performance-Screen and performance', 6, 2, false, 'form'],
  ['sound-settings', 6, 2, false, 'form'],
  ['default', 1, 1, false, 'form'],
  ['adventure', 6, 2, false],
  ['barracks-hub', 6, 2, false],
  ['npc-training-hub', 5, 2, false],
  ['npc-service-catalog', 2, 1, false],
  ['npc-service-catalog', 10, 2, false],
  ['default', 1, 1, false],
  ['default', 5, 2, false],
  ['default', 16, 2, false],
  ['playtest-tools', 9, 1, false],
  ['quest-list', 8, 2, false],
  ['quest-detail', 4, 2, false],
  ['quest-overview', 4, 1, false],
  ['character', 6, 1, false],
  ['map', 6, 1, false],
  ['field-reference', 3, 1, false, null, true],
  ['archive-index', 8, 2, false],
  ['archive-shelf', 10, 2, false],
  ['archive-reading', 2, 1, false, null, true],
  ['credits', 1, 1, false, null, true],
];
async function probe(page, row) {
  await page.evaluate(([view, count, , title, kind, long]) => {
    const { openMenu, closeMenu } = Prototype;
    document.body.classList.toggle('title-active', title);
    const actions = Array.from({ length: count }, (_, i) =>
      kind === 'form'
        ? {
            kind: 'select',
            label: 'Native option ' + i,
            value: 'a',
            options: [
              { value: 'a', label: 'First' },
              { value: 'b', label: 'Second' },
            ],
            onChange() {},
          }
        : {
            label: 'Option ' + i,
            detail: 'Requirements, restrictions and costs remain visible.',
            action() {},
            ...(i === count - 1 && kind === 'save' ? { uiWide: true } : {}),
          },
    );
    if (kind === 'save') {
      actions.unshift({ kind: 'section', label: 'Saved runs', detail: 'Review the correct slot.' });
      actions.push({ kind: 'file', label: 'Import a backup', detail: 'Select a JSON file.' });
    }
    const options = { view };
    if (view === 'playtest-tools') options.layout = 'stack';
    if (view === 'quest-detail') options.layout = 'choices';
    openMenu(
      'Layout probe: ' + view,
      long
        ? 'Complete unabridged passage. The narrative remains readable. '.repeat(180)
        : 'Choose an option. No actions are executed merely by opening this menu.',
      actions,
      closeMenu,
      options,
    );
    if (view === 'map') {
      const map = document.createElement('canvas');
      map.width = 480;
      map.height = 320;
      document.querySelector('#modal-description').append(map);
    }
  }, row);
}
async function geometry(page) {
  return page.locator('#modal').evaluate((m) => {
    const content = m.querySelector('#modal-content'),
      back = m.querySelector('#close-button');
    const actions = m.querySelector('#modal-actions'),
      description = m.querySelector('#modal-description');
    const bounds = (el) => {
      const b = el.getBoundingClientRect();
      // Compare layout geometry, not a transient native focus/scroll animation.
      const inside = el !== content && content.contains(el);
      return [b.left, b.top + (inside ? content.scrollTop : 0), b.width, b.height].map(
        (x) => Math.round(x * 100) / 100,
      );
    };
    const targets = [...actions.querySelectorAll('button,select,input')]
      .filter((x) => x.getClientRects().length)
      .map((x) => bounds(x.type === 'file' || x.type === 'checkbox' ? x.closest('label') || x : x));
    return {
      modal: bounds(m),
      content: bounds(content),
      back: bounds(back),
      actions: bounds(actions),
      description: bounds(description),
      columns: getComputedStyle(actions).gridTemplateColumns,
      text: [...actions.children].map((x) => x.textContent),
      targets,
      scroll: [
        content.scrollWidth,
        content.clientWidth,
        content.scrollHeight,
        content.clientHeight,
      ],
      layout: m.dataset.menuLayout,
      density: document.body.dataset.menuDensityEffective,
      font: getComputedStyle(m.querySelector('h2')).fontSize,
      warnings: [
        ...actions.querySelectorAll(
          ':scope > .menu-section, :scope > .menu-section-detail, :scope > .menu-wide, :scope > .menu-import-picker',
        ),
      ].map(bounds),
      map: description.querySelector('canvas') ? bounds(description.querySelector('canvas')) : null,
      viewport: [innerWidth, innerHeight],
    };
  });
}
function columns(g) {
  return g.columns.trim().split(/\s+/).length;
}
function fits(g, label, safe = [12, 12, 12, 12]) {
  const [l, t, w, h] = g.modal,
    [bl, bt, bw, bh] = g.back;
  const [sl, st, sr, sb] = safe;
  assert(
    l >= sl - 1 &&
      t >= st - 1 &&
      l + w <= g.viewport[0] - sr + 1 &&
      t + h <= g.viewport[1] - sb + 1,
    label + ' safe bounds: ' + JSON.stringify(g.modal),
  );
  assert(
    bt >= g.content[1] + g.content[3] - 2 &&
      bt + bh <= t + h + 1 &&
      bl >= l - 1 &&
      bw >= 44 &&
      bh >= 44,
    label + ' fixed Back: ' + JSON.stringify(g),
  );
  assert(g.scroll[0] <= g.scroll[1] + 2, label + ' no horizontal clipping');
  assert(
    g.targets.every((r) => r[2] >= 44 && r[3] >= 44),
    label + ' 44px tap targets: ' + JSON.stringify(g.targets),
  );
  assert(
    g.warnings.every((r) => r[2] >= g.actions[2] - 6),
    label +
      ' full-row warnings/import: ' +
      JSON.stringify({ warnings: g.warnings, actions: g.actions }),
  );
}
async function setBase(page, enabled) {
  await page.evaluate(
    ({ enabled, base }) => {
      const link = document.querySelector('link[href="./styles/phone.css"]');
      let style = document.querySelector('#tablet-previous-css');
      if (enabled && !style) {
        style = document.createElement('style');
        style.id = 'tablet-previous-css';
        style.textContent = base;
        link.after(style);
      }
      link.media = enabled ? 'not all' : 'all';
      if (style) style.media = enabled ? 'all' : 'not all';
    },
    { enabled, base },
  );
}
async function actualHero(page, label, tablet = false) {
  await page.locator('#title-new').click();
  const choices = page.locator('#modal-actions .class-character-choice');
  await choices.first().waitFor();
  assert.equal(await choices.count(), 4);
  const list = await choices.evaluateAll((nodes) =>
    nodes.map((x) => {
      const b = x.getBoundingClientRect();
      return [b.x, b.y, b.width, b.height];
    }),
  );
  const g = await geometry(page);
  assert(
    columns(g) === 2 &&
      Math.abs(list[0][1] - list[1][1]) < 2 &&
      list[1][0] > list[0][0] + list[0][2] - 1 &&
      Math.abs(list[2][1] - list[3][1]) < 2 &&
      list[2][1] > list[0][1],
    label + ' actual 2x2 hero grid',
  );
  fits(g, label);
  if (tablet) {
    await setBase(page, true);
    const previous = await geometry(page);
    assert(
      columns(previous) === 1 && previous.modal[2] <= 400,
      label + ' reproduce reported legacy stack',
    );
    await setBase(page, false);
    assert.deepEqual(await geometry(page), g, label + ' restore candidate stylesheet');
  }
  if (process.env.TABLET_SCREENSHOT) await page.screenshot({ path: process.env.TABLET_SCREENSHOT });
  assert(
    list.every((r) => r[1] + r[3] <= g.content[1] + g.content[3] + 2),
    label +
      ' all four hero choices visible: ' +
      JSON.stringify({ scroll: g.scroll, modal: g.modal, cards: list, viewport: g.viewport }),
  );
  // A longer setup can legitimately scroll; its last controls must stay reachable.
  await page.locator('#modal-content').evaluate((x) => (x.scrollTop = x.scrollHeight));
  assert.deepEqual(
    (await geometry(page)).back,
    g.back,
    label + ' Back remains fixed at end of setup',
  );
  await page.locator('#close-button').click();
  console.log('PASS real Choose Hero:', label, g.modal, g.columns);
}
(async () => {
  let browser;
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    browser = await chromium.launch({
      args: ['--no-sandbox'],
      ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
        ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
        : {}),
    });
    const url = 'http://127.0.0.1:' + server.address().port + '/index.html';
    async function context(viewport, touch, language) {
      const c = await browser.newContext({
        viewport,
        hasTouch: touch,
        isMobile: touch,
        serviceWorkers: 'block',
      });
      await c.addInitScript((lang) => {
        localStorage.setItem('azeroth-display-language-v1', lang);
        localStorage.setItem('azeroth-pixi-settings-baseline-v1', 'applied');
        localStorage.setItem('azeroth-renderer-webgl-primary-v1', 'applied');
        localStorage.setItem('azeroth-renderer-choice-v1', 'canvas2d');
      }, language);
      const p = await c.newPage();
      await p.goto(url, { waitUntil: 'domcontentloaded' });
      await p.waitForFunction(
        () => !!window.Prototype?.renderer && document.querySelector('#startup-update')?.hidden,
        null,
        { timeout: 30000 },
      );
      assert.equal(
        await p.locator('body').getAttribute('data-experience'),
        touch ? 'phone' : 'desktop',
      );
      return [c, p];
    }
    const [tablet, page] = await context({ width: 1133, height: 612 }, true, 'en');
    await actualHero(page, 'English iPad-sized viewport', true);
    const [spanish, es] = await context({ width: 1024, height: 768 }, true, 'es');
    await actualHero(es, 'Spanish tablet viewport', true);
    await spanish.close();
    for (const id of ['title-saves', 'title-help', 'title-settings']) {
      await page.locator('#' + id).click();
      const g = await geometry(page);
      fits(g, 'real ' + id);
      await page.locator('#close-button').click();
    }
    await page.locator('#title-new').click();
    await page.locator('#modal-actions .class-character-choice').first().click();
    await page.locator('#modal[data-view="class-select"] button.menu-primary').click();
    await page.locator('#modal[data-view="new-adventure"] button.menu-primary').click();
    await page.waitForFunction(
      () =>
        Prototype.started &&
        document.querySelector('#title-screen').hidden &&
        document.querySelector('#scene-loading').hidden,
      null,
      { timeout: 90000 },
    );
    await page.locator('#menu-button').click();
    fits(await geometry(page), 'real Adventure');
    await page.getByRole('button', { name: 'Character', exact: true }).click();
    fits(await geometry(page), 'real Character');
    await page.locator('#close-button').click();
    await page.getByRole('button', { name: /Map and travel routes/ }).click();
    const atlas = await geometry(page);
    assert.deepEqual(atlas.modal, [0, 0, 1133, 612], 'atlas remains full-screen');
    await setBase(page, true);
    assert.deepEqual(await geometry(page), atlas, 'atlas geometry unchanged on tablet');
    await setBase(page, false);
    await page.locator('#close-button').click();
    console.log('PASS actual title, Adventure, Character, and unchanged full-screen atlas');
    for (const viewport of [
      { width: 1133, height: 612 },
      { width: 1024, height: 768 },
      { width: 760, height: 561 },
    ]) {
      await page.setViewportSize(viewport);
      await page.evaluate(() => {
        for (const [edge, value] of Object.entries({ left: 24, top: 18, right: 38, bottom: 12 }))
          document.documentElement.style.setProperty('--phone-safe-' + edge, value + 'px');
      });
      for (const density of ['standard', 'compact']) {
        await page.evaluate((v) => Prototype.platform.selectMenuDensity(v), density);
        for (const row of rows) {
          await probe(page, row);
          const g = await geometry(page),
            name = row[0] + ' ' + row[1] + ' ' + density;
          fits(g, name, [24, 18, 38, 12]);
          assert.equal(columns(g), row[2], name + ': columns ' + g.columns);
          if (row[1] <= 2 && !row[5] && ['default', 'npc-service-catalog'].includes(row[0]))
            assert(g.modal[2] <= 540, name + ' sparse dialog');
          if (row[5]) {
            assert(g.scroll[2] > g.scroll[3], name + ' intentional scroll');
            await page.locator('#modal-content').evaluate((x) => (x.scrollTop = x.scrollHeight));
            const end = await geometry(page);
            assert.deepEqual(end.back, g.back, name + ' Back unchanged after scroll');
          }
          if (g.map) assert(Math.abs(g.map[2] / g.map[3] - 1.5) < 0.02, 'map aspect ratio');
        }
      }
      console.log('PASS all ' + rows.length + ' semantic menu probes, compact/standard:', viewport);
    }
    // Compare the literal previous stylesheet on the same open menu and same
    // viewport. No CSS geometry changes are tolerated for normal short phones
    // or desktop, including title-owned and in-game variants.
    for (const [p, viewport] of [
      [page, { width: 800, height: 375 }],
      [page, { width: 912, height: 420 }],
    ]) {
      await p.setViewportSize(viewport);
      await p.evaluate(() => {
        for (const edge of ['left', 'top', 'right', 'bottom'])
          document.documentElement.style.removeProperty('--phone-safe-' + edge);
        Prototype.platform.selectMenuDensity('auto');
      });
      for (const row of rows) {
        await probe(p, row);
        const current = await geometry(p);
        await setBase(p, true);
        assert.deepEqual(
          await geometry(p),
          current,
          'unchanged phone ' + row[0] + ' ' + JSON.stringify(viewport),
        );
        await setBase(p, false);
      }
      console.log('PASS exact baseline phone geometry:', viewport);
    }
    await tablet.close();
    const [desktop, pc] = await context({ width: 1440, height: 900 }, false, 'en');
    await actualHero(pc, 'desktop');
    for (const row of rows) {
      await probe(pc, row);
      const current = await geometry(pc);
      await setBase(pc, true);
      assert.deepEqual(await geometry(pc), current, 'unchanged desktop ' + row[0]);
      await setBase(pc, false);
    }
    console.log('PASS exact baseline desktop geometry');
    await desktop.close();
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
