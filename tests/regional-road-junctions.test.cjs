'use strict';
const assert = require('node:assert/strict');
const { createCanvas } = require('@napi-rs/canvas');
const V = require('../src/prototype/visuals.js');

// Cross each painted junction from the through road into the branch.
// No outline, transparent gap or kerb may interrupt either surface.
for (let region = 0; region < 5; region++) {
  const ctx = createCanvas(320, 210).getContext('2d');
  const through = [{x:10,y:90},{x:310,y:90}];
  const branch = x => [{x,y:90},{x,y:200}];
  const roads = [through, branch(100)];
  if (region === 1) roads.reverse();
  if (region === 2 || region === 4) roads.splice(1,0,[]);
  const foot = [branch(220)];
  const original = JSON.stringify([roads,foot]);
  assert.equal(V.roads(ctx,roads,p=>p,region,null,null,foot,['cart','farm']),true);
  assert.equal(JSON.stringify([roads,foot]),original);
  const pixel = (x,y) => ctx.getImageData(x,y,1,1).data;
  for (const x of [100,220]) {
    const a = pixel(x,90), b = pixel(x,178);
    for (let y=90; y<=178; y++) {
      const p = pixel(x,y);
      assert.equal(p[3],255);
      assert(p.every((v,i)=>v>=Math.min(a[i],b[i])-1 && v<=Math.max(a[i],b[i])+1),
        'crosswise edge in region '+region+' at '+x+','+y);
    }
  }
}
