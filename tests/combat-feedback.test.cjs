'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),C=require('../src/prototype/engine'),Audio=require('../src/prototype/audio');
const arena=()=>{const c=new C('normal','paladin',()=>.9);c.enter('crypt');c.zone().props=[];c.zone().enemies=[];Object.assign(c.hero,{x:500,y:500});c.s.party=[];return c;};

const c=arena(),e=c.makeEnemy({species:'goblin',name:'Target',level:1,hp:1000,damage:8,gold:1,xp:1},{x:540,y:500});c.zone().enemies.push(e);
c.effects=[];c.engage(e,true);c.enemyStartBasic(e,c.hero,false);
const enemyMelee=c.effects.find(e=>e.type==='melee');assert(enemyMelee);assert.equal(enemyMelee.actor,'enemy');assert.equal(enemyMelee.species,'goblin');
c.effects=[];e.cd=10;c.s.party=[c.unit('soldier',530,500)];
// Exercise a landed basic swing, not a blockable Power Strike.
c.s.party[0].skill1Cd=c.s.party[0].skill2Cd=10;
c.updateParty(.1);
const soldierMelee=c.effects.find(e=>e.type==='melee');assert(soldierMelee);assert.equal(soldierMelee.actor,'companion');assert.equal(soldierMelee.role,'soldier');assert.equal(soldierMelee.weapon,'sword');
const basicFx = require("../src/prototype/combat-visuals").queue(c.effects, c);
assert.equal(basicFx.filter(f => f.type === "impact" && f.soldierSword).length, 1);
assert.equal(basicFx.filter(f => f.type === "swing").length, 1);
c.effects=[];c.hero.immune=10;c.hitParty(c.hero,10);assert(!c.effects.some(e=>e.type==='melee'));
console.log('PASS landed companion and enemy melee attacks retain actor/weapon identity');

for(const species of ['goblin','skeleton','reedbeast','mireling','ogre','orc','ashbeast','archer','crownguard','wraith']){
 const a=arena(),foe=a.makeEnemy({species,name:'Shooter',level:1,hp:1000,damage:10,gold:1,xp:1},{x:700,y:500});a.configureEnemy(foe,5);foe.aggro=true;foe.rangedAim={x:500,y:500,timer:0};a.zone().enemies.push(foe);a.updateEnemies(.1);
 const p=a.s.projectiles.find(p=>p.source==='enemy');assert(p,species);
 const launch=a.effects.find(e=>e.type==='projectileLaunch');assert(launch,species+' launch event');assert.equal(launch.actor,'enemy');assert.equal(launch.species,species);
 const base=foe.shotSpeed,saved=C.restore(a.snapshot());assert.equal(saved.zone().enemies[0].shotSpeed,base);
}
const b=arena(),boss=b.bossEnemy(b.boss('crypt'),'normal',{x:700,y:500});b.zone().enemies.push(boss);boss.attackIndex=0;b.startAttack(boss,b.hero,1);b.resolveAttack(boss);assert(b.effects.some(e=>e.type==='projectileLaunch'&&e.actor==='enemy'&&e.boss));
console.log('PASS ranged attacks retain launch identity through movement');

