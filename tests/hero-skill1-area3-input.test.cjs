'use strict';
const assert = require('node:assert/strict');
const { shell } = require('./helpers/production-shell.cjs');
const { completeFieldOpening } = require('./helpers/field-opening.cjs');
const Input = require('../src/prototype/input.js');

function arena(language = 'en', cls = 'mage') {
  let now = 0;
  const h = shell(language, cls, { now: () => now });
  for (const b of h.elements.get('skills').children) h.elements.set(b.id, b);
  const { scope: s, elements: ui, events } = h,
    api = s.Prototype,
    g = api.game;
  completeFieldOpening(g);
  Object.assign(g.hero, { x: 1100, y: 600, order: null, hp: 1000, maxHp: 1000 });
  g.hero.skills.fill(1);
  g.zone().props = [];
  g.zone().buildings = [];
  g.zone().npcs = [];
  g.s.party = [];
  g.s.mercyTime = 0;
  const foe = g.makeEnemy(
    { species: 'goblin', name: 'Queue target', level: 1, hp: 100000, damage: 0, xp: 0, gold: 0 },
    { x: 1180, y: 600 },
  );
  assert(!g.inMillhavenSanctuary(), 'queue combat fixture is outside sanctuary');
  g.zone().enemies = [foe];
  g.damage(foe, 1, 'hero');
  g.updateEnemies = g.updateParty = g.updatePacks = g.updateElites = () => {};
  g.updateNight = () => {};
  const casts = [],
    cast = g.cast;
  g.cast = function (slot, target, charged, ...rest) {
    const ok = cast.call(this, slot, target, charged, ...rest);
    if (ok)
      casts.push({
        slot,
        charged: !!charged,
        time: now,
        normal: this.hero.cd[slot - 1],
        lock: this.hero.chargedCd[slot - 1],
      });
    return ok;
  };
  const step = (seconds) => {
    for (let left = seconds; left > 1e-7; left -= 0.025) {
      now += Math.min(left, 0.025) * 1000;
      h.frame(now);
    }
    api.updateHUD();
  };
  const pointer = (slot, method, id = 10) =>
    ui.get('skill-' + slot)[method]({
      pointerId: id,
      pointerType: 'touch',
      button: 0,
      preventDefault() {},
    });
  const press = (slot = 2, hold = 0.05, id = 10) => {
    // Tap/hold thresholds still belong to the eight remappable keyboard keys.
    const code = ['KeyJ','KeyK','KeyL','KeyU','KeyI','Space','KeyO','KeyN'][slot - 1];
    for (const type of ['keydown','keyup']) {
      events[type].forEach(fn => fn({code,repeat:false,preventDefault(){}}));
      if (type === 'keydown') step(hold);
    }
  };
  const queue = () =>
    Array.from(api.queuedChargePresentation(), (r) => `${r.slot}:${r.charged ? 'C' : 'N'}`);
  step(0.025);
  return { ...h, api, g, foe, ui, events, casts, step, press, pointer, queue };
}

