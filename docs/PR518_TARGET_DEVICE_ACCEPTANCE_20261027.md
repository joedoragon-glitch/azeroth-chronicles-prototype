# PR #518 — targeted WebGL2 acceptance protocol (Stage 7)

**Applying this protocol today.** Use the [current build](DEVELOPMENT_STATE.md) and record the installed revision, preferred renderer and actual renderer separately. [PixiJS WebGL2 is the default](../src/prototype/app.js) and Canvas is the backup. Check deliberate Canvas selection, temporary fallback after context loss and a persistent safety hold after failed starts separately. Record whether a retry restores Pixi and whether a reload preserves the intended choice. Keep the device and frame pacing checks below. The old opt-in steps and merge permissions belong to their original builds.

[The original protocol, approval and test receipts](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/36ddef79fee11f01b144875268d20a8f0740d640/docs/PR518_TARGET_DEVICE_ACCEPTANCE_20261027.md) preserve the opt-in rollout and #574 addendum. Hardware acceptance remains open. Use [current policy](../AGENTS.md) for test and release authorization.

On the **exact proposed commit and same real devices**, verify fresh install and upgrade from an older stored Canvas preference (migrate only once), subsequent manual Canvas selection surviving reload, automatic Pixi preparation **only after New Game/Continue**, and an accessible **Continue with Canvas** escape during slow graphics preparation. Confirm the **active renderer** in an exported report, not merely preferredRenderer. Check unsupported WebGL2, interrupted unconfirmed and confirmed starts, crash quarantine, actual context loss, PWA background→title→Continue, retained campaign saves and manual Canvas→WebGL **15-second Keep/Revert**. Compare cold/warm and long gameplay with Canvas backup for first-frame fidelity, visual effects, GPU pressure, severe stalls and sustained playability on the owner's Chromebook and a phone. Document measured failures instead of treating UI labels or software Chromium as proof.

