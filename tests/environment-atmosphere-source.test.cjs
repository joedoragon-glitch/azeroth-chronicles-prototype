'use strict';
// Issue #708. Native source-behavior audit for shared terrain motion and atmosphere.
const assert = require('node:assert/strict');
const V = require('../src/prototype/visuals.js');
const patch = require('./atmosphere-fixture.cjs');
const expectedCount = [28,28,28,28,0];
const phaseValues = [0,0.001,0.5,0.999,1];
let moteCases = 0, canvasCases = 0;
for (let region = 0; region < 5; region++) {
  const width = 960, height = 540;
  let precedingAlpha = 0;
  for (const darkness of phaseValues) {
    const spec = { ...patch,width,height,region,darkness,time:101.5 };
    const a = V.atmosphereMotes(spec);
    assert.equal(a.length,expectedCount[region], 'outdoor region '+region);
    assert.deepEqual(a,V.atmosphereMotes(spec),'same clock and scene are deterministic');
    assert.equal(V.atmosphereMotes({...spec,optimized:true}).length,0);
    const interiors = [
      {...spec,dungeon:true}, {...spec,room:true}
    ];
    for(const indoors of interiors) assert.equal(V.atmosphereMotes(indoors).length,16);
    assert(a.every(m => Number.isFinite(m.x)&&Number.isFinite(m.y) &&
      m.r>0 && m.r<=2.5 && m.alpha>=0 && m.alpha<=1 &&
      m.rgb.length===3 && m.rgb.every(n=>Number.isInteger(n)&&n>=0&&n<=255)));
    if (region!==0) assert(a.every(m=>m.alpha>=precedingAlpha),'darkening must not reduce alpha');
    precedingAlpha = a[0]?.alpha ?? 0;
    if (a.length) assert.notDeepEqual(a,V.atmosphereMotes({...spec,time:102.5}),
      'motes must animate with presentation time');
    moteCases++;
  }
}
const works = [
  { structure: 'roost', stronghold: 'ashbeast-roost-hold', x: 1740, y: 3250 },
  { structure: 'geothermal-heat-intake', x: 2770, y: 710 },
];
const nearbyMotion = (x, y, time) =>
  V.terrainMotionLines(4, (p) => ({ x: p.x - x + 120, y: p.y - y + 80 }), {
    width: 240,
    height: 160,
  }, time, works);
const ash = (lines) => lines.filter(({ color }) => color.startsWith('#c4b6ae'));
const shimmer = (lines) => lines.filter(({ color }) => color === '#dcad7c43');
assert.equal(ash(nearbyMotion(1665, 3240, 2)).length, 4, 'ash visits the exposed roost edge');
assert.equal(ash(nearbyMotion(1665, 3240, 8)).length, 0, 'clear air between short gusts');
assert.equal(ash(nearbyMotion(940, 390, 2)).length, 0, 'ash stays away from Crownwatch');
assert.equal(shimmer(nearbyMotion(2770, 710, 2)).length, 2, 'two faint geothermal traces');
assert.notDeepEqual(shimmer(nearbyMotion(2770, 710, 2)), shimmer(nearbyMotion(2770, 710, 3)));
assert.equal(shimmer(nearbyMotion(940, 390, 2)).length, 0, 'geothermal effects stay local');

