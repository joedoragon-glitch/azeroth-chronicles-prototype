# Oversized assets — owner playtest review

This pass covers oversized assets only. Reserve undersized assets for a separate pass. Compare the rendered character and comparable objects at the same zoom. Allow differences justified by purpose, inhabitants and lore. The compressed house exterior in IMG_4050.jpeg is acceptable even if the interior is larger.

## 01 — Greenwood tents

IMG_4051.jpeg shows the fenced camp. Keep its three tents at their current sizes. Communal lodging justifies their size even for small goblins. IMG_4052.jpeg shows the solitary shelter beside the gate and round table. Match it to the two camp shelter props. The third tent is a landmark. The original proposal to shrink both sites by 20–25% was withdrawn.

| Greenwood placement | World coordinates | Drawing scale |
| --- | --- | --- |
| greenwood-den-0 | 780, 3015 | 1.18 × 1.06 → 0.90 |
| stronghold-goblin-road-fort-prop-0 | 2018, 1180 | 0.90 |
| stronghold-goblin-road-fort-prop-1 | 2260, 1185 | 0.90 |
| goblin-camp | 2260, 1480 | 1.06 |

All four use art_timber in visuals.js. Both tent paths return before generic feature scaling. The solitary portArt tent applied an extra 1.18 multiplier to the larger variant. furnishProp now selects bivouac 1 on the render copy for that placement only. Existing v4 placements retain their saved fields, position and zero collision radius. Other regions keep their portArt tents.

If future cases use separate, visually equivalent artwork, prefer the accepted reference asset. Review meaningful differences before replacing anything. Coordinate whole-image reuse with #1003. Matching pixels here establish eligibility only. Its inspected revision 1665729b checks enemies for pixel sharing. This change adds no texture cache rules.

## Verification in draft #1008

On the dev.347 base, tested Normal and Developer Ranger starts and v4 snapshot restores through presentEntity. Compared old and revised artwork in isolated Chromium Canvas and PixiJS 8.22.0 WebGL2 using the game bake function. At densities 1, 1.5 and 3 the corrected shelter matched both prop references pixel for pixel and all three camp images stayed unchanged. At density 1 the padded Pixi crop changed from 202 × 132 to 147 × 97 pixels. These checks cover isolated artwork. Full-scene phone acceptance remains open.