for (const language of ['en', 'es']) {
  const h = arena(language),
    { g, step, press, queue, casts, ui } = h;
  g.hero.cd[1] = 3;
  g.hero.chargedCd[1] = 6;
  press(2, 0.4);
  press();
  assert.deepEqual(queue(), ['2:C', '2:N']);
  const label = ui.get('skill-2').getAttribute('aria-label');
  assert(label.includes(language === 'es' ? '1. CARGADA' : '1. CHARGED'));
  assert(label.includes('2. NORMAL'));
  assert.equal(ui.get('skill-2').dataset.queue, 'normal');
  assert.equal(ui.get('charged-skill-2').dataset.queue, 'charged');
  const ids = Array.from(h.api.queuedChargePresentation(), (r) => r.id);
  assert.equal(new Set(ids).size, 2, 'stable separate request identities');
  step(3.1);
  assert.equal(
    casts.filter((c) => c.slot === 2).length,
    0,
    'normal must not overtake blocked charged',
  );
  step(3.5);
  // FIFO still forbids overtaking, but independent Frost clocks allow the
  // next normal request to release immediately after the charged head.
  const releases = casts.filter((c) => c.slot === 2);
  assert.deepEqual(releases.map(c => c.charged), [true, false]);
  assert(releases[1].time >= releases[0].time);
  assert(releases[1].time - releases[0].time <= 100,
    'independent normal Frost does not wait another three seconds');
  assert(releases[1].lock > 5 && releases[1].lock <= 6,
    'normal leaves ongoing charged recovery');
  step(3.1);
  assert.equal(casts.filter(c => c.slot === 2).length, 2, 'no duplicate release');
  assert.deepEqual(queue(), []);
}
{
  const h = arena();
  h.g.hero.chargedCd[1] = 5;
  h.press(2, 0.4);
  h.press();
  h.press(2, 0.4);
  h.press();
  assert.deepEqual(h.queue(), ['2:C', '2:N', '2:C', '2:N']);
  h.step(3);
  assert.deepEqual(h.queue(), ['2:C', '2:N', '2:C', '2:N']);
  // An unrelated ready skill keeps the existing independent dispatch.
  h.press(8);
  assert(h.casts.some((c) => c.slot === 8));
  h.step(17);
  assert.deepEqual(
    h.casts.filter((c) => c.slot === 2).map((c) => c.charged),
    [true, false, true, false],
  );
}
{
  const h = arena();
  h.g.hero.cd[1] = 20;
  h.g.hero.chargedCd[1] = 20;
  h.press();
  h.press();
  assert.deepEqual(h.queue(), ['2:N', '2:N'], 'identical presses remain separate');
  h.press(2, 0.325);
  assert.equal(h.queue().length, 2, 'ambiguous release cancels only new contact');
  h.pointer(2, 'onpointerdown', 45);
  h.step(0.4);
  h.pointer(2, 'onpointercancel', 45);
  assert.deepEqual(h.queue(), ['2:N', '2:N'], 'pointer cancel preserves older entries');
  for (let i = 0; i < 14; i++) h.press();
  assert.equal(h.queue().length, 16);
  h.press();
  assert.equal(h.queue().length, 16);
  assert(h.ui.get('status').textContent.includes('Queue full'), 'explicit capacity rejection');
  h.ui.get('menu-button').click();
  assert.deepEqual(h.queue(), Array(16).fill('2:N'), 'menus preserve all accepted requests');
}
{
  const h = arena('en', 'paladin');
  h.g.hero.chargedCd[2] = 5;
  h.press(3, 0.4);
  h.g.hero.shieldStance = 10;
  h.press(3);
  assert.equal(h.g.hero.shieldStance, 0, 'normal tap lowers stance immediately');
  assert.deepEqual(h.queue(), ['3:C'], 'lowering does not discard older Bash');
}
{
  const h = arena();
  h.g.hero.cd[1] = 2;
  h.g.hero.chargedCd[1] = 4;
  const key = (type) =>
    h.events[type].forEach((fn) => fn({ code: 'KeyK', repeat: false, preventDefault() {} }));
  key('keydown');
  h.step(0.4);
  key('keyup');
  key('keydown');
  h.step(0.05);
  key('keyup');
  assert.deepEqual(h.queue(), ['2:C', '2:N'], 'keyboard uses the same FIFO');
  h.events.blur.forEach((fn) => fn());
  assert.deepEqual(h.queue(), ['2:C', '2:N'], 'focus loss preserves confirmed order');
}
{
  const q = Input.createSkillQueue(),
    a = { slot: 2 },
    b = { slot: 2 },
    c = { slot: 8 };
  for (const r of [a, b, c]) assert(q.append(r));
  assert.deepEqual(q.heads(), [a, c]);
  q.remove(b);
  assert(q.contains(a));
  assert(q.contains(c));
}
{
  const h = arena();
  h.g.hero.cd[1] = 0.3;
  h.press();
  h.g.zone().enemies = [];
  h.step(0.4);
  assert.deepEqual(h.queue(), ['2:N'], 'a missing target waits without spending recovery');
  assert.equal(h.g.hero.cd[1], 0);
  h.step(6.1);
  assert.deepEqual(h.queue(), [], 'six seconds outside combat clears the waiting request');
  assert.equal(h.casts.filter((c) => c.slot !== 1).length, 0);
}
{
  const h = arena();
  h.g.hero.chargedCd[1] = 0.3;
  h.press(2, 0.4);
  h.press();
  h.step(0.1);
  assert(h.api.chargePresentation()?.state === 'charging');
  h.g.hitParty(h.g.hero, 100, 0, null, true);
  h.step(0.2);
  assert.deepEqual(h.queue(), [], 'interruption removes only charged; ready normal can release');
  assert.deepEqual(
    h.casts.filter((c) => c.slot === 2).map((c) => c.charged),
    [false],
  );
}
{
  const h = arena('es', 'ranger');
  h.g.hero.cd[2] = 0.3;
  h.press(3);
  h.g.hero.hp = h.g.hero.maxHp;
  h.step(0.4);
  assert.equal(h.queue().length, 0, "self-treatment reservation leaves the input queue");
  assert.equal(h.casts.filter((c) => c.slot === 3 && !c.charged).length, 1);
  assert(h.g._reserveRangerHeal, "full HP reserves the next treatment");
  assert.equal(h.g.hero.cd[2], 0, "reservation alone spends no cooldown");
  h.g.hero.hp = 350;
  h.step(.1);
  assert(!h.g._reserveRangerHeal && h.g.hero.cd[2] > 0);
  assert(h.g.hero.supportEffects.some(e => e.rangerTicks > 0));
}
{
  const h = arena();
  h.g.hero.cd[1] = 10;
  h.press();
  h.g.enter('march');
  h.step(0.05);
  assert.equal(h.queue().length, 0, 'zone transfer invalidates transient input');
}
console.log(
  'PASS Area 3 bilingual live-shell FIFO, cooldown sequencing, input boundaries, independent slots, capacity, cancellation and stance',
);

