# Developing and verifying a game change

**So I Became the Dark Lord's Problem** · Maintained engineering workflow · Workflow coordination updated 16 December 2026

**What this page is for:** A practical workflow for changing mechanics, AI, companions, menus, navigation, saves, graphics, audio and other game systems **without repeating old work or creating unverified releases**. It guides implementation and evidence, but **is not permission to start a historical task**.

**The whole process:** Confirm the owner's request → find the active code and decisions → define a small acceptance target → implement through the real game → run relevant original regressions → reconcile documentation → record the tested commit → merge/publish **only when authorized**.

## One bundle at a time

Standing owner decision, 21 December 2026. Release individual PRs or small bundles in the order Joel approves. Keep one active bundle. The queue orders work and grants no authority to merge or publish.

1. **Establish the baseline.** Verify current main, its version and what is actually deployed. Record the exact commit of each incoming PR, including nested inputs. Preserve the original branches. Check ancestry and compare each input with its own base so consolidated work is counted once. Exclude rejected #975 as a base or source of decisions.
2. **Check intent in both directions.** Starting from the game as it stands, identify every change the author intended and every existing behavior that must survive. Compare the result with both lists, including automatic merges, removed files, tests, saves, assets, audio and bilingual player guidance where affected. Follow explicit owner decisions within their scope. Apply the decisions governing the current release step. Later work on the same behavior takes precedence only when its release step arrives, unless Joel explicitly changes the sequence. Preserve each intended intermediate version even when a later change is already known. Keep tests and player guidance accurate for the version being released. Trace when that behavior actually changed across overlapping PRs. PR numbers, opening dates, unrelated edits, rebases and handoff timestamps alone cannot establish intent. Distinguish a feature introduced later from an omission in an earlier PR. For example, if an earlier PR lets cooldowns run during a stun and a later PR pauses them, verify the running timers in the earlier release. At the later step, show the transition against the released game and verify the new pause after agreement. The planned change alone is no defect or blocker in the earlier release.
3. **Show contradictions before reconciliation.** Explain what the player experiences now, what the incoming work would change, the evidence for each intention, what each option would preserve or lose and the recommended resolution. Flag missing evidence and omitted approvals. Resolve contradictions with Joel before editing the disputed behavior. Record his decision and what it supersedes. Do not silently roll back either side.
4. **Verify the actual result.** In the existing PR or handoff, connect each approved change to its implementation and evidence at the exact candidate revision. Distinguish source review, focused tests, campaign play, device checks and deployed verification. Reuse valid checks. Retire only demonstrably obsolete expectations, preserving meaningful coverage. Report gaps instead of claiming readiness from a green workflow.
5. **Close one release before advancing.** Obtain applicable authorization for merge and publication. Check the live workflow before a main push. For a merge without publication verify the resulting head commit carries the required suppression marker. Verify the actual main revision, deployed version, update and save retention, and delivered features. Only then use that updated game as the next baseline. If main changes in between, inspect the intervening changes first.

## 1. Know which source to trust

| Question | Consult |
| --- | --- |
| **May we do this, run broad tests, or release it?** | Current owner instructions and [AGENTS.md](../AGENTS.md). A past permission or waiver is not a standing approval. |
| **What is the game supposed to do?** | Owner-approved design, [decisions](DECISIONS.md) and the current feature contract or owning PR/issue. |
| **What does the code actually do?** | Current branch and `main`, plus the real modules in [architecture](ARCHITECTURE.md). An old handoff or source comment can be outdated. |
| **What passed, merged, or shipped?** | Exact commit/test runs, GitHub PR and Pages results, then [development state](DEVELOPMENT_STATE.md). |
| **Where is historic rationale?** | Dated audits and archived contracts, interpreted as evidence **at their stated date**, not new assignments. |

When records disagree, **investigate the exact conflict**. Do not automatically trust the newest date, a proposed feature, a convenient test expectation or an unmerged branch over approved design and live behavior. Preserve the official game name; historic repository paths and save keys retain compatibility names under [brand identity](BRAND_IDENTITY.md).

