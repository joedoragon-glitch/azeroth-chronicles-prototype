# Greenwood opening-field protection

## Current rules in dev.368

An intentional hero hit opens that enemy to automatic attacks and companion help. A protected healer joins the fight when it actually treats an engaged or provoked ally, including through an area heal. Approaching a patient, self-healing or standing nearby leaves protection intact. Helping an ally earns no hero participation credit by itself.

The first credited kill with hero participation opens the ordinary field even at level one. The guided Rogue introduction after the Captain briefing and Thornfang's separate encounter rules remain independent.

Continue resets enemy aggression and orders. If a surviving Greenwood mob retains a hero-inflicted wound with positive target HP, it remains eligible for basic attacks. Settled encounters still reset normally. Dying targets, concealment, line of sight and reach keep their usual rules. No new save fields are required.

Regression coverage includes `tests/greenwood-opening-support.test.cjs` and `tests/field-onboarding.test.cjs`.

## Historical dev.161 implementation and evidence

Owner requests a quiet opening while learning companions and Barracks. Greenwood Vale field monsters still populate at level 1, but wait for a deliberate hero attack. Companion attacks alone cannot provoke or damage protected monsters. At the time, ordinary aggression resumed at level 2. Movement automatic basics, already launched automatic projectiles and automatic combo splash cannot accidentally unlock an encounter. Deliberate native class skills remain available; dungeons and other regions keep their behavior.

Thornfang and captive Mira enter the active Vale population silently at level 2. Their same authored records and IDs are held as validated pending arrival in v4 snapshots, avoiding duplicate actors or replacement generations. Thornfang and owned summons remain attackable enemies rather than neutral actors. Until the hero personally strikes Thornfang once in the playthrough, he cannot acquire aggression. Companion contact cancels owned encounter effects and sends him physically toward a reachable distant patrol waypoint; Mira follows and he waits for her. Arrival resets through native encounter services. A hero attack during withdrawal starts normal combat. The saved once-per-run fact survives travel, reset, death and later encounters. Personally hitting a summon lets that summon respond without marking a hero hit on Thornfang.

The new field-onboarding domain extends Campaign without browser state or an engine import. Shared damage and engagement check admission; hero combat carries automatic intent through native projectile and combo resolution. World/progression synchronize arrival. Existing v4 saves infer an established encounter only from native hero participation, victory, key, rescue or kill evidence; a pristine legacy level-1 opening receives protection. Optional saved facts and pending actors are validated. Asset inventory and all generated entry points include the domain.

## Impact map and completed validation

- New `field-onboarding.test.cjs`: nine class/mode opening cases, native manual skill contact, automatic rejection, level-up arrival and ordinary aggression, stable IDs/save/travel, physical joint withdrawal and saved retreat, summoned wolves, later native engagement, legacy migration, malformed state and dungeon boundary pass.
- Existing `snapshot-thorn-patrol.test.cjs`: all 18 seeded class/mode patrol/lifecycle circuits pass, including collision, real remote damage, joint return, save/travel, rescue, 120s respawn, pending singleton TRUE and peace. Fixture explicitly advances to level 2 and marks the already initiated encounter, preserving the original later-encounter contract.
- Existing `thorn-witness.test.cjs` passes with the native level-2 arrival fixture. Existing `millhaven-onboarding`, `refuge-onboarding-ui` and `companion-onboarding-ui` pass; town geometry, recovery, Recall and build guidance remain covered.
- Version/generated build and changed-source formatting, syntax and whitespace checks complete before publication. No broad CI, whole-game suite or browser/device matrix; owner continues live phone testing.

The dev.160 inherited Archive route assertion remains outside this field scope. Publication uses committed assets only, followed by a public build-identifier check and restoration of the original workflow. Publication receipt follows at closeout.

PR #400 merged as `77780ab472609c767f8ecd8b410fd00878df8791`; package-only run 39709717929 succeeded. Public build identifier matches the merged runtime. Original workflow restored byte-for-byte and temporary publisher removed; receipt: `docs/evidence/FIELD_ONBOARDING_DEV161_PUBLICATION_20261021.json`.
