'use strict';
// Focused source and geometry-contract checks; no full-game browser matrix.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cp = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('phone entry stays one full-bleed game frame with mapped safe UI edges', () => {
  const shell = read('styles/phone-frame.css');
  assert.match(shell, /#phone-game-frame\s*\{[\s\S]*?width: 100dvw;[\s\S]*?height: 100dvh;/);
  assert.match(shell, /@media \(orientation: portrait\)\s*\{[\s\S]*?width: 100dvh;[\s\S]*?height: 100dvw;[\s\S]*?transform: rotate\(90deg\)/);
  assert.doesNotMatch(shell, /(?:width|height): calc\(100d[vwh] - env\(safe-area-inset-/,
    'the outer frame must never subtract safe areas from the world');
  assert.match(shell, /#phone-safe-probe[\s\S]*?padding: env\(safe-area-inset-top, 0px\)/);
  assert.equal(read('phone.html'), read('templates/phone-frame.html'),
    'published phone shell and build template must be identical');
  assert.match(read('phone.html'), /frame\.addEventListener\('load', syncPhoneSafeArea\)/);
  assert.match(read('phone.html'), /window\.visualViewport\?\.addEventListener\('resize', syncPhoneSafeArea/);
  assert.match(read('phone.html'), /frame\.src = '\.\/phone-game\.html' \+ window\.location\.search \+ window\.location\.hash/);
});

test('safe areas protect the real HUD, menus, title and controls within the uncropped frame', () => {
  for (const name of ['styles/phone.css', 'styles/prototype.css']) {
    const css = read(name);
    for (const edge of ['top', 'right', 'bottom', 'left'])
      assert(css.includes('var(--phone-safe-' + edge + ', env(safe-area-inset-' + edge),
        name + ' preserves native fallback for ' + edge);
  }
  const phone = read('styles/phone.css');
  const shared = read('styles/prototype.css');
  for (const id of ['#joystick', '#skills', '#movement', '#recall-button', '#target-button',
    '#touch-interact-button', '#close-button', '#squad-button', '#hud', '#menu-button',
    '#modal', '#update-button'])
    assert(phone.includes(id) || shared.includes(id), 'missing protected control ' + id);
  assert.match(shared, /#title-screen[\s\S]*?var\(--phone-safe-top, env\(safe-area-inset-top\)\)/);
  assert.match(phone, /#skills[\s\S]*?var\(--phone-safe-right, env\(safe-area-inset-right\)\)/);
  assert.match(read('src/prototype/app.js'), /const worldDensityLimit = 1;/,
    'phone graphical density cap remains unchanged');
});

test('the mounted game receives correctly rotated insets without reload or resize loops', () => {
  const html = read('phone.html');
  const inline = html.match(/<script>([\s\S]*?)<\/script>/);
  assert(inline, 'missing inline frame initializer');
  const handlers = new Map();
  const props = new Map();
  const gameRoot = { style: { getPropertyValue: key => props.get(key) || '', setProperty: (key, value) => props.set(key, value) } };
  const frame = {
    contentDocument: { documentElement: gameRoot },
    addEventListener: (name, fn) => handlers.set('frame:' + name, fn),
  };
  let sources = 0;
  Object.defineProperty(frame, 'src', { set: () => { sources++; } });
  const probe = {};
  const upright = { matches: false };
  let physical = { paddingTop: '10px', paddingRight: '58px',
    paddingBottom: '14px', paddingLeft: '60px' };
  const windowMock = {
    matchMedia: () => upright,
    getComputedStyle: () => physical,
    addEventListener: (name, fn) => handlers.set('window:' + name, fn),
    visualViewport: { addEventListener: (name, fn) => handlers.set('visual:' + name, fn) },
    location: { search: '?experience=phone', hash: '#test' },
  };
  const documentMock = { getElementById: (id) => id === 'phone-game-frame' ? frame : probe };
  vm.runInNewContext(inline[1], { window: windowMock, document: documentMock, Number });
  assert.equal(sources, 1, 'inner game document loads once');
  handlers.get('frame:load')();
  assert.equal(props.get('--phone-safe-left'), '60px');
  assert.equal(props.get('--phone-safe-right'), '58px');
  assert.equal(props.get('--phone-safe-top'), '10px');
  assert.equal(props.get('--phone-safe-bottom'), '14px');
  upright.matches = true;
  physical = { paddingTop: '62px', paddingRight: '0px',
    paddingBottom: '32px', paddingLeft: '0px' };
  handlers.get('window:resize')();
  assert.equal(props.get('--phone-safe-left'), '62px');
  assert.equal(props.get('--phone-safe-right'), '32px');
  assert.equal(props.get('--phone-safe-top'), '0px');
  assert.equal(props.get('--phone-safe-bottom'), '0px');
  handlers.get('visual:resize')();
  assert.equal(sources, 1, 'rotation and viewport changes never remount the campaign');
});

test('one scoped Chromium phone-shell geometry probe in CI', () => {
  if (!process.env.GITHUB_ACTIONS) return;
  const result = cp.spawnSync(process.execPath,
    [path.join(__dirname, 'phone-edge-to-edge-browser.test.cjs')], {
      cwd: root, stdio: 'inherit', timeout: 120000, env: process.env,
    });
  assert.equal(result.error, undefined, result.error?.message);
  assert.equal(result.status, 0, 'full-bleed / safe UI browser geometry regression');
});

test('phone report preserves the initial short frame and observes late orientation without repairing it', () => {
  const handlers = {};
  const values = new Map();
  const style = {
    getPropertyValue: key => values.get(key) || '',
    setProperty: (key, value) => values.set(key, value),
  };
  const game = { innerWidth: 912, innerHeight: 352, dispatchEvent() {} };
  const bounds = () => ({ x: 0, y: 0, width: 912, height: game.innerHeight });
  const frame = {
    contentDocument: { documentElement: { style }, getElementById: () => ({ getBoundingClientRect: bounds }) },
    contentWindow: game, getBoundingClientRect: bounds,
    addEventListener: (name, fn) => { handlers[name] = fn; },
  };
  const query = { matches: false, addEventListener: (_, fn) => { handlers.media = fn; } };
  const env = {
    innerWidth: 912, innerHeight: 420, screen: { width: 420, height: 912 },
    navigator: {}, location: { search: '', hash: '' }, performance: { now: () => 1 },
    document: { getElementById: id => id === 'phone-game-frame' ? frame : {}, addEventListener() {} },
    matchMedia: () => query, Event: class {},
    addEventListener: (name, fn) => { handlers[name] = fn; },
    getComputedStyle: () => ({
      paddingRight: '64px', getPropertyValue: key => key === 'padding-right' ? '64px' : '0px',
    }),
    requestAnimationFrame: fn => fn(), clearTimeout() {},
    setTimeout: fn => { handlers.settle = fn; },
  };
  env.window = env;
  vm.runInNewContext(read('phone.html').match(/<script>([\s\S]*?)<\/script>/)[1], env);
  handlers.load({ type: 'load', target: frame });
  const history = env.phoneViewportHistory;
  history.title();
  handlers.settle();
  game.innerHeight = 420;
  query.matches = true;
  const resize = () => handlers.resize({ type: 'resize', target: env });
  for (let i = 0; i < 30; i++) resize();
  query.matches = false;
  handlers.media();
  handlers.settle();
  const { launch, recent, dropped } = history.report();
  assert.equal(launch.title.frame[3], 352);
  assert.equal(launch.settled.title[3], 352);
  assert.equal(recent.length, 12);
  assert.equal(dropped, 21);
  assert.equal(recent.at(-3).usedPortrait, true);
  assert.equal(recent.at(-2).portrait, false);
  assert.equal(recent.at(-1).title[3], 420);
  assert.equal(recent.at(-1).physical[1], 64);
  assert.equal(recent.at(-1).applied[0], 64);
  assert.equal(values.get('--phone-safe-top'), '64px');
});
