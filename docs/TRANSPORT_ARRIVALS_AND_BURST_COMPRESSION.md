> **Reference boundary — 19 October 2026:** Design/ownership rules below remain reference material where consistent with current source and later director decisions. Version numbers, asset counts, historical verification and next-stage instructions describe their own checkpoints. Development is paused; use [current state](DEVELOPMENT_STATE.md) and [the documentation index](DOCUMENTATION_INDEX.md) before any new work.

# Regional transport landings and burst-compression implementation (v0.8.105)

## Scope and ownership

This feature is deliberately separate from ordinary-monster fort placement and the concurrent world-proportion and rogue-signature PRs. No fort coordinates, structure scales, authored boss summons, encounter populations, rewards, or player upgrade rules are changed.

## Regional arrival behavior

Travel destinations are resolved to the physical transport object used for that connection, not the major-town center. The legacy Marches–Highlands ferry still uses its authored Reedport and Stonecross dock arrivals. The inbound caravan stops behind Emberwatch. The civilian dragon departs for Dark Crown from (2010, 2240) across the southern bridge. Both return options from Dark Crown land at (2105, 2265). Crown's Frontier return platform is still a distinct regional hub vehicle.

The adjacent-region travel and Crown quick-travel systems share the same destination landing mapping. Arrival uses `safe()` before placing the hero and companions; failed paid travel still rolls back its fare and state. Transport NPC IDs and existing travel ticket semantics stay compatible.

A one-time per-zone migration establishes a clearance buffer for ordinary hostile spawn homes around arrival vehicles without changing the number, species, health, rewards, or difficulty of enemies. Entrances, Crown hubs and ferry staging remain intact. The original first-game town start is deliberately unchanged. Continue evaluating placement visually during the separate map/fort audit; these landings are not a mandate to move forts.

## Burst damage compression

The shared `damage()` resolver applies this system to combined hero and companion offense after established target-specific defenses and any temporary rogue retreat modifier. There is **one rolling two-second raw-damage budget per enemy**; skills or individual attackers do not receive independent budgets. Windows reset at death, disengagement, zone travel and player death and are intentionally absent from save files.

Compression is a soft knee, **not a hard cap**. Let `H` be the enemy's maximum HP, `k` the tier knee fraction, `t` the tier tail fraction, and `r` the accumulated raw eligible incoming damage in the window. Define `K=H*k`, `T=H*t`, and:

- `F(r)=r` when `r<=K`
- `F(r)=K+T*ln(1+(r-K)/T)` above `K`

Each hit receives `F(r_before+hit)-F(r_before)`. Thus small/opening strikes remain full strength; additional damage is always positive with progressively smaller marginal gain above the knee. The authored boss exposed-opening state multiplies both knee and tail by 1.6; no boss rotation or opening timer is changed.

| Tier | Knee / max HP | Tail / max HP |
| --- | ---: | ---: |
| Ordinary | 1.35 | 1.75 |
| Guardian | 0.95 | 1.25 |
| Ringleader | 0.70 | 0.95 |
| Captain | 0.50 | 0.75 |
| Normal boss | 0.36 | 0.55 |
| TRUE boss | 0.29 | 0.48 |

The existing rogue thinking/travel/escape damage reduction remains an independent, temporary 50% modifier. Burst compression does not modify enemy attacks, AI eligibility, summon counts, boss ranges, telegraphs, aggro rules, or spell costs.

## Regression audit targets

`tests/transport-arrivals.test.cjs`: every adjacent crossing in both directions, discovered Crown hub returns, transport adjacency, walkable access, path into town, hostile clearance, fares and migrated saves.

`tests/burst-compression.test.cjs`: tier ordering, positive uncapped marginal damage, threshold behavior, window expiry, boss openings, shared production damage resolver, per-enemy cleanup, zone transitions and absence from saves. Existing rogue regressions check independence of tactical decisions from burst activation.

The full CI/device matrix remains the release gate. Tests and runtime behavior should be reviewed again after future map relocation or full animation/sprite passes.

## v0.8.108 — Current stronger compression by inherited enemy roles

After the initial v0.8.105 values shown above, the user requested stronger compression throughout the roster, followed by a **specific redistribution** of the already-strengthened curves. The current table below includes the later 20 October ringleader/captain parity decision, overriding the historical initial calibration above.

| Enemy tier | Knee fraction of max HP | Logarithmic tail fraction | Source of stronger tuning |
| --- | ---: | ---: | --- |
| Ordinary | 0.675 | 0.875 | Original ordinary curve, both parameters halved |
| Guardian | 0.475 | 0.625 | Original guardian curve, both parameters halved |
| Ringleader | 0.145 | 0.240 | Current captain curve, per 20 October direction |
| Captain | 0.145 | 0.240 | Previously strengthened TRUE-boss curve |
| Normal boss | 0.180 | 0.275 | Previously strengthened normal-boss curve |
| TRUE boss | 0.180 | 0.275 | Exactly the normal-boss curve |

*Captains and ringleaders deliberately share the strongest compression*, even stronger than TRUE bosses. TRUE bosses still differ through HP, summons, phases and attacks; only the burst defense is identical to normal bosses. The two-second rolling window, exposed-opening multiplier (1.6), shared hero/companion damage path, and no-hard-cap rule are unchanged. No companion targeting, boss abilities, encounter counts or world layouts are modified.

## Outbound geography restoration · 9 October 2026

Historical coordinates below predate Frontier revision 13. Use the current destinations above.

After player review, the v0.8.105 move of three **outbound** travel NPCs into settlement approaches was identified as a regression. Their original authored destinations are Greenwood merchant wagon (2450, 650), Ironroot outbound pack caravan (3100, 500) and Ashen Frontier civilian outbound dragon roost (3100, 500). Keep the Marches ferry at its harbor. The incoming transport from a previous region and its **arrival** point behind Reedport/Emberwatch or at Stonecross ferry remain separate from an outbound departure. Transport IDs, fares, Crown links and safe landings are retained.

This correction restores the outer-area roads and regenerates existing authored region-specific roadside and wilderness dressing on saved games. It does not invent new transport systems, modify boss/monster content or reset progression. The one-time environment/road migrations are scoped to the three previously relocated departures. Earlier source PR #147 remains available as a historical explanation, not a mandate to keep an unintended placement.

### Historical dragon and Raider separation before #1068

The restored Frontier dragon departure at (3100, 500) and the newer ordinary Raider drill redoubt now occupy separate nearby locations; the redoubt shifts south to (3050, 950) with a v7 old-save migration. The original dragon NPC must not be relocated to town again to solve this spatial conflict. This retains the Crown-to-Frontier arrival breathing room and existing Raider population and death states.
