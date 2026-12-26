'use strict';
// Real production-shell interactions: tutorial handoff, Board/map/Codex and
// Rank-2 Barracks first-use. Native combat and actual cargo are covered apart.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { shell } = require('./helpers/production-shell.cjs');
Campaign.enableRoguePlaytest();

function finishBarracks(game) {
  game.zone().props = [];
  game.distanceToRoad = () => 400;
  game.blocked = () => false;
  assert(game.build(), 'native free first Barracks');
  const b = game.zone().buildings.find((x) => x.kind === 'barracks');
  const worker = game.s.party.find((u) => u.order?.type === 'build');
  assert(b && worker);
  Object.assign(worker, { x: b.x, y: b.y });
  game.zone().enemies = [];
  game.updateParty(4.1);
  assert(b.progress >= 4);
  return b;
}
for (const language of ['en', 'es']) {
  const tr = (en, es) => language === 'en' ? en : es;
  const { scope: s, elements: e, storage } = shell(language);
  const g = s.Prototype.game;
  const buttons = () => e.get('modal-actions').children.filter((b) => typeof b.onclick === 'function');
  const click = (label) => {
    const b = buttons().find((x) => x.textContent.startsWith(label));
    assert(b, 'Missing ' + label + ' from ' + buttons().map((x) => x.textContent).join(' / '));
    assert(!b.disabled, 'Disabled ' + label);
    b.click();
  };
  const interactAt = (target) => {
    Object.assign(g.hero, { x: target.x, y: target.y });
    s.Prototype.closeMenu();
    e.get('touch-interact-button').click();
  };
  g.s.discovered['npe:v1:enabled'] = true;
  g.s.discovered['npe:v1:guidedSequence'] = true;
  const base = finishBarracks(g);
  assert(g.s.quests['quest-tutorial-board'].active);
  assert(!g.s.quests['quest-tutorial-board'].boardOpened);
  assert(!g.s.quests['quest-tutorial-gather'].active);
  const board = g.zone().npcs.find((x) => x.kind === 'quests' && x.id === 'board');
  interactAt(board);
  assert.equal(e.get('modal-title').textContent, tr('Quest board', 'Tablón de misiones'));
  assert(g.s.quests['quest-tutorial-board'].boardOpened);
  const name = tr('The Cellar Codex', 'El códice de las bodegas');
  assert(!buttons().some(b => /Thornfang|A Teacher Taken|Una maestra cautiva|Side Quests|Misiones secundarias/.test(b.textContent)));
  click(name);
  assert.equal(e.get('modal-title').textContent, name);
  assert(e.get('modal-description').textContent.includes(tr('goblins and traps', 'goblins y las trampas')));
  click(tr('Show on map', 'Ver en el mapa'));
  assert(g.s.quests['quest-tutorial-board'].mapOpened);
  const cellar = g.mapDestinations().find((place) => place.family === 'side-vale-cellars');
  assert(cellar, 'real cellar entrance is a native map destination');
  const row = e.get('modal-description').querySelectorAll('button').find(x =>
    x.title === tr(cellar.name, 'Antiguas bodegas del huerto'));
  assert(row && !row.disabled, cellar.name);
  // Show on map may already select the cellar. A second click closes its route.
  if (row.getAttribute('aria-pressed') !== 'true') row.click();
  const choice = buttons().find(b => b.className === 'atlas-choice' && b.textContent.includes(row.title));
  if (choice) choice.click();
  assert(!g.s.quests['quest-tutorial-board'].navigationUsed, 'preview alone never counts');
  assert(!buttons().some(b => b.className === 'atlas-go'));
  click(tr('Track quest', 'Seguir misión'));
  assert.equal(s.Prototype.trackedQuest, 'quest-tutorial-board');
  assert(!g.hero.order?.navigation, 'tracking leaves movement to the player');
  assert(g.s.quests['quest-tutorial-board'].navigationUsed);
  assert(!g.s.quests['quest-tutorial-board'].paid, 'actual Codex still required');
  const midway = Campaign.restore(g.snapshot());
  assert(midway.s.quests['quest-tutorial-board'].navigationUsed);
  g.enter('side-vale-cellars');
  const book = g.zone().npcs.find((x) => x.kind === 'critical-codex');
  assert(book);
  interactAt(book);
  assert(g.s.quests['quest-tutorial-board'].paid);
  assert.equal(e.get('modal-title').textContent,
    tr('Critical executions', 'Ejecuciones críticas'));
  assert.equal(g.criticalCodexCount(), 1, 'the lesson credits the collected book once');
  if (language === 'es') {
    const lesson = e.get('modal-description').textContent;
    assert(lesson.includes('probabilidad crítica de tu personaje'),
      'Codex tutorial addresses the selected character without assuming masculine gender');
    assert(!lesson.includes('probabilidad crítica de tu héroe'));
  }
  assert(Campaign.restore(g.snapshot()).s.quests['quest-tutorial-board'].paid);
  click(tr('Continue', 'Continuar'));
  assert.equal(e.get('modal-title').textContent, tr('Quest board', 'Tablón de misiones'));
  assert(e.get('modal-description').textContent.includes('Millhaven'));
  assert(!g.hero.order?.navigation);
  assert(Campaign.restore(g.snapshot()).s.discovered['npe:v1:cellarReturn']);
  g.enter('vale');
  interactAt(g.zone().npcs.find(n => n.kind === 'recruiter'));
  assert(g.s.discovered['npe:v1:cellarReturn']);
  interactAt(g.zone().npcs.find(n => n.id === 'board'));
  const teacher = tr('A Teacher Taken', 'Una maestra cautiva');
  const stores = tr('First in Line', 'Los primeros de la cola');
  for (const name of [teacher, stores, tr('An Unfinished Retreat', 'Un retiro inconcluso')])
    assert(buttons().some(b => b.textContent.startsWith(name)), name + JSON.stringify(buttons().map(b => b.textContent)));
  assert(e.get('modal-description').textContent.includes(tr('Western road observer', 'observador del camino occidental')));
  const saved = Campaign.restore(JSON.parse(storage.get('azeroth-v5-normal')));
  assert(!saved.s.discovered['npe:v1:cellarReturn']);
  assert(saved.s.discovered['npe:v1:observerIntro']);
  click(stores);
  assert(!g.s.quests['quest-2'].active);
  click(tr('Accept quest', 'Aceptar misión'));
  assert(Campaign.restore(JSON.parse(storage.get('azeroth-v5-normal'))).s.quests['quest-2'].active);
  interactAt(g.zone().npcs.find(n => n.id === 'board'));
  click(teacher);
  assert(!buttons().some(b => b.textContent === tr('Navigate', 'Ir')));
  click(tr('Track quest', 'Seguir misión'));
  assert.equal(s.Prototype.trackedQuest, 'quest-0');
  interactAt(g.zone().npcs.find(n => n.thornReport));
  const report = e.get('modal-description').textContent;
  assert(report.includes(tr('boss', 'jefe')) && report.includes(tr('captain', 'capitán')) && report.includes('Scornfang'), report);
  assert(!Campaign.restore(JSON.parse(storage.get('azeroth-v5-normal'))).s.discovered['npe:v1:observerIntro']);
  assert.equal(g.criticalCodexCount(), 1);
  assert(!g.s.quests['quest-2'].paid && !g.s.quests['quest-0'].paid);
  click(stores);
  assert.equal(s.Prototype.trackedQuest, 'quest-2');
  assert(!g.hero.order?.navigation);
  interactAt(g.zone().npcs.find(n => n.thornReport));
  assert(!e.get('modal-description').textContent.includes('Scornfang'));
  // A previous Board visit must not be erased merely to restart its cue.
  assert(g.s.discovered['vale:quest-board-intro']);

  // A player who finished both errands independently still sees the Board
  // without being redirected to a completed rescue or side quest.
  g.s.discovered['npe:v1:cellarReturn'] = true;
  g.s.rescued.thorn = true;
  Object.assign(g.s.quests['quest-2'], { done: true, paid: true, active: false });
  interactAt(g.zone().npcs.find(n => n.id === 'board'));
  assert(!buttons().some(b => b.textContent.startsWith(stores)));
  assert(!g.s.discovered['npe:v1:observerIntro']);
  assert(!g.s.discovered['npe:v1:cellarReturn']);

  const gatherUI = shell(language);
  const h = gatherUI.scope.Prototype.game;
  const el = gatherUI.elements;
  const options = () => el.get('modal-actions').children.filter((x) => typeof x.onclick === 'function');
  const press = (name) => {
    const button = options().find((x) => x.textContent.startsWith(name));
    assert(button && !button.disabled, name + ': ' + options().map((x) => x.textContent).join(' / '));
    button.click();
  };
  const camp = finishBarracks(h);
  h.s.expeditionRank = 2;
  Object.assign(h.hero, { x: camp.x, y: camp.y });
  gatherUI.scope.Prototype.closeMenu();
  el.get('touch-interact-button').click();
  press(tr('Operations', 'Operaciones'));
  assert(!h.s.quests['quest-tutorial-gather'].active, 'mere Barracks entry is not a trigger');
  press(tr('Gather resources', 'Recoger recursos'));
  assert.equal(el.get('modal-title').textContent, tr('Gathering basics', 'Lo básico de la recolección'));
  assert(h.s.quests['quest-tutorial-gather'].active);
  assert(Campaign.restore(h.snapshot()).s.quests['quest-tutorial-gather'].active);
  press(tr('Choose a tribute source', 'Elegir una fuente de tributo'));
  const sourceChoice = options().find((x) => /Recover Dark Lord Tribute|Recuperar el tributo/i.test(x.textContent));
  assert(sourceChoice && !sourceChoice.disabled, 'real local resource action');
  sourceChoice.click();
  assert(h.s.quests['quest-tutorial-gather'].gatherStarted);
  assert(h.s.gatheringTarget, 'real saved worker intent');
  assert(JSON.parse(gatherUI.storage.get('azeroth-v5-normal')).quests['quest-tutorial-gather'].gatherStarted);
}
// A real Captain interaction must match all four playable heroes in BOTH
// languages; the Spanish copy genders the fictional Mage/Rogue, not the user.
for (const language of ['en', 'es']) {
  for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
    const { scope: scope, elements } = shell(language, cls);
    const game = scope.Prototype.game;
    const captain = game.zone().npcs.find((n) => n.kind === 'recruiter');
    Object.assign(game.hero, { x: captain.x, y: captain.y });
    elements.get('touch-interact-button').click();
    assert.equal(elements.get('modal-title').textContent,
      cls === 'rogue'
        ? language === 'es' ? 'Encantamiento' : 'Charm'
        : language === 'es' ? 'Conoce a tu compañía' : 'Meet your company');
    const text = elements.get('modal-description').textContent;
    const expected = cls === 'rogue'
      ? language === 'es' ? '¿Has venido sola?' : 'You came here alone?'
      : language === 'es' ? 'No pierdas de vista a tus compañeros' : 'Be mindful of your companions';
    assert(text.includes(expected), cls + '/' + language + ': class-aware Captain dialogue');
    assert(!text.includes('You begin alone'), 'old class-insensitive wording absent');
    assert.equal(game.questDefs()[0].objective.includes('Charm an eligible monster'),
      cls === 'rogue', 'first quest objective is accurate for the playable class');
  }
}
for (const language of ['en', 'es']) {
  const t = (en, es) => language === 'es' ? es : en;
  const { scope: s, elements: e } = shell(language, 'rogue');
  const g = s.Prototype.game;
  assert.equal(g.s.party.length, 0);
  const captain = g.zone().npcs.find((n) => n.kind === 'recruiter');
  Object.assign(g.hero, { x: captain.x, y: captain.y });
  e.get('touch-interact-button').click();
  assert.equal(e.get('modal-title').textContent, t('Charm', 'Encantamiento'));
  const charmBriefing = e.get('modal-description').textContent;
  assert(charmBriefing.includes(t('You came here alone?', '¿Has venido sola?')));
  assert(!charmBriefing.includes('12% chance'), 'mechanical probability belongs to the Skill Journal');
  assert(!/Barracks|cuartel|Recall|Reagrupar|gather|recolectar/.test(charmBriefing));
  assert(!e.get('modal-description').textContent.includes('Soldier: close combat'));
  const firstCharm = e.get('modal-actions').children.find((b) =>
    b.textContent.startsWith(t('Find your first companion', 'Consigue tu primer compañero')));
  assert(firstCharm);
  assert(!e.get('modal-actions').children.some((b) =>
    b.textContent.startsWith('Practice Recall squad')));
  assert.equal(g.tutorialStage(), 'charm');
  // A lawful Charm changes the actual tutorial dialogue. Losing that ally
  // never resets the copy to "first Charm" or awards a fictitious companion.
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  firstCharm.click();
  s.Prototype.updateHUD();
  const guidance = e.get('status');
  const expectedGuidance = t(
    "Your first companion\nLeave town and look for a monster. Get close enough to attack it automatically with your bell. If you don't manage to charm it, try another one.",
    'Tu primer compañero\nSal del pueblo y busca algún monstruo. Acércate lo suficiente para atacarlo automáticamente con tu cascabel. Si no consigues encantarlo, prueba con otro.',
  );
  assert.equal(guidance.textContent, expectedGuidance);
  assert(guidance.classList.contains('charm-lesson'));
  Object.assign(g.hero, { x: 1100, y: 600 });
  assert(!g.inMillhavenSanctuary(), 'Charm fixture is outside sanctuary');
  const foe = g.makeEnemy(
    { species: 'goblin', name: 'Lawful onboarding encounter', level: 1,
      hp: 10000, damage: 0, gold: 0, xp: 0 },
    { x: g.hero.x + 55, y: g.hero.y },
  );
  foe.aggro = true;
  g.zone().enemies = [foe];
  g.s.rogueCharmRng = 12345;
  assert(g.cast(1, foe.id, false, null, true), 'native Rogue automatic Charm attempt');
  assert(g.s.party.some((u) => g.isCharmedCompanion(u)), 'actual lawful companion earned');
  s.Prototype.updateHUD();
  assert(!guidance.classList.contains('charm-lesson'), 'first Charm reminder retires after native success');
  Object.assign(g.hero, { x: captain.x, y: captain.y });
  s.Prototype.closeMenu();
  e.get('touch-interact-button').click();
  assert(e.get('modal-description').textContent.includes(
    t('Be mindful of your companions', 'No pierdas de vista a tus compañeros')));
  const charmed = g.s.party.find((u) => g.isCharmedCompanion(u));
  charmed.hp = 0;
  s.Prototype.closeMenu();
  e.get('touch-interact-button').click();
  assert(e.get('modal-description').textContent.includes(
    t('What happened to your companion?', '¿Qué le pasó a tu compañero?')));
  assert(e.get('modal-actions').children.some((b) =>
    b.textContent.startsWith(t('Recover or Charm a companion',
      'Recuperar o encantar a un compañero'))));
  assert(!e.get('modal-actions').children.some((b) =>
    b.textContent.startsWith(t('Find your first companion',
      'Consigue tu primer compañero'))));
}
console.log('PASS four-class EN/ES Captain dialogue and Rogue Charm/resume, Board, map, gathering');

