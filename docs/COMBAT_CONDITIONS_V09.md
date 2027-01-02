# Combat conditions and secondary effects · current consolidated source

## Soldier and Archer skills

Power Strike and Triple Shot have a four-second base cooldown. Holy Cleave and Piercing Volley have an eight-second base cooldown, starting after the 0.65-second preparation. Each skill recovers independently. Interruption delays only the next charge. The AI still finishes its current action and respects silence and control. Existing saved timers finish at their recorded values.

Triple Shot fires at 0, 0.30 and 0.60 seconds. Only the firing Archer delays ordinary shots until the final arrow leaves or is cancelled. The basic timer keeps running. At Expedition Rank 4, Triple Shot replaces the former close-range Slow with three independent effects out to 320 units. Each lasts three seconds from its own unblocked contact. The first arrow reduces armor by 20% after dealing damage and preserves a stronger active Armor Break. The second applies one Weaken stack (10% less damage and healing dealt). The third applies Wither (25% less healing received, no added damage over time). Misses and blocks never move an effect to the next arrow. The 150-unit threshold still controls close defensive firing.

Piercing Volley deals 240% per target on projectile contact. It ignores armor alone. Cover, misses, blocks, wards and encounter defenses still apply. Heal keeps its own seven-second base cooldown.

Soldier Guard grants 2.5 seconds of immunity on its own eight-second cooldown. A critical can extend immunity to three seconds. Guard doctrine permits a ready Power Strike against an engaged enemy within reach while the Soldier closes on another target. Focus and Recall do not grant that extra target choice.

## Ranger critical Heal

Automatic Heal uses the normal slot 3 healing roll. A critical increases the healing amount at the configured intensity, including the lingering ticks derived from that amount. The basic attack keeps its own roll. Only an automatic slot 1 basic uses the basic attack critical effect. Charged Heal retains its separate skill roll.

## Silver Thread cooldown

The arrow reserves Silver Thread while in flight. Start the normal cooldown once at contact if at least one enemy binds or an enemy blocks the skill. A later snap never refunds a successful bind. Basic attacks and Hawk Interception remain independent.

A straight arrow that passes its target by more than the hit radius has missed. A miss, terrain collision, lost target or failed bind without a block leaves the skill ready again when the projectile clears. Rolling HP still permits binding while the enemy is alive. Pull distance, duration, snap conditions and the disabled Tired option are unchanged.

## Armor effectiveness

Each armor point absorbs one damage point before other defenses. Ordinary armor mitigation leaves at least 3 damage at that stage. Piercing and other existing exceptions keep their rules.

The Paladin starts with 9 armor and gains 3 percentage points of effectiveness per level, including level 1. At level 1, each point absorbs 1.03 damage. At level 15 it absorbs 1.45. Shared Training passes the level bonus to companions at one fifth per rank when the current or fallen Paladin qualifies. Basic block has its own unchanged growth.

Soldiers start with 8 armor. Shared Strength adds inherited equipment and reforge bonuses to this base. Archers retain 5 and ordinary pets retain 6.

Loading a Paladin with the previous 8 or 11 base armor sets it to 9. Equipment and reforges remain separate.

## Shared hero damage bonus

Tune `balance.heroBaseDamageBonus` in `src/prototype/rules.js` to adjust the flat bonus shared by all four heroes. It starts at 12. A Ranger with 20 Power fires a first rank-one basic arrow for 32 before defenses. Setting the bonus to 0 would yield 20.

Basic attacks, the skills that use this same base, hero terrain impacts and skill previews add the bonus before rank and move multipliers. The bonus leaves the Power stat, Power-only formulas, companion attacks, enemy attacks and armor unchanged. It is a game rule and is never stored in saves.

## Reading status icons

Up to four harmful effects appear on the left and four benefits on the right. Each side uses first-observed order. Refreshing a bonus keeps its place. When a row opens, the oldest waiting effect still active gets it. Stack counts stay visible without a timer or panel. Armorbreaker uses the cracked shield in the column. The round gold Ward differs from the blue fortress shield above health.

Rogue songs use the same marks on the performer and each affected companion. Cadence and Refrain share the basic attack sword. Quickstep uses Haste and a recovery clock. Borrowed Time shares the clock and accelerates special skills only. Effects expire independently even with a shared icon. Cast protection uses a lock, Mending a green cross, increased damage an arrow, critical chance a star and special damage a bolt. The field grants Slow and Dizzy resistance while inside, plus Ward for the charged form. Leaving removes only the field contribution.

Enemy Slow, Dizzy, Silence, Wither and Weaken use the regular status rows. An interrupt, a push or a one-time cooldown increase has no separate duration to display. Consult the skill journal for the precise scope of each form.

### Inspecting the hero

With world tapping enabled, briefly tap or click the hero to expand both columns. The hero keeps moving and fighting. Timers follow combat time and show the remaining duration of the last active source of each icon, rounded up to tenths. A stack can drop before that timer expires. Standing effects can end early on leaving their area. The hero can see all queued effects. Other actors keep four rows per side. Tap again or tap the ground to dismiss. The parchment scroll below the hero opens the existing character sheet, even when there are no active effects. Enemy and NPC hits retain priority. Holding, dragging and secondary clicks keep their previous controls.

### Reading skill effects

The #993 phone hold and desktop hover reminders, journal, instructor previews and companion descriptions reuse the combat symbols in English and Spanish. A skill form shows each symbol once, on the first recognized phrase or matching statistic. The next-rank comparison can show the icon independently. Charged Lead Feet and Sticky Shuffle use Dizzy even though both forms share a timing key called `slow`. Only the inspection view adds timers to the hero’s world icons.

## Hawk Interception and healing

A successful manual or anti-healer Hawk hit applies one 50% Wither for the duration of that hit’s Dizzy after resistance, regardless of stack count. This reduces healing received on each tick, including ongoing self-heals. It deals no periodic damage and does not cancel casts. Normal additive Wither rules apply, so overlapping Archer Wither (25%) leaves 25% healing. Blocked hits and automatic retreat interception apply neither status. See `tests/hero-skill1-hawk-control.test.cjs`.

## Hawk retreat lock

The boot under a red prohibition sign beside an enemy indicates Hawk Interception still prevents a repeat of the interrupted retreat. Regrouping, withdrawal and backpedaling have separate deadlines. The icon disappears when the last lock expires. Damage or Dizzy alone never displays this mark. It does not imply a root or a ban on other movement.

## Guardian strength by role

Each region uses its former regular melee HP and Power as the regular ranged baseline. Melee units hold the line with 25% more HP, 25% more armor and 5% more Power. Armor starts from the ranged value for the same species and rank. Where needed, the ranged value rises enough to preserve existing melee armor.

Apply the guardian bonus to the finished regular role. Guardians gain another 30% HP, 25% armor and 18% Power. Round HP and armor to the nearest point at each step and round Power up. Small early values make the percentage difference more visible. Ringleaders take ×2.5 HP and ×1.5 Power after role and guardian bonuses, rounding Power up again. Their armor uses the Ringleader row.

| Region | Ranged HP / Power | Melee HP / Power | Guardian ranged HP / Power | Guardian melee HP / Power |
| --- | --- | --- | --- | --- |
| Greenwood | 81 / 8 | 101 / 9 | 105 / 10 | 131 / 11 |
| Marches | 238 / 19 | 298 / 20 | 309 / 23 | 387 / 24 |
| Ironroot | 454 / 32 | 568 / 34 | 590 / 38 | 738 / 41 |
| Ashen Frontier | 722 / 50 | 903 / 53 | 939 / 59 | 1,174 / 63 |
| Dark Crown | 1,067 / 70 | 1,334 / 74 | 1,387 / 83 | 1,734 / 88 |

Awakened waves use their existing level-based guardian progression as the ranged baseline and add the melee bonus once. Their armor uses the separate Awakening table. Captains, bosses, night-exclusive species, summons and Arena fixtures retain their own scaling. The Power-based healing multiplier follows regional scaling. Missing-health treatments, rewards, burst compression and respawn rules retain their formulas.

Existing v4 enemies update from their final role, preserving health fractions, rolling targets, overkill and death. Mixed pending Ringleader pairs use each member’s role even when the first kill predates the change.

## Distant hits after regrouping

All regrouping enemies use the same 320-unit boundary as Archer and ranged pet basic attacks. At or inside 320 units, they use their close response and may recruit nearby allies. Each eligible reinforcement must be within 320 units of both the regrouping enemy and its target. Beyond 320 units, a fresh damaging hit at the regroup point can prompt a regular monster or Ringleader to reassess its tactics. This covers Ranger basics out to 400 units. The attacker must still be the visible, eligible target within the encounter boundary. The two-second decision cooldown still applies. The monster may seek support, defend or withdraw. A hit before arrival does not cancel the retreat. Passive detection and pursuit distances are unchanged.

### Ranger basic attacks

Keep shooting the same target to repeat the three-arrow combo. The second arrow applies one stack of Slow on impact for two seconds before resistance. It normally expires before the next combo reaches step two. Overlapping Slow effects still stack. Slow halves ordinary movement once and reduces ordinary outgoing damage by ten percentage points per stack. A miss or block adds no stack. Switching targets or waiting more than four seconds restarts the combo. The third arrow still triggers Resonant Shot without spreading Slow.

