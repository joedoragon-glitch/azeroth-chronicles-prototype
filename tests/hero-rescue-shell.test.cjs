'use strict';
const assert = require('node:assert/strict');
const {shell} = require('./helpers/production-shell.cjs');
for (const lang of ['en','es']) {
  let now=0;
  const {scope,frame,storage,events} = shell(lang,'ranger',{now:()=>now});
  const g=scope.Prototype.game;
  const before=storage.get('azeroth-v5-normal');
  g.hero.hp=1;
  g.hero.hpTarget=0;
  for(let i=0;i<5;i++) frame(now+=50);
  assert(g.heroRescue);
  assert.equal(g.hero.hp,0);
  assert.equal(storage.get('azeroth-v5-normal'),before);
  let stopped=false;
  for (const fn of events.keydown) {
    fn({code:'KeyW',preventDefault(){},stopImmediatePropagation(){stopped=true}});
    if (stopped) break;
  }
  assert(stopped);
  for(let i=0;i<60 && g.heroRescue;i++) frame(now+=50);
  assert(!g.heroRescue);
  assert.equal(g.hero.hp,g.hero.maxHp*0.3);
  const saved=JSON.parse(storage.get('azeroth-v5-normal'));
  assert.equal(saved.hero.hp,g.hero.hp);
  assert.equal(saved.statistics.deaths,0);
}
console.log('PASS rescue spectator input and safe post-rescue save in English and Spanish');
