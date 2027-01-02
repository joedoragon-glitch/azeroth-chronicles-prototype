'use strict';
const assert = require('node:assert/strict');
const C = require('../src/prototype/engine');
const P = require('../src/prototype/persistence');
const { shell } = require('./helpers/production-shell.cjs');

const key = P.saveKey('normal');
const first = key + '-unreadable-backup';
const latest = key + '-latest-unreadable-backup';
const checkpoint = P.checkpointKey('normal');
const broken = '  { "incomplete": "La última partida…",\r\n';
const other = new C('normal', 'ranger');
other.hero.tonicStock = -1;
const rejected = JSON.stringify(other.snapshot());
const imported = new C('normal', 'mage');
const data = new Map([[key, broken]]);
const storage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
const p = P.create({ storage, Campaign: C });
assert.equal(p.load('normal'), null);
const before = [];
assert.deepEqual(p.recoveryOptions('normal', before), []);
assert.equal(before[0].reason, 'JSON');
p.writeCandidate(imported);
assert.equal(data.get(first), broken);
data.set(key, rejected);
assert.equal(p.load('normal'), null);
p.writeCandidate(imported);
assert.equal(data.get(latest), rejected);
assert.equal(p.original('normal'), '');
const failures = [];
assert.equal(p.recoveryOptions('normal', failures).length, 1);
assert.deepEqual(failures.map(x => x.reason), ['Invalid preparation tonic stock', 'JSON']);
assert.deepEqual(p.originalCopies('developer'), []);

// A working primary must not hide any distinct valid alternative.
const alternatives = new Map(data);
for (const [i, k] of [first, latest, checkpoint].entries()) {
  imported.hero.gold = 151 + i;
  const snapshot = imported.snapshot();
  alternatives.set(k, JSON.stringify(k === checkpoint ? {version: 5, savedAt: 1, snapshot} : snapshot));
}
const inspector = P.create({storage: {getItem: k => alternatives.get(k)}, Campaign: C});
assert.deepEqual(inspector.recoveryOptions('normal').map(x => x.source),
  ['compatible', 'checkpoint', 'original', 'original']);

async function verify(language, failed, active = false) {
  const values = new Map(data);
  if (failed) values.set(key, broken);
  const app = shell(language, 'mage', { storage: values, stayOnTitle: !active });
  const es = language === 'es';
  const click = label => {
    const b = app.elements.get('modal-actions').children.find(x => x.textContent.startsWith(label));
    assert(b && !b.disabled, label);
    b.click();
  };
  // An old checkpoint would be rotated by an ordinary load.
  values.set(checkpoint, alternatives.get(checkpoint));
  const initial = new Map(values);
  const writes = [];
  for (const name of ['setItem', 'removeItem']) {
    const fn = app.scope.localStorage[name];
    app.scope.localStorage[name] = (k, ...rest) => {
      if (k.startsWith(key)) writes.push(k);
      return fn(k, ...rest);
    };
  }
  let download, blob;
  app.scope.URL.createObjectURL = b => { blob = b; return 'blob:test'; };
  const create = app.scope.document.createElement;
  app.scope.document.createElement = tag => tag === 'a'
    ? {click() { download = this.download; }} : create(tag);
  // Title access is normally disabled during gameplay. Force it only in this test.
  if (active) app.elements.get('title-saves').disabled = false;
  app.elements.get('title-saves').click();
  const recovery = es ? 'Intentar recuperar' : 'Try recovery';
  click(recovery);
  if (failed) {
    click(es ? 'Exportar partida original' : 'Export original save');
    assert.equal(download, 'Azeroth_Original_normal.json');
    assert.equal(await blob.text(), broken);
  }
  click(es ? 'Exportar el primer original' : 'Export first preserved original');
  assert.equal(download, 'Azeroth_Original_normal_first.json');
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()), Buffer.from(broken));
  click(es ? 'Exportar el último original' : 'Export latest preserved original');
  assert.equal(download, 'Azeroth_Original_normal_latest.json');
  assert.equal(await blob.text(), rejected);
  click(recovery);
  assert.match(app.elements.get('modal-description').textContent, /Invalid preparation tonic stock/);
  assert.deepEqual(writes, []);
  for (const [k,v] of initial) if (k.startsWith(key)) assert.equal(values.get(k), v);
}
(async () => {
  // Exercise the generic menu handler with an active game as a defensive check.
  await verify('en', false, true);
  for (const lang of ['en','es']) for (const failed of [false,true]) await verify(lang, failed);
  console.log('PASS original downloads before and after import, diagnostic reasons, four candidates, zero campaign writes');
})().catch(error => { console.error(error); process.exitCode = 1; });
