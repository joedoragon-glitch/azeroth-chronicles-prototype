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

## Greenwood Vale · Who uses these roads?

### quest-1 · Roads Under Threat

**EN** How far is the mill from Millhaven? That depends. Are you asking how long it takes to walk there or how long it takes to get a cart there in one piece?

**ES** ¿Queda lejos el molino de Millhaven? Depende. ¿A pie o con la carreta entera?

**Goal** Visit the mill pond and defeat 5 enemies outdoors in Greenwood. / Visita el estanque del molino y derrota a 5 enemigos al aire libre en Greenwood.

**Interact · mill pond** The fruit carts have to get across the river too. Take a look at the bridge by the mill. / Las carretas que vienen de los huertos también tienen que cruzar el río. Fíjate en el puente del molino.

Keep patrol 5 plus mill-pond. Use the road and crossing described in the Vale region table and Keeping Trade Open. No claim that a particular group attacked a cart.

### quest-2 · Stolen Stores

**EN** Scornfang has taken considerable care to preserve what could be salvaged from the old Crypt. The carters of Millhaven would appreciate it if he took as much care to return their supplies.

**ES** Scornfang se ha tomado bastante trabajo para conservar lo que se pudo recuperar de la vieja Cripta. Los carreteros de Millhaven le agradecerían que se tomara el mismo trabajo para devolverles sus provisiones.

**Goal** Clear the Treasury courtyard and guards. Recover both caches inside. / Despeja el patio y elimina a los guardias del Tesoro de Scornfang. Recupera los dos alijos del interior.

**Interact · Treasury entrance** The Goblins came here with Scornfang to work on the winter residence. Their families live in the old fruit cellars. / Los goblins vinieron con Scornfang a trabajar en la residencia de invierno. Sus familias viven en las antiguas bodegas de los huertos.

Keep field-thorn courtyard and both bundle flags, including existing peace exceptions and interior collection checks. No Thornfang kill, Mira, rematch or death penalty required. Sources include #978, questLore and side-vale-cellars.

### quest-4 · Keeping Trade Open

**EN** If you intend to walk from Millhaven to Reedport, let me save you some time. You can spend the whole afternoon exploring these woods and still have to come back for the wagon.

**ES** Si piensas ir a pie de Millhaven a Reedport, déjame ahorrarte la caminata. Puedes pasarte la tarde entera dando vueltas por el bosque y al final vas a tener que regresar a coger la carreta.

**Goal** Visit Mill bridge and the wagon stand. / Visita el puente del molino y la parada de la carreta.

**Interact · wagon stand** Fruit carts cross by the mill. This is the one that takes passengers to the Flooded Marches. / Las carretas de los huertos pasan por el puente del molino. Esta es la que te lleva a las Marismas.

Keep bridge-north + port. No fare, ride or prior bridge visit needed to read. C05 and transport table. Keep the destination visible before purchasing passage.

### quest-5 · Who Owns the Woods?

**EN** The Dark Lord chose Greenwood for his winter residence. I wonder how many of the families already living here would have thought of calling it a place to spend the winter.

**ES** El Dark Lord escogió Greenwood para pasar el invierno. Me pregunto a cuántas de las familias que viven aquí todo el año se les hubiera ocurrido describir el lugar así.

**Goal** Find the Goblin camp and two other marked sites in Greenwood. / Localiza el campamento de los goblins y otros dos lugares señalados de Greenwood.

**Interact · Goblin camp** There are provisions here for the raids. There are also bedrolls around the fire. You found somebody’s home. / Aquí hay provisiones para las incursiones. También hay gente que duerme alrededor de esa fogata. Acabas de entrar en su casa.

Survey goblin-camp + any two of orchard, den-ruins, bridge-south, mill-pond, cache. Reuse L01’s inspection slot. Move C06’s patrol detail to the existing estate approach inspection at cache, using the live label. **EN** The house is still under construction. Thornfang, a former Crown scout, already patrols the approaches with his pack. **ES** Todavía están construyendo la casa. Thornfang, antiguo explorador de la Corona, ya patrulla los alrededores con su jauría. Frame this as an assignment-era recollection after his defeat. No connection between the visible camp and a particular theft is established.

## Flooded Marches · What the road misses

### quest-7 · Unsafe Crossings

**EN** A raised road is a wonderful thing in a marsh. I imagine anything waiting for you along the way appreciates knowing exactly where you’re going to pass.

**ES** Un camino elevado es una maravilla en una ciénaga. Me imagino que a cualquier bicho que te esté esperando le viene de lo más bien saber por dónde vas a pasar.

