# Enemy technique cooldown diagnosis — 17 December 2026

## Captain recovery · #1081 · dev.405

A captain can choose another eligible special after the previous move finishes and its recovery expires. A charge finishes on block, obstruction, arrival or timeout. A sequence finishes on its last stage. Persistent effects can outlast the move. The first warning needs a legal target and can start immediately. Basics and tactical actions keep their own clocks. Repeats follow [the existing draw](ENCOUNTER_SKILL_SELECTION.md).

Use the existing attack rate once and the existing rematch factor once where applicable. Dreadmaw still omits the latter. Keep the phase entry caps for Scornfang, Crag and Lifebuilder. No extra phase multiplier from the retired interval. Revisit High Polish only if play shows a concrete balance problem. No boss, night skill, healing or summon retuning.

The supported save format is v5 per #1011. A loaded captain retains actual recovery and its Dizzy debt. If the old interval has a reserved critical result it owns the next roll. Discard the interval and its extra debt. Reload still clears transient actions under the normal save contract.

### Integrated comparison · dev.404 → dev.405

Matched against `bd1fd6a6` with #1084 and #1083 on both sides. Each build ran 48 scripted encounters using a Paladin, one seed (113), both modes and four scenarios per captain. In the 30-second stationary probes, starts and rounded HP losses matched across Normal and Nightmare. Phase probes began at 35% captain HP. Each row shows the result per mode.

| Captain | Full HP starts | HP lost by target | Phase starts | HP lost by target in phase |
|---|---:|---:|---:|---:|
| Lifebuilder | 10 → 11 | 281 → 284 | 11 → 10 | 249 → 257 |
| Scornfang | 12 → 13 | 268 → 275 | 15 → 14 | 300 → 294 |
| Direjaw | 12 → 14 | 1,135 → 1,187 | 15 → 14 | 1,222 → 1,187 |
| Crag Tyrant | 12 → 15 | 2,416 → 2,637 | 16 → 17 | 3,092 → 3,092 |
| Cinder Warlord | 12 → 15 | 2,746 → 2,872 | 15 → 16 | 3,340 → 3,397 |
| Dreadmaw | 12 → 11 | 5,281 → 4,956 | 14 → 11 | 5,140 → 5,055 |

In the 24 paired solo and party fights, only the Normal party against Direjaw changed outcome, from a player win to a loss. These isolated fights exclude guards. One seed cannot estimate win rates or establish a need for phase multipliers.

Reproduce with `node scripts/captain-pressure.cjs "$ROOT" "" 1 default normal paladin` from dev.405, pointing ROOT to each checkout. Repeat with `nightmare` in place of `normal`.

### Historical comparison · original #1082 draft before #1084 and #1083

**Historical evidence only.** dev.402 at c38678e2 vs the recovery candidate. The strongest warning came from a staged Normal Paladin against Crag. In 12 additional matched seeds the party won 7 times before and zero after. With Crag's special phase acceleration disabled in the experiment, it still won zero. These tests give no reason to add another phase bonus.

#### Sustained pressure

24 matched trials per captain per condition per build. An isolated captain fights a stationary durable hero for 30 seconds on the native map, allowing native summons and hazards. The hero does not attack. First condition starts at full captain HP. Second starts at 35% to expose the phase, including entry actions. The latter deliberately overrepresents low health. Values are mean committed specials and cumulative hero HP loss from positive hitParty contacts after mitigation, including adds and basics. A sequence counts once. Damage is neither raw attack power nor a prediction of player losses.

| Captain | Full HP starts | Full HP loss | Phase starts | Phase loss |
|---|---:|---:|---:|---:|
| Lifebuilder | 10.33 → 10.67 | 381 → 385 | 11.75 → 10.00 | 311 → 352 |
| Scornfang | 12.00 → 11.92 | 356 → 353 | 13.92 → 12.83 | 393 → 377 |
| Direjaw | 12.00 → 14.00 | 1,368 → 1,421 | 15.00 → 14.00 | 1,459 → 1,421 |
| Crag Tyrant | 12.00 → 15.33 | 2,761 → 2,920 | 16.00 → 17.75 | 3,479 → 3,537 |
| Cinder Warlord | 12.00 → 13.08 | 3,248 → 3,336 | 15.00 → 14.17 | 3,951 → 3,850 |
| Dreadmaw | 11.83 → 11.17 | 7,015 → 7,053 | 13.50 → 11.83 | 7,732 → 7,402 |

In the low-HP Lifebuilder case mean basic starts rose from 18.83 to 25.67 while specials fell. Faster specials alone are a poor measure of danger. For Crag the ordinary increase was 27.8% in starts and 5.8% in damage. His unmodified first four warning times were 0, 1.95, 3.85 and 5.80 seconds for Margin Call, Bad Deal, Margin Call, Margin Call.

