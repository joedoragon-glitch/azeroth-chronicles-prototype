# Boss/captain encounter-space audit — live dev.127

**Historical status note (16 December 2026):** This is dev.127 evidence. The unresolved unidentified captain observation is owned by [#945](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/945); the subsequent dev.129 spatial implementation is linked below. No new investigation or retune is authorized by this archive.

Owner request: audit where bosses and captains actually spawn against their **current** skills, movement and summoned groups. Include dungeon entrances and remaining fort coverage. This is an audit, not permission to retune encounters or replace every arena.

Runtime baseline: dev.127 / PR #363. The only gameplay-facing change in that release is restriction feedback; this audit changes no maps, spawns, combat or balance.

## Findings and proposed repair order

| Priority | Finding | Evidence and practical consequence | Proposed contained repair |
| --- | --- | --- | --- |
| First | Crag Tyrant's initial body overlaps solid scenery | Highlands Treasury places him at `(760, 564.019…)`; body radius 20 intersects treasure hoard `treasury-7` at `(730,570)`, radius 14. Center separation is about 30.6, below the required 34. No sampled 140-unit body-clear ray begins clear. | Choose a body-clear captain home within his existing quiet room, accounting for nearby hoard, door and summon/motion clearance; migrate the saved home and eligible idle position without resetting health/progress. `(700,450)` and `(670,430)` are unblocked candidate points with 9/12 and 10/12 clear 140-unit rays even at the larger boss radius. They are candidates, not approved/final positions. |
| First | Main-dungeon party arrivals share a single companion point | Crypt, Archive, Mine, Abyss and Citadel stage six companions on one point: 15 companion-pair overlaps. All individual points are terrain-clear, which alone fails to detect the pileup. | Use distinct body-clear nearby arrival positions, following the already-shipped Treasury staging approach, with actual party size and guard visibility checks. Out-of-combat overlap is allowed by existing rules, so this finding is staging/readability risk, not proof of a permanent collision lock. |
| First | Several main-dungeon entries have immediate visible guard acquisition | Actual hero arrival is within visible acquisition for 2 Crypt guards, 2 Archive guards, 2 Abyss guards and 3 Citadel guards. Nearest hostile distances: about 266, 266, 110 and 92 respectively. Mine has no initial visible-acquisition guard in this fixture. | Audit each entrance pad and guard line separately; provide sensible arrival/party room while retaining intended defended approaches and real walls. Do not move every guardian or weaken its range globally. |
| Next | Remaining main-dungeon fort coverage is absent | Crypt, Archive and Mine have zero fort areas; their bosses/guards receive none of the position-derived bonuses. Abyss, Citadel, the signal interior and all four Treasuries have their existing authored coverage. | Decide defended room footprints individually, then apply the established fort behavior consistently within those footprints, retaining real walls/partitions and existing piercing. No fort bonus was added by this audit. |
| Next | Older boss coordinates need skill-specific review in the narrower rooms | Crypt, Archive and Mine still share the early `(1160,1110)` boss coordinate. At body radius 26, only 3/12, 2/12 and 2/12 sampled 300-unit straight movement lanes are clear. At 450 units: 2/12, 1/12 and 2/12. Mirejaw's normal site also has relatively few long clear lanes. | Review each current signature's intended travel, warning patches, summon exits and player dodge lanes. A wall-clipped radial sample is a flag for review, not automatically a defect or a reason to remove authored architecture. |

**Crag Tyrant is not unable to cast:** an additional actual-captain probe found visible targets, preserved his cone warning through ordinary damage, resolved three attacks in six simulated seconds and moved him to a body-clear point. His spawn defect is confirmed; it does **not** establish that he was the unidentified captain from the owner's report or explain a universal casting failure.

## Checked encounter behavior

The focused harness preserves authored walls, solid props and the initial resident enemies. It checks 27 configurations: eleven boss families in normal/TRUE forms and five authored captain profiles. Outdoor TRUE positions use the actual field spawn selector; Thornfang and Cindermaw retain their distinct patrol homes. Changing a spawn in future must also account for those homes, patrols and leash/reset logic.

- Every sampled boss position is body-clear. Crag Tyrant is the single blocked captain start.
- 108 boss skill/form groups produced 779 visible-target preparation probes. Ordinary one-point damage canceled none of the prepared warnings, and there were no preparation exceptions. These are preparation/interruption probes, not proof that every whole attack pattern has ideal playable room.
- Twenty-six body-clear-start pilots run twenty simulated seconds with an invulnerable stationary hero, existing residents and ordinary AI; every one starts and resolves attacks, without exceptions or ending in a return state. A separate six-second visible-target pilot covers Crag's obstructed start. Pilots are not damage/kill-time balance tests and do not promise every signature was selected.
- The sampled normal/TRUE boss summon groups and Dreadmaw's captain summon group deploy without terrain-blocked members, actor overlaps or zero clear short exit directions at their initial placement. This is one authored-state sample, not an all-seed, all-crowding or later-wave guarantee.
- Fourteen interior arrival points and all six troop positions per entrance are individually terrain-clear. The separate pairwise/hostile-visibility probe exposes the staging and immediate-acquisition findings above; the four revised Treasury arrivals have neither overlap nor initial visible acquisition in this fixture.

Source review confirms the general `safe()` helper validates its ordinary navigation clearance, rather than each requesting actor's actual radius or an arena's future skill footprint. A valid center therefore cannot certify a suitable boss/captain arena. Summon placement also has a final fallback that does not revalidate every normal separation condition; sampled deployments did not reach a broken result, so fallback safety is a follow-up risk rather than a reproduced failure.

Leash checks, refuge protection, explicit interrupts, Silence, death and encounter cleanup can cancel or pause actions for their existing reasons. Their presence is not evidence that ordinary attacks generically interrupt bosses or captains. No cadence, AI, summon cap, damage, immunity, fort protection or attack geometry is altered here.

## Durable evidence and limits

`tools/visual-review/encounter-space-audit-dev127/audit.cjs` and `results.json` record current placements, body-clear radial lanes, skill preparations, summon deployment and AI pilots. `arrival-and-captain.cjs` / `.json` record native acquisition formulas, pairwise arrival staging and the independent Crag cast/escape probe. Deterministic fixture uses random source `0.73` and normal-mode world generation; TRUE combat forms are explicitly instantiated using the shipped placement logic. Fresh/saved-map repair lifecycle, all hostile crowd states, Nightmare/awakening scaling, all possible patrol positions, complete long-range pattern containment and human camera/telegraph readability are not certified.

Completed evidence must be reused. No broad CI, full-game balance sweep or automatic further audit is requested. The owner's unidentified captain observation remains open. Sunrise/possible sunset flashes remain deferred. Repairs in the table are **not implemented** and need to be treated as the next scoped implementation, not as shipped dev.127 behavior.

## Later owner steering — 21 October

Optimize arenas for prepared defenders to use their real movement, skills and summons. Corner entrances separate entry from confrontation, rather than providing easier clears. Arrival stacking is acceptable; spacing is optional where actual combat movement/FPS supports it. Crypt/Archive/Mine fort bonuses remain undecided and unapproved because of early difficulty concerns. Prioritize approved Treasury death-loss recovery (`TREASURY_DEATH_RECOVERY_DEV128.md`). The earlier table records proposals, not authorization to add those bonuses.

## Dev.129 spatial implementation

The owner resumed contained spatial repairs with focused verification. See `DEFENDER_SPACE_DEV129.md` for the implemented corner arrivals, prepared receiving posts, rearward ranged boss homes, body-clear Treasury posts and full discussion checklist. The earlier table remains historical audit evidence; it does not authorize additional fort bonuses or require companion spreading. Unidentified captain casting remains unreproduced.
