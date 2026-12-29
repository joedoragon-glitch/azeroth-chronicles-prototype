'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const Menus = require('../src/prototype/menus.js');
const fresh = () => new C('normal', 'paladin', () => 0.9);

function harness(g) {
  const calls = [];
  let last = null;
  const m = Menus.create({
    getGame: () => g,
    getLanguage: () => 'en',
    onSpecialistIntroduction: () => calls.push('save'),
    Campaign: C, D: C.data,
    action: (label, fn, description = '', disabled = false) =>
      ({ label, fn, description, disabled }),
    openMenu: (name, description, actions) => { last = { name, description, actions }; },
    closeMenu: () => {},
    showMap: () => {},
    finaleMenu: () => {},
  });
  return { m, calls, last: () => last };
}

{
  const g = fresh();
  const { m, last } = harness(g);
  assert.equal(g.questDefs().filter(q => q.secondary).length, 19);
  for (const region of C.data.regions) {
    g.enter(region.id);
    m.quests(true, () => {}, false, true);
    const entries = last().actions;
    const regional = g.questDefs().filter(q => q.region === region.id && q.secondary);
    assert(regional.length, 'every region offers secondary quests');
    for (const q of regional) {
      const card = C.rules.questCards[q.id];
      const item = entries.find(a => a.label === card.title[0]);
      assert(item, 'local side quest remains visible: ' + q.id);
      assert(item.description.startsWith('Available · '), q.id + ' waits for local acceptance');
      assert(item.description.includes(card.story[0]), q.id);
      assert(item.description.includes(q.gold + ' crowns · ' + q.xp + ' XP'), q.id);
      assert(!g.s.quests[q.id].active);
      item.fn();
      assert(g.s.quests[q.id].active || g.s.quests[q.id].paid);
      assert.equal(last().name, 'Side Quests');
      assert(last().actions.find(a => a.label === item.label).description.startsWith('✓ '));
      assert(!last().actions.some(a => a.label === 'Accept quest'));
    }
  }
  for (const place of ['crypt','archive','mine','abyss','citadel',
                        'supply-vale','supply-march','supply-highlands','supply-crown',
                        'side-vale-cellars','side-march-watchhouse','side-highlands-signal',
                        'side-frontier-shrine','side-crown-foundry']) {
    const text = m.siteBriefing(place);
    assert(typeof text === 'string' && text.length > 25, place + ' has lore');
    assert(!/Leaving resets|Clear the guards before collecting/i.test(text));
  }
}

{
  const g = fresh();
  g.s.keys.thorn = true;
  assert(g.rescue('thorn'));
  g.enter('vale');
  const npc = g.zone().npcs.find(n => n.id === 'service-thorn');
  assert(npc, 'first rescued instructor is a real town NPC');
  const h = harness(g);
  h.m.teacher({ family: 'thorn', name: 'Mira', kind: 'teacher' });
  assert.equal(h.calls.length, 0, 'remote/barracks proxy does not use first conversation');
  h.m.teacher(npc);
  assert.match(h.last().description, /feet would give out/);
  assert.equal(h.calls.length, 1, 'real first conversation saved once');
  h.m.teacher(npc);
  assert.equal(h.last().description, 'Choose your training.');
  assert.equal(h.calls.length, 1);
  const restored = C.restore(g.snapshot());
  assert(restored.s.discovered['specialist:introduction:thorn'], 'introduction survives save round-trip');
}

{
  const g = fresh();
  const boss = g.boss('thorn');
  g.enter('vale');
  let e = g.zone().enemies.find(x => x.family === 'thorn' && x.type === 'boss' && x.hp > 0);
  // First-time Vale onboarding deliberately delays Thornfang until level 2.
  // Test the actual return contract without bypassing that start-game gate.
  if (!e) {
    e = g.bossEnemy(boss, 'normal', g.fieldCenter(0));
    g.zone().enemies.push(e);
  }
  assert(e);
  const baseline = g.bossEnemy(boss, 'normal', e.home);
  g.s.fieldBossKills.thorn = 1;
  e.hp = 0;
  e.respawn = 0.01;
  g.tick(0.1);
  assert.equal(e.form, 'normal');
  assert.equal(e.rematchTier, 1);
  assert.equal(e.level, baseline.level + 1);
  assert.equal(e.baseHp, baseline.baseHp);
  assert.equal(e.baseDamage, baseline.baseDamage);
  g.s.party = [];
  g.line = () => true;
  assert(g.startAttack(e, { x: e.x + 65, y: e.y }, 0));
  assert(Math.abs(e.telegraph.timer - 0.72) < 1e-9, 'first rematch shrinks the 0.8s arc warning by ten percent');
  assert.equal(g.bossEnemy(boss, 'true', e.home).rematchTier, undefined,
    'TRUE form has no rematch tier');
}

