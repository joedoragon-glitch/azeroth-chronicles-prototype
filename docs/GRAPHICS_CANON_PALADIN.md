> **Historical specification — 19 October 2026:** This catalog/plan records an earlier source census or requirement. It is not a present production queue or proof of current coverage. Later decisions and [current reconciliation](NEXT_UPDATE_RECONCILIATION_20261018.md) govern future scope; development is paused. Preserve stable IDs and provenance.

# Canon sprite brief — Paladin

## Initial owner-approved procedural design (historical first iteration) — 14 December 2026

The owner explicitly approved both proposed columns of the isolated Canvas preview `paladin-comparison.png` (SHA-256 `df3ec5b455083f737b8784fe88276b8bd3e595c88b2c67b13664cb2403106b2a`), rendered by `paladin-preview.html` (SHA-256 `8eb2800442e9ca06fbf1b17056cab70d337d01a12fc582871be35a1dc49d9744`). The initial preview geometry and palette informed the art change, subsequently refined below: gambeson, mail hauberk and chausses, riveted blue or violet coat of plates/surcoat, great helm with separated eye slits, heater shield with gold cross, existing sword/grips and brown or violet cape; the Emperor retains the royal crown. No further surcoat lengthening was approved. The October brief below is historical wherever it conflicts. The open-face Dark Lord and allied bodies remain unchanged. No raster activation, combat or save changes.

Generate fresh actual production-drawing gallery images using `node tools/visual-review/paladin-procedural-gallery.cjs`; old captures and retained raster/idle art remain historical. This first-iteration record is superseded by the final refinement and release receipt below.

## 14 December 2026 follow-up correction (historical intermediate iteration)

Owner requested connected sword arm and hand on both forms, refined hands, symmetrical regular cape edging and a period-appropriate sword and shield, with the same quality of craft as the Rogue art pass. The previous preview remains historical evidence; its generic sword and hand/cape treatment are superseded. Use a one-handed arming sword with tapered double-edged steel blade, shallow fuller, short wrapped grip, straight crossguard and small wheel pommel, informed by the [Royal Armouries 1300–1399 sword](https://royalarmouries.org/collection/object/object-29). Retain the heater shield, existing armour and class identity. Cuffs overlap the articulated gloves at the same wrist coordinates; the shield occludes the rear grip as appropriate. No general weapon helper changes. This intermediate iteration was superseded by the full-refinement approval below.

## 14 December final full-refinement approval (current published design)

Owner approved applying the entire refinement following annotated feedback. The AI-generated review illustration is design intent only, not installed or an exact renderer capture. Production draws a continuous cloth chest with subtle facets, alternating interlocking mail rings, finer helm slits and ridge, uniform steel finger/thumb plates, sword at a shared closer wrist anchor, a continuous shield rim without redundant highlights, mirrored cape folds and edging, leather boots with soles, and a restrained faceted crown with the same silhouette and gem. Removed the generic humanoid underpainting from this specific drawing to prevent stray tan arms. Preserve the native foot anchor, all unrelated classes and open-face Dark Lord. Actual source-matched visual acceptance and final CI were subsequently obtained, as recorded below. Reconciled with main `5de6ec32` including merged Rogue #922.

## Owner acceptance and release authorization

The owner accepted the actual source-matched refined rendering and authorized merge and publication on 14 December 2026, explicitly requesting gallery and new-game selection reconciliation. `npm run sprite:paladin-gallery` generates both variants from current production drawing code, including the comparison sheet. The class picker uses the same uncrowned `PrototypeVisuals.draw` route, not a static image. Historical raster and frozen galleries are retained. Final pre-merge focused, Canvas/Pixi and Chromium PWA checks passed. [PR #923](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/923) merged as [main d4c44ea5](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/d4c44ea57483aeedd96ea18cffb16a90ca801a36); [focused validation and Pages #49428690777](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49428690777) succeeded. Post-merge native gallery and new-game source routing checks passed. The successful Pages job reported deployment of `d4c44ea57483aeedd96ea18cffb16a90ca801a36` at 19:26 EST on 14 December 2026. No independent installed-device or direct live class-picker screenshot acceptance is claimed.

## Historical October brief

This is the first asset-specific brief under the canonical sprite contract.

The production procedural Paladin in `src/prototype/visuals.js` is the authority. This document records what is already there so the sprite can increase fidelity without changing identity.

## Canon silhouette and pose

- Compact humanoid proportions matching the current hero drawing.
- Frontal / mildly game-facing presentation; do not turn the character into a dramatic side pose.
- Shield is carried on the character's left side (screen-left).
- Sword is carried on the character's right side (screen-right).
- Cape projects behind the figure and remains visible around the lower sides.
- Feet remain directly beneath the body with the same narrow stance.
- The sprite should occupy the same apparent gameplay height as the procedural hero before detail is judged.

## Canon colors and materials

The current renderer establishes these relationships:

- base armor/clothing body: muted blue-gray (`#708c9c`);
- steel helmet/chest/shoulder treatment: the shared renderer's steel family;
- shield face: blue (`#497694`);
- cape: brown (`#785848`);
- major holy/accent marks: gold;
- leg/boot areas: dark charcoal/green-black family;
- skin remains the shared humanoid skin family where visible.

Exact raster values may use neighboring shades for material modeling, but the dominant relationships must remain visibly the same. Do not shift the Paladin toward white/gold armor, bright royal blue, black armor, or any new faction palette.

## Canon equipment and markings

Preserve all of these and add no new equipment:

- steel helmet;
- steel chest plate;
- two steel shoulder plates;
- left shield;
- right sword;
- brown cape;
- vertical gold chest mark with short horizontal crossbar;
- gold diamond/cross-like shield accent;
- small gold center accent already drawn on the body;
- existing helmet/chest seam highlights and asymmetric armor-light treatment.

Do not add:

- wings;
- halo;
- tabard;
- oversized religious iconography;
- extra belts/pouches;
- shield spikes;
- new pauldrons;
- glowing sword;
- crown;
- extra cape layers;
- heraldry not already present.

## Allowed fidelity improvements

The sprite may clarify what those existing shapes are:

- separate plate edges from under-armor;
- give the existing steel pieces restrained metallic value shifts;
- give the cape cloth folds while preserving its exact placement and mass;
- make the existing shield read as a finished shield rather than a primitive polygon;
- make the sword read cleanly at phone scale;
- make the current gold markings more legible without enlarging or multiplying them;
- provide a readable face only to the degree naturally exposed by the current helmet.

The goal is additional material information inside the established design.

## Grounding

The current game draws the shadow procedurally. The sprite must contain no baked shadow.

Ground/anchor tuning is accepted only when the character looks grounded in the same way as the procedural hero and surrounding companions. Do not lengthen the legs, enlarge the feet, or change body proportions merely to reach a preferred anchor number.

## Rejection conditions

Reject the candidate if any of these are true:

- it looks like a different Paladin design;
- the shield/sword sides change;
- armor becomes substantially bulkier or slimmer;
- the cape changes color or becomes a new dominant silhouette;
- new holy/fantasy ornaments appear;
- the palette becomes brighter or more saturated than the current hero;
- it needs gameplay scale changes to remain readable;
- it is attractive in isolation but no longer matches the procedural Paladin at a glance.

## Production status

No Paladin sprite is active in `manifest.json` yet.

The older experimental Paladin canary predates this brief. It may be inspected as historical material, but it receives no special approval and must satisfy this document exactly before any part of it is reused.