### Cross-chat workstreams in a ChatGPT Project

The owner works in a ChatGPT Project with **multiple separate conversations dividing labor**. An ordinary chat may handle exploration, planning, auditing, owner feedback, documentation or a small authorized change; **Work mode** is suited to substantial multi-step implementation and verification when available. These are practical assignments, **not fixed permission classes**: either conversation must check its actual tools, current instructions and scope. A chat's memory, transcript or proposed plan is not a live repository status register. **GitHub is the durable coordination surface.**

**At the start of each new or resumed conversation:**
1. Read the Project objective and current [agent policy](../AGENTS.md), then inspect the actual `main` SHA/build, [development state](DEVELOPMENT_STATE.md), and the applicable current issue, PR and design/source documents. **Check open branches/PRs and existing evidence before accepting a task as unstarted.** Use current main for governing policy and verified publication facts; use the owning PR and its current branch feature contract for unpublished work, accepted owner decisions, and branch-local evidence. Resolve genuine contradictions against the latest explicit owner decision. Do not copy main's published-state ledger over an unpublished candidate or infer that a documentation cleanup changes the approved workstream scope. Consult the closed [historical roadmap #192](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/192) and earlier PRs only when relevant to the assigned task. Documentation integrated into source does not itself prove player-facing publication.
2. **Take one bounded, owner-authorized outcome** (a defect, region/route investigation, save review, focused validation, or clearly related set of changes). Identify its existing owning GitHub issue/PR, intended behavior, relevant dependencies and excluded work. Put a brief *current scope / in progress / next action* note in that existing record only when it helps avoid collisions; it is a coordination pointer, **not an exclusive lock or evidence that an ended chat is still running**.
3. **Coordinate before overlapping edits.** Distinct independent workstreams use their own branches and coherent PRs. Sequential chats may continue the *same* issue, branch and PR after verifying its head. If another branch/PR touches the same file, gameplay owner, save path, or dependent test, compare actual diffs and dependencies before changing it. Agree on non-overlapping ownership through the existing GitHub records, or pause the conflicting edit; never silently race, force-push, overwrite a newer head, or merge parallel candidates speculatively. Keep save integrity and progression dependencies ahead of downstream release planning.
4. **Work autonomously within the assigned scope.** Read the actual source, reproduce, make narrow corrections, run relevant allowed checks and maintain affected docs. Record factual status with exact SHA and run links; a separate chat's claim of `PASS` is not proof for a changed head. Do not start a broad suite, make a release, or contact testers without the required authorization.

**Capture a discovery without changing course:** If a new observation, proposal or defect lies outside the current authorized outcome, first search existing issues and PRs. Add concise version-specific evidence, source links, disposition and next step to its existing issue, or open one if genuinely absent. Link it from the originating record where useful. Keep the current workstream moving unless the discovery materially blocks it or the owner changes scope. Use a draft PR when there is a concrete implementation or diagnostic change to review; an issue alone is sufficient for parked work. Do not create parallel handoffs, master checklists or PRs for mere notes. If the workstream is unknown after interruption, search live issue/PR activity, branches, commits and runs to identify the best-supported task and verify surviving work before resuming; do not require chat transcripts.

**Before leaving the conversation or handing work to another chat**, update the **existing owning issue/PR**, not a second shadow checklist: the scoped outcome and disposition (**completed / confirmed defective / unverified / awaiting acceptance / deferred**); branch and tested head/base; changed areas and dependencies; exact checks passed/failed/not run; blockers, remaining acceptance/owner decisions and the next actionable step. Link a feature document only when one is genuinely needed. A concise checkpoint is enough; no transcript export, mandatory new file, approval ceremony or manual owner status management is required.

