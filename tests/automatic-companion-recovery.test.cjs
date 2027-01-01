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
  const wait = zone === 'vale' ? 50 : 10 * Campaign.rules.dungeonReinforcement.delay;
  const health = zone === 'vale' ? 0.3 : 1;
  soldier.hp = 0;
  g.finishPartyDeath(soldier);
  ticks(g, 20);
  archer.hp = 0;
  g.finishPartyDeath(archer);
  ticks(g, wait - 21);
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
  advance(55);
  assert.equal(u.hp, 0);
  enemy.x = g.hero.x + 400;
  advance(49);
  assert.equal(u.hp, 0);
  advance(1);
  assert.equal(u.hp, u.maxHp * 0.3);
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
  ticks(resumed, 49);
  assert.equal(resumed.s.party[0].hp, 0);
  ticks(resumed, 1);
  assert.equal(resumed.s.party[0].hp, resumed.s.party[0].maxHp * 0.3);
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

// Field safety must be earned anew after leaving a dungeon.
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
  g.advanceCompanionRecovery(4.9);
  assert.equal(u.hp, 0);
  g.advanceCompanionRecovery(0.1);
  assert.equal(u.hp, u.maxHp * 0.3);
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
  assert.match(menu.description, language === 'es' ? /5 segundos.*30%/ : /5 seconds.*30%/);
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
