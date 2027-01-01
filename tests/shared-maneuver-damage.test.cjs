'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const R = Campaign.rules, t = R.tacticalFoundation, m = t.rogueMoves;
const levels = require('../src/prototype/critical-levels');
// Calculated baseline snapshot, as percentages before display rounding.
const expected = {
  "Bone Hook": 306.6666666667,
  "Disengaging Shot": 169.5652173913,
  "Battle Shove": 306.6666666667,
  "Rockside Slam": 306.6666666667,
  "Retreating Bog Spit": 234.7826086957,
  "Reed Spit Screen": 234.7826086957,
  "Cinder Spit Screen": 234.7826086957,
  "Retreating Axe": 169.5652173913,
  "Covering Stone": 169.5652173913,
  "Alpha Crossbite": 393.3333333333,
  "Ossuary Rattle": 406.6666666667,
  "Nightclaw Reversal": 386.6666666667,
  "Reedquake Kick": 406.6666666667,
  "Bow Captain Shoulder Break": 386.6666666667,
  "Shieldwall Counterturn": 406.6666666667,
  "Ashmane Backlash": 406.6666666667,
  "Warband Shoulder Drive": 406.6666666667,
  "Boulderhand Sweep": 406.6666666667,
  "Bone Archer Pinning Volley": 300,
  "Broodspit Barrage": 300,
  "Veteran Archer Denial Shot": 300,
  "Crown Volley Screen": 300,
  "Axe Thrower Crossfire": 300,
  "Stone Thrower Denial": 300,
  "Crown Direwolf Archer Dash": 266.0869565217,
  "Crown Direwolf Lance Dash": 354.6666666667,
  "Wedge": 333.3333333333,
  "Disarticulation": 266.6666666667,
  "Drowned Keeper’s Undertow": 266.6666666667,
  "Garun’s Lateral Load Transfer": 293.3333333333,
  "Abyss Dragon’s High Yo-Yo": 548.9559978152,
  "Ash Sentinel’s Reversal": 266.6666666667,
  "Cindermaw’s Ember Hook": 266.6666666667,
  "Rotational Slump": 301.6666666667,
  "Garun’s Passive Earth Pressure": 301.6666666667,
  "Abyss Dragon’s Wingover": 381.6666666667,
  "Dust Entrainment": 243.4782608696,
  "Sand Boil": 278.2608695652,
  "Mud Pumping": 150.0,
  "Bad Deal": 340.0,
  "Soul Drain": 221.7391304348,
  "Territorial Shove": 306.6666666667,
  "Captain Reversal": 333.3333333333,
  "Battlefield Reversal": 306.6666666667,
  "TRUE Countermaneuver": 306.6666666667
};
assert.equal(Object.keys(expected).length,45);
const seen = new Set();
function check(name,value) {
  assert(Math.abs(value - expected[name]/100) < 1e-10, name);
  seen.add(name);
}
for (const group of [m,m.species,m.ranged,m.captains,m.bosses,t.rogueRingleaderSignatures.melee,
  t.rogueRingleaderSignatures.ranged,t.rogueSignatures.captains,t.rogueSignatures.bosses]) {
  for (const p of Object.values(group)) if (p.name && !R.tacticalUtility[p.name]) check(p.name,p.coefficient);
}
for (const captain of Object.values(R.roomCaptains))
  for (const p of captain.attacks) if (p.name in expected) check(p.name,p.coefficient);
assert.equal(R.attacks.mire[1].coefficient,5.3);
assert.equal(R.balance.companions.charmHeritage.mireling.multiplier,
  R.attacks.mire[1].coefficient, 'Hydraulic Jump shares Mirejaw’s damage percentage');
check('Soul Drain',R.nightEnemyCombat.wraith.coefficient);
for (const p of [...Object.values(R.balance.companions.charmHeritage), R.balance.companions.charmNightNative.wraith]) {
  const name = ({'Lateral Load Transfer':'Garun’s Lateral Load Transfer',Reversal:'Ash Sentinel’s Reversal'})[p.name] || p.name;
  if (name in expected) check(name,p.multiplier);
}
const game = new Campaign('normal','mage',()=>.99);
require('./helpers/field-opening.cjs').completeFieldOpening(game);
game.zone().props=[]; game.zone().buildings=[]; game.s.party=[]; game.s.mercyTime=0;
Object.assign(game.hero,{x:550,y:1200});
for (const ranged of [false,true]) {
  const e=game.makeEnemy({species:'crownguard',level:2,hp:10000,damage:50,xp:0,gold:0},{x:500,y:1200});
  Object.assign(e,{aggro:true,mountedCrownRider:true,crownTroop:true,crownAncestry:'orc',ranged});
  game.zone().enemies=[e];
  assert(game.tacticalRogueMove(e,game.hero));
  const name=ranged?'Crown Direwolf Archer Dash':'Crown Direwolf Lance Dash';
  assert.equal(e.telegraph.name,name);
  check(name,e.telegraph.coefficient);
}
assert.deepEqual([...seen].sort(),Object.keys(expected).sort());
for (const language of ['en','es']) {
  let screen;
  const menus=require('../src/prototype/menus').create({Campaign,getGame:()=>game,getLanguage:()=>language,
    openMenu:(title,body,options)=>{screen={title,body,options};},action:(label,run)=>({label,run}),closeMenu:()=>{}});
  menus.combatConditions();
  screen.options.find(a=>a.label.startsWith(language==='es'?'Daño directo':'Direct maneuver')).run();
  assert.equal(screen.body.sections.length,45);
  for (const [i,row] of screen.body.sections.entries()) {
    assert(row.title && row.text.startsWith(Math.round(Object.values(expected)[i])+'%'));
    if (language==='en') assert.equal(row.title,Object.keys(expected)[i]);
  }
}
const tune=levels.createTuning();
for (const level of [1,2,3]) {
  for (const group of ['companion','world']) {
    tune.setLevel(group,level);
    for (const slot of ['basic','signature']) {
      const effect=tune.effectFor((group==='world'?'world':'charm')+'/rogue/'+slot,group);
      for (const value of Object.values(expected)) {
        assert.equal(levels.enhanceExisting({critical:true,effect},value,'damage'),value*[1.08,1.2,1.4][level-1]);
      }
    }
  }
}
console.log('PASS 45 direct maneuvers, both mounted releases, EN/ES and three critical levels');
