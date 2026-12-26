'use strict';
// v0.9.2: original quest IDs, earned class onboarding, Board/Codex,
 // finite-tribute lesson and the safety fence for passive leader encounters.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
C.enableRoguePlaytest();

function fresh(cls = 'paladin') {
  const g = new C('normal', cls, () => 0.9);
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  g.zone().props = [];
  return g;
}
function firstBase(g) {
  g.s.recallActive = false;
  g.distanceToRoad = () => 400;
  g.blocked = () => false;
  const predicted = g.findBarracksPlot();
  assert(predicted, 'shared placement query finds the native plot');
  assert(g.build(), 'native first Barracks placement');
  const building = g.zone().buildings.find((b) => b.kind === 'barracks');
  assert.deepEqual({ x: building.x, y: building.y }, predicted,
    'placement uses the same search and order as the non-mutating query');
  const worker = g.s.party.find((u) => u.order?.type === 'build');
  assert(building && worker);
  Object.assign(worker, { x: building.x, y: building.y });
  g.zone().enemies = [];
  g.updateParty(4.1);
  assert.equal(building.progress, 4);
  assert(g.s.quests['quest-barracks'].paid, 'original quest completed');
  return building;
}
for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
  const g = fresh(cls);
  assert.equal(g.questDefs().length, 31, 'thirty original regional quests and tutorial intact');
  assert.equal(g.tutorialStage(), 'captain');
  assert(!g.tutorialBarracksReady(), 'no plot lesson before the briefing');
  const firstObjective = g.questDefs().find((q) => q.id === 'quest-barracks').objective;
  assert.equal(firstObjective.includes('Charm an eligible monster'), cls === 'rogue',
    'tutorial objective uses the actual starting company of ' + cls);
  assert(!g.s.quests['quest-tutorial-board'].active);
  g.briefCompanions();
  if (cls === 'rogue') {
    assert.equal(g.tutorialStage(), 'charm');
    assert.equal(g.s.party.length, 0);
    // Controlled combat outside the expanded Millhaven sanctuary.
    Object.assign(g.hero, { x: 1100, y: 600 });
    const foe = g.makeEnemy(
      { species: 'goblin', name: 'Lawful Charm encounter', level: 1,
        hp: 10000, damage: 0, gold: 0, xp: 0 },
      { x: g.hero.x + 55, y: g.hero.y },
    );
    foe.aggro = true;
    g.zone().enemies = [foe];
    g.s.rogueCharmRng = 12345;
    assert(g.cast(1, foe.id, false, null, true), 'real Rogue automatic basic');
    assert.equal(g.s.party.length, 1, 'genuine Charm acquisition');
    assert(g.isCharmedCompanion(g.s.party[0]), 'ledger-validated captured worker');
  }
  assert.equal(g.tutorialStage(), 'recall');
  if (cls === 'rogue') {
    const owned = g.s.party[0];
    owned.hp = 0;
    assert.equal(g.tutorialStage(), 'charm', 'a fallen Charm cannot practice Recall');
    assert(g.questProgress(g.questDefs()[0]).includes('Recover a fallen Charmed companion'),
      'previous lawful capture is not misrepresented as a first Charm');
    owned.hp = owned.maxHp;
    assert.equal(g.tutorialStage(), 'recall');
  }
  assert(g.recallParty());
  assert(g.s.quests['quest-barracks'].recallPracticed);
  assert.equal(g.tutorialStage(), 'brief-barracks');
  g.briefBarracks();
  assert.equal(g.tutorialStage(), 'barracks');
  assert(!g.tutorialBarracksReady(), 'active Recall hold prevents premature guidance');
  g.s.recallActive = false;
  g.zone().enemies = [];
  g.distanceToRoad = () => 400;
  g.blocked = () => false;
  const feedback = [];
  const say = g.say;
  g.say = (message) => feedback.push(message);
  const beforeProbe = g.snapshot();
  assert(g.tutorialBarracksReady(), cls + ': eligible worker and real native plot search');
  assert.deepEqual(g.snapshot(), beforeProbe, 'readiness never mutates saved campaign state');
  assert.equal(feedback.length, 0, 'readiness never emits routine failure feedback');
  const workers = g.availableLabor();
  const orders = workers.map((u) => u.order);
  workers.forEach((u) => (u.order = { type: 'gather', id: 'fixture-busy' }));
  assert(!g.tutorialBarracksReady(), 'busy workers do not qualify');
  workers.forEach((u, i) => (u.order = orders[i]));
  if (cls === 'rogue') {
    const owned = workers[0], hp = owned.hp, active = owned.active;
    owned.hp = 0;
    assert(!g.tutorialBarracksReady(), 'fallen Charm does not qualify');
    owned.hp = hp;
    owned.active = false;
    assert(!g.tutorialBarracksReady(), 'resting Charm does not qualify');
    owned.active = active;
  }
  g.blocked = () => true;
  assert(!g.tutorialBarracksReady(), 'obstructed plot does not qualify');
  assert.equal(feedback.length, 0, 'no invalid plot announcement from probing');
  g.blocked = () => false;
  const threat = g.makeEnemy(
    { species: 'goblin', name: 'Engaged threat', level: 1, hp: 100, damage: 0, gold: 0, xp: 0 },
    { x: g.hero.x + 55, y: g.hero.y },
  );
  threat.aggro = true;
  g.zone().enemies = [threat];
  assert(!g.tutorialBarracksReady(), 'nearby engaged enemy blocks tutorial guidance');
  g.zone().enemies = [];
  g.say = say;
  firstBase(g);
  assert.equal(g.tutorialStage(), 'complete');
  assert(!g.tutorialBarracksReady(), 'completed tutorial never replays');
  assert(g.s.quests['quest-tutorial-board'].active, 'Board chapter activates after first Barracks');
  assert(!g.s.quests['quest-tutorial-gather'].active, 'gathering is contextual, not forced');
  assert.equal(g.questDestination('quest-tutorial-board')?.kind, 'quests');
  const ledger = g.snapshot();
  const restored = C.restore(ledger, () => 0.9);
  assert(restored.s.quests['quest-barracks'].paid);
  assert(restored.s.quests['quest-tutorial-board'].active);
  assert.equal(restored.s.version, 5, 'v5 campaign format');
}
{
  const g = fresh();
  firstBase(g);
  const board = g.s.quests['quest-tutorial-board'];
  assert(g.recordBoardTutorialStep('boardOpened'));
  assert.equal(g.questDestination('quest-tutorial-board')?.family, 'side-vale-cellars');
  assert(!board.storyViewed && !board.sideViewed);
  assert(g.recordBoardTutorialStep('mapOpened'));
  assert(g.recordBoardTutorialStep('navigationUsed'));
  assert(!board.paid, 'the optional cellar book has not been studied');
  const legacy = g.snapshot();
  Object.assign(legacy.quests['quest-tutorial-board'], {storyViewed: true, sideViewed: false});
  assert.equal(C.restore(legacy).questDestination('quest-tutorial-board')?.family, 'side-vale-cellars');
  const midway = C.restore(g.snapshot(), () => 0.9);
  assert(midway.s.quests['quest-tutorial-board'].navigationUsed, 'map event survives restore');
  g.enter('side-vale-cellars');
  const codex = g.zone().npcs.find((n) => n.kind === 'critical-codex');
  assert(codex, 'actual Old Orchard Cellars book');
  Object.assign(g.hero, { x: codex.x, y: codex.y });
  assert(g.interact(codex), 'actual native Codex study');
  assert(g.s.criticalCodices['side-vale-cellars']);
  assert(board.paid, 'board quest completes on earned book');
  assert(!g.recordBoardTutorialStep('boardOpened'), 'completed tutorials never replay');
  assert(C.restore(g.snapshot()).s.quests['quest-tutorial-board'].paid);
}
{
  const g = fresh();
  firstBase(g);
  g.s.expeditionRank = 2;
  assert(g.startGatheringTutorial(), 'first eligible Barracks use starts lesson');
  assert(!g.startGatheringTutorial(), 'reopening is not another tutorial');
  const p = g.s.quests['quest-tutorial-gather'];
  assert(p.active && !p.done);
  const source = g.visibleResourceNodes()[0];
  g.s.recallActive = false;
  assert(g.gather(source.id), 'authentic local dispatch');
  assert(p.gatherStarted && !p.gatherDeposited);
  const workers = g.s.party.filter((u) => u.order?.type === 'gather');
  assert(workers.length > 0);
  for (const worker of workers) Object.assign(worker, { x: source.x, y: source.y });
  for (let i = 0; i < 100 && !workers.some((u) => u.carry > 0); i++) g.updateParty(0.1);
  assert(workers.some((u) => u.carry > 0), 'workers collect finite tribute in the real party update');
  const mid = C.restore(g.snapshot());
  assert(mid.s.quests['quest-tutorial-gather'].gatherStarted, 'earned stage persists');
  const supplier = g.zone().npcs.find((n) => n.kind === 'supplier');
  Object.assign(g.hero, { x: supplier.x, y: supplier.y });
  const crowns = g.hero.gold;
  assert(g.unloadCompanyTribute(supplier) > 0, 'Town Supplies unloads actual cargo');
  assert(g.hero.gold > crowns);
  assert(p.paid && p.done, 'actual payment closes gather quest');
  assert(C.restore(g.snapshot()).s.quests['quest-tutorial-gather'].paid);
}
{
  const g = fresh();
  const old = g.snapshot();
  delete old.quests['quest-tutorial-board'];
  delete old.quests['quest-tutorial-gather'];
  assert.doesNotThrow(() => C.restore(old), 'v5 with missing optional tutorial fields remains loadable');
  const loaded = C.restore(old);
  loaded.checkQuests();
  assert(loaded.s.quests['quest-tutorial-board']);
  assert(loaded.s.quests['quest-tutorial-gather']);
  const bad = loaded.snapshot();
  bad.quests['quest-tutorial-board'].boardOpened = 'not-a-boolean';
  assert.throws(() => C.validate(bad), /Invalid quest/);
}
for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
  for (const kind of ['boss', 'captain']) {
    const g = fresh(cls);
    g.s.thornHeroInitiated = true;
    g.zone().enemies = [];
    // Preserve the original combat eligibility test outside sanctuary.
    Object.assign(g.hero, { x: 1100, y: 600 });
    const foe = g.makeEnemy(
      { species: 'goblin', name: 'Leader', level: 1, hp: 10000, damage: 0, gold: 0, xp: 0 },
      { x: 1150, y: 600 },
    );
    if (kind === 'boss') {
      foe.type = 'boss'; foe.family = 'thorn';
    } else {
      foe.captain = true; foe.captainProfile = 'supply-vale';
    }
    g.zone().enemies = [foe];
    assert(!g.castMovementBasic(), cls + ' passive opening skips ' + kind);
    assert(!foe.aggro && foe.hp === foe.maxHp, 'leader unaffected by automatic proximity');
    assert(g.cast(1, foe.id), cls + ' manual Skill 1 authorizes ' + kind + ' combat');
    assert(foe.aggro, 'explicit cast starts leader encounter');
    g.hero.basicCd = 0;
    assert(g.castMovementBasic(), cls + ' passive attacks resume after skill engagement');
  }
}
{
  // Building independently must never leave the tutorial stranded at the
  // Captain after construction is visibly underway.
  const g = fresh('mage');
  const q = g.s.quests['quest-barracks'];
  assert(!q.captainBriefed);
  g.distanceToRoad = () => 400;
  g.blocked = () => false;
  assert(g.build(), 'unbriefed but legal first Barracks can be placed');
  const b = g.zone().buildings.find((x) => x.kind === 'barracks');
  assert(b);
  assert.equal(g.tutorialStage(), 'construction');
  assert.equal(g.questDestination('quest-barracks')?.id, b.id,
    'active Barracks overrides the earlier Captain waypoint');
  const u = g.s.party.find((x) => x.order?.id === b.id);
  assert(u);
  u.order = null;
  assert(g.questProgress(g.questDefs()[0]).startsWith('Construction paused'),
    'no active builder must not be described as building');
  assert(g.assignBuilder(b.id), 'native worker reassignment');
  assert(g.questProgress(g.questDefs()[0]).startsWith('Construction in progress'));
  Object.assign(u, { x: b.x, y: b.y });
  g.zone().enemies = [];
  g.updateParty(4.1);
  assert(q.paid, 'no mandatory Captain/Recall gate blocks a legitimate build');
  assert(C.restore(g.snapshot()).s.quests['quest-barracks'].paid);
}

