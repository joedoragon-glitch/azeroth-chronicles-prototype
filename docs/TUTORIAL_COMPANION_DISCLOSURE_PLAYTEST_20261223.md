# Tutorial recovery and interface defects

> 26 December update — The fourth and eighth hit guarantees and their counter checks below are historical. Both now use the ordinary 12% roll. Preserve first Charm tutorial credit.

## #1005 · 26 December 2026

This replaces the Ranger-only checkpoint and the assessment-only status in [the investigation](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1005#issuecomment-8083195795). The branch contains gameplay changes. Main a8cb6320 had the same gameplay as published dev.347 c4e6281d. The subsequent Mage reports identify dev.347. The original failing session has no verified runtime revision. The branch includes main a69a4b5a (published dev.350 including #1004 and #1011). See the PR for deployment evidence. Physical-device acceptance is separate.

## Owner clarification and opening checks

Keep [the working opening](NPE_ONBOARDING_20261214.md) including field practice before the tour. The earlier Ranger route is diagnostic evidence. The later Mage run confirmed the structure while exposing real prompt, translation, tracking and ending problems. Do not reorder the lessons to recreate an earlier report.

The Rogue could stall because opening protection prevented the automatic bell attack. Lift it at the accepted guided briefing for the Rogue only. Developer suppressed automatic attacks and Charm independently. Keep automation off, provide one manual basic per press for all four classes and allow natural eligible targets. Developer summons remain excluded. The introductory 12% roll now succeeds by eligible hit four. Ordinary play retains the eighth-hit guarantee. No free recruit or simulated manual skill credit.

- Run `node tests/developer-basic.test.cjs` for protection, manual input, restored streaks, skipped lessons, invalid contacts and ordinary pity after losing the first companion.
- Run `node tests/tutorial-field-playthrough.cjs rogue` and repeat with `rogue developer`. The accelerated production shell uses simulated controls, real movement, combat and interactions, and reloads at checkpoints. All four Normal classes and Developer Rogue reached the book, Board and Western road observer. This exercises the opening only. A separate Nightmare Ranger run used an already eligible profile.
- Additional cases covered early visits, dismiss and resume, skip, return by wagon from Reedport, and death on entering the Cellars early. Ranger and Mage resumed practice after Refuge recovery.
- Checked the Developer button in Chromium at phone sizes from 568×320 through 912×420 in both handed layouts and on desktop. Verified real input and Rogue conversion in controlled Canvas and Pixi scenes. Checked English and Spanish menu bounds. These are emulations.
- A local dev.349 release-source run passed fresh start, background, reload and canceled/confirmed replacement. A Developer Ranger followed by Normal Ranger and Rogue in the same page retained independent slots and enrolled Normal lessons. This did not reproduce the earlier startup stall or establish which update the phone adopted. Keep #1006 and device acceptance separate.

## Save and release handoff

**Owner decision.** Merge and publication approved after focused verification. #1011 shipped in dev.350. Its earlier prototypes and isolated serialization checks are superseded. The initial v5 synchronization combined dd62d4c5 with a69a4b5a. The final dev.352 candidate includes the subsequent #1013 audio release at 0b63584a. Reconciled documentation and regenerated the worker without changing the audio policy. Rebuilt the worker and kept v5 writer ownership, failed-save handling and the existing transition marker. No new format or cleanup.

**Combined v5 evidence.** Created eight dev.350 campaigns through the release-source creator (four classes, Normal and Developer). After the Captain briefing, the combined build loaded both primary and portable forms, retained quest and discovery records and the current step, then saved and reopened each primary. Existing Developer campaigns keep their old enrollment. New Developer campaigns use the guided opening.

- Earned simulation through the observer conversation passed for all four Normal classes and Developer Rogue. The opt-in field driver compares ten saved checkpoints. Both Rogue runs also exercised portable export, candidate validation, rejected primary write, successful replacement, damaged-primary recovery and reopening at briefing, construction, book, Board and observer. These use disposable storage, not a device quota simulation.
- The v5 layout, save-update, write continuity, safety, recovery, writer, migration, restart, critical restart, Ringleader lifecycle and campaign-domain tests passed. The production-shell import checks include failed and successful confirmation. The introductory streak and ordinary pity passed after restoration.
- Local mobile Chromium with WebGL2 passed background/Continue, reloading after canceled replacement, confirmed replacement and Developer Ranger followed by Normal Ranger and Rogue. The browser check now uses the running persistence helper. The Spanish companion test now checks the localized Captain title.
- Keep device save acceptance under #1007 and startup recovery under #1006. Do not infer the original installation’s build from emulation.

**Continuity requirements**

- Preserve enrollment, skip, movement, skill inspection, first lawful Charm, both real cast receipts, Captain briefing, Recall practice and town visits. The three quest IDs alone cannot reconstruct this order.
- Preserve npe:v1:charmMiss1 through charmMiss3 and firstCharm separately from rogueCharmFailures. Reload after three valid misses, then confirm the next valid bell contact converts and clears both streaks. A fallen companion never reopens introductory pity.
- Reconstruct the built Barracks and retain the optional first visit, Board steps, one-time Codex claim and pending Board and observer visits independently. Reload before and after each handoff. The bonus must apply exactly once.
- Dismissing an excursion reminder cannot skip the lesson. Re-entering Millhaven must restore guidance. Keep the later gathering chapter separate.

## Final Board and observer checks

The production shell exercised both languages, optional tracking, a prior rescue and a paid Treasury, without replaying the Codex. The existing witness test now checks a real v5 report and waypoint rather than an arbitrary NPC property or automatic walking. Local Chromium phone layouts at 667×375 in Spanish and 844×390 in English showed no horizontal clipping or off-screen modal. These probes used controlled campaign state.

## Findings and changes

| Owner observations | Evidence and branch behavior |
|---|---|
| 01, 06 | The Captain showed fixed entries regardless of the roster and progression. The reference now uses active living conventional troops, native second-skill eligibility and veteran rank. Fresh Soldiers have Power Strike and defensive Guard. Rangers have Triple Shot and automatic Heal. Omit the conventional reference for an empty roster or a Rogue with only Charmed allies. Keep the unlock hint and the short tactical Recall explanation. |
| 02, 03 | A missing bothForms value passed undefined to DOMTokenList.toggle. Chromium toggled unrelated controls each refresh while the mock treated it as false. Pass a Boolean, model native toggling and test consecutive updates. Only the nearby lesson target gets Interact. The current Captain action comes first, Skip last. Practice disappears after Recall. |
| 04, 08 | In landscape phone mode a wide town lesson replaces the stats with a compact Adventure button. The construction prompt keeps the panel available. No change to adaptive fading or native combat access. |
| 05 | A town-bound step can be left behind. Tap the quiet reminder to dismiss it for that excursion. Returning restores the step. Dismissal does not skip or restart the adventure. |
| 07, 09, 10 | Barracks instructions have their own heading. Remove healing information from placement. The guided first assignment uses the creek bend, as already required by the engine. Independent builds retain their own rules. Directions never move the hero. |
| 11, 12, 15 | #927 enrolled Normal and Nightmare. #954 attached the guided path to that enrollment. #974's adventurer dialogue was present. Developer got the quests without the enrollment, bypassing the warm-up, tour, bend and progressive menus. Fresh Developer adventures now share the guided path with an explicit skip. Guided Rank 1 keeps treatment, recovery, group and Expedition access plus earned services. Construction still activates the Board immediately. A new optional visit guides the player to the base first, then back to the Board. No purchase is required. |
| 13, 14 | The guided Board still offered Browse all. The map rendered all pins and both fixed and tracked routes. The guided Board focuses on the Codex and its map offers tracking alone at the entrance. Ordinary maps and the independent journal retain access. Quiet inspection from #993 remains available before combat. Additional concealment and proximity locks remain deferred. |
| 16 | A map interrupted by the title screen bypassed menu disposal, leaving an atlas toolbar on later dialogs. Dispose on that path too. Ordinary close, replacement and navigation already cleaned up. The precise trigger on the original phone is unknown. |
| 17 | The journal prompt could disappear on Back. The proposed Captain turn-in was superseded. Reading the book now leads back to the Board for A Teacher Taken, An Unfinished Retreat and the separate Stolen Stores lead. The Western road observer offers a sighting when available and introduces Scornfang. His conversation ends the guidance. No fight, unlock, additional reward or forced return. |
| 18 | Localize the composed Refuge explanation directly. Completed cards use the translated title and concise reward or resolution, without duplicated completion labels or raw English objective fragments. |
| 19 | A local recruiter lookup and unguarded briefing mutations allowed Reedport to continue Greenwood. Restrict the lesson, credit and Captain entry points to the Vale, retaining regional services and the way home. |
| 20 | Remove the first-build cost detail from character selection. Preserve the explicit Captain skip confirmation and the underlying economy. |

## Earlier verification on v4

Focused suites below passed during implementation. Run each with node tests/NAME.test.cjs. The visual suite used Playwright Chromium with CHROMIUM_EXECUTABLE set. Regenerate offline fingerprints with node scripts/build.cjs after future runtime integration. The dev.348 loader is already in this draft.

- Progression and menus — tutorial-guidance, tutorial-quest-chain-ui-v092, tutorial-quest-chain-v092, tutorial-board-gather-ui-v092, companion-onboarding-ui, refuge-onboarding-ui, field-onboarding, millhaven-onboarding, npe-onboarding.
- Presentation and navigation — adaptive-hud, navigation-map-stage5, navigation-map-visual, skill-journal-ui, ranger-gear-draft. Obsolete walking, repeat practice, premature healing copy and paired Ranger expectations were removed. Independent checks and the Ranger-specific suite remain.
- Lifecycle — persistence-safety, scene-transition-lifecycle, startup-update, pwa-release-id and service-worker (19 offline checks).

On the integrated dev.348 baseline, reran tutorial-guidance, tutorial-quest-chain-ui-v092, startup-update, adaptive-hud, pwa-release-id and service-worker. All passed. The additional tests/campaign-entry-browser.cjs run passed with active WebGL2 through a fresh Ranger, simulated background and Continue, save reload, canceled replacement and reload, and confirmed Mage replacement.

Controlled fresh-start probes compared all four classes in Normal and Developer. Non-Rogues now reach normal practice after briefing in both modes. Rogue starts with Charm. On the historical v4 runtime both supplied v4 exports restored with a paid Board and one book worth two percentage points. Existing paid saves do not replay the new debrief.

Phone-sized Spanish Chromium probes used local instrumentation with controlled positions and receipts. Canvas and active Pixi/WebGL2 showed the same Captain, excursion and Recall handoffs. The focused layout probe cleared competing notices and suspended the frame-skip emergency state after the busy software-rendered run produced a slowdown warning. The initial WebGL startup wait expired before the longer run succeeded. These checks do not certify performance. The map suite covered all five regions. The map-to-title probe left zero atlas toolbars. The earlier Captain follow-up was superseded by the Board and observer.

## Normal mode audit

**Confirmed on the release sources.** Using the Spanish creator in the production shell with a saved Developer Ranger present, all four fresh Normal classes on both c4e6281d and 13447f25 retained guided enrollment after restoration. Ranger, Mage and Paladin reached normal practice after briefing. Rogue reached Charm. The Developer Ranger reached Recall directly on both releases. These probes used the current mock DOM with each release's runtime. No player save was overwritten.

A separate phone-sized Chromium run with dev.348 source and active Pixi used one page for Developer Ranger → Normal Ranger → Normal Rogue. Controlled positioning at the Captain and native interaction produced the adventurer welcome and Charm respectively. Both Normal starts left the Developer save unchanged. This checks the mode switch, not an earned outing.

**Partial reproduction.** On both releases a real early Recall can skip the recommended warm-up. With an unvisited town it points to the Board for the tour. In controlled Ranger runs, visiting the Board, Supplies and acknowledging the Refuge before Recall advanced straight to the Barracks briefing. Separately, ordering a legal independent build after briefing and moving its worker to the site for completion activated the Codex chapter without combat or the tour. These are permitted shortcuts. None removed guided enrollment or explained the full advanced Barracks menu in a fresh guided Normal run.

**Original session unresolved.** The later Normal Mage save has enrollment, normal and charged receipts, Recall practice and completed company and Board chapters, but no recallBriefed flag. This is consistent with direct Recall. It cannot establish action order or identify the earlier Normal session. The supplied Developer save is a Paladin, not the initial Ranger. The two Mage reports identify dev.347. Neither reports the original failing run. If it recurs, compare the running commit, mode, class, new versus continued state, enrollment/skip, actual visits and first construction before changing progression.

## Update delivery audit

- [Pages run 51896960007](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/51896960007) completed packaging and publication. The live Spanish Playtest tools panel showed dev.348 / 13447f2 before and after reload. The cloud browser showed a saved level-one Ranger, but fresh entry and Continue stayed on the loading screen during observation. Treat this as a separate launch observation for #1006. The live Captain was not verified there.
- Local release replay used the two Git snapshots, pinned Pixi vendor and production release stamping, served under the project subpath. Desktop index and the phone.html wrapper each upgraded from dev.347 to dev.348 on reload and reopened offline. The active commit and release cache agreed. Cached index, phone wrapper, phone game, app, build info and Pixi implementation matched the new release bytes on both paths.
- In a separate phone-wrapper replay, advancing the wall clock by four hours and dispatching visibility and focus events at the title retained dev.347 with no new worker request during observation. Reload installed dev.348. The foreground handler can show the title without rerunning startup. Browser-driven update discovery can still occur. A real device may also discard the document. Elapsed time alone does not identify which happened.
- The synthetic check previously read false even though live and stored gold were both 42,424. In three minimal probes the installed Playwright harness returned the first async false before a later truthy result. Polling resolved page values verified automatic reload and save retention on desktop and phone. No production update or save logic changed in this audit.
- The same false result hid a stale multi-tab expectation. The first game owns the save lock. A second game selecting Install from Settings should show the protected-save warning and leave the worker waiting. The browser test checks that guard, then sends the activation message directly to the waiting worker as a separate simulation. The active game must keep its document, read assets and retain 53,535 gold through an explicit reload. This does not establish that a read-only tab can install through Settings.

The automatic check can keep an older installation playable when offline or when checks exceed their time limits. Neither a successful deployment nor a later correct launch proves what the original iPhone session ran. Physical suspension, that device's historical adoption and a fully earned campaign remain unverified. The separate historical cooldown fixture requires v0.8.118 and was not used for the release replay.

## Evidence index (PR conversation comment IDs)

01 8015371142; 02 8015455817; 03 8015600744, 8016131773; 04/08 8015652830, 8016091707; 05 8015820636, 8015858955; 06 8015915081, 8015966303; 07 8016039581; 09 8016161013, 8016229425; 10 8016202124; 11 8016290125; scope 8016333894; 12 8016397475, 8016438290; 13 8016506770; 14 8016671819; 15 8016759290, 8016776521; 16 8016814470, 8016927986, 8017004441; 17 8016858254, 8016951326; 18 8016927986, 8016951326.
