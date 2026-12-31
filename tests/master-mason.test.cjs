'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine.js');
const FX = require('../src/prototype/combat-visuals.js');
const {completeFieldOpening} = require('./helpers/field-opening.cjs');
const key = 'vale-mason';
const find = g => {
  const crew = g.zone().enemies.filter(e => e.captainProfile === key && !e.summon);
  assert.equal(crew.length, 1);
  return crew[0];
};
const reload = g => C.restore(JSON.parse(JSON.stringify(C.exportSnapshot(g.snapshot()))));
for (const mode of ['normal', 'nightmare']) {
  let g = new C(mode, 'mage');
  // Exercise the actual posts without prescribing a particular spacing.
  function checkSupport(game) {
    completeFieldOpening(game);
    game.hero.level = 2;
    const captain = find(game);
    const workers = game.zone().enemies.filter(u => u.pack==='vale-pack-6' && u.species==='skeleton');
    assert.equal(workers.length,3);
    const aura = C.rules.enemyLeaderAura[game.enemyLeaderAuraRank(captain)-1];
    for (const u of workers) {
      assert(Math.hypot(captain.x-u.x,captain.y-u.y)<=aura.radius);
      assert.equal(game.enemyLeaderAuraBonuses(u).powerPercent,aura.powerPercent);
      assert(!u.aggro);
    }
    captain.aggro=true;
    game.releaseMasonOvertime(captain);
    assert(workers.every(u=>u.aggro && game._masonCrew?.get(u)?.owner===captain));
  }
  checkSupport(new C(mode,'mage'));
  const old = g.snapshot();
  old.zones.vale.enemies = old.zones.vale.enemies.filter(e => !e.fieldCaptain);
  delete old.zones.vale.fieldCaptainVersion;
  g = reload(C.restore(old));
  checkSupport(reload(g));
  const e = find(g), z = g.zone(), wagon = z.npcs.find(n => n.id === 'outbound');
  assert.equal(e.species, 'skeleton');
  assert.equal(e.name, 'Lifebuilder');
  assert(!g.atlasKnown(e));
  assert.equal(e.captainMentor, 'crypt');
  assert.equal(e.captainVisualIdol, 'crypt');
  assert.equal(g.enemyRanged(e), false);
  assert.equal(e.maxHp, 420);
  assert.equal(g.treasuryRecoverySite().profile, 'supply-vale');
  completeFieldOpening(g);
  g.hero.level = 2;
  g.s.party = [];
  Object.assign(g.hero, {x:wagon.x,y:wagon.y});
  assert.deepEqual([e.x,e.y], C.rules.roomCaptains[key].post);
  assert(!C.rules.roomCaptains[key].patrol);
  assert(Math.hypot(wagon.x-e.x,wagon.y-e.y) > g.enemyAcquisitionRange(e)+100);
  assert.equal(g.idleWanderProfile(e), C.rules.idleWander.ordinary);
  g.updateCaptainPatrol = () => assert.fail('no captain patrol');
  let moved=false;
  for (let i=0; i<160; i++) {
    g.updateEnemies(.05);
    const d=Math.hypot(e.x-e.home.x,e.y-e.home.y);
    if(d>2) moved=true;
    assert(d<=60);
  }
  assert(moved && !e.aggro);
  assert(g.visibleNPCs().some(n => n.id === 'outbound'));
  e.hp = e.maxHp/2;
  assert(g.triggerCaptainPhase(e));
  assert(!g.triggerCaptainPhase(e));
  assert.equal(e.captainOvertimeCd,0);
  g.damage(e, 5000, 'hero');
  g.rollHp(e, 6, true);
  assert(e.deathPaid);
  assert(g.atlasKnown(e));
  assert.equal(g.s.treasuryRecovery.vale?.captainVictories || 0,0);
  g = reload(g);
  assert(g.atlasKnown(find(g)));
  assert(find(g).surrendered && find(g).neutral);
  Object.assign(g.hero,{x:800,y:500});
  g.updatePacks(61);
  assert(g.atlasKnown(find(g)));
  assert(find(g).surrendered && find(g).neutral && find(g).hp > 0);
  assert(!g.updateIdleWander(find(g),1));
}
const g = new C('normal','mage'), e = find(g);
completeFieldOpening(g);
g.hero.level = 2;
g.s.time = 30;
g.s.mercyTime = 0;
g.s.party = [];
g.zone().enemies = [e];
e.aggro = true;
const World = require('../src/prototype/critical-world-native.js');
g._criticalWorldNative = World.createSession(require('../src/prototype/critical-executions.js'),
  require('../src/prototype/critical-levels.js'), {enabled:true, stream:{next:()=>0}});
