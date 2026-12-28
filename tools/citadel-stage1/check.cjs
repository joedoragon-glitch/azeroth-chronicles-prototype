const assert = require('node:assert/strict');
const {g,z,points,point,partitions} = require('./plan')(require('../../src/prototype/engine'));
function walk(from, to) {
  Object.assign(g.hero, point(points[from]));
  const goal = point(points[to]);
  const distance = p => Math.hypot(g.hero.x-p.x, g.hero.y-p.y);
  assert(!g.blocked(goal.x,goal.y), to);
  for (const p of g.route(g.hero,goal)) {
    for (let i=0; i<600 && distance(p)>.5; i++) {
      assert(g.move(g.hero,p,340,.016), from+' to '+to);
    }
    assert(distance(p)<=.5, to);
  }
  assert(distance(goal)<=.5, to);
}
for (const key of Object.keys(points)) {
  walk('entry',key);
  walk(key,'entry');
}
for (const p of z.props.filter(p=>p.r)) assert(g.blocked(p.x,p.y),p.structure);
for (const w of partitions) {
  const xAxis = w.axis==='x';
  const end = w.gaps[0]?.[0] ?? (xAxis?w.x2:w.y2);
  assert(g.blocked((w.x1+(xAxis?end:w.x2))/2,(w.y1+(xAxis?w.y2:end))/2),w.id);
}
assert(g.blocked(920,1550));
console.log('Walked all destinations both ways and checked solid props, partitions and void.');
