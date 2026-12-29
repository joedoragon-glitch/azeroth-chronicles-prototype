# Reviewing special attack selection

The Lifebuilder is the reference pilot. The owner approved implementing scored selection one region at a time, captains before bosses, followed by separate TRUE and Awakening reviews. Implementation approval does not authorize merging or publishing. Keep the pilot's tested percentages. Do not redesign moves or add a personality system for this pass.

## Score existing choices

For each move in source order, rate its tactical value against the actual target. Use **1** situational, **2** limited, **3** generally useful, **4** strong counter and **5** especially effective. Score the opportunity when legal. An unavailable action has zero probability for that draw regardless of score.

| Strategy | Look for evidence of |
| --- | --- |
| Paladin | Close pressure, blocking, sustain and a packed front line |
| Mage | Burst and casting windows, ranged control and interruption |
| Ranger | Kiting, sustained fire and repositioning |
| Rogue | Evasion, burst, Charm and extra bodies |

Use these as hypotheses, not new sensing rules. No per-frame scoring. Store the four integer rows once. For a shared target and a full pool, scores 2, 5 and 3 give 20%, 50% and 30%. If the second move drops out, the others become 40% and 60%. Use exact weights in play and round only for display. Give target-independent choices a consistent score across rows. Keep scripted priorities, native conditions, phase transitions, cooldowns and attack sequences. Allow consecutive eligible rolls. Do not double-count legacy distance bonuses.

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
3. Propose one row per strategy in the encounter's own attack order. Explain which tactic each weight addresses. Include a phase-specific row only where the encounter needs it. Check repeated rolls for safety. Avoid copying another encounter's table.
4. Filter ineligible moves before rolling once. Preserve range, suppression, mortal-target, retreat, summon and phase rules. Divide eligible weights by their sum. If nothing is eligible, use the encounter's normal fallback. Preserve selection outside the current rollout.
5. Check eligible repeats and affected phase gates. Where the change touches targeting or lifecycle boundaries, test the relevant redirection, cover, retreat, save or reload behavior. Verify the probabilities separately from combat outcomes.
6. For this selection pass, use focused deterministic checks. Compare the same legal options across classes, verify an actual cast or tactical effect, exercise restrictions and record what the check cannot establish. Reserve paired full fights for a specific balance question. A change in cast share alone does not establish win rates.

## Where the selectors differ

