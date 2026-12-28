# Abyss Bastion dungeon-depth pass

> #1070 replaces the historical six-room floor. Use the [R4 plan and validation](ABYSS_LOOKOUT_R4.md) for the new layout. The dev.395 baseline below remains the published comparison.
Abyss Bastion is Ashen Frontier's main dungeon. It is the preparation center for the Dark Lord’s air-superiority project, housing his own purple dragon and personal flying mount. Joel’s 8 October decision supersedes the earlier generic containment interpretation; see `ABYSS_AIR_SUPERIORITY_CANON.md`.

This pass is fully procedural and uses the same data-driven irregular-dungeon architecture/guardian framework already used by the Citadel. It does not introduce sprites.

## Current deployment at 120%

28 December 2026 · #1070 under #1060. Retain all 13 pairs at the same relative posts. The floor spans 6,480 units. The densest guard-centered group within 400 units remains three including the center, with up to two other potential healers. Four guards start within 500 of Veyrith, down from five. No reinforcement, perception, healing, summon, speed or attack-range changes.

Run `node scripts/abyss-pressure.cjs` with the default party and repeat with `--full` to trace a level-matched Paladin and six companions (three soldiers and three archers). The latter keeps companions immune to isolate crowding. Both use fixed RNG 0.73, high hero health, 50 ms ticks and injected workshop damage to initiate extraction. Wait five seconds after descent, then advance to the ring in the full run. Count original living guards with aggro. Separate defenders still alerted upstairs from guards on the lower floor.

| Approach | Peak to Eren | Local guards 5 s after descent | Local guards after advancing to ring |
| --- | ---: | ---: | ---: |
| Default party, bridge or academy | 6 | 0 | Not sampled |
| Six companions, bridge | 6 | 4 | 4 Normal, 6 Nightmare |
| Six companions, academy | 8 | 3 | 3 |

Normal and Nightmare agreed except where indicated. Both full routes had three live boss summons five seconds after descent. In Normal after advancing, Veyrith had about 95% HP via the bridge versus 52% via the academy. Watch this variation in earned play before adjusting recovery. The earlier isolated full-party camera sample saw only one guard within 400 at the cave. Proximity in that staged scene cannot predict a full pursuit. Bodies and warnings can still overlap at the threshold.

### Dragon hatchlings in #1070

Veyrith remains the only resident dragon. Scramble Order summons three Abyss hatchlings. Early TRUE and Awakened TRUE use the same four TRUE-bound hatchlings and two hatchling Ringleaders. Awakening upgrades an undefeated TRUE encounter after the Dark Lord falls and returns the guardians. An earlier TRUE victory stands. Eggs do not spawn independent monsters. All 26 defender posts stay in place.

The young dragons use Talon Strike in melee, Strafing Fire at range and Break Turn to withdraw. They retain standard Hybrid Recovery and Wingman ally healing. Only the Ringleaders add Crosswind and Formation Recovery. Use the normal summon rules for ownership, armor, replenishment, cleanup and zero rewards. Cindermaw and Dreadmaw keep their Ash beasts.

Run `node scripts/abyss-summon-pressure.cjs` here and with the same script on 0050b5e1 for the old summons. One fixed seed, a level-matched immune Paladin with six immune companions, automatic attacks, a full opening wave at the lower landing and an extra 5% of boss max HP per second after mitigation isolate sustained healing pressure. Awakening uses victory level 20. The table gives boss-focus results. Healing counts actual HP restored to Veyrith by owned summons over the whole sample, as a percentage of his maximum. Repeated treatments can exceed 100%.

| Difficulty | Encounter | Previous defeat time | Dragon result | Healing |
| --- | --- | ---: | ---: | ---: |
| Normal | Normal | 26.60 s | 24.80 s | 22.4% |
| Normal | Early TRUE | 27.95 s | 35.1% HP at 45 s | 143.7% |
| Normal | Awakened TRUE | 25.70 s | 13.3% HP at 45 s | 102.6% |
| Nightmare | Normal | 26.05 s | 24.75 s | 22.4% |
| Nightmare | Early TRUE | 27.95 s | 28.0% HP at 45 s | 132.3% |
| Nightmare | Awakened TRUE | 25.65 s | 20.9% HP at 45 s | 105.7% |

