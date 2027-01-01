# v0.9.2 area-of-effect geometry

## Standard boss and captain cones · dev.430

The first attack of `thorn`, `crypt`, `mire`, `archive`, `ridge`, `warlord`, `abyss` and `darklord` uses 350 units in both forms. The existing 25-unit selection allowance does not extend the hit. A target at 320 on the centerline is exposed, while one at 400 is clear. All five captain cones share this reach, including the full circle of Bad Deal and the lingering vapor of Ensiling. Ensiling gives one standard gold warning during its one-second cast. The 350-unit circle covers the entire danger area, with a stronger tint toward the immediate strike. Ranged companions respond to the same circle. The four-second floor ticks behind the caster as well. The Dark Lord’s sector stays at 386.4.

Warnings, companion danger estimates, collision and impact animation use the cast radius. The material arc reaches the clipped rim during impact, with radial fractures for the slam. Weapon size, windup, angle, damage and recovery are unchanged.

### Warning response and formation recovery

Archers and ranged pets, including critically wounded ones, react after 600 ms of each warning. They may continue ordinary actions and retreat for independent reasons before then. Each new cast starts its own clock. A preparation ending within 600 ms gives no time for a response.

- For visible enemy skill warnings, try the nearest clear exit. The renderer and ranged steering share `warningFootprints` for cones, sectors, circles, multiple patches, lines, charge paths, volleys and canisters. Only visibly selected checkerboard cells count, with each beat timed independently. Check overlapping warnings and terrain before moving. No attack range changes beyond the standard cone adjustment.
- Seek the visible gaps in Closure and Cordon. A change in the Cordon opening has its own warning delay. Ordinary solid rings provoke no evasive movement. Charmed ranged units with a ready native ward maneuver can use it against a legal target before a damaging wave. After actual HP loss, capable ranged healers may attempt their own Heal, respecting the hero exception and queued requests. No new defensive skill or immunity is granted. The slow-only wave never triggers healing.
- For any enemy showing an anonymous preparation bar, increase distance from the nearest preparing enemy until 400 units away or the cast ends. Do not infer the attack, angle, target or radius. No companion, including a wounded melee unit, receives hidden footprints in survival planning. The new precautionary movement applies only to ranged companions.
- Evasion may break formation, including during Recall and critical follow. Work pauses without losing the assignment. Existing holds, forced movement, control effects and committed charges still take precedence. A free ranged companion can keep firing subject to normal restrictions.
- After the attack, check the current formation point and the next movement step for danger. If displaced beyond the 320-unit support distance, close the gap when safe. Resume ordinary positioning within support range. A new warning can interrupt the return. This temporary exception never extends offensive pursuit.

Movement uses the ordinary 255 units/s base plus the existing Shared Training share of movement talents and passive speed, with normal buffs and terrain modifiers. Tactical retreat and local critical withdrawal share that base. Long-distance catch-up tiers remain unchanged. See `tests/boss-cone-350.test.cjs`.

