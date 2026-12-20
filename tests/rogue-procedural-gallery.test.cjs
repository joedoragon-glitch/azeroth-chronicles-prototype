'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { render, gallery, preview } = require('../tools/visual-review/rogue-procedural-gallery.cjs');
assert.deepEqual(preview.variants.map((v) => v.entity.crowned), [false, true]);
for (const zoom of [1, 6]) {
  const pixels = [];
  for (const variant of preview.variants) {
    const canvas = render(variant, zoom);
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const a = ctx.getImageData(0, 0, width, height).data;
    let minX = width, minY = height, maxX = -1, maxY = -1, count = 0;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (!a[(y * width + x) * 4 + 3]) continue;
      count++; minX = Math.min(x, minX); minY = Math.min(y, minY);
      maxX = Math.max(x, maxX); maxY = Math.max(y, maxY);
    }
    assert(count > 300 * zoom * zoom);
    assert(minX > 0 && minY > 0 && maxX < width - 1 && maxY < height - 1, 'unclipped body');
    assert(minX >= 18 * zoom && maxX <= 80 * zoom, 'native horizontal footprint');
    assert(maxY >= 74 * zoom && maxY <= 78 * zoom, 'original foot anchor');
    assert.deepEqual(canvas.toBuffer('image/png'), render(variant, zoom).toBuffer('image/png'));
    pixels.push(canvas.toBuffer('image/png'));
  }
  assert.notDeepEqual(pixels[0], pixels[1], 'both forms visually distinct');
}
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'rogue-gallery-'));
try {
  const output = gallery(temp);
  assert(fs.statSync(output).size > 1000);
  for (const v of preview.variants) for (const z of [1, 6])
    assert(fs.statSync(path.join(temp, v.id + '-' + z + 'x.png')).size > 100);
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
console.log('PASS Rogue source-backed gallery: both native and enlarged Canvas bodies, deterministic, bounded, no raster');
