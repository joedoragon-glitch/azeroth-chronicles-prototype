'use strict';
// Set PRIOR_CAMPAIGN_ROOT to an extracted main tree for cross-version checks.
const assert = require('node:assert/strict');
const path = require('node:path');
const C = require('../src/prototype/engine.js');
const Prior = process.env.PRIOR_CAMPAIGN_ROOT
  ? require(path.resolve(process.env.PRIOR_CAMPAIGN_ROOT, 'src/prototype/engine.js')) : C;
C.enableRoguePlaytest();
Prior.enableRoguePlaytest();
for (const mode of ['normal', 'nightmare']) for (const cls of Object.keys(C.classes)) {
  const old = new Prior(mode, cls, () => 0.9);
  old.hero.cd[0] = 2.375;
  old.hero.chargedCd[0] = 7.125;
  const save = JSON.parse(JSON.stringify(old.snapshot()));
  const g = C.restore(save, () => 0.9);
  assert.equal(g.hero.class, cls);
  assert.equal(g.s.mode, mode);
  assert.deepEqual(g.hero.skills, old.hero.skills);
  assert.equal(g.hero.cd[0], 2.375);
  assert.equal(g.hero.chargedCd[0], 7.125);
  g.applyWard(g.hero, 'sanctuary', 0.2, g.s.time + 4);
  g.applyConcussion(g.hero, 2);
  g.applyWeaken(g.hero, 3, 10);
  assert.equal(g.weakenState(g.hero).count, 3);
  const snapshot = g.snapshot();
  const next = C.restore(JSON.parse(JSON.stringify(snapshot)), () => 0.9);
  assert(!next.activeWard(next.hero) && !next.concussionActive(next.hero));
  assert.equal(next.weakenState(next.hero).count, 0, 'transient Weaken cannot enter v4 save');
  assert.deepEqual(next.snapshot(), snapshot, mode + ' ' + cls + ' stable second export');
}
console.log('PASS v4 Normal/Nightmare × four classes from ' + (process.env.PRIOR_CAMPAIGN_ROOT || 'current'));