for (const cls of ['paladin', 'mage', 'ranger']) {
  const g = fresh(cls);
  g.briefCompanions();
  for (const ally of g.s.party) ally.hp = 0;
  assert.equal(g.tutorialStage(), 'recall', cls + ' still needs real Recall practice');
  assert(g.questProgress(g.questDefs()[0]).includes('Recover a fallen companion'),
    cls + ' cannot Recall without a living ally');
}
for (const cls of ['paladin', 'mage', 'ranger', 'rogue']) {
  const g = fresh(cls);
  assert(!g.tutorialBarracksEligible(), 'no readiness search before the earned briefing');
  g.xp(g.xpRequired() - g.hero.xp);
  assert.equal(g.hero.level, 2);
  const first = g.notices.find((n) => n.firstTalentLesson);
  assert(first && first.requiresTalentPoints && first.heroClass === cls);
  assert(first.detail.includes('hero panel'), 'the existing native notice carries the new route');
  g.xp(g.xpRequired() - g.hero.xp);
  assert.equal(g.notices.filter((n) => n.firstTalentLesson).length, 1, 'later level notices do not replay the first lesson');
  assert(!C.restore(g.snapshot()).notices.some((n) => n.firstTalentLesson), 'no first-level notice synthesized on restore');
}
console.log('PASS v0.9.2 company/rogue/Board/Codex/gather and boss/captain auto-attack native regressions');

 // Owner-approved safety net: both original conventional companions fallen.
