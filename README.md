# So I Became the Dark Lord's Problem

**[Play in your browser](https://joedoragon-glitch.github.io/azeroth-chronicles-prototype/)** · **[Play on your phone](https://joedoragon-glitch.github.io/azeroth-chronicles-prototype/phone.html)** · **[Guía completa del juego en español](GUIA_EN_ESPANOL.md)**

The Dark Lord has already conquered the world. Among other things, he likes to spend his winters in Greenwood. Which, as you can imagine, is a bit of an inconvenience for the people who live there.

I’ve been working on a single-player fantasy RPG with the help of AI. It’s still a prototype, but there’s already quite a bit to do. If you’re curious, take a walk around Millhaven. Talk to the Captain, go outside town and pick a fight with something. You’ll get an idea of what I’ve been up to.

[Getting started](#play) · [Controls](#controls) · [Saves and updates](#saves-updates-and-diagnostics) · [About the project](#development)

## Play

Choose English or Spanish on your first visit. Some text is still in English.

1. Open **New Game** and tap any hero by the Millhaven watermill to inspect their skills and starting company. Compare all four, then select **Confirm Hero**. On the next screen, enter an optional name, choose your challenges and select **Begin Adventure**. I’d leave the defaults alone the first time around. In **Succession**, a fallen class is lost for the rest of that run. Lose all four and the adventure ends. Once you’ve brought peace to the world, rest at a refuge, a fountain or a finished Barracks. That’s how you see the ending. You can also activate **Nightmare** when you start a new adventure, with or without Succession. After a brief sunset, night lasts until you restore peace.
2. Talk to the Captain in Millhaven. You can **Skip tutorial** when choosing your hero or ask the Captain to skip what’s left. If you skip before building your first Barracks, you pay the usual **20 crowns** for it. Follow the lesson and the first one costs you nothing. Cross the creek and stop at the bend before North Bridge. That’s where you can build it during the tutorial.
3. Open **Adventure → Quest journal** to see where you left off. In **Map and travel routes**, select a marker to preview the route. **Navigate** shows you the way. You do the walking. For the Board lesson, open the notice for **The Cellar Codex**, choose **Show on map**, then **Navigate** or **Track quest**. Looking at the marker alone won’t count.
4. At the local Quest Board, open **Side Quests**. Read the notices and select one to accept it. A check mark appears on the notice. If you’ve already done the work, you’ll get paid right there. Otherwise you’ll get paid as soon as you finish. No need to walk back to town.

## The game

You can play a **Paladin, Mage, Ranger or Rogue**. There are five regions, ten settlements and five main dungeons. In the course of getting yourself into trouble you’ll also be getting other people out of it. A rescued instructor can teach you new skills. Once you’ve built the Barracks you can put together a company to go with you. The Rogue can even charm some of the enemies you’ve been fighting.

Basic attacks are automatic outside Developer mode. In Developer mode, press **Basic attack** once per attack. Open **Adventure → Character → Skill journal** to see what each skill does and how long it takes to recover.

<details>
<summary>Once you have a company</summary>

In a finished Barracks, open **Company → Manage active group** or **Charmed monsters**. Choose **Inspect** to check someone’s health, abilities and personal Mastery without changing the group. Mastery increases at 4, 10 and 18 points. You can also check your pets in **Boss pet collection**.

When you rescue Orin in Ironroot Highlands, he can train a Charmed monster as a Ringleader for 100 crowns. Pick the individual carefully. If you have two of the same kind, only the one you choose gets the upgrade.

</details>

## Controls

These are the defaults. On a phone, drag on the left to steer. Tap an enemy to lock on without moving. With **Hold to move** enabled, hold the enemy or a spot on the ground for 0.35 seconds and release to approach it. With mouse movement on, left-click to target, hold and release to approach, or right-click the ground to walk immediately. Change your bindings under **Settings → Controls**.

On a phone, tap the hero panel to open **Adventure**. With the Adaptive HUD, you can see your skills out in the field during the warm-up, even before the fight and hide in town. Entering town cancels prepared and queued hero skills. Touch the movement stick in the field to reveal **Target**, **Recall** and available squad orders. They stay visible for four seconds after you let go.

| Action | Desktop / Chromebook | Phone |
| --- | --- | --- |
| Move | W / A / S / D | Drag on the left, or hold a destination for 0.35 seconds and release |
| Interact / confirm | F | Interact / tap |
| Skill keys 1–5 (Ranger exceptions below) | J / K / L / U / I | Lower skill bar |
| Skills 6–8 where available | Space / O / N | Lower skill bar |
| Charged skill | Click the upper row or hold the key at least 0.35 seconds and release | Tap the upper button. Preparation finishes automatically |
| Quick skill description | Hover and click the description for the Journal (X) | Hold for one second, then tap the description for the Journal |
| Change target | E | Target button |
| Recall companions | Backtick key (or Q with default bindings) | Recall button |
| Squad doctrine | Tab (when available) | Contextual Squad button |
| Companion Heal | H | Automatic |
| Map / talents / skill reference | Z or M / C / X | Adventure menu |
| Pause / help / back | P (or V) / G / Esc | Menu |

When two skills share a key and both are ready, tap for less than 0.30 seconds or hold for at least 0.35. Release in between and neither goes off. The charged skill still takes time to prepare, and a hit can interrupt it.

Hold **Target** for 0.55 seconds to lock the current target. **Recall** brings your companions back for five seconds of game time. Tap again to cancel it.

### If you play the Ranger

I’m trying out **five normal and five charged buttons**. Here’s the detail I’d want to know if I played with a keyboard. The two buttons in a column can use different keys.

| Column | Lower button | Upper button |
| --- | --- | --- |
| 1 | THREAD · J | HAWK · hold J |
| 2 | PIN · K | MASS · L |
| 3 | DECOY · U | VAULT · hold Space |
| 4 | REPEL · Space | SHRED · O |
| 5 | LEAD · N | COUNTER · hold N |

These are the default bindings once learned. When only one form on a shared key is learned, pressing the key uses it immediately. **I** has no manual Ranger action. The two rows work by direct click or tap. Once you learn Rally from Sela, tap Rally to use it or hold it for 0.35 seconds to Recall, even while Rally recovers. Tap again during Recall to cancel. The same gestures work with the Recall key. Field Treatment and Arrow Volley work automatically once learned. Train each skill separately up to level 6. Bow and armor upgrades include prepaid lessons. Visit the matching instructor to claim Heartseeker, Piercing Arrow and Arrow Rain.

## Saves, updates and diagnostics

**When you first open the v5 update, you’ll need to start a new adventure if you played an earlier format.** The game automatically removes those old campaigns, checkpoints and unlocks from this browser. Your settings and any v5 campaigns stay. You’ll still have any files you downloaded, but the game can’t import earlier formats.

If you decide to keep playing, **export a backup before clearing your browser data, reinstalling or changing devices**. Your game is saved locally. There’s no account to sign into on another computer to get your progress back.

- **Continue** resumes your adventure. In **Saved Games → Backups**, export the adventure you want to keep and store the JSON file outside the browser. When importing, check the preview before you replace your saved adventure.
- If the game offers a recovery checkpoint, review it before starting over. A local checkpoint can be lost along with the browser data. A playtest report is diagnostic information and can’t restore your save.
- An adventure uses the same save slot whether you activate Nightmare, Succession, both or neither. You can try **Developer Mode** from the main menu; it has its own save.
- Let the game load online once before playing offline. It checks for updates when you open it, switch back to it or return to the main menu. A confirmed update installs before play resumes. If installation fails, choose **Retry**. If the game cannot save your progress, it stays paused. Export your run before closing.
- Check **Help & Credits → About, version & credits → Installed version**. You can export a report from **Settings → Playtest tools**.

## Graphics and audio

The game uses PixiJS with a Canvas fallback. If you’re curious about the music, [you can listen to it here](https://joedoragon-glitch.github.io/azeroth-chronicles-prototype/tools/audio/index.html). Try the two arrangements for Millhaven. Ordinarily you’d have to wait for nightfall to hear the other one.

## Development

I’m working toward **v0.9.2**. What I want to establish is that you can start a game, leave it alone for a while, come back to it and actually finish it. There’s still work to do to verify that across the campaign and on different devices. You can follow [what’s working and what remains to be checked](docs/DEVELOPMENT_STATE.md).

The repository still bears an [earlier working name](docs/BRAND_IDENTITY.md). If you want to run it locally, this is the multi-file JavaScript / Canvas / Web Audio / PWA project, not a single-file prototype. Use Node.js 22.

```sh
npm ci --ignore-scripts
npm run dev
```

Open [desktop](http://127.0.0.1:8080/) or [phone](http://127.0.0.1:8080/phone.html) on the local server.

## Project documentation

| Need | Start here |
| --- | --- |
| Current release, workstreams and acceptance evidence | [Development state](docs/DEVELOPMENT_STATE.md) |
| Source modules and system ownership | [Architecture](docs/ARCHITECTURE.md) |
| Design decisions and approved behavior | [Gameplay decisions](docs/DECISIONS.md) |
| Development rules and release authorization | [Agent operating policy](AGENTS.md) |
| Divide work across ChatGPT Project chats and Work sessions | [Engineering workflow — cross-chat workstreams](docs/MECHANIC_DEVELOPMENT.md#cross-chat-workstreams-in-a-chatgpt-project) |
| Find the right guide or historical record, with a one-line explanation of each | [Annotated documentation directory](docs/DOCUMENTATION_INDEX.md) |
| Official title, report naming and planned repository/link migration | [Brand identity](docs/BRAND_IDENTITY.md) |
| Spanish player guide | [Guía del juego (Español)](GUIA_EN_ESPANOL.md) |
