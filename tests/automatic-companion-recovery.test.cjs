'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const Menus = require('../src/prototype/menus');
const make = () => new Campaign('normal', 'ranger', () => 0.2);
function ticks(g, count) {
  for (let i = 0; i < count; i++) g.tick(0.1);
}

for (const zone of ['vale', 'crypt']) {
  const g = make();
  if (zone !== 'vale') g.enter(zone);
  const [soldier, archer] = g.s.party;
  const gold = g.hero.gold;
  const wait = zone === 'vale' ? 600 : 10 * Campaign.rules.dungeonReinforcement.delay;
  const health = 1;
  soldier.hp = 0;
  g.finishPartyDeath(soldier);
  ticks(g, 20);
  archer.hp = 0;
  g.finishPartyDeath(archer);
  g.advanceCompanionRecovery((wait - 21) / 10);
  assert.equal(soldier.hp, 0);
  g.tick(0);
  assert.equal(soldier.hp, 0);
  ticks(g, 1);
  assert.equal(soldier.hp, soldier.maxHp * health);
  assert.equal(archer.hp, 0);
  assert.ok(Math.hypot(soldier.x - g.hero.x, soldier.y - g.hero.y) < 100);
  ticks(g, 20);
  assert.equal(archer.hp, archer.maxHp * health);
  assert.equal(g.zoneId, zone);
  assert.equal(g.hero.gold, gold);
  assert.equal(g.s.party[0], soldier);
  assert.equal(g.s.party[1], archer);
  const restored = Campaign.restore(g.snapshot());
  assert.equal(restored.s.party[1].hp, archer.hp);
}

{
  const g = make();
  const [u, reserve] = g.s.party;
  u.hp = reserve.hp = 0;
  reserve.active = false;
  g.s.companionCareRequests.recovery = g.companionCareCandidate('recovery', null, u.id);
  const enemy = g.zone().enemies.find(e => e.hp > 0 && !e.neutral);
  const advance = n => {
    for (let i = 0; i < n; i++) g.advanceCompanionRecovery(0.1);
  };
  advance(49);
  Object.assign(enemy, { aggro: true, x: g.hero.x + 399, y: g.hero.y });
  advance(501);
  assert.equal(u.hp, 0);
  enemy.x = g.hero.x + 400;
  advance(49);
  assert.equal(u.hp, 0);
  advance(1);
  assert.equal(u.hp, u.maxHp);
  assert.equal(reserve.hp, 0);
  assert.equal(g.s.companionCareRequests.recovery, null);
  u.hp = 0;
  advance(49);
  g.restoreFallenCompanion(u);
  assert.equal(u.hp, u.maxHp);
  u.hp = 0;
  advance(1);
  assert.equal(u.hp, 0);
}

{
  const g = make();
  const [u] = g.s.party;
  u.hpTarget = 0;
  g.advanceCompanionRecovery(5);
  assert.equal(u.hpTarget, 0);
  g.rollHp(u, 6);
  assert.equal(u.hp, 0);
  ticks(g, 40);
  const resumed = Campaign.restore(g.snapshot());
  resumed.advanceCompanionRecovery(59.9);
  assert.equal(resumed.s.party[0].hp, 0);
  ticks(resumed, 1);
  assert.equal(resumed.s.party[0].hp, resumed.s.party[0].maxHp);
}
// Main dungeons, side interiors and Treasuries all permit combat recovery.
for (const zone of ['crypt', 'side-vale-cellars', 'supply-vale']) {
  const g = make();
  g.enter(zone);
  assert(g.isDungeon());
  const [u, other] = g.s.party;
  const e = g.zone().enemies.find(e => e.hp > 0 && !e.neutral);
  Object.assign(e, { aggro: true, x: g.hero.x + 100, y: g.hero.y });
  assert(g.recoveryThreat());
  const delay = Campaign.rules.dungeonReinforcement.delay;
  u.hpTarget = 0;
  g.advanceCompanionRecovery(delay);
  assert(u.hp > 0, 'rolling HP has not finished');
  g.rollHp(u, 6);
  assert.equal(u.hp, 0);
  g.advanceCompanionRecovery(6);
  other.hp = 0;
  g.finishPartyDeath(other);
  g.advanceCompanionRecovery(delay - 6 - 0.1);
  assert.equal(u.hp, 0);
  assert.equal(other.hp, 0);
  g.advanceCompanionRecovery(0.1);
  assert.equal(u.hp, u.maxHp);
  assert.equal(other.hp, 0);
  assert(g.recoveryThreat(), 'recovery works during combat');
  g.advanceCompanionRecovery(6);
  assert.equal(other.hp, other.maxHp);
}

