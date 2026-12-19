# Hero balance, Part Two

Joel authorized a separate draft on 19 December 2026. This updates the earlier instruction to defer opening Part Two. The [Part One handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) and [#934](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/934) still govern Part One. The original Part Two comparison base was 011d022c. Part One has since landed. Preserve its approved behavior. No merge or publication authorization for #957.


## Mage Skill 3 decision · 19 December 2026

The Mage and all companions in the field share a single 0.75-second Silence window from release. Leaving ends exposure. Reentry only uses the remaining window. A new arrival after recovery is unaffected. Enemies stay affected inside for the full field lifetime. While silenced, both sides defer unfinished special preparations and cannot start new specials or heals. A companion resumes the same charge with the remaining time and target, subject to ordinary interruption, survival, target and lifecycle checks. Basic attacks remain available to actors free to act. Preserve existing cooldown recovery, ongoing healing, launched projectiles and Spell Interrupt eligibility.

This supersedes the older caster-only exception in the Part One notes for #957.

## Mage Skill 4 · 19 December 2026

Joel reaffirmed additive vulnerability as an intentional party reward. At rank 8, Arcane Fracture adds 25.5%, Arcane Rupture 30.5% and Arcane Cataclysm 39% to damage taken by the same affected enemy. Preserve the 95% overlap, independent durations and form cooldowns. The payoff must last long enough for follow-up attacks. Apply each effect after its own successful hit. No numerical change requested.

Continue the present Mage pass for practical needs, then Ranger and Rogue. Reserve the deeper Mage redesign for after the other classes and enemy balance, informed by personal play beyond Greenwood. It will likely fall after v0.9.2 and is not a release gate. Her intended identity is ingenuity through spells that solve actual encounter problems. See [earlier playthrough decision](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/778) and [#303](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/303). The specific Skill 5 change below is authorized. No general redesign or enemy changes.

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

## Mage Skill 8 · Waterball and the two water chains · design approved in part

Joel chose Waterball to replace Astral Detonation on tap. Keep Arcane Cataclysm on charge. The Mage floats inside a moving sphere of water, can attack and cast, gains protection from damage and can finish preparations under fire. Joel approved percentage damage reduction for a fixed duration. The sphere has no separate HP pool. Discuss strength, duration and interaction with other control effects before implementation.

While inside Waterball, both Skill 7 spells become high-pressure water currents emerging from the sphere. Preserve chaining, damage, separate cooldowns, preparation and interception. Normal lightning remains damage-only. Each successful water hit applies Dizzy once to the actual recipient, including each separate redirected hit. The blocked hit itself applies nothing. Protected enemies receive neither damage nor Dizzy. Do not award stacks for unfilled target slots. A second-position block in a full five-enemy Chainstorm gives the blocker three applications. With just two enemies it gives zero.

Use the shared Dizzy rules being developed in #965, including six stacks on enemies, duration refresh without additional recovery debt at the cap and ordinary status resistance. No private copy of Dizzy in #957. Waterball and water attacks are design decisions awaiting implementation. Water attack names and base Dizzy duration remain open.

## 19 December 2026 — Uncapped Wither (#957)

Joel removed flat Wither damage caps from Sour Note, Rotten Chorus and Arcane Compression. Each successful application uses the victim's maximum HP. Across ranks 1–8 use 3–5% for Sour Note and 5–8% for Rotten Chorus and Arcane Compression, spread over each effect's lifetime. Retain the Rogue's minimum of 3, independent application timers, encounter protection, cleansing and existing damage modifiers. Healing suppression remains limited to 100%.

On a 10,000 HP field enemy without random blocks, the native test measured 300/500 periodic damage for Sour Note at ranks 1/8 and 500/800 for both charged skills, excluding Arcane Compression's direct hit. A blocked Mage hit applied neither condition. The separate Rogue rank sweep stops at Skill 1 on both the parent and candidate. It does not establish a Wither regression. No earned campaign or device validation.

## Original review scope

Continue collaborative gameplay review, one interaction at a time. The numerical pass already exists. Skill 3 was reviewed against ordinary enemies, a captain and Thornfang. Keep the coverage for existing preparations, newly selected actions, basic attacks and field boundaries. Distinguish observed behavior from design proposals before changing balance.

- The charged field records the cast position and zone. The current rules give radius 165 plus 10 per upgrade, duration 2 seconds plus 0.3 per upgrade before critical effects, and a shared 0.75 second friendly timer. Trace actual consumers in addition to reading the configuration.
- Preserve selected eligible caster priority, nearest eligible fallback without lock transfer, no wasted cooldown when none qualifies, actual projectile contact and matching action identity. Retain boss and captain suppression of only the interrupted plan. No general individual enemy cooldowns. Keep Thornfang's 0.9 second Quick Reaction Force warning.
- Second-thumb selection while moving is already implemented. Discuss dense group targeting before changing scoring. Keep the distant manually selected Mage approach comparison open until Mage balancing is finished. Preserve its assertion.
- Retain the accepted Arcane Wave reach change, independent Frost and Skill 6 clocks. Follow the updated Skill 6 design above. Leave the general Slow study with #940 and the geometry study with #941. Review Fracture and skill access in actual play.

## Sequence and boundaries

Continue with Ranger, then Rogue. Revisit the two Rogue scaling exceptions for Skills 4 and 5 during that review. Preserve the musical field opener against passive Thornfang. Joel accepted Paladin visuals and sounds for v0.9.2. Keep the wider audiovisual audit out of scope.

Use the live source, preserve concurrent changes, v4 saves, EN/ES journal and trainer accuracy, and focused evidence. The opening commit was documentation only. The companion change was dev.310. Implosion was dev.311. Uncapped Wither uses provisional dev.312. Earth Surge and independent Skill 5 recovery use provisional dev.314. Part One landed. Reconcile against actual main before retargeting. Never merge Part Two into #934. No release number is reserved here.
