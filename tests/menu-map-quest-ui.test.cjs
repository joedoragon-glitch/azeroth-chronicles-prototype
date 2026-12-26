'use strict';
const assert = require('node:assert/strict');
const { shell } = require('./helpers/production-shell.cjs');

for (const language of ['en', 'es']) {
  const { scope: s, elements: e } = shell(language);
  const g = s.Prototype.game;
  const tr = (en, es) => (language === 'en' ? en : es);
  const title = () => e.get('modal-title').textContent;
  const menu = () => e.get('modal-actions').children;
  const click = (prefix) => {
    const button = menu().find((b) => b.textContent.startsWith(prefix));
    assert(button, 'Missing menu choice: ' + prefix + ' in ' + title());
    assert(!button.disabled, 'Disabled menu choice: ' + prefix);
    button.click();
  };
  const back = () => e.get('close-button').click();
  const openRoot = () => {
    s.Prototype.closeMenu();
    e.get('menu-button').click();
  };
  openRoot();
  click(tr('Map and travel routes', 'Mapa y rutas de viaje'));
  assert.match(title(), /map|mapa/i);
  const places = g.mapDestinations();
  const pins = e
    .get('modal-description')
    .querySelectorAll('button')
    .filter((b) => !b.hidden);
  const town = places.find((p) => p.id === 'rest');
  const pin = pins.find((b) => b.title === town.name);
  assert(pin && !menu().length);
  const before = JSON.stringify(g.snapshot());
  pin.click();
  assert.equal(pin.getAttribute('aria-pressed'), 'true');
  assert.equal(pins.filter((b) => b.getAttribute('aria-pressed') === 'true').length, 1);
  assert.equal(menu()[0].textContent, town.name);
  assert.equal(JSON.stringify(g.snapshot()), before, 'preview is read-only');
  click(tr('Navigate', 'Ir'));
  assert(e.get('modal').hidden, 'Navigate closes the map');
  assert(s.Prototype.navigationState.active, 'the visual route is active');
  assert(!s.Prototype.navigationState.autopilot && g.hero.order?.type !== 'move',
    'map guidance must not issue movement');

  openRoot();
  const beforeJournal = JSON.stringify(g.snapshot());
  click(tr('Quest journal', 'Diario de misiones'));
  assert.equal(title(), tr('Quest journal', 'Diario de misiones'));
  click(tr('Side Quests', 'Misiones secundarias'));
  assert.equal(title(), tr('Side Quests', 'Misiones secundarias'));
  assert(
    menu().some((b) => b.textContent.startsWith(tr('Completed quests', 'Misiones completadas'))),
  );
  back();
  assert.equal(title(), tr('Quest journal', 'Diario de misiones'));
  click(tr('Completed quests', 'Misiones completadas'));
  assert.equal(title(), tr('Completed quests', 'Misiones completadas'));
  assert(
    menu().every((b) => b.disabled || !/Complete|Completad/.test(b.textContent)),
    'finished objectives remain read-only',
  );
  back();
  click(tr('Announcements', 'Anuncios'));
  assert.equal(title(), tr('Announcements', 'Anuncios'));
  back();
  assert.equal(title(), tr('Quest journal', 'Diario de misiones'));
  back();
  assert.equal(title(), tr('Adventure menu', 'Menú de aventura'));
  s.Prototype.closeMenu();
  assert(!g.s.quests['quest-barracks'].paid, 'menu inspection does not complete a tutorial quest');

  // Re-opening the map after starting a route must never produce a phantom
  // command or alter campaign progression.
  assert(s.Prototype.navigationState.active && !s.Prototype.navigationState.autopilot,
    'menus preserve visual guidance without taking movement control');
  assert.equal(
    JSON.stringify(g.snapshot()),
    beforeJournal,
    'quest and announcement inspection preserve campaign progress after a route',
  );
}
console.log(
  'PASS bilingual map routes, settlement selection, quest navigation, Back and saved state',
);
