/* Regional recovery of actual death-penalty crowns; existing captain encounters. */
(function (root) {
  'use strict';
  function install(Campaign, { D, R }) {
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
      frames = new WeakMap();
    class Treasury {
      treasuryRecoverySite(region = this.definition().id) {
        return R.treasuryRecovery.sites.find((site) => site.region === region);
      }
      treasuryRecoveryState(region = this.definition().id) {
        this.s.treasuryRecovery ||= {};
        const state = (this.s.treasuryRecovery[region] ||= {
          crowns: 0,
          unlocked: false,
          respawnAt: 0,
          captainVictories: 0,
        });
        // Older saves lack this counter. A currently unlocked or waiting
        // captain proves at least one defeat; older completed cycles cannot
        // be reconstructed without inventing a battle history.
        if (!Number.isInteger(state.captainVictories))
          state.captainVictories = state.unlocked || state.respawnAt > 0 ? 1 : 0;
        return state;
      }
      treasuryLostCrowns(region = this.definition().id) {
        return this.s.treasuryRecovery?.[region]?.crowns || 0;
      }
      depositTreasuryDeathLoss(amount) {
        if (!(amount > 0)) return;
        const region = this.definition().id,
          site = this.treasuryRecoverySite(region);
        if (!site) return;
        this.treasuryRecoveryState(region).crowns += amount;
        this.say(
          amount +
            ' lost crowns taken to ' +
            site.name +
            '. Recover them by defeating its captain.',
        );
      }
      treasuryCaptain(z, site) {
        return z.enemies.find(
          (e) => !e.summon && !e.developerSummon && e.captainProfile === site.profile,
        );
      }
      treasuryCaptainDefeated(e) {
        const site = this.treasuryRecoverySite();
        if (
          !site ||
          site.zone !== this.zoneId ||
          e.summon ||
          e.developerSummon ||
          e.captainProfile !== site.profile
        )
          return;
        const state = this.treasuryRecoveryState(site.region);
        state.captainVictories = Math.min(3, state.captainVictories + 1);
        if (site.zone==='supply-highlands') this.standDownRiders();
        if (this.supplyRoom()) this.emptyDungeonDefenders(e);
        state.unlocked = true;
        state.respawnAt = this.s.time + R.treasuryRecovery.respawnSeconds;
        if (site.region === 'frontier')
          state.cachePoint = this.treasuryRecoveryCachePoint(
            this.zone(),
            [e.x, e.y],
            'seized-crowns-frontier',
          ) || { x: e.x, y: e.y };
        const message = e.name + ' defeated · ' + state.crowns + ' crowns recoverable';
        this.say(message + '. Collect your seized crowns from the marked cache.');
        this.notice(
          message,
          6.5,
          state.crowns
            ? (site.region === 'frontier'
                ? 'Collect the seized-crowns cache dropped here. '
                : 'Collect the marked seized-crowns cache. ') +
                'Your regional balance resets only on collection.'
            : 'No death-penalty crowns are stored here yet.',
          'milestone',
        );
      }
      *treasuryReturnCandidates(z, e) {
        const home = e.home || e;
        yield { x: home.x, y: home.y };
        if (e.roomCaptain) {
          // Cover the whole interior if the assigned post is occupied.
          const size = this.zoneSize(z.id), margin = 50 + this.actorRadius(e);
          const step = (size - 2 * margin) / 20;
          // Start near the middle and include both edges, even when only a
          // corner clears a hero standing in the centre of the room.
          const axis = [size / 2];
          for (let i = 1; i <= 10; i++) axis.push(size / 2 - i * step, size / 2 + i * step);
          for (const y of axis)
            for (const x of axis) yield { x, y };
          return;
        }
        for (const ring of [40, 80, 120, 180])
          for (let j = 0; j < 12; j++) {
            const angle = (j * Math.PI) / 6;
            yield { x: home.x + Math.cos(angle) * ring, y: home.y + Math.sin(angle) * ring };
          }
      }
      treasuryRespawnPoints(z, defenders) {
        const points = [], party = [this.hero, ...this.activeLivingParty()];
        const padding = this.supplyRoom(z.id) ? 0 : 40;
        for (const e of defenders) {
          const radius = this.actorRadius(e);
          let found = null;
          for (const p of this.treasuryReturnCandidates(z, e)) {
            if (
              (e.roomCaptain && dist(this.hero, p) < R.treasuryRecovery.respawnClearance) ||
              this.blocked(p.x, p.y, z.id, radius) ||
              party.some(u => dist(u, p) < radius + this.actorRadius(u) + padding) ||
              z.enemies.some(u => u.hp > 0 && !u.neutral && dist(u, p) < radius + this.actorRadius(u) + 8) ||
              points.some(q => dist(q, p) < radius + q.radius + 8)
            ) continue;
            found = { ...p, radius };
            break;
          }
          if (!found) return null;
          points.push(found);
        }
        return points;
      }
      treasuryRecoveryCachePoint(z, origin, id) {
        for (const radius of [0, 60, 100, 140])
          for (let j = 0; j < (radius ? 12 : 1); j++) {
            const angle = (j * Math.PI) / 6,
              candidate = {
                x: origin[0] + Math.cos(angle) * radius,
                y: origin[1] + Math.sin(angle) * radius,
              };
            if (
              this.blocked(candidate.x, candidate.y, z.id, 15) ||
              z.npcs.some((n) => n.id !== id && dist(n, candidate) < 60)
            )
              continue;
            return candidate;
          }
        return null;
      }
      respawnTreasuryDefenders(z, site, captain, state) {
        if (
          this.peace ||
          !state.respawnAt ||
          this.s.time < state.respawnAt ||
          (site.zone === 'frontier' &&
            (dist(this.hero, captain.home || captain) < R.treasuryRecovery.respawnClearance ||
              z.enemies.some((e) => e.hp > 0 && e.aggro)))
        )
          return;
        const defenders = [captain, ...z.enemies.filter(e =>
            site.zone !== 'frontier' && e !== captain && e.roomGuard && !e.summon &&
            !e.developerSummon && !e.reinforcement && e.hp <= 0)],
          points = this.treasuryRespawnPoints(z, defenders);
        if (!points) return;
        for (const [i, old] of defenders.entries()) {
          const named = old === captain;
          const tier = named ? Math.min(2, state.captainVictories || 0) : 0;
          // The old actor's displayed level may already include a prior
          // rematch; never stack the increment a second time after reloading.
          const baseLevel = old.level - (old.rematchTier || 0);
          // Recovering lost crowns remains the Treasury's main purpose.
          // The *returning* named captain alone gives half an ordinary local
          // enemy's crowns and a quarter of its raw XP (half of the actual
          // ordinary-enemy XP after the normal 0.5 multiplier).
          // Existing level-gap reductions still apply when awarding.
          const ordinary = this.regionalEnemyRewards(this.regionIndex(site.region));
          const prize = named
            ? { gold: Math.max(1, Math.floor(ordinary.gold / 2)),
                xp: Math.max(1, Math.floor(ordinary.xp / 4)) }
            : { gold: 0, xp: 0 };
          const fresh = this.makeEnemy(
            {
              species: old.species,
              name: old.name,
              icon: old.icon,
              level: baseLevel + tier,
              hp: old.baseHp,
              damage: old.baseDamage,
              gold: prize.gold,
              xp: prize.xp,
            },
            points[i],
          );
          if (named) fresh.rematchTier = tier;
          fresh.id = old.id;
          fresh.home = site.zone === 'frontier' || !old.home
            ? { x: points[i].x, y: points[i].y } : { ...old.home };
          for (const key of Object.keys(old))
            if (
              /Version$/.test(key) ||
              [
                'guard',
                'roomGuard',
                'roomCaptain',
                'fieldCaptain',
                'captain',
                'captainProfile',
                'captainMentor',
                'captainVisualIdol',
                'visualScale',
                'pack',
                'forcedRole',
                'ranged',
                'hybrid',
                'shotRange',
                'shotSpeed',
                'projectileStyle',
                'mountedCrownRider',
                'crownTroop',
                'crownAncestry',
              ].includes(key)
            )
              fresh[key] = old[key];
          fresh.specialCd = fresh.captain ? 1.25 : 0;
          fresh.treasuryReinforcement = true;
          z.enemies[z.enemies.indexOf(old)] = fresh;
          this.tacticalClearThreat(old);
          this.tacticalClearBurst(old);
          this.tacticalClearRogueRegroup(old);
        }
        state.unlocked = false;
        state.respawnAt = 0;
        z.enemies = z.enemies.filter((e) => !(e.summon && e.owner === captain.id));
      }
      syncTreasuryRecovery(z) {
        const site = R.treasuryRecovery.sites.find((site) => site.zone === z.id);
        if (!site) return;
        const state = this.treasuryRecoveryState(site.region),
          cached = frames.get(z);
        if (
          cached &&
          cached.until > this.s.time &&
          cached.peace === this.peace &&
          cached.crowns === state.crowns &&
          cached.unlocked === state.unlocked &&
          cached.respawnAt === state.respawnAt &&
          cached.cachePoint === state.cachePoint &&
          cached.enemies === z.enemies
        )
          return;
        const captain = this.treasuryCaptain(z, site);
        if (this.peace) state.unlocked = true;
        else if (captain?.hp <= 0) {
          if (
            this.supplyRoom(z.id) &&
            (z.enemies.some((e) => e !== captain && !e.neutral && e.hp > 0) ||
              Object.values(this.s.pending).some((p) => p.kind === 'mob' && p.zone === z.id))
          )
            this.emptyDungeonDefenders(captain);
          // Existing v4 saves can already contain a defeated captain.
          if (!state.unlocked && !state.respawnAt) {
            state.unlocked = true;
            state.respawnAt = this.s.time + R.treasuryRecovery.respawnSeconds;
          }
          if (state.respawnAt && this.s.time >= state.respawnAt)
            this.respawnTreasuryDefenders(z, site, captain, state);
        }
        const id = 'seized-crowns-' + site.region;
        let cache = z.npcs.find((n) => n.id === id);
        if (site.region === 'frontier' && state.cachePoint && cache)
          Object.assign(cache, state.cachePoint);
        if (
          !cache &&
          state.crowns > 0 &&
          (site.region !== 'frontier' || state.cachePoint || this.peace)
        ) {
          const p = state.cachePoint || this.treasuryRecoveryCachePoint(z, site.point, id);
          if (!p) return;
          cache = {
            id,
            kind: 'bundle',
            treasuryRecovery: true,
            region: site.region,
            x: p.x,
            y: p.y,
            icon: '📦',
          };
          z.npcs.push(cache);
        }
        // NPC snapshots omit the region. Recover it from this site before collection.
        if (cache) cache.region = site.region;
        if (cache) cache.name = 'Seized crowns · ' + state.crowns + ' to recover';
        // Sleep until the saved deadline. Blocked returns retry once per
        // simulation second. Changes to the cache or roster still invalidate.
        const waiting = !this.peace && captain?.hp <= 0 && state.respawnAt;
        const until = waiting
          ? (state.respawnAt > this.s.time ? state.respawnAt : this.s.time + 1)
          : this.s.time + 0.25;
        frames.set(z, { until, peace: this.peace, ...state, enemies: z.enemies });
      }
      collectTreasuryRecovery(npc) {
        const site = this.treasuryRecoverySite(),
          z = this.zone(),
          actual = z.npcs.find((n) => n.id === npc?.id && n.treasuryRecovery === true);
        if (
          !site ||
          site.zone !== this.zoneId ||
          !actual ||
          actual.region !== site.region ||
          dist(actual, this.hero) > 115
        )
          return false;
        const state = this.treasuryRecoveryState(site.region),
          captain = this.treasuryCaptain(z, site);
        if (!this.peace && (!state.unlocked || !captain || captain.hp > 0)) {
          this.say(
            'Defeat ' +
              (captain?.name || 'the regional captain') +
              ' before recovering your seized crowns.',
          );
          return false;
        }
        const amount = state.crowns;
        if (!amount) {
          this.say('No lost crowns remain in this regional Treasury.');
          return false;
        }
        if (!this.refundCrowns(amount)) return false;
        state.crowns = 0;
        this.event('treasuryRecovery', { region: site.region, gold: amount });
        const message = 'Recovered ' + amount + ' lost crowns';
        this.say(message + ". This region's Treasury recovery balance is now 0.");
        this.notice(
          message,
          6,
          'Regional recovery balance: 0 crowns. Future death losses accumulate here again.',
          'milestone',
        );
        return true;
      }
    }
    for (const name of Object.getOwnPropertyNames(Treasury.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(Treasury.prototype, name),
        );
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeTreasury = api;
})(typeof window !== 'undefined' ? window : globalThis);