> **Combined-release integration note (PR #908, 16 November 2026, subsequently merged and published):** Reconciled with projectile speed PR #899. Scornfang's already-authored 600-unit/s tracking volley retains its pre-normalization actual **1.68-second** life (PR #899 authored 1.4 seconds, formerly scaled ×1.2 at runtime). The earlier pre-#899 source used 400-speed shots and an effective 2.52-second life. Do not restore that obsolete lifetime when combining these PRs; verify the effective flight budget and warning semantics in exact integrated CI. This note is integration evidence, not a change to #902's standalone historical checkpoint.

**Published.** Stages 1–2 shipped through #908. [#914](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/914) combined the specialized work with #910 and #911 and shipped in [dev.324](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/51221061007). Earlier holds and draft baselines do not reopen that work. [#896](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/896) owns the broader audit.

**22 December 2026 · #914.** The integration base was dev.323 at ac571d98, including #965 and #957. Directional volleys stay straight even from forts. Preserve warning reach as speed changes. Any future exception needs individual monster review. Keep aimed arcs separate and check occupants only at landing. #975 is canceled.

## Owner-approved outcome

Use **one definitive effective area value** for each combat attack, shared by hit detection, attack selection and warning/effect presentation. Retire nested historical global bonuses without changing the attack's resulting footprint, timing, damage, class identity, save compatibility or available counterplay. *Do not normalize all hostile mechanics blindly:* specialized Cindermaw/Dreadmaw court mechanics, night enemies, Rogue tactics and player/companion/pet abilities have different geometry owners.

## Historical input and precise first-slice migration

Merged [PR #136](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/136) supplied the old 1.15 boss-area multiplier; merged [PR #335](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/335) later supplied another 1.20 global hostile-special reach modifier. Conventional boss footprints therefore used `1.15 × 1.20 = 1.38`. Previously exported `R.bossCadence.areaRangeMultiplier` is removed from combat consumers and replaced by the explicit `R.bossAreaGeometry` values below, all in world units:

| Conventional footprint | Old derivation | Effective definition | Consumer |
| --- | --- | --- | --- |
| Boss cone | Originally 165 × 1.38 | 350 | Replaces 227.7 for standard boss cones in dev.430 |
| Boss sector | 280 × 1.38 | 386.4 | Cast geometry and selection |
| Boss first circle | 90 × 1.38 | 124.2 | Ground warning and hits |
| Boss other circle | 115 × 1.38 | 158.7 | Ground warning and hits |
| Initial boss ring placeholder | 105 × 1.38 | 144.9 | Cast state, not ring travel |
| Standard multi-circle patch | 75 × 1.38 | 103.5 | Warning and damage pads |
| Captain doubled patch | 75 × 1.38 × 2 | 207 | Frontier Violation Marker |
| Conventional ring lifetime | 1.6 × 1.38 | 2.208 s | Actual hazards and warning calculation |
| TRUE Abyss delayed blast | 90 × 1.38 | 124.2 | Extra warned impact |
| Captain cone fallback | 145 × 1.38 | 350 | Missing authored radius only |
| Captain other fallback | 85 × 1.38 | 117.3 | Missing authored radius only |
| Boss special activation | 600 × 1.20 | 720 | Acquisition/eligible attacks |

**Important:** The `720` targeting/acquisition band is **not** a universal damage radius. An expanding ring travels `180 × 2.208 = 397.44` to its centerline; its band adds its independent 25-unit half-width. The initial placeholder is not the effective travel distance.

All authored *captain* `specialRange` and `radius` fields in `roomCaptains` now express their actual effective sizes without per-cast runtime multiplication. Known values:

| Captain | Effective activation | Cast radii and notes |
| --- | ---: | --- |
| Scornfang | 672 | Encapsulation 144; Dust Entrainment cone 350; Hot Zone source spacing radius 88.32, individual multi-circle patches 103.5; tracking volley duration **1.68 s** in combined #899/#902 source (historical original 2.52 s) |
| Direjaw | 588 | Sand Boil cone 350; Mud Pumping source spacing 121.44, individual pads 103.5 |
| Crag Tyrant | 642 | Margin Call source spacing 118.68, individual pads 103.5; Bad Deal full-circle 350 |
| Dreadmaw | 654 | Subsoiling 78; Transhumance charge 66.24; Ensiling cone, vapor and floor 350; Closure nominal 204; Evapotranspiration 66; dedicated non-radius geometry (ring, orbit, separation and stages) still uses the established specialist rules |
| Cinder Warlord | 654 | Inspection Cleave 350; Violation Marker source 209.76 and two damage patches 207 each |

The `radius` field of a multi-pad captain move can control **spacing** while individual patches determine the actual struck area. Those are distinct authored dimensions and should not be conflated. Dreadmaw's special shape fields and Crown arena mechanics are deliberately not flattened by this first slice. The previous `fixedRadius` and `captainRadiusMultiplier` arithmetic is no longer used by the captain cast-radius owner; Frontier's actual doubled patch size is written directly as `patchRadius: 207`.

## Consistency and protected boundaries

- `boss-combat.js:buildBossAttack` commits a single attack geometry. `attackPatches` owns conventional multi-pad damage areas. `combat-visuals.js:warningShapes` consumes those same committed patches, with the ring warning reading the identical authored travel lifetime as the runtime hazard.
- `engine.js:startCaptainAttack` consumes the final profile radius for both cone eligibility and actual cast marks. Changes to the radius should not require matching edits to a hidden global scale.
- Boss/captain cooldowns, warning durations, damage coefficients, summon behavior, offensive eligibility, ring speeds, cap/phase identities, character positions, real terrain checks and PT-007 target-centered ground-AoE behavior stay unchanged. No `R.bossCadence.areaRangeMultiplier` reference remains in those conventional runtime owners.
- Stage 3 removes the last specialized runtime expansion. The historical 1.2 field remains for comparison only. No new multiplier applies to hero, companion, trap or enemy attacks.
- The old generic `tests/audit-regressions.test.cjs` had contradicted the merged #335 tuning and PT-007 ground-area decision. Expectations now check 720-unit activation, final boss radii, actual expanding ring lifetime and terrain-blocked directed attacks while allowing warned ordinary circles through unrelated line-of-sight obstructions.
- Floating-point baking can change the last insignificant binary precision bits of a radius (for example `75 × 1.38` versus literal `103.5`); that is **not an intended game-balance change**. Boundary geometry regression should use sensible tolerances.

## Wider audit boundaries and historical stage 1 evidence

This is **not yet the completed project-wide AoE audit.** Check focused suites for normal/TRUE bosses, five captains, special attacks, warning VFX, friendlies and saved-game behavior. Confirm current `main` changes and later branch conflicts before merge. Validate real damage at inside/outside edges, warning polygons, moving/locked targets, line-of-sight PT-007 differences, Cindermaw and Dreadmaw exceptions, screen scaling and Canvas/Pixi parity. No full campaign playthrough, physical device check or published build verification is implied.

If relevant original tests fail, retain failing receipts and distinguish an old bad expectation from a real regression. Follow-up candidates should change *one authored source at a time* and demonstrate equal effective values before any balance decisions.

## Stage 2 — authored night and Rogue effective radii, published through #908

Stage 2 removed the global 1.2 expansion of `nightEnemyCombat`, the 24 melee/ranged `rogueRingleaderSignatures`, and the 16 captain/boss `rogueSignatures`. There are **42 explicitly audited numeric `radius` properties** (two nighttime and forty elite signatures). Each final radius equals its historical authored radius multiplied by 1.2, with no changes to damage, warnings, cast durations, effect identities, rank scaling or target limits. Exact final radii are asserted independently in `tests/enemy-reach-regroup.test.cjs`.

- Night Wraith siphon radius **252**; Night Stalker impact radius **93.6**. Its different **432** special-approach distance is now named separately as `nightEnemyCombat.stalker.approachRange`.
- All 24 Ringleader signatures retain their exact separate melee/ranged radii. These are not replacements for ordinary mob attacks or the additional Skeleton skill/lore work in concurrent draft PR #900.
- Captain Rogue-signature radii: Scornfang **138**, Direjaw **150**, Crag Tyrant **144**, Dreadmaw **192**, Cinder Warlord **162**. Boss signature radii: Thorn **198**, Crypt **144**, Mire **174**, Archive **168**, Ridge **162**, Mine **234**, Warlord **186**, Abyss **246**, Citadel **180**, Cindermaw **1440**, Dark Lord **210**.
- `R.enemyRogueGeometry` now owns the existing Rogue acquisition distances (boss **600**, captain **528**, other **408**), fallback strike radii (boss **126**, captain **114**, other **96**), mounted rider dash radius **198**, and slab *warning* offsets **72/120**. Acquisition and impact sizes are deliberately not interchangeable. Native threat-selection and tactical windup consume this same named table, avoiding another formula duplication.
- **Remaining deliberate exception:** `tacticalResolveRogueMove` recalculates mobile slab endpoints with **60/100** offsets at release while its earlier warning uses **72/120**. This was already true before the normalization and is not silently changed as a no-balance migration. The mobile cast-bar presentation suppresses ground polygons for elites; examine actual range/hitboxes and intended mobile-cast rules before making any corrective behavior or VFX changes. Also check Cindermaw's intentionally unusually large **1440**-unit signature for legal cast behavior and player counterplay. These exceptions remain unverified pending targeted tests.

### Historical stage gates and CI disposition

First stage focused run [#43868222598](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/43868222598) finished **failure**. Of 39 selected suites, three reported failures: `tests/audit-regressions.test.cjs` (multiple cases, including historically stale initial boss fixtures and non-AoE assertions), `tests/enemy-vfx-events.test.cjs` (release assertion previously lacked a boss ID), and `tests/sprite-scope.test.cjs` (expected source SHA256 fingerprint drift from `rules.js` content changes). Numerous related focused checks passed (native per-family warnings, ring projection, Canvas draw purity, companion/Soldier/Archer skills, Rogue repertoire, v4 restore), but this run **is not an acceptance PASS**. The new stage commits include better fixture diagnostics and a real native boss for F02, without waiving other original failures. Once all source edits are complete, review the *final* source fingerprint against the same sprite scope, update the **current** evidence only (preserving history), run relevant suites and inspect all failures on the exact PR head.

The separate #900 Skeleton work is outside this change. Recheck overlapping files only when combining those branches.

## Stage 3 — specialized boss and Dreadmaw geometry in draft #914

The candidate preserves effective attack dimensions, projectile speeds, defenses, warning and recovery times. Companion evasion now uses the actual flight distance for each volley. The other two fixes concern [projectile contact and feedback](COMBAT_CONDITIONS_V09.md).

The final vestiges of `enemySpecialReachMultiplier: 1.2` in the boss runtime are represented directly by the following already-effective geometry (world units unless time noted):

| Attack/owner | Final authored area/geometry | Previous effective calculation |
| --- | --- | --- |
| Cindermaw cordon | initial radius **300**, final radius **186** | 250×1.2, 155×1.2 |
| Cindermaw seven seals | blast radius **64.8**, orbit **174** | 54×1.2, 145×1.2 |
| Cindermaw Equalisation | radius **81.6** | 68×1.2 |
| Cindermaw delegation finisher | radius **66** | 55×1.2 |
| Cindermaw Protection / Delegation defense | radii **320 / 360** | Explicit exceptions: **not** scaled |
| Dreadmaw fracture | orbit **84**, separation **90** | 70×1.2, 75×1.2 |
| Dreadmaw rush | leg length **204** | 170×1.2 |
| Dreadmaw closure | initial radius **204**, final radius **132**, final blast **102** | 170×1.2, 110×1.2, 85×1.2 |
| Dreadmaw selectable closure radii | **204, 174, 144, 120, 108** | Each previously multiplied ×1.2 |
| Dreadmaw steam | orbit **120**, separation **90** | 100×1.2, 75×1.2 |
| Crypt slow-only wave | lifetime **1.44 seconds** at existing 360-unit/s speed | 1.2×1.2 |
| Crypt Groundwork / Warlord barrage | pad radius **86.4** each | 72×1.2 |
| Warlord six-pad centers | X offsets **−264, 0, 264**; Y rows **−120, 150** | Earlier offsets scaled individually ×1.2 |
| Citadel nine-fragment canister | warned reach **432** | 360×1.2 |
| Crypt three-arrow volley | physical travel **780**, shared with warning | 260×2.5×1.2, equivalently 650×1.2 |

The Crypt volley’s physical **speed** remains owned by the approved #899 projectile-flight tuning; the shot *lifetime* is calculated as final travel `780 / authored speed`. No projectile should travel farther than its warned corridor from this normalization. The six Warlord pad centers and Crypt four-pad sizes flow through `attackPatches`, shared by damage and `warningShapes`. The pad metadata now applies only to the authored boss or captain family, guarding against a transferred radius leaking to unrelated attacks.

`expandedEnemyGeometry` and `expandedCaptains` are no longer needed by the game rule export after these final explicit values. The historic `balance.enemySpecialReachMultiplier` field may remain for old explanatory/tests provenance, but **gameplay is no longer intended to multiply by it at release or warning time**.

**Companion danger prediction.** The old shared 720-unit estimate was the boss activation distance. The Crypt volley now supplies 780 units and Scornfang’s tracking plan supplies 600 × 1.68 = 1,008 units. The shared `volleyReach` reader drives missile lifetime, warning length and the companion danger cone. A legacy Crypt warning without the new field falls back to the Crypt plan. The cone remains an avoidance estimate. Physical hits still require intersection with an individual missile before terrain.

New acceptance assertions extend the original `tests/v092-aoe-geometry-integration.test.cjs` (exact specialized values, native six-pad centers, multi-circle isolation, physical volley reach and warnings, Citadel nine lanes). Preserve the other dedicated Cindermaw/Dreadmaw/TRUE and Pixi/Canvas suites and review any failure instead of rewriting behavior to satisfy an invalid fixture. Passing source-level CI cannot replace physical-device or earned player progression acceptance.

**Known still-unverified AoE topics:** Mobile elite Rogue actor-bar versus damage footprint, release-relative slab marks (prior 72/120 warning offsets vs 60/100 impact offsets), very wide Cindermaw Broodscreen Roar, dynamic hazards and ticks, all four hero classes’ legal rank/cap and projectile shapes, Soldier/Archer, 11 pets and Charmed inheritance. These remain categorized under #896, not silently accepted by this structural change.
