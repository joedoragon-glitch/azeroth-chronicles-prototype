'use strict';
// Real combat receipts, shared renderer geometry, and actual Canvas ink.
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const Campaign = require('../src/prototype/engine.js');
const HeroArt = require('../src/prototype/hero-presentation.js');
const Fx = require('../src/prototype/combat-visuals.js');
const project = ({ x, y }) => ({
  x: 220 + (x - y) * 0.76,
  y: 180 + (x + y - 1000) * 0.27,
});
function scene(dx = 90, dy = 0) {
  const g = new Campaign('normal', 'paladin', () => 0.9);
  const z = g.zone();
  z.props = []; z.buildings = []; z.nodes = []; z.npcs = [];
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  g.s.time = 30;
  Object.assign(g.hero, { x: 500, y: 500 });
  const e = g.makeEnemy({
    species: 'goblin', name: 'Melee fixture', level: 1,
    hp: 10000, damage: 8, gold: 0, xp: 0,
  }, { x: 500 + dx, y: 500 + dy });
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
  const hp = e.hp;
  assert(g.cast(1, e.id, false, null, true), 'lawful automatic sword release');
  assert(e.hp < hp);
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
  const u = g.unit(kind, 500, 500, kind === 'pet' ? 'thorn' : null);
  g.s.party = [u];
  const hp = e.hp;
  if (kind === 'soldier') assert(g.companionCoverAttack(u, e, true));
  else assert(g.petDefensiveCounter(u, e));
  assert(e.hp < hp, kind + ' real damage');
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
  const base = { x: 500, y: 500, targetX: 590, targetY: 500, life: 0.26, max: 0.26 };
  assert.equal(Fx.meleeSweepGeometry(project, { ...base, targetX: undefined }).length, 0);
  assert.equal(Fx.meleeSweepGeometry(project, { ...base, targetX: 500 }).length, 1);
  assert.equal(Fx.meleeSweepGeometry(project, { ...base, combo: 3 }, true).length, 2);
  assert.equal(Fx.meleeSweepGeometry(project, { ...base, material: 'claw' }).length, 2);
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
    const f = { species, shape: def.shape, x: 570, y: 500,
      fromX: 500, fromY: 500, releaseX: 510, releaseY: 500,
      angle: 0, range: def.range, radius: def.radius,
      halfAngle: def.halfAngle, halfWidth: def.halfWidth,
      life: 0.6, max: 0.6, hitCount: 0 };
    Fx.charmHeritage(ctx, project, f);
    const data = ctx.getImageData(0, 0, 450, 360).data;
    assert(data.some((value, i) => i % 4 === 3 && value > 0), species + ' visible release');
    const t = project(f);
    if (def.shape === 'single') {
      assert(inkAt(ctx, t.x, t.y - 13), species + ' sweep reaches intended target');
      assert(!inkAt(ctx, t.x, t.y), species + ' refused contact has no false impact dot');
    }
    if (def.shape === 'circle') {
      const edge = project({ x: f.x + def.radius, y: f.y });
      assert(inkAt(ctx, edge.x, edge.y), species + ' world-projected circle reaches actual boundary');
      assert(!inkAt(ctx, t.x, t.y), species + ' no false center impact');
    }
  }
}
console.log('PASS melee release/target geometry, real combat receipts, shared Canvas painter and all 14 heritage/night shapes');
