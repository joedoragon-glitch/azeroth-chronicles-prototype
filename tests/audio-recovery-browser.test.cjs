'use strict';
// Exercise the real Web Audio lifecycle without a network, song or physical speaker.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const name of ['audio-library', 'audio-catalog', 'audio-mixer', 'audio-runtime',
      'audio-score', 'audio-enemy', 'audio-effects', 'audio-hero', 'audio-recordings',
      'audio-production', 'audio-environment', 'audio'])
      await page.addScriptTag({ path: path.resolve(__dirname, '../src/prototype', name + '.js') });
    await page.setContent('<button>Start</button>');
    await page.evaluate(() => {
      window.a = new PrototypeAudio();
      a.enableProduction();
      a.ambient = a.updateEnvironment = a.sceneDetails = () => {};
      document.querySelector('button').onclick = () => { window.ready = a.unlock(); };
    });
    await page.click('button');
    assert(await page.evaluate(() => window.ready));
    const result = await page.evaluate(async () => {
      const ctx = a.ctx;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      let pins = 0;
      a.assetsForRecordings = async () => ({
        load: async () => ({ buffer, entry: { kind: 'music', loop: { start: 0, end: 2 } } }),
        retain() { pins++; }, release() { pins--; },
      });
      const scene = { region: 'vale', zone: 'vale', started: true, situation: 'exploration', engaged: 0 };
      a.cue = { id: 'vale' };
      const update = async () => { a.updateProduction(scene); await a.productionPending; };
      await update();
      const first = a.recordedScore;
      const voice = first.voices[0];
      const ended = new Promise(resolve => voice.osc.addEventListener('ended', resolve));
      voice.osc.stop();
      await ended;
      await update();
      const repaired = a.recordedScore;
      for (let i = 0; i < 5; i++) {
        a.setPaused(true);
        await ctx.suspend();
        a.setPaused(false);
        await ctx.resume();
        await update();
      }
      const values = [first !== repaired, repaired === a.recordedScore,
        repaired.voices.filter(v => a.voices.has(v)).length, pins, a.voiceStats.partialScores];
      a.dispose();
      return [...values, pins];
    });
    assert.deepEqual(result, [true, true, 2, 2, 1, 0]);
    assert.deepEqual(errors, []);
    console.log('PASS Chromium partial score, five suspend/resume cycles, release on disposal');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