Captains use `startCaptainAttack` in `engine.js`, with a Dreadmaw override. Check the final hero mark for circles. Alternating hero priority and Wedge are local to the [Lifebuilder](COMBAT_CONDITIONS_V09.md#lifebuilder-at-the-greenwood-wagon).

Bosses use `bossAttackWeights`, `chooseBossAttack` and `bossAttackTarget` in `boss-combat.js`, with a Cindermaw override. Check each candidate's own target. Use the actor's form, not Nightmare difficulty alone. Awakening upgrades pending TRUE dungeon bosses in Campaign.dungeonIds. The Dark Lord belongs in the TRUE review and is gone after Awakening.

## Recalculate a class row after a change

For v0.9.2, prioritize a demonstrated encounter problem. Review the agreed roster without expanding into redesigns. Keep existing moves and mechanics unless a functional blocker requires separate attention. Track the review in the encounter PR linked to [#982](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/982). A future session should be able to reproduce the decision from that record alone.

1. **Find the affected matchups.** Compare the last reviewed revision with current source. Match moves by name and index before using any array. A reordered move needs remapping. A changed skill, class ability, terrain, crew, warning or basic cadence warrants checking the rows whose tactical assumptions changed. Check shared changes across relevant forms, including Awakening and TRUE. Reuse a row when the same reasoning still holds.
2. **Establish the baseline.** For each actual target strategy, count eligible opportunities, selections, completions and useful effects separately. Include forced movement, delayed approaches and healing prevented where relevant. A move that never reaches a kiting Ranger cannot help by gaining weight. Investigate eligibility or reach first. A rarely chosen move that already dominates on a hit may need no increase.
3. **Rescore affected cells.** Name the unanswered tactic, the existing answer and the player's escape. Change the score only when supported by that matchup. Record unchanged rows and why. Treat a new move as a new column and remove deleted columns.
4. **Recalculate.** Recompute each percentage as 100 × score / sum of scores. Check source order, one entry per move, integer range 1–5 and four rows. For the grandfathered pilot only, preserve its percentage rows and adjust proportionally as illustrated below.
5. **Verify the actual draw.** Record which distance, HP, summon and repeat modifiers remain. Avoid double-counting a preference already expressed by a row. Resolve each candidate's target and eligibility, then divide its final weight by the sum of all eligible final weights. Candidates aimed at different actors can draw from different rows. Check representative states with all moves available, one missing, one remaining and none available. Count scripted actions separately.
6. **Decide.** Use the evidence above. Keep the change only if it improves the identified response while preserving playable counterplay. If results are inconclusive, retain the baseline and record what evidence would resolve the question. Equal class win rates are not the goal. Keep any redesign proposal separate.

### Worked example using the Lifebuilder

Against a Ranger the published dev.376 row is 45 / 20 / 35 in the order Setting Out, Double Refraction, Perfect Cleavage. Suppose a later change weakens the barricades and playtests show that repeated placements add little. With Setting Out reduced to 40, the other shares become 20 × 60 / 55 and 35 × 60 / 55. Rounded, the trial row is **40 / 22 / 38**. If Cleavage is unavailable, Setting Out has 40 / 62 ≈ 64.5% of that draw. This is an arithmetic example only. The pilot's historical crew results below predate the second barricade and independent basics. Establish a fresh baseline before drawing conclusions.

### Copy into the encounter review

Record the baseline and candidate SHAs, encounter, form, phase, move order, scripted exceptions and repeat rules. For each row use one value per move in that order. Mark unchanged rows with the reason or link to the prior decision.

| Actual target strategy | Old → trial scores and percentages | Tactic and intended response | Player counterplay | Evidence and decision |
| --- | --- | --- | --- | --- |
| Paladin | | | | |
| Mage | | | | |
| Ranger | | | | |
| Rogue | | | | |

Include reproduction commands, seeds, level, equipment, party, terrain, sample size and observed effective chances. Link the checks and state which forms or devices remain unverified. Name the change that would warrant revisiting the decision.

## Regional rollout

Sections below describe implemented coverage on this branch. Keep the [Lifebuilder table](COMBAT_CONDITIONS_V09.md#lifebuilder-at-the-greenwood-wagon). A regional entry covers its captain and standard bosses in either difficulty. The TRUE and Awakening sections cover the later forms. The Dark Lord has no Awakening encounter. No new persisted data.

Each line gives scores and full-pool reference shares in source order. These are conditional, not fight-wide frequencies. Zero out illegal choices, use each candidate’s actual target and retain the boss low-HP preference multiplier (2.25 where authored). Forced moves, queued follow-ups, special overrides and support calls are outside that comparison. Edit `roomCaptains[id].targetWeights` or `bossScores[form][id]` in `src/prototype/rules.js`. The older close and far lists describe moves but no longer multiply scores. Use `node tests/encounter-scores.test.cjs` with optional family IDs. The test stages an open lane at 95 or 370 units and reports legal scores and totals in Paladin, Mage, Ranger, Rogue order. Scripted conditions can narrow the pool further. Check the PR for specific limitations.

### Greenwood Vale

**Scornfang** · Selective Deconstruction / Encapsulation / Dust Entrainment / Cradle-to-Grave Tracking / Hot Zone

- paladin · 3 4 5 2 4 → 16.7% / 22.2% / 27.8% / 11.1% / 22.2%
- mage · 4 4 3 3 5 → 21.1% / 21.1% / 15.8% / 15.8% / 26.3%
- ranger · 5 4 1 5 2 → 29.4% / 23.5% / 5.9% / 29.4% / 11.8%
- rogue · 2 3 4 4 5 → 11.1% / 16.7% / 22.2% / 22.2% / 27.8%

**Thornfang** · Use-of-Force Escalation / Dynamic Entry / Tripwire / Quick Reaction Force

- paladin · 5 2 3 3 → 38.5% / 15.4% / 23.1% / 23.1%
- mage · 2 5 3 3 → 15.4% / 38.5% / 23.1% / 23.1%
- ranger · 1 5 4 3 → 7.7% / 38.5% / 30.8% / 23.1%
- rogue · 4 3 4 3 → 28.6% / 21.4% / 28.6% / 21.4%

**Lifebinder** · Excarnation / Stay Alive / Clerk of Works / Differential Settlement / Algor Mortis / Anastylosis

- paladin · 5 2 3 3 4 3 → 25.0% / 10.0% / 15.0% / 15.0% / 20.0% / 15.0%
- mage · 2 3 3 5 3 3 → 10.5% / 15.8% / 15.8% / 26.3% / 15.8% / 15.8%
- ranger · 1 5 3 4 4 3 → 5.0% / 25.0% / 15.0% / 20.0% / 20.0% / 15.0%
- rogue · 4 3 3 4 5 3 → 18.2% / 13.6% / 13.6% / 18.2% / 22.7% / 13.6%

Scornfang favors fast cone pressure against the Paladin, paired zones against casters and groups, and charge or tracking fire against a Ranger. At 370 units the cone drops out and those two gap responses account for 10/16 for Ranger versus 7/16 for Mage. Circles use the marked hero when redirected.

Thornfang keeps the frontal arc for melee and favors landing against ranged targets. At 95 units the same 20% roll selects the cone against Paladin and a leap against Ranger. The Lifebinder pushes a front line back, pressures a Mage with mana-draining ground patches, fires volleys at a Ranger and slows mobile Rogue groups. Summons and self-defense use fixed base scores and retain their gates.

### Flooded Marches

**Direjaw** · Flow Sliding / Sand Boil / Mud Pumping

- paladin · 2 5 3 → 20.0% / 50.0% / 30.0%
- mage · 3 2 4 → 33.3% / 22.2% / 44.4%
- ranger · 4 2 3 → 44.4% / 22.2% / 33.3%
- rogue · 2 4 5 → 18.2% / 36.4% / 45.5%

**Mirejaw** · Fluvial Incision / Hydraulic Jump / Inundation / Flood-Pulse Recruitment

- paladin · 5 2 3 3 → 38.5% / 15.4% / 23.1% / 23.1%
- mage · 1 3 5 3 → 8.3% / 25.0% / 41.7% / 25.0%
- ranger · 1 5 4 3 → 7.7% / 38.5% / 30.8% / 23.1%
- rogue · 4 2 5 3 → 28.6% / 14.3% / 35.7% / 21.4%

**Drowned Keeper** · Anchor swing / Water jets / Undertow / Echo call / Cooldown Sabotage

- paladin · 5 2 3 3 3 → 31.3% / 12.5% / 18.8% / 18.8% / 18.8%
- mage · 1 5 4 3 5 → 5.6% / 27.8% / 22.2% / 16.7% / 27.8%
- ranger · 1 3 5 3 2 → 7.1% / 21.4% / 35.7% / 21.4% / 14.3%
- rogue · 4 3 4 3 4 → 22.2% / 16.7% / 22.2% / 16.7% / 22.2%

Direjaw leans on the broad slowing cone against a Paladin and mud against a Rogue group. The instant charge stays below maximum weight even against a Ranger. At 370 units the cone is excluded and the charge takes 4/7 of Ranger rolls versus 3/7 of Mage rolls.

Mirejaw favors the bite that enables a death roll at close range. In the long lane a 35% draw produces a charge against Ranger and mud beds against Mage. The Keeper favors mana drain and sabotage against Mage, Undertow against Ranger and a sweep against the front line. A staged Mage sabotage added three seconds and locked itself out of the next draw. Neither creature gains an extra summon opportunity outside the existing gates.

### Ironroot Highlands

**Crag Tyrant** · Hostile Takeover / Margin Call / Bad Deal

- paladin · 2 3 5 → 20.0% / 30.0% / 50.0%
- mage · 4 5 2 → 36.4% / 45.5% / 18.2%
- ranger · 5 3 2 → 50.0% / 30.0% / 20.0%
- rogue · 2 4 5 → 18.2% / 36.4% / 45.5%

**Ridge Tyrant** · Coinage Blow / Rolling Cargo / Toll Collection / Payroll Order

- paladin · 5 3 2 3 → 38.5% / 23.1% / 15.4% / 23.1%
- mage · 2 5 4 3 → 14.3% / 35.7% / 28.6% / 21.4%
- ranger · 2 3 5 3 → 15.4% / 23.1% / 38.5% / 23.1%
- rogue · 4 4 3 3 → 28.6% / 28.6% / 21.4% / 21.4%

**Stone Colossus** · Punching Shear / Progressive Collapse / Dynamic Compaction / Pile Driving / Mass Underpinning

- paladin · 4 3 5 2 3 → 23.5% / 17.6% / 29.4% / 11.8% / 17.6%
- mage · 3 5 4 3 3 → 16.7% / 27.8% / 22.2% / 16.7% / 16.7%
- ranger · 2 4 4 5 3 → 11.1% / 22.2% / 22.2% / 27.8% / 16.7%
- rogue · 3 4 5 2 3 → 17.6% / 23.5% / 29.4% / 11.8% / 17.6%

Crag Tyrant uses the surrounding strike against melee, scattered circles against casters and a charge against kiting. At 370 units the charge draws 5/8 against Ranger and 4/9 against Mage. Ridge Tyrant splits ranged pressure between cargo for casting lanes and a charge for mobile targets. At that distance a 35% roll launched a real cargo projectile against Mage and selected the charge against Ranger.

Stone Colossus keeps a mix of exposed-core attacks and protected pressure. A close Paladin draws both shockwaves on a 55% roll, with the second still queued 0.7 seconds later. Repeated ground marks pressure Mage positioning, while the charge risks a core opening to reach Ranger.

### Ashen Frontier

**Cinder Warlord** · Inspection Cleave / Violation Marker / Compliance Charge

- paladin · 5 3 2 → 50.0% / 30.0% / 20.0%
- mage · 2 5 3 → 20.0% / 50.0% / 30.0%
- ranger · 2 3 5 → 20.0% / 30.0% / 50.0%
- rogue · 4 5 2 → 36.4% / 45.5% / 18.2%

**Ashen Warlord** · Cleaving combo / Banner Bombardment / Guard command / Pursuit charge

- paladin · 5 3 3 2 → 38.5% / 23.1% / 23.1% / 15.4%
- mage · 2 5 3 3 → 15.4% / 38.5% / 23.1% / 23.1%
- ranger · 2 3 3 5 → 15.4% / 23.1% / 23.1% / 38.5%
- rogue · 4 5 3 2 → 28.6% / 35.7% / 21.4% / 14.3%

**Abyss Dragon** · Compressor Surge / Wake Vortex / Lazy Eight / Scramble Order

- paladin · 5 4 2 3 → 35.7% / 28.6% / 14.3% / 21.4%
- mage · 4 5 3 3 → 26.7% / 33.3% / 20.0% / 20.0%
- ranger · 2 3 5 3 → 15.4% / 23.1% / 38.5% / 23.1%
- rogue · 3 5 4 3 → 20.0% / 33.3% / 26.7% / 20.0%

The Cinder Warlord favors a quick cleave at contact. At range a 40% draw gave the Mage sequential marks and the Ranger a charge. His separate Overtime recruitment is unchanged. Ashen Warlord uses broad bombardment against groups or stationary casting and pursuit against sustained fire. At 40% HP with summons cooling down, both ranged options retain their native phase bonus.

Abyss Dragon favors the frontal mana drain against a Paladin, the expanding wave against Mage or Rogue groups, and two landings to chase a Ranger. A 40% roll at 370 units produced the Mage wave and both Ranger flight paths.

### Dark Crown

**Dreadmaw** · Subsoiling / Transhumance / Ensiling / Nucleus Herd / Purse-Seine Closure / Creep Feeding / Evapotranspiration

- paladin · 3 2 5 3 5 3 3 → 12.5% / 8.3% / 20.8% / 12.5% / 20.8% / 12.5% / 12.5%
- mage · 4 4 2 3 2 3 5 → 17.4% / 17.4% / 8.7% / 13.0% / 8.7% / 13.0% / 21.7%
- ranger · 3 5 2 3 3 3 4 → 13.0% / 21.7% / 8.7% / 13.0% / 13.0% / 13.0% / 17.4%
- rogue · 3 2 4 3 5 3 5 → 12.0% / 8.0% / 16.0% / 12.0% / 20.0% / 12.0% / 20.0%

**Veyra, Ash Sentinel** · Microdermabrasion / Dress Ranks / Deep-Tissue Contouring / Fractional Resurfacing / Volumize

- paladin · 5 3 3 3 3 → 29.4% / 17.6% / 17.6% / 17.6% / 17.6%
- mage · 4 3 4 3 3 → 23.5% / 17.6% / 23.5% / 17.6% / 17.6%
- ranger · 3 3 5 3 3 → 17.6% / 17.6% / 29.4% / 17.6% / 17.6%
- rogue · 5 3 4 3 3 → 27.8% / 16.7% / 22.2% / 16.7% / 16.7%

**Cindermaw** · Cordon Sanitaire / Administrative Distraint / Parens Patriae / Index of Multiple Deprivation / Horizontal Fiscal Equalisation / Devolution of Authority / Mutual Aid Agreement

- paladin · 5 4 3 3 4 4 3 → 19.2% / 15.4% / 11.5% / 11.5% / 15.4% / 15.4% / 11.5%
- mage · 3 4 3 5 5 4 3 → 11.1% / 14.8% / 11.1% / 18.5% / 18.5% / 14.8% / 11.1%
- ranger · 2 5 3 4 3 4 3 → 8.3% / 20.8% / 12.5% / 16.7% / 12.5% / 16.7% / 12.5%
- rogue · 4 3 3 5 4 4 3 → 15.4% / 11.5% / 11.5% / 19.2% / 15.4% / 15.4% / 11.5%

**Dark Lord** · Veteran’s Repertoire / Pathfinder’s Gambit / Royal Muster / Freedom Has a Price / No More Heroes / Royal Taxation

- paladin · 5 3 3 4 4 3 → 22.7% / 13.6% / 13.6% / 18.2% / 18.2% / 13.6%
- mage · 3 4 3 5 5 3 → 13.0% / 17.4% / 13.0% / 21.7% / 21.7% / 13.0%
- ranger · 2 5 3 3 4 3 → 10.0% / 25.0% / 15.0% / 15.0% / 20.0% / 15.0%
- rogue · 4 4 3 5 3 3 → 18.2% / 18.2% / 13.6% / 22.7% / 13.6% / 13.6%

Dreadmaw keeps the herd opener and can only feed living eligible brood. Favor the vapor cone and closing ring against close formations, a rush against Ranger and steam against groups. Veyra still establishes the board first. After that the canister covers melee and the linked charge pressures movement. Formation still needs actual soldiers.

Cindermaw favors the cordon at contact, a lunge against a kiter and successive seals against groups. Equalisation reads the healthiest victim. The test uses a Mage behind a Soldier with a wounded Ash beast present. The Dark Lord favors sword beats in melee and landing strikes against Ranger. At 370 units the first Ranger landing chance is 5/11 versus 4/10 for Mage. Taxation and the 50% and 30% unlocks retain their existing mechanics.

### TRUE

**Thornfang** · Use-of-Force Escalation / Dynamic Entry / Tripwire / Quick Reaction Force

- paladin · 5 2 3 4 → 35.7% / 14.3% / 21.4% / 28.6%
- mage · 2 5 3 4 → 14.3% / 35.7% / 21.4% / 28.6%
- ranger · 1 5 4 4 → 7.1% / 35.7% / 28.6% / 28.6%
- rogue · 4 3 4 4 → 26.7% / 20.0% / 26.7% / 26.7%

**Lifebinder** · Excarnation / Stay Alive / Clerk of Works / Differential Settlement / Algor Mortis / Anastylosis

- paladin · 5 3 3 3 4 3 → 23.8% / 14.3% / 14.3% / 14.3% / 19.0% / 14.3%
- mage · 2 4 3 5 3 3 → 10.0% / 20.0% / 15.0% / 25.0% / 15.0% / 15.0%
- ranger · 1 5 3 3 4 3 → 5.3% / 26.3% / 15.8% / 15.8% / 21.1% / 15.8%
- rogue · 4 4 3 4 5 3 → 17.4% / 17.4% / 13.0% / 17.4% / 21.7% / 13.0%

**Mirejaw** · Fluvial Incision / Hydraulic Jump / Inundation / Flood-Pulse Recruitment

- paladin · 5 2 3 4 → 35.7% / 14.3% / 21.4% / 28.6%
- mage · 1 3 5 4 → 7.7% / 23.1% / 38.5% / 30.8%
- ranger · 1 5 4 4 → 7.1% / 35.7% / 28.6% / 28.6%
- rogue · 4 2 5 4 → 26.7% / 13.3% / 33.3% / 26.7%

**Drowned Keeper** · Anchor swing / Water jets / Undertow / Echo call / Cooldown Sabotage

- paladin · 5 3 3 3 4 → 27.8% / 16.7% / 16.7% / 16.7% / 22.2%
- mage · 1 5 4 3 5 → 5.6% / 27.8% / 22.2% / 16.7% / 27.8%
- ranger · 1 4 5 3 2 → 6.7% / 26.7% / 33.3% / 20.0% / 13.3%
- rogue · 4 4 4 3 4 → 21.1% / 21.1% / 21.1% / 15.8% / 21.1%

**Ridge Tyrant** · Coinage Blow / Rolling Cargo / Toll Collection / Payroll Order

- paladin · 5 3 2 4 → 35.7% / 21.4% / 14.3% / 28.6%
- mage · 2 5 4 4 → 13.3% / 33.3% / 26.7% / 26.7%
- ranger · 2 3 5 4 → 14.3% / 21.4% / 35.7% / 28.6%
- rogue · 4 4 3 4 → 26.7% / 26.7% / 20.0% / 26.7%

**Stone Colossus** · Punching Shear / Progressive Collapse / Dynamic Compaction / Pile Driving / Mass Underpinning

- paladin · 4 3 5 2 4 → 22.2% / 16.7% / 27.8% / 11.1% / 22.2%
- mage · 3 5 4 3 4 → 15.8% / 26.3% / 21.1% / 15.8% / 21.1%
- ranger · 2 4 4 5 4 → 10.5% / 21.1% / 21.1% / 26.3% / 21.1%
- rogue · 3 4 5 2 4 → 16.7% / 22.2% / 27.8% / 11.1% / 22.2%

**Ashen Warlord** · Cleaving combo / Banner Bombardment / Guard command / Pursuit charge

- paladin · 5 3 4 2 → 35.7% / 21.4% / 28.6% / 14.3%
- mage · 2 5 4 3 → 14.3% / 35.7% / 28.6% / 21.4%
- ranger · 2 3 4 5 → 14.3% / 21.4% / 28.6% / 35.7%
- rogue · 4 5 4 2 → 26.7% / 33.3% / 26.7% / 13.3%

**Abyss Dragon** · Compressor Surge / Wake Vortex / Lazy Eight / Scramble Order

- paladin · 5 4 2 4 → 33.3% / 26.7% / 13.3% / 26.7%
- mage · 5 5 3 4 → 29.4% / 29.4% / 17.6% / 23.5%
- ranger · 3 3 5 4 → 20.0% / 20.0% / 33.3% / 26.7%
- rogue · 4 5 4 4 → 23.5% / 29.4% / 23.5% / 23.5%

**Veyra, Ash Sentinel** · Microdermabrasion / Dress Ranks / Deep-Tissue Contouring / Fractional Resurfacing / Volumize

- paladin · 5 3 2 3 4 → 29.4% / 17.6% / 11.8% / 17.6% / 23.5%
- mage · 4 3 3 3 4 → 23.5% / 17.6% / 17.6% / 17.6% / 23.5%
- ranger · 3 3 5 3 4 → 16.7% / 16.7% / 27.8% / 16.7% / 22.2%
- rogue · 5 3 3 3 4 → 27.8% / 16.7% / 16.7% / 16.7% / 22.2%

**Cindermaw** · Cordon Sanitaire / Administrative Distraint / Parens Patriae / Index of Multiple Deprivation / Horizontal Fiscal Equalisation / Devolution of Authority / Mutual Aid Agreement

- paladin · 5 4 3 3 4 4 4 → 18.5% / 14.8% / 11.1% / 11.1% / 14.8% / 14.8% / 14.8%
- mage · 3 4 3 5 5 4 4 → 10.7% / 14.3% / 10.7% / 17.9% / 17.9% / 14.3% / 14.3%
- ranger · 2 5 3 4 3 4 4 → 8.0% / 20.0% / 12.0% / 16.0% / 12.0% / 16.0% / 16.0%
- rogue · 4 3 3 5 4 4 4 → 14.8% / 11.1% / 11.1% / 18.5% / 14.8% / 14.8% / 14.8%

**Dark Lord** · Veteran’s Repertoire / Pathfinder’s Gambit / Royal Muster / Freedom Has a Price / No More Heroes / Royal Taxation

- paladin · 5 3 4 4 4 3 → 21.7% / 13.0% / 17.4% / 17.4% / 17.4% / 13.0%
- mage · 3 4 4 5 5 3 → 12.5% / 16.7% / 16.7% / 20.8% / 20.8% / 12.5%
- ranger · 2 5 4 3 4 3 → 9.5% / 23.8% / 19.0% / 14.3% / 19.0% / 14.3%
- rogue · 4 4 4 5 3 3 → 17.4% / 17.4% / 17.4% / 21.7% / 13.0% / 13.0%

TRUE uses the same attack order with its own scores. Compare with the regional row above. Where the answer has not changed, keep the tactical ranking. Thornfang, Mirejaw, Ridge Tyrant and Stone Colossus give the stronger warband one additional point without increasing the cap. The Ashen Warlord and Cindermaw similarly value their eight-unit rosters. The Lifebinder instead favors the faster volley, while the Keeper's second water channel improves lane coverage. The Abyss Dragon gains a delayed patch after the cone. Veyra gives less priority to a charge that exposes her, except against a kiter.

The TRUE Dark Lord can call six guards. At full health and 370 units a 40% draw calls them against a Mage but selects a landing against a Ranger. At 30% the finisher becomes legal for both. Defeating him starts Awakening. Field TRUE actors continue to use this table during that phase.

### Awakening

**Lifebinder** · Excarnation / Stay Alive / Clerk of Works / Differential Settlement / Algor Mortis / Anastylosis

- paladin · 5 3 2 3 4 3 → 25.0% / 15.0% / 10.0% / 15.0% / 20.0% / 15.0%
- mage · 2 4 2 5 3 3 → 10.5% / 21.1% / 10.5% / 26.3% / 15.8% / 15.8%
- ranger · 1 5 2 3 4 3 → 5.6% / 27.8% / 11.1% / 16.7% / 22.2% / 16.7%
- rogue · 4 4 2 4 5 3 → 18.2% / 18.2% / 9.1% / 18.2% / 22.7% / 13.6%

**Drowned Keeper** · Anchor swing / Water jets / Undertow / Echo call / Cooldown Sabotage

- paladin · 5 3 3 2 4 → 29.4% / 17.6% / 17.6% / 11.8% / 23.5%
- mage · 1 5 4 2 5 → 5.9% / 29.4% / 23.5% / 11.8% / 29.4%
- ranger · 1 4 5 2 2 → 7.1% / 28.6% / 35.7% / 14.3% / 14.3%
- rogue · 4 4 4 2 4 → 22.2% / 22.2% / 22.2% / 11.1% / 22.2%

**Stone Colossus** · Punching Shear / Progressive Collapse / Dynamic Compaction / Pile Driving / Mass Underpinning

- paladin · 4 3 5 2 3 → 23.5% / 17.6% / 29.4% / 11.8% / 17.6%
- mage · 3 5 4 3 3 → 16.7% / 27.8% / 22.2% / 16.7% / 16.7%
- ranger · 2 4 4 5 3 → 11.1% / 22.2% / 22.2% / 27.8% / 16.7%
- rogue · 3 4 5 2 3 → 17.6% / 23.5% / 29.4% / 11.8% / 17.6%

**Abyss Dragon** · Compressor Surge / Wake Vortex / Lazy Eight / Scramble Order

- paladin · 5 4 2 3 → 35.7% / 28.6% / 14.3% / 21.4%
- mage · 5 5 3 3 → 31.3% / 31.3% / 18.8% / 18.8%
- ranger · 3 3 5 3 → 21.4% / 21.4% / 35.7% / 21.4%
- rogue · 4 5 4 3 → 25.0% / 31.3% / 25.0% / 18.8%

**Veyra, Ash Sentinel** · Microdermabrasion / Dress Ranks / Deep-Tissue Contouring / Fractional Resurfacing / Volumize

- paladin · 5 4 2 3 2 → 31.3% / 25.0% / 12.5% / 18.8% / 12.5%
- mage · 4 4 3 3 2 → 25.0% / 25.0% / 18.8% / 18.8% / 12.5%
- ranger · 3 4 5 3 2 → 17.6% / 23.5% / 29.4% / 17.6% / 11.8%
- rogue · 5 4 3 3 2 → 29.4% / 23.5% / 17.6% / 17.6% / 11.8%

Awakening uses the TRUE attack kit with returning, level-scaled dungeon guards. Give replenishment less weight than in an early TRUE encounter, leaving more opportunities to use the existing attacks. This is a static decision even after guards die. It adds no new population scan. Keep the Lifebinder's faster volley and Keeper's extra channel. The Stone Colossus retains core openings, and the Dragon retains its delayed flame. Veyra favors issuing orders when a soldier can actually receive them.

At 370 units against Ranger, a 28.5% draw gave an early TRUE Lifebinder attendants and the Awakened Lifebinder a staggered volley. Veyra's formation weight went from zero without soldiers to four with an eligible guard. This tests timing of the opportunity, not an increase in damage or a prediction of difficulty.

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
