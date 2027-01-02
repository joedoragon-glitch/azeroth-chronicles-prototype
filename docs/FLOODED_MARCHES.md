# Flooded Marches · dev.470

At night the four Lantern Wraiths start outside the silk shop near the beacon, beside the ferry cargo, at the caretaker’s table and by the courtyard lamp. They can still wander and converge in combat. Continue moves old ordinary posts by their former coordinates, without adding missing residents or relocating active Ringleaders. The two-kill quest and ferry clearance rules remain unchanged.

## Rescued town specialists · dev.479

Sela stands beside Reedport Refuge, clear of its roof. Neri stands near the board and uses her original town alchemist artwork again. The captive and restorer retain their distinct Archive artwork. Her work at the bookshelves stays in the Archive.

All five towns apply specialist positions after the regional layout and on NPC refresh. Existing Barracks stay in place. Each specialist has a second position if the first is blocked. New Barracks plots account for projected building height, including at future rescue sites. If both positions are obstructed in a historical layout the existing service position remains available for the engine to use.

Run `node tests/town-specialist-visibility.test.cjs` to compare opaque actor pixels against nearby scenery in the procedural Canvas artwork. This check covers the standard towns. It does not certify arbitrary historical layouts or phone rendering.

## Sela’s title · dev.477

Mirejaw’s captive is Sela the Marsh Instructor (Sela, instructora de las Marismas). The October 4 expanded campaign already placed her here under the title “Frontier Instructor”. Orin and Dara serve Ironroot Highlands. Lyss and Eren serve Ashen Frontier. No rescue or teaching assignments change. Restoring an older save refreshes the cached captive name and rebuilds the town service from the same entry.

## Map expansion · dev.463

This branch expands the outdoor map by 20% along each axis, from 3000 to 3600 units. Asset scale, the 40 daytime residents, Mirejaw, four night residents and the three interior maps retain their own existing rules. The extra area separates Reedport from the wallow. Guarded approaches remain dangerous by design.

The coach road from Greenwood enters at the boundary and stops at Reedport (290, 1289). The party arrives at (425, 1230), clear of the quest board at (505, 1150). The Crown causeway serves the Archive and the coast. Fisher Camp retains the inhabited stilt house and has one waterfront workshop on the eastern plot. Broad shallow margins give way to channels between raised roads. The Treasury receives provisions at a level pier beside its door. Two guards cover the dock and a three-member patrol covers the bend. Follow the separate eastern crossing for the coastal road. The redoubt has a single guarded approach. Lantern Shore keeps the Wraith settlement, night condition and ferry to Ironroot.

## Implementation

The outdoor roads share a single shaded bed of olive-brown soil. The offline bake rounds the forks before adding wheel marks. On cart roads the marks follow the curves 24 world units apart and fade at branch ends. Timber decks cover the tracks. Narrow paths keep their plain surface. Check both Reedport forks with `node tests/regional-road-junctions.test.cjs`. When changing only the paint, compare the generated geometry with an unmodified bake in the same Chromium build. Keep the shipped geometry if both bakes match and the browser alone introduced depth rounding differences.

Edit the ground in `tools/marches/terrain.js`. Run `CHROMIUM=/path/to/chromium node tools/marches/render.cjs` from the repository root with Playwright installed. Commit the WebP and generated depth, road and deck geometry together. Pixi and Canvas use the same projected ground. Deep water blocks walking outside deck widths. The wet fringe is passable. Update the registered offline build with `npm run build`.

`src/prototype/marches-layout.js` records exterior anchors, patrol homes, scenery and historical prop order. The historical population pass preserves generated IDs and roles before placement. The first upgrade relocates existing actors and structures, keeping defeated enemies and their timers. The layout marker prevents repeating that move. The historical scenery order decodes compact v5 deltas. Preserve this order for old saves.

The ground export spaces grass clumps in the projected view. The exterior keeps all its foliage, with selected palmettos, grasses and mangroves separated and stable left/right variations in the artwork. Two close cypress pairs lean apart at their original solid roots. Overlap with wandering wildlife is intentional. Restoring a save refreshes decorative plant positions without resetting encounters or moving owned props.

## Verification and acceptance

Run `MARCHES_PREVIOUS_ROOT=/path/to/previous-checkout node tests/coastal-marches.test.cjs` for predecessor migration, routes, deck traversal, both Treasury interactions, wall continuity and ferry timing. Also run field-patrol-homes, approved-regions, regional-handoffs, world-proportions and environment-atmosphere-source. Run `node tests/town-street-audit.test.cjs --region=march` for the nine connected road paths and `node tests/regional-crossings.test.cjs` for the ten through crossings and transport pairs. Check the guard positions with the player away from the door.

Local fixture coverage and Chromium captures do not establish earned campaign progression, physical-device acceptance, published availability or complete historical-save coverage. Keep #1054 open for playtesting. Recheck the redoubt approach from #1099 on device.

## Quests and tribute

The six objectives use the live locations of Mirejaw and Sela, outdoor Reed Beasts, the Archive, the guarded Treasury, Lantern Shore at night and the nesting bank survey. New surveys require the bank and two other sites. Legacy surveys retain the original any-three rule. Use the ferry deck for port discovery. Keep the three interior provision caches separate from the four finite outdoor tribute sources. The [regional economy table](SECONDARY_QUESTS_V2_PHASE_ONE.md) lists their coordinates and amounts. The old watchhouse-cache ID still refers to the nesting bank.

Use `node tests/march-tribute.test.cjs` to check physical scouting, collection and delivery with combat isolated. The Marches cases in local-sites, marches-notices and quest-waypoints cover progress, payment, bilingual notices and navigation.

## Exterior water effects · dev.462

The expanded map left one ripple on dry ground and others crossing the banks. Three open-water rings and six pier rings now sit clear of the wet fringe. The pier sites cover the eastern crossing, Treasury, Crown causeway, redoubt approach, Fisher Camp and Reedport. Ferry disturbances follow the boat. Quay reflections require darkness and open water. Surface effects share the existing 28-mote budget and respect Optimization Mode. Drift checks both ends and the midpoint against water and raised decks, with a 320-line limit.

The local environment-atmosphere-source test samples ring and reflection footprints across 96 frames, including daylight, twilight and darkness, and checks the full-map drift budget. These checks do not establish visual acceptance. Review movement, lights and overlap at the crossings, settlements, nesting bank, wallow, redoubt and Lantern Shore in Pixi and Canvas at 125% and 175% zoom, with separate Optimization Mode checks.
