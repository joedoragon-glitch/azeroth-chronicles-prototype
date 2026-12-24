# Tutorial companion skill disclosure — owner playtest, 23 December 2026

Status: draft implementation handoff; not a completed fix or release authorization.

## Finding 01
At the Captain's introductory company lesson, the Spanish menu highlights companion combat skills before Recall practice. Its reference exposes locked abilities and later Expedition enhancements, overwhelming a fresh player. Owner direction: at this tutorial stage, present only what companions can currently do, if anything; hint briefly at future progression without detailing inaccessible skills. If no relevant skills are available, omit the combat skill topic.

## Preliminary source evidence
Current main `src/prototype/party.js`: `companionUseFirstSkill` has no Expedition-rank unlock gate; `companionSecondSkillUnlocked` checks companion combat training >=2 or hero skill index 1 >0; `healCompanionCasters` includes active ordinary archers. Preliminary expected fresh conventional company: Soldier basic attack and Power Strike; Ranger basic attack, Triple Shot and Heal. Holy Cleave and Piercing Volley are expected locked; Expedition 4 enhancements are not beginner capabilities. Verify actual fresh-start initialization, class-specific rosters, exact enhancement gates, and runtime eligibility before implementation. Do not alter combat mechanics merely to match the menu.

## Proposed implementation (not separately accepted in detail)
Prioritize Recall practice in the introductory menu. If retaining a skill reference, derive available entries and effect descriptions from actual progression and roster; include available healing, omit locked abilities and locked enhancements, and provide a short progression hint. Preserve access to appropriate later reference information. Use the standing bilingual Writing Training policy for new player-facing text.

## Validation and coordination
Reconcile current main, AGENTS.md, onboarding contract, and overlapping pending PRs (including documentation review #1004 and any current class work) before editing. Check fresh starts for all four classes, Rogue charm-specific behavior, later unlocks, existing saves, English/Spanish, mobile layout, and Recall tutorial progression. Focused tests and actual browser evidence remain outstanding. No implementation, merge, publication, or comprehensive certification authorized by this handoff.