// Controlled rank/rescue/TRUE fixtures exercise the production menu, not earned campaign play.
for (const cls of ['paladin', 'mage', 'ranger']) {
  const { scope: s, elements: e } = shell('en', cls);
  const g = s.Prototype.game;
  g.s.discovered['npe:v1:guidedSequence'] = true;
  const base = finishBarracks(g);
  const buttons = () => e.get('modal-actions').children.filter(x => typeof x.onclick === 'function');
  const has = label => buttons().some(x => x.textContent.startsWith(label));
  const press = label => {
    const b = buttons().find(x => x.textContent.startsWith(label));
    assert(b && !b.disabled, cls + ': ' + label + ' missing or disabled');
    b.click();
  };
  const open = () => {
    s.Prototype.closeMenu();
    Object.assign(g.hero, { x: base.x, y: base.y });
    e.get('touch-interact-button').click();
  };
  open();
  assert(has('Treat wounds') && has('Recovery') && has('Manage active group') && has('Expedition Skill'));
  assert(!has('Company') && !has('Operations') && !has('Boss pet collection'));
  press('Manage active group');
  press('Inspect');
  assert(has('Rest') || has('Add '), 'native companion management remains available');
  g.s.expeditionRank = 2;
  open();
  assert(!has('Full Barracks') && !has('Upgrade to Full Barracks'));
  press('Company');
  assert(has('Recruit companions') && has('How Mastery works') && !has('Boss pet collection'));
  open();
  press('Operations');
  assert(has('Gather resources') && !has('Resource expeditions'));
  g.s.rescued.thorn = true;
  open();
  press('Training');
  assert(has('Rescued specialists'));
  g.s.true.thorn = true;
  open();
  press('Company');
  assert(has('Boss pet collection'));
  press('Boss pet collection');
  assert(buttons().some(x => x.textContent.includes('Recruitable')));
  assert(!buttons().some(x => x.textContent.includes('Locked')));
  g.s.expeditionRank = 3;
  open();
  assert(!has('Upgrade to Full Barracks') && !has('Full Barracks'));
  g.s.expeditionRank = 4;
  open();
  assert(has('Upgrade to Full Barracks'));
}
console.log('PASS guided Barracks rank and earned service disclosure');

