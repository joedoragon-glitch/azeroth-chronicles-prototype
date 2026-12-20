# Hero balance, Part Three — Ranger and Rogue

Joel moved the remaining classes to a separate workstream on 19 December 2026. This supersedes earlier sequencing in [Part One](HERO_SKILL_RANK_BALANCE_20261214.md) and [Part Two](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/a06f5019d414b9a0bf79d12e0eec392d793776b7/docs/HERO_SKILLS_PART_TWO_20261219.md). Start with Ranger Skill 1. No new tuning is approved by this handoff.

## First conversation — Can the Hawk catch a retreating enemy?

Review the playable Ranger’s automatic bow combo, Rapid Arrows on tap and Hawk Interception on hold. Rapid Arrows fires three arrows. The two skill forms recover independently. Hawk can also launch automatically against an eligible enemy withdrawing in combat. An enemy resetting to its post is excluded. The automatic reaction chooses the closest eligible retreat in range and sight. Respect existing suppression during player input, preparation and pending orders, including #932.

Before proposing changes, trace the actual release and flight through the input, combat and projectile code. Compare a close withdrawal with one near the launch limit, including a moving Ranger, broken line of sight, a queued Skill 1 request and a manual launch. Distinguish a missed reaction from a flight that starts and expires before contact. Show Joel what happens in a fight and discuss one decision at a time. The earlier longer-flight proposal remains unapproved.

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
