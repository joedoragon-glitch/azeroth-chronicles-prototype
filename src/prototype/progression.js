/* Hero growth, specialist curricula, equipment and companion inheritance. No browser state. */
(function (root) {
  'use strict';
  function install(
    Campaign,
    { D, R, classes, talentProfiles, talentMaxRanks, ceilings, expeditionCeilings, legacyWeapons },
  ) {
    const clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
      dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    class Progression {
      nameEquipment(family, slot, value) {
        const name = Campaign.normalizeCharacterName(value);
        if (
          !['weapon', 'armor'].includes(slot) ||
          !name ||
          !this.s.rescued[family] ||
          R.balance.equipment.tiers[family] === undefined
        )
          return false;
        this.hero[slot === 'weapon' ? 'customWeaponName' : 'customArmorName'] = name;
        return true;
      }
      talentProfile() {
        // Dormant authoring: no Rogue registry admission until Charm exists.
        return this.hero.class === 'rogue'
          ? R.rogueHeroFoundation.talents
          : talentProfiles[this.hero.class];
      }
      talentMaxRank(i) {
        return Number.isInteger(i) && i >= 0 && i < talentMaxRanks.length ? talentMaxRanks[i] : 0;
      }
      heroPassiveHpBonus() {
        return this.hero.class === 'paladin'
          ? R.balance.classPassives.paladin.hpPerLevel * this.hero.level
          : 0;
      }
      heroPassivePowerBonus() {
        return this.hero.class === 'mage'
          ? R.balance.classPassives.mage.powerPerLevel * this.hero.level
          : 0;
      }
      heroPassiveSpeedBonus() {
        return this.hero.class === 'ranger'
          ? R.balance.classPassives.ranger.speedPerLevel * this.hero.level
          : 0;
      }
      heroPassiveCooldownReduction() {
        return this.hero.class === 'ranger'
          ? R.balance.classPassives.ranger.cooldownReductionPerLevel * this.hero.level
          : 0;
      }
      heroMoveSpeed() {
        return (this.hero.speed + this.heroTalentSpeedBonus() + this.heroPassiveSpeedBonus()) *
          (1 + (this.rogueSongBoon?.(this.hero, 'quickstep')?.move || 0));
      }
      heroTrainedCooldownReduction() {
        return Math.min(5, Math.max(0, this.hero.talents[1] || 0)) *
          (R.resourceMode.manaEnabled ? 0 : R.cooldownBalance.reductionPerTalentRank);
      }
      heroCooldownReduction() {
        return Math.min(
          R.balance.classPassives.maxTotalCooldownReduction,
          this.heroTrainedCooldownReduction() + this.heroPassiveCooldownReduction(),
        );
      }
      companionKnowsClass(id) {
        // The existing Succession list records knowledge, not historical stats.
        // The active hero is counted once even at pending/game-over boundaries.
        return this.hero.class === id ||
          (this.s.challenge?.succession === true && this.s.challenge.fallen.includes(id));
      }
      companionClassPassive(id, perLevel) {
        return this.companionKnowsClass(id) ? perLevel * this.hero.level : 0;
      }
      companionInheritedCooldownReduction(unit) {
        const total = Math.min(R.balance.classPassives.maxTotalCooldownReduction,
          this.heroTrainedCooldownReduction() + this.companionClassPassive('ranger',
            R.balance.classPassives.ranger.cooldownReductionPerLevel));
        return total * this.expeditionSupportFraction('sharedTraining', unit);
      }
      companionSpecialCooldown(base, unit) {
        // Commit once at release, just like hero skills. Existing save clocks
        // remain literal seconds; do not rescale them on load or each tick.
        return base * (1 - this.companionInheritedCooldownReduction(unit));
      }
      armorEffectivenessFor(target) {
        const base = R.balance.classPassives.defaultArmorEffectiveness;
        if (target === this.hero)
          return target.class === 'paladin'
            ? base + R.balance.classPassives.paladin.armorEffectivenessPerLevel * target.level
            : base;
        return this.s.party.includes(target) && ['soldier', 'archer', 'pet'].includes(target.type)
          ? base + this.companionClassPassive('paladin',
            R.balance.classPassives.paladin.armorEffectivenessPerLevel) *
            this.expeditionSupportFraction('sharedTraining', target)
          : base;
      }
      heroNaturalMaxHp() {
        return (
          classes[this.hero.class].hp +
          R.balance.growth.hpPerLevel * (this.hero.level - 1) +
          this.heroPassiveHpBonus()
        );
      }
      heroTalentHpBonus() {
        return (this.hero.talents?.[2] || 0) * this.talentProfile().hp;
      }
      heroTalentDamageBonus() {
        return (this.hero.talents?.[0] || 0) * this.talentProfile().power;
      }
      heroTalentSpeedBonus() {
        return (this.hero.talents?.[3] || 0) * this.talentProfile().speed;
      }
      heroOtherHpBonus() {
        // Shared Strength inherits persistent bonuses, not a tonic the hero personally drank.
        const temporaryHp = this.hero.tonic ? this.hero.tonicBonus || 0 : 0;
        return Math.max(
          0,
          this.hero.maxHp - this.heroNaturalMaxHp() - this.heroTalentHpBonus() - temporaryHp,
        );
      }
      heroOtherDamageBonus() {
        return Math.max(
          0,
          this.power() -
            classes[this.hero.class].power -
            this.heroTalentDamageBonus() -
            this.heroPassivePowerBonus(),
        );
      }
      heroEquipmentArmorBonus() {
        return Math.max(0, this.armor() - this.hero.armor);
      }
      // Knowledge is claimed once per campaign, and every party actor reads
      // the currently earned bonus instead of copying permanent extra stats.
      criticalCodexCount() {
        return Object.keys(R.criticalCodices || {}).filter(
          (id) => this.s.criticalCodices?.[id] === true,
        ).length;
      }
      criticalCodexRate() {
        const { perBook, rogueExtra } = R.criticalCodexBalance;
        return perBook + (this.hero.class === 'rogue' ? rogueExtra : 0);
      }
      criticalPartyBonus(source = 'hero') {
        const balance = R.criticalCodexBalance;
        const earned = Math.min(balance.volumes, this.criticalCodexCount()) * this.criticalCodexRate();
        if (source === 'hero') return earned +
          (this.hero.class === 'rogue' ? 0.02 * Math.max(1, this.hero.level || 1) : 0) +
          (this.rogueSongBoon?.(this.hero, 'finale')?.criticalChance || 0);
        const unit = this.s.party.find((u) => u.id === source);
        if (!unit || !['soldier', 'archer', 'pet'].includes(unit.type)) return 0;
        const shared = (earned + this.companionClassPassive('rogue', 0.02)) *
          this.expeditionSupportFraction('sharedTraining', unit);
        // An in-range Rogue Finale can boost each actor's own future
        // critical probability, never the unrelated hero/world streams.
        return shared + (this.rogueSongBoon?.(unit, 'finale')?.criticalChance || 0);
      }
      criticalPartyChance(source = 'hero') {
        return Math.max(0, Math.min(1, 0.10 + this.criticalPartyBonus(source)));
      }
      expeditionSupportRank(id) {
        return this.s.expeditionSkills?.[id] || 0;
      }
      // Without a recipient, trainers quote the company guarantee alone.
      expeditionSupportFraction(id, unit) {
        const def = R.expeditionSupportSkills?.[id];
        if (!def) return 0;
        const paid = this.expeditionSupportRank(id) / def.maxRank,
          earned = (unit?.masteryPoints || 0) / R.balance.companions.mastery.fullInheritancePoints;
        // Add in whole percentage points before applying the 100% ceiling.
        return Math.min(100, Math.round(paid * 100) + Math.round(earned * 100)) / 100;
      }
      companionMasteryHpPercent(unit) {
        const cfg = R.balance.companions.mastery,
          points = unit?.masteryPoints || 0;
        return Math.min(points, cfg.fullInheritancePoints) * cfg.hpPercentPerPoint +
          Math.max(0, points - cfg.fullInheritancePoints) * cfg.hpPercentAfterInheritance;
      }
      companionInheritedHpBonus(unit) {
        return Math.round(
          (this.heroTalentHpBonus() + this.companionClassPassive('paladin',
            R.balance.classPassives.paladin.hpPerLevel)) * this.expeditionSupportFraction('sharedTraining', unit) +
            this.heroOtherHpBonus() * this.expeditionSupportFraction('sharedStrength', unit),
        );
      }
      companionInheritedDamageBonus(unit) {
        return Math.round(
          (this.heroTalentDamageBonus() + this.companionClassPassive('mage',
            R.balance.classPassives.mage.powerPerLevel)) * this.expeditionSupportFraction('sharedTraining', unit) +
            this.heroOtherDamageBonus() * this.expeditionSupportFraction('sharedStrength', unit),
        );
      }
      companionInheritedSpeedBonus(unit) {
        return (this.heroTalentSpeedBonus() + this.companionClassPassive('ranger',
          R.balance.classPassives.ranger.speedPerLevel)) * this.expeditionSupportFraction('sharedTraining', unit);
      }
      companionMoveSpeed(base, unit) {
        return base + this.companionInheritedSpeedBonus(unit);
      }
      companionInheritedArmorBonus(unit) {
        return this.heroEquipmentArmorBonus() * this.expeditionSupportFraction('sharedStrength', unit);
      }
      companionVitalityRank() {
        return this.s.companionVitalityRank || 0;
      }
      companionVitalityFraction(unit) {
        // Neri trains the whole company independently of individual experience.
        return this.companionVitalityRank() * R.balance.companions.vitalityPerRank +
          this.companionMasteryHpPercent(unit) / 100;
      }
      charmedCompanionProfile(unit) {
        if (!unit?.charmOrigin) return null;
        return (
          R.balance.companions.charmed[unit.charmOrigin.species]?.[
            unit.charmOrigin.role === 'archer' ? 'ranged' : 'melee'
          ] || null
        );
      }
      // A legitimately Charmed ranged monster launches at its unfortified
      // hostile archetype's effective speed, not its older friendly base speed.
      // Use live hostile profiles so later balance tuning cannot split them.
      charmedProjectileFlight(unit) {
        const profile = this.charmedCompanionProfile(unit);
        if (!profile || unit.type !== 'archer') {
          const speed = R.projectileFlight.companion.archerBasic;
          return { speed, life: 450 * R.balance.friendlyProjectiles.lifeSeconds / speed, style: 'arrow' };
        }
        const species = unit.charmOrigin.species;
        const speed = R.rangedProfiles[species]?.shotSpeed ??
          (profile.style === 'spectral'
            ? R.projectileFlight.ordinaryDefault.spectral
            : R.projectileFlight.ordinaryDefault.arrow);
        return {
          speed,
          // Charmed release mirrors its unfortified hostile weapon. Save-stored
          // historical shotSpeed never changes the original missed-shot budget.
          life: (R.projectileFlight.charmedDistance[species] ?? 780) / speed,
          style: profile.style || 'arrow',
        };
      }
      companionMaxHp(type, level = this.hero.level) {
        const profile = typeof type === 'object' ? this.charmedCompanionProfile(type) : null;
        const role = typeof type === 'object' ? type.type : type;
        const base = profile?.hp ?? R.balance.companions.hp[role];
        // Charmed allies use troop roles for AI, but keep their own HP growth.
        const growth = R.balance.companions.hpPerLevel[type?.charmOrigin ? 'charmed' : role];
        if (!base) throw Error('Unknown companion type');
        const raw =
          base +
          growth * Math.max(0, level - 1) +
          this.companionInheritedHpBonus(type);
        // Orin trains the chosen genuine Charmed individual. Recalculate from
        // the unpromoted baseline every time, never multiply old max HP.
        const ringleader = typeof type === 'object' &&
          type.charmRingleaderTrained === true &&
          this.isCharmedCompanion(type);
        // A passive, reversible night maximum: no saved additive bonus and
        // no multiplication of already-boosted HP on repeated transitions.
        const nightHp = typeof type === 'object'
          ? this.monsterNightBonuses(type).hp : 1;
        return Math.round(raw * (1 + this.companionVitalityFraction(type)) *
          (ringleader ? R.ringleaderScaling.hp : 1) * nightHp);
      }
      companionArmor(type) {
        const profile = typeof type === 'object' ? this.charmedCompanionProfile(type) : null;
        const base =
          (type?.charmRingleaderTrained ? profile?.trainedArmor : undefined) ??
          profile?.armor ?? R.balance.companions.armor[typeof type === 'object' ? type.type : type];
        if (base === undefined) throw Error('Unknown companion type');
        return base + this.companionInheritedArmorBonus(type);
      }
      syncCompanionStats(u) {
        if (!['soldier', 'archer', 'pet'].includes(u.type)) return;
        const profile = this.charmedCompanionProfile(u),
          next = this.companionMaxHp(u),
          gain = next - u.maxHp;
        if (profile) u.damage = profile.damage;
        u.maxHp = next;
        if (u.hp <= 0 || !gain) return;
        // Growth preserves pending damage. Never lift a fatal target or erase debt.
        if (u.hpTarget === 0 && gain > 0) return;
        u.hp = clamp(u.hp + gain, 1, next);
        if (u.hpTarget > 0) u.hpTarget = clamp(u.hpTarget + gain, 1, u.hp);
      }
      syncCompanionLevelStats() {
        for (const u of this.s.party) this.syncCompanionStats(u);
      }
      expeditionPartyCap(rank = this.s.expeditionRank || 1) {
        return Campaign.expeditionPartyCapFor(this.hero.class, rank);
      }
      expeditionInstructorCap(family) {
        return expeditionCeilings[family] || 0;
      }
      expeditionNextInstructor(rank = this.s.expeditionRank || 1) {
        return Object.keys(expeditionCeilings).find((id) => expeditionCeilings[id] > rank) || null;
      }
      expeditionUnlock(rank) {
        if (rank === 3) return 'Manual squad doctrine';
        if (rank < 2 || rank > 6) return '';
        // The conventional three classes retain exactly their existing copy.
        // New class-specific active capacity is derived from the same rule used
        // for save validation, not from a stale "active group 6" string.
        const detail =
          rank === 2
            ? this.hero.class === 'rogue'
              ? 'Resources'
              : 'Recruitment + resources'
            : rank === 4
              ? 'Full Barracks upgrade'
              : '';
        const capacity = 'active group ' + this.expeditionPartyCap(rank);
        return detail ? detail + ' · ' + capacity : capacity[0].toUpperCase() + capacity.slice(1);
      }
      expeditionTrainer() {
        return (
          Object.keys(expeditionCeilings)
            .filter(
              (id) => this.s.rescued[id] && expeditionCeilings[id] > (this.s.expeditionRank || 1),
            )
            .sort((a, b) => expeditionCeilings[a] - expeditionCeilings[b])[0] || null
        );
      }
      trainExpedition(family) {
        const cap = this.expeditionInstructorCap(family),
          rank = this.s.expeditionRank || 1;
        if (!this.s.rescued[family] || !cap || rank >= cap || rank >= 6) return false;
        this.s.expeditionRank = rank + 1;
        this.say(
          'Expedition Skill rank ' +
            this.s.expeditionRank +
            ' learned. ' +
            this.expeditionUnlock(this.s.expeditionRank) +
            '.',
        );
        this.event('expeditionRank', { rank: this.s.expeditionRank, family });
        return true;
      }
      skillLesson(slot, charged = false) {
        return this.hero.class === 'ranger' ? R.rangerTraining.forms[Number(!!charged)][slot] : slot;
      }
      skillLevel(id) {
        return this.hero.class === 'ranger' ? this.hero.rangerLevels[id] || 0 : this.hero.skills[id - 1];
      }
      // Map six independent levels onto the original combat curve, including both endpoints.
      rangerPowerRank(level) {
        return level ? 1 + (level - 1) * 7 / 5 : 0;
      }
      skillFormRank(slot, charged = false) {
        if (this.hero.class !== 'ranger') return this.hero.skills[slot - 1];
        return this.rangerPowerRank(this.skillLevel(this.skillLesson(slot, charged)));
      }
      teacherCatalog(family) {
        return (this.hero.class === 'ranger' ? R.rangerTraining.catalogs : R.teachers)[family] || null;
      }
      skillRevealed(slot) {
        if (this.hero.class === 'ranger') {
          const l = R.rangerTraining.byId[slot];
          return !!l && (l.teacher === 'start' || !!this.skillLevel(slot) ||
            !!this.s.rescued[l.teacher] || !!this.s.zones[this.boss(l.teacher).region]);
        }
        const def = D.skills.find((s) => s[0] === slot);
        return (
          !!def &&
          (slot === 1 ||
            !!this.hero.skills[slot - 1] ||
            !!this.s.rescued[def[4]] ||
            !!this.s.zones[this.boss(def[4]).region])
        );
      }
      trainRangerLesson(id, family, learning) {
        const catalog = this.teacherCatalog(family), level = this.skillLevel(id);
        if (this.hero.class !== 'ranger' || !this.s.rescued[family] ||
            !catalog?.[learning ? 'learn' : 'train']?.includes(id) ||
            learning !== (level === 0) || level >= catalog.maxRank ||
            !this.spend(this.skillTrainingCost(id, level))) return false;
        this.hero.rangerLevels[id] = level + 1;
        const { slot, charged } = R.rangerTraining.byId[id];
        if (slot === 2) this.s.companionCombatTraining = 2;
        this.event(learning ? 'learning' : 'upgrade', { slot, charged, rank: level + 1 });
        return true;
      }
      learn(slot, family) {
        if (this.hero.class === 'ranger') return this.trainRangerLesson(slot, family, true);
        const def = D.skills.find((s) => s[0] === slot),
          index = slot - 1;
        if (
          !def ||
          this.hero.skills[index] ||
          def[4] !== family ||
          !this.teacherCatalog(family)?.learn.includes(slot) ||
          !this.s.rescued[family]
        ) {
          this.say('Learning requires the correct rescued teacher and an unlearned skill.');
          return false;
        }
        if (!this.spend(this.skillTrainingCost(slot, 0))) {
          this.say('Not enough crowns to learn ' + def[1] + '.');
          return false;
        }
        this.hero.skills[index] = 1;
        if (slot === 2) this.s.companionCombatTraining = 2;
        this.say(
          def[1] +
            ' learned · Rank 1.' +
            (slot === 2
              ? ' Companion training advanced: Soldiers learned Holy Cleave; Archers learned Piercing Volley; pets unlocked charged second skills.'
              : ''),
        );
        this.event('learning', { slot });
        return true;
      }
      upgrade(slot, family) {
        if (this.hero.class === 'ranger') return this.trainRangerLesson(slot, family, false);
        const def = D.skills.find((s) => s[0] === slot),
          rank = this.hero.skills[slot - 1],
          next = rank + 1;
        if (
          !def ||
          !rank ||
          !this.teacherCatalog(family)?.train.includes(slot) ||
          !this.s.rescued[family] ||
          next > (this.teacherCatalog(family)?.maxRank || 0)
        ) {
          this.say('The rescued teacher or learned skill cannot support that rank.');
          return false;
        }
        if (!this.spend(this.skillTrainingCost(slot, rank))) {
          this.say('Not enough crowns to upgrade ' + def[1] + ' to Rank ' + next + '.');
          return false;
        }
        this.hero.skills[slot - 1] = next;
        this.say(def[1] + ' upgraded · Rank ' + next + '.');
        this.event('upgrade', { slot, rank: next });
        return true;
      }

      expeditionSupportTrainerCap(id, family) {
        return R.expeditionSupportSkills?.[id]?.trainers?.[family] || 0;
      }
      expeditionSupportBestTrainer(id) {
        const rank = this.expeditionSupportRank(id),
          def = R.expeditionSupportSkills?.[id];
        if (!def) return null;
        const capable = Object.entries(def.trainers || {})
          .filter(([family, cap]) => this.s.rescued[family] && cap > rank)
          .sort((a, b) => a[1] - b[1]);
        return capable.at(-1)?.[0] || null;
      }
      trainExpeditionSupport(id, family) {
        const def = R.expeditionSupportSkills?.[id],
          rank = this.expeditionSupportRank(id),
          next = rank + 1,
          cap = this.expeditionSupportTrainerCap(id, family);
        if (!def || !this.s.rescued[family] || !cap || next > cap || next > def.maxRank)
          return false;
        const cost = this.expeditionSupportCost(id);
        if (!this.spend(cost)) return false;
        this.s.expeditionSkills[id] = next;
        this.syncCompanionLevelStats();
        const pct = Math.round(this.expeditionSupportFraction(id) * 100);
        this.say(
          def.name +
            ' rank ' +
            next +
            ' learned · companions inherit at least ' +
            pct +
            '% of ' +
            (id === 'sharedTraining'
              ? 'applicable discipline and known class passive bonuses'
              : 'permanent bonus HP, damage and armor') +
            '.',
        );
        this.event('expeditionSupport', { id, rank: next, family });
        return true;
      }

      // Orin's optional *individual* Ringleader promotion is separate from
      // the Rogue Skill-2 elite signature and shared three-tier mastery.
      charmedRingleaderTrainingReason(unit, family = 'ridge') {
        if (family !== 'ridge' || !this.s.rescued.ridge)
          return 'Rescue Orin in Ironroot Highlands first.';
        const reason = this.companionServiceReason();
        if (reason) return reason;
        if (!unit || !this.s.party.includes(unit) ||
            !this.isCharmedCompanion(unit) || unit.hp <= 0)
          return 'Select a living, owned Charmed monster.';
        if (unit.charmRingleaderTrained === true)
          return 'This monster has already received Ringleader Training.';
        return '';
      }
      trainCharmedRingleader(companionId, family = 'ridge') {
        const unit = this.s.party.find((u) => u.id === companionId),
          reason = this.charmedRingleaderTrainingReason(unit, family);
        if (reason) {
          this.say(reason);
          return false;
        }
        const cost = R.balance.companions.ringleaderTrainingCost;
        if (!this.spend(cost)) {
          this.say('Ringleader Training requires ' + cost + ' crowns.');
          return false;
        }
        const oldMax = unit.maxHp,
          missingHp = Math.max(0, oldMax - unit.hp);
        unit.charmRingleaderTrained = true;
        unit.maxHp = this.companionMaxHp(unit);
        unit.hp = Math.max(1, Math.min(unit.maxHp, unit.maxHp - missingHp));
        this.say((unit.customName || unit.name) +
          ' received Ringleader Training from Orin for ' + cost + ' crowns.');
        this.event('charmRingleaderTraining', {
          companionId: unit.id, cost, hp: unit.maxHp,
          attack: this.companionAttackDamage(unit),
        });
        return true;
      }

      // All authentic active companions share earned adventure mastery, even when fallen.
      // One saved bounded counter per individual, with a separate receipt list
      // for guarded elite encounters that can temporarily replenish.
      awardCompanionMastery(points, guardianKey = null) {
        if (!Number.isInteger(points) || points < 1 ||
            ['arena', 'developer'].includes(this.s.mode)) return 0;
        const maximum = R.balance.companions.mastery.thresholds[2];
        let recipients = 0;
        for (const u of this.s.party || []) {
          if (!u || !['soldier', 'archer', 'pet'].includes(u.type) ||
              u.active === false || u.expeditionId ||
              (u.charmOrigin && !this.isCharmedCompanion(u)) ||
              (u.type === 'pet' && !this.petUnlocked(u.petFamily))) continue;
          const before = u.masteryPoints || 0;
          if (before >= maximum) continue;
          if (guardianKey !== null) {
            const seen = u.masteryGuardianKeys ||= [];
            if (seen.includes(guardianKey) || seen.length >= 256) continue;
            seen.push(guardianKey);
          }
          u.masteryPoints = Math.min(maximum, before + points);
          this.syncCompanionStats(u);
          recipients++;
        }
        return recipients;
      }
      xpRequired(level = this.hero.level) {
        return R.balance.growth.xpPerLevel * level;
      }
      xp(amount) {
        this.hero.xp += amount;
        while (this.hero.xp >= this.xpRequired()) {
          this.hero.xp -= this.xpRequired();
          this.hero.level++;
          if (this.hero.level === 2) this.endWagonCourtesy();
          this.awardCompanionMastery(1);
          this.hero.maxHp +=
            R.balance.growth.hpPerLevel +
            (this.hero.class === 'paladin' ? R.balance.classPassives.paladin.hpPerLevel : 0);
          // Keep dormant MP capacity age-correct for a future reactivation.
          this.hero.maxMp += R.manaBalance.perLevel;
          this.restoreFullHp(this.hero);
          if (R.resourceMode.manaEnabled) this.hero.mp = this.hero.maxMp;
          this.syncCompanionLevelStats();
          delete this.hero.potionEffect;
          this.hero.talentPoints++;
          if (this.s.mode !== 'arena' && this.hero.talents.some((r, i) => r < this.talentMaxRank(i)))
            this.s.discovered['npe:v1:talentPending'] = true;
          this.event('level', { level: this.hero.level });
          // The existing level message names the innate growth; Character holds the numbers.
          const growthName = {
            paladin: 'Fortitude',
            ranger: 'Agility',
            mage: 'Arcane Power',
            rogue: 'Mischief',
          }[this.hero.class];
          this.say(
            'Level ' +
              this.hero.level +
              '! ' +
              growthName +
              ' improved. Training point available.',
          );
          this.notice(
            'LEVEL ' + this.hero.level + ' · Training point available',
            5.5,
            this.hero.level === 2 && !this.tutorialSkipped()
              ? 'One point raises a discipline by one rank. Open your hero panel → Talents.'
              : '',
            'milestone',
            {
              requiresTalentPoints: true,
              firstTalentLesson: this.hero.level === 2,
              heroClass: this.hero.class,
            },
          );
        }
        if (this.zoneId === 'vale' && this.s.zones.vale) this.syncThornArrival(this.s.zones.vale);
      }

      trainCompanionVitality(family = 'archive') {
        if (this.companionVitalityRank() >= 1000000) return false;
        if (family !== 'archive' || !this.s.rescued.archive) return false;
        const cost = this.companionVitalityCost();
        if (!this.spend(cost)) return false;
        this.s.companionVitalityRank = this.companionVitalityRank() + 1;
        this.syncCompanionLevelStats();
        const pct = this.companionVitalityRank() * 10;
        this.say(
          'Companion Vitality rank ' +
            this.companionVitalityRank() +
            ' learned · companion max HP +' +
            pct +
            '%.',
        );
        this.event('companionVitality', { rank: this.companionVitalityRank(), family });
        return true;
      }

      talentSpent() {
        return (this.hero.talents || []).reduce((n, v) => n + v, 0);
      }
      applyTalentReset() {
        const spent = this.talentSpent();
        if (!spent) return 0;
        const hpBonus = this.heroTalentHpBonus(),
          missing = Math.max(0, this.hero.maxHp - this.hero.hp),
          alive = this.hero.hp > 0;
        this.hero.maxHp = Math.max(1, this.hero.maxHp - hpBonus);
        this.hero.hp = alive ? Math.max(1, this.hero.maxHp - missing) : 0;
        this.hero.talents = [0, 0, 0, 0];
        this.hero.talentPoints += spent;
        this.syncCompanionLevelStats();
        return spent;
      }
      freeResetTalents() {
        if ((this.hero.freeTalentResets || 0) <= 0) return false;
        const spent = this.talentSpent();
        if (!spent) return false;
        this.hero.freeTalentResets--;
        this.applyTalentReset();
        this.say(
          'Discipline training reset for free · ' +
            spent +
            ' training point' +
            (spent === 1 ? '' : 's') +
            ' refunded · ' +
            this.hero.freeTalentResets +
            ' free reset' +
            (this.hero.freeTalentResets === 1 ? '' : 's') +
            ' left.',
        );
        this.event('talentRespec', {
          points: spent,
          free: true,
          remaining: this.hero.freeTalentResets,
        });
        return true;
      }
      resetTalents(family = 'archive') {
        if (family !== 'archive' || !this.s.rescued.archive) return false;
        const spent = this.talentSpent();
        if (!spent || !this.spend(this.talentRespecCost())) return false;
        this.applyTalentReset();
        this.say(
          'Discipline training reset · ' +
            spent +
            ' training point' +
            (spent === 1 ? '' : 's') +
            ' refunded.',
        );
        this.event('talentRespec', { points: spent, family, free: false });
        return true;
      }
      rangerSupportRank(type) {
        const key = type === 'health' ? 'heal' : 'mana';
        return this.s.rangerSupport?.[key] || 1;
      }
      rangerSupportAmount(type) {
        const rank = this.rangerSupportRank(type),
          values = type === 'health' ? R.rangerSupport.healAmounts : R.rangerSupport.manaAmounts;
        return values[Math.min(values.length, rank) - 1];
      }

      trainRangerSupport(type, family = 'archive') {
        if (
          (!R.resourceMode.manaEnabled && type === 'mana') ||
          family !== 'archive' ||
          !this.s.rescued.archive ||
          !['health', 'mana'].includes(type)
        )
          return false;
        const key = type === 'health' ? 'heal' : 'mana',
          rank = this.rangerSupportRank(type);
        if (rank >= 2) {
          this.say(
            (type === 'health' ? 'Ranger Heal' : 'Ranger Mana Recovery') +
              ' is already at maximum training.',
          );
          return false;
        }
        const cost = this.rangerSupportCost(type);
        if (!this.spend(cost)) return false;
        this.s.rangerSupport[key] = 2;
        const amount = this.rangerSupportAmount(type);
        this.say(
          (type === 'health' ? 'Ranger Heal' : 'Ranger Mana Recovery') +
            ' upgraded · restores ' +
            amount +
            ' ' +
            (type === 'health' ? 'HP to the active party' : 'MP to the hero') +
            ' over five seconds.',
        );
        this.event('rangerSupportTraining', { type, rank: 2 });
        return true;
      }
      weaponTierBonus(tier = this.hero.weapon) {
        return (
          R.balance.equipment.bonuses.weapon[tier] +
          (this.hero.reforges['weapon:' + tier] ? R.balance.equipment.reforgeBonus.weapon : 0)
        );
      }
      bestLegacyWeapon() {
        let bestName = '',
          bestPower = 0;
        for (const name of this.s.legacyInventory || []) {
          const power = legacyWeapons[name] || 0;
          if (power > bestPower) {
            bestName = name;
            bestPower = power;
          }
        }
        return { name: bestName, power: bestPower };
      }
      autoEquipBestWeapon() {
        this.hero.weaponSelection = null; // A newly acquired tier uses automatic best-weapon selection.
        if (!Array.isArray(this.s.legacyInventory) && this.hero.legacyEquipped === undefined)
          return 'tier';
        const legacy = this.bestLegacyWeapon(),
          tierPower = this.weaponTierBonus();
        if (legacy.power > tierPower) {
          this.hero.legacyWeaponPower = legacy.power;
          this.hero.legacyWeaponName = legacy.name;
          this.hero.legacyEquipped = true;
        } else this.hero.legacyEquipped = false;
        return this.hero.legacyEquipped ? 'legacy' : 'tier';
      }
      prepaidLessons(teacher) {
        if (this.hero.class !== 'ranger' || !this.s.rescued[teacher]) return [];
        const smith = Object.keys(R.rangerTraining.smithPartners)
          .find(key => R.rangerTraining.smithPartners[key] === teacher);
        if (!smith || !this.s.rescued[smith]) return [];
        const tier = R.balance.equipment.tiers[smith], h = this.hero;
        return ['heart', 'pierce', 'rain'].filter(key =>
          (key !== 'pierce' || tier >= 2) &&
          (key === 'rain' ? h.armorTier : h.weapon) >= tier &&
          h.rangerGearTraining[key] < tier).map(key => ({ key, tier, smith }));
      }
      claimGearLesson(teacher, key) {
        const lesson = this.prepaidLessons(teacher).find(l => l.key === key);
        if (!lesson) return false;
        this.hero.rangerGearTraining[key] = lesson.tier;
        return true;
      }
      gear(family, slot, reforge = false) {
        const tier = R.balance.equipment.tiers[family];
        if (!tier || !this.s.rescued[family] || !['weapon', 'armor'].includes(slot)) return false;
        const old = slot === 'weapon' ? this.hero.weapon : this.hero.armorTier,
          bonuses =
            slot === 'weapon'
              ? R.balance.equipment.bonuses.weapon
              : R.balance.equipment.bonuses.armor,
          reforgeBonus = R.balance.equipment.reforgeBonus[slot],
          key = slot + ':' + tier,
          label = slot === 'weapon' ? 'Weapon' : 'Armor';
        if (reforge) {
          if (old < tier) {
            this.say('Buy ' + label.toLowerCase() + ' tier ' + tier + ' before reforging it.');
            return false;
          }
          if (old > tier) {
            this.say(
              label +
                ' tier ' +
                tier +
                ' has been surpassed by tier ' +
                old +
                ' and can no longer be reforged here.',
            );
            return false;
          }
          if (this.hero.reforges[key]) {
            this.say(
              label +
                ' tier ' +
                tier +
                ' is already reforged. This smith has nothing more to add to it.',
            );
            return false;
          }
          if (!this.spend(this.equipmentCost(slot, tier, true))) {
            this.say('Not enough crowns to reforge ' + label.toLowerCase() + ' tier ' + tier + '.');
            return false;
          }
          this.hero.reforges[key] = true;
          this.say(
            label +
              ' tier ' +
              tier +
              ' reforged · +' +
              reforgeBonus +
              ' ' +
              (slot === 'weapon' ? 'power' : 'armor') +
              '.',
          );
        } else {
          if (old >= tier) {
            this.say(
              old === tier
                ? label + ' tier ' + tier + ' already owned. Tier purchases are one-time.'
                : label +
                    ' tier ' +
                    tier +
                    ' already surpassed by your tier ' +
                    old +
                    ' ' +
                    slot +
                    '.',
            );
            return false;
          }
          if (!this.spend(this.equipmentCost(slot, tier))) {
            this.say('Not enough crowns for ' + label.toLowerCase() + ' tier ' + tier + '.');
            return false;
          }
          this.hero[slot === 'weapon' ? 'weapon' : 'armorTier'] = tier;
          this.say(
            label +
              ' upgraded to tier ' +
              tier +
              ' · +' +
              bonuses[tier] +
              ' ' +
              (slot === 'weapon' ? 'power' : 'armor') +
              '.',
          );
        }
        if (slot === 'weapon') this.autoEquipBestWeapon();
        this.event('purchase', { slot, tier, reforge });
        return true;
      }
      equipLegacy(name) {
        if (!legacyWeapons[name] || !this.s.legacyInventory?.includes(name)) return false;
        this.hero.legacyWeaponPower = legacyWeapons[name];
        this.hero.legacyWeaponName = name;
        this.hero.legacyEquipped = true;
        this.hero.weaponSelection = name;
        return true;
      }
      equipTierWeapon() {
        if (!this.hero.weapon) return false;
        this.hero.legacyEquipped = false;
        this.hero.weaponSelection = 'tier';
        return true;
      }
      restoreWeaponSelection() {
        const choice = this.hero.weaponSelection;
        if (choice === 'tier' && this.hero.weapon) {
          this.hero.legacyEquipped = false;
          return 'tier';
        }
        if (
          typeof choice === 'string' &&
          legacyWeapons[choice] &&
          this.s.legacyInventory?.includes(choice)
        ) {
          this.equipLegacy(choice);
          return 'legacy';
        }
        // Historical saves without an explicit choice retain the old best-weapon migration.
        return this.autoEquipBestWeapon();
      }
      power() {
        if (this.hero.legacyEquipped)
          return (
            this.hero.power +
            (this.hero.legacyWeaponPower || 0) +
            this.heroTalentDamageBonus() +
            this.heroPassivePowerBonus()
          );
        return (
          this.hero.power +
          (this.hero.weapon ? 0 : this.hero.legacyWeaponPower || 0) +
          R.balance.equipment.bonuses.weapon[this.hero.weapon] +
          (this.hero.reforges['weapon:' + this.hero.weapon]
            ? R.balance.equipment.reforgeBonus.weapon
            : 0) +
          this.heroTalentDamageBonus() +
          this.heroPassivePowerBonus()
        );
      }
      armor() {
        return (
          this.hero.armor +
          R.balance.equipment.bonuses.armor[this.hero.armorTier] +
          (this.hero.reforges['armor:' + this.hero.armorTier]
            ? R.balance.equipment.reforgeBonus.armor
            : 0)
        );
      }
      expectedMaxMp() {
        return classes[this.hero.class].mp + R.manaBalance.perLevel * (this.hero.level - 1);
      }
      normalizeManaProgression(force = false) {
        if (!force && this.s.manaBalanceVersion === 1) return;
        const oldMax = Math.max(1, this.hero.maxMp || classes[this.hero.class].mp),
          ratio = clamp((this.hero.mp || 0) / oldMax, 0, 1),
          next = this.expectedMaxMp();
        this.hero.maxMp = next;
        this.hero.mp = Math.min(next, next * ratio);
        this.s.manaBalanceVersion = 1;
      }
      manaCombatActive() {
        return (
          !this.peace &&
          this.liveZone().enemies.some(
            (e) => e.hp > 0 && !e.neutral && e.aggro && !e.returning && dist(e, this.hero) < 700,
          )
        );
      }
      manaRegenRate() {
        const cfg = R.manaBalance.regen,
          rank = this.hero.talents[1] || 0,
          mana = this.talentProfile().mana;
        return this.manaCombatActive()
          ? cfg.combat + rank * mana * 0.125
          : cfg.outOfCombat + rank * mana * 0.25;
      }
      talent(i) {
        const max = this.talentMaxRank(i);
        if (!max || !this.hero.talentPoints || this.hero.talents[i] >= max) return false;
        this.hero.talentPoints--;
        this.hero.talents[i]++;
        if (i === 2) {
          const gain = this.talentProfile().hp;
          this.hero.maxHp += gain;
          this.hero.hp += gain;
        }
        this.syncCompanionLevelStats();
        return true;
      }
    }
    // One class-aware capacity source for active party, Barracks and v4 saves.
    // Rogue is deliberately not registered as playable yet.
    const activeSlotBonuses = Object.freeze({ rogue: 1 });
    Campaign.activeSlotBonuses = activeSlotBonuses;
    Campaign.expeditionPartyCapFor = (heroClass, rank) =>
      R.balance.companions.activeCaps[clamp(rank, 1, 6)] +
      (activeSlotBonuses[heroClass] || 0);
    for (const name of Object.getOwnPropertyNames(Progression.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(Progression.prototype, name),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeProgression = api;
})(typeof window !== 'undefined' ? window : globalThis);
