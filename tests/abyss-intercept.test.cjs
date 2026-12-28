'use strict';
const assert=require('node:assert/strict');
const C=require('../src/prototype/engine'), layout=require('../src/prototype/save-layout');
const {space,interception}=C.rules.dungeonArchitecture.abyss;
for(const mode of ['normal','nightmare']){
  let g=new C(mode,'paladin',()=>.73);
  g.enter('frontier');
  g.enter('abyss');
  const boss=()=>g.zone().enemies.find(e=>e.type==='boss');
  const worker=()=>g.zone().npcs.find(n=>n.id==='cage-abyss');
  const step=n=>{for(let i=0;i<n;i++)g.updateEnemies(.05)};
  const reload=()=>{
    const stage=g.zone().abyssStage;
    g=C.restore(layout.pack(g.snapshot(),C));
    assert.equal(g.zone().abyssStage,stage);
  };
  const quest=g.questDefs().find(q=>q.target==='abyss' && q.kind==='rescue');
  const [down,up]=C.rules.dungeonArchitecture.abyss.passages;
  assert.equal(g.questDestination(quest.id).id,worker().id);
  Object.assign(g.hero,space.captive);
  assert(!g.interact(worker()));
  step(15);
  assert.equal(g.zone().abyssStage,'intercept');
  reload();
  step(42);
  assert.equal(g.zone().abyssStage,'works');
  assert.deepEqual(boss().home,interception.landing);
  g.commitEnemyHpDamage(boss(),1e6,"hero",g.hero);
  assert.equal(boss().hpTarget,Math.ceil(interception.threshold*boss().maxHp));
  // A live Raider heal must not erase the threshold between HP roll and takeoff.
  boss().supportHeal = { remaining:500, seconds:5, allowIdle:true };
  step(1);
  assert.equal(g.zone().abyssStage,'works');
  assert(boss().hpTarget > Math.ceil(interception.threshold*boss().maxHp));
  for(let i=0;i<160 && g.zone().abyssStage==="works";i++){
    g.commitEnemyHpDamage(boss(),1000,"hero",g.hero);
    step(1);
  }
  assert.equal(g.zone().abyssStage,'carry');
  assert.equal(boss().hp,Math.ceil(interception.threshold*boss().maxHp));
  assert(boss().supportHeal?.remaining>0);
  assert(!g.visibleNPCs().includes(worker()));
  assert(!g.tacticalDirectTargetable(boss()));
  reload();
  step(58);
  assert.equal(g.zone().abyssStage,'final');
  reload();
  assert.deepEqual(boss().home,space.boss);
  assert.equal(worker().x,interception.release.x);
  assert.equal(g.questDestination(quest.id).id,down.id);
  Object.assign(g.hero,{x:down.x,y:down.y});
  assert(g.interact(down));
  assert.equal(g.questDestination(quest.id).id,boss().id);
  Object.assign(g.hero,interception.release);
  assert(!g.interact(worker()));
  g.commitEnemyHpDamage(boss(),1e6,"hero",g.hero);
  for(let i=0;i<120 && boss().hp>0;i++){
    g.commitEnemyHpDamage(boss(),1000,"hero",g.hero);
    step(1);
  }
  assert(g.s.keys.abyss);
  assert.equal(g.questDestination(quest.id).id,worker().id);
  assert(g.interact(worker()));
  Object.assign(g.hero,{x:up.x,y:up.y});
  assert(g.interact(up));
  assert(!g.visibleNPCs().includes(worker()));
  console.log(mode,'PASS crossing, extraction, save and rescue');
}
