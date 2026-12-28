# Territorial Monster Forts — integrated placement audit

## Published field layout · dev.390 · 27 December 2026

The [field formation rules](DECISIONS.md#field-formations--december-27-2026) keeps 41 daytime residents across 11 sites. Eight sites each have one pack of four and three have one pack of three. Two night sites remain separate. Packmates share alerts and return individually. Raider Drill Redoubt has one Orc and three bow Raiders. #1054 tracks overlapping encounters.

Use the assembled map for access checks. The [Winter Estate](GREENWOOD_COMPOUND_RELOCATION_20261221.md) replaced Skeleton Watch. Lantern Shore, Ogre Hearth and the Ash Beast roost have open layouts. The Wolf hunting ground is at (480, 1010). The fort and courtyard tests cover all 13 sites. Current snapshot fixtures with older layouts do not establish real v4 save compatibility.

## Exterior defenses

[PR #1058](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1058) moved ten intact groups. Fourteen guardians leave compound duties and eleven ordinary monsters keep their individual return clocks. All 77 daytime groups and 240 slots remain. No room population, boss summons, Ringleader or detection changes.

The table counts starting residents within 500 units of each field boss home and outdoor door. Exclude leaders and summons. Include Vera’s two escorts at her forge. Frontier uses the roaming Cinder Warlord’s home. Overlaps count in both columns. These are proximity measurements, not automatic engagement ranges.

| Region | Boss | Dungeon | Treasury | Assigned compound guardians |
|---|---:|---:|---:|---:|
| Greenwood | 2 | 4 | 4 | 4 at Scornfang’s Treasury |
| Flooded Marches | 6 | 5 | 5 | 2 |
| Ironroot | 6 | 4 | 4 | 6 |
| Ashen Frontier | 8 | 8 | 7 | 8 |
| Dark Crown | 8 | 8 | 8 | 6 |

- Greenwood keeps its posts. Two Treasury guards are also near Thornfang’s starting home.
- The Marches send one Reed Beast pair to each door. The independent three-member patrol north of the Watchhouse joins the Treasury approach. Four Mire Nest residents remain near Mirejaw.
- Ironroot sends an Ogre pair to the Mine and four Wolves to the Treasury.
- The Frontier sends an Orc and a Raider to the roaming captain’s home. The four-member Crown patrol from the Redoubt overlap screens the southwest approach to Abyss Bastion.
- Dark Crown sends three pairs to the Citadel. Two more compound guardians overlap its entrance. Cindermaw and his Treasury share the same six remaining guardians and Vera’s two escorts.

The old pack names remain stable. Only defenders retaining the compound ID count for clearance. Existing pending waves keep their original encounter. The save migration keeps deaths, wounds and player construction. If alternate positions cannot accommodate a whole group, it stays at its old post. The military roster is resolved before the move to preserve roles on later loads.

Run `tests/field-patrol-homes.test.cjs`, `tests/mini-dungeons.test.cjs` and `tests/regional-fort-art.test.cjs` for coverage, migration, clearance and access. The #1056 evidence below is the baseline before this redistribution.

**Playtest scope.** [#1054](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/1054) tracks field pressure after redistribution. At (2740, 940) a solo Ranger drew 12 archers originally, 12 mixed enemies after #1055 and eight enemies after #1058. The first 16 ms of engagement measure initial response only. The new southwest Hamlet and dragon landing are documented in the [Frontier layout](ASHEN_FRONTIER_OCCUPATION_LAYOUT.md#burned-hamlet). Review room populations separately in [#1060](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/1060).

## Patrol homes after relocation · #1056 baseline

Read the final map after regional layout passes. A home is the base for a return, even when the monster has wandered elsewhere. Classify by compound and stronghold first. An inherited landmark ID alone does not establish a current assignment.

| Region | Stronghold packs | Named patrols | Independent patrols | Exterior guardian pairs |
|---|---:|---:|---:|---:|
| Greenwood | 2 | 3 | 5 | 2 |
| Flooded Marches | 2 | 1 | 9 | 3 |
| Ironroot | 2 | 1 | 7 | 4 |
| Ashen Frontier | 2 | 1 | 9 | 5 |
| Dark Crown | 3 | 2 | 8 | 6 |
| Total | 11 | 8 | 38 | 20 |

One of 19 ordinary groups with an assigned site was displaced. The Drowned Watchhouse moved from (2600, 1720) to (1450, 878). Its two Mirelings now live at (1350, 1000) and (1550, 1000). On older layouts the one-time repair checks the original post, preserves combat and independent death clocks, and tries alternate posts around construction. If all safe posts are taken the remaining old home is preserved. An existing northern Reed Beast patrol also responds at the door. Track overlap separately in #1054.

The regional art pass stationed five Ash Beasts north. The #1056 count excluded them and 36 compound guardians with inherited landmark tags. After redistribution 22 compound guardians retain such tags. The four actual barracks guards remain. No groups are added or removed.

Before redistribution all 40 exterior guardians belonged to a clearance objective. Greenwood uses Scornfang’s Treasury yard despite the old field-thorn identifier. Before assigning a genuinely displaced guard, check regional dungeon and Treasury approaches and existing occupants. Moving a still-linked defender can block clearance at its former compound. The Frontier uses a roaming Treasury captain.

Run `node tests/field-patrol-homes.test.cjs` with the fort and courtyard checks. Measured distance limits in this test describe the current layouts. They set no combat or respawn ranges.

## Historical audit

The October placements, saved layouts and November tribute proposal below describe earlier checkpoints. See [current tribute rules](SECONDARY_QUESTS_V2_PHASE_ONE.md#greenwood-tribute-and-scouting) for subsequent changes.

> **5 November 2026 author-directed exception (draft, not published):** The Greenwood Vale Goblin roadside fort is to shelter one **existing** visible 180-crown Dark Lord Tribute source. This supersedes the 9 October rule against placing tribute inside monster forts **for this one source only**. It does not create fort-clear rewards, a fifth chest, new monsters, respawn changes or extra currency, while the separate former Woodland supply cache landmark is relocated and renamed Scornfang's Supply Depot beside the Forest Crypt approach; that depot is not a tribute source. The stable `tribute-vale-woodland-cache` saved ID is intentionally retained while its physical source moves to the Goblin camp. Existing saves migrate this source without restoring previously gathered crowns. The historic design and verification below remain provenance, not present-day acceptance evidence.

## Decision and boundary · 9 October 2026

Monster Forts are **territorial homes**, not conquest or capture encounters. Preserve the `creatureStrongholds` system and existing species identities. Forts signal where ordinary monsters live, feed, train, store possessions, and defend their territory. Clearing residents follows **normal ordinary-enemy death/respawn and XP/crown rules**; no fort ownership, loot multiplier, capture flag, resource/tribute cache, quest gate, guardian, extra captain, or scripted boss is introduced.

This work remains separate from field-boss compounds and their normal/TRUE encounters; Dark Lord Tribute and Barracks resource recovery; player-owned Basic/Full expedition Barracks; mini-dungeon guardians; rogue AI; burst compression; and the ongoing structure scale/150% sprite production audit.

## Authored inventory preserved

| Region | Existing territorial holds |
| --- | --- |
| Greenwood Vale | Goblin roadside fort; unmarked Skeleton watch |
| Flooded Marches | Mire nesting bank; unmarked Reedbeast wallow; night-only Lantern Wraith hold |
| Ironroot Highlands | Wolf packhold at the Wolf hunting ground; Ogre hearth fort |
| Ashen Frontier | Orc road fort; unmarked Raider drill redoubt; night-only Stalker cinder hold |
| Dark Crown | Unmarked Ash-beast roost; Crown field barracks; unmarked Crown toll redoubt |

There are **13** holdings, including **two night-only** sites. The 11 daytime holds continue to reassign the same local ordinary monsters into their existing three- or four-member resident groups. The two night sites use their existing four-creature night spawn/cleanup rules. No enemy species, population, damage, reward, night schedule or rogue eligibility was changed. Sites continue to expose their established world-life furnishings and partial, navigable defensive walls, keeping roads open and avoiding a sealed-off combat arena.

## Actual engine replay: placement problems and corrections

Audit ran the live `Campaign` engine on all five outdoor maps, measuring placement after all world/transport layers had executed.

1. **Ironroot Wolf hunting ground**: before this pass the authored marker and packhold were at `(520, 1250)`, just **184** units from the caravan departure stand `(590, 1420)`. The established landing safety migration quite correctly relocates nearby enemies, but it consequently displaced all four of the fort's wolves roughly **251–303** units from their home center. Moving the named hunting ground to `(340, 1020)` keeps it in the wolf wilderness while retaining the approachable landscape and gives the four wolves their intended approximately **97–106** unit garrison radius. Defensive wall segments increase from **7 to 9** without blocking the road; all seven species furnishings remain. The new landmark is approximately **472** units from the caravan stand, leaving the transport safety buffer intact.
2. **Dark Crown Ash-beast roost**: the old center `(1800, 3300)` fell inside the authored obsidian exclusion centered at `(1850, 3150)` with radius `165`. The site center itself was impassable and paths from the center to its residents failed. The corrected center `(1580, 3260)` keeps the roost in the southern volcanic wilderness, outside that obstruction. All four native residents now remain within a roughly **97–106** unit guard radius around a walkable center, and the fort keeps at least five furnishing elements, five defensive wall pieces and accessible routes.

Other holds already had working garrisons, furnishing/defenses and routes. They are unchanged; extending their populations or placing a second layer of new forts would duplicate completed work.

## Migration and compatibility

`world.js` regenerates creature-stronghold furnishing and guard-home placement only when the regional stronghold version changes. This pass bumps **Highlands v6 → v7** and **Crown v7 → v8**; the other regions retain v6. A named-site reanchor flag moves the already-visited `wolf-den` landmark to the new canonical `R.sites` coordinate before generating the hold. All enemy IDs and existing living/dead states are preserved; an already defeated wolf or Ash-beast remains dead. Existing battle rules, reward fields, quest completions, companions, skill targeting, sound/VFX and v4 save format are untouched. The migration is idempotent.

## Checks

`tests/monster-forts.test.cjs` covers all 13 live holds and routes, exact resident quotas and local guard positions, road-clear wall placements, minimum defensive and habitation features, day/night spawn cleanup, stable enemy IDs/counts, and restore/re-restore of old Highlands/Crown versions, including killed residents. The full Node/browser/WebKit/Pages suite must pass for this change to publish. Visual structure proportions and any later asset scaling remain a separate workstream.

## Frontier redoubt and original dragon departure separation · v0.8.125

Returning the civilian outbound dragon to its original (3100, 500) stand exposed an overlap with the newer Raider drill redoubt at (3060, 640), previously authored while the transport was near town. The Raider redoubt remains in eastern Frontier but moves south to (3050, 950). Its four original residents, normal rewards and territorial fort mechanics are preserved, without new monsters or fort capture rules. Frontier stronghold migration v7 relocates old-save residents without reviving fallen enemies. This keeps the real dragon departure and its safe landing from overlapping ordinary-monster homes.
