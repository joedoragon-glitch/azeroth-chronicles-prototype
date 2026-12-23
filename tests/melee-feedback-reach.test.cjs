'use strict';
// Real combat receipts, shared renderer geometry, and actual Canvas ink.
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const Campaign = require('../src/prototype/engine.js');
const HeroArt = require('../src/prototype/hero-presentation.js');
const Fx = require('../src/prototype/combat-visuals.js');
const project = ({ x, y }) => ({
  x: 220 + (x - y) * 0.76,
  y: 180 + (x + y - 3000) * 0.27,
});
function scene(dx = 90, dy = 0) {
  const g = new Campaign('normal', 'paladin', () => 0.9);
  const z = g.zone();
  z.props = []; z.buildings = []; z.nodes = []; z.npcs = [];
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  g.s.time = 30;
  // Keep the projected combat fixture outside Millhaven sanctuary.
  Object.assign(g.hero, { x: 1500, y: 1500 });
  const e = g.makeEnemy({
    species: 'goblin', name: 'Melee fixture', level: 1,
    hp: 10000, damage: 8, gold: 0, xp: 0,
  }, { x: 1500 + dx, y: 1500 + dy });
  z.enemies = [e];
  g.s.party = [];
  g.line = () => true;
  g.rangedLine = () => true;
  g.engage(e);
  g.effects = [];
  return { g, e };
}
function inkAt(ctx, x, y) {
  const pixels = ctx.getImageData(Math.floor(x) - 3, Math.floor(y) - 3, 7, 7).data;
  return pixels.some((value, i) => i % 4 === 3 && value > 0);
}
function checkCurve(f, screen = project) {
  const curves = Fx.meleeSweepGeometry(screen, f);
  assert(curves.length, 'valid target produces a bounded release');
  const t = screen({ x: f.targetX, y: f.targetY });
  for (const c of curves) {
    assert.equal(c.end.x, t.x);
    assert.equal(c.end.y, t.y - 13);
    assert(Object.values(c).every(p => Number.isFinite(p.x) && Number.isFinite(p.y)));
    assert(c.followEnd && c.followControl, 'weapon stroke has a follow-through');
    const o = screen(f);
    assert(Math.hypot(c.followEnd.x - o.x, c.followEnd.y - (o.y - (f.boss ? 24 : 16))) <
      Math.hypot(c.end.x - o.x, c.end.y - (o.y - (f.boss ? 24 : 16))),
      'follow-through turns back inward instead of creating extra reach');
  }
  const canvas = createCanvas(450, 360);
  const ctx = canvas.getContext('2d');
  assert(Fx.meleeSweep(ctx, screen, f));
  assert(inkAt(ctx, t.x, t.y - 13), 'actual painted stroke reaches target anchor');
  // After release the afterimage advances into the follow-through.
  if (Math.hypot(t.x - screen(f).x, t.y - screen(f).y) > 25) {
    const initial = Buffer.from(ctx.getImageData(0, 0, 450, 360).data);
    ctx.clearRect(0, 0, 450, 360);
    Fx.meleeSweep(ctx, screen, { ...f, life: f.max * 0.45 });
    assert(!initial.equals(Buffer.from(ctx.getImageData(0, 0, 450, 360).data)),
      'successive frames depict movement rather than only a static connecting cord');
  }
}
for (const [dx, dy] of [[120, 0], [-120, 0], [0, 120], [0, -120], [80, 80], [8, 0]]) {
  const { g, e } = scene(dx, dy);
  assert(g.cast(1, e.id, false, null, true), 'lawful automatic sword release');
  const fx = Fx.queue(g.effects, g, []);
  const cast = fx.find(f => f.type === 'heroSkill' && f.stage === 'cast');
  assert(cast?.directMelee);
  assert.equal(cast.max, 0.32);
  checkCurve(cast);
  const canvas = createCanvas(450, 360);
  const ctx = canvas.getContext('2d');
  HeroArt.draw(ctx, project, cast);
  const t = project(e);
  assert(inkAt(ctx, t.x, t.y - 13), 'actual hero presentation reaches target');
  assert(fx.some(f => f.type === 'heroSkill' && f.stage === 'impact'), 'landed contact separate');
}
{
  const { g, e } = scene(121, 0);
  assert.equal(g.cast(1, e.id, false, null, true), false);
  assert(!g.effects.some(f => f.type === 'heroSkillCast'), 'no phantom out-of-range cue');
}
{
  const { g, e } = scene();
  assert(g.cast(1, e.id), 'normal Skill 1 tap');
  assert(g.s.projectiles.some(p => p.style === 'holy'), 'preserve physical Radiant Strike');
  const cast = Fx.queue(g.effects, g, []).find(f => f.type === 'heroSkill' && f.stage === 'cast');
  assert(!cast.directMelee, 'no premature sword-to-target connection on projectile');
}
{
  const { g, e } = scene(70, 0);
  g.hero.immune = 10;
  g.enemyStartBasic(e, g.hero, false);
  const raw = g.effects.find(f => f.type === 'swing' && f.actor === 'enemy');
  assert.equal(raw.targetX, g.hero.x);
  assert.equal(raw.targetY, g.hero.y);
  assert(!g.effects.some(f => f.type === 'melee' && f.actor === 'enemy'), 'refused hit no contact');
  checkCurve(Fx.queue(g.effects, g, []).find(f => f.type === 'swing'));
}
for (const kind of ['soldier', 'pet']) {
  const { g, e } = scene(70, 0);
  g.s.true.thorn = g.s.normal.thorn = true;
  const u = g.unit(kind, 1500, 1500, kind === 'pet' ? 'thorn' : null);
  g.s.party = [u];
  if (kind === 'soldier') assert(g.companionCoverAttack(u, e, true));
  else assert(g.petDefensiveCounter(u, e));
  const raw = g.effects.find(f => f.type === 'meleeReachCue');
  assert(raw, kind + ' actual release');
  assert.equal(raw.source, u.id);
  assert(g.effects.some(f => f.type === 'melee' && f.source === u.id));
  checkCurve(Fx.queue(g.effects, g, []).find(f => f.type === 'swing'));
  // Deterministic refusal at the damage boundary: release still shown, no
  // helper may create a landed contact or alter the original return value.
  g.effects = [];
  g.developerCompanionDamage = () => false;
  if (kind === 'soldier') assert.equal(g.companionMeleeBasicDamage(u, e, null), false);
  else assert.equal(g.petMeleeBasicDamage(u, e, null), false);
  assert(g.effects.some(f => f.type === 'meleeReachCue'));
  assert(!g.effects.some(f => f.type === 'melee'));
}
{
  const base = { x: 1500, y: 1500, targetX: 1590, targetY: 1500, life: 0.26, max: 0.26 };
  assert.equal(Fx.meleeSweepGeometry(project, { ...base, targetX: undefined }).length, 0);
  assert.equal(Fx.meleeSweepGeometry(project, { ...base, targetX: 1500 }).length, 1);
  assert.equal(Fx.meleeSweepGeometry(project, { ...base, combo: 3 }, true).length, 2);
  assert.equal(Fx.meleeSweepGeometry(project, { ...base, material: 'claw' }).length, 2);
}
// A reversed bite still reaches the target. Check the silhouette in the
// projected attack frame, including directions where world and screen X disagree.
for (const kit of [
  { weapon: 'jaws' }, { weapon: 'fangs' }, { weapon: 'jaws', boss: true },
  { petFamily: 'mire' }, { petFamily: 'thorn' }, { species: 'mireling' },
]) {
  const ctx = createCanvas(450, 360).getContext('2d');
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const f = { ...kit, x: 1500, y: 1500, targetX: 1500 + 90 * Math.cos(a),
      targetY: 1500 + 90 * Math.sin(a), life: .26, max: .26 };
    const p = project(f), q = project({ x: f.targetX, y: f.targetY });
    const angle = Math.atan2(q.y - p.y, q.x - p.x), c = Math.cos(angle), s = Math.sin(angle);
    ctx.clearRect(0, 0, 450, 360);
    Fx.meleeSweep(ctx, project, f);
    const x0 = Math.floor(q.x) - 72, y0 = Math.floor(q.y) - 85;
    const pixels = ctx.getImageData(x0, y0, 144, 144).data;
    const ink = [];
    for (let k = 0; k < pixels.length; k += 4) {
      if (pixels[k + 3] < 60) continue;
      const x = x0 + (k / 4 % 144) + .5 - q.x, y = y0 + Math.floor(k / 576) + .5 - q.y + 13;
      ink.push([x * c + y * s, Math.abs(y * c - x * s)]);
    }
    const rear = Math.min(...ink.map(([x]) => x));
    const width = (front) => Math.max(...ink.filter(([x]) =>
      front ? x > rear * .2 : x < rear * .8).map(([, y]) => y));
    assert(rear < -15 && width(true) > width(false) + 3, JSON.stringify(kit) + ' heading ' + i);
    ctx.clearRect(0, 0, 450, 360);
    Fx.meleeSweep(ctx, project, { ...f, life: .15 });
    assert(inkAt(ctx, q.x, q.y - 13), 'teeth close on the committed target');
  }
}
// Render all 12 heritage and both night-native identities with their
// authored shape and verify projection/target reach without a false hit dot.
{
  const defs = [
    ...Object.entries(Campaign.rules.balance.companions.charmHeritage),
    ...Object.entries(Campaign.rules.balance.companions.charmNightNative),
  ];
  for (const [species, def] of defs) {
    const canvas = createCanvas(450, 360), ctx = canvas.getContext('2d');
    const f = { species, shape: def.shape, x: 1570, y: 1500,
      fromX: 1500, fromY: 1500, releaseX: 1510, releaseY: 1500,
      angle: 0, range: def.range, radius: def.radius,
      halfAngle: def.halfAngle, halfWidth: def.halfWidth,
      life: 0.6, max: 0.6, hitCount: 0 };
    Fx.charmHeritage(ctx, project, f);
    const data = ctx.getImageData(0, 0, 450, 360).data;
    assert(data.some((value, i) => i % 4 === 3 && value > 0), species + ' visible release');
    const t = project(f);
    if (def.shape === 'single') {
      if (species === 'mireling') {
        const closing = createCanvas(450, 360).getContext('2d');
        Fx.charmHeritage(closing, project, { ...f, life: 0.35 });
        assert(inkAt(closing, t.x, t.y - 13), 'heritage bite closes on target');
      } else assert(inkAt(ctx, t.x, t.y - 13), species + ' sweep reaches intended target');
      // A genuine follow-through can cross the foot pixel; it is not a
      // contact flash. The release painter must be identical for a hit or miss.
      const releasePixels = Buffer.from(ctx.getImageData(0, 0, 450, 360).data);
      ctx.clearRect(0, 0, 450, 360);
      Fx.charmHeritage(ctx, project, { ...f, hitCount: 1 });
      assert(releasePixels.equals(Buffer.from(ctx.getImageData(0, 0, 450, 360).data)),
        species + ' release geometry does not synthesize landed contact');
    }
    if (def.shape === 'circle') {
      const edge = project({ x: f.x + def.radius, y: f.y });
      assert(inkAt(ctx, edge.x, edge.y), species + ' world-projected circle reaches actual boundary');
      assert(!inkAt(ctx, t.x, t.y), species + ' no false center impact');
    }
  }
}
console.log('PASS melee release/target geometry, real combat receipts, shared Canvas painter and all 14 heritage/night shapes');