// Controlled positioning, real Recall and service interactions. No visit flags injected.
for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
  const { scope: s, elements: e, storage } = shell('en', cls);
  const g = s.Prototype.game;
  g.s.discovered['npe:v1:guidedSequence'] = true;
  g.briefCompanions();
  if (cls === 'rogue') {
    g.s.mercyTime = 0;
    g.s.valeFieldAwakened = true;
    g.zone().props = [];
    Object.assign(g.hero, { x: 1100, y: 600 });
    const foe = g.makeEnemy(
      { species: 'goblin', name: 'Tour fixture', level: 1, hp: 10000, damage: 0, gold: 0, xp: 0 },
      { x: g.hero.x + 55, y: g.hero.y },
    );
    foe.aggro = true;
    g.zone().enemies = [foe];
    g.s.rogueCharmRng = 12345;
    assert(g.cast(1, foe.id, false, null, true));
    assert(g.isCharmedCompanion(g.s.party[0]));
    g.zone().enemies = [];
  }
  assert(g.recallParty());
  const visit = target => {
    s.Prototype.closeMenu();
    Object.assign(g.hero, { x: target.x, y: target.y });
    e.get('touch-interact-button').click();
  };
  const buttons = () => e.get('modal-actions').children.filter(x => typeof x.onclick === 'function');
  const press = label => {
    const b = buttons().find(x => x.textContent.startsWith(label));
    assert(b && !b.disabled, cls + ' needs ' + label + ' in ' + buttons().map(x => x.textContent));
    b.click();
  };
  for (const stop of ['board', 'supplies', 'refuge']) {
    assert.equal(g.tutorialTownVisit(), stop, cls);
    visit(g.questDestination('quest-barracks'));
    if (stop === 'refuge') press('Got it');
    const restored = Campaign.restore(JSON.parse(storage.get('azeroth-v5-normal')));
    assert.equal(restored.tutorialStage(), g.tutorialStage(), cls + ' resume after ' + stop);
  }
  assert.equal(g.tutorialStage(), 'brief-barracks');
  visit(g.questDestination('quest-barracks'));
  const briefing = e.get('modal-description').textContent;
  assert(briefing.includes('stone bridge') && briefing.includes('camp gear'));
  assert(briefing.includes('build more') && briefing.includes(Campaign.rules.balance.barracks.buildCost + ' crowns'));
  assert(!briefing.includes('FREE'));
  g.s.recallActive = false;
  assert(g.guidedBarracksSite());
  assert(!g.build(), 'the Captain’s location cannot start the guided build');
  assert(!g.tutorialBarracksReady());
  assert(!e.get('menu-button').classList.contains('tutorial-highlight'));
  const restored = Campaign.restore(JSON.parse(storage.get('azeroth-v5-normal')));
  restored.s.recallActive = false;
  assert(!restored.build(), 'the site survives a v5 reload');
  assert.equal(restored.questDestination('quest-barracks').id, 'first-company-bend');
  restored.skipTutorial();
  restored.hero.gold = 19;
  assert(!restored.build() && !restored.hasAnyBarracks());
  restored.hero.gold = 20;
  assert(restored.build(), 'skipping restores ordinary placement in town');
  assert.equal(restored.hero.gold, 0);
  s.Prototype.closeMenu();
  Object.assign(g.hero, { x: 1330, y: 1000 });
  assert(g.tutorialBarracksReady(), cls + ' ready at the bend');
  const balance = g.hero.gold;
  e.get('menu-button').click();
  assert.equal(buttons()[0].textContent, 'Establish Basic Barracks');
  press('Establish Basic Barracks');
  assert.equal(g.hero.gold, balance);
  const base = g.zone().buildings.find(b => b.kind === 'barracks');
  assert(!g.inMillhavenSanctuary(base));
  assert(g.distanceToRoad(g.zone(), base) >= 175);
  assert(!g.guidedBarracksSite(), 'only the first construction is bound to this site');
  for (let i = 0; i < 320 && base.progress < 4; i++) g.tick(0.05);
  assert(base.progress >= 4, cls + ' builder can reach the plot and finish');
  assert(g.s.quests['quest-tutorial-board'].active);
  assert.equal(g.questDestination('quest-tutorial-board').id, base.id);
  e.get('menu-button').click();
  assert.equal(buttons()[0].textContent, 'Establish Basic Barracks · 20 crowns');
  const ordinary = Campaign.restore(g.snapshot());
  Object.assign(ordinary.hero, { x: 810, y: 730, gold: 20 });
  assert(ordinary.build(), 'a second Barracks can still be ordered in town');
  assert.equal(ordinary.hero.gold, 0);
  visit(base);
  assert.equal(g.questDestination('quest-tutorial-board').id, 'board');
  press('Recovery');
  if (cls === 'rogue') {
    press('Rogue · Keep fallen');
    assert.equal(g.s.rogueFallenCharmSlotPolicy, 'keep');
  }
  g.s.expeditionRank = 4;
  base.full = true;
  visit(base);
  press('Operations');
  press('Resource expeditions');
}
console.log('PASS four-class town service visits, v5 resume, recovery and Full Barracks access');

