'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { shell } = require('./helpers/production-shell.cjs');

for (const language of ['en', 'es']) {
  const activeMode = language === 'es' ? 'nightmare' : 'normal';
  const storage = new Map();
  const key = mode => 'azeroth-v4-' + mode;
  const campaigns = ['normal', 'nightmare'].map(mode => [
    key(mode), JSON.stringify(new Campaign(mode, 'ranger', () => 0.9).snapshot()),
  ]);
  for (const [slot, data] of campaigns) storage.set(slot, data);
  storage.set(key('profile'), JSON.stringify({ activeMode, nightmareUnlocked: true }));
  const launch = () => shell(language, 'ranger', { stayOnTitle: true, storage });
  function checkCampaigns() {
    for (const [slot, data] of campaigns) assert.ok(storage.get(slot) === data, slot);
    assert.equal(JSON.parse(storage.get(key('profile'))).activeMode, activeMode);
  }
  function openDeveloper(run) {
    const button = run.elements.get('title-developer');
    assert.equal(button.textContent, language === 'es' ? 'Modo de desarrollo' : 'Developer Mode');
    button.click();
    return run.elements.get('modal-actions').children;
  }
  const first = launch();
  openDeveloper(first)[0].click();
  first.frame(500);
  assert.equal(first.scope.Prototype.started, true);
  assert.equal(first.scope.Prototype.game.s.mode, 'developer');
  assert.ok(storage.has(key('developer')));
  checkCampaigns();

  const restart = launch();
  assert.equal(restart.scope.Prototype.game.s.mode, activeMode);
  const resume = openDeveloper(restart)[0];
  assert.equal(resume.textContent, language === 'es' ? 'Continuar' : 'Continue');
  resume.click();
  restart.frame(500);
  assert.equal(restart.scope.Prototype.started, true);
  assert.equal(restart.scope.Prototype.game.s.mode, 'developer');
  checkCampaigns();

  const replacement = launch();
  const saved = storage.get(key('developer'));
  replacement.scope.confirm = () => false;
  openDeveloper(replacement)[1].click();
  replacement.elements.get('modal-actions').children[1].click();
  assert.ok(storage.get(key('developer')) === saved);
  checkCampaigns();

  storage.set(key('developer'), 'damaged');
  const recovery = launch();
  openDeveloper(recovery);
  assert.equal(recovery.scope.Prototype.game.s.mode, activeMode);
  assert.equal(storage.get(key('developer')), 'damaged');
  checkCampaigns();
  // Try recovery, inspect the first checkpoint, then accept it.
  for (let i = 0; i < 3; i++) recovery.elements.get('modal-actions').children[0].click();
  assert.equal(recovery.scope.Prototype.game.s.mode, 'developer');
  checkCampaigns();
}