### Enemy pursuit and withdrawal

Ordinary melee and ranged enemies, including native guardians and Ringleaders, pursue at 201.25 units per second before modifiers, up 15% from 175. The Ringleader pursuit bonus brings that to 241.5. A burst adds 50% speed for 2.4 seconds in melee roles and 1.2 seconds in ranged roles, including ranged hybrids. Both recover for two seconds, giving 4.4 and 3.2 seconds between starts respectively. The same timer runs during tactical withdrawal and continues through decisions and casts. Captains now pursue at 201.25 units/s and bosses at 166.75, also a 15% increase. Their 1.2-second bursts still renew every 7 and 5.5 seconds respectively. This increase also applies to ordinary repositioning after a blocked approach. Special attacks, summons, emergency reinforcements, Overtime and Charmed companions retain their prior movement rules.

### Leader auras and movement

A higher-ranking captain or boss within 600 units adds 10% to base combat movement. A TRUE boss projects the same bonus within 800. Each superior rank contributes once, so two captains give 10% and a captain plus a boss give 20%. Ringleaders grant no movement aura. Their own 20% pursuit bonus still multiplies the adjusted base.

While any of these movement auras applies, burst recovery is 1.5 seconds for eligible recipients, including lower-ranking leaders and summoned allies. Overlap never reduces it further. The game checks current range and leader status when deciding whether another burst can start. Leaving range or losing the leader restores the usual deadline without cutting short a burst in progress. A dying leader projects until actual death. Tactical withdrawal shares these effects. Detection and pursuit boundaries stay unchanged.

### Completed encounter resets

An enemy that finishes returning home alive starts fresh at full base HP. Pending damage, overkill debt and the previous hit’s kill credit clear together. Damage keeps rolling during the return. An enemy that dies before completion stays dead. Tactical retreats and regrouping alone grant no reset.

### Companion positioning and ability ranges

Soldiers give threats within 320 units of a protected ally or the hero priority over more distant threats. The closest band stays below 150. Companions at critical health now consider safe positions 320 units from the hero.

Algor Mortis, Water Jet, Compressor Puff and Precise Contouring reach 320 units. Their other effect dimensions stay unchanged. Stay Alive retains its 280-unit attack and ally healing ranges.

## Hero skill damage at level 1

In dev.433, six individual hits start at 600% of Power before criticals and mitigation. All six reach 1,230% through their existing training curves.

- Ranger Armorbreaker scales across six levels. Piercing Arrow starts at 600% on its first target, advances to 870% and then 1,230% with weapon training, and retains 70% of the previous hit on each subsequent target.
- Paladin Oath Strike deals the adjusted damage to each affected enemy. Holy Assault already starts at 600%.
- Mage Arcane Chain, Chainstorm and Arcane Cataclysm use 600% for the primary target. Chain jumps and splash retain their previous values.

This adjustment leaves Rogue skills and Arrow Volley unchanged. Multiple hits can still total more than 600% at level 1.

## Rolling HP and death

Owner decision, 31 December 2026, dev.422–423. Apply the same rule to all four heroes, companions, pets, Charmed units and every enemy rank. A lethal destination predicts death. Only actual HP reaching zero confirms it.

| State | Actor and effects | Targeting and recovery |
| --- | --- | --- |
| Actual HP positive, destination zero (red) | Keep movement, basics, skills, committed actions, buffs, debuffs, auras and support running. | Skip ordinary damage-only basics against this target. Extra damage cannot accumulate. Control, status and eligible healing still work, including Echoes of Life. |
| Rescued before zero | Continue existing actions and timers. No new Last Breath or resurrection. | Resume normal damage eligibility once the destination is positive. |
| Actual HP zero | Run the appropriate death, cleanup and reward logic once. | Ordinary healing cannot rescue a dead actor. Use the applicable revival or respawn rules. |

Keep normal expiry, dispels, blocks, immunities, range, cooldowns and interruption rules. For ordinary single-target treatment the five-second effect prevents overlap. The seven-second cooldown belongs to the caster. Another ready healer can take over when treatment ends, even if the patient is red.

**Overkill (dev.426, 31 December 2026).** For every actor, only the lethal hit stores excess damage after mitigation, capped at 30% of maximum HP. An exact kill stores none. Later hits cannot increase it. Effective healing pays that amount first, across ticks. Only a positive remainder rescues the actor. At 100 maximum HP with 30 excess, 30 healing leaves the actor dying and 70 sets the destination to 40. Missing-HP formulas and damage credit still stop at zero. The bar drains at the usual rate to zero with no extra time or negative display. Saves retain unpaid excess, with zero assumed for older saves. Balance awaits playtesting.

### Regression checks

When changing actor eligibility, targeting, status cleanup, AI, skills or save restoration, review every HP check in context. Use actual HP for life checks. Use the destination for pending damage and healing decisions. Check both the source and recipient at selection, release, impact and subsequent ticks. A successful cast alone cannot prove that an effect landed or survived.

Run from the repository root. The first command also compares 64 normal and charged slot combinations in matched healthy-destination and lethal-destination scenes. Three Ranger gear slots must reject manual activation in both states.

```sh
ROLLING_CAST_MATRIX=1 node tests/rolling-hp.test.cjs
for suite in mortal-control ranger-integration ranger-countermand ranger-armorbreaker ranger-arrow-rain ranger-last-lesson hero-skill1-hawk-control lifebuilder-overtime enemy-ordinary-heal-balance wither-active-recovery automatic-companion-recovery save-update
do
  node "tests/$suite.test.cjs" || exit 1
done
```

