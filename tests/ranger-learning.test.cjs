'use strict';
// Run the real menu builders and the shell's Spanish lookup without starting a browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Campaign = require('../src/prototype/engine');
const D = require('../src/prototype/data');
const Ref = require('../src/prototype/skill-reference');
const Archive = require('../src/prototype/archive');
const Menus = require('../src/prototype/menus');
const game = new Campaign('normal','ranger',()=>.9);
const app = fs.readFileSync(require.resolve('../src/prototype/app.js'),'utf8');
const diction = app.slice(app.indexOf('  const spanishText ='),app.indexOf('  function setLanguage('));
const tr = vm.runInNewContext(diction+'\ntr',{Campaign,language:'es',game});
const label = vm.runInNewContext(app.slice(app.indexOf('  const skillLabel ='),app.indexOf('\n  };',app.indexOf('  const skillLabel ='))+5)+'\nskillLabel',{game,tr});
const args = {D,R:Campaign.rules}, names = Archive.translationNames(game,args);
let page;
const menus = Menus.create({getGame:()=>game,D,Campaign,
  action:(label,run,detail,disabled)=>({label,run,detail,disabled}),
  openMenu:(title,body,actions)=>{page={title,body,actions};},closeMenu:()=>{}});
game.hero.gold=999999;
for (const id of Object.keys(Campaign.rules.teachers)) game.s.rescued[id]=true;
function instructor(slot,rank) {
  const family=Object.keys(Campaign.rules.teachers).find(id=>{
    const t=game.teacherCatalog(id);
    return t.maxRank>rank && (rank?t.train:t.learn).includes(slot);
  });
  assert(family);
  menus.teacher({family,name:family});
  page.actions.find(a=>a.label==='Hero skills').run();
  const lesson=page.actions.find(a=>a.detail.startsWith('Skill '+slot+' · '));
  assert(lesson && !lesson.disabled, family+' '+slot+' '+rank);
  assert(!/\b(?:Learn|Train|Rank|Preview|Skill|crowns)\b/.test(tr(lesson.label)+' '+tr(lesson.detail)),tr(lesson.detail));
  lesson.run();
  return page.body;
}
function localized(s) {
  if (s) assert.notEqual(tr(s),s,s);
}
function checkSections(info,body) {
  const forms=[info.auto,info.tap,info.charge].filter(Boolean);
  for(const [i,f] of forms.entries()){
    const section=body.sections[i];
    assert.equal(section.title,f.title);
    assert.equal(section.text,f.effect);
    for(const part of f.title.split(' · ')) localized(part);
    localized(f.effect);
    assert.deepEqual(section.rows,f.metrics.map(m=>({label:m.label,value:Ref.value(m)})));
  }
  assert.equal(body.sections.at(-1).text,'Tap and Charged recover independently.');
  localized(body.note);
}
for(let rank=1;rank<=8;rank++) {
  game.hero.skills.fill(rank);
  const topics=Archive.sections(game,args).find(s=>s.title==='Your skills').topics;
  for(let slot=1;slot<=8;slot++){
    const info=Ref.describe(game,slot,rank);
    const [title,summary,figures]=topics[slot-1];
    assert.equal(Archive.translateArchive(title,names),'Habilidad '+slot+' · '+label(slot));
    assert.notEqual(Archive.translateArchive(summary,names),summary);
    const es=Archive.translateArchive(figures,names);
    for(const f of [info.auto,info.tap,info.charge].filter(Boolean)) {
      for(const m of f.metrics){
        localized(m.label);
        assert(figures.includes(m.label+': '+Ref.value(m)));
        const expected=tr(m.label)+': '+tr(Ref.value(m));
        assert(es.includes(expected),expected+' in '+es);
      }
    }
    menus.skillBook();
    const action=page.actions[slot-1];
    localized(action.detail);
    action.run();
    checkSections(info,page.body);
    if(rank<8){
      page.actions[0].run();
      const preview=page.body;
      const lesson=instructor(slot,rank);
      assert.deepEqual(lesson.sections,preview.sections);
      assert.deepEqual(lesson.sections.map(f=>f.rows),Ref.changes(game,slot).map(f=>f.rows));
      for(const f of lesson.sections)for(const row of f.rows)
        assert(!/ HP|% bonus/.test(tr(row.value)),tr(row.value));
    }
  }
}
game.hero.skills.fill(0);
game.hero.skills[0]=1;
for(let slot=2;slot<=8;slot++)checkSections(Ref.describe(game,slot,1),instructor(slot,0));
console.log('PASS Ranger EN/ES Journal, HUD and Archive at 64 ranks, 56 upgrade previews and seven first lessons');
