/* Hero profession skills and basic combos. Rules remain authoritative for all four classes. */
(function (root) {
  'use strict';
  function install(Campaign, { R }) {
    // Private intent for one player-requested basic. Preserve the usual
    // basic cooldown, targeting, combo and critical paths without enabling
    // the automatic movement loop in Developer mode.
    const developerTap = Symbol('developer basic');
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    // Enemy-only charged hush is transient; never saved or inherited.
    const rogueEnemySilences = new WeakMap();
    // Remember the best eligible rank at the last tap, never in a save.
    const lastCycleRank = new WeakMap();
    const targetRank = e => e.type === 'boss' ? 2 :
      (e.captain || e.roomCaptain || e.fieldCaptain) ? 1 : 0;
    // Wither spends its full native HP budget each simulation update. Only its
    // damage *presentation* is sampled; no new saved timers or combat rolls.
    const witherVisualDue = new WeakMap();
    // At most two finite mobile performance circles centered on the Rogue.
    // Weakly owned, unsaved and automatically scoped to the active region.
    const rogueMusicStations = new WeakMap();
    // One weak, unsaved, per-actor station-visibility cache. On-demand reads
    // are cheap even when combat asks several times per frame for every ally.
    const rogueStationChecks = new WeakMap();
    // Per-enemy deadlines keyed by the authored plan, never serialized.
    const suppressedPlans = new WeakMap();
    const costs = R.balance.skills.costs,
      cooldowns = R.balance.skills.cooldowns;
    // Adding a hero to the class registry must not silently use Ranger shots,
    // area geometry, critical keys or cooldowns before that class is authored.
    // The fourth class intentionally remains blocked until its combat ships.
    const implementedHeroCombatClasses = new Set(['paladin', 'mage', 'ranger']);
    // Combat installs first. Apply the reduction after the campaign's live
    // armor and aura calculation, without importing its tables into older builds.
    const campaignArmor = Campaign.prototype.enemyArmor;
    if (campaignArmor) Campaign.prototype.enemyArmor = function (enemy) {
      const armor = campaignArmor.call(this, enemy);
      return this._armorBreaks ? this.armorAfterBreak(enemy, armor) : armor;
    };
    // Interpolate authored eight-point tables on the same curve as damage and duration.
    function rangerCurve(values, rank) {
      const index = Math.max(0, Math.min(7, rank - 1)), lower = Math.floor(index);
      return values[lower] + (values[Math.ceil(index)] - values[lower]) * (index - lower);
    }
    class HeroCombat {
      rangerHealSpec(rank) {
        return { amount: (45 + this.power() * .5) * (1 + .15 * (rank - 1)),
          ticks: 2 + Math.floor((rank - 1) / 2), radius: 600, seconds: 5 };
      }
      partyHealTargets() {
        const radius = this.rangerHealSpec(this.skillFormRank(3, true)).radius;
        return [this.hero, ...this.activeLivingParty()].filter(u =>
          dist(this.hero, u) <= radius && this.partyHealEligible(u));
      }
      lastLessonSpec(rank) {
        const cfg = R.classUltimates.ranger.normal;
        return { radius: cfg.radius, duration: cfg.seconds + cfg.step * (rank - 1),
          attackers: 1 + Math.floor((rank - 1) / 3), echo: rangerCurve(cfg.echoes, rank),
          rescue: cfg.rescue + cfg.rescueStep * (rank - 1), treatment: cfg.treatment };
      }
      activeLastLesson() {
        const field = this._lastLesson;
        return field && field.hero === this.hero && field.zone === this.zoneId &&
          field.until > this.s.time + 1e-8 && !this.peace && this.hero.hp > 0 ? field : null;
      }
      startLastLesson(rank) {
        const spec = this.lastLessonSpec(rank);
        this._lastLesson = { ...spec, until: this.s.time + spec.duration,
          hero: this.hero, zone: this.zoneId, rescued: new Set(), cursor: 0 };
        this.event('spell', { actor: 'hero', source: 'hero', class: 'ranger', slot: 8,
          effect: 'last-lesson', radius: spec.radius, x: this.hero.x, y: this.hero.y });
        return true;
      }
      lessonFollowUp(target) {
        const field = this.activeLastLesson();
        if (!field || this.s.recallActive) return;
        const allies = this.activeLivingParty();
        let hits = 0;
        for (let i = 0; i < allies.length && hits < field.attackers; i++) {
          if (target.hp <= 0 || target.hpTarget === 0 || !this.activeLastLesson()) break;
          const u = allies[field.cursor % allies.length];
          field.cursor = (field.cursor + 1) % allies.length;
          if (u.hp <= 0 || dist(this.hero, u) > field.radius || this.concussionActive(u) ||
              this.tacticalScatterState(u) || this._companionCharges?.has(u.id) ||
              this.partyChargeState(u) || !['soldier','archer','pet'].includes(u.type)) continue;
          if (this.companionCoverAttack(u, target, true, true)) hits++;
        }
      }
      lastBreath(u) {
        const field = this.activeLastLesson();
        if (!field || field.rescued.has(u) || dist(u, this.hero) > field.radius ||
            (u !== this.hero && !this.activeLivingParty().includes(u))) return false;
        field.rescued.add(u);
        // An existing primary finishes first. The emergency budget remains
        // with this patient after they leave command range or the field ends.
        (u.supportEffects ||= []).push({ type: 'health', lastBreath: true,
          remaining: u.maxHp * field.rescue / 100, seconds: field.treatment });
        this.event('spell', { actor: 'hero', source: 'hero', class: 'ranger', slot: 8,
          effect: 'last-breath', x: u.x, y: u.y, radius: 38, target: u === this.hero ? 'hero' : u.id });
        return true;
      }
      armorbreakerSpec(rank) {
        const cfg = R.heroTactics.ranger.armorbreaker;
        return { percent: cfg.percent + cfg.percentStep * (rank - 1),
          duration: cfg.duration + cfg.durationStep * (rank - 1) };
      }
      activeArmorBreak(enemy) {
        const mark = this._armorBreaks?.get(enemy);
        return mark && mark.zone === this.zoneId && mark.until > this.s.time + 1e-8 &&
          enemy.hp > 0 && !enemy.neutral &&
          !this.attackResetProtected(enemy) ? mark : null;
      }
      armorAfterBreak(enemy, armor) {
        const mark = this.activeArmorBreak(enemy);
        return mark ? armor * (100 - mark.percent) / 100 : armor;
      }
      applyArmorBreak(enemy, spec) {
        if (enemy.hp <= 0 || enemy.neutral || this.attackResetProtected(enemy)) return;
        this._armorBreaks ||= new Map();
        this._armorBreaks.set(enemy, { ...spec, zone: this.zoneId, until: this.s.time + spec.duration });
      }
      expireArmorBreaks() {
        for (const enemy of this._armorBreaks.keys())
          if (!this.activeArmorBreak(enemy)) this._armorBreaks.delete(enemy);
        if (!this._armorBreaks.size) delete this._armorBreaks;
      }
      shadowPinDuration(rank) {
        const cfg = R.heroTactics.ranger.pin;
        return cfg.seconds + cfg.step * (rank - 1);
      }
      // Only actual death removes an actor. A lethal destination still excludes
      // fresh damage-only targeting, including every automatic basic.
      canControlDying(slot, charged) {
        const cls = this.hero.class;
        if (cls === 'ranger') return slot === 1 || (charged
          ? slot === 7 || slot === 8 : slot === 2 || slot === 6);
        if (cls === 'rogue') return slot > 1 && (slot !== 8 || charged);
        if (cls === 'mage') return slot === 2 || slot === 3 || slot === 4 ||
          slot === 5 || slot === 6 || (slot === 7 && !!this.activeWaterball()) ||
          (slot === 8 && charged);
        return cls === 'paladin' && ((slot === 1 && !charged) || slot === 2 ||
          slot === 4 || (charged && (slot === 3 || slot === 6 || slot === 7)));
      }
      shadowPinned(e) {
        const pin = this._shadowPins?.get(e);
        return !!pin && pin.until > this.s.time + 1e-8 && e.hp > 0 &&
          !e.neutral && !e.returning && !this.attackResetProtected(e);
      }
      pinShadow(e, seconds) {
        if (!e || !(e.hp > 0) || e.neutral || e.returning || this.attackResetProtected(e) ||
            !this.tacticalDirectTargetable(e, true) || this.inTownProtection() || this.peace || this.hero.hp <= 0) return;
        // Keep the actor's AI, targeting, attacks and support clocks running.
        this._shadowPins ||= new Map();
        this._shadowPins.set(e, { x: e.x, y: e.y, until: this.s.time + seconds });
        this.event('shadowPin', { actor: 'hero', class: 'ranger', slot: 2, x: e.x, y: e.y });
      }
      settleShadowPins() {
        if (this.peace || this.hero.hp <= 0 || this.inTownProtection()) {
          delete this._shadowPins;
          return;
        }
        // Scripted displacements can bypass move(). Never undo a protected reset.
        for (const [e, pin] of this._shadowPins) {
          if (!this.shadowPinned(e) || !this.zone().enemies.includes(e)) this._shadowPins.delete(e);
          else { e.x = pin.x; e.y = pin.y; }
        }
        if (!this._shadowPins.size) delete this._shadowPins;
      }
      silverThreadSpec(rank, tired = 0) {
        return { count: 1 + Math.floor((rank - 1) / 2),
          seconds: (3 + .5 * (rank - 1)) * R.heroTactics.ranger.thread.durationByStacks[tired] };
      }
      tiredStacks() {
        if (!R.heroTactics.ranger.thread.tiredEnabled || !this._tired) return 0;
        let count = 0;
        for (const expiry of this._tired) if (expiry > this.s.time + 1e-8) count++;
        return count;
      }
      isAbducted(unit) {
        return !!this._threads?.has(unit);
      }
      // Estimate one straight-line intercept from the last completed enemy step.
      // Never steer a released projectile or transfer its aim to a different actor.
      rangerArrowAim(target, speed, origin = this.hero) {
        const h = origin, x = target.x - h.x, y = target.y - h.y;
        const sample = !this.shadowPinned(target) && this._threadMotion?.get(target);
        const direction = (x, y) => {
          const d = Math.max(1, Math.hypot(x, y));
          return { dx: x / d, dy: y / d };
        };
        if (sample && sample.dt > 0 && this.s.time - sample.time < .15) {
          const vx = (target.x - sample.x) / sample.dt, vy = (target.y - sample.y) / sample.dt;
          const a = speed * speed - vx * vx - vy * vy;
          if (a > speed * speed * .5) {
            const b = x * vx + y * vy;
            const t = (b + Math.sqrt(b * b + a * (x * x + y * y))) / a;
            if (t < 1.2 && this.rangedLine(h, { x: target.x + vx * t, y: target.y + vy * t }))
              return direction(x + vx * t, y + vy * t);
          }
        }
        return direction(x, y);
      }
      piercingArrowDirection(target) {
        const { dx, dy } = this.rangerArrowAim(target, R.projectileFlight.hero.rangerBasic);
        const length = Math.hypot(dx, dy);
        return length ? { dx: dx / length, dy: dy / length } : { dx: 1, dy: 0 };
      }
      piercingArrowTargets(rank) {
        return 2 + Math.floor((rank - 1) / 2);
      }
      rangerGearRain(recall = false) {
        const h = this.hero, cfg = R.heroTactics.ranger.gear;
        if (h.class !== 'ranger' || !h.rangerGearTraining.rain || h.chargedCd[4] > 0 ||
            this.peace || h.hp <= 0 || h.deathRollHeld || h.keeperHeld ||
            this.s.challenge.pending || this.s.challenge.gameOver || this.inMillhavenSanctuary() ||
            this.townBlocksOffense(h) || this.mageSilenceActive(h) || this.concussionActive(h)) return false;
        const rank = cfg.rainRank[h.rangerGearTraining.rain], spec = this.arrowRainSpec(rank);
        const encounters = this.chargedEncounterSnapshot();
        const foes = this.zone().enemies.filter(e => e.aggro && dist(e,h) <= spec.radius &&
          this.automaticHeroTargetAllowed(e) && this.rainTargetAllowed(e, encounters));
        if (!foes.length || (!recall &&
            foes.filter(e => dist(e,h) <= cfg.surroundRadius).length < cfg.surroundCount)) return false;
        h.chargedCd[4] = this.skillCooldown(5, true);
        return this.releaseArrowRain(foes, spec, this.power() * (1 + .15 * (rank - 1)), null, encounters);
      }
      rangerGearPierce(target, tier) {
        const h = this.hero, cfg = R.heroTactics.ranger.gear, rank = cfg.pierceRank[tier];
        if (!rank || h.cd[6] > 0 || this.random() >= cfg.pierceChance) return false;
        const arrow = R.heroTactics.ranger.piercingArrow;
        h.cd[6] = this.skillCooldown(7, false);
        this.queueFriendlyProjectile(h, {
          id: 'projectile-' + this.s.nextId++, source: 'hero', slot: 7,
          style: 'arrow', effect: 'piercing-shot', x: h.x, y: h.y, target: target.id,
          damage: this.power() * arrow.damage * (1 + .15 * (rank - 1)),
          speed: R.projectileFlight.hero.rangerBasic, piercing: true,
          ...this.piercingArrowDirection(target),
          pierceFlight: { origin: {x:h.x,y:h.y,hp:h.hp}, remaining: arrow.travel,
            cap: this.piercingArrowTargets(rank), hits: 0, touched: [] },
        });
        this.event('projectileLaunch', {actor:'hero', class:'ranger', source:'hero',
          style:'arrow', slot:7, count:1, x:h.x, y:h.y, target:target.id,
          targetX:target.x, targetY:target.y});
        return true;
      }
      arrowRainSpec(rank) {
        const cfg = R.advancedCharges[5].ranger;
        return { radius: cfg.radius + cfg.radiusStep * (rank - 1),
          targets: Math.min(R.heroAreaTargetCaps[5].charged, cfg.targets + Math.floor(rank / 2)),
          slow: cfg.slow + cfg.slowStep * (rank - 1), flight: cfg.flight, damage: cfg.damage };
      }
      rainTargetAllowed(e, encountersAtStart, origin = this.hero) {
        return e.hp > 0 && !this.interiorAttackBlocked(origin, e) && !e.neutral && !e.returning &&
          !this.attackResetProtected(e) && !this.inMillhavenSanctuary(e) &&
          this.tacticalDirectTargetable(e, true) && !this.invalidChargedOpener(e, encountersAtStart) &&
          this.tacticalRogueLeashAllows(e, this.hero, e.type === 'boss' ? R.balance.bossTerritory : 500);
      }
      releaseArrowRain(targets, spec, power, criticalExecution, encountersAtStart) {
        const { x, y } = this.hero;
        const drops = targets.sort((a,b) => dist(a,this.hero) - dist(b,this.hero) || this.idOrder(a,b))
          .slice(0, spec.targets).map(enemy => {
            const sample = !this.shadowPinned(enemy) && this._threadMotion?.get(enemy);
            const lead = sample?.dt > 0 && this.s.time - sample.time < .15 ? spec.flight / sample.dt : 0;
            return { x: enemy.x + (lead ? (enemy.x - sample.x) * lead : 0),
              y: enemy.y + (lead ? (enemy.y - sample.y) * lead : 0) };
          });
        (this._heroSkillEffects ||= []).push({
          kind: 'arrow-rain', origin: { x, y }, zone: this.zoneId, deaths: this.s.statistics.deaths,
          due: this.s.time + spec.flight, drops, damage: power * spec.damage,
          slow: this.criticalHeroValue(criticalExecution, spec.slow, 'slowDuration'),
          weaken: this.weakenFactor(this.hero), criticalExecution, encountersAtStart,
        });
        // Cosmetic shafts have no simulation objects, targets or critical rolls.
        this.event('chargedArea', { actor: 'hero', source: 'hero', class: 'ranger', slot: 5,
          effect: 'arrow-rain', x, y, radius: spec.radius, flight: spec.flight,
          // Draw the two shafts side by side around their shared impact point.
          drops: drops.flatMap(({x,y}) => [{x: x - 4, y}, {x: x + 4, y}]) });
        return true;
      }
      resolveArrowRain(f) {
        // Only the landing points are fixed at release. Each occupant receives at most one pair.
        const resolved = new Set();
        const radius = R.balance.friendlyProjectiles.hitRadius;
        for (const drop of f.drops) {
          if (!this.heroSkillEffectLive(f)) break;
          let e = null, nearest = Infinity;
          for (const foe of this.zone().enemies) {
            const gap = dist(drop, foe);
            if (gap > radius || gap >= nearest || resolved.has(foe) ||
                !this.rainTargetAllowed(foe, f.encountersAtStart, f.origin)) continue;
            e = foe;
            nearest = gap;
          }
          if (!e) continue;
          resolved.add(e);
          for (let arrow = 0; arrow < 2 && e.hp > 0 && this.heroSkillEffectLive(f); arrow++) {
            const landed = this.damage(e, f.damage / 2, 'hero', {
              arrowRain: true, control: true, area: true, skillShape: 'area', projectileWeakenFactor: f.weaken,
              encountersAtStart: f.encountersAtStart, criticalExecution: f.criticalExecution,
            });
            if (landed && e.hp > 0) this.applySlow(e, f.slow);
            this.event('projectileImpact', { actor: 'hero', source: 'hero', class: 'ranger', slot: 5,
              effect: 'arrow-rain', style: 'arrow', charged: true, landed: !!landed,
              x: drop.x, y: drop.y, target: e.id });
          }
        }
      }
      arrowVolleySpec(rank) {
        const cfg = R.heroTactics.ranger.volley;
        return { arrows: 3 + Math.floor((rank - 1) / 2),
          radius: cfg.radius + cfg.radiusStep * (rank - 1), perTarget: cfg.perTarget };
      }
      autoArrowVolley(target) {
        const h = this.hero, rank = this.skillFormRank(2, true);
        if (!rank || !this.skillReady(2, true) || this.mageSilenceActive(h) ||
            !this.threadEligible(target) || dist(h, target) > this.heroSkillRange(2, true)) return false;
        const encounters = this.chargedEncounterSnapshot();
        if (this.invalidChargedOpener(target, encounters)) return false;
        // The basic already checked line of fire and chose a legal target. Do not
        // retarget, walk, prepare a charge, or compete with the player's queue.
        const critical = this._criticalPartyNative?.release(this, 'hero/ranger/2-charged', 'hero');
        const damage = this.power() * R.heroTactics.ranger.volley.damage * (1 + .15 * (rank - 1));
        h.chargedCd[1] = this.skillCooldown(2, true);
        return this.releaseArrowVolley(target, rank, damage, critical, encounters);
      }
      releaseArrowVolley(target, rank, damage, criticalReceipt, encountersAtStart) {
        const h = this.hero, speed = R.projectileFlight.hero.rangerCharged;
        const { arrows, radius, perTarget } = this.arrowVolleySpec(rank);
        const others = this.zone().enemies.filter(e =>
          e !== target && this.threadEligible(e) && dist(target, e) <= radius &&
          this.automaticHeroTargetAllowed(e) && !this.invalidChargedOpener(e, encountersAtStart) &&
          this.rangedLine(h, e)
        ).sort((a,b) => dist(target,a) - dist(target,b) || this.idOrder(a,b));
        const foes = [target, ...others.slice(0, arrows - 1)];
        const total = Math.min(arrows, foes.length * perTarget);
        const amount = this.criticalHeroValue(criticalReceipt, damage, 'damage');
        this.engage(target);
        // One shaft per foe per round, with extras starting at the selected enemy.
        // Offset nocks along the bow so simultaneous arrows converge independently.
        for (const [i, foe] of foes.entries()) {
          const count = Math.floor(total / foes.length) + (i < total % foes.length ? 1 : 0);
          const d = Math.max(1, dist(h, foe));
          for (let j = 0; j < count; j++) {
            const offset = (j - (count - 1) / 2) * Math.min(11, d / 6);
            let origin = { x: h.x - offset * (foe.y - h.y) / d, y: h.y + offset * (foe.x - h.x) / d };
            if (offset && !this.rangedSegment(h, origin)) origin = h;
            this.queueFriendlyProjectile(h, {
              id: 'projectile-' + this.s.nextId++, source: 'hero', slot: 2, style: 'arrow',
              x: origin.x, y: origin.y, ...this.rangerArrowAim(foe, speed, origin),
              target: foe.id, damage: amount, speed, charged: true, area: true, automaticVolley: true,
              life: (R.chargedSkills.second.ranger.range + radius) *
                R.balance.friendlyProjectiles.lifeSeconds / speed,
              ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
              ...(encountersAtStart ? { encountersAtStart } : {}),
            });
          }
        }
        this.event('chargedArea', {
          slot: 2, class: 'ranger', actor: 'hero', source: 'hero', effect: 'arrow-volley',
          shape: 'circle', projectileVolley: true, x: h.x, y: h.y, fromX: h.x, fromY: h.y,
          angle: Math.atan2(target.y - h.y, target.x - h.x), target: target.id,
          radius, hits: 0, arrows: total,
        });
        return true;
      }
      // Binding is control. Volley, Piercing Arrow and snap damage still require a damageable target.
      threadEligible(e, binding = false) {
        return e && e.hp > 0 && !e.neutral && !e.returning &&
          !this.attackResetProtected(e) && this.tacticalDirectTargetable(e, binding);
      }
      bindSilverThread(p, primary, point) {
        if (this.inTownProtection() || this.peace || this.hero.hp <= 0) return;
        const { rank, excluded, length } = p.thread;
        if (this.shadowPinned(primary) || excluded.includes(primary.id)) return;
        const { count, seconds } = this.silverThreadSpec(rank, R.heroTactics.ranger.thread.tiredEnabled ? p.thread.tired : 0);
        const priority = e => this.enemyHealProfile(e) ? 0 :
          this.enemyHealLeader(e) || e.form === 'ringleader' ? 1 : 2;
        const nearby = count === 1 ? [] : this.zone().enemies
          .filter(e => e !== primary && !this.shadowPinned(e) && !excluded.includes(e.id) && this.threadEligible(e, true) &&
            this.automaticHeroTargetAllowed(e) && dist(point, e) <= R.heroTactics.ranger.thread.radius &&
            this.line(point, e))
          .sort((a, b) => priority(a) - priority(b) || dist(point, a) - dist(point, b) || this.idOrder(a, b))
          .slice(0, count - 1);
        const threads = new Map();
        for (const e of [primary, ...nearby]) {
          if (!this.threadEligible(e, true)) continue;
          if (e !== primary) {
            if (this.skillBlocks(e, 'area', { source: 'hero', criticalExecution: p.criticalExecution })) {
              p.thread.blocked = true;
              continue;
            }
            this.engage(e, true);
          }
          threads.set(e, {
            length: e === primary && e.id === p.target ? length : dist(this.hero, e),
            until: this.s.time + seconds, blocked: 0, damage: p.damage * 2,
            weaken: p.weakenAtRelease, x: e.x, y: e.y,
          });
        }
        if (!threads.size) return;
        this._threads = threads;
        if (R.heroTactics.ranger.thread.tiredEnabled) {
          // One expiry per successful group. At the cap neither timer restarts.
          const active = this._tired?.filter(expiry => expiry > this.s.time + 1e-8) || [];
          if (active.length < 2) active.push(this.s.time + R.heroTactics.ranger.thread.tiredSeconds);
          this._tired = active;
        }
        this.event('threadBind', { actor: 'hero', class: 'ranger', slot: 1, x: point.x, y: point.y, count: threads.size });
        return true;
      }
      snapThread(e) {
        const t = this._threads?.get(e);
        if (!t) return;
        this._threads.delete(e);
        if (!this._threads.size) delete this._threads;
        if (!this.threadEligible(e) || this.inTownProtection() || this.peace ||
            this.hero.hp <= 0) return;
        this.event('threadSnap', { actor: 'hero', class: 'ranger', slot: 1, x: e.x, y: e.y,
          angle: Math.atan2(this.hero.y - e.y, this.hero.x - e.x) });
        this.damage(e, t.damage, 'hero', { threadSnap: true, projectileWeakenFactor: t.weaken });
      }
      vaultDistance(rank) {
        const cfg = R.advancedCharges[6].ranger;
        return cfg.leap + cfg.leapStep * this.heroControlSteps(rank);
      }
      startVault(target, rank) {
        const h = this.hero, gap = dist(h, target);
        const dx = gap ? (h.x - target.x) / gap : -1;
        const dy = gap ? (h.y - target.y) / gap : 0;
        h.order = null;
        this._vault = { zone: this.zoneId, deaths: this.s.statistics.deaths,
          dx, dy, distance: this.vaultDistance(rank), elapsed: 0, seconds: R.advancedCharges[6].ranger.seconds };
      }
      advanceVault(dt) {
        const v = this._vault, h = this.hero;
        if (!this.heroSkillEffectLive(v) || this.inMillhavenSanctuary()) {
          delete this._vault;
          return;
        }
        const step = v.distance * Math.min(dt, v.seconds - v.elapsed) / v.seconds;
        v.elapsed += dt;
        const at = d => ({ x: h.x + v.dx * d, y: h.y + v.dy * d });
        // Clip against the same full-width terrain as walking, without axis sliding.
        let length = step;
        const clear = p => !this.masonRooted(h) && !this.barricadeCrossing(h,p) && this.clearSegment(h,p);
        if (!clear(at(step))) {
          let hi = step;
          length = 0;
          while (hi - length > .1) {
            const mid = (length + hi) / 2;
            if (clear(at(mid))) length = mid;
            else hi = mid;
          }
        }
        const end = at(length);
        h.x = end.x;
        h.y = end.y;
        v.landing = length < step || v.elapsed + 1e-8 >= v.seconds;
      }
      finishVault() {
        delete this._vault;
        this.event('heroDisplace', { actor: 'hero', class: 'ranger', slot: 6, charged: true,
          effect: 'vault-land', x: this.hero.x, y: this.hero.y });
        if (this._threads)
          for (const e of [...this._threads.keys()]) this.snapThread(e);
      }
      // Only voluntary Ranger travel reels in a line. Movement by a victim can
      // create slack but never changes its length. Vaulting Shot alone overrides walking speed.
      pullThreads(start, dt, vaulting = false) {
        const h = this.hero;
        if (this.peace || h.hp <= 0 || this.inTownProtection()) {
          delete this._threads;
          delete this._tired;
          return;
        }
        // The leap can pull only as far as the Ranger actually traveled.
        const travel = dist(h, start);
        const cap = vaulting ? travel : (h.speed + this.heroTalentSpeedBonus() + this.heroPassiveSpeedBonus()) *
            this.slowMovementFactor(h) * this.mireBogMovementFactor(h) * this.ashMovementFactor(h) * dt;
        if (!vaulting && travel && [...this._threads].some(([e, t]) => this.threadEligible(e, true) &&
            !(e.type === 'boss' && e.family === 'mine') && dist(h, e) > Math.max(t.length, dist(start, e)) + 1e-6)) {
          if (travel > cap) {
            h.x = start.x + (h.x - start.x) * cap / travel;
            h.y = start.y + (h.y - start.y) * cap / travel;
          }
        }
        for (const [e, t] of this._threads) {
          if (!this.threadEligible(e, true)) { this._threads.delete(e); continue; }
          const d = dist(h, e), delta = d - dist(start, e);
          t.length = Math.max(0, t.length + Math.min(0, delta));
          const over = d - t.length;
          if (over > 1e-6 && (delta > 0 || t.blocked > 0)) {
            if (e.type === 'boss' && e.family === 'mine') {
              if (!vaulting) this.snapThread(e);
              continue;
            }
            const step = Math.min(over, cap, Math.max(0, delta) + (t.blocked ? cap : 0));
            this.move(e, h, step, 1);
            // Count only progress toward the Ranger. Sliding sideways cannot clear a snag.
            const cfg = R.heroTactics.ranger.thread;
            const progress = d - dist(e, h);
            t.blocked = progress + 1e-8 < step * cfg.minimumProgress ? t.blocked + dt : 0;
            if (!vaulting && t.blocked + 1e-8 >= cfg.obstructionSeconds) {
              this.snapThread(e);
              continue;
            }
          } else if (over <= 1e-6) t.blocked = 0;
          t.x = e.x;
          t.y = e.y;
        }
        if (!this._threads?.size) delete this._threads;
      }
      settleThreads() {
        // Native movement, including authored movement outside move(), may
        // consume slack. Roll back only the portion beyond the tether.
        for (const [e, t] of this._threads) {
          if (!this.threadEligible(e, true)) { this._threads.delete(e); continue; }
          const h = this.hero, d = dist(e, h), limit = Math.max(t.length, dist(t, h));
          if (d > limit + 1e-6) {
            const q = { x: h.x + (e.x - h.x) * limit / d, y: h.y + (e.y - h.y) * limit / d };
            const safe = this.clearSegment(t, q) ? q : t;
            e.x = safe.x;
            e.y = safe.y;
          }
          if (this.s.time + 1e-8 >= t.until) this.snapThread(e);
        }
        if (!this._threads?.size) delete this._threads;
      }
      tacticMilestones(rank) {
        if (this.hero.class === 'paladin' || this.hero.class === 'mage')
          return Math.max(0, Math.min(8, rank || 1) - 1);
        return Math.floor(Math.max(1, rank || 1) / 2);
      }
      // Opt-in action-specific critical enhancement; unchanged OFF mechanics.
      criticalHeroValue(receipt, original, lever, bounds) {
        return receipt?.critical
          ? this._criticalPartyNative.enhance(receipt, original, lever, bounds)
          : original;
      }
      mageSilenceActive(unit) {
        if (this.tacticalStatus(unit, 'silence')) return true;
        const field = this.hero.silenceField;
        return (
          !!field &&
          field.zone === this.zoneId &&
          field.until > this.s.time &&
          dist(unit, field) <= field.radius &&
          // One release deadline for the whole party, including late arrivals.
          ((field.casterUntil ?? field.until) > this.s.time ||
            (unit !== this.hero && !this.s.party.includes(unit)))
        );
      }
      castEarthSurge(target, from, steps, power, scale, criticalReceipt) {
        const cfg = R.heroTactics.mage.earthSurge, hero = this.hero;
        const center = { x: target.x, y: target.y };
        const angle = Math.atan2(center.y - from.y, center.x - from.x);
        const damage = (power * cfg.damage + cfg.flatDamage) * scale;
        const duration = this.criticalHeroValue(criticalReceipt,
          cfg.weaken + cfg.weakenStep * steps, 'weakenDuration');
        // Freeze the fan at impact. A lethal primary cannot move its origin.
        const zone = this.zone(), deaths = this.s.statistics.deaths;
        const victims = zone.enemies.filter(e => {
          if (e === target || e.hp <= 0 || e.neutral || this.attackResetProtected(e) ||
              dist(center, e) > cfg.radius) return false;
          const dx = e.x - center.x, dy = e.y - center.y;
          return dx * Math.cos(angle) + dy * Math.sin(angle) + 1e-9 >=
            Math.hypot(dx, dy) * Math.cos(cfg.halfAngle) && this.line(center, e);
        });
        let hits = 0;
        for (const e of [target, ...victims]) {
          const action = this.mageInterruptAction(e);
          const landed = this.damage(e, damage, 'hero', {
            area: e !== target, control: true, skillShape: e === target ? 'single' : 'area', criticalExecution: criticalReceipt,
          });
          if (this.hero !== hero || this.zone() !== zone || this.s.statistics.deaths !== deaths ||
              hero.hp <= 0 || this.peace) return true;
          if (!landed) continue;
          if (++hits === 1) hero.haste = cfg.haste + steps * cfg.hasteStep;
          if (e.hp <= 0) continue;
          if (action) this.interruptEnemyAction(e, action, null, 0);
          this.applyWeaken(e, 1, duration);
        }
        this.event('spell', {
          actor: 'hero', class: 'mage', slot: 6, source: 'hero', effect: 'earthSurge',
          shape: 'cone', ...center, fromX: center.x, fromY: center.y, angle,
          halfAngle: cfg.halfAngle, radius: cfg.radius, hits, target: target.id,
        });
        return true;
      }
      castImplosion(target, rank, steps, damage, criticalReceipt) {
        // Snapshot the center before damage, even if the primary dies or moves.
        const center = { x: target.x, y: target.y };
        const area = R.advancedCharges[5].mage, cfg = R.heroTactics.mage.implosion;
        const radius = area.radius + area.radiusStep * steps;
        const victims = this.zone().enemies.filter(e =>
          e.hp > 0 && !e.neutral && !this.attackResetProtected(e) &&
          dist(e, center) <= radius && this.line(this.hero, e))
          .sort((a, b) => Number(b === target) - Number(a === target) ||
            dist(a, center) - dist(b, center) || this.idOrder(a, b))
          .slice(0, R.heroAreaTargetCaps[5].normal);
        const hits = [], hero = this.hero, zone = this.zoneId, deaths = this.s.statistics.deaths;
        const changed = () => this.hero !== hero || this.zoneId !== zone ||
          this.s.statistics.deaths !== deaths || hero.hp <= 0 || this.peace;
        for (const enemy of victims) {
          if (this.damage(enemy, damage, 'hero', {
            area: true, control: true, skillShape: 'area', criticalExecution: criticalReceipt,
          })) hits.push({ enemy, x: enemy.x, y: enemy.y });
          if (changed()) return true;
        }
        this.event('spell', {
          actor: 'hero', class: 'mage', slot: 5, effect: 'implosion', source: 'hero',
          ...center, radius, target: target.id,
          contacts: hits.map(({ enemy, x, y }) => ({ target: enemy.id, x, y })),
        });
        const seconds = this.heroConcussionSeconds(rank);
        for (const { enemy } of hits) {
          if (enemy.hp <= 0 || !this.zone().enemies.includes(enemy)) continue;
          const gap = dist(enemy, center);
          // The center and already clustered enemies have no inward travel left.
          if (gap <= cfg.spacing) {
            this.applyConcussion(enemy, seconds * this.ordinaryStatusResidual(enemy), true);
            continue;
          }
          const distance = Math.min(gap - cfg.spacing,
            this.criticalHeroValue(criticalReceipt, gap * cfg.pullFraction, 'pushDistance'));
          const fromX = enemy.x, fromY = enemy.y;
          if (this.ordinaryKnockback(hero, enemy, distance, true,
              { terrainImpact: true, seconds, pullTo: center }) && !changed())
            this.event('heroDisplace', {
              actor: 'hero', class: 'mage', slot: 5, effect: 'implosion',
              fromX, fromY, x: enemy.x, y: enemy.y, target: enemy.id,
            });
          if (changed()) return true;
        }
        return true;
      }
      paladinWeakenSpec(rank, form = 'tap') {
        const cfg = R.heroTactics.paladin.weaken[form];
        const level = Math.max(1, Math.min(8, Math.floor(rank || 1)));
        return { stacks: cfg.baseStacks + cfg.extraRanks.filter(min => level >= min).length,
          duration: cfg.duration + (level - 1) * cfg.durationStep };
      }
      weakenEnemy(e, rank, criticalReceipt = null, form = 'tap') {
        const spec = this.paladinWeakenSpec(rank, form);
        return this.applyWeaken(e, spec.stacks,
          this.criticalHeroValue(criticalReceipt, spec.duration, 'weakenDuration'));
      }
      // Dreadmaw's approved one-time cleanup. Existing cooldown debt and
      // committed actions stay. Continuous Mage field exposure can recur.
      cleanseEnemyNegativeConditions(e) {
        this.clearMageSuppression(e);
        this.clearWeaken(e);
        this.cleanseConcussion(e);
        this.clearControl(e);
        delete e.tauntUntil;
        delete e.mageFractures;
        delete e.fractureUntil;
        delete e.fractureFraction;
        this.clearRogueEnemyConditions(e);
      }
      // These actor-scoped effects also end on a full encounter reset.
      // Do not invoke the combat cleanse's Concussion grace or phase logic.
      clearRogueEnemyConditions(e) {
        rogueEnemySilences.delete(e);
        this.clearWither(e);
        witherVisualDue.delete(e);
      }
      rogueWeakenStacks(fraction) {
        // Compatibility migration, not final Rogue balance: nearest 10 points.
        return Math.max(1, Math.min(7, Math.round(fraction * 10 + 1e-9)));
      }
      fractureState(e) {
        // One independent, expiring contribution per Mage technique.
        if (!e.mageFractures) return (e.fractureUntil || 0) > this.s.time
          ? { fraction: e.fractureFraction || 0, count: 1, until: e.fractureUntil }
          : { fraction: 0, count: 0, until: 0 };
        let fraction = 0, count = 0, until = 0;
        for (const key of ['fracture', 'rupture', 'cataclysm']) {
          const effect = e.mageFractures[key];
          if (!effect || effect.until <= this.s.time) continue;
          fraction += effect.fraction;
          count++;
          until = Math.max(until, effect.until);
        }
        return { fraction, count, until };
      }
      fractureEnemy(e, fraction, duration, technique = 'fracture') {
        if (!['fracture', 'rupture', 'cataclysm'].includes(technique)) return;
        const effects = e.mageFractures || (e.mageFractures = {});
        // Refresh only this technique. A repeat never adds another copy.
        effects[technique] = { fraction, until: this.s.time + duration };
        const state = this.fractureState(e);
        e.fractureFraction = state.fraction;
        e.fractureUntil = state.until;
      }
      shieldPush(e, push, rank = 1, terrainImpact = true, releaseFactor) {
        const from = { x: e.x, y: e.y };
        if (!this.ordinaryKnockback(this.hero, e, push, true,
          { terrainImpact, releaseFactor, seconds: this.heroConcussionSeconds(rank) })) return false;
        this.event('heroDisplace', {
          actor: 'hero', class: this.hero.class, x: e.x, y: e.y,
          fromX: from.x, fromY: from.y, target: e.id,
        });
        return true;
      }
      // A live special warning is not an ordinary ranged aim or a Rogue maneuver.
      mageInterruptAction(enemy) {
        const a = enemy?.telegraph;
        return a && a.timer > 0 && !a.rogueMove && !a.valeMeleeCounter ? a : null;
      }
      // Only single-enemy forms. A primary on a cone, chain or song is not enough.
      controlAim(slot, charged) {
        switch (this.hero.class) {
          case 'paladin':
            return charged ? null : slot === 2 ? 'weaken' : slot === 4 ? 'taunt' : null;
          case 'mage':
            return charged ? (slot === 6 ? 'wither' : null) :
              slot === 2 ? 'slow' : slot === 3 ? 'interrupt' : slot === 4 ? 'fracture' : null;
          case 'ranger':
            if (slot === 6) return 'repel';
            return charged ? (slot === 1 ? 'hawk' : slot === 7 ? 'armorbreak' : null) :
              slot === 2 ? 'pin' : null;
          default: return null;
        }
      }
      // Prefer an actual telegraph. Basic ranged aim stores a point, and
      // ordinary pursuit has no persistent victim, so proximity is an estimate.
      controlThreat(e, gap) {
        const aim = e.telegraph || e.rangedAim;
        const id = aim?.targetId;
        const point = Number.isFinite(aim?.x) && Number.isFinite(aim?.y) ? aim : e;
        let victim = null, distance = point === e ? gap : dist(point, this.hero);
        if (id !== 'hero' && !(e.tauntUntil > this.s.time && !aim)) {
          for (const u of this.s.party) {
            if (u.active === false || !(u.hp > 0) || (id != null && id !== u.id)) continue;
            const d = dist(point, u);
            if (id != null || d < distance) {
              victim = u;
              distance = d;
            }
          }
        }
        const risk = victim ? 1 - Math.min(1, (victim.hpTarget ?? victim.hp) / Math.max(1, victim.maxHp)) : 0;
        const interval = (e.type === 'boss' ? R.bossCadence.basicCooldown :
          this.enemyRanged(e) ? 1.4 : R.balance.enemyMeleeBasicInterval) *
          (e.frenzy ? R.ringleaderScaling.frenzyCooldown : 1) * (e.captainAttackRate || 1) *
          (e.quotaOvertime > 0 ? 0.75 : 1);
        return { victim, risk, distance, pressure: (e.damage || 1) / Math.max(0.1, interval) };
      }
      controlAimScore(kind, e, gap) {
        if (kind === 'interrupt') {
          const action = this.mageInterruptAction(e);
          if (!action) return -1;
          const spare = action.timer - gap / R.heroTactics.mage.interrupt.projectileSpeed;
          if (spare <= 0) return 0;
          return (e.damage || 1) * (action.damage || 1) * (1 + 0.25 / (0.25 + spare));
        }
        if (kind === 'hawk') return this.hawkRetreatKind(e) ? 1 : 0;
        if (kind === 'fracture') {
          let allies = 0;
          for (const u of this.s.party)
            if (u.active !== false && u.hp > 0 && this._tacticalPartyTargets?.get(u.id) === e.id) allies++;
          const refresh = e.mageFractures?.fracture?.until > this.s.time + 1;
          return (e.hpTarget ?? e.hp) * (1 + allies) * (refresh ? 0.25 : 1);
        }
        if (kind === 'wither') {
          const healing = e.supportHeal?.remaining > 0 || e.hybridSelfHeal ||
            (e.telegraph?.secondWind && !e.secondWindCancelled);
          return e.maxHp * (1 + (healing ? 2 : 0) * this.rogueEnemyHealingFactor(e));
        }
        if (kind === 'armorbreak') {
          const armor = this.enemyArmor(e);
          // Spend the debuff on unbroken armor first. If all are marked,
          // compare their remaining armor, including current leader bonuses.
          return armor > 0 ? (this.activeArmorBreak(e) ? armor / (1 + armor) : 1 + armor) : 0;
        }
        if (kind === 'pin') {
          const { risk, distance, pressure } = this.controlThreat(e, gap);
          const threat = pressure * (1 + risk) / (100 + distance);
          // Prefer a fresh root, then melee threats close to a party member.
          return (this.shadowPinned(e) ? 0 : 2) + (this.enemyRanged(e) ? 0 : 1) +
            threat / (1 + threat);
        }
        if (kind === 'repel')
          return (e.motion ? 0.1 : 1) * (this.enemyRanged(e) ? 0.6 : 1) *
            Math.sqrt(e.damage || 1) / (50 + gap);
        const { victim, risk, distance, pressure } = this.controlThreat(e, gap);
        if (kind === 'taunt')
          return (e.tauntUntil > this.s.time ? 0.1 : 1) * (victim ? 3 + 5 * risk : 1) * Math.sqrt(pressure);
        if (kind === 'weaken') {
          const stacks = this.paladinWeakenSpec(this.hero.skills[1]).stacks;
          return pressure * Math.min(stacks, 7 - this.weakenState(e).count) * (1 + 0.15 * risk);
        }
        return pressure * (1 + risk) * (this.enemyRanged(e) ? 0.75 : 1) /
          ((100 + distance) * (1 + (e.slow > 0 ? e.slowStacks || 1 : 0)));
      }
      // One pass over already legal candidates at acquisition only. No
      // simulation tick, route search, combat roll or persistent target cache.
      chooseControlTarget(kind, candidates, touch = false) {
        if (!kind || !candidates.length) return null;
        if (candidates.length === 1) return candidates[0];
        let best = null, score = -Infinity, nearest = Infinity, active = false;
        for (const e of candidates) {
          const engaged = !touch && !!(e.aggro || e.telegraph || e.rangedAim);
          if (active && !engaged) continue;
          const gap = dist(e, this.hero);
          const value = this.controlAimScore(kind, e, gap);
          if ((engaged && !active) || value > score || (value === score && !touch &&
              (gap < nearest || (gap === nearest && this.idOrder(e, best) < 0)))) {
            best = e;
            score = value;
            nearest = gap;
            active = engaged;
          }
        }
        return best;
      }
      tacticalSkillTarget(range, warningOnly = false) {
        const selected = this.selectedHeroTarget();
        const valid = (e) =>
          e.hp > 0 &&
          !e.neutral &&
          !this.attackResetProtected(e) &&
          this.tacticalDirectTargetable(e, true) &&
          dist(e, this.hero) <= range &&
          this.line(this.hero, e) &&
          (!warningOnly || this.mageInterruptAction(e));
        const targets = this.zone()
          .enemies.filter(valid)
          .sort((a, b) => dist(a, this.hero) - dist(b, this.hero) || this.idOrder(a, b));
        return targets.find(e => e.hpTarget !== 0 && e.id === selected?.id) ||
          (warningOnly && this.chooseControlTarget('interrupt', targets.filter(e => e.hpTarget !== 0))) ||
          targets.find(e => e.hpTarget !== 0) || targets[0] || null;
      }
      clearMageSuppression(e) {
        suppressedPlans.delete(e);
      }
      magePlanSuppressed(e, plan) {
        return (suppressedPlans.get(e)?.get(plan) ?? -Infinity) > this.s.time;
      }
      interruptEnemyAction(enemy, action, criticalReceipt = null,
        baseRecovery = R.heroTactics.mage.interrupt.enemyRecovery, suppression = 0) {
        if (!enemy.telegraph && !enemy.rangedAim) return false;
        if (action && enemy.telegraph !== action && enemy.rangedAim !== action) return false;
        // Selective Mage suppression must match a still-eligible preparation.
        if (suppression > 0 && (!action || this.mageInterruptAction(enemy) !== action)) return false;
        if (enemy.telegraph) {
          // Interrupt exactly the current warned action. An authored
          // multi-stage boss sequence retains its later, separately
          // warned attacks instead of silently losing the entire phase.
          const interrupted = enemy.telegraph;
          // Only a Mage bolt matching the live warning can restrict a FUTURE
          // selection. Existing queued stages and native clocks stay intact.
          const plan = suppression > 0 && action === interrupted && !interrupted.rogueMove &&
            (interrupted.captainSkill && interrupted.captainProfile === enemy.captainProfile
              ? R.roomCaptains[enemy.captainProfile]?.attacks[interrupted.index]
              : enemy.type === 'boss' && interrupted.family === enemy.family &&
                R.attacks[enemy.family]?.[interrupted.index]);
          if (plan) {
            const deadlines = suppressedPlans.get(enemy) || new Map();
            deadlines.set(plan, this.s.time + this.criticalHeroValue(criticalReceipt, suppression, 'cooldownDebt'));
            suppressedPlans.set(enemy, deadlines);
          }
          enemy.telegraph = this.advanceQueuedAttack(enemy);
          if (enemy.family === 'mine' && interrupted.index !== 1 && enemy.telegraph?.index === 1)
            this.prepareMineWorksPreview(enemy);
          if (enemy.telegraph) {
            this.event(
              'warning',
              enemy.telegraph.anonymousCast
                ? { family: enemy.family, anonymousCast: true }
                : { family: enemy.family },
            );
          } else if (!plan) {
            const recovery = this.criticalHeroValue(criticalReceipt, baseRecovery, 'cooldownDebt');
            if (this.enemyBasicClock(enemy) === 'basicCd')
              enemy.cd = Math.max(enemy.cd || 0, recovery);
            if (!enemy.captain && !enemy.roomCaptain)
              enemy.specialCd = Math.max(enemy.specialCd || 0, recovery);
          }
        } else if (enemy.rangedAim) {
          enemy.rangedAim = null;
          enemy.cd = Math.max(enemy.cd || 0, this.criticalHeroValue(criticalReceipt, baseRecovery, 'cooldownDebt'));
        }
        return true;
      }
      launchTargetedHeroSkill(enemy, slot, damage, style, extra) {
        const hero = this.hero,
          distance = Math.max(1, dist(hero, enemy));
        this.engage(enemy);
        this.queueFriendlyProjectile(this.hero, {
          id: 'projectile-' + this.s.nextId++,
          x: hero.x,
          y: hero.y,
          dx: (enemy.x - hero.x) / distance,
          dy: (enemy.y - hero.y) / distance,
          target: enemy.id,
          source: 'hero',
          slot,
          damage,
          style,
          speed: R.balance.friendlyProjectiles.skillSpeed,
          ...extra,
        });
        this.event('projectileLaunch', {
          actor: 'hero',
          class: hero.class,
          source: 'hero',
          slot,
          style,
          x: hero.x,
          y: hero.y,
          target: enemy.id,
        });
      }
      // Ranger ultimates distribute real arrows across a bounded number of
      // enemies rather than recreating the former shared immunity attack.
      // Legacy flight fixture for Weaken and delayed-projectile compatibility.
      // Neither form of Skill 8 launches arrows.
      launchHuntArrow(enemy, damage, charged = false, delay = 0, receipt = null, criticalReceipt = null) {
        const hero = this.hero,
          distance = Math.max(1, dist(hero, enemy));
        this.queueFriendlyProjectile(this.hero, {
          id: 'projectile-' + this.s.nextId++,
          x: hero.x,
          y: hero.y,
          dx: (enemy.x - hero.x) / distance,
          dy: (enemy.y - hero.y) / distance,
          target: enemy.id,
          damage,
          source: 'hero',
          slot: 8,
          // An Ultimate hunt is area coverage even when a shaft has one target.
          skillShape: 'area',
          ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
          style: 'arrow',
          speed: R.projectileFlight.hero.rangerHunt,
          life: 650 * R.balance.friendlyProjectiles.lifeSeconds / R.projectileFlight.hero.rangerHunt,
          delay,
          charged,
          ...(delay > 0 ? { rangerDelayedLaunch: true } : {}),
          ...(receipt ? { encountersAtStart: receipt } : {}),
        });
        // A queued delayed Hunt arrow has not left the Ranger yet.
        // Record its launch only when updateProjectiles releases its collider.
        if (delay <= 0) this.event('projectileLaunch', {
          actor: 'hero',
          class: 'ranger',
          source: 'hero',
          slot: 8,
          style: 'arrow',
          charged,
          x: hero.x,
          y: hero.y,
          target: enemy.id,
        });
      }
      huntTargets(target, radius, count) {
        if (!target || target.hp <= 0) return [];
        return [
          target,
          ...this.zone()
            .enemies.filter(
              (enemy) =>
                enemy !== target &&
                enemy.hp > 0 && enemy.hpTarget !== 0 &&
                !enemy.neutral &&
                !this.attackResetProtected(enemy) &&
                dist(enemy, target) <= radius &&
                this.line(this.hero, enemy),
            )
            .sort((a, b) => dist(a, target) - dist(b, target) || this.idOrder(a, b)),
        ].slice(0, count);
      }
      waterballSpec(rank) {
        const cfg = R.classUltimates.mage.normal, steps = Math.max(0, Math.min(8, rank) - 1);
        return { reduction: cfg.reduction + cfg.reductionStep * steps,
          duration: cfg.duration + cfg.durationStep * steps,
          dizzy: cfg.dizzy + cfg.dizzyStep * steps };
      }
      activeWaterball() {
        const w = this._waterball;
        return w && w.hero === this.hero && w.zone === this.zoneId && this.hero.hp > 0 &&
          this.s.time < w.until ? w : null;
      }
      nextMageJump(from, radius, visited, receipt, water) {
        let nearest = null, best = radius;
        for (const e of this.zone().enemies) {
          if (e.hp <= 0 || (!water && e.hpTarget === 0) || e.neutral || visited.has(e) || this.attackResetProtected(e) ||
              this.invalidChargedOpener(e, receipt)) continue;
          const distance = dist(from, e);
          if (distance > best || (nearest && distance === best && this.idOrder(e, nearest) >= 0)) continue;
          const territory = e.type === 'boss' ? R.balance.bossTerritory : 500;
          if (!this.tacticalRogueLeashAllows(e, from, territory) || !this.line(from, e)) continue;
          nearest = e;
          best = distance;
        }
        return nearest;
      }
      castMageChain(target, scale, steps, power, charged = false, receipt = null, criticalReceipt = null) {
        if (!target) return false;
        const cfg = charged ? R.classUltimates.mage.chargedChain : R.classUltimates.mage.chain;
        const radius = cfg.radius + (cfg.radiusStep || 0) * steps;
        const hero = this.hero, zone = this.zone(), deaths = this.s.statistics.deaths;
        const water = this.activeWaterball();
        const visited = new Set(), chain = [];
        let enemy = target, from = hero, hits = 0, blocker = null, interceptFrom = null;
        for (let index = 0; enemy && index < cfg.targets; index++) {
          visited.add(enemy);
          // Snapshot the living contact before damage. A kill can remove
          // the victim immediately without moving or breaking the next jump.
          const point = { x: enemy.x, y: enemy.y, hp: enemy.hp };
          const coefficient = index === 0 ? cfg.primaryDamage : index === 1
            ? cfg.secondaryDamage : cfg.tertiaryDamage || cfg.extraDamage;
          const contact = {};
          // After a block, walk the remaining legal path without engaging
          // those enemies. Only an actual next victim supplies a damage roll.
          const landed = this.damage(blocker || enemy,
            this.criticalHeroValue(criticalReceipt, power * coefficient * scale, 'damage'), 'hero', {
              area: true, skillShape: 'area', criticalExecution: criticalReceipt,
              control: !!water, mageRelay: interceptFrom || from, chainContact: contact,
              chainIntercept: !!blocker, encountersAtStart: receipt,
            });
          if (this.hero !== hero || this.zone() !== zone || this.s.statistics.deaths !== deaths ||
              hero.hp <= 0 || this.peace) return true;
          if (!landed && !contact.blocked) break;
          if (landed) {
            hits++;
            if (water) this.applyDizzy(blocker || enemy, water.dizzy);
          }
          if (blocker) {
            chain[chain.length - 1].intercepted++;
            if (blocker.hp <= 0 || blocker.hpTarget === 0 || !zone.enemies.includes(blocker)) break;
          } else {
            chain.push({ x: point.x, y: point.y, target: enemy.id, blocked: !!contact.blocked });
            if (contact.blocked) {
              blocker = enemy;
              interceptFrom = from;
              chain[chain.length - 1].intercepted = 0;
              if (blocker.hpTarget === 0) break;
            }
          }
          from = point;
          if (index + 1 < cfg.targets) enemy = this.nextMageJump(from, radius, visited, receipt, water);
        }
        this.event(charged ? 'chargedArea' : 'spell', {
          actor: 'hero', source: 'hero', class: 'mage', slot: 7, charged,
          water: !!water, shape: 'chain',
          effect: water ? (charged ? 'abyssal-torrent' : 'razor-current')
            : (charged ? 'arcane-chainstorm' : 'arcane-chain'),
          x: target.x, y: target.y, target: target.id, fromX: hero.x, fromY: hero.y,
          radius, hits, chain,
        });
        return true;
      }
      castHeroUltimate(target, scale, steps, power, charged = false, receipt = null, criticalReceipt = null) {
        const hero = this.hero;
        const cfg = R.classUltimates[hero.class][charged ? 'charged' : 'normal'];
        const radius = cfg.radius + (cfg.radiusStep || 0) * steps;
        let hits = 0, healed = false;
        if (hero.class === 'ranger') {
          return charged && this.launchCountermand(target, power * scale, receipt, criticalReceipt);
        } else {
          // Cap instant hit count to keep massive packs dangerous. Always
          // prioritize the explicitly selected Mage target for primary damage.
          const center = hero.class === 'paladin' ? hero : target;
          const eligible = this.zone().enemies.filter(
            (e) =>
              e.hp > 0 && (e.hpTarget !== 0 || (hero.class === 'mage' && charged)) &&
              !e.neutral &&
              !this.attackResetProtected(e) &&
              dist(e, center) <= radius &&
              this.line(hero, e),
          );
          const foes = (
            hero.class === 'mage'
              ? [
                  target,
                  ...eligible
                    .filter((e) => e !== target)
                    .sort((a, b) => dist(a, center) - dist(b, center) || this.idOrder(a, b)),
                ]
              : eligible.sort((a, b) => dist(a, hero) - dist(b, hero) || this.idOrder(a, b))
          ).slice(0, cfg.maxTargets);
          for (const foe of foes) {
            const coefficient =
              hero.class === 'paladin'
                ? cfg.damage
                : foe === target
                  ? cfg.primaryDamage
                  : cfg.splashDamage;
            if (
              !this.damage(foe, this.criticalHeroValue(hero.class === 'mage' && !charged ? criticalReceipt : null, power * coefficient * scale, 'damage'), 'hero', {
                area: true, control: hero.class === 'mage' && charged, skillShape: 'area', criticalExecution: criticalReceipt,
                ...(receipt ? { encountersAtStart: receipt } : {}),
              })
            )
              continue;
            if (hero.class === 'mage' && charged)
              this.fractureEnemy(
                foe,
                cfg.fracture + steps * cfg.fractureStep,
                this.criticalHeroValue(criticalReceipt, cfg.fractureDuration + steps * cfg.fractureDurationStep, 'vulnerabilityDuration'),
                'cataclysm',
              );
            hits++;
          }
          if (hero.class === 'paladin') {
            const seconds = cfg.healSeconds;
            healed = this.startOathHeal(hero, this.criticalHeroValue(charged ? null : criticalReceipt,
              hero.maxHp * (cfg.heal + cfg.healStep * steps), 'healAmount'), seconds);
            const living = [
              hero,
              ...this.activeLivingParty().filter(
                (ally) => dist(ally, hero) <= radius && this.line(hero, ally),
              ),
            ];
            const resistance = cfg.statusResistance + cfg.statusResistanceStep * steps;
            const until = this.s.time + this.criticalHeroValue(charged ? criticalReceipt : null,
              cfg.wardDuration + cfg.wardStep * steps, 'wardDuration');
            for (const ally of living) {
              if (ally !== hero && this.startOathHeal(ally,
                  this.criticalHeroValue(charged ? null : criticalReceipt,
                    ally.maxHp * (cfg.allyHeal + cfg.allyHealStep * steps), 'healAmount'), seconds)) healed = true;
              if (cfg.cleanse) this.shortenOrdinaryStatus(ally, resistance);
              this.applyWard(ally, charged ? 'lastBastion' : 'sanctuary',
                cfg.wardReduction + cfg.wardReductionStep * steps, until, resistance);
            }
          }
        }
        const center = hero.class === 'paladin' ? hero : target;
        if (charged)
          this.event('chargedArea', {
            actor: 'hero',
            class: hero.class,
            slot: 8,
            ...(hero.class === 'paladin' ? { healed } : {}),
            effect: hero.class === 'paladin' ? 'last-bastion' : 'arcane-cataclysm',
            shape: 'circle',
            x: center.x,
            y: center.y,
            fromX: hero.x,
            fromY: hero.y,
            radius,
            hits,
          });
        else
          this.event('spell', {
            actor: 'hero',
            class: hero.class,
            source: 'hero',
            slot: 8,
            ...(hero.class === 'paladin' ? { hits, healed } : {}),
            x: center.x,
            y: center.y,
            radius,
            target: target?.id,
          });
        return true;
      }
      castChargedAdvanced(slot, target, rank, scale, steps, power, encountersAtStart, criticalReceipt = null) {
        const cfg = R.advancedCharges?.[slot]?.[this.hero.class];
        if (!cfg) return false;
        const hero = this.hero;
        const start = { x: hero.x, y: hero.y };
        const radius = (cfg.radius || 0) + (cfg.radiusStep || 0) * steps;
        const eligible = (enemy, center = hero, range = radius) =>
          enemy.hp > 0 && (enemy.hpTarget !== 0 || cfg.push || cfg.slow || cfg.weaken) &&
          !enemy.neutral &&
          !this.attackResetProtected(enemy) &&
          dist(enemy, center) <= range &&
          this.line(hero, enemy);
        const foes = radius
          ? this.zone()
              .enemies.filter((enemy) => eligible(enemy))
              .sort(
                (a, b) =>
                  (slot === 7 && b === target ? 1 : 0) - (slot === 7 && a === target ? 1 : 0) ||
                  dist(a, hero) - dist(b, hero) ||
                  this.idOrder(a, b),
              )
              .slice(
                0,
                slot === 5
                  ? R.heroAreaTargetCaps[5].charged
                  : slot === 7 && hero.class === 'paladin'
                    ? R.heroAreaTargetCaps[7].paladinCharged
                    : Infinity,
              )
          : [];
        const deal = (enemy, amount, area = false, piercing = false) =>
          this.damage(enemy, amount, 'hero', {
            area, control: !!(cfg.push || cfg.slow || cfg.weaken || cfg.antiHeal), skillShape: area ? 'area' : 'single',
            criticalExecution: criticalReceipt,
            ...(piercing ? { piercing: true } : {}),
            ...(encountersAtStart ? { encountersAtStart } : {}),
          });
        // Only the two capped Paladin pulses need individual contact art.
        // Preserve locations before Oath Strike moves the victims.
        const contacts = hero.class === 'paladin' && (slot === 5 || slot === 7) ? [] : null;
        const pulse = (effect, hits, x = hero.x, y = hero.y, r = radius) =>
          this.event('chargedArea', {
            slot,
            class: hero.class,
            actor: 'hero',
            source: 'hero',
            effect,
            shape: 'circle',
            x,
            y,
            radius: r,
            fromX: hero.x,
            fromY: hero.y,
            hits,
            ...(contacts ? { contacts } : {}),
          });
        const launch = (enemy, damage, style, extra = {}) => {
          const d = Math.max(1, dist(hero, enemy));
          this.queueFriendlyProjectile(this.hero, {
            id: 'projectile-' + this.s.nextId++,
            x: hero.x,
            y: hero.y,
            dx: (enemy.x - hero.x) / d,
            dy: (enemy.y - hero.y) / d,
            target: enemy.id,
            damage,
            source: 'hero',
            slot,
            speed: style === 'beam' ? 1000 : R.projectileFlight.hero.rangerCharged,
            ...(style === 'arrow' ? { life: 620 * R.balance.friendlyProjectiles.lifeSeconds / R.projectileFlight.hero.rangerCharged } : {}),
            style,
            charged: true,
            ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            ...(style === 'beam' ? { originX: hero.x, originY: hero.y } : {}),
            ...(encountersAtStart ? { encountersAtStart } : {}),
            ...extra,
            ...(style === 'arrow' && extra.delay > 0 ? { rangerDelayedLaunch: true } : {}),
          });
          // Do not report a delayed arrow as launched at burst admission.
          if (!(style === 'arrow' && extra.delay > 0)) this.event('projectileLaunch', {
            actor: 'hero',
            class: hero.class,
            source: 'hero',
            slot,
            charged: true,
            style: style === 'beam' ? 'magic' : style,
            beam: style === 'beam',
            x: hero.x,
            y: hero.y,
            target: enemy.id,
          });
        };
        if (slot === 5) {
          let hits = 0;
          for (const enemy of foes) {
            if (deal(enemy, power * cfg.damage * scale, true)) {
              contacts?.push({ x: enemy.x, y: enemy.y, target: enemy.id });
              if (hero.class === 'paladin' && cfg.weaken) this.weakenEnemy(enemy, rank, criticalReceipt, 'wave');
              if (hero.class === 'mage' && enemy.hp > 0)
                this.shieldPush(enemy, this.criticalHeroValue(criticalReceipt, cfg.push + cfg.pushStep * this.heroControlSteps(rank), 'pushDistance'), rank);
              hits++;
            }
          }
          pulse(hero.class === 'paladin' ? 'consecrated-wave' : 'winter-ring', hits);
          return true;
        }
        if (slot === 6) {
          if (hero.class === 'paladin') {
            let hits = 0;
            for (const enemy of this.zone()
              .enemies.filter((e) => eligible(e, hero, cfg.radius + cfg.radiusStep * steps))
              .sort((a, b) => this.idOrder(a, b))) {
              if (deal(enemy, power * cfg.damage * scale, true)) {
                if (enemy.hp > 0) this.shieldPush(enemy, this.criticalHeroValue(criticalReceipt, cfg.push + cfg.pushStep * this.heroControlSteps(rank), 'pushDistance'), rank);
                hits++;
              }
            }
            pulse('vanguard-impact', hits, start.x, start.y, cfg.radius + cfg.radiusStep * steps);
          } else if (hero.class === 'mage') {
            if (deal(target, power * cfg.damage * scale)) {
              if (target.hp > 0 && hero === this.hero && this.zone().enemies.includes(target)) {
                const form = this.arcaneCompressionAtRank(rank);
                form.seconds = this.criticalHeroValue(criticalReceipt, form.seconds, 'witherDuration');
                this.applyWither(target, form.seconds, form.antiHeal, {
                  remaining: target.maxHp * form.dotFraction, criticalReceipt, encountersAtStart,
                });
              }
              this.event('spell', { actor: 'hero', class: 'mage', slot: 6, charged: true,
                effect: 'compression', target: target.id, x: target.x, y: target.y });
            }
          } else {
            launch(target, this.criticalHeroValue(criticalReceipt, power * cfg.damage * scale, 'damage'), 'arrow', {
              ...this.rangerArrowAim(target, R.projectileFlight.hero.rangerCharged),
              effect: 'vault-shot', vaultOrigin: { x: hero.x, y: hero.y, hp: hero.hp },
            });
            this.startVault(target, rank);
          }
          return true;
        }
        if (slot === 7) {
          if (hero.class === 'mage')
            return this.castMageChain(target, scale, steps, power, true, encountersAtStart, criticalReceipt);
          if (hero.class === 'ranger') {
            launch(target, this.criticalHeroValue(criticalReceipt, power * cfg.damage * scale, 'damage'), 'arrow', {
              piercing: true, armorBreak: this.armorbreakerSpec(rank),
            });
          } else {
            let hits = 0;
            for (const enemy of foes)
              if (deal(enemy, power * cfg.damage * scale, true)) {
                contacts?.push({ x: enemy.x, y: enemy.y, target: enemy.id });
                if (hero.class === 'paladin' && enemy.hp > 0)
                  this.shieldPush(enemy, cfg.push + cfg.pushStep * this.heroControlSteps(rank), rank);
                hits++;
              }
            pulse(hero.class === 'paladin' ? 'oath-strike' : 'sigil-storm', hits);
          }
          return true;
        }
        if (slot === 8)
          return this.castHeroUltimate(target, scale, steps, power, true, encountersAtStart, criticalReceipt);
        return false;
      }
      nextBasicCombo(targetId) {
        const cfg = R.basicAttackCombo || { steps: 3, resetSeconds: 4, multipliers: [1, 1.1, 1.2] };
        if (
          this.basicComboClass !== this.hero.class ||
          this.basicComboTargetId !== targetId ||
          this.s.time - this.basicComboAt > cfg.resetSeconds
        )
          this.basicComboStep = 0;
        this.basicComboClass = this.hero.class;
        this.basicComboTargetId = targetId;
        this.basicComboStep = (this.basicComboStep % cfg.steps) + 1;
        this.basicComboAt = this.s.time;
        return {
          step: this.basicComboStep,
          multiplier: cfg.multipliers?.[this.basicComboStep - 1] || 1,
        };
      }
      resetBasicCombo() {
        this.basicComboStep = 0;
        this.basicComboAt = -1e9;
        this.basicComboClass = this.hero.class;
        this.basicComboTargetId = null;
      }
      basicFinisherRange(heroClass = this.hero.class, rank = this.skillFormRank(1, false)) {
        const def = R.basicAttackCombo?.finisher?.[heroClass];
        return def ? def.range + (def.rangeStep || 0) * Math.max(0, Math.min(8, rank || 1) - 1) : 0;
      }
      basicFinisherHalfAngle(heroClass = this.hero.class, rank = this.skillFormRank(1, false)) {
        const def = R.basicAttackCombo?.finisher?.[heroClass];
        return def?.halfAngle != null ? def.halfAngle + (def.halfAngleStep || 0) * Math.max(0, Math.min(8, rank || 1) - 1) : 0;
      }
      basicComboFinisher(
        target,
        from,
        baseDamage,
        source = 'hero',
        heroClass = this.hero.class,
        automatic = false,
        projectileWeakenFactor = undefined,
        releaseRange = undefined,
        criticalExecution = null,
        impact = target,
      ) {
        const cfg = R.basicAttackCombo?.finisher,
          def = cfg?.[heroClass];
        if (!target || !def) return 0;
        const resonance = def.effect === 'resonant-shot',
          origin = resonance ? impact : from,
          range = releaseRange ?? this.basicFinisherRange(heroClass),
          halfAngle = this.basicFinisherHalfAngle(heroClass);
        const angle = Math.atan2(target.y - from.y, target.x - from.x),
          delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
        let hits = 0;
        for (const e of this.zone()
          .enemies.filter(
            (e) =>
              e !== target &&
              (!automatic || this.automaticHeroTargetAllowed(e)) &&
              e.hp > 0 && e.hpTarget !== 0 &&
              !e.neutral &&
              dist(e, origin) <= range &&
              (resonance || Math.abs(delta(Math.atan2(e.y - from.y, e.x - from.x), angle)) <= halfAngle) &&
              this.line(origin, e),
          )
          .sort((a, b) => this.idOrder(a, b))) {
          if (
            this.damage(e, baseDamage * (cfg.secondaryMultiplier || 0.55), source, {
              area: true, projectileWeakenFactor, criticalExecution,
            })
          )
            hits++;
        }
        this.event('basicComboFinisher', {
          class: heroClass,
          effect: def.effect,
          ...(resonance
            ? { shape: 'circle', x: impact.x, y: impact.y, radius: range }
            : { shape: 'cone', x: target.x, y: target.y, fromX: from.x, fromY: from.y,
                angle, range, halfAngle }),
          hits,
          targetId: target.id,
        });
        return hits;
      }
      // Legacy MP cost stays executable behind resourceMode for reversible restoration.
      skillManaCost(slot, rank = this.hero.skills[slot - 1] || 1, charged = false) {
        if (!R.resourceMode.manaEnabled) return 0;
        if (charged) {
          const fraction = R.chargedSkills?.manaFractions?.[slot];
          if (fraction) return Math.max(1, Math.ceil(this.hero.maxMp * fraction));
        }
        if (slot === 1) return 0;
        return Math.ceil(costs[slot] * (1 + R.manaBalance.rankCostGrowth * Math.max(0, rank - 1)));
      }
      skillCooldown(slot, charged = false, target = null) {
        if (slot === 8 && this.hero.class === 'ranger')
          return R.classUltimates.ranger[charged ? 'charged' : 'normal'].recovery * (1 - this.heroCooldownReduction());
        if (this.hero.class === 'ranger' && slot === 2) {
          if (charged) return R.heroTactics.ranger.volley.recovery * (1 - this.heroCooldownReduction());
          const cfg = R.heroTactics.ranger.pin;
          const leader = target && (target.type === 'boss' || target.captain || target.roomCaptain || target.fieldCaptain);
          return (leader ? cfg.leaderRecovery : cfg.recovery) * (1 - this.heroCooldownReduction());
        }
        if (this.hero.class === 'rogue') {
          const base = (charged ? R.rogueHeroFoundation.chargedCooldowns :
            R.rogueHeroFoundation.normalCooldowns)[slot];
          return base > 0 ? base * (1 - this.heroCooldownReduction()) : Infinity;
        }
        if (this.hero.class === 'paladin' && (slot === 4 || slot === 8)) {
          const cfg = slot === 4
            ? R.heroTactics.paladin[charged ? 'grandJudgment' : 'judgment']
            : R.classUltimates.paladin[charged ? 'charged' : 'normal'];
          return cfg.recovery * (1 - this.heroCooldownReduction());
        }
        if (this.hero.class === 'mage' && slot === 6) {
          const cfg = charged ? R.advancedCharges[6].mage : R.heroTactics.mage.earthSurge;
          return cfg.recovery * (1 - this.heroCooldownReduction());
        }
        const first = R.chargedSkills.first;
        const base =
          slot === 1
            ? charged
              ? first.chargedSeconds[this.hero.class]
              : this.hero.class === 'paladin' ? first.paladinNormalSeconds :
                this.hero.class === 'ranger' ? R.heroTactics.ranger.thread.cooldown : first.normalSeconds
            : !R.resourceMode.manaEnabled && charged
              ? R.cooldownBalance.chargedSeconds[slot] || cooldowns[slot]
              : slot === 3 && this.hero.class === 'paladin' && !charged
                ? R.heroTactics.paladin.shield.recovery
                : cooldowns[slot];
        return Number.isFinite(base) && base > 0
          ? base * (1 - this.heroCooldownReduction())
          : Infinity;
      }
      skillPreparationTime(slot) {
        return R.chargedSkills.heroPreparation[this.hero.class]?.[slot] ?? R.chargedSkills.holdSeconds;
      }
      basicSkillCooldown() {
        return R.chargedSkills.first.basicSeconds * (1 - this.heroCooldownReduction());
      }
      independentSkillForms(slot) {
        // Approved independent forms, including both Mage chain spells.
        switch (this.hero.class) {
          case 'paladin': return slot === 1 || slot === 3 || slot === 4 || slot === 5 || slot === 6 || slot === 7 || slot === 8;
          case 'mage': return [1, 2, 3, 4, 5, 6, 7, 8].includes(slot);
          case 'ranger': return [1, 2, 3, 4, 5, 6, 7, 8].includes(slot);
          case 'rogue': return slot === 1 || slot === 3 || slot === 5 || slot === 8;
          default: return false;
        }
      }
      heroControlWait(slot, charged, ordinary) {
        const h = this.hero, i = slot - 1;
        const wait = (key, value) => Math.max(0, (value || 0) -
          (ordinary && !this.concussionActive(h) ? h.dizzyDebt?.[key + i] || 0 : 0));
        const tap = wait('tap', h.cd[i]);
        if (!charged) return tap;
        const hold = wait('hold', h.chargedCd?.[i]);
        return this.independentSkillForms(slot) ? hold : Math.max(tap, hold);
      }
      reserveHeroControl() {
        const h = this.hero, stunned = this.concussionActive(h);
        if (h.dizzyDebt && !Object.keys(h.dizzyDebt).length) delete h.dizzyDebt;
        if (!h.dizzyDebt && !stunned) return;
        if (stunned && !(h.basicCd > 0)) this.reserveControlRoll(h, 'basicCd');
        for (let i = 0; i < h.skills.length; i++) {
          for (const charged of [false, true]) {
            if (!this.skillFormRank(i + 1, charged)) continue;
            if ((stunned || this.heroControlWait(i + 1, charged, false) > 0) &&
                this.heroControlWait(i + 1, charged, true) <= 1e-9)
              this.reserveControlRoll(h, (charged ? 'hold' : 'tap') + i);
          }
        }
      }
      skillFormWait(slot, charged = false) {
        const crit = this.hero.controlRolls?.[(charged ? 'hold' : 'tap') + (slot - 1)]?.critical;
        const wait = this.heroControlWait(slot, charged, crit);
        return wait <= 1e-9 ? 0 : wait;
      }
      countermandSpec(rank) {
        const cfg = R.classUltimates.ranger.charged;
        return { radius: cfg.radius + (rank - 1) * cfg.radiusStep,
          duration: cfg.seconds + (rank - 1) * cfg.step };
      }
      launchCountermand(target, power, receipt, criticalExecution) {
        const rank = this.skillFormRank(8, true), cfg = R.classUltimates.ranger.charged;
        const f = {
          kind: 'hawk', route: 'countermand', rank, ...this.countermandSpec(rank),
          x: this.hero.x, y: this.hero.y, anchor: target, targetId: target.id,
          zone: this.zoneId, deaths: this.s.statistics.deaths, receipt, criticalExecution,
          arrival: this.criticalHeroValue(criticalExecution, power * cfg.arrival, 'damage'),
          retaliation: this.criticalHeroValue(criticalExecution, power * cfg.retaliation, 'damage'),
        };
        (this._heroSkillEffects ||= []).push(f);
        this.countermandEvent(f, 'launch');
        return true;
      }
      countermandEvent(f, phase, to = f) {
        this.event('heroHawk', { wingTime: this.s.time, actor: 'hero', class: 'ranger', slot: 8, charged: true,
          phase, x: to.x, y: to.y, fromX: f.x, fromY: f.y, angle: f.angle,
          targetId: to.id ?? f.targetId });
      }
      countermandEligible(e, f) {
        return e.hp > 0 && !e.neutral && !e.returning &&
          !this.attackResetProtected(e) && this.tacticalDirectTargetable(e, true) &&
          (!f || !this.invalidChargedOpener(e, f.receipt));
      }
      countermandCovers(e) {
        const f = this._countermand;
        return !!f && this.heroSkillEffectLive(f) && !this.inMillhavenSanctuary() &&
          dist(e, f.anchor) <= f.radius && !this.interiorAttackBlocked(f.anchor, e) && this.countermandEligible(e, f);
      }
      countermandAttempt(e) {
        if (!this.countermandCovers(e)) return;
        const f = this._countermand;
        this.countermandEvent(f, 'retaliation', e);
        this.countermandStrike(f, e, true);
      }
      countermandStrike(f, e, retaliation) {
        this.damage(e, retaliation ? f.retaliation : f.arrival, 'hero', {
          hawkImpact: true, automaticHawk: retaliation, countermandOrigin: { x: e.x, y: e.y },
          skillShape: 'single', encountersAtStart: f.receipt, criticalExecution: f.criticalExecution,
        });
      }
      countermandAnchor(f) {
        const enemies = this.zone().enemies;
        if (this.countermandEligible(f.anchor, f.left === undefined ? null : f) && enemies.includes(f.anchor)) return true;
        const selected = this.selectedHeroTarget()?.id ?? this.s.heroTarget;
        const priority = e => e.id === selected ? 0 : e.type === 'boss' ? 1 :
          this.enemyHealLeader(e) ? 2 : e.form === 'ringleader' ? 3 : this.enemyHealProfile(e) ? 4 : 5;
        const next = enemies.filter(e => dist(e, f.anchor) <= f.radius && !this.interiorAttackBlocked(f.anchor, e) &&
          this.countermandEligible(e, f) && this.automaticHeroTargetAllowed(e))
          .sort((a,b) => priority(a)-priority(b) || dist(a,f.anchor)-dist(b,f.anchor) ||
            this.idOrder(a,b))[0];
        if (!next) return false;
        f.anchor = next;
        f.targetId = next.id;
        return true;
      }
      advanceCountermand(f, dt, cfg) {
        if (f.left !== undefined) f.left -= dt;
        if (f.left <= 1e-9 || !this.countermandAnchor(f) ||
            (f.left === undefined && this.interiorAttackBlocked(f, f.anchor))) {
          delete this._countermand;
          f.returning = true;
          return true;
        }
        const speed = cfg.speed + (f.rank - 1) * cfg.speedStep;
        if (f.left === undefined) {
          const gap = dist(f, f.anchor), step = dt * speed;
          f.angle = Math.atan2(f.anchor.y - f.y, f.anchor.x - f.x);
          if (gap > step) {
            f.x += Math.cos(f.angle) * step;
            f.y += Math.sin(f.angle) * step;
            this.countermandEvent(f, 'flight');
            return true;
          }
          f.x = f.anchor.x;
          f.y = f.anchor.y;
          // Let the ordinary deflection admit the encounter, but never grant
          // a field or a substitute opener against a protected leader.
          if (this.invalidChargedOpener(f.anchor, f.receipt)) {
            this.countermandStrike(f, f.anchor, false);
            f.returning = true;
            return true;
          }
          f.left = f.duration;
          this._countermand = f;
          this.countermandEvent(f, 'impact');
          this.countermandStrike(f, f.anchor, false);
          if (!this.countermandAnchor(f)) {
            delete this._countermand;
            f.returning = true;
          }
          return true;
        }
        // The field follows the enemy. Only the bird orbits it, flying
        // across to a successor without resetting the timer or striking again.
        const angle = (f.duration - f.left) * 4;
        const dx = f.anchor.x + 54 * Math.cos(angle) - f.x;
        const dy = f.anchor.y + 38 * Math.sin(angle) - f.y;
        const fraction = Math.min(1, dt * speed / (Math.hypot(dx,dy) || 1));
        f.x += dx * fraction;
        f.y += dy * fraction;
        f.angle = Math.atan2(dy,dx);
        this.countermandEvent(f, 'flight');
        return true;
      }
      hawkAway() {
        return !!this._heroSkillEffects?.some(f => f.kind === 'hawk');
      }
      hawkDizzy(rank) {
        const cfg = R.chargedSkills.first.ranger;
        return { stacks: Math.ceil(rank / 2), seconds: cfg.dizzySeconds + cfg.dizzyStep * (rank - 1) };
      }
      applyHawkDizzy(target, rank) {
        if (target.immune > 0 || this.peace) return;
        const { stacks, seconds } = this.hawkDizzy(rank);
        // #965 splits the old cooldown status into Dizzy and damage-only Slow.
        // Its native resolver owns critical reservations, debt and the stack cap.
        const duration = seconds - R.cooldownBalance.slowDurationBonusSeconds;
        // One Wither per hit, using this hit's resisted duration even if a
        // longer Dizzy was already active. No periodic damage component.
        const contact = {};
        for (let i = 0; i < stacks; i++) {
          if (!this.applyDizzy(target, duration, contact)) break;
        }
        if (contact.appliedDuration > 0)
          this.applyWither(target, contact.appliedDuration, R.chargedSkills.first.ranger.witherFraction);
      }
      skillReady(slot, charged = false) {
        // A live arrow reserves only the manual tap. Removal on miss or zone exit releases it.
        if (slot === 1 && this.hero.class === 'ranger' &&
            (charged ? this.hawkAway() : this.s.projectiles.some(p => p.thread))) return false;
        return this.skillFormWait(slot, charged) <= 0 && (!this.concussionActive(this.hero) ||
          !!this.hero.controlRolls?.[(charged ? 'hold' : 'tap') + (slot - 1)]?.critical);
      }
      // Auto basics may cover a nearer lawful enemy while a deliberate selection
      // remains outside BASIC reach. Never clear/replace that selection: manual
      // skill targeting, locks and skill-approach orders keep their own authority.
      // Explicitly targeted auto calls never redirect to another foe.
      automaticBasicNearbyFallbackAllowed(selected, range, targetId = null) {
        return (targetId === null || targetId === undefined) &&
          (!selected || dist(selected, this.hero) > range);
      }
      // Target selection is transient: no changes to campaign saves or difficulty.
      // A held Target locks the current foe even while dodging beyond selection range.
      selectedHeroTarget() {
        const id = this.manualHeroTargetId;
        if (!id) return null;
        const enemy =
          this.manualHeroTargetZone === this.zoneId
            ? this.zone().enemies.find((e) => e.id === id)
            : null;
        if (
          this.peace ||
          this.hero.hp <= 0 ||
          this.s.challenge?.pending ||
          this.s.challenge?.gameOver ||
          !enemy ||
          enemy.hp <= 0 ||
          enemy.neutral ||
          this.attackResetProtected(enemy) ||
          !this.tacticalDirectTargetable(enemy) ||
          (this.manualHeroTargetLocked
            ? dist(enemy, this.hero) > 1400 && !enemy.aggro
            : dist(enemy, this.hero) > 680)
        ) {
          this.manualHeroTargetId = null;
          this.manualHeroTargetLocked = false;
          this.manualHeroTargetZone = null;
          if (this.s.heroTarget === id) this.s.heroTarget = null;
          return null;
        }
        return enemy;
      }
      // A direct tap never cycles to a different enemy or inherits an old selection.
      lockTappedEnemy(enemy, { approach = true } = {}) {
        if (this.peace || !enemy || enemy.hp <= 0 || enemy.neutral || enemy.returning ||
          this.attackResetProtected(enemy) || !this.tacticalDirectTargetable(enemy) ||
          dist(this.hero, enemy) > 680 || !this.line(this.hero, enemy)) return false;
        this.manualHeroTargetId = this.s.heroTarget = enemy.id;
        this.manualHeroTargetZone = this.zoneId;
        this.manualHeroTargetLocked = true;
        if (approach && !this.basicInReach(enemy))
          this.hero.order = { type: 'move', tapEnemy: enemy.id, zone: this.zoneId, stalled: 0 };
        return true;
      }
      heroBasicRange() {
        // Automatic sword reach is distinct from the deliberate holy projectile.
        return this.hero.class === 'paladin' ? 120 :
          this.hero.class === 'rogue' ? R.rogueHeroFoundation.basic.range :
          this.heroSkillRange(1, false);
      }
      basicInReach(enemy) {
        const rogue = this.hero.class === 'rogue';
        return dist(this.hero, enemy) <= this.heroBasicRange() &&
          (rogue ? this.line(this.hero, enemy) : this.rangedLine(this.hero, enemy));
      }
      holdHeroTarget(visible = () => true, preferredId = null) {
        if (this.peace) return null;
        let enemy = this.selectedHeroTarget();
        // A long press holds the foe already being attacked, not necessarily
        // the nearest summon that appeared while the button was depressed.
        if (!enemy) {
          const id = preferredId || this.s.heroTarget;
          enemy = this.zone().enemies.find(
            (e) =>
              e.id === id &&
              e.hp > 0 && e.hpTarget !== 0 &&
              !e.neutral &&
              !this.attackResetProtected(e) &&
              this.tacticalDirectTargetable(e) &&
              dist(e, this.hero) <= 680 &&
              this.line(this.hero, e) &&
              visible(e),
          );
        }
        if (!enemy) enemy = this.cycleHeroTarget(visible);
        if (!enemy) return null;
        this.manualHeroTargetId = enemy.id;
        this.manualHeroTargetZone = this.zoneId;
        this.manualHeroTargetLocked = true;
        this.s.heroTarget = enemy.id;
        return enemy;
      }
      cycleHeroTarget(visible = () => true) {
        if (this.peace) return null;
        const current = this.selectedHeroTarget();
        const enemies = this.zone()
          .enemies.filter(
            (e) =>
              e.hp > 0 && e.hpTarget !== 0 &&
              !e.neutral &&
              !this.attackResetProtected(e) &&
              this.tacticalDirectTargetable(e) &&
              dist(e, this.hero) <= 680 &&
              this.line(this.hero, e) &&
              visible(e),
          )
          .sort((a, b) => targetRank(b) - targetRank(a) ||
            dist(a, this.hero) - dist(b, this.hero) || this.idOrder(a, b));
        if (!enemies.length) {
          // A deliberate quick press releases a lock even offscreen, including
          // its legacy squad-focus target, so automatic combat can resume.
          if (this.s.heroTarget === this.manualHeroTargetId) this.s.heroTarget = null;
          this.manualHeroTargetId = null;
          this.manualHeroTargetLocked = false;
          this.manualHeroTargetZone = null;
          return null;
        }
        // Start with a newly available higher rank or leave a lower-rank lock.
        // Subsequent taps must still reach every add.
        const best = targetRank(enemies[0]);
        const restart = current && targetRank(current) < best &&
          (this.manualHeroTargetLocked || best > (lastCycleRank.get(this) ?? 0));
        lastCycleRank.set(this, best);
        const index = restart ? -1 : enemies.findIndex((e) => e.id === current?.id);
        const target = enemies[(index + 1) % enemies.length];
        this.manualHeroTargetId = target.id;
        this.manualHeroTargetZone = this.zoneId;
        this.manualHeroTargetLocked = false; // A new manual choice releases an old lock.
        this.s.heroTarget = target.id;
        if (this.hero.order?.type === 'skill-approach' && this.hero.order.id !== target.id)
          this.hero.order = null;
        return target;
      }
      heroSkillRange(slot, charged = false) {
        if (slot === 8 && !charged && this.hero.class === 'mage') return 0;
        if (this.hero.class === 'rogue')
          return slot === 1 ? this.rogueSkill1Config(charged).range :
            (R.roguePerformances[slot]?.[charged ? 'charged' : 'tap']?.range || 0);
        if (!implementedHeroCombatClasses.has(this.hero.class)) return 0;
        const second = charged && slot === 2 ? R.chargedSkills.second?.[this.hero.class] : null,
          steps = this.tacticMilestones(this.skillFormRank(slot, charged));
        if (slot === 1 && charged) {
          const cfg = R.chargedSkills.first;
          return this.hero.class === 'paladin'
            ? cfg.paladin.reach + cfg.paladin.reachStep * steps
            : this.hero.class === 'mage'
              ? cfg.mage.reach + cfg.mage.reachStep * steps
              : cfg.ranger.launchRange + cfg.ranger.launchStep * ((this.skillFormRank(1, true) || 1) - 1);
        }
        // Hawk Interception above has its own launch and flight limits.
        if (this.hero.class === 'ranger') return R.heroTactics.ranger.attackRange;
        // Radiant Strike is a projectile; Sundering Strike remains melee.
        if (slot === 1 && this.hero.class === 'paladin') return 190;
        if (slot === 4 && this.hero.class === 'paladin')
          return charged
            ? R.heroTactics.paladin.grandJudgment.range
            : R.heroTactics.paladin.judgment.range;
        if (slot === 3 && this.hero.class === 'mage' && !charged)
          return R.heroTactics.mage.interrupt.range + steps * R.heroTactics.mage.interrupt.rangeStep;
        if (slot === 4 && this.hero.class === 'mage') return R.heroTactics.mage.fracture.range;
        if (slot === 6 && this.hero.class === 'mage' && charged) return R.advancedCharges[6].mage.range;
        if (slot === 5 && this.hero.class === 'mage' && !charged) return R.heroTactics.mage.implosion.range;
        return second
          ? second.range
            ? second.range + steps * 5
            : 480
          : this.hero.class === 'paladin' && slot < 3
            ? 120
            : slot === 1 ? 400 : 480;
      }
      // Gameplay-only transient Skill 1 effects; not saved, not driven by art or sound.
      heroSkillEffectLive(f) {
        return (
          f.zone === this.zoneId &&
          f.deaths === this.s.statistics.deaths &&
          this.hero.hp > 0 &&
          !this.peace &&
          !this.s.challenge?.pending &&
          !this.s.challenge?.gameOver
        );
      }
      radiantCrossArms(f) {
        const angles = [f.angle, f.angle + Math.PI / 2, f.angle + Math.PI, f.angle + Math.PI * 1.5],
          // Four independent solid-terrain limits ensure the visible cross
          // never projects an arm through a wall beyond its legal collision.
          arms = angles.map((angle) => {
            const dx = Math.cos(angle),
              dy = Math.sin(angle);
            let legal = 0,
              previous = f.from;
            for (let step = 8; step <= f.reach + 8; step += 8) {
              const next = Math.min(f.reach, step),
                point = { x: f.from.x + dx * next, y: f.from.y + dy * next };
              if (!this.clearSegment(previous, point, 0)) break;
              legal = next;
              previous = point;
            }
            return { angle, length: legal, x: f.from.x + dx * legal, y: f.from.y + dy * legal };
          });
        return arms;
      }
      radiantCrossContact(f, arms, e) {
        // Near the center a body may overlap several arms. Use the closest
        // axis facing it, with aim order breaking ties, for one hit per pulse.
        const dx = e.x - f.from.x, dy = e.y - f.from.y, radius = this.actorRadius(e);
        let contact = null;
        for (const arm of arms) {
          const ca = Math.cos(arm.angle), sa = Math.sin(arm.angle),
            along = dx * ca + dy * sa, cross = Math.abs(dy * ca - dx * sa);
          if (along < -radius || along > arm.length + radius || cross > f.halfWidth + radius)
            continue;
          if (!contact || along > contact.along + 1e-8) contact = { arm, along, e };
        }
        return contact;
      }
      radiantCrossCanHit(target) {
        if (!target || target.hp <= 0 || target.neutral || target.returning ||
            this.attackResetProtected(target) || !this.tacticalDirectTargetable(target)) return false;
        const cfg = R.chargedSkills.first.paladin,
          steps = this.tacticMilestones(this.hero.skills[0]),
          from = { x: this.hero.x, y: this.hero.y },
          reach = cfg.reach + steps * cfg.reachStep,
          halfWidth = cfg.halfWidth + steps * cfg.halfWidthStep;
        if (dist(from, target) > reach || !this.line(from, target) ||
            !this.tacticalRogueLeashAllows(target, this.hero,
              target.type === 'boss' ? R.balance.bossTerritory : 500)) return false;
        const f = { from, reach, halfWidth,
          angle: Math.atan2(target.y - from.y, target.x - from.x) };
        return !!this.radiantCrossContact(f, this.radiantCrossArms(f), target);
      }
      radiantCrossAim(targetId = null) {
        // Deliberate selection has priority even beyond the cross footprint.
        // Unselected acquisition uses the existing 680-unit manual targeting
        // envelope and sight; do not seek unseen enemies across the map.
        const selected = this.selectedHeroTarget(),
          preferred = targetId ?? selected?.id,
          eligible = e => e.hp > 0 && e.hpTarget !== 0 && !e.neutral && !e.returning &&
            !this.attackResetProtected(e) && this.tacticalDirectTargetable(e),
          chosen = this.zone().enemies.find(e => e.id === preferred && eligible(e));
        if (chosen && (chosen === selected || dist(this.hero, chosen) <= 680))
          return chosen;
        const candidates = this.zone().enemies.filter(e =>
          eligible(e) && dist(this.hero, e) <= 680 && this.line(this.hero, e));
        candidates.sort((a, b) => dist(this.hero, a) - dist(this.hero, b) || this.idOrder(a, b));
        return candidates[0] || null;
      }
      resolveHeroCrossPulse(f, pulse) {
        if (!this.heroSkillEffectLive(f)) return;
        const cfg = R.chargedSkills.first.paladin,
          arms = this.radiantCrossArms(f);
        const candidates = [];
        for (const e of this.zone().enemies) {
          if (e.hp <= 0 || e.hpTarget === 0 || e.neutral || e.returning || this.attackResetProtected(e))
            continue;
          const contact = this.radiantCrossContact(f, arms, e);
          if (contact && this.line(f.from, e)) candidates.push(contact);
        }
        // Admission is shared across pulses. Selection cannot reorder impacts.
        candidates.sort(
          ({ e: a }, { e: b }) =>
            (a.id === f.targetId ? -1 : b.id === f.targetId ? 1 : 0) ||
            dist(f.from, a) - dist(f.from, b) ||
            this.idOrder(a, b),
        );
        const contacts = candidates.filter(({ e }) => {
          if (f.admitted.includes(e.id)) return true;
          if (f.admitted.length >= cfg.maxTargets) return false;
          f.admitted.push(e.id);
          return true;
        });
        let hits = 0;
        for (const { arm, along, e } of contacts.sort((a, b) => a.along - b.along)) {
          if (arm.blocked) continue;
          if (
            this.damage(e, f.damage * cfg.damagePerPulse, 'hero', {
              lineContact: arm, area: true, skillShape: 'area', criticalExecution: f.criticalExecution,
              encountersAtStart: f.encountersAtStart,
            })
          )
            hits++;
          if (arm.blocked) {
            const stop = Math.max(0, Math.min(arm.length, along));
            arm.x = f.from.x + Math.cos(arm.angle) * stop;
            arm.y = f.from.y + Math.sin(arm.angle) * stop;
          }
        }
        this.event('heroSkillArea', {
          actor: 'hero',
          class: 'paladin',
          slot: 1,
          effect: 'radiant-cross',
          x: f.from.x,
          y: f.from.y,
          angle: f.angle,
          reach: f.reach,
          halfWidth: f.halfWidth,
          arms: arms.map((arm) => ({ x: arm.x, y: arm.y })),
          pulse,
          hits,
        });
      }
      // Lock a far-world aiming point at release. The Mage stays mobile:
      // the near end follows the caster, changing the angle toward that point.
      // This is neither a homing beam nor a parallel sideways sweep.
      resolveWideArcaneBeam(f) {
        if (!this.heroSkillEffectLive(f)) return;
        const ux = Math.cos(f.angle),
          uy = Math.sin(f.angle),
          step = 8;
        let castLimit = f.reach,
          previous = f.from;
        for (let distance = step; distance <= f.reach + step; distance += step) {
          const along = Math.min(distance, f.reach),
            point = { x: f.from.x + ux * along, y: f.from.y + uy * along };
          if (!this.clearSegment(previous, point, 0)) {
            castLimit = Math.max(0, along - step);
            break;
          }
          previous = point;
        }
        const aim = {
          x: f.from.x + ux * castLimit,
          y: f.from.y + uy * castLimit,
        };
        const beam = {
          ...f,
          kind: 'wide-beam',
          aim,
          elapsed: 0,
          traveled: 0,
          hitIds: [],
          hits: 0,
          endX: f.from.x,
          endY: f.from.y,
          visibleLength: 0,
        };
        (this._heroSkillEffects ||= []).push(beam);
        this.event('heroSkillArea', {
          actor: 'hero',
          class: 'mage',
          slot: 1,
          effect: 'wide-arcane-beam',
          phase: 'launch',
          x: f.from.x,
          y: f.from.y,
          endX: aim.x,
          endY: aim.y,
          angle: f.angle,
          reach: f.reach,
          halfWidth: f.halfWidth,
          travelSeconds: Math.min(f.reach, dist(f.from, aim)) / 704,
          travelSpeed: 704,
          hits: 0,
        });
      }
      advanceHeroSkillEffects(dt) {
        if (!this._heroSkillEffects?.length) return;
        const cfg = R.chargedSkills.first.ranger;
        this._heroSkillEffects = this._heroSkillEffects.filter((f) => {
          if (this.inMillhavenSanctuary() || !this.heroSkillEffectLive(f)) {
            if (this._countermand === f) delete this._countermand;
            return false;
          }
          if (f.kind === 'arrow-rain') {
            if (this.s.time + 1e-9 < f.due) return true;
            this.resolveArrowRain(f);
            return false;
          }
          if (f.kind === 'cross') {
            if (this.s.time < f.due) return true;
            this.resolveHeroCrossPulse(f, 1);
            return false;
          }
          if (f.kind === 'wide-beam') {
            // Live source, fixed WORLD-SPACE aim point. Sideways movement
            // changes the beam angle, not a translated parallel lane.
            // The normal range limit still applies if the Mage backs away.
            // A changed angle may contact additional foes, once each.
            f.elapsed = (f.elapsed || 0) + dt;
            const from = { x: this.hero.x, y: this.hero.y },
              gap = dist(from, f.aim),
              range = Math.min(f.reach, gap),
              ux = gap > 0 ? (f.aim.x - from.x) / gap : Math.cos(f.angle),
              uy = gap > 0 ? (f.aim.y - from.y) / gap : Math.sin(f.angle);
            // Fixed physical speed, independent of the current target distance.
            f.traveled = Math.min(f.reach, (f.traveled || 0) + 704 * dt);
            let visibleLength = 0,
              previous = from;
            // Reclip the CURRENT angled corridor to solid terrain. Never
            // let a cosmetic tether grant damage through a newly crossed wall.
            for (let step = 8; step < f.traveled + 8; step += 8) {
              const along = Math.min(step, f.traveled),
                point = { x: from.x + ux * along, y: from.y + uy * along };
              if (!this.clearSegment(previous, point, 0)) break;
              visibleLength = along;
              previous = point;
            }
            const end = {
              x: from.x + ux * visibleLength,
              y: from.y + uy * visibleLength,
            };
            // Both Canvas and Pixi overlays use this SAME simulation-owned
            // footprint, so rendering never invents additional damage reach.
            f.from = from;
            f.endX = end.x;
            f.endY = end.y;
            f.visibleLength = visibleLength;
            const contacts = [], lineContact = {};
            for (const e of this.zone().enemies) {
              if (
                f.hitIds.includes(e.id) ||
                e.hp <= 0 ||
                e.neutral ||
                e.returning ||
                this.attackResetProtected(e)
              )
                continue;
              const radius = this.actorRadius(e),
                forward = (e.x - from.x) * ux + (e.y - from.y) * uy;
              if (
                forward < 0 ||
                forward > visibleLength + radius ||
                this.distanceToSegment(e, from, end) > f.halfWidth + radius ||
                !this.line(from, e)
              )
                continue;
              contacts.push(e);
            }
            for (const e of this.lineOrder(contacts, from, end)) {
              f.hitIds.push(e.id);
              if (
                this.damage(e, f.damage * R.chargedSkills.first.mage.damage, 'hero', {
                  lineContact, area: true, skillShape: 'area', criticalExecution: f.criticalExecution,
                  encountersAtStart: f.encountersAtStart,
                })
              )
                f.hits++;
              if (lineContact.blocked) {
                const stop = Math.min(visibleLength, this.lineProgress(e, from, end));
                end.x = from.x + ux * stop;
                end.y = from.y + uy * stop;
                break;
              }
            }
            if (!lineContact.blocked && f.traveled + 0.001 < range && f.elapsed < 1.5) return true;
            this.event('heroSkillArea', {
              actor: 'hero',
              class: 'mage',
              slot: 1,
              effect: 'wide-arcane-beam',
              phase: 'complete',
              x: from.x,
              y: from.y,
              endX: end.x,
              endY: end.y,
              halfWidth: f.halfWidth,
              hits: f.hits,
            });
            return false;
          }
          if (f.kind !== 'hawk') return false;
          // The same bird flies home even after a miss or a block. The return
          // follows the moving Ranger over terrain and cannot hit anything.
          if (f.returning) {
            const dx = this.hero.x - f.x, dy = this.hero.y - f.y;
            const gap = Math.hypot(dx, dy);
            const step = (cfg.speed + (f.rank - 1) * cfg.speedStep) * dt;
            const fromX = f.x, fromY = f.y;
            const fraction = gap ? Math.min(1, step / gap) : 1;
            f.x += dx * fraction;
            f.y += dy * fraction;
            this.event('heroHawk', { wingTime: this.s.time,
              actor: 'hero', class: 'ranger', slot: f.route === 'countermand' ? 8 : 1, charged: true, phase: 'flight', returning: true,
              x: f.x, y: f.y, fromX, fromY, angle: Math.atan2(dy, dx), targetId: f.targetId,
            });
            return fraction < 1;
          }
          if (f.route === 'countermand') return this.advanceCountermand(f, dt, cfg);
          const target = this.zone().enemies.find((e) => e.id === f.targetId);
          if (
            !target ||
            target.hp <= 0 ||
            target.neutral ||
            target.returning || this.interiorAttackBlocked(f, target) ||
            this.attackResetProtected(target) ||
            !this.tacticalDirectTargetable(target, true)
          ) {
            this.event('heroHawk', { wingTime: this.s.time,
              actor: 'hero',
              class: 'ranger',
              slot: 1,
              phase: 'expire',
              x: f.x,
              y: f.y,
              targetId: f.targetId,
            });
            f.returning = true;
            return true;
          }
          const gap = dist(f, target),
            contact = cfg.hitRadius + this.actorRadius(target),
            available = Math.min((cfg.speed + (f.rank - 1) * cfg.speedStep) * dt, f.budget - f.traveled);
          f.elapsed += dt;
          if (gap > contact && available <= 0) {
            this.event('heroHawk', { wingTime: this.s.time,
              actor: 'hero',
              class: 'ranger',
              slot: 1,
              phase: 'expire',
              x: f.x,
              y: f.y,
              targetId: f.targetId,
            });
            f.returning = true;
            return true;
          }
          const travel = Math.min(Math.max(0, gap - contact), available);
          const next =
            gap > 0
              ? {
                  x: f.x + ((target.x - f.x) / gap) * travel,
                  y: f.y + ((target.y - f.y) / gap) * travel,
                }
              : { x: f.x, y: f.y };
          const old = { x: f.x, y: f.y };
          f.x = next.x;
          f.y = next.y;
          f.traveled += travel;
          this.event('heroHawk', { wingTime: this.s.time,
            actor: 'hero',
            class: 'ranger',
            slot: 1,
            phase: 'flight',
            x: f.x,
            y: f.y,
            fromX: old.x,
            fromY: old.y,
            angle: Math.atan2(target.y - f.y, target.x - f.x),
            targetId: f.targetId,
          });
          // Projection can leave a sub-pixel rounding residue at exact contact.
          if (dist(f, target) <= contact + 1e-7) {
            // Check active retreat before damage mutates regroup and threat.
            const retreat = this.hawkRetreatKind(target);
            const landed = this.damage(target, f.damage * cfg.damage, 'hero', {
              control: true, hawkImpact: true, automaticHawk: f.route !== 'manual', skillShape: 'single', criticalExecution: f.criticalExecution,
              encountersAtStart: f.encountersAtStart,
            });
            if (landed && f.route !== 'retreat' && target.hp > 0)
              this.applyHawkDizzy(target, f.rank);
            const interrupted =
              landed && retreat
                ? this.hawkInterruptRetreat(
                    target,
                    retreat,
                    cfg.retreatLock + (f.rank - 1) * cfg.retreatStep,
                  )
                : false;
            this.event('heroHawk', { wingTime: this.s.time,
              actor: 'hero',
              class: 'ranger',
              slot: 1,
              phase: 'impact',
              x: target.x,
              y: target.y,
              targetId: target.id,
              landed,
              interrupted,
            });
            f.returning = true;
            return true;
          }
          const alive = f.elapsed < cfg.lifetime && f.traveled < f.budget;
          if (!alive)
            this.event('heroHawk', { wingTime: this.s.time,
              actor: 'hero',
              class: 'ranger',
              slot: 1,
              phase: 'expire',
              x: f.x,
              y: f.y,
              targetId: f.targetId,
            });
          f.returning = !alive;
          return true;
        });
      }
      // Independently authored releases: automatic combo, manual Skill 1
      // tap, and charged Skill 1 never share a critical action or Charm roll.
      // This is strictly opt-in until the native Rogue controller is released.
      rogueCriticalRelease(action) {
        return this.hero.class === 'rogue' && this._criticalPartyNative?.enabled
          ? this._criticalPartyNative.release(this, 'hero/rogue/' + action, 'hero')
          : null;
      }
      companionRallySpec(rank) {
        const cfg = R.heroTactics.ranger.rally;
        const steps = Math.max(0, Math.min(7, (rank || 1) - 1));
        return {
          movement: rangerCurve(cfg.movementPercent, rank),
          attack: rangerCurve(cfg.attackPercent, rank),
          duration: cfg.duration + cfg.durationStep * steps,
          radius: cfg.radius + cfg.radiusStep * steps,
        };
      }
      shadowStepSpec(rank) {
        const steps = Math.max(0, Math.min(7, rank - 1));
        return { duration: 4 + 0.25 * steps, decoy: 1.5 + 0.25 * steps, movement: 30 };
      }
      hasteMovementFactor() {
        const h = this.hero;
        if (!(h.haste > 0)) return 1;
        return h.class === 'ranger' ? 1 + this.shadowStepSpec(this.skillFormRank(4, false)).movement / 100 : 1.25;
      }
      startShadowStep(rank, receipt) {
        const h = this.hero, z = this.zone(), spec = this.shadowStepSpec(rank);
        // Critical haste changes only the original movement duration.
        h.haste = Math.min(6, this.criticalHeroValue(receipt, spec.duration, 'hasteDuration'));
        const fooled = new WeakSet();
        for (const e of z.enemies) {
          if (!e.aggro || e.returning || e.neutral || !(e.hp > 0)) continue;
          const territory = this.enemyTargetTerritory(e);
          const taunt = this.provokeTarget(e, territory) || this.enemyTauntTargetAllowed(e, territory);
          const target = this.enemyGuardTarget(e, z, this.enemyInitialTarget(e, z), taunt);
          if (this.enemyAttackerTarget(e, target, taunt, territory) === h &&
              this.tacticalRogueLeashAllows(e, h, territory)) fooled.add(e);
        }
        // An aim point only. No party entry, physical blocker, HP pool or save identity.
        this._shadowStep = {
          zone: this.zoneId, fooled, started: this.s.time, until: this.s.time + spec.decoy,
          point: { x: h.x, y: h.y, id: 'shadow-step', shadowStep: true, hp: 1 },
        };
      }
      activeShadow() {
        const s = this._shadowStep;
        return s && s.zone === this.zoneId && s.until > this.s.time && !this.peace &&
          this.hero.class === 'ranger' && this.hero.hp > 0 ? s : null;
      }
      shadowTarget(e) {
        const s = this._shadowStep && this.activeShadow();
        return s && s.fooled.has(e) ? s.point : null;
      }
      clearTransientHeroEffects() {
        delete this._shadowStep;
        delete this._vault;
        rogueMusicStations.delete(this);
        delete this._hawkHealer;
        delete this._threads;
        delete this._tired;
        delete this._threadMotion;
        delete this._armorBreaks;
        delete this._lastLesson;
        delete this._shadowPins;
        this._heroSkillEffects = [];
        delete this._countermand;
      }
      // Read-only projection follows the performer.
      rogueMusicFields() {
        if (this.hero.class !== 'rogue' || this.hero.hp <= 0 || this.peace) return [];
        return (rogueMusicStations.get(this) || [])
          .filter(field => field.zone === this.zoneId && field.until > this.s.time)
          .map(field => ({ x: this.hero.x, y: this.hero.y, radius: field.radius,
            charged: field.charged, until: field.until, started: field.started }));
      }
      // These are owner-tunable first-play numbers, not permanent skill names.
      rogueStationProtection(unit) {
        if (this.hero.class !== 'rogue' || this.hero.hp <= 0 || this.peace || !unit || unit.hp <= 0) return null;
        const fields = rogueMusicStations.get(this);
        // No active stations means zero party membership or terrain work.
        if (!fields?.length ||
            (unit !== this.hero &&
              (unit.active === false || !this.s.party.includes(unit)))) return null;
        // Resolve the cheap geometric membership for Rogue and each companion
        // on demand. Entry, exit and exact expiry never await cache refresh.
        let inside = 0;
        for (let i = 0; i < fields.length; i++) {
          const field = fields[i], dx = unit.x - this.hero.x, dy = unit.y - this.hero.y;
          if (field.zone === this.zoneId && field.until > this.s.time &&
              dx * dx + dy * dy <= field.radius * field.radius) inside |= 1 << i;
        }
        if (!inside) {
          // Leaving a circle drops cached visibility, so re-entry is checked
          // immediately rather than reusing a prior inside-the-field result.
          rogueStationChecks.delete(unit);
          return null;
        }
        const cached = rogueStationChecks.get(unit),
          moved = cached
            ? (unit.x - cached.x) ** 2 + (unit.y - cached.y) ** 2 : Infinity;
        // Both moving endpoints invalidate cached visibility. At most one
        // shared sightline per actor across the two concentric fields.
        if (cached && cached.owner === this && cached.fields === fields &&
            cached.zone === this.zoneId && cached.inside === inside &&
            this.s.time >= cached.checkedAt && this.s.time < cached.refreshAt &&
            moved === 0 && cached.heroX === this.hero.x && cached.heroY === this.hero.y) return cached.effect;
        let selected = null;
        const visible = unit === this.hero || this.line(this.hero, unit);
        for (let i = 0; i < fields.length; i++) {
          if (!(inside & (1 << i)) || !visible) continue;
          selected = {
            // The two independent stations add while physically overlapping.
            // Fractions cannot exceed the complete (100%) prevention boundary.
            resistance: Math.min(1, (selected?.resistance || 0) + fields[i].resistance),
            ward: Math.min(1, (selected?.ward || 0) + fields[i].ward),
          };
        }
        rogueStationChecks.set(unit, {
          owner: this, fields, zone: this.zoneId, inside,
          checkedAt: this.s.time, refreshAt: this.s.time + 0.25,
          x: unit.x, y: unit.y, heroX: this.hero.x, heroY: this.hero.y, effect: selected,
        });
        return selected;
      }
      tickRogueStations() {
        const fields = rogueMusicStations.get(this);
        if (!fields?.length) return;
        if (this.hero.class !== 'rogue' || this.hero.hp <= 0 || this.peace) {
          rogueMusicStations.delete(this);
          return;
        }
        // Stable field-list identity makes party-wide sightline caching useful;
        // only create a new list when an old station actually expires.
        let live = fields;
        if (fields.some((field) =>
          field.zone !== this.zoneId || field.until <= this.s.time)) {
          live = fields.filter((field) =>
            field.zone === this.zoneId && field.until > this.s.time);
          if (!live.length) { rogueMusicStations.delete(this); return; }
          rogueMusicStations.set(this, live);
        }
        for (const field of live) {
          if (field.nextPulse > this.s.time) continue;
          field.nextPulse = this.s.time + 0.65;
          if (this.inMillhavenSanctuary()) continue;
          const contacts = this.zone().enemies.filter((e) =>
            e.hp > 0 && !e.neutral && !e.returning &&
            !this.attackResetProtected(e) &&
            this.tacticalDirectTargetable(e, true) &&
            dist(e, this.hero) <= field.radius && this.line(this.hero, e))
            .sort((a,b) => dist(a,this.hero)-dist(b,this.hero) || this.idOrder(a,b))
            .slice(0,field.cap);
          for (const e of contacts) {
            if (field.charged) this.applyDizzy(e, field.slow);
            else this.applySlow(e, field.slow);
            if (field.pulseDamage > 0)
              this.damage(e, (this.power() + 8) * field.pulseDamage, 'hero', { area: true, criticalExecution: field.criticalReceipt });
          }
        }
      }
      arcaneCompressionAtRank(rank) {
        const cfg = R.advancedCharges[6].mage, steps = rank - 1;
        return {
          seconds: cfg.seconds + cfg.secondsStep * steps,
          dotFraction: cfg.dotFraction + cfg.dotGrowth * steps / 7,
          antiHeal: Math.min(1, cfg.antiHeal + cfg.antiHealStep * steps),
        };
      }
      rogueEnemyWithered(e) {
        return this.witherHealingFactor(e) < 1;
      }
      rogueEnemyHealingFactor(e) {
        return this.witherHealingFactor(e);
      }
      tickRogueEnemyDot(e, dt) {
        const effects = this.witherEffects(e);
        if (!effects || this.peace || e?.hp <= 0) return false;
        if (this.inMillhavenSanctuary() || this.attackResetProtected(e)) {
          this.clearWither(e);
          return false;
        }
        let landed = false;
        for (const effect of effects) {
          if (e.hp <= 0) break;
          if (effect.until <= this.s.time - dt || !(effect.remaining > 0)) continue;
          const live = effect.until - (this.s.time - dt),
            amount = Math.min(effect.remaining,
              effect.remaining * Math.min(dt, live) / live);
          if (!(amount > 0)) continue;
          const receipt = effect.encountersAtStart;
          if (!this.damage(e, amount, 'hero', {
            area: true, periodicDamage: true, encountersAtStart: receipt, criticalExecution: effect.criticalReceipt,
          })) {
            // Deflect this Wither once. Keep other casts, anti-heal and allied Mending.
            if (receipt && this.invalidChargedOpener(e, receipt)) effect.remaining = 0;
            continue;
          }
          effect.remaining -= amount;
          landed = true;
        }
        // One visible contact about every half-second instead of 20–60 tiny
        // flashes per second. Multiple legitimate Withers share this actor cue;
        // every underlying damage budget step remains separately authoritative.
        if (landed && this.s.time >= (witherVisualDue.get(e) ?? -Infinity)) {
          witherVisualDue.set(e, this.s.time + 0.5);
          this.effects.push({ type: 'hit', x: e.x, y: e.y });
        }
        return landed;
      }
      rogueEnemyWeakenFraction(e) {
        return this.weakenState(e).fraction;
      }
      rogueEnemySilenced(e) {
        const state = rogueEnemySilences.get(e);
        return e?.hp > 0 &&
          state?.zone === this.zoneId && state.until > this.s.time;
      }
      applyRogueEnemySilence(e, seconds) {
        const previous = rogueEnemySilences.get(e);
        const remaining = previous?.zone === this.zoneId
          ? Math.max(this.s.time, previous.until) : this.s.time;
        // Silence cannot be 'twice as silent': consecutive legal hush
        // performances append finite disable time without erasing each other.
        rogueEnemySilences.set(e, { zone: this.zoneId, until: remaining + seconds });
      }
      // One purchased rank governs the automatic attack and both manual
      // Skill 1 variants. Rank changes the two independent temporary Refrains;
      // it does not force overlap or change native basic-critical rolls.
      rogueSkill1Config(charged = false, rank = this.hero?.skills[0] || 1) {
        const gained = Math.max(0, Math.min(8, rank) - 1) / 7;
        return charged
          ? { range: 290, radius: 290, cap: 4, damage: 1.8,
              allyDamage: +(0.22 + 0.18 * gained).toFixed(6), seconds: +(12 + 2 * gained).toFixed(6) }
          : { range: 225, radius: 225, cap: 2, damage: 1.3,
              allyDamage: +(0.15 + 0.15 * gained).toFixed(6), seconds: +(8 + 2 * gained).toFixed(6) };
      }
      rogueCadenceAtRank(rank = this.hero?.skills[0] || 1) {
        const p = (Math.max(1, Math.min(8, rank)) - 1) / 7,
          base = R.rogueHeroFoundation.basic.criticalCadence;
        return { seconds: +(base.seconds + p).toFixed(6),
          basicDamage: +(base.basicDamage + 0.02 * p).toFixed(6) };
      }
      // Rank-resolved Rogue effects are shared by live combat and the Skill
      // Journal. Source values at Rank 1 are untouched. The small increases
      // happen on every training rank and preserve Tap/Charged identities,
      // legal footprints, two-station ceiling and additive song ownership.
      roguePerformanceAtRank(slot, charged = false, rank = this.hero?.skills[slot - 1] || 1) {
        const base = R.roguePerformances[slot]?.[charged ? 'charged' : 'tap'];
        if (!base || !Number.isInteger(rank) || rank < 1 || rank > 8) return null;
        if (rank === 1) return base;
        const p = (rank - 1) / 7, form = { ...base };
        const grow = (key, by) => {
          if (typeof form[key] === 'number')
            form[key] = +(form[key] + by * p).toFixed(6);
        };
        if (slot === 2) {
          grow('slow', charged ? 1.5 : 1); grow('seconds', charged ? 3 : 2);
          grow('move', charged ? 0.10 : 0.08); grow('recovery', 0.04);
        } else if (slot === 3) {
          grow('debt', charged ? 1.2 : 0.8); grow('seconds', charged ? 3 : 2);
          if (charged) grow('silence', 1);
        } else if (slot === 4) {
          grow('dotFraction', charged ? 0.03 : 0.02);
          grow('antiHeal', charged ? 0.20 : 0.15);
          grow('healFraction', charged ? 0.06 : 0.04);
          grow('incomingHealing', charged ? 0.15 : 0.10);
          grow('seconds', 2);
        } else if (slot === 5) {
          grow('slow', charged ? 0.50 : 0.40);
          grow('slowResistance', charged ? 0.20 : 0.15);
          grow('seconds', 2);
          if (charged) { grow('ward', 0.08); grow('pulseDamage', 0.12); }
        } else if (slot === 6) {
          grow('debt', charged ? 1 : 0.6);
          grow('seconds', 2); grow('specialRecovery', charged ? 0.07 : 0.06);
        } else if (slot === 7) {
          grow('push', 55); grow('weaken', 2);
          grow('weakenFraction', charged ? 0.10 : 0.08);
          grow('seconds', 2); grow('outgoing', charged ? 0.13 : 0.10);
        } else if (slot === 8) {
          grow('criticalChance', charged ? 0.08 : 0.06);
          grow('specialDamage', charged ? 0.12 : 0.10);
          grow('seconds', 3);
          if (charged) grow('silence', 1);
        }
        return form;
      }
      // Starting manual song: small / widened hostile pulse mirrored to
      // living active allies in the same lawful area. Charms never come from
      // manual attacks. The names are revisable independently of these rules.
      castRogueSkill1(targetId = null, charged = false, encountersAtStart = null) {
        const h = this.hero, rank = h.skills[0],
          form = this.rogueSkill1Config(charged, rank),
          selected = this.selectedHeroTarget(),
          id = targetId ?? selected?.id ?? this.s.heroTarget;
        if (h.class !== 'rogue' || this.peace || h.hp <= 0 || !rank ||
          this.s.challenge.pending || this.s.challenge.gameOver ||
          this.tacticalScatterState(h) || h.deathRollHeld || h.keeperHeld ||
          (charged && this.partyChargeRecovery(h) > 0) ||
          this.mageSilenceActive(h) || !this.skillReady(1, charged)) return false;
        const eligible = this.zone().enemies.filter((e) =>
          e.hp > 0 && e.hpTarget !== 0 && !e.neutral && !e.returning &&
          !this.attackResetProtected(e) && this.tacticalDirectTargetable(e) &&
          dist(e, h) <= form.range && this.line(h, e),
        ),
          locked = !!selected || targetId !== null && targetId !== undefined,
          primary = eligible.find((e) => e.id === id) ||
            (locked ? null : eligible.sort((a, b) =>
              dist(a, h) - dist(b, h) || this.idOrder(a, b))[0]);
        if (!primary) return false; // no hostile, no free buff or cooldown
        // Acquisition already checked this same singer-centered radius and
        // line of sight. Recheck only if future rules separate range/radius.
        const enemies = eligible.filter((e) =>
          e === primary || form.radius === form.range ||
          (dist(e, h) <= form.radius && this.line(h, e)),
        ).sort((a, b) => a === primary ? -1 : b === primary ? 1 :
          dist(a, h) - dist(b, h) || this.idOrder(a, b)).slice(0, form.cap);
        const allies = this.activeLivingParty().filter((u) =>
          u.hp > 0 && u.active !== false &&
          dist(u, h) <= form.radius && this.line(h, u));
        // Recall remains under player/timer control during all offense.
        this.engage(primary);
        if (charged) h.chargedCd[0] = this.skillCooldown(1, true);
        else h.cd[0] = this.skillCooldown(1, false);
        this.s.heroTarget = primary.id;
        const criticalReceipt = this.rogueCriticalRelease(charged ? '1-charged' : '1-tap'),
          seconds = this.criticalHeroValue(criticalReceipt, form.seconds, 'rogueSongDuration'),
          amount = (this.power() + R.balance.heroBaseDamageBonus) * form.damage * (1 + 0.15 * (rank - 1));
        let hits = 0;
        for (const e of enemies) {
          if (this.damage(e, amount, 'hero', {
            area: true, criticalExecution: criticalReceipt, ...(charged && encountersAtStart ? { encountersAtStart } : {}),
          })) hits++;
        }
        // Normal and charged Refrains are independent performances, even
        // for the same actor. Both can combine with critical auto Cadence.
        // Instant songs snapshot legal recipients at cast release.
        for (const u of [h, ...allies])
          this.applyRogueSongBoon(u, 'refrain', {
            seconds, basicDamage: form.allyDamage,
          });
        this.event('rogueBellSkill1', {
          actor: 'hero', class: 'rogue', slot: 1,
          form: charged ? 'charged' : 'tap', audioCue: 'bell-jingle',
          instrument: R.rogueHeroFoundation.weapon.instrument,
          x: h.x, y: h.y, radius: form.radius,
          target: primary.id, hits, allyCount: allies.length,
        });
        return true;
      }

      // Phase 5: mirrored combat-only area songs. A single legal primary
      // anchors the performance; enemies and living allies are resolved in
      // the identical circle without coupling the two outcomes. No Charm.
      castRoguePerformance(slot, targetId = null, charged = false, encountersAtStart = null) {
        const h = this.hero, rank = h.skills[slot - 1],
          form = this.roguePerformanceAtRank(slot, charged, rank),
          selected = this.selectedHeroTarget(),
          id = targetId ?? selected?.id ?? this.s.heroTarget;
        if (!form || h.class !== 'rogue' || h.hp <= 0 || !rank || this.peace ||
          this.s.challenge.pending || this.s.challenge.gameOver ||
          this.tacticalScatterState(h) || h.deathRollHeld || h.keeperHeld ||
          (charged && this.partyChargeRecovery(h) > 0) ||
          this.mageSilenceActive(h) || !this.skillReady(slot, charged))
          return false;
        // Uncharged Finale only damages enemies. Its buff is ally-only.
        const candidates = this.zone().enemies.filter((e) =>
          e.hp > 0 && !e.neutral && !e.returning &&
          !this.attackResetProtected(e) && this.tacticalDirectTargetable(e, slot !== 8 || charged) &&
          dist(e, h) <= form.range && this.line(h, e));
        const locked = !!selected || targetId !== null && targetId !== undefined,
          requested = candidates.find(e => e.id === id),
          primary = locked && !requested ? null :
            candidates.sort((a, b) => Number(a.hpTarget === 0) - Number(b.hpTarget === 0) ||
              Number(b === requested) - Number(a === requested) ||
              dist(a, h) - dist(b, h) || this.idOrder(a, b))[0];
        if (!primary) return false;
        // One terrain sightline per candidate when the performer footprint
        // equals the legal acquisition range (all current song forms).
        const enemies = candidates.filter((e) =>
          e === primary || form.radius === form.range ||
          (dist(e, h) <= form.radius && this.line(h, e)))
          .sort((a, b) => a === primary ? -1 : b === primary ? 1 :
            dist(a, h) - dist(b, h) || this.idOrder(a, b))
          .slice(0, form.cap);
        const allies = this.activeLivingParty().filter((u) =>
          u.hp > 0 && u.active !== false &&
          dist(u, h) <= form.radius && this.line(h, u));
        // Recall remains under player/timer control during all offense.
        this.engage(primary);
        if (!charged || !this.independentSkillForms(slot))
          h.cd[slot - 1] = this.skillCooldown(slot, false);
        if (charged) h.chargedCd[slot - 1] = this.skillCooldown(slot, true);
        this.s.heroTarget = primary.hpTarget === 0 ? null : primary.id;
        // Exactly one frozen Party-stream receipt for this legal manual cast.
        // Only the authored lever changes; allied and hostile sides never
        // roll separately, and timed effects inherit the committed numbers.
        const criticalReceipt = this.rogueCriticalRelease(
          slot + (charged ? '-charged' : '-tap'));
        let effectForm = form;
        if (criticalReceipt?.critical) {
          const field = ({
            2: charged ? 'seconds' : 'slow',
            3: charged ? 'silence' : 'debt',
            4: 'healFraction',
            5: charged ? 'ward' : 'slow',
            6: charged ? 'seconds' : 'debt',
            7: charged ? 'weaken' : 'outgoing',
            8: charged ? 'silence' : 'seconds',
          })[slot];
          if (!field || !Object.prototype.hasOwnProperty.call(form, field))
            throw Error('Missing authored Rogue critical consequence');
          effectForm = {
            ...form,
            [field]: this.criticalHeroValue(
              criticalReceipt, form[field], criticalReceipt.effect.lever,
              field === 'ward' ? { max: 0.28 } : {}),
            ...(slot === 4 ? { criticalMending: true } : {}),
          };
        }
        // Mobile music fields may open combat, including against passive Thornfang.
        // Only charged Wither and Finale carry the hold's encounter snapshot.
        const opening = charged && encountersAtStart ? { encountersAtStart } : {};
        if (slot === 5) {
          const current = (rogueMusicStations.get(this) || []).filter((f) =>
            f.zone === this.zoneId && f.until > this.s.time);
          current.push({
            zone: this.zoneId, charged, criticalReceipt, started: this.s.time,
            radius: effectForm.radius, cap: effectForm.cap, slow: effectForm.slow,
            resistance: effectForm.slowResistance, ward: effectForm.ward,
            pulseDamage: effectForm.pulseDamage, until: this.s.time + effectForm.seconds,
            nextPulse: this.s.time,
          });
          rogueMusicStations.set(this, current.slice(-2));
        }
        for (const e of enemies) {
          if (slot === 2) {
            if (charged) this.applyDizzy(e, effectForm.slow);
            else this.applySlow(e, effectForm.slow);
          }
          if (slot === 5) {
            // Music pulses are scheduled from each live mobile field;
            // never duplicate a pulse as a separate instant AoE result.
          }
          if (slot === 8) {
            const scale = 1 + 0.15 * (rank - 1);
            this.damage(e, (this.power() + R.balance.heroBaseDamageBonus) * effectForm.damage * scale, 'hero',
              { area: true, criticalExecution: criticalReceipt, ...opening });
            if (effectForm.silence && e.hp > 0 && e.type !== 'boss' &&
                !e.captain && !e.roomCaptain && !(e.immune > 0)) {
              this.applyRogueEnemySilence(e, effectForm.silence);
            }
          }
          if (slot === 4) {
            this.applyWither(e, effectForm.seconds, effectForm.antiHeal, {
              remaining: Math.max(3, e.maxHp * effectForm.dotFraction),
              criticalReceipt,
              ...opening,
            });
          }
          if (slot === 3) {
            // Interrupt only an actual native warning/aim, never invent a cast.
            const warning = e.telegraph || e.rangedAim;
            if (warning && this.interruptEnemyAction(e, warning)) {
              e.cd = Math.max(e.cd || 0, effectForm.debt);
              if (!e.captain && !e.roomCaptain)
                e.specialCd = Math.max(e.specialCd || 0, effectForm.debt);
            }
            // Hush blocks new eligible non-boss specials only; it never
            // erases protected boss phases or ordinary basic attacks.
            if (effectForm.silence && e.hp > 0 && e.type !== 'boss' &&
                !e.captain && !e.roomCaptain && !(e.immune > 0)) {
              this.applyRogueEnemySilence(e, effectForm.silence);
            }
          }
          if (slot === 7) {
            // Existing collision/legal-arena push; already executing a
            // scripted charge is never overridden.
            if (e.hp > 0) this.shieldPush(e, effectForm.push, rank, false);
            this.applyWeaken(e, this.rogueWeakenStacks(effectForm.weakenFraction), effectForm.weaken);
          }
          if (slot === 6) {
            // Only real, not-ready enemy cooldowns receive finite debt. No
            // fabricated timers or globally delayed boss phase transitions.
            for (const key of ['cd', 'specialCd', 'summonCd',
              'healCd', 'supportHealCd', 'areaHealCd']) {
              if (Number.isFinite(e[key]) && e[key] > 0)
                e[key] = Math.min(1e6, e[key] + effectForm.debt);
            }
          }
        }
        const recipients = slot === 5 ? [] : [
          ...allies,
          h,
        ];
        for (const u of recipients)
          this.applyRogueSongBoon(u,
            slot === 2 ? 'quickstep' : slot === 3 ? 'steadyBeat' : slot === 4 ? 'mending' : slot === 7 ? 'firmFooting' : slot === 8 ? 'finale' : 'borrowedTime', effectForm);
        this.event('rogueBellPerformance', {
          actor: 'hero', class: 'rogue', slot,
          form: charged ? 'charged' : 'tap',
          audioCue: 'bell-jingle',
          instrument: R.rogueHeroFoundation.weapon.instrument,
          x: h.x, y: h.y, radius: form.radius,
          target: primary.id, enemies: enemies.length, allies: allies.length,
        });
        return true;
      }

      // The exact individual monster subtype is an authored species plus its
      // native melee/ranged variant. Player names and translations cannot own it.
      rogueCharmProfile(e) {
        // Wild Wraiths and Stalkers may be captured ONLY during their lawful
        // night encounter. A captured ally is a party member, not a night
        // spawn, and remains usable after sunrise.
        const nightSpecies = !!e?.nightOnly && this.night() &&
          (e.species === 'wraith' || e.species === 'stalker');
        if (
          this.hero.class !== 'rogue' ||
          !e || e.type !== 'mob' || e.form !== 'normal' || e.hp <= 0 ||
          e.neutral || e.returning || e.guard || e.roomGuard ||
          e.awakenedGuard || e.captain || e.roomCaptain || e.fieldCaptain ||
          e.summon || e.owner || e.reinforcement || (e.nightOnly && !nightSpecies) ||
          e.crownTroop || e.mountedCrownRider || e.veraEscort || e.family ||
          this.s.mode === 'arena' || e.developerSummon
        ) return null;
        const authored = Campaign.data.species.flat().find((row) => row[0] === e.species) ||
          (nightSpecies ? [e.species, e.species === 'wraith' ? 'Lantern wraith' : 'Ash stalker'] : null);
        if (!authored) return null;
        const ranged = nightSpecies ? e.species === 'wraith' : e.ranged === true;
        // A runtime flag alone cannot invent an authored monster subtype.
        if (ranged && !R.rangedProfiles[e.species] &&
          !['archer', 'crownguard', ...(nightSpecies ? ['wraith'] : [])].includes(e.species)) return null;
        const role = ranged ? 'archer' : 'soldier',
          variant = ranged ? R.rangedProfiles[e.species]?.variant : null;
        return {
          typeId: 'enemy:' + e.species + ':' + (ranged ? 'ranged' : 'melee'),
          species: e.species,
          role,
          typeName: authored[1] + (variant ? ' ' + variant : ''),
          sourceEnemyId: e.id,
          sourceZone: this.zoneId,
        };
      }
      rogueCharmAttempt(primary, contactDamage, attackZone) {
        if (
          this.hero.class !== 'rogue' || this.hero.hp <= 0 || this.peace ||
          this.s.challenge.pending || this.s.challenge.gameOver ||
          this.zoneId !== attackZone || !primary ||
          !(contactDamage > 0) || primary.hp <= 0 ||
          this.attackResetProtected(primary) || !this.tacticalDirectTargetable(primary)
        ) return false;
        const zone = this.zone(),
          index = zone.enemies.findIndex((e) => e === primary),
          profile = this.rogueCharmProfile(primary);
        if (
          index < 0 || !profile || this.s.party.length >= 200 ||
          this.s.party.some((u) => u.charmOrigin?.sourceEnemyId === primary.id) ||
          Object.values(this.s.charmCaptures || {}).some(
            (entry) => entry.sourceEnemyId === primary.id,
          ) ||
          Object.values(this.s.pending).some((p) => p.base?.id === primary.id) ||
          new Set(this.s.party.filter(
            (u) => u.charmOrigin?.typeId === profile.typeId,
          ).map((u) => u.id)).size >= this.expeditionPartyCap()
        ) return false;
        // A saved, independent stream: invalid attempts draw nothing, and Charm
        // never disturbs the existing combat/World/Party critical RNG streams.
        const state = Number.isInteger(this.s.rogueCharmRng)
          ? this.s.rogueCharmRng
          : (Math.imul(this.s.nextId, 747796405) + 2891336453) >>> 0;
        const next = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        this.s.rogueCharmRng = next;
        if (next / 4294967296 >= R.rogueHeroFoundation.charm.chance) return false;
        const u = this.unit(profile.role, primary.x, primary.y);
        // Every legitimate Charm is a fully healed, immediately named ally.
        // Naming is automatic in both active-group and reserve admissions.
        this.restoreFullHp(u);
        u.icon = primary.icon;
        u.name = profile.typeName;
        u.customName = this.nextRogueCharmNickname();
        u.charmOrigin = { ...profile };
        u.charmSupportCd = 0;
        const friendly = this.charmedCompanionProfile(u);
        u.damage = friendly.damage;
        u.maxHp = this.companionMaxHp(u);
        this.restoreFullHp(u);
        u.active = this.admitNewCharm(u);
        // No kill() call: no XP, loot, quests, streaks or death rewards.
        // Retire every active target pointer/order before detaching the foe.
        // The existing dust-cover helper already centralizes this cleanup.
        this.tacticalDropDustTarget(primary);
        this.cancelEncounter(primary);
        this.clearEnemyUnderFire(primary);
        this.tacticalClearThreat(primary);
        this.tacticalClearBurst(primary);
        this.tacticalClearRogueRegroup(primary);
        this.s.projectiles = this.s.projectiles.filter(
          (p) => p.source !== primary.id && p.target !== primary.id && p.owner !== primary.id,
        );
        this.s.hazards = this.s.hazards.filter(
          (h) => h.source !== primary.id && h.owner !== primary.id,
        );
        zone.enemies.splice(index, 1);
        this.s.party.push(u);
        this.s.charmCaptures ??= {};
        this.s.charmCaptures[u.id] = { ...profile };
        const d = this.s.discovered;
        if (d['npe:v1:guidedSequence']) d['npe:v1:firstCharm'] = true;
        // The lawful receipt now exists. Capture at night gets the same live
        // passive immediately; the bonus expires at dawn without saved flags.
        this.syncMonsterNightStats(u);
        if (this.s.heroTarget === primary.id) this.s.heroTarget = null;
        this.resetBasicCombo();
        this.event('rogueCharm', {
          actor: 'hero', companionId: u.id, sourceEnemyId: primary.id,
          typeId: profile.typeId, active: u.active, x: u.x, y: u.y,
        });
        this.say(u.customName + ' (' + profile.typeName + ') Charmed. ' +
          (u.active ? 'Joined the group.' : 'Group full; resting in reserve.'));
        return true;
      }
      // Rogue automatic basic: only the primary may try Charm before HP loss.
      developerBasicTarget(e) {
        return this.s.mode === 'developer' && e.type === 'mob' && !e.captain &&
          !e.fieldCaptain && !e.roomCaptain && !e.returning && e.hpTarget !== 0 &&
          !this.openingThornOwner(e);
      }
      castDeveloperBasic() {
        if (this.s.mode !== 'developer' || this.townBlocksOffense(this.hero) || this.partyChargeState(this.hero) ||
            this.hero.order?.type === 'skill-approach') return false;
        return this.cast(1, null, false, null, developerTap);
      }
      castRogueBasic(targetId = null, intent = null) {
        const cfg = R.rogueHeroFoundation.basic;
        if (
          this.hero.class !== 'rogue' || (this.s.mode === 'developer' && intent !== developerTap) ||
          this.peace || this.hero.hp <= 0 || !this.hero.skills[0] ||
          (this.hero.basicCd || 0) > 0 ||
          this.s.challenge.pending || this.s.challenge.gameOver ||
          (this.concussionActive(this.hero) && !this.hero.controlRolls?.basicCd?.critical) || this.tacticalScatterState(this.hero) ||
          this.hero.deathRollHeld || this.hero.keeperHeld
        ) return false;
        const selected = this.selectedHeroTarget(),
          preferred = targetId ?? selected?.id ?? this.basicComboTargetId ?? this.s.heroTarget,
          eligible = this.zone().enemies.filter((e) =>
            e.hp > 0 && e.hpTarget !== 0 && !e.neutral && !e.returning &&
            (this.automaticHeroTargetAllowed(e) || (intent === developerTap && this.developerBasicTarget(e))) &&
            !this.attackResetProtected(e) && this.tacticalDirectTargetable(e) &&
            dist(e, this.hero) <= cfg.range && this.line(this.hero, e),
          ),
          canCoverNearby = this.automaticBasicNearbyFallbackAllowed(selected, cfg.range, targetId),
          primary = eligible.find((e) => e.id === preferred) ||
            (canCoverNearby
              ? eligible.sort((a, b) =>
                dist(a, this.hero) - dist(b, this.hero) || this.idOrder(a, b))[0]
              : null);
        if (!primary) return false;
        if (intent === developerTap) this.admitOpeningHeroAttack(primary);
        // Recall remains under player/timer control during all offense.
        this.engage(primary);
        const combo = this.nextBasicCombo(primary.id),
          rank = this.hero.skills[0],
          baseDamage = (this.power() + R.balance.heroBaseDamageBonus) * cfg.primaryMultiplier *
            (1 + 0.15 * (rank - 1)) * combo.multiplier *
            (1 + (this.rogueSongBoon(this.hero, 'refrain')?.basicDamage || 0) +
              (this.rogueSongBoon(this.hero, 'cadence')?.basicDamage || 0));
        this.hero.basicCd = this.basicSkillCooldown();
        const criticalReceipt = this.rogueCriticalRelease('auto'),
          enhancedBasic = this.criticalHeroValue(criticalReceipt, baseDamage, 'damage');
        // Snapshot the critical audience before contact can convert the foe.
        const criticalAudience = criticalReceipt?.critical ? this.activeLivingParty() : [],
          landed = this.damage(primary, enhancedBasic, 'hero', {
            automaticBasic: true, criticalExecution: criticalReceipt, rogueCharmZone: this.zoneId,
          });
        let splashHits = 0;
        if (landed) {
          const max = combo.step === 3 ? cfg.finisherSecondaryCap : cfg.secondaryCap,
            radius = combo.step === 3 ? cfg.finisherSplashRadius : cfg.splashRadius;
          const secondary = this.zone().enemies.filter((e) =>
            e !== primary && e.hp > 0 && e.hpTarget !== 0 && !e.neutral && !e.returning &&
            this.automaticHeroTargetAllowed(e) && !this.attackResetProtected(e) &&
            this.tacticalDirectTargetable(e) &&
            dist(e, this.hero) <= radius && this.line(this.hero, e),
          ).sort((a, b) => dist(a, this.hero) - dist(b, this.hero) || this.idOrder(a, b));
          for (const e of secondary.slice(0, max))
            if (this.damage(e, enhancedBasic * cfg.splashMultiplier, 'hero', { area: true, automaticBasic: true, criticalExecution: criticalReceipt }))
              splashHits++;
        }
        // Critical bell strikes briefly inspire the singer and companions in
        // the same physical circle. Only real landed criticals grant a boon;
        // no extra critical/Charm roll, long aura, or added attack damage.
        if (landed && criticalReceipt?.critical) {
          const radius = combo.step === 3 ? cfg.finisherSplashRadius : cfg.splashRadius;
          const cadence = this.rogueCadenceAtRank();
          this.applyRogueSongBoon(this.hero, 'cadence', cadence);
          for (const ally of criticalAudience) {
            if (ally.hp > 0 && ally.active !== false &&
                dist(ally, this.hero) <= radius && this.line(this.hero, ally))
              this.applyRogueSongBoon(ally, 'cadence', cadence);
          }
        }
        // Bell-jingle sound intent remains distinct from actual audio playback.
        this.event('rogueBellBasic', {
          actor: 'hero', class: 'rogue', slot: 1, automaticBasic: true,
          instrument: R.rogueHeroFoundation.weapon.instrument,
          audioCue: R.rogueHeroFoundation.weapon.basicCue,
          x: this.hero.x, y: this.hero.y,
          target: primary.id, targetX: primary.x, targetY: primary.y,
          combo: combo.step, landed: !!landed, splashHits,
          radius: combo.step === 3 ? cfg.finisherSplashRadius : cfg.splashRadius,
        });
        return true;
      }
      castMovementBasic() {
        // Automatic targeting is range-limited and cannot issue a pursuit.
        // Leave any pending skill approach in charge of movement and release.
        return this.cast(1, null, false, null, true);
      }
      rushDestination(target, spacing = 100) {
        const gap = dist(this.hero, target);
        return {
          x: target.x - ((target.x - this.hero.x) / gap) * spacing,
          y: target.y - ((target.y - this.hero.y) / gap) * spacing,
        };
      }
      approachSkillTarget(target, slot, charged, encountersAtStart) {
        if (!target || target.returning ||
            !this.route(this.hero, target).length) return false;
        this.hero.order = {
          type: 'skill-approach', id: target.id, zone: this.zoneId,
          slot, charged, encountersAtStart, stalled: 0,
        };
        return true;
      }
      // Remember one release, not every patient or healing tick. A healer
      // that casts during flight may be intercepted when the bird gets home.
      noticeHawkHeal(e, assistedCombat = false) {
        const h = this.hero;
        if (h.class !== 'ranger' || !h.skills[0] || h.hawkHealCd > 0 ||
            (!e.aggro && !assistedCombat) || !this.automaticHeroTargetAllowed(e) ||
            this.attackResetProtected(e) || dist(h, e) > this.heroSkillRange(1, true)) return;
        this._hawkHealer = { enemy: e, zone: this.zoneId, until: this.s.time + 3 };
      }
      hawkReactionReady(route) {
        return !(this.hero[route === 'heal' ? 'hawkHealCd' : 'hawkRetreatCd'] > 0) &&
          !this.hawkAway() && this.partyChargeState(this.hero)?.slot !== 8 && !this.concussionActive(this.hero) && !this.mageSilenceActive(this.hero);
      }
      castReactiveHawk(combatants = this.zone().enemies) {
        const h = this.hero;
        if (h.class !== 'ranger' || h.hp <= 0 || !h.skills[0] ||
            this.hawkAway() || this.peace || this.s.mode === 'developer' ||
            this.s.challenge.pending || this.s.challenge.gameOver ||
            h.deathRollHeld || h.keeperHeld || this.tacticalScatterState(h) ||
            this.mageSilenceActive(h) || this.concussionActive(h) || this.partyChargeRecovery(h) > 0 ||
            this.partyChargeState(h) ||
            (h.order?.type === 'skill-approach' && (h.order.slot === 1 || h.order.slot === 8) && h.order.charged) ||
            h.mp < this.skillManaCost(1, this.skillFormRank(1, true), true)) return false;
        const notice = this._hawkHealer;
        if (notice) {
          delete this._hawkHealer;
          const e = notice.enemy;
          if (notice.until >= this.s.time && notice.zone === this.zoneId && e.hp > 0 &&
              !e.returning && this.zone().enemies.includes(e) &&
              this.hawkReactionReady('heal') &&
              this.cast(1, e.id, true, this.chargedEncounterSnapshot(), false, false, 'heal'))
            return true;
        }
        if (h.hawkRetreatCd > 0 || !combatants?.length) return false;
        const range = this.heroSkillRange(1, true);
        let chosen = null, closest = Infinity;
        for (const e of combatants) {
          if (!e.aggro || e.hp <= 0 || e.neutral || e.returning) continue;
          if (Math.abs(h.x - e.x) > range || Math.abs(h.y - e.y) > range) continue;
          const gap = dist(h, e);
          if (gap > range || (chosen && chosen.hpTarget !== 0 && gap > closest) ||
              !this.hawkRetreatKind(e) || !this.automaticHeroTargetAllowed(e) ||
              !this.tacticalDirectTargetable(e, true)) continue;
          if (!chosen || (chosen.hpTarget === 0 && e.hpTarget !== 0) ||
              ((chosen.hpTarget === 0) === (e.hpTarget === 0) &&
                (gap < closest || (gap === closest && this.idOrder(e, chosen) < 0)))) {
            chosen = e;
            closest = gap;
          }
        }
        return chosen
          ? this.cast(1, chosen.id, true, this.chargedEncounterSnapshot(), false, false, 'retreat')
          : false;
      }
      cast(slot, targetId, charged = false, encountersAtStart = null, automatic = false, queued = false, reactiveHawk = false) {
        if (this.hero.hp <= 0) return false;
        const requestedBasic = automatic === developerTap && this.s.mode === 'developer' &&
          slot === 1 && !charged;
        if (requestedBasic) automatic = true;
        if (this.hero.class === 'ranger' && (slot === 5 || (slot === 7 && !charged) ||
            (slot === 2 && charged) || (slot === 3 && !charged && !automatic))) return false;
        if (reactiveHawk && (this.hero.class !== 'ranger' || slot !== 1 || !charged ||
            automatic || queued || this.hero.hp <= 0 || this.s.mode === 'developer' ||
            this.partyChargeState(this.hero))) return false;
        if (this.concussionActive(this.hero) &&
            !(automatic ? this.hero.controlRolls?.basicCd?.critical : this.skillReady(slot, charged)))
          return false;
        // Classify by actual effect. Charged shield bash, Mage interrupt
        // and Rogue songs (including Mending's Wither) affect enemies.
        if (this.inMillhavenSanctuary() &&
            !(this.hero.class === 'ranger' && (slot === 3 || slot === 4 || (slot === 8 && !charged))) &&
            !(this.hero.class === 'paladin' && slot === 3 && !charged)) return false;
        // Rogue songs keep their performer-centered area. Only a queued
        // request may walk into range before calling the ordinary resolver.
        if (this.hero.class === 'rogue') {
          if (queued && !automatic && targetId != null && this.skillReady(slot, charged) &&
              this.hero.skills[slot - 1] && !this.peace && !this.mageSilenceActive(this.hero) &&
              !this.hero.deathRollHeld && !this.hero.keeperHeld && !this.tacticalScatterState(this.hero) &&
              !this.s.challenge.pending && !this.s.challenge.gameOver && this.hero.hp > 0 &&
              (!charged || this.partyChargeRecovery(this.hero) <= 0)) {
            const target = this.zone().enemies.find(e => e.id === targetId && e.hp > 0 &&
              !e.neutral && !this.attackResetProtected(e) && this.tacticalDirectTargetable(e, this.canControlDying(slot, charged)));
            if (target && (dist(this.hero, target) > this.heroSkillRange(slot, charged) ||
                !this.line(this.hero, target)))
              return this.approachSkillTarget(target, slot, charged, encountersAtStart);
          }
          if (slot === 1)
            return automatic && !charged ? this.castRogueBasic(targetId, requestedBasic ? developerTap : null)
              : !automatic ? this.castRogueSkill1(targetId, !!charged, encountersAtStart)
              : false;
          return !automatic ? this.castRoguePerformance(slot, targetId, !!charged, encountersAtStart) : false;
        }
        if (!implementedHeroCombatClasses.has(this.hero.class)) return false;
        if (this.s.mode === 'developer' && slot === 1 && automatic && !requestedBasic) return false;
        const i = slot - 1,
          rank = this.skillFormRank(slot, charged),
          isCharged = !!charged && slot >= 1 && slot <= 8,
          lesson = this.hero.class === 'ranger' && slot === 8 && !isCharged,
          rangerCare = this.hero.class === 'ranger' && slot === 3,
          vault = this.hero.class === 'ranger' && slot === 6 && isCharged,
          thread = this.hero.class === 'ranger' && slot === 1 && !isCharged && !automatic,
          countermand = this.hero.class === 'ranger' && slot === 8 && isCharged,
          hawk = this.hero.class === 'ranger' && slot === 1 && isCharged;
        if ((hawk || countermand) && (this.hero.hp <= 0 || this.hero.deathRollHeld || this.hero.keeperHeld ||
            this.tacticalScatterState(this.hero) || this.s.challenge.pending || this.s.challenge.gameOver ||
            this.concussionActive(this.hero) || this.hawkAway())) return false;
        if (
          this.s.challenge.pending ||
          this.s.challenge.gameOver ||
          this.tacticalScatterState(this.hero) ||
          this.hero.deathRollHeld ||
          this.hero.keeperHeld
        )
          return false;
        // A second tap lowers the shield immediately. The cooldown starts
        // only when the stance ends, not when it begins.
        if (
          slot === 3 &&
          this.hero.class === 'paladin' &&
          !isCharged &&
          (this.hero.shieldStance || 0) > 0
        ) {
          this.hero.shieldStance = 0;
          this.hero.shieldRank = 0;
          this.hero.cd[2] = this.skillCooldown(3);
          this.event('spell', {
            actor: 'hero',
            class: 'paladin',
            slot: 3,
            effect: 'shield-lowered',
            x: this.hero.x,
            y: this.hero.y,
          });
          return true;
        }
        if (
          !rank ||
          (automatic && slot === 1
            ? (this.hero.basicCd || 0) > 0
            : reactiveHawk ? !this.hawkReactionReady(reactiveHawk) : !this.skillReady(slot, isCharged)) ||
          this.peace
        ) {
          if (!rank) this.say('This skill must be learned from a rescued instructor.');
          return false;
        }
        if (isCharged && this.partyChargeRecovery(this.hero) > 0) return false;
        if (this.mageSilenceActive(this.hero) && !automatic) return false;
        if (
          this.hero.class === 'paladin' &&
          (this.hero.shieldStance || 0) > 0 &&
          (slot === 1 || (slot === 3 && isCharged))
        )
          return false;
        const scale = 1 + 0.15 * (rank - 1),
          steps = this.tacticMilestones(rank),
          chargedSecond =
            isCharged && slot === 2 ? R.chargedSkills.second?.[this.hero.class] : null,
          range = automatic && slot === 1
            ? this.heroBasicRange()
            : this.heroSkillRange(slot, isCharged),
          control = !automatic && this.canControlDying(slot, isCharged),
          bindingTarget = control && this.hero.class === 'ranger',
          waterball = slot === 8 && !isCharged && this.hero.class === 'mage',
          selected = waterball ? null : this.selectedHeroTarget(),
          targets = waterball || lesson || rangerCare ? [] : this.zone().enemies.filter(
            (e) =>
              e.hp > 0 &&
              !e.neutral &&
              (!vault || (!e.returning && e.hpTarget !== 0)) &&
              (!thread || (!this.isAbducted(e) && !this.shadowPinned(e) && !e.returning)) &&
              (!(automatic || reactiveHawk) || this.automaticHeroTargetAllowed(e) ||
                (requestedBasic && this.developerBasicTarget(e))) &&
              (!reactiveHawk || (e.id === targetId && !e.returning &&
                (reactiveHawk === 'heal' || !!this.hawkRetreatKind(e)))) &&
              !this.attackResetProtected(e) &&
              this.tacticalDirectTargetable(e, control) &&
              dist(e, this.hero) <= range &&
              (hawk || countermand ? !e.returning && !this.interiorAttackBlocked(this.hero, e) : vault || (!isCharged && slot === 1)
                ? this.rangedLine(this.hero, e) : this.line(this.hero, e)),
          ),
          preferredTargetId =
            targetId ??
            selected?.id ??
            (slot === 1 ? (this.basicComboTargetId ?? this.s.heroTarget) : null),
          requiresTarget =
            [1, 2, 6, 7].includes(slot) ||
            (slot === 5 && this.hero.class === 'mage' && !isCharged) ||
            (slot === 8 && this.hero.class !== 'paladin' && !waterball && !lesson) ||
            (slot === 4 && this.hero.class !== 'ranger'),
          // Automatic basics may cover a nearby lawful enemy when a selected
          // foe is beyond BASIC reach. The selection/lock stays intact for
          // deliberate manual skills; in-range selections still take priority.
          nearbyBasicFallback =
            automatic && slot === 1 &&
            this.automaticBasicNearbyFallbackAllowed(selected, range, targetId),
          lockedOut =
            requiresTarget &&
            ((!!selected && !nearbyBasicFallback) ||
              this.zone().enemies.some(
                (e) =>
                  e.id === targetId &&
                  e.hp > 0 && (bindingTarget || e.hpTarget !== 0) &&
                  !e.neutral &&
                  !this.attackResetProtected(e) &&
                  this.tacticalDirectTargetable(e, bindingTarget),
              )),
          assistedCross = this.hero.class === 'paladin' && slot === 1 && isCharged,
          target = assistedCross ? this.radiantCrossAim(targetId) :
            targets.find((e) => e.id === preferredTargetId && (bindingTarget || e.hpTarget !== 0)) ||
            (lockedOut
              ? null
              : (!automatic && !reactiveHawk && requiresTarget &&
                  this.chooseControlTarget(this.controlAim(slot, isCharged), targets.filter(e => e.hpTarget !== 0))) ||
                targets.find((e) => slot === 1 && e.id === this.s.heroTarget && e.hpTarget !== 0) ||
                targets.sort((a, b) => Number(a.hpTarget === 0) - Number(b.hpTarget === 0) ||
                  dist(a, this.hero) - dist(b, this.hero))[0]);
        if (thread && this._threads) {
          const explicit = targetId ?? selected?.id;
          if ([...this._threads.keys()].some(e => e.id === explicit) || !target && !explicit) return false;
        }
        // Deliberate Cross commands share native approach-and-release. No
        // clock is spent until the actual terrain-clipped hit is possible.
        if (assistedCross && !this.radiantCrossCanHit(target)) {
          if (!target || automatic || reactiveHawk) return false;
          return this.approachSkillTarget(target, slot, isCharged, encountersAtStart);
        }
        if (requiresTarget && !target) {
          // Covering fire during movement never authorizes pursuit, even when
          // an old selected/combo target remains valid beyond attack range.
          if (automatic || reactiveHawk) return false;
          // A deliberate targeted skill is an approach-and-release order.
          // Never consume mana or cooldown merely because the selected enemy
          // is beyond reach; targeting itself still does not move the hero.
          const wanted = this.zone().enemies.find(
            (e) =>
              e.id === preferredTargetId &&
              (!(countermand || vault) || (!e.returning && (countermand || e.hpTarget !== 0))) &&
              (!thread || (!this.isAbducted(e) && !this.shadowPinned(e))) &&
              e.hp > 0 && (control || e.hpTarget !== 0) &&
              !e.neutral &&
              !this.attackResetProtected(e) &&
              this.tacticalDirectTargetable(e, control),
          );
          return this.hero.mp >= this.skillManaCost(slot, rank, isCharged) &&
            this.approachSkillTarget(wanted, slot, isCharged, encountersAtStart);
        }
        // A rushing melee strike must be able to reach the foe without crossing terrain.
        const surge = slot === 6 && !isCharged && this.hero.class === 'mage';
        const dashFrom =
          surge || (slot === 6 && this.hero.class === 'paladin' && dist(this.hero, target) > 120)
            ? { x: this.hero.x, y: this.hero.y }
            : null;
        const dashTo = surge
          ? (dist(this.hero, target) > R.heroTactics.mage.earthSurge.landing
            ? this.rushDestination(target, R.heroTactics.mage.earthSurge.landing) : null)
          : dashFrom ? this.rushDestination(target) : null;
        if (dashTo && this.inMillhavenSanctuary(dashTo)) return false;
        if (dashTo && !this.clearSegment(this.hero, dashTo))
          return this.hero.mp >= this.skillManaCost(slot, rank, isCharged) &&
            this.approachSkillTarget(target, slot, charged, encountersAtStart);
        let patients;
        if (rangerCare) {
          if (this.mageSilenceActive(this.hero) || this.hero.hp <= 0 ||
              (automatic && (isCharged || this.partyChargeState(this.hero)))) return false;
          if (isCharged) patients = this.partyHealTargets();
          else {
            const patient = this.selectCompanionHealTarget([this.hero, ...this.activeLivingParty()],
              false, this.alliedHealCooldownRecoveryMultiplier() === 1);
            patients = patient ? [patient] : [];
          }
          if (!patients.length) return false;
        }
        const mageInterrupt = slot === 3 && this.hero.class === 'mage' && !isCharged,
          interruptTarget = mageInterrupt
            ? this.tacticalSkillTarget(
                R.heroTactics.mage.interrupt.range + steps * R.heroTactics.mage.interrupt.rangeStep,
                true,
              )
            : null;
        if (mageInterrupt && !interruptTarget) return false;
        // A companion-only rally needs an eligible recipient. Unlike tap
        // Haste, charged Ranger Skill 4 should never waste 20s in solo play.
        if (slot === 4 && this.hero.class === 'ranger' && isCharged) {
          const { radius } = this.companionRallySpec(rank);
          if (
            !this.activeLivingParty().some(
              (ally) => dist(ally, this.hero) <= radius && this.line(this.hero, ally),
            )
          )
            return false;
        }
        const cost = this.skillManaCost(slot, rank, isCharged);
        if (this.hero.mp < cost) return false;
        // Only a committed recast releases the old group. Capture identities
        // before snapping, since the arrow may arrive after a formation change.
        const excluded = thread ? [...(this._threads?.keys() || [])].map(e => e.id) : null;
        if (excluded?.length)
          for (const e of [...this._threads.keys()]) this.snapThread(e);
        this.hero.mp -= cost;
        // Manual skills and automatic basics have no authority to toggle
        // the player's timed Recall command; each retains its own cooldown.
        if (automatic && slot === 1) {
          if (requestedBasic) this.admitOpeningHeroAttack(target);
          this.hero.basicCd = this.basicSkillCooldown();
        } else if (slot === 3 && this.hero.class === 'paladin' && !isCharged) {
          this.hero.cd[i] = 0; // Shield Stance begins recovery when lowered.
        } else {
          // Distinct tactical forms recover independently; ordinary upgrades
          // retain the asymmetric shared lock.
          if (!thread && (!isCharged || !this.independentSkillForms(slot)))
            this.hero.cd[i] = this.skillCooldown(slot, false, isCharged ? null : target);
          // Hawk cooldowns commit on takeoff, independently of Silver Thread.
          if (reactiveHawk)
            this.hero[reactiveHawk === 'heal' ? 'hawkHealCd' : 'hawkRetreatCd'] = this.skillCooldown(1, true);
          else if (isCharged) this.hero.chargedCd[i] = this.skillCooldown(slot, true);
        }
        if (!reactiveHawk && target && requiresTarget && !assistedCross &&
            !(automatic && this.hero.order?.type === 'skill-approach'))
          this.s.heroTarget = selected?.id || (target.hpTarget === 0 ? null : target.id);
        if (dashTo) this.move(this.hero, dashTo, dist(this.hero, dashTo) + 1, 1);
        const power = this.power();
        // Automatic Heal still uses its skill roll and healing effect.
        const automaticBasic = automatic && slot === 1;
        const criticalReceipt =
          !lesson && slot >= 1 && slot <= 8 && this._criticalPartyNative
            ? this._criticalPartyNative.release(
                this,
                'hero/' + this.hero.class + '/' +
                  (automaticBasic ? 'auto' : slot + (isCharged ? '-charged' : '-tap')),
                'hero',
              )
            : null;
        // Observation only: presentation never authorizes a cast or changes its resolver.
        this.event('heroSkillCast', {
          actor: 'hero',
          class: this.hero.class,
          slot,
          charged: isCharged,
          ...(slot === 7 && this.activeWaterball() ? { water: true } : {}),
          automaticBasic,
          ...(reactiveHawk ? { reactiveHawk: true } : {}),
          x: this.hero.x,
          y: this.hero.y,
          fromX: dashFrom?.x ?? this.hero.x,
          fromY: dashFrom?.y ?? this.hero.y,
          target: (interruptTarget || target)?.id,
          targetX: (interruptTarget || target)?.x,
          targetY: (interruptTarget || target)?.y,
          rank,
        });
        if (waterball) {
          const spec = this.waterballSpec(rank);
          const duration = this.criticalHeroValue(criticalReceipt, spec.duration, 'wardDuration');
          this._waterball = { ...spec, hero: this.hero, zone: this.zoneId, until: this.s.time + duration };
          return true;
        }
        if (surge) return this.castEarthSurge(target, dashFrom, steps, power, scale, criticalReceipt);
        if (!isCharged && slot === 5 && this.hero.class === 'mage')
          return this.castImplosion(target, rank, steps, power * 2.3 * scale, criticalReceipt);
        if (lesson) return this.startLastLesson(rank);
        if (!isCharged && slot === 8) return this.castHeroUltimate(target, scale, steps, power, false, null, criticalReceipt);
        if (!isCharged && slot === 7 && this.hero.class === 'mage')
          return this.castMageChain(target, scale, steps, power, false, null, criticalReceipt);
        if (isCharged && slot >= 5 && slot <= 8)
          return this.castChargedAdvanced(
            slot,
            target,
            rank,
            scale,
            steps,
            power,
            encountersAtStart,
            criticalReceipt,
          );
        if (!isCharged && slot === 1 && !automatic) {
          const d = Math.max(1, dist(this.hero, target)),
            tapDamage = (power + R.balance.heroBaseDamageBonus) * scale * (thread ? 1 : R.chargedSkills.basicDamageMultiplier),
            damage = criticalReceipt?.critical
              ? this._criticalPartyNative.enhance(criticalReceipt, tapDamage, 'damage')
              : tapDamage,
            dx = (target.x - this.hero.x) / d,
            dy = (target.y - this.hero.y) / d;
          this.engage(target);
          if (this.hero.class === 'mage') {
            this.queueFriendlyProjectile(this.hero, {
              id: 'projectile-' + this.s.nextId++,
              x: this.hero.x,
              y: this.hero.y,
              originX: this.hero.x,
              originY: this.hero.y,
              dx,
              dy,
              target: target.id,
              damage,
              source: 'hero',
              // Constant travel speed: a distant enemy never makes this projectile faster.
              speed: 1.32 * (280 / 0.75),
              launchHeading: Math.atan2(dy, dx),
              life: 1.5,
              travelBudget: 540,
              traveled: 0,
              mageSkill1Homing: true,
              beamWidthScale: 2,
              trailPoints: [{ x: this.hero.x, y: this.hero.y }],
              delay: 0,
              style: 'beam',
              slot,
              charged: false,
              skillShape: 'single',
              ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
              ...(encountersAtStart ? { encountersAtStart } : {}),
            });
            this.event('projectileLaunch', {
              actor: 'hero',
              class: 'mage',
              source: 'hero',
              style: 'magic',
              slot,
              charged: false,
              beam: true,
              x: this.hero.x,
              y: this.hero.y,
              target: target.id,
            });
          } else if (this.hero.class === 'ranger') {
            const speed = R.projectileFlight.hero.silverThread;
            this.queueFriendlyProjectile(this.hero, {
              id: 'projectile-' + this.s.nextId++, source: 'hero', slot, style: 'arrow',
              x: this.hero.x, y: this.hero.y, target: target.id, speed,
              ...this.rangerArrowAim(target, speed), damage, skillShape: 'single',
              life: 620 * R.balance.friendlyProjectiles.lifeSeconds / speed,
              thread: { rank, tired: this.tiredStacks(), length: dist(this.hero, target), excluded },
              ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
            });
            this.event('projectileLaunch', {
              actor: 'hero', class: 'ranger', source: 'hero', style: 'arrow',
              slot, charged: false, count: 1, releasedCount: 1,
              x: this.hero.x, y: this.hero.y, target: target.id,
            });
          } else {
            this.queueFriendlyProjectile(this.hero, {
              id: 'projectile-' + this.s.nextId++,
              x: this.hero.x,
              y: this.hero.y,
              dx,
              dy,
              target: target.id,
              damage,
              source: 'hero',
              speed: 550,
              delay: 0,
              style: 'holy',
              slot,
              charged: false,
              skillShape: 'single',
              concussionSeconds: this.heroConcussionSeconds(rank),
              ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
              ...(encountersAtStart ? { encountersAtStart } : {}),
            });
            this.event('projectileLaunch', {
              actor: 'hero',
              class: 'paladin',
              source: 'hero',
              style: 'holy',
              slot,
              charged: false,
              x: this.hero.x,
              y: this.hero.y,
              target: target.id,
            });
          }
          this.event('skill1Tap', {
            slot,
            class: this.hero.class,
            actor: 'hero',
            source: 'hero',
            x: this.hero.x,
            y: this.hero.y,
            targetX: target.x,
            targetY: target.y,
            targetId: target.id,
          });
          return true;
        }
        if (isCharged && slot === 1) {
          const from = { x: this.hero.x, y: this.hero.y },
            angle = Math.atan2(target.y - from.y, target.x - from.x),
            cfg = R.chargedSkills.first,
            snapshot = {
              class: this.hero.class,
              zone: this.zoneId,
              deaths: this.s.statistics.deaths,
              from,
              angle,
              targetId: target.id,
              damage: criticalReceipt?.critical
                ? this._criticalPartyNative.enhance(
                    criticalReceipt, (power + R.balance.heroBaseDamageBonus) * scale, 'damage',
                  )
                : (power + R.balance.heroBaseDamageBonus) * scale,
              ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
              encountersAtStart,
            };
          if (!reactiveHawk) this.engage(target);
          if (this.hero.class === 'paladin') {
            const cross = {
              ...snapshot,
              kind: 'cross',
              rank,
              reach: cfg.paladin.reach + steps * cfg.paladin.reachStep,
              halfWidth: cfg.paladin.halfWidth + steps * cfg.paladin.halfWidthStep,
              admitted: [],
              remaining: 1,
              due: this.s.time + cfg.paladin.pulseGap,
            };
            this.resolveHeroCrossPulse(cross, 0);
            (this._heroSkillEffects ||= []).push(cross);
          } else if (this.hero.class === 'mage') {
            this.resolveWideArcaneBeam({
              ...snapshot,
              rank,
              reach: cfg.mage.reach + steps * cfg.mage.reachStep,
              halfWidth: cfg.mage.halfWidth + steps * cfg.mage.halfWidthStep,
            });
          } else {
            (this._heroSkillEffects ||= []).push({
              ...snapshot,
              kind: 'hawk', route: reactiveHawk || 'manual',
              x: from.x,
              y: from.y,
              elapsed: 0,
              traveled: 0,
              rank,
              budget: cfg.ranger.pathBudget + (rank - 1) * cfg.ranger.pathStep,
            });
            this.event('heroHawk', { wingTime: this.s.time,
              actor: 'hero',
              class: 'ranger',
              slot: 1,
              phase: 'launch', route: reactiveHawk || 'manual',
              x: from.x,
              y: from.y,
              targetId: target.id,
            });
          }
          return true;
        }
        if (isCharged && slot === 2) {
          const base = chargedSecond || R.chargedSkills.second[this.hero.class],
            def = {
              ...base,
              range: base.range ? base.range + steps * 5 : 0,
              radius: base.radius ? base.radius + steps * (base.radiusStep || 5) : 0,
              halfWidth: base.halfWidth ? base.halfWidth + steps * 2 : 0,
              slow: base.slow ? base.slow + steps * (base.slowStep || 0.25) : 0,
            },
            damage = power * 2.2 * scale,
            angle = Math.atan2(target.y - this.hero.y, target.x - this.hero.x),
            from = { x: this.hero.x, y: this.hero.y },
            end = {
              x: this.hero.x + Math.cos(angle) * (def.range || dist(this.hero, target)),
              y: this.hero.y + Math.sin(angle) * (def.range || dist(this.hero, target)),
            },
            angleDelta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)),
            inside = (e) =>
              def.shape === 'circle'
                ? dist(e, target) <= def.radius
                : def.shape === 'cone'
                  ? dist(e, this.hero) <= def.range &&
                    Math.abs(angleDelta(Math.atan2(e.y - this.hero.y, e.x - this.hero.x), angle)) <=
                      def.halfAngle
                  : def.shape === 'line'
                    ? this.distanceToSegment(e, from, end) <= def.halfWidth
                    : false;
          this.engage(target);
          let hits = 0, primaryLanded = false;
          for (const e of this.zone()
            .enemies.filter((e) => e.hp > 0 && !e.neutral && inside(e) && this.line(this.hero, e))
            .sort((a, b) => this.idOrder(a, b))) {
            if (this.damage(e, damage, 'hero', { area: true, control: true, encountersAtStart,
              skillShape: 'area', criticalExecution: criticalReceipt })) {
              hits++;
              if (e === target) primaryLanded = true;
              if (def.slow)
                this.applySlow(e, this.criticalHeroValue(
                  this.hero.class === 'mage' ? criticalReceipt : null,
                  def.slow, 'slowDuration',
                ));
              if (this.hero.class === 'paladin') this.weakenEnemy(e, rank, criticalReceipt, 'charged');
            }
          }
          // The arc is unconditional. A secondary hit cannot authorize a
          // melee flash or impact sound on a blocked primary target.
          if (this.hero.class !== 'paladin' || primaryLanded)
            this.event(this.hero.class === 'paladin' ? 'melee' : 'spell', {
              actor: 'hero',
              class: this.hero.class,
              source: 'hero',
              slot,
              charged: true,
              weapon: this.hero.class === 'paladin' ? 'sword' : undefined,
              x: target.x,
              y: target.y,
              target: target.id,
            });
          this.event('chargedArea', {
            slot,
            class: this.hero.class,
            actor: 'hero',
            source: 'hero',
            targetId: target.id,
            effect: def.effect,
            shape: def.shape,
            x: target.x,
            y: target.y,
            fromX: this.hero.x,
            fromY: this.hero.y,
            angle,
            radius: def.radius || 0,
            range: def.range || 0,
            halfAngle: def.halfAngle || 0,
            halfWidth: def.halfWidth || 0,
            hits,
          });
          return true;
        }
        if (slot === 3) {
          if (this.hero.class === 'paladin') {
            const cfg = R.heroTactics.paladin;
            if (isCharged) {
              const facing =
                  target || this.tacticalSkillTarget(cfg.bash.reach + steps * cfg.bash.reachStep),
                angle = facing
                  ? Math.atan2(facing.y - this.hero.y, facing.x - this.hero.x)
                  : Math.atan2(this.formationHeading?.y || 1, this.formationHeading?.x || 0),
                reach = cfg.bash.reach + steps * cfg.bash.reachStep,
                push = this.criticalHeroValue(
                  criticalReceipt, cfg.bash.push + steps * cfg.bash.pushStep, 'pushDistance',
                ),
                delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
              let hits = 0;
              for (const enemy of this.zone()
                .enemies.filter(
                  (e) =>
                    e.hp > 0 &&
                    !e.neutral &&
                    !this.attackResetProtected(e) &&
                    dist(e, this.hero) <= reach &&
                    Math.abs(delta(Math.atan2(e.y - this.hero.y, e.x - this.hero.x), angle)) <=
                      cfg.bash.halfAngle &&
                    this.line(this.hero, e),
                )
                .sort((a, b) => this.idOrder(a, b))) {
                const elite = enemy.type === 'boss' || enemy.captain || enemy.roomCaptain;
                if (
                  this.damage(
                    enemy,
                    power * cfg.bash.damage * scale * (elite ? cfg.bash.eliteDamage : 1),
                    'hero',
                    { area: true, control: true, encountersAtStart,
                      skillShape: 'area', criticalExecution: criticalReceipt },
                  )
                ) {
                  if (enemy.hp > 0) this.shieldPush(enemy, push, rank);
                  hits++;
                }
              }
              this.event('chargedArea', {
                actor: 'hero',
                class: 'paladin',
                slot: 3,
                effect: 'shield-bash',
                shape: 'cone',
                x: this.hero.x,
                y: this.hero.y,
                fromX: this.hero.x,
                fromY: this.hero.y,
                angle,
                range: reach,
                halfAngle: cfg.bash.halfAngle,
                hits,
              });
            } else {
              this.hero.shieldStance = this.criticalHeroValue(
                criticalReceipt, cfg.shield.duration, 'wardDuration',
              );
              this.hero.shieldRank = rank;
              this.resetBasicCombo();
              this.event('spell', {
                actor: 'hero',
                class: 'paladin',
                slot: 3,
                effect: 'shield-raised',
                x: this.hero.x,
                y: this.hero.y,
              });
            }
          } else if (this.hero.class === 'mage') {
            if (isCharged) {
              const cfg = R.heroTactics.mage.silence;
              this.hero.silenceField = {
                x: this.hero.x,
                y: this.hero.y,
                zone: this.zoneId,
                radius: cfg.radius + steps * cfg.radiusStep,
                casterUntil: this.s.time + cfg.casterDuration,
                until: this.s.time + this.criticalHeroValue(
                  criticalReceipt, cfg.duration + steps * cfg.durationStep, 'silenceDuration',
                ),
              };
              this.syncSilencedCompanionCharges();
              this.event('chargedArea', {
                actor: 'hero',
                class: 'mage',
                slot: 3,
                effect: 'silence-field',
                shape: 'circle',
                x: this.hero.x,
                y: this.hero.y,
                fromX: this.hero.x,
                fromY: this.hero.y,
                radius: this.hero.silenceField.radius,
                hits: this.zone().enemies.filter((e) => e.hp > 0 && this.mageSilenceActive(e))
                  .length,
              });
            } else {
              const cfg = R.heroTactics.mage.interrupt,
                enemy = interruptTarget;
              this.launchTargetedHeroSkill(enemy, 3, 0, 'magic', {
                effect: 'interrupt',
                speed: cfg.projectileSpeed,
                interruptAction: enemy.telegraph,
                interruptSuppression: cfg.suppression + steps * cfg.recoveryStep,
                interruptRecovery: cfg.enemyRecovery + steps * cfg.recoveryStep,
                ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
              });
            }
          } else {
            const spec = this.rangerHealSpec(rank);
            const amount = this.outgoingHeal(this.hero,
              this.criticalHeroValue(criticalReceipt, spec.amount, 'healAmount'));
            for (const u of patients) {
              (u.supportEffects ||= []).push({ type: 'health', seconds: spec.seconds,
                remaining: amount, ...(isCharged ? { partyHeal: true } : { rangerTicks: spec.ticks, tickAmount: amount * .05 }) });
              this.event('heal', { skillPresentation: true, class: 'ranger', slot: 3, charged: isCharged,
                x: u.x, y: u.y, resource: 'health',
                fromX: this.hero.x, fromY: this.hero.y, target: u === this.hero ? 'hero' : u.id });
            }
            if (isCharged) this.event('chargedArea', {
              slot, class: 'ranger', effect: R.chargedSkills.third.effect, shape: 'circle',
              x: this.hero.x, y: this.hero.y, fromX: this.hero.x, fromY: this.hero.y,
              radius: spec.radius, hits: patients.length,
            });
          }
        } else if (slot === 4) {
          if (this.hero.class === 'ranger') {
            if (isCharged) {
              const rally = this.companionRallySpec(rank),
                radius = rally.radius,
                until = this.s.time + this.criticalHeroValue(
                  criticalReceipt, rally.duration, 'hasteDuration',
                ),
                movement = rally.movement / 100,
                attackSpeed = rally.attack / 100;
              let allies = 0;
              for (const ally of this.activeLivingParty()) {
                if (dist(ally, this.hero) > radius || !this.line(this.hero, ally)) continue;
                const previousActive =
                  ally.rangerRallyZone === this.zoneId &&
                  (ally.rangerRallyUntil || 0) > this.s.time;
                ally.rangerRallyUntil = Math.max(previousActive ? ally.rangerRallyUntil : 0, until);
                ally.rangerRallyZone = this.zoneId;
                ally.rangerRallyMovement = Math.max(
                  previousActive ? ally.rangerRallyMovement || 0 : 0,
                  movement,
                );
                ally.rangerRallyAttack = Math.max(
                  previousActive ? ally.rangerRallyAttack || 0 : 0,
                  attackSpeed,
                );
                allies++;
              }
              this.event('chargedArea', {
                actor: 'hero',
                class: 'ranger',
                slot: 4,
                effect: 'companion-rally',
                shape: 'circle',
                x: this.hero.x,
                y: this.hero.y,
                fromX: this.hero.x,
                fromY: this.hero.y,
                radius,
                hits: allies,
              });
            } else {
              this.startShadowStep(rank, criticalReceipt);
              this.event('spell', {
                actor: 'hero',
                class: 'ranger',
                slot: 4,
                x: this.hero.x,
                y: this.hero.y,
              });
            }
          } else if (this.hero.class === 'paladin') {
            const cfg = R.heroTactics.paladin,
              advanced = isCharged ? cfg.grandJudgment : cfg.judgment,
              radius = isCharged ? advanced.radius + steps * advanced.radiusStep : 0,
              targets = isCharged
                ? this.zone()
                    .enemies.filter(
                      (e) =>
                        e.hp > 0 &&
                        !e.neutral &&
                        dist(e, target) <= radius &&
                        this.line(this.hero, e),
                    )
                    .sort((a, b) => this.idOrder(a, b))
                : [target];
            let hits = 0, primaryLanded = false;
            for (const enemy of targets) {
              const damage =
                (isCharged
                  ? enemy === target
                    ? advanced.primaryDamage
                    : advanced.splashDamage
                  : advanced.damage) *
                power *
                scale;
              if (!isCharged) {
                this.launchTargetedHeroSkill(enemy, 4, damage, 'holy', {
                  effect: 'judgment',
                  tauntDuration: this.criticalHeroValue(
                    criticalReceipt, advanced.taunt + steps * advanced.tauntStep, 'tauntDuration',
                  ),
                  ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
                });
                continue;
              }
              if (this.damage(enemy, damage, 'hero', { area: isCharged, control: true, encountersAtStart,
                skillShape: isCharged ? 'area' : 'single',
                criticalExecution: criticalReceipt })) {
                if (enemy === target) primaryLanded = true;
                // Captains and bosses keep their authored scripted specials;
                // boss basic-target provocation is deliberately short-lived.
                const tauntDuration =
                  enemy.type === 'boss'
                    ? Math.min(advanced.bossTaunt, this.criticalHeroValue(
                        criticalReceipt, advanced.taunt + steps * advanced.tauntStep, 'tauntDuration',
                      ))
                    : this.criticalHeroValue(
                        criticalReceipt, advanced.taunt + steps * advanced.tauntStep, 'tauntDuration',
                      );
                enemy.tauntUntil = Math.max(enemy.tauntUntil || 0, this.s.time + tauntDuration);
                hits++;
              }
            }
            if (isCharged)
              this.event('chargedArea', {
                actor: 'hero',
                class: 'paladin',
                slot: 4,
                effect: 'grand-judgment',
                primaryLanded,
                shape: 'circle',
                x: target.x,
                y: target.y,
                radius,
                hits,
                fromX: this.hero.x,
                fromY: this.hero.y,
                targetId: target.id,
              });
          } else {
            const cfg = R.heroTactics.mage,
              advanced = isCharged ? cfg.rupture : cfg.fracture,
              radius = isCharged ? advanced.radius + steps * advanced.radiusStep : 0,
              targets = isCharged
                ? this.zone()
                    .enemies.filter(
                      (e) =>
                        e.hp > 0 &&
                        !e.neutral &&
                        dist(e, target) <= radius &&
                        this.line(this.hero, e),
                    )
                    .sort((a, b) => this.idOrder(a, b))
                : [target];
            let hits = 0;
            for (const enemy of targets) {
              const damage =
                power *
                scale *
                (isCharged
                  ? enemy === target
                    ? advanced.primaryDamage
                    : advanced.splashDamage
                  : advanced.damage);
              if (!isCharged) {
                this.launchTargetedHeroSkill(enemy, 4, damage, 'magic', {
                  effect: 'arcane-fracture',
                  fractureTechnique: 'fracture',
                  fractureFraction: advanced.fraction + steps * advanced.fractionStep,
                  fractureDuration: this.criticalHeroValue(
                    criticalReceipt, advanced.duration + steps * advanced.durationStep,
                    'vulnerabilityDuration',
                  ),
                  ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
                });
                continue;
              }
              if (this.damage(enemy, damage, 'hero', { area: isCharged, control: true, encountersAtStart,
                skillShape: isCharged ? 'area' : 'single',
                criticalExecution: criticalReceipt })) {
                this.fractureEnemy(
                  enemy,
                  advanced.fraction + steps * advanced.fractionStep,
                  this.criticalHeroValue(
                    criticalReceipt, advanced.duration + steps * advanced.durationStep,
                    'vulnerabilityDuration',
                  ),
                  'rupture',
                );
                hits++;
              }
            }
            if (isCharged)
              this.event('chargedArea', {
                actor: 'hero',
                class: 'mage',
                slot: 4,
                effect: 'arcane-rupture',
                shape: 'circle',
                x: target.x,
                y: target.y,
                radius,
                hits,
                fromX: this.hero.x,
                fromY: this.hero.y,
                targetId: target.id,
              });
          }
        } else if (slot === 5 || (slot === 7 && this.hero.class === 'paladin')) {
          // Repeatable area attacks prioritize the chosen foe when relevant,
          // then the closest threats. Excess enemies remain dangerous.
          const contacts = [];
          const areaLimit =
            slot === 5 ? R.heroAreaTargetCaps[5].normal : R.heroAreaTargetCaps[7].paladinNormal;
          for (const e of this.zone()
            .enemies.filter(
              (e) =>
                e.hp > 0 && (e.hpTarget !== 0 || (slot === 5 && this.hero.class === 'mage')) &&
                !e.neutral &&
                !this.attackResetProtected(e) &&
                dist(e, this.hero) < (slot === 5 ? 350 : 500),
            )
            .sort(
              (a, b) =>
                (slot === 7 && b === target ? 1 : 0) - (slot === 7 && a === target ? 1 : 0) ||
                dist(a, this.hero) - dist(b, this.hero) ||
                this.idOrder(a, b),
            )
            .slice(0, areaLimit)) {
            const landed = this.damage(e, this.criticalHeroValue(
              this.hero.class !== 'mage' ? criticalReceipt : null,
              (slot === 7 ? power * 6 : power * 2.3) * scale, 'damage',
            ), 'hero', {
              area: true, control: slot === 5 && this.hero.class === 'mage', skillShape: 'area', criticalExecution: criticalReceipt,
            });
            if (landed) contacts.push({ x: e.x, y: e.y, target: e.id });
          }
          this.event('spell', {
            actor: 'hero',
            class: this.hero.class,
            source: 'hero',
            slot,
            radius: slot === 5 ? 350 : 500,
            contacts,
            x: this.hero.x,
            y: this.hero.y,
          });
        } else {
          const baseDmg =
              (slot === 1
                ? power + R.balance.heroBaseDamageBonus
                : slot === 2
                  ? power * 2.2
                  : slot === 6
                    ? power * 1.8 + 20
                    : this.hero.class === 'ranger' && slot === 7
                      ? power * R.heroTactics.ranger.piercingArrow.damage
                      : power * 10) * scale,
            comboState = slot === 1 ? this.nextBasicCombo(target.id) : null,
            combo = comboState?.step || 0,
            criticalBasicDamage =
              (slot === 1 ||
                (this.hero.class === 'paladin' && slot === 6) ||
                (this.hero.class === 'ranger' && slot === 7)) && criticalReceipt?.critical
                ? this._criticalPartyNative.enhance(criticalReceipt, baseDmg, 'damage')
                : baseDmg,
            dmg = criticalBasicDamage * (comboState?.multiplier || 1);
          if (this.hero.class === 'paladin') {
            const landed = this.damage(
              target,
              dmg,
              'hero',
              automatic ? { automaticBasic: true, criticalExecution: criticalReceipt } :
                slot === 1 ? { criticalExecution: criticalReceipt } :
                  { control: slot === 2, skillShape: 'single', criticalExecution: criticalReceipt },
            );
            if (landed) {
              if (slot === 2) this.weakenEnemy(target, rank, criticalReceipt);
              this.event('melee', {
                actor: 'hero',
                class: 'paladin',
                source: 'hero',
                weapon: 'sword',
                slot,
                x: target.x,
                y: target.y,
                target: target.id,
                combo,
              });
              if (slot === 1 && combo === 3)
                this.basicComboFinisher(
                  target,
                  { x: this.hero.x, y: this.hero.y },
                  criticalBasicDamage,
                  'hero',
                  'paladin',
                  automatic, undefined, undefined, criticalReceipt,
                );
            }
            this.event('swing', {
              actor: 'hero',
              class: 'paladin',
              source: 'hero',
              weapon: 'sword',
              slot,
              x: this.hero.x,
              y: this.hero.y,
              targetX: target.x,
              targetY: target.y,
              combo,
              ...(dashFrom ? { dash: true, fromX: dashFrom.x, fromY: dashFrom.y } : {}),
            });
          } else {
            this.engage(target);
            const bow = automatic && slot === 1 && this.hero.class === 'ranger' &&
              !this.hero.legacyEquipped ? this.hero.rangerGearTraining : null;
            const pin = this.hero.class === 'ranger' && slot === 2;
            const d = Math.max(1, dist(this.hero, target));
            this.queueFriendlyProjectile(this.hero, {
              id: 'projectile-' + this.s.nextId++,
              x: this.hero.x,
              y: this.hero.y,
              dx: (target.x - this.hero.x) / d,
              dy: (target.y - this.hero.y) / d,
              target: target.id,
              ...(bow?.heart ? { heartBonus: R.heroTactics.ranger.gear.heartBonus[bow.heart] } : {}),
              damage: pin ? this.criticalHeroValue(criticalReceipt, power * R.heroTactics.ranger.pin.damage * scale, 'damage') : dmg,
              ...(pin ? { shadowPin: this.shadowPinDuration(rank) } : {}),
              source: 'hero',
              speed: this.hero.class === 'ranger' ? R.projectileFlight.hero.rangerBasic : 550,
              ...(this.hero.class === 'ranger' ? {
                life: 550 * R.balance.friendlyProjectiles.lifeSeconds / R.projectileFlight.hero.rangerBasic,
              } : {}),
              style: this.hero.class === 'ranger' ? 'arrow' : 'magic',
              slot,
              ...(this.hero.class === 'ranger' && slot === 6
                ? { push: this.criticalHeroValue(criticalReceipt, 110 + 10 * this.heroControlSteps(rank), 'pushDistance'), concussionRank: rank }
                : {}),
              effect:
                this.hero.class === 'mage' && slot === 2
                  ? 'frost'
                  : undefined,
              combo,
              ...(automatic ? { automaticBasic: true } : {}),
              ...(criticalReceipt ? { criticalExecution: criticalReceipt } : {}),
              slow:
                this.hero.class === 'mage' && [2, 6].includes(slot)
                  ? slot === 2
                    ? this.criticalHeroValue(criticalReceipt, R.heroTactics.mage.frostBolt.slow + steps * R.heroTactics.mage.frostBolt.slowStep, 'slowDuration')
                    : this.criticalHeroValue(criticalReceipt, R.heroTactics.mage.magicShot.slow + steps * R.heroTactics.mage.magicShot.slowStep, 'slowDuration')
                  : this.hero.class === 'ranger' && automatic && slot === 1 && combo === 2
                    ? R.basicAttackCombo.rangerSecondSlowSeconds
                    : 0,
              ...(slot === 1 && combo === 3
                ? {
                    basicComboFinisher: true,
                    finisherBaseDamage: criticalBasicDamage,
                    finisherRange: this.basicFinisherRange(this.hero.class, rank),
                    finisherFromX: this.hero.x,
                    finisherFromY: this.hero.y,
                    comboClass: this.hero.class,
                  }
                : {}),
            });
            if (automatic && slot === 1 && this.hero.class === 'ranger') this.autoArrowVolley(target);
            if (bow?.pierce) this.rangerGearPierce(target, bow.pierce);
            this.event('projectileLaunch', {
              actor: 'hero',
              class: this.hero.class,
              source: 'hero',
              style: this.hero.class === 'ranger' ? 'arrow' : 'magic',
              slot,
              count: 1,
              combo,
              x: this.hero.x,
              y: this.hero.y,
              target: target.id,
            });
          }
        }
        return true;
      }
    }
    // Only genuinely implemented combat owners may admit a playable class.
    Campaign.heroCombatSupports = (id) => implementedHeroCombatClasses.has(id) || id === 'rogue';
    for (const name of Object.getOwnPropertyNames(HeroCombat.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(HeroCombat.prototype, name),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeHeroCombat = api;
})(typeof window !== 'undefined' ? window : globalThis);
