'use strict';
// Stage 2: mechanically-derived skill copy and class-specific hero A/V receipts.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const R = C.rules;
const Skills = require('../src/prototype/skill-reference.js');
const HeroArt = require('../src/prototype/hero-presentation.js');
const Audio = require('../src/prototype/audio.js');
const Visuals = require('../src/prototype/combat-visuals.js');
const Archive = require('../src/prototype/archive.js');
const fs = require('node:fs');
const path = require('node:path');

function near(a, b) {
  assert(Math.abs(a - b) < 1e-7, `${a} vs ${b}`);
}
for (const cls of ['paladin', 'mage', 'ranger']) {
  for (const rank of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const g = new C('normal', cls, () => 0.9);
    g.hero.skills[0] = rank;
    const info = Skills.describe(g, 1);
    assert(info.auto && info.tap && info.charge, 'Skill 1 has three documented forms');
    const basic = info.auto.metrics.find((m) => m.key === 'basicInterval');
    near(basic.value, g.basicSkillCooldown());
    const normal = info.tap.metrics.find((m) => m.key === 'cooldown');
    const charged = info.charge.metrics.find((m) => m.key === 'cooldown');
    // Rank-independent base seconds are modified by earned class passives.
    // Keep the authored 3/5/7-second bases, but compare the actual cooldown.
    const reduction = g.heroCooldownReduction();
    near(normal.value, (cls === 'paladin' ? 2 : cls === 'ranger' ? 8 : 3) * (1 - reduction));
    near(charged.value, { paladin: 5, mage: 7, ranger: 5 }[cls] * (1 - reduction));
    const mult = 1 + 0.15 * (rank - 1),
      base = (g.power() + 12) * mult;
    near(info.auto.metrics.find((m) => m.key === 'comboDamage').value[0], base);
    if (cls === 'paladin') {
      near(info.tap.metrics.find((m) => m.key === 'damage').value, 3 * base);
      near(info.charge.metrics.find((m) => m.key === 'damage').value, 1.5 * base);
      near(info.charge.metrics.find((m) => m.key === 'reach').value, 190 + 12 * (rank - 1));
      near(info.charge.metrics.find((m) => m.key === 'width').value, 70 + 8 * (rank - 1));
      assert.equal(info.charge.metrics.find((m) => m.key === 'pulses').value, 2);
    } else if (cls === 'mage') {
      near(info.charge.metrics.find((m) => m.key === 'damage').value, 2.4 * base);
      near(info.charge.metrics.find((m) => m.key === 'width').value, 96 + 8 * (rank - 1));
      near(info.charge.metrics.find((m) => m.key === 'reach').value, 440 + 20 * (rank - 1));
    } else {
      near(info.tap.metrics.find((m) => m.key === 'damage').value, base);
      const thread = key => info.tap.metrics.find(m => m.key === key).value;
      near(thread('bindings'), Math.ceil(rank / 2));
      near(thread('duration'), 3 + (rank - 1) * .5);
      near(thread('snapDamage'), base * 2);
      near(info.charge.metrics.find((m) => m.key === 'damage').value, 2.25 * base);
      const metric = (key) => info.charge.metrics.find((m) => m.key === key).value;
      near(metric('reach'), g.heroSkillRange(1, true));
      near(info.auto.metrics.find(m => m.key === 'finisherRadius').value, 120 + 10 * (rank - 1));
      near(metric('flightSpeed'), 800 + 40 * (rank - 1));
      near(metric('flight'), 680 + 10 * (rank - 1));
      near(info.charge.metrics.find((m) => m.key === 'retreatLock').value, 5 + 0.5 * (rank - 1));
    }
    if (rank < 8) {
      const deltas = Skills.changes(g, 1, rank);
      assert.deepEqual(
        deltas.map((x) => x.title),
        ['Automatic basics', 'Tap', 'Charged'],
      );
      assert(deltas.some((x) => x.rows.length > 0));
    }
  }
}
const events = [
  {
    type: 'heroSkillArea',
    actor: 'hero',
    class: 'paladin',
    slot: 1,
    x: 200,
    y: 150,
    angle: 0,
    reach: 190,
    halfWidth: 35,
    pulse: 0,
    hits: 3,
  },
  {
    type: 'heroSkillArea',
    actor: 'hero',
    class: 'paladin',
    slot: 1,
    x: 200,
    y: 150,
    angle: 0,
    reach: 190,
    halfWidth: 35,
    pulse: 1,
    hits: 2,
  },
  {
    type: 'heroSkillArea',
    actor: 'hero',
    class: 'mage',
    slot: 1,
    x: 200,
    y: 150,
    endX: 560,
    endY: 150,
    halfWidth: 48,
    hits: 4,
  },
  {
    type: 'heroHawk',
    actor: 'hero',
    class: 'ranger',
    slot: 1,
    phase: 'launch',
    x: 200,
    y: 150,
    targetId: 'e',
  },
  {
    type: 'heroHawk',
    actor: 'hero',
    class: 'ranger',
    slot: 1,
    phase: 'flight',
    x: 260,
    y: 150,
    fromX: 200,
    fromY: 150,
    angle: 0,
    targetId: 'e',
  },
  {
    type: 'heroHawk',
    actor: 'hero',
    class: 'ranger',
    slot: 1,
    phase: 'impact',
    x: 280,
    y: 150,
    targetId: 'e',
    landed: true,
    interrupted: true,
  },
  {
    type: 'heroHawk',
    actor: 'hero',
    class: 'ranger',
    slot: 1,
    phase: 'expire',
    x: 280,
    y: 150,
    targetId: 'e',
  },
];
const pushed = [];
HeroArt.queue(events, (e, type, life, priority) =>
  pushed.push({ ...e, type, life, max: life, priority }),
);
assert.deepEqual(
  pushed.map((f) => f.stage),
  [
    'skill1-cross',
    'skill1-cross',
    'skill1-wide-beam',
    'skill1-hawk-launch',
    'skill1-hawk-flight',
    'skill1-hawk-impact',
    'skill1-hawk-expire',
  ],
);
// Keeper translations and game-shell localization stay separate from
// historical Chronicle manuscript text.
assert.equal(
  Archive.translateArchive('Radiant Strike / Radiant Cross'),
  'Golpe radiante / Cruz radiante',
);
assert.equal(
  Archive.translateArchive('Arcane Beam / Wide Arcane Beam'),
  'Rayo arcano / Rayo arcano amplio',
);
assert.equal(
  Archive.translateArchive('Silver Thread / Hawk Interception'),
  'Hilo de plata / Intercepción del halcón',
);
const shell = fs.readFileSync(path.join(__dirname, '../src/prototype/app.js'), 'utf8');
const menu = fs.readFileSync(path.join(__dirname, '../src/prototype/menus.js'), 'utf8');
for (const phrase of [
  'Retirada interrumpida.',
  'Golpe radiante / Cruz radiante',
  'Rayo arcano amplio',
  'Intercepción del halcón',
])
  assert(shell.includes(phrase), 'bilingual shell must include ' + phrase);
