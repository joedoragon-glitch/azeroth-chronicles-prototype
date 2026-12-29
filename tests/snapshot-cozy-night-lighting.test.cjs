'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Visuals = require('../src/prototype/visuals.js');
const Campaign = require('../src/prototype/engine.js');
const Core = require('../tools/webgl-pilot/native-webgl2-core.js');

// Use the shared, real fixture catalog: no nighttime-only roof windows.
function probe(night, optimized = true, sources = []) {
  const calls = { radial: 0, gradient: 0, fills: 0, innerFlames: 0, drawnRects: [] };
  const ctx = {
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {},
    stroke() {}, strokeRect() {}, fill() {}, arc() {}, ellipse() {},
    translate() {}, scale() {},
    bezierCurveTo() { calls.innerFlames++; },
    fillRect(x, y, w, h) {
      calls.fills++;
      calls.drawnRects.push([x, y, w, h]);
    },
    createLinearGradient() {
      calls.gradient++;
      return { addColorStop() {} };
    },
    createRadialGradient() {
      calls.radial++;
      return { addColorStop() {} };
    },
  };
  const data = JSON.stringify(sources);
  Visuals.atmosphere(ctx, { width: 400, height: 270 }, 0, {
    night, optimized, hero: { x: 200, y: 140 }, lights: sources,
  });
  assert.equal(JSON.stringify(sources), data, 'lighting cannot modify game sources');
  return calls;
}
const cottage = Visuals.lightingFixtures(
  { id: 'home-1', structure: 'vale-cottage' }, { x: 120, y: 150 },
);
const workshop = Visuals.lightingFixtures(
  { id: 'workshop', structure: 'vale-workshop' }, { x: 220, y: 150 },
);
const refuge = Visuals.lightingFixtures(
  { id: 'refuge', kind: 'rest' }, { x: 190, y: 180 },
);
const roadPost = Visuals.lightingFixtures(
  { id: 'post', structure: 'roadside-lantern' }, { x: 270, y: 150 },
);
assert.equal(cottage.length, 1, 'a cottage has one lamp by its doorway');
assert.equal(workshop.length, 1, 'closed workshops have one exterior security lamp');
assert.equal(refuge.length, 1, 'refuge light comes from its actual wall lantern');
assert.equal(roadPost.length, 1, 'roadside post retains its own glass');
assert(cottage[0].y > 120, 'cottage glass is below the roof, on the facade');
assert(workshop.every((lamp) => lamp.y > 120), 'workshop fixtures are below the roof');
assert.equal(roadPost[0].x, 270, 'post stays centered in the existing lantern frame');
assert.equal(roadPost[0].y, 108, 'post glow matches the recessed glass center');
assert.equal(Visuals.lightingFixtures(
  { id: 'post', structure: 'roadside-lantern' }, { x: 270, y: 150 }, 2,
)[0].y, 66, 'Pixi zoom keeps the luminous center attached to the scaled post');
assert.equal(Visuals.lightingFixtures(
  { id: 'unknown', structure: 'unlit-household' }, { x: 0, y: 0 },
).length, 0, 'unrelated household structures gain no invented lights');
assert.equal(cottage[0].lit, true, 'the selected cottage provides a modest practical accent');
assert.equal(Visuals.lightingFixtures(
  { id: 'home', structure: 'vale-cottage' }, { x: 120, y: 150 },
)[0].lit, false, 'other cottage lamps can stay dark while residents sleep');
assert(cottage[0].alpha < workshop[0].alpha && workshop[0].alpha < refuge[0].alpha,
  'cottage, closed workshop and refuge have a readable night-light hierarchy');
assert.equal(Visuals.lightingFixtures(
  { id: 'regional-cottage', structure: 'march-stilt-house' }, { x: 120, y: 150 }, 1, 1,
).length, 0, 'no Greenwood-style sconce is forced onto other-region dwellings');
const otherRefuge = Visuals.lightingFixtures(
  { id: 'march-rest', kind: 'rest' }, { x: 120, y: 150 }, 1, 1,
);
assert.equal(otherRefuge.length, 1, 'existing other-region refuge lighting is preserved');
assert.equal(otherRefuge[0].role, 'refuge');
const wagon = Visuals.lightingFixtures(
  { id: 'supply-wagon', kind: 'transport', icon: '🐎' }, { x: 200, y: 100 },
);
assert.equal(wagon.length, 1, 'actual wagon-mounted lantern remains a night source');
for (const icon of ['⛵', '🐫', '🐉'])
  assert.equal(Visuals.lightingFixtures(
    { id: 'transport-' + icon, kind: 'transport', icon }, { x: 200, y: 100 },
  ).length, 0, 'no invisible lantern is added to a transport without one');
