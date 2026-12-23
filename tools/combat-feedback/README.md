# Combat feedback · implemented in draft #989

The five effects below share the existing combat overlay with [ordinary allied and creature recovery](../../docs/RANGER_SUPPORT_FEEDBACK_20261020.md) and enemy return. The runtime does not import this directory.

The approved second pass now runs in `src/prototype/combat-visuals.js` and `renderer.js`. Pass 1 and the original pass 2 remain comparison references. Neither is a runtime dependency. Publication and device testing remain pending.

The left column shows dev.330 at bf6235f6476898f72f8dc9f4b5f6d2bdb6d6f7d7. The right column shows pass 2. These crops come from the original review footage at 30 samples per second.

![Original and accepted frames, in the order below](reference.png)

| Row and preview ID | Treatment | Duration |
|---|---|---|
| 1 | Exclamation mark above the attacker at critical release | 700 ms |
| 2 | Interrupted charge with the warning above the health bar | 450 ms |
| 3 | Soldier sword contact, preserving the existing swing | 200 ms |
| 4 | Archer contact with splinters following the incoming direction | 320 ms |
| 5 | Pocket Keeper water impact | 320 ms |

## Reproduce the review

Use a local checkout with the project's Playwright dependency and Chromium installed. From the repository root, run `python3 -m http.server 8061 --bind 127.0.0.1`. In another terminal at the same root run `node tools/combat-feedback/capture.cjs ../feedback-review`. Set CHROMIUM_PATH if using an existing Chromium executable. Open the generated `../feedback-review/review.html` locally. The viewer template alone needs the generated image data.

The capture stages events in an isolated Chromium context with service workers blocked. It injects stage.js into the renderer in memory and loads both painters. Each PNG holds 29 rows of 480 × 272 panels ordered checkout, pass 2, pass 1. The viewer plays the projectile approach before contact. Edit pass2.js and rerun to compare against the local checkout. Background animation and actor poses can differ between captures.

## Integration boundaries

- Keep blocks text only. Critical impact variants are deferred. The accepted attacker badge is separate. Keep existing status icons.
- The Ranger panel in the original review belongs to #970. The earlier #969 work shipped in dev.328.
- The staging harness isolates one event at a time. Never copy its queue filtering into gameplay. Preserve simultaneous effects and avoid adding generic damage feedback over a skill's own hit.
- Critical release keeps the existing source, expiry, refresh and crowd rules. An interruption follows the affected hero or companion and uses the current English or Spanish display language. Reduced motion fixes the geometry while opacity decays.
- A landed Soldier basic carries its own contact flag on the existing hit. Keep the reach swing and leave Power Strike and Charmed claws alone. Arrow splinters follow the projected incoming vector. Preserve Ranger skill art and projectile misses.
- The Pocket Keeper splash belongs to landed basic water shots. Water Jet keeps its physical skill impact and Undertow retains its line animation.
- Run `node tests/approved-combat-art.test.cjs` to compare normal-motion geometry with the approved reference across 24 samples per effect. The current checkout panel now includes the integrated artwork.

Verification on dev.330 covered staged Canvas playback and both passes. All 240 isolated comparisons against the original painters matched at identical inputs (five cases, two passes, 24 time samples). This checks preservation of the art only.