assert(menu.includes('info.auto'), 'journal shows separate automatic basics');

{
  const g = new C('normal', 'paladin', () => 0.9),
    from = { x: g.hero.x, y: g.hero.y };
  g.s.mercyTime = 0;
  g.zone().enemies = [];
  g.clearSegment = (a, b) => b.x <= from.x + 55;
  g.resolveHeroCrossPulse(
    {
      zone: g.zoneId,
      deaths: g.s.statistics.deaths,
      from,
      angle: 0,
      reach: 190,
      halfWidth: 35,
      damage: 40,
      admitted: [],
      targetId: 'none',
    },
    0,
  );
  const pulse = g.effects.find((e) => e.type === 'heroSkillArea');
  assert(pulse && pulse.arms.length === 4, 'four clipped arms have actual endpoints');
  assert(pulse.arms[0].x <= from.x + 56, 'east arm stops at authoritative wall');
}
const drawn = [];
const ctx = new Proxy(
  {},
  {
    get(target, property) {
      if (property === 'createLinearGradient' || property === 'createRadialGradient')
        return () => ({ addColorStop() {} });
      if (!(property in target))
        target[property] = (...args) => {
          drawn.push([property, ...args]);
        };
      return target[property];
    },
    set(target, key, value) {
      target[key] = value;
      return true;
    },
  },
);
for (const fx of pushed)
  HeroArt.draw(ctx, (p) => ({ x: p.x, y: p.y }), fx, { reduced: false, width: 1280, height: 720 });