**Goal** Visit the lake causeway and defeat 6 enemies outdoors in the Marches. / Visita la calzada del lago y derrota a 6 enemigos al aire libre en las Marismas.

**Interact · causeway** Fish from Reedport and paper for the Archive travel along this road. / Por aquí pasa el pescado de Reedport y también el papel que va para el Archivo.

Patrol 6 plus bridge-lake. See the causeway entry in rules. No specified ambusher or new ambush.

### quest-9 · Hidden Provisions

**EN** Mirejaw has provisions at the landing. The fishermen would like to take some home. They’ll have to get past Direjaw and his guards.

**ES** Mirejaw tiene provisiones en el embarcadero. Los pescadores quisieran llevarse unas cuantas para sus casas. Primero hay que pasar por donde están Direjaw y sus guardias.

**Goal** Clear the guards and recover 3 caches from Mirejaw’s Treasury. / Elimina a los guardias y recupera 3 alijos del Tesoro de Mirejaw.

**Interact · Treasury entrance** Mirejaw knows channels that don’t appear on the Keeper’s maps. You can see why a boat would be of little help if you didn’t know where to take it. / Mirejaw conoce canales que ni siquiera aparecen en los mapas del Guardián del Archivo. De poco te sirve un bote si no sabes por dónde meterlo.

Keep three bundles. Use questLore and the Keeper’s Mirejaw entry. No invented seizure, ownership verdict or new boat route.

### quest-10 · Shadows After Sundown

**EN** The Keeper lets the Lantern Wraiths help him with his books. He does ask them to be careful with the lanterns. Considering the state of his library, I can understand his concern.

**ES** Los Lantern Wraiths ayudan al Guardián del Archivo con sus libros. Lo que sí les pide es que tengan cuidado con los faroles. Con la biblioteca como la tiene, lo entiendo perfectamente.

**Goal** Visit Lantern Shore at night and defeat 2 Lantern Wraiths in the Marches. / Visita Lantern Shore de noche y derrota a 2 Lantern Wraiths en las Marismas.

**Interact · Lantern Shore** They came from Ironroot. Between the mines and the mint they could hardly stand living there anymore. / Vinieron de Ironroot. Entre las minas y la casa de la moneda ya no había quien aguantara aquello.

Keep night-site at night and existing two Wraith credits, in either order. No same-night limit. Keep the actual nighttime ferry blockade and its current clearance instruction on the ferry, independent of the quest. Never attribute the flood to them. Canon lock 15D, C11 and Keeper records.

### quest-11 · Beyond the Main Road

**EN** How far does Mirejaw’s territory extend? Ask the fishermen of Reedport and Fisher Camp where they fish. They fish outside it.

**ES** ¿Hasta dónde llegan los dominios de Mirejaw? Pregúntales a los pescadores de Reedport y de Fisher Camp dónde pescan. Pescan fuera de sus dominios.

**Goal** Find the nesting bank and two other marked sites in the Marches. / Localiza la orilla donde anidan las criaturas y otros dos lugares señalados de las Marismas.

**Interact · nesting bank** Follow the tracks back from the water. See the hollows in the mud? This is where they come to eat and rest. / Sigue las huellas desde la orilla. ¿Ves los revolcaderos en el fango? Aquí vienen a comer y a descansar.

Survey mire-nests + any two of wagon, bridge-lake, watch, port. L02 and Keeper’s Mirejaw record. The question concerns local territory, without granting a settlement political independence.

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

**EN** You can follow the army’s supply line without asking a single soldier for directions. Start with the convoy. Find the crossing they guard and see where the road takes you.

**ES** Puedes seguir la ruta de los suministros sin pedirle indicaciones a un solo soldado. Empieza por el convoy, busca el paso que custodian y fíjate adónde lleva el camino.

**Goal** Visit the convoy, guarded ravine bridge and occupied checkpoint in any order. / Visita el convoy, el puente vigilado del barranco y el puesto de control ocupado en cualquier orden.

**Interact · convoy** While the crews repair the wagons, Cinder Warlord makes his rounds. He inspects the work on behalf of the Ashen Warlord. / Mientras las cuadrillas reparan las carretas, Cinder Warlord hace su ronda. Es el encargado de inspeccionar el trabajo por orden del Ashen Warlord.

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

**Goal** Visit the passenger landing behind Emberwatch. / Visita el embarcadero de dragones para pasajeros detrás de Emberwatch.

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