**Across sessions and before integration:** A new chat must recheck changed source, head SHA, CI and conflicting PRs, including uncertain previous writes, before trusting an old handoff or rerunning work. Work and chat conversations do not automatically keep working after they end, and neither has permanent integration authority merely because it served as a lead. Find work directly in existing issues/PRs, branches, commits and CI; [#297](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/297) and [#192](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/192) are retired historical records, not routine entrypoints. Specific issues/PRs own implementation evidence and [#213](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/213) owns earned campaign/device acceptance. Reconcile independently validated work into a fresh candidate only when dependencies are satisfied and the owner approves the applicable merge/publication gates.

## 2. Start with one well-defined outcome

Before editing:

1. **Check the current authorization and existing work.** Read the relevant issue/PR and recent changes to `main`. Reuse the existing feature branch/PR when continuing it; don't open a new PR or document for each substep. Confirm whether the feature is already implemented, only planned, or awaiting acceptance.
2. **Identify the owning source.** Find the real resolver, state owner, manifest/authoring source and relevant original tests. Do not edit generated assets as though they were authoring files.
3. **Write a brief acceptance contract** in the existing PR/issue: intended player result, at least one important refusal/failure case, affected systems and behavior that must remain intact. Keep changes within the owner's approved scope.

Example: a proposed Rogue Charm correction must inspect the **currently playable** Rogue combat, companion and v4 save paths. It must not restart an old Rogue Phase 3 work order. This example is guidance, not authorization to change Rogue.

## 3. Implement through the real game, including its boundaries

Make the **smallest coherent working change**, not an isolated demonstration that bypasses the player's normal path. Prefer an existing source owner over duplicate state, rules, trackers or scripts. Check the applicable lifecycle cases early:

| Boundary | Typical question |
| --- | --- |
| **Happy path** | Does the actual player input reach the resolver and produce the expected outcome? |
| **Refusal/cancellation** | What if the target disappears, action is ineligible, attack is interrupted or the player cancels? Are costs/state still correct? |
| **Deaths and transitions** | Does it survive hero/companion death, target defeat, encounter reset, zone exit/reentry and pause/resume? |
| **Persistence** | Does v4 save/reload preserve intended state and clear temporary state, including older backups when relevant? |
| **Related systems** | Do other classes, AI, controls, UI, sound, renderer fallback and resource budgets still behave correctly? |

Apply only relevant rows; an audio listening-room change, for instance, needs browser audio unlock, stop/replay, offline behavior and **no campaign-save access**, not a full combat matrix.

**Never fake prerequisites silently.** If a game mechanic requires a real Nightmare opening, legal rank, aggro, line of sight, distance or other actor state, exercise the native setup and assert it before the behavior. Manually forcing fields in a fixture can make a broken rule look correct. Do not change gameplay to fit an invalid test.

## 4. Test what changed and protect existing behavior

**CI (continuous integration)** runs automated checks on commits. A **PR (pull request)** is proposed work, not proof of merge or publication.

- **Find the original regression suites.** Map changed modules and behavior through [the maintained focused selector](../.github/scripts/focused-ci.cjs). Extend the affected *existing* tests with positive and negative cases, rather than replacing them with a new test that only proves its own helper. Cross-system changes may require save, targeting, companion or browser checks as well.
- **Use independently justified expectations.** Derive damage/timing/requirements from the approved decision, not the implementation being tested. Preserve historical fixtures; review an explicit source-linked delta rather than regenerating expectations from runtime.
- **Verify the lifecycle.** Test refusal, interrupted/invalid states, death, reset and persistence where applicable. Distinguish quick source tests from browser, visual, listening, long-session and real-device results.
- **Test the final relevant candidate.** Use focused checks, the locked formatter and a reproducible build. Don't default to `npm run test:quick` (which is not mechanic-specific), a full-game matrix, or repeated runs of unchanged successful checks.

**Assign each check once.** Preview before spending time on local suites.

```sh
node .github/scripts/focused-ci.cjs --plan origin/main
```

Use the actual PR base ref or commit. The preview compares the branch from its merge base, including staged, unstaged and nonignored untracked files. Exclude scratch files from the proposed change. With no arguments outside GitHub Actions the runner previews against CI_BASE_SHA or origin/main. Missing mappings for source and missing test files fail the preview. A plan executes no tests and supplies no passing evidence.

- Leave listed tests, both mandatory guards and the reproducible build to the focused PR job. Generate required outputs and check formatting locally. The selector cannot predict every separate workflow or a newer merged base. Check browser jobs individually before scheduling extra work.
- Reproduce a specific failure or run a necessary uncovered check locally. If CI is unavailable, use individual test commands or `CI_BASE_SHA=<full-base-sha> node .github/scripts/focused-ci.cjs --run` for committed changes. Standalone runs retain selected guards. Keep manual suites under their existing approval rules.
- Batch related fixes into one push. Read the final run's report and logs before retrying. Record actual results and any gaps against the tested revision. Avoid repeating unchanged successes locally.
- For main-targeted PRs the PWA update, Greenwood road preview and Pixi #763 jobs prepare their own Pixi dependency. The shared focused job checks generated files and syntax. Standalone visual dispatches still verify their own build.

**Reusing PR checks on main.** A normal two-parent merge can reuse a successful same-repository PR run of the focused workflow targeting main when the previous main commit, PR head and full Git tree all match the recorded checkout. The push reads the latest matching run and its job steps through the GitHub Actions API. Look for the linked PR run in the push summary when the impacted tests and their optional audio tools are skipped. A skipped test step on a push cannot itself supply evidence for another push.

Changed base or files, squash and rebase merges, direct commits, missing metadata, API errors and unsuccessful checks take the ordinary focused path. Every push still checks documentation and publication policy and builds the site with the new commit ID. The `[no-pages]` marker still prevents upload and deployment.

The [normal workflow](../.github/workflows/focused-deploy.yml) selects focused checks and validates the build. The [full game/Chromium/WebKit workflow](../.github/workflows/pages.yml) is **manual and requires explicit owner authorization**; a documentation or small mechanic edit does not launch it automatically.

### When a test fails

Compare the failure with approved behavior and the smallest relevant source or gameplay example. Keep the original failure evidence in the existing run or PR. Use the following rules in every workstream.

- **Superseded requirement.** Delete the obsolete test. For a mixed case, remove only the obsolete assertion. If a current requirement needs coverage, test it directly. For example, drop an outdated three-class count while keeping checks that every supported class can save and reload.
- **Duplicate.** Verify another case covers the same behavior, conditions and failure modes before removing the duplicate. Update any affected selectors or test lists.
- **Invalid setup.** Repair the fixture when the behavior still matters. Move a combat setup outside sanctuary if needed and keep the hit assertion.
- **Real regression.** Fix the game and keep the check. Protect v4 saves, migration, recovery, progression and other supported behavior. Preserve specifically deferred assertions pending their agreed review.
- **Uncertain cause.** Investigate briefly. Preserve unresolved checks and distinguish infrastructure failures from game defects. Flag material risks at the affected decision or release gate.

Briefly identify the superseding decision or equivalent coverage in the same change. Run the smallest relevant remaining checks together. Continue independent design work during validation. A passing replacement cannot by itself explain an earlier failure. [Test reliability dispositions](TEST_RELIABILITY_STAGES_1_TO_3_20261027.md) provides deeper guidance. Never waive failures just to show green CI.

**Reuse valid evidence:** disconnection or a new chat does not invalidate tests on unchanged relevant inputs. Changes to code, tests, dependencies or build inputs can invalidate those results. A focused green run still cannot certify the full game or a physical device.

### Navigation/collision acceptance appropriate to an action RPG (16 November 2026)

The owner approved a **fitness-for-play** standard for this single-player action RPG rather than an RTS-level exact route standard. Consult the [canonical gameplay decision](DECISIONS.md#navigation-quality) before editing AI/pathfinding tests. For optional waypoint/guide calculations, the route may differ from old BFS or be somewhat longer: assess destination reachability, collision-safe segments, useful presentation, cancellation, progression/transport preservation and bounded frame cost. Do **not** demand exact intermediate waypoint equality unless that order is an authored/scripted mechanic or compatibility requirement.

The same philosophy can inform *future* actor optimizations, but a map guide is not an enemy, escort, companion, summon, pet or charmed creature. For each actual system, retain meaningful pursuit/attack/formation/escort behavior, wall collision and route reliability, plus fairness and accessibility. A route that looks less elegant is acceptable; a boss trapped behind scenery or an escort that cannot reach its objective is not. Lowering an assertion is justified only after verifying it tested an unnecessary ideal, not a real gameplay contract. Preserve targeted original regressions and treat changed behavior explicitly.

Measure representative native costs, practical frame-time behavior, and regression risk rather than optimizing every historical theoretical path case. **No blanket project-wide collision rewrite or new performance sweep is authorized by this standard.** Earlier companion/boss/pet/charms audits are deliberately deferred to a separate scoped workstream; current Report #40 only covers the optional guide change shipped through [#908](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/908), with device acceptance tracked in [issue #886](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/886). Existing broad-test, merge, Pages/PWA and owner-device gates remain in force.

### Phase gate triage: genuine blocker or independent follow-up?

This is the **default for every multi-stage development plan**, not a soundtrack-only exception. Apply the [standing repository blocker/deferral policy](../AGENTS.md#multi-phase-execution-classify-blockers-defer-safely-keep-moving-31-october-2026) as soon as a failure or unexpected issue starts delaying a stage.

**Triage the actual requirement, not the mere existence of an issue.** Identify the phase exit criteria and direct owner constraints; inspect the failed original test and exact SHA/base; determine whether failure is reproducible, newly introduced, critical to the deliverable, or independent. A real regression or significant unfulfilled quality requirement means **HOLD and fix**. Noncritical polish, a speculative risk or an explicitly later-stage review can be **GO with documented deferral**, provided no current requirement depends on it. Unknown relevant failures stay **HOLD** until bounded investigation establishes they are safe to defer. Never convert “not tested” into “passed.”

**Keep deferrals lightweight:** For minor independent findings, a sentence in the **existing PR/phase tracker** is enough—or fix them immediately if cheaper. Only create a dedicated issue when real separate work or a future dependency justifies it, and only create a **draft PR when separately implementable code or assets exist**. For meaningful deferrals, note what is observed (versus guessed), impact, why this phase still meets acceptance, next owner/action and revisit-before dependency. Group related findings rather than accumulating micro-tickets or imposing another mandatory review checklist. Reassess before the dependent phase, not at arbitrary recurring intervals. Never use a deferral to suppress relevant failed regressions, owner requirements or real player-experience shortcomings. A draft PR does not authorize merging or shipping.

**No default homework for the owner:** Do not ask the owner to adjudicate small defects, personally rerun ordinary checks, review separate micro-PRs, provide repeated confirmation, or act as a progress monitor. A clear assignment should normally lead to a finished scoped deliverable and a compact GitHub result. Reserve questions for decisions that genuinely require the owner (creative authority, significant scope or quality trade-off, changed consent for tests/merge/publication/device work). Do not present a list of optional process steps as requirements.

**No screen supervision contract:** A work phase should yield implementation, verified evidence, a justified GO/HOLD disposition and a durable GitHub checkpoint without the owner sitting in the chat to make sure it finishes. Do not fill a session with repetitive status polling of a single long-running CI job. If it is the only remaining dependency, record the pending run and stop honestly; the next authorized session rechecks it. Continue unrelated approved tasks only when their prerequisites permit; never promise unseen background progress. Do not promote pending CI to PASS or a genuinely blocked outcome to GO to make the report look complete.

**Pragmatic AFK execution:** Move on to the next *authorized* phase when its genuine prerequisites pass, rather than waiting for the owner to arbitrate every low-level CI or integration question. Save tested commits, precisely scoped statuses and an actionable cross-chat resume checkpoint in GitHub. If the owner reserved a phase for another chat, stop at that boundary; work cannot continue in the background. Escalate only decisions that materially alter scope, quality risk, creative direction or controlled permissions.

**Examples across the game:** An unobserved long-audio-cache transition concern is Phase 7 QA until real evidence proves a current blocker; an actual broken required score renderer blocks its pilot phase. A visual seam in Greenwood Vale intended as flagship polish may be a required visual blocker, while a noncritical aesthetic enhancement outside the approved stage can be a later issue. An unrelated historical CI failure should not stop a navigation phase if the current original navigation regressions pass and the independence is documented. These are classification examples, never advance waivers.

## 5. Keep the documentation and change together

Per [AGENTS.md](../AGENTS.md#standing-documentation-ownership--part-of-every-change-28-october-2026), the implementer owns documentation **throughout development**, not during an unrelated future audit.

- **Reuse the existing guide** instead of creating competing "current" pages. Keep the owning PR/issue and every document created or edited for this feature consistent with approved decisions and actual source.
- Update affected player instructions, including **English and Spanish** when controls or UI paths change. Keep links, code owners, behavior, implementation state and test limits accurate at each recoverable checkpoint and final handoff.
- Preserve dated records and original evidence. Mark superseded plans as historical; don't erase provenance or treat them as pending work. If documentation conflicts remain, describe that gap rather than declaring the feature complete.
- **After an authorized release**, verify the actual merge and publication before updating the maintained release status. A new branch version is not a new public version.

## 6. Commit, resume and integrate without multiplying work

- **Package a logical change coherently.** Format touched files with the locked tool. If runtime/versioned assets change, update `package.json`, lockfile, generated build info, service-worker cache and other build outputs **through the actual build process**; validate together. Documentation-only edits normally need no game-version bump.
- **Save recoverable checkpoints.** A single coherent tree/commit is preferred for a complete update; labeled interim commits are fine when useful. With GitHub API multi-file edits, a tree + one commit + leased-ref update avoids partially published file sets. Avoid temporary CI workflows just for routine formatting.
- **After an uncertain GitHub write or timeout, inspect the remote branch and its Actions run first.** The write may have completed. Don't blindly retry and create duplicate commits, PRs or tests.
- **Reconcile overlapping work** before final validation, and rerun affected checks if source/base/dependencies changed. Don't force-overwrite another contributor's head or publish a knowingly inconsistent build.
- **Leave a brief resume note** in the *existing* PR/issue: branch and SHA; implemented changes; exact passing/failing tests and run links; updated documentation; remaining acceptance and next action. No new mandatory report or approval ceremony for every minor step.

## 7. Be exact about status and permission

| Word | What you may claim |
| --- | --- |
| **Planned** | Approved/intended behavior, not proven to exist. |
| **Implemented** | Written on a named branch/commit. |
| **Tested** | Specific checks passed on an identifiable head; mention tests not run. |
| **Merged** | GitHub confirms it entered the destination branch. |
| **Published / deployed** | The release/Pages job confirms it reached the live site. |
| **Device-verified** | The actual target phone/Chromebook loaded the right version and its relevant behavior was observed. |

The owner authorizes scope. Normal **relevant focused checks** are part of approved engineering work. **Comprehensive browser/game validation, merging and publication require separate explicit approval**. A main-branch update can automatically publish through Pages, so pushing to `main` can be a release action. Don't infer permission from previous merges, historical one-time waivers, an old "next phase" checklist or a passing PR check.

**Definition of done for an implementation candidate:** the approved change works through its real game path, its relevant original regressions are tested or unresolved failures are disclosed, affected documentation agrees, and the PR/issue identifies exact evidence and remaining work. Merged, published and device-verified are **separate later milestones**, not implied by a finished draft.

## Historical context (not active work orders)

The [original October 25–27 mechanic workflow and Stage 5 notes](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/3765ed3bbbf67385561ba47b46887eda6ccf3e7c/docs/MECHANIC_DEVELOPMENT.md) remain intact in Git history. They explain why this policy was created: Rogue PR #146's extensive integration history; a `dev.108` update spread across four one-file commits; temporary formatter-workflow churn; native Nightmare/Cindermaw/Dreadmaw regression mapping; and an **optional manual** sample of up to ten PRs for investigating test-selection confusion. None of those old stages or examples authorizes new implementation, a new CI system, or broad testing.

Use the [documentation index](DOCUMENTATION_INDEX.md) to locate specific feature contracts and dated evidence. Consult the *live* focused selector and [current development state](DEVELOPMENT_STATE.md) before acting.
