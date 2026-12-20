/* Optional grain: world coordinates, exact procedural clipping and bounded lazy residency. */
(function (root) {
  'use strict';
  const Contract =
    root.PrototypeMaterialContract ||
    (typeof require === 'function' ? require('./material-contract.js') : null);
  class Materials {
    constructor(options = {}) {
      this.Image = options.Image || root.Image;
      this.createCanvas =
        options.createCanvas ||
        ((width, height) => {
          if (root.OffscreenCanvas) return new root.OffscreenCanvas(width, height);
          const canvas = root.document?.createElement('canvas');
          if (canvas) {
            canvas.width = width;
            canvas.height = height;
          }
          return canvas;
        });
      this.projected = new Map();
      this.projectedBytes = 0;
      this.projectedBudget = 8 * 1024 * 1024;
      this.timeout = options.timeout || 15000;
      this.fetch = options.fetch || root.fetch?.bind(root);
      this.entries = {};
      this.cache = new Map();
      this.pending = new Map();
      this.failed = new Set();
      this.queue = [];
      this.pins = new Set();
      this.bytes = 0;
      this.reserved = 0;
      this.decoding = 0;
      this.request = 0;
      this.frame = false;
      this.optimizationMode = false;
      this.stats = {
        peakDecodedBytes: 0,
        peakConcurrent: 0,
        evictions: 0,
        staleLoads: 0,
        draws: 0,
        projectedBuilds: 0,
        projectedEvictions: 0,
      };
    }
    identity(e) {
      return e.hash + ':' + e.width + 'x' + e.height;
    }
    install(manifest) {
      let entries;
      try {
        entries = Contract.entries(manifest);
      } catch (_) {
        return false;
      }
      this.entries = entries;
      this.clearProjected();
      this.request++;
      this.active = new Set(Object.values(entries).map((e) => this.identity(e)));
      this.failed.clear();
      this.pins.clear();
      for (const [id, item] of this.cache)
        if (!this.active.has(id)) {
          this.cache.delete(id);
          this.bytes -= item.bytes;
        }
      for (let i = this.queue.length - 1; i >= 0; i--)
        if (!this.active.has(this.queue[i].id)) {
          const job = this.queue.splice(i, 1)[0];
          this.pending.delete(job.id);
          job.resolve(null);
        }
      this.pump();
      return true;
    }
    setOptimizationMode(enabled) {
      const next = !!enabled;
      if (next === this.optimizationMode) return false;
      this.optimizationMode = next;
      // Invalidates stale manifest fetches; on re-entry normal mode may load.
      this.request++;
      this.clearProjected();
      if (next) {
        this.pins.clear();
        // Procedural mode has no consumers for decoded optional textures.
        // Drop them as well as projected patterns; normal mode decodes lazily.
        this.cache.clear();
        this.bytes = 0;
        // Deferred work should never run after enabling procedural terrain.
        for (const job of this.queue.splice(0)) {
          this.pending.delete(job.id);
          job.resolve(null);
        }
      } else {
        if (!Object.keys(this.entries).length) void this.load();
        else this.pump();
      }
      return true;
    }
    async load(url = './assets/materials/manifest.json') {
      const trace = root.PrototypeStartupDiagnostics?.journal?.loading?.('material-manifest');
      if (this.optimizationMode) {
        trace?.('skipped', { reason: 'optimization-mode' });
        return this.status();
      }
      const request = ++this.request;
      try {
        const response = await this.fetch?.(url, { cache: 'no-cache' });
        if (response?.ok) {
          const next = await response.json();
          if (request !== this.request) trace?.('stopped', { reason: 'superseded' });
          else if (this.install(next)) trace?.('ready', { total: this.active.size });
          else trace?.('failed', { reason: 'invalid-manifest' });
        } else trace?.('failed', { reason: 'http-or-no-fetch', http: response?.status });
      } catch (_) { trace?.('failed', { reason: 'fetch-or-parse' }); }
      return this.status();
    }
    room(size) {
      while (this.bytes + this.reserved + size > Contract.LIMITS.decodedBytes) {
        const item = [...this.cache].find(([id]) => !this.pins.has(id));
        if (!item) return false;
        this.cache.delete(item[0]);
        this.bytes -= item[1].bytes;
        this.stats.evictions++;
      }
      return true;
    }
    pump() {
      if (this.optimizationMode || this.frame || !this.Image) return;
      while (this.queue.length && this.decoding < Contract.LIMITS.concurrent) {
        const job = this.queue[0],
          size = job.entry.width * job.entry.height * 4;
        if (!this.room(size)) break;
        this.queue.shift();
        this.decoding++;
        this.reserved += size;
        this.stats.peakConcurrent = Math.max(this.stats.peakConcurrent, this.decoding);
        const img = new this.Image();
        let done = false,
          timer;
        const finish = (ok, reason = 'image-load') => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          this.reserved -= size;
          this.decoding--;
          this.pending.delete(job.id);
          const w = img.naturalWidth || img.width,
            h = img.naturalHeight || img.height;
          if (this.optimizationMode || !this.active.has(job.id)) {
            this.stats.staleLoads++;
            ok = false;
          } else if (!ok || w !== job.entry.width || h !== job.entry.height) {
            this.failed.add(job.id);
            if (this.failed.size <= 4)
              root.PrototypeStartupDiagnostics?.journal?.loading?.('material-decode', {
                failedFiles: [job.entry.src],
              })?.('failed', { reason: ok ? 'image-dimensions' : reason });
            ok = false;
          }
          if (ok && this.room(size)) {
            this.cache.set(job.id, { image: img, bytes: size, patterns: new WeakMap() });
            this.bytes += size;
            this.stats.peakDecodedBytes = Math.max(this.stats.peakDecodedBytes, this.bytes);
            job.resolve(img);
          } else job.resolve(null);
          this.pump();
        };
        timer = setTimeout(() => finish(false, 'image-timeout'), this.timeout);
        timer.unref?.();
        img.decoding = 'async';
        img.onload = () => {
          try {
            Promise.resolve(img.decode?.()).then(
              () => finish(true),
              () => finish(false, 'decode'),
            );
          } catch (_) {
            finish(false, 'decode');
          }
        };
        img.onerror = () => finish(false);
        try {
          img.src = job.entry.src;
        } catch (_) {
          finish(false);
        }
      }
    }
    ensure(key) {
      if (this.optimizationMode) return Promise.resolve(null);
      const entry = this.entries[key];
      if (!entry) return Promise.resolve(null);
      const id = this.identity(entry),
        cached = this.cache.get(id);
      if (cached) {
        this.cache.delete(id);
        this.cache.set(id, cached);
        return Promise.resolve(cached.image);
      }
      if (this.failed.has(id) || !this.Image) return Promise.resolve(null);
      if (this.pending.has(id)) return this.pending.get(id);
      let resolve;
      const promise = new Promise((r) => {
        resolve = r;
      });
      this.pending.set(id, promise);
      this.queue.push({ id, entry, resolve });
      this.pump();
      return promise;
    }
    surfaceRevision(key) {
      if (this.optimizationMode) return 'optimization-procedural-v1';
      const entry = this.entries[key];
      if (!entry) return this.request + ':missing';
      const id = this.identity(entry);
      this.pins.add(id);
      const ready = this.cache.has(id);
      if (!ready) void this.ensure(key);
      return this.request + ':' + id + ':' + (ready ? 'ready' : 'pending');
    }
    beginFrame() {
      this.frame = true;
      this.pins.clear();
      this.stats.draws = 0;
    }
    endFrame() {
      this.frame = false;
      this.pump();
    }
    clearProjected() {
      for (const item of this.projected.values()) item.canvas.width = item.canvas.height = 0;
      this.projected.clear();
      this.projectedBytes = 0;
    }
    projectedPattern(ctx, e, item, origin) {
      const transform = ctx.getTransform?.();
      if (!transform || transform.b || transform.c || transform.a <= 0 || transform.d <= 0)
        return null;
      // Two diagonal world repeats form an axis-aligned screen repeat. Rasterize
      // its isometric grain once at the current physical scale, rather than
      // resampling a skewed source independently for every floor tile/frame.
      const width = 2 * e.worldSpan * 0.76,
        height = 2 * e.worldSpan * 0.27;
      const pixelsX = Math.ceil(width * transform.a),
        pixelsY = Math.ceil(height * transform.d);
      const bytes = pixelsX * pixelsY * 4;
      if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > this.projectedBudget) return null;
      const key = this.identity(e) + ':' + e.worldSpan + ':' + pixelsX + 'x' + pixelsY;
      let cached = this.projected.get(key);
      if (!cached) {
        const canvas = this.createCanvas(pixelsX, pixelsY),
          q = canvas?.getContext('2d');
        if (!q) return null;
        const source = q.createPattern(item.image, 'repeat');
        if (!source) return null;
        while (this.projectedBytes + bytes > this.projectedBudget) {
          const [oldKey, old] = this.projected.entries().next().value;
          this.projected.delete(oldKey);
          this.projectedBytes -= old.bytes;
          old.canvas.width = old.canvas.height = 0;
          this.stats.projectedEvictions++;
        }
        q.setTransform(pixelsX / width, 0, 0, pixelsY / height, 0, 0);
        q.transform(0.76, 0.27, -0.76, 0.27, 0, 0);
        q.scale(e.worldSpan / e.width, e.worldSpan / e.width);
        q.fillStyle = source;
        q.fillRect(-e.width, -e.height, e.width * 4, e.height * 4);
        // Do not retain a source-image pattern after it leaves the decoded LRU.
        q.fillStyle = '#000';
        cached = { canvas, bytes, patterns: new WeakMap() };
        this.projected.set(key, cached);
        this.projectedBytes += bytes;
        this.stats.projectedBuilds++;
      } else {
        this.projected.delete(key);
        this.projected.set(key, cached);
      }
      let pattern = cached.patterns.get(ctx);
      if (!pattern) {
        pattern = ctx.createPattern(cached.canvas, 'repeat');
        if (!pattern?.setTransform) return null;
        cached.patterns.set(ctx, pattern);
      }
      pattern.setTransform({
        a: width / pixelsX,
        b: 0,
        c: 0,
        d: height / pixelsY,
        e: origin.x,
        f: origin.y,
      });
      return pattern;
    }
    paint(ctx, key, screen, points, angle = 0) {
      if (this.optimizationMode) return false;
      const e = this.entries[key];
      if (
        !e ||
        !Array.isArray(points) ||
        points.length < 3 ||
        !points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)) ||
        !Number.isFinite(angle)
      )
        return false;
      const id = this.identity(e);
      this.pins.add(id);
      const item = this.cache.get(id);
      if (!item) {
        void this.ensure(key);
        return false;
      }
      let pattern = item.patterns.get(ctx);
      if (!pattern) {
        pattern = ctx.createPattern(item.image, 'repeat');
        if (!pattern) return false;
        item.patterns.set(ctx, pattern);
      }
      const origin = screen({ x: 0, y: 0 }),
        cosine = Math.cos(angle),
        sine = Math.sin(angle),
        span = e.worldSpan / e.width;
      // Screen-space clip is captured before changing the existing DPR transform.
      ctx.save();
      try {
        const projected =
          angle === 0 && key.startsWith('terrain:ground:')
            ? this.projectedPattern(ctx, e, item, origin)
            : null;
        const projectedPoints = points.map(screen);
        ctx.beginPath();
        projectedPoints.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.clip();
        ctx.globalAlpha *= e.opacity;
        ctx.imageSmoothingEnabled = true;
        if (projected) {
          ctx.fillStyle = projected;
          const xs = projectedPoints.map((p) => p.x),
            ys = projectedPoints.map((p) => p.y);
          ctx.fillRect(
            Math.min(...xs) - 1,
            Math.min(...ys) - 1,
            Math.max(...xs) - Math.min(...xs) + 2,
            Math.max(...ys) - Math.min(...ys) + 2,
          );
          this.stats.draws++;
          return true;
        }
        ctx.transform(0.76, 0.27, -0.76, 0.27, origin.x, origin.y);
        ctx.rotate(angle);
        ctx.scale(span, span);
        ctx.fillStyle = pattern;
        const local = points.map((p) => ({
          x: (p.x * cosine + p.y * sine) / span,
          y: (-p.x * sine + p.y * cosine) / span,
        }));
        const xs = local.map((p) => p.x),
          ys = local.map((p) => p.y);
        ctx.fillRect(
          Math.min(...xs) - 1,
          Math.min(...ys) - 1,
          Math.max(...xs) - Math.min(...xs) + 2,
          Math.max(...ys) - Math.min(...ys) + 2,
        );
        this.stats.draws++;
        return true;
      } finally {
        ctx.restore();
      }
    }
    inventory() {
      return Object.values(this.entries).map(entry => {
        const id = this.identity(entry);
        return [entry.src, this.failed.has(id) ? 'failed' : this.cache.has(id) ? 'resident' :
          this.pending.has(id) ? 'pending' : 'not-resident'];
      });
    }
    status() {
      return {
        optimizationMode: this.optimizationMode,
        definitions: Object.keys(this.entries).length,
        decodedBytes: this.bytes,
        reservedBytes: this.reserved,
        decodedBudget: Contract.LIMITS.decodedBytes,
        decoded: this.cache.size,
        projectedBytes: this.projectedBytes,
        projectedBudget: this.projectedBudget,
        projectedRepeats: this.projected.size,
        queued: this.queue.length,
        decoding: this.decoding,
        failures: this.failed.size,
        ...this.stats,
      };
    }
  }
  if (typeof module !== 'undefined') module.exports = Materials;
  else root.PrototypeMaterials = new Materials();
})(typeof window !== 'undefined' ? window : globalThis);
