'use strict';
// #895: Real native hostile melee release/cooldown, isolated from unrelated
// specials, plus an unforced boss/captain action-priority observation.
// This is not an owner-device balance or full-campaign acceptance test.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const R = Campaign.rules;
const close = (actual, expected, note) =>
  assert(Math.abs(actual - expected) < 1e-8, note + ': ' + actual + ' vs ' + expected);

assert.equal(R.balance.enemyMeleeBasicInterval, 0.75);
assert.equal(R.bossCadence.basicCooldown, 0.75, 'boss shares non-hero melee base recovery');
assert.equal(R.balance.companions.petRangedBasicInterval, 0.85, 'ranged pet cadence unchanged');

function scene(attrs = {}, clock = 100, gap = 50) {
  const g = new Campaign('normal', 'paladin', () => 0.9);
  const z = g.zone();
  z.props = [];
  z.enemies = [];
  g.s.party = [];
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  g.s.thornHeroInitiated = true;
  g.s.clock = clock;
  g.s.time = 30;
  // Reuse a tested real same-bank corridor; never disable native collision.
  const p = { x: R.barriers[0].bounds[1] + 400, y: 1700 };
  assert(!g.blocked(p.x, p.y), 'native enemy start is walkable');
  assert(!g.blocked(p.x + gap, p.y), 'native hero start is walkable');
  assert(g.clearSegment(p, { x: p.x + gap, y: p.y }), 'real clear lane');
  const e = g.makeEnemy({
    species: 'goblin', family: attrs.type === 'boss' ? 'crypt' : null,
    name: 'Melee cadence fixture', type: attrs.type || 'mob',
    level: 5, hp: 20000, damage: 5, gold: 0, xp: 0,
  }, p);
  Object.assign(e, attrs);
  z.enemies = [e];
  Object.assign(g.hero, {
    x: p.x + gap, y: p.y, hp: 10000000, maxHp: 10000000, immune: 0,
  });
  // Lifebuilder's wagon crew intentionally stays neutral at level 1.
  if (e.captainProfile === 'vale-mason') g.hero.level = 2;
  g.engage(e);
  assert(e.aggro && g.line(e, g.hero), 'native enemy actually engaged');
  return { g, e };
}

function observe(attrs, options = {}) {
  const dt = options.dt || 0.05, duration = options.duration || 4.2;
  const { g, e } = scene(attrs, options.clock ?? 100, options.gap ?? 50);
  if (options.specialsDisabled) e[g.enemyBasicClock(e) === 'basicCd' ? 'cd' : 'specialCd'] = 999;
  if (options.slow) assert(g.applySlow(e, options.slow));
  if (options.dizzy) assert(g.applyDizzy(e, options.dizzy));
  const starts = [], warnings = [], oldBasic = g.enemyStartBasic,
    oldSpecial = g.startAttack, oldCaptain = g.startCaptainAttack;
  g.enemyStartBasic = function (actor, target, ranged) {
    const before = g.targetHp(g.hero);
    const result = oldBasic.call(this, actor, target, ranged);
    if (actor === e) starts.push({
      time: g.s.time, ranged: !!ranged, hit: g.targetHp(g.hero) < before,
      cooldown: actor[g.enemyBasicClock(actor)], damage: before - g.targetHp(g.hero),
    });
    return result;
  };
  g.startAttack = function (actor, ...args) {
    const success = oldSpecial.call(this, actor, ...args);
    if (actor === e && success) warnings.push({ time: g.s.time, type: 'boss' });
    return success;
  };
  g.startCaptainAttack = function (actor, ...args) {
    const success = oldCaptain.call(this, actor, ...args);
    if (actor === e && success) warnings.push({ time: g.s.time, type: 'captain' });
    return success;
  };
  for (let i = 0; i < Math.round(duration / dt); i++) {
    g.s.time += dt;
    g.updateEnemies(dt);
    assert(e.hp > 0 && g.hero.hp > 0, 'fixture actors stay alive for the full cadence');
  }
  return { g, e, starts, warnings };
}

