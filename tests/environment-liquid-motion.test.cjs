'use strict';
// #708 V-04: preserve the native water/lava temporal contract without forcing
// Pixi to repaint its full, deliberately cached terrain every animation frame.
const assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
const Campaign=require('../src/prototype/engine.js');
const Visuals=require('../src/prototype/visuals.js');
const Rules=Campaign.rules;
assert.equal(typeof Visuals.terrainMotionLines,'function');
for(const region of [1,2,3,4]) {
  const b=Rules.barriers[region];
  assert.equal(b.kind,region===4?'lava':region===3?'ravine':'water');
  const y=(b.bounds[2]+b.bounds[3])/2,
    banks=Rules.channelBanks(region,y),
    mid={x:(banks[0]+banks[1])/2,y},
    width=520,height=380;
  const project=p=>({x:width/2+(p.x-mid.x)*0.76-(p.y-mid.y)*0.76,
    y:height/2+(p.x-mid.x)*0.27+(p.y-mid.y)*0.27});
  const rect={width,height};
  const capture=(time,omit=false)=>{
    const c=createCanvas(width,height),ctx=c.getContext('2d');
    Visuals.terrain(ctx,project,region,Campaign.data.regions[region].size,
      null,rect,[],time,omit);
    return Buffer.from(ctx.getImageData(0,0,width,height).data);
  };
  const orig0=capture(0),orig3=capture(3),baked0=capture(0,true),baked3=capture(3,true);
  assert(!orig0.equals(orig3),'Original Canvas '+b.kind+' should move at fixed camera');
  assert(baked0.equals(baked3),'Only original moving highlights may be omitted from cached '+b.kind);
  assert(!orig0.equals(baked0),'Pixi static background must exclude the moved strokes');
  const lines0=Visuals.terrainMotionLines(region,project,rect,0),
    lines3=Visuals.terrainMotionLines(region,project,rect,3),
    stable=Visuals.terrainMotionLines(region,project,rect,0);
  assert(lines0.length>0&&lines0.length<=320,'Expected bounded authored '+b.kind+' stroke count');
  assert.deepEqual(lines0,stable,'Same phase and camera must produce deterministic strokes');
  assert.notDeepEqual(lines0,lines3,'Living strokes must change without camera movement');
  for(const line of lines0) {
    if (line.kind === 'reflection') {
      assert([line.x,line.y,line.angle,line.rx,line.ry,line.alpha].every(Number.isFinite));
      assert(line.rx > line.ry && line.alpha >= 0 && line.alpha <= .24);
      continue;
    }
    if (line.kind === 'current') {
      assert.equal(line.points.length,14);
      assert(line.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
      assert(line.alpha>0 && line.alpha<=1);
      continue;
    }
    if (line.kind === 'filament') {
      assert.equal(line.points.length,14);
      assert(line.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
      assert(line.age>=0 && line.age<1);
      continue;
    }
    assert([line.x1,line.y1,line.x2,line.y2,line.width].every(Number.isFinite));
    assert(line.width>0&&/^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.test(line.color));
    assert(Math.min(line.x1,line.x2)<=width+30&&Math.max(line.x1,line.x2)>=-30);
  }
  console.log('PASS V-04 '+b.kind+': native Canvas animated, Pixi backing static, bounded live highlights ('+
    lines0.length+' strokes)');
}
const game=new Campaign('normal','paladin',()=>.73);
const saved=JSON.stringify(game.s);
Visuals.terrainMotionLines(1,p=>({x:p.x,y:p.y}),{width:500,height:400},1);
assert.equal(JSON.stringify(game.s),saved,'Liquid presentation must never change game saves');
assert.deepEqual(Visuals.terrainMotionLines(-1,p=>p,{width:10,height:10},0),[]);
console.log('PASS issue #708 no simulation or save mutation from liquid motion');

const frame = (region,t) => Visuals.terrainMotionLines(region,p=>p,{width:4000,height:4000},t);
for (const time of [0, 1.5, 3, 7.9, 52]) {
  for (const region of [0,1,2,3]) {
    const water = frame(region,time);
    assert(water.length > 10 && water.length <= 320);
    const harbor = Rules.harbors[region === 1 ? 'march' : 'highlands'];
    let coast = 0, river = 0;
    for (const {kind,x,y,points,bands,alpha} of water) {
      if (kind === 'current') {

        assert.equal(points.length,14);
        if(region===0) assert.equal(bands[1][3],'#c1e7d9');
        assert(alpha>0 && alpha<1);
        for(const p of points) {
          if(region===1 && p.x<=1120) {
            const bank=Rules.drainageBanks(p.x);
            assert(Math.abs(p.y-bank.y)<bank.width);
            continue;
          }
          const [l,r]=Rules.channelBanks(region,p.y);
          assert(p.x>l && p.x<r);
          assert(!Rules.barriers[region].gaps.some(([lo,hi])=>p.y>=lo && p.y<=hi));
        }
        river++;
        continue;
      }
      assert.equal(kind,'reflection');
      if (region===3) { assert(x>2600,"quiet rain pools"); continue; }
      if (region && Rules.harborWaterBlocked(harbor.water,x,y)) {
        assert(Math.hypot(harbor.boat.x-x,harbor.boat.y-y) >= 115);
        coast++;
        continue;
      }
      if (region === 0) {
        assert(Math.hypot(x-900,y-1260)<100,'only the pond gets soft reflections');
        continue;
      }
      if (region === 1 && Rules.terrain[1].some(p=>p.r && Math.hypot(x-p.x,y-p.y)<p.r)) continue;
      if (region === 1 && (x <= 1120 || y < 1450 || y > 2070)) continue;
      const [left,right] = Rules.channelBanks(region,y);
      assert(x>left && x<right, JSON.stringify({region,x,y}));
      assert(!Rules.barriers[region].gaps.some(([lo,hi])=>y>=lo && y<=hi));
      river++;
    }
    if (region===1||region===2) assert(coast>5);
    assert(river>2);
  }
  assert(frame(3,time).some(p=>p.kind==='current'),'river through the Frontier ravine');
  const lava=frame(4,time).filter(p=>p.kind==='filament');
  assert(lava.length>20);
  for (const {points} of lava) for (const {x,y} of points) {
    const channel=Rules.terrain[4].find(p=>p.kind==='lava'&&x>p.x1&&x<p.x2);
    const [l,r]=channel?[channel.x1,channel.x2]:Rules.channelBanks(4,y);
    assert(x>l && x<r);
    assert(!(channel||Rules.barriers[4]).gaps.some(([lo,hi])=>y>=lo&&y<=hi));
  }
}
const pond = t => frame(0,t).filter(p=>p.x<1200);
assert.equal(pond(0).length,0);
assert(pond(4).length>0);
assert.equal(pond(7).length,0);
for(const lake of Rules.terrain[1].filter(p=>p.kind==='water')) {
  assert(frame(1,12-lake.x/180).some(p=>Math.hypot(p.x-lake.x,p.y-lake.y)<lake.r));
}

// Local heat survives the outdoor night grade on all three molten runs.
const field = {width:4000,height:4000};
assert.deepEqual(Visuals.lavaGlows(p=>p,field,0),[]);
const channels = [Rules.barriers[4], ...Rules.terrain[4].filter(p=>p.kind==='lava')];
const lit = new Set();
for (const {x,y,alpha} of Visuals.lavaGlows(p=>p,field,1)) {
  const channel = channels.find(c=>c.kind==='lava' && x>c.x1 && x<c.x2) || channels[0];
  const [a,b] = channel.bounds ? Rules.channelBanks(4,y) : [channel.x1,channel.x2];
  assert(x>a && x<b && alpha>0 && alpha<1);
  assert(!channel.gaps.some(([lo,hi])=>y>lo-28 && y<hi+28));
  lit.add(channel);
}
assert.equal(lit.size,3);
