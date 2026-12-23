'use strict';
// Native campaign fixtures. Injected combinations exercise resolver order,
// without claiming class access or earned availability.
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine.js');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
Campaign.enableRoguePlaytest();
const near = (a, b) => assert(Math.abs(a - b) < 1e-7, a + ' != ' + b);
function scene(cls) {
  const g = new Campaign('normal', cls, () => 0.9);
  completeFieldOpening(g);
  g.s.mercyTime = 0;
  g.s.time = 100;
  const h = g.hero, u = g.unit('soldier', 510, 1200);
  g.s.party = [u];
  Object.assign(h, { x: 500, y: 1200, hp: 1000, maxHp: 1000, order: null });
  Object.assign(u, { x: 510, y: 1200, hp: 1000, maxHp: 1000 });
  const e = g.makeEnemy({ species: 'goblin', name: 'Witness', level: 1,
    hp: 10000, damage: 0, xp: 0, gold: 0 }, { x: 560, y: 1200 });
  Object.assign(g.zone(), { props: [], npcs: [], buildings: [], enemies: [e] });
  assert(!g.inMillhavenSanctuary() && !g.inMillhavenSanctuary(u) && !g.inMillhavenSanctuary(e), 'combat fixture outside Millhaven sanctuary');
  g.engage(e);
  return { g, h, u, e };
}
const C = Campaign;
const fresh=(cls='paladin',mode='normal',opts={})=>new C(mode,cls,()=>.9,opts);
function check(name, run) { run(); console.log("PASS", name); }
check('F12 ranged basics fire immediately while remaining dodgeable and terrain-blocked',()=>{
  const c=fresh();
  c.enter('frontier');
  const e=c.zone().enemies.find(e=>e.species==='archer');
  c.s.party=[];
  c.zone().enemies=[e];
  Object.assign(e,{x:1600,y:750,home:{x:1600,y:750}});
  Object.assign(c.hero,{x:1760,y:750});
  c.engage(e);
  const hp=c.hero.hp;
  c.updateEnemies(.1);
  assert(!e.rangedAim);
  assert(c.s.projectiles.length);
  assert.equal(c.hero.hp,hp);
  const p=c.s.projectiles[0];
  assert.equal(p.speed,850);
  assert(Math.abs(p.speed*p.life-650)<1e-8);
  assert.equal(e.cd,1.5/c.nightTempo());
  c.zone().props.push({x:p.x+p.dx*35,y:p.y+p.dy*35,r:24});
  c.updateProjectiles(.3);
  assert.equal(c.s.projectiles.length,0);
  assert.equal(c.hero.hp,hp);
  const b=c.bossEnemy(c.boss('crypt'),'normal',{x:1000,y:1000});
  b.attackIndex=0;
  c.zone().enemies=[b];
  Object.assign(c.hero,{x:1200,y:1000});
  c.startAttack(b,c.hero,1);
  c.resolveAttack(b);
  assert.equal(c.s.projectiles[0].speed,720);
});
{
  const { g, h, u } = scene('paladin');
  h.x = 1000; h.y = 1000; h.skills[3] = 8;
  u.x = 1040; u.y = 1000;
  const e = g.makeEnemy({ species: 'archer', name: 'Ranged witness', level: 1,
    hp: 10000, damage: 0, xp: 0, gold: 0 }, { x: 1240, y: 1000 });
  g.zone().enemies = [e]; g.engage(e);
  g.rollSkillBlock = () => 0.999;
  const attacks = [], native = g.enemyStartBasic.bind(g);
  g.enemyStartBasic = (foe, target, ranged) => {
    attacks.push([foe.id, target === h ? 'hero' : target.id, ranged]);
    return native(foe, target, ranged);
  };
  e.cd = 0; g.updateEnemies(0.05);
  assert.deepEqual(attacks, [[e.id, u.id, true]], 'ranged companion aim');
  const committed = g.s.projectiles.find(p => p.sourceId === e.id);
  assert(committed && !e.rangedAim);
  const vector = [committed.dx, committed.dy];
  assert(g.cast(4, e.id, true));
  near(e.tauntUntil, 113);
  g.updateEnemies(0.05);
  assert.deepEqual([committed.dx, committed.dy], vector, 'taunt leaves the flying shot alone');
  assert(g.s.projectiles.some(p => p.sourceId === e.id), 'native projectile launches');
  e.cd = 0; g.updateEnemies(0.05);
  assert.deepEqual(attacks.at(-1), [e.id, 'hero', true], 'next ranged attack redirected');
}
const arena=()=>{
  const c=new C('normal','paladin',()=>.9);
  c.enter('crypt');
  c.zone().props=[];
  c.zone().enemies=[];
  Object.assign(c.hero,{x:500,y:500});
  c.s.party=[];
  return c;
};
for(const species of ['goblin','skeleton','reedbeast','mireling','ogre','orc','ashbeast','archer','crownguard','wraith']){
 const a=arena(),foe=a.makeEnemy({species,name:'Shooter',level:1,hp:1000,damage:10,gold:1,xp:1},{x:700,y:500});
  a.configureEnemy(foe,5);
  foe.aggro=true;
  foe.cd=0;
  foe.specialCd=99;
  a.zone().enemies.push(foe);
  a.updateEnemies(.1);
 const p=a.s.projectiles.find(p=>p.source==='enemy');assert(p,species);assert(!foe.rangedAim,species+' fires in the first update');
 const launch=a.effects.find(e=>e.type==='projectileLaunch');
  assert(launch,species+' launch event');
  assert.equal(launch.actor,'enemy');
  assert.equal(launch.species,species);
 const base=foe.shotSpeed,saved=C.restore(a.snapshot());assert.equal(saved.zone().enemies[0].shotSpeed,base);
}
check('Field goblin and skeleton variants fire immediately and reed beasts switch between spit and physical attacks',()=>{
  const c=new C();
  for(const species of ['goblin','skeleton'])assert(c.zone().enemies.some(e=>e.species===species&&e.ranged));
  c.enter('march');
  const e=c.zone().enemies.find(e=>e.species==='reedbeast'&&e.hybrid);
  assert(e);
  c.zone().enemies=[e];
  c.s.party=[];
  Object.assign(c.hero,c.safe(e.x+150,e.y));
  c.engage(e);
  const hp=c.hero.hp;
  c.updateEnemies(.1);
  assert(!e.rangedAim && c.s.projectiles.some(p=>p.sourceId===e.id));
  assert.equal(c.hero.hp,hp);
  for(let i=0;i<6;i++)c.updateEnemies(.1);
  assert(c.s.projectiles.some(p=>p.style==='spit'));
  c.s.projectiles=[];
  e.rangedAim=null;
  e.cd=0;
  Object.assign(c.hero,c.safe(e.x+40,e.y));
  const hp2=c.hero.hp;
  c.updateEnemies(.1);
  assert(c.targetHp(c.hero)<hp2);
  assert(!e.rangedAim);
});
