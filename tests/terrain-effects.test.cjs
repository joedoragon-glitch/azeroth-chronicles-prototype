'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),C=require('../src/prototype/engine'),V=require('../src/prototype/visuals'),FX=require('../src/prototype/combat-visuals'),R=C.rules;
const inside=(p,poly)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;}return hit;};
const iso=p=>({x:(p.x-p.y)*.76,y:(p.x+p.y)*.27});
// Reproduce the formerly misleading point: safely outside the old ellipse, inside real damage.
const c=new C(),trap={kind:'seal',x:0,y:0,radius:100},point={x:90/Math.sqrt(2),y:-90/Math.sqrt(2)};
assert(c.trapContains(trap,point));assert(Math.abs(iso(point).x)>76);
assert(inside(iso(point),FX.circlePoints(trap,trap.radius).map(iso)));
for(const kind of ['line','cone','sector','circle']){
 const a={kind,x:300,y:200,fromX:100,fromY:200,angle:0,radius:100,count:1};
 const points=FX.warningShapes(a,c.attackPatches(a));assert(points.length);
 const test=kind==='line'?{x:180,y:240}:kind==='circle'?{x:a.x+point.x,y:a.y+point.y}:{x:350,y:200};assert(points.some(poly=>inside(test,poly)),kind+' damage point is visibly warned');
}
const charge={kind:'line',charge:true,x:400,y:0,fromX:0,fromY:0,angle:0,count:1};
for(const point of [{x:200,y:50},{x:430,y:20}]){assert(c.distanceToSegment(point,{x:0,y:0},charge)<R.combatGeometry.chargeHalfWidth);assert(inside(point,FX.warningShapes(charge,[])[0]),'charge width and rounded end agree with swept collision');}
const ring=FX.warningShapes({kind:'ring',fromX:0,fromY:0},[])[0];assert(inside({x:R.combatGeometry.ringLife*R.combatGeometry.ringSpeed+20,y:0},ring),'ring preview covers its eventual outer damage edge');
console.log('PASS projected circle, charge corridor/endcaps and expanding-ring warning agree with collision');

const arena=cls=>{const g=new C('normal',cls,()=>.9);g.enter('crypt');if(cls==='ranger')g.hero.rangerLevels[8]=1;g.zone().enemies=[];g.zone().props=[];g.s.party=[];Object.assign(g.hero,{x:500,y:500,skills:Array(8).fill(1),mp:1000,maxMp:1000});const e=g.makeEnemy({species:'goblin',name:'Target',level:1,hp:10000,damage:8,gold:1,xp:1},{x:570,y:500});g.zone().enemies.push(e);g.effects=[];return {g,e};};
for(const cls of ['paladin','mage','ranger'])for(const slot of [5,7,8]){if(cls==='ranger'&&[5,7].includes(slot))continue;const {g,e}=arena(cls);assert(g.cast(slot,e.id));const visuals=FX.queue(g.effects,g),effect=visuals.find(f=>f.type==='heroSkill');assert(effect,cls+' slot '+slot+' expresses its area action');assert.equal(effect.slot,slot);assert(effect.motif&&effect.material);if(slot===5)assert.equal(effect.radius||g.effects.find(f=>f.type==='spell')?.radius,cls==='mage'?370:350);assert.equal(effect.class,cls);}
{
  const {g,e}=arena('ranger');
  g.hero.rangerGearTraining.rain=1;
  e.aggro=e.introHeroProvoked=true;
  assert(g.rangerGearRain(true));
  const rain=FX.queue(g.effects,g).find(f=>f.effect==='arrow-rain');
  assert.equal(rain.radius,370);
  assert.equal(rain.drops.length,2);
}
// Heartseeker now augments a basic shot. Piercing Arrow is a bow proc.
for(const [cls,slot,effect] of [['ranger',1,null],['mage',2,'frost'],['ranger',7,'piercing-shot']]){
  const {g,e}=arena(cls);
  e.aggro=e.introHeroProvoked=true;
  if(slot===1){
    g.hero.rangerGearTraining.heart=1;
    assert(g.cast(1,e.id,false,null,true));
    assert.equal(g.s.projectiles[0].heartBonus,R.heroTactics.ranger.gear.heartBonus[1]);
  }else if(slot===7){
    g.random=()=>.1;
    assert(g.rangerGearPierce(e,2));
  }else assert(g.cast(slot,e.id));
  if(effect)assert.equal(g.s.projectiles[0].effect,effect);
  g.updateProjectiles(1);
  assert(g.effects.some(f=>f.type==='projectileImpact' && f.target===e.id),cls+' '+slot+' projectile contact');
  if(effect)assert(FX.queue(g.effects,g).some(f=>f.type==='heroSkill'&&f.effect===effect&&f.stage==='impact'),'projectile carries identity into contact');
}
const {g}=arena('mage');g.s.party=[g.unit('archer',350,500)];g.hero.hp*=.5;assert(g.rangerSupport('health'));const heal=FX.queue(g.effects,g).find(f=>f.type==='heal');assert.equal(heal.x,g.hero.x);assert.equal(heal.y,g.hero.y);assert.equal(g.effects.find(e=>e.type==='heal').fromX,350);
g.s.party.push(g.unit('soldier',550,500));g.s.party.forEach(u=>u.hp*=.5);g.hero.gold=100;g.effects=[];assert(g.treatCompanions());const restored=FX.queue(g.effects,g).filter(f=>f.type==='heal');assert.equal(restored.length,3,'treatment restores injured hero and both companions');for(const f of restored){const u=f.target==='hero'?g.hero:g.s.party.find(u=>u.id===f.target);assert(u,'real healing recipient');assert.equal(f.x,u.x);assert.equal(f.y,u.y);}
const impacts=FX.queue([{type:'hit',x:1,y:2},{type:'projectileImpact',x:1,y:2,style:'stone'}],g);assert.equal(impacts.length,1);assert.equal(impacts[0].type,'contact');
let busy=FX.queue([{type:'spell',class:'mage',slot:5,radius:350,x:0,y:0},{type:'heal',target:'hero'}],g);busy=FX.queue(Array.from({length:100},(_,j)=>({type:'hit',x:j,y:j})),g,busy);assert.equal(busy.length,40);assert(busy.some(f=>f.type==='ability'));assert(busy.some(f=>f.type==='heal'));
console.log('PASS normal abilities, projectile contacts, recipient recovery and bounded high-priority cues');