// A skip is a saved teaching choice. It must not simulate earned progression.
for (const language of ['en', 'es']) {
  const {scope, elements, storage} = shell(language, language === 'es' ? 'rogue' : 'paladin');
  const game = scope.Prototype.game;
  game.s.discovered['npe:v1:enabled'] = game.s.discovered['npe:v1:guidedSequence'] = true;
  const captain = game.zone().npcs.find(n => n.kind === 'recruiter');
  Object.assign(game.hero, {x: captain.x, y: captain.y});
  scope.Prototype.updateHUD();
  elements.get('touch-interact-button').click();
  const skip = () => elements.get('modal-actions').children.find(b =>
    b.textContent === (language === 'es' ? 'Omitir tutorial' : 'Skip tutorial')).click();
  const gold = game.hero.gold;
  skip();
  assert(!game.tutorialSkipped());
  elements.get('close-button').click();
  assert(!game.tutorialSkipped());
  skip();
  skip();
  const restored = Campaign.restore(JSON.parse(storage.get('azeroth-v5-normal')));
  restored.checkQuests();
  assert(restored.tutorialSkipped());
  assert.equal(restored.activeTutorialQuests().length, 0);
  assert.equal(restored.tutorialTownVisit(), null);
  assert.equal(restored.barracksBuildCost(), 20);
  assert.equal(restored.hero.gold, gold);
  assert.equal(restored.hero.level, 1);
  assert(!restored.s.rescued.thorn && !restored.s.quests['quest-barracks'].paid);
  assert(!restored.s.quests['quest-1'].active);
}
for (const mode of ['normal','nightmare']) {
  const g = new Campaign(mode);
  const sunset = () => {
    const cycle = Campaign.rules.dayCycle;
    g.s.clock = cycle.nightAt - cycle.twilightSeconds - 0.1;
    g.advanceDaylight(0.2);
  };
  sunset();
  sunset();
  assert.equal(g.notices.filter(n => n.text === 'Monsters grow stronger at night.').length, mode === 'normal' ? 1 : 0);
}
console.log('PASS confirmed Captain skip, v5 resume and first sunset');

