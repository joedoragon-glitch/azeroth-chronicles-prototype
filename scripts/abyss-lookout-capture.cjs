'use strict';
// Run against this checkout on a loopback server. HUD off. Advance only the enemy simulation for the three scripted encounter views.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const views = [
  ['Overview', 1770, 1770],
  ['Pass', 4120, 1340],
  ['Academy', 730, 730],
  ['Falls', 1010, 1170],
  ['Training', 1970, 510],
  ['Hatchery', 2745, 495],
  ['Works', 1370, 3110],
  ['Night', 1370, 3110],
  ['Lantern', 1290, 3110],
  ['Bridge', 2150, 2150],
  ['Aerie', 3180, 2240],
];

async function capture() {
  const review = process.argv.includes('--review');
  const output = process.argv.slice(2).find(s => !s.startsWith('--')) || 'artifacts/abyss';
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
    args: process.env.ABYSS_SWIFTSHADER === '1'
      ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1760, height: 990 }, deviceScaleFactor: 1, serviceWorkers: 'block',
    });
    // Run the production painters with a fixed camera and no menu or auto-resolution loop.
    await page.route('**/src/prototype/app.js*', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('http://127.0.0.1:8194/');
    await page.evaluate(async review => {
      await PrototypeSprites.preload();
      const g = new Campaign('normal', 'paladin', () => 0.73);
      g.enter('frontier');
      g.enter('abyss');
      g.s.clock = 150;
      const scale = Campaign.rules.dungeonArchitecture.abyss.space.scale;
      const entry = { x: g.hero.x, y: g.hero.y };
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const platform = { cameraZoom: 2, cameraAnchor: () => ({ x: 975, y: 630 }) };
      const setup = {
        getGame: () => g, platform, canvas, ctx,
        chargePresentation: () => null, isPaused: () => false, getGuideRoute: () => null,
        Campaign, PrototypeVisuals, PrototypeCombatVisuals, PrototypeSprites, PrototypeMaterials,
        now: () => 1000,
      };
      PrototypeMaterials.setOptimizationMode(false);
      const renderer = PrototypeRenderer.create(setup);
      renderer.setOptimizationMode(false);
      if (review) {
        document.body.replaceChildren(canvas);
        canvas.style.cssText = 'position:fixed;inset:0;display:block;z-index:1;background:transparent';
        const width = canvas.width = innerWidth, height = canvas.height = innerHeight;
        let failure;
        const pixi = PrototypePixiExperimental.create({
          worldCanvas: canvas, viewport: { width, height }, platform, getGame: () => g,
          canvasRenderer: renderer, getRendererOptions: () => setup, getOptimizationMode: () => false,
          getAtmosphericParticles: () => true, onFailure: error => { failure = error; },
        });
        window.detail = async ([mode, zoom, name, x, y, ax, ay]) => {
          x *= scale; y *= scale;
          if (g.blocked(x,y,'abyss',15)) throw Error('Blocked camera point ' + name);
          Object.assign(g.hero,{x,y});
          const before = JSON.stringify(g.snapshot());
          platform.cameraAnchor = () => ({ x: width*ax, y: height*ay });
          const gpu = mode === 'Pixi';
          if (pixi.status().active && (!gpu || platform.cameraZoom !== zoom)) pixi.release();
          platform.cameraZoom = zoom;
          if (gpu && !pixi.status().active) {
            if (!await pixi.prepare()) throw Error(JSON.stringify(pixi.failureDetails()));
            pixi.activate();
          }
          renderer.setRenderLayer(gpu ? 'overlay' : 'full');
          for (let i=0; i<2; i++) {
            if (i) await new Promise(resolve => setTimeout(resolve,220));
            if (gpu) pixi.draw();
            renderer.draw();
          }
          const status = pixi.status(), metrics = renderer.metrics();
          const live = gpu ? document.getElementById('world-pixi-experimental') : canvas;
          if (failure || status.active !== gpu || metrics.cameraZoom !== zoom ||
              status.pixelRatio !== 1 || metrics.optimizationMode !== 'off' ||
              (gpu && (status.backgroundOptimized !== false || live.getContext('webgl2').isContextLost())) ||
              live.clientWidth !== width || live.clientHeight !== height ||
              live.width !== width || live.height !== height || JSON.stringify(g.snapshot()) !== before)
            throw Error('Unverified ' + name + ' ' + mode + ' ' + zoom + ' ' + JSON.stringify(failure));
        };
        return;
      }
      window.stageEncounter = name => {
        const z = g.zone(), boss = z.enemies.find(e => e.type === 'boss');
        const {space} = Campaign.rules.dungeonArchitecture.abyss;
        Object.assign(g.hero, space.captive);
        const advance = n => { for(let i=0;i<n;i++) g.updateEnemies(.05); };
        if (name === 'Intercept') advance(32);
        if (name === 'Carry') {
          advance(26);
          for(let i=0;i<160 && z.abyssStage==='works';i++){
            g.commitEnemyHpDamage(boss,1000,'hero',g.hero);
            advance(1);
          }
          advance(27);
        }
        if (name === 'Final') advance(31);
        if(z.abyssStage !== name.toLowerCase()) throw Error('Missing stage '+name);
      };
      window.renderLookout = ([name, x, y], save) => {
        x *= scale; y *= scale;
        const night = name === 'Night' || name === 'Lantern';
        g.s.clock = night ? Campaign.rules.dayCycle.nightAt+1 : 150;
        if (g.night() !== night) throw Error('Wrong time for '+name);
        const airborne = name === 'Intercept' || name === 'Carry';
        const wide = name === 'Overview';
        canvas.width = wide ? 5100 : airborne ? 3100 : 1950;
        canvas.height = wide ? 2460 : 1100;
        platform.cameraZoom = wide ? 1.12/scale : airborne ? 1.34/scale : name === 'Lantern' ? 3.4 : 1.34;
        platform.cameraAnchor = () => wide ? {
          x: 2550 + 0.8512 / scale * (entry.x - entry.y - x + y),
          y: 1170 + 0.3024 / scale * (entry.x + entry.y - x - y),
        } : airborne ? { x: 390, y: 600 } : { x: 975, y: 630 };
        if (!wide && g.blocked(x, y, 'abyss', 15)) throw Error('Blocked camera point ' + name);
        Object.assign(g.hero, wide ? entry : { x, y });
        const before = JSON.stringify(g.snapshot());
        renderer.draw();
        if (JSON.stringify(g.snapshot()) !== before) throw Error('Draw mutated ' + name);
        if (save === 'deployment') {
          // Use the overview projection for the authored positions, before any ticks.
          const project = p => [2550+.8512*(p.x-p.y)/scale,1170+.3024*((p.x+p.y)/scale-3540)];
          const badge = (text,x,y,color='#172733',size=54) => {
            ctx.font = 'bold '+size+'px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const w = ctx.measureText(text).width+size*.86;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect(x-w/2,y-size*.72,w,size*1.44,size*.38);
            ctx.fill();
            ctx.fillStyle = '#fffbea';
            ctx.fillText(text,x,y+2);
          };
          ctx.save();
          ctx.resetTransform();
          ctx.fillStyle = '#0e1d2866';
          ctx.fillRect(0,0,canvas.width,canvas.height);
          for (const t of g.traps()) {
            const [x,y] = project(t);
            ctx.fillStyle = '#ff936f';
            ctx.strokeStyle = '#321a12';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(x,y-30);
            ctx.lineTo(x+29,y+21);
            ctx.lineTo(x-29,y+21);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          const z = g.zone(), packs = new Set();
          for (const e of z.enemies.filter(e=>e.guard)) {
            packs.add(e.pack);
            badge(String([...packs].indexOf(e.pack)+1),...project(e),e.ranged?'#6b3582':'#115568',46);
          }
          const {space,passages} = Campaign.rules.dungeonArchitecture.abyss;
          for (const [label,p,dx,dy] of [
            ['Eren',space.captive,-219,0],['Veyrith',space.boss,20,202],
            ['Arrival',entry,-218,0],['Hatchery',passages[0],230,-160],
            ['Royal aerie',passages[1],186,-178],
          ]) {
            const [x,y] = project(p);
            ctx.strokeStyle = '#ffe7a3';
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(x,y);
            ctx.lineTo(x+dx,y+dy);
            ctx.stroke();
            ctx.fillStyle = '#ffe7a3';
            ctx.beginPath();
            ctx.arc(x,y,14,0,Math.PI*2);
            ctx.fill();
            badge(label,x+dx,y+dy,'#563c1c',51);
          }
          badge('ABYSS BASTION    /    13 guard pairs',797,135,'#172733',68);
          badge('Academy',2550,588);
          badge('Feeding terraces',475,916);
          badge('Workshop',510,1710);
          badge('High bridge',2350,1280);
          badge('Ascension Hill',4530,1770);
          badge('Orc',350,2300,'#115568');
          badge('Raider',650,2300,'#6b3582');
          badge('Matching numbers form a pair',1380,2300);
          badge('▲   Trap center',2190,2300,'#823d2d');
          badge('Initial positions    /    Before interception',4270,2300);
          ctx.restore();
          return canvas.toDataURL('image/jpeg',.93);
        }
        if (save) return canvas.toDataURL('image/png');
      };
    }, review);
    if (review) {
      const locations = [
        ['Ascension', 3775, 1365, .52, .58],
        ['Hatchery', 2810, 850, .36, .7],
        ['Aerie', 3120, 2440, .16, .68],
      ];
      for (const mode of process.argv.includes('--canvas-only') ? ['Canvas'] : ['Pixi', 'Canvas']) for (const zoom of [1.25, 1.75]) {
        for (const location of locations) {
          await page.evaluate(args => window.detail(args), [mode, zoom, ...location]);
          const file = path.join(output, ['Abyss-120', location[0], mode, zoom*100].join('-') + '.png');
          await page.screenshot({ path: file });
          console.log(file);
        }
      }
      return;
    }
    if (process.argv.includes('--deployment')) {
      await page.evaluate(v => window.renderLookout(v,false),views[0]);
      await page.waitForTimeout(800);
      const data = await page.evaluate(v => window.renderLookout(v,'deployment'),views[0]);
      fs.writeFileSync(path.join(output,'Abyss-Deployment.jpg'),Buffer.from(data.split(',')[1],'base64'));
      return;
    }
    for (const view of views) await page.evaluate(v => window.renderLookout(v, false), view);
    await page.waitForTimeout(800);
    for (const view of [...views, ['Intercept',1385,3215], ['Carry',1385,3215], ['Final',2960,2520]]) {
      if (!views.includes(view)) await page.evaluate(name => window.stageEncounter(name),view[0]);
      const png = await page.evaluate(v => window.renderLookout(v, true), view);
      const file = path.join(output, 'Abyss-120-' + view[0] + '.png');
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
