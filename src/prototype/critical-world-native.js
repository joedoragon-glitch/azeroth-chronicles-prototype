/* Stage 3 — native World critical receipts for explicit authored actions.
   Opt-in only. A different RNG stream from the Party session is required. */
(function (root) {
  'use strict';
  function createSession(Critical, Levels, options = {}) {
    if (!Critical?.createResolver || !Levels?.createTuning)
      throw Error('Native World criticals need both contract modules');
    if (options.enabled !== true)
      return Object.freeze({
        enabled: false, release() { return null; }, enhance(_r, value) { return value; },
      });
    const resolver = Critical.createResolver({ enabled: true, stream: options.stream });
    const tuning = options.tuning || Levels.createTuning();
    function reserve(game, key, source, auraChance) {
      // A Dizzy reservation owns the roll even if the leader later leaves.
      const worldModifier = auraChance ??
        game.enemyLeaderAuraBonus?.(game.zone?.()?.enemies?.find(e => e.id === source)) ?? 0;
      return resolver.release({
        action: {}, key, domain: 'world', released: true, bonuses: { worldModifier },
      });
    }
    function release(game, key, source, supportClock, auraChance) {
      const def = Levels.ACTIONS[key];
      if (!def || def.group !== 'world')
        throw Error('Unknown native World critical action: ' + key);
      if (!game?.s || typeof source !== 'string' || !source)
        throw Error('World action needs real campaign and actor');
      const sample = game.consumeControlRoll?.(source, key, supportClock) ?? reserve(game, key, source, auraChance);
      // The UI owns a bounded actor-following !, not any combat consequence.
      // Do not record cosmetic events in saved combat statistics.
      if (sample.critical && Array.isArray(game.effects))
        game.effects.push({ type: 'criticalExecutionRelease', source, group: 'world',
          zone: game.zoneId, deaths: game.s.statistics?.deaths });
      const intensity = tuning.effectFor(key, 'world', game.isNightmare?.() ? 'nightmare' : game.s.mode || 'normal');
      return Object.freeze({
        ...sample, source, group: 'world', intensity: intensity.level,
        effect: sample.critical ? intensity : null,
      });
    }
    return Object.freeze({
      enabled: true, reserve, release,
      enhance(receipt, current, lever, bounds) {
        return Levels.enhanceExisting(receipt, current, lever, bounds);
      },
      // Only callers resolving an existing secondary consequence use this.
      // Read the release level, even for a projectile landing after a tuning change.
      secondary(receipt, current, lever, bounds) {
        if (!receipt?.critical || receipt.group !== 'world' || !(current > 0)) return current;
        const rule = Levels.LEVERS[lever];
        const effect = { lever, operation: rule.operation, value: rule.values[receipt.intensity - 1] };
        return Levels.enhanceExisting({ critical: true, effect }, current, lever, bounds);
      },
      criticalLevels() { return tuning.snapshot(); },
      setCriticalLevel(group, level, mode) {
        if (group !== 'world') throw Error('World session cannot change Party tuning');
        return tuning.setLevel(group, level, mode);
      },
    });
  }
  const API = Object.freeze({ createSession });
  if (typeof module !== 'undefined') module.exports = API;
  else root.PrototypeCriticalWorldNative = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
