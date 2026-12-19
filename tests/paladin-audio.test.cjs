'use strict';
const assert = require('node:assert/strict');
const { audio } = require('./helpers/audio-context.cjs');
const a = audio();
a.ctx.createBuffer = (n, length, rate) => {
  assert.equal(n, 1);
  assert(length <= rate);
  const data = new Float32Array(length);
  return { getChannelData: () => data };
};
function cue(type, slot, fields = {}, level = 1) {
  a.ctx.currentTime += 1;
  const event = { type, class: 'paladin', actor: 'hero', slot, ...fields };
  a.effect(event);
  const count = a.voices.size;
  a.effect(event);
  assert.equal(a.voices.size, count);
  const names = [];
  for (const v of a.voices) {
    assert.equal(v.bus, 'effects');
    assert.equal(v.priority, 1);
    assert(v.gain.gain.value <= 1.2 * level);
    const data = v.osc.buffer.getChannelData(0);
    assert(data.every(x => Number.isFinite(x) && Math.abs(x) < .171));
    assert(data.some(x => Math.abs(x) > .01));
    assert.equal(Math.abs(data.at(-1)), 0);
    names.push([...a.paladinBuffers].find(([, b]) => b === v.osc.buffer)[0]);
    v.osc.onended();
    assert(v.osc.disconnected && v.gain.disconnected);
  }
  assert.equal(a.voices.size, 0);
  return names;
}
for (const [i, motion, contact] of [[1,'cut','edge'],[2,'return','bite'],[3,'cross','finish']]) {
  assert.deepEqual(cue('melee', 1, {combo:i}), [contact]);
  assert.deepEqual(cue('swing', 1, {combo:i}), [motion]);
}
assert.deepEqual(cue('basicComboFinisher', undefined), []);
for (const stage of ['build','rise','ready','cancel'])
  assert.deepEqual(cue('heroCharge', 1, {stage}), [stage]);
for (const [slot, launch, hit] of [[1,'lance','pin'],[4,'hammer','verdict']]) {
  assert.deepEqual(cue('heroProjectileFlight', slot), [launch]);
  assert.deepEqual(cue('projectileImpact', slot, {landed:false}), ['glance']);
  assert.deepEqual(cue('projectileImpact', slot, {landed:true}), [hit]);
}
assert.deepEqual(cue('heroSkillArea', 1, {pulse:0,hits:0}), ['dawn']);
assert.deepEqual(cue('heroSkillArea', 1, {pulse:1,hits:8}), ['zenith','contact']);
assert.deepEqual(cue('swing', 2), ['sunder']);
assert.deepEqual(cue('melee', 2), ['split']);
assert.deepEqual(cue('chargedArea', 2, {hits:0}), ['cleave']);
assert.deepEqual(cue('spell', 3, {effect:'shield-raised'}), ['brace']);
assert.deepEqual(cue('spell', 3, {effect:'shield-lowered'}), ['unbrace']);
assert.deepEqual(cue('chargedArea', 3, {hits:0}), ['ram']);
assert.deepEqual(cue('chargedArea', 3, {hits:3}), ['ram','shieldHit']);
assert.deepEqual(cue('chargedArea', 4, {primaryLanded:false,hits:1}), ['court','contact']);
assert.deepEqual(cue('chargedArea', 4, {primaryLanded:true,hits:1}), ['court','sentence']);
assert.deepEqual(cue('spell', 5, {contacts:[]}), ['circle']);
assert.deepEqual(cue('chargedArea', 5, {hits:4}), ['wave','contact']);
assert.deepEqual(cue('swing', 6, {dash:true}), ['rush']);
assert.deepEqual(cue('swing', 6), ['closeCut']);
assert.deepEqual(cue('chargedArea', 6, {hits:2}), ['landing','quake']);
assert.deepEqual(cue('spell', 7, {contacts:[{}]}), ['assault','edge']);
assert.deepEqual(cue('chargedArea', 7, {hits:2}), ['oath','finish']);
assert.deepEqual(cue('spell', 8, {healed:false}), ['ward']);
assert.deepEqual(cue('chargedArea', 8, {healed:true,hits:3}), ['bastion','contact','mend']);
const cached = a.paladinBuffers.get('ward');
a.lastWarning = a.ctx.currentTime + 1;
assert.deepEqual(cue('spell', 8, {}, .4), ['ward']);
assert.equal(a.paladinBuffers.get('ward'), cached);
a.settings.muted = true;
assert.deepEqual(cue('swing', 1), []);
a.settings.muted = false;
a.paused = true;
assert.deepEqual(cue('spell', 8), []);
a.paused = false;
a.mixScene = 'menu';
assert.deepEqual(cue('spell', 8), []);
a.mixScene = 'world';
for (let i = 0; i < 39; i++) a.voices.add({});
a.effect({type:'spell', actor:'hero', class:'paladin', slot:8, healed:true});
assert.equal(a.voices.size, 39);
console.log('PASS Paladin PCM, contacts, ward and heal, cache, cleanup, voice and mixer limits');
