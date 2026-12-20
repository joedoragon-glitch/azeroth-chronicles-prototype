# Game Menu Usability Overhaul — implemented history and current sound-panel reference (Steps 3–7)

> **Current status:** Steps 3–7 merged in [PR #415](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/415) at `173ffb88`. The older working-branch, review and merge instructions below are historical. [PR #929](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/929) superseded the earlier sound menu with five compact native sliders and a native labeled mute checkbox. It merged code-only at `1d2b4d61` and was published with #927 in dev.298 ([Pages #49455243736](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49455243736)). The separate #930 dev.297 packaging draft is closed unmerged. The later #928 audio default (35% music for fresh/missing preferences) published in dev.302; the sound UI itself does not alter saved audio values. No further review/merge or menu redesign is required for these completed releases. Physical-device and accessibility acceptance remain distinct.

**Historical working branch:** `game-menu-overhaul-steps3-7`  
**Original review plan (completed):** One draft PR for Steps 3–7; historical approval and integration gates below do not reopen #415 or #929.  
**Starting point:** `main` after Step 1 PR #413 and Step 2 PR #414, `b6a7a7c3517db02de2fefeb1445d9a78d56d2d58`.  
**Plan:** Project source `AZEROTH_CHRONICLES_MENU_AUDIT_2026-10-23.md` (the seven-step menu audit).

## Completed milestones

- Step 1: Shared Menu Foundation — merged separately as PR #413.
- Step 2: Unified Screen & Performance — merged separately as PR #414.
- **Step 3: Music & Sound — implemented on this project branch, awaiting owner review.**
  - One `Music and sound` dialog now contains a persistent master mute switch and five continuously adjustable sliders: Master, Music, Ambience, Effects, and Interface.
  - Volume sliders show 0–100% and use the existing `audio.setSettings` API with 0–1 levels, retaining live gain updates, channel independence, existing mixing profiles, and existing `persistProfile()` storage semantics.
  - Muting does not reset any channel; reopening the dialog displays saved values. Audio is not changed in the campaign snapshot.
  - No separate Quieter/Louder pages, so no extra Back trips.
  - Uses existing shared menu controls; percentage suffix and descriptive assistive label added to the generic slider primitive.
  - Preserves English/Spanish translations, existing settings defaults, and navigation to Game & Settings.
  - The old sound-menu navigation assertion in the shared foundation test now exercises the unchanged Controls → Touch and mouse options flow.

- **Step 4: Controls — implemented on this continuing project branch; awaiting owner review.**
  - Put editable sections first in the Controls hub while leaving Movement and menus, Skills and targeting, and Companion commands references accessible.
  - Replace the long flat keyboard list with three manageable binding groups (Movement/menu, Skills/combat, Companion/utility); all native action IDs remain included exactly once, with optional legacy Mana Recovery retained only when active.
  - Keep all original right-handed, classic and left-handed presets, their explicit confirmation, default restoration and key-conflict rejection.
  - Keep the selected binding when returning from key capture, even though its displayed key changes; parent category, scroll position and Back navigation are preserved.
  - Change the existing single Touch & mouse page to a labelled phone-layout dropdown plus inline touch-to-move and mouse-to-move switches; the original `input.select` persistence and device layout updates remain authoritative.
  - English/Spanish headings and descriptions are translated; no default bindings or game mechanics change.

- **Step 5: Barracks — implemented on this continuing project branch; review candidate.**
  - Basic and Full Barracks now offer the same four primary service choices and order: Company, Recovery, Training, Operations. Existing optional tonic and peaceful-world final Rest remain on the root; only Basic retains its native gated Full upgrade.
  - Full's former flat recovery/treatment/death point, Expedition training, specialist and skill-journal actions are available through the same respective Recovery and Training branches Basic already used. No pricing, combat, rank, saved data, or repair/recruitment policy changed.
  - Full-only Resource expeditions moves into Operations, alongside local quests and gathering; expedition eligibility, worker selection and mission state remain native.
  - Full's duplicate Recovery option inside Company is removed because Full now offers the same first-level Recovery category as Basic. All companion/roster/pet/recruitment services remain in Company.
  - Completed versus under-construction Barracks remains a separate UI path; unchanged construction/assignment rules and native upgrade gating.
  - Focused tests: `tests/menu-priorities.test.cjs` reconciles the formerly stale Full-flat/Basic-flat expectation to the actual native grouped design; `tests/companion-onboarding-ui.test.cjs` covers actual bilingual Basic-to-Full interaction and remote expeditions.

- **Step 6: Character & services — implemented on this continuing project branch; focused review candidate.**
  - Character still owns permanent naming, Inventory & support, Skill journal and Talents; the Inventory destination now explicitly describes its contents.
  - Inventory displays **Ranger support and Preparation Tonics** as structured, read-only sections immediately. The former two separate informational-only pages are removed. Real Equipment actions retain their own screen for safe weapon selection, reforges, and stored legacy gear.
  - The existing Equipment overview and action callbacks are unchanged; no equipment or tonic is purchased simply by inspecting Inventory.
  - Smith service rows are organized **Equipment upgrades → Reforging → Appearance**, with **Expedition support** displayed only where the original smith exposes it. Weapon/armor prices, owned/surpassed states, reforge gates, cosmetics and training handlers are unchanged.
  - Alchemist offerings are grouped **Preparation Tonics → Ranger support → Training and resets**, preserving native paid actions, existing disabled states, companion vitality costs and discipline reset rules. Non-alchemist suppliers still perform their ordinary cargo and support duties, without new screens.
  - English/Spanish section labels and the Inventory path are maintained. The existing `game-menu-ui.test.cjs` now tests inline Ranger/tonic information; a new `character-services-ui.test.cjs` exercises bilingual merchant groups and availability without purchases.
  - No new settings, game engine/economy logic, v4 save data, renderer choices, or sound behavior.

- **Step 7: Maps, quests and remaining menus — implemented and separately source-audited; awaiting integrated project review.**
  - The same native map destinations appear once each under four bilingual groups: Towns and camps, Travel routes, Dungeon entrances, Places and threats. Places retain nearest-first order within each group.
  - Interactive selection is indexed using only real action buttons, excluding headings. Picked location highlighting and accessible state reflect the current choice.
  - **No** route solver, canvas pointer hit test, Navigate execution, Clear waypoint, quest progression, announcement, transport, dungeon camp, save or renderer logic was rewritten.
  - New English/Spanish `tests/menu-map-quest-ui.test.cjs` checks group/list integrity, canvas selection, Navigate transition, quest and announcement Back paths, and state preservation. Existing `game-menu-ui` guards keep quest selection and Clear waypoint covered.
  - A **separate read-only Step 7 audit** is recorded in `docs/MENU_STEP7_AUDIT_20261023.md` with source findings, focused evidence and device/accessibility limits.
  - **Owner's distinct post-menu concern:** the underlying route solver, clickable map, Navigate and Clear waypoint may be buggy/suboptimal. These are *not* considered fixed by Step 7 and are explicitly deferred to a new-chat audit in `docs/MAP_WAYFINDING_FOLLOWUP.md`.

## Historical integrated review and owner-approved release plan (completed)

All seven feature milestones have been implemented (Steps 1–2 published in PRs #413–414; Steps 3–7 isolated together in this draft PR #415). Review the complete Steps 3–7 diff and reconcile concurrent main changes before any merge or deployment. Run focused integration checks and a publishable-build check; request permission first for full-game/device test matrices. Merge/release only with explicit owner approval.

**After closing the menu project:** Start the separate map routing and waypoint reliability audit in a new chat, using the documented follow-up contract.

Each milestone gets its own focused commits, applicable regression tests, explicit source notes, and review. All work continues **on this same branch and PR**, not fresh branches or PRs. The project branch is the source for the next milestone; do not reset to old main between steps.

## Step 7 validation and independent audit gates

- Only map list grouping and menu selection presentation were changed; the native pathfinding, map pointer mapping, Navigate and Clear waypoint behaviors remain untouched for a separate audit.
- Map list covers all returned destinations exactly once; sections are not navigable options; chosen rows and the sticky Navigate state follow the same destination.
- Bilingual quest journal/side/completed/announcements traversal and campaign progression guards remain intact. Paid travel/dungeon camp/recovery routes were not modified.
- Verify `tests/menu-map-quest-ui.test.cjs`, existing relevant menu regressions, changed-source syntax and reproducible build with the repository's focused-only PR CI. No broad game/device/graphics tests without separate owner approval.
- Read and sign off `docs/MENU_STEP7_AUDIT_20261023.md`. Underlying routing and waypoints receive the separate audit defined in `docs/MAP_WAYFINDING_FOLLOWUP.md`.
- No merge, deployment or version change on the draft branch until the owner approves the full project.

## Step 6 validation gates

- Character and Inventory menu routing, read-only Ranger support and tonic summaries, all Equipment actions still present and safe.
- Smith's existing prices, owned/locked reforge states, naming and optional expedition inheritance services remain visible on one labelled service screen.
- Alchemist's tonic purchase, Ranger field support, vitality training and paid talent reset actions retain original native availability checks and refresh handlers.
- Bilingual production-shell navigation in `tests/game-menu-ui.test.cjs` and merchant/price guard tests in `tests/character-services-ui.test.cjs`.
- Focused-only PR validation and reproducible build verification; no full-game, browser/device matrix or unapproved performance work. Device-specific layout and interactive merchant audio remain unverified.
- This is an incremental draft-project milestone. Do not merge or publish until Step 7 is complete and final owner review is given.

## Step 5 validation gates

- Same native category order, both Barracks types, no service disappearance or duplicate Company recovery.
- Recovery care/treatment and death-point/5% Full vs 15% Basic presentation retained; Succession removes ordinary death-point option.
- Full Operations retains resource expeditions; Basic Operations retains quests/gathering only, including Expedition 2 gathering prerequisite.
- Basic upgrade still requires Expedition 4, appropriate labor and crowns; optional tonic and final Rest still follow native state.
- Bilingual production-shell path checked in updated `companion-onboarding-ui`; domain call/navigation regression checked in updated `menu-priorities`. Use the repository's scoped PR validation and publishable-build check only.
- No broad/full CI, hardware-device or browser matrix without explicit owner approval; no merge, deployment, or version change.

## Step 4 validation gates

- `tests/game-menu-ui.test.cjs`: all keyboard bindings appear in exactly one section, existing preset confirmations/gates and bindings remain intact, safe rebind and restore round-trip, phone-layout selection, both touch/mouse toggles, bilingual navigation and saved preferences.
- `tests/menu-foundation-ui.test.cjs`: keyboard category Back, restored selected item, and scroll preservation.
- `tests/app.test.cjs`: unchanged app integrations and touch input primitives.
- Focused-only PR checks and reproducible build verification, not broad gameplay or browser/phone matrices.

No claim of physical-device, real-keyboard/browser-focus or screen-reader certification is made by the production-shell mock tests.

## 14 December 2026 — owner-approved sound panel refinement

The former Step 3 button-switch and explanatory copy are historical, superseded by the merged and published owner-approved sound-settings view from #929. The Music and sound dialog contains five native range controls with aligned labels/percentages, then a native labeled mute checkbox. No introductory copy, separate volume heading, or button-sized mute explanation. Wide logical viewports use two columns and three rows; small widths preserve one-column scrolling. The checkbox label is a full-size tap target and native keyboard interaction is preserved. All five sliders remain adjustable while muted.

The #929 UI-only change did not alter audio defaults, recordings, gains, mixer behavior, saves or other menu layouts. Use profile persistence, not campaign serialization. Its bilingual production-shell, Chromium/WebKit menu, focused/PWA and Pixi acceptance passed (#49448994518, #49448994590, #49448994521, #49448994508); code-only merge and later dev.298 publication are complete. The separate #928 default-mix release is now published in dev.302. Native hardware and subjective aesthetics remain distinct from browser emulation; no further #929-specific acceptance is ordered.

## Step 3 validation gates

- `tests/game-menu-ui.test.cjs`: actual bilingual production-shell traversal, five independent sliders, 0/100/37% adjustments and readouts, immediate persistence, mute preserving levels, reopening, sound window staying open, and unchanged campaign state.
- `tests/menu-foundation-ui.test.cjs`: selected control and scroll restoration on still-nested Controls screens.
- `tests/app.test.cjs`: direct app input and integration contracts.
- Focused-only PR checks and reproducible build check, **not** full-game suites or broad desktop/mobile Chromium/WebKit matrices without separate owner authorization.

Hardware audio audition, physical touch comfort and screen reader behavior remain unverified until explicitly checked. No unverified loudness improvement is claimed.

## Historical implementation restrictions (not a new work order)

No changes to gameplay, NPCs, economy, input bindings, camera, frame-rate/adaptive-skip behavior, Canvas/PixiJS trial, graphics or sound mix implementation, campaign save format, service-worker files, or version metadata. No independent merge, deployment, or release in Steps 3–6. Run the final focused integrated checks before proposing the single concluding merge for Steps 3–7.