for (const kind of ['teacher', 'smith', 'alchemist', 'fountain'])
  assert.equal(Visuals.lightingFixtures({ id: kind, kind }, { x: 100, y: 100 }).length, 0,
    'unmounted service ' + kind + ' does not receive a phantom lantern');
for (const kind of ['supplier', 'recruiter', 'quests'])
  assert.equal(Visuals.lightingFixtures({ id: kind, kind }, { x: 100, y: 100 }).length, 1,
    'public service ' + kind + ' retains an attached entrance light');
const sources = [...cottage, ...workshop, ...refuge, ...roadPost,
  { id: 'working-hearth', x: 290, y: 190, kind: 'fire' }];
const day = probe(false, true, sources);
assert.equal(day.radial, 0, 'daylight adds no civic glow');
assert.equal(day.innerFlames, 0, 'all glass remains unlit during daylight');
const night = probe(true, true, sources);
const glowCount = 1 + sources.length + 2 * sources.filter(p => p.fixture === 'glass').length + 1;
assert.equal(night.radial, glowCount, 'hero, pools, two glass highlights and one street ellipse');
assert.equal(night.innerFlames, 2 * (sources.length - 1), 'only glass has small inner flames');
assert.equal(night.fills - day.fills, glowCount + 1, 'one Greenwood multiply pass plus bounded light pools');
assert(
  !night.drawnRects.some(([, , w, h]) => w === 10 && h === 9 || w === 12 && h === 12),
  'no square lamp panes are stamped onto roofs or streetlamps',
);
const postNight = probe(true, true, roadPost);
assert.equal(postNight.radial, 5, 'one street fixture with glass and ground light plus hero');
assert.equal(postNight.innerFlames, 2, 'streetlamp illuminates inside its real glass');
const wilderness = probe(true, true, []);
assert.equal(wilderness.radial, 1, 'dark terrain is unchanged');
assert.equal(wilderness.innerFlames, 0, 'no invented wilderness lamp');
assert.doesNotThrow(() => probe(true, false, sources),
  'full atmospheric mode also supports mounted fixtures');
const Renderer = require('../src/prototype/renderer.js');
assert.equal(Renderer.nightLightKind('vale-cottage'), null, 'no all-night rooftop cottage window');
assert.equal(Renderer.nightLightKind('vale-workshop'), null, 'closed workshop windows stay dark');
assert.equal(Renderer.nightLightKind('roadside-lantern'), 'lantern');
for (const structure of ['cookfire', 'warm-brazier', 'ember-pit', 'forge', 'field-kitchen'])
  assert(['fire', 'work-fire'].includes(Renderer.nightLightKind(structure)),
    'authored working ' + structure + ' still illuminates');
const gpuLights = Core.lampGlowCommands(roadPost, 0, { darkness: 1, hero: null });
assert.equal(gpuLights[0].radius, (roadPost[0].radius || 80) * 1.18);
assert.deepEqual(gpuLights[0].rgb, [255, 177, 81]);
assert.equal(gpuLights[0].alpha, (roadPost[0].alpha || 0.25) * 1.45);
assert.equal(gpuLights.length, 4);
assert.deepEqual(gpuLights.slice(1).map(l => [l.radius, l.radiusY, l.y - roadPost[0].y, l.alpha]),
  [[16, 16, 0, .38], [6, 7, 0, .7], [57, 19, 49, .30]]);
assert.equal(Core.lampGlowCommands([], 0, {hero:{x:10,y:20}})[0].alpha, .13);
assert.equal(gpuLights[0].y, roadPost[0].y, 'Pixi glow aligns with glass center');
assert.deepEqual(
  Visuals.lightingFixtures({ structure: 'vale-workshop', id: 'w' }, { x: 150, y: 120 }),
  Visuals.lightingFixtures({ structure: 'vale-workshop', id: 'w' }, { x: 150, y: 120 }),
  'fixture placement is deterministic and save-pure',
);
const game = new Campaign();
const before = JSON.stringify(game.snapshot());
game.s.clock = 480;
assert(game.night(), 'world clock activates nighttime lighting');
game.s.clock = 120;
assert(!game.night(), 'day turns lamps off');
game.s.clock = JSON.parse(before).clock;
assert.equal(JSON.stringify(game.snapshot()), before, 'render sources never alter campaign saves');
console.log('PASS hierarchy and mounted cottage/workshop/refuge/street/service/wagon lighting, daylight, GPU parity and save purity');

