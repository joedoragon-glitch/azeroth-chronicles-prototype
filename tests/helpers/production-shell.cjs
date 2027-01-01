'use strict';
const fs = require('node:fs'),
  vm = require('node:vm'),
  C = require('../../src/prototype/engine');
function shell(language, heroClass = 'paladin', options = {}) {
  const elements = new Map(),
    events = {},
    documentEvents = {},
    storage = options.storage || new Map();
  let nextFrame;
  // Keep the production class-preview canvas readback contract even in the
  // headless shell; synthetic transparent pixels preserve true browser shape.
  const ctx = new Proxy(
    {
      getImageData(_x, _y, width, height) {
        return { data: new Uint8ClampedArray(width * height * 4), width, height };
      },
    },
    { get: (o, k) => o[k] || (() => {}) },
  );
  function el(tag = '') {
    const classes = new Set(),
      attributes = new Map();
    let content = '';
    return {
      tag, clientWidth: 800, clientHeight: 310,
      remove() { if (this.parent) this.parent.children = this.parent.children.filter(x => x !== this); },
      querySelectorAll(selector) {
        return this.children.filter(x => x.tag === selector);
      },
      firstChild: { textContent: '' },
      dataset: {},
      hidden: false,
      children: [],
      style: {setProperty(key, value) { this[key] = value; }, removeProperty(key) { delete this[key]; }},
      width: 393,
      height: 852,
      get textContent() {
        return content;
      },
      set textContent(value) {
        content = value;
        this.children = [];
      },
      classList: {
        add: (x) => classes.add(x),
        remove: (x) => classes.delete(x),
        contains: (x) => classes.has(x),
        toggle: (x, v = !classes.has(x)) => (v ? classes.add(x) : classes.delete(x)),
      },
      getContext() { ctx.canvas=this; return ctx; },
      prepend(...x) {
        this.children.unshift(...x);
      },
      focus() {
        scope.document.activeElement = this;
        this.onfocus?.();
      },
      append(...x) {
        for (const child of x) if (typeof child === "object") child.parent = this;
        this.children.push(...x);
      },
      replaceChildren(...x) {
        this.children = x;
      },
      setAttribute(name, value) {
        attributes.set(name, String(value));
      },
      removeAttribute(name) {
        attributes.delete(name);
      },
      getAttribute(name) {
        return attributes.get(name) ?? null;
      },
      querySelector(selector) {
        return selector === 'button' ? this.querySelectorAll(selector)[0] : {textContent: ''};
      },
      scrollIntoView() {},
      click() {
        if (!this.disabled) this.onclick?.({currentTarget:this});
      },
      getBoundingClientRect: () => ({ left: 12, top: 670, width: 110, height: 110 }),
      setPointerCapture() {},
      addEventListener() {},
    };
  }
  const initial = new C('normal', heroClass, () => 0.5);
  if (options.seedSave !== false && !storage.has('azeroth-v5-normal'))
    storage.set('azeroth-v5-normal', JSON.stringify(initial.snapshot()));
  storage.set('azeroth-display-language-v1', language);
  const scope = {
    ResizeObserver: class { observe() {} disconnect() {} },
    Campaign: C,
    console,
    performance: { now: options.now || (() => 0) },
    devicePixelRatio: options.devicePixelRatio,
    innerWidth: 393,
    innerHeight: 852,
    Sprint: { enabled: false, press() {}, release() {}, reset() {}, tick: () => 1 },
    localStorage: {
      getItem: (k) => storage.get(k),
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
    location: options.location || { protocol: 'file:', hostname: '' },
    history: options.history,
    navigator: options.navigator || {},
    document: {
      documentElement: {},
      hidden: false,
      body: el(),
      getElementById: (id) => {
        if (!elements.has(id)) elements.set(id, el());
        return elements.get(id);
      },
      createElement: el,
      addEventListener: (name, fn) => (documentEvents[name] ??= []).push(fn),
    },
    addEventListener: (name, fn) => (events[name] ??= []).push(fn),
    requestAnimationFrame(fn) {
      options.onFrame?.(fn);
      nextFrame = fn;
    },
    setTimeout(fn, ms) {
      return options.onTimeout?.(fn, ms);
    },
    clearTimeout(id) {
      options.onClearTimeout?.(id);
    },
    setInterval(fn, ms) {
      options.onInterval?.(fn, ms);
    },
    Blob,
    URL: { createObjectURL: () => '', revokeObjectURL() {} },
    confirm: () => true,
  };
  for (const [name, file] of Object.entries({
    PrototypeHeroPresentation: 'hero-presentation',
    PrototypeSkillReference: 'skill-reference',
    PrototypeMenus: 'menus',
    PrototypeBuild: 'build-info',
    PrototypePlaytestReportGuide: 'playtest-report-guide',
    PrototypeInput: 'input',
    PrototypePersistence: 'persistence',
    PrototypePlatform: 'platform',
    PrototypeRuntime: 'runtime',
    PrototypeRenderer: 'renderer',
    PrototypeCombatVisuals: 'combat-visuals',
    PrototypeAudio: 'audio',
    PrototypeNarration: 'narration',
    PrototypeArchive: 'archive',
    PrototypeArchiveReading: 'archive-reading',
    PrototypeRules: 'rules',
    // Match the four critical contracts loaded by production site-assets.
    PrototypeCriticalExecutions: 'critical-executions',
    PrototypeCriticalLevels: 'critical-levels',
    PrototypeCriticalPartyNative: 'critical-party-native',
    PrototypeCriticalWorldNative: 'critical-world-native',
  }))
    scope[name] = require('../../src/prototype/' + file);
  if (options.now) {
    // CommonJS runtime helpers otherwise use the host's performance clock.
    // A supplied clock keeps shell and measured draw stages on one timeline.
    const runtime = scope.PrototypeRuntime;
    scope.PrototypeRuntime = { ...runtime, create: () => runtime.create(options.now) };
  }
  if (options.Date) scope.Date = options.Date;
  if (options.pixi) scope.PrototypePixiExperimental = options.pixi;
  if (options.graphicsGuard) scope.AzerothRendererSwitchGuard = options.graphicsGuard;
  scope.PrototypeVisuals = { draw() {}, roads() {}, terrain() {}, atlasLandscape() {}, bridges() {}, footpaths() {}, height: () => 40 };
  scope.window = scope;
  vm.createContext(scope);
  vm.runInContext(
    fs.readFileSync(require.resolve('../../src/prototype/startup-diagnostics'), 'utf8'),
    scope,
  );
  vm.runInContext(fs.readFileSync(require.resolve('../../src/prototype/app'), 'utf8'), scope);
  scope.Prototype.renderer.draw = () => {};
  // Existing presentation fixtures explicitly enter gameplay; the title
  // lifecycle tests opt out to check a true inactive cold launch.
  if (options.stayOnTitle !== true && options.seedSave !== false) {
    const gameFrame = nextFrame;
    elements.get('title-continue')?.click();
    nextFrame?.(0);
    nextFrame = gameFrame;
  }
  return { scope, elements, storage, events, documentEvents, frame: (now) => nextFrame(now) };
}

module.exports = { shell };
