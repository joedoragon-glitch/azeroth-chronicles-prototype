# Hero balance, Part Two

Joel authorized a separate draft on 19 December 2026. This updates the earlier instruction to defer opening Part Two. The [Part One handoff](HERO_SKILL_RANK_BALANCE_20261214.md#current-handoff--15-december-2026) and [#934](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/934) still govern Part One. Start from its unpublished dev.309 source at `011d022cdaa2c49b8ec7b83f6df524f317f11a41`. Leave Part One validation, fixes, packaging and release decisions with #934. Neither PR has merge or publication approval.

## Start with Mage

Continue collaborative gameplay review, one interaction at a time. The numerical pass already exists. Start with Skill 3, Spell Interrupt on tap and Silence on charge. Show Joel how the current choices play out against ordinary enemies, a captain and Thornfang. Verify what happens to attacks already preparing, newly selected actions, basic attacks, the caster and units crossing the field boundary. Distinguish observed behavior from design proposals before changing balance.

- The charged field records the cast position and zone. The current rules give radius 165 plus 10 per upgrade, duration 2 seconds plus 0.3 per upgrade before critical effects, and a separate 0.75 second caster timer. Trace actual consumers in addition to reading the configuration.
- Preserve selected eligible caster priority, nearest eligible fallback without lock transfer, no wasted cooldown when none qualifies, actual projectile contact and matching action identity. Retain boss and captain suppression of only the interrupted plan. No general individual enemy cooldowns. Keep Thornfang's 0.9 second Quick Reaction Force warning.
- Second-thumb selection while moving is already implemented. Discuss dense group targeting before changing scoring. Keep the distant manually selected Mage approach comparison open until Mage balancing is finished. Preserve its assertion.
- Retain the accepted Arcane Wave reach change, independent Frost and Skill 6 clocks, Magic Shot and Focused Beam. Leave the general Slow study with #940 and the geometry study with #941. Review Fracture and skill access in actual play.

## Sequence and boundaries

Continue with Ranger, then Rogue. Revisit the two Rogue scaling exceptions for Skills 4 and 5 during that review. Preserve the musical field opener against passive Thornfang. Joel accepted Paladin visuals and sounds for v0.9.2. Keep the wider audiovisual audit out of scope.

Use the live source, preserve concurrent changes, v4 saves, EN/ES journal and trainer accuracy, and focused evidence. This draft starts with documentation only. Keep its diff relative to Part One while #934 is open. After Part One lands, verify ancestry and reconcile against actual main before retargeting. Never merge Part Two into #934. No release number is reserved here.
