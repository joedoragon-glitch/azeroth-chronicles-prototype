'use strict';
// Opt-in field run: node tests/tutorial-field-playthrough.cjs rogue [developer]
// Native movement, enemies and combat, with accelerated simulation and a mock
// DOM. This is a player strategy, not a guarantee of surviving every encounter.
// Never grant a quest receipt, reposition an actor, or repair a failed run.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const { shell } = require('./helpers/production-shell.cjs');
const heroClass = process.argv[2] || 'ranger';
const mode = process.argv[3] || 'normal';
const developer = mode === 'developer';
assert(['normal', 'developer'].includes(mode));
Campaign.enableRoguePlaytest();
let now = 1000, loop;
const { scope, elements, storage, frame } = shell('en', heroClass, {
  seedSave: false, stayOnTitle: true, now: () => now,
  // Retain the game loop while scene transitions schedule a one-shot frame.
  onFrame(fn) { if (fn.name === 'frame') loop = fn; },
  location: { search: '?experience=phone' },
});
const api = scope.Prototype;
const el = id => elements.get(id);
const rows = () => el('modal-actions').children;
function choose(label) {
  const action = rows().find(b => typeof b.onclick === 'function' && b.textContent.includes(label));
  assert(action && !action.disabled, label + ' unavailable in ' + el('modal-title').textContent);
  action.click();
}
el(developer ? 'title-developer' : 'title-new').click();
choose(heroClass[0].toUpperCase() + heroClass.slice(1));
if (!developer) {
  choose('Confirm Hero');
  choose('Begin Adventure');
}
frame(now);
const game = api.game, hero = game.hero;
assert.equal(hero.class, heroClass);
assert.equal(game.s.mode, mode);
const basic = scope.document.body.children.find(b => b.id === 'developer-basic');
const npc = kind => game.zone().npcs.find(n => n.kind === kind);
const distance = p => Math.hypot(hero.x - p.x, hero.y - p.y);
const step = (x = 0, y = 0) => {
  assert(!api.paused && game === api.game && hero === game.hero);
  game.tick(0.08, { x, y });
};
const draw = () => loop(now += 30);
draw();
function checkpoint(label) {
  assert(api.save(), label);
  const P = scope.PrototypePersistence;
  const key = P.saveKey(mode);
  const bytes = storage.get(key);
  assert.equal(JSON.parse(bytes).version, 5);
  assert(!storage.has(P.saveKey(developer ? 'normal' : 'developer')));
  const facts = state => Object.fromEntries(
    Object.entries(state.discovered).filter(([k]) => k.startsWith('npe:v1:')),
  );
  function verify(restored) {
    assert(restored, label);
    assert.equal(restored.s.mode, mode);
    assert.equal(restored.tutorialStage(), game.tutorialStage(), label);
    assert.equal(restored.criticalCodexCount(), game.criticalCodexCount());
    for (const id of ['quest-barracks', 'quest-tutorial-board'])
      assert.deepEqual(restored.s.quests[id], game.s.quests[id], label);
    assert.deepEqual(facts(restored.s), facts(game.s), label);
  }
  // Exercise a new storage session without disturbing the earned run.
  const copy = new Map([[key, bytes]]);
  let reject = false;
  const open = () => P.create({ Campaign, storage: {
    getItem: k => copy.get(k) ?? null,
    setItem(k, value) {
      if (reject && k === key) throw Error('Simulated primary failure');
      copy.set(k, value);
    },
    removeItem: k => copy.delete(k),
  } });
  const session = open();
  verify(session.load(mode));
  if (['Briefing', 'Construction', 'Book', 'Story Board', 'Observer'].includes(label)) {
    const candidate = Campaign.restore(JSON.parse(P.prepareExternalExport(game, Campaign).text));
    verify(candidate);
    reject = true;
    assert.throws(() => session.writeCandidate(candidate));
    assert.equal(copy.get(key), bytes);
    reject = false;
    session.writeCandidate(candidate);
    verify(open().load(mode));
    copy.set(key, '{broken');
    const recovery = open();
    assert.equal(recovery.load(mode), null);
    const option = recovery.recoveryOptions(mode)[0];
    assert(option, label);
    verify(recovery.recover(mode, option.id));
    assert.equal(copy.get(key + '-unreadable-backup'), '{broken');
    verify(open().load(mode));
  }
  console.log(label, game.tutorialStage(), game.s.statistics.deaths, 'deaths');
}
function walk(to, radius = 50) {
  // The driver chooses directions, never sets a hero order or edits the world.
  const route = game.companionRoute(hero, to) || [];
  for (let i = 0; distance(to) > radius && i < 450; i++) {
    while (route.length && distance(route[0]) < 18) route.shift();
    const point = route[0] || to, length = distance(point);
    step((point.x - hero.x) / length, (point.y - hero.y) / length);
    if (i % 8 === 0) draw();
  }
  draw();
  assert(distance(to) <= radius + 8, 'Could not reach ' + (to.name || to.id || 'bend'));
}
function interact(site) {
  walk(site.servicePoint || site);
  api.updateHUD();
  const button = el('touch-interact-button');
  assert(!button.hidden && button.title === site.name, site.name);
  button.click();
}
function visit(kind) {
  interact(npc(kind));
  if (kind === 'rest') choose('Got it');
  else api.closeMenu();
}
function nearestEnemy() {
  return game.zone().enemies.filter(e => e.hp > 0 && e.hpTarget !== 0 && !e.neutral)
    .sort((a, b) => distance(a) - distance(b))[0];
}
const learned = name => game.s.discovered['npe:v1:' + name];
checkpoint('Arrival');
interact(npc('recruiter'));
rows()[0].click();
assert.equal(game.tutorialStage(), heroClass === 'rogue' ? 'charm' : 'practice-normal');
checkpoint('Briefing');
for (let attempt = 0; attempt < 5; attempt++) {
  if (game.tutorialTownVisit() === 'refuge') visit('rest');
  const deaths = game.s.statistics.deaths;
  walk(nearestEnemy(), heroClass === 'paladin' ? 70 : 210);
  for (let i = 0; i < 240 && game.s.statistics.deaths === deaths; i++) {
    const enemy = nearestEnemy();
    if (heroClass === 'rogue' && !learned('firstCharm')) {
      if (developer && !basic.hidden && !basic.disabled) basic.click();
    } else if (enemy && i % 4 === 0 && distance(enemy) < 450) {
      game.cast(1, enemy.id, !!learned('tap'));
    }
    step();
    draw();
    if (learned('tap') && learned('charged')) break;
  }
  if (learned('tap') && learned('charged') && game.activeLivingParty().length) break;
}
assert(learned('tap') && learned('charged'));
if (heroClass === 'rogue') assert(learned('firstCharm') && !learned('charmBypass'));
checkpoint('Practice');
if (game.tutorialTownVisit() === 'refuge') visit('rest');
interact(npc('recruiter'));
choose('Practice Recall');
el('recall-button').click();
assert(game.s.quests['quest-barracks'].recallPracticed);
api.closeMenu();
checkpoint('Recall');
for (let i = 0; i < 3 && game.tutorialTownVisit(); i++)
  visit(({ board: 'quests', supplies: 'supplier', refuge: 'rest' })[game.tutorialTownVisit()]);
