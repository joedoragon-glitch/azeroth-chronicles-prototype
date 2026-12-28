/* Rewards policies on the shared Campaign state. */
(function (root) {
  'use strict';
  const Narration =
    typeof PrototypeNarration !== 'undefined' ? PrototypeNarration : require('./narration.js');
  function install(Campaign, { D, R, dungeonIds }) {
    class Rewards {
      regionalEnemyRewards(regionIndex, kind = 'ordinary') {
        const r = D.regions[regionIndex],
          mean = (r.gold_range[0] + r.gold_range[1]) / 2;
        if (kind === 'fieldCaptain')
          return {
            gold: Math.round(mean * R.balance.rewards.fieldCaptainCrownsMultiplier),
            xp: Math.round(r.enemy_xp * R.balance.rewards.fieldCaptainXpMultiplier),
          };
        if (kind === 'roomGuard')
          return {
            gold: Math.max(1, Math.floor(mean * R.balance.rewards.roomGuardCrownsFraction)),
            xp: r.guard_xp,
          };
        return {
          gold: kind === 'night' ? r.gold_range[0] : Math.floor(mean),
          xp: kind === 'guard' ? r.guard_xp : r.enemy_xp,
        };
      }
      bossRewards(b, form) {
        if (form !== 'true') return { gold: b.gold, xp: b.xp };
        if (b.kind === 'dungeon' && this.s.phase !== 'adventure') {
          const i = dungeonIds.indexOf(b.id);
          return {
            gold: R.balance.rewards.awakenedBossCrowns[i],
            xp: R.balance.rewards.awakenedBossXp[i],
          };
        }
        return {
          gold: b.gold * R.balance.rewards.trueBossMultiplier,
          xp: b.xp * R.balance.rewards.trueBossMultiplier,
        };
      }
      ringleaderRewards(base) {
        return {
          gold: base.gold * R.balance.rewards.ringleaderMultiplier,
          xp: base.xp * R.balance.rewards.ringleaderMultiplier,
        };
      }
      dungeonClearReward(id) {
        return R.balance.rewards.dungeonClearCrowns[dungeonIds.indexOf(id)];
      }
      resourceDepositReward(carry) {
        return Math.floor(carry + 1e-7);
      }
      // Resolve drops after role assignment. New rooms and existing campaigns
      // use the same lookup, including future species or role adjustments.
      sideResidentRewards(zoneId, profile) {
        return this.regionalEnemyRewards(this.regionIndex(zoneId), 'ordinary', profile);
      }
      sideRewardLimits(z) {
        let xp = 0, gold = 0;
        for (const e of z.enemies) {
          if (!e.sideDungeon || e.reinforcement || e.summon ||
              e.developerSummon || e.form !== 'normal') continue;
          const full = this.enemyReward(e, e.level);
          xp += full.xp;
          gold += full.gold;
        }
        return { xp: Math.ceil(xp * 115 / 100), gold: Math.ceil(gold * 115 / 100) };
      }
      refreshSideRewards(z) {
        if (z.sideCleared || this.peace || !this.sideDungeon(z.id)) return;
        // Earlier candidates kept only the remaining amounts. Recover the
        // prior spend from their saved roster before applying new drops.
        if (z.sideXpLeft !== undefined && z.sideXpPaid === undefined) {
          const old = this.sideRewardLimits(z);
          z.sideXpPaid = Math.max(0, old.xp - z.sideXpLeft);
          z.sideGoldPaid = Math.max(0, old.gold - z.sideGoldLeft);
        }
        const refresh = (e, species = e.species) => {
          const base = this.sideResidentRewards(z.id, { ...e, species, form: 'normal' });
          Object.assign(e, e.form === 'ringleader' ? this.ringleaderRewards(base) : base);
        };
        for (const e of z.enemies)
          if (!e.summon && !e.developerSummon && (e.sideDungeon || e.form === 'ringleader'))
            refresh(e);
        // A mixed pair may already have banked its first combat profile.
        for (const wave of Object.values(this.s.pending))
          if (wave.kind === 'mob' && wave.zone === z.id) {
            refresh(wave.base);
            if (wave.first) refresh(wave.first, wave.base.species);
          }
        if (this.zoneId === z.id && this.s.streak.first && this.s.streak.key)
          refresh(this.s.streak.first, this.s.streak.key.slice(z.id.length + 1));
        if (z.sideXpPaid !== undefined) this.syncSideRewardBalance(z);
      }
      syncSideRewardBalance(z) {
        const limit = this.sideRewardLimits(z);
        z.sideXpPaid ??= 0;
        z.sideGoldPaid ??= 0;
        z.sideXpLeft = Math.max(0, limit.xp - z.sideXpPaid);
        z.sideGoldLeft = Math.max(0, limit.gold - z.sideGoldPaid);
      }
      awardEnemyReward(e) {
        const r = this.enemyReward(e);
        if (this.sideDungeon() && !e.developerSummon) {
          const z = this.zone();
          if (z.sideXpLeft === undefined) this.syncSideRewardBalance(z);
          // Reserve drops when created so uncollected bags cannot overdraw
          // the pool. The normal pickup path never charges the room again.
          r.xp = Math.min(r.xp, z.sideXpLeft);
          r.gold = Math.min(r.gold, z.sideGoldLeft);
          z.sideXpPaid += r.xp;
          z.sideGoldPaid += r.gold;
          z.sideXpLeft -= r.xp;
          z.sideGoldLeft -= r.gold;
        }
        // Keep the campaign within its save limit without discarding existing drops.
        if (r.gold > 0 && this.s.loot.length >= 5000) this.grant(r.gold, 0);
        else if (r.gold > 0)
          this.s.loot.push({
            id: 'loot-' + this.s.nextId++,
            zone: this.s.zone,
            x: e.x,
            y: e.y,
            gold: r.gold,
          });
        this.xp(r.xp);
      }
      guardianRewards(z) {
        if (z.guardRewardsVersion === 2) return;
        z.guardRewardsVersion = 2;
        for (const e of z.enemies.filter((e) => e.guard)) {
          e.gold = 0;
          e.xp = 0;
        }
        for (const p of Object.values(this.s.pending))
          if (p.kind === 'mob' && p.zone === z.id && p.base.guard) {
            p.base.gold = 0;
            p.base.xp = 0;
          }
      }
      payQuest(q, p) {
        if (!q || !p?.done || (q.secondary && !p.active) || p.paid || p.closedByPeace) return false;
        p.paid = true;
        p.active = false;
        // Credit only a real once-paid quest; reserve/fallen actors receive none.
        this.awardCompanionMastery(1);
        if (q.kind === 'barracks')
          this.say('First Barracks established. You now have a field base for companion recovery.');
        else {
          this.grant(q.gold, q.xp);
          this.say(
            q.name + ' complete. Reward delivered: ' + q.gold + ' crowns and ' + q.xp + ' XP.',
          );
          // The paid flag already persists in v4 saves: no second narrative flag or replay.
          const index = Number(q.id.slice('quest-'.length));
          const payoff = Number.isInteger(index) ? Narration[index] : null;
          if (payoff?.kind === 'milestone') this.notice(R.questFollowups.milestone[0], 5.5, '', 'milestone');
          else if (payoff && !R.questCards[q.id] && !R.questFollowups[q.target])
            this.notice(
              payoff.text,
              payoff.kind === 'milestone' ? 5.5 : 6.8,
              '',
              payoff.kind,
              payoff.kind === 'narration'
                ? { scope: 'region', region: q.region, zone: null, visit: null }
                : {},
            );
        }
        this.event('questComplete', { id: q.id });
        this.event('quest', { id: q.id, automatic: true });
        return true;
      }
      storyReadings() {
        // Reconstruct earned prose from existing v4 facts, including older saves.
        const entries = this.questDefs().flatMap((q) => {
          const index = Number(q.id.slice('quest-'.length)),
            payoff = Narration[index];
          return this.s.quests[q.id]?.paid && payoff
            ? [{ text: payoff.kind === 'milestone' ? R.questFollowups.milestone[0] : payoff.text, region: q.region, kind: payoff.kind }]
            : [];
        });
        for (const [zone, text] of Object.entries(R.dungeonLore || {})) {
          const region = D.regions[this.regionIndex(zone)]?.id;
          if (this.s.discovered[region + ':dungeon-lore:' + zone])
            entries.push({
              // A full D04 reading becomes eligible only after the actual
              // private-quarters furniture has been inspected in the Citadel.
              text: zone === 'citadel' &&
                  this.s.discovered['citadel:veyra-private-quarters-inspected']
                ? Narration.approved.D04.en
                : text,
              region,
            });
        }
        for (const side of R.sideDungeons || [])
          if (side.lore && this.s.discovered[side.region + ':side-lore:' + side.id])
            entries.push({ text: side.lore, region: side.region });
        // Reconstruct earned descriptions from existing v4 exploration facts,
        // including saves made before their text had a visible notice.
        for (const [region, site, id] of [
          ['vale', 'goblin-camp', 'L01'],
          ['march', 'mire-nests', 'L02'],
          ['highlands', 'ogre-hearth', 'L03'],
        ])
          if (this.s.discovered[region + ':' + site])
            entries.push({ text: Narration.approved[id].en, region, kind: 'narration' });
        // The identity is never visible before claiming the actual throne.
        if (this.s.throneClaimed)
          entries.push({ text: Narration.approved.M01.en, region: 'crown', kind: 'milestone' });
        if (this.s.finalRestCompleted)
          entries.push({ text: Narration.approved.M02.en, region: this.definition().id, kind: 'milestone' });
        if (this.s.keeperEvidence)
          entries.push({
            text: 'The orders bear the Keeper’s seal. The plan to seize the specialists began among these shelves.',
            region: 'march',
          });
        for (const n of this.noticeHistory || []) {
          // Once inspected, the full approved D04 supersedes the earlier
          // entrance excerpt in the journal. Its historical notice may still
          // exist in memory, but it must not create a duplicate reading.
          if (
            this.s.discovered['citadel:veyra-private-quarters-inspected'] &&
            n.text === R.dungeonLore.citadel
          ) continue;
          if (!entries.some((e) => e.text === n.text && e.detail === n.detail)) entries.push(n);
        }
        return entries;
      }
      reward(gold, xp, level, heroLevel = this.hero.level) {
        const gap = Math.max(0, heroLevel - level),
          m =
            R.progression.levelGapRewards[Math.min(gap, R.progression.levelGapRewards.length - 1)];
        return { gold: Math.floor(gold * m), xp: Math.floor(xp * m) };
      }
      enemyReward(e, heroLevel = this.hero.level) {
        const ordinary =
          e.type === 'mob' && !e.guard && !e.captain && !e.roomCaptain && e.form === 'normal';
        return this.reward(
          e.gold,
          e.xp * (ordinary ? R.progression.ordinaryXpMultiplier : 1),
          e.level,
          heroLevel,
        );
      }
    }
    for (const name of Object.getOwnPropertyNames(Rewards.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(Rewards.prototype, name),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeRewards = api;
})(typeof window !== 'undefined' ? window : globalThis);
