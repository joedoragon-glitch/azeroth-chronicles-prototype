'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
const Visuals = require('../../src/prototype/visuals.js');
const Sprites = require('../../src/prototype/sprites.js');
const preview = require('../sprites/current-design-decisions.json').assets['hero:paladin'].proceduralPreview;
const manifest = require('../../assets/sprites/manifest.json');

function render(variant, zoom = 1) {
  const canvas = createCanvas(100 * zoom, 90 * zoom);
  const ctx = canvas.getContext('2d');
  ctx.scale(zoom, zoom);
  Sprites.installManifest(manifest);
  if (Sprites.definitionFor(variant.entity, preview.region))
    throw Error('Paladin gallery must use procedural art');
  Visuals.draw(ctx, { ...variant.entity }, { x: 42, y: 60 }, preview.region);
  return canvas;
}

function gallery(out) {
  fs.mkdirSync(out, { recursive: true });
  const sheet = createCanvas(1040, 510);
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  preview.variants.forEach((variant, i) => {
    for (const zoom of [1, 1.5, 4])
      fs.writeFileSync(path.join(out, variant.id + '-' + zoom + 'x.png'), render(variant, zoom).toBuffer('image/png'));
    const x = 20 + i * 520;
    ctx.fillStyle = '#25312d';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(variant.label + ' | 4x', x, 32);
    ctx.fillStyle = '#c5d0bb';
    ctx.fillRect(x, 45, 400, 360);
    ctx.drawImage(render(variant, 4), x, 45);
    ctx.fillRect(x, 415, 100, 90);
    ctx.drawImage(render(variant), x, 415);
    ctx.fillStyle = '#25312d';
    ctx.font = '17px sans-serif';
    ctx.fillText('1x original world units', x + 115, 460);
  });
  const target = path.join(out, 'paladin-current-gallery.png');
  fs.writeFileSync(target, sheet.toBuffer('image/png'));
  return target;
}
module.exports = { render, gallery, preview };
if (require.main === module)
  console.log(gallery(path.resolve(process.argv[2] || 'test-results/paladin-procedural-gallery')));
