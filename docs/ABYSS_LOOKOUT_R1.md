# Abyss Bastion · Lookout Mountain · architecture study 1

> The [R2 canyon study](ABYSS_LOOKOUT_R2.md) supersedes this prototype. These coordinates and measurements describe the original review only.
Draft under #1060, based on main 80061678. The owner approved prototyping the concept. Visual acceptance, deployment changes, merge and publication remain open. The [air-superiority canon](ABYSS_AIR_SUPERIORITY_CANON.md) and [combat baseline](ABYSS_BASTION_DUNGEON_DEPTH.md#deployment-baseline) still apply.

[Cloudland Canyon](https://gastateparks.org/CloudlandCanyon) informs the escarpment, sandstone shelters and cascade. [Lookout Mountain Flight Park](https://flylookout.com/) informs the relationship between training space, the valley and a ridge launch. This is a fictional site. The outdoor garrison and civilian landing stay separate.

From the entry pass, the harness and planning sheds flank the assembly area. The waterfall drains past the feeding terrace on the left. The hatchery opens onto a sand bed on the right. Veyrith holds the outer ledge near the unfinished launch frame. Open beams and the canyon beyond the lip are scenery.

## Boundaries for review

The Canvas renderer and Pixi background share the procedural backdrop. One 3200 × 1800 offscreen canvas per active background renderer costs about 22 MiB of raw RGBA storage. A zone change on the next draw releases the reference. The study reuses the six existing walkable areas and gaps. Apparent changes of height are visual. Shelters, shallow water and framing add no collision or destinations. The existing 38 decorations, 26 guards, 18 hazards, Eren, Veyrith, rescue logic and saved coordinates retain their original data. Eggs remain on the apron, and the two wings still share a crowded central floor. Review the silhouette, sense of shelter and routes before committing to new geometry or moving defenders.

## Reproduce

Serve the checkout from its root on 127.0.0.1 port 8194. Run `node scripts/abyss-lookout-capture.cjs` with Playwright installed and optionally set CHROMIUM_PATH. The script draws a fresh Normal Paladin campaign using the game renderer, checks snapshots across draws and writes a 4480 × 2460 overview plus four 1680 × 1000 details. Detail views reposition the hero without ticking combat. No HUD or earned playthrough is implied.

The focused route test covered Normal and Nightmare with inflated hazards. Save layout, reinforcement placement, flight project, dragon identity, flight cues and mocked Pixi fidelity passed. Two assertions also failed on unchanged main. The dungeon pressure test expects rangedAim at line 36 and ranged release expects speed 850 at line 43, observing 1105. No combat tests or rules changed. Physical devices, GPU performance and campaign play remain unverified.
