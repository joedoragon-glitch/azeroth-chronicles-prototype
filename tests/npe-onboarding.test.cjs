'use strict';
// Onboarding is a presentation observer, not an authority for combat or quests.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { shell } = require('./helpers/production-shell.cjs');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');

Campaign.enableRoguePlaytest();
const prefix = 'npe:v1:';
const classes = ['paladin', 'mage', 'ranger', 'rogue'];
const has = (g, lesson) => g.s.discovered[prefix + lesson] === true;

for (const language of ['en', 'es']) {
  const creator = shell(language, 'paladin', {stayOnTitle: true, seedSave: false});
  creator.elements.get('title-new').click();
  const rows = () => creator.elements.get('modal-actions').children;
  const checkbox = () => rows().flatMap(row => row.children).find(el => el.type === 'checkbox' && el.getAttribute('aria-label') === (language === 'es' ? 'Omitir tutorial' : 'Skip tutorial'));
  rows().find(b => b.classList.contains('class-character-choice')).click();
  rows().find(b => b.classList.contains('menu-primary')).click();
  assert.equal(checkbox().checked, false);
  assert.equal(checkbox().getAttribute('aria-label'), language === 'es' ? 'Omitir tutorial' : 'Skip tutorial');
  checkbox().checked = true;
  checkbox().onchange();
  creator.elements.get('close-button').click();
  rows().find(b => b.classList.contains('menu-primary')).click();
  assert(checkbox().checked, 'returning to setup retains the choice');
  rows().find(b => b.classList.contains('menu-primary')).click();
  const skipped = Campaign.restore(JSON.parse(creator.storage.get('azeroth-v5-normal')));
  assert(skipped.tutorialSkipped());
  assert.equal(skipped.barracksBuildCost(), 20);
  assert.equal(skipped.activeTutorialQuests().length, 0);
  assert(!creator.scope.Prototype.game.noticeHistory.some(n => n.tutorialArrival));
  const old = shell(language);
  assert(!has(old.scope.Prototype.game, 'enabled'), 'legacy save is not enrolled');
  assert(
    !old.scope.Prototype.game.noticeHistory.some((n) => n.tutorialArrival),
    'legacy Continue does not replay a new-game introduction',
  );

  for (const cls of classes) {
    let now = 0;
    const options = { now: () => now, location: {search:'?experience=phone'} };
    const first = shell(language, cls, { ...options, stayOnTitle: true, seedSave: false });
    const buttons = () => first.elements.get('modal-actions').children;
    first.elements.get('title-new').click();
    const cards = buttons().filter((b) => b.classList.contains('class-character-choice'));
    assert.equal(cards.length, classes.length);
    cards[classes.indexOf(cls)].click();
    buttons().find(b => b.classList.contains('menu-primary')).click();
    const begin = buttons().find((b) => /^(Begin Adventure|Comenzar aventura)/.test(b.textContent));
    assert(begin && !begin.disabled, 'explicit begin after hero selection');
    begin.click();
    const newGame = first.scope.Prototype.game;
    assert.equal(newGame.hero.class, cls);
    assert(!newGame.tutorialSkipped());
    assert.equal(newGame.barracksBuildCost(), 0);
    assert(has(newGame, 'enabled'), 'only a deliberately created run is enrolled');
    assert(has(newGame, 'guidedSequence'), 'new run opts into reordered lessons');
    assert(has(Campaign.restore(JSON.parse(first.storage.get('azeroth-v5-normal'))), 'enabled'));
    // Landscape geometry represents a compact left vitals dock with no
    // update action. The opening premise alone may cover that dock.
    first.scope.innerWidth = 852;
    first.scope.innerHeight = 393;
    first.elements.get('hud').getBoundingClientRect = () => ({
      left: 12, right: 198, top: 8, bottom: 64,
    });
    first.frame(now);
    assert(first.scope.Prototype.started, 'no mandatory tutorial modal delays entry');
    first.elements.get('update-button').hidden = true;
    first.scope.Prototype.updateHUD();
    const arrivalHost = first.elements.get('message');
    assert.equal(arrivalHost.style.width, '828px', 'arrival uses the full safe landscape width');
    assert.equal(arrivalHost.style.left, '426px', 'arrival is centered across the landscape');
    now += 9100;
    first.scope.Prototype.updateHUD();
    assert.equal(arrivalHost.style.width, '634px', 'expiry restores the normal HUD-safe top rail');
    assert.equal(arrivalHost.style.left, '523px', 'normal notice rail again excludes vitals');
    const movementHost = first.elements.get('status');
    assert(movementHost.classList.contains('movement-lesson'), 'movement has its own reading layout');
    assert.equal(movementHost.textContent, language === 'es'
      ? 'Movimiento\nArrastra el dedo en la zona izquierda para moverte. Toca a un aldeano para acercarte y hablar.\nEn terreno libre, mantén pulsado 0,35 segundos y suelta. Un toque breve no te mueve.'
      : 'Movement\nDrag on the left to steer. Tap a villager to walk over and talk.\nOn open ground, hold for 0.35 seconds, then release. A quick tap won’t move you.');

    assert(newGame.noticeHistory.some((n) => n.tutorialArrival), 'arrival premise is queued');
    assert(first.scope.Prototype.save(), 'ordinary save remains available');
    // A normal resume must not simulate a crash: the real pagehide path
    // disarms the restart guard while preserving the campaign.
    for (const listener of first.events.pagehide || []) listener();

    // Re-enter through the same production Continue path, retaining the
    // normal frame callback (the shell handles initial scene preparation).
    const app = shell(language, cls, { ...options, storage: first.storage });
    const api = app.scope.Prototype;
    const g = api.game;
    assert(api.started && has(g, 'enabled'));
    assert.equal(g.hero.class, cls);
    // The production-shell element factory does not index an assigned id.
    // A real DOM returns the same skill button from both lookup routes.
    for (const button of app.elements.get('skills').children)
      app.elements.set(button.id, button);
    const step = (seconds = 0.025) => {
      for (let left = seconds; left > 1e-7; left -= 0.025) {
        now += Math.min(left, 0.025) * 1000;
        app.frame(now);
      }
      api.updateHUD();
    };

    // Actual Captain interaction: no synthetic tutorial completion event.
    const captain = g.zone().npcs.find((n) => n.kind === 'recruiter');
    assert(captain);
    Object.assign(g.hero, { x: captain.x, y: captain.y });
    app.elements.get('touch-interact-button').click();
    assert(has(g, 'interaction'), 'successful NPC interaction is remembered');
    assert(api.save(), 'normal save persists learning facts');
    const restored = Campaign.restore(JSON.parse(app.storage.get('azeroth-v5-normal')));
    assert(has(restored, 'interaction'));
    assert(!has(restored, 'tap') && !has(restored, 'charged'));
    api.closeMenu();

    if (cls !== 'rogue') {
      Object.assign(g.hero, { x: 1100, y: 600 });
      g.zone().enemies = [];
      api.updateHUD();
      assert(!app.elements.get('skill-1').classList.contains('hud-concealed'), 'quiet field inspection');
      assert(!has(g,'combatIntro') && !has(g,'manual') && !has(g,'skillJournal'));
      assert(app.elements.get('status').textContent.includes(language === 'es' ? 'Diario de habilidades' : 'Skill journal'), app.elements.get('status').textContent);
    }

    // This existing pursuit/queue regression also exercises backward
    // compatibility for an enrolled pre-redesign Rogue save. The new
    // sequence has its own native Charm and two-form regression below.
    delete g.s.discovered[prefix + 'guidedSequence'];
    // Controlled native combat fixture, not an earned campaign playthrough.
    // All lessons below are observed from the production cast resolvers.
    completeFieldOpening(g);
    Object.assign(g.hero, { x: 1100, y: 600, order: null, basicCd: 100, hp: 1000, maxHp: 1000, mp: 1000, maxMp: 1000 });
    g.s.thornHeroInitiated = true;
    g.zone().props = [];
    g.zone().buildings = [];
    g.zone().npcs = [];
    g.s.party = [];
    g.s.mercyTime = 0;
    api.updateHUD();
    assert(!has(g,'combatIntro'));
    assert(app.elements.get('skill-1').classList.contains('hud-concealed'));
    // Real keyboard movement, independent of combat or an artificial
    // objective credit. Keep the fixture in the same clear test area.
    g.zone().enemies = [];
    const startX = g.hero.x;
    for (const fn of app.events.keydown || []) fn({ code: 'KeyD', preventDefault() {} });
    step(0.25);
    for (const fn of app.events.keyup || []) fn({ code: 'KeyD', preventDefault() {} });
    assert(g.hero.x > startX, cls + ' native movement');
    assert(has(g, 'movement'), 'movement observed from actual simulation');
    assert(!app.elements.get('status').classList.contains('movement-lesson'), 'normal hint layout returns after movement');
    Object.assign(g.hero, { x: 1100, y: 600, order: null });
    const make = (name, x) => {
      const e = g.makeEnemy(
        { species: 'goblin', name, level: 1, hp: 100000, damage: 0, gold: 0, xp: 0 },
        { x, y: 600 },
      );
      e.aggro = true;
      return e;
    };
    const a = make('Onboarding target A', 1175);
    const b = make('Onboarding target B', 1190);
    assert(!g.inMillhavenSanctuary(), 'combat fixture is outside sanctuary');
    g.zone().enemies = [a, b];
    g.s.projectiles = [];
    g.rogueCharmAttempt = () => false;
    g.updateEnemies = g.updateParty = g.updatePacks = g.updateElites = () => {};
    g.updateNight = () => {};
    api.renderer.screen = () => ({ x: 150, y: 150 });

    if (cls === 'ranger') {
      g._tacticalRegroups = new Map([[a.id, { phase: 'escape',
        anchor: { x: a.x, y: a.y }, fleeRemaining: 2 }]]);
      assert(g.castReactiveHawk(), 'native automatic Hawk release');
      step();
      assert(!has(g, 'manual') && !has(g, 'charged'),
        'reactive Hawk is not deliberate manual input');
      g._tacticalRegroups.clear();
      g._heroSkillEffects = [];
      g.hero.chargedCd[0] = 0;
    }
    // A cooldown rejection is not credited as a manual execution.
    g.hero.cd[0] = 20;
    assert.equal(g.cast(1, a.id, false), false);
    step();
    assert(!has(g, 'tap') && !has(g, 'charged'));
    assert(has(g,'combatIntro') && !has(g,'manual'), 'lesson begins before a cast');
    assert(!app.elements.get('skill-1').classList.contains('hud-concealed'));
    assert(has(Campaign.restore(g.snapshot()),'combatIntro'));
    g.zone().enemies = [];
    api.updateHUD();
    assert(!app.elements.get('skill-1').classList.contains('hud-concealed'), 'sticky after danger passes');
    g.zone().enemies = [a,b];

    g.hero.basicCd = 0;
    assert(g.castMovementBasic(), cls + ' native automatic attack');
    step();
    assert(has(g, 'basic'));
    assert(!has(g, 'tap'), 'automatic attacks do not count as taps');

    // Each class exercises a normal first input in English and a charged
    // first input in Spanish. Neither run must demonstrate both forms.
    const charged = language === 'es';
    const skill = app.elements.get('skill-1');
    const firstSkill = charged ? app.elements.get('charged-skill-1') : skill;
    const press = { pointerId: 23, pointerType: 'touch', button: 0, preventDefault() {} };
    g.hero.cd[0] = g.hero.chargedCd[0] = 0;
    g.hero.basicCd = 100;
    g.hero.order = null;
    g.manualHeroTargetId = null;
    g.manualHeroTargetLocked = false;
    g.s.heroTarget = null;
    const distance = g.heroSkillRange(1, charged) + 35;
    assert(distance + 20 <= 680, cls + ' first-use pursuit fixture within visible acquisition radius');
    a.x = g.hero.x + distance;
    b.x = a.x + 20;
    a.y = b.y = g.hero.y;
    api.updateHUD();
    // Native status feedback has priority. Let any short receipt expire
    // before asserting the tutorial rather than wiping warnings in the test.
    for (let i = 0; i < 32 && !skill.classList.contains('npe-highlight'); i++) step(0.25);
    const status = app.elements.get('status');
    assert(
      skill.classList.contains('npe-highlight'),
      cls + ' Skill 1 highlighted in first combat; status=' + status.textContent +
        '; tier=' + status.dataset.noticeTier + '; paused=' + api.paused +
        '; zone=' + g.zoneId + '; learned=' + JSON.stringify(g.s.discovered),
    );
    assert.equal(status.dataset.noticeTier, 'tutorial');
    assert(status.textContent.length <= 120, 'short contextual cue');
    assert(status.textContent.includes(language === 'es' ? 'automáticos' : 'automatic'));
    assert(status.textContent.includes(language === 'es' ? 'cargada' : 'charge'));
    firstSkill.onpointerdown(press);
    firstSkill.onpointerup(press);
    assert(has(g, 'manualInput'), 'actual first tap remembered');
    assert(!skill.classList.contains('npe-highlight'), 'first tap removes the highlight');
    if (charged) {
      for (let i = 0; i < 40 && !g.hero.order; i++) step();
    }
    assert.equal(g.hero.order?.type, 'skill-approach', cls + ' first input approaches without a prior target lock');
    assert.equal(g.hero.order.id, a.id, 'nearest eligible visible foe selected');
    assert.equal(g.hero.order.charged, charged);
    assert.equal(g.hero.cd[0], 0, 'approach does not consume cooldown');
    assert(!has(g, 'manual'), 'movement is not a completed cast');
    assert.equal(g.snapshot().hero.order, null, 'transient pursuit is not persisted');
    for (let i = 0; i < 100 && !has(g, 'manual'); i++) step();
    assert(has(g, 'manual'), cls + ' actual cast after approach completes the lesson');
    assert(has(g, charged ? 'charged' : 'tap'));
    assert(!has(g, charged ? 'tap' : 'charged'), 'the other form is not required');
    if (charged && g.independentSkillForms(1)) {
      assert(g.hero.chargedCd[0] > 0);
      assert.equal(g.hero.cd[0], 0, 'Hawk leaves Silver Thread ready');
      assert(!status.textContent.includes(language === 'es' ? 'encolar' : 'queue'));
      skill.onpointerdown(press);
      skill.onpointerup(press);
      step(0.05);
      for (let i = 0; i < 100 && !g.hero.cd[0]; i++) step();
    }
    assert(g.hero.cd[0] > 0, 'normal cooldown starts on real cast');
    for (let i = 0; i < 8 && !skill.classList.contains('npe-highlight'); i++) step();
    assert(skill.classList.contains('npe-highlight'), cls + language + ' cooldown now highlights the queuing lesson ' + status.textContent + JSON.stringify(api.queuedChargePresentation()));
    assert(status.textContent.includes(language === 'es' ? 'encolar' : 'queue'));
    assert(status.textContent.length <= 120, 'queue cue stays concise');

    // The first-use pursuit and the queue are distinct demonstrations.
    // A charged first cast may leave the target beyond normal skill reach.
    // Establish a legal nearby target in the controlled fixture before
    // testing normal queue dispatch; do not grant a cast or edit recovery.
    a.x = g.hero.x + Math.min(65, g.heroSkillRange(1, false) - 15);
    a.y = g.hero.y;
    b.x = a.x + 20;
    b.y = a.y;
    assert(g.line(g.hero, a) && g.tacticalDirectTargetable(a) && !a.neutral && a.hp > 0,
      'queue fixture has a live legal target');
    const nativeReceipts = [];
    const emit = g.event.bind(g);
    g.event = (type, data = {}) => {
      if (data.actor === 'hero' && data.slot === 1 && !data.automaticBasic &&
          ['heroSkillCast', 'rogueBellSkill1'].includes(type))
        nativeReceipts.push({ type, ...data });
      return emit(type, data);
    };
    skill.onpointerdown(press);
    skill.onpointerup(press);
    step(0.05);
    assert(has(g, 'queued'), 'accepted queue input demonstrates the lesson');
    assert(api.queuedChargePresentation().some((request) => request.slot === 1));
    assert(!skill.classList.contains('npe-highlight'), 'queue highlight retires on real accepted input');
    assert.equal(skill.dataset.queue, 'normal', 'native queue indicator exposes the normal request');
    // Queue consumption may hand off to a native approach order. It is
    // not completion. Observe real cooldown recovery and the cast receipt.
    const remaining = g.hero.cd[0];
    assert(remaining > 0, 'queue accepted while normal skill was recovering');
    const maxSteps = Math.ceil((remaining + 5) / 0.025);
    for (let i = 0; i < maxSteps && !nativeReceipts.length; i++) step();
    const diagnostic = cls + '/' + language + ' queue=' +
      JSON.stringify(api.queuedChargePresentation()) + '; order=' + JSON.stringify(g.hero.order) +
      '; cd=' + g.hero.cd[0] + '; status=' + status.textContent;
    assert.equal(nativeReceipts.length, 1, 'one real native queued cast: ' + diagnostic);
    assert(!nativeReceipts[0].charged && nativeReceipts[0].form !== 'charged');
    assert.equal(api.queuedChargePresentation().length, 0);
    assert(g.hero.cd[0] > 0, 'queued normal pays its cooldown on execution: ' + diagnostic);

    const target = app.elements.get('target-button');
    api.updateHUD();
    assert(!target.classList.contains('hud-concealed'));
    assert(target.classList.contains('npe-highlight'), 'multiple hostiles introduce target control');
    target.click();
    assert(has(g, 'targetCycle'), 'actual target selection counts');
    const pointer = { button: 0, pointerId: 7, preventDefault() {} };
    target.onpointerdown(pointer);
    now += 600;
    target.onpointerup(pointer);
    assert(has(g, 'targetLock'), 'actual hold-to-lock counts');
    assert(!target.classList.contains('npe-highlight'), 'target highlight clears');
    assert(api.save());
    const after = Campaign.restore(JSON.parse(app.storage.get('azeroth-v5-normal')));
    for (const lesson of ['movement', 'interaction', 'manualInput', 'manual', 'queued', 'targetCycle', 'targetLock'])
      assert(has(after, lesson), 'normal v5 save retains ' + lesson);

    // Tutorial facts do not add quests, give rewards, or change the v5 key.
    assert.equal(g.questDefs().filter((q) => q.id === 'quest-barracks').length, 1);
    assert(app.storage.has('azeroth-v5-normal'));
  }
}
console.log('PASS new-game arrival and native lesson receipts, four classes and both languages');

 // Reordered Rogue introduction: use a real Captain, real automatic Charm
 // and native casts in a controlled combat fixture. No fabricated ally or
 // tutorial completion flag. This is not an earned campaign playthrough.
