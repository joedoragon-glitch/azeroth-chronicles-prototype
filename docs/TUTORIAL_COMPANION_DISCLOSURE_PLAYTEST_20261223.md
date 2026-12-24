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

## Owner-approved scope expansion — 23 December

PR #1005 must investigate the causes of all reported discrepancies before repairing them. Trace original owner decisions, historical implementation and test evidence, subsequent integration/recovery commits, current main, actual published revision and device adoption where evidence permits. Classify each requirement as never implemented, partial, overwritten, incorrectly gated, deployment/adoption discrepancy, or unresolved. Do not assume #975 caused a regression; establish causal evidence. Recover the original first-Barracks interaction sequence and reconcile the progressive Barracks contract in docs/NPE_ONBOARDING_20261214.md (17 December section), including #954 and #965 history. Record exact commits/PRs and focused regression evidence, repair verified causes and reconcile governing documentation. Avoid redesigning previously approved behavior or duplicating completed work.

## Feedback index

- 01: current companion abilities only; Recall first, Skip last. PR comments 8015371142.
- 02: sequential Captain/Interact/Recall highlights. 8015455817.
- 03: current lesson alone owns tutorial guidance; free gameplay remains available. 8015600744, 8016131773.
- 04/08: wide safe-town banner hides vitals only when not needed; never obscure required controls. 8015652830, 8016091707.
- 05: dismissible excursion reminder; automatic resumption on return explicitly approved; exact wording and outside-town permanent skip remain open. 8015820636, 8015858955.
- 06: concise useful Recall explanation, remove redundant practice and obvious UI instructions, consistent menu dimensions. 8015915081, 8015966303.
- 07: Barracks-specific heading and no premature healing price. 8016039581.
- 09: navigation to recommended valid terrain and post-construction Barracks-specific interaction. 8016161013, 8016229425.
- 10: remove healing price/effect from construction action universally; preserve correct highlight/order. 8016202124.
- 11: apparent progressive Barracks menu discrepancy; investigate original first-visit contract and actual implementation. 8016290125.
- Owner-approved causal investigation scope: 8016333894.

All observations so far are from Ranger playtest; Rogue-specific playtest pending. Consult full PR comments for exact approval boundaries. No causal investigation completed, gameplay fix, merge or publication yet.
