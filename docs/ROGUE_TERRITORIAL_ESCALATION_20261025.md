# Rogue tactical escalation: territorial refuge and emergency calls

Status: PR #453 merged and published on 2026-10-25 (merge `968f3493a48e1bcaf17ce6f70f9790ff9b8ed8be`); two-second cadence adjustment proposed separately.

## Motivation

Two level-three Goblin Ringleaders in Greenwood Vale faced a level-four hero and two companions after local Goblins had been cleared. Repeated Gang Boss Smoke Trick casts by actor IDs #1655 and #1656 exposed the cast-frequency gap and compounded earlier unlimited party Slow debt. The Slow cap was separately fixed in PR #451.

## Contract

- Level 1: original 750-unit local support awareness, route checks, anchored group reasoning.
- Reassess the combined group's numbers and level disadvantage independently from Rogue eligibility.
- Level 2, field only: remember occupied native enemy homes out to 1,800 world units; maximum path length 3,000; the player must remain within 950 units of the retreating actor. Follow valid collision-aware paths and protected-town rules. Allies may coordinate on the same distant refuge. A 65% active extended-retreat damage reduction replaces (does not stack with) normal 50%; keep piercing rules.
- Covering Rogue moves remain independent from locomotion, do not steer the actor back to the player, and in the original PR #453 implementation respected a minimum three-second interval between actual Rogue casts regardless of entry path.
- Level 3: Ringleaders with insufficient support and no available retreat can call 2 or 3 ordinary same-species guardian reinforcements (50/50 roll), at most 3 living per owner and with a 16-second replenishment cooldown. In main and side dungeons, exhaust local regroup then call directly instead of leaving the interior. Field encounters call only when both search levels fail.
- Summoned guardians have ordinary stats and guardian role; they earn no XP/crowns, never contribute to kill streaks or spawn another Ringleader, cannot recursively call reinforcements, and are retired when their Ringleader dies/disengages.
- **Clearing a main dungeon:** preserve the original normal-boss-victory condition **and the no-living-guardians condition**. A living emergency guardian counts as a defender and blocks clearance. Defeating its summoning Ringleader dismisses those owned guards, but any surviving unrelated Ringleader or guardian still blocks clearance.
- **Secondary/side dungeons:** these do not have a boss victory condition or an implemented standalone first-clear reward system. Do **not** introduce a new premature clear flag or award; summoned guards remain actual defenders. When secondary-dungeon clear/rewards are developed, all living defenders (native and called) must be accounted for.
- Preserve authored boss/captain mechanics and their separate summons.

## Merge gate

Review automated focused CI and a reproducible build, with tests covering paired Ringleaders, distant occupied posts, defensive movement, cooldown enforcement, both summon outcomes, owner cap and cleanup, boss-victory preservation, live summoned-defender clearance blocking, Ringleader-owner death, side-interior rewards remaining unimplemented, save compatibility, and no progression leakage. Do not launch whole-game/phone/browser CI without owner permission. No merge/deploy as part of PR preparation.

## Follow-up balance decision — 25 October 2026

The director clarified that the October 20 PR #330 reduction from 6 to 3 seconds, including removal of the isolated-monster once-per-encounter veto, was intentional: isolated monsters should get repeated useful chances at Rogue moves. The uniform three-second cast-floor introduced by #453 stopped the unintended sub-three-second path-bypass, but the director requested a **two-second** safeguard as a more conservative restriction.

**Implementation for the follow-up PR:** use `tacticalFoundation.moveCooldownSeconds = 2` for **both** the Rogue decision/reuse clock and the actual cast-to-cast minimum; reducing only the latter would not improve real frequency because the existing decision timer would remain three seconds. Preserve the same eligibility, no unfinished telegraph/motion/aim, legal range/line of sight, warnings, role-specific move identities, Slow strength/duration and party four-stack Slow cap, defensive retreat and reinforcement budgets. The minimum is measured from successful cast initiation, not between hit events; actual casts can be slower when waiting for warnings, decisions, travel or legal targets.

