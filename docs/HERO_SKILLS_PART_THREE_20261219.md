# Hero balance, Part Three — Ranger and Rogue

Joel moved the remaining classes to a separate workstream on 19 December 2026. This supersedes earlier sequencing in [Part One](HERO_SKILL_RANK_BALANCE_20261214.md) and [Part Two](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/a06f5019d414b9a0bf79d12e0eec392d793776b7/docs/HERO_SKILLS_PART_TWO_20261219.md). Continue Ranger Skill 1 with Rapid Arrows.

## Hawk Interception — approved on 20 December 2026

Skill 1 retains the automatic bow combo and three-shot Rapid Arrows. Hold to send the hawk at a chosen enemy. The same hawk automatically intercepts eligible retreats and retaliates once per successful enemy healing cast. An area cast counts once. Individual payments, passive regeneration and life siphons do not trigger it. Active self-heals count.

Manual, healer and retreat launches each start their own five-second base cooldown at takeoff. Apply the Ranger passive and training to each. Blocks, misses and lost targets spend that launch. Silence, Concussion and ordinary skill restrictions block takeoff. All three clocks receive cooldown penalties. Rapid Arrows and basic attacks remain independent. A legacy v4 save seeds both new timers from its paid charged cooldown. Flights and pending reactions are transient.

Only one hawk can fly. It crosses obstacles in both directions and must return to the moving Ranger before it can launch again. Keep targeting protections, sanctuary and reset immunity. Player input has priority. As a provisional scheduling choice, retain only the latest eligible heal for up to three seconds while the hawk is away, ahead of an eligible retreat. Do not bank casts during healer cooldown.

Manual and healer hits add Dizzy. Ranks 1–8 apply 1/1/2/2/3/3/4/4 stacks for 2.0–3.4 seconds (+0.2 per rank). A retreat interception retains the original interrupt without added Dizzy. Preserve pursuit of the original target only, 450–485 launch range, 800–1,080 speed, 680–750 outbound budget, 1.25 s outbound limit and 5–8.5 s same-family lockout. Only active outbound pursuit delays ordinary escape beyond 480. The target keeps moving. The accepted maximum-night rank 1 miss remains possible.

During the regular enemy update, collect engaged actors only when retreat interception is available. Evaluate their current positions against the actual rank range at release. Keep the early escape exception. If an enemy is about to move out of reach before the update finishes, consider the whole roster once so a nearer retreat later in the update still wins. Never run both searches in the same tick. No persistent radius or spatial index is needed.

The focused retreat test covers same-tick engagement, nearest-target priority and both sides of the launch boundary at every rank. A local Node microbenchmark on a 32-enemy Greenwood roster with eight engaged measured roughly 2.3 µs before and 0.7 µs after for a minimal roster pass plus the ready Hawk check (median of nine batches of 8,000). This does not measure full frame time or phone performance.

## Shared combat conditions

Concussion pauses skill recovery on affected actors for the exact overlap with a frame. Existing treatments and status durations continue. Preserve immunities and 1.5 s grace. Weaken scales outgoing healing at release by 10% per stack up to seven. Wither scales the target payment separately. Three stacks and 50% Wither pay 35%. New damage cannot enlarge a treatment already committed. Base enemy healing stays unchanged.

## Validation and integration

Run the focused hero-skill1-hawk-control test alongside the retreat, Skill 1, condition and bilingual reference tests. Controlled checks cover blocks, obstacles, single-flight return, three clocks, split-frame recovery, allied and enemy healing, v4 migration and invalid timers. Device acceptance, in-motion review and earned campaign testing remain open.

A local reconciliation with #965 at 01c54097 passed the Hawk control, rolling HP and Slow/Dizzy tests. The drafts remain separate. This branch uses the existing cooldown-impairment resolver until the split lands. When combining, keep native applyDizzy and its cap, exempt summon clocks from Dizzy, freeze even their recovery during Concussion, and exclude frozen time from both normal and impaired controlTick elapsed values. Apply incoming debt to both reaction clocks as well as hold0. Keep the single-flight check in skillReady. Resolve healing overlaps using targetHp and healHp, scaling each cast once before startOathHeal or other treatment storage. Retain the newer opening fixture, native critical receipts, updated condition text and manual Hawk terrain exemption.

