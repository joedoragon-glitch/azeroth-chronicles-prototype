'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pixiFixedQualityExperimentActive, createResolution, createAutoOptimization } = require('../src/prototype/runtime');

// Only a live Pixi world disables automatic quality adjustments. The backup
// renderer and incomplete GPU startup retain their normal adaptation policy.
assert.equal(pixiFixedQualityExperimentActive('webgl2', true), true);
assert.equal(pixiFixedQualityExperimentActive('webgl2', false), false);
assert.equal(pixiFixedQualityExperimentActive('canvas2d', true), false);
assert.equal(pixiFixedQualityExperimentActive('canvas2d', false), false);
assert.equal(pixiFixedQualityExperimentActive(undefined, undefined), false);

// Guard the three critical shell call-sites; emergency frame skipping itself
// remains covered independently by frame-skip.test.cjs.
const app = fs.readFileSync(path.resolve(__dirname, '../src/prototype/app.js'), 'utf8');
assert.match(app, /if \(!optimizationMode && !pixiFixedQualityPilotActive\(\)\)/);
assert.match(app, /!pixiFixedQualityPilotActive\(\) &&\s*renderResolution\.observe\(/);
assert.match(app, /const optimizationDecision = pixiFixedQualityPilotActive\(\)\s*\? null\s*: autoOptimization\.observe\(/);
assert.match(app, /graphicsController\?\.status\(\)\.mode,[\s\S]*?pixiGame\.status\(\)\.active/);
assert.match(app, /const adaptiveSkipped =\s*eligibleDraw && frameSkip\.shouldSkip\(now, fps.target, canvasQualityBeforePixi !== null\)/);
assert.match(app, /graphicsController\?\.webglFailed\(failure\)/);
// Controlled A/B policy stress: the identical 62-ms per-draw load would have
// caused automatic scaling with the original path; live Pixi must not invoke
// that path. The Canvas control retains normal adaptation. This does NOT
// simulate real GPU presentation, enemy AI, or real-device frame rate.
function stress(activeMode, pixiActive) {
  const fixed=pixiFixedQualityExperimentActive(activeMode,pixiActive);
  const resolution=createResolution();
  resolution.configure(1.5);
  const optimizer=createAutoOptimization();
  let optimizationOn=false;
  let autoQualityChanges=0;
  for(let i=0;i<=140;i++){
    const now=i*50;
    if(!fixed && resolution.observe(now,62,20,4))autoQualityChanges++;
    if(!fixed){
      const changed=optimizer.observe(now,{
        activePlay:true,emergency:false,preference:'auto',
        optimized:optimizationOn,intervalMs:50,workMs:66,target:20,
      });
      if(changed!==null)optimizationOn=changed;
    }
  }
  return {fixed,...resolution.status(),optimizationOn,autoQualityChanges};
}
const baseline=stress('canvas2d',false);
const pixi=stress('webgl2',true);
assert(baseline.ratio<1.5 && baseline.autoQualityChanges>0,
  'Negative control: old automatic policy changes backing density under high render cost');
assert.equal(baseline.optimizationOn,true,
  'Negative control: old automatic policy enables optimization');
assert.equal(pixi.ratio,1.5,'Live Pixi must retain startup density');
assert.equal(pixi.changes,0,'Live Pixi must not adapt render density');
assert.equal(pixi.autoQualityChanges,0);
assert.equal(pixi.optimizationOn,false,'Live Pixi must not auto-enable graphics reduction');
const recovered = createResolution();
recovered.configure(1.5);
for (let i = 0; i <= 140; i++) recovered.observe(i * 50, 62, 20, 4);
assert(recovered.ratio < 1.5, 'Canvas must retain its adaptive relief');
const canvasRatio = recovered.ratio;
assert.equal(recovered.selectedRatio(1.5), 1.5, 'Pixi preparation uses the selected ceiling');
assert.equal(recovered.ratio, canvasRatio, 'Failed retry can reuse the previous Canvas density');
recovered.select('80');
assert.equal(recovered.selectedRatio(1.5), 0.8, 'Explicit density still wins');
console.log('PASS Pixi fixed-quality and Canvas relief isolation');

// A normal frame cap is not adaptive pressure. Exercise both callbacks
// at the cap and ordinary limiter omissions on a faster display.
const { createFrameRate, createFrameSkip } = require('../src/prototype/runtime');
for (const [setting, target, hz] of [['auto', 30, 60], ['auto', 30, 30], ['20', 20, 60], ['60', 60, 60]]) {
  const fps = createFrameRate();
  if (setting !== 'auto') fps.select(setting);
  const skip = createFrameSkip(), auto = createAutoOptimization();
  let draws = 0;
  for (let i = 0; i < 12 * hz; i++) {
    const now = 1000 * i / hz;
    const eligible = fps.shouldDraw(now);
    const skipped = eligible && skip.shouldSkip(now, fps.target);
    const draw = eligible && !skipped;
    const work = draw ? 1000 / target * 0.75 : 1;
    if (draw) draws++;
    fps.observe(now, work, draw, skipped);
    skip.observe(now, work, draw ? work * 0.8 : 0, draw);
    assert.equal(auto.observe(now, {
      activePlay: true, target: fps.target, intervalMs: 1000 / hz,
      workMs: work, adaptiveSkipped: skipped,
    }), null, 'healthy scheduled draws must retain normal detail');
    assert.equal(fps.target, target);
  }
  assert.equal(draws, target * 12);
}

// Exercise the shared skill painter on both layers, including live toggles
// and fallback. Spy only on presentation options, never the simulation.
const Renderer = require('../src/prototype/renderer');
const Hero = require('../src/prototype/hero-presentation');
const Campaign = require('../src/prototype/engine');
const game = new Campaign();
game.enter('crypt');
const canvas = { width: 900, height: 600 };
const gradient = () => ({ addColorStop() {} });
const ctx = new Proxy({
  getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
  canvas, measureText: text => ({ width: String(text).length * 6 }),
  createLinearGradient: gradient, createRadialGradient: gradient,
}, { get: (obj, key) => key in obj ? obj[key] : () => {} });
let preset = false;
const renderer = Renderer.create({
  canvas, ctx, Campaign, getGame: () => game, isPaused: () => false,
  platform: { cameraAnchor: () => ({ x: 450, y: 300 }) },
  chargePresentation: () => null, getPixiPreset: () => preset,
  PrototypeVisuals: require('../src/prototype/visuals'),
  PrototypeCombatVisuals: require('../src/prototype/combat-visuals'),
});
const original = Hero.musicFields;
const paints = [];
Hero.musicFields = (...args) => {
  paints.push(args[3].optimized);
  return original(...args);
};
try {
  renderer.draw();                         // default Canvas
  renderer.setOptimizationMode(true);
  renderer.draw();                         // Canvas optimization active
  renderer.setOptimizationMode(false);
  renderer.setRenderLayer('overlay');
  renderer.draw();                         // default Pixi
  preset = true;
  renderer.draw();                         // saved or selected Pixi preset
  assert.equal(renderer.metrics().skillEffectDetail, 'optimized');
  preset = false;
  renderer.draw();                         // restore normal on next draw
  preset = true;
  renderer.setRenderLayer('full');
  renderer.draw();                         // fallback ignores Pixi preference
  assert.equal(renderer.metrics().skillEffectDetail, 'normal');
  assert.deepEqual(paints, [false, true, false, true, false, false]);
} finally {
  Hero.musicFields = original;
}
assert.match(app, /getPixiPreset: \(\) => pixiQuality\.preset/);
console.log('PASS normal 20/30/60 caps and skill detail follows only the active renderer mode');