function recordCanvas() {
  const calls = {circles:0,gradients:[],save:0,restore:0,fill:0,rects:0};
  const grad = ()=>({
    addColorStop(offset,color) {
      assert(Number.isFinite(offset)&&offset>=0&&offset<=1);
      assert(!/NaN|Infinity|e[-+]\d+/i.test(color),'CSS gradient must be finite and decimal');
      calls.gradients.push([offset,color]);
    }
  });
  const base = {
    createLinearGradient:grad,createRadialGradient:grad,
    save(){calls.save++},restore(){calls.restore++},
    beginPath(){},ellipse(x,y,a,b){assert([x,y,a,b].every(Number.isFinite)&&a>0&&b>0);calls.circles++},arc(x,y,r){assert([x,y,r].every(Number.isFinite));calls.circles++},
    fill(){calls.fill++},fillRect(){calls.rects++},
    stroke(){},moveTo(){},lineTo(){},strokeRect(){},closePath(){}
  };
  return {calls,ctx:new Proxy(base,{get:(o,k)=>(k in o?o[k]:(()=>{})),set(o,k,v){o[k]=v;return true}})};
}
for(let region=0;region<5;region++) {
  for(const phase of [
    {phase:'day',darkness:0,warmth:0},
    {phase:'sunset',darkness:0.5,warmth:0.5},
    {phase:'night',darkness:1,warmth:0},
    {phase:'sunrise',darkness:0.5,warmth:0.5},
    {phase:'victory-sunrise',darkness:0.5,warmth:0.8}
  ]) {
    for(const optimized of [false,true]) {
      const {calls,ctx}=recordCanvas();
      const clock=global.performance;
      global.performance={now:()=>6500};
      V.atmosphere(ctx,{width:960,height:540},region,{
        daylight:phase,night:phase.darkness>=1,optimized,
        ...patch,lights:[],hero:null,dungeon:false,room:false
      });
      assert.equal(calls.save,calls.restore,'canvas state must restore');
      const visible = V.atmosphereMotes({...patch,width:960,height:540,region,optimized,
        darkness:phase.darkness,time:performance.now()/1000}).filter(m=>m.alpha);
      global.performance=clock;
      assert.equal(calls.circles,visible.length,
        'canvas must draw exactly shared motes when enabled');
      assert(calls.rects>0,'color grade must still paint when optimized');
      canvasCases++;
    }
  }
}
console.log('PASS issue #708 focused source: '+moteCases+' deterministic/optimization/indoor particle checks; '+
  canvasCases+' real Canvas atmosphere phase x region x optimization draws; finite gradients');



// A fixed clock distinguishes world motion from an overlay following the camera.
const source = {id:'moving-source',structure:'wildflowers',x:450,y:520};
const spec = { width:960,height:540,time:7,region:0,size:1200,
  zone:{id:'vale',props:[source]}, screen:p=>({x:p.x-100,y:p.y-200}) };
const sample = (opts={}) => V.atmosphereMotes({...spec,...opts});
const original = sample()[0];
const shifted = sample({screen:p=>({x:p.x-170,y:p.y-180})})[0];
assert(Math.abs(shifted.x-original.x+70)<1e-8 && Math.abs(shifted.y-original.y-20)<1e-8);
for (const scale of [1.25,1.75]) {
  assert.deepEqual(sample({scale,screen:p=>({x:(p.x-100)*scale,y:(p.y-200)*scale})}), [original]);
}
source.x += 42;
assert.equal(sample()[0].x,original.x+42);
spec.zone.props.pop();
assert.equal(sample().length,0);
spec.zone.props.push(source);
source.x -= 42;
assert.deepEqual(sample(),[original]);
source.structure='torch';
assert.equal(sample({dungeon:true}).length,1);
assert.equal(sample({dungeon:true,size:300}).length,0);
const Rules = require('../src/prototype/rules');
Object.assign(source,{x:300,y:320}); // Inside only the entry, clear of overlapping halls.
const crypt = Rules.dungeonArchitecture.crypt.walkable;
const old = crypt[0].bounds;
try {
  const zone = {id:'crypt',props:[source]};
  assert.equal(sample({zone,dungeon:true}).length,1);
  crypt[0].bounds = [80,150,100,150];
  assert.equal(sample({zone,dungeon:true}).length,0,'follow a changed room boundary');
} finally { crypt[0].bounds = old; }
works[0].x += 600;
works[1].y += 600;
assert.equal(ash(nearbyMotion(1665,3240,2)).length,0);
assert.equal(ash(nearbyMotion(2265,3240,2)).length,4);
assert.equal(shimmer(nearbyMotion(2770,710,2)).length,0);
assert.equal(shimmer(nearbyMotion(2770,1310,2)).length,2);
console.log('PASS camera, zoom, relocated and removed scenery, revised floors, Crown roost and vents');

// Discover the actual roster. A room with no compatible source after a
// scenery revision requires review, even if generic rendering still passes.
const Campaign = require('../src/prototype/engine');
const campaign = new Campaign('normal','paladin',()=>.73);
const ids = [...Campaign.dungeonIds, ...Rules.supplyRooms.map(s=>s.id), ...Rules.sideDungeons.map(s=>s.id)];
for (const id of ids) {
  assert(campaign.enter(id));
  const zone = campaign.zone(), size = campaign.zoneSize();
  const layout = Rules.dungeonArchitecture[id] || Rules.treasuryArchitecture[id];
  const regions = layout?.walkable || [{bounds:[0,size,0,size]}];
  const screen = p => ({x:size+.76*(p.x-p.y), y:100+.27*(p.x+p.y)});
  let seen = 0;
  for (const time of [0,1.25,3,7.5,16]) {
    const list = V.atmosphereMotes({zone,size,screen,time,region:campaign.regionIndex(),
      width:2*size,height:size+100,dungeon:true});
    assert(list.length <= 16);
    for (const m of list) {
      seen++;
      const dx = (m.x-size)/.76, dy = (m.y-100)/.27;
      const x = (dy+dx)/2, y = (dy-dx)/2;
      assert(regions.some(({bounds:[a,b,c,d]})=>x>=a && x<=b && y>=c && y<=d),id);
      if (m.halo) {
        assert.equal(id,'side-vale-cellars');
        assert.equal(m.kind,'vapor');
        assert(x>0 && y>0 && x<size && y<size);
      }
    }
  }
  assert(seen>0, id+' needs review for compatible atmosphere sources');
}
console.log('PASS interior sources and containment across '+ids.length+' live layouts');

