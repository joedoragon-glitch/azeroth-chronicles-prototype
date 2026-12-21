'use strict';
// Exercise the production PCM path, not just the oscillator fallback.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const Audio = require('../src/prototype/audio.js');
const Art = require('../src/prototype/hero-presentation.js');
const {createCanvas} = require('@napi-rs/canvas');
const audio = new Audio(), samples = new Set(), played = [];
const ctx = audio.ctx = {
  currentTime: 1, state: 'running',
  createBuffer(channels, length, rate) {
    assert.equal(rate, 24000);
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  },
  createGain() { return {gain: {}, connect(){}, disconnect(){}}; },
  createBufferSource() {
    return {playbackRate: {value: 1}, connect(){}, disconnect(){}, start() {
      const data = this.buffer.getChannelData(0);
      let peak = 0;
      for (const x of data) peak = Math.max(peak, Math.abs(x));
      assert(peak > .01 && peak < .18);
      const key = [...audio.rangerBuffers].find(([,v]) => v === this.buffer)[0];
      samples.add(createHash('sha256').update(data).digest('hex'));
      played.push(key);
      this.onended();
    }};
  },
};
audio.buses = {effects:{}};
audio.settings.muted = false;
const play = (type,slot,extra={}) => audio.effect({actor:'hero', class:'ranger', type, slot, ...extra});
const cue = (key,type,slot,extra) => {
  ctx.currentTime++;
  const n = played.length;
  play(type,slot,extra);
  assert.deepEqual(played.slice(n), [key]);
};
for (const [slot,tap,hold] of [[1,'spool',null],[2,'pin-draw','volley'],[5,'pulse',null],
  [6,'ram','leap'],[7,'lance','bodkin']]) {
  cue(tap,'heroProjectileFlight',slot,{silverThread:slot===1});
  if (hold) cue(hold,'heroProjectileFlight',slot,{charged:true});
}
cue('bow','heroProjectileFlight',1);
cue('songbow','heroProjectileFlight',1,{resonant:true});
cue('resonate','basicComboFinisher',undefined,{effect:'resonant-shot'});
cue('silk','threadBind',1);
cue('cut','threadSnap',1);
cue('stake','shadowPin',2);
cue('mend','heroSkillCast',3);
cue('grove','heroSkillCast',3,{charged:true});
cue('dew','spell',3,{effect:'lingering-care'});
cue('slip','spell',4);
cue('call','chargedArea',4,{effect:'companion-rally'});
cue('loft','chargedArea',5,{effect:'arrow-rain'});
cue('land','heroDisplace',6,{effect:'vault-land'});
cue('lesson','spell',8,{effect:'last-lesson'});
cue('breath','spell',8,{effect:'last-breath'});
for(const [key,slot,props] of [['wood',1,{}],['heart',5,{wound:.8}],['shove',6,{}],
    ['through',7,{pierceIndex:2}],['split',7,{armorBreak:true}],['shower',5,{effect:'arrow-rain'}]])
  cue(key,'projectileImpact',slot,{landed:true,...props});
const count = played.length;
for(let i=0;i<8;i++)play('projectileImpact',5,{effect:'arrow-rain',landed:true});
assert.equal(played.length,count);
for(const [key,slot,phase] of [['wing',1,'launch'],['talon',1,'impact'],['command',8,'launch'],
    ['stoop',8,'impact'],['answer',8,'retaliation']]) cue(key,'heroHawk',slot,{phase});
for(const [stage,key] of [['build','tension'],['ready','nock'],['cancel','cancel']])
  cue(key,'heroCharge',8,{stage});
assert.equal(samples.size,played.length);
assert.equal(audio.voices.size,0);
ctx.currentTime++;
const n=played.length;
play('heroHawk',8,{phase:'flight'});
play('projectileImpact',7,{landed:false,armorBreak:true});
audio.settings.muted=true;
play('heroHawk',8,{phase:'launch'});
assert.equal(played.length,n);
const brush=createCanvas(300,200).getContext('2d');
const screen=({x,y})=>({x:150+.76*(x-y),y:100+.27*(x+y)});
for(const reduced of [false,true]){
  const paint=(wingTime)=>{
    brush.clearRect(0,0,300,200);
    Art.queue([{actor:'hero',type:'heroHawk',slot:8,class:'ranger',charged:true,
      x:0,y:0,angle:0,phase:'flight',wingTime}],(v,type,life)=>
        Art.draw(brush,screen,{...v,max:life,life},{reduced}));
    return brush.getImageData(0,0,300,200).data;
  };
  const a=paint(.08),b=paint(.23);
  assert(a.some(Boolean));
  assert.equal(Buffer.from(a).equals(Buffer.from(b)),reduced);
}
console.log('PASS',samples.size,'distinct Ranger PCM cues, bounds, mute, misses, cleanup and hawk motion');