// Field time must be earned anew after leaving a dungeon.
{
  const g = make();
  g.enter('crypt');
  const [u] = g.s.party;
  u.hp = 0;
  g.finishPartyDeath(u);
  g.advanceCompanionRecovery(17);
  g.enter('vale');
  assert.equal(u.hp, 0);
  g.zone().enemies.forEach(e => { e.aggro = false; });
  g.advanceCompanionRecovery(59.9);
  assert.equal(u.hp, 0);
  g.advanceCompanionRecovery(0.1);
  assert.equal(u.hp, u.maxHp);
}
{
  const g = make();
  g.enter('crypt');
  const [u] = g.s.party;
  u.hp = 0;
  g.finishPartyDeath(u);
  g.advanceCompanionRecovery(17);
  const restored = Campaign.restore(g.snapshot());
  const [fallen] = restored.s.party;
  restored.advanceCompanionRecovery(17.9);
  assert.equal(fallen.hp, 0);
  restored.advanceCompanionRecovery(0.1);
  assert.equal(fallen.hp, fallen.maxHp);
}
// Real entrance and Captain menus in both languages; no new tutorial gate.
for (const language of ['en', 'es']) {
  let g = make(), menu, inspections = 0;
  const catalog = Menus.create({
    getGame: () => g,
    getLanguage: () => language,
    onDungeonInspection: () => { inspections++; },
    Campaign,
    D: Campaign.data,
    action: (label, callback, detail) => ({ label, callback, detail }),
    openMenu: (title, description, actions) => { menu = { title, description, actions }; },
    closeMenu() {},
  });
  g.s.discovered['npe:v1:guidedSequence'] = true;
  g.briefCompanions();
  g.s.discovered['npe:v1:tap'] = true;
  g.s.discovered['npe:v1:charged'] = true;
  assert.equal(g.captainPracticeStep(), 'return-captain');
  catalog.partyMenu();
  assert.match(menu.description, language === 'es' ? /60 segundos.*100%/ : /60 seconds.*100%/);
  const doors = g.zone().npcs.filter(n => n.kind === 'dungeon');
  assert(doors.length > 1);
  const hint = language === 'es' ? /18 segundos con toda su salud/ : /18 seconds at full health/;
  for (const door of doors) {
    Object.assign(g.hero, { x: door.x, y: door.y });
    catalog.dungeonEntranceMenu(door);
    assert.match(menu.description, hint, door.family);
    assert(menu.actions.length > 0);
    catalog.dungeonEntranceMenu(door);
    assert.doesNotMatch(menu.description, hint);
  }
  assert.equal(inspections, doors.length);
  g = Campaign.restore(g.snapshot());
  const door = g.zone().npcs.find(n => n.kind === 'dungeon');
  Object.assign(g.hero, { x: door.x, y: door.y });
  catalog.dungeonEntranceMenu(door);
  assert.doesNotMatch(menu.description, hint, 'inspection survives reload');
}
// Nightmare and Succession are independent challenge flags on the same run.
{
  let g = new Campaign('normal', 'ranger', () => 0.2, { nightmare: true, succession: true });
  g.enter('crypt');
  const [u] = g.s.party;
  u.hp = 0;
  g.finishPartyDeath(u);
  g = Campaign.restore(g.snapshot());
  assert(g.s.challenge.nightmare && g.s.challenge.succession);
  const [fallen] = g.s.party;
  g.advanceCompanionRecovery(Campaign.rules.dungeonReinforcement.delay - 0.1);
  assert.equal(fallen.hp, 0);
  g.advanceCompanionRecovery(0.1);
  assert.equal(fallen.hp, fallen.maxHp);
}
console.log('PASS automatic companion recovery across field, dungeon, combat, roster, v5 reload, bilingual guidance and combined challenges');

