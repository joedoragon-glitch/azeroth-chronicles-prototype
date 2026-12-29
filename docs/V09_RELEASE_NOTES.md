# So I Became the Dark Lord's Problem — current release and planned v0.9.2

## Where the game stands

You can [play the prototype](../README.md#play) now. I’m still working on **v0.9.2**. I want to be able to tell you that you can get through the whole game and pick up your adventure where you left it, even after an update. I still have to verify that.

I’ve also been changing things along the way, sometimes simply because I wanted to see how they’d turn out. If you play the Ranger, for instance, you’ll find five normal skills and five charged ones on the two bars. I’m still trying out that arrangement.

## 26 December 2026 · Changes since dev.355

If you’ve already cleared a stretch of road by the time you find out somebody was willing to pay you for it, go to the local Quest Board anyway. Open **Side Quests** and select the notice to accept it. If you’ve met all the requirements, you’ll get paid on the spot. Otherwise, finish what’s left and you’ll get paid wherever you happen to be.

You’ll meet the Lifebuilder at the merchant wagon in Greenwood. Watch the ground when he raises his hammer. Once he’s picked the spot, you can get out of the way. His teacher, the Lifebinder, is still in the Forest Crypt.

You can use the charged form of your first skill while the other one recovers, whichever class you play. And while you’re getting close enough to use a skill on the enemy you picked, your hero can still hit somebody else who gets within reach.

Ringleaders can turn up at level one again. If you play the Rogue, you might get your first companion right away or you might spend a while ringing that bell. Only the enemy you hit directly has a chance of joining you.

The game checks for updates when you open it, switch back to it or return to the main menu. If you already have a v5 adventure, you can keep playing it.

## 26 December 2026 · dev.355 · The Dark Lord’s flags

I wanted the Dark Lord’s likeness on the shields and banners that were already there. Somehow I ended up putting a flag on practically every tower. The man already won. I took the extra ones down.

## 26 December 2026 · dev.354 · Monsters on the map

When several monsters crowd around you, you can still see their health bars. I moved their names and levels to the map. A question mark means you haven’t defeated that kind of monster yet. If you’ve beaten a goblin but haven’t caught up with the fellow with the sling, you’ll see his question mark beside the goblin.

On your phone, tap a portrait for details. On desktop you can already see the name and level. The portraits give you an idea of where to look. A monster can wander off.

## 26 December 2026 · dev.353 · Room to enter and fight

I wanted you to have time to take a few steps into a dungeon and let your companions catch up before the first fight. If you play a Mage or Ranger, your Soldier can move farther ahead to intercept an attacker. With the Rogue, melee companions take the front and ranged companions stay a little behind her. I’ll revisit those distances when I balance her skills.

If you choose to fight Thornfang on a bridge and he can still fight back, he should stay there and fight you. A field boss or captain who gets stuck will try to walk clear first. You can keep hitting them while they move.

## 26 December 2026 · dev.352 · Greenwood tutorial

Once you’ve found the book, take another look at Millhaven’s Quest Board. The fellow on the western road has been keeping an eye on Thornfang. Ask him about Mira. What you do after that is up to you.

In Developer Mode you can try the tutorial and use the Basic attack button. Existing v5 saves keep their progress.

## 26 December 2026 · dev.351 · combat sound and playback

Your attacks, the opponent you’ve picked and immediate threats stand out in a crowd. When a healer treats a group, you hear one chime for the cast. You can also hear when a companion falls. The game checks for interrupted music and tries to restore missing parts. This update keeps your v5 campaign.

## 26 December 2026 · dev.350 · save format v5

If you’re playing dev.349, you’re still using the old save system. When you move to v5, you’ll start over. The game removes earlier campaigns, checkpoints and unlocks automatically. Your settings stay. You can keep your old downloads, but you can’t load them in v5. [Saving and backups](../README.md#saves-updates-and-diagnostics) · [Guardar y actualizar](../GUIA_EN_ESPANOL.md#guardar-y-actualizar).

## 26 December 2026 · dev.349

I came across a tent in Greenwood that looked enormous next to my character. Then I went to the goblin camp and found practically the same tent there, only it looked about right. So I made the first one match. I left the big one in the ogre camp alone. I mean, where else is an ogre supposed to sleep?

I also made the wooden watchposts, the pay desk in Stonecross, the mounted patrols and the caravan animals smaller. In Crownwatch I went the other way with the Ministry and gave it another gallery. The bathhouse kept its size. What bothered me there was the way the roof met the walls, so I had that redone.

That’s as far as I’m going with oversized objects for this version. The ones that look too small can wait.

## 25 December 2026 · dev.348

I’d much rather wait a little at the loading screen than have the game stop while I’m walking around. So I’ve moved more of the work of drawing each region to that screen. When several monsters or objects look exactly alike, the game can now keep one copy of the picture and still treat each of them separately.

I also fixed a problem that could make the game switch to Canvas when you started another adventure or loaded a different save. I still have to check what happens on my phone when I open the game for the first time or come back after leaving it in the background for a while.

## Planned v0.9.2 — functional completion, not new feature expansion

The [milestone and remaining checks](DEVELOPMENT_STATE.md#v092-functional-completion-milestone--active-development-priority-9-november-2026) cover save continuity, earned progression, device acceptance and release preparation. The [publication history](DEVELOPMENT_STATE.md#publication-history) records what shipped. I haven’t decided what will go into v0.9.3.

The entries below describe earlier versions. For the current controls and save instructions, see the [player guide](../README.md).

## Historical 20 October published updates

Improved adaptive performance/caches and crowd recovery; safer companion support, resource routes and one-press Recall; enemy healing/regrouping and nighttime balance; fortified ranged defense and clean arc landings; Frontier/Crown town, roads, river/lava and dungeon improvements; first-person Keeper Archive and NPC visibility; passage-fare recovery and visible update notices. All eleven pets have current roster/skill behavior, distinct roles and readable skill effects. Character appearance and selected procedural scenery/cottage replacements are live.

The October 20 publication came from [#353](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/353) at merge `2c302d6c4d0a08993111027e0f64bb692658a800` via package-only run `39524586782`. [Eight exact relevant live files verified](evidence/RANGER_FEEDBACK_DEV119_PUBLICATION_20261020.json). Ranger Heal now explains Silence instead of a zero cooldown. Treasurer and pet now carry the requested silver-Crown money bag at unchanged grips. Per-change focused checks, receipts and limits are indexed in [the development ledger](DEVELOPMENT_STATE_ARCHIVE_THROUGH_20261028.md). Existing saves remain compatible. This is publication evidence, not a new universal hardware-FPS or whole-game playtest certificate.

The October art decisions and sprite queue are preserved in the [restart handoff](SPRITE_RESTART_20261020.md). The later owner-requested Treasurer money bag correction is tracked separately in [its release record](TREASURER_MONEYBAG_20261020.md). No automatic new production follows this closeout.

## Earlier snapshot scope

- Five-region offline-capable single-player RPG with desktop/Chromebook keyboard and mouse controls and a dedicated phone touch layout.
- Standard and optional Succession campaigns, Normal/Nightmare saves, specialist rescues, revised boss/captain encounters and authored worldbuilding.
- Eight class-specific hero skills with tap/charged forms, cooldown-only combat, companion support, eleven pet families and concise skill/condition references.
- Auto/30/60 rendering, camera selection, optional Optimization Mode and contextual soundtrack/effects. These do not establish universal device FPS or listening comfort.
- Minimal English/Spanish presentation selection; this is partial localization, not a complete campaign translation.
- Dev.79 enables manual tap/charged Skill 1 in Developer Mode while keeping movement auto-attack disabled.
- Earlier narrow fixes: movement auto-attacks respect fleeing/Recall (dev.77), and Character and identity uses spoiler-free descriptive copy (dev.78).

Existing Pages URLs and installed-app identity remain stable. [Play in a browser](https://joedoragon-glitch.github.io/azeroth-chronicles-prototype/) or [open the phone entry](https://joedoragon-glitch.github.io/azeroth-chronicles-prototype/phone.html). Export saves before clearing browser data or changing devices. That release used v4 and accepted v2 imports. The v5 update ends that support. No cloud save service or playable co-op exists.

## Historical dev.79 publication and validation

The dev.79 published gameplay source was `23d951092ea5dff806c460c62ca71eeced574f5c` (#319). Successful [packaging-only publisher 39312326936](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/39312326936) deployed this exact dev.79 merge after the owner explicitly approved publication with no further testing on 19 October 2026. No new CI/gameplay certificate was issued. Earlier dev.78 evidence remains in [the release handoff](COMMUNITY_SNAPSHOT_RELEASE_HANDOFF_20261016.md).

PR #308 has consolidated full validation evidence. #313 was merged under the owner's release instruction with focused/WebKit evidence and incomplete broader work. Dev.76–78 and the later dev.79 publication used explicit no-CI/no-further-test instructions. Fresh full gameplay/balance certification and complete native-device/human aesthetic acceptance are not claimed. Those historical limits are retained; they are not current break-blocking homework.

## Historical 19 October break boundary and recovery

Documentation audit and PR consolidation are recorded in [the development ledger](DEVELOPMENT_STATE_ARCHIVE_THROUGH_20261028.md) and [the audit](DOCUMENTATION_AUDIT_20261019.md). [#319](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/319) merged the closeout and the manual Developer Mode Skill 1 repair. Its preserved reconciliation ledger records future work; no future implementation runs automatically. Whole-game independent regression, visual polish, co-op modernization, old sprite adoption and outreach wait for the owner to return. Forum silence is not validation.

No rollback is performed or recommended solely because certification was limited. If an actual defect later needs a corrective release, preserve saves and original backups, choose a source supported by evidence for that defect, use a fresh cache/version, pass applicable checks, obtain release authorization and verify publication. Old v0.8.x rollback references remain historical and must not automatically replace the much newer snapshot.
