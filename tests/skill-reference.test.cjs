'use strict';
const assert = require('node:assert/strict'),
  C = require('../src/prototype/engine'),
  Ref = require('../src/prototype/skill-reference');
const near = (a, b) => assert(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
let casts = 0;
for (const cls of ['paladin', 'mage', 'ranger'])
  for (const rank of [1, 2, 3, 4, 5, 6, 7, 8])
    for (let slot = 1; slot <= 8; slot++)
      for (const charged of [false, true]) {
        const g = new C('normal', cls, () => 0.9);
        Object.assign(g.hero, {
          x: 500,
          y: 1200,
          order: null,
          level: 12,
          weapon: 2,
          maxHp: 1000,
          hp: 1,
        });
        g.hero.skills.fill(rank);
        g.hero.talents[1] = 3;
        const zone = g.zone();
        zone.props = [];
        zone.buildings = [];
        zone.npcs = [];
        const enemy = g.makeEnemy(
          {
            species: 'goblin',
            name: 'Reference target',
            level: 1,
            hp: 100000,
            damage: 20,
            gold: 0,
            xp: 0,
          },
          { x: 570, y: 1200 },
        );
        zone.enemies = [enemy];
        g.s.party = [g.unit('soldier', 520, 1200)];
        if (cls === 'mage' && slot === 3 && !charged) {
          enemy.species = 'wraith';
          assert(g.startNightSkill(enemy, g.hero));
        }
        const before = g.snapshot(),
          info = Ref.describe(g, slot),
          preview = Ref.changes(g, slot),
          form = charged ? info.charge : info.tap;
        assert.deepEqual(g.snapshot(), before, 'references and rank previews must be read-only');
        assert(info.name && form.effect);
        const m = (key) => form.metrics.find((x) => x.key === key)?.value;
        const raw = [];
        g.damage = (e, n) => {
          raw.push(n);
          return true;
        };
        assert(g.cast(slot, enemy.id, charged), `${cls} ${slot} ${rank} ${charged}`);
        if (!(slot === 3 && cls === 'paladin' && !charged))
          near(g.hero.cd[slot - 1], charged && g.independentSkillForms(slot) ? 0 : info.tap.metrics.find((x) => x.key === 'cooldown').value);
        near(g.hero.chargedCd[slot - 1], charged ? m('cooldown') : 0);
        if (charged) near(m('preparation'), g.skillPreparationTime(slot));
        if (cls === 'ranger' && slot === 5 && charged) {
          g.s.time += .45;
          g.advanceHeroSkillEffects(.45);
        }
        if (cls === 'ranger' && slot === 8 && charged) {
          g.advanceHeroSkillEffects(.2);
          near(raw[0], m('arrival'));
          near(g._countermand.retaliation, m('retaliation'));
          near(g._countermand.left, m('duration'));
          near(g._countermand.radius, m('radius'));
        }
        // Hawk damage occurs on actual contact, never at launch.
        if (cls === 'ranger' && slot === 1 && charged) g.advanceHeroSkillEffects(0.2);
        // Charged Mage's beam is a traveling effect; sample actual arrival.
        if (cls === 'mage' && slot === 1 && charged) {
          for (let i = 0; i < 10 && g._heroSkillEffects?.length; i++) {
            g.s.time += 0.1;
            g.advanceHeroSkillEffects(0.1);
          }
        }
        const output = raw.length ? raw : g.s.projectiles.map((p) => p.damage);
        if (m('damage') !== undefined)
          near(output[0], Array.isArray(m('damage')) ? m('damage')[0] : m('damage'));
        if (cls === 'paladin' && slot === 8) g.advanceOathHeals(g.hero, charged ? 5 : 3);
        if (m('healing') !== undefined) {
          if (cls === 'ranger' && slot === 3) {
            near(g.hero.hp, 1);
            g.updateRangerSupport(5);
          }
          near(g.hero.hp - 1, m('healing'));
        }
        if (m('slow') !== undefined) {
          const shot = g.s.projectiles[0];
          const actual = shot?.slow
              ? shot.slow + (cls === 'mage' && slot === 6 ? C.rules.cooldownBalance.slowDurationBonusSeconds : 0)
              : enemy.slow;
          assert(
            Math.abs(actual - m('slow')) < 1e-7,
            `${cls} slot ${slot} rank ${rank} charged ${charged}: Slow ${actual} vs ${m('slow')}`,
          );
        }
        if (m('weaken') !== undefined) {
          near(g.weakenState(enemy).fraction * 100, m('weaken'));
          near(g.weakenState(enemy).until - g.s.time, m('weakenDuration'));
          assert.equal(g.weakenState(enemy).count, m('weakenStacks'));
        } else if (cls === 'paladin' && charged && (slot === 7 || slot === 8)) {
          assert.equal(g.weakenState(enemy).count, 0, 'removed Weaken must not be applied');
        }
        if (m('fracture') !== undefined) {
          const p = g.s.projectiles[0];
          near((p?.fractureFraction || enemy.fractureFraction) * 100, m('fracture'));
          near(p?.fractureDuration || enemy.fractureUntil - g.s.time, m('fractureDuration'));
        }
        if (cls === 'mage' && slot === 3 && !charged) {
          const p = g.s.projectiles[0];
          near(p.interruptRecovery, 1.1 + 0.2 * (rank - 1));
          near(p.interruptRecovery, m('interruptDebt'));
          near(p.interruptSuppression, 4.5 + 0.2 * (rank - 1));
          near(p.interruptSuppression, m('suppression'));
          assert.equal(enemy.telegraph, p.interruptAction, 'interrupt waits for contact');
          assert.equal(p.speed, C.rules.heroTactics.mage.interrupt.projectileSpeed);
          enemy.cd = 0;
          assert(g.interruptEnemyAction(enemy, p.interruptAction, p.criticalExecution, p.interruptRecovery, p.interruptSuppression));
          assert.equal(enemy.telegraph, null);
          near(enemy.cd, m('interruptDebt'));
          assert(!g.interruptEnemyAction(enemy, p.interruptAction, p.criticalExecution, p.interruptRecovery));
        }
        if (cls === 'mage' && slot === 3 && charged) {
          near(g.hero.silenceField.radius, m('radius'));
          near(g.hero.silenceField.until - g.s.time, m('duration'));
          near(g.hero.silenceField.casterUntil - g.s.time, m('casterSilence'));
          near(m('casterSilence'), 0.75);
        }
        if (cls === 'ranger' && slot === 4) {
          if (!charged) near(g.hero.haste, m('duration'));
          else {
            near(g.s.party[0].rangerRallyMovement * 100, m('movement'));
            near(g.s.party[0].rangerRallyAttack * 100, m('attackSpeed'));
            near(g.s.party[0].rangerRallyUntil - g.s.time, m('duration'));
          }
        }
        if (cls === 'mage' && slot === 8 && !charged) {
          const water = g.activeWaterball();
          near(m('protection'), water.reduction * 100);
          near(m('duration'), water.until - g.s.time);
          near(m('dizzy'), water.dizzy + C.rules.cooldownBalance.slowDurationBonusSeconds);
          assert.equal(output.length, 0);
        }
        if (cls === 'paladin' && slot === 3 && !charged) {
          near(m('protection'), 65 + 1.5 * (rank - 1));
          near(g.hero.shieldStance, 8);
        }
        if (cls === 'paladin' && slot === 8) {
          near(m('healing'), 1000 * (charged ? 0.2 + 0.015 * (rank - 1) : 0.15 + 0.01 * (rank - 1)));
          near(m('ward'), charged ? 30 + 2 * (rank - 1) : 20 + 1.5 * (rank - 1));
          near(g.activeWard(g.s.party[0]).reduction * 100, m('ward'));
          near(g.activeWard(g.s.party[0]).until - g.s.time, m('wardDuration'));
          near(g.activeWard(g.hero).reduction * 100, m('ward'));
          near(g.activeWard(g.hero).until - g.s.time, m('wardDuration'));
        }
        if (rank === 8) assert.deepEqual(preview, []);
        else {
          if (cls !== 'ranger') assert(preview.every((form) => form.rows.length > 0), `${cls} slot ${slot} rank ${rank}: every form earns an upgrade`);
          const next = Ref.describe(g, slot, rank + 1);
          for (const [i, name] of (slot === 1
            ? ['auto', 'tap', 'charge']
            : ['tap', 'charge']
          ).entries()) {
            const changed = next[name].metrics.filter(
              (v, j) => JSON.stringify(v.value) !== JSON.stringify(info[name].metrics[j].value),
            );
            assert.equal(preview[i].rows.length, changed.length);
            for (const row of preview[i].rows) assert(row.value.includes(' → '));
          }
        }
        casts++;
      }
const mage = new C('normal', 'mage');
mage.hero.skills[1] = 2;
assert.equal(
  Ref.describe(mage, 2).tap.metrics.find((m) => m.key === 'slow').value,
  2.25,
  'show exact current slow, not a rank range',
);
assert.equal(
  Ref.describe(mage, 3, 2).tap.metrics.some((m) => m.key === 'damage'),
  false,
  'interrupt does not gain imaginary damage',
);
assert.equal(Ref.changes(mage, 3, 2)[0].rows.length, 3,
  'every interrupt upgrade improves reach, recovery and suppression');
console.log(
  'PASS ' +
    casts +
    ' native class/slot/form/rank resolver comparisons: damage, healing, Slow, Weaken, fracture, silence, rally, ward, cooldown and pure upgrade previews',
);

{
  const g = new C('normal', 'mage', () => 0.99);
  Object.assign(g.hero, { x: 500, y: 1200, order: null, level: 12, hp: 1000, maxHp: 1000 });
  g.hero.skills.fill(8);
  const z = g.zone();
  z.props = []; z.buildings = []; z.npcs = [];
  g.line = () => true; g.rangedLine = () => true;
  g.s.mercyTime = 0;
  const e = g.makeEnemy({ species: 'goblin', name: 'Stack target', level: 1,
    hp: 1000000, damage: 0, xp: 0, gold: 0 }, { x: 570, y: 1200 });
  z.enemies = [e];
  const ally = g.unit('soldier', 520, 1200);
  g.s.party = [ally];
  const hit = (source) => { const hp = g.targetHp(e); assert(g.damage(e, 100, source)); return hp - g.targetHp(e); };
  const baseHero = hit('hero'), baseAlly = hit(ally.id);
  assert(g.cast(4, e.id, false), 'Fracture launches');
  assert.equal(g.fractureState(e).count, 0, 'no vulnerability before contact');
  for (let i = 0; i < 20; i++) g.updateProjectiles(0.05);
  near(g.fractureState(e).fraction, 0.255);
  assert(g.skillReady(4, true), 'Rupture available during Fracture recovery');
  assert(g.cast(4, e.id, true));
  near(g.fractureState(e).fraction, 0.56);
  assert(!g.skillReady(4, false) && !g.skillReady(4, true), 'each form has its own cooldown');
  assert(g.cast(8, e.id, true));
  near(g.fractureState(e).fraction, 0.95);
  assert.equal(g.fractureState(e).count, 3);
  near(hit('hero'), baseHero * 1.95);
  near(hit(ally.id), baseAlly * 1.95);
  g.fractureEnemy(e, 0.39, 3.9, 'cataclysm');
  near(g.fractureState(e).fraction, 0.95);
  const snapshotEnemy = g.snapshot().zones[g.zoneId].enemies.find(x => x.id === e.id);
  assert(snapshotEnemy && !snapshotEnemy.mageFractures && !snapshotEnemy.fractureUntil,
    'snapshot strips transient vulnerability, without clearing the live fight');
  near(g.fractureState(e).fraction, 0.95);
  g.s.time += 4;
  near(g.fractureState(e).fraction, 0.56);
  g.s.time += 2;
  near(g.fractureState(e).fraction, 0.305);
  g.s.time += 1;
  near(g.fractureState(e).fraction, 0);
  assert.equal(g.fractureState(e).count, 0);
  g.fractureEnemy(e, 0.255, 5.75, 'fracture');
  g.clearEncounterState(e);
  near(g.fractureState(e).fraction, 0);
  g.hero.cd[3] = g.hero.chargedCd[3] = 0;
  assert(g.cast(4, e.id, true));
  assert(g.skillReady(4, false));
  assert(g.cast(4, e.id, false));
  console.log('PASS distinct Mage vulnerability stacking, live damage, expiry, reset and independent readiness');
}

{
  const expected = {
    paladin: [1, 3, 4, 5, 6, 7, 8], mage: [1, 2, 3, 4, 5, 6, 7, 8],
    ranger: [1, 2, 3, 4, 5, 6, 7, 8], rogue: [1, 3, 5, 8],
  };
  C.enableRoguePlaytest();
  for (const [cls, slots] of Object.entries(expected)) {
    const g = new C('normal', cls);
    for (let slot = 1; slot <= 8; slot++) {
      assert.equal(g.independentSkillForms(slot), slots.includes(slot), cls + ' slot ' + slot);
      g.hero.cd[slot - 1] = 5;
      g.hero.chargedCd[slot - 1] = 0;
      assert.equal(g.skillReady(slot, true), slots.includes(slot), 'charged admission during tap recovery');
      assert(!g.skillReady(slot, false));
      g.hero.cd[slot - 1] = 0;
      g.hero.chargedCd[slot - 1] = 7;
      assert(g.skillReady(slot, false), 'tap admission during charged recovery');
      assert(!g.skillReady(slot, true), 'no same-form bypass');
    }
  }
  console.log('PASS 32 slot cooldown classifications and independent form admission');
}

// A chain cast must leave the other form ready and preserve a running timer.
for (const training of [0, 5])
  for (const firstCharged of [false, true]) {
    const g = new C('normal', 'mage', () => 0.99);
    Object.assign(g.hero, { x: 500, y: 1200, order: null, level: 12 });
    g.hero.skills[6] = 8;
    g.hero.talents[1] = training;
    g.s.mercyTime = 0;
    g.s.party = [];
    const e = g.makeEnemy({ species: 'goblin', name: 'Chain target', level: 1,
      hp: 1000000, damage: 0, xp: 0, gold: 0 }, { x: 570, y: 1200 });
    Object.assign(g.zone(), { enemies: [e], props: [], buildings: [], npcs: [] });
    const factor = 1 - training * 0.04;
    near(g.skillPreparationTime(7), 0.9);
    assert(g.cast(7, e.id, firstCharged));
    assert(!g.skillReady(7, firstCharged));
    assert(g.skillReady(7, !firstCharged));
    const active = firstCharged ? g.hero.chargedCd : g.hero.cd;
    active[6] -= 1;
    assert(g.cast(7, e.id, !firstCharged));
    near(g.skillFormWait(7, false), 12 * factor - (firstCharged ? 0 : 1));
    near(g.skillFormWait(7, true), 18 * factor - (firstCharged ? 1 : 0));
    assert(!g.cast(7, e.id, false) && !g.cast(7, e.id, true));
  }
console.log('PASS independent Arcane Chain and Chainstorm in both orders');

/* Frost is an explicit owner-approved exception to shared recovery. */
for (const training of [0, 5])
  for (const firstCharged of [false, true]) {
    const g = new C('normal', 'mage', () => 0.99);
    Object.assign(g.hero, { x: 500, y: 1200, order: null, level: 12, hp: 1000, maxHp: 1000 });
    g.hero.skills[1] = 8;
    g.hero.talents[1] = training;
    g.s.mercyTime = 0;
    g.s.party = [];
    const z = g.zone();
    z.props = []; z.buildings = []; z.npcs = [];
    g.line = () => true; g.rangedLine = () => true;
    const e = g.makeEnemy({ species: 'goblin', name: 'Frost recovery target', level: 1,
      hp: 1000000, damage: 0, xp: 0, gold: 0 }, { x: 570, y: 1200 });
    z.enemies = [e];
    const ratio = 1 - training * 0.04;
    near(g.skillCooldown(2, false), 3 * ratio);
    near(g.skillCooldown(2, true), 6 * ratio);
    near(g.skillPreparationTime(2), 0.65);
    assert(g.cast(2, e.id, firstCharged), 'first Frost release');
    near(g.hero.cd[1], firstCharged ? 0 : 3 * ratio);
    near(g.hero.chargedCd[1], firstCharged ? 6 * ratio : 0);
    assert(!g.skillReady(2, firstCharged), 'same Frost form remains locked');
    assert(g.skillReady(2, !firstCharged), 'other Frost form is available');
    assert(g.cast(2, e.id, !firstCharged), 'second Frost release without resetting clocks');
    near(g.hero.cd[1], 3 * ratio);
    near(g.hero.chargedCd[1], 6 * ratio);
    assert(!g.skillReady(2, false) && !g.skillReady(2, true));
    assert.equal(g.independentSkillForms(6), true, 'owner-approved Earth Surge pair also independent');
  }
console.log('PASS Frost Bolt and Frost Burst independent release clocks in both orders');

/* Slot 6 retains separate clocks and damage for dash and close contact. */
for (const rank of [1, 4, 8])
  for (const training of [0, 5])
    for (const firstCharged of [false, true]) {
      const g = new C('normal', 'mage', () => 0.99);
      Object.assign(g.hero, { x: 500, y: 1200, order: null, level: 12, hp: 1000, maxHp: 1000 });
      g.hero.skills[5] = rank;
      g.hero.talents[1] = training;
      g.s.mercyTime = 0;
      g.s.party = [];
      const z = g.zone();
      z.props = []; z.buildings = []; z.npcs = [];
      g.line = () => true; g.rangedLine = () => true;
      const e = g.makeEnemy({ species: 'goblin', name: 'Compression recovery target', level: 1,
        hp: 1000000, damage: 0, xp: 0, gold: 0 }, { x: 570, y: 1200 });
      z.enemies = [e];
      const ratio = 1 - training * 0.04, scale = 1 + 0.15 * (rank - 1), power = g.power();
      const info = Ref.describe(g, 6);
      const metric = (charged, key) => (charged ? info.charge : info.tap).metrics.find(m => m.key === key).value;
      near(g.skillPreparationTime(6), 0.65);
      near(g.heroSkillRange(6, false), 480);
      near(g.heroSkillRange(6, true), 90);
      g.skillBlocks = () => false;
      for (const charged of [firstCharged, !firstCharged]) {
        const damage = (charged ? power * 5 : power * 3 + 20) * scale;
        const duration = 3 + 0.5 * (rank - 1);
        near(metric(charged, 'damage'), damage);
        near(metric(charged, charged ? 'duration' : 'weakenDuration'), duration);
        near(metric(charged, 'cooldown'), (charged ? 7 : 3) * ratio);
        assert(g.skillReady(6, charged));
        const before = g.targetHp(e);
        assert(g.cast(6, e.id, charged));
        assert(!e.dizzy && !e.dizzyStacks, "Redesigned Mage Skill 6 never inflicts Dizzy");
        if (charged) {
          near(before - g.targetHp(e), g.enemyDamageAfterArmor(e, damage));
          near(metric(true, 'antiHeal'), 30 + 10 * (rank - 1));
          near(metric(true, 'dot'), 5 + 3 * (rank - 1) / 7);
          assert(g.rogueEnemyWithered(e));
        } else {
          near(before - g.targetHp(e), g.enemyDamageAfterArmor(e, damage));
          near(g.hero.haste, 2 + 0.2 * (rank - 1));
          near(g.weakenState(e).until - g.s.time, duration);
          near(g.hero.x, e.x - 50);
          assert.equal(g.s.projectiles.length, 0);
        }
        assert(!g.skillReady(6, charged));
      }
      near(g.hero.cd[5], 3 * ratio);
      near(g.hero.chargedCd[5], 7 * ratio);
    }
console.log('PASS Earth Surge and Arcane Compression independent clocks, rank damage, contact payload and Journal parity');

/* Mage finisher reaches ordinary projectile range from rank 1 and grows per rank. */
for (const rank of [1, 2, 3, 4, 5, 6, 7, 8]) {
  const g = new C('normal', 'mage', () => 0.99);
  g.hero.skills[0] = rank;
  const range = 400 + 10 * (rank - 1);
  near(g.basicFinisherRange(), range);
  near(Ref.describe(g, 1).auto.metrics.find(m => m.key === 'finisherReach').value, range);
  const from = { x: 500, y: 500 };
  const primary = { id: 'primary', x: 900, y: 500, hp: 1000 };
  const inside = { id: 'inside', x: 500 + range - 1, y: 500, hp: 1000 };
  const outside = { id: 'outside', x: 500 + range + 1, y: 500, hp: 1000 };
  const side = { id: 'side', x: 500, y: 600, hp: 1000 };
  const blocked = { id: 'blocked', x: 650, y: 510, hp: 1000 };
  const neutral = { id: 'neutral', x: 650, y: 500, hp: 1000, neutral: true };
  const protectedFoe = { id: 'protected', x: 660, y: 500, hp: 1000 };
  g.zone().enemies = [primary, inside, outside, side, blocked, neutral, protectedFoe];
  g.line = (_, e) => e !== blocked;
  g.automaticHeroTargetAllowed = e => e !== protectedFoe;
  const hits = [];
  g.damage = (e, amount) => { hits.push([e.id, amount]); return true; };
  assert.equal(g.basicComboFinisher(primary, from, 100, 'hero', 'mage', true), 1);
  assert.equal(hits[0][0], 'inside');
  near(hits[0][1], 55);
  const receipt = g.effects.find(e => e.type === 'basicComboFinisher');
  near(receipt.range, range);
  near(receipt.halfAngle, 0.6);
  if (rank === 8) {
    hits.length = 0;
    assert.equal(g.basicComboFinisher(primary, from, 100, 'hero', 'mage', true, undefined, 400), 0,
      'in-flight release range cannot silently grow after a rank upgrade');
  }
  near(g.basicFinisherRange('paladin', rank), 150 + 5 * (rank - 1));
}
console.log('PASS ranked Mage Arcane Wave reach, unchanged splash damage, cone/LOS/eligibility and visual receipt');

/* Owner-approved Paladin Cross Cleave reach and width progression. */
for (let rank = 1; rank <= 8; rank++) {
  const g = new C('normal', 'paladin', () => 0.99);
  g.hero.skills[0] = rank;
  const reach = 150 + 5 * (rank - 1);
  const halfAngle = 0.65 + (Math.PI / 3 - 0.65) * (rank - 1) / 7;
  near(g.basicFinisherRange(), reach);
  near(g.basicFinisherHalfAngle(), halfAngle);
  const metrics = Ref.describe(g, 1).auto.metrics;
  near(metrics.find(m => m.key === 'finisherReach').value, reach);
  near(metrics.find(m => m.key === 'finisherAngle').value, halfAngle * 360 / Math.PI);
  const from = { x: 500, y: 500 };
  const make = (id, distance, angle) => ({ id, hp: 1000,
    x: from.x + distance * Math.cos(angle), y: from.y + distance * Math.sin(angle) });
  const primary = make('primary', 120, 0);
  const inside = make('inside', reach - 1, halfAngle - 0.01);
  const beyond = make('beyond', reach + 1, 0);
  const sideways = make('sideways', 100, halfAngle + 0.01);
  const behind = make('behind', 90, Math.PI);
  const blocked = make('blocked', 70, 0);
  const neutral = { ...make('neutral', 60, 0), neutral: true };
  const protectedFoe = make('protected', 70, 0.1);
  g.zone().enemies = [primary, inside, beyond, sideways, behind, blocked, neutral, protectedFoe];
  g.line = (_, e) => e !== blocked;
  g.automaticHeroTargetAllowed = e => e !== protectedFoe;
  const hits = [];
  g.damage = (e, amount) => { hits.push([e.id, amount]); return true; };
  assert.equal(g.basicComboFinisher(primary, from, 100, 'hero', 'paladin', true), 1);
  assert.equal(hits[0][0], 'inside');
  near(hits[0][1], 55);
  const receipt = g.effects.find(e => e.type === 'basicComboFinisher');
  near(receipt.range, reach);
  near(receipt.halfAngle, halfAngle);
  near(g.basicFinisherRange('mage', rank), 400 + 10 * (rank - 1));
  near(g.basicFinisherHalfAngle('mage', rank), 0.6);
}
console.log('PASS Paladin ranked Cross Cleave geometry, eligibility, unchanged secondary damage and Journal parity');
