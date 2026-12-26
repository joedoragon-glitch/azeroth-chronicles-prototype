'use strict';
// Owner-approved hard break. Only known pre-v5 campaign keys are retired.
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
  const audio = { music: 0.22, effects: 0.6 };
  const retired = [
    'azeroth-chronicles-prototype-save-v2',
    'azeroth-v2-original-backup',
    'azeroth-active-play-recovery-v1',
  ];
  for (const mode of ['normal', 'nightmare', 'developer', 'arena']) {
    retired.push('azeroth-external-backup-advice-v1-' + mode);
    for (const suffix of ['', '-checkpoints-v1', '-unreadable-backup', '-latest-unreadable-backup'])
      retired.push('azeroth-v4-' + mode + suffix);
  }
  function seed() {
    return new Map([
      ...retired.map((k) => [k, 'old']),
      [
        'azeroth-v4-profile',
        JSON.stringify({ audio, nightmareUnlocked: true, activeMode: 'nightmare' }),
      ],
      ['azeroth-v4-unrelated', 'protected'],
      ['azeroth-graphics-v1', 'pixi'],
    ]);
  }
  const marker = 'azeroth-v5-transition';
  const options = (storage) => ({ storage, seedSave: false, stayOnTitle: true });
  for (const language of ['en', 'es']) {
    const values = seed();
    const app = shell(language, 'mage', options(values));
    const get = (id) => app.elements.get(id);
    assert(get('title-continue').disabled);
    assert.equal(get('title-save-transition').hidden, false);
    assert.equal(
      get('title-save-transition-heading').textContent,
      language === 'es' ? 'Nuevo sistema de guardado' : 'New save system',
    );
    assert(
      get('title-save-transition-text').textContent.includes(
        language === 'es' ? 'Empieza una nueva aventura.' : 'Start a new adventure.',
      ),
    );
    for (const key of [...retired, 'azeroth-v4-profile']) assert(!values.has(key), key);
    assert.equal(values.get('azeroth-display-language-v1'), language);
    assert.equal(values.get('azeroth-graphics-v1'), 'pixi');
    assert.equal(values.get('azeroth-v4-unrelated'), 'protected');
    assert.deepEqual(JSON.parse(values.get(P.profileKey)), { audio });
    assert.equal(values.get(marker), 'done');
    get('title-saves').click();
    assert(
      !get('modal-actions').children.some((b) => /Free space|Liberar espacio/.test(b.textContent)),
    );
    await get('import-file').onchange({
      target: { files: [{ size: original.length, text: async () => original }] },
    });
    assert.match(get('modal-description').textContent, /v5/);
    assert(!values.has(P.saveKey('normal')));
    const p = P.create({ storage: app.scope.localStorage, Campaign: C });
    assert.deepEqual(p.recoveryOptions('normal'), []);
    assert(p.save(g, { audio }));
    const primary = values.get(P.saveKey('normal'));
    const next = shell(language, 'mage', options(values));
    assert(next.elements.get('title-save-transition').hidden);
    assert.equal(values.get(P.saveKey('normal')), primary);
    assert.equal(next.scope.Prototype.game.hero.class, 'mage');
  }
  // Writer ownership can arrive after the title and update gate.
  const mixed = seed();
  mixed.set(P.profileKey, JSON.stringify({ activeMode: 'normal', audio: { music: 0.7 } }));
  mixed.set(P.saveKey('normal'), JSON.stringify(C.storageSnapshot(g.snapshot())));
  mixed.set(
    P.checkpointKey('normal'),
    JSON.stringify({
      version: 5,
      savedAt: Date.now(),
      snapshot: JSON.parse(mixed.get(P.saveKey('normal'))),
    }),
  );
  const protectedEntries = [...mixed].filter(([k]) => k.startsWith('azeroth-v5-'));
  let acquire;
  const delayed = shell('es', 'mage', {
    ...options(mixed),
    navigator: {
      locks: {
        request(_key, _opts, cb) {
          acquire = cb;
        },
      },
    },
  });
  assert(mixed.has(retired[0]));
  acquire({});
  await new Promise((resolve) => setImmediate(resolve));
  assert(!mixed.has(retired[0]));
  assert.match(delayed.elements.get('title-save-transition-text').textContent, /siguen intactas/);
  for (const [k, v] of protectedEntries) assert.equal(mixed.get(k), v);
  const fresh = shell('en', 'mage', options(new Map()));
  assert(fresh.elements.get('title-save-transition').hidden);
  for (const failure of ['quota', 'interrupt', 'profile']) {
    const values = seed();
    let fail = true;
    const storage = {
      getItem: (k) => values.get(k),
      setItem(k, v) {
        if (
          fail &&
          ((failure === 'quota' && k === marker) || (failure === 'profile' && k === P.profileKey))
        ) {
          fail = false;
          throw Error(failure);
        }
        values.set(k, v);
      },
      removeItem(k) {
        if (fail && failure === 'interrupt' && k === retired[1]) {
          fail = false;
          throw Error(failure);
        }
        values.delete(k);
      },
    };
    const start = () => P.create({ storage, Campaign: C });
    assert.equal(P.create({ storage, Campaign: C, canWrite: () => false }).transitionToV5(), null);
    assert(values.has(retired[0]));
    assert.deepEqual(start().loadProfile({ activeMode: 'normal' }), {
      activeMode: 'normal',
      audio,
    });
    assert.equal(start().transitionToV5(), failure === 'quota' ? 'notice' : 'retry');
    if (failure === 'profile') assert(values.has('azeroth-v4-profile'));
    assert.equal(start().transitionToV5(), 'notice');
    assert.deepEqual(JSON.parse(values.get(P.profileKey)), { audio });
    start().acknowledgeTransition();
    values.set(retired[0], 'created after transition');
    assert.equal(start().transitionToV5(), 'done');
    assert.equal(values.get(retired[0]), 'created after transition');
  }
  console.log(
    'PASS one-time v5 cleanup, bilingual notices, preferences, writer ownership, quota, interruption and v5 retention',
  );
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
