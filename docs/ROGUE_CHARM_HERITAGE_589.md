# Rogue Charmed companions — heritage abilities and nighttime species

For current shared damage, see [dev.431](ENEMY_SKILL_DAMAGE.md). Cooldowns below are base durations before Shared Training.

> **Implemented and merged in [PR #608](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/608) on 29 October 2026, source commit [b4836bc](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/b4836bc27345fae1815b8c2bf8fd0424c09faf4a).** Pre-merge focused tests passed, and [the exact merged-main publication workflow](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40845505116) subsequently **succeeded with 57 focused test files and GitHub Pages deployment**. The code is published; local PWA adoption and physical-device quality are not established by publishing. For outstanding companion and pet balance work, see [the current mastery follow-up](COMPANION_MASTERY_AND_CHARMED_RINGLEADER_TRAINING_20261029.md#post-merge-engineering-checkpoint-and-outstanding-decisions--29-october-2026).

*So I Became the Dark Lord's Problem* — Rogue / Charmed monster progression.

## Nighttime creature passive

**Merged after #608.** [PR #761](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/761) implements a shared monster-night passive for legally Charmed creatures **and** unlocked boss pets. Their night maximum HP, attack damage and combat-only movement/basic tempo come from the *same live monster-night rules as hostiles*, rather than separate friendly percentages. Sunset applies and sunrise removes the bonuses automatically, including reserves and night-victory progression; ordinary Soldiers/Rangers and the hero do not inherit it. Charmed Wraith/Soul Drain and Stalker/Shadow Pounce retain their independent skill identities after daylight returns.

The **merged Skill Block mechanic (PR #760)** gives hostile monsters +5 percentage points against eligible skills at night. PR #761 extends this **same existing configuration** to legally Charmed monsters and unlocked boss pets; normal Soldiers/Archers keep their unchanged Block chances. Autoattacks/basic-combo finishers are never Skill Block checks, and critical skills remain unblockable. This is a change in *which monsters receive the shared night bonus*, not another defensive system.

## What changes in play

Each Charmed companion tracks its own abilities independently. A native maneuver and a night ability each have a separate six-second cooldown. The Skill 2 training milestone unlocks a ten-second Ringleader signature and a species heritage skill with a 12–16 second cooldown.

The AI chooses one legal move per decision. Ready signatures and native maneuvers take priority, followed by night abilities and heritage. Each companion can choose its next special after the 0.3-second AI decision interval. Different allies can release the same move together. Silence and interruption recovery still apply. Shared Training reduces new cooldowns at release. Existing save timers count down normally.

**Combat timing in dev.446.** Soldiers, Archers and all eleven boss pets also use the 0.3-second interval after release. Charged moves still finish their 0.65-second preparation first. Troop specials keep their 7/12-second base cooldowns and pets keep 8/12 seconds. Basic attacks keep their own range, targeting and recovery checks throughout.

Melee and ranged regulars, guardians and ringleaders check for a ready basic before choosing a heal, tactical action or night skill. A retreating Wraith can start Soul Drain during basic recovery. Instant hostile heals occupy one AI decision and ongoing treatment leaves the caster free. Warnings, movement commitments, individual healing and night skill cooldowns and the two-second tactical maneuver cadence remain in force. Boss and captain rotations are unchanged.

The friendly effect uses the **companion's damage**, not hostile boss damage or maximum HP. A cone is directional; a circle has a real radius; a line has a finite width; a single-target strike does not hit extra enemies. All area heritage effects have a two-target cap, not an unbounded screen-wide aura. Slow applies only on genuine successful hits, and any push excludes protected elite forms and checks world geometry. Movement uses normal collision-checked travel, not teleportation. A critical hit is a **single Companion-domain roll per cast**, strengthening only the skill's authored damage, Slow duration, or shove.

## Owner-selected third skills

The table gives the main effect of each companion adaptation. See [combat conditions](COMBAT_CONDITIONS_V09.md#shared-direct-damage) for damage scaling and utility.

| Charmed species | Heritage skill | Main effect | Base cooldown |
|---|---|---|---|
| Goblin | Dust Entrainment | Cone damage and Slow | 12s |
| Skeleton | Disarticulation | Single hit and shove | 13s |
| Mireling | Hydraulic Jump | Leap and single hit | 15s |
| Reed beast | Mud Pumping | Area damage and Slow | 16s |
| Wolf | Crowd Dispersal | Scatter and Weaken | 15s |
| Ogre | Lateral Load Transfer | Line damage | 14s |
| Orc | Flank Command | Rally and lateral movement | 13s |
| Raider archer | Bad Deal | Cone damage | 14s |
| Ash beast | Broodscreen Roar | Scatter and Rally | 16s |
| Crown soldier | Reversal | Single hit and shove | 13s |
| Lantern Wraith | Pressure Grouting | Area Root | 16s |
| Ash Stalker | Flank Command | Rally and lateral movement | 14s |

## The two night-only species

- **Lantern Wraith**, Flooded Marches / Lantern Shore: while the actual hostile night encounter is active, an ordinary living Wraith can be Charmed. Its **additional night power** is **Soul Drain**: a short-range bounded spectral pulse, real Slow on contact, and a small self-heal based on enemy HP actually lost (never a free heal on miss). Its ordinary species Rogue maneuver, Skill-2 Ringleader signature and later **Pressure Grouting** heritage skill remain independently available.
- **Ash Stalker**, Ashen Frontier / Stalker Cinder Hold: at night, an ordinary living Stalker can be Charmed. Its **additional night power** is **Shadow Pounce**: a short real collision-checked approach with impact damage and Slow. Its ordinary species Rogue maneuver and Skill-2 Ringleader signature remain separate from its **Flank Command** heritage skill.

**Captured night creatures remain companions after sunrise**, whether active or resting in the reserve. Wild Wraiths and Stalkers still spawn and despawn at the original night cycle. This does *not* grant Charm permission to summons, ringleaders, captains, bosses, corrupted/neutral encounters, or either species in daytime encounter states. The ordinary Charm chance, nickname, active-party cap, individual capture ledger, no-loot capture, recovery, and version-4 save checks are retained.

## Effects and feedback

Every successful heritage or native-night activation produces one ability identity, a short visual contour matching its true cone/circle/line/direct hit geometry, the existing material-appropriate sound, and the normal hit/Slow/shove feedback. Soul Drain also shows an actual recovery cue only when the Wraith recovered HP. Critical effects keep the same targeted outcome; they do not add new hitboxes, targets, attack waves, summons or random rolls. FX is a bounded 0.6-second afterimage, not a separate combat ability.

**Verification gates:** 12-species regression tests, native night admission, anti-forgery and v5 restoration, geometric target caps, player-facing FX/audio, complete release checks, and phone/browser performance review. Draft implementation alone is **not** a test pass, merger, publication or device acceptance.

## Owner-approved three-tier individual companion mastery — integrated follow-up (29 October 2026)

**Design authority:** [companion mastery / Orin design PR #609](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/609), closed unmerged after its complete contract was consolidated into the now-merged [PR #608](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/608). The heritage extension and shared mastery are now in `main`, not isolated draft work.

The existing native Charmed skill, separately timed Ringleader signature, third owner-chosen heritage skill and (for lawful night captures) separate Soul Drain or Shadow Pounce all consult **the same individual saved mastery counter**. All eligible Soldiers, Rangers/Archers, and boss pets use the same counter; no species-wide or squad-wide levels. Thresholds are cumulative **0 / 4 / 10 / 18 mastery points = Tier 0 / I / II / III**, capped at 18. Tier improves already unlocked effects and never grants a locked action or an additional target.

**Progress awards:** +1 for each automatically **paid quest**, +1 for each actual **hero level**, +1 for a real **captain defeat even if that captain later respawns**, +1 for each distinct **guardian Ringleader encounter** to that individual (stable saved location/species receipt; no repeated credit for its pre-clear respawns), +2 for each genuinely **first-credited normal/TRUE boss form**. **Ordinary Ringleader defeats never award points.** Active authenticated companions share the achievement even while fallen and awaiting return; reserves and expedition members do not. Engine and economy delivery own these awards, not rendering notices or transient UI events. Arena/developer mode does not earn mastery.

**Conservative power caps at Tier III:** native Charmed skill/signature damage +9%; heritage direct-damage skills +12% and control-heavy heritage damage +7.5%; Slow **+0.225 seconds** (bounded to 2.5s before a legitimate separate critical modifier); pushes **+6 units**, up to the original 45-unit cap; night Wraith siphon **8% → 9.5% of actual damage**; Charmed Dust ward mitigation **15% → 18%**. The original native skill range, two-target limits, independent timers, real projectile impact, and interruptibility are unaffected by mastery. Rogue Skill 2 remains the authoritative unlock for elite signatures and heritage skills; Orin's separate paid stat promotion does not bypass Skill 2, but purchased/learned Ringleader identity is preserved under a legitimate non-Rogue Succession. All three mastery gains are additive by tier, not repeated multiplicative procs.

**Other family skill growth:** standard Soldier/Archer specials and boss-pet skills receive at most **+9% Tier III skill damage**; pets' legitimate self/ally heal outcomes and Ranger/Charmed ranged healing grow by +9%, pet Slows by at most 0.225s and self-wards by at most 1.5 percentage points. All original unlock requirements and skill cooldowns remain. These are **mastery potency adjustments**, **not** the new paid extra training for those families, which the owner explicitly defers until monster/world balance review.

**Permanent future distinction:** a saved individual `masteryPoints` field and `masteryGuardianKeys` receipts preserve level and guarded encounter credit through v5 snapshots and lawful Succession. Pre-v5 imports are retired. All mastery fields require strict finite type/limit validation. **Orin's optional 100-crown, individually selected Ringleader promotion is now implemented here on PR #608**, using 2.5× friendly-scaled max HP and 1.5× damage exactly once, with existing 1.2× pursuit and 0.6× wounded attack interval honored without double application. The original [design PR #609](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/609) was closed unmerged after its full design was copied to `docs/COMPANION_MASTERY_AND_CHARMED_RINGLEADER_TRAINING_20261029.md` on this branch. Individual trainer selection/confirmation, save validation, recovery, and Succession are staged and covered by focused regression tests; additional *paid* Soldier/Ranger/pet training remains intentionally deferred.

**Verification checkpoint:** The exact pre-merge head passed [67 focused test files, source integrity checks and the reproducible build](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40844022904), and PR #608 was merged. Full browser/phone playthrough, comparative pet/Soldier/Ranger balance, long-run Ringleader power creep and local device observation remain outstanding, not unimplemented core abilities. [Merged-main Pages run #40845505116](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40845505116) confirmed publication. Actual device acceptance remains open.
