const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const journal = require('../src/prototype/skill-reference.js');
function scene(weapon, armor, count=3, roll=.1) {
  const g = new Campaign('normal','ranger',()=>.8), h=g.hero;
  g.random = () => roll;
  Object.assign(h,{x:925,y:1400,weapon,armorTier:armor});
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
for (const [tier,roll,expected] of [[1,.1,0],[2,.2,0],[2,.1,1],[4,.1,1]]) {
  const s=scene(tier,0,3,roll);
  fire(s);
  const shots=()=>s.g.s.projectiles.filter(p=>p.pierceFlight).length;
  assert.equal(shots(),expected);
  if (expected) {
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
  assert.match(journal.describe(g,7,1).charge.title,/Armorbreaker/);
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
  assert.equal(journal.changes(g,7).length,2);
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
  h.skills[3]=1;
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
  visit('thorn',['Shadow Pin']);
  buy('Learn Shadow Pin');
  visit('mire',['Field Treatment','Companion Rally']);
  const starting=h.gold;
  select('Learn Companion Rally · 80 crowns');
  select('Learn Companion Rally · 80 crowns');
  select('Train Companion Rally · 30 crowns');
  select('Train Companion Rally · 30 crowns');
  assert.equal(starting-h.gold,110);
  assert.equal(h.skills[2],0);
  assert.equal(g.skillFormRank(4,true),2);
  assert.equal(g.skillFormRank(4,false),0);
  assert.equal(g.cast(4,undefined,false),false);
  buy('Learn Field Treatment');
  assert.equal(h.skills[2],1);
  assert.equal(g.skillFormRank(4,true),2);
  ui.skillBook();
  select('Companion Rally · Rank 2');
  assert.equal(screen.body.sections.length,1);
  assert.equal(screen.body.sections[0].title,'Companion Rally');
  assert.ok(screen.body.sections[0].rows.some(row=>row.label==='Companion movement'));
  select('Next rank');
  assert.equal(screen.body.sections.length,1);
  visit('ridge',['Shadow Step']);
  buy('Learn Shadow Step');
  assert.equal(g.skillFormRank(4,false),1);
  assert.equal(g.skillFormRank(6,true),1);
  assert.equal(g.skillFormRank(6,false),0);
  assert.equal(g.skillFormRank(7,true),0);
  visit('warlord',['Repelling Shot']);
  buy('Learn Repelling Shot');
  buy('Train Repelling Shot');
  assert.equal(g.skillFormRank(6,false),2);
  assert.equal(g.skillFormRank(7,true),2);
  assert.equal(g.skillFormRank(6,true),1);
  visit('citadel',['The Last Lesson']);
  buy('Learn The Last Lesson');
  const remaining=h.gold;
  while(h.skills[3]<8) buy('Train Companion Rally');
  assert.equal(remaining-h.gold,810);
  assert.equal(h.skills[2],1);
  assert.equal(g.skillFormRank(4,false),1);
  const restored=Campaign.restore(g.snapshot());
  assert.deepEqual(restored.hero.skills,h.skills);
  assert.equal(restored.skillFormRank(4,false),1);
  assert.equal(restored.skillFormRank(4,true),8);
  const sections=require('../src/prototype/archive.js').sections(g,{D:Campaign.data,R:Campaign.rules});
  assert.ok(sections.find(s=>s.title==='Your skills').topics.some(row=>row[0]==='Companion Rally'));
}
// Simulate an older v4 save. Earlier training keeps its effect without
// teaching a locked charged form or continuing to level both old forms.
{
  const old=scene(0,0).g.snapshot();
  delete old.hero.priorRangerRanks;
  old.hero.skills=[1,1,1,3,2,1,0,0];
  const g=Campaign.restore(old);
  assert.equal(g.skillFormRank(4,false),3);
  assert.equal(g.skillFormRank(6,false),1);
  assert.equal(g.skillFormRank(7,true),0);
  assert.equal(journal.describe(g,7).charge,null);
  g.hero.skills[3]=6;
  const again=Campaign.restore(g.snapshot());
  assert.equal(again.skillFormRank(4,false),3);
  assert.equal(again.hero.skills[4],2);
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
  const imported=Campaign.migrate({version:2,player:{heroClass:'ranger',gold:321}});
  assert.equal(Campaign.restore(imported.snapshot()).hero.gold,321);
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
