/* Shared combat targets, damage, mana drain, segment geometry, projectiles and hazards. */
(function (root) {
  'use strict';
  function install(Campaign, { R }) {
    const clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
      dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const ROGUE_REGROUP_INCOMING_DAMAGE_MULTIPLIER = 0.5;
    // Stable field lists: stacking adds debt on Slow impact, never by iterating stacks per tick.
    const SLOW_COMPANION_COOLDOWNS = [
      'cd',
      'skill1Cd',
      'skill2Cd',
      'skill3Cd',
      'skillNightCd',
      'skillGlobalCd',
      'healCd',
      'charmSupportCd', // Existing Charmed ranged-healer timer.
      'manaCd',
      'survivalCd',
      'provokeCd',
    ];
    const SLOW_ENEMY_COOLDOWNS = [
      'cd',
      'basicCd',
      'specialCd',
      'summonCd',
      'healCd',
      'supportHealCd',
      'areaHealCd',
      'hybridSelfHealCd', // Existing independent hybrid self-heal timer.
      'anastylosisCd',
      'sabotageCd',
    ];
    const SLOW_ENEMY_DEADLINES = [
      'royalPrerogativeReadyAt',
      'passiveRepairReadyAt',
      'passiveVeteranReadyAt',
      'ledgerNextAt',
      'ashNextAt',
    ];
    function sweptCircleEntry(unit, from, to, radius) {
      const dx = to.x - from.x,
        dy = to.y - from.y,
        ox = from.x - unit.x,
        oy = from.y - unit.y,
        a = dx * dx + dy * dy,
        c = ox * ox + oy * oy - radius * radius;
      if (c < 0) return 0;
      if (!a) return Infinity;
      const b = 2 * (ox * dx + oy * dy),
        discriminant = b * b - 4 * a * c;
      if (discriminant <= 0) return Infinity;
      const entry = (-b - Math.sqrt(discriminant)) / (2 * a);
      return entry >= 0 && entry <= 1 ? entry : Infinity;
    }
    // A hit conveys short-lived awareness, not permanent omniscience or saved AI state.
    // Weak keys also keep dead/despawned monsters from accumulating alert records.
    const underFireAlerts = new WeakMap();
    class Combat {
      // Separate, persisted v4 stream: skill block must not consume World or Crit RNG.
      rollSkillBlock() {
        let state = this.s.skillBlockRngState;
        if (state === undefined) {
          state = (Math.imul(this.s.nextId || 1, 0x9e3779b1) ^
            Math.floor((this.s.clock || 0) * 1000) ^ 0x6d2b79f5) >>> 0;
          if (!state) state = 0xa341316c;
        }
        if (!Number.isInteger(state) || state < 1 || state > 0xffffffff)
          throw Error('Invalid skill block RNG state');
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        this.s.skillBlockRngState = state >>> 0 || 0xa341316c;
        return this.s.skillBlockRngState / 0x100000000;
      }
      basicBlockChance(defender) {
        const cfg = R.balance.classPassives.paladin,
          growth = Math.max(0, this.hero.level - 1) * cfg.basicBlockPerLevelGained;
        const chance = Math.min(1, cfg.basicBlockBase + growth);
        if (defender === this.hero) return defender.class === 'paladin' ? chance : 0;
        if (!this.s.party.includes(defender) || defender.active === false ||
            !this.companionKnowsClass('paladin') ||
            (defender.charmOrigin && !this.isCharmedCompanion(defender))) return 0;
        const melee = defender.type === 'soldier' ||
          (defender.type === 'pet' && this.petDefinition(defender)?.role === 'melee');
        return melee ? chance * this.expeditionSupportFraction('sharedTraining', defender) : 0;
      }
      basicBlocks(defender, source, criticalExecution) {
        if (criticalExecution?.critical || defender.hpTarget === 0) return false;
        const chance = this.basicBlockChance(defender);
        if (!(chance > 0) || this.rollSkillBlock() >= chance) return false;
        this.event('skillBlocked', {
          target: defender === this.hero ? 'hero' : defender.id, source, basicAttack: true,
          x: defender.x, y: defender.y, zone: this.zoneId, deaths: this.s.statistics.deaths,
        });
        return true;
      }
      skillBlocks(defender, shape, { source = null, criticalExecution = null } = {}) {
        if (!['single', 'area'].includes(shape) || !defender || defender.hp <= 0 ||
            criticalExecution?.critical === true || defender === this.hero) return false;
        const cfg = R.skillBlock;
        if (!cfg) return false;
        const companion = this.s.party.includes(defender) &&
          defender.active !== false &&
          ['soldier', 'archer', 'pet'].includes(defender.type) &&
          (!defender.charmOrigin || this.isCharmedCompanion(defender));
        const enemy = !companion && this.zone().enemies.includes(defender) && !defender.neutral;
        if (!enemy && !companion) return false;
        // Rogue performances cannot be blocked; basic bell attacks are excluded elsewhere.
        if (enemy && source === 'hero' && this.hero.class === 'rogue') return false;
        const ranger = enemy && source === 'hero' && this.hero.class === 'ranger';
        const base = companion
          ? cfg[shape === 'area' ? 'companionArea' : 'companionSingle']
          : ranger
            ? cfg[shape === 'area' ? 'rangerArea' : 'rangerSingle']
            : cfg[shape === 'area' ? 'enemyArea' : 'enemySingle'];
        // The same night Skill Block bonus follows a monster after lawful
        // Charm or pet recruitment. Basic attacks never reach this resolver.
        const chance = clamp(base + this.monsterNightBonuses(defender).skillBlock, 0, 1);
        if (!(chance > 0) || this.rollSkillBlock() >= chance) return false;
        this.event('skillBlocked', {
          target: defender.id, source, x: defender.x, y: defender.y,
          zone: this.zoneId, deaths: this.s.statistics.deaths,
        });
        return true;
      }
      // hp is the visible, living value. Only an unsettled loss needs a
      // second value in v4. A hit changes the destination exactly once.
      targetHp(u) {
        return u.hpTarget == null ? u.hp : Math.min(u.hp, u.hpTarget);
      }
      // Keep the renderer and targeting destination nonnegative. Only the
      // lethal hit creates debt, after mitigation and before any healing.
      applyRollingLoss(u, damage) {
        const remaining = this.targetHp(u) - damage;
        u.hpTarget = Math.max(0, remaining);
        if (remaining < 0) u.hpDebt = Math.min(-remaining, u.maxHp * R.balance.overkillFraction);
      }
      // The skill supplies the raw damage budget. Wither belongs to the recipient,
      // regardless of faction or hero class, and never enters a v4 save.
      applyWither(unit, seconds, antiHeal, damageEffect = null) {
        if (!(unit?.hp > 0) || !Number.isFinite(seconds) || seconds <= 0 ||
            !Number.isFinite(antiHeal) || antiHeal <= 0 || antiHeal > 1) return false;
        const effects = this.witherEffects(unit)?.filter(v => v.until > this.s.time) || [];
        const effect = { ...damageEffect, until: this.s.time + seconds, antiHeal };
        // Snapshot armor once per application. Suppression alone never deals damage.
        if (effect.remaining > 0)
          effect.remaining = this.enemyDamageAfterArmor(unit, effect.remaining);
        effects.push(effect);
        this._withers ??= new WeakMap();
        this._withers.set(unit, { zone: this.zoneId, effects });
        return true;
      }
      witherEffects(unit) {
        const state = this._withers?.get(unit);
        return state && state.zone === this.zoneId ? state.effects : null;
      }
      clearWither(unit) {
        this._withers?.delete(unit);
      }
      witherHealingFactor(unit) {
        const effects = this.witherEffects(unit);
        if (!effects || unit.hp <= 0) return 1;
        const suppression = effects.reduce((sum, effect) =>
          sum + (effect.until > this.s.time ? effect.antiHeal : 0), 0);
        return 1 - Math.min(1, suppression);
      }
      // Apply Weaken once at release. A scheduled treatment keeps that budget.
      // Each payment still checks the recipient's current Wither in healHp.
      outgoingHeal(caster, amount) {
        return amount * this.weakenFactor(caster);
      }
      healHp(u, amount) {
        if (!(u.hp > 0 && amount > 0)) return 0;
        // Cap before suppression, including on each tick of scheduled healing.
        const factor = this.witherHealingFactor(u);
        if (factor < 1) amount = Math.min(amount, u.maxHp - this.targetHp(u)) * factor;
        return this.applyHpGain(u, amount);
      }
      // Apply the adjusted gain against rolling HP, offsetting pending damage first.
      applyHpGain(u, amount) {
        if (!(u.hp > 0 && amount > 0)) return 0;
        const before = this.targetHp(u);
        const paid = Math.min(u.hpDebt || 0, amount);
        if (paid > 0) {
          u.hpDebt -= paid;
          if (u.hpDebt > 0) return paid;
          delete u.hpDebt;
        }
        const next = Math.min(u.maxHp, before + (amount - paid));
        if (next >= u.hp) {
          u.hp = next;
          delete u.hpTarget;
          delete u.hpDebt;
        } else u.hpTarget = next;
        if (next > 0) this._fatalHits?.delete(u);
        return paid + (next - before);
      }
      restoreFullHp(u) {
        delete u.hpTarget;
        delete u.hpDebt;
        this._fatalHits?.delete(u);
        u.hp = u.maxHp;
      }
      startOathHeal(u, amount, seconds) {
        if (!(u.hp > 0 && amount > 0)) return false;
        (u.oathHeals ??= []).push({ remaining: this.outgoingHeal(this.hero, amount), seconds });
        this.event('heal', { skillPresentation: true, x: u.x, y: u.y,
          resource: 'health', target: u === this.hero ? 'hero' : u.id });
        return true;
      }
      advanceOathHeals(u, dt) {
        const effects = u.oathHeals;
        if (!effects) return;
        for (let i = effects.length - 1; i >= 0; --i) {
          const h = effects[i];
          const paid = h.remaining * Math.min(1, dt / h.seconds);
          this.healHp(u, paid);
          h.seconds -= dt;
          h.remaining -= paid;
          if (h.seconds <= 1e-9 || h.remaining <= 0) effects.splice(i, 1);
        }
        if (!effects.length) delete u.oathHeals;
      }
      // Follow actual rolling HP, just like High Polish. Healing never removes a layer.
      masonHardness(e) {
        const layers = R.roomCaptains['vale-mason'].mohs;
        const previous = Number.isInteger(e.mohsTier) && layers[e.mohsTier] ? e.mohsTier : 0;
        let tier = previous;
        while (tier + 1 < layers.length && e.hp <= e.maxHp * layers[tier + 1].hp + 1e-9) tier++;
        if (tier > previous) {
          e.mohsTier = tier;
          if (e.hp > 0 && this.enemyVfxEnabled !== false)
            this.effects.push({ type: 'mohs', source: e.id, zone: this.zoneId,
              x: e.x, y: e.y, color: layers[tier].color });
        }
        return layers[tier].reduction;
      }
      // Use simulation seconds, including when resting or travelling. A
      // second hit never adds time. Reaching zero owns all death side effects.
      rollHp(u, dt, enemy = false) {
        if (u.hpTarget == null) return;
        if (u.hp <= 0) {
          delete u.hpTarget;
          delete u.hpDebt;
          this._utilityEffects?.delete(u);
        delete u.oathHeals;
          return;
        }
        const next = u.hp - u.maxHp * R.balance.hpLossPerSecond * dt;
        const rolling = next > u.hpTarget + 1e-9;
        u.hp = rolling ? next : Math.min(u.hp, u.hpTarget);
        // A return or heal before the next hit must not restore shed scales.
        if (enemy && u.type === 'boss' && u.family === 'mire' && u.hp > 0)
          u.mireLowestHpRatio = Math.min(u.mireLowestHpRatio ?? 1, u.hp / u.maxHp);
        if (enemy && u.captainProfile === 'vale-mason' && u.hp > 0) this.masonHardness(u);
        if (rolling) return;
        delete u.hpTarget;
        delete u.hpDebt;
        if (u.hp > 0) return;
        if (u === this.hero && u.class === 'rogue' && !u.rogueEndureUsed) {
          const endure = R.rogueHeroFoundation.endure;
          u.hp = endure.floorHp;
          u.rogueEndureUsed = true;
          u.rogueEndureUntil = this.s.time + endure.duration;
          this._fatalHits?.delete(u);
          this.event('rogueEndure', { actor: 'hero', class: 'rogue', duration: endure.duration, hp: u.hp });
          return;
        }
        delete u.oathHeals;
        this.clearWither(u);
        if (enemy) {
          this.clearEnemyUnderFire(u);
          this.kill(u);
        } else {
          const cause = this._fatalHits?.get(u);
          this._fatalHits?.delete(u);
          this.finishPartyDeath(u, cause);
        }
      }
      combatTargets(includeMortal = false) {
        const z = this.s.zones[this.s.zone];
        const targets = [...(this.heroRescue ? [] : [this.hero]), ...this.activeLivingParty(), ...(z?.escort?.hp > 0 ? [z.escort] : [])];
        return includeMortal ? targets : targets.filter(u => u.hpTarget !== 0);
      }

      // Passive basics assist active leader encounters but cannot start them.
      // Explicit skills retain all existing legal encounter and charge rules.
      automaticHeroTargetAllowed(e) {
        if (!e || this.awaitsHeroAttack(e)) return false;
        return !(e.type === 'boss' || e.captain || e.roomCaptain || e.fieldCaptain) ||
          !!e.aggro;
      }
      // The hold receipt identifies enemies already engaged at charge start;
      // it never changes the persistent campaign or save format.
      chargedEncounterProtected(e) {
        return !!e && (e.type === 'boss' || e.captain || e.roomCaptain);
      }
      chargedEncounterSnapshot() {
        return {
          zone: this.zoneId,
          engaged: this.zone()
            .enemies.filter(
              (e) => this.chargedEncounterProtected(e) && e.hp > 0 && e.aggro && !e.returning,
            )
            .map((e) => ({ id: e.id, fightStart: e.fightStart })),
        };
      }
      invalidChargedOpener(e, receipt) {
        // Direct engine simulations without held-input receipts preserve their
        // existing behavior. Real keyboard and touch charges always pass one.
        return !!(
          receipt &&
          this.chargedEncounterProtected(e) &&
          (receipt.zone !== this.zoneId ||
            !Array.isArray(receipt.engaged) ||
            !receipt.engaged.some(
              (fight) => fight.id === e.id && fight.fightStart === e.fightStart,
            ))
        );
      }

      // One active-time clock for every friendly preparation. The shell injects
      // a pause-aware monotonic clock; headless callers advance the same clock
      // through tick(). No browser clock, actor field or timestamp is saved.
      partyChargeNow() {
        return this._partyChargeClock
          ? this._partyChargeClock()
          : (this._partyChargeTime ?? this.s.time);
      }
      setPartyChargeClock(clock) {
        this._partyChargeClock = clock;
      }
      advancePartyChargeClock(seconds) {
        if (!this._partyChargeClock && Number.isFinite(seconds) && seconds > 0)
          this._partyChargeTime = this.partyChargeNow() + seconds;
      }
      partyChargeRecovery(unit) {
        const remaining = Math.max(
          0,
          (this._partyChargeRecovery?.get(unit) || 0) - this.partyChargeNow(),
        );
        if (!remaining) this._partyChargeRecovery?.delete(unit);
        return remaining;
      }
      // The browser supplies an active-play clock independent of simulation time.
      // Freeze the individual preparation without stopping cooldowns or other actors.
      syncSilencedCompanionCharges() {
        if (!this._companionCharges?.size) return;
        for (const { unit } of this._companionCharges.values()) {
          const cast = this.partyChargeState(unit);
          if (!cast || cast.interrupted) continue;
          if (this.mageSilenceActive(unit)) {
            cast.pausedAt ??= this.partyChargeNow();
            cast.utilitySilenceUntil = this.tacticalStatus(unit, 'silence')?.until || cast.utilitySilenceUntil;
          } else if (cast.pausedAt != null) {
            const elapsed = this.partyChargeNow() - cast.pausedAt;
            const field = this.hero.silenceField;
            const until = Math.max(field?.casterUntil || 0, cast.utilitySilenceUntil || 0);
            const overrun = Math.max(0, this.s.time - (until || this.s.time));
            delete cast.utilitySilenceUntil;
            const held = Math.max(0, elapsed - overrun);
            cast.started += held;
            cast.readyAt += held;
            delete cast.pausedAt;
          }
        }
      }
      partyChargeProgress(unit) {
        const cast = this.partyChargeState(unit);
        return cast
          ? Math.min(
              1,
              Math.max(0, ((cast.pausedAt ?? this.partyChargeNow()) - cast.started) / (cast.readyAt - cast.started)),
            )
          : 0;
      }
      beginPartyCharge(unit, slot) {
        if (!unit || unit.hp <= 0 || (this.concussionActive(unit) && !(unit === this.hero
            ? this.skillReady(slot, true) : this.reserveControlRoll(unit, 'skill2Cd'))) ||
            this.partyChargeRecovery(unit) > 0) return false;
        if (!this._pendingPartyCharges) this._pendingPartyCharges = new Map();
        const started = this.partyChargeNow(),
          duration = unit === this.hero
            ? (this.skillPreparationTime?.(slot) ?? R.chargedSkills.holdSeconds)
            : R.chargedSkills.holdSeconds;
        this._pendingPartyCharges.set(unit, {
          slot,
          started,
          readyAt: started + duration,
          zone: this.zoneId,
          lostHp: 0,
          interrupted: false,
        });
        return true;
      }
      partyChargeState(unit) {
        return this._pendingPartyCharges?.get(unit) || null;
      }
      clearPartyCharge(unit) {
        this._pendingPartyCharges?.delete(unit);
        this._companionCharges?.delete(unit?.id);
      }
      clearPartyCharges() {
        this._pendingPartyCharges?.clear();
        this._companionCharges?.clear();
        this._partyChargeRecovery?.clear();
      }
      recoverPartyCharge(unit, retry = R.chargedSkills.interrupt.recoverySeconds) {
        if (!this._partyChargeRecovery) this._partyChargeRecovery = new Map();
        this._partyChargeRecovery.set(
          unit,
          this.partyChargeNow() + retry,
        );
        // A failed troop charge delays only the next charge. Other
        // companions retain their shared interruption recovery.
        if (unit !== this.hero && (unit.type === 'pet' || unit.charmOrigin))
          unit.skillGlobalCd = Math.max(unit.skillGlobalCd || 0, retry);
        // This marks the next legal first-special opportunity; it never
        // changes the 8/12-second clocks or the interruption recovery.
        this.rememberFailedPetCharge?.(unit);
      }
      recordPartyChargeDamage(unit, actualLostHp) {
        const cast = this.partyChargeState(unit);
        if (!cast || cast.interrupted || !(actualLostHp > 0)) return false;
        // Completion wins an exact deadline tie for both actors. Damage after
        // readiness cannot break preparation; death still clears an unreleased
        // action before respawn/Developer immortality can revive the actor.
        if ((cast.pausedAt ?? this.partyChargeNow()) + 1e-9 >= cast.readyAt) {
          if (unit.hp <= 0) this.clearPartyCharge(unit);
          return false;
        }
        if (unit === this.hero && this.activeWaterball()) return false;
        // Rogue and her companions share in-area charge protection; death still breaks it.
        if (unit.hp > 0 &&
            this.rogueSongBoon?.(unit, 'steadyBeat')?.protection) return false;
        cast.lostHp += actualLostHp;
        const rule = R.chargedSkills.interrupt,
          threshold = Math.max(rule.minimumHp, (unit.maxHp || 1) * rule.hpFraction);
        if (cast.lostHp + 1e-9 < threshold && unit.hp > 0) return false;
        cast.interrupted = true;
        this.recoverPartyCharge(unit);
        this.event('chargeInterrupted', {
          zone: this.zoneId,
          actor: unit === this.hero ? 'hero' : 'companion',
          target: unit === this.hero ? 'hero' : unit.id,
          slot: cast.slot,
          damage: cast.lostHp,
          threshold,
          x: unit.x,
          y: unit.y,
        });
        return true;
      }

      // Shared tactical observations and authored damage/targeting safeguards.
      tacticalClearBurst(e = null) {
        if (!this._tacticalBurstWindow) return;
        if (e) this._tacticalBurstWindow.delete(e.id);
        else this._tacticalBurstWindow.clear();
      }

      tacticalCompressDamage(e, rawDamage) {
        const config = R.tacticalFoundation.burstCompression;
        if (!config?.enabled) return rawDamage;
        const tier = this.tacticalProtectionTier(e);
        const profile = config.tiers[tier];
        if (!profile) return rawDamage;

        // This is a transient, target-specific sliding window shared by all
        // hero/companion hits, not per-skill, per-attacker or per-attack cooldown.
        if (!this._tacticalBurstWindow) this._tacticalBurstWindow = new Map();
        const now = this.s.time || 0;
        const recent = this._tacticalBurstWindow.get(e.id) || [];
        const cutoff = now - config.windowSeconds;
        while (recent.length && recent[0].time <= cutoff) recent.shift();
        const beforeRaw = recent.reduce((total, hit) => total + hit.raw, 0);
        const hp = Math.max(1, e.maxHp || e.baseHp || 1);
        // A genuinely exposed opening remains valuable; ordinary attack windows
        // and existing scripted defenses keep their original multipliers.
        const opening = (e.open || 0) > 0 ? config.openingMultiplier : 1;
        const knee = hp * profile.knee * opening;
        const tail = hp * profile.tail * opening;
        const curve = (raw) => (raw <= knee ? raw : knee + tail * Math.log1p((raw - knee) / tail));
        const compressed = Math.max(
          0,
          Math.min(rawDamage, curve(beforeRaw + rawDamage) - curve(beforeRaw)),
        );
        recent.push({ time: now, raw: rawDamage });
        this._tacticalBurstWindow.set(e.id, recent);
        return compressed;
      }

      tacticalClearThreat(e = null) {
        if (!this._tacticalThreat) return;
        if (e) this._tacticalThreat.delete(e.id);
        else this._tacticalThreat.clear();
      }

      tacticalPruneThreat(e) {
        const ledger = this._tacticalThreat?.get(e?.id);
        if (!ledger) return null;
        const cutoff = (this.s.time || 0) - R.tacticalFoundation.threatWindowSeconds;
        for (const [source, hits] of ledger) {
          while (hits.length && hits[0].time < cutoff) hits.shift();
          if (!hits.length) ledger.delete(source);
        }
        if (!ledger.size) {
          this._tacticalThreat.delete(e.id);
          return null;
        }
        return ledger;
      }

      tacticalThreatSnapshot(e) {
        const ledger = this.tacticalPruneThreat(e);
        if (!ledger) return [];
        return [...ledger.entries()]
          .map(([source, hits]) => ({
            source,
            damage: hits.reduce((total, hit) => total + hit.damage, 0),
            lastHit: hits[hits.length - 1].time,
          }))
          .sort((a, b) => b.damage - a.damage || a.source.localeCompare(b.source));
      }

      tacticalRecordHit(e, source, damage) {
        if (!e || !Number.isFinite(damage) || damage <= 0) return;
        const actor =
          source === 'hero'
            ? 'hero'
            : this.s.party.find((unit) => unit.id === source && unit.hp > 0)?.id;
        if (!actor) return;
        if (!this._tacticalThreat) this._tacticalThreat = new Map();
        const ledger = this.tacticalPruneThreat(e) || new Map();
        const now = this.s.time || 0;
        const hits = ledger.get(actor) || [];
        const last = hits[hits.length - 1];
        if (last && last.time === now) last.damage += damage;
        else hits.push({ time: now, damage });
        // Keep the transient observation cache bounded even in extreme rapid-hit cases.
        if (hits.length > 128) hits.splice(0, hits.length - 128);
        ledger.set(actor, hits);
        this._tacticalThreat.set(e.id, ledger);
      }

      noteEnemyUnderFire(e, source, origin, actualDamage) {
        if (!(actualDamage > 0) || e.hp <= 0) return;
        // PR #516 must never reinterpret an earlier hit as an attack on a
        // refuge the monster reached later. Only real damage taken WHILE
        // anchored and outside the close Rogue response radius requests a
        // fresh tactical assessment. This state remains unsaved/transient.
        const regroup = this.tacticalRogueRegroup(e);
        if (regroup?.phase === 'anchored' && dist(origin, e) > this.tacticalResponseRange(e))
          regroup.hitWhileAnchored = true;
        const previous = underFireAlerts.get(e);
        const realAttacker =
          source === 'hero' ||
          this.s.party.some((unit) => unit.id === source && unit.hp > 0);
        underFireAlerts.set(e, {
          zone: this.zoneId,
          source: realAttacker ? source : null,
          // Impact direction is remembered briefly; it is not live tracking
          // through walls or an expansion of passive detection.
          x: origin.x,
          y: origin.y,
          expires: this.s.time + 4,
          nextSidestep: previous?.zone === this.zoneId ? previous.nextSidestep : 0,
        });
        if (realAttacker && e.ranged && (e.pack || e.eliteKey) && e.hpTarget !== 0 && this.enemyHealProfile(e))
          this.assignHealerProtection(e, underFireAlerts.get(e), origin);
      }

      enemyUnderFireAlert(e) {
        const alert = underFireAlerts.get(e);
        if (!alert) return null;
        if (
          e.hp <= 0 ||
          !e.aggro ||
          e.returning ||
          alert.zone !== this.zoneId ||
          alert.expires < this.s.time
        ) {
          underFireAlerts.delete(e);
          return null;
        }
        return alert;
      }

      clearEnemyUnderFire(e) {
        underFireAlerts.delete(e);
      }

      // When a real ranged hit has engaged a monster but pursuit cannot find
      // a route, try a bounded local step. This is a defensive response, not
      // a teleport, wall bypass, remote attack or new aggro range.
      enemyUnderFireSidestep(e, dt, territory) {
        const alert = this.enemyUnderFireAlert(e);
        if (
          !alert ||
          !e.home ||
          !(dt > 0) ||
          e.telegraph ||
          e.motion ||
          e.rangedAim ||
          this.s.time < alert.nextSidestep
        )
          return false;
        alert.nextSidestep = this.s.time + 1.25;
        const away = Math.atan2(e.y - alert.y, e.x - alert.x);
        for (const offset of [Math.PI / 2, -Math.PI / 2, 0, Math.PI / 4, -Math.PI / 4]) {
          const angle = away + offset;
          const point = { x: e.x + Math.cos(angle) * 48, y: e.y + Math.sin(angle) * 48 };
          if (dist(point, e.home) > territory || !this.clearSegment(e, point)) continue;
          const before = { x: e.x, y: e.y };
          this.move(e, point, 125, dt);
          if (dist(before, e) > 0.1) return true;
        }
        return false;
      }

      tacticalActiveTargetCount(e) {
        if (!e || !e.aggro || e.hp <= 0) return 0;
        const now = this.s.time || 0;
        const recent = this.tacticalThreatSnapshot(e);
        const attackingHero =
          this.hero.hp > 0 &&
          dist(this.hero, e) <= 520 &&
          this.line(this.hero, e) &&
          ((this.basicComboTargetId === e.id && now - this.basicComboAt <= 2.2) ||
            recent.some((entry) => entry.source === 'hero' && now - entry.lastHit <= 2.2));
        let count = attackingHero ? 1 : 0;
        for (const u of this.activeLivingParty()) {
          if (u.order || this.s.recallActive || dist(u, e) > 640) continue;
          if (this._tacticalPartyTargets?.get(u.id) === e.id) count++;
        }
        return count;
      }

      // Bounded, unsaved, actor-scoped Weaken. Reads never refresh.
      weakenState(unit) {
        const state = unit && this._weakens?.get(unit);
        let count = 0, until = 0;
        if (unit?.hp > 0 && !unit.neutral && !unit.returning && state?.zone === this.zoneId)
          for (const end of state.expiries) {
            if (end <= this.s.time) continue;
            count++;
            until = Math.max(until, end);
          }
        return { count, fraction: count / 10, until };
      }
      applyWeaken(unit, stacks, seconds) {
        if (!unit || !(unit.hp > 0) || unit.neutral || unit.returning || this.peace ||
            !Number.isFinite(stacks) || stacks < 1 ||
            !Number.isFinite(seconds) || seconds <= 0) return 0;
        const previous = this._weakens?.get(unit);
        const expiries = previous?.zone === this.zoneId
          ? previous.expiries.filter(end => end > this.s.time) : [];
        const admitted = Math.min(7 - expiries.length, Math.floor(stacks));
        if (admitted <= 0) return 0;
        for (let i = 0; i < admitted; i++) expiries.push(this.s.time + seconds);
        if (!this._weakens) this._weakens = new WeakMap();
        this._weakens.set(unit, { zone: this.zoneId, expiries });
        return admitted;
      }
      cleanseWeaken(unit, count = Infinity) {
        const state = unit && this._weakens?.get(unit);
        if (!state || state.zone !== this.zoneId || !(count > 0)) return 0;
        const live = state.expiries.filter(end => end > this.s.time).sort((a, b) => b - a);
        const removed = Math.min(live.length, Math.floor(count));
        const expiries = live.slice(removed);
        if (expiries.length) this._weakens.set(unit, { zone: this.zoneId, expiries });
        else this._weakens.delete(unit);
        return removed;
      }
      // Freeze outgoing potency when the heal is committed. Wither belongs
      // to the patient and is evaluated on each actual payment instead.
      outgoingHeal(caster, amount) {
        return amount * this.weakenFactor(caster);
      }
      enemyInstantHeal(caster, patient, amount) {
        return this.outgoingHeal(caster, amount) * this.rogueEnemyHealingFactor(patient);
      }
      clearWeaken(unit) {
        this._weakens?.delete(unit);
      }
      weakenFactor(unit) {
        return 1 - this.weakenState(unit).fraction;
      }
      // Derived offense only: no mutation of permanent or support stats.
      // A released projectile supplies its actor's already captured factor.
      effectiveDamage(actor, baseDamage, releaseFactor) {
        return baseDamage * (releaseFactor ?? this.weakenFactor(actor));
      }
      snapshotProjectileWeaken(projectile, owner) {
        projectile.weakenAtRelease ??= this.weakenFactor(owner);
      }
      queueFriendlyProjectile(owner, projectile) {
        if (!(projectile.delay > 0))
          this.snapshotProjectileWeaken(projectile, owner);
        this.s.projectiles.push(projectile);
      }
      weakenedEnemyDamage(e, aura = this.enemyLeaderAuraBonuses(e)) {
        return this.effectiveDamage(e, this.enemyAttackDamage(e) * (100 + aura.powerPercent) / 100);
      }
      enemyBaseArmor(e) {
        if (!e || this.s.mode === 'arena' || e.neutral) return 0;
        const a = R.enemyArmor, ranged = e.ranged ? 1 : 0,
          ring = e.form === 'ringleader', slot = ranged + (ring ? 2 : 0);
        if (e.type === 'boss') {
          if (e.form === 'true' && this.s.phase === 'awakening' && a.awakened[e.family])
            return a.awakened[e.family].boss;
          return a.boss[e.family]?.[e.form === 'true' ? 1 : 0] ?? 0;
        }
        if (e.type !== 'mob') return 0;
        if (e.captain || e.roomCaptain || e.fieldCaptain)
          return a.captain[e.captainProfile] ?? a.captain[this.zoneId] ?? 0;
        if (e.treasurySummon) return a.broodling[ranged];
        if (e.summon) {
          const owner = this.zone().enemies.find(u => u.id === e.owner);
          if (e.rogueEmergencyReinforcement) {
            if (owner?.awakenedGuard) return a.awakened[this.zoneId]?.guards[ranged] ?? 0;
            if (owner?.guard) return a.guardian[e.species]?.[ranged] ?? 0;
            const row = a.backup[e.species];
            return (ranged && !owner?.ranged ? row?.[2] : undefined) ?? row?.[ranged] ?? 0;
          }
          if (owner?.type === 'boss') {
            const awakened = this.s.phase === 'awakening' && owner.form === 'true' &&
              a.awakened[owner.family];
            if (awakened) return awakened.summons[ring ? 1 : 0];
            return a.boss[owner.family]?.[ring ? 4 : e.trueSummon ? 3 : 2] ?? 0;
          }
        }
        if (e.awakenedGuard) return a.awakened[this.zoneId]?.guards[slot] ?? 0;
        return (e.guard ? a.guardian : a.regular)[e.species]?.[slot] ?? 0;
      }
      enemyArmor(e) {
        const base = this.enemyBaseArmor(e);
        if (!base) return 0;
        // Integer percentages avoid rounding exact products up by a point.
        return Math.ceil(base * (100 + this.enemyLeaderAuraBonuses(e).powerPercent) / 100);
      }
      enemyDamageAfterArmor(e, amount) {
        const armor = this.enemyArmor(e);
        return armor ? this.damageAfterArmor(e, amount, armor) : amount;
      }
      damageAfterArmor(target, amount, armor) {
        return Math.max(3, amount - armor * this.armorEffectivenessFor(target));
      }
      tacticalHighestThreatTarget(e, fallback = this.hero) {
        const ledger = this.tacticalThreatSnapshot(e),
          now = this.s.time || 0,
          // Only a real, recent HP hit can expand a Rogue cast's target
          // selection. An idle or merely ordered ranged actor still uses the
          // original 360/500 range, so this does not enlarge passive aggro.
          recentAttackers = new Set(
            ledger.filter((hit) => now - hit.lastHit <= 2.2).map((hit) => hit.source),
          ),
          baseRange = Math.max(
            e.type === 'boss' ? 500 : 360,
            this.enemyRanged(e) && this.enemyFort(e) ? this.enemyRangedRange(e) : 0,
          ),
          // Match the existing Rogue move's legal reach; do not increase it.
          moveRange = e.type === 'boss'
            ? R.enemyRogueGeometry.acquisition.boss
            : e.captain || e.roomCaptain
              ? R.enemyRogueGeometry.acquisition.captain
              : R.enemyRogueGeometry.acquisition.other,
          candidates = this.combatTargets(true).filter(
            (u) =>
              u.hp > 0 && !this.tacticalHidden(u) &&
              dist(e, u) <=
                (e.aggro && recentAttackers.has(u === this.hero ? 'hero' : u.id)
                  ? Math.max(baseRange, moveRange)
                  : baseRange) &&
              this.enemyRangedLine(e, u),
          );
        for (const record of ledger) {
          const found = candidates.find((u) => (u === this.hero ? 'hero' : u.id) === record.source);
          if (found) return found;
        }
        return candidates.includes(fallback) ? fallback : candidates[0] || null;
      }

      tacticalDirectTargetable(e, control = false) {
        return !!e && !this.abyssAirborne(e) && (e.hpTarget !== 0 || (control && e.hp > 0 && !e.returning)) &&
          (e.rogueDustCoverUntil || 0) <= (this.s.time || 0);
      }

      tacticalDropDustTarget(e, mortal = false) {
        if (!e?.id) return;
        // Direct target selection is invalid immediately, not merely at the
        // moment damage would land. Other foes remain auto-targetable.
        if (this.s.heroTarget === e.id) this.s.heroTarget = null;
        if (this.manualHeroTargetId === e.id) {
          this.manualHeroTargetId = null;
          this.manualHeroTargetLocked = false;
          this.manualHeroTargetZone = null;
        }
        if (this.hero.order?.tapEnemy === e.id ||
            (this.hero.order?.type === 'attack' && this.hero.order.id === e.id))
          this.hero.order = null;
        if (this.basicComboTargetId === e.id) this.resetBasicCombo();
        for (const u of this.s.party) {
          if (u.order?.type === 'attack' && u.order.id === e.id) u.order = null;
        }
        if (this._tacticalPartyTargets)
          for (const [id, targetId] of this._tacticalPartyTargets)
            if (targetId === e.id) this._tacticalPartyTargets.delete(id);
        if (mortal) {
          if (this.hero.order?.type === 'skill-approach' && this.hero.order.id === e.id &&
              !this.canControlDying(this.hero.order.slot, this.hero.order.charged))
            this.hero.order = null;
          return;
        }
        // Already launched single-target shots are abandoned. Area effects
        // retain their own hit geometry and remain able to damage the goblin.
        this.s.projectiles = this.s.projectiles.filter(
          (p) => p.source === 'enemy' || p.target !== e.id,
        );
      }
      tacticalProtectionTier(e) {
        if (e?.type === 'boss') return e.form === 'true' ? 'trueBoss' : 'boss';
        if (e?.captain || e?.roomCaptain) return 'captain';
        if (e?.form === 'ringleader') return 'ringleader';
        if (e?.guard) return 'guardian';
        return 'ordinary';
      }

      tacticalRegroupCandidates(e) {
        if (!e || !this.zone()?.enemies) return [];
        const radius = R.tacticalFoundation.awarenessRadius;
        // Awareness crosses packs; tacticalBeginRogueRegroup separately checks
        // route length, collision and protected-town safety before movement.
        return this.zone()
          .enemies.filter(
            (ally) =>
              ally !== e &&
              ally.hp > 0 &&
              !ally.neutral &&
              !ally.returning &&
              !['travel', 'escape', 'extended'].includes(this.tacticalRogueRegroup(ally)?.phase) &&
              dist(ally, e) <= radius,
          )
          .sort((a, b) => dist(a, e) - dist(b, e) || a.id.localeCompare(b.id));
      }

      tacticalRegroupGroups(e) {
        if (!e) return [];
        const groups = new Map();
        for (const ally of this.tacticalRegroupCandidates(e)) {
          const key = ally.pack || ally.id;
          if (!groups.has(key)) groups.set(key, { key, members: [], distance: Infinity });
          const group = groups.get(key);
          group.members.push(ally);
          group.distance = Math.min(group.distance, dist(e, ally));
        }
        // A group assessment, not a retreat destination or an order to engage.
        // Any one reachable ally can be sufficient. Favor close support first;
        // group size only breaks a proximity tie. Actual path viability is
        // checked when a specific regroup destination is requested.
        return [...groups.values()].sort(
          (a, b) =>
            a.distance - b.distance ||
            b.members.length - a.members.length ||
            a.key.localeCompare(b.key),
        );
      }

      tacticalPresentOpponents(e) {
        const radius = R.tacticalFoundation.presenceRadius;
        // Count directly; no filtered array is retained between assessments.
        let count = this.hero.hp > 0 && dist(this.hero, e) <= radius ? 1 : 0;
        for (const u of this.activeLivingParty())
          if (!u.order && !this.s.recallActive && dist(u, e) <= radius) count++;
        return count;
      }

      tacticalLocalSupport(e) {
        // Preserve every live eligibility test without allocating a roster.
        let count = 0;
        for (const ally of this.liveZone().enemies)
          if (
            ally.hp > 0 &&
            !ally.neutral &&
            !ally.returning &&
            !['travel', 'escape', 'extended'].includes(this.tacticalRogueRegroup(ally)?.phase) &&
            dist(ally, e) <= R.tacticalFoundation.supportRadius + 35
          ) count++;
        return count;
      }

      tacticalRogueWounded(e) {
        // Bosses and captains retain their own phase/summon mechanics. Ordinary,
        // guardian and ringleader monsters can seek support when badly hurt.
        return !!(
          e &&
          e.hp > 0 &&
          e.maxHp > 0 &&
          e.type !== 'boss' &&
          !e.captain &&
          !e.roomCaptain &&
          (e.type === 'mob' || e.guard || e.form === 'ringleader') &&
          e.hp / e.maxHp < R.tacticalFoundation.woundedThreshold
        );
      }

      tacticalRogueEligibility(e, activeTargetCount = 0) {
        const config = R.tacticalFoundation;
        if (!e || !this.hero || e.hp <= 0 || this.peace) return false;
        if (this.tacticalPresentOpponents(e) === 0 && activeTargetCount === 0) return false;
        const difference = e.level - this.hero.level;
        if (difference >= config.outlevelProtection) return false;
        if (this.tacticalRogueWounded(e)) return true;
        if (difference <= -config.heroLevelDisadvantageMinimum) return true;

        const pressured = activeTargetCount >= config.simultaneousPressureSources;
        if (e.type !== 'boss' && !e.captain && !e.roomCaptain) return pressured;
        const summonProfile = e.type === 'boss' ? true : !!this.captainProfile(e)?.summon;
        if (!summonProfile || difference !== 0) return pressured;

        const living = this.zone().enemies.filter(
          (unit) => unit.summon && unit.owner === e.id && unit.hp > 0,
        ).length;
        const depleted = living <= config.summonSupportThreshold && (e.summonCd || 0) > 0;
        // Cunning status requires an explicit authored entry in the live rules.
        const cunningKey = e.captainProfile || e.family;
        const cunning = config.cunningEnemies.includes(cunningKey);
        return depleted && (pressured || cunning);
      }

      // Dizzy stack strength is one scalar per actor. Each extra hit suppresses
      // recovery with diminishing returns, without timers or work per stack.
      // Split the final frame at Dizzy expiry to keep recovery frame-rate stable.
      cooldownRecoveryElapsed(unit, dt, enemy = false, special = false, ordinary = false) {
        if (!Number.isFinite(dt) || dt <= 0) return 0;
        const slow = !ordinary && Number.isFinite(unit?.dizzy) ? Math.max(0, unit.dizzy) : 0;
        const base = enemy
          ? R.cooldownBalance.enemySlowRecoveryMultiplier
          : R.cooldownBalance.slowRecoveryMultiplier;
        const perStack = enemy
          ? R.cooldownBalance.enemySlowStackPenalty
          : R.cooldownBalance.slowStackPenalty;
        const recordedStacks = Number.isFinite(unit?.dizzyStacks)
          ? Math.max(1, Math.floor(unit.dizzyStacks))
          : 1;
        const stacks = enemy
          ? Math.min(R.cooldownBalance.enemyDizzyMaxStacks, recordedStacks)
          : Math.min(R.cooldownBalance.partyDizzyMaxStacks, recordedStacks);
        const rawRecovery = base / (1 + (stacks - 1) * perStack);
        // The station softens Dizzy only while Rogue or a companion is inside.
        const station = !enemy && slow > 0
          ? this.rogueStationProtection?.(unit) : null;
        const recovery = rawRecovery + (1 - rawRecovery) *
          (station?.resistance || 0);
        // Both clocks stop together. Frozen time never becomes bypassable Dizzy debt.
        const held = this.concussionOverlap(unit, dt);
        const elapsed = dt - held - Math.max(0, Math.min(dt, slow) - held) * (1 - recovery);
        // One native elapsed-time owner: movement song helps all party clocks;
        // borrowed-time helps special clocks only; every live song contributes.
        const quick = enemy ? null : this.rogueSongBoon?.(unit, 'quickstep');
        const borrowed = special && !enemy
          ? this.rogueSongBoon?.(unit, 'borrowedTime') : null;
        const songRecovery = (quick?.recovery || 0) + (borrowed?.specialRecovery || 0);
        // B1: bound positive cooldown feedback, not the song instances.
        return elapsed * (1 + Math.min(R.rogueHeroFoundation.songMaxRecoveryBonus, songRecovery));
      }

      // Absolute encounter-clock readiness deadlines need the same recovery
      // adjustment as remaining-second timers, including when a deadline falls
      // inside the current frame. Never extend an already-ready ability.
      slowCooldownReadyAt(unit, readyAt, dt, enemy = false) {
        if (!Number.isFinite(readyAt) || !Number.isFinite(dt) || dt <= 0) return readyAt;
        const frameStart = this.s.time - dt;
        if (readyAt <= frameStart) return readyAt;
        const remaining = readyAt - frameStart;
        return this.s.time + Math.max(0, remaining - this.cooldownRecoveryElapsed(unit, dt, enemy));
      }

      // Store only the difference between clocks. Unrelated cooldown edits
      // (including Stolen Beat) therefore still affect ordinary readiness.
      addDizzyDebt(unit, key, seconds) {
        if (!(seconds > 0)) return;
        const debt = unit.dizzyDebt ||= {};
        debt[key] = (debt[key] || 0) + seconds;
      }
      controlTick(u, key, remaining, elapsed, ordinary, roll = true) {
        if (remaining > 0 && !ordinary && this.concussionActive(u)) return remaining;
        const left = Math.max(0, (remaining || 0) - elapsed);
        if (!left) {
          if (u.dizzyDebt) {
            if (remaining > 0 && (u.dizzyDebt[key] > 0 || ordinary > elapsed) &&
                (roll || u === this.hero && key.startsWith('tap')))
              this.reserveControlRoll(u, key);
            delete u.dizzyDebt[key];
          }
          return 0;
        }
        this.addDizzyDebt(u, key, Math.min(left, ordinary - elapsed));
        if (u.dizzyDebt?.[key] >= left - 1e-9) {
          u.dizzyDebt[key] = left;
          if (roll && this.reserveControlRoll(u, key)) {
            delete u.dizzyDebt[key];
            return 0;
          }
        }
        return left;
      }
      // A reservation has no VFX, resource cost or target. Both success and
      // failure survive retries, target changes and v4 serialization.
      reserveControlRoll(u, key) {
        if (u.controlRolls?.[key]) return u.controlRolls[key].critical;
        const party = u === this.hero || this.s.party.includes(u);
        const session = party ? this._criticalPartyNative : this._criticalWorldNative;
        if (!session?.reserve) return false;
        const source = u === this.hero ? 'hero' : u.id;
        const { critical, chance } = session.reserve(this, key, source);
        (u.controlRolls ||= {})[key] = { critical, chance };
        return critical;
      }
      consumeControlRoll(source, action, supportClock = 'supportHealCd') {
        const world = action.startsWith('world/');
        const u = source === 'hero' ? this.hero :
          (world ? this.zone().enemies : this.s.party).find(x => x.id === source);
        if (!u?.dizzyDebt && !u?.controlRolls) return null;
        const move = action.split('/').pop();
        let key;
        if (u === this.hero) {
          key = move === 'auto' ? 'basicCd' :
            (move.endsWith('-tap') ? 'tap' : 'hold') + (parseInt(move, 10) - 1);
        } else if (world) {
          key = action.includes('/basic/') ? this.enemyBasicClock(u) :
            action.includes('/support/') ? supportClock :
            action.includes('/rogue/') ? 'rogue' :
            u.type === 'boss' || u.captain || u.roomCaptain ? 'cd' : 'specialCd';
        } else {
          key = move === 'heal' ? this.companionHealClock(u) :
            action.startsWith('charm/heritage/') ? 'skill3Cd' :
            action.startsWith('charm/night/') ? 'skillNightCd' :
            action.startsWith('charm/rogue/') ? (move === 'signature' ? 'skill2Cd' : 'skill1Cd') :
            ({ basic:'cd', first:'skill1Cd', second:'skill2Cd', 1:'skill1Cd',
              2:'skill2Cd', guard:'survivalCd', mana:'manaCd' })[move];
        }
        // An actual release starts a fresh clock. A shared charged use
        // starts both, while a tap never resets a separate charged timer.
        if (u.dizzyDebt) {
          delete u.dizzyDebt[key];
          if (key.startsWith('skill')) delete u.dizzyDebt.skillGlobalCd;
          if (u === this.hero && key.startsWith('hold') && !this.independentSkillForms(parseInt(move, 10)))
            delete u.dizzyDebt['tap' + (parseInt(move, 10) - 1)];
        }
        const sample = u.controlRolls?.[key];
        if (!sample) return null;
        delete u.controlRolls[key];
        return { ...sample, key: action, domain: world ? 'world' : 'party' };
      }
      clearControl(u) {
        delete u.dizzy;
        delete u.dizzyStacks;
        delete u.rogueSlow;
        delete u.slowStacks;
        u.slow = 0;
      }
      tickControl(u, dt) {
        for (const effect of ['slow', 'dizzy']) {
          if (u[effect] > 0) u[effect] = Math.max(0, u[effect] - dt);
          if (!u[effect]) delete u[effect + 'Stacks'];
        }
        if (u.rogueSlow > 0) {
          u.rogueSlow = Math.max(0, u.rogueSlow - dt);
          if (!u.rogueSlow) delete u.rogueSlow;
        }
      }
      // An eligible call may take its ordinary turn without making an
      // impaired strike ready. A pause unrelated to Dizzy still blocks it.
      ordinaryReady(u, key) {
        if (u[key] > 0 && this.concussionActive(u)) return false;
        return (u[key] || 0) <= (u.dizzyDebt?.[key] || 0) + 1e-9;
      }
      companionReady(u, key, global = false) {
        if (u.hp <= 0 || !this.ordinaryReady(u, key) || (global && !this.ordinaryReady(u, 'skillGlobalCd')))
          return false;
        if (!(u[key] > 0 || (global && u.skillGlobalCd > 0) || this.concussionActive(u))) return true;
        return this.reserveControlRoll(u, key);
      }
      callsForHelp(e) {
        return e.form === 'ringleader' || !!this.commanderCall(e);
      }
      commanderCall(e) {
        const profiles = R.tacticalFoundation.rogueSignatures;
        return (e.type === 'boss' ? profiles.bosses[e.family] :
          profiles.captains[e.captainProfile])?.reinforceSpecies;
      }
      appliesDizzy(e) {
        return !!e && (e.type === 'boss' || e.captain || e.roomCaptain ||
          e.fieldCaptain || e.form === 'ringleader');
      }
      applyHostileControl(unit, seconds, source, diagnostic = null) {
        const e = typeof source === 'object' ? source :
          this.zone().enemies.find(enemy => enemy.id === source);
        return this.appliesDizzy(e) ? this.applyDizzy(unit, seconds, diagnostic)
          : this.applySlow(unit, seconds, diagnostic);
      }
      slowDamageFactor(unit, receipt) {
        return unit?.slow > 0 && !receipt?.critical
          ? Math.max(0, 1 - R.cooldownBalance.slowDamagePenalty * (unit.slowStacks || 1)) : 1;
      }
      applySlow(unit, seconds, diagnostic = null) {
        return this.applyControl(unit, seconds, false, diagnostic);
      }
      applyDizzy(unit, seconds, diagnostic = null) {
        return this.applyControl(unit, seconds, true, diagnostic);
      }
      applyControl(unit, seconds, dizzy, diagnostic) {
        if (
          !unit ||
          unit.hp <= 0 ||
          (unit.immune || 0) > 0 ||
          this.peace ||
          !Number.isFinite(seconds) ||
          seconds <= 0
        )
          return false;
        // Preventive only: resolve the new application at contact. Raising
        // the shield never changes an existing Slow episode or cooldown debt.
        const duration = (seconds + (dizzy ? R.cooldownBalance.slowDurationBonusSeconds : 0)) *
          this.ordinaryStatusResidual(unit);
        if (!dizzy) {
          unit.slowStacks = unit.slow > 0 ? (unit.slowStacks || 1) + 1 : 1;
          unit.slow = Math.max(unit.slow || 0, duration);
          if (diagnostic) Object.assign(diagnostic, { appliedDuration: duration, appliedDebt: 0 });
          return true;
        }
        const alreadySlowed = Number.isFinite(unit.dizzy) && unit.dizzy > 0;
        const priorStacks = Number.isFinite(unit.dizzyStacks)
          ? Math.max(1, Math.floor(unit.dizzyStacks))
          : 1;
        const isHero = unit === this.hero;
        const isCompanion = !isHero && this.s.party.includes(unit);
        const isEnemy = !isHero && !isCompanion;
        const maxStacks = isEnemy ? R.cooldownBalance.enemyDizzyMaxStacks : R.cooldownBalance.partyDizzyMaxStacks;
        // An uninterrupted Dizzy episode has finite stack/debt pressure.
        // Additional hits refresh duration without further debt.
        const earnsDebt = !alreadySlowed || priorStacks < maxStacks;
        unit.dizzyStacks = alreadySlowed ? Math.min(maxStacks, priorStacks + 1) : 1;
        unit.dizzy = Math.max(alreadySlowed ? unit.dizzy : 0, duration);
        const debt = earnsDebt
          ? duration *
            (isEnemy ? R.cooldownBalance.enemySlowDebtFraction : R.cooldownBalance.slowDebtFraction)
          : 0;
        if (debt && isHero) {
          if (unit.class === 'ranger') {
            if (unit.hawkRetreatCd > 0) unit.hawkRetreatCd += debt;
            if (unit.hawkHealCd > 0) unit.hawkHealCd += debt;
          }
          for (const timers of [unit.cd, unit.chargedCd || []])
            for (let i = 0; i < timers.length; i++) if (timers[i] > 0) {
              this.addDizzyDebt(unit, (timers === unit.cd ? 'tap' : 'hold') + i, debt);
              timers[i] += debt;
            }
          if (unit.basicCd > 0) {
            this.addDizzyDebt(unit, 'basicCd', debt);
            unit.basicCd += debt;
          }
        } else if (debt) {
          for (const key of isEnemy ? SLOW_ENEMY_COOLDOWNS : SLOW_COMPANION_COOLDOWNS)
            if (Number.isFinite(unit[key]) && unit[key] > 0 && key !== 'summonCd') {
              this.addDizzyDebt(unit, key, debt);
              unit[key] += debt;
            }
        }
        if (isEnemy && debt) {
          const rogueReady = this._tacticalRogueNext?.get(unit.id);
          if (Number.isFinite(rogueReady) && rogueReady > this.s.time) {
            this.addDizzyDebt(unit, 'rogue', debt);
            if (!this.callsForHelp(unit)) this._tacticalRogueNext.set(unit.id, rogueReady + debt);
          }
          for (const key of SLOW_ENEMY_DEADLINES)
            if (Number.isFinite(unit[key]) && unit[key] > this.s.time) unit[key] += debt;
        }
        // Preserve the actual earned amount for source-attributed Rogue reports.
        if (diagnostic) {
          diagnostic.appliedDebt = debt;
          diagnostic.appliedDuration = duration;
        }
        if (!diagnostic?.deferPartyDiagnostic)
          this.partyDiagnosticsRecordSlow?.(unit, diagnostic, duration, debt);
        return true;
      }

      // Combat-only deadlines. Never attach new fields to serialized actors.
      tacticalCritical(spec, receipt) {
        if (!spec || !receipt?.critical) return spec;
        const session = receipt.group === 'world' ? this._criticalWorldNative : this._criticalPartyNative;
        const key = spec.enhanced;
        return { ...spec, [key]: session.enhance(receipt, spec[key], spec.lever) };
      }
      tacticalStatus(unit, key) {
        const value = this._utilityEffects?.get(unit)?.[key];
        return value && value.zone === this.zoneId && value.until > this.s.time &&
          unit.hp > 0 && !unit.returning && !unit.neutral && !this.peace ? value : null;
      }
      tacticalGrant(unit, key, seconds, power = 1) {
        this._utilityEffects ??= new WeakMap();
        let effects = this._utilityEffects.get(unit);
        if (!effects) this._utilityEffects.set(unit, effects = {});
        effects[key] = { zone: this.zoneId, power,
          until: Math.max(this.s.time + seconds, this.tacticalStatus(unit, key)?.until || 0) };
      }
      tacticalHaste(unit) {
        return 1 + (this.tacticalStatus(unit, 'haste')?.power || 0);
      }
      tacticalHidden(unit) {
        return (unit?.rogueDustCoverUntil || 0) > this.s.time || !!this.tacticalStatus(unit, 'cover');
      }
      tacticalRallyRecipient(unit, move) {
        unit.pursuitBurst = Math.max(unit.pursuitBurst || 0, move.rallySeconds);
        const guard = R.tacticalUtility[move.name]?.guard;
        if (guard) this.applyWard(unit, 'rearguard', guard, this.s.time + move.rallySeconds);
        this.tacticalGrant(unit, 'rally', move.rallySeconds);
      }
      tacticalSelf(actor, spec, friendly) {
        if (!actor || actor.hp <= 0 || actor.returning || actor.neutral) return;
        if (spec.haste) this.tacticalGrant(actor, 'haste', spec.seconds, spec.haste);
        if (spec.ward) this.applyWard(actor, 'maneuver', spec.ward, this.s.time + (spec.wardSeconds || spec.seconds));
        if (spec.cover) {
          if (friendly) this.tacticalGrant(actor, 'cover', spec.cover);
          else {
            actor.rogueDustCoverUntil = Math.max(actor.rogueDustCoverUntil || 0, this.s.time + spec.cover);
            this.tacticalDropDustTarget(actor);
          }
        }
        if (friendly && spec.rally) {
          for (const ally of this.activeLivingParty()) {
            if (ally !== actor && dist(actor, ally) <= R.tacticalFoundation.supportRadius && this.line(actor, ally))
              this.tacticalGrant(ally, 'rally', spec.rally);
          }
        }
      }
      tacticalEffect(actor, unit, spec, friendly, push) {
        if (spec.weaken) this.applyWeaken(unit, spec.weaken, spec.seconds);
        if (spec.wither) this.applyWither(unit, spec.seconds, spec.wither);
        if (spec.slow) this.applySlow(unit, spec.slow);
        if (spec.dizzy) this.applyDizzy(unit, spec.dizzy);
        if (spec.root) this.tacticalGrant(unit, 'root', spec.root);
        if (spec.silence) {
          this.tacticalGrant(unit, 'silence', spec.silence);
          this.syncSilencedCompanionCharges();
        }
        if (friendly && (unit.type !== 'mob' || unit.form !== 'normal' ||
            unit.captain || unit.roomCaptain || unit.fieldCaptain)) return;
        if (spec.scatter) this.tacticalBeginScatter(actor, unit, push, spec.scatter);
        if (spec.push) {
          const origin = spec.lateral
            ? { x: unit.x + unit.y - actor.y, y: unit.y - (unit.x - actor.x) } : actor;
          this.ordinaryKnockback(actor, unit, spec.push, friendly, {
            pushFrom: origin, terrainImpact: true, impactConcussion: spec.impactConcussion,
          });
        }
      }
      // Only the closest eligible preparation is challenged. Block does not
      // redirect the interrupt. Completed casts and later stages survive.
      tacticalInterrupt(actor, center, spec, friendly, receipt) {
        const candidates = friendly ? this.zone().enemies : this.combatTargets(true);
        let target, action, nearest = spec.interrupt;
        for (const unit of candidates) {
          if (unit.hp <= 0 || unit.immune > 0 || unit.neutral || unit.returning) continue;
          const gap = dist(center, unit);
          if (gap > nearest || !this.line(actor, unit)) continue;
          let cast;
          if (friendly) {
            if (!unit.aggro || !this.tacticalDirectTargetable(unit, true) || this.attackResetProtected(unit)) continue;
            cast = this.mageInterruptAction(unit);
            if (!cast) continue;
          } else {
            cast = this.partyChargeState(unit);
            if (!cast || cast.interrupted || cast.zone !== this.zoneId ||
                (cast.pausedAt ?? this.partyChargeNow()) + 1e-9 >= cast.readyAt ||
                (unit === this.hero && this.activeWaterball()) ||
                this.rogueSongBoon(unit, 'steadyBeat')?.protection) continue;
          }
          target = unit;
          action = cast;
          nearest = gap;
        }
        if (!target) return false;
        if (friendly) {
          return this.damage(target, 0, actor.id, { utility: true, control: true, skillShape: 'single',
            criticalExecution: receipt }) && this.interruptEnemyAction(target, action, null, spec.retry);
        }
        if (!this.hitParty(target, 0, 0, actor.id, false,
            { utility: true, control: true, shape: 'single', criticalExecution: receipt })) return false;
        action.interrupted = true;
        this.recoverPartyCharge(target, spec.retry);
        this.event('chargeInterrupted', { zone: this.zoneId, actor: target === this.hero ? 'hero' : 'companion',
          target: target === this.hero ? 'hero' : target.id, slot: action.slot,
          reason: 'feint', x: target.x, y: target.y });
        return true;
      }
      applyRogueSlow(unit, seconds, sourceId = null, moveName = null) {
        // Wait until rogueSlow is updated so the reported post-hit state is exact.
        const diagnostic = { deferPartyDiagnostic: true };
        if (!this.applyHostileControl(unit, seconds, sourceId, diagnostic)) return false;
        const duration = diagnostic.appliedDuration;
        unit.rogueSlow = Math.max(unit.rogueSlow || 0, duration);
        this.partyDiagnosticsRecordSlow?.(
          unit, { kind: 'rogue', sourceId, moveName },
          duration, diagnostic.appliedDebt,
        );
        return true;
      }

      // Transient actor/zone state; no new v4 fields or persisted grace.
      concussionOverlap(unit, dt) {
        const state = this._concussions?.get(unit);
        if (!state || state.zone !== this.zoneId) return 0;
        if (state.until <= this.s.time - dt) return 0;
        if (state.started <= this.s.time - dt + 1e-9 && state.until >= this.s.time) return dt;
        const start = Math.max(this.s.time - dt, state.started);
        return Math.max(0, Math.min(dt, Math.min(this.s.time, state.until) - start));
      }
      concussionActive(unit) {
        const state = this._concussions?.get(unit);
        return !!(unit && unit.hp > 0 && !unit.neutral && state && state.zone === this.zoneId &&
          state.until > this.s.time);
      }
      clearConcussion(unit) {
        this._concussions?.delete(unit);
      }
      cleanseConcussion(unit) {
        const state = this._concussions?.get(unit);
        if (!state || state.zone !== this.zoneId) return;
        // A cleanse removes the affliction, not its anti-lock protection.
        // Natural recovery keeps its existing grace; early recovery starts grace now.
        if (state.until > this.s.time) {
          state.until = this.s.time;
          state.graceUntil = this.s.time + 1.5;
        }
      }
      applyConcussion(unit, seconds, hostileTarget = false) {
        if (!unit || unit.hp <= 0 || unit.neutral || unit.immune > 0 ||
            !Number.isFinite(seconds) || seconds <= 0 || this.peace ||
            unit.motion || unit.deathRollHeld || unit.keeperHeld ||
            this.tacticalScatterState?.(unit) ||
            (hostileTarget && (unit.type === 'boss' || unit.dressPost || unit.veraEscort ||
              this.attackResetProtected(unit))) ||
            (!hostileTarget && unit !== this.hero && !this.s.party.includes(unit))) return false;
        const prior = this._concussions?.get(unit);
        if (prior && prior.zone === this.zoneId && prior.graceUntil > this.s.time) return false;
        if (!this._concussions) this._concussions = new WeakMap();
        const until = this.s.time + seconds;
        this._concussions.set(unit, { zone: this.zoneId, started: this.s.time, until, graceUntil: until + 1.5 });
        if (hostileTarget) {
          const warning = unit.telegraph || unit.rangedAim;
          if (warning) this.interruptEnemyAction(unit, warning, null, 0);
          unit.noProgress = 0;
        } else {
          const cast = this.partyChargeState(unit);
          if (cast && !(unit === this.hero && this.activeWaterball()) && !cast.interrupted && (cast.pausedAt ?? this.partyChargeNow()) + 1e-9 < cast.readyAt) {
            cast.interrupted = true;
            this.recoverPartyCharge(unit);
            this.event('chargeInterrupted', { zone: this.zoneId,
              actor: unit === this.hero ? 'hero' : 'companion',
              target: unit === this.hero ? 'hero' : unit.id,
              slot: cast.slot, reason: 'concussion', x: unit.x, y: unit.y });
          }
        }
        this.event('concussion', { target: unit === this.hero ? 'hero' : unit.id,
          x: unit.x, y: unit.y, duration: seconds });
        return true;
      }
      // Ordinary control improves at every paid rank, including for classes
      // whose unrelated tactical effects still advance at milestones.
      heroControlSteps(rank) {
        return clamp((rank || 1) - 1, 0, 7);
      }
      heroConcussionSeconds(rank) {
        return (15 + 2 * this.heroControlSteps(rank)) / 10;
      }
      // Use the caster's ordinary attack, independent of primary HP loss and combo stage.
      terrainAttackPower(source, hostileTarget, releaseFactor) {
        const slow = this.slowDamageFactor(source);
        if (!hostileTarget)
          return slow * this.weakenedEnemyDamage(source) * this.snapshotPassiveOutgoingFactor(source);
        const base = source === this.hero
          ? (this.power() + R.balance.heroBaseDamageBonus) * (1 + .15 * (this.skillFormRank(1, false) - 1))
          : this.companionBasicAttackDamage(source);
        return slow * this.effectiveDamage(source, base, releaseFactor);
      }
      // Separate physical obstruction from encounter policy. Only contact with
      // solid terrain earns impact damage, never a leash refusal.
      ordinaryKnockback(source, target, distance, hostileTarget = false, hit = null) {
        if (!source || !target || target.hp <= 0 || target.neutral || target.immune > 0 ||
            this.peace || !Number.isFinite(distance) || distance <= 0 || target.motion ||
            target.deathRollHeld || target.keeperHeld || this.tacticalScatterState?.(target) ||
            (hostileTarget && this.attackResetProtected(target))) return false;
        const residual = this.ordinaryStatusResidual(target);
        // Implosion reverses travel only. The caster still owns terrain impact.
        const origin = hit?.pullTo || hit?.pushFrom || source, direction = hit?.pullTo ? -1 : 1;
        const intended = distance * residual, gap = dist(origin, target);
        if (gap < 1e-6) return false;
        const from = { x: target.x, y: target.y };
        const dx = direction * (target.x - origin.x) / gap,
          dy = direction * (target.y - origin.y) / gap;
        const pointAt = (length) => ({ x: from.x + dx * length, y: from.y + dy * length });
        const terrainClear = (length) => this.clearSegment(from, pointAt(length)) &&
          !this.barricadeCrossing(from, pointAt(length));
        let physical = intended;
        if (!terrainClear(intended)) {
          let low = 0, high = intended;
          for (let i = 0; i < 10 && high - low > 0.25; i++) {
            const mid = (low + high) / 2;
            if (terrainClear(mid)) low = mid;
            else high = mid;
          }
          physical = low;
        }
        let allowed = physical;
        const policyAllows = (length) => !hostileTarget || this.tacticalRogueLeashAllows(
          target, { ...pointAt(length), hp: target.hp },
          target.type === 'boss' ? R.balance.bossTerritory : 500);
        if (!policyAllows(allowed)) {
          allowed = 0;
          for (const fraction of [0.75, 0.5, 0.25]) {
            const length = physical * fraction;
            if (policyAllows(length)) { allowed = length; break; }
          }
        }
        if (allowed > 0.5) this.move(target, pointAt(allowed), intended * 5, 0.25);
        const moved = dist(from, target) > 0.5;
        const collided = intended - physical > 0.5 && allowed >= physical - 0.5 &&
          dist(target, pointAt(physical)) <= 0.5 && policyAllows(physical);
        const hero = this.hero, zone = this.zoneId, deaths = this.s.statistics?.deaths;
        if (collided && hit?.terrainImpact && target.hp > 0 && target.hpTarget !== 0) {
          // intended already includes displacement resistance. Only terrain can
          // consume the remaining distance, never an encounter leash.
          const amount = Math.min(target.hp, this.terrainAttackPower(source, hostileTarget, hit.releaseFactor) *
            (intended - physical) / R.terrainUnitsPerBasic);
          if (amount > 0) {
            if (hostileTarget)
              this.commitEnemyHpDamage(target, amount, source === this.hero ? 'hero' : source.id,
                source, { impactDamage: true });
            else
              this.hitParty(target, amount, 0, source.id || null, true, null, true);
          }
        }
        const seconds = hit?.seconds ?? (collided ? hit?.impactConcussion : 0);
        if (this.hero === hero && this.zoneId === zone && this.s.statistics?.deaths === deaths &&
            target.hp > 0 && seconds > 0 && (moved || collided))
          this.applyConcussion(target, seconds * residual, hostileTarget);
        return moved || (collided && !!hit);
      }
      slowMovementFactor(unit) {
        if (!(unit?.slow > 0 || unit?.dizzy > 0)) return 1;
        const base = unit.rogueSlow > 0 ? R.tacticalFoundation.rogueSlowMovementFactor : 0.65,
          resisted = this.rogueStationProtection?.(unit)?.resistance || 0;
        return base + (1 - base) * resisted;
      }

      ashMovementFactor(unit) {
        if (!unit) return 1;
        const now = this.s.time;
        const cloud = this.s.zones[this.s.zone]?.enemies.find(
          (e) =>
            e.type === 'boss' &&
            e.family === 'warlord' &&
            e.aggro &&
            e.hp > 0 &&
            e.ashCloud &&
            e.ashCloud.expires > now &&
            dist(unit, e.ashCloud) < 180,
        );
        if (cloud) unit.ashLastAt = now;
        return cloud || (Number.isFinite(unit.ashLastAt) && now - unit.ashLastAt <= 2) ? 0.7 : 1;
      }
      mireBogMovementFactor(unit) {
        if (!unit || !Number.isFinite(unit.mireBogLastAt)) return 1;
        const away = Math.max(0, this.s.time - unit.mireBogLastAt);
        if (away >= 2) return 1;
        const seconds = unit.mireBogExposure || 0;
        const inMudSpeed = seconds < 1 ? 0.75 : seconds < 2 ? 0.6 : seconds < 3 ? 0.45 : 0.35;
        // When no longer standing in the bog, movement recovers smoothly over two seconds.
        return 1 - (1 - inMudSpeed) * (away > 0.11 ? Math.max(0, 1 - away / 2) : 1);
      }
      drainMana(u, fraction) {
        if (!R.resourceMode.manaEnabled) return 0;
        if (u !== this.hero || !fraction || u.mp <= 0 || this.peace) return 0;
        const amount = Math.min(u.mp, Math.max(1, Math.round(u.maxMp * fraction)));
        u.mp = Math.max(0, u.mp - amount);
        if (amount > 0) this.event('manaDrain', { amount });
        return amount;
      }

      damage(e, amount, source = 'hero', options = null) {
        if (options?.knockbackReceipt) options.knockbackReceipt.damage = 0;
        if (
          !e ||
          e.hp <= 0 ||
          e.neutral ||
          (e.hpTarget === 0 && (!options?.control || options.automaticBasic || e.returning || e.immune > 0)) ||
          (!options?.area && !this.tacticalDirectTargetable(e, options?.control)) ||
          this.peace ||
          (options?.automaticBasic && !this.automaticHeroTargetAllowed(e)) ||
          this.attackResetProtected(e) ||
          !Number.isFinite(amount) ||
          (amount <= 0 && !(options?.utility && amount === 0 && !e.immune))
        )
          return false;
        const origin =
          source === 'hero' ? this.hero : this.s.party.find((u) => u.id === source) || this.hero;
        if (this.townBlocksOffense(origin)) return false;
        const normalDamageTerritory = e.type === 'boss' ? R.balance.bossTerritory : 500;
        // A valid tactical retreat moves the active encounter, not the permanent
        // spawn. Allow damage near the retreat corridor/anchor; otherwise a
        // regrouper beyond its original home leash would become invulnerable.
        // Vaulting Shot leaves the bow before the leap. Recheck its path
        // from that position so the leap itself cannot invalidate a legal hit.
        const pierceOrigin = source === 'hero' && options?.pierceOrigin;
        const shotOrigin = pierceOrigin || (source === 'hero' && options?.countermandOrigin) || (source === 'hero' && options?.vaultOrigin) || options?.mageRelay || origin;
        // Allow a verified through-shot to reach ordinary units beyond targeting
        // range. Keep encounter boundaries for bosses and defended posts.
        const territory = pierceOrigin && e.type !== 'boss' && !this.tacticalDefenderTerritory(e)
          ? Math.max(normalDamageTerritory, R.heroTactics.ranger.piercingArrow.travel)
          : normalDamageTerritory;
        const inCombatArea = (options?.threadSnap && !this.tacticalDefenderTerritory(e)) ||
          this.tacticalRogueLeashAllows(e, shotOrigin, territory);
        // The embedded thread also resolves at its victim, including behind an obstacle.
        const airborne = (options?.hawkImpact || options?.arrowRain || options?.threadSnap) && source === 'hero' && this.hero.class === 'ranger';
        if (!inCombatArea || (!airborne &&
            !(options?.rangedImpact ? this.rangedLine(shotOrigin, e) : this.line(shotOrigin, e)))) return false;
        if (this.awaitsHeroAttack(e)) {
          if (source !== 'hero') {
            this.openingCompanionHit(e);
            return false;
          }
          if (options?.automaticBasic) return false;
          if (this.wagonCourtesy(e)) {
            this.interruptWagonFight();
            return false;
          }
          this.admitOpeningHeroAttack(e);
        }
        // An idle sighting may have left the captain behind a partition.
        // The first actual assault still raises the Treasury alarm.
        if (e.aggro && e.roomGuard) this.alertTreasuryCaptain(e);
        if (this.invalidChargedOpener(e, options?.encountersAtStart)) {
          // Kill every arrow from the same precharged attack, including the
          // copied projectile iterator's later Ranger shots.
          for (const shot of this.s.projectiles)
            if (shot.target === e.id && shot.encountersAtStart === options.encountersAtStart)
              shot.cancelledChargedOpener = true;
          this.s.projectiles = this.s.projectiles.filter((shot) => !shot.cancelledChargedOpener);
          // Deflecting an early charge still notices the attack. A roaming
          // patrol must stop and fight instead of silently walking through it.
          this.interruptPatrolReturn(e);
          this.engage(e, true);
          // Deflect only this invalid charged hit. Preserve aggro, prior
          // damage, position, conditions and the ongoing encounter.
          this.say(e.name + ' deflects the pre-engagement charged attack.');
          return false;
        }
        e.mercyProvoked = true;
        this.interruptPatrolReturn(e);
        this.engage(e, true);
        if (source === 'hero') e.heroParticipated = true;
        // Ash abrades eyes: attacks issued by a party member inside or recently
        // outside Choking Ash have a 35% miss chance, without extra damage.
        // Preserve the existing world-RNG ash check before the independent
        // skill-evasion stream so missed ash contacts do not consume Dodge.
        if (!options?.threadSnap && this.ashMovementFactor(origin) < 1 && this.random() < 0.35) return false;
        // Return value admits linked effects. Blocked hits still pay reduced HP damage.
        const blocked = !options?.automaticBasic && !options?.chainIntercept &&
          this.skillBlocks(e, options?.skillShape, { source, criticalExecution: options?.criticalExecution });
        if (blocked && options?.threadContact) options.threadContact.blocked = true;
        if (blocked && options?.chainContact) options.chainContact.blocked = true;
        if (blocked && options?.lineContact) options.lineContact.blocked = true;
        // A control contact can land without another hit, damage proc or reward.
        if (options?.utility || e.hpTarget === 0) return !blocked;
        // Released projectiles retain their Weaken factor; other hits sample at
        // contact. Terrain impact commits final HP directly.
        amount = this.effectiveDamage(origin, amount, options?.projectileWeakenFactor);
        // Piercing bypasses defensive mitigation, not terrain, range or Ash misses.
        const piercing = source === 'hero' && options?.piercing === true;
        // Wither already paid armor once on its full damage budget.
        if (!piercing && !options?.periodicDamage && !options?.ignoreArmor)
          // The two simultaneous Rain arrows share one flat armor deduction and damage floor.
          amount = options?.arrowRain
            ? this.enemyDamageAfterArmor(e, amount * 2) / 2
            : this.enemyDamageAfterArmor(e, amount);
        if (!piercing && this.enemyFort(e)) amount *= R.balance.fortifications.incomingMultiplier;
        if (!piercing && e.roomCaptain && e.captainGuard > 0) amount *= 0.7;
        if (!piercing && e.roomCaptain) {
          const profile = this.captainProfile(e),
            summon = profile?.summon;
          if (summon?.guardPerSummon) {
            const living = this.captainOwnedSummons(e).length,
              guard = Math.min(summon.guardCap ?? 1, living * summon.guardPerSummon);
            amount *= 1 - guard;
          }
        }
        // Mirejaw's crocodilian scales lose their protection permanently as health falls.
        // At full health they stop 40%; by half health they stop none.
        if (e.family === 'mire' && e.type === 'boss') {
          e.mireLowestHpRatio = Math.min(
            e.mireLowestHpRatio ?? 1,
            Math.max(0, e.hp / Math.max(1, e.maxHp)),
          );
          const ratio = Math.max(0, Math.min(1, e.mireLowestHpRatio));
          if (!piercing) amount *= 1 - 0.4 * Math.max(0, Math.min(1, (ratio - 0.5) * 2));
        }
        if (!piercing && e.captainProfile === 'vale-mason') amount *= 1 - this.masonHardness(e);
        if (!piercing && e.type === 'boss' && e.family === 'crypt')
          amount *=
            R.greenwoodPassives.structuralConsolidation[e.form === 'true' ? 'true' : 'normal'] *
            (e.anastylosis > 0 ? R.attacks.crypt[5].defenseFactor : 1);
        if (
          !piercing &&
          e.roomCaptain &&
          e.captainProfile === 'supply-march' &&
          e.strainHardeningUntil > this.s.time
        )
          amount *=
            1 -
            Math.min(R.marchesPassives.strainHardening.maxStacks, e.strainHardeningStacks || 0) *
              R.marchesPassives.strainHardening.perHit;
        if (
          !piercing &&
          e.type === 'boss' &&
          e.family === 'archive' &&
          e.emergencyStabilizationUntil > this.s.time
        )
          amount *=
            1 -
            R.marchesPassives.emergencyStabilization[e.form === 'true' ? 'true' : 'normal']
              .reduction;
        if (e.family === 'darklord' && e.telegraph?.secondWind) {
          // Front-facing stance mitigates damage; a real hit from behind
          // interrupts healing without negating that hit.
          const facing = e.secondWindFacing || 0,
            angle = Math.atan2(origin.y - e.y, origin.x - e.x);
          if (!blocked && Math.cos(angle - facing) < -0.5) e.secondWindCancelled = true;
          if (!piercing) amount *= R.bossRecovery.darklord.damageMultiplier;
        }
        if (
          !piercing &&
          e.owner &&
          e.royalFormationUntil > this.s.time &&
          e.species === 'crownguard'
        )
          amount *= 0.8;
        if (!piercing && e.family === 'citadel' && e.open <= 0) amount *= 0.65;
        if (e.family === 'mine' && e.open > 0) amount *= 1.25;
        // Individual passive defenses run before burst compression and remain
        // bypassable by the existing explicit piercing contract.
        if (!piercing) amount *= this.snapshotBossIncomingFactor(e);
        if (!piercing) amount = this.defendedDamage(e, amount, false);
        // All hero/companion damage sources use this same resolver. This
        // reduction is exclusive to active travel; it ends on arrival or abort.
        if (!piercing) {
          const retreat = this.tacticalRogueRegroup(e)?.phase;
          if (retreat === 'extended') amount *= 0.35;
          else if (['thinking', 'travel', 'escape'].includes(retreat))
            amount *= ROGUE_REGROUP_INCOMING_DAMAGE_MULTIPLIER;
        }
        if (!piercing) amount = this.tacticalCompressDamage(e, amount);
        if (!options?.impactDamage) {
          const factor = this.slowDamageFactor(origin, options?.criticalExecution);
          if (factor === 0 && amount > 0) return !blocked; // legal contact still delivers control
          amount *= factor;
        }
        if (blocked) amount *= 1 - R.skillBlock.damageReduction;
        // Existing Royal Tax shields absorb first. A hit wholly stopped by
        // that shield does NOT count as another qualifying taxation hit.
        // A newly earned shield starts protecting only AFTER its triggering hit.
        if (!piercing && e.family === 'darklord' && e.royalTaxShield > 0) {
          const absorbed = Math.min(e.royalTaxShield, Math.max(0, amount));
          e.royalTaxShield -= absorbed;
          amount -= absorbed;
        }
        // Royal Taxation expires even during sustained DoT. Only separate
        // committed strikes, not budget-sliced status updates, fund its shield.
        if (e.family === 'darklord' && e.royalTaxation) {
          const tax = e.royalTaxation;
          if (this.s.time > tax.expires) e.royalTaxation = null;
          else if (!options?.periodicDamage && amount > 0 && tax.marked.includes(source)) {
            // Four distinct sources in a full party. Smaller parties must
            // still make four real hits in total, including one from each
            // marked attacker. Four hits by just one member of a duo/trio
            // never substitute for the other members' contributions.
            if (!tax.sources.includes(source)) tax.sources.push(source);
            tax.hits = (tax.hits || 0) + 1;
            if (tax.hits >= 4 && tax.sources.length === tax.marked.length) {
              e.royalTaxShield = e.maxHp * 0.12;
              e.royalTaxation = null;
            }
          }
        }
        const equipment = e.veraEquipment,
          minister = equipment && this.zone().enemies.find((u) => u.id === equipment.owner);
        if (
          !piercing &&
          equipment &&
          this.veraHeld() &&
          minister?.hp > 0 &&
          minister.aggro &&
          !minister.returning &&
          e.species === 'ashbeast' &&
          e.type === 'mob' &&
          this.zoneId === 'crown'
        ) {
          const absorbed = Math.min(
            equipment.remaining,
            Math.max(0, amount) * R.cinderInspection.repairs.absorption,
          );
          equipment.remaining -= absorbed;
          amount -= absorbed;
        }
        // Shield Stance sacrifices Paladin offense; Arcane Fracture increases
        // actual damage from both the hero and companions, once per hit.
        if (source === 'hero' && this.hero.class === 'paladin' && (this.hero.shieldStance || 0) > 0)
          amount *= R.heroTactics.paladin.shield.outgoing;
        // Apply the same authored offense boon to Rogue and eligible companions.
        amount *= 1 + (this.rogueSongBoon?.(origin, 'firmFooting')?.outgoing || 0);
        // Finale enhances Rogue's skill damage, not her automatic basics.
        if (source === 'hero' && this.hero.class === 'rogue' && !options?.automaticBasic)
          amount *= 1 + (this.rogueSongBoon(this.hero, 'finale')?.specialDamage || 0);
        if ((e.fractureUntil || 0) > this.s.time) amount *= 1 + this.fractureState(e).fraction;
        if (!piercing && amount > 0 && e.captainProfile === 'supply-highlands')
          amount = this.absorbCragWard(e, amount);
        const actualDamage = Math.max(0, Math.min(this.targetHp(e), amount));
        // Resolve the Rogue's primary Charm after native hit/mitigation
        // gates but before HP loss, damage accounting and kill rewards.
        if (source === 'hero' && options?.automaticBasic && !options?.area &&
            options?.rogueCharmZone === this.zoneId && actualDamage > 0 &&
            this.rogueCharmAttempt(e, actualDamage, options.rogueCharmZone)) return true;
        if (!blocked && options?.knockbackReceipt) options.knockbackReceipt.damage = actualDamage;
        // Resolve at actual contact, per victim. Basic arrows and Resonant Shot
        // have no offensive skill shape. Passive damage cannot reveal the Ranger.
        if (!blocked && this._shadowStep && source === 'hero' && actualDamage > 0 &&
            this.enemyHealLeader(e) && options?.skillShape &&
            !options.automaticBasic && !options.automaticHawk && !options.automaticVolley)
          this._shadowStep.fooled.delete(e);
        const damaged = this.commitEnemyHpDamage(e, amount, source, origin, options);
        return damaged && !blocked;
      }
      commitEnemyHpDamage(e, amount, source, origin, options = null) {
        if (e.family === 'abyss' && e.type === 'boss' && e.form === 'normal' &&
            this.zoneId === 'abyss' && !this.s.keys.abyss && !this.s.rescued.abyss && !this.peace) {
          if (this.abyssAirborne(e)) return false;
          // A lethal burst can start the extraction, never skip it.
          if (this.zone().abyssStage !== 'final')
            amount = Math.min(amount, this.targetHp(e) - Math.ceil(e.maxHp * R.dungeonArchitecture.abyss.interception.threshold));
        }
        const actualDamage = Math.max(0, Math.min(this.targetHp(e), amount));
        const reflected =
          !options?.impactDamage && e.captainProfile === 'supply-crown' && e.captainReflect > 0 ? actualDamage * 0.3 : 0;
        if (!(actualDamage > 0)) return false;
        this.applyRollingLoss(e, amount);
        if (!e.hpTarget) this.tacticalDropDustTarget(e, true);
        this.recordMarchesDamage(e, actualDamage);
        // Per-attack defensive patterns (Veteran's Instinct / Violation)
        // must not count dozens of HP-budget slices as distinct attacks.
        // Preserve actual-damage tactical threat and DPS accounting below.
        if (!options?.periodicDamage && !options?.impactDamage) this.snapshotPassiveRecordHit(e, actualDamage, source);
        this.tacticalRecordHit(e, source, actualDamage);
        if (actualDamage > 0 && e.hp > 0)
          this.noteEnemyUnderFire(e, source, origin, actualDamage);
        if (source === 'hero') this.recordDeveloperDamage('outgoing', actualDamage);
        else if (this.s.mode === 'developer')
          this.recordDeveloperCompanionDamage(source, actualDamage);
        // Status damage still passes through every live HP/defense rule. Its
        // bounded visible impact cues are emitted by the originating DoT owner.
        if (!options?.periodicDamage) {
          // Mark the actual landed basic. The separate reach cue also fires on a miss.
          const hit = { type: 'hit', x: e.x, y: e.y, amount };
          if (options?.automaticBasic && !options.rangedImpact && origin !== this.hero &&
              origin.type === 'soldier' && !origin.charmOrigin) hit.soldierSword = true;
          this.effects.push(hit);
        }
        if (options?.impactDamage && actualDamage > 0)
          this.event('impactDamage', { x: e.x, y: e.y, target: e.id, amount: actualDamage });
        if (reflected > 0 && origin.hp > 0) this.hitParty(origin, reflected, 0, null, true);
        return true;
      }
      // Combat state belongs to actor identity, never to serialized v4 units.
      // Updating an existing Map entry preserves its original application order.
      applyWard(unit, source, reduction, until, statusResistance = 0) {
        if (!unit || unit.hp <= 0 || !(until > this.s.time) || !(reduction > 0)) return;
        this._wards ??= new WeakMap();
        let layers = this._wards.get(unit);
        if (!layers) this._wards.set(unit, layers = new Map());
        for (const [key, layer] of layers)
          if (layer.until <= this.s.time) layers.delete(key);
        layers.set(source, { reduction, until, statusResistance });
      }
      activeWard(unit, source = null) {
        const layers = this._wards?.get(unit);
        if (!layers) return null;
        if (source !== null) {
          const layer = layers.get(source);
          return layer?.until > this.s.time ? layer : null;
        }
        for (const layer of layers.values())
          if (layer.until > this.s.time) return layer;
        return null;
      }
      // Contact-time prevention is independent of HP mitigation and Rogue field suppression.
      ordinaryStatusResidual(unit) {
        let residual = 1;
        const layers = this._wards?.get(unit);
        if (layers) for (const layer of layers.values())
          if (layer.until > this.s.time) residual *= 1 - (layer.statusResistance || 0);
        if (unit === this.hero && unit.class === 'paladin' && (unit.shieldStance || 0) > 0) {
          const shield = R.heroTactics.paladin.shield;
          residual *= 1 - (shield.slowResistance + this.tacticMilestones(unit.shieldRank) * shield.slowResistanceStep);
        }
        return residual;
      }
      // One release-time partial cleanse: no debt refund, charge restart or grace bypass.
      shortenOrdinaryStatus(unit, resistance) {
        const residual = 1 - resistance;
        if (unit.slow > 0) unit.slow *= residual;
        if (unit.dizzy > 0) unit.dizzy *= residual;
        if (unit.rogueSlow > 0) unit.rogueSlow *= residual;
        const concussion = this._concussions?.get(unit);
        if (concussion?.zone === this.zoneId && concussion.until > this.s.time) {
          const remaining = concussion.until - this.s.time;
          concussion.until = this.s.time + remaining * residual;
          concussion.graceUntil = concussion.until + 1.5;
        }
      }
      defendedDamage(unit, amount, party) {
        // Station membership and additive overlap are owned by the song.
        // Enemies have no friendly song access. Encounter defenses stay native.
        if (party) amount *= 1 - (this.rogueStationProtection(unit)?.ward || 0);
        const layers = this._wards?.get(unit);
        if (layers) for (const layer of layers.values())
          if (layer.until > this.s.time) amount *= 1 - layer.reduction;
        if (party && this.companionRetreating(unit))
          amount *= R.companionRecall.retreatDamageMultiplier;
        if (unit === this.hero && unit.class === 'paladin' && unit.shieldStance > 0) {
          const shield = R.heroTactics.paladin.shield;
          amount *= 1 - Math.min(0.9,
            shield.reduction + this.tacticMilestones(unit.shieldRank) * shield.reductionStep);
        }
        return amount;
      }
      // A lane resolves by progress along its axis, independent of roster or aim priority.
      // For moving bodies use first contact with the swept circle, even on a long frame.
      lineProgress(u, from, to, radius = 0) {
        const dx = to.x - from.x, dy = to.y - from.y,
          length = Math.hypot(dx, dy) || 1,
          x = u.x - from.x, y = u.y - from.y,
          along = (x * dx + y * dy) / length,
          side = (x * dy - y * dx) / length;
        return along - Math.sqrt(Math.max(0, radius * radius - side * side));
      }
      lineOrder(units, from, to, radius = 0) {
        return units.slice().sort((a, b) =>
          this.lineProgress(a, from, to, radius) - this.lineProgress(b, from, to, radius));
      }
      stopLineCharge(e, before, blocker, radius) {
        const length = Math.hypot(e.x - before.x, e.y - before.y) || 1,
          fraction = Math.max(0, Math.min(1, this.lineProgress(blocker, before, e, radius) / length));
        e.x = before.x + (e.x - before.x) * fraction;
        e.y = before.y + (e.y - before.y) * fraction;
      }
      hitParty(u, amount, manaDrain = 0, rangedSourceId = null, alreadyMitigated = false,
        skillBlock = null, impactDamage = false) {
        if (skillBlock?.knockbackReceipt) skillBlock.knockbackReceipt.damage = 0;
        if (this.peace || u.hp <= 0 || (u.immune || 0) > 0) return false;
        const attacker = rangedSourceId
          ? this.zone().enemies.find((e) => e.id === rangedSourceId)
          : null;
        const origin = skillBlock?.impactOrigin || attacker;
        if (origin && this.interiorAttackBlocked(origin, u)) return false;
        if ((skillBlock?.basicAttack || skillBlock?.shape === 'single') && this.tacticalHidden(u)) return false;
        // Jaw Snap decides its grab before entering this shared damage path.
        // Only explicit enemy basics qualify. Unshaped hazards and reflected hits do not.
        const blocked = skillBlock?.basicAttack
          ? this.basicBlocks(u, rangedSourceId, skillBlock.criticalExecution)
          : skillBlock?.alreadyBlocked || (skillBlock && this.skillBlocks(u, skillBlock.shape, {
              source: rangedSourceId, criticalExecution: skillBlock.criticalExecution,
            }));
        if (blocked && skillBlock?.lineContact) skillBlock.lineContact.blocked = true;
        // Real two-second Endure window, class-only and never granted to pets.
        if (u === this.hero && u.class === 'rogue' && (u.rogueEndureUntil || 0) > this.s.time)
          return false;
        // Preserve immunity and block above, but never overwrite a fatal hit,
        // trigger lifesteal or interrupt a charge through additional damage.
        if (skillBlock?.utility) return !blocked;
        if (u.hpTarget === 0) return !blocked && !!skillBlock?.control;
        // Real source IDs also cover melee now. Passive bonuses never apply to
        // environment hazards, reflected damage, or unrelated named species.
        if (!alreadyMitigated) amount *= this.snapshotPassiveOutgoingFactor(attacker);
        const armor =
          u === this.hero
            ? this.armor()
            : ['soldier', 'archer', 'pet'].includes(u.type)
              ? this.companionArmor(u)
              : 5 + this.hero.level * 0.5;
        const oldHp = this.targetHp(u);
        let mitigated = alreadyMitigated
          ? Math.max(0, amount)
          : this.damageAfterArmor(u, amount, armor);
        if (!impactDamage) mitigated = this.defendedDamage(u, mitigated, true);
        const water = u === this.hero && this.activeWaterball();
        if (water) {
          mitigated *= 1 - water.reduction;
          if (mitigated > 0) water.rippleAt = this.s.time;
        }
        if (oldHp <= 0) return !!this._resolvingRogueMove;
        if (!(mitigated > 0)) return false;
        if (!impactDamage) {
          mitigated *= this.slowDamageFactor(attacker, skillBlock?.criticalExecution);
          if (!mitigated) return !blocked;
        }
        if (blocked) mitigated *= 1 - R.skillBlock.damageReduction;
        if (this._lastLesson && mitigated >= oldHp && this.lastBreath(u)) mitigated = oldHp - 1;
        this.applyRollingLoss(u, mitigated);
        const lostHp = Math.max(0, oldHp - u.hpTarget);
        if (!blocked && skillBlock?.knockbackReceipt) skillBlock.knockbackReceipt.damage = lostHp;
        if (impactDamage && lostHp > 0) {
          this.effects.push({ type: 'hit', x: u.x, y: u.y, amount: lostHp });
          this.event('impactDamage', { x: u.x, y: u.y, target: u === this.hero ? 'hero' : u.id, amount: lostHp });
        }
        if (lostHp > 0 && attacker) this.noteGatheringAttack(u, attacker);
        this.recordPartyChargeDamage(u, lostHp);
        if (u === this.hero && u.hpTarget === 0) {
          this._fatalHits ??= new WeakMap();
          this._fatalHits.set(u, { source: rangedSourceId, damage: mitigated, hpBefore: oldHp });
        }
        if (u === this.hero) this.recordDeveloperDamage('incoming', mitigated);
        if (blocked) {
          this.event('hurt', { x: u.x, y: u.y, target: u === this.hero ? 'hero' : u.id });
          return false; // No attached status, displacement or life siphon.
        }
        if (R.resourceMode.manaEnabled && u === this.hero && manaDrain > 0)
          this.drainMana(u, this.worldSecondary(skillBlock?.criticalExecution, manaDrain, 'damage'));
        // All life-steal uses actual HP lost after armor, immunity and overkill.
        // It never adds a second damage tick, heals other enemies, or uses a
        // percentage of the attacker's max HP as an artificial healing cap.
        // Previous mana-drain semantics remain available in legacy MP mode.
        if (!impactDamage && !R.resourceMode.manaEnabled && rangedSourceId) {
          const source = this.zone().enemies.find((e) => e.id === rangedSourceId);
          const cinder = source?.species === 'ashbeast' && source.projectileStyle === 'cinder';
          const spectral =
            manaDrain > 0 &&
            (source?.species === 'wraith' ||
              (source?.type === 'boss' && R.vitalitySiphon.bossFamilies.includes(source.family)));
          if (source && source.hp > 0 && this.targetHp(source) < source.maxHp && (cinder || spectral)) {
            const heal = Math.min(
              source.maxHp - this.targetHp(source),
              this.worldSecondary(skillBlock?.criticalExecution,
                lostHp * (cinder ? R.ashFeeding.healFraction : R.vitalitySiphon.healFraction), 'healAmount'),
            );
            const restored = this.healHp(source, this.outgoingHeal(source, heal));
            if (restored > 0) {
              this.event(cinder ? 'ashFeeding' : 'lifeSiphon', {
                source: source.id,
                target: u === this.hero ? 'hero' : u.id,
                amount: restored,
                x: source.x,
                y: source.y,
                fromX: u.x,
                fromY: u.y,
              });
            }
          }
        }
        this.event('hurt', { x: u.x, y: u.y, target: u === this.hero ? 'hero' : u.id });
        return true;
      }
      finishPartyDeath(u, cause) {
        if (u === this.hero && this.s.mode === 'developer' && u.hp === 0) {
          u.hp = u.maxHp;
          this.event('heal', { x: u.x, y: u.y, target: 'hero', amount: u.maxHp });
        }
        if (u.hp === 0) {
          this.clearControl(u);
          this.clearConcussion(u);
          this.clearWeaken(u);
          this._wards?.delete(u);
          this.tacticalClearScatter(u);
          // An instant recovery reuses this object and ID before the boss
          // gets another tick. Release both ends of the old capture now.
          if (u.keeperHeld || u.deathRollHeld) {
            const victim = u === this.hero ? 'hero' : u.id;
            for (const e of this.liveZone().enemies) {
              if (e.hookedVictim === victim) e.hookedVictim = null;
              if (e.deathRoll?.victim === victim) e.deathRoll = null;
            }
            u.keeperHeld = null;
            u.deathRollHeld = false;
          }
          // A fallen Rogue Charm frees its field slot, not its ownership.
          if (u !== this.hero) {
            // Report the actual end of the HP roll, never a forecast of death.
            if (this.s.party.includes(u))
              this.effects.push({ type: 'companionDeath', source: u.id, audioOnly: true });
            if (!this.useRecoveryCredit(u)) this.reserveFallenRogueCharm(u);
          }
          if (u === this.hero && !this.beginHeroRescue(cause))
            this.die(cause);
        }
        return true;
      }

      distanceToSegment(p, a, b) {
        const dx = b.x - a.x,
          dy = b.y - a.y,
          t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        return dist(p, { x: a.x + t * dx, y: a.y + t * dy });
      }
      // Check only committed shots. A long tick can cross both a target and a row.
      // Stop at first contact, checking the last few units to a target behind cover.
      barricadeStopsShot(from, to, target, radius) {
        const t = sweptCircleEntry(target, from, to, radius);
        if (t === Infinity) return this.barricadeCrossing(from, to, 0);
        const contact = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
        return this.barricadeCrossing(from, contact, 0) || this.barricadeCrossing(contact, target, 0);
      }
      // A single shaft owns its flight. The selected id only established aim.
      // Sweep entry into each hit circle, including several contacts in one tick.
      advancePiercingArrow(p, dt) {
        const f = p.pierceFlight, hero = this.hero, zone = this.zoneId, deaths = this.s.statistics.deaths;
        if (this.peace || hero.hp <= 0 || hero.class !== 'ranger') return false;
        const radius = R.balance.friendlyProjectiles.hitRadius;
        const step = Math.min(f.remaining, p.speed * dt);
        const point = d => ({ x: p.x + p.dx * d, y: p.y + p.dy * d });
        const contacts = [];
        for (const e of this.zone().enemies) {
          const x = e.x - p.x, y = e.y - p.y;
          if (Math.abs(x) > step + radius || Math.abs(y) > step + radius) continue;
          const along = x * p.dx + y * p.dy, side = x * p.dy - y * p.dx;
          if (along < 0 || along > f.remaining + 1e-8 || Math.abs(side) > radius) continue;
          const entry = Math.max(0, along - Math.sqrt(Math.max(0, radius * radius - side * side)));
          if (entry > step + 1e-8 || f.touched.includes(e.id) || !this.threadEligible(e) ||
              this.inMillhavenSanctuary(e) || (e.id !== p.target && !this.automaticHeroTargetAllowed(e))) continue;
          contacts.push({ e, entry, along });
        }
        contacts.sort((a,b) => a.entry - b.entry || a.along - b.along || this.idOrder(a.e,b.e));
        let from = p;
        for (const {e,entry} of contacts) {
          const contact = point(entry);
          if (!this.rangedSegment(from, contact) || this.barricadeCrossing(from, contact, 0)) return false;
          from = contact;
          // A hit circle can protrude through cover. Require a clear last few units.
          if (!this.rangedSegment(contact, e) || this.barricadeCrossing(contact, e, 0) || !this.threadEligible(e)) continue;
          f.touched.push(e.id);
          const amount = p.damage * R.heroTactics.ranger.piercingArrow.retained ** f.hits;
          // A miss can continue. Only a successful Skill Block stops the shaft.
          const lineContact = { blocked: false };
          const landed = this.damage(e, amount, 'hero', {
            piercing: true, lineContact, pierceOrigin: f.origin, skillShape: 'single', rangedImpact: true,
            projectileWeakenFactor: p.weakenAtRelease, criticalExecution: p.criticalExecution,
          });
          if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths ||
              this.s.challenge.pending || this.s.challenge.gameOver) return false;
          if (landed) f.hits++;
          this.event('projectileImpact', {
            actor: 'hero', source: 'hero', class: 'ranger', slot: 7, style: 'arrow',
            effect: p.effect, piercing: true, charged: false, landed: !!landed, pierceIndex: f.hits,
            blocked: lineContact.blocked,
            target: e.id, x: e.x, y: e.y, directionX: p.dx, directionY: p.dy,
          });
          if (lineContact.blocked || f.hits >= f.cap) return false;
        }
        const end = point(step);
        if (!this.rangedSegment(from, end) || this.barricadeCrossing(from, end, 0)) return false;
        p.x = end.x;
        p.y = end.y;
        f.remaining -= step;
        p.life -= step / p.speed;
        return f.remaining > 1e-8;
      }
      updateProjectiles(dt) {
        if (this._armorBreaks) this.expireArmorBreaks();
        const hero = this.hero,
          zone = this.zoneId,
          deaths = this.s.statistics.deaths;
        // Live target references can be reused across missed hostile shots.
        // Any hit, impact callback or friendly shot invalidates the roster.
        let hostileTargets = null;
        for (const p of [...this.s.projectiles]) {
          if (p.cancelledChargedOpener || p.wagonCancelled) continue;
          if (p.source !== 'enemy' && this.zoneId === 'vale' &&
              this.townBlocksOffense(p.source === 'hero' ? hero : this.s.party.find(u => u.id === p.source))) {
            const index = this.s.projectiles.indexOf(p);
            if (index >= 0) this.s.projectiles.splice(index, 1);
            continue;
          }
          if (p.delay > 0) {
            p.delay -= dt;
            continue;
          }
          // Neutral global tuning controls act on physical flight only: the
          // same scaled flight-clock shortens lifetime as speed increases.
          // Delays, warnings and aim cadence continue in real seconds.
          const flightScale = R.projectileFlight.globalSpeedScale *
            (p.source === 'enemy' ? R.projectileFlight.hostileSpeedScale : 1);
          if (p.source === 'enemy') {
            if (!p.fortChecked) {
              p.fortChecked = true;
              if (!p.fortId)
                this.prepareFortProjectile(
                  p,
                  this.zone().enemies.find((e) => e.id === p.sourceId),
                );
            }
            const fort = this.projectileFort(p);
            const elapsed = Math.min(dt * flightScale, Math.max(0, p.life));
            p.life -= elapsed;
            const before = { x: p.x, y: p.y };
            p.x += p.dx * p.speed * elapsed;
            p.y += p.dy * p.speed * elapsed;
            let terrainContact = null,
              terrainFraction = Infinity;
            if (!(fort ? this.fortShotClear(before, p, fort) : this.rangedSegment(before, p))) {
              // Report the actual first obstruction, rather than the previous frame's origin.
              const steps = Math.max(1, Math.ceil(dist(before, p) / 4));
              const blocked = (point) =>
                fort
                  ? this.fortShotBlocked(point, fort)
                  : this.blocked(point.x, point.y, this.zoneId, 0, false, null, true);
              const pointAt = (t) => ({
                x: before.x + (p.x - before.x) * t,
                y: before.y + (p.y - before.y) * t,
              });
              for (let j = 0; j <= steps; j++) {
                const point = {
                  x: before.x + ((p.x - before.x) * j) / steps,
                  y: before.y + ((p.y - before.y) * j) / steps,
                };
                if (blocked(point)) {
                  let low = Math.max(0, (j - 1) / steps),
                    high = j / steps;
                  // A collision at j=0 is already the exact origin:
                  // low === high === 0, so twelve midpoint probes would
                  // recheck the identical point without refining contact.
                  // Preserve all twelve native checks for actual intervals.
                  if (j > 0)
                    for (let k = 0; k < 12; k++) {
                      const middle = (low + high) / 2;
                      if (blocked(pointAt(middle))) high = middle;
                      else low = middle;
                    }
                  terrainFraction = high;
                  terrainContact = pointAt(high);
                  break;
                }
              }
              // A conservative failure to localize a rejected segment must
              // never turn it into permission to shoot through terrain.
              terrainContact ||= before;
              if (terrainFraction === Infinity) terrainFraction = 0;
            }
            const radius = p.hitRadius ?? (p.style === 'cargo' ? 34 : 22);
            const control = !!p.slow || p.style === 'cargo';
            let victim = null;
            if (p.rangedArc) {
              // Only sample occupants at touchdown. Never track the intended
              // target or test units underneath the flight path.
              if (p.life <= 0 && !terrainContact && !this.peace) {
                let nearest = radius * radius;
                for (const u of this.combatTargets(control)) {
                  const distance = (u.x - p.x) ** 2 + (u.y - p.y) ** 2;
                  if (distance < nearest) {
                    nearest = distance;
                    victim = u;
                  }
                }
              }
            } else {
              // Earliest entry strictly before terrain. Exact ties keep roster order.
              let firstContact = terrainFraction;
              const targets = control ? this.combatTargets(true) : (hostileTargets ||= this.combatTargets());
              for (const u of targets) {
                if (p.skillShape !== 'area' && this.tacticalHidden(u)) continue;
                if (this.distanceToSegment(u, before, p) >= radius) continue;
                const entry = sweptCircleEntry(u, before, p, radius);
                if (entry < firstContact) {
                  firstContact = entry;
                  victim = u;
                }
              }
            }
            if (terrainContact && !victim) {
              hostileTargets = null;
              this.enemyVfxProjectileImpact?.(p, { ...terrainContact, terrain: true });
              if (p.style === 'cargo')
                this.event('projectileImpact', {
                  actor: 'enemy',
                  source: p.sourceId || 'enemy',
                  species: 'cargo',
                  style: 'cargo',
                  terrain: true,
                  x: terrainContact.x,
                  y: terrainContact.y,
                });
              this.s.projectiles.splice(this.s.projectiles.indexOf(p), 1);
              continue;
            }
            if (victim) {
              hostileTargets = null;
              const landed = this.hitParty(victim, p.damage, p.manaDrain || 0, p.sourceId,
                false, { impactOrigin: before, basicAttack: p.basicAttack, shape: p.skillShape, control, criticalExecution: p.criticalExecution });
              if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths)
                return;
              if (landed && p.slow) this.applyHostileControl(victim, this.worldCriticalSlowSeconds(p.criticalExecution, p.slow), p.sourceId);
              if (landed && victim.hp > 0 && p.style === 'cargo') {
                const away = this.safe(victim.x + p.dx * 75, victim.y + p.dy * 75);
                if (this.clearSegment(victim, away)) {
                  victim.x = away.x;
                  victim.y = away.y;
                }
              }
              this.enemyVfxProjectileImpact?.(p, {
                x: victim.x,
                y: victim.y,
                target: victim === this.hero ? 'hero' : victim.id,
              });
              this.event('projectileImpact', {
                actor: 'enemy',
                source: p.sourceId || 'enemy',
                species: p.species,
                style: p.style || 'arrow',
                x: victim.x,
                y: victim.y,
                target: victim === this.hero ? 'hero' : victim.id,
              });
              p.life = 0;
            }
            if (!victim && p.rangedArc && p.life <= 0 && !this.peace) {
              hostileTargets = null;
              this.enemyVfxProjectileImpact?.(p, { x: p.x, y: p.y, terrain: true });
              this.event('projectileImpact', {
                actor: 'enemy',
                source: p.sourceId || 'enemy',
                species: p.species,
                style: p.style || 'arrow',
                terrain: true,
                x: p.x,
                y: p.y,
              });
            }
            if (p.life <= 0 || (!fort && !this.rangedLine(before, p)) || this.peace)
              this.s.projectiles.splice(this.s.projectiles.indexOf(p), 1);
            if (this.hero !== hero || this.s.challenge.pending || this.s.challenge.gameOver) return;
            continue;
          }
          // Friendly projectile effects may alter living-party eligibility.
          hostileTargets = null;
          const control = !p.automaticBasic && !!(p.utility || p.thread || p.shadowPin || p.armorBreak || p.veteranArrow || p.slow || p.push || p.rangerVolleySlow ||
            p.tauntDuration || p.concussionSeconds || p.fractureFraction || p.effect === 'interrupt');
          const e = p.pierceFlight ? null : this.zone().enemies.find(
            (e) =>
              e.id === p.target &&
              e.hp > 0 &&
              !e.neutral &&
              (p.area || this.tacticalDirectTargetable(e, control)),
          );
          if ((!e && !p.pierceFlight) || this.peace || (e?.returning && this.patrolResume(e)?.townReset)) {
            this.s.projectiles.splice(this.s.projectiles.indexOf(p), 1);
            continue;
          }
          if (p.rangerDelayedLaunch && p.source === 'hero' && hero.class === 'ranger') {
            // Each bow release is a physical event, not a snapshot from the
            // original button press. Move the REAL projectile to the living
            // Ranger and aim at the foe's position at this sub-launch only.
            // Once fired it follows the ordinary independent collision path.
            const distance = Math.max(1, dist(hero, e));
            p.x = hero.x;
            p.y = hero.y;
            p.dx = (e.x - hero.x) / distance;
            p.dy = (e.y - hero.y) / distance;
            delete p.rangerDelayedLaunch;
            this.snapshotProjectileWeaken(p, hero);
            // This receipt belongs to the actual moving bow, not the
            // earlier event that scheduled several delayed shafts.
            this.event('projectileLaunch', {
              actor: 'hero',
              class: 'ranger',
              source: 'hero',
              slot: p.slot || 1,
              style: p.style || 'arrow',
              charged: !!p.charged,
              rapid: !!p.rapid,
              projectileId: p.id,
              releasedCount: 1,
              x: p.x,
              y: p.y,
              target: e.id,
            });
          }
          if (p.companionDelayedLaunch) {
            // Delayed Triple Shot members do not materialize at the Archer's
            // former coordinates. Release them from the living companion's
            // current bow and keep that real flight path independent thereafter.
            const caster = this.s.party.find((u) => u.id === p.source && u.type === 'archer');
            if (!caster || caster.hp <= 0 || caster.active === false) {
              this.s.projectiles.splice(this.s.projectiles.indexOf(p), 1);
              continue;
            }
            const distance = Math.max(1, dist(caster, e));
            p.x = caster.x;
            p.y = caster.y;
            p.dx = (e.x - caster.x) / distance;
            p.dy = (e.y - caster.y) / distance;
            delete p.companionDelayedLaunch;
            this.snapshotProjectileWeaken(p, caster);
            this.event('projectileLaunch', {
              actor: 'companion',
              role: 'archer',
              source: caster.id,
              style: 'arrow',
              special: 'triple-shot',
              // Each real departure owns one string release.
              projectileId: p.id,
              releasedCount: 1,
              x: caster.x,
              y: caster.y,
              target: e.id,
            });
          }
          // Additive transient observation, after the existing stagger delay.
          if (p.source === 'hero' && !p.heroFlightPresented) {
            p.heroFlightPresented = true;
            this.event('heroProjectileFlight', {
              actor: 'hero',
              class: hero.class,
              ...(p.shadowPin ? { shadowPin: true } : {}),
              ...(p.thread ? { silverThread: true } : {}),
              ...(p.comboClass === 'ranger' && p.basicComboFinisher ? { resonant: true } : {}),
              slot: p.slot || 1,
              x: p.x,
              y: p.y,
              target: p.target,
              style: p.style,
              charged: !!p.charged,
              piercing: !!p.piercing,
              effect: p.effect,
            });
          }
          if (p.pierceFlight) {
            const moving = this.advancePiercingArrow(p, dt * flightScale);
            if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths ||
                this.s.challenge.pending || this.s.challenge.gameOver) return;
            if (!moving) {
              const i = this.s.projectiles.indexOf(p);
              if (i >= 0) this.s.projectiles.splice(i, 1);
            }
            continue;
          }
          // Ordinary Mage Skill 1 alone steers gently toward its ORIGINAL
          // target. Other projectiles and the charged wide corridor stay fixed.
          if (p.mageSkill1Homing) {
            const desired = Math.atan2(e.y - p.y, e.x - p.x),
              current = Math.atan2(p.dy, p.dx),
              delta = Math.atan2(Math.sin(desired - current), Math.cos(desired - current)),
              turn = Math.max(-1.6 * dt, Math.min(1.6 * dt, delta)),
              launch = p.launchHeading ?? current,
              attempted = current + turn,
              deviation = Math.atan2(Math.sin(attempted - launch),
                Math.cos(attempted - launch)),
              heading = launch + Math.max(-Math.PI / 10,
                Math.min(Math.PI / 10, deviation));
            p.dx = Math.cos(heading);
            p.dy = Math.sin(heading);
          }
          // Sweep the physical frame segment, including every curved-flight
          // step, so damage never precedes the actual visible front.
          const flight = R.balance.friendlyProjectiles,
            elapsed = Math.min(dt * flightScale, p.life ?? flight.lifeSeconds),
            before = { x: p.x, y: p.y },
            step = Math.min(
              p.speed * elapsed,
              p.mageSkill1Homing ? Math.max(0, p.travelBudget - (p.traveled || 0)) : Infinity,
            );
          p.life = (p.life ?? flight.lifeSeconds) - elapsed;
          p.x += p.dx * step;
          p.y += p.dy * step;
          if (p.mageSkill1Homing) {
            p.traveled = (p.traveled || 0) + step;
            const points = (p.trailPoints ||= [{ x: p.originX, y: p.originY }]),
              last = points[points.length - 1];
            if (Math.hypot(p.x - last.x, p.y - last.y) >= 8) {
              points.push({ x: p.x, y: p.y });
              // Preserve the caster origin and bound save/rendering work.
              if (points.length > 64) points.splice(1, points.length - 64);
            }
          }
          if (!this.rangedSegment(before, p) ||
              (this._hasBarricades && this.barricadeStopsShot(before, p, e, flight.hitRadius))) {
            if (p.source === 'hero')
              this.event('projectileImpact', {
                actor: 'hero',
                source: 'hero',
                class: hero.class,
                slot: p.slot || 1,
                style: p.style,
                effect: p.effect,
                charged: !!p.charged,
                x: before.x,
                y: before.y,
                landed: false,
                blocked: true,
              });
            this.s.projectiles.splice(this.s.projectiles.indexOf(p), 1);
            continue;
          }
          if (this.distanceToSegment(e, before, p) < flight.hitRadius) {
            // Royal Prerogative only redirects actual approaching projectiles
            // into an existing living Crown summon crossing the flight path.
            const guard =
              !p.piercing &&
              e.family === 'darklord' &&
              !this.invalidChargedOpener(e, p.encountersAtStart) &&
              this.s.time >= (e.royalPrerogativeReadyAt || 0)
                ? this.zone().enemies.find(
                    (unit) =>
                      unit.owner === e.id &&
                      unit.summon &&
                      unit.hp > 0 &&
                      dist(unit, e) < 165 &&
                      this.distanceToSegment(unit, before, p) < 45 &&
                      this.line(unit, e),
                  )
                : null;
            const victim = guard || e;
            const contactPoint = { x: victim.x, y: victim.y };
            if (guard) e.royalPrerogativeReadyAt = this.s.time + 18;
            if (this.s.mode === 'developer')
              this._developerCompanionProjectileInFlight = p.id;
            // Real physical collision comes first; shape is authored per skill.
            const skillShape = p.skillShape ||
              (!p.automaticBasic &&
                ((p.source === 'hero' && (p.slot > 1 || (p.slot === 1 && p.charged))) ||
                  p.companionSkill || p.petSkillSlot)
                ? (p.area ? 'area' : 'single') : null);
            // Read the actual recipient after interception, before this hit.
            // Use destination HP on rolling-health builds and live HP otherwise.
            const seeker = (p.heartBonus || p.effect === 'heartseeker') && R.heroTactics.ranger.heartseeker;
            const wound = seeker && victim.maxHp > 0
              ? Math.min(1, Math.max(0, (1 - (this.targetHp?.(victim) ?? victim.hp) / victim.maxHp) / seeker.missingCap))
              : 0;
            const landed =
              p.effect === 'interrupt'
                ? ((victim.telegraph || victim.rangedAim) &&
                  (!p.interruptAction || victim.telegraph === p.interruptAction ||
                    victim.rangedAim === p.interruptAction) &&
                  (!(p.interruptSuppression > 0) ||
                    this.mageInterruptAction(victim) === p.interruptAction) &&
                  !this.skillBlocks(victim, skillShape || 'single', {
                    source: p.source, criticalExecution: p.criticalExecution,
                  }) &&
                  this.interruptEnemyAction(victim, p.interruptAction, p.criticalExecution,
                    p.interruptRecovery, p.interruptSuppression))
                : this.damage(
                    victim,
                    seeker ? p.damage * (1 + wound * (p.heartBonus || seeker.bonus / seeker.base)) : p.damage,
                    p.source,
                    control || p.encountersAtStart || p.area || p.piercing || p.automaticBasic ||
                    skillShape || p.criticalExecution
                      ? {
                          rangedImpact: true, control, utility: !!p.utility,
                          ...(p.thread ? { threadContact: p.thread } : {}),
                          ...(p.vaultOrigin ? { vaultOrigin: p.vaultOrigin } : {}),
                          projectileWeakenFactor: p.weakenAtRelease,
                          ...(p.encountersAtStart
                            ? { encountersAtStart: p.encountersAtStart }
                            : {}),
                          ...(p.area ? { area: true } : {}),
                          ...(p.piercing ? { piercing: true } : {}),
                          ...(p.companionSkill === 'piercing-volley' ? { ignoreArmor: true } : {}),
                          ...(p.automaticBasic ? { automaticBasic: true } : {}),
                          ...(p.automaticVolley ? { automaticVolley: true } : {}),
                          ...(skillShape ? { skillShape } : {}),
                          ...(p.criticalExecution
                            ? { criticalExecution: p.criticalExecution } : {}),
                        }
                      : { rangedImpact: true, projectileWeakenFactor: p.weakenAtRelease },
                  );
            if (this.s.mode === 'developer')
              this._developerCompanionProjectileInFlight = null;
            if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths)
              return;
            if (p.cancelledChargedOpener || p.wagonCancelled) continue;
            if (landed && p.utility) {
              const actor = this.s.party.find(u => u.id === p.source);
              if (actor) this.tacticalEffect(actor, victim, p.utility, true);
            }
            if (landed && p.veteranArrow && p.companionSkill === 'triple-shot') {
              // Each shaft owns its own effect, even after a miss or interception.
              const spec = R.companionSkills.veteran.tripleShot;
              if (p.veteranArrow === 1) {
                const current = this.activeArmorBreak(victim);
                if (!current || current.percent <= spec.armorBreak.percent)
                  this.applyArmorBreak(victim, spec.armorBreak);
              } else if (p.veteranArrow === 2)
                this.applyWeaken(victim, spec.weakenStacks, spec.weakenSeconds);
              else if (p.veteranArrow === 3)
                this.applyWither(victim, spec.witherSeconds, spec.witherFraction);
            }
            if (landed && p.armorBreak) this.applyArmorBreak(victim, p.armorBreak);
            if (landed && p.shadowPin) this.pinShadow(victim, p.shadowPin);
            if (p.thread) {
              const bound = landed && this.bindSilverThread(p, victim, contactPoint);
              if (bound || p.thread.blocked) hero.cd[0] = this.skillCooldown(1, false, victim);
            }
            if (landed && p.basicComboFinisher)
              this.basicComboFinisher(
                victim,
                { x: p.finisherFromX, y: p.finisherFromY },
                p.finisherBaseDamage,
                p.source,
                p.comboClass || this.hero.class,
                !!p.automaticBasic,
                p.weakenAtRelease,
                p.finisherRange, p.criticalExecution,
                contactPoint,
              );
            if (landed && p.source === 'hero' && p.automaticBasic && this._lastLesson)
              this.lessonFollowUp(victim);
            if (landed && p.petSkillSlot) {
              const pet = this.s.party.find((unit) => unit.id === p.source && unit.type === 'pet');
              if (pet)
                this.petSkillContact(
                  pet, victim, p.petSkillSlot, 1,
                  p.criticalExecution || null,
                  { x: p.launchX ?? pet.x, y: p.launchY ?? pet.y },
                );
            }
            if (landed && p.fractureFraction)
              this.fractureEnemy(victim, p.fractureFraction, p.fractureDuration, p.fractureTechnique);
            if (landed && p.tauntDuration) {
              const duration =
                victim.type === 'boss' ? Math.min(R.heroTactics.paladin.judgment.bossTaunt, p.tauntDuration) : p.tauntDuration;
              victim.tauntUntil = Math.max(victim.tauntUntil || 0, this.s.time + duration);
            }
            if (landed && p.slow) {
              if (p.petSkillSlot)
                this.applyDizzy(victim, p.slow);
              else this.applySlow(victim, p.slow);
            }
            if (landed && p.rangerVolleySlow) this.applySlow(victim, p.rangerVolleySlow);
            if (landed && p.concussionSeconds > 0 && p.source === 'hero' && victim.hp > 0)
              this.applyConcussion(victim, p.concussionSeconds * this.ordinaryStatusResidual(victim), true);
            if (landed && p.push && victim.hp > 0 && p.source === 'hero')
              this.shieldPush(victim, p.push, p.concussionRank || 1, true, p.weakenAtRelease);
            this.event('projectileImpact', {
              actor: p.source === 'hero' ? 'hero' : 'companion',
              class: p.source === 'hero' ? this.hero.class : undefined,
              role: p.source === 'hero' ? undefined : p.style === 'pet' ? 'pet' : 'archer',
              ...(p.style === 'pet' ? { petFamily: p.petFamily, petSkillSlot: p.petSkillSlot } : {}),
              source: p.source,
              style: p.style || 'arrow',
              effect: p.effect,
              slot: p.slot,
              ...(seeker && landed ? { wound } : {}),
              ...(p.armorBreak && landed ? { armorBreak: true } : {}),
              x: contactPoint.x,
              y: contactPoint.y,
              target: victim.id,
              charged: !!p.charged,
              landed: !!landed,
              piercing: !!p.piercing,
              directionX: p.dx,
              directionY: p.dy,
            });
            this.s.projectiles.splice(this.s.projectiles.indexOf(p), 1);
          } else if (
            p.life <= 0 ||
            // A straight Thread has missed once its target is behind the swept hit radius.
            (p.thread && (p.x - e.x) * p.dx + (p.y - e.y) * p.dy > flight.hitRadius) ||
            (p.mageSkill1Homing && p.traveled >= p.travelBudget)
          ) {
            this.s.projectiles.splice(this.s.projectiles.indexOf(p), 1);
          }
        }
        this.rechargeOwnMud(dt);
        this.snapshotPassiveRegen(dt);
        // Only simultaneous pads in the same release share a per-tick contact set.
        let floorContacts;
        for (const a of [...this.s.hazards]) {
          if (a.family === 'mire' && a.index === 2 && a.kind === 'circle') {
            for (const u of this.combatTargets(true)) {
              if (u.hp <= 0 || dist(u, a) >= a.radius || this.interiorAttackBlocked(a, u)) continue;
              if ((u.mireBogLastAt || -100) < this.s.time - dt * 1.5) u.mireBogExposure = 0;
              if (u.mireBogLastAt !== this.s.time)
                u.mireBogExposure = Math.min(4, (u.mireBogExposure || 0) + dt);
              u.mireBogLastAt = this.s.time;
            }
          }
          a.life -= dt;
          if (a.kind === 'paving') {
            if (a.life <= 1e-8 || this.peace) this.s.hazards.splice(this.s.hazards.indexOf(a), 1);
            continue;
          }
          a.tick -= dt;
          const previousRadius = a.radius || 0;
          a.age = a.slowOnly ? Math.min(a.waveLife, (a.age || 0) + dt) : (a.age || 0) + dt;
          if (a.kind === 'ring') {
            a.radius = a.age * (a.waveSpeed || R.combatGeometry.ringSpeed);
            for (const u of this.combatTargets(!!(a.slowOnly || a.slowDuration))) {
              const id = u === this.hero ? 'hero' : u.id;
              if (
                !a.hit.includes(id) &&
                (a.slowOnly
                  ? dist(u, a) >= previousRadius - R.combatGeometry.ringHalfWidth &&
                    dist(u, a) <= a.radius + R.combatGeometry.ringHalfWidth
                  : Math.abs(dist(u, a) - a.radius) < R.combatGeometry.ringHalfWidth) &&
                this.line(a, u)
              ) {
                a.hit.push(id);
                if (a.slowOnly) {
                  // This authored warning can be avoided just like a damaging
                  // boss area hit; ordinary field/environmental Slows are separate.
                  if (!this.skillBlocks(u, 'area', {
                    source: a.sourceId, criticalExecution: a.criticalExecution,
                  })) this.applyHostileControl(u, a.slowDuration, a.sourceId);
                }
                else {
                  const before = this.targetHp(u);
                  const landed = this.hitParty(u, a.damage, a.manaDrain || 0, a.sourceId || null,
                  false, { impactOrigin: a, shape: a.skillShape, control: !!(a.slowDuration || a.slow),
                    criticalExecution: a.criticalExecution });
                  if (
                    this.hero !== hero ||
                    this.zoneId !== zone ||
                    this.s.statistics.deaths !== deaths
                  )
                    return;
                  if (landed) {
                    this.enemyVfxHazardImpact?.(a, u);
                    if (a.slowDuration && u.hp > 0) this.applyHostileControl(u, a.slowDuration, a.sourceId);
                  }
                  if (!a.gaps?.length && this.targetHp(u) < before) this.trySolidRingCare(u);
                }
              }
            }
          } else if (a.tick <= 1e-8) {
            a.tick += R.skillTiming.floorInterval;
            let contacts;
            if (a.wave) {
              floorContacts ||= new Map();
              contacts = floorContacts.get(a.wave);
              if (!contacts) floorContacts.set(a.wave, contacts = new Set());
            }
            for (const u of this.combatTargets(!!a.slow))
              if (!contacts?.has(u) && dist(u, a) < a.radius &&
                  this.line({ x: a.fromX ?? a.x, y: a.fromY ?? a.y }, u)) {
                contacts?.add(u);
                const landed = this.hitParty(u, a.damage, a.manaDrain || 0, a.sourceId || null,
                  false, { impactOrigin: a, shape: a.skillShape, control: !!(a.slowDuration || a.slow),
                    criticalExecution: a.criticalExecution });
                if (
                  this.hero !== hero ||
                  this.zoneId !== zone ||
                  this.s.statistics.deaths !== deaths
                )
                  return;
                if (landed) {
                  this.enemyVfxHazardImpact?.(a, u);
                  if (a.slow)
                    this.applyHostileControl(
                      u,
                      this.regularSlowDuration(
                        this.zone().enemies.find((e) => e.id === a.sourceId),
                        a,
                        a.slowSeconds || 3,
                      ) + (a.slowBonus || 0), a.sourceId,
                    );
                }
              }
          }
          if (a.life <= 0 || this.peace) this.s.hazards.splice(this.s.hazards.indexOf(a), 1);
          if (hero !== this.hero || this.s.challenge.pending || this.s.challenge.gameOver) return;
        }
      }
    }
    for (const name of Object.getOwnPropertyNames(Combat.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(Combat.prototype, name),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeCombat = api;
})(typeof window !== 'undefined' ? window : globalThis);
