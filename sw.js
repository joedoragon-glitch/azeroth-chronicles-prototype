/* Each published release prepares an atomic offline cache; the game controls activation. */
const CACHE_VERSION = "azeroth-app-v0.9.1+snapshot.dev.470";
/* Shared sprite/variant/clip resource contract: runtime, packaging and offline caching. */
(function (root) {
  'use strict';
  const LIMITS = Object.freeze({
    decodedBytes: 1024 * 1024 * 1024,
    concurrent: 2,
    resourcePixels: 1024 * 1024,
  });
  const local = (src) =>
    typeof src === 'string' &&
    /^\.\/assets\/sprites\/[a-zA-Z0-9_/-]+\.(png|webp)$/.test(src) &&
    !src.includes('..');
  const positive = (n) => Number.isFinite(n) && n > 0;
  function resource(value) {
    const item = typeof value === 'string' ? { src: value } : value;
    if (!item || !local(item.src)) throw Error('Missing or invalid sprite resource');
    if (
      (item.width !== undefined || item.height !== undefined) &&
      (![item.width, item.height].every((n) => Number.isInteger(n) && n > 0) ||
        item.width * item.height > LIMITS.resourcePixels)
    )
      throw Error('Invalid sprite resource dimensions');
    if (item.hash !== undefined && !/^[a-f0-9]{64}$/.test(item.hash))
      throw Error('Invalid sprite content hash');
    return { ...item };
  }
  function entry(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value))
      throw Error('Invalid sprite entry');
    const out = {
      ...value,
      ...resource({ src: value.src, width: value.width, height: value.height, hash: value.hash }),
    };
    for (const field of ['displayWidth', 'displayHeight', 'scale', 'labelHeight', 'overlayScale'])
      if (out[field] !== undefined && !positive(out[field])) throw Error('Invalid sprite ' + field);
    for (const field of ['anchorX', 'anchorY'])
      if (
        out[field] !== undefined &&
        !(Number.isFinite(out[field]) && out[field] >= 0 && out[field] <= 1)
      )
        throw Error('Invalid sprite anchor');
    if (out.variants !== undefined) {
      if (!Array.isArray(out.variants) || !out.variants.length || out.variants.length > 64)
        throw Error('Invalid sprite variants');
      out.variants = out.variants.map(resource);
      if (
        out.variants.some((v) => !/^[a-z0-9][a-z0-9-]*$/.test(v.id || '')) ||
        new Set(out.variants.map((v) => v.id)).size !== out.variants.length
      )
        throw Error('Invalid stable variant IDs');
      if (new Set(out.variants.map((v) => v.src)).size !== out.variants.length)
        throw Error('Duplicate sprite variant');
    }
    if (out.variantSelector !== undefined) {
      const selector = out.variantSelector;
      if (
        !selector ||
        selector.kind !== 'procedural-modulo' ||
        !Number.isInteger(selector.modulo) ||
        selector.modulo < 1 ||
        selector.modulo > 64 ||
        !Array.isArray(selector.slots) ||
        selector.slots.length !== selector.modulo ||
        !out.variants ||
        selector.slots.some((id) => !out.variants.some((v) => v.id === id))
      )
        throw Error('Invalid procedural variant selector');
      out.variantSelector = { ...selector, slots: [...selector.slots] };
    }
    if (out.clips !== undefined) {
      if (!out.clips || typeof out.clips !== 'object' || Array.isArray(out.clips))
        throw Error('Invalid sprite clips');
      out.clips = Object.fromEntries(
        Object.entries(out.clips).map(([name, clip]) => {
          if (
            !/^[a-z][a-z0-9-]*(?::[a-z-]+)?$/.test(name) ||
            !clip ||
            typeof clip.loop !== 'boolean' ||
            !Array.isArray(clip.frames) ||
            !clip.frames.length ||
            clip.frames.length > 120
          )
            throw Error('Invalid sprite clip');
          const frames = clip.frames.map((frame) => {
            const f = { ...frame, ...resource(frame) };
            if (
              !Array.isArray(f.rect) ||
              f.rect.length !== 4 ||
              !f.rect.every(Number.isInteger) ||
              f.rect[0] < 0 ||
              f.rect[1] < 0 ||
              f.rect[2] <= 0 ||
              f.rect[3] <= 0 ||
              !f.width ||
              !f.height ||
              f.rect[0] + f.rect[2] > f.width ||
              f.rect[1] + f.rect[3] > f.height
            )
              throw Error('Invalid sprite frame rectangle');
            if (
              !positive(f.durationMs) ||
              f.durationMs > 10000 ||
              !Array.isArray(f.pivot) ||
              f.pivot.length !== 2 ||
              !f.pivot.every(Number.isFinite) ||
              f.pivot[0] < 0 ||
              f.pivot[0] > f.rect[2] ||
              f.pivot[1] < 0 ||
              f.pivot[1] > f.rect[3]
            )
              throw Error('Invalid sprite frame timing/pivot');
            return { ...f, rect: [...f.rect], pivot: [...f.pivot] };
          });
          return [name, { loop: clip.loop, frames }];
        }),
      );
    }
    return out;
  }
  function entries(manifest) {
    if (
      !manifest ||
      !manifest.sprites ||
      typeof manifest.sprites !== 'object' ||
      Array.isArray(manifest.sprites)
    )
      throw Error('Invalid sprite manifest');
    return Object.fromEntries(
      Object.entries(manifest.sprites).map(([key, value]) => {
        if (!/^[a-z][a-z0-9-]*(?::[a-z0-9_-]+)+$/.test(key)) throw Error('Invalid sprite key');
        return [key, entry(value)];
      }),
    );
  }
  function resources(manifest) {
    const unique = new Map();
    for (const value of Object.values(entries(manifest))) {
      const items = [
        value,
        ...(value.variants || []),
        ...Object.values(value.clips || {}).flatMap((c) => c.frames),
      ];
      for (const item of items) {
        const r = resource(item),
          old = unique.get(r.src);
        if (old && (old.width !== r.width || old.height !== r.height || old.hash !== r.hash))
          throw Error('Conflicting sprite resource metadata');
        unique.set(r.src, r);
      }
    }
    return [...unique.values()];
  }
  const api = {
    LIMITS,
    local,
    entry,
    entries,
    resources,
    sources: (m) => resources(m).map((r) => r.src),
  };
  root.PrototypeSpriteFormat = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

