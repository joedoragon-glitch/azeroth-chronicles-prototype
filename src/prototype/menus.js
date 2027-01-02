/* Specialist, expedition, inventory and training menu catalog. Shell services are injected. */
(function (root) {
  'use strict';
  // Brief observable clues here; deeper historical accounts belong to the Keeper.
  const siteBriefings = {
  "supply-vale": [
    "Scornfang's Goblins record what they remove, repair, or preserve from the Forest Crypt. He wants the Dark Lord's winter retreat built without erasing the old place's history.",
    "Los goblins de Scornfang llevan aquí el registro de lo que retiran, reparan o conservan de la Cripta del Bosque. Él quiere construir la residencia invernal sin borrar la historia del lugar."
  ],
  "supply-march": [
    "Mooring posts carry marks for high water. Direjaw's guards watch this landing and the provisions crossing Mirejaw's marsh channels.",
    "Los postes de amarre tienen marcas de las crecidas. Los guardias de Direjaw vigilan el embarcadero y las provisiones que cruzan los canales de Mirejaw."
  ],
  "supply-highlands": [
    "Crag Tyrant's Treasury is a guarded household as well as a store. Armored direwolf riders wait beside coin chests and shipment ledgers.",
    "El Tesoro de Crag Tyrant es tanto una residencia vigilada como un almacén. Jinetes sobre lobos terribles acorazados custodian cofres y registros de envíos."
  ],
  "supply-crown": [
    "Grain, fish and livestock wagons pass beneath the seals of Agriculture and Interior. Dreadmaw guards the Inner Vault of the Treasury he shares with Cindermaw.",
    "Carros de grano, pescado y ganado pasan bajo los sellos de Agricultura e Interior. Dreadmaw guarda la cámara interior del Tesoro que comparte con Cindermaw."
  ],
  "crypt": [
    "Old burial stone stands among new scaffolds. The Forest Crypt is being converted into the Dark Lord's unfinished winter retreat.",
    "La piedra funeraria antigua asoma entre nuevos andamios. La Cripta del Bosque se está convirtiendo en la residencia invernal, todavía inacabada, del Dark Lord."
  ],
  "archive": [
    "Wet books, raised shelves and drying racks crowd the Sunken Archive's entrance. Someone inside is fighting to save the collection.",
    "Libros mojados, estantes elevados y tendederos de páginas llenan la entrada de Sunken Archive. Alguien dentro intenta salvar la colección."
  ],
  "mine": [
    "Ore carts and repair benches line Colossus Mine's approach. Ogre wardens and Crown riders on armored direwolves guard the deeper workings.",
    "Vagonetas de mineral y bancos de reparación bordean la entrada de Colossus Mine. Ogros guardianes y jinetes de la Corona sobre lobos terribles acorazados protegen las galerías interiores."
  ],
  "abyss": [
    "An unfinished launch platform rises above dragon harness stations and hatchery sheds. Veyrith's military air project is still taking shape.",
    "Una plataforma de despegue inacabada se eleva sobre los arneses y las instalaciones de cría de dragones. La fuerza aérea de Veyrith sigue en preparación."
  ],
  "citadel": [
    "Mixed ranks of Goblins, Ogres and Humans drill behind the Citadel walls. Marshal Veyra's banners fly over the parade ground.",
    "Filas de goblins, ogros y humanos se entrenan tras los muros de la Ciudadela. Los estandartes de la mariscal Veyra ondean sobre el patio de armas."
  ],
  "side-vale-cellars": [
    "The old orchard cellars still show the marks of fruit storage, though the orchard now uses newer buildings.",
    "Las viejas bodegas conservan huellas del almacenamiento de fruta, aunque el huerto ya utiliza edificios más nuevos."
  ],
  "side-march-watchhouse": [
    "Reed Beasts have made a home in a waterlogged human watchhouse along the marsh routes.",
    "Las bestias del carrizal se han instalado en una antigua garita humana anegada junto a los caminos de las marismas."
  ],
  "side-highlands-signal": [
    "A ridge-top signal keep still watches the roads between Ironroot's ore workings and settlements.",
    "Una fortaleza de señales en lo alto de la cresta aún vigila los caminos entre las minas y los poblados de Ironroot."
  ],
  "side-frontier-shrine": [
    "Orc soldiers have taken quarters in an old shrine beside the occupied Frontier's military road.",
    "Soldados orcos han ocupado un antiguo santuario junto al camino militar de la Frontera."
  ],
  "side-crown-foundry": [
    "Warm air escapes the foundry flues. Inside, Crownguards defend the furnaces and the finished stock.",
    "De los respiraderos de la fundición sale aire caliente. Dentro, los guardias de la Corona defienden los hornos y las mercancías terminadas."
  ],
  "thorn-homestead": [
    "A worn Crown scout's badge hangs beside a whistle. The rail by the doorway is scratched at hound height, and a bowl of fresh water stands nearby.",
    "Una insignia gastada de explorador de la Corona cuelga junto a un silbato. La baranda de la entrada tiene arañazos a la altura de los sabuesos, y cerca hay un cuenco con agua fresca."
  ]
};
  const rescueBriefings = {
  "thorn": [
    "Thornfang, a former Crown scout, keeps Millhaven's instructor Mira with him on patrol. Free her to train your second skill.",
    "Thornfang, antiguo explorador de la Corona, lleva vigilada a Mira durante sus patrullas. Libérala para aprender tu segunda habilidad."
  ],
  "crypt": [
    "The Lifebinder is converting the Forest Crypt into the Dark Lord's winter retreat with aware skeleton workers and the captive smith Borin. Free Borin to improve your equipment.",
    "El Lifebinder convierte la Cripta del Bosque en residencia invernal con obreros esqueléticos conscientes y el herrero cautivo Borin. Libera a Borin para mejorar tu equipo."
  ],
  "mire": [
    "Mirejaw knows the marsh channels and holds combat instructor Sela in his territory. Free her to expand your training.",
    "Mirejaw conoce los canales de las marismas y retiene a la instructora Sela en su territorio. Libérala para ampliar tu entrenamiento."
  ],
  "archive": [
    "The Drowned Keeper is forcing alchemist Neri to preserve the Sunken Archive's water-damaged records. Free her to restore her independence and unlock her services.",
    "El Drowned Keeper obliga a la alquimista Neri a salvar los registros dañados por el agua. Libérala para devolverle su libertad y acceder a sus servicios."
  ],
  "ridge": [
    "The Ridge Tyrant is Ironroot's Master of Coin. He holds instructor Orin at his mountain watchtower; free Orin for more training.",
    "Ridge Tyrant es el Maestro de la Moneda de Ironroot. Retiene al instructor Orin en su atalaya; libéralo para continuar tu entrenamiento."
  ],
  "mine": [
    "Garun the Stone Colossus guards a working mine that is also his workshop. Smith Dara receives wages there, but cannot leave. Free her to improve your gear.",
    "Garun, el Coloso de Piedra, custodia una mina que también usa como taller. La herrera Dara cobra por su trabajo, pero no puede marcharse. Libérala para mejorar tu equipo."
  ],
  "warlord": [
    "The Ashen Warlord governs the occupied Frontier, where repaired roads come with compulsory inspections. Free instructor Lyss from his checkpoint.",
    "Ashen Warlord gobierna la Frontera ocupada, donde los caminos reparados también traen inspecciones obligatorias. Libera a Lyss de su puesto de control."
  ],
  "abyss": [
    "Veyrith is preparing the Dark Lord's unfinished military air force at Abyss Bastion. Free runewright Eren from the project.",
    "Veyrith prepara la fuerza aérea militar del Dark Lord en Abyss Bastion, todavía inacabada. Libera al artesano de runas Eren."
  ],
  "cindermaw": [
    "Cindermaw runs the Interior and Welfare ministry with captive smith Vera at his side. Free her to gain the final equipment improvements.",
    "Cindermaw dirige Interior y Bienestar y obliga a la herrera Vera a acompañarlo. Libérala para acceder a las últimas mejoras de equipo."
  ],
  "citadel": [
    "Marshal Veyra commands the Crown's mixed-species standing army at the Citadel. Free instructor Tovan to complete your training.",
    "La mariscal Veyra dirige el ejército permanente de la Corona, formado por distintas especies. Libera a Tovan para completar tu entrenamiento."
  ]
};
  // One-time, in-person accounts: deliberately distinct from the Keeper's deeper archive.
  const specialistFirstConversations = {
  "thorn": [
    "Thanks. I thought my feet would give out before that dog ever got tired! Thornfang paid me to inspect the winter estate and train its defenders. Whenever I tried to head back to Millhaven, his hounds turned me around. He's a trained scout; don't expect him to forget your last fight.",
    "Gracias. ¡Creí que mis pies se rendirían antes de que aquel perro se cansara! Thornfang me pagaba por inspeccionar la residencia invernal y entrenar a sus defensores. Cada vez que intentaba volver a Millhaven, sus sabuesos me hacían regresar. Es un explorador experto; no esperes que olvide vuestro último combate."
  ],
  "crypt": [
    "Good to be home. The Lifebinder had me helping turn the old Forest Crypt into a winter residence. His skeleton workers had opinions about what was changing. Scornfang's Goblins carefully moved old furnishings; he fought to preserve the stonework. And the Dark Lord wanted his guests comfortable, not reminded they were sleeping in a crypt. Fascinating job, if they'd let me leave.",
    "Qué gusto estar en casa. Ayudaba al Lifebinder a convertir la vieja Cripta del Bosque en una residencia invernal. Sus esqueletos tenían sus propias opiniones sobre las obras. Los goblins de Scornfang trasladaban con cuidado los objetos antiguos, y él insistía en conservar la piedra original. El Dark Lord quería que sus invitados estuvieran cómodos, no que sintieran que dormían en una cripta. Un trabajo fascinante... si me hubieran dejado volver a casa."
  ],
  "mire": [
    "Thank you. I've taught all sorts, but Mirelings were a first. Try showing one how to defend itself when its first answer is to bite! Mirejaw knew those marshes better than any of us; he used shallow channels and mud to his advantage. Direjaw handled the guards and supplies. I'm glad to be back on dry ground.",
    "Gracias. He enseñado a gente de todo tipo, ¡pero nunca a mirelings! Intenta enseñarle a uno cómo defenderse cuando su primera respuesta es morder. Mirejaw conocía las marismas mejor que nadie; aprovechaba los canales poco profundos y el barro. Direjaw se ocupaba de los guardias y las provisiones. Qué gusto volver a pisar tierra firme."
  ],
  "archive": [
    "I'm glad to be free. The Keeper needed my alchemy to save his waterlogged records. He genuinely loves those books; he'd talk about a rescued page almost as long as he talks about fishing. I spent my days drying and treating them, but I couldn't leave. I still don't know what flooded the Archive.",
    "Me alegra ser libre. El Keeper necesitaba mi alquimia para salvar sus archivos empapados. De verdad adora esos libros; podía hablar de una página recuperada casi tanto como de la pesca. Pasé los días secándolos y tratándolos, pero no podía marcharme. Aún no sé qué inundó el Archivo."
  ],
  "ridge": [
    "Good to be out. The Ridge Tyrant wanted my advice on protecting his payroll caravans. The crossings are repaired, the archers are paid, and he's proud of every crown spent. To him, that's proof his rule works. He seemed genuinely puzzled when I said I'd rather go home.",
    "Qué alivio salir de allí. Ridge Tyrant quería mis consejos para proteger las caravanas que llevaban la paga. Los puentes están reparados, los arqueros cobran y él se enorgullece de cada corona bien gastada. Para él, eso demuestra que su gobierno funciona. Parecía sinceramente desconcertado cuando le dije que prefería volver a casa."
  ],
  "mine": [
    "Garun had me fixing mine equipment, then kept asking for odd little mechanisms simply because they interested him. The same Ogre who designed roads and fortresses could spend hours on one tiny piece of stonework. That mine is his workshop as much as his post. I'd have enjoyed it if going home had been my decision.",
    "Garun me encargaba reparar el equipo de la mina y luego me pedía pequeños mecanismos extraños, solo porque le interesaban. El mismo ogro que diseñó caminos y fortalezas podía pasar horas con una pequeña pieza de piedra. Para él, la mina es tanto un taller como un puesto de vigilancia. Habría disfrutado del trabajo si hubiera podido decidir cuándo volver a casa."
  ],
  "warlord": [
    "I'm relieved to be away from that checkpoint. The Ashen Warlord wanted my help preparing escorts for attacks along the repaired roads. His soldiers really do keep food and building materials moving, but those same soldiers collect levies and inspect every wagon. Families are rebuilding under armed supervision. I never got used to watching that.",
    "Me alivia haber salido de aquel puesto de control. Ashen Warlord quería que ayudara a preparar a las escoltas contra posibles ataques en los caminos reparados. Sus soldados sí mantienen el suministro de comida y materiales, pero también cobran tributos y registran cada carreta. Las familias reconstruyen sus hogares bajo vigilancia armada. Nunca llegué a acostumbrarme a verlo."
  ],
  "abyss": [
    "Glad you came. They put my rune work to use on dragon equipment while Veyrith prepared the air force. The hatchery and harness stations are busy, but the launch platform isn't finished yet. He's proud, disciplined and certain that controlling the skies will keep the peace below. He never asked whether I shared his enthusiasm for staying.",
    "Me alegra que vinieras. Usaban mis runas en equipo para dragones mientras Veyrith preparaba la fuerza aérea. Hay actividad en la zona de cría y los arneses, pero la plataforma de despegue aún no está terminada. Es orgulloso, disciplinado y está convencido de que controlar los cielos mantendrá la paz. Nunca me preguntó si yo quería quedarme."
  ],
  "cindermaw": [
    "Cindermaw kept me working for his ministry, with guards watching where I went. He knew the condition of the roads, supplies, and shelters under his ministry, down to the smallest complaint. People truly depend on those services. He seemed to think that gave him the right to decide where I belonged.",
    "Cindermaw me tenía trabajando para su ministerio, con guardias vigilando mis movimientos. Conocía al detalle el estado de los caminos, las provisiones y los refugios de su ministerio, hasta las quejas más pequeñas. La gente depende de verdad de esos servicios. Parecía creer que eso le daba derecho a decidir dónde debía estar yo."
  ],
  "citadel": [
    "Veyra had me help prepare recruits for her drills. She's turned Goblins, Ogres and Humans into a real standing army. She can spot a crooked formation as quickly as a bad haircut; evidently her old work as a cosmetologist never left her. I respect her skill. I'd have admired it more from home.",
    "Veyra me puso a ayudar a preparar a los reclutas para sus ejercicios. Ha convertido a goblins, ogros y humanos en un verdadero ejército permanente. Detecta una formación torcida tan rápido como un mal corte de pelo; se nota que no ha olvidado su antiguo oficio de cosmetóloga. Respeto su talento. Lo habría admirado más desde casa."
  ]
};
  const travelBriefings = {
    march: [
      'The wagon stops at Reedport. Fishing keeps the Marches fed, and raised roads carry people and goods between the villages. Stick to those roads around the lake and give Mirejaw’s marsh island a wide berth.',
      'La carreta para en Reedport. La pesca alimenta a las Marismas y los caminos elevados comunican sus aldeas. Sigue esos caminos al bordear el lago y mantente lejos de la isla de Mirejaw.',
    ],
    highlands: [
      'We land near Stonecross, where the mint turns mountain silver and copper into crowns. The ore roads cross wooded ravines. You’ll see escorted shipments on the way down to town.',
      'Desembarcamos cerca de Stonecross, donde la ceca convierte la plata y el cobre de la montaña en coronas. Los caminos mineros cruzan barrancos arbolados. Verás cargamentos bajo escolta al bajar al pueblo.',
    ],
    frontier: [
      'We stop behind Emberwatch. The Frontier was a battlefield, but people are rebuilding homes and planting gardens again. The army maintains the crossings and inspects travelers along the road.',
      'Paramos detrás de Emberwatch. Ashen Frontier fue un campo de batalla, pero la gente está reconstruyendo sus casas y volviendo a plantar huertos. El ejército mantiene los pasos e inspecciona a los viajeros.',
    ],
    crown: [
      'The dragon lands near Crownwatch. People there use the heat of the volcanic ground for kilns and workshops. Keep to the guarded roads around the lava channels and expect inspections at the gates.',
      'El dragón aterriza cerca de Crownwatch. Allí aprovechan el calor del terreno volcánico para los hornos y talleres. Sigue los caminos vigilados junto a los canales de lava y cuenta con inspecciones en las puertas.',
    ],
  };
  function create({
    getGame,
    getLanguage = () => 'en',
    translate = text => text,
    isPhone = () => false,
    onSpecialistIntroduction = () => {},
    onDungeonInspection = () => {},
    onQuestAccepted = () => {},
    onRefugeRest = () => {},
    Campaign,
    D,
    action,
    openMenu,
    closeMenu,
    practiceRecall = () => closeMenu(),
    showMap,
    skipLessons,
    finaleMenu,
    storyNavigate = () => {},
    sceneTransitionTo = (destination, label, commit) => { if (commit()) closeMenu(); },
    chooseNewRun = () => {},
    status = () => {},
    requestName = () => {},
    openCharacter = null,
  }) {
    // Author-final bilingual copy is a fixed source of text, not a rewrite prompt.
    const approvedNarrative = (
      typeof PrototypeNarration !== 'undefined' ? PrototypeNarration : require('./narration.js')
    ).approved;
    function refugeIntro(site) {
      const owner = getGame(),
        zone = owner.zoneId,
        current = owner.zone().npcs.find((n) => n.id === site.id && n.kind === 'rest');
      if (!current || zone !== 'vale' || owner.interactionDistance(current) > 115)
        return closeMenu();
      const showHelp = current.id !== 'minor' ||
        (!owner.tutorialSkipped() && !owner.s.discovered['vale:refuge-help:minor']);
      const reason = owner.recoveryThreat()
        ? 'End nearby combat first.'
        : owner.s.restCooldown > 0 && !owner.peace
          ? 'Rest ready in ' + Math.ceil(owner.s.restCooldown) + 's.'
          : '';
      openMenu(
        current.name,
        !showHelp ? '' : getLanguage() === 'es'
          ? 'Descansa aquí para recuperar tu salud y la de tus compañeros vivos. Si mueres, volverás aquí. Ambos refugios comparten una espera de 90 segundos.\nEl capitán o el cuartel pueden recuperar a los caídos con toda su salud.'
          : 'Rest here to heal you and living companions.\nSets your death recovery point. Both refuges share a 90s cooldown.\nFull recovery for fallen companions: Captain or Barracks.',
        [
          action(
            'Rest now',
            () => {
              const game = getGame();
              if (game !== owner || game.zoneId !== zone) return closeMenu();
              const target = game.zone().npcs.find((n) => n.id === site.id && n.kind === 'rest');
              if (target && game.interact(target)) {
                game.acknowledgeRefuge(target);
                onRefugeRest();
                closeMenu();
              } else refugeIntro(site);
            },
            reason || 'Heal and set your recovery point.',
            !!reason,
          ),
          ...(current.id === 'minor' ? reading('minor', () => refugeIntro(current)) : []),
          ...(showHelp ? [action(
            'Got it',
            () => {
              const game = getGame();
              if (game === owner && game.zoneId === zone) game.acknowledgeRefuge(current);
              closeMenu();
            },
            'Close without resting.',
          )] : []),
        ],
      );
    }
    function siteBriefing(id) {
      return siteBriefings[id]?.[getLanguage() === 'es' ? 1 : 0];
    }
    function firstSpecialistConversation(n) {
      // Remote Barracks services must not consume the first actual conversation.
      if (!n || n.id !== 'service-' + n.family ||
          !getGame().zone().npcs.includes(n) ||
          !getGame().s.rescued[n.family]) return '';
      const entry = specialistFirstConversations[n.family];
      const flag = 'specialist:introduction:' + n.family;
      if (!entry || getGame().s.discovered[flag]) return '';
      getGame().s.discovered[flag] = true;
      onSpecialistIntroduction();
      return entry[getLanguage() === 'es' ? 1 : 0];
    }
    const localPair = pair => pair[getLanguage() === 'es' ? 1 : 0];
    function reading(key, back) {
      const game = getGame(), notes = Campaign.rules.regionalNotes[game.zoneId];
      if (notes?.[key]) {
        const noteAction = note => {
          const title = localPair(note.title || Campaign.rules.questCards[note.quest].title);
          return action(localPair(['Read', 'Leer']) + ' · ' + title,
            () => openMenu(title, localPair(note.body), [], back));
        };
        const actions = [noteAction(notes[key])];
        if (key === 'supply-entrance' && notes.accounts && game.s.rescued.cindermaw)
          actions.push(noteAction(notes.accounts));
        return actions;
      }
      if (game.zoneId === 'march') {
        const note = Campaign.rules.marchReadings[key];
        return note ? [action(localPair(note.title), () => openMenu(localPair(note.title), localPair(note.body), [], back))] : [];
      }
      const entry = Campaign.rules.greenwoodReadings[key];
      if (getGame().zoneId !== 'vale' || !entry) return [];
      const title = key === 'minor'
        ? localPair(['Gardener’s House', 'Casa del jardinero'])
        : localPair(Campaign.rules.greenwoodCards[entry.quest].title);
      const label = key === 'outbound' ? localPair(['Fine cloth', 'Tela fina']) :
        key === 'board' ? localPair(['In the margin', 'Al margen']) :
        localPair(['Read', 'Leer']) + ' · ' + title;
      return [action(label, () => openMenu(title, localPair(entry.body), [], back))];
    }
    function specialistReading(n, back) {
      const pair = Campaign.rules.questFollowups[n.family];
      if (!pair || !getGame().s.rescued[n.family]) return [];
      const title = localPair({
        crypt: ['The skeletons', 'Los esqueletos'],
        archive: ['Preparation tonics', 'Tónicos de preparación'],
        abyss: ['The launch platform', 'La plataforma de despegue'],
      }[n.family]);
      return [action(localPair(['Read', 'Leer']) + ' · ' + title,
        () => openMenu(title, localPair(pair), [], back))];
    }
    function questStory(q) {
      const card = Campaign.rules.questCards[q.id];
      if (card) return localPair(card.story);
      return '';
    }
    function dungeonEntranceMenu(ref, back = closeMenu) {
      const game = getGame(),
        side = game.sideDungeon(ref.family),
        findEntrance = (owner) =>
          side
            ? !owner.isDungeon() && owner.zone().npcs.find(
                (n) => n.kind === 'dungeon' && n.id === ref.id && n.family === ref.family &&
                  owner.interactionDistance(n) <= 115,
              )
            : owner.dungeonEntrance(ref),
        entrance = findEntrance(game);
      if (!entrance) {
        status('Visit the dungeon entrance to prepare a camp.');
        return;
      }
      const treasury = game.supplyRoom(entrance.family);
      const camp = side ? null : game.dungeonCamp(entrance),
        reason = side ? '' : game.dungeonCampReason(entrance),
        cost = camp || side ? 0 : game.barracksBuildCost();
      // Preserve the place description. Teach recovery once per entrance.
      const recoveryHelp = 'dungeon:recovery-help:' + entrance.family;
      const firstInspection = !game.s.discovered[recoveryHelp];
      const seconds = Campaign.rules.dungeonReinforcement.delay;
      const recoveryText = localPair([
        `Enemy reinforcements can arrive every ${seconds} seconds. Each fallen companion returns after ${seconds} seconds at full health, even if you’re still fighting.`,
        `Los refuerzos enemigos pueden llegar cada ${seconds} segundos. Cada compañero caído volverá después de ${seconds} segundos con toda su salud, aunque sigas luchando.`,
      ]);
      const description = [siteBriefing(entrance.family), firstInspection ? recoveryText : '']
        .filter(Boolean).join('\n\n');
      if (firstInspection) {
        game.s.discovered[recoveryHelp] = true;
        onDungeonInspection();
      }
      const enterLabel = treasury ? 'Enter Treasury' : side ? 'Go inside' : 'Enter dungeon';
      openMenu(
        entrance.name,
        description,
        [
          action(enterLabel, () => {
            const owner = getGame();
            if (owner !== game) return;
            const current = findEntrance(owner);
            if (current) sceneTransitionTo(current.family, current.name, () => owner.interact(current));
          }),
          ...(side ? [] : [
            action(
              camp?.progress >= 4
                ? 'Use nearby Barracks & set recovery'
                : camp
                  ? 'Finish Barracks & set recovery'
                  : 'Build Barracks & set recovery',
              () => {
                if (!getGame().prepareDungeonCamp(entrance)) {
                  status(getGame().messages.at(-1));
                  dungeonEntranceMenu(entrance, back);
                  return;
                }
                const ready = getGame().dungeonCamp(entrance);
                if (ready?.progress >= 4)
                  barracksMenu(ready, () => dungeonEntranceMenu(entrance, back));
                else closeMenu();
              },
              reason ||
                (camp?.progress >= 4
                  ? 'Reuse this camp for recovery and companion services.'
                  : (camp ? 'No extra cost' : cost ? cost + ' crowns' : (getLanguage() === 'es' ? 'Primer cuartel' : 'First Barracks')) +
                    (game.hero.class === 'rogue'
                      ? ' · an idle active Charmed companion builds outside. Recovery switches when finished.'
                      : ' · one Soldier or Ranger builds outside. Recovery switches when finished.')),
              !!reason,
            ),
          ]),
          ...reading(entrance.id === 'entrance' ? 'crypt-exterior' : entrance.id,
            () => dungeonEntranceMenu(entrance, back)),
        ],
        back,
      );
    }
    function wagonQueue() {
      const es = getLanguage() === 'es';
      openMenu('Lifebuilder', es
        ? 'A ver, ¿tú también vienes a comprar piedras?\n\n¿Y no se te ocurrió preguntar quién era el último? ¿Qué clase de educación es esa?\n\nEl último soy yo, por cierto.'
        : 'Oh, you’re here for the stones, too?\n\nAnd it didn’t occur to you to ask who was last in line? Where are your manners?\n\nI was, by the way.',
        [action(es ? 'Disculpe.' : 'Sorry.', closeMenu)], closeMenu);
    }
    function transport(n) {
      const game = getGame(),
        i = game.regionIndex(),
        target = D.regions[i + n.direction];
      if (!target) return;
      const es = getLanguage() === 'es';
      if (n.id === 'mason-coach') {
        return openMenu(n.name, es
          ? 'El Lifebuilder te llevará a Lantern Shore de día, sin pasar por Reedport. Él invita. El regreso está incluido.'
          : 'The Lifebuilder will slip you into Lantern Shore in daylight, bypassing Reedport. His treat. Return passage included.',
          [action(es ? 'Viajar a Lantern Shore' : 'Ride to Lantern Shore',
            () => sceneTransitionTo('march', target.name, () => getGame().travel(1, {masonCoach:true})))]);
      }
      const locked = n.direction === 1 && game.masonPassageLocked();
      const cost = game.travelFare(i, n.direction),
        work = game.passageWorkQuote(n.direction),
        departureReason = game.lanternFerryReason(n.direction),
        ferryPassage =
          (game.zoneId === 'march' && n.direction === 1) ||
          (game.zoneId === 'highlands' && n.direction === -1)
            ? Campaign.rules.tidalFerryPassage
            : '';
      const actions = [
        action(
          'Travel to ' + target.name,
          () => {
            sceneTransitionTo(target.id, target.name, () => getGame().travel(n.direction));
          },
          departureReason || cost + ' crowns',
          !!departureReason || game.hero.gold < cost,
        ),
      ];
      if (locked) actions.length = 0;
      if (!locked && work)
        actions.push(
          action(
            'Work for passage · pay ' + work.payment + ' crowns',
            () => {
              sceneTransitionTo(target.id, target.name, () => getGame().travel(n.direction, { workPassage: true }));
            },
            departureReason ||
              'Help the crew cover the missing ' +
                work.work +
                ' crowns. Includes free return; no companions or resource deposits needed.',
            !!departureReason,
          ),
        );
      // A local conversation stays optional and follows both travel choices.
      if (game.zoneId === 'vale' && n.id === 'outbound') {
        const es = getLanguage() === 'es';
        const question = es ? '¿Y por qué paran tan lejos de Millhaven?' : 'Why stop so far from Millhaven?';
        actions.push(action(question, () => openMenu(n.name, es
          ? '¿Millhaven? Si nuestros mejores clientes son los esqueletos. Por eso paramos aquí primero. Cobran y enseguida vienen a ver qué piedras nuevas trajimos.\n\nEl Lifebuilder nos tiene dicho que hasta que los muchachos no terminen el turno, ni se nos ocurra enseñarles lo que trajimos. Que se distraen.'
          : 'Millhaven? The skeletons are our best customers. That’s why we stop here first. Soon as they get paid, they come to see what new stones we’ve got.\n\nThe Lifebuilder made it very clear we’re not to show the boys a thing until they finish their shift. They get distracted.',
          [], () => transport(n))));
      }
      if (locked) return openMenu(es ? 'Carreta de mercaderes' : 'Merchant wagon',
        es ? 'Con esta carreta puedes salir de Greenwood. ¿Y después qué? Ni siquiera sabes dónde tiene el Señor Oscuro a los demás especialistas.\n\nQuizás el capitán de los esqueletos que anda por aquí lo sepa.'
           : 'This wagon can get you out of Greenwood. Then what? You don’t even know where the Dark Lord is keeping the other specialists.\n\nMaybe that skeleton captain nearby knows.',
        [...actions, ...reading(n.id, () => transport(n))]);
      const briefing = !game.s.discovered[target.id + ':arrival']
        ? travelBriefings[target.id]?.[getLanguage() === 'es' ? 1 : 0]
        : null;
      openMenu(
        n.name,
        (game.zoneId === 'vale' && n.id === 'outbound' ? approvedNarrative.C05[getLanguage() === 'es' ? 'es' : 'en'] + '\n' : '') +
          (briefing ? briefing + '\n\n' : '') +
          (ferryPassage ? ferryPassage + '\n\n' : '') +
          (game.s.mode === 'developer'
            ? 'FREE — Developer Mode. Travel has no fare or return-ticket requirement.'
            : 'Fare ' +
              cost +
              ' crowns. Outbound travel includes free return. Health and supplies are preserved.' +
              (work
                ? ' Both local specialists are rescued: the crew will accept help with their supplies for the fare shortfall.'
                : '')),
        [...actions, ...reading(n.id, () => transport(n))],
      );
    }
    function expeditionSupportActions(n, refresh) {
      return Object.entries(Campaign.rules.expeditionSupportSkills).flatMap(([id, def]) => {
        const cap = def.trainers?.[n.family] || 0;
        if (!cap) return [];
        const rank = getGame().expeditionSupportRank(id),
          next = rank + 1;
        if (rank >= def.maxRank)
          return [
            action(
              def.name + ' · Rank ' + def.maxRank,
              () => {},
              '100% inheritance · maximum rank',
              true,
            ),
          ];
        if (rank >= cap) {
          const nextTrainer = Object.entries(def.trainers)
            .sort((a, b) => a[1] - b[1])
            .find(([, limit]) => limit > rank)?.[0];
          return [
            action(
              def.name + ' · Rank ' + rank,
              () => {},
              'This specialist trains through Rank ' +
                cap +
                (nextTrainer ? ' · Next: ' + getGame().boss(nextTrainer).captive : ''),
              true,
            ),
          ];
        }
        const cost = getGame().expeditionSupportCost(id),
          pct = Math.round((next / def.maxRank) * 100);
        return [
          action(
            (rank ? 'Train ' : 'Learn ') + def.name + ' · Rank ' + next + ' · ' + cost + ' crowns',
            () => {
              getGame().trainExpeditionSupport(id, n.family);
              refresh();
            },
            (getLanguage() === 'es'
              ? pct + '% para todo el grupo. La maestría de cada compañero se suma hasta el 100%. '
              : pct + '% for the company. Each companion adds Mastery up to 100%. ') + def.detail,
            getGame().hero.gold < cost,
          ),
        ];
      });
    }
    function nextSkillInstructor(family) {
      const cap = getGame().teacherCatalog(family).maxRank;
      return (
        Object.keys(Campaign.rules.teachers).find(
          (id) => getGame().teacherCatalog(id).maxRank > cap,
        ) || null
      );
    }
    function teacher(n, back = closeMenu) {
      const returnHere = () => teacher(n, back),
        hasSupport = Object.values(Campaign.rules.expeditionSupportSkills).some(
          (def) => def.trainers?.[n.family],
        );
      openMenu(
        n.name,
        firstSpecialistConversation(n) || 'Choose your training.',
        [
          action(
            'Hero skills',
            () => teacherSkills(n, returnHere),
            'Learn or improve your class skills.',
          ),
          ...getGame().prepaidLessons(n.family).map(({key, tier, smith}) => {
            const es = getLanguage() === 'es', g = getGame();
            const name = g.boss(smith).captive.split(' ')[0];
            const [label, hint] = gearLessonText(key, tier).split(' · ');
            return action(label + (es ? ' · Ya pagado' : ' · Prepaid'), () => {
              if (g !== getGame()) return closeMenu();
              if (g.claimGearLesson(n.family, key)) status(label + (es ? ' · Aprendido' : ' · Learned'));
              returnHere();
            }, (es ? 'Incluido en la compra a ' : 'Included in your purchase from ') + name + '. ' + hint);
          }),
          ...(getGame().expeditionInstructorCap(n.family)
            ? [
                action(
                  'Expedition training · FREE',
                  () => teacherExpedition(n, returnHere),
                  'Group size and field options.',
                ),
              ]
            : []),
          ...(hasSupport
            ? [
                action(
                  'Companion training',
                  () => teacherCompanions(n, returnHere),
                  'Bonuses shared with your companions.',
                ),
              ]
            : []),
          ...(n.family === 'ridge'
            ? [action(
                'Charmed Ringleader Training · 100 crowns',
                () => teacherRingleader(n, returnHere),
                'Train one chosen monster with Orin; +150% HP and +50% attack.',
              )] : []),
          action('Open skill journal', () => skillBook(returnHere), 'Effects and controls.'),
          ...(nextSkillInstructor(n.family)
            ? [
                action(
                  'Higher ranks',
                  () => teacherNext(n, returnHere),
                  'Find the next instructor.',
                ),
              ]
            : []),
        ],
        back,
        { view: 'npc-training-hub' },
      );
    }
    function teacherRingleader(n, back, page = 0) {
      const g = getGame(),
        candidates = g.s.party.filter((u) => u.charmOrigin &&
          g.isCharmedCompanion(u)),
        cost = Campaign.rules.balance.companions.ringleaderTrainingCost;
      openMenu(
        'Orin · Ringleader Training',
        'Select one Charmed monster for a permanent individual promotion. ' +
          cost + ' crowns each · 2.5× max HP and 1.5× damage, based on friendly scaled stats. ' +
          'Existing elite skills and mastery remain independent.',
        candidates.length
          ? barracksPagedActions(candidates, page, (u) => {
              const reason = g.charmedRingleaderTrainingReason(u, n.family);
              return action(
                companionIdentityLabel(u) + ' · Mastery ' +
                  g.companionMasteryTier(u) +
                  (u.charmRingleaderTrained ? ' · Ringleader trained' : ' · ' + cost + ' crowns'),
                () => teacherRingleaderPreview(n, u.id,
                  () => teacherRingleader(n, back, page)),
                reason || 'Review health/damage and confirm your investment.',
                false,
              );
            }, (next) => teacherRingleader(n, back, next))
          : [action('No Charmed monsters available', () => {},
              'Only personally captured Charmed monsters may train.', true)],
        back,
      );
    }
    function teacherRingleaderPreview(n, id, back) {
      const g = getGame(),
        u = g.s.party.find((u) => u.id === id),
        cost = Campaign.rules.balance.companions.ringleaderTrainingCost,
        reason = g.charmedRingleaderTrainingReason(u, n.family);
      if (reason) {
        openMenu(
          'Ringleader Training · ' + (u ? companionIdentityLabel(u) : id),
          'This individual cannot be trained now: ' + reason +
            '. No crowns are charged.',
          [action('Training unavailable', () => {}, reason, true)],
          back,
        );
        return;
      }
      const beforeHp = g.companionMaxHp(u),
        beforeDamage = g.companionAttackDamage(u),
        // Ask the authoritative stat formula to preview a promoted copy.
        // Rounding the already-rounded beforeHp * 2.5 can promise a different
        // maximum HP from what the real training transaction grants.
        promoted = { ...u, charmRingleaderTrained: true },
        afterHp = g.companionMaxHp(promoted),
        afterDamage = beforeDamage * Campaign.rules.ringleaderScaling.damage;
      openMenu(
        'Ringleader Training · ' + companionIdentityLabel(u),
        'Orin will train this individual monster, not the entire species. ' +
          'HP ' + beforeHp + ' → ' + afterHp +
          ' · attack ' + beforeDamage.toFixed(1) + ' → ' + afterDamage.toFixed(1) +
          ' · 🛡 ' + g.companionArmor(u) + ' → ' + g.companionArmor(promoted) +
          ' · mastery Tier ' + g.companionMasteryTier(u) +
          ' remains unchanged. Crowns ' + Math.floor(g.hero.gold) + '.',
        [action(
          'Confirm training · ' + cost + ' crowns',
          () => {
            // Never purchase on a stale menu or for a replaced companion.
            if (getGame() !== g || !g.s.party.includes(u) ||
                g.charmedRingleaderTrainingReason(u, n.family))
              return back();
            g.trainCharmedRingleader(id, n.family);
            back();
          },
          g.hero.gold < cost
            ? 'Not enough crowns. No payment is made.'
            : 'Permanent, one-time promotion for this companion.',
          g.hero.gold < cost,
        )],
        back,
      );
    }
    function rangerPrice(cost) {
      if (getGame().s.mode === 'arena') return getLanguage() === 'es' ? 'GRATIS' : 'FREE';
      return cost + (getLanguage() === 'es' ? ' coronas' : ' crowns');
    }
    function skillChoice(...args) {
      return { ...action(...args), showConditions: true };
    }
    function rangerTeacher(n, back) {
      const g = getGame(), es = getLanguage() === 'es', catalog = g.teacherCatalog(n.family);
      const actions = catalog.train.filter(id => g.skillLevel(id) || catalog.learn.includes(id)).map(id => {
        const level = g.skillLevel(id), name = translate(professionSkillCard(id).name);
        const capped = level >= catalog.maxRank;
        const cost = g.skillTrainingCost(id);
        const verb = level ? (es ? 'Mejorar ' : 'Train ') : (es ? 'Aprender ' : 'Learn ');
        const hint = capped ? (level === 6 ? (es ? 'Nivel máximo' : 'Maximum level') :
          (es ? 'Para seguir, busca a ' : 'Continue with ') +
            g.boss(Object.keys(Campaign.rules.rangerTraining.caps).find(f => g.teacherCatalog(f).maxRank > level)).captive)
          : (es ? 'Nivel ' : 'Level ') + (level ? level + ' → ' + (level + 1) : '1') +
            (es ? ' · Ver detalles' : ' · Preview');
        return action(capped ? name + (es ? ' · Nivel ' : ' · Level ') + level :
          verb + name + ' · ' + rangerPrice(cost),
          () => rangerPreview(id, () => teacherSkills(n, back), n), hint, capped);
      });
      openMenu(n.name, (es ? 'Puedes entrenar hasta el nivel ' : 'Train up to level ') + catalog.maxRank +
        (es ? '. Elige una habilidad para ver qué mejora.' : '. Choose one skill to see what improves.') +
        (g.s.mode === 'arena' ? '' : (es ? '\nCoronas ' : '\nCrowns ') + Math.floor(g.hero.gold)), actions, back);
    }
    function rangerPreview(id, back, instructor) {
      const g = getGame(), level = g.skillLevel(id), next = level + 1, es = getLanguage() === 'es';
      const info = SkillReference.describe(g, id, next);
      if (!info) return back();
      const family = instructor?.family || Object.keys(Campaign.rules.rangerTraining.caps).find(f => {
        const catalog = g.teacherCatalog(f);
        return catalog.maxRank >= next && (level ? catalog.train : catalog.learn).includes(id);
      });
      if (!family) return back();
      const cost = g.skillTrainingCost(id), price = rangerPrice(cost);
      const verb = level ? (es ? 'Mejorar ' : 'Train ') : (es ? 'Aprender ' : 'Learn ');
      const name = translate(info.name);
      const affordable = g.s.mode === 'arena' || g.hero.gold >= cost;
      const sections = level ? SkillReference.changes(g, id).filter(block => block.rows.length) : skillSections(info);
      const notes = [];
      if (id === 4) notes.push(rallyControls());
      if ((id === 2 || id === 10) && !g.companionSecondSkillUnlocked())
        notes.push(es ? 'Tus compañeros también desbloquean su segunda habilidad.' :
          'Your companions also unlock their second skill.');
      openMenu(name + (es ? ' · Nivel ' : ' · Level ') + (level ? level + ' → ' + next : '1'), {
        showConditions: true,
        summary: instructor ? (level ? translate((info.tap || info.charge).effect) : name) :
          g.boss(family).captive + ' · ' + price,
        sections, note: notes.join('\n'),
      }, instructor ? [action(verb + name + ' · ' + price, () => {
        if (getGame() !== g) return closeMenu();
        if (g.skillLevel(id) !== level || g.skillTrainingCost(id) !== cost)
          return rangerPreview(id, back, instructor);
        if (level ? g.upgrade(id, family) : g.learn(id, family)) back();
        else rangerPreview(id, back, instructor);
      }, affordable ? '' : (es ? 'Faltan coronas.' : 'Need more crowns.'),
      !affordable || !g.s.rescued[family] || next > g.teacherCatalog(family).maxRank)] : [], back);
    }
    function teacherSkills(n, back) {
      if (getGame().hero.class === 'ranger') return rangerTeacher(n, back);
      const g = getGame(),
        catalog = g.teacherCatalog(n.family),
        cap = catalog.maxRank,
        arenaFree = g.s.mode === 'arena',
        skills = D.skills.filter((s) =>
          g.hero.skills[s[0] - 1] ? catalog.train.includes(s[0]) : catalog.learn.includes(s[0]),
        ),
        finished = skills.every((s) => g.hero.skills[s[0] - 1] >= cap);
      openMenu(
        'Hero skills',
        finished
          ? nextSkillInstructor(n.family)
            ? 'Training finished here. Back → Higher ranks for the next instructor.'
            : 'All available skills are at maximum rank.'
          : arenaFree
            ? 'Choose a skill to preview its training. All arena training is FREE.'
            : 'Choose a skill to preview its training.\nCrowns ' + Math.floor(g.hero.gold),
        skills.map((s) => {
          const rank = g.hero.skills[s[0] - 1],
            cost = g.skillTrainingCost(s[0], rank),
            card = professionSkillCard(s[0]),
            capped = rank >= cap;
          return skillChoice(
            capped
              ? card.name + ' · Rank ' + rank + ' · Finished here'
              : (rank ? 'Train ' : 'Learn ') + card.name + ' · ' + (arenaFree ? 'FREE' : cost + ' crowns'),
            () => skillUpgrade(s[0], () => teacherSkills(n, back), n),
            'Skill ' + s[0] + ' · ' +
              card.role +
              ' · ' +
              (capped
                ? 'Instructor limit: Rank ' + cap
                : rank
                  ? 'Rank ' + rank + ' → ' + (rank + 1) + ' · Preview'
                  : 'Learn Rank 1 · Preview') +
              (!capped && !arenaFree && g.hero.gold < cost ? '\nNeed more crowns.' : ''),
            capped,
          );
        }),
        back,
      );
    }
    function teacherExpedition(n, back) {
      const g = getGame(),
        rank = g.s.expeditionRank || 1,
        cap = g.expeditionInstructorCap(n.family),
        next = g.expeditionNextInstructor(rank),
        nextBoss = next ? g.boss(next) : null;
      openMenu(
        'Expedition training',
        rank < cap
          ? 'Expand your group and field options. Training is free.'
          : rank >= 6
            ? 'Maximum Expedition rank.'
            : 'Next: ' +
              nextBoss.captive +
              ' — ' +
              D.regions.find((r) => r.id === nextBoss.region).name,
        [
          rank < cap
            ? action(
                'Train Expedition Skill · Rank ' + rank + ' → ' + (rank + 1) + ' · FREE',
                () => {
                  getGame().trainExpedition(n.family);
                  teacherExpedition(n, back);
                },
                g.expeditionUnlock(rank + 1),
              )
            : action(
                'Expedition Skill · Rank ' + rank,
                () => {},
                'Finished with this instructor.',
                true,
              ),
        ],
        back,
      );
    }
    function teacherCompanions(n, back) {
      openMenu(
        'Companion training',
        'Train bonuses shared with your companions.',
        expeditionSupportActions(n, () => teacherCompanions(n, back)),
        back,
      );
    }
    function teacherNext(n, back) {
      const id = nextSkillInstructor(n.family);
      if (!id) return back();
      const boss = getGame().boss(id),
        region = D.regions.find((r) => r.id === boss.region);
      openMenu(
        'Higher ranks',
        (getGame().s.rescued[id] ? 'Visit ' : 'Rescue ') +
          boss.captive +
          ' — ' +
          region.name +
          '.\nThis instructor teaches higher hero-skill ranks.',
        [],
        back,
      );
    }
    // One short, class-specific reference shared by the skill list and trainers.
    // Rules/Campaign remain authoritative for ranks, cooldowns and availability.
    // The Keeper's Archive is optional deeper reading, not required for basics.
    const SkillReference =
      typeof PrototypeSkillReference !== 'undefined'
        ? PrototypeSkillReference
        : require('./skill-reference.js');
    function professionSkillCard(slot) {
      return SkillReference.card(getGame(), slot);
    }
    function rallyControls() {
      return getLanguage() === 'es'
        ? 'Pulsa Arenga para dar la orden. Mantén el botón 0,35 s para reagrupar, incluso si Arenga se está recargando. Durante los 5 s de Reagrupar, pulsa para cancelar.'
        : 'Tap Rally to give the order. Hold for 0.35 s to Recall, even during Rally recovery. Tap during the five-second Recall to cancel.';
    }
    function skillSections(info, preferred) {
      const forms = [info.auto, info.tap, info.charge].filter(Boolean);
      if (preferred && info[preferred]) forms.unshift(...forms.splice(forms.indexOf(info[preferred]), 1));
      return forms.map(
        (form) => ({
          title: form.title,
          text: form.effect,
          showConditions: true,
          rows: form.metrics.map((m) => ({
            label: m.label, value: SkillReference.value(m),
            condition: SkillReference.metricCondition(getGame(), m, form === info.charge),
          })),
        }),
      );
    }
    function skillRecovery(g, slot) {
      return {
        title: 'Recovery rules',
        text: g.independentSkillForms(slot)
          ? 'Tap and Charged recover independently.'
          : 'Charged starts both recovery timers and requires both to be ready.',
      };
    }
    function skillDetail(slot, back, preferred) {
      if (getGame().hero.class === 'ranger') {
        const g = getGame(), info = SkillReference.describe(g, slot), es = getLanguage() === 'es';
        if (!info) return;
        const reopen = () => skillDetail(slot, back, preferred);
        return openMenu(info.name, {
          summary: (es ? 'Nivel ' : 'Level ') + info.rank + '/6',
          sections: skillSections(info, preferred),
          skillNotes: true,
          note: slot === 4 ? rallyControls() + '\n' + translate(info.note) : info.note,
        }, [
          ...(info.rank < 6 ? [action(es ? 'Ver el próximo nivel' : 'Preview next level',
            () => rangerPreview(slot, reopen))] : []),
          action('Using skills', () => skillControls(reopen)),
        ], back);
      }
      const g = getGame(),
        info = SkillReference.describe(g, slot);
      if (!info) return;
      openMenu(
        'Skill ' + slot + ' · ' + info.name,
        {
          summary: 'Rank ' +
            info.rank +
            (!info.tap ? '' : info.rank === 8
              ? ' · Maximum rank'
              : slot === 1
                ? ' · Automatic basics, Tap and Charged use this rank.'
                : ' · This rank applies to both the normal and charged forms.') +
            (slot === 1 ? ' · Self-taught from Rank 1; rescued specialists refine it.' : ''),
          sections: [...skillSections(info, preferred), ...(info.tap && info.charge ? [skillRecovery(g, slot)] : [])],
          skillNotes: true,
          note: info.note,
        },
        [
          ...(info.rank < 8
            ? [
                action(
                  'Next rank · Preview',
                  () => skillUpgrade(slot, () => skillDetail(slot, back, preferred)),
                  'Compare changes and find an instructor.',
                ),
              ]
            : []),
          action(
            'Using skills',
            () => skillControls(() => skillDetail(slot, back, preferred)),
            'Tap, charge, cooldowns and damage figures.',
          ),
        ],
        back,
      );
    }
    function skillControls(back) {
      openMenu(
        'Using skills',
        {
          summary: getGame().s.mode === 'developer'
            ? (getLanguage() === 'es'
                ? 'Pulsa Ataque básico para cada golpe. Las habilidades normales están abajo y las cargadas arriba.'
                : 'Press Basic attack for each strike. Normal skills are below and charged skills above.')
            : isPhone() ? 'Basic attacks are automatic. Tap the lower bar for normal skills and the upper bar for charged skills. Preparation finishes automatically.' :
            'Click below for normal skills or above for charged skills. Hover for details. Click the description to open the Skill journal. You can also tap a skill key for normal or hold and release it for charged.',
          sections: [
            {
              title: 'Controls',
              text: isPhone() ? 'The buttons fill as your skills recover. Tap a recovering skill to queue it. Hold a skill for one second to inspect it. Tap the description to open the Skill journal. Some forms share recovery. A strong hit can interrupt preparation.' :
                'Click a recovering skill to queue it. The buttons fill as skills recover. Some forms share recovery. A strong hit can interrupt preparation.',
            },
            ...(getGame().hero.class === 'ranger' ? [{
              title: getLanguage() === 'es' ? 'Al aprender Arenga' : 'Once you learn Rally',
              text: rallyControls(),
            }, {
              title: 'Ranger',
              text: 'Field Treatment and Arrow Volley work automatically. You decide when to use Party Heal. The hawk must return before flying again.',
            }] : []),
            {
              title: 'Queued skills',
              text: 'An attack without a target waits while other skills can fire. Recall keeps the queue. Menus and pauses stop the timer. Six seconds out of combat, town entry, travel to another zone, death or reload clear the queue.',
            },
            {
              title: 'Reading effects',
              text: 'Damage figures use your current Power, before enemy defenses and situational bonuses. Healing cannot exceed maximum health. Distances use map units.',
            },
          ],
          note: getGame().hero.class === 'ranger'
            ? 'Recovery times include your Ranger passive and training. Raising a skill rank does not shorten them.'
            : 'Skill ranks do not shorten cooldowns. Discipline training can.',
        },
        [],
        back,
      );
    }
    function skillUpgrade(slot, back, instructor = null) {
      const g = getGame(),
        rank = g.hero.skills[slot - 1],
        next = rank + 1,
        info = SkillReference.describe(g, slot, next);
      if (!info) return back();
      const trainer =
          instructor?.family ||
          Object.keys(Campaign.rules.teachers).find(
            (id) =>
              Campaign.rules.teachers[id].train.includes(slot) &&
              Campaign.rules.teachers[id].maxRank >= next,
          ),
        cost = g.skillTrainingCost(slot, rank),
        arenaFree = g.s.mode === 'arena',
        costLabel = arenaFree ? 'FREE' : cost + ' crowns',
        previewOnly = !instructor,
        ready =
          instructor &&
          g.s.rescued[instructor.family] &&
          next <= g.teacherCatalog(instructor.family).maxRank;
      openMenu(
        info.name + ' · ' + (rank ? 'Rank ' + rank + ' → ' + next : 'Learn Rank 1'),
        {
          summary: previewOnly
            ? trainer
              ? 'Next instructor: ' + g.boss(trainer).captive + ' · ' + costLabel
              : 'No further instructor available.'
            : rank
              ? 'Current rank → next rank'
              : 'Learn both forms at Rank 1.',
          sections: rank
            ? SkillReference.changes(g, slot).map((block) => ({
                ...block,
                text: block.rows.length ? '' : 'No change at this rank.',
              }))
            : [...skillSections(info), ...(info.tap ? [skillRecovery(g, slot)] : [])],
          note: rank
            ? 'Only the values that change are shown. Your cooldowns stay the same.'
            : slot === 2 && !g.companionSecondSkillUnlocked()
              ? 'Soldiers learn Holy Cleave, Archers learn Piercing Volley and pets gain their charged skill. · ' +
                (g.hero.class === 'rogue'
                  ? 'Your Charmed companions also gain their elite traits.'
                  : 'Only Charmed companions trained as Ringleaders gain their elite traits.') +
                (info.note ? ' · ' + info.note : '')
              : info.note,
        },
        previewOnly
          ? []
          : [
              action(
                (rank ? 'Train ' : 'Learn ') + info.name + ' · ' + costLabel,
                () => {
                  const current = getGame();
                  // An old quote must never spend money on a different rank or class.
                  if (
                    current !== g ||
                    current.hero.skills[slot - 1] !== rank ||
                    current.skillTrainingCost(slot, rank) !== cost
                  )
                    return skillUpgrade(slot, back, instructor);
                  const learned = rank
                    ? current.upgrade(slot, instructor.family)
                    : current.learn(slot, instructor.family);
                  if (learned) back();
                  else skillUpgrade(slot, back, instructor);
                },
                !ready
                  ? 'Training unavailable here.'
                  : !arenaFree && g.hero.gold < cost
                    ? 'Need more crowns.'
                    : slot === 1
                      ? 'Also improves automatic basics.'
                      : 'Applies to Tap and Charged.',
                !ready || (!arenaFree && g.hero.gold < cost),
              ),
            ],
        back,
      );
    }
    const maneuverNamesEs = {
      "Desperate Feint": "Finta desesperada",
      "Flanking Snap": "Dentellada de flanco",
      "Blinding Dust": "Polvo cegador",
      "Fading Grasp": "Presa espectral",
      "Shadow Sidestep": "Paso lateral sombrío",
      "Bog Tangle": "Enredo del pantano",
      "Shield Reposition": "Recolocación del escudo",
      "Cinder Feint": "Finta de ceniza",
      "Covering Howl": "Aullido de cobertura",
      "Bowguard Withdrawal": "Retirada del arquero",
      "Spectral Backstep": "Paso atrás espectral",
      "Shadow Screen": "Cortina de sombras",
      "Shielded Backstep": "Retroceso con escudo",
      "Break Turn": "Viraje evasivo",
      "Guardian Covering Withdrawal": "Retirada cubierta del guardián",
      "Covering Withdrawal": "Retirada cubierta",
      "Gang Boss Smoke Trick": "Truco de humo del cabecilla",
      "Graveveil Retreat": "Retirada bajo el velo sepulcral",
      "Broodbank Coil": "Espiral de la ribera",
      "Alpha Covering Howl": "Aullido de cobertura del alfa",
      "Slingmaster Split Screen": "Cortina dividida del hondero",
      "Spectral Withdrawal": "Retirada espectral",
      "Dusktrail Screen": "Cortina del ocaso",
      "Reedbank Mudscreen": "Cortina de barro del juncal",
      "Crosswind": "Viento cruzado",
      "Cinder Spitter Smokecloud": "Nube de humo del escupidor de ceniza",
      "Repointing": "Rejuntado",
      "Impoundment": "Incautación",
      "Emergency Egress": "Salida de emergencia",
      "Pullout Resistance": "Resistencia al arranque",
      "Grout Curtain": "Cortina de inyección",
      "Crag Tyrant’s Shoulder Feint": "Finta de hombro de Crag Tyrant",
      "Crag Tyrant’s Paid Screen": "Cobertura a sueldo de Crag Tyrant",
      "Dreadmaw’s Ash Snare": "Trampa de ceniza de Dreadmaw",
      "Dreadmaw’s Idol Defiance": "Desafío del ídolo de Dreadmaw",
      "Cinder Warlord’s Flank Order": "Orden de flanqueo de Cinder Warlord",
      "Cinder Warlord’s Rearguard Order": "Orden de retaguardia de Cinder Warlord",
      "Break Contact": "Romper el contacto",
      "Crowd Dispersal": "Dispersión de la multitud",
      "Pressure Grouting": "Inyección a presión",
      "Matric Suction": "Succión matricial",
      "Drowned Keeper’s Floodgate Turn": "Giro de compuerta del Guardián Ahogado",
      "Ridge Tyrant’s Stone Feint": "Finta de piedra de Ridge Tyrant",
      "Ridge Tyrant’s Payroll Screen": "Cobertura de nómina de Ridge Tyrant",
      "Ashen Warlord’s Flank Command": "Orden de flanqueo del Señor de la Guerra de Ceniza",
      "Ashen Warlord’s Shielded Withdrawal": "Retirada protegida del Señor de la Guerra de Ceniza",
      "Ash Sentinel’s Guard Pivot": "Giro defensivo de Veyra",
      "Cindermaw’s Broodscreen Roar": "Rugido protector de Cindermaw",
      "Writ of Restraint": "Mandato de restricción",
      "Dark Lord’s Crown Decree": "Decreto de la Corona del Señor Oscuro",
      "Broodscreen Roar": "Rugido protector",
      "Flank Command": "Orden de flanqueo"
    };
    // Both the field guide and individual Charmed ability pages read live rules.
    function maneuverText(spec, friendly, es) {
      const t = (en, spanish) => es ? spanish : en;
      const sec = n => (es ? String(n).replace('.', ',') : n) + ' s';
      const pct = n => Math.round(n * 100) + (es ? ' %' : '%');
      const effects = [];
      const add = (en, spanish, seconds) => effects.push(t(en, spanish) + (seconds ? ' · ' + sec(seconds) : ''));
      if (spec.root) add('Root', 'Inmovilización', spec.root);
      if (spec.silence) add('Silence', 'Silencio', spec.silence);
      if (spec.slow) add('Slow', 'Ralentización', spec.slow);
      if (spec.dizzy) add('Dizzy', 'Mareo', spec.dizzy + Campaign.rules.cooldownBalance.slowDurationBonusSeconds);
      if (spec.weaken) add('Weaken ×' + spec.weaken, 'Debilitamiento ×' + spec.weaken, spec.seconds);
      if (spec.wither) add('Wither reduces healing received by ' + pct(spec.wither),
        'Marchitamiento reduce la curación recibida un ' + pct(spec.wither), spec.seconds);
      if (spec.cover) add('Dust cover hides the caster from direct attacks', 'La cobertura de polvo impide apuntar al lanzador', spec.cover);
      if (spec.haste) add('Haste +' + pct(spec.haste), 'Celeridad +' + pct(spec.haste), spec.seconds);
      if (spec.ward) add('Ward absorbs ' + pct(spec.ward), 'Barrera del ' + pct(spec.ward), spec.wardSeconds || spec.seconds);
      if (spec.push) add(spec.lateral ? 'Sideways push' : 'Push', spec.lateral ? 'Empujón lateral' : 'Empujón');
      if (spec.push) {
        add('A ' + spec.push + '-unit push deals 100% of the caster’s basic attack per ' +
          Campaign.rules.terrainUnitsPerBasic + ' units blocked by solid terrain. Partial distances count.',
          'Empuje de ' + spec.push + ' unidades. Cada ' + Campaign.rules.terrainUnitsPerBasic +
          ' unidades de empuje que impida el terreno sólido causan un 100 % del ataque básico del lanzador. El daño es proporcional.');
        if (spec.impactConcussion) add('Concussion on collision', 'Conmoción al chocar', spec.impactConcussion);
      }
      if (spec.scatter) add('Forced scatter', 'Dispersión forzada', spec.scatter);
      if (spec.interrupt) add('Interrupts one unfinished preparation within ' + spec.interrupt + ' units of the target',
        'Interrumpe una sola preparación en un radio de ' + spec.interrupt + ' unidades alrededor del objetivo');
      if (spec.rally) {
        const r = Campaign.rules.tacticalUtilityRally;
        if (friendly) add('Nearby companions gain ' + pct(r.move) + ' movement speed and ' + pct(r.attack) + ' basic attack speed',
          'Los compañeros cercanos ganan un ' + pct(r.move) + ' de velocidad de movimiento y un ' + pct(r.attack) + ' de velocidad de ataque básico', spec.rally);
        else add('Rallies supporting troops', 'Arenga a las tropas de apoyo', spec.rally);
      }
      if (spec.guard) add('Ward for responding troops ' + pct(spec.guard), 'Barrera del ' + pct(spec.guard) + ' para las tropas que acudan', spec.rally);
      const bonus = {
        retry: ['recovery after a successful interrupt', 'la recuperación tras una interrupción efectiva'],
        root: ['Root', 'la inmovilización'], silence: ['Silence', 'el silencio'],
        cover: ['Dust cover', 'la cobertura de polvo'], rally: ['Rally', 'la arenga'],
        dizzy: ['Dizzy', 'el mareo'], slow: ['Slow', 'la ralentización'],
        seconds: spec.weaken ? ['Weaken', 'el debilitamiento'] : spec.wither ? ['Wither', 'el marchitamiento']
          : spec.haste ? ['Haste', 'la celeridad'] : ['Ward', 'la barrera'],
      }[spec.enhanced];
      if (bonus) add('A critical extends ' + bonus[0], 'Un crítico prolonga ' + bonus[1]);
      return effects.join(' · ');
    }
    function maneuverIcon(spec) {
      for (const key of ['interrupt','root','silence','scatter','cover','ward','haste','dizzy','slow','weaken','wither','rally'])
        if (spec[key]) return key;
    }
    function combatConditions(back = closeMenu) {
      const es = getLanguage() === 'es';
      const Archive = typeof PrototypeArchive !== 'undefined' ? PrototypeArchive : require('./archive.js');
      const topics = Archive.conditionTopics(Campaign.rules);
      const entry = (icon, name) => {
        const [, brief] = topics.find(topic => topic[0] === name);
        return [icon, name, Archive.translateArchiveLabel(name), brief, Archive.translateArchive(brief)];
      };
      const entries = [
        ['☾', 'Monsters after dark', 'Monstruos de noche', 'Monsters have more health, move faster and hit harder. They attack faster and block more skills.', 'Los monstruos tienen más vida, se mueven y atacan más rápido, golpean más fuerte y bloquean más habilidades.'],
        ['', 'Slow', 'Ralentización', 'Move more slowly and deal 10% less damage per stack. Critical hits ignore this penalty. Cooldowns are unaffected.', 'Te mueves más despacio e infliges un 10 % menos de daño por acumulación. Los críticos ignoran esta reducción. La recuperación no cambia.'],
        ['', 'Dizzy', 'Mareo', 'Movement and recovery slow down. Up to four stacks on your party and six on enemies. Critical actions and calls for help keep their usual recovery.', 'Te mueves y te recuperas más despacio. Hasta cuatro acumulaciones en tu grupo y seis en los enemigos. Los críticos y las llamadas de auxilio conservan su recuperación habitual.'],
        ['', 'Retreat Prevented', 'Retirada impedida', 'The hawk stopped this retreat. The enemy can still move and fight, but must wait to try the same retreat again.', 'El halcón interrumpió la retirada. El enemigo puede moverse y luchar, pero deberá esperar para volver a retirarse de la misma forma.'],
        entry('', 'Silence'),
        entry('◌', 'Wither'),
        ['', 'Root', 'Inmovilización', 'You cannot move. You can still attack, heal and use skills.', 'No puedes moverte. Puedes atacar, curar y usar habilidades.'],
        entry('', 'Concussion'),
        entry('', 'Armorbreaker'),
        ['', 'Forced scatter', 'Dispersión forzada', 'You move away from the caster briefly.', 'Te alejas brevemente de quien usó la habilidad.'],
        ['ϟ', 'Interrupted charges', 'Carga interrumpida', 'Damage or a feint can interrupt an unfinished charge. You can retry shortly.', 'El daño o una finta pueden interrumpir una carga en curso. Podrás intentarlo de nuevo en breve.'],
        ['↓', 'Weaken', 'Debilitamiento', 'Each stack reduces damage dealt and healing given by 10%.', 'Cada acumulación reduce un 10 % el daño que infliges y la curación que proporcionas.'],
        ['⚡', 'Fracture', 'Fractura', 'The enemy takes more damage.', 'El enemigo recibe más daño.'],
        ['◈', 'Skill Block', 'Bloqueo de habilidades', 'Blocking reduces damage by 75% and stops linked effects. A block stops a straight attack or charge at the blocker. In a cone or circle, it protects only the blocker. Critical hits bypass the block.', 'Bloquear reduce el daño un 75 % e impide los efectos del golpe. Un bloqueo detiene un ataque en línea recta o una embestida. En un cono o círculo, solo protege a quien bloquea. Los golpes críticos no se pueden bloquear.'],
        ['⚑', 'Taunt', 'Provocación', 'Judgment draws ordinary attacks to the Paladin. Boss specials can still target others.', 'Juicio atrae los ataques normales hacia el paladín. Los jefes aún pueden dirigir sus habilidades a otros.'],
        ['◐', 'Shadow Step', 'Paso sombrío', 'Your decoy draws pursuers. Manual skill hits reveal you to the boss or captain struck.', 'El señuelo atrae a tus perseguidores. Si aciertas con una habilidad manual, el jefe o capitán alcanzado te descubre.'],
        ['»', 'Haste', 'Celeridad', 'Increases movement speed.', 'Te mueves más rápido.'],
        ['♟', 'Companion Rally', 'Arenga', 'Rallied allies follow your target, move faster and use basic attacks faster.', 'Tus aliados siguen a tu objetivo, se mueven más rápido y aceleran sus ataques básicos.'],
        ['⬡', 'Shields and wards', 'Escudos y protecciones', 'Reduce incoming damage. You can still get hurt.', 'Reducen el daño que recibes. Aún pueden herirte.'],
        ['✦', 'Immunity', 'Inmunidad', 'Prevents hits while active.', 'Mientras dure, no te alcanzan los golpes.'],
        ['♜', 'Fortifications and covering fire', 'Fortificaciones y fuego de cobertura', 'Defenders take less damage inside a fort. Ranged defenders can shoot farther and over their walls.', 'Los defensores reciben menos daño dentro del fuerte. Los tiradores tienen más alcance y disparan por encima de los muros.'],
        ['≋', 'Dust cover', 'Cobertura de polvo', 'Blocks direct targeting. Area attacks still work.', 'Impide seleccionar un objetivo directo. Los ataques de área siguen funcionando.'],
        ['↧', 'Shadow Pin', 'Sombra clavada', 'A pinned enemy cannot move or be selected by Silver Thread. It can still attack, cast, heal and grant auras.', 'Un enemigo inmovilizado no puede moverse ni ser elegido por Hilo de plata. Puede atacar, usar habilidades, curar y otorgar auras.'],
        ['⌁', 'Abduction', 'Secuestro', 'Bound enemies can fight but lose leader auras and cannot grant them. Allies cannot start healing them, even in an area. Self-healing, ongoing treatments, regeneration and life steal continue.', 'Los enemigos atados pueden luchar, pero no reciben ni otorgan auras de liderazgo. Sus aliados no pueden iniciar curaciones sobre ellos, ni siquiera en área. Se conservan la autocuración, los tratamientos en curso, la regeneración y el robo de vida.'],
        ...(Campaign.rules.heroTactics.ranger.thread.tiredEnabled ? [['Ⅱ', 'Tired', 'Cansancio', 'Each bind adds one Tired stack, up to two. Your next bind lasts 75% of its usual duration with one stack or 50% with two. Each stack lasts 10 s. Leaving combat clears both. Damage stays the same.', 'Cada vez que atas a uno o varios enemigos, sumas un nivel de Cansancio, hasta dos. Con un nivel, el siguiente vínculo dura el 75% de lo habitual. Con dos, dura el 50%. Cada nivel dura 10 s. Al salir del combate, desaparecen ambos. El daño se mantiene.']] : []),
        ['↠', 'Displacement', 'Desplazamiento', 'When solid terrain stops a damaging push or Implosion, every 50 units of lost movement adds one basic attack. Losing 25 adds half. Resistance shortens movement first. Shield Reposition, Crosswind and Floodgate Turn deal only this impact damage.', 'En los empujones con daño e Implosión, cada 50 unidades de desplazamiento que impida el terreno sólido añaden un ataque básico. Si impide 25, añaden la mitad. La resistencia acorta primero el desplazamiento. Recolocación del escudo, Viento cruzado y Giro de compuerta solo infligen este daño por impacto.'],
        ['✧', 'Field Treatment', 'Cura de campaña', 'One single-target heal can overlap with Party Heal. A small green pulse marks a lingering tick. Field Treatment chooses the patient automatically.', 'Una cura individual puede coincidir con Curación de grupo. Un destello verde señala cada pulso posterior. Cura de campaña elige al paciente automáticamente.'],
        ['✚', 'The Last Lesson', 'La última lección', 'A mint cross means Last Breath is ready. Within 600 units each ally can survive one lethal hit. Healing continues outside the radius. Echoes share single-target healing with other wounded allies who are free of primary treatment.', 'La cruz verde indica que Último aliento está disponible. En un radio de 600, cada aliado puede sobrevivir a un golpe letal. La cura continúa fuera del radio. Los ecos comparten la cura individual con los demás aliados heridos que no reciban tratamiento principal.'],
        ["", "Basic attack damage", "Daño de ataques básicos", "Basic attacks deal more damage.", "Los ataques básicos infligen más daño."],
        ["", "Faster recovery", "Recuperación acelerada", "Cooldowns run faster. Some songs speed up only special skills.", "Se acortan los tiempos de recarga. Algunas canciones solo aceleran las habilidades especiales."],
        ["", "Cast protection", "Lanzamiento protegido", "Helps prevent interruptions while preparing a skill.", "Ayuda a evitar interrupciones mientras preparas una habilidad."],
        ["", "Mending", "Restauración", "Recover health over time and receive stronger healing.", "Recuperas salud poco a poco y recibes más curación."],
        ["", "Slow and Dizzy resistance", "Resistencia a la lentitud y al mareo", "Inside the field, Slow and Dizzy have less effect.", "Dentro del área, la lentitud y el mareo te afectan menos."],
        ["", "Increased damage", "Daño aumentado", "All attacks deal more damage.", "Todos los ataques infligen más daño."],
        ["", "Critical chance", "Probabilidad de crítico", "Critical hits are more likely.", "Es más probable que asestes un golpe crítico."],
        ["", "Special damage", "Daño especial", "Special skills deal more damage.", "Las habilidades especiales infligen más daño."],
        ['✚', 'Healing in battle', 'Curación en combate', 'Heals living allies. Fallen companions need recovery. Some enemies heal each other too.', 'Solo cura a los aliados vivos. A los caídos tienes que recuperarlos. Algunos enemigos también se curan entre sí.'],
      ];
      const icons = {
        'Basic attack damage': 'basicPower',
        'Faster recovery': 'recovery',
        'Cast protection': 'protection',
        'Mending': 'mending',
        'Slow and Dizzy resistance': 'resistance',
        'Increased damage': 'power',
        'Critical chance': 'critical',
        'Special damage': 'specialPower',
        'Retreat Prevented':'retreat-prevented', Slow:'slow', Dizzy:'dizzy', Silence:'silence', Wither:'wither', Root:'root',
        Concussion:'concussion', Armorbreaker:'armorbreak', 'Forced scatter':'scatter',
        'Interrupted charges':'interrupt', Weaken:'weaken', Fracture:'fracture', 'Skill Block':'block',
        Taunt:'taunt', 'Shadow Step':'decoy', Haste:'haste', 'Companion Rally':'rally',
        'Shields and wards':'ward', Immunity:'immunity', 'Dust cover':'cover', 'Shadow Pin':'root',
        Abduction:'bind', Tired:'tired', Displacement:'push' };
      const direct = es ? 'Daño directo de las maniobras' : 'Direct maneuver damage';
      const guide = es ? 'Maniobras sin daño directo' : 'Maneuvers without direct damage';
      openMenu('Combat conditions', {
        sections: entries.map(([icon, en, name, brief, detail]) =>
          ({ title: (icon && !icons[en] ? icon + '  ' : '') + (es ? name : en), text: es ? detail : brief,
            condition: icons[en] })),
      }, [action(guide, () => openMenu(guide, {
        sections: Object.entries(Campaign.rules.tacticalUtility).map(([name, spec]) => ({
          title: es ? maneuverNamesEs[name] : name, condition: maneuverIcon(spec),
          text: maneuverText(spec, ['Broodscreen Roar','Flank Command'].includes(name), es),
        })),
      }, [], () => combatConditions(back), { view: 'field-reference' })), action(direct, () => {
        const spanish = {
          'Bone Hook': 'Gancho de hueso',
          'Disengaging Shot': 'Disparo de retirada',
          'Battle Shove': 'Empujón de combate',
          'Rockside Slam': 'Golpe de roca',
          'Retreating Bog Spit': 'Escupitajo de retirada',
          'Reed Spit Screen': 'Cortina de saliva de los juncos',
          'Cinder Spit Screen': 'Cortina de ascuas',
          'Retreating Axe': 'Hachazo de retirada',
          'Covering Stone': 'Pedrada de cobertura',
          'Alpha Crossbite': 'Mordida cruzada del alfa',
          'Ossuary Rattle': 'Traqueteo del osario',
          'Nightclaw Reversal': 'Contraataque de garra nocturna',
          'Reedquake Kick': 'Patada sísmica de los juncos',
          'Bow Captain Shoulder Break': 'Rompehombros del capitán de arqueros',
          'Shieldwall Counterturn': 'Giro del muro de escudos',
          'Ashmane Backlash': 'Revancha de crin cenicienta',
          'Warband Shoulder Drive': 'Carga de hombro de la partida de guerra',
          'Boulderhand Sweep': 'Barrido de mano pétrea',
          'Bone Archer Pinning Volley': 'Salva de contención del arquero de hueso',
          'Broodspit Barrage': 'Lluvia de saliva de la camada',
          'Veteran Archer Denial Shot': 'Disparo de contención del arquero veterano',
          'Crown Volley Screen': 'Salva de cobertura de la Corona',
          'Axe Thrower Crossfire': 'Fuego cruzado de hachas',
          'Stone Thrower Denial': 'Pedrada de contención',
          'Crown Direwolf Archer Dash': 'Embestida del arquero montado de la Corona',
          'Crown Direwolf Lance Dash': 'Carga del lancero montado de la Corona',
          'Wedge': 'Cuña',
          'Disarticulation': 'Desarticulación',
          'Drowned Keeper’s Undertow': 'Resaca del Guardián Ahogado',
          'Garun’s Lateral Load Transfer': 'Transferencia lateral de carga de Garun',
          'Abyss Dragon’s High Yo-Yo': 'Yo-yo alto del dragón del abismo',
          'Ash Sentinel’s Reversal': 'Contraataque del centinela de ceniza',
          'Cindermaw’s Ember Hook': 'Gancho de ascuas de Cindermaw',
          'Rotational Slump': 'Deslizamiento rotacional',
          'Garun’s Passive Earth Pressure': 'Empuje pasivo de tierras de Garun',
          'Abyss Dragon’s Wingover': 'Viraje del dragón del abismo',
          'Dust Entrainment': 'Arrastre de polvo',
          'Sand Boil': 'Ebullición de arena',
          'Mud Pumping': 'Bombeo de lodo',
          'Bad Deal': 'Mal negocio',
          'Soul Drain': 'Drenaje de alma',
          'Territorial Shove': 'Empujón territorial',
          'Captain Reversal': 'Contraataque del capitán',
          'Battlefield Reversal': 'Contraataque en el campo de batalla',
          'TRUE Countermaneuver': 'Contramaniobra TRUE',
        };
        openMenu(direct, {
          sections: Object.entries(Campaign.rules.maneuverDamage).map(([name, factor]) => ({
            title: es ? spanish[name] : name,
            text: Math.round(factor * 100) + (es ? '% del ataque básico' : '% of a basic attack') +
              (name === 'Mud Pumping' ? (es ? ' · Solo el impacto inicial' : ' · Initial impact only') : ''),
          })),
        }, [], () => combatConditions(back), { view: 'field-reference' });
      })], back, { view: 'field-reference' });
    }
    function skillBook(back = closeMenu) {
      const game = getGame(),
        choices = game.hero.class === 'ranger' ? Campaign.rules.rangerTraining.lessons
          .filter(({id}) => game.skillLevel(id))
          .map(({id}) => {
            const card = professionSkillCard(id);
            return skillChoice(translate(card.name) + (getLanguage() === 'es' ? ' · Nivel ' : ' · Level ') +
              game.skillLevel(id), () => skillDetail(id, () => skillBook(back)), card.role);
          }) : D.skills
          .filter(([slot]) => game.hero.skills[slot - 1] > 0)
          .map((s) => {
            const slot = s[0],
              card = professionSkillCard(slot),
              rank = game.hero.skills[slot - 1] || 0;
            return skillChoice(
              'Skill ' + slot + ' · ' + card.name + ' · Rank ' + rank,
              () => skillDetail(slot, () => skillBook(back)),
              rank ? card.role : card.name,
            );
          });
      openMenu(
        'Skill journal',
        game.hero.class === 'ranger' ?
          (getLanguage() === 'es' ? 'Cada habilidad se entrena por separado hasta el nivel 6.' :
            'Train each skill separately up to level 6.') + '\n' +
            rangerGearJournal(game)
          : 'Choose a skill to see what it does, how long it takes to recover and what improves at the next rank.',
        [
          ...choices,
          skillChoice(
            'Combat conditions',
            () => combatConditions(() => skillBook(back)),
            'Slow, Dizzy, Silence, interruption and protection',
          ),
          ...companionReference(game, () => skillBook(back)),
        ],
        back,
      );
    }
    function companyTroops(g) {
      return new Set(g.activeLivingParty().filter(u => !u.charmOrigin).map(u => u.type));
    }
    function companionReference(g, back) {
      const troops = companyTroops(g);
      return troops.has('archer') || troops.has('soldier') ||
        (g.hero.class !== 'paladin' && g.activeLivingParty().some(u => !g.companyRanged(u)))
        ? [action('Companion combat skills', () => companionSkills(back))] : [];
    }
    function companionSkills(back) {
      const g = getGame(), es = getLanguage() === 'es';
      const { first, second, veteran: v, provoke } = Campaign.rules.companionSkills;
      const ready = g.companionSecondSkillUnlocked();
      const rank = (es ? 'Expedición ' : 'Expedition ') + v.expeditionRank + ' · ';
      const time = skill => ' · ' + skill.cooldown + ' s';
      const power = x => Math.round(x * 100) + '%';
      const troops = companyTroops(g);
      const veteran = g.s.expeditionRank >= v.expeditionRank;
      const otherMelee = g.activeLivingParty().some(u => !g.companyRanged(u) &&
        (u.type !== 'soldier' || u.charmOrigin));
      const provokeTime = !troops.has('soldier') ? time(provoke)
        : otherMelee ? (es ? ' · Soldado ' : ' · Soldier ') + provoke.soldierCooldown +
          (es ? ' s · Otros ' : ' s · Others ') + provoke.cooldown + ' s'
        : ' · ' + provoke.soldierCooldown + ' s';
      openMenu('Companion combat skills', {
        sections: [
          { title: es ? 'En combate' : 'In combat', text: es ? 'Tus compañeros atacan por su cuenta. Si no hay a quién atacar, la habilidad sigue lista. El daño se compara con un ataque básico. Estas son las cifras iniciales. Consulta las de cada compañero en Habilidades y maestría.'
          : 'Companions use skills automatically. With no target, attacks stay ready. Damage is relative to one basic attack. These are starting values. See Abilities & mastery for your companion’s own figures.' },
          g.hero.class !== 'paladin' && (troops.has('soldier') || otherMelee) &&
            { condition: 'taunt', title: (es ? 'Cuerpo a cuerpo · Provocar' : 'Melee · Provoke') + provokeTime,
              text: es ? `Si te atacan, un defensor a menos de ${provoke.range} unidades atrae al enemigo durante ${provoke.duration} s (${provoke.bossDuration} s contra jefes). No causa daño. Reagrupar cancela la provocación.`
                : `When you are targeted, a defender within ${provoke.range} units draws the attacker for ${provoke.duration} s (${provoke.bossDuration} s for bosses). Deals no damage. Recall ends Provoke.` },
          troops.has('soldier') && { condition: veteran ? 'ward' : undefined, title: (es ? 'Soldado · Golpe potente' : 'Soldier · Power Strike') + time(first),
            text: (es ? 'Un golpe cuerpo a cuerpo de ' : 'One melee hit for ') + power(first.multiplier) +
              '.' + (veteran ? ' ' + rank + (es ? 'Si acierta, reduce el daño recibido un ' : 'On hit, reduces incoming damage by ') +
              power(v.soldierWard) + (es ? ' durante ' : ' for ') + v.soldierWardSeconds + ' s.' : '') },
          troops.has('soldier') && { showConditions: true, title: es ? 'Soldado · Guardia' : 'Soldier · Guard',
            text: es ? 'Con la mitad de salud o menos, o ante un ataque que no puede esquivar, se vuelve inmune durante 2,5 s. Puede hacerlo cada ' + Campaign.rules.companionSkills.guardCooldown + ' s.'
              : 'At half health or less, or when a warned attack cannot be avoided, the Soldier becomes immune for 2.5 seconds, once every ' + Campaign.rules.companionSkills.guardCooldown + ' seconds.' },
          troops.has('archer') && { showConditions: true, title: (es ? 'Ranger · Disparo triple' : 'Ranger · Triple Shot') + time(first),
            text: (es ? 'Tres flechas al mismo objetivo, 100% cada una. Puede disparar mientras se acerca o vuelve a la formación. ' : 'Three arrows at one target, 100% each. Can fire while closing in or returning to formation. ') +
              (veteran ? rank + (es
                ? 'Durante 3 s, la primera flecha reduce la armadura un 20%, la segunda reduce el daño y la curación que produce el enemigo un 10% y la tercera reduce la curación que recibe un 25%. Cada flecha debe acertar.'
                : 'Each effect lasts 3s. The first arrow cuts armor by 20%. The second cuts damage dealt and healing given by 10%. The third cuts healing received by 25%.') : '') },
          troops.has('archer') && { title: es ? 'Ranger · Curación' : 'Ranger · Heal',
            text: es ? 'Cura por su cuenta a un miembro herido del grupo.' : 'Automatically heals a wounded party member.' },
          ready && troops.has('soldier') && { title: (es ? 'Soldado · Tajo sagrado' : 'Soldier · Holy Cleave') + time(second),
            text: power(second.soldier.multiplier) + (es ? ' a cada enemigo en un cono frontal.' : ' to each enemy in a forward cone.') },
          ready && troops.has('archer') && { title: (es ? 'Ranger · Descarga perforante' : 'Ranger · Piercing Volley') + time(second),
            text: power(second.archer.multiplier) + (es ? ' por impacto contra enemigos en línea. Ignora la armadura.' : ' per hit against enemies in a line. Ignores armor.') },
        ].filter(Boolean),
        note: ready ? '' : es ? 'Aprende tu segunda habilidad para desbloquear las de tus compañeros.'
          : 'Learn your second skill to unlock theirs.',
      }, [], back, { view: 'field-reference' });
    }
    function keeperLedger(back = closeMenu) {
      if (!getGame().keeperReadLedger()) return;
      openMenu(
        'The Keeper’s ledger',
        approvedNarrative.P06.en,
        [action('Close the ledger', back)],
        back,
      );
    }
    // A2/A3 Archive navigation: one stable callback tree per game and entry route.
    // The shared menu history compares back-function identity and title; recreating
    // these callbacks on every Back used to lose both selection and scroll position.
    const archiveSessions = new WeakMap();
    function keeperTopics(back = closeMenu) {
      const game = getGame();
      if (!game.s.keeperPact || !game.keeperAvailable()) return;
      let routes = archiveSessions.get(game);
      if (!routes) {
        routes = new Map();
        archiveSessions.set(game, routes);
      }
      let session = routes.get(back);
      if (!session) {
        const archive =
          typeof PrototypeArchive !== 'undefined' ? PrototypeArchive : require('./archive.js');
        const shelfBacks = new Map(),
          answerBacks = new Map();
        const available = () => getGame() === game && game.s.keeperPact && game.keeperAvailable();
        const allSections = () => archive.sections(game, { D, R: Campaign.rules });
        const sectionByTitle = (title) => allSections().find((item) => item.title === title);
        const guarded = () => {
          if (available()) return true;
          back();
          return false;
        };
        // Headings are visual scan aids, not new lore or additional shelf levels.
        // They never enter the keyboard button order and cannot hide a topic.
        function groupName(section, topicTitle, index) {
          if (section.title === 'Adversaries and their attacks') {
            if (index === 0) return 'The TRUE adversaries';
            if (topicTitle === 'Creatures encountered') return 'Creatures encountered';
            const boss = D.bosses.find((b) => b.name === topicTitle);
            return boss?.kind === 'field' ? 'Field adversaries' : 'Dungeon guardians';
          }
          if (section.title === 'The Crown and its institutions')
            return index < 7 ? 'Offices and governors' : 'People and records';
          return null;
        }
        function answer(sectionTitle, topicTitle, figures = false) {
          if (!guarded()) return;
          const topic = sectionByTitle(sectionTitle)?.topics.find(
            ([title]) => title === topicTitle,
          );
          if (!topic || (figures && !topic[2])) return shelf(sectionTitle);
          const id = sectionTitle + ':' + topicTitle;
          if (!shelfBacks.has(sectionTitle))
            shelfBacks.set(sectionTitle, () => shelf(sectionTitle));
          if (!answerBacks.has(id)) answerBacks.set(id, () => answer(sectionTitle, topicTitle));
          const actions = [];
          if (!figures && topic[2])
            actions.push(
              action('Show me the figures', () => answer(sectionTitle, topicTitle, true)),
            );
          if (figures) actions.push(action('Return to the answer', answerBacks.get(id)));
          actions.push(action('Another question', shelfBacks.get(sectionTitle)));
          actions.push(action('All shelves', index));
          openMenu(
            topicTitle,
            topic[figures ? 2 : 1],
            actions,
            figures ? answerBacks.get(id) : shelfBacks.get(sectionTitle),
            { view: 'archive-reading', archiveSection: sectionTitle, archiveFigures: figures },
          );
        }
        function shelf(sectionTitle) {
          if (!guarded()) return;
          const section = sectionByTitle(sectionTitle);
          if (!section) return index();
          const actions = [];
          let previousGroup;
          for (const [position, [title]] of section.topics.entries()) {
            const group = groupName(section, title, position);
            if (group && group !== previousGroup) actions.push({ kind: 'section', label: group });
            previousGroup = group;
            actions.push(action(title, () => answer(sectionTitle, title)));
          }
          openMenu(section.title, section.intro, actions, index, { view: 'archive-shelf' });
        }
        function index() {
          if (!guarded()) return;
          const sections = allSections();
          openMenu(
            'The Keeper’s shelves',
            approvedNarrative.P03.en,
            sections.map((section) =>
              action(
                section.title,
                () => shelf(section.title),
                section.intro + ' · ' + section.topics.length + ' questions',
              ),
            ),
            back,
            { view: 'archive-index' },
          );
        }
        session = { index };
        routes.set(back, session);
      }
      session.index();
    }
    function keeper(back = closeMenu) {
      const game = getGame();
      if (!game.keeperAvailable()) return;
      if (!game.s.keeperPact) {
        const ready = game.keeperPactReady();
        openMenu(
          'The Drowned Keeper',
          ready ? approvedNarrative.P02.en : approvedNarrative.P01.en,
          ready
            ? [
                action('Promise to protect the Archive', () => {
                  if (getGame() !== game || !getGame().keeperPactReady()) {
                    back();
                    return;
                  }
                  if (getGame().promiseKeeper()) keeper(back);
                }),
              ]
            : [action('Leave him to his books', back)],
          back,
        );
        return;
      }
      keeperTopics(back);
    }
    function supplier(n, back = closeMenu) {
      const manaEnabled = Campaign.rules.resourceMode.manaEnabled;
      const advanced = n.kind === 'alchemist',
        vitalityRank = getGame().companionVitalityRank(),
        vitalityCost = getGame().companionVitalityCost(),
        respecCost = getGame().talentRespecCost(),
        spentTalents = (getGame().hero.talents || []).reduce((sum, v) => sum + v, 0),
        healRank = getGame().rangerSupportRank('health'),
        manaRank = getGame().rangerSupportRank('mana'),
        healCost = getGame().rangerSupportCost('health'),
        manaCost = getGame().rangerSupportCost('mana');
      if (!advanced) {
        const g = getGame();
        g.unloadCompanyTribute(n);
        const h = g.hero, spanish = getLanguage() === 'es';
        const starter = !h.weapon && !h.armorTier && !h.legacyEquipped && !g.s.legacyInventory?.length &&
          !Object.keys(h.reforges || {}).length && !g.preparationTonicStock() && !h.tonic;
        const pockets = !starter ? '' : spanish
          ? 'Llevas los bolsillos vacíos. Solo tienes tu ropa de viaje y tu arma. Al menos te quedan bien. '
          : 'Your pockets are empty. All you have are your traveling clothes and your weapon. At least they look nice. ';
        const inventoryLink = action(spanish ? 'Mi inventario' : 'My inventory',
          () => inventory(() => supplier(n, back), true),
          pockets + (spanish ? 'Coronas: ' : 'Crowns: ') + Math.floor(h.gold));
        if (g.zoneId === 'vale' && g.zone().npcs.includes(n) && n.kind === 'supplier' &&
            !g.tutorialSkipped() && g.s.discovered['npe:v1:guidedSequence'] === true)
          g.s.discovered['npe:v1:tour-supplies'] = true;
        if ((g.s.expeditionRank || 1) < 2 && g.zoneId === 'vale' &&
            !g.tutorialSkipped() && g.s.discovered['npe:v1:guidedSequence'] === true) {
          const es = getLanguage() === 'es';
          openMenu(
            n.name,
            es
              ? 'Aquí puedes entregar el tributo que recuperen tus compañeros a cambio de coronas. Para enviarlos a recoger tributo, primero tendrás que rescatar a Mira y aprender el rango 2 de Expedición.'
              : 'Here you can exchange the tribute your companions recover for crowns. Before you can send them to collect tribute, you will need to rescue Mira and learn Expedition Rank 2.',
            [inventoryLink, ...(g.s.quests['quest-tutorial-board']?.paid ? reading(n.id, () => supplier(n, back)) : [])],
            back,
            { view: 'npc-service-catalog' },
          );
          return;
        }
        openMenu(
          n.name,
          'Tribute collection and delivery. Visiting unloads all company cargo, including resting and fallen companions.',
          [inventoryLink, barracksGatherAction(n, () => supplier(n, back)), ...reading(n.id, () => supplier(n, back))],
          back,
          { view: 'npc-service-catalog' },
        );
        return;
      }
      openMenu(
        n.name,
        firstSpecialistConversation(n) || (n.presentation === 'archive-restorer'
          ? approvedNarrative.P04.en
          : manaEnabled
            ? approvedNarrative.P07.en
            : approvedNarrative.P07_nomana.en),
        [
          { kind: 'section', label: 'Preparation Tonics' },
          ...(!getGame().hero.tonic && getGame().preparationTonicStock()
            ? [storedTonicAction(() => supplier(n, back))]
            : []),
          action(
            tonicBuyLabel(),
            () => {
              if (getGame().purchasePreparationTonic()) supplier(n, back);
            },
            tonicDetails(),
            getGame().hero.gold < getGame().preparationTonicCost() ||
              getGame().preparationTonicStock() >= 10000,
          ),
          { kind: 'section', label: 'Ranger support' },
          action(
            healRank >= 2
              ? 'Ranger Heal · Rank 2 · MAX'
              : 'Upgrade Ranger Heal · Rank 2 · ' + healCost + ' crowns',
            () => {
              getGame().trainRangerSupport('health', n.family);
              supplier(n, back);
            },
            healRank >= 2
              ? 'Restores 150 HP over five seconds to one target · hero has priority · maximum training'
              : '60 → 150 HP over five seconds to one target · same ' + Campaign.rules.rangerSupport.cooldown + 's per-Ranger Heal cooldown',
            healRank >= 2 || getGame().hero.gold < healCost,
          ),
          ...(manaEnabled
            ? [
                action(
                  manaRank >= 2
                    ? 'Ranger Mana Recovery · Rank 2 · MAX'
                    : 'Upgrade Ranger Mana Recovery · Rank 2 · ' + manaCost + ' crowns',
                  () => {
                    getGame().trainRangerSupport('mana', n.family);
                    supplier(n, back);
                  },
                  manaRank >= 2
                    ? 'Restores 100 MP over five seconds to the hero · maximum training'
                    : '40 → 100 MP over five seconds · same ' + Campaign.rules.rangerSupport.cooldown + 's per-Ranger Mana Recovery cooldown',
                  manaRank >= 2 || getGame().hero.gold < manaCost,
                ),
              ]
            : []),
          { kind: 'section', label: 'Training and resets' },
          action(
            'Train Companion Vitality · Rank ' +
              (vitalityRank + 1) +
              ' · ' +
              vitalityCost +
              ' crowns',
            () => {
              getGame().trainCompanionVitality(n.family);
              supplier(n, back);
            },
            getLanguage() === 'es'
              ? '+10% de PV máximos para todos tus compañeros, incluidos los futuros. Se suma a la maestría. Ahora +' + vitalityRank * 10 + '%.'
              : '+10% max HP for all companions, including future recruits. Adds to Mastery. Currently +' + vitalityRank * 10 + '%.',
            getGame().hero.gold < vitalityCost,
          ),
          action(
            'Reset discipline training · ' + respecCost + ' crowns',
            () => {
              getGame().resetTalents(n.family);
              supplier(n, back);
            },
            spentTalents
              ? 'Refund ' +
                  spentTalents +
                  ' spent training point' +
                  (spentTalents === 1 ? '' : 's') +
                  ' · level, skills and equipment stay unchanged'
              : 'No spent training points to refund',
            !spentTalents || getGame().hero.gold < respecCost,
          ),
          ...specialistReading(n, () => supplier(n, back)),
        ],
        back,
        { view: 'npc-service-catalog' },
      );
    }
    function gearLessonText(key, tier) {
      const es = getLanguage() === 'es', cfg = Campaign.rules.heroTactics.ranger.gear;
      if (key === 'heart') {
        const bonus = Math.round(100 * cfg.heartBonus[tier]);
        return es
          ? `Buscacorazones · Nivel ${tier}. Tus disparos básicos hacen más daño a medida que el enemigo pierde vida. Con un 20 % de vida o menos, recibe un ${bonus} % más.`
          : `Heartseeker · Level ${tier}. Your basic shots hit harder as the enemy loses HP, up to ${bonus}% extra at 20% HP or less.`;
      }
      if (key === 'pierce') {
        const targets = getGame().piercingArrowTargets(cfg.pierceRank[tier]);
        return es
          ? `Flecha perforante · Nivel ${tier-1}. Si está lista, cada disparo básico tiene un 20 % de probabilidad de lanzar otra flecha que atraviesa hasta ${targets} enemigos e ignora su armadura.`
          : `Piercing Arrow · Level ${tier-1}. When ready, each basic shot has a 20% chance to fire an extra arrow through up to ${targets} enemies, ignoring armor.`;
      }
      const radius = getGame().arrowRainSpec(cfg.rainRank[tier]).radius;
      return es
        ? `Lluvia de flechas · Nivel ${tier}. Las dos flechas caen juntas. Cada una inflige la mitad del daño y puede aplicar un nivel de Lentitud. Se activa con tres enemigos en combate a 150 unidades o menos, o al reagrupar si hay un enemigo en combate a ${radius} unidades o menos.`
        : `Arrow Rain · Level ${tier}. Two arrows fall together. Each deals half the damage and can apply one stack of Slow. Triggers with three engaged enemies within 150 units, or on Recall with an engaged enemy within ${radius} units.`;
    }
    function rangerGearJournal(g) {
      const es = getLanguage() === 'es', learned = g.hero.rangerGearTraining;
      const lines = [];
      for (const key of ['heart','pierce','rain']) {
        if (learned[key]) lines.push(gearLessonText(key, learned[key]));
        const tier = key === 'rain' ? g.hero.armorTier : g.hero.weapon;
        if (tier <= learned[key] || (key === 'pierce' && tier < 2)) continue;
        const smith = Object.keys(Campaign.rules.balance.equipment.tiers)
          .find(id => Campaign.rules.balance.equipment.tiers[id] === tier);
        const teacher = Campaign.rules.rangerTraining.smithPartners[smith];
        const name = g.boss(teacher).captive.split(' ')[0];
        lines.push(gearLessonText(key, tier).split(' · ')[0] + (es ? ' · Ya pagado. ' : ' · Prepaid. ') +
          (g.s.rescued[teacher] ? (es ? 'Habla con ' : 'Visit ') : (es ? 'Rescata a ' : 'Rescue ')) + name + '.');
      }
      return lines.join('\n');
    }
    function smith(n, back = closeMenu) {
      const tier = Campaign.rules.balance.equipment.tiers[n.family],
        weapon = getGame().equipmentCost('weapon', tier),
        armor = getGame().equipmentCost('armor', tier),
        weaponBonus = Campaign.rules.balance.equipment.bonuses.weapon[tier],
        armorBonus = Campaign.rules.balance.equipment.bonuses.armor[tier],
        currentWeapon = getGame().hero.weapon || 0,
        currentArmor = getGame().hero.armorTier || 0,
        weaponOwned = currentWeapon >= tier,
        armorOwned = currentArmor >= tier,
        weaponReforged = !!getGame().hero.reforges['weapon:' + tier],
        armorReforged = !!getGame().hero.reforges['armor:' + tier],
        equipmentMaxed =
          weaponOwned &&
          armorOwned &&
          (currentWeapon > tier || weaponReforged) &&
          (currentArmor > tier || armorReforged),
        supportActions = expeditionSupportActions(n, () => smith(n, back)),
        equipmentStatus = equipmentMaxed
          ? 'EQUIPMENT SERVICE MAXED — you already own or have surpassed every equipment improvement this smith can offer. '
          : 'Current equipment: weapon tier ' +
            currentWeapon +
            ' · armor tier ' +
            currentArmor +
            '. ';
      const g = getGame(), es = getLanguage() === 'es';
      const teacher = g.hero.class === 'ranger' && Campaign.rules.rangerTraining.smithPartners[n.family];
      const name = teacher && g.boss(teacher).captive.split(' ')[0];
      const invite = teacher && (g.s.rescued[teacher] ? (es ? 'Habla con ' : 'Visit ') : (es ? 'Rescata a ' : 'Rescue ')) + name;
      const intro = firstSpecialistConversation(n);
      const offer = es
        ? `Puedes usar el equipo en cuanto lo compres. Cobrarte dos veces sería mal negocio. ${invite} para aprender las técnicas sin pagar más.`
        : `You can use the gear right away. Charging you twice would be bad for business. ${invite} for the lessons. They’re included in the price.`;
      const lessonHint = (keys) => '\n' + invite + (es ? ' · Entrenamiento incluido' : ' · Training included') +
        '\n' + keys.map(key => gearLessonText(key, tier)).join('\n');
      openMenu(
        n.name,
        teacher && (!weaponOwned || !armorOwned) ? [intro, offer].filter(Boolean).join('\n\n') :
          intro || (equipmentStatus + 'Equipment replaces the earlier tier in its slot. Tier purchases are one-time; bonuses do not stack.' +
          (supportActions.length ? ' This specialist also teaches companion equipment inheritance.' : '')),
        [
          { kind: 'section', label: 'Equipment upgrades' },
          action(
            weaponOwned
              ? 'Weapon tier ' + tier + ' · ' + (currentWeapon === tier ? 'OWNED' : 'SURPASSED')
              : 'Weapon tier ' + tier + ' · ' + weapon + ' crowns',
            () => {
              if (getGame().gear(n.family, 'weapon')) {
                const hero = getGame().hero;
                status(
                  hero.legacyEquipped
                    ? 'Weapon bought · stronger one stays equipped.'
                    : 'Weapon tier ' + hero.weapon + ' equipped.',
                );
              }
              smith(n, back);
            },
            'Current tier ' +
              currentWeapon +
              ' · +' +
              weaponBonus +
              ' power' +
              (weaponOwned ? ' · one-time purchase already satisfied' : '') +
              (teacher && !weaponOwned ? lessonHint(tier >= 2 ? ['heart','pierce'] : ['heart']) : ''),
            weaponOwned || getGame().hero.gold < weapon,
          ),
          action(
            armorOwned
              ? 'Armor tier ' + tier + ' · ' + (currentArmor === tier ? 'OWNED' : 'SURPASSED')
              : 'Armor tier ' + tier + ' · ' + armor + ' crowns',
            () => {
              if (getGame().gear(n.family, 'armor'))
                status('Armor tier ' + getGame().hero.armorTier + ' equipped.');
              smith(n, back);
            },
            'Current tier ' +
              currentArmor +
              ' · +' +
              armorBonus +
              ' armor' +
              (armorOwned ? ' · one-time purchase already satisfied' : '') +
              (teacher && !armorOwned ? lessonHint(['rain']) : ''),
            armorOwned || getGame().hero.gold < armor,
          ),
          { kind: 'section', label: 'Reforging' },
          action(
            currentWeapon === tier && weaponReforged
              ? 'Reforge weapon · DONE'
              : currentWeapon !== tier
                ? 'Reforge weapon · UNAVAILABLE'
                : 'Reforge weapon · ' + getGame().equipmentCost('weapon', tier, true) + ' crowns',
            () => {
              getGame().gear(n.family, 'weapon', true);
              smith(n, back);
            },
            currentWeapon < tier
              ? 'Buy weapon tier ' + tier + ' first'
              : currentWeapon > tier
                ? 'Current weapon tier ' + currentWeapon + ' has surpassed this forge'
                : weaponReforged
                  ? 'Already reforged at this tier'
                  : '+5 power once at this tier',
            currentWeapon !== tier ||
              weaponReforged ||
              getGame().hero.gold < getGame().equipmentCost('weapon', tier, true),
          ),
          action(
            currentArmor === tier && armorReforged
              ? 'Reforge armor · DONE'
              : currentArmor !== tier
                ? 'Reforge armor · UNAVAILABLE'
                : 'Reforge armor · ' + getGame().equipmentCost('armor', tier, true) + ' crowns',
            () => {
              getGame().gear(n.family, 'armor', true);
              smith(n, back);
            },
            currentArmor < tier
              ? 'Buy armor tier ' + tier + ' first'
              : currentArmor > tier
                ? 'Current armor tier ' + currentArmor + ' has surpassed this forge'
                : armorReforged
                  ? 'Already reforged at this tier'
                  : '+3 armor once at this tier',
            currentArmor !== tier ||
              armorReforged ||
              getGame().hero.gold < getGame().equipmentCost('armor', tier, true),
          ),
          { kind: 'section', label: 'Appearance' },
          ...['weapon', 'armor'].map((slot) =>
            action(
              'Name ' + slot,
              () =>
                requestName({
                  title: 'Name your ' + slot,
                  description:
                    'Give your equipped ' +
                    slot +
                    ' a personal name. Its upgrades and statistics stay the same.',
                  initialValue:
                    getGame().hero[slot === 'weapon' ? 'customWeaponName' : 'customArmorName'] ||
                    '',
                  permanent: false,
                  onSubmit: (name) => getGame().nameEquipment(n.family, slot, name),
                  onSkip: () => smith(n, back),
                  onDone: () => smith(n, back),
                }),
              getGame().hero[slot === 'weapon' ? 'customWeaponName' : 'customArmorName'] ||
                'Optional · cosmetic · free',
            ),
          ),
          ...specialistReading(n, () => smith(n, back)),
          ...(supportActions.length
            ? [{ kind: 'section', label: 'Expedition support' }, ...supportActions]
            : []),
        ],
        back,
        { view: 'npc-service-catalog' },
      );
    }
    function unitLabel(type) {
      return type === 'archer' ? 'Ranger' : 'Soldier';
    }
    function rosterLabel(u) {
      const i = getGame().s.party.indexOf(u) + 1,
        label = u.customName ||
          (u.charmOrigin
            ? charmedTypeName(u) + ' #' + i
            : u.type === 'pet'
              ? getGame().petDefinition(u)?.name || 'Boss pet'
              : unitLabel(u.type) + ' #' + i);
      return label + (u.expeditionId ? ' · On expedition' : '');
    }
    function regionalSpecialistProgress() {
      const region = getGame().definition().id,
        bosses = D.bosses.filter((b) => b.region === region && b.captive),
        missing = bosses.filter((b) => !getGame().s.rescued[b.id]),
        rescued = bosses.length - missing.length;
      const target = (b) => (b.kind === 'dungeon' ? b.place : b.name);
      const label = (b) => {
        const parts = b.captive.split(' the ');
        return parts.length > 1 ? parts[0] + ' (' + parts.slice(1).join(' the ') + ')' : b.captive;
      };
      return {
        region,
        regionName: getGame().definition().name,
        bosses,
        missing,
        rescued,
        total: bosses.length,
        target,
        label,
      };
    }
    function regionalSpecialistObjective() {
      const game = getGame(), tutorial = game.s.quests['quest-barracks'];
      if (tutorial && !tutorial.paid && !game.tutorialSkipped()) {
        const stage = game.tutorialStage();
        if (stage === 'practice-normal') return 'TUTORIAL · Use a normal attack outside town.';
        if (stage === 'practice-charged') return 'TUTORIAL · Use a charged attack outside town.';
        if (stage === 'return-captain' || stage === 'brief-barracks') return 'TUTORIAL · Return to the Captain.';
        if (stage === 'recall' && game.activeLivingParty().length)
          return game.hero.class === 'ranger' && game.skillLevel(4)
            ? (getLanguage() === 'es' ? 'COMPAÑEROS · Mantén pulsada Arenga para reagrupar.' : 'COMPANIONS · Hold Rally to recall your companions.')
            : 'COMPANIONS · Try Recall squad to bring your companions back to you.';
        const prefix = stage === 'construction' || stage === 'barracks' ? 'FIELD BASE · ' : 'COMPANIONS · ';
        return prefix + game.questProgress(game.questDefs().find(q => q.id === 'quest-barracks'), stage);
      }
      // A just-started, first-use Barracks gathering lesson must actually
      // guide its escort/deposit even if the earlier Board lesson remains open.
      // Both quests remain available in the journal.
      const learningQuests = game.activeTutorialQuests(),
        learning = learningQuests.find((q) => q.kind === 'tutorial-gather') ||
          learningQuests.find((q) => q.kind === 'tutorial-board');
      if (learning) return 'TUTORIAL · ' + game.questProgress(learning);
      const p = regionalSpecialistProgress();
      if (!p.total)
        return 'Rescue specialists, rebuild your strength and continue the campaign. Map: Z.';
      if (!p.missing.length)
        return p.region === 'crown' && !getGame().s.true.darklord
          ? p.regionName +
              ' specialists ' +
              p.rescued +
              '/' +
              p.total +
              ' rescued · FINAL OBJECTIVE · Reach the Dark fortress and defeat the Dark Lord. Map: Z.'
          : p.regionName +
              ' specialists ' +
              p.rescued +
              '/' +
              p.total +
              ' rescued · Continue the campaign. Map: Z.';
      const goals = p.missing.map(
        (b) => 'Rescue ' + p.label(b) + (b.kind === 'dungeon' ? ' in ' : ' from ') + p.target(b),
      );
      return (
        p.regionName +
        ' specialists ' +
        p.rescued +
        '/' +
        p.total +
        ' · ' +
        goals.join(' · ') +
        '. Map: Z.'
      );
    }
    function regionalSpecialistBarracksDetail() {
      const p = regionalSpecialistProgress();
      if (!p.total) return 'No regional specialist objectives here.';
      if (!p.missing.length)
        return p.regionName + ': ' + p.rescued + '/' + p.total + ' regional specialists rescued.';
      return (
        p.regionName +
        ': ' +
        p.rescued +
        '/' +
        p.total +
        ' rescued · Still captive: ' +
        p.missing.map((b) => p.label(b) + ' — ' + p.target(b)).join('; ') +
        '.'
      );
    }
    function barracksSpecialistMenu(b, back) {
      const specialists = getGame().barracksSpecialists(),
        returnHere = () => barracksSpecialistMenu(b, back),
        missing = regionalSpecialistProgress().missing[0],
        regional = missing
          ? 'Rescue ' +
            missing.captive.split(' the ')[0] +
            ' — ' +
            (missing.kind === 'dungeon' ? missing.place : missing.name)
          : 'All local specialists rescued.';
      const availableKeeper = !!getGame().s.keeperPact && getGame().keeperAvailable();
      openMenu(
        'Rescued specialists',
        'Choose a rescued specialist for training or equipment.',
        [
          ...(specialists.length
            ? specialists.map((s) =>
                action(s.name, () => {
                  const n = { ...s };
                  s.kind === 'teacher'
                    ? teacher(n, returnHere)
                    : s.kind === 'smith'
                      ? smith(n, returnHere)
                      : supplier(n, returnHere);
                }),
              )
            : [action('No specialists rescued yet', () => {}, regional, true)]),
          ...(availableKeeper
            ? [
                action(
                  'Drowned Keeper · The Archive',
                  () => keeper(returnHere),
                  'Ask for his learning',
                ),
              ]
            : []),
        ],
        back,
      );
    }
    function careQueueSummary(kind) {
      const g = getGame(),
        requests =
          kind === 'recovery'
            ? g.companionRecoveryRequests()
            : [g.s.companionCareRequests[kind]].filter(Boolean);
      if (!requests.length) return '';
      const names = requests.flatMap((request) => [
        ...(kind === 'treatment' && request.heroWounded ? ['Hero'] : []),
        ...request.companionIds
          .map((id) => g.s.party.find((u) => u.id === id))
          .filter(Boolean)
          .map(rosterLabel),
      ]);
      const shown = names.slice(0, 5).join(', ') +
        (names.length > 5 ? ' +' + (names.length - 5) + ' more' : '');
      const reason = g.companionCareReason(kind, requests[0], {
        ignoreFunds: true,
        checkSource: true,
      });
      return (
        (kind === 'recovery' ? 'Queued recoveries: ' : 'Queued treatment: ') +
        shown +
        ' · ' +
        Math.floor(g.hero.gold) +
        '/' +
        g.companionCarePrice(kind) +
        ' crowns' +
        (kind === 'recovery' ? ' each' : '') +
        ' · ' +
        (reason || 'Automatic when eligible.')
      );
    }
    function companionQueueSummary() {
      const lines = [
        careQueueSummary('recovery'),
        careQueueSummary('treatment'),
        recruitmentQueueSummary(),
      ].filter(Boolean);
      if (getGame().s.companionCareRequests.pendingCredits) {
        lines.push(getLanguage() === 'es'
          ? 'Orden de pago: recuperación → créditos → tratamiento → reclutamiento.'
          : 'Queue payment order: recovery → credits → treatment → recruitment.');
      } else if (lines.length > 1) lines.push('Queue payment order: recovery → treatment → recruitment.');
      return lines.join('\n');
    }
    function careChoice(kind, barracksId, refresh) {
      const g = getGame(),
        recoveryRequests = kind === 'recovery' ? g.companionRecoveryRequests() : [],
        queuedRequest =
          kind === 'recovery'
            ? recoveryRequests.find((r) => r.barracksId === barracksId && r.zone === g.zoneId)
            : g.s.companionCareRequests[kind],
        queued = !!queuedRequest,
        candidate =
          kind === 'recovery'
            ? g.s.party.find(
                (u) => u.hp <= 0 && !recoveryRequests.some((r) => r.companionIds.includes(u.id)),
              )
            : null,
        request = queued
          ? queuedRequest
          : kind === 'recovery' && !candidate
            ? { companionIds: [], barracksId, zone: g.zoneId }
            : g.companionCareCandidate(kind, barracksId, candidate?.id || null),
        reason = g.companionCareReason(kind, request, { ignoreFunds: true, checkSource: true }),
        cost = g.companionCarePrice(kind),
        target = g.companionCareTargets(kind, request)[0];
      return action(
        (queued
          ? kind === 'recovery'
            ? 'Cancel queued recovery'
            : 'Cancel queued treatment'
          : kind === 'recovery'
            ? 'Recover fallen companion'
            : 'Treat wounds') +
          ' · ' +
          cost +
          ' crowns',
        () => {
          getGame().requestCompanionCare(
            kind,
            barracksId,
            kind === 'recovery' ? queuedRequest?.companionIds[0] || candidate?.id || null : null,
          );
          refresh();
        },
        queued
          ? 'Queued · tap to cancel. No crowns spent.'
          : (reason === 'No requested companion is still fallen.'
              ? 'No fallen companions.'
              : reason === 'No requested party member is still wounded.'
                ? 'No wounds to treat.'
                : reason) ||
              (kind === 'recovery'
                ? 'Recover ' + rosterLabel(target) + ' · '
                : 'Full health for party. · ') +
                (g.hero.gold < cost
                  ? 'Short on crowns? Tap to queue.'
                  : kind === 'recovery' ? (getLanguage() === 'es' ? 'Recuperación instantánea.' : 'Instant recovery.') : 'Safe conditions required.'),
        !queued && !!reason,
      );
    }
    function recoveryCreditActions(id, refresh) {
      const g = getGame(), es = getLanguage() === 'es', cost = g.companionRecoveryCost();
      const { credits = 0, pendingCredits = 0 } = g.s.companionCareRequests;
      const short = g.hero.gold < cost;
      const balance = (es ? `Disponibles: ${credits}. ` : `Ready: ${credits}. `) +
        (pendingCredits ? (es ? `En cola: ${pendingCredits}. ` : `Unpaid: ${pendingCredits}. `) : '');
      const choice = action(
        short
          ? es ? `Poner 1 crédito de recuperación en cola · ${cost} coronas` : `Queue 1 recovery credit · ${cost} crowns`
          : es ? `Comprar 1 crédito de recuperación · ${cost} coronas` : `Buy 1 recovery credit · ${cost} crowns`,
        () => {
          if (short) getGame().queueRecoveryCredit(id);
          else getGame().buyRecoveryCredit(id);
          refresh();
        },
        balance + (short
          ? es ? `Se cobrarán ${cost} coronas por crédito cuando las tengas. Solo los créditos pagados reviven al instante.`
               : `Pay ${cost} crowns automatically when available. Only paid credits revive instantly.`
          : es ? 'Recupera al instante a un compañero caído, incluso en combate.'
               : 'Instantly revives one fallen companion, even during combat.'),
        !!g.companionServiceSourceReason(id),
      );
      const actions = [choice];
      if (pendingCredits) {
        const cancel = all => () => { getGame().cancelRecoveryCredit(all); refresh(); };
        actions.push(action(es ? 'Cancelar 1 crédito en cola' : 'Cancel 1 unpaid credit', cancel(false),
          es ? 'Conservas los créditos pagados.' : 'Keeps all paid credits.'));
        if (pendingCredits > 1) actions.push(action(
          es ? `Cancelar los ${pendingCredits} en cola` : `Cancel all ${pendingCredits} unpaid credits`, cancel(true)));
      }
      for (const n of credits > 1 ? [1, credits] : credits ? [1] : []) {
        const amount = n * cost, full = g.hero.gold + amount > 1e9;
        actions.push(action(
          es ? `Reembolsar ${n === 1 ? '1 crédito' : n + ' créditos'} · +${amount} coronas`
             : `Refund ${n === 1 ? '1 credit' : 'all ' + n + ' credits'} · +${amount} crowns`,
          () => { getGame().refundRecoveryCredits(n, id); refresh(); },
          full ? es ? 'No hay espacio para tantas coronas.' : 'Not enough room for the refund.'
               : es ? 'Recuperas el precio completo. Los pedidos en cola se mantienen.'
                    : 'Full price back. Unpaid orders stay queued.', full));
      }
      return actions;
    }
    function barracksRecoveryActions(refresh, b, page = 0) {
      const g = getGame(),
        pending = g.companionRecoveryRequests(),
        fallen = g.s.party.filter((u) => u.hp <= 0),
        pageSize = 10,
        pages = Math.max(1, Math.ceil(fallen.length / pageSize)),
        currentPage = Math.min(page, pages - 1),
        atSource = pending.filter((r) => r.barracksId === b.id && r.zone === g.zoneId).length,
        limit = g.companionRecoveryQueueLimit(b.id),
        cost = g.companionCarePrice('recovery');
      const rows = fallen
        .slice(currentPage * pageSize, (currentPage + 1) * pageSize)
        .map((u) => {
          const queuedIndex = pending.findIndex((r) => r.companionIds.includes(u.id)),
            queued = queuedIndex >= 0,
            request = queued
              ? pending[queuedIndex]
              : g.companionCareCandidate('recovery', b.id, u.id),
            reason = g.companionCareReason('recovery', request, {
              ignoreFunds: true,
              checkSource: true,
            }),
            full = !queued && atSource >= limit;
          return action(
            (queued ? 'Cancel queued recovery' : 'Recover fallen companion') +
              ' · ' +
              rosterLabel(u) +
              ' · ' +
              cost +
              ' crowns',
            () => {
              getGame().requestCompanionCare('recovery', b.id, u.id);
              refresh();
            },
            queued
              ? 'Queued #' + (queuedIndex + 1) + ' · tap to cancel. No crowns spent.'
              : full
                ? 'Queue full: upgrade to Full Barracks for unlimited recovery requests.'
                : reason ||
                  (g.hero.gold < cost
                    ? 'Short on crowns? Tap to queue.'
                    : 'Recover now for 40 crowns, or join the existing queue.'),
            !queued && (full || !!reason),
          );
        });
      return [
        ...(rows.length
          ? rows
          : [action('No fallen companions', () => {}, 'Your company has no fallen members.', true)]),
        ...(pages > 1
          ? [
              action(
                'Previous page',
                () => barracksRecoveryMenu(b, refresh.back, Math.max(0, currentPage - 1)),
                'Recovery page ' + (currentPage + 1) + '/' + pages,
                currentPage === 0,
              ),
              action(
                'Next page',
                () => barracksRecoveryMenu(b, refresh.back, Math.min(pages - 1, currentPage + 1)),
                'Recovery page ' + (currentPage + 1) + '/' + pages,
                currentPage === pages - 1,
              ),
            ]
          : []),
        careChoice('treatment', b.id, refresh),
      ];
    }
    function barracksRespawnActions(b, refresh) {
      const g = getGame();
      if (g.s.challenge.succession) return [];
      const selected = g.s.barracksRespawn?.zone === g.zoneId && g.s.barracksRespawn?.id === b.id;
      return [
        action(
          selected ? 'Return death recovery to refuge' : 'Set death recovery point',
          () => {
            if (selected) getGame().clearBarracksRespawn();
            else getGame().setBarracksRespawn(b.id);
            refresh();
          },
          selected
            ? 'Respawn here, or switch back to your refuge.'
            : 'Respawn here after defeat in this region.',
        ),
      ];
    }
    function rogueFallenCharmPolicyActions(b, refresh) {
      const g = getGame();
      if (g.hero.class !== 'rogue') return [];
      const policy = g.s.rogueFallenCharmSlotPolicy || 'release';
      return [
        action(
          'Rogue · Free slots when Charmed allies fall' +
            (policy === 'release' ? ' · SELECTED' : ''),
          () => {
            if (getGame().setRogueFallenCharmSlotPolicy('release', b.id)) refresh();
          },
          'Default: fallen Charmed allies go to reserve. You can still recover them for 40 crowns; their field slot is free for a new Charm.',
          policy === 'release',
        ),
        action(
          'Rogue · Keep fallen Charmed allies in party slots' +
            (policy === 'keep' ? ' · SELECTED' : ''),
          () => {
            if (getGame().setRogueFallenCharmSlotPolicy('keep', b.id)) refresh();
          },
          'Fallen Charmed allies keep their occupied slot like other classes until recovered or manually rested. New Charms cannot take that slot.',
          policy === 'keep',
        ),
      ];
    }
    function barracksRecoveryMenu(b, back, page = 0) {
      const refresh = () => barracksRecoveryMenu(b, back, page);
      refresh.back = back;
      const g = getGame(),
        roguePolicyDescription = g.hero.class === 'rogue' && !progressiveBarracks(g)
          ? '\n\nRogue only: Choose how FUTURE fallen Charmed allies occupy party slots. The default frees the slot by moving the fallen ally to reserve. Keeping the slot instead lets you recover that same ally into your active group later. Both modes preserve ownership and require paid recovery. Switching modes never moves existing fallen companions.'
          : '',
        pending = g.companionRecoveryRequests().filter(
          (r) => r.barracksId === b.id && r.zone === g.zoneId,
        );
      const queueStatus = b.full
        ? 'Full Barracks recovery queue: ' + pending.length + ' (no limit).'
        : 'Basic Barracks recovery queue: ' + pending.length + '/3.';
      openMenu(
        'Recovery',
        queueStatus + '\n' +
          'Select fallen companions to recover for 40 crowns each. Short on crowns? Queue them in order. Treat wounds heals the hero and living companions for 30 crowns.' +
          roguePolicyDescription +
          '\n' +
          (getGame().s.challenge.succession
            ? 'Succession: class loss replaces crown loss.'
            : 'Local death loss: ' + (b.full ? 5 : 15) + '%.') +
          (companionQueueSummary() ? '\n\n' + companionQueueSummary() : ''),
        [
          ...(progressiveBarracks(g) ? [] : rogueFallenCharmPolicyActions(b, refresh)),
          ...recoveryCreditActions(b.id, refresh),
          ...barracksRecoveryActions(refresh, b, page),
          ...barracksRespawnActions(b, refresh),
          ...(progressiveBarracks(g) ? rogueFallenCharmPolicyActions(b, refresh) : []),
        ],
        back,
      );
    }
    function barracksPetDetail(b, family, back) {
      const game = getGame(),
        row = game.petCollection().find((r) => r.boss.id === family);
      if (!row?.def) return back();
      const { boss, def, unit, state } = row,
        reason =
          state === 'Locked' || !unit
            ? game.petRecruitmentReason(family, b.id)
            : state === 'Fallen'
              ? 'This pet has fallen. Recover it at the Barracks first.'
              : unit.active !== false
                ? game.companionRestReason(unit.id)
                : game.companionActivationReason(unit.id, b.id);
      openMenu(
        unit?.customName || def.name,
        'Inspired by ' +
          boss.name +
          ' · ' +
          state +
          '\n' +
          (def.role === 'ranged' ? 'Ranged support.' : 'Close-range support.') +
          '\n' +
          def.specialty +
          (unit ? '\n' + companionMasteryDisplay(unit) : ''),
        [
          ...(unit
            ? [
                action(
                  unit.customName ? 'Name chosen · ' + unit.customName : 'Name this pet',
                  () => nameCompanion(unit.id, () => barracksPetDetail(b, family, back)),
                  unit.customName ? def.name : 'Optional · choose once, or leave it for later',
                  !!unit.customName,
                ),
              ]
            : []),
          action(
            getLanguage() === 'es' ? 'Habilidades de la mascota' : 'Pet skills',
            () => unit
              ? barracksCompanionAbilities(unit.id, () => barracksPetDetail(b, family, back))
              : barracksPetSkills(b, family, () => barracksPetDetail(b, family, back)),
            getLanguage() === 'es' ? 'Ataques, habilidades cargadas y maestría de esta mascota.' : 'Automatic attacks, charged skills and personal Mastery effects.',
          ),
          action(
            state === 'Locked'
              ? 'Defeat TRUE ' + boss.name
              : !unit
                ? 'Recruit · FREE'
                : state === 'Fallen'
                  ? 'Recover through Barracks → Recovery'
                  : state === 'Active'
                    ? 'Rest in collection'
                    : 'Add to group',
            () => {
              const current = getGame().s.party.find(
                (u) => u.type === 'pet' && u.petFamily === family,
              );
              if (!current) getGame().recruitPet(family, b.id);
              else if (current.active !== false) getGame().restCompanion(current.id);
              else getGame().activateCompanion(current.id, b.id);
              barracksPetDetail(b, family, back);
            },
            reason ||
              (!unit
                ? game.activeParty().length < game.barracksFieldCap(b)
                  ? 'Joins your group for free.'
                  : 'Group full. Recruits into reserve; rest a member to make room.'
                : 'Keeps its health while resting.'),
            !!reason,
          ),
        ],
        back,
      );
    }
    function barracksPetSkills(b, family, back) {
      const game = getGame(),
        def = game.petDefinition(family);
      if (!def) return back();
      openMenu(
        'Pet skills',
        'Pets use these skills automatically in combat.',
        [
          action(
            'First · ' + def.first.name,
            () => {},
            'Clear line required · ' + game.petSkillSummary(family, 1),
            true,
          ),
          action(
            'Charged · ' + def.second.name,
            () => {},
            (game.companionSecondSkillUnlocked()
              ? 'Automatic 0.65s charge · '
              : 'Unlock: learn hero Skill 2 from Mira · ') + game.petSkillSummary(family, 2),
            true,
          ),
        ],
        back,
      );
    }
    function progressiveBarracks(g = getGame()) {
      return !g.tutorialSkipped() && g.s.discovered['npe:v1:guidedSequence'] === true;
    }
    function barracksHasPets(g = getGame()) {
      return g.petCollection().some(row => row.state !== 'Locked' || row.unit);
    }
    function barracksHasSpecialists(g = getGame()) {
      return g.barracksSpecialists().length > 0 || (!!g.s.keeperPact && g.keeperAvailable());
    }
    function barracksMasteryVisible(u, g = getGame()) {
      return !progressiveBarracks(g) || (g.s.expeditionRank || 1) >= 2 ||
        (u.masteryPoints || 0) > 0 || u.charmRingleaderTrained || u.type === 'pet';
    }
    function barracksPetMenu(b, back) {
      const all = getGame().petCollection(),
        rows = progressiveBarracks() ? all.filter(row => row.state !== 'Locked' || row.unit) : all,
        returnHere = () => barracksPetMenu(b, back);
      openMenu(
        'Boss pet collection',
        rows.filter((r) => r.state !== 'Locked').length +
          '/' +
          all.length +
          ' unlocked · TRUE victories unlock free pets.\nThey share group slots and need recovery when fallen. Pets cannot work or summon.',
        rows.map(({ boss, def, state, unit }) =>
          action(
            (unit?.customName || def.name) + ' · ' + state,
            () => barracksPetDetail(b, boss.id, returnHere),
            boss.name + ' · ' + def.specialty,
          ),
        ),
        back,
      );
    }
    function recruitmentQueueSummary() {
      const g = getGame(),
        request = g.s.recruitmentRequest;
      if (!request) return '';
      const reason = g.companionRecruitmentReason(request.type, request.barracksId, {
        ignoreFunds: true,
        completeRequest: true,
        zone: request.zone,
      });
      return (
        'Queued recruitment: ' +
        unitLabel(request.type) +
        ' · ' +
        Math.floor(g.hero.gold) +
        '/' +
        g.recruitmentRequestPrice() +
        ' crowns' +
        ' · ' +
        (reason || 'Automatic when eligible; full group → reserve.')
      );
    }
    function recruitmentChoice(type, label, barracksId, reopen) {
      const g = getGame(),
        queued = g.recruitmentRequestMatches(type, barracksId),
        price = barracksId === null ? g.recruitPrice(type) : g.barracksRecruitPrice(type),
        reason = g.companionRecruitmentReason(type, barracksId, {
          ignoreFunds: true,
          replaceRequest: true,
        });
      return action(
        queued
          ? 'Cancel queued ' + label + ' · ' + price + ' crowns'
          : 'Recruit ' + label + ' · ' + price + ' crowns',
        () => {
          getGame().requestCompanionRecruitment(type, barracksId);
          reopen();
        },
        queued
          ? 'Queued · tap to cancel. No crowns spent.'
          : reason ||
              (g.hero.gold < price
                ? 'Short on crowns? Tap to queue.'
                : barracksId === null
                  ? 'Joins your group; full groups send recruits to reserve.'
                  : 'Joins after training; a full active group sends the recruit to reserve.'),
        !queued && !!reason,
      );
    }
    function otherRecruitmentCancellation(barracksId, reopen) {
      const request = getGame().s.recruitmentRequest;
      return request && request.barracksId !== barracksId
        ? [
            action(
              'Cancel queued recruitment',
              () => {
                getGame().cancelRecruitmentRequest();
                reopen();
              },
              recruitmentQueueSummary(),
            ),
          ]
        : [];
    }
    function barracksRecruitmentMenu(b, back) {
      const queueName = b.queue > 0 ? unitLabel(b.queueType || 'soldier') : null;
      const reopen = () => barracksRecruitmentMenu(b, back);
      openMenu(
        'Recruitment',
        (queueName
          ? 'Training ' + queueName + ' · ' + b.queue.toFixed(1) + 's remaining'
          : 'Choose a recruit') +
          '. A full group sends recruits to reserve.\nShort on crowns? Tap to queue.' +
          (companionQueueSummary() ? '\n\n' + companionQueueSummary() : ''),
        [
          ...otherRecruitmentCancellation(b.id, reopen),
          ...[
            ['soldier', 'Soldier'],
            ['archer', 'Ranger'],
          ].map(([type, label]) => recruitmentChoice(type, label, b.id, reopen)),
        ],
        back,
      );
    }
    function barracksLaborMenu(b, back) {
      const place = n => {
        const name = n.siteName || n.name;
        return getLanguage() === 'es'
          ? Campaign.rules.siteNamesEs[getGame().zoneId]?.[n.site] || translate(name)
          : name;
      };
      const nodes = getGame().visibleResourceNodes(),
        hidden = getGame().hiddenTributeNodes(),
        actions = nodes.map((n) =>
          action(
            translate('Recover Dark Lord Tribute') + ' · ' + place(n),
            () => {
              if (getGame().gather(n.id)) closeMenu();
            },
            getGame().availableGatherers().length
              ? Math.floor(n.amount) +
                  ' crowns remaining · all idle troops · escort along the waypoint'
              : 'An idle gatherer is needed.',
            !getGame().availableGatherers().length,
          ),
        );
      if (Campaign.rules.physicalScouting.includes(getGame().zoneId) && b.kind !== 'barracks') {
        if (hidden.length) actions.push(action(
          localPair(['Search from a completed Barracks', 'Busca desde un cuartel terminado']),
          () => {}, localPair(['Escort your companions to uncover hidden tribute.',
            'Escolta a tus compañeros para encontrar el tributo oculto.']), true));
      } else if (Campaign.rules.physicalScouting.includes(getGame().zoneId)) {
        for (const n of hidden)
          actions.push(
            action(
              localPair(['Search ', 'Investigar ']) + place(n),
              () => {
                if (getGame().scoutTribute(n.id, b.id)) closeMenu();
                else barracksLaborMenu(b, back);
              },
              'Escort idle troops here to reveal the tribute.',
              !getGame().availableGatherers().length,
            ),
          );
      } else if (hidden.length)
        actions.push(
          action(
            'Locate & gather hidden Dark Lord Tribute',
            () => {
              const next = getGame().hiddenTributeNodes()[0];
              if (
                next &&
                getGame().scoutTribute() &&
                (!getGame().tributeKnown(next) || getGame().gather(next.id))
              )
                closeMenu();
              else barracksLaborMenu(b, back);
            },
            hidden.length +
              ' undiscovered source' +
              (hidden.length === 1 ? '' : 's') +
              (getGame().zoneId === 'highlands'
                ? ' remain · escort a search party; reveal on arrival'
                : ' remain · locate one and send all idle troops'),
            !getGame().availableGatherers().length,
          ),
        );
      openMenu(
        'Resources & labor',
        'Choose a tribute site, then escort your workers.\nCombat pauses gathering. Deliver their cargo to Town Supplies.',
        actions.length
          ? actions
          : [
              action(
                'No remaining regional tribute',
                () => {},
                'All regional tribute recovered.',
                true,
              ),
            ],
        back,
      );
    }
    // Barracks company navigation remains cheap even when a future class owns
    // many resting monsters. This reads roster snapshots only on menu opening.
    const BARRACKS_ROSTER_PAGE_SIZE = 8;
    function barracksPagedActions(rows, page, makeAction, reopen) {
      const pages = Math.max(1, Math.ceil(rows.length / BARRACKS_ROSTER_PAGE_SIZE)),
        current = Number.isInteger(page) ? Math.max(0, Math.min(pages - 1, page)) : 0,
        from = current * BARRACKS_ROSTER_PAGE_SIZE,
        result = rows.slice(from, from + BARRACKS_ROSTER_PAGE_SIZE).map(makeAction);
      if (pages > 1) {
        if (current > 0)
          result.push(action('Previous page', () => reopen(current - 1)));
        result.push(action('Page', () => {}, (current + 1) + '/' + pages, true));
        if (current < pages - 1)
          result.push(action('Next page', () => reopen(current + 1)));
      }
      return result;
    }
    function companionIdentityLabel(u) {
      const g = getGame(), name = u.customName ||
        (u.charmOrigin ? charmedTypeName(u)
          : u.type === 'pet' ? g.petDefinition(u)?.name || 'Boss pet'
            : getLanguage() === 'es' ? (u.type === 'soldier' ? 'Soldado' : 'Arquero') : unitLabel(u.type));
      // Array positions are not identities: removing a Goblin must not
      // silently rename all the surviving individuals in the company ledger.
      return name + ' [' + u.id + ']';
    }
    function masteryGuide(back) {
      const es = getLanguage() === 'es', g = getGame();
      const title = es ? 'Cómo funciona la maestría' : 'How Mastery works';
      const again = () => masteryGuide(back);
      const topic = (name, hint, text) =>
        action(name, () => openMenu(name, text, [], again), hint);
      const paid = id => Math.round(100 * g.expeditionSupportFraction(id));
      const neri = Math.round(100 * g.companionVitalityFraction());
      const training = paid('sharedTraining'), strength = paid('sharedStrength');
      const company = es
        ? `Tu compañía hoy\nEntrenamiento compartido ${training}% · Fuerza compartida ${strength}% · Neri +${neri}% de PV máximos`
        : `Your company today\nShared Training ${training}% · Shared Strength ${strength}% · Neri +${neri}% max HP`;
      openMenu(title, es
        ? 'Digamos que hoy contratas a otro soldado. Los dos se benefician de tu nivel. Ahora bien, ¿qué ha estado haciendo el primero todo este tiempo?\n\nPues aprendiendo. La maestría es de cada compañero y se conserva aunque caiga en combate.'
        : 'Say you hire a second Soldier today. Both Soldiers benefit from your level. So what has the first one been doing all this time?\n\nLearning, for one thing. Each companion keeps the Mastery they earn, even if they fall in battle.',
        [
          topic(es ? '¿Quién gana los puntos?' : 'Who gets the points?',
            es ? '¿Tiene que dar el golpe de gracia?' : 'Does it matter who lands the last hit?',
            es ? '¿Acabaste tú con el capitán? El punto se lo lleva también cada compañero del grupo activo, incluso el que cayó en combate y está esperando volver. Sigue siendo parte del grupo. El que dejaste en el cuartel tendrá que esperar su turno.\n\nGanan 1 punto cada vez que cobras una misión, subes de nivel o derrotas a un capitán. También la primera vez que vencen a cada cabecilla guardián. Los demás cabecillas no cuentan.\n\nLa primera victoria contra cada jefe vale 2 puntos. Su forma TRUE vale otros 2. En la Arena y en el modo Desarrollador no se gana maestría.'
              : 'You finished off the captain yourself? Every companion in your active group gets a point, even one who fell in battle and is waiting to return. They are still part of the group. The one you left at the Barracks will have to wait his turn.\n\nThey earn 1 point whenever you collect a quest reward, gain a level or defeat a captain. Each guardian Ringleader counts once per companion. Ordinary Ringleaders earn them nothing.\n\nThe first victory over each boss earns 2 points. Beating its TRUE form for the first time earns another 2. Arena and Developer Mode award none.'),
          topic(es ? '¿Qué gana mi compañero?' : 'What does each point do?',
            es ? 'Desde el primer punto hasta el 18.' : 'The very first point counts.',
            es ? 'Con el primer punto ya tiene un 2% más de PV máximos y hereda un 10% de tus bonificaciones. Así hasta el punto 10, cuando ya tiene un 20% más de PV y hereda el 100%.\n\n¿Y los 8 puntos que quedan? Cada uno le da otro 5% de PV máximos. Al llegar a 18 habrá ganado un 60% en total sin que te haya costado una corona.'
              : 'One point already gives your companion 2% more max HP and a 10% share of your eligible bonuses. By the tenth point that comes to 20% more max HP and the full 100% share.\n\nWhat about the remaining 8 points? Each adds another 5% max HP. By point 18 your companion has earned 60% more max HP without costing you a single crown.'),
          topic(es ? '¿Y para qué voy a pagar?' : 'So why would I pay?',
            es ? 'El soldado que acabas de contratar también se beneficia.' : 'Remember that Soldier you just hired?',
            (es ? 'Porque a lo mejor necesitas al soldado hoy. Lo que pagas se aplica a toda la compañía, incluso a quienes contrates mañana.\n\nCada rango de Entrenamiento compartido suma un 20% de tus bonificaciones de clase y disciplina. Cada rango de Fuerza compartida suma un 25% de tus otras bonificaciones permanentes de salud, daño y armadura. Con 4 puntos y un rango de cada una, hereda el 60% y el 65%, respectivamente. El límite de cada una es el 100%.'
              : 'You may very well need that Soldier today. Paid training benefits the whole company, including anyone you hire tomorrow.\n\nEach Shared Training rank adds a 20% share of your class and discipline bonuses. Each Shared Strength rank adds a 25% share of other permanent HP, damage and armor bonuses. With 4 points and one rank in each, your Soldier gets 60% and 65%, respectively. Each stops at 100%.') + '\n\n' + company),
          topic(es ? '¿Y si ya le pagué a Neri?' : 'What if I already paid Neri?',
            es ? 'Vitalidad se suma a la maestría.' : 'Vitality adds to Mastery.',
            (es ? 'Conservas todos los rangos que compraste. Por 200 coronas, Neri aumenta en un 10% los PV máximos de todos tus compañeros. Puedes repetir el entrenamiento.\n\nSi le pagaste una vez, el recluta empieza con un 10% más. El veterano que ya ganó un 60% por su cuenta tiene ahora un 70% más.'
              : 'You keep every rank you bought. For 200 crowns Neri gives everyone in your company another 10% max HP. You can pay for that lesson again.\n\nSay you paid her once. Your new recruit starts with 10% extra. The veteran who already earned 60% now has 70% extra.') +
              (es ? '\n\nNeri le aporta a tu compañía un ' : '\n\nYour company currently gets ') + neri + (es ? '% más de PV máximos.' : '% extra max HP from Neri.')),
          topic(es ? '¿Cuándo mejoran las habilidades?' : 'When do skills improve?',
            es ? 'Rangos I, II y III a los 4, 10 y 18 puntos.' : 'Tiers I, II and III at 4, 10 and 18 points.',
            es ? 'Veamos el Golpe potente. De entrada hace el 300% del daño de un ataque básico. ¿Cuánto es el 5% de 300? Son 15. Así que pasa al 315%, luego al 330% y finalmente al 345%.\n\nCada rango añade un 5% del valor inicial a los ataques especiales del soldado y del arquero y a la curación. Las mascotas y los monstruos encantados tienen sus propias mejoras. Consulta las habilidades de cada compañero para ver las cifras. La maestría no desbloquea habilidades.'
              : 'Take Power Strike. It starts at 300% of a basic attack. Well, what’s 5% of 300? It’s 15. So you get 315%, then 330% and finally 345%.\n\nEach tier adds 5% of the original amount to Soldier and Archer special attacks and healing. Pets and Charmed monsters have their own improvements. Inspect your companion’s abilities for the figures. Mastery won’t unlock a skill.'),
        ], back);
    }
    function companionGrowthSummary(u) {
      const g = getGame(), es = getLanguage() === 'es';
      const training = Math.round(g.expeditionSupportFraction('sharedTraining', u) * 100),
        strength = Math.round(g.expeditionSupportFraction('sharedStrength', u) * 100),
        personal = g.companionMasteryHpPercent(u),
        paid = Math.round(g.companionVitalityFraction() * 100);
      const share = Math.min(100, Math.round(100 * (u.masteryPoints || 0) /
        Campaign.rules.balance.companions.mastery.fullInheritancePoints));
      return (es ? 'Herencia por maestría ' : 'Earned inheritance ') + share + '%\n' +
        (es ? 'Entrenamiento compartido ' : 'Shared Training ') + training +
        (es ? '% · Fuerza compartida ' : '% · Shared Strength ') + strength +
        (es ? '%\nPV máximos +' : '%\nMax HP +') + (personal + paid) +
        (es ? '% (maestría +' : '% (Mastery +') + personal + '% · Neri +' + paid + '%)';
    }
    function companionMasteryDisplay(u) {
      const g = getGame(),
        tier = g.companionMasteryTier(u),
        next = Campaign.rules.balance.companions.mastery.thresholds[tier],
        points = u.masteryPoints || 0;
      const es = getLanguage() === 'es';
      return (es ? 'Maestría ' : 'Mastery ') + tier + ' · ' + points +
        (next ? '/' + next : '') + (es ? ' puntos' : ' points') +
        (next ? '' : es ? ' · MÁX.' : ' · MAX') +
        (u.charmRingleaderTrained ? (es ? ' · Cabecilla entrenado' : ' · Ringleader trained') : '');
    }

    // The roster is an inspection surface first. Management remains a separate,
    // explicitly labelled choice, and all callbacks use the saved actor ID.
    function barracksInspectAction(b, u, back) {
      return action(
        (getLanguage() === 'es' ? 'Examinar · ' : 'Inspect · ') + companionIdentityLabel(u),
        () => {
          const g = getGame();
          if (!g.s.party.includes(u)) return back();
          barracksCompanionProfile(b, u.id, back);
        },
        charmedStatus(u) + ' · ' + Math.ceil(Math.max(0, u.hp)) +
          '/' + u.maxHp + ' HP' + (barracksMasteryVisible(u) ? ' · ' + companionMasteryDisplay(u) : ''),
      );
    }
    function barracksCompanionProfile(b, id, back) {
      const g = getGame(), u = g.s.party.find((row) => row.id === id);
      if (!u) return back();
      const es = getLanguage() === 'es';
      const role = u.charmOrigin
        ? charmedTypeName(u) + ' · ' + (u.type === 'archer' ? (es ? 'a distancia' : 'ranged') : (es ? 'cuerpo a cuerpo' : 'melee'))
        : u.type === 'pet'
          ? (g.petDefinition(u)?.name || 'Boss pet') + ' · ' + u.petFamily
          : es ? (u.type === 'soldier' ? 'Soldado' : 'Arquero') : unitLabel(u.type);
      const status = charmedStatus(u);
      openMenu(
        (es ? 'Compañero · ' : 'Companion · ') + companionIdentityLabel(u),
        role + ' · ' + (es ? {Away: 'De expedición', Fallen: 'Caído', Resting: 'En reserva', Active: 'Activo'}[status] : status) +
          (es ? '\nSalud ' : '\nHealth ') + Math.ceil(Math.max(0, u.hp)) + '/' + u.maxHp +
          (barracksMasteryVisible(u, g) ? ' · ' + companionMasteryDisplay(u) : '') +
          (!progressiveBarracks(g) || (g.s.expeditionRank || 1) >= 2 ? (es ? '\nIdentificador ' : '\nIndividual ID ') + u.id : ''),
        [
          ...(barracksMasteryVisible(u, g) ? [action(getLanguage() === 'es' ? 'Habilidades y maestría' : 'Abilities & mastery', () => {
            if (getGame() !== g || !g.s.party.includes(u)) return back();
            barracksCompanionAbilities(id,
              () => barracksCompanionProfile(b, id, back));
          },
            getLanguage() === 'es' ? 'Consulta los beneficios que ya tiene y lo que ganará al subir de rango.' : 'See what this companion has earned and what the next tier adds.')] : []),
          (() => {
            const manage = barracksCompanionAction(b, u, () => back());
            return { ...manage, action: () => {
              if (getGame() !== g || !g.s.party.includes(u)) return back();
              manage.action();
            } };
          })(),
          ...(!u.customName
            ? [action('Choose permanent name',
                () => {
                  if (getGame() !== g || !g.s.party.includes(u)) return back();
                  nameCompanion(id, () => barracksCompanionProfile(b, id, back));
                },
                'Optional; name this individual once.')]
            : []),
        ],
        back,
      );
    }
    function barracksCompanionAbilities(id, back) {
      const g = getGame(), u = g.s.party.find((row) => row.id === id);
      if (!u) return back();
      const es = getLanguage() === 'es';
      const R = Campaign.rules, tier = g.companionMasteryTier(u),
        mastery = R.balance.companions.mastery,
        nextTier = Math.min(3, tier + 1),
        nextThreshold = mastery.thresholds[tier],
        combatGate = es ? 'Aprende tu segunda habilidad con Mira para desbloquear la de tu compañero.' : 'Learn your second skill from Mira to unlock your companion’s.',
        rows = [];
      const potency = (multiplier, growth) => {
        const value = (n) => (g.companionAttackDamage(u) * multiplier *
          (1 + n * growth)).toFixed(1);
        // Hold today's attack constant to isolate the tier bonus.
        const pct = n => Number((100 * multiplier * (1 + n * growth)).toFixed(2));
        const amount = n => pct(n) + '% (' + value(n) + ')';
        return (es ? 'Daño con el ataque actual · ' : 'Damage at current attack · ') + amount(tier) +
          (tier < 3 ? (es ? ' → Próximo rango ' : ' → Next tier ') + amount(nextTier)
            : es ? ' · Maestría máxima' : ' · Max Mastery');
      };
      const impactNote = getLanguage() === 'es'
        ? ' · Choque contra terreno sólido — 100 % del ataque básico por cada 50 unidades de empuje impedidas'
        : ' · Terrain impact deals 100% of a basic attack per 50 units of blocked movement';
      const detail = (def) => es ?
        (({single: 'Un objetivo', target: 'Un objetivo', circle: 'Círculo', cone: 'Cono', line: 'Línea'})[def.shape] || 'Un objetivo') +
        (def.range ? ' · Alcance ' + def.range : '') +
        (def.radius ? ' · Radio ' + def.radius : '') +
        (def.halfWidth ? ' · Ancho ' + def.halfWidth * 2 : '') +
        (def.cap ? ' · Hasta ' + def.cap + (def.cap === 1 ? ' objetivo' : ' objetivos') : '') +
        (def.slow ? ' · Lentitud ' + Math.min(2.5, def.slow + tier * mastery.slowSecondsPerTier).toFixed(2) + ' s' : '') +
        (def.push ? ' · Empuje de ' + (def.push + tier * mastery.pushUnitsPerTier) + ' unidades' + impactNote : '') +
        (def.siphon ? ' · Recupera un ' + ((def.siphon + tier * mastery.siphonFractionPerTier) * 100).toFixed(1) + '% del daño infligido' : '') +
        (def.dash ? ' · Desplazamiento de ' + def.dash + ' unidades si el camino está libre' : '') :
        (def.shape === 'single' || def.shape === 'target'
          ? 'one target' : def.shape || 'one target') +
        (def.range ? ' · reach ' + def.range : '') +
        (def.radius ? ' · radius ' + def.radius : '') +
        (def.halfWidth ? ' · half-width ' + def.halfWidth : '') +
        (def.cap ? ' · at most ' + def.cap + ' targets' : '') +
        (def.slow ? ' · Slow ' +
          Math.min(2.5, def.slow + tier * mastery.slowSecondsPerTier).toFixed(2) + 's' : '') +
        (def.push ? ' · Push of ' +
          (def.push + tier * mastery.pushUnitsPerTier) +
          ' units' + impactNote : '') +
        (def.siphon ? ' · siphon ' +
          ((def.siphon + tier * mastery.siphonFractionPerTier) * 100).toFixed(1) +
          '% of actual HP damage' : '') +
        (def.dash ? ' · movement ' + def.dash + ' units (collision checked)' : '');
      const friendlyMove = (profile) => {
        const descriptions = es ? {
          snare: 'Entorpece y ralentiza al enemigo', shove: 'Golpea y empuja a un enemigo común',
          dash: 'Acorta la distancia', withdraw: 'Dispara mientras se retira',
          scatter: 'Golpea y dispersa hasta a dos enemigos cercanos', sweep: 'Aparta hasta a dos enemigos cercanos',
          pivot: 'Ralentiza al enemigo y busca una posición más segura', bind: 'Ralentiza al enemigo',
        } : {
          snare: 'Disrupts and slows an enemy',
          shove: 'Strikes and pushes an ordinary enemy away',
          dash: 'Closes distance with a swift maneuver',
          withdraw: 'Fires while making room to retreat',
          scatter: 'Strikes and scatters up to two nearby enemies',
          sweep: 'Sweeps up to two nearby enemies aside',
          pivot: 'Slows an enemy and repositions to a safer angle',
          bind: 'Hinders an enemy with a slowing attack',
        };
        const effect = descriptions[profile.effect || profile.style] ||
          (es ? 'Ataque a un objetivo' : 'A single-target maneuver');
        return effect + (profile.style === 'shove' || ['scatter','sweep'].includes(profile.effect) ? impactNote : '') + (profile.blinds ? (es ? ' y concede una barrera breve' : ' and provides a brief defensive ward') : '');
      };
      // An ability page is a readable index, not a wall of dim disabled buttons.
      // Tapping a read-only skill reveals its source-derived details; no action
      // here spends crowns, starts combat, or unlocks anything.
      const entry = (name, description, locked = '') =>
        rows.push(action(
          (locked ? (es ? 'Bloqueada · ' : 'Locked · ') : (es ? 'Disponible · ' : 'Available · ')) + name,
          () => {
            if (getGame() !== g || !g.s.party.includes(u)) return back();
            openMenu(name,
              (locked ? locked + '\n\n' : '') + description,
              [], () => barracksCompanionAbilities(id, back));
          },
          locked || description.split(' · ').slice(0, 2).join(' · '),
        ));
      if (u.charmOrigin && g.isCharmedCompanion(u)) {
        const species = u.charmOrigin.species,
          ranged = u.type === 'archer',
          foundation = R.tacticalFoundation,
          native = (ranged ? foundation.rogueMoves.ranged[species]
            : foundation.rogueMoves.species[species]) ||
            (ranged ? foundation.rogueMoves.rangedFallback : foundation.rogueMoves.ordinary),
          signature = foundation.rogueRingleaderSignatures[
            ranged ? 'ranged' : 'melee'][species],
          cfg = R.balance.companions.charmedSkills,
          elite = g.charmedEliteTrained(u),
          allowed = g.hero.class === 'rogue' || u.charmRingleaderTrained,
          heritage = R.balance.companions.charmHeritage[species],
          night = R.balance.companions.charmNightNative[species],
          nativeLock = allowed ? '' : es ? 'Requiere un pícaro o el entrenamiento de Orin.' : 'Only Rogue companions or Orin-trained companions can execute Charmed skills',
          eliteLock = elite ? '' : combatGate +
            (!allowed ? es ? ' Hace falta el entrenamiento de Orin.' : ' Orin training is required after non-Rogue Succession.' : '');
        const moveName = def => es ? maneuverNamesEs[def.name] || translate(def.name) : def.name;
        const utilityEntry = (def, label, cooldown, lock) => {
          const spec = R.tacticalUtility[def?.name];
          if (!spec) return false;
          const movement = def.style === 'withdraw' || def.effect === 'pivot'
            ? (es ? 'Retrocede. ' : 'Steps back. ') : def.style === 'dash' || def.dash
              ? (es ? 'Se desplaza. ' : 'Repositions. ') : '';
          const count = def.cap || 1;
          entry(label + ' · ' + moveName(def),
            (es ? 'Sin daño directo. ' : 'No direct damage. ') + movement + maneuverText(spec, true, es) +
            (count > 1 ? (es ? ' · Hasta ' + count + ' objetivos' : ' · Up to ' + count + ' targets') : '') +
            (es ? ' · Recuperación ' : ' · Recovery ') + Number(g.companionSpecialCooldown(cooldown, u).toFixed(2)) + ' s', lock);
          return true;
        };
        if (native && !utilityEntry(native, es ? 'Innata' : 'Native', cfg.basicCooldown, nativeLock))
          entry((es ? 'Innata · ' : 'Native · ') + moveName(native),
            friendlyMove(native) + ' · ' + Number(g.companionSpecialCooldown(cfg.basicCooldown, u).toFixed(2)) + (es ? ' s de recarga · ' : 's recovery · ') +
              potency(native.coefficient, mastery.nativeDamagePerTier),
            nativeLock);
        if (signature && !utilityEntry(signature, es ? 'Cabecilla' : 'Ringleader signature', cfg.signatureCooldown, eliteLock))
          entry((es ? 'Cabecilla · ' : 'Ringleader signature · ') + moveName(signature),
            friendlyMove(signature) +
              (es ? ' · Hasta ' : ' · up to ') + (['scatter','sweep'].includes(signature.effect)
                ? cfg.signatureTargetCap : 1) + (es ? ' objetivos' : ' targets') +
              (['scatter','sweep'].includes(signature.effect) && signature.radius
                ? (es ? ' · Radio ' : ' · radius ') + signature.radius : '') + ' · ' +
              Number(g.companionSpecialCooldown(cfg.signatureCooldown, u).toFixed(2)) + (es ? ' s de recarga · ' : 's recovery · ') +
              potency(signature.coefficient, mastery.nativeDamagePerTier),
            eliteLock);
        if (heritage && !utilityEntry(heritage, es ? 'Legado' : 'Third heritage', heritage.cooldown, eliteLock))
          entry((es ? 'Legado · ' : 'Third heritage · ') + moveName(heritage),
            detail(heritage) + ' · ' + Number(g.companionSpecialCooldown(heritage.cooldown, u).toFixed(2)) + (es ? ' s de recarga · ' : 's recovery · ') +
              potency(heritage.multiplier,
                heritage.slow || heritage.push
                  ? mastery.controlDamagePerTier : mastery.directDamagePerTier),
            eliteLock);
        if (night)
          entry((es ? 'Nocturna · ' : 'Night-native · ') + moveName(night),
            detail(night) + ' · ' + Number(g.companionSpecialCooldown(cfg.basicCooldown, u).toFixed(2)) + (es ? ' s de recarga · ' : 's recovery · ') +
              potency(night.multiplier,
                night.slow || night.push
                  ? mastery.controlDamagePerTier : mastery.directDamagePerTier),
            nativeLock);
      } else if (u.type === 'pet') {
        const def = g.petDefinition(u);
        const archive = es && (typeof PrototypeArchive !== 'undefined' ? PrototypeArchive : require('./archive.js'));
        if (def) for (const slot of [1, 2]) {
          const skill = slot === 1 ? def.first : def.second;
          const summary = g.petSkillSummary(u.petFamily, slot, true, u);
          entry((es ? (slot === 1 ? 'Primera · ' : 'Cargada · ') : (slot === 1 ? 'First · ' : 'Charged · ')) + skill.name,
            (es ? archive.translateArchive(summary) : summary) + ' · ' +
              potency(skill.multiplier, mastery.nativeDamagePerTier),
            slot === 2 && !g.companionSecondSkillUnlocked() ? combatGate : '');
        }
      } else if (u.type === 'soldier' || u.type === 'archer') {
        const first = R.companionSkills.first,
          second = R.companionSkills.second[u.type];
        const archer = u.type === 'archer';
        const recovery = seconds => Number(g.companionSpecialCooldown(seconds, u).toFixed(2)) +
          (es ? ' s de recarga · ' : 's recovery · ');
        entry(es ? (archer ? 'Disparo triple' : 'Golpe potente') : 'First · ' + first[u.type].name,
          recovery(first.cooldown) + (archer
            ? (es ? 'Tres flechas. Por flecha · ' : 'Three arrows. Per arrow · ')
            : (es ? 'Un golpe cuerpo a cuerpo · ' : 'Single melee strike · ')) +
            potency(archer ? 1 : first.multiplier, mastery.nativeDamagePerTier));
        entry(es ? (archer ? 'Descarga perforante' : 'Tajo sagrado') : 'Charged · ' + second.name,
          (es ? (archer ? 'En línea. Ignora la armadura' : 'Cono frontal') +
            ' · Alcance ' + second.range + (second.halfWidth ? ' · Ancho ' + 2 * second.halfWidth : '') : detail(second)) +
            ' · ' + recovery(R.companionSkills.second.cooldown) +
            potency(second.multiplier, mastery.nativeDamagePerTier),
          g.companionSecondSkillUnlocked() ? '' : combatGate);
      }
      if (u.type === 'archer' || (u.type === 'pet' &&
          [1, 2].some(slot => g.petSkillDefinition(u, slot)?.allyHeal))) {
        const heal = n => Number((g.rangerSupportAmount('health') *
          (1 + n * mastery.nativeDamagePerTier)).toFixed(2));
        entry(es ? 'Curación' : 'Heal',
          (es ? 'Cura a un compañero herido. ' : 'Heals one wounded ally. ') +
          heal(tier) + (es ? ' PV en ' : ' HP over ') + R.rangerSupport.duration + ' s' +
          (tier < 3 ? (es ? ' → Próximo rango ' : ' → Next tier ') + heal(nextTier) +
            (es ? ' PV' : ' HP') : '') + '\n' +
          (es ? 'Recarga en combate ' : 'In-combat cooldown ') +
          Number(g.companionSpecialCooldown(R.rangerSupport.cooldown, u).toFixed(2)) + ' s');
      }
      rows.push(action(es ? 'Cómo funciona la maestría' : 'How Mastery works',
        () => masteryGuide(() => barracksCompanionAbilities(id, back))));
      openMenu(
        (es ? 'Habilidades · ' : 'Abilities · ') + companionIdentityLabel(u),
        companionMasteryDisplay(u) + '\n' + companionGrowthSummary(u) + '\n' +
          (nextThreshold ? (es ? 'Próximo rango a los ' : 'Next tier at ') + nextThreshold +
            (es ? ' puntos.' : ' points.') : es ? 'Has alcanzado el rango III.' : 'Tier III is the maximum.') +
          (es ? '\nEl daño se calcula antes de aplicar las defensas y los críticos.'
            : '\nDamage is shown before defenses and critical hits.'),
        rows,
        back,
      );
    }
    function barracksCompanionAction(b, u, refresh) {
      // Stable member ID, not array index: an action is revalidated by the
      // authoritative companion operation before changing membership.
      const reason =
        u.active !== false
          ? getGame().companionRestReason(u.id)
          : getGame().companionActivationReason(u.id, b.id);
      return u.active !== false
        ? action(
            'Rest ' + rosterLabel(u),
            () => {
              getGame().restCompanion(u.id);
              refresh();
            },
            reason ||
              (u.hp > 0
                ? 'With you · ' +
                  Math.ceil(u.hp) +
                  '/' +
                  u.maxHp +
                  ' HP · Rest to free a group slot.'
                : 'With you · FALLEN · Rest to free a group slot.') +
              (barracksMasteryVisible(u) ? ' · ' + companionMasteryDisplay(u) : ''),
            !!reason,
          )
        : action(
            'Add ' + rosterLabel(u) + ' to group',
            () => {
              getGame().activateCompanion(u.id, b.id);
              refresh();
            },
            (reason || 'Resting · ' + Math.ceil(u.hp) + '/' + u.maxHp + ' HP') +
              (barracksMasteryVisible(u) ? ' · ' + companionMasteryDisplay(u) : ''),
            !!reason,
          );
    }
    function barracksGroupMenu(b, back, page = 0) {
      const game = getGame(),
        active = game.activeParty().length,
        cap = game.barracksFieldCap(b),
        roster = game.s.party,
        refresh = (next = page) => barracksGroupMenu(b, back, next),
        actions = barracksPagedActions(roster, page, (u) => barracksInspectAction(b, u, () => refresh()), refresh);
      openMenu(
        'Manage group',
        'With you ' +
          active +
          '/' +
          cap +
          ' · Employed ' +
          game.rosterCount() +
          ' · Rest a companion to free a slot. ' +
          (!b.full && (game.s.expeditionRank || 1) >= 4
            ? 'Basic cap: 3. Upgrade for larger groups.'
            : ''),
        actions.length ? actions : [action('No companions employed', () => {}, '', true)],
        back,
      );
    }
    // This type-first path is dormant until authenticated Charm provenance exists.
    // The stable typeId is a future capture/save contract; unknown provenance
    // must NOT cause unrelated subtypes to be grouped together.
    function charmedTypeId(u) {
      if (!u?.charmOrigin || typeof u.charmOrigin !== 'object') return '';
      return typeof u.charmOrigin.typeId === 'string' && u.charmOrigin.typeId
        ? u.charmOrigin.typeId
        : 'unclassified:' + u.id;
    }
    function charmedTypeName(u) {
      const data = u.charmOrigin,
        name = data?.typeName || data?.displayName || data?.typeId || '';
      return typeof name === 'string' && name.trim()
        ? name.trim()
        : 'Charmed creature';
    }
    function charmedStatus(u) {
      if (u.expeditionId) return 'Away';
      if (u.hp <= 0) return 'Fallen';
      return u.active === false ? 'Resting' : 'Active';
    }
    function barracksCharmedTypeMenu(b, typeId, back, page = 0, view = 'All') {
      const game = getGame(),
        owned = game.s.party.filter((u) => charmedTypeId(u) === typeId),
        roster = owned.filter((u) => view === 'All' || charmedStatus(u) === view),
        label = owned.length ? charmedTypeName(owned[0]) : 'Charmed creature',
        refresh = (next = page, nextView = view) =>
          barracksCharmedTypeMenu(b, typeId, back, next, nextView),
        actions = barracksPagedActions(roster, page, (u) => {
          return barracksInspectAction(b, u, () => refresh());
        }, refresh),
        views = ['All', 'Active', 'Resting', 'Fallen', 'Away'];
      actions.push(action(
        'Filter: ' + view,
        () => refresh(0, views[(views.indexOf(view) + 1) % views.length]),
        'Cycle All, Active, Resting, Fallen and Away.',
      ));
      openMenu(
        'Charmed monsters',
        label +
          ' · ' +
          owned.length +
          ' owned · With you ' +
          owned.filter((u) => u.active !== false).length +
          ' · Resting ' +
          owned.filter((u) => charmedStatus(u) === 'Resting').length +
          ' · Fallen ' +
          owned.filter((u) => charmedStatus(u) === 'Fallen').length +
          ' · Away ' +
          owned.filter((u) => charmedStatus(u) === 'Away').length +
          ' · Local group cap ' +
          game.barracksFieldCap(b),
        actions,
        back,
      );
    }
    function barracksCharmedMenu(b, back, page = 0) {
      const game = getGame(),
        grouped = new Map();
      for (const u of game.s.party) {
        const key = charmedTypeId(u);
        if (!key) continue;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(u);
      }
      const groups = Array.from(grouped.entries()).sort(([a], [b]) => a.localeCompare(b)),
        refresh = (next = page) => barracksCharmedMenu(b, back, next),
        actions = barracksPagedActions(groups, page, ([key, units]) => {
          const active = units.filter((u) => u.active !== false).length,
            fallen = units.filter((u) => u.hp <= 0).length,
            owned = units.length,
            limit = game.hero.class === 'rogue' ? game.expeditionPartyCap() : null;
          return action(
            charmedTypeName(units[0]) + ' · ' + owned + (limit ? '/' + limit : '') + ' owned',
            () => barracksCharmedTypeMenu(b, key, () => barracksCharmedMenu(b, back, page)),
            'With you ' + active + ' · Resting ' +
              units.filter((u) => charmedStatus(u) === 'Resting').length +
              ' · Fallen ' + fallen +
              ' · Away ' + units.filter((u) => charmedStatus(u) === 'Away').length,
          );
        }, refresh);
      openMenu(
        'Charmed monsters',
        groups.length +
          ' types · ' +
          game.s.party.filter((u) => !!charmedTypeId(u)).length +
          ' owned · Basic Barracks manages up to 3 active members; Full Barracks uses Expedition capacity. Owned reserves are not Barracks storage slots.',
        actions.length ? actions : [action('No companions employed', () => {}, '', true)],
        back,
      );
    }
    function nameCompanion(id, back) {
      const game = getGame(), unit = game.s.party.find((u) => u.id === id);
      if (!unit || unit.customName) return back();
      requestName({
        title: 'Name your companion',
        description:
          game.companionDisplayName(unit) +
          ' · Choose a permanent name, or skip and return later.',
        // A name-confirmation modal can remain open across a New Run. An
        // identical future ID must never redirect a permanent name to a
        // different actor or campaign.
        onSubmit: (name) => getGame() === game && game.s.party.includes(unit) &&
          game.nameCompanion(id, name),
        onSkip: back,
        onDone: back,
      });
    }
    function barracksNamesMenu(b, back, page = 0) {
      const game = getGame(),
        returnHere = (next = page) => barracksNamesMenu(b, back, next),
        actions = barracksPagedActions(game.s.party, page, (u) =>
          action(
            rosterLabel(u),
            () => {
              if (getGame() !== game || !game.s.party.includes(u)) return back();
              nameCompanion(u.id, () => returnHere());
            },
            (u.charmOrigin
              ? charmedTypeName(u)
              : u.type === 'pet'
                ? game.petDefinition(u)?.name || 'Boss pet'
                : unitLabel(u.type)) +
              (u.customName ? ' · Permanent name chosen' : ' · Name available'),
            !!u.customName,
          ), returnHere);
      openMenu(
        'Name companions',
        'Choose a name once. You can skip and return later.',
        actions.length ? actions : [action('No companions employed', () => {}, '', true)],
        back,
      );
    }
    function barracksCompanyMenu(b, back) {
      const returnHere = () => barracksCompanyMenu(b, back),
        game = getGame(),
        rank = game.s.expeditionRank || 1,
        active = game.activeParty().length,
        cap = game.barracksFieldCap(b),
        company = game.s.party,
        charmed = company.filter((u) => !!charmedTypeId(u));
      openMenu(
        getLanguage() === 'es' ? 'Compañía' : 'Company',
        'With you ' + active + '/' + cap +
          ' · Resting ' + company.filter((u) => charmedStatus(u) === 'Resting').length +
          ' · Fallen ' + company.filter((u) => charmedStatus(u) === 'Fallen').length +
          ' · Away ' + company.filter((u) => charmedStatus(u) === 'Away').length +
          (charmed.length
            ? ' · Charmed ' + new Set(charmed.map(charmedTypeId)).size +
              ' types / ' + charmed.length + ' owned'
            : '') + '. Choose who travels with you.',
        [
          ...(!progressiveBarracks(game) || barracksHasPets(game) ? [action(
            'Boss pet collection',
            () => barracksPetMenu(b, returnHere),
            'Defeat TRUE bosses to unlock pets.',
          )] : []),
          action(
            getLanguage() === 'es' ? 'Organizar el grupo' : 'Manage active group',
            () => barracksGroupMenu(b, returnHere),
            'With you ' + active + '/' + cap + ' · employed ' + getGame().rosterCount(),
          ),
          ...(getGame().s.party.some((u) => !!charmedTypeId(u))
            ? [
                action(
                  'Charmed monsters',
                  () => barracksCharmedMenu(b, returnHere),
                  'Browse owned monster types and change their active status.',
                ),
              ]
            : []),
          ...(!progressiveBarracks(game) || company.some(u => !u.customName) ? [action(
            'Name companions',
            () => barracksNamesMenu(b, returnHere),
            'Optional · chosen once.',
          )] : []),
          ...(!progressiveBarracks(game) || company.some(u => barracksMasteryVisible(u, game)) ? [action(
            getLanguage() === 'es' ? 'Cómo funciona la maestría' : 'How Mastery works',
            () => masteryGuide(returnHere),
            getLanguage() === 'es' ? 'Lo que gana cada compañero y lo que compras para todos.'
              : 'What each companion earns and what you buy for everyone.',
          )] : []),
          ...(getGame().hero.class === 'rogue' || (progressiveBarracks(game) && rank < 2 && !game.s.recruitmentRequest)
            ? []
            : [
                rank >= 2
                  ? action(
                      'Recruit companions',
                      () => barracksRecruitmentMenu(b, returnHere),
                      'Soldier ' +
                        getGame().barracksRecruitPrice('soldier') +
                        ' crowns · Ranger ' +
                        getGame().barracksRecruitPrice('archer') +
                        ' crowns',
                    )
                  : action(
                      'Recruitment — Expedition 2',
                      () => {},
                      'Rescue Mira and train Expedition to Rank 2',
                      true,
                    ),
              ]),
        ],
        back,
      );
    }
    function barracksGatherAction(b, back) {
      const unlocked = (getGame().s.expeditionRank || 1) >= 2;
      if (getGame().zoneId === 'highlands' && b.kind === 'supplier')
        return action(
          'Gather resources',
          () =>
            openMenu(
              'Hidden Highlands tribute',
              'Crag Tyrant took precautions and hid the region’s Dark Lord Tribute among its stores. No one in town knows where he put it. This supply post can receive recovered cargo, but it has no facilities to organize a search. Use a completed Barracks to send workers to investigate the Highlands, and escort them to the sites.',
              [],
              back,
            ),
          'Ask about the regional tribute and search facilities.',
        );
      return action(
        'Gather resources',
        () => {
          if (b.kind === 'barracks' && getGame().startGatheringTutorial()) {
            openMenu(
              'Gathering basics',
              'Dark Lord Tribute is finite. Choose a source, send your idle companions, and escort them along the waypoint. They fight or withdraw when threatened, then resume work. Recovered cargo becomes crowns when delivered to Town Supplies or another valid deposit.',
              [action('Choose a tribute source', () => barracksLaborMenu(b, back))],
              back,
            );
          } else barracksLaborMenu(b, back);
        },
        unlocked
          ? 'Choose tribute for idle companions to gather'
          : 'Rescue Mira and train Expedition to Rank 2',
        !unlocked,
      );
    }
    function resourceExpeditionWorkers(b, region, back) {
      const game = getGame(),
        workers = game.s.party.filter((u) => game.canGatherTribute(u));
      openMenu(
        'Choose expedition companion',
        getLanguage() === 'es'
          ? 'Elige un compañero elegible, vivo y disponible (activo o en reserva). Estará ausente durante ' +
            Math.round(game.resourceExpeditionDuration() / 60) +
            ' minutos de juego activo. No cuesta coronas ni requiere escolta. Las coronas recuperadas llegan automáticamente cuando regrese.'
          : 'Choose one eligible, living, idle companion (active or reserve). The companion is unavailable for ' +
            Math.round(game.resourceExpeditionDuration() / 60) +
            ' minutes of active play; there is no dispatch fee or escort. Recovered crowns arrive automatically when the companion returns.',
        workers.length
          ? workers.map((u) => {
              const reason = game.resourceExpeditionWorkerReason(u);
              return action(
                rosterLabel(u) + (u.active === false ? ' · Reserve' : ' · Active'),
                () => {
                  if (getGame().startResourceExpedition(b.id, region, u.id))
                    resourceExpeditionsMenu(b, back);
                },
                reason || 'Send this companion · no fee',
                !!reason,
              );
            })
          : [
              action(
                'No resource companion available',
                () => {},
                'Recruit a worker at the Barracks.',
                true,
              ),
            ],
        back,
      );
    }
    function resourceExpeditionsMenu(b, back) {
      const game = getGame(),
        regions = game.resourceExpeditionRegions(),
        returnHere = () => resourceExpeditionsMenu(b, back);
      openMenu(
        'Resource expeditions',
        'Full Barracks: recover finite leftover tribute from a previously visited region once all its captive specialists are rescued. Choose one eligible companion; the mission runs during active play, and recovered crowns arrive automatically on return.',
        regions.length
          ? regions.map((row) => {
              if (row.mission)
                return action(
                  row.region.name + ' · Expedition underway',
                  () => {},
                  Math.ceil(Math.max(0, row.mission.finishAt - game.s.time)) +
                    's remaining · companion returns automatically',
                  true,
                );
              const reason = game.resourceExpeditionReason(b.id, row.region.id);
              return action(
                row.region.name,
                () => resourceExpeditionWorkers(b, row.region.id, returnHere),
                reason ||
                  Math.floor(row.remaining) + ' crowns remaining · includes undiscovered tribute',
                !!reason,
              );
            })
          : [
              action(
                'No earlier regions',
                () => {},
                'Visit a later region to send a recovery expedition back.',
                true,
              ),
            ],
        back,
      );
    }
    function barracksOperationsMenu(b, back) {
      const returnHere = () => barracksOperationsMenu(b, back);
      openMenu(
        'Operations',
        'Quests and resource gathering.',
        [
          action('Local objectives', () => quests('local', returnHere)),
          ...(!progressiveBarracks() || (getGame().s.expeditionRank || 1) >= 2 ?
            [barracksGatherAction(b, returnHere)] : []),
          ...(b.full
            ? [
                action(
                  'Resource expeditions',
                  () => resourceExpeditionsMenu(b, returnHere),
                  'Send a companion to recover leftover tribute from earlier cleared regions',
                ),
              ]
            : []),
        ],
        back,
      );
    }
    function barracksTrainingMenu(b, back) {
      const returnHere = () => barracksTrainingMenu(b, back);
      openMenu(
        'Training',
        'Rescue specialists to unlock skills and larger groups.',
        [
          expeditionBarracksAction(b, returnHere, returnHere),
          ...(!progressiveBarracks() || barracksHasSpecialists() ?
            [action('Rescued specialists', () => barracksSpecialistMenu(b, returnHere))] : []),
          action('Skill journal', () => skillBook(returnHere)),
        ],
        back,
      );
    }
    function expeditionBarracksAction(b, back, refresh = () => barracksMenu(b, back)) {
      const rank = getGame().s.expeditionRank || 1;
      if (rank >= 6)
        return action('Expedition Skill · Rank 6', () => {}, 'Maximum rank · active group 6', true);
      const trainer = getGame().expeditionTrainer(),
        next = rank + 1;
      if (trainer)
        return action(
          'Train Expedition Skill · Rank ' + rank + ' → ' + next + ' · FREE',
          () => {
            getGame().trainExpedition(trainer);
            refresh();
          },
          getGame().expeditionUnlock(next),
        );
      const need = getGame().expeditionNextInstructor(rank);
      return action(
        'Expedition Skill · Rank ' + rank,
        () => {},
        need
          ? 'Next: rescue ' +
              getGame().boss(need).captive +
              ' → Rank ' +
              next +
              ' · ' +
              getGame().expeditionUnlock(next)
          : '',
        true,
      );
    }
    function tonicBuyLabel() {
      const g = getGame(), cost = g.preparationTonicCost();
      return g.preparationTonicStock() >= 10000
        ? localPair(['Preparation Tonics · STORAGE FULL', 'Tónicos de preparación · SIN ESPACIO'])
        : localPair([`Buy Preparation Tonic · ${cost} crowns`, `Comprar tónico de preparación · ${cost} coronas`]);
    }
    function tonicDetails() {
      const g = getGame(), stock = g.preparationTonicStock();
      return localPair([
        (g.hero.tonic ? 'ACTIVE' : 'You drink the first one on purchase') +
          ` · +10% maximum HP · In reserve: ${stock}. When you rest or fall in battle, you drink the next one automatically.`,
        (g.hero.tonic ? 'ACTIVO' : 'Tomas el primero al comprarlo') +
          ` · +10% de vida máxima · En reserva: ${stock}. Al descansar o caer en combate, tomas el siguiente automáticamente.`,
      ]);
    }
    function tonicPurchaseMenu(b, back) {
      const g = getGame(), cost = g.preparationTonicCost();
      openMenu(
        localPair(['Preparation Tonic', 'Tónico de preparación']),
        tonicDetails(),
        [
          action(
            g.hero.tonic ? tonicBuyLabel() :
              localPair([`Buy and use · ${cost} crowns`, `Comprar y tomar · ${cost} coronas`]),
            () => {
              if (g.purchasePreparationTonic()) barracksMenu(b, back);
            },
            '',
            g.hero.gold < cost || g.preparationTonicStock() >= 10000,
          ),
        ],
        () => barracksMenu(b, back),
      );
    }
    function storedTonicAction(refresh) {
      const g = getGame(), stock = g.preparationTonicStock();
      return action(
        localPair([`Use Preparation Tonic · ${stock} owned`, `Tomar tónico de preparación · Tienes ${stock}`]),
        () => {
          if (g.usePreparationTonic()) refresh();
        },
        localPair(['+10% maximum HP until rest or defeat', '+10% de vida máxima hasta que descanses o caigas en combate']),
      );
    }
    function barracksTonicAction(b, back) {
      const g = getGame();
      if (!g.s.rescued.archive) return null;
      if (!g.hero.tonic && g.preparationTonicStock())
        return storedTonicAction(() => barracksMenu(b, back));
      return action(
        g.hero.tonic
          ? localPair(['Preparation Tonic · ACTIVE · Buy more', 'Tónico de preparación · ACTIVO · Comprar más'])
          : localPair(['Preparation Tonic · Buy / Use', 'Tónico de preparación · Comprar y tomar']),
        () => tonicPurchaseMenu(b, back),
        tonicDetails(),
      );
    }
    function barracksMenu(ref, back = closeMenu) {
      const b = getGame()
        .zone()
        .buildings.find((x) => x.id === ref.id);
      if (!b) {
        getGame().say('That barracks is no longer available.');
        return;
      }
      if (b.progress < 4) {
        const assigned = getGame()
            .activeLivingParty()
            .some((u) => u.order?.type === 'build' && u.order.id === b.id),
          canAssign = !assigned && getGame().availableLabor().length > 0;
        openMenu(
          'Barracks under construction',
          'Keep watch while a companion builds. Recall pauses work; progress is kept.',
          assigned
            ? [
                action(
                  'Construction in progress',
                  () => {},
                  'Progress ' + Math.floor(b.progress) + '/4',
                  true,
                ),
              ]
            : canAssign
              ? [
                  action(
                    'Assign companion to construction',
                    () => {
                      if (getGame().assignBuilder(b.id)) closeMenu();
                    },
                    getGame().hero.class === 'rogue'
                      ? 'Uses one idle active Charmed companion'
                      : 'Uses one idle active Soldier or Ranger',
                  ),
                ]
              : [
                  action(
                    'No idle companion available',
                    () => {},
                    'Recall or finish another labor assignment first.',
                    true,
                  ),
                ],
          back,
        );
        return;
      }
      const rank = getGame().s.expeditionRank || 1,
        returnHere = () => barracksMenu(b, back),
        tonic = barracksTonicAction(b, back);
      const g = getGame();
      // Guided Rank 1 stays simple even when independent play earns services.
      // Pending construction/recruitment and endings retain their existing routes.
      if (progressiveBarracks(g) && rank === 1 && !b.full && !g.peace &&
          !g.s.recruitmentRequest && !b.queue && !b.upgradePaid) {
        const es = getLanguage() === 'es';
        openMenu(
          'Basic Barracks',
          es ? 'Tu base en el campo. Aquí puedes recuperarte de los combates y organizar tu compañía.'
             : 'Your base in the countryside. Here you can recover from battle and manage your company.',
          [
            careChoice('treatment', b.id, returnHere),
            action('Recovery', () => barracksRecoveryMenu(b, returnHere),
              es ? 'Recupera a tus compañeros caídos.' : 'Recover your fallen companions.'),
            action('Manage active group', () => barracksGroupMenu(b, returnHere),
              es ? 'Elige quién te acompaña y quién queda en reserva.' : 'Choose who travels with you and who stays in reserve.'),
            expeditionBarracksAction(b, back, returnHere),
            ...(barracksHasSpecialists(g) ? [action('Rescued specialists', () => barracksSpecialistMenu(b, returnHere))] : []),
            ...(barracksHasPets(g) ? [action('Boss pet collection', () => barracksPetMenu(b, returnHere), 'Defeat TRUE bosses to unlock pets.')] : []),
            ...(tonic ? [tonic] : []),
          ],
          back,
          { view: 'barracks-hub' },
        );
        return;
      }
      const
        // Both completed Barracks types share one service hierarchy.
        // Full-only services remain discoverable in their matching category.
        services = [
          action(getLanguage() === 'es' ? 'Compañía' : 'Company', () => barracksCompanyMenu(b, returnHere),
            getLanguage() === 'es' ? 'Grupo, reclutas y mascotas.' : 'Group, recruits and pets.'),
          action(
            'Recovery',
            () => barracksRecoveryMenu(b, returnHere),
            'Treat party wounds or recover fallen companions.',
          ),
          action(
            'Training',
            () => barracksTrainingMenu(b, returnHere),
            'Skills and rescued specialists.',
          ),
          action(
            'Operations',
            () => barracksOperationsMenu(b, returnHere),
            'Quests and resources.',
          ),
          ...(tonic ? [tonic] : []),
          ...(getGame().peace && !getGame().s.finalRestCompleted
            ? [
                action(
                  'Rest here · Complete the journey',
                  () => {
                    if (getGame().completeFinalRest('barracks', b)) closeMenu();
                  },
                  'Completed Barracks · recover and begin the ending credits',
                ),
              ]
            : []),
        ];
      if (!b.full) {
        const upgrading = getGame()
            .activeLivingParty()
            .some((u) => u.order?.type === 'upgrade' && u.order.id === b.id),
          canUpgrade = rank >= 4,
          upgrade = canUpgrade
            ? upgrading
              ? action(
                  'Full Barracks upgrade in progress',
                  () => {},
                  'Progress ' + Math.floor(b.upgradeProgress || 0) + '/4',
                  true,
                )
              : action(
                  b.upgradePaid
                    ? 'Resume Full Barracks upgrade'
                    : 'Upgrade to Full Barracks · ' + getGame().barracksUpgradeCost() + ' crowns',
                  () => {
                    getGame().upgradeBarracks(b.id);
                    barracksMenu(b, back);
                  },
                  'Larger active groups and a supply deposit.',
                  !getGame().availableLabor().length ||
                    (!b.upgradePaid && getGame().hero.gold < getGame().barracksUpgradeCost()),
                )
            : action(
                'Full Barracks — Expedition 4',
                () => {},
                'Larger active groups and a supply deposit.',
                true,
              );
        openMenu(
          'Basic Barracks',
          'Your field base. Recovery → Treat wounds heals your party for 30 crowns.',
          [...services, ...(!progressiveBarracks(g) || canUpgrade || b.upgradePaid || upgrading ? [upgrade] : [])],
          back,
          { view: 'barracks-hub' },
        );
        return;
      }
      openMenu(
        'Full Barracks',
        getGame().definition().name +
          ' field base · ' +
          getGame().activeParty().length +
          '/' +
          getGame().barracksFieldCap(b) +
          ' with you · ' +
          getGame().rosterCount() +
          ' employed. ' +
          (getGame().s.challenge.succession
            ? 'Succession deaths never cost crowns; class loss is the penalty.'
            : 'Local death loss drops to 5%, including regional dungeons.'),
        services,
        back,
        { view: 'barracks-hub' },
      );
    }
    function inventory(back = closeMenu, fromCharacter = false) {
      const g = getGame(),
        healers = g.healCompanionCasters(),
        rangers = g.activeLivingParty().filter((u) => u.type === 'archer' && !u.charmOrigin),
        support = healers.length
          ? (getLanguage() === 'es'
              ? `Sanadores activos: ${healers.length}. Curan automáticamente a los heridos del grupo. Cada curación restaura ${g.rangerSupportAmount('health')} HP.`
              : `Active healers: ${healers.length}. They automatically treat injured party members. Each heal restores ${g.rangerSupportAmount('health')} HP.`) +
            (Campaign.rules.resourceMode.manaEnabled && rangers.length
              ? '\nMana Recovery ' + g.rangerSupportAmount('mana') + ' MP.'
              : '')
          : 'Field Heal requires an active Ranger, Charmed ranged monster or ally-healing pet.',
        tonics = tonicDetails() +
          (!g.s.rescued.archive ? localPair(['\nRescue Neri to buy tonics.', '\nRescata a Neri para comprar tónicos.']) : '');
      openMenu(
        'Inventory',
        {
          summary: 'Crowns ' + Math.floor(g.hero.gold),
          sections: [
            { title: 'Ranger support', text: support },
            { title: 'Preparation Tonics', text: tonics },
          ],
        },
        [
          action(
            'Equipment',
            () => inventoryEquipment(() => inventory(back, fromCharacter)),
            'Weapons, armor and reforges.',
          ),
          ...(openCharacter && !fromCharacter
            ? [action('Character and identity', openCharacter)]
            : []),
        ],
        back,
      );
    }
    function inventoryEquipment(back) {
      const hero = getGame().hero,
        equipped =
          (hero.customWeaponName ? hero.customWeaponName + ' · ' : '') +
          (hero.legacyEquipped ? hero.legacyWeaponName : 'tier ' + hero.weapon);
      openMenu(
        'Equipment',
        'Equipped weapon: ' +
          equipped +
          '\nEquipped armor: ' +
          (hero.customArmorName || 'tier ' + hero.armorTier) +
          '\nWeapon reforge: ' +
          (hero.reforges['weapon:' + hero.weapon]
            ? hero.legacyEquipped
              ? 'owned (inactive while legacy weapon equipped)'
              : 'active'
            : 'none') +
          ' · Armor reforge: ' +
          (hero.reforges['armor:' + hero.armorTier] ? 'active' : 'none'),
        [
          ...Object.keys(Campaign.legacyWeapons)
            .filter((name) => getGame().s.legacyInventory?.includes(name))
            .map((name) =>
              action(
                'Equip ' + name,
                () => {
                  if (getGame().equipLegacy(name)) status(name + ' equipped.');
                  inventoryEquipment(back);
                },
                'Saved weapon · +' + Campaign.legacyWeapons[name] + ' power',
              ),
            ),
          ...(getGame().hero.weapon
            ? [
                action('Equip current weapon tier ' + getGame().hero.weapon, () => {
                  if (getGame().equipTierWeapon())
                    status('Weapon tier ' + getGame().hero.weapon + ' equipped.');
                  inventoryEquipment(back);
                }),
              ]
            : []),
        ],
        back,
      );
    }
    function captainAssistanceAction(back) {
      return action(
        getLanguage() === 'es' ? 'Recuperar a tus compañeros sin coste' : 'Recover your companions for free',
        () => {
          getGame().captainRecoveryAssistance();
          companionBasics(back);
        },
        getLanguage() === 'es'
          ? 'El capitán cubrirá el coste de recuperación de ambos compañeros.'
          : 'The Captain will cover the cost of recovering both companions.',
      );
    }
    function companionBasics(back = closeMenu, recalledNow = false) {
      const game = getGame();
      const firstVisit = !game.s.quests['quest-barracks']?.captainBriefed;
      game.briefCompanions();
      const practiced = !!game.s.quests['quest-barracks']?.recallPracticed;
      const rogue = game.hero.class === 'rogue';
      const active = game.activeLivingParty();
      const charmReady = rogue && active.some((u) => game.isCharmedCompanion(u));
      const charmOwned = rogue && game.s.party.some((u) => game.isCharmedCompanion(u));
      const canPractice = rogue ? charmReady : active.length > 0;
      // A previously Charmed but fallen/resting ally is not a first Charm.
      // A non-Charmed pet must not masquerade as Rogue's first lawful Charm.
      const showPracticed = practiced && (!rogue || charmReady);
      const guided = game.guidedTownTourActive();
      const es = getLanguage() === 'es';
      const say = (en, spanish) => es ? spanish : en;
      const welcome = say(
        'Welcome to Millhaven. You call yourself an adventurer? Keep quiet, you will get us in trouble. Why don’t you go out and warm up a little? It’ll give you a chance to see what we’re dealing with around here.',
        (game.hero.class === 'mage' ? 'Bienvenida a Millhaven. ¿Dices que eres aventurera?'
          : 'Bienvenido a Millhaven. ¿Dices que eres aventurero?') +
          ' Habla bajo, nos vas a meter en problemas. ¿Por qué no sales a calentar un poco? Así podrás ver con qué nos las estamos viendo por aquí.',
      );
      const rogueWelcome = say(
        'You came here alone? Well, if you can get some of these creatures to fight on your side, all the better. Just don’t bring me any more trouble than I already have.',
        '¿Has venido sola? Bueno, si consigues que algunas de estas criaturas luchen de tu lado, mejor. No me traigas más problemas de los que ya tengo.',
      );
      const earlyReturn = say(
        'Back already? Has reality cleared your mind now? There is plenty of work if you prefer to be here just for business.',
        '¿Ya de vuelta? ¿Te ha hecho entrar en razón la realidad? Hay trabajo de sobra si prefieres estar aquí solo por negocios.',
      );
      const debrief = say(
        'It feels nice when someone beats up one of these guys. Goblins, skeletons, a big dog. The Dark Lord wants to enjoy his winters here every year, kid. Half the region moved out, half the kingdom moved in.',
        'Da gusto ver que alguien les da una paliza a estos tipos. Goblins, esqueletos, un perro enorme. El Señor Oscuro quiere pasar aquí el invierno todos los años, joven. La mitad de la región se fue y la mitad del reino vino a instalarse aquí.',
      );
      const coordination = say(
        'Be mindful of your companions, particularly when fighting several monsters at once. You don’t want them chasing one enemy while you’re surrounded by others.',
        'No pierdas de vista a tus compañeros, sobre todo cuando luches contra varios monstruos a la vez. No querrás que se pongan a perseguir a uno mientras los demás te rodean.',
      );
      const fieldSeconds = Campaign.rules.companionJudgment.recoverySeconds;
      const fieldHealth = Campaign.rules.companionJudgment.recoveryHpFraction * 100;
      const fieldRecoveryHelp = say(
        `In the field, fallen companions return after ${fieldSeconds} seconds with ${fieldHealth}% health, even in combat. Prepay for instant recovery. A melee companion and a separate healer can rescue you if they escape together.`,
        `En el campo, los compañeros caídos vuelven tras ${fieldSeconds} segundos con el ${fieldHealth}% de salud, incluso en combate. Paga por adelantado para que vuelvan al instante. Un combatiente cuerpo a cuerpo y un sanador pueden rescatarte si logran escapar juntos.`,
      );
      const rogueRecovery = say(
        'What happened to your companion? You can recover a fallen ally here, or find another one out there.',
        '¿Qué le pasó a tu compañero? Aquí puedes recuperar a un aliado caído, o puedes buscarte otro ahí fuera.',
      );
      const recallFeedback = say(
        'Orders cancelled. Your companions fall back to you. For up to five seconds they can fight off nearby enemies without chasing them. Use that time to retreat.',
        'Órdenes canceladas. Tus compañeros vuelven a tu lado. Durante un máximo de cinco segundos se defienden sin perseguir a los enemigos. Aprovecha ese tiempo para retirarte.',
      );
      const tourExplanation = say(
        'Before you venture any farther, you should get to know Millhaven. Pay a visit to the Quest Board, the Supplies and the Refuge. You’ll probably find yourself coming back to them quite often.',
        'Antes de aventurarte más lejos, te conviene conocer Millhaven. Visita el tablón de misiones, el puesto de suministros y el refugio. Probablemente tengas que volver a ellos con bastante frecuencia.',
      );
      const step = game.captainPracticeStep();
      const fieldPractice = step === 'practice-normal' || step === 'practice-charged';
      // The welcome is for an actual first visit. Debrief only after both
      // native skill forms, never after an early Recall or a legacy skip.
      if (step === 'return-captain') game.s.discovered['npe:v1:recallBriefed'] = true;
      const description = showPracticed
        ? recalledNow || !guided ? recallFeedback : tourExplanation
        : rogue && !charmReady
          ? charmOwned ? rogueRecovery : rogueWelcome
          : fieldPractice
            ? firstVisit ? welcome
              : rogue && !game.s.discovered['npe:v1:tap'] && !game.s.discovered['npe:v1:charged'] && !game.s.discovered['npe:v1:combatIntro']
                ? say('Why don’t you go out and warm up a little? It’ll give you a chance to see what we’re dealing with around here.',
                    '¿Por qué no sales a calentar un poco? Así podrás ver con qué nos las estamos viendo por aquí.')
                : earlyReturn
            : step === 'return-captain' ? debrief + '\n\n' + coordination : coordination;
      openMenu(
        rogue && !charmOwned && !charmReady ? 'Charm' : 'Meet your company',
        description + (step === 'return-captain' || step === 'recall' ? '\n\n' + fieldRecoveryHelp : ''),
        [
          ...(showPracticed
            ? [
                action('Continue', () => {
                  if (getGame().hasAnyBarracks()) closeMenu();
                  else if (guided && getGame().tutorialTownVisit()) {
                    if (recalledNow) companionBasics(back);
                    else closeMenu();
                  }
                  else {
                    getGame().briefBarracks();
                    barracksBasics(back);
                  }
                }),
              ]
            : []),
          ...(game.captainRecoveryAssistanceAvailable()
            ? [captainAssistanceAction(back)]
            : showPracticed ? []
            : fieldPractice
            ? [action(say('Warm up outside town', 'Calentar fuera del pueblo'), closeMenu, '', false, true)]
            : canPractice
            ? [action('Practice Recall squad', () => practiceRecall(() => companionBasics(back, true)), '', false, true)]
            : [action(
                rogue
                  ? charmOwned ? 'Recover or Charm a companion' : 'Find your first companion'
                  : 'Recover a companion first',
                () => (rogue && charmOwned) || !rogue ? townRecruitmentMenu(back) : closeMenu(),
                rogue
                  ? charmOwned
                    ? 'Recover a fallen Charmed ally at the Captain, or Charm another eligible monster.'
                    : 'Leave town and try to charm a monster.'
                  : 'Recall needs a living active companion.',
              )]),
          ...(guided ? [action(say('Captain services', 'Servicios del capitán'), () => townRecruitmentMenu(back))] : []),
          ...captainExtras(() => companionBasics(back)),
        ],
        back,
      );
    }
    function barracksBasics(back = closeMenu) {
      const g = getGame(), es = getLanguage() === 'es',
        price = Campaign.rules.balance.barracks.buildCost,
        offer = es
          ? `Necesitarás un lugar donde descansar y recuperarte cuando estés lejos del pueblo. Me sobra equipo de campaña. Llévatelo y no gastarás ni una corona en tu primer cuartel. Puedes levantar más donde te hagan falta. Cada uno te costará ${price} coronas.`
          : `You’ll need somewhere to rest and recover when you’re far from town. I’ve got some camp gear to spare. Take it, and your first Barracks won’t cost you a crown. You can build more wherever you need them. Each one costs ${price} crowns.`;
      if (g.guidedBarracksSite()) {
        const site = g.questDestination('quest-barracks');
        return openMenu(es ? 'Tu primer cuartel' : 'Your first Barracks', offer + '\n\n' +
          (es ? 'Cruza el arroyo. Hay un claro en la curva, antes del puente de piedra.'
              : 'Cross the creek. There’s a clearing at the bend before the stone bridge.'),
          [action(es ? 'Ver ruta a la curva' : 'Show route to the bend',
            () => storyNavigate(site, es ? 'la curva' : 'the bend', null, 'first-company')),
           action(es ? 'Ir por mi cuenta' : 'Go on my own', closeMenu)], back);
      }
      openMenu(
        es ? 'Tu primer cuartel' : 'Your first Barracks',
        offer + '\n\n' + (es
          ? 'Sal del pueblo. Busca terreno despejado y seguro fuera del camino.'
          : 'Leave town. Find clear, safe ground off the road.'),
        [action("Let's go", closeMenu)],
        back,
      );
    }
    function captainExtras(back) {
      const g = getGame(), es = getLanguage() === 'es';
      const items = companionReference(g, back);
      if (g.hero.level >= 2)
        items.push(action('Talents', () => talents(back), '', false, !!g.s.discovered['npe:v1:talentPending']));
      if (g.zoneId === 'vale' && !g.tutorialSkipped() &&
          ['quest-barracks', 'quest-tutorial-board', 'quest-tutorial-gather'].some(id => !g.s.quests[id]?.paid)) {
        const label = es ? 'Omitir tutorial' : 'Skip tutorial';
        items.push(action(label, () => openMenu(label,
          (es ? '¿Omitir el resto del tutorial? Conservarás tu progreso.'
              : 'Skip the rest of the tutorial? You’ll keep your progress.') +
          (g.hasAnyBarracks() ? '' : es
            ? ` Tu primer cuartel costará ${Campaign.rules.balance.barracks.buildCost} coronas.`
            : ` Your first Barracks will cost ${Campaign.rules.balance.barracks.buildCost} crowns.`),
          [action(es ? 'Seguir con el tutorial' : 'Keep tutorial', back), action(label, skipLessons)], back)));
      }
      return items;
    }
    function townRecruitmentMenu(back) {
      const reopen = () => townRecruitmentMenu(back);
      if (getGame().hero.class === 'rogue') {
        openMenu(
          getGame().definition().town + ' Captain',
          'Rogues do not hire Soldiers or Rangers. Charm eligible monsters in battle. The Captain can treat party wounds for 30 crowns or recover fallen companions.',
          [
            ...otherRecruitmentCancellation(null, reopen),
            careChoice('recovery', null, reopen),
            ...recoveryCreditActions(null, reopen),
            careChoice('treatment', null, reopen),
            ...captainExtras(reopen),
          ],
          back,
        );
        return;
      }
      const recruitmentLocked =
        (getGame().s.expeditionRank || 1) < 2 || getGame().rosterCount() >= 3;
      const actions = [
        ...(getGame().captainRecoveryAssistanceAvailable() ? [captainAssistanceAction(back)] : []),
        ...(getGame().zoneId === 'vale' && !getGame().tutorialSkipped() ? [action('Companion basics', () => companionBasics(reopen), 'Roles and Recall.')] : []),
        ...((getGame().s.expeditionRank || 1) < 2
          ? [
              action(
                'Recruitment — Expedition 2 required',
                () => {},
                'Rescue Mira and train Expedition to Rank 2',
                true,
              ),
            ]
          : getGame().rosterCount() >= 3
            ? [
                action(
                  'Recruit at a Barracks',
                  () => {},
                  'Town limit: 3 companions, reserves included.',
                  true,
                ),
              ]
            : []),
        ...otherRecruitmentCancellation(null, reopen),
        ...[
          ['soldier', 'Soldier'],
          ['archer', 'Ranger'],
        ]
          .filter(([type]) => !recruitmentLocked || getGame().recruitmentRequestMatches(type, null))
          .map(([type, label]) => recruitmentChoice(type, label, null, reopen)),
        careChoice('recovery', null, reopen),
        ...recoveryCreditActions(null, reopen),
        careChoice('treatment', null, reopen),
        ...captainExtras(reopen),
      ];
      openMenu(
        getGame().definition().town + ' Captain',
        'Recruit companions, treat party wounds for 30 crowns, or recover the fallen.\nShort on crowns? Tap an available service to queue it.' +
          (companionQueueSummary() ? '\n\n' + companionQueueSummary() : ''),
        actions,
        back,
      );
    }
    function partyMenu(back = closeMenu) {
      const g = getGame(),
        tutorial = g.s.quests['quest-barracks'];
      if (g.zoneId !== 'vale') return townRecruitmentMenu(back);
      // After the last town stop, go straight to the Captain's assignment.
      if (g.guidedTownTourActive() && g.tutorialStage() === 'brief-barracks') {
        g.briefBarracks();
        return barracksBasics(back);
      }
      if (tutorial && !tutorial.paid &&
          ((g.s.expeditionRank || 1) === 1 || g.guidedTownTourActive()) &&
          ['captain', 'charm', 'practice-normal', 'practice-charged', 'return-captain', 'recall', 'brief-barracks', 'tour-board', 'tour-supplies', 'tour-refuge'].includes(g.tutorialStage()))
        companionBasics(back);
      else {
        g.briefCompanions();
        townRecruitmentMenu(back);
      }
    }
    function formatTrainingNumber(n) {
      return Number(n.toFixed(2)).toString();
    }
    function disciplineEffect(i) {
      const p = getGame().talentProfile();
      if (i === 0) return 'Each rank: +' + p.power + ' Power';
      if (i === 1)
        return Campaign.rules.resourceMode.manaEnabled
          ? 'Each rank: +' +
              formatTrainingNumber(p.mana * 0.125) +
              ' MP/s in combat · +' +
              formatTrainingNumber(p.mana * 0.25) +
              ' MP/s out of combat'
          : 'Each rank: -' +
              Math.round(Campaign.rules.cooldownBalance.reductionPerTalentRank * 100) +
              '% to skill cooldowns · up to 20% at Rank 5';
      if (i === 2) return 'Each rank: +' + p.hp + ' maximum HP';
      return 'Each rank: +' + p.speed + ' movement speed';
    }
    function freeTalentResetMenu(back = closeMenu) {
      const left = getGame().hero.freeTalentResets || 0;
      openMenu(
        'Free training reset',
        'Refund every spent training point. This uses one of this hero’s two free resets.',
        [
          action(
            'Confirm reset · ' + left + ' free left',
            () => {
              if (getGame().freeResetTalents()) talents(back);
            },
            'All spent training points are refunded.',
          ),
        ],
        () => talents(back),
      );
    }
    function talents(back = closeMenu) {
      const names = [
          'Power Training',
          Campaign.rules.resourceMode.manaEnabled ? 'Mana Training' : 'Cooldown Training',
          'Health Training',
          'Movement Training',
        ],
        spent = getGame().talentSpent(),
        left = getGame().hero.freeTalentResets || 0,
        actions = names.map((name, i) =>
          action(
            name + ' · Rank ' + getGame().hero.talents[i] + '/' + getGame().talentMaxRank(i),
            () => {
              getGame().talent(i);
              talents(back);
            },
            disciplineEffect(i),
          ),
        );
      actions.push(
        action(
          'Reset discipline training · FREE · ' + left + ' left',
          () => freeTalentResetMenu(back),
          spent
            ? 'Refund all spent training points.'
            : left
              ? 'Spend at least one point before resetting.'
              : 'Free resets exhausted.',
          !spent || !left,
        ),
      );
      openMenu(
        'Talents',
        'Available training points ' +
          getGame().hero.talentPoints +
          ' · One point raises one discipline by one rank.',
        actions,
        back,
      );
    }

    // Share the live story objectives between the journal and local quest board.
    function storyJournal(
      back = closeMenu,
      present = (summary, options) => openMenu('Story journal', summary, options, back),
      returnHere = () => storyJournal(back),
    ) {
      const game = getGame(),
        zone = game.zone(),
        room = game.supplyRoom() || game.sideDungeon(),
        inside = D.bosses.find((boss) => boss.id === game.zoneId),
        regionId = inside?.region || room?.region || game.definition().id,
        index = D.regions.findIndex((region) => region.id === regionId),
        region = D.regions[index],
        here = game.zoneId,
        findNpc = (matches) => zone.npcs.find(matches),
        liveBoss = (id) =>
          zone.enemies.find(
            (enemy) => enemy.type === 'boss' && enemy.family === id && enemy.hp > 0,
          ),
        guideAction = (label, destination) =>
          action('Navigate · ' + label, () => storyNavigate(destination, label), '', !destination),
        exit = findNpc((n) => n.kind === 'exit');
      const leaveInterior = () => {
        if (!exit) return false;
        present('Return to ' + (region?.name || 'the region'), [guideAction('Dungeon exit', exit)]);
        return true;
      };

      if (game.peace) {
        present('Campaign complete', [action('New game', () => chooseNewRun('normal'))]);
        return;
      }

      if (game.s.phase === 'awakening') {
        const remaining = Campaign.dungeonIds.filter((id) => !game.s.true[id]),
          defeated = Campaign.dungeonIds.length - remaining.length;
        if (!remaining.length) {
          present('Awakening complete', []);
          return;
        }
        const id =
            remaining.find((candidate) => candidate === here) ||
            remaining.find((candidate) => game.boss(candidate).region === regionId) ||
            remaining[0],
          boss = game.boss(id);
        if (inside && inside.id !== id && leaveInterior()) return;
        if (room && leaveInterior()) return;
        if (boss.region !== regionId) {
          const targetIndex = D.regions.findIndex((r) => r.id === boss.region),
            transport =
              findNpc((n) => n.kind === 'transport' && n.hub) ||
              findNpc(
                (n) => n.kind === 'transport' && n.direction === Math.sign(targetIndex - index),
              );
          present('Awakening · ' + defeated + '/5 defeated · ' + boss.place, [
            guideAction(transport?.name || 'Regional transport', transport),
          ]);
          return;
        }
        const destination =
          here === id
            ? liveBoss(id) || findNpc((n) => n.kind === 'cage' && n.family === id)
            : findNpc((n) => n.kind === 'dungeon' && n.family === id);
        present('Awakening · ' + defeated + '/5 defeated · ' + boss.name, [
          guideAction(here === id ? boss.name : boss.place, destination),
        ]);
        return;
      }

      const rescues = game.questDefs().filter((q) => q.kind === 'rescue' && q.region === regionId);
      const rescued = rescues.filter((q) => game.s.rescued[q.target]).length;
      const mainStory = rescues
        .sort((a, b) =>
          Number(game.boss(a.target).kind === 'dungeon') - Number(game.boss(b.target).kind === 'dungeon'),
        )
        .map((q) => {
          const freed = !!game.s.rescued[q.target];
          const captiveName = game.boss(q.target).captive.split(' the ')[0];
          const briefing = freed
            ? getLanguage() === 'es'
              ? captiveName + ' ya está libre.'
              : captiveName + ' is free.'
            : rescueBriefings[q.target][getLanguage() === 'es' ? 1 : 0];
          const progress = game.questProgress(q);
          const objective = q.objective.split('; clear compound guards')[0];
          return action(
            q.name,
            () => {
              const destination = getGame().questDestination(q.id);
              const meeting = q.target === 'thorn' && destination?.thornReport &&
                game.s.discovered['npe:v1:observerIntro'] && !game.tutorialSkipped();
              openMenu(
                q.name,
                [briefing, freed ? null : objective, progress]
                  .filter(Boolean).join('\n\n'),
                [
                  action(getLanguage() === 'es' ? 'Ver en el mapa' : 'Show on map',
                    () => showMap(returnHere, q.id), '', !destination),
                  action('Track quest', () => storyNavigate(destination, q.name, q.id),
                    meeting ? translate(destination.name) : '', !destination, !!meeting),
                  ...(meeting ? [] : [action('Navigate', () => storyNavigate(destination, q.name), '', !destination)]),
                ],
                returnHere,
                { view: 'quest-detail', layout: 'choices' },
              );
            },
            // Keep outstanding guard requirements visible without repeating the briefing.
            freed ? progress : [objective, ...progress.split(' · ').slice(1)].join(' · '),
          );
        });
      const summary = 'Main Story · ' + (region?.name || 'Region') + ' · ' + rescued + '/' +
        rescues.length + ' rescued';
      if (rescues.length && rescued < rescues.length) {
        const introduction = regionId === 'vale'
          ? '\n\nThe Dark Lord’s forces are holding the people who teach adventurers and forge their equipment. Start by rescuing Greenwood’s two specialists. Mira can teach you a second skill, and Borin can improve your weapons.'
          : '';
        present(summary + introduction, mainStory);
        return;
      }
      if (inside && leaveInterior()) return;
      if (room && leaveInterior()) return;

      if (index >= 0 && index < D.regions.length - 1) {
        const next = D.regions[index + 1],
          transport = findNpc((n) => n.kind === 'transport' && n.direction === 1);
        present(summary + '\nSpecialists rescued · Next: ' + next.name, [
          ...mainStory,
          guideAction(transport?.name || 'Transport to ' + next.name, transport),
        ]);
        return;
      }

      const finalApproach = game.questDefs().find((q) => q.region === regionId && q.requiresRescues);
      const gate = findNpc((n) => n.id === 'fortress-gate');
      if (gate && finalApproach && !game.s.quests[finalApproach.id]?.done) {
        // The final approach is a Main Story milestone, not a Side Quest.
        // Put its one-line world clue at its actual presentation point.
        const approachLore = questStory(finalApproach);
        present(summary + '\n' + translate(finalApproach.name) + '\n' + approachLore + '\n' +
          localPair(Campaign.rules.questCards[finalApproach.id].goal), [
          ...mainStory,
          guideAction(finalApproach.name, gate),
        ]);
        return;
      }
      const darklord =
        liveBoss('darklord') ||
        gate ||
        (D.fields?.[4] ? { x: D.fields[4][0], y: D.fields[4][1] } : null);
      present(
        game.s.normal.darklord
          ? 'Find and defeat the TRUE Dark Lord'
          : 'Specialists rescued · Defeat the Dark Lord',
        [...mainStory, guideAction('Dark Lord', darklord)],
      );
    }

    function announcements(back = closeMenu) {
      const game = getGame(),
        entries = game.storyReadings();
      openMenu(
        'Announcements',
        'Read unlocked stories and notices.',
        [...entries]
          .reverse()
          .map((n) =>
            action(
              (D.regions.find((r) => r.id === n.region)?.name || 'Adventure') +
                ' · ' +
                n.text.slice(0, 64),
              () =>
                openMenu('Announcements', n.text + (n.detail ? '\n\n' + n.detail : ''), [], () =>
                  announcements(back),
                ),
            ),
          ),
        back,
      );
    }
    function regionalCard(q, completed, back, atBoard) {
      const game = getGame(), card = Campaign.rules.questCards[q.id];
      const title = localPair(card.title), reward = q.gold + localPair([' crowns', ' coronas']) + ' · ' + q.xp + ' XP';
      const resolved = game.s.quests[q.id]?.closedByPeace;
      const summary = resolved ? localPair(['Resolved by peace', 'Resuelta por la paz']) : reward;
      const goal = q.objective === card.goal[0] ? localPair(card.goal) : translate(q.objective);
      const progress = translate(game.questProgress(q, undefined, getLanguage()));
      const siteChecklist = q.id === 'quest-5' && !q.minSites;
      const instruction = siteChecklist ? localPair(['Visit all five places in any order.', 'Visita los cinco lugares en cualquier orden.']) : goal;
      const handwritten = !completed && (q.id === 'quest-7' || q.id === 'quest-10');
      const receipt = game.s.quests[q.id];
      const local = !completed && atBoard === true && game.zoneId === q.region;
      const offered = !completed && q.secondary && !receipt?.active && !receipt?.paid && !resolved;
      const state = offered ? localPair(['Available', 'Disponible'])
        : receipt?.paid ? localPair(['Reward received', 'Recompensa recibida'])
        : localPair(['Active', 'Activa']);
      const notice = [(offered ? '' : '✓ ') + state + ' · ' + summary, questStory(q),
        [instruction, receipt?.paid ? '' : progress].filter(Boolean).join('\n')].join('\n\n');
      const row = action(title, () => {
        if (local && offered) {
          if (game.accept(q.id)) onQuestAccepted();
          return back();
        }
        const target = !completed && !offered && game.questDestination(q.id);
        const actions = completed || offered ? [] : [
          action(localPair(['Show on map', 'Ver en el mapa']), () => showMap(back, q.id), '', !target),
          action('Track quest', () => storyNavigate(target, q.name, q.id), '', !target),
        ];
        const detail = local ? [instruction, progress] : [
          questStory(q), ...(completed ? [] : [instruction, progress]), summary,
          ...(offered ? [localPair(['Accept this quest at the local quest board.', 'Acepta esta misión en el tablón de la región.'])] : []),
        ];
        openMenu(title, detail.join('\n\n'), actions, back, { view:'quest-detail', layout:'choices', handwritten });
      }, completed ? summary : local ? notice : state + ' · ' + goal + '\n' + summary,
      local && !!receipt?.paid);
      row.uiWide = local;
      if (local && offered) row.saveCampaign = false; // onQuestAccepted saves before redraw.
      row.handwritten = handwritten;
      return row;
    }
    function quests(atBoard, back = closeMenu, completed = false, sideQuests = false, browse = false, introduction = false) {
      const activeSuffix = getLanguage() === 'es' ? ' · ACTIVA' : ' · ACTIVE';
      if (!completed && !sideQuests) {
        const returnHere = () => quests(atBoard, back, false, false, browse, introduction);
        storyJournal(back, (summary, objectives) => {
          const g = getGame(),
            tutorials = g.activeTutorialQuests(),
            es = getLanguage() === 'es',
            guided = !browse && g.s.discovered['npe:v1:guidedSequence'] && !g.tutorialSkipped() &&
              g.zoneId === 'vale' && !g.peace && tutorials.some(q => ['barracks', 'tutorial-board'].includes(q.kind)),
            cellar = guided && atBoard && tutorials.some(q => q.kind === 'tutorial-board');
          const observer = introduction && g.s.discovered['npe:v1:observerIntro'];
          const stores = g.s.quests['quest-2'];
          const featureStores = introduction && stores && !stores.paid && !stores.closedByPeace;
          if (observer) {
            const teacher = objectives.find(row => row.label === 'A Teacher Taken');
            if (teacher) teacher.tutorialHighlight = true;
          }
          const intro = introduction ? (es
            ? 'Historia principal · Mira y Borin' + (observer ? '\nEl observador del camino occidental sigue el rastro de Thornfang. Pregúntale por Mira.' : '')
            : 'Main Story · Mira and Borin' + (observer ? '\nThe Western road observer keeps track of Thornfang. Ask him about Mira.' : '')) : '';
          openMenu(
            atBoard ? 'Quest board' : 'Quest journal',
            featureStores && atBoard && !stores.active && !guided
              ? intro + '\n' + localPair(['Select First in Line to accept it.', 'Elige Los primeros de la cola para aceptar la misión.'])
              : intro || (guided || atBoard ? '' : summary),
            [
              ...tutorials.filter(q => !cellar || q.kind === 'tutorial-board').map((tutorial) =>
                action(
                  tutorial.name + activeSuffix,
                  () => {
                    const destination = getGame().questDestination(tutorial.id);
                    if (tutorial.kind === 'tutorial-board' && g.s.quests[tutorial.id].boardOpened) {
                      const studied = g.s.criticalCodices?.['side-vale-cellars'];
                      return openMenu(tutorial.name, studied ? g.questProgress(tutorial)
                        : es ? 'En las Antiguas bodegas del huerto se conserva un libro llamado El arte del engaño. Busca el códice y estúdialo. Ten cuidado con los goblins y las trampas.'
                             : 'A book called The Art of Misdirection lies in Old Orchard Cellars. Find the codex and study it. Watch out for goblins and traps.',
                        [action(es ? 'Ver en el mapa' : 'Show on map', () => showMap(returnHere, tutorial.id))],
                        returnHere, { view: 'quest-detail', layout: 'choices' });
                    }
                    if (destination) storyNavigate(destination, tutorial.name, tutorial.id);
                    else status(getGame().questProgress(tutorial));
                  },
                  cellar && tutorial.kind === 'tutorial-board' && !g.s.quests[tutorial.id].mapOpened
                    ? es ? 'Lee el encargo y localiza las bodegas en el mapa.'
                         : 'Read the notice and find the Cellars on your map.'
                    : g.questProgress(tutorial),
                  false, cellar && tutorial.kind === 'tutorial-board',
                ),
              ),
              ...(cellar ? [] : guided ? [action(es ? 'Ver todas las misiones' : 'Browse all quests',
                () => quests(atBoard, returnHere, false, false, true))] : [
                ...objectives,
                ...(featureStores ? [regionalCard(g.questDefs().find(q => q.id === 'quest-2'),
                  false, returnHere, atBoard)] : []),
                action(
                  'Side Quests',
                  () => quests(atBoard, returnHere, false, true),
                  'Optional tasks, exploration and extra rewards.',
                ),
                action('Completed quests', () => quests(atBoard, returnHere, true, true)),
                ...(atBoard && !introduction ? reading('board', returnHere) : []),
                ...(!atBoard ? [action('Announcements', () => announcements(returnHere))] : []),
              ]),
            ],
            back,
            { view: atBoard ? 'quest-board' : 'quest-overview', layout: 'choices' },
          );
        }, returnHere);
        return;
      }
      const game = getGame(),
        // Paid teaching chapters belong in Completed quests just like the
        // original Barracks tutorial. Keep active side-quest lists unchanged.
        local = (completed
          ? [...game.questDefs(), ...game.additionalTutorialDefs()]
          : game.questDefs())
          .filter(
            (q) =>
              (!atBoard || q.region === game.definition().id) &&
              (completed || q.secondary) &&
              (completed
                ? game.s.quests[q.id]?.paid || game.s.quests[q.id]?.closedByPeace
                : !game.s.quests[q.id]?.paid && !game.s.quests[q.id]?.closedByPeace),
          );
      // Keep this visit's rows stable, including immediate payouts. A fresh
      // visit moves those receipts to Completed quests as usual.
      const returnHere = () => openMenu(
        completed ? 'Completed quests' : 'Side Quests',
        completed
          ? 'Finished quests and rewards.'
          : atBoard === true
            ? localPair(['Select an available notice to accept it. What you’ve already done counts.', 'Elige un aviso disponible para aceptar la misión. Lo que ya hiciste cuenta.'])
            : localPair(['Accept quests at the local quest board. Rewards arrive automatically.', 'Acepta las misiones en el tablón de cada región. Recibirás las recompensas automáticamente.']),
        [
          ...local.map((q) => Campaign.rules.questCards[q.id]
            ? regionalCard(q, completed, returnHere, atBoard)
            : action(
              translate(q.name) + (completed ? '' : activeSuffix),
              () => {
                const destination = getGame().questDestination(q.id);
                if (destination) storyNavigate(destination, q.name, q.id);
                else
                  status(
                    q.kind === 'barracks'
                      ? getGame().questProgress(q)
                      : 'No destination is currently available. ' + q.objective,
                  );
              },
              completed ? (game.s.quests[q.id]?.closedByPeace ? translate(game.questProgress(q))
                : q.tutorial ? 'Tutorial'
                : q.gold + (getLanguage() === 'es' ? ' coronas · ' : ' crowns · ') + q.xp + ' XP')
              : (questStory(q) ? questStory(q) + '\n' : '') + q.objective +
                ' · ' +
                (q.tutorial ? 'Tutorial' : q.gold + ' crowns / ' + q.xp + ' XP') +
                ' · ' +
                game.questProgress(q),
              completed,
            ),
          ),
          ...(!local.length
            ? [action(completed ? 'No completed quests' : 'No pending quests', () => {}, '', true)]
            : []),
          ...(atBoard && !completed
            ? [action('All side quests', () => quests(false, returnHere, false, true))]
            : []),
          ...(!completed
            ? [action('Completed quests', () => quests(atBoard, returnHere, true, true))]
            : []),
        ],
        back,
        { view: atBoard && !completed ? 'quest-notices' : 'quest-list', layout: 'choices' },
      );
      returnHere();
    }
    return {
      refugeIntro,
      siteBriefing,
      dungeonEntranceMenu,
      wagonQueue,
      transport,
      teacher,
      skillBook,
      skillDetail,
      combatConditions,
      supplier,
      smith,
      keeper,
      keeperLedger,
      regionalSpecialistObjective,
      barracksMenu,
      inventory,
      partyMenu,
      talents,
      quests,
      announcements,
    };
  }
  // Static habitat portraits. All rendering and placement happens at map open/resize.
  // Shared 24-unit drawings. The same paths appear on pins, choices and the key.
  const atlasPaths = {
    rest: 'M3 11L12 3L21 11M5 10V21H10V14H14V21H19V10',
    transport: 'M3 8H21L17 4M21 16H3L7 20',
    dungeon: 'M3 20V10Q12 -3 21 10V20H16V12Q12 5 8 12V20ZM3 12H7M17 12H21M12 4V8',
    mini: 'M4 21V4H8V8H10V4H14V8H16V4H20V21H15V15H9V21Z',
    barracks: 'M2 20L14 3M10 3L22 20H2M9 20L12 13L15 20',
    boss: 'M4 3L8 5L19 17M20 3L16 5L5 17M3 13L10 20M14 20L21 13M3 21L6 18M18 18L21 21',
    exit: 'M11 4H4V20H11M8 12H21L16 7M21 12L16 17',
    report: 'M12 5A7 7 0 1 0 12.01 5M12 2V8M12 16V22M2 12H8M16 12H22',
    witness: 'M12 4V14M12 19V20',
    landmark: 'M12 2L21 12L12 22L3 12ZM12 11V13',
    hero: 'M2 2L12 6L22 2L12 23Z',
    story: 'M12 2L21 12L12 22L3 12Z',
    quest: 'M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z',
    captain: 'M3 4H21V12L12 21L3 12ZM4 12L12 7L20 12',
    crown: 'M3 6L8 11L12 3L16 11L21 6L19 17H5ZM6 21H18',
    melee: 'M4 20L9 15M4 12L12 20M8 14L16 4L21 3L20 8L10 16',
    ranged: 'M3 4Q19 5 20 21L3 4M4 20L19 5M13 5H19V11',
    unknown: 'M7 8C7 1 18 1 17 8C17 12 12 11 12 15M12 20V21',
    group: 'M3 7Q7 1 10 6Q12 9 3 18H11M14 12H22M18 8V16',
  };
  function atlasIcon(add, host, key) {
    const canvas = add(host, 'canvas', 'map-ink');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = canvas.height = 72;
    const c = canvas.getContext('2d');
    c.scale(3, 3);
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 2.2;
    c.fillStyle = c.strokeStyle = ({
      story: '#ffce56', quest: '#87f3dc', hero: '#12f7dd', captain: '#91e4e0',
      crown: '#ffce56', melee: '#ffda92', ranged: '#ffda92',
    })[key] || '#fff1cb';
    if (typeof Path2D === 'undefined') return;
    const shape = new Path2D(atlasPaths[key] || atlasPaths.landmark);
    if (['story','quest','hero'].includes(key)) c.fill(shape);
    else c.stroke(shape);
  }

  function monsterAtlas({ game, host, add, button, local, phone, clearCard, sync, visuals }) {
    const populations = game.atlasPopulations();
    const layer = add(host, 'div', 'atlas-fauna');
    const buttons = [];
    let tip, active, occupied;
    const unknown = local('Unidentified', 'Sin identificar');
    const instruction = local('Defeat it to identify it.', 'Derrótalo para identificarlo.');
    const species = {
      goblin: ['Goblin', 'Goblin'],
      skeleton: ['Skeleton', 'Esqueleto'],
      mireling: ['Mireling', 'Mireling'],
      reedbeast: ['Reed beast', 'Bestia del juncal'],
      wolf: ['Wolf', 'Lobo'],
      ogre: ['Ogre', 'Ogro'],
      archer: ['Raider', 'Saqueador'],
      orc: ['Orc', 'Orco'],
      ashbeast: ['Ash beast', 'Bestia de ceniza'],
      crownguard: ['Crown guard', 'Guardia de la Corona'],
      wraith: ['Wraith', 'Espectro'],
      stalker: ['Stalker', 'Acechador'],
    };
    const ranged = {
      goblin: 'Hondero goblin',
      skeleton: 'Arquero esqueleto',
      mireling: 'Mireling escupidor',
      reedbeast: 'Bestia escupidora',
      wolf: 'Arquero montado',
      ogre: 'Ogro lanzapiedras',
      orc: 'Orco lanzahachas',
      archer: 'Arquero saqueador',
      ashbeast: 'Bestia escupidora de ceniza',
      crownguard: 'Tirador de la Corona',
    };
    const leader = (e) => e.type === 'boss' || e.captainProfile;
    function name(e, short = false) {
      if (leader(e)) return e.name;
      const pair = species[e.species] || [e.name, e.name];
      const ancestry = e.crownAncestry;
      if (ancestry) {
        const noun =
          {
            goblin: 'goblin',
            orc: 'orco',
            ogre: 'ogro',
            archer: 'arquero',
            crownguard: 'con escudo',
            wolf: 'montado',
          }[ancestry] || '';
        if (ancestry === 'wolf')
          return local(e.name, e.ranged ? 'Arquero montado' : 'Lancero montado');
        if (short) return local(e.name.replace(/ (guard|marksman)$/i, ''), 'Guardia ' + noun);
        return local(e.name, (e.ranged ? 'Tirador ' : 'Guardia ') + noun);
      }
      if (short) return local(...pair);
      if (e.species === 'wolf' && e.mountedCrownRider)
        return local(e.name, e.ranged ? 'Arquero montado' : 'Lancero montado');
      const es = (e.ranged && ranged[e.species]) || pair[1];
      const guard =
        e.species === 'reedbeast' || e.species === 'ashbeast' ? ' guardiana' : ' guardián';
      return local(e.name, es + (e.guard ? guard : ''));
    }
    function details(face) {
      if (!face.known) return [unknown, instruction];
      const e = face.e;
      const role =
        e.type === 'boss'
          ? local('Boss', 'Jefe')
          : e.captainProfile
            ? local('Captain', 'Capitán')
            : e.ranged
              ? local('Ranged', 'A distancia')
              : local('Melee', 'Cuerpo a cuerpo');
      return [name(e), local('Level ', 'Nivel ') + face.level + ' · ' + role];
    }
    function portrait(b, face, large) {
      const c = add(b, 'canvas', '');
      c.width = c.height = 144;
      const ctx = c.getContext('2d'),
        e = face.e;
      ctx.translate(72, 72);
      ctx.scale(3.6, 3.6);
      ctx.fillStyle = face.known ? (e.ranged ? '#324555' : '#422d38') : '#191523';
      ctx.fillRect(-20, -20, 40, 40);
      if (!face.known) {
        ctx.fillStyle = '#f3eada';
        ctx.font = 'bold 25px Georgia';
        ctx.textAlign = 'center';
        ctx.fillText('?', 0, 9);
        return;
      }
      // Face centers in the native procedural art's coordinate system.
      // Non-humanoids are often drawn far to the right of their ground anchor.
      const framing = {
        thorn: [-23, 21, 0.79],
        crypt: [0, 32, 0.71],
        mire: [-29, 5, 0.68],
        archive: [0, 29, 0.72],
        ridge: [0, 25, 0.62],
        mine: [0, 28, 0.62],
        warlord: [0, 25, 0.64],
        abyss: [-24, 26, 0.7],
        cindermaw: [0, 14, 0.64],
        citadel: [0, 27, 0.65],
        'supply-vale': [0, 29, 0.84],
        'supply-march': [-25, 3, 0.76],
        'supply-highlands': [0, 23, 0.72],
        'supply-crown': [0, 11, 0.72],
        'frontier-overseer': [0, 24, 0.72],
        mireling: [-23, 4, 0.94],
        reedbeast: [0, 11, 0.87],
        wolf: [-18, 14, 0.98],
        mounted: [0, 31, 0.67],
        ashbeast: [0, 10, 0.88],
      };
      const [dx, dy, z] =
        framing[e.captainProfile || e.family || (e.mountedCrownRider ? 'mounted' : e.species)] ||
        (large ? [0, 18, 0.55] : [0, 24, 0.88]);
      ctx.translate(dx, dy);
      ctx.scale(z, z);
      visuals.draw(
        ctx,
        { ...e, motion: null, telegraph: null, aggro: false, hp: e.maxHp },
        { x: 0, y: 0 },
        game.regionIndex(),
      );
    }
    function close() {
      tip?.remove();
      active?.setAttribute('aria-expanded', 'false');
      active = tip = null;
    }
    const overlaps = (p, q) =>
      Math.abs(p.x - q.x) < (p.w + q.w) / 2 + 2 && Math.abs(p.y - q.y) < (p.h + q.h) / 2 + 2;
    function reveal(b, face) {
      const same = b === active;
      close();
      if (same) return;
      clearCard();
      active = b;
      b.setAttribute('aria-expanded', 'true');
      tip = add(layer, 'div', 'atlas-fact');
      tip.setAttribute('role', 'status');
      const [title, body] = details(face);
      add(tip, 'strong', '', title);
      add(tip, 'span', '', body);
      const w = tip.offsetWidth,
        h = tip.offsetHeight;
      const x = b.offsetLeft,
        y = b.offsetTop,
        W = layer.clientWidth,
        H = layer.clientHeight;
      const options = [
        [0, -h / 2 - 32],
        [0, h / 2 + 32],
        [w / 2 + 32, 0],
        [-w / 2 - 32, 0],
      ]
        .map(([dx, dy]) => ({
          x: Math.min(W - w / 2 - 3, Math.max(w / 2 + 3, x + dx)),
          y: y + dy,
          w,
          h,
        }))
        .filter((p) => p.y > h / 2 && p.y < H - h / 2 && !overlaps(p, { x, y, w: 40, h: 40 }));
      const score = (p) => occupied.reduce((s, q) => s + (overlaps(p, q) ? q.weight || 1 : 0), 0);
      const pos = options.sort((a, b) => score(a) - score(b))[0] || { x: W / 2, y: H / 2 };
      tip.style.left = pos.x + 'px';
      tip.style.top = pos.y + 'px';
      sync(b);
      b.focus({ preventScroll: true });
    }
    function layout(project, reserved, routeCost) {
      close();
      buttons.length = 0;
      layer.replaceChildren();
      occupied = reserved.map((p) => ({ ...p, weight: 10 }));
      const W = layer.clientWidth,
        H = layer.clientHeight;
      for (const pack of populations) {
        const paired = pack.faces.length > 1;
        const known = pack.faces.filter((f) => f.known);
        let caption;
        if (!phone && known.length) {
          caption = add(layer, 'div', 'atlas-species', name(known[0].e, true));
          const levels = known.flatMap((f) => f.level.split('–').map(Number));
          const lo = Math.min(...levels),
            hi = Math.max(...levels);
          add(caption, 'b', '', local('Lv. ', 'Nv. ') + lo + (hi > lo ? '–' + hi : ''));
        }
        const w = Math.max(paired ? 80 : 46, caption ? caption.offsetWidth + 4 : 0);
        const h = 46 + (caption ? 26 : 0);
        const center = project(pack);
        let pos, best = Infinity;
        // Honor towns, goals and player first. Search outward in rings; no per-frame work.
        for (let radius = 0; radius <= Math.max(W, H) && radius < best; radius += 12) {
          const count = radius ? Math.ceil((2 * Math.PI * radius) / 16) : 1;
          for (let i = 0; i < count; i++) {
            const angle = (2 * Math.PI * i) / count - Math.PI / 2;
            const x = Math.round(center.x + Math.cos(angle) * radius);
            const y = Math.round(center.y + Math.sin(angle) * radius);
            const p = { x, y, w, h };
            if (
              x < w / 2 + 22 ||
              x > W - w / 2 - 22 ||
              y < h / 2 + 22 ||
              y > H - h / 2 - 22 ||
              occupied.some((q) => overlaps(p, q))
            )
              continue;
            const cost = radius + routeCost(x,y,w-6,h-6)*4;
            if (cost < best) {
              best = cost;
              pos = p;
            }
          }
        }
        if (!pos) {
          caption?.remove();
          continue;
        }
        occupied.push(pos);
        const cy = pos.y - (caption ? 13 : 0);
        if (caption) {
          caption.style.left = pos.x + 'px';
          caption.style.top = cy + 23 + 'px';
        }
        for (const face of pack.faces) {
          const e = face.e,
            side = paired ? (e.ranged ? 1 : -1) : 0;
          const b = button(layer, 'atlas-face', '', () => reveal(b, face));
          buttons.push(b);
          b.style.left = pos.x + side * 18 + 'px';
          b.style.top = cy + 'px';
          b.setAttribute('aria-label', details(face).join(' · '));
          b.setAttribute('aria-expanded', 'false');
          const large = !!leader(e);
          b.classList.toggle('leader', large);
          b.classList.toggle('unknown', !face.known);
          portrait(b, face, large);
          if (!face.known) continue;
          const role = large ? (e.captainProfile ? 'captain' : 'crown') : (e.ranged ? 'ranged' : 'melee');
          atlasIcon(add, add(b, 'span', role), role);
        }
      }
    }
    return {
      layout,
      close,
      buttons,
      get active() {
        return active;
      },
    };
  }

  const api = { create, monsterAtlas, atlasIcon };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeMenus = api;
})(typeof window !== 'undefined' ? window : globalThis);