**Tradeoff:** Goblin Ringleader Gang Boss Smoke Trick retains the authored 1.1-second warning and 2.7-second Slow base (+0.25 shared bonus = 2.95 seconds). Two-second reuse makes overlapping Slow possible on repeated successful hits; that is part of Rogue defensive pressure, not permission for unlimited stacking. PR #451's independent party Slow stack/debt cap remains unchanged. Focused regression coverage must establish two-second positive and pre-two-second negative boundaries, genuinely isolated actor repeatability, night/boss roles, Slow/save compatibility and reproducible PWA build. The historical PR #330 choice remains documented, not silently overwritten.

### Director clarification: withdrawal is the objective, casting is cover

An outmatched ordinary monster is **not** supposed to stand still repeating its Rogue trick. Tactical choices first check reachable local allies, then occupied regional posts, then (for Ringleaders) emergency reinforcements. If those options fail, ordinary monsters withdraw in a finite **escape** only under genuine numerical or wound pressure, not merely because the hero's level is higher. Healthy monsters facing a lone outleveling hero keep fighting. Legal two-second Rogue casts can cover a moving retreat, but a covering maneuver cannot dash back at the pursuer when its warning releases. Gap-closing Rogue dashes instead remain available during supported offensive fighting and counterattacks. Retreat remains bounded by movement, distance and stuck constraints; Rogue casts are opportunities, not commands to cast whenever the timer expires.

Field bosses and captains may seek occupied posts of **ordinary or elite monsters** (including a rare boss-to-captain or boss-to-boss regroup), but only within a modest additional reposition budget of 340 world units for bosses or 400 for captains, plus their established territorial restrictions. This must never trigger a routine boss/captain **escape**, health restoration, or disengage on regroup timeout. If no support exists, a leader returns control to its native combat AI in a temporary defensive stance, rather than retreating endlessly or resetting the fight. The original encounter leash still governs genuine player disengagement. A static captive guardian whose reinforcement options are exhausted moves toward its actual captive specialist for a final stand. Roaming bosses remain tied to their patrol interception site and their existing mobile captive follows them. Dungeon bosses remain restricted to their rooms. Keep native patrol, recovery, attack cadence and rescue systems authoritative. This is not permission to have solo monsters farm Slow effects in place.


### Existing captive systems verified before extending elite tactics

This PR **reuses**, rather than rebuilds, the following already-shipped contracts:
- `src/prototype/navigation.js`: the same Mira NPC follows the real Thornfang during patrol, combat and return; the captive is not a party member or attack target.
- `src/prototype/cindermaw-combat.js`: Vera follows Cindermaw's real movement during combat/inspection using the existing collision-aware follow path. Existing repair/escort responsibilities, player non-targetability and release gates are unchanged.
- `src/prototype/boss-combat.js`: native field boss recovery transports the same captive/escorts with the original encounter without spawning a duplicate or completing the rescue.
- `src/prototype/engine.js`: boss defeat and specialist rescue remain separate, including the captive's real waiting position after a roaming boss is defeated.
- Existing `tests/snapshot-thorn-patrol.test.cjs`, `tests/snapshot-vera-inspection.test.cjs`, `tests/roaming-boss-interception.test.cjs` and `tests/field-onboarding.test.cjs` already lock these contracts.

The narrow addition is decision authority under pressure: elite field defenders may rally ordinary native monsters inside a bounded area centered on their actual defensive post (a patrol interception point for a roaming boss), and captive guardians with no help may physically return to the extant static cage position. Existing NPC movement, damage immunity, save/respawn semantics, boss mechanics and quest release scripts must not be replaced. The 2-second Rogue ability opportunity is a covering option, not a standing combat loop or a substitute for the captive-defense goal.

### Deferred follow-up

