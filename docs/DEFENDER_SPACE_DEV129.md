# Defender space — dev.129

**Interior reinforcement placement · shipped in dev.393.** [#1060](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/1060) remains open for campaign playtesting across main dungeons, side interiors and Treasury rooms. Further architectural redesigns are paused. The [500-unit field counts](MONSTER_FORTS_TERRITORIAL_AUDIT.md#exterior-defenses) describe exterior coverage only. The five main dungeons start with 10, 14, 18, 26 and 32 guards respectively, plus their bosses. Reinforcements can arrive anywhere reachable in the room, at least 320 units from the hero and 180 from the boss or captain. Authored posts still determine the starting roster. Combat no longer pauses replenishment. Fully blocked waves retry after 0.25 simulation seconds. Side interiors use [dungeon waves](DECISIONS.md#unified-dungeon-lifecycle). Treasury rooms keep [captain and garrison recovery](TREASURY_DEATH_RECOVERY_DEV128.md). No new interior behavior was introduced by the field release.

The dev.129 placement details below are historical. Use the later entry staging notes at the end of this document for current checks.

## Contained repairs

- All five main dungeons arrive at `(120,140)` toward the existing receiving-room corner. Exits follow the same point. Existing six-companion staging remains acceptable; no spreading system is added.
- Abyss intake watch moves to `(360,490)` / `(530,490)`. Citadel entrance watch moves to `(330,470)` / `(530,450)`, with the nearby muster archer at `(300,560)`. Same defenders, roles, packs, fort coverage and range; the group waits farther inside its defended approach instead of acquiring the arriving party immediately.
- Lifebinder stands at `(1180,1210)`, behind the existing retreat threshold. Drowned Keeper stands at `(1175,1230)`, deeper behind the records threshold. These positions give more short movement/summon space and preserve the guarded approaches and ranged defense. They replace the shared early-development coordinate.
- Crag Tyrant stands at `(720,430)`, clear of the solid hoard, with all twelve sampled 100-unit body-clear rays. The dev.129 placement retained the then-current 700-unit clearance from the receiving point (#1053 now requires 500 units from the hero for all Treasury captains); the earlier `(670,430)` candidate failed that recovery lifecycle requirement. A mounted archer also overlapped the bedroom chest with its actual 23-unit body; its post moves from `(760,770)` to `(750,720)`.
- Mine, Abyss and Citadel boss homes remain authored where focused skill probes support them. A low count of long radial rays alone does not justify removing architecture or moving a boss toward an edge.

Positions live in rules; world owns the versioned in-place migration. Fresh and TRUE dungeon boss creation share the same home selector. Saved IDs, wounds, deaths, progression, player/companion locations and scenery remain. Active casts/movement/returns defer relocation; occupied destinations defer it as well. No stat, warning, cadence, summon-cap or fort-bonus changes.

## Discussion checklist

| Discussed issue | Status |
| --- | --- |
| Rest one of a full party, then hire a companion/pet | Native flow verified; explanatory blockers shipped dev.127. Basic Barracks expansion limits remain. |
| Regional death-loss crowns; captain announcement and separate recovery | Shipped dev.128; roaming Frontier captain drops the cache at its kill point. |
| Respawning captains for future recovery | Shipped dev.128 with native Treasury guard returns. |
| Entrances, boss homes and remaining fort geometry | Contained repairs in this batch; existing fort defenses preserved. |
| Additional Crypt/Archive/Mine fort bonuses | Undecided by owner; not implemented. |
| Unidentified captain cast behavior | Ordinary hits do not generically interrupt. Mage interrupt cancels; Silence pauses. Specific report remains unreproduced; no invented AI fix. |
| Sunrise / possible sunset flashes | Open and explicitly deferred. |

## Verification

Focused `tests/defender-space.test.cjs` passes: five receiving buffers with six companions, native defense retained, normal/TRUE signatures and summons in the three reviewed rooms, real Colossus charge along the existing haulage lane, saved active/occupied/dead migrations and actual pending TRUE creation. Crag resolves three skills in six simulated seconds. `tests/treasury-recovery.test.cjs` passes the existing regional recovery lifecycle after the final Crag placement, including later returns. This caught and corrected the too-near first candidate without changing the respawn rule.

Phone startup, actual touch exit, Keeper’s two channels and Crag’s clear skill preparation pass without JavaScript errors (`tools/visual-review/defender-space-dev129/`). Build/generated syntax and changed-source formatting pass. Existing dev.127 encounter evidence is reused; no full audit, whole-game suite or broad CI runs. Published through PR #365 / `47e0c63b0e7112e3465eeca5bb2f6d5c5287b939`; package-only run 39565062265 succeeded. Nine checked public files and `build.txt` match exactly. The same short live phone entry/touch exit/skill check passes without JavaScript errors. Normal workflow restored and temporary publisher removed. Receipt: `evidence/DEFENDER_SPACE_DEV129_PUBLICATION_20261021.json`. Owner phone play next; no automatic further work.

## #1010 • Arrival spacing after ranged automatic attacks

The dev.129 coordinates above describe that release. For the five main dungeons, four Treasuries and five occupied side interiors, the affected sentry homes now use `arrivalPosts` on entry. Allow 450 units of automatic reach, 150 of movement and room for idle wandering. Native guard order includes fallen residents and the original captain slot. The captain stays in place. Main dungeon reinforcements use the revised post coordinates too.

This changes staging only. Manual attacks, perception, formation alerts, pursuit, forts and trap behavior remain active. There is no immunity or ceasefire. Loading an ongoing v5 encounter does not run entry staging. The next entrance applies the revised posts. The original v4 Mage save was used only to reproduce the report on the historical draft. Unsettled rolling HP is left alone. Keep `tests/arrival-posts.test.cjs` and `tests/defender-space.test.cjs` together when checking future layout edits. The first includes the app's automatic attack probe, which a bare engine tick omits.

## The Crown Foundry

28 December 2026 · #1071 · #1060 · dev.398 on dev.397. The Crown Foundry / La Fundición de la Corona supersedes the November title and the 1,100-unit envelope. Keep the original side-crown-foundry ID. The regional reference is the volcanic terrain of Craters of the Moon and Newberry. The [casting shed at Saugus Iron Works](https://www.nps.gov/places/casting-shed.htm) informed the furnace mouth and paired runners. No new workers, resource, water supply or crafting system.

1. Architecture. The four-stack gate remains at (1850,2700). The adjacent orrery moves clear of the facade. At 1,600 units the divided floor has distinct receiving, hot work, finishing, guard, armory and living areas. The two freight lanes return to one door. The floor artist and movement and projectile checks share masonry spans.
2. Essential fittings. Five stationary machines have physical footprints. Seven historical pillar IDs support the floor. The three bunks and mess occupy separate chambers. Four trap indices retain their kinds. The armorer's manual is beside the bench at (835,1230). Earlier ordered v5 references expand before migration. Version 2 restores authored positions once and keeps combat, reward, surrender and Codex state.
3. Deployment. Four trios and a pair cover intake, heat, stock, guard duty and inspection. Seven melee and seven ranged residents retain Crown Triage coverage, role scaling and the original relief rules. Keep #1072's inspection escort separate.

### Second pass

Both modes passed crown-foundry and foundry-formation. Check all doors, fixtures, trap sites, posts, book, exit, repeat saves and relief. The first working layout left a near-tangent route past a stock bay. Moving the bay freed the last 637 units to the manual. Restoring old layouts now produces the same four practical lights as new visits. The 125% Pixi overview exposed repeated slivers below the parapet. Omitting the empty bottom atlas row removed them. Also reviewed Canvas and Pixi at 175% on a 932 × 430 browser viewport. Physical devices and earned campaign play remain open.

Run node scripts/foundry-pressure.cjs. A level-14 Ranger follows route waypoints for ten seconds with immunity, fixed random 0.73 and 50 ms steps. With six companions in both modes, the gate drew zero guards. The manual drew eight at peak, three distinct shooters in a one-second window and two successful support casts. The original 1,100-unit formation-only draft drew all 14 there and peaked at seven shooters on Normal and six on Nightmare. Different paths and geometry make these pressure probes, not direct difficulty ratings.

Historical failures also present before this change include Crystal Deposit storage, habitat fixture ordering, Frontier cover and banners, and Abyss watch and trap assumptions. The Foundry-specific route and field crossing checks run before the habitat comparison in dark-crown-routes.