const a=new Audio();
assert.equal(a.soundKind({type:'melee',actor:'hero',class:'paladin'}),'heroSteelImpact');
assert.equal(a.soundKind({type:'melee',actor:'companion',role:'soldier'}),'soldierSteelImpact');
assert.equal(a.soundKind({type:'melee',actor:'enemy',species:'wolf'}),'creatureImpact');
assert.equal(a.soundKind({type:'melee',actor:'enemy',species:'skeleton'}),'enemyWeaponImpact');
assert.equal(a.soundKind({type:'projectileLaunch',actor:'hero',class:'ranger',style:'arrow'}),'heroBow');
assert.equal(a.soundKind({type:'projectileLaunch',actor:'companion',role:'archer',style:'arrow'}),'bow');
assert.equal(a.soundKind({type:'projectileLaunch',actor:'hero',class:'mage',style:'magic'}),'magicLaunch');
assert.equal(a.soundKind({type:'projectileImpact',style:'arrow'}),'arrowImpact');
assert.equal(a.soundKind({type:'projectileImpact',style:'magic'}),'magicImpact');
assert.equal(a.soundKind({type:'hit'}),null);
assert.equal(a.soundKind({type:'melee',actor:'companion',role:'soldier',special:'power-strike'}),'powerStrike');
assert.equal(a.soundKind({type:'projectileLaunch',actor:'companion',role:'archer',style:'arrow',special:'triple-shot',count:3}),'tripleShot');
assert.equal(a.soundKind({type:'chargedArea',actor:'companion',role:'soldier',companion:true,effect:'holy-cleave',class:'paladin'}),'companionHolyCleave');
assert.equal(a.soundKind({type:'chargedArea',actor:'companion',role:'archer',companion:true,effect:'piercing-volley',class:'ranger'}),'piercingVolley');
assert.equal(a.soundKind({type:'projectileLaunch',actor:'hero',class:'mage',style:'magic',beam:true}),'arcaneBeamLaunch');
assert.equal(a.soundKind({type:'projectileImpact',actor:'hero',class:'mage',style:'beam'}),'arcaneBeamImpact');
assert.equal(a.soundKind({type:'projectileLaunch',actor:'enemy',style:'axe'}),'heavyProjectileLaunch');
assert.equal(a.soundKind({type:'projectileImpact',actor:'enemy',style:'stone'}),'heavyProjectileImpact');
assert.equal(a.soundKind({type:'projectileLaunch',actor:'enemy',style:'spit'}),'organicProjectileLaunch');
assert.equal(a.soundKind({type:'projectileImpact',actor:'enemy',style:'spit'}),'organicProjectileImpact');
assert.equal(a.soundKind({type:'basicComboFinisher',class:'paladin'}),'paladinComboFinisher');
assert.equal(a.soundKind({type:'basicComboFinisher',class:'mage'}),'mageComboFinisher');
assert.equal(a.soundKind({type:'basicComboFinisher',class:'ranger'}),'rangerComboFinisher');
assert.equal(a.soundKind({type:'companionSkill',skill:'power-strike'}),null,'companionSkill marker is intentionally silent because its concrete attack event owns the sound');
for(const type of ['expeditionRank','rest','tributeDiscovery','sideInteriorDiscovery'])assert(a.supportsType(type),type+' has an explicit noncombat audio decision');
for(const type of ['rogueRegroup','rogueMove','rogueSupport']){assert(a.supportsType(type));assert.equal(a.soundKind({type}),null,'rogue marker relies on existing warning sound instead of doubling alerts');}
const engineSource=require('../scripts/site-assets.cjs').scripts.filter(name=>name.startsWith('src/prototype/')&&name.endsWith('.js')).map(name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')).join('\n'),literalEvents=[...new Set([...engineSource.matchAll(/this\.event\(\s*['"]([^'"]+)['"]/g)].map(m=>m[1]))];
for(const type of literalEvents)assert(a.supportsType(type),'engine event lacks an explicit audio route or intentional-silence decision: '+type);
console.log('PASS current engine event inventory is explicitly covered by audio routing');

const calls=[];a.ctx={currentTime:1,state:'running'};a.steelImpact=(now,hero)=>calls.push(['steel',hero]);a.effect({type:'melee',actor:'hero',class:'paladin'});assert.deepEqual(calls,[['steel',true]]);
a.ctx.currentTime+=.01;a.effect({type:'melee',actor:'hero',class:'paladin'});assert.equal(calls.length,1,'hero steel layer is crowd-throttled without deleting other sound families');
a.ctx.currentTime+=.06;a.effect({type:'melee',actor:'hero',class:'paladin'});assert.equal(calls.length,2);
a.settings.muted=true;a.ctx.currentTime+=1;a.effect({type:'melee',actor:'hero',class:'paladin'});assert.equal(calls.length,2);
a.settings.muted=false;a.paused=true;a.effect({type:'melee',actor:'hero',class:'paladin'});assert.equal(calls.length,2);
console.log('PASS contextual SFX routing gives Paladin steel, bows and magic distinct identities and obeys pause/mute');
