# Sprite restart and end-of-day handoff — 20 October 2026

**Historical 20 October 2026 closeout:** dev.118 was the live game at that checkpoint. This is not today's release status; see [Development state](DEVELOPMENT_STATE.md) and exact deployment receipts. Later explicitly approved artwork overrides earlier selection instructions. The owner-approved regular and Emperor Paladin procedural designs from [#923](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/923) were published in dev.295 ([exact-main Pages #49428690777](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49428690777)); retain the current native production gallery and other class artwork. The older dev.118 and subsequent candidate references below are historical, not new art requests.

## December 2026 Ranger reference

[PR #931](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/931) contains the owner-approved regular Frontier Ranger Canvas prototype 04 and the owner-authorized crowned reconciliation. Both use the same procedural anatomy; the crowned version adds a circlet, purple mantle, gold detail and clasp. Use `npm run sprite:ranger-gallery` for current source renders of both forms; original raster remains registered for recovery. Do not use old crowned or raster references as current canon. No companion Archer or hawk artwork changes are authorized. [PR #932](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/932) is the independently published dev.300 Hawk suppression balance. #931 merged at `426cf216`; exact-head focused/PWA/menu/scene passed, desktop manual software-Pixi switch acceptance remains incomplete; owner-authorized dev.301 publication verified in [dev.301 Pages #49509906317](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49509906317) at `0d2568f6`; preserved in dev.302.

## December 2026 Paladin reference

The owner-approved Scandinavian Paladin and Emperor Paladin are the current procedural designs in PR #923. `npm run sprite:paladin-gallery` generates both current forms at native and enlarged sizes, and `npm run sprite:asset -- hero:paladin` routes to the current design overlay. New-game selection draws the same uncrowned Paladin from `PrototypeVisuals.draw`. Historical galleries and retained raster/idle art remain unchanged, not current substitutes.

## December 2026 Rogue reference

The approved Rogue/Pícara design is now catalog 297 KEEP PROCEDURAL (both normal and crowned). Run `npm run sprite:rogue-gallery` to render the current actual drawing code at native and enlarged scales. `npm run sprite:asset -- hero:rogue` identifies both current procedural forms. Do not relabel the frozen dev.116 gallery or use an AI reference as a rendered game sprite.

## Resume without reconstructing the conversation

Read this guide, [current state](DEVELOPMENT_STATE.md), [the workflow](DESIGN_TO_SPRITE_WORKFLOW.md), and the requested design's `currentHandoff`. Run `npm run sprite:asset -- "<exact key or name>"`; `currentDesign` now reports the production resolver's actual representation, latest design instructions and hashed handoff paths. `sprite:request` carries the same decisions into its prompt and immutable request checkpoint, alongside a freshly rendered procedural reference and twelve native context captures. Requests remain planning evidence, not image acceptance.

The machine-readable overlay is [current-design-decisions.json](../tools/sprites/current-design-decisions.json). It supplements the existing catalog, specifications and registry; it does not create another approval registry. Later explicit owner corrections override conflicting old catalog prose. Old originals, approvals, references and release receipts remain historical evidence. Do not treat an older `Current body`/`Current active image` label as a fresh reference.

## Revision-first order

| Existing assets | Runtime now | Next sprite task when requested |
| --- | --- | --- |
| Paladin, Mage, all Soldier tiers | Procedural | Rebuild/revise from current identities; retained old raster is comparison/rollback. Include Paladin idle frames if restoring raster presentation. |
| Greenwood cottage | Procedural | Translate the selected procedural cottage, rather than reproducing the rejected raster composition. |
| #09 wildflowers, #14 cattails, #19 alpine scrub, #21 heather, #23 mint workbench, #24 ore sorting bay, #25 caravan loading bay | Procedural | Review/revise these seven existing registrations against the selected procedural designs before new scenery jobs. |
| Hero Ranger | Procedural regular Frontier Ranger (owner approved 14 December 2026; published dev.301) | `npm run sprite:ranger-gallery` renders exact current source; old raster retained for rollback. Crowned variant shares the same body, with royal trim and headpiece. |
| Companion Archer | Raster, explicitly retained | Preserve owner choice. Any replacement requires a scoped request and current comparison. |
| Other 20 registrations (including melee Goblin) | Raster | Review existing work; no blanket procedural switch or regeneration is approved. |

There are **33 retained base registrations: 11 use procedural rendering and 22 use raster rendering**. There are zero registered variant banks and two retained two-frame idle clips (Paladin and Goblin). Paladin's clip is retained but not selected. Bosses, pets, most NPCs and most structures remain procedural and must not be mistaken for missing generated assets.

The 37-card comparison gallery is a **frozen dev.116 baseline**, preserved on [review/sprites-vs-procedural-dev116](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/tree/review/sprites-vs-procedural-dev116/tools/visual-review/sprite-procedural-review-dev116). Its LIVE labels predate dev.117. The cottage comparison is preserved on [review/greenwood-cottage-comparison](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/tree/review/greenwood-cottage-comparison/tools/visual-review/greenwood-cottage-comparison). Keep these references immutable. Capture fresh native scenes from current source for a new candidate; do not relabel old contact sheets.

## Accepted details that must survive translation

| Identity / family | Current design and authoritative record |
| --- | --- |
| Mage, regular/crowned | Silver twin front braids C, violet bows, existing hat/crown/scarf, shaped visible lips; Moon setting staff A. [Hair](MAGE_HAIR_QUICKFIX_20261020.md), [bows](BOWS_LIPSTICK_20261020.md), [staff/lips](APPROVED_LIPS_STAFFS_20261020.md). Side ponytail is superseded. |
| Female specialists and Veyra | Single shaped upper/lower lips following original expressions; Lyss keeps her half-smile. Broad pink stripe and doubled mouths rejected. Mira uses Amber ring staff C (dictated “ember ring”). Original arms, hands, grips and staff axis remain. |
| Marshal Veyra, normal/TRUE | Approved ivory/gold parade armor, blonde crop, almond blue eyes, shaped lips, compact armored arm/inward spear, continuous violet skirt with short plates above it; existing TRUE crown/halo. [Dev.111](VEYRA_IVORY_20261020.md). Earlier options and stretched-arm correction are historical. No approval remains pending. |
| Little Marshal, Treasurer, Ash Cadet | Little Marshal follows current Veyra at pet proportions. Treasurer carries exact Treasury hammer and now a tied silver-Crown money bag; Cadet carries exact governor axe, at existing grips with unchanged arms. [Dev.115](PET_VISUAL_IDENTITY_20261020.md). |
| Goblins and military loadouts | Accepted melee Goblin raster/idle differs from sly procedural ranged slinger. Soldiers, officers, captains, mounted direwolf riders and TRUE bosses retain current distinct equipment/silhouettes. Do not collapse them into one old generic sprite. |
| Frontier / Crown / shared structures | Current riverbanks, pools, grain silo, natural flowers and recovering trees; Crown heat raceways/foundry, orrery, rebuilt shared watchpost and improved entrances. Use [Frontier](FRONTIER_TOWN_RIVER_20261020.md) and [Crown](CROWN_COMPANIONS_20261020.md), current `visuals.js`/`world.js`, and native regional contexts. Old placement sheets are not current town plans. |
| All eleven pets | Preserve individual identities and readable boss-derived skill effects. [Parity](PET_PARITY_AUDIT_20261020.md), [roles](RANGED_PET_ROLES_20261020.md), [appearance](PET_VISUAL_IDENTITY_20261020.md). Pet source and older companion-pet handoffs point here. |

**Later owner correction:** The prior Treasurer coin-hand deferral is superseded by the explicitly requested [silver-Crown money bag](TREASURER_MONEYBAG_20261020.md), for pet and normal/TRUE boss. Further unselected gallery choices remain for later review. Co-op, broader independent playthrough/quality phases and unfinished old sprite batches are not resumed by this closeout. No new owner decision is needed to preserve or document the already accepted work.

## Technical safeguards

Use untouched original masters for edits/exports, never enlarged old runtime outputs. Keep stable IDs, immutable originals and rollback revisions. Preserve anchors, body proportions and combat geometry. Compare the actual candidate to current procedural canon at native 150% desktop/phone day/night; revise affected animation/variants together or explicitly omit stale clips. Procedural anatomy is an identity reference, not a demand for accidental polygon shapes. Never extend a character's arm to fit equipment.

The old 296-entry prompt inventory and held #217 batch are provenance, not an automatic production queue. New work resumes from the owner's actual requested scope. If a current reference/contract/decision changed, capture a new request; unrelated source edits do not invalidate existing art automatically. Request identity includes decision and handoff hashes while candidate canon remains asset-scoped. Historical image approvals do not become acceptance of an unseen replacement.

## Closeout audit

Confirmed the dev.117 publication receipt (32 exact live files), followed by the [dev.118 money bag correction](TREASURER_MONEYBAG_20261020.md) (eight exact relevant live files), restored normal workflow and removed temporary publisher. Checked current source selection against all 33 registered contracts, per-design paths and current decisions; preserved source/master/manifest/runtime bytes. Reconciled stale README/release/status/index entry points, historical production-journal boundaries and 86 affected design handoffs. Focused continuity and full sprite-pipeline suites pass, along with registry, provenance, local-link and changed-source formatting checks. Scoped tooling checks and request capture results are recorded in [the audit receipt](evidence/SPRITE_CONTINUITY_CLOSEOUT_20261020.json). No runtime version bump or deployment is needed for this developer-only change.
