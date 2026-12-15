'use strict';
const assert = require('node:assert/strict');
const { render, preview, gallery } = require('../tools/visual-review/ranger-procedural-gallery.cjs');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
assert.deepEqual(preview.variants.map(v => v.entity.crowned), [false, true]);
for (const zoom of [1, 1.5, 4]) {
  const images = preview.variants.map(variant => {
    const canvas = render(variant, zoom);
    const {width, height} = canvas;
    const data = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    let left = width, top = height, right = -1, bottom = -1;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (!data[(y * width + x) * 4 + 3]) continue;
      left = Math.min(left, x); top = Math.min(top, y);
      right = Math.max(right, x); bottom = Math.max(bottom, y);
    }
    assert(left > 0 && top > 0 && right < width - 1 && bottom < height - 1, 'unclipped procedural body');
    assert(bottom >= 73 * zoom && bottom <= 78 * zoom, 'existing foot anchor');
    const png = canvas.toBuffer('image/png');
    assert.deepEqual(png, render(variant, zoom).toBuffer('image/png'));
    return png;
  });
  assert.notDeepEqual(images[0], images[1], 'distinct regular and crowned art');
}
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ranger-gallery-'));
try {
  assert(fs.statSync(gallery(out)).size > 1000);
  for (const v of preview.variants) assert(fs.statSync(path.join(out, v.id + '-1x.png')).size > 100);
} finally { fs.rmSync(out, {recursive:true,force:true}); }
console.log('PASS native procedural Ranger/crowned art, bounds, deterministic output and source gallery');
