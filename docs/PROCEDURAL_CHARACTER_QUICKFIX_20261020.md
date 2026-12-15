# Character presentation quick fix — 20 October 2026

## Later owner decision — 14 December 2026 (candidate)

The owner approved the actual fourth procedural Frontier Ranger preview after correcting the bow-arm anatomy. The exact approved `ranger-prototype-04.html` SHA-256 is `391a81d2bfcef96098988b0e6d5aa7a697050f5964998c527d8f231a6aa6faf1`; its PNG preview SHA-256 is `a56e218d754d8464f43e2a5041b8499ddcfaec678d542ce2eb7465bce6b8e3eb`. Source `rangerHero()` retains the precise drawing instructions, with only function naming and indentation adapted to `Visuals.draw`. This supersedes the October raster selection for the **regular Ranger only**; the existing crowned form and companion Archer are not redesigned. Keep the old raster and its provenance for rollback, route both Canvas/Pixi through existing procedural selection, and use the actual procedural artist in the new-game picker. `npm run sprite:ranger-gallery` renders current regular and unchanged crowned forms. No gameplay, hawk skill, save, collision, animation or asset deletion changes. Focused validation, main reconciliation and release approval remain pending; no publication is authorized here. [PR #931](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/931) is the regular artwork workstream. The owner's later request is to view the existing crowned Canvas design; no crowned redesign is approved. [PR #932](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/932) separately owns the approved 5.0–8.5s Hawk Interception balance, not artwork.

## Historical October implementation

Joel requested immediate implementation and direct merge with no tests after announcing the visual release. Published `0.9.1+snapshot.dev.91` preserves the complete dev.90 performance update and Frontier repairs.

- Hero Paladin and Mage: use their current authored procedural bodies, including associated face/hair/armor, height and occlusion silhouette. Crowned versions already use procedural designs.
- Companion Soldier: use its procedural body across tiers.
- Hero Ranger and companion Archer: keep their existing raster sprites, as explicitly clarified by Joel.
- Goblin slinger: hostile ranged Goblin variants use half-lidded side-looking eyes, unequal brows and a small one-sided smirk. The cheerful round-eyed smile/blush is removed from this expression. Shared procedural variants inherit it. The protected melee raster and companion Archer are unchanged.

The selection is made in the existing sprite-definition resolver so body, label height and silhouette use the same policy. Stable catalog keys, registered images, attached clips and original sources remain available for rollback. The resolver change does not modify simulation, saves, combat geometry, animation timing or the recent performance fixes.

Per-design handoffs record this later owner decision without inventing appearance approval of an unseen revision. No raster images were generated or edited. One build generated dev.91 version/cache files and completed its existing packaging/syntax step; source formatting parsed the final edits. No tests, browser review, full-game checks or CI were run. A one-time packaging-only publisher deploys the owner-authorized update; normal release wiring is restored afterward.

**Published:** [PR #325](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/325) merged as `58714cf407de9397ebb8ba0343a4ded508865d75`. Packaging-only [run 39373388652](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/39373388652) succeeded. Exact public version, engine, runtime, renderer, sprite resolver, visuals and service worker match the prepared source. Normal release wiring is restored and the temporary publisher removed in closeout. [Publication receipt](evidence/CHARACTER_DEV91_PUBLICATION_20261020.json). No tests or browser checks ran.
