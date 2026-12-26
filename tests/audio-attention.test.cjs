'use strict';
const assert = require('node:assert/strict');
const { audio } = require('./helpers/audio-context.cjs');
const Campaign = require('../src/prototype/engine.js');
const scene = { region: 'vale', zone: 'vale', started: true, situation: 'exploration', engaged: 0 };

function companionFall() {
  Campaign.enableRoguePlaytest();
  const g = new Campaign('normal', 'rogue', () => .9);
  g.s.party = [];
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  for (const key of ['enemies', 'props', 'buildings', 'npcs', 'nodes']) g.zone()[key] = [];
  Object.assign(g.hero, { x: 500, y: 1200, order: null });
  const target = g.makeEnemy({ species: 'goblin', name: 'Goblin', level: 1, hp: 10000,
    damage: 0, gold: 0, xp: 0 }, { x: 585, y: 1200 });
  Object.assign(target, { ranged: true, aggro: true, returning: false });
  g.zone().enemies = [target];
  g.s.rogueCharmRng = 12345;
  g.hero.basicCd = 0;
  assert(g.cast(1, target.id, false, null, true));
  assert(g.isCharmedCompanion(g.s.party[0]));
  g.s.party.push(g.unit('soldier', 500, 1200));
  for (const ally of g.s.party) {
    g.effects = [];
    ally.hp = ally.maxHp;
    ally.hpTarget = 0;
    g.rollHp(ally, .1);
    assert(!g.effects.some(e => e.type === 'companionDeath'));
    g.rollHp(ally, 6);
    g.rollHp(ally, 6);
    const falls = g.effects.filter(e => e.type === 'companionDeath');
    assert.equal(falls.length, 1);
    const a = audio();
    a.ctx.createBuffer = (_, n) => ({ getChannelData: () => new Float32Array(n) });
    a.ctx.createBiquadFilter = a.ctx.createGain;
    a.effectBatch(falls, g);
    assert.equal(a.voices.size, 2);
    assert([...a.voices].every(v => v.attention === 4));
    assert(!g.s.statistics.events.some(e => e.type === 'companionDeath'));
  }
}

async function recovery() {
  for (const fill of [58, 59, 60]) {
    const a = audio(), ctx = a.ctx;
    a.enableProduction();
    a.ambient = a.sceneDetails = a.updateEnvironment = () => {};
    a.cue = { id: 'vale' };
    let pins = 0;
    a.assetsForRecordings = async () => ({
      load: async () => ({ entry: { kind: 'music', loop: { start: 0, end: 2 } }, buffer: { duration: 2 } }),
      retain() { pins++; }, release() { pins--; },
    });
    const update = async () => { a.updateProduction(scene); await a.productionPending; };
    await update();
    const group = a.recordedScore;
    assert.equal(group.voices.length, 2);
    for (let i = 2; i < fill; i++) a.tone(60, 1, .12, .001, 'sine', 'effects');
    a.interfaceSound('confirm');
    assert(a.voices.size <= 64);
    assert(group.voices.every(v => a.voices.has(v)));
    ctx.currentTime = 3;
    a.reapFinished(3);
    assert.equal(a.voices.size, 2);
    assert.equal(pins, 2);
    group.voices[fill % 2].osc.onended();
    assert.equal(a.recordingStatus().score.stems.length, 1);
    await update();
    assert.notEqual(a.recordedScore, group);
    assert.equal(a.recordedScore.voices.length, 2);
    assert.equal(pins, 2);
    for (let i = 0; i < 60; i++) { ctx.currentTime++; await update(); }
    assert.equal(a.voiceStats.partialScores, 1);
    assert.equal(a.voices.size, 2);
    a.dispose();
    assert.equal(pins, 0);
  }
  const a = audio();
  for (let wall = 0; wall <= 16000; wall += 500) {
    a.monitorPlayback(wall);
    await a.clockRecovery;
  }
  assert.equal(a.voiceStats.clockRetries, 2);
  assert.equal(a.status().playback.history.length, 24);
  a.ctx.currentTime++;
  a.monitorPlayback(16500);
  assert.equal(a.clockAttempts, 0);
  a.setPaused(true);
  for (let wall = 17000; wall < 25000; wall += 500) a.monitorPlayback(wall);
  assert.equal(a.voiceStats.clockRetries, 2);
}

