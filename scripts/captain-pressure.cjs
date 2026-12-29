'use strict';
// Run this same script against either checkout, e.g. node scripts/captain-pressure.cjs ../baseline
// Pair JSON lines by ID, mode, class, scenario and seed. These are scripted comparisons.
const root = require('node:path').resolve(process.argv[2] || '.');
const C = require(root + '/src/prototype/engine.js');
const { completeFieldOpening } = require(root + '/tests/helpers/field-opening.cjs');
C.enableRoguePlaytest();
function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const dt = 0.05;
function fight(id, mode, cls, seed, scenario) {
  const g = new C(mode, cls, scenario === 'opening' ? () => 0.73 : rng(seed));
  completeFieldOpening(g);
  g.skipTutorial();
  const zone = id === 'vale-mason' ? 'vale' : id === 'frontier-overseer' ? 'frontier' : id;
  if (zone !== 'vale') g.enter(zone);
  const z = g.zone(),
    e = z.enemies.find((u) => u.captainProfile === id && u.captain);
  const h = g.hero,
    duel = ['duel', 'party', 'trained'].includes(scenario);
  g.s.mercyTime = 0;
  g.s.time = 30;
  g.s.party = [];
  z.enemies = [e];
  // Freeze population repair only. Prevent the game from rebuilding guards in the isolated room.
  g.zone = () => z;
  g.syncTreasuryRecovery = () => {};
  // Immediate contact probe: no idle ticks, XP, gear or companions.
  if (scenario === 'opening') {
    Object.assign(h, { x: e.x - 55, y: e.y, immune: 0, order: null });
    g.lockTappedEnemy(e);
    const row = { id },
      start = g.startCaptainAttack;
    g.startCaptainAttack = function (u, ...args) {
      const ok = start.call(this, u, ...args);
      if (ok && u === e && row.warning == null) {
        row.warning = this.s.time - 30;
        row.lossBeforeWarning = u.maxHp - this.targetHp(u);
      }
      return ok;
    };
    g.cast(1, e.id);
    for (let n = 0; n < 30; n++) {
      g.tick(dt);
      if (g.targetHp(e) < e.maxHp) row.captainHit ??= g.s.time - 30;
      if (g.targetHp(h) < h.maxHp) row.heroHit ??= g.s.time - 30;
    }
    console.log(JSON.stringify(row));
    return;
  }
  // Allow two seconds for the existing idle clocks before approaching.
  for (let n = 0; n < 40; n++) {
    g.s.time += dt;
    g.updateEnemies(dt);
  }
  while (h.level < Math.max(3, e.level) && h.level < 18) g.xp(g.xpRequired());
  Object.assign(h, { x: e.x - 55, y: e.y, immune: 0, order: null });
  // Progression sensitivity: staged gear, first skill and group size. No invulnerability.
  if (scenario === 'trained') {
    const tier = {
      'vale-mason': 0,
      'supply-vale': 0,
      'supply-march': 1,
      'supply-highlands': 2,
      'frontier-overseer': 3,
      'supply-crown': 4,
    }[id];
    h.weapon = h.armorTier = tier;
    h.skills[0] = tier + 1;
    g.s.expeditionRank = tier + 1;
  }
  if (scenario === 'party' || scenario === 'trained') {
    for (const type of [
      'archer',
      'soldier',
      'archer',
      'soldier',
      'archer',
      'soldier',
      'archer',
      'soldier',
    ].slice(0, g.expeditionPartyCap())) {
      const ally = g.unit(type, h.x - 20, h.y + g.s.party.length * 15);
      ally.active = true;
      g.s.party.push(ally);
    }
  }
  if (!duel) {
    h.hp = h.maxHp = 100000;
    // Isolate sustained pressure against a durable, unarmed target.
    if (scenario === 'phase') e.hp = Math.floor(e.maxHp * 0.35);
  }
  // Optional sensitivity check only. Never patch production or combine phase factors.
  if (process.argv[5]?.includes('contrast')) {
    const finish = g.finishCaptainSpecial;
    g.finishCaptainSpecial = function (u, attack) {
      finish.call(this, u, attack);
      if (u !== e || !u.captainPhase) return;
      const alternative = id === 'vale-mason' ? 0.75 : id === 'supply-march' ? 0.82 : 1;
      u.cd *= alternative / (u.captainAttackRate || 1);
    };
  }
  const out = {
    id,
    mode,
    cls,
    seed,
    scenario,
    party: g.activeParty().length,
    level: h.level,
    hp: h.hp,
    starts: 0,
    releases: 0,
    basics: 0,
    hits: 0,
    loss: 0,
    phaseAt: null,
    phaseStarts: 0,
    phaseReleases: 0,
    first: null,
    eligible: 0,
    moves: [],
    gap: [],
    end: 'time',
  };
  const start = g.startCaptainAttack,
    basic = g.enemyStartBasic,
    resolve = g.resolveAttack,
    hit = g.hitParty,
    phase = g.triggerCaptainPhase,
    deaths = g.s.statistics.deaths;
  let t, last;
  g.triggerCaptainPhase = function (u) {
    const active = !!(u.motion || u.telegraph),
      recovering = u.cd > 0;
    const changed = phase.call(this, u);
    if (changed && u === e) Object.assign(out, { active, recovering });
    if (changed && u === e) out.phaseAt = t;
    return changed;
  };
  g.startCaptainAttack = function (u, ...args) {
    const ok = start.call(this, u, ...args);
    if (ok && u === e) {
      out.first ??= t;
      out.starts++;
      if (u.captainPhase && u.hpTarget !== 0 && h.hpTarget !== 0) out.phaseStarts++;
      out.moves.push(u.lastCaptainAttack);
      if (last != null) out.gap.push(+(t - last).toFixed(2));
      last = t;
    }
    return ok;
  };
  g.enemyStartBasic = function (u, ...args) {
    const ok = basic.call(this, u, ...args);
    if (u === e && ok !== false) out.basics++;
    return ok;
  };
  g.resolveAttack = function (u, ...args) {
    if (u === e && u.telegraph?.captainSkill) {
      out.releases++;
      if (u.captainPhase && u.hpTarget !== 0 && h.hpTarget !== 0) out.phaseReleases++;
    }
    return resolve.call(this, u, ...args);
  };
  g.hitParty = function (u, ...args) {
    const before = this.targetHp(u);
    const result = hit.call(this, u, ...args);
    const loss = before - this.targetHp(u);
    if (u === h && loss > 0) {
      out.hits++;
      out.loss += loss;
    }
    return result;
  };
  if (duel) g.lockTappedEnemy(e);
  for (let i = 0; i < (duel ? 1200 : 600); i++) {
    t = i / 20;
    if (duel) {
      if (i % 10 === 0) g.cast(1, e.id);
      g.tick(dt);
    } else {
      g.s.time += dt;
      g.rollHp(h, dt);
      g.updateEnemies(dt);
      g.updateProjectiles(dt);
      g.updateTraps(dt);
    }
    if (e.captainPhase && e.hpTarget !== 0 && h.hpTarget !== 0) out.eligible++;
    if (g.s.statistics.deaths !== deaths || h.hp <= 0) {
      out.end = 'hero';
      break;
    }
    if (e.surrendered || e.hp <= 0) {
      out.end = 'captain';
      break;
    }
    if (g.zoneId !== zone || !z.enemies.includes(e)) {
      out.end = 'exit';
      break;
    }
  }
  out.time = t + dt;
  out.remaining = Math.round(e.hp);
  out.loss = +out.loss.toFixed(2);
  console.log(JSON.stringify(out));
}
for (const id of Object.keys(C.rules.roomCaptains)) {
  if (process.argv[3] === 'opening') {
    fight(id, 'normal', 'mage', 0, 'opening');
    continue;
  }
  if (process.argv[3] && id !== process.argv[3]) continue;
  for (const scenario of process.argv[5]?.includes('trained')
    ? ['trained']
    : process.argv[5]?.includes('contrast')
      ? ['duel', 'party']
      : ['full', 'phase', 'duel', 'party'])
    for (const mode of process.argv[6] ? [process.argv[6]] : ['normal', 'nightmare'])
      for (const cls of process.argv[7]
        ? [process.argv[7]]
        : ['paladin', 'mage', 'ranger', 'rogue'])
        for (let i = 0; i < Number(process.argv[4] || 3); i++)
          fight(
            id,
            mode,
            cls,
            process.argv[7] ? (113 + i * 2654435761) >>> 0 : 2166136261 + i * 701,
            scenario,
          );
}
