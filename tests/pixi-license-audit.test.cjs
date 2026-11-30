'use strict';
const assert = require('node:assert/strict');
const { bundledPaths, exactPackage, assertNotice } = require('../scripts/pixi-license-audit.cjs');
const paths = bundledPaths([
  '../src/index.ts',
  '../node_modules/@pixi/colord/index.mjs',
  '../node_modules/eventemitter3/index.js',
  '../node_modules/eventemitter3/index.mjs',
]);
assert.deepEqual([...paths], [
  ['@pixi/colord', 'node_modules/@pixi/colord'],
  ['eventemitter3', 'node_modules/eventemitter3'],
]);
const lock = { packages: {
  'node_modules/eventemitter3': { version: '5.0.1', integrity: 'root-integrity' },
  'node_modules/other/node_modules/eventemitter3': { version: '4.0.7', integrity: 'nested-integrity' },
} };
assert.deepEqual(exactPackage(lock, 'eventemitter3', paths.get('eventemitter3')),
  { spec: 'eventemitter3@5.0.1', integrity: 'root-integrity' });
assert.throws(() => exactPackage(lock, 'missing', 'node_modules/missing'), /Missing exact lock path/);
assert.throws(() => bundledPaths(['../src/index.ts']), /lacks identifiable/);
assert.throws(() => bundledPaths([
  '../node_modules/eventemitter3/index.js',
  '../node_modules/other/node_modules/eventemitter3/index.js',
]), /Multiple bundle paths/);
assertNotice('Heading\nExact license\n', 'fixture', 'Exact license\n');
assert.throws(() => assertNotice('other text', 'fixture', 'Exact license'), /missing exact license/);
assert.throws(() => assertNotice('other text', 'fixture', ''), /missing exact license/);
console.log('PASS bundled source paths, exact lock resolution and fail-closed notice checks');