assert(
  drawn.some((x) => x[0] === 'quadraticCurveTo'),
  'distinct original hawk silhouette',
);
assert(
  drawn.some((x) => x[0] === 'fill'),
  'cross/beam footprints fill',
);
for (const cls of ['paladin', 'mage', 'ranger']) {
  assert(HeroArt.profile({ class: cls, slot: 1, charged: true }));
  assert.notEqual(
    HeroArt.profile({ class: cls, slot: 1, charged: true }).name,
    HeroArt.profile({ class: cls, slot: 1, charged: false }).name,
  );
}
// Audio uses original procedural fallback; these checks never require WebAudio,
// sound files, external decoding, or a browser playback context.
const sound = new Audio(),
  played = [];
sound.ctx = { currentTime: 1, state: 'running' };
sound.paused = false;
sound.settings.muted = false;
sound.mixLevel = () => 1;
sound.voices = new Set();
sound.lastWarning = -100;
sound.allowSfx = () => true;
sound.playSoundEvent = () => false;
for (const method of ['tone', 'sweep', 'noiseBurst'])
  sound[method] = (...args) => played.push([method, ...args]);
for (const e of events) {
  const before = played.length;
  assert.equal(sound.heroSkillEffect(e), true);
  if (e.type === 'heroHawk' && ['flight', 'expire'].includes(e.phase))
    assert.equal(played.length, before, 'no per-frame hawk voice spam');
}
assert(played.length >= 10, 'two cross pulses, one beam and hawk release/impact make sound');
const prior = played.length;
sound.settings.muted = true;
sound.heroSkillEffect(events[0]);
assert.equal(played.length, prior, 'mute suppresses new foley');
const projected = Visuals.queue(events, new C('normal', 'mage', () => 0.9), []);
assert(projected.some((f) => f.stage === 'skill1-wide-beam'));
assert.deepEqual(projected.filter(f => f.stage?.startsWith('skill1-hawk-')).map(f => f.stage),
  ['skill1-hawk-expire'], 'only the latest bird is visible');
const home = Visuals.queue([{ ...events.find(e => e.phase === 'flight'), returning: true }],
  new C('normal', 'ranger', () => .9), projected);
assert.deepEqual(home.filter(f => f.stage?.startsWith('skill1-hawk-')).map(f => f.returning), [true]);
console.log(
  'PASS Area 2 live rank figures, class-specific visual receipts/draw, offline foley and mute',
);

// Real Canvas surfaces supplement the drawing-command probes above.
const { createCanvas } = require('@napi-rs/canvas');
for (const reduced of [false, true]) {
  for (const fx of pushed.filter((f) =>
    ['skill1-cross', 'skill1-wide-beam', 'skill1-hawk-flight'].includes(f.stage),
  )) {
    const canvas = createCanvas(800, 500),
      ctx = canvas.getContext('2d');
    const transform = ctx.getTransform();
    HeroArt.draw(ctx, (p) => p, fx, { reduced, width: 800, height: 500 });
    assert(
      ctx.getImageData(0, 0, 800, 500).data.some((v, i) => i % 4 === 3 && v > 0),
      fx.stage + ' draws visible pixels',
    );
    assert.equal(ctx.globalAlpha, 1);
    assert.deepEqual(ctx.getTransform(), transform);
  }
}
console.log('PASS actual Canvas cross/beam/hawk surfaces in ordinary and reduced motion');

const pulse = { type: 'basicComboFinisher', effect: 'resonant-shot', class: 'ranger',
  x: 220, y: 220, shape: 'circle', radius: 190, hits: 2 };
const [resonance] = Visuals.queue([pulse], new C('normal', 'ranger', () => .9), []);
for (const reduced of [false, true]) {
  const ctx = createCanvas(440, 440).getContext('2d');
  assert(HeroArt.basicFinisher(ctx, p => p, { ...resonance, life: .29 }, { reduced }));
  assert(ctx.getImageData(0, 0, 440, 440).data.some((v, i) => i % 4 === 3 && v > 0));
  assert.equal(ctx.globalAlpha, 1);
}
sound.settings.muted = false;
sound.ctx.currentTime = 3;
played.length = 0;
sound.effect({ type: 'heroProjectileFlight', actor: 'hero', class: 'ranger',
  slot: 1, style: 'arrow', resonant: true });
