# Hero balance, Part Three — Ranger

[Current Ranger playtest](DECISIONS.md#ranger-playtest) · Five normal and five charged buttons remain under evaluation for Ranger only.

**Historical Ranger design · [#970 published in dev.338](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/51299551351).** Joel accepted the Ranger corrections and bilingual teaching pass. #975 was canceled. For the subsequent five-slot rows, automatic Field Treatment and Volley, equipment techniques, individual training and save conversion, follow [#999](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/999) and the [dev.344 record](DEVELOPMENT_STATE_ARCHIVE_THROUGH_20261223_DEV347.md#23-december-2026--999-ranger-playtest--dev344-published). Earlier controls, ranks and tests below describe the original release. They do not establish current device acceptance or earned progression.

[Part One](HERO_SKILL_RANK_BALANCE_20261214.md) shipped through #959 and [Part Two](HERO_SKILLS_PART_TWO_20261219.md) through #957. Keep the shared queue, touch controls and Mage changes. [Rogue](ROGUE_BARD_CANONICAL_OWNER_HANDOFF_20261027.md#part-four) remains a separate review. Do not reopen accepted Ranger art or merge unrelated effects work.

## Hawk Interception — approved on 20 December 2026

Skill 1 pairs the automatic bow combo with Silver Thread on tap. Hold to send the hawk at a chosen enemy. The same hawk automatically intercepts eligible retreats and retaliates once per successful enemy healing cast. An area cast counts once. Individual payments, passive regeneration and life siphons do not trigger it. Active self-heals count.

Manual, healer and retreat launches each start their own five-second base cooldown at takeoff. Apply the Ranger passive and training to each. Blocks, misses and lost targets spend that launch. Silence, Concussion and ordinary skill restrictions block takeoff. All three clocks receive cooldown penalties. Silver Thread and basic attacks remain independent. A legacy v4 save seeds both new timers from its paid charged cooldown. Flights and pending reactions are transient.

Only one hawk can fly. Countermand preparation and approach take priority over automatic interception. It crosses obstacles in both directions and must return to the moving Ranger before it can launch again. Keep targeting protections, sanctuary and reset immunity. Player input has priority. As a provisional scheduling choice, retain only the latest eligible heal for up to three seconds while the hawk is away, ahead of an eligible retreat. Do not bank casts during healer cooldown.

Manual and healer hits add Dizzy. Ranks 1–8 apply 1/1/2/2/3/3/4/4 stacks for 2.0–3.4 seconds (+0.2 per rank). A retreat interception retains the original interrupt without added Dizzy. Preserve pursuit of the original target only, 450–485 launch range, 800–1,080 speed, 680–750 outbound budget, 1.25 s outbound limit and 5–8.5 s same-family lockout. Only active outbound pursuit delays ordinary escape beyond 480. The target keeps moving. The accepted maximum-night rank 1 miss remains possible.

During the regular enemy update, collect engaged actors only when retreat interception is available. Evaluate their current positions against the actual rank range at release. Keep the early escape exception. If an enemy is about to move out of reach before the update finishes, consider the whole roster once so a nearer retreat later in the update still wins. Never run both searches in the same tick. No persistent radius or spatial index is needed.

The focused retreat test covers same-tick engagement, nearest-target priority and both sides of the launch boundary at every rank. A local Node microbenchmark on a 32-enemy Greenwood roster with eight engaged measured roughly 2.3 µs before and 0.7 µs after for a minimal roster pass plus the ready Hawk check (median of nine batches of 8,000). This does not measure full frame time or phone performance.

## Shared combat conditions

Concussion pauses skill recovery on affected actors for the exact overlap with a frame. Existing treatments and status durations continue. Preserve immunities and 1.5 s grace. Weaken scales outgoing healing at release by 10% per stack up to seven. Wither scales the target payment separately. Three stacks and 50% Wither pay 35%. New damage cannot enlarge a treatment already committed. Base enemy healing stays unchanged.

## Validation and integration

Run the focused hero-skill1-hawk-control test alongside the retreat, Skill 1, condition and bilingual reference tests. Controlled checks cover blocks, obstacles, single-flight return, three clocks, split-frame recovery, allied and enemy healing, v4 migration and invalid timers. Device acceptance, in-motion review and earned campaign testing remain open.

Use native Dizzy and its cap, separate Slow, the Concussion pause and shared critical receipts. Keep both reaction clocks independent of hold0. Keep the single-flight check, manual Hawk terrain exemption, and return to the moving Ranger. Use targetHp for committed damage and healHp for payments. Apply outgoing reductions once at release and incoming Wither at payment.

## Resonant Shot — approved on 20 December 2026

The Ranger keeps the automatic 100/110/120% same-target sequence. In #1137, the second automatic arrow adds one stack of Slow on a successful hit for two seconds before resistance. Standard stacking and duration refresh apply. The third arrow and its splash do not apply this effect. On a landed third arrow, other eligible enemies with clear sight from the actual struck enemy take 55% of base damage within 120 + 10 × (rank − 1) units. The radius is captured at release. A miss produces no pulse. This replaces the 260-unit fan. Preserve the arrow and character art. The third shaft carries two strands of light, with a quiet pluck at launch and a fifth and octave on contact. At integration with #969 keep its physical arrow drawing and shot argument alongside this overlay.

Controlled tests covered long-range primary contact, exact radius, outside exclusion, blocked flight, Weaken at release, all preview ranks, Canvas with and without reduced motion, and sound events. See the Ranger production review below for subsequent controlled evidence. English and Spanish Journal, tooltip, Archive and shared upgrade metrics cover the change.

## Silver Thread — approved on 20 December 2026

Replaces Rapid Arrows on tap. Keep automatic aiming unchanged. The one physical arrow leads a moving target on release and flies straight at 900 units/s. Range 450, base cooldown 8 s from release, subject to Ranger training and passive reductions. Only the struck victim takes 100% ranked basic damage. Each thread snaps for 200% ranked basic damage, including secondary threads. Preserve release damage and Weaken. A miss or block still spends recovery.

Ranks 1–2, 3–4, 5–6 and 7–8 bind up to one, two, three and four enemies respectively. Choose additional eligible targets in clear sight within 180 of the impact, even beyond the primary range. Prefer healers, then leaders, then others, nearest in each category. No chaining. A valid recast snaps the prior group and excludes its members from the next group. An explicitly bound target cannot redirect the cast or spend its cooldown.

Each line begins at cast distance for the intended primary or at binding distance for other victims. Only the Ranger closing in shortens it. Enemies may close and fight, creating slack, but cannot run beyond the tether. Outside Vaulting Shot, moving away draws a taut line at base speed plus permanent talent and passive gains, retaining penalties. The cord can span obstacles. Bodies use normal collision. From the dev.365 release (#1024), only the affected line snaps after 1.5 consecutive seconds below 50% of the requested pull distance toward the Ranger. Reaching 50% or regaining slack resets that line’s timer. Only Stone Colossus resists dragging. Its line snaps on an ordinary pull or at the end of Vaulting Shot. No reverse pull. Preserve protected resets, death, town and travel cleanup without a damage payout.

Abduction excludes new allied targeted and area heals. Self-healing, prior treatments, regeneration and life steal continue. Suppress both receiving and granting leader auras. The conditional integration hook was tested locally with #951 aura logic (35e552a4), including restoration for both roles within a cached frame. Both #951 and #965 are now on main. Preserve aura restoration and rolling HP when changing the binding logic.

**Rolling HP (dev.420)** — Silver Thread can bind living enemies whose HP is draining toward zero, including secondary victims and those made mortal by the impact itself. A target already at zero effective HP receives control only. Abduction prevents new allied heals while self-healing and existing treatments continue. Healing during the bind does not release it early. Actual death clears the tether without snap damage. Ordinary basics, Arrow Volley and Piercing Arrow retain their damage targeting rules. Cooldown still begins at release.

**#1002 playtest** — Silver Thread grants no Tired stacks. Every successful bind uses the full duration for its level, including recasts. Target exclusions, early breaks, dragging and damage are unchanged.

**Disabled comparison rule** — With `heroTactics.ranger.thread.tiredEnabled` enabled, use the Tired count at release. Across six lesson levels, rested binds last 3–6.5 s (+0.7 per level). One stack keeps 75% of that duration and two keep 50%. The same duration covers dragging. Each successful group adds one stack, capped at two, even without dragging. Each stack expires 10 s after it is earned. At the cap, a bind refreshes neither stack. Combat exit clears both. Show the count above the Ranger. Consider Tired for other demonstrated repeat-cast problems after testing. No other skill uses it here.

Controlled checks covered moving and stationary aim, impact, secondary priority and exclusion, snap damage, recasts, Tired, dragging, obstruction, town cleanup, healing and Colossus. Canvas and audio-event checks cover the sagging line, snap, reduced motion and paired rising/falling notes. English and Spanish learning surfaces updated. In-motion visual and listening acceptance, physical devices and earned progression remain open.

## Shadow Pin — Ranger Skill 2 tap, approved 20 December 2026

Replace Pinning Shot with one physical arrow, 480 reach, 850 speed and 240% ranked Power. Retain normal aim, misses, terrain and blocks. On a landed hit, anchor the shadow for 2 + 0.2 × (rank − 1) seconds (2–3.4). No Slow, Tired or immunity window. Shadow Pin can land and remain active during fatal HP drain while visible HP is positive. Respect the normal timer, resets and #992 blocks. A block prevents the root. Never award another kill or restart the drain. Immobilization applies equally to ordinary foes, captains and bosses. Keep attacks, casts, healing, aura participation and cooldowns running. Do not suspend the actor update. Protected returns and safety cleanup outrank the pin.

Recovery uses the intended target at release, including misses. Ordinary foes and ring leaders cost 8 s, captains and bosses 16 s before the normal Ranger passive and training reductions. At 60% reduction these become 3.2 and 6.4 s. Repeat pinning of ordinary enemies at maximum investment is intentional. Keep root duration fixed on a critical. The implementation routes critical enhancement to damage. Pinned actors cannot be selected by Silver Thread either directly or in its secondary search. Preserve existing manual target locks. The shadow, embedded shaft and low impact note begin on successful contact. English and Spanish learning surfaces include Sombra clavada.

Local checks include all ranks, endpoint timing, both recovery tiers, live healing and boss attacks while pinned, blocked shots, a critical, primary and secondary Thread exclusion, Canvas and audio receipts, v4 cooldown persistence and transient cleanup. The previous focused run exposed obsolete Ranger opening cooldown assumptions and rule-file fingerprint drift. The cooldown suite and sprite-scope audit passed locally with the reviewed combat-only rules changes. No sprite inventory change. Keep visual and listening review, device and campaign acceptance open.

## Arrow Volley — Ranger Skill 2 charged, approved 20 December 2026

Replaces the playable Ranger's Pinning Volley. Leave the Bone Archer attack untouched. The primary locks at charge start, with normal invalid-target handling. After 0.65 s preparation, release at 480 reach. Select eligible secondary enemies around that primary at release, ordered by distance to it and then stable identity. Radius 180–250 (+10 per rank). Arrows 3/3/4/4/5/5/6/6. Allocate evenly, starting with the primary and then nearest foes. Cap each enemy at three. At rank 8, one through four enemies receive 3, 3+3, 2+2+2 or 2+2+1+1 respectively. Do not reassign misses.

Each arrow deals 240% ranked Power on physical contact, with no Slow. Share one damage critical roll. Release simultaneous shafts from slightly different points on the bow. Predict each victim's movement at launch, without homing or altering automatic attack aim. Keep normal obstacle, opener, block and reset protections. Shadow Pin and Arrow Volley recover independently. Volley has 8 s base cooldown, 3.2 s with maximum reduction. Learn through the English and Spanish Journal, instructor, tooltip and Archive. Preserve physical arrow art when integrating #969.

Local controlled checks covered 56 rank/group combinations, opposite movement, converging hits, independent clocks, obstacles, criticals and the 730-unit outer boundary. Device and in-motion audiovisual acceptance remain open.

Skill 5 tap became Heartseeker. Keep Arrow Volley on Skill 2 hold. The decoy concept was subsequently approved and implemented as Shadow Step in Skill 4.

## Ranger Skill 3 — Field Treatment and Party Heal

The #976 hold ended. The #981 healing work reached main through #986. Preserve enemy single and area recovery at 400 for ranged healers, distinct captain and boss rules, and one Hawk notice per successful cast. Abduction excludes fresh outside care. Self-care and existing payments continue. Allied triage remains separate.

- **Field Treatment.** The hero automatically uses companion Archer triage. Tap, even during cooldown, to reserve the next eligible single treatment for yourself. Repeated taps do not bank casts. Wait for a wound and any active primary without spending recovery. No ally selection, separate button or offensive target change.
- **Amount.** (45 + 0.5 × Power) × (1 + 0.15 × (rank − 1)) over 5 s without an initial burst. Apply critical and outgoing healing modifiers once. Recover independently in 8 s before reductions. Then 2/2/3/3/4/4/5/5 ticks, one per second, each for 5% of the original treatment. A fresh primary does not cancel the tail.
- **Party Heal.** Manual 0.65 s hold. Same amount per patient over 5 s. No lingering ticks or echoes. Check living active allies and the Ranger within 600 units on release, through obstacles. Skip patients already receiving Party Heal. A single-target heal may start before or after Party Heal and both pay concurrently. Spend nothing without an eligible recipient. Independent 14 s base recovery.
- **Concurrent healing.** Field Treatment, companion Archers, Charmed healers and pets sharing Heal use one single-target slot per patient. Party Heal uses its own slot. Saves mark new Party Heal effects with `partyHeal: true`. Older unmarked active heals keep their remaining payments and count as single-target until expiry. Preserve previously active legacy payments. Instant pet contact healing, Hybrid Recovery, Paladin oaths, Rogue Mending, life steal and regeneration remain separate. Neither form revives fallen units.
- **Evidence.** Rank 8, Power 135 and 60% cooldown reduction give 230.625 primary HP and a 3.2 s clock. In a controlled 100 s test with one continuously wounded patient, 20 treatments paid 5707.969 HP including 95 lingering ticks. The final five ticks fall outside that window. This is a throughput ceiling under the test conditions, not earned campaign evidence.

## Ranger Skill 4 tap — Shadow Step, 21 December 2026

Joel approved a first playtest with a stationary decoy and 30% movement speed. The Ranger remains visible, vulnerable and able to attack, heal or rally. Tap and hold still recover independently. Keep the Silver Thread drag limit based on permanent speed.

- Tap has 12 s base recovery. Speed lasts 4–5.75 s. The decoy lasts 1.5–3.25 s. Each duration gains 0.25 s per rank. Critical haste can extend movement to 6 s without changing deception. The short first rank is intentional for this trial. Reassess in play.
- Capture only enemies already engaged and targeting the Ranger at release. Keep the shadow at that location. Preserve other party targets, committed attacks, terrain, hostile support, scripted mechanics and real projectile and area collisions. The decoy has no attacks, collision body, threat contribution or party slot.
- Ordinary enemies and Ringleaders stay deceived through damage. Only the captain or boss personally hit by a manual Ranger attack skill sees through it. A manual Hawk counts. The healer and retreat reactions, automatic bow combo, Resonant Shot, companion and pet hits do not. Resolve each actual contact separately. A miss, block or later automatic thread snap does not reveal the Ranger. Existing attack commitments are not undone.
- The shadow is transient. Retain paid cooldowns on v4 reload. The overlay uses the procedural Ranger with a silver timer, dark translucent tint and optional feathers. A short breath and two tones distinguish the release from Rally. The English and Spanish references use Shadow Step / Paso sombrío.
- Controlled checks in `tests/ranger-shadow-step.test.cjs` cover rank endpoints and intermediate values, aim, expiration, per-enemy reveal, blocking, manual and automatic Hawk routes, companion and pet attacks, Resonant Shot, save recovery, visual and sound events. Recheck elite contacts against the combined rolling-HP damage path. Device, in-motion and listening acceptance remain open.

## Ranger Skill 4 hold — Companion Rally, 21 December 2026

Keep the Companion Rally name. Hold for 0.65 s to rally living active companions and pets in range and sight at release. No enemy selection is required to use it. No eligible ally means no expenditure. Preserve the 16 s base recovery, independent of Shadow Step, with existing reductions. The 22 s alternative and stronger 36% / 29% proposal were declined.

| Rank | Movement | Basic attack speed | Duration | Radius |
| --- | --- | --- | --- | --- |
| 1 | +15% | +8% | 4 s | 350 |
| 2 | +17% | +10% | 4.2 s | 370 |
| 3 | +19% | +12% | 4.4 s | 390 |
| 4 | +21% | +14% | 4.6 s | 410 |
| 5 | +23% | +16% | 4.8 s | 430 |
| 6 | +25% | +18% | 5 s | 450 |
| 7 | +26% | +19% | 5.2 s | 470 |
| 8 | +27% | +20% | 5.4 s | 490 |

The player can correct a mistaken selection or redirect the company as soon as a target dies. Rallied allies use the Ranger’s current manual or automatic target on each new combat decision. No separate ranking of healers, leaders or wounded enemies. Reuse the current eligible squad threats. Do not enlist idle enemies or override safety, Recall, existing orders, healing or committed attacks. If no eligible target exists, use normal AI and retain the bonuses. Preserve the selected squad doctrine for unaffected units and after expiry. Special skills and healing do not recharge faster.

Use matching green chevrons on the current shared target and rallied allies. Play one rising call on release. Target switches are silent. Keep English and Spanish learning materials, the HUD range gate and rank previews aligned with companionRallySpec. The original rank milestones and 25% movement cap no longer apply to Rally.

Controlled checks in `tests/ranger-companion-rally.test.cjs` cover all eight ranks, eligibility boundaries, manual switching, next automatic target after death, in-flight arrows, pets, Archer healing, critical retreat, Recall, doctrine restoration, the visual cue, sound and Spanish reference. Companion and Shadow Step regression checks cover v4 cleanup and independent clocks. Keep rolling HP eligibility and active-party safety. In-motion audiovisual acceptance, physical-device testing and earned progression remain open.

## Heartseeker — Ranger Skill 5 tap, approved 21 December 2026

The old six-target tap became a single finishing arrow. Keep Skill 2 Volley and Skill 5 Rain distinct. No Wither, healing penalty, execution threshold or faster HP drain. Recovery is independent at 9 s base (3.6 s at maximum reduction). Implementation choices for playtesting include 480 reach and the same predictive release as Volley, without homing. Preserve physical collision, single-target defenses, elite Shadow Step reveal and a single damage critical receipt.

Before mitigation and criticals, use Power × (1 + 0.15 × (rank − 1)) × (2.3 + 6 × min(1, missing fraction / 0.8)). Read the actual victim at contact, after interception. Account for pending damage and healing through targetHp on rolling builds. Use live HP on this branch. Do not select an enemy already rolling toward zero. Keep the normal rescue window. A crimson arrow trail and converging impact marks accompany one bow release and an impact tone that rises with the bonus. English and Spanish lessons and rank previews use Heartseeker / Buscacorazones.

Controlled local evidence covers all eight ranks at seven HP levels, healing in flight, single-target blocks, cooldown independence, predictive flight, criticals, terrain, Canvas and audio dispatch. A separate local probe used #975 e2439aa7 combat methods targetHp, healHp, commitEnemyHpDamage and rollHp with the #970 projectile. At 800 visible HP out of 1,000, a destination of 300 yielded 87.5% of the bonus. A 300 heal before impact reduced it to 50%. A lethal hit still drained 200 HP per second and a 40 HP rescue survived. Recheck after full integration. Device, listening and in-motion approval remain open.

## Arrow Rain — Ranger Skill 5 hold, approved 21 December 2026

Keep Heartseeker independent. After 0.65 s of preparation, choose the nearest 4/5/5/6/6/7/7/8 eligible enemies around the Ranger at release within 370–440 (+10 per rank). An empty release spends no cooldown or critical roll. Otherwise start 15 s base recovery. Predict a fixed landing point per enemy using its last observed motion. At 0.45 s, each arrow checks its landing point once. Resolve the nearest eligible occupant within 22 units, including newcomers. Break ties in roster order. Each enemy gets at most one contact per cast, including blocked attempts. Empty ground misses. The Ranger can move. Changing course or starting to pursue can evade the rain. No ground hazard, in-flight steering or extra hits from decorative shafts.

Each landed arrow deals 290% ranked Power and applies one Slow for 2.0–3.4 s on a fresh unresisted ordinary hit (+0.2 per rank, explicit base duration because only Dizzy receives the shared bonus). One critical receipt enhances Slow duration. The airborne path bypasses terrain. Keep reset, sanctuary, encounter start, territory, living target, area block and Shadow Step rules. Use native Slow and preserve the terrain exceptions for Rain, Hawk and embedded thread snaps.

Eight local test files passed, including all ranks, boundaries, empty releases, blocks, motion, cover, delayed contacts, shared critical, audiovisual dispatch, bilingual lessons and correction of the obsolete Heartseeker area assertion in terrain-effects. A separate probe with #975 e2439aa7 Slow methods verified one stack, 10% outgoing damage penalty and both duration endpoints. In a controlled rank 8 simulation with eight surrounding goblins after 0.65 s, six took damage and two blocked when the Ranger held position. Moving west immediately after release led to five foes leaving their predicted points and three hits. Watch this tradeoff in playtesting. No in-motion, listening, phone or full combined acceptance claimed.

## Ranger Skill 6 — Vaulting Shot approved 21 December 2026

Keep Repelling Shot on tap with 4 s base recovery, its existing push, wall impact and Concussion. Hold for 0.65 s to fire one predictive physical arrow from the release point for 420% ranked Power. No push or Concussion from this arrow. Independent 10 s base recovery (4 s at maximum reduction). The old charged push critical now enhances arrow damage. Preserve the original bow position when checking the arrow path and legal launch territory. An enemy already resetting at contact remains protected.

Leap directly away from the enemy for 150–220 units (+10 per rank) over 0.35 s. The moving Ranger remains vulnerable. Movement uses straight, body-width collision checks, with an early landing at the first obstruction. Even a fully blocked vault fires. Capture, forced scatter or Concussion can cut the vault short. Zone changes, death and restore discard transient movement. No new save fields. The shared Canvas/Pixi body position rises above its moving ground shadow. Leaves mark the leap, with a bow accent and landing sound. Respect reduced motion.

Only during the leap can taut Silver Threads pull at actual leap speed. Keep slack, terrain, Stone Colossus resistance and normal expiry. Snap every remaining active thread on landing, including slack lines and blocked leaps. Each uses the original snap damage (200% of ranked basic). No additional Tired stack or duration refresh. Preserve main rolling HP protections.

Controlled checks covered all ranks, 20/30/60 Hz travel and drag, slack, multiple victims, immovable Colossus, partial and full obstruction, targeting, independent clocks, criticals, projectile collision, incoming damage, v4 restore, English and Spanish lessons, Canvas cues and sound dispatch. Check live motion, sound and phone controls in the integrated build. Previous a8a7b985 Pixi repeated desktop startup failed at browser dependency installation (HTTP 403), before running gameplay.

## Ranger Skill 7 tap — Piercing Arrow

The old arrow stopped after one enemy even with a second directly behind it. Tap now leads a moving target within 480 units, then flies straight up to 750 units from the bow. Solid terrain stops the shaft. Keep 12 s recovery and 1000% ranked Power on the first damaging hit. The arrow ignores armor. Skill Block still applies. Each subsequent hit retains 70% of the previous base damage, before individual target modifiers. Ranks 1–2 / 3–4 / 5–6 / 7–8 hit up to 2 / 3 / 4 / 5 different enemies.

Physical contact order decides damage, including multiple contacts in one update. Selection only sets aim. No repeated hits, homing or dependence on the selected enemy staying alive. A miss spends no damage tier. A successful block stops the shaft immediately, even when several enemies are crossed in one frame. Preserve protected encounters and defender boundaries. The streak and impact cues diminish along the line, with softer, lower hit sounds. Updated English and Spanish lessons and rank details.

Controlled regression in tests/ranger-piercing-arrow.test.cjs covers all ranks at 20/30/60 Hz and a single long step, overlapping paths, moving aim, cover, range, defense, criticals, charged isolation, Canvas, sound dispatch and bilingual reference. A separate local probe used #975 e2439aa7 armor and rolling HP damage methods with the draft projectile. Rank 3 applied 260, 182 and 127.4 to units with 37, 37 and 32 armor. During integration retain the integrated projectile terrain checks and rolling HP safeguards. Repeat on the complete candidate. Live visuals, sound and device acceptance remain open.

## Ranger Skill 7 hold — Armorbreaker approved and implemented

Hold for 0.85 s at 480 range. One physical hit penetrates defenses for 1200% ranked Power. Base recovery remains 18 s independent of tap. Slow is removed. The former Slow critical bonus now enhances the initial damage only. Snapshot rank at release. A successful hit reduces the victim’s live armor after aura adjustment. Reapplication refreshes one duration without stacking. No exception for Ringleaders, captains or bosses. Ranger, companion and pet hits that check armor benefit. Piercing hits already bypass armor. Keep other defenses intact.

| Rank | Armor reduction | Duration |
| --- | --- | --- |
| 1 | 30% | 4.0 s |
| 2 | 35% | 4.2 s |
| 3 | 40% | 4.4 s |
| 4 | 45% | 4.6 s |
| 5 | 50% | 4.8 s |
| 6 | 55% | 5.0 s |
| 7 | 60% | 5.2 s |
| 8 | 65% | 5.4 s |

Duration matches Companion Rally at equal ranks. With the 60% cooldown reduction cap the 18 s clock becomes 7.2 s. At rank 8, 5.4 s divided by 7.2 s gives a theoretical 75% uptime before preparation, misses and travel timing. This is a design estimate.

The split shield and shrinking line follow the actual recipient. A gold trail and two metallic notes distinguish the shot and hit. Updated English and Spanish Journal, condition help, Archive, instructor metrics and HUD. The mark is transient and clears with other transient hero effects.

**Integration.** This branch alone has no campaign enemy armor table. Do not invent a second armor formula. Combat installs before HeroCombat, which applies the percentage to the return value of enemyArmor. Preserve that order and the landed projectile hook when combining. If folding this directly into the armor resolver, remove the wrapper to avoid double application. Recheck auras, blocked hits, damage floors, rolling HP and status display in the complete candidate.

**Evidence.** Eleven local test files passed including tests/ranger-armorbreaker.test.cjs and tests/ranger-piercing-arrow.test.cjs. Separate controlled probe with #975 at 5359b4db installed its armor, damage, rolling HP and leader methods after the ordinary #970 field opening, then the Ranger hook. Checked 32 shots across all ranks on ordinary Crown guards, Ringleaders, captains and Dark Lord fixtures. A nearby Ringleader added an aura after impact. Verified 24 follow-ups of 100 damage each from the hero, Soldier and pet against the reduced aura-adjusted armor and checked expiry. Full integration, live visual and listening review, earned play and phone testing remain open.

## Ranger Skill 8 tap — The Last Lesson

Tovan helped Veyra drill recruits in the Citadel of Ashes. His final lesson lets the Ranger lead the company from the rear. Replaces Hunter’s Salvo. Instant, target-free, usable solo. A 600-unit radius follows the Ranger through obstacles. Duration 6 + 0.4 × (rank − 1) s, independent 40 s recovery from activation (16 s at maximum reduction). No duration critical.

- On each landed automatic primary arrow, rotate among up to 1/1/1/2/2/2/3/3 eligible allies, including pets. Use full native basic damage without changing normal basic cooldowns or targets. Respect reach, cover, safety, Recall and preparation. No extra triggers from Resonant Shot splash, manual attacks or follow-ups.
- Echoes of Life shares 15/17/19/21/23/25/27/30% of actual Field Treatment healing, including lingering ticks. Other wounded allies in range, including the Ranger, qualify if free of primary treatment. Never echo an echo, Party Heal or Last Breath. The field must still be active at payment.
- Last Breath stabilizes each living active ally and the Ranger once per activation at lethal damage, at 1 HP. Radius re-entry does not refresh it. No immunity, resurrection or Skill 3 expenditure. Pay 15 + 3 × (rank − 1)% of maximum HP over 3 s, queued behind an existing primary. Follow the patient through separation and ultimate expiry. The field and reservation are transient. Preserve treatment budgets, queued emergencies and lingering ticks across v4 restoration.
- Shared Canvas/Pixi cues include an open book, a remaining-time arc and a cross for unused rescues. A golden rescue pulse, a green lingering cue and distinct tones accompany the effects. Updated English and Spanish references, menus, HUD and rank previews.

**Integration with rolling HP.** The original isolated draft used immediate HP loss. Main uses rolling HP. In the integrated hitParty keep the lethal check after mitigation and Slow, immediately BEFORE assigning u.hpTarget from oldHp and mitigated. Keep the destination floor, normal roll rate and death handling. Never replace the integrated hit resolver with this older branch. Preserve careHp and payRangerCare using targetHp and healHp. Keep #981 enemy changes and both Archive revisions. Check Silver Thread separately for each new external heal recipient. Preserve active treatments, self-heals and a single Hawk reaction opportunity per release. The controlled #981 probe transplanted the two-line Last Breath check at that boundary and used the integrated hitParty, rollHp and healHp. All 32 combinations of rank and Ranger/Soldier/Archer/pet stabilized with unchanged visible HP and allowed a second lethal hit. Confirmed destination-based triage and queuing behind an active primary. Repeat in the full candidate.

**Local validation.** Ten test files passed including tests/ranger-last-lesson.test.cjs. Replaced old Salvo and shared recovery assumptions, retaining charged flight coverage. Checks include all ranks, rotation, solo play, healing exclusion, v4, Spanish strings, Canvas and audio dispatch. Integrated motion, listening, phone input, earned campaign balance and device acceptance remain open.

## Ranger Skill 8 hold — Countermand / Contraorden, 21 December 2026

Replaces Grand Hunt. The same hawk that learned Interception delivers the offensive ultimate. Select an enemy within 480 units or approach before release. Preparation takes 1.1 s. Reserve the bird against new automatic reactions during preparation and approach. An existing flight finishes first. A committed input waits for its return. At takeoff spend 45 s base recovery, independent of The Last Lesson and Skill 1, subject to normal passive and talent reductions (18 s at the 60% cap). No refund on early return. The bird flies over terrain and follows the moving Ranger home before another dispatch.

- One arrival hit for 500% ranked Power. Travel consumes no field time. Radius by rank is 300/320/340/360/380/400/420/440 units. Duration is 5/5.4/5.8/6.2/6.6/7/7.4/7.8 s. Keep one critical roll per dispatch. Apply normal damage defenses.
- Follow the original enemy through tactical withdrawal without Interception’s escape delay. On loss, including zero destination HP, search within the current radius for the selected eligible foe, then boss, captain, Ringleader, healer or nearest ordinary foe. Break ties by distance then ID. Keep remaining time and never repeat a delivered arrival strike. Use the same search en route. Return early if nobody qualifies. Respect protected encounters and sanctuary.
- Each successful enemy skill start inside the moving circle draws an immediate 250% ranked Power retaliation against that caster. This includes boss recovery, specials, captain and night skills, Rogue maneuvers, emergency calls and healing. Count a warning once even if interrupted later. Exclude failed decisions, basics, treatment ticks, queued stages and individual victims. No internal cooldown, Silence or forced interruption.
- Reverse the stacked leadership contribution to each recipient inside, including power/armor, critical chance and basic frequency. Check distance at use. Leaders outside can contribute and units outside retain normal benefits. Silver Thread suppression applies first. The leadership calculation lives in the combined draft. Preserve both the rank wrapper and recipient wrapper when integrating. Preserve the combined damage and rolling HP logic.
- Presentation uses the existing hawk silhouette, shadow, field boundary, descending arrival cry and gold retaliation strokes. Journal, instructor previews, Archive and controls use the English and Spanish descriptions.

**Evidence.** Ten focused local test files passed including ranger-countermand, hero-skill1-hawk-control, ranger-last-lesson, ranger-armorbreaker, hero-postcast-visuals, hero-skills-consolidation, skill-reference, cooldown-only, terrain-effects and sprite-scope. Replaced the obsolete three-arrow ultimate assertions. The new test covers all ranks, flight, priority, handoff, critical receipt, protected opener deflection, boss skill preparation and recovery, healing, Canvas draw calls and sound dispatch. For the separate #975 check, loaded the leadership methods from boss-combat.js with its rules.js at 4d872a2a before installing #970’s wrappers. The conditional leadership cases in tests/ranger-countermand.test.cjs passed with stacked leaders, an abducted source, both sides of the boundary and expiry. This isolated check leaves full integrated play, earned progression, physical controls and audiovisual acceptance open. No merge or publication authorized.

## Ranger production review — 21 December 2026

The automatic combo and all sixteen forms were exercised in controlled rank-eight encounters. The initial pass was confined to presentation, event metadata, validation and offline file fingerprints. Keep the approved targeting, timing, hit geometry, healing and character artwork. The Ranger retains the original silhouette. The bow flex follows the visible grip as the Ranger turns or moves. Each treated patient gets a sprout, the lingering phase keeps a lighter mark, and the hawk banks with projected flight direction, wing beats and a moving shadow. Keep the ground projection of Countermand's boundary and the contact flash independent of subsequent flight samples.

Audio uses original cached PCM in the hero mixer, with quieting under warnings and the existing voice limits. Draw, wood impact, third-hit resonance, wing beats, retaliation, healing, defensive calls, tether snap and armor fracture use distinct events. A volley launches once. Piercing contacts step down in pitch. The constrained-context fallback remains. Keep the Ranger-prefixed recipes separate from Paladin and #957 Mage during integrated integration. Preserve #969 physical arrow rendering and shared sound routing. Do not replace the integrated owners wholesale.

**Controlled evidence.** Checked 17 Canvas sequences, including moving releases, crowd contacts, treatment, Last Breath, hawk handoff and return. The reel isolates the Ranger's production audio samples from the rest of the mix. It uses scripted targets, selected shortened waits and presentation captions. It is not an earned run or a full browser audio capture. The production test checks 37 distinct cues, finite bounded samples, misses, voice cleanup, mute, reduced motion and wing movement. The earlier #970 CI failure at 03718578 came from an obsolete full-health rejection assertion. The corrected bilingual input test verifies a single accepted reservation, no immediate spend and subsequent automatic treatment. Both it and the focused hero regressions passed locally. Retain browser mixer, Pixi, phone and earned-play checks in the integrated candidate. The initial review preceded the four corrections below.

### Review corrections — 21 December 2026

The ordinary companion Archer could rejoin formation through its own 150-unit retreat zone while already able to fire, then immediately back away. Keep a clear firing position until the direct route back is safe. Preserve retreat, pursuit, healing, live Rally focus and Charmed behavior. A controlled 94-frame Rally replay with a focus change went from 50 consecutive-frame movement reversals to zero. The regression covers 20, 25, 30 and 60 FPS. Retain this party.js correction when reconciling main.

Ten bow releases were checked in both directions. Use the committed shot heading during recoil even without a manual lock. Keep the shared grip, shaft height and Arrow Rain departure aligned with the body. Preserve aim and world collision. Hawk Interception and Countermand share the feathered, banded bird. Silver Thread runs from the grip to a crossed waist binding. Preserve actual slack, amber obstruction feedback, reduced motion and the separate Tired badge. No balance, sound, translation or save changes in this follow-up.

Nine focused local files passed covering production art and audio, postcast geometry, terrain effects, hawk control, Rally, Vaulting Shot, Armorbreaker, Last Lesson and Countermand. The refreshed 17-scene reel remains controlled Canvas evidence. Browser, Pixi and physical-device acceptance stay open.

**Owner review.** Joel accepted the four corrections shown at 882e71ed on 21 December 2026 for v0.9.2. These cover companion Archer movement during Rally, mirrored bow releases, the shared hawk artwork and Silver Thread. Combined gameplay, browser audio, Pixi and physical-device verification remain open.

## Ranger learning materials — 21 December 2026

The Journal, first lessons, upgrade comparisons and Archive figures use the same rank projection. Each form is named. Recovery values include the current passive and training. Field Treatment shows the primary amount, ticks, healing per tick and total before overhealing or modifiers. Last Breath uses the patient’s maximum HP. Control help distinguishes reserving the next treatment from a manual Party Heal. On the standalone draft the companion Heal command is separate. Preserve the integrated mobile layout when joining.

Nine focused local files passed. The learning regression opens all 64 Ranger Journal ranks, 56 comparisons and seven first lessons (Skill 1 starts learned). It checks Archive values against English and Spanish menu values. The production shell checks the eight button titles and accessibility labels in both languages. The expanded skill reference suite compared 384 native releases across Ranger, Mage and Paladin. These are controlled checks, not device or earned campaign acceptance.

## Assisted targeting · approved 23 December

Keep manual choices and the shared acquisition rules. Shadow Pin prefers unpinned foes, especially dangerous melee threats near the party. Vaulting Shot keeps the nearby melee priority. Armorbreaker favors the highest effective armor without an active break, then compares remaining armor on marked targets. Use the same priorities for close touch ties. Preserve direct taps.

Skill Block follows #992. A successful block prevents 75% of damage and all linked conditions, including Shadow Pin and Arrow Rain Slow. Earlier draft probes predate that change.

## Integration notes for the dev.338 release

Keep the main enemy update and aura cache, immediate hostile ranged release, protection for mortal targets, and straight directional volleys. Preserve Shadow Step against immediate shots. Apply Armorbreaker once to effective armor. Suppress both sides of leadership during Abduction, including in a cached frame.

Allow one single-target treatment including companion Heal alongside one Party Heal per patient. Lingering payments and Paladin oaths remain independent. Check Last Breath after mitigation before committing lethal destination HP. Keep both rolling and treatment validation on v4 restore. Keep the current mobile layout.

The individual rollout ended with #970. The [policy review](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/967) is separate from Ranger work.

### Piercing Arrow and Skill Block · approved 23 December

**#970 published · 23 December 2026.** A block stops a straight attack or charge at the blocker. In a cone or circle, it protects only the blocker. See the [shared combat rules](COMBAT_CONDITIONS_V09.md#skill-block--23-december-2026-playtest-in-992). Radiant Cross resolves each of four arms independently on each pulse.

**Tactical withdrawal · #970.** Escape and movement toward nearby or distant allies use ordinary movement speed with the same burst and recovery as pursuit. A fresh burst grants 1.5× speed for 1.2 seconds. Changing routes or switching between pursuit and withdrawal never grants a second burst. Slow or Dizzy halves speed once, including during a burst. Preserve mounted and nighttime bonuses, the separate withdrawal damage protection and the call-for-help exception.

**Paladin basic block · #970.** Basic block is an independent additional effect of Fortitude. Existing HP and armor growth and their inheritance remain unchanged. Basic block starts at 20% at level 1 and increases by one percentage point per level gained. Only noncritical enemy melee and ranged basics qualify. A successful block prevents 75% of remaining damage and linked effects. Keep armor effectiveness and Skill Block separate. Shared Training passes 20% per rank of the full chance, including the base, only to Soldiers, melee pets and lawful Charmed melee allies. Current and fallen Paladin knowledge uses the current hero level. This grants no block to a successor hero. Skill Block chances stay unchanged.

A successful block prevents 75% of the damage at the current position in the line. The blocker takes 25% and protects everyone behind them. For a 1,000-point shot, a first-position block pays 250. A second-position block pays 175 after the first enemy takes 1,000. Never roll a second block or transfer the remainder. Critical hits retain their existing bypass. Armorbreaker is separate.

### Local integration evidence

The local dev.337 pass covered assisted and explicit targeting, rolling HP, blocked control, the single-hit Rain limit, all eight ranks, v4 recovery, native armor, leadership, Hawk, class references, both languages, release metadata and Canvas cues. The #969 duplicate bow release was absent in seven controlled shots. #992 blocks suppress Shadow Step reveal even when partial damage is paid. Device acceptance and earned campaign play remain open. The local checks do not certify every historical test.

### Rolling HP rescues (dev.422)

A living hero or active companion whose HP is rolling toward zero remains eligible for a new Heal, Field Treatment, Party Heal or Echoes of Life. Use actual HP to exclude the fallen and destination HP to measure the injury. Retain one single-target heal plus one Party Heal per patient, ordinary triage and cooldowns. Healing must arrive before actual death. From dev.426, effective healing first pays the lethal hit’s excess, capped at 30% of maximum HP. Only the remainder raises destination HP. The bar stays red at exact repayment. See [rolling HP and death](COMBAT_CONDITIONS_V09.md#rolling-hp-and-death).

Dev.422 restored recipient eligibility. The owner subsequently extended the rule to actions and ongoing effects across all factions, as specified below.

The pre-#970 rolling HP test required companion rescue. The #970 eligibility check excluded a zero destination even with positive actual HP. See `tests/rolling-hp.test.cjs` for the restored distinction, including echo range and expiry.

### Living actors during rolling HP

Owner clarification, 31 December 2026. Heroes of every class, companions, pets, Charmed units, monsters, captains and bosses are alive while actual HP is positive. A zero destination does not stop movement, basic attacks, skills, buffs, debuffs, leadership, aid or committed actions. Normal expiry, range, cooldowns, interruptions, dispels, retreat and encounter cleanup still apply. Rescue does not restart timers or grant another Last Breath.

A dying target remains protected against extra damage. Do not spend ordinary basics on it. Control and status effects can still land subject to their usual immunities and blocks. Keep the shared overkill cap, healing budgets, targeting priorities for damage and the existing death and reward boundary. Surrender must not cancel lethal damage. Preserve the existing save format and the distinction between persistent statuses and transient encounter effects.

In particular, a Ranger can continue Vaulting Shot, Shadow Pin, Silver Thread and The Last Lesson, and can start Field Treatment while red. Countermand keeps a living anchor. Armorbreaker can land and remain in effect until the normal end condition. Leadership still respects Abduction. Overtime, Treasury wards and dispatch calls use actual life. Opening enemies restored during lethal drain retain provocation under the same rule as other wounded enemies.

Regression coverage includes `tests/rolling-hp.test.cjs`, `tests/mortal-control.test.cjs`, `tests/ranger-countermand.test.cjs`, `tests/hero-skill1-hawk-control.test.cjs` and `tests/lifebuilder-overtime.test.cjs`. Recheck cast eligibility separately from actual contact, and compare pre-existing effects during the roll, after rescue and after death.
