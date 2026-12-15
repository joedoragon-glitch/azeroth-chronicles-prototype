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


## 14 December 2026: targeted extended-refuge simulation stall maintenance (candidate)
Owner phone report dev.294 / 61e3b0c2: four enemy-AI synchronous stalls at game seconds 537.8/539.3/540.6/542.1 (422/396/403/373 ms; total work 430/396/410/381 ms). Each emits rogueExtendedRetreat and is followed by a 433/397/414/383 ms callback gap. Final sampled enemy AI p95 is 3 ms. Distinct later render spikes and one unattributed callback gap are not explained by this route. The report does not identify the retreating actor or time individual route calls.
Source retains up to eight full synchronous route searches per extended refuge selection despite bounded local/pursuit routing. Draft correction: reuse the existing global tactical route probe/node pool and hold a transient actor/decision-bound cursor and one pending candidate. Preserve candidate order/cap, actual living refuge, legal terrain and protected town, distance/territory limits, cooldown and downstream fallback; pending is distinct from exhausted, with escape movement continuing. No renderer or global performance tuning. Compare synchronous baseline and budgeted candidate on actual Vale geometry using deterministic operation counts; hardware elapsed timing and exact saved battle/device acceptance remain separate. Independent from surrender PR #924; reconcile shared engine and worker fingerprints before integration. No merge/publication authorization for this maintenance PR yet.
