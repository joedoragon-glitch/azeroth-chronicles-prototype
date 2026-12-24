# Development state

<!-- CURRENT_BUILD_VERSION: 0.9.1+snapshot.dev.347 -->
**Current code/build version:** `0.9.1+snapshot.dev.347` — Combat feedback, healing and enemy return in #989.

**Latest verified published code/build version:** `0.9.1+snapshot.dev.347` — #989 at `c4e6281d` via [Pages](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/51459859710).

[Milestone](#v092-functional-completion-milestone--active-development-priority-9-november-2026) · [Publication history](#publication-history) · [Development policy](../AGENTS.md) · [Document directory](DOCUMENTATION_INDEX.md)

## Current source, publication and acceptance — separate evidence gates

| Gate | Audited state | Evidence and boundary |
| --- | --- | --- |
| Source | **dev.347 merged** | #989 at `c4e6281d` includes dev.346. |
| Build/cache version | **`0.9.1+snapshot.dev.347`** merged and published | Combat feedback, healing and enemy return. |
| Focused automation | **dev.347** | 11 local checks passed, including 120 artwork samples, 21 healing treatments, 12 Charmed variants and Canvas versus Pixi overlay comparisons. |
| GitHub Pages publication | **dev.347** | Offline build and Pages deployment succeeded. Public build.txt matched `c4e6281d250fc1fc40b34a45263f233fa97e797d`. Physical-device uptake and live WebGL playtesting remain unverified. |
| Installed devices | Awaiting acceptance | A deployment does not identify the version loaded on a particular phone or Chromebook. Compare the installed version and build identity. |
| Campaign | Unverified end to end | [#213](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/213) owns earned progression and device observations. Local tests and developer saves answer different questions. |

## v0.9.2 functional-completion milestone — active development priority (9 November 2026)

**Progress reviewed 23 December 2026.** The goal is a supported game a player can start, save, resume and finish through legitimate play, with no known material blocker. Preserve existing v4 saves, the four classes, approved combat and world behavior, English and Spanish, and Pixi with Canvas recovery. No release candidate has been designated.

These priorities describe what still needs evidence. Joel can pursue other improvements in any order. A shipped improvement changes the baseline to check. It does not by itself satisfy a milestone or create another requirement.

| Area | Evidence and remaining work |
| --- | --- |
| Backlog and scope | **Partly reconciled.** [#934](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/934) shipped through [#959](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/959), followed by [Mage](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/957), [Ranger](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/970) and [controls](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/996) changes. The old blanket skill freeze no longer governs those changes. [#975](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/975) was canceled. Use current main and the individual PRs. |
| Save integrity | **Failure reproduced on dev.288. Current outcome unverified.** [#634](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/634) reproduced population rejection after 984 waves. [save.js](../src/prototype/save.js) still rejects zones above 2,000 enemies. That alone does not establish current reachable accumulation. [#864](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/864) passed [candidate checks](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/42603081702) and remains unmerged. The November 9 investigation superseded the November 3 deferral. Compare the candidate with current main. Distinguish it from the separate combat-save proposal in [#873](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/873). Verify near-limit v4 saves, long sessions, failed writes, recovery, export/import and retention across updates. A diagnostic export cannot restore a campaign. |
| Earned progression | **Unverified end to end.** See [regional evidence](#regional-evidence) below. Record genuinely earned play and device observations in [#213](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/213). |
| Gameplay and devices | **Awaiting acceptance.** The [#999 Ranger playtest](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/999) is available. Five normal and five charged buttons are under evaluation for Ranger alone. [#1002](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1002) tracks refinements. Recheck affected progression and old saves as mechanics change. Track region and dungeon loading work separately in [#1003](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1003). |
| Release preparation | **Pending.** Resolve material blockers and document remaining acceptance limits. Check the [planned repository transition](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/947) and [report naming](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/865) before cutover. Prepare fresh source, cache and offline build identities with relevant checks. [#781](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/781) is obsolete. Follow [release authority](../AGENTS.md) for integration and publication. |

**Deferred.** Strategist, Field Labs, speculative redesigns, general optimization and broad test cleanup are outside the required milestone. Specific owner decisions or demonstrated blockers may justify scoped work. **v0.9.3 has no approved scope.** Deferral makes no commitment about a future version.

## Regional evidence

Use [the encounter definitions](../src/prototype/data.js) for geography and [campaign transitions](../src/prototype/engine.js) for progression. These are checks within the existing campaign, not an enforced order for every quest.

| Region | What changed or has evidence | What remains to establish in play |
| --- | --- | --- |
| Greenwood Vale · Forest Crypt | [Captain and Board lessons](NPE_ONBOARDING_20261214.md), [Mira rescue](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/977) and [Treasury relocation](GREENWOOD_COMPOUND_RELOCATION_20261221.md) are integrated. The first Barracks costs 20 crowns if the tutorial was skipped. | Start fresh and resume existing saves. Check the Rogue Charm path, rescue and training, construction, gathering and map credit. Confirm that the Treasury objective and Mira rescue remain independent. |
| Flooded Marches · Sunken Archive | [Regional changes](REGIONAL_ART_968.md) include Reedport and ferry access. [#999](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/999) changes Sela’s Ranger lessons. | Earn access, rescue Sela, check both travel directions, companion behavior, the Drowned Keeper encounter and return after a reload. |
| Ironroot Highlands · Colossus Mine | [Orin’s training](COMPANION_MASTERY_AND_CHARMED_RINGLEADER_TRAINING_20261029.md) distinguishes the selected Charmed creature from its species. [#971](PR971_REGIONAL_CHECKS.md) covers regional corrections. | Verify recruitment and equipment costs, the individual upgrade where eligible, Mine progression and return travel. |
| Ashen Frontier · Abyss Bastion | [Bastion route checks](ABYSS_BASTION_DUNGEON_DEPTH.md#verification) cover the actual entrance, both functional wings, the dragon and Eren in both modes. | Earn entry, rescue Eren and leave with companions. Check meaningful trap avoidance under combat pressure and resume a historical save. |
| Dark Crown · Citadel of Ashes | [#1000](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1000) addressed combat routing and Vera’s escort. [#1001](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1001) made navigation advisory. | Reach the capital, rescue Tovan and Vera, play through the fortress and verify the throne interaction. Confirm that route guidance never substitutes for actual travel. |

**Endings.** In [engine.js](../src/prototype/engine.js), the first normal dungeon victory rolls once for early TRUE eligibility. Defeating the TRUE Dark Lord triggers Awakening. Peace requires that victory, the throne claim and all five TRUE dungeon victories. Earlier TRUE wins count. Peace and the ending are separate. Check reload before and after the final rest at a refuge, fountain or completed Barracks. The [profile unlock](../src/prototype/app.js) requires peace, finalRestCompleted and permission to write. Verify Nightmare becomes selectable and Normal retains its own save. Exercise Succession separately where relevant.

**Controlled evidence on dev.347.** The [tutorial chain](../tests/tutorial-quest-chain-v092.test.cjs), [Ranger training and refunds](../tests/ranger-gear-draft.test.cjs), [checkpoint recovery](../tests/save-recovery-checkpoints.test.cjs), [writer arbitration](../tests/save-writer.test.cjs), [Awakening](../tests/awakening-anchor.test.cjs) and [TRUE roll boundaries](../tests/dungeon-true-rolls.test.cjs) passed locally during [#1004](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1004). These checks construct states or supply inputs. They leave earned traversal, long-session population growth, installed updates and physical-device acceptance open.

## Active performance evidence and playtest routing

Check loading and transition symptoms against [#1003](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1003) and the actual report build. Earlier observations in the archived register identify prior investigations. Check each issue for subsequent results before assuming a defect is still present.

The sprint closed in [#839](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/839). [#755](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/755) tracks campaign-wide performance limits. [#841](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/841) contains distinct procedural fallbacks. The Highlands den was covered by [#971](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/971) and Greenwood garden beds and paths by [#994](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/994) and [#995](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/995). Confirm the asset, build and captured failure before treating a new fallback as a recurrence. Use the [previous issue register and device evidence](DEVELOPMENT_STATE_ARCHIVE_THROUGH_20261223_DEV347.md#active-performance-evidence-and-playtest-routing) for comparison.

### How to process each incoming report (future chat)

1. **Accept the supplied evidence as-is.** Read the attached JSON/screenshot, current user description and exact exported build (version, renderer, iOS/phone/desktop if available), and retrieve current `AGENTS.md`, this register and relevant **existing** issues/PRs. Preserve the original report without publishing complete saves, personal identifiers or account/device secrets. Do not assume the phone has updated simply because `main` changed.
2. **Classify by measured stage, not by sensation:** `render/pixi` vs `simulation/party/navigation/projectiles` vs `callback gaps / emergency` vs WebGL context-loss/fallback, with the possibility of more than one. Read exceptional frame totals, render/simulation subtimes, game/real timestamp ordering, nearby actors, mode/zone/camera position, zoom, backing ratio, resolution resets, optimization/emergency transitions, cache/procedural counts, first arrival vs revisit, and `performance.rendererDiagnostics` **only when actually present**. A missing optional field is **unknown**, not zero. One callback's renderer CPU time is not GPU frame-present latency or physical FPS; a resize near a stall is correlation until ordering proves it.
3. **Compare to the relevant historical mechanism and source/version.** For #783 contrast cold procedural bake/readback, backing revisions, idle preparation and a same-callback Auto redraw, but do **not** assume a slow iPhone frame is the Chromium readback mechanism. For #534 inspect Charmed/critical/ordinary companion routes; for #615/#725 measure current active captain/boss routing; for #616 measure volley/collision; for WebGL failure check #460/#417; for detail effects check #756's *already merged* correction. The user's report may reveal **multiple independent issues**.
4. **Route evidence without ticket proliferation:** append a brief factual comparison and next bounded action to the closest **existing** issue (#783 as the initial performance-intake route if uncertain), cross-link existing owners where relevant, and only propose a genuinely separate new issue if independent evidence makes it necessary. Identify the exact report build and what code was or was not published/installed. If no stage trace exists on the published build, still analyze its available frame/incident data; do not make optional profiling a prerequisite for the owner to report a slowdown.
5. **Preserve consent boundaries:** the owner is providing observations, **not automatically authorizing fixes, merging, deployment, full CI, or new architecture**. Use source/focused checks when an actual engineering task is authorized; record tested SHA and unresolved device validation separately. Never claim that periodic checks or investigations continue automatically between chats.

**Optional profiling.** Use existing data first. When available, renderer profiling is under Settings → Playtest tools. Reports without profiling remain useful. Do not require a new recording or an owner-run diagnostic checklist.

## Publication history

For each newly published build, add one chronological line with all material changes, contributing PRs and deployment evidence. Keep earlier entries in their original format. Update the source and publication fields above independently. Keep device uptake separate. Documentation-only merges with no deployment belong in the owning PR.

[History through dev.347](DEVELOPMENT_STATE_ARCHIVE_THROUGH_20261223_DEV347.md) · [Through October 28](DEVELOPMENT_STATE_ARCHIVE_THROUGH_20261028.md) · [Public release notes](V09_RELEASE_NOTES.md)

The latest publication covered by the archive is [dev.347, combat feedback](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/51459859710). [#967](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/967) updated documentation and testing policy without a deployment. Continue here from the next verified publication.
