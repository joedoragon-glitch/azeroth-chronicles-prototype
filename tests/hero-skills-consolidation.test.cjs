'use strict';
// Combined native resolver and interaction checks.
const assert = require('node:assert/strict');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const Campaign = require('../src/prototype/engine.js');
const Art = require('../src/prototype/hero-presentation.js');
const Visuals = require('../src/prototype/combat-visuals.js');
const R = Campaign.rules;
const near = (a, b) => assert(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
function arena(cls = 'mage') {
  const g = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  Object.assign(g.hero, { x: 500, y: 1200, order: null, slow: 0, immune: 0 });
  g.hero.skills = Array(8).fill(1);
  g.hero.cd = Array(8).fill(0);
  g.hero.hp = g.hero.maxHp / 2;
  const z = g.zone();
  z.props = [];
  z.buildings = [];
  z.npcs = [];
  const e = g.makeEnemy(
    {
      species: 'goblin',
      name: 'Combined target',
      level: 1,
      hp: 100000,
      damage: 20,
      gold: 0,
      xp: 0,
    },
    { x: 570, y: 1200 },
  );
  z.enemies = [e];
  const u = g.unit('soldier', 520, 1200);
  g.s.party = [u];
  g.s.companionCombatTraining = 2;
  return { g, e, u };
}
// Each jump measures from the last contact. The final victims are well
// outside both the initial blast radius and the caster's personal range.
for (const charged of [false, true]) {
  const { g } = arena();
  g.skillBlocks = () => false;
  g.line = () => true;
  const foes = g.zone().enemies = Array.from({length: 6}, (_, i) =>
    g.makeEnemy({ species:'goblin', name:'Relay', level:1, hp:100000, damage:1, xp:0, gold:0 },
      {x:650 + i * (charged ? 380 : 300), y:1200}));
  const n = charged ? 5 : 3, power = g.power();
  const values = charged ? [6,6,4,4,4,0] : [6,4.5,3,0,0,0];
  assert(g.cast(7,foes[0].id,charged));
  const fx = g.effects.find(f=>f.slot===7 && f.chain);
  assert.deepEqual(fx.chain.map(p=>p.target),foes.slice(0,n).map(e=>e.id));
  foes.forEach((e,i)=>near(100000-g.targetHp(e),values[i] ? g.enemyDamageAfterArmor(e, values[i]*power) : 0));
}
{
  const {g,e}=arena();
  const make=(x,y)=>g.makeEnemy({species:'goblin',name:'Relay',level:1,hp:100000,
    damage:1,xp:0,gold:0},{x,y});
  const second=make(700,1200), third=make(800,1200), decoy=make(400,1200);
  const wall=make(701,1200);
  g.zone().enemies=[e,decoy,wall,third,second];
  g.line=(a,b)=>b!==wall && !(a===g.hero && b===third);
  g.skillBlocks=()=>false;
  e.hp=1;
  assert(g.cast(7,e.id,false));
  assert(g.targetHp(e)<=0 && g.targetHp(second)<100000 && g.targetHp(third)<100000);
  assert.equal(g.targetHp(decoy),100000);
  assert.equal(g.targetHp(wall),100000);
}
{
  const {g,e}=arena();
  const make=x=>g.makeEnemy({species:'goblin',name:'Relay',level:1,hp:100000,
    damage:1,xp:0,gold:0},{x,y:1200});
  const captain=make(630), next=make(680), gap=make(1061);
  captain.captain=true;
  g.zone().enemies=[e,captain,next,gap];
  g.skillBlocks=()=>false;
  g.line=()=>true;
  assert(g.cast(7,e.id,true,g.chargedEncounterSnapshot()));
  assert(g.targetHp(e)<100000 && g.targetHp(next)<100000);
  assert.equal(g.targetHp(captain),100000);
  assert.equal(g.targetHp(gap),100000);
}
// Exercise the real block resolver at every link, including the selected foe.
for (const charged of [false, true]) {
  const cap = charged ? 5 : 3;
  for (let stop = 0; stop < cap; stop++) {
    const { g } = arena();
    const foes = g.zone().enemies = Array.from({ length: cap + 1 }, (_, i) =>
      g.makeEnemy({ species: 'goblin', name: 'Blocker', level: 1, hp: 100000,
        damage: 1, xp: 0, gold: 0 }, { x: 570 + i * 100, y: 1200 }));
    let rolls = 0;
    g.rollSkillBlock = () => rolls++ === stop ? 0 : 0.99;
    g.line = () => true;
    assert(g.cast(7, foes[0].id, charged));
    const fx = g.effects.find(f => f.slot === 7 && f.chain);
    assert.equal(rolls, stop + 1);
    assert.equal(fx.hits, cap - 1);
    assert.equal(fx.chain.at(-1).intercepted, cap - stop - 1);
    assert.equal(fx.chain.length, stop + 1);
    assert.equal(fx.chain.at(-1).target, foes[stop].id);
    assert(fx.chain.at(-1).blocked);
    assert(g.effects.some(f => f.type === 'skillBlocked' && f.target === foes[stop].id));
    assert(foes.slice(0, stop).every(e => g.targetHp(e) < 100000));
    const coefficients = charged ? [6, 6, 4, 4, 4] : [6, 4.5, 3];
    const remaining = coefficients.slice(stop).map((n, index) =>
      g.enemyDamageAfterArmor(foes[stop], n * g.power()) * (index ? 1 : 0.25));
    near(100000 - g.targetHp(foes[stop]), remaining.reduce((a,b) => a + b, 0));
    const impacts = g.effects.filter(f => f.type === 'hit' && f.x === foes[stop].x);
    assert.equal(impacts.length, remaining.length);
    impacts.forEach((hit, i) => near(hit.amount, remaining[i]));
    assert(foes.slice(stop + 1).every(e => g.targetHp(e) === 100000 && !e.aggro));
    const visual = Visuals.queue(g.effects, g, []).find(f => f.stage === 'chain');
    assert.deepEqual(visual.chain, fx.chain);
  }
}
// A short chain never spends unused capacity. A dead blocker cannot
// pass damage back to the saved victims.
for (const scenario of ['alone', 'pair', 'gap', 'protected', 'partial', 'lethal']) {
  const { g } = arena();
  const count = { alone: 1, pair: 2, gap: 3, protected: 3, partial: 4, lethal: 5 }[scenario];
  const foes = g.zone().enemies = Array.from({ length: count }, (_, i) =>
    g.makeEnemy({ species: 'goblin', name: 'Relay', level: 1, hp: 100000,
      damage: 1, xp: 0, gold: 0 }, { x: 570 + i * 150, y: 1200 }));
  const blocker = foes[Math.min(1, count - 1)];
  if (scenario === 'gap') foes[2].x += 400;
  if (scenario === 'protected') foes[2].captain = true;
  if (scenario === 'lethal') blocker.hp = 1;
  g.line = () => true;
  g.skillBlocks = e => e === blocker;
  assert(g.cast(7, foes[0].id, true, g.chargedEncounterSnapshot()));
  const last = g.effects.find(f => f.slot === 7 && f.chain).chain.at(-1);
  assert.equal(last.target, blocker.id);
  assert.equal(last.intercepted, scenario === 'partial' ? 2 : 0);
  assert(foes.slice(2).every(e => g.targetHp(e) === 100000 && !e.aggro));
  if (scenario === 'lethal') assert.equal(g.targetHp(blocker), 0);
  else near(100000 - g.targetHp(blocker), 0.25 * g.enemyDamageAfterArmor(blocker, 6 * g.power()) +
    last.intercepted * g.enemyDamageAfterArmor(blocker, 4 * g.power()));
}
// A dash hits a moving target, never the lane behind the Mage.
{
  const {g,e}=arena();
  g.skillBlocks=()=>false;
  g.hero.skills[5]=8;
  Object.assign(g.hero,{x:1100,y:1050});
  Object.assign(e,{x:1390,y:1050});
  Object.assign(e.home,{x:e.x,y:e.y});
  assert(g.lockTappedEnemy(e));
  g.move(e,{x:1400,y:1050},100,0.1);
  const make=(dx,dy)=>g.makeEnemy({species:'goblin',name:'Pack',level:1,hp:100000,
    damage:1,xp:0,gold:0},{x:e.x+dx,y:e.y+dy});
  const victims=[e,make(120,0),make(60,60),make(60,-60)];
  const excluded=[make(121,0),make(60,61),make(-120,0)];
  g.zone().enemies=[...victims,...excluded];
  for (const foe of g.zone().enemies) foe.telegraph={timer:1,index:0};
  const damage=(g.power()*3+20)*2.05;
  assert(g.cast(6,e.id,false));
  near(g.hero.x,1350);
  near(g.hero.haste,3.4);
  for(const foe of victims){
    near(100000-g.targetHp(foe),g.enemyDamageAfterArmor(foe, damage));
    assert(!foe.telegraph);
    near(g.weakenState(foe).fraction,0.1);
    near(g.weakenState(foe).until-g.s.time,6.5);
  }
  for(const foe of excluded){
    assert.equal(g.targetHp(foe),100000);
    assert(foe.telegraph);
    assert.equal(g.weakenState(foe).count,0);
  }
  assert(Visuals.queue(g.effects,g,[]).some(f=>f.motif==='earth' && f.radius===120 && f.hits===4));
}
{
  const {g,e}=arena();
  e.x=g.hero.x+20;
  g.skillBlocks=()=>true;
  assert(g.cast(6,e.id,false));
  near(g.hero.x,500);
  assert(!g.hero.haste && !g.weakenState(e).count);
}
for (const charged of [false,true]){
  const {g,e}=arena();
  g.skillBlocks=()=>false;
  assert(g.cast(5,e.id,charged));
  assert(g.skillReady(5,!charged));
  assert(g.cast(5,e.id,!charged));
  near(g.skillFormWait(5,false),9);
  near(g.skillFormWait(5,true),15);
}
// Implosion hits before movement. The selected foe anchors the pack even
// with a closer enemy standing on the Mage. Isolate geometry from random blocks.
for (const rank of [1, 8]) {
  const { g } = arena();
  g.hero.skills.fill(rank);
  Object.assign(g.hero, { x: 1150, y: 1050 });
  g.skillBlocks = () => false;
  const radius = 360 + rank * 10;
  const foes = g.zone().enemies = [0, radius, 200, 250, 300, 40, radius + 1].map(dx =>
    g.makeEnemy({ species: 'goblin', name: 'Pack', level: 1, hp: 100000, damage: 1, gold: 0, xp: 0 },
      { x: 1110 + dx, y: 1050 }));
  const pack = foes.slice(0, 6), pull = g.ordinaryKnockback;
  g.ordinaryKnockback = function (...args) {
    assert(pack.every(f => g.targetHp(f) < 100000));
    return pull.apply(this, args);
  };
  assert(g.cast(5, foes[0].id, false));
  near(foes[0].x, 1110);
  near(foes[1].x, 1110 + radius * 0.15);
  near(foes[5].x, 1134);
  assert(pack.every(f => g.concussionActive(f)));
  assert.equal(g.targetHp(foes[6]), 100000);
  assert(g.cast(4, foes[0].id, true));
  assert(pack.every(f => g.fractureState(f).fraction > 0));
}
{
  const { g, e } = arena();
  g.zone().enemies = [];
  assert(!g.cast(5, null, false));
  assert.equal(g.hero.cd[4], 0);
  g.zone().enemies = [e];
  g.skillBlocks = () => false;
  assert(g.cast(5, null, true));
  assert(e.x > 570 && g.concussionActive(e));
}
{
  const { g, e } = arena();
  const blocked = g.makeEnemy({ species: 'goblin', name: 'Block', level: 1, hp: 1000,
    damage: 1, gold: 0, xp: 0 }, { x: 620, y: 1200 });
  g.zone().enemies.push(blocked);
  g.skillBlocks = enemy => enemy === blocked;
  assert(g.cast(5, e.id, false));
  assert.equal(blocked.x, 620);
  assert(!g.concussionActive(blocked));
}
// The field shares one deadline across the party, even with a separate input clock.
for (const rank of [1, 8]) {
  const { g, e, u } = arena();
  let now = 20;
  g.setPartyChargeClock(() => now);
  g.hero.skills[2] = rank;
  g.engage(e);
  e.cd = 5; // Isolate Silence from incoming melee damage.
  assert(g.companionUseSecondSkill(u, e));
  now += 0.25;
  assert(g.cast(3, undefined, true));
  const field = g.hero.silenceField, pending = g.partyChargeState(u);
  const originalX = u.x;
  now += 0.4;
  g.s.time += 0.4;
  g.updateParty(0.01);
  g.resolveCompanionCharges();
  assert.equal(g.partyChargeState(u), pending);
  near(g.partyChargeProgress(u), 0.25 / 0.65);
  u.x = field.x + field.radius + 1;
  g.resolveCompanionCharges();
  assert(!g.mageSilenceActive(u));
  now += 0.1;
  g.s.time += 0.1;
  u.x = originalX;
  g.resolveCompanionCharges();
  near(g.partyChargeProgress(u), 0.35 / 0.65);
  assert(g.mageSilenceActive(u));
  now += 0.25;
  g.s.time = field.casterUntil;
  g.resolveCompanionCharges();
  assert(!g.mageSilenceActive(u) && g.mageSilenceActive(e));
  near(g.partyChargeProgress(u), 0.35 / 0.65);
  now += 0.299;
  g.resolveCompanionCharges();
  assert.equal(g.partyChargeState(u), pending);
  now += 0.001;
  g.resolveCompanionCharges();
  assert(!g.partyChargeState(u) && u.skill2Cd > 0);
  u.x = field.x + field.radius + 1;
  assert(!g.mageSilenceActive(u));
  u.x = originalX;
  assert(!g.mageSilenceActive(u), 'reentry cannot renew the friendly window');
}
{
  const { g, e, u } = arena();
  g.engage(e);
  e.cd = 5; // Isolate Silence from incoming melee damage.
  assert(g.companionUseSecondSkill(u, e));
  g.tick(0.1);
  assert(g.cast(3, undefined, true));
  for (let i = 0; i < 7; i++) g.tick(0.1);
  near(g.partyChargeProgress(u), 0.1 / 0.65);
  assert(g.recordPartyChargeDamage(u, u.maxHp * 0.2), 'damage can still interrupt a paused charge');
  g.resolveCompanionCharges();
  assert(!g.partyChargeState(u));
  assert.equal(u.skill2Cd, 0);
}
{
  const { g, e } = arena();
  const healer = g.unit('archer', 520, 1200);
  const pet = g.unit('pet', 530, 1200, 'thorn');
  g.s.party.push(healer, pet);
  assert(g.cast(3, undefined, true));
  const field = g.hero.silenceField;
  g.s.time = field.casterUntil - 0.001;
  assert(g.mageSilenceActive(pet));
  assert(!g.castCompanionHeal(healer, g.hero));
  g.s.time = field.casterUntil;
  assert(!g.mageSilenceActive(pet) && g.mageSilenceActive(e));
  assert(g.castCompanionHeal(healer, g.hero), 'healing resumes inside the active field');
}
// The domain API intentionally permits direct charged resolution: shell timing
// has its own keyboard/touch coverage. Here verify every resolver emits truthful
// presentation and retains the common cooldown/rank contract.
for (const skillRank of [1, 4, 8])
  for (const cls of ['paladin', 'mage', 'ranger']) {
    for (let slot = 1; slot <= 8; slot++) {
      for (const charged of [false, true]) {
        const { g, e } = arena(cls);
        if (cls === 'ranger') {
          const id = g.skillLesson(slot, charged);
          // Equipment passives and automatic Volley / Field Treatment use ranger-gear-draft instead.
          if (!id || id === 10 || id === 3) continue;
          g.hero.rangerLevels[id] = Math.min(skillRank, 6);
        } else g.hero.skills.fill(skillRank);
        if (cls === 'mage' && slot === 3 && !charged) {
          e.species = 'wraith';
          assert(g.startNightSkill(e, g.hero));
        }
        const rank = g.skillFormRank(slot, charged);
        assert(g.cast(slot, e.id, charged), `${cls} ${slot} ${charged} admission`);
        const event = g.effects.find((f) => f.type === 'heroSkillCast');
        assert(event && event.slot === slot && event.charged === charged);
        assert.equal(g.skillFormRank(slot, charged), rank);
        const thread = cls === 'ranger' && slot === 1 && !charged;
        const cooldown = thread ||
          (cls === 'paladin' && slot === 3 && !charged) || (charged && g.independentSkillForms(slot)) ? 0 : g.skillCooldown(slot, false);
        near(g.hero.cd[slot - 1], cooldown);
        near(g.hero.chargedCd[slot - 1], charged ? g.skillCooldown(slot, true) : 0);
        const fx = Visuals.queue(g.effects, g, []);
        assert(fx.some((f) => f.type === 'heroSkill' && f.slot === slot));
        assert(Art.profile(event), 'every form has its own material/motif mapping');
        const audio = new (require('../src/prototype/audio.js'))(),
          sounds = [];
        audio.ctx = { currentTime: 1, state: 'running' };
        audio.playSoundEvent = () => false;
        for (const method of [
          'tone',
          'sweep',
          'noiseBurst',
          'bowRelease',
          'rapidBow',
          'steelImpact',
        ])
          audio[method] = (...args) => sounds.push([method, ...args]);
        const observed = [...g.effects];
        for (let step = 0; step < 12; step++) {
          g.effects = [];
          g.updateProjectiles(0.05);
          observed.push(...g.effects);
        }
        if (thread) near(g.hero.cd[0], g.skillCooldown(1, false));
        for (const receipt of observed) {
          audio.ctx.currentTime += 0.1;
          audio.effect(receipt);
        }
        assert(
          sounds.length > 0,
          `${cls} ${slot} ${charged} rank ${skillRank} actual cast/flight/contact audio`,
        );
      }
    }
  }
{
  const { g, e } = arena('paladin'),
    h = g.hero;
  h.hp = h.maxHp = 100;
  h.shieldStance = 8;
  h.shieldRank = 8;
  g.applyWard(h, 'sanctuary', 0.3, g.s.time + 5);
  assert(g.beginPartyCharge(h, 4));
  g.hitParty(h, 20, 0, null, true);
  near(g.partyChargeState(h).lostHp, 3.43);
  assert(!g.partyChargeState(h).interrupted, 'sequential defenses precede charge accounting');
  g.hitParty(h, 22, 0, null, true);
  assert(g.partyChargeState(h).interrupted);
  assert(!g.cast(4, e.id, true), 'domain release cannot bypass charged recovery');
  near(h.cd[3], 0);
}
{
  const { g } = arena('paladin');
  assert(g.cast(3));
  g.hero.dizzy = 1;
  assert(g.cast(3), 'lowering the shield starts its independent cooldown');
  near(g.skillCooldown(3), 6 * (1 - g.heroCooldownReduction()));
  const start = g.hero.cd[2];
  g.zone().enemies = [];
  g.s.party = [];
  g.tick(0.1);
  near(g.hero.cd[2], start - 0.065);
  assert.equal(g.hero.shieldStance, 0);
}
// Ordinary displacement must not silently stop at the old 42/90-unit caps.
{
  const { g } = arena('paladin');
  const h = g.hero, source = { x: 0, y: 0, hp: 100 },
    victim = { x: 100, y: 0, hp: 100 };
  // Isolate the native movement resolver from the random arena terrain.
  g.clearSegment = () => true;
  g.attackResetProtected = () => false;
  g.tacticalRogueLeashAllows = () => true;
  for (const distance of [80, 100, 130, 190, 240]) {
    victim.x = 100;
    assert(g.ordinaryKnockback(source, victim, distance, true));
    near(victim.x, 100 + distance);
  }
  h.x = 100; h.y = 0; h.shieldStance = 8; h.shieldRank = 8;
  assert(g.ordinaryKnockback(source, h, 200));
  near(h.x, 160);
  g.clearSegment = () => false;
  assert(!g.ordinaryKnockback(source, victim, 240, true));
}
// Collision impact uses the blocked distance; Concussion has a nonrefreshing grace.
{
  const { g } = arena('paladin');
  const source = Object.assign(g.hero, { x: 0, y: 0 }),
    target = { x: 100, y: 0, id: 'victim', hp: 100 };
  g.clearSegment = (_, point) => point.x <= 150;
  g.tacticalRogueLeashAllows = () => true;
  g.attackResetProtected = () => false;
  g.power = () => 8;
  let impact = 0;
  g.commitEnemyHpDamage = (unit, amount) => { impact += amount; unit.hp -= amount; return true; };
  assert(g.ordinaryKnockback(source, target, 200, true, { terrainImpact: true, seconds: 1.5 }));
  assert(Math.abs(target.x - 150) < 0.5);
  assert(Math.abs(impact - 60) < 0.1);
  assert(g.concussionActive(target));
  assert(!g.applyConcussion(target, 2.9, true));
  g.s.time += 1.5;
  assert(!g.concussionActive(target));
  assert(!g.applyConcussion(target, 2.9, true));
  g.s.time += 1.5;
  assert(g.applyConcussion(target, 2.9, true));
  target.x = 100; impact = 0;
  g.tacticalRogueLeashAllows = () => false;
  assert(!g.ordinaryKnockback(source, target, 200, true, { terrainImpact: true, seconds: 1.5 }));
  near(impact, 0);
}
// Only the resisted 60 units of travel can contribute to impact.
{
  const { g, e } = arena('paladin'), h = g.hero;
  h.shieldStance = 8; h.shieldRank = 8;
  g.clearSegment = () => false;
  const before = h.hp;
  assert(g.ordinaryKnockback(e, h, 200, false, { terrainImpact: true, seconds: 3 }));
  near(before - g.targetHp(h), g.terrainAttackPower(e, false) * 1.2);
  assert(g.concussionActive(h));
  assert(!g.skillReady(3));
  const until = g._concussions.get(h).until;
  h.shieldStance = 0;
  near(g._concussions.get(h).until, until);
  assert(!Object.prototype.hasOwnProperty.call(h, 'concussionUntil'));
}
// Shield resistance is sampled only at incoming Slow contact.
for (const rank of [1, 2, 3, 4, 5, 6, 7, 8]) {
  for (const rogue of [false, true]) {
    const { g, u } = arena('paladin'), h = g.hero;
    h.skills[2] = rank;
    const apply = (actor, seconds) => rogue
      ? g.applyRogueSlow(actor, seconds)
      : g.applySlow(actor, seconds);
    const duration = 2 * (1 - (0.35 + (rank - 1) * 0.05));
    h.cd[1] = 6;
    assert(apply(h, 2));
    const before = [h.slow, h.slowStacks, h.rogueSlow, h.cd[1],
      g.slowMovementFactor(h), g.cooldownRecoveryElapsed(h, 1)];
    assert(g.cast(3));
    assert.deepEqual([h.slow, h.slowStacks, h.rogueSlow, h.cd[1],
      g.slowMovementFactor(h), g.cooldownRecoveryElapsed(h, 1)], before);
    assert(apply(h, 2));
    near(h.slow, 2);
    assert.equal(h.slowStacks, 2);
    near(h.cd[1], before[3]);
    h.slow = 0;
    delete h.slowStacks;
    delete h.rogueSlow;
    h.cd[1] = 6;
    assert(apply(h, 2));
    near(h.slow, duration);
    if (rogue) near(h.rogueSlow, duration);
    near(h.cd[1], 6);
    const protectedDebt = h.cd[1];
    assert(g.cast(3));
    near(h.slow, duration);
    near(h.cd[1], protectedDebt);
    assert(apply(u, 2));
    near(u.slow, 2);
    assert(apply(h, 2));
    near(h.slow, 2);
  }
}
{
  const { g, e, u } = arena();
  assert(g.companionUseSecondSkill(u, e));
  assert(g.cast(3, undefined, true), 'silence initially affects the caster and other nearby actors');
  const before = g.targetHp(e);
  g.advancePartyChargeClock(0.65);
  g.resolveCompanionCharges();
  assert.equal(g.targetHp(e), before);
  assert.equal(u.skill2Cd, 0, 'silenced preparation does not spend the full cooldown');
  assert(g.partyChargeState(u), 'Silence preserves the allied preparation');
  near(g.partyChargeProgress(u), 0);
  assert(g.castMovementBasic(), 'automatic basics remain possible during Silence');
  assert(!g.cast(1, e.id), 'promoted activated Tap obeys initial caster Silence');
  const field = g.hero.silenceField;
  assert(g.mageSilenceActive(g.hero) && g.mageSilenceActive(e) && g.mageSilenceActive(u));
  g.s.time = field.casterUntil - 0.001;
  assert(g.mageSilenceActive(g.hero), 'caster remains silenced just before recovery');
  g.s.time = field.casterUntil;
  assert(!g.mageSilenceActive(g.hero), 'caster recovers at 0.75 seconds');
  assert(g.mageSilenceActive(e) && !g.mageSilenceActive(u), 'only the enemy remains silenced');
  g.resolveCompanionCharges();
  near(g.partyChargeProgress(u), 0);
  g.advancePartyChargeClock(0.649);
  g.resolveCompanionCharges();
  assert(g.partyChargeState(u));
  g.advancePartyChargeClock(0.001);
  g.resolveCompanionCharges();
  assert(!g.partyChargeState(u) && u.skill2Cd > 0, 'resumed charge spends its cooldown once');
  assert(g.targetHp(e) < before);
  assert(g.cast(1, e.id), 'caster can use a manual skill while still inside the field');
  const x = g.hero.x;
  g.hero.x = field.x + field.radius + 1;
  assert(!g.mageSilenceActive(g.hero));
  g.hero.x = x;
  assert(!g.mageSilenceActive(g.hero), 'reentry never reapplies expired caster silence');
  assert(!g.snapshot().hero.silenceField, 'temporary field does not enter saves');
  e.ranged = true;
  e.aggro = true;
  e.pack = 'healing';
  const ally = g.makeEnemy(
    { species: 'goblin', name: 'Wounded ally', level: 1, hp: 1000, damage: 10, xp: 0, gold: 0 },
    { x: 590, y: 1200 },
  );
  Object.assign(ally, { hp: 100, aggro: true, pack: 'healing' });
  g.zone().enemies.push(ally);
  assert(g.enemyHealProfile(e));
  assert(!g.enemySupportHeal(e), 'new enemy support specials honor Silence');
  g.hero.silenceField.until = g.s.time;
  assert(g.enemySupportHeal(e), 'healing can start after Silence expires');
}
{
  const { g, e, u } = arena('ranger');
  g.hero.rangerLevels[4] = 1;
  u.dizzy = 1;
  assert(g.cast(4, undefined, true));
  assert(g.companionRallyMoveSpeed(u, 250) > g.companionMoveSpeed(250));
  near(g.cooldownRecoveryElapsed(u, 0.1), 0.065);
  near(g.cooldownRecoveryElapsed(e, 0.1, true), 0.1);
  assert.equal(g.s.projectiles.length, 0, 'Rally creates no dash or invented attack');
  assert.equal(u.skill2Cd, 0, 'Rally never changes special cooldowns');
  const saved = g.snapshot();
  assert(!('rangerRallyUntil' in saved.party[0]));
  assert(g.rangerRallyActive(u), 'snapshot sanitizes its copy rather than live buff');
  const restored = Campaign.restore(saved);
  assert(!restored.rangerRallyActive(restored.s.party[0]));
}
{
  const { g, e } = arena('ranger');
  g.hero.rangerLevels[16] = 1;
  assert(g.cast(8, e.id, true));
  assert.equal(g.s.projectiles.length, 0, 'Countermand sends the hawk alone');
  assert.equal(g.effects.filter(f => f.type === 'heroHawk' && f.phase === 'launch').length, 1);
  assert(!g._countermand);
  g.advanceHeroSkillEffects(.5);
  assert.equal(g._countermand.anchor, e);
}
assert.equal(R.chargedSkills.holdSeconds, 0.65);
assert.equal(R.cooldownBalance.slowRecoveryMultiplier, 0.65);
assert.equal(R.cooldownBalance.enemySlowRecoveryMultiplier, 0.85);
console.log(
  'PASS combined hero skill forms, mitigation/interruption, Slow/Rally, Silence/healing and real flight',
);

// Exercise the new facade dispatcher rather than certifying it using preserved
// legacy recipe hashes. These cases are source additions, not executed evidence.
const Audio = require('../src/prototype/audio.js');
for (const cls of ['paladin', 'mage', 'ranger']) {
  const audio = new Audio(),
    calls = [];
  audio.ctx = { currentTime: 1, state: 'running' };
  audio.playSoundEvent = () => false;
  for (const method of ['tone', 'sweep', 'noiseBurst'])
    audio[method] = (...args) => calls.push([method, ...args]);
  audio.effect({
    type: 'heroCharge',
    actor: 'hero',
    class: cls,
    slot: 8,
    charged: true,
    stage: 'ready',
    x: 500,
    y: 1200,
  });
  assert(calls.length > 0, cls + ' ready feedback reaches the installed hero audio owner');
  calls.length = 0;
  audio.settings.muted = true;
  audio.ctx.currentTime += 1;
  audio.effect({
    type: 'heroCharge',
    actor: 'hero',
    class: cls,
    slot: 8,
    charged: true,
    stage: 'cancel',
    x: 500,
    y: 1200,
  });
  assert.equal(calls.length, 0, 'mute applies to new charge feedback');
  assert.equal(
    audio.heroSkillEffect({
      type: 'melee',
      actor: 'companion',
      role: 'soldier',
      source: 'ally',
      x: 500,
      y: 1200,
    }),
    false,
    'hero owner leaves companion events on their existing route',
  );
}

// Mobile music follows live owner geometry; render projection cannot extend lifetime.
{
  Campaign.enableRoguePlaytest();
  const { g, e, u } = arena('rogue');
  g.hero.skills[4] = 8;
  g.line = () => true;
  assert(g.cast(5, e.id, true));
  const initial = g.rogueMusicFields();
  assert.equal(initial.length, 1);
  assert.equal(initial[0].radius, 275);
  near(initial[0].x, g.hero.x);
  near(g.rogueStationProtection(u).resistance, 0.70);
  g.hero.x += 500;
  assert.equal(g.rogueStationProtection(u), null);
  near(g.rogueMusicFields()[0].x, g.hero.x);
  u.x = g.hero.x + 10; u.y = g.hero.y;
  near(g.rogueStationProtection(u).resistance, 0.70);
  g.s.time = initial[0].until;
  assert.equal(g.rogueMusicFields().length, 0);
  assert.equal(g.rogueStationProtection(u), null);
}

// Paladin combat feedback must follow individual outcomes, even when the
// primary target blocks and a second foe inside the same area takes damage.
for (const slot of [2, 4, 5, 7]) {
  const { g, e } = arena('paladin');
  const other = g.makeEnemy(
    { species: 'goblin', name: 'Second target', level: 1, hp: 100000, damage: 1, gold: 0, xp: 0 },
    { x: 595, y: 1220 },
  );
  g.zone().enemies.push(other);
  const initial = other.hp, primaryHp = e.hp;
  const origin = { x: other.x, y: other.y };
  g.s.skillBlockRngState = 51; // First area roll 0.003, second 0.803.
  g.effects = [];
  assert(g.cast(slot, e.id, true));
  const area = g.effects.find(f => f.type === 'chargedArea' && f.slot === slot);
  assert(area && area.hits === 1);
  assert(g.effects.some(f => f.type === 'skillBlocked' && f.target === e.id));
  assert(g.targetHp(e) < primaryHp, "blocked primary still takes partial damage");
  assert(g.targetHp(other) < initial);
  if (slot === 2) {
    assert(!g.effects.some(f => f.type === 'melee' && f.target === e.id));
    const cues = Visuals.queue(g.effects, g, []);
    assert(cues.some(f => f.stage === 'area' && f.shape === 'cone'));
    assert(!cues.some(f => f.stage === 'impact' && f.target === e.id));
  } else if (slot === 4) {
    assert.equal(area.primaryLanded, false);
    assert(other.tauntUntil > g.s.time);
  } else {
    assert.deepEqual(area.contacts, [{ ...origin, target: other.id }]);
    if (slot === 7) assert.notEqual(other.x, origin.x);
  }
}
for (const charged of [false, true]) {
  for (const full of [true, false]) {
    const { g, e, u } = arena('paladin');
    if (full) g.hero.hp = g.hero.maxHp;
    u.hp = u.maxHp / 2;
    const before = g.hero.hp;
    g.effects = [];
    assert(g.cast(8, e.id, charged));
    const healed = g.effects.filter(f => f.type === 'heal');
    assert.equal(g.hero.hp, before, 'casting does not deliver the entire recovery');
    g.advanceOathHeals(g.hero, 0.1);
    assert.equal(g.hero.hp > before, !full);
    assert(healed.some(f => f.target === u.id), 'injured ally keeps its own cue');
    for (const actor of [g.hero, u]) assert(g.activeWard(actor, charged ? 'lastBastion' : 'sanctuary'));
  }
}
console.log('PASS Paladin partial blocks, pre-push contacts and independent healing/ward feedback');
