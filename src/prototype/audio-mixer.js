/* Mixer policy independent of simulation pause and authored compositions. */
(function (root) {
  'use strict';
  const profiles = Object.freeze({
    reference: { master: 1, music: 1, ambience: 1, effects: 1, interface: 1 },
    quiet: { master: 0.65, music: 0.8, ambience: 0.65, effects: 0.85, interface: 0.85 },
    phone: { master: 0.9, music: 0.85, ambience: 0.65, effects: 1, interface: 1 },
  });
  function install(Audio) {
    class Owner {
      setMixProfile(name = 'reference') {
        if (!profiles[name]) throw Error('Unknown mix profile');
        this.mixProfile = name;
        for (const voice of this.voices || [])
          if (voice.pan) voice.pan.pan.value = name === 'phone' ? 0 : voice.authoredPan || 0;
        this.applySettings();
      }
      setSceneMix(scene = 'world') {
        if (!['world', 'menu', 'title'].includes(scene)) throw Error('Unknown mix scene');
        this.mixScene = scene;
        this.applySettings();
      }
      mixLevel(key) {
        const settings =
          key === 'interface'
            ? (this.settings.interface ?? this.settings.effects)
            : this.settings[key];
        const scene =
          this.mixScene === 'menu'
            ? { music: 0.22, ambience: 0.15, effects: 0 }
            : this.mixScene === 'title'
              ? { ambience: 0.4, effects: 0 }
              : {};
        return (
          settings *
          (profiles[this.mixProfile || 'reference'][key] ?? 1) *
          (scene[key] ?? 1) *
          (this.settings.muted ? 0 : 1)
        );
      }
      trackVoice(v, at, ends) {
        v.at = at;
        v.ends = ends;
        v.reason = this.eventReason || v.bus;
        v.attention = this.eventAttention ?? 1;
        this.voices.add(v);
      }
      reapFinished(now) {
        // Only sources with a known finite end. Wall time never retires audio.
        for (const v of this.voices) {
          if (!(v.ends + 0.08 < now)) continue;
          this.countAudio('lateCleanup');
          v.osc.onended?.();
          this.voices.delete(v);
        }
      }
      reserveVoice(priority = 1) {
        const limit = priority >= 3 ? 64 : priority >= 1 ? 60 : 56;
        if (this.voices.size < limit) return true;
        const now = this.ctx.currentTime;
        if (this.lastSweep !== now) {
          this.lastSweep = now;
          this.reapFinished(now);
          if (this.voices.size < limit) return true;
        }
        // Leave the last four places for warnings/UI. At the soft ceiling
        // replace background work only when the incoming cue outranks it.
        // Under extreme pressure a confirmed threat can displace UI decoration.
        const danger = this.eventAttention === 4;
        let victim, lowest = priority * 10 + (danger ? 2 : 0);
        if (priority >= 2) for (const v of this.voices) {
          if (v.bus === 'music' || v.osc.loop || v.recordedScore || (v.bus === 'interface' && !danger)) continue;
          const rank = (v.priority ?? 1) * 10 + (v.attention ?? 1);
          if (rank >= lowest || (v.attention >= 3 && !danger)) continue;
          lowest = rank;
          victim = v;
        }
        if (!victim) {
          this.countAudio('refused' + priority);
          return false;
        }
        this.countAudio('replacements');
        this.lastReplacement = {
          at: now, removed: victim.reason || victim.bus,
          incoming: this.eventReason || (priority === 3 ? 'interface' : 'priority'),
        };
        try { victim.osc.stop(); } catch (_) {}
        victim.osc.disconnect();
        victim.gain.disconnect();
        victim.filter?.disconnect();
        victim.pan?.disconnect();
        victim.release?.();
        this.voices.delete(victim);
        return true;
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
  if (typeof module !== 'undefined') module.exports = { install, profiles };
  else root.PrototypeAudioMixer = { install, profiles };
})(typeof window !== 'undefined' ? window : globalThis);
