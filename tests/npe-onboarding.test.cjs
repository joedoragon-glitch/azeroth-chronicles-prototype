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
  const old = shell(language);
  assert(!has(old.scope.Prototype.game, 'enabled'), 'legacy save is not enrolled');
  assert(
    !old.scope.Prototype.game.noticeHistory.some((n) => n.tutorialArrival),
    'legacy Continue does not replay a new-game introduction',
  );

  for (const cls of classes) {
    let now = 0;
    const options = { now: () => now };
    const first = shell(language, cls, { ...options, stayOnTitle: true, seedSave: false });
    const buttons = () => first.elements.get('modal-actions').children;
    first.elements.get('title-new').click();
    const cards = buttons().filter((b) => b.classList.contains('class-character-choice'));
    assert.equal(cards.length, classes.length);
    cards[classes.indexOf(cls)].click();
    const begin = buttons().find((b) => /^(Begin Adventure|Comenzar aventura)/.test(b.textContent));
    assert(begin && !begin.disabled, 'explicit begin after hero selection');
    begin.click();
    const newGame = first.scope.Prototype.game;
    assert.equal(newGame.hero.class, cls);
    assert(has(newGame, 'enabled'), 'only a deliberately created run is enrolled');
    assert(has(Campaign.restore(JSON.parse(first.storage.get('azeroth-v4-normal'))), 'enabled'));
    first.frame(now);
    assert(first.scope.Prototype.started, 'no mandatory tutorial modal delays entry');
    assert(newGame.noticeHistory.some((n) => n.tutorialArrival), 'arrival premise is queued');
    assert(first.scope.Prototype.save(), 'ordinary save remains available');

    // Re-enter through the same production Continue path, retaining the
    // normal frame callback (the shell handles initial scene preparation).
    const app = shell(language, cls, { ...options, storage: first.storage });
    const api = app.scope.Prototype;
    const g = api.game;
    assert(api.started && has(g, 'enabled'));
    assert.equal(g.hero.class, cls);
    const step = () => {
      now += 25;
      app.frame(now);
    };

    // Actual Captain interaction: no synthetic tutorial completion event.
    const captain = g.zone().npcs.find((n) => n.kind === 'recruiter');
    assert(captain);
    Object.assign(g.hero, { x: captain.x, y: captain.y });
    app.elements.get('touch-interact-button').click();
    assert(has(g, 'interaction'), 'successful NPC interaction is remembered');
    assert(api.save(), 'normal save persists learning facts');
    const restored = Campaign.restore(JSON.parse(app.storage.get('azeroth-v4-normal')));
    assert(has(restored, 'interaction'));
    assert(!has(restored, 'tap') && !has(restored, 'charged'));
    api.closeMenu();

    // Controlled native combat fixture, not an earned campaign playthrough.
    // All lessons below are observed from the production cast resolvers.
    completeFieldOpening(g);
    Object.assign(g.hero, { x: 500, y: 500, order: null, basicCd: 100 });
    g.zone().props = [];
    g.zone().buildings = [];
    g.s.party = [];
    g.s.mercyTime = 0;
    const make = (name, x) => {
      const e = g.makeEnemy(
        { species: 'goblin', name, level: 1, hp: 100000, damage: 0, gold: 0, xp: 0 },
        { x, y: 500 },
      );
      e.aggro = true;
      return e;
    };
    const a = make('Onboarding target A', 575);
    const b = make('Onboarding target B', 590);
    g.zone().enemies = [a, b];
    g.s.projectiles = [];
    g.rogueCharmAttempt = () => false;
    g.updateEnemies = g.updateParty = g.updatePacks = g.updateElites = () => {};
    g.updateNight = () => {};
    api.renderer.screen = () => ({ x: 150, y: 150 });

    // A cooldown rejection is not credited as a manual execution.
    g.hero.cd[0] = 20;
    assert.equal(g.cast(1, a.id, false), false);
    step();
    assert(!has(g, 'tap') && !has(g, 'charged'));

    g.hero.basicCd = 0;
    assert(g.castMovementBasic(), cls + ' native automatic attack');
    step();
    assert(has(g, 'basic'));
    assert(!has(g, 'tap'), 'automatic attacks do not count as taps');

    g.hero.cd[0] = 0;
    assert(g.cast(1, a.id, false), cls + ' native normal technique');
    step();
    assert(has(g, 'tap') && has(g, 'manual') && !has(g, 'charged'));

    // Exercise the real skill input while its normal form is recovering.
    const skill = app.elements.get('skills').children[0];
    const press = { pointerId: 23, pointerType: 'touch', button: 0, preventDefault() {} };
    skill.onpointerdown(press);
    step();
    skill.onpointerup(press);
    assert(has(g, 'queued'), 'accepted queue input demonstrates the lesson');
    assert(api.queuedChargePresentation().some((request) => request.slot === 1));
    // Reset only the cooldown in this controlled fixture to exercise the
    // second skill form separately; the tutorial never requires it.
    g.hero.cd[0] = 0;
    g.hero.chargedCd[0] = 0;
    assert(g.cast(1, a.id, true, g.chargedEncounterSnapshot()), cls + ' native charged technique');
    step();
    assert(has(g, 'charged'));

    const target = app.elements.get('target-button');
    target.click();
    assert(has(g, 'targetCycle'), 'actual target selection counts');
    const pointer = { button: 0, pointerId: 7, preventDefault() {} };
    target.onpointerdown(pointer);
    now += 600;
    target.onpointerup(pointer);
    assert(has(g, 'targetLock'), 'actual hold-to-lock counts');

    // Tutorial facts do not add quests, give rewards, or change the v4 key.
    assert.equal(g.questDefs().filter((q) => q.id === 'quest-barracks').length, 1);
    assert(app.storage.has('azeroth-v4-normal'));
  }
}
console.log('PASS new-game arrival and native lesson receipts, four classes and both languages');
