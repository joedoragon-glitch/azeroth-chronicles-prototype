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
  assert.equal(journal.describe(g,7,1).tap,null);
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
  assert.equal(journal.changes(g,7).length,1);
  const other=new Campaign('normal','mage',()=>.8);
  assert.ok(Object.keys(Campaign.rules.teachers).some(f=>other.teacherCatalog(f).learn.includes(5)));
}
console.log('Ranger equipment checks passed');
