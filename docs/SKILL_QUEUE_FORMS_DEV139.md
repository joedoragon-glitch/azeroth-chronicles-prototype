# Hero skill queue — Part Two draft dev.321

The queue handles cooldowns so players can focus on positioning and timing. These rules supersede the original dev.139 lifecycle and gesture timings.

## Player behavior

- Desktop: tap a cooling skill for less than 0.30 seconds for normal. Hold for at least 0.35 seconds for charged. Releasing between those thresholds cancels the gesture. Phone: tap the lower Normal or upper Charged button for that slot; holding does not select another form. On both, charged requests still require full preparation after recovery.
- Store up to 16 requests. Resolve the oldest eligible request first and preserve order within each slot. A manual move overrides automatic approach.
- Hero requests survive brief retreats and Recall. Six consecutive seconds outside combat clear the queue. Re-engagement resets the count. The same window applies before first contact. Menus, pause and background time do not count. Entering protected town, changing zones, dying or reloading clears requests immediately.
- If an attack needs a target, give the existing warning once and keep its place within that slot. Other ready slots can fire. A missing target costs no cooldown. A charged request that loses its target must prepare again. Temporary incapacitation suspends dispatch. An actual interruption consumes only the interrupted preparation.
- Confirmed hero requests survive the map, Skill Journal and focus changes. Unfinished contacts can be cancelled. Silence, Concussion, forced Scatter, death-roll capture and Keeper holds suspend the queue. The separate companion Heal retains its own rules.

The shell checks combat using the existing mana combat rule at 0.1-second intervals while requests exist, with a final check at expiry. A waiting request retries at most once every 0.125 seconds. No new background loop or save fields.

Verified with production-shell tests in `tests/hero-queue-grace.test.cjs` and 64 Chromium cases in `tests/skill-queue-forms-browser.test.cjs`. Device comfort and integration with #965 remain open.

## Phone-only split skill bars — 23 December 2026

Owner approved one-tap Normal (lower) and Charged (upper) buttons. Preserve individual and shared cooldown relationships, queue capacity and ordering, native interruptible preparation (normally 0.65s; advanced skills retain their longer times), target and protected-encounter rules. There is no extra 0.35s added to preparation. Normal/charged feedback belongs to the corresponding button. Learned ranks, save format, desktop hotkeys and tap/hold input are unchanged. Reuse the existing phone presentation mode, both phone layouts, adaptive visibility and Rogue Charm concealment. Draft PR #993 (dev.337). Focused Chromium coverage: explicit Normal/Charged dispatch for all eight slots, no duplicate contact, independent/shared cooldowns, preparation deadlines and early interruption, mixed queue order, rank visibility, four classes, portrait/landscape and both layouts, English/Spanish readouts, and switching to desktop. The existing 64-case gesture suite now checks the preserved desktop contract. The native NPE, Adaptive HUD, queue-grace and charge-interruption regression checks passed locally. WebKit smoke expectations were updated, but WebKit and physical-device comfort are not established. The historical full-browser matrix contains single-button phone gesture and legacy combat assertions; its phone-specific expectations are superseded by the focused test and require migration before a separately authorized matrix run.

## Ranger companion Heal

The owner subsequently added one-tap queuing for the companion's Heal. The existing Heal button, H shortcut and applicable world mouse command call the same request method. If no unsilenced ready Ranger can heal and an active living Ranger is cooling down, one transient hero-directed request is retained. The button remains actionable during cooldown and shows QUEUED/COLA with its remaining time. Repeated taps never add requests or change the recipient.

The first eligible Ranger resolves it before automatic ally triage, using the existing heal amount, five-second effect and that caster's ten-second cooldown. A ready normal Heal retains its existing hero-priority/ally fallback behavior. A **queued** request only heals the hero: full health or existing Heal coverage at readiness clears it without another paid cooldown. Silence/held casters cannot release early; another ready valid Ranger may satisfy the request. With no active living Ranger, the pending request clears. Recall, shell input clearing/menus, real hero defeat, zone/hero changes, challenge transitions and reload cannot preserve a ghost request.

`party.js` owns the transient WeakMap and resolution at the start of existing automatic support, after real cooldown recovery; no new timer loop, saved fields or parallel healing system. `app.js` owns existing control routing and queued feedback. `tests/ranger-heal-queue.test.cjs` covers real-tick expiry across all three hero classes, explicit hero priority, duplicates, ready casts, absence/fallen/reserve casters, Silence, multiple Rangers, healthy/covered hero, Recall/death/zone/challenge and snapshot/reload. The original Ranger support-feedback suite also passes. Actual Heal button/key routing, preservation of independent hero requests, cancellation and bilingual queue feedback are included in the 63-case browser evidence.

## Historical dev.139 verification

`app.js` owns gesture classification and existing queue dispatch; thresholds are in `rules.chargedSkills.queueInput`. `hero-presentation.js` retains number-only markers with form colors and the shared CSS fits feedback in the existing buttons. No engine, encounter, enemy AI, world, saved progression, damage, authored art or underlying skill timing changes.

Focused real-shell coverage: `tests/skill-queue-forms-browser.test.cjs`, evidence/captures in `tools/visual-review/skill-queue-dev139/`. Covers all eight slots and both forms, all three classes' tap/brief-hold/full-hold, near-expiry recognition, threshold boundaries, repeated-tap non-upgrade, long-frame hold recognition, genuine touch, mouse and keyboard events, independent mixed requests, repeated input, wrong/cancelled contact, Recall/menu/retreat, nonlethal charge interruption, real same-hero defeat/recovery, death/zone/reload, English/Spanish phone feedback and desktop sublabel fit. All 63 focused cases pass with no page errors. Existing charge-interruption, 54 charged-opener scenarios and cooldown-only behavior suites are reused/passed separately. No broad CI, repeated full-game/device suites or actual-device FPS claims.

## Historical dev.139 delivery

Published in PR #375 as `ef7b0b849859f8bc355e3c40710d1cd3fa128a38`. Package-only publisher run [39661237073](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/39661237073) succeeded. Candidate `7a55016d054505dce8a12c4d814309a70b5ba0d3` has exact local/remote tree `42a6c45b66ca401f6c019d7249866e8134657b0e`. The exact public build and ten checked runtime resources match the prepared source; [publication receipt](evidence/SKILL_QUEUE_DEV139_PUBLICATION_20261021.json).

Normal `pages.yml` is restored byte-for-byte and the temporary publisher removed in closeout. No broad CI/full-game/device suites ran. Existing charge-interruption, 54 charged-opener and cooldown-only evidence was reused; Ranger domain/support-feedback, 63 focused browser input/lifecycle cases, generated/syntax/build and locked changed-source formatting pass. Owner phone comfort/gameplay remains for Joel's own play; no FPS claim or further automatic work. No implementation or publication task remains for this release.