g._criticalWorldNative.setCriticalLevel('world',1);
const origin = {x:2580,y:680};
const cast = i => {
  Object.assign(g.hero, origin, {hp:500,maxHp:500,immune:0});
  delete g.hero.hpTarget;
  e.lastCaptainAttack = null;
  g.random = () => [.01,.48,.99][i];
  assert(g.startCaptainAttack(e,g.hero));
  const a = e.telegraph;
  assert.equal(a.index,i);
  assert.equal(FX.warningShapes(a,[]).length,[2,1,3][i]);
  g.random = () => .99;
  return a;
};
const {audio} = require('./helpers/audio-context.cjs');
function verifySound(index, hit) {
  const cues = audio(), notes = [], sweeps = [];
  cues.playSoundEvent = () => true;
  cues.noiseBurst = () => {};
  cues.sweep = (from,to) => sweeps.push([from,to]);
  cues.tone = pitch => notes.push(pitch);
  for (const f of g.effects.filter(f => f.type === 'enemyVfx')) {
    if (f.stage === 'release') cues.ctx.currentTime += 1.5;
    cues.effect(f);
  }
  assert.deepEqual(sweeps, [[[55,38]],[],[[64,39]]][index]);
  const release = [[44,45,44], [87,86.35], [91,98.4]][index];
  assert.deepEqual(notes, hit ? [...release,69] : release, 'only a hit adds the contact accent');
}
for(let i=0;i<3;i++) {
  g.effects = [];
  const a=cast(i);
  assert(!e.specialCd, 'no fixed timer at commitment');
  const before=g.targetHp(g.hero);
  g.resolveAttack(e);
  assert(g.targetHp(g.hero)<before, a.name+' hits the mark');
  assert(a.criticalExecution, a.name+' uses one shared critical receipt');
  assert(g.effects.some(f=>f.skillId==='captain/'+key+'/'+i && f.stage==='impact' &&
    !f.target && f.geometry.arenaLines.length===a.arenaLines.length));
  e.telegraph=null;
  verifySound(i,true);
  g.effects = [];
  const next=cast(i);
  // Outside the row, beside the twin rays, or between adjacent cleavage planes.
  const [dx,dy]=[[-66,0],[0,58],[78,45]][i];
  Object.assign(g.hero,{x:next.x+dx,y:next.y+dy});
  g.resolveAttack(e);
  verifySound(i,false);
  assert.equal(g.targetHp(g.hero),500,a.name+' respects safe gaps');
  e.telegraph=null;
}
e.hp = e.maxHp/2;
assert(g.triggerCaptainPhase(e));
for (let i=0; i<3; i++) {
  const a = cast(i);
  assert(!e.specialCd, 'High Polish does not restart the old interval');
  assert.equal(a.total, [1.25,1.25,1.25][i]);
  e.telegraph = null;
}
// No critical boost, no extra hits at intersections and no status from a blocked lane.
{
  const game = new C('normal','mage',()=>.99);
  completeFieldOpening(game);
  game.hero.level = 2;
  game.skipTutorial();
  game.s.time = 30;
  game.s.mercyTime = 0;
  const mason = find(game), h = game.hero;
  game.zone().enemies = [mason];
  game.s.party = [];
  mason.aggro = true;
  function aim(index) {
    Object.assign(h,{x:mason.x-150,y:mason.y,immune:0,dizzy:0});
    Object.assign(mason,{lastCaptainAttack:null,specialCd:0,cd:0,telegraph:null});
    game.random = () => [.01,.48,.99][index];
    assert(game.startCaptainAttack(mason,h));
    game.random = () => .99;
    assert.equal(mason.telegraph.index,index);
  }
  for (const i of [0,1,2]) {
    aim(i);
    const before = game.targetHp(h);
    const expected = game.damageAfterArmor(h, [16,11,21][i], game.armor());
    game.resolveAttack(mason);
    assert(Math.abs(before-game.targetHp(h)-expected)<1e-6);
    assert.equal(h.dizzy,i===1 ? 1.25 : 0);
  }
  aim(1);
  h.y += 24;
  game.resolveAttack(mason);
  assert.equal(h.dizzy,0);
  aim(1);
  const shield = game.unit('soldier',mason.x-65,mason.y);
  game.s.party = [shield];
  game.rollSkillBlock = () => 0;
  const before = game.targetHp(h);
  game.resolveAttack(mason);
  assert(game.targetHp(shield)<shield.hp);
  assert(!shield.dizzy && !h.dizzy);
  assert.equal(game.targetHp(h),before);
}
const dev=new C('developer','ranger');
const copy=dev.developerSummon('captain:'+key);
assert(copy?.fieldCaptain && copy.summon && copy.developerSummon);
assert.equal(copy.baseHp,find(dev).baseHp);
console.log('PASS Lifebuilder · ordinary idle, permanent surrender, saves, return, phase, native warnings, real hits and misses, developer summon');
for (const lang of ['en','es']) {
  const game = new C(), wagon = game.zone().npcs.find(n => n.id==='outbound');
  let menu;
  const menus = require('../src/prototype/menus.js').create({
    getGame:()=>game, Campaign:C, D:C.data, getLanguage:()=>lang,
    action:(name,run)=>({name,run}), openMenu:(title,body,actions,back)=>{menu={title,body,actions,back};},
  });
  menus.wagonQueue();
  assert.equal(menu.title,'Lifebuilder');
  assert.equal(menu.body.split('\n\n').length,3);
  assert(!menu.body.includes('\\n'));
  assert(menu.body.includes(lang==='es'?'El último soy yo':'I was, by the way.'));
  const before=game.hero.gold;
  menus.transport(wagon);
  const options=menu.actions.map(a=>a.name);
  assert.deepEqual(options,lang==='es'
    ? ['¿Y por qué paran tan lejos de Millhaven?', 'Tela fina']
    : ['Why stop so far from Millhaven?', 'Fine cloth']);
  menu.actions[0].run();
  assert(menu.body.endsWith(lang==='es'?'Que se distraen.':'They get distracted.'));
  assert(menu.body.includes(lang==='es'?'terminen el turno':'finish their shift'));
  menu.back();
  assert.deepEqual(menu.actions.map(a=>a.name),options);
  menu.actions[1].run();
  assert(menu.body.includes('Lantern Shore'));
  menu.back();
  assert.deepEqual(menu.actions.map(a=>a.name),options);
  assert.equal(game.hero.gold,before);
  assert.equal(game.zoneId,'vale');
}

