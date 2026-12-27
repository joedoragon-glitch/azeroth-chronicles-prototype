'use strict';
// Staged balance diagnostic. Pass another checkout as argv[2] for a paired baseline.
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const Campaign = require(path.join(root, 'src/prototype/engine.js'));
const { completeFieldOpening } = require(path.join(root, 'tests/helpers/field-opening.cjs'));
Campaign.enableRoguePlaytest();

const scene = process.argv[3] || 'solo';
if (!['solo','post','pulled'].includes(scene)) throw Error('Choose solo, post or pulled');
function encounter(snapshot, seed) {
  const game = Campaign.restore(structuredClone(snapshot));
  game.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const hero = game.hero;
  const captain = game.zone().enemies.find(e => e.captainProfile === 'vale-mason');
  // Simulate displacement without moving the home anchor or any workers.
  if (scene === 'pulled') Object.assign(captain, {x:3100,y:1132});
  const x = captain.x - (hero.class === 'paladin' ? 70 : 190), y = captain.y;
  Object.assign(hero, {x, y, order:null});
  game.s.party = [
    game.unit('soldier', captain.x-55, y+10),
    game.unit('archer', x-18, y+35),
  ];
  // Retain native workers at their actual posts, excluding unrelated entrants.
  const crew = game.zone().enemies.filter(u => scene !== 'solo' &&
    ['vale-pack-6','vale-pack-10'].includes(u.pack) && u.species === 'skeleton');
  if (scene !== 'solo' && crew.length !== 5) throw Error('Check the Greenwood roster');
  const roster = [...crew,captain];
  game.zone().enemies = roster.slice();
  let calls = 0, recruits = 0;
  if (process.argv[4] === '--no-call') game.startMasonOvertime = () => false;
  if (game.releaseMasonOvertime) {
    const release = game.releaseMasonOvertime.bind(game);
    game.releaseMasonOvertime = e => {
      const idle = crew.filter(u => !u.aggro);
      release(e);
      calls++;
      recruits += idle.filter(u => u.aggro).length;
    };
  }
  game.updatePacks = () => {};
  game.s.pending = {};
  const update = game.updateEnemies.bind(game);
  game.updateEnemies = (...args) => {
    game.zone().enemies = game.zone().enemies.filter(u => roster.includes(u));
    return update(...args);
  };
  const casts = [], start = game.startCaptainAttack.bind(game);
  game.startCaptainAttack = (...args) => {
    const committed = start(...args);
    if (committed) casts.push(captain.telegraph.index);
    return committed;
  };
  game.lockTappedEnemy(captain);
  let ticks = 0;
  while (ticks < 800 && !captain.surrendered && !game.s.statistics.deaths) {
    if (ticks % 10 === 0) game.cast(1, captain.id);
    game.tick(.05);
    ticks++;
  }
  const outcome = game.s.statistics.deaths ? 'death' : captain.surrendered ? 'surrender' : 'timeout';
  return [hero.class, outcome, ticks/20, outcome === 'death' ? 0 : Math.round(game.targetHp(hero)), casts.join(''), calls, recruits];
}

console.log('seed,class,outcome,seconds,targetHP,specialIndices,calls,recruits');
for (const cls of ['mage','ranger','paladin','rogue']) {
  const game = new Campaign('normal', cls, () => .83);
  completeFieldOpening(game);
  game.skipTutorial();
  game.xp(game.xpRequired());
  game.s.time = 30;
  game.s.mercyTime = 0;
  const snapshot = game.snapshot();
  for (const seed of [1,2,3,4,57123,99019,243511,889777])
    console.log([seed,...encounter(snapshot,seed)].join(','));
}
