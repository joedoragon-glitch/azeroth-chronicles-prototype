# Adaptive HUD, town safety and mobile controls

## Current controls

The #944 baseline shipped in dev.307. #954 and #965 revised the tutorial and controls. #993 added separate normal and charged rows, with position and size adjustments in #996 and #998. [Ranger #999](DECISIONS.md#ranger-playtest) is a five-column playtest. The earlier eight-column measurements predate that trial. Neither layout is a mandate for future class changes.

[Player controls](../README.md#controls) · [Controles](../GUIA_EN_ESPANOL.md#controles-básicos) · [Input and queue](SKILL_QUEUE_FORMS_DEV139.md) · [Current lessons](NPE_ONBOARDING_20261214.md)

## Phone skill feedback · #993

The split grid on phone and desktop now has a bottom-up recovery fill, numerical countdown and a fixed, nonmodal description above both rows. Quick taps commit on release; hold one second to inspect the current form, with existing condition glyphs inline. No cast or queue on inspection. Native preparation begins on confirmed release and retains its full duration; no extra hold threshold. Select the description to open the corresponding Journal entry. Desktop also supports hover. Only keyboard controls retain the historical tap/hold behavior. Town, menu, transition and adaptive visibility contracts still apply.

## Skill feedback · 19 December 2026 · merged #965 (keyboard behavior retained)

A ready skill counts preparation from first contact. A critical that bypasses Dizzy uses the usual ready state. Keep normal input or an existing queue request. Never reveal the pending roll or start an unrequested cast. Show the hero bar, charge effects and skill charging state only after the existing 350 ms hold threshold. A 650 ms preparation therefore first appears about 54% complete. Keep normal taps below 300 ms and cancellation from 300 to under 350 ms. A queued normal action shows its queue status alone. A queued charged action shows preparation when it starts, without a second hold delay.

## Companion healing and the skill grid · #964 incorporated in #965

The owner retired the on-screen Heal action. Earlier Heal visibility and emphasis requirements below are historical. Keep automatic party triage, low-health feedback and the class-specific bindings. The Ranger has no manual Field Treatment or Arrow Volley button. With mana disabled there is no support row. Keep each learned form in its assigned row and column. Keep Recall, Target, Squad and Interact where they are. Moving commands above the skills is a possible future decision.

Historical Spanish Chromium check at 912 × 420 with an active Ranger confirmed one learned skill and eight learned skills both end at y=412. The full grid spans y=306–412. The canvas received hit tests above each grid and a critically injured hero received automatic healing without input. Physical-device comfort remains unverified.

## Floating movement follow-up · #962 published in dev.316

The owner reported missed movement starts inside the bottom-left area. In a Chromium field fixture with the adaptive controls revealed, 17 of 240 unobstructed sample points failed on both 800×375 and 740×360. The former 10-pixel padding rejected touches that reached the game canvas. A held world contact also prevented movement on all three tested layouts.

Downward and diagonal starts often landed above the old cutoff. Use one floating start area on the world canvas, the left 40% from 20% of the screen height down to the bottom. Actual HUD buttons retain priority. The ring appears on contact. A drag that starts outside cannot take over after crossing the boundary. The same hold rule applies inside and outside the joystick area. A drag beyond 7 CSS pixels commits to steering even after returning to the origin. A second finger can steer while a world touch is pending. Enemy selection can coexist with steering. Fresh primary touches recover from a missing release. No change to Interact distance, movement speed, combat or saves.

**19 December targeting decision.** On release, a touch lasting at least 350 ms orders travel to reachable ground or a single approach to the selected enemy’s basic attack range. Short ground taps leave current orders alone. Short enemy taps lock without approaching. NPC taps still interact or approach. An intentional drag, cancellation or second finger using a command prevents the resting joystick thumb from ordering travel. A second finger targeting during steering can only select. Keep the existing touchMove preference key and desktop mouse behavior.

Keep the original hit on pointer down and existing overlap scoring. No wider search, recent-position cache or assisted retargeting. See the [combat decision](HERO_SKILL_RANK_BALANCE_20261214.md). The Target button retains its separate 550 ms lock gesture, and intentional skill approaches, automatic basic fallback and Mage Interrupt selection remain independent. Preserve its form-specific charge targeting alongside #962's hold check. Tests cover the 349/350 ms boundary and overlapping enemies in `tests/touch-orders.test.cjs` and route preservation in `tests/navigation-stage2.test.cjs`.

Reproduce with `tests/floating-joystick-browser.test.cjs` and `tests/adaptive-mobile-hud-integration-browser.test.cjs`. The expanded grid had zero misses in 3,966 unobstructed starts across 912×420, 800×375, 740×360 and 844×390 left-hand. Allow rendering between rows so thousands of synthetic contacts do not block the game loop. The grid uses synthetic pointer events with real browser layout. Chromium touch input separately covers downward and both diagonal starts at 23% of screen height, crossing from above, a stationary thumb, quick ground taps, concurrent contacts, NPC taps, drags and release. Physical iPhone acceptance remains open.

## Merged #954 continuation — 19 December 2026

The merged #944 gameplay rules below remain the baseline. Earlier implementation tasks and resume instructions are historical. The floating joystick controls field movement. All phone menus, NPCs and submenus use direct selection and scrolling. Early Recall must leave the first field skill accessible on meeting enemies outside town even during the tour. See [current evidence and acceptance gaps](DEVELOPMENT_STATE.md).

## 17 December 2026 — approved definitive Adaptive gameplay HUD (merged #944)

This section supersedes October's Classic-default, Fixed-default, indefinite dual-mode and no-hiding presentation requirements for the shipped interface. Historical descriptions and evidence below remain valid for their dated implementation, not instructions to retain obsolete behavior. The owner approved the following design for #944; `a79c0bb` is the historical pre-redesign baseline, not the current runtime. The goal is a clean world view without lost input, hidden required tutorial controls or surprise changes to gameplay.

- Adaptive is the default. Existing players migrate to Adaptive with the applicable authorized update, including old explicitly saved Classic choices; Classic is transitional and intended for eventual retirement. Floating becomes the default and Fixed gameplay joystick is retired, including migration of existing Fixed choices. Preserve independent handedness, keyboard bindings, touch/mouse settings and v5 campaign saves. The 18 December decision in #954 retires the menu stick and Confirm. Tap menu entries directly. Desktop movement remains unchanged.
- Fresh Normal/Nightmare game: follow the class-specific introduction and the early inspection exception below. Use the existing native NPE events and persisted lesson facts; Rogue's legal combat/Charm sequence differs. Do not reenroll legacy campaigns, rehide skills because of a reload after the introduction, create a forced combat encounter, or fake tutorial completion. Preserve existing learned-only slot visibility: rank-zero slots already receive .locked and are hidden by both phone and desktop CSS. Do not implement that twice.
- After introduction: hide hero skill buttons inside the actual native town protection boundary. Outside town, learned skills remain recognizable and usable but substantially more faded in peaceful exploration than the existing background-only treatment. Restore full emphasis for imminent danger, combat, relevant lesson, preparation/charging/queue and a touch of a faded button. The same touch retains native activation: phone quick tap release selects its explicit form; one-second holds inspect without casting. No wake-only tap. Fade again after the appropriate quiet interval. Reserve five columns for Ranger and eight for each other class, even with one learned skill. Use the class mapping with 52 × 46 CSS pixel targets, reducing width only when needed for narrow screens. The gold upper row identifies charged forms. Omit ready-state abbreviations and keep countdown and queue feedback. Never compact or recenter the bars on unlock. Preserve readable cooldown and queue information.
- On entering town, cancel the hero's ongoing charge and all prepared/queued hero skills without release or subsequent execution, including a later pointer/key release. Preserve actual cooldowns, already-applied effects, movement and companion orders. Exiting town restores visibility according to context, never the cancelled intent. Reuse existing town geometry and cancellation mechanisms; no town redesign.
- Recall, Target and eligible Squad controls keep predictable existing screen positions, not the moving floating anchor. Reveal immediately on accepted gameplay joystick contact (even before movement); keep visible while held. On release, keep eligible buttons available for **exactly four seconds before fading out and hiding**. A new joystick contact renews the lifecycle. This rule applies even during combat; threat alone does not reveal them. During the reveal interval, peaceful field controls are substantially faded, combat controls fully prominent; touching a faded button restores prominence and performs its ordinary action on the same gesture. After skills are introduced, a learned Ranger Rally keeps the shared command visible in the field without the joystick. Preserve native eligibility, held Target/command gestures, active Recall countdown and tutorial-required access; no invisibly live hitboxes. Do not cut off an accepted gesture at the expiry boundary. Owner replaced the proposed five-second reveal grace with four; native five-second Recall gameplay duration is unchanged.
- Hide Recall/Target/Squad in town as ordinary policy; explicitly reveal the Captain's required Recall practice in town regardless of joystick timeout, using the native practice completion receipt. Required Target instruction likewise must be discoverable, not time out before the learner can perform it. Active countdown/gesture handling must respect town hiding and tutorial exception without changing Recall mechanics. Preserve the actual Squad Rank-3/context eligibility.
- Keep automatic companion healing independent of joystick reveal. Interact is independent of joystick and remains available whenever native interaction range/availability permits, including town. Existing Interact behavior already implements this; reuse rather than duplicate it.
- Slightly reduce the visible floating joystick's opacity, retaining clear ring/thumb feedback; exact opacity, and fade duration are implementation tuning, not owner-specified numbers. Retain direct menu interaction, safe insets, handedness, reduced-motion support, both languages and renderer independence.


### Tutorial and menu ownership

The actual hero panel is the Adventure button on both platforms. Keep Escape, keyboard focus, the update action and safe insets. During guided field practice, the inspection hint can reveal learned forms before an enemy is nearby. Check the current lesson, combatIntro and earlier control receipts in [presentPhoneActions](../src/prototype/app.js). Do not require an actual cast to reveal its button. Rogue has a separate Charm prerequisite and a menu bypass. Warnings can temporarily replace teaching text. Record normal and charged executions separately. Early Recall earns only its own credit.

The first earned level offers Talents via the notice and Adventure. Keep the Character and keyboard routes. Preserve warning priority and recheck available points. The opening premise, movement lesson and initial Charm guidance may use extra safe width in their own contexts. Keep ordinary notices clear of actionable controls.

**Guided construction changed in #965.** The [Millhaven bend](NPE_ONBOARDING_20261214.md#first-barracks-at-the-millhaven-bend--19-december-2026--shipped-in-965) supersedes free site selection during this assignment. In [engine.js](../src/prototype/engine.js), guidedBarracksSite restricts construction itself. Check tutorialBarracksEligible, findBarracksPlot and the actual build action, including labor, active Recall, threat, gold and a lawful Charmed worker for Rogue. Recheck before highlighting or accepting the action. Preserve independent builds, skips and old saves. The Board lesson requires a separate route choice.

### Deferred workstream: Regional visual pass and town protection

Protection has two distinct effects. The outdoor town check hides Adaptive skills and cancels hero intent on entry. Millhaven alone blocks party offense when the hero shelters and blocks attacks by sheltered allies. Check inTownProtection, inMillhavenSanctuary and townBlocksOffense separately. The healing boundary is strict, below 390 units in Millhaven and 170 elsewhere. The arena and interiors are excluded. Preserve defensive support and the protected Thornfang return without making ordinary returns uninterruptible.

| Purpose | Other towns | Millhaven |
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

The table compares ordinary regional thresholds with the Millhaven override. Keep the independent live threat check. Verify actual walkable approaches and service footprints, settlement roads, legal construction, hostile spawns and historical save positions. Thornfang’s patrol, Mira escort and interruption after a completed town reset need separate checks. Noncircular protection is permitted if warranted. No blanket town expansion was approved.

The [original survey and HUD checkpoints](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/36ddef79fee11f01b144875268d20a8f0740d640/docs/ADAPTIVE_MOBILE_HUD_IMPLEMENTATION_20261027.md) preserve the December 16 town measurements, the October controls, earlier approvals and test logs. Compare [regional visuals](REGIONAL_ART_968.md) and [Greenwood changes](GREENWOOD_COMPOUND_RELOCATION_20261221.md) before reusing any coordinates. The [survey script](../tools/greenwood-layout/town-safety.cjs) measures geometry. Reaching a service does not prove continuous protection.

## Verification and remaining acceptance

The [#944 focused run](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/50098962954) passed 83 suites and the offline build. The [separate desktop switch timeout](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/50095037073) remains adverse evidence for that revision. Do not attribute it to the HUD without reproduction.

Use input and adaptive HUD checks for visibility, timing and preferences. Check town entry during preparation, stale key release, two-thumb use, held commands, early Recall, disabled travel, left-handed play, both languages and resumes before and after a lesson. Check the upright wrapper as well as landscape. Separate controlled browser captures from earned four-class play and physical-device acceptance.