Targeting all summons first or continually prioritizing Ringleaders left both TRUE encounters above 98% HP at cutoff with the dragons. In an isolated comparison with three minions and one Ringleader at unchanged strength, early TRUE ended at 10.5% / 5.9% and Awakened TRUE fell at 38.30 / 36.75 s (Normal / Nightmare). The smaller group is experimental only. On 28 December Joel chose to keep all six and standard hybrid healing for both TRUE encounters. Keep three for Normal. The smaller formation is outside the approved implementation.

Veyrith can receive one single-target support treatment and one area treatment concurrently. Another healer can take over when a treatment ends. Wingman uses the boss budget of 5% maximum HP over five seconds before scaling, with a seven-second cooldown per caster. At standard daytime scaling early TRUE minions provide about 9.7% each and Ringleaders about 11.6%. Formation Recovery supplies 10% over five seconds on a separate eight-second caster cooldown. Hybrid Recovery heals only its caster. The 143.7% figure sums successive treatments across 45 seconds. It does not measure simultaneous stacking. These samples cannot predict survival, burst damage or the effect of player control skills.

## Deployment baseline

28 December 2026 · #1060 · dev.395. #1068 changed outdoor Frontier only. The interior still has 13 melee/Raider pairs. At spawn the densest 400-unit circle centered on a guard contains 14 guards including the center. The maximum number of other healing-capable guards in that radius is six. The corresponding Citadel figures are six and three. Ten guards start within 500 of Veyrith.

Fresh Normal and Nightmare runs returned identical counts below. Use the [Citadel fixture](../tests/citadel-deployment.test.cjs) with frontier → abyss, fresh Paladin and default party per row, RNG 0.73, hero HP and max HP one million, no input, 100 ticks of 50 ms. Count living original guards with aggro at each sample. These are snapshots of alerted guards, regardless of attack range.

| Hero position | 0.5 s | 5 s | Ranged at 5 s | Veyrith alerted at 5 s |
| --- | ---: | ---: | ---: | --- |
| Entry (120, 140) | 0 | 0 | 0 | No |
| Spine (740, 570) | 8 | 9 | 5 | No |
| Hatchery (1122, 676.5) | 12 | 16 | 8 | No |
| Service wing (748, 1188) | 8 | 14 | 7 | No |
| Aerie (1146, 1221) | 10 | 20 | 10 | Yes |
| Eren (1320, 1397) | 6 | 16 | 8 | Yes |

No enemy healing events occurred in these baseline runs. No summons or reinforcements appeared at either sample. In separate stress runs set every guard’s hp and hpTarget to half maxHp before ticking. In both modes all 13 Raiders produced healing events. Veyrith also healed six guards at the hatchery and five at the aerie. Count distinct sources separately from targets of a single cast. This artificial injury pattern measures available support.

The original floor passed enlarged-hazard routing in both modes. The paired comparison below supersedes the earlier estimates for a grouped party. Ringleader waves, replenishment, Awakening, TRUE and earned campaign acceptance remain separate.
## Revised deployment

