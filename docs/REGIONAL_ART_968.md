# Regional art review for PR 968

This revision supersedes the raised crossing previews and the repeated rib pattern on cooled lava. Owner acceptance and physical device review remain open.

## Crossings

Keep all ten regional decks in the terrain plane. Draw each longitudinal edge with the road projection, with timber planks across the travel direction or staggered stone courses. Preserve Greenwood's 100 and 80 unit openings. The remaining eight use 84 units for a 70 unit road with narrow bindings. Rendering and collision use the same barrier gaps and bank profiles. The lowest Ironroot and southern Crown crossings meet roads at y=3000 and y=2400. Frontier and Crown approaches converge before the crossing, including on restored maps. Loose props remain separate.

## Single entrances

Keep the Frontier redoubt's 22 posts and north gate. Restore the three missing northwest posts on layouts affected by the road buffer when unoccupied. Use the outer yard for cooking and shelter. For Cindermaw, connect the 50 stone sections around a larger court with one north opening and route the east service road outside. Preserve combat bonus boundaries, defender count, skills and rewards. Move idle sentries to their stations and leave active combatants in place. Defer the enclosure change on existing layouts if the new wall is occupied or the expected road is absent.

## Shared artwork

The five regions share well geometry with regional roof colors. Crown waterworks, loading shelter, steam vent and ranged Crown guards use procedural art. Cooled lava uses occasional subdued basalt shapes with fewer flecks.

## Local evidence

Native Canvas captures cover all crossings and both compounds. Run node tests/regional-fort-art.test.cjs for centerline clearance in both directions, wall endpoints, guardian access, a Cordon opening and save repair. A serialized save from 914254db restored the hero from the former Crown opening at (1355,875) to (1445,875) with 1234 gold intact. Build and generated-file verification passed. No device acceptance or release is implied.

Separate baseline failures reproduced on 914254db include mini-dungeons, monster-forts, snapshot-stronghold-courtyards, snapshot-frontier-regrowth-geothermal, snapshot-crown-regime-composition and cindermaw-ministry. They remain unresolved.