// Real class casts and rolling HP through the encounter boundary. Isolate the
// captain and protect the hero to check resolution independently of balance.
C.enableRoguePlaytest();
for (const cls of ['paladin','mage','ranger','rogue']) {
  const fight = new C('normal',cls,()=>.83);
  completeFieldOpening(fight);
  fight.hero.level = 2;
  fight.skipTutorial();
  fight.s.time=30;
  fight.s.mercyTime=0;
  const captain=find(fight);
  Object.assign(fight.hero,{x:captain.x-45,y:captain.y,immune:200,order:null});
  fight.zone().enemies=[captain];
  fight.s.party=[];
  for(let i=0;i<3;i++) fight.xp(fight.xpRequired());
  assert(fight.lockTappedEnemy(captain));
  for(let tick=0;tick<2400 && !captain.surrendered;tick++) {
    if(tick%10===0) fight.cast(1,captain.id);
    fight.tick(.05);
  }
  assert(captain.surrendered && captain.neutral && captain.hp>0,cls);
  assert(fight.masonOfferPending(),cls);
  assert.equal(fight.enemyLeaderAuraRank(captain),-1);
}
console.log('PASS Lifebuilder surrender via native skill damage with all four classes');

// Mohs Hardness follows the visible HP roll, independently of the pending damage.
{
  const game = new C('normal', 'mage', () => .99);
  completeFieldOpening(game);
  game.hero.level = 2;
  game.s.time = 30;
  game.s.mercyTime = 0;
  game.s.party = [];
  const mason = find(game);
  mason.aggro = true;
  Object.assign(game.hero, {x:mason.x-45, y:mason.y});
  function hit(expected, piercing=false) {
    const hp = mason.hp;
    // Periodic flag isolates this passive from the armor already paid on a damage budget.
    game.damage(mason,10,'hero',{periodicDamage:true,piercing});
    assert(Math.abs(hp-game.targetHp(mason)-expected)<1e-6, 'damage at '+hp+' HP: '+(hp-game.targetHp(mason)));
    game.applyHpGain(mason,10);
  }
  hit(9.6);
  for (const [hp,damage] of [[315,8.9],[210,8],[105,7]]) {
    mason.hpTarget = hp;
    game.rollHp(mason, 5, true);
    hit(damage);
    game.applyHpGain(mason,420);
    hit(damage);
  }
  hit(10,true);
  assert.equal(game.effects.filter(f=>f.type==='mohs').length,3);
  const fresh = find(reload(game));
  assert.equal(fresh.mohsTier, undefined);
  assert.equal(mason.mohsTier,3);
  game.finishDisengage(mason);
  assert.equal(mason.mohsTier,undefined);
  assert.equal(game.masonHardness(mason),.04);
  mason.hpTarget = 90;
  game.rollHp(mason,.5,true);
  assert.equal(game.masonHardness(mason),.04);
  game.rollHp(mason,4,true);
  assert.equal(game.masonHardness(mason),.30);
  game.applyHpGain(mason,300);
  mason.hpTarget = 380;
  assert.equal(find(reload(game)).mohsTier,3);
  const A = require('../src/prototype/archive.js'), data = { D:C.data, R:C.rules };
  const entry = JSON.stringify(A.sections(game,data)).match(/Mohs Hardness[^"]+protection\./)[0];
  assert.match(A.translateArchive(entry,A.translationNames(game,data)),/^Dureza de Mohs.*30%/);
  console.log('PASS cumulative Mohs Hardness, healing, piercing, rolled HP, reset, save and Archive');
}

// Let the stock Greenwood encounter choose Wedge, without setting its cast,
// target, tactical turn or cooldown. Keep only the player alive for observation.
for (const roll of [.01,.48,.95]) {
  const game = new C('normal','mage',()=>roll);
  completeFieldOpening(game);
  game.hero.level = 2;
  game.skipTutorial();
  game.s.time = 30;
  game.s.mercyTime = 0;
  game.s.party = [];
  const mason = find(game);
  Object.assign(game.hero,{x:mason.x-45,y:mason.y,hp:5000,maxHp:5000,immune:0,order:null});
  let specials = 0, split = false;
  for (let i=0; i<300 && !split; i++) {
    const prev = mason.telegraph, {x,y} = game.hero;
    game.updateEnemies(.05);
    game.s.time += .05;
    if (prev && prev !== mason.telegraph) {
      if (prev.captainSkill) specials++;
      if (prev.wedge) {
        assert.equal(specials,2);
        assert(Math.abs(Math.hypot(game.hero.x-x,game.hero.y-y)-85)<1e-6);
        split = true;
      }
    }
  }
  assert(split,'Lifebuilder must actually use Wedge');
}
{
  const game = new C('normal','mage',()=>.99);
  completeFieldOpening(game);
  game.hero.level = 2;
  game.skipTutorial();
  game.s.time = 30;
  game.s.mercyTime = 0;
  const mason = find(game), h = game.hero, {x,y} = mason;
  game.zone().enemies = [mason];
  mason.aggro = true;
  const cast = (turn) => {
    game.s.time += 4;
    game.effects = [];
    mason.telegraph = null;
    mason.rogueBasicTurn = turn;
    game.s.party = [];
    Object.assign(h,{x:x-55,y,hp:500,maxHp:500,immune:0});
    delete h.hpTarget;
    assert(game.tacticalRogueMove(mason,h));
    return mason.telegraph;
  };
  game.rollSkillBlock = () => .99;
  const hook = cast(0);
  assert.equal(hook.name,'Bone Hook');
  assert(hook.mobileRogueCast && !hook.wedge);
  const friend = game.unit('soldier',x-45,y+10);
  game.s.party = [friend];
  game.resolveAttack(mason);
  assert.deepEqual([h.x,h.y,friend.x,friend.y],[x-110,y,x-45,y+10]);
  const w = cast(1);
  assert.deepEqual([w.name,w.total,w.radius,w.coefficient,w.x,w.y],['Wedge',.95,114,1.2,x,y]);
  assert(!w.mobileRogueCast && w.wedge);
  const units = [-20,20,0,40,50,60].map(dy=>game.unit('soldier',x-55,y+dy));
  const [north,south,aligned,outside,immune,covered] = units;
  outside.x = x-115;
  immune.immune = 2;
  game.s.party = units;
  const line = game.line.bind(game);
  game.line = (from,to) => to !== covered && line(from,to);
  game.resolveAttack(mason);
  assert.deepEqual([north.y,south.y],[y-105,y+105]);
  assert.equal(Math.abs(h.y-aligned.y),170);
  assert.deepEqual([outside.y,immune.y,covered.y],[y+40,y+50,y+60]);
  for (const u of [north,south,aligned,h]) {
    assert.equal(u.x,x-55);
    assert(game.targetHp(u)<u.hp);
  }
  for (const u of [outside,immune,covered]) assert.equal(game.targetHp(u),u.hp);
  const events = game.effects.filter(f=>f.type==='enemyVfx' && f.geometry.wedge);
  assert.equal(events.filter(f=>f.stage==='release').length,1);
  assert.equal(events.filter(f=>f.stage==='impact' && !f.target).length,1);
  const cues = audio(), sounds = [];
  cues.playSoundEvent = () => true;
  cues.tone = () => {};
  cues.sweep = (from,to,t) => { if(from===60 && to===37) sounds.push(t); };
  cues.noiseBurst = (t,duration) => { if(duration===.135) sounds.push(t); };
  events.forEach(f=>cues.effect(f));
  assert.equal(sounds.length,2);
  assert(Math.abs(sounds[1]-sounds[0]-.075)<1e-6);
  cast(1);
  h.x = x-115;
  const boundary = game.unit('soldier',x-114,y);
  game.s.party = [boundary];
  game.resolveAttack(mason);
  assert.equal(h.y,y);
  assert.equal(game.targetHp(h),h.hp);
  assert.equal(Math.abs(boundary.y-y),85);
  cast(1);
  const blocker = game.unit('soldier',x-40,y-20);
  game.s.party = [blocker];
  game.rollSkillBlock = () => 0;
  game.resolveAttack(mason);
  assert.equal(blocker.y,y-20);
  assert(game.targetHp(blocker)<blocker.hp);
  cast(1);
  game.clearSegment = () => false;
  game.resolveAttack(mason);
  assert.deepEqual([h.x,h.y],[x-55,y]);
  console.log('PASS Wedge AI, lateral split, radius, dodge, cover, collision, sound and unchanged Bone Hook');
}

// Alternate only committed casts. A failed cast leaves the hero turn available.
{
  const game = new C('normal','mage',()=>.01);
  completeFieldOpening(game);
  game.hero.level = 2;
  game.skipTutorial();
  const m = find(game), h = game.hero;
  game.zone().enemies = [m];
  game.s.time = 30;
  game.s.mercyTime = 0;
  m.aggro = true;
  Object.assign(h,origin);
  const ally = game.unit('soldier',h.x+55,h.y);
  game.s.party = [ally];
  const aim = (unit) => {
    m.telegraph = null;
    assert(game.startCaptainAttack(m,unit));
    return m.telegraph.x;
  };
  assert(!game.startCaptainAttack(m,ally,false,true));
  assert.equal(aim(ally),h.x);
  assert.equal(aim(ally),ally.x);
  h.hpTarget = 0;
  assert.equal(aim(ally),ally.x);
  delete h.hpTarget;
  aim(ally);
  assert.equal(aim({...ally,shadowStep:true}),ally.x);
  aim(ally);
  const line = game.line.bind(game);
  game.line = (a,b) => b !== h && line(a,b);
  assert.equal(aim(ally),ally.x);
  game.line = line;
  aim(ally);
  h.x = m.x-421;
  assert.equal(aim(ally),ally.x);
  game.cancelEncounter(m);
  Object.assign(h,origin);
  assert.equal(aim(ally),h.x);
}

{
  g.s.party = [];
  g.s.hazards = [];
  const pave = () => {
    cast(0);
    g.hero.x -= 66; // Dodge the release, then stand in the impact strip.
    g.resolveAttack(e);
    e.telegraph = null;
    const row = g.s.hazards.at(-1);
    assert.equal(row.kind,'paving');
    assert.equal(row.arenaLines.length,2);
    assert(!row.damage && !row.criticalExecution);
    assert(!g.companionDangerShapes().some(s=>s.source===row));
    return row;
  };
  const pulses = [];
  g.hitParty = (unit,damage,mana,id) => { pulses.push([unit,damage,id]); return true; };
  for (const fps of [20,30,60,120]) {
    pave();
    pulses.length = 0;
    for (let i=1;i<=3*fps;i++) {
      if(i===fps+1) Object.assign(g.hero,origin);
      g.updateProjectiles(1/fps);
      assert.equal(pulses.length,0);
      assert.equal(g.s.hazards.length,i===3*fps ? 0 : 1);
    }
    assert(!g.barricadeCrossing(g.hero,e));
  }
  pave();
  assert.equal(reload(g).s.hazards.length,0);
  g.cancelEncounter(e);
  assert.equal(g.s.hazards.length,0);
  pave();
  g.kill(e);
  assert(e.surrendered && !g.s.hazards.length);
  console.log('PASS Lifebuilder alternating aim, cover, Shadow Step, paving geometry, expiry and cleanup');
}

// Sample the native selector at each percentage midpoint. The local player
// stays a Mage even when another actor supplies the target class.
{
  const game = new C('normal','mage',()=>.01);
  const m = find(game), h = game.hero;
  Object.assign(h,origin);
  const soldier = game.unit('soldier',h.x+55,h.y);
  const archer = game.unit('archer',h.x+30,h.y);
  game.s.party = [soldier,archer];
  const roll = (target, value, normal = true) => {
    m.telegraph = null;
    m.masonNormalTurn = normal;
    game.random = () => value;
    assert(game.startCaptainAttack(m,target));
    return m.telegraph.index;
  };
  const sample = (target, expected, n=100) => {
    const counts = [0,0,0];
    for (let i=0;i<n;i++) counts[roll(target,(i+.5)/n)]++;
    assert.deepEqual(counts,expected);
  };
  const melee = [30,20,50], ranged = [45,20,35];
  for (const phase of [false,true]) {
    m.captainPhase = phase;
    sample(h,[40,35,25]);
    sample({...archer,class:'paladin'},melee);
    sample({...soldier,class:'ranger'},ranged);
    sample({...soldier,class:'mage'},[40,35,25]);
    sample({...archer,class:'rogue'},[30,30,40]);
    sample(soldier,melee);
    sample(archer,ranged);
    sample({...soldier,charmOrigin:{role:'soldier'}},melee);
    sample({...archer,charmOrigin:{role:'archer'}},ranged);
    for (const boss of C.data.bosses) {
      const pet = game.unit('pet',archer.x,archer.y,boss.id);
      sample(pet,game.petDefinition(pet).role==='ranged' ? ranged : melee);
    }
  }
  // At 55%, Soldier chooses Cleavage, Mage chooses Refraction.
  assert.equal(roll(soldier,.55,false),1);
  assert.equal(m.telegraph.x,h.x);
  assert.equal(roll(soldier,.55),2);
  assert.equal(m.telegraph.x,soldier.x);
  assert.equal(roll({...archer,shadowStep:true},.42,false),0);
  assert.equal(m.telegraph.x,archer.x);
  game.magePlanSuppressed = (_,plan) => plan.name === 'Double Refraction';
  sample(soldier,[30,0,50],80);
  game.magePlanSuppressed = () => false;
  for(let i=0;i<5;i++) assert.equal(roll(h,.95),2);
  m.captainProfile = 'supply-vale';
  m.lastCaptainAttack = 0;
  assert.equal(roll(h,.01),0,'Scornfang can now repeat an eligible charge');
  console.log('PASS Lifebuilder target classes, troops, Charm, pets, rerouting, repeats and eligibility');
}
// Use the natural positions, both before and after the opening kill.
for (const mode of ['normal','nightmare']) for (const first of ['captain','worker']) {
  const game = new C(mode,'mage',()=>.83);
  const team = game => game.zone().enemies.filter(u=>game.wagonCrew(u));
  if (first==='worker') completeFieldOpening(game);
  game.s.mercyTime = 0;
  const captain=find(game), workers=team(game).filter(u=>u!==captain);
  assert.equal(workers.length,3);
  const target=first==='captain'?captain:workers[0];
  Object.assign(game.hero,{x:target.x-45,y:target.y,order:null});
  game.engage(target,false);
  assert(team(game).every(u=>!u.aggro));
  assert(!game.damage(target,100,'hero',{automaticBasic:true}));
  assert(!game.s.discovered['vale:mason-queue']);
  const home={x:captain.x,y:captain.y};
  assert(game.lockTappedEnemy(target));
  assert(game.cast(1,target.id));
  const stray={source:'hero',target:'other',delay:10,life:20};
  const pending={source:'enemy',sourceId:captain.id,delay:10,life:20};
  game.s.projectiles.push(pending,stray);
  for(let i=0;i<80 && !game.effects.some(e=>e.type==='wagonQueue');i++) game.tick(.05);
  assert.equal(game.effects.filter(e=>e.type==='wagonQueue').length,1,mode+first);
  assert(!game.s.projectiles.includes(pending) && game.s.projectiles.includes(stray));
  game.s.projectiles=game.s.projectiles.filter(p=>p!==stray);
  if(first==='worker') assert(Math.hypot(captain.x-home.x,captain.y-home.y)>10);
  for(const u of team(game)){
    assert(u.neutral && !u.aggro && u.hp===u.maxHp && !u.surrendered);
    assert(!game.damage(u,1000));
    assert(!game.lockTappedEnemy(u));
  }
  assert(game.visibleNPCs().some(n=>n.id==='outbound'));
  const saved=reload(game);
  assert(team(saved).every(u=>u.neutral && !u.aggro));
  completeFieldOpening(saved);
  saved.xp(saved.xpRequired());
  assert.equal(saved.hero.level,2);
  saved.s.mercyTime=0;
  assert(team(saved).every(u=>!u.neutral));
  saved.engage(saved.zone().enemies.find(u=>u.id===target.id));
  assert(team(saved).every(u=>u.aggro));
  const others=saved.zone().enemies.filter(u=>u.pack==='vale-pack-10');
  assert(others.every(u=>!u.aggro));
  saved.releaseMasonOvertime(find(saved));
  const m=find(saved);
  const eligible=others.filter(u=>Math.hypot(u.x-m.x,u.y-m.y)<=C.rules.roomCaptains[key].overtime.radius);
  assert(eligible.length && eligible.every(u=>u.aggro));
  assert(others.filter(u=>u.aggro).length<=3);
}
console.log('PASS wagon intervention, save, release, shared alerts and second crew');