for (const [name, attrs, base] of [
  ['ordinary', {}, 0.75],
  ['guardian', { guard: true }, 0.75],
  ['ringleader', { form: 'ringleader' }, 0.75],
  ['captain', { captain: true, captainProfile: 'frontier-overseer' }, 0.75],
  ['room captain', { roomCaptain: true, captainProfile: 'supply-vale' }, 0.75],
  ['field captain', { fieldCaptain: true, captainProfile: 'frontier-overseer' }, 0.75],
]) {
  for (const dt of [0.05, 0.1, 0.2]) {
    const { g, starts, warnings } = observe(attrs, { dt, specialsDisabled: true });
    close(g.nightTempo(), 1, name + ' daylight tempo');
    assert.equal(warnings.length, 0, name + ' skill isolate leaves native basics');
    assert(starts.length >= 4, name + ' launches repeated native basics at dt ' + dt);
    assert(starts.every((hit) => !hit.ranged && hit.hit),
      name + ' deals actual melee contact damage without skipped hits');
    for (const hit of starts) close(hit.cooldown, base, name + ' native cooldown');
    for (let i = 1; i < starts.length; i++) {
      const gap = starts[i].time - starts[i - 1].time;
      assert(gap + 1e-7 >= base && gap <= base + dt + 1e-7,
        name + ' actual hit gap ' + gap + ' within one simulation step of ' + base);
    }
  }
}

for (const [attrs, base] of [
  [{}, R.balance.enemyMeleeBasicInterval],
  [{ captain: true, captainProfile: 'frontier-overseer' },
    R.balance.enemyMeleeBasicInterval],
]) {
  const normal = observe(attrs, { specialsDisabled: true });
  const night = observe(attrs, { specialsDisabled: true, clock: 500 });
  close(night.g.nightTempo(), 1.1, 'night native monster bonus');
  close(night.starts[0].cooldown, base / 1.1,
    'night cooldown applies after shared melee base');
  assert(night.starts.length >= normal.starts.length,
    'night cannot reduce ordinary melee attack frequency');
  const slowed = observe(attrs, { specialsDisabled: true, slow: 0.7 });
  close(slowed.starts[1].time, normal.starts[1].time, 'Slow preserves melee recovery');
  assert(slowed.starts[0].damage < normal.starts[0].damage, 'Slow reduces melee damage');
  const dizzy = observe(attrs, { specialsDisabled: true, dizzy: 0.7 });
  assert(dizzy.starts[1].time > normal.starts[1].time,
    'Dizzy delays a noncritical second basic contact');
  assert(slowed.e.slow === 0, 'Slow expiry is not permanent');
}

{
  const { g, e } = scene({ ranged: true, shotRange: 280 });
  g.enemyStartBasic(e, g.hero, true);
  assert(!e.rangedAim && g.s.projectiles.some(p => p.sourceId === e.id));
  close(e.cd, 1.15, 'only the base cooldown follows immediate fire');
}
{
  const { g, e } = scene({ type: 'boss', family: 'crypt' });
  g.enemyStartBasic(e, g.hero, false);
  close(e.basicCd, 0.75, 'boss uses shared melee timing');
}
{
  const { g } = scene();
  const soldier = g.unit('soldier', g.hero.x + 15, g.hero.y);
  close(g.companionBasicInterval(soldier), 0.75, 'hired Soldier shares melee baseline');
  close(g.basicSkillCooldown(), 0.85, 'Paladin basic remains unmodified');
  g.hero.talents[1] = 5;
  close(g.basicSkillCooldown(), 0.68, 'hero earned CDR remains a separate path');
}

// Unforced observations with the full special rotation available.
for (const [name, attrs] of [
  ['captain', { captain: true, captainProfile: 'frontier-overseer' }],
  ['Crypt boss', { type: 'boss', family: 'crypt' }],
]) {
  const { starts, warnings, e } = observe(attrs, { duration: 24 });
  assert(warnings.length > 0, name + ' starts real specials naturally');
  assert(starts.length > 0, name + ' can also reach a real unscripted basic');
  assert(starts.some((hit) => hit.hit && !hit.ranged),
    name + ' damaging melee basic is distinct from authored skill');
  console.log('MELEE_895_UNFORCED ' + JSON.stringify({
    actor: name, specialStarts: warnings.length,
    basicStarts: starts.length, firstBasicAt: starts[0].time,
  }));
}
// Full authored boss-roster basic contact census. This verifies actual boss
// construction and basic release for both forms, not spontaneous action
// priority, earned progression or a boss-fight win. The Crypt unforced case
// above separately measures the live special-vs-basic dispatcher.
{
  const definitions = Campaign.data.bosses;
  assert.equal(definitions.length, 11, 'original authored boss roster retained');
  let contactCases = 0;
  for (const def of definitions)
    for (const form of ['normal', 'true']) {
      const { g, e: original } = scene({}, 100);
      const boss = g.bossEnemy(def, form, { x: original.x, y: original.y });
      g.zone().enemies = [boss];
      g.engage(boss);
      assert(boss.aggro && boss.type === 'boss' && boss.family === def.id,
        def.id + '/' + form + ': authentic boss can engage');
      const before = g.targetHp(g.hero);
      g.enemyStartBasic(boss, g.hero, false);
      assert(g.targetHp(g.hero) < before,
        def.id + '/' + form + ': actual boss basic causes melee HP loss');
      close(boss.basicCd, R.bossCadence.basicCooldown,
        def.id + '/' + form + ': boss basic clock');
      contactCases++;
    }
  assert.equal(contactCases, 22, 'all eleven boss identities and both forms checked');
  console.log('MELEE_895_BOSS_BASIC_CENSUS ' + contactCases + ' authentic direct contact cases');
}