// A crowded canopy must not exhaust the budget before the nearest plant.
const close={id:'last-plant',structure:'wildflowers',x:780,y:690};
const plants=[...patch.zone.props,close];
const field=props=>V.atmosphereMotes({...patch,zone:{id:'vale',props},region:0,width:960,height:540,time:4});
const crowded=field(plants);
assert.equal(crowded.length,28);
assert.deepEqual(crowded[0],field([close])[0]);
assert.deepEqual(crowded,field([...plants].reverse()));

assert(campaign.enter('crown'));
const capital=campaign.zone(), beforeHeat=JSON.stringify(campaign.snapshot());
const heatView=(props,time=2)=>V.atmosphereMotes({zone:{id:'crown',props},region:4,
  width:960,height:540,screen:p=>({x:p.x-100,y:p.y-200}),time});
for(const structure of ['crown-foundry-yard-flue','thermal-flue','forge','crown-glass-kiln',
  'crown-ceramic-kiln','dark-brazier','warm-brazier','cookfire','field-kitchen','geothermal-heat-intake']){
  const source=capital.props.find(p=>p.structure===structure);
  assert(source,structure);
  const prop={...source,x:580,y:470};
  const types=new Set();
  let quiet=false;
  for(let i=0;i<40;i++){
    const traces=heatView([prop],i/4);
    if(!traces.length)quiet=true;
    const moved=heatView([{...prop,x:prop.x+90}],i/4);
    traces.forEach((m,j)=>{
      types.add(m.kind);
      assert(m.halo>=0 && m.halo<=1 && m.alpha>=0 && m.alpha<=1);
      assert(Math.abs(m.x-480)<55 && m.y<270);
      assert(Math.abs(moved[j].x-m.x-90)<1e-8);
      if(structure==='thermal-flue')assert(m.y<=270-28);
    });
  }
  if(structure==='geothermal-heat-intake')assert(quiet && types.has('vapor'));
  else if(structure.endsWith('flue'))assert.deepEqual([...types],['vapor']);
  else assert(types.has('ember'),structure);
  if(structure.endsWith('kiln')||structure==='forge')
    assert(types.has('vapor') && types.has('shimmer'));
}
assert.equal(heatView(Array.from({length:50},(_,i)=>({structure:'forge',id:'hot-'+i,x:410+i*6,y:470}))).length,28);
assert.deepEqual(heatView(['ash-patch','crown-ash-house','roost','heat-distribution-post']
  .map(structure=>({structure,x:580,y:470}))),[]);
assert.equal(JSON.stringify(campaign.snapshot()),beforeHeat);
// Isolate terrain so no props can hide a missing channel or fill a bridge.
for(const channel of [Rules.barriers[4],...Rules.terrain[4].filter(p=>p.kind==='lava')]){
  const [l,r,t,b]=channel.bounds||[channel.x1,channel.x2,channel.y1,channel.y2];
  const screen=p=>({x:p.x-(l+r)/2+160,y:p.y-t+100});
  for(const time of [0,1,5,13]){
    const opts={zone:{id:'crown',props:[]},region:4,size:3800,width:320,height:b-t+200,time,screen};
    const list=V.atmosphereMotes(opts);
    assert(list.length<=28 && list.some(m=>m.kind==='ember'));
    for(const m of list)for(const [a,z] of channel.gaps)
      assert(m.y+t-100<a-8 || m.y+t-100>z+8);
    assert.deepEqual(V.atmosphereMotes({...opts,optimized:true}),[]);
  }
}
console.log('PASS Crown embers, vapor, pressure pauses, all three channels and bridge clearance');

