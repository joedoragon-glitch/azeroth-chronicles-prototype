'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { render, preview, gallery } = require('../tools/visual-review/ranger-procedural-gallery.cjs');
const source = fs.readFileSync(path.join(__dirname, '../src/prototype/visuals.js'), 'utf8');
const begin = source.indexOf('    function rangerHero() {');
const end = source.indexOf('\n\n    function hero(role)', begin);
assert(begin >= 0 && end > begin, 'approved art has its own isolated drawing owner');
const body = source.slice(begin, end).split('\n').map(line => line.slice(4)).join('\n');
assert.equal(crypto.createHash('sha256').update(body).digest('hex'), '1d51714c9448542b4f457bf321b4a9b7dd8006e0db2f6c26a36d632fb8a4d4d2', 'exact owner-approved prototype geometry and palette');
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
  assert.notDeepEqual(images[0],images[1],'existing crowned form remains distinct');
}
const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'ranger-gallery-'));
try { assert(fs.statSync(gallery(out)).size>1000); } finally { fs.rmSync(out,{recursive:true,force:true}); }
console.log('PASS approved Ranger code, native bounds, determinism and gallery');
