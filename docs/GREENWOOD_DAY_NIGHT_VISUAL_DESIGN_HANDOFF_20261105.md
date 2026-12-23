# Regional atmosphere and terrain motion · Greenwood lighting C

## Current direction · 23 December 2026 · PR #997

Joel selected C for Greenwood outdoor night in the Millhaven and orchard comparison. The owner authorized the regional second pass, merge and publication, with device playtesting to follow. Let the place, its people and its materials tell the story. Neither political allegiance nor distance from Greenwood determines how dark, barren or purple a region should be.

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

In `src/prototype/visuals.js`, `surfaceMotion` supplies both `paintSurface` and `terrainMotionLines`. Canvas paints moving surfaces directly. Pixi keeps them out of the ground raster and draws river strokes and reuses soft gradients beneath the actors. Scale logical positions once at camera zoom. Both shorelines sample the wet side of the existing bank. Do not add a second water overlay. Outdoor motes use curved drift and soft halos where present. Keep the existing optimization exclusions and local Crown effects.

The [Frontier town and river record](FRONTIER_TOWN_RIVER_20261020.md) distinguishes the long channel from the separate rain pools. The dry crossing between pools does not make the main ravine dry. Keep the existing ravine collision type and saved geography.

Both renderers use `outdoorNight` for regional moonlight and `outdoorGlows` for mounted light, with C retained in Greenwood. Keep the Marches daytime colors. In the capital, retain natural slate-blue night and restore localized heat along all three lava runs using `lavaGlows`. Do not tint the whole sky purple or add general ash. Preserve indoor grading.

### Greenwood ordinary night

- Multiply the outdoor scene by `#a6b0dc` before the vertical gradient from `#273462` to `#131c3e` at 49% opacity. Fade the edge vignette out as darkness rises.
- Keep the hero glow at radius 122 with 0.13 opacity. The shared `greenwoodGlows` function defines both renderers’ light positions, falloff profile and source hierarchy. Warm pools use `#ffb151`, 1.18 times the base radius and 1.45 times the source opacity.
- Keep light attached to existing fixtures. Glass has an amber halo and a bright core. Only street lamps cast the additional 57 by 19 radius ellipse, 49 logical units below the glass. Preserve the 36-source limit. Several light shapes can belong to one fixture.
- The 14 existing outdoor motes reach `#ddd8bb` at 0.30 opacity. Optimization Mode still omits decorative particles. All transitions use the existing darkness signal.

### Review and release

Compare Millhaven (560, 550) and the orchard (780, 2100) at clock 480. Keep roads, sprites and telegraphs legible without adding extra fixtures. The approved reference used 1100 × 650 at 1.25× camera zoom. The automated 150% sequence separately checks daylight and transitions. See [development state](DEVELOPMENT_STATE.md) for current evidence. See PR #997 and its associated Pages run for merge and deployment evidence.

### Earlier work

[#809](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/809) shipped the November correction in dev.260. [The November design record](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/817d430a594b23057d5cad7d1cc14c7ba72de758/docs/GREENWOOD_DAY_NIGHT_VISUAL_DESIGN_HANDOFF_20261105.md) preserves the earlier observations, trial values and review gates for historical reference. The mounted fixture catalog is retained. The regional table above governs the current outdoor treatment.