// Guided dialogue is distinct from legacy Recall-first saves, and the actual
// native receipts control the debrief. These are controlled routing fixtures;
// real casts and Recall remain covered by the existing onboarding suites.
for (const language of ['en', 'es']) {
  const t = (en, es) => language === 'es' ? es : en;
  for (const cls of ['paladin', 'mage', 'ranger']) {
    const { scope, elements: e } = shell(language, cls);
    const g = scope.Prototype.game;
    Object.assign(g.s.discovered, {'npe:v1:enabled': true, 'npe:v1:guidedSequence': true});
    const captain = g.zone().npcs.find(n => n.kind === 'recruiter');
    const speak = () => {
      scope.Prototype.closeMenu();
      Object.assign(g.hero, {x: captain.x, y: captain.y});
      e.get('touch-interact-button').click();
      return e.get('modal-description').textContent;
    };
    assert(speak().includes(t('Keep quiet, you will get us in trouble', 'Habla bajo, nos vas a meter en problemas')));
    assert(speak().includes(t('Back already?', '¿Ya de vuelta?')));
    g.s.discovered['npe:v1:tap'] = true;
    assert(speak().includes(t('Back already?', '¿Ya de vuelta?')));
    g.s.discovered['npe:v1:charged'] = true;
    const debrief = speak();
    assert(debrief.includes(t('Half the region moved out, half the kingdom moved in', 'La mitad de la región se fue y la mitad del reino vino a instalarse aquí')));
    assert(debrief.includes(t('Be mindful of your companions', 'No pierdas de vista a tus compañeros')));
    assert(speak().includes(t('Be mindful of your companions', 'No pierdas de vista a tus compañeros')));
    assert(!e.get('modal-description').textContent.includes(t('Half the region', 'La mitad de la región')), 'debrief is not repeated after Recall briefing');
    assert(!g.s.quests['quest-barracks'].recallPracticed, 'speaking never grants Recall');
  }
}
console.log('PASS bilingual Captain welcome, early return, earned debrief and Recall dialogue routing');
