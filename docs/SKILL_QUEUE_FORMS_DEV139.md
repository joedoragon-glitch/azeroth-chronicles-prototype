# Hero skill queue and companion commands

The queue handles cooldowns so players can focus on positioning and timing. These rules supersede the original dev.139 lifecycle and gesture timings.

## Player behavior

- Keyboard, for keys with two learned forms: tap a cooling skill key for less than 0.30 seconds for normal. Hold for at least 0.35 seconds for charged. Releasing between those thresholds cancels the gesture. Mouse and touch: click or tap the lower Normal or upper Charged button for that slot; holding for one second reveals a description without queuing or casting. On both, charged requests still require full preparation after recovery.
- Store up to 16 requests. Resolve the oldest eligible request first and preserve order within each slot. A manual move overrides automatic approach.
- While approaching a queued skill target, an automatic basic attack can hit a nearby eligible enemy without changing the order or selection. [Covering fire tests](../tests/approach-covering-fire.test.cjs) exercise both forms across all classes.
- [Independent recovery](../src/prototype/hero-combat.js) applies to Paladin slots 1 and 3–8, all Mage and Ranger slots, and Rogue slots 1, 3, 5 and 8. In particular, either form of Skill 1 can recover while the other is used (#1023). These are internal slot numbers. The Ranger bars expose only the manual actions.
- Hero requests survive brief retreats and Recall. Six consecutive seconds outside combat clear the queue. Re-engagement resets the count. The same window applies before first contact. Menus, pause and background time do not count. Entering protected town, changing zones, dying or reloading clears requests immediately.
- If an attack needs a target, give the existing warning once and keep its place within that slot. Other ready slots can fire. A missing target costs no cooldown. A charged request that loses its target must prepare again. Temporary incapacitation suspends dispatch. An actual interruption consumes only the interrupted preparation.
- Confirmed hero requests survive the map, Skill Journal and focus changes. Unfinished contacts can be cancelled. Silence, Concussion, forced Scatter, death-roll capture and Keeper holds suspend the queue. The separate companion Heal retains its own rules.

The shell checks combat using the existing mana combat rule at 0.1-second intervals while requests exist, with a final check at expiry. A waiting request retries at most once every 0.125 seconds. No new background loop or save fields.

Verified with production-shell tests in `tests/hero-queue-grace.test.cjs` and 64 Chromium cases in `tests/skill-queue-forms-browser.test.cjs`. #965 has merged. Those earlier results do not cover later input changes or establish device comfort.

## Desktop and phone skill bars — 23 December 2026

The split bars from issue #993 shipped in #996 and supersede single-button pointer gestures. Normal and Charged occupy the lower and upper rows. Clicking or tapping activates the selected form on release. Keyboard tap/hold behavior and remapping remain intact. Full native preparation starts on confirmation without a second hold threshold. The HUD reads the native cooldowns and shared locks. In the [#999 Ranger playtest](DECISIONS.md#ranger-playtest), Field Treatment and Arrow Volley are automatic. Neither accepts manual reservations. Party Heal is a separate manual skill. Rally uses the companion command, with a 350 ms hold for Recall. The Mage’s chain labels and descriptions follow Waterball.

Hold for one second or hover on desktop for 450 ms to read a bilingual combat reminder. Release after inspection never casts or queues. Select the panel to open the learned slot’s Journal detail with the inspected form first. Back returns to the Journal. The Keeper’s Archive remains available. Cancel unfinished input on drag, focus loss, menu, town, death, zone or platform transition. Retain adaptive visibility, both phone layouts and Rogue Charm concealment.

Focused evidence belongs to #993 and tests/phone-split-skill-bars-browser.test.cjs, tests/skill-queue-forms-browser.test.cjs and tests/hero-skill1-area3-input.test.cjs. Physical devices and the broad browser matrix remain unverified. Historical single-button pointer assertions do not describe this design.

## Ranger keyboard mapping

The five columns are visual. [Default hotkeys](../README.md#if-you-play-the-ranger) address native slots, not columns. For the Ranger, keys 2 and 4 in the binding list select normal only, 3 and 7 charged only, and 5 is dormant. Slots 1, 6 and 8 support tap and hold once both forms are learned. With just one learned form, the key activates it directly. Use [the input handler](../src/prototype/app.js) for remapping and [the training and gear tables](../src/prototype/rules.js) for skill identities.

## Companion Heal command (H)

This command belongs to an allied healer. It does not override the Ranger hero’s Field Treatment. On desktop, H or a left click with mouse movement disabled requests a companion heal. Phone play uses automatic triage. The old on-screen Heal button was removed in #965.

When a living active healer is cooling down, one hero-directed request may wait. Further presses do not stack. At readiness, resolve a valid request before automatic triage. A healthy or already covered hero clears the request without spending another cooldown. Preserve the temporary request and cancellation rules in [party.js](../src/prototype/party.js). The request is separate from the hero’s skill queue and is never saved.

## Historical dev.139 verification

`app.js` owns gesture classification and existing queue dispatch; thresholds are in `rules.chargedSkills.queueInput`. `hero-presentation.js` retains number-only markers with form colors and the shared CSS fits feedback in the existing buttons. No engine, encounter, enemy AI, world, saved progression, damage, authored art or underlying skill timing changes.

Focused real-shell coverage: `tests/skill-queue-forms-browser.test.cjs`, evidence/captures in `tools/visual-review/skill-queue-dev139/`. Covers all eight slots and both forms, all three classes' tap/brief-hold/full-hold, near-expiry recognition, threshold boundaries, repeated-tap non-upgrade, long-frame hold recognition, genuine touch, mouse and keyboard events, independent mixed requests, repeated input, wrong/cancelled contact, Recall/menu/retreat, nonlethal charge interruption, real same-hero defeat/recovery, death/zone/reload, English/Spanish phone feedback and desktop sublabel fit. All 63 focused cases pass with no page errors. Existing charge-interruption, 54 charged-opener scenarios and cooldown-only behavior suites are reused/passed separately. No broad CI, repeated full-game/device suites or actual-device FPS claims.

## Historical dev.139 delivery

Published in PR #375 as `ef7b0b849859f8bc355e3c40710d1cd3fa128a38`. Package-only publisher run [39661237073](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/39661237073) succeeded. Candidate `7a55016d054505dce8a12c4d814309a70b5ba0d3` has exact local/remote tree `42a6c45b66ca401f6c019d7249866e8134657b0e`. The exact public build and ten checked runtime resources match the prepared source; [publication receipt](evidence/SKILL_QUEUE_DEV139_PUBLICATION_20261021.json).

Normal `pages.yml` is restored byte-for-byte and the temporary publisher removed in closeout. No broad CI/full-game/device suites ran. Existing charge-interruption, 54 charged-opener and cooldown-only evidence was reused; Ranger domain/support-feedback, 63 focused browser input/lifecycle cases, generated/syntax/build and locked changed-source formatting pass. Owner phone comfort/gameplay remains for Joel's own play; no FPS claim or further automatic work. No implementation or publication task remains for this release.
