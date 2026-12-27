'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
Campaign.enableRoguePlaytest();

function scene(cls, charged) {
  const g = new Campaign('normal', cls, () => .9);
  const h = g.hero;
  g.s.mercyTime = 0;
  g.s.valeFieldAwakened = true;
  g.s.party = [];
  Object.assign(h, {x:500,y:1600,order:null});
  const z = g.zone();
  z.props = [];
  z.buildings = [];
  const foe = x => g.makeEnemy({species:'goblin', name:'Target', level:1,
    hp:10000, damage:0, gold:0, xp:0}, {x,y:1600});
  const near = foe(550), far = foe(1100);
  z.enemies = [near,far];
  for (const e of z.enemies) g.engage(e);
  // Keep both targets stationary while native hero movement follows the route.
  g.updateEnemies = g.updateParty = g.updatePacks = g.updateElites = g.updateNight = () => {};
  g.manualHeroTargetId = g.s.heroTarget = far.id;
  g.manualHeroTargetZone = g.zoneId;
  g.manualHeroTargetLocked = true;
  assert(g.cast(1,far.id,charged,null,false,true));
  const order = h.order;
  assert.equal(order?.type,'skill-approach',cls);
  assert.equal(order.id,far.id);
  return {g,h,near,far,order};
}
for (const cls of Object.keys(Campaign.classes)) {
  for (const charged of [false,true]) {
    const {g,h,near,far,order} = scene(cls,charged);
    assert(g.castMovementBasic(), cls);
    assert(h.basicCd > 0);
    assert(!g.castMovementBasic());
    assert.equal(h.order,order);
    assert.equal(g.selectedHeroTarget()?.id,far.id);
    assert.equal(g.s.heroTarget,far.id);
    assert.equal(h.cd[0],0);
    assert.equal(h.chargedCd[0],0);
    for (let i=0; i<240 && h.order; i++) {
      g.tick(.05,{x:0,y:0});
      if (h.order && h.basicCd <= 0) g.castMovementBasic();
    }
    assert.equal(h.order,null);
    assert(g.targetHp(near) < near.maxHp, 'nearby foe took basic damage');
    assert.equal(g.selectedHeroTarget()?.id,far.id);
    assert((charged ? h.chargedCd : h.cd)[0] > 0, 'ordered skill released');
    assert.equal((charged ? h.cd : h.chargedCd)[0],0);
  }
  for (const mode of ['manual','switch','lost','stalled','no target','unlocked']) {
    const {g,h,near,far,order} = scene(cls,true);
    if (mode === 'no target') {
      g.zone().enemies = [far];
      assert(!g.castMovementBasic());
      assert.equal(h.order,order);
      assert.equal(h.basicCd,0);
      continue;
    }
    if (mode === 'unlocked') {
      g.manualHeroTargetId = null;
      g.manualHeroTargetLocked = false;
      assert(g.castMovementBasic());
      assert.equal(h.order,order);
      assert.equal(g.s.heroTarget,far.id);
      continue;
    }
    assert(g.castMovementBasic());
    if (mode === 'switch') {
      assert.equal(g.cycleHeroTarget()?.id,near.id);
    } else if (mode === 'stalled') {
      g.follow = () => false;
      for (let i=0;i<41;i++) {
        g.tick(.05,{x:0,y:0});
        if (h.order && h.basicCd <= 0) g.castMovementBasic();
      }
    } else {
      if (mode === 'lost') far.returning = true;
      g.tick(.05,{x:mode === 'manual' ? -1 : 0,y:0});
    }
    assert.equal(h.order,null,cls+' '+mode);
    assert.equal(h.chargedCd[0],0);
    assert.equal(h.cd[0],0);
  }
  console.log('PASS',cls,'tap, charge, cancellation, retarget, target loss, stalled path, no target and unlocked focus');
}
