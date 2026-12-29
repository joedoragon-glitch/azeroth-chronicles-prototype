# Regional atmosphere and terrain motion · Greenwood lighting C

## Flooded Marches · dev.414 published · #708

#1100 merged and shipped at `a12e580c` with the published #1096 audio. Preserve the existing music and environmental mixes. #1098 owns twilight audio and the Cellars. The [regional art record](REGIONAL_ART_968.md) governs layouts and the [development record](DEVELOPMENT_STATE.md) tracks releases.

- The coastal bank meets the eastern boundary beside Mirejaw’s Treasury. Keep the collision polygon and the dry margin through every bend. The causeway uses the same support positions for timber and small rings. Anchor the ferry motion to the actual boat and keep reflections off the canopy and deck.
- Keep wet nets, mangrove roots and fishing gear active near their sources. Only actual cookfires emit smoke. Preserve the cool short insect pulses, the Wraith silhouettes and the warm quay reflection.
- Follow the displayed furniture positions. All three rooms retain daylight firelight. The nine enclosed Watchhouse and Treasury lanterns have their glass 36 logical pixels above the base. Keep the Archive intake desk unlit. The work lamps, heated brazier, drying pages and submerged western stacks distinguish restoration from the other rooms.
- The Watchhouse has a flooded nesting bay and a dry guardroom. Mirejaw’s Treasury has one shallow bank with occasional bubbles. Use the floor painters’ contours, not retired water props. Preserve the aisle, cache diamonds and traps. Use the existing 28 outdoor and 16 indoor slots, with a separate 36-source light budget. Optimization Mode suppresses the decorative motion.
- Check the ferry, Treasury approach, Keeper’s work area, nests and cache aisle at 125% and 175% in Pixi and Canvas. The coastline check passes before the separate pre-existing redoubt failure in #1099. Keep the occupancy and wall assertions intact. Physical-device acceptance is pending.

## Greenwood visual follow-up · dev.412 published · #708

Joel accepted the stationary waterwheel and light spray for v0.9.2. Defer further mill polish. #1097 merged and shipped at 3fc63e1b. #1098 tracks twilight audio and the Cellars mix separately. The [development record](DEVELOPMENT_STATE.md) tracks the live build. Preserve the audio work in its own branches.

- Keep the existing sky, river and pond. Daytime gusts lift clusters of pollen. Different plants quiet down at different points in twilight. Fireflies blink independently in sheltered growth and rest between flashes. Open wildflowers go quiet. Spray stays at the wheel and sluice.
- The Forest Crypt is becoming a winter residence. The finished left wing has a masonry chimney. The eastern framing stays open. Move the smoke with the current entrance NPC and use the same flue coordinates as the roof painter.
- In the Crypt, keep the mantel candles separate from the open fire. Let dust settle around tools and supplies. Cooking steam belongs to the hanging pot in Old Orchard Cellars. In Scornfang’s Treasury, follow the rendered ledger and its coins. Keep the papers still and the desk unlit.
- The three interiors keep gentle local light by day. Preserve the existing night grade, hero and carried lanterns. Optimization Mode retains light and suppresses motes. The limits remain 28 outdoors, 16 indoors and 36 light sources. Both renderers share the projected effects. Physical device and player acceptance remain open.

## Published environment integration · dev.411 · 29 December 2026

#708 tracks scenery-based atmosphere. #486 retains physical Pixi parity and long-session checks. These two PRs shipped together. #1075 supplies particles and the Watchhouse fix, followed by #1076 for lighting. Preserve the dev.409 entrance changes and dev.410 Greenwood audio. Use the development record for publication status.

Follow the live entrance NPC, including saved layouts that retain an older site. The Foundry’s four painted flues share their coordinates with the exhaust and draw from the same 28 outdoor slots. Keep the court, freight road and nearby lava crossings clear. Run the entrance relocation tests in Normal and Nightmare with the dev.408 save fixture. Check the Watchhouse exit in both directions.

