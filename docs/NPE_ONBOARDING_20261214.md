# New player experience — 14 December 2026

**Draft implementation; not merged, published or accepted.** Follow-up to [#866](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/866) and the published three-chapter tutorial in [#868](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/868). Base inspected: main `d4c44ea57483aeedd96ea18cffb16a90ca801a36` (dev.295). Reconcile against current main before integration.

## Owner direction

Assume familiarity with action RPGs. Teach SIBDLP-specific controls and mechanics in the actual adventure, not RPG conventions. Keep all three existing tutorial quests, including the Rogue's lawful Charm route. No forced combat, new quests, rewards, or tutorial progression gate.

## NPE-004 candidate

- New Normal/Nightmare runs receive an additive `npe:v1:enabled` discovery fact when the initial v4 save is created. Existing saves without it do not replay onboarding.
- Arrival premise is a nonblocking notice using the existing notice pipeline. It explains captive specialists and directs the player to the Captain.
- Contextual guidance occupies the idle status channel, yielding to ordinary and important gameplay feedback. Use actual configured keyboard bindings and touch movement preference. Real movement and NPC interaction advance the corresponding facts.
- Near visible eligible hostile targets, introduce independent automatic basics, normal and charged Skill 1, and target selection/locking. Actual committed native cast events from conventional heroes and Rogue-specific events are observed; a cooldown-rejected request does not count. Actual target actions count. Multi-enemy targeting guidance is offered when at least two nearby visible hostiles exist.
- Facts live in the existing discovery map, saved by ordinary campaign persistence. No new save slot, write cadence, XP, quest reward, engine/combat rule or migration is introduced. A crash before the next ordinary save can replay an unsaved lesson. Hints stay in Greenwood and do not gate progression.
- Existing Captain/Recall/Barracks, Board/navigation/Codex and first-use gathering remain unchanged.

## Other owner playtest observations

NPE-001: replace outdated report instructions with Settings → Playtest tools → Export playtest report, description/screenshot and creator contact. Proposed copy awaiting separate implementation/review.
NPE-002: remove Saved Games & Updates from Help & Credits, while retaining backups and recovery where needed. Remove Quick Start and Combat & Companions only after replacement tutorial acceptance and preservation of detailed in-game references. Existing Help remains intact on this branch as a safety gate.
NPE-003: remove title tagline and localize class name in saved adventure summary. Owner explicitly superseded the conditional hiding proposal: Saved Games & Backups must remain accessible even without a local save, including for external import and recovery. These title changes are outside NPE-004 and not implemented here.

## Validation and acceptance

New production-shell test: `tests/npe-onboarding.test.cjs` (both languages/four classes, fresh enrollment, old-save exclusion, arrival, interaction, real native cast events, rejected cast, target controls, persistence). Controlled fixtures are not earned playthroughs. Source JS syntax parsed in a V8 isolate; the committed service-worker app fingerprint was reconciled against the returned Git blob SHA. Full build, Node regression suite, browser/mobile layout and current-head CI are not established by that check. No local Git clone was possible in this environment.

Required before considering removal of Help content: exact-head CI and real-device reading/timing on phone and desktop; actual introductory gameplay for all four classes, including Rogue before Recall; movement/touch and remapped-key validation; noninterference with important warnings, save/reload, existing quest sequence, and no repeat on legacy campaigns. Existing earned Cellars/gathering and long-session acceptance remain open. No main merge, Pages deployment or release authorized by this draft.
