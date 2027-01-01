# Monster balance and the Greenwood Skeleton pilot

**1 January 2027 · Deferred by owner until the next monster balance pass.** [#1135](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1135) stays open and unpublished. This work does not block v0.9.2 functional completion. No later release has been assigned. The priority is a game players can save, resume and finish. A proven progression or save defect still merits its own fix.

## Where to resume

Start with the Charmed heritage discussion below. Then reassess the hostile roster against current main, including what players actually see in a fight. Only then decide which attacks to implement. The owner wants the older work judged against the game as it exists at that point. The original questionnaire remains useful. There is no need to repeat it wholesale.

- [#870](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/870) tracks the Greenwood pilot. [The original decision record](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/72e88a7a4264fed6b154cd314837ea1ec9451fac/docs/MONSTER_SKILL_LORE_WORKSTREAM_HANDOFF_V092_20261115.md) in [#871](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/871) preserves 27 answers and 29 English titles, including Fixation. Preserve settled names and decisions unless explicitly revisited. Later owner decisions govern combat behavior.
- [#900](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/900) is the historical implementation. Four titles belong to new Skeleton attacks. The other **25 are contextual names for existing moves** across regions. Track their presentation and EN/ES coverage separately. The old draft contains no additional regional attack kits to port.
- [The pilot snapshot](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/tree/dc917f3f396acdd6b79a76954629ff6f9d4ab1cd) recovered the four attacks on a dev.441 base. Its dev.442 identifier, publication notes, timers and cache files are historical. Never publish that snapshot over current main.

## Species assessment

The dev.443 review found that survival, escape and support were generally well covered. The main gap was how differently enemies threaten the player on offense. Priorities below express that review's judgment, updated for fixes through dev.450. They are neither approved new skills nor a requirement to give every species another attack. Regions group familiar encounters. Check later reuse, dungeons, night spawns, hybrids, mounted troops and Crown ancestry separately.

| Region or encounter | Species | Existing behavior and question to revisit | Charmed heritage | Priority |
|---|---|---|---|---|
| Greenwood | Goblin | Blinding Dust and Smoke Trick support deception and interruption. Does it need another offensive choice? | Dust Entrainment | Medium |
| Greenwood and Forest Crypt | Skeleton | Bone Hook, Bowguard Withdrawal and elite control provide displacement and defense. Test the four proactive techniques below. | Disarticulation | High |
| Flooded Marches | Mireling | Tangles and spit restrict movement. Check whether restored spit control already supplies enough identity. | Hydraulic Jump | Medium |
| Flooded Marches | Reed Beast | Spit, screens and a sweep overlap other control kits. Look for a distinctive offensive role after the spitter fix. | Mud Pumping | Very high |
| Night | Lantern Wraith | Soul Drain already creates an attrition fight. Check its mobile drain before adding anything. | Pressure Grouting | Low |
| Ironroot Frontier | Wolf | Pursuit, flanking and weakening support a pack role. Check how clearly coordinated pressure comes across. | Crowd Dispersal | Medium |
| Ironroot Frontier | Ogre | Slam, sweep and thrown stones displace enemies. Does its impact convey exceptional mass compared with an Orc? | Lateral Load Transfer | Very high |
| Ashen Frontier | Orc | Shove, sweep and axe attacks overlap Ogre behavior. Look for recognizable military coordination. | Flank Command | Very high |
| Ashen Frontier | Raider Archer | Disengaging and denial shots provide escape and control. Specialized marksmanship is less apparent. | Bad Deal | High |
| Night | Ash Stalker | Shadow Pounce and repositioning already distinguish a mobile ambusher. | Flank Command | Low |
| Dark Crown | Ash Beast | Sustain and commander synergy are established. Assess how distinct its own offensive pressure feels. | Broodscreen Roar | Medium |
| Dark Crown | Crown Soldier | Ancestry, military doctrine and mounted variants already vary behavior. Check late-game distinction before expanding. | Reversal | Medium–low |

**Ringleaders.** Different names can hide the same combat decision. In dev.450 the melee Skeleton, Reed Beast, Orc and Ogre signatures all use sweep. Their ranged counterparts all use bind. Compare aim, timing, movement, status, damage distribution and the player's response before declaring two moves equivalent. Check [rules.js](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/main/src/prototype/rules.js) under `rogueMoves`, `rogueRingleaderSignatures` and `charmHeritage`, then trace actual selection and release in [engine.js](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/main/src/prototype/engine.js) and [party.js](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/main/src/prototype/party.js).

## First discussion when work resumes

Heritage is an existing trained Charmed companion ability. It is a friendly adaptation and does not automatically authorize a hostile version. Review [the heritage roster](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/main/docs/ROGUE_CHARM_HERITAGE_589.md) beside each species' native move, Ringleader signature and any night skill. Which effects are already available to enemies? Which should stay a reward for Charm and training? Would an adaptation give the player a genuinely different decision? Discuss these before designing new attacks. No blanket transfer or new purchase system was approved.

## What #1135 actually contains

Limit the pilot to Greenwood and the Forest Crypt. Keep ordinary basics and defensive reactions available. These are proactive choices.

| Role | Technique | Pilot behavior |
|---|---|---|
| Melee Skeleton or Guardian | Mortise Cut | L-shaped cut. Only the melee Guardian gains a brief 22% brace during preparation. |
| Ranged Skeleton or Guardian | Datum Line | Three arrows on fixed lines. |
| Melee Ringleader | Double Shear | Two angled strikes. The charged variant pivots farther. |
| Ranged Ringleader | Resection | Paired arrows. The charged variant delays a flank arrow. |

The draft alternates earned Charmed Skeleton techniques in existing native and trained signature slots in these two zones. Turn counters are transient. Review that interaction with heritage before retaining it. Recheck the draft's reach values of 350 for Datum Line and 370 for Resection against current role rules. Separate acquisition range, projectile travel and impact geometry.

## Changes already shipped since the original work

- [#1134](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1134) uses ranged stats as the baseline. Melee holds the line through more HP and defense with comparable damage. Apply the Guardian bonus on top of role stats once and round Power upward. The owner accepted stronger late-game enemies given hero skills and companions.
- [#1136](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1136) and [#1139](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1139) cover melee defense of attacked healers, mixed waves, spitter control and wasted casts. Recheck actual releases before treating a missing effect as a missing attack. [#1137](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1137) changed pursuit, regrouping and resets.
- [#1140](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1140) keeps basics independent. Each actor releases one special at a time under its own AI and skill cooldowns. Preserve simultaneous actions by different actors. Discard the pilot's shared squad timers and the old 1.5-second personal lockout. Charmed native and night skills use 6 seconds, signatures 10 and heritage 12–16 before training. Preserve the two-second enemy tactical minimum because rapid repeated selections previously caused severe slowdown.
- [#1141](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1141) allows regulars, Guardians and Ringleaders to move during preparation. Preserve boss and captain rules and fixed warning geometry. Ranged tactical acquisition follows basics at 320 or 416 fortified. Guardian Covering Withdrawal grants an immediate 20% ward for three base seconds. Dash at 700 units/s to 250 separation, repeat at 150 during the same ward, with no refresh from repeat dashes. The owner accepted renewed retreats under continuing pressure. Keep roots, terrain, Hawk interruption and regrouping meaningful.
- [#1143](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1143) and [#1144](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1144) changed the balance reference. The hero bonus defaults to 12 and base armor effectiveness is 100%. Recalculate using [current skill damage rules](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/main/docs/ENEMY_SKILL_DAMAGE.md). Budget each cast once per target and divide across scheduled contacts including misses. Avoid double counting Guardian Power or overlapping recovery.

## Evidence and next engineering steps

The old branch reported 12 focused Skeleton checks and a documentation check. Those results only describe the old candidate. No earned campaign, installed-device or live pilot acceptance exists. The separate historical Abyss trap assertion needs independent reproduction before attribution.

1. Compare current main with the pinned pilot. Resolve conflicts by carrying forward intended behavior into current combat, save and rendering paths. Retain current build and cache generation.
2. Recheck ordinary, Guardian and Ringleader roles, both ranges, charged timing, contact and misses, cover, healing priority, interrupts, moving casts, basic cadence and regrouping. Verify the Charmed rotation, training, zone boundaries and no leakage to other species.
3. Run the pilot's `tests/skeleton-craft-v092.test.cjs` alongside current maneuver, independent-action, escalation, heritage, damage and save regressions. Check Normal and Nightmare, Forest Crypt guards, reloads, EN/ES and both renderers. Record controlled tests separately from earned play and device observations.
4. Update documentation and release metadata on the reconciled branch. Obtain explicit approval before merging or publishing.
