'use strict';
// Exercise the actual creator and HUD. Only position and completed lesson
// receipts are controlled here. Native casts are covered by npe-onboarding.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { shell } = require('./helpers/production-shell.cjs');

for (const skip of [false, true]) {
  let now = 100;
  const { scope, elements, storage, frame } = shell('en', 'ranger', {
    now: () => now, seedSave: false, stayOnTitle: true, location: { search: '?developer=1&experience=phone' },
  });
  const el = id => elements.get(id);
  const rows = () => el('modal-actions').children;
  const select = name => rows().find(b => b.textContent.includes(name)).click();
  el('title-new').click();
  select('New Developer Mode run');
  const box = rows().flatMap(row => row.children).find(b => b.type === 'checkbox');
  assert(!box.checked);
  if (skip) {
    box.checked = true;
    box.onchange();
  }
  select('Ranger');
  const api = scope.Prototype, g = api.game;
  assert.equal(g.s.mode, 'developer');
  assert(g.s.discovered['npe:v1:guidedSequence']);
  assert.equal(g.tutorialSkipped(), skip);
  assert.equal(Campaign.restore(JSON.parse(storage.get(scope.PrototypePersistence.saveKey('developer')))).tutorialSkipped(), skip);
  assert(!storage.has(scope.PrototypePersistence.saveKey('normal')));
  if (skip) continue;
  frame(now);
  now += 10000;
  api.updateHUD();

  const approach = kind => {
    const n = g.zone().npcs.find(n => n.kind === kind);
    Object.assign(g.hero, { x: n.x, y: n.y });
    api.updateHUD();
  };
  const interact = el('touch-interact-button');
  const pulses = () => ['touch-interact-button', 'skill-1', 'charged-skill-1',
    'target-button', 'squad-button', 'joystick'].filter(id => el(id).classList.contains('npe-highlight'));
  g.s.discovered['npe:v1:movement'] = true;
  g.enter('march');
  approach('recruiter');
  assert.notEqual(g.questDestination('quest-barracks')?.kind, 'recruiter');
  interact.click();
  assert(!rows().some(b => /Companion basics|Skip tutorial/.test(b.textContent)));
  api.closeMenu();
  g.briefCompanions();
  assert(!g.s.quests['quest-barracks'].captainBriefed);
  assert(!g.recordBoardTutorialStep('boardOpened'));
  g.enter('vale');
  approach('supplier');
  assert.deepEqual(pulses(), []);
  Object.assign(g.hero, { x: 1500, y: 800 });
  api.updateHUD();
  assert(el('status').textContent.includes('Millhaven'), el('status').textContent);
  el('status').click();
  assert.equal(el('status').textContent, '');
  assert(!g.tutorialSkipped());
  approach('recruiter');
  assert.deepEqual(pulses(), ['touch-interact-button']);
  interact.click();
  assert.equal(g.tutorialStage(), 'practice-normal');
  assert(!rows().some(b => b.textContent.includes('Practice Recall')));
  assert.equal(rows().at(-1).textContent, 'Skip tutorial');
  select('Companion combat skills');
  const text = node => [node.textContent, ...node.children.map(text)].join(' ');
  const skills = text(el('modal-description'));
  for (const name of ['Power Strike', 'Guard', 'Triple Shot', 'Heal']) assert(skills.includes(name), skills);
  assert(!/Locked|Expedition 4|Holy Cleave|Piercing Volley/.test(skills));
  api.closeMenu();
  for (let i = 0; i < 4; i++) {
    api.updateHUD();
    assert.deepEqual(pulses(), []);
  }
  g.s.discovered['npe:v1:tap'] = g.s.discovered['npe:v1:charged'] = true;
  interact.click();
  assert.equal(rows()[0].textContent, 'Practice Recall squad');
  assert(rows()[0].classList.contains('tutorial-highlight'));
  rows()[0].click();
  assert(el('recall-button').classList.contains('tutorial-highlight'));
  assert.deepEqual(pulses(), []);
  el('recall-button').click();
  assert(g.s.quests['quest-barracks'].recallPracticed);
  assert(!rows().some(b => b.textContent.includes('Practice Recall')));
  assert.equal(rows()[0].textContent, 'Continue');
}
console.log('PASS Developer enrollment and skip, Greenwood ownership, excursion, HUD and Recall');
