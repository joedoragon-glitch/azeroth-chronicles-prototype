# Reviewing special attack selection

The Lifebuilder is the only approved pilot. Review each additional captain or boss separately with the owner before changing its behavior. Reuse the target classification and comparison method. Design the actual weights around that encounter.

## Identify the combatant

Trace the target from acquisition through any taunt, priority turn, decoy or move-specific redirection. At selection time call `enemyTargetStrategy(target)` on the actor that the attack would aim at. An explicit playable class takes precedence over the unit's formation role. This works for a class-bearing companion without relying on local player identity. It does not implement cooperative play.

| Target | Strategy |
| --- | --- |
| Actor with a playable class | That actor's class |
| Soldier, melee pet or melee Charm | Paladin |
| Archer, ranged pet or ranged Charm | Ranger |
| Ranger Shadow Step decoy | Ranger, retaining the false position |

`companyRanged` reads the troop type assigned at Charm admission and the pet definition. A change of target warrants a fresh classification at the next selection. Keep the announced aim fixed unless that move already tracks. Do not classify a summon, self-heal or arena script as an attack on the local hero.

## Review one encounter

1. Inventory each move from its selector through resolution. Record its range, shape, warning, recovery, damage, control, block behavior and residual effects. Identify basic attacks, tactical moves, compulsory openers, summons and phase scripts outside the random pool.
2. For each class, list tactics actually available at the expected encounter level. Consider distance, healing, movement, defensive skills, interrupts and party formation. For every proposed counter identify a feasible response during its warning. Check narrow terrain, stacked hazards and sustained control separately.
3. Propose one row per strategy in the encounter's own attack order. Explain which tactic each weight addresses. Include a phase-specific row only where the encounter needs it. Decide explicitly whether repeats are safe. Avoid copying another encounter's table.
4. Filter ineligible moves before rolling once. Preserve range, suppression, mortal-target, retreat, summon and phase rules. Divide eligible weights by their sum. If nothing is eligible, use the encounter's normal fallback. Preserve the original selection behavior for every encounter outside the pilot.
5. Force consecutive rolls of each move in both phases. Check that recovery cannot indefinitely crowd out other actions. Test retargeting, blocked sight, displacement, evasion, death, surrender, retreat, save and reload. Verify the probabilities separately from combat outcomes.
6. Run paired fights with identical seeds and party composition on both revisions. Include each hero class, ordinary troops, pets and Charmed roles where accessible. Compare cast starts, completed hits, healing, lowest HP, duration, outcomes and periods without an effective response. Repeat with the full crew and earned equipment before judging difficulty. Report staged diagnostics and physical playtests separately.

## Where the selectors differ

Captains use `startCaptainAttack` in `engine.js`. A captain with `targetWeights` opts into repeated specials and replaces generic distance bonuses with its own probabilities. The Lifebuilder's three entries all use the selected actor. His alternating hero priority and Wedge opening are local rules. See [the current table](COMBAT_CONDITIONS_V09.md#lifebuilder-at-the-greenwood-wagon).

Bosses use `bossAttackWeights`, `chooseBossAttack` and `bossAttackTarget` in `boss-combat.js`. The effective target can differ by candidate. Evaluate that target inside the candidate loop if a future boss is approved. Preserve scripted overrides, target-independent actions, and Normal, Nightmare and TRUE differences. No boss currently uses the pilot table.

## Recalculate a class row after a change