assert(played.some(([type, note]) => type === 'tone' && note === 74));
played.length = 0;
sound.effect(pulse);
assert.deepEqual(played.filter(([type]) => type === 'tone').map(row => row[1]), [81, 86]);
console.log('PASS Resonant Shot rendering, reduced motion and release/impact notes');
{
  const g = new C('normal','ranger',() => .9);
  const e = g.zone().enemies[0];
  Object.assign(g.hero,{x:80,y:160});
  Object.assign(e,{x:320,y:160});
  g.zone().enemies = [e];
  g._threads = new Map([[e,{length:300,blocked:0}]]);
  g._tired = {stacks:2,until:g.s.time+12};
  const ctx = createCanvas(440,440).getContext('2d');
  HeroArt.statuses(ctx,p=>p,g,440,440);
  assert(ctx.getImageData(180,165,40,18).data.some((v,i)=>i%4===3 && v>0));
  for (const type of ['threadBind','threadSnap']) {
    const event = {type,actor:'hero',class:'ranger',slot:1,x:e.x,y:e.y,angle:Math.PI};
    played.length = 0;
    sound.effect(event);
    assert.deepEqual(played.filter(([op])=>op==='tone').map(row=>row[1]),
      type==='threadBind' ? [74,81] : [81,74]);
    if (type==='threadBind') continue;
    const fx = Visuals.queue([event],g,[]).find(f=>f.stage==='thread-snap');
    assert(fx);
    for (const reduced of [true,false]) {
      ctx.clearRect(0,0,440,440);
      HeroArt.draw(ctx,p=>p,{...fx,life:.15},{reduced,width:440,height:440});
      assert(ctx.getImageData(0,0,440,440).data.some((v,i)=>i%4===3 && v>0));
    }
  }
}
console.log('PASS Silver Thread slack, snap, reduced motion and paired notes');

{
  const g = new C('normal','ranger',()=>.9), e=g.zone().enemies[0];
  Object.assign(g.hero,{x:80,y:150});
  Object.assign(e,{x:280,y:150,neutral:false,hp:100});
  g.zone().enemies=[e];
  g._shadowPins=new Map([[e,{x:e.x,y:e.y,until:g.s.time+2}]]);
  const ctx=createCanvas(440,440).getContext('2d');
  HeroArt.statuses(ctx,p=>p,g,440,440);
  assert(ctx.getImageData(291,138,20,25).data.some((v,i)=>i%4===3 && v>0));
  played.length=0;
  sound.effect({type:'shadowPin',actor:'hero',class:'ranger',slot:2});
  assert(played.some(([type,note])=>type==='tone' && note===54));
  assert.equal(Archive.translateArchive('Shadow Pin'),'Sombra clavada');
  for (let rank=1;rank<=8;rank++) {
    const tap=Skills.describe(g,2,rank).tap;
    near(tap.metrics.find(m=>m.key==='root').value,2+.2*(rank-1));
    near(tap.metrics.find(m=>m.key==='leaderCooldown').value,15.84);
    assert(!tap.metrics.some(m=>m.key==='slow'));
  }
}
console.log('PASS Shadow Pin status art, impact sound, Spanish name and all ranked previews');

{
  const g = new C('normal','ranger',()=>.9);
  for (let rank=1;rank<=8;rank++) {
    const {charge}=Skills.describe(g,2,rank);
    const stat=key=>charge.metrics.find(m=>m.key===key).value;
    near(stat('arrows'),3+Math.floor((rank-1)/2));
    near(stat('radius'),180+10*(rank-1));
    near(stat('reach'),480);
    near(stat('perTarget'),3);
    near(stat('cooldown'),7.92);
    assert(!charge.metrics.some(m=>m.key==='slow'));
  }
  assert.equal(Archive.translateArchive('Arrow Volley · 6 arrows · radius 250 · reach 480'),
    'Descarga de flechas · 6 flechas · radio 250 · alcance 480');
  const event={type:'chargedArea',actor:'hero',class:'ranger',slot:2,projectileVolley:true,
    effect:'arrow-volley',arrows:3,x:30,y:80};
  const effects=Visuals.queue([event],g,[]);
  assert(effects.some(f=>f.stage==='cast') && !effects.some(f=>f.stage==='impact'));
  sound.ctx.currentTime+=1;
  played.length=0;
  sound.effect(event);
  assert(played.some(([type])=>type==='sweep'));
  const ctx=createCanvas(220,160).getContext('2d');
  for(const y of [69,80,91]) {
    assert(HeroArt.projectile(ctx,p=>p,{x:100,y,dx:1,dy:0,source:'hero',slot:2,
      style:'arrow',charged:true},'ranger'));
    assert(ctx.getImageData(95,y-1,5,3).data.some((v,i)=>i%4===3 && v>0));
  }
}
console.log('PASS Arrow Volley previews, Spanish figures, physical shafts and release cue');