{
  const h = arena('en', 'mage');
  h.g.hero.skills[3] = 8;
  h.press(4, 0.05);
  assert.equal(h.casts.filter(x => x.slot === 4 && !x.charged).length, 1);
  assert(h.g.hero.cd[3] > 0);
  h.press(4, 0.8);
  h.step(1);
  assert.equal(h.casts.filter(x => x.slot === 4 && x.charged).length, 1,
    'held Rupture releases while normal Fracture remains on recovery');
}

{
  const h = arena('en', 'ranger');
  h.press(4, 0.05);
  assert(h.g.hero.cd[3] > 0, 'Shadow Step starts normal timer');
  h.g.s.party = [h.g.unit('soldier', h.g.hero.x + 20, h.g.hero.y)];
  h.press(4, 0.8);
  h.step(1);
  assert.equal(h.casts.filter(x => x.slot === 4 && x.charged).length, 1,
    'companion Rally releases during Shadow Step recovery');
}

{
  const h = arena();
  h.press(2, 0.28);
  assert.equal(h.casts.filter(c => c.slot === 2 && !c.charged).length, 1,
    'a slower normal tap is still normal');
}
{
  const h = arena();
  h.press(2, 0.325);
  h.step(1);
  assert.equal(h.casts.filter(c => c.slot === 2).length, 0, 'ambiguous gesture safely cancels');
}
{
  const h = arena();
  h.press(2, 0.35);
  assert.equal(h.casts.filter(c => c.slot === 2).length, 0);
  assert.equal(h.api.chargePresentation()?.state, 'charging');
  h.pointer(2, 'onlostpointercapture');
  h.step(0.275);
  assert.equal(h.casts.filter(c => c.slot === 2).length, 0, 'no premature cast');
  h.step(0.05);
  assert.equal(h.casts.filter(c => c.slot === 2 && c.charged).length, 1,
    'full preparation releases without continued contact');
  h.step(1);
  assert.equal(h.casts.filter(c => c.slot === 2).length, 1, 'one release only');
}
{
  const h = arena();
  h.press(2, 0.35);
  h.g.hitParty(h.g.hero, 100, 0, null, true);
  h.step(0.5);
  assert.equal(h.casts.filter(c => c.slot === 2).length, 0, 'committed cast is still interruptible');
  assert.equal(h.g.hero.chargedCd[1], 0, 'failed charge spends no full recovery');
}
{
  const h = arena();
  h.press(2, 0.35);
  h.events.blur.forEach(fn => fn());
  h.step(1);
  assert.equal(h.casts.filter(c => c.slot === 2).length, 0, 'a committed charge cannot fire in the background');
  h.events.focus.forEach(fn => fn());
  h.step(0.4);
  assert.equal(h.casts.filter(c => c.slot === 2 && c.charged).length, 1, 'confirmed charge resumes once');
}

