# Abyss Bastion · Frontier descent and rescue

> [R4](ABYSS_LOOKOUT_R4.md) supersedes the rock cut, northern opening and direct approach to the aerie described below.

Architecture review for draft #1070 under #1060. Supersedes [R2](ABYSS_LOOKOUT_R2.md) on this branch. For the accepted layout and deployment see [R4](ABYSS_LOOKOUT_R4.md).

## Following the sketch

The 5,400-unit square extends the existing canyon southeast. The return point and entry coincide at (4720, 1800). From 0 the trail descends between trees and passes through a single short rock cut under the hatchery. This interprets 2 and 1 as opposite ends of a continuous passage. No teleport or third gate. The aerie remains below its own rock wall. Take the high route past training and the chart room or use the suspension bridge to reach the rune works. The upper gate has given way to a higher cliff and feeder falls.

The timber workshops reuse framing with distinct equipment. A windsock and practice targets replace the second roost. Only the royal aerie has a mount station. The unfinished launch has rails, braces and a hoist. Muted greens, pockets of ledge growth and trailing foliage stay local to the dungeon. No outdoor edits, new enemy art, uniform changes or deployment pass.

## First rescue

Veyrith waits at the aerie. Approaching within 360 units of Eren or damaging Veyrith early triggers the flight to the works. Eren uses the existing rescue identity and appears as a smith working under guard. At a provisional 35% of actual HP, Veyrith takes Eren back across the canyon. Incoming damage stops at that threshold until the return, so burst damage cannot bypass the transfer. Healing during rolling loss can delay the transition. Both flights take 2.8 seconds. Veyrith drops Eren near the shelter and resumes normal combat there. The player must defeat Veyrith and interact with Eren there to rescue him. Existing key, reward, peace and subsequent form rules remain.

The zone records abyssStage and abyssElapsed. Actors keep legal ground positions during the projected flight. Stage and time survive compact saves. Space revision 2 remains valid because the earlier floor coordinates still work. Defender revision 3 relocates the exit. Earlier landmark migrations put old arrivals on the new approach. Preserve the 38 decor identities for ordered saves.

## Evidence and limits

Run tests/abyss-intercept.test.cjs with Node for Normal and Nightmare. It uses simulated enemy frames and injected damage, saves during both crossings and after landing, and exercises the interaction before and after victory. tests/abyss-v09-routes.test.cjs checks nine round trips in each mode with 18 enlarged permanent hazards, including the two new encounter points. The arrival, crossing, legacy layout, reinforcement, dragon identity, flight project, flight cues, fortification, save layout and mocked Pixi checks passed. Dungeon pressure passed its Bastion checks and still fails on the unrelated field rangedAim expectation documented in R2.

Serve the checkout on loopback port 8194 and run node scripts/abyss-lookout-capture.cjs with Playwright and optionally CHROMIUM_PATH. The nine static Canvas views use a repositioned camera or Paladin. Three more show the staged encounter using the same renderer. Each draw checks for snapshot changes. These are review captures. Earned traversal, encounter balance, mobile visibility of the flight, live Pixi and physical iPad acceptance remain unverified.
