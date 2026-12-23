# Hero balance, Part Two

Joel authorized a separate draft on 19 December 2026. This updates the earlier instruction to defer opening Part Two. The [Part One handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) and [#934](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/934) still govern Part One. The original Part Two comparison base was 011d022c. Part One has since landed. Preserve its approved behavior. No merge or publication authorization for #957.


## 22 December 2026 — integration handoff

Part Two shipped independently through #957 after #965. Keep public Developer Mode and independent saves. #975 is canceled. [Current decisions](DECISIONS.md) supersede the earlier projectile and Slow rules. Earth Surge and Arcane Compression never apply Dizzy. Preserve Waterball's per-hit Dizzy and the three uncapped Wither skills. Keep the shared rolling HP, healing, control, queue and v4 save behavior. See [Part Three](HERO_SKILLS_PART_THREE_20261219.md) for Ranger and leave Rogue for Part Four.

## Mage Skill 3 decision · 19 December 2026

The Mage and all companions in the field share a single 0.75-second Silence window from release. Leaving ends exposure. Reentry only uses the remaining window. A new arrival after recovery is unaffected. Enemies stay affected inside for the full field lifetime. While silenced, both sides defer unfinished special preparations and cannot start new specials or heals. A companion resumes the same charge with the remaining time and target, subject to ordinary interruption, survival, target and lifecycle checks. Basic attacks remain available to actors free to act. Preserve existing cooldown recovery, ongoing healing, launched projectiles and Spell Interrupt eligibility.

This supersedes the older caster-only exception in the Part One notes for #957.

## Mage Skill 4 · 19 December 2026

Joel reaffirmed additive vulnerability as an intentional party reward. At rank 8, Arcane Fracture adds 25.5%, Arcane Rupture 30.5% and Arcane Cataclysm 39% to damage taken by the same affected enemy. Preserve the 95% overlap, independent durations and form cooldowns. The payoff must last long enough for follow-up attacks. Apply each effect after its own successful hit. No numerical change requested.

Reserve the deeper Mage redesign for after the other classes and enemy balance, informed by personal play beyond Greenwood. It will likely fall after v0.9.2 and is not a release gate. Her intended identity is ingenuity through spells that solve actual encounter problems. See [earlier playthrough decision](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/778) and [#303](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/303). The specific Skill 5 change below is authorized. No general redesign or enemy changes.

Controlled keyboard checks on `0f2cf3c3` used the production shell with a simulated clock and 20 ms frames. With rank 8 skills, an engaged Ashen Warlord at 300 units, Soldier and Archer, use a 400 ms hold on Skill 4, a 100 ms tap on 4, then a 400 ms hold on 8. Allow full 0.65 s and 1.25 s preparation plus 0.4 or 0.8 s between actions. First overlap lasted about 3.9 or 3.8 s respectively. In the latter case the Mage, Archer and Soldier all dealt damage during it. Cataclysm itself benefits from the earlier 56% if both landed. The full benefit starts afterward. With a durable target and no timer resets, repeating inputs 30 s later yielded about 4.1 and 3.7 s respectively. At 26.5 s spacing with 0.4 s gaps, Cataclysm was still cooling during setup and the second overlap fell to 2.66 s. Movement can prevent the combo entirely. Base cooldowns are 16/12/25 s in this order. This is a conditional burst. Fixtures set ranks, party, health and encounter state and extended target HP for repeat runs. Physical input, earned builds and campaign-wide reliability remain unverified.

## Mage Skill 5 · Implosion and Force Wave · 19 December 2026 (#957)

Joel chose Implosion for the tap. Damage first, then pull surviving enemies hit toward the selected enemy's original position. Keep Concussion. Charged Force Wave still pushes away from the Mage. Both radii grow from 370 to 440 by 10 per upgrade.

Trial tuning for review retains 480 casting range and caps of six and eight respectively. Pull 85% of the gap, stopping at least 24 units from the center. Critical distance can tighten the group. Honor normal blocks, terrain, leashes and control resistance. No extra enemy-on-enemy damage. Joel approved independent recovery. Implosion takes 9 seconds and Force Wave takes 15 seconds before reductions.

Focused dev.311 evidence. The native open-lane check isolates geometry from blocks. All six targets fit Arcane Rupture at ranks 1 and 8. A separate timed production shell check used six durable goblins, a locked target, Soldier and Archer, 20 ms frames and Skill Block seed 12345. Tap I for 100 ms, pause 400 or 800 ms, hold U for 400 ms and allow preparation to finish. Five were concussed and four received Rupture vulnerability. By 1.16 s after the tap both ranks still held the five, by 1.56 s only rank 8 did. Physical controls and campaign encounters remain unverified.

Keep the selected-target comparison at the end of this current Mage pass.

## Mage Skill 6 · 19 December 2026 · dev.314 trial

The new direction supersedes retaining the two slowing projectiles for Part Two only. Earth Surge replaces Magic Shot. Arcane Compression replaces Focused Beam. Leave #934 intact. Keep separate 3s and 7s base cooldowns and the offensive role of both forms. Names are working titles.

- Earth Surge (tap). Ride moving earth to a selected enemy. Hit the primary once. Joel approved full damage (300% Power + 20 before rank scaling) for each enemy in the cone, with no falloff or duplicate primary hit. At impact, project earth from that enemy along the direction of travel in a short 90° cone (45° to either side), with a fixed 120-unit radius matching Paladin basic melee reach. Only tightly grouped enemies behind the target should be caught. No sweep along the dash or propagation from secondary hits. This replaces the earlier 250-unit proposal. Successful hits on the primary and cone victims interrupt eligible attacks still in preparation and apply one 10% Weaken stack each for 3s plus 0.5s per upgrade (6.5s at rank 8). No Fracture, Concussion, suppression, immunity or extra protection. The Mage must risk retaliation.
- Approved initial Haste tuning. On successful impact grant the Mage 25% movement speed for 2s plus 0.2s per upgrade (3.4s at rank 8). Refresh duration without adding speed. Start on impact so travel consumes none of the benefit. Revisit after play. Earth Surge keeps its 3s cooldown (2.4s with maximum reduction).
- Arcane Compression (charged). Concentrated damage at close range with Wither and healing suppression. Joel confirmed retaining Focused Beam’s direct hit of 500% Power before the existing rank scaling. The proposed increase to 800% was declined. Finish skill mechanics first and reserve damage tuning for playtesting. A player can dash in first or punish an enemy who approaches. Preserve the opportunity to retaliate during preparation. Keep 0.65s preparation and 7s recovery (5.6s with maximum reduction). At rank 8 suppress 100% of eligible incoming healing for 6.5s. Joel explicitly accepts continuous denial when a player repeatedly lands close-range hits in time. Allow renewal without a forced gap. Under ideal timing, 6.5 − 5.6 − 0.65 leaves 0.25s for other delays. Verify actual input and impact timing after implementation. The Mage can leave between hits.

Trial implementation uses 90-unit charged reach, immediate single-target contact at release and the ordinary targeted approach. Wither lasts 3–6.5s and reduces eligible healing by 30–100% (+10 points per rank). The old critical duration bonus extends Wither and healing suppression, keeping the same total damage budget. No Slow on the charged hit. Joel approved a 50-unit Earth Surge landing distance. Do not back away when already closer. The player may choose any follow-up or retreat. Keep Arcane Compression viable on its own and avoid timing or reach concessions for a presumed sequence. Verify actual moving encounters before drawing conclusions about uptime or safety.

## 19 December 2026 — Earth Surge trial in #957

Stop 50 units short of the target, or stay in place if already closer. Use the existing immediate rush movement with a stone trail. Each landed hit deals the full ranked 300% Power + 20, interrupts a live eligible special preparation without suppression and applies one 10% Weaken stack for 3–6.5 seconds. The critical duration bonus now extends Weaken. The 90° cone extends 120 units beyond the primary. Any successful impact refreshes 25% movement Haste for 2–3.4 seconds. No required follow-up.

Controlled production shell check with 20 ms frames, rank 8, four engaged goblins and a 100 ms Space tap. The moving target reached x=1300.25 and the Mage stopped at x=1250.25. The two foes 60 and 90 units behind were also weakened. The fourth at 180 was untouched. Haste was 3.4 seconds on impact and 2.6 seconds after 800 ms. Native checks cover both Skill 5 orders, blocking, cone boundaries and interrupted preparations. Device and campaign play remain open. The legacy hero-skill-repairs.test.cjs Paladin rush admission assertion at line 57 fails identically on parent 6ee738ee and dev.314. No change to Paladin behavior.

## 19 December 2026 — Mage Skill 7, dev.318 draft

Joel approved true jumps for both Arcane Chain and Chainstorm. Start from the chosen enemy within 480 units. Each contact selects the nearest eligible unvisited enemy visible from that contact, with stable ID ordering for ties. Keep 3/5 targets and the existing 300–335 / 380–450 distances per jump. Preserve damage progression, recovery and preparation. Each contact supplies the origin for the next sight and territory checks. The Mage retains damage credit, offensive modifiers and safety restrictions. Respect reset protection and charged encounter restrictions. A lethal hit can relay from its impact point.

Joel chose interception for both spells, superseding dev.316. A block cancels the current hit and stops the visible chain. Trace the remaining legal jumps without engaging their targets. Each reachable victim supplies one separate hit against the blocker at its original position in the damage progression. Apply normal mitigation without another block roll. No unused contacts become damage. If the blocker dies, the spell ends and the protected enemies stay safe. Joel approved independent cooldowns. Arcane Chain starts only its own 12 seconds. Chainstorm keeps 0.9 seconds of preparation and starts only its own 18 seconds. Both retain normal cooldown reduction. Neither resets the other timer.

Controlled production shell, rank 8, 20 ms frames, six goblins at x=480,680,880,1080,1280,1340 and Mage at x=300, y=350. With Skill Block seed 12349, a 100 ms tap reached three and a 400 ms hold followed by completion reached five, ending 980 units from the caster. A separate obstructed lane stopped after two contacts. With seed 12384 the second enemy blocked its own hit and took three separate hits of 705.2 each. The others beyond it took zero. With seed 51 the first enemy absorbed four redirected hits. Short paths, protected targets and lethal interception are covered by native checks. The native checks exercise all three and five possible block positions. In dev.318, a keyboard check using the same group and seed 12349 released Arcane Chain at 0.20 seconds and Chainstorm at 1.56 seconds. In reverse order Chainstorm fired at 1.00 seconds and Arcane Chain at 1.22 seconds. The native cooldown checks cover both orders with zero and maximum training. These checks do not establish campaign or device acceptance.

## 19 December 2026 — Mage Skill 8, dev.319 draft

Waterball replaces Astral Detonation on tap. No enemy is needed. The Mage floats in a moving sphere, attacks and casts normally. Damage reduction rises from 40% to 61% in three-point steps. Duration rises from 5 to 8.5 seconds in half-second steps. Recovery stays at 18 seconds. There is no separate HP pool. Arcane Cataclysm keeps its independent 25-second recovery, preparation and vulnerability.

Both Skill 7 spells check the sphere at release. Their water jets preserve damage, jumps, target limits, preparation and independent cooldowns. Each landed water hit applies Dizzy to its actual recipient. The block itself contributes nothing. A second-position block with five reachable targets gives the blocker three applications. With two reachable targets it gives zero. Unused jumps never become hits. Outside Waterball the same skills remain lightning and add no Dizzy.

Base Dizzy rises from 1.5 to 2.2 seconds in 0.1-second steps. The Journal includes the shared 0.25-second bonus before resistance. Six enemy stacks maximum, then refresh without more cooldown debt. Summons and calls for help are exempt from Dizzy recovery penalties. Use the shared #965 resolver. Slow reduces movement and ordinary outgoing damage. Only Dizzy impairs cooldown recovery and gains the extra 0.25s before resistance.

Implementation choices for playtest. The working names are Razor Current and Abyssal Torrent. Waterball rank sets Dizzy duration. Critical Waterball extends duration through the ward rule. Damage and Concussion cannot break preparation inside the sphere. Concussion still restrains movement and release, Silence still pauses preparation and death ends protection. The sphere expires on zone change and is absent from saves.

Evidence. Run node tests/mage-waterball.test.cjs for all ranks, independent casts, expiry, critical duration, redirection and stack cap. Controlled production shell with 20 ms frames, rank 8, Vale (300,350), Skill Block seed 12384. Tap N without enemies, move right and back, then hold O for 400 ms against the Skill 7 pack above. Inject 2,000 damage during preparation. The charged jet completes with one stack on the first enemy, three on the second and no damage behind it. Checked a native Canvas composition. Device, live Pixi and campaign acceptance remain open. The #961 changes shipped through #965. No merge or publication.

## 19 December 2026 — Uncapped Wither (#957)

Joel removed flat Wither damage caps from Sour Note, Rotten Chorus and Arcane Compression. Each successful application uses the victim's maximum HP. Across ranks 1–8 use 3–5% for Sour Note and 5–8% for Rotten Chorus and Arcane Compression, spread over each effect's lifetime. Retain the Rogue's minimum of 3, independent application timers, encounter protection, cleansing and existing damage modifiers. Healing suppression remains limited to 100%.

On a 10,000 HP field enemy without random blocks, the native test measured 300/500 periodic damage for Sour Note at ranks 1/8 and 500/800 for both charged skills, excluding Arcane Compression's direct hit. A blocked Mage hit applied neither condition. The separate Rogue rank sweep stops at Skill 1 on both the parent and candidate. It does not establish a Wither regression. No earned campaign or device validation.

## Original review scope (historical)

Continue collaborative gameplay review, one interaction at a time. The numerical pass already exists. Skill 3 was reviewed against ordinary enemies, a captain and Thornfang. Keep the coverage for existing preparations, newly selected actions, basic attacks and field boundaries. Distinguish observed behavior from design proposals before changing balance.

- The charged field records the cast position and zone. The current rules give radius 165 plus 10 per upgrade, duration 2 seconds plus 0.3 per upgrade before critical effects, and a shared 0.75 second friendly timer. Trace actual consumers in addition to reading the configuration.
- Preserve selected eligible caster priority, the later single-target assistance fallback without lock transfer (favor dangerous warnings within projectile travel time, then distance and stable ID for ties), no wasted cooldown when none qualifies, actual projectile contact and matching action identity. Retain boss and captain suppression of only the interrupted plan. No general individual enemy cooldowns. Keep Thornfang's 0.9 second Quick Reaction Force warning.
- Keep second-thumb selection while moving. The 19 December single-target decision below supersedes the dense-group and distant-target review holds.
- Retain the accepted Arcane Wave reach change, independent Frost and Skill 6 clocks. Follow the updated Skill 6 design above. Leave the general Slow study with #940 and the geometry study with #941. Review Fracture and skill access in actual play.

## 19 December 2026 — Single-target assistance, dev.320 draft

Joel accepted Arcane Cataclysm unchanged, including the ordinary 15% per additional rank on its 9× and 5× damage coefficients. Ranger continued in #970. The eventual Mage remake waits until after enemy and class balancing.

Joel authorized gameplay-first assistance with bounded work for single-enemy control and debuff skills across all heroes. Preserve mid-preparation retargeting. When no manual aim applies, prefer active fights, then tactical benefit, distance and stable ID. Estimates use available combat state. They do not predict exact future DPS or simulate paths.

- Paladin. Sundering Strike weighs attack pressure and how much Weaken can still land, with a modest preference for vulnerable companions. Judgment favors threats near or aimed at wounded allies and discounts existing taunts.
- Mage. Frost Bolt favors dangerous nearby pursuers with less Slow. Spell Interrupt honors an eligible selected cast, otherwise favors dangerous warnings the bolt can reach in time. Keep existing exclusions, fallback without changing lock, contact and action identity. Arcane Fracture favors durable targets under allied focus and discounts early refresh. Arcane Compression favors high max HP and ongoing healing.
- Ranger. Manual Hawk favors active withdrawals. Automatic Hawk retains its dedicated reaction. The original Pinning Shot, Repelling and Piercing guidance predates [Part Three](HERO_SKILLS_PART_THREE_20261219.md). Shadow Pin roots, Vaulting Shot moves the Ranger and Armorbreaker reduces armor. Follow the approved Part Three targeting priorities.
- Rogue. No qualifying single-target debuff. Exclude all areas, cones, chains and songs even if they require an initial target.

A precise tap stays positional. With a waiting queue, use the next expected form by remaining wait and queue order among eligible slot heads. Only reconsider enemy hits within six screen pixels of the best score, outside a four-pixel direct hit. Values are playtest choices. No expanded hit boxes. Explicit selection updates waiting targeted requests. Existing charge retargeting stays available. No additional scoring on HUD refresh, movement, passive basic fire or cooldown ticks. Preserve the shipped 350 ms approach gesture and shared status system. Physical touch acceptance remains open.

Evidence. tests/control-targeting.test.cjs covers all 64 form classifications and 11 eligible forms with and without locks. Controlled production input verified queued Frost Bolt beating earlier Fracture on readiness, precise touch, renewed focus, charged release and mid-charge changes. Two overlapping enemies scored once each, zero scoring during cooldown wait. The original distant-target test put actors on water. Keep its release assertion on dry terrain and the separate test across water. Uncharged Skill 1 projectile approaches now use the same ranged sightline as direct release. No changes to movement collision or Rogue songs. Physical touch and device frame rate remain unverified.

## Hero queue · dev.321

Hero requests survive brief retreats and Recall. Six consecutive seconds outside combat clear the queue. Re-engagement resets the count. The same window applies before first contact. Menus, pause and background time do not count. Entering protected town, changing zones, dying or reloading clears requests immediately.

If an attack needs a target, give the existing warning once and keep its place within that slot. Other ready slots can fire. A missing target costs no cooldown. A charged request that loses its target must prepare again. Temporary incapacitation suspends dispatch. An actual interruption consumes only the interrupted preparation.

The shell checks combat using the existing mana combat rule at 0.1-second intervals while requests exist, with a final check at expiry. A waiting request retries at most once every 0.125 seconds. No new background loop or save fields.

Verified with production-shell tests in `tests/hero-queue-grace.test.cjs` and 64 Chromium cases in `tests/skill-queue-forms-browser.test.cjs`. Physical device comfort remains open. See [queue rules](SKILL_QUEUE_FORMS_DEV139.md).

## Mage visuals and sound · dev.322

Joel requested an implemented comparison before moving on. The baseline is dev.321 at `9d13ef23`. This pass changes presentation only. It leaves damage, timing, reach, targeting, save data and other classes’ skill designs intact.

| Action | Visual review and revision | Sound |
| --- | --- | --- |
| Arcane Combo | Tiny diamonds became tailed, luminous orbs. Retain the existing hit-sector finisher. | Soft flight, glassy contact and a broader third hit without the old volume spike. |
| Arcane Beam / Wide Arcane Beam | Retain the chosen helix, live moving origin and clipped corridor. Lift the bright strands to torso height while leaving the ground footprint in place. | Short ray and separate contact, sustained lower chord on wide release. No replay on completion. |
| Frost Bolt / Frost Burst | Replace the flat dart with faceted ice. Raise a crown of ice from the impact center. Suppress the redundant spell accent. | Ice whistle, splintering contacts and a heavier cluster of cracks. |
| Spell Interrupt / Silence Field | A gold-edged cutting bolt and crossed contact distinguish the interrupt. A violet perimeter settles onto the existing persistent field. | A short cut versus a descending, muffled chord. |
| Arcane Fracture / Arcane Rupture | Pink branching cracks at one target versus fissures across the footprint. | A brittle split versus a cascading break. |
| Implosion / Force Wave | Follow actual displacement. Inward spiral at the selected enemy versus expanding crest at the Mage. | Rising suction and thump versus a front-loaded outward rush. |
| Earth Surge / Arcane Compression | Stone wake along the completed dash. The short stone fan begins at the victim. Compression collapses around a single victim in place of the old beam motif. | Gravel and low impacts versus a concentrated descending strike. |
| Arcane Chain / Arcane Chainstorm | Replace uniform zigzags with bright broken arcs and charged branches. Retain the actual relay path and interception stop. | Crackle with a heavier low layer on Chainstorm. Follow the resolved jumps and intercepted accents. |
| Waterball / Arcane Cataclysm | Retain the floating sphere and add rising water at release. Replace the generic ultimate ring with a falling column and radial cracks. | Rising bubbles versus a low impact and resonant tail. |
| Razor Current / Abyssal Torrent | Spray at contacts and intertwined streams for the heavier jet. | Flowing water and denser spray replace electrical sounds inside Waterball. |

The shared Canvas overlay uses bounded procedural paths with reduced-motion and optimized variants. Audio uses cached mono buffers, the existing voice budget and warning attenuation. No extra animation loop. No external assets. Existing oscillator fallback remains available for contexts without PCM sources.

Controlled Chromium comparison at 844 × 390 with a fixed camera anchor, rank 8, stationary goblins and 30 Hz simulation. The auto combo, sixteen forms and two water variants produced identical hero event sequences across both builds. Render the isolated effects bus from those events with OfflineAudioContext. Both recordings receive the same playback gain and peak limiting in the comparison. No soundtrack or live crowd mix. The footage starts at release and does not measure charge durations.

Run `node tests/mage-effects.test.cjs` for live cast routing, beam completion, drawing checks, overlap, charge stages, intercepted hits, PCM bounds and cleanup. The Mage finisher ornament, Waterball and suppression checks complement it. At dev.322 two legacy suites also failed on the unchanged baseline. The integration revises the beam fixture. The beam flight fixture attempts damage inside town, and two soundtrack scenarios assume unavailable boss and throne fixtures. The targeted field test verifies actual beam hits independently. Joel accepted the dev.322 Mage visuals and sound for v0.9.2 on 19 December 2026 after reviewing the comparison. Physical-device playback, Pixi device performance and full campaign validation remain open. No merge or publication.

## Mage learning surfaces · dev.323

The Journal and instructors use the same rank projections. The Journal explains Earth Surge’s approach versus impact cone, Arcane Compression’s maximum-HP damage over time, each chain’s initial range versus jump range, Waterball forms and interruption protection. Controls explain queue expiry and ambiguous touch selection. The Spanish quick guide uses the Archive translations for every status. Both include Dizzy, Wither and Concussion.

Controlled production-shell verification in `tests/skill-journal-ui.test.cjs` exercised the five teacher menus in English and Spanish with rescues and funds supplied. Each language covered seven first lessons and 56 upgrades, including the self-taught opener, through rank 8. Checked quoted figures, charges and resulting ranks. Skill reference, Archive reference, mechanics and translation checks passed. This is not an earned campaign or physical-device test. Check the descriptions of Slow and Dizzy, the six-stack limit and the input wording against the integrated rules when combining branches. No combat or economy changes.

## Sequence and boundaries

The Ranger work continued separately in #970. Leave Rogue review to Part Four. Revisit the two Rogue scaling exceptions for Skills 4 and 5 during that review. Preserve the musical field opener against passive Thornfang. Joel accepted Paladin visuals and sounds for v0.9.2. Keep the wider audiovisual audit out of scope.

Use the live source, preserve concurrent changes, v4 saves, EN/ES journal and trainer accuracy, and focused evidence. The opening commit was documentation only. The companion change was dev.310. Implosion was dev.311. Uncapped Wither uses provisional dev.312. Earth Surge and independent Skill 5 recovery use provisional dev.314. Part One landed. The independent #957 candidate uses dev.323. Preserve the published Part One changes.
