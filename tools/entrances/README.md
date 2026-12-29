# Overworld entrance study · #1091

Visual prototype accepted for all 14 sites on dev.408 (c5f1934). The checkout still plays the original game. The installer writes a separate playable copy. No release, asset manifest, offline cache or save schema change is included in this PR.

## Reproduce

From this branch's root, prepare the normal Pixi vendor files if needed and use an unused sibling directory and a fresh browser origin.

```sh
node scripts/vendor-pixi.cjs
node tools/entrances/install.cjs ../entrance-preview
node ../entrance-preview/tools/entrances/verify.cjs "$PWD"
python3 -m http.server 8000 --bind 127.0.0.1 --directory ../entrance-preview
```

Keep the original checkout for comparison. Use disposable saves. The installer inserts the drawing functions into the normal scenery path and the placement code into world setup. If a source anchor changes, review the patch against that build and stage again in a fresh directory. Port the accepted changes to runtime separately before any release.

## Visual decisions

Use Greenwood's relationship between silhouette, approach and purpose. Keep each region's materials and colors. The visible fragment should explain where to enter and imply the rest of the interior.

| Site | Decision at gameplay scale |
| --- | --- |
| Forest Crypt | Retain the converted building and recessed opening. Clear the name above the roof. |
| Old Orchard Cellars | Keep the low stone mouth. A fruit basket connects it to the orchard. |
| Scornfang's Treasury | Preserve the fenced intake building and give the roof space below the name. |
| Sunken Archive | Rebuild as a partly submerged stone gallery with a book relief and descending stairs. |
| Drowned Watchhouse | Keep the lookout profile with reeds and water marks at its feet. |
| Mirejaw's Treasury | Rebuild as a barred loading house on piles. A net and water gauge place it on the marsh edge. Connect the approach. |
| Colossus Mine | Continue the rails out of the cut beside the ore cart. |
| Old Signal Keep | Clear the beacon and give the watch a wood supply. |
| Ridge Tyrant's Treasury | Rebuild as a fortified counting house with horn crest, scales and barred counters. Shift from (2170,330) to (2210,290) to spare the house. |
| Abyss Bastion | Let the eye climb from the lower gate along the switchback to the exposed launch platform. Show only a glimpse of the academy. |
| Ruined Shrine | Preserve the lamps and add stored shields beside the ritual space. |
| Citadel of Ashes | Move from (2400,1100) to (1930,590) on the northern volcanic flank. Extend the military road to the gatehouse. Keep the town intact. |
| The Crown Foundry | Extend the freight apron. Workers may obscure the sill in a crowd. |
| Cindermaw's Treasury | Rebuild as a sealed basalt vault with a side nest and drying rack. |

## Evidence and scope

Daylight Pixi WebGL2 at 125% and 175%, 1080 × 720, optimization off, no emergency mode. Canvas day at both scales and night at 125%. Controlled desktop Chromium captures with HUD hidden, field names and actors retained. The art review covers silhouettes, labels, approach, scale, local color and interior cues. Capture preceded final save fallback cleanup. No device or published-build claim.

Staged checks cover Normal and Nightmare routes, entry and return with seeded state including direct entry for gated content. Raw and packed pre-change v5 snapshots, guard continuity, exits from saves inside both moved sites, dedicated camp carry and occupied-site fallback are covered. No earned campaign or v4 certification. Save layout, Crown Foundry and Dark Crown route suites passed on the rendering copy.

Two existing suites also fail on untouched dev.408. Field patrol homes expects 64 residents and sees 65. Dungeon camps stops at Forest Crypt. Keep both visible during integration. The old Citadel proximity count also needs reassessment. Its six assigned guards remain, four posts move, and the two incidental Cindermaw guards remain at their own posts. Check encounter balance separately. Recheck with current lighting and particles before shipping.
