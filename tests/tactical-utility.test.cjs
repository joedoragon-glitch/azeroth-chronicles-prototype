'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const R = Campaign.rules, t = R.tacticalFoundation, defs = R.tacticalUtility;
const Critical = require('../src/prototype/critical-executions');
const Levels = require('../src/prototype/critical-levels');
const World = require('../src/prototype/critical-world-native');
const Native = require('../src/prototype/critical-party-native');
const { createCanvas } = require('@napi-rs/canvas');
const art = require('../src/prototype/hero-presentation');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const game = new Campaign('normal','mage',()=>.99);
completeFieldOpening(game);
const h = game.hero, z = game.zone();
z.enemies = []; z.props = []; z.buildings = []; z.npcs = [];
game.s.party = []; game.s.time = 50; game.s.mercyTime = 0;
const enemy = () => {
  const e = game.makeEnemy({species:'goblin',level:2,hp:5000,damage:200,gold:0,xp:0},{x:500,y:1200});
  z.enemies.push(e);
  game.engage(e);
  return e;
};
const e = enemy(), other = enemy();
const profiles = new Map();
for (const [group, signature] of [
  [t.rogueMoves,false], [t.rogueMoves.species,false], [t.rogueMoves.ranged,false],
  [t.rogueMoves.captains,false], [t.rogueMoves.bosses,false],
  [t.rogueRingleaderSignatures.melee,true], [t.rogueRingleaderSignatures.ranged,true],
  [t.rogueSignatures.captains,true], [t.rogueSignatures.bosses,true],
]) for (const p of Object.values(group)) if (defs[p.name]) {
  assert.equal(p.coefficient,0,p.name);
  profiles.set(p.name,{...p,rogueSignature:signature});
}
assert.equal(profiles.size,50);
assert.equal([...profiles.keys()].filter(k=>defs[k].slow).length,5);
assert.equal([...profiles.keys()].filter(k=>defs[k].dizzy).length,2);
const sessions = { enabled:true, stream:{next:()=>0} };
const world = game._criticalWorldNative = World.createSession(Critical,Levels,sessions);
const party = game._criticalPartyNative = Native.createSession(Critical,Levels,sessions);
const close = (a,b,name) => assert(Math.abs(a-b)<1e-7,name+' '+a+' vs '+b);
function reset() {
  game.s.time += 20;
  game.clearPartyCharges();
  game._tacticalScatter?.clear();
  game._partyChargeClock = null;
  game.clearControl(h);
  Object.assign(h,{x:560,y:1200,immune:0});
  Object.assign(e,{x:500,y:1200,form:'ringleader',pursuitBurst:0});
  other.pursuitBurst = 0;
}
function release(name) {
  const move = profiles.get(name);
  game.tacticalResolveRogueMove(e,{...move,rogueMove:true, targetId:'hero',
    radius:move.radius || 120,x:h.x,y:h.y,angle:0,mobileRogueCast:true});
}
for (const level of [1,2,3]) {
  world.setCriticalLevel('world',level);
  party.setCriticalLevel('companion',level);
  for (const [name,profile] of profiles) {
    reset();
    const spec=defs[name], key=spec.enhanced;
    const expected=spec[key]+Levels.LEVERS[spec.lever].values[level-1];
    const before=game.targetHp(h);
    if (spec.interrupt) assert(game.beginPartyCharge(h,1));
    release(name);
    assert.equal(game.targetHp(h),before,name);
    assert(!h.rogueSlow,name);
    assert.equal(!!h.slow,!!spec.slow,name);
    assert.equal(!!h.dizzy,!!spec.dizzy,name);
    if (spec.slow || spec.dizzy) close(game.slowMovementFactor(h),.65,name);
    if (spec.root) assert(game.masonRooted(h),name);
    if (spec.silence) assert(game.mageSilenceActive(h),name);
    if (spec.scatter) close(game.tacticalScatterState(h).remaining,spec.scatter,name);
    if (spec.weaken) close(game.weakenFactor(h),1-.1*spec.weaken,name);
    if (spec.wither) close(game.witherHealingFactor(h),.8,name);
    if (spec.guard) close(game.activeWard(other).reduction,spec.guard,name);
    const until = (u,k) => game.tacticalStatus(u,k)?.until-game.s.time;
    const actual = key==='cover' ? e.rogueDustCoverUntil-game.s.time :
      key==='seconds' ? (spec.wither ? game.witherEffects(h).at(-1).until :
        spec.weaken ? game._weakens.get(h).expiries[0] :
        spec.haste ? game.tacticalStatus(e,'haste').until : game.activeWard(e).until)-game.s.time :
      key==='retry' ? game.partyChargeRecovery(h) : key==='rally' ? other.pursuitBurst :
      key==='dizzy' ? h.dizzy-.25 : key==='slow' ? h.slow : until(h,key);
    close(actual,expected,name);
    const receipt=party.release(game,'charm/rogue/'+spec.lever+'/'+(profile.rogueSignature?'signature':'basic'),'ally');
    close(game.tacticalCritical(spec,receipt)[key],expected,name);
  }
  for (const [species,p] of Object.entries(R.balance.companions.charmHeritage)) {
    const spec=defs[p.name];
    if (!spec) continue;
    assert.equal(p.multiplier,0);
    const receipt=party.release(game,'charm/heritage/'+species,'ally');
    close(game.tacticalCritical(spec,receipt)[spec.enhanced],
      spec[spec.enhanced]+Levels.LEVERS[spec.lever].values[level-1],species);
  }
}
reset();
const nearby=game.unit('soldier',h.x+75,h.y), far=game.unit('soldier',h.x+81,h.y);
game.s.party=[nearby,far];
for (const u of [nearby,far]) assert(game.beginPartyCharge(u,1));
release('Crag Tyrant’s Shoulder Feint');
assert(game.partyChargeState(nearby).interrupted);
assert(!game.partyChargeState(far).interrupted);
assert.equal(game.partyChargeRecovery(h),0);
reset();
assert(game.beginPartyCharge(h,1));
game.partyChargeState(h).readyAt=game.partyChargeNow();
release('Ridge Tyrant’s Stone Feint');
assert(!game.partyChargeState(h).interrupted);
h.immune=1;
release('Cinder Spitter Smokecloud');
assert(game.tacticalHidden(e));
assert.equal(game.weakenFactor(h),1);
reset();
game.tacticalSelf(nearby,defs['Blinding Dust'],true);
assert.equal(game.activeWard(nearby),null);
assert(game.tacticalHidden(nearby));
const hp=game.targetHp(nearby);
game.hitParty(nearby,100,0,e.id,false,{basicAttack:true});
assert.equal(game.targetHp(nearby),hp);
game.hitParty(nearby,100,0,e.id,false,{shape:'area',criticalExecution:{critical:true}});
assert(game.targetHp(nearby)<hp);
release('Writ of Restraint');
const end=game.tacticalStatus(h,'root').until;
game.s.time+=.5;
release('Writ of Restraint');
assert(game.tacticalStatus(h,'root').until>end);
assert(game.mageSilenceActive(h));
game.s.time+=5;
assert(!game.mageSilenceActive(h) && !game.masonRooted(h) && !game.tacticalHidden(nearby));
reset();
game._criticalWorldNative=null;
game.s.skillBlockRngState=1;
Object.assign(nearby,{x:h.x,y:h.y,immune:0});
game.s.party=[nearby];
release('Cinder Spitter Smokecloud');
assert.equal(game.s.skillBlockRngState,270369);
assert.equal(game.weakenFactor(nearby),1);
assert.equal(game.weakenFactor(h),.9);
assert(game.tacticalHidden(e));
const icons=new Set();
for(const id of 'slow dizzy concussion wither weaken fracture taunt haste ward tired silence root cover scatter rally interrupt bind armorbreak immunity push decoy block'.split(' ')){
  const ctx=createCanvas(32,32).getContext('2d');
  art.conditionIcon(ctx,id);
  const bytes=ctx.getImageData(0,0,32,32).data;
  assert(bytes.some(Boolean),id);
  icons.add(Buffer.from(bytes).toString('base64'));
}
assert.equal(icons.size,22);
console.log('PASS 50 tactical actions × 3 tiers, shared critical values, heritage, interrupts, cover, refresh and 22 condition badges');
for (const language of ['en','es']) {
  let screen;
  const menus=require('../src/prototype/menus').create({
    Campaign, getGame:()=>game, getLanguage:()=>language,
    openMenu:(title,body,options)=>{screen={title,body,options};},
    action:(label,run)=>({label,run}),closeMenu:()=>{},
  });
  menus.combatConditions();
  screen.options[0].run();
  assert.equal(screen.body.sections.length,52);
  for (const row of screen.body.sections) assert(row.title && row.text && row.condition);
  assert(screen.body.sections.some(row=> row.title === (language==='es'?'Viento cruzado':'Crosswind') &&
      row.text.includes(language==='es'?'Mareo':'Dizzy')));
}
