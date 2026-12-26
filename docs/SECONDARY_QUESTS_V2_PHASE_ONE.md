# Secondary Quests 2.0 · Phase I design

**Draft for v0.9.2.** Based on main 429ddd3e179b269373b4bab955049ac536057f0a. Related to #1010 §5 and #937. This is proposed copy and behavior, with no runtime or canon changes. The owner approved the direction and delegated design. Individual passages, objectives and presentation choices await review as a whole. Implementation is a later decision. This draft does not supersede the live game, the editorial master or approved exact wording.

## What the adventurer collects

A person who reads just the board should come away knowing something worth remembering about each place. Imagine a picture on each card. Write about the detail in it that makes you look twice. The picture is a writing aid. Use the existing journal, type and artwork. No deck, new currency, collectible inventory, new art requirement or completion percentage.

* **Before completion** show the familiar title, one passage, a separate actionable objective, live count or destinations, existing reward and tracking. Keep current tutorial visibility and the Scornfang introduction. No acceptance or return trip. Credit legitimate discoveries made before opening the board.
* **Upon payment** the same entry appears in Completed with its passage and the earned reward. Read it in either language at any time through the journal, including after leaving the region. Show it as a record of the assignment, even after peace. Never imply an old save did a newly required task. See migration below.
* **At the place** Interact opens a short optional reading in the existing inspection or service menu. Give the curious player a second detail. No automatic window, reading requirement, XP, skill, token or forced dialogue. The reader may arrive first or return later. Let the surroundings tell the rest.
* **A quiet HUD.** Use the normal compact reward feedback once. Group simultaneous payments without losing the breakdown in Completed. Keep critical navigation, danger, rescues and progression visible. A discovery must never take over the top of the screen to narrate itself.

## Scope and precedents

[PR #2](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/2) introduced 30 regional quests. #5 made targets explicit. #8 deliberately favored quests. #25 moved supplies to four Treasuries. #41 replaced the Frontier escort with reconnaissance and retired the supplier. #168 made surveys flexible and reallocated rewards. #188 integrated the selective narration from #184. #361, #362 and #364 changed fortifications, guidance and recovery. #861 supplied regional context without changing the work. #977 and #978 separated Mira from the Treasury courtyard. The design keeps those distinctions. Do not revive the supplier, import old #538 or #566 patches, or confuse lost crowns, tribute and quest caches.

[Menus](../src/prototype/menus.js) gives 20 entries in questLore. Its actual filter yields **19 side quests and one Main Story finale**. Keep the ten specialist rescues and tutorial separate. Numbers below are zero-based persisted IDs, unlike the one-based Chronicle review. Titles identify the existing entries. Retain their localized display names. Each entry gives proposed board prose, objective and optional Interact prose in English and Spanish, then the exact completion rule and evidence. Use current localized map labels for names in objectives. No fictional letters, witnesses, shipments, dates or additional motives.

**Design choice.** Tie each generic patrol to a place by requiring one ordinary discovery alongside the original regional count. Either order counts. The player can fight naturally without shepherding enemies into a marked circle. Keep the four Treasury challenges. Give each survey one defining place and a choice of two others. Preserve useful distinctive objectives. No mandatory extra clicks. All rules below use existing regional discovery keys unless explicitly noted.
