# Ridge Tyrant’s Treasury — Crag’s defended household

From dev.408 Bad Deal deals 100% direct damage. The 85% figures below describe the earlier playtest. Since [dev.404](COMBAT_CONDITIONS_V09.md#terrain-impact), Bad Deal adds one basic attack per 50 units of travel blocked by solid terrain. Its 85% direct damage and 3 seconds of Dizzy are unchanged. The dev.403 results below predate that rule.

## Hostile Liquidation review · dev.403

**Merged and published in #1084. Joel retained 3s Dizzy on Bad Deal.** Compare against published dev.402 (`c38678e2`). This build keeps Crag at 1,650 base HP, 37 armor, the live 2.50s shared special cooldown and the existing 55% phase acceleration. No extra defense on Bad Deal, no change to Disgorgement. The separate cooldown draft #1082 is excluded.

- Hostile Takeover keeps its 125% charge and line blocking. One stack of Weaken per landed target lasts 4s. First contact grants Crag 25% movement Haste for 3s.
- Margin Call keeps five circles but moves from 115% to 100%. Wither suppresses healing by 30% for 5s. Each distinct surviving target hit earns 3% max HP absorption up to 15% for 6s. New successful casts replace that layer.
- Bad Deal keeps 85% and the full circle. Dizzy lasts 3s before resistance. Terrain limits the 100-unit push. A shared position after a charge uses the attack bearing.
- At 55% HP, Emergency Liquidation counts living Treasury guards once, including existing reinforcement waves and previously recalled guards. Exclude pending deaths, surrendered units and summons. Each grants 3% max HP absorption, up to 15% for 10s. Compulsory Overtime engages that cohort with 6s of movement Haste and a golden pulse. No new spawn. Later returns grant nothing and inherit no Haste.
- The two ward sources are independent. At most 30% can overlap. Spend the earlier expiry first. Piercing bypasses absorption. The two timers and Haste are encounter-only. World critical levels 1–3 use the original single damage decision plus existing duration and distance curves. Neither ward cap increases. The phase itself cannot crit.

### Paired engine fights

Values are hero wins / hero deaths / unfinished at 60 seconds. All four classes and both modes. Reported arrival at the phase counts any tick with the phase flag active. These are scripted fights, without immunity or altered HP. An earned campaign, human dodging and device play remain untested.

| Setup | Mode | dev.402 | Candidate | Phase reached before → after |
| --- | --- | --- | --- | --- |
| Isolated Crag | Normal | 7 / 41 / 0 | 2 / 46 / 0 | 24 → 18 |
| Isolated Crag | Nightmare | 0 / 48 / 0 | 1 / 47 / 0 | 26 → 17 |
| Full household, stationary | Normal | 0 / 24 / 0 | 0 / 24 / 0 | 0 → 0 |
| Full household, stationary | Nightmare | 0 / 24 / 0 | 0 / 24 / 0 | 0 → 0 |
| Full household, moving | Normal | 0 / 24 / 0 | 0 / 24 / 0 | 0 → 0 |
| Full household, moving | Nightmare | 0 / 24 / 0 | 0 / 24 / 0 | 0 → 0 |
| Six companions, rotating skills | Normal | 1 / 13 / 2 | 0 / 16 / 0 | 8 → 3 |
| Six companions, rotating skills | Nightmare | 0 / 12 / 4 | 0 / 16 / 0 | 10 → 6 |

The first three setups use level 8, tier 2 gear, three companions (Rogue four) and repeated slot 1 attempts. Isolation uses 30 crowns and suppresses the original guards and roster repair. Household runs carry 500 crowns. Mobile inputs strafe during warnings and close or retreat toward class range. The final setup stages ranks, talents and six allies, rotating slots 1–5. Every setup focuses Crag at close range. Clearing archers first, consumables and manual defensive play could substantially change these results. Guarded losses predate this change.

**Bad Deal accounts for the clearest difference.** In the same 12 isolated Normal Paladin seeds, restoring just Takeover or just Margin Call left wins at 2. Restoring just Bad Deal reproduced the original 7 wins on the same seeds. Removing only its push gave 3 wins, removing only Dizzy gave 6, shortening Dizzy to 1.5s gave 5. These diagnostic overrides are absent from the game. The 1.5s variant was a diagnostic only. Applying the gameplay edits separately to #1082 at `9acb523d` yielded zero player wins in 96 isolated fights. Do not combine without review.

### Reproduction

Run the candidate script against each checkout. Pair on mode, class, seed and setup. Each line records the outcome, time, phase and special starts. The script uses separate Node processes for diagnostic overrides.

```sh
for root in ../dev402 .; do
  node scripts/crag-comparison.cjs "$root" isolated 12
  node scripts/crag-comparison.cjs "$root" household 6
  node scripts/crag-comparison.cjs "$root" mobile 6
  node scripts/crag-comparison.cjs "$root" trained 4
done
for setting in 0 1 2 no-dizzy no-push short; do
  node scripts/crag-comparison.cjs . isolated 12 "$setting" ../dev402
done
node tests/crag-liquidation.test.cjs
```

The isolated captain critical tests now read rolling target HP and use traversable charge terrain. The Weaken fixture supplies the current damage and rank dependencies and checks the current bilingual label. All four outdated test failures were reproduced on dev.402 before maintenance.

**dev.401 · Disgorgement.** When Crag engages, add 1 attack damage per full 50 crowns carried, without a ceiling or deduction. Count neither seized funds nor later changes in the wallet. Apply after encounter scaling and before aura, Weaken, skill coefficients and target mitigation. The bonus belongs to Crag alone. Healing and summons retain their existing scaling. Disengagement, departure and restore end the encounter. Sample again on the next engagement, including rematches. See `tests/crag-disgorgement.test.cjs`.

**dev.400.** The rider quarters connect to the [Mine and surface shortcuts](IRONROOT_HIGHLANDS_LAYOUT.md#colossus-mine). Crag controls the loaned cavalry and field response. His first defeat ends both even when his own household returns. Ridge retains the accounts and Garun retains the Ogre watch. The original layout below describes the earlier Treasury.

Joel requested a complete procedural interior rework on 21 October 2026, in the same Highlands update/PR #374. He identified arbitrary scattering and assets extending beyond usable space, and required obstacles that shape combat while supporting the defenders. He suggested this might become a standard for the other Treasuries. This change implements only the Highlands Treasury; future regional adaptations should be judged against the pilot after owner play.

The Treasury belongs to Ridge Tyrant’s coinage administration. Crag Tyrant, his horned humanoid disciple/captain, runs its accounts, reserve and security household. Paid Crown riders and their larger armored direwolves share lodging, tack and bedding. The wider-region tribute concealment is Crag’s precaution, while Ridge remains Master of Coin.

## Spatial and aesthetic design

Receiving and household life occupy the western wing: check-in/trophy display, a hearth and supper/game furniture, followed by Crag’s private bed and resting couch. The northeastern account room has a ledger desk and a new weighing/audit counter. The inner hall contains sealed portrait-crown storage in a new reinforced silver-coin cabinet. The southern reserve is backed by armory, rider lodging, tack and mount bedding. Three existing quest cache IDs remain distinct. Seized-crown recovery keeps its own balance and collection rule.

A double-opening counting screen divides receiving from the guarded account hall; two masonry piers and a reserve screen create corners and alternate approaches. These are real collision/line-of-fire architecture. Warm slate, rust-toned bordered woven rugs, limestone courses, staggered mortar joints and metal cap details give the rooms a deliberate material hierarchy at the default 150% camera. Furniture is placed by use and footprint rather than scattered around a central fight.

All 16 earlier `treasury-N` prop identities remain, with the former loose hoard becoming sealed coin inventory. Two new props supply actual accounting/storage detail. All prop bases pass a 45-world-unit surrounding-footprint sample within usable architecture, and all cache/exit/defender routes are connected. The doorway remains a boundary threshold. Solid hearth, counter and vault furniture supplement the structural cover; decorations do not silently expand collision.

The room floor, props and Crag remain procedural, with explicit selection over retained registered images. Original raster sources/registrations remain intact. No new generated bitmap art is introduced.

## Combat and persistence

Seven original defenders remain: Crag and six mounted Crown guards, with their IDs, species, stats, roles, rewards and ordinary fort benefits. Captain and archer placement was revised after native review to avoid overlapping their silhouettes. Two ranged posts still cover the receiving approach within their unchanged range, matching the original two-post coverage; their existing fort shooting rules preserve defender use of structural cover. The room offers multiple connected routes rather than a single weak enemy bottleneck. This preserves concrete defensive properties, not a claim that encounter difficulty can be proven identical without owner play.

Version 6 relocates surviving/dead guards and clears obsolete combat paths without healing them, preserves exact collected cache indices, paid guard deaths, recovered/lost crowns and return deadlines, and moves pending bases with their corresponding original guards. The recovery cache itself survives migration. The tested partial save preserves 735.5 seized crowns and deadline 900.25. A separate return case restores all seven original defender IDs together and keeps 91.5 recoverable crowns; an existing two-ringleader pending wave retains its 9.5-second timer and spawns successfully.

Focused checks compare fresh and dev.137 defenders against the normal old-engine restore, preserving existing normalization separately from this rework. Repeated access/reload preserves spatial composition. The six Ironroot scenarios pass with the expected Treasury version updated to 6. Five actual native 150% views include whole-room, receiving/hearth, accounts/defense, private/rider quarters and phone; repeated drawing changes no campaign state. Original dev.137 imagery and save/control fixtures provide the before state.

## Pilot standard for future work

Before adapting another Treasury, identify its inhabitant and regional economic purpose; author receiving, guarded reserves and domestic/work space around those needs. Place furniture by footprint, give structural obstacles visible material treatment, and review actual combat at 150%. Preserve its existing roster, paid progress, cache identity and return rules; check body clearance, connected routes, defender fort/crossfire, real boundaries, phone presentation and saved-state migration. Produce current procedural references and a per-design handoff. This is a possible shared quality standard, not a universal layout or an instruction to copy Crag’s household into other cultures.

Evidence: `tools/visual-review/highlands-dev138/treasury/checks.json`, `native-review.json`, exact entity states, original fixture and lossless native captures. Per-design handoff: `tools/sprites/design-handoffs/ironroot-treasury-household.json`. Publication status belongs to the dev.138 receipt.

Published in dev.138 / PR #374; exact public build/resources verified, package-only run 39655923053 succeeded. Normal workflow restored and temporary publisher removed. See [publication receipt](evidence/HIGHLANDS_DEV138_PUBLICATION_20261021.json). Owner phone play follows.
