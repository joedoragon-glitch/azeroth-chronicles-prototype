# Flooded Marches · dev.457

This branch expands the outdoor map by 20% along each axis, from 3000 to 3600 units. Asset scale, the 40 daytime residents, Mirejaw, four night residents and the three interior maps retain their own existing rules. The extra area separates Reedport from the wallow. Guarded approaches remain dangerous by design.

The coach road from Greenwood enters at the boundary and stops at Reedport (290, 1289). The party arrives at (425, 1230), clear of the quest board at (505, 1150). The Crown causeway serves the Archive and the coast. Fisher Camp retains the inhabited stilt house and has one waterfront workshop on the eastern plot. Broad shallow margins give way to channels between raised roads. The Treasury receives provisions at a level pier beside its door. Two guards cover the dock and a three-member patrol covers the bend. Follow the separate eastern crossing for the coastal road. The redoubt has a single guarded approach. Lantern Shore keeps the Wraith settlement, night condition and ferry to Ironroot.

## Implementation

Edit the ground in `tools/marches/terrain.js`. Run `CHROMIUM=/path/to/chromium node tools/marches/render.cjs` from the repository root with Playwright installed. Commit the WebP and generated depth, road and deck geometry together. Pixi and Canvas use the same projected ground. Deep water blocks walking outside deck widths. The wet fringe is passable. Update the registered offline build with `npm run build`.

`src/prototype/marches-layout.js` records exterior anchors, patrol homes, scenery and historical prop order. The historical population pass preserves generated IDs and roles before placement. The first upgrade relocates existing actors and structures, keeping defeated enemies and their timers. The layout marker prevents repeating that move. The historical scenery order decodes compact v5 deltas. Preserve this order for old saves.

## Verification and acceptance

Run `MARCHES_PREVIOUS_ROOT=/path/to/previous-checkout node tests/coastal-marches.test.cjs` for predecessor migration, routes, deck traversal, both Treasury interactions, wall continuity and ferry timing. Also run field-patrol-homes, approved-regions, regional-handoffs, world-proportions and environment-atmosphere-source. Run `node tests/town-street-audit.test.cjs --region=march` for the nine connected road paths and `node tests/regional-crossings.test.cjs` for the ten through crossings and transport pairs. Check the guard positions with the player away from the door.

Local fixture coverage and Chromium captures do not establish earned campaign progression, physical-device acceptance, published availability or complete historical-save coverage. Keep #1054 open for playtesting. Recheck the redoubt approach from #1099 on device.

## Quests and tribute

The six objectives use the live locations of Mirejaw and Sela, outdoor Reed Beasts, the Archive, the guarded Treasury, Lantern Shore at night and the nesting bank survey. New surveys require the bank and two other sites. Legacy surveys retain the original any-three rule. Use the ferry deck for port discovery. Keep the three interior provision caches separate from the four finite outdoor tribute sources. The [regional economy table](SECONDARY_QUESTS_V2_PHASE_ONE.md) lists their coordinates and amounts. The old watchhouse-cache ID still refers to the nesting bank.

Use `node tests/march-tribute.test.cjs` to check physical scouting, collection and delivery with combat isolated. The Marches cases in local-sites, marches-notices and quest-waypoints cover progress, payment, bilingual notices and navigation.

## Polvillo follow-up · pending

Revisit effects on the expanded exterior after the layout review. Check shallow margins, the causeway piers, the Treasury pier and independent eastern crossing, Lantern Shore lights and ferry wake. Review Fisher Camp, the nesting bank, the wallow and the redoubt in daylight, twilight and darkness. Compare Pixi and Canvas at gameplay zoom with optimization on and off. Check that ripples stay on water, roads and elevated decks remain clear, and glows follow their actual sources. Keep the existing outdoor budget and guard positions. This is a separate visual review.
