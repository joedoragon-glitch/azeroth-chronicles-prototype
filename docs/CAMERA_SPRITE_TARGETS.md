# Camera and sprite targets · 9 October 2026

> **Current-use boundary — 19 October 2026:** Apply this contract with [current development state](DEVELOPMENT_STATE.md). Dated verification/rollout sections retain their historical scope; they do not authorize work during the break.

Joel chose 150% camera framing for desktop and supported phones. This is the export reference. The [camera](../src/prototype/platform.js) defaults to 125% for unconfigured profiles and also offers 100%, 150% and 175%. World units, speeds, collision, targeting and attack ranges retain their existing values. **As of the owner's 4 November 2026 landscape-only phone decision and subsequent clarification, the public phone experience always renders a landscape-proportioned world and interface, even when the physical device is upright.** The supported 800×375 CSS-pixel reference is the **inner game viewport**, not necessarily the physical browser window: in portrait, the public phone entry rotates the complete landscape-sized game frame. There is no rotation prompt or pause merely for physical orientation. Narrow desktop windows retain desktop presentation. The 9 October dual-orientation requirements elsewhere in older reports are historical; see the [current phone-orientation design decision](DECISIONS.md#4-november-2026--landscape-only-phone-experience-owner-approved-design-runtime-pending). This entrypoint arrangement is **merged and published in dev.254** through [PR #793](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/793) and [verified Pages release #41809923464](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41809923464); **physical iPhone Safari and installed-PWA adoption remain device-unverified**.

## Actual viewing size

These are target visible body footprints for the existing canon at 150%, not transparent frame sizes. Measurements use the October static outputs, alpha >20, and each contract's display scale; rounded values are useful for review, but processing should preserve the exact reference geometry. Animation or poses can extend these bounds.

| Design | Reference body at 100% | Visible body at 150% (CSS pixels) | Desktop raster at DPR 2 | Phone raster at DPR 1.5 |
| --- | --- | --- | --- | --- |
| Paladin static | 50×65 | 75×98 | 150×195 | 113×147 |
| Mage | 40×63 | 60×95 | 120×189 | 90×142 |
| Ranger | 45×58 | 68×87 | 135×174 | 102×131 |
| Goblin | 38×49 | 57×74 | 114×147 | 86×111 |
| Vale cottage | 68×66 | 102×99 | 204×198 | 153×149 |

The table uses the historical source-art budgets. The [current shell](../src/prototype/app.js) caps world backing density at 1× on both platforms. The Vale cottage is a historical raster reference. Check the active manifest before choosing artwork. Physical target dimensions equal the exact 100% reference body ×1.5 camera scale ×actual canvas ratio, rounded upward. Lower effective ratios use fewer physical pixels. Physical panel resolution does not replace CSS viewport size when judging phone layout.

## Future production rule

Keep accepted identity, world display dimensions and anchors. Author simple faces, readable silhouettes and material detail for the CSS body sizes above. Review an asset in the game at 150% on desktop and the supported minimum phone, in day/night and relevant combat context. Use sufficient processed raster resolution for the chosen canvas ratio, with minimal resizing; a detailed source cannot restore pixels discarded by processing.

For the current 192×192 reference frame, a full-frame raster without enlargement at the 150% export reference is 576×576 (192×1.5×2); phone alone needs 432×432. These are future processing budgets, not permission to enlarge existing files. The preparation policy now supports 576-pixel outputs through an explicit raster scale, with density-aware frame coordinates, unchanged display geometry and existing bounded memory. See SPRITE_RESOLUTION_HOUSEKEEPING.md. Adaptation was subsequently resumed on 9 October. Follow SPRITE_ORIGINAL_MASTER_EXPORT_POLICY.md for fresh exports from untouched generator outputs and the audit of older intermediates. Preserve reference display geometry and gameplay units rather than making the actor larger to accommodate the raster.

Camera selection and viewing-size targets are resolved. Joel resumed adaptation, generation, implementation and publication on 9 October. Earlier production pauses are historical; fresh exports and native in-game review follow SPRITE_ORIGINAL_MASTER_EXPORT_POLICY.md. Existing sources, processed assets, approvals, animations, checkpoints and rollback records remain intact.

## Additional world-size retargets · 9 October 2026

Following the world proportion audit, selected environment features also have *world-presentation* multipliers in addition to the selected 150% camera. Houses and substantial habitable structures currently target 1.40×; major entrances, player transports and oppressive infrastructure 1.35×; trees and orchard features 1.30×. Combat entities keep 1.00×. This does not scale movement, attack ranges or region dimensions.

At the existing 192×192 logical frame, the **new source-raster targets** at the capped desktop DPR 2 are 576×576 for ordinary actors, 768×768 for tree features, and 816×816 for enlarged buildings/entrances/transports. These budgets include transparent pixels and are not permission to upscale reduced in-game exports. Larger targets may require recovering an untouched generator output or regenerating more legible geometry; inspect source sufficiency per asset. The developer policy and density limits live in [PROPORTION_IMPLEMENTATION_CHECKPOINT.md](PROPORTION_IMPLEMENTATION_CHECKPOINT.md).

Do not apply the scale twice. The renderer currently provides the additional `visualScale` for procedural and registered sprite presentation; keep the authored reference display geometry stable when preparing originals. Future material/texture tiles use their own pipeline contracts rather than the global character-sprite frame size.

The older 576-pixel figures above describe the *pre-proportion* 1.00× object scale; do not use them as the final pixel budget for a new 1.30–1.40× original-master replacement.
