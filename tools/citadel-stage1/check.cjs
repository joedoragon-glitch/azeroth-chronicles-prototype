const assert = require('node:assert/strict');
const {g,z,points,point,walls,scale,windowClear} = require('./plan')(require('../../src/prototype/engine'));
function walk(from, to, bounds) {
  Object.assign(g.hero, point(points[from]));
  const goal = point(points[to]);
  const distance = p => Math.hypot(g.hero.x-p.x, g.hero.y-p.y);
  assert(!g.blocked(goal.x,goal.y), to);
  for (const p of g.route(g.hero,goal)) {
    for (let i=0; i<600 && distance(p)>.5; i++) {
      assert(g.move(g.hero,p,340,.016), from+' to '+to);
      if (bounds) {
        const [l,r,t,b] = bounds;
        const x=g.hero.x/scale, y=g.hero.y/scale;
        assert(x>=l && x<=r && y>=t && y<=b, from+' to '+to+' left the wing');
      }
    }
    assert(distance(p)<=.5, to);
  }
  assert(distance(goal)<=.5, to);
}
for (const key of Object.keys(points)) {
  walk('entry',key);
  walk(key,'entry');
}
// Constrain the walk to the relevant rooms and connecting passage.
for(const [key,bounds] of Object.entries({
  orrery:[1060,1700,185,855], ritual:[1375,1700,185,855],
  forge:[1375,1940,565,1470], command:[1000,1700,565,1510],
})) {
  walk('gallery',key,bounds);
  walk(key,'gallery',bounds);
}
// Detect props embedded in walls even when the prop itself blocks movement.
const fixtures=z.props;
z.props=[];
for(const p of fixtures) assert(!g.blocked(p.x,p.y),p.id);
z.props=fixtures;
for (const p of z.props.filter(p=>p.r)) assert(g.blocked(p.x,p.y),p.structure);
for (const w of walls) {
  const xAxis = w.axis==='x';
  const end = w.gaps[0]?.[0] ?? (xAxis?w.x2:w.y2);
  assert(g.blocked((w.x1+(xAxis?end:w.x2))/2,(w.y1+(xAxis?w.y2:end))/2),w.id);
}
assert(g.blocked(920*scale,1550*scale));
console.log('Walked all destinations both ways and checked solid props, partitions and void.');
// Partition envelopes can meet at corners, but must never share solid area.
for (const [i,a] of walls.entries()) for (const b of walls.slice(i+1)) {
  const dx=Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1);
  const dy=Math.min(a.y2,b.y2)-Math.max(a.y1,b.y1);
  assert(dx<=0 || dy<=0, a.id+' overlaps '+b.id);
}
for(const w of walls){
  const thickness=Math.min(w.x2-w.x1,w.y2-w.y1);
  assert.equal(thickness,w.id.startsWith('watch-')?24:18,w.id);
}
assert(!windowClear(2,190,1370),'barracks return');
assert(!windowClear(0,185,1354),'ritual return');
assert(windowClear(2,190,1260),'unobstructed western window');
// A standard body can now stand beside the kiln divider in the released strip.
assert(!g.blocked(1948*scale,1010*scale));
// Former command wall footprints must remain available to a standard body.
for(const [x,y] of [[1015,1180],[1180,1010],[1080,1495],[1495,1080]]){
  assert(!g.blocked(x*scale,y*scale),'command interior '+x+','+y);
}