// Actual three-hit Paladin combo: target continuity, third-hit
// secondary sector, alternating stroke identity and reset on a new target.
{
  const {g,e}=scene(85,0);
  function add(dx,dy) {
    const foe=g.makeEnemy({species:'goblin',name:'Combo fixture',hp:10000,level:1,damage:1,gold:0,xp:0},
      {x:1500+dx,y:1500+dy});
    g.zone().enemies.push(foe);g.engage(foe);foe.hp=foe.maxHp=10000;return foe;
  }
  const side=add(100,25), behind=add(-90,0);
  for(let step=1;step<=3;step++){
    g.hero.basicCd=0;g.s.time+=1;g.effects=[];
    const sideHp=side.hp;
    assert(g.cast(1,e.id,false,null,true),'legal repeated basic '+step);
    const cast=Fx.queue(g.effects,g,[]).find(f=>f.stage==='cast'&&f.directMelee);
    assert.equal(cast?.combo,step,'correct combo art identity');
    const finish=Fx.queue(g.effects,g,[]).find(f=>f.type==='basicComboFinisher');
    if(step<3){assert(!finish);assert.equal(side.hp,sideHp);}
    else {
      assert.equal(finish.range,Campaign.rules.basicAttackCombo.finisher.paladin.range);
      assert.equal(behind.hp,10000,'no damage outside finisher sector');
      const c=createCanvas(450,360),ctx=c.getContext('2d');
      assert(HeroArt.basicFinisher(ctx,project,finish));
      const tip=project({x:finish.fromX+Math.cos(finish.angle)*finish.range,y:finish.fromY+Math.sin(finish.angle)*finish.range});
      assert(inkAt(ctx,tip.x,tip.y),'finisher visible at real reach');
    }
  }
  g.hero.basicCd=0;g.s.time+=1;g.effects=[];
  assert(g.cast(1,side.id,false,null,true));
  assert.equal(g.effects.find(f=>f.type==='swing').combo,1,'new target resets');
  g.hero.basicCd=0;g.s.time+=Campaign.rules.basicAttackCombo.resetSeconds+1;g.effects=[];
  assert(g.cast(1,side.id,false,null,true));
  assert.equal(g.effects.find(f=>f.type==='swing').combo,1,'timeout resets');
}
// Actual Soldier skill resolution, and physical Archer basic/Triple Shot/
// Piercing Volley. No phantom arrow art for a still-pending projectile.
for(const role of ['soldier','archer']){
  const {g,e}=scene(role==='soldier'?70:180,0),u=g.unit(role,1500,1500);
  g.s.party=[u];g.hero.skills[1]=1;g.s.skillBlockRngState=0x12345678;
  g.effects=[];
  assert(g.companionUseFirstSkill(u,e),'real '+role+' first skill');
  const c=createCanvas(450,360),ctx=c.getContext('2d');
  if(role==='soldier'){
    const swipe=Fx.queue(g.effects,g,[]).find(f=>f.type==='swing');
    assert(swipe,'Power Strike emits its actual sword release');
    checkCurve(swipe);
  }else{
    const pending=g.s.projectiles.filter(p=>p.companionDelayedLaunch), shot=g.s.projectiles.find(p=>!p.companionDelayedLaunch);
    assert.equal(pending.length,2);assert(shot);
    assert(HeroArt.projectile(ctx,project,pending[0],'paladin'));
    assert(!ctx.getImageData(0,0,450,360).data.some((v,i)=>i%4===3&&v),'pending arrow not painted');
    assert(HeroArt.projectile(ctx,project,shot,'paladin'));
    assert(inkAt(ctx,project(shot).x,project(shot).y),'actual friendly shaft painted');
    assert(Fx.queue(g.effects,g,[]).some(f=>f.stage==='archer-release'),'aimed release cue');
  }
  g.s.projectiles=[];g.effects=[];u.skill2Cd=0;
  // Each independent landed fixture uses a real deterministic high block roll.
  // Power Strike consumes the first roll; its successor is a legitimate block.
  g.s.skillBlockRngState=0x12345678;
  const hp=e.hp;
  assert(g.resolveCompanionSecondSkill(u,e),'actual '+role+' second skill resolution');
  const queued=Fx.queue(g.effects,g,[]);
  if(role==='soldier'){
    const cone=queued.find(f=>f.stage==='sword-sector');assert(cone,'Holy Cleave uses swept sector');
    HeroArt.draw(ctx,project,cone);
    g.effects=[];u.skill2Cd=0;g.s.skillBlockRngState=1;
    const blockedHp=e.hp;
    assert(g.resolveCompanionSecondSkill(u,e),'blocked Cleave still commits its release');
    assert.equal(e.hp,blockedHp,'genuine low RNG roll blocks damage');
    assert(g.effects.some(f=>f.type==='skillBlocked'),'actual block receipt');
    assert(!g.effects.some(f=>f.type==='melee'&&f.source===u.id),'no false landed melee contact');
    assert(Fx.queue(g.effects,g,[]).some(f=>f.stage==='sword-sector'),'blocked release remains visible');
  }else{
    assert.equal(e.hp,hp,'Piercing Volley has not hit before physical flight');
    assert(g.s.projectiles.some(p=>p.companionSkill==='piercing-volley'));
    assert(queued.some(f=>f.stage==='archer-release'));
    assert(!queued.some(f=>f.type==='chargedArea'),'no decorative full-distance fake arrows');
  }
}
console.log('PASS Paladin three-hit combo/reset/finisher and Soldier/Archer actual skill art');
