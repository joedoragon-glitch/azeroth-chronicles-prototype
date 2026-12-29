'use strict';
const assert = require('node:assert/strict');
const Campaign = require('../src/prototype/engine');
const V = require('../src/prototype/visuals');
const g = new Campaign('normal', 'paladin', () => .73);
for (const id of ['citadel','abyss','mine']) {
  assert(g.enter(id));
  const zone = g.zone(), layout = Campaign.rules.dungeonArchitecture[id];
  const before = JSON.stringify(g.snapshot()), seen = new Set();
  const opts = {zone, size:g.zoneSize(), dungeon:true, region:g.regionIndex(), width:640, height:380};
  // Isolate one real source at a time so the viewport cap cannot mask an error.
  for (const p of V.atmosphereScenery(zone)) {
    const screen = q => q.id === p.id ? {x:320,y:190} : {x:-200,y:-200};
    for (let step=0; step<72; step++) {
      for (const m of V.atmosphereMotes({...opts, screen, time:step/4})) {
        const a=(m.x-320)/.76, b=(m.y-190)/.27;
        const x=p.x+(a+b)/2, y=p.y+(b-a)/2;
        if (layout.contains) {
          assert(layout.contains(x,y),p.id+' crossed the canyon edge');
          assert.equal(layout.below({x,y}),layout.below(p),'crossed the cliff lip');
        } else {
          assert(layout.walkable.some(({bounds:[l,r,t,u]})=>x>=l&&x<=r&&y>=t&&y<=u));
        }
        if (p.structure === 'citadel-forge-bay') assert(m.x < 305, 'heat belongs over the hearth');
        seen.add(p.structure);
      }
    }
  }
  const expected = {
    citadel:['citadel-muster','citadel-forge-bay','crown-glass-kiln'],
    abyss:['hurricane-lantern','royal-launch-platform','royal-flight-standard'],
    mine:['ore-cart','ore-sorting-bay','forge','wing-stall','mine-supports'],
  };
  for (const kind of expected[id]) assert(seen.has(kind),id+' missing '+kind);
  if (id === 'mine') {
    assert(!seen.has('wing-bunks'));
    // A late-listed support was starved by eight earlier props across the room.
    for (const a of V.riderScenery.filter(p=>p.structure==='mine-supports')) {
      const screen=p=>({x:660+.76*(p.x-p.y-a.x+a.y),y:385+.27*(p.x+p.y-a.x-a.y)});
      let active=0;
      for(let step=0;step<36;step++){
        const view={...opts,width:1320,height:770,time:step/2,screen};
        const [dust]=V.atmosphereMotes({...view,screen:p=>p===a?screen(p):{x:-999,y:0}});
        if(!dust) continue;
        active++;
        const full=V.atmosphereMotes(view);
        assert(full.length<=16);
        assert(full.some(m=>m.x===dust.x&&m.y===dust.y),'centered support lost to distant props');
        assert.deepEqual(full,V.atmosphereMotes({...view,zone:{...zone,props:[...zone.props].reverse()}}));
      }
      assert(active);
    }
    assert(!zone.props.some(p=>p.structure==='wing-stall'));
    for (const kind of ['wing-stall','mine-supports']) {
      const p=V.riderScenery.find(q=>q.structure===kind);
      const screen=q=>q===p?{x:320,y:190}:{x:-200,y:-200};
      assert(Array.from({length:36},(_,time)=>V.atmosphereMotes({...opts,screen,time})).some(a=>a.length));
    }
  }
  if (id === 'abyss') {
    const hole={x:100,y:100};
    assert(!layout.contains(hole.x,hole.y));
    const props=[{...hole,id:'test',structure:'hurricane-lantern'}];
    assert.equal(V.atmosphereMotes({...opts,zone:{id,props},screen:()=>({x:320,y:190})}).length,0);
  }
  assert.equal(JSON.stringify(g.snapshot()),before);
  console.log('PASS',id,[...seen].join(', '));
}
