'use strict';
// Focused Stage 4 game-design contract against the actual production menu shell.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { shell } = require('./helpers/production-shell.cjs');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const button = (elements, prefix) => {
  const match = elements
    .get('modal-actions')
    .children.find((entry) => entry.textContent.startsWith(prefix) && !entry.disabled);
  assert(match, 'Expected selectable action ' + prefix);
  return match;
};
for (const language of ['en', 'es']) {
  const es = language === 'es';
  const app = shell(language, 'paladin', { stayOnTitle: true, seedSave: false });
  const { scope, elements, storage } = app;
  const t = (en, spanish) => (es ? spanish : en);
  assert.equal(elements.get('title-tagline').hidden, true);
  assert.equal(elements.get('title-tagline').textContent, '');
  assert(!elements.get('title-saves').hidden && !elements.get('title-saves').disabled, 'fresh profile retains backup access');
  elements.get('title-saves').click();
  assert(elements.get('modal-actions').children.some((entry) => entry.className?.includes('menu-import-picker')), 'fresh profile can import a backup');
  elements.get('close-button').click();
  const initialSnapshot = JSON.stringify(scope.Prototype.game.snapshot());
  elements.get('title-new').click();
  assert.equal(elements.get('modal-title').textContent, t('Choose Hero', 'Elegir personaje'));
  const actions = () => elements.get('modal-actions').children;
  const cards = () => actions().filter((node) => node.classList.contains('class-character-choice'));
  assert.equal(cards().length, 4);
  const nightmare = actions().find((entry) => entry.textContent.startsWith(t('Nightmare', 'Pesadilla')));
  assert(nightmare && !nightmare.disabled, 'Nightmare is available on a fresh profile');
  assert.equal(nightmare.getAttribute('aria-pressed'), 'false');
  assert.equal(button(elements, t('Succession', 'Sucesión')).getAttribute('aria-pressed'), 'false');
  assert(actions().find((entry) => entry.textContent.startsWith(t('Begin Adventure', 'Comenzar aventura'))).disabled);
  assert.equal(JSON.stringify(scope.Prototype.game.snapshot()), initialSnapshot);
  cards()[0].click();
  assert.equal(cards()[0].getAttribute('aria-pressed'), 'true');
  assert.equal(JSON.stringify(scope.Prototype.game.snapshot()), initialSnapshot, 'selecting is not starting');
  button(elements, t('Succession', 'Sucesión')).click();
  assert.equal(elements.get('modal-title').textContent, t('Succession challenge', 'Desafío de sucesión'));
  assert(elements.get('modal-description').textContent.includes(t('Lose all four', 'pierdes las cuatro')));
  button(elements, t('Cancel', 'Cancelar')).click();
  assert.equal(button(elements, t('Succession', 'Sucesión')).getAttribute('aria-pressed'), 'false');
  assert.equal(cards()[0].getAttribute('aria-pressed'), 'true');
  button(elements, t('Succession', 'Sucesión')).click();
  button(elements, t('Activate', 'Activar')).click();
  assert.equal(button(elements, t('Succession', 'Sucesión')).getAttribute('aria-pressed'), 'true');
  button(elements, t('Succession', 'Sucesión')).click();
  assert.equal(button(elements, t('Succession', 'Sucesión')).getAttribute('aria-pressed'), 'false');
  button(elements, t('Succession', 'Sucesión')).click();
  button(elements, t('Activate', 'Activar')).click();
  button(elements, t('Begin Adventure', 'Comenzar aventura')).click();
  assert.equal(scope.Prototype.game.s.challenge.succession, true);
  assert.equal(scope.Prototype.game.s.mode, 'normal');
  assert(storage.has('azeroth-v5-normal'));
}
for (const language of ['en', 'es']) {
  const es = language === 'es';
  let copiedEmail;
  const { elements, scope, storage } = shell(language, 'paladin', {
    stayOnTitle: true,
    navigator: { clipboard: { writeText: (value) => { copiedEmail = value; return Promise.resolve(); } } },
  });
  elements.get('title-saves').click();
  const save = elements.get('modal-actions').children;
  assert(save.some((entry) => entry.textContent === (es ? 'Tus partidas' : 'Your adventures')));
  assert(
    save.some((entry) => entry.textContent === (es ? 'Copias de seguridad' : 'Backups')) &&
      save.some((entry) => entry.textContent === (es ? 'Recuperación y almacenamiento' : 'Recovery & storage')),
    'Backup files and recovery/storage are separate player intents',
  );
  assert(
    save.some((entry) => entry.className?.includes('menu-import-picker')),
    'native file input remains in the save menu',
  );
  const backupIndex = save.findIndex((entry) => entry.textContent === (es ? 'Copias de seguridad' : 'Backups'));
  const importIndex = save.findIndex((entry) => entry.className?.includes('menu-import-picker'));
  const recoveryIndex = save.findIndex((entry) =>
    entry.textContent === (es ? 'Recuperación y almacenamiento' : 'Recovery & storage'),
  );
  assert(
    backupIndex > 0 && importIndex > backupIndex && recoveryIndex > importIndex,
    'save slots precede backup actions, which precede recovery/storage controls',
  );
  const recoveryAction = save.find((entry) =>
    entry.textContent.startsWith(es ? 'Intentar recuperar' : 'Try recovery'),
  );
  assert(recoveryAction?.classList.contains('menu-wide'), 'recovery is not a peer save slot');

  elements.get('close-button').click();
  elements.get('title-help').click();
  const titles = [
    es ? 'Problemas e informes' : 'Troubleshooting & reports',
    es ? 'Acerca de, versión y créditos' : 'About, version & credits',
  ];
  for (const title of titles) button(elements, title);
  assert.equal(elements.get('modal-actions').children.length, 2, 'only report and about remain at Help index');
  button(elements, es ? 'Problemas e informes' : 'Troubleshooting & reports').click();
  button(elements, es ? 'Informar de un problema' : 'Report a problem').click();
  const report = elements.get('modal-description');
  const allText = (node) => [node.textContent, ...node.children.map(allText)].join(' ');
  const reportCopy = allText(report);
  assert.equal(elements.get('modal').getAttribute('data-view'), 'report-problem');
  assert.equal(report.children[0].children[0].textContent, es ? '1. Genera un informe de prueba' : '1. Generate a playtest report');
  assert.equal(report.children[1].children[0].textContent, es ? '2. Envía el informe al creador' : '2. Send the report to the creator');
  assert(reportCopy.includes(es ? 'Ajustes → Herramientas de prueba → Exportar informe de prueba' : 'Settings → Playtest tools → Export playtest report'));
  assert(reportCopy.includes(es ? 'no es una partida guardada' : 'not a saved game'));
  assert(reportCopy.includes('joedoragon@gmail.com'));
  assert(reportCopy.includes(es ? 'Basta con unas pocas palabras' : 'A few words are enough'));
  const beforeReport = JSON.stringify(scope.Prototype.game.snapshot());
  const beforeSave = storage.get('azeroth-v5-normal');
  let downloaded;
  scope.URL.createObjectURL = (blob) => { downloaded = blob; return 'blob:report-test'; };
  button(elements, es ? 'Exportar informe de prueba' : 'Export playtest report').click();
  assert(downloaded instanceof Blob && downloaded.size > 0 && downloaded.type === 'application/json');
  button(elements, es ? 'Copiar dirección de correo' : 'Copy email address').click();
  assert.equal(copiedEmail, 'joedoragon@gmail.com');
  assert.equal(JSON.stringify(scope.Prototype.game.snapshot()), beforeReport);
  assert.equal(storage.get('azeroth-v5-normal'), beforeSave);
  elements.get('close-button').click();
  button(elements, es ? 'Diagnósticos avanzados' : 'Advanced diagnostics').click();
  button(elements, es ? 'Medir el renderizado' : 'Renderer profiling').click();
  assert(
    elements.get('modal-description').textContent.includes(es ? 'fotogramas' : 'frames'),
    'detailed diagnostics remain available',
  );
  elements.get('close-button').click();
  assert.equal(
    elements.get('modal-title').textContent,
    es ? 'Diagnósticos avanzados' : 'Advanced diagnostics',
  );
  elements.get('close-button').click();
  assert.equal(
    elements.get('modal-title').textContent,
    es ? 'Problemas e informes' : 'Troubleshooting & reports',
  );
}
// Direct picker supports every real class, both languages and independent challenges.
for (const language of ['en', 'es']) {
  const t = (en, es) => (language === 'es' ? es : en);
  for (const classId of ['paladin', 'mage', 'ranger', 'rogue']) {
    const app = shell(language, classId, { stayOnTitle: true, seedSave: false });
    app.elements.get('title-new').click();
    const cards = app.elements.get('modal-actions').children.filter(
      (x) => x.classList.contains('class-character-choice'),
    );
    assert.equal(cards.length, 4);
    cards[['paladin', 'mage', 'ranger', 'rogue'].indexOf(classId)].click();
    button(app.elements, t('Begin Adventure', 'Comenzar aventura')).click();
    assert.equal(app.scope.Prototype.game.hero.class, classId);
    assert.equal(app.scope.Prototype.game.s.challenge.succession, false);
    assert.equal(app.scope.Prototype.game.s.challenge.nightmare, false);
    assert.equal(app.scope.Prototype.game.s.mode, 'normal');
  }
  // A new Nightmare adventure still requires consent to overwrite the standard slot.
  {
    const app = shell(language, 'paladin', { stayOnTitle: true });
    const saved = app.storage.get('azeroth-v5-normal');
    let confirms = 0;
    app.scope.confirm = () => { confirms++; return false; };
    app.elements.get('title-new').click();
    button(app.elements, t('Nightmare', 'Pesadilla')).click();
    button(app.elements, t('Activate', 'Activar')).click();
    app.elements.get('modal-actions').children.find((x) =>
      x.classList.contains('class-character-choice'),
    ).click();
    button(app.elements, t('Begin Adventure', 'Comenzar aventura')).click();
    assert.equal(confirms, 1);
    assert.equal(app.storage.get('azeroth-v5-normal'), saved);
    assert(!app.storage.has('azeroth-v5-nightmare'));
    assert.equal(app.scope.Prototype.game.isNightmare(), false);
  }
  for (const succession of [false, true]) {
    const app = shell(language, 'paladin', { stayOnTitle: true, seedSave: false });
    app.elements.get('title-new').click();
    button(app.elements, t('Nightmare', 'Pesadilla')).click();
    button(app.elements, t('Cancel', 'Cancelar')).click();
    assert.equal(button(app.elements, t('Nightmare', 'Pesadilla')).getAttribute('aria-pressed'), 'false');
    button(app.elements, t('Nightmare', 'Pesadilla')).click();
    button(app.elements, t('Activate', 'Activar')).click();
    if (succession) {
      button(app.elements, t('Succession', 'Sucesión')).click();
      button(app.elements, t('Activate', 'Activar')).click();
    }
    button(app.elements, t('Nightmare', 'Pesadilla')).click();
    assert.equal(button(app.elements, t('Nightmare', 'Pesadilla')).getAttribute('aria-pressed'), 'false');
    assert.equal(button(app.elements, t('Succession', 'Sucesión')).getAttribute('aria-pressed'), String(succession));
    button(app.elements, t('Nightmare', 'Pesadilla')).click();
    button(app.elements, t('Activate', 'Activar')).click();
    const card = app.elements.get('modal-actions').children.find((x) =>
      x.classList.contains('class-character-choice'),
    );
    card.click();
    assert.equal(button(app.elements, t('Nightmare', 'Pesadilla')).getAttribute('aria-pressed'), 'true');
    button(app.elements, t('Begin Adventure', 'Comenzar aventura')).click();
    assert.equal(app.scope.Prototype.game.s.mode, 'normal');
    assert.equal(app.scope.Prototype.game.s.challenge.nightmare, true);
    assert(app.storage.has('azeroth-v5-normal'));
    assert(!app.storage.has('azeroth-v5-nightmare'));
    const saved = app.scope.Campaign.restore(JSON.parse(app.storage.get('azeroth-v5-normal')));
    assert(saved.isNightmare());
    assert.equal(saved.s.challenge.succession, succession);
    assert.equal(app.scope.Prototype.game.s.challenge.succession, succession);
  }
}
const css = read('styles/prototype.css');
const phone = read('styles/phone.css');
for (const key of ['menu-canvas', 'menu-surface', 'menu-gold', 'menu-violet', 'menu-ink'])
  assert(css.includes('--' + key + ': '), 'missing design token: ' + key);
assert.match(css, /#title-screen \{[^}]*display: grid/);
assert.match(css, /#modal \{[^}]*border-color: var\(--menu-edge\)/);
assert.match(phone, /Responsive-density pass \(5 November 2026\)/);
assert.match(phone, /font-size: clamp\(16px, calc\(9px \+ 2dvh\), 18px\)/);
assert.match(phone, /#modal-actions \.menu-setting-label \{\s*min-height: 0/);
assert.match(phone, /#modal\[data-menu-layout='choices'\] #modal-actions \{\s*grid-template-columns: repeat\(2/);
assert.match(phone, /#modal\[data-menu-layout='form'\] #modal-actions \{\s*grid-template-columns: repeat\(2/);
assert.match(phone, /#modal-actions button,[\s\S]*?min-height: 44px/);
assert.match(phone, /#close-button small \{\s*display: none/);
assert.match(phone, /#modal\[data-view='new-adventure'\]/);
console.log('PASS Stage 4 icon-led menu, bilingual new game, Help, saves and CSS contracts');
