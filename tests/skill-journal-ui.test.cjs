'use strict';
const assert = require('node:assert/strict'),
  { shell } = require('./helpers/production-shell.cjs'),
  Ref = require('../src/prototype/skill-reference'),
  Campaign = require('../src/prototype/engine');
// Test-inject the Rogue in this legacy three-class baseline without changing gameplay.
const hadRogue = Object.hasOwn(Campaign.classes, 'rogue');
if (!hadRogue) {
  Campaign.classes.rogue = { ...Campaign.rules.rogueHeroFoundation.stats, icon: 'bell' };
  Campaign.talentProfiles.rogue = { ...Campaign.rules.rogueHeroFoundation.talents };
}
const text = (el) => [el.textContent, ...el.children.map(text)].join(' ');
// Ranger uses individual lessons. Its Journal is covered in ranger-gear-draft.test.cjs.
for (const language of ['en', 'es'])
  for (const cls of ['paladin', 'mage', 'rogue']) {
    const { scope: s, elements: e, events } = shell(language, cls),
      g = s.Prototype.game,
      t = (a, b) => (language === 'en' ? a : b),
      back = () => e.get('close-button').click(),
      click = (prefix) => {
        const b = e.get('modal-actions').children.find((b) => b.textContent.startsWith(prefix));
        assert(b, prefix);
        assert(!b.disabled);
        b.click();
      },
      journal = () => {
        s.Prototype.closeMenu();
        events.keydown.forEach((fn) =>
          fn({ code: 'KeyX', target: { tagName: 'BODY' }, preventDefault() {} }),
        );
      };
    g.hero.skills.fill(2);
    journal();
    const before = g.snapshot();
    for (let slot = 1; slot <= 8; slot++) {
      click(t('Skill ', 'Habilidad ') + slot + ' ·');
      const host = e.get('modal-description'),
        sections = host.children.filter(
          (c) =>
            c.children[0]?.textContent === t('Tap', 'Normal') ||
            c.children[0]?.textContent === t('Charged', 'Cargada'),
        );
      if (cls === 'mage' && slot === 3) {
        assert(text(host).includes(t('Party silence', 'Silencio del grupo')));
        assert(text(host).includes(t('The Mage and companions recover', 'La maga y sus compañeros se recuperan')));
      }
      assert(host.classList.contains('skill-reference'));
      assert.equal(sections.length, 2, 'each form has a separate readable section');
      for (const [i, form] of ['tap', 'charge'].entries()) {
        const rows = sections[i].children.at(-1).children,
          info = Ref.describe(g, slot)[form];
        assert.equal(rows.length, info.metrics.length * 2);
        assert(rows.some((row) => row.textContent === t('Cooldown', 'Recuperación')),
          'each skill form has a visible cooldown even when the metrics order differs');
        assert.equal(rows[1].textContent, Ref.value(info.metrics[0]));
      }
      assert(!text(host).includes('–'), 'current values replace static rank ranges');
      click(t('Next rank', 'Siguiente rango'));
      assert.equal(e.get('modal-actions').children.length, 0, 'journal preview cannot buy skills');
      assert(
        text(host).includes(' → ') ||
          text(host).includes(t('No change at this rank.', 'Sin cambios en este rango.')),
      );
      back();
      click(t('Using skills', 'Usar habilidades'));
      assert(text(host).includes(t('before enemy defenses', 'antes de defensas')));
      assert(text(host).includes(t('Six seconds out of combat', 'seis segundos fuera de combate')));
      back();
      back();
      assert(!host.classList.contains('skill-reference'), 'normal menus reset structured content');
      assert.equal(host.children.length, 0, 'old skill figures do not leak into other menus');
    }
    assert.deepEqual(g.snapshot(), before, 'all journal inspection and previews remain read-only');
    g.hero.skills.fill(8);
    journal();
    click(t('Skill ', 'Habilidad ') + '1 ·');
    assert.equal(
      e.get('modal-actions').children.length,
      1,
      'maximum rank has no next-rank preview',
    );
    g.hero.skills.fill(1);
    g.s.keys.thorn = true;
    assert(g.rescue('thorn'));
    const mira = g.zone().npcs.find((n) => n.kind === 'teacher' && n.family === 'thorn');
    Object.assign(g.hero, { x: mira.x, y: mira.y, gold: 0 });
    s.Prototype.closeMenu();
    e.get('touch-interact-button').click();
    click(t('Hero skills', 'Habilidades del personaje'));
    const training = e.get('modal-actions').children[0].textContent.split(' · ')[0];
    assert(training.startsWith(t('Train ', 'Entrenar ')));
    click(training);
    assert(e.get('modal-actions').children[0].disabled);
    const poor = g.snapshot();
    e.get('modal-actions').children[0].click();
    assert.deepEqual(g.snapshot(), poor);
    back();
    g.hero.gold = 1000;
    click(training);
    assert(text(e.get('modal-description')).includes(' → '));
    const cost = g.skillTrainingCost(1, 1);
    click(training);
    assert.equal(g.hero.skills[0], 2);
    assert.equal(g.hero.gold, 1000 - cost);
    journal();
    click(t('Skill ', 'Habilidad ') + '1 ·');
    assert(e.get('modal-description').textContent.startsWith(t('Rank 2', 'Rango 2')));
    assert(
      text(e.get('modal-description')).includes(Ref.value(Ref.describe(g, 1).tap.metrics[1])),
      'journal refreshes actual newly trained output',
    );
    if (cls === 'mage') {
      const host = e.get('modal-description');
      const Archive = require('../src/prototype/archive.js');
      journal();
      click(t('Combat conditions', 'Estados de combate'));
      // #965 displays the conditions together in a single field reference.
      for (const [name, brief] of Archive.conditionTopics(Campaign.rules)) {
        if (name === 'Wither' || name === 'Silence') {
          assert(text(host).includes(t(brief, Archive.translateArchive(brief))), name);
        }
      }
      for (const name of [t('Slow', 'Ralentización'), t('Dizzy', 'Mareo'), t('Skill Block', 'Bloqueo de habilidades')])
        assert(text(host).includes(name), name);
      // Walk the native teacher menus with controlled rescues and funds.
      g.hero.skills.fill(0);
      g.hero.skills[0] = 1;
      g.hero.gold = 100000;
      for (const [family, catalog] of Object.entries(Campaign.rules.teachers)) {
        s.Prototype.closeMenu();
        g.s.keys[family] = true;
        if (!g.s.rescued[family]) assert(g.rescue(family));
        g.enter(g.boss(family).region);
        const teacher = g.zone().npcs.find(n => n.kind === 'teacher' && n.family === family);
        Object.assign(g.hero, { x: teacher.x, y: teacher.y });
        e.get('touch-interact-button').click();
        click(t('Hero skills', 'Habilidades del personaje'));
        for (const [position, slot] of catalog.train.entries()) {
          for (let rank = g.hero.skills[slot - 1]; rank < catalog.maxRank; rank++) {
            const gold = g.hero.gold, fee = g.skillTrainingCost(slot, rank);
            const button = e.get('modal-actions').children[position];
            assert(!button.disabled, family + '/' + slot);
            button.click();
            const preview = text(host);
            const localized = value => t(value, value.replaceAll('% bonus', '% adicional')
              .replaceAll('% max HP', '% de los PV máximos'));
            if (!rank) {
              const info = Ref.describe(g, slot, 1);
              for (const form of [info.tap, info.charge])
                for (const metric of form.metrics) assert(preview.includes(localized(Ref.value(metric))), metric.label);
            } else {
              for (const block of Ref.changes(g, slot))
                for (const row of block.rows) assert(preview.includes(localized(row.value)), row.label);
            }
            if (language === 'es')
              assert(!/\b(Range|Chainstorm|Frost Burst|Silence Field|Arcane Rupture)\b/.test(preview), preview);
            assert.equal(g.hero.gold, gold);
            e.get('modal-actions').children[0].click();
            assert.equal(g.hero.skills[slot - 1], rank + 1);
            assert.equal(g.hero.gold, gold - fee);
          }
        }
      }
      assert(g.hero.skills.every(rank => rank === 8));
    }
  }
if (!hadRogue) {
  delete Campaign.classes.rogue;
  delete Campaign.talentProfiles.rogue;
}
console.log(
  'PASS Paladin, Mage and Rogue EN/ES journals: paired skills, structured current values, comparison/controls/Back, no reading mutations, maximum rank, funds gate, native confirmed upgrade and refreshed effects',
);
