# Character presentation quick fix — 20 October 2026

## 19 December 2026 · Companion and observer artwork

The owner restored the procedural goblin companion Archer. This supersedes the October raster selection. Keep the old image registered for comparison only. The Soldier carries a kite shield and a gripped sword. The Western road observer retains the hood, report, satchel and walking staff. All three use the shared procedural renderer. The playable Ranger, Charmed bodies and hostile archers retain their existing treatment. This is an unpublished art change in #968.

## Later owner decision — 14 December 2026 (merged and published)

The owner approved the actual fourth procedural Frontier Ranger preview after correcting the bow-arm anatomy. The archived original drawing has SHA-256 `1d51714c9448542b4f457bf321b4a9b7dd8006e0db2f6c26a36d632fb8a4d4d2` (normalized function body). Subsequently the owner requested crowned identity continuity and authorized adapting the Canvas art using the accepted royal reference. Both forms now use `rangerHero(crowned = false)`: the regular rendering is preserved, and the crowned form retains its face, goatee, proportions, clothing geometry, arrows, quiver, grip and bow anatomy. Only crowned clothing colors, gold-edged mantle/cowl, jewel clasp, circlet and gilded bow bindings differ. The reconciled shared drawing has normalized SHA-256 `354d8abdd6e55e457ad557f8a9a41d71268d6e555fb5cf8662b2037ea7b3787e`, matching the isolated Canvas comparison rendered in Chromium. This supersedes the earlier instruction to leave the crowned form unchanged. Keep the original raster and provenance for rollback; use shared Canvas source in Canvas/Pixi, new-game picker and current gallery. Companion Archer remains unchanged. [PR #931](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/931) merged at `426cf216` after focused, PWA, menu and scene checks passed. Owner authorized publication as dev.301; [dev.301 Pages #49509906317](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49509906317) passed at `0d2568f6`. The current dev.302 retains the same approved designs. Desktop manual Paladin software-WebGL regional preload timeout remains an explicitly documented acceptance gap. [PR #932](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/932) separately owns the approved 5.0–8.5s Hawk Interception balance. No gameplay or save edits.

## Historical October implementation

Joel requested immediate implementation and direct merge with no tests after announcing the visual release. Published `0.9.1+snapshot.dev.91` preserves the complete dev.90 performance update and Frontier repairs.

- Hero Paladin and Mage: use their current authored procedural bodies, including associated face/hair/armor, height and occlusion silhouette. Crowned versions already use procedural designs.
- Companion Soldier: use its procedural body across tiers.
- Hero Ranger and companion Archer: keep their existing raster sprites, as explicitly clarified by Joel.
- Goblin slinger: hostile ranged Goblin variants use half-lidded side-looking eyes, unequal brows and a small one-sided smirk. The cheerful round-eyed smile/blush is removed from this expression. Shared procedural variants inherit it. The protected melee raster and companion Archer are unchanged.

The selection is made in the existing sprite-definition resolver so body, label height and silhouette use the same policy. Stable catalog keys, registered images, attached clips and original sources remain available for rollback. The resolver change does not modify simulation, saves, combat geometry, animation timing or the recent performance fixes.

Per-design handoffs record this later owner decision without inventing appearance approval of an unseen revision. No raster images were generated or edited. One build generated dev.91 version/cache files and completed its existing packaging/syntax step; source formatting parsed the final edits. No tests, browser review, full-game checks or CI were run. A one-time packaging-only publisher deploys the owner-authorized update; normal release wiring is restored afterward.

**Published:** [PR #325](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/325) merged as `58714cf407de9397ebb8ba0343a4ded508865d75`. Packaging-only [run 39373388652](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/39373388652) succeeded. Exact public version, engine, runtime, renderer, sprite resolver, visuals and service worker match the prepared source. Normal release wiring is restored and the temporary publisher removed in closeout. [Publication receipt](evidence/CHARACTER_DEV91_PUBLICATION_20261020.json). No tests or browser checks ran.
