# Hero balance, Part Three — Ranger and Rogue

Joel moved the remaining classes to a separate workstream on 19 December 2026. This supersedes earlier sequencing in [Part One](HERO_SKILL_RANK_BALANCE_20261214.md) and [Part Two](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/a06f5019d414b9a0bf79d12e0eec392d793776b7/docs/HERO_SKILLS_PART_TWO_20261219.md). Continue Ranger Skill 1 with the automatic bow combo, then Rapid Arrows.

## Hawk Interception — approved on 20 December 2026

Review the playable Ranger’s automatic bow combo, Rapid Arrows on tap and Hawk Interception on hold. Rapid Arrows fires three arrows. The two skill forms recover independently. Hawk can also launch automatically against an eligible enemy withdrawing in combat. An enemy resetting to its post is excluded. The automatic reaction chooses the closest eligible retreat in range and sight. Respect existing suppression during player input, preparation and pending orders, including #932.

Joel approved target-specific pursuit (B). From rank 1 to 8, launch range grows from 450 to 485 (+5), speed from 800 to 1,080 (+40 units/s), and cumulative flight distance from 680 to 750 (+10). Keep the 1.25 s lifetime, damage, contact radius and 5–8.5 s same-family lockout. This supersedes the earlier pending decision and the old milestone-based path budget. Do not adopt the experimental 730–800 distance.

Check automatic release before an escaping enemy steps out of range. Only an active flight targeting that enemy delays ordinary escape completion beyond 480. It keeps moving. Only a landed hit during an eligible retreat interrupts it. No passive Ranger-wide effect, new saved state or suspension of protected returns.

Controlled engine checks cover stationary full-range interceptions at all ranks, manual release, queued input suppression, obstruction and a rank 1 miss at maximum night tempo. Joel accepted that edge case. The English and Spanish Archive and shared Journal/instructor metrics reflect the new values. Existing Canvas, reduced motion and audio event tests passed. In-motion artistic review, device acceptance and earned campaign testing remain open.

Next discuss the automatic finisher. In a controlled three-shot sequence, a secondary enemy 60 units beside a target at 450 was untouched while a nearer enemy took 55% of base damage. With the primary at 220 both secondary enemies took damage. The fan originates at release and reaches 260. No combo or Rapid Arrows changes approved.

## Review order and acceptance

1. Finish Ranger Skills 1 through 8. Check Haste and Companion Rally, Slow, repel, actual arrow contact, charge costs, preparation and useful rank gains. Distinguish the playable hero from companion changes.
2. Review Rogue from B1, including basic attacks and all eight pairs. Revisit the Skill 4 and 5 scaling exceptions, Charm and pity, overlapping songs, Weaken, Wither, criticals, preparation and companion interactions. Preserve the approved uncapped maximum-HP Wither budgets from Part Two. Sour Note deals 3–5% and Rotten Chorus 5–8% across ranks.
3. For each class, prioritize usable skills, movement and distinct tactical choices. Leave fine damage tuning for playtesting unless Joel decides otherwise. Check automatic and assisted targeting only where applicable. Preserve explicit aim and avoid extra per-frame scans. Review the automatic attack and both forms of every skill in motion, then sound. Show implemented comparisons for acceptance. Reconcile the English and Spanish Journal, instructor lessons and rank previews, Archive, condition help and controls.

Handle technical validation independently. Exercise real releases, rank boundaries, interruptions, targeting and cooldown interactions. Reuse applicable evidence from the same source and follow current CI policy. Distinguish controlled scenarios from earned progression and physical-device acceptance. Keep v4 saves, Canvas and Pixi behavior intact.

## Integration boundaries

This draft starts on main at `3b41e4f85728caef5758113e762c24d5f3ea7006`. The opening change is documentation only. Refresh against current main and the owner’s integrated candidate before implementing changes dependent on parallel work. Track the actual merged contents even if PRs land indirectly.

- Paladin Part One #934 is complete through #959. Preserve the approved work.
- Joel accepted Mage for this stage at [#957](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/957), dev.323, `a06f5019d414b9a0bf79d12e0eec392d793776b7`. Joel is coordinating its combined release separately. Preserve the shared six-second queue, assisted targeting including manual Hawk, independent automatic Hawk and Wither changes when integrated. Do not duplicate that branch here. The deeper Mage remake waits for class and enemy balancing.
- Check #965 or its successor for rolling HP, Slow, Dizzy, criticals, melee cadence and touch controls. Reconcile affected interactions and player help against the integrated behavior. Check #969 for physical Ranger arrow and companion sound changes before adjusting those effects.
- No merge, publication or player-facing update is authorized here. This draft does not own the combined release.