**EN** The Ruined Foundry is an odd name for a place where people still go to work. The walls have certainly seen better days. The forge works.

**ES** Lo de Fundición en Ruinas se entiende en cuanto uno ve las paredes. Lo curioso es que la gente sigue viniendo a trabajar aquí. La fragua funciona.

**Goal** Find the Ruined Foundry and two other marked sites in Dark Crown. / Localiza la Fundición en Ruinas y otros dos lugares señalados de Dark Crown.

**Interact · Foundry entrance** Crown soldiers sleep and eat beside the repair benches. They leave their weapons on racks between shifts. / Los soldados de la Corona comen y duermen al lado de los bancos de trabajo. Hasta puedes ver dónde dejan las armas entre un turno y otro.

Survey foundry + any two of shelf, crown-barracks, siege, bridge-north. Exterior discovery suffices. Use the existing foundry interior reading for the physical detail when inside. At the entrance present the account as information about the interior, never as a visible prop outside. C29’s second subject belongs at the Treasury under a separate optional **Accounts / Cuentas** action. **EN** Vera’s wages as Master Smith are in the accounts. So are the restrictions on where she could go while she was held here in Dark Crown. **ES** En las cuentas figura el sueldo de Vera como maestra herrera. También las restricciones que le impusieron para desplazarse mientras estuvo cautiva en Dark Crown. Offer after Vera’s rescue using the existing rescue fact. Preserve the existing Keeper account and avoid a duplicate on the same screen.

### quest-29 · Ready for the Dark Lord · Main Story

**EN** By now you’ve seen the Dark Lord’s face on more coins than you’ve bothered to count. How much of a resemblance do you suppose there is?

**ES** A estas alturas has visto la cara del Dark Lord en más monedas de las que te has molestado en contar. ¿Se parecerá al retrato?

**Goal** Free Tovan and Vera and reach the fortress gate. / Libera a Tovan y a Vera y llega a la puerta de la fortaleza.

**Interact · gate, after both rescues** Tovan helped prepare recruits for Marshal Veyra. Vera worked as Master Smith. Neither could decide to go home. / Tovan ayudaba a preparar a los reclutas de la mariscal Veyra. Vera trabajaba como maestra herrera. Ninguno de los dos podía decidir cuándo regresar a su casa.

Retain fortress-gate + citadel and cindermaw rescue facts in any order. Keep the existing Main Story reveal, access checks, throne and ending logic separate. No added gate restriction. Use C30, the specialist briefings and canon lock 16A. No new identity clue, prophecy or claim that the player has never met him.

## Delivery and compatibility contract for the later implementation

### Chronicle decisions

Use stable IDs from [narration.js](../src/prototype/narration.js). One source per language for each passage, referenced from its destinations. Do not edit one language or one of two parallel prose tables in isolation. No queued lore when multiple objectives finish together.

| Existing delivery | Proposed destination |
| --- | --- |
| C05 / C06 | Wagon and estate approach. Keep transport facts at point of purchase. |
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