// Carried sources follow the real renderer's facing and bobbed foot anchor.
const { createCanvas } = require('@napi-rs/canvas');
for (const night of [false, true])
  for (const side of [-1, 1])
    for (const captain of [false, true]) {
      const c = new Campaign('normal', 'paladin', () => 0.99);
      c.s.party = [];
      c.s.clock = night ? 480 : 120;
      const e = c.makeEnemy(
        { species: 'wraith', name: 'Lantern wraith', level: 2, hp: 100, damage: 1 },
        { x: 1400, y: 1700 },
      );
      if (captain) {
        e.captain = true;
        e.visualScale = 1.3;
      }
      e.aggro = true;
      c.zone().enemies = [e];
      Object.assign(c.hero, { x: e.x + side * 70, y: e.y });
      const canvas = createCanvas(400, 300);
      let lights;
      const renderer = Renderer.create({
        canvas,
        ctx: canvas.getContext('2d'),
        getGame: () => c,
        platform: { cameraZoom: 1, cameraAnchor: () => ({ x: 200, y: 150 }) },
        Campaign,
        PrototypeCombatVisuals: require('../src/prototype/combat-visuals'),
        PrototypeVisuals: {
          ...Visuals,
          atmosphere(ctx, canvas, region, opts) {
            lights = opts.lights;
            Visuals.atmosphere(ctx, canvas, region, opts);
          },
        },
        now: () => 16000,
        chargePresentation: () => null,
        isPaused: () => false,
      });
      renderer.setOptimizationMode(true);
      const draw = () => {
        c.zone(); // Finish authored enemy normalization before the read-only render.
        const before = JSON.stringify(c.snapshot());
        renderer.draw();
        assert.equal(JSON.stringify(c.snapshot()), before);
        return lights.filter((p) => p.kind === 'carried-lantern');
      };
      const [lamp] = draw();
      assert(lamp, 'living Lantern Wraith emits in day and night, including Optimization Mode');
      const anchor = renderer.screen(e),
        scale = captain ? 1.3 : 1;
      assert(
        Math.abs(lamp.x - anchor.x - side * 22.5 * scale) < 0.4,
        'light follows the lantern hand on either facing',
      );
      assert(
        Math.abs(lamp.y - anchor.y - 1.5 * scale) < 1.3,
        'light follows the bobbed carried glass',
      );
      e.x += 20;
      const [moved] = draw();
      assert(Math.abs(moved.x - lamp.x - 15.2) < 0.01, 'light moves with world position');
      e.hp = 0;
      assert.equal(draw().length, 0, 'dead wraith has no orphan light');
      e.hp = 100;
      e.species = 'stalker';
      assert.equal(draw().length, 0, 'unrelated creatures do not gain lamps');
    }
const carried = { id: 'carried', x: 170, y: 120, kind: 'carried-lantern' };
assert.equal(
  probe(false, true, [carried]).radial,
  1,
  'daylight retains only a restrained carried bloom',
);
const glowing = probe(true, true, [carried]);
assert.equal(glowing.radial, 3, 'night has hero visibility plus carried pool and bright glass');
assert.equal(glowing.innerFlames, 0, 'carried Wraith art has no second fixture painted');
console.log(
  'PASS carried Wraith glass/ground illumination: day/night, moving/facing/scaled hand, Optimization Mode, death exclusion and save-pure rendering',
);