{
  const h = arena();
  h.press(8, 0.35);
  h.step(0.35);
  assert.equal(h.casts.filter(c => c.slot === 8).length, 0, 'ultimate cannot release at old deadline');
  h.step(0.525);
  assert.equal(h.casts.filter(c => c.slot === 8).length, 0);
  h.step(0.05);
  assert.equal(h.casts.filter(c => c.slot === 8 && c.charged).length, 1,
    'same short gesture commits the full 1.25s preparation');
}

// A real queued keyboard Hawk owns the next charged release even if a
// retreat begins while recovery is running. Distinguish the native event.
{
  const h = arena('en', 'ranger');
  const { g, foe } = h;
  g.hero.basicCd = 50;
  g.hero.chargedCd[0] = 0.6;
  const releases = [];
  const emit = g.event.bind(g);
  g.event = (type, data) => {
    if (type === 'heroSkillCast' && data.slot === 1) releases.push(data);
    return emit(type, data);
  };
  const key = type => h.events[type].forEach(fn =>
    fn({ code: 'KeyJ', repeat: false, preventDefault() {} }));
  key('keydown');
  h.step(0.4);
  key('keyup');
  assert.deepEqual(h.queue(), ['1:C']);
  g._tacticalRegroups = new Map([[foe.id, { phase: 'escape',
    anchor: { x: foe.x, y: foe.y }, fleeRemaining: 2 }]]);
  h.step(0.35);
  assert.equal(releases.length, 0);
  h.step(0.75);
  assert.equal(releases.length, 1);
  assert(!releases[0].reactiveHawk && releases[0].charged);
  assert.equal(g.hero.cd[0], 0);
  assert(g.hero.chargedCd[0] > 0);
}

/* Real production-shell pointer gestures: an eligible nearby enemy is enough;
 * empty fields refuse release; distant nearby enemies can be approached. */
{
  const h = arena('en', 'paladin');
  h.g.manualHeroTargetId = null;
  h.g.manualHeroTargetLocked = false;
  h.press(1, 0.4);
  h.step(0.4);
  assert(h.casts.some(c => c.slot === 1 && c.charged), 'assisted Cross releases with no manual selection');
  assert(h.g.hero.chargedCd[0] > 0);
  assert.equal(h.g.hero.cd[0], 0, 'Cross does not spend tap clock');
  h.press(1);
  h.step(0.1);
  assert(h.casts.some(c => c.slot === 1 && !c.charged), 'tap usable during Cross cooldown');
}
{
  const h = arena('en', 'paladin');
  h.g.zone().enemies = [];
  h.press(1, 0.4);
  h.step(0.4);
  assert(!h.casts.some(c => c.slot === 1 && c.charged));
  assert.equal(h.g.hero.chargedCd[0], 0);
  assert.equal(h.g.hero.order, null);
}
console.log('PASS assisted Radiant Cross production-shell gesture and empty-field rejection');

{
  const h = arena('en', 'paladin');
  h.foe.x = h.g.hero.x + 230;
  h.foe.home = { x: h.foe.x, y: h.foe.y };
  h.g.manualHeroTargetId = null;
  h.g.manualHeroTargetLocked = false;
  h.press(1, 0.4);
  h.step(0.3);
  assert(h.g.hero.order?.type === 'skill-approach' || h.g.hero.chargedCd[0] > 0,
    'production gesture permits approach-and-release');
  h.step(1.5);
  assert(h.g.hero.chargedCd[0] > 0, 'charged release occurs after the approach');
}
console.log('PASS production-shell Paladin Cross approach');

for (const language of ['en','es']) {
  const {ui} = arena(language,'ranger');
  const names = language === 'es'
    ? ['Intercepción del halcón','Descarga de flechas','Curación de grupo','Arenga',
       'Lluvia de flechas','Disparo acrobático','Rompearmaduras','Contraorden']
    : ['Hawk Interception','Arrow Volley','Party Heal','Companion Rally',
       'Arrow Rain','Vaulting Shot','Armorbreaker','Countermand'];
  names.forEach((name,i)=>{
    const b = ui.get('charged-skill-'+(i+1));
    assert.equal(b.getAttribute('title'),null);
    assert(b.getAttribute('aria-label').includes(name),name+' '+b.getAttribute('aria-label'));
    if (language==='es') assert(!/Rank |charged cooldown|Undiscovered/.test(b.getAttribute('aria-label')),b.getAttribute('aria-label'));
  });
}
