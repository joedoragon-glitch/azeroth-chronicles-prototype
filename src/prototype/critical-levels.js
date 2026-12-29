/* Critical effect INTENSITY, not critical hit probability.
   DEVELOPER-ONLY authoring/tuning layer. Levels 1–3 and mode overrides are
   authored in code/native test sessions, never offered as player settings.
   No auto-installation and no mutation of Campaign, renderers, profiles or saves. */
(function (root) {
  'use strict';

  const GROUPS = Object.freeze(['hero', 'rogue', 'companion', 'world']);
  const MODES = Object.freeze(['normal', 'nightmare', 'developer']);
  const DEFAULT_LEVELS = Object.freeze({ hero: 3, rogue: 3, companion: 3, world: 3 });
  // A lever changes only an existing action outcome; none changes hit geometry,
  // attack count, recovery, collision, AI, cooldown or immunity. These initial
  // authoring figures are candidates, NOT native gameplay balance evidence.
  const LEVERS = Object.freeze({
    rogueSongDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([1, 2, 3]) }),
    rogueSlowDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.5, 1, 1.5]) }),
    rogueInterruptDebt: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.5, 1, 1.5]) }),
    rogueHushDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.25, 0.5, 0.75]) }),
    rogueHealAmount: Object.freeze({ operation: 'multiply', values: Object.freeze([1.2, 1.35, 1.5]) }),
    rogueStationSlow: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.25, 0.5, 0.75]) }),
    rogueWardStrength: Object.freeze({ operation: 'addFraction', values: Object.freeze([0.03, 0.05, 0.08]) }),
    rogueCooldownDebt: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.3, 0.6, 0.9]) }),
    rogueOutgoingStrength: Object.freeze({ operation: 'addFraction', values: Object.freeze([0.03, 0.05, 0.08]) }),
    rogueWeakenDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([1, 2, 3]) }),
    damage: Object.freeze({ operation: 'multiply', values: Object.freeze([1.08, 1.20, 1.40]) }),
    healAmount: Object.freeze({ operation: 'multiply', values: Object.freeze([1.10, 1.25, 1.45]) }),
    // Existing hostile healing can already restore 100% of an ordinary ally's
    // missing HP. Critical support executes that SAME budget more promptly,
    // without inventing extra healing, recipients or cooldown reductions.
    healTempo: Object.freeze({ operation: 'divide', values: Object.freeze([1.10, 1.25, 1.45]) }),
    witherDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.20, 0.50, 1.00]) }),
    slowDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.20, 0.50, 1.00]) }),
    weakenDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.20, 0.50, 1.00]) }),
    vulnerabilityDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.20, 0.50, 1.00]) }),
    tauntDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.20, 0.50, 1.00]) }),
    rootDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([.15, .35, .65]) }),
    coverDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([.15, .30, .50]) }),
    interruptRecovery: Object.freeze({ operation: 'addSeconds', values: Object.freeze([.10, .20, .30]) }),
    silenceDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.15, 0.35, 0.65]) }),
    hasteDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.30, 0.75, 1.40]) }),
    wardDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.30, 0.75, 1.40]) }),
    // Increases only the original Royal Taxation opportunity window.
    markDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.20, 0.50, 1.00]) }),
    // Soldier Guard is genuine invulnerability, not a damage-reduction ward.
    // It receives a separate small capped extension to its existing 2.5s window.
    guardDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.15, 0.30, 0.50]) }),
    wardStrength: Object.freeze({ operation: 'addFraction', values: Object.freeze([0.015, 0.035, 0.060]) }),
    pushDistance: Object.freeze({ operation: 'multiply', values: Object.freeze([1.08, 1.18, 1.30]) }),
    retreatLockDuration: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.20, 0.50, 1.00]) }),
    cooldownDebt: Object.freeze({ operation: 'addSeconds', values: Object.freeze([0.20, 0.50, 0.90]) }),
    summonVitality: Object.freeze({ operation: 'multiply', values: Object.freeze([1.05, 1.15, 1.30]) }),
  });
  const registry = Object.create(null);
  function register(key, group, lever) {
    if (registry[key] || !GROUPS.includes(group) || !LEVERS[lever])
      throw Error('Invalid or duplicate critical-effect authoring key: ' + key);
    registry[key] = Object.freeze({ key, group, lever });
  }
  // Index is Skill 1...8, with tap then charged. Each is explicitly assigned
  // an existing consequence, not a universal double-damage fallback.
  const heroSkills = Object.freeze({
    // Slot and form identity is independent of revisable display names.
    rogue: [
      ['rogueSongDuration', 'rogueSongDuration'], ['rogueSlowDuration', 'rogueSongDuration'],
      ['rogueInterruptDebt', 'rogueHushDuration'], ['rogueHealAmount', 'rogueHealAmount'],
      ['rogueStationSlow', 'rogueWardStrength'], ['rogueCooldownDebt', 'rogueSongDuration'],
      ['rogueOutgoingStrength', 'rogueWeakenDuration'], ['rogueSongDuration', 'rogueHushDuration'],
    ],
    paladin: [
      ['damage', 'damage'], ['weakenDuration', 'weakenDuration'],
      ['wardDuration', 'pushDistance'], ['tauntDuration', 'tauntDuration'],
      ['damage', 'weakenDuration'], ['damage', 'pushDistance'],
      ['damage', 'weakenDuration'], ['healAmount', 'wardDuration'],
    ],
    mage: [
      ['damage', 'damage'], ['slowDuration', 'slowDuration'],
      ['cooldownDebt', 'silenceDuration'], ['vulnerabilityDuration', 'vulnerabilityDuration'],
      ['pushDistance', 'pushDistance'], ['weakenDuration', 'witherDuration'],
      ['damage', 'damage'], ['wardDuration', 'vulnerabilityDuration'],
    ],
    // Hawk damages the legal contact even if no retreat is active. Its crit
    // therefore strengthens existing damage; interruption rules stay unchanged.
    ranger: [
      ['damage', 'damage'], ['damage', 'damage'],
      ['healAmount', 'healAmount'], ['hasteDuration', 'hasteDuration'],
      ['damage', 'slowDuration'], ['pushDistance', 'damage'],
      ['damage', 'damage'], ['damage', 'damage'],
    ],
  });
  for (const [cls, skills] of Object.entries(heroSkills)) {
    const group = cls === 'rogue' ? 'rogue' : 'hero';
    register('hero/' + cls + '/auto', group, 'damage');
    skills.forEach(([tap, charged], index) => {
      register('hero/' + cls + '/' + (index + 1) + '-tap', group, tap);
      register('hero/' + cls + '/' + (index + 1) + '-charged', group, charged);
    });
  }
  const troops = Object.freeze({
    soldier: Object.freeze({ basic: 'damage', first: 'damage', second: 'damage', guard: 'guardDuration' }),
    archer: Object.freeze({ basic: 'damage', first: 'damage', second: 'damage', heal: 'healAmount', mana: 'healAmount' }),
  });
  for (const [type, entries] of Object.entries(troops))
    for (const [slot, lever] of Object.entries(entries))
      register('troop/' + type + '/' + slot, 'companion', lever);

  // Pet basic + two first/second skills. Legacy pet families use the native ids.
  const pets = Object.freeze({
    thorn: ['damage', 'damage', 'slowDuration'],
    crypt: ['damage', 'healAmount', 'slowDuration'],
    mire: ['damage', 'slowDuration', 'damage'],
    archive: ['damage', 'damage', 'slowDuration'],
    ridge: ['damage', 'damage', 'damage'],
    mine: ['damage', 'wardDuration', 'slowDuration'],
    warlord: ['damage', 'damage', 'damage'],
    abyss: ['damage', 'damage', 'slowDuration'],
    citadel: ['damage', 'damage', 'slowDuration'],
    cindermaw: ['damage', 'damage', 'wardDuration'],
    darklord: ['damage', 'damage', 'damage'],
  });
  for (const [family, levers] of Object.entries(pets))
    ['basic', '1', '2'].forEach((slot, index) =>
      register('pet/' + family + '/' + slot, 'companion', levers[index]));

  // Captured enemies retain both hostile Rogue critical-DAMAGE outcomes;
  // allied ownership uses the party stream, one roll per skill activation,
  // with the same level-1 +8% damage effect as World Rogue maneuvers.
  // Retain the final basic/signature segment for reserved control rolls.
  for (const lever of ['slowDuration', 'rootDuration', 'silenceDuration', 'witherDuration',
    'weakenDuration', 'coverDuration', 'wardDuration', 'hasteDuration', 'interruptRecovery']) {
    for (const slot of ['basic','signature']) {
      register('world/rogue/' + lever + '/' + slot, 'world', lever);
      register('charm/rogue/' + lever + '/' + slot, 'companion', lever);
    }
  }
  register('charm/rogue/basic', 'companion', 'damage');
  register('charm/rogue/signature', 'companion', 'damage');
  // One independent Companion-domain draw per native night or heritage cast.
  // Use the source skill's real lever: control effects strengthen control,
  // direct hits strengthen damage. Never roll once per target/Slow tick.
  register('charm/night/wraith-drain', 'companion', 'damage');
  register('charm/night/stalker-pounce', 'companion', 'damage');
  for (const [species, lever] of Object.entries({
    goblin: 'slowDuration', skeleton: 'pushDistance', mireling: 'damage',
    reedbeast: 'slowDuration', wolf: 'weakenDuration', ogre: 'damage',
    orc: 'hasteDuration', archer: 'damage', ashbeast: 'hasteDuration',
    crownguard: 'pushDistance', wraith: 'rootDuration', stalker: 'hasteDuration',
  }))
    register('charm/heritage/' + species, 'companion', lever);

  // Stage 3 first native world slice: these two are real shared basic-action
  // owners, not a fallback for specials, traps, telegraphs, ticks or bosses'
  // authored abilities. Unregistered world moves still fail closed.
  register('world/basic/melee', 'world', 'damage');
  register('world/basic/ranged', 'world', 'damage');
  register('world/support/heal', 'world', 'healTempo');
  // Warned hostile night skills; no rollout to unreviewed special moves.
  register('world/night/wraith-drain', 'world', 'damage');
  register('world/night/stalker-pounce', 'world', 'damage');
  // Actual non-boss/non-captain Rogue resolver owners. Elite signatures
  // remain distinct from basics; named captains/bosses require their own gates.
  register('world/rogue/basic', 'world', 'damage');
  register('world/rogue/signature', 'world', 'damage');
  // Four real, non-sequenced captain cone actions. Other captain actions
  // (tracked salvos, paired zones, charges, summons, Dreadmaw) await review.
  register('world/captain/supply-vale/2', 'world', 'damage');
  register('world/captain/supply-march/1', 'world', 'damage');
  register('world/captain/supply-highlands/2', 'world', 'damage');
  for (const index of [0, 1, 2]) register('world/captain/vale-mason/' + index, 'world', 'damage');
  register('world/captain/frontier-overseer/0', 'world', 'damage');
  // Scornfang's 4-shot tracking salvo is one original activation.
  register('world/captain/supply-vale/3', 'world', 'damage');
  // Scornfang Encapsulation: single original patch, real hit and unchanged
  // persistent hazard pulses. Critical applies only to the initial hit.
  register('world/captain/supply-vale/1', 'world', 'damage');
  // Physical line charges: commit on lawful flight, never per segment/victim.
  register('world/captain/supply-vale/0', 'world', 'damage');
  register('world/captain/supply-march/0', 'world', 'damage');
  register('world/captain/supply-highlands/0', 'world', 'damage');
  register('world/captain/frontier-overseer/2', 'world', 'damage');
  // Scornfang's paired Hot Zone: two warned impact pairs are one cast.
  // Persistent floor hazards keep their original tick damage and duration.
  register('world/captain/supply-vale/4', 'world', 'damage');
  // Remaining conventional captain circle skills. Four original marks or
  // individually warned sequential marks still belong to ONE authored cast.
  register('world/captain/supply-march/2', 'world', 'damage');
  register('world/captain/supply-highlands/1', 'world', 'damage');
  register('world/captain/frontier-overseer/1', 'world', 'damage');
  // Dreadmaw is delegated separately: Ensiling's real warned cone initial
  // contact is independent of its native periodic vapor/slow ticks.
  register('world/captain/supply-crown/2', 'world', 'damage');
  // Dreadmaw Subsoiling is two real warned ground marks, one cast decision.
  register('world/captain/supply-crown/0', 'world', 'damage');
  // Three warned Evapotranspiration impacts share one cast decision; its
  // separately timed vapor clouds remain unmodified and unsampled.
  register('world/captain/supply-crown/6', 'world', 'damage');
  // Dreadmaw Transhumance: one legal two-leg rush activation. Preserve
  // two original perpendicular physical paths, clearance and impact owners.
  register('world/captain/supply-crown/1', 'world', 'damage');
  // Purse-Seine Closure: leave every contracting ring tick, safe gap, and
  // escape route native; only the original delayed center blast may crit.
  register('world/captain/supply-crown/4', 'world', 'damage');
  // Nucleus Herd may only strengthen the original newly admitted brood HP;
  // never create extra summons, change roles or bypass the four-owned cap.
  register('world/captain/supply-crown/3', 'world', 'summonVitality');
  // Creep Feeding only extends the ORIGINAL eligible brood haste window,
  // remaining strictly shorter than its own fixed 10-second cooldown.
  register('world/captain/supply-crown/5', 'world', 'hasteDuration');
  // Explicit Thornfang boss owners: original cone damage and the distinct
  // direct Slow-line contact. Delayed landing and summon remain unreviewed.
  register('world/boss/thorn/0', 'world', 'damage');
  register('world/boss/thorn/2', 'world', 'slowDuration');
  // Ridge Tyrant's native initial cone is also immediate lawful contact.
  // His cargo, charge and summon remain separate unreviewed owners.
  register('world/boss/ridge/0', 'world', 'damage');
  // Exact normal/TRUE boss action identities. Cindermaw delegates remain
  // separate because their real consequences have specialist owners.
  register('world/boss/thorn/1', 'world', 'damage');
  register('world/boss/thorn/3', 'world', 'summonVitality');
  register('world/boss/crypt/0', 'world', 'pushDistance');
  register('world/boss/crypt/1', 'world', 'damage');
  register('world/boss/crypt/2', 'world', 'summonVitality');
  register('world/boss/crypt/3', 'world', 'damage');
  register('world/boss/crypt/4', 'world', 'slowDuration');
  register('world/boss/crypt/5', 'world', 'wardDuration');
  register('world/boss/mire/0', 'world', 'damage');
  register('world/boss/mire/1', 'world', 'damage');
  register('world/boss/mire/2', 'world', 'damage');
  register('world/boss/mire/3', 'world', 'summonVitality');
  register('world/boss/archive/0', 'world', 'damage');
  register('world/boss/archive/1', 'world', 'damage');
  register('world/boss/archive/2', 'world', 'slowDuration');
  register('world/boss/archive/3', 'world', 'summonVitality');
  register('world/boss/archive/4', 'world', 'cooldownDebt');
  register('world/boss/ridge/1', 'world', 'damage');
  register('world/boss/ridge/2', 'world', 'damage');
  register('world/boss/ridge/3', 'world', 'summonVitality');
  register('world/boss/mine/0', 'world', 'damage');
  register('world/boss/mine/1', 'world', 'damage');
  register('world/boss/mine/2', 'world', 'slowDuration');
  register('world/boss/mine/3', 'world', 'damage');
  register('world/boss/mine/4', 'world', 'summonVitality');
  register('world/boss/warlord/0', 'world', 'damage');
  register('world/boss/warlord/1', 'world', 'damage');
  register('world/boss/warlord/2', 'world', 'summonVitality');
  register('world/boss/warlord/3', 'world', 'damage');
  register('world/boss/abyss/0', 'world', 'damage');
  register('world/boss/abyss/1', 'world', 'damage');
  register('world/boss/abyss/2', 'world', 'damage');
  register('world/boss/abyss/3', 'world', 'summonVitality');
  register('world/boss/citadel/0', 'world', 'damage');
  register('world/boss/citadel/1', 'world', 'hasteDuration');
  register('world/boss/citadel/2', 'world', 'damage');
  register('world/boss/citadel/3', 'world', 'damage');
  register('world/boss/citadel/4', 'world', 'summonVitality');
  register('world/boss/darklord/0', 'world', 'damage');
  register('world/boss/darklord/1', 'world', 'damage');
  register('world/boss/darklord/2', 'world', 'summonVitality');
  register('world/boss/darklord/3', 'world', 'damage');
  register('world/boss/darklord/4', 'world', 'damage');
  register('world/boss/darklord/5', 'world', 'markDuration');
  // Cindermaw has independent specialist release and contact owners.
  register('world/boss/cindermaw/0', 'world', 'damage'); // cordon final blast
  register('world/boss/cindermaw/1', 'world', 'damage'); // distraint original physical contact
  register('world/boss/cindermaw/2', 'world', 'wardDuration'); // protection cast
  register('world/boss/cindermaw/3', 'world', 'damage'); // seals warned areas
  register('world/boss/cindermaw/4', 'world', 'damage'); // equalisation lawful contact
  register('world/boss/cindermaw/5', 'world', 'damage'); // delegation original casts
  register('world/boss/cindermaw/6', 'world', 'summonVitality'); // actually admitted ministry responders
  Object.freeze(registry);

  function validatedLevel(level) {
    if (!Number.isInteger(level) || level < 1 || level > 3)
      throw Error('Critical intensity must be integer Level 1, 2 or 3');
    return level;
  }
  function validatedGroup(group) {
    if (!GROUPS.includes(group)) throw Error('Unknown critical intensity group');
    return group;
  }
  function validatedMode(mode) {
    if (!MODES.includes(mode)) throw Error('Unknown critical intensity mode');
    return mode;
  }

  function createTuning(initial = {}) {
    const base = { ...DEFAULT_LEVELS };
    const modes = { nightmare: Object.create(null), developer: Object.create(null) };
    if (initial === null || typeof initial !== 'object' || Array.isArray(initial))
      throw Error('Invalid critical intensity configuration');
    for (const key of Object.keys(initial)) {
      if (GROUPS.includes(key)) base[key] = validatedLevel(initial[key]);
      else if (key === 'modes') {
        for (const [mode, entries] of Object.entries(initial.modes || {})) {
          if (mode === 'normal') throw Error('Normal uses base critical levels');
          validatedMode(mode);
          if (!entries || typeof entries !== 'object' || Array.isArray(entries))
            throw Error('Invalid mode critical levels');
          for (const [group, level] of Object.entries(entries)) {
            validatedGroup(group);
            modes[mode][group] = validatedLevel(level);
          }
        }
      } else throw Error('Unknown critical intensity configuration key');
    }
    function getLevel(group, mode = 'normal') {
      validatedGroup(group);
      validatedMode(mode);
      return mode !== 'normal' && modes[mode][group] !== undefined
        ? modes[mode][group] : base[group];
    }
    function setLevel(group, level, mode = 'normal') {
      validatedGroup(group);
      validatedMode(mode);
      validatedLevel(level);
      if (mode === 'normal') base[group] = level;
      else modes[mode][group] = level;
      return level;
    }
    function clearModeLevel(group, mode) {
      validatedGroup(group);
      validatedMode(mode);
      if (mode === 'normal') throw Error('Cannot clear normal base critical level');
      delete modes[mode][group];
    }
    function snapshot() {
      return Object.freeze({
        hero: base.hero, rogue: base.rogue, companion: base.companion, world: base.world,
        modes: Object.freeze({
          nightmare: Object.freeze({ ...modes.nightmare }),
          developer: Object.freeze({ ...modes.developer }),
        }),
      });
    }
    function effectFor(key, group, mode = 'normal') {
      validatedGroup(group);
      validatedMode(mode);
      const def = registry[key];
      if (!def) return null; // no generic fallback
      if (def.group !== group) throw Error('Critical intensity action/group mismatch');
      const level = getLevel(group, mode);
      const rule = LEVERS[def.lever];
      return Object.freeze({
        key, group, level, lever: def.lever, operation: rule.operation,
        value: rule.values[level - 1],
      });
    }
    return Object.freeze({ getLevel, setLevel, clearModeLevel, effectFor, snapshot });
  }

  function enhanceExisting(receipt, current, lever, bounds = {}) {
    if (!receipt?.critical || !receipt.effect) return current;
    const effect = receipt.effect;
    if (effect.lever !== lever) throw Error('Critical effect applied to wrong action consequence');
    if (!Number.isFinite(current) || current < 0) throw Error('Invalid existing action consequence');
    const proposed =
      effect.operation === 'multiply'
        ? current * effect.value
        : effect.operation === 'divide'
          ? current / effect.value
          : current + effect.value;
    if (!Number.isFinite(proposed)) throw Error('Critical enhancement overflow');
    const min = bounds.min === undefined ? 0 : bounds.min;
    const max = bounds.max === undefined ? Infinity : bounds.max;
    if (!Number.isFinite(min) || max < min || Number.isNaN(max))
      throw Error('Invalid critical consequence bounds');
    return Math.max(min, Math.min(max, proposed));
  }

  const API = Object.freeze({
    GROUPS, MODES, DEFAULT_LEVELS, LEVERS, ACTIONS: registry,
    createTuning, enhanceExisting,
  });
  if (typeof module !== 'undefined') module.exports = API;
  else root.PrototypeCriticalLevels = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
