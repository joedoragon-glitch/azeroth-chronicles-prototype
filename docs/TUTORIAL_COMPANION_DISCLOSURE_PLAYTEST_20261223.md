# Tutorial recovery and interface defects

## Draft #1005 · 25 December 2026

This replaces the Ranger-only checkpoint and the assessment-only status in [the investigation](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1005#issuecomment-8083195795). The branch contains gameplay changes. Main a8cb6320 had the same gameplay as published dev.347 c4e6281d. The subsequent Mage reports identify dev.347. The original failing session has no verified runtime revision. The draft subsequently integrated main d9e1d7bc (published dev.348, #1003). Tutorial changes remain unpublished and physical-device acceptance is pending.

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
| 17 | #965 offered the main story through Continue. Back closed the explanation after the Board had already paid. New completions save a one-time Millhaven Captain follow-up, eligible until Thornfang's key, Mira's rescue or peace. No mandatory turn-in, reward replay or forced boss route. A dungeon kill can awaken outdoor hostility while still level one. The exact kill in the report is unknown. Aggression rules are unchanged. |
| 18 | Localize the composed Refuge explanation directly. Completed cards use the translated title and concise reward or resolution, without duplicated completion labels or raw English objective fragments. |
| 19 | A local recruiter lookup and unguarded briefing mutations allowed Reedport to continue Greenwood. Restrict the lesson, credit and Captain entry points to the Vale, retaining regional services and the way home. |
| 20 | Remove the first-build cost detail from character selection. Preserve the explicit Captain skip confirmation and the underlying economy. |

## Verification and remaining acceptance

Focused suites below passed during implementation. Run each with node tests/NAME.test.cjs. The visual suite used Playwright Chromium with CHROMIUM_EXECUTABLE set. Regenerate offline fingerprints with node scripts/build.cjs after integrating other code, including the integrated dev.348 loader.

- Progression and menus — tutorial-guidance, tutorial-quest-chain-ui-v092, tutorial-quest-chain-v092, tutorial-board-gather-ui-v092, companion-onboarding-ui, refuge-onboarding-ui, field-onboarding, millhaven-onboarding, npe-onboarding.
- Presentation and navigation — adaptive-hud, navigation-map-stage5, navigation-map-visual, skill-journal-ui, ranger-gear-draft. Retire obsolete walking, repeat practice, premature healing copy and paired Ranger expectations. Keep the independent checks and the Ranger-specific suite.
- Lifecycle — persistence-safety, scene-transition-lifecycle, startup-update, pwa-release-id and service-worker (19 offline checks).

On the integrated dev.348 baseline, reran tutorial-guidance, tutorial-quest-chain-ui-v092, startup-update, adaptive-hud, pwa-release-id and service-worker. All passed. The additional tests/campaign-entry-browser.cjs run passed with active WebGL2 through a fresh Ranger, simulated background and Continue, save reload, canceled replacement and reload, and confirmed Mage replacement.

Controlled fresh-start probes compared all four classes in Normal and Developer. Non-Rogues now reach normal practice after briefing in both modes. Rogue starts with Charm. Both supplied v4 exports restored with a paid Board and one book worth two percentage points. Existing paid saves do not replay the new debrief.

Phone-sized Spanish Chromium probes used local instrumentation with controlled positions and receipts. Canvas and active Pixi/WebGL2 showed the same Captain, excursion and Recall handoffs. The focused layout probe cleared competing notices and suspended the frame-skip emergency state after the busy software-rendered run produced a slowdown warning. The initial WebGL startup wait expired before the longer run succeeded. These checks do not certify performance. The map suite covered all five regions. The map-to-title probe left zero atlas toolbars. Closing the book explanation still allowed the Captain follow-up.

Unverified — the earlier Normal/Rogue variation, actual device update adoption, physical iPhone suspension and a fully earned four-class campaign. The separate synthetic automatic-update readback timed out or failed despite matching live and stored gold in a diagnostic rerun. The historical cooldown upgrade requires a separate v0.8.118 fixture. No cache purge, updater rewrite, save migration or release in this branch. Check the running build and existing discovery flags before attributing any recurrence to delivery.

## Evidence index (PR conversation comment IDs)

01 8015371142; 02 8015455817; 03 8015600744, 8016131773; 04/08 8015652830, 8016091707; 05 8015820636, 8015858955; 06 8015915081, 8015966303; 07 8016039581; 09 8016161013, 8016229425; 10 8016202124; 11 8016290125; scope 8016333894; 12 8016397475, 8016438290; 13 8016506770; 14 8016671819; 15 8016759290, 8016776521; 16 8016814470, 8016927986, 8017004441; 17 8016858254, 8016951326; 18 8016927986, 8016951326.