console.log('PASS #895 native ordinary/elite/captain melee timing, night/Slow/Dizzy, Charmed isolation, hero independence and unforced basic fallback');

// Start a real warning, then change the hero's position. Basics use present
// reach while the original geometry, timing and special recovery stay intact.
for (const [kind, attrs] of [
  ['boss',{type:'boss',family:'crypt'}],
  ['field captain',{captain:true,fieldCaptain:true,captainProfile:'vale-mason'}],
  ['room captain',{roomCaptain:true,captainProfile:'supply-vale',ranged:true}],
]) {
  const {g,e} = scene(attrs);
  const tick = () => { g.s.time+=.05; g.updateEnemies(.05); };
  e.basicCd = .09;
  e.cd = .6;
  e.specialCd = 0;
  if (kind==='boss') {
    e.attackIndex = 3;
    assert(g.startAttack(e,g.hero,0));
  } else assert(g.startCaptainAttack(e,g.hero));
  const warning=e.telegraph, home=[e.x,e.y], queue=e.sequence;
  const marks=JSON.stringify([warning.x,warning.y,warning.angle,warning.arenaLines,warning.targetId]);
  const hp=g.targetHp(g.hero), oldSpecial=e.specialCd;
  const shots=()=>g.s.projectiles.filter(p=>p.basicAttack && p.sourceId===e.id).length;
  tick();
  assert.equal(g.targetHp(g.hero),hp);
  assert.equal(shots(),0);
  g.hero.y+=12;
  tick();
  if (attrs.ranged) assert.equal(shots(),1);
  else assert(g.targetHp(g.hero)<hp,kind+' hits during preparation');
  assert.equal(e.telegraph,warning);
  assert.equal(e.sequence,queue);
  assert.deepEqual([e.x,e.y],home);
  assert.equal(JSON.stringify([warning.x,warning.y,warning.angle,warning.arenaLines,warning.targetId]),marks);
  close(warning.timer,warning.total-.1,kind+' warning advances');
  close(e.cd,.5,'basic does not own the action clock during a warning');
  if (kind!=='boss') close(e.specialCd,oldSpecial,'captain interval stays retired');
  const after=g.targetHp(g.hero);
  tick();
  assert.equal(g.targetHp(g.hero),after);
  assert.equal(shots(),attrs.ranged ? 1 : 0);
  if (kind==='boss') {
    while(e.telegraph===warning && g.s.time<32) tick();
    assert.notEqual(e.telegraph,warning);
    assert(e.basicCd > 0,'special release preserves unfinished basic recovery');
    close(e.cd,warning.recovery*R.bossCadence.specialRecoveryMultiplier,'special recovery');
  } else {
    assert(g.interruptEnemyAction(e,warning));
    assert(e.basicCd > 0,'interruption cannot give a free second basic');
  }
  console.log('PASS concurrent basic and locked warning',kind);
}
{
  const {g,e} = scene({captain:true,captainProfile:'vale-mason'},100,200);
  e.cd=0;
  assert(g.startCaptainAttack(e,g.hero));
  const hp=g.targetHp(g.hero);
  g.updateEnemies(.05);
  assert.equal(g.targetHp(g.hero),hp,'out of reach');
  g.hero.x=e.x+40;
  g.line=()=>false;
  g.updateEnemies(.05);
  assert.equal(g.targetHp(g.hero),hp,'no melee through cover');
  g.line=()=>true;
  g.updateEnemies(.05);
  assert(g.targetHp(g.hero)<hp,'can punish closing during the same preparation');
}
{
  const {g,e} = scene({form:'ringleader'});
  e.cd=0;
  e.telegraph={kind:'circle',total:1,timer:1,x:e.x,y:e.y,radius:50};
  const hp=g.targetHp(g.hero);
  g.updateEnemies(.05);
  assert(g.targetHp(g.hero)<hp,'Ringleader attacks during preparation');
  close(e.telegraph.timer,.95,'basic preserves preparation');
}

