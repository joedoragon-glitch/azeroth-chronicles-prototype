'use strict';
const assert=require('node:assert/strict');
const C=require('../src/prototype/engine');
const id='side-crown-foundry';
for(const mode of ['normal','nightmare']){
  const g=new C(mode,'ranger',()=>.73);
  g.enter('crown');
  const gate=g.zone().npcs.find(n=>n.id==='foundry');
  assert.equal(gate.name,'The Crown Foundry');
  Object.assign(g.hero,{x:gate.x,y:gate.y});
  assert(g.interact(gate));
  const z=g.zone(), exit=z.npcs.find(n=>n.sideExit), book=z.npcs.find(n=>n.sideCodex);
  assert.equal(z.id,id);
  assert.equal(g.zoneSize(),1600);
  assert.equal(z.npcs.filter(n=>n.sideExit).length,1);
  assert.equal(z.props.filter(p=>p.structure==='pillar').length,7);
  assert.equal(g.traps().length,4);
  assert.equal(z.props.filter(p=>p.crownFoundryEquipment).length,5);
  const point=([x,y])=>({x,y});
  const go=(a,b)=>{
    const path=g.route(a,b);
    assert(path.length && path.at(-1).x===b.x && path.at(-1).y===b.y,JSON.stringify(b));
    for(const q of path){
      assert(g.clearSegment(a,q,15),JSON.stringify([a,q]));
      a=q;
    }
  };
  for (const p of z.props) {
    assert(!g.blocked(p.x,p.y,id,p.r,true),p.id);
    if(p.r)assert(g.blocked(p.x,p.y,id,0),p.id);
    for(const q of z.props)if(p!==q)assert(Math.hypot(p.x-q.x,p.y-q.y)>p.r+q.r,p.id+' '+q.id);
  }
  for(const [x,y,solid] of [[520,450,true],[520,300,false],[1010,960,true],[1010,760,false],[1320,175,true]]){
    const a={x:x-95,y},b={x:x+95,y};
    assert.equal(g.rangedLine(a,b),!solid,'shot '+x+','+y);
    assert.equal(g.rangedSegment(a,b),!solid);
    assert.equal(g.clearSegment(a,b,15),!solid);
  }
  for(const p of [book,...g.traps(),...z.enemies.map(e=>e.home),...[
    [270,295],[780,310],[1290,305],[1280,700],[1280,1130],[740,1250],
    [270,1100],[280,1450],[295,765],[280,420],
  ].map(point)]){
    assert(!g.blocked(p.x,p.y,id,16),JSON.stringify(p));
    go(exit,p);go(p,exit);
  }
  for(const e of z.enemies)assert(!g.blocked(e.x,e.y,id,g.actorRadius(e)));
  const snap=g.snapshot();
  for(const raw of [snap,C.storageSnapshot(structuredClone(snap))]){
    const r=C.restore(structuredClone(raw),()=>.73);
    assert.deepEqual(r.zone().props.map(p=>[p.id,p.x,p.y]),z.props.map(p=>[p.id,p.x,p.y]));
    assert.equal(r.zone().enemies.length,14);
    assert(r.interact(r.zone().npcs.find(n=>n.sideExit)));
    assert.equal(r.zoneId,'crown');
  }
  const old=structuredClone(snap),was=old.zones[id];
  was.sideDungeonVersion=1;was.props=[];
  was.enemies[0].hp=0;was.enemies[3].hp=100;
  old.hero.x=520;old.hero.y=450;
  const migrated=C.restore(old,()=>.73);
  assert(!migrated.blocked(migrated.hero.x,migrated.hero.y));
  assert.equal(migrated.zone().enemies[0].hp,0);
  assert.equal(migrated.zone().enemies[3].hp,100);
  assert.equal(migrated.zone().props.length,z.props.length);
  Object.assign(g.hero,{x:book.x,y:book.y});
  assert(g.interact(book));
  g.syncSideRewardBalance(z);
  z.sideGoldPaid=z.sideGoldLeft;
  z.sideGoldLeft=0;
  g.kill(z.enemies[0]);
  assert(z.sideCleared);
  const cleared=C.restore(C.storageSnapshot(g.snapshot()),()=>.73);
  cleared.enter('crown');
  cleared.enter(id);
  cleared.updateGuardianReinforcements(36);
  assert.equal(cleared.s.criticalCodices[id],true);
  assert(cleared.zone().sideCleared);
  assert(!cleared.zone().enemies.some(e=>e.hp>0&&!e.surrendered&&!e.neutral));
  console.log('PASS',mode,'Crown Foundry doors, clearances, routes, shots, raw and packed persistence');
}
