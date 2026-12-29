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
  const es=language==='es';
  const impacts=screen.body.sections.filter(row=>row.text.includes(es?'terreno sólido':'solid terrain'));
  assert.equal(impacts.length,3);
  for(const [distance,time] of [[55,.75],[90,0],[100,1.5]]) {
    const row=impacts.find(r=>r.text.includes(distance+(es?' unidades':'-unit')));
    assert(row && row.text.includes(es?'100 %':'100%') && row.text.includes(es?'50 unidades':'50 units'));
    assert.equal(row.text.includes(es?'Conmoción':'Concussion'),!!time);
    if(time) assert(row.text.includes((es?String(time).replace('.',','):time)+' s'));
  }
  for (const row of screen.body.sections) assert(row.title && row.text && row.condition);
  assert(screen.body.sections.some(row=> row.title === (language==='es'?'Viento cruzado':'Crosswind') &&
      row.text.includes(language==='es'?'Mareo':'Dizzy')));
}

// Controlled geometry, real releases, displacement, rolling HP and Concussion.
const impacts = [
  ['Shield Reposition',55,220,.75],
  ['Crosswind',90,360,0],
  ['Drowned Keeper’s Floodgate Turn',100,400,1.5],
];
assert.deepEqual([...profiles.keys()].filter(n=>defs[n].push).sort(),impacts.map(a=>a[0]).sort());
game.s.party=[];
game.line=()=>true;
game.barricadeCrossing=()=>false;
game.weakenedEnemyDamage=()=>200;
game.snapshotPassiveOutgoingFactor=()=>1;
const wall = distance => {
  game.clearSegment=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)<=distance;
};
function setup(distance) {
  reset();
  Object.assign(h,{hp:1000,hpTarget:1000,maxHp:1000});
  wall(distance);
}
for (const [name,push,maximum,seconds] of impacts) {
  for (const level of [0,1,2,3]) {
    game._criticalWorldNative=level ? world : null;
    if(level) world.setCriticalLevel('world',level);
    for (const fraction of [0,.25,.5,.75,1]) {
      setup(push*fraction);
      release(name);
      close(1000-game.targetHp(h),maximum*(1-fraction),name);
      close(h.x-560,defs[name].lateral ? 0 : push*fraction,name);
      close(h.y-1200,defs[name].lateral ? push*fraction : 0,name);
      assert.equal(game.concussionActive(h),!!seconds && fraction<1,name);
      if(game.concussionActive(h)) {
        close(game._concussions.get(h).until-game.s.time,seconds,name);
        assert(!game.applyConcussion(h,3));
        game.s.time+=seconds+1;
        assert(!game.applyConcussion(h,3));
      }
    }
  }
}
game._criticalWorldNative=null;
setup(0);
h.immune=1;
release('Shield Reposition');
assert.equal(game.targetHp(h),1000);
assert(!game.concussionActive(h));
setup(0);
game.s.party=[nearby];
Object.assign(nearby,{x:h.x,y:h.y,hp:1000,hpTarget:1000});
game.s.skillBlockRngState=1;
release(impacts[2][0]);
assert.equal(game.targetHp(nearby),1000);
assert(!game.concussionActive(nearby) && !nearby.dizzy);
assert(game.concussionActive(h));
setup(0);
h.class='paladin';
h.shieldStance=8;
h.shieldRank=8;
release(impacts[2][0]);
close(1000-game.targetHp(h),120,'resisted collision');
close(game._concussions.get(h).until-game.s.time,.45,'resisted concussion');
h.shieldStance=0;
setup(0);
game.ordinaryKnockback(e,h,100,false,{terrainImpact:true,seconds:2});
close(1000-game.targetHp(h),400,'damaging impact');
game.companionBasicAttackDamage=()=>200;
game.attackResetProtected=()=>false;
game.tacticalRogueLeashAllows=()=>true;
Object.assign(other,{type:'mob',form:'normal',x:nearby.x+40,y:nearby.y,hp:1000,hpTarget:1000});
game.tacticalEffect(nearby,other,defs['Shield Reposition'],true);
close(1000-game.targetHp(other),220,'allied impact');
assert(game.concussionActive(other));
game.clearConcussion(other);
wall(100);
game.tacticalRogueLeashAllows=()=>false;
game.tacticalEffect(nearby,other,defs['Shield Reposition'],true);
close(1000-game.targetHp(other),220,'encounter boundary');
assert(!game.concussionActive(other));
console.log('PASS three collision profiles, both sides, five distances, critical tiers, resistance, block, immunity, grace and leash');

