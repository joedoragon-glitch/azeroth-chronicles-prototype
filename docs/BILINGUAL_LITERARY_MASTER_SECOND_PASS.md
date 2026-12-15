# SIBDLP — Bilingual literary master · source-reconciled foundation

> **Historical capture only — 15 December 2026.** Superseded as the active editorial workspace by the owner's native Google Docs **SIBDLP - Bilingual Narrative Editorial Master** in My Drive / ChatGPT. Resume via [#937](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/937), then the Google Doc's Start Here handoff. This file preserves the 112-pair source capture and prior method at its original checkpoint; dated tasks, scope and readiness are historical. Original DOCX recovery is optional, not a prerequisite. Do not maintain parallel editorial masters. No game code or publication authorization.

**15 December 2026 | Preparation edition 0.1 | [Owning issue #937](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/937)**

**Status: SOURCE CAPTURE, NOT A REWRITTEN OR APPROVED NEW EDITION.** This working master begins with actual game source, not the October document. The owner wants a second authorial-voice pass: narration as written by the creator and each character as if the creator were roleplaying them. Material creative decisions and exact replacement approvals remain collaborative; compatible personality-gap proposals may draw on owner-directed character references as specified below. No runtime or test modification, merge or publication follows from this document.

## Authority and reconciliation rules

- Source checkpoint [main ece55b0b4a3d](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/ece55b0b4a3dedb091068231fa0e50178e3bdf43/package.json), dev.302. Historical comparison is the [October 24 dev.173 release](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/66350d52776c17b40dbd19382a548a2543b51372/src/prototype/narration.js), not a recovered original Word file. Original filename: AZEROTH_CHRONICLES_BILINGUAL_NARRATIVE_V4_2_EDITORIAL_MASTER.docx. Preserve the author-final edition if found; the unapproved draft is not authority.
- Current source is the **Before** for this literary pass, including independent later decisions. Historical wording is comparison evidence, not a rollback instruction. Current source does not itself prove author approval. Resolve conflicting canon or uncertain later changes with the owner. Never silently replace, normalize or translate current copy during capture.
- Read [#232](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/232), [#233](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/233), [#427](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/427), [#434](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/434), [#861](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/861), [#868](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/868), and the [N1/N1a evidence](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/ece55b0b4a3dedb091068231fa0e50178e3bdf43/docs/N1_BILINGUAL_NARRATIVE_INTEGRATION_20261024.md). Their dated stage/branch/release claims are historical; #434 published, #868 merged, #934 is separately open and unmerged at inspection. No work on those scopes is implied.
- Use current Writing Training cross-project capability (live source map, full profile and authentic relevant samples), plus SIBDL Anneth Narration & Authorial Voice as methodology reference. Keep private reference documents and samples outside public GitHub. Do not impose Annie's POV or tense on game narration. Review actual character facts, role, audience, knowledge, circumstance, register, emotional state and established mechanics before writing. Separate direct author expression from roleplayed character expression and AI-generated historical prose.
- Reconcile source changes from other workstreams before resuming and before each implementation. Present exact current bilingual Before, contextual neighbors when helpful, and an editable proposed After. Resolve material contradictions collaboratively. Keep exact accepted replacements, approval provenance, source refs and implementation/readback status here or in a linked review record; no bulk edits. Retain effective original wording. Distinguish current, historical, proposed, approved and applied. No change quota.
- Never alter saves, speaker/trigger logic, localization keys, numeric mechanics, objectives, rewards, progression, disclosure gates, class conditions, or technical UI merely to improve prose. Preserve 13 Chronicle entries/17 intentionally silent slots unless specifically approved. Changes affecting other passages need review. If source changed since the Before was captured, refresh and reconcile instead of overwriting.
- Current exact-copy test `tests/n1-approved-copy.test.cjs` retains the October digest even though D01 and I01 now differ. Investigate independent change provenance and test contract before later updates; no test run or baseline edit here.

## Characterization method — author-created personality references (15 December 2026)

Owner clarification: existing SIBDLP worldbuilding and characterization remain the first authority. The owner considers the characters' circumstances substantially established. Retrieve actual facts, choices, relationships, occupations, circumstances, situational knowledge, and previously authored characterization before identifying gaps; do not presume every character is generic or underdeveloped. For genuine gaps in personality and expression, the owner authorizes drawing on personalities of characters they have created in SIBDL and the Vargus Thalor story. This is a complementary reference method to Writing Training, which supplies authorial voice. It is not permission to transplant unrelated canon.

Initial owner-directed references:
- Drowned Keeper: Eryndor is the preferred reference for personality gaps. The owner initially considered Malakar, then judged Eryndor more suitable, particularly for an authentic personal fascination with wetlands and life beyond professional duties. Malakar is a considered alternative, not an equally preferred model or an established blended personality. Preserve the Keeper's extensive existing characterization; do not turn him into a generic scholar, villain, or a copy of Eryndor.
- Skill-training specialists: Annie, Elara, and suitable Vargus Thalor characters with analogous profiles. Match individual trainers to relevant traits and teaching/communication contexts rather than applying one generic voice to the whole group.
- Alchemist: Lyara as a personality reference. Do not infer additional biography or an identity equivalence from the role alone.
- Other characters: select candidate analogues from the owner's established SIBDL and Vargus Thalor cast when helpful, based on the actual character and evidence, not merely their occupation. No requirement to assign an analogue if the existing game characterization suffices.

For each relevant proposal, consult authoritative current character references and actual manuscript scenes/dialogue, verify a specific trait or behavior in context, distinguish established game characterization from an analogue-derived suggestion, and identify where the influence improves the proposed expression. Transfer compatible personality dimensions (interests, temperament, interpersonal habits, attention, humor, teaching style, etc.), not names, histories, relationships, powers, settings, facts or verbatim dialogue. Preserve distinct identities and knowledge gates. The reference may inform how a character expresses established circumstances; it does not establish new factual circumstances or hidden motives. Use judgment without interrupting collaboration for every minor gap. Bring material contradictions, significant new characterization and unresolved worldbuilding to the owner; routine compatible expression may be drafted for review. Exact bilingual replacements still require author approval. No new dialogue is authorized or approved by recording these instructions.

Record candidate reference, supporting evidence, relevant trait, intended use and status in the character's contextual review when preparing actual prose. Private manuscripts, source links and sample passages remain outside public GitHub. The initial references above are the owner's directions, not independently validated comparative character profiles. The remaining matches and detailed evidence are pending.

## Capture coverage and remaining work

112 bilingual pairs captured verbatim: 53 core + 3 supplements + 1 derived excerpt in narration.js; 15 site briefings + 10 rescue briefings + 10 first specialist conversations + 20 quest lore entries in menus.js. All 57 catalog IDs match the historical release, with only D01/I01 differing. These are **source pairs, not a count of unique delivered dialogues**, and the capture is not the entire game's text inventory. More source-level reconciliation is required for archive.js non-catalog testimony/technical guidance, data.js descriptions, rules.js and engine.js conditional scene/site text, menus.js other conversations and class-dependent branches, app.js localization and tutorial/onboarding, any other source owners and relevant overlapping PRs. Check actual delivery in English/Spanish, especially differing entrance vs inspection copy, dynamic text, duplicate variants and gated knowledge. Later changes need verified provenance; do not assume #861/#868 exhaust all changes. The original DOCX structure, independent decisions and earlier writing-training experiment are not fully recovered; source-derived reconstruction can proceed without pretending to have them. Before creative execution, complete inventory and material source/authority reconciliation, and identify collaborative issues; do not require resolving every unrelated worldbuilding question.

## A. Former editorial-master catalog

Current source: [narration.js](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/ece55b0b4a3dedb091068231fa0e50178e3bdf43/src/prototype/narration.js) (blob 28827e749f25c6dea1e16ccf4495e20f9633b1e4). Historical source: [released narration.js](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/66350d52776c17b40dbd19382a548a2543b51372/src/prototype/narration.js) (blob 3a329206e72466ba0c99c4c5273195dc53e770ba). All entries below are pending second-pass literary review, not new proposals. Historical comparator included only for changed pairs; other entries match October source exactly. Conditions below are known contract summaries, not exhaustive runtime validation.

## A.C · Chronicle and milestone announcements; 13 non-null entries of 30 quest slots; actual delivery and earned-reading conditions must be retained.

### C04

Status: matches historical release.

**Current EN**

Borin was forced to work on the Dark Lord’s still-unfinished winter retreat under the Lifebinder’s watch. Every skeleton the Lifebinder creates retains its identity.

**Current ES**

Borin fue obligado a trabajar en la residencia invernal del Dark Lord, todavía en obras y bajo la supervisión del Lifebinder. Todos sus esqueletos conservan su identidad.

---

### C05

Status: matches historical release.

**Current EN**

The merchant wagon at the stand behind Millhaven goes to the Flooded Marches. That's the way out of Greenwood; the forest paths won't take you across regions.

**Current ES**

La carreta del paradero detrás de Millhaven va a Flooded Marches. Para salir de Greenwood hay que tomarla: los senderos del bosque no llevan a la siguiente región.

---

### C06

Status: matches historical release.

**Current EN**

The Dark Lord is building a winter retreat for friends and future guests. The house is unfinished, but Thornfang and his wolves are already patrolling the wooded approaches.

**Current ES**

El Dark Lord construye una residencia invernal para recibir a amigos e invitados. La casa sigue en obras. Thornfang y sus lobos ya vigilan los accesos del bosque.

---

### C09

Status: matches historical release.

**Current EN**

Neri is free. At a completed Barracks, consult her through Rescued Specialists for Preparation Tonics, Companion Vitality and discipline resets.

**Current ES**

Neri está libre. Puedes consultar sus tónicos de preparación, la vitalidad de los compañeros y los reinicios de disciplinas en Especialistas rescatados de un cuartel terminado.

---

### C11

Status: matches historical release.

**Current EN**

Two Lantern Wraiths have fallen, but they return at night. For a nighttime departure from the Marches, the Wraiths blocking the ferry must first be cleared.

**Current ES**

Han caído dos Lantern Wraiths, pero aparecen de nuevo por la noche. Para zarpar de las Marismas de noche, primero hay que despejar de Wraiths la salida del ferry.

---

### C16

Status: matches historical release.

**Current EN**

Crag guards Ridge Tyrant's Treasury. Crown riders bunk near their armored direwolves' kennels. Treasury accounts record wages, stores and restrictions on workers.

**Current ES**

Crag custodia el Tesoro de Ridge Tyrant. Los jinetes duermen cerca de las perreras de sus lobos acorazados. Las cuentas registran salarios, provisiones y límites al personal.

---

### C18

Status: matches historical release.

**Current EN**

Silver and copper travel separately to Stonecross. The mint turns them into crowns bearing the Dark Lord’s portrait. Guards count the sealed crates before the wagons depart.

**Current ES**

Plata y cobre llegan por separado a Stonecross. La ceca acuña coronas con la imagen del Dark Lord. Los guardias cuentan las cajas selladas antes de partir.

---

### C20

Status: matches historical release.

**Current EN**

Supplies arrive with the convoy. Repair crews keep its wagons moving, and soldiers guard the ravine crossing on the way to the Ashen Warlord's checkpoint.

**Current ES**

El convoy trae suministros; las cuadrillas reparan las carretas y los soldados protegen el paso del barranco camino al puesto del Ashen Warlord.

---

### C21

Status: matches historical release.

**Current EN**

Eren is free. At Abyss Bastion, dragons are being raised for a royal air force that does not yet exist. Veyrith fiercely defends the plan as the way to secure peace from above.

**Current ES**

Eren está libre. Abyss Bastion cría dragones para una fuerza aérea de la Corona que aún no existe. Veyrith defiende el proyecto: cree que dominar el cielo protegerá la paz.

---

### C23

Status: matches historical release.

**Current EN**

In the Ashen Frontier, families rebuild beside roads repaired by the occupying army. Trade moves along those roads under the Ashen Warlord's guards and inspector.

**Current ES**

En Ashen Frontier, las familias reconstruyen casas junto a caminos reparados por el ejército ocupante. Por allí circulan mercancías bajo control del Ashen Warlord y su inspector.

---

### C24

Status: matches historical release.

**Current EN**

Behind Emberwatch, the civilian dragon landing offers passage to Dark Crown. Abyss Bastion's dragons belong to the military project, not the passenger route.

**Current ES**

Detrás de Emberwatch está el embarcadero de dragones civiles con servicio a Dark Crown. Los dragones de Abyss Bastion pertenecen al proyecto militar, no a esa ruta de pasajeros.

---

### C29

Status: matches historical release.

**Current EN**

Rations enter Crownwatch under Cindermaw’s seal. The Crown also pays specialists drafted into service. The wages are real; refusing the assignment is another matter.

**Current ES**

Las raciones llegan a Crownwatch con el sello de Cindermaw. La Corona también paga a los especialistas reclutados a la fuerza. Cobrar no significa que puedan negarse.

---

### C30

Status: matches historical release.

**Current EN**

FINAL APPROACH · Tovan and Vera are free · The Dark Lord waits beyond the fortress gate

**Current ES**

TRAMO FINAL · Tovan y Vera están libres · El Dark Lord espera tras la puerta de la fortaleza

---

## A.P · Keeper/Neri dialogue and ledger interactions; exact menu conditions to be verified per entry.

### P01

Status: matches historical release. Keeper before Neri rescue; verify exact menu state on review

**Current EN**

“My books are soaked. Neri knows how to preserve them, and I cannot do her work for her. Free her; then we can speak of keeping the Archive standing.”

**Current ES**

«Mis libros están empapados. Neri sabe cómo conservarlos, y yo no puedo hacer su trabajo. Libérala; después hablaremos de cómo salvar el Archivo».

---

### P02

Status: matches historical release. Keeper after Neri rescue, pact offer; verify exact menu state

**Current EN**

“Neri is free. Good. Give me your word that you will protect the Archive and let her restore the records by choice. In return, I will answer your questions as best I can.”

**Current ES**

«Neri está libre. Bien. Dame tu palabra de que protegerás el Archivo y dejarás que ella restaure los libros por voluntad propia. A cambio, responderé tus preguntas lo mejor que pueda».

---

### P03

Status: matches historical release. Keeper Archive counsel; verify access route

**Current EN**

“Ask what you please. The books have survived the flooding so far; they can endure a few questions.”

**Current ES**

«Pregunta lo que quieras. Los libros han resistido la inundación hasta ahora; también aguantarán unas cuantas preguntas».

---

### P04

Status: matches historical release. Neri voluntary Archive restoration/pact context; mixed speech and stage direction

**Current EN**

“I came back because I chose to. The damp books still need work, and I know how to do it.” Neri turns toward the volumes. Her tonics and training remain available.

**Current ES**

«He vuelto porque he querido. Esos libros siguen húmedos y todavía queda mucho por hacer. Sé cómo cuidarlos». Neri se vuelve hacia los volúmenes. Sigue ofreciendo sus tónicos y su entrenamiento.

---

### P05

Status: matches historical release. Keeper confession, evidence-only

**Current EN**

“You have read my seal. I proposed capturing the specialists; I will not pretend otherwise. When the lower shelves flooded, I exchanged another captive for Neri's help preserving the books. Protect these records, and I will share what I know.”

**Current ES**

«Has visto mi sello. Yo propuse capturar a los especialistas, y no pienso negarlo. Cuando se inundaron los estantes inferiores, entregué a otro cautivo a cambio de la ayuda de Neri para salvar los libros. Protege estos registros y compartiré contigo lo que sé».

---

### P06

Status: matches historical release. Keeper signed ledger; preserve evidence interaction

**Current EN**

“Proposal: Take the land’s specialists into our custody. This recommendation is mine.
Later entry: I have exchanged another captive for Neri. Her knowledge is needed to preserve the water-damaged records.
— Drowned Keeper”

**Current ES**

«Propuesta: poner bajo nuestra custodia a los especialistas del territorio. Esta recomendación es mía.
Anotación posterior: he entregado a otro cautivo a cambio de Neri. Necesitamos su experiencia para conservar los registros dañados por el agua.
— Drowned Keeper»

---

### P07

Status: matches historical release. Neri greeting, resource-mode mana-enabled

**Current EN**

“I have Preparation Tonics and teach Ranger field support. Tell me what you need before you leave.”

**Current ES**

«Tengo tónicos de preparación y enseño técnicas de apoyo a los exploradores. Dime qué necesitas antes de partir».

---

## A.D · Dungeon narrative, existing entry/discovery or inspection routes.

### D01

Status: later source change; provenance/approval to reconcile.

**Current EN**

The Lifebinder brought his skeleton work crews to this old crypt; they were not raised from its graves. Their tools and pay records lie beside the unfinished guest rooms. A building plan shows six places set at the winter table.

**Current ES**

El Lifebinder trajo sus cuadrillas de esqueletos a esta antigua cripta; no los levantó de sus tumbas. Sus herramientas y registros de pago están junto a las habitaciones para invitados todavía en obras. En los planos de la residencia de invierno aparece una mesa con seis asientos.

**Historical EN (October 24; do not restore automatically)**

An old ossuary opens onto guest rooms still under construction. A building plan shows six places set at the winter table.

**Historical ES (October 24; do not restore automatically)**

El antiguo osario da paso a habitaciones para invitados todavía sin terminar. En los planos de la residencia de invierno aparece una mesa con seis asientos.

---

### D02

Status: matches historical release.

**Current EN**

Garun's geometric mark appears on roads and settlements he helped design. At Colossus Mine, he inspects the Ogre wardens and structural supports; Ridge Tyrant handles the wages. Beyond the forge, small machines and angular ornaments fill Garun's workshop.

**Current ES**

La marca geométrica de Garun aparece en caminos y asentamientos que ayudó a diseñar. En Colossus Mine, él inspecciona a los guardianes ogros y los soportes de la mina; Ridge Tyrant se encarga de los salarios. Más allá de la forja, el taller de Garun está lleno de máquinas pequeñas y adornos angulosos.

---

### D03

Status: matches historical release.

**Current EN**

Abyss Bastion is preparing equipment for dragon riders and maintains a hatchery for the planned royal air force. The launch platform is unfinished. Veyrith, the Dark Lord's purple personal mount, has no completed fleet to command yet.

**Current ES**

Abyss Bastion prepara equipo para jinetes de dragones y dispone de un criadero destinado a la futura fuerza aérea de la Corona. La plataforma de lanzamiento sigue en obras. Veyrith, el dragón púrpura que sirve de montura al Dark Lord, aún no tiene una flota terminada que comandar.

---

### D04

Status: matches historical release. Full passage only at private-quarters inspection; not first entry

**Current EN**

The Citadel of Ashes is Marshal Veyra’s academy and the headquarters of the Crown’s professional army. Its officers train soldiers from different peoples to follow the same drill. In Veyra’s quarters, parade uniform and cosmetics receive equally careful attention.

**Current ES**

La Ciudadela de las Cenizas es la academia de la mariscal Veyra y el cuartel general del ejército profesional de la Corona. Sus oficiales instruyen a soldados de distintos pueblos en una misma disciplina. En los aposentos de Veyra, el uniforme de gala y los cosméticos reciben el mismo cuidado.

---

## A.I · Occupied side interiors; existing discovery/inspection routes.

### I01

Status: later source change; provenance/approval to reconcile.

**Current EN**

These old fruit cellars now shelter Goblin families who came to Greenwood with Scornfang as his paid workforce. As work on the winter estate and changes at the Crypt progressed, the families moved into these old quarters. Here they keep bedrolls, games and nests for their young. Their preserves were bought with wages, not stolen.

**Current ES**

Estas antiguas bodegas de fruta albergan ahora a familias goblin que llegaron a Greenwood con Scornfang como trabajadores asalariados. Al avanzar las obras de la residencia de invierno y los cambios en la Cripta, las familias se trasladaron a estos viejos aposentos. Aquí tienen lechos, juegos y nidos para sus crías. Compraron sus conservas con sus salarios; no las robaron.

**Historical EN (October 24; do not restore automatically)**

These were once fruit cellars. Scornfang’s Goblin workers now have bedrolls, games and nests for their young here, having been displaced by the winter-estate project and the changes at the Crypt. Their preserves were bought with wages, not stolen.

**Historical ES (October 24; do not restore automatically)**

Aquí se guardaba fruta para el invierno. Ahora duermen y se reúnen las familias goblin que trabajan para Scornfang, desplazadas por las obras de la residencia y los cambios en la Cripta. Hay nidos para sus crías y conservas que pagaron con sus salarios.

---

### I02

Status: matches historical release.

**Current EN**

The watchhouse is partly flooded. Reed Beasts nest above the waterline, among fish racks and piles of shells. They have made shelter of the old military building.

**Current ES**

El antiguo puesto de vigilancia está inundado en parte. Las bestias del cañaveral anidan por encima del nivel del agua, entre secaderos de pescado y montones de conchas. El edificio les sirve de refugio.

---

### I03

Status: matches historical release.

**Current EN**

The Old Signal Keep is old, but its warning station still works. Ogre households gather around the hearth after their shifts. The mining gear is professional equipment, well maintained and supplied through the Crown; the stone seats and game table are theirs to use when work is done.

**Current ES**

La fortaleza de señales es antigua, pero sigue funcionando. Las familias ogro se reúnen alrededor del fogón al terminar la jornada. Sus herramientas de minería son equipo profesional, bien mantenido y abastecido por la Corona. Los asientos de piedra y la mesa de juego tienen tanto uso como los puestos de trabajo.

---

### I04

Status: matches historical release.

**Current EN**

The Orcs use the old shrine as a barracks, yet they continue to care for its surviving ritual furniture. They cook, drill and play games around it. Among the papers here are memoranda bearing Scornfang’s name, suggesting someone beyond the Frontier has taken an interest in preserving the site.

**Current ES**

Los orcos usan el antiguo santuario como cuartel, pero conservan y cuidan su mobiliario ritual. Cocinan, hacen prácticas militares y juegan junto a los objetos que quedan. Entre los papeles hay memorandos con el nombre de Scornfang: alguien de fuera de la región parece haberse interesado por conservar el lugar.

---

### I05

Status: matches historical release.

**Current EN**

The foundry's walls are damaged, but the forge is working. Crown soldiers eat and sleep near the repair benches, with weapons and equipment on racks between duties.

**Current ES**

Las paredes de la fundición están dañadas, pero la forja sigue funcionando. Los soldados de la Corona comen y duermen junto a los bancos de reparación; entre sus tareas, dejan armas y equipo en los armeros.

---

## A.L · Landmark descriptions and first discovery; existing earned-story routes.

### L01

Status: matches historical release.

**Current EN**

Bedrolls lie around the Goblin camp's cookfire. Crates, provisions and raiding supplies occupy the nearby shelter; the place is lived in between excursions.

**Current ES**

Alrededor de la hoguera del campamento goblin hay mantas para dormir. Bajo el cobertizo guardan cajas, provisiones y objetos de sus incursiones. Aquí también viven cuando no están fuera.

---

### L02

Status: matches historical release.

**Current EN**

Muddy nests and wallows cover this bank. Tracks run between the water and feeding ground; the Mire creatures use the place as a home, not merely as an ambush point.

**Current ES**

La orilla está llena de nidos y revolcaderos en el barro. Las huellas van del agua a los lugares donde se alimentan. Para las criaturas del pantano, esta ribera también es su hogar.

---

### L03

Status: matches historical release.

**Current EN**

Mining tools rest near the Ogre household's communal hearth. Stone seats face the fire, where the Ogres gather to eat when the work is done.

**Current ES**

Las herramientas de minería quedan cerca del fogón comunal. Los asientos de piedra rodean el fuego, donde los ogros se reúnen para comer después del trabajo.

---

## A.K · Keeper historical records (first-person author perspective; do not substitute external narration).

### K01

Status: matches historical release.

**Current EN**

My maps show the Marches' principal waterways. Mirejaw knows bends and shallow channels they do not. His mud slows pursuers and helps his wounds close. Reedport and Fisher Camp still fish outside his territory; not every boat answers to him.

**Current ES**

Mis mapas recogen los principales canales de Flooded Marches. Mirejaw conoce recodos y pasos poco profundos que no aparecen en ellos. Su fango frena a los perseguidores y favorece su recuperación. Reedport y Fisher Camp siguen pescando fuera de sus dominios; no todas las barcas responden ante él.

---

### K02

Status: matches historical release.

**Current EN**

Ridge Tyrant can produce a figure for almost anything he argues: wages, repaired roads, minted crowns, caravans delivered. His title is Master of Coin; in practice, he directs the Crown’s economy and finances. Paying the specialists pressed into service was his proposal. They receive wages even when they cannot refuse the assignment. His contracted archers protect payrolls and mineral shipments, sometimes far beyond Ironroot. I keep copies of his accounts. One advantage of figures is that you can check them.

**Current ES**

Ridge Tyrant siempre tiene una cifra a mano: salarios pagados, caminos reparados, coronas acuñadas, caravanas llegadas a destino. Es el Maestro de la Moneda, pero en la práctica dirige la economía y las finanzas de la Corona. Fue idea suya pagar también a los especialistas reclutados sin posibilidad de negarse. Sus arqueros contratados protegen las nóminas y los cargamentos de mineral, incluso lejos de Ironroot. Conservo copias de sus libros. Al menos las cifras permiten comprobar sus argumentos.

---

### K03

Status: matches historical release.

**Current EN**

Veyra guarded the coastal roads before joining our company. She trained Goblins, Ogres, Humans and other irregular troops to drill together, maintain their equipment and take pride in their uniforms. Even as marshal, she still trains Crown soldiers herself. She still practices cosmetology; in her view, something useful should also look right. Garun shares her interest in design. I have heard their conversations on workmanship and proportion at length. She is loyal to the Dark Lord and wary of politics. Yet if his throne stood empty, her officers and disciplined garrisons could put the provinces under her command. I doubt she would enjoy governing them; a military administration might nevertheless be the result.

**Current ES**

Antes de viajar con nuestra compañía, Veyra vigilaba los caminos de la costa. Enseñó a goblins, ogros, humanos y otras tropas irregulares a marchar juntos, cuidar el equipo y llevar el uniforme con orgullo. Aun siendo mariscal, sigue instruyendo personalmente a soldados de la Corona. Sigue ejerciendo la cosmetología y sostiene que lo útil también debe tener buen aspecto. Garun comparte su interés por el diseño; he escuchado sus discusiones sobre materiales y proporciones durante horas. Es leal al Dark Lord y desconfía de la política. Si el trono quedara vacío, sus oficiales y guarniciones disciplinadas podrían poner las provincias a sus órdenes. Dudo que disfrutara gobernándolas; aun así, podría terminar imponiéndose una administración militar.

---

### K04

Status: matches historical release.

**Current EN**

The Dark Lord appointed Cindermaw because he could organize Ash beasts and administer territory. Crownwatch, Ash Refuge, the Ruined Foundry, roads and supply lines fall under his ministry. These services provide food and shelter and employ paid workers. Some specialists serve by conscription, not choice. Cindermaw co-manages the Treasury with Dreadmaw, who guards its Inner Vault. The Treasury accounts record Vera’s wages as Master Smith and the restrictions imposed on her while captive. Those wages did not give her permission to leave.

**Current ES**

El Dark Lord nombró a Cindermaw por su capacidad para organizar a las bestias de ceniza y administrar territorios. Crownwatch, Ash Refuge, la Fundición en Ruinas, las carreteras y los suministros dependen de su ministerio. Estos servicios proporcionan alimentos y alojamiento y emplean personal remunerado. Algunos especialistas sirven por reclutamiento forzoso, no por elección propia. Cindermaw comparte la administración del Tesoro con Dreadmaw, guardián de la cámara interior. Las cuentas del Tesoro registran el sueldo de Vera como maestra herrera y las restricciones que le impusieron durante su cautiverio. Cobrar no le daba permiso para marcharse.

---

### K05

Status: matches historical release.

**Current EN**

My records list fish shipments from Reedport, wages paid in Ironroot, Crown taxes and guarded transfers of specialists conscripted into paid service. All travel along the roads the Crown maintains.

**Current ES**

Mis registros incluyen envíos de pescado desde Reedport, salarios pagados en Ironroot, impuestos de la Corona y traslados custodiados de especialistas reclutados a la fuerza, aunque reciban sueldo. Todo pasa por los caminos que mantiene la Corona.

---

### K06

Status: matches historical release.

**Current EN**

The Lantern Wraiths left Ironroot when the mines and mint became intolerable to them. They study and help with my records now, and I still remind them to watch their lanterns. They are none too pleased with the flood, whose cause I cannot explain. I am glad they have friends outside these shelves. Cindermaw and Dreadmaw are fond of them, and they return that affection. They visit when duty allows.

**Current ES**

Los Lantern Wraiths dejaron Ironroot porque ya no soportaban las minas ni la casa de moneda. Ahora estudian en el Archivo y me ayudan con los registros. Todavía tengo que recordarles que vigilen sus faroles. La inundación les desagrada tanto como a mí, aunque sigo sin saber qué la causó. Me alegra que tengan amigos fuera de estos estantes. Cindermaw y Dreadmaw les tienen cariño, y el afecto es mutuo; se visitan cuando sus obligaciones lo permiten.

---

### K07

Status: matches historical release.

**Current EN**

Thornfang trained as a Crown wilderness scout in professional canine handling, recall, scent work and pack welfare. He patrols the approaches to the Dark Lord's winter estate. Mira has accompanied these patrols as a paid instructor, though her service came without the freedom to leave. When a fight breaks off, he leads his pack toward the den. His tracks remain visible along the woodland paths.

**Current ES**

Thornfang fue explorador de la Corona y recibió formación en manejo de cánidos, respuesta a la llamada, trabajo olfativo y bienestar de la manada. Patrulla los accesos a la residencia invernal del Dark Lord. Mira ha acompañado estas patrullas como instructora remunerada, aunque no tenía libertad para marcharse. Si abandona un combate, conduce a los suyos hacia la guarida. Sus huellas siguen marcadas en los senderos.

---

### K08

Status: matches historical release.

**Current EN**

The Lifebinder and I traveled with the Dark Lord long before these garrisons. His work combines mortuary science and thanatology with the conservation and reuse of buildings. His skeletons endure and remain aware; they are not living people restored to life. I refuse to confuse the two, particularly when I record their names and allegiances. The Lifebinder’s bindings sustain work on the still-unfinished winter estate; Borin was compelled to contribute to its construction.

**Current ES**

El Lifebinder y yo viajamos con el Dark Lord mucho antes de estas guarniciones. Su oficio reúne ciencias mortuorias y tanatología con conservación y reutilización de edificios. Sus esqueletos perduran y conservan la conciencia; no son personas devueltas a la vida. Me niego a confundir ambas cosas, sobre todo al registrar sus nombres y lealtades. Las ataduras del Lifebinder sostienen las obras de la residencia invernal, todavía inconclusa; Borin fue obligado a participar en su construcción.

---

### K09

Status: matches historical release.

**Current EN**

I belonged to the Dark Lord’s traveling company before I settled in the Archive. These days I keep records, sit on the council and fish when my duties allow. I drowned long ago; that is how I came by my name. The flooding of these shelves is a later calamity, and its cause remains unknown to me. Neri knows what can be done to preserve the damaged books.

**Current ES**

Viajé con la antigua compañía del Dark Lord antes de instalarme en el Archivo. Ahora llevo los registros, participo en el consejo y, cuando las obligaciones me dejan, voy a pescar. Me ahogué hace muchos años; de ahí viene mi nombre. La inundación que amenaza estos libros ocurrió mucho después y todavía desconozco su causa. Neri sabe cómo conservar los volúmenes dañados.

---

### K10

Status: matches historical release.

**Current EN**

I knew Garun the Firstborn as our Ogre Bastion. During one expedition he held a collapsing mountain gate long enough to save the company. Garun has designed roads, bridges and fortresses, but perhaps his most remarkable work was himself. He designed his own stone body, fitted around a luminous heartstone, with golden eyes, an angular shell and a separate diamond core. All his own work. He would still rather inspect a bridge than endure another council meeting about construction.
At Colossus Mine, Ogre wardens and Crown riders on armored direwolves guard the site; the riders' bunks and their mounts' kennels share the working quarters. Ridge Tyrant, his captain and the crews manage the Mine’s accounts, wages and daily production. Garun is well paid, though the Mine has expenses he must meet. He spends spare crowns on little machines, strange ornaments and architectural experiments. I confess I enjoy seeing what he brings back.
The Mine’s records show fair payment for Dara’s repairs and unusual commissions, alongside the limited movement she could negotiate and Garun’s power to deny her departure while captive. Garun trusts the Dark Lord and is comfortable here; the Mine is his workshop and refuge as much as his post. Should the throne stand empty, the roads, strongholds and labor under his control could make him powerful. I suspect he would try to keep people safe by directing their movement. Whether they would welcome such protection is another matter.

**Current ES**

Conocí a Garun el Primogénito como nuestro Bastión ogro. Durante una expedición sostuvo una puerta de montaña que se venía abajo el tiempo suficiente para salvar a la compañía. Garun ha diseñado caminos, puentes y fortalezas, pero quizás su obra más extraordinaria fue su propio cuerpo. Lo diseñó en piedra, con las piezas ensambladas alrededor de una piedra del corazón luminosa, ojos dorados, una coraza angulosa y un núcleo de diamante independiente. Todo obra suya. Todavía prefiere inspeccionar un puente antes que soportar otra sesión del consejo sobre obras.
En Colossus Mine, guardianes ogros y jinetes de la Corona montados en lobos terribles acorazados custodian el recinto. Los dormitorios de los jinetes y las perreras de sus monturas comparten las dependencias de trabajo. Ridge Tyrant, su capitán y las cuadrillas se encargan de las cuentas, los salarios y la producción diaria de la mina. Garun cobra bien, aunque también debe afrontar los gastos de la mina. Gasta las coronas que le sobran en pequeñas máquinas, adornos extraños y experimentos arquitectónicos. Confieso que disfruto viendo lo que trae.
Las cuentas de la mina muestran los pagos justos por las reparaciones y los encargos de Dara, junto con la libertad de movimiento limitada que podía negociar y la facultad de Garun de impedirle salir durante su cautiverio. Garun confía en el Dark Lord y se encuentra cómodo aquí; la mina es tanto su taller y refugio como su destino. Si el trono quedara vacío, sus caminos, fortalezas y trabajadores podrían darle un poder considerable. Sospecho que intentaría proteger a la gente decidiendo por dónde puede moverse. Otra cuestión sería si esa protección le resultaría bienvenida a quienes la reciben.

---

### K11

Status: matches historical release.

**Current EN**

The Ashen Warlord commands the Orc warbands occupying the Frontier. Reports arriving here describe repaired crossings, supplied checkpoints and caravans reaching Emberwatch again. His patrols inspect the roads, collect Crown taxes and enforce military orders in occupied settlements. Work is paid; specialists recruited by force cannot simply walk away from their posts. Cinder Warlord inspects those routes for him. The approaches to Abyss Bastion’s unfinished air works remain guarded. Trade has resumed under military supervision.

**Current ES**

El Ashen Warlord dirige las bandas orcas que ocupan la Frontera. Los informes que llegan al Archivo hablan de pasos reparados, puestos abastecidos y caravanas que vuelven a Emberwatch. Sus patrullas inspeccionan los caminos, recaudan impuestos de la Corona y hacen cumplir las órdenes militares en los asentamientos ocupados. El trabajo se paga, pero los especialistas reclutados a la fuerza no pueden abandonar su puesto sin más. Cinder Warlord inspecciona las rutas en su nombre. Los accesos a las obras aéreas de Abyss Bastion siguen vigilados. El comercio ha vuelto, bajo mando militar.

---

### K12

Status: matches historical release.

**Current EN**

I remember Veyrith carrying the Dark Lord during our travels: a purple dragon, proud, disciplined and loyal. I see no reason to think the years have made him less so. He defends the proposed royal air force fiercely, convinced that control of the sky can secure the peace below. The hatchery, harness stations and launch platform at Abyss Bastion are being prepared for that purpose. The platform is unfinished, and there is no completed fleet yet.

**Current ES**

Recuerdo a Veyrith llevando al Dark Lord en nuestros viajes: un dragón púrpura, orgulloso, disciplinado y leal. No encuentro motivos para pensar que los años le hayan cambiado el carácter. Defiende con firmeza la futura fuerza aérea de la Corona, convencido de que dominar el cielo puede proteger la paz en tierra. Con ese fin se preparan el criadero de dragones, los puestos de arneses y la plataforma de lanzamiento de Abyss Bastion. La plataforma sigue en obras y la flota todavía no existe.

---

### K13

Status: matches historical release.

**Current EN**

I traveled with the Dark Lord through victories that some towns celebrated and others mourned. There came a day when the last command from outside never received a successor. He made his own decisions then. Rival peoples began trading under his peace, and Crown roads now link more of the realm. Those roads also carry soldiers, tax revenues and specialists pressed into paid service.
He says, ‘Freedom has a price.’ I wrote that down. The accounts record wages for posts whose occupants cannot freely refuse the assignment.

**Current ES**

Viajé con el Dark Lord en campañas que unas aldeas celebraron y otras lloraron. Llegó un día en que dejaron de recibirse órdenes de fuera. Desde entonces tomó sus propias decisiones. Pueblos antes enfrentados empezaron a comerciar bajo su paz y los caminos de la Corona hoy conectan más lugares. Por esos caminos también circulan soldados, recaudaciones de impuestos y especialistas incorporados al servicio por la fuerza, aunque reciban sueldo.
Él dice: «La libertad tiene un precio». Lo anoté. En los libros constan los salarios de quienes no pueden elegir libremente si aceptan el puesto.

---

## A.R · Keeper regional records; preserve optional evidence-only supplements.

### R01

Status: matches historical release.

**Current EN**

My Greenwood records begin with Millhaven, Orchard Hamlet and the working mill, among farms and woodland roads. At the Forest Crypt, the Lifebinder—one of my old companions—oversees the Dark Lord’s unfinished winter residence. He works with skeletons who endure and remain aware, although they are not alive again. Every skeleton retains an identity; some still use their former names and loyalties.

**Current ES**

Mis registros de Greenwood comienzan en Millhaven, Orchard Hamlet y el molino, entre tierras de cultivo y caminos del bosque. En Forest Crypt, el Lifebinder —que viajó conmigo hace años— supervisa la residencia de invierno del Dark Lord, todavía inconclusa. Trabaja con esqueletos que perduran y conservan la conciencia, aunque no han vuelto a la vida. Todos conservan su identidad; algunos mantienen sus nombres y lealtades de antes.

---

### R02

Status: matches historical release.

**Current EN**

The Dark Lord seized Ironroot's silver-bearing and copper-bearing mountains long ago. Quarry Outpost retains its old name, though its workings now sort the ore sent to Stonecross. Silver and copper move separately under guard; the mint strikes crowns with the Dark Lord's portrait, and the Master of Coin records the wages and shipments. I compare incoming ore with the mint's output. Some residents welcome the reliable work. Others resent Crown ownership. Away from the roads, wolves hunt while Ogre households cook, work stone and gather at their hearths.

**Current ES**

Hace mucho que el Dark Lord se apoderó de las montañas de Ironroot que contienen plata y cobre. Quarry Outpost conserva su antiguo nombre, aunque sus explotaciones clasifican el mineral que llega a Stonecross. La plata y el cobre viajan por separado, bajo escolta; la ceca acuña coronas con el retrato del Dark Lord y el Maestro de la Moneda registra salarios y cargamentos. Yo cotejo las cargas con la producción de la ceca. Hay habitantes que agradecen el trabajo estable; otros rechazan que las montañas pertenezcan a la Corona. Lejos de los caminos cazan los lobos, mientras las familias ogro cocinan, trabajan la piedra y se reúnen junto al fuego.

---

### R03

Status: matches historical release.

**Current EN**

Reports from the Ashen Frontier describe red poppies on disturbed earth and pale-trunk saplings rising among cooled ash and old blast scars. Gardens are returning beside damaged walls; the ravine and old battle sites remain scarred. Emberwatch and Burned Hamlet rebuild under the Warlord’s rule. The repaired crossings carry food and trade, while inspections and taxes remain enforced. Specialists pressed into Crown service receive wages, but cannot refuse their appointments. The Ruined Shrine barracks, the forts, the night Stalkers’ hold and the guarded route to Abyss Bastion remain parts of that occupation.

**Current ES**

Los informes de Ashen Frontier mencionan amapolas rojas en tierra removida y árboles jóvenes, de tronco claro, entre la ceniza fría y las marcas de antiguas explosiones. Hay huertos junto a muros dañados; el barranco y los viejos campos de batalla siguen mostrando las heridas. Emberwatch y Burned Hamlet se reconstruyen bajo el gobierno del Warlord. Por los pasos reparados circulan comida y mercancías; siguen las inspecciones y los impuestos. Los especialistas reclutados a la fuerza reciben salario, pero no pueden rechazar su destino. El cuartel de Ruined Shrine, los fuertes, el refugio de los Stalkers nocturnos y la ruta vigilada a Abyss Bastion pertenecen a la misma ocupación.

---

### R04

Status: matches historical release.

**Current EN**

Crownwatch maintains homes, guarded transport and roads. The Citadel, Cindermaw's ministry and the barracks enforce Crown authority. Near the lava channels, heat exchangers and insulated flues carry volcanic warmth to glass and ceramic kilns, drying rooms, public baths and rooms used in winter. The Ruined Foundry and the fortress roads employ paid crews. At the Crystal Deposit, workers extract valuable crystals and prepare them for shipment. These are all part of the Crown's functioning economy. The records also list taxes and wages paid to specialists conscripted into posts they cannot refuse.

**Current ES**

Crownwatch mantiene viviendas, transporte vigilado y caminos. La Ciudadela, el ministerio de Cindermaw y los cuarteles hacen cumplir la autoridad de la Corona. Cerca de los cauces de lava, intercambiadores y conductos aislados llevan calor a hornos de vidrio y cerámica, secaderos, baños públicos y salas usadas en invierno. La Fundición en Ruinas y los caminos de la fortaleza emplean cuadrillas remuneradas. En el Yacimiento de Cristales, los trabajadores extraen cristales valiosos y preparan los cargamentos. Todo forma parte de la economía de la Corona. Los registros consignan también impuestos y salarios de especialistas reclutados a la fuerza para puestos que no pueden rechazar.

---

### R05

Status: matches historical release.

**Current EN**

Reedport and Fisher Camp live by fishing, while Mirejaw, Reed Beasts and night Wraiths occupy their own parts of Flooded Marches. I keep the Archive's records and serve on the council; I fish when my duties allow. I drowned long before the flood now threatening these shelves, and I still do not know what caused the later disaster. Neri can preserve the damaged books; those removed from the water and the supplies outside show how much work remains.

**Current ES**

En Reedport y Fisher Camp se vive de la pesca; Mirejaw, las bestias del cañaveral y los Wraiths nocturnos ocupan otras zonas de Flooded Marches. Llevo los registros del Archivo y formo parte del consejo; también pesco cuando mis obligaciones me lo permiten. Me ahogué mucho antes de la inundación que hoy amenaza estos estantes, y todavía desconozco su causa. Neri puede conservar los libros dañados; los volúmenes sacados y los materiales de restauración del exterior muestran cuánto queda por hacer.

---

## A.M · Finale, rest and credits; preserve actual earned triggers.

### M01

Status: matches historical release. Throne claim; never reveal early

**Current EN**

Seven marks are cut into the throne: one for the ruler and six for the companions who traveled beside him. Your hand fits the last. You recognize the mark of your old company. You were its missing sixth companion.

**Current ES**

Siete marcas están talladas en el trono: una del gobernante y seis de sus antiguos compañeros. Tu mano encaja en la última. Reconoces la señal de tu vieja compañía. Eras el sexto integrante que faltaba.

---

### M02

Status: matches historical release. Final Rest completed

**Current EN**

At last, you can rest. The Crown is yours, and the war is over.

**Current ES**

Por fin puedes descansar. La Corona es tuya y la guerra ha terminado.

---

### M03

Status: matches historical release. Credits at existing completion transition

**Current EN**

THE OLD WAR IS OVER
The creatures return to their homes.
So I Became the Dark Lord’s Problem
Thank you for playing.

**Current ES**

LA ANTIGUA GUERRA HA TERMINADO
Las criaturas regresan a sus hogares.
So I Became the Dark Lord’s Problem
Gracias por jugar.

---

## A.S · Conditional supplements and derived excerpt

### R05_append

Status: matches historical release. Keeper evidence-only append, keeperEvidence

**Current EN**

You have read the document bearing my seal. I proposed capturing the specialists, and I exchanged another captive for Neri’s work in this Archive.

**Current ES**

Has leído el documento con mi sello. Yo propuse capturar a los especialistas y entregué a otro cautivo a cambio del trabajo de Neri en este Archivo.

---

### P07_nomana

Status: matches historical release. Neri greeting, resource-mode mana-disabled

**Current EN**

“I have Preparation Tonics. I can train your Rangers' healing support, strengthen companion vitality and help you reset spent discipline points. The prices and limits are on the service list.”

**Current ES**

«Tengo tónicos de preparación. Puedo mejorar las habilidades de curación de tus exploradores, fortalecer la vitalidad de los compañeros y ayudarte a reiniciar puntos de disciplina ya gastados. Los precios y límites están en la lista de servicios».

---

### Throne_Keeper

Status: matches historical release. Keeper testimony only after throneClaimed

**Current EN**

I kept a record of the last command our company received from outside. The seven marks on the throne belong to the Dark Lord and the six companions who traveled with him. One of those marks is yours.

**Current ES**

Conservé un registro de la última orden que recibió nuestra compañía desde fuera. Las siete marcas del trono corresponden al Dark Lord y a los seis compañeros que viajamos con él. Una de esas marcas te pertenece.

---

### D04_entrance

Status: matches historical release. Derived exact entrance excerpt, not independent literary entry

**Current EN**

The Citadel of Ashes is Marshal Veyra’s academy and the headquarters of the Crown’s professional army. Its officers train soldiers from different peoples to follow the same drill.

**Current ES**

La Ciudadela de las Cenizas es la academia de la mariscal Veyra y el cuartel general del ejército profesional de la Corona. Sus oficiales instruyen a soldados de distintos pueblos en una misma disciplina.

---

## B. Post-master literary surfaces captured from menus.js

Source: [menus.js](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/ece55b0b4a3dedb091068231fa0e50178e3bdf43/src/prototype/menus.js), blob 2d5b4bf2a80e4e0a5f43794e85c7348f573f69b6. These 55 source pairs are outside the original N1 catalog. Retain current text exactly; later owner acceptance and delivery evidence are separate. All pending second-pass review.

## B.siteBriefings

### siteBriefings / supply-vale

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Scornfang's Goblins record what they remove, repair, or preserve from the Forest Crypt. He wants the Dark Lord's winter retreat built without erasing the old place's history.

**Current ES**

Los goblins de Scornfang llevan aquí el registro de lo que retiran, reparan o conservan de la Cripta del Bosque. Él quiere construir la residencia invernal sin borrar la historia del lugar.

---

### siteBriefings / supply-march

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Mooring posts carry marks for high water. Direjaw's guards watch this landing and the provisions crossing Mirejaw's marsh channels.

**Current ES**

Los postes de amarre tienen marcas de las crecidas. Los guardias de Direjaw vigilan el embarcadero y las provisiones que cruzan los canales de Mirejaw.

---

### siteBriefings / supply-highlands

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Crag Tyrant's Treasury is a guarded household as well as a store. Armored direwolf riders wait beside coin chests and shipment ledgers.

**Current ES**

El Tesoro de Crag Tyrant es tanto una residencia vigilada como un almacén. Jinetes sobre lobos terribles acorazados custodian cofres y registros de envíos.

---

### siteBriefings / supply-crown

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Grain, fish and livestock wagons pass beneath the seals of Agriculture and Interior. Dreadmaw guards the Inner Vault of the Treasury he shares with Cindermaw.

**Current ES**

Carros de grano, pescado y ganado pasan bajo los sellos de Agricultura e Interior. Dreadmaw guarda la cámara interior del Tesoro que comparte con Cindermaw.

---

### siteBriefings / crypt

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Old burial stone stands among new scaffolds. The Forest Crypt is being converted into the Dark Lord's unfinished winter retreat.

**Current ES**

La piedra funeraria antigua asoma entre nuevos andamios. La Cripta del Bosque se está convirtiendo en la residencia invernal, todavía inacabada, del Dark Lord.

---

### siteBriefings / archive

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Wet books, raised shelves and drying racks crowd the Sunken Archive's entrance. Someone inside is fighting to save the collection.

**Current ES**

Libros mojados, estantes elevados y tendederos de páginas llenan la entrada de Sunken Archive. Alguien dentro intenta salvar la colección.

---

### siteBriefings / mine

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Ore carts and repair benches line Colossus Mine's approach. Ogre wardens and Crown riders on armored direwolves guard the deeper workings.

**Current ES**

Vagonetas de mineral y bancos de reparación bordean la entrada de Colossus Mine. Ogros guardianes y jinetes de la Corona sobre lobos terribles acorazados protegen las galerías interiores.

---

### siteBriefings / abyss

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

An unfinished launch platform rises above dragon harness stations and hatchery sheds. Veyrith's military air project is still taking shape.

**Current ES**

Una plataforma de despegue inacabada se eleva sobre los arneses y las instalaciones de cría de dragones. La fuerza aérea de Veyrith sigue en preparación.

---

### siteBriefings / citadel

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Mixed ranks of Goblins, Ogres and Humans drill behind the Citadel walls. Marshal Veyra's banners fly over the parade ground.

**Current ES**

Filas de goblins, ogros y humanos se entrenan tras los muros de la Ciudadela. Los estandartes de la mariscal Veyra ondean sobre el patio de armas.

---

### siteBriefings / side-vale-cellars

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

The old orchard cellars still show the marks of fruit storage, though the orchard now uses newer buildings.

**Current ES**

Las viejas bodegas conservan huellas del almacenamiento de fruta, aunque el huerto ya utiliza edificios más nuevos.

---

### siteBriefings / side-march-watchhouse

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Reed Beasts have made a home in a waterlogged human watchhouse along the marsh routes.

**Current ES**

Las bestias del carrizal se han instalado en una antigua garita humana anegada junto a los caminos de las marismas.

---

### siteBriefings / side-highlands-signal

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

A ridge-top signal keep still watches the roads between Ironroot's ore workings and settlements.

**Current ES**

Una fortaleza de señales en lo alto de la cresta aún vigila los caminos entre las minas y los poblados de Ironroot.

---

### siteBriefings / side-frontier-shrine

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Orc soldiers have taken quarters in an old shrine beside the occupied Frontier's military road.

**Current ES**

Soldados orcos han ocupado un antiguo santuario junto al camino militar de la Frontera.

---

### siteBriefings / side-crown-foundry

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

Warm air escapes the foundry flues. Inside, Crownguards defend the furnaces and the finished stock.

**Current ES**

De los respiraderos de la fundición sale aire caliente. Dentro, los guardias de la Corona defienden los hornos y las mercancías terminadas.

---

### siteBriefings / thorn-homestead

Entrance menu observation, keyed by site/family; not necessarily the same as earned scene reading.

**Current EN**

A worn Crown scout's badge hangs beside a whistle. The rail by the doorway is scratched at hound height, and a bowl of fresh water stands nearby.

**Current ES**

Una insignia gastada de explorador de la Corona cuelga junto a un silbato. La baranda de la entrada tiene arañazos a la altura de los sabuesos, y cerca hay un cuenco con agua fresca.

---

## B.rescueBriefings

### rescueBriefings / thorn

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

Thornfang, a former Crown scout, keeps Millhaven's instructor Mira with him on patrol. Free her to train your second skill.

**Current ES**

Thornfang, antiguo explorador de la Corona, lleva vigilada a Mira durante sus patrullas. Libérala para aprender tu segunda habilidad.

---

### rescueBriefings / crypt

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

The Lifebinder is converting the Forest Crypt into the Dark Lord's winter retreat with aware skeleton workers and the captive smith Borin. Free Borin to improve your equipment.

**Current ES**

El Lifebinder convierte la Cripta del Bosque en residencia invernal con obreros esqueléticos conscientes y el herrero cautivo Borin. Libera a Borin para mejorar tu equipo.

---

### rescueBriefings / mire

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

Mirejaw knows the marsh channels and holds combat instructor Sela in his territory. Free her to expand your training.

**Current ES**

Mirejaw conoce los canales de las marismas y retiene a la instructora Sela en su territorio. Libérala para ampliar tu entrenamiento.

---

### rescueBriefings / archive

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

The Drowned Keeper is forcing alchemist Neri to preserve the Sunken Archive's water-damaged records. Free her to restore her independence and unlock her services.

**Current ES**

El Drowned Keeper obliga a la alquimista Neri a salvar los registros dañados por el agua. Libérala para devolverle su libertad y acceder a sus servicios.

---

### rescueBriefings / ridge

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

The Ridge Tyrant is Ironroot's Master of Coin. He holds instructor Orin at his mountain watchtower; free Orin for more training.

**Current ES**

Ridge Tyrant es el Maestro de la Moneda de Ironroot. Retiene al instructor Orin en su atalaya; libéralo para continuar tu entrenamiento.

---

### rescueBriefings / mine

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

Garun the Stone Colossus guards a working mine that is also his workshop. Smith Dara receives wages there, but cannot leave. Free her to improve your gear.

**Current ES**

Garun, el Coloso de Piedra, custodia una mina que también usa como taller. La herrera Dara cobra por su trabajo, pero no puede marcharse. Libérala para mejorar tu equipo.

---

### rescueBriefings / warlord

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

The Ashen Warlord governs the occupied Frontier, where repaired roads come with compulsory inspections. Free instructor Lyss from his checkpoint.

**Current ES**

Ashen Warlord gobierna la Frontera ocupada, donde los caminos reparados también traen inspecciones obligatorias. Libera a Lyss de su puesto de control.

---

### rescueBriefings / abyss

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

Veyrith is preparing the Dark Lord's unfinished military air force at Abyss Bastion. Free runewright Eren from the project.

**Current ES**

Veyrith prepara la fuerza aérea militar del Dark Lord en Abyss Bastion, todavía inacabada. Libera al artesano de runas Eren.

---

### rescueBriefings / cindermaw

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

Cindermaw runs the Interior and Welfare ministry with captive smith Vera at his side. Free her to gain the final equipment improvements.

**Current ES**

Cindermaw dirige Interior y Bienestar y obliga a la herrera Vera a acompañarlo. Libérala para acceder a las últimas mejoras de equipo.

---

### rescueBriefings / citadel

Main Story rescue briefing, keyed by target; preserve objective and unlock semantics.

**Current EN**

Marshal Veyra commands the Crown's mixed-species standing army at the Citadel. Free instructor Tovan to complete your training.

**Current ES**

La mariscal Veyra dirige el ejército permanente de la Corona, formado por distintas especies. Libera a Tovan para completar tu entrenamiento.

---

## B.specialistFirstConversations

### specialistFirstConversations / thorn

Speaker: Mira. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:thorn; remote Barracks must not consume this dialogue.

**Current EN**

Thanks. I thought my feet would give out before that dog ever got tired! Thornfang paid me to inspect the winter estate and train its defenders. Whenever I tried to head back to Millhaven, his hounds turned me around. He's a trained scout; don't expect him to forget your last fight.

**Current ES**

Gracias. ¡Creí que mis pies se rendirían antes de que aquel perro se cansara! Thornfang me pagaba por inspeccionar la residencia invernal y entrenar a sus defensores. Cada vez que intentaba volver a Millhaven, sus sabuesos me hacían regresar. Es un explorador experto; no esperes que olvide vuestro último combate.

---

### specialistFirstConversations / crypt

Speaker: Borin. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:crypt; remote Barracks must not consume this dialogue.

**Current EN**

Good to be home. The Lifebinder had me helping turn the old Forest Crypt into a winter residence. His skeleton workers had opinions about what was changing. Scornfang's Goblins carefully moved old furnishings; he fought to preserve the stonework. And the Dark Lord wanted his guests comfortable, not reminded they were sleeping in a crypt. Fascinating job, if they'd let me leave.

**Current ES**

Qué gusto estar en casa. Ayudaba al Lifebinder a convertir la vieja Cripta del Bosque en una residencia invernal. Sus esqueletos tenían sus propias opiniones sobre las obras. Los goblins de Scornfang trasladaban con cuidado los objetos antiguos, y él insistía en conservar la piedra original. El Dark Lord quería que sus invitados estuvieran cómodos, no que sintieran que dormían en una cripta. Un trabajo fascinante... si me hubieran dejado volver a casa.

---

### specialistFirstConversations / mire

Speaker: Sela. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:mire; remote Barracks must not consume this dialogue.

**Current EN**

Thank you. I've taught all sorts, but Mirelings were a first. Try showing one how to defend itself when its first answer is to bite! Mirejaw knew those marshes better than any of us; he used shallow channels and mud to his advantage. Direjaw handled the guards and supplies. I'm glad to be back on dry ground.

**Current ES**

Gracias. He enseñado a gente de todo tipo, ¡pero nunca a mirelings! Intenta enseñarle a uno cómo defenderse cuando su primera respuesta es morder. Mirejaw conocía las marismas mejor que nadie; aprovechaba los canales poco profundos y el barro. Direjaw se ocupaba de los guardias y las provisiones. Qué gusto volver a pisar tierra firme.

---

### specialistFirstConversations / archive

Speaker: Neri. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:archive; remote Barracks must not consume this dialogue.

**Current EN**

I'm glad to be free. The Keeper needed my alchemy to save his waterlogged records. He genuinely loves those books; he'd talk about a rescued page almost as long as he talks about fishing. I spent my days drying and treating them, but I couldn't leave. I still don't know what flooded the Archive.

**Current ES**

Me alegra ser libre. El Keeper necesitaba mi alquimia para salvar sus archivos empapados. De verdad adora esos libros; podía hablar de una página recuperada casi tanto como de la pesca. Pasé los días secándolos y tratándolos, pero no podía marcharme. Aún no sé qué inundó el Archivo.

---

### specialistFirstConversations / ridge

Speaker: Orin. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:ridge; remote Barracks must not consume this dialogue.

**Current EN**

Good to be out. The Ridge Tyrant wanted my advice on protecting his payroll caravans. The crossings are repaired, the archers are paid, and he's proud of every crown spent. To him, that's proof his rule works. He seemed genuinely puzzled when I said I'd rather go home.

**Current ES**

Qué alivio salir de allí. Ridge Tyrant quería mis consejos para proteger las caravanas que llevaban la paga. Los puentes están reparados, los arqueros cobran y él se enorgullece de cada corona bien gastada. Para él, eso demuestra que su gobierno funciona. Parecía sinceramente desconcertado cuando le dije que prefería volver a casa.

---

### specialistFirstConversations / mine

Speaker: Dara. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:mine; remote Barracks must not consume this dialogue.

**Current EN**

Garun had me fixing mine equipment, then kept asking for odd little mechanisms simply because they interested him. The same Ogre who designed roads and fortresses could spend hours on one tiny piece of stonework. That mine is his workshop as much as his post. I'd have enjoyed it if going home had been my decision.

**Current ES**

Garun me encargaba reparar el equipo de la mina y luego me pedía pequeños mecanismos extraños, solo porque le interesaban. El mismo ogro que diseñó caminos y fortalezas podía pasar horas con una pequeña pieza de piedra. Para él, la mina es tanto un taller como un puesto de vigilancia. Habría disfrutado del trabajo si hubiera podido decidir cuándo volver a casa.

---

### specialistFirstConversations / warlord

Speaker: Lyss. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:warlord; remote Barracks must not consume this dialogue.

**Current EN**

I'm relieved to be away from that checkpoint. The Ashen Warlord wanted my help preparing escorts for attacks along the repaired roads. His soldiers really do keep food and building materials moving, but those same soldiers collect levies and inspect every wagon. Families are rebuilding under armed supervision. I never got used to watching that.

**Current ES**

Me alivia haber salido de aquel puesto de control. Ashen Warlord quería que ayudara a preparar a las escoltas contra posibles ataques en los caminos reparados. Sus soldados sí mantienen el suministro de comida y materiales, pero también cobran tributos y registran cada carreta. Las familias reconstruyen sus hogares bajo vigilancia armada. Nunca llegué a acostumbrarme a verlo.

---

### specialistFirstConversations / abyss

Speaker: Eren. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:abyss; remote Barracks must not consume this dialogue.

**Current EN**

Glad you came. They put my rune work to use on dragon equipment while Veyrith prepared the air force. The hatchery and harness stations are busy, but the launch platform isn't finished yet. He's proud, disciplined and certain that controlling the skies will keep the peace below. He never asked whether I shared his enthusiasm for staying.

**Current ES**

Me alegra que vinieras. Usaban mis runas en equipo para dragones mientras Veyrith preparaba la fuerza aérea. Hay actividad en la zona de cría y los arneses, pero la plataforma de despegue aún no está terminada. Es orgulloso, disciplinado y está convencido de que controlar los cielos mantendrá la paz. Nunca me preguntó si yo quería quedarme.

---

### specialistFirstConversations / cindermaw

Speaker: Vera. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:cindermaw; remote Barracks must not consume this dialogue.

**Current EN**

Cindermaw kept me working for his ministry, with guards watching where I went. He knew the condition of the roads, supplies, and shelters under his ministry, down to the smallest complaint. People truly depend on those services. He seemed to think that gave him the right to decide where I belonged.

**Current ES**

Cindermaw me tenía trabajando para su ministerio, con guardias vigilando mis movimientos. Conocía al detalle el estado de los caminos, las provisiones y los refugios de su ministerio, hasta las quejas más pequeñas. La gente depende de verdad de esos servicios. Parecía creer que eso le daba derecho a decidir dónde debía estar yo.

---

### specialistFirstConversations / citadel

Speaker: Tovan. One-time in-person post-rescue service conversation: actual service NPC in current zone, rescued family, not already discovered specialist:introduction:citadel; remote Barracks must not consume this dialogue.

**Current EN**

Veyra had me help prepare recruits for her drills. She's turned Goblins, Ogres and Humans into a real standing army. She can spot a crooked formation as quickly as a bad haircut; evidently her old work as a cosmetologist never left her. I respect her skill. I'd have admired it more from home.

**Current ES**

Veyra me puso a ayudar a preparar a los reclutas para sus ejercicios. Ha convertido a goblins, ogros y humanos en un verdadero ejército permanente. Detecta una formación torcida tan rápido como un mal corte de pelo; se nota que no ha olvidado su antiguo oficio de cosmetóloga. Respeto su talento. Lo habría admirado más desde casa.

---

## B.questLore

### questLore / Roads Under Threat

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

The tracks between Millhaven and the farms are no longer entirely safe.

**Current ES**

Los caminos entre Millhaven y las granjas ya no son del todo seguros.

---

### questLore / Stolen Stores

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Scornfang's crews are carefully moving and preserving parts of the old Forest Crypt for the winter retreat. Millhaven's carters also want their seized supplies back.

**Current ES**

Las cuadrillas de Scornfang trasladan y conservan con cuidado partes de la vieja Cripta del Bosque para la residencia invernal. Los carreteros de Millhaven también quieren recuperar las provisiones que les han quitado.

---

### questLore / Keeping Trade Open

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

The mill crossing links orchard wagons to Millhaven's working road.

**Current ES**

El puente del molino conecta los carros del huerto con el camino comercial de Millhaven.

---

### questLore / Who Owns the Woods?

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Farms, woodland creatures and the Crown's unfinished estate all share Greenwood's paths.

**Current ES**

Granjas, criaturas del bosque y la residencia inacabada de la Corona comparten los caminos de Greenwood.

---

### questLore / Unsafe Crossings

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Raised roads keep the fishing settlements connected, but the wetlands around them are dangerous.

**Current ES**

Los caminos elevados comunican los pueblos pesqueros, pero las marismas que los rodean son peligrosas.

---

### questLore / Hidden Provisions

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Direjaw controls the guards at Mirejaw's supply landing. Fisher crews want the provisions held beyond it.

**Current ES**

Direjaw manda sobre los guardias del embarcadero de Mirejaw. Los pescadores quieren recuperar las provisiones retenidas allí.

---

### questLore / Shadows After Sundown

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

At Lantern Shore, some lights belong to neither boats nor villages.

**Current ES**

En Lantern Shore, algunas luces no pertenecen a barcos ni a aldeas.

---

### questLore / Beyond the Main Road

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Reedport, Fisher Camp and Mirejaw's marsh territory do not all answer to the same authority.

**Current ES**

Reedport, Fisher Camp y el territorio de Mirejaw no responden todos a la misma autoridad.

---

### questLore / Ore Workers at Risk

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Ironroot's working mines depend on dangerous roads through wolf country.

**Current ES**

Las minas activas de Ironroot dependen de caminos peligrosos que atraviesan territorio de lobos.

---

### questLore / The Master's Reserve

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Crag Tyrant keeps the Master of Coin's private Treasury, with paid riders guarding its stores.

**Current ES**

Crag Tyrant custodia el Tesoro privado del Maestro de la Moneda, protegido por jinetes a sueldo.

---

### questLore / Whose Mountain?

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

The Crown claims Ironroot's silver and copper, but people still live and work on those slopes.

**Current ES**

La Corona reclama la plata y el cobre de Ironroot, pero hay familias que viven y trabajan en esas laderas.

---

### questLore / Follow the Crowns

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Silver and copper travel from separate ore workings to Stonecross, where the Dark Lord's portrait is struck on crowns.

**Current ES**

La plata y el cobre llegan de minas distintas a Stonecross, donde se acuñan coronas con el retrato del Dark Lord.

---

### questLore / An Army Needs Supplies

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Cinder Warlord inspects the Frontier's convoys and work crews for the military governor; the rebuilt roads have a price.

**Current ES**

Cinder Warlord inspecciona los convoyes y cuadrillas de la Frontera en nombre del gobernador militar; reconstruir los caminos tiene un precio.

---

### questLore / Roads Still Contested

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

The army keeps the Frontier's repaired crossings open, but fighting has not ended.

**Current ES**

El ejército mantiene abiertos los pasos reparados de la Frontera, pero la lucha no ha terminado.

---

### questLore / Rebuilding Under Guard

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

New gardens and pale saplings grow beside burned homes. Reconstruction continues under military orders.

**Current ES**

Nuevos huertos y árboles jóvenes crecen junto a casas quemadas. La reconstrucción continúa bajo órdenes militares.

---

### questLore / A Different Kind of Flight

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Emberwatch's civilian dragon passage is not Veyrith's unfinished military air project.

**Current ES**

El transporte civil en dragón de Emberwatch no es el proyecto militar aéreo, aún inacabado, de Veyrith.

---

### questLore / Hostile Ground

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

The Crown's roads connect homes and workshops despite lava channels and Ash-beast territory.

**Current ES**

Los caminos de la Corona conectan casas y talleres pese a los ríos de lava y los territorios de las bestias de ceniza.

---

### questLore / Dreadmaw's Duty

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Dreadmaw handles food production and distribution across the provinces, and shares Treasury authority with Cindermaw.

**Current ES**

Dreadmaw organiza la producción y distribución de alimentos entre las provincias y comparte la autoridad del Tesoro con Cindermaw.

---

### questLore / The Machinery of Rule

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

Crownwatch's public heat, roads and workshops function beside guarded gates, taxes and compulsory work.

**Current ES**

La calefacción pública, los caminos y los talleres de Crownwatch funcionan junto a puertas vigiladas, impuestos y trabajos obligatorios.

---

### questLore / Ready for the Dark Lord

Quest board lore keyed by existing quest name; preserve actual objective and payouts.

**Current EN**

The final fortress lies beyond the Crown's military and ministerial strongholds.

**Current ES**

La fortaleza final se alza tras los bastiones militares y ministeriales de la Corona.

---

## C. Collaborative review and preparation ledger

No proposed, approved or applied second-pass text yet. Open preparation items:
- Complete current source inventory and distinguish player-visible from unused/technical text; document exact speaker/trigger and localization path for each new review entry.
- Trace D01/I01 changes and any other independent author decisions without reversing them. Verify stale exact-copy test contract separately.
- Recover original October DOCX and original early Writing Training conversation if available; preserve unchanged original, compare actual words and decisions, do not let their absence justify invented content.
- Bring material character, setting, worldbuilding, chronology, inconsistent testimony, unsupported knowledge, role or relationship questions to the owner at the relevant passage. No automatic resolution of the captive-exchange identities, Archive flood, skeleton obedience or other undecided matters. Do not reopen resolved canon solely because it appears in historical brainstorming.
- Establish a contextual starting passage with owner; no automatic Keeper-first decision. Complete documentation preparation first. No runtime edits.

## Scope clarification — complete player-facing writing (15 December 2026)

The owner explicitly asks whether extraction includes non-dialogue technical and interface writing, help, settings and credits. Include these in the same successor workstream and documentary preparation, not a separate literary-only initiative. The master is a family of source-reconciled registers, with one owning issue. A distinct functional-copy section/companion register may be used for navigability; do not treat functional text as out of scope or rewrite it as character dialogue.

Required coverage: title and character selection; every accessible menu/submenu and button, label, caption, tooltip and accessible player-facing name; controls and tutorials; settings and actual option explanations (including language, audio, display, performance, renderer and recovery); help, troubleshooting, privacy and playtest/export guidance; save/import/backup/recovery messages, confirmations, errors and warnings; quest, inventory, skills, equipment, companion, economy, travel and combat/condition explanations; Archive technical guidance, tables and dynamic figures; all endings, credits, attribution/contact and version text. Include conditional, dynamic, fallback, class/mode and localized variants. Exclude developer-only implementation comments, internal identifiers and non-player-facing strings; retain player-accessible developer/diagnostic tool wording where actually exposed, identifying its audience. Preserve factual attribution and technical meaning; no creative embellishment that compromises precision, navigation or safety.

Capture exact current EN/ES values/templates and interpolation placeholders with source location, runtime use, language route, state, audience and provenance. Account for shared labels and duplicated or overridden localization mappings; do not infer actual displayed text from a dictionary alone. Distinguish missing translations, dead strings, dynamic templates and variants, and verify rendered surfaces before claiming complete inventory. Keep actual mechanics/numbers/units, accessibility, credits/attribution and contact destinations intact unless a specific author decision authorizes a change. Reconcile later text changes before implementation; exact author approval is required for replacements. Character roleplay is applicable only to character-owned text; functional writing should be authored in the creator's appropriate instructional register.

**Coverage checkpoint:** 112 verified bilingual literary/source pairs remain the existing captured inventory, including M03, the ending coda only. This does NOT establish complete title Help & Credits, ending credits assembly, menus, settings or technical text coverage. Initial source routing verified in main app.js (blob 9b6de709fab94197a28f8fbb24c15baae975549e): spanishText (line 78 onward, including later additions/overrides); help (3437), combatHelp (3460), titleHelpMenu (5357–5526), titleSaveMenu (5231), saved-run recovery (5558 onward), languageMenu (5672), playtestSettings (6669), performancePage (6856), playtestHelp (7245), and ending credits composition/actions (7468–7499). Title credits/contact and dynamic ending credits are separate surfaces; M03 is only one component. Inspect menu functions, app.js localization/translation paths, index.html, data/rules/engine/archive and any other source owners, including independently updated content, before declaring this extraction complete. No new wording or functional-copy extraction count asserted at this checkpoint.
