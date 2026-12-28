# Citadel of Ashes · Stage 1

Review-only architecture walkthrough for #1060, based on dev.393. Run in its own page. The plan replaces the in-memory Citadel rules for that page only. Never load it into the campaign app.

## Asset audit and scope

The existing 1500-unit interior has four partitions and sixteen decorations including eight torches. Its flat wall treatment and furniture (for example the command desk) do little to distinguish one area from another at gameplay zoom.

The study uses a 2880-unit extent (20% wider and longer than the initial study) with an open basalt rim, a gate and muster yard, a central command dais, two lateral service routes and a separate inner court. The west service court contains a roofed guardhouse and supply shelter. The bunks occupy the adjacent cutaway barracks. The eastern orrery court connects to the timber-floored gallery, ritual room and forge. The vanity has a separate annex off the inner court. The service routes are open cutaways. The room and passage union controls navigation and floor clipping. The same partition gaps govern collision and visible openings. Interior dividers occupy 18 game units across, with 24 at the gate. Their bevels and trim are visual. Perimeter windows skip adjoining partitions.

The new cached Canvas pass draws the volcanic enclosure, raised masonry, inlays and platforms. It uses the existing Dark Crown terrain painter, dungeon floor clipping, projection and live actor and prop rendering. Reused assets include the orrery, command desk, ritual array, foundry pieces and a Crown ash house. The guardhouse watches the supply yard and has no recovery interaction. Both yard buildings retain their original facades under matching slate roofs. Paving follows a single grid across passage intersections. Foundation caps meet with rectangular butt joints. The four command walls and their collision footprints sit on the room perimeter in place of the low rim. The muster yard keeps the shield racks and central dais. The runner uses the existing Dark Lord cloth emblem. The watch is built into the gate walls. Torches are decorative. Solid fixtures use the engine's circular collision footprints.

This is a fresh isolated Campaign instance with a solo hero. No persistence, combat, NPCs, traps, regular HUD, campaign transitions or release integration. Furnishing detail, formation placement and population decisions remain open. Static walls draw behind actors, so occlusion still needs review before integration. Pixi, mobile and encounter behavior have not been validated. Audio is unchanged.

## Reproduce

From the repository root with the project dependencies and Playwright Chromium installed, run

```sh
node tools/citadel-stage1/check.cjs
node tools/citadel-stage1/server.cjs
```

Open the printed loopback URL. Click or tap to walk, press Space for the overview and Home to reset to the gate.

Capture untouched screenshots with the following command. Set CHROMIUM to a local executable if needed. Overview fits the enclosure at 4900 × 2150. Other views use 1.25 zoom at 1400 × 850. Each capture positions the hero directly at the named point. The separate movement check walks the routes in both directions.

```sh
node tools/citadel-stage1/capture.cjs /tmp/citadel overview entry yard barracks gallery quarters command orrery forge
```