{
  const g = make();
  g.hero.gold = 200;
  for (let i = 0; i < 5; i++) assert(g.buyRecoveryCredit());
  assert(!g.buyRecoveryCredit());
  const snapshot = g.snapshot();
  assert.equal(Campaign.restore(snapshot).s.companionCareRequests.credits, 5);
  for (const bad of [-1, 0.5, '5', null, Infinity]) {
    snapshot.companionCareRequests.credits = bad;
    assert.throws(() => Campaign.validate(snapshot));
  }
  const [a,b] = g.s.party;
  Object.assign(g.hero, {x:460, y:480});
  const enemy = g.zone().enemies.find(e => e.hp>0 && !e.neutral);
  Object.assign(enemy, {x:560, y:480, aggro:true});
  a.skill1Cd = 7;
  a.hpTarget = 0;
  g.rollHp(a, 0.1);
  assert.equal(g.s.companionCareRequests.credits, 5);
  g.rollHp(a, 6);
  assert.equal(a.hp, a.maxHp);
  assert.equal(a.skill1Cd, 7);
  assert(a.x < g.hero.x);
  b.hp = 0;
  g.finishPartyDeath(b);
  assert(Math.hypot(a.x-b.x,a.y-b.y) >= 30);
  assert.equal(g.s.companionCareRequests.credits, 3);
  g.enter('crypt');
  a.hp = 0;
  g.finishPartyDeath(a);
  assert.equal(a.hp, a.maxHp);
  assert.equal(g.s.companionCareRequests.credits, 2);
  b.active = false;
  b.hp = 0;
  g.finishPartyDeath(b);
  assert.equal(g.s.companionCareRequests.credits, 2);
}
{
  const g = make(), [a,b] = g.s.party;
  const enemy = g.zone().enemies.find(e => e.hp > 0 && !e.neutral);
  Object.assign(enemy, {x:g.hero.x+100,y:g.hero.y,aggro:true});
  a.hp = b.hp = 0;
  g.hero.gold = 40;
  assert(g.requestCompanionCare('recovery', null, a.id));
  assert.equal(a.hp,a.maxHp);
  assert(g.requestCompanionCare('recovery', null, b.id));
  g.hero.gold = 40;
  g.resolveCompanionCareRequests();
  assert.equal(b.hp,b.maxHp);
  assert.equal(g.hero.gold,0);
}

{
  const g = make();
  g.hero.gold = 79;
  assert(g.buyRecoveryCredit());
  assert.equal(g.hero.gold, 39);
  assert(!g.buyRecoveryCredit());
  assert.equal(g.s.companionCareRequests.pendingCredits, undefined);
  for (let i = 0; i < 3; i++) assert(g.queueRecoveryCredit());
  assert(g.cancelRecoveryCredit());
  g.resolveCompanionCareRequests();
  assert.equal(g.hero.gold, 39);
  const resumed = Campaign.restore(g.snapshot()), care = resumed.s.companionCareRequests;
  assert.equal(care.pendingCredits, 2);
  resumed.enter('crypt');
  resumed.hero.gold++;
  resumed.resolveCompanionCareRequests();
  assert.deepEqual([resumed.hero.gold, care.credits, care.pendingCredits], [0, 2, 1]);
  resumed.hero.gold = 99;
  resumed.resolveCompanionCareRequests();
  resumed.resolveCompanionCareRequests();
  assert.deepEqual([resumed.hero.gold, care.credits, care.pendingCredits], [59, 3, 0]);
}

{
  const g = make();
  g.hero.gold = 80;
  assert(g.buyRecoveryCredit() && g.buyRecoveryCredit());
  assert(g.queueRecoveryCredit() && g.queueRecoveryCredit());
  const earned = g.s.statistics.goldEarned;
  assert(!g.refundRecoveryCredits(3));
  assert(g.refundRecoveryCredits(2));
  assert(!g.refundRecoveryCredits(1));
  assert.equal(g.s.statistics.goldEarned,earned);
  const saved = Campaign.restore(g.snapshot());
  saved.resolveCompanionCareRequests();
  const care = saved.s.companionCareRequests;
  assert.deepEqual([saved.hero.gold, care.credits, care.pendingCredits], [80, 0, 2]);
  saved.grant(40,0);
  saved.resolveCompanionCareRequests();
  assert.deepEqual([saved.hero.gold, care.credits, care.pendingCredits], [80, 1, 1]);
  assert(saved.cancelRecoveryCredit(true));
  assert.equal(care.pendingCredits,0);
  assert.equal(saved.hero.gold,80);
}

// An active boss capture must end even when no frame sees the casualty at zero.
{
  const g = make(), [u] = g.s.party, boss = g.zone().enemies[0];
  g.s.companionCareRequests.credits = 2;
  boss.deathRoll = { victim: u.id };
  u.deathRollHeld = true;
  u.hp = 0;
  g.finishPartyDeath(u);
  assert.equal(u.hp, u.maxHp);
  assert(!u.deathRollHeld && !boss.deathRoll);
  u.keeperHeld = boss.id;
  boss.hookedVictim = u.id;
  u.hp = 0;
  g.finishPartyDeath(u);
  assert(!u.keeperHeld && !boss.hookedVictim);
  assert.equal(g.s.companionCareRequests.credits, 0);
}