// Place the same anchored pollen just inside the field, with only its halo
// extending into the void. A larger map should admit it again.
{
  const plant={id:'edge-test',structure:'wildflowers',x:450,y:450};
  const view={width:960,height:540,region:0,time:3,screen:()=>({x:480,y:270}),
    zone:{id:'vale',props:[plant]}};
  const [m]=V.atmosphereMotes({...view,size:960});
  const dx=(m.x-480)/.76,dy=(m.y-270)/.27;
  plant.x=955-(dx+dy)/2;
  assert.equal(V.atmosphereMotes({...view,size:960}).length,0);
  assert.deepEqual(V.atmosphereMotes({...view,size:1200}),[m]);
}

// The working foundry is an entrance NPC, not a stationary scenery prop.
{
  const door={kind:'dungeon',id:'foundry',family:'side-crown-foundry',x:310,y:355};
  const zone={id:'crown',props:[],npcs:[door]};
  const sample=(scale=1)=>V.atmosphereMotes({zone,region:4,width:800,height:600,scale,
    time:2.3,screen:p=>({x:p.x*scale,y:p.y*scale})});
  const initial=sample();
  assert.equal(initial.length,12);
  assert(initial.every(m=>m.kind==='vapor' && m.y<door.y-112));
  assert.deepEqual(sample(2),initial);
  door.x+=40;
  const moved=sample();
  const xs=list=>list.map(m=>m.x).sort((a,b)=>a-b);
  assert(xs(moved).every((x,i)=>Math.abs(x-xs(initial)[i]-40)<1e-6));
  zone.npcs.length=0;
  assert.deepEqual(sample(),[]);
}
console.log('PASS Foundry stack exhaust follows the live entrance and zoom');

// Greenwood keeps the outdoor sky cycle and the indoor flame clock separate.
{
  const at = (zone,time,opts={})=>V.atmosphereMotes({width:960,height:540,region:0,
    size:1600,zone,time,screen:p=>({x:p.x-300,y:p.y-500}),...opts});
  const plant={id:'hedge',structure:'bush',x:800,y:800};
  const z={id:'vale',props:[plant]};
  const times=Array.from({length:80},(_,i)=>i/8);
  const day=at(z,3)[0];
  assert.equal(day.kind,'pollen');
  const insects=times.map(t=>at(z,t,{darkness:1})[0]);
  assert(insects.every(m=>m.kind==='firefly'));
  assert(insects.some(m=>!m.alpha) && insects.some(m=>m.alpha>.8));
  const gate={...plant,id:'entrance',structure:undefined,kind:'dungeon',family:'crypt'};
  const field={id:'vale',props:[],npcs:[gate]};
  const smoke=at(field,3);
  assert.equal(smoke.length,3);
  assert(smoke.every(m=>m.kind==='vapor' && m.x<450 && m.y<185));
  gate.x+=70;
  at(field,3).forEach((m,i)=>assert(Math.abs(m.x-smoke[i].x-70)<1e-7));
  field.npcs=[];
  assert.deepEqual(at(field,3),[]);
  field.props=[{...plant,greenwoodFacility:'mill',structure:'vale-working-mill'}];
  assert(at(field,3).length===5 && at(field,3).every(m=>m.kind==='spray' && m.x<450));
  const hearth={...plant,structure:'cellar-hearth'};
  const cooking=at({id:'side-vale-cellars',props:[hearth]},2,{dungeon:true});
  assert(cooking.some(m=>m.kind==='vapor'));
  assert(!at({id:'crypt',props:[hearth]},2,{dungeon:true}).some(m=>m.kind==='vapor'));
  const lights=[{...plant,kind:'fire',structure:'estate-hearth'},{kind:'carried-lantern'}];
  const glows=V.interiorFirelight(lights,0,2);
  assert.equal(glows.length,4);
  assert(glows.every(m=>m.alpha>0 && m.alpha<1));
  assert.deepEqual(glows.slice(2).map(m=>[m.x,m.y]),[[779,742],[821,742]]);
  assert.notEqual(glows[2].gain,glows[3].gain);
  assert(V.interiorFirelight(lights,1,null).every(m=>m.gain===1));
}