1. Bind the content to persisted quest IDs, regional IDs and site keys. Do not bind logic to localized titles. Reuse the existing quest definition, regional discoveries and guard rules. A survey is one named anchor plus two distinct alternatives. Display those separately, show all eligible names in details and expose their positions through existing map guidance. Never imply every landmark qualifies. Resolve names from current world state, including renamed sites and the hamlet doorway. Do not reveal undiscovered lore through map pins.
2. Keep the original patrol eligibility and stop incrementing the counter at its target. Recheck both conditions on kill and discovery, including the last kill after visiting. Cap displayed progress at target while the place is missing. Check every direct patrol payout path as well as checkQuests. Point to the required site when missing, then a valid remaining enemy or eligible alternative. No automated travel, per-frame route scans or new enemy checks. For surveys show required site plus alternatives, with an explicit remaining choice even when three optional sites have been visited. Treasury guidance follows courtyard, entrance, surviving defenders and uncollected quest caches, never death recovery. Never require a rematch just to read.
3. Use existing Interact target selection. For plain landmarks open a dismissible inspection on deliberate input, with hazard and guard status first. Where a menu exists add one small **Read / Leer** action with the quest title. Where an exit, gate, journey or service acts immediately, keep its primary action and offer the reading at the nearest existing safe inspection point for that place. If none exists, add a small separate inspection target at the safe approach, outside the primary interaction radius, verified on both renderers. No automatic pause on approach, extra confirmation on ordinary travel or stealing combat, loot, tutorial or rescue input. Never make a transient NPC, loot object, spawned boss or one-use prompt the only reader. Preserve Back, focus, world input lock and language switching.
4. Separate automatic discovery from reading in engine discovery, landmark interaction, siteDescription and announceLandmark. Leave needed short status feedback. Remove quest prose emission only at the appropriate payQuest call. Keep payment, companion mastery, events, tutorial gates and other notice priorities. Keep storyReadings reconstructible for existing paid Chronicle and discovered landmark entries. For those entries offer the revised reading in the journal under the same earned condition. New optional details stay on site unless already earned by that rule. Never mark an unread note as read or require saving a new collection. Keep Keeper access, existing private-room discoveries and reveal gates. No duplicate entry for the same prose.
5. Support current [v5](SAVE_RECOVERY_CHECKPOINTS_DEV176.md) saves. The old v4 tests are historical evidence. Do not change import support or touch historical backups. Prefer a single optional campaign objective edition marker set to 2 at fresh creation, retained through reload, backup, import and Succession. Existing campaigns without it keep original objective rules, counts, guidance and goal text for all quests, including untouched regions. Apply revised prose and quiet delivery to both editions. No retroactive new requirements, rewards or free completion. Paid stays paid, peace-closed stays closed, partial progress stays intact. Keep IDs, old discoveries and one-time flags. Verify compatibility with actual validator and recovery before using a marker. If it cannot safely round-trip, hold changed objectives until resolved. Never infer edition from hero level or build currently installed.
6. In Completed keep the title, passage and rewards readable without a tracking action. Present prior events as journal history. Use a scrollable detail view within the existing landscape menu if needed. Keep normal font sizes. Test EN and ES independently with the longest passages and live localized labels, including mixed-language fallbacks. No forced flavor text during the tutorial.

### Source and review map

* [Quest rules](../src/prototype/rules.js), [data](../src/prototype/data.js), [engine](../src/prototype/engine.js), [rewards](../src/prototype/rewards.js), [menus](../src/prototype/menus.js) and [narration](../src/prototype/narration.js) establish current hooks, objective IDs, regional descriptions, captain profiles, Keeper accounts, interior and landmark texts. Use the shipped region names and the approved vocabulary of the corresponding live menu for proper names. Spanish draft common nouns must be reconciled with those labels in context.
* [Director rulings](DIRECTOR_WORLD_BUILDING_SNAPSHOT_CANON_LOCK_20261012.md), [decisions](DECISIONS.md), #232, #937 and subsequent owner corrections take precedence over old speculative regional handoffs. See [announcement history](QUEST_ANNOUNCEMENT_REQUIREMENTS.md) and [selective narration](AMBER_NARRATION_IMPLEMENTATION.md) for prior scope. #861 did ship. Its old draft header is historical. Proposed voice is the familiar narrator speaking to the adventurer. Rhetorical questions and conjecture do not add events to canon.
* Ask Joel if a narrative beat needs a new fact. No new canon is needed for these drafts. Do not assign the Archive flood a cause, name the traded captive, invent a raiding faction or victim, conflate the Warlords, transfer the Treasury to Thornfang or expose the old party revelation. Do not turn a possible interpretation into a record a character supposedly signed.

### Acceptance for implementation, all pending

* Exercise all 20 entries with real objective events, wrong-region controls and reward deltas against the baseline. Test five patrols with each order, five surveys with anchor first and last, duplicate/extra discoveries, pre-board credit and tracking. Exercise all four Treasury lockouts, pending guards, partial recovery, reentry, captain return and zero lost crowns. Check the night boundary, both travel sites without paying, convoy permutations and gate before/after each rescue.
* Verify fresh, legacy v5 partial, paid and peace-closed campaigns, Normal, Nightmare, Succession, save/restore, export/import and checkpoint recovery. Check one payment and mastery grant only. Confirm no edits to XP, crowns, combat, progression thresholds or tutorial rewards. Keep the same nominal reward table even though objective timing may shift. Record actual effort and timing for later Phase II without setting new amounts.
* Run focused quest, tutorial, archive, navigation, narration and save checks. Verify each proposed inspection is actually reachable without blocking primary actions. Test simultaneous completions, combat, travel, language switches, menu dismissal and reload for no duplicate narrative. Inspect phone landscape and desktop on Pixi and Canvas. Distinguish controlled fixtures from earned regional playthroughs and owner device acceptance.
* Follow the five regions in the order above for the implementation pass. Reconcile #937 and affected current documentation with actual behavior at implementation. No Phase II allocation, merge, publication, PWA update or external testing authorized by this design.