TRUE-form regional hunting patrol and spawn-origin circuits were explicitly deferred to [issue #457](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/457). This PR does not implement that behavior.

### Acceptance checks for conservative combat behavior

- A full cast-resolution test must prove withdrawal covering attacks cannot lunge inward; a non-withdrawing supported dash must still lunge legally.
- Unsupported bosses and captains (including roaming captive guardians) remain in combat with their current HP; neither the no-help fallback nor reached-refuge timeout may invoke an automatic full-health disengage.
- Leader reinforcement can include another elite, but only within the tighter retreat movement budget and native territory/route/town restrictions.
- A healthy outleveled ordinary monster facing one hero does not enter escape; genuine party numerical pressure can still trigger finite ordinary escape.
- Focused tests should include at least one route-follow progression with the native world router/follower instead of a fabricated straight-line route.


## 14 December 2026: trapped field enemy and surrender pilot (PR #924, unmerged)

Owner report on dev.294: 59 of 60 basic-hit positions for one Goblin Ringleader coincide at (1480.47,1879.92); 10 emergency calls and 11 anonymous resets. Baseline diagnostic on exact source `61e3b0c2`, test-only commit `1467ac87`, [successful CI](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49428550561): three deterministic Vale terrain/scenery probes find five empty refuge paths, and the isolated leader stays in thinking for 30 seconds. Terrain-only control permits movement and a later normal anchored disengagement. This is not the exact saved player battle. Original first diagnostic failed before running because Rogue admission was omitted; corrected without modifying baseline runtime.

Owner approved surrender, player feedback, durable white-flag status marker and neutrality. The draft pilot keeps the completed negative local-route candidates within their transient decision and resumes the pending route rather than replacing it; preserve occupied-post search and 16s reinforcement cadence. An eligible field mob/Ringleader that fails its finite escape while its target stays within 480 units no longer resets solely because the escape stalled or timed out. If badly wounded (existing threshold), outnumbered and genuinely hero-participated, it surrenders; otherwise resumes native fighting. Genuine separation beyond 480 retains existing escape/reset. Bosses, captains, dungeon/treasury/side guardians, scripted posts, summoned actors, night-only enemies and Arena are excluded from surrender; do not replace boss victory/rescue requirements. This pilot is not a redesign of all encounter reset rules or a general performance sprint.

Surrender preserves positive HP, marks the actor neutral, pays ordinary defeat rewards and patrol credit once using existing per-life receipt, does not count as a kill or create a kill streak, and cancels its attacks, hazards and owned guards. White flag uses the shared Canvas/Pixi status pass, remains as long as the actor is neutral, and replaces hostile status glyphs. Existing v4 saves need no new schema; a present surrender flag must describe a valid neutral living ordinary field actor with a paid receipt. A native pack's ordinary 60-second out-of-range renewal begins a new encounter, never revoking the flag near players; resolved generated Ringleaders remain visible/neutral nearby and retire after the party moves beyond 750, allowing subsequent cohorts without retaining endless neutral history. These lifecycle boundaries are engineering defaults for review, not an approval to remove the existing world/campaign gates. Native tests must cover real scenery, bounded candidate failure, neutral/reward/save restoration, native pack/cohort lifecycle, exclusions, and status presentation. Physical owner and browser visual acceptance remain separate. No merge or publication authorized.

Owner authorized conditional merge on 14 December 2026 after successful validation. Reconciled with Paladin artwork main `d4c44ea5` via `f8ac51f3`; source paths did not overlap and generated service-worker fingerprints preserve both changes. Require exact-head focused checks and build. Merge authorization is not separate Pages publication authorization; retain code-only `[no-pages]` protection.

### Candidate validation finding and correction
Exact-head focused CI [49430427436](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49430427436) passed the initial surrender suite, but the diagnostic log established two independent 12-second no-progress watchdog resets while the leader was anchored and taking legal repeated damage at a 175.5-unit distance. Do not merge solely on green checks: added the missing native assertion and restricted the watchdog exception to eligible field opponents receiving recent real damage from a living legal in-range attacker outside town. Preserve normal no-progress reset outside that situation, and never alter boss/captain gates. Region travel also skips the generic heal/reposition for surrendered actors so their state remains consistent with v4 snapshot behavior. Desktop Pixi startup/preload checks failed on the prior head; those failures are not proven unrelated, and must remain visible rather than waived. Await corrected head checks. Extended-refuge frame stall work tracked separately in #925.
