/* Authored contextual soundtrack and foreground sound direction. No gameplay writes. */
(function (root) {
  'use strict';
  const library =
    typeof module !== 'undefined' ? require('./audio-library.js') : root.PrototypeAudioLibrary;
  const contract =
    typeof module !== 'undefined' ? require('./audio-contract.js') : root.PrototypeAudioContract;
  const places = library.director?.places || {};
  const bossTempos = Object.fromEntries(
    Object.entries(library.director?.bosses || {}).map(([id, boss]) => [
      id,
      library.tempos[boss.base],
    ]),
  );
  function install(Audio) {
    class Owner {
      enableProduction(enabled = true) {
        this.production = !!enabled;
        this.productionKey = null;
        this.productionRetry = null;
        this.productionIntensity = null;
        if (this.compressor) {
          this.compressor.threshold.value = enabled ? -14 : -10;
          this.compressor.ratio.value = enabled ? 3.5 : 8;
        }
        if (enabled) this.buildStudio();
        if (!enabled) {
          if (this.studio) {
            this.buses.music.disconnect(this.studio.send);
            this.buses.interface.disconnect(this.studio.send);
            for (const node of Object.values(this.studio)) node.disconnect();
            this.studio = null;
          }
          this.stopRecordedScore();
          this.stopEnvironment();
          this.ambient();
        }
      }
      soundCatalog() {
        const manifest = this.recordingManifest;
        if (this.catalogManifest !== manifest || !this.activeCatalog) {
          this.activeCatalog = manifest?.director ? contract.runtimeCatalog(manifest) : library;
          this.catalogManifest = manifest;
        }
        return this.activeCatalog;
      }
      productionCue(scene) {
        const { director, tempos } = this.soundCatalog();
        if (!director) return null;
        const rule =
          this.matchingRecordedRule(scene) || this.matchingRecordedRule(scene, director.rules);
        if (rule)
          return {
            ...rule.score,
            id: rule.id,
            bpm: rule.score.bpm ?? tempos[rule.score.stems[0].id],
            custom: true,
          };
        const special = (key) => {
          const cue = director.specials[key];
          return {
            id: cue.asset,
            stems: [{ id: cue.asset, gain: cue.gain }],
            bpm: tempos[cue.asset],
          };
        };
        if (scene.started === false || scene.situation === 'title') return special('title');
        if (scene.gameOver || scene.situation === 'game-over' ||
            (scene.succession && this.ctx && this.ctx.currentTime < (this.defeatUntil || 0)))
          return special('defeat');
        if (this.ctx && this.ctx.currentTime < this.finaleUntil && scene.peace)
          return special('finale');
        const boss = director.bosses[scene.boss?.family];
        if (scene.boss && !scene.peace && boss) {
          return {
            id: boss.base,
            bpm: tempos[boss.base],
            fade: boss.fade ?? 0.7,
            stems: [
              { id: boss.base, gain: boss.gain ?? 0.78 },
              {
                id: boss.true,
                gain:
                  scene.boss.form === 'true' ? (boss.trueGain ?? 0.55) : (boss.idleGain ?? 0.12),
              },
            ],
          };
        }
        // The approved day or night arrangement plays only within Millhaven's
        // live civic footprint. The original Vale synthesizer remains source
        // and failure fallback; roads, estate, combat and bosses are distinct.
        // Nearby combat and its short release tail retain priority.
        const nearby = scene.nearbyEngaged ?? scene.engaged ?? 0;
        const fighting = nearby > 0 ||
          (this.ctx && this.ctx.currentTime < (this.combatUntil || 0));
        // Each of the five region-level outdoor directors has an action
        // stem. Use that existing catalog fact (not a duplicate region list)
        // to soften ordinary settlement/day/night/exploration handoffs.
        // Leave dungeon, treasury, boss, peace and narrative fades authored.
        // Combat remains faster; effects and warnings use separate buses.
        const outdoorTravelFade = scene.interior === 'outdoors' &&
          scene.zone === scene.region && !scene.peace &&
          !!director.places[scene.zone]?.action
            ? (fighting ? 2 : 3.2)
            : null;
        if (scene.millhavenTown && scene.zone === 'vale' &&
          scene.interior === 'outdoors' && !scene.peace &&
          !scene.estateApproach && !fighting) {
          const id = scene.night ? 'millhaven-night' : 'millhaven-chamber';
          // The approved files already include the town mix attenuation.
          return {
            id,
            valeClock: 'town',
            bpm: tempos[id],
            fade: outdoorTravelFade,
            stems: [{ id, gain: 1 }],
          };
        }
        const p =
          director.places[scene.zone] ||
          director.places[scene.region] ||
          director.places[director.fallbackPlace];
        let base = scene.peace && p.peace ? p.peace : p.base;
        if (!scene.peace && scene.interior === 'outdoors') {
          if (scene.zone === 'vale') {
            // Millhaven has its own cue. A rest NPC or its four-second hold
            // must never insert the daylight score into a nighttime journey.
            if (scene.estateApproach && !fighting && p.settlement) base = p.settlement;
            else if (scene.night && p.night) base = p.night;
          } else {
            if (scene.settlement && p.settlement) base = p.settlement;
            else if (scene.night && p.night) base = p.night;
          }
        }
        const authoredGain = scene.zone === 'vale'
          ? base === p.settlement ? (p.settlementGain ?? 0.62)
            : base === p.night ? (p.nightGain ?? 0.58) : (p.gain ?? 0.74)
          : scene.night ? (p.nightGain ?? 0.58)
            : scene.settlement ? (p.settlementGain ?? 0.62) : (p.gain ?? 0.74);
        return {
          id: base,
          valeClock: scene.zone === 'vale' && outdoorTravelFade ? 'roads' : null,
          bpm: tempos[base],
          fade: outdoorTravelFade ?? p.fade ?? 1.2,
          stems: [
            {
              id: base,
              gain: authoredGain,
            },
            ...(p.action && !scene.peace ? [{ id: p.action, gain: 0 }] : []),
          ],
        };
      }
      updateProduction(scene) {
        if (this.production) this.monitorPlayback();
        if (!this.production || !this.ctx || this.paused || this.ctx.state !== 'running') return;
        // Do not attenuate a Succession loss to the routine 22% menu music mix.
        // The successor picker is a narrative moment, not an ordinary settings menu.
        const lossPlaying = (scene.gameOver || scene.succession &&
          this.ctx.currentTime < (this.defeatUntil || 0)) && scene.started !== false;
        // Title has its own mix. An in-game menu must not lower or restart
        // the current score just because gameplay simulation is frozen.
        const mix = scene.started === false || scene.situation === 'title'
          ? 'title' : 'world';
        if (this.mixScene !== mix) this.setSceneMix(mix);
        this.updateEnvironment(scene);
        this.sceneDetails(scene);
        // The next frame's proximity band uses the previous selection, giving
        // a stable 200-unit exit margin without touching campaign/save data.
        this.estateApproachActive = !!scene.estateApproach &&
          scene.started !== false && scene.zone === 'vale' &&
          scene.interior === 'outdoors';
        this.millhavenTownActive = !!scene.millhavenTown &&
          scene.started !== false && scene.zone === 'vale' &&
          scene.interior === 'outdoors';
        const now = this.ctx.currentTime;
        // A title-screen snapshot is not live exploration. Clearing the
        // settlement hold avoids carrying the saved hero's nearby refuge into
        // the next actual gameplay scene (and selecting settlement music).
        if (scene.started === false || scene.situation === 'title') {
          this.settlementUntil = 0;
          this.settlementZone = null;
        } else if (scene.settlement) {
          this.settlementUntil = now + 4;
          this.settlementZone = scene.zone;
        }
        const observed =
          scene.interior === 'outdoors' &&
          scene.zone === this.settlementZone &&
          now < (this.settlementUntil || 0)
            ? { ...scene, settlement: scene.settlement || 'nearby-refuge' }
            : scene;
        // Mark nearby engagement *before* selecting the score, including
        // when the district was previously using only the synthesizer.
        if ((scene.nearbyEngaged ?? scene.engaged ?? 0) > 0 && !scene.peace)
          this.combatUntil = now + 2.5;
        const spec = this.productionCue(observed);
        if (!spec) {
          if (this.productionKey !== 'synth:millhaven') {
            this.productionKey = 'synth:millhaven';
            this.productionRetry = null;
            this.productionIntensity = null;
            this.stopRecordedScore(1.2);
            // The recorded mix retired the previous synth gain node; simply
            // scheduling new notes on that dead node would be inaudible.
            // A region-to-region change later in Audio.update handles itself.
            if (this.cue?.id === 'vale') {
              this.transitionScore(this.cue);
              this.step = 0;
              this.next = now + 0.06;
            }
          }
          return;
        }
        const selectionKey = JSON.stringify([
          spec.id,
          spec.stems.map((s) => s.id),
          spec.bpm,
          spec.custom ? spec.stems.map((s) => s.gain) : null,
        ]);
        if (selectionKey !== this.productionKey) {
          this.productionKey = selectionKey;
          this.productionRetry = { attempts: 0, nextAt: now, pending: false };
          this.productionIntensity = null;
          this.stepDistance = 0;
        }
        // An intentionally silent layer is still required. Group identity
        // alone cannot prove that every member survived interruption.
        const retry = this.productionRetry;
        if (this.recordedScore?.selectionKey === selectionKey && !retry.pending &&
            this.recordedScore.voices.some(v => !this.voices.has(v))) {
          this.countAudio('partialScores');
          this.stopRecordedScore(0);
          this.productionIntensity = null;
        }
        // Replenish the retry budget only after sustained healthy playback.
        if (retry?.stableAt && now >= retry.stableAt && this.recordedScore?.selectionKey === selectionKey) {
          retry.attempts = 0;
          retry.stableAt = null;
        }
        // The first selection starts immediately. Transient failures get at most two
        // audio-clock retries (after 1s and 4s); persistent failures stay procedural.
        if (
          retry &&
          this.recordedScore?.selectionKey !== selectionKey &&
          !retry.pending &&
          retry.attempts < 3 &&
          now >= retry.nextAt
        ) {
          retry.pending = true;
          retry.attempts++;
          const ctx = this.ctx,
            epoch = this.recordingEpoch || 0;
          this.productionPending = this.setRecordedScore(spec).then(
            (ok) => {
              if (
                ctx !== this.ctx ||
                epoch !== (this.recordingEpoch || 0) ||
                this.productionKey !== selectionKey ||
                this.productionRetry !== retry
              )
                return false;
              retry.pending = false;
              if (ok && this.recordedScore?.id === spec.id) {
                this.recordedScore.selectionKey = selectionKey;
                retry.stableAt = ctx.currentTime + 10;
                this.productionIntensity = null;
              } else retry.nextAt = ctx.currentTime + (retry.attempts === 1 ? 1 : 4);
              return ok;
            },
            (error) => {
              if (
                ctx === this.ctx &&
                epoch === (this.recordingEpoch || 0) &&
                this.productionKey === selectionKey &&
                this.productionRetry === retry
              ) {
                retry.pending = false;
                retry.nextAt = ctx.currentTime + (retry.attempts === 1 ? 1 : 4);
                this.recordingError = error.message;
              }
              return false;
            },
          );
        }
        // A missing/corrupt town recording must never strand the previous
        // road score over Millhaven. Exhaust bounded retries once, then
        // restore the preserved original synth. A later route change resets
        // retry identity and permits another attempt.
        if (spec.valeClock === 'town' && retry &&
            retry.attempts >= 3 && !retry.pending && !retry.fallback &&
            this.recordedScore?.id !== spec.id) {
          retry.fallback = true;
          this.stopRecordedScore(1.2);
          if (this.cue?.id === 'vale') {
            this.transitionScore(this.cue);
            this.step = 0;
            this.next = now + 0.06;
          }
        }
        const group = this.recordedScore;
        if (!group || group.id !== spec.id) return;
        if (spec.custom) return;
        // Only nearby combat should raise the secondary action stem. Older
        // synthetic scene fixtures without proximity still use engaged.
        const audibleEngaged = scene.nearbyEngaged ?? scene.engaged;
        if (audibleEngaged && !scene.peace) this.combatUntil = now + 2.5;
        const combat = !scene.peace && now < (this.combatUntil || 0);
        const intensity = scene.boss
          ? spec.stems[1]?.gain || 0
          : combat
            ? Math.min(0.55, 0.28 + audibleEngaged * 0.045)
            : 0;
        const baseGain = spec.stems[0].gain;
        // Action recordings are additive in structure but may carry distinct
        // melodies. Keep the calmer theme beneath combat instead of letting
        // two full-strength melodies compete. This changes the musical stems,
        // not the shared player Music slider or other sound categories.
        const hasActionStem = !scene.boss && group.voices.length > 1;
        const actionBlend = hasActionStem ? Math.min(1, intensity / 0.55) : 0;
        const baseTarget = baseGain * (1 - actionBlend * 0.65);
        const key = [intensity, baseTarget].join(':');
        if (key !== this.productionIntensity) {
          // Fade both stems in tandem: a rapid action entry and a gentler
          // restoration on exit. Avoid a momentary full-volume overlap.
          const restoring = hasActionStem &&
            group.voices[0].targetGain < baseGain - 0.001 && !intensity;
          this.setStemGain(0, baseTarget, actionBlend ? 0.5 : restoring ? 2.2 : 1.2);
          if (group.voices.length > 1) this.setStemGain(1, intensity, intensity ? 0.5 : 2.2);
          this.productionIntensity = key;
        }
      }
      buildStudio() {
        if (!this.production || !this.ctx || this.studio || !this.ctx.createConvolver) return;
        const ctx = this.ctx,
          length = Math.floor(ctx.sampleRate * 1.2),
          buffer = ctx.createBuffer(2, length, ctx.sampleRate);
        let seed = 73241;
        for (let ch = 0; ch < 2; ch++) {
          const data = buffer.getChannelData(ch);
          for (let i = 0; i < length; i++) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            data[i] = ((seed / 4294967296) * 2 - 1) * Math.exp((-6 * i) / length) * 0.12;
          }
        }
        const convolver = ctx.createConvolver(),
          wet = ctx.createGain(),
          send = ctx.createGain();
        convolver.buffer = buffer;
        wet.gain.value = 0.13;
        send.gain.value = 0.65;
        this.buses.music.connect(send);
        this.buses.interface.connect(send);
        send.connect(convolver);
        convolver.connect(wet);
        wet.connect(this.buses.master);
        this.studio = { convolver, wet, send };
      }
      interfaceSound(kind = 'select') {
        if (
          !this.production ||
          !this.ctx ||
          this.paused ||
          this.ctx.state !== 'running' ||
          this.settings.muted
        )
          return;
        const now = this.ctx.currentTime;
        if (!this.allowSfx('interface-' + kind, now, kind === 'select' ? 0.075 : 0.13)) return;
        if (this.playSoundEvent('interface.' + kind)) return;
        const notes = {
          select: [81],
          confirm: [64, 71, 76],
          back: [67, 62],
          denied: [52, 51],
          open: [60, 67],
          close: [67, 60],
        }[kind] || [81];
        notes.forEach((midi, i) => {
          this.tone(
            midi,
            now + 0.006 + i * 0.045,
            kind === 'select' ? 0.06 : 0.16,
            kind === 'select' ? 0.017 : 0.026,
            'sine',
            'interface',
            0.003,
          );
          if (kind !== 'select')
            this.tone(
              midi + 12,
              now + 0.008 + i * 0.045,
              0.1,
              0.006,
              'triangle',
              'interface',
              0.005,
            );
        });
      }
      footstep(campaign, distance) {
        if (!this.production || !this.ctx || distance <= 0 || this.paused) return;
        this.stepDistance = (this.stepDistance || 0) + Math.min(distance, 80);
        if (this.stepDistance < 42) return;
        this.stepDistance %= 42;
        const scene = this.context || this.describe(campaign),
          now = this.ctx.currentTime;
        let surface =
          scene.interior === 'outdoors'
            ? scene.region === 'march'
              ? 'wet'
              : scene.region === 'vale'
                ? 'grass'
                : 'gravel'
            : 'stone';
        if (
          (scene.interior === 'treasury' && scene.zone !== 'supply-crown') ||
          scene.zone === 'side-vale-cellars'
        )
          surface = 'wood';
        const settings = {
          grass: [480, 0.014],
          wet: [950, 0.022],
          gravel: [1800, 0.019],
          stone: [1250, 0.02],
          wood: [620, 0.018],
        }[surface];
        if (!this.allowSfx('surface-step', now, 0.14)) return;
        if (this.playSoundEvent('step.' + surface, { surface })) return;
        this.noiseBurst(now, surface === 'wet' ? 0.09 : 0.045, settings[1], 'lowpass', settings[0]);
        this.tone(surface === 'wood' ? 42 : 29, now, 0.055, 0.01, 'sine', 'effects', 0.002);
      }
      sceneDetails(scene) {
        if (
          this.optimizationMode ||
          !this.ctx ||
          !this.cue ||
          scene.situation === 'menu' ||
          scene.situation === 'title' ||
          scene.gameOver ||
          // Match the score and background, including an explicit zero nearby count.
          (scene.nearbyEngaged ?? scene.engaged)
        )
          return;
        const now = this.ctx.currentTime;
        if (now < (this.nextSceneDetail || 0)) return;
        const gap = this.soundCatalog().director?.environment?.detailGap || [12, 24];
        this.nextSceneDetail = now + gap[0] + Math.random() * (gap[1] - gap[0]);
        if (scene.boss) return;
        if (scene.interior === 'outdoors') {
          if (scene.region === 'march') {
            if (!this.playSoundEvent('ambience.water', scene))
              this.noiseBurst(now, 0.28, 0.012, 'bandpass', 650, 0.7, 'ambience');
            if (scene.night) this.tone(72, now + 0.04, 0.12, 0.008, 'sine', 'ambience', 0.035);
          } else if (scene.region === 'vale' && !scene.night) {
            if (!this.playSoundEvent('ambience.birds', scene)) {
              this.tone(88, now, 0.1, 0.007, 'sine', 'ambience');
              this.tone(93, now + 0.14, 0.075, 0.005, 'sine', 'ambience');
            }
          } else if (scene.night) {
            if (!this.playSoundEvent('ambience.insects', scene))
              for (let i = 0; i < 3; i++)
                this.tone(95, now + i * 0.11, 0.045, 0.003, 'sine', 'ambience', 0.006);
          }
          if (scene.settlement && !this.playSoundEvent('ambience.settlement', scene))
            this.noiseBurst(now + 0.25, 0.08, 0.007, 'bandpass', 2100, 0.7, 'ambience');
        } else if (scene.zone === 'archive' || scene.zone === 'side-march-watchhouse') {
          if (this.playSoundEvent('ambience.drips', scene)) return;
          this.tone(82, now, 0.09, 0.006, 'sine', 'ambience', 0.003);
          this.tone(77, now + 0.45, 0.07, 0.004, 'sine', 'ambience', 0.003);
        } else if (scene.zone === 'mine' || scene.zone === 'side-crown-foundry') {
          if (this.playSoundEvent('ambience.metal', scene)) return;
          this.tone(48, now, 0.3, 0.004, 'triangle', 'ambience', 0.004);
          this.tone(71, now + 0.03, 0.16, 0.003, 'sine', 'ambience', 0.004);
        }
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
  const api = { install, places, bossTempos };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeAudioProduction = api;
})(typeof window !== 'undefined' ? window : globalThis);
