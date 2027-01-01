/* Shared boss-pet specialization of the existing companion framework. No enemy AI. */
(function (root) {
  'use strict';
  function install(Campaign, { D, R }) {
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    class PartyPets {
      // Action-owner-only opt-in roll. Never sample on frame, target, impact or tick.
      petCriticalRelease(u, slot) {
        const session = this._criticalPartyNative;
        if (!session?.enabled || u?.type !== 'pet') return null;
        return session.release(this, 'pet/' + u.petFamily + '/' + slot, u.id);
      }
      petCriticalConsequence(receipt, amount, lever) {
        return receipt?.critical && receipt.effect?.lever === lever
          ? this._criticalPartyNative.enhance(receipt, amount, lever)
          : amount;
      }
      petDefinition(unitOrFamily) {
        const family = typeof unitOrFamily === 'string' ? unitOrFamily : unitOrFamily?.petFamily;
        return D.bosses.some((b) => b.id === family) && Object.hasOwn(R.petCompanions, family)
          ? R.petCompanions[family]
          : null;
      }
      petUnlocked(family) {
        // Historical TRUE records are ownership. No second inventory can drift from them.
        return !!this.petDefinition(family) && this.s.true[family] === true;
      }
      petCollection() {
        return D.bosses.map((boss) => {
          const def = this.petDefinition(boss.id);
          const unit = this.s.party.find((u) => u.type === 'pet' && u.petFamily === boss.id);
          return {
            boss,
            def,
            unit,
            state: !this.petUnlocked(boss.id)
              ? 'Locked'
              : !unit
                ? 'Recruitable'
                : unit.hp <= 0
                  ? 'Fallen'
                  : unit.active === false
                    ? 'Resting'
                    : 'Active',
          };
        });
      }
      petRecruitmentReason(family, barracksId) {
        const b = this.zone().buildings.find(
          (x) => x.id === barracksId && x.kind === 'barracks' && x.progress >= 4,
        );
        if (!b) return 'Recruiting a pet requires a completed local Barracks.';
        if (!this.petDefinition(family)) return 'This pet is not available in the collection.';
        if (!this.petUnlocked(family))
          return 'Defeat TRUE ' + this.boss(family).name + ' to unlock this pet.';
        if (this.refugeThreat())
          return 'Cannot recruit a pet while nearby enemies are engaged. Retreat and end the fight first.';
        if (this.s.party.some((u) => u.type === 'pet' && u.petFamily === family))
          return 'This pet already belongs to your company. Add it from reserve or recover it if fallen.';
        if (this.rosterCount() + this.queuedCompanions() >= 200)
          return 'Company limit reached: 200 companions, including reserves and queued recruits.';
        return '';
      }
      recruitPet(family, barracksId) {
        const reason = this.petRecruitmentReason(family, barracksId);
        if (reason) {
          this.say(reason);
          return false;
        }
        const b = this.zone().buildings.find((b) => b.id === barracksId);
        const p = this.safe(b.x + 45, b.y + 45);
        const u = this.unit('pet', p.x, p.y, family);
        u.active = this.activeParty().length < this.barracksFieldCap(b);
        this.s.party.push(u);
        // A pet recruited after sunset immediately receives its live passive.
        this.syncMonsterNightStats(u);
        this.say(u.name + (u.active ? ' joins your group.' : ' waits in reserve.'));
        return true;
      }
      petSkillSummary(family, slot, detailed = false, unit = null) {
        const tier = this.companionMasteryTier(unit);
        const def = this.petSkillDefinition({ petFamily: family }, slot);
        if (!def) return '';
        const mastery = R.balance.companions.mastery;
        const healPercent = fraction =>
          Number((fraction * (1 + tier * mastery.nativeDamagePerTier) * 100).toFixed(2));
        const shape = def.shape === 'target' ? 'single target' : def.shape;
        const geometry = shape + ' · ' + def.range + ' reach';
        const detail = !detailed
          ? ''
          : (def.shape === 'circle'
              ? ' · ' + def.radius + '-radius splash around the aimed enemy'
              : def.shape === 'cone'
                ? ' · ' +
                  Math.round((def.halfAngle * 360) / Math.PI) +
                  '° fan from the pet toward the aimed enemy'
                : def.shape === 'line'
                  ? ' · ' + def.halfWidth * 2 + '-wide strip from the pet through the aimed enemy'
                  : ' · hits the aimed enemy only') +
            ' · clear line required; aim stays locked during the second skill’s 0.65s interruptible hold';
        return (
          geometry +
          (def.shape === 'target' && this.petDefinition(family).role === 'ranged'
            ? ' · blockable shot; effects require contact'
            : '') +
          ' · ' +
          def.multiplier +
          '× companion attack' +
          (def.woundedBonus
            ? ' · +' +
              Math.round(def.woundedBonus * 100) +
              '% damage against targets at or below ' +
              Math.round(def.woundedThreshold * 100) +
              '% HP'
            : '') +
          ' · up to ' +
          (def.cap || 1) +
          ' target(s) · ' +
          Number(this.companionSpecialCooldown(slot === 1
            ? R.balance.companions.petFirstCooldown
            : R.balance.companions.petSecondCooldown, unit).toFixed(2)) +
          's recovery' +
          (def.slow ? ' · Dizzy ' + Number((Math.min(2.5, def.slow + tier * mastery.slowSecondsPerTier) +
            R.cooldownBalance.slowDurationBonusSeconds).toFixed(2)) + 's' : '') +
          (def.heal ? ' · self-heal ' + healPercent(def.heal) + '% HP' : '') +
          (def.allyHeal
            ? ' · heals one wounded ally within ' +
              def.healRange +
              ' for ' +
              healPercent(def.allyHeal) +
              '% of the pet’s maximum HP; clear line required'
            : '') +
          (def.ward
            ? ' · self-ward ' + Math.round(this.petWardReduction(def, tier) * 100) + '% for ' + def.duration + 's'
            : '') +
          detail +
          '.'
        );
      }
      petWardReduction(def, tier) {
        return Math.min(0.75, (def.ward || 0) + tier * R.balance.companions.mastery.petWardReductionPerTier);
      }
      petSkillDefinition(u, slot) {
        const def = this.petDefinition(u);
        return def ? (slot === 1 ? def.first : slot === 2 ? def.second : null) : null;
      }
      petSkillTargets(u, target, slot) {
        const def = this.petSkillDefinition(u, slot);
        const ranged = slot === 1 && this.companyRanged(u) && this.companionSurvivalMode(u);
        if (
          !def ||
          !target ||
          target.hp <= 0 ||
          target.neutral ||
          target.returning ||
          !this.tacticalDirectTargetable(target, !!def.slow) ||
          dist(u, target) > def.range ||
          !(ranged ? this.rangedSegment(u, target) : this.line(u, target))
        )
          return [];
        const dx = target.x - u.x,
          dy = target.y - u.y,
          angle = Math.atan2(dy, dx);
        const end = { x: u.x + Math.cos(angle) * def.range, y: u.y + Math.sin(angle) * def.range };
        const candidates = this.zone().enemies.filter((e) => {
          if (e.hp <= 0 || (e.hpTarget === 0 && !def.slow) ||
              e.neutral || e.returning || !(ranged ? this.rangedSegment(u, e) : this.line(u, e))) return false;
          if (def.shape === 'target') return e === target && this.tacticalDirectTargetable(e, !!def.slow);
          if (def.shape === 'circle') return dist(e, target) <= def.radius;
          if (def.shape === 'cone')
            return (
              dist(u, e) <= def.range &&
              Math.abs(
                Math.atan2(
                  Math.sin(Math.atan2(e.y - u.y, e.x - u.x) - angle),
                  Math.cos(Math.atan2(e.y - u.y, e.x - u.x) - angle),
                ),
              ) <= def.halfAngle
            );
          const along = (e.x - u.x) * Math.cos(angle) + (e.y - u.y) * Math.sin(angle);
          return (
            def.shape === 'line' &&
            along >= 0 &&
            along <= def.range &&
            this.distanceToSegment(e, u, end) <= def.halfWidth
          );
        });
        if (def.shape === 'line') return this.lineOrder(candidates, u, end).slice(0, def.cap || 1);
        // Other shapes aim target first; deterministic cap prevents arena-wide boss damage.
        return candidates
          .sort((a, b) => (a === target ? -1 : b === target ? 1 : this.idOrder(a, b)))
          .slice(0, def.cap || 1);
      }
      usePetSkill(u, target, slot, targets = this.petSkillTargets(u, target, slot), withdrawalTargets = null) {
        if (this.townBlocksOffense(u)) return false;
        if (this.companionWithdrawalMode(u) && !this.companionSafeContribution(u, target, slot, null, withdrawalTargets))
          return false;
        const def = this.petSkillDefinition(u, slot),
          key = slot === 1 ? 'skill1Cd' : 'skill2Cd';
        if (
          !def ||
          !target ||
          (slot === 2 && !this.companionSecondSkillUnlocked()) ||
          u.hp <= 0 ||
          u.active === false ||
          this.mageSilenceActive(u) ||
          !this.companionReady(u, key, true) ||
          !targets.length
        )
          return false;
        const criticalReceipt = this.petCriticalRelease(u, String(slot)),
          tier = this.companionMasteryTier(u),
          mastery = R.balance.companions.mastery,
          damageMastery = 1 + tier * mastery.nativeDamagePerTier,
          slowMastery = tier * mastery.slowSecondsPerTier;
        const projectile = this.petDefinition(u).role === 'ranged' && def.shape === 'target';
        let hits = 0;
        if (projectile) {
          const distance = Math.max(1, dist(u, target));
          this.queueFriendlyProjectile(u, {
            id: 'projectile-' + this.s.nextId++,
            x: u.x,
            y: u.y,
            dx: (target.x - u.x) / distance,
            dy: (target.y - u.y) / distance,
            target: target.id,
            source: u.id,
            style: 'pet',
            petFamily: u.petFamily,
            damage: this.petCriticalConsequence(
              criticalReceipt,
              this.companionAttackDamage(u) * def.multiplier * damageMastery,
              'damage',
            ),
            speed: R.projectileFlight.companion.petSkill[u.petFamily] || R.projectileFlight.companion.petSkill.fallback,
            life: R.balance.friendlyProjectiles.lifeSeconds * R.balance.friendlyProjectiles.skillSpeed /
              (R.projectileFlight.companion.petSkill[u.petFamily] || R.projectileFlight.companion.petSkill.fallback),
            slow: this.petCriticalConsequence(criticalReceipt,
              def.slow ? Math.min(2.5, def.slow + slowMastery) : 0, 'slowDuration'),
            petSkillSlot: slot,
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            // A delayed impact must keep the true shot origin after pet movement.
            launchX: u.x,
            launchY: u.y,
          });
          if (this.s.mode === 'developer')
            this.developerCompanionTrackProjectile(u, def.name, this.s.projectiles.at(-1));
          this.event('projectileLaunch', {
            actor: 'companion',
            role: 'pet',
            petFamily: u.petFamily,
            source: u.id,
            style: 'magic',
            petSkillSlot: slot,
            x: u.x,
            y: u.y,
            target: target.id,
          });
        } else {
          const previousDirect = this.developerCompanionBeginDirect(u, def.name);
          const lineContact = def.shape === 'line' ? {} : null;
          for (const e of lineContact ? this.lineOrder(targets, u, target) : targets) {
            if (u.hp <= 0) break;
            const woundedBonus =
              def.woundedBonus && e.hp / e.maxHp <= def.woundedThreshold ? 1 + def.woundedBonus : 1;
            if (
              !this.damage(
                e,
                this.petCriticalConsequence(
                  criticalReceipt,
                  this.companionAttackDamage(u) * def.multiplier *
                    woundedBonus * damageMastery,
                  'damage',
                ),
                u.id,
                { lineContact, area: def.shape !== 'target', control: !!def.slow,
                  skillShape: def.shape === 'target' ? 'single' : 'area',
                  criticalExecution: criticalReceipt },
              )
            ) {
              if (lineContact?.blocked) break;
              continue;
            }
            hits++;
            if (def.slow)
              this.applyDizzy(
                e,
                this.petCriticalConsequence(criticalReceipt,
                  Math.min(2.5, def.slow + slowMastery), 'slowDuration'),
              );
          }
          this.developerCompanionEndDirect(previousDirect);
        }
        // Valid releases pay cooldown even when every enemy blocks. Do not
        // award the on-contact self-heal/ward after a completely blocked skill.
        u[key] = this.companionSpecialCooldown(
          slot === 1
            ? R.balance.companions.petFirstCooldown
            : R.balance.companions.petSecondCooldown,
          u,
        );
        u.skillGlobalCd = R.tacticalFoundation.thinkingSeconds;
        this.petSkillEvent(u, target, slot, 0, 'release');
        if (!projectile && hits)
          this.petSkillContact(u, target, slot, hits, criticalReceipt);
        return true;
      }
      // The fifth argument is the frozen critical receipt; the sixth belongs
      // to #464's actual projectile launch point for cosmetic contact cues.
      petSkillContact(u, target, slot, hits = 1, criticalReceipt = null, launchPoint = null) {
        const def = this.petSkillDefinition(u, slot);
        if (!def || u.hp <= 0 || u.active === false) return false;
        const tier = this.companionMasteryTier(u),
          healMastery = 1 + tier * R.balance.companions.mastery.nativeDamagePerTier,
          wardMastery = this.petWardReduction(def, tier);
        const care = def.allyHeal ? { cast: {}, source: u.id } : null;
        if (u.hp > 0 && def.heal) {
          const restored = this.healHp(u, this.outgoingHeal(u, this.petCriticalConsequence(criticalReceipt, u.maxHp * def.heal * healMastery, 'healAmount')));
          if (restored > 0) this.event('heal', { x: u.x, y: u.y, target: u.id, resource: 'health' }, care);
        }
        if (def.allyHeal) {
          // Account for remaining shared Heal before choosing an instant
          // native recipient. Critical injuries outrank moderate ones, with
          // hero preference inside each urgency tier. Do not consume native
          // healing on someone whose existing restoration covers their need.
          const patient = this.petHealPatients(u, def)
            .sort((a, b) => a.priority - b.priority || a.ratio - b.ratio)[0];
          const ally = patient?.u;
          if (ally) {
            // One ally per contact, based on the pet's HP rather than the
            // recipient's pool; large hero HP cannot inflate the heal.
            const restored = this.healHp(ally, this.outgoingHeal(u, this.petCriticalConsequence(criticalReceipt, u.maxHp * def.allyHeal * healMastery, 'healAmount')));
            if (restored > 0) this.event('heal', {
              x: ally.x,
              y: ally.y,
              fromX: u.x,
              fromY: u.y,
              target: ally === this.hero ? 'hero' : ally.id,
              resource: 'health',
            }, care);
          }
        }
        if (u.hp > 0 && def.ward) {
          this.applyWard(u, 'pet:' + slot, wardMastery,
            this.s.time + this.petCriticalConsequence(criticalReceipt, def.duration, 'wardDuration'));
        }
        this.petSkillEvent(u, target, slot, hits, 'impact', launchPoint);
        this.event('spell', {
          actor: 'companion',
          role: 'pet',
          petFamily: u.petFamily,
          source: u.id,
          x: u.x,
          y: u.y,
          special: 'pet-skill',
          petSkillSlot: slot,
        });
        return true;
      }
      petSkillEvent(u, target, slot, hits, stage, launchPoint = null) {
        const def = this.petSkillDefinition(u, slot);
        const pet = this.petDefinition(u);
        this.event('petSkill', {
          stage,
          source: u.id,
          petFamily: u.petFamily,
          skill: def.name,
          x: target.x,
          y: target.y,
          fromX: launchPoint?.x ?? u.x,
          fromY: launchPoint?.y ?? u.y,
          // Physical ranged skill shots already painted their own flight.
          physicalProjectile: !!launchPoint,
          color: pet.color,
          shape: def.shape,
          radius: def.radius || 0,
          range: def.range,
          halfWidth: def.halfWidth || 0,
          halfAngle: def.halfAngle || 0,
          slot,
          hits,
        });
      }
      petCombatPoint(u, target, living, reach) {
        const cfg = R.balance.companions,
          anchor = this.partyFollowPoint(u, living),
          anchorRange = dist(anchor, target),
          preferred = Math.min(cfg.petPreferredRange, reach - 2 * cfg.petFollowStop);
        // The destination plus follow's stopping tolerance must remain inside reach.
        if (
          anchorRange >= cfg.petRetreatRange + cfg.petFollowStop &&
          anchorRange <= reach - cfg.petFollowStop &&
          this.line(anchor, target)
        )
          return anchor;
        // If the enemy occupies the formation anchor, retreat along the pet's
        // own side; a coincident anchor cannot supply a direction vector.
        const direction =
            anchorRange > 0 ? anchor : dist(u, target) > 0 ? u : { x: target.x + 1, y: target.y },
          dx = direction.x - target.x,
          dy = direction.y - target.y,
          angle = Math.atan2(dy, dx);
        // A destination on our side of a wall may be in range but have no firing
        // line. Choose a legal point around the aim; navigation owns the route.
        for (const turn of [0, 1, -1, 2, -2, 3, -3, 4]) {
          const a = angle + (turn * Math.PI) / 4,
            p = { x: target.x + Math.cos(a) * preferred, y: target.y + Math.sin(a) * preferred };
          if (
            !this.blocked(p.x, p.y) &&
            this.line(p, target) &&
            this.companionSupportDistance(u, p) <= R.companionJudgment.maxAdvanceFromHero
          )
            return p;
        }
        // Confined rooms may have no comfortable firing band. Approach rather
        // than parking forever; legal close-range attacks are still allowed.
        return this.safe(target.x, target.y);
      }
      // While Recall holds, a nearby pet may counterattack without chasing
      // or casting an active skill. Keep pet art/audio distinct from troops.
      petMeleeBasicDamage(u, target, criticalReceipt) {
        // Visual-only release; the native pet contact event remains landed-only.
        this.effects.push({
          type: 'meleeReachCue',
          actor: 'companion',
          role: 'pet',
          petFamily: u.petFamily,
          source: u.id,
          weapon: 'claw',
          material: 'claw',
          x: u.x,
          y: u.y,
          targetX: target.x,
          targetY: target.y,
        });
        return this.developerCompanionDamage(
          u, 'Basic attack', target,
          this.petCriticalConsequence(criticalReceipt, this.companionAttackDamage(u), 'damage'),
          { automaticBasic: true, criticalExecution: criticalReceipt },
        );
      }
      petDefensiveCounter(u, target, followUp = false, withdrawalTargets = null) {
        if (this.townBlocksOffense(u)) return false;
        if (this.companionWithdrawalMode(u) && !this.companionSafeContribution(u, target, 0, null, withdrawalTargets))
          return false;
        const def = this.petDefinition(u);
        if (!def || !target || target.hp <= 0 || u.hp <= 0 || u.active === false || (!followUp && (u.cd || 0) > 0))
          return false;
        const ranged = def.role === 'ranged';
        const distance = dist(u, target);
        if (distance > (ranged ? R.balance.companions.petBasicRange : R.balance.companions.petMeleeBasicRange) || !(ranged ? this.rangedLine(u, target) : this.line(u, target)))
          return false;
        const criticalReceipt = this.petCriticalRelease(u, 'basic');
        if (!followUp) u.cd = this.companionBasicInterval(u) / this.companionRallyAttackSpeed(u);
        if (ranged) {
          this.queueFriendlyProjectile(u, {
            id: 'projectile-' + this.s.nextId++,
            x: u.x,
            y: u.y,
            dx: (target.x - u.x) / Math.max(1, distance),
            dy: (target.y - u.y) / Math.max(1, distance),
            target: target.id,
            damage: this.petCriticalConsequence(
              criticalReceipt,
              this.companionAttackDamage(u),
              'damage',
            ),
            source: u.id,
            speed: R.projectileFlight.companion.petBasic[u.petFamily] || R.projectileFlight.companion.petBasic.fallback,
            life: R.balance.friendlyProjectiles.lifeSeconds * 450 /
              (R.projectileFlight.companion.petBasic[u.petFamily] || R.projectileFlight.companion.petBasic.fallback),
            style: 'pet',
            petFamily: u.petFamily,
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
          });
          if (this.s.mode === 'developer')
            this.developerCompanionTrackProjectile(u, 'Basic attack', this.s.projectiles.at(-1));
          this.event('projectileLaunch', {
            actor: 'companion',
            role: 'pet',
            petFamily: u.petFamily,
            source: u.id,
            style: 'magic',
            x: u.x,
            y: u.y,
            target: target.id,
          });
        } else if (
          this.petMeleeBasicDamage(u, target, criticalReceipt)
        ) {
          this.event('melee', {
            actor: 'companion',
            role: 'pet',
            petFamily: u.petFamily,
            source: u.id,
            x: target.x,
            y: target.y,
            target: target.id,
          });
          this.event('petSkill', {
            source: u.id,
            petFamily: u.petFamily,
            skill: 'basic',
            x: target.x,
            y: target.y,
            fromX: u.x,
            fromY: u.y,
            color: def.color,
            shape: 'target',
            radius: 15,
            slot: 0,
            hits: 1,
          });
        }
        return true;
      }
      updatePetCombat(u, target, living, dt) {
        if (this.townBlocksOffense(u)) return false;
        const def = this.petDefinition(u);
        if (!def) {
          this.followPartyMember(u, living, dt);
          return;
        }
        const ranged = def.role === 'ranged',
          cfg = R.balance.companions,
          d = dist(u, target),
          visible = ranged ? this.rangedLine(u, target) : this.line(u, target);
        // Like Soldiers, melee pets can start a legal skill before closing to
        // basic-attack distance. Each skill still owns its range/line checks.
        if (!ranged && visible && this.companionCombatAction(u, target)) return;
        const speed =
          this.companionRallyMoveSpeed(u, 255) *
          this.monsterNightBonuses(u).tempo *
          this.slowMovementFactor(u) *
          this.mireBogMovementFactor(u) *
          this.ashMovementFactor(u);
        const midline = this.hero.class === 'rogue' && !u.order && !this.s.recallActive,
          // Hold basic range until a shorter special can actually be used.
          canCast = ranged && this.ordinaryReady(u, 'skillGlobalCd') &&
            !this.mageSilenceActive(u) && !this._companionCharges?.has(u.id),
          skillReach = Math.min(cfg.petBasicRange,
            canCast && this.ordinaryReady(u, 'skill1Cd') ? def.first.range : Infinity,
            canCast && this.companionSecondSkillUnlocked() && this.ordinaryReady(u, 'skill2Cd')
              ? def.second.range : Infinity),
          reach = !ranged ? cfg.petMeleeBasicRange :
            midline && dist(this.hero, target) > R.rogueFormation.preferred + skillReach
              ? cfg.petBasicRange : skillReach;
        if ((ranged && d < cfg.petRetreatRange) || d > reach || !visible) {
          const point = midline && this._intercepts?.get(u) !== target &&
            this.rogueCombatPoint(u, target, living, reach, ranged ? cfg.petRetreatRange : 0);
          this.follow(
            u,
            point || (ranged ? this.petCombatPoint(u, target, living, reach) : target),
            speed,
            dt,
            point ? this.rogueApproachStop(point, target, reach) : ranged ? cfg.petFollowStop : visible ? 55 : 0,
          );
        }
        // A shorter second skill must not suppress an otherwise usable first/basic.
        const attackDistance = dist(u, target);
        if (attackDistance > (ranged ? cfg.petBasicRange : cfg.petMeleeBasicRange) || !(ranged ? this.rangedLine(u, target) : this.line(u, target))) return;
        if (this.companionCombatAction(u, target)) return;
        if (u.cd > 0) return;
        const criticalReceipt = this.petCriticalRelease(u, 'basic');
        u.cd = this.companionBasicInterval(u) / this.companionRallyAttackSpeed(u);
        if (ranged) {
          this.queueFriendlyProjectile(u, {
            id: 'projectile-' + this.s.nextId++,
            x: u.x,
            y: u.y,
            dx: (target.x - u.x) / Math.max(1, attackDistance),
            dy: (target.y - u.y) / Math.max(1, attackDistance),
            target: target.id,
            damage: this.petCriticalConsequence(
              criticalReceipt,
              this.companionAttackDamage(u),
              'damage',
            ),
            source: u.id,
            speed: R.projectileFlight.companion.petBasic[u.petFamily] || R.projectileFlight.companion.petBasic.fallback,
            life: R.balance.friendlyProjectiles.lifeSeconds * 450 /
              (R.projectileFlight.companion.petBasic[u.petFamily] || R.projectileFlight.companion.petBasic.fallback),
            style: 'pet',
            petFamily: u.petFamily,
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
          });
          if (this.s.mode === 'developer')
            this.developerCompanionTrackProjectile(u, 'Basic attack', this.s.projectiles.at(-1));
          this.event('projectileLaunch', {
            actor: 'companion',
            role: 'pet',
            petFamily: u.petFamily,
            source: u.id,
            style: 'magic',
            x: u.x,
            y: u.y,
            target: target.id,
          });
        } else if (
          this.petMeleeBasicDamage(u, target, criticalReceipt)
        ) {
          this.event('melee', {
            actor: 'companion',
            role: 'pet',
            petFamily: u.petFamily,
            source: u.id,
            x: target.x,
            y: target.y,
            target: target.id,
          });
          this.event('petSkill', {
            source: u.id,
            petFamily: u.petFamily,
            skill: 'basic',
            x: target.x,
            y: target.y,
            fromX: u.x,
            fromY: u.y,
            color: def.color,
            shape: 'target',
            radius: 15,
            slot: 0,
            hits: 1,
          });
        }
      }
    }
    for (const name of Object.getOwnPropertyNames(PartyPets.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(PartyPets.prototype, name),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypePartyPets = api;
})(typeof window !== 'undefined' ? window : globalThis);
