# Companion judgment refinement — dev.142

Historical behavior. [Melee companions and Provoke](COMBAT_CONDITIONS_V09.md#melee-companions-and-provoke) supersede melee combat withdrawal and critical skill suppression in dev.432.

Joel clarified that the work must improve the established companion combat behavior, keeping its working tactical logic, rather than replace it with a new survival policy. The dev.141 mandatory recovery to 40% HP is removed. There is **no replacement 25% recovery gate**.

## One tactical decision system

The existing `companionCautiousCombat` assessment owns withdrawal and rejoining again. It retains nearby allied support, wounded threat pressure, hero commitment, pursuit limits, 0.4-second regular observations and roughly 1.4 seconds of favorable conditions before rejoining. The existing critical threshold remains 20% HP: one nearby ordinary foe is enough to warrant withdrawal. Above critical health, tactical judgment can permit combat without requiring treatment to 25% or 40%. The older 40% wounded-pressure threshold remains a situational input, not a mandatory healing target.

Critical retreat refinements remain inside that assessment: use lower-pressure positions around the moving hero, account for ranged/boss reach, avoid an already-arrived unsafe formation point and use bounded physical local escape if a distant route is unavailable. Critically wounded units avoid offensive attacks while withdrawing. The existing catch-up pace, slowdown effects and movement-only retreat defense remain. Dev.140 friendly passage remains; enemies and terrain keep blocking.

Critical wounds cause the existing assessment to run before a pending attack or job can conceal danger. A newly critical actor cancels an unreleased offensive preparation, including damage late in the same tick. Unsafe construction, upgrades, gathering and delivery pause with orders, paid progress and cargo intact. A critical worker can continue a safe job when danger has gone. Healthy companions and the player keep their own orders. Recall, forced enemy holds and healing retain their established behavior.

The independent critical-survival driver and saved recovery latch are removed. Old dev.141 `survivalRetreat` flags are recognized, validated and stripped on restore. Only current health and runtime tactical observations govern caution; no new saved decision state or schema is introduced. English/Spanish feedback describes following and returning when conditions allow, with no promised percentage.

## Verification

Focused suite: `tests/critical-companion-survival.test.cjs` retains all 39 class/role combinations and adds real resumption of combat at 21% under favorable conditions, ordinary multi-enemy caution, obsolete saved-lock removal, clear-path Recall defense and safe-job continuation. Its current 62 scenarios also cover charge timing, independent healthy fighters, catch-up, work/cargo, healing, Recall/travel, ranged/boss reach, hostile collision, forced holds, walls and native terrain with actual ticks.

Existing automatic judgment, one-press Recall and all 108 retreat-passage cases pass. A bounded phone-shell check verifies actual critical withdrawal, visible situation-based feedback and absence of a saved recovery latch. Build/generated syntax and locked changed-source formatting are checked before publication. No broad CI/full-game or repeated device matrix.

This supersedes dev.141's fixed 40% recovery rule; its dated documentation and public receipt are historical evidence. The publication follows the standing owner package-only process, with exact live-build/source verification followed by normal workflow restoration and removal of the temporary publisher. Published in [PR #378](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/378), runtime merge `6dbc66d44d3670e20a76ef382fa64e7c303cda55`. Package-only run [39672336793](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/39672336793) succeeded. Exact public build and ten checked runtime files match. Normal workflow restored byte-for-byte and temporary publisher removed at closeout. Receipt: `docs/evidence/JUDGMENT_REFINEMENT_DEV142_PUBLICATION_20261021.json`. Owner phone play next; no automatic wider work.


## 17 December 2026 — dev.304 companion AI maintenance candidate (PR #950)

This dated addendum describes an **unpublished candidate**, not a change to the historical dev.142 publication receipt above. Current published source is dev.304 at 3b8bd03a84364dbd83ff8d652cacdd36ab489e94. Current collision, friendly/enemy passage, skill and save contracts take precedence over historical statements above.

Owner requests a small shared performance correction, covering Soldiers, Archers, pets and Charmed companions without reducing tactical intelligence or creating another expensive subsystem. Synthetic native diagnostics on unchanged source completed 52 scenarios (two troop roles and eleven pet families at four starting health levels); repeated unsuccessful cautious routes and identical terrain probes were observed. This is not an exact iPhone reproduction. The original critical-survival suite separately failed with "No safe arrival" before the added probe executed; that failure remains open, not waived.

Candidate:
- A completed empty cautious non-gathering companion route receives the existing 0.25-second critical-terrain retry interval instead of immediate expensive restart. The ordinary direct clearance check still runs first; existing target, zone, mode and path validation remain authoritative. Successful paths, gathering and incomplete search continuation retain existing rules. The retry can delay a newly possible indirect route until the interval expires; this behavioral tradeoff requires testing.
- Critical contribution selection reuses protection results per safety margin only during one synchronous read-only choice. No cache is retained across decisions, movement or damage; contribution eligibility, danger checks and native combat remain unchanged. No v4 save changes.

Validation is pending. The first runtime-candidate workflow 50005824399 was blocked by the missing feature documentation gate, before running gameplay tests. Preserve that failure and run the new exact revision. Compare the 52-case baseline, investigate actual computational savings and verify Charmed, mixed party and ordinary/critical movement behavior. No merge or Pages/PWA publication is authorized by this maintenance work.


Candidate evidence update: exact runtime at b51e1da1 passed all 22 selected subsystem files in [run 50006475497](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/50006475497), including Charmed training, Rogue Phase 4 and pet skills. Compared against unchanged [baseline 50005288513](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/50005288513), all 52 synthetic scenarios have identical final HP, positions and hero distance; aggregate planning collision probes 62,878 → 24,511 (61.0% fewer), all measured party collision probes 425,486 → 376,523 (11.5% fewer). These are counts, not measured device speedups or full trajectory equivalence. Final build verification failed because sw.js was stale. Candidate now uses dev.305 and reconciled Git blob fingerprints; exact-head validation is required. Dedicated mixed-party maintenance regression and device testing remain open; the older survival-suite failure remains separately unresolved. No publication claim.

## #1010 • Soldier interception for ranged heroes

In Guard, a Soldier above the wounded threshold can intercept an engaged enemy visible within the Mage or Ranger's current basic attack range. The route must stay within that radius of the hero. An ally cannot extend this interception radius. A hero able to cover the Soldier with a clear shot counts as nearby support during interception.

Ordinary pursuit still applies outside those conditions. Keep danger assessment, recovery time, failed-route handling, explicit orders, Recall and Focus. This changes neither the Soldier's melee reach nor the hero's damage or cooldowns. Verify with `tests/soldier-interception.test.cjs`, `tests/companion-regroup-resume.test.cjs` and `tests/companion-melee-basic-reach.test.cjs`.

## #1012 • Rogue midline

The Rogue plays forward of Mage and Ranger, with less commitment than Paladin. The role is approved. **All distances are provisional. Reassess after the Rogue balance pass and owner playtesting.** Review actual skill ranges, buff uptime, missed attacks and time spent regrouping in both open fights and cramped interiors. Change the tuning in `rules.js` under `rogueFormation` alongside the tests.

Distances are world units from the Rogue. Travel slots rotate with her heading. Charmed creatures, pets and any existing troops share lanes by fighting role, skipping members on jobs. In order, paired slots use opposite sides.

| Role | Forward displacement × lateral offset | Preferred combat distance |
| --- | --- | --- |
| Melee | +60 × ±45, +80 × ±90, +35 × ±125, +80 × 0 | 60–140 |
| Ranged | −45 × ±55, −95 × ±85, −70 × ±120, −105 × 0 | 60–150 |

- THREATS and ADDS favor enemies reachable while staying within 180, then 200, then inside the tightest live Skill 5 field when possible. Compare the required advance after accounting for each companion’s attack reach. A distant enemy may still be a good shot.
- Aim for separate melee flanks and clear firing positions. Keep a working attack instead of constantly correcting spacing. Pursuit stops at 250, including detours. Ordinary regroup destinations stay within 160. Explicit TARGET and BOSS choices retain safety checks. Survival, Recall and work orders keep priority.
- At current ranks the smallest normal radius is 220 and the smallest charged radius is 275. Terrain still matters. Most ally effects last until their original expiry after leaving. Skill 5 checks current coverage and can resume on re-entry. These measurements guide movement only. No performance, damage, cooldown, roster or save changes.

Run `node tests/rogue-midline.test.cjs` for rotating slots, mixed pet and Charm combat, song exit and re-entry, tactical choices and pursuit boundaries.