for (const language of ['en', 'es']) {
  let now = 0;
  const first = shell(language, 'rogue', {
    now: () => now, location: {search:'?experience=phone'}, stayOnTitle: true, seedSave: false,
  });
  const initialButtons = () => first.elements.get('modal-actions').children;
  first.elements.get('title-new').click();
  initialButtons().filter(b => b.classList.contains('class-character-choice'))[3].click();
  initialButtons().find(b => b.classList.contains('menu-primary')).click();
  initialButtons().find(b => /^(Begin Adventure|Comenzar aventura)/.test(b.textContent)).click();
  first.frame(now);
  assert(first.scope.Prototype.save());
  for (const listener of first.events.pagehide || []) listener();
  const app = shell(language, 'rogue', {now: () => now,
    location: {search:'?experience=phone'}, storage:first.storage});
  const e = app.elements, api = app.scope.Prototype;
  const buttons = () => e.get('modal-actions').children;
  const g = api.game;
  assert(api.started && has(g,'guidedSequence'));
  for (const b of e.get('skills').children) e.set(b.id, b);
  app.frame(now);
  const captain = g.zone().npcs.find(n => n.kind === 'recruiter');
  Object.assign(g.hero, {x: captain.x, y: captain.y});
  e.get('touch-interact-button').click();
  buttons().find(b => /^(Find your first companion|Consigue tu primer compañero)/.test(b.textContent)).click();
  completeFieldOpening(g);
  Object.assign(g.hero, {x:1100,y:600,order:null,basicCd:0,hp:1000,maxHp:1000,mp:1000,maxMp:1000});
  g.s.thornHeroInitiated = true;
  g.s.mercyTime = 0;
  g.zone().props = [];
  g.zone().buildings = [];
  g.zone().npcs = [];
  g.updateEnemies = g.updateParty = g.updatePacks = g.updateElites = () => {};
  g.updateNight = () => {};
  api.renderer.screen = () => ({x:150,y:150});
  const make = name => {
    const foe = g.makeEnemy({species:'goblin',name,level:1,hp:100000,damage:0,gold:0,xp:0},
      {x:g.hero.x+55,y:g.hero.y});
    foe.aggro = true;
    return foe;
  };
  const foe = make('Charm lesson fixture');
  g.zone().enemies = [foe];
  api.updateHUD();
  const skill = e.get('skill-1');
  assert(skill.classList.contains('npe-charm-concealed'));
  assert(!has(g,'combatIntro'), 'manual lesson has not begun');
  g.s.rogueCharmRng = 12345;
  assert(g.castMovementBasic(), 'native automatic bell hit');
  assert(g.s.party.some(u => g.isCharmedCompanion(u)), 'lawful Charm');
  const other = make('Manual skill lesson fixture');
  g.zone().enemies = [other];
  g.rogueCharmAttempt = () => false;
  g.hero.basicCd = 100;
  const step = seconds => {
    for(let left=seconds;left>1e-7;left-=0.025) {
      now += Math.min(left,0.025)*1000;
      app.frame(now);
    }
    api.updateHUD();
  };
  step(0.25);
  assert(has(g,'firstCharm'));
  assert(!skill.classList.contains('npe-charm-concealed'));
  assert(!skill.classList.contains('hud-concealed'));
  g.hero.cd[0] = g.hero.chargedCd[0] = 0;
  assert(g.cast(1,other.id,false), 'native normal skill');
  assert(g.effects.some(e => e.type === 'rogueBellSkill1' && e.form === 'tap'),
    'native tap receipt emitted');
  step(0.25);
  assert(has(g,'tap') && !has(g,'charged'),
    'native tap learned: ' + JSON.stringify(g.s.discovered));
  // Reset cooldowns solely to isolate the second native receipt.
  g.hero.cd[0] = g.hero.chargedCd[0] = 0;
  assert(g.cast(1,other.id,true), 'native charged skill');
  step(0.25);
  assert(has(g,'tap') && has(g,'charged'));
  assert(api.save());
  const restored = Campaign.restore(g.snapshot());
  assert(has(restored,'firstCharm') && has(restored,'tap') && has(restored,'charged'));
}
console.log('PASS reordered Rogue first Charm and separate native normal/charged receipts');
