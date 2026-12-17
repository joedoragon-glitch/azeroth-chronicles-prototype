# Adaptive Mobile HUD — Four-Phase Implementation Tracker

## 16 December 2026 — owner-directed HUD entry and contextual tutorial redesign (active draft scope)

The HUD/menu and contextual tutorial block below is the current approved design, **not yet implemented**. Millhaven's functional safety prerequisite is closed with owner-approved deferrals; the remaining town geometry and protection work is parked for the future regional visual pass. The October #519 record remains historical; its no-hiding Adaptive contract is not yet replaced by a new visibility design. The approved common menu entry and contextual instruction block applies to both Classic and Adaptive. Do not change the floating joystick or other HUD visibility policies without a further owner decision.

**Recovered checkpoint (16 December, 04:26 ET):** dev.304 runtime and documentation candidate `19fc3e5887d892215de2838b1db072458d3dedbc`, based on published dev.303 `4b2b8189`. [Focused validation and reproducible offline build #49763788474](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49763788474) and [Chromium PWA acceptance #49763788452](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49763788452) passed; publication job skipped. The earlier diagnostic/fingerprint and version-documentation failures are historical, not active failures. 54 selected local test files passed across runs/retries; this is not a full-suite or device certification. No gameplay or release changes in the documentation reconciliation. The earlier PR comments are dated investigation receipts superseded by the reproduction, correction and evidence below.

**Resume order (owner revision, 16 December):** keep the tested Millhaven correction; resume the agreed HUD/tutorial block after the normal current-source/CI check. All town layout-dependent reviews, including Reedport, Stonecross, Emberwatch and Crownwatch, belong to the separate deferred regional visual pass below. The survey is not a shape approval or regional implementation. Further adaptive visibility design remains owner-led. #943 and #927 are already integrated/published; #934 has resumed independently and must be reconciled before integrating overlapping combat code. Do not reopen their completed work, duplicate #936's broader documentation cleanup, or interpret their prior authorizations as permission to release #944.

### Owner contract

- On phone and desktop, the existing hero status panel (name/class, level, HP, crowns and existing applicable status information) is the single on-screen gameplay menu entrance. Tap/click the entire panel to open the existing Adventure menu. Remove the standalone Menu button from the visible HUD. Preserve Escape, other established bindings, native accessibility and normal menu/back behavior. No forced menu opening merely because the player reaches a tutorial milestone.
- First Barracks: the Captain's assignment initially teaches only leaving town and finding a clear, safe construction location. When actual readiness is confirmed at a suitable safe plot (prefer outside town, but allow legitimate near-town plots per the follow-up below), guide the player to the hero panel and highlight it. On opening Adventure, highlight the actual Establish Basic Barracks action. Existing placement/construction, free first cost, labor, reward, completion and subsequent Board/Codex/gather tutorials remain authoritative.
- Rogue: starts alone, meets Captain, earns a lawful Charmed companion through existing combat, returns to practice Recall with that living active companion, receives the existing Barracks briefing, then finds the safe plot and learns the menu. A fallen/resting or invalid Charm, a pet, or a previously captured but unavailable ally must not satisfy the worker requirement. Do not skip recovery/Charm or Recall steps or award a fake companion. Paladin/Mage/Ranger retain the existing starting-company route.
- First level-up: explain that a talent point is available, highlight the hero status panel as the regular route and highlight Talents in Adventure when opened. Also retain the direct tap/click on the level-up message as an alternative. Put Talents directly on the Adventure root, not only inside Character. No change to talent allocation, class growth or cost. Both routes open the same existing talent catalog. Do not force one route or make level-up wait for the Barracks quest; Rogue can level during her first Charm encounter.
- Teach subsequent menu features at the point of practical need, following existing earned tutorial events. This is a principle for future reconciliation, not authority to invent new tutorials or rewrite the rest of #868 in this block.

### 16 December follow-up — circular Millhaven protection and flexible Barracks siting

**Owner clarification (initial Millhaven decision, updated by the later town safety gate):** retain the current circular Millhaven candidate because Millhaven will undergo future visual/layout changes. This is not a universal circle-only rule; the owner subsequently allowed town-specific noncircular shapes where warranted. Public building footprints, entrances and walkable approaches take priority. The circle must adequately cover the Captain, Quest Board, Town Supplies and refuge (including its entrance); the well and scattered peripheral houses/workshops are not mandatory coverage targets. Keep immediate combat safety separate. Encourage southern/western field construction, but allow a valid plot in the eastern wooded outskirts or close to town, including a legitimately buildable plot within the broader settlement. Do not create a new prohibition on construction solely because the hero or plot is within the town/protection circle. The earlier outside-town wording is preferred tutorial direction, not a mandatory construction restriction; the tutorial must not strand a player who independently starts a valid Barracks or finds a suitable safe plot near town. Preserve class-specific and native labor/placement checks.

**Measured source geometry:** `greenwood-landscape.js::configure` sets the actual 3200-unit Vale town anchor to (650,600), replacing the old data-table (300,350). Authored positions from `greenwoodRedesignFinish`: Captain (810,730), 206.2 units; Board (780,470), 183.8; Supplies (400,710), 273.1; refuge structure/NPC (425,380), 314.7; refuge service point (460,480), 224.7; well (780,900), 327.0. Refuge cottage authored collision radius is 38. The old 160–185 core radii do not cover the key services.

**Implemented initial numeric configuration (engineering choice within owner direction; native focused checks passed; geographical/visual and owner acceptance pending):** centralize a Millhaven-specific, configurable core radius of **380 world units**, with related buffers preserving the existing distinctions. The core extent is x=270–1030, y=220–980; the refuge center plus its 38-unit collision radius is about 353 from the town anchor. This covers the required points with a margin. It does not promise coverage of every scattered house or visually defined town edge.

| Purpose | Existing | Millhaven candidate |
| --- | ---: | ---: |
| Engaged-target disengagement / related attacker and regroup checks | 160 | 380 |
| Passive hostile acquisition and certain reinforcement checks | 170 | 390 |
| Passive town healing/refuge recognition | 170 | 390 |
| Tactical hostile route segment exclusion | 185 | 405 |
| Initial elite emergence separation from main town | 220 | 440 |
| Initial enemy and local-site placement avoidance | 260 | 480 |
| Time-limited starting mercy distance | 300 | 520 |
| TRUE field spawn separation from main town | 320 | 540 |
| Ordinary pack relocation avoidance | 390 | 610 |

These values are owner-accepted in principle, and the first implementation candidate applies them to the identified geographical checks. Native evidence is recorded below. Owner acceptance remains pending. The initial candidate keeps the old relative offsets (+220 to Millhaven-specific thresholds), rather than inventing nine unrelated radii; re-evaluate spawn/relocation outcomes against authored geography before acceptance. Starting mercy is still the existing ten-second/provocation-sensitive behavior, not a permanent immunity. The 700-unit `refugeThreat()` live engaged-enemy check is independent of the geographic anchor and remains unchanged unless separate evidence requires adjustment. Do not imply that geographic target disengagement cancels existing projectiles, hazards, forced engagement, or all enemy movement; inspect these interactions and document remaining gaps rather than silently adding invulnerability or changing combat rules.

**Implementation/verification gates:** inspect all `D.towns`/mercy callsites in `engine.js`, `world.js` and related modules. Share a named town-policy radius lookup for the current region, with a region-specific override for Millhaven and original values elsewhere pending individual layout review. Distinguish acquisition/disengagement, tactical route checks, refuge/mercy, initial placement, local-site avoidance, elite/TRUE spawn and ordinary pack relocation. Do not modify minor-refuge distances, authored spawn anchors, encounter counts, existing enemy homes, pursuit bursts, save fields or settlement artwork by default. Check fallbacks and actual generated positions, including fresh and historical v4 saves; do not assume a spawn avoidance filter alone guarantees safe terrain. Reuse the native outside-town/safety checks for recommended tutorial timing, while permitting a real safe native plot in/near the town, including east. No automatic placement, reward, or forced travel. Validate actual walking/approach/disengagement at circle edges, key service access, healing, Recall and safe construction at representative south/west/east sites, Rogue earned Charm and post-brief worker readiness, and no unintended changes in other regions/interiors. Produce an actual engine/world-coordinate capture with protection rings and sample sites before calling the candidate accepted. The geographical candidate and strengthened patrol/combat regression are implemented and passed controlled native checks; see the evidence below. Remaining spawn fallback assessment, geographical service/approach review and owner acceptance are open. The later owner deferral below permits resuming the approved UI/tutorial block; residual geography is parked.

### Thornfang patrol acceptance — owner follow-up

Owner explicitly requests testing of the existing northern/behind-town patrol as the protection radius expands. The native eight-leg loop, private nine-point western woodland guide, physical travel, Mira escort and historical mid-leg save behavior must remain intact. Do not reroute Thornfang merely because a spawn buffer intersects his intended passive patrol. The existing full-circuit test recorded a historical clearance floor of 360; the candidate adds an explicit 390-unit acquisition-boundary check using the real observed path. The same regression now includes an additional native combat fixture from an actually observed, saved woodland-guide position: a lawful hit outside the expanded circle, retreat into the newly protected band while still inside the encounter leash, physical return, retained leg and Mira proximity. The named threshold table and authored civic service coordinates are asserted. Inspect actual minimum distance, all legs, captive gap, aggro outside town, disengagement on entry and restoration of patrol after combat. If the measured patrol overlaps the new boundary, determine whether actual gameplay is impaired before changing the intended route. Preserve first-encounter/passive leader authorization. See the town safety gate below for current native evidence.

### Town safety gate • 16 December 2026 • PR #944

Historical investigation gate: HUD/tutorial work was suspended while reproducing and correcting Millhaven. The later owner deferral below lifts this prerequisite for the approved HUD/tutorial block; further visibility design remains separate. The owner approved denying party offense while the hero shelters, denying attacks from sheltered allies and completing a town-triggered reset before re-engagement. Preserve healing, defensive support and valid ordinary roaming interruptions. Town-specific shapes are allowed where necessary. When choosing a boundary, public buildings used by the hero take priority. Include their ground footprints, entrances and walkable approaches. An interaction reachable from a sliver of safe ground is insufficient. Avoid extending protection across unrelated field encounters, military areas or player construction.

**Recovered behavior.** Legacy `src/game.js` 577–585, 649–653, 690–702 and 1391 blocked offensive powers and held attacks. Healing, mana, shield and haste remained available. `src/squad.js` 97–113 healed sheltered units and restricted autonomous acquisition and enemy targeting, with a separate explicit order path. Modern slots have different effects. The October 16 roaming decision in `DECISIONS.md` still applies to ordinary returns.

**Reproduction.** [Run 49756802919](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49756802919) on 58ca7a8 matched local observations. A protected Ranger launched a shot that missed. An outside Archer resolver hit reduced Thornfang from 1200 to 1190. The short reset finished immediately. The full circuit passed. The run failed solely on sprite evidence fingerprints for world and rules. Reviewed the spawn and threshold changes against 4b2b818 and regenerated the two current hashes only. No canon or art changed.

Extending the local baseline through a real pursuit and walking retreat yielded three accepted protected hits from one volley, then eventual full recovery. Immediate controlled re-entry interrupted the return at 1136 HP, leaving 1126. No sustained kill was established. Isolated native combat also allowed all four hero basics, Soldier, Archer, Thorn pet, Rogue-captured goblin AI, Wither and an in-flight Ranger volley to damage enemies while sheltered.

**Draft dev.304.** Millhaven alone denies offense throughout the healing and acquisition band (distance below 390). The original 380 disengagement core remains for ordinary encounters. Thornfang disengages when the hero shelters even if an outside ally is nearer. His existing runtime patrol receipt protects a town return until completion. Ordinary returns retain interruption. No new save fields. Ranger heal, haste and rally, Paladin shield and native healing remain. Mixed attacks including shield bash and Rogue Mending with Wither require combat outside. No new construction restriction.

Local checks in `tests/millhaven-party.test.cjs`, `tests/millhaven-town-boss-exploit.test.cjs` and `tests/greenwood-679-candidate.test.cjs` passed. Protected pressure yielded zero launches and hits. The real return restored 1200 HP, allowed a new fight and preserved the route. The eight-leg circuit's minimum distance was 457, maximum Mira gap 96. Controlled v4 restore, ordinary interruption, closer outside Archer, support, projectile and periodic controls passed. Synthetic combat fixtures moved outside town with their original separations, including a clear 350-unit Charmed pursuit lane. The opening helper earns the kill outside before restoring the caller's position. Distinguish native controlled cases from earned play and physical-device review. Other spawn fallbacks, browser review and owner acceptance remain open.

### Deferred workstream: Regional visual pass and town protection

**Owner disposition, 16 December 2026: GO with documented deferrals.** Close the current Millhaven functional gate for #944, retain the tested dev.304 380/390-unit protection and anti-exploit implementation unchanged, and resume the previously approved HUD/contextual tutorial scope. Do not extend the Millhaven policy or alter other towns now. All five towns' future protection geometry and layout-dependent details are deferred to a separate owner-led visual pass. The owner intends freedom to relocate houses, public services, roads, trees and other scenery, then reconsider interaction distances (including refuge access) and protection zones against the resulting layout. This supersedes earlier requirements to complete all regional reviews, new captures, spawn-fallback or broader geography checks before HUD work. A concrete material gameplay regression still warrants scoped triage; deferral is not a certification of the other towns' existing safety.

**Future-workstream entry point and evidence retrieval:**
- Original five-page **Town-safety-review.pdf**, generated in Work mode on 16 December 2026 at 04:10 ET, is retained in the ChatGPT Library under that exact filename (search filename in Library). It is a pre-deferral survey of three fresh Normal seeds, not final protection design or an in-game visual acceptance capture. Page 1 Millhaven; 2 Reedport; 3 Stonecross; 4 Emberwatch; 5 Crownwatch. Each shows existing/candidate radii, service anchors, sampled approaches and preliminary recommendations. Reopen the actual PDF during the visual pass; its coordinates are historical reference if layouts change.
- The native survey script [`tools/greenwood-layout/town-safety.cjs`](../tools/greenwood-layout/town-safety.cjs) and the numerical table below preserve a reproducible baseline. Re-run against the new layout only when needed. The Millhaven tests `tests/millhaven-party.test.cjs`, `tests/millhaven-town-boss-exploit.test.cjs` and `tests/greenwood-679-candidate.test.cjs` preserve the functional contract and actual patrol/controlled save evidence. Reuse the [Greenwood engineering audit](GREENWOOD_680_ENGINEERING_AUDIT.md), [regional masterplan](GREENWOOD_REDESIGN_MASTERPLAN_20261029.md), and [Coastal Marches record](COASTAL_MARCHES_DEV134.md) rather than restart historical investigations.
- After owner-led layout decisions, re-evaluate public building footprints, entrances, connected walkable approaches, transit, interaction distance, combat/healing/acquisition and spawn/route buffers, legal construction, patrols, ordinary vs sanctuary boss resets and historical v4 compatibility. Noncircular geometry remains permitted. Avoid unrelated military/field immunity. The existing recommendations below are preliminary, not approved geometry. No new visual implementation or release authorized by this handoff.

**Retained limits:** other towns still have the old protection thresholds and do not inherit Millhaven's offensive restriction; the preliminary survey shows undercoverage. Millhaven spawn-fallback rechecks, broader historical-position coverage, further captures and physical acceptance are deferred, not passed. Preserve and investigate concrete blockers if they emerge; no additional optimization ahead of the visual pass.

### Historical town survey • geometry only, no regional gameplay changes

Run `node tools/greenwood-layout/town-safety.cjs` for three deterministic fresh Normal worlds. Region selection is controlled. Values below are rounded distances from the live town anchor. Refuge columns separate the building from the service point. Other regions retain 160 disengagement, 170 acquisition/healing, 185 tactical avoidance, 220 elite, 260 initial, 320 TRUE and 390 pack relocation thresholds. None yet inherits the new Millhaven offense rule.

| Town and center | Supplies | Captain | Board | Refuge building | Entrance | Nearest live hostile at generation |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Millhaven (650,600) | 273 | 206 | 184 | 315 | 225 | 923 |
| Reedport (350,1100) | 143 | 424 | 441 | 220 | 0 | 479 |
| Stonecross (750,2180) | 120 | 213 | 242 | 150 | 150 | 497 |
| Emberwatch (450,500) | 282 | 163 | 128 | 333 | 0 | 453 |
| Crownwatch (350,600) | 430 | 559 | 292 | 255 | 0 | 925 |

The sampled routes to all four service points reached interaction range. Route success alone says nothing about continuous protection. Building ground envelopes in the Millhaven test derive from the crafted service footing and cottage base. Check each regional variation separately, including older placements and the local transport stop. The nearest hostile is a starting sample, not patrol clearance.

- **Reedport** needs separate northeast Captain and southeast Board approaches plus the northwest refuge. A 441 circle leaves only 38 units to the sampled Reed beast before margins. Check riverbanks and ferry access.
- **Stonecross** has reachable interaction overlap at all four services. Captain and Board anchors still sit outside, and the refuge has only ten units to spare. Check a compact east–west shape and the actual hall footprint before considering a larger circle.
- **Emberwatch** needs coverage toward the southwest refuge and eastern supplier. Include the Captain just beyond the core and test against the nearby guard.
- **Crownwatch** has all four public building anchors outside despite a central refuge interaction. Prioritize the public frontage along x=600 from y=550 to 1100 and its link to the square. Test the dragon platform separately and preserve Cindermaw, Vera and hostile streets. No capital-wide immunity is approved.

For the future visual pass only: before changing any region, verify its public footprint, roads, old saves, combat and healing boundaries, ordinary and boss resets, patrols, spawns, travel and escape routes. The owner permits noncircular boundaries. Each buffer needs its own purpose and clearance check.

### Reconciled source and concrete implementation requirements

Originally inspected default-branch dev.302 source and native engine/menu code on 16 December. The current draft is based on published dev.303, incorporating #943; recheck current source and #934 overlap before implementing the HUD block. Historical #519 introduced independent joystick/HUD preferences; #369 (dev.133) already made talent notices actionable; #393 (dev.154) introduced Barracks briefing/highlighting; #868 extended class-specific onboarding, Board and gathering. Reuse these implementations instead of rebuilding them.

1. **Menu ownership and layout:** `index.html` currently contains a separate native `#menu-button` and non-actionable `#hero-stats` inside `#hud`; both desktop and phone have dedicated CSS. In `app.js`, the current menu click handler routes title, succession, game-over and Adventure; the hero-stats handler merely stops propagation. Move the native, accessible activation contract onto the actual status panel (choose valid markup; its dynamic block contents need careful handling). Preserve status rendering, keyboard Enter/Space without gameplay input leakage, hit testing, safe areas, title/transition/focus restoration, and update-ready styling/accessible label. Do not leave an invisible live touch target where the old Menu was. Reconcile every `menu-button` selector in source, CSS, tests and tools, and the floating joystick exclusion list; retain a stable locator where sensible. The notice rail in app.js currently uses the old Menu rectangle, so recalculate against existing HUD/safe edges; ensure notifications, interaction, cancel navigation and update controls do not overlap. Do not alter game simulation, camera or renderer.
2. **Native tutorial authority:** `engine.js::tutorialStage()` already returns complete, construction, captain, charm, recall, brief-barracks or barracks using saved `quest-barracks` and actual living Charmed ownership. Independent early placement takes precedence, so a real early build must still advance without a forced tutorial. `party.js::briefCompanions/briefBarracks` own saved flags; `menus.js::companionBasics/barracksBasics` own class-specific dialogue and Recall. Preserve these states; change the Barracks briefing and matching localized quest/goal copy so they do not instruct opening the menu before reaching a valid location. Current root highlight depends only on barracksBriefed and no Barracks; refine the presentation gate to actual readiness without blocking normal independent access.
3. **Placement readiness:** `engine.js::build(anchor)` rejects dungeons, Recall labor hold and missing available labor. It searches an origin offset +130 x and six radii (85,145,205,275,355,440; 24 samples each), with blocked radius 50, road clearance >=175, NPC distance >105, building distance >170, prop radius+60 clearance and an actual route. Only then spends cost, creates building and assigns worker. Extract/reuse a side-effect-free placement/eligibility query (do not call build() as a probe; recallLaborBlocked() itself emits a message, so read its underlying state in the probe). Do not change search order/geometry, placement rules, costs or build acceptance. Tutorial prefers safe exploration outside the town boundary, using the updated regional policy and existing threat logic; a legitimate safe plot in or near town must remain usable and may trigger guidance. Do not make any protection shape a new build restriction. Identify those exact helpers before coding. Native `availableLabor()` filters living active Soldier/Archer roles, authenticated Charm if present, and no order; require an eligible authenticated Charmed worker for Rogue tutorial guidance. If Recall hold, combat, no worker, obstructed plot or insufficient funds prevents readiness, do not falsely announce a valid plot. Provide relevant recover/cancel/wait/move guidance as appropriate. Probe bounded/on meaningful position or state changes, not every animation frame; invalidate when readiness changes, recheck at activation. Preserve failure feedback and retry. Reuse existing highlight/notice system; don't create a second queue.
4. **Talent notice and tutorial:** `progression.js::xp` increments level and points, emits a level event, says a stale C/Discipline Training hint and emits a 5.5-second milestone with requiresTalentPoints + heroClass. `app.js` already validates spendable points, origin class, active notice, menu/challenge/campaign and creates a native notice-action button opening Talents. Preserve these guards and queue/lifetime rules; update first-level-up guidance, normal route and both languages. `openMain()` currently omits Talents (Character contains it); add direct action with existing callback/back route and contextual highlight while relevant, preserving existing keyboard shortcut and other legitimate entry routes. Use actual earned first level-up/available points and existing onboarding facts, not fabricated XP or a repeated tutorial on every level. Consider first talent guidance during combat, simultaneously pending Barracks or queued notices; warnings remain priority. Opening via either path satisfies the relevant instruction; spending points or reaching cap clears obsolete guidance. Avoid trapping users who spend points by another path. Existing v4 saves should not replay completed tutorials or be invalidated; if an optional learned fact is necessary, use the existing validated optional onboarding storage and migration policy, never a required schema bump. Inspect current NPE enablement and lesson persistence before deciding exact fact ownership.

### 17 December 2026 — resumed implementation checkpoint

Current main advanced from `4b2b8189` to `3b8bd03a` with independent regional graphics preparation and documentation changes; #944 was nine commits ahead and four behind before this edit. Exact head `a7c4a03` passed [focused/build #49776421622](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49776421622) and [Chromium PWA #49776421630](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49776421630); the older cancelled documentation run is superseded. Main's operating policy controls; #938 owns documentation consolidation, #946 owns deferred towns, #297 is retired. #934 remains independent at `f34cb8f` and overlaps engine, app, party, menus, progression and save work; reconcile before integration without importing unfinished balance. Preserve the new main app/Pixi preparation changes on integration.

**First native implementation slice (direct native test passed; official CI pending):** extract `findBarracksPlot(anchor)` from the exact existing build search; native `build()` delegates to it with unchanged ordering, geometry, feedback, spend and labor assignment. Add `tutorialBarracksReady()` as a read-only presentation gate for the earned Barracks stage, available native builder (authenticated Charm for Rogue), no Recall hold, no engaged nearby threat, living available hero, affordability and actual plot search. It is not a new construction restriction. No UI uses it yet; the shell must bound and invalidate calls before activating it, and avoid announcing readiness merely because briefing occurred. Extend existing native tutorial tests for shared plot parity, no saved-state/feedback side effects, all four classes, busy/fallen/resting labor, obstruction, threat and completed-stage guards; move isolated combat fixtures outside the expanded sanctuary while preserving target separation. These are controlled regression fixtures, not a real four-class playthrough. On 17 December, executed the exact tutorial regression at `1d9e8b4` in an isolated V8 CommonJS-compatible harness using the actual fetched campaign modules and a custom strict-assertion implementation: all 237 assertions passed, including all four classes, readiness, native plot parity, busy/fallen/resting workers, Recall, threats, blocked plots, v4 restoration and existing tutorial progression. The harness is not the official Node runner, full build, browser or earned-play acceptance. The subsequent graphics-only integration `2344fef` leaves those native sources and test unchanged. No Actions run was recorded for either head; combined-head official CI/build remains pending. Next: implement the actual hero panel interaction, bilingual contextual guidance and Talents access with browser evidence.

**Graphics preservation checkpoint:** #948 merged into main `3b8bd03a84364dbd83ff8d652cacdd36ab489e94`; its [exact-main focused and Pages run #49999520363](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49999520363) passed both jobs. Main and the draft share version dev.304; the draft is not the published build. At owner direction, carry the exact main blobs for `app.js`, `pixi-experimental.js`, both related ground-cache/Pixi tests, and the graphics preparation document into #944, after verifying that each branch file was unchanged from the common ancestor. Preserve the stable hero identity, live transforms, optional prewarm combat guards and reporting counters. Reconcile the generated service-worker fingerprints for these two source files and the earlier Barracks engine edit (the latter was missed in `1d9e8b4`). No new visual or combat redesign. This is a targeted source synchronization, not a full main merge; documentation consolidation remains independent. The previous Barracks commit has no recorded Actions run/check, and direct local checkout is unavailable. Recheck the new exact-head CI; do not infer a pass from #948 or earlier #944 evidence. No town work, merge, version bump or publication.

### Focused HUD/tutorial acceptance (all pending; town-safety evidence is separate)

- [ ] Current source and overlapping PR heads reconciled before implementation, notably concurrent combat/class/tutorial changes; preserve four playable classes and separate PR scope.
- [ ] Both desktop and forced-landscape phone (upright and physical landscape) actual panel tap/click and keyboard activation; native Escape, focus return, title, succession/game-over, update ready, safe insets, no phantom world click or old hitbox, both languages and both HUD styles.
- [ ] Actual four-class earned onboarding; no premature highlight while still in the briefing/civic area without a valid safe plot, on unsuitable plots, with active Recall hold or missing/busy worker; correct guidance on valid safe plot; invalidation/retry after moving or changing conditions; real first free placement and construction; preserve pre-brief independent construction and existing Board/gather progression. Rogue test must earn lawful Charm via actual combat and demonstrate fallen/resting/no-companion cases. Preserve old v4 and in-progress saves across reload.
- [ ] Actual first level-up through native XP, both menu and direct notification routes, including before Barracks and Rogue's first combat; English/Spanish copy, highlight and clear conditions, no repeat/forced pop-up, no stale action after spending, existing notice precedence and guards, existing back navigation. Verify keyboard activation and current talent button/shortcut independently; no unrelated UI removal.
- [ ] Focused tests: extend `tests/tutorial-quest-chain-v092.test.cjs`, `tests/companion-onboarding-ui.test.cjs`, `tests/recruitment-request.test.cjs`, `tests/tutorial-board-gather-ui-v092.test.cjs`, `tests/npe-onboarding.test.cjs` and existing notice/talent shell tests; update `tests/game-menu-ui.test.cjs`, `tests/hud-option-b.test.cjs`, `tests/adaptive-hud.test.cjs`, `tests/notification-refinement.test.cjs`, browser HUD/joystick/menu/notice fixtures where affected. Replace old separate Menu assertions with real status panel access, not weakened visibility or fake clicks. Map relevant tests to focused CI, run reproducible build, capture real phone/desktop browser evidence; inspect notification overlap and tutorial highlights. Do not run unrelated exhaustive suites by default.
- [ ] Record exact candidate SHA, source and focused test evidence; physical owner acceptance remains separate. Reconcile historic Barracks/Talent docs, decisions and current state for actual implementation, not in advance of it.

**Release gate:** dev.304 is a draft snapshot, not a release. No further version bump, merge or Pages/PWA publication without separate applicable owner authorization. Millhaven's runtime correction and focused checks are complete at the recorded checkpoint; regional geographical/acceptance work is explicitly deferred to the future visual pass. HUD/tutorial implementation remains open in #944. Keep the work in #944. Do not treat October's successful contrast-only HUD tests or the dev.304 town-safety/PWA checks as acceptance of the unimplemented HUD redesign.

---

## Historical October 2026 implementation record

Started: 27 October 2026. One continuing draft PR for all four phases.
Baseline: merged Option B mobile HUD; current main at branch creation: `740c4549cabb87455e0d9af8369e52a88cd06ad1`.
The 26 October read-only design specification is the working UX contract.

## Immutable rules

- Preserve the existing fixed joystick as default, with no engine movement/collision/AI/combat changes.
- Keep phone preferences separate from v4 campaign saves. Keep desktop unchanged.
- Never suppress usable learned skills, proactive targeting, Ranger support, recall, Interact, route cancellation or critical warnings.
- Preserve the approved HP dock, top-right Menu, skill coordinates, handedness layouts, and Canvas/Pixi renderer independence.
- This is a draft implementation branch. No merge or Pages deployment without separate owner approval.

## Phase 1 — Optional floating joystick (implemented; acceptance pending)

- [x] Separate `Fixed` (default) / `Floating` preference under Touch and mouse options.
- [x] English/Spanish control text and tolerant old-preference loading.
- [x] Restrict activation to a bottom-left touch zone, excluding actual visible button hitboxes.
- [x] Anchor the ring to the initial touch, add dead zone, reuse the existing `joy` vector.
- [x] Reuse pointer capture, document terminal-pointer cleanup and WebKit touch-identifier fallback.
- [x] No route cancellation until directional input crosses the dead zone in floating mode.
- [x] Fixed menu joystick and confirmation controls; hidden, noninteractive ring during ordinary floating play.
- [x] Focused unit and production-shell menu tests added; Chromium touch smoke added.
- [x] Existing mapped Phase 1 checks passed in focused CI; the standalone Chromium floating-gesture smoke passed in three viewports ([focused Phase 4 browser run](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40469096032)).
- [ ] Real iPhone/Android thumb testing (not certifiable by desktop-browser emulation).

## Phase 2 — Adaptive control visibility (implemented; device acceptance pending)

- [x] Independent `Classic` (default) / `Adaptive` preference under Touch and mouse options, bilingual and preserved in `azeroth-input-v1`.
- [x] Pure context classifier for concurrent low HP, combat pressure, selected target, charging/queue, tutorial recall, nearby interaction, route guidance and menus; a 2-second combat cooldown and 30%/35% HP hysteresis prevent flicker.
- [x] Apply only changed DOM context attributes during the existing 150ms HUD update on opted-in phones, with bounded proximity checks; no game engine, renderer or pathfinding changes.
- [x] Quiet safe-state backgrounds for idle learned actions, Recall, Target and eligible Squad doctrine without hiding buttons or changing touch geometry; charging, queued skills, active target locks, tutorial and healing remain prominent.
- [x] Display explicit bilingual low-HP label and accented HP bar even near friendly NPCs.
- [x] Preserve classic styling on older devices; independently combine HUD style with Fixed/Floating and both handedness modes.
- [x] Focused input, bilingual menu and dedicated adaptive context/production-shell tests authored.
- [x] Focused GitHub Actions on the combined Phase 1–2 branch: 30 relevant test files passed, including dedicated Adaptive HUD, bilingual menu and input checks; reproducible site build passed ([run #40466501357](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40466501357)).
- [ ] Physical iPhone/Android inspection of Adaptive/Classic in portrait and landscape; the standalone browser touch smoke has passed.
- [x] Focused automated coverage includes two-thumb landscape and left-hand portrait with WebKit, plus Chromium joystick portrait/landscape and landscape left-hand. Physical geometry still requires owner review.

## Phase 3 — Notification refinement (implemented; device acceptance pending)

- [x] Classify brief status receipts into routine, important and critical; critical performance pauses and storage/write failures get urgent contrast and screen-reader alert semantics, while the normal recovery receipt becomes 1.75 seconds.
- [x] Do not create a second notification system. Preserve the existing ordered warning/milestone/narration/feedback queue, live combat interruption rules, full announcement text and EN/ES translations.
- [x] On phones, routine status yields visually to an active amber announcement instead of stacking farther into the world. Urgent status stays visible beneath important active cards.
- [x] Place routine status in the top rail between HP and Menu on normal landscape widths, with a compact below-dock fallback in portrait; bound banner widths to 320px landscape / 310px portrait.
- [x] Opaque, distinct notice palettes for routine, urgent, milestone, warning, story and feedback—including secondary text. All ten declared foreground/background combinations exceed 7:1 luminance contrast on their solid backgrounds.
- [x] Preserve reduced-motion behavior, important alert roles, Menu access and no-touch-overlap for clickable milestone cards.
- [x] New dedicated `tests/notification-refinement.test.cjs` checks contrast ratios, precedence, EN/ES production shell, and source safeguards.
- [x] Focused CI passed 31 relevant tests, including notification contrast, bilingual shell and priority behavior; reproducible site build and syntax passed ([run #40467597851](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40467597851)).
- [x] Phase 4 integrated Chromium and WebKit browser smoke passed ([run #40469096032](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40469096032)).
- [ ] Visual layout/contrast inspection on actual iPhone/Android still needed.

## Phase 4 — Integrated acceptance (focused automation passed; owner device gate remains)

- [x] Phase 3 exact candidate: 31 focused CI files and reproducible site build passed ([run #40467597851](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40467597851)); also included input persistence, bilingual menus, low-HP contexts, and notification accessibility checks.
- [x] Real Chromium floating touch, movement, release and fixed-menu fallback passed at 800×375, 375×800, 844×390.
- [x] Focused integration passed Chromium 800×375 two-thumb and WebKit 393×852 left-hand: control rectangle invariants, proactive ATK/Target/Recall/Menu, low-HP cue, computed live warning palette, floating pointer cancellation, multi-touch ownership, menu override, and preference/save continuity across browser reload ([run #40469096032](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40469096032)).
- [x] English/Spanish menu and high-contrast source/production-shell fixtures, old preference sanitization, and v4 save persistence covered by focused tests.
- [x] Site remains a multi-file PWA; optional HUD styling/controls are DOM/CSS and independent of Canvas versus PixiJS engine simulation. The production renderer default is unchanged.
- [ ] Active PixiJS WebGL2 trial parity, context loss/recovery and a historical v4 campaign fixture were **not** exercised by this narrow Phase 4 browser smoke. Do not claim GPU-specific or old-build migration certification; reserve for an explicitly approved renderer/PWA regression.
- [ ] Physical Android Chrome and iPhone Safari/PWA acceptance: both orientations and handedness choices; verify safe insets, device scale, Interact/Recall/Target/skills during simultaneous joystick touch, dialog Confirm, app background/return, and readability over actors/labels with reduced motion on/off.
- [ ] Owner approval before merge or GitHub Pages deployment. Keep draft state until these gates are resolved.

## Files in Phase 1

- `src/prototype/input.js` — preference and pure touch geometry.
- `src/prototype/app.js` — menu wiring, touch ownership, visual activation, release.
- `styles/phone.css` — opacity and anchor treatment without moving other controls.
- `tests/input.test.cjs`, `tests/game-menu-ui.test.cjs`, `tests/floating-joystick-browser.test.cjs` — focused regressions.

## Phase 2 files

- `src/prototype/input.js` — independent Classic/Adaptive preference and pure context/hysteresis helpers.
- `src/prototype/app.js` — bounded presentation snapshot, low-HP readout, bilingual settings.
- `styles/phone.css` — opt-in contrast changes without hitbox movement.
- `tests/adaptive-hud.test.cjs`, `tests/input.test.cjs`, `tests/game-menu-ui.test.cjs` — context and compatibility regressions.

## Phase 3 files

- `src/prototype/app.js` — status severity, display lifetime, banner width and priority/coexistence.
- `styles/phone.css` — accessible solid notice palettes and top-rail layout across Classic/Adaptive.
- `tests/notification-refinement.test.cjs` — color contrast and notification-priority regression.

## Phase 4 acceptance assets

- `tests/adaptive-mobile-hud-integration-browser.test.cjs` — scoped Chromium/WebKit real DOM acceptance and reload coverage.
- `tests/floating-joystick-browser.test.cjs` — Chromium real-pointer movement checks.
- PR #519's temporary `.github/workflows/adaptive-hud-phase4.yml` completed its targeted browser checks and is omitted from the eventual merged tree to avoid a stale PR-number-specific workflow.

Run focused commands (browser tests require Playwright Chromium/WebKit binaries):

```sh
node tests/input.test.cjs
node tests/game-menu-ui.test.cjs
node tests/floating-joystick-browser.test.cjs
node tests/adaptive-hud.test.cjs
node tests/notification-refinement.test.cjs
node tests/adaptive-mobile-hud-integration-browser.test.cjs
```

All three implementation phases and their Phase 4 browser validation live in the same PR. Focused browser acceptance passed before reconciling with newer `main`; exact combined-tree focused CI still requires confirmation. Physical-device, active PixiJS and historical migration certification are explicitly **not complete**.
