'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { shell } = require('./helpers/production-shell.cjs');

for (const language of ['en', 'es']) {
  const { scope, elements, storage } = shell(language);
  const game = scope.Prototype.game;
  const buttons = () => elements.get('modal-actions').children.filter((b) => typeof b.onclick === 'function');
  const press = (title) => {
    const button = buttons().find((b) => b.textContent.startsWith(title));
    assert(button, title);
    button.click();
  };
  const journal = () => {
    elements.get('menu-button').click();
    press(language === 'en' ? 'Quest journal' : 'Diario de misiones');
  };
  const interact = (site) => {
    Object.assign(game.hero, { x: site.x, y: site.y });
    elements.get('touch-interact-button').click();
  };
  const mainRows = () => buttons().filter((b) => b.children.some((child) =>
    Campaign.data.bosses.some(boss => boss.captive && child.textContent.includes(boss.captive.split(' the ')[0]))))
    .map((b) => b.textContent);
  const flag = 'vale:quest-board-intro';
  assert(!game.s.discovered[flag]);
  for (const region of Campaign.data.regions) {
    assert(game.enter(region.id));
    const board = game.zone().npcs.find((npc) => npc.id === 'board');
    assert(board, region.id);
    journal();
    const title = elements.get('modal-title');
    const summary = elements.get('modal-description').textContent;
    assert(summary.includes(language === 'en' ? 'Main Story' : 'Historia principal'));
    assert(!game.s.discovered[flag] || region.id !== 'vale', 'journal never marks the board visited');
    const rescues = game.questDefs().filter((q) => q.region === region.id && q.kind === 'rescue');
    assert.equal(rescues.length, 2);
    const fromJournal = buttons().map((b) => b.textContent);
    const rowsFromJournal = mainRows();
    assert.equal(rowsFromJournal.length, 2, 'both rows expose rescue context and progress');
    scope.Prototype.closeMenu();
    interact(board);
    assert.notEqual(title.textContent, language === 'en' ? 'Quest journal' : 'Diario de misiones');
    assert.equal(elements.get('modal-description').textContent, '', 'the Board keeps the briefing in the quest detail');
    assert.deepEqual(mainRows(), rowsFromJournal);
    const expected = fromJournal.slice(0, -1);
    if (region.id === 'vale') expected.push(language === 'en' ? 'In the margin' : 'Al margen');
    assert.deepEqual(buttons().map((b) => b.textContent), expected);
    assert(game.s.discovered[flag]);
    press(language === 'en' ? 'Side Quests' : 'Misiones secundarias');
    for (const q of rescues)
      assert(!buttons().some((b) => b.textContent.includes(q.name)));
    // A full secondary notice may mention a captive in its story. Match titles only.
    assert(!buttons().some(b => rowsFromJournal.includes(b.textContent)));
    const side = game.questDefs().filter(q => !q.tutorial && q.kind !== 'rescue' && !q.requiresRescues);
    assert.equal(side.length, 19);
    const pending = side.filter(q => !game.s.quests[q.id].paid && !game.s.quests[q.id].closedByPeace);
    assert(pending.every(q => !game.s.quests[q.id].active), 'browsing is optional');
    const name = q => Campaign.rules.questCards[q.id].title[language === 'en' ? 0 : 1];
    const displayed = () => buttons().map(b => b.textContent).filter(t => side.some(q => name(q) === t));
    const local = pending.filter(q => q.region === region.id);
    assert.deepEqual(displayed(), local.map(name), region.id + ' board lists only local side quests');
    press(language === 'en' ? 'All side quests' : 'Todas las misiones secundarias');
    assert.deepEqual(displayed(), pending.map(name), 'explicit all-regions view');
    press(name(local[0]));
    assert(!buttons().some(b => /Accept quest|Aceptar misión/.test(b.textContent)));
    elements.get('close-button').click();
    elements.get('close-button').click();
    assert.deepEqual(displayed(), local.map(name), 'back restores the local list');
    scope.Prototype.closeMenu();
  }
  assert(JSON.parse(storage.get('azeroth-v5-normal')).discovered[flag]);
  assert(Campaign.restore(game.snapshot()).s.discovered[flag]);
  game.enter('vale');
  const witness = game.zone().npcs.find((n) => n.thornReport);
  assert.equal(game.questDestination('quest-0').id, witness.id);
  journal();
  press(language === 'en' ? 'A Teacher Taken' : 'Una maestra cautiva');
  assert(buttons().some((b) => b.textContent === (language === 'en' ? 'Navigate' : 'Ir')), JSON.stringify(buttons().map((b) => b.textContent)));
  press(language === 'en' ? 'Track quest' : 'Seguir misión');
  assert.equal(scope.Prototype.trackedQuest, 'quest-0');
}
console.log('PASS five shared EN/ES rescue boards and journals, story/side separation, witness guidance and persisted first visit');
