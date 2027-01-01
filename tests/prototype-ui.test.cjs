'use strict';
(async () => {
const fs=require('fs'),vm=require('vm'),C=require('../src/prototype/engine.js'),A=require('../src/prototype/audio.js'),R=require('../src/prototype/rules.js');
const elements=new Map(),events={},frames=[],storage=new Map();
const ctx=new Proxy({}, {get:(o,k)=>o[k]||(()=>{})});
// The map draws SVG paths into the mock canvas in the Node realm.
globalThis.Path2D ??= class Path2D {};
function el(tag){const classes=new Set(),small={textContent:''};return {tag,clientWidth:1200,clientHeight:720,remove(){},querySelectorAll(s){return this.children.filter(x=>x.tag===s)},firstChild:{textContent:''},hidden:false,dataset:{},children:[],style:{},width:1280,height:800,set textContent(value){this.value=value;this.children=[]},get textContent(){return this.value||''},classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x),toggle:(x,v)=>v?classes.add(x):classes.delete(x)},getContext(){ctx.canvas=this;return ctx},prepend(...x){this.children.unshift(...x)},focus(){},append(...x){this.children.push(...x)},replaceChildren(...nodes){this.children=[...nodes]},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(s){return s==='button'?this.querySelectorAll(s)[0]:small},scrollIntoView(){},click(){if(!this.disabled)this.onclick?.({preventDefault(){},stopPropagation(){}})},getBoundingClientRect:()=>({left:12,top:670,width:110,height:110}),setPointerCapture(){},addEventListener(){}};}
const initial=new C();storage.set('azeroth-v5-normal',JSON.stringify(initial.snapshot()));
const scope={PrototypeSkillReference:require('../src/prototype/skill-reference'),PrototypeCriticalExecutions:require('../src/prototype/critical-executions'),PrototypeCriticalLevels:require('../src/prototype/critical-levels'),PrototypeCriticalPartyNative:require('../src/prototype/critical-party-native'),PrototypeCriticalWorldNative:require('../src/prototype/critical-world-native'),PrototypeHeroPresentation:require('../src/prototype/hero-presentation'),PrototypeMenus:require('../src/prototype/menus'),PrototypeBuild:require('../src/prototype/build-info'),PrototypeInput:require('../src/prototype/input'),PrototypePersistence:require('../src/prototype/persistence'),PrototypePlatform:require('../src/prototype/platform'),PrototypeRuntime:require('../src/prototype/runtime'),PrototypeRenderer:require('../src/prototype/renderer'),PrototypeCombatVisuals:require('../src/prototype/combat-visuals'),Campaign:C,PrototypeAudio:A,PrototypeRules:R,PrototypeVisuals:{draw(){},roads(){},terrain(){},footpaths(){},bridges(){},height:()=>40},Sprint:{enabled:false,press(){},release(){},tick:()=>1},console,performance:{now:()=>0},innerWidth:1280,innerHeight:800,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{protocol:'file:',hostname:''},navigator:{},document:{documentElement:{},hidden:false,body:el(),getElementById:id=>{if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el,addEventListener(){}},addEventListener:(name,fn)=>(events[name]??=[]).push(fn),requestAnimationFrame:fn=>frames.push(fn),clearTimeout(){},setTimeout(){},setInterval(){},Blob,URL:{createObjectURL:()=>'',revokeObjectURL(){}},confirm:()=>true};scope.ResizeObserver=class {observe(){} disconnect(){}};scope.window=scope;vm.createContext(scope);vm.runInContext(fs.readFileSync(__dirname+'/../src/prototype/app.js','utf8'),scope);
// Current production intentionally starts on the title screen. Exercise its
// actual Continue action and first-draw callback before presentation checks.
scope.Prototype.renderer.draw = () => {};
elements.get('title-continue').click();
frames.at(-1)?.(0);
for(let n=0;n<40;n++)await Promise.resolve();
if(!scope.Prototype.started)throw Error('UI fixture must await the same native startup completion before keyboard commands');
let frameCursor=frames.length;
async function settleScene(){for(let n=0;n<40;n++){const end=frames.length;while(frameCursor<end)frames[frameCursor++]?.(0);await Promise.resolve();}assert(!scope.Prototype.sceneLoading,'native first-frame arrival finishes before the next input');}

const key=code=>events.keydown.forEach(fn=>fn({code,preventDefault(){}}));
const openJournal=()=>{scope.Prototype.closeMenu();elements.get('menu-button').click();elements.get('modal-actions').children.find(b=>b.textContent==='Quest journal').click();};
const keyboardBack=()=>{for(let n=0;n<12&&!elements.get('close-button').classList.contains('selected');n++)key('KeyS');assert(elements.get('close-button').classList.contains('selected'),'Back remains keyboard selectable after restoring a menu selection');key('KeyF');};

const assert=require('node:assert/strict');
if (process.argv.includes('--movement-only')) {
  const c = scope.Prototype.game, canvas = elements.get('world');
  scope.Prototype.closeMenu();
  const hit = (pointerType, button, duration, drag = 0) => {
    const event = { pointerType, button, pointerId: 77, clientX: 660, clientY: 500,
      timeStamp: 100, isPrimary: true, preventDefault() {} };
    canvas.onpointerdown(event);
    if (drag) canvas.onpointermove({ ...event, clientX: event.clientX + drag });
    canvas.onpointerup({ ...event, type: 'pointerup', timeStamp: 100 + duration });
  };
  let actor = null;
  scope.Prototype.renderer.touchActor = () => actor;
  for (const type of ['mouse', 'touch']) {
    c.hero.order = null;
    hit(type, 0, 349);
    assert.equal(c.hero.order, null);
    hit(type, 0, 350);
    assert.equal(c.hero.order?.type, 'move');
    c.hero.order = null;
    hit(type, 0, 400, 24);
    assert.equal(c.hero.order, null);
  }
  hit('mouse', 2, 18);
  assert.equal(c.hero.order?.type, 'move');
  c.hero.order = null;
  actor = { kind: 'enemy', id: c.zone().enemies[0].id };
  hit('mouse', 2, 18);
  assert.equal(c.hero.order, null);
  let lock;
  c.lockTappedEnemy = (_, opts) => { lock = opts; return false; };
  hit('mouse', 0, 20);
  assert.equal(lock.approach, false);
  hit('mouse', 0, 390);
  assert.equal(lock.approach, true);
  console.log('PASS mouse and touch ground holds, drag cancellation, selection and right click');
  checkMap(c);
  return;
}
function checkMap(c) {
  scope.Prototype.closeMenu();
  c.enter('vale');
  const navigationTown = c.visibleNPCs().find((n) => n.kind === 'rest' && n.id === 'rest');
  assert(navigationTown, 'the map has a current regional town');
  Object.assign(c.hero, c.safe(navigationTown.x + 150, navigationTown.y + 120));
  key('KeyZ');
  const navigationOptions = elements.get('modal-description').querySelectorAll('button');
  assert.equal(elements.get('modal-actions').children.length,0,'navigation requires a chosen destination');
  assert(!elements.get('modal-description').textContent.includes('Transport:'), 'map omits obsolete regional text');
  assert(!navigationOptions.some((b) => /^\d+, \d+/.test(b.title)), 'map omits raw coordinates');
  const townOption = navigationOptions.find(b => b.title === c.definition().town);
  assert(townOption, 'current live town appears on the map');
  townOption.click();
  elements.get('modal-actions').children.find(b => b.className === 'atlas-choice' &&
    b.textContent.includes(c.definition().town))?.click();
  assert(!elements.get('modal').hidden, 'selecting a map marker keeps the map open');
  const navigate = elements.get('modal-actions').children.find(b=>b.textContent==='Navigate');assert(navigate&&!navigate.disabled);
  const preview = c.navigationTarget;
  c.navigationTarget = () => assert.fail('Navigate should reuse the displayed route');
  navigate.click();
  c.navigationTarget = preview;
  assert(elements.get('modal').hidden, 'explicit navigation closes the map');
  assert.equal(c.hero.order, null, 'Navigate leaves the player stationary');
  assert(scope.Prototype.trackedWaypoint?.points.length > 0, 'Navigate displays the preview route');
  scope.Prototype.closeMenu();
  assert.equal(scope.Prototype.navigationState.autopilot, false);
  scope.Prototype.cancelNavigation();
  console.log('PASS map preview and passive navigation');
}
const announcementClock=scope.performance.now;
let announcementNow=0;
scope.performance.now=()=>announcementNow;
scope.Prototype.game.notices.length=0;
scope.Prototype.updateHUD();
scope.Prototype.game.notice('First milestone',.2);
scope.Prototype.game.notice('Second milestone',.5);
scope.Prototype.game.notice('Third milestone',.3);
scope.Prototype.updateHUD();
const banner=elements.get('message');
assert(banner.classList.contains('visible'),'amber stack opens');
assert.deepEqual(banner.children.map(n=>n.textContent),['First milestone','Second milestone']);
announcementNow=220;
scope.Prototype.updateHUD();
assert.deepEqual(banner.children.map(n=>n.textContent),['Second milestone','Third milestone'],'queued third notice appears after a slot clears');
announcementNow=510;
scope.Prototype.updateHUD();
assert.deepEqual(banner.children.map(n=>n.textContent),['Third milestone'],'each notice expires independently');
announcementNow=530;
scope.Prototype.updateHUD();
assert.equal(banner.children.length,0,'third notification expires after its own display window');
assert(!banner.classList.contains('visible'),'empty stack closes');
const bulkNotices=Array.from({length:40},(_,i)=>'Bulk milestone '+i),delivered=[];
for(const text of bulkNotices)scope.Prototype.game.notice(text,.01);
for(let i=0;i<20;i++){
  scope.Prototype.updateHUD();
  delivered.push(...banner.children.map(n=>n.textContent));
  announcementNow+=11;
}
scope.Prototype.updateHUD();
assert.deepEqual(delivered,bulkNotices,'more than 32 arrivals in one frame all receive their own display slot');
assert.equal(scope.Prototype.game.notices.length,0,'consumed engine notices do not accumulate as history');
assert.equal(banner.children.length,0);
// Story text stays in the journal, including when combat ends.
const ng=scope.Prototype.game;
const hostile=ng.zone().enemies.find(e=>e.hp>0&&!e.neutral);
assert(hostile,'test zone has a hostile');
const prevHostile={x:hostile.x,y:hostile.y,aggro:hostile.aggro};
hostile.x=ng.hero.x+45;hostile.y=ng.hero.y;hostile.aggro=true;
ng.notice('The orchard road has a history.',.3,'','narration');
announcementNow=540;scope.Prototype.updateHUD();
assert.equal(banner.children.length,0,'no prose during combat');
ng.notice('TRUE BOSS · danger',.1,'','warning');
scope.Prototype.updateHUD();
assert.equal(banner.children[0].textContent,'TRUE BOSS · danger','warning bypasses combat');
assert(banner.children[0].className.includes('notice-warning'),'warning has its own visual tier');
hostile.aggro=prevHostile.aggro;hostile.x=prevHostile.x;hostile.y=prevHostile.y;
announcementNow=650;scope.Prototype.updateHUD();
assert.equal(banner.children.length,0,'no prose during the quiet interval');
announcementNow=3050;scope.Prototype.updateHUD();
assert.equal(banner.children.length,0,'stories never appear after combat');
assert(ng.storyReadings().some(n=>n.text==='The orchard road has a history.'));
ng.notice('LEVEL 2 · Training point',.1);
scope.Prototype.updateHUD();
assert.equal(banner.children[0].textContent,'LEVEL 2 · Training point','milestone takes precedence');
announcementNow=3160;scope.Prototype.updateHUD();
assert.equal(banner.children.length,0,'no automatic story after a milestone');
console.log('PASS journal-only stories, warnings and milestones');
scope.performance.now=announcementClock;
console.log('PASS amber notices stack two at once, queue excess, and expire independently');
scope.Prototype.updateHUD();assert(!elements.has('health-potion'),'companion healing needs no HUD button');assert(!elements.has('mana-potion'),'retired Mana Recovery button is absent from active HUD');
for(const [code,title]of [['KeyC','Talents'],['KeyX','Skill journal'],['KeyG','Controls']]){scope.Prototype.closeMenu();key(code);assert(!elements.get('modal').hidden);assert(elements.get('modal-title').textContent.includes(title),code+' '+elements.get('modal-title').textContent);}
scope.Prototype.closeMenu();for(const code of ['KeyR','KeyT']){key(code);assert(elements.get('modal').hidden,code+' has no Inventory/Quest shortcut');}key('KeyC');const talentButtons=elements.get('modal-actions').children;assert.equal(elements.get('modal-description').textContent,'Available training points 0 · One point raises one discipline by one rank.');for(const [label,effect] of [['Power Training · Rank 0/5','Each rank: +7 Power'],['Cooldown Training · Rank 0/5','Each rank: -4% to skill cooldowns · up to 20% at Rank 5'],['Health Training · Rank 0/5','Each rank: +33 maximum HP'],['Movement Training · Rank 0/3','Each rank: +38 movement speed']]){const button=talentButtons.find(b=>b.textContent.includes(label));assert(button,label);assert(button.children.some(d=>d.textContent.includes(effect)),effect);}const freeReset=talentButtons.find(b=>b.textContent.includes('Reset discipline training · FREE · 2 left'));assert(freeReset&&freeReset.disabled,'fresh hero sees both free resets but cannot waste one at zero spent points');scope.Prototype.closeMenu();
scope.Prototype.closeMenu();key('KeyG');
const controlTopics=elements.get('modal-actions').children;
assert.deepEqual(controlTopics.map(b=>b.textContent),['Customize keyboard','Touch and mouse options'],'published NPE keeps Controls customization-only');
controlTopics.find(b=>b.textContent==='Customize keyboard').click();
for(const [title,ids] of [
  ['Movement and menu keys',['up','down','left','right','confirm','menu']],
  ['Skills and combat keys',['skill1','skill2','skill3','skill4','skill5','skill6','skill7','skill8','target','heal','mana']],
  ['Companion and utility keys',['doctrine','recall','map','training','skills','pause','help']]
]){
  elements.get('modal-actions').children.find(b=>b.textContent===title).click();
  assert.equal(elements.get('modal-title').textContent,title);
  const input=scope.Prototype.input;
  const expected=input.actions.filter(([id])=>ids.includes(id)).map(([id,name])=>name+' · '+input.key(id));
  assert.deepEqual(elements.get('modal-actions').children.map(b=>b.textContent),expected,title+' exposes the actual editable bindings');
  elements.get('close-button').click();
  assert.equal(elements.get('modal-title').textContent,'Customize keyboard');
}
elements.get('close-button').click();
assert.equal(elements.get('modal-title').textContent,'Controls');
scope.Prototype.closeMenu();key('KeyX');
elements.get('modal-actions').children.find(b=>b.textContent==='Combat conditions').click();
assert.equal(elements.get('modal-title').textContent,'Combat conditions');
const referenceText=()=>elements.get('modal-description').children.flatMap(section=>section.children.map(n=>n.textContent)).join(' ');
assert(referenceText().includes('Monsters after dark') && referenceText().includes('Slow'));
assert.equal(elements.get('modal-actions').children.length,0,'inline explanations do not require another menu');
elements.get('close-button').click();
assert.equal(elements.get('modal-title').textContent,'Skill journal');
scope.Prototype.closeMenu();
scope.Prototype.closeMenu();key('KeyV');assert(scope.Prototype.paused);const c=scope.Prototype.game,e=c.zone().enemies.find(e=>e.type==='mob');c.zone().enemies=[e];Object.assign(c.hero,{x:e.x-50,y:e.y});const before=JSON.stringify(c.snapshot());key('KeyJ');elements.get('skills').children[0].click();elements.get('skills').children[0].onpointerdown();assert.equal(JSON.stringify(c.snapshot()),before);key('KeyV');assert(!scope.Prototype.paused);
scope.Prototype.openMenu('Menu selection test','', [{label:'First',action:()=>{}},{label:'Second',action:()=>{}}]);const first=elements.get('modal-actions').children[0];let confirmed=false;first.onclick=()=>confirmed=true;first.click();assert(confirmed);assert.equal(elements.get('close-button').hidden,false);scope.Prototype.closeMenu();key('KeyG');assert.equal(elements.get('modal-actions').children.length,2);assert.equal(elements.get('close-button').hidden,false);key('KeyW');key('KeyF');assert(elements.get('modal').hidden,'help Back stays reachable with keyboard');elements.get('touch-interact-button').click();assert(!scope.Prototype.paused);
c.s.keys.thorn=true;c.rescue('thorn');c.hero.skills[1]=2;const teacher=c.zone().npcs.find(n=>n.id==='service-thorn');Object.assign(c.hero,{x:teacher.x,y:teacher.y});elements.get('touch-interact-button').click();elements.get('modal-actions').children.find(b=>b.textContent==='Higher ranks').click();assert(elements.get('modal-description').textContent.includes(C.data.regions[1].name));assert(elements.get('modal-description').textContent.includes(c.boss('mire').captive));assert.equal(elements.get('close-button').hidden,false);key('KeyW');assert(elements.get('close-button').classList.contains('selected'));key('KeyF');assert.equal(elements.get('modal-title').textContent,teacher.name);elements.get('close-button').click();assert(elements.get('modal').hidden,'teacher Back returns through the caller');key('KeyX');const quickCompanion=elements.get('modal-actions').children.find(b=>b.textContent.includes('Companion combat skills'));assert(quickCompanion);quickCompanion.click();for(const name of ['Power Strike','Triple Shot'])assert(referenceText().includes(name));elements.get('close-button').click();assert.equal(elements.get('modal-title').textContent,'Skill journal');keyboardBack();assert(elements.get('modal').hidden,'skill book Back is selectable with Confirm');
console.log('PASS F05 pause blocks keyboard/touch/held casts; F15 retained the remaining keyboard shortcuts and menu confirmation; F18 teacher guidance');
c.s.party.forEach((u,i)=>u.order=i?{type:'gather',id:'fake'}:{type:'wait'});elements.get('recall-button').click();assert(c.s.party.every(u=>u.order===null));assert(c.s.recallActive);scope.Prototype.updateHUD();assert(elements.get('recall-button').classList.contains('recall-active'),'active Recall is visually identifiable');assert(elements.get('recall-button').firstChild.textContent.includes('Recall ON'),'compact Recall label exposes active state');assert(elements.get('recall-button').querySelector('small').textContent.includes('5s'),'HUD announces the five-second Recall budget');elements.get('recall-button').click();assert(!c.s.recallActive,'second Recall press cancels');scope.Prototype.updateHUD();assert(!elements.get('recall-button').classList.contains('recall-active'),'cancel clears highlighted state');console.log('PASS squad Recall button toggles ON/OFF with visible 5s feedback');
// Recall only commands companions; it must never cancel queued hero charges.
{
  const appSource = fs.readFileSync(__dirname + '/../src/prototype/app.js', 'utf8');
  const handler = appSource.split('function recallSquad() {')[1]?.split('function volumeLabel(')[0];
  assert(handler, 'real Recall button handler is present');
  assert(!handler.includes('queuedCharges.clear()'),
    'Recall does not discard queued hero skills');
  assert(!handler.includes('cancelCharge()'),
    'Recall does not cancel an in-progress hero charge');
}
scope.Prototype.closeMenu();c.s.expeditionRank=3;Object.assign(e,{aggro:true,heroParticipated:true,x:c.hero.x+80,y:c.hero.y});key('Tab');assert.equal(elements.get('squad-button').hidden,false);assert(elements.get('squad-button').textContent.includes('THREATS'),'Paladin toggles from default TARGET to THREATS');e.aggro=false;c.squadDoctrineLabel();key('Tab');assert.equal(c.s.squadDoctrine,'focus','Tab outside combat does not create a sticky doctrine');console.log('PASS Tab is a contextual doctrine switch rather than a separate squad mode');


scope.Prototype.closeMenu();c.hero.skills=Array(8).fill(1);c.hero.level=40;c.hero.gold=5000;Object.assign(c.hero,{x:teacher.x,y:teacher.y});elements.get('touch-interact-button').click();
const buttons=elements.get('modal-actions').children;
assert.equal(buttons.length,5);for(const label of ['Hero skills','Expedition training','Companion training','Open skill journal','Higher ranks'])assert(buttons.some(b=>b.textContent.includes(label)));buttons[0].click();const taught=elements.get('modal-actions').children;assert.equal(taught.length,2);assert(taught[0].children.some(d=>d.textContent.includes('Skill 1 ·')));assert(taught[1].children.some(d=>d.textContent.includes('Skill 2 ·')));
scope.Prototype.closeMenu();c.hero.skills=[1,0,0,0,0,0,0,0];c.s.companionCombatTraining=1;key('KeyX');
const skillBookButtons=elements.get('modal-actions').children;
assert.equal(skillBookButtons.length,3);assert(skillBookButtons.some(b=>b.textContent.includes('Skill 1 ·')));assert(!skillBookButtons.some(b=>b.textContent.includes('Skill 2 ·')), 'journal hides unlearned skills even after their teacher is rescued');assert(skillBookButtons.some(b=>b.textContent.includes('Combat conditions')));
assert(!skillBookButtons.some(b=>b.textContent.includes('Training and companions')));
skillBookButtons.find(b=>b.textContent.includes('Companion combat skills')).click();
for(const name of ['Power Strike','Triple Shot'])assert(referenceText().includes(name));
assert(!referenceText().includes('Holy Cleave')&&!referenceText().includes('Piercing Volley'),'unlearned companion skills stay hidden');
elements.get('close-button').click();
scope.Prototype.closeMenu();c.s.companionCombatTraining=2;c.hero.skills[1]=1;assert(c.companionSecondSkillUnlocked(),'Advanced skills require the native learned Skill 2 prerequisite');key('KeyX');
elements.get('modal-actions').children.find(b=>b.textContent.includes('Companion combat skills')).click();for(const name of ['Holy Cleave','Piercing Volley'])assert(referenceText().includes(name));assert(!referenceText().includes('Locked'));elements.get('close-button').click();
console.log('PASS first specialist exposes Shared Training, companion combat progression and only reached hero skills');



scope.Prototype.closeMenu();assert(c.accept('quest-2'));assert(c.s.quests['quest-2'].active);assert.equal(c.zone().npcs.filter(n=>n.kind==='bundle').length,0,'Treasury quest caches do not appear outdoors');const treasuryEntrance=c.zone().npcs.find(n=>n.id==='supply-entrance');Object.assign(c.hero,{x:treasuryEntrance.x,y:treasuryEntrance.y});elements.get('touch-interact-button').click();assert.equal(elements.get('modal-title').textContent,"Scornfang's Treasury");elements.get('modal-actions').children.find(b=>b.textContent==='Enter Treasury').click();await settleScene();assert.equal(c.zoneId,'supply-vale');const treasuryCaches=c.zone().npcs.filter(n=>n.kind==='bundle');assert.equal(treasuryCaches.length,2);for(const e of c.zone().enemies.filter(e=>e.guard))e.hp=0;const crate=treasuryCaches[0];Object.assign(c.hero,{x:crate.x,y:crate.y});elements.get('touch-interact-button').click();assert(c.s.discovered['vale:bundle-0']);assert(!c.visibleNPCs().includes(crate));assert(JSON.parse(storage.get('azeroth-v5-normal')).discovered['vale:bundle-0']);openJournal();assert.equal(elements.get('modal-title').textContent,'Quest journal');assert(!elements.get('modal-actions').children.some(b=>b.textContent.includes('supplies recovered')));scope.Prototype.closeMenu();key('KeyZ');assert(elements.get('modal-title').textContent.includes("Scornfang's Treasury"));assert(!elements.get('modal-description').querySelectorAll('button').some(b=>b.title.includes(crate.name)));scope.Prototype.closeMenu();c.enter('vale');const node=c.zone().nodes[0];for(const e of c.zone().enemies.filter(e=>e.mini===node.mini)){e.hp=0;e.heroParticipated=false;c.kill(e);}Object.assign(c.hero,{x:node.x,y:node.y});elements.get('touch-interact-button').click();assert(c.s.party.every(u=>u.order?.type==='gather'&&u.order.id===node.id),'nearby resource assigns all idle troops');c.recallParty();c.s.recallActive=false;console.log('PASS collection button saves and hides crates; journal names remaining objectives; map and nearby interaction expose guarded expedition resources');
openJournal();for (const [quest,name,id] of [['A Teacher Taken','Mira','thorn'],['An Unfinished Retreat','Borin','crypt']]) {
  elements.get('modal-actions').children.find(b=>b.textContent===quest).click();
  const detail=elements.get('modal-description').textContent;
  elements.get('close-button').click();
  assert(detail.includes(name));
  assert.equal(detail.includes('still captive'),!c.s.rescued[id]);
  assert.equal(detail.includes('reward delivered'),!!c.s.quests[c.questDefs().find(q=>q.target===id).id].paid);
}
scope.Prototype.closeMenu();for(const kind of ['quests','supplier','transport']){const n=c.zone().npcs.find(n=>n.kind===kind);assert(n,kind+' exists');Object.assign(c.hero,{x:n.x,y:n.y});elements.get('touch-interact-button').click();assert(!elements.get('modal').hidden,kind+' menu opens');if(kind==='quests'){assert.equal(elements.get('modal-description').textContent,'');assert(elements.get('modal-actions').children.some(b=>b.textContent==='Side Quests'),'active optional objectives remain reachable from the board');assert(c.questDefs().filter(q=>q.region==='vale'&&!q.secondary).every(q=>c.s.quests[q.id].active||c.s.quests[q.id].done),'main objectives activate without accepting a board quest');}if(kind==='supplier'){assert(elements.get('modal-description').textContent.includes('Tribute collection and delivery.'));assert(!elements.get('modal-actions').children.some(b=>/buy.*potion/i.test(b.textContent)),'retired combat potions are not sold');assert(elements.get('modal-actions').children.some(b=>b.textContent==='My inventory'));assert(!elements.get('modal-actions').children.some(b=>b.textContent.includes('Ranger field support')));}assert.equal(elements.get('close-button').hidden,false);key('KeyW');assert(elements.get('close-button').classList.contains('selected'));key('KeyF');assert(elements.get('modal').hidden,kind+' menu closes with Back');}scope.Prototype.closeMenu();for(const region of ['march','highlands','frontier','crown'])c.enter(region);const crownHubs=c.zone().npcs.filter(n=>n.crownTravelHub),expectedCrownTravel=['Travel to Greenwood Vale','Travel to Flooded Marches','Travel to Ironroot Highlands','Travel to Ashen Frontier'];assert.equal(crownHubs.length,4);for(const hub of crownHubs){Object.assign(c.hero,{x:hub.x,y:hub.y});elements.get('touch-interact-button').click();assert(elements.get('modal-description').textContent.includes('arrives directly in its main town'));assert.deepEqual(elements.get('modal-actions').children.map(b=>b.textContent),expectedCrownTravel,hub.name+' exposes the shared Crown travel list');scope.Prototype.closeMenu();}c.enter('vale');elements.get('menu-button').click();const topMenu=elements.get('modal-actions').children.map(b=>b.textContent);assert(topMenu.length<=8);for(const name of ['Map and travel routes','Quest journal','Character','Settings'])assert(topMenu.some(x=>x.includes(name)),name);assert(!topMenu.some(x=>x.includes('Character and party')));assert(!topMenu.some(x=>x.includes('Companions and construction')));const firstBarracksAction=topMenu.find(x=>x.includes('Establish Basic Barracks'));assert(firstBarracksAction==='Establish Basic Barracks','first Barracks has no price tag');assert(!topMenu.some(x=>x==='Continue'),'Adventure menu relies on Back instead of duplicate Continue');for(const old of ['Controls','Sound settings','Save run','Export save'])assert(!topMenu.some(x=>x===old),old+' is branched');elements.get('modal-actions').children.find(b=>b.textContent==='Character').click();const talentsButton=elements.get('modal-actions').children.find(b=>b.textContent==='Talents');talentsButton.click();assert.equal(elements.get('modal-title').textContent,'Talents');scope.Prototype.closeMenu();console.log('PASS Adventure menu keeps global functions while troop management stays out of Character');
scope.Prototype.closeMenu();c.enter('vale');delete c.s.rescued.thorn;delete c.s.rescued.crypt;Object.assign(c.s.quests['quest-barracks'],{captainBriefed:false,recallPracticed:false,barracksBriefed:false,paid:false,done:false});scope.Prototype.updateHUD();let objectiveText=elements.get('objective').textContent;assert(objectiveText.includes('COMPANIONS'));assert(objectiveText.includes('Captain'));c.briefCompanions();scope.Prototype.updateHUD();assert(elements.get('objective').textContent.includes('Recall squad'));c.recallParty();c.briefBarracks();scope.Prototype.updateHUD();objectiveText=elements.get('objective').textContent;assert(objectiveText.includes('FIELD BASE'));assert(objectiveText.includes('Basic Barracks'));assert(!objectiveText.includes('FREE'));assert(objectiveText.includes('safe ground'));assert(!objectiveText.includes('Menu'),'location-first instruction does not prematurely teach the menu');c.s.quests['quest-barracks'].done=true;c.s.quests['quest-barracks'].paid=true;c.s.quests['quest-barracks'].active=false;scope.Prototype.updateHUD();objectiveText=elements.get('objective').textContent;assert(objectiveText.includes('Greenwood Vale specialists 0/2'));assert(objectiveText.includes('Mira'));assert(objectiveText.includes('Borin'));c.s.rescued.thorn=true;scope.Prototype.updateHUD();objectiveText=elements.get('objective').textContent;assert(objectiveText.includes('Greenwood Vale specialists 1/2'));assert(!objectiveText.includes('Mira'));assert(objectiveText.includes('Borin'));c.s.rescued.thorn=false;c.s.rescued.crypt=true;scope.Prototype.updateHUD();objectiveText=elements.get('objective').textContent;assert(objectiveText.includes('Greenwood Vale specialists 1/2'));assert(objectiveText.includes('Mira'));assert(!objectiveText.includes('Borin'));c.s.rescued.thorn=true;scope.Prototype.updateHUD();objectiveText=elements.get('objective').textContent;assert(objectiveText.includes('Greenwood Vale specialists 2/2 rescued'));c.enter('march');delete c.s.rescued.mire;delete c.s.rescued.archive;scope.Prototype.updateHUD();objectiveText=elements.get('objective').textContent;assert(objectiveText.includes('The Cellar Codex'), objectiveText);for(const id of ['quest-tutorial-board','quest-tutorial-gather']) Object.assign(c.s.quests[id],{paid:true,done:true,active:false});scope.Prototype.updateHUD();objectiveText=elements.get('objective').textContent;assert(objectiveText.includes('Flooded Marches specialists 0/2'));assert(objectiveText.includes('Sela'));assert(objectiveText.includes('Neri'));c.enter('vale');console.log('PASS HUD tracks both regional specialists and updates after each individual rescue');
delete c.s.rescued.thorn;delete c.s.rescued.crypt;
const remote=c.safe(c.zoneSize()-180,c.zoneSize()-180);
assert(!c.zone().npcs.some(n=>Math.hypot(n.x-remote.x,n.y-remote.y)<180),'Barracks fixture is outside relocated service ranges');
const barracks={id:'barracks-ui',...remote,progress:4,queue:0,queueType:null,kind:'barracks',name:'Barracks',theme:'vale',icon:'🏕️',full:true,upgradeProgress:4,upgradePaid:true};
c.zone().buildings.push(barracks);
const openBarracks=()=>{scope.Prototype.closeMenu();Object.assign(c.hero,remote);elements.get('touch-interact-button').click();assert.equal(elements.get('modal-title').textContent,'Full Barracks');};
const openSpecialists=()=>{openBarracks();elements.get('modal-actions').children.find(b=>b.textContent==='Training').click();assert(elements.get('modal-actions').children.some(b=>b.textContent.includes('Expedition Skill')));elements.get('modal-actions').children.find(b=>b.textContent==='Rescued specialists').click();};
openSpecialists();assert(elements.get('modal-actions').children.some(b=>b.textContent==='No specialists rescued yet'));
c.s.rescued.thorn=true;openSpecialists();assert(elements.get('modal-actions').children.some(b=>b.textContent.includes('Mira')));assert(!elements.get('modal-actions').children.some(b=>b.textContent.includes('Borin')));
c.s.rescued.crypt=true;openSpecialists();for(const name of ['Mira','Borin'])assert(elements.get('modal-actions').children.some(b=>b.textContent.includes(name)));
openBarracks();assert.deepEqual(elements.get('modal-actions').children.map(b=>b.textContent),['Company','Recovery','Training','Operations'],'completed bases expose the current four service categories');
elements.get('modal-actions').children.find(b=>b.textContent==='Company').click();for(const name of ['Manage active group','Recruit companions'])assert(elements.get('modal-actions').children.some(b=>b.textContent.includes(name)));
openBarracks();elements.get('modal-actions').children.find(b=>b.textContent==='Operations').click();assert(elements.get('modal-actions').children.some(b=>b.textContent==='Gather resources'));
openBarracks();c.s.party[0].hp=10;elements.get('modal-actions').children.find(b=>b.textContent==='Recovery').click();assert(elements.get('modal-actions').children.some(b=>b.textContent.includes('Treat wounds')&&b.textContent.includes('30 crowns')));assert(elements.get('modal-actions').children.some(b=>b.textContent==='Set death recovery point'));
scope.Prototype.closeMenu();const captain=c.zone().npcs.find(n=>n.kind==='recruiter');Object.assign(c.hero,{x:captain.x,y:captain.y});elements.get('touch-interact-button').click();assert(elements.get('modal-title').textContent.includes('Captain'));assert(!elements.get('modal-actions').children.some(b=>b.textContent.includes('Establish Basic Barracks')),'Captain does not construct a field base');scope.Prototype.closeMenu();
c.s.rescued.archive=true;c.refreshNPCs();Object.assign(c.hero,remote);elements.get('touch-interact-button').click();elements.get('modal-actions').children.find(b=>b.textContent==='Training').click();elements.get('modal-actions').children.find(b=>b.textContent==='Rescued specialists').click();let neriButton=elements.get('modal-actions').children.find(b=>b.textContent.includes('Neri'));assert(neriButton,'Neri appears in rescued specialists');neriButton.click();let vitalityButton=elements.get('modal-actions').children.find(b=>b.textContent.includes('Train Companion Vitality')),respecButton=elements.get('modal-actions').children.find(b=>b.textContent.includes('Reset discipline training'));assert(vitalityButton,'Companion Vitality is trainable from Neri through the barracks');assert(respecButton,'Discipline-training reset is available from Neri through the barracks');scope.Prototype.closeMenu();const directNeri={id:'service-archive-test',name:c.boss('archive').captive,kind:'alchemist',family:'archive',x:c.hero.x,y:c.hero.y,icon:'⚒️'};c.zone().npcs.push(directNeri);elements.get('touch-interact-button').click();vitalityButton=elements.get('modal-actions').children.find(b=>b.textContent.includes('Train Companion Vitality'));respecButton=elements.get('modal-actions').children.find(b=>b.textContent.includes('Reset discipline training'));assert(vitalityButton,'Companion Vitality is trainable by talking to Neri directly');assert(respecButton,'Discipline-training reset is available by talking to Neri directly');assert(vitalityButton.textContent.includes('200 crowns'));assert(respecButton.textContent.includes('250 crowns'));const healTraining=elements.get('modal-actions').children.find(b=>b.textContent.includes('Upgrade Ranger Heal')),manaTraining=elements.get('modal-actions').children.find(b=>b.textContent.includes('Upgrade Ranger Mana Recovery'));assert(healTraining&&!manaTraining,'Neri trains Ranger Heal and keeps Mana Recovery dormant');scope.Prototype.closeMenu();const borin=c.zone().npcs.find(n=>n.kind==='smith'&&n.family==='crypt');assert(borin,'rescued Borin is present');const savedWeapon=c.hero.weapon,savedArmor=c.hero.armorTier,savedReforges={...c.hero.reforges};Object.assign(c.hero,{x:borin.x,y:borin.y,weapon:1,armorTier:1,reforges:{...c.hero.reforges,'weapon:1':true,'armor:1':true}});elements.get('touch-interact-button').click();assert.equal(elements.get('modal-title').textContent,borin.name);scope.Prototype.closeMenu();elements.get('touch-interact-button').click();assert(elements.get('modal-description').textContent.includes('EQUIPMENT SERVICE MAXED'));const smithButtons=elements.get('modal-actions').children;const tierWeapon=smithButtons.find(b=>b.textContent.includes('Weapon tier 1'));const tierArmor=smithButtons.find(b=>b.textContent.includes('Armor tier 1'));assert(tierWeapon?.disabled&&tierWeapon.textContent.includes('OWNED'));assert(tierArmor?.disabled&&tierArmor.textContent.includes('OWNED'));scope.Prototype.closeMenu();Object.assign(c.hero,{weapon:savedWeapon,armorTier:savedArmor,reforges:savedReforges});console.log('PASS Full Barracks stays compact while company and operations functions remain reachable');


// Manual takeover must stop travel at the event, even before another frame runs.
scope.Prototype.closeMenu();
c.hero.order={type:'move',x:800,y:900};c.hero.path=[{x:800,y:900}];
key('KeyW');events.keyup.forEach(fn=>fn({code:'KeyW'}));
assert.equal(c.hero.order,null,'a short movement key press cancels tap travel before a frame');
assert.equal(c.hero.path.length,0);
c.hero.order={type:'move',x:800,y:900};c.hero.path=[{x:800,y:900}];
const joystick=elements.get('joystick'),bounds=joystick.getBoundingClientRect();
joystick.onpointerdown({pointerType:'touch',pointerId:901,clientX:bounds.left+bounds.width/2,clientY:bounds.top+bounds.height/2,preventDefault(){}});
assert.equal(c.hero.order,null,'touching the joystick center immediately cancels tap travel');
assert.equal(c.hero.path.length,0);
joystick.onpointerup({pointerId:901});
assert.equal(scope.Prototype.input.rebind('training','KeyB'),null,'tooltip fixture uses an unassigned lawful key');scope.Prototype.updateHUD();
assert(elements.get('talent-button').title.includes('press B'),'training tooltip follows the binding');
c.hero.talentPoints=1;scope.Prototype.updateHUD();assert(elements.get('talent-button').title.includes('press B'),'unspent training tooltip follows the binding');
console.log('PASS immediate keyboard/neutral-joystick takeover and rebound training tooltip');
checkMap(c);

scope.Prototype.closeMenu();elements.get('menu-button').click();elements.get('modal-actions').children.find(b=>b.textContent==='Settings').click();assert(!elements.get('modal-actions').children.some(b=>/Pause play|Resume play/.test(b.textContent)),'the settings menu does not duplicate pause');scope.Prototype.closeMenu();

scope.Prototype.closeMenu();
c.enter('vale');
openJournal();
assert.equal(elements.get('modal-title').textContent, 'Quest journal');
assert(!elements.get('modal-actions').children.some((b) => b.textContent.includes('A Place to Recover')));
scope.Prototype.closeMenu();
c.s.rescued.thorn = true;
c.s.rescued.crypt = true;
openJournal();
assert(elements.get('modal-actions').children.some((b) => b.textContent.includes('Flooded Marches')),'transport follows completed region specialists');
scope.Prototype.closeMenu();
c.enter('crown');
c.s.phase = 'awakening';
c.s.true.darklord = true;
openJournal();
assert(elements.get('modal-description').textContent.includes('Awakening'),'after the TRUE Dark Lord, the journal tracks awakened guardians');
scope.Prototype.closeMenu();
c.s.phase = 'peace';
openJournal();
assert(elements.get('modal-actions').children.some((b) => b.textContent === 'New game'),'completed story offers the unified new game picker');
assert(!elements.get('modal-actions').children.some((b) => b.textContent.includes('Nightmare adventure')),'no separate Nightmare restart action');
scope.Prototype.closeMenu();

// Settings retain their choices but do not need an introduction or pause toggle.
assert(!elements.get('modal-actions').children.some((b) => /Pause play|Resume play/.test(b.textContent)));

})().catch(error=>{console.error(error.stack);process.exitCode=1;});