Historical R8 measurements at 100% scale follow. See [current deployment](#current-deployment-at-120) above for the enlarged floor.

28 December 2026 · #1070 under #1060. Keep the 13 pairs for playtesting. The densest guard-centered group within 400 units fell from 14 to 3 including the center. The maximum number of other potential healers fell from 6 to 2. Five guards start within 500 of Veyrith, down from 10.

Run `node scripts/abyss-pressure.cjs` on this branch. To reproduce the old floor, copy the script into the dev.395 scripts directory. The earlier table above left followers at entry. The paired comparison places both followers beside the hero for each fresh stationary sample. Same Paladin, 1M hero HP, RNG 0.73 and 50 ms ticks. Normal and Nightmare agreed. Values count original living guards alerted at 0.5 and 5 seconds. Some are outside attack range.

| Location | dev.395 | Revised |
| --- | --- | --- |
| Arrival | 0 → 0 | 0 → 0 |
| Hatchery | 12 → 11 | 2 → 2 |
| Feeding terraces | 10 → 11 | 2 → 3 |
| Eren | 6 → 8 | 6 → 5 |
| Dragon position | 10 → 10 | 4 → 3 |

The fresh dragon-position sample precedes interception. The final fight has a separate trace below. No original guard cast a heal in the uninjured stationary samples. Wounding engaged melee guards to 25% after 0.5 s at the dragon position gave five casts from five guards on five wounded melee on the old floor. The new floor gave three casts from two guards with two wounded melee. This measures local support under different loads.

### Approaches and extraction

Generate the post map with the [capture instructions](ABYSS_LOOKOUT_R4.md#r8--accepted-visuals), passing `--deployment` instead of `--review`. Pairs 1–2 cover the academy, 3–4 the west road and terraces, 5–6 the training road and hatchery, 7–8 the workshop, 9–10 the bridge ends and 11–13 the lower aerie. Numbers follow spawn order. Older pack names survive for continuity.

Route around enlarged hazards, then restore normal collision for held movement and five seconds on arrival. The old direct, hatchery and feeding routes to the dragon peaked at 19, 21 and 20 original guards plus up to three summons. The new first fight is at Eren. The bridge route peaked at six (7, 8, 9). The academy route peaked at eight (4, 7, 8, 9). Rushing straight to the hatchery peaked at two (6). No summons or new defenders in those initial approaches.

After either workshop approach, inject repeated boss damage with live Raider healing and return over the bridge. A heal could previously raise visible HP from 2030 to 2035.365 before takeoff on every tick in Normal. Check the provisional 35% threshold as damage settles before healing. The return peaked at six. Half a second after descending, six remained alerted including pair 6 upstairs. At five seconds only 11 and 12 remained alerted, with Veyrith active at about 52% Normal or 54% Nightmare. Check recovery during a slower pursuit in earned play before tuning. No changes to healing, deployment or reinforcement rules.

The [interception test](../tests/abyss-intercept.test.cjs) covers healing at takeoff, flight reloads and rescue. The separate aviation test still fails its immediate fatal-strike assertion on both dev.395 and the draft. Later scheduler cases in that suite remain unverified.



## Dungeon purpose

The Bastion remains a challenge space. Its pressure comes from staged guardian groups, sight lines, alternate movement lanes, traps that contest space, and the Abyss Dragon encounter. Geometry must never turn the dungeon into a narrow maze or force the player to deliberately walk through a trap.

## Functional footprint

Six overlapping walkable spaces replace the legacy shared rectangle/divider:

- rider preparation;
- flight-training spine;
- hatchery wing;
- feeding/service wing;
- service/maneuver loop;
- dragon aerie.

Four internal partition systems create readable gates and chokepoints while retaining alternate movement room for the hero and companions.

The direct route is no longer visually or tactically equivalent to the other early dungeons, but required destinations remain connected.

## Guardians

Abyss Bastion uses 26 guardians in 13 authored pairs.

Guardians remain zero gold and zero EXP. The increased/authored population exists only to shape encounter rhythm and fortress defense.

Pairs combine Orc melee pressure with Raider Archer ranged pressure across rider preparation, flight training, hatchery, service and royal aerie positions. Reinforcement waves and Awakening guardians reuse the same authored formation through the shared dungeon framework.

The guardian count is not a sacred quota. Future playtesting may change it if the new geometry proves too light or too exhausting.

## Traps

The Bastion uses 18 warned traps.

This is deliberately lower than an earlier 22-trap draft. Regression proved that the denser draft could turn a required bend into a mandatory hazard toll. The corrected plan removes that failure rather than weakening the safety test.

The regression contract treats traps as more dangerous than they really are:

- seal radius is enlarged;
- jet length is enlarged;
- jet half-width is enlarged;
- every resulting hazard footprint is treated as permanently impassable.

Even under that model, both Abyss Dragon and Eren must remain reachable. No required doorway or bend may demand intentional trap contact.

## Lived-in fortress

The old flat mixture of chains, embers, banners and roost icons is organized into five readable dressing districts:

- rider preparation;
- flight training;
- hatchery;
- feeding/service;
- royal aerie/hoard.

Current project dressing includes a flight-planning table, saddle/harness stations, purple royal flight standards and a launch platform still under construction, alongside feed crates, scorched-floor traces, egg cradles, feeding troughs, carcass racks and claw scrapes.

Chains are equipment and logistics, not evidence of an imprisoned dragon. Roosts, hatcheries and bone piles retain their canonical base identity but gain stable deterministic local variation in Frontier/Abyss contexts.

## Save migration

Abyss Bastion advances to dungeon layout version 4.

Existing saves preserve campaign progression and defeated guardian state. Surviving legacy guardians are restaged into the authored formation; only missing guardian slots are added. The hero, active companions, NPCs and surviving enemies are moved only if the new architecture would otherwise place them in solid geometry.

Trap hit keys include the current dungeon layout version so moved traps do not inherit stale per-cycle hit state from the prior layout.

## Verification

[The route regression](../tests/abyss-v09-routes.test.cjs) starts at the hero’s actual arrival and checks that it matches the exit. In both Normal and Nightmare it requires routes out and back to two exact wing checkpoints, the dragon and Eren. Every segment is checked with all 18 hazards treated as permanently active and enlarged. The test never moves a checkpoint to a convenient safe point.

The original 1,500-unit floor became 1,650 units. The old hatchery checkpoint (1020, 615) is walkable but falls inside the extra margin around jet 5. The corresponding checkpoint is (1122, 676.5). The feeding checkpoint moved from (680, 1080) to (748, 1188). The entry is independently authored at (120, 140). See [dungeonSpace and interiorEncounterLayout](../src/prototype/rules.js).

This is a geometry check. Guardian pressure, historical-save migration and the complete rescue still need their own evidence. The previous merge checklist is preserved in the [original record](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/a8cb632060c2b21198a18667300d2fb823862b3a/docs/ABYSS_BASTION_DUNGEON_DEPTH.md#verification).

## v0.9 stabilization handoff

The irregular Bastion implementation was merged through #102 and the current royal
flight-project interpretation through #114. Older overlapping PRs #92, #97 and
#101 are closed as superseded. There is no outstanding alternate dungeon layout
waiting to be merged for v0.9.

The `handler-intake`, `containment-spine`, `containment-gate` and guardian
formation group IDs are historical **internal geometry identifiers**. They do
not describe captivity in the current story. Leave these internal IDs alone
during stabilization rather than creating unrelated migration risk.

Automated release coverage includes `tests/dungeon-pressure.test.cjs`
(fortress geometry, paired zero-reward defenders, inflated-hazard routes to
the dragon and Eren, legacy v4 migration),
`tests/abyss-flight-project.test.cjs` (royal-flight dressing, preserved
progress, once-only lore) and `tests/abyss-v09-routes.test.cjs`
(round-trip inflated-hazard access to hatchery and feeding/service wings).
For current test selection, consult the [engineering workflow](MECHANIC_DEVELOPMENT.md).

**Outstanding human acceptance, not a redesign requirement:** play a complete
Bastion rescue/boss progression path with companions; assess guardians, warning
clarity and practical trap avoidance in Normal and Nightmare; inspect
TRUE/Awakening encounters where unlocked; revisit with a historical save and
exercise phone movement/interaction on a real device. Record concrete defects
for narrow fixes without changing the established air-superiority canon.
