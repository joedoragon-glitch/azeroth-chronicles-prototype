'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const {completeFieldOpening} = require('./helpers/field-opening.cjs');
const {audio} = require('./helpers/audio-context.cjs');
const FX = require('../src/prototype/combat-visuals.js');
const game = new Campaign('normal','mage',()=>.83);
completeFieldOpening(game);
game.hero.level = 2;
game.skipTutorial();
game.s.time = 30;
game.s.mercyTime = 0;
game.s.party = [];
const z = game.zone(), m = z.enemies.find(e=>e.captainProfile==='vale-mason');
const crew = z.enemies.filter(u=>['vale-pack-6','vale-pack-10'].includes(u.pack) && u.species==='skeleton');
const bow = crew.find(u=>u.ranged);
const [a,b,c,d] = crew.filter(u=>!u.ranged);
assert(a && b && c && d && bow);
Object.assign(game.hero,{x:m.x-70,y:m.y,hp:500,maxHp:500});
z.enemies = [m];
game.engage(m);
m.hp = m.maxHp*.71;
m.specialCd = 4;
m.basicCd = 4;
m.cd = 4;
function step(n=1) {
  for (let i=0;i<n;i++) {
    game.s.time += .05;
    game.updateEnemies(.05);
  }
}
step();
assert.equal(m.masonCallAt,undefined);
m.hp = m.maxHp*.7;
step();
const start = game.s.time;
assert(m.telegraph?.masonCall);
assert.deepEqual(FX.warningShapes(m.telegraph,[]),[]);
assert.equal(m.masonCallAt,start+10);
game.effects = [];
m.basicCd = 4; // Isolate the call from concurrent basic attacks.
step(24);
assert(m.telegraph?.masonCall);
const knocks = game.effects.filter(f=>f.type==='masonKnock');
assert.deepEqual(knocks.map(f=>f.strike),[1,2,3]);
assert(!game.effects.some(f=>f.type==='enemyVfx' || f.type==='warning'));
const sound = audio(), heard = [];
sound.sweep = (...args)=>heard.push(args);
sound.tone = sound.noiseBurst = ()=>{};
sound.effectBatch(knocks,game);
assert.equal(heard.length,3);
sound.settings.muted = true;
sound.effectBatch(knocks,game);
assert.equal(heard.length,3);
step();
assert.equal(m.telegraph,null);
assert.equal(game.targetHp(game.hero),500);
assert.equal(z.enemies.length,1);
assert.equal(m.masonSpecials,undefined);
assert.equal(m.masonNormalTurn,undefined);
m.hp = m.maxHp;
game.s.time = start+9.99;
assert(!game.startMasonOvertime(m));
game.s.time = start+10;
assert(game.startMasonOvertime(m));
assert(game.interruptEnemyAction(m,m.telegraph));
assert(!m.telegraph);
assert(!game.startMasonOvertime(m));
game.s.time = start+20;
assert(game.startMasonOvertime(m));
const save = Campaign.exportSnapshot(game.snapshot());
assert(!JSON.stringify(save).includes('masonCall'));
assert(!Campaign.restore(save).zone().enemies.find(u=>u.id===m.id).telegraph);
assert(m.telegraph.masonCall);
step(24);
// A new arrival just before release counts. No early scan or escalation to its pack.
for(const [i,u] of [a,b,c,d,bow].entries()) {
  Object.assign(u,{x:m.x-450-i*45,y:m.y,pack:'same',aggro:false,returning:0});
  u.home = {x:u.x,y:u.y};
}
a.form = 'ringleader';
a.hpTarget = 0; // A living recruit can answer until its actual HP reaches zero.
delete a.pack;
const extras = [{hp:0},{returning:1},{neutral:true},{summon:true},
  {guard:true},{captain:true},{species:'goblin'},{x:m.x-901}].map((opts,i)=>
    ({...b,id:'excluded-'+i,x:m.x-30,...opts}));
z.enemies = [m,...crew,...extras];
game.releaseMasonOvertime(m);
assert.deepEqual([a,b,c,d,bow].map(u=>!!u.aggro),[true,true,false,false,true]);
assert(!extras.some(u=>u.aggro));
assert.equal(a.form,'ringleader');
assert.equal(game.mountedMovementFactor(a),1.3);
assert.equal(game.mountedMovementFactor(bow),1.3);
assert.equal(game.mountedMovementFactor(c),1);
game.s.time += 3;
assert.equal(game.mountedMovementFactor(a),1);
assert(game.tacticalRogueLeashAllows(bow,game.hero,500));
game.clearEncounterState(m);
assert.equal(m.masonCallAt,undefined);
assert(!game.tacticalRogueLeashAllows(bow,game.hero,500));
assert(!game.startMasonOvertime(m));
console.log('PASS Overtime threshold, clock, healing, sounds, interruption, save, cap, Ringleader, ranged priority and reset');

// A displaced foreman calls the ordinary crew from their unmodified posts.
// Track real movement rather than treating an aggro flag as proof of arrival.
{
  const g = new Campaign('normal','mage',()=>.83);
  completeFieldOpening(g);
  g.hero.level = 2;
  g.skipTutorial();
  g.s.time = 30;
  g.s.mercyTime = 0;
  g.s.party = [];
  const boss = g.zone().enemies.find(u=>u.captainProfile==='vale-mason');
  const workers = g.zone().enemies.filter(u=>u.pack==='vale-pack-6' && u.species==='skeleton');
  assert.equal(workers.length,3);
  g.zone().enemies = [boss,...workers];
  Object.assign(boss,{x:2900,y:1360});
  Object.assign(g.hero,{x:2900,y:1470,immune:15});
  g.engage(boss);
  boss.hp = boss.maxHp*.65;
  const near = u => Math.hypot(u.x-g.hero.x,u.y-g.hero.y);
  assert(workers.every(u=>near(u)>460));
  let reached = false;
  for(let i=0;i<100;i++) {
    g.s.time += .05;
    g.updateEnemies(.05);
    if(workers.some(u=>!u.ranged && u.aggro && near(u)<=g.enemyMeleeBasicRange(u)))
      reached = true;
  }
  assert(reached,'a called melee skeleton reaches attack range before regrouping');
  console.log('PASS displaced Lifebuilder draws melee support into attack range');
}
