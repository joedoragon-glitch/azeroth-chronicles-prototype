# New player experience — 14 December 2026

## 26 December · Working sequence confirmed for #1005

Preserve the sequence played in the later Normal Mage run. The earlier Ranger report remains evidence for diagnosing inconsistent starts. It does not establish a town-first design or an update failure.

Millhaven Captain → Rogue first Charm if applicable → both manual skill forms → Captain debrief → Recall → town tour → first Barracks → Codex assignment → Old Orchard Cellars → Millhaven Quest Board → Western road observer. The tour introduces the Board before the later assignment. Honor genuine earlier visits, early Recall and independent construction. Do not force players to repeat completed work.

[Opening behavior and validation](TUTORIAL_COMPANION_DISCLOSURE_PLAYTEST_20261223.md) cover step-specific prompts, excursions, localized menus and navigation. Keep adaptive HUD fading independent of lesson highlights. From dev.352, fresh campaign and Developer adventures enroll. Arena remains excluded. Under [PR #1126](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1126), both optional challenges are available on the standard adventure setup screen from the start, independently of tutorial enrollment or ending completion.

For other heroes and returning campaigns, follow [Greenwood opening protection](FIELD_ONBOARDING_DEV161.md). A healer that treats a fighting ally joins combat. Continue can retain a wounded enemy’s eligibility even after aggro clears.

**Save handoff.** Main a69a4b5a includes the published [v5 contract](SAVE_RECOVERY_CHECKPOINTS_DEV176.md). #1005 retains its slot, checkpoint and external format. Earlier test records refer to v4 only as historical evidence. Existing v5 enrollment persists. Only new Developer adventures receive the new enrollment. No reset or retroactive lesson grants.

The current lesson owns its prompt. Dismissing an excursion hint sets npe:v1:excursionHidden until returning to town. Guided construction sets npe:v1:visitBase for an optional first visit. The Codex chapter sets npe:v1:cellarReturn for the Millhaven Board, even after Back or reload. The Board introduces both rescues and highlights Stolen Stores as an optional side quest. It consumes that flag and sets npe:v1:observerIntro if Thornfang still holds Mira. The Western road observer explains the relationship between the boss and his captain, offers a current patrol lead when available, and ends the lesson on conversation. Neither pursuit is required. Preserve manual travel, prior quest credit, ordinary reports and independent exploration. These optional v5 discovery flags never grant a reward. Skip remains a separate choice.

**#993 · Skill discovery.** During the guided warm-up, show both bars in the field before combat once the Captain briefing and any Rogue Charm prerequisite are complete. In quiet moments before practice, invite a one-second hold or desktop hover, then a tap or click on the description for that form’s Journal entry. Opening it retires the hint via the optional discovery map. No required menu visit, simulated casts, extra Captain dialogue or change to the two guided cast receipts.

## Companion recovery guidance

After the two warm-up attacks, the Captain’s coordination/Recall lesson includes a separate English/Spanish instruction: on the field, a fallen active companion returns after 60 seconds at full HP even during combat, or instantly with a prepaid credit. Explain that a melee companion and a separate healer can rescue the hero by escaping together. Preserve the approved Captain dialogue and lesson sequence. On first inspection of each dungeon entrance, briefly explain that enemy reinforcements may arrive every 18 seconds and fallen companions return individually at full HP after 18 seconds even in combat. Record that inspection in the existing discovery map; no new required tutorial stage, rewards or save schema.

## 20 December 2026 — owner-approved Captain narrative reconciliation (#974)

The adventurer arrives with existing basic abilities. The introductory outing is a warm-up and exposure to Greenwood’s dangers, not the Captain teaching class skills. The Captain is a cautious local authority under the occupation, not an open rebel or replacement for captured specialists. His welcome, Rogue-specific companion advice, early-return discouragement, earned debrief on the occupation, company coordination, Recall acknowledgment, town services and camp offer follow Joel’s approved dialogue. English retains his wording with minor grammar and punctuation corrections; Spanish follows the current Writing Training profile and character voice. Keep UI-specific controls and mechanical probabilities in contextual guidance and the Skill Journal, not attributed to the Captain.

First visit and incomplete warm-up use the existing Captain briefing and native skill-form facts. Only both actual normal and charged receipts allow the completed-outing debrief; early Recall still counts and does not fabricate a combat debrief. Legacy Recall-first saves do not replay the new-game sequence. Rogue keeps lawful Charm and existing recovery/active-companion conditions. The Captain’s camp subsidy, future price, site, tour, skip options, controls, quest IDs, native receipts and v5 save schema are unchanged. Specialist rescue remains required for new abilities and advanced services. The journal guides the warm-up and return, rather than claiming the Captain teaches combat or Recall. Earlier descriptions of the Captain as setting combat lessons are historical.

[Merged #965](DEVELOPMENT_STATE.md) includes the #964 lessons below. Dev.316 already includes the map and field controls. Use main for further work. Preserve the three quest IDs. The gathering lesson remains conditional on first eligible use, so it need not precede primary quest guidance.

## Skip tutorial · 19 December 2026 · #964 in merged #965

In the standard campaign, tap any hero at the Millhaven watermill to read their introduction, both starting skill effects, innate passive and starting company in English or Spanish. Each move is identified by its own name and effect. The selector omits form labels. Combat inputs are unchanged. The description scrolls independently from the hero choices and footer. Switch heroes freely. Confirm Hero opens setup. Back retains the selected hero, name and challenge choices. The next screen contains the optional name, independent unchecked Succession and Nightmare checkboxes with their rules, and the unchecked Skip tutorial checkbox above Begin Adventure. No intermediate challenge dialogs. Back returns to hero selection, preserving setup values within the session. In the Developer picker, set Skip tutorial before choosing a class; the card still starts the adventure directly. The first save records a skip before arrival. The Captain can still end the remaining lessons.

Skipping from either location removes the first Barracks subsidy. The same rule applies to loaded adventures already marked skipped. The first new foundation costs the standard 20 crowns, including a qualifying dungeon entrance camp. Skipping itself takes no crowns, grants no rewards and never charges for a foundation already placed. Ordinary tutorial play retains the Captain’s supplies.

## The Cellar Codex · #965 and #1005

After the optional first visit to the new Barracks, return to Millhaven’s Board for The Cellar Codex (El códice de las bodegas). During the Codex lesson the guided Board shows only that quest. Browse all quests remains available from the independent journal. Reading a main objective or opening Side Quests is no longer a lesson. Regional objectives remain active and pay automatically.

Open the notice, choose Show on map and use Track quest for Old Orchard Cellars. The ordinary map keeps its fixed route option. Previewing a marker alone earns no navigation credit. Study The Art of Misdirection once for 2 percentage points of critical chance, or 3 for the Rogue. Read the saved claim directly. Never grant another bonus for finishing the quest. Return to the Board for both rescues and Stolen Stores, then meet the Western road observer. His report concludes the lesson even if no patrol sighting is available. No boss route starts automatically. The gathering lesson still appears separately on first use at Expedition Rank 2 after Mira’s training.

Reuse quest-tutorial-board, including the existing map, route and book credit. Neither storyViewed nor sideViewed is required. Skipping and independent play remain supported. Earlier controlled bilingual checks covered both routes. The tutorial chain now checks single book credit without requiring the obsolete one-point reward text. The focused chain passed locally. See [the validation handoff](DEVELOPMENT_STATE.md). Beginner combat readiness in the Cellars still needs earned play.

## Touch movement · 19 December 2026 · #964 in merged #965

The phone lesson distinguishes steering by dragging on the left, tapping a villager to approach and interact, and holding open ground for 350 ms before releasing to walk. A brief ground tap leaves movement alone. The Captain hint distinguishes remote taps from nearby Interact. With touch travel disabled, teach steering and nearby Interact only. The enemy tap and hold rules remain unchanged.

## First Barracks at the Millhaven bend · #965 and #1005

In dev.316 the ordinary placement search could find a legal plot from the Captain's position. For the active guided assignment only, the hero must reach the bend across the creek before North Bridge (within 165 units of 1330,1000). The actual foundation must also fit a clearing beside the bend and pass normal road, terrain, obstacle and route checks. The ordinary search cannot substitute a town plot or a dungeon camp during this step.

The Captain offers spare camp gear and explains that additional Barracks cost 20 crowns each, read from the balance rules. Offer a guide across the creek in town. The player walks to the bend manually. Only highlight the hero panel and explain the build command when a valid plot and builder are available at the site. The first action carries no price label. Placing the first foundation still costs zero and subsequent orders show the ordinary price. Completion activates the Quest Board. The first guided stop is the new Barracks, then the Board. Visiting the Board directly also works and does not credit map navigation.

Independent pre-briefing builds, skipped adventures, existing foundations, non-enrolled saves and later town construction keep ordinary placement rules. Reuse the saved briefing and construction state. Recreate directions on load without starting movement.

Reproduce with `node tests/tutorial-quest-chain-ui-v092.test.cjs` for all four classes and `node tests/companion-onboarding-ui.test.cjs` for both languages. Controlled positioning and a Spanish Chromium phone viewport verified the cue change and price labels. Physical-device acceptance and a full earned playthrough remain open.

## Field controls and objective visibility · published in dev.316

Remove the unused order-button from the page template. Keep direct taps, Interact, keyboard commands and explicit confirmations for consequential choices. The owner retained the existing 115-unit Interact threshold. The proposed increase was withdrawn.

The gold exclamation mark for the current Millhaven tutorial destination has a separate 286-unit range in both render paths. Ordinary NPC names still appear within 220 units. Enemy names and health bars still depend on combat. The marker moves beside the destination when space above it is limited. Use the browser test below to check the Captain at 220, 221, 286 and 287 units in both the full Canvas pass and the overlay used by Pixi.

## Regional atlas · dev.468 candidate, PR #1160

All five outdoor maps draw illustrated terrain directly in map coordinates. The Flooded Marches use the same six-unit deep-water rows and 17 timber spans as movement. The western road continues past the first safe waypoint to the map edge. Other regions use authored channel banks, ponds, harbors, hazards and crossing gaps. Main roads, minor lanes and dotted trails use current routes. The active field image is never resampled into the atlas.

Shore outlines round the grid at display scale and omit tiny flecks. Reeds, groves, relief and deck widths are illustrative. Keep the landforms and shared coordinates authoritative when updating a region. The north-up projection retains the established wide field of view. The map uses saved scenery to draw miniature buildings and vegetation, stonework, timber defenses and towers. Authored wall runs stop at openings. Isolated posts mark individual pieces where a course has no endpoints. This is a guide to the landscape. The movement solver still decides which paths are walkable.

The legend groups guidance, destinations and habitats. Its icons reuse the same drawings as the map and nearby-site chooser. Crossed swords select a boss route. A crown marks an identified boss portrait and a shield identifies a captain. Paired portraits sit side by side, with blade and bow badges at the outer edges. Habitats are approximate, never live tracking. Defeat still reveals each variant independently. Phone players tap for details. Desktop captions include known level ranges. Discovery counters, existing navigation, witness rules and saved progress are unchanged.

## Regional map review · published in dev.316

The dev.309 playtest exposed excessive marker size, displaced pins and confusing connector lines. The old legend omitted symbols and the map exposed undiscovered locations. The initial browser geometry checks did not establish visual acceptance.

The map projects the field terrain, saved roads, paths, crossings and selected scenery from the current zone. A turquoise pointer marks the hero. Named settlements, dungeon entrances, gold story badges and mint quest badges share the same coordinates as the game. Ordinary undiscovered landmarks and side dungeons stay off the map until visited or identified by a main, tutorial, focused or tracked objective. The full site inventory still contributes to the counters. No new save fields, quest stages or travel permissions.

The visible symbols sit within 44-pixel targets. When targets would intersect, a number opens a list at an existing destination. Pick a name to preview the exact endpoint. Navigate displays the preview as a guide. Neither map action moves the hero. Legend shows the current symbols and counts without relocating targets and closing it restores the preview. The map uses the current keyboard binding and direct touch. This supersedes the retired fixed canvas and permanent destination list described in the historical Stage 5 notes.

Run `node tests/navigation-map-visual.test.cjs` with Playwright Chromium or set `CHROMIUM_EXECUTABLE`. It records the initial map, key, preview and simulated discovery states under `test-artifacts/regional-atlas/chromium`. English desktop and Spanish landscape phone checks enter the five regions directly and set discovery flags in a disposable session. These captures do not certify earned travel, physical iPhone use or an installed update.

## Merged #954 baseline · 19 December

These decisions describe the dev.309 baseline. The Captain suggests a warm-up. The board follows it and omits its old story recap and rescue counter. The separate journal keeps story context. Confirming Skip tutorial at the Millhaven Captain ends pending lessons, map prompts and guided restrictions for this adventure. It grants no rewards or earned unlocks. Existing v4 discovery flags hold the skip, first Normal sunset, talent reminder and most recent Thornfang report. No schema change. The ordinary day/night sunset notice excludes adventures with the Nightmare challenge and skipped lessons. Each usable level-up point lights Menu and Talents until Talents opens. Level two keeps the introductory explanation.

The outdoor map clips terrain, roads and scenery to the projected world. A fine gold frame sits in the 24-pixel touch margin. Keep that space free of stretched terrain pixels. Markers and route previews use the same coordinates as before and can extend into the margin. Interior maps retain their own background.

All five regions share the full-screen desktop and landscape phone map. Use region rules and current zone roads, services, discoveries and quest targets as the source of geography. Art swaps need no new atlas. Change terrain definitions with playable terrain. Draw terrain on open and resize, lay out accessible buttons separately and compute a path only for a selected destination. Keep the town board and journal separate. The witness gives a fixed report, never a moving Thornfang pin. Patrols without a place stay in the journal. Arena keeps its own destination flow.

Supplies links to inventory and retains gathering alongside Barracks. Skill instructors retain the journal. The Captain and journal open the same companion reference. Combat conditions are one scrollable bilingual reference. Check the current regional layout for the Lifebinder residence.

## Guided sequence and services

1. Arrival, movement, Captain.
2. Rogue first Charm. Accepting the briefing lifts the opening protection for the Rogue. Basic bell attacks are automatic in ordinary play. In Developer use the Basic attack button. Each eligible primary hit has a 12% chance to Charm, including during the lesson. Splash cannot Charm. A run of misses never forces a capture (#1035). Keep the manual skills bypass and remember first success even if the ally falls.
3. In the field, introduce the first manual skill, observe real normal and charged executions separately, then prompt return to Captain. Do not confuse automatic damage with a manual cast. Other classes receive class-appropriate combat/company lessons.
4. Captain return, real companion Recall and shared Millhaven tour (Quest Board, Supplies, Refuge; one meaningful visit at a time). Use native guidance, markers and navigation; introductory Board visit is separate from advanced Board/map/Cellars/Codex chapter.
5. Guide first free Basic Barracks only after the tour in the recommended sequence. Keep independent legal construction, native quests/rewards, recovery and v5 compatibility intact.
6. Advanced lessons (queue, target lock, talents, gathering) when relevant. Do not force completion of every teaching variation or strand a player who advances independently.

Keep Captain assistance for a stranded Rank 1 company separate from paid recovery. Preserve the Rank 2 gathering and recruitment conditions, Rank 3 doctrine and Rank 4 upgrade. The [previous development record](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/36ddef79fee11f01b144875268d20a8f0740d640/docs/NPE_ONBOARDING_20261214.md) retains the original acceptance criteria, failures, revisions, and the earlier one-form lesson. Both real casts now govern the warm-up debrief. Keep the existing three quest IDs and optional discovery flags. The title retains Saved Games on fresh installs. Help contains troubleshooting and credits. Developer Mode is publicly available with independent saves.

## Historical #927 closeout and remaining boundaries

- All five requested onboarding changes are implemented and integrated. Four-class EN/ES native onboarding, real cast and queue receipts, existing tutorials and save/recovery checks passed on `20b62478` and in the completed focused run on `4019ab56`; final menu and PWA browser checks passed on `4019ab56` and `108f71c2`.
- The owner accepted the residual manual desktop Pixi preparation timing risk and explicitly stopped further PR-specific diagnostic cycles. Earlier `88be7581` passed all eight renderer scenarios; `4019ab56` passed seven, with manual preparation exceeding 240 s in software WebGL while the unchanged-base control passed. Cause remains unresolved; do not describe it as baseline-only or repaired. Wraith lighting regression fixture isolation was corrected; the exact merged-main focused run subsequently passed that test, the focused live Pixi trial/Keep/context-loss/Canvas settings test, and both desktop and phone-emulated status renderer acceptance checks. The dedicated eight-scenario migration workflow was not recertified on this exact main SHA; the earlier intermittent timing risk is not a proven permanent fix. No gameplay, lighting, renderer, or save-schema changes were made to address these tests. Temporary controls were removed; the original workflow and normal guarded publication remain in force.
- Historical dev.298 included already merged compact sound menu #929; #928 was excluded from that release and later published as dev.302. The superseded dev.297 packaging PR #930 is closed unmerged. Documentation-only #935 merged at `d1ebce80` with successful main checks and no Pages redeployment. No action remains on these closed release gates. Future unrelated merges need their own approval.
- No additional PR #927 implementation, repeated graphics investigation, paired diagnostic, owner manual test, or retrospective all-green requirement remains. New reproducible material defects belong in their own scoped issue, with normal safeguards. Full earned campaign play, device acceptance and v0.9.2 functional completion remain distinct. The exact merged-main focused checks, reproducible offline build and Pages deployment passed in [main focused checks and Pages #49455243736](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49455243736). For subsequent hosted status, consult [Development state](DEVELOPMENT_STATE.md).

## 17 December — progressive Barracks organization (intended first visit)

Guided adventures keep Rank 1 treatment, recovery, group and Expedition routes even when independently earning specialist, pet or tonic access; pending recruitment/construction and ending states retain established routes. Rank 2 introduces Company, Recovery, Training and Operations. Native recruitment (conventional classes only) and gathering remain Rank 2; detailed mastery appears at Rank 2 or earlier when earned progress/pet status warrants. Core rest/activate/name/recovery remains available. Hide unearned pet collection and its locked rows until respective TRUE victories, empty specialist navigation until specialist/Keeper access, and Basic-to-Full upgrade until Rank 4 except existing paid/in-progress upgrades. Preserve Full Barracks remote expeditions and their native prerequisites, Rank 3 doctrine, later group capacity and existing save compatibility. Non-guided existing saves retain established menu routes. Presentation only; no new mechanical unlocks. Controlled shell regression added; exact-head CI and visual/earned play remain outstanding.

## 18 December — PR #954 focused verification

The 17 December validation notes above describe earlier revisions. On the 1f07de71 runtime, local tests passed for EN/ES onboarding, native quest routing, and the expanded English production-shell tour. All four classes used Recall, opened the Board and Supplies, acknowledged the Refuge and restored the persisted v4 campaign after each stop. The test controls positioning, uses a native Rogue Charm in a prepared encounter, exercises Recovery and the Rogue policy, then sets Rank 4 and Full status to check the remote action. This does not establish earned upgrades or a continuous campaign playthrough.

The cover fixture now defaults to no tour. Pixel tests check the current gold marker and exclude the other stops and minor Refuge in Canvas and the Pixi cue overlay. The only renderer diff from 58d0632b is four lines of visit selection. The sprite audit passed with the current renderer digest refreshed and historical receipts unchanged. These checks do not cover physical-device appearance or GPU loading. Review desktop migration separately from focused tests. Deeper visual review and owner playtesting remain second-visit work.

## 18 December — shared phone menu typography (#954)

Character selection is the owner's visual reference. Use the shared phone menu variables in styles/phone.css across EN/ES dialogs, including NPCs, shops, Barracks, inventory, settings, Playtest tools and save management. Use the same scale for single-column text and cards.

- In Compact phone landscape (width ≥560, height ≤560 CSS px), including Automatic when it selects Compact, use the character screen's title (16–19 px), actions (13.5 px) and details (11.5–12.5 px). At 912 × 420 these resolve to 18.5 / 13.5 / 12.41 CSS px.
- Elsewhere regular phone dialogs retain 17 / 13 / 12 px. Standard retains roomier spacing. Preserve 44 px minimum primary tap targets and 16 px native text entry for iPhone focus. Allow wrapping and scrolling.
- Long reading uses dedicated prose sizes and HUD indicators preserve play space. See the desktop decision below for desktop dialogs. Document a functional reason for further exceptions.

The owner's dev.308 iPhone screenshots show oversized Playtest tools content while the title, Back and character cards remain proportional. WebKit automatic text inflation is the likely explanation. Set text-size-adjust to 100% including the WebKit form at the root so the browser respects authored sizes across rotation. No change to viewport zoom, save data or preferences. This checkpoint covered source review only. Live iPhone comparison of both screens after rotation remains open.

## 18 December — landscape Quest Board and submenus (#954)

The Spanish Rogue screenshot showed one oversized card below a full-width introduction, mixed-language progress and overlapping touch controls. The journal alone retains the story summary and places it beside the objectives when the content area has at least 466 CSS px. Narrower panels stack. Rescue cards show the objective or resolved progress, including outstanding guardian requirements. Open the quest for the complete briefing, progress, Track quest and Navigate. Local and all-region side quests, completed lists and quest detail actions use wrapping grids. Back stays outside the single scrolling content area. No new quest state or changes to navigation, tutorial credit, rewards or persistence.

Landscape phone menus at widths of 560 CSS px and up use the safe viewport. The later 18 December touch decision below removes the earlier reservation for joystick and Confirm. Preserve the existing tap areas and let content wrap rather than reducing the type scale. Spanish quest counters, active status and rescue progress use localized text.

This checkpoint covered source review only. Device acceptance remains open for the Board and nested screens, including direct selection, scrolling, Back and the Spanish Rogue example. No merge or publication.

## 18 December — desktop and Chromebook dialogs (#954)

Owner decision supersedes the former left-side desktop action panel. Center all shared dialogs, including nested menus, in the usable window. The desktop experience is still selected by platform preference and input capabilities. Narrowing a desktop window reflows its contents without switching to phone controls.

- Size dialogs by content. Short prompts stay compact. Catalogs, settings and long lists can fill two columns, with full rows for section headings, notes, file pickers, name fields and actions explicitly marked wide. Reading pages retain a comfortable line length.
- On the Board, journal, map and character sheet, place information beside the actions when space permits. Narrow panels stack. Use the full-screen map. Preserve the existing menu scroll container, Back outside the scrolling content, and original action order. Keyboard traversal remains sequential in display order. No new key bindings or mouse handlers.
- Match the desktop class picker hierarchy in each density. Standard uses 20 px titles, 15 px labels and 13 px details. Compact retains its responsive title, 13.5 px buttons and 12 px details. Keep native text entry at 16 px and primary controls at least 44 px high. Existing HUD placement and saved preferences are unchanged.

Desktop layout rules live in styles/desktop.css. Shared density rules still load in styles/phone.css. Source review only under the existing owner testing decision. Desktop and Chromebook visual and input acceptance remains open, including shorter windows, nested dialogs and Spanish text. The prior desktop Pixi loading timeout is a separate outstanding live check.

## 18 December — direct touch throughout phone menus (#954)

The shared menu actions already accept taps. Remove the redundant fixed menu joystick, its selection loop, the separate Confirm control and the two reserved side margins. Hide gameplay movement and Interact while any modal is open. Opening a submenu keeps them hidden. Closing the last dialog returns control to the existing gameplay input system. Keep Back, native controls, map taps, outside-tap dismissal rules, keyboard navigation, and explicit confirmations such as save replacement.

Character stats and actions share a row in landscape when space permits. Larger lists, choices and forms can use the freed width. Maintain safe insets, content scrolling and compact prompts. Existing regression expectations updated to reflect the revised controls. No runs at that checkpoint. Actual phone acceptance remains pending.

NPC conversations and nested services use the same touch actions. Interact and approach-on-tap both reach the shared interaction handler. A nearby NPC can open a dialog on pointer release, so consume the trailing world click without dismissing that dialog. A separate outside press still dismisses eligible dialogs. Source review only. Verify both entry routes, service selection and Back on device.

## 18 December — Crooked Crown title screen (#954)

Owner selected concept 2. A single static WebP emblem sits above the desktop menu or beside the landscape phone menu. The native buttons remain localized, with a gold marker for the primary action, pointer hover or keyboard focus. Continue appears with a valid save. Saved Games (Partidas guardadas) remains available for import, backup and recovery even on first launch. Keep the existing loading, update, recovery and backup notices. No changes to saves or world rendering.

That checkpoint covered source review only. Live desktop and landscape phone acceptance remains pending, including short screens, keyboard focus, Spanish and recovery notices.

## 18 December — Supplies scope clarification (#954)

Remove the obsolete Ranger healing information at Supplies, including the inactive row and the English and Spanish description references. Keep both gathering entry points and the existing Barracks gathering lesson. No change to the tutorial sequence after construction, service unlocks, recovery mechanics or cargo handling.

## 18 December — Captain and journal agreement (#954)

The Captain suggests a warm-up. The journal explains how to complete that lesson and the HUD gives a short reminder. Guided first-company practice uses the real normal and charged Skill 1 casts in either order. Automatic attacks cannot substitute. After both, the journal and marker lead back to the Captain. The additive discovery flag `npe:v1:recallBriefed` records the Recall explanation or explicit selection of early practice. Only a real Recall counts as practice. This keeps the reminder accurate after closing the conversation or resuming a saved lesson.

Honor companion availability, Rogue Charm, the injured party's Refuge detour, the next unvisited service and independent construction. Later chapters and non-guided progression remain available. Source review only. Live acceptance pending.
