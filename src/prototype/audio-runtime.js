/* Audio owner: runtime. Keep campaign rules outside this module. */
(function (root) {
  'use strict';
  function install(Audio, catalog) {
    class Owner {
      // Check wall time independently of the audio clock, only in active scenes.
      monitorPlayback(wall = root.performance?.now() ?? Date.now()) {
        const ctx = this.ctx;
        if (!ctx || this.paused || root.document?.hidden || this.settings.muted ||
            !this.settings.master || ctx.state === 'closed') {
          this.clockSample = null;
          return;
        }
        const last = this.clockSample;
        if (last && wall - last.wall < 500) return;
        const now = ctx.currentTime;
        const stalled = last && wall - last.wall < 2000 && now === last.time;
        const since = stalled ? last.since : wall;
        this.clockSample = { wall, time: now, since };
        if (!stalled) this.clockAttempts = 0;
        this.reapFinished(now);
        const score = this.recordedScore;
        const history = this.playbackHistory ??= [];
        history.push({
          wall, time: now, state: ctx.state, stalledMs: wall - since,
          expected: score?.voices.map(v => v.id) || [],
          live: score?.voices.filter(v => this.voices.has(v)).map(v => [v.id, v.targetGain]) || [],
          count: this.voices.size, ...this.voiceStats,
        });
        if (history.length > 24) history.shift();
        if (wall - since < 2000 || this.clockRecovery || (this.clockAttempts || 0) >= 2 ||
            wall - since < (this.clockAttempts ? 7000 : 2000)) return;
        this.clockAttempts = (this.clockAttempts || 0) + 1;
        this.countAudio('clockRetries');
        // A running-but-frozen context needs a real state transition. A blocked
        // resume remains eligible for the existing user gesture unlock path.
        const valid = () => ctx === this.ctx && !this.paused && !root.document?.hidden;
        const job = Promise.resolve().then(async () => {
          if (!valid()) return;
          if (ctx.state === 'running') await ctx.suspend();
          if (!valid()) return;
          await ctx.resume();
          if (ctx !== this.ctx) return;
          if (this.paused || root.document?.hidden) await ctx.suspend();
          else this.next = ctx.currentTime + 0.06;
        }).catch(() => this.countAudio('resumeFailures')).finally(() => {
          if (this.clockRecovery === job) this.clockRecovery = null;
        });
        this.clockRecovery = job;
      }
      countAudio(key) {
        const stats = this.voiceStats ??= {};
        stats[key] = (stats[key] || 0) + 1;
      }
      status() {
        return {
          state: this.ctx?.state || 'locked',
          optimizationMode: !!this.optimizationMode,
          paused: this.paused,
          cue: this.cue ? { ...this.cue } : null,
          context: this.context
            ? { ...this.context, boss: this.context.boss ? { ...this.context.boss } : null }
            : null,
          voices: this.voices.size,
          maxVoices: 64,
          playback: {
            hidden: !!root.document?.hidden, pendingResume: !!this.clockRecovery,
            lastReplacement: this.lastReplacement,
            stats: { ...this.voiceStats }, history: this.playbackHistory?.slice() || [],
            sources: [...this.voices].map(v => ({
              bus: v.bus, id: v.id || v.reason, priority: v.priority,
              age: this.ctx.currentTime - v.at, expectedEnd: v.ends,
            })),
          },
          scores: this.scores.length,
          ambienceLayers:
            (this.noise ? 1 : 0) +
            [...this.voices].filter((v) => v.recorded && v.bus === 'ambience').length,
          settings: { ...this.settings },
          mix: { profile: this.mixProfile || 'reference', scene: this.mixScene || 'world' },
          recordings: this.recordingStatus(),
        };
      }
      setSettings(settings) {
        for (const k of ['master', 'music', 'ambience', 'effects', 'interface'])
          if (Number.isFinite(settings[k]))
            this.settings[k] = Math.max(0, Math.min(1, settings[k]));
        if (typeof settings.muted === 'boolean') this.settings.muted = settings.muted;
        this.applySettings();
      }
      applySettings() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        for (const [key, node] of Object.entries(this.buses || {})) {
          const volume = this.mixLevel(key);
          const ducked = ['music', 'ambience'].includes(key) && this.duckUntil > now;
          node.gain.cancelScheduledValues(now);
          node.gain.setTargetAtTime(volume * (ducked ? 0.4 : 1), now, 0.04);
          if (ducked) node.gain.setTargetAtTime(volume, this.duckUntil, 0.1);
        }
      }
      duck(seconds = 0.55) {
        if (!this.ctx) return;
        this.duckUntil = Math.max(this.duckUntil || 0, this.ctx.currentTime + seconds);
        this.applySettings();
      }
      async unlock() {
        try {
          const A = root.AudioContext || root.webkitAudioContext;
          if (!A) return false;
          if (!this.ctx) {
            this.ctx = new A();
            this.buses = {};
            for (const key of ['master', 'music', 'ambience', 'effects', 'interface'])
              this.buses[key] = this.ctx.createGain();
            const compressor = this.ctx.createDynamicsCompressor();
            this.compressor = compressor;
            compressor.threshold.value = -10;
            compressor.ratio.value = 8;
            this.buses.master.connect(compressor);
            compressor.connect(this.ctx.destination);
            for (const key of ['music', 'ambience', 'effects', 'interface'])
              this.buses[key].connect(this.buses.master);
            this.buildStudio();
            if (this.production) {
              compressor.threshold.value = -14;
              compressor.ratio.value = 3.5;
            }
            this.applySettings();
            this.next = this.ctx.currentTime + 0.05;
            this.clock = root.setInterval(() => this.schedule(), 25);
            this.ambient();
          }
          if (this.paused) {
            if (this.ctx.state === 'running') await this.ctx.suspend();
            return false;
          }
          if (!this.paused && ['suspended', 'interrupted'].includes(this.ctx.state)) {
            const ctx = this.ctx;
            await ctx.resume();
            if (this.ctx !== ctx) return false;
            if (this.paused) {
              await ctx.suspend();
              return false;
            }
            this.next = ctx.currentTime + 0.06;
          }
          return !this.paused && this.ctx?.state === 'running';
        } catch (_) {
          return false;
        }
      }
      setPaused(paused) {
        if (this.paused === paused) return;
        this.paused = paused;
        this.clockSample = null;
        if (paused) {
          this.recordingEpoch = (this.recordingEpoch || 0) + 1;
          this.recordedRequest = (this.recordedRequest || 0) + 1;
          this.recordedCueKey = null;
          this.productionKey = null;
          this.invalidateEnvironment();
        }
        if (!this.ctx) return;
        if (paused) {
          this.ctx.suspend().catch(() => {});
        } else {
          const ctx = this.ctx;
          ctx
            .resume()
            .then(() => {
              if (this.ctx !== ctx) return;
              if (this.paused) return ctx.suspend();
              this.next = ctx.currentTime + 0.06;
            })
            .catch(() => {});
        }
      }
      tone(midi, at, duration, volume = 0.04, type = 'sine', bus = 'music', attack = 0.03) {
        if (this.optimizationMode && bus === 'ambience') return;
        const priority = this.sourcePriority ?? (bus === 'music' ? 0 : bus === 'interface' ? 3 : 1);
        if (!this.ctx || !this.reserveVoice(priority)) return;
        if (bus === 'effects') volume *= this.eventLevel ?? 1;
        const osc = this.ctx.createOscillator(),
          gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(440 * 2 ** ((midi - 69) / 12), at);
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(volume, at + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.04, duration));
        osc.connect(gain);
        if (bus === 'music' && !this.score) this.transitionScore(this.cue || { id: 'vale' });
        gain.connect(bus === 'music' ? this.score.node : this.buses[bus]);
        const v = { osc, gain, bus, priority, score: bus === 'music' ? this.score : null };
        this.trackVoice(v, at, at + duration + 0.05);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
          this.voices.delete(v);
        };
        osc.start(at);
        osc.stop(at + duration + 0.05);
      }
      noiseBurst(
        at,
        duration = 0.08,
        volume = 0.04,
        filterType = 'bandpass',
        frequency = 1200,
        q = 0.7,
        bus = 'effects',
        texture = null,
      ) {
        if (this.optimizationMode && bus === 'ambience') return;
        const priority = this.sourcePriority ?? 1;
        if (!this.ctx || !this.buses?.[bus] || !this.reserveVoice(priority)) return;
        if (bus === 'effects') volume *= this.eventLevel ?? 1;
        const length = Math.max(8, Math.floor(this.ctx.sampleRate * duration)),
          buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate),
          data = buffer.getChannelData(0);
        // Shape one existing noise voice instead of scheduling separate
        // sources for each scrape or splash. Keep the shared default intact.
        if (texture) {
          let seed = 43;
          for (let i = 0; i < length; i++) {
            const t = i / length;
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const grain = texture === 'rake' ? (t * 3) % 1 : t;
            const crest = Math.min(1, grain * 12) * (1 - grain);
            data[i] = (seed / 2147483648 - 1) * crest;
          }
        } else {
          for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
        }
        const source = this.ctx.createBufferSource(),
          filter = this.ctx.createBiquadFilter(),
          gain = this.ctx.createGain();
        source.buffer = buffer;
        filter.type = filterType;
        filter.frequency.setValueAtTime(frequency, at);
        if (filter.Q) filter.Q.value = q;
        gain.gain.setValueAtTime(Math.max(0.0001, volume), at);
        if (texture) {
          filter.frequency.exponentialRampToValueAtTime(
            frequency * (texture === 'rise' ? 2.4 : 0.38), at + duration,
          );
          gain.gain.linearRampToValueAtTime(volume * 0.62, at + duration * 0.68);
        }
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.buses[bus]);
        const voice = { osc: source, filter, gain, bus, score: null, priority };
        this.trackVoice(voice, at, at + duration + 0.02);
        source.onended = () => {
          source.disconnect();
          filter.disconnect();
          gain.disconnect();
          this.voices.delete(voice);
        };
        source.start(at);
        source.stop(at + duration + 0.02);
      }
      sweep(fromMidi, toMidi, at, duration = 0.1, volume = 0.04, type = 'triangle') {
        volume *= this.eventLevel ?? 1;
        const priority = this.sourcePriority ?? 1;
        if (!this.ctx || !this.reserveVoice(priority)) return;
        const osc = this.ctx.createOscillator(),
          gain = this.ctx.createGain(),
          hz = (m) => 440 * 2 ** ((m - 69) / 12);
        osc.type = type;
        osc.frequency.setValueAtTime(hz(fromMidi), at);
        osc.frequency.exponentialRampToValueAtTime(hz(toMidi), at + duration);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.linearRampToValueAtTime(volume, at + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        osc.connect(gain);
        gain.connect(this.buses.effects);
        const v = { osc, gain, bus: 'effects', score: null, priority };
        this.trackVoice(v, at, at + duration + 0.03);
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
          this.voices.delete(v);
        };
        osc.start(at);
        osc.stop(at + duration + 0.03);
      }
      dispose() {
        this.clockRecovery = this.clockSample = this.playbackHistory = this.voiceStats = null;
        this.attention = this.lastReplacement = null;
        this.stopEnvironment();
        this.environmentError = null;
        for (const node of Object.values(this.studio || {})) node.disconnect();
        this.studio = null;
        this.productionKey = null;
        this.productionIntensity = null;
        this.nextSceneDetail = 0;
        this.combatUntil = 0;
        this.stepDistance = 0;
        this.soundLoads = new Set();
        this.soundFailures = new Set();
        this.manifestController?.abort();
        this.recordingEpoch = (this.recordingEpoch || 0) + 1;
        this.stopRecordedScore(0);
        this.recordingAssets?.dispose();
        this.recordingAssets = null;
        if (this.clock !== null) root.clearInterval(this.clock);
        this.clock = null;
        if (this.noise) {
          try {
            this.noise.source.stop();
          } catch (_) {}
          for (const key of ['source', 'filter', 'gain']) this.noise[key].disconnect();
          this.noise = null;
        }
        for (const voice of this.voices) {
          try {
            voice.osc.stop();
          } catch (_) {}
          voice.osc.disconnect();
          voice.gain.disconnect();
          voice.filter?.disconnect();
          voice.pan?.disconnect();
          voice.release?.();
        }
        for (const score of this.scores) score.node.disconnect();
        for (const bus of Object.values(this.buses || {})) bus.disconnect();
        if (this.ctx) this.ctx.close().catch(() => {});
        this.ctx = null;
        this.compressor = null;
        this.buses = null;
        this.score = null;
        this.scores = [];
        this.key = null;
        this.duckUntil = 0;
        this.finaleUntil = 0;
        this.lastWarning = -Infinity;
        this.lastSfx = {};
        this.enemyAudioSeen = new WeakSet();
        this.voices.clear();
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
  else root.PrototypeAudioRuntime = { install };
})(typeof window !== 'undefined' ? window : globalThis);
