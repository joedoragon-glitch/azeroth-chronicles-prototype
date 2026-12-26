# Gameplay and world decisions — consolidated by subject

## 26 December 2026 — Progress across prototype updates

Save what the player has accomplished and use the installed game for current artwork, rules and content. New runtime fields stay out of saves unless explicitly selected. A tree or monster redesign, skill tuning, new combat effect, an additional quest or a new dungeon should leave existing campaigns playable. Protect level, equipment, crowns, companions, rescues, quest rewards and encounter outcomes. New durable mechanics need a starting value for existing campaigns and a round-trip test.

v0.9.2 is a functional completion and stabilization milestone during development. Joel will decide when development moves beyond the prototype. That milestone has no assigned version. A clean start at that point is a possibility for a future decision. No release number, date or completion flag triggers another reset. Any exceptional reset needs an explicit owner decision.

## 25 December 2026 — Campaign v5 · #1007 / #1011

The prototype changes save format once. Everyone starts over. Pre-v5 campaigns, checkpoints and exported backups are incompatible. On the first v5 launch automatically remove the known v2 and v4 local campaigns, recovery data and unlocks. Preserve settings, exported files and v5 progress. Announce the reset once in English or Spanish according to the selected language. No manual cleanup or confirmation. Use the installed world generator and persist player changes, encounter state and progression. Do not ship a second world catalogue. This supersedes older compatibility requirements for this transition only. Future changes must retain compatible v5 saves or obtain a new owner decision.

## 23 December 2026 — Skill bars on desktop and phone · #993 · dev.339

Joel approved two rows on both layouts, tactical labels in English and Spanish, numerical recovery with bottom-up fill and short descriptions with inline condition icons. Click or tap the lower row for Normal and the upper row for Charged. Hold for one second or hover with a mouse to inspect. Select the text to open the matching [Skill Journal entry](SKILL_QUEUE_FORMS_DEV139.md). Preserve the eight remappable keyboard gestures, #970 combat rules and v4 saves. Merge and publication authorized after checks. Physical-device acceptance remains open.

## Ranger Part Three · #970 merged

**#970 · 23 December 2026.** A block stops a straight attack or charge at the blocker. In a cone or circle, it protects only the blocker. See the [shared combat rules](COMBAT_CONDITIONS_V09.md#skill-block--23-december-2026-playtest-in-992). Radiant Cross resolves each of four arms independently on each pulse.

**Tactical withdrawal · #970.** Escape and movement toward nearby or distant allies use ordinary movement speed with the same burst and recovery as pursuit. A fresh burst grants 1.5× speed for 1.2 seconds. Changing routes or switching between pursuit and withdrawal never grants a second burst. Slow or Dizzy halves speed once, including during a burst. Preserve mounted and nighttime bonuses, the separate withdrawal damage protection and the call-for-help exception.

**Paladin basic block · #970.** Basic block is an independent additional effect of Fortitude. Existing HP and armor growth and their inheritance remain unchanged. Basic block starts at 20% at level 1 and increases by one percentage point per level gained. Only noncritical enemy melee and ranged basics qualify. A successful block prevents 75% of remaining damage and linked effects. Keep armor effectiveness and Skill Block separate. Shared Training passes 20% per rank of the full chance, including the base, only to Soldiers, melee pets and lawful Charmed melee allies. Current and fallen Paladin knowledge uses the current hero level. This grants no block to a successor hero. Skill Block chances stay unchanged.

Use the [Ranger handoff](HERO_SKILLS_PART_THREE_20261219.md) for the eight pairs, treatment rules and shared combat dependencies. Keep #975 archived. Do not use its branch as a release base or assume its rehearsals verify main. Rogue remains separate.

## Leader Aura and armor · 20 December 2026

