const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const journal = require('../src/prototype/skill-reference.js');
function scene(weapon, armor, count=3, roll=.1) {
  const g = new Campaign('normal','ranger',()=>.8), h=g.hero;
  g.random = () => roll;
  Object.assign(h,{x:925,y:1400,weapon,armorTier:armor,
    rangerGearTraining:{heart:weapon,pierce:weapon>=2?weapon:0,rain:armor}});
  const foes=g.zone().enemies.slice(6,6+count);
  g.zone().enemies=foes;
  foes.forEach((e,i)=>Object.assign(e,{x:995+i*30,y:1400,aggro:true,introHeroProvoked:true,
    hp:5000,maxHp:10000,hpTarget:5000}));
  return {g,h,foes};
}

function fire({g,h,foes}) {
  h.basicCd=0;
  assert.ok(g.cast(1,foes[0].id,false,null,true));
}
for (const [tier,bonus] of [0,.1,.15,.2,.25].entries()) {
  const s=scene(tier,0,1,.9);
  fire(s);
  assert.equal(s.g.s.projectiles[0].heartBonus || 0, bonus);
  s.g.updateProjectiles(.25);
  assert.ok(s.foes[0].hpTarget<5000);
}
for (const [tier,roll,expected] of [[1,.1,0],[2,.2,0],[2,.1,1],[3,.1,1],[4,.1,1]]) {
  const s=scene(tier,0,3,roll);
  fire(s);
  const shots=()=>s.g.s.projectiles.filter(p=>p.pierceFlight).length;
  assert.equal(shots(),expected);
  if (expected) {
    const shaft=s.g.s.projectiles.find(p=>p.pierceFlight);
    assert.ok(Math.abs(shaft.damage/s.g.power()-[6,8.7,12.3][tier-2])<1e-8);
    assert.ok(s.h.cd[6]>0);
    fire(s);
    assert.equal(shots(),1);
    assert.equal(Campaign.restore(s.g.snapshot()).hero.cd[6],s.h.cd[6]);
  }
}
assert.equal(scene(2,0).g.rangerGearRain(),false);
{
  const {g,h,foes}=scene(2,1,2);
  assert.equal(g.rangerGearRain(),false);
  g.recallParty();
  assert.ok(h.chargedCd[4]>0);
  assert.equal(g.rangerGearRain(true),false);
  assert.equal(Campaign.restore(g.snapshot()).hero.chargedCd[4],h.chargedCd[4]);
}
{
  const {g,h,foes}=scene(4,4);
  foes[0].aggro=false;
  assert.equal(g.rangerGearRain(),false);
  foes[0].aggro=true;
  g.tick(.05);
  assert.ok(h.chargedCd[4]>0);
  h.skills.fill(1);
  for (const [slot,charged] of [[5,false],[5,true],[7,false]])
    assert.equal(g.cast(slot,foes[0].id,charged),false);
  assert.equal(Campaign.restore(g.snapshot()).hero.skills[4],1);
  assert.match(journal.describe(g,7,1).tap.title,/Repelling Shot/);
  assert.match(journal.describe(g,15,1).charge.title,/Armorbreaker/);
}
function hit(tier,hp) {
  const s=scene(tier,0,1,.9);
  fire(s);
  s.g.s.projectiles[0].damage=1000;
  const victim=s.foes[0];
  victim.hp=victim.hpTarget=hp;
  s.g.updateProjectiles(.25);
  return hp-victim.hpTarget;
}
for (const [hp,extra] of [[10000,0],[6000,125],[2000,250],[1500,250]])
  assert.equal(Math.round(hit(4,hp)-hit(0,hp)),extra);
{
  const {g,h}=scene(0,0);
  for (const family of Object.keys(Campaign.rules.teachers)) {
    const catalog=g.teacherCatalog(family);
    assert.ok(!catalog.learn.includes(5) && !catalog.train.includes(5));
  }
  h.skills.fill(1);
  assert.match(journal.describe(g,4,1).charge.title,/Companion Rally/);
  assert.equal(journal.changes(g,7,1).length,1);
  const other=new Campaign('normal','mage',()=>.8);
  assert.ok(Object.keys(Campaign.rules.teachers).some(f=>other.teacherCatalog(f).learn.includes(5)));
}
// The proximity check counts enemies irrespective of direction. Keep all three east.
{
  const {g,h,foes}=scene(0,1,3,.9);
  foes[2].x=h.x+151;
  assert.equal(g.rangerGearRain(),false);
  foes[2].x=h.x+150;
  assert.ok(g.rangerGearRain());
  const cooldown=h.chargedCd[4];
  g.recallParty();
  assert.equal(h.chargedCd[4],cooldown);
  assert.equal(g._heroSkillEffects.length,1);
  g.s.time+=.44;
  g.advanceHeroSkillEffects(.44);
  assert.equal(foes[0].hpTarget,5000);
  g.s.time+=.02;
  g.advanceHeroSkillEffects(.02);
  assert.ok(foes[0].hpTarget<5000);
  assert.equal(foes[0].slow,2);
}
for (const [i,radius] of [370,390,410,440].entries()) {
  const {g,h,foes}=scene(0,i+1,1);
  foes[0].x=h.x+radius+1;
  g.recallParty();
  assert.equal(h.chargedCd[4],0);
  foes[0].x=h.x+radius;
  g.recallParty(); // cancellation cannot trigger rain
  assert.equal(h.chargedCd[4],0);
  g.recallParty();
  assert.ok(h.chargedCd[4]>0);
  assert.equal(g._heroSkillEffects.length,1);
}
{
  const {g,h,foes}=scene(0,2,3);
  for (const e of foes) e.aggro=false;
  g.recallParty();
  assert.equal(h.chargedCd[4],0);
  g.recallParty();
  foes[0].aggro=true;
  g.recallParty();
  foes[1].aggro=foes[2].aggro=true;
  assert.equal(g.rangerGearRain(),false);
  assert.equal(g._heroSkillEffects.length,1);
}
{
  const {g,h}=scene(0,1,1);
  h.rangerLevels[4]=1;
  for (const u of g.s.party) Object.assign(u,{x:h.x,y:h.y,active:true});
  assert.ok(g.cast(4,undefined,true));
  assert.ok(g.activeLivingParty().every(u=>g.rangerRallyActive(u)));
  assert.equal(h.cd[3],0);
  assert.equal(h.chargedCd[4],0);
  const wait=h.chargedCd[3];
  assert.ok(wait>0);
  g.recallParty();
  assert.ok(g.s.recallActive && h.chargedCd[4]>0);
  assert.equal(h.chargedCd[3],wait);
  assert.equal(g.recallSecondsRemaining(),5);
  g.recallParty();
  assert.ok(!g.s.recallActive);
}
// Use the same menus and payment callbacks as a rescued instructor.
{
  const g=new Campaign('normal','ranger',()=>.8), h=g.hero;
  h.gold=50000;
  let screen;
  const ui=require('../src/prototype/menus.js').create({
    getGame:()=>g, Campaign, D:Campaign.data, closeMenu:()=>{},
    action:(label,run,hint,disabled)=>({label,run,hint,disabled}),
    openMenu:(title,body,actions)=>{screen={title,body,actions};}
  });
  function select(prefix) {
    const entry=screen.actions.find(a=>a.label.startsWith(prefix));
    assert.ok(entry && !entry.disabled, prefix);
    entry.run();
  }
  function visit(family,lessons) {
    g.s.rescued[family]=true;
    ui.teacher({family,name:g.boss(family).captive});
    select('Hero skills');
    assert.deepEqual(screen.actions.filter(a=>a.label.startsWith('Learn '))
      .map(a=>a.label.slice(6).split(' · ')[0]), lessons);
  }
  function buy(name) {
    select(name+' ·');
    select(name+' ·');
  }
  assert.equal(g.learn(4,'mire'),false);
  visit('thorn',['Shadow Pin','Arrow Volley']);
  buy('Learn Arrow Volley');
  assert.equal(g.skillLevel(2),0);
  assert.ok(g.companionSecondSkillUnlocked());
  assert.equal(g.upgrade(10,'thorn'),true);
  assert.equal(g.upgrade(10,'thorn'),false);
  visit('mire',['Field Treatment','Party Heal','Companion Rally']);
  const starting=h.gold;
  buy('Learn Companion Rally');
  buy('Train Companion Rally');
  assert.equal(starting-h.gold,136);
  assert.equal(g.skillLevel(3),0);
  assert.equal(g.skillLevel(11),0);
  assert.equal(g.skillFormRank(4,false),0);
  assert.equal(g.cast(4,undefined,false),false);
  buy('Learn Party Heal');
  assert.equal(g.skillLevel(3),0);
  assert.equal(g.skillLevel(4),2);
  ui.skillBook();
  select('Companion Rally · Level 2');
  assert.equal(screen.body.sections.length,1);
  assert.equal(screen.body.sections[0].title,'Companion Rally');
  assert.ok(screen.body.sections[0].rows.some(row=>row.label==='Companion movement'));
  select('Preview next level');
  assert.equal(screen.body.sections.length,1);
  visit('ridge',['Shadow Step','Vaulting Shot']);
  buy('Learn Shadow Step');
  assert.equal(g.skillFormRank(4,false),1);
  assert.equal(g.skillFormRank(6,true),0);
  buy('Learn Vaulting Shot');
  assert.equal(g.skillFormRank(6,false),0);
  visit('warlord',['Repelling Shot','Armorbreaker']);
  buy('Learn Repelling Shot');
  buy('Train Repelling Shot');
  assert.equal(g.skillLevel(7),2);
  assert.equal(g.skillFormRank(7,true),0);
  assert.equal(g.skillFormRank(6,true),1);
  visit('citadel',['The Last Lesson','Countermand']);
  buy('Learn Countermand');
  assert.equal(g.skillLevel(8),0);
  const remaining=h.gold;
  while(g.skillLevel(4)<6) buy('Train Companion Rally');
  assert.equal(remaining-h.gold,784);
  assert.equal(g.skillLevel(11),1);
  assert.equal(g.skillFormRank(4,false),1);
  const restored=Campaign.restore(g.snapshot());
  assert.deepEqual(restored.hero.rangerLevels,h.rangerLevels);
  assert.equal(restored.skillFormRank(4,false),1);
  assert.equal(restored.skillFormRank(4,true),8);
  const sections=require('../src/prototype/archive.js').sections(g,{D:Campaign.data,R:Campaign.rules});
  assert.equal(sections.find(s=>s.title==='Your skills').topics.length,13);
}
// Original v4 pairs and earlier draft saves must not grant unlearned partners.
{
  const old=scene(0,0).g.snapshot();
  delete old.hero.rangerLevels;
  old.hero.skills=[1,1,1,3,2,1,0,0];
  const g=Campaign.restore(old);
  assert.equal(g.skillLevel(6),3);
  assert.equal(g.skillLevel(4),3);
  assert.equal(g.skillLevel(7),1);
  assert.equal(g.skillLevel(14),1);
  assert.equal(g.skillLevel(15),0);
  g.hero.rangerLevels[4]=6;
  const again=Campaign.restore(g.snapshot());
  assert.equal(again.skillLevel(6),3);
  assert.equal(again.hero.skills[4],2);
  old.hero.priorRangerRanks=[0,0];
  const draft=Campaign.restore(old);
  assert.equal(draft.skillLevel(6),1);
  assert.equal(draft.skillLevel(7),0);
  const bad=draft.snapshot();
  bad.hero.rangerLevels[10]=7;
  assert.throws(()=>Campaign.restore(bad),/Ranger skill levels/);
}
// Each lesson can be bought without its former partner. Upper-level instructors
// can catch up a learned skill, but cannot grant another specialist's lesson.
{
  const {g,h}=scene(0,0);
  h.gold=50000;
  const training=Campaign.rules.rangerTraining;
  assert.deepEqual(Object.keys(training.caps).map(f=>g.teacherCatalog(f).maxRank),[2,3,4,5,6]);
  const initial=h.gold;
  for(const family of Object.keys(training.caps)) g.s.rescued[family]=true;
  assert.equal(g.learn(2,'citadel'),false);
  const available=training.lessons.slice().reverse();
  for(const {id,slot,charged,teacher,total} of available) {
    const original={...h.rangerLevels},gold=h.gold;
    assert.equal(g.skillLesson(slot,charged),id);
    if(teacher!=='start') {
      assert.equal(g.skillFormRank(slot,charged),0);
      assert.ok(g.learn(id,teacher));
      assert.equal(g.learn(id,teacher),false);
    }
    for(let level=1;level<=6;level++) {
      assert.equal(g.skillLevel(id),level);
      assert.equal(g.skillFormRank(slot,charged),1+(level-1)*7/5);
      const ref=journal.describe(g,id);
      if(id===15) {
        const damage=ref.charge.metrics.find(m=>m.key==="damage").value;
        assert.ok(Math.abs(damage/g.power()-(6+1.26*(level-1)))<1e-8);
      }
      if(id===3 || id===10) {
        assert.equal(ref.role,'Automatic');
        assert.ok(!(ref.tap || ref.charge).metrics.some(m=>m.key==='preparation'));
      }
      assert.equal(!!ref.charge,charged);
      assert.equal(!!ref.tap,!charged);
      for(const metric of [ref.auto,ref.tap,ref.charge].filter(Boolean).flatMap(x=>x.metrics))
        assert.ok([metric.value].flat().every(Number.isFinite),ref.name+' '+metric.key);
      if(level<6) {
        assert.ok(journal.changes(g,id).some(group=>group.rows.length>0));
        assert.ok(g.upgrade(id,'citadel'));
      }
    }
    assert.equal(g.upgrade(id,'citadel'),false);
    assert.equal(gold-h.gold,total);
    assert.deepEqual(h.rangerLevels,{...original,[id]:6});
  }
  assert.equal(initial-h.gold,17015);
  assert.deepEqual(Campaign.restore(g.snapshot()).hero.rangerLevels,h.rangerLevels);
}
{
  const {g,h,foes}=scene(0,0,1);
  g.s.rescued.thorn=true;
  h.gold=100;
  assert.ok(g.learn(10,'thorn'));
  assert.equal(g.cast(2,foes[0].id,false),false);
  assert.equal(g.cast(2,foes[0].id,true),false);
  fire({g,h,foes});
  const shots=()=>g.s.projectiles.filter(p=>p.automaticVolley);
  assert.equal(shots().length,3);
  assert.ok(shots().every(p=>p.target===foes[0].id));
  assert.equal(h.chargedCd[1],8*(1-g.heroCooldownReduction()));
  fire({g,h,foes});
  assert.equal(shots().length,3);
  assert.equal(Campaign.restore(g.snapshot()).hero.chargedCd[1],8*(1-g.heroCooldownReduction()));
  assert.equal(h.cd[1],0);
  assert.ok(h.chargedCd[1]>0);
  assert.equal(g.skillLevel(2),0);
}
{
  const s=scene(0,0,3), {g,h,foes}=s;
  fire(s);
  assert.equal(h.chargedCd[1],0);
  h.rangerLevels[10]=6;
  // Leave separate lanes so the first enemy cannot intercept the other shots.
  foes[1].y-=60; foes[2].y+=60;
  h.cd[1]=4;
  fire(s);
  const shots=g.s.projectiles.filter(p=>p.automaticVolley);
  assert.equal(shots.length,6);
  for(const foe of foes) assert.equal(shots.filter(p=>p.target===foe.id).length,2);
  assert.equal(h.cd[1],4);
  assert.equal(h.chargedCd[1],8*(1-g.heroCooldownReduction()));
  for(let i=0;i<15;i++)g.updateProjectiles(.03);
  assert.ok(foes.every(e=>e.hpTarget<5000));
}
for(const [heroHp,allyHp,patient] of [[.2,.1,'hero'],[.45,.2,'ally'],[.65,.45,'hero'],[.8,.5,'ally'],[.75,.65,null]]) {
  const {g,h}=scene(0,0,1);
  const ally=g.unit('soldier',940,1400);
  g.s.party=[ally];
  h.rangerLevels[3]=1;
  h.hp=h.hpTarget=h.maxHp*heroHp;
  ally.hp=ally.hpTarget=ally.maxHp*allyHp;
  g.alliedHealCooldownRecoveryMultiplier=()=>1;
  assert.equal(g.cast(3),false);
  g.autoRangerSupport();
  assert.equal(!!g.primaryTreatment(h),patient==='hero');
  assert.equal(!!g.primaryTreatment(ally),patient==='ally');
  assert.equal(h.cd[2]>0,!!patient);
  assert.equal(h.chargedCd[2],0);
}
// A smith can sell before the partner is rescued. Each lesson is optional,
// prepaid, independent of the other lessons and never resets a recovery timer.
{
  const {g,h,foes}=scene(0,0,1);
  h.gold=20000;
  let view;
  const ui=require('../src/prototype/menus.js').create({
    getGame:()=>g, Campaign, D:Campaign.data, closeMenu:()=>{},
    action:(label,run,hint,disabled)=>({label,run,hint,disabled}),
    openMenu:(title,body,actions)=>{view={title,body,actions};}
  });
  for(const [smith,teacher] of Object.entries(Campaign.rules.rangerTraining.smithPartners)) {
    const tier=Campaign.rules.balance.equipment.tiers[smith];
    const old=h.gold;
    assert.equal(g.gear(smith,'weapon'),false);
    g.s.rescued[smith]=true;
    ui.smith({family:smith,name:g.boss(smith).captive});
    assert.ok(view.body.includes('Rescue '+g.boss(teacher).captive.split(' ')[0]));
    assert.ok(g.gear(smith,'weapon'));
    assert.ok(g.gear(smith,'armor'));
    assert.equal(h.gold,old-g.equipmentCost('weapon',tier)-g.equipmentCost('armor',tier));
    assert.equal(h.weapon,tier);
    assert.equal(h.armorTier,tier);
    assert.equal(h.rangerGearTraining.heart,tier-1);
    assert.equal(h.rangerGearTraining.rain,tier-1);
    if(tier===1) {
      assert.equal(g.rangerGearRain(true),false);
      fire({g,h,foes});
      assert.ok(!g.s.projectiles[0].heartBonus);
    }
    assert.equal(g.claimGearLesson(teacher,'heart'),false);
    const prepaid=h.gold;
    g.s.rescued[teacher]=true;
    assert.equal(g.prepaidLessons(teacher).length,tier===1?2:3);
    ui.teacher({family:teacher,name:g.boss(teacher).captive});
    const heart=view.actions.find(a=>a.label==='Heartseeker · Prepaid');
    heart.run();
    assert.equal(h.rangerGearTraining.heart,tier);
    assert.equal(h.rangerGearTraining.rain,tier-1);
    assert.equal(g.claimGearLesson(teacher,'heart'),false);
    assert.ok(g.claimGearLesson(teacher,'rain'));
    assert.equal(g.claimGearLesson(teacher,'pierce'),tier>=2);
    assert.equal(h.gold,prepaid);
    assert.deepEqual(g.prepaidLessons(teacher),[]);
  }
  const saved=g.snapshot();
  assert.deepEqual(Campaign.restore(saved).hero.rangerGearTraining,h.rangerGearTraining);
  saved.hero.rangerGearTraining.rain=5;
  assert.throws(()=>Campaign.restore(saved),/equipment training/);
}
{
  const {g,h}=scene(0,0);
  g.s.rescued.mire=g.s.rescued.thorn=g.s.rescued.crypt=true;
  h.gold=5000;
  assert.equal(g.prepaidLessons('thorn').length,0);
  g.learn(2,'thorn'); g.learn(10,'thorn');
  assert.ok(g.gear('crypt','armor'));
  assert.ok(g.barracksSpecialists().some(n=>n.family==='thorn'));
  const restored=Campaign.restore(g.snapshot());
  assert.ok(restored.claimGearLesson('thorn','rain'));
  // Restore clears combat. Re-engage a living target before calling Recall.
  assert.equal(restored.rangerGearRain(true),false);
  Object.assign(restored.zone().enemies[0],{x:restored.hero.x+70,y:restored.hero.y,
    aggro:true,introHeroProvoked:true,returning:false,hp:5000,maxHp:10000,hpTarget:5000});
  restored.recallParty();
  assert.ok(restored.hero.chargedCd[4]>0);
}
// Historical v4 training cost is credited for the pair only once.
{
  const old=scene(0,0).g.snapshot();
  old.hero.gold=1000;
  const amounts=[0,400,480,640,880,1200,1600,2080,2640];
  for(const [rank,refund] of amounts.entries()) {
    old.hero.skills[4]=rank;
    const paid=Campaign.restore(old);
    assert.equal(paid.hero.gold,1000+refund);
    assert.equal(paid.hero.skills[4],rank);
    assert.equal(paid.s.statistics.goldEarned,old.statistics.goldEarned);
    assert.equal(old.hero.gold,1000);
    assert.equal(old.hero.rangerRefundDue,undefined);
    assert.equal(Campaign.restore(paid.snapshot()).hero.gold,1000+refund);
  }
  assert.throws(()=>Campaign.restore({...old,hero:{...old.hero,rangerRefundDue:2641}}));
  const capped=Campaign.restore({...old,hero:{...old.hero,gold:1e9-100}});
  assert.equal(capped.hero.gold,1e9);
  const reload=Campaign.restore(capped.snapshot());
  assert.equal(reload.hero.rangerRefundDue,2540);
  assert.ok(reload.spend(3000));
  assert.equal(reload.hero.rangerRefundDue,0);
  assert.equal(Campaign.restore(reload.snapshot()).hero.gold,1e9-460);
  assert.throws(()=>Campaign.restore({version:2,player:{heroClass:'ranger',gold:321}}),/Unsupported/);
  const storageApi=require('../src/prototype/persistence.js');
  const db=new Map([[storageApi.saveKey('normal'),JSON.stringify(old)]]);
  const storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
  const store=storageApi.create({storage,Campaign});
  const loaded=store.load('normal');
  assert.equal(loaded.hero.gold,3640);
  assert.ok(store.save(loaded,{}));
  assert.equal(store.load('normal').hero.gold,3640);
  const backup=storageApi.prepareExternalExport(loaded,Campaign);
  assert.equal(Campaign.restore(JSON.parse(backup.text)).hero.gold,3640);
}
{
  const arena=new Campaign('arena','ranger');
  const before=arena.hero.gold;
  assert.ok(arena.learn(4,'mire'));
  arena.hero.skills[4]=8;
  assert.equal(Campaign.restore(arena.snapshot()).hero.gold,before);
  Campaign.enableRoguePlaytest();
  for(const cls of ['paladin','mage','rogue']) {
    const g=new Campaign('normal',cls);
    assert.equal(g.skillTrainingCost(4,0),160);
    assert.equal(g.skillTrainingCost(4,7),420);
    g.hero.skills[4]=8;
    assert.equal(Campaign.restore(g.snapshot()).hero.gold,g.hero.gold);
  }
}
console.log('Ranger gear, training, refund, Journal, save and combat checks passed');