const Renderer=require('../src/prototype/renderer');
function recordContext(w,h){let depth=0;const methods=[],ctx=new Proxy({canvas:{width:w,height:h,constructor:require("@napi-rs/canvas").Canvas},getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),measureText:text=>({width:text.length*6}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})}, {get(target,key){if(key in target)return target[key];return (...args)=>{for(const value of args)if(typeof value==='number')assert(Number.isFinite(value),'finite canvas '+key);if(key==='save')depth++;if(key==='restore'){depth--;assert(depth>=0);}methods.push([key,...args]);};},set(target,key,value){target[key]=value;return true;}});return {ctx,methods,depth:()=>depth};}
for(const id of [...C.data.regions.map(r=>r.id),...C.dungeonIds,...Object.keys(C.rules.treasuryArchitecture)])for(const w of [375,900]){
 const game=new C();game.enter(id);const before=JSON.stringify(game.s),h=650,{ctx,depth}=recordContext(w,h),layers=[],wallCalls=[];
 const visuals={...V,atmosphere(...args){layers.push('atmosphere');V.atmosphere(...args);},dungeonArchitecture(...args){wallCalls.push(args[2]);V.dungeonArchitecture(...args);}},combat={...FX,ground(...args){layers.push(args[3]);FX.ground(...args);},actorCues(...args){layers.push('actor-cues');FX.actorCues(...args);}};
 const renderer=Renderer.create({getGame:()=>game,canvas:{width:w,height:h},ctx,platform:{cameraAnchor:()=>({x:w*.6,y:h*.5})},Campaign:C,PrototypeVisuals:visuals,PrototypeCombatVisuals:combat,now:()=>16000,chargePresentation:()=>null,isPaused:()=>false});renderer.draw();assert.equal(depth(),0,id+' canvas state balanced');assert.equal(JSON.stringify(game.s),before,id+' render does not alter campaign');assert.deepEqual(layers,['fill','underlay-cue','atmosphere','actor-cues']);if(C.dungeonIds.includes(id)||C.rules.treasuryArchitecture[id])assert.deepEqual(wallCalls,[id],'every authored dungeon and Treasury draws its exact partitions');
}
for(const id of [...C.dungeonIds,...Object.keys(C.rules.treasuryArchitecture)]){const layout=V.dungeonLayout(id,1470);if(id==='abyss'){
  // The two Abyss floors use contours and passages instead of partition walls.
  assert.equal(layout.partitions.length,0);
  assert.equal(layout.contours.length,2);
  assert.equal(layout.passages.length,2);
  assert.equal(layout.walkable[0].id,'lookout');
}else assert(layout.partitions.length,id);const edges=V.dungeonEdges(id,1470);assert(edges.length);for(const [a,b]of edges){const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy),left={x:mid.x-dy/n*.1,y:mid.y+dx/n*.1},right={x:mid.x+dy/n*.1,y:mid.y-dx/n*.1},inFloor=p=>layout.walkable.some(({bounds:[x1,x2,y1,y2]})=>p.x>x1&&p.x<x2&&p.y>y1&&p.y<y2);assert.notEqual(inFloor(left),inFloor(right),'footprint edge borders floor and void, never an overlapping-room seam');}}
console.log('PASS desktop/mobile rendering is pure, complete and layers floor cues beneath actors and captions above atmosphere; dungeon edges follow the exact floor union');