assert.equal(game.tutorialStage(), 'brief-barracks');
visit('recruiter');
checkpoint('Tour');
walk(game.questDestination('quest-barracks'), 100);
for (let i = 0; i < 180 && !game.tutorialBarracksReady(); i++) {
  step();
  if (i % 6 === 0) draw();
}
el('menu-button').click();
choose('Establish Basic Barracks');
for (let i = 0; i < 220 && !game.hasCompletedBarracks(); i++) {
  step();
  if (i % 6 === 0) draw();
}
assert(game.hasCompletedBarracks());
checkpoint('Construction');
interact(game.firstBarracksVisit());
api.closeMenu();
interact(npc('quests'));
choose('The Cellar Codex');
choose('Show on map');
choose('Track quest');
assert(game.s.quests['quest-tutorial-board'].navigationUsed);
assert(!hero.order?.navigation);
checkpoint('Route');
interact(game.zone().npcs.find(n => n.family === 'side-vale-cellars'));
choose('Go inside');
frame(now += 20);
interact(npc('critical-codex'));
assert.equal(game.criticalCodexCount(), 1);
choose('Continue');
api.closeMenu();
assert(game.s.quests['quest-tutorial-board'].paid && learned('cellarReturn'));
checkpoint('Book');
interact(npc('exit'));
frame(now += 20);
interact(npc('quests'));
assert(el('modal-description').textContent.includes('Mira'));
assert(!learned('cellarReturn') && learned('observerIntro'));
assert(rows().some(b => b.textContent.includes('First in Line')));
choose('A Teacher Taken');
choose('Track quest');
checkpoint('Story Board');
interact(npc('patrol-report'));
assert(el('modal-description').textContent.includes('Scornfang'));
assert(!learned('observerIntro'));
assert.equal(game.criticalCodexCount(), 1);
choose('Keep exploring');
checkpoint('Observer');
console.log('PASS', mode, heroClass);
