'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const captain = g => g.zone().enemies.find(e => e.roomCaptain);
const bonus = (g, e) => g.enemyAttackDamage(e) - e.damage;

for (const mode of ['normal', 'nightmare']) {
  const g = new Campaign(mode, 'ranger', () => 0.99);
  g.enter('highlands');
  g.enter('supply-highlands');
  g.s.mercyTime = 0;
  const crag = captain(g);
  const guard = g.zone().enemies.find(e => e.roomGuard && !e.roomCaptain);
  const base = crag.baseDamage;
  g.treasuryRecoveryState('highlands').crowns = 8000;
  for (const gold of [0, 49, 50, 99, 100, 250, 1000, 5000, 50000000, 0]) {
    g.hero.gold = gold;
    g.engage(crag, true, false);
    const tax = Math.floor(gold / 50);
    assert.equal(g.hero.gold, gold);
    assert.equal(bonus(g, crag), tax);
    assert.equal(crag.baseDamage, base);
    assert.equal(bonus(g, guard), 0);
    assert.equal(g.enemyHealMultiplier(crag), g.enemyHealMultiplier({ ...crag }));
    g.hero.gold = gold ? 0 : 500;
    g.engage(crag);
    assert.equal(bonus(g, crag), tax);
    const aura = g.enemyLeaderAuraBonuses(crag);
    const expected = (crag.damage + tax) * (100 + aura.powerPercent) / 100;
    assert.equal(g.weakenedEnemyDamage(crag), expected);
    // Observe a real swing before the target's mitigation and rolling HP.
    const hitParty = g.hitParty;
    let hit;
    g.hitParty = (target, amount) => { hit = amount; };
    g.enemyStartBasic(crag, g.hero, false);
    g.hitParty = hitParty;
    assert.equal(hit, expected);
    g.finishDisengage(crag);
    assert.equal(bonus(g, crag), 0);
  }
  g.hero.gold = 1000;
  g.engage(crag, true, false);
  const archive = require('../src/prototype/archive');
  const context = { D: Campaign.data, R: Campaign.rules };
  const entry = archive.sections(g, context).flatMap(s => s.topics.flat())
    .find(text => text.includes('Disgorgement'));
  assert(entry.includes('damage ' + Math.round(g.enemyAttackDamage(crag))));
  const es = archive.translateArchive(entry, archive.translationNames(g, context));
  assert(es.includes('Devolución de ganancias ilícitas') && !es.includes('Disgorgement'));
  g.hero.gold = 149;
  const saved = g.snapshot();
  for (const data of [saved, Campaign.storageSnapshot(saved)]) {
    const restored = Campaign.restore(data);
    const e = captain(restored);
    assert.equal(bonus(restored, e), 0);
    restored.engage(e);
    assert.equal(bonus(restored, e), 2);
  }
  assert.equal(bonus(g, crag), 20);
  crag.hp = 0;
  crag.heroParticipated = true;
  g.kill(crag);
  g.s.time += 121;
  g.syncTreasuryRecovery(g.zone());
  const next = captain(g);
  assert.equal(next.rematchTier, 1);
  g.hero.gold = 999;
  g.engage(next);
  assert.equal(bonus(g, next), 19);
  g.enter('supply-march');
  const other = captain(g);
  g.engage(other);
  assert.equal(bonus(g, other), 0);
  console.log('PASS', mode, 'Disgorgement thresholds, damage, reset, restore and rematch');
}
