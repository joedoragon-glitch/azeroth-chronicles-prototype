'use strict';
const fs = require('node:fs'),
  path = require('node:path');
const repo = path.resolve(__dirname, '../..');
if (!process.argv[2]) throw Error('Specify a new preview directory outside the checkout');
const out = path.resolve(process.argv[2]);
if (!path.relative(repo, out).startsWith('..' + path.sep)) throw Error('Choose a sibling of the checkout');
fs.mkdirSync(out);
for (const file of [
  'index.html',
  'manifest.webmanifest',
  'assets',
  'styles',
  'icons',
  'src',
  'tools/webgl-pilot',
  'tools/entrances/verify.cjs',
]) {
  fs.cpSync(path.join(repo, file), path.join(out, file), { recursive: true });
}
const src = path.join(out, 'src/prototype');
const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');
function patch(file, changes) {
  const target = path.join(src, file);
  let code = fs.readFileSync(target, 'utf8');
  for (const [before, after] of changes) {
    if (code.split(before).length !== 2)
      throw Error('Review changed marker in ' + file + ' ' + before.slice(0, 50));
    code = code.replace(before, () => after);
  }
  fs.writeFileSync(target, code);
}
patch('world.js', [
  ['  function finishOutdoor(z, game) {', read('sites.js') + '\n  function finishOutdoor(z, game) {'],
  ['    placeExteriorPosts(z, game);', '    placeExteriorPosts(z, game);\n    exteriorDistrict(z,game);'],
]);
patch('data.js', [['at (2400, 1100)', 'on the northern approach']]);
patch('visuals.js', [
  [
    '  function drawYardRoof(c,e,p,...args){',
    read('facades.js') +
      '\n  function drawYardRoof(c,e,p,...args){\n    if(e.kind==="dungeon" && exteriorPortrait(c,e,p,args))return;',
  ],
  [
    '  function height(e) {',
    '  function height(e) {\n    if(e.kind==="dungeon" && exteriorHeights[e.family])return exteriorHeights[e.family];',
  ],
]);
patch('renderer.js', [
  [
    "      if (e.family === 'side-crown-foundry' && e.kind === 'dungeon') return 170;",
    '      if(e.kind==="dungeon")return PrototypeVisuals.height(e);',
  ],
]);
// When an older save resumes inside a relocated dungeon, the field still has
// its previous coordinates until enter() has finished setting up the region.
patch('engine.js', [
  [
    'x: entrance.x + 45, y: entrance.y + 35 });',
    'x: entrance.x + 45, y: entrance.y + 35, relocatedExit: this.zoneId });',
  ],
  [
    'x: entrance.x + 35, y: entrance.y + 40 });',
    'x: entrance.x + 35, y: entrance.y + 40, relocatedExit: this.zoneId });',
  ],
  [
    '      const landing = transport',
    `      const moved = ['citadel','supply-highlands'].includes(arrival?.relocatedExit)
        ? this.zone().npcs.find(n=>n.kind==='dungeon' && n.family===arrival.relocatedExit) : null;
      const landing = moved ? {x:moved.x+(moved.treasury?35:45),y:moved.y+(moved.treasury?40:35)} : transport`,
  ],
]);
