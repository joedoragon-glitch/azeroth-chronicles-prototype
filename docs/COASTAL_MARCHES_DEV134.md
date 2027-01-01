# Coastal Marches and Lantern Shore — dev.134

## Flooded Marches exterior · dev.457

The [3600 × 3600 wetland layout](FLOODED_MARCHES.md) supersedes earlier Marches exterior coordinates. Preserve dungeon guards at their assigned approaches. The Treasury loading dock ends in the channel and the east road crosses independently.

## Historical regional handoff · #968 Part A

Use [the regional review](REGIONAL_ART_968.md) for the accepted layout. The Drowned Watchhouse is now at the northern pond (1450,878). The eastern coordinates below describe earlier generation. Lantern Shore has full walls, a lit lighthouse, separate textile storage and a narrower pier. Keep its courtyard open and retain the four Wraiths’ night departure rule. The ferry has 20 extra units of interaction reach on this side. The targeted Treasury and Watchhouse interiors are included. The historical release instruction below grants no current publishing authority.

## Historical shoreline correction · 19 December 2026 · PR #968

The Flooded Marches now use continuous mud and grass margins along all 65 coastal segments. Both sides of each bend share the same offset join. Only the landward edges are softened. The tidal polygon remains the water and collision boundary. Dock, boardwalk, movement, saves and other regions are unchanged. The native coastal test checks both near and outer coverage at every interior bend.

Owner scope, 21 October 2026: rework Flooded Marches as a coherent coastal swamp; use the southern edge and other underused edges, relocate major sites and their associated assets, avoid a straight coastline and copied regional layout. Lantern Shore is the ferry district. At night its Wraiths collectively block onward passage until cleared; waiting for daylight is the alternative. Preserve their existing combat strength and Archive-related lore. Implement/audit/publish with focused checks; broad GitHub testing remains deferred.

## Historical dev.134 arrangement

- A shared irregular coastal-water polygon creates southern bays, a western tidal creek by Reedport, and a deep eastern estuary. The same rounded outline owns collision and paint. Mud margins, varied mangrove stands, reeds and wetland hummocks replace a fringe of evenly spaced trees. Fisher Camp gains a freshwater lagoon.
- Sunken Archive entrance moves from (2600,2350) to the western bank at (500,2350), including its book-drying/restoration scene. Flooding remains unexplained; this work invents no cause or solution.
- Mirejaw's Treasury moves to the northeastern stores at (2580,520); Drowned Watchhouse moves to the eastern estuary approach at (2600,1720). Their entrance dressing and return paths follow them. Mirejaw's own field territory stays inland and apart from the night Wraiths.
- Roads serve distinct settlement, lagoon, Archive, causeway, Treasury, marsh-watch and ferry routes. Raised coastal timber, lamps, sheltered study supplies, seats and fishing gear give Lantern Shore an inhabited purpose.
- Lantern Shore's existing stable landmark, hidden tribute and ruined watch move together to (1880,2600); ferry departure is (1770,2860). Four native nighttime Wraiths keep their stats/skills. The travel action and fare-shortfall work passage both enforce the same night refusal; daylight ends the challenge without kill rewards. Other directions/regions remain unchanged.

## Compatibility and evidence

Existing saves migrate coordinates, native night Wraith homes and pending night reinforcements without reviving enemies or replacing tribute amounts, quests, rescues, victories or player buildings. Domain owners remain rules/world/navigation/engine; shell menus explain the refusal in English and Spanish. No save-schema change or new sprite registration.

Focused audit passed: four seeded Marches layouts; all principal services/entrances reachable; no authored road samples cross water; native Wraith homes remain more than 1,250 units from Mirejaw; no duplicate wave; night fare and work-passage refusals; direct/old menu guards; clearing the wave/reinforcements and daylight departures; exact polygon/collision equivalence; current saves and actual dev.133 migration, wounds/dead identities, fractional hidden tribute, pending night reinforcements, relocated Archive recovery camp and idempotent reload. Existing local-site/quest/tribute scenarios and menu check pass; the final quest-title fixture was updated for Lantern Shore capitalization and its real assertion block rerun. Native renderer review covers the overview, day/night shore, western Archive, Fisher Camp lagoon, eastern Watchhouse, northeastern Treasury and portrait/landscape phone night views. Rendering preserves campaign state. Build/generated/syntax checks pass. No broad CI or browser installs. Published as PR #370 / `a45ca097fac1bfe9ca5d6792de7d80c1ba59dd60`, package-only run 39585485126 (success). Exact live build and 12 relevant public files match. Normal workflow restored and the one-time publisher removed. Publication receipt: `docs/evidence/COASTAL_MARCHES_DEV134_PUBLICATION_20261021.json`. Owner phone play follows. Captures: `tools/visual-review/lantern-shore-dev134/`. Procedural handoff: `tools/sprites/design-handoffs/lantern-shore-coastal-marches.json`.

The audit caught and repaired two migration-order problems: new water could prune old Archive relief scenery before its move, and the harbor migration could displace a relocated night Wraith. Marches assets now migrate before save pruning; harbor clearance excludes the night garrison. The Archive’s named player-built camp and selected recovery follow the entrance. Reedport’s board also retains clear separation from Supplies.
