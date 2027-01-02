/* Browser storage adapter. The engine remains responsible for validating saves. */
(function (root) {
  'use strict';
  const transitionKey = 'azeroth-v5-transition',
    retiredProfile = 'azeroth-v4-profile';
  const profileKey = 'azeroth-v5-profile',
    saveKey = (mode) => 'azeroth-v5-' + mode,
    checkpointKey = (mode) => saveKey(mode) + '-checkpoints-v1';
  const checkpointLimit = 1,
    checkpointIntervalMs = 60000,
    checkpointMaxChars = 2000000;
  function create({ storage, Campaign, status = () => {}, canWrite = () => true, now = Date.now }) {
    const failedLoads = new Map();
    const expected = new Map(),
      conflicts = new Set();
    const previews = new Map(),
      checkpointCache = new Map(),
      validatedBytes = new Map();
    let previewSequence = 0,
      backupWarning = false;
    for (const mode of ['normal', 'nightmare', 'developer', 'arena']) {
      try {
        expected.set(mode, storage.getItem(saveKey(mode)) ?? null);
      } catch (_) {}
    }
    function readCheckpoints(mode, failures) {
      const reject = (reason) => {
        failures?.push({ source: 'checkpoint', reason });
        return [];
      };
      try {
        const raw = storage.getItem(checkpointKey(mode));
        const cached = checkpointCache.get(mode);
        if (cached && cached.raw === raw) return cached.entries.slice();
        if (!raw) return [];
        if (raw.length > checkpointMaxChars) return reject('size');
        const value = JSON.parse(raw);
        if (
          value?.version !== 5 ||
          value.snapshot?.version !== 5 ||
          value.snapshot.mode !== mode ||
          !Number.isFinite(value.savedAt) ||
          value.savedAt < 0 ||
          value.savedAt > 8.64e15
        )
          return reject('format');
        const entries = [{ savedAt: value.savedAt, bytes: JSON.stringify(value.snapshot) }];
        checkpointCache.set(mode, { raw, entries });
        return entries.slice();
      } catch (error) {
        return reject(error instanceof SyntaxError ? 'JSON' : 'storage');
      }
    }
    function restoreCandidate(bytes, mode) {
      const data = JSON.parse(bytes),
        candidate = Campaign.restore(data);
      if (candidate.s.mode !== mode) throw Error('Mismatched recovery mode');
      // Restoration can normalize runtime state. The resulting campaign must
      // itself serialize into a valid, reloadable save before it is offered.
      Campaign.validate(candidate.snapshot());
      return candidate;
    }
    function remember(mode, bytes, force = false) {
      if (!canWrite() || !bytes) return;
      if (bytes.length > checkpointMaxChars) {
        backupWarning = true;
        return;
      }
      const entries = readCheckpoints(mode),
        timestamp = now();
      if (!Number.isFinite(timestamp) || timestamp < 0 || timestamp > 8.64e15) {
        backupWarning = true;
        return;
      }
      if (entries.length === 1 && entries[0].bytes === bytes) return;
      const age = timestamp - (entries[0]?.savedAt ?? -Infinity);
      if (!force && age >= 0 && age < checkpointIntervalMs) return;
      try {
        if (validatedBytes.get(mode) !== bytes) restoreCandidate(bytes, mode);
      } catch (_) {
        return; // An invalid primary can never be promoted to a good checkpoint.
      }
      // Embed validated JSON directly. Escaping a second copy wastes shared storage.
      const bundle = '{"version":5,"savedAt":' + timestamp + ',"snapshot":' + bytes + '}';
      if (bundle.length <= checkpointMaxChars) {
        try {
          storage.setItem(checkpointKey(mode), bundle);
          checkpointCache.set(mode, { raw: bundle, entries: [{ bytes, savedAt: timestamp }] });
          return;
        } catch (_) {}
      }
      backupWarning = true;
    }
    function writeSnapshot(game, replace = false) {
      const mode = game.s.mode;
      if (!canWrite()) throw Error('Another window owns campaign saving');
      const current = storage.getItem(saveKey(mode)) ?? null;
      if (conflicts.has(mode) || (expected.has(mode) && current !== expected.get(mode))) {
        conflicts.add(mode);
        throw Error('Campaign changed in another window');
      }
      // Import/new-run can target a slot other than the one loaded at startup.
      // Classify that previous primary before any automatic/explicit overwrite.
      if (current && !failedLoads.has(mode) && validatedBytes.get(mode) !== current) {
        try {
          restoreCandidate(current, mode);
          validatedBytes.set(mode, current);
        } catch (_) {
          failedLoads.set(mode, current);
        }
      }
      if (failedLoads.has(mode) && !replace) throw Error('Original unreadable save is protected');
      const snapshot = game.snapshot();
      Campaign.validate(snapshot);
      const bytes = JSON.stringify(
        Campaign.storageSnapshot ? Campaign.storageSnapshot(snapshot) : snapshot,
      );
      backupWarning = false;
      // Keep the preceding durable primary, never an uncommitted live state.
      // Explicit import/new-run/recovery boundaries bypass the one-minute rate.
      remember(mode, current, replace);
      if (replace && failedLoads.has(mode)) {
        const original = storage.getItem(saveKey(mode));
        if (original) {
          // Preserve the first failed original and the most recent replacement
          // separately. Bounded backups never overwrite the original v2 backup.
          const first = saveKey(mode) + '-unreadable-backup';
          if (!storage.getItem(first)) storage.setItem(first, original);
          else if (storage.getItem(first) !== original)
            storage.setItem(saveKey(mode) + '-latest-unreadable-backup', original);
        }
      }
      // A failed setItem is atomic. Deleting the checkpoint to retry is not:
      // a second failure would leave no fallback, even after a successful preview.
      storage.setItem(saveKey(mode), bytes);
      expected.set(mode, bytes);
      validatedBytes.set(mode, bytes);
      failedLoads.delete(mode);
      if (!readCheckpoints(mode).length) {
        remember(mode, bytes, true);
        // An immediately rebuilt checkpoint clears the capacity warning.
        if (readCheckpoints(mode).length) backupWarning = false;
      }
      return true;
    }
    function previousAudio() {
      try {
        const audio = JSON.parse(storage.getItem(retiredProfile) || 'null')?.audio;
        return audio && typeof audio === 'object' && !Array.isArray(audio) ? audio : null;
      } catch {
        return null;
      }
    }
    function loadProfile(defaults) {
      try {
        const p = JSON.parse(storage.getItem(profileKey) || 'null');
        // The audio controller may initialize before the browser grants the writer lock.
        if (!p && storage.getItem(transitionKey) !== 'done') {
          const audio = previousAudio();
          if (audio) return { ...defaults, audio };
        }
        if (p)
          return {
            ...defaults,
            activeMode: ['normal', 'nightmare'].includes(p.activeMode) ? p.activeMode : 'normal',
            audio: p.audio || defaults.audio,
          };
      } catch (_) {}
      return defaults;
    }
    function saveProfile(profile, campaignSaved = false) {
      try {
        if (!canWrite()) return false;
        storage.setItem(profileKey, JSON.stringify(profile));
        return true;
      } catch (_) {
        status(
          campaignSaved
            ? 'Saved locally, but preference storage unavailable.'
            : 'Local storage unavailable. Export before closing.',
        );
        return false;
      }
    }
    function save(game, profile) {
      // Combat-only state cannot be replayed from a normalized snapshot.
      // Keep the last complete save until heroRescued or death triggers a write.
      if (game.heroRescue) return false;
      try {
        writeSnapshot(game);
        if (!['developer', 'arena'].includes(game.s.mode)) profile.activeMode = game.s.mode;
        // A preferences failure already reports its own warning. The primary
        // write still succeeded, including for background suspension.
        if (!saveProfile(profile, true) && !backupWarning) return true;
        status(
          backupWarning
            ? 'Saved locally, but a recovery checkpoint could not be stored. Export a backup.'
            : 'Saved locally · export for a backup',
        );
        return true;
      } catch (_) {
        status('Saving failed. Export your run before closing.');
        return false;
      }
    }
    function load(mode, { rememberCheckpoint = true } = {}) {
      let raw;
      try {
        raw = storage.getItem(saveKey(mode));
        expected.set(mode, raw ?? null);
        conflicts.delete(mode);
        if (raw) {
          const restored = Campaign.restore(JSON.parse(raw));
          if (restored.s.mode !== mode) throw Error('Mismatched save slot');
          failedLoads.delete(mode);
          validatedBytes.set(mode, raw);
          if (rememberCheckpoint && canWrite()) remember(mode, raw);
          return restored;
        }
        if (
          storage.getItem(checkpointKey(mode)) ||
          storage.getItem(saveKey(mode) + '-unreadable-backup') ||
          storage.getItem(saveKey(mode) + '-latest-unreadable-backup')
        ) {
          failedLoads.set(mode, raw);
          status('Saved run unavailable. Try recovery or import a backup.');
        }
      } catch (_) {
        failedLoads.set(mode, raw);
        status('Saved run unavailable. Try recovery or import a backup.');
      }
      return null;
    }
    // Keep unvalidated originals out of the restore API. Export the stored text
    // directly, even when parsing or constructing a campaign would fail.
    function originalCopies(mode) {
      const copies = [];
      for (const [slot, suffix] of [
        ['latest', '-latest-unreadable-backup'],
        ['first', '-unreadable-backup'],
      ]) {
        try {
          const bytes = storage.getItem(saveKey(mode) + suffix);
          if (bytes) copies.push({ slot, bytes });
        } catch (_) {
          copies.push({ slot, unavailable: true });
        }
      }
      return copies;
    }
    function recoveryOptions(mode, failures = []) {
      previews.clear();
      const original = storage.getItem(saveKey(mode)) ?? null,
        sources = [
          { bytes: original, source: 'compatible', savedAt: null },
          ...readCheckpoints(mode, failures).map((entry) => ({ ...entry, source: 'checkpoint' })),
          ...originalCopies(mode).map((entry) => ({ ...entry, source: 'original', savedAt: null })),
        ];
      const options = [],
        seen = new Set();
      for (const entry of sources) {
        if (entry.unavailable) failures.push({ source: entry.slot, reason: 'storage' });
        if (!entry.bytes || seen.has(entry.bytes)) continue;
        seen.add(entry.bytes);
        try {
          const candidate = restoreCandidate(entry.bytes, mode),
            id = mode + ':' + ++previewSequence;
          previews.set(id, { ...entry, mode, original });
          options.push({
            id,
            source: entry.source,
            slot: entry.slot,
            savedAt: entry.savedAt,
            heroClass: candidate.hero.class,
            level: candidate.hero.level,
            zone: candidate.zoneId,
            gameTime: candidate.s.time,
            xp: candidate.hero.xp,
            crowns: candidate.hero.gold,
            kills: candidate.s.statistics?.kills,
            deaths: candidate.s.statistics?.deaths,
            specialists: Campaign.data?.bosses
              ?.filter(b => b.captive && candidate.s.rescued?.[b.id]).length,
            companions: candidate.s.party.length,
          });
        } catch (error) {
          // The retention limit applies only to checkpoint writes. Never stop
          // inspecting other sources after a successful or failed restore.
          failures.push({
            source: entry.slot || entry.source,
            reason: error instanceof SyntaxError ? 'JSON' : String(error?.message || 'Invalid save').slice(0, 160),
          });
        }
      }
      return options;
    }
    function recover(mode, id) {
      const preview = previews.get(id);
      if (!preview || preview.mode !== mode) throw Error('Recovery option expired');
      if ((storage.getItem(saveKey(mode)) ?? null) !== preview.original)
        throw Error('Campaign changed since recovery preview');
      const candidate = restoreCandidate(preview.bytes, mode);
      writeSnapshot(candidate, true);
      previews.clear();
      return candidate;
    }

    // Only the owning window may retire these specific pre-v5 keys. Keep the
    // profile until its audio preferences have a durable home, even at quota.
    function transitionToV5() {
      if (!canWrite() || typeof storage?.removeItem !== 'function') return null;
      try {
        const state = storage.getItem(transitionKey);
        if (state === 'done' || state === 'notice') return state;
        const campaigns = ['azeroth-chronicles-prototype-save-v2', 'azeroth-v2-original-backup'];
        const metadata = ['azeroth-active-play-recovery-v1'];
        for (const mode of ['normal', 'nightmare', 'developer', 'arena']) {
          for (const suffix of [
            '',
            '-checkpoints-v1',
            '-unreadable-backup',
            '-latest-unreadable-backup',
          ])
            campaigns.push('azeroth-v4-' + mode + suffix);
          metadata.push('azeroth-external-backup-advice-v1-' + mode);
        }
        const present = campaigns.filter((k) => storage.getItem(k) != null);
        const announce = state === 'pending' || present.length > 0;
        if (announce && state !== 'pending') {
          try {
            storage.setItem(transitionKey, 'pending');
          } catch {
            // A completely full origin must release a retired slot first.
            storage.removeItem(present.pop());
            storage.setItem(transitionKey, 'pending');
          }
        }
        for (const key of present) storage.removeItem(key);
        for (const key of metadata) if (storage.getItem(key) != null) storage.removeItem(key);
        if (storage.getItem(retiredProfile) != null) {
          const audio = previousAudio();
          if (audio && storage.getItem(profileKey) == null)
            storage.setItem(profileKey, JSON.stringify({ audio }));
          storage.removeItem(retiredProfile);
        }
        const result = announce ? 'notice' : 'done';
        storage.setItem(transitionKey, result);
        return result;
      } catch {
        // Leave incomplete work retryable on the next launch.
        return 'retry';
      }
    }
    function acknowledgeTransition() {
      try {
        if (canWrite() && storage.getItem(transitionKey) === 'notice')
          storage.setItem(transitionKey, 'done');
      } catch {
        /* Redisplay after a failed acknowledgement. */
      }
    }
    return {
      loadProfile,
      saveProfile,
      save,
      load,
      transitionToV5,
      acknowledgeTransition,
      originalCopies,
      recoveryOptions,
      recover,
      loadFailed: (mode) => failedLoads.has(mode),
      original: (mode) => failedLoads.get(mode) || '',
      conflicted: (mode) => conflicts.has(mode),
      exists(mode) {
        try {
          return !!storage.getItem(saveKey(mode));
        } catch (_) {
          return false;
        }
      },
      writeCandidate(candidate) {
        return writeSnapshot(candidate, true);
      },
    };
  }
  // One modern browser/PWA window owns campaign writes for the whole origin.
  // An unfulfilled request is non-writing; closing/crashing releases the lock.
  // File-based test/development adapters retain optimistic byte checks above.
  function createWriterGuard({ locks, required = false } = {}) {
    let state = locks?.request ? 'pending' : required ? 'unsupported' : 'owner';
    let releaseLock = null,
      released = false;
    let resolveReady;
    const ready = new Promise((resolve) => {
      resolveReady = resolve;
    });
    if (state !== 'pending') resolveReady(state);
    else {
      try {
        Promise.resolve(
          locks.request('azeroth-campaign-writer-v1', { ifAvailable: true }, (lock) => {
            if (released || !lock) {
              state = released ? 'closed' : 'blocked';
              resolveReady(state);
              return;
            }
            state = 'owner';
            resolveReady(state);
            return new Promise((resolve) => {
              releaseLock = resolve;
            });
          }),
        ).catch(() => {
          state = 'blocked';
          resolveReady(state);
        });
      } catch (_) {
        state = 'blocked';
        resolveReady(state);
      }
    }
    return {
      ready,
      get pending() {
        return state === 'pending';
      },
      status: () => state,
      canWrite: () => state === 'owner' && !released,
      release() {
        released = true;
        state = 'closed';
        releaseLock?.();
      },
    };
  }
  // A frozen browser cannot run a rescue callback. Keep only a tiny,
  // device-local in-progress marker so the NEXT launch can relocate a valid
  // campaign save safely. The marker never contains a save or replaces one.
  const recoveryMarkerKey = 'azeroth-v5-active-play-recovery-v1';
  function createRestartGuard({ storage, Campaign, canWrite = () => true }) {
    function read() {
      try {
        const value = JSON.parse(storage?.getItem(recoveryMarkerKey) || 'null');
        return value?.active === true && value.version === 1 ? value : null;
      } catch (_) {
        return null;
      }
    }
    function arm(game) {
      if (!canWrite()) return false;
      // Arena is an independent combat fixture; never relocate it to campaign refuge.
      if (!game?.s || ['developer', 'arena'].includes(game.s.mode)) return false;
      try {
        // The live campaign can advance between five-second autosaves.
        // Anchor recovery to the checkpoint actually written to storage,
        // not newer game time/IDs which the next launch cannot restore.
        const raw = storage?.getItem(saveKey(game.s.mode));
        if (!raw) return false;
        const saved = JSON.parse(raw);
        if (
          saved?.mode !== game.s.mode ||
          saved.hero?.class !== game.hero.class ||
          !Number.isFinite(saved.time) ||
          !Number.isFinite(saved.nextId) ||
          !Number.isFinite(game.s.time) ||
          !Number.isFinite(game.s.nextId) ||
          saved.time > game.s.time + 1e-6 ||
          saved.nextId > game.s.nextId
        )
          return false;
        storage.setItem(
          recoveryMarkerKey,
          JSON.stringify({
            version: 1,
            active: true,
            mode: game.s.mode,
            heroClass: game.hero.class,
            // Refuse a different/older run without rejecting legitimate
            // unsaved play after the last durable checkpoint.
            nextId: saved.nextId,
            gameTime: saved.time,
          }),
        );
        return true;
      } catch (_) {
        return false;
      }
    }
    function clean() {
      if (!canWrite()) return false;
      try {
        // setItem fallback supports restricted storage adapters without removeItem.
        if (typeof storage?.removeItem === 'function') storage.removeItem(recoveryMarkerKey);
        else storage?.setItem(recoveryMarkerKey, '');
        return true;
      } catch (_) {
        return false;
      }
    }
    function recover(game) {
      if (!canWrite()) return null;
      const marker = read();
      if (
        !marker ||
        !game?.s ||
        game.s.mode === 'arena' ||
        marker.mode !== game.s.mode ||
        marker.heroClass !== game.hero.class ||
        (Number.isFinite(marker.nextId) && game.s.nextId < marker.nextId) ||
        (Number.isFinite(marker.gameTime) && game.s.time + 1e-6 < marker.gameTime) ||
        game.s.challenge?.pending ||
        game.s.challenge?.gameOver ||
        game.hero.hp <= 0
      )
        return null;
      try {
        // Work on a validated copy: a failed safe arrival never damages the
        // already-restored game or overwrites its last valid saved snapshot.
        const candidate = Campaign.restore(game.snapshot());
        const chosen = candidate.selectedBarracksRespawn();
        if (chosen) {
          if (
            !candidate.enter(chosen.zone, {
              x: chosen.barracks.x + 85,
              y: chosen.barracks.y + 50,
            })
          )
            return null;
        } else {
          const region = candidate.definition().id,
            stored = candidate.s.refugeSite,
            refuge =
              stored?.zone === region &&
              candidate.s.zones[region]?.npcs.some((n) => n.kind === 'rest' && n.id === stored.id)
                ? { zone: region, id: stored.id }
                : { zone: region, id: 'rest' };
          if (!candidate.enter(refuge.zone)) return null;
          candidate.arriveRefuge(refuge);
        }
        return candidate;
      } catch (_) {
        return null;
      }
    }
    return { arm, clean, recover, read };
  }

  // Only small advice metadata lives in origin storage, never save copies.
  const externalReminderKey = 'azeroth-v5-external-backup-advice-v1';
  function createBackupAdvisor({ storage, now = Date.now } = {}) {
    const memory = new Map();
    const modes = ['normal', 'nightmare', 'developer', 'arena'];
    function write(mode, record) {
      try {
        storage?.setItem(externalReminderKey + '-' + mode, JSON.stringify(record));
      } catch (_) {
        // A blocked metadata write must never affect saving or exporting.
      }
    }
    function read(mode, level) {
      if (!modes.includes(mode)) return null;
      if (memory.has(mode)) return memory.get(mode);
      let record = null;
      try {
        const raw = storage?.getItem(externalReminderKey + '-' + mode);
        if (raw && raw.length <= 512) {
          const value = JSON.parse(raw);
          if (
            value?.version === 1 &&
            Number.isFinite(value.firstSeenAt) &&
            Number.isInteger(value.firstSeenLevel) &&
            Number.isFinite(value.downloadStartedAt) &&
            Number.isInteger(value.downloadLevel) &&
            Number.isFinite(value.lastShownAt)
          )
            record = value;
        }
      } catch (_) {}
      if (!record) {
        record = {
          version: 1,
          firstSeenAt: now(),
          firstSeenLevel: level,
          downloadStartedAt: 0,
          downloadLevel: level,
          lastShownAt: 0,
        };
        write(mode, record);
      }
      memory.set(mode, record);
      return record;
    }
    function elapsed(since, at) {
      return Number.isFinite(since) && since > 0 && at >= since ? at - since : 0;
    }
    return {
      due(mode, level) {
        if (!Number.isInteger(level) || level < 1) return false;
        const record = read(mode, level);
        if (!record) return false;
        const time = now();
        if (record.lastShownAt && elapsed(record.lastShownAt, time) < 86400000) return false;
        const anchor = record.downloadStartedAt || record.firstSeenAt;
        const anchorLevel = record.downloadStartedAt ? record.downloadLevel : record.firstSeenLevel;
        return elapsed(anchor, time) >= 7200000 || level - anchorLevel >= 5;
      },
      shown(mode, level) {
        const record = read(mode, level);
        if (!record) return;
        record.lastShownAt = now();
        write(mode, record);
      },
      downloadStarted(mode, level) {
        const record = read(mode, level);
        if (!record) return;
        record.downloadStartedAt = now();
        record.downloadLevel = level;
        record.lastShownAt = 0;
        write(mode, record);
      },
    };
  }
  // A manual export must be a reloadable v5 file, not just plausible JSON.
  function prepareExternalExport(game, Campaign, date = new Date()) {
    if (!game?.snapshot || !Campaign?.validate || !Campaign?.restore)
      throw Error('Campaign export unavailable');
    const snapshot = game.snapshot();
    Campaign.validate(snapshot);
    if (snapshot.version !== 5) throw Error('Unsupported export version');
    const text = JSON.stringify(
      Campaign.exportSnapshot ? Campaign.exportSnapshot(snapshot) : snapshot,
    );
    const verified = Campaign.restore(JSON.parse(text));
    if (
      verified.s.mode !== game.s.mode ||
      verified.isNightmare() !== game.isNightmare() ||
      verified.hero.class !== game.hero.class ||
      verified.hero.level !== game.hero.level
    )
      throw Error('Export round-trip mismatch');
    Campaign.validate(verified.snapshot());
    const safe = (value) =>
      String(value)
        .replace(/[^a-z0-9_-]/gi, '')
        .slice(0, 30);
    const stamp = date.toISOString().slice(0, 16).replace(/[T:]/g, '-');
    return {
      text,
      mode: verified.s.mode,
      heroClass: verified.hero.class,
      level: verified.hero.level,
      filename:
        'SIBDLP_v5_' +
        safe(verified.isNightmare() ? 'nightmare' : verified.s.mode) +
        '_' +
        safe(verified.hero.class) +
        '_L' +
        verified.hero.level +
        '_' +
        stamp +
        '.json',
    };
  }
  const api = {
    createBackupAdvisor,
    prepareExternalExport,
    externalReminderKey,
    create,
    createWriterGuard,
    createRestartGuard,
    profileKey,
    saveKey,
    checkpointKey,
    checkpointLimit,
    checkpointIntervalMs,
    checkpointMaxChars,
    recoveryMarkerKey,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypePersistence = api;
})(typeof window !== 'undefined' ? window : globalThis);