[Historical run #40844836507](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40844836507) excluded the separate default-migration journey. Check actual migration coverage for the tested revision.

Record the installed revision before and after an [update check](BACKGROUND_RETURN_TO_TITLE_20261028.md#26-december-2026--updates-before-play-and-navigation-safety). Distinguish a reload to install an update from an ordinary return through Continue. A confirmed update must preserve v5 progress. A failed save must leave the session recoverable.

For [#1028](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/1028), distinguish the initial landscape frame from the view after rotation. The iPhone Air strip remains intermittent. Only interpret startup measurements if the tested revision includes [#1029](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1029). A missing measurement on an earlier build tells us nothing about the cause.

For [#1006](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/1006), record the installed build before interpreting results. On dev.348 or later check a fresh start, then prolonged background suspension, lock/unlock and return through Continue. Distinguish process eviction from a live resume. Check active renderer, retained save, scene, movement and any warning. Direct Continue may retain the same Campaign. Save-specific Continue may replace it. The published correction passed simulated returns, including accelerated time, which cannot certify native iOS behavior. Keep the issue open pending owner results. Preserve actual recovery holds.

For dev.349 or later, use the [scenery comparisons](ASSET_PROPORTION_OVERSIZE_REVIEW_20261223.md) at matching zoom. Check roof and entrance alignment, mounted health plates, clear watchpost bases and a single caravan interaction at each end. Device verification is separate from the completed oversized review.

## Devices and permission boundary

**Primary reference:** ASUS Chromebook **CX5403CMA-DB588**, exact owner consumer SKU, **8 GB LPDDR5X RAM**, **128 GB NVMe SSD**. Record the exact CPU/GPU as detected by Chrome, ChromeOS version, Chrome version, `chrome://gpu` hardware-acceleration status, resolution/DPR and zoom instead of assuming from the model family. It is a real acceptance target, not a certified minimum requirement or proof about other 8 GB PCs.

**Secondary cohort:** modern Chromium desktop with ~8 GiB RAM, a modern Android phone/tablet near 4 GiB RAM or more, and iOS Safari/Home Screen PWA for compatibility/context loss where available. The exceptionally slow ~500 MB phone and twenty-year-old PCs are **not** required gates. Do not add RAM admission checks.

Use a local checkout or authorized preview and disposable or backed-up saves. Record the actual device and hardware. Do not assume that an older reference SKU identifies the device being tested.

## Entry gate before hardware trials

1. Confirm relevant focused checks, syntax/build and PWA/offline packaging passed on the **exact** PR head. Previous green commits do not cover later changes.
2. Validate Canvas baseline New Game, Continue, historical/recovery saves, conflicting writer, title idle, Return to Main Menu, bilingual navigation and critical visual cues.
3. Confirm Pixi is the fresh default, Keep/Revert works, hardware WebGL2 is actually available (not software fallback), and a failed attempt produces Canvas without losing the save or replaying a paid native action.
4. Use the same save, quality/profile, version, zoom/DPR, viewport, language and cold/warm state for an **A/B comparison** against original Canvas 2D; keep separate results for software-GPU browsers.

## Essential Pixi presentation candidate — 28 October 2026

Compare live Crown drops, actor facing around the foot anchor and the pause overlay with Canvas. Check viewport and resolution changes and fallback.

Focused regression assertions cover coin sharing, current-zone drops, pickup disappearance, density and viewport recreation, actor flip and foot-anchor alignment, and presence of the shared pause cue in the Pixi overlay. Real-WebGL screenshots and physical iPhone/Chromebook checks remain separate. On devices compare actual earned Crown loot in daylight and nighttime; directional combat and idle motion for hero, companion and enemy; paused appearance; rotation, quality changes, Keep/Revert and fallback with a visible drop. Do not infer hardware success from source tests alone.

## Real-device scenarios

| Trial | What must be observed and recorded |
| --- | --- |
| Cold launch → title → Continue | First *correct* responsive frame, paused title/game time, source preload + upload stages, stuck-loading/fallback behavior |
| New Game → near-spawn foes | Actual enemy artwork and essential attack cues visible on the first hostile frame; no unintended grace time or gameplay RNG use |
| Vale / Millhaven → goblins | Near-threat prioritization, first attack timing, long frame stalls, recurrent attack bakes, resource uploads |
| Main dungeon + side dungeon + supply room | Construct zone only through original action, close-range enemies ready behind interlude, first frame painted before input/combat resumes |
| Normal regional travel + hub + return | Native action exactly once, correct spawn/HP/quest state, cache reuse and terrain lookahead hit/miss |
| Heavy combat across all four classes | Mandatory combat cues and controls correct; optional terrain prep and aggressive soft eviction suppressed near enemies |
| Long roam and revisited area | GPU/process memory growth, texture-bake/eviction trends, return to same zone, repeat-fight stability |
| Browser context loss, GPU opt-out, missed asset | Canvas fallback, accessible retry, no stale async reveal, no unsaved-progress loss |
| Resize/DPR/zoom, water, day/night | Side-by-side Canvas parity, alignment, animation, effects and no half-drawn background |
| Phone rotate, hide/foreground and PWA resume | First frame correctness, writer ownership, title-vs-running distinction, input/touch recovery |

## Evidence table to fill per run

`Date / commit / device exact SKU / OS+browser version / hardware or software GPU / graphics mode / quality preset / width×height / DPR / scene + save / cold or warm / run number / first-playable ms / p50,p95,p99 and worst frame ms / input responsiveness / CPU bake count+ms / GPU prepared inputs+batches+ms / procedural estimated bytes, hits and evictions / terrain lookahead promotions and misses / observed process+GPU memory if available / screenshot or trace link / pass, fail or unmeasured / notes.`

Repeat trials on the same scenario to estimate percentiles. Do **not** interpret a mock upload count as a GPU allocation receipt, Pixi cache bytes as total process RAM, or a single trace as a stable performance improvement. Do not invent numeric results or a hard FPS acceptance threshold before measuring.

**Gate:** gameplay/save safety, bilingual UI, essential cues, correct first frame and Canvas recovery are non-negotiable. A Pixi performance win requires measured, repeatable improvements or at least acceptable tails and memory on the owner Chromebook and supported phones. If Stage 3 terrain lookahead or Stage 6 cache policy causes real hitches or visual divergence, disable/revert the optional optimization in the draft and retest; never weaken authoritative game safety. Record observed device results in [#213](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/213). The software default cannot establish hardware acceptance.

## Water, lava and Wraith checks

Compare moving highlights in the Marches and Dark Crown against Canvas, including after re-entry and zoom changes. Keep cached ground stable. Check living Wraith lighting, actor occlusion, twilight and room transitions. Record effective optimization separately from the saved preference. The [#722 history](DEVELOPMENT_STATE_ARCHIVE_THROUGH_20261223_DEV347.md) and [combined checks](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41206973438) preserve earlier evidence. The expanded software-browser stress check hit Canvas slowdown recovery and remains deferred.
