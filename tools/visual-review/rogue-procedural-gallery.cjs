'use strict';
// Current procedural art only. No registered assets, game state or player storage writes.
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas } = require('@napi-rs/canvas');
const Visuals = require('../../src/prototype/visuals.js');
const Sprites = require('../../src/prototype/sprites.js');
const manifest = require('../../assets/sprites/manifest.json');
const preview = require('../sprites/current-design-decisions.json').assets['hero:rogue'].proceduralPreview;

function render(variant, zoom = 1) {
  const canvas = createCanvas(100 * zoom, 90 * zoom);
  const ctx = canvas.getContext('2d');
  ctx.scale(zoom, zoom);
  Sprites.installManifest(manifest);
  if (Sprites.definitionFor(variant.entity, preview.region))
    throw Error('Rogue gallery requires current procedural representation');
  Visuals.draw(ctx, { ...variant.entity }, { x: 42, y: 60 }, preview.region);
  return canvas;
}
function gallery(out) {
  fs.mkdirSync(out, { recursive: true });
  const sheet = createCanvas(1280, 690);
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  preview.variants.forEach((v, i) => {
    const x = 20 + i * 630;
    const native = render(v);
    const enlarged = render(v, 6);
    fs.writeFileSync(path.join(out, v.id + '-1x.png'), native.toBuffer('image/png'));
    fs.writeFileSync(path.join(out, v.id + '-6x.png'), enlarged.toBuffer('image/png'));
    ctx.fillStyle = '#25312d';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(v.label + ' | 6x', x + 20, 36);
    ctx.fillStyle = '#c5d0bb';
    ctx.fillRect(x, 50, 600, 540);
    ctx.drawImage(enlarged, x, 50);
    ctx.fillStyle = '#c5d0bb';
    ctx.fillRect(x, 595, 100, 90);
    ctx.drawImage(native, x, 595);
    ctx.fillStyle = '#25312d';
    ctx.font = '17px sans-serif';
    ctx.fillText('1x original world units', x + 115, 637);
  });
  const target = path.join(out, 'rogue-current-gallery.png');
  fs.writeFileSync(target, sheet.toBuffer('image/png'));
  return target;
}
module.exports = { render, gallery, preview };
if (require.main === module) {
  console.log(gallery(process.argv[2] || path.resolve(__dirname, '../../test-results/rogue-procedural-gallery')));
}
