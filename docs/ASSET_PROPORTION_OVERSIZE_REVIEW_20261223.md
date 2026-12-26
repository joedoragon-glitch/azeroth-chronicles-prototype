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

If future cases use separate, visually equivalent artwork, prefer the accepted reference asset. Review meaningful differences before replacing anything. Coordinate whole-image reuse with #1003. Matching pixels here establish eligibility only. Merged #1003 supersedes the earlier monster-only checkpoint. Verify reuse of identical complete scenery images when integrating. This change adds no texture cache rules.

## Tent verification in draft #1008

On the dev.347 base, tested Normal and Developer Ranger starts and v4 snapshot restores through presentEntity. Compared old and revised artwork in isolated Chromium Canvas and PixiJS 8.22.0 WebGL2 using the game bake function. At densities 1, 1.5 and 3 the corrected shelter matched both prop references pixel for pixel and all three camp images stayed unchanged. At density 1 the padded Pixi crop changed from 202 × 132 to 147 × 97 pixels. These checks cover isolated artwork. Full-scene phone acceptance remains open.

## Ironroot playtest — 26 December 2026

These are scale trials rendered separately with the game’s Canvas painters. Only finding 01 has a runtime fix in this draft. The earlier Crownwatch tower and building comparisons remain under review.

- **Stonecross pay station** (`ironroot-life-stonecross-0`, 504, 2085). The seated clerk, desk and coins are one decorative drawing, `portArt: pay`. At the same scale the drawing is 87 pixels tall beside a 62-pixel Ranger. The reviewer proposes trying 65% for the whole station. The owner flagged the proportions without setting a number.
- **Ogre hearth camp** (`stronghold-ogre-hearth-fort-prop-0`, 1045, 2975). Keep its current size and art for v0.9.2. The occupants justify the larger shelter. A later redesign should use local materials and distinctive ogre construction while retaining capacity. Exclude it from the Greenwood correction.
- **Crown direwolf patrol**. The generated Ironroot encounter contains two lancers and two mounted archers. Trial the owner's 80% size for the complete rider and mount together. Preserve the art, combat reach and movement. Check health bars, rank trim and effects with the smaller silhouette before integration.
- **Pack beast caravan to Ashen Frontier** (`outbound`, 3100, 500). The transport currently draws one camel. Trial 80% size and two matching decorative companions to screen right. The preview uses (3100, 347) and (3140, 210) near the pen and loading bay. Keep one travel interaction and the existing arrival and road anchors. Check scene edges, labels, layering and both renderers before settling placement.

#1003 has taken dev.348 on main. Reconcile this branch’s provisional version and release records before integration.