// Real native Canvas artwork smoke: coordinate assertions alone would pass
// even if the procedural painters silently failed to draw their hardware.
for (const [entity, label] of [
  [{ id: 'home-1', renderKind: 'prop', structure: 'vale-cottage', visualScale: 1.4 }, 'cottage'],
  [{ id: 'workshop', renderKind: 'prop', structure: 'vale-workshop', visualScale: 1.4 }, 'workshop'],
  [{ id: 'refuge', renderKind: 'npc', kind: 'rest', visualScale: 1.4 }, 'refuge'],
  [{ id: 'street', renderKind: 'prop', structure: 'roadside-lantern' }, 'street'],
  [{ id: 'supplier', renderKind: 'npc', kind: 'supplier' }, 'service stall'],
  [{ id: 'wagon', renderKind: 'npc', kind: 'transport', icon: '🐎', visualScale: 1.35 }, 'wagon'],
]) {
  const image = createCanvas(360, 280);
  const paint = image.getContext('2d');
  const anchor = { x: 180, y: 190 };
  assert.doesNotThrow(() => Visuals.draw(paint, entity, anchor, 0),
    label + ' physical artwork paints without errors');
  const [lamp] = Visuals.lightingFixtures(entity, anchor, 1, 0);
  assert(lamp, label + ' has an identified physical glass center');
  const before = [...paint.getImageData(Math.round(lamp.x), Math.round(lamp.y), 1, 1).data];
  assert(before[3] > 0, label + ' has day-visible glass or frame pixels at its lamp anchor');
  Visuals.drawLightFixtures(paint, [lamp]);
  const after = [...paint.getImageData(Math.round(lamp.x), Math.round(lamp.y), 1, 1).data];
  assert.notDeepEqual(after, before, label + ' turns on its actual painted glass at night');
}
const sleepingImage = createCanvas(260, 180);
const sleepingGlass = Visuals.lightingFixtures(
  { id: 'home', structure: 'vale-cottage' }, { x: 160, y: 130 },
)[0];
Visuals.drawLightFixtures(sleepingImage.getContext('2d'), [sleepingGlass]);
const sleepingPixels = sleepingImage.getContext('2d').getImageData(0, 0, 260, 180).data;
assert(sleepingPixels.every((value) => value === 0),
  'a sleeping cottage remains unlit even if its dormant fixture is examined');
console.log('PASS real procedural lantern glass at native Canvas anchors and off-duty dark glass');


// Gate lights belong to painted glass. The adjacent foot gate has no lamps.
{
  const c = new Campaign('normal', 'paladin', () => .73);
  const gate = c.zone().props.find(p => p.id === 'garden-cart-gate');
  const walk = c.zone().props.find(p => p.id === 'garden-walk-gate');
  assert.equal(Visuals.lightingFixtures(walk, walk).length, 0);
  for (const zoom of [1, 1.25, 1.75]) {
    const lamps = Visuals.lightingFixtures(gate, {x:200,y:150}, zoom);
    assert.equal(lamps.length, 2);
    for (const [i, side] of [-1,1].entries()) {
      const end = side * gate.gateWidth / 2;
      assert(Math.abs(lamps[i].x - (200 + (end*.76+5)*zoom)) < 1e-6);
      assert(Math.abs(lamps[i].y - (150 + (end*.27-50)*zoom)) < 1e-6);
    }
    assert.equal(probe(false, true, lamps).innerFlames, 0);
    assert.equal(probe(true, true, lamps).innerFlames, 4);
  }
  for (const area of ['vale','highlands']) {
    c.enter(area);
    const z = c.zone();
    const gates = [...z.props,...z.npcs].filter(p=>['gate','mine'].includes(p.portArt));
    assert(gates.length);
    for (const p of gates) {
      const lamps = Visuals.lightingFixtures(p,{x:0,y:0},1,c.regionIndex());
      assert.equal(lamps.length,2);
      if (p.portArt === 'mine') assert.deepEqual(lamps.map(l=>[l.x,l.y]),[[-62,-43],[62,-43]]);
      else assert.equal(Math.abs(lamps[0].x), 63*.76);
    }
  }
  c.enter('archive');
  const desks = c.zone().props.filter(p=>p.structure==='scribe-desk');
  assert(desks.length);
  for (const prop of desks) {
    const before = JSON.stringify(prop);
    const p = Visuals.atmosphereProp(prop,'archive');
    assert.equal(Visuals.lightingFixtures(p,p,1,1).length, p.dungeonDistrict==='record-intake' ? 0 : 1);
    assert.equal(JSON.stringify(prop),before);
  }
}
console.log('PASS estate carriage, foot gate exclusion, timber and mine gates, Archive desks');

{
  const game = new Campaign('normal','paladin',()=>.73);
  for (const zone of ['mine','highlands']) {
    assert(game.enter(zone));
    const before = JSON.stringify(game.snapshot());
    const art = Visuals.atmosphereScenery(game.zone());
    const lamps = key => art.filter(p=>p.structure===key)
      .flatMap(p=>Visuals.lightingFixtures(p,{x:300,y:200},2,2))
      .map(l=>[l.x,l.y]);
    assert.deepEqual(lamps('dispatch-gate'),[-1,1].map(side=>
      [300+114*side,200+2*(-43+(zone==='mine'?.27*side*57:0))]));
    assert.deepEqual(lamps('wing-dispatch'),zone==='mine'?[[356,120]]:[]);
    assert.deepEqual(lamps('wing-bunks'),[]);
    assert.deepEqual(lamps('wing-stall'),[]);
    assert.equal(JSON.stringify(game.snapshot()),before);
  }
}
console.log('PASS rider dispatch lamps, both gate projections and unlit quarters');

