'use strict';
const assert=require('node:assert/strict'), C=require('../src/prototype/engine');
const {shell}=require('./helpers/production-shell.cjs');
for(const lang of ['en','es']){
 const i=Number(lang==='es'),{scope,elements:e}=shell(lang,'mage'),g=scope.Prototype.game;
 g.skipTutorial();
 const captain=g.zone().enemies.find(u=>u.captainProfile==='vale-mason');
 captain.hp=0;
 g.kill(captain);
 assert(g.answerMason(false));
 assert(g.travel(1),'ordinary wagon reaches Reedport after refusal');
 g.s.clock=120;g.updateNight();
 const choices=()=>e.get('modal-actions').children.filter(b=>b.onclick);
 const body=()=>e.get('modal-description').textContent;
 const click=label=>{
   const b=choices().find(b=>b.textContent.startsWith(label));
   assert(b&&!b.disabled,label+' '+choices().map(b=>b.textContent));
   b.click();
 };
 const visit=key=>{
   const p=g.zone().npcs.find(n=>n.id===key)||g.zone().props.find(p=>p.regionalDistrict===key&&['drying-rack','fish-rack'].includes(p.structure));
   assert(p,key);Object.assign(g.hero,{x:p.x,y:p.y});scope.Prototype.closeMenu();
   e.get('touch-interact-button').click();
 };
 for(const id of ['quest-7','quest-10']){
   visit('board');click(i?'Misiones secundarias':'Side Quests');
   assert.equal(choices().filter(b=>b.classList.contains('handwritten')).length,2);
   const card=C.rules.questCards[id];
   const notice=()=>choices().find(b=>b.textContent===card.title[i]);
   const text=notice().children[0].textContent;
   assert(text.includes(card.goal[i])&&text.includes(card.story[i]),text);
   click(card.title[i]);assert(g.s.quests[id].active);
   assert(notice().classList.contains('handwritten'));
 }
 for(const [key,note] of Object.entries(C.rules.marchReadings)){
   visit(key);
   if(['watch','outbound'].includes(key))click(note.title[i]);
   assert(body().includes(note.body[i]),key+' '+body());
   assert(!e.get('modal').classList.contains('handwritten'));
   assert.equal(g.zoneId,'march');
 }
 assert(!g.s.discovered['march:night-site']);
 g.s.clock=400;g.updateNight();visit('night-site');
 assert(g.s.discovered['march:night-site']);
 assert(!body().includes(i?'Visita Lantern':'Visit Lantern'));
 visit('outbound');assert(choices()[0].disabled);click(C.rules.marchReadings.outbound.title[i]);
 g.s.quests['quest-10'].count=2;g.checkQuests();visit('night-site');
 assert(!body().includes('2/2'));
 console.log('PASS',lang,'two handwritten notices, five readings, night credit and ferry priority');
}
for(const mode of ['normal','nightmare']){
 const g=new C(mode,'mage',()=>.45);g.skipTutorial();g.enter('march');
 const q=g.questDefs().find(q=>q.id==='quest-7');assert(g.accept(q.id));
 const kill=(game,e)=>{e.hp=0;game.kill(e)};
 const mob=species=>g.zone().enemies.find(e=>e.species===species&&!e.guard&&e.hp>0);
 const target=mob('reedbeast');
 for(const flag of ['guard','summon','developerSummon'])assert(!g.patrolCredit(q,{...target,[flag]:true}));
 assert.equal(g.questDestination(q.id).species,'reedbeast');
 kill(g,mob('mireling'));assert.equal(g.s.quests[q.id].count,0);
 const snapshot=g.snapshot();
 for(let count=0;count<6;count++){
   const save=JSON.parse(JSON.stringify(snapshot));save.quests[q.id].count=count;
   const loaded=C.restore(save);assert.equal(loaded.s.quests[q.id].count,count);
   const e=loaded.questDestination(q.id);assert.equal(e.species,'reedbeast');kill(loaded,e);
   assert.equal(loaded.s.quests[q.id].count,count+1);assert.equal(loaded.s.quests[q.id].paid,count===5);
 }
 g.tacticalRogueWounded=g.tacticalRogueOutnumbered=()=>true;
 for(const species of ['mireling','reedbeast']){
   const e=g.zone().enemies.find(e=>e.species===species&&e.hp>0&&g.tacticalFieldSurrenderEligible(e));
   Object.assign(e,{aggro:true,heroParticipated:true});
   g.tacticalSurrender(e);assert(e.surrendered);assert.equal(g.s.quests[q.id].count,Number(species==='reedbeast'));
 }
 console.log('PASS',mode,'patrol eligibility, surrender, restored counts 0-5');
}
