'use strict';
const assert = require('node:assert/strict');
const { render, preview } = require('../tools/visual-review/paladin-procedural-gallery.cjs');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../src/prototype/visuals.js'), 'utf8');
const body = source.slice(source.indexOf('function paladinHero('), source.indexOf('function protectedSmithBody('));
assert(!body.includes("humanoid("), 'no shared tan underarm');
assert(body.includes("const swordX = 15.8"), 'closer sword grip');
assert(!body.includes("line([[-8, -7], [8, -7]]"), 'no hard chest seam');
assert(!body.includes("#625743"), 'no mixed-material glove fingers');
assert.deepEqual(preview.variants.map(v => v.entity.crowned), [false, true]);
for (const zoom of [1, 1.5, 4]) {
  const images = preview.variants.map(variant => {
    const canvas = render(variant, zoom);
    const { width, height } = canvas;
    const data = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    let left = width, top = height, right = -1, bottom = -1;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        if (!data[(y * width + x) * 4 + 3]) continue;
        left = Math.min(left, x); top = Math.min(top, y);
        right = Math.max(right, x); bottom = Math.max(bottom, y);
      }
    assert(left > 0 && top > 0 && right < width - 1 && bottom < height - 1, 'unclipped procedural body');
    assert(bottom >= 74 * zoom && bottom <= 78 * zoom, 'existing foot anchor');
    const png = canvas.toBuffer('image/png');
    assert.deepEqual(png, render(variant, zoom).toBuffer('image/png'));
    return png;
  });
  assert.notDeepEqual(images[0], images[1]);
}
console.log('PASS native procedural Paladin/Emperor gallery, bounds and determinism');
