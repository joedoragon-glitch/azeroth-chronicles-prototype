# Campaign storage and recovery

## Comparing recovery copies · dev.476 candidate

Recovery options identify each source and show XP, crowns and elapsed game time alongside level, class and location. The review compares the chosen copy with the readable current save and highlights differences. It includes kills, deaths, rescued specialists and the full companion roster count. Dates appear only where the checkpoint supplies a timestamp. A missing or unreadable primary leaves a single candidate column.

Reviewing the current save offers only Back. Choosing another source and explicitly confirming still uses the existing guarded recovery path. No change to v4/v5 storage, checkpoint rotation or export.

Run `node tests/recovery-comparison-browser.test.cjs` with Playwright Chromium for English and Spanish desktop and touch viewport checks, including storage write monitoring. The checkpoint suite covers dated previews and missing or unreadable primaries. Physical device acceptance remains pending.

## Reserve companions on reload · dev.475

The owner exported the first preserved original on the phone through [#1168](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1168). The unmodified v5 file passed validation. During restoration the loader tried to place a reserve Archer with a field Y coordinate beyond 2800 in the 1500-unit Sunken Archive. Every legal arrival was outside the 420-unit search. This raised `No safe arrival` on dev.471, dev.472 and dev.474. The automatic update triggered a reload. The underlying mismatch dates to [6d3d176](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/6d3d1762fb6e16b2a12d3590f755a4e6cfc2fd96) in v0.8.47, when travel began moving only the active party.

Restore now follows the same rule as map entry. Check the hero and all active companions, including fallen ones. Keep reserves and expedition workers off the map until Barracks activation or expedition return assigns their position. Retain validation of the entire roster, ownership, capture records, expedition links and coordinates. No change to save version, search radius, combat, storage keys or recovery confirmation.

The unchanged original passed local load, export, save, restart, preserved-copy recovery and Spanish import preview and confirmation in isolated storage. The private file stays out of the repository. The original checkpoint was unavailable, so its precise failure remains unknown. On a device, review the preserved original without confirming replacement unless the player deliberately chooses that run.

Run `node tests/reserve-save-arrival.test.cjs` for reserves, Barracks activation, workers, pets and Charmed allies. Add `--all-maps` to round-trip all four classes in 19 destinations each and check Nightmare Succession and dungeon retries. These tests use generated fixtures and direct entry. Earned progression and phone acceptance remain separate.

## Original save export · dev.474

On 1 January the phone returned from the Archive, reloaded from dev.471 to dev.472 and reported a failed load. Recovery failed **before** the older import. The one-result limit can hide other copies after import. It does not explain the initial failure. The report contains neither the original save nor its exception. The later file diagnosis above is separate from #1007.

In Saved Games & Backups, choose Try recovery. Download the latest and first preserved originals if offered. If the current campaign itself failed to load, Export original save downloads that primary. No restore confirmation is required for a download. A preserved copy may belong to an earlier incident. A missing primary cannot be reconstructed from a report.

The title list skips checkpoint rotation. Original downloads read the stored text directly, even for invalid JSON. They bypass validation, reserialization and backup reminder updates. The second Try recovery checks the current save, one checkpoint and both preserved originals, deduplicating identical text. Only valid candidates reach review. A rejection shown here describes the current check, which may differ from the historical failure. Restore still requires explicit confirmation and an unchanged primary. No format or retention change.

Run `node tests/preserved-original-export.test.cjs`, `node tests/save-recovery-checkpoints.test.cjs` and `node tests/save-update.test.cjs`. The first preserved download was verified on the original phone. Never import a suspect file over the active campaign to diagnose it.

## Leader wounds · dev.465 candidate

A snapshot keeps settled and rolling wounds for surviving bosses and room captains in the active campaign zone. It still removes live attacks, paths and aggression. The v5 projection retains spent phases, the Marches health minimum and stabilization flag, and remaining support and area healing cooldowns. The additions are optional. Earlier v5 saves remain readable. Damage already erased by an older build cannot be recovered. This change leaves the existing v5-only format boundary, layout mask and storage keys in place.

Exercise packed continue, retry and outside restart with `tests/leader-return.test.cjs`. See [leader return rules](DECISIONS.md#boss-combat-territory).

## Field TRUE encounters · dev.464 candidate

Continue and import restore the existing TRUE boss. Earlier v5 snapshots kept the actor but lost the active flag on its pending encounter. Reloading could spawn a second boss. The snapshot now carries the flag, and restore checks the living actors in the encounter's region, including when the hero is elsewhere. An unspawned encounter keeps its warning delay.

For duplicate generated TRUE bosses, keep the first live actor until a recorded TRUE victory and a paid corpse establish that the encounter ended. In that case remove the extra live copy without awarding anything and retain the corpse's Normal rematch countdown. The shared boss countdown stops at zero even when a spawn is blocked. Validation still rejects negative timers.

Run `node tests/field-true-continuity.test.cjs`. The dev.463 Ranger replay also reached 610 crowns and passed export after the former failure. Phone acceptance remains open for saving, returning to the menu and continuing after the rematch timer expires.

## Dungeon retry timing · dev.418

The optional v5 field `lastDungeonDeathAt` records the campaign simulation time of the latest ordinary dungeon defeat, including a return outside. Zero is valid. Missing means no prior dungeon defeat. Preserve this field through checkpoints, exports and reloads. Reject nonfinite, negative or future values. No wall clock or migration is required.

## Campaign v5 · published in dev.350 (#1011)

[Deployment](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/51913507767) and live build identity were verified. [#1007](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/1007) remains open for phone acceptance. Use the mode-specific saveKey and checkpointKey helpers in persistence.js. Ordinary updates, including #1005, must preserve current slots and must never repeat the transition.

The expanded campaign in [PR #2](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/2) copied the entire state tree. New maps and diagnostics increased both primary and checkpoint size. Multiple modes compete for one origin quota. Simulated quota pressure reproduced the warning. The precise phone exception remains unverified.

### Format boundary

The owner approved automatic local cleanup on 25 December 2026. Only v5 loads. Reject incompatible imports before preview. A rollback cannot open v5 exports or recover removed local campaigns.

Once the startup update check finishes, the window with writer ownership removes known v2 and v4 local campaigns, checkpoints, unreadable originals, restart data and backup reminders across all modes. Carry forward only audio preferences from the old profile when there is no v5 profile. Preserve language, graphics, controls, all v5 data and downloaded files. Never clear the entire origin.

The `azeroth-v5-transition` marker tracks pending work, a pending notice and completion. Incomplete cleanup retries on launch. The title explains the change in the selected language after the language picker. Existing v5 players see a retention message if retired campaigns were also present. Fresh installations skip the announcement. There is no deletion button or confirmation. Later compatible launches skip completed cleanup.

### Progress during development · 26 December 2026

The original format selected individual fields. PR #2 began by copying the whole live campaign, which let new runtime objects silently enter saves. A blacklist applied after copying still traverses oversized or circular data. Start from the explicit selectors in `save.js`. The selector only reads named fields. ID-keyed maps record facts such as quest progress and discoveries. Keep unrelated runtime objects outside those maps.

- Add a persistent field deliberately, define its meaning when missing and test save, restore and resave. Keep simulation effects, paths, debug history and construction audits in memory. Preserve campaign totals and rescue and boss-defeat receipts. Keep character progress, cooldowns, pending encounters, work orders, companions, buildings, discoveries, defeats, timers and actual loot.
- Storage, checkpoints and portable JSON share the compact format. Completed campaigns use the same verified exporter. Only validated past writes enter checkpoints. Keep one checkpoint per mode, normal rotation at 60 seconds and a 2,000,000-character envelope limit. A quota failure cannot justify erasing the last fallback. Preserve failed v5 originals before explicit replacement. Report a successful primary separately from a preferences failure.
- `save-layout.js` reuses the installed world generator with isolated randomness. Cache reference data for visited maps in memory. Store changes to scenery by prop ID and omit matching route geometry. Preserve removals, ordering exceptions, differing objects and player-owned items. A new area uses the current generator when visited. Check for missing side entrances in previously visited regions on restore.
- Keep each saved actor's identity, home, pack and current state. Infer only shared defaults for the same monster type and role. Field positions in the v5 mask are append-only. Full health follows its matching generated maximum. Store absolute health and ceiling for injured and dead actors. Unmatched actors retain their values. Never recreate a missing enemy from a reference roster. Clear only spent, unreferenced generated Ringleaders.
- Quest and zone validation follow the installed catalogue. Keep existing quest IDs stable, including the order of numbered quests. Append new quests. Preserve referenced zones, monster roles and identifiers. Removing or repurposing those identities, splitting previously shared defaults or changing campaign progression needs an explicit continuity check. Unresolvable references fail validation. Never reset on load failure.
- At 5,000 uncollected drops, deliver additional crowns through the existing reward path. Keep previous drops. Refuse building or vitality purchases beyond the validator's limits before charging. These are controlled boundary cases.

Ordinary updates retain v5 progress. v0.9.2 does not define prototype completion. No future reset is scheduled. The completion version and any reset remain separate owner decisions.

### 31 December 2026 · Nightmare challenge · [PR #1126](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1126) (candidate)

New adventures share `azeroth-v5-normal` whether Nightmare, Succession, both or neither are enabled. The compact selector persists `challenge.nightmare`; missing fields on existing standard v5 saves default to false. Checkpoints and external exports follow the existing writer and validation contract. No migration, reset or deletion of old Nightmare slots is performed. The legacy reader remains only for existing data/fixtures, not a fresh adventure option. Developer and Diagnostics storage is unchanged. The profile no longer owns a Nightmare entitlement. Backup labels and diagnostic challenge metadata identify Nightmare without changing the saved mode.

### 29 December 2026 · Ranger Hawk recovery debt

An owner-reported dev.415 primary-save warning was reproduced from a valid Ranger export: a native combat tick under Dizzy adds `hawkHealCd` and `hawkRetreatCd` entries to `hero.dizzyDebt`, but the v5 control-key validator omitted them. Accept these two debt keys only for the Ranger hero. They do not reserve control rolls, and their finite, nonnegative bounds still apply. Preserve both clocks and their debt through local saving, recovery, reload and portable export; no gameplay, cooldown, v5 version or other actor validation changes. The original phone exception was not captured. The regression `tests/ranger-hawk-save.test.cjs` uses the native Dizzy producer and tick, and #1007 remains open for physical-device acceptance.

### Verification

`tests/save-update.test.cjs` simulates an update and checks local and exported saves, new content, retained progress, circular caches and ignored effects. `tests/save-write-continuity.test.cjs` covers native map visits, failed writes, stale writers and capacity boundaries. Also run save-layout, save-recovery-checkpoints, persistence-safety, migration, restart-recovery, critical-restart-recovery, ringleader-save-lifecycle and campaign-domains. Verify real installed PWA upgrades and phone load latency separately.

## Historical records · earlier settings and release instructions are superseded above

> **28 October 2026 successor configuration (proposed dev.214 / PR #575):** The checkpoint bundle now retains **one** validated recent checkpoint per mode, with a **2,000,000-character maximum encoded bundle**, replacing the former three entries / 500,000 characters. Old three-entry bundles remain readable for recovery; new checkpoint writes retain only the latest. If the sole checkpoint prevents a **primary** save due to storage quota, the writer discards the optional checkpoint and retries the primary write once. Unrelated storage errors do not delete checkpoints. The v4 save format and existing storage keys are unchanged. This source description is **not evidence of publication or device verification**; the dev.176 design and test receipts below are retained as history.

## Historical save recovery checkpoints — dev.176 (superseded by v5 above)

Owner scope: bounded automatic checkpoints and a player-facing recovery path,
following the dev.175 protection fix. Base: published dev.175,
`e4e8234b5f784ddc9492fe79d956fd0a696b12af` / PR #438.

## Retention and work budget

`persistence.js` owns one `azeroth-v4-<mode>-checkpoints-v1` bundle per mode.
Each bundle contains at most three distinct validated campaign byte strings,
newest first, and is capped at 500,000 JavaScript characters (about 1 MB of
UTF-16 storage). Large saves or storage quota pressure can reduce retention.
At dev.176, Normal, Nightmare and Developer slots were separate. The v4 keys and compatibility below are historical; use the v5 contract and Nightmare amendment above.

The first successful load/save seeds protection. During ordinary saves,
rotation is at most once per 60 seconds, keeping the preceding durable primary;
it does not rotate on each five-second autosave. Duplicate bytes do not consume
another slot. The interval persists across restarts; clock rollback allows a
fresh checkpoint rather than blocking rotation indefinitely. Explicit import,
new-run and accepted-recovery boundaries also preserve the preceding valid
primary when possible. Incoming invalid live state cannot enter the history.

Unchanged bundles reuse parsed metadata, and primary bytes already validated
by the load/save owner avoid another restoration during checkpoint creation.
Recovery instantiates candidates only when the player requests inspection.
There is no per-frame checkpoint work and no change to combat cadence.

Count/size/quota pressure removes oldest checkpoints first. Failed atomic
bundle writes preserve the previous bundle. Optional backup failure does not
block ordinary primary saving; a warning asks for an export. If primary growth
hits quota, older checkpoints can yield space, retaining at least one. A failed
primary write retains the previous primary. Archiving a failed-load original
remains mandatory before an explicit replacement can succeed.

## Player flow

A failed or missing primary with retained recovery data opens the protected
save menu. **Try recovery** searches the primary, three recent checkpoints,
preserved originals and applicable v2 sources. It uses only the existing v4
restoration and documented v2 migration owners; unknown schema versions,
malformed JSON and inconsistent states are not repaired by guessing.

Up to three valid, mode-matching options are shown. Review displays hero class,
level, location and checkpoint time (or an unavailable-date label), with a
warning that progress after that checkpoint can be lost. Inspection/cancellation
writes nothing. **Recover this run** revalidates private source bytes, checks
that the primary has not changed since preview and requires writer ownership.
Only after the recovered primary is written does the shell switch campaigns.
The failed original stays preserved. Import and accepted recovery share the
same existing profile/restart/HUD adoption path. English and Spanish are covered.

No usable candidate leads to export/import guidance. Backups cannot reconstruct
lost data from before they existed. All local checkpoints share browser storage
with the primary; manual exports still protect against clearing all site data.
Recovery is for consistency/compatibility, with no accusation of cheating.

## Verification and handoff

Focused checkpoint/recovery tests pass: retention,
ordinary-save throttling and restart interval, count/size/mode boundaries,
invalid entry rejection, documented migration, preview/cancel/accept, exact
original retention, stale/non-owner fencing and quota failures. Existing
persistence-safety and writer tests also pass. The selected integrated pass
covered 15 test files: 14 passed immediately; `platform-runtime` retained an
old status-copy assertion. It now verifies both recovery and backup-import
guidance while preserving its corrupt-original assertion, and passes. The
checkpoint suite passed again after adding clock-rollback and no-extra-world-
restoration checks. All 15 selected files pass on the final source; no changed
source is unmapped and no declared regression is missing.

Reproducible build/generated syntax, touched-file Prettier and diff checks pass:
dev.176, 217 campaign assets and 14 optional historical assets. Existing broader
art/tooling/format warnings remain documented in the dev.175 audit record; they
are not changed or claimed fixed here. No full-game suite, browser matrix or
physical-device storage/PWA certification was performed.

Initial remote source checkpoint: `db200cdf`. Final candidate is on
`fix/save-recovery-checkpoints-20261024`; no PR, merge or publication has been
performed for this follow-up. The approved dev.175 release remains live. The
earlier merge approval applied to PR #438, so this candidate awaits its own
publication approval. Reproduce after checking out the branch:

```sh
CI_BASE_SHA=e4e8234b5f784ddc9492fe79d956fd0a696b12af node .github/scripts/focused-ci.cjs
node scripts/build.cjs --check
```

## 3 November 2026 — Issue #773: external save durability implementation

This extension leaves the active **v4 localStorage schema and keys**, one
authoritative primary plus **one** checkpoint per mode, 60-second checkpoint
cadence and 2,000,000-character encoded checkpoint cap untouched. The older
three-entry/500,000-character dev.176 configuration above is historical.

**External backup:** User-initiated download only. Serialize and validate the
actual v4 campaign, re-restore its serialized JSON through the canonical
validator, then name it with mode, class, level and UTC minute. The download
API confirms only that the browser was asked to begin a download. No telemetry,
cloud upload, extra origin-local save or automatic backup file is created.
Unreadable originals can still be exported **verbatim as evidence**, not
misidentified as validated backups.

**Import:** v4 files and supported v2 migrations are validated before a
read-only preview identifies mode, hero class, level and location. File
selection, cancellation or failed validation writes nothing. Only explicit
confirmation calls the existing writer-fenced `writeCandidate`, preserving
unreadable originals and rejecting competing-tab/stale-byte replacements.

**Reminder:** the paused title can display a single discreet suggestion when due;
opening the existing backup menus can display the same guidance
after two hours since first observation/download attempt or after five levels
of additional progress. Showing a reminder suppresses another for 24 hours;
the last initiated download restarts the baseline but is never claimed to be
a verified off-device file. The small per-mode metadata has no save bytes and
can fail to write without affecting game saves or the reminder's in-memory
session fallback. No notification or gameplay interruption occurs in combat.

**Persistent storage:** `navigator.storage.persisted()` is checked when
available. `persist()` is invoked only from the player's menu click and may
grant, deny, throw or be unsupported. Saving, loading and offline play never
depend on it. The API can reduce *automatic* eviction, not protect against
site-data deletion, app uninstall, operating-system removal or lost hardware.
`navigator.storage.estimate()` is suitable only for approximate usage/quota
diagnostics, not a guaranteed space forecast; no such numerical promise is
shown in the game. iOS/Safari, private mode and some embedded/portable
contexts may restrict these APIs.

**IndexedDB recommendation — DEFER production migration.** IDB supports
asynchronous, transactional writing and may reduce main-thread stalls and
expand practical storage capacity for large saves, but IndexedDB shares
origin-eviction risk and adds cross-tab transaction and migration failure
modes. Current game saves are a bounded small number of keys, with existing
single-key atomic writes, validated checkpoints and writer lock. No evidence
yet establishes that the present synchronous snapshot writer causes a
meaningful player-facing stall or that IndexedDB would prevent existing
observed data loss. A migration now increases risk without a demonstrated
benefit. The correct GO gate is real-device p95/p99 save serialization/write
latency, representative and near-quota storage sizes, repeatable observed
problems and a separately reviewed non-destructive prototype.

A separately authorized migration must validate the v4 primary and checkpoint
without deleting them, write the candidate in one IndexedDB transaction,
read back and validate content/checksum, set an explicit durable cutover marker
only after commit and promote one authoritative store, not dual-write
indefinitely. A crash before cutover continues using original localStorage;
repeated migration is idempotent; rollback keeps original bytes. Verify
quota-aborted transactions, versionchange/tab contention, cross-window locking,
offline PWA update, denied/private browsing, iOS/Safari, Chromium/Chromebook
and exported JSON compatibility. **No live IDB code, migration or second
campaign authority is authorized under #773.**

**Failure boundaries:** Invalid JSON never becomes a new primary. A failed
localStorage `setItem` preserves the prior value of that key; on quota, the
optional checkpoint may already have been discarded to protect the primary.
All local entries can be lost together during origin clear, eviction,
uninstall or device loss. Only an externally retained file provides independent
recovery. Large save sizes are ultimately bounded by browser quota and the
existing five-megabyte import limit, with UTF-16 key/value accounting varying
by engine. Production migration and complete real-device certification remain
separate consent gates.

## Owner decision — 3 November 2026: defer IndexedDB and revisit

The project owner **accepted the DEFER recommendation** for issue #773.
The tested external-backup, import-confirmation, backup-reminder and browser
persistent-storage improvements in draft PR #775 may be merged when ready.
**No production IndexedDB migration is approved.** This is a reversible
architecture decision, not a declaration that IndexedDB will never be useful.

Reopen this comparison during a **future substantive persistence stage**,
before a packaged/native app changes save ownership, before a significant save
growth or slot expansion, or when measured save latency/quota/data-loss issues
make a new backend a real candidate. That stage must compare fresh device
benchmarks and a safe, non-destructive single-authority prototype against
the then-current browser save system, document a GO/DEFER/NO-GO recommendation
and request separate approval for any production cutover. There is **no
automatic migration or background job** attached to this decision. The
responsible developer should consult [the accepted design decision](DECISIONS.md#3-november-2026--indexeddb-migration-deferred-revisit-at-future-development-stages)
before that dependent stage rather than relying on an arbitrary date.

## 3 November 2026 — IndexedDB and storage standards references

The immutable, historical v0.8.118 beta regression manifest
(`docs/evidence/beta-v09/historical.json`) documents six **synthetic**
late-campaign exports: 354,522–354,527 uncompressed bytes per file.
These are not actual player saves, current version measurements, or a
worst-case bound. A present-game fresh save, advanced current-game save,
near-quota usage and save p95/p99 write timings still need measured
device evidence before an IndexedDB migration GO decision. The current
5 MiB import cap is a separate file-import guard, not a guarantee that
the origin has 5 MiB free or that every possible export is importable.

Technical references (reviewed 3 November 2026):

- [MDN browser storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) — origin-level eviction, private mode, best-effort vs persistent storage, and estimates.
- [WebKit Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/) — iOS 17+/Safari Storage API, persistence heuristics, and approximate quota behavior.
- [MDN IndexedDB transactions and upgrade contention](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB) — transaction rollback on failure, blocked schema upgrades with other tabs and shutdown limitations.

These references support **persistent storage as an opt-in risk reduction**,
not indefinite data retention. IndexedDB has no advantage against
origin-wide deletion or lost hardware. No new permission, storage amount,
migration or test certification is implied by these references.