for (const cls of ['paladin','mage','ranger']) {
  const g = fresh(cls), captain = g.zone().npcs.find(n => n.kind === 'recruiter');
  Object.assign(g.hero,{x:captain.x,y:captain.y,gold:0});
  g.zone().enemies = [];
  const ids = g.s.party.map(u=>u.id);
  g.s.party.forEach(u=>u.hp=0);
  assert(g.captainRecoveryAssistanceAvailable());
  assert(g.captainRecoveryAssistance());
  assert.equal(g.hero.gold,0);
  assert.deepEqual(g.s.party.map(u=>u.id),ids);
  assert(g.s.party.every(u=>u.hp>0));
  assert(!g.captainRecoveryAssistanceAvailable());
  assert(C.restore(g.snapshot()).s.party.every(u=>u.hp>0));
}
console.log('PASS Captain emergency recovery preserves original company');

 // Isolate tour routing; genuine service interactions need shell coverage.
for (const cls of ['paladin','mage','ranger']) {
  const g = fresh(cls);
  g.s.discovered['npe:v1:guidedSequence']=true;
  g.briefCompanions();
  assert(g.recallParty());
  assert.equal(g.tutorialStage(),'tour-board');
  assert.equal(g.questDestination('quest-barracks').id,'board');
  g.s.discovered['vale:quest-board-intro']=true;
  assert.equal(g.tutorialStage(),'tour-supplies');
  g.s.discovered['npe:v1:tour-supplies']=true;
  assert.equal(g.tutorialStage(),'tour-refuge');
  const refuge=g.questDestination('quest-barracks');
  Object.assign(g.hero,{x:refuge.x,y:refuge.y});
  assert(g.acknowledgeRefuge(refuge));
  assert.equal(g.tutorialStage(),'brief-barracks');
  g.briefBarracks();
  assert.equal(g.tutorialStage(),'barracks');
  assert.equal(C.restore(g.snapshot()).tutorialStage(),'barracks');
}
console.log('PASS guided tour stage routing');
