# Regional art review for PR 968

## Flooded Marches exterior · dev.462

The [3600 × 3600 wetland layout](FLOODED_MARCHES.md) supersedes earlier Marches exterior coordinates. Preserve dungeon guards at their assigned approaches. The Treasury loading dock ends in the channel and the east road crosses independently.

## Overworld entrances

[Issue #1091](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/1091) and [#1093](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1093) cover 14 overworld entrances. Greenwood sets the scale. Sunken Archive, Mirejaw’s Treasury, Ridge Tyrant’s Treasury, Abyss Bastion, Citadel of Ashes and Cindermaw’s Treasury have new silhouettes. The other eight keep their profiles with local detail or label adjustments. The Bastion switchback suggests the climb to the flight academy.

The Citadel gate is on the northern military road at (1930,590). The three existing guard pairs cover the western flank, road and gate. Ridge Tyrant’s Treasury moves clear of its neighbor to (2210,290). The town and interiors are unchanged. Keep the original generation anchors for historical scenery. Use the live dungeon NPC for navigation and returns. A blocked legacy plot can retain its old door.

Run `node tests/entrance-relocation.test.cjs` for both modes. Append the absolute path to a dev.408 checkout for raw and packed legacy save checks. The quest checks cover the Treasury caches, Tovan and the final fortress gate.

## Four Dark Crown corrections · 26 December 2026 · dev.360 candidate

The owner approved opening the residential plots in Crownwatch and Ash Refuge. Remove the entire southern Ash beast roost wall and the separate checkpoint with both towers and its dedicated road spur. Preserve the actual fortress-gate quest landmark, the road to it, access after both rescues and Cindermaw’s separate compound. Keep the Ravine overlook and Orc road fort exactly as in dev.357. This replaces the earlier six-site proposal.

The open sites retain their existing combat areas and 200-unit margin. No removed props provide projectile cover. Expand earlier v5 scenery against the original Crown layout before applying revision 3. Check with `node tests/regional-wall-revision.test.cjs` alongside the regional, fortification and save-update tests.

### Outdoor furnishings · v0.9.2 scope

#8 used the existing map for staged encounters. It did not add beds. #25 added outdoor domestic props including a bunk to the Dark Lord’s field cluster. When Cindermaw became the field boss, [7bb8799e](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/7bb8799e) carried the cluster into the final court. #80 and #85 gave fortress logistics its own bunk and table. #968 moved them to the roadside while leaving the logistics bay behind. The Citadel already has a barracks bay and Cindermaw’s Treasury has an ash den. Remove freestanding decorative bed frames in the Ashen Frontier and Dark Crown only. Existing v5 references expand against their original layout before revision 4 removes the bunks. Remove the isolated table by the Crown water tower and the duplicate map table at the Frontier inspection yard. Keep the map beside the tent, the final court command table, bedrolls, nests, tents and indoor furnishings. Revisit other domestic props, additional interiors and any expansion or consolidation of outdoor sites during individual regional passes. No combat rebalance is included.

## Part A · individual release · 23 December 2026

Part A shipped in dev.334. [Greenwood relocations](GREENWOOD_COMPOUND_RELOCATION_20261221.md) followed in dev.335. The earlier preparation sequence is complete.

The owner rejected the Mirejaw and Mireling character preview. Leave the existing boss, Mirelings, spitters, guards, Direjaw, equipment and cage position intact. The accepted Watchhouse and Treasury interiors and all 11 regional supply crates with bags stay in Part A. Earlier instructions excluding the targeted Treasury work are superseded. No new placement, dialogue, combat or art changes are authorized by this checkpoint.

### Historical integration evidence

[Original branch comparison](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/a8cb632060c2b21198a18667300d2fb823862b3a/docs/REGIONAL_ART_968.md#release-order) · #975 was canceled.

## Approved regional scope

The owner approved these revisions for PR #968. They supersede earlier preview requests and placement freezes below. Await separate release approval.

- Greenwood keeps the timber gate aligned with the stockade and the outdoor beds beside Thornfang’s homestead. Keep the puppy beds and adult bedding in the same local materials.
- Flooded Marches keeps full-height walls, a lit lighthouse and a separate small textile store with space between them. Lantern Wraiths trade fine fabrics privately. No outdoor library, bench or waterside cargo box. Keep the shore open for combat. Three crocodiles defend the northern clearing. Four Wraiths still guard night departures. The narrower dock connects to the boardwalk with 20 extra units of interaction reach on the Marches side.
- Ironroot keeps the ferry clerk and desk clear of neighboring structures, coherent tiled roofs, the coastal beacon, relocated mine, secured tribute and an expanded mint. Preserve the distinction between a forge and a domestic hearth.
- Frontier and Dark Crown retain regional walls, larger camps, fitted tents, taller towers and aligned gates. Keep the protected oasis clear of the orrery. Use the crowned profile on existing Dark Lord shields and banners. Keep ordinary wall sections and repeating towers plain. Preserve the two small pennants and central shield at Mirejaw’s gate without a third flag. This corrects the extra heraldry introduced in #968.
- Part A had 21 outdoor defenses. With #978 the Treasury courtyard adds a third Greenwood perimeter for 22 total. All use the shared 200-unit margin (previously 160). Keep the original bonus strength. Apply regional edits by prop identity and enemy pack and home, preserving progression and avoiding respawns. Keep the v4 scenery ceiling at 640 per zone, independent of other collection limits. The initial Dark Crown layout reached 540. Replanting against the finished roads produced 534 in the final reference run.

### Verification

Local checks covered fortifications, regional fort art, crossings, Ironroot, coastal travel and approved-regions. Native Canvas matched the approved Lantern Shore day and night frames. Travel worked both ways in daylight and uncleared Wraiths blocked night departures. All three relocated crocodiles initiated attacks. Fresh and prior-branch saves for each region reloaded and stabilized on repeat restore. The new regression accepts 640 props and rejects 641.

The follow-up keeps the legacy 2700-unit Greenwood fixture independent of the redesigned map. Mira can slide along one axis on a blocked diagonal. The two assigned escorts assemble with Cindermaw when the zone first generates. The remote return lane stays clear. Road checks use the actual gate openings, centerlines and service setbacks. The sprite catalog keeps its original keys while live regional drawing takes precedence. Keep both Canvas and Pixi lava highlights moving above the cooled crust.

The Warlord checkpoint credits the visible gate. Burned Hamlet also credits the doorway while retaining its separate recovery location. The concealed Ironroot signal reserve stays off the road. A local route audit reached all 36 survey and night-site references from their regional boards. The three relocated tribute sources paid out once after a mid-cargo save with combat isolated. These are targeted simulations.

GitHub checks belong to each commit. Physical-device acceptance and a full campaign playthrough remain separate. Recheck shared files and regenerate the package when combining branches. Only the broader redesign in #973 is deferred.

## Earlier review record

The owner approved the Greenwood pass and all eight remaining crossings. The raised crossing previews and repeated rib pattern on cooled lava are superseded.

## Flooded Marches | accepted revision, 20 December 2026

The owner accepted both the initial renderer review and the follow-up corrections for integration on PR #968. The initial preview-only handoff at 2417d024 is historical. No merge, Pages deployment or release authorized. Keep the existing palette, subdued water and vegetation, and original raster sources for rollback. The procedural ferry selection applies to the Marches departure only. Greenwood and the return shore retain their own selections.

- The two freshwater ponds use wet margins without the old static spokes. The seasonal channel has a timber crossing and waterside roots and pilings. It stays walkable. Other local bend smoothing affects the drawing. Reedport’s actual board is at (245,1150) inside the town healing radius. The six wallow enemies retain their starts. The hamlet reuses Millhaven kitchen beds and furrows in regional colors.
- The owner authorized a larger defensive enclosure and additional blocking walls. The west approach enters at (1980,1113). The eastern road now links the Treasury approach to the former Watchhouse bank outside the perimeter. Preserve the 190-unit Treasury frontage clearance. The eastern bend at (2620,760) gives 193.8 units and replaces the initial (2650,760) turn on existing review saves. Keep the netted nesting bank separate from the plain stockade. The existing garrison spikes guard the gate and the field trap still protects the cage. Preserve both trap owners, activation rules, defender positions and bonus polygons. No AI, rewards or new combat mechanics.
- v4 retains existing IDs. Apply scenery by identity before shore filtering. If a new wall would overlap an occupant, retain the previous enclosure and retry on a later load. This outdoor deferral is distinct from moving an occupant clear of a relocated indoor obstacle. Keep the nest’s original bonus anchor at (1940,1120) even though the seven wall IDs now follow a bank.
- Lantern Shore follow-up is recorded above. For the accepted interiors see the Watchhouse, Sunken Archive and Mirejaw sections below.

### Reedport and coast follow-up | accepted for inclusion

The owner also approved the second review with the inland wagon, adjoining player arrival, dry market, residential well, Drowned Watchhouse, boardwalk and mangroves. The working stop at (285,1305) replaces the old edge position. The previous anchor exists only to reproduce initial generation before applying the final road and stand together. Greenwood and Crown arrivals use the same dismount offset into the town radius. Leave the Highlands ferry arrival alone. Keep existing v4 hero positions when loading. Apply revision 2 only to the affected town props on an already upgraded save.

Use the guardroom and lookout for the partly flooded military watchhouse at (1450,878). Keep the original front-facing silhouette, open gallery, supported corners, tiled roof and crowned profile pennant. The northern pond placement keeps the three existing Reed Beasts. Earlier shoreline coordinates remain generation anchors only. The final placement also migrates existing v4 Marches without regenerating enemies. It is the Reed Beast side dungeon, distinct from the Lantern Shore lighthouse and the Archive. Separate the boardwalk planks, caps and stringers while keeping the pier and route. Mangrove roots fork into the mud beneath uneven crowns. Millhaven’s creekside civic well was flagged separately and remains unchanged.

Capture after actual travel from Greenwood with the same camera settings below at (350,1260), (350,900), (350,1540), (1450,878), (1800,2560), (1000,2360) and (1420,2300). Local diagnostics exercised both travel directions, the Archive, Watchhouse and Treasury doors, street clearance and v4 restore. The integrated PR now uses dev.317. A combined release needs its own authorization and version.

### Evidence and limits

Normal Mage, seed 1, existing Canvas renderer with separate reflections at 1.25×. Compare the revised review against integrated source at 852×393 around (1910,2660), (940,430), (350,1100), (857,1350), (452,1530), (2620,1430), (1940,1110) and (1770,1280) by day and night. Include the empty wallow pair and the wider 1440×740 day view at (2200,1020). All 19 local frames matched at 35d15afb before the Reedport follow-up. Use the newer review for overlapping views. These are fixed-camera diagnostic captures with a native Canvas backend. Physical-device acceptance and an earned playthrough remain open.

The Marches street audit, four-seed coastal checks and regional handoffs passed locally. Regression coverage includes both directions through the gate, blocking, defended bounds, both traps, board access, retaining original prop IDs and retrying an occupied v4 upgrade. Sprite scope includes Ironroot rope and current source fingerprints. The lifecycle fixture uses a dedicated raster body because goblin swordsmen are procedural. The Pixi bridge exercises the actual Keeper cage including rounded brass fittings. Refer to live checks on the current PR head for CI.

## Greenwood | 20 December 2026

The approved bridge treatment is revised A on both crossings. Keep the subdued stone and timber, low caps and short water-facing shadows. Only the stone finish extends onto the approaches. Leave both playable gaps unchanged.

Millhaven has wider river bends, a reshaped feeder creek and millpond, bank vegetation, low retaining edges and a painted overflow channel beside the working mill. The mill door path ends at the landing. Preserve the original wheel, interaction points and both Barracks clearings. Scene-5 saves update only known former prop and path positions. Skip owned or customized props and avoid moving scenery into existing building sites. Keep the scene version and v4 save format.

Use the fuller orchard crowns with muted foliage, Greenwood procedural shrubs and saplings, and three reusable habitat-based wildflower profiles. Existing dandelions remain. Keep the registered sprites for recovery. No new textures or per-frame random choices are needed.

The initial fixed-time Canvas comparisons matched both approved crossings and the Millhaven overview, yard, mill and Barracks views. Bank revision 2 moves the workshop from (1416, 589) to (1416, 604) to clear Thornfang’s first woodland guide. Keep all eight patrol indices. The final hidden woodland guide now stops north of the expanded palisade. Normal and Nightmare saves from the previous PR head restored to the new layout and reloaded consistently. All 25 NPC and service anchors matched. The guided placement methods from #965 (01c54097) accepted the preferred plot and all five fallback plots with earlier choices occupied. This is a placement check, not a complete tutorial playthrough.

## Goblin swordsmen

The ordinary hostile `enemy:goblin` uses the existing procedural body and sword. Keep the sprite master and clips registered for comparison and rollback. Resolve the exact enemy key so slingers, guards, captains, Crown troops and charmed allies retain their previous selections. No combat, equipment or save changes.

## Crossings

All ten crossings use the approved low edging and short shadows. The lake causeway has three intermediate supports in weathered timber. Ironroot uses grey stone on the north crossing and timber on both southern spans. The Frontier uses warm sandstone and Dark Crown uses violet-grey basalt. The separate unobstructed Ironroot comparison was for inspection only. Keep all foreground trees.

Fixed-time Canvas renders matched the eight approved regional previews. The regional crossing test checks both directions on every span. The Greenwood patrol test covers the full eight-leg loop with Mira and the watermill test covers saved workshop positions.

Keep all ten regional decks in the terrain plane. Draw each longitudinal edge with the road projection, with timber planks across the travel direction or staggered stone courses. Preserve Greenwood's 100 and 80 unit openings. The remaining eight use 84 units for a 70 unit road with narrow bindings. Rendering and collision use the same barrier gaps and bank profiles. The lowest Ironroot and southern Crown crossings meet roads at y=3000 and y=2400. Frontier and Crown approaches converge before the crossing, including on restored maps. Loose props remain separate.

## Single entrances

Keep the Frontier redoubt's 22 posts and north gate. Restore the three missing northwest posts on layouts affected by the road buffer when unoccupied. Use the outer yard for cooking and shelter. For Cindermaw, connect the 50 stone sections around a larger court with one north opening and route the east service road outside. Preserve combat bonus boundaries, defender count, skills and rewards. Move idle sentries to their stations and leave active combatants in place. Defer the enclosure change on existing layouts if the new wall is occupied or the expected road is absent.

## Shared artwork

The five regions share well geometry with regional roof colors. Crown waterworks, loading shelter, steam vent and ranged Crown guards use procedural art. Cooled lava follows the seven authored flows with overlapping lobes, fractured plates and dark fissures.

## Local evidence

Native Canvas captures cover all crossings and both compounds. Run node tests/regional-fort-art.test.cjs for centerline clearance in both directions, wall endpoints, guardian access, a Cordon opening and save repair. A serialized save from 914254db restored the hero from the former Crown opening at (1355,875) to (1445,875) with 1234 gold intact. Build and generated-file verification passed. No device acceptance or release is implied.

Separate baseline failures reproduced on 914254db include mini-dungeons, monster-forts, snapshot-stronghold-courtyards, snapshot-frontier-regrowth-geothermal, snapshot-crown-regime-composition and cindermaw-ministry. These are historical results on that commit. Verify against the candidate before treating them as current failures or claiming resolution.

## Second review

Match towers and wall heights to the guards and the adjacent watchtowers. Some natural foreground occlusion is intentional. Both the Ironroot lance patrol and mounted archers use heavier direwolves with raised saddles. Their rider builds, encounter spacing and collision sizes stay unchanged. The shared wells, utility houses and loading shelters use front elevations throughout. Both ferry docks still select the same approved 918 by 459 sprite. Only the procedural fallback changed.

The Frontier and Crown road pass replaces overlapping approaches, a cottage obstruction, zigzags and service road gaps. It does not run automatic map-wide clearance. Match known endpoints once per zone and skip replacements over player buildings. On four additional seeds (0x47564103, 11, 2026, 907), each region had zero obstructed centerline segments at radius 15. The street audit retains the historical fixture for unaffected placements and save checks. Superseded raw road and setback totals no longer define acceptance on the revised maps. The Ironroot verge count may decrease after bridge prop relocation. Retire the obsolete nine-crossing test with its fixed rectangular banks. The regional fort test now runs actual movement both ways on all ten current crossings and checks actor clearance near their edges.

Comparisons are native Canvas captures and isolated asset renders. Road comparisons hold the other artwork constant. Review on hardware remains pending.

## Approved interior and field pass · 19 December 2026

The owner initially approved 22 prop designs and seven floor previews for implementation in #968. Earlier review notes about pending decisions do not apply to those designs. The selection is room-specific. Preserve the worker bedding beyond the Forest Crypt guest wing and the unchanged versions of these props elsewhere.

- Forest Crypt guest wing uses restored stone, inlaid borders and bedside textiles. The game table sits on the estate rug. Guest beds, lounge, hearth, game table and rug use the new drawings.
- Scornfang’s Treasury uses storehouse boards, an earthen receiving area, an unfinished masonry bay, a ledger mat and the private carpet already specified by the room plan. Cradles, workbench, ledger and cot match the work and household areas.
- Orchard Cellars use aged brick and woven sleeping mats with cots, preserves and tools. The Drowned Watchhouse uses the approved second pass. A recessed exit in the left wall faces a clear stone aisle. A settled bay holds the Reed Beasts’ nests, with a dry guardroom and a permanent desk for The Waterline Gambit at (735,635). The water and steps remain walkable. Seven original collision circles now align with timber supports, including two broken stumps. Preserve eight residents and all three traps. Migrate earlier rooms once, relocating only actors or drops caught inside moved posts. The exit interaction is inset to (64,150) to stay inside the walkable boundary. The original spawn remains in range.
- Signal Keep has a darkened beacon hearth, ore cart and household rug. The Shrine has ritual trim, barracks textiles, memoranda, a training dummy and a field kitchen. The Foundry uses heat-darkened brick pads, drain grates, press, cooling rack and grindstone.
- Frontier kitchens and training dummies and Ironroot ore carts and remains share the approved field drawings.

Presentation offsets apply only to zero-radius props. The cache and direct painter use one world origin. The Watchhouse and Mirejaw migrations account for changes to collision. The existing Greenwood migration fixture now expects the two inactive tutorial records on historical saves. The Treasury ending fixture admits Thornfang before simulating victory.

Run node tests/furnished-interiors.test.cjs for live room selection, nine floors, 29 furnishing types, 22 clear offsets, cache reuse, direct rendering and unchanged simulation state. The Phase 3 native captures cover 14 interiors. Physical device acceptance and publication remain separate.

## Sunken Archive · approved second preview

The approved interior has shallow water spreading over the floor along the western stacks, clear shelving beside the partitions, separate work areas and restored study textiles. The props, lamps, ledger, Neri, normal Keeper and captive cage share procedural drawings. The TRUE form retains its existing artwork. The extra shelf, press and workbench live only in the presentation layer.

Neri's last repair stop and return aisle keep her clear of the captive Keeper after the pact. No change to player collision, rescue conditions, rewards or the save format. Archive restoration, Keeper and floor-seam tests cover the repair circuit, rescue, TRUE encounter, old saves and passage boundaries. Device review remains separate.

## Mirejaw’s Treasury and regional supply caches · approved 21 December 2026

The approved targeted pass retains the existing fight and cache positions. Timber storage areas flank a flagstone aisle. Both crossings follow the divider openings. The mire pool and wallow now form a single shallow bank painted into the floor. It adds no terrain penalty. Remove the obsolete bedroll and keep the bench and curved chest aligned with their collision circles.

Existing version 3 Mirejaw rooms refresh their furniture once without rebuilding quest NPCs, renumbering recovered supplies or resetting the guards. Move occupants clear if covered by the relocated bench or chest. The save format is unchanged.

Scornfang, Mirejaw, Ridge Tyrant and Cindermaw use 2, 3, 3 and 3 sealed supply crates respectively. Each has a clear lid and a tied sack beside it in local colors. The pair remains one pickup. Preserve the diamond cue and the separate lost-currency recovery art. The Frontier has reconnaissance instead of a Treasury collection quest.

Run `node tests/treasury-supplies.test.cjs` for guard gating, walking routes, duplicate prevention, out-of-order collection, save restoration after each pickup, quest completion and exits. The test simulates guard defeat. `node tests/local-sites.test.cjs` covers regional quest rewards and legacy migrations. The fixed-camera Canvas view matched the approved Mirejaw preview. The broader Treasury redesign remains deferred.

## Preparation verification

The existing Ironroot landing requested a rope-coil with no drawing. An empty bake could be skipped during arrival and fail later when the prop became visible. The landing now has procedural rope art. The regional crossing test checks the actual alpha output of the landing props. Browser parity uses a test-only enemy key for registered-body accessories so the real swordsman stays procedural even with its old image cached.

Local diagnostic at 844 × 390, zoom 1, Normal Mage, fixed random 0.73. Run the Pixi arrival warmer on each major region in travel order, entering its main dungeon, side interior and available supply room separately and returning after each, then revisit Greenwood. All 35 sprite sources loaded. No attempted procedural bakes returned empty after the fix. All 14 interior returns reused the parent terrain and procedural art. Returning from Crown to Greenwood rebuilt 55 terrain tiles and reused actor art. This used real Canvas pixels and simulated GPU registration and upload. It does not establish GPU timing, hardware acceptance, every possible encounter state or campaign progression.

## Flooded Marches overworld | scope and future gameplay

The approved board, gate, trap placement and road changes above supersede the original placement freeze. Keep other changes local. Reuse a small set of silhouettes, distinguish firmer ground from wet margins, and relocate misplaced scenery without deleting props. Keep roads, interaction points, defenders, traps and travel usable. Review the actual game view with occupants present before accepting changes. Terrain color and vegetation alone must never imply a new collision boundary or a damaging patch. Map resizing is outside v0.9.2.

### Crowding at the start of a new campaign

At dc78df84, six seeded Normal Mage starts (seeds 1–6, 32-bit LCG with multiplier 1664525 and increment 1013904223) gave the same result on entering march. Of 41 daytime enemies, 15 were in the western third, 11 in the middle and 15 in the east by world X. The lake reduces usable land in the middle. These are spawn counts, not encounter rates or a measure of density per walkable area.

- At Reedport, three wallow residents and the three members of march-pack-7 start within 140 units of (880,1320). The accepted layout moves the quest board to Reedport and leaves both packs here.
- Eleven enemies start within 320 units of (2100,1100), including Mirejaw. Preserve the distinction between the nesting bank and the redoubt. Test sightlines with guards present.
- Forcing night and calling updateNight added four Lantern Wraiths. This checks initial spawning only.

### Intended gameplay for separate discussion | deferred

- Saw palmetto thickets could hurt the player on contact. Discuss contact rules, damage and pathfinding before implementation.
- Clearly identifiable sunken mud could slow traversal. No magnitude, party behavior or interaction with combat effects has been settled.
- Mosquito swarms would appear only at night around still freshwater, drain HP, heal themselves and receive the shared monster night bonuses. Aim for a noticeable presence at multiple suitable banks without crowding routes or piling onto existing encounters. No spawn count, balance values or displacement of existing groups approved.
- The current Marches night spawner assumes one species. Separate swarm spawning and dawn cleanup from the Wraith lifecycle. Keep Lantern Shore quest credit and ferry clearance specific to Wraiths. Verify reinforcements and save restoration independently.

These ideas and any further enemy redistribution require separate review. The defensive layout approval does not authorize those additional mechanics.
