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
  if (region === 1) continue; // Projected wetland artwork is checked below.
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

// Sample the actual baked junctions on the Greenwood road and both branches.
(async()=>{
  const M=require('../src/prototype/marches');
  await M.ready();
  const ctx=createCanvas(300,300).getContext('2d');
  for(const [x,y] of [[725,1190],[990,690],[475,1307]]){
    M.paint(ctx,()=>({x:150-.76*(x-y),y:150-.27*(x+y)}));
    for(let k=-10;k<=10;k++){
      const [r,g,b,a]=ctx.getImageData(150,150+k,1,1).data;
      assert(a===255&&r>130&&r>g&&g>b,'continuous marsh soil at '+x+','+y);
      assert(r-g<22&&r<175,"no golden rim across "+x+","+y+" at "+k);
    }
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
