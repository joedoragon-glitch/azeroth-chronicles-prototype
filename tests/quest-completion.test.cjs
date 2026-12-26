'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
// Stable quest IDs, including both rescues and the final gate. Combat pays separately.
const questCrowns = [
  50, 25, 100, 50, 10, 25,
  100, 50, 55, 120, 30, 25,
  180, 90, 110, 230, 55, 35,
  350, 150, 290, 245, 120, 45,
  360, 300, 500, 550, 130, 60,
];
const questXP = [
  170, 75, 120, 130, 40, 65,
  290, 150, 330, 215, 125, 90,
  460, 230, 500, 350, 150, 110,
  700, 250, 800, 350, 200, 100,
  925, 400, 900, 475, 180, 120,
];
function lifetimeXP({ level, xp }) {
  return xp + 60 * level * (level - 1);
}
function kill(c, e) {
  e.hp = 0;
  e.heroParticipated = false;
  c.kill(e);
}
for (const mode of ['normal', 'nightmare']) {
  for (const index of process.env.QUEST_INDEX
    ? [Number(process.env.QUEST_INDEX)]
    : Array.from({ length: 30 }, (_, i) => i)) {
    const c = new C(mode, 'paladin', () => 0.9),
      q = c.questDefs().find((q) => q.id === 'quest-' + index);
    assert.equal(q.xp, questXP[index], q.id + ' listed XP');
    const pay = c.payQuest;
    let payments = 0;
    c.payQuest = function (quest, state) {
      const before = lifetimeXP(this.hero), cash = this.hero.gold;
      const paid = pay.call(this, quest, state);
      if (paid && quest.id === q.id) {
        payments++;
        assert.equal(this.hero.gold - cash, questCrowns[index], q.id + ' quest crowns alone');
        assert.equal(lifetimeXP(this.hero) - before, questXP[index], q.id + ' quest XP alone');
      }
      return paid;
    };
    c.enter(q.region);
    assert.equal(c.s.quests[q.id].active, !q.secondary);
    if (q.secondary && mode === 'normal') assert(c.accept(q.id));
    if (q.kind === 'rescue') {
      const b = c.boss(q.target);
      if (b.kind === 'dungeon') c.enter(b.id);
      const z = c.zone();
      for (const e of z.enemies.filter((e) => e.guard || e.mini === q.clear)) kill(c, e);
      const boss = z.enemies.find(
        (e) => e.type === 'boss' && e.family === q.target && e.form === 'normal',
      );
      if (boss.hp > 0) kill(c, boss);
      assert(c.rescue(q.target));
    } else if (q.kind === 'patrol') {
      if(q.crossing) c.discover(q.crossing);
      for (const e of c
        .zone()
        .enemies.filter((e) => e.type === 'mob' && !e.guard && (!q.species || e.species === q.species))
        .slice(0, q.target))
        kill(c, e);
    } else if (q.kind === 'bundles') {
      if (q.clear) { for(const e of c.zone().enemies.filter(e=>e.mini===q.clear))e.hp=0;c.checkMinis(); }
      c.enter(C.rules.supplyRooms.find((room) => room.region === q.region).id);
      for (const e of c.zone().enemies.filter((e) => e.hp > 0)) kill(c, e);
      for (const n of c.zone().npcs.filter((n) => n.kind === 'bundle')) {
        Object.assign(c.hero, { x: n.x, y: n.y });
        assert(c.interact(n));
      }
    } else {
      if (q.kind === 'night') {
        // This case tests active night, after Nightmare's existing sunset grace.
        c.s.nightmareIntroRemaining = 0;
        c.s.clock = 400;
        c.updateNight();
        for (const e of c
          .zone()
          .enemies.filter((e) => e.nightOnly && e.species === 'wraith')
          .slice(0, q.target))
          kill(c, e);
      }
      for (const id of q.requiresRescues || []) c.s.rescued[id] = true;
      for (const id of (q.anchor ? [q.anchor,...q.sites.filter(k=>k!==q.anchor).slice(0,2)] : q.sites.slice(0, q.minSites || q.sites.length))) c.discover(id);
    }
    c.checkQuests();
    if (q.secondary && mode === 'nightmare') {
      const p = c.s.quests[q.id];
      assert(!p.active && !p.done && !p.paid);
      assert.equal(payments, 0);
      assert(!c.claim(q.id));
      if (c.zoneId !== q.region) c.enter(q.region);
      assert(c.accept(q.id));
      assert(!c.accept(q.id));
    }
    assert(
      c.s.quests[q.id].done && c.s.quests[q.id].paid,
      q.id + ' completes through its real objective',
    );
    const before = c.snapshot();
    c.checkQuests();
    assert(!c.claim(q.id));
    assert.equal(c.hero.gold, before.hero.gold);
    assert.equal(payments, 1);
    const restored = C.restore(c.snapshot());
    restored.checkQuests();
    assert.equal(lifetimeXP(restored.hero), lifetimeXP(before.hero), q.id + ' no replayed XP');
    assert(restored.s.quests[q.id].paid, 'paid saves retain completion');
    assert.equal(restored.notices.length, 0, 'paid saves do not replay notices');
  }
}
console.log(
  'PASS all 30 real quest objectives in both modes, once-only rewards and paid-save silence',
);
