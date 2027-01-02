'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../src/prototype/engine');
const P = require('../src/prototype/persistence');
const root = path.resolve(__dirname, '..');
const key = P.saveKey('normal');
const originalKey = key + '-unreadable-backup';
const g = new C('normal', 'ranger', () => 0.4);
g.enter('march');
g.enter('archive');
g.s.rescued.thorn = g.s.rescued.crypt = g.s.rescued.mire = g.s.rescued.archive = true;
// Settle quest rewards before preparing two similar saves.
const s = C.restore(g.snapshot()).snapshot();
s.hero.level = 8;
s.hero.gold = 936;
s.hero.xp = 795;
s.time = 9590;
s.statistics.kills = 646;
s.statistics.deaths = 80;
const original = JSON.stringify(C.storageSnapshot(s));
const earlier = JSON.parse(original);

earlier.hero.gold = 288;
earlier.hero.xp = 170;
earlier.time = 8802;
earlier.statistics.kills = 585;
earlier.statistics.deaths = 73;
const current = JSON.stringify(earlier);

async function exercise(browser, language, width, height) {
  const phone = width < 1000;
  const page = await browser.newPage({viewport: {width, height}, hasTouch: phone, isMobile: phone});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const file = path.resolve(root, '.' + url.pathname);
    if (url.origin === 'http://game.test' && file.startsWith(root + path.sep) &&
        /\.(html|js|css)$/.test(file) && fs.existsSync(file)) return route.fulfill({path: file});
    return route.abort();
  });
  await page.addInitScript(({language, key, originalKey, current, original}) => {
    localStorage.setItem('azeroth-display-language-v1', language);
    localStorage.setItem('azeroth-v5-transition', 'done');
    localStorage.setItem(key, current);
    localStorage.setItem(originalKey, original);
    window.campaignWrites = [];
    for (const name of ['setItem', 'removeItem', 'clear']) {
      const native = Storage.prototype[name];
      Storage.prototype[name] = function (...args) {
        if (name === 'clear' || args[0].startsWith(key)) window.campaignWrites.push(name + ':' + args[0]);
        return native.apply(this, args);
      };
    }
  }, {language, key, originalKey, current, original});
  const es = language === 'es';
  const act = locator => phone ? locator.tap() : locator.click();
  const action = label => act(page.locator('#modal-actions button').filter({hasText:label}).first());
  const snapshot = () => page.evaluate(k => Object.fromEntries(Object.entries(localStorage)
    .filter(([name]) => name.startsWith(k))), key);
  const modal = page.locator('#modal');
  const checkWidth = async () => {
    const clipped = await modal.evaluate(m => [...m.querySelectorAll('#modal-content, button, .detail, th, td')]
      .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.innerText));
    assert.deepEqual(clipped, []);
  };
  try {
    await page.goto('http://game.test/' + (phone ? 'phone-game.html' : 'index.html'));
    await page.waitForSelector('#title-saves:enabled');
    assert.equal(await page.locator('body').getAttribute('data-experience'), phone ? 'phone' : 'desktop');
    const before = await snapshot();
    await page.evaluate(() => { window.campaignWrites.length = 0; });
    await act(page.locator('#title-saves'));
    for (let i = 0; i < 2; i++) await action(es ? 'Intentar recuperar' : 'Try recovery');
    const list = page.locator('#modal-actions button');
    const cards = await list.allInnerTexts();
    assert.equal(cards.length, 2);
    assert.match(cards[0], /170 XP.*288.*2:26:42/);
    assert.match(cards[1], /795 XP.*936.*2:39:50/);
    await checkWidth();
    if (process.env.PREVIEW) await modal.screenshot({path: '/tmp/list-'+language+width+'.png'});
    for (const i of [0,1]) {
      await act(list.nth(i));
      const rows = await page.locator('.recovery-comparison tr').allInnerTexts();
      assert.equal(rows.length, 9);
      assert.match(rows[1], /170\s+795/);
      assert.match(rows[2], /288\s+936/);
      assert.match(rows[4], /585\s+646/);
      assert.match(rows[5], /73\s+80/);
      assert.match(rows[6], /4\s+4/);
      assert.match(rows[7], /2\s+2/);
      assert.match(rows[8], /8\s+8/);
      assert.equal(await list.count(), i);
      await checkWidth();
      if (i && process.env.PREVIEW) await modal.screenshot({path: '/tmp/review-'+language+width+'.png'});
      if (i) {
        await list.first().scrollIntoViewIfNeeded();
        await list.first().click({trial:true});
      }
      await act(page.locator('#close-button'));
    }
    assert.deepEqual(await snapshot(), before);
    assert.deepEqual(await page.evaluate(() => window.campaignWrites), []);
    assert.deepEqual(errors, []);
    console.log('PASS', language, width, height);
  } catch (error) {
    console.error(errors, (await modal.innerText()).slice(0,500));
    throw error;
  } finally {
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
  try {
    for (const lang of ['es','en'])
      for (const [w,h] of [[844,390],[1366,768],[390,844]])
        await exercise(browser, lang, w, h);
  } finally { await browser.close(); }
})().catch(e => {console.error(e); process.exitCode = 1;});
