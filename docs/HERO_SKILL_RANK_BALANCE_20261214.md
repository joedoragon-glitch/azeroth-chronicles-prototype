# Hero skill rank progression balance — 14 December 2026

## Owner scope and status
The owner accepted the cross-class source audit and delegated numerical tuning of each existing Paladin skill, with Mage and Ranger to follow within this **one combined draft PR**. Rogue B1 (#921, merged) remains the reference; Hawk Interception (#932) is separately approved and must not be silently replaced or merged through this workstream. This narrow numerical exception supersedes prior preserve-all-numbers guidance (#777) only for this work. No new abilities, redesign of charged forms, changes to v4 schema, boss encounter rules, class identity, assets, economy or universal damage curve. No merge or publication authorization. Baseline main 97e7956a9a4383438eac5f39ac57af6380d6c0ad (dev.298). Exact-head CI and player acceptance remain unverified; isolated native-module Mage checks recorded at the end.

## Paladin — delegated candidate values
Rank-1 values unchanged; all rank-dependent increments below now occur on each paid rank, from 1 to 8. Damage remains +15% of rank-1 damage per rank (including automatic basics), existing cooldowns and caps unchanged.

| Slot | Existing Rank 1 → 8 | Candidate Rank 1 → 8 |
| --- | --- | --- |
| 1 Radiant Cross | reach 190→230, full width 70→102 | reach 190→274 (+12/rank), width 70→126 (+8/rank) |
| 2 Sundering Strike / Holy Cleave | Weaken 12→20%, 1.8→2.2s; cleave reach 185→205 | Weaken 12→26% (+2 pp/rank), 1.8→2.22s (+0.06s/rank), cleave reach 185→220 |
| 3 Shield Stance / Bash | mitigation 65→73%, reach 115→131, push 55→75 | mitigation 65→75.5% (+1.5 pp/rank), reach 115→136, push 55→90; stance base duration remains 8s |
| 4 Judgment / Grand Judgment | 3→4s / 5→6s ordinary taunt, charged radius 160→180 | 3→5.1s / 5→8.5s (+0.3/+0.5s/rank), charged radius 160→195 |
| 5 Holy Area / Consecrated Wave | charged radius 365→405, old Weaken | 365→421, improved Weaken |
| 6 Vanguard Rush / Impact | charged radius 120→140, push 35→51 | 120→148, push 35→70 |
| 7 Holy Assault / Oath Strike | charged radius 500→540, old Weaken | 500→556, improved Weaken |
| 8 Sanctuary Oath | 15% heal, 20% ward, duration 3.5→4.5s | 15→22% self-heal, 20→30.5% ward, 3.5→5.6s |
| 8 Last Bastion | 20% heal, 30% ward, duration 5→6s, radius 420→460 | 20→30.5% self-heal, 30→44% ward, 5→8.5s, radius 420→476, improved Weaken |

Limits: base Weaken duration remains under 2.4s max-training normal Skill 2 cooldown (existing critical consequences remain separate); boss basic-attention cap remains 2.5s, scripted specials intact. Shield Stance still disables Skill 1, reduces remaining offensive damage to 60%, starts cooldown on exit, and never stacks multiplicatively with native wards. No immunity, no changed target caps or cooldown acceleration. Keep normal/charged ultimate distinction and living/visible party eligibility. Same saved eight ranks. Existing larger rank-8 effects are not retroactive save edits: formulas resolve from stored rank.

## Verification contract
Update bilingual Archive and actual Skill Journal together, retain source/PWA fingerprint integrity, exercise all eight Paladin ranks and both forms in the existing native reference suite, including unchanged core damage/cooldowns and monotonic paid-rank previews. Check actual shield loss, stronger-only mitigation, Weaken, boss taunt cap, companion ward, critical execution and save roundtrips. Focused CI and player feel are separate; no claim of earned campaign or physical-device acceptance.

## Remaining class passes
Mage implemented below; Ranger not yet tuned in this combined branch. Reconcile the separately approved #932 on integration rather than reimplement its Hawk values. Rogue B1 numerical tuning is retained unless a concrete defect is found. Keep this single PR draft while remaining owner-directed class passes are incomplete.

### Owner-approved Radiant Cross revision
Owner approved stronger visible range and width progression after reviewing the initial Paladin table. Rank 1, damage, target cap and cooldown remain unchanged. Previous head `5ee00d7`: browser PWA run 49457140401 passed; focused run 49457140497 failed one Archive Slow assertion (`undefined != 1.75`), investigation pending. These are prior-head results, not validation of this revision.

## Mage — 14 December 2026, delegated control-focused candidate
Owner directed the Mage pass in the same PR, based on the saved cross-class audit. All seven paid upgrades advance native utility; rank-1 values, damage curve, cooldowns, target caps and skill identity retained. Slow figures include the shared +0.25s duration.

| Slot | Prior Rank 1 → 8 | New Rank 1 → 8 |
| --- | --- | --- |
| 1 Wide Arcane Beam | reach 440→480, width 96→128 | reach 440→580, width 96→152 |
| 2 Frost Bolt / Frost Burst | Slow 2.25→2.45 / 3.45→4.45s; charged radius 160→180 | Slow 2.25→4 / 3.45→5.55s; radius 160→216 |
| 3 Spell Interrupt / Silence Field | reach 460→540; recovery 1.1s; field 2→3s, radius 165→205 | reach 460→600; recovery 1.1→2.5s; field 2→4.1s, radius 165→235 |
| 4 Arcane Fracture / Rupture | vulnerability 15→19 / 20→24%; duration 4→5 / 5→6s | 15→25.5 / 20→30.5%; duration 4→5.75 / 5→6.75s; rupture radius 160→216 |
| 5 Force Pulse / Wave | push 30→42 / 45→57 | push 30→58 / 45→80; charged radius 370→440 |
| 6 Magic Shot | Slow 2.25 fixed / 2.75→3.75s | Slow 2.25→4 / 2.75→5.2s |
| 7 Arcane Chain / Chainstorm | radius 300 fixed / 380→420 | radius 300→335 / 380→450 |
| 8 Astral Detonation / Cataclysm | radius 210 fixed / 260→300; charged fracture 25→29% for 2.5s | radius 210→245 / 260→330; charged fracture 25→39% for 2.5→3.9s |

Spell Interrupt captures its ranked recovery in the projectile at release and applies it only to a still-matching native warning/aim upon successful contact. No damage added, no new cooldown for a later queued warning, no cancellation of committed attacks; Rogue's shared interrupt retains its prior default. Silence remains bilateral for non-caster actors; the caster has brief initial self-silence (see latest amendment). It does not erase warnings or freeze recovery. Owner superseded the initial strongest-only rule: see stacking amendment below. Cataclysm remains stronger but shorter than same-rank Rupture. Displacement retains native collision and boss motion rules. Preserve separate Hawk work.

Validation: expand native reference coverage to every Mage rank/form; check actual interrupt resolver and projectile receipt, update prior hardcoded geometry and Archive duration assertions. Correct previous Archive Ranger charged Slow fixture to inspect launch receipt and use existing shared Slow resolver (as it already did for tap); actual contact regression remains separate. Exact-head CI not yet verified; no physical acceptance or publication claim.

### Owner amendment: additive vulnerability and accessible combination
Joel explicitly requested the three Mage techniques add up so a player can exploit overlapping effects. Fracture +25.5%, Rupture +30.5% and Cataclysm +39% at rank 8 = +95% damage taken (1.95×), not multiplicative. Each technique refreshes itself, never stacks copies of itself, expires independently, and retains native eligibility, damage-before-application order and individual potency/duration. Both hero and companion damage benefit; native damage gates remain. Status glyph displays the active distinct count. Old strongest-only guidance is superseded for Mage vulnerability only.

Necessary companion decision: existing Skill 4 shared lock is longer than either debuff, making a deliberate three-way combination unavailable in ordinary combat. Fracture/Rupture therefore retain their existing individual cooldown lengths but begin/wait only on their own timer. This was the initial exception; the subsequent owner direction extends the principle to the distinct forms below. No new persistent save fields: encounter reset and snapshot/restore strip the temporary contributions. No general cooldown redesign.

Spell Interrupt remains cancellation of the currently warned or aimed attack at contact, not cancellation of separate later boss stages or attacks already in motion. Owner questioned this restriction; no explicit authorization to erase future boss stages. Preserve current semantics pending specific design direction. Validation pending on this head.

### Owner amendment: tactical-form recovery across all four classes
Owner requested that genuinely different normal/charged abilities be available together more reliably, rather than treating them as interchangeable upgrades. Use separate existing recovery clocks for the following 14 pairs (no individual cooldown shortening). Selection below is the implementation judgment based on current native effects and the October 15 consolidated review.

- Paladin 3 (stance vs displacement), 5 and 7 (damage vs enemy weakening), 6 (rush strike vs displacement wave).
- Mage 3 (cancel current warning vs area silence with brief caster self-silence), 4 (approved additive fracture combination), 8 (damage vs coordinated vulnerability burst).
- Ranger 1 (rapid arrows vs physical hawk interception), 4 (self haste vs companion rally), 5 and 7 (damage vs slowing/control).
- Rogue 3 and 8 (charged-only enemy hush), 5 (protective station vs damaging ward station).

The remaining 18 pairs retain asymmetric shared recovery: charged starts both clocks, tap starts its own, charged requires both ready. Wider AoE, higher damage, increased status potency, self-to-group healing and expanded versions of already multi-purpose wards are not sufficient by themselves. Do not treat the classification as a blanket rule that all additional minor effects require independent cooldowns. Preserve Paladin stance restrictions (Bash cannot release while stance raised), Mage Silence eligibility (with the caster-only recovery amendment below), charge preparation and interruption, targeting, Rogue two-station ceiling, all target caps and existing rank and save fields. No change to the separately approved Hawk mechanics. Existing per-form queue and HUD owners query the same readiness function; regression expectations updated, actual runtime balance and input acceptance pending. All changes remain in #934.

### Owner amendment: Silence Field caster recovery
Owner described the original retreat purpose and requested broader tactical utility, proposing caster immunity or a short self-silence compromise. Implementation judgment: choose fixed 0.75-second caster silence on release, while inside the field, independent of skill rank, cooldown training or critical enhancement. Afterward the caster may use specials anywhere inside the same field; reentry cannot restart the initial interval. Enemies and companions remain silenced while inside for the full rank/critical-resolved duration. The fixed origin, radius, charge cost, cooldown, ordinary attack/movement allowance, warning deferral, ally restrictions, and snapshot/restore cleanup stay unchanged. Rank 8 ordinary field lasts 4.1s, providing 3.35s of caster freedom if remaining inside. The same native predicate drives combat and status icons. English/Spanish Archive and Journal descriptions/metrics updated. Runtime and balance acceptance pending. No merge or release authorized.

### Mage source-pass closure — 15 December 2026
Reopened the owner's saved original cross-class audit (audited main 1d2b4d61779b4257ca9269d076d4b58a0090cb28). All eight Mage slots have meaningful progression in each paid rank; existing +15%-of-rank-1 damage growth unchanged. No additional numerical buffs or nerfs selected after reviewing the final amendments. The Skill Journal now states the actual per-slot recovery contract in a dedicated localized section (the HUD already exposes it).

Executed 172 passing assertions against the actual modules retrieved at aea00bea424c2169d701bf5d0f8e848a42dfbde8: rules.js plus its Greenwood/Highlands dependencies, hero-combat.js, skill-reference.js and critical-levels.js, combat.js and boss-combat.js. Loaded the CommonJS exports in an isolated JS harness with a minimal Campaign, fixed power 100, maxHP 1000, and zero cooldown reduction. Verified all 64 slot/rank descriptions, all 56 next-rank previews (nonempty for every form), independent readiness for 3/4/8, +95% additive vulnerability, same-source refresh, independent expiration, 0.75s caster boundary/reentry and field expiry, and rank-specific cancellation/recovery of a current ranged aim with stale receipt rejection. These checks exercise actual rule/reference and selected native methods, not complete campaign casts, damage integration, keyboard/touch, boss encounters or save roundtrips. Source syntax checks passed for final Journal edits.

GitHub exact-head Actions/check-runs queries returned no runs for aea00bea. Local clone unavailable due to DNS/network restrictions in the execution environment. Do not treat this as full runtime certification. Focused native integration, browser queue, v4 save/reset and real boss burst/control acceptance remain pending, including the potential high Slow uptime and +95% burst at late ranks. The Mage numerical/design pass is complete; keep #934 draft and proceed to the remaining Ranger pass without inventing new Mage scope. No merge or publication authorized.

### Owner amendment: charged input accessibility
Owner wants a shorter deliberate hold, but rejected the initial quarter-second proposal as potentially too sensitive for clumsy players. Implementation judgment: <0.30s normal, 0.30–<0.35s ambiguous safe cancel, >=0.35s charged selection; same thresholds during cooldown. Retain the full 0.65s interruptible combat preparation. On releasing a ready charged gesture before the full preparation, retain the existing clock and encounter/target state and auto-release at completion; never start a second timer or duplicate the cast. A full hold remains supported. Pending committed release cannot be silently displaced by new input; subsequent requests enter the existing queue. Costs, cooldowns, interruption, lifecycle cleanup, all class effects and v4 save schema unchanged. English/Spanish instructions updated; live-shell and browser regressions revised to exercise slower taps, ambiguity, post-release interruption, contact loss and one-time release. Source syntax checked; actual runtime/browser execution pending. No publication or merge authorization.

### Owner amendment: availability, preparation and recovery
Owner explicitly approved shorter recovery in exchange for selective longer preparation, because earned skills should be usable in the game's real combat cadence. Candidate: non-Rogue slots 3–8 charged 14/16/15/10/18/25s (previous 20/20/18/12/25/40); normal slots 4/7/8 now 12/12/18s (previous 14/15/24). Rogue charged ultimate 24s (was 28); other Rogue recovery unchanged. Preserve cooldown training 4% per rank (20% at cap), independent/shared form classification, target caps, damage, enemy/companion clocks and v4 schema. Hero preparation only: Paladin 7/8 0.9/1.1s; Mage 0.9/1.25s; Ranger 0.85/1.1s; Rogue 7 stays 0.65s, 8 becomes 1.0s. All remaining hero and companion preparations 0.65s. Physical gesture remains >=0.35s, unchanged. The native charge receipt owns deadline and progress; interruption and feedback follow actual preparation, not the gesture. Skill Journal includes live preparation values and help/Archive wording reflects variable duration. Source syntax passed, focused regression updates added; exact-head full campaign/browser acceptance pending. Values are delegated initial tuning; test actual rotations and sustained control before release. No merge/publication authorization.

### Owner amendment: Charm before damage — 15 December 2026
Owner approved moving the existing fixed 12% automatic primary Charm roll ahead of HP loss, after native contact and positive damage eligibility. Successful conversion replaces primary damage, including a would-be killing blow; failed rolls retain ordinary damage and rewards. No extra roll for manual/charged/splash, misses, protected enemies, ineligible species or quota refusals. Preserve independent saved RNG, authenticated provenance, full-health recruitment, reserves, and no kill rewards on capture. Existing splash and critical audience semantics retained (no retroactive boon to newly Charmed ally). Party-dependent probability remains a proposal only. Native regression changes cover lethal success/failure and Ash miss; execution pending. No merge/publication authorization.

### Owner-approved hard Charm pity — 15 December 2026
Supersedes the party-count probability proposal (not implemented). Keep the 12% base chance, no skill or roster modifiers. Seven consecutive eligible failures guarantee the eighth attempt; each successful ordinary or guaranteed capture resets the hidden counter. Invalid targets, quota refusals, misses, manual/charged and splash contacts neither consume a draw nor advance pity. The existing independent RNG advances once even on the guaranteed contact. Optional v4 field `rogueCharmFailures` persists across encounters, death, travel, and save/restore; absent legacy field defaults to zero, valid integers 0–7. No schema version bump, no player-visible counter. Regression cases added for seeded eight-contact streak, successful early reset, exclusion, legacy and saved progress; execution pending. No merge/publication authorization.