const CACHE_PREFIX = 'azeroth-app-';
const APP_FILES = ["./","./index.html","./prototype.html","./phone.html","./phone-game.html","./styles/prototype.css","./styles/desktop.css","./styles/phone.css","./styles/phone-frame.css","./assets/ui/crooked-crown.webp","./assets/ui/flooded-marches.webp","./src/prototype/startup-diagnostics.js","./src/sprint.js","./src/prototype/highlands.js","./src/prototype/greenwood-landscape.js","./src/prototype/dark-crown-landscape.js","./src/prototype/greenwood-interiors.js","./src/prototype/data.js","./src/prototype/marches-depth.js","./src/prototype/marches-layout.js","./src/prototype/marches.js","./src/prototype/rules.js","./src/prototype/world.js","./src/prototype/greenwood.js","./src/prototype/field-onboarding.js","./src/prototype/navigation.js","./src/prototype/fortifications.js","./src/prototype/progression.js","./src/prototype/save.js","./src/prototype/combat.js","./src/prototype/hero-combat.js","./src/prototype/boss-combat.js","./src/prototype/cindermaw-combat.js","./src/prototype/dreadmaw-combat.js","./src/prototype/party.js","./src/prototype/party-pets.js","./src/prototype/economy.js","./src/prototype/treasury.js","./src/prototype/expeditions.js","./src/prototype/narration.js","./src/prototype/rewards.js","./src/prototype/enemy-presentation.js","./src/prototype/enemy-vfx.js","./src/prototype/enemy-vfx-events.js","./src/prototype/engine.js","./src/prototype/critical-executions.js","./src/prototype/critical-levels.js","./src/prototype/critical-party-native.js","./src/prototype/critical-world-native.js","./src/prototype/audio-catalog.js","./src/prototype/audio-contract.js","./src/prototype/audio-library.js","./src/prototype/audio-assets.js","./src/prototype/audio-mixer.js","./src/prototype/audio-runtime.js","./src/prototype/audio-score.js","./src/prototype/audio-enemy.js","./src/prototype/audio-effects.js","./src/prototype/audio-hero.js","./src/prototype/audio-recordings.js","./src/prototype/audio-production.js","./src/prototype/audio-environment.js","./src/prototype/audio.js","./src/prototype/visuals.js","./src/prototype/combat-visuals.js","./src/prototype/hero-presentation.js","./src/prototype/enemy-vfx-art.js","./src/prototype/sprite-format.js","./src/prototype/sprites.js","./src/prototype/material-contract.js","./src/prototype/materials.js","./src/prototype/build-info.js","./src/prototype/save-layout.js","./src/prototype/persistence.js","./src/prototype/platform.js","./src/prototype/input.js","./src/prototype/runtime.js","./src/prototype/ground-cache.js","./src/prototype/renderer.js","./tools/webgl-pilot/native-webgl2-core.js","./tools/webgl-pilot/native-sprite-adapter.js","./tools/webgl-pilot/pixi-scene-bridge.js","./tools/webgl-pilot/renderer-switch-guard.js","./src/prototype/pixi-experimental.js","./src/prototype/archive.js","./src/prototype/archive-reading.js","./src/prototype/skill-reference.js","./src/prototype/menus.js","./src/prototype/playtest-report-guide.js","./src/prototype/app.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./assets/vendor/pixi-8.22.0.min.js","./assets/sprites/manifest.json","./assets/vfx/manifest.json","./assets/materials/manifest.json","./assets/materials/e655205174d24f1f359916071fd764584953e3acaba4451f9d158e304fc87134.png","./assets/materials/15ad70f49d7ba8593468ebd9cd1dca34b9df8fc70975f8b757d0686bc0881f22.png","./tools/audio/index.html","./tools/audio/audition.css","./tools/audio/audition.js","./tools/audio/fixtures.js","./assets/audio/manifest.json","./assets/audio/music/millhaven-chamber.mp3","./assets/audio/music/place-vale.mp3","./assets/audio/music/action-vale.mp3","./assets/audio/music/peace-vale.mp3","./assets/audio/music/place-march.mp3","./assets/audio/music/action-march.mp3","./assets/audio/music/peace-march.mp3","./assets/audio/music/place-highlands.mp3","./assets/audio/music/action-highlands.mp3","./assets/audio/music/peace-highlands.mp3","./assets/audio/music/place-frontier.mp3","./assets/audio/music/action-frontier.mp3","./assets/audio/music/peace-frontier.mp3","./assets/audio/music/place-crown.mp3","./assets/audio/music/action-crown.mp3","./assets/audio/music/peace-crown.mp3","./assets/audio/music/place-crypt.mp3","./assets/audio/music/action-crypt.mp3","./assets/audio/music/peace-crypt.mp3","./assets/audio/music/place-archive.mp3","./assets/audio/music/action-archive.mp3","./assets/audio/music/peace-archive.mp3","./assets/audio/music/place-mine.mp3","./assets/audio/music/action-mine.mp3","./assets/audio/music/peace-mine.mp3","./assets/audio/music/place-abyss.mp3","./assets/audio/music/action-abyss.mp3","./assets/audio/music/peace-abyss.mp3","./assets/audio/music/place-citadel.mp3","./assets/audio/music/action-citadel.mp3","./assets/audio/music/peace-citadel.mp3","./assets/audio/music/interior-supply-vale.mp3","./assets/audio/music/interior-supply-march.mp3","./assets/audio/music/interior-supply-highlands.mp3","./assets/audio/music/interior-supply-crown.mp3","./assets/audio/music/interior-side-vale-cellars.mp3","./assets/audio/music/interior-side-march-watchhouse.mp3","./assets/audio/music/interior-side-highlands-signal.mp3","./assets/audio/music/interior-side-frontier-shrine.mp3","./assets/audio/music/interior-side-crown-foundry.mp3","./assets/audio/music/boss-thorn.mp3","./assets/audio/music/boss-thorn-true.mp3","./assets/audio/music/boss-crypt.mp3","./assets/audio/music/boss-crypt-true.mp3","./assets/audio/music/boss-mire.mp3","./assets/audio/music/boss-mire-true.mp3","./assets/audio/music/boss-archive.mp3","./assets/audio/music/boss-archive-true.mp3","./assets/audio/music/boss-ridge.mp3","./assets/audio/music/boss-ridge-true.mp3","./assets/audio/music/boss-mine.mp3","./assets/audio/music/boss-mine-true.mp3","./assets/audio/music/boss-warlord.mp3","./assets/audio/music/boss-warlord-true.mp3","./assets/audio/music/boss-abyss.mp3","./assets/audio/music/boss-abyss-true.mp3","./assets/audio/music/boss-citadel.mp3","./assets/audio/music/boss-citadel-true.mp3","./assets/audio/music/boss-cindermaw.mp3","./assets/audio/music/boss-cindermaw-true.mp3","./assets/audio/music/boss-darklord.mp3","./assets/audio/music/boss-darklord-true.mp3","./assets/audio/music/title.mp3","./assets/audio/music/finale.mp3","./assets/audio/music/defeat.mp3","./assets/audio/music/peace-interior-supply-vale.mp3","./assets/audio/music/peace-interior-supply-march.mp3","./assets/audio/music/peace-interior-supply-highlands.mp3","./assets/audio/music/peace-interior-supply-crown.mp3","./assets/audio/music/peace-interior-side-vale-cellars.mp3","./assets/audio/music/peace-interior-side-march-watchhouse.mp3","./assets/audio/music/peace-interior-side-highlands-signal.mp3","./assets/audio/music/peace-interior-side-frontier-shrine.mp3","./assets/audio/music/peace-interior-side-crown-foundry.mp3","./assets/audio/music/settlement-vale.mp3","./assets/audio/music/night-vale.mp3","./assets/audio/music/settlement-march.mp3","./assets/audio/music/night-march.mp3","./assets/audio/music/settlement-highlands.mp3","./assets/audio/music/night-highlands.mp3","./assets/audio/music/settlement-frontier.mp3","./assets/audio/music/night-frontier.mp3","./assets/audio/music/settlement-crown.mp3","./assets/audio/music/night-crown.mp3","./assets/audio/ambience/env-woodland-day.mp3","./assets/audio/ambience/env-woodland-night.mp3","./assets/audio/ambience/env-marsh-day.mp3","./assets/audio/ambience/env-marsh-night.mp3","./assets/audio/ambience/env-highland-wind.mp3","./assets/audio/ambience/env-frontier-air.mp3","./assets/audio/ambience/env-crown-courtyard.mp3","./assets/audio/ambience/env-home.mp3","./assets/audio/ambience/env-retreat.mp3","./assets/audio/ambience/env-archive.mp3","./assets/audio/ambience/env-mine.mp3","./assets/audio/ambience/env-dragon-hall.mp3","./assets/audio/ambience/env-citadel.mp3","./assets/audio/ambience/env-cellar.mp3","./assets/audio/effects/sfx-steel-release.wav","./assets/audio/effects/sfx-steel-impact.wav","./assets/audio/effects/sfx-claw-release.wav","./assets/audio/effects/sfx-claw-impact.wav","./assets/audio/effects/sfx-bone-release.wav","./assets/audio/effects/sfx-bone-impact.wav","./assets/audio/effects/sfx-stone-release.wav","./assets/audio/effects/sfx-stone-impact.wav","./assets/audio/effects/sfx-wet-release.wav","./assets/audio/effects/sfx-wet-impact.wav","./assets/audio/effects/sfx-arrow-release.wav","./assets/audio/effects/sfx-arrow-impact.wav","./assets/audio/effects/sfx-spectral-release.wav","./assets/audio/effects/sfx-spectral-impact.wav","./assets/audio/effects/sfx-ash-release.wav","./assets/audio/effects/sfx-ash-impact.wav","./assets/audio/effects/sfx-holy-release.wav","./assets/audio/effects/sfx-holy-impact.wav","./assets/audio/effects/sfx-arcane-release.wav","./assets/audio/effects/sfx-arcane-impact.wav","./assets/audio/effects/sfx-root-release.wav","./assets/audio/effects/sfx-root-impact.wav","./assets/audio/effects/sfx-dust-release.wav","./assets/audio/effects/sfx-dust-impact.wav","./assets/audio/effects/sfx-critical-warning.wav","./assets/audio/effects/sfx-hero-steel-swing.wav","./assets/audio/effects/sfx-hero-steel-impact.wav","./assets/audio/effects/sfx-power-strike.wav","./assets/audio/effects/sfx-holy-cleave.wav","./assets/audio/effects/sfx-piercing-volley.wav","./assets/audio/ambience/env-highlands-autumn.mp3","./assets/audio/ambience/env-frontier-recovery.mp3","./assets/audio/ambience/env-signal-occupied.mp3","./assets/audio/ambience/env-shrine-occupied.mp3","./assets/audio/ambience/study-vale-day-727.mp3","./assets/audio/ambience/study-march-day-727.mp3","./assets/audio/ambience/study-vale-night-727.mp3","./assets/audio/ambience/study-march-night-727.mp3","./assets/audio/ambience/study-crown-open-727.mp3","./assets/audio/ambience/study-crown-enclosed-727.mp3","./assets/audio/ambience/studio-crypt-winter-estate-727.mp3","./assets/audio/ambience/studio-archive-restoration-727.mp3","./assets/audio/ambience/studio-colossus-mine-727.mp3","./assets/audio/ambience/studio-abyss-flight-hall-727.mp3","./assets/audio/ambience/studio-citadel-command-727.mp3","./assets/audio/ambience/studio-orchard-cellars-727.mp3","./assets/audio/ambience/studio-drowned-watchhouse-727.mp3","./assets/audio/ambience/studio-ruined-foundry-727.mp3","./assets/audio/ambience/studio-mirejaw-guarded-wet-store-727.mp3","./assets/audio/ambience/studio-cindermaw-roost-vault-727.mp3","./assets/audio/music/millhaven-night.mp3","./assets/audio/ambience/studio-scornfang-office.mp3"];
const APP_FINGERPRINTS = {"./":"1cd470fc0ee62a115a7e10e82fc60c67b036b6de","./index.html":"1cd470fc0ee62a115a7e10e82fc60c67b036b6de","./prototype.html":"1cd470fc0ee62a115a7e10e82fc60c67b036b6de","./phone.html":"bb0886487378124ec4264805a868fb1c6f97fc42","./phone-game.html":"ada58105d6f1dd6d6ce02d2c954026d540b15883","./styles/prototype.css":"8e81b6bfe554dc0a8a1c948ab634d507b4dfa8e8","./styles/desktop.css":"345be7788976b7643d621c1ff43d1491e9b6fb6c","./styles/phone.css":"85a491af2fdf54d41f9c35c2360db678714e3f4b","./styles/phone-frame.css":"0215959c8b5bb7c2923b4e5b77ed6a39c442d5a8","./assets/ui/crooked-crown.webp":"6f8f0348c39fb62561333334113e79b10c057f2b","./assets/ui/flooded-marches.webp":"412a48ce193255297977544ab0cceaccb58459d2","./src/prototype/startup-diagnostics.js":"177315dc7ff0c36ccd905a995da846629178d93b","./src/sprint.js":"eb429dd9ce26911cbdce893cfd4689ee0caa6966","./src/prototype/highlands.js":"5e2baf04d8c8b365723bb3b280a3a2d9709f1c7e","./src/prototype/greenwood-landscape.js":"30e0b0581dc0b0102ba855876c3bb7458243783c","./src/prototype/dark-crown-landscape.js":"e4fd89127f2030d3cd0010ee45d601effa703bb2","./src/prototype/greenwood-interiors.js":"230cc6cbad81476bb38b9d8980f0ea6f59dc9660","./src/prototype/data.js":"b4e9d93ae29b94487ba31cf78095868b1e8f1166","./src/prototype/marches-depth.js":"9bfec349d3bed9e95a4cd79af6fcc29aa413b9eb","./src/prototype/marches-layout.js":"686706483cdafe15b78fc5537bac31e0589b6daf","./src/prototype/marches.js":"d9d49ed4522e575e980567587c3e1c05c869cbd7","./src/prototype/rules.js":"fc47f93bfe64af3dbf228b145909790a6f2141ad","./src/prototype/world.js":"1901e81e6a7fdc9ee0d8be55598fe172fe005884","./src/prototype/greenwood.js":"1d6865a91e5590e596f5249f87900ef45e967af3","./src/prototype/field-onboarding.js":"728a693b42154c6f613e0dd28f9c75e8973b9aea","./src/prototype/navigation.js":"e0495d04732d782a23d40d4685dc7cfed59fea1f","./src/prototype/fortifications.js":"124d354d5a1a1556fd4b528155d991a7ff907364","./src/prototype/progression.js":"6a49c565b9c9fd9ac9ab07f9295c0a4505a8ded2","./src/prototype/save.js":"0b2d6473f5830af9148a579f2cb2c1bafa336a89","./src/prototype/combat.js":"2e3477c9c3ec5f65f7c94d0ae047d7e7393da5dd","./src/prototype/hero-combat.js":"f2c25e3f90d59e4dda7578cfe42d90f39d735e4c","./src/prototype/boss-combat.js":"219b51af3797437f161c0c76ab42d02caad80354","./src/prototype/cindermaw-combat.js":"e15132e0c381b6b226d76dc5bd25946d1ef44093","./src/prototype/dreadmaw-combat.js":"6975f4a642f217b05ca36db622dbcf7a98735bff","./src/prototype/party.js":"538f8b4a04e5912fb56eaf949043f9178d64c90b","./src/prototype/party-pets.js":"cd6dbf3f7e01a04a8ca3a0e8bfaf12761b08021b","./src/prototype/economy.js":"e0047878ad1a7f80bda2f8946297ae2bb74222e9","./src/prototype/treasury.js":"f5b9de0a0ce9ad5a4a9eae1578b2ebf318994759","./src/prototype/expeditions.js":"2252b9d703d5494a161d3ba3027a62cacf7ae4b5","./src/prototype/narration.js":"db5a8b11c50578a159d848a0ab99a7fca4e3fcb0","./src/prototype/rewards.js":"75236712d65a22fe538fecbea5884f4815a1a950","./src/prototype/enemy-presentation.js":"3f8362730eaee3899781473e6daa9f116037673f","./src/prototype/enemy-vfx.js":"d5b34b76b88aae1d795a4544bee082ad541a9706","./src/prototype/enemy-vfx-events.js":"84f7a82f0b187a1a9a3ce43c3b6188f7d8179941","./src/prototype/engine.js":"e8ab58d0a672a007442051fc06811255790a625b","./src/prototype/critical-executions.js":"12e46cb901dbaa5b3d5dda1bc174dd2db06f52ba","./src/prototype/critical-levels.js":"ccc9e01e8eb405e8261f440a17b446bc32100b56","./src/prototype/critical-party-native.js":"15f543e73970b9e96b93f0bf309da22ba8d5affb","./src/prototype/critical-world-native.js":"b0ee4c21652af0f63d7163d263af30c82d1d23e8","./src/prototype/audio-catalog.js":"d91cf26aae915a64d7a2fab173d736798ba42198","./src/prototype/audio-contract.js":"499869a085b3fa517b2545854808480f4cac8174","./src/prototype/audio-library.js":"b6720210a1e4b3117c74e5a2553d27a74ec32925","./src/prototype/audio-assets.js":"3b22bacc44753bb079a631a63eda9194adad0182","./src/prototype/audio-mixer.js":"e35d2b8a8552cd59765753689a26a66680cbeedf","./src/prototype/audio-runtime.js":"32a3b96ac5bd49c986da781cb59ba13004a2e6a6","./src/prototype/audio-score.js":"748b470746a211f52db3a1769458a5cfc5cb71f1","./src/prototype/audio-enemy.js":"ec8873c5596274b14753387a5e2ef2088c903209","./src/prototype/audio-effects.js":"b0c34c4bd447bccca461c173a721294332fa8503","./src/prototype/audio-hero.js":"36dee4ede99793b2d6cd47d095a53434199044cd","./src/prototype/audio-recordings.js":"5a9ea93a0371a4892c3b415c872dec7bd159baee","./src/prototype/audio-production.js":"6f2d57da21c26c98aa78998dc42a8e61afbb09c8","./src/prototype/audio-environment.js":"516a87d5770204db19610aa6fedb70ecc525293f","./src/prototype/audio.js":"b3be522a9715b572fa3b12b612df5f08d690d396","./src/prototype/visuals.js":"661acf6227338d0a91a4f8817d2b61cf66823918","./src/prototype/combat-visuals.js":"c0ceded9798117c5c3721562fc075273a352ffb5","./src/prototype/hero-presentation.js":"e7a63c37a91cce45854b4a74aec6757dca012465","./src/prototype/enemy-vfx-art.js":"b3c5f30ef08c608b54d91e022b1a267dde5fedf3","./src/prototype/sprite-format.js":"4f23c1e8762d22aca9bb1b93b49e6eea2a39ad94","./src/prototype/sprites.js":"074f6a1924fd5773081534b7e8823d9db0b4bb8e","./src/prototype/material-contract.js":"851ec5160f1822504cf77c7bfe42acd2b069be58","./src/prototype/materials.js":"715d4a82bfbcbdb27632a9615c87cb76a3aa0fe2","./src/prototype/build-info.js":"e758bc3fcc05b99c26a9f595b5a7dd0162a6c3c3","./src/prototype/save-layout.js":"3b7fe4dde77f03026042859811e6091041b5af9b","./src/prototype/persistence.js":"72fdfb747a487b9f41b12a10751b32c6321a6dd9","./src/prototype/platform.js":"f157fc2a5cae99a327823d2bc36ac4466b51d869","./src/prototype/input.js":"58ee5ca034a13ca389ab839c477c908368d54c49","./src/prototype/runtime.js":"5741b674afc6fcfb88d106153c314dd622493bc9","./src/prototype/ground-cache.js":"e452bd2c91ca58d32b7d8117b4893dd0c8a968af","./src/prototype/renderer.js":"9039b78cf1d91bd28b44fdefa40f89fb5b526f0b","./tools/webgl-pilot/native-webgl2-core.js":"ad03ee2cfa31a4e8a8dc3b88ffb0cf22dcf07dd6","./tools/webgl-pilot/native-sprite-adapter.js":"71ee92837d967664289017458507475c96fa27e0","./tools/webgl-pilot/pixi-scene-bridge.js":"9fe93ab201577035624458d394f175d5564cc481","./tools/webgl-pilot/renderer-switch-guard.js":"db00f0f0232f8553c504d1b3e789e6756ae0950d","./src/prototype/pixi-experimental.js":"763ae70b277c0f08ba34853c76ca8abb9482ae46","./src/prototype/archive.js":"5c255e7dc41587acf7fbbc9a57ecf79974f9c669","./src/prototype/archive-reading.js":"017245c79d41a48dd6179e26f3904728681e5273","./src/prototype/skill-reference.js":"606d0c052238ccacd154101497bcd899c0c4e0a5","./src/prototype/menus.js":"f828dff41c7a38afd61feb267faa80c6c132cb4f","./src/prototype/playtest-report-guide.js":"2b4aa50a06e423f93652303309b1f4828a4e9c17","./src/prototype/app.js":"2e80d9ba94a145526b76ab687a216ca0c60d96d0","./manifest.webmanifest":"a4718736cdef92ac355e719aa818570fe9228561","./icons/icon-192.png":"676e15d0e85128581bbe007b421ec0cd5bbfc57a","./icons/icon-512.png":"890b9b89980fb47ee83198223f409b86ed18145b","./assets/vendor/pixi-8.22.0.min.js":"sha256:06d9ef9823e743518793083c296d801e752db128cb1f519fbabe37e1259567ea","./assets/vfx/manifest.json":"d81d4f32f657a156c1569776bb664d6de8539753","./assets/materials/manifest.json":"1a633c3fe41485279d1aacaa9dce74f37339b3b9","./assets/materials/e655205174d24f1f359916071fd764584953e3acaba4451f9d158e304fc87134.png":"50592979a9b886918df93c656d1c76d2e97f151a","./assets/materials/15ad70f49d7ba8593468ebd9cd1dca34b9df8fc70975f8b757d0686bc0881f22.png":"38ace6039ab10d4500294bde3daf137a231a7220","./tools/audio/index.html":"d6f927e2dcfb61a6d6804039239e28c9d803ea10","./tools/audio/audition.css":"3e58b841bea8ebc47f4dd8c056b8f918a5f8c753","./tools/audio/audition.js":"7de392221c61698eacdb87646037af0b66a0a0d3","./tools/audio/fixtures.js":"0b74fb4fc760da5f2fca763399a2b59f849c76df","./assets/audio/music/millhaven-chamber.mp3":"06b8b51388f4968186b1f759258dd9c75a5e6688","./assets/audio/music/place-vale.mp3":"5904047ce835186e7fb0106447410f8ff65155e9","./assets/audio/music/action-vale.mp3":"5ff31e33dfd897e693876107829b1511449e6c91","./assets/audio/music/peace-vale.mp3":"83d9d8692e6865e3f941c2d50b941f413ea01aec","./assets/audio/music/place-march.mp3":"6c876acad00a20d87a0a8ce1a5fd91e83d0ac183","./assets/audio/music/action-march.mp3":"11d6deff881f60baea0010f0dfd6366c9d3ea6b5","./assets/audio/music/peace-march.mp3":"614cd5b34a0c8351ceb19d10d6376628627212d6","./assets/audio/music/place-highlands.mp3":"92b80ce153c1bda910cb7434f8c8ec450b8ae53d","./assets/audio/music/action-highlands.mp3":"0db21db7250008a27b296ff58d9f07a3b890adf7","./assets/audio/music/peace-highlands.mp3":"c479bda4737c2c046b386d286e71644d21f817bb","./assets/audio/music/place-frontier.mp3":"452dff7f9f16af3e50174364b09d40ad834d28ef","./assets/audio/music/action-frontier.mp3":"0175fa55dab027aedee7a329761642e6f2966261","./assets/audio/music/peace-frontier.mp3":"dd66b11c0c99e08ae2aa746ad485aefdb9f7e54d","./assets/audio/music/place-crown.mp3":"0bf142c53873cd29dbbd580ee03e8a7a87c918f4","./assets/audio/music/action-crown.mp3":"2f23dfad5b8ca38be2c316572f13b1870b0c29f6","./assets/audio/music/peace-crown.mp3":"7875cd3ea2ea24001be0434aeac99224b2d1e632","./assets/audio/music/place-crypt.mp3":"44156ef5b84a25bd8129f64e03c95b8f0ffbbcd9","./assets/audio/music/action-crypt.mp3":"b7c54964977bc9df636db2c929c1e88b4782155c","./assets/audio/music/peace-crypt.mp3":"938fb85df670d9d4b1ca8c63601e13df3fe91567","./assets/audio/music/place-archive.mp3":"956f649245857bb8304c9389d618b22c79b47513","./assets/audio/music/action-archive.mp3":"79334b44c0c5383aad75277671f59dd6970796f7","./assets/audio/music/peace-archive.mp3":"3fe8660b6d40d3573497d24011cd5f9639c0ea24","./assets/audio/music/place-mine.mp3":"95c77b5b85ec89f11fe3fc9ad76514d2c2898422","./assets/audio/music/action-mine.mp3":"8fe0118b1ba6448b398c316252f81e3b39609ead","./assets/audio/music/peace-mine.mp3":"dd1ed9fe3d5d22cb18d4ce4518ecf855301d9138","./assets/audio/music/place-abyss.mp3":"e609a2351df33c7c041e8f482735c7abe20c8c2f","./assets/audio/music/action-abyss.mp3":"ae7d0954e19d22c153ef9df52e62f6c8dbf69dea","./assets/audio/music/peace-abyss.mp3":"285112370a785a2f18fca7d46916210b2f6c6bbb","./assets/audio/music/place-citadel.mp3":"bca939a2aeadbc2bb788728f5a9cee6d972070ff","./assets/audio/music/action-citadel.mp3":"865f31b259d96be7c77abb8581dcdefdef5f855a","./assets/audio/music/peace-citadel.mp3":"7e7bf30a24e0c3225af7309777636e15f16621b0","./assets/audio/music/interior-supply-vale.mp3":"6e6586c1bddc4ff5cc15bdc49a3a3095f7c50351","./assets/audio/music/interior-supply-march.mp3":"608fb08df7ca3885f8937719b9a141bd7b0c8228","./assets/audio/music/interior-supply-highlands.mp3":"77eae2a7f04fa988efd82ad10d0fcb1801868663","./assets/audio/music/interior-supply-crown.mp3":"17b75e057fd6b8a31c0bb4ac9cb684499e07e76f","./assets/audio/music/interior-side-vale-cellars.mp3":"6cf5e3bc34bfd8a98227d456bf4091cdcf4a2165","./assets/audio/music/interior-side-march-watchhouse.mp3":"6ca0b72f8e98bc01b40785455ef97254ed1d49ea","./assets/audio/music/interior-side-highlands-signal.mp3":"c4371a0af888dfbaa70d309f5444b4a0c0ba244a","./assets/audio/music/interior-side-frontier-shrine.mp3":"1b51df311ea7cf4185c41b819f99e7f8bc213a55","./assets/audio/music/interior-side-crown-foundry.mp3":"4c142949cc039fc6b943866415e17be3dec5c22d","./assets/audio/music/boss-thorn.mp3":"e3667d58c63d20b9d9a130e0e6dab556020db6a1","./assets/audio/music/boss-thorn-true.mp3":"0ec71d29ab5dc8ccb8ec1be3c3f061fd7964ce2d","./assets/audio/music/boss-crypt.mp3":"afcb5f4ed03a7e4d3b7097e9488cba8f5deb9c32","./assets/audio/music/boss-crypt-true.mp3":"7f7fb07a46f282e839616c7b7cf469175227e4f7","./assets/audio/music/boss-mire.mp3":"45ee562a8e5e8bc3ae47d5b2dc03b009cedd8aa8","./assets/audio/music/boss-mire-true.mp3":"daae2957c05c43d75f77b7ad3c3c4c1eee68d65b","./assets/audio/music/boss-archive.mp3":"035021f471d239a41bd1e41bf9b5065dcd2b9722","./assets/audio/music/boss-archive-true.mp3":"c8e0d52a60c44ad184c2f28f0bda3eada7853cdc","./assets/audio/music/boss-ridge.mp3":"3ca8013271c55f9d4b1de4751a4e68329c147228","./assets/audio/music/boss-ridge-true.mp3":"5f13269c31ea61fc3abf49360ff4129f9fb9917e","./assets/audio/music/boss-mine.mp3":"7d71adbbbc58d87a5610a1b0b9149999ba5ad4f8","./assets/audio/music/boss-mine-true.mp3":"76071b486cff6e31173ee3a758e8411b3da97c6b","./assets/audio/music/boss-warlord.mp3":"a7c94e74938255441c25c0025aa577417e43f728","./assets/audio/music/boss-warlord-true.mp3":"c32269a2b4e9667125f2653014a5c07ebf53b2de","./assets/audio/music/boss-abyss.mp3":"6ffe6915d4e35b25657334a45114c8608ceabcaf","./assets/audio/music/boss-abyss-true.mp3":"b14d2831da26e147c6912a2974c7813240d55187","./assets/audio/music/boss-citadel.mp3":"99839312c6d004e87026b408d6a2523325129128","./assets/audio/music/boss-citadel-true.mp3":"8701444b13701bf374d0b00f08d8e272369fcad7","./assets/audio/music/boss-cindermaw.mp3":"a135ade9763cddb3096209a0a325e85cf60a376e","./assets/audio/music/boss-cindermaw-true.mp3":"1797e45763b4651f76321c1f4af1b8f0b66f5817","./assets/audio/music/boss-darklord.mp3":"2c41b235049acf9c6c33066769afdf8a3d5c43ca","./assets/audio/music/boss-darklord-true.mp3":"efa544657aeaf08b16c1694506192a9e63bfdcd9","./assets/audio/music/title.mp3":"2c327157c6957422b7fbff26971ed7202d2539b6","./assets/audio/music/finale.mp3":"52392d0cc1969725dfd29169e25ade7c5c3ea546","./assets/audio/music/defeat.mp3":"4e86e4076fc85aa531ec1a8f5b50357de2098f0b","./assets/audio/music/peace-interior-supply-vale.mp3":"1c8481fced2018d38d3c5e1b2f17485f523f8a2a","./assets/audio/music/peace-interior-supply-march.mp3":"bfdcf67e7cd30bd68b43b30ac55d8e6a84123a9c","./assets/audio/music/peace-interior-supply-highlands.mp3":"a6e58934c99c05a1a643dee708839845fc81c9a1","./assets/audio/music/peace-interior-supply-crown.mp3":"cf611c802861ece5d8c65c6f5f8218a60cb31cb8","./assets/audio/music/peace-interior-side-vale-cellars.mp3":"b86b3ded99862b8770d4a294b80c5a1e05c801ea","./assets/audio/music/peace-interior-side-march-watchhouse.mp3":"e26063b9bbc8a9269dad2180940026f27b71caaf","./assets/audio/music/peace-interior-side-highlands-signal.mp3":"53922e5c299b367cef330e3ca5639477be86a258","./assets/audio/music/peace-interior-side-frontier-shrine.mp3":"27522b69839bc03f6589d70244eb116bc2d87734","./assets/audio/music/peace-interior-side-crown-foundry.mp3":"83c383651cd7efb5fd24b92c5c03e8a3bf9c6c74","./assets/audio/music/settlement-vale.mp3":"c4a45861869192b89073b1f480654c9a619979e3","./assets/audio/music/night-vale.mp3":"b5527dc96c49f71b7efcc422ca63ab676e6f080f","./assets/audio/music/settlement-march.mp3":"89f0454e80312be6075c94894ef821ac547ad33a","./assets/audio/music/night-march.mp3":"040f1a0a6b1c092ce6337e4ff8ffcdd1094d5671","./assets/audio/music/settlement-highlands.mp3":"7e5515071320b418b71031721e4663096c00e5f2","./assets/audio/music/night-highlands.mp3":"d527bcb3e54c0b15abf883db53f2ddc5900fed06","./assets/audio/music/settlement-frontier.mp3":"5d69c90b48616bdbf72f7d828f146344026e196e","./assets/audio/music/night-frontier.mp3":"02fcef4edff8f87bf0b0d16f10f029a6c4f66d0d","./assets/audio/music/settlement-crown.mp3":"24691f02ab95820792794821d1a58b1bce24d1f6","./assets/audio/music/night-crown.mp3":"88ff3fd9307c3e9c80c2116d5a0e01857820b489","./assets/audio/ambience/env-woodland-day.mp3":"d937667a32f4b3529fd66329897b17069cd885a2","./assets/audio/ambience/env-woodland-night.mp3":"6f904aa7f57f18c881dc4949b0260e76dc5fd534","./assets/audio/ambience/env-marsh-day.mp3":"bf98fd412fd7a2fafa3eb6f11ac5dc76852d3f6e","./assets/audio/ambience/env-marsh-night.mp3":"e4b7f367b27b3b1c550a52c73c36ab1cd5819e64","./assets/audio/ambience/env-highland-wind.mp3":"a05bebfb6457ebddd9784ac58c5da21b2f4bfd2c","./assets/audio/ambience/env-frontier-air.mp3":"6274e1887df0555da992d3e34e246c5211773583","./assets/audio/ambience/env-crown-courtyard.mp3":"ab2da9c6d0e3f6ea078c8be1498fa30eb534956c","./assets/audio/ambience/env-home.mp3":"3293cfe2c793f74f6246d3385d1fe0bc9bbdbb49","./assets/audio/ambience/env-retreat.mp3":"fa1a744f5ac1a2f23b6fa78dbb7b90a7489f150a","./assets/audio/ambience/env-archive.mp3":"599a2745c8b942a0640592faf379227db9a13f8b","./assets/audio/ambience/env-mine.mp3":"000b5ac7d2f4cd6b7c7093500dfb3b86fbb01425","./assets/audio/ambience/env-dragon-hall.mp3":"3f2b6007423b2961fb59ee2cd64c55d943c0484d","./assets/audio/ambience/env-citadel.mp3":"0f92ec05b842995a016a39bd1286ac97c5019790","./assets/audio/ambience/env-cellar.mp3":"67a01437893cfff36627a13f555c51303cc51e2a","./assets/audio/effects/sfx-steel-release.wav":"cf20012d8bf8d4178b9a733aaab64b5409eab43c","./assets/audio/effects/sfx-steel-impact.wav":"f3e0c2daa5d9df7b37c578f0a70e7cfaf0939b36","./assets/audio/effects/sfx-claw-release.wav":"16b22bd7d1c25e4c1bcc84845eff6d5ebdc98729","./assets/audio/effects/sfx-claw-impact.wav":"f39db52e137586ca0c4ca092cfeefb5bd77e6f4e","./assets/audio/effects/sfx-bone-release.wav":"7c207fce8106a0ae5fe43eb26632938557b60ea1","./assets/audio/effects/sfx-bone-impact.wav":"2ca2bf7aa3da5a7ff9c14297c7a7375c4ad15aa2","./assets/audio/effects/sfx-stone-release.wav":"143d510a188a8fc37db0ec8a6bb1583312778d23","./assets/audio/effects/sfx-stone-impact.wav":"53ec60534c4bcdd32820dd0a3c3fe3fd83a76607","./assets/audio/effects/sfx-wet-release.wav":"43bb64339d5601453644a428faff4c75632e93cc","./assets/audio/effects/sfx-wet-impact.wav":"613a6c7b5e7fc25e30198003fe08c576cdb03884","./assets/audio/effects/sfx-arrow-release.wav":"4a16add502f88ecae48c4f4b82aa97b860706727","./assets/audio/effects/sfx-arrow-impact.wav":"61104373ca92e7fae0031984db570ef3001e884f","./assets/audio/effects/sfx-spectral-release.wav":"229a09cc25c299611d4f3c219e553ff73d7a9c59","./assets/audio/effects/sfx-spectral-impact.wav":"1b82f46da079401d492c7e77db198afe3e82ef07","./assets/audio/effects/sfx-ash-release.wav":"d897cccb1e3285571df73192f3fff980c87194d1","./assets/audio/effects/sfx-ash-impact.wav":"621bcb4ae44947b6c7345cc0b41b4380ad926d9b","./assets/audio/effects/sfx-holy-release.wav":"939ede009a34726376f2f5aa22660c6e5082f167","./assets/audio/effects/sfx-holy-impact.wav":"a16bba30e20242cecdf207b1f9ff4501298224ec","./assets/audio/effects/sfx-arcane-release.wav":"139caf1b75538a8fc0f0bea1455f97b9564243b3","./assets/audio/effects/sfx-arcane-impact.wav":"8682cbc28aae127ee072c4c5e03e761dfc3b8197","./assets/audio/effects/sfx-root-release.wav":"8464b60c081de691a2e3cf203afee8bf7affbdbb","./assets/audio/effects/sfx-root-impact.wav":"69b51e165e65de3d6175a415158465e66ab7dae3","./assets/audio/effects/sfx-dust-release.wav":"d7bc23126deff3aeaa25c09963146ffeb981c0d6","./assets/audio/effects/sfx-dust-impact.wav":"e1de3352f0cab0f408db632aabdd2b5d864ccf83","./assets/audio/effects/sfx-critical-warning.wav":"03b92f8e52aafda800101d1efae0b1d6f49e55d2","./assets/audio/effects/sfx-hero-steel-swing.wav":"6c59171f661610ad407266a82d4d6193f62712f6","./assets/audio/effects/sfx-hero-steel-impact.wav":"ffab96cc9e265aacbdee925170a070b596601a27","./assets/audio/effects/sfx-power-strike.wav":"3d01ab587ba936b8fc8bc65054b516372fd46058","./assets/audio/effects/sfx-holy-cleave.wav":"c102a7ba982b21e8162f6983f943131b6d96bdd6","./assets/audio/effects/sfx-piercing-volley.wav":"f6a02d4d5285afcf7c5467d1efea35294946544e","./assets/audio/ambience/env-highlands-autumn.mp3":"6e19298d545725c9121b8d2f5b45a9957dfe32ff","./assets/audio/ambience/env-frontier-recovery.mp3":"f1d390482c8de189bfb3235af88f69b61009e102","./assets/audio/ambience/env-signal-occupied.mp3":"addf68988d1dd83ffeac51fff61d019daa6a6e82","./assets/audio/ambience/env-shrine-occupied.mp3":"7691cd35f3c8705bbbf9327e5d916107085ed919","./assets/audio/ambience/study-vale-day-727.mp3":"0a9162708c6487cf3763e0720d0de0b8c2faf4b9","./assets/audio/ambience/study-march-day-727.mp3":"018e4ef5e82a2d4b71f4128ba5a5c4c4940c4633","./assets/audio/ambience/study-vale-night-727.mp3":"0bf1d5cd0d787467955b01a574f04f5ec3b32f6e","./assets/audio/ambience/study-march-night-727.mp3":"b190ab16b799760367dc209ee8e8548ba00c36a3","./assets/audio/ambience/study-crown-open-727.mp3":"caf8cb6d006a6193118a7682dcb835544ef90c42","./assets/audio/ambience/study-crown-enclosed-727.mp3":"26285a5ad21ce74df1e86d5fab2477f074331229","./assets/audio/ambience/studio-crypt-winter-estate-727.mp3":"ff2384c15ee5995345377657a0499c456d190151","./assets/audio/ambience/studio-archive-restoration-727.mp3":"1c082e8e8356509aa60010a9a31376837818d694","./assets/audio/ambience/studio-colossus-mine-727.mp3":"19018c3d307f24e30c07237f11ce8a2f458daffd","./assets/audio/ambience/studio-abyss-flight-hall-727.mp3":"a85bee7d0a263a11e058361d4ba5c5f2c847e4e2","./assets/audio/ambience/studio-citadel-command-727.mp3":"d1ab77b51c76770f9daf95bb560c850f57259b4a","./assets/audio/ambience/studio-orchard-cellars-727.mp3":"a76184f95a094b41a0741de3d83efc3971c2e308","./assets/audio/ambience/studio-drowned-watchhouse-727.mp3":"612e255af8038a844390a25ce9a588ff206a4fa0","./assets/audio/ambience/studio-ruined-foundry-727.mp3":"b07e807a81d52fec141a349c643f61dc3b5e8bfc","./assets/audio/ambience/studio-mirejaw-guarded-wet-store-727.mp3":"98f9b43c4367b25fabef50b0d2ec1fe091515c3e","./assets/audio/ambience/studio-cindermaw-roost-vault-727.mp3":"6ffcc2d146b63c2607afca6e45ea587b7cd4ef19","./assets/audio/music/millhaven-night.mp3":"4e78b167e1343370b3ad008c9cdddef55621652d","./assets/audio/ambience/studio-scornfang-office.mp3":"78e1314ec677970ccfd113be0293f6ded9e6e0b7"};
const LEGACY_FILES = ["./legacy.html","./rts.html","./styles/rts.css","./styles/game.css","./styles/app.css","./styles/keyboard.css","./src/rts-engine.js","./src/rts.js","./src/controls.js","./src/classes.js","./src/world.js","./src/squad.js","./src/game.js","./src/app.js"];
const appURL = path => new URL(path, self.registration.scope).href;
const appFiles = new Set(APP_FILES.map(appURL));
const legacyFiles = new Set(LEGACY_FILES.map(appURL));
const spriteBase = appURL('./assets/sprites/');
// Registration scope and public entry URLs are immutable for this worker.
const scope = new URL(self.registration.scope);
const navigationURLs = {
    phone: appURL('./phone.html'),
    legacy: appURL('./legacy.html'),
    prototype: appURL('./prototype.html'),
    rts: appURL('./rts.html'),
    index: appURL('./index.html')
};
const rtsPath = new URL(navigationURLs.rts).pathname;
// A content fingerprint is scoped to an asset's actual bytes, not its URL or release number.
// A new release gets its own complete offline cache, but unchanged assets are copied locally.
const fingerprintURL = appURL('./__offline-fingerprints-v1__');
async function cachedFingerprints(cache) {
    try {
        const response = await cache.match(fingerprintURL);
        const value = response && await response.json();
        return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (_) { return {}; }
}
async function matchesFingerprint(response, fingerprint) {
    if (!response?.ok || typeof fingerprint !== 'string' || !self.crypto?.subtle) return false;
    const vendor = /^sha256:[a-f0-9]{64}$/.test(fingerprint);
    if (!vendor && !/^[a-f0-9]{40}$/.test(fingerprint)) return false;
    try {
        const bytes = new Uint8Array(await response.arrayBuffer());
        // Regular assets use Git's blob SHA-1 (length-prefixed content identity).
        // Pinned PixiJS is a generated vendor file and uses its verified SHA-256.
        const prefix = vendor ? null : new TextEncoder().encode('blob ' + bytes.length + '\0');
        const input = vendor ? bytes : new Uint8Array(prefix.length + bytes.length);
        if (prefix) { input.set(prefix); input.set(bytes, prefix.length); }
        const digest = await self.crypto.subtle.digest(vendor ? 'SHA-256' : 'SHA-1', input);
        const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
        return (vendor ? 'sha256:' + hex : hex) === fingerprint;
    } catch (_) { return false; }
}
async function spriteHashes(cache) {
    try {
        const response = await cache.match(appURL('./assets/sprites/manifest.json'));
        if (!response) return new Map();
        return new Map(PrototypeSpriteFormat.resources(await response.json())
            .map(resource => [appURL(resource.src), resource.hash || null]));
    } catch (_) { return new Map(); }
}
// The audio manifest supplies SHA-256 fingerprints for recordings and variants.
async function audioHashes(cache) {
    try {
        const response = await cache.match(appURL('./assets/audio/manifest.json'));
        const manifest = response && await response.json();
        const hashes = new Map();
        for (const entry of Object.values(manifest?.assets || {})) {
            for (const resource of [entry, ...(entry.variants || [])]) {
                if (/^\.\/assets\/audio\/[a-zA-Z0-9/_-]+\.(mp3|ogg|wav)$/.test(resource.src) &&
                    /^[a-f0-9]{64}$/.test(resource.sha256 || ''))
                    hashes.set(appURL(resource.src), resource.sha256);
            }
        }
        return hashes;
    } catch (_) { return new Map(); }
}
// The recorded soundtrack increases the initial cache's media count. Large
// atomic addAll bursts can exhaust a browser's simultaneous fetch resources.
// Install the complete release in bounded groups; the worker still cannot
// activate until every group and its hash manifest have succeeded.
async function addCacheInBatches(cache, requests, advance) {
    for (let i = 0; i < requests.length; i += 12) {
        const batch = requests.slice(i, i + 12);
        await cache.addAll(batch);
        advance(batch.length);
    }
}
self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_VERSION);
        // Fresh manifests are mandatory: never infer that a manifest is unchanged from its path.
        const audioManifest = appURL('./assets/audio/manifest.json');
        await cache.addAll([new Request(audioManifest, { cache: 'reload' })]);
        // Count prepared entries, including cache reuse. Progress is best effort.
        const windows = await self.clients.matchAll?.().catch(() => []) || [];
        let spriteCount = 0;
        let prepared = 1, last = 0;
        function advance(count) {
            prepared += count;
            const percent = Math.min(99, Math.floor(spriteCount ? 50 + 50 * (prepared - APP_FILES.length) / spriteCount : 50 * prepared / APP_FILES.length));
            if (percent < last + 5) return;
            last = percent;
            for (const client of windows) {
                try { client.postMessage({ type: 'UPDATE_PROGRESS', percent }); } catch {}
            }
        }
        const wantedAudio = await audioHashes(cache);
        const previous = [];
        for (const name of await caches.keys()) {
            if (name.startsWith(CACHE_PREFIX) && name !== CACHE_VERSION) {
                const old = await caches.open(name);
                previous.push({
                    cache: old,
                    audio: await audioHashes(old),
                    sprites: await spriteHashes(old),
                    fingerprints: await cachedFingerprints(old)
                });
            }
        }
        const downloads = [];
        for (const path of APP_FILES) {
            const url = appURL(path);
            if (url === audioManifest) continue;
            const recordingHash = wantedAudio.get(url);
            const fingerprint = APP_FINGERPRINTS[path];
            let reused = false;
            for (const old of previous) {
                const response = await old.cache.match(url);
                if (!response?.ok) continue;
                const trustedFingerprint = fingerprint && old.fingerprints[path] === fingerprint;
                // Existing installed versions have no fingerprint index. During migration,
                // hash those cached bytes once instead of forcing a whole-game download.
                const oldBytesMatch = fingerprint && !old.fingerprints[path] &&
                    await matchesFingerprint(response.clone(), fingerprint);
                if ((recordingHash && old.audio.get(url) === recordingHash) ||
                    trustedFingerprint || oldBytesMatch) {
                    await cache.put(url, response);
                    advance(1);
                    reused = true;
                    break;
                }
            }
            if (!reused) downloads.push(new Request(url, { cache: 'reload' }));
        }
        if (downloads.length) await addCacheInBatches(cache, downloads, advance);
        const spriteDownloads = [];
        const sprites = await spriteHashes(cache);
        spriteCount = sprites.size;
        for (const [url, hash] of sprites) {
            let reused = false;
            if (hash && /^[a-f0-9]{64}$/.test(hash)) {
                for (const old of previous) {
                    if (old.sprites.get(url) !== hash) continue;
                    const response = await old.cache.match(url);
                    if (!response?.ok) continue;
                    await cache.put(url, response);
                    advance(1);
                    reused = true;
                    break;
                }
            }
            if (!reused) spriteDownloads.push(new Request(url, { cache: 'reload' }));
        }
        if (spriteDownloads.length) await addCacheInBatches(cache, spriteDownloads, advance);
        // Persist the release's trusted fingerprints for fast reuse on its next update.
        await cache.put(fingerprintURL, new Response(JSON.stringify(APP_FINGERPRINTS),
            { headers: { 'Content-Type': 'application/json' } }));
        // The client chooses a safe boundary before requesting activation.
    })());
});
self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', event => {
    const request = event.request, url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
    // The optional graphics demo is a separate real webpage, not a game route.
    // Do not turn its navigation into the cached campaign homepage.
    // The standalone demo's HTML navigation must not route to the RPG home page.
    // Four scripts in this directory are also core RPG scripts and MUST remain
    // cache-controlled, including offline and incremental updates.
    if (request.mode === 'navigate' &&
        url.pathname.startsWith(appURL('./tools/webgl-pilot/').replace(scope.origin, ''))) return;
    const key = url; key.search = ''; key.hash = '';
    const isNavigation = request.mode === 'navigate';
    const navigationKey = isNavigation ? appFiles.has(key.href) && key.pathname.endsWith('.html') ? key.href : key.pathname.endsWith('/phone.html') ? navigationURLs.phone : key.pathname.endsWith('/legacy.html') ? navigationURLs.legacy : key.pathname.endsWith('/prototype.html') ? navigationURLs.prototype : key.pathname === rtsPath ? navigationURLs.rts : navigationURLs.index : null;
    const isSprite = key.href.startsWith(spriteBase);
    if (!isNavigation && !appFiles.has(key.href) && !legacyFiles.has(key.href) && !isSprite) return;
    event.respondWith(caches.open(CACHE_VERSION).then(async cache => {
        const cached = await cache.match(isNavigation ? navigationKey : key.href);
        if (cached) return cached;
        try {
            // Historical games are independent and are downloaded only when opened.
            if(isNavigation && legacyFiles.has(navigationKey)) {
                await cache.addAll([...legacyFiles].map(url => new Request(url, { cache: 'reload' })));
                return await cache.match(navigationKey);
            }
            const response=await fetch(request);
            if(response.ok)await cache.put(key.href,response.clone());
            return response;
        }
        catch (_) { return new Response('Open this game online once to prepare it for offline play.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
    }));
});
