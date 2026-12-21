# Developing and verifying a game change

**So I Became the Dark Lord's Problem** · Maintained engineering workflow · Updated 21 December 2026

## Preserving approved decisions

1. Before editing, pin the combined head, each source PR and its full commit, including consolidated inputs. Keep the originals intact. Work on the candidate only. Recheck for concurrent changes before updating it.
2. In the owning PR, map each overlapping behavior to the latest applicable owner decision, its evidence, scope, exceptions and superseded rule. Include shared systems, translations, saves, visuals and audio. Branch order, timestamps and green checks alone cannot establish intent. Distinguish approvals from implementation choices and proposals.
3. Compare both changes against their common base and the resulting candidate. Inspect automatic combinations, deletions, follow-up fixes and changed tests as well as textual conflicts. Preserve each approved change outside the specific scope of a supersession.
4. Show material contradictions before resolving them. State what the player would experience, the competing evidence and the proposed resolution. Flag missing evidence. Ask only about unresolved owner choices and leave those behaviors untouched until decided. Continue independent authorized work.
5. For a failure, distinguish a defect from an obsolete expectation using independent approval evidence. Record what changed and why. Retire only obsolete assertions or verified duplicates. Preserve meaningful coverage and demonstrate the intended behavior, including boundaries. Never rewrite tests, approval records or handoffs to legitimize an unapproved change.
6. Before readiness, compare the final behavior with the pinned decisions and record the evidence, unresolved risks and acceptance gaps. Reuse relevant results and run focused checks for changed interactions. Distinguish source review, automated validation, earned play, device acceptance and deployed verification. Integration alone conveys no authority to merge to main, publish or contact testers.

**What this page is for:** A practical workflow for changing mechanics, AI, companions, menus, navigation, saves, graphics, audio and other game systems **without repeating old work or creating unverified releases**. It guides implementation and evidence, but **is not permission to start a historical task**.

Confirm scope, inspect current code and decisions, define acceptance and implement the change. Reconcile documentation, assign each check once and record results against the tested revision. Merge and publish only with the applicable owner approval.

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

Check the target SHA on GitHub first. Use a current local base ref or the actual base commit. The preview compares the branch from its merge base, including staged, unstaged and nonignored untracked files. Exclude scratch files from the proposed change. With no arguments outside GitHub Actions the runner previews against CI_BASE_SHA or origin/main. Missing mappings for source and missing test files fail the preview. A plan executes no tests and supplies no passing evidence.

- Leave listed tests, both mandatory guards and the reproducible build to the focused PR job. Generate required outputs and check formatting locally. The selector cannot predict every separate workflow or a newer merged base. Check browser jobs individually before scheduling extra work.
- Reproduce a specific failure or run a necessary uncovered check locally. If CI is unavailable, use individual test commands or `CI_BASE_SHA=<full-base-sha> node .github/scripts/focused-ci.cjs --run` for committed changes. Standalone runs retain selected guards. Keep manual suites under their existing approval rules.
- Batch related fixes into one push. Read the final run's report and logs before retrying. Record actual results and any gaps against the tested revision. Avoid repeating unchanged successes locally.
- For main-targeted PRs the PWA update, Greenwood road preview and Pixi #763 jobs prepare their own Pixi dependency. The shared focused job checks generated files and syntax. Standalone visual dispatches still verify their own build.

### Merge and release evidence

[PR #966](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/966) assigns routine tests to GitHub. [PR #960](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/960) lets a main push reuse successful PR validation. These rules apply at different stages. A local pass cannot waive CI. A new PR head can trigger the full set selected from the entire PR diff, even when its last commit edits only documentation.

1. Before pushing, check whether the current head already has a run. Batch related corrections. Put status-only updates in the owning PR rather than pushing a commit solely to record a green run. Include substantive documentation corrections with their change.
2. Before merging, check the head and main against the tested revision. If another validated release is waiting, consider merge order. Merging an unrelated PR first changes the base even with `[no-pages]`. Never omit a required fix to preserve reuse.
3. For an authorized two-parent merge into main, GitHub checks the latest focused PR run for the exact head. Only a same-repository PR targeting main can record the required evidence. Its latest attempt must have passed the impacted tests and build and recorded the identical base, head and full tree. Independent browser jobs keep their own evidence. A previously skipped push step cannot certify a later merge.
4. After merging, verify the main run. A link to the matching PR run and a skipped impacted-test step confirm reuse. A skipped step alone proves nothing. Record the result and any remaining gaps in the existing PR. See the [verified #966 push](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/50548754966).

Changed parents or tree, squash or rebase merges, direct commits, missing evidence, API errors and unsuccessful checks take the ordinary focused path. Main still runs release guards and rebuilds the offline site for its own commit. With merge approval alone, include `[no-pages]` in the merge commit message and verify upload and deployment were skipped. For approved publication, verify the deployment and compare the hosted `build.txt`, build metadata and service-worker identity with the deployed commit. Installed-device acceptance remains separate.

The [normal workflow](../.github/workflows/focused-deploy.yml) owns the build and the decision to reuse impacted tests. The [full game/Chromium/WebKit workflow](../.github/workflows/pages.yml) is **manual and requires explicit owner authorization**; a documentation or small mechanic edit does not launch it automatically.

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
- **Reconcile overlapping work** before final validation. If source, base or dependencies changed, identify which evidence still applies and let the normal workflow cover the revised candidate. Check for gaps before launching local tests. Never overwrite another contributor's work.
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