## Resonant Shot — approved on 20 December 2026

The Ranger keeps the automatic 100/110/120% same-target sequence. On a landed third arrow, other eligible enemies with clear sight from the actual struck enemy take 55% of base damage within 120 + 10 × (rank − 1) units. The radius is captured at release. A miss produces no pulse. This replaces the 260-unit fan. Preserve the arrow and character art. The third shaft carries two strands of light, with a quiet pluck at launch and a fifth and octave on contact. At integration with #969 keep its physical arrow drawing and shot argument alongside this overlay.

Controlled tests covered long-range primary contact, exact radius, outside exclusion, blocked flight, Weaken at release, all preview ranks, Canvas with and without reduced motion, and sound events. Audiovisual acceptance in gameplay is still open. English and Spanish Journal, tooltip, Archive and shared upgrade metrics cover the change.

## Next discussion — Rapid Arrows

No changes approved. Three 900-unit/s arrows, nominally 80 ms apart, each aim at the current position of the same foe when launched. In a controlled 10 ms simulation, a stationary target at 450 took three hits. A target moving perpendicular at 100 units/s took none at 450 and three at 150. Stopping after 260 or 360 ms at the longer distance yielded two or one hits respectively. Discuss leading the target while keeping physical flight and allowing dodges.

## Review order and acceptance

1. Finish Ranger Skills 1 through 8. Check Haste and Companion Rally, Slow, repel, actual arrow contact, charge costs, preparation and useful rank gains. Distinguish the playable hero from companion changes.
2. Review Rogue from B1, including basic attacks and all eight pairs. Revisit the Skill 4 and 5 scaling exceptions, Charm and pity, overlapping songs, Weaken, Wither, criticals, preparation and companion interactions. Preserve the approved uncapped maximum-HP Wither budgets from Part Two. Sour Note deals 3–5% and Rotten Chorus 5–8% across ranks.
3. For each class, prioritize usable skills, movement and distinct tactical choices. Leave fine damage tuning for playtesting unless Joel decides otherwise. Check automatic and assisted targeting only where applicable. Preserve explicit aim and avoid extra per-frame scans. Review the automatic attack and both forms of every skill in motion, then sound. Show implemented comparisons for acceptance. Reconcile the English and Spanish Journal, instructor lessons and rank previews, Archive, condition help and controls.

Handle technical validation independently. Exercise real releases, rank boundaries, interruptions, targeting and cooldown interactions. Reuse applicable evidence from the same source and follow current CI policy. Distinguish controlled scenarios from earned progression and physical-device acceptance. Keep v4 saves, Canvas and Pixi behavior intact.

## Integration boundaries

This draft starts on main at `3b41e4f85728caef5758113e762c24d5f3ea7006`. The draft now includes gameplay changes. Refresh against current main and the owner’s integrated candidate before implementing changes dependent on parallel work. Track the actual merged contents even if PRs land indirectly.

- Paladin Part One #934 is complete through #959. Preserve the approved work.
- Joel accepted Mage for this stage at [#957](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/957), dev.323, `a06f5019d414b9a0bf79d12e0eec392d793776b7`. Joel is coordinating its combined release separately. Preserve the shared six-second queue, assisted targeting including manual Hawk, independent automatic Hawk and Wither changes when integrated. Do not duplicate that branch here. The deeper Mage remake waits for class and enemy balancing.
- Check #965 or its successor for rolling HP, Slow, Dizzy, criticals, melee cadence and touch controls. Reconcile affected interactions and player help against the integrated behavior. Check #969 for physical Ranger arrow and companion sound changes before adjusting those effects.
- No merge, publication or player-facing update is authorized here. This draft does not own the combined release.