For v0.9.2, prioritize a demonstrated encounter problem. A roster-wide conversion is optional. Keep existing moves and mechanics unless a functional blocker requires separate attention. Track the review in the encounter PR linked to [#982](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/982). A future session should be able to reproduce the decision from that record alone.

1. **Find the affected matchups.** Compare the last reviewed revision with current source. Match moves by name and index before using any array. A reordered move needs remapping. A changed skill, class ability, terrain, crew, warning or basic cadence warrants checking the rows whose tactical assumptions changed. Check shared changes across relevant forms, including Awakening and TRUE. Reuse a row when the same reasoning still holds.
2. **Establish the baseline.** For each actual target strategy, count eligible opportunities, selections, completions and useful effects separately. Include forced movement, delayed approaches and healing prevented where relevant. A move that never reaches a kiting Ranger cannot help by gaining weight. Investigate eligibility or reach first. A rarely chosen move that already dominates on a hit may need no increase.
3. **Choose a small adjustment.** Start with the existing row. For a first conversion use the current selector's normalized chances in a stated reference situation, recording distance, HP, previous attack and summons. Name the tactic going unanswered, the move that can answer it, the player's escape and the competing move giving up probability. A five percentage point transfer is a useful first experiment. The size is a design judgment. Keep other rows fixed unless there is a reason to change them.
4. **Recalculate.** For one changed share from A to B percent, multiply each unchanged competitor by (100 − B) / (100 − A) to preserve their relative odds. Alternatively transfer the difference directly from one named competitor if the others should stay fixed. For a removed move normalize surviving weights to 100. For a new move reserve its proposed share and distribute the remainder proportionally. If there is no surviving positive weight, design a fresh row. Round down and distribute remaining points by largest fractional remainder, breaking ties in attack order. Check nonnegative values, row length, intended zeros and a total of 100.
5. **Verify the actual draw.** Record which distance, HP, summon and repeat modifiers remain. Avoid double-counting a preference already expressed by a row. Resolve each candidate's target and eligibility, then divide its final weight by the sum of all eligible final weights. Candidates aimed at different actors can draw from different rows. Check representative states with all moves available, one missing, one remaining and none available. Count scripted actions separately.
6. **Decide.** Use the paired comparison above. Keep the change only if it improves the identified response while preserving playable counterplay. If results are inconclusive, retain the baseline and record what evidence would resolve the question. Equal class win rates are not the goal. Keep any redesign proposal separate.

### Worked example using the Lifebuilder

Against a Ranger the published dev.376 row is 45 / 20 / 35 in the order Setting Out, Double Refraction, Perfect Cleavage. Suppose a later change weakens the barricades and playtests show that repeated placements add little. With Setting Out reduced to 40, the other shares become 20 × 60 / 55 and 35 × 60 / 55. Rounded, the trial row is **40 / 22 / 38**. If Cleavage is unavailable, Setting Out has 40 / 62 ≈ 64.5% of that draw. This is an arithmetic example only. The pilot's historical crew results below predate the second barricade and independent basics. Establish a fresh baseline before drawing conclusions.

### Copy into the encounter review

Record the baseline and candidate SHAs, encounter, form, phase, move order, scripted exceptions and repeat rules. For each row use one value per move in that order. Mark unchanged rows with the reason or link to the prior decision.

| Actual target strategy | Old → trial percentages | Tactic and intended response | Player counterplay | Evidence and decision |
| --- | --- | --- | --- | --- |
| Paladin | | | | |
| Mage | | | | |
| Ranger | | | | |
| Rogue | | | | |

Include reproduction commands, seeds, level, equipment, party, terrain, sample size and observed effective chances. Link the checks and state which forms or devices remain unverified. Name the change that would warrant revisiting the decision.

## Reproduce the pilot

Run from the candidate checkout. Supply an unmodified baseline checkout as the argument for the first command.

```sh
node scripts/lifebuilder-matchups.cjs /path/to/baseline > /tmp/before.csv
node scripts/lifebuilder-matchups.cjs > /tmp/after.csv
node tests/master-mason.test.cjs
```

Join CSV rows by class and seed. Each build runs eight seeds per level 2 class with a Soldier and Archer, no movement orders and normal Skill 1 attempts every half second. The recorded HP is the rolling target at the stopping point. The cast column uses zero-based attack indices and includes interrupted starts. The default solo setup removes the crew and disables pack replacement. This isolation is specific to the Lifebuilder. Keep summoned units in any future fixture where they are part of the encounter. The test suite separately samples the selector at percentage midpoints, including simulated class-bearing allies. These runs do not estimate campaign win rates.


## Overtime comparison

Run these commands in the candidate checkout to compare the call in isolation from other balance changes.

```sh
node scripts/lifebuilder-matchups.cjs . post --no-call
node scripts/lifebuilder-matchups.cjs . post
node scripts/lifebuilder-matchups.cjs . pulled --no-call
node scripts/lifebuilder-matchups.cjs . pulled
node tests/lifebuilder-overtime.test.cjs
```

Both setups keep the five ordinary skeletons of the two nearby native packs and exclude unrelated entrants and replacements. In the pulled setup the captain starts at (3100, 1132) and retains his home anchor. This stages displacement without simulating the walk out. Both sides use the same companion cooldowns. The call counter measures completed warnings. The recruit counter measures admissions, so an ally that disengages and later answers again can count twice. A timeout means neither surrender nor hero death within 40 seconds. Results stop at the first outcome and do not establish safe passage after surrender. Test Ringleaders and replacement eligibility separately.

### dev.373 crew results with #1039

Eight level 2 runs per class per position on each side of the comparison. Each cell gives captain surrenders / player deaths / fights ongoing at 40 seconds. The baseline includes the same weighted attacks, companion changes and paving.

| Position and hero | Without Overtime | With Overtime |
| --- | --- | --- |
| Post, Mage | 4 / 0 / 4 | 3 / 0 / 5 |
| Post, Ranger | 8 / 0 / 0 | 8 / 0 / 0 |
| Post, Paladin | 0 / 8 / 0 | 0 / 8 / 0 |
| Post, Rogue | 4 / 0 / 4 | 5 / 0 / 3 |
| Pulled, Mage | 1 / 0 / 7 | 1 / 1 / 6 |
| Pulled, Ranger | 3 / 0 / 5 | 8 / 0 / 0 |
| Pulled, Paladin | 0 / 7 / 1 | 0 / 0 / 8 |
| Pulled, Rogue | 6 / 0 / 2 | 3 / 0 / 5 |

The 64 Overtime runs produced 79 completed calls at the post and 96 after displacement. The latter recruited 116 times against 54 at the post. Every fight had at least two calls. One separate displacement test requires a melee skeleton to physically reach basic attack range. The test guards against a problem observed during development when workers regrouped near their old posts.

These diagnostics use a static focus order and basic early-game skills. The combat RNG branches differently after a call. Compare outcomes by group, and avoid attributing individual wins to a single cause. Check Paladin positioning and Ranger sustain with live controls before changing damage.
