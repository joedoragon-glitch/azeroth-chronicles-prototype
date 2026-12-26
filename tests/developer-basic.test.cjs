'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { shell } = require('./helpers/production-shell.cjs');
Campaign.enableRoguePlaytest();

// Use the real opening pack, preserving the source ID needed to restore a Charm.
function approach(game) {
  const mob = game.zone().enemies.find(e => e.species === 'goblin' && !e.family && !e.guard);
  Object.assign(game.hero, { x: mob.x - 34, y: mob.y });
  return mob;
}
for (const mode of ['normal', 'nightmare', 'developer']) {
  for (const cls of ['ranger', 'paladin', 'mage', 'rogue']) {
    const g = new Campaign(mode, cls, () => 0.5);
    const enemy = approach(g);
    g.s.discovered['npe:v1:enabled'] = g.s.discovered['npe:v1:guidedSequence'] = true;
    assert(g.awaitsHeroAttack(enemy));
    assert(!g.castMovementBasic());
    g.briefCompanions();
    assert.equal(g.awaitsHeroAttack(enemy), cls !== 'rogue');
    assert(!g.s.valeFieldAwakened && !g.s.thornHeroInitiated);
    if (mode === 'developer') {
      assert(!g.castMovementBasic());
      assert(!g.cast(1, enemy.id, false, null, true));
      assert(g.castDeveloperBasic(), cls);
      assert(g.hero.basicCd > 0);
      assert.equal(g.hero.cd[0], 0);
      assert(!g.castDeveloperBasic());
      assert(!g.castMovementBasic());
    } else {
      assert(!g.castDeveloperBasic());
      assert.equal(g.castMovementBasic(), cls === 'rogue');
    }
  }
}
for (const locale of ['en', 'es']) {
  let now = 200;
  const { scope, elements, frame } = shell(locale, 'rogue', {
    seedSave: false, stayOnTitle: true, now: () => now,
    location: { search: '?experience=phone&developer=1' },
  });
  elements.get('title-developer').click();
  const rows = elements.get('modal-actions').children;
  rows.find(b => b.textContent.includes(locale === 'es' ? 'Pícara' : 'Rogue')).click();
  frame(now);
  const api = scope.Prototype, g = api.game;
  const basic = scope.document.body.children.find(b => b.id === 'developer-basic');
  now += 10000;
  api.updateHUD();
  assert.equal(g.s.mode, 'developer');
  assert(basic.hidden);
  g.briefCompanions();
  approach(g);
  // Resolve a deterministic legitimate first bell roll. Don't grant a companion.
  g.s.rogueCharmRng = 12345;
  api.updateHUD();
  assert(!basic.hidden && !basic.disabled);
  assert.equal(basic.textContent, locale === 'es' ? 'Ataque básico' : 'Basic attack');
  basic.click();
  assert(basic.disabled);
  assert.equal(g.s.party.length, 1);
  assert(g.isCharmedCompanion(g.s.party[0]));
  assert.equal(g.tutorialStage(), 'practice-normal');
  assert(!g.s.discovered['npe:v1:tap'] && !g.s.discovered['npe:v1:charged']);
  const restored = Campaign.restore(g.snapshot());
  assert(restored.isCharmedCompanion(restored.s.party[0]));
}
console.log('PASS protected opening, four classes, one Developer basic, bilingual button and restored Charm');

// Seed 0 produces at least eight consecutive rolls above 12%. A fresh
// real primary after restore avoids relying on transient encounter state.
for (const mode of ['normal', 'nightmare', 'developer']) {
  let g = new Campaign(mode, 'rogue', () => 0.5);
  const facts = () => g.s.discovered;
  facts()['npe:v1:enabled'] = facts()['npe:v1:guidedSequence'] = true;
  g.briefCompanions();
  g.s.rogueCharmRng = 0;
  function attempt(campaign) {
    const primary = campaign.zone().enemies.find(e => campaign.rogueCharmProfile(e) &&
      !campaign.s.party.some(u => u.charmOrigin?.typeId === campaign.rogueCharmProfile(e).typeId));
    assert(primary);
    return campaign.rogueCharmAttempt(primary, 1, campaign.zoneId);
  }
  for (let i = 1; i <= 3; i++) {
    assert(!attempt(g));
    assert(facts()['npe:v1:charmMiss' + i]);
    assert.equal(g.s.rogueCharmFailures, 0);
  }
  const snapshot = g.snapshot();
  const skipped = Campaign.restore(structuredClone(snapshot));
  skipped.skipTutorial();
  assert(!attempt(skipped));
  assert.equal(skipped.s.rogueCharmFailures, 1);
  g = Campaign.restore(snapshot);
  g.briefCompanions();
  const rng = g.s.rogueCharmRng;
  assert(!g.rogueCharmAttempt(null, 1, g.zoneId));
  assert.equal(g.s.rogueCharmRng, rng);
  assert(attempt(g), mode + ' fourth eligible attempt');
  assert(facts()['npe:v1:firstCharm']);
  assert(!Object.keys(facts()).some(k => k.startsWith('npe:v1:charmMiss')));
  assert.equal(g.s.party.length, 1);
  g = Campaign.restore(g.snapshot());
  g.s.party[0].hp = 0;
  g.s.rogueCharmRng = 0;
  assert.equal(g.tutorialStage(), 'charm');
  for (let i = 1; i < 8; i++) {
    assert(!attempt(g));
    assert.equal(g.s.rogueCharmFailures, i);
  }
  assert(attempt(g), mode + ' eighth ordinary eligible attempt');
  assert.equal(g.s.rogueCharmFailures, 0);
}
console.log('PASS introductory fourth hit, restore, skipped lesson, fallen first ally and ordinary eighth hit');
