# Resuming monster balance and the Greenwood Skeleton pilot

**1 January 2027 · Deferred by owner until the next monster balance pass.** [#1135](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1135) stays open and unpublished. This deferred work does not block v0.9.2 functional completion. No later release has been assigned. The priority is a game players can save, resume and finish. A proven progression or save defect still merits its own fix.

**Next decision.** Discuss the twelve Charmed heritage abilities against the hostile roster. Decide which rewards should stay exclusive to earned companions and where the player actually lacks a distinct opponent. Then revisit the four Skeleton techniques in Greenwood Vale and Forest Crypt. No other regional attack kit, blanket heritage transfer, new training purchase or expansion of the pilot has been approved.

## Which record to trust

| Question | Evidence and limits |
|---|---|
| What should ship now? | [#870](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/870) tracks deferred work. Resume only when monster balance returns to scope. Earlier conditional merge language and old publication checklists are superseded. |
| What did the owner decide? | [#871 final implementation directions](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/72e88a7a4264fed6b154cd314837ea1ec9451fac/docs/MONSTER_SKILL_LORE_WORKSTREAM_HANDOFF_V092_20261115.md#owners-27-answer-implementation-direction--16-november-2026-later-decision-authority) consolidate 27 responses. The final section supersedes earlier statements about Mira, translation and Charm. The 29 approved titles appear below. Do not repeat the questionnaire. |
| Where did the work go? | [#900 implementation record](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/29264ab61d075a7c7ab66b336c800ae38145545e/docs/MONSTER_SKILL_LORE_IMPLEMENTATION_V092_20261116.md) covers four new techniques and 25 contextual titles. [#1135 pilot code](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/tree/dc917f3f396acdd6b79a76954629ff6f9d4ab1cd) recovered only the four techniques on dev.441. Its dev.442 label is historical. Neither draft is evidence of deployment. |
| What does the game do? | Reviewed [dev.450 source](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/tree/f763871c713981a2063c25c6934a8095f3f91614) on 1 January 2027. Use [current main](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/tree/main) when resuming. Compare those revisions before adopting numbers or behavior. The pilot branch diverged and GitHub reported conflicts at review. |
| What still needs evidence? | The dev.443 assessment was recovered from the prior discussion and checked against source. Priorities are judgments. The roster below describes configured moves, not measured frequency or a guarantee every role spawns. No new playthrough accompanied this documentation pass. |

## Design decisions to preserve

Lifebinder brought aware Skeletons to Greenwood to convert an existing crypt into a winter residence. They are paid workers with agency, craft knowledge and defense drills. They did not rise from its graves. Architectural conservation, adaptive reuse, surveying, mortuary science and thanatology inform their techniques. **Thornfang arranged for Mira to train the defenders.** This later owner addition supersedes the earlier denial in #871. It leaves Lifebinder in charge and preserves Mira’s Millhaven, rescue and Skill 2 story. Verify narrative integration separately.

Use authentic professional terms that also sound like attacks. A player should understand the danger without recognizing the joke. Work characterization into existing scenes. Keep the same names and presentation in both pilot zones. **All monster technique names stay English in both English and Spanish modes**, including all 29 below. Keep surrounding descriptions, controls and status explanations bilingual. A later Spanish naming pass requires a separate decision. Avoid a new tutorial or long lore explanation.

Normal should deliver occasional memorable threats. Guardians use these sparingly at their posts. Investigate weak behavior before changing stats. Nightmare and advanced encounters should reward experienced play while preserving escape routes, cover and a fair opening at level one. Do not add courtesy delays between unrelated actors or redesign unrelated captain and boss rotations.

## Existing repertoire

Read the [role profiles](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/f763871c713981a2063c25c6934a8095f3f91614/src/prototype/rules.js) with [tacticalRogueMove and release logic](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/f763871c713981a2063c25c6934a8095f3f91614/src/prototype/engine.js). These are **conditional maneuvers** alongside ordinary attacks. They do not describe the proactive craft rotation. M and R mean melee and ranged profiles.

| Species | Ordinary M | Ordinary R | Ringleader M signature | Ringleader R signature |
|---|---|---|---|---|
| Goblin | Blinding Dust | Blinding Dust | Gang Boss Smoke Trick | Slingmaster Split Screen |
| Skeleton | Bone Hook | Bowguard Withdrawal | Ossuary Rattle | Bone Archer Pinning Volley |
| Mireling | Bog Tangle | Retreating Bog Spit | Broodbank Coil | Broodspit Barrage |
| Reed Beast | Tier fallback | Reed Spit Screen | Reedquake Kick | Reedbank Mudscreen |
| Lantern Wraith | Fading Grasp | Spectral Backstep | Graveveil Retreat | Spectral Withdrawal |
| Wolf | Flanking Snap | Covering Howl | Alpha Crossbite | Alpha Covering Howl |
| Ogre | Rockside Slam | Covering Stone | Boulderhand Sweep | Stone Thrower Denial |
| Orc | Battle Shove | Retreating Axe | Warband Shoulder Drive | Axe Thrower Crossfire |
| Raider Archer | Disengaging Shot | Disengaging Shot | Bow Captain Shoulder Break | Veteran Archer Denial Shot |
| Ash Stalker | Shadow Sidestep | Shadow Screen | Nightclaw Reversal | Dusktrail Screen |
| Ash Beast | Cinder Feint | Cinder Spit Screen | Ashmane Backlash | Cinder Spitter Smokecloud |
| Crown Soldier | Shield Reposition | Shielded Backstep | Shieldwall Counterturn | Crown Volley Screen |

- **Guardians.** A melee Guardian normally takes its species maneuver. Reed Beast has no dedicated melee entry in this table, so check the tier fallback (Desperate Feint for ordinary, Territorial Shove for Guardian). A non-Crown ranged Guardian takes Guardian Covering Withdrawal ahead of its species entry. Ringleaders retain the basic profile and select a signature under pressure or injury when its targeting allows. Check actual tier, role and ancestry on the spawned unit.
- **Triggers.** The normal AI can assess an engaged monster below half HP, facing a higher-level hero, under two active attackers or outnumbered locally. A monster three or more levels above the hero is protected from that ordinary eligibility path. Selection can lead to support, an occupied post, reinforcement, defense or escape. Eligibility alone does not guarantee a cast. During escape, a defensive move can replace a forward dash. Check target range, line of sight, control and actual release.
- **Compare effects.** Skeleton, Reed Beast, Orc and Ogre share a melee sweep pattern with different radii and pushes. Their ranged profiles share a bind label. That label alone cannot establish effect or damage. Read `tacticalUtility` before the generic fallback. Slingmaster Split Screen interrupts, Broodbank Coil roots and Reedbank Mudscreen slows. Smoke Trick grants cover. A volley title does not prove arrows exist. Compare what the player can dodge, interrupt or block.
- **Encounter exceptions.** Inspect melee, ranged and hybrid stance, Guardian status and actual Ringleader waves independently. Crown units may alternate their ancestry and Crown doctrine. Mounted roles can substitute a dash. Separate night actions (Soul Drain and Shadow Pounce), spitter projectile control, healing and melee protection from tactical maneuvers. Check the Treasury, side rooms, Forest Crypt, Archive, Mine, Abyss Bastion and Citadel populations before inferring a role from a region. Summons and bosses require separate eligibility checks.

## Species assessment and heritage discussion

The dev.443 review found that survival, escape and support were generally well covered. The main gap was how differently enemies threaten the player on offense. Priorities below express that review's judgment, updated for fixes through dev.450. They are neither approved new skills nor a requirement to give every species another attack. Regions group familiar encounters. Check later reuse, dungeons, night spawns, hybrids, mounted troops and Crown ancestry separately.

| Region or encounter | Species | Existing behavior and question to revisit | Charmed heritage, effect and base cooldown | Priority |
|---|---|---|---|---|
| Greenwood | Goblin | Blinding Dust and Smoke Trick support deception and interruption. Does it need another offensive choice? | Dust Entrainment · cone damage and slow · 12s | Medium |
| Greenwood and Forest Crypt | Skeleton | Bone Hook, Bowguard Withdrawal and elite control provide displacement and defense. Test the four proactive techniques below. | Disarticulation · single hit and shove · 13s | High |
| Flooded Marches | Mireling | Tangles and spit restrict movement. Check whether restored spit control already supplies enough identity. | Hydraulic Jump · leap and single hit · 15s | Medium |
| Flooded Marches | Reed Beast | Spit, screens and a sweep overlap other control kits. Look for a distinctive offensive role after the spitter fix. | Mud Pumping · area damage and slow · 16s | Very high |
| Night | Lantern Wraith | Soul Drain already creates an attrition fight. Check its mobile drain before adding anything. | Pressure Grouting · area Root · 16s | Low |
| Ironroot Frontier | Wolf | Pursuit, flanking and weakening support a pack role. Check how clearly coordinated pressure comes across. | Crowd Dispersal · scatter and Weaken · 15s | Medium |
| Ironroot Frontier | Ogre | Slam, sweep and thrown stones displace enemies. Does its impact convey exceptional mass compared with an Orc? | Lateral Load Transfer · line damage · 14s | Very high |
| Ashen Frontier | Orc | Shove, sweep and axe attacks overlap Ogre behavior. Look for recognizable military coordination. | Flank Command · rally and lateral movement · 13s | Very high |
| Ashen Frontier | Raider Archer | Disengaging and denial shots provide escape and control. Specialized marksmanship is less apparent. | Bad Deal · cone damage · 14s | High |
| Night | Ash Stalker | Shadow Pounce and repositioning already distinguish a mobile ambusher. | Flank Command · rally and lateral movement · 14s | Low |
| Dark Crown | Ash Beast | Sustain and commander synergy are established. Assess how distinct its own offensive pressure feels. | Broodscreen Roar · scatter and rally · 16s | Medium |
| Dark Crown | Crown Soldier | Ancestry, military doctrine and mounted variants already vary behavior. Check late-game distinction before expanding. | Reversal · single hit and shove · 13s | Medium–low |

Priorities rank offensive identity. They say nothing about raw strength. For example, compare a Reed Beast’s restored spit control with a Mireling’s root before adding more control. Compare Ogre mass and Orc coordination in the same encounter. A changed name alone does not produce different counterplay.

**Heritage is a separate earned ability.** [The roster and effects](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/f763871c713981a2063c25c6934a8095f3f91614/docs/ROGUE_CHARM_HERITAGE_589.md) and [party.js](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/f763871c713981a2063c25c6934a8095f3f91614/src/prototype/party.js) distinguish native, trained signature, heritage and eligible night actions. Compare the actual targeting, timing and effect before proposing a hostile adaptation. At dev.450, `charmedEliteTrained` requires a valid Charmed origin, companion Skill 2 unlocked and either a Rogue hero or permanent Ringleader training. Check current access in `party.js` before changing any gate. A companion’s Disarticulation is distinct from the Skeleton craft rotation. The Orc and Stalker sharing Flank Command also illustrates why a title alone cannot identify a hostile kit.

## Four proactive techniques

These are design constraints for the pilot. Numbers describe [the old rules](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/dc917f3f396acdd6b79a76954629ff6f9d4ab1cd/src/prototype/rules.js), subject to reconciliation. The four must create choices beyond a generic slash, arrow reskin, extra Slow or shove. Existing control moves keep their own mechanics.

| Role and technique | Required tactical identity | Historical tuning in seconds and world units |
|---|---|---|
| Melee ordinary or Guardian · Mortise Cut | L-shaped joined cut with a readable inside corner. The Guardian alone braces for the visible preparation. Check non-piercing damage ×0.78, its removal on interruption and the existing piercing exception. | Cast 0.82, admission 132, cooldown 11.5 or Guardian 14. First segment 90, notch 65, contact tolerance 24. |
| Ranged ordinary or Guardian · Datum Line | Three real arrows along one surveyed bearing. The line should pressure position. Check sideways escape, walls and delayed shots without homing. | Cast 0.95, admission 350, shots 0.27 apart, cooldown 13 or Guardian 16. |
| Melee Ringleader · Double Shear | Two angled cuts linked by a small pivot. Charged changes the second angle to catch habitual lateral dodges while leaving another way out. | Cast 0.95 or 1.25, second beat after 0.46 or 0.62, admission 162, cooldown 12 or 16. |
| Ranged Ringleader · Resection | A converging pair of physical arrows. Charged changes the problem to a delayed flank shot. Test both escape directions. | Cast 0.90 or 1.25, charged flank delay 0.38, admission 370, cooldown 12 or 16. |

Both charged variants must change tactics. Increasing damage, radius or count alone fails that standard. Prefer existing actor cast bars over large ground overlays. Retain any warning needed for honest delayed contact. Review silhouette, timing, sound, effects and readability in Pixi and Canvas on desktop and mobile. Gameplay and contact come first.

**Charmed parity is required.** Preserve applicable ordinary and earned elite techniques and their names on changing sides. The pilot alternates native and craft actions within slot 1 and eligible signature and craft actions within slot 2. That rotation is a draft implementation. Preserve lawful capture, verified professional identity, the Skill 2 gate, existing promotion, mastery and heritage. No paid fourth slot, training fee, new identity or free elite unlock. Check legacy identity and current saves. If constraints conflict, document the exact incompatibility and a staged solution. The open heritage discussion concerns extending actions to hostiles, not whether Skeletons keep earned techniques.

## Integration risks and checks

**Start from a fresh comparison.** Record the current main SHA, version, published revision and actual branch heads.

Inspect the [pilot engine](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/dc917f3f396acdd6b79a76954629ff6f9d4ab1cd/src/prototype/engine.js), [Charmed implementation](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/dc917f3f396acdd6b79a76954629ff6f9d4ab1cd/src/prototype/party.js), [pilot tests](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/dc917f3f396acdd6b79a76954629ff6f9d4ab1cd/tests/skeleton-craft-v092.test.cjs) and [current combat contract](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/main/docs/COMBAT_CONDITIONS_V09.md). Recover the intended changes onto current code. Keep current build metadata, generated cache, balance, save handling, translations and renderer changes. The following are source findings and test targets. No combined build has been validated.

| Finding | Reproduction and acceptance |
|---|---|
| Basic attacks may starve craft. The draft checks both `e.cd` and `specialCd`. Current `enemyParallelBasic` runs before the special decision and can refill `cd`. | With both clocks ready, hold a legitimate target in basic range through several recoveries. Use the actual enemy update loop. Record basic, admission and release timestamps for both roles and ranks. A ready basic must not veto an eligible special. Keep silence, stun, motion, sequence and single-special checks. |
| Friendly cooldown logic is stale. The draft’s `finish` writes squad deadlines, `skillGlobalCd` and a minimum 0.35 s basic cooldown. | Integrate into current per-actor scheduling. Test two companions ready together, one actor with multiple ready skills, a missed cast and a basic due mid-cast. Do not restore shared spacing, an extra basic delay or the old personal lockout. |
| Post defense and range are separate checks. Old `startSkeletonCraft` limits a Guardian to 120 from home and its target to 165 from home. A ranged target must also be at least 55 away. | Test each boundary just inside, at and outside. Test 320/321 and fortified 416/417 beside draft 350/370. Decide whether proactive craft should adopt tactical reach. Do not silently expand the post, projectile lifespan or hit area. Check how often a real Guardian can use the move. |
| The draft sets `mobileRogueCast`, locks a bearing and uses the release position. Current preparation can move the caster. | Track caster position, warning, arrow origins and actual hits frame by frame. A moved target must be able to evade. Check lateral movement, walls, fortifications, line of sight, intervening units, interrupts and loss of target. Keep fixed marks fixed. A 132-unit admission alone does not establish contact with a 90-unit leg. |
| Hostile Double Shear queues a second beat and attempts a 24-unit pivot. The Charmed draft loops over both bearings immediately. The friendly reach check also uses companion reach plus 20. | Verify timing, a legal pivot, origins, hit count, misses and counterplay on both sides. Test normal, charged and frenzy, interrupted second beats, overkill and blocked movement. Preserve the earned technique without assuming the old friendly shortcut was approved. |
| Rotation counters are transient. The draft excludes summons, captains and actors outside `vale` and `crypt`. | Verify entry, exit, recapture, recall, saved ownership, reload during a sequence and no duplicate projectile or stale cast. Check valid and invalid Charm origins, before and after Skill 2, mastery and promotion. Preserve independent night and heritage skills and historical save compatibility. |
| The pilot added combat and menu entries separately. Older contextual names can double as internal lookup keys. | Inspect combat events, logs, cards, statuses, warnings and both languages. Keep identity keys stable. Verify a valid affiliation and an independent counterexample for each contextual title. Never replace a species name globally to implement a local title. |

**Damage.** Follow [the damage rules](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/f763871c713981a2063c25c6934a8095f3f91614/docs/ENEMY_SKILL_DAMAGE.md) and inspect `damageBudget` at restart. The pilot uses `(1 + (cast + follow + max(projectile span, recovery)) / basic interval) / scheduled hits` per contact. Theoretical recovery is 0.85 s ordinary or 1.15 s elite. This yields time budgets of 1.67, 1.80, 2.56/3.02 and 2.05/2.40 s respectively in table order. Count the premium once per cast per target. Missed contacts do not enrich later ones. Check one critical decision across a sequence, correct role interval, Guardian Power once, mastery once and armor per applicable contact. Keep the basic clock independent.

## Changes already integrated into main

- [#1134](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1134) uses ranged stats as the baseline. Melee holds the line through more HP and defense with comparable damage. Apply the Guardian bonus on top of role stats once and round Power upward. The owner accepted stronger late-game enemies given hero skills and companions.
- [#1136](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1136) and [#1139](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1139) cover melee defense of attacked healers, mixed waves, spitter control and wasted casts. Recheck actual releases before treating a missing effect as a missing attack. [#1137](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1137) changed pursuit, regrouping and resets.
- [#1140](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1140) keeps basics independent. Each actor releases one special at a time under its own AI and skill cooldowns. Preserve simultaneous actions by different actors. Discard the pilot's shared squad timers and the old 1.5-second personal lockout. Charmed native and night skills use 6 seconds, signatures 10 and heritage 12–16 before training. Preserve the two-second enemy tactical minimum because rapid repeated selections previously caused severe slowdown.
- [#1141](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1141) allows regulars, Guardians and Ringleaders to move during preparation. Preserve boss and captain rules and fixed warning geometry. Ranged tactical acquisition follows basics at 320 or 416 fortified. Guardian Covering Withdrawal grants an immediate 20% ward for three base seconds. Dash at 700 units/s to 250 separation, repeat at 150 during the same ward, with no refresh from repeat dashes. The owner accepted renewed retreats under continuing pressure. Keep roots, terrain, Hawk interruption and regrouping meaningful.
- [#1143](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1143) and [#1144](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1144) changed the balance reference. The hero bonus defaults to 12 and base armor effectiveness is 100%. Recalculate using [current skill damage rules](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/main/docs/ENEMY_SKILL_DAMAGE.md). Budget each cast once per target and divide across scheduled contacts including misses. Avoid double counting Guardian Power or overlapping recovery.


## Approved title register

The encounter column describes the intended context. Source labels identify the original actions. Verify eligibility against actual posts, employers and actions before display. Rows 7–10 are the only new attacks. A title change must preserve the current ability. For example, **Fixation** supersedes the earlier Immobilization proposal. All 25 source labels were found in dev.450 rules. Their presence alone does not verify which actors use them. The original Slow description is historical. Current Slingmaster Split Screen routes through the interrupt utility.

| ID | Encounter and role | Source label | Approved English title |
|---|---|---|---|
| 1 | Skeleton ordinary melee | `Bone Hook` | **Counterpressure** |
| 2 | Skeleton ordinary ranged | `Bowguard Withdrawal` | **Protective Setback** |
| 3 | Skeleton ranged support | `Bonebind` | **Binding Renewal** |
| 4 | Skeleton melee Ringleader | `Ossuary Rattle` | **Lateral Buckling** |
| 5 | Skeleton ranged Ringleader | `Bone Archer Pinning Volley` | **Temporary Restraint** |
| 6 | Lantern Wraith melee Ringleader | `Graveveil Retreat` | **Afterimage** |
| 7 | Skeleton ordinary melee | New pilot technique | **Mortise Cut** |
| 8 | Skeleton ordinary ranged | New pilot technique | **Datum Line** |
| 9 | Skeleton melee Ringleader | New pilot technique | **Double Shear** |
| 10 | Skeleton ranged Ringleader | New pilot technique | **Resection** |
| 11 | Scornfang Goblin melee Ringleader | `Gang Boss Smoke Trick` | **Fugitive Dust** |
| 12 | Scornfang Goblin ranged Ringleader | `Slingmaster Split Screen` | **Fixation** |
| 13 | Mireling melee Ringleader | `Broodbank Coil` | **Backwater Effect** |
| 14 | Mireling ranged Ringleader | `Broodspit Barrage` | **Sediment Trap** |
| 15 | Independent Reed Beast ranged Ringleader | `Reedbank Mudscreen` | **Liquefaction** |
| 16 | Garun Mine Ogre warden melee | `Rockside Slam` | **Pillar Punching** |
| 17 | Garun Mine Ogre melee Ringleader | `Boulderhand Sweep` | **Rockburst** |
| 18 | Garun Mine Ogre ranged Ringleader | `Stone Thrower Denial` | **Ground Control** |
| 19 | Ashen Warlord Orc soldier melee | `Battle Shove` | **Right-of-Way** |
| 20 | Ashen Warlord Orc melee Ringleader | `Warband Shoulder Drive` | **Force Projection** |
| 21 | Ashen Warlord Orc ranged Ringleader | `Axe Thrower Crossfire` | **Defile Control** |
| 22 | Ridge/Crag contracted archer ranged | `Disengaging Shot` | **Hedged Exit** |
| 23 | Ridge/Crag contracted archer melee Ringleader | `Bow Captain Shoulder Break` | **Setoff** |
| 24 | Ridge/Crag contracted archer ranged Ringleader | `Veteran Archer Denial Shot` | **Stop-Loss Order** |
| 25 | Cindermaw Ministry Ash Beast melee Ringleader | `Ashmane Backlash` | **Compulsory Evacuation** |
| 26 | Cindermaw Ministry Ash Beast ranged Ringleader | `Cinder Spitter Smokecloud` | **Protective Separation** |
| 27 | Veyra Crown soldier melee | `Shield Reposition` | **Subcision** |
| 28 | Veyra Crown soldier ranged | `Shielded Backstep` | **Countermarch** |
| 29 | Veyra Crown soldier ranged Ringleader | `Crown Volley Screen` | **Precision Sectioning** |

### Provenance checks

- Scornfang’s reclamation crews use abatement and salvage terms. Verify employment. A generic Goblin is insufficient. Lifebinder’s estate uses conservation and surveying. Preserve existing boss and pet names.
- Mirejaw’s followers draw on hydrology. Direjaw has a separate Treasury command. Independent Reed Beasts and Lantern Wraiths do not become the Drowned Keeper’s employees by proximity.
- Garun’s Colossus Mine wardens use engineering terms. Independent Ogre families and wild wolves are separate. Ridge and Crag’s paid escorts use finance language where the contract is established.
- Ashen Warlord occupation forces control routes and levies. Cinder Warlord inspects them. Night Stalkers have no assumed commission. Veyrith’s aviation project remains unfinished.
- Cindermaw’s Ministry handles welfare and logistics. Confirm assignment for Ash Beasts. Dreadmaw has separate duties. Veyra combines military discipline with cosmetology and precise workmanship. Check Crown training, ancestry and royal command separately.

## Evidence and exit criteria

The pilot reported 12 local checks, including controlled Normal and Nightmare cases, release geometry, cover, Guardian defense, Charmed alternation, damage, Forest Crypt and v5 reload. Its separate Abyss trap assertion was reported on the base as well. Reproduce on the new base before assigning cause. Historical CI, these checks and the dev.450 source review cannot certify a future integration.

1. Start with the heritage discussion. Record retained, changed and deferred decisions in [#870](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/870). For each proposed move, identify the missing player decision, existing alternatives, qualifying actors and counterplay. Keep the 25 contextual names separately traceable.
2. Reconcile the pilot and run the cases above. Use `node tests/<name>.test.cjs` for `skeleton-craft-v092` from the pilot and current equivalents of `enemy-maneuver-wave`, `enemy-withdrawal-actions`, `independent-combat-actions`, `rogue-escalation`, `rogue-charm-heritage-night`, `guardian-roles`, `shared-maneuver-damage` and `snapshot-mobile-rogue-casts`. Add focused tests for uncovered interactions. Check saves, generated assets and release documentation with current project scripts.
3. Exercise earned Greenwood and Forest Crypt progression, independent and trained Charm, cover, healing, Ringleader waves, retreat and reset. Check both languages, both renderers and phone readability. Separate automated, simulated, earned and physical-device results. Record exact commit, scenario, expected and observed behavior, remaining gaps and owner acceptance.
4. Present a single reconciled candidate for review. Verify exact-head checks and branch compatibility. The historical conditional go-ahead does not authorize a merge, Pages, PWA update, release designation or tester contact. Keep the work deferred until the owner resumes it.