// Positions arrive projected, but glow commands receive logical radii. Pixi
// applies camera zoom to the resulting command exactly once.
{
  const game = new Campaign('normal','paladin',()=>.73);
  assert(game.enter('march'));
  const zone=game.zone();
  for (const art of ['quaylight','beacon','textile']) {
    const source=[...zone.props,...zone.npcs].find(p=>p.portArt===art);
    assert(source,art);
    const logical=zoom=>Visuals.lightingFixtures(source,{x:300*zoom,y:200*zoom},zoom,1)
      .map(l=>({...l,x:l.x/zoom,y:l.y/zoom}));
    const canvas=Visuals.outdoorGlows(logical(1),null,1,0,1);
    assert(canvas.length);
    for(const zoom of [1.25,1.75,2])
      assert.deepEqual(Core.lampGlowCommands(logical(zoom),1,{}),canvas,art+' changes size twice');
  }
  assert(game.enter('citadel'));
  const forge=game.zone().props.find(p=>p.structure==='citadel-forge-bay');
  assert(forge);
  for(const zoom of [1,1.75,2]) {
    const lamps=Visuals.lightingFixtures(forge,{x:300*zoom,y:200*zoom},zoom,4)
      .map(l=>({...l,x:l.x/zoom,y:l.y/zoom}));
    const [heat]=Core.lampGlowCommands(lamps,4,{indoor:true});
    assert.equal(heat.x,280);
    assert.equal(heat.y,197);
    assert.equal(heat.radius,105);
    assert.equal(lamps[0].kind,'work-fire');
  }
}
console.log('PASS Marches glow sizing and Citadel hearth alignment across zoom levels');

{
  const game = new Campaign('normal','paladin',()=>.73);
  assert(game.enter('crown'));
  const before = JSON.stringify(game.snapshot());
  const canopies = game.zone().props.filter(p=>p.structure==='market');
  const stalls = game.zone().npcs.filter(p=>['supplier','recruiter','quests'].includes(p.kind));
  assert.equal(canopies.length,2);
  assert.equal(stalls.length,3);
  for (const p of [...canopies,...stalls]) {
    const fixtures = region=>Visuals.lightingFixtures(p,{x:300,y:200},1.75,region);
    if (p.structure==='market') assert.equal(fixtures(1).length,0);
    const lamps = fixtures(4);
    assert.deepEqual(lamps.map(l=>[l.role,l.x,l.y]),p.structure==='market'
      ? [['market',349,175.5]] : [['market',350.75,167.975]]);
    const night = Visuals.outdoorGlows(lamps,null,1,0,4);
    assert(night.some(c=>c.y>lamps[0].y && c.radius===53));
    assert.deepEqual(Core.lampGlowCommands(lamps,4,{}),night);
    assert(Visuals.outdoorGlows(lamps,null,0,0,4).every(c=>c.alpha===0));
  }
  assert.equal(JSON.stringify(game.snapshot()),before);
}
console.log('PASS Crown market canopy lamps and service stalls');

