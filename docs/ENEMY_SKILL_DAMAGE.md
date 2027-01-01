# Enemy skill damage · dev.431 review

Compared with [#1121 at e33e396](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/e33e3966ec0de122ea4dc979661ef0d53b83ce95). These are calculated raw damage values before armor, criticals and other modifiers. They are not measured player HP losses. The engine uses full precision.

**Damage per target = attack power × (1 + committed seconds / baseline basic interval).** Committed seconds count preparation, active execution and recovery once. One extra basic belongs to the entire cast. Theoretical cost applies even when basics continue. Baseline melee takes 0.75 s and ranged takes 1.15 s. The warning cap is 1.25 s. Standard bosses use one quarter of the configured recovery. Temporary effects, phase speed bonuses, rematch scaling and idle cooldowns do not change the percentage.

- Count sequential contacts, including follow-up warnings. Split evenly. Misses do not transfer damage to later hits. A volley uses the longer of its firing span and recovery where they overlap.
- Full damage applies independently to each target. Simultaneous overlapping pads share a contact per target per wave. Crowd control has no damage discount.
- A persistent attack splits each share equally between the impact and all lingering ticks. Floor and vapor share the lingering half. Lifetime adds no cast time. A moving persistent ring reserves half for its blast.
- Charges and leaps use a fixed full route at baseline speed, including bends. A short leap pays the same damage as a long one. The Citadel pattern uses five legs and the repeating board uses one premium per eight-beat cycle. Conditional retaliation and delegation use their maximum scheduled contacts.
- Utility and pure summons deal zero direct damage. Spawned units retain their own attacks. Unrelated player skills, companion skills and pet attacks are outside this calculation.

**dev.470 amendment.** Night spawns and skill damage share a combat role. Lantern Wraiths and their Ringleaders fire spectral bolts. Soul Drain uses 1 + (0.85 + 0.55) / 1.15 = 221.74% per target, down from 286.67%. Charmed Wraiths inherit the coefficient while retaining their own reach, timing and siphon. Ash Stalkers keep the 0.75-second melee baseline. See `tests/night-role-damage.test.cjs` for campaign, Continue and arena checks.

## Bosses and captains

Each row gives one contact. Multiply by the count for that component’s scheduled value if all contacts land. Counts are opportunities, not guaranteed hits. Alternative phases replace their standard rows. Normal base power is shown in parentheses. TRUE uses 1.25× power with separate rows where the sequence changes.

| Attacker (power) | Skill or component | Count | Old | New | Old raw | New raw |
|---|---|---:|---:|---:|---:|---:|
| Thornfang (15) | Use-of-Force Escalation | 1 | 175% | 233.33% | 26.25 | 35 |
| Thornfang (15) | Dynamic Entry | 1 | 150% | 530% | 22.5 | 79.5 |
| Thornfang (15) | Tripwire | 1 | 100% | 293.33% | 15 | 44 |
| Thornfang (15) | Quick Reaction Force | 1 | 0% | 0% | 0 | 0 |
| Lifebinder (16) | Excarnation | 1 | 100% | 266.67% | 16 | 42.67 |
| Lifebinder (16) | Stay Alive | 3 | 100% | 135.56% | 16 | 21.69 |
| Lifebinder (20) | Stay Alive · TRUE | 3 | 100% | 111.56% | 20 | 22.31 |
| Lifebinder (16) | Clerk of Works | 1 | 0% | 0% | 0 | 0 |
| Lifebinder (16) | Differential Settlement · impact | 2 | 100% | 106.67% | 16 | 17.07 |
| Lifebinder (16) | Differential Settlement · floor tick | 8 | 25% | 26.67% | 4 | 4.27 |
| Lifebinder (16) | Algor Mortis | 1 | 0% | 0% | 0 | 0 |
| Lifebinder (16) | Anastylosis | 1 | 0% | 0% | 0 | 0 |
| Mirejaw (24) | Fluvial Incision | 1 | 100% | 253.33% | 24 | 60.8 |
| Mirejaw (24) | Vortex Shedding · grabbed target instead of bite, armor applied once | 3 | 33.33% | 140% | 8 | 33.6 |
| Mirejaw (24) | Hydraulic Jump | 1 | 140% | 530% | 33.6 | 127.2 |
| Mirejaw (24) | Inundation · impact | 1 | 100% | 156.67% | 24 | 37.6 |
| Mirejaw (24) | Inundation · floor tick | 4 | 25% | 39.17% | 6 | 9.4 |
| Mirejaw (24) | Flood-Pulse Recruitment | 1 | 0% | 0% | 0 | 0 |
| Drowned Keeper (28) | Anchor swing | 1 | 100% | 280% | 28 | 78.4 |
| Drowned Keeper (28) | Water jets | 1 | 100% | 316.67% | 28 | 88.67 |
| Drowned Keeper (35) | Water jets · TRUE | 2 | 100% | 241.67% | 35 | 84.58 |
| Drowned Keeper (28) | Undertow · impact | 1 | 100% | 158.33% | 28 | 44.33 |
| Drowned Keeper (28) | Undertow · floor tick | 4 | 25% | 39.58% | 7 | 11.08 |
| Drowned Keeper (28) | Echo call | 1 | 0% | 0% | 0 | 0 |
| Drowned Keeper (28) | Cooldown Sabotage | 1 | 0% | 0% | 0 | 0 |
| Ridge Tyrant (36) | Coinage Blow | 1 | 100% | 266.67% | 36 | 96 |
| Ridge Tyrant (36) | Rolling Cargo | 1 | 140% | 316.67% | 50.4 | 114 |
| Ridge Tyrant (36) | Toll Collection | 1 | 140% | 546.67% | 50.4 | 196.8 |
| Ridge Tyrant (36) | Payroll Order | 1 | 0% | 0% | 0 | 0 |
| Stone Colossus (42) | Punching Shear | 1 | 140% | 350% | 58.8 | 147 |
| Stone Colossus (42) | Progressive Collapse | 3 | 140% | 216.67% | 58.8 | 91 |
| Stone Colossus (42) | Dynamic Compaction | 2 | 100% | 206.67% | 42 | 86.8 |
| Stone Colossus (42) | Pile Driving | 1 | 140% | 580% | 58.8 | 243.6 |
| Stone Colossus (42) | Mass Underpinning | 1 | 0% | 0% | 0 | 0 |
| Ashen Warlord (48) | Cleaving combo | 2 | 100% | 208.33% | 48 | 100 |
| Ashen Warlord (48) | Banner Bombardment | 1 | 100% | 316.67% | 48 | 152 |
| Ashen Warlord (48) | Guard command | 1 | 0% | 0% | 0 | 0 |
| Ashen Warlord (48) | Pursuit charge | 1 | 140% | 563.33% | 67.2 | 270.4 |
| Abyss Dragon (54) | Compressor Surge | 1 | 100% | 316.67% | 54 | 171 |
| Abyss Dragon (67.5) | Compressor Surge · TRUE | 1 | 100% | 241.67% | 67.5 | 163.13 |
| Abyss Dragon (67.5) | Compressor Surge · TRUE delayed impact | 1 | 100% | 120.83% | 67.5 | 81.56 |
| Abyss Dragon (67.5) | Compressor Surge · TRUE floor tick | 4 | 25% | 30.21% | 16.88 | 20.39 |
| Abyss Dragon (54) | Wake Vortex | 1 | 100% | 320% | 54 | 172.8 |
| Abyss Dragon (54) | Lazy Eight | 2 | 140% | 499.5% | 75.6 | 269.73 |
| Abyss Dragon (54) | Scramble Order | 1 | 0% | 0% | 0 | 0 |
| Veyra (62) | Microdermabrasion | 9 | 11.11% | 40.74% | 6.89 | 25.26 |
| Veyra (62) | Dress Ranks | 1 | 0% | 0% | 0 | 0 |
| Veyra (62) | Deep-Tissue Contouring | 5 | 100% | 123.33% | 62 | 76.47 |
| Veyra (62) | Fractional Resurfacing | 8 | 100% | 239.17% | 62 | 148.28 |
| Veyra (62) | Volumize | 1 | 0% | 0% | 0 | 0 |
| Cindermaw (58) | Cordon Sanitaire · ring tick | 8 | 60% | 19.17% | 34.8 | 11.12 |
| Cindermaw (58) | Cordon Sanitaire · blast | 1 | 135% | 153.33% | 78.3 | 88.93 |
| Cindermaw (58) | Administrative Distraint | 1 | 120% | 692.63% | 69.6 | 401.73 |
| Cindermaw (58) | Parens Patriae · counter | 4 | 20% | 64.17% | 11.6 | 37.22 |
| Cindermaw (58) | Index of Multiple Deprivation | 7 | 70% | 123.33% | 40.6 | 71.53 |
| Cindermaw (58) | Horizontal Fiscal Equalisation | 1 | 115% | 305% | 66.7 | 176.9 |
| Cindermaw (58) | Devolution of Authority · rush | 4 | 80% | 289.89% | 46.4 | 168.14 |
| Cindermaw (58) | Devolution of Authority · finisher | 1 | 170% | 289.89% | 98.6 | 168.14 |
| Cindermaw (58) | Mutual Aid Agreement | 1 | 0% | 0% | 0 | 0 |
| Dark Lord (70) | Veteran’s Repertoire · 1 | 1 | 85% | 182.06% | 59.5 | 127.44 |
| Dark Lord (70) | Veteran’s Repertoire · 2 | 1 | 85% | 182.06% | 59.5 | 127.44 |
| Dark Lord (70) | Veteran’s Repertoire · 3 | 1 | 130% | 182.06% | 91 | 127.44 |
| Dark Lord (70) | Pathfinder’s Gambit · 1 | 1 | 55% | 276.09% | 38.5 | 193.26 |
| Dark Lord (70) | Pathfinder’s Gambit · 2 | 1 | 65% | 276.09% | 45.5 | 193.26 |
| Dark Lord (70) | Pathfinder’s Gambit · 3 | 1 | 140% | 276.09% | 98 | 193.26 |
| Dark Lord (70) | Royal Muster | 1 | 0% | 0% | 0 | 0 |
| Dark Lord (70) | Freedom Has a Price · ≤50% HP | 3 | 110% | 222.22% | 77 | 155.56 |
| Dark Lord (70) | Freedom Has a Price · >50% HP | 1 | 110% | 333.33% | 77 | 233.33 |
| Dark Lord (70) | No More Heroes | 1 | 150% | 533.33% | 105 | 373.33 |
| Dark Lord (70) | Royal Taxation | 1 | 0% | 0% | 0 | 0 |
| Lifebuilder (10) | Setting Out | 1 | 160% | 426.67% | 16 | 42.67 |
| Lifebuilder (10) | Double Refraction | 1 | 110% | 400% | 11 | 40 |
| Lifebuilder (10) | Perfect Cleavage | 1 | 210% | 446.67% | 21 | 44.67 |
| Scornfang (12) | Selective Deconstruction | 1 | 115% | 408.12% | 13.8 | 48.97 |
| Scornfang (12) | Encapsulation · impact | 1 | 110% | 150% | 13.2 | 18 |
| Scornfang (12) | Encapsulation · floor tick | 4 | 25% | 37.5% | 3 | 4.5 |
| Scornfang (12) | Dust Entrainment | 1 | 125% | 243.48% | 15 | 29.22 |
| Scornfang (12) | Cradle-to-Grave Tracking | 4 | 45% | 100% | 5.4 | 12 |
| Scornfang (12) | Hot Zone · impact | 2 | 100% | 83.7% | 12 | 10.04 |
| Scornfang (12) | Hot Zone · floor tick | 8 | 25% | 20.92% | 3 | 2.51 |
| Direjaw (28) | Flow Sliding | 1 | 120% | 396.23% | 33.6 | 110.94 |
| Direjaw (28) | Sand Boil | 1 | 125% | 278.26% | 35 | 77.91 |
| Direjaw (28) | Mud Pumping · impact | 1 | 110% | 150% | 30.8 | 42 |
| Direjaw (28) | Mud Pumping · floor tick | 4 | 25% | 37.5% | 7 | 10.5 |
| Crag Tyrant (47) | Hostile Takeover | 1 | 125% | 583.56% | 58.75 | 274.27 |
| Crag Tyrant (47) | Margin Call | 1 | 100% | 393.33% | 47 | 184.87 |
| Crag Tyrant (47) | Bad Deal | 1 | 100% | 340% | 47 | 159.8 |
| Dreadmaw (102) | Subsoiling | 2 | 150% | 176.09% | 153 | 179.61 |
| Dreadmaw (102) | Transhumance | 2 | 150% | 232.61% | 153 | 237.26 |
| Dreadmaw (102) | Ensiling · impact | 1 | 125% | 136.96% | 127.5 | 139.7 |
| Dreadmaw (102) | Ensiling · floor tick | 4 | 25% | 17.12% | 25.5 | 17.46 |
| Dreadmaw (102) | Ensiling · vapor tick | 4 | 15% | 17.12% | 15.3 | 17.46 |
| Dreadmaw (102) | Nucleus Herd | 1 | 0% | 0% | 0 | 0 |
| Dreadmaw (102) | Purse-Seine Closure · ring tick | 8 | 30% | 18.21% | 30.6 | 18.57 |
| Dreadmaw (102) | Purse-Seine Closure · blast | 1 | 200% | 145.65% | 204 | 148.57 |
| Dreadmaw (102) | Creep Feeding | 1 | 0% | 0% | 0 | 0 |
| Dreadmaw (102) | Evapotranspiration · impact | 3 | 125% | 71.74% | 127.5 | 73.17 |
| Dreadmaw (102) | Evapotranspiration · floor tick | 12 | 25% | 8.97% | 25.5 | 9.15 |
| Dreadmaw (102) | Evapotranspiration · vapor tick | 12 | 12% | 8.97% | 12.24 | 9.15 |
| Cinder Warlord (62) | Inspection Cleave | 1 | 100% | 346.67% | 62 | 214.93 |
| Cinder Warlord (62) | Violation Marker | 2 | 100% | 248.53% | 62 | 154.09 |
| Cinder Warlord (62) | Compliance Charge | 1 | 120% | 587.11% | 74.4 | 364.01 |

## Rogue, signature, shared and fallback damage

**dev.448 amendment.** Disengaging Shot, Retreating Axe and Covering Stone now withdraw immediately. Removing the 0.75-second warning leaves the 0.8-second recovery and the 1.15-second ranged interval. The shared multiplier is 1 + 0.8 / 1.15 = 169.57%, previously 234.78%. Guardian Covering Withdrawal remains a self-ward with zero damage.

One percentage point corresponds to one raw point at 100 attack power. Multiply each percentage by the actual user’s power. Shared names use the same rate even when the user’s cooldown or attack differs. Control-only profiles remain at zero.

| Move | Old | New |
|---|---:|---:|
| Bone Hook | 100% | 306.67% |
| Disengaging Shot | 90% | 169.57% |
| Battle Shove | 70% | 306.67% |
| Rockside Slam | 150% | 306.67% |
| Retreating Bog Spit | 65% | 234.78% |
| Reed Spit Screen | 70% | 234.78% |
| Cinder Spit Screen | 100% | 234.78% |
| Retreating Axe | 110% | 169.57% |
| Covering Stone | 120% | 169.57% |
| Alpha Crossbite | 150% | 393.33% |
| Ossuary Rattle | 90% | 406.67% |
| Nightclaw Reversal | 140% | 386.67% |
| Reedquake Kick | 150% | 406.67% |
| Bow Captain Shoulder Break | 110% | 386.67% |
| Shieldwall Counterturn | 125% | 406.67% |
| Ashmane Backlash | 140% | 406.67% |
| Warband Shoulder Drive | 135% | 406.67% |
| Boulderhand Sweep | 175% | 406.67% |
| Bone Archer Pinning Volley | 110% | 300% |
| Broodspit Barrage | 90% | 300% |
| Veteran Archer Denial Shot | 125% | 300% |
| Crown Volley Screen | 100% | 300% |
| Axe Thrower Crossfire | 140% | 300% |
| Stone Thrower Denial | 150% | 300% |
| Crown Direwolf Archer Dash | 100% | 266.09% |
| Crown Direwolf Lance Dash | 175% | 354.67% |
| Wedge | 120% | 333.33% |
| Disarticulation | 150% | 266.67% |
| Drowned Keeper’s Undertow | 100% | 266.67% |
| Garun’s Lateral Load Transfer | 175% | 293.33% |
| Abyss Dragon’s High Yo-Yo | 150% | 548.96% |
| Ash Sentinel’s Reversal | 140% | 266.67% |
| Cindermaw’s Ember Hook | 125% | 266.67% |
| Rotational Slump | 100% | 301.67% |
| Garun’s Passive Earth Pressure | 160% | 301.67% |
| Abyss Dragon’s Wingover | 175% | 381.67% |
| Dust Entrainment | 125% | 243.48% |
| Sand Boil | 125% | 278.26% |
| Mud Pumping | 110% | 150% |
| Bad Deal | 100% | 340% |
| Soul Drain | 110% | 221.74% |
| Territorial Shove | 75% | 306.67% |
| Captain Reversal | 120% | 333.33% |
| Battlefield Reversal | 130% | 306.67% |
| TRUE Countermaneuver | 130% | 306.67% |
| Shadow Pounce (hostile) | 160% | 376.19% |

## Charmed heritage and night skills

Native Rogue and signature attacks use the shared profiles above. Inherited attacks copy their source’s corresponding contact. A companion with no floor effect gains no new floor.

| Species | Move | Old | New |
|---|---|---:|---:|
| goblin | Dust Entrainment | 125% | 243.48% |
| skeleton | Disarticulation | 150% | 266.67% |
| mireling | Hydraulic Jump | 140% | 530% |
| reedbeast | Mud Pumping | 110% | 150% |
| wolf | Crowd Dispersal | 0% | 0% |
| ogre | Lateral Load Transfer | 175% | 293.33% |
| orc | Flank Command | 0% | 0% |
| archer | Bad Deal | 100% | 340% |
| ashbeast | Broodscreen Roar | 0% | 0% |
| crownguard | Reversal | 140% | 266.67% |
| wraith | Pressure Grouting | 0% | 0% |
| stalker | Flank Command | 0% | 0% |
| wraith | Soul Drain | 110% | 221.74% |
| stalker | Shadow Pounce | 85% | 376.19% |