#### How often did timing matter?

48 matched fights per captain per build. Half solo, half with starting expedition capacity, native HP, default gear and first skill. Use automatic attacks and try skill 1 every half second. Level is the higher of three and the captain's level. No deliberate dodging, consumables, tactical repositioning or targeting of brood. Two seconds of idle time precede close contact, so these comparisons exclude the opening delay. Counts of phase starts require both actors to have positive target HP. The second start is a useful indication of room for a full recovery cycle. A change during an existing move can affect the first as well.

| Captain | Reached phase before → after | Started ≥2 specials in phase before → after | Hero wins before → after | Outcomes changed by timing contrast alone |
|---|---:|---:|---:|---:|
| Lifebuilder | 38 → 36 | 25 → 18 | 30 → 30 | 0 |
| Scornfang | 33 → 34 | 32 → 31 | 14 → 17 | 2 |
| Direjaw | 8 → 6 | 7 → 3 | 0 → 0 | 0 |
| Crag Tyrant | 6 → 7 | 1 → 0 | 0 → 0 | 0 |
| Cinder Warlord | 3 → 3 | 0 → 0 | 0 → 0 | 0 |
| Dreadmaw | 0 → 0 | 0 → 0 | 0 → 0 | 0 |

The diagnostic contrast substitutes ×0.75 for Lifebuilder and ×0.82 for Direjaw, and removes the special attack-rate benefit for the other four. Basic rates and phase entry effects stay intact. Only 2/288 results changed, both additional hero victories against Scornfang. This comparison cannot establish that all timing choices are equivalent. Dreadmaw never phased in these fights.

**Stronger party check.** In a separate 24 matched trials per later region, stage gear tier 1/2/3/4 and skill 1 plus expedition rank 2/3/4/5 in regional order. Hero wins were Direjaw 3 → 0, Crag 3 → 0, Cinder 3 → 2 and Dreadmaw 0 → 0 (one baseline timeout). In the candidate 11, 12, 15 and 0 fights respectively reached phase. None of the 96 outcomes changed with the diagnostic phase substitution. Dreadmaw needs a brood-aware playtest. Results from these constrained parties are not estimates of campaign win rates.

**Follow-up.** In 12 fresh seeds each, Nightmare Paladin vs Direjaw went from 2 wins to 0 and Normal Paladin vs Crag from 7 to 0. The phase substitution reversed neither. Mean time to outcome against Crag fell from 14.5 to 10.7 seconds. Prioritize testing actual movement and counterplay against Crag before adjusting his values. Do not infer an optimal damage nerf from these numbers.

**Immediate encounter.** At 55 units on a fresh spawn, all six took a Mage hit after 0.10–0.15 seconds on dev.402. All could answer with basics. Four first warned at 1.25 seconds and two did not start a special within the 1.5-second probe. All six candidates warned on the first 0.05-second tick before taking damage. This does not show a repeatable farming exploit.

#### Reproduce

Use the candidate script with each checkout root. Default runs cross both modes, four classes and three seeds at 50 ms per tick. Compare by scenario, ID, class, mode and seed. The script freezes roster repair, excludes guards, and preserves native selection and damage. Random paths can diverge when the number of actions changes.

```sh
node tests/captain-recovery.test.cjs
node scripts/captain-pressure.cjs "$ROOT"
node scripts/captain-pressure.cjs "$ROOT" opening
node scripts/captain-pressure.cjs . "" 3 contrast
node scripts/captain-pressure.cjs "$ROOT" supply-highlands 3 trained
node scripts/captain-pressure.cjs "$ROOT" supply-highlands 12 trained normal paladin
node scripts/captain-pressure.cjs "$ROOT" supply-march 12 trained nightmare paladin
```

Repeat the trained matrix with supply-march, frontier-overseer and supply-crown. Use trained-contrast on the candidate to isolate phase timing. Each run emits one JSON line per fight. The first four modes use the default seed series. The explicit class selects the independent follow-up series.

## Historical baseline

**28 December · dev.402.** All six captains use Lifebuilder’s 2.5-second base cooldown between special commitments. Phase modifiers and skill recovery still apply, so actual spacing can vary. Boss timing is unchanged. The counts and timings below describe the earlier build.

**Historical diagnosis.** [Part One](HERO_SKILL_RANK_BALANCE_20261214.md) shipped through #959. [Part Two](HERO_SKILLS_PART_TWO_20261219.md) supersedes the nearest-only Spell Interrupt fallback. Preserve eligible explicit selection and use the threat-based fallback. Recheck per-skill boss cooldown work in [#982](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/982) before applying any trial below.

## Original December trial

