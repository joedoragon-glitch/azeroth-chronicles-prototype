'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const {shell} = require('./helpers/production-shell.cjs');
const fresh = mode=>new C(mode,'mage',()=>.45);
const survey = g=>g.questDefs().find(q=>q.id==='quest-5');
const visit = (g,p)=>{
  Object.assign(g.hero,{x:p.x,y:p.y});
  g.tick(.02);
};
for (const mode of ['normal','nightmare']) {
  let g=fresh(mode);
  g.skipTutorial();
  const q=survey(g);assert(g.accept(q.id));
  assert.equal(q.sites.length,5);
  const all=[...g.estateApproaches(),...g.zone().npcs.filter(p=>['minor','bridge-south'].includes(p.id))];
  for(const a of all) {
    for(const b of all)if (a!==b) assert(Math.hypot(a.x-b.x,a.y-b.y)>300);
    const route=g.route(g.hero,a);
    assert(route.length && Math.hypot(route.at(-1).x-a.x,route.at(-1).y-a.y)<110,a.id);
  }
  const ids=mode==='normal'?q.sites:q.sites.slice().reverse();
  for (const [i,id] of ids.entries()) {
    const point=all.find(p=>p.id===id);
    assert(point);
    const dest=g.questDestination(q.id);
    assert(q.sites.includes(dest.id)&&!g.s.discovered['vale:'+dest.id]);
    visit(g,point);
    assert.equal(q.sites.filter(k=>g.s.discovered['vale:'+k]).length,i+1,id);
    assert.equal(g.s.quests[q.id].paid,i===4,id);
    if(i===1) g=C.restore(JSON.parse(JSON.stringify(g.snapshot())));
  }
  assert.equal(g.zoneId,'vale');
  assert(!g.s.rescued.crypt);
  assert(!g.notices.some(n=>n.text===require('../src/prototype/narration')[5].text));
  g.checkQuests();
  assert.equal(g.s.statistics.events.filter(e=>e.type==='questComplete'&&e.id===q.id).length,1);
  assert(C.restore(g.snapshot()).s.quests[q.id].paid);
  const legacy=fresh(mode).snapshot();
  delete legacy.discovered['greenwood:estate-survey-v2'];
  legacy.discovered['vale:orchard']=legacy.discovered['vale:mill-pond']=true;
  const old=C.restore(legacy);assert(old.accept(q.id));
  assert.equal(survey(old).minSites,3);
  assert(!old.s.quests[q.id].paid);
  old.discover('goblin-camp');
  assert(old.s.quests[q.id].paid);
  assert.equal(survey(C.restore(old.snapshot())).minSites,3);
}
console.log('PASS estate arrivals, current and earlier v5 campaigns in both modes');
for(const lang of ['en','es']){
  const {scope, elements:e}=shell(lang,'mage'),g=scope.Prototype.game;
  g.skipTutorial();
  const es=lang==='es',i=Number(es),cards=C.rules.greenwoodCards;
  const choices=()=>e.get('modal-actions').children.filter(b=>b.onclick);
  const body=()=>e.get('modal-description').textContent;
  const click=prefix=>{
    const b=choices().find(b=>b.textContent.startsWith(prefix));
    assert(b&&!b.disabled,prefix+': '+choices().map(x=>x.textContent).join(' / '));
    b.click();
  };
  function interact(id){
    const p=g.zone().npcs.find(n=>n.id===id)||g.zone().props.find(n=>n.id===id);
    const point = id === 'minor' ? p.servicePoint : p;
    if (id === 'minor') assert(!g.blocked(point.x,point.y));
    Object.assign(g.hero,{x:point.x,y:point.y});
    if(id==='greenwood-gardener-refuge-light')g.hero.y+=70;
    scope.Prototype.closeMenu();
    e.get('touch-interact-button').click();
  }
  Object.assign(g.hero,C.rules.millBridgeDisplay);
  e.get('touch-interact-button').click();
  assert(body().includes(C.rules.greenwoodReadings['bridge-north'].body[i]));
  assert(!g.s.discovered['vale:bridge-north']);
  const gardenText=C.rules.greenwoodReadings.minor.body[i];
  const rest=es?'Descansar ahora':'Rest now', read=es?'Leer':'Read';
  interact('greenwood-gardener-refuge-light');
  assert(!body().includes(gardenText));
  interact('minor');
  const before=JSON.stringify([g.s.refugeSite,g.s.restCooldown,g.s.quests['quest-5']]);
  click(read);
  assert(body().includes(gardenText));
  assert.equal(JSON.stringify([g.s.refugeSite,g.s.restCooldown,g.s.quests['quest-5']]),before);
  e.get('close-button').click();
  click(rest);
  assert.equal(g.s.refugeSite.id,'minor');
  assert(g.s.restCooldown>0);
  interact('minor');
  assert(choices().some(b=>b.disabled&&b.textContent.startsWith(rest)));
  click(read);
  assert(body().includes(gardenText));
  for (const card of Object.values(cards)) {
    interact('board');
    click(es?'Misiones secundarias':'Side Quests');
    const detail = () => choices().find(b=>b.textContent===card.title[i]).children[0].textContent;
    assert(detail().includes(card.story[i]),detail());
    if (card === cards['quest-5']) {
      for(const labels of Object.values(C.rules.estateLabels)) assert(detail().includes(labels[i]),detail());
    } else assert(detail().includes(card.goal[i]),detail());
    assert(!choices().some(b=>b.textContent.startsWith(es?'Seguir misión':'Track quest')));
    click(card.title[i]);
    assert(detail().includes(es?'✓ Activa':'✓ Active'),detail());
    click(card.title[i]);
    assert(choices().some(b=>!b.disabled&&b.textContent.startsWith(es?'Seguir misión':'Track quest')));
  }
  for(const [key,entry] of Object.entries(C.rules.greenwoodReadings)){
    interact(({homestead:'greenwood-thorn-homestead-lodge',gardens:'garden-cart-gate','crypt-exterior':'entrance'})[key]||key);
    if(key==='board')click(es?'Al margen':'In the margin');
    if(key==='outbound')click(es?'Tela fina':'Fine cloth');
    if(['minor','supplier','supply-entrance','crypt-exterior'].includes(key))click(es?'Leer':'Read');
    assert(body().includes(entry.body[i]),key+' '+body());
    assert.equal(g.zoneId,'vale');
  }
  g.discover('port');
  assert(g.s.quests['quest-4'].paid);
  interact('board');
  click(es?'Misiones completadas':'Completed quests');
  click(cards['quest-4'].title[i]);
  assert(body().includes(cards['quest-4'].story[i]));
  assert(!choices().some(b=>b.textContent.startsWith(es?'Seguir misión':'Track quest')));
  console.log('PASS '+lang+' four board cards, eleven optional readings, completed entry');
}
