'use strict';
// Read-only audit: no package installation, executable dependency scripts, or deploy.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');
const { validate, version, url, target } = require('./vendor-pixi.cjs');
async function json(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw Error(url + ': ' + res.status);
  return res.json();
}
async function main() {
  const bytes = fs.readFileSync(target);
  console.log('Pinned distribution SHA256:', validate(bytes));
  const code = bytes.toString('utf8');
  const comments = [...code.matchAll(/\/\*[\s\S]*?\*\//g)].map(m => m[0])
    .filter(c => /@license|copyright|permission is hereby|SPDX|@preserve/i.test(c));
  console.log('Embedded legal comments:', JSON.stringify(comments));
  const map = await json(url + '.map');
  const lock = await json('https://raw.githubusercontent.com/pixijs/pixijs/v' + version + '/package-lock.json');
  const names = new Set();
  for (const source of map.sources) {
    const p = source.split('node_modules/').at(-1);
    if (p === source) continue;
    const match = p.match(/^(@[^/]+\/[^/]+|[^/]+)/);
    if (!match) throw Error('Unclassified dependency source: ' + source);
    names.add(match[1]);
  }
  if (!names.size) throw Error('Source map lacks identifiable bundled dependency paths');
  console.log('Bundled package names:', JSON.stringify([...names].sort()));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pixi-license-'));
  try {
    for (const name of [...names].sort()) {
      const candidates = Object.entries(lock.packages).filter(([p]) =>
        p === 'node_modules/' + name || p.endsWith('/node_modules/' + name));
      const versions = [...new Set(candidates.map(([, v]) => v.version))];
      if (versions.length !== 1) throw Error('Ambiguous or missing pinned version for ' + name + ': ' + versions);
      const spec = name + '@' + versions[0];
      const packed = JSON.parse(cp.execFileSync('npm', ['pack', '--ignore-scripts', '--json', spec], { cwd: tmp, encoding: 'utf8', timeout: 30000 }))[0];
      const archive = path.join(tmp, packed.filename);
      const pkg = JSON.parse(cp.execFileSync('tar', ['-xOf', archive, 'package/package.json'], { encoding: 'utf8' }));
      const files = cp.execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' }).split('\n')
        .filter(p => /^package\/(?:licen[cs]e|copying|notice|copyright)(?:[.\-_].*)?$/i.test(p));
      console.log('PACKAGE', spec, 'license', JSON.stringify(pkg.license), 'integrity', packed.integrity, 'notice files', JSON.stringify(files));
      if (!files.length) {
        if (spec !== '@pixi/colord@2.9.6') throw Error('No packaged license text for ' + spec);
        const gitHead = JSON.parse(cp.execFileSync('npm', ['view', spec, 'gitHead', '--json'], { encoding: 'utf8', timeout: 30000 }));
        if (!/^[a-f0-9]{40}$/.test(gitHead)) throw Error('Missing npm release gitHead');
        const licenseUrl = 'https://raw.githubusercontent.com/pixijs/colord/' + gitHead + '/LICENSE.md';
        const response = await fetch(licenseUrl, { signal: AbortSignal.timeout(30000) });
        if (!response.ok) throw Error('Colord exact upstream license unavailable: ' + licenseUrl);
        console.log('BEGIN LICENSE', spec, licenseUrl);
        console.log(await response.text());
        console.log('END LICENSE', spec, licenseUrl);
      }
      for (const file of files) {
        console.log('BEGIN LICENSE', spec, file);
        console.log(cp.execFileSync('tar', ['-xOf', archive, file], { encoding: 'utf8' }));
        console.log('END LICENSE', spec, file);
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
