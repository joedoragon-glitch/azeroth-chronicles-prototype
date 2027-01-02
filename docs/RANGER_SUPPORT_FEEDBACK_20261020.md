# Shared health recovery · #989

Ordinary allied recovery uses a segmented green ring and three rising crosses for 0.55 seconds. Charmed ranged casters are the exception. Ranger Field Treatment and mana retain their dedicated art. Shared Heal allows one single-target treatment per patient alongside one Party Heal.

## Creature healing approved for #989

The caster glows and announces the skill once for up to 1.2 seconds in the selected language, including group casts. Each patient carries the skill animation until its actual treatment ends. Omit connecting lines, crosses, extra badges and persistent names for these casts. The 75% review speed applies only to videos.

The shared Canvas and Pixi overlay reads the active support, area and hybrid clocks. A captain treating an ordinary ally normally takes three seconds. Ordinary support generally takes five. Independent Hybrid Recovery takes three. Clock changes, early termination and movement follow the live patient. When treatments overlap, show a single silhouette in order of single-target, area and self-recovery. All clocks continue independently. Cap the display at 32 recipients. Reduced motion holds the pose and fades it out.

Use the named skill from the rules for the twelve species, three captains and five bosses. A Ringleader repeats its species artwork on each group recipient. Hybrid Recovery has its own design. Dedicated boss mechanics remain separate. A lawful Charmed companion supplies the original species and caster ID for shared Heal. Its treatment remains allied. The visual association is transient and adds no required field to a v4 save. A resumed in-progress allied effect without that association finishes without replaying the cast.

Preserve the [faction and movement safeguards](PR313_ENEMY_HEALING_20261016.md). The [design handoff](../tools/sprites/design-handoffs/enemy-support-healing.json) tracks the current direction. The [five additional combat cues](../tools/combat-feedback/README.md) are implemented in the same release.

## Historical Ranger Heal feedback — dev.119

Fixes the minor message defect from the [support recipient audit](SUPPORT_RECIPIENT_AUDIT_20261020.md). If otherwise-ready Rangers are inside Mage Silence, manual Heal now says **“Ranger cannot use Heal while silenced.”** It no longer claims a zero-second cooldown. The same reason handling applies to the retained legacy Mana Recovery label when that resource mode is enabled.

Caster selection, availability, healing, cooldowns and Silence rules are unchanged. A ready caster outside the field can still heal a pet inside. Automatic failed support stays quiet. Normal cooldown and no-active-Ranger messages remain.

Eight focused cases pass: Silence, quiet automatic failure, actual cooldown, dead/resting/absent Rangers, mixed silenced-ready/cooling casters, and an outside ready caster successfully healing. Build/generated syntax, asset inventories and changed-source formatting are checked. No full-game suite or hosted test CI is needed for this message correction.

Published in PR [#353](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/353), merge `2c302d6c4d0a08993111027e0f64bb692658a800`; package-only run 39524586782 succeeded. [Eight exact relevant live files match](evidence/RANGER_FEEDBACK_DEV119_PUBLICATION_20261020.json). Normal workflow restored and temporary publisher removed. The earlier 146-case dev.118 audit and reproduction remain immutable historical evidence; use `tests/ranger-support-feedback.test.cjs` for the repaired message.