**Subsequent owner amendment:** Spell Interrupt acquires only live special preparations, excluding ordinary ranged basics and all enemy Rogue maneuvers. Selected eligible caster first, nearest eligible fallback, unchanged target lock, no cooldown when no target. Special healing is eligible if natively warned; immediate support healing is not retroactively cancellable. Trial Mage-only projectile speed 2000 retains real collision and action identity; mana remains disabled, Silence Field and legacy interrupts unchanged. New assertions pending native execution; historical timing receipts below use the former 550-speed projectile.

The owner rejected universal individual cooldowns. Draft #934 implements temporary selective suppression on a matching Mage Spell Interrupt hit against a boss or captain plan. The balance trial uses 4.5 seconds at rank 1 plus 0.2 seconds per rank through 5.9 at rank 8, before the existing critical modifier. The owner considered 7 seconds too long and 2 seconds too short. This midpoint may expire before the next eligible attempt, especially for captains. Suppression is independent of summon recovery. The Mage change itself leaves warning lengths, Silence Field, normal AI cadence, native timers and Rogue behavior unchanged. Other interrupts retain their existing behavior. Spread and preemptive denial remain separate design discussions.

Only new selection of the same plan by that actor is restricted. Existing queued follow-ups, committed attacks, automatic phase events and dedicated cooldowns remain intact. Time advances with simulation time, independently of Slow. The effect is transient, keyed to the enemy and authored plan, cleared on encounter cleanup and negative-condition cleanse, and excluded from v4 saves. The Skill Journal and Archive describe the change in English and Spanish.

### Thornfang timing amendment after a232418b

Owner chose a 0.9s Quick Reaction Force preparation, superseding 1.5s and the intermediate 1s suggestion. This is an encounter pacing decision independent of whether a player has learned Spell Interrupt. Preserve the frontal arc at 0.8s, Dynamic Entry at 1.3s and Tripwire at 1.2s. Native post-release recovery, summon cooldowns, caps and phase reinforcements remain unchanged. Verified 0.9s for both Normal and TRUE warnings and in both Archive languages. PT312 automatic pack refill and Archive reference checks passed.

### Focused evidence with the 0.9s warning

Run `node tests/mage-suppression.test.cjs`. The controlled Normal Thornfang encounter starts Quick Reaction Force at zero with fixed random input. Without intervention three pups arrive at 0.90s. Rank 1 hits at 0.10s. Thornfang chooses Tripwire, Dynamic Entry, Tripwire, retries the summon at 5.94s and summons three pups at 6.84s. His native 7s summon timer starts on actual release. This is one reproducible example, not a guaranteed rotation.

Also passed missed, blocked and stale projectiles, queue retention, combo exclusion, expiry, snapshot isolation, reset, legacy interruption, five captain profiles and controlled selection gates for 54 plans across 11 families. Frontier population maintenance independently clamps specialCd to 1.25s, so captain clock comparisons bracket the impact resolver. All eight Mage Skill 3 ranks were rechecked at the midpoint. On the initial timing, the full skill reference, Archive reference, captain review, Rogue repertoire, build verification and sprite scope passed. Two existing failures reproduced on unchanged c5069f91 and candidate: friendly-projectile-dodging (launch direction) and player-conditions-reference (obsolete Silence wording). Full campaign, physical device, balance acceptance and publication remain unverified.

## Historical scope before selective suppression

Source checkpoint: draft #934 at 62d8f8a374da0112313c6bc03b852b629f6d832d; read-only runtime investigation. Owner asks to diagnose and correct shared cooldowns to support Mage Spell Interrupt denying a single technique rather than the whole enemy. This is not evidence of a previously malfunctioning ordinary encounter; shared cadence is an established design. Do not change non-Mage/Rogue mechanics or authored encounter identities without reconciliation.

At that historical checkpoint, tap required warned/aimed target and contact with same action. On a final canceled telegraph it sets both cd and specialCd to max(existing, rank recovery); on a ranged aim it sets cd only. Later queued stages advance and no broad penalty is applied then. Rogue invokes the same legacy helper without Mage projectile recovery. No revised Skill 3 runtime changes are present.

## Verified ownership matrix

