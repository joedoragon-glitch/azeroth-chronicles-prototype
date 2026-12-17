# Enemy technique cooldown diagnosis — 17 December 2026

## Scope and current authority

Source checkpoint: draft #934 at 62d8f8a374da0112313c6bc03b852b629f6d832d; read-only runtime investigation. Owner asks to diagnose and correct shared cooldowns to support Mage Spell Interrupt denying a single technique rather than the whole enemy. This is not evidence of a previously malfunctioning ordinary encounter; shared cadence is an established design. Do not change non-Mage/Rogue mechanics or authored encounter identities without reconciliation.

Current tap still requires warned/aimed target and contact with same action. On a final canceled telegraph it sets both cd and specialCd to max(existing, rank recovery); on a ranged aim it sets cd only. Later queued stages advance and no broad penalty is applied then. Rogue invokes the same legacy helper without Mage projectile recovery. No revised Skill 3 runtime changes are present.

## Verified ownership matrix

| Path | Native timer / identity | Implication |
|---|---|---|
| Ordinary basic / ranged aim | e.cd, enemyStartBasic and updateEnemies | Basic attacks must not consume new disruption. |
| Boss plan | family + index, R.attacks; e.cd shared, bossAttackWeights / chooseBossAttack / startAttack | 54 plan entries across 11 boss families. Normal shared post-release recovery = plan recovery × 0.25 (0.2–2s across ordinary authored plans; most 0.2–0.75s). No general per-plan cooldown. |
| Captain plan | captainProfile + index, R.roomCaptains; e.specialCd at commitment, e.cd after execution | 21 entries across five profiles. Existing base special interval 3.25–3.35s, with phase/rematch modifiers. Independent technique timers absent. Dreadmaw overrides startCaptainAttack and must be covered separately. |
| Night special | species + nightSkill; e.specialCd | Wraith Soul Drain 4.8s, Stalker Shadow Pounce 4.2s, frenzy modifier. Only one special per species; no need to block basic cd. |
| Boss summon | e.summonCd, caps and form-specific policy | Native dedicated timer; preserve genuine eligibility and use normal commitment semantics, not a second cooldown penalty. |
| Boss defense / sabotage | e.anastylosisCd, e.sabotageCd (12s on archive sabotage selection) | Dedicated restrictions already exist. Reuse them, don't create double delay. |
| Boss recovery | e.healCd; Go-Around 24s, Ash Reforge 28s, Second Wind one-use plus 9999s | Already dedicated. Preserve one-use/phase state and distinguish attempted heal from successful heal. |
| Enemy support / hybrid healing | supportHealCd, hybridSelfHealCd, per-caster WeakMap leader/self clocks | Separate existing paths, some activate directly without telegraph; verify before preemptive eligibility. |
| Enemy Rogue moves | rogueMove, native tactical decisions and regroup/withdrawal | Explicitly excluded from new Spell Interrupt; retain old behavior and separate existing Silence Field rules. |

Sources: src/prototype/hero-combat.js interruptEnemyAction, tacticalSkillTarget; combat.js projectile contact; rules.js R.attacks, R.roomCaptains, bossCadence, nightEnemyCombat, bossRecovery; engine.js updateEnemies, startCaptainAttack, startNightSkill, enemySupportHeal; boss-combat.js bossAttackWeights, chooseBossAttack, startAttack, bossComboSequence, advanceQueuedAttack, startBossRecovery, resolveAttack, advanceMotion; cindermaw-combat.js specialized weights/committed delegate/finisher; dreadmaw-combat.js specialized captain selection. Counts/nominal values obtained from current exported rules with unrelated landscape dependencies stubbed, not runtime encounter timings.

## Corrective direction (not implemented)

1. Preserve shared basic/action cadence and existing per-actor eligibility. Separate a stable per-technique readiness owner from those shared clocks. Existing dedicated cooldown owners remain authoritative; ordinary and Rogue behavior is not an exception to be removed.
2. For ordinary boss techniques, establish actual authored individual cooldowns: the current short recovery is not a normal technique cooldown. Do not silently reuse 0.25×recovery, invent blanket ten-second values, or convert the current overall cadence into long global downtime. Captain base special cadence is a reasonable source for initial individual values but phase/rematch and current action ownership require reconciliation. Evaluate combinations in real gameplay, not only arithmetic.
3. When an eligible technique is successfully initiated, consume its normal individual cooldown at the agreed native timing. For canceled preparation or preemptively denied attempt, consume the same technique's availability once, not basic/global recovery or another technique's timer. Do not roll repeatedly within a single action opportunity to burn multiple attempts. Preserve later separately authored stages/committed motion and resolve whether repeated stages of one logical technique are one commitment before adding gates. Forced phase decisions, Citadel board priority, scripted counters, Cindermaw delegated actions, Dreadmaw cleanup and summons must not bypass the correct eligibility or become softlocks.
4. Prefer encounter-scoped transient state, reset on legitimate disengagement/death/campaign/zone lifecycle; reconcile v4 restore, status cleanup, and existing Slow recovery/debt policy with #940 without reopening its shared balance. If persistence is required, justify it and test backward compatibility; no unexplained save schema change. Implement with no extra whole-world scans per frame.
5. Only then wire Mage impact spread and one-shot mark into actual native admission/telegraph/contact, including selected and nearby legal targets, line of sight, Skill Block, immunity/critical rules, no stacking, expiration, excluded Rogue maneuvers, no ordinary attacks, and no retroactive cancellation of committed attacks. Existing Rogue interrupt helper must retain legacy semantics. Update Journal, Archive, visuals, translations, diagnostics, and service-worker fingerprints.
6. Test baseline encounters without Mage, alternative technique immediately after a canceled one, same technique unable to retry until its native clock, scripted multi-stage sequences and phase progression, independent healing/summoning, ordinary attacks and Rogue exclusions, slow interactions and save integrity. Cover all 11 boss families, five captain profiles, night specials, and relevant ordinary support casters. Keep results in #934, no duplicate general balance workstream. Native and live evidence pending.

## Blocker / disposition

The requested individual-cooldown contract is not yet implemented. There is no existing individual cooldown value to preserve for most boss plans. Numeric enemy balance and exact interruption admission/sequence semantics must be reconciled rather than assumed. This audit completes architecture diagnosis for the listed source families; it does not certify all native routes or gameplay. No runtime changes, new cooldowns, merge, deployment or player-facing update.