For new effects, cover a roll rescued before zero and one allowed to finish. Check ongoing effects, incoming control without extra damage, and save continuity for persistent state. See [class and encounter examples](HERO_SKILLS_PART_THREE_20261219.md#living-actors-during-rolling-hp).

## Melee companions and Provoke

Soldiers, melee pets and Charmed melee companions hold the line. The existing critical threshold of 20% rolling HP remains observable. Crossing it alone never cancels a melee combat skill, charge or basic. A dying defender can keep fighting while actual HP remains positive. The game still excludes a dying actor as a new ordinary attack target. Existing control, interruption and death rules apply.

- **Paladin.** At critical health or when ordinary safety judgment would call for regrouping, close to within 80 units of the Paladin. Fight nearby threats as a pack. Leave taunting to the Paladin.
- **Ranger, Mage and Rogue.** Actual hostile target decisions trigger interception in any doctrine. Assign one available melee defender per attacker, nearest threats first. Prefer a ready defender. A fighter without Provoke can still physically intercept. The assigned defender takes precedence over formation limits, including Rogue pursuit limits, during interception and active Provoke. Ordinary formation rules resume afterward.
- **Provoke.** At 260 units with clear sight, draw a single attacker for four seconds, or three for a boss. Deals zero damage. Trained Soldiers recover in five seconds. Melee pets and Charmed defenders recover in six. Use the existing taunt marker. Subsequent eligible decisions redirect to the defender. Committed casts, projectiles, fixed patterns and scripted victims retain their original behavior. No duplicate taunt on the same target. Recall ends all Provokes and overrides melee engagement. Invalid defenders, disengagement, loss of sight and territory rules also end the effect.
- **Warnings.** After 600 ms of visible preparation, sidestep around the engaged enemy or close distance at ordinary movement speed with inherited speed modifiers. Do not increase separation while dodging. Anonymous preparations only prompt lateral caution. Use visible ring gaps where possible. If there is no legal exit, hold and use an available defense. Soldier Guard retains its half-health trigger and can also respond to unavoidable warned attacks on the same cooldown.
- **Persistence.** The cooldown is saved and defaults to ready in older saves. Current assignments and taunts are transient. Ranged retreat behavior and assigned workers retain their separate safety rules.

Focused checks cover critical melee skills and rolling HP, charge completion, Charmed abilities, a Rogue interception outside formation, subsequent basic targeting, Recall, boss targeting, visible warnings and saved cooldowns. See `tests/melee-provoke.test.cjs`, `tests/critical-companion-survival.test.cjs`, `tests/boss-cone-350.test.cjs` and `tests/soldier-interception.test.cjs`. Device and campaign acceptance remain open.

## Automatic healing priority · dev.430

- Allied single-target Heal uses the existing eligibility thresholds. An eligible hero below 30% target HP always comes first, including after solid ring damage. An active boss or captain encounter gives an eligible hero first claim on the next Heal regardless of the caster’s injuries. This includes active boss summon phases. Idle, neutral, defeated or returning leaders and ordinary Ringleaders do not trigger this rule. Never reserve a cast for later. Outside these encounters, at exactly 30% and above, an eligible healer treats itself before other companions unless the eligible hero has an equal or lower target HP fraction. Otherwise retain normal triage. Reevaluate after every cast. Manual and queued hero requests keep priority. One single-target treatment per recipient may overlap with one Party Heal. The separate native Little Lifebinder heal still restores the pet and an ally.
- Enemy single-target healers likewise prefer themselves when eligible. A reachable eligible boss, captain or Ringleader at an equal or lower projected HP fraction takes precedence. Include incoming healing and select the lowest fraction among those leaders. If self is ineligible, retain the existing patient order.
- Area care is ally-first. An eligible ally triggers a Ringleader pulse and the wounded caster also receives it. If only the caster qualifies, use the single-target decision instead. Captain and boss group treatments retain their own self and ally clocks. Ranges, amounts, thresholds and recovery times are unchanged.
- See [ranged warning responses](AOE_EFFECTIVE_GEOMETRY_V092_20261116.md#warning-response-and-formation-recovery) for solid ring defense and post-damage care. The ring response can treat a fresh wound above the normal automatic threshold, subject to the same cooldown and coverage rules.


## Shared direct damage

Since dev.431 the [timing formula and comparison tables](ENEMY_SKILL_DAMAGE.md) govern direct and persistent enemy skill damage, including Rogue and signature moves. A shared skill copies its source percentage. Each user retains their own power, cooldown, geometry and effects. The combat reference rounds the 45 named maneuver percentages for display. Hydraulic Jump uses 530% for both Mirejaw and the Charmed Mireling. Utility remains at zero damage.

Damage criticals multiply the new impact by 1.08, 1.20 or 1.40. Charmed heritage retains its existing control critical where applicable. Dust Entrainment and Mud Pumping add 0.20, 0.50 or 1.00 seconds of Slow. Disarticulation and Reversal multiply push distance by 1.08, 1.18 or 1.30. Terrain damage still depends only on blocked displacement. Mud Pumping uses 150% on impact and 37.5% per floor tick. Repeated strikes and zero-damage utility retain their existing rules.

## Tactical maneuvers

Published in dev.404 on 28 December 2026 via [#1083](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1083). The 50 named moves in `rules.js` → `tacticalUtility` and their Charmed equivalents (including two shorter heritage names) deal zero direct damage. These rules supersede legacy damage, Slow and dust descriptions for those moves. The in-game maneuver list and Charmed descriptions read it directly. Damage over time, repeated strikes and the remaining damaging moves are outside this pass.

- Match the action on both sides. Five moves retain Slow, including Reedbank Mudscreen. Crosswind and Floodgate Turn cause Dizzy even against ordinary targets. Rank alone does not decide the condition.
- Blinding Dust excludes the caster from direct targeting for 2 seconds. Area attacks still connect. Smokecloud also applies Weaken for 4 seconds. Skill Block can stop the hostile effect independently of the caster benefit. Allied Rally gives other nearby companions +15% movement and +8% basic attack speed without spawning reinforcements.
- Interrupts search 80 units around the aim point for one eligible unfinished preparation. Only cancellation incurs 0.5 seconds of recovery. Idle targets, completed casts and blocked attempts incur none.
- Root and Silence may refresh without a new lockout or diminishing returns. Watch consecutive applications in mixed groups during playtesting. Also check the readability of simultaneous badges on phones.

### Terrain impact

All damaging knockback skills, including the inward pull of Implosion, and the three pushes below use one rule. Apply displacement resistance first. On physical collision, multiply the caster’s ordinary basic attack power by the remaining blocked distance divided by 50. Partial distances count continuously. A wall blocking 25 units adds half a basic attack. Blocking 150 units adds three. The original caster retains credit for sideways movement and pulls. Ordinary outgoing reductions including Weaken and Slow apply. There is no primary-hit multiplier, separate critical roll, second armor minimum or per-skill impact cap.

| Maneuver | Push distance | Immediate impact without resistance | Concussion on collision |
|---|---:|---:|---:|
| Shield Reposition | 55 | 110% | 0.75 s |
| Crosswind | 90 | 180% | None |
| Drowned Keeper’s Floodgate Turn | 100 sideways | 200% | 1.5 s |

The three maneuvers above cause neither injury nor Concussion in open ground. Damaging skills retain their own direct hits and existing Concussion triggers, durations, resistance and recovery grace. Block and immunity prevent the push. Invisible encounter boundaries, forced scatter, grabs, continuous tethers, the Rogue’s control-only shove and environmental traps do not earn this impact damage.

The shared resolver also handles hostile shoves, Wedge, the slab, Double Refraction, Crypt and Ridge pushes and Crag’s Bad Deal. Bad Deal retains 3 seconds of Dizzy and adds no Concussion. Direction comes from the skill, including off-center bursts. Test close walls in narrow rooms during playtesting.

Each critical extends one primary duration. Values below are added seconds. A composite uses the first applicable effect in the order interrupt, Silence, Root, Rally, cover, Wither, Weaken, Dizzy, Slow, Haste, ward. A guard attached to Rally follows its window.

| Effect | I | II | III |
|---|---:|---:|---:|
| Successful interrupt recovery | 0.10 | 0.20 | 0.30 |
| Root or Silence | 0.15 | 0.35 | 0.65 |
| Dust cover | 0.15 | 0.30 | 0.50 |
| Slow, Dizzy, Weaken or Wither | 0.20 | 0.50 | 1.00 |
| Rally, Haste or ward | 0.30 | 0.75 | 1.40 |

Run `node tests/tactical-utility.test.cjs` for the release matrix, paired critical calculations, block, targeting, refresh, guide and icon checks. `node tests/rogue-charm-heritage-night.test.cjs` exercises Charmed casts. These are synthetic checks. Encounter balance and device acceptance remain open.

## Combat warning ceiling

From dev.376 each combatant’s individual warning lasts at most 1.25 seconds, the longest current hero charge. Shorter warnings keep their duration. Rematches apply their original scaling before the ceiling. Each stage of a combo gets its own warning. The limit includes anonymous cast bars, summons, recovery casts and tactical maneuvers. It does not shorten cooldowns, recovery after impact, projectile travel, lasting effects or trap activation frequency. Environmental trap warnings follow the same ceiling, including the fallback. The five regional warnings remain at 0.80–0.93 seconds. Control effects can still pause a countdown.

## Basic attacks during skill preparation

Bosses and captains use a continuous basic attack cooldown. A melee swing or ranged shot can coincide with a special starting or landing. Preparation, chained stages, interruptions and special recovery preserve the basic clock. A basic leaves the special clock alone. The previous fourth-special scheduling rule is retired.

The current combat target must be alive, within basic range and reachable under the ordinary sight and cover rules. The basic cannot start a pursuit, redirect the special or restart its countdown. Existing mobile maneuvers keep their own movement rules. Bosses and captains retain their explicitly mobile casts and covering withdrawals.

Regular monsters, Guardians and Ringleaders continue pursuit, ranged spacing and tactical retreat during preparation. Roots, collision and normal movement restrictions still apply. Soul Drain travels with its caster. Shadow Pounce keeps its original landing point. They can still use a ready basic against their current legal target. The actor-only cast bar still uses live reach at release. A fixed ground mark stays fixed. Charged companion and pet skills likewise allow ordinary attacks on their intended target while they hold position. They keep their original charge deadline and interruption checks.

The companion hold ends at release or interruption. It never extends through projectile travel, recovery or cooldown. The skill itself can still move its caster on release. Hero controls are unchanged.

For regular monsters, guardians and Ringleaders, completing a maneuver leaves the remaining basic cooldown intact. The old 0.80 s or 1.05 s recovery no longer replaces it. Tactical starts remain at least two seconds apart per actor. That limit applies only to tactical maneuvers. Night skills and heals use their own timers. Since #1140, a withdrawing Wraith can start Soul Drain while its basic is recovering. Explicit control effects can still delay actions.

Hostile ranged basics fire immediately and use a 1.15 s base interval from dev.407. A frenzied Ringleader uses 0.69 s before night and leadership bonuses. Projectile flight, friendly ranged timing and melee intervals are unchanged.

## Boss and captain special selection

The [encounter tables and review procedure](ENCOUNTER_SKILL_SELECTION.md#regional-rollout) cover standard, TRUE and Awakened fights. An eligible special can repeat. Each candidate uses the class of its intended target after redirection, with melee and ranged party roles mapped to Paladin and Ranger. Only legal choices enter the draw. A repeated move must still pass its cooldown, range, phase, suppression and encounter checks. Scripted openers, combos, summons outside the draw and independent basic attacks keep their own rules.

## Greenwood wall collision (#1040)

Greenwood wall segments block sight and projectile paths within 11 units of their center line. This covers the gap between sight samples spaced up to 20 units apart. Walking clearance, wall art and hostile garrison firing privileges stay unchanged. A manual skill can still queue an approach without spending mana or starting recovery. Run `node tests/friendly-wall-release.test.cjs` for the Skeleton Watch wall and gate cases.

## Lifebuilder at the Greenwood wagon

Owner decision, 31 December 2026 · dev.424. Keep the three skeletons at their current posts until a future balance review. The Lifebuilder and the three workers share combat alerts. Their distinct pack IDs preserve individual respawns and permanent captain surrender. The captain aura still reaches the workers. At level two and above, engaging either side alerts the other under ordinary encounter rules. Overtime selects only idle eligible skeletons, so up to three more can join from nearby. No automatic alert of the neighboring pack.

At level one the natural crew waits for the hero, even after the opening kill. A deliberate attack interrupts the fight before damage. The Lifebuilder mistakes it for cutting in line to buy stones. He approaches and speaks once in the selected language. If blocked, he speaks after 2.5 seconds. Cancel their attacks and targeted shots without clearing unrelated combat. The merchant remains available. No surrender, kill, reward or carriage unlock. The truce survives Continue through the existing discovered flags and ends on reaching level two. Developer summons are excluded.

Dialogue check for dev.425 (#1114). The Lifebuilder asks whether the hero came for stones, objects to the queue jumping, then identifies himself as the last customer. Show three paragraphs with a blank line between them in both languages. The final aside stands alone (“I was, by the way.” / “El último soy yo, por cierto.”). In the merchant menu, verify that the existing conversation about the workers shopping after their shift remains accessible. The intervention has one apology action and grants no mission progress.

Run `tests/master-mason.test.cjs` and `tests/lifebuilder-overtime.test.cjs`. Check actual aura and reinforcement behavior on fresh and restored scenes, in Normal and Nightmare. The historical 180-unit proximity assumption is retired. Wedge uses 120% attack.

From dev.373 the Lifebuilder prefers the hero for his first special and every other special thereafter, subject to range, visibility, territory, town protection, Provoke and Shadow Step. Other casts use normal targeting. Each warning locks its aim once. Movement can avoid the entire strike. Each victim takes at most one direct hit per cast, including at the center of the split. Damage below precedes armor, block, criticals and other modifiers.

| Skill | Warning | Damage | Counterplay |
| --- | --- | --- | --- |
| Setting Out | 1.25 s | 160% | Leave both gold strips before the stones rise. Move around either end before shooting. |
| Double Refraction | 1.25 s | 110% | Sidestep the cyan lane. Its two rays represent one hit. A normal unblocked hit applies 1.25 s of Dizzy including the shared captain bonus and pushes the victim up to 100 units away from the Lifebuilder. |
| Perfect Cleavage | 1.25 s | 210% | Move into a gap between the three violet seams or leave the marked area. An unblocked hit roots the victim for 1.5 seconds. |

The Lifebuilder can repeat any eligible special. He makes one weighted draw per selection using the actor he actually aims at, after target redirection. If a move is unavailable, the remaining moves retain their relative weights. High Polish keeps the same probabilities.

| Target strategy | Setting Out | Double Refraction | Perfect Cleavage |
| --- | ---: | ---: | ---: |
| Paladin, Soldier, melee pet or melee Charm | 30% | 20% | 50% |
| Mage | 40% | 35% | 25% |
| Ranger, Archer, ranged pet or ranged Charm | 45% | 20% | 35% |
| Rogue | 30% | 30% | 40% |

An actor's explicit class takes precedence. Cleavage pressures close formations, barricades slow a direct approach, and Refraction puts skill recovery at risk. After two completed specials, a visible target within Wedge reach gives him time to finish melee recovery before the next special. Leaving that range releases the reservation. See [the encounter review procedure](ENCOUNTER_SKILL_SELECTION.md) for tests and scope.

Setting Out marks two staggered rows together. Each gold strip shows the impact area and the inset stones mark the narrower barricade. After the strike, rising stones push the hero and companions in their footprint directly away from the Lifebuilder, just far enough to clear the rows (up to 52 units). If the outward path is blocked or the unit cannot move, the row leaves room for them. The stones block movement for three seconds even on a dodge. The hero and companions can still target enemies through the stones. A projectile that crosses a standing row is spent, including a piercing arrow. Its cooldown continues. Shots through gaps, enemy fire, Hawk Interception and Arrow Rain still get through. The stones deal no further damage. Each row keeps its longest clear section at release. Occupants, existing barricades and terrain can shorten or prevent construction. Surrender, disengagement and reload clear the stones.

Line blocks still protect allies behind the blocker on impact. High Polish caps any remaining recovery at one second on activation. Warnings stay intact. The [captain recovery rule](ENEMY_TECHNIQUE_COOLDOWN_DIAGNOSIS_20261217.md) has no recurring interval. Basic hammer attacks, Bone Hook, Wedge, Repointing, healing and Mohs Hardness retain their rules. Repointing also uses captain Dizzy. Fragments remain passable.

### Overtime / Horas extra

At 70% HP or below, the Lifebuilder unlocks Overtime until the encounter resets. Healing does not relock it. It starts on the next free action and can start again ten seconds later. The 1.25-second warning occupies a cast but does not advance the offensive rotation, inflict damage or reduce the remaining special cooldown artificially. Three hammer blows follow the simulation clock. An interruption cancels the remaining blows and recruitment, and leaves the cooldown running.

At release he searches once within 900 units of his current position. He calls up to three living, idle field skeletons, including Ringleaders, preferring the nearest workers and reserving a place for an available bow. No whole-pack alert, new spawns or resurrection. Protected, departing, summoned and site-bound units stay out. A living worker with a lethal HP roll remains eligible. A cleared area produces an empty call. Ordinary respawns can answer later.

Responders retain their roles and abilities. They have 30% extra movement speed for three seconds and postpone regrouping during that approach. They can fight near their displaced foreman beyond their usual home leash. Their original home positions stay intact. The call, boost and temporary leash do not survive encounter reset or save restoration. The Frontier overseer's Mandatory Overtime remains independent.

## Earlier changes

> **22 December 2026 · #965** — The [shared combat decisions](DECISIONS.md) supersede older descriptions of Slow as a cooldown penalty, continued cooldown recovery during Concussion and damage-only Weaken. Earlier dated candidate notes below record their original scope.

> **15 December 2026 — historical #934 overlay, Part One subsequently integrated through #959:** Consult the [current workstream index](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) for verified implementation status, binding decisions and outstanding validation. Dreadmaw and Cindermaw have specifically approved cleanse interactions; the [encounter decision record](HERO_SKILL_RANK_BALANCE_20261214.md#universal-weaken-reconciliation-inventory--15-december-2026-binding-decisions-and-historical-source-review) owns those mechanics. Historical entries describe their dated baseline, not independent authorization or current candidate task instructions.

## Projectile contact in #914 · 22 December 2026

See the [combat decisions](DECISIONS.md), [volley geometry](AOE_EFFECTIVE_GEOMETRY_V092_20261116.md) and [charged feedback](AUDIO_SFX_STAGE_CONTRAST_AUDIT_20261116.md). Apply #965 eligibility at contact. #911 orders straight contacts before terrain. Arcs test only the landing spot. Directional volleys remain straight. #910's extra success burst is retired.

[Conditions and healing](#vocabulary-not-every-side-effect-is-a-status-ailment) · [Block](#skill-block--23-december-2026-playtest-in-992). Use the December rules for current behavior. The October and November checks below describe the builds tested.

## Earlier decisions and evidence

#908 included the selected #904 Wither and defense work. Older release and draft references below refer to the dates shown.

> **16 November 2026 — candidate-only damage-tick integrity fix, [draft PR #904](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/904), unmerged/unpublished:** Rogue Skill 4 Wither still consumes its finite real HP-loss budget on simulation updates through the native damage resolver; this is not a new attack/cast or a new critical roll per update. The candidate samples only its generic contact *visual cue* to roughly 0.5-second intervals per affected enemy to prevent simulation-rate glint saturation. It separately keeps tiny periodic Wither budget increments out of the Dark Lord's Royal Taxation count of distinct committed damaging *strikes* and out of hit-counting reactive passives such as Veteran's Instinct, while preserving expiration of the tax mark and genuine damage-based threat tracking; normal hero attacks and each independently landed Ranger/companion arrow retain their genuine per-contact accounting. Rogue Skill 5 charged music-station damage pulses, boss ground hazards and normal debuff durations are unchanged. The existing 40-effect transient queue, Canvas/Pixi cue ownership, English/Spanish copy and v4 save schema remain unchanged. Source-level regression and focused-CI results are in the draft PR; no hands-on browser/physical-device evidence or live release is implied by this note.

> **Owner-directed presentation implementation — Issue #846 / PR #847 (6 November 2026):** Enemy, captain and boss world-space HP bars and nameplates should display only during live engagement (`aggro` and not `returning`) in both full Canvas2D and the Canvas cue overlay above PixiJS/WebGL2; there is no idle boss reveal exemption. The engine may keep `aggro` true briefly while an enemy is returning home after disengaging; the display also hides during `returning` without changing encounter state. Trap footprints, phase cues and inactive markers should appear only when the hero approaches within 40 world units outside each trap's actual hazardous edge (the closest part of a jet lane, not merely its center). This is one constant-time squared-distance check per authored trap in the existing rendering pass, not a per-enemy/companion query or a new simulation scan; distant traps skip costly polygon painting. These are paint-only disclosure rules: existing enemy AI, targeting, status, warning phases, trap contact damage/Slow and saves remain authoritative and unchanged. The distance is a provisional close-reveal parameter, subject to actual playtest fairness and matched-renderer FPS verification. Source implementation, GitHub merge, Pages deployment, and the owner's installed build are separate milestones; consult PR #847 and the exact published/loaded build before claiming any of the latter.

> **28 October 2026 — PT-007 ground-AoE implementation contract (PR #571):**
> Ordinary boss/captain circular ground blasts and parallel non-projectile ground lanes keep
> their authored, target-centered warning and damage footprints even when terrain or scenery
> overlaps them. Characters within those footprints are hit without a separate
> boss-to-character line-of-sight check, subject to immunity/mitigation and explicitly
> authored special mechanics. Physical projectiles, charges, directed attacks and Veyra's
> persistent validated checkerboard retain their separate obstacle/geometry constraints.
> This is a gameplay targeting clarification, not a redefinition of Slow, immunity or saves. Refer to [release state](DEVELOPMENT_STATE.md) for live version evidence.
> See [the bounded design and validation contract](PT007_TARGET_CENTERED_GROUND_AOE_20261028.md).

> **Historical boundary — 19 October 2026:** The pause instruction below applied to that earlier release checkpoint. Apply this mechanical register with [current development state](DEVELOPMENT_STATE.md) and the owner's current authorizations; older verification/rollout notes never authorize new work by themselves.

**Scope:** player skills, companion specials/support, ordinary and ranged monsters,
night threats, ringleaders, captains, normal/TRUE bosses, traps, hazards and tactical
AI. This is a **register of existing mechanics**, not approval for new crowd-control
skills or a combat rebalance. The runtime contract comes from `rules.js` and the
actual owners; skill names, descriptions, sounds and visual cues do not grant effects.

The supported GitHub Pages/PWA game is multi-file. The version-4 save model and
existing procedural/sprite graphics remain canonical. The current implementation,
verification and publication state is recorded in [Development state](DEVELOPMENT_STATE.md).
This historical register does not independently authorize a new testing cycle.

## Historical status-effects completion candidate · 31 October 2026

The implementation follow-up to [audit PR #700](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/700)
and [issue #702](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/702)
makes Charmed ranged-support `charmSupportCd` and hybrid enemy `hybridSelfHealCd`
eligible for the **existing** Slow hit-time cooldown debt. Their already-slowed
per-tick recovery remains unchanged. Ready actions never gain debt; no saved
state or tuning value is introduced. This is an **unmerged, unpublished candidate**
at that checkpoint. For current recovery use Dizzy, including its stack limits. Slow no longer adds debt.

The shared Canvas status layer (also used above PixiJS/WebGL2) presents Mage
and Rogue Hush Silence, Slow with finite/compact stack-number display, Taunt,
Rogue Wither, Fracture and Weaken. Hero and living active companions receive
world Slow cues. Tap the hero for Slow and Dizzy timers. The HP panel omits both effects. Fracture and Weaken
have deliberately different silhouettes. The hero, living companions and enemies each show harmful effects on the left and beneficial effects on the right. Each side has an independent queue of up to four visible rows at the existing icon sizes and 13-pixel spacing. World badges show stack counts directly over terrain without countdowns or background panels. Effects retain their first observed order, including during stack changes or refreshes. Older hidden effects fill vacancies before new arrivals. Expired rows disappear without an overflow counter. Effects first observed together use the painter’s collection order. The order is presentation-only and is rebuilt after loading. The
24-enemy budget, target/boss priority, and absence of icons for instant
shoves, projectiles or other non-status events are retained.

Rogue Hush prevents new eligible non-boss special starts, including ordinary
support, hybrid self-recovery and a Wraith's retreat-cast path. Existing
warnings, tactical repositioning and covering basic attacks, already committed
effects and protected boss phases continue under their original rules.
Its independent temporary producer remains in an unsaved WeakMap. Test pixels
on actual phones before claiming device readability.

## October tutorial and vocabulary · 15 October 2026

PR #308 now includes the complete hero Skills 1–8 and audiovisual sources, Slow
cooldown recovery, charged damage interruption, enemy healing and boss passives.
The #308 consolidation was subsequently validated, merged and published. Later
Community Snapshot additions and limited hotfixes have separate evidence in the
[release handoff](COMMUNITY_SNAPSHOT_RELEASE_HANDOFF_20261016.md). This register
does not certify a fresh whole-game audit. The historical v0.9 findings
below retain their original context; the current table supersedes older hero
immunity, Haste and missing-Silence statements.

**Historical Skill Block player-learning candidate (draft PR [#772](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/772), 3 November 2026):** The existing quick Combat conditions guide gains one shared Skill Block explanation without requiring the Keeper. A pact-qualified Keeper can optionally reveal live single/area, Ranger, Rogue, night and allied companion figures through **Show me the figures**; Controls distinguishes obstructed red aim from on-impact Skill Block. The Canvas/Pixi overlay uses **Blocked! / ¡Bloqueado!** from the active language. These learning additions **passed the exact implementation-head focused CI (#41644175055) and targeted PWA/Pixi browser checks** and were merged through #772. Use the December block rules below for current mitigation.

Players can use **Hero skills → Combat conditions** (Adventure, either Barracks,
or a teacher's Review hero skills), or **Controls → Combat conditions**. That
reference offers one short explanation per selected effect. The Drowned Keeper's
**Conditions and recovery** shelf uses those same definitions, with detailed live
rules behind **Show me the figures**. Its existing pact/availability gate stays.
Skill cards remain concise; teacher purchases, Keeper boss/captain passive records
and observed healer profiles are reconciled without long compulsory NPC lectures.

## Vocabulary: not every side effect is a status ailment

| Canonical concept | Representation and current behavior | Authors / entry points |
| --- | --- | --- |
| **Slow** | Slows movement and reduces ordinary outgoing damage by 10 percentage points per stack, down to zero. Unlimited stacks. Use the authored duration before resistance. No cooldown penalty. Critical damage bypasses the reduction. | `applySlow`, `slowDamageFactor` |
| **Dizzy** | Slows movement and recovery. Add 0.25 seconds before resistance. Cap at four stacks on the party and six on enemies. Additional hits refresh duration without extra debt. Calls for help ignore Dizzy. Critical executions bypass the recovery penalty and Slow damage reduction. Neither bypasses Silence. | `applyDizzy`, `cooldownRecoveryElapsed`, `controlTick` |
| **Haste** (timed self-buff) | `hero.haste` speeds the hero's movement to 125% for Mage and 130% for Ranger Shadow Step during direct input and ordered following. Vaulting Shot moves the Ranger without granting haste. It is not an attack-rate or cooldown buff. | `hero-combat.js`, `engine.js` |
| **Damage immunity / guard** (timed defensive condition) | `unit.immune` blocks `hitParty` damage and **on-hit conditions**. A Soldier's automatic survival guard grants 2.5s while active. The hero overhaul removes the old Paladin/Mage Skill 4 and shared Skill 8 immunity; Paladin stance/wards reduce damage instead. Reapplication does not shorten longer remaining protection. Immunity does not change collision or environmental impassability. | `hero-combat.js`, `party.js`, `combat.js` |
| **Silence** (field-based skill restriction) | Charged Mage Skill 3 creates a zone-bound field for 2–4.1 seconds by rank before critical modifiers. Enemies inside are silenced throughout. The Mage and every party member, including pets, share one 0.75-second deadline from release. Leaving ends exposure. Reentry never restarts the timer. No new skills or heals while silenced. Defer unfinished preparations. Movement, ordinary attacks, launched projectiles and ongoing healing continue. Dizzy can separately impair cooldown recovery. | [Part Two](HERO_SKILLS_PART_TWO_20261219.md), `mageSilenceActive` in [hero-combat.js](../src/prototype/hero-combat.js) |
| **Charged interruption** (cancellation event) | During the authored interruptible preparation (0.65s baseline, with longer selected hero slot 7/8 preparations in #934), cumulative actual HP loss after mitigation cancels at max(6 HP, 7% max HP); lethal damage prevents release. Zero-loss/immunity/mana-only/other-actor hits do not contribute. Completed preparation cannot be retroactively interrupted. No full skill cooldown is paid; 0.5s charged retry recovery applies. Mage Spell Interrupt separately cancels one current enemy warning/aim, preserving later queued attacks. | `recordPartyChargeDamage`, shared transient maps/active clock, shell and post-damage companion completion |
| **Weaken** | Reduces outgoing damage and healing by 10% per independently expiring stack, up to seven. Commit scheduled healing at release. Recipient Wither applies at delivery. | `applyWeaken`, `weakenFactor`, `outgoingHeal`, `healHp` |
| **Fracture** (incoming-damage vulnerability) | Mage Fracture, Rupture and charged Cataclysm add their distinct active percentages once per hit (up to +95% at Rank 8); each has its own expiry and refresh. Skill 4 forms recover independently. Applies to hero and companion damage. Encounter reset and v4 snapshots strip live effects. It does not slow, silence or itself interrupt. | `fractureEnemy`, `damage` |
| **Taunt** (target preference) | Judgment / Grand Judgment draw newly selected eligible ordinary and offensive special attacks toward a living lawful Paladin. Boss durations fixed 3s/4s; committed attacks and fixed/victim-specific mechanics remain native. Implemented #934 amendment: Cindermaw Horizontal Fiscal Equalisation cancels existing Taunt on successful commitment while retaining native healthiest-target selection. No ongoing immunity. | hero tactics, shared targeting and boss special selection |
| **Shield Stance / ward** (mitigation buffs) | Preserve armor ordering, apply musical protection first, then distinct live magical wards multiplicatively in application order (independent expiry, same-source refresh), then applicable physical defense. All protective songs use musical-first precedence within their authored effect scope. Applies to all lawful actors. Stance lasts 8s, disables Skill 1, reduces other outgoing damage to 60%, and starts its 6s base cooldown on end. New Slow duration and new Dizzy debt are reduced by 35%–70% according to rank; existing effects and debt are unchanged. Ward protects nearby living recipients for its authored duration. Neither grants immunity. | `hero-combat.js`, `hitParty`, `engine.js` |
| **Companion Rally** (timed allied buff) | Rally uses the companion command after Sela teaches it. The six Ranger training levels map to power ranks 1–8 through rangerPowerRank in progression.js. Its internal ID is charged slot 4. It gives nearby living companions 15–27% movement and 8–20% ordinary attack speed by rank for 4–5.4s. Rallied allies follow the Ranger’s eligible target. No dash, faster special preparation or special/heal cooldown recovery. No recipient means no full cooldown. Slow remains independent. | hero tactics, party Rally helpers |
| **Dust cover** (temporary direct-target exclusion) | `enemy.rogueDustCoverUntil` is an absolute encounter-clock deadline. Hostile cover drops direct target locks. Allied cover uses the temporary `cover` status. Both prevent direct targeting and **remain vulnerable to area attacks**. This is neither invisibility nor total invulnerability. | Blinding Dust and other cover maneuvers, `tacticalHidden`, `tacticalDirectTargetable`, `tacticalDropDustTarget` in `combat.js` |
| **Forced scatter** (timed control override) | Thornfang's Packbreaker Howl moves the struck hero/companions outward during a transient **0.6s** control override. Direct hero input, manual orders and companion AI cannot cancel it during that interval; world collision and bounded boss leash exceptions still apply. No saved status is created. | `tacticalBeginScatter` / `tacticalAdvanceScatter`, `engine.js` |
| **Shove / sweep** (instant displacement) | Ordinary hero, hostile and companion shove/scatter/sweep hits share collision-safe displacement with no hidden speed-time cap; preserve encounter leashes for hostile targets. Shield Stance reduces newly received ordinary pushes by 35%–70%. Eligible ordinary knockbacks inflict Concussion for 1.5–2.9s by hero skill rank, or authored enemy/companion durations; active effects do not refresh and grant 1.5s post-recovery grace. Since #934 a full cleanse removes Concussion without discarding recovery grace (early recovery starts normal grace). Cooldowns pause. Active treatments continue. Movement stops and only already-ready critical actions can proceed. Boss recipients are provisionally exempt from this hard control. Solid terrain adds one basic attack per 50 blocked units after resistance for qualifying skills. See [Terrain impact](#terrain-impact). Both are transient/no new save fields. Thornfang's special forced scatter remains distinct from ordinary knockback and Concussion. | Rogue move and signature resolvers, `engine.js` |
| **Charge / leap / pursuit / withdrawal** (actor motion) | An enemy moves along a marked trajectory or repositions/retreats; charge contact can deal damage. These are movement actions by the **attacker**, not automatically knockback or paralysis of the target. | `boss-combat.js`, `engine.js`, `rules.js` |
| **HP siphon** (damage-dependent recovery) | Cinder Spitters, eligible supernatural boss attacks and Wraiths regain **15% of HP actually removed**, after mitigation, immunity and overkill. Each successfully hit living party member contributes; healing cannot exceed attacker max HP. This is not a persistent status on the victim. | `hitParty` in `combat.js`; `ashFeeding` and `vitalitySiphon` rules |
| **Independent self-recovery** (warned heal action) | Abyss Dragon's Ember Renewal heals 8% max HP; Ash Sentinel's Ash Reforge heals 10%, when below 60% HP, on their 24s/28s independent cooldowns. They are not damage or siphon effects. | `bossRecovery` and `boss-combat.js` |
| **Ranger Heal / recovery over time** (support effect) | Ranger healing can restore the hero or wounded **living** active companions over its duration; it cannot revive fallen units. Field Treatment automatically selects one eligible patient. Party Heal is the manual charged form (MASS / GRUPO, default L) and treats eligible party members in range. H commands a companion healer separately. One single-target heal and one Party Heal can coexist in either order, including during lingering care. Paladin/Mage Skill 3 are shield/interrupt instead. | `party.js`, `hero-combat.js` |
| **Enemy support healing** (#976) | Ordinary ranged healers choose one patient, including themselves, within 400. A single 7s cooldown covers every rank. Over 5s they restore 75% of the initial deficit to regulars and Ringleaders, half the deficit to captains, or a scaled 5% of max to bosses. Ranged Ringleaders also pulse 10% max over 5s within 400 on an independent 8s clock. Silence blocks casting. Dizzy affects readiness. Hybrid Recovery and authored captain/boss casts stay independent. | `enemySupportHeal`, `advanceEnemySupportHeal`, `enemySupportHealing` |
| **Patches, traps, rings and other hazards** (world effect) | Warned geometry can deal direct or periodic damage; certain patches add on-hit Slow. A hazard has its own timer, geometry and hit/tick accounting: it is **not itself** a status condition. | `boss-combat.js`, `combat.js`, `engine.js` |
| **Rally, summon, phase guard, frenzy, threat and burst compression** (AI/encounter modifiers) | Tactical rally changes engaged defenders' pursuit; summons add actors; captain/boss guards and frenzy adjust combat parameters; threat and burst compression affect AI and damage. These are **not** debuffs on the hero. | `engine.js`, `boss-combat.js`, `combat.js`, `rules.js` |

## Source-to-effect audit (attacks, traps, environment and support)

The audit must start from **every gameplay source** that can change an actor's
health, position, speed, control, target eligibility or recovery—not only the
list of named skills. The same condition semantics must be true whichever
source caused the state change.

| Source family | Resolved effects and exclusions | Owner |
| --- | --- | --- |
| Hero skills | Mage Frost, Ranger Arrow Rain and the second automatic Ranger arrow in each same-target combo apply Slow. Arrow Rain drops one pair per landing point. Each arrow deals half damage, shares the flat armor deduction and damage floor equally, and applies one Slow stack on an unblocked hit. Both stacks share a timer of 2 / 2.4 / 2.8 / 3.4 seconds at armor training I–IV. Ordinary pursuit speed is halved once. Each stack reduces noncritical damage by 10%. Eight decorative arrows cover the full radius in standard and optimized modes. Reduced motion omits them. Shadow Pin roots even during fatal HP drain while visible HP remains. Mage Skill 3 interrupts or creates a bilateral field with a shared 0.75-second friendly window; Skill 4 Fracture/Rupture and charged Skill 8 Cataclysm increase damage received additively. Paladin Weakens, taunts and protects through stance/wards; implemented #934 repertoire revision restricts Weaken to both Skill 2 forms and charged Skill 5, replaces charged Skill 7 Weaken with radial knockback, and removes charged Skill 8 Weaken; the approved universal layered hierarchy above supersedes historical nonstacking policy. Ranger Skill 4 owns Shadow Step and the separately taught Rally command, Skill 6 repels on tap or vaults on charge, and Skill 3 heals **living** actors. No reworked Skill 8 grants immunity. Other attacks can damage or cleave without applying a condition. | `hero-combat.js` / `combat.js` |
| Companion actions | Soldier survival guard briefly makes the Soldier immune; Ranger party support applies a timed Heal. Power Strike, Triple Shot, Holy Cleave and Piercing Volley are damage/area skills, **not automatic stuns, blinds or roots**. Doctrine and Recall are commands, not status ailments. | `party.js` / `rules.js` |
| Ordinary/ranged enemies | Reedbeast and Mireling spitters apply timed Slow on successful projectile contact. Ash-beast cinder attacks can feed HP to the attacking spitter; spectral Wraith projectiles may siphon HP. For the 50 tactical maneuvers, hostile effects require successful contact. Caster protection resolves independently. See [Tactical maneuvers](#tactical-maneuvers). | `engine.js` / `combat.js` |
| Night encounters | Wraith Soul Drain hits an area, adds Slow and siphons actual lost HP in cooldown-only mode. Stalker Shadow Pounce moves the attacker to a warned landing location and can Slow on successful area impact; it does **not** automatically force the victim to move. | `engine.js` / `boss-combat.js` |
| Boss/captain attacks | Outside the move-specific tactical table, hostile control routed through applyHostileControl uses Dizzy for Ringleaders, captains and bosses, including qualifying patches. Regular sources use Slow. Check the actual caster and resolver even when the field is named slow. Charges and landings move the **attacker**; summons add enemies; phase defense and tactical rally alter combat behavior. Normal/TRUE variants use the existing profiles. | `rules.js` / `boss-combat.js` |
| **Dungeon trap: spikes** | Warned radial puncture; a valid hit applies brief **Slow** (35% of region's seal duration) and secondary HP damage once per unit per cycle. No Bleed or Stun. | `dungeonTraps` / `updateTraps` |
| **Dungeon trap: jet** | Warned flame lane; a valid hit attempts **collision-safe perpendicular knockback** out of the jet lane and applies secondary HP damage, but no Burning/Slow state. | `dungeonTraps` / `updateTraps` |
| **Dungeon trap: seal** | Warned radial hit causing HP damage **and timed Slow** if the hit is valid. No hard root, silence or disable. | `dungeonTraps` / `updateTraps` |
| Side-dungeon traps | Exactly the same spike, jet and seal resolvers and **the exact same regional timing, damage and geometry as the main boss dungeon and outdoor sites**; no generic side-dungeon fallback. | `sideDungeons[].traps` / `sideDungeonTrapTuning` |
| Outdoor encounter-site traps | The same spike/jet/seal semantics with region-specific trap tuning and authored mini-site positions. A cleared mini-site no longer contributes active traps. | `outdoorMiniTrapKinds` / `outdoorMiniTrapTuning` |
| Boss persistent hazards | Timed patches and expanding rings cause their authored damage; **only patches explicitly marked Slow** apply it. Non-ring persistent patches can hit once per tick, while an expanding ring records one hit per target. Both preserve obstruction and warning geometry. | `resolveArea` / `updateProjectiles` |
| Recovery, sanctuary and consumable services | Refuge/town regeneration, resting and healing services restore HP or clear effects through existing systems. Preparation Tonic modifies max HP temporarily; it is **not** a hostile debuff. Recovery does not resurrect a fallen companion except through explicit recovery services. | `engine.js` / `party.js` |
| Terrain and scenery | Solid walls, rivers, ravines and other collision obstacles block movement/navigation; cosmetic flames, ash, terrain materials, sprite/aura effects and telegraphs do **not** cause damage or a status just because they look dangerous. Only an explicit resolver supplies damage/conditions. | `navigation.js` / `world.js` / `renderer.js` |

The trap activation-frequency decision is audited separately in
[`TRAP_ACTIVATION_CYCLE_V09_AUDIT.md`](TRAP_ACTIVATION_CYCLE_V09_AUDIT.md).
The historical once-per-activation contact latch remains active for v0.9; no
unreviewed periodic-damage redesign is part of this pull request.

### Trap lifecycle and source-specific acceptance criteria

The trap catalog is **spikes, jet, seal**. Each active trap provides a
`warningTime`, `activeTime`, `cycleLength`, geometry and region-specific
`damageFraction`. All three contexts—main dungeon, region-matched side
dungeon and outdoor mini-site—now reuse **one regional profile**, from
5.5% to 8.5% of victim maximum HP per valid hit before mitigation.
Warnings range from 0.93 s in Crypt to 0.8 s in Citadel, cycles from
3.4 s to 2.7 s, and active windows from 1.0 s to 1.2 s. Seal Slow
remains 2.5–3.5 s; Spike injury Slow is 35% of that duration.

At the start of the warned phase there is no damage or Slow. During the
active phase, the shared `hitParty` path applies mitigation and immunity
before an appropriate on-hit Slow or collision-safe jet blast. Traps target the **hero and living active companions**—not monsters,
passive scenery or escorts. A hit-record key tied to zone/layout/index/cycle
allows at most **one attempt per trap per eligible unit per activation cycle**;
the attempt is consumed even if the unit is immune. The next cycle
re-arms the trap, independently for the hero and each living companion.
Spikes intentionally derive a shorter Slow from the same regional `slow`
duration; jets never inherit Slow and instead shove. Peace mode and supply-room
exceptions disable these hostile trap sources.

**Separate mechanisms:** physical world collision prevents passage;
hazards and trap pulses resolve HP damage; on-hit Slow changes movement
and ordinary outgoing damage; scatter overrides controls; dust cover prevents direct targeting.
These must not be collapsed into a generic “disabled” state.

The companion/Hero and dungeon/side/outdoor trap matrix is exercised by
`tests/combat-trap-sources.test.cjs`, including both Normal and Nightmare
modes, telegraph safety, per-cycle hit accounting, immunity, independent
victims, Slow stacking and actual geometry. The static source inventory
asserts that every authored trap kind is recognized. This guards against
future poison/burning/stun effects being silently inferred from art or names.

### Testers' observable contract

A player should be able to tell whether a hazard will merely damage them,
Slow their movement, force displacement, prevent attacks, or prevent
target selection. If the actual condition is not visually legible, log an
**effect-feedback/UI finding** separately from the implementation bug.
The current renderer has immunity/haste/support cues plus true-state hero
status glyphs and self-tap timers. Silence and charged
interruption have distinct cues. Their readability, seal warning-versus-active
phases, knockback direction and Goblin dust expiry remain deferred desktop/phone
acceptance checks; source implementation is not visual certification.

### Existing authoring keys (keep names stable during v0.9)

- **`slow`** may be a *boolean* on an attack/hazard, a *number of seconds* on an actual unit, or a duration in a charged Mage skill definition. **`slowDuration`**, **`slowSeconds`**, and **`projectileSlow`** are authored duration settings, not separate statuses. Call `applySlow(unit, seconds)` at resolution; do not assign an on-hit Slow from presentation events.
- **`immune`** is remaining protection time. It does not make an actor disappear from targeting or grant passage through solid geometry.
- **`blinds`** configures the *caster's dust-cover window*; the target is not given an accuracy debuff. Naming this "blind" to players would be misleading without that distinction.
- **`scatter`**, **`sweep`**, **`shove`**, **`dash`**, **`pivot`**, **`withdraw`**, **`bind`**, **`rally`** and **`snare`** are tactical move/effect identifiers. Read the named maneuver in `tacticalUtility` before inferring a condition from its movement style. A maneuver can protect its caster, affect opponents or do both.
- **`manaDrain`** is a **legacy, dormant authoring field** in cooldown-only mode (`resourceMode.manaEnabled = false`). Do not strip it: historical MP mode must remain reversible. The active siphon logic is based on real HP loss, not mana loss. See `COOLDOWN_ONLY_COMBAT_MIGRATION.md`.

## Author direction — condition-first environmental traps (10 October 2026)

**Design principle confirmed:** Environmental traps should chiefly express the status
or forced-movement consequence suggested by their physical or magical identity.
Damage is supporting pressure, not a substitute for that identity. This direction
does not silently approve additional named ailments or a new damage balance.

**Current implementation versus candidate design (do not confuse these):**

| Existing visual | v0.9 branch implementation | Remaining visual/balance review |
| --- | --- | --- |
| Rising **spikes** | Brief injury **Slow** on valid contact (35% of region's seal Slow), secondary HP damage | Verify movement impairment reads as a puncture effect. No Bleed/Root/Stun. |
| Long lane of erupting **flame jets** | **Perpendicular blast movement** toward a clear lane if unobstructed, secondary HP damage | Improve blast cue and assess safe landings under crowding. No Burning status. |
| Diamond-shaped **magical seal** | Longer regional **Slow** (2.5–3.5 s), secondary HP damage | Clarify that movement and ordinary outgoing damage are impaired without interrupting a cast. Do not turn a slowing seal into a hard Root. |

The mappings are **implemented on this branch** as a playtest balance proposal.
The author specifically set Citadel warning at 0.8 s, requested proportionally
longer warnings in earlier regions, substantially faster cycles and longer
active windows, and clarified that side dungeons inherit their region's
profile. The derived proportional values, halved raw per-hit damage, short
Spike Slow and safe jet displacement are implementation choices for beta
review, **not separately author-approved final numerical balance**.
The once-per-unit-per-trap activation latch remains unchanged.

When implementing, keep common rules: effects only on eligible living hero/
companion targets after a valid hit; immunity prevents damage and secondary
effects; Slow stacks by longest remaining duration; shove respects solid
collision and must not force unavoidable entry into another trap or across an
impassable edge. Cover stationary victims, moving victims, overlapping traps,
late-entry, party AI, pause, save/import, and both control schemes in regression
and browser tests. Show the actual effect to players instead of relying on
the visual similarity of different hazard shapes.

Status-first trap revisions on this branch are an explicitly bounded
gameplay change for v0.9 rather than an undocumented housekeeping fix. Existing trap warning, layout, safe routes, party survivability
and v5 save continuity are release constraints.

## Global conditions contract

1. A condition with on-hit semantics is applied **only after the hit succeeds**, not merely because its telegraph overlaps a target. Immunity blocks both damage and the on-hit condition. Lethally struck companions must not retain a fresh Slow.
2. Each valid Slow adds one stack. All stacks share an expiry. The duration is `Math.max(remaining, newDuration)`; a shorter reapplication never cancels a longer one. Durations are finite, positive seconds. Status timers count down in active simulation, not while the game is paused.
3. Separate **damage eligibility**, **target eligibility**, **movement control** and **collision**. Dust blocks direct targeting but not AoE. Thornfang scatter temporarily overrides orders but preserves collisions. Immunity blocks on-hit damage/debuffs but not map geometry.
4. Temporary tactical maps, dust cover and scatter do **not** persist across zone return, defeat or save restore. Existing v4 keys and legacy mana fields remain compatible. Recovery, heal cooldowns, and character training are separate persistence concerns.
5. Live balance is authored in `rules.js` or its existing subsystem table. Do not change slow strengths, class skills, warning lengths, boss healing amounts or chase rules incidentally while fixing condition bookkeeping.
6. Visual and audio descriptions must reflect the actual resolver. An animation called a "bind" does not prove immobilization; a draining attack in active cooldown mode may mean **HP siphon**, not MP drain.

## Historical v0.9 findings · before the hero overhaul

- **Corrected on this branch:** Immediate boss AoE, periodic slow hazards and trap seals previously could Slow an immune unit despite `hitParty` rejecting the hit. These now require successful damage resolution and a living victim; trap and hazard Slow also preserve longer existing durations. `combat.js` centralizes timed Slow application.
- **Corrected on this branch:** A shorter hero defensive cast could replace a longer existing immunity. Reapplication now preserves the longer remaining duration, capped at the existing four seconds.
- **Corrected on this branch:** Ranger Haste had a 125% movement multiplier for direct movement but not movement orders. Ordered movement now uses the same multiplier.
- **Already intentional:** Goblin dust does not prevent AoE; enemy charges are attacker movement; all enemies have role-appropriate tactical moves/signatures; Thornfang scatter temporarily overrides hero/AI controls, but ordinary shove does not.
- **Already intentional:** MP drain is dormant, active Wraith/supernatural/cinder siphon is HP-based, and Dragon/Sentinel use independent recovery skills. No retune is authorized.

## Historical v0.9 validation scope

The original `tests/combat-conditions.test.cjs` covers Slow/immunity interaction across Normal and Nightmare immediate areas, recurring hazards, seals, duration stacking, companion death, defensive buff refresh, and dust-vs-AoE. The existing `rogue-integration`, `cooldown-healing-contract`, `dungeon-pressure`, `targeting`, `rts`, `cooldown-only` and browser suites belonged to that historical plan. Use [current focused checks](../AGENTS.md) for new work.

The older certification plan included desktop Chromium, phone Chromium/WebKit, existing-v5-save reload/import, PWA upgrade/offline, and a manual representative Normal/Nightmare/TRUE encounter pass: Mage frost/Silence/Fracture, Ranger Haste/Rally, Paladin stance/ward/Weaken/taunt, Soldier guard, spitter projectiles, Wraith siphon, boss slow patches, Goblin dust, knockback/scatter near walls, and trap seals. Verify hostile/status feedback remains legible at gameplay scale and on phone. Automated tests are evidence, not a substitute for practical control and clarity checks.

**Earlier general condition inventory before Shadow Pin:** mind control, hard root, fear or universal stealth. Concussion is the explicitly authored short hard-control exception. Silence and Paladin enemy taunt are now explicitly authored above; ordinary slowing seals still do not silence or hard-root. Do not promise testers these effects solely because an attack name implies them. New conditions should first define target types, application eligibility, timer/stack rules, immunity interaction, UI/audio notice, save lifecycle and regression coverage.

## Skill Block — 23 December 2026 playtest in #992

**#970 published · 23 December 2026.** Resolve each straight attack from the source outward. The first successful Skill Block leaves the blocker taking 25% of their own hit and ends that lane, including its linked effects. A charging attacker stops at contact. Each subsequent pass, parallel lane or separate projectile resolves independently. A miss or immunity alone does not count as a block. Cones and circles resolve per victim. Arrow Rain now checks each of two simultaneous arrows separately for each victim. Preserve critical bypass, existing eligibility and the separate Mage chain redirection rule. Radiant Cross resolves each of four arms independently on each pulse. Keep the eight distinct targets per cast, selected first then nearest. Resolve admitted contacts from the center outward. Overlapping enemies count once per pulse on the best-aligned arm, with aim order breaking ties. Clip the visible arm at the blocker and check all arms afresh on pulse two.

**Tactical withdrawal · #970.** Escape and movement toward nearby or distant allies use ordinary movement speed with the same burst and recovery as pursuit. Ordinary enemies use the [role-specific burst durations](#enemy-pursuit-and-withdrawal). Changing routes or switching between pursuit and withdrawal never grants a second burst. Slow or Dizzy halves speed once, including during a burst. Preserve mounted and nighttime bonuses, the separate withdrawal damage protection and the call-for-help exception.

**Paladin basic block · #970.** Basic block is an independent additional effect of Fortitude. Existing HP and armor growth and their inheritance remain unchanged. Basic block starts at 20% at level 1 and increases by one percentage point per level gained. Only noncritical enemy melee and ranged basics qualify. A successful block prevents 75% of remaining damage and linked effects. Keep armor effectiveness and Skill Block separate. Shared Training passes 20% per rank of the full chance, including the base, only to Soldiers, melee pets and lawful Charmed melee allies. Current and fallen Paladin knowledge uses the current hero level. This grants no block to a successor hero. Skill Block chances stay unchanged.

The merged Skill Block system does **not** change ordinary basic
attacks, autoattack combo finishers, physical projectile collision, ground
warning geometry, line-of-sight eligibility, immunity or Reversal. A legal
single-target hero/companion skill grants an enemy a configurable 20% block
chance; a legal area skill grants **each** affected enemy its own independent
30% check. Ranger hero skills use 15%/25%, and Rogue Bard performances bypass
the Skill Block check. No existing playable hero gains Skill Block; future Strategist Dodge remains separate.

Hostile monsters, active boss pets and Charmed monsters gain five percentage points at night. Ordinary Soldiers and Archers keep their daytime chances. Critical skills bypass the check.
A successful Skill Block reduces the damage of that impact by **75%** after armor and wards. The remaining 25% can be lethal and enters rolling HP. Block still prevents linked statuses and on-hit benefits, including Stay Alive. A status-only skill has no damage to pass through. The Mage chain redirects subsequent reachable hits at normal damage without another block roll while the blocker survives. The game displays
a brief local **Blocked!** over the defender. Probability values reside in
`R.skillBlock`; the extra RNG stream is separate and save-v4 compatible.
The detailed acceptance boundaries are in
[SKILL_EVASION_OWNER_CONTRACT_20261101.md](SKILL_EVASION_OWNER_CONTRACT_20261101.md).

**Sprite-scope source review:** PR #760 edits `rules.js` only to add a
skill-block balance table, and `renderer.js` only to add a bounded combat
`Blocked!` overlay cue. Neither change adds or renames a sprite, art family,
palette, asset key or loadout. The independently enumerated sprite-scope
catalog and visual identities remain unchanged; only the two current
source-file fingerprints in `docs/evidence/SPRITE_SCOPE_RECONCILIATION.json`
are refreshed. Historical sprite approvals and receipts remain intact.

**Status:** Skill Block was implemented in [PR #760](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/760), merged into `main` on 3 November 2026 at `42bed35fd5dad6b68cc44a19bd453fb8a733f9ea`, and passed the exact-merge [focused validation and GitHub Pages publication](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41637089826). This is technical publishing evidence, **not** proof that a physical device received or validated the update. Its player-learning UI, English/Spanish feedback and optional Keeper figures were
subsequently merged through [PR #772](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/772).
The owner-approved [Skill Block player learning design](SKILL_BLOCK_PLAYER_LEARNING_DESIGN_20261103.md)
records that work's original baseline; draft PR #761 updates its night-bonus
copy to recognize legally owned monsters without expanding Block to basic attacks.

Owner-approved Rogue Skill 5 music fields now follow the Rogue instead of remaining at the casting point. Two independent active fields may overlap; line of sight, radius, pulse cadence and positional protection continue to apply. Their persistent gold/violet boundary is rendered by the shared Canvas overlay.

## Melee protection for ranged healers

When a ranged healer takes damage, the nearest eligible melee packmate within 220 units can switch to the actual attacker for the existing four-second under-fire window. Later hits refresh the choice. Only engaged ordinary monsters, Guardians and Ringleaders respond. The attacker must be visible, alive and within the defender’s normal territory. Taunt, Provoke, committed moves and retreat keep priority. The response adds no damage, movement or healing bonuses and creates no saved state.

A mixed Ringleader pair from one active wave also qualifies when neither has a pack. The protection check uses the existing wave key. It does not change pack membership, wake idle enemies or connect different waves.

## Guardian and Ringleader maneuvers

Ranged regular monsters, Guardians and Ringleaders use basic attack range to select tactical maneuvers. This means 320 units in the open or 416 when fortified, including covering maneuvers and decisions after regrouping. Impact areas, melee reach, line of sight and ally recruitment distance stay unchanged. Targeted Guardian and Ringleader moves check reach again at release using the current position. An out-of-range attempt spends no maneuver cooldown or control roll. A target can still escape after the warning begins. Fixed ground marks, caster-centered sweeps and basic attack ranges retain their own rules.

The dev.448 movement rule supersedes the preparation hold in #1085 for regular monsters, Guardians and Ringleaders. Boss and captain movement stays independent. The two-second tactical minimum remains in effect even on instant withdrawals.

Withdrawal maneuvers start without a warning. Guardian Covering Withdrawal grants its 20% ward for three seconds immediately. If closer than 250 units, the Guardian dashes away from the original attacker at 700 units per second, stopping at 250. While that ward remains active, closing to 150 units triggers another dash to 250 without renewing the ward. Normal backpedaling pauses between dashes. It checks the attacker’s position each tick and takes only the remaining distance on the last step. Starting at or beyond 250 grants the ward without moving. Basic attacks remain independent. Terrain, roots, Hawk Interception and loss of the attacker can end the retreat early. The three damaging withdrawals use the [adjusted damage budget](ENEMY_SKILL_DAMAGE.md#rogue-signature-shared-and-fallback-damage). Separate sidestep signatures and other warned moves retain their preparation.

Mixed waves (#1052) store the first role separately and use the second kill for encounter identity. The first role, spawned actors and replacement dungeon defenders now copy projectile control with the other role fields. Older pending and live spitters recover missing values from the matching native projectile when spawned or restored. Explicit values survive. Mireling and Reed Beast spit carries 1.6 seconds of control. The ordinary rank applies Slow and the Ringleader applies Dizzy under the normal control rules. This covers pending and already active waves in existing saves. See `tests/enemy-maneuver-wave.test.cjs`.
