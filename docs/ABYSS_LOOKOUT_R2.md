# Abyss Bastion · two canyon rims · R2

> Historical R2. The [R3 floor and encounter](ABYSS_LOOKOUT_R3.md) supersede the arrival, academy, rescue location and capture procedure below.

Draft #1070 under #1060. This supersedes the R1 study on the draft branch only. The approved direction draws on [Cloudland Canyon](https://gastateparks.org/CloudlandCanyon) and the ridge launch at [Lookout Mountain Flight Park](https://flylookout.com/). See [air project canon](ABYSS_AIR_SUPERIORITY_CANON.md).

## Read the floor

The 4,400-unit coordinate square accommodates two irregular rims surrounding a waterfall basin. The academy at the pass leads left to the feed stores and Eren's rune works, or right through rider training to the sheltered eggs. The suspension bridge connects the two rims. From the east landing a spur leads to Veyrith and the unfinished launch. The key still comes from defeating the guardian. The player returns to the workshop to free Eren.

Both the artist and movement code use the two contours in the Lookout plan. For across-ridge u and down-valley v, world coordinates are (v + u, v − u). The collision query checks the bank segments crossing nearby 100-unit bands and excludes the backs of shelters. The rectangular bounds are the interior fort coverage envelope. They confer no permission to walk or shoot across the drop. The spring on top is shallow. The cascade, framing beyond the deck and distant valley are scenery. No vertical travel, flight or new interactions.

## Continuity

Space revision 2 migrates previous campaigns before position validation. Re-anchor the same occupants, loot and pending bases by landmark, move the party together and regenerate the automatic lights. The ordered v5 decoder restores the two old light identities before applying the new plan. Existing decor indices, 13 pair IDs, trap order, boss family, rescue and reward state remain. No new save format. Do not increment the layout revision without updating the migration and decoder.

## Measurements and review limits

The Normal and Nightmare route test now visits seven destinations in both directions with all 18 hazards inflated. The crossing test checks every guard, a blocked gorge, the bridge deck, a wounded and a defeated guard, pre-R2 compact prop order and a second save on the bridge. A separate local comparison loaded an ordered v5 file from the parent runtime. Arrival checks cover all four classes. Reinforcement placement, save layout, flight project, Veyrith identity, flight cues, fortifications and mocked Pixi checks passed. The dungeon pressure suite passed the Bastion checks before failing at the existing rangedAim assertion for a field Reed Beast, also present on the base branch.

For the [stationary comparison](ABYSS_BASTION_DUNGEON_DEPTH.md#deployment-baseline), use the same fixture at entry (480,480), bridge (2150,2150), Eren (1385,3215) and 130 units west of Veyrith (3121,2429). Both modes gave 0, 2, 4 and 2 original guards alerted respectively after five seconds. Four start within 500 of the boss. The 26 guards are provisional. Assess the longer approach, support reach, the boss's last stand toward the captive and the return trip before settling deployment. No balance approval or earned playthrough implied.

## Capture

Serve this checkout on 127.0.0.1 port 8194, then run `node scripts/abyss-lookout-capture.cjs` with Playwright. CHROMIUM_PATH is optional. One 5100 × 2460 overview and seven 1950 × 1100 details use the game Canvas renderer without HUD. Details reposition the Paladin without advancing simulation. The script compares campaign snapshots across each draw. The static 4050 × 2160 canvas costs about 33.4 MiB of raw RGBA per active background renderer. Actual GPU memory, mobile acceptance and frame pacing remain unverified. No publication.
