# Hero balance, Part Two

Joel authorized a separate draft on 19 December 2026. This updates the earlier instruction to defer opening Part Two. The [Part One handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) and [#934](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/934) still govern Part One. Start from its unpublished dev.309 source at `011d022cdaa2c49b8ec7b83f6df524f317f11a41`. Leave Part One validation, fixes, packaging and release decisions with #934. Neither PR has merge or publication approval.

## Mage Skill 3 decision · 19 December 2026

The Mage and all companions in the field share a single 0.75-second Silence window from release. Leaving ends exposure. Reentry only uses the remaining window. A new arrival after recovery is unaffected. Enemies stay affected inside for the full field lifetime. While silenced, both sides defer unfinished special preparations and cannot start new specials or heals. A companion resumes the same charge with the remaining time and target, subject to ordinary interruption, survival, target and lifecycle checks. Basic attacks remain available to actors free to act. Preserve existing cooldown recovery, ongoing healing, launched projectiles and Spell Interrupt eligibility.

This supersedes the older caster-only exception in the Part One notes for #957. Continue with Skill 4, Arcane Fracture and Arcane Rupture. Preserve additive stacking pending discussion.

## Original review scope

Continue collaborative gameplay review, one interaction at a time. The numerical pass already exists. Skill 3 was reviewed against ordinary enemies, a captain and Thornfang. Keep the coverage for existing preparations, newly selected actions, basic attacks and field boundaries. Distinguish observed behavior from design proposals before changing balance.

- The charged field records the cast position and zone. The current rules give radius 165 plus 10 per upgrade, duration 2 seconds plus 0.3 per upgrade before critical effects, and a shared 0.75 second friendly timer. Trace actual consumers in addition to reading the configuration.
- Preserve selected eligible caster priority, nearest eligible fallback without lock transfer, no wasted cooldown when none qualifies, actual projectile contact and matching action identity. Retain boss and captain suppression of only the interrupted plan. No general individual enemy cooldowns. Keep Thornfang's 0.9 second Quick Reaction Force warning.
- Second-thumb selection while moving is already implemented. Discuss dense group targeting before changing scoring. Keep the distant manually selected Mage approach comparison open until Mage balancing is finished. Preserve its assertion.
- Retain the accepted Arcane Wave reach change, independent Frost and Skill 6 clocks, Magic Shot and Focused Beam. Leave the general Slow study with #940 and the geometry study with #941. Review Fracture and skill access in actual play.

## Sequence and boundaries

Continue with Ranger, then Rogue. Revisit the two Rogue scaling exceptions for Skills 4 and 5 during that review. Preserve the musical field opener against passive Thornfang. Joel accepted Paladin visuals and sounds for v0.9.2. Keep the wider audiovisual audit out of scope.

Use the live source, preserve concurrent changes, v4 saves, EN/ES journal and trainer accuracy, and focused evidence. The opening commit was documentation only. The companion change uses dev.310 provisionally. Keep its diff relative to Part One while #934 is open. After Part One lands, verify ancestry and reconcile against actual main before retargeting. Never merge Part Two into #934. No release number is reserved here.