The estate windows, signal beacon and gate lamps, shrine candles, Foundry furnace windows and warm tower slits use the entrance portrait coordinates. The Mine and Greenwood Treasury retain their existing fixtures. Leave cold arches, banners and sealed openings unlit. Test the relocated Citadel and Ridge Tyrant’s Treasury against their current and fallback positions.

## Interior continuity

- Citadel of Ashes (#1066) keeps the academy muster drafts and forge heat on the hearth side of the bench. Preserve the 32 defenders. Room reassignment and additional storytelling remain deferred under #1060.
- Abyss Bastion (#1070) uses the actual canyon contours, basin exclusion and shelf test. The launch prop is a position reference for the deck painted into the backdrop. Keep the hatchery descent and lower landing readable. Do not create an extra actor or change the six summons.
- Colossus Mine (#1077, #1078) keeps receiving grit and Dara’s forge heat separate from Garun’s collection. Use the shared rider scenery for intermittent straw and settling dust in Crag’s wing and the timber passage. Keep bunks and the ramp free of a blanket effect. The connected Treasury remains a separate zone.
- Use the live layout containment function first, then the authored rectangle union or square footprint. When a room exceeds 16 active sources, prefer nearby scenery by projected anchor with stable identity as the tie breaker. The main entrance alone does not exercise the dispatch wing.

## 28 December 2026 · World-space atmosphere · #708

Use the current story first. See the regional accounts in `narration.js`, the entrance briefings in `menus.js` and side-site lore in `rules.js`. Scenery supplies positions for effects that suit those accounts. A sparse site may need better art. Do not fill empty space with a camera overlay.

| Place | Motion and reason |
| --- | --- |
| Greenwood | Daytime pollen gives way to sparse yellow-green fireflies. The Crypt is a winter estate under construction, with reclamation work and household hearths in related sites. |
| Flooded Marches | Small insects pulse at dusk among wet plants, with no Wraith-sized glow. Damp nets, drying racks and water in the Archive, Treasury and Watchhouse support occasional drops. |
| Ironroot | Flecks follow the canopy wind. Settling grit follows the ore trade at carts and sorting areas, including the Mine. Occupied homes and the Keep stay quiet around their hearths. |
| Ashen Frontier | Pale seeds tumble through regrowth on an old battlefield. Preserve the contrast between recovering countryside, an occupied shrine and the wind at Veyrith’s unfinished air project. |
| Dark Crown | Keep the capital busy. Animate curling steam over thermal outlets, short pressure releases at intake valves, intermittent exhaust and sparks over workshops, and flickering embers above braziers, cookfires and field kitchens. Leave houses and cold ash patches clear. The live geothermal intakes and communal roost define shimmer and occasional ash. At the Citadel, brief draughts at muster and heat at the forge leave command rooms quiet. |

**Dark Crown workshop pass.** The main flow and two industrial channels seed embers at the molten core, excluding the bridge approaches. The air shimmer uses moving highlights. No full-screen filter or extra texture is needed. Distribute the 28 slots among visible sources before adding secondary sparks. Each wisp uses two overlapping soft gradients. Outdoor vapor is separate from indoor forge heat. Leave command rooms, unlit homes and cold ash deposits quiet. Keep the active renderer’s Optimization Mode exclusion.

**Map maintenance.** Canvas and Pixi project the same current props. Keep stable IDs when moving them. The structure or natural material selects motion, the ID varies its phase. New material names need review in `atmosphereMotes`. Keep the communal roost stronghold tag. Reuse the authored floor union or the current square footprint for side rooms. If future floors use a new shape, update the containment check alongside the drawing path. All five regions allow up to 28 outdoor particles per view. Dungeons, side sites and treasuries allow 16. When crowded, prefer nearby scenery using fixed projected anchors and stable IDs within each emission round. Outdoor distance accounts for viewport proportions. Keep the whole mote and its halo inside the field boundary. Empty views may have zero. Terrain and lava strokes have their own limits. No emitter state is saved.

**Renderer check.** The Watchhouse exit is a usable NPC whose door is painted into the wall. Keep it out of Pixi texture preparation and actor drawing. Preserve its label, interaction and return trip. Test with `node tests/watchhouse.test.cjs` and `node tests/environment-atmosphere-source.test.cjs`. Also enter through the Marches menu and return with Interact. Inspect the renderer on both sides.

### Evening light in inhabited settlements

Selected homes show one candlelit room at dusk. Use the rendered facade and stable regional house ID to select a room. Leave other homes dark. Follow the mullions on cottages and stilt houses, mirrored Ironroot glazing, angled Frontier panes and Crown upper floors. The Ironroot cooking hearth uses a stone-house map type but has no window. Workshops retain their exterior fixtures.

Lanterns vary gently, candles more slowly and open fires more strongly. Only exposed cookfires and braziers move their bright cores. Use the presentation clock, honor reduced motion with steady illumination, and keep the hero’s baseline steady. Fade with the existing daylight cycle. Canvas and Pixi share the light commands. Pixi changes opacity and position without regenerating gradient textures for flicker. All panes count toward the existing 36 lights. No simulated residents, save state or additional particle slots.

### Mounted lamps and nearby actors

In Dark Crown, the two market canopies carry real hooded lamps. Their warm counter light is shared by the supplier, recruiter and quest stalls. Keep the spill local and preserve the quiet housing terraces. The 36-light budget is independent of the 28 outdoor particles.

The Citadel forge light and rising heat share the left hearth. For Marches quay lamps, beacon and silk store, project the glass coordinates with the camera and keep the glow radius in logical pixels until final composition.

The estate carriage gate carries two lights at its painted posts. Its smaller foot gate stays dark. The two Greenwood timber gateways and Colossus Mine entrance also have paired lamps. Both faces of the rider dispatch gate have paired lamps aligned to their own perspective. Crag’s dispatch table carries one small lamp. Bunks and stalls stay unlit. Archive desk lamps follow their rendered furniture, with no added flame on the intake desk. In the Archive, Watchhouse and Marches Treasury, moved furnishings supply the same displayed positions to dust, drops and lights. Keep the saved locations intact.

At night both renderers composite the lamp pools over the scene, including the hero. A hero near a working lamp should warm on the side nearest the glass. The hero’s baseline visibility glow is independent. Compare the same position, time and zoom with the local source disabled before changing the baseline. This is two-dimensional light falloff without surface normals or cast shadows.

## Lighting and landscape baseline · 23 December 2026 · PR #997

Joel selected C for Greenwood outdoor night in the Millhaven and orchard comparison. That release authorization applied to #997 only. Let the place, its people and its materials tell the story. Neither political allegiance nor distance from Greenwood determines how dark, barren or purple a region should be.

### Shared sky and regional references

Sunset warms the scene from the left and sunrise from the upper right. Both use a single soft screen wash at 0.29 times the existing warmth, falling to zero at the endpoints. Victory sunrise retains its 1.25 multiplier. This replaces the outdoor diagonal overlay and the earlier Greenwood 0.76 sunset adjustment. Preserve the clock, Nightmare rules, interiors, camera settings and 1× rendering cap.

| Region and reference | What to check at gameplay scale |
| --- | --- |
| [Greenwood Vale](GREENWOOD_FLAGSHIP_WORK_HANDOFF_20261028.md) · Virginia and Carolina Piedmont | A cultivated valley. Keep the original second-pass river proposal from the dev.341 comparison. Fine curved strokes, brighter crests, small wakes and occasional glints travel downstream at 29 world units per second. Joel’s objection applied only to the mill pond. Keep its intermittent breeze without rings or lines. |
| [Flooded Marches](COASTAL_MARCHES_DEV134.md) · Florida wetlands | Slow, broad basin glints, a narrower moving feeder, intermittent lake and rain-pool movement and soft tidal light along the irregular shoreline. Leave the ferry approach clear. |
| [Ironroot Highlands](HIGHLANDS_APPALACHIAN_DEV138.md) · Appalachians, Blue Ridge and Smokies | Broken crests accelerate through constrictions and form short wakes at the banks, a crisper shoreline rhythm and cool air over warm woods. Preserve the rocky banks and all three crossings. |
| [Ashen Frontier](SNAPSHOT_IMPLEMENTATION_20261013.md) · Verdun, France, after WWI | The war ended long enough ago for regrowth to be visible amid old damage. Keep the rocky ravine and draw a flowing river along its full length, with grass and poppies on the banks. Retain both crossings and separate quiet rain pools. Blue nights and warm inhabited streets. |
| [Dark Crown](DARK_CROWN_NATURAL_LANDSCAPE_WORKSTREAM_20261104.md) · Craters of the Moon, Idaho, and Newberry, Oregon | Ordinary daylight and slate night sky over basalt, older green islands and a working capital. Keep violet in the materials. Confine molten light to the main flow and both industrial channels. Preserve local ash and geothermal shimmer. |

### Implementation

In `src/prototype/visuals.js`, `surfaceMotion` supplies both `paintSurface` and `terrainMotionLines`. Canvas paints moving surfaces directly. Pixi keeps them out of the ground raster and draws river strokes and reuses soft gradients beneath the actors. Scale logical positions once at camera zoom. Both shorelines sample the wet side of the existing bank. Do not add a second water overlay. Pollen and wetland insects use soft halos. Crown vapor and incandescent embers use the same pooled gradient path. Keep the existing optimization exclusions and local Crown effects.

The [Frontier town and river record](FRONTIER_TOWN_RIVER_20261020.md) distinguishes the long channel from the separate rain pools. The dry crossing between pools does not make the main ravine dry. Keep the existing ravine collision type and saved geography.

Both renderers use `outdoorNight` for regional moonlight and `outdoorGlows` for mounted light, with C retained in Greenwood. Keep the Marches daytime colors. In the capital, retain natural slate-blue night and restore localized heat along all three lava runs using `lavaGlows`. Do not tint the whole sky purple or add general ash. Preserve indoor grading.

### Greenwood ordinary night

- Multiply the outdoor scene by `#a6b0dc` before the vertical gradient from `#273462` to `#131c3e` at 49% opacity. Fade the edge vignette out as darkness rises.
- Keep the hero glow at radius 122 with 0.13 opacity. The shared `greenwoodGlows` function defines both renderers’ light positions, falloff profile and source hierarchy. Warm pools use `#ffb151`, 1.18 times the base radius and 1.45 times the source opacity.
- Keep light attached to existing fixtures. Glass has an amber halo and a bright core. Greenwood street lamps cast the additional 57 by 19 radius ellipse, 49 logical units below the glass. Preserve the 36-source limit. Several light shapes can belong to one fixture.
- Pollen and fireflies share the 28 outdoor slots with mill spray and chimney wisps. Optimization Mode still omits decorative particles. Dusk and dawn follow the existing darkness signal.

### Review and release

Compare Millhaven (560, 550) and the orchard (780, 2100) at clock 480. Keep roads, sprites and telegraphs legible without adding extra fixtures. The approved reference used 1100 × 650 at 1.25× camera zoom. The automated 150% sequence separately checks daylight and transitions. See [development state](DEVELOPMENT_STATE.md) for current evidence. See PR #997 and its associated Pages run for merge and deployment evidence.

### Earlier work

[#809](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/809) shipped the November correction in dev.260. [The November design record](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/817d430a594b23057d5cad7d1cc14c7ba72de758/docs/GREENWOOD_DAY_NIGHT_VISUAL_DESIGN_HANDOFF_20261105.md) preserves the earlier observations, trial values and review gates for historical reference. The mounted fixture catalog is retained. The regional table above governs the current outdoor treatment.
