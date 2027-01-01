# Secondary Quests 2.0 · Phases I and II

**Interim implementation for v0.9.2 · #1014.** Related to #1010 §5 and #937. All 19 secondary cards and the main fortress approach use the bilingual passages below. Greenwood includes the [wagon roster](GREENWOOD_COMPOUND_RELOCATION_20261221.md#merchant-wagon-roster--1014), skeleton artwork, orchard passage, road samples, merchant exchange and Borin’s optional reading. The integrated #1015 encounter shares the merchant exchange. The proposed general readings for refuges and suppliers remain deferred.

Regions 2–5 use the first pass for this milestone, with the two separately approved handwritten Marches notices. Keep the later alternatives in the [review notes](#marches-review-handoff) for future design work. No new AI, cache removal, additional quest, epilogue or canon decision.

## Quest board scope

All 19 local notices show the full passage, objective, progress and reward in **Side Quests / Misiones secundarias**. Reading or scrolling never accepts a quest. Selecting an available notice accepts and saves it immediately. Tap, click, Enter, Space and the configured Confirm / interact key all use the same action. The notice stays in place and shows a check mark with its active status or payment receipt. Select an active notice for map and tracking options. On a later visit paid notices appear under Completed quests. The featured First in Line notice follows the same acceptance rule. The board defaults to local notices. All side quests opens the campaign list and Back returns to local notices. The journal, campaign list and Barracks allow browsing. Tracking becomes available after acceptance. The 11 main objectives and the tutorial retain their automatic rules.

Eligible kills and surrenders, site visits, crossings, clearances and recovered supplies count before acceptance. A fully satisfied card pays once on acceptance. Otherwise completion and payment happen automatically in the field. No hand-in is required. Acceptance changes neither the Phase II allocations below nor combat rewards.

Earlier saves with automatically active notices keep their progress, completed rewards and peace closures. Unfinished notices become available for manual acceptance once. The saved `quests:manual-side` marker distinguishes subsequent saves so accepted quests remain active after reload. Peace can still close impossible combat objectives. A fulfilled kill count remains valid if only a visit or acceptance is pending.

## Interactive scenery

The Orchard Cellars use an open account book, a folded letter under the game table and fresh mortar on one pier. The Mill bridge display sits on a timber stand beside the crossing. Inspecting it opens Matched Stones without granting a bridge visit. Gardener Hamlet offers Rest and Read separately at the house. The gate still tells Dreadmaw’s part of the story.

The Fisher Camp rack has a mending net and cork floats. The Archive rack carries written pages. Burned Hamlet’s crates sit clear of the young trees. Ironroot caches 1 and 2 and Dark Crown cache 3 use the updated positions in [rules](../src/prototype/rules.js). Retain discovery indices, room state, recovery funds and existing reward amounts on reload.

## Greenwood tribute and scouting

#1014 moves 100 of Greenwood’s 800 crowns from tribute to quests. Fresh games offer 260 quest crowns and 540 outdoor tribute crowns. First in Line pays for the guarded recovery. The two indoor supply caches advance the objective only. No new Treasury tribute, combat change or XP change.

| Quest | Previous crowns | Current crowns |
| --- | ---: | ---: |
| A Teacher Taken | 45 | 50 |
| For the Satisfaction of It | 25 | 25 |
| First in Line | 35 | 100 |
| An Unfinished Retreat | 45 | 50 |
| A New Pair of Eyes | 0 | 10 |
| A Winter Residence | 10 | 25 |

The orchard, Goblin camp, pond and bridge now hold 90, 200, 140 and 110 respectively. On reload, only a complete untouched set of the four previous amounts (170, 180, 150, 140) with no recorded gathering changes to the new values. Partly harvested sets keep their balances and cargo. Paid quests stay paid and unpaid quests use the new awards. Campaigns spanning the change can therefore finish above or below 800.

The orchard chest now sits beside the workers’ equipment at (1280, 2545), and the toll chest at (1510, 1060) is on the west approach to Mill bridge. The Goblin camp and mill platform keep their locations. The merchant’s stones and the toll reserve are distinct.

After Expedition 2, choose Operations → Gather resources at a completed Basic or Full Barracks. Send idle gatherers to search Mill pond or Mill bridge. The order sets a waypoint. As in Ironroot, the first searching companion within 48 world units with line of sight reveals the source and gathering continues. Revealing the chest awards no crowns. Deliver the cargo to receive payment. Town Supplies still takes cargo and can dispatch gatherers to known sources. Full Barracks expeditions from later regions still recover eligible leftovers, including undiscovered tribute, from this same pool.

Placement revision 2 retains source IDs, depletion and previous discoveries. Obsolete journeys to moved sources are discarded. Unfinished scouting orders and the active waypoint survive a normal save and reload. The save writer now serializes the list of unresolved migration IDs as a list. Older geometry fixtures exercise map migration within the existing save pipeline, without changing accepted import formats.

## Flooded Marches tribute and scouting

#1014 retains 380 quest crowns and 640 outdoor tribute crowns. Combat, XP, the three indoor supply objectives and first-clear awards are unchanged.

| Quest | Previous crowns | Current crowns |
| --- | ---: | ---: |
| The Island Prisoner | 100 | 100 |
| Unsafe Crossings | 65 | 50 |
| Records at Risk | 110 | 55 |
| Hidden Provisions | 80 | 120 |
| Shadows After Sundown | 0 | 30 |
| Beyond the Main Road | 25 | 25 |

| Site | Previous crowns | Current crowns | Access |
| --- | ---: | ---: | --- |
| Stranded supply wagon | 200 | 180 | Visible beside the wagon at (1160, 2270) |
| Lake causeway | 150 | 100 | Visible on the south bank at (880, 2240) |
| Mire nesting bank | 160 | 200 | Search by the nests at (1810, 1530). Keep the historical watchhouse-cache ID |
| Lantern Shore | 130 | 160 | Search inside Lantern Shore at (2260, 3030) |

After Expedition 2, select either hidden destination at a completed Basic or Full Barracks. The first searching companion within 48 units and in sight reveals the reserve, then gathers it. Town Supplies handles known sources and deliveries. No night requirement for the search. The Wraith quest and ferry restrictions remain separate.

Existing saves keep discoveries, cargo, paid quests and partial balances. An untouched set of all four former amounts adopts the new distribution. Unpaid quests use the new amounts, so totals can differ across versions. The wetland revision anchors all four sources to their landmarks and clears obsolete travel paths without cancelling work. A saved search keeps its target and resumes after reload.

## Ironroot crowns

#1014 retains 700 quest crowns and 640 outdoor tribute crowns. The guarded Treasury recovery pays the largest quest award. The Colossus encounter and Mine clearance already pay separately. No change to XP, combat, first-clear rewards, chest locations or scouting.

| Quest | Previous crowns | Current crowns |
| --- | ---: | ---: |
| The Tyrant's Grip | 180 | 180 |
| Ore Workers at Risk | 120 | 90 |
| An Unwilling Hand | 220 | 110 |
| The Master's Reserve | 140 | 230 |
| Whose Mountain? | 20 | 55 |
| Follow the Crowns | 20 | 35 |

| Hidden reserve | Previous crowns | Current crowns |
| --- | ---: | ---: |
| Stonecross ore vein | 220 | 220 |
| Northern stone bridge | 160 | 110 |
| Timber haul crossing | 130 | 90 |
| Old Signal Keep | 130 | 220 |

The two bridge reductions fund the longer, wolf-guarded trip to Old Signal Keep. Untouched sets adopt the new amounts. Partly gathered sets retain their balances. Older layouts use the original capacities to recognize previous harvesting without exposing untouched reserves. Paid quests stay paid and new awards apply to unfinished quests, so totals may differ for campaigns spanning the change.

## Ashen Frontier and Dark Crown crowns

These are initial allocations for playtesting. Revisit costs, danger and time spent on each route during the later regional gameplay pass. No changes to combat, XP, Treasury contents, encounter difficulty or story requirements.

| Ashen Frontier quest | Previous | Current |
| --- | ---: | ---: |
| Captive at the Front | 300 | 350 |
| An Army Needs Supplies | 250 | 150 |
| Wings of War | 400 | 290 |
| Roads Still Contested | 200 | 245 |
| Rebuilding Under Guard | 50 | 120 |
| A Different Kind of Flight | 0 | 45 |
| **Total** | **1200** | **1200** |

The supply route overlaps the checkpoint. The crossing patrol requires eight fights. The Bastion already pays the Dragon encounter and a first clear. The passenger landing is a single visit.

| Dark Crown quest | Previous | Current |
| --- | ---: | ---: |
| The Last Lesson | 600 | 360 |
| Hostile Ground | 300 | 300 |
| A Smith in Chains | 650 | 500 |
| Dreadmaw's Duty | 250 | 550 |
| The Machinery of Rule | 60 | 130 |
| Ready for the Dark Lord | 40 | 60 |
| **Total** | **1900** | **1900** |

Veyra and Citadel clearance already pay separately. Cindermaw’s compound still requires guard clearance. Dreadmaw’s guarded three-cache recovery earns the largest quest payment. Both rescues pay before the gate.

| Outdoor source | Previous | Current | Placement |
| --- | ---: | ---: | --- |
| Supply convoy | 220 | 140 | Beside the wagons at (1010, 650) |
| Guarded ravine bridge | 150 | 200 | Inside the stockade by the rack at (1770, 500) |
| Burned forest crossing | 150 | 130 | Search the western approach at (1280, 2240) |
| Ravine overlook | 120 | 170 | Search beside the tent, unchanged |
| Siege camp | 220 | 230 | Unchanged among the Ash beasts |
| Crystal Deposit | 180 | 110 | Unchanged at the deposit |
| Crown field barracks | 140 | 200 | Search inside the compound at (3180, 1370) |
| Southern stone crossing | 100 | 100 | Search beside the bridge at (1490, 2440) |

Each region retains 640 outdoor crowns. Both follow the Marches search and save rules above. The initial budget for quests plus tribute is 1,840 in the Frontier and 2,540 in Dark Crown. Repeated loads preserve partial balances and paid quests. An existing campaign can span both sets of payouts.

## Phase II allocation

Greenwood uses Joel’s approved amounts. The remaining regions are a first balance pass based on required encounters, access conditions and overlap with the main route. Timed victories and device playtesting remain outstanding.

| Region | Main story XP | Secondary XP | Total XP | Crowns |
| --- | ---: | ---: | ---: | ---: |
| Greenwood | 300 | 300 | 600 | 260 |
| Flooded Marches | 620 | 580 | 1200 | 380 |
| Ironroot Highlands | 960 | 840 | 1800 | 700 |
| Ashen Frontier | 1500 | 900 | 2400 | 1200 |
| Dark Crown | 1945 | 1055 | 3000 | 1900 |
| Total | 5325 | 3675 | 9000 | 4440 |

The main quest pays once at rescue. Boss combat XP stays separate and subject to the existing level gap. The fortress gate is its own final objective. Paid saves keep their XP. Any unpaid quest uses the current table on completion, so campaigns spanning the update may earn a different total. No back pay or clawback.

| ID | Quest | Previous XP | New XP |
| ---: | --- | ---: | ---: |
| 0 | A Teacher Taken | 50 | 170 |
| 1 | For the Satisfaction of It | 88 | 75 |
| 2 | First in Line | 100 | 120 |
| 3 | An Unfinished Retreat | 137 | 130 |
| 4 | A New Pair of Eyes | 50 | 40 |
| 5 | A Winter Residence | 175 | 65 |
| 6 | The Island Prisoner | 225 | 290 |
| 7 | Unsafe Crossings | 175 | 150 |
| 8 | Records at Risk | 300 | 330 |
| 9 | Hidden Provisions | 175 | 215 |
| 10 | Shadows After Sundown | 150 | 125 |
| 11 | Beyond the Main Road | 175 | 90 |
| 12 | The Tyrant's Grip | 350 | 460 |
| 13 | Ore Workers at Risk | 350 | 230 |
| 14 | An Unwilling Hand | 475 | 500 |
| 15 | The Master's Reserve | 225 | 350 |
| 16 | Whose Mountain? | 250 | 150 |
| 17 | Follow the Crowns | 150 | 110 |
| 18 | Captive at the Front | 475 | 700 |
| 19 | An Army Needs Supplies | 450 | 250 |
| 20 | Wings of War | 625 | 800 |
| 21 | Roads Still Contested | 400 | 350 |
| 22 | Rebuilding Under Guard | 300 | 200 |
| 23 | A Different Kind of Flight | 150 | 100 |
| 24 | The Last Lesson | 825 | 925 |
| 25 | Hostile Ground | 475 | 400 |
| 26 | A Smith in Chains | 825 | 900 |
| 27 | Dreadmaw's Duty | 400 | 475 |
| 28 | The Machinery of Rule | 250 | 180 |
| 29 | Ready for the Dark Lord | 225 | 120 |

### Regional decisions

* **Greenwood.** Five ordinary level-one kills plus the patrol give 120 XP. The bridge and wagon add 40. A level-two Thornfang victory adds 30 combat XP and Mira’s rescue adds 170 quest XP, reaching 360. The estate tour no longer outweighs either rescue.
* **Flooded Marches.** Mirejaw’s compound and the Keeper’s Archive carry the largest awards. Direjaw and the three guarded caches now pay more than six Reed Beasts. Lantern Shore retains a premium over the survey for its night restriction and two Wraiths.
* **Ironroot.** Seven outdoor enemies plus a crossing previously paid as much as rescuing Orin. Shift that weight toward the compound, the Colossus and Crag Tyrant’s guards. Keep the two-stop ore route below the three-site survey.
* **Ashen Frontier.** No Treasury recovery here. Visiting the convoy, bridge and checkpoint can overlap the Warlord route. It now pays less than the eight-enemy patrol. Abyss Bastion and Lyss’s rescue take most of the difference. The passenger landing is one stop.
* **Dark Crown.** Keep the two rescues close given Cindermaw’s compound and Veyra’s Citadel. Dreadmaw’s guarded Treasury outranks the patrol. Both rescue objectives already pay before the gate award, so the gate pays the smallest amount.

## Phase II baseline

The figures below are the nominal rewards in questDefs before redistribution. IDs are the suffixes of persisted quest keys. Each pair gives XP / crowns.

| Region | Secondary quests in board order | Secondary subtotal | All regional quests |
| --- | --- | --- | --- |
| Greenwood | 1 (88 / 25), 2 (100 / 35), 4 (50 / 0), 5 (175 / 10) | 413 / 70 | 600 / 160 |
| Flooded Marches | 7 (175 / 65), 9 (175 / 80), 10 (150 / 0), 11 (175 / 25) | 675 / 170 | 1200 / 380 |
| Ironroot Highlands | 13 (350 / 120), 15 (225 / 140), 16 (250 / 20), 17 (150 / 20) | 975 / 300 | 1800 / 700 |
| Ashen Frontier | 19 (450 / 250), 21 (400 / 200), 22 (300 / 50), 23 (150 / 0) | 1300 / 500 | 2400 / 1200 |
| Dark Crown | 25 (475 / 300), 27 (400 / 250), 28 (250 / 60) | 1125 / 610 | 3000 / 1900 |
| Total | 19 secondary, 11 main | 4488 / 1650 | 9000 / 4340 |

## What the adventurer collects

A person who reads just the board should come away knowing something worth remembering about each place. Imagine a picture on each card. Write about the detail in it that makes you look twice. The picture is a writing aid. Use the existing journal, type and artwork. No deck, new currency, collectible inventory, new art requirement or completion percentage.

* **Before completion** show the familiar title, one passage, a separate actionable objective, live count or destinations, existing reward and tracking. Keep current tutorial visibility and the Scornfang introduction. Require acceptance at the local board for secondary quests. Credit earlier discoveries and pay automatically without a return trip.
* **Upon payment** the same entry appears in Completed with its passage and the earned reward. Read it in either language at any time through the journal, including after leaving the region. Show it as a record of the assignment, even after peace. Never imply an old save did a newly required task. See migration below.
* **At the place** Interact opens a short optional reading in the existing inspection or service menu. Give the curious player a second detail. No automatic window, reading requirement, XP, skill, token or forced dialogue. The reader may arrive first or return later. Let the surroundings tell the rest.
* **A quiet HUD.** Use the normal compact reward feedback once. Group simultaneous payments without losing the breakdown in Completed. Keep critical navigation, danger, rescues and progression visible. A discovery must never take over the top of the screen to narrate itself.

## Scope and precedents

[PR #2](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/2) introduced 30 regional quests. #5 made targets explicit. #8 deliberately favored quests. #25 moved supplies to four Treasuries. #41 replaced the Frontier escort with reconnaissance and retired the supplier. #168 made surveys flexible and reallocated rewards. #188 integrated the selective narration from #184. #361, #362 and #364 changed fortifications, guidance and recovery. #861 supplied regional context without changing the work. #977 and #978 separated Mira from the Treasury courtyard. The design keeps those distinctions. Do not revive the supplier, import old #538 or #566 patches, or confuse lost crowns, tribute and quest caches.

[Menus](../src/prototype/menus.js) and the regional cards cover 20 entries. Its actual filter yields **19 side quests and one Main Story finale**. Keep the ten specialist rescues and tutorial separate. Numbers below are zero-based persisted IDs, unlike the one-based Chronicle review. Each entry gives board prose, objective and optional Interact prose in English and Spanish, then the exact completion rule and evidence. Use current localized map labels for names in objectives. No fictional letters, witnesses, shipments, dates or additional motives.

**Owner direction · 26 December.** Start with what the passage reveals, then derive both titles. Treat the original names as lookup aids only. Locals who benefit from the Crown’s arrangements can still enjoy hearing that somebody gave its people a beating. The Crown finds constant suppression more trouble than it is worth. Do not present these notices as official assignments, make every resident agree, or infer a crime from a combat target. Apply this principle to the other regional defeat notices when reviewed, except the forged pair below. The remaining regions are first drafts, including their titles. No post-completion epilogues in v0.9.2. Keep the original passage readable in Completed.

## Greenwood Vale · What it costs to spend the winter here

Implemented in #1014. The shared thread is a winter residence that has already changed what people earn, what they can afford and how they spend their mornings. The market agreement and the Crown’s response to notices come from Joel’s new direction. The unnamed first-person notices are local voices, not additional named characters or historical documents.

### quest-1 · For the Satisfaction of It / Por darnos el gusto

**EN** Scornfang brought the goblins to move what was in the old Crypt. The Lifebinder brought his skeletons to help turn it into a house. I’ll admit I’ve made a good living since the work started. I’d still pay to see somebody give a few of them a good beating.

**ES** Scornfang trajo a los goblins para sacar lo que había en la vieja Cripta. El Lifebinder trajo a sus esqueletos para ayudar a convertirla en una casa. A mí, desde que empezó la obra, me ha ido bastante bien. De todas maneras, yo pago por ver que les den una buena zurra a unos cuantos.

**Goal** Defeat 5 outdoor enemies in Greenwood. / Derrota a 5 enemigos en el exterior de Greenwood.

**Interact · Millhaven board, optional margin note** Take this notice down and we’ll hand out copies all over Greenwood. Imagine what it would cost the Crown to keep a man at every board. And what would they do about the leaflets? / Si quitan el anuncio, repartimos copias por todo Greenwood. Imagínate lo que le costaría a la Corona poner un hombre en cada tablón. ¿Y qué hacen con las hojas sueltas?

**Interact · Goblin camp** The goblins came here for a paying job. Their families settled in the old fruit cellars, right next to the place they were going to work. / Los goblins vinieron a trabajar por un sueldo. Sus familias se instalaron en las antiguas bodegas de los huertos, al lado mismo de donde iban a trabajar.

Keep the live regional five-count, including existing credit rules. No pond, road, specific species, site visit or reading. The writer’s preference does not narrow eligibility. No cart attacks. The margin note illustrates the owner’s example of evasion. No new guard, resistance organization or leaflet system. Reuse L01’s location, retain its earned journal access. Sources #232 WB-C05B, #233 WB-C03 and #237. The skeletons arrived with the Lifebinder, not from these graves.

### quest-2 · First in Line / Los primeros de la cola

**EN** We tried getting up earlier than the goblins. That was before we found out they were paying the skeletons to do their shopping. What time do you suggest we get up to beat somebody who doesn’t go to bed?

**ES** Probamos levantarnos antes que los goblins. Eso fue antes de enterarnos de que les pagaban a los esqueletos para que les hicieran los mandados. ¿A qué hora se supone que uno tiene que levantarse para ganarle a alguien que no se acuesta?

**Goal** Clear Scornfang’s Treasury courtyard and interior guards. Recover both caches for distribution in Millhaven. / Despeja el patio y el interior del Tesoro de Scornfang. Recupera los dos alijos para repartir las provisiones en Millhaven.

**Interact · Millhaven supplies counter** By the time the market opens, the skeletons are already there. The goblins get first pick at the best prices. Those of us who come later pay more for what’s left. / Cuando abre el mercado ya los esqueletos están ahí. Los goblins se llevan lo mejor al mejor precio. Los que llegamos después pagamos más por lo que queda.

**Interact · Treasury entrance** The Crown sends Scornfang the money to pay his crews. That money comes from outside Greenwood. Our groceries and theirs come from the same market. / La Corona le manda a Scornfang el dinero para pagarles a sus cuadrillas. Ese dinero viene de fuera de Greenwood. La comida de ellos y la nuestra sale del mismo mercado.

Keep field-thorn courtyard clearance, interior guard checks, both quest caches and peace exceptions from #978. Distribution is the purpose of recovery, with no added delivery, return trip or claimed outcome. Remove legacy stolen/seized descriptions from this quest’s surfaces and translations. The goods were bought. Keep death-loss recovery and tribute independent.

### quest-4 · A New Pair of Eyes / Un par de ojos nuevos

**EN** When I do my shopping in Millhaven, I’m lucky if I come home with any change. A skeleton does the goblins’ shopping and comes home with a new pair of eyes. I wonder if the goblins need anybody else.

**ES** Cuando hago los mandados en Millhaven, con suerte me sobra algún menudo. Un esqueleto les hace los mandados a los goblins y vuelve con un par de ojos nuevos. Voy a ver si los goblins necesitan a alguien más.

**Goal** Visit Mill bridge and the merchant wagon to the Flooded Marches. / Visita el puente del molino y la carreta de mercaderes que va a Flooded Marches.

**Interact · Mill bridge · Matched stones / Piedras a juego**

**EN** Two red stones, two green ones. I thought they were for earrings. Then I tried to remember the last time I’d seen a skeleton with ears.

**ES** Dos piedras rojas y dos verdes. Pensé que eran para hacer aretes. Después me puse a pensar cuándo fue la última vez que vi a un esqueleto con orejas.

**On the road** The bridge approach shows the two pairs beside small samples of polished metal. Keep the crossing clear. The plated workers near the wagon wear the answer, green on the swordsman and red on the archer. Their pay for building the winter residence and the extra money from the goblins now support a luxury trade in a farming town. Let the player see it without a banner, combat trigger or new shop. Keep the board and bridge intelligible even if the workers have already been cleared. Preserve the roadkeeper’s account and the toll chest.

**Interact · merchant wagon · Why stop so far from Millhaven? / ¿Y por qué paran tan lejos de Millhaven?**

The merchant’s bilingual action from **#1015** is included here. The skeletons are the best customers, so the wagon stops here first. The Lifebuilder asks the merchant to wait until the boys finish their shift before showing them the stones. End with “They get distracted.” / “Que se distraen.” Do not imply that he reserves first pick for himself. Do not copy it onto the board or duplicate it. The Keeper’s malachite anecdote stays in the archive. The colour of an eye does not identify the stone.

**Interact · wagon baggage · Fine cloth / Tela fina**

**EN** If you’re going to Reedport, ask how to get to Lantern Shore. The Lantern Wraiths can tell you when the next shipment of imported robes is due. If you want one, I’d get there before they do.

**ES** Si vas a Reedport, pregunta cómo llegar a Lantern Shore. Los Lantern Wraiths te saben decir cuándo llega el próximo cargamento de túnicas importadas. Si quieres una, más vale que llegues antes que ellos.

**Travel and credit.** In #1015 the merchant’s conversation and optional cloth reading remain available while the captain blocks departure. Once he surrenders, show travel first with C05’s route and fare, followed by both readings. A roll of cloth in the baggage and the bridge samples are visible on the route. No new merchant, cargo manifest or simulated shopping. Keep both discoveries (bridge-north and port) in either order, including prior visits. Pay once under existing rules. No reading, fee, boarding, escort, shift timer or victory required. No changes to the tutorial, XP or route. The captain handles surrender and specialist information in his own conversation. Never require his presence, reveal his offer here or replace his dialogue.

**Design checks.** Try the wagon first, the bridge first, a return with both sites known and a visit after the captain has left combat. Check both languages, travel priority and one payout. The quest works before surrender. Keep its single exchange independent of the captain’s presence. Sources include #233 WB-C03, #235, C05 and [the Lifebuilder workstream in #1015](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1015).

### quest-5 · A Winter Residence / Una residencia de invierno

**EN** The people of Greenwood went to Dreadmaw because nobody wanted to eat the fruit from the old orchard anymore. They got a new orchard. How the Dark Lord ended up with a winter residence out of the whole affair takes a little longer to explain.

**ES** La gente de Greenwood acudió a Dreadmaw porque ya nadie quería comerse la fruta de los viejos huertos. Consiguieron que les hicieran uno nuevo. Cómo fue que de todo ese asunto salió una residencia de invierno para el Dark Lord ya lleva un poco más de explicación.

**Goal** Visit Gardener Hamlet, the southern footbridge, Thornfang’s Homestead, the estate gardens and the Forest Crypt entrance. / Visita Gardener Hamlet, el puente peatonal del sur, la casa de Thornfang, los jardines de la residencia y la entrada de la Cripta del Bosque.

**Interact · Gardener’s House / Casa del jardinero** · Choose Read at the house, including during the rest cooldown. Rest remains the first action. The roadside light has no reading.

There used to be a graveyard where you see the gardens now. Scornfang and his goblins took care of the dead, which, as you probably know by now, is what they do for a living. The Lifebuilder and his boys did most of the heavy work.

Thornfang was asked to make a survey of the plants native to Greenwood. The Dark Lord himself went through the list and picked the ones he wanted in his garden.

You’d be surprised how often I have to explain to visitors that I had very little to do with the selection.

Donde ves ahora los jardines había un cementerio. Scornfang y sus goblins se ocuparon de los muertos que, como ya debes saber a estas alturas, es a lo que se dedican. El Lifebuilder y sus muchachos hicieron la mayor parte del trabajo pesado.

A Thornfang le encargaron hacer un inventario de las plantas autóctonas de Greenwood. El propio Dark Lord revisó la lista y escogió las que quería en su jardín.

Te sorprendería la cantidad de veces que he tenido que explicarles a los visitantes que yo tuve muy poco que ver con la selección.

**Interact · southern footbridge** There was the smell, of course. And the bats. Try convincing somebody the fruit is perfectly good after you’ve told them where you kept them. / Entre el mal olor y los murciélagos, imagínate. Ahora ve y convence a alguien de que se coma la fruta después de explicarle dónde la guardabas.

**Interact · Thornfang’s Homestead** A scout’s badge, a whistle and scratches on the rail just about level with a hound’s teeth. Thornfang was a Crown scout before he took charge of security at the winter residence. / Una insignia de explorador, un silbato y unos arañazos en la baranda, a la altura de los dientes de un perro. Thornfang fue explorador de la Corona antes de ocuparse de la seguridad de la residencia.

**Interact · estate gardens** Dreadmaw arranged relief for the growers and helped establish the new orchard. He also suggested to the Dark Lord that he might like to spend the winter here. The rest of the project was the Dark Lord’s own idea. / Dreadmaw consiguió ayuda para los agricultores y contribuyó a que se hiciera el nuevo huerto. También le sugirió al Dark Lord que quizás le gustaría pasar el invierno aquí. El resto del proyecto se le ocurrió al propio Dark Lord.

**Interact · Forest Crypt exterior** The Lifebinder is adapting the underground rooms while construction continues above them. Before the Dark Lord could have guests, somebody had to move the people already buried here. That was part of Scornfang’s job as Superintendent of Reclamation. / El Lifebinder está adaptando las salas subterráneas mientras la obra continúa en la superficie. Antes de que el Dark Lord pudiera recibir visitas había que trasladar a los que ya estaban enterrados aquí. Esa era una de las responsabilidades de Scornfang, el encargado de recuperar y conservar lo que había en la Cripta.

Five distinct outdoor arrivals in any order. New campaigns use the greenwood:estate-survey-v2 discovery flag. Prior campaigns retain their three-site rule and previous credit. Use the hamlet frontage, narrow bridge, public homestead approach, garden gate and Crypt exterior. No required reading, dungeon entry, clearance, cellar shortcut, camp, depot or boss fight.

Sources #232 WB-C05B, #237, #942 and [#978 geography](GREENWOOD_COMPOUND_RELOCATION_20261221.md). No confirmed contamination or new burial origin for the skeletons. The historical breach is independent of access. The #942 orchard shortcut is optional and independent of the Codex tutorial.

## Flooded Marches · What the road misses

Regional 2 and 4 use the first drafts below as the interim implementation. Read the [Marches review handoff](#marches-review-handoff) before resuming either.

### quest-7 · Unsafe Crossings / Cruces peligrosos

**EN** Help make the marshes safer for everyone.

**ES** Ayuda a que las marismas sean más seguras para todos.

**Goal** Defeat 6 Reed Beasts outdoors in the Flooded Marches. / Derrota a 6 Reed Beasts al aire libre en las Marismas.

**Interact · Fisher Camp fish rack · Two crocodiles / Dos cocodrilos**

**EN** Something was eating the Reed Beasts’ eggs and their young. You should have heard what they had to say about Mirejaw and Direjaw. What good were two grown crocodiles if they couldn’t take care of a problem like that?

Well, they did.

**ES** Algo se estaba comiendo los huevos y las crías de los Reed Beasts. Había que oírlos hablar de Mirejaw y Direjaw. ¿Para qué servían dos cocodrilos tan grandes si no podían resolver un problema como ese?

Bueno, lo resolvieron.

**Interact · Drowned Watchhouse entrance · Above the waterline / Hasta donde sube el agua**

**EN** Just above the waterline, between the fish racks and the piles of shells, you can count the nests. If you want to count the eggs, you’ll have to take that up with the parents.

**ES** Un poco más arriba de donde llega el agua, entre los secaderos de pescado y los montones de conchas, puedes contar los nidos. Si quieres contar los huevos, eso ya tienes que discutirlo con los padres.

**Placement.** At Fisher Camp use the existing fish rack by district and structure, as the coastal revision relocates the scenery. At the outdoor watch entrance offer the reading after the entry action. Describe the interior without requiring entry or suggesting the indoor defenders count. Keep the existing watchhouse interior account and leave the nesting bank to quest-11. Keep fish and paper as causeway context only. Remove the causeway’s blanket claim that the Wraiths take care with their lamps when integrating both languages.

**Internal direction for 7 and 10.** #235 WB-C02-S1 and #937, 15 December. Both deliberately conventional notices are forgeries written by surviving snakes using their tails dipped in ink. Removing adult defenders exposes offspring and eggs. Removing lights helps the snakes at night. No authorship or motive in player text, metadata, accessibility labels or art. Flood cause unknown. Future boss deferred independently. Apply legible connected handwriting to both complete posted entries only, including titles, details and objectives in EN/ES. Keep standard controls and other entries unchanged. Active listings and detail views use MarchHand, an embedded OFL Latin subset of Lobster Two Italic. Completed entries use normal journal type. EN desktop and ES phone-sized Chromium checks with networking disabled after load showed the two entries and standard controls separately. Physical phone acceptance remains open.

No mandatory causeway. Preserve paid history and existing incomplete counts. For new rules use the actual Reed Beast species in both defeat and surrender credit wherever otherwise eligible, tracking and map navigation. Exclude guards, summons and wrong regions. Test all counts 0–5, save restore and no repeat payout. Keep the optional reading away from the posting.

### quest-9 · Hidden Provisions

**EN** Mirejaw has provisions at the landing. The fishermen would like to take some home. They’ll have to get past Direjaw and his guards.

**ES** Mirejaw tiene provisiones en el embarcadero. Los pescadores quisieran llevarse unas cuantas para sus casas. Primero hay que pasar por donde están Direjaw y sus guardias.

**Goal** Clear the guards and recover 3 caches from Mirejaw’s Treasury. / Elimina a los guardias y recupera 3 alijos del Tesoro de Mirejaw.

**Interact · Treasury entrance** Mirejaw knows channels that don’t appear on the Keeper’s maps. You can see why a boat would be of little help if you didn’t know where to take it. / Mirejaw conoce canales que ni siquiera aparecen en los mapas del Guardián del Archivo. De poco te sirve un bote si no sabes por dónde meterlo.

Keep three bundles. Use questLore and the Keeper’s Mirejaw entry. No invented seizure, ownership verdict or new boat route.

### quest-10 · Shadows After Sundown / Sombras después del anochecer

**EN** Help keep Lantern Shore safe after dark.

**ES** Ayuda a mantener la seguridad en Lantern Shore por la noche.

**Goal** Visit Lantern Shore at night and defeat 2 Lantern Wraiths in the Marches. / Visita Lantern Shore de noche y derrota a 2 Lantern Wraiths en las Marismas.

**Interact · Lantern Shore · Imported robes / Túnicas importadas**

**EN** If you’re going to sell a Lantern Wraith an imported robe, you’d better know how much it costs where they make it. He does. What did you think he was studying at the Archive?

**ES** Si vas a venderle una túnica importada a un Lantern Wraith, más vale que sepas cuánto cuesta en el país de origen. Él lo sabe. ¿Qué tú creías que estaba estudiando en el Archivo?

**Interact · ferry landing · The other way / En sentido contrario**

**EN** The Lantern Wraiths came the other way, from Ironroot. Between the mines and the mint they couldn’t stand it there anymore. You still want to go?

**ES** Los Lantern Wraiths hicieron el viaje al revés. Vinieron de Ironroot. Entre las minas y la casa de la moneda ya no había quien aguantara aquello. ¿Tú todavía quieres ir?

**Interact · Sunken Archive drying rack · A little farther away / Un poquito más lejos**

**EN** The Keeper is delighted to have the Lantern Wraiths help him with his records. He’d be even happier if they kept their lanterns a little farther from the paper. It took long enough to get it dry.

**ES** Al Guardián le encanta que los Lantern Wraiths lo ayuden con los registros. Eso sí, que aparten un poquito el farol de la hoja. Con el trabajo que ha costado secarla.

**Placement for review.** Put the first reading on night-site, the second at the Marches departure in the ferry menu below travel or the current blockade, and the third at the exterior archive-relief drying rack identified by district and structure. Offer the ferry line only while considering the Ironroot crossing, before paying. Keep the fare, time and departure conditions visible. At night-site show only outstanding steps in place of the static instruction to repeat the entire assignment. Retain K06 for the full migration, friendships and Archive account. No attributed NPC dialogue, new shop, transaction or incident. The examples dramatize WB-C03, without establishing a course of study or a damaged book.

**Common delivery · implemented in #1014.** All five readings are optional, repeatable in either language by day or night, including before the board and after payment. Neither discovery nor a reading grants a kill, starts a dialogue automatically or requires a living enemy. Use existing Interact with service, danger and entrance actions first. No new banner or marker. Check on foot that reading by daylight never awards nighttime arrival. Check the ferry before and after clearance, payment with Wraiths still present, and return after travel. Verify independent discovery order, readable short screens, localized Back and no duplicate story when a site is discovered. Sources [#235 WB-C01, WB-C02-S1 and WB-C03](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/235), [#232](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/232), I02, K06 and C11.

Keep night-site at night and existing two Wraith credits, in either order. No same-night limit. Keep the actual nighttime ferry blockade and its current clearance instruction on the ferry, independent of the quest. Never attribute the flood to them. Canon lock 15D, C11 and Keeper records.

### quest-11 · Beyond the Main Road

**EN** How far does Mirejaw’s territory extend? Ask the fishermen of Reedport and Fisher Camp where they fish. They fish outside it.

**ES** ¿Hasta dónde llegan los dominios de Mirejaw? Pregúntales a los pescadores de Reedport y de Fisher Camp dónde pescan. Pescan fuera de sus dominios.

**Goal** Find the nesting bank and two other marked sites in the Marches. / Localiza la orilla donde anidan las criaturas y otros dos lugares señalados de las Marismas.

**Interact · nesting bank** Follow the tracks back from the water. See the hollows in the mud? This is where they come to eat and rest. / Sigue las huellas desde la orilla. ¿Ves los revolcaderos en el fango? Aquí vienen a comer y a descansar.

Survey mire-nests + any two of wagon, bridge-lake, watch, port. L02 and Keeper’s Mirejaw record. The question concerns local territory, without granting a settlement political independence.

## Marches review handoff

**26 December 2026 · paused by Joel after brainstorming.** In #1014 at 2fdcba3a the two approved handwritten quests (regional 1 and 3, persisted quest-7 and quest-10) are implemented. Preserve them. There is **no decision** on replacements for regional 2 and 4, removing Treasury caches, changing the garrison, adding a quest or establishing new lore. No release assignment. The interim implementation supersedes the earlier review order. Return here when the owner wants to revisit the Marches.

### What prompted the pause

The interim pass keeps three guarded caches for quest-9. Fresh campaigns require the nesting bank plus two other sites for quest-11. Earlier saves retain any three. Joel objected to repeating Greenwood’s objectives under different names. Let the region and the main adventure determine the action. Neither four side quests per region nor a cache recovery in every Treasury is a creative requirement. Changing the number of quests or the reward distribution would still need a separate decision. The earlier idea of varying the counts by region was a suggestion.

**Rejected directions.** Do not bring back *The Keeper’s Maps / Los mapas del Guardián* as the plan. Comparing a map at the Archive with uncharted shallow channels took the player away from the adventure. Its unused pitch was “The Keeper has drawn several maps of the Marches. Mirejaw knows his way around all of them. He also knows his way around several places the Keeper forgot to draw.” / “El Guardián ha dibujado varios mapas de las Marismas. Mirejaw sabe orientarse en todos. También en varios lugares que al Guardián se le olvidó dibujar.” *Gone Fishing / Se fue de pesca*, a possible fifth errand about the Keeper’s hobby and the fishing villages, was filler. No fifth slot requested.

### What the sources support

* The Keeper’s K01 and regional testimony place Reedport and Fisher Camp’s fisheries outside Mirejaw’s territory. Mirejaw knows channels absent from the Keeper’s maps. The existing quest says crews want provisions at the landing. The Spanish wording implies recovery more strongly than the English. Ownership, theft, taxes, extortion, quotas and a political settlement are unestablished. The Treasury has nets, fish racks, shells, mud beds and a pool. It is distinct from the Archive relief operation.
* Mirejaw, a wetland hydrologist, holds Sela. Her existing [first conversation](../src/prototype/menus.js) describes teaching Mirelings whose instinct is to bite. Direjaw is his Treasury captain, a geotechnical engineer responsible for guards and supplies. Both addressed the Reed Beasts’ complaints about predation. Both suspect deliberate interference with the Archive and help prevent further damage. Neither knows what caused the flood. See [#290](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/290), [#232](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/232) and [#235](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/235).
* The Keeper’s earlier drowning is separate. Snake involvement, any underground water mechanism, secret encounter and evidence connecting these events remain undecided. Preserve the concealed authorship of the notices. No hints on the shelf without specific author approval.

### Regional 2 · quest-9 · A Good Instructor / Una buena instructora

**Unapproved pitch.** Face Direjaw and the garrison Sela trained. Replace the collection step with a fight in which the player recognizes something Sela teaches. The original idea was to defeat Direjaw and his whole garrison. Simply subtracting the three caches would still leave an ordinary room clear. The open design question is what the player actually does differently. Keep Sela’s rescue independent and allow either encounter order.

**Board EN** Sela has been teaching the Mirelings how to defend themselves. Direjaw has been particularly pleased with the results. You are in a rather unfortunate position to appreciate the quality of her instruction.

**Board ES** Sela les ha estado enseñando a los Mirelings a defenderse. Direjaw está particularmente satisfecho con los resultados. A ti te ha tocado la desgracia de comprobar lo buena que es como instructora.

**Treasury · The first lesson / La primera lección**

**EN** The first thing Sela had to teach the Mirelings was that opening their mouths was a particularly poor way of protecting their teeth.

**ES** Lo primero que Sela tuvo que enseñarles a los Mirelings fue que abrir la boca era una manera bastante mala de protegerse los dientes.

**Optional exchange after rescue and victory, either order**

| Speaker | English | Español |
| --- | --- | --- |
| Sela | How did they do? | ¿Cómo lo hicieron? |
| Adventurer | They lost. | Perdieron. |
| Sela | I know. I’m asking you how they did. | Ya sé. Te estoy preguntando cómo lo hicieron. |

Direjaw’s satisfaction, the teeth joke and Sela’s pride in former pupils are proposed characterization. No dialogue or follow-up approved. This would be a specialist conversation, outside the deferred board epilogues.

#### Sela’s actual curriculum

Checked [training](../src/prototype/progression.js), [catalogs](../src/prototype/rules.js), [cards](../src/prototype/skill-reference.js) and instructor menus at 2fdcba3a. Controlled Normal-mode purchases succeeded for each class with Sela marked rescued and sufficient crowns. This was a rules check, not a campaign playthrough.

| Class | First lessons available here | Combat application |
| --- | --- | --- |
| Paladin | Shield Stance / Shield Bash, Judgment / Grand Judgment | Defense, push, single and group taunts |
| Mage | Spell Interrupt / Silence Field, Arcane Fracture / Arcane Rupture | Disruption and vulnerability |
| Rogue | Beat Breaker / Shut the Band Up, Sour Note / Rotten Chorus | Interrupt, preparation protection, Hush, Wither and healing |
| Ranger | Field Treatment, Party Heal, Companion Rally | Automatic individual care, charged group care, coordinated focus and faster movement and basics |

The three paired classes learn slots 3 and 4 for 75 and 160 crowns and can train known slots 1–4 through rank 3. Ranger lessons 3, 11 and 4 cost 37, 38 and 80 separately. Known Ranger lessons 1, 9, 2, 10, 3, 11 and 4 can reach level 3. Shadow Step comes later. **Open copy defect** in [data.js](../src/prototype/data.js) under mire.service, which still advertises skills 3, 4 and 6. Do not use that string as the curriculum. The free Expedition rank 3 unlocks manual [Focus / Guard](../src/prototype/party.js) during engagements across classes. Shared Training reaches rank 2 of 5, giving 40% inheritance for applicable bonuses.

#### What the garrison already does

| Treasury post | Melee | Ranged | Captain |
| --- | ---: | ---: | --- |
| Entry | 1 | 1 | — |
| Stores | 2 | 0 | — |
| Reserve | 1 | 0 | — |
| Command | 0 | 2 | Direjaw, hybrid |

* Eight Mirelings including Direjaw. Only entry has a melee guard and a ranged partner in the same pack. The [targeting rule](../src/prototype/engine.js) prioritizes a living hero within 220 units of the ranged packmate. A controlled helper check switched at 218 versus 222 units. Recent attackers can override that choice. Targeting the hero does not entail stepping into an incoming shot.
* With arrival protection cleared, engaging the entry guard alerted its partner and Direjaw. The captain responds across posts without automatically engaging the entire room. The [captain aura](../src/prototype/boss-combat.js) gives eligible subordinates within 600 units +13% power, +10 percentage points of critical chance and +10% basic attack frequency.
* Ranged guards can heal across posts, backpedal away from danger and regroup with support. Ordinary blocking and projectile contact already exist. No deliberate search for cover behind a melee partner, ordered interception or garrison-wide command switch was found. No full encounter balance claim.
* **Earlier idea, superseded in discussion:** teach new interposition, retreat behind melee allies and captain-controlled formations. **Later alternative, also undecided:** redistribute the same seven guards into mixed posts first. Reuse existing protection, healing and retreat. Consider a visible Direjaw order to Guard threatened allies or Focus one target with engaged troops. Preserve survival, targeting, taunt and control rules. No proposed stat increases, extra spawns or global AI rewrite. Identify a readable counterplay opportunity before committing.

If revisited, decide whether to remove the collection step and physical caches independently. Check previously paid, partly collected, cleared, peace-closed and reentered rooms, captain return, recovery of lost crowns, old guidance, quest IDs and single payout. Do not revive defeated enemies or require a second rescue to unlock conversation.

### Regional 4 · quest-11 · Two Very Qualified Crocodiles / Dos cocodrilos muy calificados

Joel found the flooding premise interesting. Neither the earlier inspection tour (Treasury works, Watchhouse, waterline, pumps) nor the later interactive version was approved.

**Board EN** Between Mirejaw and Direjaw, there ought to be very little about water and mud that somebody in this province doesn’t know. The Archive continues to flood.

**Board ES** Entre Mirejaw y Direjaw, poca cosa debe quedar en esta provincia que alguien no sepa del agua y del fango. El Archivo se sigue inundando.

**Later gameplay pitch.** During the Archive incursion, operate the restoration-wing pump, fight through the existing defenders and operate the lower pump. Let the water recede visibly, briefly exposing a submerged shelf. The water returns despite both pumps working. End the assignment on that observation. Leave the shelf contents and any future clue to Joel. No solution to the flooding, culprit or permanent drainage.

**First pump EN** Mirejaw understands water. Direjaw understands what happens to the ground when there’s too much of it. Between the two of them, they ought to have been able to keep a library dry.

**First pump ES** Mirejaw sabe de agua. Direjaw sabe lo que le pasa al terreno cuando hay demasiada. Entre los dos deberían haber podido mantener seca una biblioteca.

**After the water returns** Both pumps are working. / Las dos bombas funcionan.

[Existing scenery](../src/prototype/rules.js) includes an exterior relief pump, interior pump props at (600, 780) and (350, 1250), a submerged shelf at (490, 1160), the flooded lower room and adjoining preservation hall. The exterior pump is a reference, not a third proposed activation. The dynamic water, functional pumps and shelf interaction are hypothetical. Before implementation settle whether the shelf matters, what happens if the player leaves, dies or arrives after clearance, and how to preserve older survey progress. Avoid a missable timed pickup. Check Neri’s restoration route, Keeper encounter, rescue and exit access, saves and both renderers.

### Future review · Ironroot Highlands

Keep the four existing drafts below visible for critique. Reconsider the action before polishing the prose. The Crown’s wages, industrial work, ogre households and portrait coins offer different points of entry. The same question applies later to occupation and reconstruction in Ashen Frontier and government in Dark Crown. These are possible themes, with no new mandates or established events.

## Ironroot Highlands · Where the crowns come from

### quest-13 · Ore Workers at Risk

**EN** A wagonload of silver is worth guarding. So are the people who have to travel these roads every day to get the silver out of the mountain.

**ES** Vale la pena proteger una carreta cargada de plata. También a la gente que tiene que pasar por estos caminos todos los días para sacarla de la montaña.

**Goal** Visit the timber haul crossing and defeat 7 enemies outdoors in Ironroot. / Visita el paso por donde transportan la madera y derrota a 7 enemigos al aire libre en Ironroot.

**Interact · timber crossing** Garun designed bridges as well as fortresses. Give him the choice between inspecting a bridge and attending a meeting about it and you can guess where to find him. / Garun diseñó puentes y fortalezas. Si le dan a escoger entre inspeccionar un puente y asistir a una reunión para discutir cómo va la obra, ya sabes dónde buscarlo.

Patrol 7 plus bridge-south. Keeper’s Garun entry and road lore. No attribution of this specific bridge or fixed ore itinerary to Garun.

### quest-15 · The Master's Reserve

**EN** How much does it cost to keep a mounted guard? I was thinking of the soldiers’ wages until I saw the size of the wolves they have to feed.

**ES** ¿Cuánto costará mantener una guardia montada? Yo estaba pensando en el sueldo de los soldados hasta que vi el tamaño de los lobos que hay que alimentar.

**Goal** Clear the guards and recover 3 caches from Ridge Tyrant’s Treasury. / Elimina a los guardias y recupera 3 alijos del Tesoro de Ridge Tyrant.

**Interact · Treasury entrance** Crag Tyrant commands the guard here. The riders have bunks, their mounts have beds and even the saddles have a place of their own. / Crag Tyrant está al mando de la guardia. Los jinetes tienen sus literas, los lobos sus camas y hasta las sillas de montar tienen su lugar.

Keep three bundles. C16, supply-highlands captain profile and Keeper’s Ridge account. No wild wolf allegiance and no attribution of the mint to Crag.

### quest-16 · Whose Mountain?

**EN** I imagine Garun could tell you a great deal about the structure of this mountain. If you want to know what it’s like to live here, take a look around the hearth when the Ogres get off work.

**ES** Me imagino que Garun podría explicarte en detalle cómo está formada la montaña. Si quieres saber cómo se vive aquí, date una vuelta por el campamento de los ogros cuando terminen de trabajar.

**Goal** Find the Ogre hearth and two other marked sites in Ironroot. / Localiza la hoguera de los ogros y otros dos lugares señalados de Ironroot.

**Interact · Ogre hearth** They’ve left the mining tools beside the stone seats. You could sit down to eat without losing sight of tomorrow’s work. / Dejaron las herramientas de la mina al lado de los asientos de piedra. Hasta para sentarte a comer tienes el trabajo de mañana a la vista.

Survey ogre-hearth + any two of bridge-north, wolf-den, bridge-south, lookout. L03 and Old Signal Keep. No time or shift simulation required. Remove any suggestion of a timed visit in the rendered goal.

### quest-17 · Follow the Crowns

**EN** Have you ever stopped to look at a crown before spending it? You’ve probably seen more portraits of the Dark Lord than of anybody else in the kingdom.

**ES** ¿Alguna vez te has detenido a mirar una corona antes de gastarla? Probablemente has visto más retratos del Dark Lord que de cualquier otra persona en el reino.

**Goal** Visit the Stonecross ore vein and the caravan stand. / Visita la veta de Stonecross y la parada de la caravana.

**Interact · ore vein** The silver and copper come from separate workings. Both go to Stonecross, where the mint puts that familiar face on the coins. / La plata y el cobre se extraen por separado. Ambos van a Stonecross, donde se acuñan las monedas con esa cara que ya conoces.

Keep ore + port. C18 and canon lock 16A. No claim about alloy, reverse, or which metal this particular vein yields.

## Ashen Frontier · A province under occupation

### quest-19 · An Army Needs Supplies

**EN** You can follow the army’s supply line without asking a single soldier for directions. Find the wagons in the repair yard. Follow the road across the guarded bridge to the convoy.

**ES** Puedes seguir la ruta de los suministros sin pedirle indicaciones a un solo soldado. Busca las carretas en el taller. Sigue el camino que cruza el puente vigilado y llegarás al convoy.

**Goal** Visit the convoy, guarded ravine bridge and occupied checkpoint in any order. / Visita el convoy, el puente vigilado del barranco y el puesto de control ocupado en cualquier orden.

**Interact · convoy** The Ashen Warlord expects his supplies on time. On his rounds, the Cinder Warlord checks the wagon repairs, inspects both crossings and counts the loads at the gate. / El Ashen Warlord quiere sus suministros a tiempo. En su ronda, el Cinder Warlord revisa las carretas reparadas, inspecciona ambos puentes y cuenta las cargas en la entrada.

Keep convoy + bridge-north + checkpoint. C20 and inspector profile. Advice about direction is optional. No live inspector requirement, escort, invented Treasury or new convoy movement.

### quest-21 · Roads Still Contested

**EN** Caravans are getting through to Emberwatch again. If that’s all you heard about the road, you might be tempted to make the trip alone.

**ES** Las caravanas ya están llegando de nuevo a Emberwatch. Si eso fuera lo único que te contaran del camino, a lo mejor hasta te animabas a ir solo.

**Goal** Visit the burned forest crossing and defeat 8 enemies outdoors in the Frontier. / Visita el paso del bosque quemado y derrota a 8 enemigos al aire libre en la Frontera.

**Interact · burned forest crossing** The army repaired the crossings. Its patrols also collect the Crown’s taxes along these roads. / El ejército reparó los pasos. Sus patrullas también se encargan de cobrar los impuestos de la Corona.

Patrol 8 plus bridge-south. C23 and Keeper’s Ashen Warlord entry. Keep separate from the convoy route. No solo condition or tax payment.

### quest-22 · Rebuilding Under Guard

**EN** Somebody has planted a garden beside a burned house. I wonder what they’ll be eating from it in a few months.

**ES** Alguien sembró un huerto al lado de una casa quemada. Me gustaría saber qué estarán comiendo de ahí dentro de unos meses.

**Goal** Reach Burned Hamlet and two other marked sites in the Frontier. / Llega a la aldea quemada y a otros dos lugares señalados de la Frontera.

**Interact · hamlet refuge** Look at the young trees. I wonder how long it’ll be before somebody can sit in their shade. / Fíjate en los arbolitos. ¿Cuánto faltará para que alguien pueda sentarse a la sombra?

Survey minor + any two of shrine, bridge-south, orc-bivouac, overlook. Use existing doorway credit. C23 and questLore. The observation conveys an impression, with no named family or claim about who burned the home.

### quest-23 · A Different Kind of Flight

**EN** You can already fly to Dark Crown. I mention it because if you’ve heard how much work is left to do at Abyss Bastion, you might think you have a long wait ahead of you.

**ES** Ya puedes ir volando a Dark Crown. Te lo aclaro porque, si te han contado todo lo que falta por hacer en Abyss Bastion, a lo mejor piensas que la espera va para largo.

**Goal** Visit the passenger landing across the southern bridge. / Visita el embarcadero de pasajeros al otro lado del puente sur.

**Interact · landing** Veyrith used to carry the Dark Lord himself. What he wants now is a royal air force. The dragons carrying passengers from here have another job. / Veyrith llevaba al mismísimo Dark Lord. Ahora quiere organizar una fuerza aérea real. Los dragones que llevan pasajeros desde aquí se dedican a otra cosa.

Keep port. C21, C24 and canon lock 11B. No fare, flight, military access, Eren rescue or completed royal fleet. Keep travel availability and fare live in the transport menu.

## Dark Crown · The people who keep it running

### quest-25 · Hostile Ground

**EN** Try looking at these roads from the point of view of somebody who has to get to work in the morning. You’re busy figuring out how to get past the lava and the Ash beasts. They have to make the trip home too.

**ES** Imagínate por un momento que trabajas aquí. Tú estás pensando cómo pasar entre la lava y las bestias de ceniza. Al que sale a trabajar por la mañana todavía le queda el viaje de regreso.

**Goal** Visit the lava ridge bridge and defeat 8 enemies outdoors in Dark Crown. / Visita el puente de la cresta de lava y derrota a 8 enemigos al aire libre en Dark Crown.

**Interact · lava ridge bridge** The Dark Lord put Cindermaw in charge of these roads. One of the things that impressed him was how well Cindermaw organized the Ash beasts. / El Dark Lord puso estos caminos a cargo de Cindermaw. Una de las cosas que le llamó la atención fue lo bien que organizaba a las bestias de ceniza.

Patrol 8 plus bridge-north. Canon lock 14C, Keeper’s Cindermaw account, questLore. No species quota or claim that every Ash beast serves the Crown.

### quest-27 · Dreadmaw's Duty

**EN** When I heard that Dreadmaw guarded the Inner Vault, I imagined he had quite a job. Then I found out who had to see to it that all five provinces were fed.

**ES** Cuando me dijeron que Dreadmaw custodiaba la cámara interior, pensé que bastante trabajo tenía ya. Después me enteré de quién se ocupaba de que comieran las cinco provincias.

**Goal** Clear the guards and recover 3 caches from Cindermaw’s Treasury. / Elimina a los guardias y recupera 3 alijos del Tesoro de Cindermaw.

**Interact · Treasury entrance** Fish, eggs, milk, meat. Dreadmaw oversees their production and distribution. He and Cindermaw share responsibility for the Treasury. / Pescado, huevos, leche, carne. Dreadmaw se ocupa de la producción y distribución de todo eso. La administración del Tesoro la comparte con Cindermaw.

Keep three bundles. Captain profile and Keeper’s Cindermaw account. No inference about the contents of a cache. Ridge Tyrant remains Master of Coin.

### quest-28 · The Machinery of Rule

**EN** Warm air escapes the foundry flues. Inside, Crownguards defend the furnaces and the finished stock.

**ES** De los respiraderos de la fundición sale aire caliente. Dentro, los guardias de la Corona defienden los hornos y las mercancías terminadas.

**Goal** Find the Crown Foundry and two other marked sites in Dark Crown. / Localiza la Fundición de la Corona y otros dos lugares señalados de Dark Crown.

**Interact · Foundry entrance** Crown soldiers eat and sleep near the repair benches, with weapons and equipment on racks between duties. / Los soldados de la Corona comen y duermen junto a los bancos de reparación. Entre sus tareas, dejan armas y equipo en los armeros.

Survey foundry + any two of shelf, crown-barracks, siege, bridge-north. Exterior discovery suffices. Use the existing foundry interior reading for the physical detail when inside. At the entrance present the account as information about the interior, never as a visible prop outside. C29’s second subject belongs at the Treasury under a separate optional **Accounts / Cuentas** action. **EN** Vera’s wages as Master Smith are in the accounts. So are the restrictions on where she could go while she was held here in Dark Crown. **ES** En las cuentas figura el sueldo de Vera como maestra herrera. También las restricciones que le impusieron para desplazarse mientras estuvo cautiva en Dark Crown. Offer after Vera’s rescue using the existing rescue fact. Preserve the existing Keeper account and avoid a duplicate on the same screen.

### quest-29 · Ready for the Dark Lord · Main Story

**EN** By now you’ve seen the Dark Lord’s face on more coins than you’ve bothered to count. How much of a resemblance do you suppose there is?

**ES** A estas alturas has visto la cara del Dark Lord en más monedas de las que te has molestado en contar. ¿Se parecerá al retrato?

**Goal** Free Tovan and Vera and reach the fortress gate. / Libera a Tovan y a Vera y llega a la puerta de la fortaleza.

**Interact · gate, after both rescues** Tovan helped prepare recruits for Marshal Veyra. Vera worked as Master Smith. Neither could decide to go home. / Tovan ayudaba a preparar a los reclutas de la mariscal Veyra. Vera trabajaba como maestra herrera. Ninguno de los dos podía decidir cuándo regresar a su casa.

Retain fortress-gate + citadel and cindermaw rescue facts in any order. Keep the existing Main Story reveal, access checks, throne and ending logic separate. No added gate restriction. Use C30, the specialist briefings and canon lock 16A. No new identity clue, prophecy or claim that the player has never met him.

## Delivery and compatibility contract

### Chronicle decisions

Use stable IDs from [narration.js](../src/prototype/narration.js). One source per language for each passage, referenced from its destinations. Do not edit one language or one of two parallel prose tables in isolation. No queued lore when multiple objectives finish together.

| Existing delivery | Phase I destination |
| --- | --- |
| C05 / C06 | Wagon and Thornfang’s Homestead. Keep transport facts at point of purchase. |
| C11 | Shore reading plus live ferry condition. Kill credit is not permission to sail. |
| C16 / C18 | Crag’s entrance and ore inspection. Keep restrictions and wage records accessible through the existing Keeper history. |
| C20 / C23 / C24 | Convoy, occupied roads and gardens, passenger landing. Preserve the military/civilian distinction. |
| C29 | Foundry and gated Treasury accounts. Retain distribution context at Dreadmaw’s entrance. |
| L01 / L02 / L03 | Replace the three automatic discovery stories with the corresponding camp, bank and hearth readings. Keep immediate short site identification and danger information. |
| C04 / C09 / C21 | Main Story rescue prose stays available in the earned journal. Remove the automatic prose layer, keep rescue alerts. Put the following optional follow-ups in existing specialist menus after rescue. |
| C30 | Keep one concise milestone on first legitimate payment, with no extra lore toast. Never replay on load. |

* **C04 · Borin** — The Lifebinder brought the skeletons here to work on the house. Each still has an identity of their own. / El Lifebinder trajo a los esqueletos a trabajar en la casa. Cada uno conserva su identidad.
* **C09 · Neri** — Need a preparation tonic while you’re away? You can consult Neri from a completed Barracks. She can also help with Companion Vitality and resetting your discipline. / ¿Necesitas un tónico de preparación y estás lejos de casa? Puedes consultar a Neri desde un cuartel terminado. También te ayuda con la vitalidad de tus compañeros y a reiniciar la disciplina.
* **C21 · Eren** — Veyrith believes he can keep the peace from the air. At Abyss Bastion they’re still working on the launch platform. / Veyrith cree que puede mantener la paz desde el aire. En Abyss Bastion todavía están trabajando en la plataforma de despegue.
* **C30** — Tovan and Vera are free. You’ve reached the fortress gate. / Tovan y Vera están libres. Has llegado a la puerta de la fortaleza.

C04, C09 and C21 are third-person menu readings, never new statements attributed to the specialist. Preserve first introductions, existing service access and other announcements. C09 service guidance also belongs next to the relevant Barracks action. C30 records what happened, without assuming the final boss still awaits. Leave the 17 silent completions silent. No changes to other dungeon, tutorial, combat, safety or finale notices.

### Player path and engineering constraints

1. Bind the content to persisted quest IDs, regional IDs and site keys. Do not bind logic to localized titles. Reuse the existing quest definition, regional discoveries and guard rules. Four surveys now require a named site and two alternatives in new campaigns. Display those separately, show all eligible names in details and expose their positions through existing map guidance. Never imply every landmark qualifies. Resolve names from current world state, including renamed sites and the hamlet doorway. Do not reveal undiscovered lore through map pins.
2. Except for the approved Reed Beast restriction, keep the original patrol eligibility and stop incrementing the counter at its target. For combined objectives only, recheck both conditions on kill and discovery, including the last kill after visiting. Cap displayed progress at target while the place is missing. Check every direct patrol payout path as well as checkQuests. Point to the required site when missing, then a valid remaining enemy or eligible alternative. No automated travel, per-frame route scans or new enemy checks. For surveys show required site plus alternatives, with an explicit remaining choice even when three optional sites have been visited. Treasury guidance follows courtyard, entrance, surviving defenders and uncollected quest caches, never death recovery. Never require a rematch just to read.
3. Use existing Interact target selection. For plain landmarks open a dismissible inspection on deliberate input, with hazard and guard status first. Where a menu exists add one small **Read / Leer** action with the quest title. Where an exit, gate, journey or service acts immediately, keep its primary action and offer the reading at the nearest existing safe inspection point for that place. If none exists, add a small separate inspection target at the safe approach, outside the primary interaction radius, verified on both renderers. No automatic pause on approach, extra confirmation on ordinary travel or stealing combat, loot, tutorial or rescue input. Never make a transient NPC, loot object, spawned boss or one-use prompt the only reader. Preserve Back, focus, world input lock and language switching.
4. Separate automatic discovery from reading in engine discovery, landmark interaction, siteDescription and announceLandmark. Leave needed short status feedback. Remove quest prose emission only at the appropriate payQuest call. Keep payment, companion mastery, events, tutorial gates and other notice priorities. Keep storyReadings reconstructible for existing paid Chronicle and discovered landmark entries. For those entries offer the revised reading in the journal under the same earned condition. New optional details stay on site unless already earned by that rule. Never mark an unread note as read or require saving a new collection. Keep Keeper access, existing private-room discoveries and reveal gates. No duplicate entry for the same prose.
5. Support current [v5](SAVE_RECOVERY_CHECKPOINTS_DEV176.md) saves. The old v4 tests are historical evidence. Do not change import support or touch historical backups. There is no global objective-edition switch. Greenwood’s five-stop survey uses its own fresh-campaign marker. Unsafe Crossings keeps old counts and filters new credit by species across campaigns. Fresh campaigns set `quests:regional-objectives-v2` in discoveries for surveys 11/16/22/28 and patrols 13/21/25 only. Its absence preserves earlier rules and labels for those seven IDs. Apply revised prose and quiet delivery to both editions. No retroactive new requirements, rewards or free completion. Paid stays paid, peace-closed stays closed, partial progress stays intact. Keep IDs, old discoveries and one-time flags. Verify compatibility with actual validator and recovery before using a marker. If it cannot safely round-trip, hold changed objectives until resolved. Never infer edition from hero level or build currently installed.
6. In Completed keep the title, passage and rewards readable without a tracking action. Present prior events as journal history. Use a scrollable detail view within the existing landscape menu if needed. Keep normal font sizes. Test EN and ES independently with the longest passages and live localized labels, including mixed-language fallbacks. No forced flavor text during the tutorial.

### Source and review map

* [Quest rules](../src/prototype/rules.js), [data](../src/prototype/data.js), [engine](../src/prototype/engine.js), [rewards](../src/prototype/rewards.js), [menus](../src/prototype/menus.js) and [narration](../src/prototype/narration.js) establish current hooks, objective IDs, regional descriptions, captain profiles, Keeper accounts, interior and landmark texts. Use the shipped region names and the approved vocabulary of the corresponding live menu for proper names. Spanish draft common nouns must be reconciled with those labels in context.
* [Director rulings](DIRECTOR_WORLD_BUILDING_SNAPSHOT_CANON_LOCK_20261012.md), [decisions](DECISIONS.md), #232, #937 and subsequent owner corrections take precedence over old speculative regional handoffs. See [announcement history](QUEST_ANNOUNCEMENT_REQUIREMENTS.md) and [selective narration](AMBER_NARRATION_IMPLEMENTATION.md) for prior scope. #861 did ship. Its old draft header is historical. Proposed voice is the familiar narrator speaking to the adventurer. Rhetorical questions and conjecture do not add events to canon.
* Ask Joel if a narrative beat needs a new fact. Greenwood incorporates the owner’s 26 December additions. Do not assign the Archive flood a cause, name the traded captive, invent a raiding faction or victim, conflate the Warlords, transfer the Treasury to Thornfang or expose the old party revelation. Do not turn a possible interpretation into a record a character supposedly signed.

### Cross-region acceptance checklist

* Exercise all 20 entries with real objective events, wrong-region controls and reward deltas against the baseline. Test Greenwood’s unrestricted count and all five estate arrivals in varied order, both forged notices, remaining patrol and survey rules, duplicate/extra discoveries, pre-board credit and tracking. Exercise all four Treasury lockouts, pending guards, partial recovery, reentry, captain return and zero lost crowns. Check the night boundary, both travel sites without paying, convoy permutations and gate before/after each rescue.
* Verify fresh, legacy v5 partial, paid and peace-closed campaigns, Normal, Nightmare, Succession, save/restore, export/import and checkpoint recovery. Check one payment and mastery grant only. Verify individual Phase II payouts and unchanged regional totals, crowns, combat, thresholds and tutorial rewards. Record actual effort in earned runs.
* Run focused quest, tutorial, archive, navigation, narration and save checks. Verify each proposed inspection is actually reachable without blocking primary actions. Test simultaneous completions, combat, travel, language switches, menu dismissal and reload for no duplicate narrative. Inspect phone landscape and desktop on Pixi and Canvas. Distinguish controlled fixtures from earned regional playthroughs and owner device acceptance.
* Keep the Marches alternatives parked. Compare earned results to the Phase II allocation above. Reconcile #937 and affected current documentation with actual behavior at implementation. Joel authorized a combined merge and publication for #1014 and #1015. External tester contact remains separate.