// Both clocks may mature on the same tick, including the fourth special.
{
  const {g,e} = scene({type:'boss',family:'crypt'});
  e.attackIndex=3;
  assert(g.startAttack(e,g.hero,0));
  e.telegraph.timer=.04;
  e.basicCd=.04;
  const events=[];
  for (const method of ['enemyStartBasic','resolveAttack']) {
    const original=g[method];
    g[method]=function(actor,...args) {
      if (actor===e) events.push(method);
      return original.call(this,actor,...args);
    };
  }
  g.updateEnemies(.05);
  assert.deepEqual(events,['enemyStartBasic','resolveAttack']);
  close(e.basicCd,.75,'normal basic interval');
  assert(e.cd>0 && e.cd<e.basicCd);
  e.basicCd=.04;
  e.cd=.5;
  g.hero.x=e.x+50; g.hero.y=e.y; // Restore melee reach after the special displaces its victim.
  g.updateEnemies(.05);
  assert.equal(events.filter(x=>x==='enemyStartBasic').length,2);
  close(e.cd,.45,'basic leaves special recovery intact');
  e.cd=0;
  g.updateEnemies(.05);
  assert(e.telegraph && e.basicCd>0,'next special can start during basic recovery');
}
// #1085 + #1082: the same update may release two basics, but only
// the captain owns a separate post-special recovery clock.
for (const mode of ['release', 'charge', 'interrupt']) {
  const { g, e } = scene({ captain: true, roomCaptain: true, captainProfile: 'supply-vale' });
  const guard = g.makeEnemy({
    species: 'goblin', name: 'Guard', level: 5, hp: 20000, damage: 5, gold: 0, xp: 0,
  }, { x: e.x, y: e.y + 30 });
  Object.assign(guard, { guard: true, aggro: true, cd: 0 });
  g.zone().enemies.push(guard);
  Object.assign(e, { cd: 0, basicCd: 0, specialCd: 0 });
  g.random = () => mode === 'charge' ? 0 : 0.3;
  assert(g.startCaptainAttack(e, g.hero));
  assert(g.tacticalRogueMove(guard, g.hero, true));
  const cast = e.telegraph;
  assert.equal(!!cast.charge, mode === 'charge');
  const tick = () => { g.s.time += .05; g.updateEnemies(.05); };
  tick();
  assert(e.basicCd > 0 && guard.cd > 0);
  const first = [e.basicCd, guard.cd];
  if (mode === 'interrupt') {
    assert(g.interruptEnemyAction(e, cast, null, .5));
    assert(g.interruptEnemyAction(guard, guard.telegraph, null, 1.1));
    close(e.cd, .5, 'captain special retry');
    close(e.basicCd, first[0], 'captain basic preserved');
    close(guard.cd, first[1], 'guardian basic preserved');
  } else {
    let motion = false;
    while ((e.telegraph || e.motion) && g.s.time < 35) {
      const before = guard.cd;
      const preparing = !!guard.telegraph;
      tick();
      motion ||= !!e.motion;
      if (preparing && !guard.telegraph)
        close(guard.cd, before <= .05 ? first[1] : before - .05, 'no post-warning basic reset');
      if (e.motion) close(e.cd, 0, 'no premature recovery during a charge');
    }
    assert.equal(motion, mode === 'charge');
    close(e.cd, cast.recovery, 'only the completed move sets recovery');
  }
  assert(!e.specialCd, 'no retired captain timer');
}
// A tactical cast must not delay an independently ready night skill.
for (const attrs of [{}, { guard: true }, { form: 'ringleader' }]) {
  const { g, e } = scene({ ...attrs, species: 'wraith', nightOnly: true }, 100);
  e.cd = 0;
  e.specialCd = .1;
  assert(g.tacticalRogueMove(e, g.hero, true));
  const started = g.s.time;
  const tick = () => { g.s.time += .05; g.updateEnemies(.05); };
  while (e.telegraph && g.s.time < started + 2) tick();
  assert(!e.telegraph && e.specialCd === 0);
  assert(g.s.time < started + 2);
  assert(!g.tacticalRogueMove(e, g.hero, true), 'tactical reuse remains gated');
  tick();
  assert.equal(e.telegraph?.nightSkill, 'drain', 'Soul Drain can start on the next decision');
  close(e.specialCd, R.nightEnemyCombat.wraith.skillCooldown, 'own cooldown starts');
}
