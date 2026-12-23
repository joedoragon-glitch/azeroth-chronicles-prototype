# So I Became the Dark Lord's Problem — Greenwood Vale day/night visual design handoff

## Current direction · 23 December 2026 · draft #997

Joel selected **C** from the matched Millhaven and orchard comparison. C supersedes the first #997 treatment, the separate atmosphere proposal and the earlier #809 palette. Use this version for future Greenwood outdoor atmosphere work. Apply the grade once. Keep the existing day cycle, the 0.76 sunset warmth factor, sunrise and victory timing. Daylight, interiors, the other regions, terrain animation, audio and game rules are outside this change.

### Ordinary night

- Multiply the outdoor scene by `#a6b0dc` before the vertical gradient from `#273462` to `#131c3e` at 49% opacity. Fade the edge vignette out as darkness rises.
- Keep the hero glow at radius 122 with 0.13 opacity. The shared `greenwoodGlows` function defines both renderers’ light positions, falloff profile and source hierarchy. Warm pools use `#ffb151`, 1.18 times the base radius and 1.45 times the source opacity.
- Keep light attached to existing fixtures. Glass has an amber halo and a bright core. Only street lamps cast the additional 57 by 19 radius ellipse, 49 logical units below the glass. Preserve the 36-source limit. Several light shapes can belong to one fixture.
- The 14 existing outdoor motes drift as before and reach `#ddd8bb` at 0.30 opacity. Optimization Mode still omits decorative particles. All transitions use the existing darkness signal.

### Review and release

Compare Millhaven (560, 550) and the orchard (780, 2100) at clock 480. Keep roads, sprites and telegraphs legible without adding extra fixtures. The approved reference used 1100 × 650 at 1.25× camera zoom. The automated 150% sequence separately checks daylight and transitions. See [development state](DEVELOPMENT_STATE.md) for current evidence. Approval covers implementation only. Hold merge and publication.

### Earlier work

[#809](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/809) shipped the November correction in dev.260. [The November design record](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/817d430a594b23057d5cad7d1cc14c7ba72de758/docs/GREENWOOD_DAY_NIGHT_VISUAL_DESIGN_HANDOFF_20261105.md) preserves the earlier observations, trial values and review gates for historical reference. The mounted fixture catalog is retained. Other regions keep their own palettes.