{
  const g = fresh();
  g.enter('supply-vale');
  const zone = g.zone();
  const captain = zone.enemies.find(e => e.roomCaptain);
  assert(captain, 'named captain exists');
  // Existing first-fight captain rewards are separate from the *returning*
  // reward profile. Preserve their native values rather than inventing zero.
  const originalLevel = captain.level;
  const recovery = g.treasuryRecoveryState('vale');
  assert.equal(recovery.captainVictories, 0);
  captain.hp = 0;
  g.treasuryCaptainDefeated(captain);
  assert.equal(recovery.captainVictories, 1);
  // The native 120-second return is not skipped; move outside the
  // authored 500-unit safety clearance before checking the timer.
  Object.assign(g.hero, { x: 0, y: 0 });
  g.s.time = recovery.respawnAt + 1;
  g.syncTreasuryRecovery(zone);
  const first = zone.enemies.find(e => e.roomCaptain);
  assert(first && first.hp > 0, 'named captain returned');
  assert.equal(first.level, originalLevel + 1);
  assert.equal(first.rematchTier, 1);
  const ordinary = g.regionalEnemyRewards(0);
  assert.equal(first.gold, Math.max(1, Math.floor(ordinary.gold / 2)));
  assert.equal(first.xp, Math.max(1, Math.floor(ordinary.xp / 4)));
  assert(first.gold < ordinary.gold && first.xp < ordinary.xp,
    'Treasury captain reward must be smaller than an ordinary foe');
  const expected = g.enemyReward(first);
  assert(expected.gold <= first.gold && expected.xp <= first.xp,
    'normal level-gap reductions are retained');
  const restored = C.restore(g.snapshot());
  const after = restored.s.zones['supply-vale'].enemies.find(e => e.roomCaptain);
  assert.equal(after.level, originalLevel + 1, 'save preserves captain level');
  restored.enter('supply-vale');
  assert.equal(restored.zone().enemies.find(e => e.roomCaptain).level, originalLevel + 1,
    'population reconciliation does not stack rematch levels');

  const returnCaptain = (defeated) => {
    defeated.hp = 0;
    g.treasuryCaptainDefeated(defeated);
    Object.assign(g.hero, { x: 0, y: 0 });
    g.s.time = recovery.respawnAt + 1;
    g.syncTreasuryRecovery(zone);
    const returned = zone.enemies.find(e => e.roomCaptain);
    assert(returned && returned.hp > 0, 'captain returns for the next recovery cycle');
    return returned;
  };
  const second = returnCaptain(first);
  assert.equal(recovery.captainVictories, 2);
  assert.equal(second.rematchTier, 2);
  assert.equal(second.level, originalLevel + 2);
  assert.equal(second.baseHp, captain.baseHp);
  assert.equal(second.baseDamage, captain.baseDamage);
  assert.equal(second.gold, first.gold, 'bonus does not grow with rematch level');
  assert.equal(second.xp, first.xp);
  const third = returnCaptain(second);
  assert.equal(recovery.captainVictories, 3);
  assert.equal(third.rematchTier, 2, 'level progression caps at plus two');
  assert.equal(third.level, originalLevel + 2);
  assert.equal(third.gold, first.gold);
  assert.equal(third.xp, first.xp);
  assert.equal(C.restore(g.snapshot()).s.treasuryRecovery.vale.captainVictories, 3,
    'capped history survives save/restore');
}

{
  for (const b of C.data.bosses.filter(x => x.captive)) {
    const g = fresh();
    g.s.keys[b.id] = true;
    assert(g.rescue(b.id), b.id + ' can be freed');
    g.enter(b.region);
    const npc = g.zone().npcs.find(n => n.id === 'service-' + b.id);
    assert(npc, b.id + ' has real town service');
    const h = harness(g);
    const interact = npc.kind === 'teacher' ? h.m.teacher :
      npc.kind === 'smith' ? h.m.smith : h.m.supplier;
    interact({ family: b.id, kind: npc.kind, name: b.captive });
    assert.equal(h.calls.length, 0, b.id + ' remote service cannot consume intro');
    interact(npc);
    assert(h.last().description.length > 55, b.id + ' has a substantial personal account');
    assert.equal(h.calls.length, 1, b.id + ' first visit saves one mark');
    interact(npc);
    assert.equal(h.calls.length, 1, b.id + ' repeat visits do not repeat introduction');
    assert(C.restore(g.snapshot()).s.discovered['specialist:introduction:' + b.id],
      b.id + ' one-time mark survives the save contract');
  }
}

console.log('PASS lore-led quests, first conversations, entrance economy, boss and captain rematches');
