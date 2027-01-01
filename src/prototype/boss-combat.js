/* Boss attack selection, sequences, geometry, summons and attack resolution. Shared with captain/night attacks where the existing rules reuse these primitives. */
(function (root) {
  'use strict';
  function install(Campaign, { R }) {
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const originalRogueMove = Campaign.prototype.tacticalResolveRogueMove;
    const mobility = new WeakMap(),
      returns = new WeakMap(),
      // Hybrid ranged defense never changes saved actor fields or Rogue cadence.
      hybridSpacing = new WeakMap(),
      leaderAuraFrames = new WeakMap();
    const noLeaderAura = Object.freeze({ pursuitPercent: 0, criticalChancePoints: 0, basicFrequencyPercent: 0, powerPercent: 0 });
    class BossCombat {
      fieldBossOpenDirections(point, needed = R.fieldBossMobility.directions) {
        const cfg = R.fieldBossMobility;
        let open = 0;
        for (let j = 0; j < cfg.directions; j++) {
          const a = (j * Math.PI * 2) / cfg.directions;
          if (
            this.clearSegment(
              point,
              {
                x: point.x + Math.cos(a) * cfg.roomRadius,
                y: point.y + Math.sin(a) * cfg.roomRadius,
              },
              cfg.bodyRadius,
            )
          )
            if (++open >= needed) break;
        }
        return open;
      }
      fieldBossRecoveryPoint(e) {
        const cfg = R.fieldBossMobility,
          home = e.home || e;
        for (const radius of cfg.recoveryRings)
          for (let j = 0; j < (radius ? cfg.directions : 1); j++) {
            const a = (j * Math.PI * 2) / cfg.directions,
              p = { x: home.x + Math.cos(a) * radius, y: home.y + Math.sin(a) * radius };
            if (
              this.blocked(p.x, p.y, this.zoneId, cfg.bodyRadius) ||
              this.fieldBossOpenDirections(p, cfg.recoveryDirections) < cfg.recoveryDirections
            )
              continue;
            if (
              this.zone().npcs.some(
                (n) =>
                  ['rest', 'shop', 'transport', 'teacher'].includes(n.kind) &&
                  dist(n, p) < cfg.serviceClearance,
              )
            )
              continue;
            if (
              [this.hero, ...this.activeLivingParty()].some(
                (u) => u.hp > 0 && dist(u, p) < cfg.landingClearance,
              )
            )
              continue;
            if (
              this.zone().enemies.some(
                (u) =>
                  u !== e && u.hp > 0 && dist(u, p) < cfg.bodyRadius + this.actorRadius(u) + 20,
              )
            )
              continue;
            return p;
          }
        return null;
      }
      // Try straight walking lanes only. Two probes per tick at most, with
      // the nearest ring first. No new route search or scan of the map.
      fieldRelocationPoint(e, state) {
        const cfg = R.fieldBossMobility, post = this.tacticalDefenderPost(e),
          territory = this.tacticalDefenderTerritory(e);
        for (let n = 0; n < 2; n++) {
          const i = state.probe++, radius = cfg.relocationRings[Math.floor(i / cfg.directions)];
          if (!radius) return null;
          const j = i % cfg.directions;
          if (state.blocked & (1 << j)) continue;
          const angle = state.angle + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 2 * Math.PI / cfg.directions,
            p = { x: state.x + radius * Math.cos(angle), y: state.y + radius * Math.sin(angle) };
          // A blocked ray cannot reach a farther ring by walking straight.
          if (dist(post, p) > territory || !this.clearSegment(e, p)) {
            state.blocked |= 1 << j;
            continue;
          }
          if (this.fieldBossOpenDirections(p, cfg.minimumDirections) >= cfg.minimumDirections)
            return p;
        }
        return null;
      }
      // Called only on ordinary decision ticks, after actual attack selection.
      // Return true if local movement or the existing reset owns this tick.
      advanceFieldRecovery(e, target, dt, canFight, tempo) {
        if (this.isDungeon() || e.roomCaptain || e.summon ||
            !(e.fieldCaptain || (e.type === 'boss' && this.boss(e.family).kind === 'field')))
          return false;
        let state = mobility.get(e);
        if (canFight || !e.aggro || e.returning || e.neutral || e.hp <= 0 ||
            !(target?.hp > 0) || e.telegraph || e.motion || e.rangedAim || e.sequence?.length ||
            e.supportHeal || e.areaHeal || e.hybridSelfHeal || this.tacticalRogueRegroup(e)) {
          if (state) mobility.delete(e);
          return false;
        }
        // A fresh hold after the one-time cleanse is legitimate too.
        if (this.shadowPinned(e) || this.isAbducted(e) || this.concussionActive(e) ||
            e.slow > 0 || e.dizzy > 0 || this.mageSilenceActive(e) || this.rogueEnemySilenced(e)) {
          e.noProgress = 0;
          if (state) mobility.delete(e);
          return false;
        }
        const cfg = R.fieldBossMobility;
        // Skipped frames include native casts, forced holds and scripted travel.
        if (!state || state.zone !== this.zoneId || this.s.time - state.lastTick > dt + 1e-6) {
          state = { zone: this.zoneId, x: e.x, y: e.y, elapsed: 0, idle: 0 };
          mobility.set(e, state);
        }
        state.lastTick = this.s.time;
        state.elapsed += dt;
        if (!state.relocating) {
          if (state.elapsed + 1e-8 < cfg.sampleSeconds) return false;
          const progress = dist(e, state) >= cfg.minimumProgress;
          if (progress) state.open = null;
          state.idle = progress ? 0 : state.idle + state.elapsed;
          state.elapsed = 0;
          state.x = e.x;
          state.y = e.y;
          if (state.idle + 1e-8 < cfg.confinedSeconds) return false;
          // Only a stationary, non-retaliating leader needs the terrain test.
          // In open ground keep the independent three-second pursuit threshold.
          if (state.open == null)
            state.open = this.fieldBossOpenDirections(e, cfg.minimumDirections) >= cfg.minimumDirections;
          if (state.open && state.idle + 1e-8 < cfg.stallSeconds) return false;
          state.relocating = true;
          state.angle = Math.atan2(target.y - e.y, target.x - e.x);
          state.probe = state.blocked = 0;
          state.check = cfg.sampleSeconds;
          e.noProgress = 0;
          e.path = [];
          this.clearControl(e);
          this._shadowPins?.delete(e);
          this._threads?.delete(e);
          this.cleanseConcussion(e);
          return true;
        }
        if (!state.point && state.blocked !== (1 << cfg.directions) - 1 &&
            state.probe < cfg.directions * cfg.relocationRings.length)
          state.point = this.fieldRelocationPoint(e, state);
        if (state.point) {
          const speed = this.enemyPursuitSpeed(e) *
            this.mountedMovementFactor(e) * (e.captainPhaseMove || 1) * tempo;
          this.move(e, state.point, speed, dt);
          const reached = dist(e, state.point) < 1;
          if (reached || (!state.open && state.elapsed + 1e-8 >= state.check)) {
            state.check += cfg.sampleSeconds;
            if (this.fieldBossOpenDirections(e, cfg.minimumDirections) >= cfg.minimumDirections) {
              mobility.delete(e);
              return true;
            }
            if (reached) state.point = null;
          }
        }
        if (state.elapsed + 1e-8 >= cfg.relocationSeconds) {
          const point = this.fieldBossRecoveryPoint(e);
          mobility.delete(e);
          if (point) this.disengage(e, dt, point);
        }
        return true;
      }
      beginFieldBossReturn(e, point) {
        returns.set(e, {
          zone: this.zoneId,
          point: { ...point },
          remaining: R.fieldBossMobility.returnSeconds,
        });
        e.aggro = false;
        this.notice(e.name + ' withdraws to open ground.', 3, '', 'feedback');
      }
      fieldBossReturning(e) {
        return returns.get(e)?.zone === this.zoneId;
      }
      advanceFieldBossReturn(e, dt) {
        const state = returns.get(e);
        if (!state) return null;
        if (state.zone !== this.zoneId || e.hp <= 0) {
          returns.delete(e);
          return null;
        }
        state.remaining -= dt;
        if (state.remaining > 0) return { waiting: true };
        const landing = this.fieldBossRecoveryPoint(e);
        if (!landing) {
          state.remaining = R.fieldBossMobility.sampleSeconds;
          return { waiting: true };
        }
        state.point = landing;
        returns.delete(e);
        delete e.thornReturn;
        delete e.cinderReturn;
        delete e.cinderDestination;
        this.releasePatrolResume(e);
        // Roaming captives and their existing living escorts return with the
        // encounter. No new units, revival or quest-state change.
        const captive =
          this.thornPatroller(e) && this.thornCaptiveFollowing()
            ? this.thornCaptive()
            : this.cinderPatroller(e) && this.veraHeld()
              ? this.veraCaptive()
              : null;
        if (captive) {
          Object.assign(captive, this.safe(state.point.x - 65, state.point.y + 45));
          delete captive.path;
          captive.routeAge = 0;
        }
        if (this.cinderPatroller(e))
          for (const [i, u] of this.zone()
            .enemies.filter((u) => u.veraEscort && u.hp > 0)
            .entries()) {
            Object.assign(u, this.safe(state.point.x + (i ? 90 : -90), state.point.y + 85));
            delete u.path;
            u.routeAge = 0;
          }
        delete e.path;
        e.routeAge = 0;
        return { point: state.point };
      }
      // Each role is explicitly checked: species/name collisions cannot grant a trait.
      snapshotBossIncomingFactor(e) {
        if (!e || !e.aggro || e.hp <= 0 || e.returning || e.neutral) return 1;
        const p = R.snapshotPassives,
          form = e.form === 'true' ? 'true' : 'normal',
          near = (u, radius) => dist(u, e) <= radius,
          owned = (species, radius) =>
            this.zone().enemies.filter(
              (u) =>
                u.hp > 0 &&
                u.aggro &&
                !u.returning &&
                !u.neutral &&
                u.summon &&
                u.owner === e.id &&
                u.species === species &&
                near(u, radius),
            ).length;
        if (e.type === 'boss') {
          if (e.family === 'ridge')
            return (
              1 -
              p.ridge.baseline[form] -
              Math.min(p.ridge.maxArchers, owned('archer', p.ridge.radius)) *
                p.ridge.perArcher[form]
            );
          if (e.family === 'mine' && !(e.open > 0)) return 1 - p.mine.shellReduction[form];
          if (e.family === 'warlord')
            return (
              1 -
              p.warlord.baseline[form] -
              Math.min(p.warlord.maxOrcs, owned('orc', p.warlord.radius)) * p.warlord.perOrc[form]
            );
          if (e.family === 'abyss')
            return (
              1 -
              (e.passiveAerialUntil > this.s.time
                ? p.abyss.reduction[form]
                : p.abyss.baseline[form])
            );
          if (e.family === 'citadel') {
            const formed =
              e.dressUntil > this.s.time &&
              this.zone().enemies.some(
                (u) =>
                  u !== e &&
                  u.hp > 0 &&
                  !u.neutral &&
                  u.species === 'crownguard' &&
                  near(u, p.citadel.radius),
              );
            return 1 - (formed ? p.citadel.reduction[form] : p.citadel.baseline[form]);
          }
          if (e.family === 'darklord' && e.passiveVeteranUntil > this.s.time)
            return 1 - p.darklord.reduction[form];
        }
        if (e.roomCaptain && e.captainProfile === 'supply-highlands') {
          const cfg = p.captains['supply-highlands'],
            hasGuard = this.zone().enemies.some(
              (u) =>
                u !== e &&
                u.hp > 0 &&
                !u.neutral &&
                !u.returning &&
                u.roomGuard &&
                near(u, cfg.guardRadius),
            );
          return 1 - cfg.baseline - (hasGuard ? cfg.selfReduction : 0);
        }
        if (
          e.fieldCaptain &&
          e.captainProfile === 'frontier-overseer' &&
          e.passiveViolationUntil > this.s.time
        )
          return (
            1 -
            Math.min(p.captains['frontier-overseer'].maxStacks, e.passiveViolationStacks || 0) *
              p.captains['frontier-overseer'].perHitReduction
          );
        return 1;
      }
      snapshotPassiveOutgoingFactor(source) {
        if (!source || source.hp <= 0 || !source.aggro || source.returning || source.neutral)
          return 1;
        const p = R.snapshotPassives;
        if (source.summon && source.species === 'orc') {
          const owner = this.zone().enemies.find(
            (e) =>
              e.id === source.owner &&
              e.type === 'boss' &&
              e.family === 'warlord' &&
              e.hp > 0 &&
              e.aggro &&
              !e.returning &&
              !e.neutral &&
              dist(source, e) <= p.warlord.radius,
          );
          if (owner) return 1 + p.warlord.orcDamage[owner.form === 'true' ? 'true' : 'normal'];
        }
        if (source.roomGuard) {
          const cfg = p.captains['supply-highlands'],
            captain = this.zone().enemies.find(
              (e) =>
                e.roomCaptain &&
                e.captainProfile === 'supply-highlands' &&
                e.hp > 0 &&
                e.aggro &&
                !e.returning &&
                !e.neutral &&
                dist(source, e) <= cfg.guardRadius,
            );
          if (captain) return 1 + cfg.guardDamage;
        }
        if (
          source.fieldCaptain &&
          source.captainProfile === 'frontier-overseer' &&
          source.passiveViolationUntil > this.s.time &&
          (source.passiveViolationStacks || 0) >= p.captains['frontier-overseer'].maxStacks
        )
          return 1 + p.captains['frontier-overseer'].maxStackDamage;
        return 1;
      }
      snapshotPassiveRecordHit(e, actualDamage, source) {
        if (!e || actualDamage <= 0 || e.hp <= 0 || !e.aggro || e.returning) return;
        const now = this.s.time,
          p = R.snapshotPassives;
        if (e.type === 'boss' && e.family === 'darklord') {
          const cfg = p.darklord;
          if (e.passiveVeteranUntil > now || e.passiveVeteranReadyAt > now) return;
          const hits = (e.passiveVeteranHits || []).filter((h) => now - h.time <= cfg.window);
          hits.push({ time: now, source });
          e.passiveVeteranHits = hits;
          const unique = new Set(hits.map((h) => h.source)).size;
          if (
            hits.length >= cfg.triggerHits &&
            (this.activeLivingParty().length === 0 || unique >= 2)
          ) {
            e.passiveVeteranUntil = now + cfg.duration;
            e.passiveVeteranReadyAt = now + cfg.cooldown;
            e.passiveVeteranHits = [];
            this.say('The Dark Lord reads the party\u2019s attack pattern.');
          }
        }
        if (e.fieldCaptain && e.captainProfile === 'frontier-overseer') {
          const cfg = p.captains['frontier-overseer'],
            active = (e.passiveViolationUntil || 0) > now;
          e.passiveViolationStacks = Math.min(
            cfg.maxStacks,
            (active ? e.passiveViolationStacks || 0 : 0) + 1,
          );
          e.passiveViolationUntil = now + cfg.duration;
        }
      }
      snapshotPassiveCoreRelock(e) {
        if (
          !e ||
          e.type !== 'boss' ||
          e.family !== 'mine' ||
          !e.aggro ||
          e.hp <= 0 ||
          e.returning ||
          (e.passiveRepairReadyAt || 0) > this.s.time
        )
          return;
        const cfg = R.snapshotPassives.mine,
          amount = Math.min(
            e.maxHp - this.targetHp(e),
            e.maxHp * cfg.repairFraction[e.form === 'true' ? 'true' : 'normal'],
          );
        if (amount <= 0) return;
        const restored = this.healHp(e, this.outgoingHeal(e, amount));
        e.passiveRepairReadyAt = this.s.time + cfg.repairCooldown;
        if (restored > 0) this.event('heal', {
          x: e.x,
          y: e.y,
          source: e.id,
          target: e.id,
          resource: 'health',
          amount: restored,
        });
      }
      snapshotPassiveRegen(dt) {
        if (this.peace || dt <= 0) return;
        const cfg = R.snapshotPassives.cindermaw;
        for (const e of this.zone().enemies) {
          if (
            e.type !== 'boss' ||
            e.family !== 'cindermaw' ||
            e.hp <= 0 ||
            !e.aggro ||
            e.returning ||
            e.neutral
          )
            continue;
          const allies = this.zone()
            .enemies.filter(
              (u) =>
                u !== e &&
                u.hp > 0 &&
                !u.neutral &&
                u.species === 'ashbeast' &&
                dist(u, e) <= cfg.radius,
            )
            .sort((a, b) => this.targetHp(a) / a.maxHp - this.targetHp(b) / b.maxHp);
          const form = e.form === 'true' ? 'true' : 'normal';
          if (this.targetHp(e) < e.maxHp * cfg.threshold) {
            const budget = e.maxHp * cfg.bossHealCap[form] - (e.passiveRegenTotal || 0),
              heal = Math.max(
                0,
                Math.min(
                  e.maxHp - this.targetHp(e),
                  e.maxHp * (allies.length ? cfg.bossRegen[form] : cfg.soloRegen[form]) * dt,
                  budget,
                ),
              );
            if (heal > 0) {
              this.healHp(e, this.outgoingHeal(e, heal));
              e.passiveRegenTotal = (e.passiveRegenTotal || 0) + heal;
            }
          }
          for (const ally of allies.slice(0, cfg.allyCap))
            if (this.targetHp(ally) < ally.maxHp)
              this.healHp(ally, this.outgoingHeal(e, ally.maxHp * cfg.allyRegen[form] * dt));
        }
      }
      abyssFlightLegs(e, target, sign = 1) {
        const dx = target.x - e.x,
          dy = target.y - e.y,
          len = Math.hypot(dx, dy),
          direction = len > 1e-7 ? { x: dx / len, y: dy / len } : { x: 1, y: 0 },
          perp = { x: -direction.y, y: direction.x },
          first = this.safe(
            e.x + dx * 0.33 + perp.x * sign * R.skillTiming.bank,
            e.y + dy * 0.33 + perp.y * sign * R.skillTiming.bank,
          ),
          second = this.safe(
            e.x + dx * 0.67 - perp.x * sign * R.skillTiming.bank,
            e.y + dy * 0.67 - perp.y * sign * R.skillTiming.bank,
          ),
          last = this.safe(target.x, target.y);
        // Never cut through walls to achieve an attractive pattern.
        return this.clearSegment(e, first, 15) &&
          this.clearSegment(first, second, 15) &&
          this.clearSegment(second, last, 15)
          ? [first, second, last]
          : [last];
      }
      tacticalResolveRogueMove(e, move) {
        if (e.family !== 'abyss' || e.type !== 'boss') return originalRogueMove.call(this, e, move);
        if (move.mobileRogueCast) {
          const victim =
            move.targetId === 'hero'
              ? this.hero
              : this.combatTargets(true).find((u) => u.id === move.targetId);
          if (!victim || victim.hp <= 0 || !this.line(e, victim)) return;
          if (!move.rogueSignature && dist(e, victim) > move.radius) return;
          // High Yo-Yo begins from the caster's new real position; Wingover
          // radiates from that position rather than the old warning center.
          move.angle = Math.atan2(victim.y - e.y, victim.x - e.x);
          if (move.rogueSignature && move.effect === 'scatter') {
            move.x = e.x;
            move.y = e.y;
          } else {
            move.x = victim.x;
            move.y = victim.y;
          }
        }
        if (!move.rogueSignature && move.style === 'dash') {
          const target =
            move.targetId === 'hero'
              ? this.hero
              : this.combatTargets(true).find((u) => u.id === move.targetId);
          if (!target || target.hp <= 0 || !this.line(e, target)) return;
          e.motion = {
            aerial: 'high-yo-yo',
            flightPath: this.abyssFlightLegs(e, move, 1),
            target: { x: move.x, y: move.y },
            hit: [],
            speed: R.skillTiming.flightSpeed,
            life: 5,
            rogueMove: true,
            rogueSignature: false,
            style: move.style,
            rogueAttack: move,
            recovery: move.recovery,
          };
          return;
        }
        if (move.rogueSignature && move.effect === 'scatter') {
          const origin = { x: e.x, y: e.y },
            side = this.safe(
              e.x + Math.cos(move.angle + Math.PI / 2) * R.skillTiming.bank,
              e.y + Math.sin(move.angle + Math.PI / 2) * R.skillTiming.bank,
            ),
            path =
              this.clearSegment(e, side, 15) && this.clearSegment(side, origin, 15)
                ? [side, origin]
                : [origin];
          e.motion = {
            aerial: 'wingover',
            flightPath: path,
            target: origin,
            hit: [],
            speed: R.skillTiming.flightSpeed,
            life: 4,
            rogueMove: true,
            rogueSignature: true,
            effect: move.effect,
            style: move.style,
            rogueAttack: move,
            recovery: move.recovery,
          };
          return;
        }
        return originalRogueMove.call(this, e, move);
      }

      clearEncounterState(e, units = [this.hero, ...this.s.party]) {
        delete e.masonNormalTurn;
        if (e.masonCallAt != null) {
          delete e.masonCallAt;
          delete this._masonCrew;
        }
        this._masonCrew?.delete(e);
        this.clearMageSuppression(e);
        mobility.delete(e);
        returns.delete(e);
        this.clearWeaken(e);
        this.clearRogueEnemyConditions(e);
        for (const u of units) {
          if (u.keeperHeld === e.id) delete u.keeperHeld;
          if (e.deathRoll?.victim === (u === units[0] ? 'hero' : u.id)) delete u.deathRollHeld;
        }
        e.telegraph = null;
        e.sequence = [];
        e.motion = null;
        e.rangedAim = null;
        // Enemy support healing is encounter-transient, never an enduring
        // restoration across leash resets, defeat, travel or save snapshots.
        delete e.supportHeal;
        delete e.supportHealCd;
        delete e.areaHeal;
        delete e.areaHealCd;
        for (const key of [
          'board',
          'dressUntil',
          'dressPost',
          'thornFightAnchor',
          'introHeroProvoked',
          'hookedVictim',
          'deathRoll',
          'ashCloud',
          'ashNextAt',
          'ledgerOpen',
          'ledgerMarkedId',
          'ledgerMarkUntil',
          'ledgerNextAt',
          'mireLowestHpRatio',
          'sabotageCd',
          'anastylosis',
          'anastylosisCd',
          'quotaTarget',
          // Recent Rogue-basic selection and anti-kite pursuit are encounter
          // decisions, not persistent enemy identity or save fields.
          'rogueBasicTurn',
          'pursuitBurstReadyAt',
          'strainHardeningStacks',
          'strainHardeningUntil',
          'emergencyStabilizationUsed',
          'emergencyStabilizationUntil',
          'tauntUntil',
          'weakenUntil',
          'weakenFraction',
          'fractureUntil',
          'fractureFraction',
          'mageFractures',
          'passiveAerialUntil',
          'passiveRepairReadyAt',
          'passiveVeteranUntil',
          'passiveVeteranReadyAt',
          'passiveVeteranHits',
          'passiveRegenTotal',
          'passiveViolationUntil',
          'passiveViolationStacks',
        ])
          delete e[key];
        if (e.quotaOvertime !== undefined) e.quotaOvertime = 0;
        if (e.type === 'boss') {
          e.trueEntourageSpawned = false;
          e.trueHalfSummonWave = false;
        }
        if (e.captain || e.roomCaptain) {
          e.captainPhase = false;
          e.captainPhaseMove = 1;
          e.captainAttackRate = 1;
          e.captainGuard = 0;
          e.captainReflect = 0;
          e.captainPursuit = 0;
          e.captainOvertimeCd = 0;
          e.captainOpeningSummon = false;
        }
      }
      cancelEncounter(e) {
        if (this._masonRoots && e.captainProfile === 'vale-mason')
          for (const u of [this.hero, ...this.s.party])
            if (this._masonRoots.get(u)?.source === e) this._masonRoots.delete(u);
        this.clearCinderResponses(e);
        this.clearEncounterState(e);
        for (const u of this.zone().enemies) {
          if (u.supportHeal?.source === e.id) delete u.supportHeal;
          if (u.areaHeal?.source === e.id) delete u.areaHeal;
        }
        if (e.family === 'citadel')
          for (const u of this.zone().enemies) if (u.dressPost?.owner === e.id) delete u.dressPost;
        this.s.projectiles = this.s.projectiles.filter((p) => p.sourceId !== e.id);
        this.s.hazards = this.s.hazards.filter((h) => h.source !== e.id && h.sourceId !== e.id);
        for (const u of this.zone().enemies)
          if (u.summon && u.owner === e.id) {
            u.hp = 0;
            u.aggro = false;
            this.clearEncounterState(u);
          }
        this.zone().enemies = this.zone().enemies.filter((u) => !(u.summon && u.owner === e.id));
      }
      clearEncounterUnits(units = [this.hero, ...this.s.party]) {
        for (const u of units)
          for (const key of [
            'keeperHeld',
            'deathRollHeld',
            'ashLastAt',
            'mireBogLastAt',
            'mireBogExposure',
          ])
            delete u[key];
      }

      rechargeOwnMud(dt) {
        if (this.peace || dt <= 0) return;
        for (const e of this.zone().enemies) {
          if (
            e.type !== 'boss' ||
            e.family !== 'mire' ||
            e.hp <= 0 ||
            !e.aggro ||
            e.returning ||
            e.neutral
          )
            continue;
          // Overlapping beds form one wet footprint, never multiple healing
          // streams. Clip the final interval to the longest live owned bed.
          let wetSeconds = 0;
          for (const h of this.s.hazards)
            if (
              h.family === 'mire' &&
              h.index === 2 &&
              h.kind === 'circle' &&
              h.sourceId === e.id &&
              h.life > 0 &&
              dist(e, h) < h.radius
            )
              wetSeconds = Math.max(wetSeconds, Math.min(dt, h.life));
          const rate = R.marchesPassives.groundwaterRecharge[e.form === 'true' ? 'true' : 'normal'];
          this.healHp(e, this.outgoingHeal(e, e.maxHp * rate * wetSeconds));
        }
      }

      recordMarchesDamage(e, actualDamage) {
        if (actualDamage <= 0 || e.hp <= 0) return;
        if (e.type === 'boss' && e.family === 'mire')
          e.mireLowestHpRatio = Math.min(e.mireLowestHpRatio ?? 1, e.hp / e.maxHp);
        if (e.roomCaptain && e.captainProfile === 'supply-march') {
          const p = R.marchesPassives.strainHardening,
            active = (e.strainHardeningUntil || 0) > this.s.time;
          e.strainHardeningStacks = Math.min(
            p.maxStacks,
            (active ? e.strainHardeningStacks || 0 : 0) + 1,
          );
          e.strainHardeningUntil = this.s.time + p.duration;
        }
        if (
          e.type === 'boss' &&
          e.family === 'archive' &&
          !e.emergencyStabilizationUsed &&
          this.targetHp(e) <= e.maxHp * R.marchesPassives.emergencyStabilization.threshold
        ) {
          const p = R.marchesPassives.emergencyStabilization[e.form === 'true' ? 'true' : 'normal'];
          e.emergencyStabilizationUsed = true;
          e.emergencyStabilizationUntil = this.s.time + p.duration;
          this.say(e.name + ' uses Emergency Stabilization.');
          this.event('captainPhase', { profile: 'archive', name: 'Emergency Stabilization' });
        }
      }

      advanceQueuedAttack(e) {
        const a = e.sequence?.shift() || null;
        if (a && e.family === 'darklord' && a.index === 0) {
          // A physical sidestep changes the origin of the NEXT warning.
          // Sync the impact cone and its warning center with the actual
          // actor position, not the first strike's stale snapshot.
          Object.assign(a, { x: e.x, y: e.y, fromX: e.x, fromY: e.y });
        }
        if (a?.tracking) {
          const target = a.targetId === 'shadow-step' ? a : this.combatTargets(true).find(
            (u) => (u === this.hero ? 'hero' : u.id) === a.targetId && u.hp > 0,
          );
          if (!target) {
            e.sequence = [];
            return null;
          }
          Object.assign(a, {
            x: target.x,
            y: target.y,
            fromX: e.x,
            fromY: e.y,
            angle: Math.atan2(target.y - e.y, target.x - e.x),
          });
        }
        if (a?.withdrawal) this.enemyWithdrawalCastPosition(e, a);
        return a;
      }
      ownedSummonMovementFactor(e) {
        if (!e.summon || e.species !== 'wolf') return 1;
        const owner = this.zone().enemies.find(
          (u) => u.id === e.owner && u.type === 'boss' && u.family === 'thorn' && u.hp > 0,
        );
        return owner
          ? R.greenwoodPassives.rapidDeployment[owner.form === 'true' ? 'true' : 'normal']
          : 1;
      }
      regularSlowDuration(e, a, seconds) {
        return (
          seconds *
          (e?.captainProfile === 'supply-vale' && a.captainSkill && !a.rogueMove
            ? R.greenwoodPassives.prolongedExposure[e.captainPhase ? 'phase' : 'normal']
            : 1)
        );
      }
      trueSummonPlan(e) {
        const authored = R.attacks[e.family]?.find((a) => a.kind === 'summon');
        return authored
          ? {
              species: authored.species,
              ranged: !!authored.ranged,
              attendant: !!authored.attendant,
            }
          : R.trueBossSummons.families[e.family];
      }
      bossOwnedSummons(e) {
        return this.zone().enemies.filter((u) => u.summon && u.owner === e.id && u.hp > 0);
      }
      bossSummonProfile(e) {
        const o = R.bossSummoning.overrides?.[e.family] || {};
        return {
          normalCap: o.normalCap || R.bossSummoning.normalCap,
          trueCap: o.trueCap || R.bossSummoning.trueCap,
          minions: o.minions || R.trueBossSummons.minions,
          captains: o.captains || R.trueBossSummons.captains,
        };
      }
      bossSummonCap(e) {
        const p = this.bossSummonProfile(e);
        return e.form === 'true' ? p.trueCap : p.normalCap;
      }
      summonName(species) {
        if (species === 'hatchling') return 'Abyss hatchling';
        return species === 'wolf'
          ? 'Den pup'
          : species === 'skeleton'
            ? 'Summoned skeleton'
            : species === 'archer'
              ? 'Ridge archer'
              : species === 'mireling'
                ? 'Brood mireling'
                : species === 'crownguard'
                  ? 'Black guard'
                  : species === 'wraith'
                    ? 'Drowned echo'
                    : species === 'ogre'
                      ? 'Stonebound ogre'
                      : species === 'orc'
                        ? 'Warband orc'
                        : species === 'ashbeast'
                          ? 'Ash broodling'
                          : 'Summoned ' + species;
      }
      summonCombatProfile(s, plan) {
        s.ranged = !!plan.ranged;
        if (!s.ranged) return;
        const profile = R.rangedProfiles[s.species];
        if (profile) Object.assign(s, profile, { ranged: true });
        else if (['archer', 'crownguard', 'wraith'].includes(s.species)) {
          s.shotRange = 280;
          s.shotSpeed = R.projectileFlight.ordinaryDefault.arrow;
          s.projectileStyle = s.species === 'wraith' ? 'spectral' : 'arrow';
        }
      }
      summonBossAdds(e, plan, cap) {
        if (!e || !plan || cap < 1) return 0;
        // TRUE composition may remove and replace actors at the same roster length.
        this.invalidateEnemyLeaderAuraFrame();
        const z = this.zone(),
          sc = R.summonScaling[this.regionIndex()],
          // Displayed rematch levels must not quietly inflate summoned
          // followers' HP or damage. Their original skill profile is fixed.
          summonLevel = e.level - (e.rematchTier || 0),
          baseHp =
            (this.s.phase === 'awakening' && this.isDungeon() ? 700 : 40 + summonLevel * 15) * sc.hp,
          baseDamage =
            (this.s.phase === 'awakening' && this.isDungeon() ? 30 : 5 + summonLevel) * sc.damage,
          spawnPoint = (slot) => {
            for (let n = 0; n < 24; n++) {
              const k = slot + n,
                a = (k * Math.PI) / 3,
                r = 125 + Math.floor(k / 6) * 55,
                candidate = this.safe(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r);
              if (
                dist(candidate, this.hero) < 75 ||
                z.enemies.some((u) => u.hp > 0 && u !== e && dist(candidate, u) < 38)
              )
                continue;
              return candidate;
            }
            return this.safe(e.x + 120, e.y + 120);
          };
        if (e.form !== 'true') {
          const owned = () => z.enemies.filter((u) => u.summon && u.owner === e.id && u.hp > 0),
            limit = Math.min(cap, this.bossSummonProfile(e).normalCap),
            nextCount = Math.min(limit, owned().length + (plan.attendant ? 3 : limit));
          let made = 0;
          for (let i = owned().length; i < nextCount; i++) {
            const p = spawnPoint(i),
              s = this.makeEnemy(
                {
                  species: plan.species,
                  name: plan.attendant ? 'Estate attendant' : this.summonName(plan.species),
                  icon: '👻',
                  level: summonLevel,
                  hp: Math.round(baseHp * (plan.normalHpScale || 1)),
                  damage: Math.round(baseDamage * (plan.normalDamageScale || 1)),
                  gold: 0,
                  xp: 0,
                },
                p,
              );
            s.summon = true;
            if (plan.attendant) {
              s.estateAttendant = true;
              s.visualScale = 0.78;
            }
            s.summonBalanceVersion = 1;
            s.owner = e.id;
            this.summonCombatProfile(s, plan);
            s.eliteNightBonus = { hp: e.maxHp / e.baseHp, damage: e.damage / e.baseDamage };
            s.maxHp = s.hp = s.baseHp * s.eliteNightBonus.hp;
            s.damage = s.baseDamage * s.eliteNightBonus.damage;
            z.enemies.push(s);
            made++;
            if (e.aggro) this.engage(s);
          }
          return made;
        }
        z.enemies = z.enemies.filter(
          (u) =>
            !(
              u.summon &&
              u.owner === e.id &&
              u.hp > 0 &&
              !['minion', 'captain'].includes(u.trueSummonRole)
            ),
        );
        const composition = this.bossSummonProfile(e),
          live = (role) =>
            z.enemies
              .filter((u) => u.summon && u.owner === e.id && u.hp > 0 && u.trueSummonRole === role)
              .sort((a, b) => this.idOrder(a, b));
        for (const u of live('minion').slice(composition.minions))
          z.enemies.splice(z.enemies.indexOf(u), 1);
        for (const u of live('captain').slice(composition.captains))
          z.enemies.splice(z.enemies.indexOf(u), 1);
        const owned = () => z.enemies.filter((u) => u.summon && u.owner === e.id && u.hp > 0);
        let made = 0;
        const spawnRole = (role) => {
          const p = spawnPoint(owned().length),
            captain = role === 'captain',
            hpScale = captain ? R.ringleaderScaling.hp : R.trueBossSummons.minionScaling.hp,
            damageScale = captain
              ? R.ringleaderScaling.damage
              : R.trueBossSummons.minionScaling.damage,
            hp = Math.round(baseHp * hpScale),
            damage = Math.round(baseDamage * damageScale),
            baseName = this.summonName(plan.species),
            s = this.makeEnemy(
              {
                species: plan.species,
                name: plan.attendant
                  ? captain
                    ? 'TRUE Estate attendant Ringleader'
                    : 'TRUE-bound Estate attendant'
                  : captain
                    ? 'TRUE ' + baseName + ' Ringleader'
                    : 'TRUE-bound ' + baseName,
                icon: '👻',
                form: captain ? 'ringleader' : 'normal',
                level: summonLevel,
                hp,
                damage,
                gold: 0,
                xp: 0,
              },
              p,
            );
          s.summon = true;
          s.summonBalanceVersion = 1;
          s.owner = e.id;
          this.summonCombatProfile(s, plan);
          s.trueSummon = true;
          if (plan.attendant) {
            s.estateAttendant = true;
            s.visualScale = captain ? 0.9 : 0.78;
          }
          s.trueSummonRole = role;
          s.pack = e.id + '-summons';
          if (captain) s.ringleaderHealthVersion = 3;
          s.eliteNightBonus = { hp: e.maxHp / e.baseHp, damage: e.damage / e.baseDamage };
          s.maxHp = s.hp = s.baseHp * s.eliteNightBonus.hp;
          s.damage = s.baseDamage * s.eliteNightBonus.damage;
          z.enemies.push(s);
          made++;
          if (e.aggro) this.engage(s);
          return true;
        };
        for (let i = live('minion').length; i < composition.minions; i++) spawnRole('minion');
        for (let i = live('captain').length; i < composition.captains; i++) spawnRole('captain');
        return made;
      }
      sentinelFormationOrders(e) {
        // Only select Dress Ranks when living soldiers can really take posts.
        // This is also the execution source, preventing AI/cast mismatches.
        const posts = [
          [-115, -70],
          [-115, 70],
          [115, -70],
          [115, 70],
        ];
        return this.zone()
          .enemies.filter(
            (u) =>
              u !== e && u.hp > 0 && u.species === 'crownguard' && !u.neutral && dist(u, e) < 390,
          )
          .sort((a, b) => dist(a, e) - dist(b, e))
          .slice(0, 4)
          .flatMap((unit, i) => {
            const [dx, dy] = posts[i];
            const post = this.safe(e.x + dx, e.y + dy);
            return dist(unit, post) <= 240 && this.clearSegment(unit, post) ? [{ unit, post }] : [];
          });
      }
      sentinelPatternPath(e) {
        const directions = [
          [1, 0],
          [1, 1],
          [-1, 1],
          [-1, -1],
          [1, -1],
        ];
        const origin = { x: e.x, y: e.y };
        for (const size of [R.skillTiming.patternSize, 120, 90, 65]) {
          const path = directions.map(([x, y]) => ({
            x: origin.x + x * size,
            y: origin.y + y * size,
          }));
          if (
            path.every(
              (p, i) =>
                !this.blocked(p.x, p.y, this.zoneId, 23) &&
                this.clearSegment(i ? path[i - 1] : origin, p),
            )
          )
            return path;
        }
        return [];
      }
      sentinelBoardPlan(e) {
        // Keep all sixteen tiles. A smaller court is the explicit confined-room
        // fallback; validate the whole square's enclosing footprint before warning.
        const points = this.connectedArenaPoints(e).sort(
          (a, b) => dist(a, e.home || e) - dist(b, e.home || e),
        );
        for (const size of [112, 96, 80, 64])
          for (const point of [e.home || e, ...points]) {
            const radius = size * 2 * Math.SQRT2 + R.arenaPlacement.margin;
            if (
              this.blocked(point.x, point.y, this.zoneId, radius) ||
              !points.some(
                (q) => dist(point, q) < R.arenaPlacement.step * 1.5 && this.clearSegment(point, q),
              )
            )
              continue;
            return { x: point.x, y: point.y, size };
          }
        return null;
      }
      sentinelBoardCells(e) {
        if (!e.board) return [];
        const pairs = [
          [0, 15],
          [3, 12],
          [5, 10],
          [6, 9],
          [1, 14],
          [4, 11],
          [2, 13],
          [7, 8],
        ];
        const active = pairs[e.board.beat % pairs.length];
        return Array.from({ length: 16 }, (_, i) => ({
          x: e.board.x + ((i % 4) - 1.5) * e.board.size,
          y: e.board.y + (Math.floor(i / 4) - 1.5) * e.board.size,
          size: e.board.size,
          selected: active.includes(i),
        }));
      }
      sentinelValidBoard(e, board, zone = this.zoneId) {
        return !!(
          zone === 'citadel' &&
          e.type === 'boss' &&
          e.family === 'citadel' &&
          e.hp > 0 &&
          board &&
          Number.isFinite(board.x) &&
          Number.isFinite(board.y) &&
          [112, 96, 80, 64].includes(board.size) &&
          Number.isFinite(board.timer) &&
          board.timer > 0 &&
          board.timer <= 1.9 &&
          Number.isInteger(board.beat) &&
          board.beat >= 0 &&
          board.beat < R.skillTiming.boardBeats &&
          ['warn', 'rest'].includes(board.phase) &&
          !this.blocked(
            board.x,
            board.y,
            zone,
            board.size * 2 * Math.SQRT2 + R.arenaPlacement.margin,
          )
        );
      }
      sentinelUpdateBoard(e, dt) {
        if (!e.board || e.hp <= 0 || !e.aggro || this.peace) return;
        const b = e.board;
        b.timer -= dt;
        if (b.timer > 0) return;
        if (b.phase === 'warn') {
          b.phase = 'rest';
          b.timer += R.skillTiming.boardRest;
          const hero = this.hero,
            zone = this.zoneId;
          for (const u of this.combatTargets()) {
            if (
              !this.sentinelBoardCells(e).some(
                (cell) =>
                  cell.selected &&
                  Math.abs(u.x - cell.x) <= cell.size / 2 &&
                  Math.abs(u.y - cell.y) <= cell.size / 2,
              )
            )
              continue;
            const landed = this.hitParty(
              u, this.worldBossEffect(b, this.weakenedEnemyDamage(e) * R.attacks.citadel[3].coefficient, 'damage'), 0, e.id,
              false, { shape: 'area', criticalExecution: b.criticalExecution },
            );
            if (
              this.hero !== hero ||
              this.zoneId !== zone ||
              this.s.challenge.pending ||
              this.s.challenge.gameOver
            )
              return;
            if (landed)
              this.enemyVfxResolvedContact?.(e, b, u, {
                ...R.attacks.citadel[3],
                kind: 'checkerboard',
                index: 3,
              });
          }
        } else {
          b.phase = 'warn';
          b.beat = (b.beat + 1) % R.skillTiming.boardBeats;
          b.timer += R.boardWarning;
        }
        b.timer = Math.max(0.05, b.timer);
      }
      // This filters the existing repertoire; no new attack, cooldown or
      // pursuit is created. Warnings remain full length and dodgeable.
      enemyWithdrawalPlan(e, plan, index) {
        if (
          !plan ||
          plan.charge ||
          plan.landing ||
          plan.advance ||
          plan.opening ||
          plan.combo ||
          plan.royalSidestep
        )
          return false;
        // These attacks commit the actor to holding/grappling a victim.
        if (e.type === 'boss' && ['mire', 'archive', 'darklord'].includes(e.family) && index === 0)
          return false;
        // Keep the bespoke moving arena/commandeering sequences under their
        // own owner. Protection and reinforcements remain useful during retreat.
        if (plan.cinderMechanic && !['protection', 'equalisation'].includes(plan.cinderMechanic))
          return false;
        return [
          'circle',
          'line',
          'cone',
          'sector',
          'ring',
          'volley',
          'summon',
          'canister',
          'formation',
          'checkerboard',
        ].includes(plan.kind);
      }
      enemyWithdrawalCastPosition(e, a = e.telegraph) {
        if (!a?.withdrawal) return;
        // Only actor-centered cues move with the actor. Ground marks and
        // target snapshots stay where the full warning put them; no homing.
        // Dreadmaw's withdrawal closure deliberately shares this recentering:
        // terrain may obstruct its gaps as he retreats. Do not restore the
        // original two-clear-exit placement here; this is his approved trick.
        // The warning and resolved closure both read this same shifted center.
        if (
          ['cone', 'sector', 'ring'].includes(a.kind) ||
          a.selfDefense ||
          a.nightSkill === 'drain'
        ) {
          a.x = e.x;
          a.y = e.y;
          a.fromX = e.x;
          a.fromY = e.y;
        }
      }
      enemyBackpedal(e, target, dt, territory, room = Infinity) {
        if (this.hawkRetreatLocked(e, 'backpedal')) return false;
        const gap = dist(e, target),
          range = this.enemyRangedRange(e);
        if (
          !this.enemyRanged(e) ||
          (e.hybrid && gap <= this.enemyHybridMeleeRange(e)) ||
          gap >= this.enemyBackpedalThreshold(e) ||
          !this.line(e, target)
        )
          return false;
        const away = {
          x: e.x + ((e.x - target.x) / Math.max(1, gap)) * Math.min(95, room),
          y: e.y + ((e.y - target.y) / Math.max(1, gap)) * Math.min(95, room),
        };
        if (dist(away, e.home) >= territory || !this.clearSegment(e, away)) return false;
        const before = { x: e.x, y: e.y };
        this.move(
          e,
          away,
          R.rangedEnemyCombat.retreatSpeed *
            this.mountedMovementFactor(e) *
            (e.form === 'ringleader' ? R.rangedEnemyCombat.ringleaderRetreatMultiplier : 1) *
            (e.slow > 0 || e.dizzy > 0 ? 0.5 : 1) *
            this.nightTempo(),
          dt,
        );
        if (dist(before, e) > 0.1) {
          this._hawkBackpedalAt ||= new WeakMap();
          this._hawkBackpedalAt.set(e, this.s.time);
        }
        return true;
      }
      // A hybrid keeps ranged defensive footwork AND a genuine melee stance.
      // Backstep briefly during melee basic recovery; never cancel a ready
      // strike, a committed aim or leader cast, or a Rogue regroup. A bounded, native
      // move preserves terrain collisions and the ordinary encounter leash.
      enemyHybridBackstep(e, target, dt, territory, room = Infinity) {
        if (
          !e?.hybrid || !this.enemyRanged(e) || !e.aggro ||
          e.hp <= 0 || e.neutral || e.returning || this.peace ||
          !target || target.hp <= 0 ||
          (e.telegraph && this.enemyBasicClock(e) === 'basicCd') || e.motion || e.rangedAim ||
          this.tacticalRogueRegroup(e) || this.hawkRetreatLocked(e, 'backpedal')
        ) return false;
        const key = target === this.hero ? 'hero' : target.id,
          now = this.s.time,
          gap = dist(e, target),
          switchRange = e.form === 'ringleader'
            ? R.rangedEnemyCombat.ringleaderHybridMeleeRange : R.balance.meleeBasicRange;
        let state = hybridSpacing.get(e);
        if (state?.targetId !== key) state = null;
        if (!(state?.remaining > 0)) {
          // Only during recovery and close pressure. A hybrid whose melee
          // basic is ready should commit, not perpetually refuse engagement.
          if (!(e[this.enemyBasicClock(e)] > 0) || gap > switchRange ||
              (state?.readyAt || 0) > now) return false;
          state = {
            targetId: key,
            remaining: R.rangedEnemyCombat.hybridBackstepSeconds,
            readyAt: now + R.rangedEnemyCombat.hybridBackstepCooldown,
          };
          hybridSpacing.set(e, state);
        }
        const away = {
          x: e.x + ((e.x - target.x) / Math.max(1, gap)) * Math.min(75, room),
          y: e.y + ((e.y - target.y) / Math.max(1, gap)) * Math.min(75, room),
        };
        if (dist(away, e.home || e) >= territory - 24 ||
            !this.clearSegment(e, away, 12)) {
          state.remaining = 0;
          return false;
        }
        const before = { x: e.x, y: e.y },
          moved = this.move(
            e, away,
            R.rangedEnemyCombat.retreatSpeed *
              this.mountedMovementFactor(e) *
              (e.form === 'ringleader'
                ? R.rangedEnemyCombat.ringleaderRetreatMultiplier : 1) *
              (e.slow > 0 || e.dizzy > 0 ? 0.5 : 1) *
              this.nightTempo(),
            dt,
          );
        state.remaining = Math.max(0, state.remaining - dt);
        if (!moved || dist(before, e) <= 0.1) {
          state.remaining = 0;
          return false;
        }
        return true;
      }
      enemyWithdrawalAction(e, target, bossTarget = target) {
        if (
          this.peace ||
          !e.aggro ||
          e.hp <= 0 ||
          e.returning ||
          e.telegraph ||
          e.motion ||
          e.rangedAim ||
          !target ||
          target.hp <= 0
        )
          return false;
        // The caller gives support healing/approach first refusal. Recovery
        // and normal skills still pay their native readiness costs.
        const gap = dist(e, target),
          visible = this.line(e, target);
        let skill = false;
        // Rogue Hush blocks NEW ordinary specials, including a Wraith's
        // withdrawal cast. Neither Silence stops the normal covering basic
        // selected below this block.
        if (!this.mageSilenceActive(e) && !this.rogueEnemySilenced(e) &&
            visible && (this.enemyBasicClock(e) === 'cd' || this.ordinaryReady(e, 'cd'))) {
          if (
            (e.captain || e.roomCaptain) &&
            gap < (this.captainProfile(e)?.specialRange || 420)
          )
            skill = this.startCaptainAttack(e, target, true, e.cd > 0);
          else if (
            e.type === 'boss' &&
            gap < R.bossCadence.specialRange
          )
            skill = this.startAttack(e, bossTarget, null, true, e.cd > 0);
          else if (
            e.nightOnly &&
            e.species === 'wraith' &&
            e.specialCd <= 0 &&
            gap < R.nightEnemyCombat.wraith.radius
          )
            skill = this.startNightSkill(e, target);
        }
        if (skill) {
          for (const a of [e.telegraph, ...(e.sequence || [])]) if (a) a.withdrawal = true;
          return true;
        }
        const ranged =
          this.enemyRanged(e) &&
          !(
            e.hybrid &&
            gap <= this.enemyHybridMeleeRange(e)
          );
        if (
          e[this.enemyBasicClock(e)] > 0 ||
          gap > (ranged ? this.enemyRangedRange(e) : this.enemyMeleeBasicRange(e)) ||
          !(ranged ? this.enemyRangedLine(e, target) : visible)
        )
          return false;
        this.enemyStartBasic(e, target, ranged);
        return true;
      }
      // Cache only structural membership, never position, health or eligibility.
      // Scoped to one native enemy update, built lazily on its first action.
      withEnemyLeaderAuraFrame(run) {
        const prior = leaderAuraFrames.get(this);
        leaderAuraFrames.set(this, { index: null });
        try {
          return run();
        } finally {
          if (prior) leaderAuraFrames.set(this, prior);
          else leaderAuraFrames.delete(this);
        }
      }
      invalidateEnemyLeaderAuraFrame() {
        const frame = leaderAuraFrames.get(this);
        if (frame) frame.index = null;
      }
      // TRUE summoned captains use the native Ringleader form, not Captain flags.
      enemyLeaderAuraTier(unit) {
        if (!unit || (unit.type !== 'mob' && unit.type !== 'boss')) return -1;
        if (unit.type === 'boss') return unit.form === 'true' ? 4 : 3;
        if (unit.captain || unit.roomCaptain || unit.fieldCaptain) return 2;
        return unit.form === 'ringleader' ? 1 : 0;
      }
      enemyLeaderAuraRank(unit) {
        if (!unit || !(unit.hp > 0) || unit.neutral || unit.surrendered ||
            unit.returning || unit.thornReturn || unit.cinderReturn) return -1;
        return this.enemyLeaderAuraTier(unit);
      }
      enemyLeaderAuraIndex() {
        const roster = this.zone().enemies,
          frame = leaderAuraFrames.get(this);
        if (frame?.index?.roster === roster && frame.index.length === roster.length)
          return frame.index;
        const members = new Set(), leaders = [];
        for (const unit of roster) {
          members.add(unit);
          // Dead, neutral and returning leaders may become eligible again.
          if (this.enemyLeaderAuraTier(unit) > 0) leaders.push(unit);
        }
        const index = { roster, length: roster.length, members, leaders };
        if (frame) frame.index = index;
        return index;
      }
      enemyLeaderAuraBonuses(unit) {
        const rank = this.enemyLeaderAuraRank(unit);
        if (this.s.mode === 'arena' || this.peace || rank < 0 || rank >= R.enemyLeaderAura.length) return noLeaderAura;
        const index = this.enemyLeaderAuraIndex();
        if (!index.members.has(unit)) return noLeaderAura;
        let seen = 0, chance = 0, frequency = 0, powerPercent = 0, pursuitPercent = 0;
        const superiorMask = ((1 << (R.enemyLeaderAura.length + 1)) - 1) &
          ~((1 << (rank + 1)) - 1);
        for (const leader of index.leaders) {
          const superior = this.enemyLeaderAuraRank(leader);
          if (superior <= rank || (seen & (1 << superior))) continue;
          const aura = R.enemyLeaderAura[superior - 1],
            dx = leader.x - unit.x,
            dy = leader.y - unit.y;
          if (dx * dx + dy * dy <= aura.radius * aura.radius) {
            seen |= 1 << superior;
            powerPercent += aura.powerPercent;
            pursuitPercent += aura.pursuitPercent;
            chance += aura.criticalChancePoints;
            frequency += aura.basicFrequencyPercent;
            if (seen === superiorMask) break;
          }
        }
        return seen ? { powerPercent, pursuitPercent, criticalChancePoints: chance / 100, basicFrequencyPercent: frequency / 100 } : noLeaderAura;
      }
      enemyLeaderAuraBonus(unit, effect = 'criticalChancePoints') {
        return this.enemyLeaderAuraBonuses(unit)[effect];
      }
      enemyLeaderBasicFrequency(unit) {
        return 1 + this.enemyLeaderAuraBonus(unit, 'basicFrequencyPercent');
      }
      // Stage 3 opt-in: World has its own chance resolver and intensity dial.
      // The browser shell attaches the live sessions explicitly.
      worldCriticalAction(e, key, supportClock, auraChance) {
        const session = this._criticalWorldNative;
        if (!session?.enabled || !e?.id) return null;
        return session.release(this, key, e.id, supportClock, auraChance ?? this.enemyLeaderAuraBonus(e));
      }
      worldCriticalRelease(e, move, supportClock, auraChance) {
        return this.worldCriticalAction(e,
          move === 'heal' ? 'world/support/heal' : 'world/basic/' + move, supportClock, auraChance);
      }
      worldCriticalDamage(receipt, value) {
        return receipt?.critical
          ? this._criticalWorldNative.enhance(receipt, value, 'damage')
          : value;
      }
      worldCriticalHealSeconds(receipt, seconds) {
        return receipt?.critical
          ? this._criticalWorldNative.enhance(receipt, seconds, 'healTempo')
          : seconds;
      }
      worldSecondary(receipt, current, lever) {
        return this._criticalWorldNative?.secondary?.(receipt, current, lever) ?? current;
      }
      worldCriticalSlowSeconds(receipt, seconds) {
        return this.worldSecondary(receipt, seconds, 'slowDuration');
      }
      worldBossEffect(a, current, lever, bounds) {
        const receipt = a?.criticalExecution;
        if (lever === 'slowDuration' || lever === 'pushDistance')
          return this.worldSecondary(receipt, current, lever);
        return receipt?.critical && receipt.effect?.lever === lever
          ? this._criticalWorldNative.enhance(receipt, current, lever, bounds)
          : current;
      }
      worldBossRelease(e, a) {
        if (!this._criticalWorldNative?.enabled || !e?.id ||
            e.type !== 'boss' || !a || a.captainSkill || a.rogueMove ||
            a.family !== e.family || !Number.isInteger(a.index) ||
            !R.attacks[e.family]?.[a.index] || e.family === 'cindermaw')
          return null;
        if (a.criticalExecution) return a.criticalExecution;
        // Actual summon admissions own their releases after the spawn action;
        // every other authored attack commits only at genuine execution.
        if (a.kind === 'summon') return null;
        const receipt = this.worldCriticalAction(e, 'world/boss/' + e.family + '/' + a.index);
        if (receipt) {
          a.criticalExecution = receipt;
          // An individual multi-beat action has one frozen decision. A queued
          // combo with a DIFFERENT index remains a separate legal action.
          for (const next of e.sequence || []) {
            if (next.family !== a.family || next.index !== a.index) break;
            if (!next.criticalExecution) next.criticalExecution = receipt;
          }
        }
        return receipt;
      }
      // Leaders have a dedicated basic clock. Other enemies keep their normal action clock.
      enemyBasicClock(e) {
        return e.type === 'boss' || e.captain || e.roomCaptain || e.fieldCaptain ? 'basicCd' : 'cd';
      }
      enemyParallelBasic(e, target) {
        if (e.rangedAim || !(e.hp > 0) || !(target?.hp > 0) ||
            target.hpTarget === 0 || this.concussionActive(e)) return;
        const gap = dist(e, target);
        const ranged = this.enemyRanged(e) && !(e.hybrid && gap <= this.enemyHybridMeleeRange(e));
        if (gap > (ranged ? this.enemyRangedRange(e) : this.enemyMeleeBasicRange(e)) ||
            !(ranged ? this.enemyRangedLine(e, target) : this.line(e, target))) return;
        this.enemyStartBasic(e, target, ranged);
      }
      enemyStartBasic(e, target, ranged) {
        if (target.hpTarget === 0 || this.tacticalHidden(target)) return false;
        const nightTempo = this.nightTempo();
        if (ranged) {
          this.releaseEnemyRangedBasic(e, target, nightTempo);
        } else {
          const clock = this.enemyBasicClock(e);
          e[clock] =
            (R.balance.enemyMeleeBasicInterval *
              (e.frenzy ? R.ringleaderScaling.frenzyCooldown : 1) *
              (e.captainAttackRate || 1) *
              (e.quotaOvertime > 0 ? 0.75 : 1)) /
            nightTempo;
          // Only a basic recovery is shortened; authored special timers
          // are not multiplied. The next release samples current leadership.
          const aura = this.enemyLeaderAuraBonuses(e);
          e[clock] /= 1 + aura.basicFrequencyPercent;
          const criticalReceipt = this.worldCriticalRelease(e, 'melee', undefined, aura.criticalChancePoints);
          const equipment = R.enemyMeleeEquipment(e);
          this.event('swing', {
            actor: 'enemy',
            source: e.id,
            species: e.species,
            family: e.family,
            boss: e.type === 'boss',
            ...equipment,
            x: e.x,
            y: e.y,
            targetX: target.x,
            targetY: target.y,
          });
          if (!target.shadowStep && this.hitParty(
            target,
            this.worldCriticalDamage(criticalReceipt, this.weakenedEnemyDamage(e, aura)),
            0,
            e.id, false, { basicAttack: true, criticalExecution: criticalReceipt },
          ))
            this.event('melee', {
              actor: 'enemy',
              source: e.id,
              species: e.species,
              family: e.family,
              boss: e.type === 'boss',
              ...equipment,
              x: target.x,
              y: target.y,
              target: target === this.hero ? 'hero' : target.id,
            });
          if (e.form === 'ringleader') e.pursuitBurstUsed = false;
        }
      }
      bossCenteredReach(e, plan) {
        const shape = R.bossAreaGeometry;
        const kind = plan.kind === 'sector' && e.hp > e.maxHp * 0.5 ? 'cone' : plan.kind;
        if (kind === 'cone') return shape.coneRadius;
        if (kind === 'sector') return shape.sectorRadius;
        // The moving ring's reach comes from speed × lifetime, not its
        // initially displayed radius (which is overwritten on every tick).
        if (kind === 'ring')
          return plan.slowOnly
            ? plan.waveSpeed * plan.waveLife
            : R.combatGeometry.ringSpeed * shape.ringLife;
        return null;
      }
      hostileControlPlan(e, plan, index) {
        if (!plan) return false;
        if (plan.witherSeconds || plan.dizzySeconds || plan.rootSeconds || plan.slow || plan.slowOnly || plan.slowDuration || plan.push || plan.cargo || plan.sabotage) return true;
        if (e.type !== 'boss') return false;
        return (index === 0 && (e.family === 'mire' || e.family === 'archive')) ||
          (e.family === 'ridge' && (index === 1 || index === 2));
      }
      bossSkillScores(e) {
        if (e.form !== 'true') return R.bossScores.normal[e.family];
        // Awakening upgrades pending dungeon encounters only. Field TRUE stays distinct.
        if (this.s.phase === 'awakening' && Campaign.dungeonIds.includes(e.family))
          return R.bossScores.awakening[e.family];
        return R.bossScores.true[e.family];
      }
      bossAttackWeights(e, target = this.hero) {
        const scores = this.bossSkillScores(e);
        const plans = R.attacks[e.family] || [],
          behavior = R.bossBehavior[e.family] || {},
          low = e.hp <= e.maxHp * 0.5,
          alive = this.bossOwnedSummons(e).length,
          cap = this.bossSummonCap(e);
        return plans.map((plan, index) => {
          if (target.hpTarget === 0 && !this.hostileControlPlan(e, plan, index)) return 0;
          if (this.magePlanSuppressed(e, plan)) return 0;
          if (e.family === 'citadel' && index === 3 && e.board) return 0;
          if (e.family === 'citadel' && index === 1 && !this.sentinelFormationOrders(e).length)
            return 0;
          if (e.family === 'citadel' && index === 2 && !this.sentinelPatternPath(e).length)
            return 0;
          if (e.family === 'darklord' && index === 3 && !low) return 0;
          if (e.family === 'darklord' && index === 4 && e.hp > e.maxHp * 0.3) return 0;
          const attackTarget = this.bossAttackTarget(e, target, index);
          const reach = this.bossCenteredReach(e, plan);
          // A special must have realistic coverage at the moment it is chosen.
          if (plan.kind !== 'summon' && dist(e, attackTarget) > R.bossCadence.specialRange)
            return 0;
          if (reach !== null && dist(e, attackTarget) > reach + 25) return 0;
          if (plan.selfDefense && ((e.anastylosis || 0) > 0 || (e.anastylosisCd || 0) > 0))
            return 0;
          if (plan.sabotage && (e.sabotageCd || 0) > 0) return 0;
          if (plan.kind === 'summon' && (alive >= cap || (e.summonCd || 0) > 0)) return 0;
          let w = scores[this.enemyTargetStrategy(attackTarget)][index];
          if (low && behavior.phasePreferred?.includes(index)) w *= 2.25;
          return w;
        });
      }
      chooseBossAttack(e, target = this.hero, withdrawal = false) {
        const plans = R.attacks[e.family] || [];
        if (
          !withdrawal && target.hpTarget !== 0 &&
          e.family === 'citadel' &&
          !e.board &&
          !this.magePlanSuppressed(e, plans[3]) &&
          dist(e, target) <= R.bossCadence.specialRange
        )
          return 3;
        const weights = this.bossAttackWeights(e, target);
        let total = 0;
        for (let i = 0; i < weights.length; i++) {
          if (withdrawal && !this.enemyWithdrawalPlan(e, plans[i], i)) weights[i] = 0;
          total += weights[i];
        }
        if (total <= 0) return -1;
        let roll = this.random() * total;
        for (let i = 0; i < weights.length; i++) {
          roll -= weights[i];
          if (roll <= 0 && weights[i] > 0) return i;
        }
        // If every special is out of reach, resume closing distance.
        return -1;
      }
      bossTauntSelectable(e, plan, index) {
        // Only target-selectable offensive geometries; authored victim
        // selection, support, full rings and fixed arena patterns stay native.
        return !!plan && !plan.selfDefense && !plan.royalTaxation &&
          plan.angleDegrees !== 360 &&
          !(e.family === 'archive' && index === 0 && e.hookedVictim) &&
          !(e.family === 'cindermaw' && index === 4) &&
          ['cone', 'sector', 'line', 'circle', 'volley', 'canister'].includes(plan.kind);
      }
      bossAttackTarget(e, fallback, index, allowTaunt = true) {
        if (fallback?.shadowStep) return fallback;
        const behavior = R.bossBehavior[e.family] || {},
          plan = R.attacks[e.family]?.[index];
        if (allowTaunt && this.bossTauntSelectable(e, plan, index)) {
          const defender = this.provokeTarget(e);
          if (defender) {
            const reach = this.bossCenteredReach(e, plan);
            if (dist(e, defender) <= R.bossCadence.specialRange &&
                (reach === null || dist(e, defender) <= reach + 25)) return defender;
          }
        }
        if (!plan || this.hero.hpTarget === 0 || this.hero.hp <= 0 || !this.line(e, this.hero)) return fallback;
        const heroDistance = dist(e, this.hero),
          fallbackDistance = dist(e, fallback),
          reach = this.bossCenteredReach(e, plan);
        if (
          heroDistance > R.bossCadence.specialRange ||
          (reach !== null && heroDistance > reach + 25)
        )
          return fallback;
        if (allowTaunt && this.bossTauntSelectable(e, plan, index) &&
            this.enemyTauntTargetAllowed(e)) return this.hero;
        // Outside a lawful taunt, preserve authored hero/backline selection.
        const markBackline =
          plan.kind === 'circle' && fallbackDistance < 200 && heroDistance > fallbackDistance + 70;
        // The Keeper's chosen healer remains priority even for ground-targeted spells.
        if (
          e.family === 'archive' &&
          this.activeLivingParty().some((u) => u.type === 'archer' && u.hp > 0 && !u.keeperHeld)
        )
          return fallback;
        return behavior.heroTarget?.includes(index) || markBackline ? this.hero : fallback;
      }
      buildBossAttack(e, index, target, includeTrue = true) {
        const b = this.boss(e.family),
          variant = e.family === 'darklord' ? e.hp > e.maxHp * 0.5 : includeTrue && e.form === 'true',
          plan = (variant && R.bossDamageVariants[e.family + '/' + index]) || R.attacks[e.family][index],
          kind = plan.kind === 'sector' && e.hp > e.maxHp * 0.5 ? 'cone' : plan.kind,
          angle = Math.atan2(target.y - e.y, target.x - e.x),
          from = { x: e.x, y: e.y },
          center =
            plan.selfDefense || ['cone', 'ring', 'sector'].includes(kind)
              ? from
              : { x: target.x, y: target.y },
          a = {
            ...plan,
            family: e.family,
            index,
            name: b.attacks[index]?.split(':')[0] || 'Attack ' + (index + 1),
            timer: plan.warning,
            total: plan.warning,
            kind,
            ...center,
            fromX: e.x,
            fromY: e.y,
            angle,
            count: plan.count || 1,
            radius:
              kind === 'cone'
                ? R.bossAreaGeometry.coneRadius
                : kind === 'sector'
                  ? R.bossAreaGeometry.sectorRadius
                  : kind === 'ring'
                    ? R.bossAreaGeometry.ringInitialRadius
                    : index === 0
                      ? R.bossAreaGeometry.firstCircleRadius
                      : R.bossAreaGeometry.otherCircleRadius,
          },
          sequence = [];
        if (e.family === 'mine' && index === 2 && a.doubleWave) {
          sequence.push({ ...a, timer: R.skillTiming.mineRepeat, total: R.skillTiming.mineRepeat, name: 'Dynamic Compaction — second wave' });
        }
        if (e.family === 'crypt' && index === 3) {
          // Snapshot all Groundwork pads on cast. No chasing a dodging player.
          const heroMark = target.shadowStep ? { x: target.x, y: target.y } :
            dist(e, this.hero) <= R.bossCadence.specialRange && this.line(e, this.hero)
              ? { x: this.hero.x, y: this.hero.y }
              : { x: a.x, y: a.y };
          const closest = this.activeLivingParty()
            .filter((u) => u.hp > 0 && dist(e, u) <= R.bossCadence.specialRange)
            .sort((u, v) => dist(u, heroMark) - dist(v, heroMark))[0];
          const allyMark =
            closest && dist(closest, heroMark) >= 170
              ? { x: closest.x, y: closest.y }
              : { x: heroMark.x, y: heroMark.y + 172 };
          a.groundworkMarks = [
            heroMark,
            allyMark,
            { x: a.x - 185, y: a.y - 95 },
            { x: a.x + 185, y: a.y + 95 },
          ];
        }
        if (a.paired && e.family === 'crypt' && index === 3) {
          this.prepareGroundAttack(e, a);
          const pads = this.attackPatches(a);
          a.arenaPatches = pads.slice(0, 2).map(({ x, y, radius }) => ({ x, y, radius }));
          a.groundworkMarks = pads.slice(0, 2).map((p) => ({ x: p.x, y: p.y }));
          a.count = 2;
          sequence.push({
            ...a,
            arenaPatches: pads.slice(2).map(({ x, y, radius }) => ({ x, y, radius })),
            groundworkMarks: pads.slice(2).map((p) => ({ x: p.x, y: p.y })),
            timer: a.pairWarning,
            total: a.pairWarning,
            name: a.name + ' — second pair',
          });
        }
        if (a.sequential && a.kind === 'circle' && e.family !== 'citadel') {
          this.prepareGroundAttack(e, a);
          const patches = this.attackPatches(a);
          Object.assign(a, patches[0], {
            count: 1,
            arenaPatches: [patches[0]].map(({ x, y, radius }) => ({ x, y, radius })),
          });
          for (const p of patches.slice(1))
            sequence.push({
              ...a,
              ...p,
              count: 1,
              arenaPatches: [{ x: p.x, y: p.y, radius: p.radius }],
            });
        }
        if (e.family === 'abyss' && index === 2) {
          // Lazy Eight: opposite banks, each ending at its own separately warned impact.
          a.flightPath = this.abyssFlightLegs(e, a, 1);
          let previousLanding = a;
          sequence.forEach((stage, i) => {
            stage.flightPath = this.abyssFlightLegs(previousLanding, stage, i % 2 === 0 ? -1 : 1);
            previousLanding = stage;
          });
        }
        if (e.family === 'darklord' && index === 0) {
          // Every sword beat has an anonymous preparation bar instead of
          // a named or spatial warning. Retain the actual 1.1/.5/.8s timing.
          a.anonymousCast = true;
          // The two lateral steps occur AFTER the first and second real hits,
          // before the NEXT warning. This keeps warned arc footprints honest:
          // each strike hits where the ruler stood while it was telegraphed.
          a.royalSidestep = true;
          a.royalSidestepDirection = 1;
          a.royalSidestepBaseAngle = angle;
          sequence.push(
            {
              ...a,
              angle: angle + 0.7,
              timer: R.skillTiming.royalFeint,
              total: R.skillTiming.royalFeint,
              name: a.name + ' — shield feint',
              royalSidestep: true,
              royalSidestepDirection: -1,
              royalSidestepBaseAngle: angle,
            },
            {
              ...a,
              angle: angle - 0.7,
              timer: R.skillTiming.royalThrust,
              total: R.skillTiming.royalThrust,
              name: a.name + ' — final thrust',
              royalSidestep: false,
              royalSidestepDirection: 0,
            },
          );
        } else if (a.combo)
          sequence.push({
            ...a,
            angle: angle + 0.7,
            timer: R.skillTiming.warlordRepeat,
            total: R.skillTiming.warlordRepeat,
            name: a.name + ' — second arc',
          });
        if (e.family === 'darklord' && index === 4) {
          // No More Heroes keeps its 1.5s commitment and actual narrow
          // hit geometry, but exposes only the shared anonymous cast bar.
          a.anonymousCast = true;
        }
        if (e.family === 'darklord' && index === 1) {
          // Warn the actual landing sites rather than teleporting to an aimed mark.
          const side = angle + Math.PI / 2;
          const flank = this.safe(e.x + Math.cos(side) * R.skillTiming.flankOffset, e.y + Math.sin(side) * R.skillTiming.flankOffset);
          const crossing = this.safe(
            target.x - Math.cos(side) * R.skillTiming.flankOffset,
            target.y - Math.sin(side) * R.skillTiming.flankOffset,
          );
          const planned = [flank, crossing, { x: target.x, y: target.y }];
          let previous = e;
          const route = planned.map((point) => {
            const next =
              this.clearSegment(previous, point, 15) &&
              !this.blocked(point.x, point.y, this.zoneId, 15)
                ? point
                : { x: previous.x, y: previous.y };
            previous = next;
            return next;
          });
          Object.assign(a, { x: route[0].x, y: route[0].y });
          sequence.push(
            {
              ...a,
              x: route[1].x,
              y: route[1].y,
              timer: R.skillTiming.flankRepeat,
              total: R.skillTiming.flankRepeat,
              name: a.name + ' — crossing',
            },
            {
              ...a,
              x: route[2].x,
              y: route[2].y,
              timer: R.skillTiming.flankRepeat,
              total: R.skillTiming.flankRepeat,
              name: a.name + ' — flank strike',
            },
          );
        }
        if (a.kind === 'sector') {
          a.angle = angle + Math.PI / 2;
          a.count = 1;
          for (let j = 1; j < 3; j++)
            sequence.push({
              ...a,
              angle: angle + (j % 2 ? -Math.PI / 2 : Math.PI / 2),
              timer: plan.warning,
              total: plan.warning,
            });
        }
        if (e.family === 'darklord' && index === 3)
          for (const beat of [a, ...sequence]) {
            beat.royalTerritory = true;
            beat.protectedAngle = beat.angle + Math.PI;
          }
        if (e.family === 'citadel') {
          if (index === 0) {
            a.kind = 'canister';
            a.radius = plan.radius;
            a.opening = 0;
          }
          if (index === 1) {
            a.kind = 'formation';
            a.radius = 230;
          }
          if (index === 2) {
            a.kind = 'pattern-charge';
            a.path = this.sentinelPatternPath(e);
            a.count = 1;
            a.opening = 0;
            if (a.path.length) Object.assign(a, a.path[a.path.length - 1]);
          }
          if (index === 3) {
            a.kind = 'checkerboard';
            a.x = e.home.x;
            a.y = e.home.y;
            a.count = 1;
          }
        }
        if (includeTrue && e.form === 'true') {
          if (e.family === 'crypt' && index === 1) a.staggered = true;
          if (e.family === 'archive' && index === 1)
            sequence.push({
              ...a,
              x: a.x + Math.cos(angle + Math.PI / 2) * 80,
              y: a.y + Math.sin(angle + Math.PI / 2) * 80,
              timer: plan.warning,
              total: plan.warning,
              name: 'Shifting water channels',
            });
          // Progressive Collapse already sequences its three marked impacts in both forms.
          if (e.family === 'abyss' && index === 0)
            sequence.push({
              ...a,
              kind: 'circle',
              x: target.x,
              y: target.y,
              landing: false,
              persistent: true,
              timer: plan.warning,
              total: plan.warning,
              coefficient: plan.followupCoefficient,
              name: 'Delayed flame patch',
              radius: R.bossAreaGeometry.delayedBlastRadius,
            });
          if (e.family === 'citadel' && index === 2) a.opening = 2.5;
        }
        return { first: a, sequence };
      }
      bossComboSequence(e, index, target) {
        const behavior = R.bossBehavior[e.family] || {},
          ratio = e.hp / e.maxHp,
          combo = (behavior.combos || []).find(
            (x) =>
              x.from === index &&
              (x.phase === 'low' ? ratio <= 0.5 : x.phase === 'high' ? ratio > 0.5 : true) &&
              this.random() < x.chance,
          );
        if (!combo) return [];
        const plan = R.attacks[e.family][combo.to];
        if (this.magePlanSuppressed(e, plan)) return [];
        if (
          plan.kind === 'summon' &&
          (this.bossOwnedSummons(e).length >= this.bossSummonCap(e) || (e.summonCd || 0) > 0)
        )
          return [];
        const comboTarget = this.bossAttackTarget(e, target, combo.to),
          reach = this.bossCenteredReach(e, plan);
        if (dist(e, comboTarget) > R.bossCadence.specialRange) return [];
        if (reach !== null && dist(e, comboTarget) > reach + 25) return [];
        const built = this.buildBossAttack(e, combo.to, comboTarget, true);
        return [built.first, ...built.sequence];
      }
      abyssGoAroundPoint(e) {
        const hero = this.hero,
          away = Math.atan2(e.y - hero.y, e.x - hero.x);
        // Prefer a full retreat, then smaller side steps if the arena is tight.
        // Neither terrain nor blocked walls can become a false successful escape.
        for (const radius of [110, 80, 55])
          for (const offset of [0, Math.PI / 4, -Math.PI / 4, Math.PI / 2, -Math.PI / 2]) {
            const direction = away + offset,
              point = {
                x: e.x + Math.cos(direction) * radius,
                y: e.y + Math.sin(direction) * radius,
              };
            if (!this.blocked(point.x, point.y, this.zoneId, 15) && this.clearSegment(e, point, 15))
              return point;
          }
        return null;
      }
      resolveBossRecoveryHeal(e, fraction) {
        const amount = this.healHp(e, this.outgoingHeal(e, e.maxHp * fraction));
        if (amount > 0) this.noticeHawkHeal(e);
        if (amount > 0) this.event('heal', {
          x: e.x, y: e.y, resource: 'health', source: e.id, target: e.id, amount,
        });
      }
      startBossRecovery(e) {
        const cfg =
          (e.family === 'darklord' || !R.resourceMode.manaEnabled) && R.bossRecovery[e.family];
        if (
          !cfg ||
          e.type !== 'boss' ||
          e.hp <= 0 ||
          this.targetHp(e) >= e.maxHp * (cfg.threshold || R.bossRecovery.threshold) ||
          (e.family === 'darklord' && e.secondWindUsed) ||
          (e.healCd || 0) > 0 ||
          e.telegraph ||
          e.motion
        )
          return false;
        // Go-Around must have a real escape path before spending its heal cast.
        if (e.family === 'abyss' && !this.abyssGoAroundPoint(e)) return false;
        e.healCd = cfg.cooldown;
        if (e.family === 'darklord') {
          e.secondWindUsed = true;
          e.secondWindCancelled = false;
          e.secondWindFacing = Math.atan2(this.hero.y - e.y, this.hero.x - e.x);
        }
        e.telegraph = {
          kind: 'circle',
          bossHeal: true,
          secondWind: e.family === 'darklord',
          name: cfg.name,
          healFraction: cfg.healFraction,
          x: e.x,
          y: e.y,
          fromX: e.x,
          fromY: e.y,
          radius: 115,
          count: 1,
          timer: cfg.warning,
          total: cfg.warning,
          recovery: 1.8,
        };
        e.noProgress = 0;
        this.event('warning', { family: e.family, bossHeal: true });
        return true;
      }
      startAttack(e, target, indexOverride = null, withdrawal = false, helpOnly = false) {
        const plans = R.attacks[e.family] || [];
        if (!plans.length) return false;
        if (helpOnly) {
          const eligible = this.bossAttackWeights(e, target);
          indexOverride = plans.findIndex((plan, i) => plan.kind === 'summon' && eligible[i] > 0);
          if (indexOverride < 0) return false;
        }
        const selected = Number.isInteger(indexOverride)
            ? Math.max(0, Math.min(plans.length - 1, indexOverride))
            : this.chooseBossAttack(e, target, withdrawal),
          actualTarget = selected < 0 ? null : this.bossAttackTarget(e, target, selected);
        if (selected < 0 || this.magePlanSuppressed(e, plans[selected])) return false;
        if (actualTarget.hpTarget === 0 && !this.hostileControlPlan(e, plans[selected], selected))
          return false;
        if (e.family === 'archive' && selected === 0 && e.hookedVictim) {
          const held =
            e.hookedVictim === 'hero'
              ? this.hero
              : this.s.party.find((u) => u.id === e.hookedVictim);
          if (held) held.keeperHeld = null;
          e.hookedVictim = null;
        }
        if (e.family === 'archive' && plans[selected].sabotage) e.sabotageCd = 12;
        const built = this.buildBossAttack(e, selected, actualTarget, true);
        if (!built.first) return false;
        // Keep the native fallback for fixed/victim-specific follow-up plans.
        // Every queued beat is still built at the initial commitment.
        const nativeTarget = this.bossAttackTarget(e, target, selected, false);
        const sequence = helpOnly ? built.sequence :
          [...built.sequence, ...this.bossComboSequence(e, selected, nativeTarget)];
        if (
          withdrawal &&
          [built.first, ...sequence].some((a) => !this.enemyWithdrawalPlan(e, a, a.index))
        )
          return false;
        // Only a repeat Normal field fight learns to give shorter cues.
        // First encounters, TRUE forms, and anonymous preparations retain
        // their established timing and identities.
        if (e.form === 'normal' && e.rematchTier > 0 &&
            this.boss(e.family)?.kind === 'field' && e.family !== 'darklord') {
          const tuning = R.rematchAdaptation.field;
          for (const cast of [built.first, ...sequence]) {
            if (!cast || cast.anonymousCast || !(cast.total > 0)) continue;
            const warning = R.rematchWarning(R.attacks[e.family][cast.index], cast.total, tuning);
            cast.total = warning;
            cast.timer = warning;
          }
        }
        if (!this.prepareAttackSequence(e, built.first, sequence)) return false;
        if (helpOnly && e.dizzyDebt) delete e.dizzyDebt.cd;
        e.attackIndex = (e.attackIndex || 0) + 1;
        e.lastAttackIndex = selected;
        e.sequence = sequence;
        e.telegraph = built.first;
        if (actualTarget === this.hero && this.bossTauntSelectable(e, plans[selected], selected))
          (this._heroPursuers ||= new WeakSet()).add(e);
        // Equalisation's native healthiest-target commitment breaks current Taunt.
        // A failed probe/plan never does; a fresh Taunt cannot redirect the warning.
        if (e.family === 'cindermaw' && built.first.cinderMechanic === 'equalisation') {
          this._provokes?.delete(e);
          delete e.tauntUntil;
        }
        if (e.family === 'mine' && selected === 1) this.prepareMineWorksPreview(e);
        this.event(
          'warning',
          built.first.anonymousCast
            ? { family: e.family, anonymousCast: true }
            : { family: e.family, index: selected },
        );
        return true;
      }
      attackPatches(a) {
        if (a.arenaPatches) return a.arenaPatches.map((p) => ({ ...a, ...p, count: 1 }));
        if (a.pairMarks && a.captainProfile === 'supply-vale' && a.index === 4)
          return a.pairMarks.map((p) => ({ ...a, ...p, radius: a.radius }));
        if (a.family === 'crypt' && a.index === 3 && !a.captainSkill) {
          // A target-centered construction grid: four offset hazard pads,
          // leaving deliberate corridors rather than a solid damage carpet.
          const marks = a.groundworkMarks || [
            { x: a.x, y: a.y },
            { x: a.x, y: a.y + 172 },
            { x: a.x - 185, y: a.y - 95 },
            { x: a.x + 185, y: a.y + 95 },
          ];
          return marks.slice(0, a.count || 4).map((mark) => ({
            ...a,
            x: mark.x,
            y: mark.y,
            radius: a.patchRadius || R.attacks.crypt[3].patchRadius,
          }));
        }
        if (
          a.family === 'warlord' &&
          a.count === 6 &&
          a.kind === 'circle' &&
          a.index === 1 &&
          !a.captainSkill
        ) {
          // Spread Warlord artillery around the target with dodgeable lanes.
          // Final pad-center offsets after the historical 1.2× expansion.
          const offsets = [
            [-264, -120],
            [0, -120],
            [264, -120],
            [-264, 150],
            [0, 150],
            [264, 150],
          ];
          return offsets.map(([dx, dy]) => ({
            ...a,
            x: a.x + dx,
            y: a.y + dy,
            radius: a.patchRadius || R.attacks.warlord[1].patchRadius,
          }));
        }
        if (a.captainSpread) {
          // Separate footprints; no stacked damage and a gap between neighboring circles.
          const gap = a.radius * 2 + 24;
          const offsets =
            a.count === 4
              ? [
                  [0, 0],
                  [-1, -1],
                  [1, -1],
                  [0, 1.5],
                ]
              : [
                  [0, 0],
                  [-1, -1],
                  [1, -1],
                  [-1, 1],
                  [1, 1],
                ];
          return offsets.slice(0, a.count).map(([x, y]) => ({
            ...a,
            x: a.x + x * gap,
            y: a.y + y * gap,
            count: 1,
          }));
        }
        return Array.from({ length: a.count || 1 }, (_, i) => ({
          ...a,
          x: a.x + (i - ((a.count || 1) - 1) / 2) * 190,
          y: a.y + (i % 2) * 100,
          radius: (a.captainSkill && a.patchRadius) ||
            (a.count > 1 ? R.bossAreaGeometry.multiCircleRadius : a.radius),
        }));
      }
      // Connected-terrain scanning remains solely for the Citadel's persistent
      // 16-tile court, NOT ordinary ground damage or warning placement.
      connectedArenaPoints(e) {
        const cfg = R.arenaPlacement,
          step = cfg.step,
          points = [{ x: e.x, y: e.y }],
          queue = [[0, 0]],
          visited = new Set(['0:0']);
        for (let i = 0; i < queue.length; i++) {
          const [x, y] = queue[i],
            from = { x: e.x + x * step, y: e.y + y * step };
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const xx = x + dx,
              yy = y + dy,
              key = xx + ':' + yy;
            if (visited.has(key) || Math.hypot(xx, yy) * step > cfg.searchRadius) continue;
            visited.add(key);
            const p = { x: e.x + xx * step, y: e.y + yy * step };
            if (this.blocked(p.x, p.y, this.zoneId, 15) || !this.clearSegment(from, p, 15))
              continue;
            points.push(p);
            queue.push([xx, yy]);
          }
        }
        return points;
      }
      prepareGroundAttack(e, a) {
        if (a?.kind === 'checkerboard' && !a.boardPlan) {
          // This persistent court has independently validated physical tiles.
          a.boardPlan = this.sentinelBoardPlan(e);
          if (!a.boardPlan) { a.arenaInvalid = true; return; }
        }
        if (a?.kind === 'line' && a.count === 2 && !a.charge && !a.cargo && !a.arenaLines) {
          // Retain the aimed parallel ground corridors, even across scenery.
          const side = { x: -Math.sin(a.angle), y: Math.cos(a.angle) };
          a.arenaLines = [-85, 85].map((offset) => ({
            fromX: a.fromX + side.x * offset,
            fromY: a.fromY + side.y * offset,
            x: a.x + side.x * offset,
            y: a.y + side.y * offset,
            halfWidth: R.combatGeometry.dualLineHalfWidth,
          }));
        }
        if (!a || a.kind !== 'circle' || a.arenaPatches || a.selfDefense ||
            a.bossHeal || a.rogueMove || a.cinderMechanic === 'protection' ||
            a.cinderMechanic === 'transfer') return;
        // Frozen warning and actual hit area share the same target-centered
        // geometry. Partial overlap with impassable terrain is acceptable.
        const raw = this.attackPatches(a);
        a.arenaPatches = raw.map(({ x, y, radius }) => ({ x, y, radius }));
        a.authoredPatchCount = raw.length;
        if (raw.length === 1) Object.assign(a, a.arenaPatches[0]);
      }
      prepareAttackSequence(e, first, sequence) {
        const beats = [];
        for (const a of [first, ...sequence]) {
          this.prepareGroundAttack(e, a);
          if (a?.arenaInvalid) {
            this.event('attackPlacementFailed', { source: e.id, family: e.family, index: a.index });
            return false;
          }
          if (a?.arenaSequential && a.arenaLines?.length > 1) {
            for (const line of a.arenaLines)
              beats.push({
                ...a,
                ...line,
                count: 1,
                arenaLines: [line],
                timer: Math.max(0.7, a.timer),
                total: Math.max(0.7, a.total),
              });
          } else if (a?.arenaSequential && a.arenaPatches?.length > 1) {
            for (const p of a.arenaPatches)
              beats.push({
                ...a,
                ...p,
                count: 1,
                arenaPatches: [p],
                timer: Math.max(0.7, a.timer),
                total: Math.max(0.7, a.total),
              });
          } else beats.push(a);
        }
        Object.assign(first, beats.shift());
        sequence.splice(0, sequence.length, ...beats);
        return true;
      }
      prepareMineWorksPreview(e) {
        if (e.family !== 'mine' || e.telegraph?.index !== 1) return;
        // Predict from the last marked impact, not the first one. This also
        // works when Collapse is chained after a different engineering skill.
        const lastCollapse = (e.sequence || []).filter((a) => a.index === 1).at(-1);
        this.previewMineWorks(e, lastCollapse || e.telegraph);
      }
      previewMineWorks(e, attack) {
        if (e.family !== 'mine' || this.s.zone !== 'mine') return;
        const z = this.zone(),
          existing = z.props.filter((p) => p.garunTemporary),
          priorId = this.s.nextId;
        this.raiseMineWorks(e, attack);
        const planned = z.props.filter((p) => p.garunTemporary);
        this.s.nextId = priorId;
        z.props = z.props.filter((p) => !p.garunTemporary && !p.garunPreview);
        z.props.push(...existing);
        for (const [i, p] of planned.entries())
          z.props.push({
            id: 'garun-preview-' + e.id + '-' + i,
            x: p.x,
            y: p.y,
            r: 0,
            decorative: true,
            structure: 'mine-old-markings',
            dungeonDistrict: 'colossus-chamber',
            sceneRole: 'construction-warning',
            icon: '⚠️',
            garunPreview: true,
            expiresAt: this.s.time + 8,
          });
      }
      raiseMineWorks(e, attack, reservedSites = null) {
        if (e.family !== 'mine' || e.hp <= 0 || this.peace || this.s.zone !== 'mine') return 0;
        const z = this.zone();
        // A maximum of two pieces of temporary construction may obstruct the arena.
        z.props = z.props.filter((p) => !p.garunTemporary && !p.garunPreview);
        const captive = z.npcs.find((n) => n.family === 'mine' && n.kind === 'cage'),
          exit = z.npcs.find((n) => n.kind === 'exit'),
          targets = [this.hero, ...this.activeLivingParty(), e, captive, exit].filter(Boolean),
          initiallyWalkable = targets.filter((u) => !this.blocked(u.x, u.y, z.id, 12)),
          essentialRoutes = [
            ...(exit ? targets.filter((u) => u !== exit).map((u) => [u, exit]) : []),
            ...(captive ? [[this.hero, captive]] : []),
          ].filter(([from, to]) => this.route(from, to).length > 0),
          offsets = [
            [-160, -100],
            [160, -100],
            [-180, 110],
            [180, 110],
            [-80, 185],
            [80, 185],
          ],
          candidates =
            reservedSites === null
              ? offsets.map(([dx, dy]) => ({ x: attack.x + dx, y: attack.y + dy }))
              : reservedSites,
          newlyBuilt = [];
        // At impact, only the previously previewed positions may become solid.
        // Revalidate each one against moving occupants and routes; cancel an
        // unsafe site rather than secretly constructing somewhere else.
        for (const p of candidates) {
          if (newlyBuilt.length >= 2) break;
          if (
            this.blocked(p.x, p.y, z.id, 28) ||
            targets.some((u) => dist(u, p) < 110) ||
            this.traps().some((t) =>
              this.trapContains(
                {
                  ...t,
                  radius: (t.radius || 0) + 40,
                  length: (t.length || 0) + 80,
                  halfWidth: (t.halfWidth || 0) + 40,
                },
                p,
              ),
            )
          )
            continue;
          const prop = {
            id: 'garun-work-' + this.s.nextId++,
            x: p.x,
            y: p.y,
            r: 24,
            structure: 'mine-supports',
            icon: '🪨',
            garunTemporary: true,
            expiresAt: this.s.time + 9,
          };
          z.props.push(prop);
          if (
            initiallyWalkable.some((u) => this.blocked(u.x, u.y, z.id, 12)) ||
            essentialRoutes.some(([from, to]) => !this.route(from, to).length)
          ) {
            z.props.pop();
            continue;
          }
          newlyBuilt.push(prop);
        }
        return newlyBuilt.length;
      }
      resolveAttack(e) {
        const a = e.telegraph;
        if (!a) return;
        if (a.selfDefense && e.family === 'crypt' && a.index === 5) {
          this.worldBossRelease(e, a);
          e.anastylosis = this.worldBossEffect(a, a.defenseDuration, 'wardDuration');
          e.anastylosisCd = a.defenseCooldown;
          return;
        }
        if (a.rogueMove) {
          this.tacticalResolveRogueMove(e, a);
          return;
        }
        // Boss families share a narrow explicit action-release gate, not an
        // attack-wide fallback. Conditional utility commits at its own owner.
        const deferredBossSupport =
          (e.family === 'archive' && a.sabotage) ||
          (e.family === 'darklord' && a.royalTaxation) ||
          (e.family === 'citadel' &&
            ['formation', 'checkerboard', 'pattern-charge'].includes(a.kind));
        if (!deferredBossSupport) this.worldBossRelease(e, a);
        // Explicit conventional captain owners only. A one-patch
        // Encapsulation release affects its initial hit, not the original
        // hazard duration/ticks. Multi-beat, delegated and summon skills
        // are deliberately excluded until their own receipt review.
        const nativeCaptainCone =
          a.captainSkill && a.kind === 'cone' &&
          ((a.captainProfile === 'supply-vale' && a.index === 2) ||
            (a.captainProfile === 'supply-march' && a.index === 1) ||
            (a.captainProfile === 'supply-highlands' && a.index === 2) ||
            (a.captainProfile === 'frontier-overseer' && a.index === 0));
        const nativeEncapsulation =
          a.captainSkill && a.captainProfile === 'supply-vale' && a.index === 1 &&
          a.kind === 'circle' && !!a.persistent && !a.arenaSequential &&
          a.arenaPatches?.length === 1;
        // All four conventional captain charge plans have one physical
        // movement owner; delegated Dreadmaw and boss charges are excluded.
        const nativeCaptainCharge =
          a.captainSkill && a.kind === 'line' && a.charge &&
          ((a.captainProfile === 'supply-vale' && a.index === 0) ||
            (a.captainProfile === 'supply-march' && a.index === 0) ||
            (a.captainProfile === 'supply-highlands' && a.index === 0) ||
            (a.captainProfile === 'frontier-overseer' && a.index === 2));
        if (nativeCaptainCone || nativeEncapsulation || nativeCaptainCharge ||
            (a.captainSkill && a.captainProfile === 'vale-mason' && a.arenaLines)) {
          const receipt = this.worldCriticalAction(
            e, 'world/captain/' + a.captainProfile + '/' + a.index,
          );
          if (receipt) a.criticalExecution = receipt;
        }
        // One authored Hot Zone activation produces two paired warnings.
        // The first physical area release owns one World decision, inherited
        // by the second pair. Neither pair rolls per patch or floor tick.
        const nativeConventionalCaptainArea =
          a.captainSkill && a.kind === 'circle' &&
          ((a.paired && a.captainProfile === 'supply-vale' && a.index === 4) ||
            (a.captainSpread && a.captainProfile === 'supply-march' && a.index === 2) ||
            (a.captainSpread && a.captainProfile === 'supply-highlands' && a.index === 1) ||
            (a.sequential && a.captainProfile === 'frontier-overseer' && a.index === 1));
        if (nativeConventionalCaptainArea && !a.criticalExecution) {
          const receipt = this.worldCriticalAction(
            e, 'world/captain/' + a.captainProfile + '/' + a.index,
          );
          if (receipt) {
            a.criticalExecution = receipt;
            for (const next of e.sequence || [])
              if (next.captainSkill && next.captainProfile === a.captainProfile &&
                  next.index === a.index && next.kind === 'circle' &&
                  (next.paired || next.captainSpread || next.sequential))
                next.criticalExecution = receipt;
          }
        }
        if (a.bossHeal && e.family === 'abyss') {
          const point = this.abyssGoAroundPoint(e);
          // A blocked retreat can never grant free healing. The next recovery
          // opportunity retains the existing authored cooldown rules.
          if (!point) return;
          e.motion = {
            aerial: 'go-around',
            target: point,
            flightPath: [point],
            speed: 280,
            life: 2,
            hit: [],
            recovery: a.recovery,
            healFraction: a.healFraction,
          };
          return;
        }
        if (a.bossHeal) {
          if (e.hp > 0 && (!a.secondWind || !e.secondWindCancelled)) {
            this.resolveBossRecoveryHeal(e, a.healFraction);
          }
          return;
        }
        if (a.nightSkill === 'drain') {
          // Real AoE release after warning: one roll for all native recipients.
          const criticalReceipt = this.worldCriticalAction(e, 'world/night/wraith-drain');
          const hero = this.hero,
            zone = this.zoneId,
            deaths = this.s.statistics.deaths;
          let hit = false;
          for (const u of this.combatTargets(true))
            if (dist(u, e) < a.radius && this.line(e, u)) {
              const landed = this.hitParty(
                u,
                this.worldCriticalDamage(criticalReceipt, this.weakenedEnemyDamage(e) * a.coefficient),
                a.manaDrain || 0,
                e.id,
                false, { shape: 'area', control: true, criticalExecution: criticalReceipt },
              );
              if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths)
                return;
              if (landed) {
                this.applyHostileControl(u, this.worldCriticalSlowSeconds(criticalReceipt, a.slowDuration || 0), e);
                hit = true;
              }
              if (
                this.hero !== hero ||
                this.zoneId !== zone ||
                this.s.challenge.pending ||
                this.s.challenge.gameOver
              )
                return;
            }
          // Legacy MP mode retains the Wraith's fixed heal; in cooldown mode
          // it siphons actual HP damage per victim instead of healing twice.
          if (hit && R.resourceMode.manaEnabled) this.healHp(e, this.outgoingHeal(e, this.worldSecondary(criticalReceipt, e.maxHp * a.heal, 'healAmount')));
          return;
        }
        if (a.nightSkill === 'pounce') {
          // The original physical flight owns the roll, not each impact.
          const receipt = this.worldCriticalAction(e, 'world/night/stalker-pounce');
          e.motion = {
            ...a, target: { x: a.x, y: a.y }, hit: [], speed: a.pounceSpeed, life: 2,
            ...(receipt ? { criticalExecution: receipt } : {}),
          };
          return;
        }
        if (e.family === 'darklord' && a.royalTaxation) {
          const marked = [this.hero, ...this.activeLivingParty()]
            .filter((unit) => unit.hp > 0 && dist(unit, a) <= a.radius && this.line(e, unit))
            .slice(0, 4)
            .map((unit) => (unit === this.hero ? 'hero' : unit.id));
          // Four damaging strikes during the ten-second levy: each marked
          // living contributor must participate if fewer than four were
          // targetable. A complete four-character party must hit from all four.
          if (marked.length) this.worldBossRelease(e, a);
          e.royalTaxation = {
            marked, expires: this.s.time + this.worldBossEffect(a, 10, 'markDuration'),
            sources: [], hits: 0,
          };
          return;
        }
        if (e.family === 'darklord' && a.royalSidestep) {
          // Inflict the warned strike at its ORIGINAL, visible footprint,
          // then perform one short, collision-aware side movement before
          // displaying the next warning. Never move the hit after the cue.
          const hero = this.hero,
            zone = this.zoneId,
            deaths = this.s.statistics.deaths;
          this.resolveArea(e, a);
          if (
            this.hero !== hero ||
            this.zoneId !== zone ||
            this.s.statistics.deaths !== deaths ||
            e.hp <= 0
          )
            return;
          const side = (a.royalSidestepBaseAngle ?? a.angle) + Math.PI / 2,
            sign = a.royalSidestepDirection;
          // Try shorter travel on the SAME side when space is tight. No
          // opposite-side fallback, which would falsify left/right order.
          for (const distance of [R.skillTiming.royalStep, 55, 35]) {
            const goal = this.safe(
              e.x + Math.cos(side) * distance * sign,
              e.y + Math.sin(side) * distance * sign,
            );
            const correctSide =
              (goal.x - e.x) * Math.cos(side) * sign + (goal.y - e.y) * Math.sin(side) * sign;
            if (
              correctSide >= 30 &&
              !this.blocked(goal.x, goal.y, this.zoneId, 15) &&
              this.clearSegment(e, goal, 15)
            ) {
              e.motion = {
                ...a,
                target: goal,
                hit: [],
                speed: R.skillTiming.royalSpeed,
                life: 0.5,
                royalSidestepAfterStrike: true,
              };
              return;
            }
          }
          // A completely blocked sidestep simply preserves the completed
          // warned hit; normal queue advance runs without teleportation.
          return;
        }
        if (a.cargo && e.family === 'ridge') {
          const d = Math.max(1, Math.hypot(a.x - e.x, a.y - e.y));
          this.s.projectiles.push({
            id: 'projectile-' + this.s.nextId++,
            x: e.x,
            y: e.y,
            dx: (a.x - e.x) / d,
            dy: (a.y - e.y) / d,
            speed: R.projectileFlight.boss.ridgeCargo,
            life: 520 / R.projectileFlight.boss.ridgeCargo,
            damage: this.worldBossEffect(
              a, this.weakenedEnemyDamage(e) * a.coefficient, 'damage',
            ),
            ...(a.criticalExecution ? { criticalExecution: a.criticalExecution } : {}),
            source: 'enemy',
            skillShape: ['volley', 'canister'].includes(a.kind) ? 'area' : 'single',
            sourceId: e.id,
            species: 'cargo',
            style: 'cargo',
          });
          this.event('projectileLaunch', {
            actor: 'enemy',
            source: e.id,
            family: 'ridge',
            species: 'cargo',
            style: 'cargo',
            x: e.x,
            y: e.y,
          });
          return;
        }
        if (a.sabotage && e.family === 'archive') {
          // The Scholar punishes a visibly marked healer or hero, without direct damage.
          const victims = this.combatTargets(true).filter(
            (u) => u.hp > 0 && !u.keeperHeld && dist(u, a) < a.radius && this.line(e, u),
          );
          const victim =
            victims.find(u => u.type === 'archer' && u.hpTarget !== 0) ||
            victims.find(u => u === this.hero && u.hpTarget !== 0) ||
            victims.find(u => u.type === 'archer') || victims.find(u => u === this.hero);
          if (victim) {
            let sabotageHit = false;
            if (victim.type === 'archer') {
              const criticalReceipt = this.worldBossRelease(e, a);
              // The Archive's targeted sabotage is a real status-only skill.
              // A healer who blocks the skill keeps her cooldown; a critical is unblockable.
              if (!this.skillBlocks(victim, 'single', {
                source: e.id, criticalExecution: criticalReceipt,
              })) {
                victim.healCd = (victim.healCd || 0) +
                  this.worldBossEffect(a, 3, 'cooldownDebt');
                sabotageHit = true;
              }
            } else {
              const choices = victim.cd
                .map((time, i) => ({ time, i }))
                .filter((x) => this.skillFormRank(x.i + 1, false) > 0)
                .sort((x, y) => y.time - x.time);
              if (choices.length) {
                this.worldBossRelease(e, a);
                victim.cd[choices[0].i] += this.worldBossEffect(a, 3, 'cooldownDebt');
                sabotageHit = true;
              }
            }
            if (sabotageHit)
              this.event('warning', { family: 'archive', cooldownSabotageHit: true });
          }
          return;
        }
        if (e.family === 'citadel' && a.kind === 'checkerboard') {
          if (!a.boardPlan) return;
          if (!e.board) {
            this.worldBossRelease(e, a);
            e.board = {
              ...a.boardPlan, beat: 0, phase: 'warn', timer: R.boardWarning,
              ...(a.criticalExecution ? { criticalExecution: a.criticalExecution } : {}),
            };
          }
          return;
        }
        if (e.family === 'citadel' && a.kind === 'formation') {
          const orders = this.sentinelFormationOrders(e);
          if (orders.length) this.worldBossRelease(e, a);
          const duration = this.worldBossEffect(a, 5, 'hasteDuration');
          for (const { unit, post } of orders) {
            // Orders remain movement, never teleportation or invented guards.
            unit.dressPost = { ...post, owner: e.id, expires: this.s.time + duration };
            unit.aggro = true;
          }
          e.dressUntil = orders.length ? this.s.time + duration : 0;
          return;
        }
        if (e.family === 'citadel' && a.kind === 'canister') {
          const half = (R.skillTiming.canisterShots - 1) / 2;
          for (let i = -half; i <= half; i++) {
            const angle = a.angle + i * 0.115;
            this.s.projectiles.push({
              id: 'projectile-' + this.s.nextId++,
              x: e.x,
              y: e.y,
              dx: Math.cos(angle),
              dy: Math.sin(angle),
              speed: R.projectileFlight.boss.citadelCanister,
              life: (a.radius - 7) / R.projectileFlight.boss.citadelCanister, // Keep the true warning footprint.
              preserveFootprint: true,
              hitRadius: R.combatGeometry.canisterHalfWidth,
              damage: this.worldBossEffect(a, this.weakenedEnemyDamage(e) * a.coefficient, 'damage'),
              ...(a.criticalExecution ? { criticalExecution: a.criticalExecution } : {}),
              manaDrain: 0,
              source: 'enemy',
              skillShape: ['volley', 'canister'].includes(a.kind) ? 'area' : 'single',
              sourceId: e.id,
              species: e.species,
              style: 'stone',
            });
          }
          this.event('projectileLaunch', {
            actor: 'enemy',
            source: e.id,
            family: e.family,
            species: e.species,
            boss: true,
            style: 'stone',
            count: 9,
            x: e.x,
            y: e.y,
          });
          return;
        }
        if (e.family === 'citadel' && a.kind === 'pattern-charge') {
          if (!a.path?.length) return;
          this.worldBossRelease(e, a);
          e.motion = {
            ...a,
            target: { ...a.path[0] },
            leg: 0,
            hit: [],
            speed: R.skillTiming.patternSpeed,
            life: 8,
            charge: true,
          };
          return;
        }
        if (a.kind === 'summon') {
          if (a.captainSkill && (e.captain || e.roomCaptain))
            this.summonCaptainAdds(
              e,
              this.captainProfile(e)?.summon || { species: a.species, cap: a.summonCap || 3 },
            );
          else {
            const priorOwned = new Set(this.bossOwnedSummons(e).map((unit) => unit.id));
            const priorGuards = e.family === 'darklord' ? priorOwned : null;
            this.summonBossAdds(
              e,
              {
                species: a.species,
                ranged: !!a.ranged,
                normalHpScale: a.normalHpScale,
                normalDamageScale: a.normalDamageScale,
                attendant: !!a.attendant,
              },
              this.bossSummonCap(e),
            );
            const born = this.bossOwnedSummons(e).filter((unit) => !priorOwned.has(unit.id));
            if (born.length && e.type === 'boss' && !a.captainSkill &&
                this._criticalWorldNative?.enabled && e.family !== 'cindermaw') {
              const receipt = this.worldCriticalAction(e,
                'world/boss/' + e.family + '/' + a.index);
              if (receipt?.critical)
                for (const unit of born) {
                  const hp = unit.maxHp;
                  const enhanced = Math.max(hp, Math.round(
                    this._criticalWorldNative.enhance(receipt, hp, 'summonVitality'),
                  ));
                  unit.maxHp = enhanced;
                  unit.hp = Math.min(enhanced, unit.hp + enhanced - hp);
                }
            }
            if (priorGuards)
              for (const guard of this.bossOwnedSummons(e))
                if (!priorGuards.has(guard.id) && guard.hp > 0)
                  guard.royalFormationUntil = this.s.time + 6;
            e.summonCd =
              e.form === 'true' ? R.bossSummoning.trueCooldown : R.bossSummoning.normalCooldown;
          }
          return;
        }
        if (a.tracking && a.captainSkill && e.captainProfile === 'supply-vale' && a.index === 3) {
          if (
            a.targetId !== 'shadow-step' && !this.combatTargets(true).some(
              (u) => (u === this.hero ? 'hero' : u.id) === a.targetId && u.hp > 0,
            )
          ) {
            e.sequence = [];
            return;
          }
          // Cradle-to-Grave Tracking is ONE committed four-shot activation.
          // First shot owns the single World roll; queued warnings/shots and
          // actual projectile impacts inherit the frozen same-level receipt.
          // If the target dies before the first shot, nothing is released.
          if (a.shotNumber === 1 && !a.criticalExecution) {
            const receipt = this.worldCriticalAction(e, 'world/captain/supply-vale/3');
            if (receipt) {
              a.criticalExecution = receipt;
              for (const next of e.sequence || [])
                if (next.tracking && next.captainSkill &&
                    next.captainProfile === 'supply-vale' && next.index === 3)
                  next.criticalExecution = receipt;
            }
          }
          this.s.projectiles.push({
            id: 'projectile-' + this.s.nextId++,
            x: e.x,
            y: e.y,
            dx: Math.cos(a.angle),
            dy: Math.sin(a.angle),
            speed: R.projectileFlight.boss.valeTrackingVolley,
            preserveFootprint: true,
            life: R.volleyReach(a) / R.projectileFlight.boss.valeTrackingVolley,
            damage: this.worldCriticalDamage(
              a.criticalExecution, this.weakenedEnemyDamage(e) * a.coefficient,
            ),
            ...(a.criticalExecution ? { criticalExecution: a.criticalExecution } : {}),
            source: 'enemy',
            skillShape: ['volley', 'canister'].includes(a.kind) ? 'area' : 'single',
            sourceId: e.id,
            species: e.species,
            style: 'stone',
          });
          this.event('projectileLaunch', {
            actor: 'enemy',
            source: e.id,
            species: e.species,
            style: 'stone',
            x: e.x,
            y: e.y,
          });
          return;
        }
        if (a.kind === 'volley') {
          const style = e.projectileStyle || 'arrow',
            volleySpeed = e.family === 'crypt'
              ? R.projectileFlight.boss.cryptBoneVolley
              : R.projectileFlight.boss.defaultVolley;
          for (const [i, delta] of R.skillTiming.volleyAngles.entries())
            this.s.projectiles.push({
              id: 'projectile-' + this.s.nextId++,
              x: e.x,
              y: e.y,
              dx: Math.cos(a.angle + delta),
              dy: Math.sin(a.angle + delta),
              speed: volleySpeed,
              preserveFootprint: true,
              life: R.volleyReach(a) / volleySpeed,
              damage: this.worldBossEffect(a, this.weakenedEnemyDamage(e) * a.coefficient, 'damage'),
              ...(a.criticalExecution ? { criticalExecution: a.criticalExecution } : {}),
              manaDrain: a.manaDrain || 0,
              source: 'enemy',
              skillShape: ['volley', 'canister'].includes(a.kind) ? 'area' : 'single',
              sourceId: e.id,
              species: e.species,
              style,
              delay:
                e.family === 'crypt' && a.index === 1
                  ? i * (e.form === 'true' ? a.trueShotInterval : a.normalShotInterval)
                  : a.staggered
                    ? i * 0.35
                    : 0,
            });
          this.event('projectileLaunch', {
            actor: 'enemy',
            source: e.id,
            species: e.species,
            family: e.family,
            boss: e.type === 'boss',
            style,
            count: 3,
            x: e.x,
            y: e.y,
          });
          return;
        }
        if (a.kind === 'ring') {
          this.s.hazards.push({
            skillShape: 'area',
            ...a,
            family: e.family,
            species: e.species,
            sourceId: e.id,
            x: e.x,
            y: e.y,
            life: a.slowOnly
              ? a.waveLife
              : R.bossAreaGeometry.ringLife,
            tick: 0,
            damage: a.slowOnly ? 0 : this.worldBossEffect(
              a, this.weakenedEnemyDamage(e) * a.coefficient, 'damage',
            ),
            slowDuration: a.slowDuration
              ? this.worldBossEffect(a, a.slowDuration, 'slowDuration')
              : a.slowDuration,
            radius: 0,
            age: 0,
            hit: [],
          });
          return;
        }
        if (a.charge || a.landing) {
          e.motion = {
            ...a,
            target: { x: a.x, y: a.y },
            hit: [],
            speed: a.advance ? 100 : R.skillTiming.travelSpeed,
            ...(a.flightPath ? { flightPath: a.flightPath.map(({ x, y }) => ({ x, y })) } : {}),
            life: a.flightPath ? 7 : 5,
          };
          return;
        }
        const hero = this.hero,
          zone = this.zoneId,
          deaths = this.s.statistics.deaths;
        this.resolveArea(e, a);
        if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths)
          return;
        if (
          e.family === 'mine' &&
          a.index === 1 &&
          !(e.sequence || []).some((t) => t.index === 1)
        ) {
          const reserved = this.zone()
            .props.filter((p) => p.garunPreview)
            .map((p) => ({ x: p.x, y: p.y }));
          this.raiseMineWorks(e, a, reserved);
        }
      }
      resolveArea(e, a) {
        const hero = this.hero,
          zone = this.zoneId,
          deaths = this.s.statistics.deaths;
        const crag = a.captainSkill && a.captainProfile === 'supply-highlands';
        let marginHits = 0;
        const control = this.hostileControlPlan(e, a, a.index),
          party = this.combatTargets(control),
          patches = this.attackPatches(a),
          groundAreaIgnoresLineOfSight =
            a.kind === 'circle' ||
            (a.kind === 'line' && !!a.arenaLines && !a.charge && !a.cargo),
          lanes = a.kind !== 'line' ? null : a.arenaLines || (a.count === 2
            ? [-85, 85].map((offset) => {
                const dx = Math.cos(a.angle + Math.PI / 2) * offset,
                  dy = Math.sin(a.angle + Math.PI / 2) * offset;
                return { fromX: a.fromX + dx, fromY: a.fromY + dy,
                  x: a.x + dx, y: a.y + dy, halfWidth: R.combatGeometry.dualLineHalfWidth };
              })
            : [{ ...a, halfWidth: R.combatGeometry.lineHalfWidth }]),
          contacts = new Map();
        if (lanes) {
          for (const lane of lanes) {
            const from = { x: lane.fromX, y: lane.fromY }, lineContact = {};
            for (const u of this.lineOrder(party, from, lane))
              if (!contacts.has(u) && this.distanceToSegment(u, from, lane) < lane.halfWidth)
                contacts.set(u, lineContact);
          }
        }
        const hits = (u) => lanes ? contacts.has(u) : ['cone', 'sector'].includes(a.kind)
                  ? dist(u, a) < a.radius &&
                    (a.angleDegrees === 360 ||
                      Math.cos(Math.atan2(u.y - a.y, u.x - a.x) - a.angle) >
                        (a.angleDegrees
                          ? Math.cos((a.angleDegrees * Math.PI) / 360)
                          : a.kind === 'sector'
                            ? Math.cos(0.65)
                            : Math.cos(1.1)))
                  : patches.some((p) => dist(u, p) < p.radius);
        const anchorVictim =
          e.type === 'boss' && e.family === 'archive' && a.index === 0
            ? party
                .filter((u) => u.hp > 0 && !u.keeperHeld && hits(u) && this.line(e, u))
                .sort((u, v) => Number(u.hpTarget === 0) - Number(v.hpTarget === 0) ||
                  Number(v.type === 'archer') - Number(u.type === 'archer'))[0]
            : null;
        const jawVictim =
          e.type === 'boss' && e.family === 'mire' && a.index === 0 && !e.deathRoll
            ? party.slice().sort((u,v) => Number(u.hpTarget === 0) - Number(v.hpTarget === 0)).find(
                (u) => u.hp > 0 && !(u.immune > 0) && !this.peace && hits(u) && this.line(e, u),
              )
            : null;
        for (const u of lanes ? contacts.keys() : party)
          if (!contacts.get(u)?.blocked && hits(u) && (groundAreaIgnoresLineOfSight || this.line(e, u))) {
            // The grabbed victim's Jaw Snap damage is distributed into roll
            // ticks instead of being applied once now and a second time later.
            const landed =
              u === jawVictim
                ? !this.skillBlocks(u, 'single', {
                    source: e.id, criticalExecution: a.criticalExecution,
                  })
                : this.hitParty(
                    u,
                    a.criticalExecution?.key?.startsWith('world/boss/')
                      ? this.worldBossEffect(
                          a, this.weakenedEnemyDamage(e) * a.coefficient, 'damage',
                        )
                      : (a.nightSkill === 'pounce' ||
                          (a.captainSkill && !!a.criticalExecution))
                        ? this.worldCriticalDamage(
                            a.criticalExecution, this.weakenedEnemyDamage(e) * a.coefficient,
                          )
                        : this.weakenedEnemyDamage(e) * a.coefficient,
                    a.manaDrain || 0,
                    e.id,
                    false, { lineContact: contacts.get(u), shape: 'area', control, criticalExecution: a.criticalExecution },
                  );
            if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths)
              return;
            if (landed && crag && u.hp > 0) {
              if (a.witherSeconds) {
                // The area loop visits each victim once, even on multi-patch casts.
                marginHits++;
                this.applyWither(u, this.worldSecondary(a.criticalExecution, a.witherSeconds,
                  'witherDuration') * this.ordinaryStatusResidual(u), a.antiHeal);
              } else if (a.dizzySeconds) {
                // Bad Deal specifies total duration. Do not add the global bonus twice.
                this.applyDizzy(u, this.worldCriticalSlowSeconds(a.criticalExecution, a.dizzySeconds)
                  - R.cooldownBalance.slowDurationBonusSeconds);
                // Takeover can end exactly on its target. Use the warned bearing at zero distance.
                const origin = dist(e, u) < 1e-6
                  ? {x:e.x - Math.cos(a.angle), y:e.y - Math.sin(a.angle)} : e;
                this.ordinaryKnockback(e, u, this.worldSecondary(a.criticalExecution, a.push, 'pushDistance'),
                  false, { terrainImpact: true, pushFrom: origin });
                if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths ||
                    this.s.challenge.pending || this.s.challenge.gameOver) return;
              }
            }
            if (landed && u.hp > 0 && a.captainProfile === 'vale-mason') {
              if (a.knockback) this.ordinaryKnockback(e, u, a.knockback, false, { terrainImpact: true });
              if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths ||
                  this.s.challenge.pending || this.s.challenge.gameOver) return;
              if (a.rootSeconds) {
                this._masonRoots ||= new WeakMap();
                this._masonRoots.set(u, { source: e, zone, until: this.s.time + a.rootSeconds });
              }
            }
            if (!landed && u === jawVictim) {
              // No grab or roll ticks on block. Pay the reduced bite once.
              this.hitParty(u, this.weakenedEnemyDamage(e) * a.coefficient, 0, e.id, false,
                { alreadyBlocked: true, criticalExecution: a.criticalExecution });
            }
            if (landed && u === jawVictim) {
              // Exactly one jaw victim, then three evenly spaced roll impacts.
              e.deathRoll = {
                victim: u === this.hero ? 'hero' : u.id,
                dizzySeconds: this.worldCriticalSlowSeconds(a.criticalExecution, 2),
                // Calculate the original single-hit loss once. Each of the
                // three roll ticks is already mitigated; armor must not apply thrice.
                totalDamage: this.worldBossEffect(a, this.damageAfterArmor(
                  u, this.weakenedEnemyDamage(e) * (a.rollCoefficient ?? R.attacks.mire[0].rollCoefficient),
                  u === this.hero ? this.armor() :
                    ['soldier', 'archer', 'pet'].includes(u.type)
                      ? this.companionArmor(u)
                      : 5 + this.hero.level * 0.5,
                ), 'damage'),
                life: R.skillTiming.rollHits * R.skillTiming.rollInterval,
                elapsed: 0,
                hits: 0,
              };
              u.deathRollHeld = true;
              this.say(e.name + ' commits to Vortex Shedding.');
              this.event('warning', { family: 'mire', deathRoll: true, name: 'Vortex Shedding' });
            }
            if (
              landed &&
              e.type === 'boss' &&
              e.family === 'crypt' &&
              a.index === 0 &&
              a.push > 0 &&
              u.hp > 0
            ) {
              this.ordinaryKnockback(e, u, this.worldBossEffect(a, a.push, 'pushDistance'), false,
                { terrainImpact: true });
              if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths ||
                  this.s.challenge.pending || this.s.challenge.gameOver) return;
            }
            if (landed && e.family === 'ridge' && e.type === 'boss' && a.index === 1 && u.hp > 0) {
              this.ordinaryKnockback(e, u, this.worldBossEffect(a, 75, 'pushDistance'), false,
                { terrainImpact: true, pushFrom: a });
              if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths ||
                  this.s.challenge.pending || this.s.challenge.gameOver) return;
            }
            if (landed && u === anchorVictim && u.hp > 0) {
              const d = Math.max(1, dist(u, e));
              const where = this.safe(e.x + ((u.x - e.x) * 62) / d, e.y + ((u.y - e.y) * 62) / d);
              if (this.clearSegment(u, where)) {
                u.x = where.x;
                u.y = where.y;
              }
              u.keeperHeld = e.id;
              e.hookedVictim = u === this.hero ? 'hero' : u.id;
              this.event('warning', { family: 'archive', anchorCaptured: true });
            }
            if (landed && ['cone', 'sector'].includes(a.kind))
              this.event('melee', {
                actor: 'enemy',
                source: e.id,
                species: e.species,
                family: e.family,
                boss: e.type === 'boss',
                x: u.x,
                y: u.y,
                target: u === this.hero ? 'hero' : u.id,
              });
            if (landed && (a.slow || a.slowDuration)) {
              const seconds = this.regularSlowDuration(e, a, a.slowDuration || 4);
              const duration = this.worldCriticalSlowSeconds(a.criticalExecution, seconds);
              // One contact and one critical roll. Each stack respects the ordinary cap.
              this.applyDizzy(u, duration);
              if (a.dizzyApplications === 2) this.applyDizzy(u, duration);
            }
            if (hero !== this.hero || this.s.challenge.pending || this.s.challenge.gameOver)
              return;
          }
        if (marginHits) this.grantCragWard(e, 'margin', marginHits,
          this.worldSecondary(a.criticalExecution, a.wardSeconds, 'wardDuration'));
        // The strike and construction are independent. Check occupancy at release.
        if (a.captainProfile === 'vale-mason' && a.index === 0 && a.arenaLines?.length &&
            !e.returning && !e.neutral && e.hp > 0 && !this.peace) {
          this.raiseBarricades(e, a);
        }
        if (a.persistent) {
          // Each release owns its own contacts. Separate casts and later waves can stack.
          const wave = patches.length > 1 ? {} : null;
          for (const p of patches) {
            // This is a separate native over-time hazard, not a second
            // critical strike. Do not persist its parent's release receipt.
            const { criticalExecution, ...patch } = p;
            const bonus = this.worldCriticalSlowSeconds(a.criticalExecution, 3) - 3;
            this.s.hazards.push({
              skillShape: 'area',
              ...patch,
              radius: patch.floorRadius ?? patch.radius,
              ...(p.slow && bonus ? { slowBonus: bonus } : {}),
              family: e.family,
              species: e.species,
              sourceId: e.id,
              kind: 'circle',
              wave,
              life: R.skillTiming.floorLife,
              tick: R.skillTiming.floorInterval,
              damage: this.weakenedEnemyDamage(e) * a.floorCoefficient,
            });
          }
        }
      }
      advanceMotion(e, dt) {
        const a = e.motion;
        if (!a) return;
        const hero = this.hero,
          zone = this.zoneId,
          deaths = this.s.statistics.deaths,
          before = { x: e.x, y: e.y };
        a.life -= dt;
        const leg = a.flightPath?.length ? a.flightPath[0] : a.target;
        const moved = this.move(e, leg, a.speed || a.pounceSpeed || R.skillTiming.travelSpeed, dt);
        if (a.flightPath?.length && dist(e, leg) < 10) a.flightPath.shift();
        const controlCharge = e.family === 'ridge' && a.index === 2;
        const lineContact = {};
        if (a.charge)
          for (const u of this.lineOrder(this.combatTargets(controlCharge), before, e, R.combatGeometry.chargeHalfWidth)) {
            const id = u === this.hero ? 'hero' : u.id;
            if (
              !a.hit.includes(id) &&
              this.distanceToSegment(u, before, e) < R.combatGeometry.chargeHalfWidth &&
              this.line(e, u)
            ) {
              a.hit.push(id);
              const landed = this.hitParty(
                u,
                a.criticalExecution?.key?.startsWith('world/boss/')
                  ? this.worldBossEffect(a, this.weakenedEnemyDamage(e) * a.coefficient, 'damage')
                  : a.captainSkill && a.charge
                    ? this.worldCriticalDamage(
                        a.criticalExecution, this.weakenedEnemyDamage(e) * a.coefficient,
                      )
                    : this.weakenedEnemyDamage(e) * a.coefficient,
                a.manaDrain || 0,
                e.id,
                false, { lineContact, shape: 'area', control: controlCharge, criticalExecution: a.criticalExecution },
              );
              if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths)
                return;
              if (lineContact.blocked) {
                this.stopLineCharge(e, before, u, R.combatGeometry.chargeHalfWidth);
                break;
              }
              if (landed && a.captainProfile === 'supply-highlands' && a.weakenSeconds) {
                this.applyWeaken(u, 1, this.worldSecondary(a.criticalExecution, a.weakenSeconds,
                  'weakenDuration') * this.ordinaryStatusResidual(u));
                if (!a.takeoverPaid) {
                  a.takeoverPaid = true;
                  this.grantCragHaste(e, this.worldSecondary(a.criticalExecution, a.hasteSeconds,
                    'hasteDuration'));
                }
              }
              if (landed && e.family === 'ridge' && a.index === 2 && u.hp > 0) {
                this.ordinaryKnockback(e, u, this.worldBossEffect(a, 85, 'pushDistance'), false,
                  { terrainImpact: true });
                if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths ||
                    this.s.challenge.pending || this.s.challenge.gameOver) return;
                this.applyDizzy(u, this.worldCriticalSlowSeconds(a.criticalExecution, 2));
              }
              if (
                this.hero !== hero ||
                this.zoneId !== zone ||
                this.s.challenge.pending ||
                this.s.challenge.gameOver ||
                e.hp <= 0
              )
                return;
            }
          }
        if (a.kind === 'pattern-charge' && (lineContact.blocked || dist(e, a.target) < 10) && a.leg + 1 < a.path.length) {
          a.leg++;
          a.target = { ...a.path[a.leg] };
          a.hit = [];
          return;
        }
        // Axis fallback can report success for a zero-length clear segment.
        // A charge blocked by real geometry must end when it makes no progress.
        if (
          lineContact.blocked ||
          (!a.flightPath?.length && dist(e, a.target) < (a.flightPath ? 10 : 1)) ||
          !moved ||
          dist(before, e) < 0.000001 ||
          a.life <= 0
        ) {
          const completedFlight = !lineContact.blocked && !a.flightPath?.length && dist(e, a.target) < 10;
          // Aerial Superiority rewards a completed offensive flight, never Go-Around
          // healing or a collision-aborted route.
          if (
            e.type === 'boss' &&
            e.family === 'abyss' &&
            e.hp > 0 &&
            completedFlight &&
            a.flightPath &&
            a.aerial !== 'go-around'
          )
            e.passiveAerialUntil = this.s.time + R.snapshotPassives.abyss.duration;
          if (a.aerial === 'high-yo-yo' && completedFlight) {
            const move = a.rogueAttack,
              victim =
                move.targetId === 'hero'
                  ? this.hero
                  : this.combatTargets(true).find((u) => u.id === move.targetId);
            if (victim?.hp > 0 && dist(victim, move) <= move.radius && this.line(e, victim)) {
              const hit = this.hitParty(
                victim,
                this.weakenedEnemyDamage(e) * move.coefficient,
                0,
                e.id,
                false, { shape: 'single', control: true, criticalExecution: a.criticalExecution },
              );
              if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths)
                return;
              if (hit && victim.hp > 0) this.applyDizzy(victim, this.worldCriticalSlowSeconds(a.criticalExecution, move.slowSeconds || 2));
            }
          } else if (a.aerial === 'wingover' && completedFlight) {
            originalRogueMove.call(this, e, a.rogueAttack);
          } else if (a.aerial === 'go-around' && e.hp > 0 && completedFlight) {
            // Retreat must physically finish. A blocked/expired motion is not
            // a successful Go-Around, even when its windup was valid.
            this.resolveBossRecoveryHeal(e, a.healFraction);
          }
          if (a.captainSkill && e.captainProfile === 'supply-vale' && a.index === 0)
            e.captainPursuit = 2.5;
          if (a.landing && dist(e, a.target) < 20) this.resolveArea(e, a);
          if (a.royalSidestep && !a.royalSidestepAfterStrike) {
            // Compatibility with pre-change transient motion: active skill
            // state must not lose its hit if it existed before this package.
            this.resolveArea(e, { ...a, x: e.x, y: e.y, fromX: e.x, fromY: e.y });
          }
          if (this.hero !== hero || this.zoneId !== zone || this.s.statistics.deaths !== deaths)
            return;
          e.motion = null;
          // Preserve Thornfang's locked 0.375s post-pounce recovery even
          // on rematches. Other Normal field skills rotate slightly faster.
          const practicedField =
            e.type === 'boss' && e.form === 'normal' && e.rematchTier > 0 &&
            this.boss(e.family)?.kind === 'field' && e.family !== 'darklord' &&
            !(e.family === 'thorn' && a.index === 1);
          if (!a.captainSkill && this.enemyBasicClock(e) === 'basicCd')
            e.cd =
              a.recovery *
              (e.type === 'boss' ? R.bossCadence.specialRecoveryMultiplier : 1) *
              (e.frenzy ? R.ringleaderScaling.frenzyCooldown : 1) *
              (practicedField ? R.rematchAdaptation.field.recoveryScale : 1);
          if (a.opening)
            e.open = e.form === 'true' && e.family === 'citadel' ? a.opening / 2 : a.opening;
          e.telegraph = this.advanceQueuedAttack(e);
          if (a.captainSkill && !e.telegraph) this.finishCaptainSpecial(e, a);
          if (e.family === 'mine' && a.index !== 1 && e.telegraph?.index === 1)
            this.prepareMineWorksPreview(e);
          if (e.telegraph)
            this.event(
              'warning',
              e.telegraph.anonymousCast
                ? { family: e.family, anonymousCast: true }
                : { family: e.family },
            );
        }
      }
    }
    for (const name of Object.getOwnPropertyNames(BossCombat.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(BossCombat.prototype, name),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeBossCombat = api;
})(typeof window !== 'undefined' ? window : globalThis);