[Draft #951](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/951) uses #965's native World probability of 20% and non-hero melee baseline of 0.75 seconds. Party starts at 10%. All four aura benefits coexist.

| Living superior | Radius | Attack | Armor | World crit points | Basic frequency |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ringleader | 400 | 8% | 8% | 10 | 10% |
| Captain | 600 | 13% | 13% | 10 | 10% |
| Boss | 600 | 17% | 17% | 10 | 15% |
| TRUE or Awakened boss | 800 | 20% | 20% | 10 | 20% |

Add one contribution per strictly higher rank in the current zone, including the radius boundary. Exclude neutral, surrendered, returning and dying actors and Arena. Summons keep their own ranks. No self, peer or recursive bonuses. Use one existing World roll at release or its earlier Dizzy reservation. Never reroll projectiles or paid reservations. A ranged basic fires immediately. Divide the full post-shot interval by the leadership rate, including the former aim time. Existing special warnings stay unchanged. Healing amounts, special cooldowns, summon cadence and critical intensity are unchanged.

Use the [audit](https://docs.google.com/spreadsheets/d/1uyKLGvYlzqm26oP4nHvRy9Ji4fwPXEFGDaUugwuKWhA/edit#gid=9527) and `rules.enemyArmor` for combat profiles. Multiply base armor by the summed multiplier and round up once. Match boss family and phase, never displayed level. Awakened defense uses the agreed level 18 schedule even when rematch HP changes. Summons retain at least 75% of the matching defender rounded upward, preserving higher original values such as Veyra’s 62. The regular Crown shield backup retains 63 versus 62 on its caller.

At the armor step use `max(3, incoming − armor × effectiveness)`. Enemy effectiveness is 0.35. Hero class and companion passives remain local. Resolve before existing encounter defenses, shields, Slow and rolling HP. Preserve piercing and direct terrain impact. Joel confirmed on 23 December that Mage and Rogue use the same Wither status. Arcane Compression, Sour Note and Rotten Chorus supply their own uncapped damage budgets, durations and healing suppression. Wither applies armor once to each damage budget at application. Subsequent ticks never pay again. Suppression alone deals no damage. Death Roll also pays once for three beats. Never bake temporary aura into saves, attack stats or Charmed companions.

## Enemy healing · 22 December 2026 (#976, #981)

Joel confirmed 400 units for single-target treatment by ordinary hostile ranged healers and ranged Ringleaders, including their approach decisions. One eligible patient per cast, including self, with a 7s cooldown across all ranks. Ranged Ringleaders first check a separate 400-unit group treatment every 8s. Both treatments run over 5s and can coexist. Use the [combat reference](COMBAT_CONDITIONS_V09.md) for amounts. Preserve sight, pending recovery, rolling HP, Weaken at release and Wither per payment. Captain and boss casters keep their separate 350-unit rules. Hybrid Recovery and Charmed friendly healing remain independent.

## Immediate enemy ranged basics · 21 December 2026

[#985, recovering #979](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/985) implements the owner’s decision to remove mandatory aim. A ready hostile shooter with a legal target fires toward its current position in the same update. This includes hybrids in ranged stance, guards, summons and covering fire. A shot in flight keeps its direction. The owner deferred any new aimed skill. No prediction or homing was added.

The implementation preserves the nominal interval by moving 0.35 s into post-shot recovery alongside the existing 1.15 s. Night tempo scales the full interval. In #951 leadership also scales the full interval. Frenzy, captain and overtime modifiers still apply to their respective portions. Special preparations, projectile speeds, damage, healing priority and friendly attacks retain their existing rules. Check first-shot pressure in play. This entry supersedes prior basic-aim instructions.

## 22 December 2026 — combat accuracy (#914 including #910 and #911)

Straight hostile shots hit the first eligible character strictly before terrain. Exact ties keep roster order. Immunity consumes the shot. Under #965, damage-only shots skip a mortally wounded character. Status shots, including those with damage, can still apply control until visible HP reaches zero. Preserve fatal drain, healing and existing exceptions.

Aimed arcs ignore intervening characters. Check the fixed landing point once at touchdown with the existing contact radius and eligibility rules. Resolve one occupant, using the closest center and roster order for ties. Empty ground is a miss. Terrain and launch permissions still apply.

Directional volleys stay straight for the entire warned distance. Review exceptions individually during monster balancing. None are approved here. Preserve Crypt at 780 and Scornfang at 1,008. Keep the distinct blocked and landed projectile feedback. Retire the additional charged burst, including the last rapid arrow.

## 22 December 2026 — Mage integration (#957 against main after #965 and #984)

Joel confirmed the redesigned Skill 6. Earth Surge interrupts eligible preparations, applies Weaken and grants the Mage Haste. Arcane Compression inflicts Wither. Neither inherits Dizzy from Magic Shot or Focused Beam. Frostbolt and Frostburst use Slow. Only Waterball-transformed Skill 7 chains add Dizzy per landed hit, including legal redirected hits. Use the shared cooldown, critical, resistance and save rules below.

Wither is a shared status. Percentage damage has no absolute ceiling at any rank for any source, including future sources. The inherited Rogue ceilings on #965 are superseded. Keep the Rogue minimum of 3 HP. No new enemy ability is authorized.

| Skill | Maximum HP damage | Healing suppression | Base duration |
|---|---|---|---|
| Sour Note | 3–5% | 30–45% | 8–10s |
| Rotten Chorus | 5–8% | 45–65% | 12–14s |
| Arcane Compression | 5–8% | 30–100% | 3–6.5s |

Each application expires independently. Use #965's recipient check once per delivered dose, including a treatment in progress. Suppression adds up to 100%. Successful renewal can sustain it. Critical Arcane Compression extends the effect without increasing its periodic damage budget. Preserve legal encounter openings and phase effects.

## 22 December 2026 — shared combat rules in #965

Joel moved these rules forward from the Ranger work. Preserve them when integrating Ranger and enemy healing. Do not reapply the outgoing penalty or replace rolling HP with direct HP writes.

- Only Dizzy gains 0.25 seconds before resistance. Slow uses the authored duration. The historical setting name is `slowDurationBonusSeconds`. Issue #983 defers reconsideration of the bonus itself.
- Concussion pauses unfinished combat cooldowns on both sides. Frozen time cannot become Dizzy debt. A critical roll can admit a genuinely ready action during Concussion, but cannot advance a frozen timer, restore an interrupted action or bypass Silence. Preserve the existing reservation and input rules. Ongoing treatments continue.
- Each Weaken stack reduces outgoing damage and healing by 10%, up to seven stacks. At release, commit each scheduled treatment once using the caster's current strength. Later changes to Weaken do not alter that budget. Apply the recipient's Wither to each payment. Instant healing uses both actors' current conditions. Preserve rolling target HP and existing recovery, reset and revival rules.

## 19 December 2026 — combined candidate #965

[Development state](DEVELOPMENT_STATE.md) tracks release status. The following rules supersede earlier tutorial, Heal button, Slow, critical level and Codex instructions for this branch.

- [First Company and the Board](NPE_ONBOARDING_20261214.md) retain existing v4 quest identities. Guide the briefed player to the creek bend. The Captain supplies the first camp. Skipping in the creator or with the Captain makes even the first unbuilt camp cost 20 crowns. Later camps cost 20. Teach the Board through The Cellar Codex, introduce primary quests after the lesson and leave automatic secondary quests outside it. Gathering remains a later first-use lesson.
- [Phone HUD](ADAPTIVE_MOBILE_HUD_IMPLEMENTATION_20261027.md) keeps all eight skills in the lower grid. Remove the touch Heal row and retain automatic healing and keyboard support. The 350 ms charge cue adds no preparation time. Keep Interact range and the left-side commands.
- Slow stacks without limit and reduces ordinary outgoing damage by 10 percentage points per stack down to zero. Dizzy affects movement and recovery, capped at four stacks on allies including the hero and six on enemies. Calls for help retain ordinary timing. Critical actions ignore Slow damage loss and Dizzy delay. The 22 December rule governs Concussion. Silence still prevents skills. Save successful and failed rolls. Keep regular queue and preparation rules without automatic unrequested casts or advance critical hints.
- Base critical chance is 10% for heroes and allies and 20% for enemies. Each of five Codices adds 2 percentage points, or 3 for the Rogue, whose level bonus remains 2 points per level. Shared Training still shares eligible bonuses. Default strength is level 3 for all groups. At all three levels, reuse the enemy skill’s roll for eligible secondary effects. Exact bonuses in [the candidate notes](DEVELOPMENT_STATE.md) await balance feedback.

## 22 December 2026 — Wither and healing received (#965)

Wither reduces healing received by any affected combatant, including the hero, hired and Charmed companions, pets and enemies. This covers direct heals, healing over time, passive regeneration, repair, life steal and transferred healing. Use `healHp(recipient, amount)` for healing. At delivery, cap each dose at missing target HP and apply the recipient’s live suppression once. Independent stacks expire separately and total suppression caps at 100%. Fully suppressed healing cannot rescue a mortally wounded recipient. Life steal and Equalisation still use actual damage inflicted. Suppression changes only what the recipient restores. Keep the original scheduled budgets, cooldowns, cancellation rules and completed-flight requirement for Go-Around.

Rogue Skill 4 (Sour Note / Rotten Chorus) uses `applyWither(recipient, seconds, antiHeal)` with a separate damage budget. A future enemy skill can call the same method after a legal hit, using a fractional reduction (0.30 for 30%). The skill owns damage and hit rules. No hostile Wither skill is assigned in #965. Direct application in tests exercises allied recipients. Conditions are transient and clear on encounter cleanup, defeat or zone change. No save format change.

Preserve revival, progression and encounter resets. Direjaw’s one-time Elastic Rebound at 55% visible HP or below heals half of maximum HP subject to Wither and the normal rolling HP cap. Even full suppression leaves the molt, 20% movement bonus and immediate special readiness intact. The molt does not cleanse Wither or change maximum HP. Dreadmaw’s Ash Carapace cleanses Wither without granting HP. Keep the independent timing and critical execution questions in #982 separate.

Coverage includes `tests/wither-active-recovery.test.cjs`, `tests/wither-recipient.test.cjs` and `tests/weaken-boss-cleanses.test.cjs`.

## 19 December 2026 — Rolling HP and Paladin recovery

Apply mitigated hits immediately to a target HP floor of zero. Discard overkill. Visible life drains smoothly at 20% of maximum per simulation second, including in safety. Healing retains its delivery speed and raises target HP first. AI healing uses target HP. Phases and offensive thresholds use visible life. Combatants can act until visible zero, when defeat and rewards resolve. At target zero, exclude basic attacks, damage-only skills and further damage. Enemy Rogue maneuvers retain their targeting exception. A rescue restores ordinary targeting. Use layered bars without animation effects or skulls. Older v4 saves begin with no pending damage.

21 December clarification — Recall keeps companions following the hero without pursuit. Allow automatic healing and basic counters against already engaged enemies within attack reach and 350 units of the hero. Keep other active skills suppressed, including crowd control. The ordinary Recall counter retains its 350-unit check. Concussion prevents steering and uses its separate in-reach check.

During Concussion, with or without Recall, skip mortally wounded enemies when selecting basic attacks. A rescued enemy becomes eligible again. Preserve critical execution.

21 December — Heroes, companions and enemies can still inflict negative effects or crowd control until visible HP reaches zero. Prefer a legal target with positive target HP. Allow a control skill to use a mortally wounded target in reach when no viable alternative exists. Do not start pursuit for this fallback. Existing areas can affect both groups within their ordinary geometry and caps. A control contact deals no further damage to a mortally wounded target and cannot replace the fatal hit. Keep skill blocks, immunity, range, terrain, cooldowns and Recall restrictions. Healing can still rescue a combatant.

21 December — **Intentional exception for enemy Rogue maneuvers (#965).** Preserve threat priority even when the highest threat is mortally wounded and another viable target is in reach. Until visible HP reaches zero, an attacker can still pursue or kill a retreating monster. Enemy Rogue maneuvers can disrupt that attacker or cover an escape. Their control effects still apply on legal contact without additional HP damage at target zero. Ordinary basic attacks, other skills and the playable Rogue’s songs keep the rules above. See `tests/mortal-control.test.cjs` for the ordinary targeting and contact cases.

On 22 December 2026 Joel confirmed that Sanctuary Oath uses one critical roll for the entire cast. Apply the healing multiplier to each recipient’s own base amount before Wither affects each tick. At rank 8 and critical level 3 the Paladin receives 31.9% of maximum HP and each eligible ally receives 21.75% of their own maximum HP before suppression or overhealing.

Joel explicitly approved separate base cooldowns for Sanctuary Oath (14 seconds) and Last Bastion (20 seconds), superseding the shared Skill 8 lock. Preserve amounts and immediate wards. Capture living eligible allies at release with range and line of sight. Both healing amounts accrue independently over three and five seconds even after recipients move away. No change to other skill recovery.


## 19 December 2026 — Hero queue, dev.321 draft

Hero requests survive brief retreats and Recall. Six consecutive seconds outside combat clear the queue. Re-engagement resets the count. The same window applies before first contact. Menus, pause and background time do not count. Entering protected town, changing zones, dying or reloading clears requests immediately.

If an attack needs a target, give the existing warning once and keep its place within that slot. Other ready slots can fire. A missing target costs no cooldown. A charged request that loses its target must prepare again. Temporary incapacitation suspends dispatch. An actual interruption consumes only the interrupted preparation.

## 19 December 2026 — Single-target control assistance, dev.320 draft

Favor useful recipients on automatic skill targeting. During ambiguous touch selection, consult the next expected queued form. Respect clear touches and existing mid-preparation retargeting. Keep the extra work off the combat tick. See the [Part Two handoff](HERO_SKILLS_PART_TWO_20261219.md) for eligible forms, trial priorities and exclusions. Keep Arcane Cataclysm unchanged.

## 19 December 2026 — Mage Skill 8, dev.319 draft

Waterball replaces the tap detonation with mobile casting protection for 5–8.5 seconds and 40–61% mitigation. Keep the 18-second recovery and independent Arcane Cataclysm. Both water chains apply 1.5–2.2 seconds of base Dizzy per landed hit, including each intercepted follow-up. A blocked hit adds nothing. See the [Part Two handoff](HERO_SKILLS_PART_TWO_20261219.md) for playtest choices and the #965 integration boundary.

## 19 December 2026 — Mage Skill 7, dev.318 draft

Joel approved true jumps for both Arcane Chain and Chainstorm. Start from the chosen enemy within 480 units. Each contact selects the nearest eligible unvisited enemy visible from that contact, with stable ID ordering for ties. Keep 3/5 targets and the existing 300–335 / 380–450 distances per jump. Preserve damage progression, recovery and preparation. Each contact supplies the origin for the next sight and territory checks. The Mage retains damage credit, offensive modifiers and safety restrictions. Respect reset protection and charged encounter restrictions. A lethal hit can relay from its impact point.

Joel chose interception for both spells, superseding dev.316. A block cancels the current hit and stops the visible chain. Trace the remaining legal jumps without engaging their targets. Each reachable victim supplies one separate hit against the blocker at its original position in the damage progression. Apply normal mitigation without another block roll. No unused contacts become damage. If the blocker dies, the spell ends and the protected enemies stay safe. Joel approved independent cooldowns. Arcane Chain starts only its own 12 seconds. Chainstorm keeps 0.9 seconds of preparation and starts only its own 18 seconds. Both retain normal cooldown reduction. Neither resets the other timer.

## 19 December 2026 — Earth Surge trial in #957

Stop 50 units short of the target, or stay in place if already closer. Use the existing immediate rush movement with a stone trail. Each landed hit deals the full ranked 300% Power + 20, interrupts a live eligible special preparation without suppression and applies one 10% Weaken stack for 3–6.5 seconds. The critical duration bonus now extends Weaken. The 90° cone extends 120 units beyond the primary. Any successful impact refreshes 25% movement Haste for 2–3.4 seconds. No required follow-up.

## 19 December 2026 — Uncapped Wither (#957)

Joel removed flat Wither damage caps from Sour Note, Rotten Chorus and Arcane Compression. Each successful application uses the victim's maximum HP. Across ranks 1–8 use 3–5% for Sour Note and 5–8% for Rotten Chorus and Arcane Compression, spread over each effect's lifetime. Retain the Rogue's minimum of 3, independent application timers, encounter protection, cleansing and existing damage modifiers. Healing suppression remains limited to 100%.

## Mage Skill 5 · Implosion and Force Wave · 19 December 2026 (#957)

Joel chose Implosion for the tap. Damage first, then pull surviving enemies hit toward the selected enemy's original position. Keep Concussion. Charged Force Wave still pushes away from the Mage. Both radii grow from 370 to 440 by 10 per upgrade.

Trial tuning for review retains 480 casting range and caps of six and eight respectively. Pull 85% of the gap, stopping at least 24 units from the center. Critical distance can tighten the group. Honor normal blocks, terrain, leashes and control resistance. No extra enemy-on-enemy damage. Joel approved independent recovery. Implosion takes 9 seconds and Force Wave takes 15 seconds before reductions.

## 19 December 2026 — Mage Skill 4 and later redesign (#957)

Joel reaffirmed additive vulnerability as an intentional party reward. At rank 8, Arcane Fracture adds 25.5%, Arcane Rupture 30.5% and Arcane Cataclysm 39% to damage taken by the same affected enemy. Preserve the 95% overlap, independent durations and form cooldowns. The payoff must last long enough for follow-up attacks. Apply each effect after its own successful hit. No numerical change requested.

Continue the present Mage pass for practical needs, then Ranger and Rogue. Reserve the deeper Mage redesign for after the other classes and enemy balance, informed by personal play beyond Greenwood. It will likely fall after v0.9.2 and is not a release gate. Her intended identity is ingenuity through spells that solve actual encounter problems. See [earlier playthrough decision](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/778) and [#303](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/303). No replacement spells or enemy changes authorized here.

## 19 December 2026 — Mage Silence Field (#957)

The Mage and all companions in the field share a single 0.75-second Silence window from release. Leaving ends exposure. Reentry only uses the remaining window. A new arrival after recovery is unaffected. Enemies stay affected inside for the full field lifetime. While silenced, both sides defer unfinished special preparations and cannot start new specials or heals. A companion resumes the same charge with the remaining time and target, subject to ordinary interruption, survival, target and lifecycle checks. Basic attacks remain available to actors free to act. Preserve existing cooldown recovery, ongoing healing, launched projectiles and Spell Interrupt eligibility. See the [Part Two handoff](HERO_SKILLS_PART_TWO_20261219.md).

## 17 December 2026 — Beginner Paladin Skill 1 and deliberate approach (#934)

Owner reopens Skill 1 after beginner play. Radiant Strike: projectile reach 190 distinct from sword 120, 2s base recovery, eligible-contact native Concussion 1.5–2.9s. Radiant Cross: 5s independent recovery, selected eligible enemy first even out of reach, otherwise nearest eligible visible foe; deliberate approach until effective footprint, no cooldown on cancelled or no lawful target. Manual movement cancels approach for deliberate skills; preserve native navigation, queued movement safeguards, passive basic and reactive behavior. Earlier target-free/no-pursuit proposals superseded. Existing damage, preparation, geometry, protections retained; Slow separate #940, mana disabled. [Governing handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) records source and validation. No release authority.

## 17 December 2026 — Paladin Cross Cleave progression (#934)

Owner approves automatic third-hit finisher reach 150–185 (+5/rank) and full angle approximately 74.48°–120° (linear by Skill 1 rank). Keep ordinary attack range, damage, cadence, statuses and targeting unchanged. At that checkpoint no other Paladin design was reopened; subsequent Skill 1 amendment above supersedes that status. Native and live acceptance pending.

## 17 December 2026 — Mage automatic finisher reach (#934)

Owner accepts current automatic damage and requests splash reach correction. Mage Arcane Wave reach now 400–470 by Skill 1 rank (+10/rank); preserve existing cone angle, damage, status-free identity, projectile contact and eligibility. No changes to other classes or automatic cadence. [Current handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026).

## 17 December 2026 — Mage Skill 6 interim balance (#934)

For #965 preserve Magic Shot and Focused Beam identities, unlock and the cooldown impairment now called Dizzy. #957 has a separate spell design. The original amendment approved 3s/7s independent cooldowns and (3 × Power + 20)/5 × Power damage, existing rank scale and charged preparation. Supersedes slot 6 shared recovery below. No Shatter/Meteor Strike implementation or release permission.

## 17 December 2026 — Mage Frost recovery and shared Slow boundary (#934 / #940)

Owner approves separate Frost Bolt/Frost Burst recovery clocks only, to make precision Slow attractive without giving up area control. Keep individual recovery, preparation, damage and Slow progression unchanged; Magic Shot/Focused Beam remained shared at this historical Frost checkpoint; the later Skill 6 amendment establishes independent recovery. The earlier global Slow hold ended with the split in #965. #940 remains diagnostic only. Preserve effective earned control and existing counterplay; later integrated tuning remains open. [Current class handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026). No main merge or publication.

## 17 December 2026 — definitive Adaptive gameplay HUD and tutorial reconciliation (#944)

Owner approved Adaptive as the new default with migration of existing Classic players and eventual Classic retirement; Floating as the gameplay joystick default with Fixed gameplay retirement and migration, while retaining fixed menu navigation. The authoritative [HUD contract and implementation handoff](ADAPTIVE_MOBILE_HUD_IMPLEMENTATION_20261027.md) specifies class-specific skill introduction, substantially faded peaceful-field learned buttons, complete town hiding and narrow cancellation of hero charges/queues, four-second post-joystick command reveal with stable button positions and tutorial exceptions, same-touch native activation, slightly more translucent joystick, independent automatic healing and Interact behavior, and bilingual tutorial reconciliation. Four seconds is HUD grace, not the native five-second Recall duration. Existing learned-only slots already work. Exact presentation tuning remains to be validated; no wider town/class redesign, save-format replacement, or release authorization. Implemented and published in dev.307 under separate owner authorization; tracker retains exact test evidence and residual acceptance gaps.

## 19 December 2026 — #954 tutorial and navigation

The Captain sets the current lesson. The board mirrors it until completion or confirmed Skip tutorial. The journal retains context. In #965 skipping also removes the unused first-camp subsidy. Rescues, earned ranks, equipment, class abilities and rewards still require normal progression. Keep the level-two talent lesson and renew the reminder on every level-up awarding a usable point. Opening Menu alone leaves the reminder active until Talents opens.

Keep both gathering entrances. Supplies opens inventory without the old Ranger healing advice. Instructors offer the Skill journal. The journal and Captain open companion combat skills directly. Expedition ranks stay at Barracks. Combat conditions use inline explanations and icons. Warn once at the first Normal sunset during guided play.

Keep the board separate from the full-screen map in all five regions. Use current terrain, roads and destination data. Preserve discovery and fixed reports for roaming targets. Desktop supports mouse and keyboard. Landscape phone uses direct taps without keyboard hints, a menu joystick or Confirm overlay. Character selection sets the typography reference. The Lifebinder residence and later terrain art pass are separate work.

## 18 December 2026 — phone menus and submenus (#954)

The owner retired the separate menu joystick and Confirm overlay across all phone dialogs. Use direct taps, scrolling and Back. Reuse the available landscape width inside the safe area. Preserve gameplay movement, physical keyboard navigation and explicit confirmation dialogs for consequential choices. This supersedes earlier fixed menu navigation decisions.

## 17 December 2026 — reaffirmed hero-panel menu and branch integration practice (#944)

Owner reviewed the October #476/#519 separate Menu arrangement and explicitly reconfirmed the December design: the entire hero status panel opens Adventure on desktop and phone; no standalone or phantom Menu control. Preserve the other established HUD, accessibility, shortcut and joystick behavior. Guide the player to that control when actual safe first-Barracks placement is ready or first earned level-up unlocks Talents; put Talents on Adventure root and preserve the existing Character/direct notice/keyboard routes. Keep independent PRs focused: synchronize with main through normal Git procedures when necessary, resolve actual conflicts, and do not selectively copy completed independent changes. [Current #944 tracker](ADAPTIVE_MOBILE_HUD_IMPLEMENTATION_20261027.md) records both implemented lessons and panel, with acceptance pending. No additional town redesign, visibility beyond the later approved contract, or merge/publication authority.

## 16 December 2026 — town sanctuary and contextual HUD contract (#944)

Owner-approved town protections prioritize the public buildings used by the hero (Captain, Quest Board, Supplies and refuge), including ground footprints, entrances and walkable approaches. Town-specific noncircular shapes are permitted where warranted; avoid needless encroachment on field encounters, military areas or player construction. Deny party offense while the hero shelters and offense from sheltered allies, including projectiles and periodic damage; preserve nonoffensive healing and defensive support. Classify by actual effects, not historical skill numbers: mixed offensive/support actions require combat outside. A town-triggered boss reset must complete before re-engagement; the 16 October ordinary roaming-return interruption rule remains valid for ordinary returns. Millhaven alone implements the draft correction (380 disengagement core, 390 healing/acquisition/offense band and separate named buffers; Thornfang reset receipt runtime-only, no save schema change). Other towns retain prior rules; their geometry and numerical thresholds are not yet approved. Owner subsequently deferred all town layout/protection reviews to a separate future visual pass, with freedom to relocate roads, buildings and services and revisit protection and interaction distances. Keep the current Millhaven correction; no other town changes in #944. Legitimate near-town or eastern Barracks plots remain valid; prefer field exploration in tutorial guidance without adding a placement prohibition. The owner accepted Millhaven GO with documented deferrals and lifted the town-safety prerequisite for the approved HUD/contextual tutorial block. See the [deferred visual pass handoff](ADAPTIVE_MOBILE_HUD_IMPLEMENTATION_20261027.md#deferred-workstream-regional-visual-pass-and-town-protection) for the original survey PDF and retained evidence. For the exact current evidence, scope, approved hero-panel menu and first Barracks/Talents guidance, and remaining acceptance, use [PR #944's tracker](ADAPTIVE_MOBILE_HUD_IMPLEMENTATION_20261027.md). No merge or release authorization.

## 16 December 2026 — approved combat presentation refinement (#943)

Historical approval, fulfilled by merged and published dev.303 ([exact-main Pages #49752164840](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49752164840)). Owner accepted the reviewed [PR #943](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/943) candidate and authorized its narrow merge/publication after documentation reconciliation and passing release checks. The intended visual balance is believable full weapon movement conveyed through restrained, style-aware strokes on the existing static sprites. Preserve native three-step Paladin combo and landed-only contact, wall-clipped Radiant Cross, swept Cross Cleave/Holy Cleave, distinct hostile/pet/Charmed materials and physical Archer/Ranger projectile flight; no placeholder outline wedges, detached beams or false hit markers. No skeletal animation redesign, class rebalance, new mechanics or save change is authorized. Controlled desktop/phone browser captures are not physical-device or sustained autonomous combat acceptance. Preserve existing evidence and regenerate temporary frames as needed; do not assign the owner screenshot management. #934 was paused at that checkpoint and has since resumed independently; it requires overlap reconciliation before its own integration. This specific approval is not general permission for other merges or publications.


> **19 December 2026 — #934 Part One.** Part One shipped through #959. Preserve all four classes. #957 covers Mage, shared targeting and the queue. Ranger continued in #970 and Rogue review belongs to Part Four. The [Part One handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) governs deferred gameplay evaluation, author acceptance and validation. Keep #638 parked and preserve the Greenwood companion deferral.

> **14 December 2026 — Mage vulnerability amendment:** owner explicitly approves additive stacking of Arcane Fracture, Rupture and Cataclysm. Each technique refreshes/expires independently. Skill 4 forms recover independently so all three can overlap through ordinary play; the subsequent tactical-form amendment extends independent recovery to the explicitly classified pairs in the rank-balance workstream; other forms retain shared recovery. See [rank-balance workstream](HERO_SKILL_RANK_BALANCE_20261214.md). This supersedes earlier nonstacking Mage guidance only.

> **14 December 2026 — scoped numerical progression exception:** owner accepted the four-class rank audit and delegated Paladin-first balance of existing abilities within one combined draft PR. The earlier freeze on speculative replacement mechanics remains. See [current rank-balance workstream](HERO_SKILL_RANK_BALANCE_20261214.md). Rogue B1 and separately approved Hawk work retain their own authority. No merge or publication consent.

## 14 December 2026 — Ranger scoped skill-balance decision

Owner explicitly approved [PR #932](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/932): Hawk Interception same-retreat-family lockout 5.0s at Rank 1, +0.5s every subsequent rank, 8.5s at Rank 8. This is a specific exception to prior preserve-existing-numbers direction, not approval of other Ranger skill redesigns or new features. Keep old October values and earlier decisions as historical provenance. [Current specification](HERO_SKILL1_FINAL_BALANCE_SPEC_20261024.md). Exact-head focused and PWA validation passed; owner authorized merge and publication. PR #932 merged at a4b28328; dev.300 Pages #49459262447 succeeded.

**So I Became the Dark Lord's Problem** · Subject consolidation reviewed 28 October 2026 · **Design record, not a work queue or release ledger.**

This page collects the owner's recorded design rules and their later amendments **by topic**, rather than forcing developers to search a long chronological change log. It preserves all **29 baseline design-rule paragraphs**, **32 dated decision sections**, and the other substantive introductory decisions from the previous document. Specific dates, numeric values, caveats and historical authorizations stay visible. Reorganization changes **documentation navigation**, not game behavior.

**How to use it:** Start with the relevant subject below, examine later decisions and explicit overrides, then check the actual [architecture and source owners](ARCHITECTURE.md) and [development state](DEVELOPMENT_STATE.md). The owner's current instructions and [AGENTS.md](../AGENTS.md) govern scope and permissions. A dated decision is evidence of design intent, **not** proof the code implements it, that tests passed or that an old permission continues today. Use the [engineering workflow](MECHANIC_DEVELOPMENT.md) before implementing a change. Preserve v4 saves and established IDs unless separately approved.

## Find a design decision

- [Economy, crowns, death penalties and Treasury recovery](#economy)
- [Companions, Expedition, Barracks, recruitment, pets and labor](#companions)
- [Hero classes, progression, input and abilities](#heroes)
- [Combat balance, bosses, enemy AI and Nightmare](#combat)
- [Pathfinding, collision and performance acceptance for an action RPG](#navigation-quality)
- [World geography, regions, structures, transport and dungeons](#world)
- [Narrative, named characters, lore and Archive writing](#narrative)
- [Visuals, sprite authorship, camera, terrain and presentation](#visuals)
- [Music, sound effects, event coverage and diagnostics](#audio)
- [Save modes, software boundaries and historical release governance](#saves)

## Known supersessions and cross-system dependencies

**12 November 2026 owner-approved v0.9.2 tutorial completion ([#866](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/866)):** Keep `quest-barracks` and its real five stages, with the Rogue's lawful first Charm leading to Recall and genuine Barracks construction. After that quest, the revised #965 Board lesson teaches map navigation and the real Old Orchard Cellars `The Art of Misdirection` critical Codex without awarding a duplicate book or critical bonus. Once an eligible player first selects **completed Barracks → Operations → Gather resources** at Expedition Rank 2, a separate first-use quest guides finite local tribute gathering and actual deposited crowns; remote Full Barracks Resource Expeditions need truthful bilingual descriptions only, not another guided chapter. Tie the Captain and Quest Board exclamation cues to current teaching stages. Preserve original quest IDs, saves, manual player exploration and combat difficulty. Passive hero basic attacks should not initiate boss/captain encounters by proximity alone; deliberate skills and already-active combat still function. These are approved **design decisions**, not evidence of merged/published implementation, CI success or owner play acceptance. The original tutorial shipped in #868. Follow [the revised lesson sequence](NPE_ONBOARDING_20261214.md) for #965.

| Subject | What takes precedence | Earlier material to read with caution |
| --- | --- | --- |
| Ringleader burst-defense curve | **20 October**: knee/tail **0.145 / 0.240** | **9 October** reassigned curve **0.250 / 0.375** for ringleaders is superseded; other tiers remain subject to the later accepted rule and source check. |
| TRUE nighttime progress | **20 October** normal/TRUE non-final boss victory counting and bonuses | Older fifteen-point ceiling and normal-only assumptions are superseded. |
| Companion eligibility and pets | Later Community Snapshot TRUE-boss pet extension of shared inheritance | Earlier baseline's Soldier/Archer-only phrases describe their original scope; later owner-approved pet support takes priority where implemented. |
| Sound implementation | Keep contextual identity and event-type coverage, check current recording manifest/audio source | Old 'layered Web Audio only' wording and early soundtrack asset counts are historical implementation snapshots. |
| Release, tests, art production | **Current explicit owner consent** and [AGENTS.md](../AGENTS.md) | One-time Snapshot test/PR waivers, dated breaks or bulk sprite authorization are **not current permissions**. |
| Historical sprite inventory | Current [sprite manifest](../assets/sprites/manifest.json) and accepted art contracts | The v0.8.79 231-entry/no-active-sprite statement describes that release only. |

**Cross-references:** Boss/ADDS is grouped under companions but affects boss combat; the arrival/burst-defense decision is grouped under combat but includes travel; the ranged/Neri decision includes a character placement note; and regional lore lives mainly under world with authorial voice under narrative. These are **not missing decisions**—the complete original passages are kept under their principal topic.

<a id="economy"></a>
## Economy, crowns, death penalties and Treasury recovery

Currency, loss and retrieval of crowns, Treasury ownership, regional recovery and resource-cost flow. The Treasury recovery decision records a *design rule*; its historical publication wording does not independently prove the current build.

**Decision intent at a glance:** Crowns are the only player-facing currency; ordinary death removes the documented percentage after eligible Barracks protection, and the 21 October recovery design tracks the *actual removed crowns* by region and captain/cache collection. Succession deaths instead use their own class-loss consequence. Verify the owning economy/Treasury source for actual implementation.

### Current recorded recovery decision — 21 October 2026

**21 October — approved Treasury recovery:** Death penalties now transfer the actual removed crowns into a regional recoverable balance. Defeating the designated captain announces the amount; collecting the separate marked cache returns the whole balance once and resets it. Native defenders can return for later attempts. Frontier uses its existing roaming Cinder Warlord, who drops the marked cache at the actual kill location (owner-selected and clarified); other regions use their existing Treasuries. Earlier unregionalized losses cannot be reconstructed. This changes the recoverability of the old loss, not penalty rates or hiring prices. See `TREASURY_DEATH_RECOVERY_DEV128.md`. Crypt/Archive/Mine fort protection remains undecided and is not automatically authorized by its absence in an audit.

### Foundation rules (original baseline wording retained)

#### Death penalty and Barracks protection

- Death in Standard runs (Normal or Nightmare, no Succession) removes ceil(20% of positive carried crowns), reduced to ceil(15%) when at least one completed Basic Barracks exists in the death region, or ceil(5%) when at least one completed Full Barracks exists there. Use the containing overworld region for dungeon, side-dungeon and supply-room deaths; construction sites do not count. Succession deaths remove no crowns because class loss/replacement is the entire penalty. The balance floors at zero with no debt. A Standard player may choose any completed Barracks as a persistent death respawn point through its menu, or return to the last refuge; the choice does not affect which region grants crown protection. Fallback to the last refuge if the chosen Barracks ceases to be valid. No change to save version 4.

#### Crowns as the only public currency

- Crowns are the official currency of the Dark Lord's regime and the single currency used throughout the game, including resistance trade and recovered tribute. Player-facing amounts use the full word `crowns`, never `gold` or the `g` suffix. Existing numerical balances and economy rules stay unchanged. Internal `gold` save fields and event keys remain compatible with existing saves and backups.

### Dated decisions and later revisions

#### 21 October 2026 — flow standard and resource audit

The owner confirms difficulty should reward game knowledge/execution while respecting time: readable threats with useful responses, recoverable setbacks, clear rules and purposeful progression. Extra Crypt/Archive/Mine fort bonuses remain off/undecided; late Ranger-only piercing is not justification for early blanket mitigation. Resource gathering is now audited against this standard. Review-only findings and proposed repairs are recorded in `RESOURCE_GATHERING_FLOW_AUDIT_DEV129.md`; no runtime change or new balance authority is implied.

<a id="companions"></a>
## Companions, Expedition, Barracks, recruitment, pets and labor

Roster size, rank gates, training, health, formations, normal and TRUE boss pets, doctrine and resource labor. Later pet decisions can extend earlier Soldier/Archer-only scopes; do not silently discard either stage.

**Decision intent at a glance:** Expedition rank gates group size and services; Basic/Full Barracks, training, reserve/fallen recovery, labor and doctrine use the shared companion system. Later TRUE-boss pets are extensions of that system, not separate rosters. The detailed costs, ranks and inheritance formulas are preserved below.

### Foundation rules (original baseline wording retained)

#### Expedition rank progression

- Expedition is a six-rank specialist-trained skill. Rank 1 is learned by default. Mira trains through Rank 2, Sela through 3, Orin through 4, Lyss through 5 and Tovan through 6; later rescued instructors may train skipped lower Expedition ranks one step at a time. Expedition training costs 0 crowns but must still be deliberately trained either from the instructor directly or through rescued-specialist access at a barracks. Rank 1 provides the starting Soldier + Archer, Recall, Basic Barracks and an active-group cap of 2. Rank 2 unlocks recruitment, resource labor and cap 3. Rank 3 unlocks manual TARGET/THREATS and BOSS/ADDS switching. Rank 4 unlocks the optional Full Barracks upgrade and cap 4. Ranks 5 and 6 raise the active group to 5 and 6.

#### Full Barracks menu responsibilities

- A completed Full Barracks is a compact five-choice hub: Expedition Skill, Company, Rescued specialists, Operations, and Inventory & supplies. Recruitment, recovery and active-group composition are grouped under Company; map/objectives/resource labor are grouped under Operations. Specialist-taught inheritance skills stay inside the relevant specialist service instead of becoming additional top-level barracks entries.

#### Basic and Full Barracks costs and footprint

- Player-built barracks are the field home of the Expedition system. Every new Barracks starts Basic regardless of Expedition rank. The first costs zero unless the tutorial was skipped. After a skip or an existing Barracks, a new foundation costs 20 crowns. Basic Barracks provide 30-crown full-party wound treatment (hero plus living companions), fallen recovery, rescued-specialist access, group management and, from Expedition 2, recruitment and resource labor. Expedition 4 unlocks an optional Full upgrade for exactly 100 crowns with one companion providing labor. Players may leave any camp Basic permanently if its Basic functions are all they need; building Basic + upgrading later still totals 120 crowns. Basic Barracks are cozy field-adventure camps centered on a low expedition tent, visible bedrolls, communal cookfire and practical gear/supplies. Full Barracks transform that same reserved campsite footprint into a richer expedition base with a second sleeping tent, open command canopy/map table, additional bedding/seating, supplies, banners and warm camp lighting while retaining regional materials. Basic and Full deliberately reserve the same world/visual footprint so upgrading an already valid camp never requires more space or relocates it. Full Barracks support active groups above 3, act as resource deposit points and expose the complete operations/inventory package. No further building tiers exist.

#### Recruitment versus active roster slots

- Hiring and fielding are separate. Town recruitment unlocks at Expedition 2 but stops once the player employs three total companions, counting active, resting and fallen followers; the menu then explicitly directs the player to a barracks. Barracks may continue hiring companions into reserve, with a practical save-safety ceiling far above normal play. Expedition rank limits only the active group traveling with the hero. Barracks group management freely moves employed companions between the active group and resting reserve; Basic Barracks can support at most three active companions, while Full Barracks support the full Expedition cap.

#### Legacy hero attack-order isolation — 1 November 2026 (draft PR #685)

**Owner-approved intent:** the retired hero `attack` order must not run in current gameplay, trigger or repeat manually activated Skill 1, govern Skill 1/basic ranges, issue pursuit, or create phantom enemy tactical pressure. Preserve the original order algorithm only as an **unimported historical implementation** at `tools/legacy/hero-attack-order.cjs` for potential future redesign, not as a current player command. `Campaign.tick` accepts normal map `move` and deliberately requested `skill-approach` orders; an obsolete hero `attack` is discarded. Live class foundations no longer require obsolete approach distances; current basics use their own class-specific range, and Skill 1 uses `heroSkillRange`. v4 save/export sanitation also discards obsolete hero attack orders. Companion attack state remains a separate actor concern and is not deleted. Historic synthetic-order scripts cannot be treated as current combat-balance evidence until their input policies are migrated. **Implementation only on draft #685; not merged, published, or device-verified.** The separate distant manual target-lock decision remains open in issue #684.

#### Future squad commands — dormant only, 1 November 2026

**Owner direction, not a playable feature:** Revisit the historical individual-unit Move/Attack/Hold Fire controls as **squad-wide**, not individual-unit, decisions. The currently proposed commands are **Move squad**, **Attack designated enemy**, and **Defend Hero** (prioritize confirmed enemies currently attacking/targeting the hero, not merely enemies with generic aggro). Preserve the existing simple TARGET/THREATS and BOSS/ADDS doctrine as the released design until deliberate adoption. Build a dormant, testable pure planner with no HUD or engine entry, no campaign save field, no unit-order mutation and no release; source and acceptance gates: `docs/SQUAD_COMMANDS_DORMANT_DESIGN.md`. Recall, including emergency activation, must override any future squad order. Existing pet/Charmed combat, navigation, group cohesion, companion labor, boss constraints and targeting must remain protected. Do not accidentally resurrect Hold Fire or the old hero attack-to-Skill-1 loop. Owner review of control usability and integration is required before release.

#### Squad targeting doctrine and Recall

**Owner revision, 31 October 2026 — candidate in draft PR #685, NOT merged or published:** Recall is a timed **five-second game-simulation** defensive order. Pressing Recall while inactive activates it, and pressing it while active cancels it; expiry after five seconds is the only ordinary automatic cancellation. The Recall button must visibly expose ON/OFF state and remaining time (including keyboard/touch and Spanish). Neither automatic hero basics, manual Skill 1/performances nor a squad doctrine change can cancel Recall. Recall also must not cancel the hero's already-queued charges or deliberately requested Skill 1 approach: it is a companion movement/defense order, and the hero remains free to fight while covering the withdrawal. This does not prevent Recall from interrupting *companion* combat/work orders. Returning companions' arrival does not cancel it; the earlier indefinite standing-hold and post-arrival manual-attack-release contracts are superseded. Reject new companion labor assignments during the short hold, rather than silently cancelling it. The existing critical-performance emergency recovery may also activate this SAME Recall to protect the squad; the player-only toggle rule was never intended to prohibit emergency activation, and no separate emergency-withdrawal mechanism is required. Death/zone transition remain non-combat lifecycle resets. An active v4 save stores the remaining timer; older v4 saves with Recall active inherit a fresh bounded five seconds. This Recall decision does **not** change the distant manual-target-lock policy; that remains under investigation in issue #684. The separately approved legacy hero `attack`-order isolation is implemented only on draft PR #685 as documented above, with no change to companion attack orders.

- Squad control is an extension of hero combat, not a separate RTS mode. WASD/joystick always controls the hero; there is no free squad cursor, field unit selection, individual attack/move command, or Hold Fire state. Combat troops use one encounter-scoped binary doctrine: TARGET/THREATS in field fights and BOSS/ADDS in boss fights. Paladin defaults to focus (TARGET/BOSS), while Mage and Ranger default to guard (THREATS/ADDS). Manual doctrine switching appears only from Expedition 3; disengagement restores the class default. Recall is available from Rank 1 as the emergency regroup command. Nearby aggro defines the active encounter even when the hero has not yet landed a hit, so the party defends the hero automatically.

#### Companion automatic specials and learning

- Companion combat progression intentionally stops at two automatic specials per role for now. Soldiers always know Power Strike (8s personal cooldown) and Archers always know Triple Shot (8s). The first time hero Skill 2 reaches Rank 1, a persistent companion-combat-training flag advances: Soldiers learn Holy Cleave and Archers learn Piercing Volley (12s personal cooldowns). The learned state survives reload and Succession; older saves infer it from an already learned hero Skill 2. These companion abilities mirror the appropriate Paladin/Ranger charged techniques but are ordinary AI skills, not charged inputs. If both specials are ready, the AI favors the second skill when it can hit multiple enemies, otherwise the first, and every special starts a 1.5-second shared special lockout so a second ready technique is held for a later combat beat rather than dumped immediately.

#### Soldier and Archer health and defense

- Companion durability uses the matching hero archetype as its level-1 baseline: Soldier = Paladin baseline (120 HP, 8 defense), Archer = Ranger baseline (105 HP, 5 defense). Each companion then gains +12 max HP per hero level after level 1; defense does not grow automatically with level. Shared Training/Shared Strength inherited HP is added after that base formula. Companion defense has no free level growth: Soldier stays at base 8 and Archer at base 5 unless Shared Strength is learned, which adds 25/50/75/100% of the hero's armor-tier and armor-reforge bonus. Existing companions resynchronize live and on restore, preserving absolute missing HP and keeping fallen units at 0 HP.

#### Neri training, healing and respec services

- Neri the Alchemist owns the separate companion-survivability crowns sink. After she is rescued, **Companion Vitality** may be trained repeatedly for 200 crowns per rank; each rank adds +10% companion max HP additively after the normal role/level/inheritance HP calculation. It has no gameplay rank cap and may exceed +100%. It affects Soldiers, Archers and authenticated Charmed monsters of either combat role, never the hero, applies immediately to active and reserve companions, and raises fallen companions' max HP without reviving them. Neri exposes the same training service when spoken to directly in town and through a barracks' Rescued specialists menu. She also sells a flat 250 crowns discipline-training reset through those same two access paths. Respec refunds every spent training point, removes the corresponding hero training bonuses, preserves level/skills/equipment, and immediately recalculates companion inheritance.

#### Rogue-only choice for fallen Charmed active slots (29 October 2026)

- At a **completed Barracks → Recovery**, the Rogue may select whether future fallen authenticated Charmed monsters immediately **move to reserve and free the active slot** (published default) or **stay fallen in the active slot**, matching the original classes' recovery model. Both choices preserve the exact individual, subtype quota, name and training, and require the ordinary 40-crown recovery; they never automatically revive a fallen member. New lawful Charms can only occupy newly available active slots; full active rosters can still receive additional Charmed monsters into reserve when eligible. The Rogue-only setting persists in the existing v4 campaign, defaults to automatic reserve when absent, requires safe Barracks service, and does not retroactively rearrange already fallen members. All other hero classes and non-Charmed companion types keep their existing death behavior. This is a **candidate change in PR #636**, not a claim of publication.

#### Charmed ranged monster healing (Rogue Bard, 29 October 2026)

- A Charmed monster that retains a native ranged role (such as a Goblin Slinger or Skeleton Bow Guard) also retains automatic friendly healing. It heals the Rogue, another living active Charmed monster of any species, or any other active living companion; it does **not** require current combat, another enemy nearby, or matching species. Wounded recipients can be treated during idle travel and after a battle. Use the same target-HP triage as ordinary Rangers, detailed below. Active, authenticated Charmed healers use the normal Ranger's **60 HP over five seconds** at base rank and **150 HP over five seconds** after Neri's Ranger Heal upgrade, on a **ten-second cooldown**. They share the same two-effect limit and are prevented by Silence, death, reserve status, and active work orders.
- This is friendly Ranger-style healing, **not** the former hostile ordinary-enemy full-heal-in-three-seconds model or the former small 5%-of-max instant heal. All authenticated Charmed melee and ranged companions also receive Neri's repeatable +10% Companion Vitality max-HP training through existing shared companion progression. Charmed ranged monsters do not acquire Ranger mana recovery or Ranger offensive skills; conventional Ranger manual healing and training stay unchanged.

#### Shared Heal command and automatic triage (reconciled for #965)

- **H remains the default keyboard Heal command.** The touch button is retired. It accepts conventional Rangers, authenticated ranged Charmed creatures, and the Little Lifebinder boss pet whose authored Stay Alive skill heals an ally. Other pets, melee Charmed monsters, forged captures, fallen/reserve companions, silenced casters and Charmed workers are not newly enabled. Boss-pet ownership must be backed by the TRUE unlock.
- Manual Heal and automatic ally triage share the existing five-second Ranger support effect, Neri-trained amount, ten-second base cooldown per caster and coverage checks. In combat the first automatic Heal requires target HP below 70% for the hero or 60% for a companion. Outside combat any missing target HP qualifies. Patients below 30% take priority, with the hero first within each urgency tier. A manual request prefers an eligible hero. A second effect requires both current target HP and projected HP after incoming support to stay below the applicable threshold. Two concurrent effects are the limit. Charmed healers consume their existing `charmSupportCd` instead of acquiring a separate cooldown; pet commands consume `healCd` and do not replace or reset the Lifebinder's authored on-impact combat skill. H can queue one transient, hero-directed request during eligible healers' cooldown, without writing queued requests into saves. Ranger Mana Recovery and class-specific combat skills remain separate.


#### Shared Heal critical eligibility (#965)

- #592 extended shared Heal eligibility to Little Lifebinder. The old troop-only critical gate excluded it. Every successful shared Heal now uses the existing `troop/archer/heal` effect with the actual caster ID and consumes one result for readiness and amount. Keep pet attacks and Stay Alive on their own keys. Other pets gain no Heal or troop skills.

#### Charmed companions and native critical effects (29 October 2026)

- **Owner correction:** Charmed friendly monsters belong to the **Companion** critical-intensity category just like hired Soldiers/Rangers and boss pets. Their authenticated melee and ranged **basic attacks** are legitimate native critical releases; allied **Heal** may critically increase its existing five-second restoration budget. Critical probability inherits lawful Companion bonuses (Shared Training/Codices and applicable Rogue Finale). For PR #934, the later class-knowledge decision also shares Rogue innate critical growth proportionally; it remains distinct from the hero's personal critical calculation. A critical does not grant an extra projectile, hit, target, HoT tick or cooldown reset.
- Recruitment method must not turn critical eligibility off. Native basic attacks reuse their existing Soldier/Archer role action keys, while an authentic Charmed ranged healer reuses the `troop/archer/heal` critical key and existing `charmSupportCd`. This permits future **actually authored** Charmed skills to use the matching critical release only when their own action owners exist; it does **not** give Charmed monsters ordinary Soldier Power Strike, Ranger Triple Shot or charged Second Skill.
- **Live activation:** the playable browser shell (`app.js::activateLiveCritical`) already attaches enabled native Party and World critical sessions to created and restored games. Standalone `new Campaign` test fixtures remain unattached until explicitly enabled. This fix removes the unintended Charmed exclusion from the live critical system; it does not change global chance, probability streams, effect intensity or player-facing tuning.

#### Shared Training and Shared Strength inheritance

- Companion inheritance is handled by two paid support skills with separate rank counts. Shared Training has five cumulative instructor ceilings: Mira trains through Rank 1, Sela through Rank 2, Orin through Rank 3, Lyss through Rank 4 and Tovan through Rank 5; later instructors can cover skipped lower ranks one step at a time. It grants 20/40/60/80/100% of applicable current-hero discipline bonuses and, in draft PR #934, shareable current/fallen class innate growth (see dated class-knowledge amendment below), including companion special cooldown reduction. Hero-only mana regeneration is not inherited. Shared Strength uses cumulative equipment-specialist ceilings: Borin trains through Rank 1, Dara through Rank 2, Eren through Rank 3 and Vera through Rank 4; each later smith can cover skipped lower ranks one step at a time, and any future smith after Vera should retain the Rank-4 ceiling. It grants 25/50/75/100% inheritance of non-talent bonus HP and damage above the hero's natural class/level baseline plus armor-tier/reforge defense bonuses. Both are live formulas rather than snapshots: learning catches the roster up immediately and later eligible hero-stat changes propagate automatically. Shared Training currently costs 140 crowns per rank across Ranks 1–5 (700 crowns total) because the training-derived bonus pool is smaller. Shared Strength currently costs 125 crowns, 200 crowns, 300 crowns and 425 crowns (1,050 crowns total) because the non-talent equipment/reforge bonus pool is larger. Shared Training ends at Rank 5; Shared Strength ends at Rank 4.

#### Party formation and protection

- Party formation is automatic, role-aware and class-aware, and rotates from the hero’s recent movement direction. Mage/Ranger formations keep Archers close to the ranged hero and Soldiers on a wider protective ring. Paladin formations keep Soldiers close to the melee hero and Archers farther behind. Under THREATS/ADDS Soldiers prefer enemies pressing the hero or unassigned Archers; under TARGET/BOSS they attack the doctrine target directly. Archers maintain class-aware formation positioning, step forward only enough to acquire firing range and fall back toward the formation side when rushed.

#### Labor and the retired Worker class

- Worker is no longer a party class. New runs start with one Soldier and one Archer. Any idle active Soldier or Archer can perform expedition labor; resource assignment sends all currently idle active troops, while barracks construction/upgrading uses one. Laboring troops are temporarily unavailable for combat, and Recall cancels labor without erasing building progress. Existing saved Workers migrate to Soldiers with health proportion and carried resources preserved.

#### Companion healing versus fallen recovery

- Living companion healing and fallen-unit recovery are distinct systems. Refuge rest fully heals every living companion for free together with the hero; fallen companions remain fallen. A completed Basic or Full Barracks, or a town Captain, can use **Treat wounds** for 30 crowns to restore the wounded hero and living wounded companions to full health when no nearby enemies are engaged; fallen companions still need individual 40-crown recovery. This paid service is available between free refuge rests (90-second cooldown). Queued treatment retains the hero/companion targets wounded at request time, without adding later wounds or reviving fallen companions. Recovering one fallen companion costs 40 crowns at a town Captain or barracks. Normal hero Skill 3 heals only the hero. Charged Skill 3 heals the hero and living active companions. Ranger Heal, commanded manually or triggered automatically, can heal the hero or a wounded living active companion; Ranger Mana Recovery restores hero MP only. Neither revives fallen companions. Combat potions are retired; Preparation tonic increases hero maximum HP and remains a separate service.

### Dated decisions and later revisions

#### Boss/ADDS priorities, not idle companions · 9 October 2026

Existing squad-mode switching remains a player choice. Paladin defaults to BOSS, Mage and Ranger default to ADDS. While ADDS mode is selected, every companion ignores the boss as long as an engaged non-boss enemy is pressuring the party or a live summon belonging to that boss remains; when none remain, companions automatically return to the boss, and re-prioritize new adds instantly. An explicit BOSS order is absolute until the user changes it or combat fully ends. Manual ADDS is equally authoritative as the mode choice, though its target alternates automatically. A short change between boss-present and adds-only phases is not full disengagement and must not silently reset a manual choice. Do not retune class stats or boss compression to compensate for previously idle companions; audit those topics independently.

#### 29 October 2026 — individually queued fallen-companion recovery

The owner approved selecting fallen companions individually and stacking recovery requests through completed Barracks. A Basic Barracks can queue **up to three** companions; a Full Barracks has **no Barracks-specific queue limit** beyond already owned companions. Town Captains preserve their existing single-request service. Each recovery costs 40 crowns, charges only on successful completion, and retains the chosen companion's ID, name, permanent advancement and active/reserve status. Requests remain in selected order, can be individually cancelled, and survive v4 saves, cross-region travel and Basic-to-Full upgrades. The existing hero availability, engaged-combat safety, completed-source and companion-expedition conditions apply both when queuing and when executing; ineligible requests wait without charging and obsolete requests clear without replacement. Queued wound treatment (30 crowns) remains independent and never revives the fallen; recovery takes payment priority over treatment and recruitment.

#### 21 October 2026 — resource escort and remote recovery

Owner chooses all available idle gatherers per ordinary source order, combat-persistent guidance and normal companion fight/withdraw/resume, with no worker-count selector or static danger veto. Supplies shares orders and immediately unloads whole-company cargo, including resting/fallen. Resource expeditions are Full Barracks only, one chosen living idle Soldier/Ranger/Little Treasurer, earlier region with every specialist rescued, recovering actual remaining tribute automatically once. Initial duration is 300 active seconds following owner concern about a full cycle. Little Treasurer is the only pet eligible for both resource jobs; construction remains Soldier/Ranger work. No new early dungeon fort bonuses.

<a id="heroes"></a>
## Hero classes, progression, input and abilities

Class advancement, specialist prerequisites, input forms, ability targeting, charged skills and dormant systems. Keep player-facing keyboard/touch choices distinct from combat authority.

**Decision intent at a glance:** Hero growth and Discipline Training are different from combat input; normal and charged skill forms retain shared recovery for straightforward upgrades and independent recovery for the explicitly classified tactical alternatives in the December rank-balance workstream, with explicit hold/cancel/target rules. Later queue-form decisions modify how inputs behave while cooling down. Sprint remains deliberately unavailable.

### Foundation rules (original baseline wording retained)

#### Specialist rescue and training gates

- Freed specialists never impose hero-level requirements, including for successors. Rescue access, crowns, the instructor curriculum/rank ceiling, equipment tier offered and reforge ownership are the progression gates; advanced services are still not granted automatically.

#### Charged skill holds, targeting and costs

- Charged Skills 1–3 use the same ordinary skill cooldowns rather than hidden secondary cooldowns. A quick tap under 0.20s performs the normal skill; an input held beyond that tap window is treated as a charge attempt, and releasing before the 0.65-second threshold cancels safely without MP or cooldown. Charge input may be held during the remaining ordinary cooldown; WAIT shows until readiness, then charging begins. CHARGED is reserved for a truly releasable action: completed holds instead show NEED MP, NO TARGET or NO HEAL when blocked. Skills 1–2 lock their intended target when charging begins and do not silently retarget to a nearer enemy; invalidated targets cancel without cost. Skill 1 movement auto-attacks remain suppressed while Skill 1 is held. Charged casts still require 20%/30%/35% max MP at release, and cooldown text rounds upward to tenths so a positive cooldown never displays as 0.0s.

#### Skill 1 same-target three-hit combo

- Normal hero Skill 1 uses a same-target three-hit combat combo. Primary damage is 100% / 110% / 120%; hit 3 additionally applies a small frontal finisher for 55% of normal Skill 1 damage to secondary enemies. The chain belongs to the target id, survives up to four seconds between basics, and resets on a target change, timeout, class change or charged Skill 1. While the current combo target remains valid, normal and movement-triggered Skill 1 prefer it rather than silently switching to a nearer add. Paladin, Mage and Ranger keep distinct three-beat visuals; Mage charged Skill 1 is rendered as a short beam and Ranger charged Skill 1 as three rapid focused arrows that split the existing charged damage total.

#### Discipline Training

- The former talent UI is treated as **Discipline Training**, not raw attribute assignment. Four shared disciplines remain—Power Training, Mana Training, Health Training and Movement Training—with caps 5/5/5/3. Their hidden growth budget is redistributed from each class's natural level-1 profile while preserving the original 80-point total: Paladin 7 Power / 2 Mana / 33 HP / 38 movement, Mage 9 / 3 / 27 / 41, Ranger 8 / 2 / 29 / 41. The player sees available training points, each discipline's Rank current/max, and the exact per-rank gameplay effect for the current class. A fresh or migrated hero receives two free complete training resets that cannot be wasted with zero spent points; Neri's 250 crowns reset remains the repeatable paid option afterward. Existing v4 saves preserve allocated ranks and missing HP while adopting class-weighted effects.

#### Sprint remains dormant

- Sprint remains dormant and unavailable; no menu or saved setting enables it. Q may be rebound to another action. Source and activation notes remain explicit.

### Dated decisions and later revisions

#### Player-directed input reset v0.8.82

Joel's current direction supersedes historical contributor requests that forced left-hand exclusivity. Keyboard-only play remains possible; menus, HUD and skills also accept mouse and touch. Bindings are customizable and persist outside the campaign save. The phone defaults to two-thumb controls with an alternate left-hand layout. Touch movement defaults on. The [19 December hold-and-release decision](ADAPTIVE_MOBILE_HUD_IMPLEMENTATION_20261027.md) replaces single-tap travel. Optional mouse click-to-move defaults off. Manual directional input takes over immediately, and menus/pause/focus loss cancel travel. Existing navigation and class Skill 1 rules govern pointer movement and autoattack. Squad doctrine, specialist rescue, autoattack, economy and death penalties remain in place. This is a design-attribution correction, not a legal ownership finding.

#### Cooldown queue forms — 21 October 2026

Owner prefers the original small colored numbers and prioritizes reliable form selection over alternative gestures. Use normal tap versus a forgiving hold of at least 0.25s while cooling down; double tap is removed. Repeated quick taps remain normal and incur no double-tap waiting window. Light-blue numbered markers mean normal, gold means charged; button labels also name the form. Retain independent one-shot requests and the actual 0.65s charged preparation after cooldown. Ready-skill tap/hold stays unchanged. No automatic chase or saved queue. See [dev.139](SKILL_QUEUE_FORMS_DEV139.md).

Ranger companion Heal follows the same one-request principle: its button/H command can queue one hero-directed cast during the Ranger's cooldown. Resolve before automatic ally triage, preserve amount/duration/caster cooldown, never redirect the queued request to another ally, and do not spend it on a full/already-covered hero. Transient lifecycle and visible queued feedback follow the hero queue.

<a id="combat"></a>
## Combat balance, bosses, enemy AI and Nightmare

Scaling, targeting permission, damage windows, boss mechanics, warning geometry, retreat, night bonuses and enemy behavior. Read the precedence notes below before changing numeric values.

**Decision intent at a glance:** Actual attack geometry, targeting permission, boss warnings, night scaling and recovery follow approved rules, not visual approximations. The latest recorded ringleader compression decision here is 0.145/0.240; consult the later 20 October section before using the 9 October table.

#### 31 October 2026 — quick anti-exploit pursuit reset presentation (draft candidate)

The owner requires enemy disengagement to remain **fast** and to prevent off-territory kiting, while looking deliberate rather than like a rendering glitch. The implementation candidate leaves native reset timing (the ordinary one-second return), HP/aggro cleanup, target immunity during return, encounter/leash boundaries and all special physical roaming-boss returns unchanged. A short, unobtrusive dust/ground ring marks initial disengagement; where the native ordinary return actually snaps an enemy home over a visible distance, a paired departure/arrival dust cue explains the relocation. It uses existing capped, low-priority presentation effects shared by Canvas and the Pixi overlay, with no new animation delay, physics, save field or gameplay resource. Only transitions in the current zone receive visual cues. The source change is tracked in [PR #742](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/742); confirm its exact tested, merged and published state in the PR and [development state](DEVELOPMENT_STATE.md). Source-level presentation work does not certify physical-device appearance. The existing independent damage/chase mismatch in [issue #510](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/510) is not resolved or changed by this presentation work.

### Foundation rules (original baseline wording retained)

#### Outdoor ranged enemy stat scaling

- Ordinary outdoor ranged monsters use a separate regional scaling curve rather than the melee curve. Their HP/damage multipliers are 1.05/1.00, 1.10/1.05, 1.20/1.10, 1.35/1.20 and 1.55/1.35 from Vale through Crown. This deliberately keeps ranged enemies weaker than equivalent melee enemies because range, projectile pressure and retreat are part of their power budget, while preventing the late-game ranged roster from falling to roughly half the melee stat line.

#### Protected boss/captain openings

- Rogue exception approved 18 December 2026 (#934). Skill 5 musical fields may damage bosses and captains even if created before combat, including passive Thornfang. Charged Skill 4 Wither damage and Skill 8 direct damage follow the protected opening rule per enemy. Preserve Mending and other non-damage effects.
- Protected enemy opening rule: a charged damaging skill whose hold began before that boss (normal/TRUE) or captain (field/room) entered aggro is deflected on contact. Only that illegal charged hit is negated, and delayed Ranger burst hits from the same attack are cancelled; existing aggro, HP damage from companions or ordinary attacks, position, buffs/debuffs and other encounter state remain intact. The same charge is legal when started during that enemy's active encounter, even at 100% HP. Aggro acquired later during a hold never validates a precharge. Ordinary opponents, normal attacks and charged healing keep their behavior. Movement while charging remains unrestricted. Hold receipts are transient and do not change v4 saves.

#### Dungeon TRUE progression and entrance timing

- Dungeon TRUE entitlements appear on reentry, leaving time to rescue captives and prepare. Bosses start away from the entrance and are announced.

#### Boss attack and warning vocabulary

- Four boss slots combine cones, charges, circles, separated patches, projectiles, expanding rings and capped summons. Shared prototype primitives approximate some advanced animation descriptions while retaining readable warnings and safe routes.

#### Shared melee baseline · 19 December 2026

Joel set [#901](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/901) as preparation for later monster and boss balancing. Ordinary monsters, guardians, summons, Ringleaders, room and field captains, Normal and TRUE bosses, all Charmed melee species, hired Soldiers and melee pets share a 0.75-second basic melee recovery. The Paladin retains 0.85 seconds and his combo. The new baseline allows 13.3% more attacks per second than the untrained Paladin before modifiers. Species tuning will consider damage and skills together. This supersedes the interim 0.85 baseline, the split 0.80/0.75 proposal, the Charmed cap and individual Charmed melee timers. Ranged attacks retain their existing timing. Hero training, night tempo, frenzy, rally, captain phases and skill priorities still affect actual combat.

Use the same base for ordinary attacks and defensive counters during Recall. Keep the movement floor separate from basic recovery. Ranged pets and hired Archers retain 0.85 seconds. The Paladin’s 100/110/120% sequence averages 110% on a single target over a complete cycle. The selected rate is approximate compensation. It grants no combo or finisher to other actors.

[Leader Aura #951](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/951) is implemented in its own draft. The #965 baseline alone excludes those bonuses. [The combined combat candidate #965](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/965) combines #901 with rolling HP, Slow, Dizzy and criticals. Evaluate sustained fight pressure during playtesting. [Issue #895](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/895) tracks natural encounter timing and playtest evidence.

### Dated decisions and later revisions

#### Arrival breathing room and tiered soft-knee burst defense · 9 October 2026

For interregional travel, arrive beside the vehicle/dock that actually brought the party, on a navigable rear/outskirts approach rather than in a central settlement square. Ordinary monsters whose spawn homes crowd the immediate landing should be shifted, not deleted or weakened; keep normal aggro, pathfinding, fees, encounter counts, rewards and save compatibility. Maintain the separate fort-placement and structure-proportion review.

Burst protection is a smooth, windowed reduction to **combined** hero-and-companion damage against an individual monster, tiered from ordinary enemies to TRUE bosses. Never impose a hard DPS cap, per-attacker budgets or stealth changes to boss summons/attack geometry. The shared combat resolver owns the transient window and the live `rules.js` table owns tuning; rogue retreat damage protection remains independent. See [TRANSPORT_ARRIVALS_AND_BURST_COMPRESSION.md](TRANSPORT_ARRIVALS_AND_BURST_COMPRESSION.md) for the implementation and audit contract.

#### Reassigned burst defense · 9 October 2026

**Superseded in part (ringleaders only):** The later 20 October decision below specifies 0.145/0.240 for ringleaders. The 9 October passage is preserved as an authentic earlier design record, **not** an instruction to reinstate its 0.250/0.375 ringleader values.

Following the stronger compression baseline, **ringleaders inherit the previous captains' 0.25/0.375 curve**, **captains inherit the previous TRUE bosses' 0.145/0.24 curve**, and **TRUE bosses inherit normal bosses' unchanged 0.18/0.275 curve**. Ordinary monsters keep 0.675/0.875 and guardians 0.475/0.625. Knee/tail are both maximum-HP fractions; both parameters move together. Captain burst defense is intentionally stricter than boss defense. Keep the 2-second window, exposed openings, no hard damage cap, enemy summons and all companion targeting mechanics unchanged. Do not merge or release stale branches carrying the now-superseded tier ordering.

#### Crypt Guardian must teach readable boss mechanics without overtaking Thornfang · 9 October 2026

The Crypt Guardian's low relative difficulty is intentional. Before encountering or defeating Thornfang, a Greenwood Vale player with just two companions and basic Skill 1 may discover the Forest Crypt and win an encouraging first boss encounter. This should introduce dodgeable telegraphs and the Guardian's bone sweep, volley, grave call, and draining-ground behavior. **Do not inflate its damage or punish early exploration simply to lengthen the fight**; the desirable review target is sufficient *mechanic readability*, not parity with Thornfang, who remains the true zone boss unlocking Mira's teaching.

The first 7.3-second benchmark was an invalid pre-Thornfang example because it included a third companion and Skill 2. A corrected 12-trial v0.8.109 audit (level 3, only Skill 1, two companions) yielded 10.9–11.7s Paladin, 16.7–39.1s Mage and 16.7–39.5s Ranger, each victorious and exposed to at least three different resolved boss special types. Paladin's short 11s fight remains worth observing for clarity. Preserve this evidence and deferred evaluation in [DEFERRED_ENCOUNTER_TIME_AUDIT.md](DEFERRED_ENCOUNTER_TIME_AUDIT.md). **Mirejaw remains separately flagged for future objective review.** No combat parameters change from this decision.

#### Final v0.9 boss-opening disposition · 10 October 2026

The author explicitly approves **the current combat mechanics** for the two historically disputed boss attacks, superseding old v0.6 prose.

- **Thornfang Pounce:** keep the current **0.375-second** effective post-leap recovery (authored 1.5 s × boss cadence 0.25), whether the leap hits or misses. Do not introduce a 1.5-second miss-only stun, exposed-core state or bonus-damage vulnerability. The written Pounce description is updated; geometry, cooldown rules and balance are unchanged.
- **Stone Colossus Wall Rush:** keep the existing **three-second** exposed-core state whenever the warned charge ends, regardless of contact with walls or historical pillars. The original marked-pillar condition was never wired into the attack; unused old pillar coordinates do not justify recreating arena obstacles. Preserve the v0.8.137 blocked-charge motion fix and all existing damage/geometry behavior.

The discrepancy and historical test evidence remain in [issue #214](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/214). These are **description corrections**, not fresh combat design or rebalance. Future changes to effective recovery should update corresponding numerical text and regression tests.

#### 16 October 2026 — interception and recovery feedback

The director requires roaming bosses to react to valid attacks even when the hit is deflected: stop patrol movement, face combatants through existing facing presentation, and fight. Thornfang and Cindermaw retain the interrupted route/destination in a runtime-only receipt. An ordinary same-zone leash reset returns physically to that interruption point and resumes the itinerary; a valid attack may interrupt that return. The later 16 December #944 town-sanctuary decision is a narrow exception requiring a town-triggered reset to finish before re-engagement. Permanent homes, safe town boundaries, damage rules, hostile counts and stationary-boss reset protection remain. Death, zone travel and restored historical encounters retain the established safe physical home-return fallback because the live route receipt is deliberately not a save field. The report of living return-to-town remains unreproduced; the director accepts a clear defeat warning and lethal source/damage/pre-hit-HP event receipt while continuing playtesting.

#### 16 October 2026 · movement basic attacks respect retreat and Recall

Skill 1 fired automatically while moving is covering fire only: it may hit an eligible in-range target, but cannot create a skill-approach order, replace the player's retreat destination or cancel the companions' Recall posture. Keeping a selected target does not authorize pursuit. Deliberate skill presses retain the existing approach-and-release behavior and deliberate offensive attacks may resume companion engagement. No damage, range, cooldown or targeting-selection tuning changes.

**Owner revision, 16 November 2026 — draft candidate, not released:** A manually selected or held enemy that has moved beyond the hero's *basic-attack* range must no longer suppress eligible nearby passive covering fire. Automatic fire may use a different nearby enemy only for that circumstance; it must preserve the selected enemy, target-lock status, and the unchanged target/pursuit contract of all deliberate skill activations. An in-range selection remains prioritized. Separate Slow stacking review found up to ~5.37 seconds between basics under four rapid Slow applications at maximal cooldown training; the proposed basic-only debt reduction remains a **review recommendation, not an approved or implemented balance change**. See [the scoped implementation and evidence](HERO_AUTO_BASIC_FALLBACK_AND_SLOW_REVIEW_V092_20261116.md).

#### TRUE night victories, ringleader protection and repeatable Rogue responses · 20 October 2026

**Later ruling for the shared combat chapter:** Use this later decision for TRUE night victories, ringleader protection and Rogue response/reuse behavior, subject to current source verification.

Joel explicitly directs Normal mode to count every first non-final normal and TRUE boss victory, including TRUE field bosses and dungeon TRUE bosses defeated before Awakening. This offsets the pet-unlock incentive to hunt TRUE bosses. Use existing normal/TRUE victory facts; never count repeat kills or duplicate late-Awakening records. Remove Normal's fifteen-point ceiling: ten non-final bosses × two forms yield twenty points and the unchanged formula reaches +70% HP / +55% damage at night. Nightmare counting and the Dark Lord exclusion are preserved; peace still removes the bonus. Existing saves contribute their previously recorded TRUE victories automatically.

Ringleaders now receive the current captain burst curve exactly: knee 0.145 and tail 0.240, superseding their historical 0.250/0.375 curve. Their HP, damage, frenzy, rewards and identities are unchanged. Captains, bosses, ordinary monsters and guardians retain their current curves. The two-second shared window, openings and no-hard-cap rule remain.

Rogue reuse delay is three seconds instead of six when existing eligibility conditions apply. Replace the isolated-enemy once-per-encounter veto with the existing reuse gate, allowing repeat responses to persistent disadvantage. Preserve thinking time, cast warnings, movement/projectile speeds, recovery, threat/pressure requirements, fresh-wound exception, retreat/support logic, Slow's cooldown penalty and encounter cleanup. No general ordinary-monster HP or damage increase is authorized in this batch.

**Historical rule, superseded for ordinary ranged healers and ranged Ringleaders by #976 above.** Joel adds area-of-effect enemy support healing to this same update, preserving the current cooldown. Apply the existing per-recipient heal amount/duration/scaling to all eligible recipients inside the existing 350-unit caster-centered range, with one ten-second cooldown. Preserve line of sight, 75% health eligibility, faction restrictions, non-stacking effects and leader self-heal eligibility; authored boss recovery remains separate.

#### Night movement and basic attack tempo · 20 October 2026

Joel revises the proposed small buff to +10% at night, rising with the same non-final normal/TRUE boss counter to +25%. The live rule is `1 + min(0.25, 0.10 + 0.0075 × nightPoints)`: zero / ten / twenty victories yield 1.10× / 1.175× / 1.25×. Apply to enemy combat walking (pursuit, retreat, mobile Rogue casting, support approach and regroup/escape travel) and melee/ranged basic attack cycles. Day and peace use 1×; Nightmare uses its existing nighttime condition.

Keep special cast warnings and scripted charge/projectile speeds unchanged. Under the December 21 amendment the entire ranged basic interval follows release and receives the intended rate bonus. Healing's 10-second cooldown, Rogue reuse's 3-second cooldown, special/summon clocks, ordinary hero/companion speed, HP/damage multipliers, artwork and rendering remain unchanged. The numerical settings belong in `rules.balance.nightTempo`. No new save fields or new timer loop.

#### Friendly ranged evasion and rescued Neri · 20 October 2026

Owner requires movement-based evasion for friendly ranged auto-attacks and single-target ranged skills, matching hostile arrows. Lock friendly shot direction at launch, resolve contact over each frame segment and expire misses; retain existing damage/effects only on contact. Normal Mage Interrupt/Fracture, Paladin Judgment and ranged single-target pet skills follow this rule too. Preserve authored area/melee geometry and existing cooldown costs. Neri's rescued town service stands openly clear of the Reedport supplier stall; her original artwork remains unchanged.

Pet first skills require no learning. Companion charged second skills already unlock through hero Skill 2 learned from rescued Mira; clarify that existing prerequisite and current unlock state in pet menus. No pet balance/training-cost change. See [scope](NERI_PROJECTILE_PET_20261020.md).

Owner rejects the long blue snowmelt centerline in the reported ravine, then asks to retain the snowmelt idea if drawn properly. Replace the uniform line with a shallow variable-width stream, wet bed, small pools, exposed stones and subtle ripples inside the unchanged channel; retain rocks, banks, crossings and collision geometry.

All pets must visibly announce skill use. Reuse the related bosses' action/material vocabulary at pet scale for both first and charged second skills; visible launch/name cues, charge cues, family-colored ranged trails and truthful contact effects. Keep on-hit effects tied to real hits, existing geometry, reduced-motion/optimization modes and the bounded effect queue.

#### Dreadmaw withdrawal ring — owner decision, 21 October 2026

Dreadmaw deliberately recenters his closing ring on his current position while withdrawing. Terrain can obstruct an opening after the shift; this situational complication is an accepted part of his sneaky retreat tactic. Do not preserve the initial offset anchor or add continuous exit revalidation or a guaranteed reachable escape route for this withdrawal cast. The initial native planner and normal stationary attack remain as implemented. This concerns the enemy withdrawing, independently of the hero’s or companions’ HP.

The current warning follows the same center and gaps used by the resolved closure; keep that readable relationship and existing warning duration, damage, cooldown and terrain rules. This decision accepts the behavior identified as F5 in the dev.142–144 audit; it does not claim that the original code was written with this intention or that every placement is survivable. F5 is closed as accepted behavior, not an outstanding repair. No executable change or new release is required.

<a id="world"></a>
<a id="navigation-quality"></a>
## Pathfinding, collision and performance acceptance for an action RPG

### 16 November 2026 — owner-approved fitness-for-purpose standard

**Design intent:** SIBDLP is a **single-player action-adventure RPG**, not a competitive real-time strategy game. Navigation and collision should support responsive, credible play; they are not intended to simulate competition-grade unit positioning or guarantee mathematically optimal routes.

- **Required:** Characters and map guidance respect real impassable terrain and important authored boundaries. Supported reachable destinations, service entrances, quests, transports, bosses and progression remain accessible. No recurring stuck states, softlocks, unjustified teleports, uncontrolled movement, broken companion/escort behavior, or material combat exploits. Save/state integrity, player controls and scripted events remain protected.
- **Acceptable trade-offs:** A safe route may take different turns, be modestly longer, adjust imperfectly around obstacles, or update guidance after a short bounded delay. An optional visual guide does not need the same waypoint array or shortest path as legacy BFS. Ordinary, recoverable momentary AI imprecision can be tolerated when it does not meaningfully degrade combat or gameplay.
- **Tests should measure player outcomes:** reachability, collision-safe segments and arrival, responsive frame-time impact, credible combat pressure and escort continuity, cancellation/recovery, regional/saved-game compatibility. Preserve exact route parity or deterministic historical geometry **only where it is a genuine authored mechanic or compatibility contract** (for example authored roads, scripted waypoint order, save-critical destinations), not as a universal test condition.
- **Do not lower meaningful safety requirements:** This is not permission for wall clipping, unreachable objectives, enemy attacks through barriers, bypassed travel rules, disabled collision, persistent pathfinding failures, unfair boss behavior, or masking a real regression with weaker assertions. A shortcut must be judged against its actual gameplay consumer and tested in representative terrain.
- **Scope and evidence:** Prefer local, measured changes that remove significant synchronous work with no material player regression. Compare before/after CPU and frame costs. For the guide repair published through [#908](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/908), affected-device acceptance remains under [#886](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/886)). GitHub runner timings establish engineering evidence only. Do not automatically revisit previously optimized companions, pets, charmed creatures, bosses or other actor AI; they have distinct planning/attack contracts. A broader retrospective audit of old route/collision optimizations is **explicitly deferred to another workstream and requires its own scope decision**. The currently authorized Report #40 repair is limited to optional visual map guidance (issue #886 / draft PR #889), not a general optimization sprint.

This decision supersedes blanket expectations that every new valid route must exactly equal the legacy search output. It does **not** supersede any specific authored-lore, combat, save-integrity or collision-safety requirement. See [engineering acceptance guidance](MECHANIC_DEVELOPMENT.md) and the [map/wayfinding investigation](MAP_WAYFINDING_FOLLOWUP.md).

## World geography, regions, structures, transport and dungeons

Authored places, occupied societies, routes, arrival/departure points, dungeon entrances, defended sites and geography. Some subsections also touch combat, art or lore; their original full decision text remains here.

**Decision intent at a glance:** The five inhabited regions retain distinct economies, sites and routes. Restore explicitly approved outward departures; preserve safe arrivals, authored travel access, enemy density, dungeons and save compatibility. Some older regional interpretations remain provisional rather than owner-fixed canon.

### Foundation rules (original baseline wording retained)

#### World regions and authored collision

- Authored water/cliff partitions, bridge gaps, forest clusters and connected roads form five regions. Terrain checks cover every service, captive, entrance, transport stand and boss home.

### Dated decisions and later revisions

#### Ironroot Highlands implementation v0.8.87

The audited handoff establishes Ironroot as the regime's consolidated crown-production province and the Ridge Tyrant as its competent Master of Coin. His argument for the regime rests on circulation, paid work and maintained infrastructure; people need not agree with it. Existing homes, habitats, settlements and Treasury raid rewards remain.

The implementing agent deliberately resolves the handoff's open details as follows: the Stone Colossus is an ancient guardian revealed by older workings, whose territory the regime works around rather than controls; Dara repairs mine equipment under coercion; the Ridge Tyrant's private comfort is supper and a tabletop game by the hearth. Small-scale striking belongs at a Stonecross workbench, with guarded shipping and sealed documents carrying the wider regime connection. The Ridge archers are contracted convoy/payroll escorts using the established archer species and combat behavior. These are implementation choices for Joel to refine during regional playtesting, not claims that the earlier discussion fixed them.

#### Abyss Dragon and air superiority — 8 October 2026

The Abyss Dragon is the Dark Lord’s own purple dragon and personal flying mount. He enjoys flying and chose a dragon matching his preferred clothing colors. Abyss Bastion prepares his air-superiority project: dragon breeding, rider/flight preparation, feeding and supply, and facilities under construction. Air superiority will consolidate his land rule before possible later expansion. Earlier containment/prisoner and autonomous-ally interpretations are superseded. The project is in progress; there is no completed fleet. See `ABYSS_AIR_SUPERIORITY_CANON.md`. Existing fights, anatomy, rescue gates and geometry remain intact. Cindermaw and Dreadmaw keep their existing procedural drawings.

#### Greenwood, Marches and Highlands handoffs v0.8.87

The three audited handoffs supplied by Joel govern these regions. Greenwood stays rural farming woodland: the Forest Crypt is being converted into the Dark Lord's seasonal private estate for himself and trusted friends, with the outsider Guardian acting as trusted caretaker/project overseer. It is unfinished; Dark Crown remains the permanent seat. Borin is valuable for construction craftsmanship, without fixing an exact forced task or a new Guardian biography. Thornfang, Mira, the introductory rescue and creature homes remain independent.

The Marches stay inhabited fishing wetlands. The Keeper is a capable scholar/councillor who proposed specialist capture to hinder heroes, loves fishing and acquired Neri by trading another captive. That trade's participants are unspecified. His old drowning explains the nickname; the Archive's current flooding is an active preservation emergency with an unresolved cause. Neri performs forced restoration in a work area. Mirejaw/Sela and night Wraith phenomena are independent; do not identify them as the trade or the Keeper's servants.

Ironroot stays mountains first. Its established mineral/coin economy supports the regime's crowns; the Ridge Tyrant is a capable Master of Coin. Roads, wages, trade and ordinary homes make the system function while coercion remains. The Treasury is a private residence with retained protected raid caches and an unchanged Wolf protector. Dara belongs in the mine's repair/metallurgy area. The separate Ironroot implementation above records provisional interpretations for her work, Colossus origins and Ridge escorts; they do not change combat or establish those details as earlier user decisions.

These handoffs authorize regional authoring while preserving existing campaign rescue gates, services, boss attacks, normal/TRUE progression and saves. The remaining Greenwood/Marches questions stay open, and Ironroot interpretations remain available for revision. This does not declare all three regions complete.

#### Greenwood flagship selection — 29 October 2026

**New implementation decision — #654, 30 October 2026:** The replacement uses 3200 after comparison of two complete regional concepts and the selected topology at 3200/3400, with fixed art/encounter/economy scale, native land-use/edge and journey measurements, routes and save lifecycle evidence. The new river, districts and perimeter use replace the rejected blueprint. 3200 is a result, not a ceiling inherited from the rollback. The owner additionally approved a focused procedural interior pass: Scornfang's reclamation workplace/private household, the prepared Lifebinder Crypt and occupied Goblin Cellars. His aware skeleton crews came with him, are paid and have reservations/little freedom to refuse the crypt conversion; they were not raised from its graves. No future undead class/neutrality system is implemented. [Implementation, audit and handoff](GREENWOOD_REDESIGN_MASTERPLAN_20261029.md) own the exact evidence; owner first-hour and release approval remain separate.

**Historical selection, superseded:** the owner rejected dev.233's environment and authorized the interim original-layout rollback. [The #644/#654 replacement study](GREENWOOD_REDESIGN_MASTERPLAN_20261029.md) replaces the spatial blueprint, preserves gameplay/progress and compares 3200/3400 without a final dimension choice. The selection below describes the rejected first reconstruction, not a constraint on the new design.

The measured 3200-unit layout is selected over the preserved 2700 baseline and rejected 3400 alternative. The approved 50-decision Piedmont-inspired register governs the working mill and single western pond, staged orchards, separate decorative fruit cellar, both crossings and Scornfang's Treasury. Existing Old Orchard Cellars, Thornfang/Mira, the unfinished estate, six quests, 32 ordinary outdoor enemies and 640 finite outdoor crowns remain. [Authorial register](GREENWOOD_VALE_OWNER_ART_DIRECTION_DECISIONS_20261028.md).

#### Structure scale, edge-space and encounter density · 9 October 2026

Joel extends the 150% sprite pre-pass to houses and interior-linked entrances, all trees including the Abandoned Orchard, player-used zone transports, Dark Lord oppressive architecture, and related major world features. Audit proportion and detail; generally consider 25–50% more **object world-space display size** where justified by hero-relative scale. Do not merely enlarge older 100% raster exports. Add readable structural detail through original-master exports/regeneration.

Spatial arrangement must be audited before major asset finalization. Prefer moving buildings and scenery into suitable underused outer-zone space, with decluttering of redundant props, while respecting geography, path access and settlements. Joel authorizes **cautious map-edge expansion only when required** to fit appropriately spaced objects. Prefer the smallest necessary directional extension over globally enlarging a zone. World size affects enemy positions and pathfinding, so **do not dilute monster encounters, create empty traversal or impose new monster production work**. Preserve normal mob counts, authored encounter groups, road access, travel pace, boss/quest anchors and saves unless a measured, separately justified gameplay fix is essential. Test before/after representative routes and encounter gaps, environmental composition, collision, transitions and mobile/desktop readability. See [WORLD_PROPORTION_AND_DENSITY_GUARDRAILS.md](WORLD_PROPORTION_AND_DENSITY_GUARDRAILS.md).

This records permission and the evaluation procedure, not a claim that map bounds have changed or that the audit has passed.

#### Territorial Monster Forts · 9 October 2026

Joel confirms Monster Forts are defended **ordinary-monster territorial homes**, not capturable forts, additional bosses, tribute strongholds, or player Barracks. Preserve native garrison populations, ordinary rewards and respawns, road/transport access and v4 saves; audit existing strongholds instead of introducing conquest systems. The Wolf hunting ground and Ash-beast roost require local placement correction to keep their established residents and navigable defenses together. See [MONSTER_FORTS_TERRITORIAL_AUDIT.md](MONSTER_FORTS_TERRITORIAL_AUDIT.md).

#### Original outward region transport positions are canon · 9 October 2026

Player correction supersedes the **unintended outbound NPC relocation** in PR #147 (v0.8.105). Restore the merchant wagon departure at the far Greenwood road terminus (2450, 650), the Ironroot Highlands outgoing pack caravan at (3100, 500), and Ashen Frontier's civilian outgoing dragon roost at (3100, 500). They are independent overworld destinations, **not town-service NPCs**. The surrounding established roads and regional dressing matter as part of their locations. Do not move these departures to Millhaven, Stonecross or Emberwatch when changing where the player arrives from another region.

Incoming caravan/wagon landings behind Reedport and Emberwatch, the Stonecross and Reedport ferry piers, Crown route travel hubs and safety clearance all stay in place. Existing saves migrate transport positions, roads and authored environment without undoing defeated monsters, rescues, money, quest state or the v4 schema. This overrides only the mistaken departure move, not the safe-arrival or burst-compression features.

#### 21 October 2026 — defender space and direct workflow (dev.129)

The owner resumed spatial repairs after Treasury recovery, explicitly rejecting broad GitHub checks/reviews and asking for focused quality. Main entrances move toward the corner, the fortified receiving watch waits deeper, and older ranged boss homes sit behind their existing thresholds with summon/body room. Crag and his mounted household archer receive body-clear posts; Crag’s home also retains the existing recovery respawn clearance from arrival. Walls, guard counts, roles, ranges and existing fort bonuses remain. No companion-spreading feature is needed. Crypt/Archive/Mine fort bonuses are still undecided. Specific captain interruption and sunrise/possible sunset flashes remain open, with lighting deferred. Full checklist and evidence: `DEFENDER_SPACE_DEV129.md`.

#### 21 October 2026 — dungeon preparation and leader return rules

Owner requests two entrance choices: enter or build an outside Barracks with recovery selected after construction. Skip repeated prompts for camps requested from this entrance or completed camps genuinely nearby. Apply only to five main dungeons and four Treasuries; side dungeons stay direct/unchanged. Main exits return to their entrance. Unfinished encounters reset on exit/entry. After captain victory, Treasury stays empty for the existing 120-second timer; captain and garrison return together when due/safe. Doors preserve the deadline and collection permission. Main victories/TRUE progression retain their existing rules. Preserve rescued specialists, claimed treasure and death-loss balances. No new fort bonuses or free recovery services.

<a id="narrative"></a>
## Narrative, named characters, lore and Archive writing

Character identity, professional clothing, Archive voice and distinctions between established canon and provisional implementation interpretations. Regional lore is also preserved intact in the world chapter.

**Decision intent at a glance:** Preserve the established identities of specialists and authority figures. Keeper-authored Archive records use his own first-person voice; development directives and implementation disclaimers are not in-world lore. Separate accepted decisions from provisional author interpretations.

### Dated decisions and later revisions

#### Named specialist women · director clarification, 16 October 2026

Mira, Sela, Neri, Dara, Lyss and Vera are women. Their existing regional and professional identities remain. Use recognizably medieval fantasy women's clothing in both captive and rescued appearances: Mira's village kirtle, Sela's hooded travelling gown, Neri's gown and linen work apron, Dara's wool dress with smith's leather apron, Lyss's armored overdress, and Vera's work gown with a substantial smith's apron. Preserve tools, service states, family IDs, colors and collision. This is a consistency correction for these named characters, not a roster expansion or general representation pass. The spoken “Liz” refers to existing Lyss; no character is renamed.

Marshal Veyra, the Ash Sentinel (`citadel`), is also a woman, as explicitly reaffirmed by Joel on 16 October. Her design must visibly reflect this while preserving imposing practical armor, military authority, precise grooming and craftsmanship, the gold helmet ridge, shield, polearm and chest diamond. The Air Marshal Veyrith remains a separate character.

#### Keeper-authored Archive voice · 20 October 2026

The Keeper collected and authored the Archive. Self-history, old-company memories, the Lantern Wraiths' relationship, council records and discoveries he recorded use his first-person voice. Separate Archive prose from shared encounter briefs so development clarification cannot appear as lore. Remove authoring directives, implementation/version-change language, raw internal labels and reward/progression disclaimers from narrative. Preserve legitimate player skill instructions, live numerical figures, established lore and the existing evidence/throne revelation gates. Ledger entries are first-person signed records. No gameplay changes. [Audit](KEEPER_ARCHIVE_COPY_AUDIT_20261020.md).

<a id="visuals"></a>
## Visuals, sprite authorship, camera, terrain and presentation

### 16 November 2026 — adaptive menus and 125% camera (current owner direction)

The owner authorizes a game-wide, player-adjustable **Auto / Compact / Standard** menu density setting: main title and setup screens, every in-game menu/submenu, Barracks roster/services, Keeper Archive books/readings, shops, settings, maps, inventory and recovery/backup dialogs. Persist the preference independently from campaign saves; choose and cache the automatic effective density from actual usable **CSS viewport dimensions and safe-area insets**, updating when presentation geometry changes, not on every game frame. Compact must intelligently redistribute space; it must **not** be a blunt 75% transform that makes type illegible or reduces main touch targets below 44 CSS pixels. Long reading/rosters may scroll. Preserve natural English/Spanish, keyboard, touch and joystick navigation. Improve actual hero class previews through source-bound artwork normalization and a desktop layout that uses its wider space.

The owner also chooses **125% as the new world-camera default**, with 100%, 150% and 175% retained. The new default is only for unconfigured preferences; previously saved explicit per-device screen-mode zoom choices must remain. Camera framing, UI density, Pixi/Canvas pixel density, v4 saves and actual gameplay rules are independent concerns. Review projected warnings, map projection, camera anchors and performance before accepting. Earlier 150% camera decisions below remain dated history, not the new default. This is design approval for a draft, **not** authorization to merge or publish.


Rendering-only boundaries, original sprite masters, camera framing, supported layout sizes and visual cues. Old sprite inventory numbers refer to their dated releases.


### 4 November 2026 — landscape-only phone experience (owner-approved design; runtime pending)

**Stage 4 owner playtest correction — full-bleed viewport with safe-touch UI (4 November 2026; implemented, merged and published in dev.255; device verification pending):** Screenshots from the owner's iPhone Air show black margins outside the inner game and, while physically upright, the iOS clock/battery/Wi-Fi system strip. The owner approves **edge-to-edge world/title/scene backgrounds**, with the actual available device aspect ratio (no stretching), and **all** UI—joystick, abilities, Recall/Target, Menu/HUD, title actions and dialogs—kept inside physical safe insets. Preserve the currently satisfactory **1.5× Canvas phone pixel-density limit**, existing Pixi resolution choices, 150% camera framing and both graphical modes; increasing raster resolution is explicitly out of scope. The candidate expands the always-mounted outer iframe to the full available physical viewport and forwards the outer document's iOS safe insets into the inner game as CSS variables, remapping inset edges after the clockwise rotation when held upright. The game continues to receive normal portrait-independent landscape coordinates; no game rules, saves or texture budgets change. Screen areas already excluded by the operating system/browser are inaccessible to web content; keep the fullscreen manifest preference without claiming status-bar removal is universally enforceable. WebKit issue [#317153](https://bugs.webkit.org/show_bug.cgi?id=317153) was resolved fixed on 9 October 2026, but related [#301994](https://bugs.webkit.org/show_bug.cgi?id=301994) was reopened and still unresolved on 21 October. The correction is integrated through [merged PR #798](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/798) and published on [main `1359218b`](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/1359218b1ff09a49bbadcf66f356b0976e3a2a7b); [release-head focused checks #41817757525](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41817757525), [release-head PWA Chromium update check #41817757697](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41817757697) and [main CI and Pages #41818051507](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41818051507) passed. Owner iPhone acceptance, iOS OS-chrome behavior and the remaining Stage 4 checks are still outstanding.

**Current release status:** The subsequent complete Stage 1–3 workflow in [PR #793](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/793) is **merged and published in dev.254** at [main `58b4100c`](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/58b4100c459bd5e8af694c1da3cca634bde53396), with [successful main CI and Pages #41809923464](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41809923464). The dated Step 1–3 statements below describe their implementation sequence, not unshipped current work. Physical iPhone Safari/installed-PWA acceptance remains pending the owner's playtest.

**Supported platform contract:** *So I Became the Dark Lord's Problem* supports **landscape orientation exclusively for the phone experience**. This includes phone gameplay and its title screen, first-use language flow, menus, HUD, map, Archive, saves/backups, settings, onboarding, and scene loading. Portrait is **not a supported playable phone layout** and is no longer an independent UI optimization or acceptance target. This decision supersedes the **8–9 October portrait-and-landscape support requirements** below and the portrait-preservation clause of [issue #790](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/790). Those earlier records remain historical evidence, not current requirements. Desktop/Chromebook keep their existing presentation and are not orientation-locked merely because their browser window is narrow.

**4 November owner clarification — permanent horizontal presentation supersedes the earlier portrait prompt:** The **game remains visually landscape even when the physical phone is upright**. The player is **not** shown a rotate-to-play message or blocked from gameplay in portrait. The horizontal world, menus and touch controls appear sideways inside the upright phone screen and become normally aligned when the phone is held horizontally. The same game session must stay mounted across changes in physical orientation, including title/first-language selection, backups, maps, active combat and scene-loading contexts. Do not reload the page, recreate a Campaign, wipe input mappings, restart music or alter a v4 save just to reorient the viewport. Desktop/Chromebook remain unaffected. This paragraph supersedes the earlier portrait-blocking design decision, not the landscape-only phone design target.

**Landscape presentation baseline:** Use **800 × 375 CSS pixels** as the existing nominal minimum supported landscape phone viewport, with 844 × 390 and modern short-wide devices as representative additional tests. Respect safe-area insets, browser/PWA chrome, and actual available viewport height; dimensions are CSS pixels, not hardware pixels. Layout should use width rather than shrink all typography, preserve at least 44 CSS-pixel principal touch targets, distinguish the movement thumb area from the combat controls, and preserve all existing abilities and contextual actions. Main-menu actions should remain initially accessible without clipping or page scrolling at supported representative sizes, while inherently long Archive, inventory and service content may scroll **inside** a legible, bounded panel. A physically smaller viewport may use a proportional/bounded fallback; it does not become a newly supported reference profile.

**Camera and runtime isolation:** Keep the 150% camera framing and optional 100%/175% settings, existing isometric world coordinates, map marker inverse transforms, collision, combat, companion AI, navigation, Canvas/Pixi availability and fallback, device-pixel/texture budgets, v4 saves and desktop keyboard/mouse presentation unchanged. **Do not rotate only the world Canvas**, since HUD, dialog interaction and touch coordinates would desynchronize. For the public `phone.html` entry, run the unchanged game inside one continuously mounted **same-origin `phone-game.html` iframe** whose own CSS viewport is landscape in either physical orientation; `styles/phone-frame.css` rotates that entire frame by 90° only when the outer screen is upright. The browser maps transformed pointer events into the frame's normal landscape coordinates, subject to browser/device acceptance. The manifest requests `landscape` where supported; it is only a hint and cannot be relied upon for iOS Safari, which does not offer reliable OS orientation locking. Do not depend on iOS honoring `screen.orientation.lock()`. The new entrypoint and offline-service-worker asset inventory must keep the iframe and its game document from becoming a new network or save-data dependency.

**Historical Step 1 implementation boundary (superseded by complete released workflow):** Step 1 itself was **design and documentation only**. It does **not** change runtime CSS, JavaScript, web manifest, tests, build metadata, player-visible wording, or published behavior. [PR #791](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/791) has already **merged** its landscape title/menu, bilingual welcome, Help & Credits, Settings and Saved Games improvements, but was intentionally merged **without deployment**. Preserve those improvements; later Step 2 must first assess the actual merged result, then optimize it under the new landscape-only contract rather than overwrite or reimplement it. Later Steps 3–4 own rotation safety, platform-specific fallback and focused/browser/physical-device verification. Merge, publishing and comprehensive tests retain separate owner gates.

**Acceptance for this Step 1:** The current authoritative design record and maintained camera/responsive references consistently distinguish the *new target* from the *still-dual-orientation runtime*, and #790/PR #791 are linked for follow-up. No code or device verification is claimed.

**Stage 3 — permanent horizontal phone viewport, 4 November 2026 (implemented, merged and published; physical-device review pending):** On the owner's clarification, the previously planned bilingual rotation prompt and simulation pause are **cancelled**. The implementation keeps the public `phone.html` as a lightweight orientation-aware outer shell, `phone-game.html` as the original phone game HTML, and `styles/phone-frame.css` as the physical-viewport transform. `scripts/build.cjs`, `scripts/site-assets.cjs`, `sw.js` and the manifest are coordinated so both pages remain offline capable and the same campaign can stay mounted while rotating. Stage 2 phone landscape menus continue to run against the inner 800×375-style landscape viewport, independent of the outer physical orientation. Desktop/Chromebook, gameplay rules, input controls and save schemas are not changed. **This was incorporated into merged PR #793 and published with dev.254.** The Stage 3 source/test commit [`666df0b`](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/666df0b1328da6e4e367b0795ede90bbc9893ac8) passed [focused CI #41808418064](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41808418064) (including live Campaign continuity across physical viewport turns and reproducible offline packaging) and [Chromium PWA update #41808418043](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41808418043). **These are emulator/browser results, not physical iPhone Safari or installed-PWA verification.** The full workflow is merged and published at [main `58b4100c`](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/58b4100c459bd5e8af694c1da3cca634bde53396) with [Pages success #41809923464](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41809923464). The remaining acceptance risk is iOS Safari/PWA handling of a transformed same-origin frame, including touch, focus, native backup pickers, audio gesture unlock and safe-area edges; those are Stage 4 device gates. Direct `index.html?experience=phone` remains a diagnostic screen-override path rather than the public fixed-horizontal phone entry.

**Stage 2 — landscape menu refinement, 4 November 2026 (implemented, merged and published; device verification pending):** Continuing this same draft workstream after the already-merged #791 title/menu changes, the phone-only landscape CSS now restores the intended broad title-owned modal widths regardless of legacy dialog-size selectors, raises all five title action targets to at least 44 CSS pixels, arranges the four class-selection cards in two columns, and gives the Adventure and Game/settings indices two columns where landscape permits. Inline graphics/sound settings retain one labeled control per row and a wider scrollable dialog. Existing maps, Archive reading, confirmation flows, title's language welcome, first-use consent and all four class choices remain intact. The earlier portrait rules are historical, while the public fixed-horizontal phone entry uses the same native landscape game layout. The scoped existing HUD tests now include source assertions and real-shell landscape geometry checks for the title, class selection and Adventure menu. **These are implemented in the draft branch; focused validation passed on source commit [`d20eaa3d`](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/d20eaa3d61980669f4042f11294073e6fdc19014) in [CI #41800686562](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41800686562). The subsequent dev.254 candidate [PWA browser #41809626063](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41809626063) and [main/Pages #41809923464](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41809923464) passed. Stages 1–3 are merged and published, but not physically iPhone-verified.** Stage 3 implements a persistent sideways landscape frame in physical portrait, not a rotate-to-play prompt or pause.


**Decision intent at a glance:** The accepted 150% framing and original-master sprite workflow guide visual work; world collision, encounter rules and saves must not shift merely to match an image. Historical sprite counts do not describe today's installed manifest.

### Dated decisions and later revisions

#### 30 October 2026 — obsolete region-floor rasters yield to reconstructed procedural ground (candidate)

The owner directs that the current authored procedural terrain of each rebuilt region supersedes an older generated `terrain:ground:*` raster **when that raster is obsolete**. Evaluate floor surfaces by their current regional authoring, not by historical asset approval alone. Retire only superseded active registrations, while retaining immutable originals, approval records and reversible registry history. Do not apply a blanket ban to intentional road, bridge, interior, rock, scenery or atmosphere art. Keep existing Canvas and Pixi ground-image caching and procedural detail, gameplay geometry, collision and v4 saves intact. Verify any performance benefit rather than assuming it.

The initial source audit finds Greenwood v2 already bypasses T001 ground painting; the proposed material retirement eliminates a redundant live registration without changing accepted Greenwood terrain. March T002 and Highlands T003 were already inactive. Frontier T004 is additionally superseded in the current draft after comparing its uniform old palette to the modern lore and scene placements: selected cool-earth/pioneer-regrowth patches must be part of the ground, not just isolated props. Its approved raster is archived for rollback; ravine, scorched ruins, occupation and roads remain. Crown T005 stays registered pending separate review. This paragraph records the proposed October 30 reconciliation, not a merged build, release or device verification.

#### 29 October 2026 — PixiJS WebGL2 becomes the intended default renderer (PR #574)

The owner has directed **PixiJS WebGL2** to become the primary/default world renderer, with **Canvas 2D** retained as a full selectable backup and automatic WebGL failure fallback. Player-facing labels will be **PixiJS WebGL2 · Default** / **Canvas 2D · Backup** (Spanish **Predeterminado / Respaldo**), without “Experimental.” The historical internal `pixi-experimental.js` filename does not dictate menu wording. This is a product role and intended release change, **not** hardware certification or evidence of better frame pacing.

[PR #574](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/574) implements a one-time migration of old Canvas preferences while preserving later explicit Canvas choices, the manual 15-second Keep/Revert trial, title-first New Game/Continue Pixi preparation, visible Continue with Canvas escape, context-loss recovery/quarantine, original v4 saves and PWA update integrity. The merged source chooses Pixi by default; GitHub Pages publication and owner hardware acceptance are separately verified. Severe real-device performance and [Stage 7 acceptance](PR518_TARGET_DEVICE_ACCEPTANCE_20261027.md) remain unresolved; obsolete [#572](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/572) is not an automatic merge dependency.

#### Procedural canon polish v0.8.79

**Historical inventory:** This era's sprite counts and 'no sprite is active' status do not describe later manifests or current art availability.

Static identity polishing changes drawings only: ten destination entrances, selected meaningful furnishings, individual specialist clothing, regional services and unfinished camp stages. Gameplay/saves/collision remain governed by the existing engine and rules. `GRAPHICS_PROCEDURAL_POLISH_V0879.md` records the scope. The sprite catalog is reconciled to 231 entries (221 GENERATE, 0 ALIAS, 10 KEEP PROCEDURAL), preserving existing IDs and exact runtime keys. No sprite is active.

#### Terrain and effects polish v0.8.80

World-space combat geometry is shared through `rules.combatGeometry` and the separate `combat-visuals.js` presentation module. Its constants preserve the previous hit rules. Circular warnings project world circles; charges and jets use capsules; expanding rings show the actual dangerous band and warn their eventual reach. Ground fills remain below actors, with critical outlines and transient effects above atmosphere. Every main dungeon clips its floor to the exact walkable footprint and draws actual partitions, including legacy dividers and the previously omitted Citadel walls. Terrain materials use stable feathered world patches, continuous collision rims, broken faces and regional route treatment. Recovery events identify their recipients, and normal area abilities/projectile contacts retain class/material identity. No route, position, save schema, damage, cost, cooldown or reward is changed. See `TERRAIN_EFFECTS_POLISH_V0880.md`.

#### Camera framing and supported phones · 8 October 2026

Joel requests camera comparisons at 150% and 175%, retaining 100% as the original baseline. On 9 October, Joel selected 150% as the final standard for desktop and phone. The finalized preference key starts both at 150% while preserving the old comparison preference unchanged for rollback. Players can still choose original 100% or 175% independently for each screen. Camera scale belongs to presentation: world units, simulation timing, collision, target acquisition and attack distances stay authoritative. World drawing, artwork and cues use one camera transform; pointer input uses its inverse. The HTML HUD retains its layout. Desktop and phone remember separate optional camera settings outside campaign saves.

Stop maintaining small-phone layouts: supported phone viewports begin at a short side of 375 CSS pixels and a long side of 800 CSS pixels, including rotation. Release browser coverage exercises that exact minimum, a 393×852 modern phone, 800×375 and 844×390 landscapes, and larger screens. CSS viewport space is distinct from physical panel resolution; a high-density panel does not make a cramped viewport larger. Smaller screens may still open the app but are outside the supported layout matrix; no access block is introduced. Narrow desktop windows keep their desktop identity.

The camera-selection stage initially paused sprite generation, replacement, bulk implementation and additional asset publication pending resumption. Joel resumed that work on 9 October 2026; see the subsequent original-master export decision below. Camera framing is now selected; the native-size artwork targets are recorded in CAMERA_SPRITE_TARGETS.md. This decision does not authorize new artwork or replacements. Preserve all immutable sources, accepted designs, rollback revisions and checkpoints. Test existing artwork first; camera zoom cannot recover detail already discarded in a processed sprite. Judge future art by its actual visible body footprint at the selected zoom and device pixel ratio, not by the transparent canvas dimensions.

#### Original-master exports at 150% · 9 October 2026

Joel authorizes autonomous adaptation and publication of existing sprites, followed by remaining sprites and textures. Fresh 150% exports must start from untouched generator outputs of the accepted revisions. Never enlarge the smaller 100% runtime exports. Verify each original's lineage, dimensions, sizing and placement, including older padded/resized masters. Where an intermediate discarded detail, rebuild directly from the untouched output, preserving only the placement information needed for the new export. Review each replacement in actual game scenes at 150%; simplify or regenerate if its detail still reads poorly. Preserve originals, intermediates, checkpoints and rollback. The agent owns implementation and verification; no further technical approval round is needed.

[SPRITE_ORIGINAL_MASTER_EXPORT_POLICY.md](SPRITE_ORIGINAL_MASTER_EXPORT_POLICY.md) is the detailed policy. This decision records the required approach, not a claim that all assets have been reviewed or released.

<a id="audio"></a>
## Music, sound effects, event coverage and diagnostics

Musical identity, typed gameplay events, effect routing, report interpretation and message history. See the current audio production and soundtrack-design guides for catalog and implementation.

**Decision intent at a glance:** Original contextual music and event-aware effects preserve each region, encounter and material identity; typed game events remain distinct from transient messages and notices. Use the [current audio production guide](AUDIO_PLAYBACK.md) and manifest to determine the *implemented* recording/fallback system.

### Foundation rules (original baseline wording retained)

#### Original contextual soundtrack

- Current music is an original warm-fantasy virtual-instrument score rendered to local MP3 loops, with dedicated place/peace/night/refuge identities and eleven boss/TRUE pairs. Combat intensity adds synchronized stems. The original Web Audio compositions remain a recovery path. See `AUDIO_SOUND_PASS.md` and `AUDIO_PLAYBACK.md`; the multi-file PWA owns all assets and caches them for offline play.

#### Context-sensitive combat audio

**Implementation evolution note:** The active recorded-effect manifest and source may extend this older Web Audio description; preserve the desired contextual identity and inspect the current code.
- Combat audio is contextual rather than event-name-only. The browser shell passes complete gameplay events into `audio.js`, allowing hero class, companion role, enemy identity and projectile/weapon style to select distinct sound families. The current implementation uses layered Web Audio for compact original SFX, but dedicated files under the multi-file PWA asset pipeline are explicitly allowed whenever they improve quality.

#### Audio event-type coverage contract

- Audio coverage is an engine contract. Every literal `Campaign.event()` type must be recognized by the audio layer as either audible or deliberately silent; regression coverage fails when a new event is added without that decision. Combo finishers, companion specials, beam attacks and material projectile families retain their own identities rather than silently inheriting a generic spell/impact.

### Dated decisions and later revisions

#### 28 October 2026 — internal messages and AI-read playtest reports

**Decision: preserve the existing message and diagnostic systems without changing gameplay, exports, saves or UI.** The owner's priority is completing game features, not polishing a retired status feed. The former persistent black bottom message bar must not return.

The sources serve different purposes:
- `Campaign.say()` in `src/prototype/engine.js` keeps at most **7 session-only, plain-text messages**. Selected menus and interaction failures still consume the last message for short actionable status; the buffer is not disposable dead code. It is not the old visible scrolling log.
- `Campaign.notice()` maintains the separate on-screen notices and up to **60 recent session notices** for Announcements. Quest and discovery narration can also be reconstructed from existing saved facts. This is not the same history as `say()`.
- `Campaign.event()` retains up to **400 typed, game-time-stamped gameplay events** in `s.statistics.events`. The existing `Export playtest report` in `src/prototype/app.js` includes those events, hero/state context, bounded performance/frame/slowdown diagnostics, companion diagnostics, and optional crowd/renderer recordings. It does **not** directly export `game.messages` or `noticeHistory`.

**Rationale:** reports are primarily interpreted by an AI alongside repository source. Structured event types, timing, context and bounded cost measurements support stronger cross-system analysis than seven untimestamped strings. Coincident activity is evidence to investigate, not proof of causality. There is no demonstrated missing diagnostic evidence that would justify exporting the old messages, duplicating them, expanding logging or reintroducing the removed UI. The seven-entry buffer itself is not a credible explanation for the observed performance stalls.

**Revisit only when a real playtest report cannot answer a specific debugging question:** identify the missing observation and instrument its owning subsystem narrowly. Prefer bounded, typed and time-correlated records with clear lifetime and overhead, rather than a free-text feed. Only consider an optional excerpt of internal messages if a concrete bug shows uniquely valuable text absent from structured events; preserve existing menu feedback and the modern Announcements channel. Any such follow-up requires a separately authorized change and appropriate focused tests. This record makes no runtime, export-format, save-schema, PWA, CI or release change.

<a id="saves"></a>
## Save modes, software boundaries and historical release governance

Succession, backups, save compatibility, PWA/application boundaries and cross-system release decisions. The dated Snapshot authorization does not override current owner consent.

**Decision intent at a glance:** Standard and Succession modes retain their distinct persistence semantics; exports remain portable local backups. Current owner authorization, not a dated Community Snapshot approval or waiver, governs implementation, testing and release.

### 8 November 2026 — close intensive performance optimization; maintain evidence-based exceptions

**Owner decision — phase complete, not a universal performance certification.** The Chromebook-first intensive optimization sprint is finished because recent firsthand play is comfortable and the measured benefit of continuing indiscriminate optimization has become smaller than the opportunity cost of substantial new game work. This **replaces performance as the default development priority** without weakening the underlying engineering quality policy. The primary owner reference machine remains ASUS Chromebook Plus CX5403CMA-DB588, Core Ultra 5 / 8 GB, Chrome desktop; the iPhone Air reportedly plays comfortably at 60 FPS but is **not** the limiting device. The original approximately 20 FPS throughout the full campaign remains an aspiration for demanding activities, **not** a certified whole-game result.

**Actual-device evidence and limit:** Latest owner Chromebook Report (39) identifies loaded dev.276 `buildCommit=ee44c2f9975a9ced0b392ad19f2e317a01e669f8`, with Canvas2D as both preferred and active renderer. Separate short windows show approximately 30.3, 29.2 and 19.5 **issued world draws per second**; the final 180-callback window had frame-work p95 43.5 ms, companion AI p95 23 ms and a retained 109.9 ms enemy-AI outlier. These results support **successful tested-scene playability**, not GPU-presented FPS or stable 20 FPS for every character, region, renderer and encounter. Earlier owner Report (38) at dev.276 `c56b205...` independently reproduces a **real Highlands Pixi procedural-art exception leading to Canvas fallback**; that bug is neither ignored nor incorrectly attributed to the Chromebook GPU. Keep its specific investigation under [#841](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/841), separate from [#755](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/755) comprehensive acceptance limitations.

**Maintenance trigger:** Resume performance work when a specific freeze, persistent unusable control cadence, meaningful real rendering fallback/failure, sustained sub-target playability, new-feature regression or a clearly measured and material improvement justifies it. A historical open issue, synthetic microbenchmark, occasional 50–100 ms spike or an unmerged experiment **alone** is not a reason to reopen the full program. Preserve the reliable Canvas fallback and WebGL crash-loop protection, original graphics and warnings, enemy/companion AI, combat fairness, controls, offline installability, and v4 save compatibility. Do not reset browser storage or delete the owner's recovery hold for test convenience. Record any maintenance fix with exact build and focused regression proof; new player releases remain separately gated by their actual task and owner authority.

**Next priority and delegated creative scope:** The owner directs development attention to **Dark Crown**, continuing from the [approved concept/design contract #707](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/707), substantive [lead PR #769](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/769) and dependent [natural-landscape draft #794](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/794). For that scoped regional project, the owner grants autonomy to finish implementation, reconcile tests and docs, and merge/publish when genuinely ready, rather than demanding another design questionnaire or premature personal playtest. Authorized invention of missing lore must fit the existing world, established plot and characters (including Snowball), prior owner feedback and canonical decisions; it must not overwrite known character/campaign facts. Verify fresh source, dependencies, actual targeted CI and delivery before any merge; broad unrelated changes are not authorized. Owner intends to review the finished region naturally when reaching it in campaign progression. The delegation is a **decision**, not a claim that Dark Crown implementation is already in the live game.

**Status source:** [Performance closeout #839](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/839); [development state](DEVELOPMENT_STATE.md) owns published build receipts and owner-device acceptance details.

### 3 November 2026 — IndexedDB migration deferred; revisit at future development stages

**Owner-approved decision (issue [#773](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/773), implementation [PR #775](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/775)): DEFER, not reject.** Keep the existing browser `localStorage` v4 primary save and one recent validated recovery checkpoint **per existing mode**, with writer fencing, legacy import, manual external JSON exports and optional browser storage-persistence protection. Do **not** migrate production campaign data to IndexedDB, enable dual writes, change the save format/keys or increase local checkpoint counts under this approval.

**Revisit triggers:** At a later substantial save/storage architecture stage, **before** committing to packaged/native app storage, **before** a deliberate increase in saved-state size/slot count, or if reproducible quota pressure, corruption, eviction or main-thread save latency creates a material problem. There is no arbitrary calendar deadline or standing authorization to migrate. The future implementer must review this decision before the dependent stage and remeasure representative current saves (including near-quota cases), write/serialization p95 and p99 on target devices, browser/PWA differences, offline updating, multi-tab contention, cancellation and recovery. Compare the safer current system against an isolated, non-destructive IndexedDB prototype using a **single** authoritative source, transactional verification and rollback, and present a concrete GO/DEFER/NO-GO recommendation. An actual production migration requires **separate owner approval** after reviewing compatibility and data-loss risks.

**Why defer now:** IndexedDB may allow async transactions and practical storage headroom but does not remove origin-wide deletion/device-loss risk; no current real-device measurements justify its additional migration and cross-tab complexity. Externally retained downloaded files, not the browser's local recovery checkpoint or persistence permission, protect against cleared site data. The owner authorizes merging the tested #775 durability improvements when ready; this decision **does not** authorize comprehensive test suites or assert device verification. See [save recovery and IndexedDB feasibility](SAVE_RECOVERY_CHECKPOINTS_DEV176.md).

### 31 October 2026 — web updater is transitional; native application delivery requires a new decision

**Current approved scope:** *So I Became the Dark Lord's Problem* is currently distributed through a browser link (GitHub Pages), with optional browser-installed PWA behavior. It is **not** a native mobile or desktop application. PR [#686](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/686) introduced the automatic pre-title update gate; PR [#693](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/693) implemented incremental network transfer for subsequent web releases. The service worker constructs a coherent, complete **new logical offline package** before activation, reusing unchanged cached files and fetching changed or missing files. That does **not** mean replacing/downloading the entire game on every release, nor does it imply an in-place partial overwrite of running code. First installs or evicted browser caches can still require full downloads. Mid-session updates retain player-controlled installation; saves are separate from the resource cache. See [web updater implementation notes](REGIONAL_GRAPHICS_PREPARATION_TITLE_SCREEN_20261027.md#30-october-2026--incremental-browser-updates-and-offline-cache-audit) and [current release evidence](DEVELOPMENT_STATE.md).

**Future intent — planned, not implemented:** When the owner decides to distribute a packaged application (potentially iOS, Android, Windows, macOS, Linux or another target), **reassess the update architecture before choosing or shipping that target**. The present browser service-worker solution is a web-distribution implementation, not a mandate to replicate it inside a native shell. Choose the platform and distribution channel first, then evaluate platform/store-managed app-binary updates, optional separately downloadable game-content updates, signed package integrity, installation and rollback, offline behavior, network/storage cost, security, cross-version multiplayer or services only if ever introduced, and save ownership/backup/migration. Preserve the distinction between an **application update** (possibly subject to an installer or app store) and a **content update** (possibly incremental without replacing the binary). Do not assume one architecture fits every platform or that any specific app framework/store has been selected.

**Compatibility and owner authority:** Prefer routine incremental, backward-compatible releases. A future change that intentionally makes older builds unusable, forces a minimum application version, breaks save compatibility, or requires a destructive migration must have a **separate owner-reviewed compatibility and release plan before implementation or publication**. That plan should state the rationale, affected players and platforms, save/backup/migration and recovery path, offline implications, notification/consent experience, and tested fallback. Do not introduce silent forced obsolescence as a by-product of today's updater. This decision **does not implement a breaking-update approval mechanism**, approve a native port, change runtime behavior, authorize a release, or promise indefinite support for every historical version.

### Shared application and release foundations (historical recorded wording)

Design documents 01–08 define the world, economy, combat, ending and Nightmare rules. Documents 09–10 add execution and audio. Document 11 adds Succession; document 12 records verification. Later specific decisions supersede earlier assumptions.

The expanded shell runs one shared Campaign state. `data.js` carries approved content tables, `engine.js` owns campaign state and combat, `progression.js` owns growth/training/equipment, `save.js` owns serialization/validation/migration, `world.js` owns authored world generation, `navigation.js` owns collision/pathfinding, `renderer.js` owns presentation, `persistence.js` owns browser storage, `platform.js` owns device presentation and `menus.js` owns specialist/expedition menu definitions and actions, `app.js` coordinates controls and shell lifecycle and `audio.js` owns original local music and sound. The legacy implementation remains available independently.

The expanded game is published at the existing GitHub Pages URL; legacy.html retains v0.5. GitHub Pages/PWA is the supported and canonical game target, with assets cached by the service worker after the first connected load. The game is explicitly a multi-file application: JavaScript, CSS, images, audio and future asset types may remain separate files. No feature, test, asset pipeline or release decision may require preserving a self-contained single-HTML build. Historical portable HTML output is optional legacy convenience only and may be incomplete or retired rather than constrain the live game.


### Foundation rules (original baseline wording retained)

#### Succession persistence and reset

- Succession is optional for a fresh Normal or Nightmare run. Crowns, boss facts, prisoners, services, quests, resources, equipment, supplies and party survive. Class, level, XP, learned skills, ranks, discipline-training ranks and temporary buffs reset. In draft PR #934, Shared Training retains knowledge of the fallen classes and evaluates their innate growth at the successor's current level for companions only; the successor's personal passives and talents still reset. Inherited equipment and supplies are an interpretation of retained progress and a playtest tuning point.

#### Portable backups and Succession rewind

- Offline exports are portable backups. Reloading the current Succession run cannot restore fallen classes, while deliberate imports of older exports can rewind it. There is no online anti-cheat service.

### Dated decisions and later revisions

#### v0.7.0 audit fixes

Attack and quest prose no longer drives mechanics. Explicit rule tables define stages, motion, damage, recovery and authored sites. Existing version-4 saves remain compatible, with repaired road/site geometry and safe positions when changed terrain overlaps a saved actor. Legacy v2 exports remain backed up unchanged; their supply values, regional buildings and selectable weapons carry forward. See `AUDIT_FIXES_V070.md` for all 23 findings and the limits of automated acceptance.

#### Community Snapshot after #308 · 15–16 October 2026

**Historical, one-task authorization:** The old no-test/no-PR/publishing restrictions were specific to that dated Snapshot task. Active authorization and testing policy live in [AGENTS.md](../AGENTS.md). Historical scope is reproduced verbatim below.

Owner authorizes a consolidated procedural-art pass, late-game troop improvements, eleven TRUE-boss pets, incoming bug fixes and safe presentation work. No tests/build/browser/CI/PR/deployment until separate final validation authorization. Combat/AI performance is assessment-only. This supersedes earlier workflow requirements to run focused tests during implementation, but preserves every release gate.

Pet ownership derives permanently from existing `s.true`. One individual per canonical boss, free admission through any completed Barracks, standard active slots/reserve and recovery; resting/fallen pets stay in the roster and cannot be dismissed for fresh health. Historical winners need no replay. No summoning, labor, extra party slots or enemy-AI reuse. The existing level, Companion Vitality and Expedition inheritance formulas now also apply to this explicit pet type, superseding the older troop-only scope above without changing prior troop bonuses.

Implementation choices are provisional until final validation: Expedition-4 Power Strike self-protection and retreating Triple Shot Slow; ally-sized, capped pet kits; individually authored procedural miniatures; selective aesthetics within an exhaustive source census. Current enemy AI, hero kits/AV, reward/progression, maps and PWA contracts remain. See the Community implementation, art, balance, performance and validation records; source inspection is not runtime evidence.

The owner requested a source audit before execution, then authorized corrections to all seven findings and a second source audit. The first failed readiness claim is withdrawn in the execution-audit record. Corrections remain within this same branch and the no-execution restriction remains active. Per-design candidates preserve prior evidence as history; the reconciled art review counts drawing contracts/aliases rather than unique assets or visual approvals. Native aesthetic acceptance and actual balance require the later authorized validation cycle.

## Preservation and evidence boundary

**Completeness check:** All 29 baseline rule passages and all 32 prior dated decision bodies appear above once, reorganized under their principal topic. Dated language is kept as evidence, **including** old one-task instructions; the table marks the known supersessions rather than deleting contradictory history.

**Source of historic ordering:** [Previous chronological version at commit f1d23ac](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/f1d23acbf8ff0d11670050cc8c9b11171301ab27/docs/DECISIONS.md). For current implementation use [source owners](ARCHITECTURE.md), [development-state releases](DEVELOPMENT_STATE.md) and feature-specific approved contracts. This rewrite does not claim a gameplay execution test or owner approval for new implementation.

### 31 October 2026 — soundtrack technical integration without mandatory first audition

The solo developer defers artistic listening and authorizes technically checked integration and merge of 65 new musical recordings without implying any unheard cue was creatively approved. Browser autoplay requires a user gesture; play the main title theme when the user permits audio and on later returns to title. In-game menus and ordinary manual pause freeze simulation without suspending music or resetting its selection; Continue requests the current saved location score before play when available. Protect the 18 Dark Crown original recordings and existing environmental/effect assets. See `docs/AUDIO_PLAYBACK.md`.

### 15 December 2026: Mage Silence Field caster recovery (PR #934 draft)
Historical #934 rule. The 19 December #957 decision above extends the caster’s 0.75-second recovery to all companions, including party pets. Only enemies inside remain silenced for the full field duration.

### 15 December 2026: Charged-skill gesture versus preparation (PR #934 draft)
Owner requested shorter mandatory contact while preserving a deliberate hold and accessibility for less precise players. Ready and cooling skills use the same selection thresholds: normal on release below 0.30s; ambiguous 0.30–<0.35s cancels; deliberate hold at least 0.35s selects charged. Releasing after selection commits the remaining authored preparation (0.65s baseline; selected hero slots 7/8 use the later availability amendment's longer times, from initial ready contact or queued cooldown readiness), preserving the original target/encounter receipt, interruption, resource and recovery rules. A full hold still releases normally. Subsequent inputs queue while a committed preparation is running. Menus, focus loss and invalid lifecycle clear pending input. This supersedes previous mandatory full-hold and 0.20/0.25s selection instructions, not the actual combat preparation time. Candidate pending runtime acceptance.

### 15 December 2026: Hero skill availability (PR #934 draft)
Owner approved treating recovery and preparation as a joint balance budget, especially replacing 40-second ultimate recovery. New numerical candidates and class-specific preparation are documented in [rank-balance workstream](HERO_SKILL_RANK_BALANCE_20261214.md). Global 0.35s deliberate gesture unchanged; 0.65s baseline remains for ordinary hero and companion skills. This supersedes earlier fixed hero preparation and recovery figures only, not the native interrupt, training, cooldown ownership or save contracts. Pending runtime acceptance.

- **15 Dec 2026, #934 (draft):** owner approved Rogue automatic-primary Charm before damage. The fixed 12% roll occurs only after native hit gates and positive damage calculation; capture replaces HP loss and kill rewards, failed roll resolves native damage. Historical surviving-primary-only instructions are superseded for this candidate. All eligibility, quotas, save RNG and provenance remain unchanged. See `docs/HERO_SKILL_RANK_BALANCE_20261214.md`.


### 15 December 2026: Charm pity, allied healing and class knowledge (PR #934 draft)
The owner approved hidden campaign-wide hard pity on the eighth eligible automatic-primary Charm contact after seven failures; normal chance stays 12%, success resets, invalid contacts never count. Capture is before HP loss and replaces the primary damage/reward. Optional compatible v4 `rogueCharmFailures` defaults to zero for historical saves. Native boss-pet instant ally Heal accounts for incoming restoration. Shared Training inherits applicable current discipline bonuses and current/fallen class innate growth at the current hero level: Paladin HP and armor effectiveness, Mage damage, Ranger speed and special cooldown reduction, Rogue critical chance. The existing 60% cooldown cap is retained; no historical level snapshots, fallen talent inheritance or personal multiclass hero stats. New individual companion special releases use the inherited reduction; recovery buffs apply consistently to eligible Heal casters. Basic cadence, global locks, interruption penalties and passive guard clocks remain unchanged. Shared Heal urgency triage and conditional second stack (maximum two) are implemented in the draft; integrated validation remains pending. Preserve base 10s/5s healing; see [current handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026). Candidate only, exact-head integration pending; no merge/publication authorization.


### 15 December 2026: PR #934 reconciliation checkpoint, full scope retained
Owner clarified that the temporary reconciliation pause is a deliberate checkpoint after rapid accumulation of interdependent balance and shared-system changes; its purpose is to review the combined candidate, detect stale assumptions, unintended interactions and gaps, and establish a coherent continuation plan before further gameplay changes. It does not cancel, defer or narrow any previously approved four-class skill, combat or companion improvement in PR #934. The checkpoint ends when the scope, evidence, risks and remaining work are reconciled, not when all release tests are already complete. It remains open until that review is evidenced. Reassess earlier classes against later decisions, reconcile interactions and documentation, and then complete the remaining agreed work in the same combined candidate. Goal: the complete package for the forum community, not a partial update. Avoid unrelated additions, preserve current-main improvements, validate and prepare for release; separate explicit merge/publication authorization remains required. The [current workstream handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) is authoritative for outstanding work and validation status.


### 15 December 2026: Rogue has equal scope in PR #934
Owner explicitly rejects excluding Rogue because of previous PR #921. B1 is the starting balance, not a freeze or defect-only exception. Reassess her full skill repertoire and rank progression against the same criteria and later shared-system decisions as the other three classes; make justified scoped improvements, preserve established identity and successful existing mechanics. The review remains outstanding and is part of the complete combined release. See the [current handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026). No new numerical decision or release authorization implied.

### 15 December 2026: Preventive Shield Stance resistance
Owner approved 6s base recovery after lowering/expiry, independent Bash unchanged. New Slow and Dizzy applications while raised receive 35% duration reduction and the same reduction in new Dizzy debt at rank 1, +5 percentage points per rank to 70% at rank 8, including the existing +0.25s duration. Raising never cleanses, suppresses, shortens, or refunds already-active effects/debt; retain native max-duration, stacking and movement. Lowering never alters previous applications. No general immunity, other status changes, inheritance, or new save fields. Existing stored cooldown seconds remain literal. Integrated validation pending; ward cooperation and ordinary knockback effectiveness/resistance remain separate reconciliation items.

### 15 December 2026: Ordinary knockback and Concussion overhaul
Owner approved meaningful displacement for all four classes, hostile actors and companions, plus reciprocal Concussion (1.5–2.9s hero rank progression, enemy authored durations, no refresh while active, 1.5s post-recovery grace), and preventive 35–70% Shield Stance resistance. Displacement first stage: shared collision/leash-safe ordinary push resolver; remove companion 45-unit authored clamp and 42-unit movement cap and hostile 90-unit movement cap. Hero distances: Bash 120–190, Vanguard 100–170, Force Pulse 90–160 / charged 130–200, Ranger 110–180 / 150–220, Rogue 90–145 / 120–175. Charmed native 80–110, signature/heritage 100–130 by mastery. Selected hostile elite/captain/boss ordinary pushes 120–240; dedicated Thorn scatter, boss grapples, committed motion, scripted pushes and traps remain separate. Shield reduces new ordinary displacement only at contact. Concussion behavior, icon and bilingual reference were outstanding at this historical first stage and were implemented later (ebfc87b, 3ca00f8). Wider hostile profile review and integrated validation remain outstanding; no partial release.

### 15 December 2026: Mobile Rogue music fields and persistent feedback
Owner approved replacing stationary Skill 5 fields with mobile, Rogue-centered fields to support movement-led combat. Keep two independent field instances, exact authored radius/duration, 0.65s pulse cadence, hostile target caps, line of sight, additive overlap and existing critical/expiry rules. Both fields follow live hero coordinates for protection and enemy pulses; movement invalidates cached ally visibility. Shared procedural painter on Canvas/Pixi overlay shows gold Sticky Shuffle, violet Briar Boogie, a second inner ribbon for identical overlapping fields, limited bell/note accents and reduced-motion support. No assets, per-target particles, state mutation or save schema change. Art mockup is directional, not native screenshot. Browser visual and device-performance acceptance pending; no release authorization.

### 15 December 2026: Universal defensive hierarchy and consolidated continuation (PR #934 draft)
The owner supersedes strongest-only native ward/stance policy: all protective music comes first, then distinct native magical wards multiply in application order, with independent expiry and same-source refresh, then applicable independent physical defenses. Preserve authored effect scope, eligibility, armor ordering, and accepted additive overlap of two mobile fields. No new general HP reduction or additional cap. Implemented in draft #934 with controlled layer and expiry checks. Concussion and Impact Damage are already implemented candidates (ebfc87b, 3ca00f8), with provisional named-boss hard-control exemption; validate rather than reimplement. The [current handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) is the single operative backlog; historical instructions and evidence are not additional tasks. Draft #934 incorporates main through dev.302, including published #932 suppression and the transferred #933 reaction on top. Remaining flight and ranged review belongs to the Ranger pass. Complete approved Ranger/Rogue work and combined regressions; keep draft, no merge/publication authority.


### Owner-approved taunt targeting amendment — 15 December 2026
The owner explicitly corrected the earlier message copied by mistake: the latest collaborative proposal is approved and supersedes the blanket exception for scripted boss specials. Judgment / Grand Judgment keep fixed 3s / 4s boss durations and existing ordinary durations, independent clocks, hit admission and refresh rules. A lawful free target decision can prefer the Paladin for newly selected offensive directional, line/charge, volley, targeted ground and multi-mark special attacks. Preserve original warning and queued sequences, geometric damage to all actors, movement and terrain/arena admission, native rings, fixed formation/patterns, summons, self-defense and victim-specific scripted mechanics. Archive fresh hook and sabotage aim can redirect, while existing captures and native hit-time healer/capture selection retain their rules. Cindermaw ally equalisation retains intrinsic selection; the subsequent approved pending amendment additionally clears Taunt on successful commitment; new Mire directional aim does not replace native capture resolution. Cindermaw charge/seal eligibility uses the same redirected target when taunted. Captains (including Dreadmaw) already receive the lawful ordinary target from the shared enemy decision; native geometry and tracking remain intact. No damage transfer or changes to boss duration, phases, cadence, or v4 schema. Candidate source and focused target-selection tests updated; full native campaign, browser and encounter acceptance remain pending. No merge/publication authorization.


### 15 December 2026: Universal Weaken and Paladin repertoire (PR #934 draft)
Owner-approved design (implementation status tracked separately): universal 10% additive outgoing reduction per active stack, seven-stack cap; independent expiry, repeated applications add, overflow discarded, no refresh/replacement/grace; partial cleanse removes longest remaining stacks first, full cleanse removes all. Existing icon shows active count. Skill 2 retains reviewed progression (tap 1/2/3, charged 1/2; 3–6.5s / 4–7.5s), Consecrated Wave two stacks (working interpretation: all ranks), 5–8.5s. Oath Strike replaces Weaken with 150–220 radial push using shared Concussion and impact rules; Last Bastion loses Weaken but retains protection and existing cleanse. Approved Cindermaw and Dreadmaw counters are case-specific; no general enemy redesign. Rogue individual balance deferred to her phase, Ranger flight/ranged decisions to his. See the [binding decision record](HERO_SKILL_RANK_BALANCE_20261214.md#universal-weaken-reconciliation-inventory--15-december-2026-binding-decisions-and-historical-source-review) for exact approved mechanics, including both boss counterplays, and the [implementation evidence](HERO_SKILL_RANK_BALANCE_20261214.md#weaken-and-paladin-implementation-evidence--15-december-2026) for validation status. No release authority.

### 15 December 2026: Gameplay-first design principle and Dreadmaw cleanse timing
Owner establishes gameplay as the design tiebreaker. The binding principle and encounter-specific clarification (Concussion legitimately delays Ash Carapace without forfeiting its later HP-based activation; persistent field exposure and accrued cooldown debt remain) are recorded in the [workstream scope](HERO_SKILL_RANK_BALANCE_20261214.md#owner-scope-and-status) and [Dreadmaw decision](HERO_SKILL_RANK_BALANCE_20261214.md#owner-approved-dreadmaw-weaken-interaction-15-december-2026). Do not treat this index entry as a separate implementation specification. Source agreement and native delayed-phase/cleansing regression verified; outstanding integration and player acceptance are tracked in the [current workstream index](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026).
