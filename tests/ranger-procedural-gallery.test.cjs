'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { render, preview, gallery } = require('../tools/visual-review/ranger-procedural-gallery.cjs');
const source = fs.readFileSync(path.join(__dirname, '../src/prototype/visuals.js'), 'utf8');
const begin = source.indexOf('    function rangerHero(crowned = false) {');
const end = source.indexOf('\n\n    function hero(role)', begin);
assert(begin >= 0 && end > begin, 'approved art has its own isolated drawing owner');
const body = source.slice(begin, end).split('\n').map(line => line.slice(4)).join('\n');
assert.equal(crypto.createHash('sha256').update(body).digest('hex'), '354d8abdd6e55e457ad557f8a9a41d71268d6e555fb5cf8662b2037ea7b3787e', 'exact Chromium-rendered shared regular/crowned drawing');
assert(source.includes("if (role === 'ranger') return rangerHero(true);"), 'crowned dispatch shares the regular body');
assert(source.includes("if (role === 'ranger') return rangerHero();"), 'regular dispatch shares the same body');
assert.deepEqual(preview.variants.map(v => v.entity.crowned), [false,true]);
for (const zoom of [1, 1.5, 4]) {
  const images = preview.variants.map(variant => {
    const c = render(variant, zoom);
    const data = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let left=c.width,right=-1,top=c.height,bottom=-1;
    for(let y=0;y<c.height;y++) for(let x=0;x<c.width;x++) if(data[(y*c.width+x)*4+3]){
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    assert(left>0&&top>0&&right<c.width-1&&bottom<c.height-1,'unclipped hero');
    assert(bottom>=74*zoom&&bottom<=78*zoom,'native foot anchor');
    const png=c.toBuffer('image/png');
    assert.deepEqual(png,render(variant,zoom).toBuffer('image/png'));
    return png;
  });
  assert.notDeepEqual(images[0],images[1],'royal treatment remains visually distinct');
}
const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'ranger-gallery-'));
try { assert(fs.statSync(gallery(out)).size>1000); } finally { fs.rmSync(out,{recursive:true,force:true}); }
console.log('PASS approved Ranger code, native bounds, determinism and gallery');
