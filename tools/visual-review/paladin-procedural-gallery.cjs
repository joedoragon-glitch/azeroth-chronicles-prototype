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
  for (const variant of preview.variants)
    for (const zoom of [1, 1.5, 4])
      fs.writeFileSync(path.join(out, variant.id + '-' + zoom + 'x.png'), render(variant, zoom).toBuffer('image/png'));
}
module.exports = { render, gallery, preview };
if (require.main === module)
  gallery(path.resolve(process.argv[2] || 'test-results/paladin-procedural-gallery'));
