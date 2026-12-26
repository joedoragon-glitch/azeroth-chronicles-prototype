'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const {shell} = require('./helpers/production-shell.cjs');
const R = C.rules;
assert.equal(Object.keys(R.questCards).length, 20);
for(const lang of ['en','es']) {
  const {scope,elements:e}=shell(lang,'mage'),g=scope.Prototype.game;
  const i=Number(lang==='es');
  const choices=()=>e.get('modal-actions').children.filter(b=>b.onclick);
  const body=()=>e.get('modal-description').textContent;
  const click=prefix=>{
    const b=choices().find(b=>b.textContent.startsWith(prefix));
    assert(b&&!b.disabled,prefix+' · '+choices().map(b=>b.textContent.slice(0,55)));
    b.click();
  };
  const visit=p=>{
    scope.Prototype.closeMenu();
    Object.assign(g.hero,{x:p.x,y:p.y});
    e.get('touch-interact-button').click();
  };
  const npc=id=>g.zone().npcs.find(n=>n.id===id);
  g.skipTutorial();
  visit(npc('outbound'));
  click(i?'¿Y por qué':'Why stop');
  assert(body().endsWith(i?'Que se distraen.':'They get distracted.'));
  for(const region of ['vale','march','highlands','frontier','crown']) {
    if(region!=='vale') g.enter(region);
    for(const q of g.questDefs().filter(q=>q.region===region && !q.tutorial && q.kind!=='rescue' && !q.requiresRescues)){
      visit(npc('board'));click(i?'Misiones secundarias':'Side Quests');
      const card=R.questCards[q.id];
      click(card.title[i]);assert(body().includes(card.story[i]),q.id+' '+body());
      assert(!body().includes('undefined'),body());
      if(q.anchor||q.crossing)assert(body().includes(card.goal[i]),body());
    }
    for(const [key,note] of Object.entries(R.regionalNotes[region]||{})){
      const title=note.title||R.questCards[note.quest].title;
      if(key==='accounts') {
        g.s.rescued.cindermaw=false;
        visit(npc('supply-entrance'));
        assert(!choices().some(b=>b.textContent.includes(title[i])));
        g.s.rescued.cindermaw=true;
      }
      if(key==='fortress-gate'){
        visit(npc(key));assert(!body().includes(note.body[i]));
        g.s.rescued.citadel=true;g.s.rescued.cindermaw=true;
      }
      const p=key==='minor'?g.zone().props.find(n=>n.regionalDistrict==='burned-hamlet-home'&&n.structure==='garden'):npc(key==='accounts'?'supply-entrance':key);
      visit(p);
      if(['dungeon','transport'].includes(p.kind))click((i?'Leer':'Read')+' · '+title[i]);
      assert(body().includes(note.body[i]),key+' · '+body());
      assert.equal(g.zoneId,region);
    }
    const family={vale:'crypt',march:'archive',frontier:'abyss'}[region];
    if(family){
      g.s.rescued[family]=true;g.refreshNPCs();
      const n=g.zone().npcs.find(n=>n.family===family&&['smith','alchemist'].includes(n.kind));
      assert(n,family);visit(n);click(i?'Leer ·':'Read ·');
      assert(body().includes(R.questFollowups[family][i]),body());
    }
    console.log('PASS',lang,region,'cards and Interact');
  }
}
for(const mode of ['normal','nightmare']){
  for(const [index,rule] of Object.entries(R.regionalObjectives)){
    const id='quest-'+index;
    let g=new C(mode,'paladin',()=>.55);
    const q=g.questDefs().find(n=>n.id===id);
    g.enter(q.region);
    assert(g.accept(id));
    const old=JSON.parse(JSON.stringify(g.snapshot())); delete old.discovered['quests:regional-objectives-v2'];
    const alt=q.sites.filter(k=>k!==q.anchor);
    if(rule.anchor){
      for(const k of alt.slice(0,3))g.discover(k);
      for(const k of alt.slice(0,2))old.discovered[q.region+':'+k]=true;
    }else{
      g.s.quests[id].count=q.target;
      g.checkQuests();
      old.quests[id].count=q.target-1;
    }
    assert(!g.s.quests[id].paid,id);
    g=C.restore(g.snapshot());
    const key=rule.anchor||rule.crossing;
    assert.equal(g.questDestination(id).id,key);
    g.discover(key);g.discover(key);
    assert(g.s.quests[id].paid);
    assert.equal(g.s.statistics.events.filter(ev=>ev.type==='questComplete'&&ev.id===id).length,1);
    const legacy=C.restore(old),l=legacy.questDefs().find(n=>n.id===id);
    assert(!l.crossing&&!l.anchor&&!legacy.s.quests[id].paid);
    if(rule.anchor)legacy.discover(alt[2]);
    else {legacy.s.quests[id].count++;legacy.checkQuests();}
    assert(legacy.s.quests[id].paid);
    console.log('PASS',mode,id,'fresh and prior rules after reload');
  }
}
