# Frontier town, river and recovery scenery — dev.108

Joel's nine 20 October screenshots show Emberwatch buildings disconnected from streets, unrelated fence fragments and crowded work props, riverbank/bridge clutter, a brown cap at the channel's map edge, repeated triangular poppies, an isolated cut-channel feature, and an unexplained flat circle. He requested aesthetic correction using the available space, more naturally varied poppies, and a grain-storage silo in place of the circle. The earlier dev.105 edge-plot review did not establish a coherent town composition; this is a separate, completed native scene audit of these reported areas.

## Composition audit and resulting behavior

| Area | Finding and correction |
| --- | --- |
| Emberwatch homes | Shared scenery passes had pushed roofs apart without preserving streets or household groups. Authored north, central and southern streets now organize existing houses into plots. Door paths connect the actual final fronts. No town house IDs were removed. |
| Refuge and service square | Refuge, supplier, quest board, recruitment and return transport have reserved frontages; rescued Eren/Dara use reserved specialist plots on future refreshes too. The original rest service point remains usable. |
| Work yards and watch | Workshops, timber, carts, supplies and equipment occupy work plots; watchposts sit by approach routes. Loose fences form a household boundary rather than isolated road obstacles. Existing hostile residents retain their positions and homes. |
| Town woodland | Nineteen original solid forest records falling inside the expanded streets move into woodland outside the town, with spacing and route clearance. Retained local nature conflicting with doors or final paths is replanted. No nature IDs are erased. |
| Regional roads | Only northwest fragments within x ≤ 1170/y ≤ 1500 are replaced. Every external segment and boundary exit is retained/reconnected. Existing relocated edge plots and broader region content remain. Twenty visible front paths pass physical clearance checks in the retained fixture. |
| Main ravine/river | Loose houses, wells, logs and trees receive useful bank setbacks; bridge decks/approaches stay open. Actual defensive fort walls retain their perimeter role. The photographed detached house/well/woodpile hamlet grouping is rebuilt on usable land. |
| Channel edge | The channel already ended at world size 3400; floor tiles extended past their anchors and painted a final ground strip. Frontier floor painting now clips to the same canonical map boundary. Native scene/pixel checks verify an open mouth and background beyond it. Crossing and channel collision continue to use the shared banks. |
| Isolated rectangular cuts | Two irregular rain-fed pools replace the secondary ravine segments near the training area. Broken stony margins, sparse reeds and short water glints make their purpose legible. The dry crossing remains open. Collision reads the exact displayed shore polygons, including body radius. |
| Unexplained circle | Replaced by a weathered grain silo with iron hoops, low metal roof, ladder, loading hatch, grain label and sacks. The solid silo has radius 70; the surrounding loading apron is walkable. This supersedes the briefly considered rock-outcrop correction. No storage menu or new reward mechanic is introduced. |
| Poppies | The old triangular mat is replaced with seeded loose stems, verge ribbons, crescents and broken patches. Eighteen additional small decorative patches extend recovery scenery across the map. Stem heights, spacing, leaning and density vary without per-frame randomness. |
| Night composition | Existing occupied windows, sheltered service lights and work fires remain; native day/night town views were inspected with rescued specialists present. Accepted character bodies, bows, lips, staffs and Veyra remain unchanged. |

The frozen dev.107 fixture contains 391 props; dev.108 retains every original ID and adds eighteen nonblocking flower patches (409 total). Its 115 relocated records are listed by exact before/after coordinates in `tools/visual-review/emberwatch-river-dev108/layout-audit.json`. Existing-save placement checks prefer player constructions and living actor positions over new solid plots, selecting nearby alternatives when necessary. The one-time `frontierSceneVersion` migration and persisted specialist plots prevent repeated rearrangement. Enemy IDs, positions, homes, dead state and progression are preserved. The v4 asset validation ceiling is raised from 400 to 512 so the legitimate expanded scenery can reload; larger malformed collections still reject. Save schema and storage keys remain v4.

## Review and focused checks

`tools/visual-review/emberwatch-river-dev108/` retains the old save, original native town/bridge/channel/pool views, revised views, a night town view, granary context, isolated silo and four flower forms. `review.cjs` renders current native canvas scenes and checks scene-state purity. The isolated art and procedural design handoffs are retained for the silo, pools and flower variants; this is implementation of requested concepts, not a claim that Joel separately approved unseen exact artwork or requested new raster sprites.

`check.cjs` verifies ID/enemy/progression preservation, idempotent migration/reload, front-path clearance and reachable doors, future specialist refresh, occupied actor/construction plots, all four added flower forms, water/body-radius geometry, dry crossing, silo/apron collision, main bridges and channel boundary pixels. Existing map navigation across five regions, dev.107 crowd escape and dev.105 field-boss reset checks pass. Gathering/Recall route checks, changed-source formatting and build/generated consistency complete the focused release checks. No whole-game or browser matrix is run; this is native rendering plus headless behavior/access evidence, not a full campaign, all random seeds or device-FPS certificate. Owner live appearance/play feedback remains meaningful.

## Publication

PR #342 merged as `33d002de795e7b1439808c00b786a6d9f1aacfe0`; package-only run 39426391907 succeeded. All 19 exact live files match. Normal workflow restored; receipt: `docs/evidence/FRONTIER_DEV108_PUBLICATION_20261020.json`.

## PR #968 visual revision, 19 December 2026

The Ashen Frontier channel remains a ravine. Layered rock faces replace the transverse marks and repeated triangles. Stone spans follow the same openings as before. The cart and lookout use the revised timber drawings shared with Ironroot. The return caravan uses Ironroot’s outbound pack animal. This candidate has no publication authorization.
