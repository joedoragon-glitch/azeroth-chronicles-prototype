'use strict';
// Written for the deferred shared validation gate; no standalone run requested.
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const Archive = require('../src/prototype/archive.js');
const fs = require('node:fs');
const Menus = require('../src/prototype/menus.js');
for (const cls of ['paladin', 'mage', 'ranger']) {
  const g = new C('normal', cls, () => 0.9);
  const before = g.snapshot(),
    effects = JSON.stringify(g.effects);
  const topics = Archive.conditionTopics(C.rules);
  const shelf = Archive.sections(g, { D: C.data, R: C.rules }).find(
    (s) => s.title === 'Conditions and recovery',
  );
  assert.deepEqual(shelf.topics, topics, 'Archive and short reference use the same definitions');
  const block = topics.find((t) => t[0] === 'Skill Block');
  assert.equal(topics.filter((t) => t[0] === 'Skill Block').length, 1);
  assert(block[1].includes('75%') && block[2].includes('75%'));
  for (const entry of block.slice(1)) assert(Archive.translateArchive(entry).includes("75 %"));
  assert(block[1].includes('In a cone or circle, it protects only the blocker'));
  assert(block[1].includes('Critical skill hits cannot be blocked'));
  assert(!block[1].includes('20%'), 'short guide never forces advanced figures');
  for (const part of ['20%', '30%', '15%', '25%', '0%', '+5', '25% / 35%', '20% / 30%'])
    assert(block[2].includes(part), 'Keeper figures include ' + part);
  assert(block[2].includes('The hero has no general Skill Block'));
  assert(block[2].includes('Charmed monsters and boss pets gain that same night bonus (to 25% / 35%)'),
    'Keeper must explain the shared night bonus for owned monsters');
  assert(block[2].includes('Soldiers and Archers do not.'),
    'ordinary troops remain excluded from bonus');
  assert(block[2].includes('Casting still spends its cooldown'));
  const night = topics.find((topic) => topic[0] === 'Monsters after dark');
  assert(night, 'the established Combat conditions reference teaches the night passive');
  for (const phrase of [
    'more health', 'strike harder', 'fight faster', 'Charmed monsters',
    'boss pets', 'fade at dawn', 'Soldiers, Archers and heroes',
  ]) assert(night[1].includes(phrase), 'short night topic explains ' + phrase);
  for (const figure of ['+10%', '0.75 percentage points per victory', '+25%',
    '+5 percentage points', 'single-target enemy skills at 25% and area skills at 35%'])
    assert(night[2].includes(figure), 'Keeper night figures use current rule source: ' + figure);
  assert(night[2].includes('Basic automatic attacks and combo finishers'),
    'night reference preserves Skill Block basic exclusions');
  assert(night[2].includes('Resting monsters keep boosted statistics'),
    'night reference distinguishes reserves from active block recipients');
  const slow = topics.find((t) => t[0] === 'Slow');
  assert(slow[1].includes('10% less damage') && slow[1].includes('cooldowns run normally'));
  const dizzy = topics.find(t => t[0] === 'Dizzy');
  for (const figure of ['65%', '85%', '35%', '15%']) assert(dizzy[2].includes(figure));
  const silence = topics.find((t) => t[0] === 'Silence');
  assert(silence[1].includes('Mage and companions') && silence[1].includes('ordinary attacks'));
  assert(silence[2].includes('warnings') || silence[2].includes('warned specials'));
  const interruption = topics.find((t) => t[0] === 'Interrupted charges');
  for (const number of ['0.65', '7%', '6 HP', '0.5']) assert(interruption[2].includes(number));
  assert(interruption[2].includes('Spell Interrupt'), 'cancellation is distinct from Silence');
  assert(
    topics.find((t) => t[0] === 'Shields, wards and immunity')[2].includes('No class’s Skill 8'),
  );
  const healing = topics.find((t) => t[0] === 'Healing in battle')[2];
  assert(healing.includes('75% of the HP') && healing.includes('half their missing HP') &&
    healing.includes('5% of maximum HP') && healing.includes('10% of each recipient'));
  let opened;
  let language = 'en';
  const menus = Menus.create({
    getLanguage: () => language,
    getGame: () => g,
    Campaign: C,
    D: C.data,
    action: (label, action, detail = '', disabled = false) => ({ label, action, detail, disabled }),
    openMenu: (title, description, actions, back) => {
      opened = { title, description, actions, back };
    },
    closeMenu() {},
    recallSquad() {},
    showMap() {},
    finaleMenu() {},
  });
  menus.skillBook();
  opened.actions.find((a) => a.label === 'Combat conditions').action();
  assert.equal(opened.title, 'Combat conditions');
  for (const lang of ['en', 'es']) {
    language = lang;
    if (lang === 'es') opened.actions.find(a => a.label === 'Combat conditions').action();
    const sections = opened.description.sections;
    assert(sections.length > 1 && sections.every(s => s.title && s.text));
    assert(!JSON.stringify(sections).includes('65%'));
    const entry = sections.find(s => s.title.includes(lang === 'es' ? 'Bloqueo de habilidades' : 'Skill Block'));
    assert(entry.text.includes(lang === 'es' ? '75 %' : '75%'));
    assert.deepEqual(opened.actions.map(a => a.label), [lang === 'es' ? 'Maniobras sin daño directo' : 'Maneuvers without direct damage']);
    opened.back();
    assert.equal(opened.title, 'Skill journal');
  }
  language = 'en';
  assert.deepEqual(g.snapshot(), before);
  assert.equal(JSON.stringify(g.effects), effects, 'learning never produces combat events');
  // The actual Keeper menu retains its original pact gate and two-step reading.
  if (cls === 'paladin') {
    const oldAvailable = g.keeperAvailable;
    g.keeperAvailable = () => true;
    g.s.keeperPact = false;
    menus.keeper();
    assert.notEqual(opened.title, 'The Keeper’s shelves', 'no pact grants no shelves');
    g.s.keeperPact = true;
    menus.keeper();
    assert.equal(opened.title, 'The Keeper’s shelves');
    opened.actions.find((a) => a.label === 'Conditions and recovery').action();
    assert.equal(opened.title, 'Conditions and recovery');
    opened.actions.find((a) => a.label === 'Skill Block').action();
    assert.equal(opened.title, 'Skill Block');
    assert.equal(opened.description, block[1]);
    opened.actions.find((a) => a.label === 'Show me the figures').action();
    assert.equal(opened.description, block[2]);
    opened.back();
    assert.equal(opened.description, block[1], 'figures Back returns to answer');
    opened.back();
    assert.equal(opened.title, 'Conditions and recovery', 'answer Back returns to shelf');
    g.s.keeperPact = false;
    g.keeperAvailable = oldAvailable;
  }
}
const alteredRules = { ...C.rules };
alteredRules.skillBlock = {
  ...C.rules.skillBlock,
  enemySingle: 0.1775,
  enemyArea: 0.3125,
  rangerSingle: 0.125,
  rangerArea: 0.225,
  companionSingle: 0.23,
  companionArea: 0.34,
  nightEnemyBonus: 0.075,
};
const dynamicBlock = Archive.conditionTopics(alteredRules).find((t) => t[0] === 'Skill Block')[2];
for (const figure of ['17.75%', '31.25%', '12.5%', '22.5%', '+7.5', '25.25% / 38.75%', '20% / 30%', '23%', '34%', '30.5% / 41.5%'])
  assert(dynamicBlock.includes(figure), 'Skill Block figures derive from live rules: ' + figure);
const retunedNight = Archive.conditionTopics(alteredRules)
  .find((topic) => topic[0] === 'Monsters after dark')[2];
for (const figure of ['+7.5 percentage points', '30.5% and area skills at 41.5%'])
  assert(retunedNight.includes(figure), 'night help follows live Block tuning: ' + figure);
const appHelp = fs.readFileSync(require.resolve('../src/prototype/app.js'), 'utf8');
assert(appHelp.includes('red means an obstructed shot, not Skill Block'));
assert(appHelp.includes('rojo indica un disparo obstruido, no bloqueo de habilidades'));
console.log(
  'PASS concise shared condition guide, optional Archive detail, live rules and read-only navigation',
);
