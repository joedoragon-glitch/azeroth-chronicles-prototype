# Citadel of Ashes · Campaign review

The viewer loads a fresh campaign and uses the production floor plan, fixtures, roster and painter. Combat stays paused during camera inspection. The directory retains its original name for existing review commands.

## 1. Architecture approved

The fortress occupies a 2880-unit square envelope with a volcanic surround. The gate, open courts, command platform and side galleries share a cutaway wall treatment. Check both runs of battlements, squared foundation joins, window clearance, thin partitions and the patterned runner at play zoom. Keep the 4 × 4 attack grid clear at command.

## 2. Environmental storytelling deferred

Room labels are working directions for navigation and deployment. Furnishings and labels do not establish final lore, services or narrative assignments.

## 3. Military deployment

Marshal Veyra holds command with six guards. Entry watch has two, muster four, ritual six, barracks five, forge four and the inner detail five split between prison and court. The original sixteen melee and sixteen ranged guards remain. The 28 traps and the reinforcement rules carry forward.

Run `node tests/citadel-deployment.test.cjs` to check local pressure and compressed legacy saves. The old fixture order is decoded before relocating occupants. Check routes with `node tools/citadel-stage1/check.cjs`.

## Inspect the campaign

```sh
node tools/citadel-stage1/server.cjs
```

Open the printed loopback URL. Click or tap to walk, press Space for the overview and Home to reset to the gate.

Capture untouched screenshots with the following command. Set CHROMIUM to a local executable if needed. Overview fits the enclosure at 4900 × 2150. Other views use 1.25 zoom at 1400 × 850. Each capture positions the hero directly at the named point. The separate movement check walks the routes in both directions.

```sh
node tools/citadel-stage1/capture.cjs /tmp/citadel overview entry yard barracks gallery quarters command orrery forge
```
