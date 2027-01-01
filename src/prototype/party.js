/* Companion roster, orders, formations, combat skills and Ranger support. */
(function (root) {
  'use strict';
  function install(Campaign, { D, R }) {
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const normalizeCharacterName = (value) => {
      if (typeof value !== 'string') return null;
      const name = value.normalize('NFC').trim().replace(/\s+/gu, ' ');
      return Array.from(name).length >= 1 &&
        Array.from(name).length <= 24 &&
        /^[\p{L}\p{N}][\p{L}\p{M}\p{N} .'’\-]*$/u.test(name)
        ? name
        : null;
    };
    Campaign.normalizeCharacterName = normalizeCharacterName;
    const laborAttacks = new WeakMap(),
      depositTrips = new WeakMap(),
      depositPlans = new WeakMap(),
      deliveryAvoidance = new WeakMap();
    const companionJudgments = new WeakMap();
    const rangedEvasions = new WeakMap(), meleeEvasions = new WeakMap();
    // The warning clock belongs to the cast, so follow-ups start fresh and
    // paused time never counts. The party acts before enemy timers advance.
    const warningReady = a => a.timer > 0 &&
      a.total - a.timer + 1e-8 >= R.companionJudgment.rangedReactionSeconds;
    const recoveryElapsed = new WeakMap();
    // Unsaved, per-game retreat-search allowance. Only critical planning is
    // metered: real movement, ordinary collision and combat checks never lie.
    const criticalRetreatFrames = new WeakMap(),
      criticalRetreatRetries = new WeakMap(),
      criticalRetreatExhausted = Object.freeze({});
    const heroGuidance = new WeakMap();
    const rangerHealRequests = new WeakMap();
    // Game-time song boons are transient, bounded, and never saved. Actors
    // are weak keys; a zone or class change automatically invalidates them.
    const roguePerformanceBoons = new WeakMap();
    const charmedPursuitWindows = new WeakMap();
    // A charge fizzle earns the pet's ready first special one brief turn.
    // Kept outside unit/save state; never shared across pets or campaigns.
    const petFirstAfterFailedCharge = new WeakMap();

    // Diagnostic-only, transient and bounded. Never serialize, modify tactics,
    // or examine paths/nearby actors while taking these observations.
    const partyDiagnosticSessions = new WeakMap();
    const partyDiagnosticCooldownKeys = [
      'cd', 'skill1Cd', 'skill2Cd', 'skill3Cd', 'skillNightCd', 'skillGlobalCd', 'healCd', 'manaCd',
      'survivalCd', 'supportCd', 'potionCd',
    ];
    const partyDiagnosticRound = (value) =>
      Number.isFinite(value) ? Math.round(value * 100) / 100 : null;
    function partyDiagnosticBounded(rows, value, limit, session, droppedKey) {
      rows.push(value);
      if (rows.length > limit) {
        rows.shift();
        session[droppedKey]++;
      }
    }
    function partyDiagnosticSession(game) {
      let session = partyDiagnosticSessions.get(game);
      if (!session) {
        session = {
          samples: [], slowApplications: [], emergencyTransitions: [],
          recoveryActions: [], nextSampleAt: -Infinity, simulationTicks: 0,
          emergencyActive: false, droppedSamples: 0, droppedSlowApplications: 0,
          droppedEmergencyTransitions: 0, droppedRecoveryActions: 0,
        };
        partyDiagnosticSessions.set(game, session);
      }
      return session;
    }


    class Party {
      // Troop actions only. Shared Heal belongs to castCompanionHeal, which
      // validates ability ownership independently of troop or pet type.
      troopCriticalRelease(u, move) {
        if (!this._criticalPartyNative || !['soldier', 'archer'].includes(u?.type) ||
            (u.charmOrigin && !this.isCharmedCompanion(u))) return null;
        return this._criticalPartyNative.release(this, 'troop/' + u.type + '/' + move, u.id);
      }
      troopCriticalDamage(receipt, amount) {
        return receipt?.critical
          ? this._criticalPartyNative.enhance(receipt, amount, 'damage')
          : amount;
      }
      // Apply at casting, never per five-second support tick. The original
      // support cap remains full HP/MP; the authored multiplier tops at 1.45.
      troopCriticalSupportAmount(receipt, amount) {
        return receipt?.critical
          ? this._criticalPartyNative.enhance(receipt, amount, 'healAmount', {
              max: amount * 1.45,
            })
          : amount;
      }

      // Read only the existing unit and judgment state. Active samples include
      // companions and boss pets; the full current roster includes benched units.
      partyDiagnosticUnit(u) {
        const judgment = companionJudgments.get(u),
          cooldowns = {};
        for (const key of partyDiagnosticCooldownKeys)
          if (Number.isFinite(u[key])) cooldowns[key] = partyDiagnosticRound(u[key]);
        return {
          id: u.id,
          name: u.name || null,
          type: u.type,
          kind: u.type === 'pet' ? 'pet' : 'companion',
          petFamily: u.type === 'pet' ? u.petFamily || null : null,
          active: u.active !== false,
          hp: partyDiagnosticRound(u.hp),
          maxHp: partyDiagnosticRound(u.maxHp),
          x: partyDiagnosticRound(u.x),
          y: partyDiagnosticRound(u.y),
          slow: {
            remainingSeconds: partyDiagnosticRound(u.slow || 0),
            stacks: u.slow > 0 ? Math.max(1, Math.floor(u.slowStacks || 1)) : 0,
            rogueSeconds: partyDiagnosticRound(u.rogueSlow || 0),
            movementFactor: partyDiagnosticRound(this.slowMovementFactor(u)),
            cooldownRecoveryFactor: partyDiagnosticRound(
              this.cooldownRecoveryElapsed(u, 0.05) / 0.05,
            ),
          },
          cooldowns,
          tactical: {
            order: u.order?.type || null,
            targetId: this._tacticalPartyTargets?.get(u.id) || null,
            charging: !!this._companionCharges?.has(u.id),
            regrouping: !!judgment?.regrouping,
            critical: u.hp > 0 && u.hp <= u.maxHp * R.companionJudgment.criticalFraction,
            recallActive: !!this.s.recallActive,
            deathRollHeld: !!u.deathRollHeld,
            keeperHeld: !!u.keeperHeld,
          },
        };
      }
      partyDiagnosticsCurrent() {
        const units = (this.s.party || []).map((u) => this.partyDiagnosticUnit(u));
        return {
          gameSeconds: partyDiagnosticRound(this.s.time),
          zone: this.zoneId,
          rosterSize: units.length,
          activeCount: units.filter((u) => u.active).length,
          petCount: units.filter((u) => u.kind === 'pet').length,
          units,
        };
      }
      // Called after completed simulation ticks, never during a paused/menu frame.
      // At most two small party snapshots per game second, retaining one minute.
      partyDiagnosticsObserveTick() {
        const session = partyDiagnosticSession(this);
        session.simulationTicks++;
        if (this.s.time < session.nextSampleAt) return;
        session.nextSampleAt = this.s.time + 0.5;
        const current = this.partyDiagnosticsCurrent();
        partyDiagnosticBounded(
          session.samples,
          {
            gameSeconds: current.gameSeconds,
            zone: current.zone,
            units: current.units.filter((u) => u.active),
          },
          120, session, 'droppedSamples',
        );
      }
      // A successful Slow event records the *actual* post-hit stacks and
      // cooldowns. Attribution is known for Rogue attacks; other sources are
      // explicitly labeled unknown rather than guessing from nearby warnings.
      partyDiagnosticsRecordSlow(u, diagnostic, duration, debt) {
        if (!this.s.party?.includes(u)) return;
        const session = partyDiagnosticSession(this);
        partyDiagnosticBounded(
          session.slowApplications,
          {
            gameSeconds: partyDiagnosticRound(this.s.time),
            zone: this.zoneId,
            targetId: u.id,
            targetKind: u.type === 'pet' ? 'pet' : 'companion',
            kind: diagnostic?.kind || 'other',
            sourceId: diagnostic?.sourceId || null,
            moveName: diagnostic?.moveName || null,
            durationSeconds: partyDiagnosticRound(duration),
            cooldownDebtSeconds: partyDiagnosticRound(debt),
            after: this.partyDiagnosticUnit(u),
          },
          128, session, 'droppedSlowApplications',
        );
      }
      // The emergency loop still runs while combat simulation is suspended.
      // Record only transitions so these markers are inexpensive even on phones.
      partyDiagnosticsObserveEmergency(active, intervalMs, entries) {
        const session = partyDiagnosticSession(this);
        if (!!active === session.emergencyActive) return;
        session.emergencyActive = !!active;
        partyDiagnosticBounded(
          session.emergencyTransitions,
          {
            phase: active ? 'entered' : 'recovered',
            gameSeconds: partyDiagnosticRound(this.s.time),
            zone: this.zoneId,
            callbackIntervalMs: partyDiagnosticRound(intervalMs),
            emergencyEntries: entries,
            party: this.partyDiagnosticsCurrent(),
          },
          16, session, 'droppedEmergencyTransitions',
        );
      }
      partyDiagnosticsRecoveryAction(action) {
        const session = partyDiagnosticSession(this);
        partyDiagnosticBounded(
          session.recoveryActions,
          {
            action,
            gameSeconds: partyDiagnosticRound(this.s.time),
            zone: this.zoneId,
            party: this.partyDiagnosticsCurrent(),
          },
          12, session, 'droppedRecoveryActions',
        );
      }
      partyDiagnosticsReport() {
        const session = partyDiagnosticSessions.get(this);
        return {
          version: 1,
          current: this.partyDiagnosticsCurrent(),
          simulationTicksObserved: session?.simulationTicks || 0,
          sampleIntervalSeconds: 0.5,
          retainedSampleLimit: 120,
          samples: session?.samples.slice() || [],
          slowApplications: session?.slowApplications.slice() || [],
          emergencyTransitions: session?.emergencyTransitions.slice() || [],
          recoveryActions: session?.recoveryActions.slice() || [],
          dropped: {
            samples: session?.droppedSamples || 0,
            slowApplications: session?.droppedSlowApplications || 0,
            emergencyTransitions: session?.droppedEmergencyTransitions || 0,
            recoveryActions: session?.droppedRecoveryActions || 0,
          },
          note: 'Session-local observations only, not saved-game data. History is bounded (up to 60 game seconds at 0.5-second sampling), includes active companions and pets, and only advances on completed gameplay ticks. Emergency markers can be captured while simulation is paused. Slow sources are identified only when the caller supplies them. CompanionAIMs measures the entire party update, not CPU time for individual allies. No per-unit CPU attribution is claimed.',
        };
      }
    // Exceptional recovery is not a death. Preserve health, crowns, quest
    // progress, and Succession rules. Reset only the current live encounter.
    emergencyResetEncounter() {
      if (this.hero.hp <= 0 || this.s.challenge.pending || this.s.challenge.gameOver) return false;
      const z = this.zone(),
        engaged = z.enemies.filter(e => e.hp > 0 && !e.neutral &&
          (e.aggro || e.returning || e.telegraph || e.motion || e.rangedAim));
      if (!engaged.length) return false;
      const owners = new Set(engaged.map(e => e.id)),
        hero = this.hero,
        closest = engaged.reduce((best, e) =>
          !best || Math.hypot(hero.x - e.x, hero.y - e.y) <
            Math.hypot(hero.x - best.x, hero.y - best.y) ? e : best, null),
        dx = hero.x - closest.x,
        dy = hero.y - closest.y,
        distance = Math.hypot(dx, dy) || 1,
        awayX = dx / distance,
        awayY = dy / distance;
      this.clearPartyCharges();
      this.tacticalClearThreat();
      this.tacticalClearBurst();
      this.tacticalClearRogueRegroup();
      this._tacticalScatter?.clear();
      this._tacticalScatterLeash?.clear();
      this._tacticalRepositions?.clear();
      this._tacticalPartyTargets?.clear();
      for (const e of engaged) {
        // Finish the same combat lifecycle as an ordinary completed leash
        // return. Cancel specialist spells/summons first, then use the shared
        // reset for HP, phase flags, frenzy and authored cooldowns.
        const resume = this.patrolResume(e);
        if (e.family === 'mine' && e.type === 'boss')
          z.props = z.props.filter(p => !p.garunTemporary && !p.garunPreview);
        this.cancelEncounter(e);
        if (this.thornPatroller(e)) {
          e.thornLeg = resume?.leg ?? R.thornPatrol.startLeg;
          e.thornPause = resume?.pause ?? R.thornPatrol.pause;
          delete e.thornReturn;
        } else if (this.cinderPatroller(e)) {
          if (resume?.destination) e.cinderDestination = { ...resume.destination };
          else delete e.cinderDestination;
          e.cinderStop = resume?.stop ?? 0;
          e.cinderInspectionPause = resume?.inspectionPause ?? R.cinderInspection.pauseMin;
          delete e.cinderReturn;
        }
        if (e.home) Object.assign(e, e.home);
        e.path = [];
        e.pursuitBurst = 0;
        delete e.rogueDustCoverUntil;
        this.finishDisengage(e);
      }
      z.enemies = z.enemies.filter(e => !e.summon ||
        !(e.aggro || owners.has(e.owner) || owners.has(e.id)));
      this.s.projectiles = [];
      this.s.hazards = [];
      this.s.squadEngagement = null;
      this.s.squadBoss = false;
      this.s.heroTarget = null;
      // Existing Recall logic continues the protected withdrawal after
      // normal simulation safely resumes.
      this.s.recallActive = true;
      if (this.hero.class === 'ranger') this.rangerGearRain(true);
      // Exceptional critical-freeze withdrawal is independent of the Recall
      // button, but must not inherit a stale prior manual Recall deadline.
      this.s.recallExpiresAt = this.s.time + R.companionRecall.durationSeconds;
      this.hero.order = null;
      // Give living companions a physical, terrain-safe withdrawal goal behind
      // the hero, opposite the nearest engaged enemy. Never teleport them.
      const living = this.activeLivingParty();
      const destinations = [];
      for (let i = 0; i < living.length; i++) {
        const u = living[i],
          side = (i - (living.length - 1) / 2) * 38,
          desired = { x: hero.x + awayX * (100 + Math.floor(i / 4) * 40) - awayY * side,
            y: hero.y + awayY * (100 + Math.floor(i / 4) * 40) + awayX * side };
        this.clearCompanionJudgment(u);
        this.clearCompanionTravel(u);
        u.order = null;
        let point;
        try { point = this.safe(desired.x, desired.y); }
        catch (_) { point = { x: u.x, y: u.y }; }
        destinations.push({ unit: u, point });
      }
      this._emergencyWithdraw = destinations;
      this.say('Critical slowdown: the encounter disengages while your company withdraws.');
      return true;
    }
    emergencyAdvanceWithdrawal(dt = 0.05) {
      const list = this._emergencyWithdraw;
      if (!list?.length) return false;
      let pending = false;
      // Bounded work: at most two companions move per callback while the
      // hostile simulation is paused. Terrain and body collision still apply.
      const start = this._emergencyWithdrawCursor || 0;
      for (let n = 0; n < Math.min(2, list.length); n++) {
        const item = list[(start + n) % list.length];
        if (item.unit.hp <= 0 || Math.hypot(item.unit.x - item.point.x,
            item.unit.y - item.point.y) <= 12) continue;
        this.followCompanion(item.unit, item.point, 210, Math.min(dt, 0.05), 12);
      }
      this._emergencyWithdrawCursor = (start + 2) % list.length;
      pending = list.some(item => item.unit.hp > 0 &&
        Math.hypot(item.unit.x - item.point.x, item.unit.y - item.point.y) > 12);
      if (!pending) this._emergencyWithdraw = null;
      return pending;
    }
    // Last resort, including after an unclean browser restart: use established
    // safe-zone entry and configured recovery placement, never die().
    emergencyReturnToSafety() {
      if (this.hero.hp <= 0 || this.s.challenge.pending || this.s.challenge.gameOver) return false;
      const selected = this.selectedBarracksRespawn(),
        region = this.definition().id,
        refuge = this.s.refugeSite?.zone === region ? this.s.refugeSite
          : { zone: region, id: 'rest' };
      if (selected) {
        if (!this.enter(selected.zone,
          { x: selected.barracks.x + 85, y: selected.barracks.y + 50 })) return false;
      } else {
        if (!this.enter(refuge.zone)) return false;
        this.arriveRefuge(refuge);
      }
      this._emergencyWithdraw = null;
      this._emergencyWithdrawCursor = 0;
      this.say('Performance recovery: returned safely without a defeat penalty.');
      return true;
    }
      clearCompanionJudgment(u) {
        companionJudgments.delete(u);
      }
      recallInProgress() {
        return (
          !!this.s.recallActive &&
          this.activeLivingParty().some((u) => dist(u, this.hero) > R.companionRecall.arrivalRadius)
        );
      }
      recallSecondsRemaining() {
        if (!this.s.recallActive) return 0;
        const until = this.s.recallExpiresAt;
        return Number.isFinite(until)
          ? Math.max(0, until - this.s.time)
          : R.companionRecall.durationSeconds;
      }
      endRecall(reason = 'expired') {
        if (!this.s.recallActive) return false;
        this.s.recallActive = false;
        delete this.s.recallExpiresAt;
        this._gatherRecallResume = null;
        this.say(reason === 'manual'
          ? 'Squad Recall cancelled.'
          : 'Squad Recall ended after five seconds.');
        this.notice(reason === 'manual'
          ? 'Recall OFF · companions resume normal orders.'
          : 'Recall expired · companions resume normal orders.', 2.5, '', 'feedback');
        return true;
      }
      recallLaborBlocked() {
        if (!this.s.recallActive) return false;
        this.say('Recall active. Tap Recall again or wait for the five-second hold before assigning work.');
        return true;
      }
      // Low HP is still observable for support and UI. Only ranged combatants
      // and assigned workers use the old withdrawal and safe-fire restrictions.
      companionWithdrawalMode(u) {
        return (this.companyRanged(u) || !!u.order) && this.companionSurvivalMode(u);
      }
      assignInterceptors(living, threats) {
        const assignments = this._intercepts = new Map();
        if (this.hero.class === 'paladin' || this.hero.hp <= 0 || this.hero.hpTarget === 0 ||
            this.peace || this.s.recallActive) return;
        const pending = [];
        for (const e of threats) {
          const holder = this.provokeTarget(e);
          if (holder) assignments.set(holder, e);
          else if (this._heroPursuers?.has(e) && !this.attackResetProtected(e)) pending.push(e);
        }
        // One defender per attacker. Handle the nearest danger to the hero first.
        pending.sort((a, b) => dist(a, this.hero) - dist(b, this.hero));
        for (const e of pending) {
          let best, ready = false, nearest = Infinity;
          for (const u of living) {
            if (u.order || this.companyRanged(u) || assignments.has(u) || u.deathRollHeld ||
                u.keeperHeld || this._tacticalScatter?.has(u.id) || this.concussionActive(u) ||
                this._companionCharges?.has(u.id) || this.townBlocksOffense(u)) continue;
            // If nobody can taunt, the nearest fighter can still screen physically.
            const d = dist(e, u);
            const canCast = u.hpTarget !== 0 && !this.mageSilenceActive(u) &&
              this.ordinaryReady(u, 'provokeCd') && this.line(u, e);
            if ((canCast && !ready) || (canCast === ready && d < nearest)) {
              best = u;
              ready = canCast;
              nearest = d;
            }
          }
          if (best) assignments.set(best, e);
        }
      }
      tryProvoke(u, e) {
        const cfg = R.companionSkills.provoke;
        if (this.s.recallActive || this.hero.class === 'paladin' || this.companyRanged(u) ||
            !this._heroPursuers?.has(e) || this._intercepts?.get(u) !== e ||
            this.provokeTarget(e) || u.hpTarget === 0 || this.mageSilenceActive(u) ||
            dist(u, e) > cfg.range || !this.line(u, e) || !this.companionReady(u, 'provokeCd')) return false;
        const duration = e.type === 'boss' ? cfg.bossDuration : cfg.duration;
        (this._provokes ||= new WeakMap()).set(e, { unit: u, until: this.s.time + duration, zone: this.zoneId });
        if (!this.provokeTarget(e)) return false;
        if (u.dizzyDebt) delete u.dizzyDebt.provokeCd;
        if (u.controlRolls) delete u.controlRolls.provokeCd;
        u.provokeCd = u.type === 'soldier' && !u.charmOrigin ? cfg.soldierCooldown : cfg.cooldown;
        this.event('provoke', { source: u.id, target: e.id, duration });
        return true;
      }
      meleeStepSpeed(u) {
        return this.companionRallyMoveSpeed(u, R.companionJudgment.ordinarySpeed) *
          this.slowMovementFactor(u) * this.mireBogMovementFactor(u) * this.ashMovementFactor(u);
      }
      meleeWarningResponse(u, enemy, dt, warnings) {
        const { footprints, casters } = warnings;
        const danger = p => this.companionAreaDanger(u, p, undefined, footprints);
        const hidden = casters?.some(c => dist(c, u) <= R.companionJudgment.anonymousCastDistance);
        const exposed = footprints.length && danger(u);
        const previous = meleeEvasions.get(u);
        if (!exposed && !hidden) {
          if (previous && footprints.some(a => a.cue === previous)) return true;
          meleeEvasions.delete(u);
          return false;
        }
        meleeEvasions.set(u, exposed ? footprints.find(a =>
          this.companionAreaDanger(u, u, undefined, [a]))?.cue : null);
        // Walk the arc around the engaged enemy in bounded steps. A tangent
        // would increase range slightly on every frame. Never slide outward.
        const r = dist(u, enemy), speed = this.meleeStepSpeed(u);
        if (r < 1 || dt <= 0 || speed <= 0) {
          if (exposed) this.frontlineDefense(u, enemy);
          return true;
        }
        const theta = Math.atan2(u.y - enemy.y, u.x - enemy.x);
        const step = Math.min(Math.PI / 4, speed * dt / r);
        const point = (turn, radius = r) => ({
          x: enemy.x + radius * Math.cos(theta + turn),
          y: enemy.y + radius * Math.sin(theta + turn),
        });
        const body = this.actorRadius(u);
        const walk = p => {
          if (this.blocked(p.x, p.y, this.zoneId, body) || this.barricadeCrossing(u, p) ||
              !this.clearSegment(u, p, body)) return false;
          const x = u.x, y = u.y;
          if (!this.move(u, p, speed, dt)) return false;
          if (dist(u, enemy) <= r + 1e-8) return true;
          Object.assign(u, {x, y});
          return false;
        };
        // Search only public space. Hidden casts have no angle or radius.
        // A known solid ring never enters footprints.
        for (let i = 1; i <= 12; i++) {
          const angle = i * Math.PI / 12;
          for (const sign of [1, -1]) {
            const p = point(sign * Math.min(step, angle));
            if (!danger(point(sign * angle)) && (exposed || !danger(p)) && walk(p)) return true;
          }
        }
        // A targeted patch can also be cleared by advancing straight in.
        if (exposed && !danger(enemy) && r > body && walk(point(0, Math.max(body, r - speed * dt))))
          return true;
        if (exposed) this.frontlineDefense(u, enemy);
        return true;
      }
      frontlineDefense(u, enemy) {
        if (u.immune > 0 || this.mageSilenceActive(u)) return;
        if (u.charmOrigin) {
          if (!this.activeWard(u, 'maneuver')) this.charmedCompanionSkill(u, enemy, true);
        } else if (u.type === 'soldier') this.soldierGuard(u);
      }
      soldierGuard(u) {
        if (this.mageSilenceActive(u) || !this.companionReady(u, 'survivalCd')) return;
        const guardReceipt = this.troopCriticalRelease(u, 'guard');
        u.survivalCd = R.companionSkills.guardCooldown;
        const protection = guardReceipt?.critical
          ? this._criticalPartyNative.enhance(guardReceipt, 2.5, 'guardDuration', { max: 3 })
          : 2.5;
        u.immune = Math.max(u.immune || 0, protection);
        this.event('spell', { x: u.x, y: u.y, target: u.id, kind: 'soldierGuard' });
      }
      meleeHold(u, e, living, dt, warnings, threats) {
        const protecting = this._intercepts.get(u) === e;
        if (protecting) this.tryProvoke(u, e);
        if (warnings.solid.some(a => dist(u, a) <= a.radius && this.line(a.source, u)))
          this.frontlineDefense(u, e);
        const dodging = (warnings.footprints.length || warnings.casters || meleeEvasions.has(u)) &&
          this.meleeWarningResponse(u, e, dt, warnings);
        const pack = this.hero.class === 'paladin' && (this.companionSurvivalMode(u) ||
          this.companionSafetyAssessment(u, e, living).unsafe);
        const reach = this.companionCombatReach(u);
        const radius = R.companionJudgment.paladinPackRadius;
        if (!dodging && (!pack || (dist(u, this.hero) <= radius && dist(e, this.hero) <= radius + reach)))
          return false;
        this._tacticalPartyTargets.set(u.id, e.id);
        if (!dodging && dist(u, this.hero) > radius)
          this.follow(u, this.hero, this.meleeStepSpeed(u), dt, 55);
        // Keep normal skills and basics available while moving or holding.
        const foe = dist(u, e) <= reach && this.line(u, e) ? e :
          threats.find(t => t.hp > 0 && t.hpTarget !== 0 && dist(u, t) <= reach && this.line(u, t)) || e;
        if (this.line(u, foe) && !this.companionCombatAction(u, foe)) this.companionCoverAttack(u, foe, true);
        return true;
      }
      companionSurvivalMode(u) {
        if (u === this.hero || u.hp <= 0 || u.active === false || !this.s.party.includes(u))
          return false;
        return u.hp <= u.maxHp * R.companionJudgment.criticalFraction;
      }
      companionRetreatMode(u) {
        if (u === this.hero || u.hp <= 0 || u.active === false || !this.s.party.includes(u))
          return false;
        const state = companionJudgments.get(u),
          critical = this.companionSurvivalMode(u) && state?.critical;
        if (this.s.recallActive && !critical)
          return dist(u, this.hero) > R.companionRecall.arrivalRadius;
        return !!(
          state?.zone === this.zoneId &&
          state.regrouping &&
          state.point &&
          (critical || !u.order || this.gatheringUnit(u))
        );
      }
      companionRetreating(u) {
        if (!this.companionRetreatMode(u)) return false;
        const state = companionJudgments.get(u);
        if (this.companionSurvivalMode(u) && state?.critical && state.point) {
          if (state.guiding)
            return state.guidanceMovedAt === this.s.time && state.guidanceMoved > 0.1;
          return (
            dist(u, state.point) > R.companionJudgment.criticalArrivalRadius ||
            (dist(u, state.point) > 1 &&
              (this.companionAreaDanger(u) > 0 || !this.companionPositionProtected(u)))
          );
        }
        if (this.s.recallActive) return true;
        return dist(u, companionJudgments.get(u).point) > R.companionJudgment.arrivalRadius;
      }
      companionSurvivalThreats() {
        const cfg = R.companionJudgment;
        return this.peace
          ? []
          : this.zone()
              .enemies.filter((e) => e.hp > 0 && !e.neutral && !e.returning)
              .map((e) => ({
                enemy: e,
                x: e.x,
                y: e.y,
                r: Math.max(
                  cfg.nearThreatRadius,
                  this.enemyAcquisitionRange(e) + cfg.criticalEnemyMargin,
                  this.enemyRanged(e) ? this.enemyRangedRange(e) + cfg.criticalEnemyMargin : 0,
                  e.type === 'boss' ? R.bossCadence.specialRange + cfg.criticalEnemyMargin : 0,
                ),
                weight: this.companionEnemyWeight(e),
              }));
      }
      updateCompanionHeroGuidance() {
        const old = heroGuidance.get(this),
          h = this.hero;
        heroGuidance.set(this, {
          hero: h,
          zone: this.zoneId,
          x: h.x,
          y: h.y,
          dx: old && old.hero === h && old.zone === this.zoneId ? h.x - old.x : 0,
          dy: old && old.hero === h && old.zone === this.zoneId ? h.y - old.y : 0,
          moving: !!(
            old &&
            old.hero === h &&
            old.zone === this.zoneId &&
            dist(old, h) > R.companionJudgment.criticalHeroMotionEpsilon
          ),
        });
      }
      companionHeroMoving() {
        const state = heroGuidance.get(this);
        return !!(
          state &&
          state.hero === this.hero &&
          state.zone === this.zoneId &&
          (state.moving || dist(state, this.hero) > R.companionJudgment.criticalHeroMotionEpsilon)
        );
      }
      companionPositionProtected(
        u,
        point = u,
        margin = R.companionJudgment.criticalInstantSafetyMargin,
      ) {
        const cfg = R.companionJudgment;
        const allies = [
          this.hero,
          ...this.activeLivingParty().filter(
            (a) => a !== u && !a.order && !this.companionSurvivalMode(a),
          ),
        ].filter(
          (a) =>
            a.hp > 0 &&
            !a.deathRollHeld &&
            !a.keeperHeld &&
            dist(a, point) <= cfg.supportRadius &&
            this.clearSegment(a, point),
        );
        return !this.zone().enemies.some((e) => {
          if (e.hp <= 0 || e.neutral || e.returning || !this.enemyRangedLine(e, point))
            return false;
          const gap = dist(e, point);
          if (gap < 65 + margin) return true;
          const reach = Math.max(
            this.enemyAcquisitionRange(e),
            this.enemyRanged(e) ? this.enemyRangedRange(e) : 0,
            e.type === 'boss' ? R.bossCadence.specialRange : 0,
            e.captain || e.roomCaptain ? this.captainProfile(e)?.specialRange || 0 : 0,
          );
          return (
            gap <= reach + cfg.criticalEnemyMargin &&
            !allies.some((a) => dist(e, a) + cfg.criticalScreenMargin < gap && this.line(e, a))
          );
        });
      }
      // Read current mechanical states, not the enemy's possible future range.
      // Shared native patch/board/trap geometry remains authoritative.
      companionConeShape(e, a) {
        return {
          ...a,
          shape: 'cone',
          x: a.kind === 'volley' ? e.x : a.x,
          y: a.kind === 'volley' ? e.y : a.y,
          halfAngle: a.angleDegrees
            ? (a.angleDegrees * Math.PI) / 360
            : a.kind === 'sector'
              ? 0.65
              : a.kind === 'canister'
                ? 0.46
                : a.kind === 'volley'
                  ? 0.22
                  : 1.1,
          radius: a.kind === 'volley'
            ? R.volleyReach(a)
            : a.radius,
          source: e,
        };
      }
      rangedWarningShapes(e, out, solid = null) {
        const a = e.telegraph;
        // Only a public footprint can guide a precise exit. A checkerboard
        // exposes the selected tiles on each beat, never during setup.
        if (a && warningReady(a) && !a.anonymousCast && !a.mobileRogueCast &&
            !a.bossHeal && !a.masonCall && !a.selfDefense && !(e.family === 'ridge' && e.ledgerOpen)) {
          for (const shape of R.warningFootprints(a, this.attackPatches(a))) {
            shape.source = e;
            shape.cue = a;
            // A solid wave has no opening. Keep fighting and let normal
            // mitigation and post-hit care handle it.
            if (shape.gaps?.length || a.kind !== 'ring') out.push(shape);
            else if (!a.slowOnly && solid) solid.push(shape);
          }
        }
        // A released charge still occupies its remaining lane. Do not steer
        // back across it on the frame the public warning disappears.
        const m = e.motion;
        if (m?.charge && !m.anonymousCast && !m.mobileRogueCast && m.target &&
            m.total >= R.companionJudgment.rangedReactionSeconds) {
          out.push({ shape: 'line', source: e, cue: m, from: e, to: m.target,
            width: m.dreadMechanic === 'rush' ? m.radius : R.combatGeometry.chargeHalfWidth });
        }
        const ring = e.dreadClosure || e.cinderCordon;
        if (ring) {
          const shape = { shape: 'ring', source: ring, cue: ring, x: ring.x, y: ring.y,
            inner: ring.radius, outer: ring.radius, width: ring.width,
            gaps: ring.gaps || [ring.gapAngle], gapWidth: ring.gapWidth };
          // The change of opening gets its own public warning before it moves.
          const plan = R.attacks.cindermaw[0];
          if (ring.warning && ring.elapsed - (plan.switchAt - plan.switchWarning) + 1e-8 >=
              R.companionJudgment.rangedReactionSeconds) shape.gaps = [ring.nextGap];
          out.push(shape);
        }
        const board = e.board;
        if (board?.phase === 'warn' && board.timer > 0 &&
            R.boardWarning - board.timer + 1e-8 >= R.companionJudgment.rangedReactionSeconds)
          for (const cell of this.sentinelBoardCells(e))
            if (cell.selected) out.push({ ...cell, shape: 'box', source: e, cue: board });
      }
      rangedExitCandidates(u, a, exits) {
        const margin = R.companionJudgment.criticalAreaMargin + 1;
        if (a.shape === 'line') {
          const dx = a.to.x - a.from.x, dy = a.to.y - a.from.y;
          const length = Math.hypot(dx, dy) || 1;
          const nx = -dy / length, ny = dx / length;
          const side = (u.x - a.from.x) * nx + (u.y - a.from.y) * ny;
          for (const sign of [-1, 1]) {
            const step = sign * (a.width + R.companionJudgment.criticalAreaMargin + 0.1) - side;
            exits.push({ x: u.x + nx * step, y: u.y + ny * step });
          }
          for (const p of [a.from, a.to]) {
            const d = dist(u, p);
            if (d > 0 && d < a.width + margin)
              exits.push({ x: p.x + (u.x - p.x) * (a.width + margin) / d,
                y: p.y + (u.y - p.y) * (a.width + margin) / d });
          }
          return;
        }
        if (a.shape === 'box') {
          for (const sign of [-1, 1]) {
            const offset = sign * (a.size / 2 + margin);
            exits.push({ x: a.x + offset, y: u.y }, { x: u.x, y: a.y + offset });
          }
          return;
        }
        const dx = u.x - a.x, dy = u.y - a.y;
        const theta = dx || dy ? Math.atan2(dy, dx)
          : a.angle ?? Math.atan2(u.y - a.source.y, u.x - a.source.x);
        const radial = (angle, radius) =>
          exits.push({ x: a.x + radius * Math.cos(angle), y: a.y + radius * Math.sin(angle) });
        if (a.shape === 'ring') {
          // Aim through an advertised opening. Never infer the next gap.
          const outside = Math.max(a.inner, a.outer) + a.width + margin;
          if (dist(u, a) >= a.outer + a.width) radial(theta, outside);
          else for (const angle of a.gaps || []) radial(angle, outside);
          return;
        }
        radial(theta, a.radius + margin);
        if (a.shape !== 'cone') return;
        for (const sign of [-1, 1]) {
          const edge = a.angle + sign * a.halfAngle;
          const x = Math.cos(edge), y = Math.sin(edge);
          const along = Math.max(0, dx * x + dy * y);
          exits.push({ x: a.x + along * x - sign * margin * y,
            y: a.y + along * y + sign * margin * x });
        }
      }
      rangedWarningExit(u, threats, shapes) {
        const exits = [], body = this.actorRadius(u);
        for (const a of threats) this.rangedExitCandidates(u, a, exits);
        const clear = p => !this.companionAreaDanger(u, p, undefined, shapes) &&
          !this.blocked(p.x, p.y, this.zoneId, body) &&
          !this.barricadeCrossing(u, p) && this.clearSegment(u, p, body);
        const nearest = () => exits.sort((p, q) => dist(u, p) - dist(u, q)).find(clear);
        const direct = nearest();
        if (direct || threats.some(a => a.shape === 'ring')) return direct;
        // A wall or another patch can cover every normal exit. Try a bounded
        // set of alternate bearings, without a map search or faster movement.
        const distance = Math.max(16, dist(u, exits[0] || u));
        exits.length = 0;
        for (const scale of [1, 2, 4])
          for (let i = 0; i < 8; i++) {
            const angle = i * Math.PI / 4;
            const p = { x: u.x + Math.cos(angle) * distance * scale,
              y: u.y + Math.sin(angle) * distance * scale };
            if (clear(p)) return p;
          }
      }
      anonymousCastExit(u, caster, speed, dt, footprints) {
        // Only the caster and the generic preparation bar are public.
        const limit = R.companionJudgment.anonymousCastDistance;
        const distance = dist(u, caster);
        const step = Math.min(limit - distance, speed * dt);
        if (step <= 0) return null;
        const away = Math.atan2(u.y - caster.y, u.x - caster.x);
        const body = this.actorRadius(u);
        for (const turn of [0, Math.PI / 4, -Math.PI / 4, Math.PI / 2.5, -Math.PI / 2.5]) {
          const p = { x: u.x + step * Math.cos(away + turn), y: u.y + step * Math.sin(away + turn) };
          if ((!footprints.length || !this.companionAreaDanger(u, p, undefined, footprints)) &&
              !this.blocked(p.x, p.y, this.zoneId, body) &&
              !this.barricadeCrossing(u, p) && this.clearSegment(u, p, body)) return p;
        }
        return null;
      }
      rangedWarningResponse(u, living, dt, footprints, casters) {
        const cfg = R.companionJudgment;
        let state = rangedEvasions.get(u);
        if (state && state.zone !== this.zoneId) {
          rangedEvasions.delete(u);
          state = null;
        }
        const speed = this.companionRallyMoveSpeed(u, cfg.ordinarySpeed) *
          this.slowMovementFactor(u) * this.mireBogMovementFactor(u) * this.ashMovementFactor(u);
        const threats = footprints.filter(a => {
          // An enclosed ally must keep moving through the opening until
          // outside, even while standing in the currently safe angular gap.
          if (a.shape === 'ring' && a.gaps?.length && dist(u, a) < a.outer + a.width)
            return this.line(a.source, u);
          return this.companionAreaDanger(u, u, undefined, [a]) > 0;
        });
        let caster = null, nearest = cfg.anonymousCastDistance;
        for (const e of casters || []) {
          const d = dist(u, e);
          if (d <= nearest) {
            nearest = d;
            caster = e;
          }
        }
        const cast = threats[0]?.cue || caster?.telegraph;
        if (cast) {
          if (state?.cast !== cast) {
            this.clearCompanionTravel(u);
            rangedEvasions.set(u, { zone: this.zoneId, cast });
          }
          if (!u.order) this.criticalRangedFire(u);
          const exit = threats.length ? this.rangedWarningExit(u, threats, footprints)
            : this.anonymousCastExit(u, caster, speed, dt, footprints);
          if (exit) this.move(u, exit, speed, dt);
          return true;
        }
        if (!state) return false;
        if (footprints.some(a => a.cue === state.cast) ||
            casters?.some(e => e.telegraph === state.cast)) {
          if (!u.order) this.criticalRangedFire(u);
          return true;
        }
        // Once back in support range let normal combat choose the right position.
        // The hero may have moved since the dodge, so never retrace a stale path.
        const shapes = this.companionDangerShapes(undefined, u);
        const danger = p => this.companionAreaDanger(u, p, undefined, shapes);
        const outside = dist(u, this.hero) > cfg.maxAdvanceFromHero;
        const anchor = this.partyFollowPoint(u, living);
        const unsafe = danger(anchor);
        if (!outside && !unsafe) {
          rangedEvasions.delete(u);
          return false;
        }
        if (!u.order) this.criticalRangedFire(u);
        if (unsafe) return true;
        this._tacticalPartyTargets?.delete(u.id);
        const before = { x: u.x, y: u.y };
        this.followPartyMember(u, living, dt);
        // Check the actual terrain-routed step, including slides around obstacles.
        if (shapes.length && danger(u) > danger(before)) {
          u.x = before.x;
          u.y = before.y;
          this.clearCompanionTravel(u);
        }
        return true;
      }
      companionDangerShapes(horizon = R.companionJudgment.criticalAvoidLookahead, unit = null) {
        const publicWarnings = !!unit;
        if (this.peace) return [];
        const out = [],
          circle = (p, radius, source = p) => {
            if (Number.isFinite(p?.x) && Number.isFinite(p?.y) && radius > 0)
              out.push({ ...p, shape: 'circle', radius, source });
          },
          line = (from, to, width, source = from) => {
            if (
              Number.isFinite(from?.x) &&
              Number.isFinite(to?.x) &&
              Number.isFinite(from?.y) &&
              Number.isFinite(to?.y)
            )
              out.push({ shape: 'line', from, to, width, source });
          },
          attack = (e, a) => {
            if (!a || a.bossHeal || a.selfDefense || a.kind === 'summon' || a.kind === 'formation')
              return;
            if (a.kind === 'checkerboard') {
              if (a.boardPlan)
                for (const cell of this.sentinelBoardCells({ board: { ...a.boardPlan, beat: 0 } }))
                  if (cell.selected) out.push({ ...cell, shape: 'box', source: e });
            } else if (a.kind === 'line' || a.charge || a.landing || a.kind === 'pattern-charge') {
              if (a.landing && !a.charge) {
                for (const p of this.attackPatches(a)) circle(p, p.radius, e);
              } else {
                const from = { x: a.fromX ?? e.x, y: a.fromY ?? e.y };
                if (a.arenaLines)
                  for (const p of a.arenaLines) line({ x: p.fromX, y: p.fromY }, p, p.halfWidth, e);
                else if (a.path?.length || a.flightPath?.length) {
                  let previous = from;
                  for (const p of a.path || a.flightPath) {
                    line(previous, p, a.radius || R.combatGeometry.lineHalfWidth, e);
                    previous = p;
                  }
                } else if (a.count === 2 && !a.charge && !a.cargo) {
                  for (const n of [-85, 85]) {
                    const dx = Math.cos(a.angle + Math.PI / 2) * n,
                      dy = Math.sin(a.angle + Math.PI / 2) * n;
                    line(
                      { x: from.x + dx, y: from.y + dy },
                      { x: a.x + dx, y: a.y + dy },
                      R.combatGeometry.dualLineHalfWidth,
                      e,
                    );
                  }
                } else line(from, a, a.charge ? a.radius || 55 : R.combatGeometry.lineHalfWidth, e);
              }
            } else if (['cone', 'sector', 'canister', 'volley'].includes(a.kind)) {
              out.push(this.companionConeShape(e, a));
            } else if (a.kind === 'ring' && a.dreadMechanic === 'closure') {
              out.push({
                ...a,
                shape: 'ring',
                inner: a.initialRadius,
                outer: a.initialRadius,
                width: a.width,
                source: a,
              });
            } else if (a.kind === 'ring') circle(a, a.radius, e);
            else if (Number.isFinite(a.x) && Number.isFinite(a.y))
              for (const p of this.attackPatches(a)) circle(p, p.radius || a.radius, e);
          };
        for (const a of this.s.hazards) {
          if (!(a.life > 0)) continue;
          if (a.kind === 'ring') {
            if (publicWarnings && !a.gaps?.length) continue;
            const radius = a.radius || 0;
            out.push({
              ...a,
              shape: 'ring',
              inner: radius,
              outer:
                radius + (a.waveSpeed || R.combatGeometry.ringSpeed) * Math.min(horizon, a.life),
              width: R.combatGeometry.ringHalfWidth,
              source: a,
            });
          } else if (a.kind !== 'paving') circle(a, a.radius);
        }
        for (const e of this.zone().enemies) {
          if (e.hp <= 0 || e.neutral || e.returning) continue;
          // Only the preparation bar is visible. Do not construct a hidden
          // footprint for any companion, even in critical survival mode.
          if (publicWarnings) this.rangedWarningShapes(e, out);
          else if (!e.telegraph?.anonymousCast) attack(e, e.telegraph);
          if (
            e.motion &&
            !e.motion.bossHeal &&
            !e.motion.royalSidestepAfterStrike &&
            e.motion.aerial !== 'go-around'
          ) {
            const m = e.motion;
            line(e, m.target || m, m.radius || 55, e);
          }
          if (e.rangedAim) {
            line(e, e.rangedAim, R.balance.enemyProjectileHitRadius || 10, e);
            out.at(-1).enemyAim = e;
          }
          for (const v of e.dreadVapors || [])
            if (v.life > 0)
              v.kind === 'cone'
                ? out.push({
                    ...v,
                    shape: 'cone',
                    halfAngle: (v.angleDegrees * Math.PI) / 360,
                    source: v,
                  })
                : circle(v, v.radius);
          const ring = e.dreadClosure;
          if (ring && !publicWarnings) {
            const remaining = Math.max(0, ring.duration - ring.age),
              radius = ring.radius;
            out.push({
              ...ring,
              shape: 'ring',
              inner: radius,
              outer:
                radius +
                ((ring.finalRadius - ring.initialRadius) / ring.duration) *
                  Math.min(horizon, remaining),
              source: ring,
            });
            if (remaining <= horizon) circle(ring, ring.finalBlastRadius);
          }
          if (e.cinderCordon && !publicWarnings) {
            const c = e.cinderCordon,
              p = R.attacks.cindermaw[0],
              remaining = Math.max(0, p.cordonLife - c.elapsed);
            out.push({
              ...c,
              shape: 'ring',
              gaps: [c.gapAngle],
              gapWidth: p.gapWidth,
              width: p.width,
              inner: c.radius,
              outer:
                c.radius +
                ((p.finalRadius - p.initialRadius) / p.cordonLife) * Math.min(horizon, remaining),
              source: c,
            });
            if (!c.switched && c.elapsed + horizon >= p.switchAt)
              out.push({ ...out.at(-1), gaps: [c.nextGap] });
            if (remaining <= horizon)
              out.push({
                ...c,
                shape: 'circle',
                radius: p.finalRadius + p.width,
                gaps: [c.gapAngle],
                gapWidth: p.gapWidth,
                source: c,
              });
          }
          if (!publicWarnings && e.board?.phase === 'warn')
            for (const cell of this.sentinelBoardCells(e))
              if (cell.selected) out.push({ ...cell, shape: 'box', source: e });
          if (e.ashCloud?.expires > this.s.time) circle(e.ashCloud, 180);
        }
        for (const t of this.traps())
          if (t.phase < t.warningTime + t.activeTime || t.phase + horizon >= t.cycleLength) {
            if (t.kind === 'jet')
              line(
                { x: t.x - t.length / 2, y: t.y },
                { x: t.x + t.length / 2, y: t.y },
                t.halfWidth,
                null,
              );
            else circle(t, t.radius, null);
          }
        for (const p of this.s.projectiles)
          if (p.source === 'enemy' && p.life > 0 && (p.delay || 0) <= horizon) {
            const duration = Math.min(p.life, Math.max(0, horizon - (p.delay || 0)));
            const to = { x: p.x + p.dx * p.speed * duration, y: p.y + p.dy * p.speed * duration };
            line(p, to, 10, p);
            out.at(-1).fort = this.projectileFort(p);
          }
        return out;
      }
      companionAreaDanger(
        u,
        point = u,
        horizon = R.companionJudgment.criticalAvoidLookahead,
        shapes = null,
      ) {
        const padding = R.companionJudgment.criticalAreaMargin;
        let total = 0;
        for (const a of shapes || this.companionDangerShapes(horizon, u)) {
          if (a.shape === 'ring' && a.hit?.includes(u === this.hero ? 'hero' : u.id)) continue;
          const gap = dist(point, a),
            margin = padding;
          let depth = 0;
          if (a.shape === 'circle') depth = a.radius + margin - gap;
          else if (a.shape === 'line')
            depth = (a.width || 0) + margin - this.distanceToSegment(point, a.from, a.to);
          else if (a.shape === 'box')
            depth =
              a.size / 2 + margin - Math.max(Math.abs(point.x - a.x), Math.abs(point.y - a.y));
          else if (a.shape === 'cone') {
            const angle = Math.abs(
              Math.atan2(
                Math.sin(Math.atan2(point.y - a.y, point.x - a.x) - a.angle),
                Math.cos(Math.atan2(point.y - a.y, point.x - a.x) - a.angle),
              ),
            );
            if (angle <= a.halfAngle + Math.atan2(margin, Math.max(1, gap)))
              depth = a.radius + margin - gap;
          } else if (a.shape === 'ring') {
            const angle = Math.atan2(point.y - a.y, point.x - a.x);
            const inGap = a.gaps?.some(
              (g) =>
                Math.abs(Math.atan2(Math.sin(angle - g), Math.cos(angle - g))) <
                Math.max(0, a.gapWidth / 2 - Math.atan2(margin, Math.max(1, gap))),
            );
            if (!inGap) {
              const low = Math.min(a.inner, a.outer) - (a.width || 0) - margin,
                high = Math.max(a.inner, a.outer) + (a.width || 0) + margin;
              if (gap >= low && gap <= high) depth = Math.min(gap - low, high - gap) + 1;
            }
          }
          if (!(depth > 0)) continue;
          if (
            a.shape !== 'ring' &&
            a.gaps?.some(
              (g) =>
                Math.abs(
                  Math.atan2(
                    Math.sin(Math.atan2(point.y - a.y, point.x - a.x) - g),
                    Math.cos(Math.atan2(point.y - a.y, point.x - a.x) - g),
                  ),
                ) < Math.max(0, a.gapWidth / 2 - Math.atan2(margin, Math.max(1, gap))),
            )
          )
            continue;
          if (
            a.source &&
            !(a.enemyAim
              ? this.enemyRangedLine(a.enemyAim, point)
              : a.fort
                ? this.fortShotClear(a.source, point, a.fort)
                : this.line(a.source, point))
          )
            continue;
          total += 1 + depth / 100;
        }
        return total;
      }
      companionSurvivalScore(u, p, preferred, threats, shapes = null) {
        const cfg = R.companionJudgment;
        shapes ||= this.companionDangerShapes(undefined, u);
        let crossing = threats.reduce(
          (cost, e) =>
            cost + Math.max(0, Math.min(90, dist(u, e)) - this.distanceToSegment(e, u, p)) / 90,
          0,
        );
        if (shapes.length) {
          const initial = this.companionAreaDanger(u, u, cfg.criticalAvoidLookahead, shapes),
            steps = Math.max(1, Math.ceil(dist(u, p) / 24));
          for (let i = 1; i < steps; i++)
            crossing = Math.max(
              crossing,
              this.companionAreaDanger(
                u,
                { x: u.x + ((p.x - u.x) * i) / steps, y: u.y + ((p.y - u.y) * i) / steps },
                cfg.criticalAvoidLookahead,
                shapes,
              ) - initial,
            );
        }
        return (
          (this.companionAreaDanger(u, p, cfg.criticalAvoidLookahead, shapes) + crossing) *
            cfg.criticalDangerCost +
          (this.companionPositionProtected(u, p) ? 0 : cfg.criticalDangerCost / 4) +
          threats.reduce((sum, e) => sum + Math.max(0, 1 - dist(p, e) / 90) * e.weight, 0) *
            cfg.criticalDangerCost +
          dist(p, preferred) * cfg.criticalFormationCost +
          dist(p, u) * cfg.criticalTravelCost
        );
      }
      companionSurvivalRadius() {
        return R.companionJudgment.criticalFollowRadius;
      }
      withCriticalRetreatBudget(u, search, fallback) {
        const cfg = R.companionJudgment,
          now = this.s.time;
        let frame = criticalRetreatFrames.get(this);
        if (!frame || frame.zone !== this.zoneId || frame.time !== now) {
          frame = { zone: this.zoneId, time: now, remaining: cfg.criticalTerrainChecksPerTick };
          criticalRetreatFrames.set(this, frame);
        }
        const retry = criticalRetreatRetries.get(u);
        if (
          retry?.zone === this.zoneId &&
          now >= retry.since &&
          now < retry.until
        )
          return fallback();
        const allowed = Math.min(frame.remaining, cfg.criticalTerrainChecksPerSearch);
        if (allowed <= 0) {
          criticalRetreatRetries.set(u, {
            zone: this.zoneId, since: now, until: now + cfg.criticalTerrainRetrySeconds,
          });
          return fallback();
        }
        let remaining = allowed;
        const hadOwn = Object.hasOwn(this, 'blocked'),
          original = this.blocked;
        // Scope this strict count to one synchronous retreat search. A thrown
        // sentinel stops *nested* clearance and protection tests before they
        // can exceed the allowance; no unchecked path is reported as clear.
        this.blocked = function (...args) {
          if (remaining <= 0 || frame.remaining <= 0) throw criticalRetreatExhausted;
          remaining--;
          frame.remaining--;
          return original.apply(this, args);
        };
        try {
          return search();
        } catch (error) {
          if (error !== criticalRetreatExhausted) throw error;
          criticalRetreatRetries.set(u, {
            zone: this.zoneId, since: now, until: now + cfg.criticalTerrainRetrySeconds,
          });
          return fallback();
        } finally {
          if (hadOwn) this.blocked = original;
          else delete this.blocked;
        }
      }
      companionSurvivalPoint(u, living, threats) {
        const standing = { x: u.x, y: u.y };
        let best = null, bestScore = Infinity;
        return this.withCriticalRetreatBudget(
          u,
          () => {
            const cfg = R.companionJudgment,
              shapes = this.companionDangerShapes(undefined, u),
              preferred = this.partyFollowPoint(u, living),
              radius = this.companionSurvivalRadius(),
              // Spend the first checks on nearby steps *away* from the
              // closest live threat, not distant formation candidates. This
              // keeps first-tick withdrawal responsive on a small CPU budget.
              nearest = threats
                .filter((e) => Number.isFinite(e.x) && Number.isFinite(e.y))
                .sort((a, b) => dist(a, u) - dist(b, u))[0],
              away = nearest
                ? Math.atan2(u.y - nearest.y, u.x - nearest.x)
                : null,
              candidates = [];
            if (away !== null)
              for (const distance of [cfg.criticalStep, ...cfg.criticalLocalRadii])
                candidates.push({
                  x: u.x + Math.cos(away) * distance,
                  y: u.y + Math.sin(away) * distance,
                });
            candidates.push(preferred, { x: this.hero.x, y: this.hero.y }, standing);
            if (
              dist(u, this.hero) <= cfg.maxAdvanceFromHero &&
              this.companionPositionProtected(u) &&
              !this.companionAreaDanger(u, u, cfg.criticalAvoidLookahead, shapes)
            )
              return standing;
            for (const [origin, radii] of [
              [this.hero, [cfg.criticalPreferredRadius, radius]],
              [u, cfg.criticalLocalRadii],
            ])
              for (const r of radii)
                for (let i = 0; i < cfg.criticalDirections; i++) {
                  const angle = (i * Math.PI * 2) / cfg.criticalDirections;
                  candidates.push({
                    x: origin.x + Math.cos(angle) * r,
                    y: origin.y + Math.sin(angle) * r,
                  });
                }
            for (const point of candidates) {
              if (
                dist(point, this.hero) > radius ||
                this.blocked(point.x, point.y, this.zoneId, this.actorRadius(u)) ||
                !this.clearSegment(u, point, this.actorRadius(u))
              )
                continue;
              // Update only after every geometry check and the score finish.
              // An interrupted candidate must never become an escape target.
              const score = this.companionSurvivalScore(u, point, preferred, threats, shapes);
              if (score < bestScore) {
                best = point;
                bestScore = score;
              }
            }
            return best || standing;
          },
          () => best || standing,
        );
      }
      companionContributionRange(u, slot = 0) {
        if (u.charmOrigin && slot) return 0;
        if (!slot) return this.companionCombatReach(u);
        if (u.type === 'pet') return this.petSkillDefinition(u, slot)?.range || 0;
        if (slot === 2) return R.companionSkills.second[u.type]?.range || 0;
        return u.type === 'archer' ? 320 : u.type === 'soldier' ? 80 : 0;
      }
      companionContributionTargets() {
        const context = this.squadContext();
        if (!context.engaged) return [];
        if (context.boss) {
          if (this.s.squadDoctrine === 'focus') return [context.bossEnemy];
          const adds = this.zone().enemies.filter(
            (e) =>
              e.hp > 0 &&
              !e.neutral &&
              !e.returning &&
              e.type !== 'boss' &&
              this.tacticalDirectTargetable(e) &&
              (context.threats.includes(e) || (e.summon && e.owner === context.bossEnemy.id)),
          );
          return adds.length ? adds : [context.bossEnemy];
        }
        if (this.s.squadDoctrine === 'focus')
          return [
            context.threats.find((e) => e.id === this.s.heroTarget) ||
              context.threats.slice().sort((a, b) => dist(a, this.hero) - dist(b, this.hero))[0],
          ].filter(Boolean);
        return context.threats;
      }
      companionSafeContribution(u, target, slot = 0, protectedAt = null, withdrawalTargets = null) {
        const cfg = R.companionJudgment;
        if (
          !this.companionSurvivalMode(u) ||
          !target ||
          target.hp <= 0 ||
          !target.aggro ||
          target.neutral ||
          target.returning ||
          this.peace ||
          u.deathRollHeld ||
          u.keeperHeld ||
          this._tacticalScatter?.has(u.id) ||
          (!withdrawalTargets && dist(u, this.hero) > cfg.maxAdvanceFromHero) ||
          dist(u, target) > this.companionContributionRange(u, slot) ||
          !this.tacticalDirectTargetable(target) ||
          !(slot < 2 && this.companyRanged(u) ? this.rangedSegment(u, target) : this.line(u, target))
        )
          return false;
        const allowed = withdrawalTargets || this.companionContributionTargets();
        if (!allowed.includes(target)) return false;
        const victims =
          slot === 2
            ? this.companionSecondSkillTargets(u, target)
            : slot === 1 && u.type === 'pet'
              ? this.petSkillTargets(u, target, 1)
              : [target];
        if (!victims.length || victims.some((e) => !e.aggro || !allowed.includes(e))) return false;
        // A mobile release cannot hold position or start a preparation.
        if (withdrawalTargets)
          return slot < 2 && this.companyRanged(u) && !this.s.recallActive &&
            !this.concussionActive(u) && target.hpTarget !== 0;
        const margin =
          slot === 2 ? cfg.criticalChargeSafetyMargin : cfg.criticalInstantSafetyMargin;
        return (
          !this.companionHeroMoving() &&
          (protectedAt ? protectedAt(margin) : this.companionPositionProtected(u, u, margin)) &&
          !this.companionAreaDanger(
            u,
            u,
            slot === 2 ? R.chargedSkills.holdSeconds : cfg.criticalAvoidLookahead,
          )
        );
      }
      companionCriticalContribution(u) {
        // Selection is read-only: reuse protection queries for the same margin.
        // No cache survives this decision or covers movement, damage or geometry changes.
        const protection = new Map();
        const protectedAt = (margin) => {
          if (!protection.has(margin))
            protection.set(margin, this.companionPositionProtected(u, u, margin));
          return protection.get(margin);
        };
        const targets = this.companionContributionTargets()
          .slice()
          .sort((a, b) => dist(u, a) - dist(u, b));
        for (const target of targets) {
          if (!(this.mageSilenceActive(u) || this.concussionActive(u)) && (u.skillGlobalCd || 0) <= 0) {
            if ((u.skill1Cd || 0) <= 0 && this.companionSafeContribution(u, target, 1, protectedAt))
              return { target, slot: 1 };
            if (
              (u.skill2Cd || 0) <= 0 &&
              this.companionSecondSkillUnlocked() &&
              this.companionSafeContribution(u, target, 2, protectedAt)
            )
              return { target, slot: 2 };
          }
          if (this.companionSafeContribution(u, target, 0, protectedAt)) return { target, slot: 0 };
        }
        return null;
      }
      criticalRangedFire(u) {
        if (!this.companyRanged(u) || this.s.recallActive || this.peace || this.townBlocksOffense(u))
          return;
        const skill = !u.charmOrigin && !this.mageSilenceActive(u) &&
          this.ordinaryReady(u, 'skillGlobalCd') && this.ordinaryReady(u, 'skill1Cd');
        if (!skill && u.cd > 0) return;
        // Shoot from here before moving out of range. Never steer, hold or start a charge.
        const targets = this.companionContributionTargets().slice().sort((a, b) => dist(u, a) - dist(u, b));
        for (const e of targets) {
          if (e.hpTarget === 0) continue;
          const close = u.type === 'archer' && dist(u, e) < R.companionSkills.veteran.coveringRange;
          if ((skill && (!close || (this.s.expeditionRank || 1) >= R.companionSkills.veteran.expeditionRank) &&
              this.companionUseFirstSkill(u, e, targets)) ||
              (u.cd <= 0 && this.companionCoverAttack(u, e, true, false, targets))) {
            this._tacticalPartyTargets?.set(u.id, e.id);
            return;
          }
        }
      }
      followCriticalCompanion(u, living, dt, state) {
        const cfg = R.companionJudgment;
        this._tacticalPartyTargets?.delete(u.id);
        const moving = this.companionHeroMoving();
        // A distant hero is a higher-priority escape anchor than local replan.
        // Keep the native followCompanion collision checks fully authoritative.
        if (moving || dist(u, this.hero) > cfg.maxAdvanceFromHero) {
          this.clearPartyCharge(u);
          state.contributing = false;
          state.evading = false;
          state.guiding = true;
          this.criticalRangedFire(u);
          const distance = dist(u, this.hero),
            guide = heroGuidance.get(this),
            copy = moving && distance <= cfg.maxAdvanceFromHero;
          state.point = copy
            ? { x: u.x + guide.dx, y: u.y + guide.dy }
            : { x: this.hero.x, y: this.hero.y };
          const before = { x: u.x, y: u.y };
          const speed =
            this.companionRallyMoveSpeed(
              u,
              distance > 650 ? 500 : distance > 350 ? 390 : distance > 200 ? 315 : cfg.ordinarySpeed,
            ) *
            this.slowMovementFactor(u) *
            this.mireBogMovementFactor(u) *
            this.ashMovementFactor(u);
          this.followCompanion(
            u,
            state.point,
            speed,
            dt,
            copy ? 0 : cfg.criticalHeroFollowStop,
            false,
          );
          state.guidanceMovedAt = this.s.time;
          state.guidanceMoved = dist(before, u);
          if (this.s.recallActive && !moving) {
            const target = this.companionContributionTargets().find((e) =>
              this.companionSafeContribution(u, e, 0),
            );
            if (target && this.companionCoverAttack(u, target, true))
              this._tacticalPartyTargets?.set(u.id, target.id);
          }
          return true;
        }
        // The hero has stopped. Replan immediately if either our current spot
        // or the old destination is threatened by a newly marked attack.
        const exposed = this.companionAreaDanger(u);
        if (state.guiding) {
          state.guiding = false;
          state.point = this.companionSurvivalPoint(u, living, this.companionSurvivalThreats());
          this.clearCompanionTravel(u);
        }
        if (
          (!state.evading && exposed) ||
          !state.point ||
          this.companionAreaDanger(u, state.point)
        ) {
          state.point = this.companionSurvivalPoint(u, living, this.companionSurvivalThreats());
          state.contributing = false;
          state.evading = !!exposed;
        }
        if (!exposed) state.evading = false;
        const pending = this._companionCharges?.get(u.id),
          prepared = pending && this.zone().enemies.find((e) => e.id === pending.targetId),
          observation = this.partyChargeState(u);
        if (
          pending &&
          !this.s.recallActive &&
          observation &&
          !observation.interrupted &&
          !this.concussionActive(u) &&
          this.companionSafeContribution(u, prepared, 2)
        ) {
          this.companionPreparingBasic(u, prepared);
          state.contributing = true;
          state.point = { x: u.x, y: u.y };
          this.clearCompanionTravel(u);
          return true;
        }
        this.clearPartyCharge(u);
        const contribution = !this.s.recallActive && this.companionCriticalContribution(u);
        if (contribution) {
          state.contributing = true;
          state.point = { x: u.x, y: u.y };
          this.clearCompanionTravel(u);
          const fired = contribution.slot
            ? this.companionCombatAction(u, contribution.target)
            : this.companionCoverAttack(u, contribution.target);
          if (fired) this._tacticalPartyTargets?.set(u.id, contribution.target.id);
          return true;
        }
        if (state.contributing) {
          state.contributing = false;
          state.point = this.companionSurvivalPoint(u, living, this.companionSurvivalThreats());
          this.clearCompanionTravel(u);
        }
        const distance = dist(u, this.hero),
          speed =
            this.companionRallyMoveSpeed(
              u,
              distance > 650 ? 500 : distance > 350 ? 390 : distance > 200 ? 315 : cfg.ordinarySpeed,
            ) *
            this.slowMovementFactor(u) *
            this.mireBogMovementFactor(u) *
            this.ashMovementFactor(u),
          before = { x: u.x, y: u.y };
        this.criticalRangedFire(u);
        const stop =
          this.companionAreaDanger(u) || !this.companionPositionProtected(u)
            ? 0
            : cfg.criticalArrivalRadius;
        this.followCompanion(u, state.point, speed, dt, stop, false);
        if (dist(before, u) < 0.1 && dist(u, state.point) > cfg.criticalArrivalRadius) {
          // If a distant anchor has no safe route, make a bounded local escape
          // without ever relaxing hostile or terrain collision.
          let best = null;
          const escape = this.withCriticalRetreatBudget(
            u,
            () => {
              const danger = this.companionSurvivalThreats(),
                preferred = this.partyFollowPoint(u, living),
                standingScore = this.companionSurvivalScore(u, u, preferred, danger);
              let bestScore = standingScore;
              for (let i = 0; i < cfg.criticalDirections; i++) {
                const angle = (i * Math.PI * 2) / cfg.criticalDirections,
                  p = {
                    x: u.x + Math.cos(angle) * cfg.criticalStep,
                    y: u.y + Math.sin(angle) * cfg.criticalStep,
                  };
                if (
                  dist(p, this.hero) <=
                    Math.max(this.companionSurvivalRadius(danger), dist(u, this.hero)) + 1 &&
                  this.clearSegment(u, p, this.actorRadius(u))
                ) {
                  const score = this.companionSurvivalScore(u, p, preferred, danger);
                  if (score < bestScore) {
                    best = p;
                    bestScore = score;
                  }
                }
              }
              return best;
            },
            () => best,
          );
          // Movement is *outside* the planning budget and still checks real
          // collision. No result means stay put, not permission to phase.
          if (escape) this.move(u, escape, speed, dt);
        }
        if (this.s.recallActive) {
          const counter = this.companionContributionTargets().find((e) =>
            this.companionSafeContribution(u, e, 0),
          );
          if (counter && this.companionCoverAttack(u, counter, true))
            this._tacticalPartyTargets?.set(u.id, counter.id);
        }
        return true;
      }
      followRecalledCompanion(u, living, dt) {
        const index = Math.max(0, living.indexOf(u)),
          count = Math.min(6, living.length),
          row = Math.floor(index / 6),
          angle = ((index % 6) * Math.PI * 2) / count + (row ? Math.PI / 6 : 0),
          radius = R.companionRecall.formationRadius + row * 24,
          desired = {
            x: this.hero.x + Math.cos(angle) * radius,
            y: this.hero.y + Math.sin(angle) * radius,
          };
        let point = this.safe(desired.x, desired.y);
        if (dist(point, this.hero) > R.companionRecall.arrivalRadius - 10) point = this.hero;
        const d = dist(u, this.hero),
          speed =
            this.companionRallyMoveSpeed(u, d > 650 ? 500 : d > 350 ? 390 : d > 200 ? 315 : R.companionJudgment.ordinarySpeed) *
            this.slowMovementFactor(u) *
            this.mireBogMovementFactor(u) *
            this.ashMovementFactor(u);
        return this.follow(u, point, speed, dt, point === this.hero ? 35 : 15);
      }
      companionCombatReach(u) {
        const monster = this.charmedCompanionProfile(u);
        if (monster) return monster.reach;
        return u.type === 'pet'
          ? this.petDefinition(u)?.role === 'ranged'
            ? R.balance.companions.petBasicRange
            : R.balance.companions.petMeleeBasicRange
          : u.type === 'archer'
            ? R.balance.companions.archerBasicRange
            : R.balance.companions.soldierMeleeBasicRange;
      }
      companionEnemyWeight(e) {
        const cfg = R.companionJudgment;
        return e.type === 'boss'
          ? cfg.bossWeight
          : e.captain || e.roomCaptain || e.fieldCaptain
            ? cfg.captainWeight
            : e.form === 'ringleader'
              ? cfg.ringleaderWeight
              : 1;
      }
      // A committed basic release is visible even if the damage is refused.
      // Keep the existing landed-only melee event and foley at each caller.
      companionMeleeBasicDamage(u, target, criticalReceipt) {
        const weapon = u.charmOrigin ? 'claw' : 'sword';
        this.effects.push({
          type: 'meleeReachCue',
          actor: 'companion',
          role: 'soldier',
          source: u.id,
          weapon,
          material: u.charmOrigin ? 'claw' : 'steel',
          x: u.x,
          y: u.y,
          targetX: target.x,
          targetY: target.y,
        });
        return this.developerCompanionDamage(
          u, 'Basic attack', target,
          this.troopCriticalDamage(criticalReceipt, this.companionBasicAttackDamage(u)),
          { automaticBasic: true, criticalExecution: criticalReceipt },
        );
      }
      // Wait only for arrows still on this bow. Flight and another Archer's
      // pending shots never hold a basic, and the basic clock keeps ticking.
      tripleShotPending(u) {
        return u.type === 'archer' && !u.charmOrigin && this.s.projectiles.some(
          p => p.source === u.id && p.companionDelayedLaunch && p.companionSkill === 'triple-shot',
        );
      }
      companionPreparingBasic(u, target) {
        if (u.cd > 0 || this.peace || this.s.recallActive || !target || target.hpTarget === 0 ||
            this.concussionActive(u) || (u.type === 'archer' && !this.rangedLine(u, target)))
          return false;
        // Use ordinary reach and recovery, without movement or another skill.
        return this.companionCoverAttack(u, target, true);
      }
      companionCoverAttack(u, e, basicOnly = false, followUp = false, withdrawalTargets = null) {
        if (this.townBlocksOffense(u)) return false;
        if (this.companionWithdrawalMode(u) && !this.companionSafeContribution(u, e, 0, null, withdrawalTargets)) return false;
        if (!basicOnly && this.companionCoveringShot(u, e)) return true;
        if (
          !e ||
          e.hp <= 0 ||
          e.neutral ||
          e.returning ||
          (!followUp && u.cd > 0) || this.tripleShotPending(u) ||
          dist(u, e) > this.companionCombatReach(u) ||
          !(this.companionSurvivalMode(u) && this.companyRanged(u) ? this.rangedSegment(u, e) : this.line(u, e)) ||
          !this.tacticalDirectTargetable(e)
        )
          return false;
        if (u.type === 'pet') return this.petDefensiveCounter(u, e, followUp, withdrawalTargets);
        // A normal shot alongside a special needs the same launch cue.
        // Free follow-ups keep their own timing and presentation below.
        if (u.type === 'archer' && !followUp) {
          this.archerBasic(u, e, dist(u, e));
          return true;
        }
        if (!followUp) u.cd = this.companionBasicInterval(u) / this.companionRallyAttackSpeed(u);
        const criticalReceipt = this.troopCriticalRelease(u, 'basic');
        if (u.type === 'archer') {
          const d = Math.max(1, dist(u, e));
          this.queueFriendlyProjectile(u, {
            id: 'projectile-' + this.s.nextId++,
            x: u.x,
            y: u.y,
            dx: (e.x - u.x) / d,
            dy: (e.y - u.y) / d,
            target: e.id,
            damage: this.troopCriticalDamage(criticalReceipt, this.companionBasicAttackDamage(u)),
            source: u.id,
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            ...this.charmedProjectileFlight(u),
          });
          if (this.s.mode === 'developer')
            this.developerCompanionTrackProjectile(u, 'Basic attack', this.s.projectiles.at(-1));
          return true;
        }
        const hit = this.companionMeleeBasicDamage(u, e, criticalReceipt);
        if (hit)
          this.event('melee', {
            actor: 'companion',
            role: 'soldier',
            source: u.id,
            weapon: u.charmOrigin ? 'claw' : 'sword',
            x: e.x,
            y: e.y,
            target: e.id,
          });
        return hit;
      }
      // A distant target is fine if it can be hit from a close position.
      // Never extend the chase by bouncing support between party members.
      rogueScreenTargets(u, targets, fieldRadius) {
        const cfg = R.rogueFormation, reach = this.companionCombatReach(u);
        let best = Infinity, choices = [];
        for (const e of targets) {
          const advance = dist(this.hero, e) - reach;
          if (advance > cfg.pursuit) continue;
          const tier = advance <= cfg.preferred ? 0 : advance <= cfg.cohesion ? 1 :
            advance <= fieldRadius ? 2 : 3;
          if (tier < best) { choices = []; best = tier; }
          if (tier === best) choices.push(e);
        }
        return choices;
      }
      // Guard can screen an active threat inside the ranged hero's firing
      // envelope. The extension is hero-centered, never chained via allies.
      soldierInterceptRange(u, target) {
        if (u.type !== 'soldier' || u.order || this.s.recallActive ||
            this.s.squadDoctrine !== 'guard' ||
            (this.hero.class !== 'mage' && this.hero.class !== 'ranger') ||
            !target?.aggro || target.neutral || target.returning || target.hp <= 0 ||
            target.hpTarget === 0 || this.hero.hp <= 0 ||
            u.hp / u.maxHp <= R.companionJudgment.woundedFraction) return 0;
        const range = this.heroBasicRange();
        return dist(this.hero, target) <= range && this.line(this.hero, target) ? range : 0;
      }
      companionSafetyAssessment(u, target, living) {
        const cfg = R.companionJudgment,
          intercept = this.soldierInterceptRange(u, target),
          enemies = this.zone().enemies.filter((e) => e.hp > 0 && !e.neutral && !e.returning),
          weight = (a) =>
            cfg.minimumAllyWeight +
            (1 - cfg.minimumAllyWeight) * Math.max(0, Math.min(1, a.hp / a.maxHp)),
          allies = living.filter(
            (a) =>
              !this.companionSurvivalMode(a) &&
              (!a.order || (this.gatheringUnit(u) && this.gatheringUnit(a))) &&
              dist(a, u) <= cfg.supportRadius &&
              this.clearSegment(a, u),
          ),
          heroNearby =
            this.hero.hp > 0 &&
            dist(this.hero, u) <= Math.max(cfg.supportRadius, intercept) &&
            this.clearSegment(this.hero, u),
          support =
            allies.reduce((sum, a) => sum + weight(a), 0) +
            (heroNearby ? cfg.heroWeight * weight(this.hero) : 0),
          danger = enemies
            .filter(
              (e) => dist(e, target) <= cfg.threatRadius || dist(e, u) <= cfg.nearThreatRadius,
            )
            .reduce((sum, e) => sum + this.companionEnemyWeight(e), 0),
          nearby = enemies
            .filter((e) => dist(e, u) <= cfg.nearThreatRadius)
            .reduce((sum, e) => sum + this.companionEnemyWeight(e), 0),
          wounded =
            (this.companionSurvivalMode(u) &&
              (target?.aggro || nearby >= 1 || this.companionAreaDanger(u) > 0)) ||
            (u.hp / u.maxHp <= cfg.woundedFraction && nearby >= cfg.woundedThreatForce),
          ranged =
            u.type === 'archer' || (u.type === 'pet' && this.petDefinition(u)?.role === 'ranged'),
          midline = this.hero.class === 'rogue' && !u.order && !this.s.recallActive,
          unsupported =
            (midline && (dist(u, this.hero) > R.rogueFormation.pursuit ||
              dist(target, this.hero) > R.rogueFormation.pursuit + this.companionCombatReach(u))) ||
            (dist(u, this.hero) > intercept &&
              this.companionSupportDistance(u, u) > cfg.maxAdvanceFromHero) ||
            this.companionPursuitDetour(u) ||
            (!intercept && dist(target, this.hero) - (ranged ? this.companionCombatReach(u) : 55) >
              cfg.maxAdvanceFromHero &&
              dist(u, target) > this.companionCombatReach(u)),
          overwhelmed = danger >= cfg.minimumEnemyForce && danger > support * cfg.overwhelmRatio,
          heroCommitted =
            heroNearby &&
            dist(this.hero, target) <= Math.max(cfg.heroCommittedRange, this.heroBasicRange()) &&
            this.line(this.hero, target);
        return {
          unsafe: unsupported || wounded || (overwhelmed && !heroCommitted),
          safe: !unsupported && !wounded && (danger <= support * cfg.safeRatio || heroCommitted),
          enemies,
          danger,
          support,
        };
      }
      companionRegroupPoint(u, living, enemies) {
        const cfg = R.companionJudgment,
          points = [this.partyFollowPoint(u, living)];
        for (const ally of living) {
          if (
            ally === u ||
            ally.order ||
            ally.hp / ally.maxHp < cfg.woundedFraction ||
            dist(ally, this.hero) > cfg.supportRadius
          )
            continue;
          const d = Math.max(1, dist(u, ally));
          const point = this.safe(
            ally.x + ((u.x - ally.x) / d) * 65,
            ally.y + ((u.y - ally.y) / d) * 65,
          );
          if (this.hero.class !== 'rogue' || dist(point, this.hero) <= R.rogueFormation.regroup)
            points.push(point);
        }
        const score = (p) =>
          enemies
            .filter((e) => dist(e, p) < cfg.nearThreatRadius)
            .reduce((sum, e) => sum + this.companionEnemyWeight(e), 0) *
            cfg.anchorDangerCost +
          dist(p, this.hero) * 0.25 +
          dist(p, u) * 0.1;
        return points.sort((a, b) => score(a) - score(b))[0];
      }
      companionJudgmentState(u) {
        let state = companionJudgments.get(u);
        if (!state || state.zone !== this.zoneId) {
          state = { zone: this.zoneId, next: 0, regrouping: false, safeSince: null };
          companionJudgments.set(u, state);
        }
        return state;
      }
      companionCautiousCombat(u, target, living, dt) {
        const cfg = R.companionJudgment,
          critical = this.companionSurvivalMode(u),
          state = this.companionJudgmentState(u);
        // Arrival completes the rejected pursuit. Do not let its stale route
        // flag prevent a fresh safety assessment forever at the regroup point.
        if (state.regrouping && state.point && dist(u, state.point) <= cfg.arrivalRadius)
          this.clearCompanionTravel(u);
        if (
          this.s.time >= state.next ||
          state.target !== target.id ||
          state.critical !== critical ||
          (critical && state.hero && dist(state.hero, this.hero) > 50) ||
          (!state.regrouping && this.companionPursuitDetour(u))
        ) {
          const wasCritical = state.critical,
            assessment = this.companionSafetyAssessment(u, target, living);
          state.critical = critical;
          state.hero = { x: this.hero.x, y: this.hero.y };
          state.next = this.s.time + cfg.assessSeconds;
          state.target = target.id;
          state.enemies = assessment.enemies;
          if (assessment.unsafe) {
            state.regrouping = true;
            state.safeSince = null;
          } else if (state.regrouping) {
            if (assessment.safe) {
              state.safeSince ??= this.s.time;
              if (this.s.time - state.safeSince >= cfg.regroupSeconds) state.regrouping = false;
            } else state.safeSince = null;
          }
          state.point = state.regrouping
            ? critical
              ? this.companionSurvivalPoint(u, living, this.companionSurvivalThreats())
              : this.companionRegroupPoint(u, living, assessment.enemies)
            : null;
          if (critical && !wasCritical && state.regrouping)
            this.notice(
              'Critically wounded companions are keeping their distance.',
              2.8,
              'Safe attacks and skills remain available; retreat comes first.',
              'feedback',
            );
        }
        if (!state.regrouping) return false;
        if (critical) return this.followCriticalCompanion(u, living, dt, state);
        // Defensive Triple Shot is an existing veteran technique. Take the
        // shot before moving out of its close range, then keep withdrawing.
        const canCover = u.type === 'archer' && !u.charmOrigin &&
          (this.s.expeditionRank || 1) >= R.companionSkills.veteran.expeditionRank &&
          this.ordinaryReady(u, 'skill1Cd') && this.ordinaryReady(u, 'skillGlobalCd');
        if (canCover) {
          const pursuer = (state.enemies || [])
            .filter(e => e.hp > 0 && e.aggro && !e.neutral && !e.returning &&
              dist(u, e) < R.companionSkills.veteran.coveringRange)
            .sort((a, b) => dist(u, a) - dist(u, b))
            .find(e => this.tacticalDirectTargetable(e, true) && this.rangedSegment(u, e));
          this.companionCoveringShot(u, pursuer);
        }
        const point = state.point || this.partyFollowPoint(u, living),
          before = { x: u.x, y: u.y };
        if (dist(u, point) > cfg.arrivalRadius) {
          this.followCompanion(
            u,
            point,
            this.companionRallyMoveSpeed(u, cfg.ordinarySpeed) *
              this.slowMovementFactor(u) *
              this.mireBogMovementFactor(u) *
              this.ashMovementFactor(u),
            dt,
            cfg.arrivalRadius,
            !(state.escapeUntil > this.s.time),
          );
          state.stalled = dist(before, u) < 0.1 ? (state.stalled || 0) + dt : 0;
          // Escape an enclosing crowd toward support if no fully clear route
          // exists. Physical collision remains authoritative; never teleport.
          if (state.stalled >= cfg.escapeDelay) {
            state.escapeUntil = this.s.time + cfg.escapeSeconds;
            state.stalled = 0;
          }
        }
        if (u.cd > 0 && !canCover) return true;
        // Recheck from the new position. A concealed or obstructed pursuer
        // must not consume the only target choice for a defensive basic.
        const reach = this.companionCombatReach(u);
        const attacker = (state.enemies || [])
          .filter(e => e.hp > 0 && e.aggro && !e.neutral && !e.returning &&
            (target.type === 'boss' || e.type !== 'boss') && dist(u, e) <= reach)
          .sort((a, b) => dist(a, u) - dist(b, u))
          .find(e => this.tacticalDirectTargetable(e) && this.line(u, e));
        if (attacker && this.companionCoverAttack(u, attacker))
          this._tacticalPartyTargets.set(u.id, attacker.id);
        return true;
      }
      clearGatheringIntent(u) {
        laborAttacks.delete(u);
        depositPlans.delete(u);
        depositTrips.delete(u);
        deliveryAvoidance.delete(u);
        this.clearCompanionTravel(u);
      }
      noteGatheringAttack(u, e) {
        if (this.gatheringUnit(u) && e?.hp > 0)
          laborAttacks.set(u, {
            zone: this.zoneId,
            id: e.id,
            until: this.s.time + R.gatheringTravel.defenseSeconds,
          });
      }
      gatheringCounterattack(u) {
        if (this.townBlocksOffense(u)) return false;
        const receipt = laborAttacks.get(u);
        if (
          !receipt ||
          receipt.zone !== this.zoneId ||
          receipt.until <= this.s.time ||
          this.peace ||
          u.cd > 0 || this.tripleShotPending(u)
        )
          return;
        const e = this.zone().enemies.find(
            (e) => e.id === receipt.id && e.hp > 0 && !e.neutral && !e.returning,
          ),
          reach = this.companionCombatReach(u);
        if (!e || dist(e, u) > reach || !this.line(u, e) || !this.tacticalDirectTargetable(e))
          return;
        u.cd = this.companionBasicInterval(u) / this.companionRallyAttackSpeed(u);
        const criticalReceipt = this.troopCriticalRelease(u, 'basic');
        if (u.type === 'archer') {
          const d = Math.max(1, dist(u, e));
          this.queueFriendlyProjectile(u, {
            id: 'projectile-' + this.s.nextId++,
            x: u.x,
            y: u.y,
            dx: (e.x - u.x) / d,
            dy: (e.y - u.y) / d,
            target: e.id,
            damage: this.troopCriticalDamage(criticalReceipt, this.companionBasicAttackDamage(u)),
            source: u.id,
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            ...this.charmedProjectileFlight(u),
          });
          if (this.s.mode === 'developer')
            this.developerCompanionTrackProjectile(u, 'Basic attack', this.s.projectiles.at(-1));
        } else if (this.companionMeleeBasicDamage(u, e, criticalReceipt))
          this.event('melee', {
            actor: 'companion',
            role: 'soldier',
            source: u.id,
            weapon: u.charmOrigin ? 'claw' : 'sword',
            x: e.x,
            y: e.y,
            target: e.id,
          });
      }
      gatheringRouteLength(u, target, cautious = false) {
        const path = this.companionRoute(u, target, cautious);
        if (!path.length) return Infinity;
        let length = 0,
          from = u;
        for (const p of path) {
          length += dist(from, p);
          from = p;
        }
        return length;
      }
      heroDisplayName() {
        return (
          (this.s.throneClaimed && this.hero.regnalName) || this.hero.customName || this.hero.class
        );
      }
      nameHero(value, regnal = false) {
        const name = normalizeCharacterName(value),
          key = regnal ? 'regnalName' : 'customName';
        if (!name || this.hero[key] || (regnal && !this.s.throneClaimed)) return false;
        this.hero[key] = name;
        return true;
      }
      nextRogueCharmNickname() {
        const locale = this.rogueNicknameLanguage === 'es' ? 'es' : 'en',
          pool = R.rogueCharmNicknames[locale],
          cursor = this.s.rogueNicknameCursor ??= { en: 0, es: 0 },
          original = cursor[locale] || 0,
          used = new Set(this.s.party.map((u) => u.customName)
            .filter(Boolean).map((name) => name.toLocaleLowerCase()));
        for (let offset = 0; offset < pool.length; offset++) {
          const index = (original + offset) % pool.length,
            name = pool[index];
          if (used.has(name.toLocaleLowerCase())) continue;
          cursor[locale] = (index + 1) % pool.length;
          return name;
        }
        // Extremely large inherited rosters can occupy all 70 suggestions.
        // Stay within the existing 24-character, one-time naming contract.
        const base = pool[original],
          limit = 24;
        for (let suffix = 2; suffix <= 200; suffix++) {
          const end = ' ' + suffix,
            name = Array.from(base).slice(0, limit - end.length).join('') + end;
          if (used.has(name.toLocaleLowerCase())) continue;
          cursor[locale] = (original + 1) % pool.length;
          return name;
        }
        throw Error('Charmed nickname pool exhausted');
      }
      nameCompanion(id, value) {
        const unit = this.s.party.find((u) => u.id === id),
          name = normalizeCharacterName(value);
        if (!unit || !name || unit.customName) return false;
        unit.customName = name;
        return true;
      }
      companionDisplayName(unit) {
        if (unit.customName) return unit.customName;
        if (unit.charmOrigin) return unit.charmOrigin.typeName;
        if (!['soldier', 'archer', 'pet'].includes(unit.type))
          return unit.name || unit.type || 'Companion';
        return unit.type === 'pet'
          ? this.petDefinition(unit)?.name || 'Boss pet'
          : unit.type === 'archer'
            ? 'Ranger'
            : 'Soldier';
      }
      rangerRallyActive(u) {
        return (
          !!u &&
          u.hp > 0 &&
          u.active !== false &&
          u.rangerRallyZone === this.zoneId &&
          (u.rangerRallyUntil || 0) > this.s.time
        );
      }
      rogueSongBoon(u, family) {
        if (
          this.hero.class !== 'rogue' ||
          !u || u.hp <= 0 ||
          (u !== this.hero && (u.active === false || !this.s.party.includes(u)))
        ) return null;
        const saved = roguePerformanceBoons.get(u);
        const entries = saved?.zone === this.zoneId ? saved[family] : null;
        if (!entries?.length) return null;
        // Independently cast songs overlap for their own legal lifetimes.
        // Keep one-instance reads allocation-free for frequent combat checks.
        const active = entries.filter((effect) => effect.until > this.s.time);
        if (!active.length) return null;
        if (active.length === 1) return active[0];
        const sum = { until: 0, protection: false };
        for (const entry of active) {
          sum.until = Math.max(sum.until, entry.until);
          sum.protection ||= entry.protection;
          for (const field of ['basicDamage', 'move', 'recovery', 'specialRecovery',
            'outgoing', 'incomingHealing', 'remainingHeal', 'criticalChance', 'specialDamage'])
            sum[field] = (sum[field] || 0) + (entry[field] || 0);
        }
        return sum;
      }
      applyRogueSongBoon(u, family, form) {
        if (!['refrain', 'cadence', 'quickstep', 'borrowedTime', 'steadyBeat', 'firmFooting', 'mending', 'finale'].includes(family) ||
          this.hero.class !== 'rogue' ||
          !(u === this.hero ? u.hp > 0 : this.activeLivingParty().includes(u)))
          return false;
        let state = roguePerformanceBoons.get(u);
        if (!state || state.zone !== this.zoneId) {
          state = { zone: this.zoneId };
          roguePerformanceBoons.set(u, state);
        }
        const until = this.s.time + Math.min(R.rogueHeroFoundation.songMaxSeconds, Math.max(0, form.seconds || 0));
        if (until <= this.s.time) return false;
        // One finite record per actual successful cast; successive tap,
        // charged and automatic performances can truly combine. Remove
        // expired records on the next application, no permanent unit stats.
        const entries = (state[family] || []).filter((e) => e.until > this.s.time);
        entries.push({
          until,
          basicDamage: Math.max(0, form.basicDamage || 0),
          move: Math.max(0, form.move || 0),
          recovery: Math.max(0, form.recovery || 0),
          specialRecovery: Math.max(0, form.specialRecovery || 0),
          outgoing: Math.max(0, form.outgoing || 0),
          protection: !!form.protection,
          incomingHealing: Math.max(0, form.incomingHealing || 0),
          // Each lawful Mending cast owns a separate finite healing budget;
          // critical levels cannot amplify its later delivery ticks again.
          // B1 Rank-8 charged Mending: 16%, or 24% with a level-3 critical.
          // The bound is per cast, not a limit on overlapping songs.
          remainingHeal: this.outgoingHeal(this.hero, Math.min(u.maxHp * (form.criticalMending === true ? 0.24 : 0.16),
            u.maxHp * Math.max(0, form.healFraction || 0))),
          criticalChance: Math.max(0, form.criticalChance || 0),
          specialDamage: Math.max(0, form.specialDamage || 0),
        });
        state[family] = entries;
        return true;
      }
      advanceRogueMending(dt) {
        if (this.hero.class !== 'rogue' || !Number.isFinite(dt) || dt <= 0) return;
        for (const u of [this.hero, ...this.activeLivingParty()]) {
          // The clock already advanced this frame. Deliver the final lawful
          // finite Mending slice if still active at frame start, without
          // reviving fallen units or extending its expiry.
          const state = roguePerformanceBoons.get(u),
            effects = state?.zone === this.zoneId ? state.mending : null;
          if (u.hp <= 0 || !effects?.length) continue;
          for (const effect of effects) {
            if (effect.until <= this.s.time - dt || !(effect.remainingHeal > 0)) continue;
            const live = Math.max(0.01, effect.until - (this.s.time - dt)),
              paid = Math.min(effect.remainingHeal,
                effect.remainingHeal * Math.min(dt, live) / live);
            this.healHp(u, paid);
            effect.remainingHeal = Math.max(0, effect.remainingHeal - paid);
          }
        }
      }
      companionRallyMoveSpeed(u, base) {
        const rally = this.rangerRallyActive(u)
          ? Math.min(0.27, u.rangerRallyMovement || 0) : 0;
        const quickstep = this.rogueSongBoon(u, 'quickstep')?.move || 0;
        const profile = this.charmedCompanionProfile(u);
        const speed = this.companionMoveSpeed(base) * (profile?.speed || 1);
        // Ordinary pursuit should never be slower than a wild monster's
        // 175-unit baseline. Explicit short defensive moves keep their pace.
        const nativeFloor = profile && base >= 230
          ? R.balance.enemyOrdinaryMeleePursuitSpeed : 0;
        return Math.max(speed, nativeFloor) *
          (1 + Math.max(rally, this.tacticalStatus(u, 'rally') ? R.tacticalUtilityRally.move : 0) + quickstep) *
          this.tacticalHaste(u);
      }
      companionRallyAttackSpeed(u) {
        const rally = this.rangerRallyActive(u)
          ? 1 + Math.min(0.2, u.rangerRallyAttack || 0) : 1;
        // One passive applies to ordinary pet and Charmed basic attack cycles.
        return Math.max(rally, this.tacticalStatus(u, 'rally') ? 1 + R.tacticalUtilityRally.attack : 1) *
          this.monsterNightBonuses(u).tempo;
      }
      rogueCompanionSpecialDamage(u, amount) {
        // All ordinary Soldier/Ranger active specials grow gently with
        // individual mastery. Charmed native/heritage skills scale themselves
        // exactly once on their authored action path below.
        const mastery = u?.charmOrigin ? 1 :
          1 + this.companionMasteryTier(u) *
            R.balance.companions.mastery.nativeDamagePerTier;
        return amount * mastery *
          (1 + (this.rogueSongBoon(u, 'finale')?.specialDamage || 0));
      }
      // One individual progression counter for all companion families.
      companionMasteryTier(u) {
        const points = Number.isInteger(u?.masteryPoints) ? u.masteryPoints : 0;
        const [one, two, three] = R.balance.companions.mastery.thresholds;
        return points >= three ? 3 : points >= two ? 2 : points >= one ? 1 : 0;
      }
      companionAttackDamage(u) {
        const baseline = (this.charmedCompanionProfile(u)?.damage ?? u.damage) +
          this.hero.level * 2 + this.companionInheritedDamageBonus();
        // One full elite multiplier at the common attack source: specials,
        // native basics and heritage inherit it without stacking a second time.
        return baseline * (u?.charmRingleaderTrained === true &&
          this.isCharmedCompanion(u) ? R.ringleaderScaling.damage : 1) *
          this.monsterNightBonuses(u).damage;
      }
      // Different Rogue song families stack additively for ordinary basics.
      // Each remains independently timed and capped; specials are unaffected.
      companionBasicAttackDamage(u) {
        const base = this.companionAttackDamage(u);
        return base * (1 +
          (this.rogueSongBoon(u, 'refrain')?.basicDamage || 0) +
          (this.rogueSongBoon(u, 'cadence')?.basicDamage || 0));
      }
      charmedEliteTrained(u) {
        return !!u?.charmOrigin && this.isCharmedCompanion(u) &&
          this.companionSecondSkillUnlocked() &&
          (this.hero.class === 'rogue' || u.charmRingleaderTrained === true);
      }
      // Native Ringleader pursuit and wounded frenzy come from Rogue Skill 2
      // or a permanently promoted Charmed companion. Orin adds full HP/damage
      // once; this movement/frenzy layer must never apply twice.
      charmedRingleaderCombatTraits(u) {
        return this.charmedEliteTrained(u) ||
          (u?.charmRingleaderTrained === true && this.isCharmedCompanion(u));
      }
      charmedCombatMoveFactor(u) {
        return this.charmedRingleaderCombatTraits(u) ? R.ringleaderScaling.pursuit : 1;
      }
      charmedPursuitFactor(u, target) {
        if (!u?.charmOrigin || !['soldier', 'archer'].includes(u.type) ||
            !this.isCharmedCompanion(u) || !target || target.hp <= 0 ||
            !this.line(u, target) || this.peace || this.s.recallActive)
          return 1;
        const cfg = R.balance.pursuit, now = this.s.time;
        let burst = charmedPursuitWindows.get(u);
        if (!burst || burst.zone !== this.zoneId) {
          burst = { zone: this.zoneId, until: 0, readyAt: 0 };
          charmedPursuitWindows.set(u, burst);
        }
        // Switching enemies cannot reset the cooldown or chain fresh bursts.
        if (now >= burst.readyAt) {
          burst.until = now + cfg.burstSeconds;
          burst.readyAt = u.type === 'soldier'
            ? burst.until + cfg.meleeRecoverySeconds : now + 7;
        }
        return now < burst.until ? cfg.burstMultiplier : 1;
      }
      companionBasicInterval(u) {
        if (u.type === 'pet') return this.petDefinition(u).role === 'ranged'
          ? R.balance.companions.petRangedBasicInterval
          : R.balance.enemyMeleeBasicInterval;
        const profile = this.charmedCompanionProfile(u);
        const base = u.type === 'soldier'
          ? R.balance.enemyMeleeBasicInterval
          : profile?.interval ?? 0.85;
        return this.charmedRingleaderCombatTraits(u) && u.hp > 0 &&
          u.hp <= u.maxHp * R.ringleaderScaling.frenzyThreshold
          ? base * R.ringleaderScaling.frenzyCooldown : base;
      }
      companionSecondSkillUnlocked() {
        return (this.s.companionCombatTraining || 1) >= 2 || (this.hero.skills[1] || 0) > 0;
      }
      companionSecondSkillTargets(u, target) {
        if (u.type === 'pet') return this.petSkillTargets(u, target, 2);
        const def = R.companionSkills?.second?.[u.type];
        if (!def || !target) return [];
        const angle = Math.atan2(target.y - u.y, target.x - u.x),
          from = { x: u.x, y: u.y },
          delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)),
          end = {
            x: u.x + Math.cos(angle) * (def.range || 0),
            y: u.y + Math.sin(angle) * (def.range || 0),
          };
        return this.zone()
          .enemies.filter(
            (e) =>
              e.hp > 0 && e.hpTarget !== 0 &&
              !e.neutral &&
              this.line(u, e) &&
              (def.shape === 'cone'
                ? dist(e, u) <= def.range &&
                  Math.abs(delta(Math.atan2(e.y - u.y, e.x - u.x), angle)) <= def.halfAngle
                : def.shape === 'line'
                  ? (() => {
                      const along = (e.x - u.x) * Math.cos(angle) + (e.y - u.y) * Math.sin(angle);
                      return (
                        along >= 0 &&
                        along <= def.range &&
                        this.distanceToSegment(e, from, end) <= def.halfWidth
                      );
                    })()
                  : false),
          )
          .sort((a, b) => this.idOrder(a, b));
      }
      companionUseFirstSkill(u, target, withdrawalTargets = null) {
        if (this.townBlocksOffense(u)) return false;
        if (u.charmOrigin) return false;
        if (this.companionWithdrawalMode(u) && !this.companionSafeContribution(u, target, 1, null, withdrawalTargets))
          return false;
        if (u.type === 'pet') return this.usePetSkill(u, target, 1, undefined, withdrawalTargets);
        if (!['soldier', 'archer'].includes(u.type)) return false;
        const cfg = R.companionSkills?.first,
          def = cfg?.[u.type];
        if (!cfg || !def || !target || !this.companionReady(u, 'skill1Cd', true)) return false;
        const base = this.companionAttackDamage(u);
        if (target.hpTarget === 0 && dist(u, target) >= this.companionControlReach(u)) return false;
        if (u.type === 'soldier') {
          if (dist(u, target) > 80 || !this.line(u, target)) return false;
          const criticalReceipt = this.troopCriticalRelease(u, 'first');
          const landed = this.developerCompanionDamage(
            u, 'Power Strike', target, this.troopCriticalDamage(criticalReceipt,
              this.rogueCompanionSpecialDamage(u, base * cfg.multiplier)),
            { skillShape: 'single', criticalExecution: criticalReceipt },
          );
          const veteran = R.companionSkills.veteran;
          if (
            landed &&
            (this.s.expeditionRank || 1) >= veteran.expeditionRank
          ) {
            this.applyWard(u, 'powerStrike', veteran.soldierWard,
              this.s.time + veteran.soldierWardSeconds);
          }
          u.skill1Cd = this.companionSpecialCooldown(cfg.cooldown);
          // A blocked Power Strike still spends its cooldown and shows the
          // swing, but must not emit a landed melee impact or grant its ward.
          if (landed) this.event('melee', {
            actor: 'companion',
            role: 'soldier',
            source: u.id,
            weapon: u.charmOrigin ? 'claw' : 'sword',
            x: target.x,
            y: target.y,
            target: target.id,
            special: 'power-strike',
          });
          this.event('swing', {
            actor: 'companion',
            role: 'soldier',
            source: u.id,
            weapon: u.charmOrigin ? 'claw' : 'sword',
            x: u.x,
            y: u.y,
            targetX: target.x,
            targetY: target.y,
            combo: 3,
            companionSkill: 'power-strike',
          });
          this.event('companionSkill', {
            source: u.id,
            unitType: u.type,
            skill: 'power-strike',
            targetId: target.id,
            hits: landed ? 1 : 0,
          });
          return true;
        }
        if (dist(u, target) > 320 || !this.rangedSegment(u, target)) return false;
        const criticalReceipt = this.troopCriticalRelease(u, 'first');
        u.skill1Cd = this.companionSpecialCooldown(cfg.cooldown);
        const shot = Math.max(1, dist(u, target));
        const volleyMove = this.s.mode === 'developer'
          ? this.developerCompanionNewMove(u.id, 'Triple Shot') : null;
        for (let j = 0; j < 3; j++) {
          this.queueFriendlyProjectile(u, {
            id: 'projectile-' + this.s.nextId++,
            x: u.x,
            y: u.y,
            dx: (target.x - u.x) / shot,
            dy: (target.y - u.y) / shot,
            target: target.id,
            damage: this.troopCriticalDamage(criticalReceipt,
              this.rogueCompanionSpecialDamage(u, base)),
            source: u.id,
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            speed: R.projectileFlight.companion.archerTriple,
            life: 520 * R.balance.friendlyProjectiles.lifeSeconds / R.projectileFlight.companion.archerTriple,
            delay: j * def.interval,
            ...(j > 0 ? { companionDelayedLaunch: true } : {}),
            style: this.charmedCompanionProfile(u)?.style || 'arrow',
            rapid: true,
            companionSkill: 'triple-shot',
            ...(j === 0 &&
            (this.s.expeditionRank || 1) >= R.companionSkills.veteran.expeditionRank &&
            dist(u, target) < R.companionSkills.veteran.coveringRange
              ? { slow: R.companionSkills.veteran.coveringSlow }
              : {}),
          });
          if (volleyMove)
            this.developerCompanionTrackProjectile(u, 'Triple Shot',
              this.s.projectiles.at(-1), volleyMove);
        }
        this.event('projectileLaunch', {
          actor: 'companion',
          role: 'archer',
          source: u.id,
          style: this.charmedCompanionProfile(u)?.style || 'arrow',
          count: 3, // Planned shots. Only releasedCount owns sound.
          releasedCount: 1,
          pendingCount: 2,
          special: 'triple-shot',
          x: u.x,
          y: u.y,
          target: target.id,
        });
        this.event('companionSkill', {
          source: u.id,
          unitType: u.type,
          skill: 'triple-shot',
          targetId: target.id,
        });
        return true;
      }
      companionCoveringShot(u, target) {
        if (
          u.type !== 'archer' ||
          !target ||
          target.hp <= 0 ||
          target.neutral ||
          target.returning ||
          (this.s.expeditionRank || 1) < R.companionSkills.veteran.expeditionRank ||
          dist(u, target) >= R.companionSkills.veteran.coveringRange ||
          !this.ordinaryReady(u, 'skillGlobalCd') ||
          this.mageSilenceActive(u) ||
          this._companionCharges?.has(u.id) ||
          !this.tacticalDirectTargetable(target, true)
        )
          return false;
        return this.companionUseFirstSkill(u, target);
      }
      // The second companion skill is charged, not an instantaneous AoE.
      // The actor keeps the aim for 0.65s and releases only after surviving damage.
      companionUseSecondSkill(u, target, targets = this.companionSecondSkillTargets(u, target)) {
        if (this.townBlocksOffense(u)) return false;
        if (u.charmOrigin) return false;
        if (
          (this.companionWithdrawalMode(u) && !this.companionSafeContribution(u, target, 2)) ||
          !this.companionSecondSkillUnlocked() ||
          !(u.type === 'pet' ? this.petDefinition(u) : R.companionSkills.second?.[u.type]) ||
          !target ||
          !this.companionReady(u, 'skill2Cd', true) ||
          !targets.length ||
          this.mageSilenceActive(u) ||
          this._companionCharges?.has(u.id) ||
          !this.beginPartyCharge(u, 2)
        )
          return false;
        if (!this._companionCharges) this._companionCharges = new Map();
        this._companionCharges.set(u.id, {
          unit: u,
          zone: this.zoneId,
          targetId: target.id,
        });
        this.event('companionChargeStart', {
          source: u.id,
          unitType: u.type,
          targetId: target.id,
          slot: 2,
          duration: R.chargedSkills.holdSeconds,
          x: u.x,
          y: u.y,
        });
        return true;
      }
      resolveCompanionSecondSkill(
        u,
        target,
        targets = this.companionSecondSkillTargets(u, target),
      ) {
        if (u.type === 'pet') return this.usePetSkill(u, target, 2, targets);
        const cfg = R.companionSkills?.second,
          def = cfg?.[u.type];
        if (
          !this.companionSecondSkillUnlocked() ||
          !cfg ||
          !def ||
          !target ||
          (u.skill2Cd || 0) > 0 ||
          !targets.length
        )
          return false;
        const criticalReceipt = this.troopCriticalRelease(u, 'second');
        const base = this.companionAttackDamage(u),
          damage = this.troopCriticalDamage(criticalReceipt,
            this.rogueCompanionSpecialDamage(u, base * def.multiplier)),
          angle = Math.atan2(target.y - u.y, target.x - u.x);
        let hits = 0;
        if (u.type === 'archer') {
          const volleyMove = this.s.mode === 'developer'
            ? this.developerCompanionNewMove(u.id, 'Piercing Volley') : null;
          // #464: the original selected targets receive real physical arrows.
          // A single committed critical receipt is shared across all shafts;
          // no damage/status occurs until the native projectile contact.
          for (const e of targets) {
            const distance = Math.max(1, dist(u, e));
            this.queueFriendlyProjectile(u, {
              id: 'projectile-' + this.s.nextId++,
              x: u.x,
              y: u.y,
              dx: (e.x - u.x) / distance,
              dy: (e.y - u.y) / distance,
              target: e.id,
              damage,
              source: u.id,
              speed: R.projectileFlight.companion.archerPiercing,
              life: 650 * R.balance.friendlyProjectiles.lifeSeconds / R.projectileFlight.companion.archerPiercing,
              style: this.charmedCompanionProfile(u)?.style || 'arrow',
              area: true,
              companionSkill: 'piercing-volley',
              ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            });
            if (volleyMove)
              this.developerCompanionTrackProjectile(u, 'Piercing Volley',
                this.s.projectiles.at(-1), volleyMove);
            hits++;
          }
        } else {
          const previousDirect = this.developerCompanionBeginDirect(u, def.name);
          for (const e of targets) if (this.damage(e, damage, u.id, { area: true, skillShape: 'area', criticalExecution: criticalReceipt })) hits++;
          this.developerCompanionEndDirect(previousDirect);
        }
        // The legal skill release spends its cooldown even if every target
        // blocks; otherwise the AI retries for free until a skill lands.
        u.skill2Cd = this.companionSpecialCooldown(cfg.cooldown);
        // A fully blocked Cleave still released and spent its cooldown, but
        // no landed melee contact should be drawn on the blocking enemies.
        if (u.type !== 'soldier' || hits) this.event(
          u.type === 'soldier' ? 'melee' : 'spell',
          u.type === 'soldier'
            ? {
                actor: 'companion',
                role: 'soldier',
                source: u.id,
                weapon: u.charmOrigin ? 'claw' : 'sword',
                x: target.x,
                y: target.y,
                target: target.id,
                special: 'holy-cleave',
              }
            : {
                actor: 'companion',
                role: 'archer',
                class: 'ranger',
                source: u.id,
                x: u.x,
                y: u.y,
                special: 'piercing-volley',
              },
        );
        this.event('chargedArea', {
          slot: 2,
          class: u.type === 'soldier' ? 'paladin' : 'ranger',
          companion: true,
          actor: 'companion',
          role: u.type,
          source: u.id,
          targetId: target.id,
          effect: def.effect,
          shape: def.shape,
          ...(u.type === 'archer' ? { projectileVolley: true } : {}),
          x: target.x,
          y: target.y,
          fromX: u.x,
          fromY: u.y,
          angle,
          radius: 0,
          range: def.range || 0,
          halfAngle: def.halfAngle || 0,
          halfWidth: def.halfWidth || 0,
          hits: u.type === 'archer' ? 0 : hits,
          ...(u.type === 'archer' ? { arrows: hits } : {}),
        });
        this.event('companionSkill', {
          source: u.id,
          unitType: u.type,
          skill: u.type === 'soldier' ? 'holy-cleave' : 'piercing-volley',
          targetId: target.id,
          hits: u.type === 'archer' ? 0 : hits,
          ...(u.type === 'archer' ? { arrows: hits } : {}),
        });
        return true;
      }
      resolveCompanionCharges() {
        this.syncSilencedCompanionCharges();
        const z = this.zone();
        for (const [id, pending] of this._companionCharges || []) {
          const u = pending.unit,
            observation = this.partyChargeState(u);
          const valid =
            !this.townBlocksOffense(u) &&
            pending.zone === this.zoneId &&
            this.s.party.includes(u) &&
            u.active !== false &&
            u.hp > 0 &&
            !u.deathRollHeld &&
            !u.keeperHeld &&
            !this._tacticalScatter?.has(u.id) &&
            !this.peace &&
            (!this.companionWithdrawalMode(u) ||
              this.companionSafeContribution(
                u,
                z.enemies.find((foe) => foe.id === pending.targetId),
                2,
              )) &&
            !this.s.recallActive;
          if (!valid || !observation || observation.interrupted) {
            this.clearPartyCharge(u);
            continue;
          }
          if (observation.pausedAt != null || (this.concussionActive(u) && !this.reserveControlRoll(u, 'skill2Cd')) || this.partyChargeNow() + 1e-9 < observation.readyAt) continue;
          const selected = z.enemies.find(
            (foe) =>
              foe.id === pending.targetId &&
              foe.hp > 0 &&
              !foe.neutral &&
              this.tacticalDirectTargetable(foe, u.type === 'pet' && !!this.petSkillDefinition(u, 2)?.slow) &&
              this.line(u, foe),
          );
          this.clearPartyCharge(u);
          if (!selected || !this.resolveCompanionSecondSkill(u, selected)) {
            this.recoverPartyCharge(u);
          }
        }
      }
      // Only meaningful support takes priority over the usual multi-target charge.
      // Lifebinder heals on contact, so check reachable wounded recipients.
      // Only the pet’s own layer can satisfy its ward need.
      petSupportSkillNeeded(u, slot) {
        if (u.type !== 'pet') return false;
        const def = this.petSkillDefinition(u, slot);
        if (!def) return false;
        if (def.ward) {
          const own = this.activeWard(u, 'pet:' + slot);
          if (!own || own.until - this.s.time <= 0.5) return true;
        }
        if (def.heal && u.maxHp - this.targetHp(u) >= u.maxHp * def.heal * 0.5) return true;
        if (!def.allyHeal) return false;
        const worthwhile = u.maxHp * def.allyHeal * 0.5;
        return this.petHealPatients(u, def, worthwhile).length > 0;
      }
      // Evaluate again on impact: another healer may act during flight.
      petHealPatients(pet, def, minimumMissing = 0) {
        return [this.hero, ...this.activeLivingParty()]
          .filter(a => a !== pet && a.hp > 0 && this.targetHp(a) < a.maxHp &&
            a.maxHp - this.targetHp(a) >= minimumMissing && dist(pet, a) <= def.healRange &&
            this.line(pet, a))
          .map(a => this.companionHealPatient(a))
          .filter(p => !p.incoming || p.projected < p.threshold);
      }
      rememberFailedPetCharge(u) {
        if (u?.type === 'pet' && (u.skill1Cd || 0) <= 0)
          petFirstAfterFailedCharge.set(u, { zone: this.zoneId, until: this.s.time + 3 });
      }
      petFirstDueAfterFailedCharge(u) {
        const retry = petFirstAfterFailedCharge.get(u);
        if (!retry) return false;
        if (
          retry.zone !== this.zoneId ||
          this.s.time > retry.until ||
          (u.skill1Cd || 0) > 0
        ) {
          petFirstAfterFailedCharge.delete(u);
          return false;
        }
        return true;
      }
      // A Charmed ranged healer uses the same automatic HP recovery as a
      // conventional Ranger: the Neri-trained amount, five-second pulses,
      // seven-second combat cooldown (faster idle recovery) and idle/combat triage. Unlike the
      // original hostile healer, it must support the friendly party while idle.
      // Keep this separate from Ranger mana and offensive skill ownership.
      charmedRangedSupport(u, living = this.activeLivingParty()) {
        if (
          !u?.charmOrigin ||
          u.type !== 'archer' ||
          !this.s.party.includes(u) ||
          u.active === false ||
          u.hp <= 0 ||
          u.deathRollHeld ||
          u.keeperHeld ||
          !this.isCharmedCompanion(u) ||
          (u.charmSupportCd || 0) > 0 ||
          u.order ||
          this.peace ||
          this.s.challenge.pending ||
          this.s.challenge.gameOver ||
          (this.mageSilenceActive(u) || this.concussionActive(u))
        )
          return false;
        const target = this.selectCompanionHealTarget(
          [this.hero, ...living], false, this.alliedHealCooldownRecoveryMultiplier() === 1, u,
        );
        if (!target) return false;
        return this.castCompanionHeal(u, target);
      }
      // A third, separately timed, species-specific boss/captain heritage
      // action. Night species also use this bounded geometry executor for their
      // DIFFERENT innate Soul Drain / Shadow Pounce Skill 1.
      charmedSpeciesSpecial(u, target, def, kind = 'heritage') {
        if (this.townBlocksOffense(u)) return false;
        const species = u.charmOrigin?.species,
          spec = R.tacticalUtility[def?.name],
          native = kind === 'native',
          cooldown = native ? 'skillNightCd' : 'skill3Cd',
          cfg = R.balance.companions.charmedSkills;
        if (!this.isCharmedCompanion(u) || u.active === false ||
            u.hp <= 0 ||
            (this.hero.class !== 'rogue' && !u.charmRingleaderTrained) ||
            !this.ordinaryReady(u, 'skillGlobalCd') ||
            !def || (target.hpTarget === 0 && !spec && !def.slow && !def.push) || (u[cooldown] || 0) > 0 ||
            dist(u, target) > def.range) return false;
        const from = { x: u.x, y: u.y },
          targetRange = Math.max(1, dist(u, target));
        // A pounce/jump cannot damage before an actual traversable approach.
        // Native Stalker Pounce is a real dash, not an invisible distant hit.
        if (def.dash && (native || species === 'mireling')) {
          if (!this.clearSegment(u, target, 12)) return false;
          this.move(u, target, 560, 0.16, 35);
          if (dist(u, target) > 88) return false;
        }
        const selfCenter = def.shape === 'circle' &&
          (species === 'wolf' || species === 'ashbeast' || native);
        const center = selfCenter ? u : target,
          facing = Math.atan2(target.y - from.y, target.x - from.x),
          end = { x: from.x + Math.cos(facing) * def.range,
            y: from.y + Math.sin(facing) * def.range };
        const lawful = (e) => e.hp > 0 && !e.neutral && !e.returning &&
          this.tacticalDirectTargetable(e, !!(spec || def.slow || def.push)) && this.line(u, e);
        // Only the chosen geometry touches a hostile. Never a circular
        // distance-only shortcut for a cone or charge line.
        const within = (e) => {
          if (!lawful(e)) return false;
          if (def.shape === 'single') return e === target;
          if (def.shape === 'circle') return dist(e, center) <= def.radius;
          if (def.shape === 'line')
            return this.distanceToSegment(e, from, end) <= def.halfWidth &&
              dist(e, from) <= def.range + def.halfWidth;
          const heading = Math.atan2(e.y - from.y, e.x - from.x);
          return dist(e, from) <= def.range &&
            Math.abs(Math.atan2(Math.sin(heading - facing),
              Math.cos(heading - facing))) <= def.halfAngle;
        };
        const candidates = this.zone().enemies.filter(within),
          lineContact = def.shape === 'line' ? {} : null,
          victims = (lineContact ? this.lineOrder(candidates, from, end) : candidates.sort((a, b) => (a === target ? -1 : 0) - (b === target ? -1 : 0) ||
            dist(a, u) - dist(b, u) || this.idOrder(a, b)))
          .slice(0, def.cap);
        if (!victims.length || !this.companionReady(u, native ? 'skillNightCd' : 'skill3Cd', true)) return false;
        const key = native
            ? 'charm/night/' + (species === 'wraith' ? 'wraith-drain' : 'stalker-pounce')
            : 'charm/heritage/' + species,
          receipt = this._criticalPartyNative?.enabled
            ? this._criticalPartyNative.release(this, key, u.id) : null,
          utility = this.tacticalCritical(spec, receipt),
          criticalLever = receipt?.effect?.lever,
          enhance = (value, lever) => criticalLever === lever
            ? this._criticalPartyNative.enhance(receipt, value, lever)
            : value,
          tier = this.companionMasteryTier(u),
          mastery = R.balance.companions.mastery,
          damageGrowth = def.slow || def.push
            ? mastery.controlDamagePerTier : mastery.directDamagePerTier,
          base = this.rogueCompanionSpecialDamage(
            u, this.companionAttackDamage(u) * def.multiplier *
              (1 + tier * damageGrowth)),
          damage = enhance(base, 'damage');
        // Freeze presentation coordinates before damage, push or flank movement.
        const visualCenter = { x: center.x, y: center.y },
          release = { x: u.x, y: u.y };
        let landed = 0, actualDamage = 0;
        if (utility) this.tacticalSelf(u, utility, true);
        const previousDirect = this.developerCompanionBeginDirect(u, def.name);
        for (const e of victims) {
          const hp = this.targetHp(e);
          if (utility?.rally && !utility.scatter) {
            landed++;
            continue;
          }
          if (!this.damage(e, damage, u.id, { utility: !!utility, area: def.shape !== 'single', control: !!(utility || def.slow || def.push),
            skillShape: def.shape === 'single' ? 'single' : 'area',
            criticalExecution: receipt, lineContact })) {
            if (lineContact?.blocked) break;
            continue;
          }
          landed++;
          actualDamage += Math.max(0, hp - this.targetHp(e));
          if (e.hp <= 0) continue;
          if (utility) {
            this.tacticalEffect(u, e, utility, true, def.push);
            continue;
          }
          if (def.slow) this.applySlow(e, Math.min(2.5,
            enhance(def.slow + tier * mastery.slowSecondsPerTier, 'slowDuration')));
          if (def.push && e.type === 'mob' && e.form === 'normal' &&
              !e.captain && !e.roomCaptain) {
            this.ordinaryKnockback(u, e,
              enhance(def.push + tier * mastery.pushUnitsPerTier, 'pushDistance'), true,
              { terrainImpact: true, seconds: 2 + tier * 0.15 });
          }
        }
        this.developerCompanionEndDirect(previousDirect);
        // Even zero landed contacts spend a valid cast's cooldown. Attached
        // damage, Slow and Siphon stay gated by genuine landed contacts.
        // Siphon is based on actual post-mitigation lost HP, never theoretical
        // damage. No overheal or duplicate support-heal critical roll.
        if (def.siphon && u.hp > 0 && this.targetHp(u) < u.maxHp) {
          const recovered = Math.min(u.maxHp - this.targetHp(u),
            this.outgoingHeal(u, actualDamage * (def.siphon + tier * mastery.siphonFractionPerTier)));
          if (this.healHp(u, recovered) > 0) {
            this.event('heal', { actor: 'companion', resource: 'health',
              x: u.x, y: u.y, source: u.id, target: u.id });
          }
        }
        // Flank Command is a lateral *reposition* after contact, not a second
        // damage event; moving is blocked by the same real terrain collision.
        if (landed && def.dash && !native && species !== 'mireling') {
          const angle = Math.atan2(target.y - u.y, target.x - u.x),
            flank = { x: u.x - Math.sin(angle) * def.dash,
              y: u.y + Math.cos(angle) * def.dash };
          if (!meleeEvasions.has(u) && this.clearSegment(u, flank, 12))
            this.move(u, flank, 560, 0.16);
        }
        u[cooldown] = this.companionSpecialCooldown(native ? cfg.basicCooldown : def.cooldown);
        u.skillGlobalCd = R.tacticalFoundation.thinkingSeconds;
        this.event('charmHeritage', {
          source: u.id, actor: 'companion', species, name: def.name,
          kind, x: visualCenter.x, y: visualCenter.y,
          fromX: from.x, fromY: from.y, range: def.range,
          releaseX: release.x, releaseY: release.y, angle: facing,
          shape: def.shape, radius: def.radius || 0,
          halfWidth: def.halfWidth || 0, halfAngle: def.halfAngle || 0,
          hitCount: landed, critical: !!receipt?.critical,
        });
        this.event('spell', { actor: 'companion', kind: 'charmHeritage',
          species, x: u.x, y: u.y, source: u.id, skill: def.name });
        this.event('companionSkill', {
          source: u.id, unitType: u.type, skill: def.name,
          targetId: target.id, slot: native ? 1 : 3, hits: landed,
        });
        return true;
      }
      charmedCompanionSkill(u, target, wardOnly = false) {
        if (this.townBlocksOffense(u)) return false;
        if (!this.isCharmedCompanion(u) ||
            (this.hero.class !== 'rogue' && !u.charmRingleaderTrained) ||
            u.hp <= 0 || u.active === false || this.peace || this.s.recallActive ||
            !target || !this.zone().enemies.includes(target) || target.hp <= 0 ||
            target.neutral || target.returning || !this.tacticalDirectTargetable(target, true) ||
            this.mageSilenceActive(u) || this._companionCharges?.has(u.id) ||
            !this.ordinaryReady(u, 'skillGlobalCd') || !this.line(u, target) ||
            this.companionWithdrawalMode(u))
          return false;
        const cfg = R.balance.companions.charmedSkills,
          species = u.charmOrigin.species,
          ranged = u.type === 'archer',
          moves = R.tacticalFoundation.rogueMoves,
          ordinary = (ranged ? moves.ranged[species] : moves.species[species]) ||
            (ranged ? moves.rangedFallback : moves.ordinary),
          signature = this.charmedEliteTrained(u)
            ? R.tacticalFoundation.rogueRingleaderSignatures[
                ranged ? 'ranged' : 'melee'
              ][species] : null,
          reach = ranged
            ? this.companionCombatReach(u)
            : Math.min(cfg.meleeManeuverReach, this.companionCombatReach(u) + 25),
          distance = dist(u, target),
          nightNative = R.balance.companions.charmNightNative[species],
          heritage = R.balance.companions.charmHeritage[species];
        if (distance > reach &&
            !(nightNative && distance <= nightNative.range) &&
            !(this.charmedEliteTrained(u) && heritage &&
              distance <= heritage.range)) return false;
        // A solid wave can favor a native ward, never a substitute attack.
        if (wardOnly && (!R.tacticalUtility[ordinary.name]?.ward || distance > reach ||
            !this.companionReady(u, 'skill1Cd', true))) return false;
        const eliteReady = !wardOnly && distance <= reach && !!signature &&
          this.companionReady(u, 'skill2Cd', true);
        const nearby = eliteReady && ['scatter', 'sweep'].includes(signature.effect)
          ? this.zone().enemies.filter((e) =>
            e.hp > 0 && !e.neutral && !e.returning &&
            this.tacticalDirectTargetable(e, true) && this.line(u, e) &&
            dist(u, e) <= signature.radius).sort((a, b) =>
              (a === target ? -1 : 0) - (b === target ? -1 : 0) ||
              dist(u, a) - dist(u, b))
          : [];
        const elite = eliteReady &&
          (signature.effect === 'scatter' || signature.effect === 'sweep'
            ? nearby.length > 0 : true);
        // One choice per decision. Only the released skill starts a cooldown.
        // Signatures and native moves take priority over heritage.
        // Night-native powers are ADDITIONAL, not a replacement for the
        // species' Rogue basic. This preserves the authored ordinary,
        // Skill-2 Ringleader, night signature and third heritage identities.
        if (!elite && (!this.companionReady(u, 'skill1Cd', true) || distance > reach)) {
          if (nightNative && this.charmedSpeciesSpecial(
              u, target, nightNative, 'native')) return true;
          return this.charmedEliteTrained(u) &&
            this.charmedSpeciesSpecial(u, target, heritage);
        }
        const profile = elite ? signature : ordinary;
        const spec = R.tacticalUtility[profile.name];
        const slot = elite ? 2 : 1;
        // Native Ringleaders have both a species basic and a separate
        // signature. Slot 2 never replaces, disables or consumes Slot 1.
        // Skill 1 is single-target; skill 2 is max two actual contacts.
        // No boss/captain AI, global monster searches or enemy summons.
        const victims = elite && ['scatter', 'sweep'].includes(profile.effect)
          ? nearby.slice(0, cfg.signatureTargetCap) : [target];
        if (!victims.length) return false;
        // Hostile Rogue basics and signatures have one native critical
        // decision per actual cast. Keep the same authored outcome
        // lever, but use the allied critical stream and companion bonuses;
        // do not re-roll per target, projectile impact or status application.
        const criticalReceipt = this._criticalPartyNative?.enabled
          ? this._criticalPartyNative.release(
              this, 'charm/rogue/' + (spec ? spec.lever + '/' : '') + (elite ? 'signature' : 'basic'), u.id)
          : null;
        const utility = this.tacticalCritical(spec, criticalReceipt);
        const base = utility ? 0 : this.troopCriticalDamage(
          criticalReceipt,
          this.rogueCompanionSpecialDamage(
            u, this.companionAttackDamage(u) *
            profile.coefficient *
              (1 + this.companionMasteryTier(u) *
                R.balance.companions.mastery.nativeDamagePerTier)),
        );
        // Direct melee or elite ranged maneuvers commit at legal release,
        // not only on HP damage. Only the ordinary ranged branch needs to
        // create its projectile before it can count as committed.
        let committed = !(ranged && !elite);
        if (utility?.interrupt) {
          this.tacticalInterrupt(u, target, utility, true, criticalReceipt);
        } else if (utility && !utility.weaken && !utility.root && !utility.slow &&
            !utility.wither && !utility.push && !utility.dizzy) {
          this.tacticalSelf(u, utility, true);
          committed = true;
        } else if (ranged && !elite) {
          // Physical creature projectile: status applies only on contact.
          if (utility) this.tacticalSelf(u, utility, true);
          const shot = Math.max(1, distance);
          this.queueFriendlyProjectile(u, {
            id: 'projectile-' + this.s.nextId++,
            x: u.x, y: u.y,
            dx: (target.x - u.x) / shot, dy: (target.y - u.y) / shot,
            target: target.id, source: u.id, damage: base,
            skillShape: 'single',
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            ...this.charmedProjectileFlight(u),
            utility, slow: utility ? 0 : cfg.basicSlowSeconds + this.companionMasteryTier(u) *
              R.balance.companions.mastery.slowSecondsPerTier,
          });
          if (this.s.mode === 'developer')
            this.developerCompanionTrackProjectile(u, 'Basic attack', this.s.projectiles.at(-1));
          this.event('projectileLaunch', {
            actor: 'companion', role: 'archer', source: u.id,
            style: this.charmedCompanionProfile(u)?.style || 'arrow',
            x: u.x, y: u.y, target: target.id,
          });
          committed = true;
        } else {
          if (utility) this.tacticalSelf(u, utility, true);
          const previousDirect = this.developerCompanionBeginDirect(
            u, profile.name || 'Native maneuver');
          for (const enemy of victims) {
            if (!this.damage(enemy, base, u.id, { utility: !!utility, area: elite, control: true, skillShape: elite ? 'area' : 'single', criticalExecution: criticalReceipt })) continue;
            committed = true;
            if (enemy.hp <= 0) continue;
            if (utility) {
              this.tacticalEffect(u, enemy, utility, true, profile.push);
              continue;
            }
            if (elite && ['scatter', 'sweep'].includes(profile.effect)) {
              if (enemy.type !== 'boss' && !enemy.captain &&
                  !enemy.roomCaptain && enemy.form !== 'ringleader') {
                this.ordinaryKnockback(u, enemy, cfg.signaturePushDistance +
                  this.companionMasteryTier(u) * R.balance.companions.mastery.pushUnitsPerTier, true,
                  { terrainImpact: true, seconds: 2 + this.companionMasteryTier(u) * 0.15 });
              }
            } else if (profile.style === 'shove' &&
                       enemy.type === 'mob' && enemy.form === 'normal') {
              this.ordinaryKnockback(u, enemy, cfg.pushDistance +
                this.companionMasteryTier(u) * R.balance.companions.mastery.pushUnitsPerTier, true,
                { terrainImpact: true, seconds: 1.5 + this.companionMasteryTier(u) * 0.15 });
            } else this.applySlow(enemy, (elite
              ? cfg.signatureSlowSeconds : cfg.basicSlowSeconds) +
                this.companionMasteryTier(u) *
                  R.balance.companions.mastery.slowSecondsPerTier);
          }
          this.developerCompanionEndDirect(previousDirect);
        }
        if (!committed) return false;
        if (profile.style === 'dash' && !elite &&
            distance > Math.max(45, this.companionCombatReach(u) - 15))
          this.move(u, target, 300, 0.25, 65);
        if (ranged && (profile.style === 'withdraw' || profile.effect === 'pivot') &&
            distance < 310) {
          const gap = Math.max(1, dist(u, target));
          const point = {
            x: u.x + (u.x - target.x) / gap * cfg.retreatDistance,
            y: u.y + (u.y - target.y) / gap * cfg.retreatDistance,
          };
          if (this.clearSegment(u, point, 12)) this.move(u, point, 300, 0.22);
        }
        u[elite ? 'skill2Cd' : 'skill1Cd'] =
          this.companionSpecialCooldown(elite ? cfg.signatureCooldown : cfg.basicCooldown);
        u.skillGlobalCd = R.tacticalFoundation.thinkingSeconds;
        this.event('companionSkill', {
          source: u.id, unitType: u.type,
          skill: profile.name, targetId: target.id, slot,
        });
        return true;
      }
      companionControlReach(u) {
        if (u.charmOrigin) {
          const species = u.charmOrigin.species;
          const cfg = R.balance.companions;
          let reach = this.companionCombatReach(u);
          if (u.type !== 'archer') reach = Math.min(cfg.charmedSkills.meleeManeuverReach, reach + 25);
          for (const def of [cfg.charmNightNative[species],
            this.charmedEliteTrained(u) && cfg.charmHeritage[species]]) {
            if (def?.slow || def?.push || R.tacticalUtility[def?.name]?.root) reach = Math.max(reach, def.range);
          }
          return reach;
        }
        if (u.type === 'pet') {
          const first = this.petSkillDefinition(u, 1);
          const second = this.companionSecondSkillUnlocked() && this.petSkillDefinition(u, 2);
          return Math.max(first?.slow ? first.range : 0, second?.slow ? second.range : 0);
        }
        const veteran = R.companionSkills.veteran;
        return u.type === 'archer' && (this.s.expeditionRank || 1) >= veteran.expeditionRank
          ? veteran.coveringRange : 0;
      }
      // Only consider an in-place control cast. Never feed a mortal fallback
      // into pursuit, basic attacks, or the squad's standing focus order.
      companionControlFallback(u, threats, mortalTargets) {
        const reach = this.companionControlReach(u);
        if (!reach || this.s.recallActive || this.peace || u.order ||
            !this.ordinaryReady(u, 'skillGlobalCd') || this.mageSilenceActive(u)) return false;
        const inReach = e => dist(u, e) <= reach && this.line(u, e);
        if (threats.some(e => e.hpTarget !== 0 && inReach(e))) return false;
        const fallback = mortalTargets.find(inReach);
        return !!fallback && this.companionTrySkill(u, fallback);
      }
      // A successful special owns this AI decision. A due basic still uses
      // its own line, range, survival and target checks after any movement.
      companionCombatAction(u, target) {
        if (!this.companionTrySkill(u, target)) return false;
        this.companionPreparingBasic(u, target);
        return true;
      }
      companionTrySkill(u, target) {
        if (this.townBlocksOffense(u)) return false;
        if (target?.hpTarget === 0) {
          const reach = this.companionControlReach(u);
          if (!reach || dist(u, target) > reach ||
              (u.type === 'archer' && !u.charmOrigin && dist(u, target) >= reach)) return false;
        }
        // Charmed species never inherit the generic Soldier/Ranger skills.
        if (u.charmOrigin) return this.charmedCompanionSkill(u, target);
        if (
          !target ||
          !this.ordinaryReady(u, 'skillGlobalCd') ||
          this.mageSilenceActive(u) ||
          this._companionCharges?.has(u.id)
        )
          return false;
        const firstReady = (target.hpTarget !== 0 || u.type !== 'pet' ||
            this.petSkillDefinition(u, 1)?.slow) && this.companionReady(u, 'skill1Cd', true),
          secondReady = (target.hpTarget !== 0 || (u.type === 'pet' && this.petSkillDefinition(u, 2)?.slow)) &&
            this.companionSecondSkillUnlocked() && this.companionReady(u, 'skill2Cd', true),
          secondTargets = secondReady ? this.companionSecondSkillTargets(u, target) : [];
        // The normal area preference must not starve a useful heal/ward, or
        // retry another easily interrupted charge before a ready first special.
        if (
          u.type === 'pet' &&
          firstReady &&
          (this.petSupportSkillNeeded(u, 1) || this.petFirstDueAfterFailedCharge(u)) &&
          this.companionUseFirstSkill(u, target)
        ) {
          petFirstAfterFailedCharge.delete(u);
          return true;
        }
        // Cinder Cub's protective ward belongs to its charged second skill.
        if (
          u.type === 'pet' &&
          secondReady &&
          this.petSupportSkillNeeded(u, 2) &&
          this.companionUseSecondSkill(u, target, secondTargets)
        )
          return true;
        if (
          secondReady &&
          (secondTargets.length >= 2 || !firstReady) &&
          this.companionUseSecondSkill(u, target, secondTargets)
        )
          return true;
        if (firstReady && this.companionUseFirstSkill(u, target)) {
          if (u.type === 'pet') petFirstAfterFailedCharge.delete(u);
          return true;
        }
        if (secondReady && this.companionUseSecondSkill(u, target, secondTargets)) return true;
        return false;
      }
      unit(type, x, y, petFamily = null) {
        const pet = type === 'pet' ? this.petDefinition(petFamily) : null;
        if (type === 'pet' && !pet) throw Error('Unknown boss pet');
        const base = {
          soldier: [120, 12, '⚔️'],
          archer: [105, 15, '🏹'],
          pet: [112, R.balance.companions.petDamage, '🐾'],
        }[type];
        if (!base) throw Error('Unknown companion type');
        const maxHp = this.companionMaxHp(type);
        return {
          id: 'ally-' + this.s.nextId++,
          type,
          ...(pet ? { petFamily, name: pet.name } : {}),
          x,
          y,
          hp: maxHp,
          maxHp,
          damage: base[1],
          icon: base[2],
          cd: 0,
          masteryPoints: 0,
          masteryGuardianKeys: [],
          charmRingleaderTrained: false,
          skill1Cd: 0,
          skill2Cd: 0,
          skill3Cd: 0,
          skillNightCd: 0,
          skillGlobalCd: 0,
          healCd: 0,
          manaCd: 0,
          survivalCd: 0,
          provokeCd: 0,
          immune: 0,
          supportEffects: [],
          order: null,
          carry: 0,
          active: true,
        };
      }
      queuedCompanions(includeRequest = true) {
        return (
          (includeRequest && this.s.recruitmentRequest ? 1 : 0) +
          Object.values(this.s.zones).reduce(
            (n, z) => n + z.buildings.filter((b) => b.queue > 0).length,
            0,
          )
        );
      }
      activeParty() {
        return this.s.party.filter((u) => u.active !== false);
      }
      activeLivingParty() {
        return this.s.party.filter((u) => u.active !== false && u.hp > 0);
      }
      barracksFieldCap(b) {
        return b?.full ? this.expeditionPartyCap() : Math.min(3, this.expeditionPartyCap());
      }
      rosterCount() {
        return this.s.party.length;
      }
      gatheringCapacity() {
        return (
          R.gatheringTravel.capacity +
          Math.max(0, this.regionIndex()) * R.gatheringTravel.capacityPerRegion
        );
      }
      avoidDeliveryAfterThreat(u) {
        const trip = depositTrips.get(u);
        if (!trip?.site) return;
        deliveryAvoidance.set(u, {
          zone: this.zoneId,
          point: { x: trip.site.x, y: trip.site.y },
          until: this.s.time + R.gatheringTravel.retryDestinationSeconds,
        });
        depositTrips.delete(u);
        // The same hazard invalidates any partially evaluated destination
        // ranking, not just a completed cached delivery target.
        depositPlans.delete(u);
      }
      budgetedDepositSite(u, sites, avoid) {
        // The old ranking (shortest traversable path plus danger penalties)
        // is preserved. Search progress is transient; an unfinished search
        // never makes a legal supplier appear unreachable.
        const unique = [], seen = new Set();
        for (const site of sites) {
          const key = site.x + ':' + site.y;
          if (!seen.has(key)) { unique.push(site); seen.add(key); }
        }
        const key = unique.map((site) => site.x + ':' + site.y).join('|'),
          // Euclidean distance is an admissible (never too high) lower bound
          // for route distance. Check likely destinations first; once a
          // proven best route is found, further sites whose straight-line
          // lower bound cannot beat it need no A* expansion at all.
          ordered = unique.map((site, index) => ({ site, index, lower: dist(u, site) }))
            .sort((a, b) => a.lower - b.lower || a.index - b.index),
          now = this.s.time;
        let plan = depositPlans.get(u);
        if (!plan || plan.zone !== this.zoneId || plan.key !== key ||
            dist(plan.origin, u) > 20) {
          plan = {
            zone: this.zoneId, key, origin: { x: u.x, y: u.y },
            sites: ordered, index: 0, search: null,
            best: null, bestScore: Infinity, bestIndex: Infinity,
          };
          depositPlans.set(u, plan);
        }
        while (plan.index < plan.sites.length) {
          const { site, index, lower } = plan.sites[plan.index];
          // Danger and avoidance penalties cannot be negative, so no
          // remaining site can outrank an already validated best score.
          if (lower > plan.bestScore) break;
          const result = this.advanceBudgetedRoute(u, site, 'companion', plan.search);
          if (result.pending) {
            plan.search = result.state;
            return null;
          }
          plan.search = null;
          plan.index++;
          if (!result.path.length) continue;
          let length = 0, from = u;
          for (const p of result.path) { length += dist(from, p); from = p; }
          const danger = this.gatheringThreats().filter((e) => dist(site, e) < e.r).length,
            rejected = avoid?.zone === this.zoneId && avoid.until > now &&
              dist(avoid.point, site) < 30,
            score = length + danger * this.zoneSize() +
              (rejected ? this.zoneSize() * 4 : 0);
          if (score < plan.bestScore ||
              (score === plan.bestScore && index < plan.bestIndex)) {
            plan.best = site;
            plan.bestScore = score;
            plan.bestIndex = index;
          }
        }
        depositPlans.delete(u);
        depositTrips.set(u, {
          zone: this.zoneId,
          until: now + R.gatheringTravel.replanSeconds,
          site: plan.best,
        });
        return plan.best;
      }
      depositSite(u, incremental = false) {
        const z = this.isDungeon() ? this.s.zones[this.definition().id] : this.zone(),
          i = this.regionIndex(),
          sites = [
            ...(z?.npcs.filter((n) => n.kind === 'supplier' || n.kind === 'rest') || []),
            ...(this.isDungeon()
              ? []
              : z?.buildings.filter((b) => b.progress >= 4 && b.full) || []),
            { x: D.towns[i][0], y: D.towns[i][1] },
          ];
        const cached = depositTrips.get(u),
          avoid = deliveryAvoidance.get(u);
        if (
          cached?.zone === this.zoneId &&
          cached.until > this.s.time &&
          cached.site &&
          sites.some((p) => p.x === cached.site.x && p.y === cached.site.y) &&
          !(avoid?.until > this.s.time && dist(avoid.point, cached.site) < 30)
        )
          return cached.site;
        if (incremental) return this.budgetedDepositSite(u, sites, avoid);
        const threats = this.gatheringThreats(),
          seen = new Set(),
          candidates = [];
        for (const site of sites) {
          const key = site.x + ':' + site.y;
          if (seen.has(key)) continue;
          seen.add(key);
          const length = this.gatheringRouteLength(u, site);
          if (!Number.isFinite(length)) continue;
          const danger = threats.filter((e) => dist(site, e) < e.r).length;
          const rejected =
            avoid?.zone === this.zoneId &&
            avoid.until > this.s.time &&
            dist(avoid.point, site) < 30;
          candidates.push({
            site,
            score: length + danger * this.zoneSize() + (rejected ? this.zoneSize() * 4 : 0),
          });
        }
        const site = candidates.sort((a, b) => a.score - b.score)[0]?.site || null;
        depositTrips.set(u, {
          zone: this.zoneId,
          until: this.s.time + R.gatheringTravel.replanSeconds,
          site,
        });
        return site;
      }
      gatheringEncounter(u) {
        if (this.peace) return null;
        return (
          this.zone()
            .enemies.filter(
              (e) =>
                e.hp > 0 &&
                !e.neutral &&
                !e.returning &&
                // Labor defense may pre-empt ordinary visible threats, but
                // never volunteer the hero for an unengaged boss/captain.
                (!(e.type === 'boss' || e.captain || e.roomCaptain || e.fieldCaptain) ||
                  e.aggro) &&
                dist(u, e) <=
                  Math.max(R.companionJudgment.nearThreatRadius, this.enemyAcquisitionRange(e)) &&
                (e.aggro || this.enemyRangedLine(e, u)),
            )
            .sort((a, b) => dist(a, u) - dist(b, u))[0] || null
        );
      }
      laborMoveSpeed(u) {
        return (
          this.companionRallyMoveSpeed(u, 230) *
          this.slowMovementFactor(u) *
          this.mireBogMovementFactor(u) *
          this.ashMovementFactor(u)
        );
      }
      laborRegroup(u, living, dt) {
        const point = this.companionRegroupPoint(
          u,
          living,
          this.zone().enemies.filter((e) => e.hp > 0 && !e.neutral),
        );
        if (dist(u, point) > R.companionRecall.arrivalRadius)
          this.followCompanion(
            u,
            point,
            this.laborMoveSpeed(u),
            dt,
            R.companionRecall.arrivalRadius,
            true,
          );
      }
      resumeGathering(u) {
        const current = this.zone().nodes.find(
          (n) => n.id === u.order.id && n.amount > 0 && this.tributeKnown(n),
        );
        u.order = current ? { type: 'gather', id: current.id, group: current.resourceGroup } : null;
        depositTrips.delete(u);
        this.clearCompanionTravel(u);
        if (!current) this.clearGatheringIntent(u);
      }
      returnFromDelivery(u, living, dt) {
        const journey = u.order?.journey;
        if (!journey?.returning) return false;
        while (journey.points.length && dist(u, journey.points[0]) <= 8) journey.points.shift();
        if (!journey.points.length) {
          this.resumeGathering(u);
          return true;
        }
        const point = journey.points[0];
        // Validate and traverse the recorded segment with the same actual body.
        // Encounter AI above this branch handles enemies; perception is not a wall.
        if (this.clearSegment(u, point, this.actorRadius(u)))
          this.move(u, point, this.laborMoveSpeed(u), dt, 3);
        else this.followCompanion(u, point, this.laborMoveSpeed(u), dt, 3);
        return true;
      }
      availableRangers(type) {
        const key = type === 'health' ? 'healCd' : 'manaCd';
        return this.activeLivingParty().filter(
          (u) => u.type === 'archer' && !u.charmOrigin && !u.keeperHeld && (u[key] || 0) <= 0,
        );
      }
      // The Heal command is an ability, not a hero-class check. A legitimate
      // Charmed ranged creature uses its existing support cooldown; a boss pet
      // qualifies only when an authored skill explicitly heals an ally.
      healCompanionCasters(includeCaptured = false) {
        return this.activeLivingParty().filter((u) => {
          if (!includeCaptured && (u.keeperHeld || u.deathRollHeld)) return false;
          if (u.type === 'archer')
            return !u.charmOrigin || (!u.order && this.isCharmedCompanion(u));
          return u.type === 'pet' && !u.order && this.petUnlocked(u.petFamily) &&
            !!(this.petSkillDefinition(u, 1)?.allyHeal ||
              this.petSkillDefinition(u, 2)?.allyHeal);
        });
      }
      trySolidRingCare(u) {
        // Use the unit's own Heal and its regular clock. Never consume another
        // caster's turn, duplicate primary care or displace a queued hero heal.
        if (u === this.hero || !this.companyRanged(u) || this.primaryTreatment(u) ||
            this.queuedRangerHeal()) return;
        if (!this.companionHealEligible(u, true)) return;
        this.castCompanionHeal(u, this.healerOrHero(u, this.companionHealEligible(this.hero)));
      }
      companionHealClock(u) {
        return u.charmOrigin ? 'charmSupportCd' : 'healCd';
      }
      companionHealReady(u) {
        return this.companionReady(u, this.companionHealClock(u));
      }
      companionHealCooldown(u) {
        return u[this.companionHealClock(u)] || 0;
      }
      alliedHealCooldownRecoveryMultiplier() {
        // Idle recovery belongs only to allied Heal. Keep every attack,
        // native pet special and ordinary combat cooldown at its native pace.
        if (this.manaCombatActive() ||
            this.s.projectiles.some((p) => p.source === 'enemy')) return 1;
        const living = this.activeLivingParty();
        if (this.liveZone().enemies.some((e) => e.hp > 0 && e.aggro &&
            !e.neutral && !e.returning && living.some((u) => dist(e, u) < 700)))
          return 1;
        return R.rangerSupport.idleHealCooldownRecoveryMultiplier;
      }
      availablePartyHealers() {
        return this.healCompanionCasters().filter((u) => this.companionHealCooldown(u) <= 0);
      }
      careHp(u) {
        return this.targetHp ? this.targetHp(u) : u.hp;
      }
      primaryTreatment(u) {
        return u.supportEffects?.some(e => e.type === 'health' && !e.lingering &&
          e.seconds > 0 && e.remaining > 0);
      }
      companionHealPatient(u) {
        const health = (u.supportEffects || []).filter((e) =>
          e.type === 'health' && !e.lingering && e.seconds > 0 &&
          Number.isFinite(e.remaining) && e.remaining > 0);
        const incoming = health.reduce((sum, e) => sum + e.remaining, 0),
          hero = u === this.hero,
          ratio = this.careHp(u) / u.maxHp,
          threshold = hero ? R.rangerSupport.healThreshold : R.rangerSupport.companionHealThreshold,
          projected = Math.min(1, (this.careHp(u) + incoming) / u.maxHp);
        return { u, count: health.length, incoming, ratio, threshold, projected,
          priority: ratio < R.rangerSupport.criticalHealThreshold ? (hero ? 0 : 1) : (hero ? 2 : 3) };
      }
      companionHealEligible(u, manual = false, engaged = true) {
        // A lethal destination can still be healed until actual HP reaches zero.
        if (!u || u.hp <= 0 || this.careHp(u) >= u.maxHp ||
            u.supportEffects?.length >= 20) return false;
        const patient = this.companionHealPatient(u);
        if (patient.count >= R.rangerSupport.maxConcurrentHeals) return false;
        return manual || !engaged || patient.ratio < patient.threshold;
      }
      heroHealEncounter() {
        if (this.peace) return false;
        const enemies = this.liveZone().enemies;
        return enemies.some(e => {
          if (!this.enemyHealLeader(e) || e.hp <= 0 || e.neutral || e.returning) return false;
          // Match boss engagement (including its summon phase) and the
          // hero's ordinary combat check for captains. No healer reservation.
          if (e.type !== 'boss') return e.aggro && dist(e, this.hero) < 700;
          if (dist(e, this.hero) >= R.bossCadence.specialRange) return false;
          return e.aggro || (this.s.squadEngagement === 'boss' && enemies.some(add =>
            add.summon && add.owner === e.id && add.hp > 0 && add.aggro &&
            !add.neutral && !add.returning && dist(add, this.hero) < R.bossCadence.specialRange));
        });
      }
      healerOrHero(caster, heroEligible) {
        if (!heroEligible) return caster;
        // Critical hero rescue takes precedence even if the caster is worse off.
        const heroRatio = this.careHp(this.hero) / this.hero.maxHp;
        if (heroRatio < R.rangerSupport.criticalHealThreshold ||
            heroRatio <= this.careHp(caster) / caster.maxHp) return this.hero;
        return this.heroHealEncounter() ? this.hero : caster;
      }
      selectCompanionHealTarget(living, manual = false, engaged = true, caster = null) {
        const candidates = living.filter((u) => this.companionHealEligible(u, manual, engaged))
          .map((u) => this.companionHealPatient(u));
        const heroEligible = candidates.some(p => p.u === this.hero);
        if (manual && heroEligible) return this.hero;
        if (!manual && caster && candidates.some(p => p.u === caster))
          return this.healerOrHero(caster, heroEligible);
        if (heroEligible && candidates.length > 1 && this.heroHealEncounter()) return this.hero;
        return candidates.sort((a, b) => a.priority - b.priority || a.ratio - b.ratio)[0]?.u || null;
      }
      castCompanionHeal(caster, target) {
        if (
          !this.healCompanionCasters().includes(caster) ||
          this.companionHealCooldown(caster) > 0 ||
          (this.mageSilenceActive(caster) || !this.companionHealReady(caster)) ||
          !target || ![this.hero, ...this.activeLivingParty()].includes(target) ||
          !this.companionHealEligible(target, true) ||
          this.s.challenge.pending || this.s.challenge.gameOver
        ) return false;
        const originalAmount = this.rangerSupportAmount('health') *
            (1 + this.companionMasteryTier(caster) *
              R.balance.companions.mastery.nativeDamagePerTier),
          // Shared Heal uses the same rules. Charmed casters retain their species art.
          // Keep the pet's identity and its separate Stay Alive cooldown.
          criticalReceipt = this._criticalPartyNative?.release(this, 'troop/archer/heal', caster.id),
          amount = this.outgoingHeal(caster, this.troopCriticalSupportAmount(criticalReceipt, originalAmount));
        const cooldown = this.companionSpecialCooldown(R.rangerSupport.cooldown);
        caster[this.companionHealClock(caster)] = cooldown;
        this.addSupportEffect(target, 'health', amount);
        const name = caster.charmOrigin
          ? caster.customName || caster.charmOrigin.typeName
          : caster.type === 'pet'
            ? this.petDefinition(caster).name
            : 'Ranger';
        this.say(
          name + ' casts Heal on ' +
          (target === this.hero ? 'the hero' : this.companionDisplayName(target)) +
          ' · restoring ' + Number(amount.toFixed(2)) + ' HP over ' + R.rangerSupport.duration + ' seconds.',
        );
        this.event('heal', {
          x: target.x, y: target.y, fromX: caster.x, fromY: caster.y,
          ...(caster.charmOrigin ? { source: caster.id, charmSpecies: caster.charmOrigin.species } : {}),
          resource: 'health', target: target === this.hero ? 'hero' : target.id,
        });
        return true;
      }
      supportEffectActive(type) {
        return [this.hero, ...this.activeLivingParty()].some((u) =>
          (u.supportEffects || []).some((e) => e.type === type),
        );
      }
      hasSupportEffect(u, type) {
        return (u.supportEffects || []).some((e) => e.type === type);
      }
      addSupportEffect(u, type, amount) {
        if (!u.supportEffects) u.supportEffects = [];
        u.supportEffects.push({ type, remaining: amount, seconds: R.rangerSupport.duration });
      }
      cancelRangerHealRequest() {
        rangerHealRequests.delete(this);
      }
      queuedRangerHeal() {
        const request = rangerHealRequests.get(this);
        if (!request) return null;
        const active = this.healCompanionCasters();
        if (
          request.hero !== this.hero ||
          request.zone !== this.zoneId ||
          request.deaths !== this.s.statistics.deaths ||
          this.hero.hp <= 0 ||
          this.s.challenge.pending ||
          this.s.challenge.gameOver ||
          !active.length
        ) {
          this.cancelRangerHealRequest();
          return null;
        }
        const casters = active.filter((u) => !u.keeperHeld);
        return {
          cooldown: casters.length
            ? Math.max(0, Math.min(...casters.map((u) => this.companionHealCooldown(u))))
            : 0,
          blocked: !casters.some((u) => this.companionHealCooldown(u) <= 0 && (!this.mageSilenceActive(u) && this.companionHealReady(u))),
        };
      }
      requestRangerHeal() {
        if (this.queuedRangerHeal()) {
          this.resolveQueuedRangerHeal();
          return true;
        }
        const active = this.healCompanionCasters(),
          ready = this.availablePartyHealers().some((u) => (!this.mageSilenceActive(u) && this.companionHealReady(u)));
        if (
          !ready &&
          active.some((u) => this.companionHealCooldown(u) > 0) &&
          this.hero.hp > 0 &&
          !this.s.challenge.pending &&
          !this.s.challenge.gameOver
        ) {
          rangerHealRequests.set(this, {
            hero: this.hero,
            zone: this.zoneId,
            deaths: this.s.statistics.deaths,
          });
          this.say('Heal queued for the hero.');
          return true;
        }
        return this.rangerSupport('health', true);
      }
      resolveQueuedRangerHeal() {
        if (!this.queuedRangerHeal()) return false;
        if (!this.availablePartyHealers().some((u) => (!this.mageSilenceActive(u) && this.companionHealReady(u)))) return false;
        // A stored hero request must never fall back to a wounded companion.
        // An adequately covered hero does not need a redundant second effect.
        if (!this.companionHealEligible(this.hero, true)) {
          this.cancelRangerHealRequest();
          return false;
        }
        const cast = this.rangerSupport('health', false, this.hero);
        if (cast) this.cancelRangerHealRequest();
        return cast;
      }
      rangerSupport(type, manual = true, targetOverride = null) {
        if (type === 'mana' && !R.resourceMode.manaEnabled) return false;
        if (
          !['health', 'mana'].includes(type) ||
          this.s.challenge.pending ||
          this.s.challenge.gameOver
        )
          return false;
        const readyRangers = type === 'health'
            ? this.availablePartyHealers() : this.availableRangers(type),
          rangers = readyRangers.filter((u) => (!this.mageSilenceActive(u) && this.companionHealReady(u))),
          key = type === 'health' ? 'healCd' : 'manaCd';
        if (!rangers.length) {
          if (manual) {
            const active = type === 'health'
              ? this.healCompanionCasters()
              : this.activeLivingParty().filter((u) => u.type === 'archer' && !u.charmOrigin);
            if (!active.length)
              this.say(type === 'health'
                ? 'No active companion can use Heal.'
                : 'No active Ranger is available to use Mana Recovery.');
            else if (readyRangers.length)
              this.say((type === 'health' ? 'Healer' : 'Ranger') + ' cannot use ' +
                (type === 'health' ? 'Heal' : 'Mana Recovery') + ' while silenced or concussed.');
            else
              this.say(
                (type === 'health' ? 'Heal' : 'Mana Recovery') +
                  ' is cooling down · ' +
                  Math.ceil(Math.min(...active.map((u) =>
                    type === 'health' ? this.companionHealCooldown(u) : u[key] || 0))) +
                  's.',
              );
          }
          return false;
        }
        if (type === 'health') {
          const living = [this.hero, ...this.activeLivingParty()];
          const target = targetOverride
            ? (living.includes(targetOverride) && this.companionHealEligible(targetOverride, true)
              ? targetOverride : null)
            : this.selectCompanionHealTarget(living, true);
          if (!target) {
            if (manual) this.say('The active party is already fully covered or at full health.');
            return false;
          }
          return this.castCompanionHeal(rangers[0], target);
        }
        if (this.hero.mp >= this.hero.maxMp || this.hasSupportEffect(this.hero, 'mana')) {
          if (manual)
            this.say(
              this.hero.mp >= this.hero.maxMp
                ? 'Hero mana is already full.'
                : 'Mana Recovery is already restoring the hero.',
            );
          return false;
        }
        const ranger = rangers[0],
          originalAmount = this.rangerSupportAmount(type),
          criticalReceipt = this.troopCriticalRelease(ranger, 'mana'),
          amount = this.troopCriticalSupportAmount(criticalReceipt, originalAmount);
        ranger[key] = this.companionSpecialCooldown(R.rangerSupport.cooldown);
        this.addSupportEffect(this.hero, type, amount);
        this.say(
          'Ranger casts Mana Recovery · hero restoring ' + amount + ' MP over five seconds.',
        );
        this.event('heal', {
          x: this.hero.x,
          y: this.hero.y,
          fromX: ranger.x,
          fromY: ranger.y,
          resource: 'mana',
          target: 'hero',
        });
        return true;
      }
      potion(type) {
        return this.rangerSupport(type, true);
      }
      payRangerCare(u, amount) {
        if (!(amount > 0) || u.hp <= 0) return 0;
        if (this.healHp) return this.healHp(u, amount);
        const before = u.hp;
        u.hp = Math.min(u.maxHp, before + amount);
        return u.hp - before;
      }
      updateRangerSupport(dt) {
        const field = this.activeLastLesson();
        if (!field) delete this._lastLesson;
        const roster = [this.hero, ...this.s.party];
        // Snapshot eligibility so party ordering cannot change a simultaneous echo.
        const echoPatients = field && roster.some(u => u.supportEffects?.some(e => e.rangerTicks))
          ? roster.filter(u => u.active !== false && u.hp > 0 &&
            this.careHp(u) < u.maxHp && dist(u, this.hero) <= field.radius && !this.primaryTreatment(u))
          : null;
        for (const u of roster) {
          if (!u.supportEffects?.length) continue;
          const next = [];
          let occupied = 0;
          for (const e of u.supportEffects) {
            if (e.type === 'mana' && !R.resourceMode.manaEnabled) {
              next.push(e);
              continue;
            }
            if (u.hp <= 0 || e.seconds <= 0 || e.remaining <= 0) continue;
            if (e.type === 'mana') {
              if (u !== this.hero || u.mp >= u.maxMp) continue;
              const step = Math.min(dt, e.seconds), paid = e.remaining * step / e.seconds;
              u.mp = Math.min(u.maxMp, u.mp + paid);
              e.remaining -= paid;
              e.seconds -= step;
              if (e.seconds > 0 && e.remaining > 0 && u.mp < u.maxMp) next.push(e);
              continue;
            }
            let elapsed = dt;
            if (!e.lingering) {
              // Last Breath is appended behind existing treatment. Spend only
              // the unused part of this frame when the primary expires.
              if (e.lastBreath) elapsed = Math.max(0, dt - occupied);
              else occupied = Math.max(occupied, e.seconds);
              const step = Math.min(elapsed, e.seconds), amount = e.remaining * step / e.seconds;
              const paid = this.payRangerCare(u, amount *
                (1 + (this.rogueSongBoon(u, 'mending')?.incomingHealing || 0)));
              if (e.rangerTicks && paid > 0 && echoPatients)
                for (const ally of echoPatients) if (ally !== u) this.payRangerCare(ally, paid * field.echo / 100);
              e.remaining = Math.max(0, e.remaining - amount);
              e.seconds -= step;
              elapsed -= step;
              if (e.seconds > 1e-8 && e.remaining > 1e-8) {
                if (e.rangerTicks || e.lastBreath || this.careHp(u) < u.maxHp) next.push(e);
                continue;
              }
              if (!e.rangerTicks) continue;
              e.lingering = true;
              e.seconds = 1;
              e.remaining = e.tickAmount;
            }
            e.seconds -= elapsed;
            while (e.seconds <= 1e-8 && e.rangerTicks > 0) {
              const paid = this.payRangerCare(u, e.tickAmount);
              if (paid > 0 && u.active !== false) this.event('spell', {
                actor: 'hero', source: 'hero', class: 'ranger', slot: 3, effect: 'lingering-care',
                x: u.x, y: u.y, radius: 16, target: u === this.hero ? 'hero' : u.id,
              });
              if (paid > 0 && echoPatients)
                for (const ally of echoPatients) if (ally !== u) this.payRangerCare(ally, paid * field.echo / 100);
              e.rangerTicks--;
              e.seconds++;
            }
            if (e.rangerTicks > 0) next.push(e);
          }
          u.supportEffects = next;
        }
        this.advanceRogueMending(dt);
      }
      autoRangerSupport() {
        // Explicit queued hero care gets the first eligible Ranger before triage.
        this.resolveQueuedRangerHeal();
        const h = this.hero;
        if (h.hp <= 0 || this.s.challenge.pending || this.s.challenge.gameOver) return;
        if (h.class === 'ranger' && this.skillFormRank(3, false) && !this.peace && h.cd[2] <= 0 &&
            (this.careHp(h) < h.maxHp ||
              this.s.party.some(u => u.active !== false && u.hp > 0 && this.careHp(u) < u.maxHp)) &&
            !this.partyChargeState(h) && !this.mageSilenceActive(h) && !this.concussionActive(h))
          this.cast(3, null, false, null, true);
        const engaged = this.alliedHealCooldownRecoveryMultiplier() === 1,
          manaThreshold = this.manaCombatActive() ? R.rangerSupport.manaThreshold : 1;
        for (const ranger of this.availablePartyHealers().slice()) {
          // Recompute after each successful release, including its actual
          // critical/mastery-adjusted incoming amount. Never reserve a healer.
          const target = this.selectCompanionHealTarget([h, ...this.activeLivingParty()], false, engaged, ranger);
          if (!target) break;
          if (!this.castCompanionHeal(ranger, target)) continue;
        }
        if (
          R.resourceMode.manaEnabled &&
          h.mp < h.maxMp &&
          h.mp <= h.maxMp * manaThreshold &&
          !this.hasSupportEffect(h, 'mana')
        )
          this.rangerSupport('mana', false);
      }
      companionServiceReason({ recovery = false, paid = false } = {}) {
        if ((this.hero.hp <= 0 && !(paid && this.heroRescue)) || this.s.challenge.pending || this.s.challenge.gameOver)
          return 'Companion services require a living, available hero.';
        if (!paid && (recovery ? this.recoveryThreat() : this.refugeThreat())) return 'Companion services wait until nearby combat has ended.';
        return '';
      }
      companionServiceSourceReason(barracksId, zone = this.zoneId) {
        const z = this.s.zones[zone];
        if (barracksId === null)
          return z?.npcs.some((n) => n.kind === 'recruiter')
            ? ''
            : 'The source town Captain is no longer available.';
        const b = z?.buildings.find((b) => b.id === barracksId && b.kind === 'barracks');
        if (!b) return 'This Barracks is no longer available. Reopen a local Barracks.';
        if (b.progress < 4) return 'Finish building this Barracks before using companion services.';
        return '';
      }
      companionRecruitmentReason(type, barracksId = null, options = {}) {
        if (!['soldier', 'archer'].includes(type)) return 'Choose a Soldier or Ranger to recruit.';
        // Capability gate, not a menu-only restriction: covers Captain,
        // Barracks, paid requests, queued completions and direct API calls.
        if (this.hero.class === 'rogue')
          return 'Rogues cannot hire Soldiers or Rangers. Charm eligible monsters in battle.';
        if ((this.s.expeditionRank || 1) < 2)
          return 'Recruitment unlocks at Expedition 2. Rescue Mira and train the Expedition Skill.';
        const request =
          options.replaceRequest || options.completeRequest ? null : this.s.recruitmentRequest;
        if (this.rosterCount() + this.queuedCompanions(false) + (request ? 1 : 0) >= 200)
          return 'Company limit reached: 200 companions, including reserves and queued recruits.';
        if (options.replaceRequest || options.completeRequest) {
          const sourceReason = this.companionServiceSourceReason(
            barracksId,
            options.zone || this.zoneId,
          );
          if (sourceReason) return sourceReason;
        }
        if (barracksId !== null) {
          const b = this.s.zones[options.zone || this.zoneId]?.buildings.find(
            (b) => b.id === barracksId,
          );
          if (!b) return 'This Barracks is no longer available. Reopen a local Barracks.';
          if (b.progress < 4) return 'Finish building this Barracks before recruiting.';
          if (b.queue > 0)
            return 'This Barracks is already training a companion. Wait for training to finish.';
        } else if (
          !options.completeRequest &&
          this.rosterCount() + (request?.barracksId === null ? 1 : 0) >= 3
        )
          return 'The town can employ only 3 companions, including reserves. Recruit at a completed Basic or Full Barracks; resting someone does not free a town hiring place.';
        const serviceReason = this.companionServiceReason();
        if (serviceReason) return serviceReason;
        const price =
          barracksId === null ? this.recruitPrice(type) : this.barracksRecruitPrice(type);
        if (!price) return 'Recruitment is unavailable for this companion.';
        if (!options.ignoreFunds && this.hero.gold < price)
          return 'Not enough crowns: recruitment costs ' + price + '.';
        return '';
      }
      recruitmentRequestMatches(type, barracksId = null) {
        const request = this.s.recruitmentRequest;
        return !!request && request.type === type && request.barracksId === barracksId;
      }
      recruitmentRequestPrice(request = this.s.recruitmentRequest) {
        return !request
          ? 0
          : request.barracksId === null
            ? this.recruitPrice(request.type)
            : this.barracksRecruitPrice(request.type);
      }
      cancelRecruitmentRequest() {
        if (!this.s.recruitmentRequest) return false;
        this.s.recruitmentRequest = null;
        this.say('Queued recruitment cancelled. No crowns were spent.');
        return true;
      }
      requestCompanionRecruitment(type, barracksId = null) {
        if (this.recruitmentRequestMatches(type, barracksId))
          return this.cancelRecruitmentRequest();
        const reason = this.companionRecruitmentReason(type, barracksId, {
          ignoreFunds: true,
          replaceRequest: true,
        });
        if (reason) {
          this.say(reason);
          return false;
        }
        const previous = this.s.recruitmentRequest;
        const request = { type, barracksId, zone: this.zoneId };
        const price = this.recruitmentRequestPrice(request);
        if (this.hero.gold >= price) {
          // Selecting another recruit replaces the unpaid request only on success.
          this.s.recruitmentRequest = null;
          const success = barracksId === null ? this.recruit(type) : this.train(barracksId, type);
          if (!success) this.s.recruitmentRequest = previous;
          return success;
        }
        this.s.recruitmentRequest = request;
        this.say(
          (type === 'archer' ? 'Ranger' : 'Soldier') +
            ' recruitment queued. Tap the same choice to cancel.',
        );
        return true;
      }
      resolveRecruitmentRequest() {
        const request = this.s.recruitmentRequest;
        if (!request || this.hero.hp <= 0 || this.s.challenge.pending || this.s.challenge.gameOver)
          return false;
        if (this.hero.gold < this.recruitmentRequestPrice(request)) return false;
        const reason = this.companionRecruitmentReason(request.type, request.barracksId, {
          completeRequest: true,
          zone: request.zone,
        });
        if (reason) return false;
        const price = this.recruitmentRequestPrice(request);
        if (!this.spend(price)) return false;
        const b =
          request.barracksId === null
            ? null
            : this.s.zones[request.zone].buildings.find((b) => b.id === request.barracksId);
        const cap = b ? this.barracksFieldCap(b) : this.expeditionPartyCap();
        const point = this.safe(this.hero.x + 50, this.hero.y + 50);
        const u = this.unit(request.type, point.x, point.y);
        u.active = this.activeParty().length < cap;
        this.s.recruitmentRequest = null;
        this.s.party.push(u);
        const label = request.type === 'archer' ? 'Ranger' : 'Soldier';
        const destination = u.active
          ? 'Joined your active group.'
          : 'Active group full. Resting in reserve.';
        this.say(label + ' recruited. ' + destination);
        this.notice(label + ' recruited', 4, destination, 'feedback');
        this.event('companionRecruitment', { companionId: u.id, active: u.active });
        return true;
      }
      briefCompanions() {
        const tutorial = this.s.quests['quest-barracks'];
        if (this.zoneId === 'vale' && tutorial && !tutorial.paid) tutorial.captainBriefed = true;
      }
      briefBarracks() {
        const tutorial = this.s.quests['quest-barracks'];
        if (this.zoneId === 'vale' && tutorial && !tutorial.paid && tutorial.recallPracticed) tutorial.barracksBriefed = true;
      }
      recruit(type) {
        const reason = this.companionRecruitmentReason(type);
        if (reason) {
          this.say(reason);
          return false;
        }
        if (!this.spend(this.recruitPrice(type))) return false;
        const p = this.safe(this.hero.x + 50, this.hero.y + 50),
          u = this.unit(type, p.x, p.y);
        u.active = this.activeParty().length < this.expeditionPartyCap();
        this.s.party.push(u);
        return true;
      }
      companionCarePrice(kind) {
        return kind === 'recovery'
          ? this.companionRecoveryCost()
          : kind === 'treatment'
            ? this.companionTreatmentCost()
            : 0;
      }
      companionCareTargets(kind, request) {
        const ids = new Set(request?.companionIds || []);
        return this.s.party.filter(
          (u) =>
            ids.has(u.id) &&
            (kind === 'recovery' ? u.hp <= 0 : kind === 'treatment' && u.hp > 0 && this.targetHp(u) < u.maxHp),
        );
      }
      companionCareHeroWounded(kind, request) {
        return kind === 'treatment' && request?.heroWounded === true &&
          this.hero.hp > 0 && this.targetHp(this.hero) < this.hero.maxHp;
      }
      companionCareCandidate(kind, barracksId = null, companionId = null) {
        const units =
          kind === 'recovery'
            ? [
                companionId
                  ? this.s.party.find((u) => u.id === companionId)
                  : this.s.party.find((u) => u.hp <= 0),
              ].filter(Boolean)
            : this.s.party.filter((u) => u.hp > 0 && this.targetHp(u) < u.maxHp);
        return {
          companionIds: units.map((u) => u.id),
          ...(kind === 'treatment'
            ? { heroWounded: this.hero.hp > 0 && this.targetHp(this.hero) < this.hero.maxHp }
            : {}),
          barracksId,
          zone: this.zoneId,
        };
      }
      companionCareReason(kind, request, options = {}) {
        if (!['recovery', 'treatment'].includes(kind)) return 'Choose recovery or treatment.';
        const targets = this.companionCareTargets(kind, request);
        if (!targets.length && !this.companionCareHeroWounded(kind, request))
          return kind === 'recovery'
            ? 'No requested companion is still fallen.'
            : 'No requested party member is still wounded.';
        if (targets.some((u) => u.expeditionId))
          return 'A requested companion is away on a resource expedition.';
        const serviceReason = this.companionServiceReason({ recovery: true, paid: kind === 'recovery' });
        if (serviceReason) return serviceReason;
        if (options.checkSource) {
          const sourceReason = this.companionServiceSourceReason(request.barracksId, request.zone);
          if (sourceReason) return sourceReason;
        }
        if (!options.ignoreFunds && this.hero.gold < this.companionCarePrice(kind))
          return 'Not enough crowns for companion care.';
        return '';
      }
      // Preserve the original single recovery save field for older v4 runs.
      // Additional FIFO requests live in an optional bounded list.
      companionRecoveryRequests() {
        return [
          ...(this.s.companionCareRequests.recovery
            ? [this.s.companionCareRequests.recovery]
            : []),
          ...(this.s.companionCareRequests.recoveryQueue || []),
        ];
      }
      companionRecoveryQueueLimit(barracksId, zone = this.zoneId) {
        if (barracksId === null) return 1; // Town Captain retains its single slot.
        const b = this.s.zones[zone]?.buildings.find(
          (b) => b.id === barracksId && b.kind === 'barracks',
        );
        return b?.full ? Infinity : 3;
      }
      removeCompanionRecoveryRequest(companionId) {
        const pending = this.companionRecoveryRequests();
        const index = pending.findIndex((r) => r.companionIds.includes(companionId));
        if (index < 0) return false;
        pending.splice(index, 1);
        this.s.companionCareRequests.recovery = pending[0] || null;
        if (pending.length > 1) this.s.companionCareRequests.recoveryQueue = pending.slice(1);
        else delete this.s.companionCareRequests.recoveryQueue;
        this.event('companionQueueChanged', { kind: 'recovery' });
        return true;
      }
      cancelCompanionCareRequest(kind, unnecessary = false, companionId = null) {
        if (kind === 'recovery') {
          const targetId = companionId || this.companionRecoveryRequests()[0]?.companionIds[0];
          if (!targetId || !this.removeCompanionRecoveryRequest(targetId)) return false;
        } else {
          if (!this.s.companionCareRequests[kind]) return false;
          this.s.companionCareRequests[kind] = null;
          this.event('companionQueueChanged', { kind });
        }
        const message = unnecessary
          ? 'Queued companion care is no longer needed. No crowns were spent.'
          : 'Queued companion care cancelled. No crowns were spent.';
        this.say(message);
        if (unnecessary) this.notice(message, 3.5, '', 'feedback');
        return true;
      }
      requestCompanionCare(kind, barracksId = null, companionId = null) {
        if (!['recovery', 'treatment'].includes(kind)) return false;
        if (kind === 'recovery') {
          const requests = this.companionRecoveryRequests();
          const matching = companionId
            ? requests.find((r) => r.companionIds.includes(companionId))
            : requests[0];
          if (matching)
            return this.cancelCompanionCareRequest('recovery', false, matching.companionIds[0]);
          const request = this.companionCareCandidate(kind, barracksId, companionId);
          const reason = this.companionCareReason(kind, request, {
            ignoreFunds: true,
            checkSource: true,
          });
          if (reason) {
            this.say(reason);
            return false;
          }
          const atSource = requests.filter(
            (r) => r.zone === request.zone && r.barracksId === barracksId,
          ).length;
          const limit = this.companionRecoveryQueueLimit(barracksId);
          if (atSource >= limit) {
            this.say(
              barracksId === null
                ? 'The Captain already has a recovery queued.'
                : 'Basic Barracks recovery queue is full (3). Upgrade to Full Barracks for unlimited recovery requests.',
            );
            return false;
          }
          if (!requests.length && this.hero.gold >= this.companionCarePrice(kind))
            return this.recover(request.companionIds[0]);
          if (!this.s.companionCareRequests.recovery)
            this.s.companionCareRequests.recovery = request;
          else (this.s.companionCareRequests.recoveryQueue ??= []).push(request);
          this.say('Companion recovery queued. Select the same companion to cancel.');
          this.event('companionQueueChanged', { kind: 'recovery' });
          return true;
        }
        const previous = this.s.companionCareRequests[kind];
        if (previous) return this.cancelCompanionCareRequest(kind);
        const request = this.companionCareCandidate(kind, barracksId, companionId);
        const reason = this.companionCareReason(kind, request, {
          ignoreFunds: true,
          checkSource: true,
        });
        if (reason) {
          this.say(reason);
          return false;
        }
        if (this.hero.gold >= this.companionCarePrice(kind)) {
          const success = this.treatCompanions(
            request.companionIds,
            request.heroWounded === true,
          );
          if (success) this.s.companionCareRequests[kind] = null;
          return success;
        }
        this.s.companionCareRequests[kind] = request;
        this.say('Companion treatment queued. Tap the same choice to cancel.');
        return true;
      }
      resolveCompanionCareRequests() {
        // Recover in enrollment order, then treat wounds, then recruit (engine.js).
        // An invalid or temporarily unavailable entry never steals another's target.
        for (const request of [...this.companionRecoveryRequests()]) {
          const companionId = request.companionIds[0];
          if (!this.companionCareTargets('recovery', request).length) {
            this.cancelCompanionCareRequest('recovery', true, companionId);
            continue;
          }
          if (
            this.hero.gold < this.companionCarePrice('recovery') ||
            this.companionCareReason('recovery', request, { checkSource: true })
          )
            continue;
          if (this.recover(companionId)) this.removeCompanionRecoveryRequest(companionId);
        }
        // Named recoveries have priority. Each standing order funds exactly
        // one future credit. Never turn an empty queue into a subscription.
        const care = this.s.companionCareRequests, cost = this.companionRecoveryCost();
        // A refund is spendable, but should not buy the same credit straight back.
        if (care.creditRefund) care.creditRefund = Math.min(this.hero.gold, care.creditRefund);
        const available = this.hero.gold - (care.creditRefund || 0);
        if (care.pendingCredits && available >= cost && this.s.mode !== 'arena' &&
            !this.companionServiceReason({ paid: true })) {
          const count = Math.min(care.pendingCredits, Math.floor(available / cost));
          if (this.spend(count * cost)) {
            care.pendingCredits -= count;
            if (!care.pendingCredits) delete care.creditRefund;
            care.credits = (care.credits || 0) + count;
            this.notice('Recovery credits purchased', 3, '+' + count, 'feedback',
              { textEs: 'Créditos de recuperación comprados' });
          }
        }
        const treatment = this.s.companionCareRequests.treatment;
        if (!treatment) return;
        if (
          !this.companionCareTargets('treatment', treatment).length &&
          !this.companionCareHeroWounded('treatment', treatment)
        ) {
          this.cancelCompanionCareRequest('treatment', true);
          return;
        }
        if (
          this.hero.gold < this.companionCarePrice('treatment') ||
          this.companionCareReason('treatment', treatment, { checkSource: true })
        )
          return;
        if (this.treatCompanions(treatment.companionIds, treatment.heroWounded === true))
          this.s.companionCareRequests.treatment = null;
      }
      captainRecoveryAssistanceAvailable() {
        const p = this.s.party;
        const captain = this.zone().npcs.find(n => n.kind === 'recruiter');
        return ['normal', 'nightmare'].includes(this.s.mode) && this.zoneId === 'vale' &&
          this.hero.class !== 'rogue' && (this.s.expeditionRank || 1) === 1 &&
          p.length === 2 && p.some(u => u.type === 'soldier') && p.some(u => u.type === 'archer') &&
          p.every(u => u.hp <= 0 && !u.expeditionId && !u.charmOrigin) &&
          this.hero.gold < 2 * this.companionRecoveryCost() &&
          !!captain && this.interactionDistance(captain) <= 115 &&
          !this.companionServiceReason({ recovery: true });
      }
      captainRecoveryAssistance() {
        if (!this.captainRecoveryAssistanceAvailable()) return false;
        const fallen = this.s.party.slice();
        for (const u of fallen) {
          this.restoreFallenCompanion(u);
          this.removeCompanionRecoveryRequest(u.id);
        }
        return true;
      }
      recover(companionId = null) {
        const request = this.companionCareCandidate('recovery', null, companionId);
        const reason = this.companionCareReason('recovery', request);
        if (reason) {
          this.say(reason);
          return false;
        }
        const dead = this.companionCareTargets('recovery', request)[0];
        if (!this.spend(this.companionRecoveryCost())) return false;
        return this.restoreFallenCompanion(dead);
      }
      queueRecoveryCredit(barracksId = null) {
        const care = this.s.companionCareRequests, pending = care.pendingCredits || 0;
        if (this.s.mode === 'arena' || this.hero.gold >= this.companionRecoveryCost() ||
            this.companionServiceSourceReason(barracksId) || this.companionServiceReason({ paid: true }) ||
            !Number.isSafeInteger((care.credits || 0) + pending + 1)) return false;
        care.pendingCredits = pending + 1;
        return true;
      }
      cancelRecoveryCredit(all = false) {
        const care = this.s.companionCareRequests;
        if (!care.pendingCredits) return false;
        care.pendingCredits = all ? 0 : care.pendingCredits - 1;
        if (!care.pendingCredits) delete care.creditRefund;
        return true;
      }
      refundRecoveryCredits(count, barracksId = null) {
        const care = this.s.companionCareRequests, amount = count * this.companionRecoveryCost();
        if (this.s.mode === 'arena' || !Number.isSafeInteger(count) || count < 1 ||
            count > (care.credits || 0) || this.companionServiceSourceReason(barracksId) ||
            this.hero.gold + amount > 1e9 || !this.refundCrowns(amount)) return false;
        care.credits -= count;
        if (care.pendingCredits)
          care.creditRefund = Math.min(this.hero.gold, (care.creditRefund || 0) + amount);
        return true;
      }
      buyRecoveryCredit(barracksId = null) {
        const care = this.s.companionCareRequests, count = care.credits || 0;
        if (this.s.mode === 'arena' || this.companionServiceSourceReason(barracksId) ||
            this.companionServiceReason({ paid: true }) || !Number.isSafeInteger(count + (care.pendingCredits || 0) + 1) ||
            !this.spend(this.companionRecoveryCost())) return false;
        care.credits = count + 1;
        return true;
      }
      useRecoveryCredit(u) {
        const care = this.s.companionCareRequests;
        if (!care.credits || this.s.mode === 'arena' || u.hp > 0 || u.active === false ||
            u.expeditionId || !this.s.party.includes(u)) return false;
        this.restoreFallenCompanion(u);
        care.credits--;
        this.removeCompanionRecoveryRequest(u.id);
        return true;
      }
      advanceCompanionRecovery(dt) {
        if (this.s.mode === 'arena') return;
        let dungeon;
        for (const u of this.s.party) {
          if (u.hp > 0 || u.active === false || u.expeditionId) {
            recoveryElapsed.delete(u);
            continue;
          }
          if ((this.hero.hp <= 0 && !this.heroRescue) || this.useRecoveryCredit(u)) continue;
          dungeon ??= this.isDungeon();
          const previous = recoveryElapsed.get(u);
          const seconds = (previous?.dungeon === dungeon ? previous.seconds : 0) + dt;
          const delay = dungeon ? R.dungeonReinforcement.delay : R.companionJudgment.recoverySeconds;
          if (seconds + 1e-9 < delay) {
            recoveryElapsed.set(u, { dungeon, seconds });
            continue;
          }
          this.removeCompanionRecoveryRequest(u.id);
          this.restoreFallenCompanion(u);
        }
      }
      companionReturnPoint(dead) {
        const anchor = this.heroRescue?.leader || this.hero;
        let threat, nearest = Infinity;
        for (const e of this.liveZone().enemies) {
          if (!e.aggro || e.hp <= 0 || e.neutral || e.returning) continue;
          const d = dist(e, anchor);
          if (e.id === this.s.heroTarget) { threat = e; break; }
          if (d < nearest) { nearest = d; threat = e; }
        }
        const angle = threat ? Math.atan2(anchor.y - threat.y, anchor.x - threat.x) : 0;
        const others = this.activeLivingParty().filter(u => u !== dead);
        for (const r of threat ? [120, 90, 60, 30] : [40, 70]) {
          for (const offset of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
            const a = angle + offset * (threat ? Math.PI / 8 : Math.PI / 4);
            const p = { x: anchor.x + r * Math.cos(a), y: anchor.y + r * Math.sin(a) };
            if (!this.blocked(p.x, p.y) && this.line(anchor, p) &&
                !others.some(u => dist(u, p) < 30)) return p;
          }
        }
        return this.safe(anchor.x, anchor.y);
      }
      restoreFallenCompanion(dead) {
        recoveryElapsed.delete(dead);
        const id = dead.id,
          active = dead.active !== false,
          charmOrigin = dead.charmOrigin ? { ...dead.charmOrigin } : null,
          p = this.companionReturnPoint(dead),
          u = this.unit(dead.type, p.x, p.y, dead.petFamily);
        if (charmOrigin) {
          u.charmOrigin = charmOrigin;
          u.name = charmOrigin.typeName;
          u.icon = dead.icon;
          u.damage = this.charmedCompanionProfile(u).damage;
          u.charmSupportCd = 0;
          u.maxHp = this.companionMaxHp(u);
          this.restoreFullHp(u);
          u.customName = dead.customName;
        }
        this.clearPartyCharge(dead);
        this.clearConcussion(dead);
        this.clearWeaken(dead);
        this.clearCompanionJudgment(dead);
        this._partyChargeRecovery?.delete(dead);
        this.tacticalClearScatter(dead);
        // Recover the same individual, not a fresh companion with its old
        // name. Permanent mastery and Ringleader training survive death.
        const masteryPoints = dead.masteryPoints || 0,
          masteryGuardianKeys = [...(dead.masteryGuardianKeys || [])],
          charmRingleaderTrained = dead.charmRingleaderTrained === true;
        // Keep running cooldowns across a paid return, including native pet skills.
        for (const key of Object.keys(u)) {
          if (/cd$/i.test(key) && dead[key] > 0) u[key] = dead[key];
        }
        Object.assign(dead, u, {
          id, active, slow: 0, masteryPoints, masteryGuardianKeys,
          ...(charmOrigin ? { charmRingleaderTrained } : {}),
        });
        if (charmRingleaderTrained) {
          dead.maxHp = this.companionMaxHp(dead);
          this.restoreFullHp(dead);
        }
        // Recovery rebuilds a temporary, unregistered unit. Re-evaluate after
        // its original registered identity has been restored so a nighttime
        // pet or Charmed survivor returns with the live monster passive.
        this.syncMonsterNightStats(dead);
        this.restoreFullHp(dead);
        this.clearControl(dead);
        delete dead.dizzyDebt;
        delete dead.controlRolls;
        this.say('Companion recovered.');
        this.notice('Companion recovered', 4, this.companionDisplayName(dead), 'feedback');
        this.event('companionRecovery', { companionId: id });
        return true;
      }
      treatCompanions(companionIds = null, heroWounded = false) {
        const request = this.companionCareCandidate('treatment');
        if (companionIds !== null) {
          request.companionIds = companionIds;
          request.heroWounded = heroWounded === true;
        }
        const reason = this.companionCareReason('treatment', request);
        if (reason) {
          this.say(reason);
          return false;
        }
        const wounded = this.companionCareTargets('treatment', request);
        const healHero = this.companionCareHeroWounded('treatment', request);
        if (!this.spend(this.companionTreatmentCost())) return false;
        if (healHero && this.healHp(this.hero, this.hero.maxHp) > 0) {
          this.event('heal', { x: this.hero.x, y: this.hero.y, resource: 'health', target: 'hero' });
        }
        for (const u of wounded) {
          if (!this.healHp(u, u.maxHp)) continue;
          this.event('heal', { x: u.x, y: u.y, resource: 'health', target: u.id });
        }
        this.say('Party wounds treated. Fallen companions still require recovery.');
        this.notice(
          'Wounds treated',
          4,
          'Hero and wounded living companions restored to full health.',
          'feedback',
        );
        return true;
      }
      isCharmedCompanion(u) {
        const origin = u?.charmOrigin,
          receipt = this.s.charmCaptures?.[u?.id];
        return !!origin && !!receipt &&
          Object.keys(origin).length === 6 &&
          Object.keys(receipt).length === 6 &&
          Object.keys(origin).every((key) => receipt[key] === origin[key]) &&
          origin.role === u.type &&
          !!this.charmedCompanionProfile(u);
      }
      canGatherTribute(u) {
        return (
          !!u &&
          (!u.charmOrigin || this.isCharmedCompanion(u)) &&
          (['soldier', 'archer'].includes(u.type) ||
            (u.type === 'pet' && u.petFamily === R.gatheringTravel.petWorkerFamily))
        );
      }
      availableGatherers() {
        return this.activeLivingParty().filter((u) => this.canGatherTribute(u) && !u.order);
      }
      availableLabor() {
        return this.activeLivingParty().filter(
          (u) => ['soldier', 'archer'].includes(u.type) &&
            (!u.charmOrigin || this.isCharmedCompanion(u)) && !u.order,
        );
      }
      setRogueFallenCharmSlotPolicy(policy, barracksId) {
        // A completed Barracks owns this Rogue-only choice. Existing fallen
        // companions are never silently reallocated when the policy changes.
        if (this.hero.class !== 'rogue' || !['release', 'keep'].includes(policy) ||
          typeof barracksId !== 'string' || !barracksId.length) return false;
        const sourceReason = this.companionServiceSourceReason(barracksId);
        const safetyReason = this.companionServiceReason();
        if (sourceReason || safetyReason) {
          this.say(sourceReason || safetyReason);
          return false;
        }
        if (this.s.rogueFallenCharmSlotPolicy === policy) return true;
        this.s.rogueFallenCharmSlotPolicy = policy;
        this.say(
          policy === 'release'
            ? 'Fallen Charmed allies will move to reserve, freeing their party slots.'
            : 'Fallen Charmed allies will keep their party slots until recovered or rested.',
        );
        this.event('rogueCharmSlotPolicyChanged', { policy });
        return true;
      }
      // Callers establish eligibility. Capture and defeat can happen in combat.
      movePartyMemberToReserve(u) {
        this.clearPartyCharge(u);
        this.clearCompanionJudgment(u);
        u.active = false;
        u.order = null;
        u.path = [];
        return true;
      }
      admitNewCharm(recruit) {
        const active = this.activeParty(), cap = this.expeditionPartyCap();
        if (active.length < cap) return true;
        if (active.length !== cap || recruit.type !== 'archer') return false;
        let weakest = null;
        for (const ally of active) {
          // Respect slots explicitly kept for fallen allies. Reserves cannot heal.
          if (ally.hp <= 0 || !this.isCharmedCompanion(ally)) continue;
          if (ally.type === 'archer') return false;
          if (ally.type === 'soldier' && (!weakest || ally.hp < weakest.hp)) weakest = ally;
        }
        return weakest !== null && this.movePartyMemberToReserve(weakest);
      }
      reserveFallenRogueCharm(u) {
        // This defeat transition bypasses the no-combat restriction on
        // manual Barracks Rest, but never bypasses Charm provenance or quotas.
        if (
          this.hero.class !== 'rogue' ||
          this.s.rogueFallenCharmSlotPolicy === 'keep' ||
          !u ||
          u.hp > 0 ||
          u.active === false ||
          !this.s.party.includes(u) ||
          !this.isCharmedCompanion(u)
        )
          return false;
        return this.movePartyMemberToReserve(u);
      }
      companionRestReason(id) {
        const u = this.s.party.find((u) => u.id === id);
        if (!u) return 'This companion is no longer in your company. Reopen Manage active group.';
        if (u.active === false) return 'This companion is already resting in reserve.';
        if (this.refugeThreat())
          return 'Cannot rest a companion while nearby enemies are engaged. Retreat and end the fight first.';
        return '';
      }
      restCompanion(id) {
        const reason = this.companionRestReason(id);
        if (reason) {
          this.say(reason);
          return false;
        }
        const u = this.s.party.find((u) => u.id === id);
        return this.movePartyMemberToReserve(u);
      }
      companionActivationReason(id, barracksId) {
        const u = this.s.party.find((u) => u.id === id && u.active === false),
          b = this.zone().buildings.find((b) => b.id === barracksId && b.progress >= 4);
        if (!u)
          return 'This companion is no longer resting in reserve. Reopen Manage active group.';
        if (!b) return 'Adding a companion requires a completed local Barracks.';
        if (u.expeditionId) return 'This companion is away on a resource expedition.';
        if (u.hp <= 0) return 'This companion has fallen. Recover them at the Barracks first.';
        if (this.refugeThreat())
          return 'Cannot add a companion while nearby enemies are engaged. Retreat and end the fight first.';
        if (this.activeParty().length >= this.barracksFieldCap(b)) {
          const count = this.activeParty().length,
            cap = this.barracksFieldCap(b),
            needed = count - cap + 1;
          return (
            'Active group full (' +
            count +
            '/' +
            cap +
            '). Rest ' +
            needed +
            ' active member' +
            (needed === 1 ? '' : 's') +
            ' in Manage active group to make room here. Fallen active companions also use slots.'
          );
        }
        return '';
      }
      activateCompanion(id, barracksId) {
        const reason = this.companionActivationReason(id, barracksId);
        if (reason) {
          this.say(reason);
          return false;
        }
        const u = this.s.party.find((u) => u.id === id),
          b = this.zone().buildings.find((b) => b.id === barracksId);
        u.active = true;
        this.clearCompanionJudgment(u);
        Object.assign(u, this.safe(b.x + 45, b.y + 45));
        u.order = null;
        return true;
      }
      dismissCompanion(id) {
        const i = this.s.party.findIndex((u) => u.id === id && u.active === false);
        if (i < 0) return false;
        if (this.s.party[i].expeditionId) {
          this.say('This companion is away on a resource expedition. Wait for their return.');
          return false;
        }
        if (this.s.party[i].type === 'pet') {
          this.say('Boss pets stay in your collection. Rest them or recover them at a Barracks.');
          return false;
        }
        const dismissed = this.s.party.splice(i, 1)[0];
        if (dismissed.charmOrigin && this.s.charmCaptures)
          delete this.s.charmCaptures[dismissed.id];
        return true;
      }
      squadDefaultDoctrine() {
        return this.hero.class === 'paladin' ? 'focus' : 'guard';
      }
      squadThreats(mortalTargets = null, warnings = null) {
        // The existing hero-centered encounter radius stays intact, but an
        // active ranged ally can recognize an already-engaged visible foe
        // throughout its *own* basic firing reach even beyond that radius.
        // Never enlist idle monsters, benched units or gathering assignments.
        const rangedAllies = this.activeLivingParty().filter(
          (u) =>
            !u.order &&
            (u.type === 'archer' ||
              (u.type === 'pet' && this.petDefinition(u)?.role === 'ranged')),
        );
        return this.zone().enemies.filter(
          (e) => {
            // Evasion may carry a companion outside the hero's acquisition
            // radius. Collect visible cues before filtering offensive targets.
            if (warnings && (e.telegraph || e.board || e.motion?.charge || e.dreadClosure || e.cinderCordon) &&
                e.hp > 0 && !e.neutral && !e.returning) {
              if (e.telegraph?.anonymousCast && warningReady(e.telegraph))
                (warnings.casters ||= []).push(e);
              this.rangedWarningShapes(e, warnings.footprints, warnings.solid);
            }
            if (!(e.hp > 0 && e.aggro) || e.neutral || e.returning ||
                !this.tacticalDirectTargetable(e, !!mortalTargets)) return false;
            if (!this._heroPursuers?.has(e) && !this._provokes?.has(e) &&
                dist(e, this.hero) >= (e.type === 'boss' || e.summon ? 720 : 540) &&
                !rangedAllies.some(u => dist(e, u) <= this.companionCombatReach(u) &&
                  this.rangedLine(u, e))) return false;
            if (e.hpTarget !== 0) return true;
            mortalTargets?.push(e);
            return false;
          },
        );
      }
      squadContext(mortalTargets = null, warnings = null) {
        const threats = this.squadThreats(mortalTargets, warnings),
          liveBosses = this.zone().enemies.filter(
            (e) =>
              e.type === 'boss' &&
              e.hp > 0 &&
              !e.neutral &&
              !e.returning &&
              this.tacticalDirectTargetable(e),
          ),
          bossEnemy =
            liveBosses
              .filter(
                (e) =>
                  threats.includes(e) ||
                  // If a boss briefly drops aggro during its summon phase,
                  // retain that encounter and obey a manual BOSS order.
                  (this.s.squadEngagement === 'boss' &&
                    dist(e, this.hero) < 720 &&
                    threats.some((x) => x.summon && x.owner === e.id)),
              )
              .sort((a, b) => dist(a, this.hero) - dist(b, this.hero))[0] || null;
        // Temporary dust cover blocks selection, not the ongoing encounter.
        // Keep a manual doctrine when the last active foe is briefly covered.
        const coveredThreat = this.zone().enemies.some(
          (e) =>
            e.hp > 0 &&
            !e.neutral &&
            !e.returning &&
            e.aggro &&
            !this.tacticalDirectTargetable(e) &&
            dist(e, this.hero) < (e.type === 'boss' || e.summon ? 720 : 540),
        );
        return {
          engaged: threats.length > 0 || coveredThreat,
          boss: !!bossEnemy,
          bossEnemy,
          threats,
        };
      }
      syncSquadDoctrine(mortalTargets = null, warnings = null) {
        const context = this.squadContext(mortalTargets, warnings),
          phase = context.engaged ? (context.boss ? 'boss' : 'field') : null;
        if (!phase) {
          if (this.s.squadEngagement) {
            this.s.squadEngagement = null;
            this.s.squadBoss = false;
            this.s.squadDoctrine = this.squadDefaultDoctrine();
            this.s.heroTarget = null;
          }
          return context;
        }
        if (this.s.squadEngagement !== phase) {
          // Keep an explicit doctrine choice for the whole continuous encounter,
          // even if an adds-only phase briefly loses sight of its boss.
          const enteringCombat = !this.s.squadEngagement;
          this.s.squadEngagement = phase;
          this.s.squadBoss = context.boss;
          if (enteringCombat) this.s.squadDoctrine = this.squadDefaultDoctrine();
        }
        return context;
      }
      toggleSquadDoctrine() {
        if ((this.s.expeditionRank || 1) < 3) return false;
        const context = this.syncSquadDoctrine();
        if (!context.engaged) return false;
        // Doctrine changes can be selected during Recall but cannot turn off
        // the player's defensive order; only the button or timer can do that.
        this.s.squadDoctrine = this.s.squadDoctrine === 'focus' ? 'guard' : 'focus';
        this.event('squadDoctrine', { mode: this.s.squadDoctrine, boss: context.boss });
        return true;
      }
      squadDoctrineLabel() {
        const context = this.syncSquadDoctrine();
        return {
          active: context.engaged,
          boss: context.boss,
          mode: this.s.squadDoctrine,
          label: context.boss
            ? this.s.squadDoctrine === 'focus'
              ? 'BOSS'
              : 'ADDS'
            : this.s.squadDoctrine === 'focus'
              ? 'TARGET'
              : 'THREATS',
        };
      }
      recallParty() {
        // Recall is an explicit, bounded defensive command. Pressing its
        // button/key a second time cancels; no combat event can cancel it.
        if (this.s.recallActive) return this.endRecall('manual');
        const tutorial = this.s.quests['quest-barracks'];
        if (this.zoneId === 'vale' && tutorial && !tutorial.paid && this.activeLivingParty().length)
          tutorial.recallPracticed = true;
        this.cancelRangerHealRequest();
        const gathering = this.activeLivingParty().filter((u) => this.gatheringUnit(u));
        this._gatherRecallResume = gathering.length
          ? { zone: this.zoneId, ids: gathering.map((u) => u.id) }
          : null;
        this.s.recallActive = true;
        this._provokes = null;
        this._intercepts = null;
        this._heroPursuers = null;
        if (this.hero.class === 'ranger') this.rangerGearRain(true);
        this.s.recallExpiresAt = this.s.time + R.companionRecall.durationSeconds;
        // Do not erase hero skill-approach or navigation. Recall belongs to
        // companion control; deliberate hero actions remain player-owned.
        this._tacticalPartyTargets?.clear();
        for (const u of this.activeLivingParty()) {
          this.clearCompanionJudgment(u);
          this.clearGatheringIntent(u);
          meleeEvasions.delete(u);
          this.clearPartyCharge(u);
          u.order = null;
          u.path = [];
          u.routeAge = 0;
        }
        this.say('Squad Recall ON for five seconds. Press Recall again to cancel.');
        this.notice('Recall ON · 5s defensive hold · tap again to cancel.', 2.8, '', 'feedback');
        this.event('squadRecall');
        return true;
      }
      companyRanged(u) {
        return u.type === 'archer' || (u.type === 'pet' && this.petDefinition(u)?.role === 'ranged');
      }
      partyFormationOffset(u, living = this.activeLivingParty()) {
        if (Campaign.classFoundationFor(this.hero.class)?.formationRole === 'midline') {
          const ranged = this.companyRanged(u);
          let lane = 0;
          for (const ally of living) {
            if (ally === u) break;
            if (!ally.order && this.companyRanged(ally) === ranged) lane++;
          }
          return (ranged ? R.rogueFormation.ranged : R.rogueFormation.melee)[lane] || [0, 0];
        }
        const rangedHero = Campaign.classFoundationFor(this.hero.class)?.formationRole === 'ranged';
        if (u.type === 'pet') {
          // Keep distinct mixed-pet lanes: melee pets screen a ranged hero and
          // flank behind a Paladin; ranged pets remain behind either hero role.
          const pets = living.filter((v) => v.type === 'pet' && !v.order);
          const i = Math.max(0, pets.indexOf(u));
          const side = i % 2 ? 1 : -1;
          const row = Math.floor(i / 2),
            cfg = R.balance.companions.petFormation,
            role = this.petDefinition(u)?.role === 'ranged' ? 'ranged' : 'melee',
            forward = (rangedHero ? cfg.rangedHero : cfg.meleeHero)[role];
          return [
            side * (cfg.side + row * cfg.sidePerRow),
            forward + Math.sign(forward) * row * cfg.forwardPerRow,
          ];
        }
        const same = living.filter((v) => v.type === u.type && !v.order),
          index = Math.max(
            0,
            same.findIndex((v) => v.id === u.id),
          );
        const ranged = {
            archer: [
              [-34, -24],
              [34, -24],
              [0, -52],
              [-62, -45],
              [62, -45],
              [0, -78],
              [0, -225], // Seventh same-type actor: never recycle the first slot.
            ],
            soldier: [
              [0, 95],
              [-90, 45],
              [90, 45],
              [-110, -25],
              [110, -25],
              [0, -105],
              [0, 165],
            ],
          },
          melee = {
            soldier: [
              [-42, -20],
              [42, -20],
              [0, -55],
              [-68, -50],
              [68, -50],
              [0, 35],
              [0, 105],
            ],
            archer: [
              [-65, -115],
              [65, -115],
              [0, -145],
              [-105, -145],
              [105, -145],
              [0, -175],
              [0, -235],
            ],
          },
          slots = (rangedHero ? ranged : melee)[u.type] || [[0, -100]];
        return slots[index % slots.length];
      }
      partyFollowPoint(u, living = this.activeLivingParty()) {
        const [side, forward] = this.partyFormationOffset(u, living),
          heading = this.formationHeading || { x: 0, y: 1 },
          n = Math.hypot(heading.x, heading.y) || 1,
          fx = heading.x / n,
          fy = heading.y / n,
          rx = -fy,
          ry = fx,
          p = {
            x: this.hero.x + fx * forward + rx * side,
            y: this.hero.y + fy * forward + ry * side,
          };
        try {
          return this.blocked(p.x, p.y) ? this.safe(this.hero.x, this.hero.y) : p;
        } catch (_) {
          return this.hero;
        }
      }
      followPartyMember(u, living, dt) {
        const d = dist(u, this.hero),
          speed =
            this.companionRallyMoveSpeed(u, d > 650 ? 500 : d > 350 ? 390 : d > 200 ? 315 : R.companionJudgment.ordinarySpeed) *
            this.slowMovementFactor(u) *
            this.mireBogMovementFactor(u) *
            this.ashMovementFactor(u);
        return this.follow(u, this.partyFollowPoint(u, living), speed, dt,
          this.hero.class === 'rogue' ? 12 : 45);
      }
      soldierScreenTarget(u, targets, living, claimed) {
        const protectedUnits = [
            this.hero,
            ...living.filter(
              (v) =>
                (v.type === 'archer' ||
                  (v.type === 'pet' && this.petDefinition(v)?.role === 'ranged')) &&
                !v.order,
            ),
          ],
          pressure = (e) => Math.min(...protectedUnits.map((p) => dist(e, p))),
          band = (e) => (pressure(e) < 150 ? 0 : pressure(e) <= R.companionJudgment.soldierScreenRadius ? 1 : 2);
        return (
          targets
            .filter((e) => dist(u, e) < 620)
            .sort(
              (a, b) =>
                band(a) - band(b) ||
                (claimed.has(a.id) ? 1 : 0) - (claimed.has(b.id) ? 1 : 0) ||
                pressure(a) - pressure(b) ||
                dist(a, u) - dist(b, u),
            )[0] || null
        );
      }
      // Choose an attack position only when movement is needed. Keep a
      // working shot, don't orbit a stationary enemy to perfect the spacing.
      rogueCombatPoint(u, e, living, reach, retreat = 0) {
        const cfg = R.rogueFormation, anchor = this.partyFollowPoint(u, living),
          ranged = this.companyRanged(u), band = ranged ? cfg.rangedBand : cfg.meleeBand,
          targetDistance = dist(this.hero, e),
          side = this.partyFormationOffset(u, living)[0] < 0 ? -1 : 1,
          bearing = Math.atan2(this.hero.y - e.y, this.hero.x - e.x),
          inside = reach - 10;
        if (ranged && dist(anchor, e) >= retreat + 10 && dist(anchor, e) <= inside &&
            this.rangedLine(anchor, e)) return anchor;
        // Start on the assigned flank. Prefer lateral retreat over backing
        // through the company. Preserve each species' actual firing band.
        const radius = Math.max(targetDistance - cfg.pursuit,
          ranged ? Math.min(inside, Math.max(retreat + 15, targetDistance - band[0])) : inside);
        if (radius > reach) return null;
        const field = this.rogueMusicFields().reduce((n, f) => Math.min(n, f.radius), cfg.pursuit);
        let best = null, cost = Infinity;
        for (const turn of (ranged ? [2,-2,1,-1,0,3,-3,4] : [1,-1,0,2,-2])) {
          const angle = bearing - side * turn * Math.PI / (ranged ? 4 : 6),
            p = { x: e.x + radius * Math.cos(angle), y: e.y + radius * Math.sin(angle) },
            d = dist(p, this.hero);
          if (d > cfg.pursuit) continue;
          const score = 3 * Math.max(0, d - band[1], band[0] - d) + dist(anchor, p) +
            (d > field ? cfg.cohesion : 0) + (!ranged && !turn && d <= cfg.preferred ? 55 : 0);
          if (score >= cost || this.blocked(p.x, p.y) ||
              !(ranged ? this.rangedLine(p, e) : this.line(p, e))) continue;
          best = p;
          cost = score;
        }
        return best;
      }
      rogueApproachStop(point, target, reach) {
        // At the pursuit boundary there may be less than six units to spare.
        return Math.max(0, Math.min(6, reach - dist(point, target)));
      }
      archerCombatPoint(u, e, living) {
        const anchor = this.partyFollowPoint(u, living),
          // Leave room for follow's 35-unit stopping tolerance.
          reach = this.companionCombatReach(u),
          preferred = u.charmOrigin ? Math.min(250, Math.max(110, reach - 35)) : reach - 35,
          anchorRange = dist(anchor, e);
        if (anchorRange <= (u.charmOrigin ? reach : preferred) && this.line(anchor, e)) return anchor;
        const dx = anchor.x - e.x,
          dy = anchor.y - e.y,
          n = Math.hypot(dx, dy) || 1,
          p = { x: e.x + (dx / n) * preferred, y: e.y + (dy / n) * preferred };
        try {
          return this.blocked(p.x, p.y) ? this.safe(p.x, p.y) : p;
        } catch (_) {
          return anchor;
        }
      }
      archerFallbackPoint(u, e, living) {
        const anchor = this.partyFollowPoint(u, living),
          d = dist(anchor, e);
        if (d >= 190) return anchor;
        const dx = anchor.x - e.x,
          dy = anchor.y - e.y,
          n = Math.hypot(dx, dy) || 1,
          p = { x: anchor.x + (dx / n) * (190 - d + 55), y: anchor.y + (dy / n) * (190 - d + 55) };
        try {
          return this.blocked(p.x, p.y) ? anchor : p;
        } catch (_) {
          return anchor;
        }
      }
      // Movement does not consume a ready shot. All paths share its release and recovery.
      archerBasic(u, e, d) {
        if (this.townBlocksOffense(u) || this.tripleShotPending(u)) return false;
        if (u.cd <= 0) {
          u.cd = this.companionBasicInterval(u) / this.companionRallyAttackSpeed(u);
          const criticalReceipt = this.troopCriticalRelease(u, 'basic');
          const shot = Math.max(1, d);
          this.queueFriendlyProjectile(u, {
            id: 'projectile-' + this.s.nextId++,
            x: u.x,
            y: u.y,
            dx: (e.x - u.x) / shot,
            dy: (e.y - u.y) / shot,
            target: e.id,
            damage: this.troopCriticalDamage(criticalReceipt, this.companionBasicAttackDamage(u)),
            source: u.id,
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            ...this.charmedProjectileFlight(u),
          });
          if (this.s.mode === 'developer')
            this.developerCompanionTrackProjectile(u, 'Basic attack', this.s.projectiles.at(-1));
          this.event('projectileLaunch', {
            actor: 'companion',
            role: 'archer',
            source: u.id,
            style: this.charmedCompanionProfile(u)?.style || 'arrow',
            x: u.x,
            y: u.y,
            target: e.id,
          });
        }
      }
      // A ready personal clock is the pending request. Never store a target or
      // route. Recheck the current threat list only on the judgment cadence.
      companionMovingStrike(u, primary, threats, alreadyTried = false) {
        if (u.charmOrigin || u.order || this.s.recallActive || this.peace ||
            !this.ordinaryReady(u, 'skill1Cd') || !this.ordinaryReady(u, 'skillGlobalCd') ||
            this._companionCharges?.has(u.id) || this.mageSilenceActive(u) ||
            this.companionWithdrawalMode(u)) return false;
        const ranged = u.type === 'archer';
        const available = foe => {
          if (foe.hp <= 0 || foe.neutral || foe.returning || this.attackResetProtected(foe) ||
              !this.tacticalDirectTargetable(foe)) return false;
          const d = dist(u, foe);
          return ranged ? d >= R.companionSkills.veteran.coveringRange && d <= 320 &&
            this.rangedSegment(u, foe) : d <= 80 && this.line(u, foe);
        };
        if (available(primary)) return !alreadyTried && this.companionUseFirstSkill(u, primary);
        if (!threats || threats.length < 2) return false;
        // Soldiers skip ranged retreat assessment but still need the screening timer.
        const state = this.companionJudgmentState(u);
        if (this.s.time < (state.nextStrikeCheck || 0))
          return false;
        state.nextStrikeCheck = this.s.time + R.companionJudgment.assessSeconds;
        const other = threats.find(foe => foe !== primary && available(foe));
        return !!other && this.companionUseFirstSkill(u, other);
      }
      companionFight(u, e, living, dt, threats = null) {
        if (this.townBlocksOffense(u)) return false;
        this._tacticalPartyTargets.set(u.id, e.id);
        const monster = this.charmedCompanionProfile(u),
          // Night tempo only modifies combat movement, not paid labor routes
          // or scripted positioning. This is the same rate the enemy AI uses.
          eliteMove = this.charmedCombatMoveFactor(u) *
            this.monsterNightBonuses(u).tempo;
        if (u.type === 'pet') {
          this.updatePetCombat(u, e, living, dt);
          return;
        }
        if (u.type === 'archer') {
          const d = dist(u, e),
            visible = this.rangedLine(u, e),
            anchor = this.partyFollowPoint(u, living),
            retreat = monster?.retreat ?? 150;
          const midline = this.hero.class === 'rogue' && !u.order && !this.s.recallActive,
            point = midline && (d < retreat || d > this.companionCombatReach(u) || !visible)
              ? this.rogueCombatPoint(u, e, living, this.companionCombatReach(u), retreat) : null;
          if (d < retreat) {
            // A Charmed ranged creature can release its close-range native or
            // heritage skill while still retreating THIS frame. Otherwise short
            // cone and circle heritage options could never become reachable.
            // Ordinary Rangers keep their original covering-shot behavior.
            const defensiveSkill = !!monster && !!u.charmOrigin &&
              this.companionCombatAction(u, e);
            const covered = defensiveSkill || this.companionCoveringShot(u, e);
            if (!monster && !covered && visible && d <= this.companionCombatReach(u))
              this.archerBasic(u, e, d);
            this.follow(
              u,
              point || this.archerFallbackPoint(u, e, living),
              this.companionRallyMoveSpeed(u, 270) *
                eliteMove *
                this.slowMovementFactor(u) *
                this.mireBogMovementFactor(u) *
                this.ashMovementFactor(u),
              dt,
              point ? 6 : 35,
            );
            return;
          }
          if (d > this.companionCombatReach(u) || !visible) {
            if (!monster) this.companionMovingStrike(u, e, threats);
            this.follow(
              u,
              point || this.archerCombatPoint(u, e, living),
              this.companionRallyMoveSpeed(u, 260) *
                eliteMove * this.charmedPursuitFactor(u, e) *
                this.slowMovementFactor(u) *
                this.mireBogMovementFactor(u) *
                this.ashMovementFactor(u),
              dt,
              point ? this.rogueApproachStop(point, e, this.companionCombatReach(u)) : 35,
            );
            return;
          }
          if (
            (!midline || dist(this.hero, u) > R.rogueFormation.cohesion) &&
            dist(u, anchor) > 70 &&
            dist(anchor, e) <= this.companionCombatReach(u) &&
            // Already in firing position. Do not step back into retreat range
            // just to regain formation, even if the far endpoint is safe.
            (monster || this.distanceToSegment(e, u, anchor) >= retreat) &&
            this.rangedLine(anchor, e)
          ) {
            if (!monster && !this.companionMovingStrike(u, e, threats)) this.archerBasic(u, e, d);
            this.follow(
              u,
              anchor,
              this.companionRallyMoveSpeed(u, 245) *
                eliteMove *
                this.slowMovementFactor(u) *
                this.mireBogMovementFactor(u) *
                this.ashMovementFactor(u),
              dt,
              35,
            );
            return;
          }
          if (this.companionCombatAction(u, e)) return;
          if (!monster && threats?.length > 1 && this.companionMovingStrike(u, e, threats, true)) return;
          this.archerBasic(u, e, d);
          return;
        }
        if (u.type !== 'soldier') return;
        if (this.line(u, e) && dist(u, e) <= 185 && this.companionCombatAction(u, e)) return;
        if (threats?.length > 1) this.companionMovingStrike(u, e, threats, true);
        if (dist(u, e) > this.companionCombatReach(u) || !this.line(u, e)) {
          const point = this.hero.class === 'rogue' && !u.order && !this.s.recallActive &&
            this._intercepts?.get(u) !== e &&
            this.rogueCombatPoint(u, e, living, this.companionCombatReach(u));
          this.follow(
            u,
            point || e,
            this.companionRallyMoveSpeed(u, 250) *
              eliteMove * this.charmedPursuitFactor(u, e) *
              this.slowMovementFactor(u) *
              this.mireBogMovementFactor(u) *
              this.ashMovementFactor(u),
            dt,
            point ? this.rogueApproachStop(point, e, this.companionCombatReach(u)) : this.line(u, e) ? 55 : 0,
          );
        } else if (u.cd <= 0) {
          u.cd = this.companionBasicInterval(u) / this.companionRallyAttackSpeed(u);
          const criticalReceipt = this.troopCriticalRelease(u, 'basic');
          if (this.companionMeleeBasicDamage(u, e, criticalReceipt))
            this.event('melee', {
              actor: 'companion',
              role: 'soldier',
              source: u.id,
              weapon: u.charmOrigin ? 'claw' : 'sword',
              x: e.x,
              y: e.y,
              target: e.id,
            });
        }
      }
      // Use capability, not the ordinary Heal cooldown. A dual-role pet
      // cannot fill both seats. Keep the same pair until a replacement is needed.
      rescuePair(previous = null, includeCaptured = false) {
        const available = u => !u.expeditionId && !u.order &&
          (includeCaptured || (!u.keeperHeld && !u.deathRollHeld));
        const healers = this.healCompanionCasters(includeCaptured).filter(available);
        const melee = this.activeLivingParty().filter(u => available(u) && !this.companyRanged(u));
        const rank = (a, b) => b.hp / b.maxHp - a.hp / a.maxHp;
        melee.sort(rank);
        healers.sort(rank);
        if (previous && melee.includes(previous.leader)) {
          melee.splice(melee.indexOf(previous.leader), 1);
          melee.unshift(previous.leader);
        }
        for (const leader of melee) {
          const healer = previous && previous.healer !== leader && healers.includes(previous.healer)
            ? previous.healer : healers.find(u => u !== leader);
          if (healer) return { leader, healer };
        }
        return null;
      }
      beginHeroRescue(cause) {
        if (this.s.mode === 'arena' || this.peace || this.heroRescue) return false;
        const pair = this.rescuePair() || this.rescuePair(null, true);
        if (!pair) return false;
        this.heroRescue = { ...pair, cause, elapsed: 0, safe: 0, planAt: 0 };
        this.clearTransientHeroEffects();
        this.clearPartyCharges();
        this._waterball = null;
        this.s.heroTarget = null;
        this.hero.order = null;
        this.hero.path = [];
        this.hero.supportEffects = [];
        this.hero.shieldStance = 0;
        this.hero.keeperHeld = null;
        this.hero.deathRollHeld = false;
        this.cancelRangerHealRequest();
        this.anchorRescueCamera();
        this.notice('Your companions are trying to rescue you.', 2, '', 'warning',
          { textEs: 'Tus compañeros intentan rescatarte.' });
        return true;
      }
      anchorRescueCamera() {
        // Both renderers and the encounter simulation center on these coordinates.
        // The hero stays at zero HP and is absent from the combat target list.
        const { leader } = this.heroRescue;
        this.hero.x = leader.x;
        this.hero.y = leader.y;
      }
      refreshRescuePair() {
        // Prefer free replacements. A temporary capture can delay the
        // attempt, but only losing a role outright should end it early.
        const r = this.heroRescue, pair = this.rescuePair(r) || this.rescuePair(r, true);
        if (!pair) {
          delete this.heroRescue;
          this.die(r.cause);
          return false;
        }
        if (pair.leader !== r.leader || pair.healer !== r.healer) {
          Object.assign(r, pair, { safe: 0, planAt: 0, destination: null });
        }
        this.anchorRescueCamera();
        return true;
      }
      rescueThreats() {
        const { leader, healer } = this.heroRescue;
        const radius = R.companionJudgment.rescue.radius;
        return this.liveZone().enemies.filter(e => e.hp > 0 && e.aggro && !e.neutral &&
          (dist(e, leader) < radius || dist(e, healer) < radius));
      }
      planRescueWithdrawal(warnings) {
        const r = this.heroRescue, u = r.leader;
        const foes = r.pursuers = this.rescueThreats();
        if (!foes.length) { r.destination = null; r.planAt = 0; return; }
        if (r.elapsed < r.planAt && (!r.destination || dist(u, r.destination) > 30)) return;
        r.planAt = r.elapsed + 0.45;
        r.destination = null;
        let best = -Infinity;
        const nearby = this.liveZone().enemies.filter(e => e.hp > 0 && !e.neutral &&
          !e.returning && dist(e, u) < 850);
        const closest = foes.reduce((a,b) => dist(a,u) <= dist(b,u) ? a : b);
        const away = Math.atan2(u.y - closest.y, u.x - closest.x);
        // Enemy regroup destinations lead to monster packs. Use the same
        // collision and route solver but score exits by separation instead.
        for (const reach of [360, 180, 80]) {
          for (let i = 0; i < 12; i++) {
            const angle = away + i * Math.PI / 6;
            const p = { x: u.x + reach * Math.cos(angle), y: u.y + reach * Math.sin(angle) };
            if (this.blocked(p.x,p.y) || this.barricadeCrossing(u,p) ||
                this.companionAreaDanger(u,p,undefined,warnings.footprints)) continue;
            let clearance = 700, exposure = 0;
            for (const e of nearby) {
              const d = dist(p,e);
              clearance = Math.min(clearance, d + (e.aggro ? 0 : 100));
              exposure += Math.max(0, 240 - d);
            }
            const score = clearance - exposure - 0.2 * dist(p, r.healer) -
              (this.clearSegment(u,p) ? 0 : 250);
            if (score > best) { best = score; r.destination = p; }
          }
          if (r.destination && this.clearSegment(u,r.destination)) break;
        }
      }
      withdrawRescuer(u, living, warnings, dt) {
        const r = this.heroRescue;
        if (u.order || this.concussionActive(u)) return;
        const patient = (u.type === 'archer' || u.type === 'pet') &&
          this.selectCompanionHealTarget(living, false, true, u);
        const healed = patient && this.castCompanionHeal(u, patient);
        const pursuer = r.pursuers.find(e => !e.returning && dist(e,u) < 250 && this.line(u,e));
        if (pursuer && !healed) {
          if (!this.companyRanged(u) && u.hp <= u.maxHp * 0.5) this.frontlineDefense(u,pursuer);
          else if (u.type === 'archer' && !u.charmOrigin) this.companionCoveringShot(u,pursuer);
        }
        if (this.masonRooted(u) || this._companionCharges?.has(u.id)) return;
        if (this.rangedWarningResponse(u,living,dt,warnings.footprints,warnings.casters)) return;
        const lead = u === r.leader;
        const target = lead ? r.destination : r.leader;
        if (!target) return;
        const speed = this.meleeStepSpeed(u);
        // Leave room for the healer to catch up without teleporting the party.
        const pace = lead && dist(u,r.healer) > 100 ? 0.7 : 1;
        this.follow(u, target, speed * pace, dt, lead ? 12 : u === r.healer ? 45 : 75);
      }
      settleHeroRescue(dt) {
        if (!this.refreshRescuePair()) return;
        const r = this.heroRescue, cfg = R.companionJudgment.rescue;
        const {leader, healer} = r;
        r.elapsed += dt;
        const secure = !leader.keeperHeld && !leader.deathRollHeld &&
          !healer.keeperHeld && !healer.deathRollHeld &&
          !this.rescueThreats().length && dist(leader,healer) <= cfg.rendezvous &&
          this.line(leader,healer) && !this.concussionActive(healer) && !this.mageSilenceActive(healer) &&
          leader.hpTarget !== 0 && healer.hpTarget !== 0;
        r.safe = secure ? r.safe + dt : 0;
        if (r.safe + 1e-9 >= cfg.safeSeconds) {
          delete this.heroRescue;
          this.clearControl(this.hero);
          this.hero.hp = this.hero.maxHp * cfg.hpFraction;
          this.hero.order = null;
          this.notice('Your companions rescued you.', 4, '', 'feedback',
            { textEs: 'Tus compañeros te han rescatado.' });
          this.event('heroRescued', { leader: leader.id, healer: healer.id });
        } else if (r.elapsed + 1e-9 >= cfg.deadline) {
          delete this.heroRescue;
          this.die(r.cause);
        }
      }
      updateParty(dt, performanceMark = null) {
        // Collect fallback candidates in the existing threat scan, once per tick.
        const mortalTargets = [];
        this.updateCompanionHeroGuidance();
        performanceMark?.('partyGuidanceEnd');
        const z = this.zone(),
          living = this.activeLivingParty(),
          warnings = { footprints: [], solid: [] },
          context = this.syncSquadDoctrine(mortalTargets, warnings),
          { footprints, casters } = warnings,
          claimed = new Set(),
          idleHealRecovery = this.alliedHealCooldownRecoveryMultiplier(),
          // A working, reserved or forged Charmed unit cannot exploit the
          // idle Heal clock; only authenticated active ranged healers qualify.
          idleCharmHealers = idleHealRecovery > 1
            ? new Set(this.healCompanionCasters().filter((u) => !!u.charmOrigin)) : null;
        // Both manual selection and automatic bow releases update heroTarget.
        // Resolve once per squad update, only among existing legal threats.
        // Do not change doctrine, pull idle enemies or redirect committed casts.
        const rallyTarget = this.hero.class === 'ranger' && this.s.heroTarget &&
          living.some(u => this.rangerRallyActive(u))
          ? context.threats.find(e => e.id === this.s.heroTarget && e.hpTarget !== 0 &&
              !this.attackResetProtected(e))
          : null;
        const returningLabor = this._gatherRecallResume;
        if (returningLabor && (!this.s.recallActive || returningLabor.zone !== this.zoneId))
          this._gatherRecallResume = null;
        else if (returningLabor && !this.recallInProgress()) {
          // Formation arrival never cancels a timed Recall, including one
          // which interrupted active gathering.
          this._gatherRecallResume = null;
        }
        // Pending casts cannot survive removal, a zone change, death or benching.
        for (const [id, cast] of this._companionCharges || []) {
          if (
            cast.zone !== this.zoneId ||
            !this.s.party.includes(cast.unit) ||
            cast.unit.hp <= 0 ||
            cast.unit.active === false
          ) {
            this._companionCharges.delete(id);
            this.clearPartyCharge(cast.unit);
          }
        }
        // Target intent is transient: active selection, not proximity or party size.
        this._tacticalPartyTargets = new Map();
        this.assignInterceptors(living, context.threats);
        for (const u of living)
          if (
            context.engaged &&
            u.type === 'soldier' && !u.charmOrigin &&
            u.hp <= u.maxHp * 0.5
          ) this.soldierGuard(u);
        // Recall is a standing defensive order. Reaching formation never
        // silently authorizes companions to re-enter the previous fight.
        const midline = this.hero.class === 'rogue',
          fieldRadius = midline && context.engaged
            ? this.rogueMusicFields().reduce((n, f) => Math.min(n, f.radius), R.rogueFormation.pursuit)
            : 0;
        const screen = (u, targets) => {
          const local = midline ? this.rogueScreenTargets(u, targets, fieldRadius) : targets;
          return u.type === 'soldier' || (midline && !this.companyRanged(u))
            ? this.soldierScreenTarget(u, local, living, claimed)
            : crowdTarget(u, local);
        };
        const crowdTarget = (u, targets) =>
          targets
            .filter((e) => dist(u, e) < 620)
            .sort(
              (a, b) =>
                (claimed.has(a.id) ? 1 : 0) - (claimed.has(b.id) ? 1 : 0) ||
                dist(a, this.hero) - dist(b, this.hero) ||
                dist(a, u) - dist(b, u),
            )[0] || null;
        for (const p of this.s.hazards)
          if (p.persistent && p.kind === 'circle' && p.life > 0 && !p.anonymousCast &&
              p.total >= R.companionJudgment.rangedReactionSeconds)
            footprints.push({ shape: 'circle', x: p.x, y: p.y, radius: p.radius, source: p, cue: p });
        if (this.heroRescue) this.planRescueWithdrawal(warnings);
        performanceMark?.('partySetupEnd');
        for (const u of living) {
          const recovery = this.cooldownRecoveryElapsed(u, dt);
          const specialRecovery = this.cooldownRecoveryElapsed(u, dt, false, true);
          const ordinary = this.cooldownRecoveryElapsed(u, dt, false, true, true);
          this.tickControl(u, dt);
          u.cd = this.controlTick(u, 'cd', u.cd, recovery,
            this.cooldownRecoveryElapsed(u, dt, false, false, true));
          for (const key of ['skill1Cd', 'skill2Cd', 'skill3Cd', 'skillNightCd', 'provokeCd', 'skillGlobalCd'])
            u[key] = this.controlTick(u, key, u[key], specialRecovery, ordinary, key !== 'skillGlobalCd');
          if (u.charmOrigin) {
            const factor = idleCharmHealers?.has(u) ? idleHealRecovery : 1;
            u.charmSupportCd = this.controlTick(u, 'charmSupportCd', u.charmSupportCd,
              specialRecovery * factor, ordinary * factor);
          }
          // Thornfang scatter overrides orders, doctrine and combat until
          // forced movement ends; then the unit resumes its normal assignment.
          if (u.deathRollHeld || u.keeperHeld || this.tacticalAdvanceScatter(u, dt)) {
            if (this._companionCharges?.has(u.id)) {
              this._companionCharges.delete(u.id);
              this.clearPartyCharge(u);
            }
            continue;
          }
          if (this.heroRescue) {
            this.withdrawRescuer(u, living, warnings, dt);
            continue;
          }
          if (this.concussionActive(u)) {
            // No steering or order changes during Concussion.
            // Reserve a basic only against a viable foe. Skills get a control-only fallback.
            if (!this.peace && !this.townBlocksOffense(u) && !u.order &&
                !this._companionCharges?.has(u.id)) {
              let found = false, fallback = null;
              const reach = this.companionCombatReach(u);
              for (const foe of z.enemies) {
                if (!(foe.hp > 0 && foe.aggro && !foe.neutral && !foe.returning &&
                    dist(u, foe) <= reach && this.line(u, foe))) continue;
                if (foe.hpTarget === 0) {
                  if (!this.s.recallActive && !fallback && this.tacticalDirectTargetable(foe, true) &&
                      dist(u, foe) <= this.companionControlReach(u)) fallback = foe;
                  continue;
                }
                if (!this.tacticalDirectTargetable(foe)) continue;
                found = true;
                if (!this.s.recallActive && this.companionCombatAction(u, foe)) break;
                if (this.companionReady(u, 'cd')) {
                  if (u.type === 'pet') this.petDefensiveCounter(u, foe);
                  else this.companionCoverAttack(u, foe, true);
                }
                break;
              }
              if (!found && fallback) this.companionTrySkill(u, fallback);
            }
            continue;
          }
          // Steering away from a warning outranks formation, even during
          // critical follow and Recall. Preserve control and committed casts.
          if ((footprints.length || casters || rangedEvasions.has(u)) && !this.peace &&
              !this._companionCharges?.has(u.id) && this.companyRanged(u) &&
              this.rangedWarningResponse(u, living, dt, footprints, casters)) continue;
          if (warnings.solid.length && u.charmOrigin && !u.order && this.companyRanged(u) &&
              !this.activeWard(u, 'maneuver') && warnings.solid.some(a =>
                dist(u, a) <= a.radius && this.line(a.source, u))) {
            const target = context.threats.find(e => dist(u, e) <= this.companionCombatReach(u) &&
              this.line(u, e));
            if (target && this.charmedCompanionSkill(u, target, true)) continue;
          }
          // Run the existing judgment early for critical wounds, so a cast or
          // job cannot hide danger. No independent recovery state or HP gate.
          if (this.companionWithdrawalMode(u)) {
            const threat =
              this.companionSurvivalThreats()
                .filter(
                  (e) =>
                    dist(u, e) <= e.r ||
                    dist(this.hero, e) <= e.r + R.companionJudgment.criticalFollowRadius,
                )
                .sort((a, b) => dist(u, a) - dist(u, b))[0]?.enemy ||
              (this.companionAreaDanger(u) ? { id: 'environment-danger', x: u.x, y: u.y } : null);
            if (threat) {
              if (this.companionCautiousCombat(u, threat, living, dt)) {
                if (u.order?.type === 'deposit') this.avoidDeliveryAfterThreat(u);
                continue;
              }
            } else {
              this.clearCompanionJudgment(u);
              this.clearPartyCharge(u);
            }
          }
          const pending = this._companionCharges?.get(u.id);
          if (pending) {
            const observation = this.partyChargeState(u);
            if (
              pending.unit !== u ||
              !observation ||
              observation.interrupted ||
              this.concussionActive(u)
            ) {
              this._companionCharges.delete(u.id);
              this.clearPartyCharge(u);
              continue;
            }
            // Resolution belongs after enemy/projectile/trap damage in tick().
            // Hold the aim and position. A basic never restarts the charge.
            if (u.cd <= 0)
              this.companionPreparingBasic(u, z.enemies.find(e => e.id === pending.targetId));
            continue;
          }
          if (u.type === 'pet' && !this.canGatherTribute(u)) u.order = null;
          if (u.order?.type === 'build') {
            const b = z.buildings.find((b) => b.id === u.order.id);
            if (b && b.progress < 4) {
              if (dist(u, b) > 85)
                this.follow(
                  u,
                  b,
                  this.companionRallyMoveSpeed(u, 230) *
                    this.slowMovementFactor(u) *
                    this.mireBogMovementFactor(u) *
                    this.ashMovementFactor(u),
                  dt,
                  70,
                );
              else {
                b.progress = Math.min(4, b.progress + dt);
                if (b.progress >= 4) {
                  u.order = null;
                  this.say('Barracks construction complete.');
                  if (b.recoveryOnComplete) this.setBarracksRespawn(b.id);
                  this.event('construction', { id: b.id });
                  this.checkQuests();
                }
              }
            } else u.order = null;
            continue;
          }
          if (u.order?.type === 'upgrade') {
            const b = z.buildings.find((b) => b.id === u.order.id);
            if (b && b.progress >= 4 && !b.full && b.upgradePaid) {
              if (dist(u, b) > 85)
                this.follow(
                  u,
                  b,
                  this.companionRallyMoveSpeed(u, 230) *
                    this.slowMovementFactor(u) *
                    this.mireBogMovementFactor(u) *
                    this.ashMovementFactor(u),
                  dt,
                  70,
                );
              else {
                b.upgradeProgress = Math.min(4, (b.upgradeProgress || 0) + dt);
                if (b.upgradeProgress >= 4) {
                  b.full = true;
                  b.upgradeProgress = 4;
                  u.order = null;
                  this.say('Full barracks ready.');
                  this.event('barracksUpgrade', { id: b.id });
                }
              }
            } else u.order = null;
            continue;
          }
          if (u.order?.type === 'deposit') {
            const journey = (u.order.journey ||= {
                returning: false,
                points: [{ x: u.x, y: u.y }],
              }),
              last = journey.points.at(-1);
            if (last && dist(last, u) >= 20 && journey.points.length < 512)
              journey.points.push({ x: u.x, y: u.y });
          }
          if (this.gatheringUnit(u)) {
            const enemy = this.gatheringEncounter(u);
            if (enemy) {
              if (this.companionCautiousCombat(u, enemy, living, dt)) {
                if (u.order.type === 'deposit') this.avoidDeliveryAfterThreat(u);
              } else {
                this.engage(enemy);
                this._tacticalPartyTargets.set(u.id, enemy.id);
                this.companionFight(u, enemy, living, dt);
              }
              continue;
            }
            this.clearCompanionJudgment(u);
            if (this.returnFromDelivery(u, living, dt)) continue;
          }
          if (u.order?.type === 'gather') {
            this.gatheringCounterattack(u);
            const n = z.nodes.find((n) => n.id === u.order.id);
            if (n?.tribute && !this.tributeKnown(n)) {
              if (!u.order.scouting || !n.concealedTribute || !R.physicalScouting.includes(z.id)) {
                u.order =
                  u.carry > 1e-7 ? { type: 'deposit', id: n.id, group: n.resourceGroup } : null;
                continue;
              }
              if (dist(u, n) > R.highlandsTribute.searchRadius || !this.line(u, n)) {
                this.followCompanion(u, n, this.laborMoveSpeed(u), dt, 30, false);
                continue;
              }
              this.locateTribute(n);
            }
            if (u.order?.scouting) delete u.order.scouting;
            if (n && n.amount > 0 && (!n.mini || this.peace || this.miniCleared(n.mini))) {
              if (dist(u, n) > 60)
                this.followCompanion(
                  u,
                  n,
                  this.companionRallyMoveSpeed(u, 230) *
                    this.slowMovementFactor(u) *
                    this.mireBogMovementFactor(u) *
                    this.ashMovementFactor(u),
                  dt,
                  45,
                  false,
                );
              else {
                const amount = Math.min(
                  n.amount,
                  R.gatheringTravel.harvestPerSecond * dt,
                  Math.max(0, this.gatheringCapacity() - u.carry),
                );
                n.amount = Math.max(0, n.amount - amount);
                u.carry += amount;
                this.s.gathered[this.definition().id] =
                  (this.s.gathered[this.definition().id] || 0) + amount;
              }
              if (this.s.gatheringTarget?.id === n.id && n.amount <= 0)
                this.s.gatheringTarget = null;
              if (u.carry >= this.gatheringCapacity() - 1e-7 || n.amount <= 0)
                u.order = { type: 'deposit', id: n.id, group: n.resourceGroup };
            } else
              u.order =
                u.carry > 1e-7 ? { type: 'deposit', id: u.order.id, group: u.order.group } : null;
            continue;
          }
          if (u.order?.type === 'deposit') {
            this.gatheringCounterattack(u);
            const journey = u.order.journey;
            const deposit = this.depositSite(u, true);
            if (!deposit) {
              // Planning is still in progress, not an unreachable destination.
              // Do not disrupt the worker with a premature regroup order.
              if (!depositPlans.has(u)) this.laborRegroup(u, living, dt);
              continue;
            }
            if (dist(u, deposit) > 130)
              this.followCompanion(u, deposit, this.laborMoveSpeed(u), dt, 110);
            else {
              this.depositTributeCargo([u]);
              const source = z.nodes.find((n) => n.id === u.order.id && n.amount > 0);
              u.order = source
                ? {
                    ...u.order,
                    type: 'gather',
                    journey: { returning: true, points: journey.points.slice().reverse() },
                  }
                : null;
              depositTrips.delete(u);
              this.clearCompanionTravel(u);
            }
            continue;
          }
          if (u.order) u.order = null;
          if (this.peace || this.s.recallActive || this.townBlocksOffense(u)) {
            // Recall is a defensive escort posture: no target acquisition,
            // pursuit or active skills. A nearby attacking enemy may be
            // counterattacked from the companion's *current* position only.
            if (this.s.recallActive) this.followRecalledCompanion(u, living, dt);
            else this.followPartyMember(u, living, dt);
            if (this.s.recallActive && !this.peace && !this.townBlocksOffense(u) && u.cd <= 0) {
              const reach = this.companionCombatReach(u);
              const pursuer = z.enemies
                .filter(
                  (e) =>
                    e.hp > 0 && e.hpTarget !== 0 &&
                    e.aggro &&
                    !e.neutral &&
                    !e.returning &&
                    dist(e, u) <= reach &&
                    dist(e, this.hero) <= 350 &&
                    this.tacticalDirectTargetable(e) && this.line(u, e),
                )
                .sort((a, b) => dist(a, u) - dist(b, u) || this.idOrder(a, b))[0];
              if (pursuer && !this.tripleShotPending(u)) {
                // Pet defensive basic keeps pet range and effects; never Soldier fallback.
                if (u.type === 'pet') {
                  this.petDefensiveCounter(u, pursuer);
                  continue;
                }
                u.cd = this.companionBasicInterval(u) / this.companionRallyAttackSpeed(u);
                const criticalReceipt = this.troopCriticalRelease(u, 'basic');
                if (u.type === 'archer') {
                  const d = Math.max(1, dist(u, pursuer));
                  this.queueFriendlyProjectile(u, {
                    id: 'projectile-' + this.s.nextId++,
                    x: u.x,
                    y: u.y,
                    dx: (pursuer.x - u.x) / d,
                    dy: (pursuer.y - u.y) / d,
                    target: pursuer.id,
                    damage: this.troopCriticalDamage(criticalReceipt, this.companionBasicAttackDamage(u)),
                    source: u.id,
                    ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
                    ...this.charmedProjectileFlight(u),
                  });
                  if (this.s.mode === 'developer')
                    this.developerCompanionTrackProjectile(u, 'Basic attack', this.s.projectiles.at(-1));
                } else if (this.companionMeleeBasicDamage(u, pursuer, criticalReceipt))
                  this.event('melee', {
                    actor: 'companion',
                    role: 'soldier',
                    source: u.id,
                    weapon: u.charmOrigin ? 'claw' : 'sword',
                    x: pursuer.x,
                    y: pursuer.y,
                    target: pursuer.id,
                  });
              }
            }
            continue;
          }
          const melee = !this.companyRanged(u);
          let e = this._intercepts.get(u);
          if (e && (e.hp <= 0 || e.hpTarget === 0 || e.neutral || e.returning)) e = null;
          if (!e && rallyTarget && this.rangerRallyActive(u)) e = rallyTarget;
          if (!e && context.engaged) {
            if (context.boss) {
              if (this.s.squadDoctrine === 'focus') e = context.bossEnemy;
              else {
                // ADDS: completely ignore boss damage while living adds need
                // clearing, then attack the boss until fresh adds appear.
                // Include this boss's summons even before they approach the hero;
                // also screen unrelated active attackers pressuring the party.
                // An explicit BOSS order above always overrides this policy.
                const adds = [
                  ...new Map(
                    [
                      ...context.threats.filter((x) => x.type !== 'boss'),
                      ...z.enemies.filter(
                        (x) =>
                          x.hp > 0 &&
                          x.summon &&
                          x.owner === context.bossEnemy.id &&
                          !x.neutral &&
                          this.tacticalDirectTargetable(x) &&
                          !x.returning,
                      ),
                    ].map((x) => [x.id, x]),
                  ).values(),
                ];
                if (adds.length) {
                  e =
                    screen(u, adds) ||
                    adds
                      .slice()
                      .sort(
                        (a, b) =>
                          (claimed.has(a.id) ? 1 : 0) - (claimed.has(b.id) ? 1 : 0) ||
                          dist(a, this.hero) - dist(b, this.hero) ||
                          dist(a, u) - dist(b, u),
                      )[0];
                } else e = context.bossEnemy;
              }
            } else if (this.s.squadDoctrine === 'focus') {
              e =
                context.threats.find((x) => x.id === this.s.heroTarget) ||
                context.threats
                  .slice()
                  .sort((a, b) => dist(a, this.hero) - dist(b, this.hero))[0] ||
                null;
            } else e = screen(u, context.threats);
          }
          // An earlier companion may have dealt the fatal hit this tick.
          if (e?.hpTarget === 0) {
            if (!mortalTargets.includes(e)) mortalTargets.push(e);
            e = context.threats.find(x => x.hpTarget !== 0 && x.hp > 0);
          }
          if (!this._intercepts.has(u) && mortalTargets.length && (!e || dist(u, e) > this.companionControlReach(u) ||
              !this.line(u, e)) && this.companionControlFallback(u, context.threats, mortalTargets))
            continue;
          if (!e && melee && (footprints.length || casters)) {
            const source = footprints.find(a => a.source?.aggro && this.companionAreaDanger(u,u,undefined,[a]))?.source ||
              casters?.find(c => c.aggro && dist(u,c) <= R.companionJudgment.anonymousCastDistance);
            if (source && this.meleeWarningResponse(u,source,dt,warnings)) continue;
          }
          if (!e) {
            meleeEvasions.delete(u);
            this.clearCompanionJudgment(u);
            this.followPartyMember(u, living, dt);
            continue;
          }
          if (melee) {
            if (this.meleeHold(u,e,living,dt,warnings,context.threats)) {
              claimed.add(e.id);
              continue;
            }
          } else if (this.companionCautiousCombat(u, e, living, dt)) continue;
          claimed.add(e.id);
          // Only ordinary field screening may borrow another engaged target.
          const flexible = !context.boss && this.s.squadDoctrine === 'guard' &&
            !(rallyTarget && this.rangerRallyActive(u));
          this.companionFight(u, e, living, dt, flexible ? context.threats : null);
        }
        performanceMark?.('partyUnitsEnd');
        const finishRecruit = (b) => {
          if (b.queue > 0) {
            b.queue = Math.max(0, b.queue - dt);
            if (b.queue === 0) {
              const p = this.safe(b.x + 50, b.y + 50),
                type = b.queueType == null ? 'soldier' : b.queueType,
                u = this.unit(type, p.x, p.y);
              u.active = this.activeParty().length < this.barracksFieldCap(b);
              this.s.party.push(u);
              b.queueType = null;
            }
          }
        };
        for (const b of z.buildings) finishRecruit(b);
        performanceMark?.('partyBookkeepingEnd');
      }
    }
    for (const name of Object.getOwnPropertyNames(Party.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(Party.prototype, name),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeParty = api;
})(typeof window !== 'undefined' ? window : globalThis);