function attention() {
  const g = { hero: { x: 0, y: 0 }, zoneId: 'vale', manualHeroTargetZone: 'vale' };
  const a = audio(), heard = [];
  a.context = { nearbyEngaged: 16 };
  a.effect = e => heard.push({ e, rank: a.eventAttention, level: a.eventLevel });
  const hit = (source, x = 50) => ({ type: 'melee', actor: 'enemy', weapon: 'sword', source, x, y: 0 });
  function run(...events) {
    heard.length = 0;
    a.ctx.currentTime += .2;
    a.effectBatch(events, g);
    return heard.map(h => h.e.source);
  }
  assert.deepEqual(run(hit('a'), hit('b')), ['a']);
  assert.deepEqual(run(hit('a'), hit('b')), ['b']);
  assert.deepEqual(run(hit('far', 900), hit('near')), ['near']);
  const injuries = ['ally-1', 'ally-2', 'hero'].map(target => ({ type: 'hurt', target }));
  run(...injuries);
  assert.deepEqual(heard.map(h => h.rank), [4, 1]);
  const danger = { ...hit('distant', 900), target: 'hero' };
  g.manualHeroTargetId = 'a';
  assert.deepEqual(run(hit('b'), hit('a'), danger), ['distant', 'a', 'b']);
  assert.equal(heard[0].level, 1);
  g.manualHeroTargetId = 'b';
  assert.deepEqual(run(hit('a'), hit('b')), ['b', 'a']);
  const fading = heard[1].level;
  a.ctx.currentTime++;
  run(hit('a'), hit('b'));
  assert(heard[1].level < fading);
  g.manualHeroTargetId = null;
  const auto = { type: 'heroSkillCast', actor: 'hero', automaticBasic: true, target: 'a' };
  run(auto, hit('a'));
  const initial = heard[1].level;
  run(auto, hit('a'));
  assert(heard[1].level > initial);
  run({ type: 'heroSkillArea', actor: 'hero', target: 'c' });
  assert.equal(a.attention.auto, 'a');
  run({ ...auto, target: 'c' }, hit('c'));
  assert.equal(heard[1].level, initial);
  const resets = Array.from({ length: 18 }, (_, source) => ({ type: 'reset', audio: { source } }));
  resets[0].audio.leader = true;
  assert.equal(run(...resets).length, 2);
  const healer = audio();
  const care = { type: 'heal', actor: 'enemy', source: 'healer', audio: { cast: {} } };
  healer.effectBatch([{ ...care, target: 'a' }, { ...care, target: 'b' }], g);
  assert.equal(healer.voices.size, 3);
  healer.effectBatch([{ ...care, source: 'other', audio: { cast: {} } }], g);
  assert.equal(healer.voices.size, 6);
}

function treatments() {
  const g = new Campaign('normal', 'mage', () => .9);
  g.enter('supply-vale');
  const zone = g.zone();
  g.line = () => true;
  g.s.mercyTime = 0;
  g.s.time = 30;
  function add(i, extra = {}) {
    const u = g.makeEnemy({ species: 'goblin', name: 'patient', level: 1, hp: 1000,
      damage: 10, gold: 0, xp: 0 }, { x: 300 + 10 * i, y: 300 });
    Object.assign(u, { hp: 200, aggro: true, ...extra });
    zone.enemies.push(u);
    return u;
  }
  const rules = Campaign.rules.enemySupportHealing;
  for (const profile of [
    ...Object.keys(rules.captains).map(captainProfile => ({ captain: true, captainProfile })),
    ...Object.keys(rules.bosses).map(family => ({ type: 'boss', family })),
    { ranged: true, form: 'ringleader' },
  ]) {
    zone.enemies = [];
    g.effects = [];
    const caster = add(0, { hp: 1000, ...profile });
    for (let i = 1; i <= 3; i++) add(i);
    assert(g.enemySupportHeal(caster));
    const receipts = g.effects.filter(e => e.type === 'heal');
    assert.equal(new Set(receipts.map(e => e.target)).size, 3);
    const a = audio();
    a.effectBatch(receipts, g);
    assert.equal(a.voices.size, 3);
    assert(!g.s.statistics.events.some(e => e.audio));
  }
  const pet = { id: 'pet1', pet: true, petFamily: 'crypt', active: true, x: 500, y: 500,
    maxHp: 100, hp: 45 };
  g.s.party = [pet];
  Object.assign(g.hero, { x: 500, y: 500, hp: 20, hpTarget: 20 });
  g.effects = [];
  assert(g.petSkillContact(pet, { x: 510, y: 510, hp: 100, id: 101 }, 1));
  const heals = g.effects.filter(e => e.type === 'heal');
  assert.equal(heals.length, 2);
  const a = audio();
  a.effectBatch(heals, g);
  assert.equal(a.voices.size, 3);
  assert([...a.voices].every(v => v.attention === 4));
}
(async () => {
  await recovery();
  attention();
  treatments();
  companionFall();
  console.log('PASS pressure, repair, bounded clock checks, attention, nine group heals and Stay Alive');
})().catch(e => { console.error(e); process.exitCode = 1; });
