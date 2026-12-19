'use strict';
// Narrow Stage 5 production-shell regression; not a substitute for physical
// iPhone/WebKit or desktop-browser visual acceptance.
const assert = require('node:assert/strict');
const { shell } = require('./helpers/production-shell.cjs');

for (const language of ['en', 'es']) {
  const { scope, elements, events } = shell(language);
  const game = scope.Prototype.game;
  const key = (code) => {
    for (const cb of events.keydown || [])
      cb({ code, target: {}, preventDefault() {}, repeat: false });
  };
  let root, card;
  const go = () => card.children.find((b) => b.className === 'atlas-go');
  const pins = () => root.querySelectorAll('button').filter((b) => !b.hidden);
  function open() {
    scope.Prototype.closeMenu();
    key('KeyZ');
    root = elements.get('modal-description');
    card = elements.get('modal-actions');
    assert(!elements.get('modal').hidden);
    const ground = root.children.find((b) => b.className === 'atlas-ground');
    assert(ground?.onclick && pins().length && !go());
    return ground;
  }
  function preview() {
    const target = game.mapDestinations().find((p) => p.id === 'minor');
    const pin = pins().find((b) => b.title === target.name);
    assert(pin);
    assert(
      Math.abs(
        parseFloat(pin.style.left) - (24 + (target.x * (root.clientWidth - 48)) / game.zoneSize()),
      ) < 0.1,
    );
    pin.click();
    const option = card.children.find(
      (b) => b.className === 'atlas-choice' && b.textContent.includes(target.name),
    );
    if (option) option.click();
    assert.equal(card.children[0].textContent, target.name);
    assert(go() && !go().disabled);
  }
  const cancel = scope.document.body.children.find((el) => el.id === 'cancel-navigation-button');
  open();
  assert(cancel.hidden);
  preview();
  assert(!game.hero.order, 'preview does not walk');
  go().click();
  assert(elements.get('modal').hidden, 'the explicit Navigate action starts walking');
  assert.equal(game.hero.order?.type, 'move');
  assert(!cancel.hidden, 'Cancel is only visible for an actual navigation guide');
  // Attacks do not erase navigation, including out-of-range attempted skills.
  const travel = game.hero.order;
  game.castMovementBasic();
  assert.equal(game.hero.order, travel, 'passive attack cannot redirect travel');
  cancel.click();
  assert.equal(game.hero.order, null);
  assert(cancel.hidden);

  // Special-case closely packed markers: tie must not guess or create a
  // waypoint, and tapping the unmarked map must not cause movement.
  const realPlaces = game.mapDestinations;
  const realTarget = game.navigationTarget;
  const left = { id: 'stage5-left', name: 'Twin left', icon: 'A', kind: 'rest', x: 1600, y: 1600 };
  const right = {
    id: 'stage5-right',
    name: 'Twin right',
    icon: 'B',
    kind: 'rest',
    x: 1618,
    y: 1600,
  };
  game.mapDestinations = () => [left, right];
  game.navigationTarget = (p) => ({ point: { x: p.x, y: p.y }, path: [{ x: p.x, y: p.y }] });
  const ground = open();
  const cluster = pins().find((b) => b.title === left.name);
  assert(cluster && !pins().find((b) => b.title === right.name));
  cluster.click();
  assert(!go() && !game.hero.order, 'nearby destinations need a choice');
  ground.click();
  assert(!card.children.length && !game.hero.order);
  cluster.click();
  const second = card.children.find((b) => b.textContent.includes(right.name));
  second.click();
  assert.equal(card.children[0].textContent, right.name);
  assert(go() && !game.hero.order);
  game.mapDestinations = realPlaces;
  game.navigationTarget = realTarget;
  scope.Prototype.closeMenu();

  // Zone transitions, death and a new game never retain old on-screen cancel.
  open();
  preview();
  go().click();
  assert(!cancel.hidden);
  game.enter('march');
  scope.Prototype.updateHUD();
  assert(cancel.hidden, 'region transition invalidates the navigation cancel');
  assert.equal(scope.Prototype.navigationState.active, false);
  open();
  preview();
  go().click();
  game.hero.hp = 0;
  scope.Prototype.updateHUD();
  assert(cancel.hidden, 'a defeated hero is not shown a stale cancel action');
  assert.equal(scope.Prototype.navigationState.active, false);
}
console.log(
  'PASS Stage 5: bilingual real marker selection, exact projection, explicit nearby choices, close markers, combat and journey lifecycle',
);
