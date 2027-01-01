/* Audio owner: score. Keep campaign rules outside this module. */
(function (root) {
  'use strict';

  // Millhaven outgrew its first small circular footprint. Use the live,
  // regenerated major-town houses and civic / home / carpenter parcels,
  // excluding the independently authored Gardener Hamlet and rural fields.
  // This is audio-only geometry: it never mutates terrain or saved buildings.
  function withinMillhaven(hero, props, wasInside = false) {
    if (!hero || !Array.isArray(props)) return false;
    const points = props
      .filter((p) => /^(settlement-major-\d+|greenwood-(civic|homes|carpenter)-\d+)$/
        .test(String(p.id || '')) && Number.isFinite(p.x) && Number.isFinite(p.y))
      .map((p) => ({ x: p.x, y: p.y }))
      .sort((a, b) => a.x - b.x || a.y - b.y);
    if (points.length < 3) return false;
    const cross = (a, b, p) => (b.x - a.x) * (p.y - a.y) -
      (b.y - a.y) * (p.x - a.x);
    const lower = [], upper = [];
    for (const p of points) {
      while (lower.length > 1 &&
        cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0)
        lower.pop();
      lower.push(p);
    }
    for (let i = points.length - 1; i >= 0; i--) {
      const p = points[i];
      while (upper.length > 1 &&
        cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0)
        upper.pop();
      upper.push(p);
    }
    const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
    if (hull.length < 3) return false;
    // Positive half-planes enclose the clockwise-free convex parcel hull.
    if (hull.every((p, i) => cross(p, hull[(i + 1) % hull.length], hero) >= 0))
      return true;
    // An 80-unit hysteresis band avoids music flicker near the streets' edge.
    // These are margins around live parcel geometry, never legacy town radii.
    const margin = wasInside ? 260 : 180;
    return hull.some((p, i) => {
      const q = hull[(i + 1) % hull.length],
        dx = q.x - p.x, dy = q.y - p.y,
        t = Math.max(0, Math.min(1, ((hero.x - p.x) * dx +
          (hero.y - p.y) * dy) / (dx * dx + dy * dy || 1))),
        x = p.x + t * dx, y = p.y + t * dy;
      return Math.hypot(hero.x - x, hero.y - y) <= margin;
    });
  }

  // Reedport extends from the wagon to the hiring post. Follow the live
  // services so exterior edits and restored maps keep the same town cue.
  const reedportServices = new Set(['return', 'board', 'supplier', 'recruiter']);
  function install(Audio, catalog) {
    const { themes, colors, pitch } = catalog;
    class Owner {
      describe(campaign, activity = {}) {
        const zone = campaign.zone(),
          region = campaign.definition(),
          hero = campaign.hero,
          enemies = zone.enemies;
        let engaged = 0,
          nearbyEngaged = 0,
          boss;
        for (let i = 0; i < enemies.length; i++) {
          // Read-only audio observation; retain array order and skip sparse slots like filter.
          if (!(i in enemies)) continue;
          const enemy = enemies[i];
          if (enemy.hp > 0 && enemy.aggro && !enemy.neutral) {
            engaged++;
            // A distant hostile in the same large zone must not start
            // encounter music or duck the ambience inside Millhaven.
            // This is an audio observation only; gameplay aggro is untouched.
            if (Math.hypot(enemy.x - hero.x, enemy.y - hero.y) <= 700)
              nearbyEngaged++;
            if (!boss && enemy.type === 'boss') boss = enemy;
          }
        }
        const interior = campaign.supplyRoom()
          ? 'treasury'
          : campaign.sideDungeon()
            ? 'side-dungeon'
            : campaign.isDungeon()
              ? 'dungeon'
              : 'outdoors';
        const refuge =
          interior === 'outdoors' &&
          (zone.npcs.find((n) => n.kind === 'rest' && Math.hypot(n.x - hero.x, n.y - hero.y) < 260) ||
            (zone.id === 'march' && zone.npcs.find((n) =>
              reedportServices.has(n.id) && Math.hypot(n.x - hero.x, n.y - hero.y) < 150)));
        const millhavenTown = activity.started !== false && !campaign.peace &&
          interior === 'outdoors' && campaign.zoneId === 'vale' &&
          withinMillhaven(hero, zone.props, this.millhavenTownActive);
        // Anchor the estate approach to the live Forest Crypt entrance rather
        // than legacy map coordinates. This survives Greenwood layout migration
        // and older saved campaigns without changing their geometry.
        const estate = interior === 'outdoors' && campaign.zoneId === 'vale' &&
          zone.npcs.find((n) => n.kind === 'dungeon' && n.family === 'crypt' &&
            !n.sideDungeon && !n.treasury);
        const estateDistance = estate ? Math.hypot(estate.x - hero.x, estate.y - hero.y) : null;
        // Audio-only hysteresis: enter the estate's influence within 950 world
        // units, and leave after 1150. Do not flicker tracks at the edge.
        const estateApproach = activity.started !== false && !campaign.peace &&
          estateDistance !== null &&
          estateDistance < (this.estateApproachActive ? 1150 : 950);
        return {
          region: region.id,
          zone: campaign.zoneId,
          interior,
          settlement: refuge?.id || null,
          millhavenTown,
          estateApproach,
          situation: activity.backgrounded
            ? 'background'
            : activity.menu
              ? 'menu'
              : activity.paused
                ? 'pause'
                : activity.started === false
                  ? 'title'
                  : campaign.s.challenge.gameOver
                    ? 'game-over'
                    : campaign.peace
                      ? 'peace'
                      : boss
                        ? 'boss'
                        : engaged
                          ? 'combat'
                          : refuge
                            ? 'settlement'
                            : 'exploration',
          night: campaign.night(),
          peace: campaign.peace,
          boss: boss ? { family: boss.family, form: boss.form, name: boss.name } : null,
          engaged,
          nearbyEngaged,
          lowHealth: hero.hp > 0 && hero.hp / hero.maxHp <= 0.25,
          started: activity.started !== false,
          gameOver: !!campaign.s.challenge.gameOver,
          // Presentation-only Succession flag; the campaign owns death and successor rules.
          succession: !!campaign.s.challenge.succession,
        };
      }
      choose(campaign, activity = {}) {
        // The title is not the hero's saved zone. Before the recorded title
        // has decoded, use a quiet, non-regional fallback instead of playing
        // Greenwood's procedural melody behind the title recording.
        if (activity.started === false) return {
          id: 'title-fallback', peace: false, night: false, region: null,
        };
        if (campaign.peace && this.ctx && this.ctx.currentTime < this.finaleUntil)
          return {
            id: 'finale',
            peace: true,
            night: campaign.night(),
            region: campaign.definition().id,
          };
        const z = campaign.zone(),
          boss = z.enemies.find((e) => e.hp > 0 && e.aggro && e.type === 'boss' && !e.neutral);
        return {
          id: campaign.supplyRoom()
            ? campaign.definition().id
            : campaign.peace
              ? campaign.zoneId
              : boss
                ? boss.family === 'darklord'
                  ? 'darklord-boss'
                  : campaign.isDungeon()
                    ? 'dungeon-boss'
                    : 'field-boss'
                : campaign.zoneId,
          peace: campaign.peace,
          night: campaign.night(),
          true: boss?.form === 'true',
          region: campaign.definition().id,
        };
      }
      update(campaign, paused = false, activity = {}) {
        this.setPaused(paused);
        // Metadata is available for later authored cue rules; current cue selection is preserved.
        this.context = this.describe(campaign, activity);
        const selected = this.choose(campaign, this.context),
          key = JSON.stringify(selected);
        this.updateRecordedCue(this.context);
        this.updateProduction(this.context);
        if (this.key === key) return;
        const sameScore = this.cue?.id === selected.id && this.cue?.peace === selected.peace;
        this.key = key;
        this.cue = selected;
        if (sameScore) {
          if (this.ctx) this.ambient();
          return;
        }
        this.step = 0;
        this.history.push(selected);
        if (this.history.length > 50) this.history.shift();
        if (this.ctx) {
          this.transitionScore(selected);
          this.next = this.ctx.currentTime + 0.06;
          this.ambient();
        }
      }
      retireScore(score, seconds = 0, startAt = null) {
        if (!score || !this.ctx) return;
        const now = startAt ?? this.ctx.currentTime;
        score.node.gain.cancelScheduledValues(now);
        score.node.gain.setValueAtTime(score.node.gain.value, now);
        score.node.gain.linearRampToValueAtTime(0, now + seconds);
        score.until = now + seconds;
        for (const v of this.voices)
          if (v.score === score)
            try {
              v.osc.stop(now + seconds + 0.02);
            } catch (_) {}
        if (!seconds) {
          score.node.disconnect();
          this.scores = this.scores.filter((s) => s !== score);
        }
      }
      transitionScore(cue) {
        const now = this.ctx.currentTime,
          seconds = cue.id.includes('boss') ? 0.5 : 2;
        for (const s of [...this.scores]) if (s !== this.score) this.retireScore(s);
        if (cue.peace) for (const s of [...this.scores]) this.retireScore(s);
        else this.retireScore(this.score, seconds);
        const node = this.ctx.createGain();
        node.gain.setValueAtTime(0, now);
        node.gain.linearRampToValueAtTime(1, now + seconds);
        node.connect(this.buses.music);
        this.score = { node, key: this.key, until: Infinity };
        this.scores.push(this.score);
      }
      cancelMusic() {
        for (const s of [...this.scores]) this.retireScore(s);
        this.score = null;
      }
      schedule() {
        if (!this.ctx || this.paused || this.ctx.state !== 'running' || !this.cue) return;
        for (const s of [...this.scores]) if (s.until <= this.ctx.currentTime) this.retireScore(s);
        if (this.recordedScore && this.ctx.currentTime >= this.recordedScore.at) return;
        const cue = this.cue;
        if (cue.id === 'title-fallback') {
          // Intentionally restrained rather than a second melody competing
          // with the dedicated title recording while it loads or crossfades.
          // A failed recording retains a subtle, independently titled pad,
          // never the active saved zone's music or its ambience events.
          if (this.next < this.ctx.currentTime - 0.2) this.next = this.ctx.currentTime + 0.05;
          while (this.next < Math.min(this.ctx.currentTime + 0.14, this.recordedScore?.at ?? Infinity)) {
            const at = this.next;
            if (this.step++ % 8 === 0) {
              this.tone(48, at, 2.4, 0.012, 'sine', 'music', 0.15);
              this.tone(55, at + 0.09, 2.3, 0.007, 'sine', 'music', 0.15);
            }
            this.next += 0.5;
          }
          return;
        }
        const theme = themes.find((t) => t.id === cue.id) || themes[0],
          peace = cue.peace || cue.id === 'finale',
          bpm = peace ? Math.max(64, theme.bpm - 10) : theme.bpm,
          beat = 60 / bpm;
        if (this.next < this.ctx.currentTime - 0.2) this.next = this.ctx.currentTime + 0.05;
        while (
          this.next < Math.min(this.ctx.currentTime + 0.14, this.recordedScore?.at ?? Infinity)
        ) {
          const step = this.step++,
            at = this.next,
            degree = theme.form[step % 256],
            phrase = Math.floor(step / 64) % 4,
            root = theme.root + (peace ? 12 : 0),
            chord = (phrase === 2 ? [5, 3, 1, 4] : [0, 5, 3, 4])[Math.floor(step / 16) % 4];
          if (degree !== null) {
            const variation =
              (phrase === 2 || phrase === 6) && step % 8 === 6
                ? 2
                : phrase === 5 && step % 8 === 2
                  ? -1
                  : 0;
            this.tone(
              root + pitch(degree + variation, peace),
              at,
              beat * 0.7,
              cue.night ? 0.022 : 0.035,
              cue.id.includes('boss')
                ? colors[cue.region] || theme.lead
                : colors[theme.id] || theme.lead,
            );
          }
          if (step % 4 === 0) {
            for (const offset of [0, 2, 4])
              this.tone(
                theme.root - 12 + pitch(chord + offset, peace),
                at,
                beat * 1.8,
                0.012,
                'sine',
              );
            this.tone(theme.root - 24 + pitch(chord, peace), at, beat * 1.2, 0.022, 'triangle');
          }
          if (!peace && step % 2 === 0)
            this.tone(31, at, 0.09, cue.id.includes('boss') ? 0.025 : 0.009, 'sine');
          if (cue.true && step % 4 === 2)
            this.tone(theme.root + pitch(6, false), at, beat * 0.8, 0.012, 'triangle');
          if (peace && step % 8 === 6)
            this.tone(root + 12 + pitch(chord + 4, true), at, beat * 0.8, 0.015, 'sine');
          if (step % 16 === 8) {
            if (cue.region === 'march' || cue.id === 'archive')
              this.tone(80, at, 0.35, 0.009, 'sine', 'ambience');
            if (cue.region === 'highlands' || cue.id === 'mine')
              this.tone(41, at, 0.9, 0.006, 'triangle', 'ambience');
            if (
              !peace &&
              (cue.region === 'frontier' || cue.region === 'crown' || cue.id === 'abyss')
            )
              this.tone(29, at, 1.2, 0.004, 'sine', 'ambience');
            const outdoor = cue.id === cue.region || cue.peace;
            if (outdoor && !cue.night) {
              this.tone(89, at, 0.12, 0.009, 'sine', 'ambience');
              this.tone(94, at + 0.15, 0.1, 0.007, 'sine', 'ambience');
            } else if (!outdoor) {
              this.tone(cue.id === 'archive' ? 79 : 73, at, 0.13, 0.008, 'sine', 'ambience');
            } else this.tone(93, at, 0.05, 0.003, 'sine', 'ambience');
          }
          this.next += beat / 2;
        }
      }
      ambient() {
        if (!this.ctx) return;
        if (this.noise) {
          try {
            this.noise.source.stop();
          } catch (_) {}
          this.noise.source.disconnect();
          this.noise.filter.disconnect();
          this.noise.gain.disconnect();
          this.noise = null;
        }
        if (this.optimizationMode || !this.cue) return;
        if (
          this.production &&
          this.soundCatalog().director?.environment &&
          !this.environmentFallback
        )
          return;
        const length = this.ctx.sampleRate * 3,
          buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate),
          data = buffer.getChannelData(0);
        let prev = 0;
        for (let i = 0; i < length; i++) {
          prev = (prev + (Math.random() * 2 - 1) * 0.04) / 1.04;
          data[i] = prev;
        }
        const source = this.ctx.createBufferSource(),
          filter = this.ctx.createBiquadFilter(),
          gain = this.ctx.createGain();
        source.buffer = buffer;
        source.loop = true;
        filter.type = 'lowpass';
        filter.frequency.value =
          this.cue.region === 'march' ? 950 : this.cue.id === this.cue.region ? 420 : 180;
        gain.gain.value = this.cue.peace ? 0.09 : 0.13;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.buses.ambience);
        source.start();
        this.noise = { source, filter, gain };
      }
    }
    for (const name of Object.getOwnPropertyNames(Owner.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Audio.prototype,
          name,
          Object.getOwnPropertyDescriptor(Owner.prototype, name),
        );
  }
  if (typeof module !== 'undefined') module.exports = { install };
  else root.PrototypeAudioScore = { install };
})(typeof window !== 'undefined' ? window : globalThis);
