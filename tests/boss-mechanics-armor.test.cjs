'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');

// Calculate the expected loss independently of the combat resolver.
function expectedLossAfterArmor(c, damage) {
  const passives = Campaign.rules.balance.classPassives;
  const bonus = c.hero.class === 'paladin'
    ? c.hero.level * passives.paladin.armorEffectivenessPerLevel : 0;
  return Math.max(3, damage - c.armor() * (passives.defaultArmorEffectiveness + bonus));
}

// Prove the actual hitParty armor contract, not a stubbed damage resolver.
for (const cls of ['paladin', 'mage', 'ranger']) {
  const c = new Campaign('normal', cls, () => 0.5);
  c.enter('vale');
  const boss = c.bossEnemy(c.boss('mire'), 'normal', { x: 500, y: 500 });
  c.zone().enemies = [boss];
  c.s.party = [];
  c.hero.x = 555;
  c.hero.y = 500;
  c.hero.maxHp = c.hero.hp = 2000;
  c.hero.immune = 0;
  c.line = () => true;
  c.clearSegment = () => true;
  const plan = Campaign.rules.attacks.mire[0];
  const jaw = {
    ...plan,
    index: 0,
    kind: 'cone',
    x: 500,
    y: 500,
    fromX: 500,
    fromY: 500,
    angle: 0,
    radius: 190,
  };
  const expectedLoss = expectedLossAfterArmor(c, boss.damage * jaw.rollCoefficient);
  c.resolveArea(boss, jaw);
  assert(boss.deathRoll, cls + ': bite captures one victim');
  assert.equal(c.targetHp(c.hero), 2000, cls + ': no extra upfront bite');
  const declaredDamage = boss.deathRoll.totalDamage;
  assert(Math.abs(declaredDamage - expectedLoss) < 1e-8);
  for (let beat = 0; beat < 3; beat++) {
    c.updateEnemies(0.5);
    assert(
      Math.abs(c.targetHp(c.hero) - (2000 - (expectedLoss * (beat + 1)) / 3)) < 1e-7,
      cls + ': damage on roll beat ' + (beat + 1),
    );
  }
  assert.equal(boss.deathRoll, null);
  assert.equal(c.hero.deathRollHeld, false);
  assert(c.hero.dizzy > 0, cls + ': Death Roll applies Dizzy on release');
}

// Verify that mitigation opt-in leaves the legacy four-argument hit contract alone.
{
  const c = new Campaign('normal', 'paladin', () => 0.5);
  c.hero.maxHp = c.hero.hp = 500;
  const before = c.targetHp(c.hero);
  c.hitParty(c.hero, 50);
  const ordinaryLoss = before - c.targetHp(c.hero);
  assert(Math.abs(ordinaryLoss - expectedLossAfterArmor(c, 50)) < 1e-8);
  c.restoreFullHp(c.hero);
  c.hitParty(c.hero, ordinaryLoss / 3, 0, null, true);
  assert(Math.abs(500 - c.targetHp(c.hero) - ordinaryLoss / 3) < 1e-8);
}
console.log('PASS actual armor-aware Death Roll beats and untouched normal hit contract');

// Every campaign boss and its own live summons, including both Crown families.
// Exercise native spawns so changing a name, a flag or a role cannot silently
// redirect an Awakened encounter to its early TRUE armor.
{
  const c = new Campaign('normal','mage',()=>.5);
  const gold = {
    thorn:[18,20,7,9,11], crypt:[17,20,10,13,16,150,56,108],
    mire:[26,33,8,13,18], archive:[34,42,6,10,13,158,51,97],
    ridge:[47,57,6,9,13], mine:[58,72,14,21,30,166,62,119],
    warlord:[72,86,16,24,34], abyss:[88,109,17,26,36,174,65,125],
    citadel:[115,142,23,35,49,182,62,111], cindermaw:[101,126,22,33,46],
    darklord:[138,170,24,36,51],
  };
  for (const awake of [false,true]) {
    if (awake) c.awaken(16);
    for (const b of Campaign.data.bosses) {
      if (awake && b.kind!=='dungeon') continue;
      c.s.zone=b.kind==='dungeon'?b.id:b.region;
      const z=c.zone(), row=gold[b.id];
      if (awake) {
        c.returnGuardians(b.id);
        for (const u of z.enemies.filter(x=>x.awakenedGuard)) {
          const scale=row[5]/182;
          assert.equal(c.enemyBaseArmor(u), u.ranged ? Math.ceil(scale*77) : Math.round(Math.ceil(scale*77)*1.25));
          assert.equal(c.enemyBaseArmor({...u,form:'ringleader'}),u.ranged ? Math.ceil(scale*148) : Math.round(Math.ceil(scale*148)*1.25));
        }
      }
      for (const form of awake?['true']:['normal','true']) {
        const boss=c.bossEnemy(b,form,{x:1500,y:1200}), elite=form==='true';
        z.enemies=[boss];
        assert.equal(c.enemyBaseArmor(boss),row[awake?5:elite?1:0],b.id);
        const plan=elite?c.trueSummonPlan(boss):Campaign.rules.attacks[b.id].find(a=>a.kind==='summon');
        c.summonBossAdds(boss,plan,c.bossSummonCap(boss));
        const adds=c.bossOwnedSummons(boss);
        assert(adds.length>0);
        assert.equal(adds.some(u=>u.form==='ringleader'),elite);
        for (const add of adds) {
          const ring=add.form==='ringleader';
          assert.equal(c.enemyBaseArmor(add),row[awake?(ring?7:6):elite?(ring?4:3):2],add.name);
          assert.equal(c.enemyLeaderAuraTier(add),ring?1:0);
        }
      }
    }
  }
}
{
  const c=new Campaign(), guards={ 'supply-vale':16,'supply-march':20,
    'supply-highlands':37,frontier:58,'supply-crown':76 };
  for(const [id,value] of Object.entries(guards)) {
    c.s.zone=id;
    const z=c.zone(), captain=z.enemies.find(e=>e.captain);
    assert.equal(c.enemyBaseArmor(captain),value);
    if (id==='supply-crown') {
      c.summonCaptainAdds(captain);
      const brood=c.captainOwnedSummons(captain);
      assert.deepEqual([...new Set(brood.map(e=>c.enemyBaseArmor(e)))].sort(),[18,22]);
    }
  }
  c.s.zone='crypt';
  const z=c.zone(), goblin=z.enemies.find(e=>e.guard&&e.species==='goblin'&&!e.ranged);
  const ring={...goblin,form:'ringleader',id:'test-ring',reinforcement:true};
  z.enemies.push(ring);
  const backup={...goblin,owner:ring.id,summon:true,rogueEmergencyReinforcement:true};
  assert.equal(c.enemyBaseArmor(goblin),10);
  assert.equal(c.enemyBaseArmor(ring),18);
  assert.equal(c.enemyBaseArmor(backup),10);
  assert.equal(c.enemyBaseArmor({...backup,ranged:true}),8);
  ring.awakenedGuard=true;
  assert.equal(c.enemyBaseArmor(backup),80);
  assert.equal(c.enemyBaseArmor({...backup,ranged:true}),64);
  assert.equal(c.enemyBaseArmor(ring),153);
  c.s.mode='arena';
  assert.equal(c.enemyArmor(ring),0);
  assert.equal(c.enemyLeaderAuraBonus(goblin),0);
}
console.log('PASS campaign armor, 11 families, five Awakened encounters, captain and reinforcement roles');