| Path | Native timer / identity | Implication |
|---|---|---|
| Ordinary basic | e.cd, enemyStartBasic and releaseEnemyRangedBasic (#979) | Basic attacks must not consume new disruption. |
| Boss plan | family + index, R.attacks; e.cd shared, bossAttackWeights / chooseBossAttack / startAttack | 54 plan entries across 11 boss families. Normal shared post-release recovery = plan recovery × 0.25 (0.2–2s across ordinary authored plans; most 0.2–0.75s). No general per-plan cooldown. |
| Captain plan | captainProfile + index, R.roomCaptains; e.specialCd at commitment, e.cd after execution | 21 entries across five profiles. Existing base special interval 3.25–3.35s, with phase/rematch modifiers. Independent technique timers absent. Dreadmaw overrides startCaptainAttack and must be covered separately. |
| Night special | species + nightSkill; e.specialCd | Wraith Soul Drain 4.8s, Stalker Shadow Pounce 4.2s, frenzy modifier. Only one special per species; no need to block basic cd. |
| Boss summon | e.summonCd, caps and form-specific policy | Native dedicated timer; preserve genuine eligibility and use normal commitment semantics, not a second cooldown penalty. |
| Boss defense / sabotage | e.anastylosisCd, e.sabotageCd (12s on archive sabotage selection) | Dedicated restrictions already exist. Reuse them, don't create double delay. |
| Boss recovery | e.healCd; Go-Around 24s, Ash Reforge 28s, Second Wind one-use plus 9999s | Already dedicated. Preserve one-use/phase state and distinguish attempted heal from successful heal. |
| Enemy support / hybrid healing | supportHealCd, hybridSelfHealCd, per-caster WeakMap leader/self clocks | Separate existing paths, some activate directly without telegraph; verify before preemptive eligibility. |
| Enemy Rogue moves | rogueMove, native tactical decisions and regroup/withdrawal | Explicitly excluded from new Spell Interrupt; retain old behavior and separate existing Silence Field rules. |

Sources: src/prototype/hero-combat.js interruptEnemyAction, tacticalSkillTarget; combat.js projectile contact; rules.js R.attacks, R.roomCaptains, bossCadence, nightEnemyCombat, bossRecovery; engine.js updateEnemies, startCaptainAttack, startNightSkill, enemySupportHeal; boss-combat.js bossAttackWeights, chooseBossAttack, startAttack, bossComboSequence, advanceQueuedAttack, startBossRecovery, resolveAttack, advanceMotion; cindermaw-combat.js specialized weights/committed delegate/finisher; dreadmaw-combat.js specialized captain selection. Counts/nominal values obtained from current exported rules with unrelated landscape dependencies stubbed, not runtime encounter timings.

## Superseded design exploration (historical only)

1. Preserve shared basic/action cadence and existing per-actor eligibility. Separate a stable per-technique readiness owner from those shared clocks. Existing dedicated cooldown owners remain authoritative; ordinary and Rogue behavior is not an exception to be removed.
2. For ordinary boss techniques, establish actual authored individual cooldowns: the current short recovery is not a normal technique cooldown. Do not silently reuse 0.25×recovery, invent blanket ten-second values, or convert the current overall cadence into long global downtime. Captain base special cadence is a reasonable source for initial individual values but phase/rematch and current action ownership require reconciliation. Evaluate combinations in real gameplay, not only arithmetic.
3. When an eligible technique is successfully initiated, consume its normal individual cooldown at the agreed native timing. For canceled preparation or preemptively denied attempt, consume the same technique's availability once, not basic/global recovery or another technique's timer. Do not roll repeatedly within a single action opportunity to burn multiple attempts. Preserve later separately authored stages/committed motion and resolve whether repeated stages of one logical technique are one commitment before adding gates. Forced phase decisions, Citadel board priority, scripted counters, Cindermaw delegated actions, Dreadmaw cleanup and summons must not bypass the correct eligibility or become softlocks.
4. Prefer encounter-scoped transient state, reset on legitimate disengagement/death/campaign/zone lifecycle; reconcile v4 restore, status cleanup, and existing Slow recovery/debt policy with #940 without reopening its shared balance. If persistence is required, justify it and test backward compatibility; no unexplained save schema change. Implement with no extra whole-world scans per frame.
5. Only then wire Mage impact spread and one-shot mark into actual native admission/telegraph/contact, including selected and nearby legal targets, line of sight, Skill Block, immunity/critical rules, no stacking, expiration, excluded Rogue maneuvers, no ordinary attacks, and no retroactive cancellation of committed attacks. Existing Rogue interrupt helper must retain legacy semantics. Update Journal, Archive, visuals, translations, diagnostics, and service-worker fingerprints.
6. Test baseline encounters without Mage, alternative technique immediately after a canceled one, same technique unable to retry until its native clock, scripted multi-stage sequences and phase progression, independent healing/summoning, ordinary attacks and Rogue exclusions, slow interactions and save integrity. Cover all 11 boss families, five captain profiles, night specials, and relevant ordinary support casters. Keep results in #934, no duplicate general balance workstream. Native and live evidence pending.

## Historical disposition before the owner rejected individual cooldowns

The requested individual-cooldown contract is not yet implemented. There is no existing individual cooldown value to preserve for most boss plans. Numeric enemy balance and exact interruption admission/sequence semantics must be reconciled rather than assumed. This audit completes architecture diagnosis for the listed source families; it does not certify all native routes or gameplay. No runtime changes, new cooldowns, merge, deployment or player-facing update.
