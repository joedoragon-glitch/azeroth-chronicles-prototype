'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { shell } = require('./helpers/production-shell.cjs');

const campaign = new Campaign('normal', 'mage', () => 0.9);
const old = campaign.snapshot();
delete old.discovered['quests:manual-side'];
for (const q of campaign.questDefs().filter(q => q.secondary)) old.quests[q.id].active = true;
old.quests['quest-1'].count = 3;
Object.assign(old.quests['quest-2'], { active: false, done: true, paid: true });
const migrated = Campaign.restore(old);
assert.equal(migrated.questDefs().filter(q => q.secondary).length, 19);
assert(migrated.s.quests['quest-0'].active);
assert(!migrated.accept('quest-0'));
assert(!migrated.accept('quest-2'));
assert(migrated.s.quests['quest-2'].paid);
assert(!migrated.s.quests['quest-1'].active);
assert(migrated.accept('quest-1'));
const resumed = Campaign.restore(migrated.snapshot());
assert(resumed.s.quests['quest-1'].active);
assert.equal(resumed.s.quests['quest-1'].count, 3);
assert(!resumed.accept('quest-1'));
assert(!resumed.s.quests['quest-4'].active);
assert.equal(resumed.hero.gold, old.hero.gold);

for (const language of ['en', 'es']) {
  const { scope, elements, storage } = shell(language, 'mage');
  const game = scope.Prototype.game;
  game.skipTutorial();
  const q = game.questDefs().find(q => q.id === 'quest-4');
  const gold = game.hero.gold;
  for (const site of q.sites) game.discover(site);
  game.checkQuests();
  assert(!game.s.quests[q.id].paid && !game.claim(q.id));
  assert.equal(game.hero.gold, gold);
  const board = game.zone().npcs.find(n => n.id === 'board');
  Object.assign(game.hero, { x: board.x, y: board.y });
  elements.get('touch-interact-button').click();
  const press = label => {
    const button = elements.get('modal-actions').children.find(b => b.textContent.startsWith(label));
    assert(button && !button.disabled, label);
    button.click();
  };
  press(language === 'es' ? 'Misiones secundarias' : 'Side Quests');
  press(Campaign.rules.questCards[q.id].title[language === 'es' ? 1 : 0]);
  assert(!game.s.quests[q.id].active && !game.s.quests[q.id].paid);
  press(language === 'es' ? 'Aceptar misión' : 'Accept quest');
  const loaded = Campaign.restore(JSON.parse(storage.get('azeroth-v5-normal')));
  assert(loaded.s.quests[q.id].paid);
  assert(!loaded.accept(q.id) && !loaded.claim(q.id));
  loaded.checkQuests();
  assert.equal(loaded.hero.gold, gold + q.gold);
  assert.equal(loaded.hero.xp, game.hero.xp);
}
console.log('PASS prior automatic saves, partial progress, immediate EN/ES payment and persisted receipt');