// Marches surface effects follow the current painted rooms. Use the real
// scenery so removed pool props cannot silently disable the two wet bays.
{
  const g=new Campaign('normal','paladin',()=>.73);
  g.skipTutorial();
  for(const [id,x,y,kinds] of [
    ['march',2030,3430,['ripple','reflection']],
    ['march',1050,1850,['ripple','insect']],
    ['march',1795,1630,['vapor','drop']],
    ['archive',460,460,['dust','drop','fold']],
    ['archive',480,1170,['ripple','reflection']],
    ['side-march-watchhouse',220,670,['ripple','gnat','reflection']],
    ['supply-march',230,620,['bubble','ripple','gnat','reflection']],
  ]) {
    if(g.zoneId!==id) assert(g.enter(id));
    const zone=g.zone(), before=JSON.stringify(g.snapshot());
    const screen=p=>({x:310+.76*(p.x-p.y-x+y),y:175+.27*(p.x+p.y-x-y)});
    const opts={zone,screen,size:g.zoneSize(),region:1,darkness:1,width:620,height:350,
      dungeon:g.isDungeon(),room:!!g.supplyRoom()};
    const seen=new Set();
    for(let tick=0;tick<96;tick++) {
      const time=tick/8;
      const list=V.atmosphereMotes({...opts,time});
      assert(list.length<=(id==='march'?28:16));
      assert.deepEqual(V.atmosphereMotes({...opts,time,optimized:true}),[]);
      for(const m of list) {
        if(m.alpha>.05 || m.halo>.05) seen.add(m.kind);
        if(y===3430 && m.kind==='reflection') {
          const dx=m.x-310,dy=m.y-175;
          assert(dx < -100 || dx > 180 || dy < -78,'avoid the ferry and canopy');
          if(m.rgb[0]===255) seen.add('quay');
        }
        if(m.kind==='ripple' || m.kind==='bubble') {
          const wx=x+((m.x-310)/.76+(m.y-175)/.27)/2;
          if(id==='side-march-watchhouse') assert(wx<466,'dry guardroom');
          if(id==='supply-march') assert(wx<461,'dry cache aisle');
        }
      }
    }
    if(y===3430) assert(seen.has('quay'));
    for(const k of kinds) assert(seen.has(k),id+' '+k);
    if(id==='supply-march' || id==='side-march-watchhouse') {
      const lamps=zone.props.filter(p=>p.structure==='torch');
      assert.equal(lamps.length,id==='supply-march'?5:4);
      for(const source of lamps) {
        const prop=V.atmosphereProp(source,id);
        const [light]=V.lightingFixtures(prop,{x:100,y:150},1.75,1);
        assert.equal(light.kind,'lantern');
        assert.equal(light.y,150-36*1.75);
        const pools=V.interiorFirelight([light],0,3);
        assert(pools.some(c=>c.alpha>0 && c.y===light.y));
        assert(pools.every(c=>Math.abs(c.gain-1)<=.115));
      }
    }
    assert.equal(JSON.stringify(g.snapshot()),before);
  }
}
console.log('PASS Marches wet bays, Archive, causeway, ferry, glass and source budgets');

// Isolate water sources so the full-map view cannot crowd out a distant pier.
{
  const {blocked,harbor}=Rules.marches;
  const zone={id:'march',npcs:[{...harbor.boat,harbor:true,icon:'⛵'}],
    props:require('../src/prototype/marches-layout').props.filter(p=>p.portArt==='quaylight')};
  const screen=p=>({x:2750+.76*(p.x-p.y),y:.27*(p.x+p.y)});
  const rings=new Set();
  for(let tick=0;tick<96;tick++) {
    const time=tick/8;
    const list=V.atmosphereMotes({zone,region:1,size:3600,screen,width:5500,height:2000,
      time,darkness:[0,.5,1][tick%3]});
    assert(list.length<=28);
    for(const m of list) {
      if(m.kind!=='ripple' && m.kind!=='reflection')continue;
      if(m.rgb[0]===255) assert(tick%3!==0,'no daytime quay reflection');
      const x=((m.x-2750)/.76+m.y/.27)/2, y=m.y/.27-x;
      if(m.kind==='ripple') rings.add(Math.round(x)+','+Math.round(y));
      for(let i=0;i<16;i++) {
        const a=m.r*m.stretch*Math.cos(i*Math.PI/8)/1.52, b=m.r*Math.sin(i*Math.PI/8)/.54;
        assert(blocked(x+a+b,y-a+b,0),'dry surface at '+x+','+y);
      }
    }
  }
  assert.equal(rings.size,11,'three open channels, six piers and both ends of the ferry');
  for(let time=0;time<600;time+=10) {
    const lines=V.terrainMotionLines(1,p=>p,null,time);
    assert(lines.length>0 && lines.length<=320);
    for(const {x1,y1,x2,y2} of lines) assert(blocked((x1+x2)/2,(y1+y2)/2,0));
  }
}
console.log('PASS Marches ring footprints, quay timing and full-map drift budget');
