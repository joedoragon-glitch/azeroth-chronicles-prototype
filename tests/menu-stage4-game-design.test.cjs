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
const checkbox = (elements, label) => {
  const choice = elements.get('modal-actions').children.flatMap(row => row.children)
    .find(el => el.type === 'checkbox' && el.getAttribute('aria-label') === label);
  assert(choice, 'Expected checkbox ' + label);
  return choice;
};
const setCheck = (elements, label, value) => {
  const field = checkbox(elements, label);
  field.checked = value;
  field.onchange();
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
  assert.equal(actions().flatMap(row => row.children).filter(el => el.type === 'checkbox').length, 0);
  assert(actions().find(entry => entry.textContent.startsWith(t('Confirm Hero', 'Confirmar personaje'))).disabled);
  assert.equal(JSON.stringify(scope.Prototype.game.snapshot()), initialSnapshot);
  assert(actions().some(node => node.className === 'mill-lineup-scene'));
  const readCopy = el => typeof el === 'string' ? el : el.textContent + el.children.map(readCopy).join(' ');
  const intro = () => readCopy(elements.get('modal-description').children[0]).trim();
  const skillPairs = [
    ['Radiant Strike', 'Radiant Cross', 'Fortitude', 'Golpe radiante', 'Cruz radiante', 'Fortaleza'],
    ['Arcane Beam', 'Wide Arcane Beam', 'Arcane Power', 'Rayo arcano', 'Rayo arcano amplio', 'Poder arcano'],
    ['Silver Thread', 'Hawk Interception', 'Agility', 'Hilo de plata', 'Intercepción del halcón', 'Agilidad'],
    ['Ding and Sting', 'Raise a Racket', 'Mischief', 'Campanada y picotazo', 'Alboroto', 'Travesura'],
  ];
  for (const [i, name] of [t('Paladin','Paladín'), t('Mage','Maga'), t('Ranger','Explorador'), t('Rogue','Pícara')].entries()) {
    cards()[i].click();
    assert(intro().startsWith(name));
    const lines = elements.get('modal-description').children[0].children.map(readCopy);
    assert.equal(lines.length, 6);
    assert(lines[1].length > 50);
    const [tap, hold, passive] = skillPairs[i].slice(es ? 3 : 0);
    assert(lines[2].startsWith(tap) && lines[2].length > tap.length+25);
    assert(lines[3].startsWith(hold) && lines[3].length > hold.length+25);
    assert(lines[4].includes(passive));
    assert(lines[5].includes(i === 3 ? t('None.', 'Ninguno.') : t('one archer','un arquero')));

    assert.equal(cards().length, 4);
    assert.equal(cards().filter(el => el.getAttribute('aria-pressed') === 'true').length, 1);
    assert.equal(JSON.stringify(scope.Prototype.game.snapshot()), initialSnapshot);
    assert(!storage.has('azeroth-v5-normal'));
  }
  cards()[0].click();
  assert(intro().includes(t('Radiant Strike', 'Golpe radiante')));
  assert.equal(cards()[0].getAttribute('aria-pressed'), 'true');
  button(elements, t('Confirm Hero', 'Confirmar personaje')).click();
  assert.equal(elements.get('modal-title').textContent, t('New Adventure', 'Nueva aventura'));
  assert.equal(cards().length, 0);
  assert.equal(JSON.stringify(scope.Prototype.game.snapshot()), initialSnapshot, 'confirming hero is not starting');
  assert(!storage.has('azeroth-v5-normal'));
  const successionLabel = t('Succession', 'Sucesión');
  const nightmareLabel = t('Nightmare', 'Pesadilla');
  assert.equal(checkbox(elements, successionLabel).checked, false);
  assert.equal(checkbox(elements, nightmareLabel).checked, false);
  setCheck(elements, successionLabel, true);
  setCheck(elements, nightmareLabel, true);
  setCheck(elements, nightmareLabel, false);
  const nameField = () => actions().flatMap(row => row.children).find(el => el.id === 'character-name');
  nameField().value = 'Alex';
  elements.get('close-button').click();
  assert.equal(cards()[0].getAttribute('aria-pressed'), 'true');
  button(elements, t('Confirm Hero', 'Confirmar personaje')).click();
  assert.equal(nameField().value, 'Alex');
  assert.equal(checkbox(elements, successionLabel).checked, true);
  assert.equal(checkbox(elements, nightmareLabel).checked, false);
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
    button(app.elements, t('Confirm Hero', 'Confirmar personaje')).click();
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
    app.elements.get('modal-actions').children.find(x => x.classList.contains('class-character-choice')).click();
    button(app.elements, t('Confirm Hero', 'Confirmar personaje')).click();
    assert.equal(confirms, 0);
    setCheck(app.elements, t('Nightmare', 'Pesadilla'), true);
    button(app.elements, t('Begin Adventure', 'Comenzar aventura')).click();
    assert.equal(confirms, 1);
    assert.equal(app.storage.get('azeroth-v5-normal'), saved);
    assert(!app.storage.has('azeroth-v5-nightmare'));
    assert.equal(app.scope.Prototype.game.isNightmare(), false);
  }
  for (const succession of [false, true]) {
    const app = shell(language, 'paladin', { stayOnTitle: true, seedSave: false });
    app.elements.get('title-new').click();
    app.elements.get('modal-actions').children.find(x => x.classList.contains('class-character-choice')).click();
    button(app.elements, t('Confirm Hero', 'Confirmar personaje')).click();
    setCheck(app.elements, t('Nightmare', 'Pesadilla'), true);
    setCheck(app.elements, t('Succession', 'Sucesión'), succession);
    setCheck(app.elements, t('Nightmare', 'Pesadilla'), false);
    assert.equal(checkbox(app.elements, t('Succession', 'Sucesión')).checked, succession);
    setCheck(app.elements, t('Nightmare', 'Pesadilla'), true);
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
assert.match(phone, /--phone-action-height: 34px/);
assert.match(phone, /#close-button small \{\s*display: none/);
assert.match(phone, /#modal\[data-view='new-adventure'\]/);
console.log('PASS Stage 4 icon-led menu, bilingual new game, Help, saves and CSS contracts');