// No dependence on primary HP loss. A 200-unit push has no per-skill cap.
game.s.party=[];
for (const [distance,blocked] of [[200,200],[100,25],[50,0]]) {
  setup(distance-blocked);
  game.ordinaryKnockback(e,h,distance,false,{terrainImpact:true});
  close(1000-game.targetHp(h),4*blocked,'world impact');
  assert(!game.concussionActive(h));
}
game.tacticalRogueLeashAllows=()=>true;
game.power=()=>88;
h.skills[0]=1;
h.rangerLevels={1:1};
for (const heroClass of ['paladin','mage','ranger']) {
  h.class=heroClass;
  setup(25);
  Object.assign(other,{x:h.x+150,y:h.y,hp:1000,hpTarget:1000});
  game.clearConcussion(other);
  game.shieldPush(other,100,1);
  close(1000-game.targetHp(other),150,heroClass);
  assert(game.concussionActive(other));
}
setup(25);
other.hpTarget=1000;
game.ordinaryKnockback(h,other,100,true,{terrainImpact:true,pullTo:h});
close(1000-game.targetHp(other),150,'Implosion');
game.shieldPush(other,100,1,false);
close(1000-game.targetHp(other),150,'control-only shove');
console.log('PASS uncapped terrain damage, ordinary attacks, hero pushes, pulls and control-only exception');

// Use the native damage and movement paths. Only terrain geometry is controlled.
h.class='mage';
game.s.party=[];
for (const profile of [t.rogueMoves.species.orc,t.rogueMoves.captains['vale-mason'],t.rogueMoves.bosses.mine]) {
  e.family=profile.style==='slab'?'mine':'';
  const distance=profile.wedge?85:profile.style==='slab'?100:55;
  const castAtWall=available=>{
    setup(available);
    game.tacticalResolveRogueMove(e,{...profile,rogueMove:true,targetId:'hero',
      x:h.x,y:h.y,radius:120,angle:0,mobileRogueCast:true});
    assert(!game.concussionActive(h),profile.name);
    return 1000-game.targetHp(h);
  };
  const direct=castAtWall(distance);
  assert(direct>0,profile.name);
  close(castAtWall(0)-direct,4*distance,profile.name);
}
const Ref=require('../src/prototype/skill-reference');
for(const [cls,slot,form] of [['mage',5,'tap'],['mage',5,'charge'],['paladin',3,'charge'],
    ['paladin',6,'charge'],['paladin',7,'charge'],['ranger',7,'tap']]){
  h.class=cls;
  const info=Ref.describe(game,slot,1);
  assert(info[form].metrics.some(m=>m.key==='terrainImpact'&&m.value===100),cls+slot);
}
console.log('PASS direct shove, Wedge, slab, skill journal');

// Repeat with the native field collision query and a single solid prop.
setup(100);
delete game.clearSegment;
delete game.barricadeCrossing;
z.props=[{id:'impact-stone',x:h.x+85,y:h.y,r:20}];
game.ordinaryKnockback(e,h,100,false,{terrainImpact:true});
close(h.x,610,'solid prop stops travel after 50 units');
close(1000-game.targetHp(h),200,'remaining 50 units');
console.log('PASS solid field obstacle at half travel');
