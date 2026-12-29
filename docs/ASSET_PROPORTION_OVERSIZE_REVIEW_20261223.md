# Oversized assets — owner playtest review

**Published in dev.349.** [#1008](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1008) merged at [`905a2fa5`](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/905a2fa5659552eba97bbb65e429fbf767e7b0c3). [Pages run 51906971704](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/51906971704) passed. Public files were verified. Physical-device acceptance remains pending.

The owner closed the v0.9.2 oversized-building review after these seven findings. Reserve undersized assets for a separate pass. Compare the rendered character and comparable objects at the same zoom. Allow differences justified by purpose, inhabitants and lore. The compressed house exterior in IMG_4050.jpeg is acceptable even if the interior is larger.

## 01 — Greenwood tents

IMG_4051.jpeg shows the fenced camp. Keep its three tents at their current sizes. Communal lodging justifies their size even for small goblins. IMG_4052.jpeg shows the solitary shelter beside the gate and round table. Match it to the two camp shelter props. The third tent is a landmark. The original proposal to shrink both sites by 20–25% was withdrawn.

| Greenwood placement | World coordinates | Drawing scale |
| --- | --- | --- |
| greenwood-den-0 | 780, 3015 | 1.18 × 1.06 → 0.90 |
| stronghold-goblin-road-fort-prop-0 | 2018, 1180 | 0.90 |
| stronghold-goblin-road-fort-prop-1 | 2260, 1185 | 0.90 |
| goblin-camp | 2260, 1480 | 1.06 |

All four use art_timber in visuals.js. Both tent paths return before generic feature scaling. The solitary portArt tent applied an extra 1.18 multiplier to the larger variant. furnishProp now selects bivouac 1 on the render copy for that placement only. Existing v4 placements retain their saved fields, position and zero collision radius. Other regions keep their portArt tents.

If future cases use separate, visually equivalent artwork, prefer the accepted reference asset. Review meaningful differences before replacing anything. Coordinate whole-image reuse with #1003. Matching pixels here establish eligibility only. Merged #1003 supersedes the earlier monster-only checkpoint. Use the [renderer counters](ARCHITECTURE.md#pixi-loading-during-startup-and-travel) to verify actual reuse. This change adds no texture cache rules.

## Earlier tent verification on dev.347

On the dev.347 base, tested Normal and Developer Ranger starts and v4 snapshot restores through presentEntity. Compared old and revised artwork in isolated Chromium Canvas and PixiJS 8.22.0 WebGL2 using the game bake function. At densities 1, 1.5 and 3 the corrected shelter matched both prop references pixel for pixel and all three camp images stayed unchanged. At density 1 the padded Pixi crop changed from 202 × 132 to 147 × 97 pixels. These checks cover isolated artwork. Full-scene phone acceptance remains open.

## 02–03 — Timber posts and Crownwatch civic buildings

- Eight freestanding wooden watchposts use 75% of their earlier artwork scale. Both Dark Crown placements stay fixed. Of six Ashen Frontier posts, only the inspection spur (2700, 950) and roadworks yard (1310, 580) needed moving to clear paving. The Frontier regionalWorks revision advances from 1 to 2 for visited v4 regions without replaying other outdoor changes. Keep the Ironroot lookout, wall towers and tents independent.
- The Ministry (settlement-major-2) retains the first draft’s 110% base scale. A second gallery raises the central tower by another 20% of the previous total height. The entrance, side wings and footprint stay fixed. No interior or dungeon is in scope.
- The owner identified the public geothermal bathhouse as the building with the plain roof. Preserve the size, chimney, masonry, stair alignment and central lamp. A level eave rests on the façade. Slate courses continue over both hips, meeting the chimney flashing and the steam-emblem pediment. Framed windows and paneled doors remain. Neither building changes collision or interaction.

## 04–07 — Ironroot and the Ashen Frontier return

- Stonecross pay station (504, 2085) scales the seated clerk, coins, desk and painted shadow together to 65%.
- Keep the large Ogre hearth camp shelter (1045, 2975) for v0.9.2. Larger occupants justify the size. A later redesign could use locally available materials and distinctive ogre construction.
- Crown direwolf lancers and mounted archers use 80% scale for rider, mount, weapons and rank trim. The health plate follows the scaled height. Combat geometry, movement and damage stay unchanged.
- The Ironroot departure (3100, 500) and Ashen Frontier return (190, 460) share the 80% pack animal treatment. Only Ironroot shows two additional decorative animals, at (3100, 347) and (3140, 210). Both renderers collect them for depth sorting without inserting them into saves, navigation or NPC lists. Keep one boarding point per end. The loader compares whole images within a render kind. Equal artwork across NPC and prop kinds does not establish one shared GPU texture.

## Focused checks — 26 December 2026

Run `node tests/oversized-scenery.cjs` for the targeted engine regression. Scripted Normal and Developer travel and v4 round trips covered prior Frontier placements. Sampled all eight tower support and ladder positions against road widths and inspected projected scenes. Chromium Canvas and PixiJS WebGL2 checks at 1×, 1.5× and 3× covered 15 artwork samples including both mounted roles and rank variants. The four pack animals produced identical crops and framebuffer output at each density. These checks leave earned travel and installed-device acceptance open.

Against c23917b4, measured Canvas bounds at 1× changed from 118 × 148 to 118 × 178 for the Ministry and stayed 162 × 145 for the baths. The 32 × 52 entrance crop was identical. Both buildings were also inspected in a projected Crownwatch scene. Rebuilt the worker from the current template and existing inventory with fresh fingerprints for the four changed runtime scripts and build-info.js. Offline packaging subsequently passed in the release workflow linked above.