// Indoor candlelight seen through real residential glazing. No extra map props.
{
  const game = new Campaign('normal','paladin',()=>.73);
  for (const [region,id] of ['vale','march','highlands','frontier','crown'].entries()) {
    if (region) assert(game.enter(id));
    const before = JSON.stringify(game.snapshot());
    const houses = game.zone().props.filter(p =>
      /^(vale-cottage|march-stilt-house|highland-stone-house|frontier-patched-house|crown-ash-house)$/.test(p.structure));
    let occupied = 0;
    for (const p of houses) {
      const pane = Visuals.homeWindow(p,{x:0,y:0},1,region);
      if (p.portArt==='light') {
        assert.equal(pane,null);
        assert.equal(Visuals.lightingFixtures(p,{x:0,y:0},1,region)[0].kind,'fire');
      }
      if (!pane) continue;
      occupied++;
      const moved = Visuals.homeWindow({...p,x:1,y:2},{x:12,y:20},2,region);
      assert.deepEqual(moved,{...pane,x:12+pane.x*2,y:20+pane.y*2});
      assert.deepEqual(Core.lampGlowCommands([pane],region,{darkness:0}),[]);
      assert.deepEqual(Core.lampGlowCommands([pane],region,{lightTime:1.5}),
        Visuals.outdoorGlows([pane],null,1,0,region,1.5));
      const image = createCanvas(320,300), ctx=image.getContext('2d');
      const entity={...p,renderKind:'prop'};
      entity.visualScale=Visuals.featureScale(entity);
      Visuals.draw(ctx,entity,{x:160,y:180},region);
      // Probe inside the four panes, away from crossbars and shutters.
      for (const dx of [-1,1]) for (const dy of [-1,1]) {
        const x=dx*pane.w*.55;
        const [r,g,b,a]=ctx.getImageData(Math.floor(160+pane.x+x),
          Math.floor(180+pane.y+dy*pane.h*.55+x*pane.slope),1,1).data;
        assert(a>0 && g>r && b>r,id+' '+p.id+' misses glazing '+[r,g,b,a]);
      }
    }
    assert(occupied>0 && occupied<houses.length,id+' has both occupied and sleeping homes');
    assert.equal(JSON.stringify(game.snapshot()),before);
  }
  const lamp={id:'post',kind:'lantern'}, pane={id:'pane',fixture:'pane'}, fire={id:'cook',kind:'fire',structure:'cookfire',x:20,y:20};
  const sample=p=>Array.from({length:240},(_,i)=>Visuals.lightGain(p,i/24));
  const range=p=>Math.max(...sample(p))-Math.min(...sample(p));
  assert(range(pane)>.09 && range(pane)<range(lamp) && range(lamp)<range(fire));
  assert.notDeepEqual(sample(lamp),sample({...lamp,id:'neighbor'}));
  for (const p of [lamp,pane,fire]) {
    assert.equal(Visuals.lightGain(p,null),1);
    assert.deepEqual(sample(p),sample({...p,x:500,y:375}));
  }
  const flameAt=t=>Core.lampGlowCommands([fire],4,{lightTime:t})[0];
  assert.notEqual(flameAt(1).y,flameAt(2).y);
  assert.equal(Core.lampGlowCommands([fire],4,{indoor:true,lightTime:2})[0].gain,Visuals.lightGain(fire,2));
}
console.log('PASS five inhabited regions, pane registration, independent flicker and reduced motion');

// Follow live door coordinates, including legacy plots, rather than spawn points.
{
  const expected = {crypt:2,'supply-vale':1,mine:2,'side-highlands-signal':3,
    'supply-highlands':2,'side-frontier-shrine':1,citadel:2,'side-crown-foundry':2};
  const g=new Campaign('normal','paladin',()=>.73);
  let count=0;
  for(const [region,id] of ['vale','march','highlands','frontier','crown'].entries()) {
    if(region) assert(g.enter(id));
    for(const door of g.zone().npcs.filter(p=>p.kind==='dungeon')) {
      count++;
      const fixtures=Visuals.lightingFixtures(door,{x:0,y:0},1,region);
      assert.equal(fixtures.length,expected[door.family]||0,door.family);
      const shifted=Visuals.lightingFixtures({...door,x:700,y:500},{x:85,y:150},2,region);
      assert.deepEqual(shifted,fixtures.map(p=>({...p,x:85+p.x*2,y:150+p.y*2})));
      assert.deepEqual(Core.lampGlowCommands(fixtures,region,{darkness:0}),[]);
      const image=createCanvas(420,360),ctx=image.getContext('2d');
      const e={...door,renderKind:'npc'};
      e.visualScale=Visuals.featureScale(e);
      Visuals.draw(ctx,e,{x:210,y:230},region);
      for(const f of fixtures){
        const x=210+f.x, y=230+f.y-(f.kind==='fire'?13:0);
        const data=ctx.getImageData(Math.round(x)-4,Math.round(y)-4,9,9).data;
        assert(data.some((r,i)=>i%4===0 && r>145 && r>data[i+2]+30),door.family+' missed painted light');
      }
      for(const darkness of [.5,1]) {
        const glows=Visuals.outdoorGlows(fixtures,null,darkness,0,region,3);
        assert.deepEqual(glows,Core.lampGlowCommands(fixtures,region,{darkness,lightTime:3}));
        assert(glows.every(l=>Number.isFinite(l.x+l.y+l.alpha+l.gain)));
      }
    }
  }
  assert.equal(count,14);
}
console.log('PASS live entry lighting, daytime, dusk and night, both renderers and shifted doors');
