'use strict';
// Owner-approved hard break. No migration or silent erasure.
const assert = require('node:assert/strict'),
  C = require('../src/prototype/engine'),
  P = require('../src/prototype/persistence');
const { shell } = require('./helpers/production-shell.cjs');
async function test() {
  const g = new C('normal', 'mage');
  assert.equal(g.s.version, 5);
  assert.equal(C.migrate, undefined);
  const snapshot = g.snapshot();
  for (const version of [undefined, 2, 3, 4, 6, '5'])
    assert.throws(() => C.restore({ ...snapshot, version }), /Unsupported/);
  const original = JSON.stringify({ ...snapshot, version: 4 });
  for (const language of ['en', 'es']) {
    const values = new Map([
      ['azeroth-v4-normal', original],
      ['azeroth-v4-developer-checkpoints-v1', 'old'],
      ['azeroth-chronicles-prototype-save-v2', 'v2'],
      ['azeroth-v4-unrelated', 'protected'],
    ]);
    const app = shell(language, 'mage', { storage: values, seedSave: false, stayOnTitle: true });
    const get = (id) => app.elements.get(id);
    assert(get('title-continue').disabled);
    assert.match(get('title-preview').textContent, /incompatib/i);
    get('title-saves').click();
    const cleanup = () =>
      get('modal-actions')
        .children.find((b) => /Free space|Liberar espacio/.test(b.textContent))
        .click();
    app.scope.confirm = () => false;
    cleanup();
    assert.equal(values.get('azeroth-v4-normal'), original);
    await get('import-file').onchange({
      target: { files: [{ size: original.length, text: async () => original }] },
    });
    assert.match(get('modal-description').textContent, /v5/);
    assert(!values.has(P.saveKey('normal')));
    const storage = app.scope.localStorage;
    const p = P.create({ storage, Campaign: C });
    assert.deepEqual(p.recoveryOptions('normal'), []);
    assert(p.save(g, {}));
    const primary = values.get(P.saveKey('normal'));
    assert.equal(values.get('azeroth-v4-normal'), original);
    assert.equal(P.create({ storage, Campaign: C, canWrite: () => false }).discardRetired(), false);
    app.scope.confirm = () => true;
    cleanup();
    assert.equal(values.get('azeroth-v4-unrelated'), 'protected');
    assert.equal(p.retiredKeys().length, 0);
    assert.equal(values.get(P.saveKey('normal')), primary);
    assert.equal(P.create({ storage, Campaign: C }).load('normal').hero.class, 'mage');
  }
  console.log(
    'PASS v5 fresh start, protected legacy files, bilingual rejection, explicit cleanup and restart',
  );
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
