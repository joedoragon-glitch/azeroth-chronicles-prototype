/* Browser shell. Saved campaign rules are independent of this UI. */
(function () {
  'use strict';
  const startup =
    typeof PrototypeStartupDiagnostics === 'undefined' ? null : PrototypeStartupDiagnostics.journal;
  const startupEvent = (stage, detail) => startup?.record(stage, detail);
  let nextStartupEntry = 'continue',
    startupObservedFailure = null;
  startupEvent('app-entered', typeof PrototypeBuild === 'undefined' ? {} : PrototypeBuild);
  const $ = (id) => document.getElementById(id),
    canvas = $('world');
  startupEvent('canvas-context-start');
  const ctx = canvas.getContext('2d');
  startupEvent('canvas-context-ready', { ready: !!ctx });
  const D = Campaign.data,
    manaEnabled = PrototypeRules.resourceMode.manaEnabled,
    preferDeveloper = /(?:^|[?&])developer=1(?:&|$)/.test(window.location?.search || ''),
    // Unlisted low-spec test route. A query link is not authentication.
    combatDiagnosticsEnabled = /(?:^|[?&])combatDiagnostics=1(?:&|$)/.test(
      window.location?.search || '',
    );
  // An explicit menu choice opts this session in without changing campaign startup.
  let developerEnabled = preferDeveloper;
  // Quiet fourth-class release. Register before profile/load/save validation,
  // New Game and Succession; v5 uses independent campaign slots.
  Campaign.enableRoguePlaytest();
  const optimizationKey = 'azeroth-optimization-mode-v1';
  const graphicsGuard =
    typeof AzerothRendererSwitchGuard === 'undefined' ? null : AzerothRendererSwitchGuard;
  const performanceBaselineKey = 'azeroth-pixi-settings-baseline-v1';
  function applyPerformanceBaseline(storage) {
    try {
      if (storage.getItem(performanceBaselineKey) === 'applied') return false;
      const defaults = [
        ['azeroth-screen-v1', 'auto'],
        ['azeroth-camera-v2', JSON.stringify({ desktop: 1.25, phone: 1.25 })],
        ['azeroth-fps-v1', 'auto'],
        ['azeroth-adaptive-frame-skip-v1', 'on'],
        ['azeroth-render-resolution-v1', 'auto'],
        [optimizationKey, 'auto'],
        ['azeroth-pixi-resolution-v1', 'auto'],
        ['azeroth-pixi-quality-v1', JSON.stringify({ preset: false, particles: true })],
      ];
      // Let startupChoice consume an interrupted trial with its original
      // preference. Changing it here would misclassify an unconfirmed trial
      // as a previously confirmed WebGL startup. A hold remains authoritative.
      if (graphicsGuard && storage.getItem(graphicsGuard.PENDING_KEY) !== 'pending')
        defaults.push([graphicsGuard.PREFERENCE_KEY, 'webgl2']);
      const changed = defaults.some(([key, value]) => {
        const saved = storage.getItem(key);
        return saved != null && saved !== value;
      });
      for (const [key, value] of defaults) storage.setItem(key, value);
      storage.setItem(performanceBaselineKey, 'applied');
      return changed;
    } catch (_) {
      // Incomplete writes stay unmarked and are retried on a later launch.
      return false;
    }
  }
  applyPerformanceBaseline(localStorage);
  let optimizationPreference = 'auto';
  try {
    const saved = localStorage.getItem(optimizationKey);
    if (['off', 'auto', 'on'].includes(saved)) optimizationPreference = saved;
  } catch (_) {}
  // Runtime state is distinct from the stored preference and never a save field.
  let optimizationMode = optimizationPreference === 'on';

  // Presentation-only community localization; campaign IDs and names never change.
  const languageKey = 'azeroth-display-language-v1';
  let language = 'en';
  let firstLanguageChoice = true;
  try {
    const savedLanguage = localStorage.getItem(languageKey);
    firstLanguageChoice = savedLanguage !== 'en' && savedLanguage !== 'es';
    language = savedLanguage === 'es' ? 'es' : 'en';
  } catch (_) {}
  document.documentElement.lang = language === 'es' ? 'es-419' : 'en';
  const spanishText = {
    "Holy Cleave": "Corte sagrado",
    "Shield Bash": "Golpe de escudo",
    "Grand Judgment": "Gran juicio",
    "Consecrated Wave": "Onda consagrada",
    "Vanguard Impact": "Impacto de vanguardia",
    "Oath Strike": "Golpe del juramento",
    "Last Bastion": "Último Bastión",
    "Frost Burst": "Estallido de escarcha",
    "Silence Field": "Campo de silencio",
    "Arcane Rupture": "Ruptura arcana",
    "Force Wave": "Ola de Fuerza",
    "Arcane Compression": "Compresión Arcana",
    "Arcane Chainstorm": "Tormenta de Cadenas",
    "Razor Current": "Corriente Cortante",
    "Abyssal Torrent": "Torrente Abisal",
    "Arcane Cataclysm": "Cataclismo Arcano",
    "Ding and Sting": "Campanada y picotazo",
    "Ding and Sting / Raise a Racket": "Campanada y picotazo / Alboroto",
    "Raise a Racket": "Alboroto",
    "Lead Feet": "Pies de plomo",
    "Can't Dance": "Así no se baila",
    "Beat Breaker": "A contratiempo",
    "Shut the Band Up": "Que se calle la banda",
    "Sour Note": "Nota falsa",
    "Rotten Chorus": "Coro desafinado",
    "Sticky Shuffle": "Baile pegajoso",
    "Briar Boogie": "Baile de espinas",
    "Stolen Beat": "Compás robado",
    "Time Out": "Tiempo fuera",
    "Wrong Foot": "A pie cambiado",
    "Panic Party": "Fiesta del pánico",
    "Bad Bell Day": "Mal día para las campanas",
    "Last Laugh": "La última risa",

    Surrendered: 'Se ha rendido',
    'The enemy is now neutral.': 'El enemigo ahora es neutral.',
    'Try recovery': 'Intentar recuperar',
    'Recovery options': 'Opciones de recuperación',
    'Choose a recoverable run to review. Nothing is replaced until you confirm.':
      'Elige una partida recuperable para revisarla. Nada se reemplaza hasta que confirmes.',
    'No usable local checkpoint was found. Import a backup, or export the original for investigation.':
      'No se encontró un punto de recuperación local utilizable. Importa una copia de seguridad o exporta el original para investigarlo.',
    'The main save is missing. Try a recovery checkpoint or import a backup.':
      'Falta la partida principal. Intenta recuperarla desde un punto guardado o importa una copia de seguridad.',
    'Review recovery': 'Revisar recuperación',
    'Recover this run': 'Recuperar esta partida',
    Checkpoint: 'Punto de recuperación',
    'Compatible saved run': 'Partida compatible',
    'Preserved original': 'Original conservado',
    'Legacy saved run': 'Partida antigua',
    Saved: 'Guardado',
    'Barracks capacity reached in this region.': 'Ya no puedes construir más cuarteles en esta región.',
    'Date unavailable': 'Fecha no disponible',
    Level: 'Nivel',
    'Saved run unavailable. Try recovery or import a backup.':
      'Partida guardada no disponible. Intenta recuperarla o importa una copia de seguridad.',
    'Restoring this run may lose progress made after this checkpoint. Your unreadable original will remain preserved.':
      'Recuperar esta partida puede perder avances posteriores a este punto. Se conservará el original que no se pudo abrir.',
    'Run recovered successfully.': 'Partida recuperada correctamente.',
    'Recovery failed. Your original save was kept. Export it before closing.':
      'La recuperación falló. Se conservó tu partida original. Expórtala antes de cerrar.',
    'Saved locally, but preference storage unavailable.':
      'Partida guardada. No se pudieron guardar las preferencias.',
    'Saved locally, but a recovery checkpoint could not be stored. Export a backup.':
      'Partida guardada localmente, pero no se pudo guardar un punto de recuperación. Exporta una copia de seguridad.',
    'Saved run could not be opened': 'No se pudo abrir la partida guardada',
    'Your original save is protected. Import a backup or export the original before starting a new run.':
      'Tu partida original está protegida. Importa una copia de seguridad o exporta el original antes de empezar una partida nueva.',
    'Export original save': 'Exportar partida original',
    'Saved game is protected': 'La partida guardada está protegida',
    'Open the game in an updated browser to continue safely. You can still export this run.':
      'Abre el juego en un navegador actualizado para continuar de forma segura. Aún puedes exportar esta partida.',
    'Another window may have newer progress. Close the other game window, then reload here to continue. Export this run first to keep its unsaved progress.':
      'Otra ventana puede tener avances más recientes. Cierra la otra ventana del juego y recarga esta para continuar. Exporta primero esta partida para conservar sus avances sin guardar.',
    'Reload this window': 'Recargar esta ventana',
    'Crystal Deposit': 'Yacimiento de Cristales',
    'Veyra’s private quarters': 'Aposentos privados de Veyra',
    'Purchased preserves': 'Conservas compradas',
    'Working signal station': 'Estación de señales en servicio',
    ...Campaign.rules.masonSpanish,
    'Lifebuilder’s carriage': 'Carruaje del Lifebuilder',
    'Lantern Shore Quest board': 'Tablón de misiones de Lantern Shore',
    'Lifebuilder uses High Polish.': 'El Lifebuilder usa Pulido a espejo.',
    'Scornfang memoranda': 'Memorandos de Scornfang',
    'Critically wounded companions are keeping their distance.':
      'Los compañeros con heridas críticas están manteniendo la distancia.',
    'Safe attacks and skills remain available; retreat comes first.':
      'Pueden usar ataques y habilidades seguros; retirarse tiene prioridad.',
    'Choose your language': 'Elige tu idioma',
    'Adventure menu': 'Menú de aventura',
    Settings: 'Ajustes',
    'Refresh performance details': 'Actualizar detalles de rendimiento',
    'Confirm clear capture': 'Confirmar borrado de la grabación',
    'Clear renderer capture?': '¿Borrar la grabación del motor gráfico?',
    'Clear effect capture?': '¿Borrar la grabación de efectos?',
    'Export first to keep a copy. This clears the optional capture, not your campaign.':
      'Exporta primero para guardar una copia. Esto borra la grabación opcional y conserva tu partida.',
    'Playtest tools': 'Herramientas de prueba',
    'Help and privacy': 'Ayuda y privacidad',
    'Optional profiling': 'Mediciones opcionales',
    'Download locally. Review before sharing.': 'Descarga local. Revisa antes de compartir.',
    'Last gameplay sample · game paused': 'Última muestra de juego · juego en pausa',
    'No gameplay sampled yet': 'Aún no hay muestras de juego',
    callbacks: 'ciclos',
    Build: 'Versión',
    Drawing: 'Dibujo',
    'draws/s': 'dibujos/s',
    target: 'objetivo',
    'Slow frames': 'Fotogramas lentos',
    'work p95': 'CPU p95',
    'gap p95': 'intervalo p95',
    'Retained slow-frame events': 'Eventos lentos guardados',
    Renderer: 'Motor gráfico',
    Navigation: 'Navegación',
    Effects: 'Efectos',
    Recording: 'Grabando',
    'Waiting for gameplay': 'En espera de juego',
    'Results available': 'Hay resultados',
    'Collect a report': 'Obtener un informe',
    'What the report includes': 'Qué incluye el informe',
    'Choose a profiler': 'Elegir una medición',
    'Local data and sharing': 'Datos locales y cómo compartirlos',
    'Read the numbers': 'Cómo leer las cifras',
    'Fallback · safety hold': 'Respaldo · pausa de seguridad',
    'Fallback · retry pending': 'Respaldo · reintento pendiente',
    'Fallback · trial interrupted': 'Respaldo · prueba interrumpida',
    'Fallback · Pixi startup failed': 'Respaldo · falló el inicio de Pixi',
    'Preparing Pixi': 'Preparando Pixi',
    'Pixi confirmation trial': 'Prueba de confirmación de Pixi',
    'Reproduce the problem, return to Playtest tools, and export. A report is useful with every optional profiler off.':
      'Reproduce el problema, vuelve a Herramientas de prueba y exporta. El informe sirve aunque todas las mediciones opcionales estén desactivadas.',
    'Build and game settings, renderer and recovery state, recent timings and startup history, browser and device details, audio and asset diagnostics, and in-game context such as hero, party, statistics and sampled locations. Available optional captures are included in the same file.':
      'Versión y ajustes, motor gráfico y recuperación, tiempos recientes e historial de inicio, datos del navegador y dispositivo, diagnósticos de audio y recursos, y contexto de juego como personaje, grupo, estadísticas y ubicaciones muestreadas. Las grabaciones disponibles se incluyen en el mismo archivo.',
    'Renderer records frame spikes and graphics activity. Navigation samples terrain checks, routes and companion movement. Developer Effects records painter calls. Each adds measurement work. Start the relevant profiler, play, then stop and export.':
      'Motor gráfico registra fotogramas lentos y actividad gráfica. Navegación mide comprobaciones del terreno, rutas y movimiento de compañeros. Efectos, en modo desarrollador, registra llamadas de dibujo. Cada medición añade trabajo. Inicia la que necesites, juega, detenla y exporta.',
    'Diagnostics stay on this device. Export downloads a JSON file and does not upload it. Some bounded history can survive a reload. Review browser and in-game details before sharing. Reset clears the current performance sample and slow-frame events. It does not delete downloads or all diagnostic history.':
      'Los diagnósticos se quedan en este dispositivo. Exportar descarga un archivo JSON sin subirlo. Parte del historial puede conservarse al recargar. Revisa los datos del navegador y del juego antes de compartirlo. Reiniciar borra la muestra actual de rendimiento y los eventos lentos. No borra descargas ni todo el historial.',
    'Drawing counts issued draws, not displayed FPS. P95 is the value at or below which about 95% of samples fell. Work is CPU time and gaps include browser scheduling. Some stages overlap.':
      'Dibujo cuenta las órdenes de dibujo emitidas, no los FPS mostrados. P95 es el valor que no superó cerca del 95 % de las muestras. CPU mide tiempo de trabajo y los intervalos incluyen las esperas del navegador. Algunas etapas se superponen.',

    'Challenge condition': 'Tipo de desafío',
    'Standard death and refuge recovery': 'Muerte normal y recuperación en refugio',
    'Succession challenge': 'Desafío de sucesión',
    Controls: 'Controles',
    'Combat conditions': 'Estados de combate',
    'Customize keyboard': 'Personalizar teclado',
    'Right-hand skills (WASD) · Default': 'Habilidades con mano derecha (WASD) · Predeterminado',
    'Classic · number keys': 'Clásico · teclas numéricas',
    'Left-hand skills (IJKL)': 'Habilidades con mano izquierda (IJKL)',
    'Apply keyboard preset': 'Aplicar distribución de teclado',
    'Apply preset': 'Aplicar distribución',
    'Keep current keys': 'Conservar teclas actuales',
    'Touch and mouse options': 'Opciones táctiles y de ratón',
    'Screen and performance': 'Pantalla y rendimiento',
    'Gather resources': 'Recolectar recursos',
    'The ferry crosses a sheltered coastal channel from Lantern Shore’s mangrove inlet to Stonecross’s western landing. The Ironroot dock connects directly to the hardwood forest and mint town.':
      'El ferry cruza un canal costero resguardado desde la ensenada de manglares de Lantern Shore hasta el embarcadero occidental de Stonecross. El muelle de Ironroot conecta directamente con el bosque caducifolio y el pueblo de la ceca.',
    'Hidden Highlands tribute': 'Tributo oculto de las Highlands',
    'Ask about the regional tribute and search facilities.':
      'Preguntar por el tributo regional y los medios para buscarlo.',
    'Crag Tyrant took precautions and hid the region’s Dark Lord Tribute among its stores. No one in town knows where he put it. This supply post can receive recovered cargo, but it has no facilities to organize a search. Use a completed Barracks to send workers to investigate the Highlands, and escort them to the sites.':
      'Crag Tyrant tomó precauciones y ocultó el tributo del Dark Lord de la región entre sus almacenes. Nadie en el pueblo sabe dónde lo puso. Este puesto de suministros puede recibir la carga recuperada, pero no tiene los medios para organizar una búsqueda. Usa un cuartel terminado para enviar trabajadores a investigar las Highlands y escóltalos hasta los lugares.',
    'Organize Highlands searches from a completed Barracks.':
      'Organiza las búsquedas en las Highlands desde un cuartel terminado.',
    'Investigate the stores with idle troops. Escort them to the site; tribute is revealed only after their search.':
      'Investiga los almacenes con tropas disponibles. Escóltalas hasta el lugar; el tributo solo se descubre tras su búsqueda.',

    'Resource expeditions': 'Expediciones de recursos',
    'Choose expedition companion': 'Elegir compañero de expedición',
    'No resource companion available': 'No hay compañeros recolectores disponibles',
    'No earlier regions': 'No hay regiones anteriores',
    'Expedition returned': 'Regresó la expedición',
    'Tribute delivered': 'Tributo entregado',
    'Locate & gather hidden Dark Lord Tribute':
      'Localizar y recolectar tributo oculto del Dark Lord',
    'Tribute collection and delivery. Visiting unloads all company cargo, including resting and fallen companions.':
      'Recolección y entrega de tributo. Al visitar, se descarga toda la carga de la compañía, incluidos los compañeros en reserva y caídos.',
    'All idle gatherers work one selected tribute site. Escort them along the waypoint; combat pauses work. Supplies unloads all company cargo. Hidden sources can be located here.':
      'Todos los recolectores disponibles trabajan en el tributo elegido. Escóltalos siguiendo la ruta; el combate pausa el trabajo. Suministros descarga toda la carga de la compañía. Aquí puedes localizar tributos ocultos.',
    'An idle gatherer is needed.': 'Necesitas un recolector disponible.',
    'An idle gatherer and an unexhausted tribute site are required.':
      'Necesitas un recolector disponible y un tributo sin agotar.',
    'This companion cannot gather resources.': 'Este compañero no puede recolectar recursos.',
    'Includes resting and fallen companions.': 'Incluye a los compañeros en reserva y caídos.',
    'Story guide': 'Guía de la historia',
    'All pending quests': 'Todas las misiones pendientes',
    'Completed quests': 'Misiones completadas',
    'No pending quests': 'No hay misiones pendientes',
    'No completed quests': 'No hay misiones completadas',
    'Clear waypoint': 'Quitar ruta',
    'Cancel navigation': 'Cancelar ruta',
    'Map of the current area. Select a place to navigate.':
      'Mapa de la zona actual. Selecciona un lugar para navegar.',
    'Tap a pending quest to track its next objective. The waypoint remains during combat. Rewards are delivered automatically.':
      'Toca una misión pendiente para seguir su próximo objetivo. La ruta permanece durante el combate. Las recompensas se entregan automáticamente.',
    'Rescued specialists': 'Especialistas rescatados',
    'Build in the field, outside dungeons': 'Construye en el campo, fuera de las mazmorras',
    'An idle active Soldier or Ranger is needed':
      'Se necesita un soldado o explorador activo sin tarea',
    'Choose tribute for idle companions to gather':
      'Elige el tributo que recogerán los compañeros sin tarea',
    'Sound settings': 'Ajustes de sonido',
    'Save and game management': 'Guardar y gestionar partidas',
    'Save run': 'Guardar partida',
    'Export save': 'Exportar partida',
    'Import save': 'Importar partida',
    'Request persistent storage': 'Solicitar almacenamiento persistente',
    'Download requested. Keep the JSON file outside browser site data.':
      'Se solicitó la descarga. Guarda el archivo JSON fuera de los datos del navegador.',
    'Export failed. No backup file was created.':
      'Falló la exportación. No se creó una copia de seguridad.',
    'Browser storage persistence granted. External backups are still necessary.':
      'Se concedió almacenamiento persistente. Aun así, necesitas copias externas.',
    'Persistent storage was not granted. Local saves still work; export backups.':
      'No se concedió almacenamiento persistente. El guardado local funciona; exporta copias.',
    'Persistent storage request unavailable. Export backups regularly.':
      'No se pudo solicitar almacenamiento persistente. Exporta copias con regularidad.',
    'Export playtest report': 'Exportar informe',
    'New Normal game': 'Nueva partida normal',
    'Load other mode run': 'Cargar partida de otro modo',
    'New Developer Mode run': 'Nueva partida de desarrollo',
    'New Combat Diagnostics run': 'Nueva partida de Diagnóstico de combate',
    'Load Combat Diagnostics run': 'Cargar partida de Diagnóstico de combate',
    'Combat Arena': 'Arena de combate',
    'Combat Arena · destinations': 'Arena de combate · destinos',
    'Arena Guide': 'Guía de la arena',
    'Free recovery': 'Recuperación gratis',
    'Level Trainer': 'Entrenador de niveles',
    'Install on phone': 'Instalar en el teléfono',
    'Install game': 'Instalar juego',
    'Check for game update': 'Buscar actualización',
    'Install available game update': 'Instalar actualización',
    'Update available': 'Actualización disponible',
    'Open game menu': 'Abrir menú del juego',
    'Checking for a game update…': 'Buscando una actualización…',
    'Downloading the game update… You can keep playing.':
      'Descargando la actualización… Puedes seguir jugando.',
    'Map and travel routes': 'Mapa y rutas de viaje',
    'Quest journal': 'Diario de misiones',
    'Story journal': 'Guía de la historia',
    Announcements: 'Anuncios',
    'Earned lore and recent announcements. Select an entry to read the full text.':
      'Historia descubierta y anuncios recientes. Selecciona uno para leer el texto completo.',
    'Full text: Menu · Announcements': 'Texto completo: Menú · Anuncios',
    'Local quests': 'Misiones de la región',
    'Inventory and support': 'Inventario y apoyo',
    Inventory: 'Inventario',
    'Skill journal': 'Diario de habilidades',
    Talents: 'Talentos',
    'Open Talents': 'Abrir talentos',
    'Lantern Shore is held by the night Wraiths. Clear them before departure, or wait for daylight.':
      'Los Wraiths nocturnos ocupan Lantern Shore. Derrótalos para partir o espera a que amanezca.',
    Training: 'Entrenamiento',
    Character: 'Personaje',
    'Optional · choose once': 'Opcional · se elige una vez',
    'Equipment, Ranger support and Preparation Tonics.':
      'Equipo, apoyo del Ranger y tónicos de preparación.',
    'A separate permanent name for your reign': 'Otro nombre permanente para tu reinado',
    Company: 'Compañía',
    Recruitment: 'Reclutamiento',
    'Local objectives': 'Objetivos locales',
    Party: 'Grupo',
    Map: 'Mapa',
    Back: 'Volver',
    Continue: 'Continuar',
    Confirm: 'Confirmar',
    Cancel: 'Cancelar',
    Close: 'Cerrar',
    Move: 'Mover',
    Target: 'Objetivo',
    Interact: 'Interactuar',
    Menu: 'Menú',
    'Recall squad': 'Reagrupar escuadra',
    Squad: 'Escuadra',
    Heal: 'Curar',
    Skills: 'Habilidades',
    'Skip for now': 'Ahora no',
    'Edit name': 'Editar nombre',
    'Decide later': 'Decidir después',
    'Keep this name?': '¿Conservar este nombre?',
    'Name your hero': 'Ponle nombre a tu personaje',
    'Choose your Dark Lord name': 'Elige tu nombre de Dark Lord',
    'Melee, healing and brief immunity': 'Combate cercano, curación e inmunidad breve',
    'Ranged magic, frost control and protective barriers':
      'Magia a distancia, hielo y barreras protectoras',
    'Ranged bow, healing and mobility': 'Arco a distancia, curación y movilidad',
    'The Crown · Credits': 'La Corona · Créditos',
    'Continue in the peaceful world': 'Seguir en el mundo en paz',
    'Export completed run': 'Exportar partida completada',
    ACTIVE: 'ACTIVA',
    Complete: 'Completada',
    'Resolved by peace': 'Resuelta por la paz',
    Tutorial: 'Tutorial',
    'Campaign complete': 'Campaña completada',
    'Awakening complete': 'Despertar completado',
    'Awakening · Final objective': 'Despertar · objetivo final',
    'Gathering route is blocked by terrain.': 'El terreno bloquea la ruta de recolección.',
    'Try another resource site or Recall the squad.':
      'Prueba otro recurso o reagrupa al escuadrón.',
    '“I return by choice. The soaked pages still need drying, and the damaged shelves need care.” Neri offers her usual tonics and training here.':
      '«Vuelvo porque quiero. Las páginas mojadas aún necesitan secarse, y las estanterías dañadas necesitan cuidados». Neri ofrece aquí sus tónicos y entrenamientos habituales.',
    'Return death recovery to refuge': 'Volver al refugio al morir',
    'Set death recovery point': 'Establecer punto de reaparición',
    'Enter dungeon': 'Entrar en la mazmorra',
    'Enter Treasury': 'Entrar en el Tesoro',
    'Go inside': 'Entrar',
    'Treasuries are guarded supply stores. Clear the guards before collecting the caches.':
      'Los Tesoros son almacenes protegidos. Derrota a los guardias antes de recoger los suministros.',
    "Thornfang's Homestead": 'Hogar de Thornfang',
    'Build Barracks & set recovery': 'Construir cuartel y fijar reaparición',
    'Finish Barracks & set recovery': 'Terminar cuartel y fijar reaparición',
    'Use nearby Barracks & set recovery': 'Usar cuartel cercano y fijar reaparición',
    'Leaving resets an unfinished encounter. Defeated leaders keep their normal return time; earned progress stays saved.':
      'Al salir se reinicia un encuentro no terminado. Los líderes derrotados conservan su tiempo normal de regreso; tu progreso ganado se conserva.',
    'Enter, or prepare your recovery camp outside.':
      'Entra o prepara tu campamento de recuperación fuera.',
    'Reuse this camp for recovery and companion services.':
      'Usa este campamento para recuperarte y atender a tus compañeros.',
    'Visit the dungeon entrance to prepare a camp.':
      'Acércate a la entrada de la mazmorra para preparar un campamento.',
    'Succession uses successors instead of recovery points.':
      'Sucesión usa sucesores en lugar de puntos de reaparición.',
    'End nearby combat before preparing your camp.':
      'Termina el combate cercano antes de preparar tu campamento.',
    'An idle active Soldier or Ranger is needed to build. Recall workers or recover a fallen companion first.':
      'Necesitas un Soldado o Ranger activo y libre para construir. Reagrupa a los trabajadores o recupera a un compañero caído primero.',
    'Your companion is building outside the dungeon. Stay outside until construction finishes; this camp will then become your recovery point.':
      'Tu compañero construye fuera de la mazmorra. Quédate fuera hasta que termine; entonces este campamento será tu punto de reaparición.',
    'Recover here within this region. Entering another region switches to its refuge.':
      'Reaparece aquí dentro de esta región. Al entrar en otra región, usarás su refugio.',
    'Rest here · Complete the journey': 'Descansar aquí · completar el viaje',
    'Recruitment — Expedition 2 required': 'Reclutamiento: requiere Expedición 2',
    'Town recruitment limit reached': 'Se alcanzó el límite de reclutas',
    'Further recruiting requires a barracks.': 'Para reclutar más necesitas un cuartel.',
    'Rescue Mira and train Expedition to Rank 2': 'Rescata a Mira y mejora Expedición al rango 2',
    'Power Training': 'Entrenamiento de poder',
    'Mana Training': 'Entrenamiento de maná',
    'Cooldown Training': 'Entrenamiento de recuperación',
    'Health Training': 'Entrenamiento de salud',
    'Movement Training': 'Entrenamiento de movimiento',
    Rank: 'rango',
    FREE: 'GRATIS',
    crowns: 'coronas',
    LEVEL: 'NIVEL',
    'Backups, reports and run management.': 'Copias de seguridad, informes y gestión de partidas.',
    'Tap / charged effects and cooldowns': 'Efectos normales y cargados; tiempos de recuperación',
    'Charged skill interrupted by damage.': 'El daño interrumpió la habilidad cargada.',
    'Charged skill interrupted.': 'Habilidad cargada interrumpida.',
    'Ranger Heal queued for the hero.': 'Curación del Ranger en cola para tu personaje.',
    'Heal queued for the hero.': 'Curación en cola para tu personaje.',
    'No active companion can use Heal.': 'Ningún compañero activo puede usar Curar.',
    'Healer cannot use Heal while silenced.':
      'El sanador no puede usar Curar mientras esté silenciado.',
    'Already up to date.': 'Ya tienes la versión más reciente.',
    'Update unavailable. Your saved run is safe.':
      'No se pudo actualizar. Tu partida está a salvo.',
    'Game installed. Open it from your home screen.':
      'Juego instalado. Ábrelo desde la pantalla de inicio.',
    'Rescue specialists, rebuild your strength and continue the campaign. Map: Z.':
      'Rescata especialistas, recupera fuerzas y continúa la campaña. Mapa: Z.',
    'PEACE · Journey complete. Explore the creatures’ new homes.':
      'PAZ · Viaje completado. Explora los nuevos hogares de las criaturas.',
    'PEACE · Rest at a refuge, preparation fountain or completed Barracks.':
      'PAZ · Descansa en un refugio, una fuente de preparación o un cuartel terminado.',
    'DARK CROWN · Claim the Throne · Fortress courtyard, near (3250, 3090) · Map: Z':
      'DARK CROWN · Reclama el trono en el patio de la fortaleza, cerca de (3250, 3090) · Mapa: Z',
    'Find and defeat the TRUE Dark Lord': 'Encuentra y derrota al TRUE Dark Lord',
    'Specialists rescued · Defeat the Dark Lord': 'Especialistas rescatados · Derrota al Dark Lord',
    'Dungeon exit': 'Salida de la mazmorra',
    'Regional transport': 'Transporte regional',
    'Mira · ask the Western road observer': 'Mira · pregunta al observador del camino occidental',
    'Western road observer': 'Observador del camino occidental',
    'Follow this lead': 'Seguir esta pista',
    'Scout tracks / Western road observer':
      'Huellas del explorador / observador del camino occidental',
    'Mira is free. Find her teaching in Millhaven.':
      'Mira está libre. Búscala enseñando en Millhaven.',
    'temporary den': 'guarida temporal',
    'Forest Crypt perimeter': 'Perímetro de la Cripta del Bosque',
    'Southern crossing, west bank': 'Paso del sur, orilla occidental',
    'Southern crossing, east bank': 'Paso del sur, orilla oriental',
    'Scout tracks': 'Huellas del explorador',
    'Northern freight crossing, west bank': 'Paso comercial del norte, orilla occidental',
    'Northern freight crossing, east bank': 'Paso comercial del norte, orilla oriental',
    'Goblin perimeter': 'Perímetro goblin',
    'Skeleton watch perimeter': 'Perímetro del puesto de vigilancia esqueleto',
    'I haven’t seen Thornfang on the trail lately. Check back and I’ll tell you when he’s out on patrol.':
      'Hace tiempo que no veo a Thornfang por el sendero. Vuelve y te diré cuando salga de patrulla.',
    'Thornfang’s patrol is heading toward': 'La patrulla de Thornfang se dirige hacia',
    'Last word puts Thornfang near': 'Según lo último que me contaron, Thornfang anda cerca de',
    'He used to scout for the Crown. Now he takes Mira along to inspect security at the Dark Lord’s winter estate. He pays her, then tells her she can’t leave. Some employer. If you catch up with him, get her out of there.':
      'Antes era explorador de la Corona. Ahora se lleva a Mira para inspeccionar la seguridad de la residencia invernal del Dark Lord. Le paga y luego le dice que no puede irse. Vaya patrón. Si lo alcanzas, saca a Mira de allí.',
    'Thornfang once served as a Crown wilderness scout. He takes Mira from his temporary southern den through the southern footbridge, the Forest Crypt perimeter, Skeleton watch, the northern freight crossing and Goblin territory. They avoid Millhaven. Mira performs paid but compulsory inspections. When the winter estate is finished and its inhabitants can keep it secure, he intends to return to his distant home.':
      'Thornfang fue explorador de los territorios salvajes de la Corona. Lleva a Mira desde su guarida temporal del sur por el puente peatonal meridional, el perímetro de la Cripta del Bosque, la vigilancia esqueleto, el paso comercial del norte y el territorio goblin. Evitan Millhaven. Mira realiza inspecciones obligatorias aunque recibe un salario. Cuando termine la finca de invierno y sus habitantes puedan protegerla, Thornfang piensa volver a su lejano hogar.',
    'Fresh pawprints mark this nearby path. Follow their direction.':
      'Hay huellas frescas en este camino cercano. Sigue su dirección.',
    'Complete · field base established': 'Completada · base de campo construida',
    'Complete · reward delivered': 'Completada · recompensa entregada',
    'Construction in progress · keep one companion assigned until complete':
      'Construcción en curso · deja un compañero asignado hasta terminar',
    'shore observed': 'costa observada',
    'observe Lantern Shore after dark': 'observa Lantern Shore de noche',
    'Establish Basic Barracks': 'Establecer cuartel básico',
    'TRUE defeated': 'TRUE derrotado',
    'TRUE awakened — return and challenge it': 'TRUE despertó: regresa para enfrentarlo',
    'Normal boss still alive — defeat it to awaken TRUE':
      'El jefe normal sigue vivo: derrótalo para despertar TRUE',
    'Use 1–24 letters, numbers, spaces, apostrophes, periods or hyphens.':
      'Usa de 1 a 24 letras, números, espacios, apóstrofos, puntos o guiones.',
    'The Dark Lord rules the land. To keep heroes from becoming strong enough to challenge him, his forces have captured the specialists who teach skills, forge equipment and prepare adventurers. Free them, rebuild your strength and confront his rule.\n\nSuccession is optional. Each fallen class is lost for this run; after three class deaths the run ends.':
      'El Dark Lord gobierna estas tierras y mantiene cautivos a los especialistas que enseñan habilidades, forjan equipo y preparan aventureros. Rescátalos, recupera fuerzas y desafía su dominio.\n\nSucesión es opcional: cada clase que cae se pierde durante esta partida. Si mueren las tres, la partida termina.',
    'The Dark Lord rules the land. To keep heroes from becoming strong enough to challenge him, his forces have captured the specialists who teach skills, forge equipment and prepare adventurers. Free them, rebuild your strength and confront his rule.\n\nSuccession is optional. Each fallen class is lost for this run; after four class deaths the run ends.':
      'El Dark Lord gobierna estas tierras y mantiene cautivos a los especialistas que enseñan habilidades, forjan equipo y preparan aventureros. Rescátalos, recupera fuerzas y desafía su dominio.\n\nSucesión es opcional: cada clase que cae se pierde durante esta partida. Si mueren las cuatro, la partida termina.',
    'All three classes have fallen. This run is over. Its progress remains available for export; continuing it is disabled.':
      'Las tres clases han caído. Esta partida terminó. Puedes exportar su progreso, pero no continuarla.',
    'All four classes have fallen. This run is over. Its progress remains available for export; continuing it is disabled.':
      'Las cuatro clases han caído. Esta partida terminó. Puedes exportar su progreso, pero no continuarla.',
    'Choose the hero who will begin the resistance. You start with one skill; rescuing the captured specialists unlocks the training and equipment needed to face the Dark Lord.':
      'Elige al personaje que iniciará la resistencia. Comienzas con una habilidad; rescatar especialistas desbloquea el entrenamiento y equipo necesarios para enfrentar al Dark Lord.',
  };
  const questTranslations = [
    [
      'A Teacher Taken',
      'Una maestra cautiva',
      'Defeat Thornfang; free Mira',
      'Derrota a Thornfang y rescata a Mira.',
    ],
    [
      'Roads Under Threat',
      'Caminos bajo amenaza',
      'Defeat 5 outdoor enemies in Greenwood Vale',
      'Derrota a 5 enemigos al aire libre en Greenwood Vale.',
    ],
    [
      'First in Line',
      'Los primeros de la cola',
      "Recover 2 caches from Scornfang's Treasury",
      'Recupera 2 escondites del tesoro de Scornfang.',
    ],
    [
      'An Unfinished Retreat',
      'Un retiro inconcluso',
      'Defeat Lifebinder; free Borin',
      'Derrota a Lifebinder y rescata a Borin.',
    ],
    [
      'Keeping Trade Open',
      'Mantener el comercio abierto',
      'Visit Mill bridge and wagon stand',
      'Visita el puente del molino y la parada del carromato.',
    ],
    [
      'Who Owns the Woods?',
      '¿De quién son estos bosques?',
      'Discover any 3 Greenwood Vale sites',
      'Descubre 3 lugares de Greenwood Vale.',
    ],
    [
      'The Island Prisoner',
      'La prisionera de la isla',
      'Defeat Mirejaw; free Sela',
      'Derrota a Mirejaw y rescata a Sela.',
    ],
    [
      'Unsafe Crossings',
      'Cruces peligrosos',
      'Defeat 6 Reed Beasts outdoors in the Flooded Marches.',
      'Derrota a 6 Reed Beasts al aire libre en las Marismas.',
    ],
    [
      'Records at Risk',
      'Registros en peligro',
      'Defeat Drowned Keeper; free Neri',
      'Derrota a Drowned Keeper y rescata a Neri.',
    ],
    [
      'Hidden Provisions',
      'Provisiones ocultas',
      "Recover 3 caches from Mirejaw's Treasury",
      'Recupera 3 escondites del tesoro de Mirejaw.',
    ],
    [
      'Shadows After Sundown',
      'Sombras después del anochecer',
      'Visit Lantern Shore at night; defeat 2 wraiths',
      'Visita Lantern Shore de noche y derrota a 2 wraiths.',
    ],
    [
      'Beyond the Main Road',
      'Más allá del camino principal',
      'Discover any 3 Flooded Marches sites',
      'Descubre 3 lugares de Flooded Marches.',
    ],
    [
      "The Tyrant's Grip",
      'El dominio del tirano',
      'Defeat Ridge Tyrant; free Orin',
      'Derrota a Ridge Tyrant y rescata a Orin.',
    ],
    [
      'Ore Workers at Risk',
      'Mineros en peligro',
      'Defeat 7 outdoor enemies in Ironroot Highlands',
      'Derrota a 7 enemigos al aire libre en Ironroot Highlands.',
    ],
    [
      'An Unwilling Hand',
      'Una mano obligada',
      'Defeat Stone Colossus; free Dara',
      'Derrota a Stone Colossus y rescata a Dara.',
    ],
    [
      "The Master's Reserve",
      'La reserva del amo',
      "Recover 3 caches from Ridge Tyrant's Treasury",
      'Recupera 3 escondites del tesoro de Ridge Tyrant.',
    ],
    [
      'Whose Mountain?',
      '¿De quién es esta montaña?',
      'Discover any 3 Ironroot Highlands sites',
      'Descubre 3 lugares de Ironroot Highlands.',
    ],
    [
      'Follow the Crowns',
      'Sigue las coronas',
      'Visit Stonecross ore vein and caravan stand',
      'Visita la veta de mineral de Stonecross y la parada de caravanas.',
    ],
    [
      'Captive at the Front',
      'Cautiva en el frente',
      'Defeat Ashen Warlord; free Lyss',
      'Derrota a Ashen Warlord y rescata a Lyss.',
    ],
    [
      'An Army Needs Supplies',
      'Un ejército necesita suministros',
      'Visit convoy, guarded ravine bridge and checkpoint',
      'Visita el convoy, el puente del barranco vigilado y el puesto de control.',
    ],
    [
      'Wings of War',
      'Alas de guerra',
      'Defeat Abyss Dragon; free Eren',
      'Derrota a Abyss Dragon y rescata a Eren.',
    ],
    [
      'Roads Still Contested',
      'Caminos todavía disputados',
      'Defeat 8 outdoor enemies in Ashen Frontier',
      'Derrota a 8 enemigos al aire libre en Ashen Frontier.',
    ],
    [
      'Rebuilding Under Guard',
      'Reconstrucción bajo vigilancia',
      'Discover any 3 Ashen Frontier sites',
      'Descubre 3 lugares de Ashen Frontier.',
    ],
    [
      'A Different Kind of Flight',
      'Otra clase de vuelo',
      'Visit the passenger landing across the southern bridge',
      'Visita el embarcadero de pasajeros al otro lado del puente sur.',
    ],
    [
      'The Last Lesson',
      'La última lección',
      'Defeat Ash Sentinel; free Tovan',
      'Derrota a Ash Sentinel y rescata a Tovan.',
    ],
    [
      'Hostile Ground',
      'Terreno hostil',
      'Defeat 8 outdoor enemies in Dark Crown',
      'Derrota a 8 enemigos al aire libre en Dark Crown.',
    ],
    [
      'A Smith in Chains',
      'Una herrera encadenada',
      'Defeat Cindermaw; free Vera',
      'Derrota a Cindermaw y rescata a Vera.',
    ],
    [
      "Dreadmaw's Duty",
      'El deber de Dreadmaw',
      "Recover 3 caches from Cindermaw's Treasury",
      'Recupera 3 escondites del tesoro de Cindermaw.',
    ],
    [
      'The Machinery of Rule',
      'La maquinaria del poder',
      'Discover any 3 Dark Crown sites',
      'Descubre 3 lugares de Dark Crown.',
    ],
    [
      'Ready for the Dark Lord',
      'Rumbo al Dark Lord',
      'Free Tovan and Vera; reach fortress gate',
      'Rescata a Tovan y Vera, y llega a la puerta de la fortaleza.',
    ],
  ];
  for (const [
    englishTitle,
    spanishTitle,
    englishObjective,
    spanishObjective,
  ] of questTranslations) {
    spanishText[englishTitle] = spanishTitle;
    spanishText[englishObjective] = spanishObjective;
  }
  for (const card of Object.values(Campaign.rules.questCards)) {
    spanishText[card.title[0]] = card.title[1];
    spanishText[card.goal[0]] = card.goal[1];
  }
  const milestoneText = Campaign.rules.questFollowups.milestone;
  spanishText[milestoneText[0]] = milestoneText[1];
  for (const pair of Object.values(Campaign.rules.estateLabels)) spanishText[pair[0]] = pair[1];
  Object.assign(spanishText, {
    'Reedport fish and paper for the Keeper’s Archive travel along this Crown-maintained causeway.': 'Por esta calzada que mantiene la Corona pasan el pescado de Reedport y el papel para el Archivo del Guardián.',
    'Goblin roadside camp': 'Campamento goblin',
    'Merchant wagon to Flooded Marches': 'Carreta de mercaderes a Flooded Marches',
    'Mill bridge': 'Puente del molino',
    'Mill pond': 'Estanque del molino',
    'Orchard expansion': 'Ampliación del huerto',
    'Organize searches from a completed Barracks.': 'Organiza las búsquedas desde un cuartel terminado.',
    "Thornfang's Homestead": 'Casa de Thornfang',
    'explore naturally': 'explora a tu ritmo',
  });
  spanishText['A Place to Recover'] = 'Un lugar para recuperarse';
  Object.assign(spanishText, {
    'Your First Company': 'Tu primera compañía',
    'Quest board': 'Tablón de misiones',
    'Main Story': 'Historia principal',
    'Track quest': 'Seguir misión',
    'The specialist is free.': 'El rescate se ha completado.',
    'The Dark Lord’s forces are holding the people who teach adventurers and forge their equipment. Start by rescuing Greenwood’s two specialists. Mira can teach you a second skill, and Borin can improve your weapons.':
      'Las fuerzas del Dark Lord retienen a quienes entrenan a los aventureros y forjan su equipo. Empieza por rescatar a los dos especialistas de Greenwood. Mira puede enseñarte una segunda habilidad y Borin puede mejorar tus armas.',
    'Side Quests': 'Misiones secundarias',
    'All side quests': 'Todas las misiones secundarias',
    'Story objectives': 'Objetivos de la historia',
    'Choose an objective to track it. Optional board tasks are in Side Quests.':
      'Elige un objetivo para seguirlo. Las tareas opcionales del tablón están en Misiones secundarias.',
    'Optional tasks, exploration and extra rewards.':
      'Tareas opcionales, exploración y recompensas adicionales.',
    'Meet the Captain, try Recall squad, then build your first Basic Barracks.':
      'Habla con el capitán, prueba Reagrupar y establece tu primer cuartel básico.',
    'Meet the town Captain to find out what is happening in Greenwood.':
      'Habla con el capitán para averiguar qué está pasando en Greenwood.',
    'Use the first skill on the lower bar against a monster.':
      'Usa la primera habilidad de la barra inferior contra un monstruo.',
    'Use the first skill on the upper bar against a monster.':
      'Usa la primera habilidad de la barra superior contra un monstruo.',
    'You have used both attacks. Return to the Captain in Millhaven.':
      'Ya usaste ambos ataques. Vuelve a ver al capitán en Millhaven.',
    'Return to the Captain in Millhaven for camp supplies.':
      'Vuelve a ver al capitán en Millhaven para buscar el equipo de campaña.',
    'Use a normal attack outside town.':
      'Usa el ataque normal fuera del pueblo.',
    'Use a charged attack outside town.':
      'Usa el ataque cargado fuera del pueblo.',
    'Return to the Captain.': 'Regresa a ver al capitán.',
    'Use Recall to bring your companions back. They defend you for five seconds. Use Recall again to end the order early.':
      'Pulsa Reagrupar para llamar a tus compañeros. Te defenderán durante cinco segundos. Si quieres cancelar la orden antes, vuelve a pulsar Reagrupar.',
    'Try Recall squad to bring your companions back to you.':
      'Prueba Reagrupar para que tus compañeros regresen contigo.',
    'Meet your company': 'Conoce a tu compañía',
    'Companion basics': 'Lo básico de tus compañeros',
    'Practice Recall squad': 'Probar Reagrupar',
    'Open recruitment': 'Abrir reclutamiento',
    'Roles and Recall.': 'Funciones y Reagrupar.',
    'Your Soldier and Ranger follow and fight automatically. Use Recall squad to regroup. Town hiring supports the first 3 companions; Expedition Rank 2 unlocks recruitment.':
      'Tu Soldado y tu Ranger te siguen y luchan automáticamente. Usa Reagrupar para reunirlos. El pueblo admite los primeros 3 compañeros; Expedición 2 desbloquea el reclutamiento.',
    'QUEUED · No crowns spent. Tap again to cancel, or choose another companion.':
      'EN COLA · No has gastado coronas. Toca de nuevo para cancelar o elige otro compañero.',
    'Not enough crowns. Tap to queue this recruit; payment and arrival happen only when every condition is met.':
      'No tienes suficientes coronas. Toca para dejar el recluta en cola; se pagará y llegará solo cuando se cumplan todos los requisitos.',
    'Town can employ only the first 3 companions.':
      'El pueblo solo puede contratar a los primeros 3 compañeros.',
    'Joins after training; a full active group sends the recruit to reserve.':
      'Se incorpora tras el entrenamiento; si el grupo está lleno, queda en reserva.',
    'Joins automatically when every condition is met; full group means reserve.':
      'Se incorpora automáticamente cuando se cumplen todos los requisitos; si el grupo está lleno, queda en reserva.',
    'Cancel queued recruitment': 'Cancelar reclutamiento en cola',
    'Queued recruitment cancelled. No crowns were spent.':
      'Reclutamiento en cola cancelado. No has gastado coronas.',
    'Joined your active group.': 'Se incorporó al grupo activo.',
    'Active group full. Resting in reserve.': 'El grupo activo está lleno. Descansa en reserva.',
    'Soldier recruited': 'Soldado reclutado',
    'Ranger recruited': 'Ranger reclutado',
    'Soldier recruitment queued. Tap the same choice to cancel.':
      'Soldado en cola de reclutamiento. Toca la misma opción para cancelar.',
    'Ranger recruitment queued. Tap the same choice to cancel.':
      'Ranger en cola de reclutamiento. Toca la misma opción para cancelar.',
    'Soldier: close combat.\nRanger: ranged attacks + healing.\nThey follow and fight automatically.\n\nRecall brings them back to you.':
      'Soldado: combate cercano.\nRanger: ataques a distancia + curación.\nTe siguen y luchan automáticamente.\n\nReagrupar los trae de vuelta.',
    'Recalled!\nOrders cancelled. Companions stay close and defend without chasing for up to five seconds.\nPress Recall again to cancel early; the button shows when it is active.\n\nNext: your first Barracks.':
      '¡Reagrupados!\nÓrdenes canceladas. Tus compañeros se mantienen cerca y se defienden sin perseguir durante un máximo de cinco segundos.\nPulsa Reagrupar otra vez para cancelar antes; el botón muestra cuándo está activo.\n\nDespués: tu primer cuartel.',
    'Recruit companions or restore your company.\nShort on crowns? Tap an available service to queue it.':
      'Recluta compañeros o recupera tu compañía.\n¿Te faltan coronas? Toca un servicio disponible para dejarlo en cola.',
    'Recruit companions, treat party wounds for 30 crowns, or recover the fallen.\nShort on crowns? Tap an available service to queue it.':
      'Recluta compañeros, cura las heridas del grupo por 30 coronas o recupera a los caídos.\n¿Te faltan coronas? Toca un servicio disponible para dejarlo en cola.',
    'Recruit at a Barracks': 'Recluta en un cuartel',
    'Town limit: 3 companions, reserves included.':
      'Límite del pueblo: 3 compañeros, incluidas las reservas.',
    'No fallen companions.': 'No hay compañeros caídos.',
    'No wounded companions.': 'No hay compañeros heridos.',
    'Queued · tap to cancel. No crowns spent.': 'En cola · toca para cancelar. Sin gastar coronas.',
    'Short on crowns? Tap to queue.': '¿Te faltan coronas? Toca para dejarlo en cola.',
    'Full health for living companions.': 'Salud completa para los compañeros vivos.',
    'Full health for party.': 'Salud completa para el grupo.',
    'No wounds to treat.': 'No hay heridas que curar.',
    Hero: 'Personaje',
    'Treat wounds': 'Curar heridas',
    'Treat wounds heals the hero and living companions for 30 crowns. Fallen companions need separate recovery. Short on crowns? Tap to queue.':
      'Curar heridas restaura la salud de tu personaje y los compañeros vivos por 30 coronas. Los caídos necesitan recuperación aparte. ¿Te faltan coronas? Toca para dejarlo en cola.',
    'Treat party wounds or recover fallen companions.':
      'Cura las heridas del grupo o recupera compañeros caídos.',
    'Your field base. Recovery → Treat wounds heals your party for 30 crowns.':
      'Tu base de campo. Recuperación → Curar heridas restaura al grupo por 30 coronas.',
    'Party wounds treated. Fallen companions still require recovery.':
      'Las heridas del grupo han sido curadas. Los compañeros caídos necesitan recuperación aparte.',
    'Wounds treated': 'Heridas curadas',
    'Hero and wounded living companions restored to full health.':
      'Tu personaje y los compañeros vivos heridos recuperaron toda su salud.',
    'No requested party member is still wounded.':
      'Ningún miembro del grupo solicitado sigue herido.',
    'Rogue · Free slots when Charmed allies fall':
      'Pícara · Liberar espacios al caer compañeros encantados',
    'Rogue · Keep fallen Charmed allies in party slots':
      'Pícara · Conservar espacios para compañeros encantados caídos',
    'Rogue · Free slots when Charmed allies fall · SELECTED':
      'Pícara · Liberar espacios al caer compañeros encantados · SELECCIONADO',
    'Rogue · Keep fallen Charmed allies in party slots · SELECTED':
      'Pícara · Conservar espacios para compañeros encantados caídos · SELECCIONADO',
    'Default: fallen Charmed allies go to reserve. You can still recover them for 40 crowns; their field slot is free for a new Charm.':
      'Predeterminado: los encantados caídos pasan a reserva. Puedes recuperarlos por 40 coronas; su espacio queda libre para otro encantamiento.',
    'Fallen Charmed allies keep their occupied slot like other classes until recovered or manually rested. New Charms cannot take that slot.':
      'Los encantados caídos conservan su espacio como en las demás clases hasta recuperarlos o pasarlos manualmente a reserva. Otros encantamientos no pueden usarlo.',
    'Rogue only: Choose how FUTURE fallen Charmed allies occupy party slots. The default frees the slot by moving the fallen ally to reserve. Keeping the slot instead lets you recover that same ally into your active group later. Both modes preserve ownership and require paid recovery. Switching modes never moves existing fallen companions.':
      'Solo Pícara: elige qué ocurre con los espacios de los compañeros encantados que caigan EN EL FUTURO. De forma predeterminada pasan a reserva y liberan su espacio. Si lo conservas, podrás recuperar al mismo compañero dentro del grupo activo. Ambas opciones mantienen la propiedad y requieren pagar la recuperación. Cambiar de opción no mueve a los compañeros que ya hayan caído.',
    'Fallen Charmed allies will move to reserve, freeing their party slots.':
      'Los encantados caídos pasarán a reserva y liberarán su espacio del grupo.',
    'Fallen Charmed allies will keep their party slots until recovered or rested.':
      'Los encantados caídos conservarán su espacio hasta recuperarlos o pasarlos a reserva.',
    'Rogues do not hire Soldiers or Rangers. Charm eligible monsters in battle. The Captain can treat party wounds for 30 crowns or recover fallen companions.':
      'Las Pícaras no contratan Soldados ni Rangers. Encantan monstruos elegibles en combate. El capitán puede curar al grupo por 30 coronas o recuperar compañeros caídos.',
    'Safe conditions required.': 'Requiere condiciones seguras.',
    'Joins your group; full groups send recruits to reserve.':
      'Se une al grupo; si está lleno, queda en reserva.',
    "Let's go": 'Vamos',
    "COMPANIONS · Recall practiced. Continue the Captain's briefing.":
      'COMPAÑEROS · Reagrupar practicado. Continúa la explicación del capitán.',
    "Continue the Captain's briefing for the next step.":
      'Continúa la explicación del capitán para el siguiente paso.',
    'FIELD BASE · Construction in progress. Keep your builder assigned.':
      'BASE DE CAMPO · Construcción en curso. Mantén al constructor asignado.',
    'Open ground off the road. One companion builds it.':
      'Terreno abierto fuera del camino. Un compañero lo construye.',
    'Open ground off the road. One companion builds it.':
      'Terreno abierto fuera del camino. Un compañero lo construye.',
    'Find clear, safe ground off the road for your first Basic Barracks.':
      'Busca terreno despejado y seguro fuera del camino para tu primer cuartel básico.',
    'Millhaven road bend': 'Curva del camino de Millhaven',
    'Cross the creek and stop at the bend before the stone bridge.':
      'Cruza el arroyo y detente en la curva, antes del puente de piedra.',
    'Return to Millhaven in Greenwood Vale.': 'Vuelve a Millhaven, en Greenwood Vale.',
    'Use the Captain’s camp gear for your first Barracks.': 'Usa el equipo del capitán para tu primer cuartel.',
    'Open your hero panel and choose Establish Basic Barracks.':
      'Abre el panel de tu personaje y elige Establecer cuartel básico.',
    'One point raises a discipline by one rank. Open your hero panel → Talents.':
      'Un punto sube una disciplina un rango. Abre el panel de tu personaje → Talentos.',
    'Try Recall now': 'Prueba Reagrupar ahora',
    'Try it now': 'Pruébalo ahora',
  });
  // v0.9.2 owner-authorized tutorial chain: authored bilingual UI.
  Object.assign(spanishText, {
    'The Cellar Codex': 'El códice de las bodegas',
    'Recover Dark Lord Tribute': 'Recuperar el tributo del Señor Oscuro',
    'Find The Cellar Codex on the Quest Board in Millhaven.':
      'Busca El códice de las bodegas en el tablón de misiones de Millhaven.',
    'Monsters grow stronger at night.': 'De noche, los monstruos son más fuertes.',
    'Open The Cellar Codex and choose Show on map.': 'Abre El códice de las bodegas y elige Ver en el mapa.',
    'Visit your new Barracks.': 'Visita tu nuevo cuartel.',
    'Choose Track quest to see the route to the Cellars. Follow it on foot.':
      'Pulsa Seguir misión para ver la ruta a las bodegas. Síguela a pie.',
    'Open your map and find Old Orchard Cellars.':
      'Abre el mapa y busca las Antiguas bodegas del huerto.',
    'Select a destination on the map and choose Navigate.':
      'Elige un destino en el mapa y pulsa Ir.',
    'Explore Old Orchard Cellars and study The Art of Misdirection.':
      'Explora las Antiguas bodegas del huerto y estudia El arte del engaño.',
    'Barracks → Operations → Gather resources: dispatch idle companions.':
      'Cuartel → Operaciones → Recoger recursos: envía a tus compañeros disponibles.',
    'Escort your workers and recover their cargo as crowns at Town Supplies.':
      'Escolta a tus compañeros y recoge su carga como coronas en Suministros del pueblo.',
    'Meet the Captain: look for a companion among the local monsters.':
      'Habla con el capitán: busca un compañero entre los monstruos de la región.',
    'Charm an eligible monster with Rogue automatic attacks; you begin alone.':
      'Encanta un monstruo elegible con los ataques automáticos de la Pícara; empiezas sin compañeros.',
    'Construction in progress · keep an eligible companion assigned until complete':
      'Construcción en curso · mantén asignado a un compañero elegible hasta finalizar',
    'You begin alone. Your automatic bell strikes can Charm eligible monsters before damage. A lawful Charmed companion can fight, gather and build your first Barracks. After a Charm, return to practice Recall.':
      'La pícara comienza sin compañía. Los golpes automáticos de su cascabel pueden encantar monstruos aptos antes de infligir daño. Un aliado encantado puede combatir, recolectar y construir el primer cuartel. Después del primer encantamiento, vuelve para practicar Reagrupar.',
    'Find your first Charmed companion': 'Encuentra tu primer compañero encantado',
    'Charm': 'Encantamiento',
    'Find your first companion': 'Consigue tu primer compañero',
    'Visit the Quest Board in Millhaven.': 'Visita el tablón de misiones de Millhaven.',
    'Millhaven Supplies': 'Puesto de suministros de Millhaven',
    'Millhaven Refuge': 'Refugio de Millhaven',
    'Millhaven Captain': 'Capitán de Millhaven',
    'Millhaven Quest board': 'Tablón de misiones de Millhaven',
    'Old Orchard Cellars': 'Antiguas bodegas del huerto',
    'Under the river to the Forest Crypt': 'Por debajo del río hasta la Cripta del Bosque',
    'Under the river to the Old Orchard Cellars': 'Por debajo del río hasta las antiguas bodegas del huerto',
    'Wooden door': 'Puerta de madera',
    'Repaired masonry': 'Muro reparado',
    'Orchard accounts': 'Cuentas del huerto',
    'A folded letter': 'Una carta doblada',
    'A note from Dreadmaw': 'Una nota de Dreadmaw',
    'Plans for the winter residence': 'Planos de la residencia de invierno',
    'Scornfang’s ledger': 'Libro de registro de Scornfang',
    'Hit the door': 'Darle un golpe a la puerta',
    'The Art of Misdirection': 'El arte del engaño',
    'Use Basic attack to Charm an eligible wild monster.': 'Usa Ataque básico para encantar a un monstruo salvaje apto.',
    'Visit Millhaven Supplies.': 'Visita el puesto de suministros de Millhaven.',
    'Visit the Refuge in Millhaven.': 'Visita el refugio de Millhaven.',
    'Leave town and try to charm a monster.': 'Sal del pueblo y prueba a encantar un monstruo.',
    'As a Rogue, you have the ability to turn certain monsters into your companions.\n\nWhen your automatic bell attack hits an eligible primary target, you have a 12% chance to charm it before damage, even if the hit would kill it.\n\nIf you succeed, it will stop being your enemy and join you.':
      'Como Pícara, tienes la capacidad de convertir a ciertos monstruos en tus compañeros.\n\nSi el ataque automático de tu cascabel alcanza a un objetivo principal apto, tienes un 12 % de probabilidad de encantarlo antes de infligirle daño, incluso si el golpe fuera a matarlo.\n\nSi lo consigues, dejará de ser tu enemigo y se unirá a ti.',
    'Recover a companion first': 'Recupera antes un compañero',
    'Charm an eligible monster with your automatic bell strikes before damage.':
      'Encanta un monstruo elegible con los golpes automáticos de tu cascabel antes de infligir daño.',
    'Recall needs a living active companion.': 'Reagrupar necesita un compañero vivo y activo.',
    'An idle active Charmed companion is needed':
      'Hace falta un compañero encantado activo y disponible',
    'Gathering basics': 'Lo básico de la recolección',
    'Choose a tribute source': 'Elegir una fuente de tributo',
    'Dark Lord Tribute is finite. Choose a source, send your idle companions, and escort them along the waypoint. They fight or withdraw when threatened, then resume work. Recovered cargo becomes crowns when delivered to Town Supplies or another valid deposit.':
      'El tributo del Señor Oscuro es limitado. Elige una fuente, envía a tus compañeros disponibles y escóltalos siguiendo la ruta. Combatirán o se retirarán ante el peligro y luego reanudarán su trabajo. La carga recuperada se convierte en coronas al entregarla en Suministros del pueblo u otro depósito válido.',
    'Choose one eligible, living, idle companion (active or reserve). The companion is unavailable for ':
      'Elige un compañero elegible, vivo y disponible (activo o en reserva). Estará ausente durante ',
    'Full Barracks: recover finite leftover tribute from a previously visited region once all its captive specialists are rescued. Choose one eligible companion; the mission runs during active play, and recovered crowns arrive automatically on return.':
      'Cuartel completo: recupera el tributo restante de una región visitada anteriormente cuando se hayan rescatado todos sus especialistas cautivos. Elige un compañero elegible; la misión avanza mientras juegas y las coronas llegan automáticamente a su regreso.',
    'TUTORIAL · ': 'TUTORIAL · ',
    'COMPANIONS · Charm an eligible monster with Rogue automatic attacks; you begin alone.':
      'COMPAÑEROS · Encanta un monstruo apto con los ataques automáticos de la Pícara; esta heroína comienza sin compañía.',
  });
  Object.assign(spanishText, {
    'Complete · lesson learned': 'Completa · lección aprendida',
    'Use the map to reach Old Orchard Cellars and study The Art of Misdirection.':
      'Usa el mapa para llegar a las Antiguas bodegas del huerto y estudia El arte del engaño.',
    'Dispatch companions to gather tribute and recover crowns from their cargo.':
      'Envía compañeros a recoger tributo y recupera las coronas de la carga que transporten.',
    'Critical executions': 'Ejecuciones críticas',
    'A critical execution strengthens a real attack or supported effect; it does not make a missed attack hit. The Art of Misdirection permanently increases your hero critical chance by 2 percentage points, or 3 for the Rogue. The Keeper Archive explains detailed critical rules.':
      'Una ejecución crítica refuerza un ataque real o un efecto compatible, pero no convierte un fallo en un acierto. El arte del engaño aumenta permanentemente la probabilidad crítica de tu personaje en 2 puntos porcentuales, o 3 para la Pícara. El Archivo del Guardián explica las reglas detalladas.',
  });
  Object.assign(spanishText, {
    'Uses one idle active Charmed companion':
      'Se necesita un compañero encantado activo y disponible',
    'An idle active Charmed companion is needed to build. Recall workers or recover a fallen companion first.':
      'Para construir necesitas un compañero encantado activo y disponible. Reagrupa a los trabajadores o recupera antes a un compañero caído.',
    // Introductory text describes the selected hero, not the real player's gender.
    'Your Paladin fights up close alongside the Soldier. Your Ranger companion attacks from range and can heal. Recall brings both companions back to you.':
      'Tu paladín combate de cerca junto al soldado. El Ranger de tu compañía ataca a distancia y puede curar. Reagrupar hace que ambos vuelvan contigo.',
    'Your Mage casts from range while the Soldier fights up close. Your Ranger companion supports from range and can heal. Recall brings both companions back to you.':
      'Tu maga lanza hechizos a distancia mientras el soldado combate de cerca. El Ranger de tu compañía apoya a distancia y puede curar. Reagrupar hace que ambos vuelvan contigo.',
    'Your Ranger fights from range. Your Soldier companion handles close combat, while your Ranger companion attacks and heals. Recall brings both companions back to you.':
      'Tu Ranger combate a distancia. El soldado se encarga del cuerpo a cuerpo y el Ranger aliado ataca y cura. Reagrupar hace que ambos vuelvan contigo.',
    'Your Rogue has a Charmed ally who can fight, gather and build. Practice Recall together before establishing your first Barracks.':
      'Tu pícara tiene un aliado encantado que puede luchar, recolectar y construir. Practica Reagrupar con él antes de establecer el primer cuartel.',
    'Your Rogue has already Charmed a monster, but no Charmed companion is living and active. Recover a fallen ally at the Captain or Charm another eligible monster before practicing Recall.':
      'Tu pícara ya encantó a un monstruo, pero ahora no tiene ningún compañero encantado vivo y activo. Recupera a un aliado caído con el capitán o encanta a otro monstruo apto antes de practicar Reagrupar.',
    'Your Rogue begins without companions. Automatic bell strikes can Charm eligible monsters before damage. A Charmed ally can fight, gather and build your first Barracks. Return to practice Recall after your first Charm.':
      'Tu pícara comienza sin compañía. Sus golpes automáticos de cascabel pueden encantar monstruos aptos antes de infligir daño. Un aliado encantado puede luchar, recolectar y construir el primer cuartel. Vuelve a practicar Reagrupar después de tu primer encantamiento.',
    'Meet the Captain, Charm an eligible monster, practice Recall with your companion, then build your first Basic Barracks.':
      'Habla con el capitán, encanta a un monstruo apto, practica Reagrupar con tu compañero y construye el primer cuartel básico.',
    'Recover a fallen Charmed companion or Charm another eligible monster before practicing Recall.':
      'Recupera a un compañero encantado caído o encanta a otro monstruo apto antes de practicar Reagrupar.',
    'Charm an eligible monster with Rogue automatic attacks; the Rogue begins without companions.':
      'Encanta a un monstruo apto con los ataques automáticos de la Pícara; esta heroína empieza sin compañía.',
    'Recover a fallen companion or activate a resting ally before practicing Recall.':
      'Recupera a un compañero caído o activa a uno que esté en reserva antes de practicar Reagrupar.',
    'Construction paused · assign an available companion at your unfinished Barracks.':
      'Construcción detenida · asigna un compañero disponible al cuartel sin terminar.',
    'Recover or Charm a companion': 'Recuperar o encantar a un compañero',
    'Recover a fallen Charmed ally at the Captain, or Charm another eligible monster.':
      'Recupera con el capitán a un aliado encantado caído o encanta a otro monstruo apto.',
    'an idle active Charmed companion builds outside. Recovery switches when finished.':
      'Un compañero encantado activo y disponible construye afuera. Al terminar, el cuartel pasa a ser el punto de recuperación.',
  });
  // #684: Match the authored timed-Recall feedback and bilingual tutorial.
  Object.assign(spanishText, {
    'Squad Recall cancelled.': 'Reagrupación cancelada.',
    'Squad Recall ended after five seconds.': 'La reagrupación terminó después de cinco segundos.',
    'Recall OFF · companions resume normal orders.':
      'Reagrupar OFF · los compañeros retoman sus órdenes normales.',
    'Recall expired · companions resume normal orders.':
      'Reagrupar terminó · los compañeros retoman sus órdenes normales.',
    'Recall active. Tap Recall again or wait for the five-second hold before assigning work.':
      'Reagrupar está activo. Pulsa Reagrupar otra vez o espera a que pasen los cinco segundos antes de asignar tareas.',
    'Squad Recall ON for five seconds. Press Recall again to cancel.':
      'Reagrupar ON durante cinco segundos. Pulsa Reagrupar otra vez para cancelar.',
    'Recall ON · 5s defensive hold · tap again to cancel.':
      'Reagrupar ON · defensa durante 5 s · pulsa otra vez para cancelar.',
  });
  Object.assign(spanishText, {
    'Restore living wounded companions to full health.':
      'Restaura toda la salud de los compañeros vivos y heridos.',
    'Not enough crowns. Tap to queue; all other requirements must still hold when it executes.':
      'No tienes suficientes coronas. Toca para dejarlo en cola; los demás requisitos deben seguir cumpliéndose al ejecutarse.',
    'Basic barracks recovery is available from Expedition Rank 1.':
      'Los servicios de recuperación del cuartel básico están disponibles desde Expedición 1.',
    'Companion services require a living, available hero.':
      'Los servicios de compañeros requieren que tu personaje esté con vida y disponible.',
    'Companion services wait until nearby combat has ended.':
      'Los servicios de compañeros esperan a que termine el combate cercano.',
    'The source town Captain is no longer available.':
      'El capitán del pueblo donde lo pediste ya no está disponible.',
    'Finish building this Barracks before using companion services.':
      'Termina este cuartel antes de usar sus servicios de compañeros.',
    'No requested companion is still fallen.': 'Ninguno de los compañeros elegidos sigue caído.',
    'No requested companion is living and wounded.':
      'Ninguno de los compañeros elegidos está vivo y herido.',
    'A requested companion is away on a resource expedition.':
      'Un compañero elegido está en una expedición de recursos.',
    'Not enough crowns for companion care.':
      'No tienes suficientes coronas para atender a tus compañeros.',
    'Queued companion care is no longer needed. No crowns were spent.':
      'La atención en cola ya no es necesaria. No has gastado coronas.',
    'Queued companion care cancelled. No crowns were spent.':
      'Atención de compañeros en cola cancelada. No has gastado coronas.',
    'Companion recovery queued. Tap the same choice to cancel.':
      'Recuperación de compañero en cola. Toca la misma opción para cancelar.',
    'Companion treatment queued. Tap the same choice to cancel.':
      'Tratamiento de compañeros en cola. Toca la misma opción para cancelar.',
    'Your progress is safe.': 'Tu progreso está a salvo.',
    'Companion recovered.': 'Compañero recuperado.',
    'Companion recovered': 'Compañero recuperado',
    'Living companions treated. Fallen companions still require recovery.':
      'Los compañeros vivos han sido tratados. Los caídos aún necesitan recuperación.',
    'Companions treated': 'Compañeros tratados',
    'Living wounded companions restored to full health.':
      'Los compañeros vivos y heridos recuperaron toda su salud.',
    'Executes automatically only when every condition is met.':
      'Se ejecuta automáticamente solo cuando se cumplen todos los requisitos.',
    'When multiple actions are ready, payment order is recovery, treatment, then recruitment.':
      'Si hay varias acciones listas, se paga primero la recuperación, luego el tratamiento y por último el reclutamiento.',
    'Tap again to cancel. No crowns spent.': 'Toca de nuevo para cancelar. No has gastado coronas.',
    'Tap again to cancel, or choose another companion. No crowns spent.':
      'Toca de nuevo para cancelar o elige otro compañero. No has gastado coronas.',
    'Requires safety from nearby combat.': 'Requiere estar fuera de peligro del combate cercano.',
  });
  Object.assign(spanishText, {
    'Basic Barracks': 'Cuartel básico',
    'Barracks under construction': 'Cuartel en construcción',
    Company: 'Compañía',
    Recovery: 'Recuperación',
    Training: 'Entrenamiento',
    Operations: 'Operaciones',
    Recruitment: 'Reclutamiento',
    'Manage group': 'Gestionar grupo',
    'Manage active group': 'Gestionar grupo activo',
    'Name companions': 'Nombrar compañeros',
    'Recruit companions': 'Reclutar compañeros',
    'Boss pet collection': 'Colección de mascotas de jefes',
    'Charmed monsters': 'Monstruos encantados',
    'Charmed creature': 'Criatura encantada',
    'Previous page': 'Página anterior',
    'Next page': 'Página siguiente',
    Page: 'Página',
    'Browse owned monster types and change their active status.':
      'Consulta los tipos de monstruos que posees y cambia quién viaja contigo.',
    'Pet skills': 'Habilidades de mascota',
    'Rescued specialists': 'Especialistas rescatados',
    'Resources & labor': 'Recursos y trabajo',
    'Local objectives': 'Objetivos locales',
    'Gather resources': 'Recoger recursos',
    'No specialists rescued yet': 'Aún no hay especialistas rescatados',
    'No companions employed': 'No hay compañeros contratados',
    'Full Barracks — Expedition 4': 'Cuartel completo — Expedición 4',
    'Your field base. Choose a service.': 'Tu base de campo. Elige un servicio.',
    'Group, recruits and pets.': 'Grupo, reclutas y mascotas.',
    'Heal or recover companions.': 'Cura o recupera compañeros.',
    'Skills and rescued specialists.': 'Habilidades y especialistas rescatados.',
    'Quests and resources.': 'Misiones y recursos.',
    'Restore companions. Short on crowns? Tap to queue.':
      'Recupera compañeros. ¿Te faltan coronas? Toca para dejarlo en cola.',
    'Succession: class loss replaces crown loss.':
      'Sucesión: pierdes la clase en lugar de coronas.',
    'Respawn here, or switch back to your refuge.': 'Reaparece aquí o vuelve a usar tu refugio.',
    'Respawn here after defeat in this region.': 'Reaparece aquí al caer en esta región.',
    'Choose who travels with you.': 'Elige quién viaja contigo.',
    'Defeat TRUE bosses to unlock pets.': 'Derrota jefes TRUE para desbloquear mascotas.',
    'Optional · chosen once.': 'Opcional · se elige una vez.',
    'Rest a companion to free a slot.': 'Deja descansar a un compañero para liberar un puesto.',
    'Basic cap: 3. Upgrade for larger groups.':
      'Límite básico: 3. Mejora el cuartel para grupos mayores.',
    'Choose a name once. You can skip and return later.':
      'Elige un nombre una vez. Puedes omitirlo y volver después.',
    'Choose a rescued specialist for training or equipment.':
      'Elige entre los especialistas que has rescatado para entrenar o mejorar tu equipo.',
    'All local specialists rescued.': 'Todos los especialistas locales rescatados.',
    'Rescue specialists to unlock skills and larger groups.':
      'Rescata especialistas para desbloquear habilidades y grupos mayores.',
    'Choose a recruit. A full group sends recruits to reserve.':
      'Elige un recluta. Si el grupo está lleno, queda en reserva.',
    'Choose a tribute site, then escort your workers.':
      'Elige un lugar con tributo y escolta a tus trabajadores.',
    'Combat pauses gathering. Deliver their cargo to Town Supplies.':
      'El combate pausa la recogida. Entrega la carga en Suministros del pueblo.',
    'Escort idle troops here to reveal the tribute.':
      'Escolta aquí tropas libres para encontrar el tributo.',
    'All regional tribute recovered.': 'Todo el tributo de la región recuperado.',
    'Quests and resource gathering.': 'Misiones y recogida de recursos.',
    'Larger active groups and a supply deposit.':
      'Grupos activos mayores y depósito de suministros.',
    'Keep watch while a companion builds. Recall pauses work; progress is kept.':
      'Vigila mientras un compañero construye. Reagrupar pausa el trabajo; se conserva el progreso.',
    'Select fallen companions to recover for 40 crowns each. Short on crowns? Queue them in order. Treat wounds heals the hero and living companions for 30 crowns.':
      'Recupera compañeros caídos por 40 coronas cada uno. Sin fondos, ponlos en cola por orden. Curar heridas restaura al héroe y compañeros vivos por 30 coronas.',
    'Queue full: upgrade to Full Barracks for unlimited recovery requests.':
      'Cola llena: mejora a cuartel completo para recuperar compañeros sin límite de solicitudes.',
    'Your company has no fallen members.': 'No hay compañeros caídos en tu compañía.',
    'Recover now for 40 crowns, or join the existing queue.':
      'Recupera ahora por 40 coronas o añade a la cola existente.',
    'Companion recovery queued. Select the same companion to cancel.':
      'Recuperación en cola. Elige al mismo compañero para cancelarla.',
    'The Captain already has a recovery queued.': 'El capitán ya tiene una recuperación en cola.',
    'Basic Barracks recovery queue is full (3). Upgrade to Full Barracks for unlimited recovery requests.':
      'La cola del cuartel básico está llena (3). Mejora a cuartel completo para eliminar el límite de solicitudes.',
    'No fallen companions': 'No hay compañeros caídos',
    'Queued · tap to cancel. No crowns spent.':
      'En cola · toca para cancelar. No has gastado coronas.',
    'Short on crowns? Tap to queue.': '¿Te faltan coronas? Toca para dejarlo en cola.',
    'No fallen companions.': 'No hay compañeros caídos.',
    'Queue payment order: recovery → treatment → recruitment.':
      'Orden de pago de la cola: recuperación → tratamiento → reclutamiento.',
    'Automatic when eligible.': 'Automático al cumplir los requisitos.',
    'Automatic when eligible; full group → reserve.':
      'Automático al cumplir los requisitos; grupo lleno → reserva.',
    'TRUE victories unlock free pets.': 'Las victorias TRUE desbloquean mascotas gratis.',
    'They share group slots and need recovery when fallen. Pets cannot work or summon.':
      'Ocupan puestos del grupo y requieren recuperación al caer. No trabajan ni invocan.',
    'Automatic attacks and charged skills.': 'Ataques automáticos y habilidades cargadas.',
    'Pets use these skills automatically in combat.':
      'Las mascotas usan estas habilidades automáticamente en combate.',
    'Clear line required': 'Requiere línea despejada',
    'Automatic 0.65s charge': 'Carga automática de 0.65 s',
    'Unlock: learn hero Skill 2 from Mira':
      'Desbloqueo: aprende la habilidad 2 de tu personaje con Mira',
    'Joins your group for free.': 'Se une al grupo gratis.',
    'Group full. Recruits into reserve; rest a member to make room.':
      'Grupo lleno. Se recluta en reserva; deja descansar a alguien para hacer sitio.',
    'Keeps its health while resting.': 'Conserva su salud al descansar.',
    'Construction in progress': 'Construcción en curso',
    'Assign companion to construction': 'Asignar compañero a construir',
    'No idle companion available': 'No hay compañeros libres',
    'Recall or finish another labor assignment first.': 'Reagrupa o termina otro trabajo primero.',
    'Uses one idle active Soldier or Ranger': 'Usa un Soldado o Ranger activo y libre',
    'Recruitment — Expedition 2': 'Reclutamiento — Expedición 2',
    'Name available': 'Nombre disponible',
    'Permanent name chosen': 'Nombre permanente elegido',
    'Ranged support.': 'Apoyo a distancia.',
    'Close-range support.': 'Apoyo cercano.',
    Active: 'Activo',
    Locked: 'Bloqueado',
    Recruitable: 'Disponible',
    Fallen: 'Caído',
    Resting: 'En descanso',
  });
  Object.assign(spanishText, {
    Character: 'Personaje',
    Equipment: 'Equipo',
    'Ranger support': 'Apoyo del Ranger',
    'Preparation Tonics': 'Tónicos de preparación',
    'Preparation Tonic active · +10% maximum HP.': 'Tónico de preparación activo · +10% de vida máxima.',
    'Preparation Tonic added to your reserve.': 'Guardas un tónico de preparación en reserva.',
    'Skills and targeting': 'Habilidades y objetivos',
    'Movement and menus': 'Movimiento y menús',
    'Companion commands': 'Órdenes de compañeros',
    'Using skills': 'Usar habilidades',
    'Queued skills': 'Habilidades en cola',
    'Choose an effect for a short explanation.': 'Elige un efecto para ver una breve explicación.',
    'Targeting and dodging': 'Apuntar y esquivar',
    'Combat conditions': 'Estados de combate',
    'Companion combat skills': 'Habilidades de combate de compañeros',
    'Training and companions': 'Entrenamiento y compañeros',
    Talents: 'Talentos',
    'Skill journal': 'Diario de habilidades',
    Controls: 'Controles',
    'Character and identity': 'Personaje e identidad',
    'Equipment upgrades': 'Mejoras de equipo',
    Reforging: 'Reforja',
    Appearance: 'Apariencia',
    'Expedition support': 'Apoyo de Expedición',
    'Training and resets': 'Entrenamiento y reinicios',
    'Choose a topic or adjust your inputs.': 'Elige un tema o ajusta tus controles.',
    'Choose the control you want to learn.': 'Elige el control que quieres aprender.',
    'Choose an action, then press its new key. Esc cancels. Each key binds one action.':
      'Elige una acción y pulsa su nueva tecla. Esc cancela. Cada tecla corresponde a una acción.',
    'Choose your layout and movement controls.':
      'Elige la disposición y los controles de movimiento.',
    'Tap a villager to approach and talk. Hold open ground for 0.35 seconds and release to walk. Tap an enemy to lock on or hold and release to approach.': 'Toca a un aldeano para acercarte y hablar. En terreno libre, mantén pulsado 0,35 segundos y suelta para caminar. Toca a un enemigo para fijarlo o mantén pulsado y suelta para acercarte.',
    'Optimization Mode': 'Modo de optimización',
    'Atmospheric particles': 'Partículas ambientales',
    'Active draw target': 'Objetivo de dibujo activo',
    'Effective density': 'Densidad efectiva',
    'Custom resolution. Optimization Mode applies the performance limit.':
      'Resolución personalizada. El modo de optimización aplica el límite de rendimiento.',
    'Limit resolution, hide atmospheric particles and simplify skill effects.':
      'Limita la resolución, oculta las partículas ambientales y simplifica los efectos de las habilidades.',
    'Decorative motes only. The performance preset hides them.':
      'Solo partículas decorativas. El perfil de rendimiento las oculta.',
    'Auto · Recommended': 'Auto · Recomendado',
    'Auto lowers graphics under sustained load. Emergencies can override Off.':
      'Auto reduce los gráficos cuando hay mucha carga. Las emergencias pueden anular Desactivado.',
    'Off disables ordinary skips, not emergency combat protection.':
      'Desactivado evita los saltos habituales, no la protección de combate en emergencias.',
    On: 'Activado',
    Off: 'Desactivado',
    Display: 'Pantalla',
    Graphics: 'Gráficos',
    Diagnostics: 'Diagnósticos',
    'Renderer and recovery': 'Motor gráfico y recuperación',
    'Active renderer': 'Motor gráfico activo',
    'No game active': 'No hay una partida activa',
    'Preferred renderer': 'Motor gráfico preferido',
    'Renderer status': 'Estado del motor gráfico',
    'Active layout': 'Disposición activa',
    'Pixi graphics': 'Gráficos de Pixi',
    'Canvas graphics': 'Gráficos de Canvas',
    'Frame pacing': 'Ritmo de fotogramas',
    'Drawing target (FPS)': 'Objetivo de dibujo (FPS)',
    'Device sharpness': 'Nitidez del dispositivo',
    'Effective atmospheric particles': 'Partículas atmosféricas efectivas',
    'Effective optimization': 'Optimización efectiva',
    'Choose how the game looks and runs.': 'Elige cómo se ve y funciona el juego.',
    'Zoom changes how much you see and can affect graphics workload.':
      'El zoom cambia cuánto ves y puede afectar la carga gráfica.',
    'Saved choice. The preset currently hides decorative particles.':
      'Opción guardada. El preajuste oculta las partículas decorativas.',
    'Decorative motes only.': 'Solo partículas decorativas.',
    'Auto can reduce graphics detail and ambient audio under sustained load. Emergency protection still applies.':
      'El modo automático puede reducir el detalle gráfico y el audio ambiental bajo carga sostenida. La protección de emergencia sigue activa.',
    'Device sharpness stays fixed during play.':
      'La nitidez del dispositivo se mantiene fija durante la partida.',
    'Automatic sharpness can adapt during play.':
      'La nitidez automática puede adaptarse durante la partida.',
    'Canvas controls apply during fallback. Your Pixi choices are kept.':
      'Los ajustes de Canvas se aplican mientras funciona como respaldo. Se conservan tus ajustes de Pixi.',
    'Controls when the game draws. Displayed FPS can be lower. Simulation timing is independent.':
      'Controla cuándo se dibujan los fotogramas. Los FPS mostrados pueden ser menores. La simulación tiene su propio ritmo.',
    'Record frame spikes and renderer activity while playing.':
      'Registra fotogramas lentos y actividad del motor gráfico durante la partida.',
    'Canvas combat overlay timing': 'Tiempo de la capa de combate de Canvas',
    'Canvas world timing': 'Tiempo de dibujo del mundo en Canvas',
    'This clears local timings and slow-frame evidence. Export a report first if you want to keep them.':
      'Esto borra las mediciones locales y los registros de fotogramas lentos. Exporta un informe primero si quieres conservarlos.',
    'Confirm sample reset': 'Confirmar reinicio de la muestra',
    'Canvas is active because the previous Pixi trial was interrupted.':
      'Canvas está activo porque se interrumpió la prueba anterior de Pixi.',
    'Canvas is active because Pixi could not start safely.':
      'Canvas está activo porque Pixi no pudo iniciarse de forma segura.',
    'Canvas is active while Pixi prepares.': 'Canvas está activo mientras se prepara Pixi.',
    'Pixi is running in a confirmation trial.':
      'Pixi está funcionando en una prueba pendiente de confirmación.',
    'PixiJS WebGL2 (trial)': 'PixiJS WebGL2 (prueba)',
    'Show performance details': 'Mostrar detalles de rendimiento',
    'Hide performance details': 'Ocultar detalles de rendimiento',
    'Start navigation profiling': 'Iniciar medición de multitudes',
    'Stop navigation profiling': 'Detener medición de multitudes',
    'Capture navigation and terrain work, then export a playtest report.':
      'Mide el juego con multitudes y luego exporta un informe de prueba.',
    'Adjust everything here without leaving this screen.':
      'Ajusta todo aquí sin salir de esta pantalla.',
    'On by default. Skips drawings under load; briefly pauses combat during critical slowdowns.':
      'Activado por defecto. Omite dibujos con carga; pausa brevemente el combate si el rendimiento es crítico.',
    'WebGL2 may run faster on some devices. Try it for 15 seconds; keep it or return to Canvas.':
      'WebGL2 puede acelerar el juego en algunos dispositivos. Pruébalo 15 segundos; consérvalo o vuelve a Canvas.',
    'WebGL2 may run faster on your device. If it feels slower or looks wrong, return to Canvas.':
      'WebGL2 puede acelerar el juego en tu dispositivo. Si va más lento o se ve mal, vuelve a Canvas.',
    'Optimization Mode now defaults to Auto. You can change it in Settings.':
      'El modo de optimización ahora usa Auto por defecto. Puedes cambiarlo en Ajustes.',
    'Local samples are diagnostic estimates, not verified display FPS.':
      'Las muestras locales son estimaciones diagnósticas, no FPS reales verificados.',
    'Towns and camps': 'Pueblos y campamentos',
    'Travel routes': 'Rutas de viaje',
    'Dungeon entrances': 'Entradas de mazmorras',
    'Places and threats': 'Lugares y amenazas',
    'Screen layout': 'Disposición de pantalla',
    'Menu density': 'Densidad de los menús',
    'Automatic · Recommended': 'Automática · Recomendada',
    'Compact · More on screen': 'Compacta · Más opciones visibles',
    'Standard · Roomier': 'Normal · Más espacio',
    'Adapts all menus to the available screen. Compact preserves readable text and touch targets.':
      'Adapta todos los menús al espacio disponible. El modo compacto conserva la legibilidad y los botones táctiles.',
    'Camera zoom': 'Zoom de cámara',
    'Graphics quality': 'Calidad gráfica',
    'Graphics renderer': 'Motor gráfico',
    'PixiJS WebGL2 is the default. Canvas 2D remains available as a backup.':
      'PixiJS WebGL2 es el motor predeterminado. Canvas 2D sigue disponible como respaldo.',
    'Canvas 2D · Backup': 'Canvas 2D · Respaldo',
    'PixiJS WebGL2 · Default': 'PixiJS WebGL2 · Predeterminado',
    'PixiJS WebGL2 · 15-second trial': 'PixiJS WebGL2 · Prueba de 15 segundos',
    'Keep WebGL2': 'Conservar WebGL2',
    'Retry PixiJS WebGL2': 'Reintentar PixiJS WebGL2',
    'Use Canvas 2D': 'Usar Canvas 2D',
    'Canvas backup is active because a previous WebGL2 startup did not finish. Automatic retries are paused. You can retry PixiJS or use Canvas.':
      'Canvas está activo porque un inicio anterior de WebGL2 no terminó. Los reintentos automáticos están pausados. Puedes reintentar PixiJS o usar Canvas.',
    'Canvas backup is active after repeated WebGL2 failures. Automatic retries are paused. You can retry PixiJS or use Canvas.':
      'Canvas está activo tras varios fallos de WebGL2. Los reintentos automáticos están pausados. Puedes reintentar PixiJS o usar Canvas.',
    'Canvas backup is active because a saved graphics safety hold paused automatic retries. The earlier cause is unknown. You can retry PixiJS or use Canvas.':
      'Canvas está activo porque una protección gráfica guardada pausó los reintentos automáticos. La causa anterior se desconoce. Puedes reintentar PixiJS o usar Canvas.',
    'WebGL2 was interrupted. Canvas backup is active; recovery will retry when safe.':
      'WebGL2 se interrumpió. Canvas está activo como respaldo; se reintentará cuando sea seguro.',

    'Revert to Canvas': 'Volver a Canvas',
    'Frame rate': 'Fotogramas por segundo',
    'Adaptive frame skip': 'Salto adaptativo de fotogramas',
    'Skips some world drawings under load; gameplay and warnings continue.':
      'Omite algunos dibujos del mundo bajo carga; el juego y los avisos continúan.',
    'Critical slowdown: combat paused while performance recovers. You can lower graphics in Settings.':
      'Ralentización crítica: combate en pausa durante la recuperación. Puedes bajar los gráficos en Ajustes.',
    'Previous session stopped unexpectedly. Returned to your refuge safely.':
      'La sesión anterior se cerró inesperadamente. Regresaste a tu refugio con seguridad.',
    'Previous session stopped unexpectedly. Returned to your barracks safely.':
      'La sesión anterior se cerró inesperadamente. Regresaste a tu cuartel con seguridad.',
    'Performance recovered: combat resumed.': 'Rendimiento recuperado: combate reanudado.',
    'Critical slowdown: enemies disengaged and companions are withdrawing.':
      'Ralentización crítica: enemigos retirados y compañeros replegándose.',
    'Critical slowdown persists: returned to your recovery point without a defeat.':
      'La ralentización continúa: regreso al punto de recuperación sin derrota.',
    'Performance details': 'Detalles de rendimiento',
    'Choose what to adjust.': 'Elige qué ajustar.',
    'Choose phone or desktop controls. Your save stays the same.':
      'Elige controles de teléfono u ordenador. Conservas tu partida.',
    'Automatic screen': 'Pantalla automática',
    'Chromebook / desktop screen': 'Pantalla de Chromebook / ordenador',
    'Phone / touch screen': 'Pantalla de teléfono / táctil',
    'Zoom changes your view only.': 'El zoom solo cambia la vista.',
    'Lower graphics can improve frame rate.': 'Reducir los gráficos puede mejorar el rendimiento.',
    'Simpler scenery and lower resolution.': 'Escenario más simple y menor resolución.',
    'Automatic sharpness': 'Nitidez automática',
    'Automatic sharpness ✓': 'Nitidez automática ✓',
    'Rendering resolution': 'Resolución de renderizado',
    'Choose world detail without changing screen size or controls.':
      'Ajusta la resolución del mundo sin cambiar la pantalla ni los controles.',
    '100% · Standard': '100% · Estándar',
    '80% · Balanced': '80% · Equilibrado',
    '60% · Performance': '60% · Rendimiento',
    '50% · Maximum speed': '50% · Máxima velocidad',
    'Maximum sharpness': 'Nitidez máxima',
    'Maximum sharpness ✓': 'Nitidez máxima ✓',
    'Adjusts resolution to keep play smooth.': 'Ajusta la resolución para mantener la fluidez.',
    'Sharper image; more graphics work.': 'Imagen más nítida; mayor carga gráfica.',
    'Choose a target for smoother motion or lower graphics load.':
      'Elige mayor fluidez o menor carga gráfica.',
    'Auto 20–30 FPS · Default': 'Auto 20–30 FPS · Predeterminado',
    'Auto 30–60 FPS': 'Auto 30–60 FPS',
    'Starts at 30 FPS; falls back to 20 under load.':
      'Empieza a 30 FPS; baja a 20 cuando hay mucha carga.',
    'Lowest graphics load.': 'Carga gráfica mínima.',
    'Starts at 30 FPS and tries 60.': 'Empieza a 30 FPS e intenta llegar a 60.',
    'Lower graphics load.': 'Menor carga gráfica.',
    'Smoother motion.': 'Movimiento más fluido.',
    'Reset performance sample': 'Reiniciar muestra de rendimiento',
    'Start renderer profiling': 'Iniciar registro del renderizador',
    'Stop renderer profiling': 'Detener registro del renderizador',
    'Clear renderer profiling': 'Borrar registro del renderizador',
    'Record bounded frame spikes and PR #518 cache activity while playing.':
      'Registra picos de fotogramas y actividad de caché mientras juegas, con límites.',
    'Download a local JSON report to share yourself.':
      'Descarga un informe JSON local para compartirlo tú mismo.',
    'Master volume': 'Volumen general',
    'Music volume': 'Volumen de música',
    'Ambience volume': 'Volumen ambiental',
    'Effects volume': 'Volumen de efectos',
    'Interface volume': 'Volumen de interfaz',
    'Music and sound': 'Música y sonido',
    'Volume levels': 'Niveles de volumen',
    'Adjust all five volumes here. Muting preserves your levels.':
      'Ajusta aquí los cinco volúmenes. Silenciar conserva los niveles.',
    'Switch sound off or on without resetting the sliders.':
      'Activa o silencia el sonido sin reiniciar los controles de volumen.',
    'Choose a volume to adjust.': 'Elige el volumen que quieres ajustar.',
    'Mute all sound': 'Silenciar todo',
    'Unmute all sound': 'Activar todo el sonido',
    Quieter: 'Bajar volumen',
    Louder: 'Subir volumen',
    'Save and game management': 'Partidas guardadas',
    'Save backups': 'Copias de seguridad',
    'Save run': 'Guardar partida',
    'Export save': 'Exportar partida',
    'Import save': 'Importar partida',
    'Export playtest report': 'Exportar informe de prueba',
    'New game': 'Nueva partida',
    'Load other mode run': 'Cargar partida del otro modo',
    'Save, back up, or choose another run.': 'Guarda, crea una copia o elige otra partida.',
    'Export a backup before replacing a run.': 'Exporta una copia antes de reemplazar una partida.',
    'Choose a mode. Export a backup to keep your current run.':
      'Elige un modo. Exporta una copia para conservar tu partida actual.',
    'New Normal game': 'Nueva partida Normal',
    'Weapons, armor and reforges.': 'Armas, armadura y reforjas.',
    'Temporary maximum HP boost.': 'Aumento temporal de salud máxima.',
    'Recruit a Ranger to unlock field Heal.':
      'Recluta un Ranger para desbloquear la curación de campo.',
    'Field Heal requires an active Ranger, Charmed ranged monster or ally-healing pet.':
      'Curar en el campo requiere un Ranger activo, un monstruo encantado a distancia o una mascota que cure aliados.',
    ACTIVE: 'ACTIVO',
    '+10% maximum HP until rest or defeat.': ' +10% de salud máxima hasta descansar o caer.',
    '+10% maximum HP until rest or defeat. Use at a completed Barracks.':
      '+10% de salud máxima hasta descansar o caer. Úsalo en un cuartel terminado.',
    'Rescue Neri to buy tonics.': 'Rescata a Neri para comprar tónicos.',
    'Choose a skill for its effects and controls. Instructors teach new ranks.':
      'Elige una habilidad para ver sus efectos y controles. Los instructores enseñan nuevos rangos.',
    'View automatic combat skills.': 'Ver habilidades automáticas de combate.',
    'Read unlocked stories and notices.': 'Lee historias y avisos desbloqueados.',
    'Tap an objective to track it.': 'Toca un objetivo para seguirlo.',
    'Finished quests and rewards.': 'Misiones terminadas y recompensas.',
    'Tap a quest to track it. Rewards arrive automatically.':
      'Toca una misión para seguirla. Las recompensas llegan automáticamente.',
    'Choose a place, then select Navigate.': 'Elige un lugar y pulsa Ir.',
    Navigate: 'Ir',
    'Navigate to selected': 'Ir al lugar elegido',
    'No route': 'Sin ruta',
    'Clear waypoint': 'Quitar ruta',
    Language: 'Idioma',
    'On ✓': 'Activado ✓',
    'Off ✓': 'Desactivado ✓',
    'Keyboard presets': 'Distribuciones de teclado',
    'Key bindings': 'Teclas asignadas',
    'Movement and menu keys': 'Teclas de movimiento y menú',
    'Skills and combat keys': 'Teclas de habilidades y combate',
    'Companion and utility keys': 'Teclas de compañeros y utilidades',
    'Touch controls': 'Controles táctiles',
    'Mouse controls': 'Controles del ratón',
    'Choose an action to change its key. Esc cancels.':
      'Elige una acción para cambiar su tecla. Esc cancela.',
    'Restore default keys': 'Restaurar teclas predeterminadas',
    'Phone layout': 'Disposición táctil',
    'Hold to move': 'Mantener pulsado para moverse',
    'Mouse movement': 'Movimiento con el ratón',
    'Click an enemy to lock on. Hold left for 0.35 seconds and release to approach or walk. Right-click open ground to move. When off, left click commands companion Heal.':
      'Haz clic en un enemigo para fijarlo. Mantén pulsado el botón izquierdo 0,35 segundos y suelta para acercarte o caminar. Haz clic derecho en terreno libre para moverte. Si desactivas la opción, el clic izquierdo ordena curar.',
    'Two thumbs': 'Dos pulgares',
    'Left hand': 'Mano izquierda',
    'HUD style': 'Estilo de interfaz',
    Classic: 'Clásico',
    Adaptive: 'Adaptativo',
    'Adaptive hides skills in town. Touch the lower left in the field to show commands.':
      'Adaptativo oculta habilidades en el pueblo. En el campo, toca abajo a la izquierda para ver las órdenes.',
  });
  Object.assign(spanishText, {
    'iPhone / iPad: Safari → Share → Add to Home Screen → Add.\nAndroid / Chrome: browser menu → Install app or Add to Home screen.':
      'iPhone / iPad: Safari → Compartir → Añadir a pantalla de inicio → Añadir.\nAndroid / Chrome: menú del navegador → Instalar app o Añadir a pantalla de inicio.',
  });
  Object.assign(spanishText, {
    'Choose your training.': 'Elige tu entrenamiento.',
    'Hero skills': 'Habilidades del personaje',
    'Learn or improve your class skills.': 'Aprende o mejora habilidades de tu clase.',
    'Expedition training': 'Entrenamiento de Expedición',
    FREE: 'GRATIS',
    'Group size and field options.': 'Tamaño del grupo y opciones de campo.',
    'Companion training': 'Entrenamiento de compañeros',
    'Bonuses shared with your companions.': 'Bonificaciones compartidas con tus compañeros.',
    'Open skill journal': 'Abrir diario de habilidades',
    'Effects and controls.': 'Efectos y controles.',
    'Higher ranks': 'Rangos superiores',
    'Find the next instructor.': 'Encuentra al siguiente instructor.',
    'Choose a skill to learn or improve.': 'Elige una habilidad para aprender o mejorar.',
    'Training finished here. Back → Higher ranks for the next instructor.':
      'Entrenamiento terminado aquí. Atrás → Rangos superiores para ver al siguiente instructor.',
    'All available skills are at maximum rank.':
      'Todas las habilidades disponibles están al máximo.',
    'Finished here': 'Terminado aquí',
    'Finished with this instructor.': 'Terminado con este instructor.',
    'Need more crowns.': 'Necesitas más coronas.',
    'Expand your group and field options. Training is free.':
      'Amplía tu grupo y las opciones de campo. El entrenamiento es gratis.',
    'Maximum Expedition rank.': 'Rango máximo de Expedición.',
    'Train bonuses shared with your companions.':
      'Entrena bonificaciones compartidas con tus compañeros.',
    'This instructor teaches higher hero-skill ranks.':
      'Este instructor enseña rangos superiores de las habilidades de tu personaje.',
    'Magic combo / beam': 'Combo mágico / rayo',
    'Single slow / frost burst': 'Ralentizar / explosión de escarcha',
    'Basic attack / holy burst': 'Ataque básico / explosión sagrada',
    'Weaken / frontal cleave': 'Debilitar / corte frontal',
    'Arrow combo / rapid triple': 'Combo de flechas / triple rápido',
    'Pin one enemy / volley around a target': 'Inmoviliza a un enemigo / descarga alrededor del objetivo',
    'Companions inherit discipline bonuses and innate stat growth from the current and fallen hero classes, scaled by current hero level and Shared Training rank. Only melee companions inherit Paladin basic block, including its base chance.':
      'Los compañeros heredan las bonificaciones de disciplina y el crecimiento innato de las clases actual y caídas, según el nivel del personaje actual y el rango de Entrenamiento compartido. Solo los compañeros cuerpo a cuerpo heredan el bloqueo de ataques básicos del paladín, incluida su probabilidad inicial.',
  });
  Object.assign(spanishText, {
    'Choose a skill to preview its training.': 'Elige una habilidad para ver su entrenamiento.',
    'Choose a skill. View your current Tap and Charged effects.':
      'Elige una habilidad. Consulta sus efectos normales y cargados actuales.',
    'Tap and Charged share this rank.': 'Normal y cargada comparten este rango.',
    Tap: 'Normal',
    Charged: 'Cargada',
    'Next rank · Preview': 'Siguiente rango · Vista previa',
    'Compare changes and find an instructor.': 'Compara los cambios y encuentra un instructor.',
    'Using skills': 'Usar habilidades',
    'Tap, charge, cooldowns and damage figures.': 'Toques, cargas, recuperación y cifras de daño.',
    'Tap for Normal. Hold at least 0.35s and release for Charged; preparation finishes automatically.':
      'Toca para normal. Mantén al menos 0,35 s y suelta para cargada; la preparación termina automáticamente.',
    Controls: 'Controles',
    'Reading effects': 'Leer los efectos',
    'Damage figures use your current Power, before enemy defenses and situational bonuses. Healing cannot exceed maximum health. Distances use map units.':
      'El daño usa tu Poder actual, antes de defensas y bonificaciones de combate. La curación no supera la salud máxima. Las distancias usan unidades del mapa.',
    'Skill ranks do not shorten cooldowns. Discipline training can.':
      'Los rangos de habilidad no reducen la recuperación. El entrenamiento de disciplinas sí puede.',
    'Learn Rank 1': 'Aprender rango 1',
    'Current rank → next rank': 'Rango actual → siguiente rango',
    'Learn both forms at Rank 1.': 'Aprende ambas versiones en rango 1.',
    'No change at this rank.': 'Sin cambios en este rango.',
    'Only the values that change are shown. Your cooldowns stay the same.':
      'Solo ves los valores que cambian. Los tiempos de recuperación siguen siendo los mismos.',
    'Training unavailable here.': 'Entrenamiento no disponible aquí.',
    'Applies to Tap and Charged.': 'Se aplica a normal y cargada.',
    'Soldiers learn Holy Cleave, Archers learn Piercing Volley and pets gain their charged skill.':
      'Los soldados aprenden Tajo Sagrado, los arqueros aprenden Descarga Perforante y las mascotas obtienen su habilidad cargada.',
    'Your Charmed companions also gain their elite traits.':
      'Tus compañeros encantados también obtienen sus rasgos de élite.',
    'Only Charmed companions trained as Ringleaders gain their elite traits.':
      'Solo los compañeros encantados que entrenaste como cabecillas obtienen sus rasgos de élite.',
    'No further instructor available.': 'No hay otro instructor disponible.',
    Preview: 'Vista previa',
    'Skills use crowns; Expedition training is free. Preview each skill to see what its next rank changes.':
      'Las habilidades cuestan coronas; Expedición es gratis. Consulta cada habilidad para ver qué cambia en su siguiente rango.',
    Cooldown: 'Recuperación',
    'Base damage': 'Daño base',
    'Combo damage': 'Daño del combo',
    'Arrow impact': 'Impacto de la flecha',
    'Damage per snapped thread': 'Daño por hilo roto',
    'Root duration': 'Duración de la inmovilización',
    'Cooldown against captains and bosses': 'Recuperación contra capitanes y jefes',
    'Binding duration when rested': 'Duración sin cansancio',
    'Maximum bound enemies': 'Máximo de enemigos atados',
    'Secondary binding radius': 'Radio de vínculos secundarios',
    'Resonant Shot radius': 'Radio de Disparo resonante',
    'Third-hit splash': 'Daño de área del tercer golpe',
    'Damage per arrow': 'Daño por flecha',
    Arrows: 'Flechas',
    'Enemy damage and healing reduced': 'Reducción del daño y la curación del enemigo',
    'Weaken duration': 'Duración de Debilitar',
    'Weaken stacks': 'Acumulaciones de Debilitar',
    'Area hit / radial knockback': 'Daño en área / empuje radial',
    'Enemy damage taken': 'Daño que recibe el enemigo',
    'Vulnerability duration': 'Duración de vulnerabilidad',
    'Slow duration': 'Duración de Ralentización',
    Reach: 'Alcance',
    Range: 'Alcance',
    'Dash reach': 'Alcance de la embestida',
    'Impact cone angle': 'Ángulo del cono de impacto',
    'Arcane Chain / Chainstorm': 'Cadena Arcana / Tormenta de Cadenas',
    Radius: 'Radio',
    Width: 'Anchura',
    'Incoming damage reduced': 'Daño recibido reducido',
    Duration: 'Duración',
    'Damage vs elites': 'Daño contra élites',
    'Terrain impact (% of basic attack per 50 units blocked)': 'Impacto contra terreno (% del ataque básico por 50 unidades bloqueadas)',
    'Push distance': 'Distancia de empuje',
    'Silence duration': 'Duración de Silencio',
    'Recovery rules': 'Reglas de recuperación',
    'Preparation time': 'Tiempo de preparación',
    'Tap and Charged recover independently.': 'Normal y cargada se recuperan por separado.',
    'Charged starts both recovery timers and requires both to be ready.':
      'La cargada inicia ambas recuperaciones y requiere que ambas estén listas.',
    'Party silence': 'Silencio del grupo',
    'Healing per ally': 'Curación por aliado',
    'Self-healing': 'Autocuración',
    'Impact cone reach': 'Alcance del cono de impacto',
    'Haste duration': 'Duración de Celeridad',
    'Movement speed': 'Velocidad de movimiento',
    'Companion movement': 'Velocidad de movimiento de los compañeros',
    'Companion basic attack speed': 'Velocidad de ataque básico de los compañeros',
    'Primary damage': 'Daño al objetivo principal',
    'Other targets': 'Daño a otros objetivos',
    'Taunt duration': 'Duración de provocación',
    'Boss taunt duration': 'Duración de provocación de jefes',
    'Max targets': 'Máximo de objetivos',
    'Final arrow push': 'Empuje de la última flecha',
    'Damage: first / second / later': 'Daño: primero / segundo / siguientes',
    'Maximum arrows per enemy': 'Máximo de flechas por enemigo',
    'Arrival damage': 'Daño al llegar',
    'Retaliation damage': 'Daño por represalia',
    'Self-heal': 'Autocuración',
    'Party damage reduced': 'Daño al grupo reducido',
    'Ward duration': 'Duración de protección',
    'Companion healing (% max HP)': 'Curación de compañeros (% PV máximos)',
    'New ordinary status resistance': 'Resistencia a nuevos efectos ordinarios',
    'Remaining Slow, Dizzy and Concussion reduced': 'Reducción de Ralentización, Mareo y Conmoción restantes',
    'Sword combo; third hit cleaves': 'Combo de espada; el tercer golpe corta en área',
    'Fire a holy projectile': 'Dispara un proyectil sagrado',
    'Hit one foe to reduce its damage and outgoing healing': 'Golpea a un enemigo para reducir el daño que inflige y la curación que proporciona',
    'Holy Cleave: weaken a frontal group': 'Holy Cleave: debilita enemigos frente a ti',
    'Raise your shield to reduce incoming damage and shorten new Slow and Dizzy effects':
      'Alza el escudo para reducir el daño recibido y acortar los nuevos efectos de Ralentización y Mareo',
    'Concussion duration': 'Duración de Conmoción',
    'New Slow and Dizzy duration and Dizzy delay reduction': 'Reducción de duración de Ralentización y Mareo y de la demora por Mareo',
    'Shield Bash: strike and push a cone': 'Shield Bash: golpea y empuja en cono',
    'No Skill 1 while raised; other damage ×0.6. Tap to lower; cooldown starts on lowering.':
      'Sin Habilidad 1 mientras está alzado; el resto del daño ×0,6. Toca para bajarlo; ahí empieza la recuperación.',
    'Dodgeable holy shot: hit + draw attention': 'Disparo sagrado esquivable: daño y provocación',
    'Grand Judgment: splash + group taunt': 'Grand Judgment: daño en área y provocación grupal',
    'Boss taunt redirects new eligible attacks and specials; committed and fixed patterns remain.':
      'La provocación de jefes redirige nuevos ataques y especiales elegibles; se mantienen los ataques ya iniciados y los patrones fijos.',
    'Damage nearby foes': 'Daña enemigos cercanos',
    'Consecrated Wave: wider damage and weaken': 'Consecrated Wave: más área de daño y debilitar',
    'Rush to a foe and strike': 'Acércate rápidamente a un enemigo y golpea',
    'Vanguard Impact: rush + short push wave': 'Vanguard Impact: avance y onda de empuje corta',
    'Oath Strike: wider damage and radial knockback': 'Oath Strike: más área de daño y empuje radial',
    'Holy area damage, party healing over 3s and immediate ward':
      'Daño sagrado en área, curación del grupo durante 3 s y barrera inmediata',
    'Last Bastion: bigger blast, party healing over 5s, ward and partial cleanse':
      'Último Bastión: más área, curación del grupo durante 5 s, barrera y purificación parcial',
    'Wards resist new Slow, Dizzy, knockback and Concussion. Last Bastion shortens existing Slow, Dizzy and Concussion without refunding debt. No immunity.':
      'Las barreras resisten nuevos efectos de Ralentización, Mareo, empujes y conmociones. Último Bastión acorta la Ralentización, el Mareo y la Conmoción sin devolver deuda de reutilización. Sin inmunidad.',
    'Magic combo; third hit splashes': 'Combo mágico; el tercer golpe daña en área',
    'Arcane Beam: fire a powerful beam': 'Arcane Beam: dispara un rayo potente',
    'Hit and slow one foe': 'Golpea y ralentiza a un enemigo',
    'Frost Burst: damage and slow around the target':
      'Explosión de Escarcha: daño y lentitud alrededor del objetivo',
    'Fast dodgeable bolt: interrupt a prepared special (not basic attacks or Rogue maneuvers) and temporarily suppress that boss or captain skill':
      'Proyectil rápido y esquivable: interrumpe una habilidad especial en preparación (no ataques básicos ni maniobras de pícaro) y bloquea temporalmente esa habilidad del jefe o capitán',
    'Silence Field: block nearby special skills':
      'Campo de Silencio: bloquea habilidades especiales cercanas',
    'The Mage and companions recover 0.75s after release. Enemies inside stay silenced. Unfinished specials pause and resume. Basic attacks still work.':
      'La maga y sus compañeros se recuperan 0,75 s después del lanzamiento. Los enemigos dentro del campo siguen silenciados. Las preparaciones se pausan y luego se reanudan. Los ataques básicos siguen disponibles.',
    'Dodgeable bolt: damage and vulnerability': 'Proyectil esquivable: daño y vulnerabilidad',
    'Arcane Rupture: area damage and vulnerability':
      'Ruptura Arcana: daño en área y vulnerabilidad',
    'Fracture, Rupture and Cataclysm add their vulnerability percentages while active. Each technique refreshes its own duration; Fracture and Rupture recover independently.':
      'Fractura, Ruptura y Cataclismo suman sus porcentajes de vulnerabilidad mientras estén activos. Cada técnica renueva su propia duración; Fractura y Ruptura se recuperan de forma independiente.',
    'Damage enemies around the target, then pull them together and inflict Concussion': 'Daña a los enemigos alrededor del objetivo, los atrae hacia él y causa Conmoción',
    'Force Wave: damage and push enemies away from the Mage. Both forms can cause Concussion.':
      'Ola de Fuerza: daña y aleja a los enemigos de la maga. Ambas formas pueden causar Conmoción.',
    'Ride stone to the target. The target and foes in the cone behind it take full damage, interruption and Weaken. Gain Haste on the first hit.':
      'Avanza sobre una roca hasta el objetivo. Tanto él como los enemigos en el cono a su espalda reciben todo el daño, Interrupción y Debilitar. Ganas Celeridad con el primer impacto.',
    'Arcane Compression: strike one foe at close range. Wither deals a percentage of its maximum HP over time and reduces healing.':
      'Compresión Arcana: golpea de cerca a un enemigo. El marchitamiento le quita un porcentaje de sus PV máximos con el tiempo y reduce la curación que recibe.',
    'An attack without a target waits while other skills can fire. Recall keeps the queue. Menus and pauses stop the timer. Six seconds out of combat, town entry, travel to another zone, death or reload clear the queue.':
      'Un ataque sin objetivo espera mientras se ejecutan otras habilidades. Reagrupar conserva la cola. Los menús y las pausas detienen el contador. La cola se borra tras seis segundos fuera de combate, al entrar al pueblo, cambiar de zona, morir o recargar la partida.',
    'Jump range': 'Alcance de cada salto',
    'Jump to the nearest new foe visible from the previous target.':
      'Salta al enemigo más cercano aún sin alcanzar que sea visible desde el objetivo anterior.',
    'A block reduces that hit’s damage by 75% and stops its effects. The blocker takes the hits meant for other reachable enemies.': 'El bloqueo reduce un 75 % el daño de ese golpe e impide sus efectos. Quien bloquea recibe los golpes destinados a los demás enemigos al alcance.',
    'Chainstorm: hit harder and jump farther. In Waterball, the two forms become Razor Current and Abyssal Torrent.':
      'Tormenta de Cadenas: golpea más fuerte y salta más lejos. En Bola de Agua, las dos formas se convierten en Corriente Cortante y Torrente Abisal.',
    'Move, attack and cast inside Waterball. Damage and Concussion cannot interrupt preparation. Both chains become water jets.':
      'Puedes moverte, atacar y lanzar hechizos dentro de Bola de Agua. Ni el daño ni la Conmoción interrumpen la preparación. Ambas cadenas se convierten en chorros de agua.',
    'Water hits, including redirected hits, add Dizzy and delay recovery. After six stacks, hits only refresh Dizzy. Cataclysm stacks with Fracture and Rupture.':
      'Los impactos de agua, incluidos los redirigidos, acumulan Mareo y retrasan la recuperación. Tras seis acumulaciones solo renuevan el Mareo. Cataclismo se suma a Fractura y Ruptura.',
    'Dizzy duration per hit': 'Duración de Mareo por impacto',
    'Arcane Cataclysm: area damage and brief vulnerability': 'Cataclismo Arcano: daño en área y vulnerabilidad breve',
    'Razor Current / Abyssal Torrent': 'Corriente Cortante / Torrente Abisal',
    'Waterball / Arcane Cataclysm': 'Bola de Agua / Cataclismo Arcano',
    'Arrow combo; third hit fans out': 'Combo de flechas; el tercer golpe se abre en abanico',
    'Rapid Triple Shot: fire three arrows': 'Rapid Triple Shot: dispara tres flechas',
    'Pin one enemy in place. It can still attack, heal and cast, but Silver Thread cannot select it. Aiming at a captain or boss doubles recovery.': 'Clava la sombra de un enemigo al suelo. Aún puede atacar, curar y usar habilidades. Hilo de plata no puede seleccionarlo. Apuntar a un capitán o jefe duplica el tiempo de recuperación.',
    'When Arrow Volley is ready, your next basic shot fires extra arrows at the same enemy and nearby foes. Up to three arrows can hit each enemy.': 'Cuando la Descarga de flechas esté lista, tu próximo disparo básico lanzará flechas adicionales contra el mismo enemigo y los que estén cerca de él. Cada uno puede recibir hasta tres flechas.',
    'Field Treatment': 'Cura de campaña',
    'Automatic care / Party Heal': 'Cura automática / Curación de grupo',
    'The Last Lesson': 'La última lección',
    'Company command / Countermand': 'Mando de la compañía / Contraorden',
    'Primary healing': 'Curación principal',
    'Treatment duration': 'Duración del tratamiento',
    'Lingering ticks': 'Pulsos posteriores',
    'Healing per tick': 'Curación por pulso',
    'Follow-up attackers': 'Atacantes de apoyo',
    'Echoes of Life': 'Ecos de vida',
    'Last Breath': 'Último aliento',
    'Automatically treat one wounded patient over 5 s. Anyone below 30% health takes priority. If you and an ally are both below 30%, you heal first. Each lingering tick restores 5% of the original treatment once per second.':
      'Tratas automáticamente a un herido durante 5 s. Tienen prioridad los heridos con menos del 30 % de salud. Si tú y un aliado están por debajo del 30 %, te curas primero. Después del tratamiento, el paciente recibe un pulso por segundo, cada uno del 5 % de la cura original.',
    'Hold to treat yourself and wounded allies through obstacles over 5 s. Skip patients already in primary care. No lingering ticks. If nobody qualifies, the skill stays ready.':
      'Mantén pulsado para curarte y tratar a tus aliados heridos durante 5 s, incluso tras obstáculos. Se excluye a quienes ya reciben tratamiento principal. No deja pulsos posteriores. Si nadie necesita la cura o puede recibirla, la habilidad sigue disponible.',
    'One primary treatment per patient, regardless of healer. A new treatment can start during lingering ticks without canceling them. Neither skill revives fallen allies.':
      'Cada paciente admite un solo tratamiento principal a la vez, sin importar quién lo cure. Puede recibir otro durante los pulsos posteriores sin perderlos. Ninguna de las dos habilidades revive a los caídos.',
    'Each automatic arrow that hits calls nearby allies to take turns attacking the same foe. Echoes of Life shares part of the HP actually restored by Field Treatment, including lingering ticks, with other wounded allies free of primary treatment. Party Heal does not echo.':
      'Cada flecha automática que acierta hace que los aliados cercanos se turnen para atacar al mismo enemigo. Ecos de vida comparte parte de los PV que realmente restaura Cura de campaña, incluidos sus pulsos, con otros heridos sin tratamiento principal. Curación de grupo no genera ecos.',
    'Countermand reserves your hawk. It strikes once, follows the target and reverses leadership bonuses nearby. Each enemy starting a skill takes a hit, even if interrupted. Basic attacks are safe. If the target dies, the hawk favors your selection, then leaders, healers and nearby foes. Interception resumes on return. Independent recovery.': 'Contraorden reserva tu halcón. Golpea una vez, sigue al objetivo e invierte las bonificaciones de liderazgo cercanas. Golpea a cada enemigo que inicie una habilidad, aunque se interrumpa. Los ataques básicos no provocan represalias. Si el objetivo muere, da prioridad a tu selección, luego a líderes, sanadores y enemigos cercanos. La intercepción se reanuda al volver. Recarga independiente.',
    'Last Breath saves you and each nearby ally once at 1 HP, even when fighting alone. It restores a share of maximum HP over 3 s after any current treatment. You can still take damage.':
      'Último aliento te salva una vez con 1 PV, incluso en solitario. También salva una vez a cada aliado cercano. Restaura parte de los PV máximos durante 3 s al terminar cualquier tratamiento en curso. Sigues expuesto al daño.',
    'Cannot revive fallen companions.': 'No revive compañeros caídos.',
    'Move 30% faster and leave a decoy for enemies targeting you. Only your deliberate skill hits reveal you to each boss or captain you hit. Basic shots, automatic Hawk and allies are safe.':
      'Te mueves un 30 % más rápido y dejas un señuelo para quienes te persiguen. Solo si aciertas con una habilidad manual te descubre el jefe o capitán alcanzado. Los ataques básicos, el halcón automático y los aliados no te delatan.',
    'Decoy duration': 'Duración del señuelo',
    'Companion Rally: nearby allies follow your current target, move faster and speed up basic attacks.':
      'Arenga: los aliados cercanos siguen a tu objetivo actual, se mueven más rápido y aceleran sus ataques básicos.',
    'Switch targets to redirect them. Without a target they fight normally. Healing and survival still take priority.':
      'Cambia de objetivo para dirigirlos. Si no tienes uno, luchan como de costumbre. Curarse, sanar a otros y ponerse a salvo siguen siendo prioritarios.',
    'Hit nearby foes': 'Golpea enemigos cercanos',
    'No enemies in Arrow Rain range.': 'No hay enemigos al alcance de Lluvia de flechas.',
    'Heartseeker / Arrow Rain': 'Buscacorazones / Lluvia de flechas',
    'Time to impact': 'Tiempo hasta el impacto',
    'Heartseeker': 'Buscacorazones',
    'Damage at full HP': 'Daño con todos los PV',
    'Damage at 20% HP or less': 'Daño con un 20 % de PV o menos',
    'Finishing shot / rain around you':
      'Remate / lluvia a tu alrededor',
    'The less HP the enemy has on impact, the harder the arrow hits. Damage peaks at 20% HP or less. Damage and healing already applied count even while the HP bar is moving.':
      'Cuantos menos PV tenga el enemigo al impactar la flecha, más daño recibe. El daño es máximo con un 20 % de PV o menos. Cuentan el daño y las curas ya aplicados, aunque la barra de vida siga moviéndose.',
    'Arrow Rain strikes over obstacles around your release point. Arrows hit whoever stands where they land. Two arrows fall together. Each deals half the damage and can apply one stack of Slow. Move freely after release. A sudden turn can dodge the arrows. No targets, no cooldown.': 'Lluvia de flechas salva obstáculos y cae alrededor del punto de disparo. Las flechas alcanzan a quien esté donde caen. Las dos flechas caen juntas. Cada una inflige la mitad del daño y puede aplicar un nivel de Lentitud. Puedes moverte tras disparar. Un giro brusco permite esquivar las flechas. Sin objetivos, no hay tiempo de recarga.',
    'Push one enemy back on impact and inflict Concussion. You stay in place.':
      'Al impactar, empujas al enemigo y le causas Conmoción. Tú permaneces en tu sitio.',
    'Vaulting Shot fires one arrow and leaps back. You can still take damage. Taut Silver Threads pull at leap speed. All threads snap on landing, even if blocked. Recovers independently.': 'Disparo acrobático lanza una flecha y te hace saltar hacia atrás. Sigues expuesto al daño. Los hilos tensos arrastran al enemigo a la velocidad del salto. Todos se rompen al caer, incluso si algo te impide saltar. Se recarga por separado.',
    'Repelling Shot / Vaulting Shot': 'Disparo repulsivo / Disparo acrobático',
    'Vaulting Shot': 'Disparo acrobático',
    'Maximum leap distance': 'Distancia máxima del salto',
    'Leap duration': 'Duración del salto',
    'The arrow leads a moving target and flies straight through enemies. The first hit deals full damage. Each later hit deals 70% of the previous one. The arrow ignores armor. Obstacles and successful blocks stop it. A blocker takes 25% of the damage for that hit.': 'La flecha anticipa el movimiento del objetivo y atraviesa enemigos en línea recta. El primer impacto inflige todo el daño y cada impacto posterior inflige el 70 % del anterior. La flecha ignora la armadura. Los obstáculos y los bloqueos la detienen. Quien la bloquea recibe el 25 % del daño de ese impacto.',
    'First hit damage': 'Daño del primer impacto',
    'Aim range': 'Alcance al apuntar',
    'Total flight distance': 'Recorrido total',
    'Damage retained per hit': 'Daño que conserva tras cada impacto',
    'Armorbreaker pierces one enemy and reduces its armor for the whole company, including pets. Repeated hits refresh the duration. The reduction never stacks.': 'Rompearmaduras perfora las defensas de un enemigo y reduce su armadura para toda la compañía, incluidas las mascotas. Cada nuevo impacto renueva la duración sin acumular la reducción.',
    'Armorbreaker': 'Rompearmaduras',
    'Armor reduction': 'Reducción de armadura',
    'Armor reduction duration': 'Duración de la reducción de armadura',
  });
  Object.assign(spanishText, {
    'Rest here to heal you and living companions.':
      'Descansa aquí para curarte a ti y a tus compañeros vivos.',
    'Sets your death recovery point. Both refuges share a 90s cooldown.':
      'Fija tu punto de regreso tras morir. Ambos refugios comparten 90 s de recuperación.',
    'Fallen companions: Captain or Barracks.': 'Compañeros caídos: Capitán o Cuartel.',
    'End nearby combat first.': 'Termina el combate cercano primero.',
    'Rest now': 'Descansar ahora',
    'Heal and set your recovery point.': 'Cúrate y fija tu punto de regreso.',
    'Got it': 'Entendido',
    'Close without resting.': 'Cerrar sin descansar.',
  });
  // New player mechanics copy; locked Chronicle passages remain unchanged.
  Object.assign(spanishText, {
    'To the royal aerie': 'Al nido real',
    'To the hatchery': 'Al criadero',
    'Radiant Strike': 'Golpe radiante',
    'Radiant Strike / Radiant Cross': 'Golpe radiante / Cruz radiante',
    'Arcane Beam / Wide Arcane Beam': 'Rayo arcano / Rayo arcano amplio',
    'Mobile music / Rogue and nearby allied protection': 'Música en movimiento / protección de la Pícara y sus aliados cercanos',
    'Silver Thread / Hawk Interception': 'Hilo de plata / Intercepción del halcón',
    'Self-taught from Rank 1; rescued specialists refine it.':
      'Aprendido por tu cuenta desde el rango 1; los especialistas rescatados lo perfeccionan.',
    'Radiant Cross': 'Cruz radiante',
    'Arcane Beam': 'Rayo arcano',
    'Wide Arcane Beam': 'Rayo arcano amplio',
    'Silver Thread': 'Hilo de plata',
    'Hawk Interception': 'Intercepción del halcón',
    'While moving or standing, fire three times at the same foe. If the third arrow hits, Resonant Shot damages other enemies around the impact. Tapping or holding Skill 1 keeps the combo.':
      'En movimiento o en reposo, dispara tres veces al mismo enemigo. Si acierta la tercera flecha, Disparo resonante daña a otros enemigos alrededor del impacto. Tocar o mantener pulsada la habilidad 1 conserva el combo.',
    'Automatic basics': 'Ataques básicos automáticos',
    'Automatic sword combo / holy projectile / Radiant Cross':
      'Combo de espada automático / proyectil sagrado / Cruz radiante',
    'Automatic magic combo / narrow beam / wide beam':
      'Combo mágico automático / rayo estrecho / rayo amplio',
    'Automatic bow combo / Silver Thread / hunting hawk':
      'Combo de arco automático / Hilo de plata / halcón cazador',
    'Fire one focused holy projectile; inflict Concussion on eligible contact': 'Lanza un proyectil sagrado concentrado; inflige Conmoción al impactar a un enemigo elegible',
    'Radiant Cross: approaches the selected or nearest eligible enemy if needed. Each of two pulses has four arms. A block stops only that arm for that pulse.':
      'Cruz radiante: se acerca al enemigo elegible seleccionado o más cercano si es necesario. Cada uno de los dos pulsos tiene cuatro brazos. Un bloqueo solo detiene ese brazo durante ese pulso.',
    'Fire one narrow Arcane Beam': 'Lanza un rayo arcano estrecho',
    'Wide Arcane Beam: hit foes along a broad line until blocked':
      'Rayo arcano amplio: golpea en una línea ancha hasta que alguien lo bloquee',
    'Fire one arrow. Nearby threads favor healers, then leaders, then the nearest foes. Move away to pull or approach to shorten the threads. Only the first foe takes the arrow hit. Each thread snaps for twice that damage. Recasting releases the group and requires new targets.':
      'Dispara una flecha. Los hilos adicionales dan prioridad a sanadores, luego a líderes y después a los enemigos más cercanos. Aléjate para arrastrarlos o acércate para acortar los hilos. Solo el primer enemigo recibe el flechazo. Cada hilo inflige el doble de ese daño al romperse. Si repites la habilidad, sueltas al grupo y debes elegir otros objetivos.',
    'Hold to send the hawk over obstacles. It also intercepts retreats and attacks enemies who cast a heal. Each of the three orders recovers separately. Only manual and anti-healer hits cause Dizzy and Wither. While Dizzy from this hit, the target receives 50% less healing. The hawk must return before flying again.':
      'Mantén pulsado para enviar al halcón por encima de los obstáculos. También intercepta retiradas y ataca a quien lance una cura. Cada orden tiene su propia recarga. Solo los ataques manuales y contra sanadores causan Mareo y Marchitamiento. Mientras dure ese Mareo, el objetivo recibe un 50 % menos de curación. El halcón debe regresar antes de volver a salir.',
    'Attacks independently while moving or standing. Three same-target hits build a finishing splash; Skill 1 Tap and Charged do not reset the combo.':
      'Ataca independientemente en movimiento o en reposo. Tres golpes al mismo enemigo culminan en daño de área; las formas normal y cargada no reinician el combo.',
    'Use your charged attack on a monster. Tap Skill 1 on the upper bar.':
      'Usa tu ataque cargado contra un monstruo. Pulsa la primera habilidad en la barra superior.',
    'Hawk Interception: automatically intercept an eligible retreat when ready; tap the upper bar to launch manually':
      'Intercepción del halcón: intercepta automáticamente una retirada válida cuando está lista. Pulsa la barra superior para lanzarla manualmente.',
    'Basic attacks are automatic. Tap the lower bar for normal skills and the upper bar for charged skills. Preparation finishes automatically.':
      'Los ataques básicos son automáticos. Pulsa la barra inferior para habilidades normales y la superior para las cargadas. La preparación termina automáticamente.',
    'The buttons fill as your skills recover. Tap a recovering skill to queue it. Hold a skill for one second to inspect it. Tap the description to open the Skill journal. Some forms share recovery. A strong hit can interrupt preparation.':
      'Los botones se llenan a medida que se recuperan tus habilidades. Pulsa una habilidad en recuperación para ponerla en cola. Mantén pulsada cualquier habilidad durante un segundo para leer su descripción sin usarla. Toca la descripción para abrir el Diario de habilidades. Algunas formas comparten recuperación. Un golpe fuerte puede interrumpir la preparación.',
    'Automatic Skill 1 basics attack independently. Tap for Normal. Hold at least 0.35s and release for Charged; preparation finishes automatically.':
      'Los ataques básicos automáticos de la habilidad 1 funcionan aparte. Toca para normal. Mantén al menos 0,35 s y suelta para cargada; la preparación termina automáticamente.',
    'Upgraded forms share recovery: Charged starts both timers. Distinct tactical forms recover independently; see the skill journal and button tooltip. On cooldown, tap to queue normal or briefly hold to queue charged. A strong hit can interrupt preparation.':
      'Las formas mejoradas comparten recuperación: la cargada inicia ambos tiempos. Las formas tácticas distintas se recuperan de manera independiente; consulta el diario y la descripción del botón. Toca para poner normal en cola o mantén brevemente para cargada. Un golpe fuerte interrumpe la preparación.',
    'Automatic basics, Tap and Charged use this rank.':
      'Los ataques básicos, la normal y la cargada usan el mismo rango.',
    'Rank 1 is self-taught; rescued specialists refine it.':
      'El rango 1 lo aprendiste por tu cuenta; los especialistas rescatados lo perfeccionan.',
    'Choose a skill to see what it does, how long it takes to recover and what improves at the next rank.':
      'Elige una habilidad para ver qué hace, cuánto tarda en volver a estar disponible y qué mejora al subir de rango.',
    'Also improves automatic basics.': 'También mejora los ataques básicos automáticos.',
    'Basic attack interval': 'Intervalo de ataque básico',
    'Damage per pulse': 'Daño por pulso',
    Pulses: 'Pulsos',
    'Damage per enemy': 'Daño por enemigo',
    'Initial target range': 'Alcance inicial del objetivo',
    'Maximum flight path': 'Recorrido máximo del halcón',
    'Flight speed (units/s)': 'Velocidad de vuelo (unidades/s)',
    'Flight lifetime': 'Duración del vuelo',
    'Dizzy stacks': 'Acumulaciones de Mareo',
    'Dizzy duration': 'Duración del Mareo',
    'Retreat lockout': 'Bloqueo de retirada',
    'Tap ready': 'Normal lista',
    'Charged ready': 'Cargada lista',
    'Retreat interrupted': 'Retirada interrumpida',
  });
  // N1: Only the author's approved bilingual Chronicle pairs may supply this copy.
  const approvedNarrative =
    typeof PrototypeNarration !== 'undefined' ? PrototypeNarration.approved : null;
  const chronicleTranslations = new Map(
    (typeof PrototypeNarration !== 'undefined' ? PrototypeNarration : [])
      .filter((entry) => entry && entry.es)
      .map((entry) => [entry.text, entry.es]),
  );
  const narrativeTranslations = new Map(
    Object.values(approvedNarrative || {}).map((pair) => [pair.en, pair.es]),
  );
  Object.assign(spanishText, {
    'Return to Main Menu': 'Volver al menú principal',
    'Saved Games & Backups': 'Partidas y copias de seguridad',
    'Help & Credits': 'Ayuda y créditos',
    'Try recovery': 'Intentar recuperar',
  });
  // The Journal, rank preview and instructors use the same skill cards.
  Object.assign(spanishText, {
    "Slow, Dizzy, Silence, interruption and protection": "Ralentización, mareo, silencio, interrupción y protección",
    "Teacher ranks · companion skills": "Rangos de los instructores · habilidades de tus compañeros",
    "Maximum rank": "Rango máximo",
    "Mira the Village Instructor": "Mira, instructora de la aldea",
    "Sela the Marsh Instructor": "Sela, instructora de las Marismas",
    "Orin the Highland Instructor": "Orin, instructor de las tierras altas",
    "Lyss the Advanced Instructor": "Lyss, instructora avanzada",
    "Tovan the Final Instructor": "Tovan, instructor final",
    "This rank applies to both the normal and charged forms.": "Este rango se aplica tanto a la forma normal como a la cargada.",
    "You need an enemy in reach. You and nearby companions keep the bonus even if you move apart. Against a boss or captain, start charging after the fight begins or the charged damage will be deflected.": "Necesitas un enemigo a tu alcance. Tú y tus compañeros cercanos conservan la bonificación aunque se separen. Contra un jefe o capitán, empieza a cargar cuando ya estés en combate. Si lo haces antes, el enemigo desviará el daño de la forma cargada.",
    "Your companions keep the bonus if they move away after you play.": "Tus compañeros conservan la bonificación aunque se alejen después de que toques.",
    "Play while the enemy is preparing an attack. The charged form also silences ordinary enemies. They can still use basic attacks. Bosses and captains resist the silence.": "Toca mientras el enemigo prepara el ataque. La forma cargada también silencia a los enemigos comunes, que aún pueden usar ataques básicos. Los jefes y los capitanes resisten el silencio.",
    "Both fields follow you and can overlap. Companions benefit even if they enter after activation. They lose the benefit as soon as they leave. You can start a fight with a boss using the violet field.": "Las dos zonas te siguen y pueden superponerse. Tus compañeros reciben el beneficio aunque entren después. En cuanto salen, lo pierden. Puedes iniciar el combate contra un jefe con la zona violeta.",
    "Play just after the enemy uses a skill. Once the skill is ready, it is too late to delay it.": "Toca justo después de que el enemigo use una habilidad. Si ya la tiene lista, no podrás retrasarla.",
    "Even if you cannot push an enemy back, you can still weaken it.": "Aunque no puedas hacer retroceder a un enemigo, puedes debilitarlo.",
    "Last Laugh keeps ordinary enemies from using special skills. Bosses and captains are immune to this silence. Against a boss or captain, start charging after the fight begins or the charged damage will be deflected.": "Last Laugh impide que los enemigos comunes usen habilidades especiales. Los jefes y los capitanes son inmunes a este silencio. Contra un jefe o capitán, empieza a cargar cuando ya estés en combate. Si lo haces antes, el enemigo desviará el daño de la forma cargada.",
    "Third-hit splash reach": "Alcance del tercer golpe",
    "Third-hit cleave angle": "Ángulo de barrido del tercer golpe",
    "Sundering Strike": "Golpe Hendidor",
    "Shield Stance": "Postura de Escudo",
    "Defense / shield knockback": "Defensa / empuje con el escudo",
    "Judgment": "Juicio",
    "Taunt / group taunt": "Provocación individual / en grupo",
    "Holy Area": "Área Sagrada",
    "Area hit / weakening wave": "Daño en área / onda debilitante",
    "Vanguard Rush": "Avance de Vanguardia",
    "Approach / impact push": "Acercamiento / empuje al impactar",
    "Holy Assault": "Asalto Sagrado",
    "Sanctuary Oath": "Juramento del Santuario",
    "Party ward / Last Bastion": "Protección del grupo / Último Bastión",
    "Frost Bolt": "Proyectil de Escarcha",
    "Spell Interrupt": "Interrupción de Hechizo",
    "Interrupt / silence field": "Interrupción / campo de silencio",
    "Boss or captain skill suppression": "Tiempo que el jefe o capitán queda sin poder usar esa habilidad",
    "Other interrupt recovery": "Tiempo de recuperación de los demás enemigos",
    "Arcane Fracture": "Fractura Arcana",
    "Vulnerability / group rupture": "Vulnerabilidad individual / en grupo",
    "Implosion": "Implosión",
    "Implosion / Force Wave": "Implosión / Ola de Fuerza",
    "Pull together / push away": "Atracción / empuje",
    "Earth Surge": "Embestida de Tierra",
    "Earth Surge / Arcane Compression": "Embestida de Tierra / Compresión Arcana",
    "Arcane Chain": "Cadena Arcana",
    "Chain / wider chainstorm": "Cadena / tormenta de mayor alcance",
    "Waterball": "Bola de Agua",
    "Mobile defense / area burst": "Defensa móvil / explosión en área",
    "Shadow Pin": "Sombra clavada",
    "Self-Heal": "Curación Propia",
    "Personal / party healing": "Curación propia / del grupo",
    "Shadow Step / Rally": "Paso sombrío / Arenga",
    "Shadow Step": "Paso sombrío",
    "Decoy / companion rally": "Señuelo / arenga a tus compañeros",
    "Arrow Volley": "Descarga de flechas",
    "Repelling Shot": "Disparo repulsivo",
    "Push / backward leap": "Empujón / salto hacia atrás",
    "Piercing Arrow": "Flecha perforante",
    "Line shot / Armorbreaker": "Disparo en línea / Rompearmaduras",

    "Bell burst / basic-damage refrain for Rogue and companions": "Campanada / mejora de los ataques básicos del grupo",
    "Primary combo damage": "Daño al objetivo principal por golpe",
    "Secondary combo damage": "Daño a cada objetivo secundario por golpe",
    "Reach / normal pulse radius": "Alcance y radio de la campanada",
    "Third-hit pulse radius": "Radio de la tercera campanada",
    "Critical-only self / ally basic-damage bonus": "Bonificación al daño básico del grupo tras un crítico",
    "Critical-only boon duration": "Duración de la bonificación tras un crítico",
    "Perform a self-centered pulse, harming foes and boosting Rogue's and nearby allies' basics": "La campanada daña a los enemigos cercanos y mejora tus ataques básicos y los de tus compañeros en el área.",
    "Area radius": "Radio",
    "Maximum enemy hits": "Máximo de enemigos alcanzados",
    "Your / companion basic-hit bonus": "Bonificación al daño básico del grupo",
    "Your / companion boon duration": "Duración de la bonificación del grupo",
    "Critical boon duration": "Duración de la bonificación con un crítico",
    "Raise a Racket: larger self-centered pulse, stronger basics for Rogue and nearby allies": "Raise a Racket llega más lejos y aumenta aún más el daño de tus ataques básicos y los de tus compañeros cercanos.",
    "Slow / Quickstep": "Ralentización / paso ligero",
    "Maximum hostile targets": "Máximo de enemigos",
    "Your / companion boon": "Duración del beneficio para el grupo",
    "Dizzy": "Mareo",
    "Dizzy duration": "Duración del Mareo",
    "Enemy Dizzy": "Mareo del enemigo",
    "Dizzy per pulse": "Mareo por pulso",
    "Enemy Slow": "Duración de la ralentización",
    "Your / companion movement": "Velocidad de movimiento del grupo",
    "Your / companion cooldown recovery": "Velocidad de recuperación de habilidades del grupo",
    "Critical enemy Slow": "Ralentización con un crítico",
    "Can't Dance: wider Dizzy and stronger movement/recovery for Rogue and nearby allies": "Can't Dance causa Mareo, abarca más terreno y aumenta aún más la velocidad de movimiento y de recuperación de habilidades del grupo.",
    "Interrupt / preparation protection": "Interrupción / protección durante la preparación",
    "Interrupt foes and protect Rogue's and nearby allies' charged preparations": "Interrumpes los ataques que se están preparando y proteges la preparación de tus habilidades cargadas y las de tus compañeros cercanos.",
    "Interrupted enemy cooldown": "Recuperación mínima tras la interrupción",
    "Silence against ordinary enemies": "Silencio contra enemigos comunes",
    "Your / companion cast protection": "Protección durante la preparación",
    "Critical interrupt cooldown": "Recuperación mínima tras una interrupción crítica",
    "Critical enemy Silence": "Silencio con un crítico",
    "Enemy wither / Rogue and allied Mending": "Daño y curación a lo largo del tiempo",
    "Total Wither damage": "Daño total de marchitamiento",
    "Wither duration": "Duración del marchitamiento",
    "Enemy healing reduced": "Reducción de la curación enemiga",
    "Total healing per recipient": "Curación total por persona",
    "Other incoming heals increased": "Aumento de la curación recibida de otras fuentes",
    "Total healing on a critical": "Curación total con un crítico",
    "Rotten Chorus: stronger wither and healing benefits for Rogue and nearby allies": "Rotten Chorus aumenta el daño a los enemigos y la curación que reciben tú y tus compañeros cercanos.",
    "The golden field slows enemies. The Rogue and companions inside it resist Slow and Dizzy.": "La zona dorada ralentiza a los enemigos. Dentro de ella, la Ralentización y el Mareo les afectan menos a ti y a tus compañeros.",
    "Slow per pulse": "Ralentización por pulso",
    "Inside Slow and Dizzy resistance": "Resistencia a Ralentización y Mareo dentro de la zona",
    "Inside received damage reduction": "Reducción del daño recibido dentro de la zona",
    "Damage per field pulse": "Daño por pulso",
    "Maximum active fields": "Máximo de zonas activas",
    "Briar Boogie inflicts Dizzy and damages enemies. The Rogue and companions inside the wider violet field resist Slow and Dizzy and take less damage.": "Briar Boogie crea una zona violeta más amplia que daña y causa Mareo a los enemigos. Dentro de ella, tú y tus compañeros reciben menos daño y la Ralentización y el Mareo les afectan menos.",
    "Critical damage reduction": "Reducción del daño con un crítico",
    "Cooldown debt / Borrowed Time": "Retraso de habilidades enemigas / recuperación del grupo",
    "Enemy cooldown debt": "Tiempo añadido a la recuperación del enemigo",
    "Your / companion special recovery": "Velocidad de recuperación de las habilidades especiales del grupo",
    "Critical cooldown debt": "Tiempo añadido con un crítico",
    "Time Out delays enemies longer and helps the Rogue and nearby allies recover their special skills faster.": "Time Out prolonga el retraso y permite que tú y tus compañeros cercanos recuperen antes sus habilidades especiales.",
    "Push + Weaken / Firm Footing": "Empuje y debilitamiento / aumento del daño del grupo",
    "Displace and weaken foes; bolster Rogue's and nearby allies' strikes": "Empujas y debilitas a los enemigos. Tú y tus compañeros cercanos hacen más daño.",
    "Enemy push": "Distancia de empuje",
    "Enemy Weaken": "Duración del debilitamiento",
    "Your / companion outgoing damage": "Aumento del daño del grupo",
    "Critical outgoing damage bonus": "Aumento del daño del grupo con un crítico",
    "Panic Party: wider shove/Weaken and stronger Rogue and ally damage": "Panic Party empuja y debilita a más distancia y aumenta aún más el daño que hacen tú y tus compañeros cercanos.",
    "Critical Weaken duration": "Duración del debilitamiento con un crítico",
    "Enemy blast / Rogue and allied Finale": "Explosión / mejora de críticos y habilidades especiales",
    "Enemy damage per hit": "Daño por enemigo",
    "Your / companion critical chance": "Probabilidad de crítico del grupo",
    "Your / companion special damage": "Daño de las habilidades especiales del grupo",
    "Each bell strike can hit your target and two nearby enemies. The third reaches farther and can hit five in all. A critical hit briefly boosts basic attacks for the Rogue and nearby companions. Charm has a 12% chance on eligible primary contact before damage, even on a would-be killing blow.": "Cada campanada puede alcanzar a tu objetivo y a dos enemigos más. La tercera llega más lejos y alcanza hasta cinco en total. Un crítico mejora por unos instantes tus ataques básicos y los de tus compañeros cercanos. Si puedes encantar al objetivo principal, tienes un 12 % de probabilidad de hacerlo antes de causarle daño, incluso si el golpe iba a matarlo.",
    "Slow nearby enemies. The Rogue and nearby companions move faster and recover skills sooner.": "Ralentizas a los enemigos cercanos. Tú y tus compañeros en el área se mueven más rápido y recuperan antes sus habilidades.",
    "Enemies lose health over time and receive less healing. The Rogue and nearby companions regain health and receive more healing.": "Los enemigos pierden vida y reciben menos curación. Tú y tus compañeros cercanos recuperan vida y reciben más curación.",
    "Delay enemy skills that are still recovering. The Rogue and nearby companions recover special skills faster.": "Retrasas las habilidades enemigas que están en recuperación. Tú y tus compañeros cercanos recuperan antes las habilidades especiales.",
    "Damage nearby enemies. The Rogue and nearby companions gain critical chance and deal more damage with special skills.": "Dañas a los enemigos cercanos. Aumentan la probabilidad de crítico y el daño de las habilidades especiales de todo el grupo en el área.",
    "Last Laugh deals more damage, silences ordinary enemies and strengthens the bonuses for the Rogue and nearby companions.": "Last Laugh causa más daño, silencia a los enemigos comunes y mejora aún más los críticos y las habilidades especiales del grupo.",
    "Shut the Band Up reaches farther, silences ordinary enemies and protects the Rogue and nearby companions longer.": "Shut the Band Up llega más lejos, silencia a los enemigos comunes y prolonga la protección del grupo.",
    "Field duration": "Duración de la zona musical",
    "The damage and healing shown are spread over the whole song. You cannot revive a fallen companion. Against a boss or captain, start charging after the fight begins or the charged damage will be deflected.": "El daño y la curación se reparten a lo largo de la canción. Las cifras corresponden al total. No puedes revivir a un compañero caído. Contra un jefe o capitán, empieza a cargar cuando ya estés en combate. Si lo haces antes, el enemigo desviará el daño de la forma cargada."
  });
  Object.assign(spanishText, {
    'Abduction cuts off leader auras and new healing from allies. Self-healing and ongoing care continue.': 'Secuestro anula las auras de liderazgo y bloquea nuevas curas de aliados. Las curas propias y las que ya están en curso continúan.',
    'Armorbreaker works equally against captains and bosses. It helps attacks that check armor. Piercing Arrow already ignores armor.': 'Rompearmaduras reduce el mismo porcentaje de armadura a capitanes y jefes. Beneficia a los ataques que tienen en cuenta la armadura. Flecha perforante ya la ignora.',
    'Shadow Pin / Arrow Volley': 'Sombra clavada / Descarga de flechas',
    'Field Treatment / Party Heal': 'Cura de campaña / Curación de grupo',
    'Party Heal': 'Curación de grupo',
    'Shadow Step / Companion Rally': 'Paso sombrío / Arenga',
    'Companion Rally': 'Arenga',
    'Companion command': 'Orden a los compañeros',
    'Shadow Step / Vaulting Shot': 'Paso sombrío / Disparo acrobático',
    'Repelling Shot / Armorbreaker': 'Disparo repulsivo / Rompearmaduras',
    'Learn Companion Rally at Rank 1.': 'Aprende Arenga de rango 1.',
    'Arrow Rain': 'Lluvia de flechas',
    'Piercing Arrow / Armorbreaker': 'Flecha perforante / Rompearmaduras',
    'The Last Lesson / Countermand': 'La última lección / Contraorden',
    'Countermand': 'Contraorden',
    'Click below for normal skills or above for charged skills. Hover for details. Click the description to open the Skill journal. You can also tap a skill key for normal or hold and release it for charged.':
      'Haz clic abajo para usar habilidades normales o arriba para las cargadas. Pasa el cursor para ver los detalles. Haz clic en la descripción para abrir el Diario de habilidades. También puedes pulsar la tecla para la normal o mantenerla pulsada y soltarla para la cargada.',
    'Click a recovering skill to queue it. The buttons fill as skills recover. Some forms share recovery. A strong hit can interrupt preparation.':
      'Haz clic en una habilidad en recarga para encolarla. Los botones se llenan al recargarse. Algunas formas comparten recarga. Un golpe fuerte puede interrumpir la preparación.',
    'Automatic': 'Automática',
    'Field Treatment and Arrow Volley work automatically. You decide when to use Party Heal. The hawk must return before flying again.':
      'Cura de campaña y Descarga de flechas se activan automáticamente. Tú decides cuándo usar Curación de grupo. El halcón debe regresar antes de volver a salir.',
    'Recovery times include your Ranger passive and training. Raising a skill rank does not shorten them.':
      'Los tiempos de recarga ya incluyen la pasiva del explorador y el entrenamiento. Subir el rango de una habilidad no acorta su recarga.',
    'Binding with one Tired stack': 'Vínculo con un nivel de Cansancio',
    'Binding with two Tired stacks': 'Vínculo con dos niveles de Cansancio',
    'Total including lingering healing': 'Curación total con los pulsos posteriores',
    'Emergency treatment duration': 'Duración de la cura de emergencia',
  });
  function translateSegment(piece) {
    // Rank previews join two formatted values. Translate both sets of units.
    if (/^\d+(?:\.\d+)?(?: HP|% bonus|% max HP)/.test(piece))
      return piece.replaceAll(' HP before defenses', ' PV antes de las defensas')
        .replaceAll('% max HP', '% de los PV máximos')
        .replaceAll('% bonus', '% adicional').replaceAll(' HP', ' PV');
    if (chronicleTranslations.has(piece)) return chronicleTranslations.get(piece);
    // Announcement index titles use a 64-character preview of the original card.
    const chroniclePreview =
      typeof PrototypeNarration !== 'undefined'
        ? PrototypeNarration.find((entry) => entry?.es && entry.text.slice(0, 64) === piece)
        : null;
    if (chroniclePreview) return chroniclePreview.es.slice(0, 64);
    // Earned dungeon/interior/landmark and ending previews also use the
    // manuscript's Spanish words rather than truncating English mid-sentence.
    const approvedPreview = Object.values(approvedNarrative || {}).find(
      (pair) => pair.en.slice(0, 64) === piece,
    );
    if (approvedPreview) return approvedPreview.es.slice(0, 64);
    if (piece === 'The Crown Foundry') return 'La Fundición de la Corona';
    if (piece === 'Leave the Crown Foundry') return 'Salir de la Fundición de la Corona';
    const ferryPassage = Campaign.rules.tidalFerryPassage;
    if (ferryPassage && piece.startsWith(ferryPassage))
      return spanishText[ferryPassage] + piece.slice(ferryPassage.length);
    // The optional Codices carry author-supplied English and Spanish copy.
    for (const book of Object.values(Campaign.rules.criticalCodices || {})) {
      if (piece === book.name) return book.nameEs;
      if (piece === book.description) return book.descriptionEs;
      if (piece === book.name + ' has already been studied.')
        return book.nameEs + ' ya se ha estudiado.';
      const prefix = 'Learned ' + book.name + ' · ';
      if (piece.startsWith(prefix))
        return (
          'Aprendido ' +
          book.nameEs +
          ' · ' +
          piece
            .slice(prefix.length)
            .replace('Codices of the Unforeseen', 'Códices de lo Imprevisto')
        );
    }
    // Level-up learning cues are dynamic; translate their current numeric value,
    // without changing the Campaign's authored event or milestone mechanics.
    const levelGrowth =
      /^Level (\d+)! (Fortitude|Agility|Arcane Power|Mischief) improved\. Training point available\.$/.exec(
        piece,
      );
    if (levelGrowth)
      return (
        '¡Nivel ' +
        levelGrowth[1] +
        '! ' +
        { Fortitude: 'Fortaleza', Agility: 'Agilidad', Mischief: 'Travesura', 'Arcane Power': 'Poder arcano' }[
          levelGrowth[2]
        ] +
        ' mejorado. Tienes un punto de talento.'
      );
    if (/^LEVEL \d+$/.test(piece)) return piece.replace('LEVEL ', 'NIVEL ');
    if (piece === 'Training point available') return 'Punto de entrenamiento disponible';
    const searchParty = /^Search party sent toward (.+?)\./.exec(piece);
    if (searchParty) return 'Grupo de búsqueda en camino a ' + tr(searchParty[1]) +
      '. Escolta a tus compañeros hasta que encuentren el tributo.';
    const foundTribute = /^Scouts located Dark Lord Tribute at (.+?)\./.exec(piece);
    if (foundTribute && ['Mill pond', 'Mill bridge'].includes(foundTribute[1]))
      return 'Tus compañeros encontraron el tributo del Dark Lord en ' + tr(foundTribute[1]) + '.';
    if (/^Search /.test(piece)) return piece.replace('Search ', 'Investigar ');
    if (/^(Learn|Train) /.test(piece) && !spanishText[piece]) {
      const name = piece.slice(6);
      if (Object.prototype.hasOwnProperty.call(spanishText, name))
        return (piece.startsWith('Learn ') ? 'Aprender ' : 'Entrenar ') + spanishText[name];
      return piece
        .replace(/^Learn /, 'Aprender ')
        .replace(/^Train /, 'Entrenar ')
        .replace('Expedition Skill', 'Expedición');
    }
    if (/^Expedition Skill/.test(piece)) return piece.replace('Expedition Skill', 'Expedición');
    if (/^Rank /.test(piece)) return piece.replace('Rank ', 'Rango ');
    if (/^Instructor limit: Rank /.test(piece))
      return piece.replace('Instructor limit: Rank ', 'Límite del instructor: rango ');
    if (/^Skill \d+$/.test(piece)) return piece.replace('Skill ', 'Habilidad ');
    if (/^\d+% inheritance/.test(piece)) return piece.replace('inheritance', 'herencia');
    if (/^Next instructor: /.test(piece))
      return 'Siguiente instructor: ' + tr(piece.slice('Next instructor: '.length));
    if (/% bonus/.test(piece)) return piece.replaceAll('% bonus', '% adicional');
    if (/^Next: /.test(piece)) return piece.replace('Next: ', 'Siguiente: ');
    if (/^Visit /.test(piece)) return piece.replace('Visit ', 'Visita a ');

    if (/^Crowns \d+/.test(piece)) return piece.replace('Crowns ', 'Coronas ');
    if (/^Stored: /.test(piece)) return piece.replace('Stored: ', 'Guardados: ');
    if (/^Equipped weapon: /.test(piece))
      return piece.replace('Equipped weapon: ', 'Arma equipada: ').replace('tier ', 'nivel ');
    if (/^Equipped armor: /.test(piece))
      return piece.replace('Equipped armor: ', 'Armadura equipada: ').replace('tier ', 'nivel ');
    if (/^(Weapon|Armor) reforge: /.test(piece))
      return piece
        .replace('Weapon reforge: ', 'Reforja de arma: ')
        .replace('Armor reforge: ', 'Reforja de armadura: ');
    if (/^Camera \d+%/.test(piece)) return piece.replace('Camera ', 'Cámara ');

    if (/^Local death loss: /.test(piece))
      return piece.replace('Local death loss: ', 'Pérdida local al caer: ');
    if (/^With you /.test(piece)) return piece.replace('With you ', 'Contigo ');
    if (/^Resting /.test(piece)) return piece.replace('Resting ', 'En reserva ');
    if (/^Fallen /.test(piece)) return piece.replace('Fallen ', 'Caídos ');
    if (/^Local group cap /.test(piece))
      return piece.replace('Local group cap ', 'Límite local del grupo ');
    if (/^[0-9]+([/][0-9]+)? owned$/.test(piece)) return piece.replace('owned', 'poseídos');
    if (/^[0-9]+ types$/.test(piece)) return piece.replace('types', 'tipos');
    if (/^[Ee]mployed /.test(piece)) return piece.replace(/^[Ee]mployed /, 'Contratados ');
    if (/^Rest /.test(piece))
      return piece.replace('Rest ', 'Descansar ').replace('Soldier', 'Soldado');
    if (/^Add .+ to group$/.test(piece))
      return piece
        .replace('Add ', 'Añadir ')
        .replace(' to group', ' al grupo')
        .replace('Soldier', 'Soldado');
    if (/^Progress /.test(piece)) return piece.replace('Progress ', 'Progreso ');
    if (/^\d+\/\d+ unlocked$/.test(piece)) return piece.replace('unlocked', 'desbloqueadas');
    if (/^Inspired by /.test(piece)) return piece.replace('Inspired by ', 'Inspirado en ');

    if (Object.prototype.hasOwnProperty.call(spanishText, piece)) return spanishText[piece];
    const thornLore =
      'Thornfang once served as a Crown wilderness scout. He takes Mira from his temporary southern den through the southern footbridge, the Forest Crypt perimeter, Skeleton watch, the northern freight crossing and Goblin territory. They avoid Millhaven. Mira performs paid but compulsory inspections. When the winter estate is finished and its inhabitants can keep it secure, he intends to return to his distant home.';
    if (
      piece.startsWith('Fresh pawprints mark this nearby path. Follow their direction. ') &&
      piece.endsWith(thornLore)
    )
      return (
        spanishText['Fresh pawprints mark this nearby path. Follow their direction.'] +
        ' ' +
        spanishText[thornLore]
      );
    const patrolLead =
      /^(Thornfang’s patrol is heading toward|Last word puts Thornfang near) (.+)\.$/.exec(piece);
    if (patrolLead)
      return spanishText[patrolLead[1]] + ' ' + (spanishText[patrolLead[2]] || patrolLead[2]) + '.';
    const miraWaiting =
      /^Thornfang was defeated\. Mira waits near (.+)\. Your journal can guide you to her last known waiting place\.$/.exec(
        piece,
      );
    if (miraWaiting)
      return (
        'Thornfang ha sido derrotado. Mira espera cerca de ' +
        (spanishText[miraWaiting[1]] || miraWaiting[1]) +
        '. Tu diario te guiará a su última ubicación conocida.'
      );
    if (/^One available companion goes away for /.test(piece))
      return piece
        .replace(
          'One available companion goes away for ',
          'Un compañero disponible se ausenta durante ',
        )
        .replace(
          ' minutes of active play. Reserves can go. Tribute is delivered automatically on return.',
          ' minutos de juego activo. Los compañeros en reserva pueden ir. El tributo se entrega automáticamente al regresar.',
        );
    if (/^Cancel queued (recovery|treatment)$/.test(piece))
      return piece
        .replace('Cancel queued recovery', 'Cancelar recuperación en cola')
        .replace('Cancel queued treatment', 'Cancelar tratamiento en cola');
    if (/^Basic Barracks recovery queue: \d+\/3\.$/.test(piece))
      return piece.replace('Basic Barracks recovery queue: ', 'Cola del cuartel básico: ');
    if (/^Full Barracks recovery queue: \d+ \(no limit\)\.$/.test(piece))
      return piece
        .replace('Full Barracks recovery queue: ', 'Cola del cuartel completo: ')
        .replace('(no limit)', '(sin límite)');
    if (/^Recovery page \d+\/\d+$/.test(piece))
      return piece.replace('Recovery page ', 'Página de recuperación ');
    if (/^Queued #\d+$/.test(piece)) return piece.replace('Queued #', 'En cola #');
    if (/^Queued recoveries: /.test(piece))
      return piece.replace('Queued recoveries: ', 'Recuperaciones en cola: ');
    if (/^Queued (recovery|treatment): /.test(piece))
      return piece
        .replace('Queued recovery: ', 'Recuperación en cola: ')
        .replace('Queued treatment: ', 'Tratamiento en cola: ')
        .replace(': Hero', ': Personaje');
    if (/^Cancel queued (Soldier|Ranger)/.test(piece))
      return piece.replace('Cancel queued ', 'Cancelar en cola: ').replace('Soldier', 'Soldado');
    if (/^Queued recruitment: /.test(piece))
      return piece
        .replace('Queued recruitment: ', 'Reclutamiento en cola: ')
        .replace('Soldier', 'Soldado');
    if (/^\d+(?:\/\d+)? crowns$/.test(piece)) return piece.replace('crowns', 'coronas');
    if (/^Recruit (Soldier|Ranger)(?: · \d+ crowns)?$/.test(piece))
      return piece
        .replace('Recruit ', 'Reclutar ')
        .replace('Soldier', 'Soldado')
        .replace('crowns', 'coronas');
    if (/^Treat wounds/.test(piece))
      return piece.replace('Treat wounds', 'Curar heridas').replace('crowns', 'coronas');
    if (/^Recover (?!fallen companion|Dark Lord)/.test(piece))
      return piece.replace('Recover ', 'Recuperar ');
    if (/^Recover fallen companion/.test(piece))
      return piece
        .replace('Recover fallen companion', 'Recuperar compañero caído')
        .replace('crowns', 'coronas');
    if (/^Establish Basic Barracks/.test(piece))
      return piece
        .replace('Establish Basic Barracks', 'Establecer cuartel básico')
        .replace('crowns', 'coronas')
        .replace('FREE', 'GRATIS');
    if (/^Need \d+ crowns/.test(piece))
      return piece.replace('Need ', 'Necesitas ').replace('crowns', 'coronas');
    if (/^(\d+) crowns \/ (\d+) XP/.test(piece)) return piece.replace('crowns', 'coronas');
    if (/^\d+\/\d+ (supplies recovered|outdoor enemies|places discovered)/.test(piece))
      return piece
        .replace('supplies recovered', 'suministros recuperados')
        .replace('outdoor enemies', 'enemigos al aire libre')
        .replace('places discovered', 'lugares descubiertos')
        .replace('explore naturally', 'explora el mundo');
    if (/^\d+\/\d+ night wraiths/.test(piece))
      return piece
        .replace('night wraiths', 'wraiths nocturnos')
        .replace('shore observed', 'costa observada')
        .replace('observe Lantern Shore after dark', 'observa Lantern Shore de noche');
    if (/^Navigate · /.test(piece)) return piece.replace('Navigate · ', 'Ir a · ');
    if (/^Return to /.test(piece)) return piece.replace('Return to ', 'Regresar a ');
    if (/^Awakening · /.test(piece))
      return piece.replace('Awakening', 'Despertar').replace('defeated', 'derrotados');
    // Quest summaries reach this translator one middle-dot segment at a time.
    if (/^\d+\/\d+ rescued$/.test(piece)) return piece.replace('rescued', 'rescatados');
    if (piece === 'Captive freed') return 'Rescate completado';
    if (piece.endsWith(' still captive'))
      return 'Pendiente de rescate: ' + piece.split(' still captive')[0].split(' the ')[0];
    if (piece === 'clear courtyard guardians') return 'Derrota a los guardianes del patio.';
    if (piece === 'clear the field dungeon guardians') return 'Derrota a los guardianes de la mazmorra.';
    if (/^Specialists rescued · /.test(piece))
      return piece
        .replace('Specialists rescued', 'Especialistas rescatados')
        .replace('Next:', 'Siguiente:');
    if (/^.* specialists \d+\/\d+/.test(piece))
      return piece.replace('specialists', 'especialistas').replace('rescued', 'rescatados');
    if (/^Rescue /.test(piece))
      return piece
        .replace('Rescue ', 'Rescata a ')
        .replace(' from ', ' de ')
        .replace(' in ', ' en ');
    if (/^New (Normal|Nightmare|Developer) adventure/.test(piece))
      return piece.replace('New ', 'Nueva aventura ');
    return piece;
  }
  function tr(value) {
    if (typeof value === 'string' && value.startsWith('TUTORIAL · ') && platform.mode === 'phone')
      return 'TUTORIAL · ' + tr(value.slice('TUTORIAL · '.length));
    if (typeof value === 'string' && /^Hold to (send the hawk|treat yourself)/.test(value)) {
      const translated = language === 'es' ? spanishText[value] : value;
      return (translated || value).replace(/^Hold to send/, 'Send').replace(/^Hold to treat/, 'Treat')
        .replace(/^Mantén pulsado para curarte/, 'Cúrate').replace(/^Mantén pulsado para enviar/, 'Envía');
    }
    if (language !== 'es' || typeof value !== 'string') return value;
    if (Object.prototype.hasOwnProperty.call(spanishText, value)) return spanishText[value];
    // Tutorial HUD composes stage text at runtime; translate the stage as a
    // whole so its bilingual instructions do not fragment around separators.
    if (value.startsWith('COMPANIONS · '))
      return 'COMPAÑEROS · ' + tr(value.slice('COMPANIONS · '.length));
    if (value.startsWith('FIELD BASE · '))
      return 'BASE DE CAMPO · ' + tr(value.slice('FIELD BASE · '.length));
    if (value.startsWith('TUTORIAL · '))
      return 'TUTORIAL · ' + tr(value.slice('TUTORIAL · '.length));
    if (value === "Recover 2 caches from Scornfang's Treasury; clear courtyard guardians") return 'Derrota a los guardianes del patio y recupera 2 escondites del tesoro de Scornfang.';
    if (value === 'Clear the courtyard guardians to enter the Treasury.') return 'Derrota a los guardianes del patio para entrar al tesoro.';
    const loss = /^(\d+) crowns lost\. Recover (\d+) accumulated crowns at (.+)\. Your progress is safe\.$/.exec(value);
    if (loss) return 'Perdiste ' + loss[1] + ' coronas. Puedes recuperar las ' + loss[2] +
      ' coronas acumuladas en ' + tr(loss[3]) + '. Tu progreso está a salvo.';
    if (chronicleTranslations.has(value)) return chronicleTranslations.get(value);
    if (narrativeTranslations.has(value)) return narrativeTranslations.get(value);
    // Archive answers can append live, rule-derived figures to an approved
    // historical passage. Replace ONLY the exact authored substring.
    let localized = value;
    for (const [en, es] of narrativeTranslations)
      if (localized.includes(en)) localized = localized.replace(en, es);
    if (localized !== value) return localized;
    return value
      .split('\n')
      .map((line) => line.split(' · ').map(translateSegment).join(' · '))
      .join('\n');
  }
  function setLanguage(value, persist = true) {
    language = value === 'es' ? 'es' : 'en';
    if (game) game.rogueNicknameLanguage = language;
    document.documentElement.lang = language === 'es' ? 'es-419' : 'en';
    if (persist) {
      firstLanguageChoice = false;
      try {
        localStorage.setItem(languageKey, language);
      } catch (_) {}
    }
    refreshUpdateNotice();
    $('talent-button').firstChild.textContent =
      language === 'es' ? 'Entrenamiento · ' : 'Training · ';
    $('recall-button').firstChild.textContent = language === 'es' ? 'Reagrupar ' : 'Recall squad ';
    $('target-button').firstChild.textContent = language === 'es' ? 'Objetivo ' : 'Target ';
    $('skills').setAttribute('aria-label', language === 'es' ? 'Habilidades' : 'Skills');
    updateHUD();
    if (titleScreen && !started) refreshTitleScreen();
  }

  const writerGuard = PrototypePersistence.createWriterGuard({
    locks: navigator.locks,
    required: location.protocol === 'https:',
  });
  const persistence = PrototypePersistence.create({
    storage: localStorage,
    Campaign,
    status,
    canWrite: writerGuard.canWrite,
  });
  const restartGuard = PrototypePersistence.createRestartGuard({
    storage: localStorage,
    Campaign,
    canWrite: writerGuard.canWrite,
  });
  let profile = {
      activeMode: 'normal',
      audio: { ...PrototypeAudio.defaults },
    },
    game,
    titleScreen = null,
    languageWelcome = null,
    titleLoading = false,
    titleImportNotice = false,
    titleEpoch = 0,
    titleWarmup = null,
    sceneTransition = null,
    sceneTransitionEpoch = 0,
    started = false,
    menu = null,
    menuIndex = 0,
    buttons = [],
    keys = {},
    joy = { x: 0, y: 0 },
    last = performance.now(),
    saveTimer = 0,
    hudTimer = 0,
    adaptiveHudState = null,
    townOwner = null,
    insideTown = false,
    commandDeadline = 0,
    commandTimer = null,
    commandZone = null,
    commandHeld = false,
    commandContacts = new Map(),
    barracksGuideProbe = null,
    focused = true,
    paused = false,
    charge = null,
    queuedCharges = PrototypeInput.createSkillQueue(),
    skillBarContacts = new Map(),
    skillBarPanel = null,
    skillBarInspection = null,
    hoverTimer = null,
    skillBarDismissTimer = null,
    queueIdleSince = null,
    nextCombatCheck = 0,
    chargeClockGame = null,
    gateDismissed = false,
    criticalNotices = {
      game: null,
      lastId: 0,
      waiting: [],
      active: [],
      rendered: '',
      quietAfter: 0,
    },
    statusUntil = 0,
    statusContext = null,
    worldPointer = null,
    pointer = null,
    joystickTouchId = null,
    joystickStart = null;
  profile = persistence.loadProfile(profile);
  const audio = new PrototypeAudio(profile.audio);
  audio.setOptimizationMode(optimizationMode);
  audio.enableProduction();
  // Browsers require a user gesture before audible playback. Unlock on that
  // gesture itself, not on the first movement, attack or skill receipt.
  // Existing menu/button unlocks remain the click/tap fallback for WebKit.
  function updateTitleSoundtrack() {
    // This selects music only: opening the title must never advance the game.
    // A completed gesture or a manual Return can run before the next frame.
    if (
      started ||
      titleLoading ||
      sceneTransition ||
      startupUpdatePending ||
      !focused ||
      document.hidden ||
      !game ||
      audio.ctx?.state !== 'running'
    )
      return;
    audio.update(game, false, {
      started: false,
      menu: !!menu,
      paused: false,
      backgrounded: false,
    });
  }
  function unlockSoundtrackOnGesture(event) {
    if (event.type === 'keydown' && (event.repeat || event.isComposing)) return;
    if (audio.ctx?.state === 'running') {
      updateTitleSoundtrack();
      return;
    }
    // On iOS, the actual gesture must initiate AudioContext resume; after
    // that asynchronous resume finishes, select the title immediately rather
    // than relying on a later (possibly throttled) animation frame.
    void audio.unlock().then((unlocked) => {
      if (unlocked) updateTitleSoundtrack();
    });
  }
  // Safari may recognize a completed tap rather than pointerdown. Keep
  // listening so an interrupted audio context can resume on another gesture.
  addEventListener('pointerdown', unlockSoundtrackOnGesture, true);
  addEventListener('touchend', unlockSoundtrackOnGesture, true);
  addEventListener('click', unlockSoundtrackOnGesture, true);
  addEventListener('keydown', unlockSoundtrackOnGesture, true);
  if (typeof PrototypeMaterials !== 'undefined')
    PrototypeMaterials.setOptimizationMode(optimizationMode);
  const platform = PrototypePlatform.init(window);
  audio.setMixProfile(platform.mode === 'phone' ? 'phone' : 'reference');
  const input = PrototypeInput.create(localStorage, status);
  let bindingCapture = null;
  document.body.setAttribute('data-phone-layout', input.preferences.phoneLayout);
  document.body.setAttribute('data-joystick-mode', input.preferences.joystickMode);
  document.body.setAttribute('data-hud-style', input.preferences.hudStyle);
  let appRegistration = null,
    appUpdateReady = false,
    appReloadRequested = false,
    installPrompt = null,
    appControllerReloaded = false,
    appControllerChangedDuringPlay = false,
    appUpdateCheck = null,
    appUpdateBusy = false,
    startupUpdatePending = true,
    startupUpdateNotice = null;
  let hadServiceWorkerController = !!navigator.serviceWorker?.controller;
  function refreshUpdateNotice() {
    appUpdateReady = !!appRegistration?.waiting || appControllerChangedDuringPlay;
    const button = $('update-button');
    button.hidden = startupUpdatePending || !appUpdateReady;
    button.textContent = tr('Update available');
    button.setAttribute('aria-label', tr('Install available game update'));
    button.disabled = appUpdateBusy || appReloadRequested;
    const heroPanel = $('menu-button'),
      label = tr('Open game menu') + (appUpdateReady ? ' · ' + tr('Update available') : '');
    heroPanel.classList.toggle('update-ready', appUpdateReady);
    heroPanel.setAttribute('aria-label', label);
    heroPanel.title = label + ' · Esc';
  }
  // Check at safe boundaries or on explicit installation, never on a play timer.
  // A browser-driven updatefound event can still expose a ready, opt-in update.
  function checkAppUpdate() {
    if (!appRegistration) return Promise.resolve();
    if (appUpdateCheck) return appUpdateCheck;
    appUpdateCheck = appRegistration.update().finally(() => {
      appUpdateCheck = null;
      refreshUpdateNotice();
    });
    return appUpdateCheck;
  }
  async function updateApp() {
    if (startupUpdatePending || !appRegistration || appUpdateBusy || appReloadRequested) return;
    // Another tab can activate a new worker without consent from this player.
    // Keep playing until this tab's player explicitly chooses to refresh.
    if (appControllerChangedDuringPlay) {
      if (started && !save()) {
        status('Saving failed. Export your run before closing.');
        return;
      }
      appReloadRequested = true;
      paused = true;
      clearInput();
      audio.setPaused(true);
      location.reload();
      return;
    }
    let activationPause = null;
    appUpdateBusy = true;
    refreshUpdateNotice();
    try {
      // A fully cached waiting update can install even while offline. Never
      // put a network refresh ahead of that ready update.
      if (!appRegistration.waiting) {
        status('Checking for a game update…');
        await checkAppUpdate();
      }
      const worker = appRegistration.installing;
      if (worker && worker.state !== 'installed' && worker.state !== 'activated')
        await new Promise((resolve) => {
          const done = () => {
              worker.removeEventListener('statechange', check);
              clearTimeout(timer);
              resolve();
            },
            check = () => {
              if (
                worker.state === 'installed' ||
                worker.state === 'activated' ||
                worker.state === 'redundant'
              )
                done();
            },
            timer = setTimeout(done, 15000);
          worker.addEventListener('statechange', check);
          check();
        });
      if (appRegistration.waiting) {
        if (started && !save()) return;
        activationPause = paused;
        paused = true;
        clearInput();
        audio.setPaused(true);
        appReloadRequested = true;
        appRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      } else {
        status(
          appRegistration.installing
            ? 'Downloading the game update… You can keep playing.'
            : 'Already up to date.',
        );
      }
    } catch (_) {
      if (activationPause !== null) {
        appReloadRequested = false;
        paused = activationPause;
        audio.setPaused(paused || !focused || document.hidden);
      }
      status('Update unavailable. Your saved run is safe.');
    } finally {
      appUpdateBusy = false;
      refreshUpdateNotice();
    }
  }
  $('update-button').onclick = updateApp;

  // The startup gate runs before the title becomes visible or graphics are
  // prepared. Service-worker installation is atomic: an incomplete download
  // never replaces the previous offline game or its save storage.
  function refreshStartupUpdateNotice() {
    const notice = $('startup-update-notice');
    const updateMessage =
      startupUpdateNotice === 'updated'
        ? language === 'es' ? 'Juego actualizado.' : 'Game updated successfully.'
        : startupUpdateNotice === 'offline'
        ? language === 'es'
          ? 'Sin conexión. No se pudieron buscar actualizaciones; jugarás con la última versión instalada.'
          : 'You are offline. Could not check for updates; playing the last installed version.'
        : startupUpdateNotice === 'unavailable'
          ? language === 'es'
            ? 'No se pudieron buscar actualizaciones. Puedes jugar con la última versión instalada.'
            : 'Could not check for updates. You can play the last installed version.'
          : '';
    // Preference migration is silent; update notices remain for actual app updates.
    notice.textContent = updateMessage;
    notice.hidden = !notice.textContent;
  }
  function startupUpdateText(english, spanish) {
    $('startup-update-text').textContent = language === 'es' ? spanish : english;
  }
  function startupBound(promise, milliseconds) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), milliseconds);
      Promise.resolve(promise).then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        () => {
          clearTimeout(timer);
          resolve(false);
        },
      );
    });
  }
  // Browsers can serve an offline page from a service-worker cache while
  // navigator.onLine still reports true. Probe a HEAD request that our worker
  // explicitly does not intercept before claiming an online update check.
  async function startupNetworkAvailable() {
    if (navigator.onLine === false) return false;
    if (typeof fetch !== 'function') return true; // non-browser test shell
    try {
      return !!(await startupBound(
        fetch(new URL('./sw.js?network-probe=' + Date.now(), location.href), {
          method: 'HEAD',
          cache: 'no-store',
        }).then(
          () => true,
          () => false,
        ),
        4000,
      ));
    } catch (_) {
      return false;
    }
  }
  function waitForWorkerInstall(worker) {
    if (!worker || ['installed', 'activated', 'redundant'].includes(worker.state))
      return Promise.resolve(true);
    return new Promise((resolve) => {
      const done = () => {
        if (!['installed', 'activated', 'redundant'].includes(worker.state)) return;
        worker.removeEventListener('statechange', done);
        resolve(true);
      };
      worker.addEventListener('statechange', done);
      done();
    });
  }
  let foregroundCheckDue = false;
  const updateBlocked = [];
  function markUpdateReload() {
    try {
      sessionStorage.setItem('sibdlp-update-reload', '1');
    } catch (_) { /* Storage may be disabled. */ }
  }
  const updateRetry = $('update-retry');
  function finishStartupUpdate(resuming) {
    if (!startupUpdatePending) return;
    startupEvent('update-gate-finished', { reason: startupUpdateNotice || 'complete' });
    startupUpdatePending = false;
    $('startup-update').hidden = true;
    for (const element of updateBlocked.splice(0)) element.inert = false;
    refreshUpdateNotice();
    if (!resuming) {
      prepareSaveTransition();
      try {
        if (sessionStorage.getItem('sibdlp-update-reload')) {
          sessionStorage.removeItem('sibdlp-update-reload');
          if (!startupUpdateNotice) startupUpdateNotice = 'updated';
        }
      } catch (_) { /* Optional acknowledgement only. */ }
      showTitleScreen();
    } else {
      refreshStartupUpdateNotice();
      if (!started) refreshTitleScreen();
      settleBackgroundVisibility('update-complete');
    }
  }
  function checkForegroundUpdate(source) {
    if (document.hidden || !foregroundCheckDue) return;
    foregroundCheckDue = false;
    if (startupUpdatePending || appReloadRequested) return;
    if (!navigator.serviceWorker || appUpdateBusy) return settleBackgroundVisibility(source);
    startupUpdatePending = true;
    for (const element of Array.from(document.body.children || [])) {
      if (element === $('startup-update') || element.inert) continue;
      updateBlocked.push(element);
      element.inert = true;
    }
    if (!started) refreshTitleScreen();
    clearInput();
    void initializeStartupUpdate(true);
  }
  function retryUpdate(resuming) {
    appReloadRequested = false;
    if (navigator.onLine === false) {
      startupUpdateNotice = 'offline';
      return finishStartupUpdate(resuming);
    }
    startupUpdateText('The update could not finish.', 'No se pudo completar la actualización.');
    updateRetry.hidden = false;
    updateRetry.textContent = language === 'es' ? 'Reintentar' : 'Retry';
    updateRetry.onclick = () => void initializeStartupUpdate(resuming, true);
    updateRetry.focus?.();
  }
  async function initializeStartupUpdate(resuming = false, confirmed = false) {
    startupUpdateNotice = null;
    $('startup-update').hidden = false;
    updateRetry.hidden = true;
    startupEvent('update-check-start', { ready: !!navigator.serviceWorker?.controller });
    const supported =
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' ||
        location.hostname === 'localhost' ||
        location.hostname === '127.0.0.1');
    if (!supported) {
      startupUpdateNotice = navigator.onLine === false ? 'offline' : 'unavailable';
      return finishStartupUpdate(resuming);
    }
    const serviceWorker = navigator.serviceWorker;
    try {
      startupUpdateText('Checking for updates…', 'Buscando actualizaciones…');
      const reg = appRegistration || await startupBound(
        serviceWorker.getRegistration('./').then((existing) => existing ||
          serviceWorker.register('./sw.js', { updateViaCache: 'none' })),
        12000,
      );
      if (!reg) throw Error('Registration unavailable');
      if (reg !== appRegistration) {
        appRegistration = reg;
        const watchWorker = () => {
          refreshUpdateNotice();
          reg.installing?.addEventListener('statechange', refreshUpdateNotice);
        };
        reg.addEventListener('updatefound', watchWorker);
        watchWorker();
      }
      if (!reg.waiting && !reg.installing && serviceWorker.controller && !appControllerChangedDuringPlay) {
        if (!(await startupNetworkAvailable())) startupUpdateNotice = 'offline';
        else if (!(await startupBound(checkAppUpdate().then(() => true), 12000)))
          startupUpdateNotice = 'unavailable';
      }
      if (reg.installing && serviceWorker.controller && !appControllerChangedDuringPlay) {
        confirmed = true;
        startupUpdateText('Downloading update…', 'Descargando actualización…');
        // Never dismiss a confirmed download into an older online session.
        await startupBound(waitForWorkerInstall(reg.installing), 120000);
      }
      if ((reg.waiting && serviceWorker.controller) || appControllerChangedDuringPlay) {
        confirmed = true;
        if (started && (!pendingBackgroundReturn?.saved || !writerGuard.canWrite() ||
            persistence.conflicted(game.s.mode) || !save())) {
          if (pendingBackgroundReturn) pendingBackgroundReturn.saved = false;
          return finishStartupUpdate(resuming);
        }
        startupUpdateText('Installing update…', 'Instalando actualización…');
        appReloadRequested = true;
        if (appControllerChangedDuringPlay) {
          appControllerReloaded = true;
          markUpdateReload();
          location.reload();
          return;
        }
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        setTimeout(() => {
          if (startupUpdatePending && !appControllerReloaded) retryUpdate(resuming);
        }, 12000);
        return;
      }
      if (confirmed && startupUpdateNotice !== 'offline') return retryUpdate(resuming);
    } catch (_) {
      if (confirmed) return retryUpdate(resuming);
      startupUpdateNotice = navigator.onLine === false ? 'offline' : 'unavailable';
    }
    finishStartupUpdate(resuming);
  }

  function runningAsApp() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      navigator.standalone === true
    );
  }
  function installInstructions() {
    openMenu(
      'Install on phone',
      'iPhone / iPad: Safari → Share → Add to Home Screen → Add.\nAndroid / Chrome: browser menu → Install app or Add to Home screen.',
      installPrompt
        ? [action('Install game', installApp, 'Open the phone installation prompt')]
        : [],
      systemMenu,
    );
  }
  async function installApp() {
    if (runningAsApp()) {
      closeMenu();
      return;
    }
    if (!installPrompt) {
      installInstructions();
      return;
    }
    const prompt = installPrompt;
    installPrompt = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        status('Game installed. Open it from your home screen.');
        closeMenu();
      } else installInstructions();
    } catch (_) {
      installInstructions();
    }
  }
  // Technical receipts are quieter than warnings, while save failures and
  // emergency combat pauses must remain legible and screen-reader immediate.
  function statusTier(text) {
    if (
      /critical slowdown|saving failed|storage unavailable|saved run unavailable|recovery failed|returned to (your )?(refuge|recovery point)|emergency reset/i.test(
        text,
      )
    )
      return 'critical';
    if (/legacy save|invalid import|imported successfully|recovery checkpoint/i.test(text))
      return 'important';
    return 'routine';
  }
  function status(text) {
    if (text === 'Saved locally · export for a backup') return;
    const tier = statusTier(text),
      host = $('status');
    host.dataset.noticeTier = tier;
    host.setAttribute('role', tier === 'critical' ? 'alert' : 'status');
    host.textContent = tr(text);
    statusUntil =
      performance.now() +
      (tier === 'critical' || tier === 'important'
        ? 6000
        : text === 'Performance recovered: combat resumed.'
          ? 1750
          : 2600);
    statusContext =
      tier === 'routine' ? { game, zone: game?.zoneId, visit: game?.noticeVisit } : null;
  }
  function manaStatus(text) {
    // Dormant MP remains recoverable: the restoration flag brings this back.
    if (PrototypeRules.resourceMode?.manaEnabled !== false) status(text);
  }
  function persistProfile() {
    return persistence.saveProfile(profile);
  }
  function save() {
    if (!started) return false;
    const saved = persistence.save(game, profile);
    if (saved) backupAdvisor.due(game.s.mode, game.hero.level);
    return saved;
  }
  // Live game shell only. Standalone Campaign fixtures remain independent.
  // Bind once after each actual playable Campaign has been created/restored.
  // Both isolated RNG streams resume from the same v5 save state.
  function activateLiveCritical(candidate) {
    if (!candidate) return candidate;
    // Cosmetic capture nicknames follow the current interface language.
    // Existing names never change when the language changes.
    candidate.rogueNicknameLanguage = language;
    if (candidate._criticalPartyNative?.enabled && candidate._criticalWorldNative?.enabled)
      return candidate;
    PrototypeCriticalPartyNative.attachCampaign(
      candidate,
      PrototypeCriticalExecutions,
      PrototypeCriticalLevels,
      PrototypeCriticalWorldNative,
      { enabled: true },
    );
    return candidate;
  }
  function load(mode) {
    if (mode === 'arena' && !combatDiagnosticsEnabled) return false;
    const restored = persistence.load(mode);
    if (!restored) return false;
    game = activateLiveCritical(restored);
    return true;
  }
  startupEvent('save-load-start');
  let loaded = combatDiagnosticsEnabled
    ? load('arena')
    : (preferDeveloper && load('developer')) || load(profile.activeMode);
  if (!loaded) game = activateLiveCritical(new Campaign());
  let transitionNotice = null;
  function prepareSaveTransition() {
    if (!startupUpdatePending && writerGuard.canWrite() && !transitionNotice)
      transitionNotice = persistence.transitionToV5();
  }
  startupEvent('save-load-finished', {
    loaded,
    canWrite: writerGuard.canWrite(),
    zone: game?.zoneId,
  });
  // An unclean active-session marker indicates the previous browser stopped
  // before its normal shutdown. Keep validated campaign progress, but never
  // restart inside the potentially frozen encounter.
  // Validated campaigns begin loaded but inactive until Continue.
  started = false;
  function recoverLoadedSession() {
    if (!loaded || !writerGuard.canWrite()) return;
    const recovered = restartGuard.recover(game);
    if (recovered) {
      game = activateLiveCritical(recovered);
      persistence.save(game, profile);
      status(
        recovered.selectedBarracksRespawn()
          ? 'Previous session stopped unexpectedly. Returned to your barracks safely.'
          : 'Previous session stopped unexpectedly. Returned to your refuge safely.',
      );
    }
    // Arm crash recovery only after Continue activates gameplay.
  }
  // Recovery is deferred until an explicit Continue gesture.
  // Navigation is runtime-only and survives manual takeover as a visible guide.
  let navigationGuide = null,
    questGuide = null,
    companyTrailReceipt = null,
    gatheringGuideRequest = null,
    suspendedGatheringGuide = null,
    recallPractice = null;
  // Bounded, in-session route-refresh costs. These only time actual guide
  // path calculations; no new per-frame profiler and no saved-campaign fields.
  const waypointPathDiagnostics = {
    map: { calls: 0, totalMs: 0, maxMs: 0, maxAtGameTime: null,
      slices: 0, maxSliceMs: 0, incomplete: 0 },
    quest: { calls: 0, totalMs: 0, maxMs: 0, maxAtGameTime: null },
    thornAutoCleared: 0,
  };
  const cancelNavigationButton = document.createElement('button');
  cancelNavigationButton.id = 'cancel-navigation-button';
  cancelNavigationButton.type = 'button';
  cancelNavigationButton.hidden = true;
  cancelNavigationButton.onclick = () => {
    clearWaypoint();
    status(language === 'es' ? 'Ruta cancelada.' : 'Navigation cleared.');
    updateHUD();
  };
  document.body.append(cancelNavigationButton);
  const viewport = { width: innerWidth, height: innerHeight };
  function navigationArrived(guide) {
    return Math.hypot(game.hero.x - guide.point.x, game.hero.y - guide.point.y) <= 25;
  }
  // A route exists only while a valid chosen navigation session is visible.
  // Quest and gathering guides do not create the contextual navigation HUD button.
  function visibleNavigationRoute() {
    const guide = navigationGuide;
    if (
      !guide ||
      guide.campaign !== game ||
      guide.hero !== game.hero ||
      guide.deaths !== game.s.statistics.deaths ||
      guide.zone !== game.zoneId ||
      game.hero.hp <= 0 ||
      navigationArrived(guide)
    )
      return null;
    return guide.route?.length ? guide.route : null;
  }
  function mapKeyHint() {
    const key = input.key('map');
    return input.actionFor('KeyM') === 'map' && key !== 'M' ? key + ' / M' : key;
  }
  const pixiQuality = { preset: false, particles: true };
  const rendererSetup = {
    getPixiPreset: () => pixiQuality.preset,
    getGame: () => game,
    platform,
    chargePresentation: visibleChargePresentation,
    queuedChargePresentation,
    isPaused: () => paused || !focused || document.hidden,
    getGuideRoute: () =>
      navigationGuide
        ? visibleNavigationRoute()
        : questGuide?.route?.length
          ? questGuide.route
          : null,
    Campaign,
    PrototypeVisuals,
    PrototypeCombatVisuals,
    PrototypeSprites: typeof PrototypeSprites === 'undefined' ? null : PrototypeSprites,
    PrototypeMaterials: typeof PrototypeMaterials === 'undefined' ? null : PrototypeMaterials,
    // Read the current presentation language at paint time, not at event receipt.
    specialistLabel: tr,
    passageLabel: n => n.es ? (language==='es'?n.es:n.name) : ['mine','supply-highlands','abyss'].includes(n.passage) ? tr(n.name) : n.passage === 'crypt'
      ? (language === 'es' ? 'Cripta del Bosque' : 'Forest Crypt') : tr('Old Orchard Cellars'),
    getBlockLabel: () => (language === 'es' ? '¡Bloqueado!' : 'Blocked!'),
  };
  const renderer = PrototypeRenderer.create({ ...rendererSetup, canvas: viewport, ctx });
  renderer.setOptimizationMode(optimizationMode);
  const { world } = renderer,
    worldLabelVisible = renderer.labelVisible;
  const runtime = PrototypeRuntime.create();
  const frameProfile = PrototypeRuntime.createFrameProfile();
  // #783: disabled outside explicit renderer capture; ordinary draws remain untimed.
  let rendererDiagnosticActive = false;
  const fps = PrototypeRuntime.createFrameRate(localStorage);
  const frameSkip = PrototypeRuntime.createFrameSkip(localStorage);
  const renderResolution = PrototypeRuntime.createResolution(localStorage);
  const pixiResolution = PrototypeRuntime.createResolution(
    localStorage,
    'azeroth-pixi-resolution-v1',
    renderResolution.preference,
  );
  const pixiQualityKey = 'azeroth-pixi-quality-v1';
  try {
    const saved = JSON.parse(localStorage.getItem(pixiQualityKey));
    if (typeof saved?.preset === 'boolean') pixiQuality.preset = saved.preset;
    if (typeof saved?.particles === 'boolean') pixiQuality.particles = saved.particles;
  } catch (_) {}
  // Both world surfaces use one backing pixel per CSS pixel at full detail.
  // Camera zoom and the browser's UI density are independent.
  const worldDensityLimit = 1;
  const pixiMinimumScale = 0.8;
  function pixiScale() {
    const custom = pixiResolution.selectedRatio(worldDensityLimit);
    return pixiQuality.preset ? Math.min(custom, pixiMinimumScale) : custom;
  }
  function applyPixiQuality() {
    try {
      localStorage.setItem(pixiQualityKey, JSON.stringify(pixiQuality));
    } catch (_) {}
    if (!canvasQualityBeforePixi) return;
    resize('pixi-quality');
    // Rebuild while the settings menu still pauses the campaign.
    if (started && menu && graphicsController.status().mode === 'webgl2') drawWorld();
    runtime.reset();
    frameProfile.reset();
    fps.suspend();
  }
  const autoOptimization = PrototypeRuntime.createAutoOptimization();
  let canvasQualityBeforePixi = null;
  function resolutionStatus() {
    const state = renderResolution.status();
    if (!canvasQualityBeforePixi) return state;
    return {
      ...pixiResolution.status(),
      ratio: canvas.width / Math.max(1, viewport.width),
      maximum: worldDensityLimit,
      changes: 0,
    };
  }
  function setOptimizationActive(enabled, reason = 'unspecified') {
    const next = !!enabled;
    if (optimizationMode === next) return false;
    if (rendererDiagnosticActive)
      recordRendererTransition('optimization-change', {
        reason,
        from: optimizationMode,
        to: next,
        emergency: frameSkip.emergency,
      });
    optimizationMode = next;
    if (typeof PrototypeMaterials !== 'undefined') PrototypeMaterials.setOptimizationMode(next);
    audio.setOptimizationMode(next);
    renderer.setOptimizationMode(next);
    resize(reason === 'emergency' ? 'emergency-optimization' : 'optimization-mode');
    runtime.reset();
    frameProfile.reset();
    fps.suspend();
    return true;
  }

  // PixiJS primary renderer; one live Campaign, no saved graphics state.
  // Canvas is retained as an independent, always-available presentation surface.
  const gpuTrialPanel = document.createElement('section');
  gpuTrialPanel.id = 'gpu-renderer-trial';
  gpuTrialPanel.hidden = true;
  gpuTrialPanel.setAttribute('role', 'region');
  gpuTrialPanel.setAttribute('aria-live', 'polite');
  gpuTrialPanel.style.cssText =
    'position:fixed;top:clamp(24px,10vh,96px);left:50%;transform:translateX(-50%);' +
    'z-index:30;box-sizing:border-box;width:360px;max-width:calc(100vw - 32px);' +
    'max-height:calc(100dvh - 48px);overflow-y:auto;pointer-events:auto;' +
    'background:linear-gradient(160deg,#213944,#13252e);color:#f4f1dc;' +
    'border:1px solid #d8bb7d;border-radius:18px;padding:20px;' +
    'box-shadow:0 18px 48px #000b;text-align:center;font-family:inherit';
  const gpuTrialMessage = document.createElement('p');
  gpuTrialMessage.style.cssText = 'margin:0 0 8px;font-size:16px;font-weight:700;line-height:1.4';
  const gpuTrialHint = document.createElement('p');
  gpuTrialHint.style.cssText = 'margin:0;font-size:13px;line-height:1.5;color:#d4e1dc';
  gpuTrialHint.textContent = tr(
    'WebGL2 may run faster on your device. If it feels slower or looks wrong, return to Canvas.',
  );
  const gpuTrialActions = document.createElement('div');
  gpuTrialActions.style.cssText =
    'display:grid;grid-template-columns:minmax(0,1fr);gap:14px;margin-top:20px';
  const gpuKeep = document.createElement('button');
  const gpuRevert = document.createElement('button');
  gpuKeep.style.cssText =
    'display:block;box-sizing:border-box;width:100%;min-height:var(--phone-action-height,52px);padding:var(--phone-trial-padding,12px 16px);' +
    'border:2px solid #edd08b;border-radius:12px;background:#caaa68;color:#162730;' +
    'font-size:15px;font-weight:700;line-height:1.3;font-family:inherit;' +
    'cursor:pointer;touch-action:manipulation';
  gpuRevert.style.cssText =
    'display:block;box-sizing:border-box;width:100%;min-height:var(--phone-action-height,52px);padding:var(--phone-trial-padding,12px 16px);' +
    'border:2px solid #849ba6;border-radius:12px;background:#294551;color:#f4f1dc;' +
    'font-size:15px;font-weight:700;line-height:1.3;font-family:inherit;' +
    'cursor:pointer;touch-action:manipulation';
  gpuTrialActions.append(gpuKeep, gpuRevert);
  gpuTrialPanel.append(gpuTrialMessage, gpuTrialHint, gpuTrialActions);
  document.body.append(gpuTrialPanel);
  let graphicsController = null;
  // Some isolated gameplay test shells intentionally omit optional rendering
  // modules. Never make their absence stop the original Canvas game.
  const pixiUnavailable = {
    prepare: async () => false,
    noteEvents() {},
    draw() {},
    activate() {},
    deactivate() {},
    release() {},
    status: () => ({ active: false, available: false }),
  };
  const pixiGame =
    typeof PrototypePixiExperimental === 'undefined'
      ? pixiUnavailable
      : PrototypePixiExperimental.create({
          worldCanvas: canvas,
          viewport,
          platform,
          getGame: () => game,
          canvasRenderer: renderer,
          getRendererOptions: () => rendererSetup,
          getOptimizationMode: () => false,
          getAtmosphericParticles: () => !pixiQuality.preset && pixiQuality.particles,
          getDiagnosticRecording: () => rendererDiagnosticActive,
          isLoading: () => !!sceneTransition || titleLoading,
          onLoadingStage: (phase, info) => startup?.loading?.(phase, info),
          // Terrain tiles are one part of the work. Keep counts in the report.
          onFailure: (failure) => {
            graphicsController?.webglFailed(failure);
            const recovery = graphicsController?.status();
            status(
              recovery?.recoveryPending
                ? 'PixiJS issue: Canvas backup active; WebGL2 will retry when safe.'
                : 'WebGL2 returned to Canvas: ' + failure.message,
            );
          },
        });
  // The loading screen no longer asks the player to select Canvas. A GPU
  // request that never settles must still have an automatic exit, but a long,
  // PROGRESSING terrain/texture build is not a renderer failure. Count only
  // inactivity, not total load time; keep the guarded Canvas recovery policy.
  const GPU_PREPARATION_IDLE_MS = 120_000;
  function graphicsProgressStamp() {
    let details = null;
    try {
      details = pixiGame.status();
    } catch (_) {
      return '';
    }
    const counters = [
      details?.loadedTextures,
      details?.terrainTilesPrepared,
      details?.proceduralTextures,
      details?.proceduralBakes,
      details?.gpuPreparationBatches,
      details?.backgroundRepaints,
    ];
    return counters.map((value) => Number.isFinite(value) ? value : 0).join(':');
  }
  function awaitResponsiveGraphics(pending, entry) {
    const trace = startup?.loading?.('graphics-guard', { entry, zone: game.zoneId });
    return new Promise((resolve) => {
      let finished = false, timer = null;
      let lastActivity = Date.now();
      let progress = graphicsProgressStamp();
      const finish = (ready, reason) => {
        if (finished) return;
        finished = true;
        if (timer !== null) clearTimeout(timer);
        trace?.(ready === true ? 'ready' : reason === 'no-progress' ? 'timeout' : 'stopped', { reason });
        resolve(ready === true);
      };
      const check = () => {
        if (finished) return;
        if (document.hidden) {
          // Visibility cancels preparation. A blur alone (for example a
          // system prompt) does not imply a renderer failure.
          finish(false, 'hidden');
          return;
        }
        const current = graphicsProgressStamp();
        if (current !== progress) {
          progress = current;
          lastActivity = Date.now();
        } else if (Date.now() - lastActivity >= GPU_PREPARATION_IDLE_MS) {
          finish(false, 'no-progress');
          return;
        }
        timer = setTimeout(check, 10_000);
      };
      timer = setTimeout(check, 10_000);
      Promise.resolve(pending).then(finish, () => finish(false));
    });
  }

  // P0 #839 DRAFT EXPERIMENT: keep the existing Pixi density stable through
  // combat, rather than re-baking cached artwork when Auto reacts to lag.
  // This does not affect player-chosen settings, frame-skip emergency protection,
  // WebGL failure classification, or the Canvas backup.
  function pixiFixedQualityPilotActive() {
    return PrototypeRuntime.pixiFixedQualityExperimentActive(
      graphicsController?.status().mode,
      pixiGame.status().active,
    );
  }
  // Fan out presentation events without editing the protected simulation loop.
  const queueOriginalVisuals = renderer.queue;
  renderer.queue = (events) => {
    queueOriginalVisuals(events);
    pixiGame.noteEvents(events);
  };
  function rendererFallbackMessage(snapshot) {
    // Canvas on the title screen is not a Pixi startup failure; GPU scene
    // preparation happens on entering a game. Real recovery holds remain visible.
    if (!started && !snapshot.recoveryPaused) return '';
    if (snapshot.recoveryPaused) {
      if (snapshot.recoveryHoldReason === 'interrupted-restore')
        return 'Canvas backup is active because a previous WebGL2 startup did not finish. Automatic retries are paused. You can retry PixiJS or use Canvas.';
      if (snapshot.recoveryHoldReason === 'repeated-failures')
        return 'Canvas backup is active after repeated WebGL2 failures. Automatic retries are paused. You can retry PixiJS or use Canvas.';
      return 'Canvas backup is active because a saved graphics safety hold paused automatic retries. The earlier cause is unknown. You can retry PixiJS or use Canvas.';
    }
    if (snapshot.phase === 'trial') return 'Pixi is running in a confirmation trial.';
    if (snapshot.phase === 'preparing') return 'Canvas is active while Pixi prepares.';
    if (snapshot.mode === 'webgl2') return '';
    if (snapshot.recoveryPending)
      return 'WebGL2 was interrupted. Canvas backup is active; recovery will retry when safe.';
    if (snapshot.lastFallbackReason === 'interrupted-trial')
      return 'Canvas is active because the previous Pixi trial was interrupted.';
    if (
      snapshot.preferredRenderer === 'webgl2' ||
      snapshot.lastFallbackReason?.startsWith('webgl-')
    )
      return 'Canvas is active because Pixi could not start safely.';
    return '';
  }
  function updateGpuTrial(snapshot) {
    const startupFailure =
      snapshot.reason !== 'canvas-default' && snapshot.lastFailure !== startupObservedFailure
        ? snapshot.lastFailure
        : null;
    startupObservedFailure = snapshot.lastFailure || startupObservedFailure;
    startupEvent('graphics-state', {
      renderer: snapshot.mode,
      phase: snapshot.phase,
      reason: snapshot.reason || snapshot.lastFallbackReason,
      preferredRenderer: snapshot.preferredRenderer,
      hold: snapshot.recoveryHoldReason,
      recoveryPaused: snapshot.recoveryPaused,
      recoveryPending: snapshot.recoveryPending,
      failureType: startupFailure?.type,
      failureStage: startupFailure?.stage,
      failureMessage: startupFailure?.message,
    });
    const openPerformance = menu?.view?.startsWith('performance-') ? menu : null;
    if (openPerformance && snapshot.phase !== 'trial')
      Promise.resolve().then(() => {
        if (menu === openPerformance) performancePage(menu.view.slice('performance-'.length));
      });
    const trial = snapshot.phase === 'trial';
    const preparing = snapshot.phase === 'preparing';
    const held =
      snapshot.phase === 'canvas' &&
      snapshot.recoveryPaused &&
      snapshot.preferredRenderer === 'webgl2' &&
      started;
    gpuTrialPanel.classList.toggle('recovery-paused', held);
    gpuTrialHint.hidden = held;
    // A launch remains one visible title-screen preparation, including
    // Pixi initialization and the actual saved arrival's GPU uploads.
    // Manual renderer changes outside startup retain the Keep/Revert panel.
    gpuTrialPanel.hidden = (!trial && !preparing && !held) || (preparing && titleLoading);
    gpuTrialActions.style.display = trial || held ? 'grid' : 'none';
    if (held) {
      gpuTrialMessage.textContent = tr(rendererFallbackMessage(snapshot));
      gpuKeep.textContent = tr('Retry PixiJS WebGL2');
      gpuRevert.textContent = tr('Use Canvas 2D');
      return;
    }
    if (preparing) {
      gpuTrialMessage.textContent = tr('Preparing PixiJS graphics…');
      return;
    }
    if (!trial) {
      // Announce actual transitions rather than silently dismissing the
      // panel. The HUD's role=status announces this to assistive technology.
      if (snapshot.reason === 'user-confirmed' || snapshot.reason === 'confirmed-this-session-only')
        status('PixiJS WebGL2 ready and selected.');
      else if (snapshot.reason === 'user-chose-canvas') status('Canvas 2D ready and selected.');
      else if (snapshot.reason === 'webgl-recovery-pending')
        status('WebGL2 interrupted. Canvas is active; retry when safe.');
      else if (snapshot.reason === 'webgl-recovery-attempt')
        status('Canvas is active. Trying to restore WebGL2…');
      else if (snapshot.reason === 'confirmed-webgl-restored') status('PixiJS WebGL2 restored.');
      else if (snapshot.reason === 'webgl-recovery-paused')
        status('Canvas backup active. WebGL2 recovery paused after repeated failures.');
      return;
    }
    gpuTrialMessage.textContent =
      tr('PixiJS WebGL2 · 15-second trial') + ' · ' + snapshot.secondsRemaining + 's';
    gpuKeep.textContent = tr('Keep WebGL2');
    gpuRevert.textContent = tr('Revert to Canvas');
  }
  const fallbackController = {
    status: () => ({ mode: 'canvas2d', phase: 'canvas', secondsRemaining: 0 }),
    requestWebGL: async () => false,
    resumeConfirmedWebGL: async () => false,
    maybeRecover: async () => false,
    confirm: () => false,
    revert: () => false,
    webglFailed: () => false,
    visibilityChanged() {},
  };
  const previousRendererChoice = graphicsGuard
    ? graphicsGuard.startupChoice(localStorage)
    : { renderer: 'canvas2d' };
  graphicsController = graphicsGuard
    ? graphicsGuard.create({
        storage: localStorage,
        startupDecision: previousRendererChoice,
        prepareWebGL: () => {
          canvasQualityBeforePixi = {
            optimizationMode,
            preference: optimizationPreference,
          };
          // Select explicit quality before Pixi creates its backing surfaces.
          if (!setOptimizationActive(false, 'pixi-prepare')) resize('pixi-prepare');
          return awaitResponsiveGraphics(pixiGame.prepare(), 'activation');
        },
        getFailureDetails: () => pixiGame.failureDetails?.() || null,
        // Do not rebuild a GPU scene while the player is moving or enemies
        // could immediately engage. A recovery happens when the scene is
        // visible, idle and outside nearby danger.
        canRecover: (stage) => {
          // A ready upload still needs a safe reveal. Record the actual reason
          // once at that boundary, never on every recovery eligibility poll.
          let reason;
          if (!started || sceneTransition) reason = 'entry-or-travel';
          else if (document.hidden || !focused) reason = 'background';
          else if (paused || menu || frameSkip.emergency) reason = 'paused-or-menu';
          else if (joy.x || joy.y || game.hero.order || game.hero.path?.length ||
                   keys.left || keys.right || keys.up || keys.down) reason = 'movement';
          else if (game.s.projectiles?.length) reason = 'projectile';
          else if ((game.zone()?.enemies || []).some(
            (enemy) => enemy.hp > 0 && Math.hypot(enemy.x - game.hero.x, enemy.y - game.hero.y) <= 420,
          )) reason = 'nearby-enemy';
          if (reason && stage === 'reveal')
            notePlaytestLifecycle('graphics-recovery-deferred', { reason });
          return !reason;
        },
        showWebGL: () => {
          renderer.setRenderLayer('overlay');
          pixiGame.activate();
          renderer.draw();
        },
        showCanvas: () => {
          pixiGame.deactivate();
          renderer.setRenderLayer('full');
          if (canvasQualityBeforePixi) {
            const previous = canvasQualityBeforePixi;
            canvasQualityBeforePixi = null;
            const optimized =
              previous.preference === optimizationPreference
                ? previous.optimizationMode
                : optimizationPreference === 'on';
            if (!setOptimizationActive(optimized, 'canvas-fallback')) resize('canvas-fallback');
          }
          renderer.draw();
          // Only release GPU resources after the reliable Canvas is visible.
          pixiGame.release();
        },
        notify: updateGpuTrial,
      })
    : fallbackController;
  function startupGraphics() {
    const state = graphicsController.status();
    return {
      renderer: state.mode,
      preferredRenderer: state.preferredRenderer,
      phase: state.phase,
      hold: state.recoveryHoldReason,
      recoveryAttempts: state.recoveryAttempts,
      viewportWidth: viewport.width,
      viewportHeight: viewport.height,
      backingWidth: canvas.width,
      backingHeight: canvas.height,
      recoveryPaused: state.recoveryPaused,
      recoveryPending: state.recoveryPending,
    };
  }
  startupEvent('graphics-choice', { ...startupGraphics(), reason: previousRendererChoice.reason });
  gpuKeep.onclick = () =>
    graphicsController.status().phase === 'canvas'
      ? graphicsController.requestWebGL()
      : graphicsController.confirm();
  gpuRevert.onclick = () => graphicsController.revert();
  // iOS Home Screen PWAs dispatch visibilitychange on document, not window.
  document.addEventListener('visibilitychange', () =>
    graphicsController.visibilityChanged(document.hidden),
  );
  addEventListener('pagehide', () => graphicsController.visibilityChanged(true));
  // Keep the fresh-launch title visible. Do not initialize previously confirmed
  // Pixi in a separate, player-visible pass before Continue/New Game. The first
  // playable scene will coordinate sprite, renderer and arrival GPU preparation
  // under one title-screen loading state, using the saved spawn when available.
  let selfView = null;
  function drawWorld() {
    if (selfView) placeSelfView();
    // These measure synchronous draw calls, not completed GPU/presented frames.
    const timing = {
      pixiMs: 0,
      canvasOverlayMs: 0,
      canvasWorldMs: 0,
      pixiAttempted: false,
      canvasOverlayDrawn: false,
      canvasWorldDrawn: false,
    };
    if (graphicsController.status().mode === 'webgl2') {
      const startedAt = performance.now();
      timing.pixiAttempted = true;
      try {
        if (rendererDiagnosticActive) timing.pixiDraw = pixiGame.draw();
        else pixiGame.draw();
      } catch (error) {
        // Pixi normally reports an exact failure first; preserve it.
        // This catches only otherwise unhandled wrapper exceptions.
        graphicsController.webglFailed({
          type: 'render-exception',
          stage: 'draw-world',
          message: String(error?.message || error),
        });
      } finally {
        // An exception may include fallback cleanup inside the timed call.
        timing.pixiMs = Math.max(0, performance.now() - startedAt);
      }
    }
    const overlay = graphicsController.status().mode === 'webgl2';
    const canvasStartedAt = performance.now();
    renderer.draw();
    const canvasMs = Math.max(0, performance.now() - canvasStartedAt);
    if (overlay && rendererDiagnosticActive) {
      const overlayPhases = renderer.consumeOverlaySubpassProfile();
      // Include the matching real draw duration: subpass clocks need not sum
      // exactly to it because setup/teardown and timer calls have a cost.
      if (overlayPhases) timing.overlayPhases = { ...overlayPhases, totalDrawMs: canvasMs };
    }
    if (overlay) {
      timing.canvasOverlayMs = canvasMs;
      timing.canvasOverlayDrawn = true;
    } else {
      timing.canvasWorldMs = canvasMs;
      timing.canvasWorldDrawn = true;
    }
    if (started && !titleLoading && !sceneTransition && startup?.needsLiveDraw())
      startupEvent('first-live-draw', startupGraphics());
    return timing;
  }
  function addRenderStageTimes(stageTimes, timing) {
    for (const key of ['pixiMs', 'canvasOverlayMs', 'canvasWorldMs'])
      stageTimes[key] += timing[key];
    for (const key of ['pixiAttempted', 'canvasOverlayDrawn', 'canvasWorldDrawn'])
      stageTimes[key] ||= timing[key];
    if (stageTimes.pixiDraws && timing.pixiDraw) stageTimes.pixiDraws.push(timing.pixiDraw);
    if (stageTimes.overlayDraws && timing.overlayPhases)
      stageTimes.overlayDraws.push(timing.overlayPhases);
  }

  const {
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
    wagonQueue,
    transport,
    refugeIntro,
    dungeonEntranceMenu,
    siteBriefing,
  } = PrototypeMenus.create({
    getGame: () => game,
    getLanguage: () => language,
    translate: tr,
    isPhone: () => platform.mode === 'phone',
    onSpecialistIntroduction: () => save(),
    onDungeonInspection: () => save(),
    onQuestAccepted: () => save(),
    onRefugeRest: () => { save(); updateHUD(); },
    Campaign,
    D,
    action,
    openMenu,
    closeMenu,
    practiceRecall,
    skipLessons() {
      game.skipTutorial();
      recallPractice = null;
      if (questGuide?.id === 'quest-barracks' || questGuide?.id?.startsWith('quest-tutorial-'))
        clearWaypoint();
      closeMenu();
      updateHUD();
    },
    showMap,
    finaleMenu,
    storyNavigate,
    chooseNewRun: (mode) => chooseClass(mode),
    status,
    requestName,
    sceneTransitionTo,
    openCharacter: characterMenu,
  });

  window.Prototype = {
    get game() {
      return game;
    },
    get started() {
      return started;
    },
    get sceneLoading() {
      return !!sceneTransition;
    },
    audio,
    renderer,
    get experimentalGraphics() {
      return { ...graphicsController.status(), ...pixiGame.status() };
    },
    platform,
    runtime,
    frameProfile,
    renderResolution,
    fps,
    frameSkip,
    input,
    save,
    openMenu,
    closeMenu,
    get menuControls() {
      return menuControls;
    },
    updateHUD,
    labelVisible: worldLabelVisible,
    chargePresentation,
    queuedChargePresentation,
    get trackedWaypoint() {
      const points = visibleNavigationRoute();
      return points
        ? {
            id: navigationGuide.destination.id || null,
            kind: 'navigation',
            zone: navigationGuide.zone,
            points: points.map((p) => ({ ...p })),
          }
        : !navigationGuide && questGuide
          ? {
              id: questGuide.id || questGuide.nodeId || questGuide.closing,
              kind: questGuide.kind || 'quest',
              zone: questGuide.zone,
              points: questGuide.route.map((p) => ({ ...p })),
            }
          : null;
    },
    cancelNavigation: clearWaypoint,
    get navigationState() {
      return visibleNavigationRoute()
        ? { active: true, autopilot: false, zone: navigationGuide.zone }
        : { active: false, autopilot: false, zone: null };
    },
    get trackedQuest() {
      return questGuide?.id || null;
    },
    get profile() {
      return profile;
    },
    get paused() {
      return paused || !!menu || !focused || document.hidden;
    },
  };
  // Bitmap dimension assignments erase every Canvas pixel, even when the
  // assigned size is unchanged. Retain the current image on harmless resize
  // requests (including some optimization-mode and viewport notifications).
  // Count actual surface resets in the existing local playtest report so a
  // reported twilight flash can be correlated with real backing changes.
  const canvasBackingDiagnostics = {
    resizeRequests: 0,
    backingResets: 0,
    avoidedResets: 0,
    lastReset: null,
  };
  function resize(reason = 'external-or-settings') {
    const diagnosticBefore = rendererDiagnosticActive
      ? {
          width: canvas.width,
          height: canvas.height,
          viewportWidth: viewport.width,
          viewportHeight: viewport.height,
          ratio: +(canvas.width / Math.max(1, viewport.width)).toFixed(3),
        }
      : null;
    const resizeStarted = diagnosticBefore ? performance.now() : 0;
    // Keep the 15-second *unconfirmed* trial conservative: resizing during
    // the trial still safely reverts. A confirmed selection instead rebuilds
    // viewport-sized Pixi scene layers on the next draw. This allows a
    // backgrounded iPhone PWA to resume after normal viewport changes.
    if (
      canvasQualityBeforePixi &&
      graphicsController?.status().phase === 'trial' &&
      (viewport.width !== innerWidth || viewport.height !== innerHeight)
    ) {
      const gpu = pixiGame.status();
      graphicsController.webglFailed({
        type: 'viewport-changed',
        stage: 'resize',
        message: 'Viewport dimensions changed; Canvas restored',
        resources: {
          loadedTextures: gpu.loadedTextures,
          proceduralTextures: gpu.proceduralTextures,
          proceduralBytes: gpu.proceduralBytes,
        },
      });
    }
    viewport.width = innerWidth;
    viewport.height = innerHeight;
    // Re-evaluate density only on an actual viewport/safe-area change.
    // The platform caches the last logical dimensions; game frames never run this.
    platform.updateMenuDensity();
    // Below the supported 375x800 portrait / 800x375 landscape layout,
    // proportionally fit controls instead of authoring a second smaller UI.
    // The Canvas continues to render at its actual viewport size.
    const portrait = innerHeight >= innerWidth;
    const referenceWidth = portrait ? 375 : 800;
    const referenceHeight = portrait ? 800 : 375;
    const phoneUiFit =
      platform.mode === 'phone'
        ? Math.max(0.8, Math.min(1, innerWidth / referenceWidth, innerHeight / referenceHeight))
        : 1;
    document.body.style.setProperty?.('--phone-ui-fit', phoneUiFit.toFixed(3));
    // Preserve Canvas adaptation history while Pixi owns the world.
    if (!canvasQualityBeforePixi) renderResolution.configure(worldDensityLimit);
    const chosenRatio = canvasQualityBeforePixi ? pixiScale() : renderResolution.ratio;
    // Arena only: hard-cap world pixels without saving a preference.
    const ratio = game?.s?.mode === 'arena' ? Math.min(chosenRatio, 0.5) : chosenRatio;
    const backingWidth = Math.round(innerWidth * ratio),
      backingHeight = Math.round(innerHeight * ratio),
      widthChanged = canvas.width !== backingWidth,
      heightChanged = canvas.height !== backingHeight;
    canvasBackingDiagnostics.resizeRequests++;
    if (widthChanged) canvas.width = backingWidth;
    if (heightChanged) canvas.height = backingHeight;
    if (widthChanged || heightChanged) {
      canvasBackingDiagnostics.backingResets++;
      canvasBackingDiagnostics.lastReset = {
        width: backingWidth,
        height: backingHeight,
        clock: Number.isFinite(game?.s?.clock) ? game.s.clock : null,
        phase: game?.daylightPhase?.().phase || null,
      };
    } else canvasBackingDiagnostics.avoidedResets++;
    // Restore presentation scale even when the existing bitmap is retained.
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (diagnosticBefore)
      recordRendererTransition('canvas-backing-resize', {
        reason,
        reset: widthChanged || heightChanged,
        before: diagnosticBefore,
        after: {
          width: canvas.width,
          height: canvas.height,
          viewportWidth: viewport.width,
          viewportHeight: viewport.height,
          ratio: +(canvas.width / Math.max(1, viewport.width)).toFixed(3),
        },
        optimizationMode,
        emergency: frameSkip.emergency,
        durationMs: +(performance.now() - resizeStarted).toFixed(2),
      });
  }
  resize();
  if (game.s.mode === 'arena') {
    // A resumed diagnostic save needs the same low-cost Canvas setup as new runs.
    graphicsController.revert();
    setOptimizationActive(true);
    resize();
  }
  addEventListener('resize', () => {
    releaseJoystick();
    resize();
  });
  // The phone shell forwards changed physical safe insets across the rotated frame.
  addEventListener('phone-safe-area-updated', () => platform.updateMenuDensity());
  // Let system focus, pause and recovery dialogs continue working. During
  // live withdrawal, intercept world gestures and hotkeys before delegation.
  function spectateRescue(e) {
    if (!started || !game?.heroRescue || paused || menu || sceneTransition) return;
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
  }
  for (const type of ['pointerdown', 'click', 'keydown', 'touchstart', 'contextmenu'])
    addEventListener(type, spectateRescue, { capture: true, passive: false });
  function activePlay() {
    return (
      !game?.heroRescue &&
      started &&
      writerGuard.canWrite() &&
      !persistence.conflicted(game.s.mode) &&
      !paused &&
      !menu &&
      !frameSkip.emergency &&
      focused &&
      !document.hidden &&
      !game.s.challenge.pending &&
      !game.s.challenge.gameOver
    );
  }
  // Optional, campaign-local onboarding facts use the existing v5 discovery map.
  // Old saves are deliberately not opted in. No lesson authorizes a gameplay action.
  const npePrefix = 'npe:v1:';
  let npeArrivalOwner = null;
  function npeEnabled() {
    return game.s.discovered[npePrefix + 'enabled'] === true && !game.tutorialSkipped();
  }
  function npeDone(lesson) {
    return game.s.discovered[npePrefix + lesson] === true;
  }
  function markNpe(...lessons) {
    if (!started || !npeEnabled()) return;
    // Persist with the next ordinary campaign save. Teaching must not
    // introduce an extra synchronous storage write in a combat frame.
    for (const lesson of lessons)
      if (!npeDone(lesson)) game.s.discovered[npePrefix + lesson] = true;
  }
  // The reordered lessons are opt-in for deliberately created new adventures.
  // Never hide previously available controls on an existing v5 save.
  function guidedRogueOpening() {
    return npeEnabled() && npeDone('guidedSequence') && game.hero.class === 'rogue' &&
      game.definition().id === 'vale' && !game.s.quests['quest-barracks']?.paid;
  }
  function rememberFirstCharm() {
    if (guidedRogueOpening() && !npeDone('firstCharm') &&
        game.s.party.some((u) => game.isCharmedCompanion(u)))
      markNpe('firstCharm');
  }
  function guidedRogueCharmPending() {
    return guidedRogueOpening() && !npeDone('firstCharm') && !npeDone('charmBypass') &&
      !npeDone('combatIntro') && !npeDone('manual');
  }
  function guidedSkillPractice(step = game.captainPracticeStep()) {
    return npeEnabled() && (step === 'practice-normal' || step === 'practice-charged');
  }
  function queueNpeArrival() {
    if (!npeEnabled() || npeDone('arrival') || npeArrivalOwner === game) return;
    npeArrivalOwner = game;
    const es = language === 'es';
    game.notice(
      es ? 'Tu aventura comienza' : 'Your adventure begins',
      9,
      es
        ? 'El Señor Oscuro ha capturado a los especialistas que ayudan a los aventureros a desarrollar sus habilidades y mejorar su equipo. Rescátalos para hacerte más fuerte. Busca al capitán de Millhaven.'
        : 'The Dark Lord has taken captive the specialists who help adventurers develop their skills and improve their equipment. Free them to grow stronger. Seek out the Captain of Millhaven.',
      undefined,
      { tutorialArrival: true },
    );
  }
  function observeNpeCombat(events) {
    if (
      !events.length ||
      !started ||
      !npeEnabled() ||
      (npeDone('basic') && npeDone('manual') &&
        (!npeDone('guidedSequence') || (npeDone('tap') && npeDone('charged'))) &&
        ((game.s.expeditionRank || 1) < 3 || npeDone('doctrine')))
    )
      return;
    const lessons = new Set();
    for (const e of events) {
      if (e.type === 'squadDoctrine' && (game.s.expeditionRank || 1) >= 3)
        lessons.add('doctrine');
      if (e.type === 'rogueCharm' && e.actor === 'hero' &&
          game.s.charmCaptures?.[e.companionId])
        lessons.add('firstCharm');
      if (e.actor !== 'hero' || e.slot !== 1 || e.reactiveHawk) continue;
      if (e.type === 'rogueBellBasic' || (e.type === 'heroSkillCast' && e.automaticBasic)) {
        lessons.add('basic');
      } else if (e.type === 'rogueBellSkill1' || e.type === 'heroSkillCast') {
        lessons.add('manual');
        lessons.add(e.charged || e.form === 'charged' ? 'charged' : 'tap');
      }
    }
    if (lessons.size) markNpe(...lessons);
  }
  function npeNearbyHostiles() {
    const range = 680;
    return game.zone().enemies.filter(
      (e) =>
        e.hp > 0 &&
        !e.neutral &&
        !e.returning &&
        !game.attackResetProtected(e) &&
        game.tacticalDirectTargetable(e) &&
        Math.hypot(e.x - game.hero.x, e.y - game.hero.y) <= range &&
        visibleHostile(e),
    );
  }
  function npeFirstTarget(slot) {
    if (
      slot !== 1 ||
      !npeEnabled() ||
      (npeDone('manual') && !guidedSkillPractice()) ||
      game.definition().id !== 'vale' ||
      game.hero.order?.tapNPC != null
    )
      return null;
    const selected = game.selectedHeroTarget();
    if (selected) return selected;
    // First-use assistance is bounded to visible ordinary hostiles. Native
    // elite initiation, route, charge and cooldown rules remain authoritative.
    return (
      npeNearbyHostiles()
        .filter((e) => e.type !== 'boss' && !e.captain && !e.roomCaptain)
        .sort(
          (a, b) =>
            Math.hypot(a.x - game.hero.x, a.y - game.hero.y) -
            Math.hypot(b.x - game.hero.x, b.y - game.hero.y),
        )[0] || null
    );
  }
  function npeManualCast(slot) {
    const target = npeFirstTarget(slot);
    return target
      ? game.cast(slot, target.id, false, null, false, true)
      : game.cast(slot, undefined, false);
  }
  function adaptivePhone() {
    return platform.mode === 'phone' && input.preferences.hudStyle === 'adaptive';
  }
  // An edge, not a blanket ban on keyboard actions in town. Check both
  // sides of movement and before a release can resolve between frames.
  function syncTownEntry() {
    const town = game.inTownProtection();
    const entering = town && (townOwner !== game || !insideTown);
    townOwner = game;
    insideTown = town;
    if (entering) {
      clearSkillBarContacts();
      clearHeroQueue();
      if (game.hero.order?.type === 'skill-approach') {
        game.hero.order = null;
        game.hero.path = [];
      }
      cancelCharge(false);
    }
    return town;
  }
  function resetCommands() {
    if (commandTimer !== null) clearTimeout(commandTimer);
    commandTimer = null;
    commandDeadline = 0;
    commandHeld = false;
    commandZone = null;
    commandContacts.clear();
  }
  function releaseCommands() {
    if (!commandHeld) return;
    commandHeld = false;
    commandDeadline = performance.now() + 4000;
    commandTimer = setTimeout(function expire() {
      const remaining = commandDeadline - performance.now();
      if (remaining > 0) commandTimer = setTimeout(expire, remaining);
      else if (activePlay() && adaptivePhone()) updateHUD();
    }, 4000);
  }
  function presentPhoneActions(town, lesson, practice, recalling) {
    if (commandZone && (commandZone !== game.zone() || !activePlay())) resetCommands();
    const now = performance.now();
    const reveal = commandHeld || now < commandDeadline;
    const introduced = lesson?.inspectSkills || !npeEnabled() || npeDone('combatIntro') ||
      ['manualInput', 'manual', 'queued', 'targetCycle', 'targetLock'].some(npeDone);
    const show = (id, visible, prominent) => {
      const el = $(id);
      el.classList.toggle('hud-concealed', !visible);
      el.classList.toggle('hud-muted', visible && !prominent);
    };
    const danger = adaptiveHudState.pressure;
    for (let slot = 1; slot <= 8; slot++) {
      for (const id of ['skill-' + slot, 'charged-skill-' + slot])
        show(id, !town && introduced && !guidedRogueCharmPending(),
          danger || ['skill-1', 'charged-skill-1'].includes(lesson?.control));
    }
    if (manaEnabled) show('quick-items', !town, danger || game.hero.mp < game.hero.maxMp);
    for (const id of ['target-button', 'recall-button', 'squad-button']) {
      const target = id === 'target-button';
      const recall = id === 'recall-button';
      const required = recall && practice;
      const held = (target && !!targetPress) || [...commandContacts.values()].includes(id);
      const active = lesson?.control === id || (recall && (recalling || (introduced && rallyLearned())));
      show(id, required || (!town && (reveal || held || active)), danger || required || held || active);
    }
  }
  function movementHint(phone, say) {
    return {
      control: phone ? 'joystick' : null,
      movementLesson: phone,
      text: phone
        ? say('Movement', 'Movimiento') + '\n' +
          (input.preferences.touchMove
            ? say(
                'Drag on the left to steer. Tap a villager to walk over and talk.\nOn open ground, hold for 0.35 seconds, then release. A quick tap won’t move you.',
                'Arrastra el dedo en la zona izquierda para moverte. Toca a un aldeano para acercarte y hablar.\nEn terreno libre, mantén pulsado 0,35 segundos y suelta. Un toque breve no te mueve.',
              )
            : say(
                'Move your character by holding your finger on the bottom-left area of the screen and dragging in the desired direction.',
                'Mueve a tu personaje manteniendo el dedo en la parte inferior izquierda de la pantalla y arrastrándolo en la dirección deseada.',
              ))
        : say('Move: ', 'Movimiento: ') +
          ['up', 'left', 'down', 'right'].map((id) => input.key(id)).join(' / '),
    };
  }
  function npeHint(currentNpc) {
    if (!activePlay() || game.hero.hp <= 0 || game.peace) return null;
    const town = game.inTownProtection();
    const es = language === 'es';
    const say = (en, spanish) => (es ? spanish : en);
    const phone = platform.mode === 'phone';
    rememberFirstCharm();
    const manualBell = game.s.mode === 'developer' && game.hero.class === 'rogue';
    const charmLesson =
      game.hero.class === 'rogue' &&
      game.tutorialStage() === 'charm' &&
      !game.s.party.some((u) => game.isCharmedCompanion(u))
        ? {
            charmLesson: true,
            wideCharmLesson: phone && town,
            text: manualBell ? say(
              'Outside town, approach a wild monster and tap Basic attack to ring your bell. Each hit can Charm it.',
              'Fuera del pueblo, acércate a un monstruo salvaje y pulsa Ataque básico para tocar el cascabel. Cada golpe puede encantarlo.',
            ) : say('Your first companion', 'Tu primer compañero') + '\n' +
              say(
                "Leave town and look for a monster. Get close enough to attack it automatically with your bell. If you don't manage to charm it, try another one.",
                'Sal del pueblo y busca algún monstruo. Acércate lo suficiente para atacarlo automáticamente con tu cascabel. Si no consigues encantarlo, prueba con otro.',
              ),
          }
        : null;
    // The Captain quest is independent of the new-game-only NPE enrollment.
    if (!npeEnabled()) return game.zoneId === 'vale' ? charmLesson : null;
    // A player can leave the starting region before their first lesson.
    // Keep the same visible-hostile trigger without replaying arrival cues.
    const openingRegion = game.definition().id === 'vale';
    if (npeDone('guidedSequence')) {
      // Credit ordinary combat independently of which lesson owns the prompt.
      if (!town && adaptivePhone() && !npeDone('combatIntro') && !guidedRogueCharmPending() && npeNearbyHostiles().length)
        markNpe('combatIntro');
      if (game.zoneId !== 'vale') return null;
      const closing = cellarStep();
      if (closing && !game.refugeThreat() && !navigationGuide && (!questGuide || questGuide.closing ||
          questGuide.id === 'quest-tutorial-board' || (closing === 'thorn-local-report' && questGuide.id === 'quest-0')))
        return { sequenceLesson: true, targetKind: closing === 'board' ? 'quests' : 'patrol-report',
          text: closing === 'board'
            ? say('Read the notices at Millhaven’s Quest Board.', 'Lee los avisos del tablón de misiones de Millhaven.')
            : say('Ask the Western road observer about Mira.', 'Pregunta por Mira al observador del camino occidental.') };
      const stage = game.tutorialStage();
      if (town && npeDone('excursionHidden')) delete game.s.discovered[npePrefix + 'excursionHidden'];
      if (!town && ['captain', 'recall', 'brief-barracks', 'tour-board', 'tour-supplies', 'tour-refuge'].includes(stage))
        return { sequenceLesson: true, excursion: true, text: npeDone('excursionHidden') ? '' :
          say('The Captain can wait. Drop by Millhaven when you’re done exploring. · Dismiss',
              'El capitán puede esperar. Pasa por Millhaven cuando termines de dar la vuelta. · Ocultar') };
      if (stage === 'captain' && !npeDone('movement') && currentNpc?.kind !== 'recruiter')
        return movementHint(phone, say);
      if (stage === 'captain')
        return { sequenceLesson: true, targetKind: 'recruiter',
          text: say('Speak to the Captain in Millhaven.', 'Habla con el capitán de Millhaven.') };
      if (stage === 'complete' && (game.s.expeditionRank || 1) < 3) return null;
      if (stage === 'barracks' || stage === 'construction') return null;
    }
    if (!openingRegion && (!adaptivePhone() || npeDone('combatIntro'))) return charmLesson;
    if (town && charmLesson) return charmLesson;
    if (guidedRogueCharmPending() && !town) {
      if (manualBell && charmLesson) return charmLesson;
      if (charmLesson) return {
        charmLesson: true,
        text: say(
          'Basic attacks\nApproach a monster to attack it automatically with your bell. Only these attacks can charm it.',
          'Ataques básicos\nAcércate a un monstruo para atacarlo automáticamente con tu cascabel. Solo estos ataques pueden encantarlo.',
        ),
      };
      return { text: say('Speak to the Captain in town.', 'Habla con el capitán en el pueblo.') };
    }
    const inspectSkills = () => ({
      inspectSkills: true, sequenceLesson: true,
      text: phone ? say(
        'Hold a skill for a second to see what it does. Tap the description to open the Skill journal.',
        'Mantén pulsada una habilidad un segundo para ver qué hace. Toca la descripción para abrir el Diario de habilidades.',
      ) : say(
        'Hover over a skill to see what it does. Click the description to open the Skill journal.',
        'Pasa el cursor sobre una habilidad para ver qué hace. Haz clic en la descripción para abrir el Diario de habilidades.',
      ),
    });
    const practice = game.captainPracticeStep();
    if (guidedSkillPractice(practice) && !town) {
      const key = phone ? tacticalLabel(1, false) : input.key('skill1');
      const normal = practice === 'practice-normal';
      const nearby = npeNearbyHostiles();
      if (nearby.length || game.hero.class === 'rogue') markNpe('combatIntro');
      if (!nearby.length && !npeDone('skillJournal') && !npeDone('manual')) return inspectSkills();
      if (!nearby.length) return {
        text: say('Find a monster to try your skills on.',
          'Busca un monstruo para probar tus habilidades.'),
      };
      return {
        control: !normal ? 'charged-skill-1' : 'skill-1',
        text: normal
          ? game.s.mode === 'developer' ? say(
              'Use ' + key + ' on the lower bar. Basic attack is a separate button.',
              'Usa ' + key + ' en la barra inferior. Ataque básico tiene su propio botón.',
            ) : say(
              'Basic attacks are automatic. Use ' + key + ' for a normal attack (lower bar).',
              'Los ataques básicos son automáticos. Usa ' + key + ' para el ataque normal (barra inferior).',
            )
          : phone ? say(
              'Tap the highlighted skill on the upper bar to use your charged attack.',
              'Pulsa la habilidad resaltada en la barra superior para usar tu ataque cargado.',
            ) : say(
              'Click the upper button or hold ' + key + ' and release it for a charged attack.',
              'Haz clic en el botón superior o mantén pulsada la tecla ' + key + ' y suéltala para el ataque cargado.',
            ),
      };
    }
    if (guidedSkillPractice(practice) && town) return {
      sequenceLesson: true,
      text: say('Leave town and warm up.', 'Sal del pueblo a calentar un poco.'),
    };
    if (practice === 'return-captain')
      return { sequenceLesson: true, targetKind: 'recruiter',
        text: say('Return to the Captain.', 'Regresa a ver al capitán.') };
    if (practice === 'recall')
      return { sequenceLesson: true, control: 'recall-button',
        text: rallyLearned() ? say('Hold Rally to recall your companions.', 'Mantén pulsada Arenga para reagrupar a tus compañeros.')
          : say('Use Recall to call your companions back.', 'Usa Reagrupar para llamar a tus compañeros.') };
    // Real early Recall still counts, even before the first hostile.
    if (game.guidedTownTourActive() && game.s.quests['quest-barracks']?.recallPracticed) return null;
    if (npeDone('guidedSequence') && (game.s.expeditionRank || 1) >= 3 &&
        !npeDone('doctrine') && !town && game.squadDoctrineLabel().active)
      return {
        control: 'squad-button',
        text: say(
          (phone ? 'Use Squad' : 'Use ' + input.key('doctrine')) +
            ' to change which enemies your companions prioritize.',
          (phone ? 'Usa Escuadra' : 'Pulsa ' + input.key('doctrine')) +
            ' para cambiar a qué enemigos dan prioridad tus compañeros.',
        ),
      };
    if (npeDone('guidedSequence') && game.s.quests['quest-barracks']?.paid) return null;
    if (town && npeDone('movement') && npeDone('interaction')) return null;
    if (
      !npeDone('manual') ||
      !npeDone('queued') ||
      !npeDone('targetCycle') ||
      !npeDone('targetLock')
    ) {
      const nearby = town ? [] : npeNearbyHostiles();
      if (nearby.length) {
        markNpe('combatIntro');

        if (!npeDone('manual'))
          return {
            control: npeDone('manualInput') ? null : 'skill-1',
            bothForms: !npeDone('manualInput'),
            text: game.s.mode === 'developer' ? say(
              'Use Basic attack for a single hit. Normal skills are below and charged skills above.',
              'Pulsa Ataque básico para atacar una vez. Las habilidades normales están abajo y las cargadas arriba.',
            ) : game.hero.class === 'ranger' ? say(
              'Shots are automatic. Use Silver Thread below and move away to pull. Send your hawk with the charged button above.',
              'Disparos automáticos. Usa Hilo de plata abajo y aléjate para tirar. Envía al halcón con la cargada de arriba.',
            ) : say(
              'Basic attacks are automatic. Use the lower bar for normal skills and the upper bar for charged skills.',
              'Los ataques básicos son automáticos. Usa la barra inferior para habilidades normales y la superior para las cargadas.',
            ),
          };
        if (!npeDone('queued') && game.hero.cd[0] > 0)
          return {
            control: 'skill-1',
            bothForms: true,
            text: phone ? say(
              'Tap either skill bar to queue a skill. It will be used when ready.',
              'Pulsa una habilidad de cualquiera de las dos barras para encolarla. Se usará cuando esté lista.',
            ) : say(
              'Click either row to queue that skill. It fires when ready.',
              'Haz clic en cualquiera de las dos filas para encolar una habilidad. Se usará cuando esté lista.',
            ),
          };
        if (nearby.length >= 2 && (!npeDone('targetCycle') || !npeDone('targetLock'))) {
          const key = phone ? '' : ' (' + input.key('target') + ')';
          return {
            control: 'target-button',
            text: say(
              (adaptivePhone() ? 'Touch lower left to show Target' : 'Target' + key) + ': tap to switch, hold to lock.',
              (adaptivePhone() ? 'Toca abajo a la izquierda para ver Objetivo' : 'Objetivo' + key) + ': pulsa para cambiar, mantén para fijar.',
            ),
          };
        }
      }
    }
    if (!openingRegion) return charmLesson;
    if (!town && npeDone('manualInput') && !npeDone('manual'))
      return { text: say('Use Skill 1 on an enemy.', 'Usa la habilidad 1 contra un enemigo.') };
    if (!npeDone('movement')) return movementHint(phone, say);
    if (charmLesson) return charmLesson;
    if (!npeDone('interaction'))
      return {
        control: phone ? 'touch-interact-button' : null,
        text: phone
          ? input.preferences.touchMove
            ? say('Tap the Captain to walk over and talk. Up close, you can also use Interact.',
                'Toca al capitán para acercarte y hablar con él. De cerca también puedes pulsar Interactuar.')
            : say('Walk up to the Captain and press Interact.', 'Acércate al capitán y pulsa Interactuar.')
          : say('Speak to the Captain: ', 'Habla con el capitán: ') + input.key('confirm'),
      };
    return null;
  }
  // A live readiness proof is valid only for the sampled campaign, zone and
  // exact anchor. Cheap eligibility is rechecked immediately; expensive plot
  // searches are bounded to two per second while the first lesson is active.
  function barracksReadyForGuide() {
    if (!game.tutorialBarracksEligible()) {
      barracksGuideProbe = null;
      return false;
    }
    const now = performance.now(), zone = game.zone(), h = game.hero;
    const key = [h.x, h.y, zone.props.length, zone.npcs.length, zone.buildings.length].join(':');
    if (!barracksGuideProbe || barracksGuideProbe.owner !== game ||
        barracksGuideProbe.zone !== zone || now >= barracksGuideProbe.nextAt) {
      barracksGuideProbe = {
        owner: game, zone, key, nextAt: now + 500,
        ready: game.tutorialBarracksReady(),
      };
    }
    return barracksGuideProbe.key === key && barracksGuideProbe.ready;
  }
  function talentReminder() {
    return npeDone('talentPending') && game.hero.talentPoints > 0 &&
      game.hero.talents.some((rank, i) => rank < game.talentMaxRank(i));
  }
  function contextualMenuHint() {
    if (!activePlay() || sceneTransition || game.hero.hp <= 0 || game.peace ||
        game.s.mode === 'arena' || performance.now() < criticalNotices.quietAfter ||
        criticalNotices.active.some((notice) => notice.kind === 'warning')) return null;
    if (!game.guidedBarracksSite() && talentReminder() && game.hero.level === 2 && !game.tutorialSkipped() && !game.refugeThreat())
      return tr('One point raises a discipline by one rank. Open your hero panel → Talents.');
    if (barracksReadyForGuide())
      return tr('Open your hero panel and choose Establish Basic Barracks.');
    return null;
  }
  // Presentation only. The existing guide owns selection, routing and cancellation.
  const stepText = document.createElement('div');
  stepText.id = 'quest-step';
  stepText.setAttribute('role', 'status');
  stepText.hidden = true;
  $('hud').append(stepText);
  const stepAccent = /Quest Board|tablón de misiones|Millhaven Supplies|puesto de suministros|Western road observer|observador del camino occidental|Refuge|refugio|Captain|capitán|Barracks|cuartel|the bend|la curva|Old Orchard Cellars|Antiguas bodegas del huerto|\d+\/\d+/i;
  function compactQuestStep(q, progress, targetId) {
    const es = language === 'es';
    if (q.kind === 'tutorial-gather')
      return progress.gatherStarted
        ? es ? 'Escolta la carga al puesto de suministros.' : 'Escort the cargo to Town Supplies.'
        : es ? 'Cuartel → Operaciones → Recoger recursos' : 'Barracks → Operations → Gather resources';
    if (q.kind === 'rescue' && q.clear) {
      const name = game.boss(q.target).captive.split(' the ')[0];
      const rescue = es ? 'Rescata a ' + name : 'Rescue ' + name;
      const guards = es ? 'Derrota a los guardianes' : 'Defeat the guardians';
      if (!game.s.rescued[q.target])
        return game.miniCleared(q.clear, q.region) ? rescue : rescue + ' · ' + guards;
      if (!game.miniCleared(q.clear, q.region)) return guards;
    }
    const detail = game.questProgress(q, undefined, language);
    if (q.kind === 'sites' && !q.minSites && !q.requiresRescues && q.sites.length > 2) {
      // Reuse the journal's localized labels and the route's current destination.
      // A compound entrance can stand in for the checkpoint, so don't guess a site.
      const labels = detail.split(' · ');
      const done = q.sites.filter(id => game.s.discovered[q.region + ':' + id]).length;
      const count = (es ? 'Lugares visitados ' : 'Sites visited ') + done + '/' + q.sites.length;
      const next = labels[q.sites.indexOf(targetId)];
      return next?.startsWith('○ ') ? next.slice(2) + ' · ' + count : count;
    }
    // Regional surveys start with the required landmark and the other-sites tally.
    if (q.anchor) return detail.split(' · ')[0];
    return tr(detail);
  }
  function trackedStep() {
    const guide = questGuide;
    if (!guide?.id || guide.companyTrail || guide.campaign !== game) return '';
    const progress = game.s.quests[guide.id];
    if (!progress || progress.done || progress.paid || progress.closedByPeace) return '';
    if (!guide.definition)
      guide.definition = game.questDefs().find(q => q.id === guide.id) ||
        game.additionalTutorialDefs().find(q => q.id === guide.id);
    if (!guide.definition) return '';
    // Keep journal formatting out of the frame loop. The guide is transient.
    if (guide.stepLanguage !== language || game.s.time >= guide.stepRefresh) {
      guide.stepLanguage = language;
      guide.stepRefresh = game.s.time + 0.5;
      guide.step = compactQuestStep(guide.definition, progress, guide.target?.id);
    }
    return guide.step;
  }
  function renderQuestStep(text) {
    const hide = !text || !!criticalNotices.active.length;
    if (stepText.hidden !== hide) stepText.hidden = hide;
    if (hide) return;
    stepText.classList.toggle('quiet', performance.now() < criticalNotices.quietAfter);
    if (stepText.textContent === text) return;
    const match = stepAccent.exec(text);
    if (!match) {
      stepText.textContent = text;
      return;
    }
    const accent = document.createElement('span');
    accent.textContent = match[0];
    stepText.replaceChildren(text.slice(0, match.index), accent,
      text.slice(match.index + match[0].length));
  }
  function renderNpeHint(lesson, currentNpc) {
    const say = (en, es) => language === 'es' ? es : en;
    const host = $('status');
    const combatLesson = ['skill-1', 'charged-skill-1', 'target-button', 'squad-button'].includes(lesson?.control);
    const visit = activePlay() && !lesson?.excursion && game.tutorialTownVisit();
    const tourHint = visit && !combatLesson && !game.refugeThreat()
      ? { text: language === 'es'
          ? ({ board: 'Visita el tablón de misiones de Millhaven.', supplies: 'Visita el puesto de suministros de Millhaven.', refuge: 'Acércate al refugio. Allí podrás descansar y recuperarte.' })[visit]
          : ({ board: 'Visit the Quest Board in Millhaven.', supplies: 'Visit Millhaven Supplies.', refuge: 'Visit the Refuge. You can rest and recover there.' })[visit] }
      : null;
    const siteLesson = activePlay() && game.zoneId === 'vale' && game.guidedBarracksSite();
    const board = game.s.quests['quest-tutorial-board'];
    if (siteLesson && !game.atBarracksBend() && !combatLesson && !lesson?.charmLesson)
      lesson = { sequenceLesson: true, objective: true, text: tr(game.barracksDirections()) };
    else if (!lesson && activePlay() && game.zoneId === 'vale' && npeDone('guidedSequence') &&
        board?.active && !board.paid && !board.boardOpened && !game.tutorialSkipped())
      lesson = game.firstBarracksVisit()
        ? { sequenceLesson: true, targetKind: 'barracks', text: tr('Visit your new Barracks.') }
        : { sequenceLesson: true, targetKind: 'quests', text: tr('Visit the Quest Board in Millhaven.') };
    else if (tourHint) lesson = tourHint;
    else if (!lesson?.excursion && activePlay() && game.zoneId === 'vale' && game.guidedTownTourActive() && game.tutorialStage(visit) === 'brief-barracks')
      lesson = { sequenceLesson: true, targetKind: 'recruiter', text: language === 'es' ? 'Regresa a ver al capitán.' : 'Return to the Captain.' };
    const contextual = combatLesson || lesson?.charmLesson || lesson?.sequenceLesson ||
      tourHint || recallPractice ? null : contextualMenuHint();
    const hint = lesson?.excursion ? lesson : contextual ? { text: contextual } : recallPractice && activePlay() && game.zoneId === 'vale'
      ? { text: rallyLearned()
          ? say('Hold Rally to recall your companions.', 'Mantén pulsada Arenga para reagrupar a tus compañeros.')
          : say('Tap Recall squad to bring your companions back.', 'Pulsa Reagrupar para llamar a tus compañeros.') }
      : lesson;
    const panelHint = !!contextual || (!hint && activePlay() && !siteLesson && talentReminder());
    $('menu-button').classList.toggle('tutorial-highlight', panelHint &&
      !['critical', 'important'].includes(host.dataset.noticeTier));
    const visible = !statusUntil && (!host.textContent || host.dataset.noticeTier === 'tutorial');
    const nearby = game.zoneId === 'vale' && currentNpc;
    const targetKind = hint === tourHint && visit ? { board: 'quests', supplies: 'supplier', refuge: 'rest' }[visit] : hint?.targetKind;
    if (nearby && targetKind && nearby.kind === targetKind &&
        (targetKind !== 'quests' || nearby.id === 'board') && (targetKind !== 'rest' || nearby.id === 'rest') &&
        (targetKind !== 'barracks' || nearby.id === game.firstBarracksVisit()?.id))
      hint.control = 'touch-interact-button';
    const dismissible = !!(visible && hint?.excursion && hint.text);
    host.classList.toggle('dismiss-excursion', dismissible);
    if (dismissible && !host.onclick) {
      host.onclick = () => {
        markNpe('excursionHidden');
        updateHUD();
      };
    } else if (!dismissible) host.onclick = null;
    const movementLesson = visible && hint?.movementLesson === true;
    host.classList.toggle('movement-lesson', movementLesson);
    const showCharmLesson = visible && hint?.charmLesson === true;
    const wideCharmLesson = showCharmLesson && hint.wideCharmLesson;
    host.classList.toggle('charm-lesson', showCharmLesson);
    host.classList.toggle('wide-charm-lesson', wideCharmLesson);
    const objectiveHint = !!hint && (hint === tourHint || hint.objective || hint.targetKind);
    // Keep the native Interact highlight below, even when the instruction moves.
    renderQuestStep(visible && activePlay() && game.hero.hp > 0
      ? objectiveHint ? hint.text : !hint ? trackedStep() : ''
      : '');
    const wideTownTutorial = !objectiveHint && visible && !!hint && !panelHint && activePlay() &&
      game.inTownProtection() &&
      !game.refugeThreat() && platform.mode === 'phone';
    host.classList.toggle('wide-town-tutorial', wideTownTutorial);
    $('hud').classList.toggle('wide-lesson', !host.classList.contains('notice-deferred') &&
      !panelHint && !!wideTownTutorial);
    if (
      (movementLesson || wideCharmLesson || wideTownTutorial) &&
      window.innerWidth > window.innerHeight &&
      !$('update-button').hidden &&
      !criticalNotices.active.length
    ) {
      host.style.top = Math.ceil($('update-button').getBoundingClientRect().bottom + 8) + 'px';
    }
    // Highlight the native controls, never a new interaction target.
    for (const control of ['skill-1', 'charged-skill-1', 'target-button', 'squad-button', 'joystick', 'touch-interact-button']) {
      const button = $(control);
      button?.classList.toggle('npe-highlight', !!hint && visible && (hint.control === control || (!!hint.bothForms && control === 'charged-skill-1')));
    }
    if (!visible) return;
    if (hint && !objectiveHint) {
      host.dataset.noticeTier = 'tutorial';
      host.setAttribute('role', 'status');
      if (host.textContent !== hint.text) host.textContent = hint.text;
    } else if (host.dataset.noticeTier === 'tutorial') {
      host.textContent = '';
      host.dataset.noticeTier = 'routine';
    }
  }
  // Settings owns remapping; the existing help remains available pending onboarding acceptance.
  function help(back = closeMenu) {
    openMenu(
      'Controls',
      '',
      [
        action(
          'Customize keyboard',
          () => keyboardMenu(back),
          language === 'es'
            ? 'Movimiento, interacción, menú, habilidades y otras teclas.'
            : 'Movement, interaction, menu, skills and other keys.',
        ),
        action(
          'Touch and mouse options',
          () => pointerMenu(back),
          language === 'es'
            ? 'Ajusta la palanca, el diseño táctil y el ratón.'
            : 'Adjust joystick, touch layout and mouse input.',
        ),
      ],
      back,
    );
  }
  function combatHelp(back) {
    const returnHere = () => combatHelp(back);
    const explain = (title, en, es) => () =>
      openMenu(title, language === 'es' ? es : en, [], returnHere);
    openMenu(
      'Skills and targeting',
      'Choose the control you want to learn.',
      [
        action(
          'Using skills',
          explain(
            'Using skills',
            (platform.mode === 'phone' ? 'Tap the lower bar for normal skills and the upper bar for charged skills. The buttons refill as they recover. Hold a button for one second to read what the skill does, without casting it. Tap the description to open the Skill journal. ' : 'Click below for normal or above for charged. Hover for details. Click the description to open the Skill journal. Tap a key for normal or hold it at least 0.35 s and release for charged. ') + 'Preparation finishes automatically; powerful skills take longer. Upgraded forms share recovery; distinct tactical forms recover separately. Automatic Skill 1 basics continue separately. See the Skill journal.',
            (platform.mode === 'phone' ? 'Pulsa la barra inferior para habilidades normales y la superior para las cargadas. Los botones se llenan a medida que se recuperan. Mantén pulsado un botón un segundo para consultar la habilidad sin usarla. Toca la descripción para abrir el Diario de habilidades. ' : 'Haz clic abajo para la normal o arriba para la cargada. Pasa el cursor para ver los detalles. Haz clic en la descripción para abrir el Diario de habilidades. Pulsa la tecla para la normal o mantenla al menos 0,35 s y suéltala para la cargada. ') + 'La preparación termina automáticamente; las habilidades poderosas tardan más. Las formas mejoradas comparten recuperación; las formas tácticas distintas se recuperan por separado. Los ataques básicos de la habilidad 1 siguen aparte. Consulta el Diario.',
          ),
        ),
        action(
          'Queued skills',
          explain(
            'Queued skills',
            (platform.mode === 'phone' ? 'During recovery, tap the desired skill to queue it until ready. ' : 'Click either row to queue that skill during recovery. ') + 'Independent tactical forms need only their own timer. Blue numbers mean normal; gold means charged.\n\nAn attack without a target waits while other skills can fire. Recall keeps the queue. Menus and pauses stop the timer. Six seconds out of combat, town entry, travel to another zone, death or reload clear the queue.',
            (platform.mode === 'phone' ? 'Durante la recuperación, pulsa la habilidad que quieras poner en cola hasta que esté lista. ' : 'Haz clic en cualquiera de las dos filas para encolar la habilidad durante la recarga. ') + 'Las formas tácticas independientes solo necesitan su propia recuperación. Azul: normal; dorado: cargada.\n\nUn ataque sin objetivo espera mientras se ejecutan otras habilidades. Reagrupar conserva la cola. Los menús y las pausas detienen el contador. La cola se borra tras seis segundos fuera de combate, al entrar al pueblo, cambiar de zona, morir o recargar la partida.',
          ),
        ),
        action(
          'Targeting and dodging',
          explain(
            'Targeting and dodging',
            (adaptivePhone() ? 'Touch the lower left in the field to show commands until four seconds after release. ' : '') +
            'Target: ' +
              input.key('target') +
              '. Tap to cycle; hold to lock.\nAim: gold is clear, amber is too far, red means an obstructed shot, not Skill Block. Only a legal skill impact can show Blocked! Dodge marked attacks. When enemies overlap, a tap favors a useful target for the next queued skill. A clear tap takes priority.',
            (adaptivePhone() ? 'En el campo, toca abajo a la izquierda para ver las órdenes hasta cuatro segundos después de soltar. ' : '') +
            'Objetivo: ' +
              input.key('target') +
              '. Toca para cambiar; mantén para fijar.\nPuntería: dorado, despejada; ámbar, lejos; rojo indica un disparo obstruido, no bloqueo de habilidades. ¡Bloqueado! solo aparece tras el impacto válido de una habilidad. Esquiva ataques marcados. Si se superponen varios enemigos, el toque favorece a un objetivo útil para la siguiente habilidad en cola. Un toque preciso tiene prioridad.',
          ),
        ),
        action('Combat conditions', () => combatConditions(returnHere)),
      ],
      back,
    );
  }
  function chooseKeyboardPreset(name, back) {
    openMenu(
      'Apply keyboard preset',
      language === 'es'
        ? 'Esto reemplaza las teclas actuales. La partida y los controles táctiles no cambian.'
        : 'This replaces current key bindings. Your campaign and touch controls are unchanged.',
      [
        action('Apply preset', () => {
          input.applyPreset(name);
          clearInput();
          updateHUD();
          keyboardMenu(back);
        }),
        action('Keep current keys', () => keyboardMenu(back)),
      ],
      () => keyboardMenu(back),
    );
  }
  // Keep the parent Back route stable across previews and key binding edits,
  // so the shared menu foundation can restore the highlighted category.
  const keyboardBackRoutes = new WeakMap();
  const keyboardGroups = [
    {
      id: 'movement',
      title: 'Movement and menu keys',
      ids: ['up', 'down', 'left', 'right', 'confirm', 'menu'],
    },
    {
      id: 'combat',
      title: 'Skills and combat keys',
      ids: [
        'skill1',
        'skill2',
        'skill3',
        'skill4',
        'skill5',
        'skill6',
        'skill7',
        'skill8',
        'target',
        'heal',
        'mana',
      ],
    },
    {
      id: 'commands',
      title: 'Companion and utility keys',
      ids: ['doctrine', 'recall', 'map', 'training', 'skills', 'pause', 'help'],
    },
  ];
  function keyboardBindingsMenu(group, back, returnToKeyboard = () => keyboardMenu(back)) {
    const returnHere = () => keyboardBindingsMenu(group, back, returnToKeyboard);
    const entries = input.actions
      .filter(([id]) => group.ids.includes(id))
      .map(([id, name]) => {
        const item = action(name + ' · ' + input.key(id), () => {
          openMenu(
            'Bind ' + name,
            'Press a new key for ' + name + '. Esc cancels.',
            [],
            returnHere,
          );
          bindingCapture = id;
        });
        // Labels change after binding, but this stable identity preserves
        // the selected action when the player returns from key capture.
        item.key = 'binding:' + id;
        return item;
      });
    openMenu(
      group.title,
      'Choose an action to change its key. Esc cancels.',
      entries,
      returnToKeyboard,
    );
  }
  function keyboardMenu(back = systemMenu) {
    bindingCapture = null;
    const presetNames = {
      right: language === 'es' ? 'Mano derecha + WASD' : 'Right-hand skills + WASD',
      classic: language === 'es' ? 'Clásico (números)' : 'Classic (numbers)',
      left: language === 'es' ? 'Mano izquierda + IJKL' : 'Left-hand skills + IJKL',
      custom: language === 'es' ? 'Personalizado' : 'Custom',
    };
    if (!keyboardBackRoutes.has(back)) keyboardBackRoutes.set(back, () => help(back));
    const returnToHelp = keyboardBackRoutes.get(back);
    openMenu(
      'Customize keyboard',
      language === 'es'
        ? 'Distribución: ' + presetNames[input.preferences.preset] + '. Elige una o cambia teclas.'
        : 'Layout: ' + presetNames[input.preferences.preset] + '. Choose a preset or rebind keys.',
      [
        menuControls.section('Keyboard presets'),
        action('Right-hand skills (WASD) · Default', () => chooseKeyboardPreset('right', back)),
        action('Classic · number keys', () => chooseKeyboardPreset('classic', back)),
        action('Left-hand skills (IJKL)', () => chooseKeyboardPreset('left', back)),
        menuControls.section('Key bindings'),
        ...keyboardGroups.map((group) =>
          action(
            group.title,
            () => keyboardBindingsMenu(group, back),
            group.ids.filter((id) => input.actions.some(([candidate]) => candidate === id)).length +
              ' actions',
          ),
        ),
        action('Restore default keys', () => chooseKeyboardPreset('right', back)),
      ],
      returnToHelp,
    );
  }
  function pointerMenu(back = systemMenu) {
    const p = input.preferences;
    const select = (name, value) => {
      input.select(name, value);
      document.body.setAttribute('data-phone-layout', input.preferences.phoneLayout);
      document.body.setAttribute('data-joystick-mode', input.preferences.joystickMode);
      document.body.setAttribute('data-hud-style', input.preferences.hudStyle);
      adaptiveHudState = null;
      clearInput();
      syncJoystickPresentation();
      runtime.reset();
      frameProfile.reset();
      updateHUD();
    };
    openMenu(
      'Touch and mouse options',
      language === 'es'
        ? 'Toca abajo a la izquierda y arrastra para moverte. En los menús, toca la opción que quieras.'
        : 'Touch the lower left and drag to move. In menus, tap the option you want.',
      [
        menuControls.section('Touch controls'),
        menuControls.select(
          'Phone layout',
          p.phoneLayout,
          [
            { value: 'two-thumb', label: 'Two thumbs' },
            { value: 'left-hand', label: 'Left hand' },
          ],
          (value) => select('phoneLayout', value),
          'Two thumbs: movement left, skills right. Left hand: skills above the joystick.',
        ),
        menuControls.select(
          'HUD style',
          p.hudStyle,
          [
            { value: 'classic', label: 'Classic' },
            { value: 'adaptive', label: 'Adaptive' },
          ],
          (value) => select('hudStyle', value),
          'Adaptive hides skills in town. Touch the lower left in the field to show commands.',
        ),
        menuControls.toggle(
          'Hold to move',
          p.touchMove,
          (enabled) => select('touchMove', enabled),
          'Tap a villager to approach and talk. Hold open ground for 0.35 seconds and release to walk. Tap an enemy to lock on or hold and release to approach.',
        ),
        menuControls.section('Mouse controls'),
        menuControls.toggle(
          'Mouse movement',
          p.mouseMove,
          (enabled) => select('mouseMove', enabled),
          manaEnabled
            ? 'When off, left click in the world commands companion Heal. Right click commands Ranger Mana Recovery.'
            : 'Click an enemy to lock on. Hold left for 0.35 seconds and release to approach or walk. Right-click open ground to move. When off, left click commands companion Heal.',
        ),
      ],
      () => help(back),
    );
  }
  let travelRevision = 0;
  function cancelTravel(preserveEnemyTap = false) {
    travelRevision++;
    if (preserveEnemyTap && worldPointer?.actor?.kind === 'enemy')
      worldPointer.selectionOnly = true;
    else worldPointer = null;
    if (game) {
      game.hero.order = null;
      game.hero.path = [];
    }
  }
  // Reset a released/orphaned contact and its visual thumb together.
  function releaseJoystick() {
    releaseCommands();
    pointer = null;
    joystickTouchId = null;
    joystickStart = null;
    joy = { x: 0, y: 0 };
    $('stick').style.transform = '';
    document.body.classList.remove('floating-joystick-active');
  }
  function syncJoystickPresentation() {
    const invisible =
      !!menu || (platform.mode === 'phone' && input.preferences.joystickMode === 'floating');
    const control = $('joystick');
    control.tabIndex = invisible ? -1 : 0;
    control.setAttribute('aria-hidden', invisible ? 'true' : 'false');
  }
  function clearInput() {
    clearSkillBarContacts();
    syncPartyChargeClock();
    if (typeof Sprint !== 'undefined') Sprint.release();
    // Releasing physical buttons is distinct from discarding accepted commands.
    for (const r of queuedCharges.values()) {
      if (!r.input) continue;
      syncQueuedInput(r);
      if (!r.charged) queuedCharges.remove(r);
      r.input = null;
    }
    game?.cancelRangerHealRequest();
    if (charge && !charge.committed && !queuedCharges.contains(charge)) cancelCharge();
    cancelTargetPress();
    cancelRallyPress();
    keys = {};
    resetCommands();
    releaseJoystick();
    cancelTravel();
    $('desktop-interaction').hidden = true;
  }
  // Shared presentation controls. Gameplay menus still use action() unchanged.
  const menuControls = Object.freeze({
    section: (label, detail = '') => ({ kind: 'section', label, detail }),
    toggle: (label, value, onChange, detail = '', saveCampaign = true) => ({
      kind: 'toggle',
      label,
      value: !!value,
      onChange,
      detail,
      saveCampaign,
    }),
    checkbox: (label, value, onChange, saveCampaign = true) => ({
      kind: 'checkbox', label, value: !!value, onChange, saveCampaign,
    }),
    slider: (
      label,
      value,
      min,
      max,
      step,
      onChange,
      detail = '',
      suffix = '',
      saveCampaign = true,
    ) => ({
      kind: 'slider',
      label,
      value,
      min,
      max,
      step,
      onChange,
      detail,
      suffix,
      saveCampaign,
    }),
    select: (label, value, options, onChange, detail = '', saveCampaign = true) => ({
      kind: 'select',
      label,
      value,
      options,
      onChange,
      detail,
      saveCampaign,
    }),
  });
  const menuHistory = [];
  let menuReturnFocus = null;
  let menuKeys = [];
  function menuPosition(title, back) {
    if (!menu) {
      menuHistory.length = 0;
      const focused = document.activeElement;
      menuReturnFocus =
        focused && focused !== document.body && focused !== $('modal') ? focused : null;
      return null;
    }
    const previous = {
      title: menu.title,
      back: menu.back,
      index: menuIndex,
      key: menuKeys[menuIndex],
      scrollTop: $('modal-content').scrollTop || 0,
    };
    if (previous.title === title && previous.back === back) return previous;
    // A rebuilt ancestor is a Back transition, even when its caller is a
    // skill/service confirmation rather than the physical Back button.
    for (let i = menuHistory.length - 1; i >= 0; i--) {
      if (menuHistory[i].title !== title || menuHistory[i].back !== back) continue;
      const restored = menuHistory[i];
      menuHistory.length = i;
      return restored;
    }
    menuHistory.push(previous);
    return null;
  }
  function action(
    label,
    fn,
    detail = '',
    disabled = false,
    tutorialHighlight = false,
    classId = null,
  ) {
    return {
      label,
      action: (...args) => {
        if (!writerGuard.canWrite() || persistence.conflicted(game.s.mode)) {
          savedRunConflictMenu();
          return;
        }
        return fn(...args);
      },
      detail,
      disabled,
      tutorialHighlight,
      classId,
    };
  }
  function translateMenu(value) {
    if (
      language === 'es' &&
      menu?.view?.startsWith('archive-') &&
      typeof PrototypeArchive !== 'undefined'
    ) {
      // Exact UI labels must be resolved before the generic translator turns
      // "Return to the answer" into a partly translated "Regresar a ..." label.
      // Author-final prose deliberately bypasses this exact-UI-only lookup.
      const label = PrototypeArchive.translateArchiveLabel(value);
      if (label !== value) return label;
      return PrototypeArchive.translateArchive(
        value,
        PrototypeArchive.translationNames(game, { D, R: Campaign.rules }),
      );
    }
    return tr(value);
  }
  function openMenu(title, description = '', actions = [], back = closeMenu, options = {}) {
    hideSelfView();
    if (title === 'Talents' && game.hero.level >= 2 && game.hero.talentPoints > 0)
      delete game.s.discovered[npePrefix + 'talentPending'];
    $('menu-button').classList.remove('tutorial-highlight');
    menu?.dispose?.();
    const restored = menuPosition(title, back);
    bindingCapture = null;
    clearInput();
    gateDismissed = false;
    menu = { title, description, actions, back, view: options.view || 'default' };
    syncPartyChargeClock();
    $('modal').setAttribute(
      'data-view',
      options.view ||
        (title === 'The Crown · Credits'
          ? 'credits'
          : title === 'Adventure menu'
            ? 'adventure'
            : title === 'Settings'
              ? 'settings'
              : 'default'),
    );
    // Small interactions need a small dialog; longer service catalogs keep a readable width.
    const archiveLayout =
      options.view === 'archive-reading' &&
      !!options.archiveSection &&
      typeof PrototypeArchiveReading !== 'undefined';
    const display = archiveLayout
      ? PrototypeArchiveReading.present({
          title,
          text: translateMenu(description),
          section: options.archiveSection,
          figures: options.archiveFigures,
        })
      : description;
    const structured = Array.isArray(display?.sections);
    // Localize the complete audited string once, then only arrange its fragments.
    const renderedText = archiveLayout ? (value) => value : translateMenu;
    const hasControls = actions.some((entry) => !!entry.kind);
    const compact =
      !['save-recovery-options', 'save-recovery-review'].includes(menu.view) &&
      !structured &&
      !hasControls &&
      actions.length <= 2 &&
      description.length <= 180 &&
      actions.every((a) => a.label.length <= 46 && (a.detail || '').length <= 95);
    const regular =
      structured ||
      (!hasControls &&
        actions.length <= 5 &&
        description.length <= 340 &&
        actions.every((a) => a.label.length <= 68 && (a.detail || '').length <= 160));
    $('modal').setAttribute('data-dialog-size', compact ? 'compact' : regular ? 'regular' : 'wide');
    // Select a layout from the menu's meaning and actual visible content.
    // This is presentation-only: no actions are reordered, called or saved.
    const visibleView = $('modal').getAttribute('data-view');
    const actionable = actions.filter((entry) => entry.kind !== 'section');
    const formControl = actions.some((entry) =>
      ['slider', 'select', 'toggle', 'checkbox', 'file'].includes(entry.kind),
    );
    const readingView =
      structured ||
      description.length > 620 ||
      ['archive-reading', 'title-help-reading', 'title-credits', 'character', 'map'].includes(
        visibleView,
      );
    const choiceGroup =
      !readingView &&
      !formControl &&
      (['npc-service-catalog', 'archive-index', 'archive-shelf'].includes(visibleView) ||
        (actionable.length >= 4 &&
          actionable.length <= 12 &&
          actionable.every(
            (entry) => entry.label.length <= 85 && (entry.detail || '').length <= 190,
          )));
    $('modal').setAttribute(
      'data-menu-layout',
      options.layout ||
        (readingView ? 'reading' : formControl ? 'form' : choiceGroup ? 'choices' : 'stack'),
    );
    $('modal').setAttribute('data-menu-count', String(actionable.length));
    audio.interfaceSound('open');
    menuIndex = 0;
    document.body.classList.add('menu-open');
    syncJoystickPresentation();
    $('modal').hidden = false;
    $('modal').classList.toggle('handwritten', !!options.handwritten);
    $('modal-title').textContent = translateMenu(title);
    const descriptionHost = $('modal-description');
    const archiveReading = menu.view === 'archive-reading';
    // A4: make a long answer separately reachable for keyboard and assistive
    // technology without changing its full author-approved text or scroll.
    descriptionHost.removeAttribute('aria-live');
    descriptionHost.tabIndex = archiveReading ? 0 : -1;
    if (archiveReading) descriptionHost.setAttribute('role', 'document');
    else {
      descriptionHost.removeAttribute('role');
      descriptionHost.removeAttribute('aria-label');
    }
    if (archiveReading)
      descriptionHost.setAttribute(
        'aria-label',
        language === 'es' ? 'Lectura del Archivo' : 'Archive reading',
      );
    descriptionHost.classList.toggle('skill-reference', structured);
    descriptionHost.classList.toggle('archive-reference', structured && archiveReading);
    const summary = renderedText(structured ? display.summary || '' : display);
    if (structured && display.showConditions) writeSkillDescription(descriptionHost, summary);
    else descriptionHost.textContent = summary;
    if (structured) {
      for (const block of display.sections) {
        const section = document.createElement('section'),
          heading = document.createElement('h3');
        if (archiveLayout && !block.title && block.rows?.length === 1 && !block.rows[0].label)
          section.className = 'archive-prose';
        heading.textContent = renderedText(block.title);
        if (block.condition) {
          const icon = conditionCanvas(block.condition);
          icon.style.cssText = 'width:1.4em;height:1.4em;vertical-align:middle';
          heading.prepend(icon, ' ');
        }
        if (block.title) section.append(heading);
        const shownConditions = new Set();
        if (block.text) {
          const text = document.createElement('p');
          if (block.showConditions) writeSkillDescription(text, renderedText(block.text), shownConditions);
          else text.textContent = renderedText(block.text);
          section.append(text);
        }
        if (block.rows?.length) {
          const list = document.createElement('dl');
          for (const row of block.rows) {
            const term = document.createElement('dt'),
              value = document.createElement('dd');
            term.textContent = renderedText(row.label);
            if (row.condition && !shownConditions.has(row.condition)) {
              shownConditions.add(row.condition);
              const icon = conditionCanvas(row.condition);
              icon.style.cssText = 'width:1.15em;height:1.15em;vertical-align:-.2em';
              term.prepend(icon, ' ');
            }
            value.textContent = renderedText(row.value);
            list.append(term, value);
          }
          section.append(list);
        }
        for (const paragraph of block.paragraphs || []) {
          const p = document.createElement('p');
          p.textContent = renderedText(paragraph);
          section.append(p);
        }
        if (archiveReading && block.formula) {
          const details = document.createElement('details'),
            summary = document.createElement('summary'),
            formula = document.createElement('p');
          summary.textContent = translateMenu('Exact calculation');
          formula.textContent = renderedText(block.formula);
          details.append(summary, formula);
          section.append(details);
        }
        descriptionHost.append(section);
      }
      if (display.note) {
        const note = document.createElement('p');
        note.className = 'skill-note';
        if (display.skillNotes) writeSkillDescription(note, renderedText(display.note));
        else note.textContent = renderedText(display.note);
        descriptionHost.append(note);
      }
    }
    $('modal-content').scrollTop = 0;
    renderActions();
    if (restored) {
      const match = menuKeys.indexOf(restored.key);
      menuIndex = match >= 0 ? match : Math.min(restored.index, buttons.length - 1);
      highlight();
      $('modal-content').scrollTop = restored.scrollTop;
    }
    // Give keyboard and assistive-technology users a reliable dialog focus entry.
    $('modal').tabIndex = -1;
    if (restored && buttons[menuIndex] && !buttons[menuIndex].disabled)
      buttons[menuIndex].focus?.({ preventScroll: true });
    else $('modal').focus?.({ preventScroll: true });
    if (menu.view === 'field-reference') {
      descriptionHost.tabIndex = 0;
      descriptionHost.setAttribute('role', 'document');
      descriptionHost.setAttribute('aria-label', tr(title));
      descriptionHost.focus?.({ preventScroll: true });
    }
  }
  // The browser must receive a trusted click on the actual file input.
  // Preserve its stable DOM node and onchange handler between dialog rebuilds.
  const importFileInput = $('import-file');
  // Class previews use the CURRENT hero painters, never disconnected portrait art.
  // Fit actual painted alpha bounds rather than assigning unrelated artist scales.
  // Cache the four sources for this session; no per-frame readbacks or save changes.
  const classPreviewSources = new Map();
  function paintClassSpritePreview(canvas, heroClass) {
    const ctx = canvas?.getContext?.('2d');
    if (!ctx) return;
    let source = classPreviewSources.get(heroClass);
    if (!source) {
      const stage = document.createElement('canvas');
      stage.width = 352;
      stage.height = 384;
      const artist = stage.getContext('2d', { willReadFrequently: true });
      if (!artist) return;
      const actor = {
        renderKind: 'hero',
        class: heroClass,
        crowned: false,
        x: 0,
        y: 0,
        hp: 100,
        maxHp: 100,
      };
      artist.save();
      artist.translate(stage.width / 2, stage.height * 0.72);
      artist.scale(2.15, 2.15);
      try {
        PrototypeVisuals.draw(artist, actor, { x: 0, y: 0 }, 0, false);
      } finally {
        artist.restore();
      }
      const pixels = artist.getImageData(0, 0, stage.width, stage.height).data;
      let left = stage.width,
        top = stage.height,
        right = -1,
        bottom = -1;
      for (let y = 0; y < stage.height; y++)
        for (let x = 0; x < stage.width; x++)
          if (pixels[(y * stage.width + x) * 4 + 3] > 24) {
            if (x < left) left = x;
            if (x > right) right = x;
            if (y < top) top = y;
            if (y > bottom) bottom = y;
          }
      if (right < left || bottom < top) return;
      source = {
        stage,
        sourceType: 'game-procedural',
        left,
        top,
        width: right - left + 1,
        height: bottom - top + 1,
      };
      classPreviewSources.set(heroClass, source);
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const marginX = canvas.width * 0.1,
      marginY = canvas.height * 0.1;
    const fit = Math.min(
      (canvas.width - marginX * 2) / source.width,
      (canvas.height - marginY * 2) / source.height,
    );
    const width = source.width * fit,
      height = source.height * fit;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(
      source.stage,
      source.left,
      source.top,
      source.width,
      source.height,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height,
    );
    canvas.dataset.previewSource = source.sourceType;
  }
  // A title-only view of the real Greenwood map. This isolated map is never
  // installed as the active game, ticked, or persisted.
  // Feet follow the bend in the road, in unzoomed map pixels.
  const millSpots = [[222, 169], [328, 223], [449, 222], [530, 193]];
  let millLineupScene;
  function paintMillLineup(canvas, portraits) {
    if (!PrototypeVisuals.floor || !PrototypeVisuals.terrain) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error('Canvas unavailable');
    if (!millLineupScene) {
      const stage = document.createElement('canvas');
      stage.width = 960;
      stage.height = 400;
      const art = stage.getContext('2d');
      // Use the existing terrain when available. No world generation on the
      // normal fresh-title path, and never call zone() on a loaded save.
      const z = game.s.zones.vale?.props?.some(p => p.greenwoodFacility === 'mill')
        ? game.s.zones.vale
        : new Campaign('normal', 'paladin', () => 0.5).zone();
      const screen = ({ x, y }) => ({
        x: 480 + (x - y + 150) * 0.76,
        y: 167 + (x + y - 2600) * 0.27,
      });
      art.fillStyle = '#70845a';
      art.fillRect(0, 0, stage.width, stage.height);
      for (let x = 320; x <= 2080; x += 80)
        for (let y = 640; y <= 2480; y += 80) {
          const p = screen({ x, y });
          if (p.x < -160 || p.x > 1120 || p.y < -100 || p.y > 500) continue;
          PrototypeVisuals.floor(art, p, x, y, 0);
        }
      PrototypeVisuals.terrain(art, screen, 0, 3200, null,
        { width: 960, height: 400 }, [], 0, false, z.props);
      const pathsPainted = PrototypeVisuals.roads(art, z.roads || [], screen, 0, null, null,
        z.footpaths || [], z.greenwoodRoadKinds || []);
      if (!pathsPainted) PrototypeVisuals.footpaths(art, z.footpaths || [], screen, 0);
      PrototypeVisuals.bridges(art, screen, 0);
      let mill;
      for (const prop of [...z.props].sort((a, b) => a.x + a.y - b.x - b.y)) {
        const p = screen(prop);
        if (p.x < -240 || p.x > 1200 || p.y < -140 || p.y > 235) continue;
        const actor = { ...prop, renderKind: 'prop' };
        PrototypeVisuals.furnishProp?.(actor, 'vale');
        if (actor.greenwoodFacility === 'mill') mill = { actor, p };
        else PrototypeVisuals.draw(art, actor, p, 0, false);
      }
      millLineupScene = { stage, mill, screen };
    }
    const { stage, mill, screen } = millLineupScene;
    const cast = portraits.map((sprite, index) => {
      const id = sprite.dataset.heroClass;
      const [x, y] = millSpots[index];
      const actor = { renderKind: 'hero', class: id, crowned: false, x: 0, y: 0, hp: 100, maxHp: 100 };
      const body = document.createElement('canvas');
      body.width = 240;
      body.height = 240;
      const artist = body.getContext('2d');
      artist.scale(2, 2);
      PrototypeVisuals.draw(artist, actor, { x: 60, y: 90 }, 0, false);
      return { body, button: sprite.parentElement, name: heroClassLabel(id), x, y, homeX: x };
    });
    let zoom, left, top, width, height;
    const paint = time => {
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      ctx.save();
      ctx.translate(left, top);
      ctx.scale(zoom, zoom);
      ctx.drawImage(stage, 0, 0);
      for (const line of PrototypeVisuals.terrainMotionLines(0, screen, stage, time)) {
        ctx.strokeStyle = line.color;
        ctx.lineWidth = line.width;
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(line.x2, line.y2);
        ctx.stroke();
      }
      if (mill) PrototypeVisuals.draw(ctx, { ...mill.actor, wheelTime: time }, mill.p, 0, false);
      for (const { body, x, y } of cast) {
        ctx.fillStyle = '#15201580';
        ctx.beginPath();
        ctx.ellipse(x, y + 10, 23, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(body, x - 60, y - 90, 120, 120);
      }
      ctx.restore();
      ctx.textAlign = 'center';
      ctx.font = width < 302 ? 'bold 11px Georgia, serif' : width < 392 ? 'bold 12px Georgia, serif' : 'bold 15px Georgia, serif';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      for (const { button, name, x, y } of cast) {
        const px = left + x * zoom, py = top + (y + 18) * zoom + 14;
        ctx.strokeStyle = '#162016';
        ctx.strokeText(name, px, py);
        ctx.fillStyle = button.getAttribute('aria-pressed') === 'true' ? '#ffd166' : '#fff7dc';
        ctx.fillText(name, px, py);
      }
    };
    const frame = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      zoom = width >= 560 && height >= 342 && platform.cameraZoom >= 1.25 ? 1.25 : 1;
      left = Math.min(0, width / 2 - 378 * zoom);
      top = Math.min(0, (height - 276 * zoom) / 2, height - 270 * zoom);
      // Move the outside targets inward on portrait phones without shrinking the map.
      cast.forEach((hero, i) => {
        const { button, y } = hero;
        hero.x = width < 392 ? 378 + (i - 1.5) * width / 4 : hero.homeX;
        const x = hero.x;
        button.style.setProperty('--hero-width', Math.min(78, width / 4 - 2) + 'px');
        button.style.setProperty('--hero-spot', (left + x * zoom) + 'px');
        button.style.setProperty('--hero-top', (top + (y - 62) * zoom) + 'px');
        button.style.setProperty('--hero-height', (84 * zoom + 20) + 'px');
      });
      paint(0);
    };
    frame();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(frame) : null;
    observer?.observe(canvas);
    const timer = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? null :
      setInterval(() => {
        if (width && height && !document.hidden && canvas.isConnected) paint(performance.now() / 1000);
      }, 100);
    menu.dispose = () => {
      observer?.disconnect();
      clearInterval(timer);
    };
  }
  function renderActions() {
    const host = $('modal-actions');
    if (!importFileInput.hidden) {
      importFileInput.hidden = true;
      document.body.append(importFileInput);
    }
    host.replaceChildren();
    const portraits = [];
    let scenery;
    const atMill = menu.view === 'class-select' && menu.actions.some(a => a.millConfirm);
    $('modal').classList.toggle('mill-picker', atMill);
    if (atMill) {
      scenery = document.createElement('canvas');
      scenery.className = 'mill-lineup-scene';
      scenery.width = 960;
      scenery.height = 400;
      scenery.setAttribute('aria-hidden', 'true');
      host.append(scenery);
    }
    buttons = [];
    menuKeys = [];
    if (menu.view === 'archive-reading') {
      for (const summary of $('modal-description').querySelectorAll?.('summary') || []) {
        const index = buttons.length;
        summary.onfocus = () => {
          menuIndex = index;
          highlight();
        };
        summary.onclick = () => {
          menuIndex = index;
          highlight();
        };
        buttons.push(summary);
        menuKeys.push('__archive_formula_' + index);
      }
    }
    const commit = (entry, value) => {
      entry.value = value;
      entry.onChange(value);
      // Profile-only controls already persist their preference on change.
      // Avoid serializing the entire campaign on every volume-slider tick.
      if (started && entry.saveCampaign !== false) save();
      updateHUD();
    };
    const details = (hostElement, entry) => {
      if (!entry.detail) return;
      if (menu.view === 'class-select' && entry.detail.includes('\n')) {
        const [role, growth] = entry.detail.split('\n');
        for (const [text, className] of [
          [role, 'class-role'],
          [growth, 'class-growth'],
        ]) {
          const span = document.createElement('span');
          span.className = 'detail ' + className;
          span.textContent = translateMenu(text);
          hostElement.append(span);
        }
        return;
      }
      const span = document.createElement('span');
      span.className = 'detail';
      if (entry.showConditions) writeSkillDescription(span, translateMenu(entry.detail));
      else span.textContent = translateMenu(entry.detail);
      hostElement.append(span);
    };
    for (const [index, a] of menu.actions.entries()) {
      if (a.kind === 'section') {
        const heading = document.createElement('h3');
        heading.className = 'menu-section';
        heading.textContent = translateMenu(a.label);
        host.append(heading);
        if (a.detail) {
          const note = document.createElement('p');
          note.className = 'menu-section-detail';
          note.textContent = translateMenu(a.detail);
          host.append(note);
        }
        continue;
      }
      let b,
        fileRow = null;
      if (a.kind === 'file') {
        // Keep the native input in the visible clickable row. An invisible
        // off-menu input activated by a programmatic click can fail to show
        // the system picker in a Chromium PWA.
        b = importFileInput;
        b.hidden = false;
        b.disabled = false;
        b.setAttribute('aria-label', tr(a.label));
        b.onclick = () => {};
        fileRow = document.createElement('label');
        fileRow.className = 'menu-import-picker';
        fileRow.textContent = tr(a.label);
        if (a.detail) {
          fileRow.classList.add('has-detail');
          details(fileRow, a);
        }
        fileRow.append(b);
      } else if (a.kind === 'checkbox') {
        fileRow = document.createElement('label');
        fileRow.className = 'menu-setting-checkbox';
        b = document.createElement('input');
        b.type = 'checkbox';
        b.checked = a.value;
        b.disabled = a.disabled === true;
        b.setAttribute('aria-label', tr(a.label));
        const heading = document.createElement('span');
        heading.textContent = translateMenu(a.label);
        details(heading, a);
        fileRow.append(b, heading);
        b.onclick = () => highlight();
        b.onchange = () => commit(a, b.checked);
      } else if (a.kind === 'toggle') {
        b = document.createElement('button');
        b.className = 'menu-setting-toggle';
        const update = () => {
          b.textContent = tr(a.label) + ' · ' + tr(a.value ? 'On' : 'Off');
          b.setAttribute('aria-checked', String(a.value));
          details(b, a);
        };
        b.setAttribute('role', 'switch');
        b.disabled = a.disabled === true;
        b.onclick = () => {
          commit(a, !a.value);
          update();
        };
        update();
      } else if (a.kind === 'slider' || a.kind === 'select') {
        const row = document.createElement('label');
        row.className = 'menu-setting';
        const heading = document.createElement('span');
        heading.className = 'menu-setting-label';
        heading.textContent = translateMenu(a.label);
        row.append(heading);
        b = document.createElement(a.kind === 'slider' ? 'input' : 'select');
        b.className = 'menu-setting-input';
        b.setAttribute('aria-label', tr(a.label));
        b.disabled = a.disabled === true;
        if (a.kind === 'slider') {
          b.type = 'range';
          b.min = a.min;
          b.max = a.max;
          b.step = a.step;
          b.value = a.value;
          const output = document.createElement('output');
          const showValue = () => {
            const formatted = String(a.value) + a.suffix;
            output.textContent = formatted;
            b.setAttribute('aria-valuetext', formatted);
          };
          showValue();
          b.oninput = () => {
            commit(a, Number(b.value));
            showValue();
          };
          row.append(b, output);
        } else {
          for (const option of a.options) {
            const item = document.createElement('option');
            item.value = String(option.value);
            item.textContent = tr(option.label);
            b.append(item);
          }
          b.value = String(a.value);
          b.onchange = () => commit(a, b.value);
          row.append(b);
        }
        details(row, a);
        host.append(row);
      } else {
        b = document.createElement('button');
        b.textContent = translateMenu(a.label);
        if (a.uiPrimary) b.classList.add('menu-primary');
        if (typeof a.uiChosen === 'boolean') {
          b.classList.toggle('menu-choice-active', a.uiChosen);
          b.setAttribute('aria-pressed', String(a.uiChosen));
        }
        if (a.uiWide) b.classList.add('menu-wide');
        const isClassChoice =
          menu.view === 'class-select' &&
          ['paladin', 'mage', 'ranger', 'rogue'].includes(a.classId);
        if (isClassChoice) {
          b.classList.add('class-character-choice');
          b.replaceChildren();
          const preview = document.createElement('canvas');
          preview.className = 'class-sprite-preview';
          preview.width = 152;
          preview.height = 176;
          preview.dataset.heroClass = a.classId;
          preview.setAttribute('aria-hidden', 'true');
          const copy = document.createElement('span');
          copy.className = 'class-choice-copy';
          const name = document.createElement('span');
          name.className = 'class-choice-name';
          name.textContent = translateMenu(a.label);
          copy.append(name);
          if (!scenery) details(copy, a);
          b.append(preview, copy);
          paintClassSpritePreview(preview, a.classId);
          if (scenery) portraits.push(preview);
        } else {
          if (a.classId === 'rogue') {
            const symbol = document.createElement('span');
            symbol.setAttribute('aria-hidden', 'true');
            symbol.style.cssText = 'display:inline-flex;vertical-align:middle;margin-right:0.4em';
            symbol.innerHTML = rogueJingleIconSvg;
            b.prepend(symbol);
          }
          details(b, a);
        }
        b.disabled = a.disabled === true;
        b.classList.toggle('handwritten', !!a.handwritten);
        b.classList.toggle('tutorial-highlight', !!a.tutorialHighlight);
        b.onclick = () => {
          audio.unlock().then(() => audio.interfaceSound('confirm'));
          a.action();
          if (started && a.saveCampaign !== false) save();
          updateHUD();
        };
      }
      if (a.kind !== 'slider' && a.kind !== 'select') host.append(fileRow || b);
      const buttonIndex = buttons.length;
      b.onfocus = () => {
        if (menuIndex === buttonIndex) return;
        menuIndex = buttonIndex;
        highlight();
      };
      if (a.kind !== 'slider' && a.kind !== 'select') {
        const invoke = b.onclick;
        b.onclick = (event) => {
          menuIndex = buttonIndex;
          invoke(event);
        };
      }
      buttons.push(b);
      menuKeys.push(a.key || (a.kind || 'action') + ':' + a.label);
    }
    if (scenery) {
      try {
        paintMillLineup(scenery, portraits);
      } catch (error) {
        console.warn('Mill preview unavailable', error);
        scenery.hidden = true;
        $('modal').classList.remove('mill-picker');
      }
    }
    const back = $('close-button');
    back.hidden = false;
    back.innerHTML =
      tr('Back') +
      ' <small>' +
      input.key('confirm') +
      ' / ' +
      input.key('menu') +
      (input.key('menu') === 'Esc' ? '' : ' / Esc') +
      '</small>';
    if (platform.mode === 'phone') back.textContent = tr('Back');
    buttons.push(back);
    menuKeys.push('__back__');
    highlight();
  }
  function highlight(moveFocus = false) {
    audio.interfaceSound('select');
    buttons.forEach((b, i) => b.classList.toggle('selected', i === menuIndex));
    const selected = buttons[menuIndex];
    if (moveFocus && selected)
      (selected.disabled ? $('modal') : selected).focus?.({ preventScroll: true });
    // Never jump an answer down to the first action as its text opens.
    // Explicit keyboard navigation still scrolls a chosen action into view.
    if (moveFocus) selected?.scrollIntoView({ block: 'nearest' });
  }
  function closeMenu() {
    menu?.dispose?.();
    if (started && (!writerGuard.canWrite() || persistence.conflicted(game.s.mode))) {
      savedRunConflictMenu();
      return;
    }
    audio.interfaceSound('close');
    bindingCapture = null;
    if (game.s.challenge.pending || game.s.challenge.gameOver) gateDismissed = true;
    menu = null;
    menuHistory.length = 0;
    menuKeys = [];
    $('modal').hidden = true;
    document.body.classList.remove('menu-open');
    clearInput();
    syncJoystickPresentation();
    if (menuReturnFocus?.focus) menuReturnFocus.focus({ preventScroll: true });
    menuReturnFocus = null;
  }
  function appendNameField(initialValue = '') {
    const label = document.createElement('label'),
      field = document.createElement('input');
    label.className = 'character-name-field';
    label.textContent =
      language === 'es'
        ? 'Nombre opcional · hasta 24 caracteres'
        : 'Optional name · up to 24 characters';
    field.id = 'character-name';
    field.type = 'text';
    field.maxLength = 24;
    field.autocomplete = 'off';
    field.value = initialValue;
    field.placeholder =
      language === 'es' ? 'Déjalo vacío para decidir después' : 'Leave blank to decide later';
    label.append(field);
    if (menu?.view === 'class-select') $('modal-actions').append(label);
    else $('modal-actions').prepend(label);
    return field;
  }
  function requestName({
    title,
    description,
    onSubmit,
    onSkip,
    onDone,
    initialValue = '',
    permanent = true,
  }) {
    let field;
    const submit = () => {
      if (!field.value.trim()) return onSkip();
      const name = Campaign.normalizeCharacterName(field.value);
      if (!name) {
        $('modal-description').textContent = tr(
          'Use 1–24 letters, numbers, spaces, apostrophes, periods or hyphens.',
        );
        field.focus();
        return;
      }
      const edit = () =>
        requestName({
          title,
          description,
          onSubmit,
          onSkip,
          onDone,
          permanent,
          initialValue: name,
        });
      openMenu(
        'Keep this name?',
        name +
          (permanent
            ? '\n\nThis name can be chosen only once.'
            : '\n\nThis changes only the equipment’s name.'),
        [
          action('Confirm · ' + name, () => {
            if (!onSubmit(name)) return onDone();
            save();
            updateHUD();
            onDone();
          }),
          action('Edit name', edit),
          action('Decide later', onSkip),
        ],
        edit,
      );
    };
    openMenu(
      title,
      description,
      [action('Continue', submit), action('Skip for now', onSkip)],
      onSkip,
    );
    field = appendNameField(initialValue);
    field.onkeydown = (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
        submit();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onSkip();
      }
    };
    field.focus({ preventScroll: true });
  }
  function nameHeroMenu(regnal = false, back = characterMenu) {
    requestName({
      title: regnal ? 'Choose your Dark Lord name' : 'Name your hero',
      description: regnal
        ? 'The crown is yours. Take a new name for your reign, or decide later from Character.'
        : 'Choose your hero’s permanent name, or decide later from Character.',
      onSubmit: (name) => game.nameHero(name, regnal),
      onSkip: back,
      onDone: back,
    });
  }
  // A touch outside the dialog dismisses it and cannot activate the world or
  // a HUD control beneath it. Intro, successor and game-over choices are mandatory.
  let outsidePointerId = null;
  function dismissOutside() {
    if (!menu || (started && (game.s.challenge.pending || game.s.challenge.gameOver))) return;
    if (game.peace && game.s.finalRestCompleted && !game.s.endingAck) {
      game.s.endingAck = true;
      save();
    }
    if (menu.title === 'The Dungeons Awaken' && !game.s.awakeningAck) {
      game.s.awakeningAck = true;
      save();
    }
    closeMenu();
  }
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!menu || $('modal').contains(event.target)) {
        // WebKit can omit the click after a canceled pointerdown. A fresh
        // pointerdown must not inherit dismissal from the previous gesture.
        outsidePointerId = null;
        return;
      }
      outsidePointerId = event.pointerId;
      event.preventDefault();
      event.stopImmediatePropagation();
      dismissOutside();
    },
    true,
  );
  document.addEventListener(
    'pointerup',
    (event) => {
      if (outsidePointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true,
  );
  document.addEventListener(
    'pointercancel',
    (event) => {
      if (outsidePointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      outsidePointerId = null;
    },
    true,
  );
  document.addEventListener(
    'click',
    (event) => {
      // WebKit may not dispatch click after a prevented pointerdown.
      // Do not let an old outside-tap ID swallow a later, valid menu choice.
      if (menu && $('modal').contains(event.target)) {
        outsidePointerId = null;
        return;
      }
      if (outsidePointerId === null && !menu) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      // A nearby NPC opens on world pointerup. Its trailing click belongs
      // to that same tap. A fresh outside tap dismisses on pointerdown.
      if (outsidePointerId === null && event.target === canvas) return;
      outsidePointerId = null;
      dismissOutside();
    },
    true,
  );
  $('close-button').onclick = () => {
    audio.unlock().then(() => audio.interfaceSound('back'));
    if (started && !game.s.endingAck && game.peace && game.s.finalRestCompleted) {
      game.s.endingAck = true;
      save();
    }
    menu?.back();
  };
  const backupAdvisor = PrototypePersistence.createBackupAdvisor({ storage: localStorage });
  let titleBackupNotice = null;
  let storageProtectionState = 'unknown';
  const storageApi = navigator.storage;
  if (typeof storageApi?.persisted === 'function') {
    try {
      Promise.resolve(storageApi.persisted()).then(
        (granted) => {
          storageProtectionState = granted ? 'granted' : 'best-effort';
        },
        () => {
          storageProtectionState = 'unknown';
        },
      );
    } catch (_) {}
  } else storageProtectionState = 'unsupported';
  function storageProtectionCopy() {
    if (language === 'es')
      return storageProtectionState === 'granted'
        ? 'El navegador concedió protección contra la eliminación automática. Borrar datos o perder el dispositivo aún elimina la partida.'
        : 'El almacenamiento local puede borrarse. La protección persistente no sustituye una copia externa.';
    return storageProtectionState === 'granted'
      ? 'Browser eviction protection is granted. Clearing site data or losing the device still deletes saves.'
      : 'Browser-local saves can be removed. Persistent storage does not replace an external backup.';
  }
  function requestStorageProtection(reopen) {
    if (typeof storageApi?.persist !== 'function') {
      status('Persistent storage request unavailable. Export backups regularly.');
      return;
    }
    // Keep the request inside the user's click gesture; never at startup.
    let request;
    try {
      request = storageApi.persist();
    } catch (_) {
      status('Persistent storage request unavailable. Export backups regularly.');
      return;
    }
    Promise.resolve(request).then(
      (granted) => {
        storageProtectionState = granted ? 'granted' : 'best-effort';
        status(
          granted
            ? 'Browser storage persistence granted. External backups are still necessary.'
            : 'Persistent storage was not granted. Local saves still work; export backups.',
        );
        reopen();
      },
      () => {
        storageProtectionState = 'unknown';
        status('Persistent storage request unavailable. Export backups regularly.');
        reopen();
      },
    );
  }
  function backupReminder(mode, level) {
    if (!backupAdvisor.due(mode, level)) return '';
    backupAdvisor.shown(mode, level);
    return language === 'es'
      ? 'Conviene exportar una copia externa de esta partida. No basta con el punto de recuperación local.'
      : 'Time for an external backup. The local recovery checkpoint cannot survive cleared browser data.';
  }
  function exportCampaign(candidate) {
    try {
      const prepared = PrototypePersistence.prepareExternalExport(candidate, Campaign);
      exportSaveText(prepared.text, prepared.filename);
      // A download started; no browser API proves the file was retained.
      backupAdvisor.downloadStarted(prepared.mode, prepared.level);
      titleBackupNotice = null;
      if (!started) refreshTitleScreen();
      status('Download requested. Keep the JSON file outside browser site data.');
      return true;
    } catch (_) {
      status('Export failed. No backup file was created.');
      return false;
    }
  }
  function exportJSON(data, name) {
    exportSaveText(JSON.stringify(data, null, 2), name);
  }
  function exportSaveText(text, name) {
    const blob = new Blob([text], { type: 'application/json' }),
      url = URL.createObjectURL(blob),
      a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Stage 5: destination preparation observes only an ALREADY CONSTRUCTED zone
  // in the saved campaign. Never call zone(), enter(), tick() or gameplay RNG
  // to predict an unvisited destination. Decoded art is optional, bounded work.
  function readOnlySceneKeys(destination, combatFirst = false) {
    const sprites = typeof PrototypeSprites === 'undefined' ? null : PrototypeSprites;
    if (!sprites?.definitionFor || !game?.s?.zones) return [];
    const known = game.s.zones[destination] || null;
    const region = game.regionIndex(destination);
    // Prepare combat sprites and animations from the actual admitted scene,
    // not just the first few visible actors. A save already records the hero,
    // companions, living enemies and known encounter locations.
    const hero = game.hero;
    const companions =
      typeof game.activeParty === 'function'
        ? game.activeParty().map((actor) => ({ ...actor, renderKind: 'ally' }))
        : [];
    const distance = (e) => Math.hypot(e.x - hero.x, e.y - hero.y);
    const leaders = (e) => e.type === 'boss' || e.fieldCaptain || e.roomCaptain || e.captain;
    const enemies =
      known && destination === game.zoneId
        ? (known.enemies || [])
            .filter((e) => e.hp > 0 && Number.isFinite(e.x) && Number.isFinite(e.y))
            .sort((a, b) => Number(leaders(b)) - Number(leaders(a)) || distance(a) - distance(b))
            .map((e) => ({ ...e, renderKind: 'enemy' }))
        : [];
    // Only native entry or a restored save makes encounter placement real.
    // Whole dungeon interiors and all already-spawned outdoor enemy classes
    // are eligible; field bosses are never left for combat-time decoding.
    const imminent = combatFirst ? enemies.filter((e) => leaders(e) || distance(e) <= 850) : [];
    const fringe = enemies;
    const neighbors =
      known && destination === game.zoneId
        ? [
            ...(known.npcs || []).map((e) => ({ ...e, renderKind: 'npc' })),
            ...(known.props || []).map((e) => ({ ...e, renderKind: 'prop' })),
            ...(known.buildings || []).map((e) => ({ ...e, renderKind: 'building' })),
            ...(known.nodes || []).map((e) => ({ ...e, renderKind: 'node' })),
          ]
            .filter((e) => Number.isFinite(e.x) && Number.isFinite(e.y))
            .sort((a, b) => distance(a) - distance(b))
        : [];
    const keys = new Set();
    for (const actor of [
      ...imminent,
      { ...hero, renderKind: 'hero' },
      ...companions,
      ...fringe,
      ...neighbors,
    ]) {
      // Appearance lookup never calls Campaign.zone()/enter() or consumes RNG.
      const match = sprites.definitionFor(actor, region, !!game.s.rescued?.[actor.family]);
      if (match?.key) keys.add(match.key);
    }
    return [...keys];
  }
  function combatCriticalArrival(destination) {
    // Main dungeons, side interiors and supply rooms can place hostile actors
    // within engagement range of spawn. Their first *visible* encounter frame
    // takes priority over all optional asset warming, even on a revisited zone.
    // All three definitions are read-only catalog lookups, not zone creation.
    return (
      Campaign.dungeonIds.includes(destination) ||
      !!game.sideDungeon?.(destination) ||
      !!game.supplyRoom?.(destination)
    );
  }
  function warmScene(destination, combatFirst = false) {
    const sprites = typeof PrototypeSprites === 'undefined' ? null : PrototypeSprites;
    const trace = startup?.loading?.('scene-sprites', { zone: destination });
    if (!sprites?.warm || document.hidden) {
      trace?.('skipped', { reason: document.hidden ? 'hidden' : 'unavailable' });
      return null;
    }
    const keys = readOnlySceneKeys(destination, combatFirst);
    if (!keys.length) {
      trace?.('skipped', { reason: 'no-matching-keys' });
      return null;
    }
    // Loading is readiness-driven: a slow decode is not a failed decode.
    // Missing or broken images settle independently in the sprite cache.
    // This never changes campaign state, game randomness or simulation time.
    return Promise.resolve()
      .then(() => sprites.warm(keys, combatFirst ? { variants: true, clips: true, trace } : { trace }))
      .catch(() => { trace?.('failed', { reason: 'warm-rejected' }); return null; });
  }
  function prepareGpuForArrival() {
    if (graphicsController.status().mode !== 'webgl2' || typeof pixiGame.warmArrival !== 'function')
      return null;
    // Await real GPU readiness rather than treating slow hardware as a failure.
    // Actual Pixi errors/context cancellation still return false for Canvas recovery.
    return awaitResponsiveGraphics(
      Promise.resolve()
        .then(() => pixiGame.warmArrival())
        .catch(() => false),
      'arrival',
    );
  }
  function drawReadyScene() {
    if (titleLoading) startupEvent('scene-draw-start', startupGraphics());
    try {
      drawWorld();
      if (titleLoading) startupEvent('scene-draw-completed', startupGraphics());
      return true;
    } catch (error) {
      if (titleLoading)
        startupEvent('scene-draw-failed', {
          failureType: 'scene-render-failed',
          failureStage: 'first-scene',
          failureMessage: error?.message,
        });
      // A first-use WebGL exception must not strand the player behind loading.
      try {
        graphicsController.webglFailed({
          type: 'render-exception',
          stage: 'first-scene',
          message: String(error?.message || error),
        });
        renderer.setRenderLayer('full');
        renderer.draw();
        if (titleLoading)
          startupEvent('scene-draw-completed', { ...startupGraphics(), reason: 'canvas-fallback' });
        return true;
      } catch (_) {
        if (titleLoading) startupEvent('scene-draw-failed', startupGraphics());
        return false;
      }
    }
  }
  function transitionLoadingText(label, step) {
    const host = $('scene-loading-text');
    const es = language === 'es';
    host.classList.add('loading-active');
    host.textContent =
      step === 'paint'
        ? es
          ? 'Preparando la zona…'
          : 'Preparing the area…'
        : (es ? 'Preparando viaje · ' : 'Preparing travel · ') + label;
  }
  function cancelSceneTransition() {
    const previous = sceneTransition;
    if (!previous) return;
    ++sceneTransitionEpoch;
    previous.resolveSkip?.(false);
    sceneTransition = null;
    $('scene-loading').hidden = true;
    $('scene-loading-retry').hidden = true;
    // If the gameplay commit occurred, do not roll back or replay it.
    // Title and game menus may not suspend the soundtrack on travel cleanup.
    last = performance.now();
    audio.setPaused(!focused || document.hidden);
  }
  function revealSceneTransition(token) {
    const ticket = sceneTransition;
    if (!ticket || ticket.token !== token || !ticket.committed) return;
    if (document.hidden || !focused || !writerGuard.canWrite()) return;
    if (game !== ticket.campaign || game.zoneId !== ticket.destination) {
      cancelSceneTransition();
      return;
    }
    // Native admission has finished. Keep the interlude opaque until the
    // terrain, actors and GPU are ready, then validate one actual draw.
    if (!ticket.preparationStarted) {
      ticket.preparationStarted = true;
      const gpuWarmup = prepareGpuForArrival();
      if (gpuWarmup) {
        ticket.gpuPreparing = true;
        void gpuWarmup.then((ready) => {
          if (sceneTransition?.token !== token || ticket.campaign !== game) return;
          if (document.hidden || !focused) {
            ticket.gpuPreparing = ticket.preparationStarted = false;
            return;
          }
          if (!ready)
            graphicsController.webglFailed({
              type: 'arrival-preparation-failed',
              stage: 'arrival-upload',
              message: 'The GPU arrival scene could not be prepared',
            });
          ticket.gpuPreparing = false;
          requestAnimationFrame(() => revealSceneTransition(token));
        });
        return;
      }
    }
    if (ticket.gpuPreparing) return;
    if (!drawReadyScene()) {
      // Preserve committed progress. Leave a clear retryable interruption state
      // rather than showing a partially rendered world.
      $('scene-loading-text').classList.remove('loading-active');
      $('scene-loading-text').textContent =
        language === 'es'
          ? 'No se pudo dibujar la llegada. Intenta de nuevo.'
          : 'Arrival could not be drawn. Retry loading.';
      $('scene-loading-retry').textContent =
        language === 'es' ? 'Reintentar carga' : 'Retry loading';
      ticket.drawFailed = true;
      $('scene-loading-retry').hidden = false;
      $('scene-loading-retry').focus?.({ preventScroll: true });
      return;
    }
    rendererEvent('arrival-revealed', ticket.destination);
    cancelSceneTransition();
    clearHeroQueue();
    cancelCharge(false);
    clearInput();
    last = performance.now();
    frameSkip.suspend();
    runtime.reset();
    fps.suspend();
    updateHUD();
    $('menu-button').focus?.({ preventScroll: true });
  }
  function sceneTransitionTo(destination, label, commit) {
    if (
      !started ||
      sceneTransition ||
      document.hidden ||
      !focused ||
      !writerGuard.canWrite() ||
      persistence.conflicted(game.s.mode)
    )
      return false;
    const token = ++sceneTransitionEpoch;
    const campaign = game;
    rendererEvent('arrival-start', destination);
    sceneTransition = { token, campaign, destination, committed: false };
    $('scene-loading').hidden = false;
    $('scene-loading-retry').hidden = true;
    transitionLoadingText(label || destination, 'warm');
    clearHeroQueue();
    cancelCharge(false);
    clearInput();
    audio.setPaused(true);
    const proceed = () => {
      if (
        sceneTransition?.token !== token ||
        document.hidden ||
        !focused ||
        !writerGuard.canWrite() ||
        game !== campaign
      ) {
        if (sceneTransition?.token === token) cancelSceneTransition();
        return;
      }
      let accepted = false;
      try {
        accepted = !!commit();
      } catch (_) {
        accepted = false;
      }
      if (!accepted || game.zoneId !== destination) {
        cancelSceneTransition();
        return;
      }
      sceneTransition.committed = true;
      rendererEvent('arrival-committed', destination);
      // Only the existing domain action may spend fare, reset encounters,
      // create the entered zone or update quest/discovery state.
      if (menu) closeMenu();
      // Keep the same status line throughout this trip.
      if (!save()) status('Saving failed. Export your run before closing.');
      // Native enter() has now built the real dungeon and placed the hero and
      // nearby enemies. Warm the close-range encounter artwork *after* that
      // authoritative step while the clock is stopped and the screen covered.
      // Never spend an unbounded period trying to complete optional atlas art.
      const encounterWarmup = warmScene(destination, true);
      const reveal = () => {
        if (sceneTransition?.token !== token) return;
        requestAnimationFrame(() => revealSceneTransition(token));
      };
      if (encounterWarmup) void encounterWarmup.then(reveal, reveal);
      else reveal();
    };
    // Dungeon entries are combat-critical: do not wait on an optional atlas,
    // decoration, or procedural upload before performing native admission.
    // Simulation remains held until the committed first frame is drawn and
    // the opaque interlude is removed. No artificial combat grace period.
    const critical = combatCriticalArrival(destination);
    const pending = critical ? null : warmScene(destination);
    if (pending) void pending.then(proceed, proceed);
    else proceed();
    return true;
  }

  // Presentation-only title surface: never tick or autosave a loaded campaign.
  function challengeLabels(candidate) {
    return (
      (candidate.isNightmare() ? ' · ' + (language === 'es' ? 'Pesadilla' : 'Nightmare') : '') +
      (candidate.s.challenge.succession ? ' · ' + (language === 'es' ? 'Sucesión' : 'Succession') : '')
    );
  }
  function refreshTitleScreen() {
    if (!titleScreen) return;
    const es = language === 'es';
    const t = (en, spanish) => (es ? spanish : en);
    titleScreen
      .querySelector?.('nav')
      ?.setAttribute?.('aria-label', es ? 'Menú principal' : 'Main menu');
    $('title-tagline').hidden = true;
    $('title-tagline').textContent = '';
    const valid = loaded && !!game?.s && !persistence.loadFailed(game.s.mode);
    const place = valid
      ? D.regions.find((region) => region.id === game.zoneId)?.name ||
        D.bosses.find((boss) => boss.id === game.zoneId)?.place ||
        game.zoneId
      : '';
    // Remind on the paused title, not in combat and not as a modal.
    if (
      valid &&
      !titleLoading &&
      !startupUpdatePending &&
      !titleScreen.hidden &&
      !titleBackupNotice &&
      backupAdvisor.due(game.s.mode, game.hero.level)
    ) {
      titleBackupNotice = { mode: game.s.mode };
      backupAdvisor.shown(game.s.mode, game.hero.level);
    }
    const titleReminder =
      valid && !titleLoading && titleBackupNotice?.mode === game.s.mode
        ? t(' · Consider an external backup', ' · Conviene exportar una copia externa')
        : '';
    $('title-preview').textContent = valid
      ? t('Saved adventure', 'Aventura guardada') +
        ' · ' +
        (game.hero.name || heroClassLabel(game.hero.class)) +
        ' · ' +
        t('Level ', 'Nivel ') +
        game.hero.level +
        challengeLabels(game) +
        ' · ' +
        place +
        titleReminder
      : persistence.loadFailed(profile.activeMode)
        ? t('Saved adventure needs recovery', 'La partida requiere recuperación')
        : '';
    const notice = $('title-save-transition');
    const showTransition = transitionNotice === 'notice' || transitionNotice === 'retry';
    notice.hidden = !showTransition || titleLoading || titleImportNotice || titleScreen.hidden;
    if (!notice.hidden) {
      $('title-save-transition-heading').textContent = t('New save system', 'Nuevo sistema de guardado');
      $('title-save-transition-text').textContent =
        transitionNotice === 'retry'
          ? t(
              'We couldn’t finish removing old saves. We’ll try again the next time you open the game.',
              'No pudimos terminar de eliminar las partidas antiguas. Volveremos a intentarlo cuando abras el juego.',
            )
          : valid || persistence.loadFailed(profile.activeMode)
            ? t(
                'We removed older, incompatible saves from this device. Your current saves are unchanged.',
                'Eliminamos de este dispositivo las partidas antiguas incompatibles. Tus partidas actuales siguen intactas.',
              )
            : t(
                'We’ve improved how the game saves your progress. We removed incompatible saves from this device. Start a new adventure.',
                'Mejoramos la forma de guardar tu progreso. Eliminamos de este dispositivo las partidas incompatibles. Empieza una nueva aventura.',
              );
      if (transitionNotice === 'notice' && !document.hidden) persistence.acknowledgeTransition();
    }
    const importFeedback = $('title-import-feedback');
    importFeedback.hidden = !titleImportNotice || titleLoading;
    importFeedback.textContent = titleImportNotice
      ? t(
          'Import successful. Select Continue to play.',
          'Importación completada. Selecciona Continuar para jugar.',
        )
      : '';
    $('title-continue').hidden = !valid;
    $('title-continue').textContent = t('Continue', 'Continuar');
    $('title-new').textContent = t('New Game', 'Nueva partida');
    $('title-developer').textContent = t('Developer Mode', 'Modo de desarrollo');
    $('title-saves').textContent = t('Saved Games', 'Partidas guardadas');
    $('title-saves').title = t('Saved Games & Backups', 'Partidas y copias de seguridad');
    $('title-settings').textContent = t('Settings', 'Ajustes');
    $('title-help').textContent = t('Help & Credits', 'Ayuda y créditos');
    refreshStartupUpdateNotice();
    $('title-continue').disabled =
      startupUpdatePending ||
      titleLoading ||
      !valid ||
      !writerGuard.canWrite() ||
      persistence.conflicted(game.s.mode) ||
      !!game.s.challenge?.gameOver;
    for (const id of ['title-new', 'title-developer', 'title-saves', 'title-settings', 'title-help'])
      $(id).disabled = startupUpdatePending || titleLoading;
    if (!titleLoading) {
      $('title-loading').hidden = true;
      $('title-loading').textContent = '';
    }
  }
  function showTitleScreen(reason = 'internal') {
    if (titleLoading) startup?.interrupt(reason);
    graphicsController.interruptPreparation?.();
    pixiGame.cancelArrival?.();
    if (started || titleLoading) notePlaytestLifecycle('return-to-title', { reason });
    titleBackupNotice = null;
    ++titleEpoch;
    titleLoading = false;
    cancelSceneTransition();
    started = false;
    updateGpuTrial(graphicsController.status());
    paused = false;
    clearHeroQueue();
    cancelCharge(false);
    clearInput();
    // Title stops gameplay simulation, not its own theme's audio clock.
    audio.setPaused(!focused || document.hidden);
    last = performance.now();
    if (menu) {
      menu.dispose?.();
      menu = null;
      menuHistory.length = 0;
      $('modal').hidden = true;
      document.body.classList.remove('menu-open');
    }
    const showWelcome = !startupUpdatePending && firstLanguageChoice;
    titleScreen.hidden = startupUpdatePending || showWelcome;
    if (!titleScreen.hidden) startupEvent('title-shown', { reason, ready: true });
    if (languageWelcome) languageWelcome.hidden = !showWelcome;
    $('startup-update').hidden = !startupUpdatePending;
    document.body.classList.add('title-active');
    // No sprite, material or GPU warmup until Continue/New Game is chosen.
    titleWarmup = null;
    refreshTitleScreen();
    if (!startupUpdatePending) {
      if (showWelcome) {
        languageWelcome?.querySelector('button')?.focus?.({ preventScroll: true });
      } else {
        const primary = $('title-continue').disabled ? $('title-new') : $('title-continue');
        primary.focus?.({ preventScroll: true });
        // Returning from gameplay must change the score in this same
        // transition, even when the next requestAnimationFrame is delayed.
        updateTitleSoundtrack();
      }
    }
  }
  function enterPreparedScene() {
    if (startupUpdatePending || titleLoading || started || !loaded || !writerGuard.canWrite())
      return;
    if (persistence.conflicted(game.s.mode)) return savedRunConflictMenu();
    startup?.entry(nextStartupEntry);
    nextStartupEntry = 'continue';
    startupEvent('sprites-start', { zone: game.zoneId });
    // Continue is already a browser gesture. Unlock before asynchronous warmup.
    const entryUnlock = audio.unlock();
    titleLoading = true;
    transitionNotice = 'done';
    titleImportNotice = false;
    const epoch = ++titleEpoch;
    // First-scene resources belong to this explicit entry, not idle title.
    if (typeof PrototypeMaterials !== 'undefined') void PrototypeMaterials.load();
    titleWarmup = warmScene(game.zoneId, true);
    const awaitWarmup = (pending, onSettled) =>
      pending ? void pending.then(onSettled, onSettled) : onSettled();
    $('title-loading').hidden = false;
    $('title-loading').textContent =
      language === 'es' ? 'Cargando…' : 'Loading…';
    refreshTitleScreen();
    clearHeroQueue();
    cancelCharge(false);
    clearInput();
    let campaign = game;
    let entryAudioAttempted = false;
    const reveal = () => {
      if (epoch !== titleEpoch) return;
      if (document.hidden || !writerGuard.canWrite() || campaign !== game) {
        titleLoading = false;
        refreshTitleScreen();
        return;
      }
      startupEvent('sprites-settled', { zone: game.zoneId, skipped: !titleWarmup });
      startupEvent('save-recovery-start');
      // Only Continue authorizes abnormal-session recovery.
      recoverLoadedSession();
      startupEvent('save-recovery-finished', { zone: game.zoneId });
      // Crash recovery may replace the Campaign object with a safe-location
      // clone. Continue's readiness guards must track that validated recovery,
      // not silently abandon the title in its disabled loading state.
      campaign = game;
      if (menu) closeMenu();
      const finish = () => {
        if (epoch !== titleEpoch) return;
        if (document.hidden || !writerGuard.canWrite() || campaign !== game) {
          titleLoading = false;
          refreshTitleScreen();
          return;
        }
        // Without Web Audio (or in a non-browser test shell), enter normally.
        // A missing audio device must never defer campaign activation.
        if (!entryAudioAttempted && audio.ctx) {
          entryAudioAttempted = true;
          startupEvent('audio-start');
          const trace = startup?.loading?.('soundtrack', { zone: game.zoneId });
          // Start the destination score before movement is enabled. Missing
          // audio must not trap the player behind a permanent loading screen.
          const ready = Promise.resolve(entryUnlock)
            .then((unlocked) => {
              if (
                !unlocked ||
                epoch !== titleEpoch ||
                document.hidden ||
                !writerGuard.canWrite() ||
                campaign !== game ||
                !titleLoading
              )
                return false;
              audio.update(game, false, {
                started: true,
                menu: false,
                paused: false,
                backgrounded: false,
              });
              return audio.productionPending || true;
            })
            .catch(() => false);
          void Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 5000))]).then(
            (result) => {
              trace?.(result === undefined ? 'timeout' : result ? 'ready' : 'stopped');
              if (epoch === titleEpoch) startupEvent('audio-settled');
              requestAnimationFrame(finish);
            },
          );
          return;
        }
        titleLoading = false;
        started = true;
        lastBlockedBackAt = 0;
        armBrowserBackGuard();
        updateGpuTrial(graphicsController.status());
        titleScreen.hidden = true;
        document.body.classList.remove('title-active');
        paused = false;
        last = performance.now();
        saveTimer = 0;
        frameSkip.suspend();
        runtime.reset();
        fps.suspend();
        restartGuard.arm(game);
        queueNpeArrival();
        updateHUD();
        audio.setPaused(false);
        $('menu-button').focus?.({ preventScroll: true });
        startupEvent('scene-revealed', { ...startupGraphics(), zone: game.zoneId });
        startupEvent('controls-ready', startupGraphics());
      };
      const paint = () => {
        if (epoch !== titleEpoch) return;
        if (document.hidden || !writerGuard.canWrite() || campaign !== game) {
          titleLoading = false;
          refreshTitleScreen();
          return;
        }
        const showReadyFrame = () => {
          if (
            epoch !== titleEpoch ||
            document.hidden ||
            campaign !== game ||
            !writerGuard.canWrite()
          )
            return;
          const drawPrepared = () => {
            if (epoch !== titleEpoch || campaign !== game || document.hidden || !writerGuard.canWrite()) return;
            if (drawReadyScene()) return requestAnimationFrame(finish);
            titleLoading = false;
            status('Unable to prepare the game scene. Canvas backup is available.');
            refreshTitleScreen();
          };
          startupEvent('arrival-start', startupGraphics());
          const gpuWarmup = prepareGpuForArrival();
          if (gpuWarmup)
            void gpuWarmup.then((ready) => {
              if (epoch !== titleEpoch || campaign !== game || document.hidden) return;
              startupEvent('arrival-settled', { ready: ready === true, ...startupGraphics() });
              if (!ready)
                graphicsController.webglFailed({
                  type: 'arrival-preparation-failed',
                  stage: 'arrival-upload',
                  message: 'The GPU arrival scene could not be prepared',
                });
              drawPrepared();
            });
          else {
            startupEvent('arrival-settled', { ready: true, ...startupGraphics() });
            drawPrepared();
          }
        };
        // The save supplies the actual zone/hero/party. Only after recovery
        // and that scene's sprite warmup do we initialize confirmed Pixi,
        // all behind the SAME title loading surface. New Game shares this path.
        const gpuState = graphicsController.status();
        const shouldRestorePixi =
          (previousRendererChoice.renderer === 'webgl2' || gpuState.recoveryPending) &&
          !gpuState.recoveryPaused &&
          gpuState.phase === 'canvas' &&
          gpuState.preferredRenderer === 'webgl2';
        if (!shouldRestorePixi) return showReadyFrame();
        startupEvent('gpu-start', startupGraphics());
        const restoration = graphicsController.resumeConfirmedWebGL();
        const observedReadyFrame = (ready) => {
          if (epoch === titleEpoch)
            startupEvent('gpu-settled', { ready: ready === true, ...startupGraphics() });
          showReadyFrame();
        };
        void restoration.then(observedReadyFrame, observedReadyFrame);
      };
      // Recovering an unclean save can change the spawn after title warmup.
      const actual = warmScene(game.zoneId, true);
      awaitWarmup(actual, paint);
    };
    awaitWarmup(titleWarmup, reveal);
  }
  // Protect accidental Safari Back swipes; repeat Back within three seconds to leave.
  let backGuardArmed = false,
    lastBlockedBackAt = 0;
  function armBrowserBackGuard() {
    if (backGuardArmed || !window.history?.pushState) return;
    try {
      window.history.pushState({ sibdlpGameGuard: true }, '', location.href);
      backGuardArmed = true;
    } catch (_) {
      /* Embedded/locked history: keep native navigation. */
    }
  }
  function returnToTitleScreen() {
    if (!started || !writerGuard.canWrite() || !save()) {
      status('Saving failed. Export your run before closing.');
      return;
    }
    if (!crashRecoveryPending && !frameSkip.emergency) restartGuard.clean();
    showTitleScreen('manual-menu');
    foregroundCheckDue = true;
    checkForegroundUpdate('manual-menu');
    // Return to Main Menu is an explicit user gesture. Resume an interrupted
    // audio context and reselect title after Safari finishes the resume.
    if (!document.hidden && focused && audio.ctx?.state !== 'running')
      void audio.unlock().then((unlocked) => {
        if (unlocked) updateTitleSoundtrack();
      });
  }
  function developerMenu() {
    if (titleLoading || startupUpdatePending || started) return;
    if (!writerGuard.canWrite()) return savedRunConflictMenu();
    developerEnabled = true;
    const candidate = persistence.load('developer');
    if (!candidate && persistence.loadFailed('developer')) return savedRunRecoveryMenu('developer');
    if (!candidate) return chooseClass('developer', false, showTitleScreen);
    const es = language === 'es';
    openMenu(
      es ? 'Modo de desarrollo' : 'Developer Mode',
      (candidate.hero.name || heroClassLabel(candidate.hero.class)) +
        (es ? ' · Nivel ' : ' · Level ') + candidate.hero.level,
      [
        action(es ? 'Continuar' : 'Continue', () => {
          if (selectSavedMode('developer')) enterPreparedScene();
        }),
        action(es ? 'Nueva partida de desarrollo' : 'New Developer Mode run',
          () => chooseClass('developer', false, developerMenu)),
      ],
      showTitleScreen,
    );
  }
  function selectSavedMode(mode) {
    if (!writerGuard.canWrite()) return savedRunConflictMenu();
    const candidate = persistence.load(mode);
    if (!candidate) return savedRunRecoveryMenu(mode);
    game = activateLiveCritical(candidate);
    loaded = true;
    titleImportNotice = false;
    if (!['developer', 'arena'].includes(mode)) profile.activeMode = mode;
    persistProfile();
    showTitleScreen();
    return true;
  }
  function titleSaveMenu() {
    const modes = [
      'normal',
      // Only show a historical slot if it exists; never create one from New Game.
      ...(persistence.exists('nightmare') || persistence.loadFailed('nightmare')
        ? ['nightmare'] : []),
      ...(developerEnabled ? ['developer'] : []),
      ...(combatDiagnosticsEnabled ? ['arena'] : []),
    ];
    const reminder = loaded ? backupReminder(game.s.mode, game.hero.level) : '';
    const es = language === 'es';
    const detail = (en, spanish) => (es ? spanish : en);
    const wide = (entry) => {
      entry.uiWide = true;
      return entry;
    };
    openMenu(
      'Saved Games & Backups',
      '',
      [
        menuControls.section(es ? 'Tus partidas' : 'Your adventures'),
        ...modes.map((mode) => {
          const candidate = persistence.load(mode, { rememberCheckpoint: false });
          return action(
            mode === 'normal'
              ? detail('Adventure', 'Aventura')
              : mode === 'nightmare'
                ? 'Nightmare'
                : mode === 'developer'
                  ? 'Developer'
                  : 'Combat Diagnostics',
            () => selectSavedMode(mode),
            candidate
              ? (candidate.hero.name || heroClassLabel(candidate.hero.class)) +
                  ' · ' +
                  (es ? 'Nivel ' : 'Level ') +
                  candidate.hero.level +
                  challengeLabels(candidate) +
                  ' · ' +
                  detail('Select to continue this campaign.', 'Elige esta partida para continuar.')
              : detail('No usable save found.', 'No hay ninguna partida válida.'),
            !candidate,
          );
        }),
        // A damaged primary save needs its recovery entry near its slot,
        // not hidden below unrelated downloads and storage controls.
        ...modes
          .filter((mode) => persistence.loadFailed(mode))
          .map((mode) =>
            wide(
              recoveryInspection(
                (es ? 'Recuperar ' : 'Recover ') + mode,
                () => savedRunRecoveryMenu(mode),
                detail(
                  'Review recovery options before replacing anything.',
                  'Revisa las opciones antes de reemplazar una partida.',
                ),
              ),
            ),
          ),
        menuControls.section(es ? 'Copias de seguridad' : 'Backups'),
        ...modes
          .filter((mode) => persistence.exists(mode))
          .map((mode) => ({
            label: (es ? 'Exportar ' : 'Export ') + (mode === 'normal' ? detail('adventure', 'aventura') : mode),
            detail: detail(
              'Download a JSON backup outside this browser. ' +
                (reminder
                  ? 'An external backup is recommended now.'
                  : 'Clearing site data can erase local saves.'),
              'Descarga una copia JSON fuera del navegador. ' +
                (reminder
                  ? 'Conviene hacer una copia externa ahora.'
                  : 'Borrar datos del sitio puede eliminar las partidas.'),
            ),
            action: () => {
              try {
                const candidate = persistence.load(mode);
                if (!candidate) throw Error('Invalid primary');
                exportCampaign(candidate);
              } catch (_) {
                status('Export failed. No backup file was created.');
              }
            },
          })),
        {
          kind: 'file',
          label: 'Import save',
          detail: detail(
            'Choose a JSON backup. You will review it before replacing a run.',
            'Elige una copia JSON. Podrás revisarla antes de reemplazar una partida.',
          ),
        },
        menuControls.section(es ? 'Recuperación y almacenamiento' : 'Recovery & storage'),
        wide(
          recoveryInspection(
            'Try recovery',
            () => savedRunRecoveryMenu(loaded ? game.s.mode : profile.activeMode),
            detail(
              'Restore a local checkpoint if a campaign cannot open.',
              'Recupera un punto local si una partida no se puede abrir.',
            ),
          ),
        ),
        ...(typeof storageApi?.persist === 'function' && storageProtectionState !== 'granted'
          ? [
              wide(
                action(
                  'Request persistent storage',
                  () => requestStorageProtection(titleSaveMenu),
                  detail(
                    'Ask the browser to protect local saves. External backups are still needed.',
                    'Pide al navegador que proteja las partidas. Conserva también copias externas.',
                  ),
                ),
              ),
            ]
          : []),
      ],
      showTitleScreen,
      { view: 'title-saves' },
    );
  }
  function titleHelpMenu() {
    const es = language === 'es';
    const say = (english, spanish) => (es ? spanish : english);
    const read = (enTitle, esTitle, enBody, esBody, back = titleHelpMenu) =>
      openMenu(say(enTitle, esTitle), say(enBody, esBody), [], back, {
        view: 'title-help-reading',
      });
    const link = (en, spanish, onChoose, enDetail = '', esDetail = '') =>
      action(say(en, spanish), onChoose, say(enDetail, esDetail));

    const advancedDiagnostics = () =>
      openMenu(
        say('Advanced diagnostics', 'Diagnósticos avanzados'),
        say(
          'Only needed when investigating a problem.',
          'Solo se necesitan para investigar un problema.',
        ),
        [
          link(
            'Renderer profiling',
            'Medir el renderizado',
            () =>
              read(
                'Renderer profiling',
                'Medir el renderizado',
                'To investigate a slowdown, open Settings → Playtest tools → Start renderer profiling. Return to the game, reproduce the slowdown, then stop profiling and choose Export playtest report. The measurements indicate CPU work and slow frames; they do not measure actual displayed FPS. Keep profiling off during normal play.',
                'Para investigar una pausa, abre Ajustes → Herramientas de prueba → Iniciar medición del renderizado. Vuelve al juego, reproduce la pausa y luego detén la medición y exporta el informe. Los datos indican trabajo de CPU y fotogramas lentos; no miden directamente los fotogramas mostrados. Deja la medición desactivada al jugar normalmente.',
                advancedDiagnostics,
              ),
            'Record slow frames when requested.',
            'Registra fotogramas lentos cuando haga falta.',
          ),
          link('Navigation profiling', 'Medir la navegación', () =>
            read(
              'Navigation profiling',
              'Medir la navegación',
              'Navigation profiling records selected movement and route-finding work. Find it under Settings → Playtest tools. Stop the recording after the problem, then export a playtest report. It is not needed for normal gameplay.',
              'La medición de navegación registra parte del trabajo de movimiento y búsqueda de rutas. Está en Ajustes → Herramientas de prueba. Detén la medición tras el problema y exporta un informe. No se necesita para jugar normalmente.',
              advancedDiagnostics,
            ),
          ),
        ],
        troubleshooting,
        { view: 'title-help' },
      );

    const reportEmail = 'joedoragon@gmail.com';
    const reportProblem = (feedback = '') =>
      openMenu(
        say('Report a problem', 'Informar de un problema'),
        {
          summary: say(
            'If the game is not working correctly, you can help the creator investigate the problem by following these steps.',
            'Si el juego no funciona correctamente, puedes ayudar al creador a investigar el problema siguiendo estos pasos.',
          ),
          sections: [
            {
              title: say('1. Generate a playtest report', '1. Genera un informe de prueba'),
              text: say(
                'As soon as possible after the problem occurs, open:',
                'Lo antes posible después de que ocurra el problema, accede a:',
              ),
              paragraphs: [
                say(
                  'Settings → Playtest tools → Export playtest report',
                  'Ajustes → Herramientas de prueba → Exportar informe de prueba',
                ),
                say(
                  'You can also use the export button below. If you are playing, export before closing or reloading the game.',
                  'También puedes usar el botón de exportación de abajo. Si estás jugando, exporta antes de cerrar o recargar el juego.',
                ),
                say(
                  'The downloaded file contains recent gameplay events, performance measurements and technical information that will help identify the problem. You do not need to activate any additional diagnostic tools.',
                  'El archivo descargado contiene un registro de los acontecimientos recientes del juego, mediciones de rendimiento y datos técnicos que ayudarán a identificar el problema. No necesitas activar ninguna herramienta de diagnóstico adicional.',
                ),
              ],
            },
            {
              title: say('2. Send the report to the creator', '2. Envía el informe al creador'),
              text: say('Send the downloaded file to:', 'Envía el archivo descargado a:'),
              paragraphs: [
                reportEmail,
                say(
                  'Please include a brief description of what happened. A few words are enough. You can also attach a screenshot if available.',
                  'Incluye, por favor, una breve explicación de lo ocurrido. Basta con unas pocas palabras. También puedes adjuntar una captura de pantalla si dispones de ella.',
                ),
              ],
            },
          ],
          note: [
            say(
              'The report is not a saved game and is not sent automatically. Review the file before sharing.',
              'El informe no es una partida guardada ni se envía automáticamente. Revisa el archivo antes de compartirlo.',
            ),
            feedback,
          ]
            .filter(Boolean)
            .join('\n\n'),
        },
        [
          performanceAction(
            say('Export playtest report', 'Exportar informe de prueba'),
            exportPlaytestReport,
            say('Download the report file.', 'Descarga el archivo del informe.'),
          ),
          performanceAction(
            say('Copy email address', 'Copiar dirección de correo'),
            async () => {
              const activeMenu = menu;
              let message;
              try {
                await navigator.clipboard.writeText(reportEmail);
                message = say('Email address copied.', 'Dirección de correo copiada.');
              } catch (_) {
                message = say(
                  'Could not copy automatically. Select the email address above to copy it.',
                  'No se pudo copiar automáticamente. Selecciona la dirección de arriba para copiarla.',
                );
              }
              if (menu === activeMenu) reportProblem(message);
            },
            reportEmail,
          ),
        ],
        troubleshooting,
        { view: 'report-problem' },
      );

    const troubleshooting = () =>
      openMenu(
        say('Troubleshooting & reports', 'Problemas e informes'),
        say(
          'Simple steps first. Technical tools are optional.',
          'Primero los pasos sencillos. Las herramientas técnicas son opcionales.',
        ),
        [
          link(
            'Report a problem',
            'Informar de un problema',
            () => reportProblem(),
            'Screenshots and playtest reports.',
            'Capturas e informes de prueba.',
          ),
          link('Graphics troubleshooting', 'Resolver problemas gráficos', () =>
            read(
              'Graphics troubleshooting',
              'Resolver problemas gráficos',
              'PixiJS WebGL2 normally draws the world with your graphics processor. Canvas 2D is a compatible backup; both use the same saves. If play is sluggish, try Auto optimization or Canvas 2D in Settings → Screen and performance. Rendering resolution is another available choice, but lowering it is optional and reduces sharpness. Change one setting at a time to judge the result; performance cannot be guaranteed on every device.',
              'PixiJS WebGL2 suele dibujar el mundo con el procesador gráfico. Canvas 2D es la alternativa compatible; ambos usan las mismas partidas. Si el juego va lento, prueba Optimización automática o Canvas 2D en Ajustes → Pantalla y rendimiento. También puedes cambiar la resolución, aunque reducirla es opcional y pierde nitidez. Cambia una opción cada vez; no se garantiza la fluidez en todos los dispositivos.',
              troubleshooting,
            ),
          ),
          link(
            'Advanced diagnostics',
            'Diagnósticos avanzados',
            advancedDiagnostics,
            'Optional performance recording tools.',
            'Herramientas opcionales de medición.',
          ),
        ],
        titleHelpMenu,
        { view: 'title-help' },
      );

    const about = () =>
      openMenu(
        say('About, version & credits', 'Acerca de, versión y créditos'),
        '',
        [
          link('Installed version', 'Versión instalada', () =>
            read(
              'Version and development',
              'Versión y desarrollo',
              'Installed build: ' +
                PrototypeBuild.version +
                '\n\nVersion 0.9.2 is the current functional-completion goal, not a promise that future features are already installed or that publication has a fixed date.',
              'Versión instalada: ' +
                PrototypeBuild.version +
                '\n\nLa versión 0.9.2 es el objetivo actual de completar funciones esenciales; no significa que otras funciones ya estén instaladas ni que exista una fecha de publicación prometida.',
              about,
            ),
          ),
          link('Credits and contact', 'Créditos y contacto', () =>
            openMenu(
              say('Credits and contact', 'Créditos y contacto'),
              say(
                'Created by Joel (Nomura). Email joedoragon@gmail.com or visit https://fcuba.net/members/282-nomura on Foros Cuba.',
                'Creado por Joel (Nomura). Escribe a joedoragon@gmail.com o visita https://fcuba.net/members/282-nomura en Foros Cuba.',
              ),
              [
                link(
                  'Email the creator',
                  'Escribir al creador',
                  () => {
                    window.location.href = 'mailto:joedoragon@gmail.com';
                  },
                  'joedoragon@gmail.com',
                  'joedoragon@gmail.com',
                ),
                link(
                  'Visit Nomura on Foros Cuba',
                  'Visitar a Nomura en Foros Cuba',
                  () =>
                    window.open(
                      'https://fcuba.net/members/282-nomura',
                      '_blank',
                      'noopener,noreferrer',
                    ),
                  'Open the public creator profile.',
                  'Abrir el perfil público del creador.',
                ),
              ],
              about,
              { view: 'title-credits' },
            ),
          ),
        ],
        titleHelpMenu,
        { view: 'title-help' },
      );

    openMenu(
      'Help & Credits',
      '',
      [
        link(
          'Troubleshooting & reports',
          'Problemas e informes',
          troubleshooting,
          'Get help or report a problem.',
          'Obtén ayuda o informa de un fallo.',
        ),
        link(
          'About, version & credits',
          'Acerca de, versión y créditos',
          about,
          'Installed build and creator contact.',
          'Versión instalada y contacto del creador.',
        ),
      ],
      showTitleScreen,
      { view: 'title-help' },
    );
  }
  function start(mode, heroClass, succession, heroName = null, skipTutorial = false, nightmare = false) {
    if (mode === 'arena' && !combatDiagnosticsEnabled) return;
    if (mode === 'developer' && !developerEnabled) return;
    const candidate = activateLiveCritical(
      new Campaign(mode, heroClass, Math.random, { succession, nightmare }),
    );
    if (heroName) candidate.nameHero(heroName);
    if (['normal', 'nightmare', 'developer'].includes(mode)) {
      candidate.s.discovered[npePrefix + 'enabled'] = true;
      candidate.s.discovered[npePrefix + 'guidedSequence'] = true;
      if (skipTutorial) candidate.skipTutorial();
    }
    try {
      persistence.writeCandidate(candidate);
    } catch (_) {
      status('Saving failed. Export your run before closing.');
      return;
    }
    restartGuard.clean();
    game = activateLiveCritical(candidate);
    if (game.s.mode === 'arena') {
      graphicsController.revert();
      setOptimizationActive(true);
      resize();
    } else setOptimizationActive(!canvasQualityBeforePixi && optimizationPreference === 'on');
    loaded = true;
    if (typeof Sprint !== 'undefined') Sprint.reset();
    paused = false;
    if (!['developer', 'arena'].includes(mode)) profile.activeMode = mode;
    persistProfile();
    showTitleScreen();
    nextStartupEntry = 'new-game';
    enterPreparedScene();
  }
  // The shared menu handler can autosave after a click. Reading a copy
  // or reviewing a candidate must never request a campaign write.
  function recoveryInspection(label, callback, detail) {
    return { ...action(label, callback, detail), saveCampaign: false };
  }
  function savedRunRecoveryMenu(mode) {
    const t = (en, es) => (language === 'es' ? es : en);
    const failed = persistence.loadFailed(mode);
    const primary = persistence.original(mode);
    const copies = persistence.originalCopies(mode);
    const download = (label, bytes, suffix = '') => ({
      label,
      disabled: !bytes,
      saveCampaign: false,
      action: () => {
        if (!bytes) return;
        try {
          exportSaveText(bytes, 'Azeroth_Original_' + mode + suffix + '.json');
          status('Download requested. Keep the JSON file outside browser site data.');
        } catch (_) {
          status('Export failed. No backup file was created.');
        }
      },
    });
    const description = failed
      ? primary
        ? tr('Your original save is protected. Import a backup or export the original before starting a new run.')
        : tr('The main save is missing. Try a recovery checkpoint or import a backup.')
      : copies.length
        ? t('You can download the originals without replacing your current save.',
            'Puedes descargar los originales sin sustituir tu partida actual.')
        : t('No preserved original was found for this adventure.',
            'No se encontró ningún original de esta partida.');
    openMenu(
      failed ? 'Saved run could not be opened' : 'Recovery options',
      description,
      [
        recoveryInspection('Try recovery', () => savedRunRecoveryOptions(mode)),
        ...(failed ? [download('Export original save', primary)] : []),
        ...copies.map(({ slot, bytes }) =>
          download(
            slot === 'latest'
              ? t('Export latest preserved original', 'Exportar el último original guardado')
              : t('Export first preserved original', 'Exportar el primer original guardado'),
            bytes,
            '_' + slot,
          ),
        ),
        ...(failed ? [
          { kind: 'file', label: 'Import save' },
          mode === 'developer'
            ? action('New Developer Mode run', () => chooseClass('developer', false, showTitleScreen))
            : action('Start a new Normal run', () => chooseClass('normal')),
        ] : []),
      ],
      started ? () => savedRunRecoveryMenu(mode) : showTitleScreen,
      { view: 'save-recovery' },
    );
  }
  function recoveryPlace(option) {
    if (language === 'es' && option.zone === 'archive') return 'Archivo Sumergido';
    return tr(
      D.regions.find(region => region.id === option.zone)?.name ||
      D.bosses.find(boss => boss.id === option.zone)?.place ||
      Campaign.rules.supplyRooms.find(room => room.id === option.zone)?.name ||
      Campaign.rules.sideDungeons.find(room => room.id === option.zone)?.name ||
      option.zone,
    );
  }
  function recoverySummary(option) {
    return tr('Level') + ' ' + option.level + ' · ' + heroClassLabel(option.heroClass) +
      ' · ' + recoveryPlace(option);
  }
  function recoveryNumber(value) {
    return Number.isFinite(value) ? value.toLocaleString(language === 'es' ? 'es-US' : 'en-US') : '—';
  }
  function recoveryTime(option) {
    const seconds = Math.floor(option.gameTime);
    if (!Number.isFinite(seconds)) return '—';
    const pad = n => String(n).padStart(2, '0');
    return Math.floor(seconds / 3600) + ':' + pad(Math.floor(seconds / 60) % 60) + ':' + pad(seconds % 60);
  }
  function recoveryDate(option) {
    return Number.isFinite(option.savedAt)
      ? new Date(option.savedAt).toLocaleString(language === 'es' ? 'es-US' : 'en-US', {
          dateStyle: 'short', timeStyle: 'short',
        })
      : '—';
  }
  function recoveryDetail(option) {
    const stats = [
      recoveryNumber(option.xp) + ' XP',
      recoveryNumber(option.crowns) + ' ' + tr('crowns'),
      (language === 'es' ? 'Tiempo ' : 'Playtime ') + recoveryTime(option),
    ];
    if (Number.isFinite(option.savedAt)) stats.push(tr('Saved') + ' ' + recoveryDate(option));
    return recoverySummary(option) + '\n' + stats.join(' · ');
  }
  function savedRunRecoveryOptions(mode) {
    const t = (en, es) => (language === 'es' ? es : en);
    let options;
    const failures = [];
    try {
      options = persistence.recoveryOptions(mode, failures);
    } catch (_) {
      status('Recovery failed. Your original save was kept. Export it before closing.');
      return;
    }
    const labels = {
      compatible: t('Current save', 'Partida actual'),
      checkpoint: tr('Checkpoint'),
      first: t('First original', 'Primer original'),
      latest: t('Latest original', 'Último original'),
    };
    const reasons = new Map([
      ['JSON', t('Invalid JSON', 'JSON no válido')],
      ['size', t('Checkpoint too large', 'Punto de recuperación demasiado grande')],
      ['format', t('Invalid checkpoint format or mode', 'Formato o modo de partida incorrecto')],
      ['storage', t('Could not read local storage', 'No se pudo leer el almacenamiento local')],
    ]);
    const notes = failures.map(({ source, reason }) =>
      labels[source] + ' · ' + (reasons.get(reason) || reason),
    );
    openMenu(
      'Recovery options',
      [
        options.length
          ? tr('Choose a recoverable run to review. Nothing is replaced until you confirm.')
          : tr('No usable local checkpoint was found. Import a backup, or export the original for investigation.'),
        ...notes,
      ].join('\n'),
      options.map(option =>
        recoveryInspection(
          labels[option.slot || option.source],
          () => reviewSavedRunRecovery(mode, option, options, labels),
          recoveryDetail(option),
        ),
      ),
      () => savedRunRecoveryMenu(mode),
      { view: 'save-recovery-options' },
    );
  }
  function reviewSavedRunRecovery(mode, option, options, labels) {
    const t = (en, es) => (language === 'es' ? es : en);
    const current = options.find(o => o.source === 'compatible');
    const inspectingCurrent = option === current;
    // Compare only copies from the same read-only inspection. When there
    // are several alternatives, let the player choose which one to review.
    const columns = inspectingCurrent
      ? (options.length === 2 ? options : [current])
      : (current ? [current, option] : [option]);
    const label = o => labels[o.slot || o.source];
    openMenu(
      'Review recovery',
      label(option) + ' · ' + recoverySummary(option),
      inspectingCurrent ? [] : [
        action('Recover this run', () => {
          try {
            const candidate = persistence.recover(mode, option.id);
            resumeSavedRun(candidate);
            status('Run recovered successfully.');
          } catch (_) {
            status('Recovery failed. Your original save was kept. Export it before closing.');
          }
        }),
      ],
      () => savedRunRecoveryOptions(mode),
      { view: 'save-recovery-review' },
    );
    const host = $('modal-description');
    const table = document.createElement('table');
    table.className = 'recovery-comparison';
    table.setAttribute('aria-label', t('Save comparison', 'Comparación de partidas'));
    const header = document.createElement('thead');
    const body = document.createElement('tbody');
    table.append(header, body);
    function row(name, values, heading = false) {
      const line = document.createElement('tr');
      const different = !heading && values.length === 2 && values[0] !== values[1];
      if (different) line.className = 'recovery-difference';
      for (const [i, value] of [name, ...values].entries()) {
        const cell = document.createElement(heading || !i ? 'th' : 'td');
        if (heading || !i) cell.scope = heading ? 'col' : 'row';
        cell.textContent = value;
        line.append(cell);
      }
      (heading ? header : body).append(line);
    }
    row(t('Progress', 'Progreso'), columns.map(label), true);
    const fields = [
      [t('Experience', 'Experiencia'), o => recoveryNumber(o.xp)],
      [t('Crowns', 'Coronas'), o => recoveryNumber(o.crowns)],
      [t('Playtime', 'Tiempo de juego'), recoveryTime],
      [t('Enemies defeated', 'Enemigos derrotados'), o => recoveryNumber(o.kills)],
      [t('Deaths', 'Muertes'), o => recoveryNumber(o.deaths)],
      [t('Specialists rescued', 'Especialistas rescatados'), o => recoveryNumber(o.specialists)],
      [t('Companions', 'Compañeros'), o => recoveryNumber(o.companions)],
      [tr('Level'), o => recoveryNumber(o.level)],
    ];
    if (columns.some(o => o.heroClass !== option.heroClass))
      fields.push([t('Class', 'Clase'), o => heroClassLabel(o.heroClass)]);
    if (columns.some(o => o.zone !== option.zone))
      fields.push([t('Location', 'Lugar'), recoveryPlace]);
    if (columns.some(o => Number.isFinite(o.savedAt)))
      fields.push([t('Saved on', 'Fecha de guardado'), recoveryDate]);
    for (const [name, read] of fields) row(name, columns.map(read));
    const note = document.createElement('p');
    note.className = 'recovery-note';
    if (inspectingCurrent) {
      note.textContent = options.length === 1
        ? t('This is your only readable save.', 'Esta es la única partida que se puede abrir.')
        : t('Go back and choose the copy you want to recover.',
            'Vuelve y elige la copia que quieras recuperar.');
    } else {
      note.textContent = current
        ? t('If you confirm, this copy will replace your current save.',
            'Si confirmas, esta copia sustituirá tu partida actual.')
        : t('If you confirm, this copy will become your current save.',
            'Si confirmas, esta copia pasará a ser tu partida actual.');
    }
    host.append(table, note);
    // Keep keyboard confirmation away from replacement until explicitly selected.
    menuIndex = buttons.length - 1;
    highlight();
    $('modal-content').scrollTop = 0;
  }
  function savedRunConflictMenu() {
    openMenu(
      'Saved game is protected',
      writerGuard.status() === 'unsupported'
        ? 'Open the game in an updated browser to continue safely. You can still export this run.'
        : 'Another window may have newer progress. Close the other game window, then reload here to continue. Export this run first to keep its unsaved progress.',
      [
        {
          label: 'Export save',
          action: () => exportCampaign(game),
        },
        { label: 'Reload this window', action: () => location.reload() },
      ],
      savedRunConflictMenu,
      { view: 'save-conflict' },
    );
  }
  function languageMenu(back = systemMenu) {
    openMenu(
      'Choose your language',
      'English / Español',
      [
        action('English' + (language === 'en' ? ' ✓' : ''), () => {
          setLanguage('en');
          back();
        }),
        action('Español' + (language === 'es' ? ' ✓' : ''), () => {
          setLanguage('es');
          back();
        }),
      ],
      back,
    );
  }
  // Concise copy for choosing a class and for inspecting its live growth.
  // The values stay tied to the established combat rules.
  function classGrowthLine(heroClass) {
    const p = Campaign.rules.balance.classPassives;
    const es = language === 'es';
    // The class picker needs a *cue*, not a full progression reference.
    // Keep the actual numbers sourced from the combat balance registry.
    if (heroClass === 'rogue')
      return es
        ? 'Travesura · +2 puntos de prob. crítica por nivel'
        : 'Mischief · +2 percentage points crit/level';
    if (heroClass === 'paladin')
      return es
        ? 'Fortaleza · +' +
            p.paladin.hpPerLevel +
            ' PV y +' +
            p.paladin.armorEffectivenessPerLevel.toFixed(2).replace('.', ',') +
            ' eficacia de armadura/nivel. Bloqueo de básicos: ' +
            Math.round(p.paladin.basicBlockBase * 100) + ' % (+' +
            Math.round(p.paladin.basicBlockPerLevelGained * 100) + ' punto por nivel ganado)'
        : 'Fortitude · +' +
            p.paladin.hpPerLevel +
            ' HP; +' +
            p.paladin.armorEffectivenessPerLevel.toFixed(2) +
            ' armor effectiveness/level. Basic block: ' +
            Math.round(p.paladin.basicBlockBase * 100) + '% (+' +
            Math.round(p.paladin.basicBlockPerLevelGained * 100) + ' point per level gained)';
    if (heroClass === 'ranger')
      return es
        ? 'Agilidad · +' +
            p.ranger.speedPerLevel +
            ' velocidad; -' +
            Math.round(p.ranger.cooldownReductionPerLevel * 100) +
            '% recarga/nivel'
        : 'Agility · +' +
            p.ranger.speedPerLevel +
            ' speed; -' +
            Math.round(p.ranger.cooldownReductionPerLevel * 100) +
            '% cooldown/level';
    if (heroClass === 'mage')
      return es
        ? 'Poder arcano · +' + p.mage.powerPerLevel + ' poder/nivel'
        : 'Arcane Power · +' + p.mage.powerPerLevel + ' Power/level';
    // Unknown classes never inherit an invented Mage growth description.
    return '';
  }
  // Owner-approved Option A: pale-gold spherical jingle bell, taken from
  // the simple line-art reference. Horizontal equator seam and ONE bottom
  // keyhole slit replace the previously unreadable crossed cutouts.
  // Shared unchanged across New Game, Succession and the HUD.
  const rogueJingleIconSvg =
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-0.2em;flex:none" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M9.75 5.1V4.2a2.25 2.25 0 0 1 4.5 0v.9" fill="none" stroke="#18140f" stroke-width="2.2" stroke-linecap="round"/>' +
    '<circle cx="12" cy="13.1" r="8.8" fill="#f1d77e" stroke="#18140f" stroke-width="1.9"/>' +
    '<path d="M6.1 8.9Q7.5 6.8 10.9 6.6" stroke="#18140f" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
    '<path d="M3 12.6H21" stroke="#18140f" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M12 17.9V21.65" stroke="#18140f" stroke-width="1.9" stroke-linecap="round"/>' +
    '<circle cx="12" cy="17.2" r="1.65" fill="#18140f"/>' +
    '</svg>';
  // Read-only class selection copy. Registry membership alone governs
  // which buttons exist; a future class gets its own description, never Ranger's.
  const heroClassPresentation = Object.freeze({
    paladin: {
      en: 'Paladin', es: 'Paladín',
      detail: 'Someone has to stand between the enemy and the rest of the company. Apparently, that someone is you.',
      detailEs: 'Alguien tiene que interponerse entre el enemigo y el resto de la compañía. Al parecer, te ha tocado a ti.',
      tap: 'Fire a holy projectile that inflicts Concussion.',
      tapEs: 'Lanza un proyectil sagrado que causa Conmoción.',
      hold: 'Close the distance and unleash two cross-shaped waves of holy damage.',
      holdEs: 'Acércate al enemigo y desata dos ondas de daño sagrado en forma de cruz.',
    },
    mage: {
      en: 'Mage', es: 'Maga',
      detail: 'Why risk getting blood on a perfectly good robe when you can destroy your enemies from a respectable distance?',
      detailEs: '¿Para qué manchar de sangre una túnica perfectamente buena cuando puedes acabar con tus enemigos desde una distancia prudencial?',
      tap: 'Fire a concentrated beam of arcane energy.',
      tapEs: 'Dispara un haz concentrado de energía arcana.',
      hold: 'Devastate enemies along a wider path until blocked.',
      holdEs: 'Devasta a los enemigos en una trayectoria más ancha hasta que te bloqueen el ataque.',
    },
    ranger: {
      en: 'Ranger', es: 'Explorador',
      detail: 'You have a bow, a trained hawk and very little interest in a fair fight.',
      detailEs: 'Tienes un arco, un halcón adiestrado y muy poco interés en combatir en igualdad de condiciones.',
      tap: 'Tether enemies with an arrow. Drag them as you move and deal additional damage when the threads snap.',
      tapEs: 'Enlaza enemigos con una flecha. Arrástralos al desplazarte e inflige daño adicional al romperse los hilos.',
      hold: 'Send your hawk over obstacles to attack. Manual hits and automatic strikes against healers inflict Dizzy and halve healing received. It also intercepts retreats.',
      holdEs: 'Envía a tu halcón a atacar por encima de los obstáculos. Los ataques manuales y contra sanadores causan Mareo y reducen a la mitad la curación recibida. También intercepta retiradas.',
    },
    rogue: {
      en: 'Rogue', es: 'Pícara',
      detail: 'You set out alone, armed with a jingle bell. As for your companions, some of them may currently be trying to kill you.',
      detailEs: 'Partes sola, armada con un cascabel. En cuanto a tus futuros compañeros, es probable que algunos estén intentando matarte en estos momentos.',
      tap: 'Damage nearby enemies and strengthen your company’s basic attacks.',
      tapEs: 'Daña a los enemigos cercanos y potencia los ataques básicos de tu compañía.',
      hold: 'Unleash a larger burst and grant a stronger basic attack bonus.',
      holdEs: 'Desata una onda de mayor alcance y potencia aún más los ataques básicos.',
    },
  });
  function heroPassive(id, es) {
    const p = Campaign.rules.balance.classPassives[id];
    if (id === 'paladin') {
      const hp = p.hpPerLevel, armor = p.armorEffectivenessPerLevel.toFixed(2);
      const block = Math.round(p.basicBlockBase * 100);
      const gain = Math.round(p.basicBlockPerLevelGained * 100);
      return es
        ? ['Fortaleza', `+${hp} PV y +${armor.replace('.', ',')} de eficacia de armadura por nivel. Comienzas con un ${block} % de bloqueo de ataques básicos y ganas ${gain === 1 ? 'un' : gain} punto porcentual por nivel.`]
        : ['Fortitude', `+${hp} HP and +${armor} armor effectiveness per level. Starts with ${block}% basic attack block chance, gaining ${gain === 1 ? 'one' : gain} percentage point per level.`];
    }
    if (id === 'mage') return es
      ? ['Poder arcano', `+${p.powerPerLevel} de poder por nivel.`]
      : ['Arcane Power', `+${p.powerPerLevel} Power per level.`];
    if (id === 'ranger') {
      const cooldown = Math.round(p.cooldownReductionPerLevel * 100);
      return es
        ? ['Agilidad', `+${p.speedPerLevel} de velocidad y −${cooldown} % de recarga por nivel.`]
        : ['Agility', `+${p.speedPerLevel} speed and −${cooldown}% cooldown per level.`];
    }
    return es
      ? ['Travesura', '+2 puntos porcentuales de probabilidad de crítico por nivel.']
      : ['Mischief', '+2 percentage points of critical hit chance per level.'];
  }
  function heroClassLabel(id, localized = language === 'es') {
    return (heroClassPresentation[id] || {})[localized ? 'es' : 'en'] || id;
  }
  function heroClassDetail(id) {
    return (
      heroClassPresentation[id]?.[language === 'es' ? 'detailEs' : 'detail'] ||
      'Class skills require authored rules'
    );
  }
  function playableClassCountWord() {
    const count = Object.keys(Campaign.classes).length;
    return { 3: 'three', 4: 'four', 5: 'five' }[count] || String(count);
  }
  function chooseClass(mode, succession, specialBack = () => newGameMenu()) {
    if (mode === 'arena' && !combatDiagnosticsEnabled) return;
    if (mode === 'developer' && !developerEnabled) return;
    if (succession === undefined) {
      newGameMenu();
      return;
    }
    const special = mode === 'arena' || mode === 'developer';
    const es = language === 'es';
    const say = (en, spanish) => (es ? spanish : en);
    const chosenMode = special ? mode : 'normal';
    let chosenNightmare = false;
    let chosenSuccession = !special && !!succession;
    let skipTutorial = false;
    let chosenClass = null;
    let enteredName = '';
    let field = null;
    const rememberName = () => {
      if (field) enteredName = field.value || '';
    };
    function commitHero(id) {
      rememberName();
      const heroName = enteredName.trim() ? Campaign.normalizeCharacterName(enteredName) : null;
      if (enteredName.trim() && !heroName) {
        $('modal-description').textContent = tr(
          'Use 1–24 letters, numbers, spaces, apostrophes, periods or hyphens.',
        );
        field?.focus();
        return;
      }
      if (
        persistence.exists(chosenMode) &&
        !confirm(
          es
            ? '¿Reemplazar la partida' + (special ? ' ' + chosenMode : '') + '? Expórtala antes si quieres conservarla.'
            : 'Replace the existing ' + (special ? chosenMode + ' run' : 'adventure') + '? Export it first to keep it.',
        )
      )
        return;
      start(chosenMode, id, chosenSuccession, heroName, skipTutorial, chosenNightmare);
    }
    const chosen = (entry, active) => {
      entry.uiChosen = active;
      return entry;
    };
    const wide = (entry) => {
      entry.uiWide = true;
      return entry;
    };
    function renderSetup() {
      const checkbox = (label, value, change, detail = '') => ({
        ...menuControls.checkbox(label, value, change, false),
        detail,
      });
      const begin = action(
        say('Begin Adventure', 'Comenzar aventura'),
        () => commitHero(chosenClass),
      );
      begin.uiPrimary = true;
      begin.uiWide = true;
      begin.saveCampaign = false;
      openMenu(
        say('New Adventure', 'Nueva aventura'),
        heroClassLabel(chosenClass),
        [
          checkbox(
            say('Succession', 'Sucesión'),
            chosenSuccession,
            value => { chosenSuccession = value; },
            say(
              'When you die, continue with another class. Each fallen class is lost for this adventure. Lose all four and the adventure ends.',
              'Al morir, continúas con otra clase. Cada clase caída se pierde para esta aventura. Si pierdes las cuatro, termina la partida.',
            ),
          ),
          checkbox(
            say('Nightmare', 'Pesadilla'),
            chosenNightmare,
            value => { chosenNightmare = value; },
            say(
              'After sunset, night lasts until you restore peace. Enemies are stronger and night-exclusive creatures remain present.',
              'Tras el atardecer, la noche dura hasta que restaures la paz. Los enemigos son más fuertes y las criaturas nocturnas permanecen presentes.',
            ),
          ),
          checkbox(say('Skip tutorial', 'Omitir tutorial'), skipTutorial, value => { skipTutorial = value; }),
          begin,
        ],
        () => {
          rememberName();
          field = null;
          render();
        },
        { view: 'new-adventure' },
      );
      field = appendNameField(enteredName);
    }
    function inspectHero(id) {
      chosenClass = id;
      const company = Campaign.classFoundationFor(id).startingCompanions;
      const host = $('modal-description');
      host.replaceChildren();
      host.scrollTop = 0;
      const ids = Object.keys(Campaign.classes);
      ids.forEach((key, index) => {
        buttons[index].setAttribute('aria-pressed', String(key === id));
        buttons[index].classList.toggle('menu-choice-active', key === id);
      });
      buttons[ids.length].disabled = false;
      const copy = document.createElement('div');
      copy.className = 'hero-intro-copy';
      const story = document.createElement('p');
      story.textContent = heroClassDetail(chosenClass);
      story.className = 'hero-intro-story';
      const heading = document.createElement('strong');
      heading.textContent = heroClassLabel(id);
      copy.append(heading, story);
      const row = (name, description) => {
        const line = document.createElement('p');
        const label = document.createElement('b');
        label.textContent = name;
        line.append(label, ' · ' + description);
        copy.append(line);
      };
      const intro = heroClassPresentation[id];
      const [tap, hold] = skillLabel(1, id).split(' / ');
      row(tap, say(intro.tap, intro.tapEs));
      row(hold, say(intro.hold, intro.holdEs));
      row(...heroPassive(id, es));
      row(say('Companions', 'Compañeros'), company.length
        ? say('One soldier and one archer.', 'Un soldado y un arquero.')
        : say('None. Your bell can Charm eligible monsters into joining you.',
            'Ninguno. Tu cascabel puede encantar a ciertos monstruos para que se unan a ti.'));
      host.append(copy);
    }
    function render() {
      const cards = Object.entries(Campaign.classes).map(([id, c]) => {
        const entry = action(
          (id === 'rogue' ? '' : c.icon + ' ') + heroClassLabel(id),
          () => {
            if (special) return commitHero(id);
            inspectHero(id);
          },
          heroClassDetail(id) + (classGrowthLine(id) ? '\n' + classGrowthLine(id) : ''),
          false,
          false,
          id,
        );
        if (!special) entry.saveCampaign = false;
        return special ? entry : chosen(entry, chosenClass === id);
      });
      const begin = action(
        say('Confirm Hero', 'Confirmar personaje'),
        () => { if (chosenClass) renderSetup(); },
        '',
        !chosenClass,
      );
      const skipChoice = () => menuControls.checkbox(say('Skip tutorial', 'Omitir tutorial'),
        skipTutorial, value => { skipTutorial = value; }, false);
      begin.millConfirm = true;
      begin.uiPrimary = true;
      begin.uiWide = true;
      begin.saveCampaign = false;
      openMenu(
        mode === 'arena'
          ? 'New Combat Diagnostics adventure'
          : mode === 'developer'
            ? say('New Developer adventure', 'Nueva partida de desarrollo')
            : say('Choose Hero', 'Elegir personaje'),
        mode === 'arena'
          ? 'Low-spec combat testing without the campaign. Begin with Basic Attack, learn other skills from hub instructors for free, and choose enemies with the Arena Guide.'
          : mode === 'developer'
            ? say('Test skills and summon enemies. Use Basic attack for each strike. This run has its own save.',
                'Prueba habilidades e invoca enemigos. Pulsa Ataque básico para cada golpe. Esta partida se guarda por separado.')
            : say('Select a hero to read about their fighting style.',
                'Elige un personaje para conocer su estilo de combate.'),
        [
          ...cards,
          ...(mode === 'developer' ? [skipChoice()] : []),
          ...(!special
            ? [
                begin,
                ...(combatDiagnosticsEnabled
                  ? [wide(action('New Combat Diagnostics run', () => chooseClass('arena', false)))]
                  : []),
                ...(developerEnabled
                  ? [wide(action('New Developer Mode run', () => chooseClass('developer', false)))]
                  : []),
              ]
            : []),
        ],
        special ? specialBack : newAdventureBack,
        { view: 'class-select' },
      );
      if (special) field = appendNameField(enteredName);
      else {
        $('modal-description').setAttribute('aria-live', 'polite');
        if (chosenClass) inspectHero(chosenClass);
      }
    }
    render();
  }
  function awakeningChecklist() {
    return Campaign.dungeonIds.map((id) => {
      const b = game.boss(id),
        region = D.regions.find((r) => r.id === b.region);
      return {
        id,
        label: (game.s.true[id] ? '✓ ' : game.s.normal[id] ? '⚔ ' : '◇ ') + b.name,
        detail:
          (game.s.true[id]
            ? 'TRUE defeated'
            : game.s.normal[id]
              ? 'TRUE awakened — return and challenge it'
              : 'Normal boss still alive — defeat it to awaken TRUE') +
          ' · ' +
          region.name,
      };
    });
  }
  function finaleMenu(back = openMain) {
    const done = Campaign.dungeonIds.filter((id) => game.s.true[id]).length;
    openMenu(
      'Awakening · Final objective',
      (game.s.throneClaimed
        ? 'Secure the remaining TRUE guardians, then Rest to finish the reign.'
        : 'Claim the Throne at Dark Crown’s fortress courtyard first. Earlier TRUE victories already count.') +
        '\n\nProgress: ' +
        done +
        '/5 TRUE guardians defeated.',
      awakeningChecklist().map((x) => action(x.label, () => {}, x.detail, true)),
      back,
    );
  }
  function acknowledgeAwakening() {
    game.s.awakeningAck = true;
    save();
    closeMenu();
  }
  function awakeningMenu() {
    const done = Campaign.dungeonIds.filter((id) => game.s.true[id]).length;
    openMenu(
      'The Dungeons Awaken',
      'The TRUE Dark Lord has fallen. Claim the Throne at the fortress courtyard in Dark Crown before taking power. Already-earned TRUE dungeon victories remain credited; only the others need defeating.\n\nProgress: ' +
        done +
        '/5 defeated.',
      [
        ...awakeningChecklist().map((x) => action(x.label, () => {}, x.detail, true)),
        action('Continue', acknowledgeAwakening),
      ],
      acknowledgeAwakening,
    );
  }
  function characterMenu() {
    const h = game.hero,
      es = language === 'es',
      className = es
        ? { paladin: 'Paladín', mage: 'Maga', ranger: 'Explorador', rogue: 'Pícara' }[h.class]
        : { paladin: 'Paladin', mage: 'Mage', ranger: 'Ranger', rogue: 'Rogue' }[h.class],
      stats = [
        { label: es ? 'PV máximos' : 'Max HP', value: String(h.maxHp) },
        { label: es ? 'Poder' : 'Power', value: String(game.power()) },
        { label: es ? 'Armadura' : 'Armor', value: String(game.armor()) },
        { label: es ? 'Velocidad' : 'Speed', value: String(game.heroMoveSpeed()) },
        {
          label: es ? 'Reducción de recuperación' : 'Cooldown reduction',
          value: Math.round(game.heroCooldownReduction() * 100) + '%',
        },
        {
          label: es ? 'Probabilidad crítica' : 'Critical chance',
          value: (game.criticalPartyChance('hero') * 100).toFixed(0) + '%',
        },
      ];
    if (h.class === 'paladin')
      stats.push({
        label: es ? 'Bloqueo por punto de armadura' : 'Blocked per Armor point',
        value:
          game
            .armorEffectivenessFor(h)
            .toFixed(2)
            .replace('.', es ? ',' : '.') + (es ? ' daño' : ' damage'),
      });
    openMenu(
      'Character',
      {
        summary:
          (h.customName || h.regnalName ? game.heroDisplayName() + ' · ' : '') +
          className +
          (es ? ' · Nivel ' : ' · Level ') +
          h.level +
          '\nXP ' +
          Math.floor(h.xp) +
          ' / ' +
          game.xpRequired(h.level),
        sections: [
          {
            title: es ? 'Crecimiento de clase' : 'Class growth',
            text: classGrowthLine(h.class) + (h.class === 'paladin'
              ? (es ? '\nBloqueo actual de básicos cuerpo a cuerpo y a distancia: ' :
                '\nCurrent melee and ranged basic block: ') +
                Math.round(game.basicBlockChance(h) * 100) + (es ? ' %' : '%')
              : ''),
          },
          { title: es ? 'Atributos actuales' : 'Current stats', rows: stats },
        ],
      },
      [
        ...(!h.customName
          ? [action('Name your hero', () => nameHeroMenu(false), 'Optional · choose once')]
          : []),
        ...(game.s.throneClaimed && !h.regnalName
          ? [
              action(
                'Choose your Dark Lord name',
                () => nameHeroMenu(true),
                'A separate permanent name for your reign',
              ),
            ]
          : []),
        action(
          'Inventory and support',
          () => inventory(characterMenu, true),
          'Equipment, Ranger support and Preparation Tonics.',
        ),
        action('Skill journal', () => skillBook(characterMenu)),
        action('Talents', () => talents(characterMenu), '', false, talentReminder()),
      ],
      openMain,
      { view: 'character' },
    );
  }
  // Opt-in, device-local, bounded samples. Never writes into campaign saves.
  // Playtest evidence is deliberately separate from v5 campaign saves. The
  // always-on journal is tiny; expensive per-Pixi-draw profiling stays opt-in.
  // Checkpoints survive a title transition or reload, not an arbitrary iOS
  // termination before the most recent successful local storage write.
  const playtestJournalKey = 'sibdlp-playtest-diagnostics-v1';
  function blankPlaytestJournal() {
    return {
      version: 1,
      events: [],
      segments: [],
      frameHistory: [],
      frame: null,
      capture: null,
      active: false,
      updatedAt: 0,
    };
  }
  function readPlaytestJournal() {
    try {
      const bytes = localStorage.getItem(playtestJournalKey);
      if (!bytes || bytes.length > 180000) return blankPlaytestJournal();
      const data = JSON.parse(bytes);
      if (
        data?.version !== 1 ||
        !Number.isFinite(data.updatedAt) ||
        Date.now() - data.updatedAt > 7 * 86400000 ||
        data.updatedAt > Date.now() + 60000
      )
        return blankPlaytestJournal();
      return {
        version: 1,
        events: Array.isArray(data.events) ? data.events.slice(-48) : [],
        segments: Array.isArray(data.segments) ? data.segments.slice(-3) : [],
        frameHistory: Array.isArray(data.frameHistory) ? data.frameHistory.slice(-3) : [],
        frame: data.frame && typeof data.frame === 'object' ? data.frame : null,
        capture:
          data.capture &&
          typeof data.capture === 'object' &&
          ['recording', 'stopped'].includes(data.capture.state)
            ? data.capture
            : null,
        active: data.active === true,
        updatedAt: data.updatedAt,
      };
    } catch (_) {
      return blankPlaytestJournal();
    }
  }
  // Ephemeral document identity distinguishes title transitions from a new JS document.
  // A new document is not itself proof of a process crash (reload/update also reboots it).
  const playtestDocumentId =
    Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  const playtestNavigationType = String(
    performance.getEntriesByType?.('navigation')?.[0]?.type || 'unknown',
  ).slice(0, 24);
  const playtestWasDiscarded = document.wasDiscarded === true;
  const playtestJournal = readPlaytestJournal();
  const resumeRendererCapture = playtestJournal.active;
  if (playtestJournal.frame) {
    playtestJournal.frameHistory.push(playtestJournal.frame);
    playtestJournal.frameHistory = playtestJournal.frameHistory.slice(-3);
    playtestJournal.frame = null;
  }
  if (resumeRendererCapture && playtestJournal.capture?.state === 'recording') {
    // Performance.now() restarts with every document. Keep the old summary
    // as its own honest segment; never pretend its elapsed time is continuous.
    playtestJournal.segments.push({
      ...playtestJournal.capture,
      state: 'interrupted',
      boundary: 'document-restarted-or-restored',
    });
    playtestJournal.segments = playtestJournal.segments.slice(-3);
    playtestJournal.capture = null;
  }
  playtestJournal.events.push({
    kind: 'document-start',
    at: new Date().toISOString(),
    documentId: playtestDocumentId,
    navigationType: playtestNavigationType,
    wasDiscarded: playtestWasDiscarded,
    resumedProfiling: resumeRendererCapture,
  });
  playtestJournal.events = playtestJournal.events.slice(-48);
  function checkpointPlaytestJournal(sampleFrames = true) {
    if (sampleFrames && started) {
      playtestJournal.frame = {
        at: new Date().toISOString(),
        report: frameProfile.report(),
        runtimeWindow: runtime.report({}, platform.mode),
      };
    }
    if (rendererRecording || lastRendererRecording)
      playtestJournal.capture = rendererRecordingReport();
    playtestJournal.active = !!rendererRecording;
    playtestJournal.updatedAt = Date.now();
    // Keep profiling from causing storage quota failures in the actual save.
    try {
      if (!writerGuard.canWrite()) return;
      let bytes = JSON.stringify(playtestJournal);
      while (bytes.length > 130000 && playtestJournal.segments.length) {
        playtestJournal.segments.shift();
        bytes = JSON.stringify(playtestJournal);
      }
      while (bytes.length > 130000 && playtestJournal.frameHistory.length) {
        playtestJournal.frameHistory.shift();
        bytes = JSON.stringify(playtestJournal);
      }
      if (bytes.length <= 130000) localStorage.setItem(playtestJournalKey, bytes);
    } catch (_) {
      // Diagnostic storage is best effort; never interrupt gameplay or saves.
    }
  }
  function notePlaytestLifecycle(kind, details = {}) {
    playtestJournal.events.push({
      kind,
      at: new Date().toISOString(),
      documentId: playtestDocumentId,
      playing: started,
      hidden: !!document.hidden,
      visibilityState: String(
        document.visibilityState || (document.hidden ? 'hidden' : 'visible'),
      ).slice(0, 16),
      zone: game?.zoneId || null,
      ...details,
    });
    if (playtestJournal.events.length > 48) playtestJournal.events.shift();
    checkpointPlaytestJournal();
    if (kind === 'return-to-title' && playtestJournal.frame) {
      // Preserve the last pre-title rolling window before Continue resets
      // normal runtime FPS sampling. This is a bounded separate observation.
      playtestJournal.frameHistory.push(playtestJournal.frame);
      playtestJournal.frameHistory = playtestJournal.frameHistory.slice(-3);
      playtestJournal.frame = null;
      checkpointPlaytestJournal(false);
    }
  }
  let rendererRecording = null;

  let lastRendererRecording = null;
  let rendererRecordingFrameId = null;
  let rendererRecordingFrameEvents = null;
  const rendererDiagnosticCounters = [
    'proceduralBakes',
    'preparationBakes',
    'predictiveBakes',
    'liveBakes',
    'coveredDrawBakes',
    'liveNpcBakes',
    'liveEnemyBakes',
    'liveSummonBakes',
    'liveSceneryBakes',
    'predictiveScans',
    'predictiveCandidates',
    'predictiveEmptyScans',
    'predictiveBackoffSkips',
    'predictiveCombatSkips',
    'predictiveCombatStops',
    'proceduralCacheHits',
    'sharedProceduralHits',
    'proceduralEvictions',
    'proceduralCacheEvictions',
    'backgroundRepaints',
    'terrainTilesPrepared',
    'terrainTileReuses',
    'backgroundLookaheadPaints',
    'backgroundLookaheadPromotions',
    'backgroundLookaheadMisses',
    'backgroundLookaheadFailures',
    'backgroundLookaheadPaintMs',
    'backgroundLookaheadPromoteMs',
    'neighborhoodPrepared',
    'neighborhoodWarmupMs',
    'syncProceduralBakeMs',
    'syncBackgroundPaintMs',
    'approvedGpuPrepared',
    'proceduralGpuPrepared',
    'gpuPreparationMs',
    'gpuPreparationBatches',
  ];
  // Constant-memory distributions cover the entire opt-in capture, unlike the
  // short rolling frame profiler. Quantiles are bucket ceilings, not exact FPS.
  const rendererHistogramBoundsMs = [4, 8, 12, 16, 20, 24, 33, 50, 75, 100, 150, 250, 500, 1000];
  function rendererHistogramAdd(histogram, value, bounds = rendererHistogramBoundsMs) {
    let bucket = 0;
    while (bucket < bounds.length && value > bounds[bucket]) bucket++;
    histogram[bucket]++;
  }
  function rendererHistogramQuantile(histogram, q, bounds = rendererHistogramBoundsMs) {
    const total = histogram.reduce((sum, count) => sum + count, 0);
    if (!total) return null;
    const target = Math.ceil(total * q);
    let observed = 0;
    for (let i = 0; i < histogram.length; i++) {
      observed += histogram[i];
      if (observed >= target) return bounds[i] ?? null;
    }
    return null;
  }
  // Every opt-in Canvas-overlay draw contributes, not just the globally worst
  // 32 callbacks. Short per-zone / engagement summaries distinguish chronic
  // scene cost from exceptional bakes and combat; never mix their populations.
  const overlaySubpassStageNames = [
    'groundAndClear',
    'healthPlates',
    'nameplates',
    'occlusionCandidates',
    'occlusionMasks',
    'remainingCombatCues',
    'totalDrawMs',
    // Nested under occlusionMasks, not additional whole-overlay time.
    'outlinePairMs',
    'outlineBuffersMs',
    'outlineClearMs',
    'outlineActorMs',
    'outlineTintMs',
    'outlineEdgeMs',
    'outlineCoverMs',
    'outlineCompositeMs',
  ];
  const overlaySubpassBoundsMs = [0.5, 1, 2, 4, 8, 12, 16, 24, 33, 50, 75, 100, 150, 250, 500];
  function recordOverlaySubpasses(capture, zone, engaged, overlayDraws) {
    if (!capture || !Array.isArray(overlayDraws) || !overlayDraws.length) return;
    const zoneName = typeof zone === 'string' && /^[a-z0-9-]{1,40}$/.test(zone) ? zone : 'unknown';
    const activity = engaged ? 'engaged' : 'unengaged';
    let key = zoneName + ':' + activity;
    if (
      !Object.hasOwn(capture.overlaySubpassByActivity, key) &&
      Object.keys(capture.overlaySubpassByActivity).length >= 24
    )
      key = 'other:' + activity;
    const summaries = capture.overlaySubpassByActivity;
    if (!summaries[key]) {
      summaries[key] = {
        drawnPasses: 0,
        incompletePasses: 0,
        // Counters come directly from the already-reset per-draw Canvas
        // renderer, not a new entity/cover scan inside the diagnostics.
        outlineWork: {
          samples: 0,
          maskCount: 0,
          maskPixels: 0,
          zeroMaskPasses: 0,
          maxMasksPerDraw: 0,
          maxVisibleEntities: 0,
          coverSpriteDraws: 0,
          sampledCoverPasses: 0,
          pairCount: 0,
        },
        stages: Object.fromEntries(
          overlaySubpassStageNames.map((name) => [
            name,
            {
              samples: 0,
              sumMs: 0,
              maxMs: 0,
              histogram: Array(overlaySubpassBoundsMs.length + 1).fill(0),
            },
          ]),
        ),
      };
    }
    const summary = summaries[key];
    for (const stages of overlayDraws) {
      if (!stages || typeof stages !== 'object') continue;
      summary.drawnPasses++;
      let missing = false;
      for (const name of overlaySubpassStageNames) {
        const ms = stages[name];
        if (!Number.isFinite(ms) || ms < 0) {
          missing = true;
          continue;
        }
        const record = summary.stages[name];
        record.samples++;
        record.sumMs += ms;
        record.maxMs = Math.max(record.maxMs, ms);
        rendererHistogramAdd(record.histogram, ms, overlaySubpassBoundsMs);
      }
      if (missing) summary.incompletePasses++;
      const masks = stages.occlusionMasksDrawn,
        pixels = stages.occlusionMaskPixels,
        visible = stages.occlusionVisibleEntities;
      if (
        Number.isSafeInteger(masks) &&
        masks >= 0 &&
        Number.isSafeInteger(pixels) &&
        pixels >= 0 &&
        Number.isSafeInteger(visible) &&
        visible >= 0
      ) {
        const work = summary.outlineWork;
        work.samples++;
        work.maskCount += masks;
        work.maskPixels += pixels;
        if (masks === 0) work.zeroMaskPasses++;
        work.maxMasksPerDraw = Math.max(work.maxMasksPerDraw, masks);
        work.maxVisibleEntities = Math.max(work.maxVisibleEntities, visible);
        if (
          Number.isSafeInteger(stages.outlineCoverSprites) &&
          stages.outlineCoverSprites >= 0 &&
          Number.isSafeInteger(stages.outlinePairs) &&
          stages.outlinePairs >= 0
        ) {
          work.sampledCoverPasses++;
          work.coverSpriteDraws += stages.outlineCoverSprites;
          work.pairCount += stages.outlinePairs;
        }
      }
    }
  }
  function overlaySubpassReport(capture) {
    return {
      scope:
        'All completed opt-in Canvas-overlay passes in this renderer-recording segment, including normal draws and at most two same-callback draws; separated by zone and engagement state observed at callback completion. Timed JS only, added opt-in overhead, no GPU/presented FPS. outline*Ms are nested within occlusionMasks, not extra time; per-mask timestamps add profiler overhead. Independent p95 values are not additive.',
      bucketUpperBoundsMs: overlaySubpassBoundsMs,
      groups: Object.entries(capture.overlaySubpassByActivity || {}).map(([key, group]) => ({
        zoneAndEngagement: key,
        drawnPasses: group.drawnPasses,
        incompletePasses: group.incompletePasses,
        outlineWork: {
          sampledPasses: group.outlineWork.samples,
          totalMasksDrawn: group.outlineWork.maskCount,
          totalMaskPixels: group.outlineWork.maskPixels,
          zeroMaskPasses: group.outlineWork.zeroMaskPasses,
          meanMasksPerDraw: group.outlineWork.samples
            ? +(group.outlineWork.maskCount / group.outlineWork.samples).toFixed(2)
            : null,
          maxMasksPerDraw: group.outlineWork.maxMasksPerDraw,
          maxVisibleEntities: group.outlineWork.maxVisibleEntities,
          sampledCoverPasses: group.outlineWork.sampledCoverPasses,
          totalCoverSpriteDraws: group.outlineWork.coverSpriteDraws,
          totalOcclusionPairs: group.outlineWork.pairCount,
        },
        stages: Object.fromEntries(
          Object.entries(group.stages).map(([name, row]) => [
            name,
            {
              samples: row.samples,
              meanMs: row.samples ? +(row.sumMs / row.samples).toFixed(2) : null,
              maxMs: +row.maxMs.toFixed(2),
              p95UpperMs: rendererHistogramQuantile(row.histogram, 0.95, overlaySubpassBoundsMs),
              histogram: row.histogram,
            },
          ]),
        ),
      })),
    };
  }
  function rendererDiagnosticSnapshot() {
    const pixi = pixiGame.status();
    const counters = Object.fromEntries(
      rendererDiagnosticCounters.map((key) => [key, Number.isFinite(pixi[key]) ? pixi[key] : 0]),
    );
    for (const [key, value] of Object.entries(pixi.backgroundLookaheadSkips || {}))
      counters['lookaheadSkip_' + key] = value;
    return {
      counters,
      renderer: graphicsController.status().mode,
      zone: game.zoneId,
      proceduralBytes: pixi.proceduralBytes || 0,
      backingRatio: +(canvas.width / Math.max(1, viewport.width)).toFixed(3),
      optimizationMode,
      emergency: frameSkip.emergency,
      resolution: resolutionStatus(),
    };
  }
  function beginRendererRecording(retainPreviousSegments = false) {
    if (!retainPreviousSegments) {
      playtestJournal.segments = [];
      playtestJournal.capture = null;
    }
    rendererRecording = {
      version: 2,
      startedAt: new Date().toISOString(),
      startedClockMs: performance.now(),
      baseline: rendererDiagnosticSnapshot(),
      frames: 0,
      draws: 0,
      slowFrames: 0,
      worstFrames: [],
      events: [],
      frameSequence: 0,
      graphicsTransitions: [],
      droppedGraphicsTransitions: 0,
      frameWorkHistogram: Array(rendererHistogramBoundsMs.length + 1).fill(0),
      callbackIntervalHistogram: Array(rendererHistogramBoundsMs.length + 1).fill(0),
      overlaySubpassByActivity: Object.create(null),
    };
    lastRendererRecording = null;
    rendererDiagnosticActive = true;
    renderer.setOverlaySubpassProfiling(true);
    notePlaytestLifecycle(
      retainPreviousSegments ? 'renderer-profiling-restored' : 'renderer-profiling-started',
    );
  }
  // Recent graphics-policy timeline, separate from the original arrival log.
  // Retain at most 48 events and eight same-callback actions, never a save.
  function recordRendererTransition(type, details = {}) {
    const capture = rendererRecording;
    if (!capture) return;
    const event = {
      type,
      elapsedMs: Math.round(performance.now() - capture.startedClockMs),
      frameId: rendererRecordingFrameId,
      ...details,
    };
    if (capture.graphicsTransitions.length >= 48) {
      capture.graphicsTransitions.shift();
      capture.droppedGraphicsTransitions++;
    }
    capture.graphicsTransitions.push(event);
    if (rendererRecordingFrameEvents && rendererRecordingFrameEvents.length < 8)
      rendererRecordingFrameEvents.push(event);
  }
  function rendererEvent(type, destination) {
    if (rendererRecording && rendererRecording.events.length < 16)
      rendererRecording.events.push({
        type,
        destination,
        elapsedMs: Math.round(performance.now() - rendererRecording.startedClockMs),
      });
  }
  function noteRendererRecordingFrame(stages, workMs, intervalMs, drawn, recovering, skipped) {
    const capture = rendererRecording;
    if (!capture) return;
    capture.frames++;
    if (drawn) capture.draws++;
    rendererHistogramAdd(capture.frameWorkHistogram, workMs);
    rendererHistogramAdd(capture.callbackIntervalHistogram, intervalMs);
    // An outlier-only recorder would miss March's steady ~31-36ms overlay
    // pressure. Aggregate every measured draw before filtering severe frames.
    if (drawn && stages.overlayDraws?.length)
      recordOverlaySubpasses(capture, game.zoneId, !!game.s.squadEngagement, stages.overlayDraws);
    if (workMs < 34 && intervalMs < 50) return;
    capture.slowFrames++;
    const point = {
      elapsedMs: Math.round(performance.now() - capture.startedClockMs),
      workMs: Math.round(workMs * 10) / 10,
      intervalMs: Math.round(intervalMs * 10) / 10,
      renderMs: Math.round(stages.renderMs * 10) / 10,
      simulationMs: Math.round(stages.simulationMs * 10) / 10,
      // These are nested parts of simulation, NOT additional CPU work.
      companionAIMs: Math.round(stages.companionAIMs * 10) / 10,
      enemyAIMs: Math.round(stages.enemyAIMs * 10) / 10,
      otherSimulationMs: Math.round(stages.otherSimulationMs * 10) / 10,
      enemyDetail: stages.enemyDetail
        ? Object.fromEntries(
            Object.entries(stages.enemyDetail.phases).map(([name, row]) => [
              name,
              {
                completed: row.completed,
                ms: row.completed ? +row.elapsedMs.toFixed(2) : null,
                routeCalls: row.routeCalls,
                routeMs: +row.routeMs.toFixed(2),
                maxRouteMs: +row.maxRouteMs.toFixed(2),
                budgetedCalls: row.budgetedCalls,
                budgetedMs: +row.budgetedMs.toFixed(2),
                maxBudgetedMs: +row.maxBudgetedMs.toFixed(2),
              },
            ]),
          )
        : null,
      pixiMs: Math.round(stages.pixiMs * 10) / 10,
      canvasOverlayMs: Math.round(stages.canvasOverlayMs * 10) / 10,
      canvasWorldMs: Math.round(stages.canvasWorldMs * 10) / 10,
      drawn: !!drawn,
      recovering: !!recovering,
      adaptiveSkipped: !!skipped,
      frameId: rendererRecordingFrameId,
      graphicsTransitions: rendererRecordingFrameEvents?.slice() || [],
      overlayDraws: (stages.overlayDraws || [])
        .slice(0, 2)
        .map((stages) =>
          Object.fromEntries(Object.entries(stages).map(([name, ms]) => [name, +ms.toFixed(2)])),
        ),
      pixiDraws: (stages.pixiDraws || []).slice(0, 2).map((trace) => ({
        elapsedStartMs: +(trace.startedAtMs - capture.startedClockMs).toFixed(2),
        totalMs: +trace.totalMs.toFixed(2),
        phaseMs: Object.fromEntries(
          Object.entries(trace.phaseMs || {}).map(([key, value]) => [key, +value.toFixed(2)]),
        ),
        ratioBefore: trace.ratioBefore,
        ratioAfter: trace.ratioAfter,
        viewportChanged: trace.viewportChanged,
        resolutionChanged: trace.resolutionChanged,
        bakesDuringDraw: trace.bakesDuringDraw,
        proceduralBytesDelta: trace.proceduralBytesDelta,
        backgroundRepaintsDuringDraw: trace.backgroundRepaintsDuringDraw,
      })),
      zone: game.zoneId,
      renderer: graphicsController.status().mode,
    };
    // Keep only the 32 highest-severity incidents, not an unbounded frame log.
    const severity = (p) => Math.max(p.workMs, p.intervalMs);
    if (capture.worstFrames.length < 32) capture.worstFrames.push(point);
    else {
      let smallest = 0;
      for (let i = 1; i < capture.worstFrames.length; i++)
        if (severity(capture.worstFrames[i]) < severity(capture.worstFrames[smallest]))
          smallest = i;
      if (severity(point) > severity(capture.worstFrames[smallest]))
        capture.worstFrames[smallest] = point;
    }
  }
  function rendererRecordingReport(capture = rendererRecording || lastRendererRecording) {
    if (!capture)
      return playtestJournal.capture?.state === 'stopped'
        ? playtestJournal.capture
        : { state: 'not-recorded', note: 'Optional recording is off.' };
    const finish = capture.finished || rendererDiagnosticSnapshot();
    const keys = new Set([
      ...Object.keys(capture.baseline.counters),
      ...Object.keys(finish.counters),
    ]);
    const counterResetKeys = [...keys].filter(
      (key) => (finish.counters[key] || 0) < (capture.baseline.counters[key] || 0),
    );
    const counterResetSet = new Set(counterResetKeys);
    const percentile = (histogram) => ({
      p50UpperMs: rendererHistogramQuantile(histogram, 0.5),
      p95UpperMs: rendererHistogramQuantile(histogram, 0.95),
      p99UpperMs: rendererHistogramQuantile(histogram, 0.99),
    });
    return {
      state: capture === rendererRecording ? 'recording' : 'stopped',
      startedAt: capture.startedAt,
      durationMs: Math.max(
        0,
        Math.round((capture.finishedClockMs || performance.now()) - capture.startedClockMs),
      ),
      initialRenderer: capture.baseline.renderer,
      finalRenderer: finish.renderer,
      initialZone: capture.baseline.zone,
      finalZone: finish.zone,
      initialGraphics: {
        backingRatio: capture.baseline.backingRatio,
        optimizationMode: capture.baseline.optimizationMode,
        emergency: capture.baseline.emergency,
        resolution: capture.baseline.resolution,
      },
      finalGraphics: {
        backingRatio: finish.backingRatio,
        optimizationMode: finish.optimizationMode,
        emergency: finish.emergency,
        resolution: finish.resolution,
      },
      graphicsTransitions: capture.graphicsTransitions,
      droppedGraphicsTransitions: capture.droppedGraphicsTransitions,
      frames: capture.frames,
      draws: capture.draws,
      slowFrames: capture.slowFrames,
      slowThresholds: { workMs: 34, intervalMs: 50 },
      histograms: {
        boundsMs: rendererHistogramBoundsMs,
        frameWork: capture.frameWorkHistogram,
        callbackInterval: capture.callbackIntervalHistogram,
        overflow: 'Values above 1000 ms are unbounded; percentile ceiling is null.',
      },
      approximatePercentiles: {
        frameWork: percentile(capture.frameWorkHistogram),
        callbackInterval: percentile(capture.callbackIntervalHistogram),
      },
      worstFrames: [...capture.worstFrames].sort((a, b) => a.elapsedMs - b.elapsedMs),
      overlaySubpassSummary: overlaySubpassReport(capture),
      events: capture.events,
      counterDeltas: Object.fromEntries(
        [...keys].map((key) => [
          key,
          counterResetSet.has(key)
            ? null
            : (finish.counters[key] || 0) - (capture.baseline.counters[key] || 0),
        ]),
      ),
      counterResetKeys,
      initialProceduralBytes: capture.baseline.proceduralBytes,
      finalProceduralBytes: finish.proceduralBytes,
      note: 'Opt-in Pixi JavaScript stages and graphics-policy sequence, not GPU completion or display FPS. All timestamps are relative to capture start. Callback work excludes post-observe policy actions; backing resize duration is separately recorded.',
    };
  }
  function stopRendererRecording() {
    if (!rendererRecording) return;
    rendererRecording.finished = rendererDiagnosticSnapshot();
    rendererRecording.finishedClockMs = performance.now();
    lastRendererRecording = rendererRecording;
    rendererRecording = null;
    rendererDiagnosticActive = false;
    renderer.setOverlaySubpassProfiling(false);
    rendererRecordingFrameId = null;
    rendererRecordingFrameEvents = null;
    notePlaytestLifecycle('renderer-profiling-stopped');
  }
  // A restored page starts a new clock segment, preserving prior captures.
  if (resumeRendererCapture) beginRendererRecording(true);
  // Low-cost checkpoints retain automatic slow-frame evidence across reloads.
  // Optional Pixi per-draw timestamps still run ONLY during active profiling.
  setInterval(() => {
    if (started && !document.hidden) checkpointPlaytestJournal();
  }, 12000);
  addEventListener('error', () => notePlaytestLifecycle('uncaught-page-error'));
  addEventListener('unhandledrejection', () => notePlaytestLifecycle('unhandled-rejection'));
  function playtestSettings() {
    // Reuse the canonical sound/performance sections instead of duplicating
    // their values. Snapshot only player options, never arbitrary storage.
    return {
      version: 1,
      capturedAt: new Date().toISOString(),
      references: { performance: 'performance', sound: 'audio.settings' },
      display: {
        language,
        screenPreference: platform.preference,
        activeScreen: platform.mode,
        cameraZoom: platform.cameraZoom,
      },
      controls: { ...input.preferences, bindings: { ...input.preferences.bindings } },
      accessibility: {
        reducedMotion: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
      },
      gameplay: {
        succession: game.s.challenge?.succession === true,
        squadDoctrine: game.s.squadDoctrine || null,
        fallenCharmSlotPolicy: game.s.rogueFallenCharmSlotPolicy || null,
      },
      note: 'One English-only settings snapshot at export. Canonical sound levels/mute are in audio.settings; chosen and effective graphics, FPS, resolution and emergency overrides are in performance. No settings are changed by reporting.',
    };
  }
  function playtestDevice() {
    const number = (value) => (Number.isFinite(value) && value >= 0 ? value : null);
    const text = (value) => (typeof value === 'string' ? value.slice(0, 160) : null);
    const hints = navigator.userAgentData;
    const memory = performance.memory;
    return {
      platform: text(navigator.platform),
      browserHints: hints
        ? {
            platform: text(hints.platform),
            mobile: !!hints.mobile,
            brands: Array.isArray(hints.brands)
              ? hints.brands
                  .slice(0, 5)
                  .map((x) => ({ brand: text(x.brand), version: text(x.version) }))
              : [],
          }
        : null,
      maxTouchPoints: number(navigator.maxTouchPoints),
      screen: {
        cssWidth: number(window.screen?.width),
        cssHeight: number(window.screen?.height),
        availableCssWidth: number(window.screen?.availWidth),
        availableCssHeight: number(window.screen?.availHeight),
        colorDepth: number(window.screen?.colorDepth),
      },
      jsHeapEstimate: memory
        ? {
            usedBytes: number(memory.usedJSHeapSize),
            allocatedBytes: number(memory.totalJSHeapSize),
            limitBytes: number(memory.jsHeapSizeLimit),
          }
        : null,
      exactDeviceModel: null,
      exactCpuModel: null,
      note: 'Browser-reported, potentially reduced/spoofed/coarse capabilities; null means unavailable, not unsupported. Existing userAgent, CPU concurrency and coarse RAM estimate are in this environment section. GPU details, when an actual game context existed, are graphicsRenderer.deviceGraphics. Heap estimates exclude browser/GPU/driver memory. No extra GPU probe, hardware scan, permission prompt, identifier or upload.',
    };
  }
  // Inspect only approved local manifest paths, once at export. No network reads.
  function resourceReport(loader) {
    if (!loader) return null;
    const entries = loader.inventory?.() || [];
    const files = entries.filter(([path]) => typeof path === 'string' && path.length <= 136 &&
      /^\.\/assets\/(sprites|materials)\/[a-zA-Z0-9_./-]+\.(png|webp)$/i.test(path) && !path.includes('..'));
    const priority = { failed: 0, pending: 1, resident: 2, 'not-resident': 3 };
    files.sort((a, b) => priority[a[1]] - priority[b[1]]);
    return { ...loader.status(), files: files.slice(0, 128), omittedFiles: entries.length - Math.min(files.length, 128) };
  }
  function exportPlaytestReport() {
    exportJSON(
      {
        version: PrototypeBuild.version,
        // Provenance is embedded in the actual packaged script, not inferred
        // from the current GitHub main or another server response.
        buildCommit: /^[a-f0-9]{40}$/.test(PrototypeBuild.commit || '')
          ? PrototypeBuild.commit
          : null,
        analysisGuide: PrototypePlaytestReportGuide.create(),
        settings: playtestSettings(),
        performance: {
          ...runtime.report(
            {
              ...renderer.metrics(),
              // In WebGL mode these counters belong to the transparent
              // Canvas cues, NOT the Pixi world.
              measuredLayer:
                graphicsController.status().mode === 'webgl2'
                  ? 'canvas-combat-overlay'
                  : 'canvas-full-world',
            },
            platform.mode,
          ),
          // Report the active surface, not just the saved preference.
          graphicsRenderer: {
            activeRenderer:
              graphicsController.status().mode === 'webgl2' && pixiGame.status().active
                ? 'pixijs-webgl2'
                : 'canvas2d',
            ...graphicsController.status(),
            ...pixiGame.status(),
          },
          frameProfile: frameProfile.report(),
          waypointPathDiagnostics: {
            map: { ...waypointPathDiagnostics.map },
            quest: { ...waypointPathDiagnostics.quest },
            thornAutoCleared: waypointPathDiagnostics.thornAutoCleared,
            note: 'Only actual app-owned waypoint/quest route refreshes; not companion or enemy planning, nor initial map selection. Times are JS elapsed milliseconds, not a diagnosis of original Report (40).',
          },
          rendererDiagnostics: rendererRecordingReport(),
          startupDiagnostics: startup?.report() || null,
          diagnosticContinuity: {
            documentId: playtestDocumentId,
            navigationType: playtestNavigationType,
            wasDiscarded: playtestWasDiscarded,
            events: playtestJournal.events,
            priorRendererSegments: playtestJournal.segments,
            priorFrameProfiles: playtestJournal.frameHistory,
            note: 'Bounded device-local lifecycle history and prior-document snapshots. Recovered segments have separate clocks; gaps and unflushed terminal frames are unknown. No automatic expensive Pixi stage profiling.',
          },
          environment: {
            userAgent: String(navigator.userAgent || '').slice(0, 300),
            hardwareConcurrency: Number.isFinite(navigator.hardwareConcurrency)
              ? navigator.hardwareConcurrency
              : null,
            deviceMemoryGiB: Number.isFinite(navigator.deviceMemory)
              ? navigator.deviceMemory
              : null,
            viewportWidth: viewport.width,
            viewportHeight: viewport.height,
            device: playtestDevice(),
          },
          crowdDiagnostics: game.crowdDiagnosticsReport(),
          ...(developerEnabled && game.s.mode === 'developer'
            ? { effectDiagnostics: renderer.effectDiagnosticsReport() }
            : {}),
          frameRatePreference: fps.preference,
          frameRateTarget: fps.target,
          frameSkip: frameSkip.status(),
          renderResolution: resolutionStatus(),
          pixiQuality: {
            ...pixiQuality,
            requestedResolution: pixiResolution.preference,
            effectiveParticles: canvasQualityBeforePixi
              ? !pixiQuality.preset && pixiQuality.particles
              : null,
          },
          optimizationMode: optimizationMode ? 'on' : 'off',
          optimizationPreference,
          emergencyGraphicsOverride: optimizationMode && optimizationPreference === 'off',
          devicePixelRatio: window.devicePixelRatio || 1,
          backingPixelRatio: canvas.width / Math.max(1, viewport.width),
          backingWidth: canvas.width,
          backingHeight: canvas.height,
          canvasBacking: { ...canvasBackingDiagnostics },
        },
        audio: audio.status(),
        sprites: typeof PrototypeSprites === 'undefined' ? null : resourceReport(PrototypeSprites),
        materials: typeof PrototypeMaterials === 'undefined' ? null : resourceReport(PrototypeMaterials),
        currency: 'crowns',
        mode: game.s.mode,
        challenge: { nightmare: game.isNightmare(), succession: game.s.challenge.succession },
        phase: game.s.phase,
        hero: game.hero,
        partyDiagnostics: game.partyDiagnosticsReport(),
        statistics: game.s.statistics,
      },
      'Azeroth_Playtest_Report.json',
    );
  }
  function newAdventureBack() {
    if (started) openMain();
    else showTitleScreen();
  }
  function newGameMenu() {
    chooseClass('normal', false);
  }
  let effectRecording = false;
  const performanceAction = (label, callback, detail, key) => ({
    ...action(label, callback, detail),
    key,
    saveCampaign: false,
  });
  const performanceExport = () =>
    performanceAction(
      'Export playtest report',
      exportPlaytestReport,
      'Download locally. Review before sharing.',
    );
  const performanceSelect = (label, value, options, onChange, detail) =>
    menuControls.select(label, value, options, onChange, detail, false);
  // One scrolling settings page. Section headings are not navigation buttons.
  // Each active/effective fact appears once, alongside the setting it explains.
  function performancePage() {
    const graphics = graphicsController.status();
    // The world renderer initializes on New Game / Continue, not on the title.
    // Before entry, show the intended Pixi settings instead of presenting the
    // title's independent Canvas surface as a failed world renderer.
    const pixiSettings =
      graphics.mode === 'webgl2' ||
      (!started &&
        graphics.preferredRenderer === 'webgl2' &&
        previousRendererChoice.renderer === 'webgl2' &&
        !graphics.recoveryPaused &&
        !graphics.lastFallbackReason);
    const note = rendererFallbackMessage(graphics);
    const density = resolutionStatus().ratio.toFixed(2) + '×';
    const choices = (values) => values.map(([value, label]) => ({ value, label }));
    // Old Native choices and Pixi Auto now have the same effect as fixed 100%.
    // Keep the saved choice intact, including lower manual densities.
    const requested = (pixiSettings ? pixiResolution : renderResolution).preference;
    const resolutions = [
      ...(!pixiSettings ? [['auto', 'Automatic sharpness']] : []),
      ['100', '100% · Standard'],
      ['80', '80% · Balanced'],
      ...(!pixiSettings || pixiResolution.preference === '60' ? [['60', '60% · Performance']] : []),
      ...(!pixiSettings || pixiResolution.preference === '50'
        ? [['50', '50% · Maximum speed']]
        : []),
    ];
    const frameRates = [
      ['auto', 'Auto 20–30 FPS · Default'],
      ...(fps.preference === 'auto60' ? [['auto60', 'Auto 30–60 FPS']] : []),
      ['20', '20 FPS'],
      ...(fps.preference === '30' ? [['30', '30 FPS']] : []),
      ['60', '60 FPS'],
    ];
    const items = [
      performanceSelect(
        'Screen layout',
        platform.preference,
        choices([
          ['auto', 'Automatic screen'],
          ['desktop', 'Chromebook / desktop screen'],
          ['phone', 'Phone / touch screen'],
        ]),
        (value) => {
          platform.select(value);
          performancePage();
        },
      ),
      performanceSelect(
        'Menu density',
        platform.menuDensity,
        choices([
          ['auto', 'Automatic · Recommended'],
          ['compact', 'Compact · More on screen'],
          ['standard', 'Standard · Roomier'],
        ]),
        (value) => {
          platform.selectMenuDensity(value);
          performancePage();
        },
        'Adapts all menus to the available screen. Compact preserves readable text and touch targets.',
      ),
      performanceSelect(
        'Camera zoom',
        String(platform.cameraZoom),
        choices([
          ['1', 'Camera 100%'],
          ['1.25', 'Camera 125%'],
          ['1.5', 'Camera 150%'],
          ['1.75', 'Camera 175%'],
        ]),
        (value) => {
          clearInput();
          platform.selectCameraZoom(Number(value));
          performancePage();
        },
        'Zoom changes how much you see and can affect graphics workload.',
      ),
      menuControls.section('Renderer and recovery'),
      ...(started
        ? [
            menuControls.section(
              'Active renderer',
              graphics.mode === 'webgl2'
                ? graphics.phase === 'trial'
                  ? 'PixiJS WebGL2 (trial)'
                  : 'PixiJS WebGL2'
                : 'Canvas 2D',
            ),
          ]
        : []),
      ...(note ? [menuControls.section('Renderer status', note)] : []),
      performanceSelect(
        'Graphics renderer',
        graphics.preferredRenderer || graphics.mode,
        choices([
          ['webgl2', 'PixiJS WebGL2 · Default'],
          ['canvas2d', 'Canvas 2D · Backup'],
        ]),
        (value) => {
          if (value === 'canvas2d') {
            graphicsController.revert();
            performancePage();
          } else {
            requestPerformancePixi();
          }
        },
      ),
      ...(!pixiSettings && graphics.preferredRenderer === 'webgl2'
        ? [performanceAction('Retry PixiJS WebGL2', requestPerformancePixi)]
        : []),
      ...(started
        ? [
            menuControls.section(
              'Effective density',
              density + ' · ' + canvas.width + ' × ' + canvas.height,
            ),
          ]
        : []),
      ...(pixiSettings
        ? [
            menuControls.toggle(
              'Optimization Mode',
              pixiQuality.preset,
              (enabled) => {
                pixiQuality.preset = enabled;
                applyPixiQuality();
                performancePage();
              },
              'Limit resolution, hide atmospheric particles and simplify skill effects.',
              false,
            ),
            menuControls.toggle(
              'Atmospheric particles',
              pixiQuality.particles,
              (enabled) => {
                pixiQuality.particles = enabled;
                applyPixiQuality();
                performancePage();
              },
              pixiQuality.preset
                ? 'Saved choice. The preset currently hides decorative particles.'
                : '',
              false,
            ),
          ]
        : [
            performanceSelect(
              'Optimization Mode',
              optimizationPreference,
              choices([
                ['off', 'Off'],
                ['auto', 'Auto · Recommended'],
                ['on', 'On'],
              ]),
              (value) => {
                if (!['off', 'auto', 'on'].includes(value)) return;
                optimizationPreference = value;
                try {
                  localStorage.setItem(optimizationKey, value);
                } catch (_) {}
                autoOptimization.reset();
                // Critical recovery remains mandatory even with preference Off.
                setOptimizationActive(
                  value === 'on' || (!canvasQualityBeforePixi && frameSkip.emergency),
                );
                performancePage();
              },
              'Auto can reduce graphics detail and ambient audio under sustained load. Emergency protection still applies.',
            ),
          ]),
      performanceSelect(
        'Rendering resolution',
        requested === 'native' || (pixiSettings && requested === 'auto') ? '100' : requested,
        choices(resolutions),
        (value) => {
          if (pixiSettings) {
            pixiResolution.select(value);
            applyPixiQuality();
            performancePage();
            return;
          }
          renderResolution.select(value);
          resize();
          runtime.reset();
          frameProfile.reset();
          fps.suspend();
          performancePage();
        },
        pixiSettings && pixiQuality.preset
          ? 'Custom resolution. Optimization Mode applies the performance limit.'
          : pixiSettings
            ? 'Device sharpness stays fixed during play.'
            : 'Automatic sharpness can adapt during play.',
      ),
      performanceSelect(
        'Drawing target (FPS)',
        fps.preference,
        choices(frameRates),
        (value) => {
          fps.select(value);
          frameSkip.suspend();
          runtime.reset();
          frameProfile.reset();
          performancePage();
        },
        'Controls when the game draws. Displayed FPS can be lower. Simulation timing is independent.',
      ),
      menuControls.toggle(
        'Adaptive frame skip',
        frameSkip.enabled,
        (enabled) => {
          frameSkip.select(enabled);
          fps.suspend();
          runtime.reset();
          frameProfile.reset();
        },
        'Off disables ordinary skips, not emergency combat protection.',
        false,
      ),
    ];
    openMenu('Screen and performance', 'Choose how the game looks and runs.', items, systemMenu, {
      view: 'performance-Screen and performance',
    });
  }
  function platformMenu() {
    performancePage();
  }
  function requestPerformancePixi() {
    // The existing independent Keep/Revert panel owns focus during the trial.
    closeMenu();
    status('Preparing PixiJS graphics…');
    graphicsController.requestWebGL().then((ready) => {
      if (!ready) status('WebGL2 unavailable. Canvas backup remains active.');
    });
  }
  function playtestTools() {
    const graphics = graphicsController.status();
    const frame = frameProfile.report();
    const navigation = game.crowdDiagnosticsReport();
    const effectsAvailable = developerEnabled && game.s.mode === 'developer';
    const effects = effectsAvailable ? renderer.effectDiagnosticsReport() : null;
    const capture = rendererRecording || lastRendererRecording || playtestJournal.capture;
    const state = (recording, count) =>
      tr(
        recording
          ? count
            ? 'Recording'
            : 'Waiting for gameplay'
          : count
            ? 'Results available'
            : 'Off',
      );
    const version = PrototypeBuild.version.replace(/^.*\+snapshot\./, '');
    const commit = PrototypeBuild.commit?.slice(0, 7);
    const rendererName = !started
      ? tr('No game active')
      : graphics.mode === 'webgl2'
        ? 'PixiJS WebGL2'
        : 'Canvas 2D';
    const fallback =
      graphics.mode === 'webgl2' && graphics.phase !== 'trial'
        ? ''
        : graphics.recoveryPaused
          ? 'Fallback · safety hold'
          : graphics.recoveryPending
            ? 'Fallback · retry pending'
            : graphics.phase === 'trial'
              ? 'Pixi confirmation trial'
              : graphics.phase === 'preparing'
                ? 'Preparing Pixi'
                : graphics.lastFallbackReason === 'interrupted-trial'
                  ? 'Fallback · trial interrupted'
                  : rendererFallbackMessage(graphics)
                    ? 'Fallback · Pixi startup failed'
                    : '';
    const timings = frame.stages;
    const timing = (stage) => (stage.samples ? stage.p95Ms + ' ms' : '—');
    const details = [
      frame.activeFrames
        ? tr('Last gameplay sample · game paused') +
          ' · ' +
          frame.activeFrames +
          ' ' +
          tr('callbacks')
        : tr('No gameplay sampled yet'),
      tr('Build') + ' · ' + version + (commit ? ' / ' + commit : ''),
      tr('Active renderer') +
        ' · ' +
        rendererName +
        (started ? ' / ' + resolutionStatus().ratio.toFixed(2) + '×' : '') +
        (fallback ? '\n' + tr(fallback) : ''),
      tr('Drawing') +
        ' · ' +
        (frame.activeFrames > 1 ? frame.displayedFps : '—') +
        ' ' +
        tr('draws/s') +
        ' / ' +
        fps.target +
        ' ' +
        tr('target'),
      tr('Slow frames') +
        ' · ' +
        timing(timings.frameWorkMs) +
        ' ' +
        tr('work p95') +
        ' / ' +
        timing(timings.intervalMs) +
        ' ' +
        tr('gap p95'),
      tr('Retained slow-frame events') + ' · ' + frame.slowdownIncidents.records.length,
      tr('Renderer') +
        ' · ' +
        state(rendererRecording, capture?.frames || playtestJournal.segments.length) +
        ' / ' +
        tr('Navigation') +
        ' · ' +
        state(navigation.recording, navigation.sampledSimulationTicks),
      ...(effects ? [tr('Effects') + ' · ' + state(effects.recording, effects.drawFrames)] : []),
    ].join('\n');
    openMenu(
      'Playtest tools',
      '',
      [
        performanceExport(),
        menuControls.section('Performance details', details),
        menuControls.section('Optional profiling'),
        performanceAction(
          rendererRecording ? 'Stop renderer profiling' : 'Start renderer profiling',
          () => {
            if (rendererRecording) stopRendererRecording();
            else beginRendererRecording();
            playtestTools();
          },
          'Record frame spikes and renderer activity while playing.',
          'renderer-profiler',
        ),
        ...((lastRendererRecording || playtestJournal.capture?.state === 'stopped') &&
        !rendererRecording
          ? [
              performanceAction('Clear renderer profiling', () =>
                confirmCaptureClear('Clear renderer capture?', () => {
                  lastRendererRecording = null;
                  playtestJournal.capture = null;
                  playtestJournal.active = false;
                  playtestJournal.segments = [];
                  notePlaytestLifecycle('renderer-profiling-cleared');
                }),
              ),
            ]
          : []),
        performanceAction(
          navigation.recording ? 'Stop navigation profiling' : 'Start navigation profiling',
          () => {
            if (navigation.recording) game.stopCrowdDiagnostics();
            else game.startCrowdDiagnostics();
            playtestTools();
          },
          'Capture navigation and terrain work, then export a playtest report.',
          'navigation-profiler',
        ),
        ...(developerEnabled && game.s.mode === 'developer'
          ? [
              menuControls.section('Developer effect diagnostics'),
              performanceAction(
                effectRecording ? 'Stop effect recording' : 'Start effect recording',
                () => {
                  effectRecording = renderer.setEffectDiagnostics(!effectRecording);
                  playtestTools();
                },
                'Bounded, in-memory recording. Export with the existing playtest report.',
                'effects-profiler',
              ),
              performanceAction('Clear effect recording', () =>
                confirmCaptureClear('Clear effect capture?', () => {
                  renderer.resetEffectDiagnostics();
                  effectRecording = false;
                }),
              ),
            ]
          : []),
        performanceAction('Refresh performance details', playtestTools),
        performanceAction('Reset performance sample', confirmPerformanceReset),
        performanceAction('Help and privacy', playtestHelp),
      ],
      systemMenu,
      { view: 'playtest-tools', layout: 'stack' },
    );
  }
  function playtestHelp() {
    openMenu(
      'Help and privacy',
      {
        sections: [
          {
            title: 'Collect a report',
            text: 'Reproduce the problem, return to Playtest tools, and export. A report is useful with every optional profiler off.',
          },
          {
            title: 'What the report includes',
            text: 'Build and game settings, renderer and recovery state, recent timings and startup history, browser and device details, audio and asset diagnostics, and in-game context such as hero, party, statistics and sampled locations. Available optional captures are included in the same file.',
          },
          {
            title: 'Choose a profiler',
            text: 'Renderer records frame spikes and graphics activity. Navigation samples terrain checks, routes and companion movement. Developer Effects records painter calls. Each adds measurement work. Start the relevant profiler, play, then stop and export.',
          },
          {
            title: 'Local data and sharing',
            text: 'Diagnostics stay on this device. Export downloads a JSON file and does not upload it. Some bounded history can survive a reload. Review browser and in-game details before sharing. Reset clears the current performance sample and slow-frame events. It does not delete downloads or all diagnostic history.',
          },
          {
            title: 'Read the numbers',
            text: 'Drawing counts issued draws, not displayed FPS. P95 is the value at or below which about 95% of samples fell. Work is CPU time and gaps include browser scheduling. Some stages overlap.',
          },
        ],
      },
      [],
      playtestTools,
    );
  }
  function confirmCaptureClear(title, clear) {
    openMenu(
      title,
      'Export first to keep a copy. This clears the optional capture, not your campaign.',
      [
        performanceExport(),
        performanceAction('Confirm clear capture', () => {
          clear();
          playtestTools();
        }),
      ],
      playtestTools,
    );
  }
  function confirmPerformanceReset() {
    openMenu(
      'Reset performance sample',
      'This clears local timings and slow-frame evidence. Export a report first if you want to keep them.',
      [
        performanceExport(),
        performanceAction('Confirm sample reset', () => {
          runtime.reset();
          frameProfile.reset();
          frameProfile.clearSlowdowns();
          playtestTools();
        }),
      ],
      playtestTools,
    );
  }
  function systemMenu() {
    openMenu(
      'Settings',
      language === 'es' ? 'Opciones de juego y dispositivo.' : 'Game and device options.',
      [
        ...(!runningAsApp() && platform.mode === 'phone'
          ? [action('Install on phone', installApp, 'Add the game to the home screen')]
          : []),
        ...(appRegistration && appUpdateReady
          ? [action('Install available game update', updateApp)]
          : []),
        performanceAction('Screen and performance', platformMenu),
        performanceAction('Playtest tools', playtestTools),
        action('Controls', () => help(systemMenu)),
        action('Sound settings', () => soundMenu(systemMenu)),
        action('Language · ' + (language === 'es' ? 'Español' : 'English'), () =>
          languageMenu(systemMenu),
        ),
      ],
      started ? openMain : showTitleScreen,
    );
  }
  function arenaTravel(id) {
    if (!game.arenaSelectStage(id)) return;
    clearWaypoint();
    save();
    closeMenu();
    updateHUD();
  }
  function arenaRegionMenu(index) {
    if (game.s.mode !== 'arena') return;
    const region = D.regions[index];
    openMenu(
      region.name + ' · Combat Arena',
      'Native combat with a small number of active enemies. All destinations remain open.',
      game
        .arenaStages()
        .filter((stage) => stage.region === index && stage.kind !== 'hub')
        .map((stage) => action(stage.label, () => arenaTravel(stage.id))),
      arenaDestinations,
    );
  }
  function arenaDestinations() {
    if (game.s.mode !== 'arena') return;
    openMenu(
      'Combat Arena · destinations',
      'Choose any stage. Return to the safe hub at any time, including during combat.',
      [
        action('Safe hub · specialists', () => arenaTravel('hub')),
        ...D.regions.map((region, index) =>
          action(
            region.name,
            () => arenaRegionMenu(index),
            'Ordinary · guardians/captain · bosses',
          ),
        ),
      ],
      openMain,
    );
  }
  function openMain() {
    if (game.s.mode === 'arena') {
      openMenu(
        'Combat Arena',
        'Black floor · no scenery · all combat rules preserved. Your arena save is separate.',
        [
          action('Choose an enemy encounter', arenaDestinations),
          ...(game.s.arenaStage === 'hub'
            ? []
            : [
                action('Replay current encounter', () => arenaTravel(game.s.arenaStage)),
                action('Return to safe hub', () => arenaTravel('hub')),
              ]),
          action(
            'Build free Barracks here',
            () => {
              const b = game.arenaBuildBarracks();
              if (b) {
                save();
                barracksMenu(b, openMain);
              }
            },
            'Instant, invisible structure. Existing Barracks services remain available.',
          ),
          action('Free recovery · heal the party', () => {
            game.arenaRest();
            save();
            closeMenu();
            updateHUD();
          }),
          action('Character', characterMenu),
          action('Skill journal', () => skillBook(openMain)),
          action('Settings', systemMenu),
          action('Return to Main Menu', returnToTitleScreen),
        ],
      );
      return;
    }
    const siteLesson = game.guidedBarracksSite(),
      awayFromSite = siteLesson && !game.atBarracksBend(),
      ready = game.tutorialBarracksReady(),
      constructionBlocked = game.recoveryThreat(),
      canBuild = !game.isDungeon() && game.availableLabor().length > 0,
      cost = game.barracksBuildCost(),
      costLabel = cost ? ' · ' + cost + ' crowns' : '';
    openMenu('Adventure menu', '', [
      action(
        'Establish Basic Barracks' + costLabel,
        () => {
          barracksGuideProbe = null;
          if (game.build()) closeMenu();
          else {
            // A failed native attempt invalidates the presentation receipt;
            // it does not remove the ordinary construction action.
            if (menu?.title === 'Adventure menu') menu.actions[0].tutorialHighlight = false;
            $('modal-actions').children[0]?.classList.remove('tutorial-highlight');
          }
        },
        awayFromSite ? game.barracksDirections() : !canBuild
          ? game.isDungeon()
            ? 'Build in the field, outside dungeons'
            : game.hero.class === 'rogue'
              ? 'An idle active Charmed companion is needed'
              : 'An idle active Soldier or Ranger is needed'
          : constructionBlocked ? 'End nearby combat first.' : siteLesson
            ? language === 'es'
              ? 'Un compañero levantará el cuartel con el equipo del capitán.'
              : 'A companion will set up the Barracks with the Captain’s gear.'
            : 'Open ground off the road. One companion builds it.',
        !canBuild || constructionBlocked || game.hero.gold < cost || (siteLesson && !ready),
        ready,
      ),
      ...(appUpdateReady ? [action('Install available game update', updateApp)] : []),
      ...(guidedRogueCharmPending()
        ? [action(
            language === 'es' ? 'Mostrar habilidades' : 'Show skills',
            () => {
              markNpe('charmBypass', 'combatIntro');
              save();
              closeMenu();
              updateHUD();
            },
            language === 'es'
              ? 'Puedes usar tus habilidades antes de conseguir tu primer compañero.'
              : 'You can use your skills before finding your first companion.',
          )]
        : []),
      action(
        'Map and travel routes',
        () => showMap(openMain),
        platform.mode === 'phone'
          ? (language === 'es' ? 'Toca un marcador para ver la ruta.' : 'Tap a marker to preview the route.')
          : language === 'es'
          ? 'Elige un destino en el mapa · Tecla: ' + mapKeyHint()
          : 'Choose a marked destination · Key: ' + mapKeyHint(),
      ),
      action('Quest journal', () => quests(false, openMain)),
      action('Talents', () => talents(openMain), '', false, talentReminder()),
      action('Character', characterMenu),
      ...(game.s.phase === 'awakening'
        ? [
            action(
              'Awakening · Final objective',
              () => finaleMenu(openMain),
              'TRUE dungeon guardians ' +
                Campaign.dungeonIds.filter((id) => game.s.true[id]).length +
                '/5',
            ),
          ]
        : []),
      action('Settings', systemMenu),
      action('Return to Main Menu', returnToTitleScreen),
    ]);
  }
  // The status panel is the existing menu action, with native button semantics.
  // Enter/Space activate it once, rather than also reaching the gameplay key map.
  $('menu-button').onkeydown = $('menu-button').onkeyup = (e) => {
    if (['Enter', 'Space'].includes(e.code)) e.stopPropagation();
  };
  $('menu-button').onclick = (e) => {
    e?.stopPropagation?.();
    if (sceneTransition) return;
    audio.unlock();
    if (!started) showTitleScreen();
    else if (game.s.challenge.pending) successionMenu();
    else if (game.s.challenge.gameOver) gameOver();
    else openMain();
  };
  $('talent-button').onclick = (e) => {
    audio.unlock();
    if (started && !game.s.challenge.pending && !game.s.challenge.gameOver) talents();
  };
  function ending() {
    if (!game.s.finalRestCompleted) return;
    const crownedClass =
      { paladin: 'Paladin', mage: 'Mage', ranger: 'Ranger', rogue: 'Rogue' }[game.hero.class] ||
      'Hero';
    const credits =
      'THE CROWN\n\n' +
      (game.hero.regnalName || game.hero.customName
        ? game.heroDisplayName()
        : 'The ' + crownedClass) +
      ' takes the throne.\n\n' +
      'THE FIVE REGIONS\n\n' +
      'Greenwood · Flooded Marches\nIronroot · Ashen Frontier · Dark Crown\n\n' +
      'THE FORMER GUARDIANS\n\n' +
      Campaign.dungeonIds.map((id) => game.boss(id).name).join(' · ') +
      '\n\n' +
      (language === 'es' ? approvedNarrative.M03.es : approvedNarrative.M03.en);
    openMenu('The Crown · Credits', credits, [
      action('Continue in the peaceful world', () => {
        game.s.endingAck = true;
        save();
        closeMenu();
      }),
      action('New game', () => {
        game.s.endingAck = true;
        save();
        chooseClass('normal');
      }),
      action('Export completed run', () =>
        exportCampaign(game),
      ),
    ]);
  }
  function successionMenu() {
    openMenu(
      'Choose your successor',
      'The ' +
        game.hero.class +
        ' has fallen permanently. Succession carries no crown penalty; all crowns, rescues, quests and boss progress survive. Your successor starts at level 1 in Millhaven and must learn their skills.',
      Object.entries(Campaign.classes)
        .filter(([id]) => !game.s.challenge.fallen.includes(id))
        .map(([id, c]) =>
          action(
            (id === 'rogue' ? '' : c.icon + ' ') + heroClassLabel(id, false) + ' successor',
            () => {
              game.successor(id);
              save();
              closeMenu();
            },
            '',
            false,
            false,
            id,
          ),
        ),
    );
  }
  function gameOver() {
    openMenu(
      'The last successor has fallen',
      'All ' +
        playableClassCountWord() +
        ' classes have fallen. This run is over. Its progress remains available for export; continuing it is disabled.',
      [
        action('Export final run', () => exportCampaign(game)),
        action('New game', () => chooseClass('normal')),
      ],
    );
  }
  $('import-file').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Selecting a file only opens a validated preview, never a write.
    const back = titleSaveMenu;
    try {
      if (file.size > 5 * 1024 * 1024) throw Error('too large');
      const data = JSON.parse(await file.text());
      if ([2, 3, 4].includes(data?.version)) {
        back();
        $('modal-description').textContent =
          language === 'es'
            ? 'Esta partida es anterior a v5. Empieza una nueva. Tu partida actual se conservó.'
            : 'This save predates v5. Start a new game. Your current run was kept intact.';
        e.target.value = '';
        return;
      }
      const candidate = Campaign.restore(data);
      Campaign.validate(candidate.snapshot());
      if (candidate.s.mode === 'developer' && !developerEnabled)
        throw Error('Developer import disabled');
      if (candidate.s.mode === 'arena' && !combatDiagnosticsEnabled)
        throw Error('Combat Diagnostics import requires the playtest link');
      const summary =
        tr('Level') +
        ' ' +
        candidate.hero.level +
        ' · ' +
        heroClassLabel(candidate.hero.class) +
        ' · ' +
        candidate.s.mode +
        challengeLabels(candidate) +
        ' · ' +
        candidate.zoneId;
      const existing = persistence.exists(candidate.s.mode);
      openMenu(
        language === 'es' ? 'Revisar archivo importado' : 'Review imported backup',
        summary +
          '\n' +
          (language === 'es'
            ? existing
              ? 'Esta acción reemplazará la partida de ese modo. El punto de recuperación local no es una copia externa. Confirma solo si quieres reemplazarla.'
              : 'Se creará una partida en este modo. Confirma para importar el archivo.'
            : existing
              ? 'This will replace the saved run in that mode. A local recovery checkpoint is not an external backup. Confirm only if you want to replace it.'
              : 'This will create a run in this mode. Confirm to import the file.'),
        [
          action(language === 'es' ? 'Confirmar importación' : 'Confirm import', () => {
            try {
              // Writer ownership, stale bytes and original preservation
              // are checked again at the exact moment of replacement.
              persistence.writeCandidate(candidate);
              resumeSavedRun(candidate, { imported: true });
              status('Imported successfully.');
            } catch (_) {
              status('Invalid import. Your current run was kept intact.');
              back();
              if ($('modal-description'))
                $('modal-description').textContent =
                  language === 'es'
                    ? 'No se pudo importar. Tu partida actual se conservó.'
                    : 'Import failed. Your current run was kept intact.';
            }
          }),
        ],
        back,
        { view: 'save-import-preview' },
      );
    } catch (_) {
      status('Invalid import. Your current run was kept intact.');
      if (menu && $('modal-description'))
        $('modal-description').textContent =
          language === 'es'
            ? 'No se pudo importar el archivo. Tu partida actual se conservó.'
            : 'Unable to import that file. Your current run was kept intact.';
    }
    e.target.value = '';
  };
  function resumeSavedRun(candidate, { imported = false } = {}) {
    if (candidate?.s?.mode === 'arena' && !combatDiagnosticsEnabled) return;
    restartGuard.clean();
    game = activateLiveCritical(candidate);
    if (game.s.mode === 'arena') {
      graphicsController.revert();
      setOptimizationActive(true);
      resize();
    } else setOptimizationActive(!canvasQualityBeforePixi && optimizationPreference === 'on');
    loaded = true;
    started = false;
    if (!['developer', 'arena'].includes(game.s.mode)) profile.activeMode = game.s.mode;
    persistProfile();
    titleImportNotice = imported;
    showTitleScreen();
  }
  const regionalReadingProps = new WeakMap();
  function nearestNPC() {
    const zone = game.zone();
    const homestead =
      zone.id === 'vale'
        ? zone.props.find((prop) => prop.id === 'greenwood-thorn-homestead-lodge')
        : null;
    const nearby = [
      ...(homestead
        ? [{ ...homestead, kind: 'thorn-homestead', name: "Thornfang's Homestead" }]
        : []),
      ...game.visibleNPCs(),
      ...game.visibleResourceNodes(),
      ...zone.buildings.map((b) => ({ ...b, kind: 'barracks', name: b.name || 'Barracks' })),
    ]
      .filter((n) => game.interactionDistance(n) < 115)
      .sort((a, b) => game.interactionDistance(a) - game.interactionDistance(b))[0];
    // Leave rest, gathering, combat clues and all primary interactions untouched.
    if (!nearby && zone.id === 'march') {
      if (!regionalReadingProps.has(zone.props))
        regionalReadingProps.set(zone.props, zone.props.filter(p =>
          (p.regionalDistrict === 'camp-work' && p.structure === 'fish-rack') ||
          (p.regionalDistrict === 'archive-relief' && p.structure === 'drying-rack')));
      const prop = regionalReadingProps.get(zone.props).find(p => game.interactionDistance(p) < 105);
      if (prop) return { ...prop, kind: 'site-reading', id: prop.regionalDistrict,
        name: Campaign.rules.marchReadings[prop.regionalDistrict].title[language === 'es' ? 1 : 0] };
    }
    if (!nearby && zone.id === 'frontier') {
      if (!regionalReadingProps.has(zone.props))
        regionalReadingProps.set(zone.props, zone.props.filter(p =>
          p.regionalDistrict === 'burned-hamlet-home' && p.structure === 'garden'));
      const garden = regionalReadingProps.get(zone.props).find(p => game.interactionDistance(p) < 105);
      if (garden) return { ...garden, kind:'site-reading', id:'minor', name:zone.npcs.find(n=>n.id==='minor').name };
    }
    if (nearby || zone.id !== 'vale') return nearby;
    // The stand is off the road. Reading there does not grant bridge credit.
    const stand = Campaign.rules.millBridgeDisplay;
    if (game.interactionDistance(stand) < 85)
      return { ...stand, id: 'bridge-north', kind: 'estate-reading', name: 'Mill bridge' };
    const garden = game.estateApproaches().find(p => p.id === 'gardens');
    if (garden && game.interactionDistance(garden) < 105)
      return { ...garden, kind:'estate-reading' };
  }
  function appointmentMenu(n, group = null) {
    if (
      !game.s.throneClaimed ||
      !game.s.true[game.zoneId] ||
      !Campaign.dungeonIds.includes(game.zoneId)
    ) {
      status('Claim the throne and defeat this dungeon’s TRUE guardian first.');
      return;
    }
    const current = game.dungeonMaster(),
      groups = {
        field: 'Field bosses',
        captain: 'Named captains',
        specialist: 'Rescued specialists',
      },
      candidates = game.dungeonMasterCandidates(),
      usedElsewhere = (id) =>
        Object.entries(game.s.appointments || {}).some(
          ([dungeon, appointed]) => dungeon !== game.zoneId && appointed === id,
        ),
      description =
        (current ? 'Current master: ' + current.name : 'No appointed master') +
        '. Appointments are optional, peaceful and unique; defeated captains remain eligible.';
    if (!group) {
      openMenu('Appoint Dungeon Master', description, [
        ...Object.entries(groups).map(([id, label]) =>
          action(
            label,
            () => appointmentMenu(n, id),
            candidates.filter((choice) => choice.group === id).length + ' eligible',
          ),
        ),
        ...(current
          ? [
              action('Leave this dungeon unappointed', () => {
                if (game.appointDungeonMaster(game.zoneId, null)) closeMenu();
              }),
            ]
          : []),
        action('Decide later', closeMenu),
      ]);
      return;
    }
    openMenu(
      'Appoint Dungeon Master · ' + groups[group],
      description,
      [
        ...candidates
          .filter((choice) => choice.group === group)
          .map((choice) =>
            action(
              (current?.id === choice.id ? '✓ ' : '') + choice.name,
              () => {
                if (game.appointDungeonMaster(game.zoneId, choice.id)) closeMenu();
              },
              usedElsewhere(choice.id)
                ? 'Already appointed in another dungeon'
                : 'Permanent local resident; no new fight',
              usedElsewhere(choice.id),
            ),
          ),
        action('Back to appointment choices', () => appointmentMenu(n)),
      ],
      () => appointmentMenu(n),
    );
  }
  function cellarStep() {
    if (game.zoneId !== 'vale' || !npeEnabled() || !npeDone('guidedSequence') || game.peace ||
        !game.s.quests['quest-tutorial-board']?.paid) return null;
    if (npeDone('cellarReturn')) return 'board';
    if (npeDone('observerIntro') && !game.s.rescued.thorn && !game.s.keys.thorn) return 'thorn-local-report';
    return null;
  }
  function afterCellarLesson() {
    if (!game.s.quests['quest-tutorial-board']?.paid || game.tutorialSkipped() || game.peace ||
        !npeDone('guidedSequence')) return closeMenu();
    const es = language === 'es';
    openMenu('Quest board',
      es ? 'Ya tienes el libro. Cuando vuelvas a Millhaven, echa un vistazo a los demás avisos del tablón.'
         : 'You’ve got the book. When you’re back in Millhaven, have a look at the other notices on the Quest Board.',
      [action('Continue', closeMenu)], closeMenu);
  }
  function finishNPCApproach() {
    const order = game.hero.order;
    if (order?.tapNPC == null || order.zone !== game.zoneId || !activePlay()) return;
    const npc = game.tapInteractionTarget(order.tapNPC);
    if (npc && game.interactionDistance(npc) < 115) {
      cancelTravel();
      interact(npc);
    }
  }
  // Each object can be read first and revisited. No Board objective or automatic toast.
  const orchardReadings = {
    masonry: [
      'The mortar here is much newer. When part of this wall came down, the men working on the cellars found a way into the Forest Crypt. Everybody in Greenwood knew where the Crypt was. Quite a few of them had relatives there.',
      'La mezcla de esta parte del muro es mucho más reciente. Cuando se vino abajo, los que arreglaban las bodegas descubrieron por dónde se podía llegar a la Cripta del Bosque. En Greenwood todo el mundo sabía dónde quedaba la cripta. Muchos tenían familia allí.',
    ],
    accounts: [
      '“I explained to the lady that the smell came from the hole in the wall and that there was absolutely nothing wrong with the fruit. She seemed satisfied with the explanation. Then a bat flew out.”\n\nUnder sales, somebody has drawn a line.',
      '«Le expliqué a la señora que el mal olor salía del hueco de la pared y que la fruta estaba en perfectas condiciones. La señora quedó conforme con la explicación. En eso salió un murciélago».\n\nEn la casilla de las ventas hay una raya.',
    ],
    relief: [
      'The goblins have folded a letter from the Ministry of Agriculture to steady one of the legs of the table. The growers had asked Dreadmaw what they were supposed to live on if nobody would buy their fruit. He approved financial assistance and arranged for a new orchard. You put the letter back. The table wobbles.',
      'Los goblins doblaron una carta del Ministerio de Agricultura para calzar una pata de la mesa. Los agricultores le habían preguntado a Dreadmaw de qué iban a vivir si nadie les compraba la fruta. Les concedió una ayuda económica y se ocupó de que se hiciera un huerto nuevo. Vuelves a poner la carta en su sitio. La mesa cojea.',
    ],
    proposal: [
      '“The people of Greenwood came to see me about the fruit. We’ve taken care of that. I wanted to ask you something else. Have you ever been to Greenwood in winter? I think you’d like it here.”\n\nDreadmaw enclosed a plan of the old property.',
      '«Los de Greenwood vinieron a verme por el asunto de la fruta. Eso ya lo resolvimos. Quería preguntarte otra cosa. ¿Tú has estado en Greenwood en invierno? Me parece que esto te va a gustar».\n\nDreadmaw adjuntó un plano de la propiedad.',
    ],
    plans: [
      'Dreadmaw suggested that the Dark Lord spend the winter in Greenwood. It was the Dark Lord who decided to move into the cemetery.\n\nThe Lifebinder’s plans show what he could make of the rooms below ground. There’s a good deal more house above them. Thornfang is in charge of security.',
      'Dreadmaw le sugirió al Dark Lord que pasara el invierno en Greenwood. Lo de mudarse para el cementerio se le ocurrió al Dark Lord.\n\nEn los planos del Lifebinder se ve el uso que pensaba darle a cada local de la cripta. Encima va otra buena parte de la casa. De la seguridad se ocupa Thornfang.',
    ],
    ledger: [
      'Scornfang kept a record of where each of the dead had been buried and where his goblins took them. His goblins moved into the fruit cellars to be close to work. The Lifebinder brought his own skeletons to work on the house.\n\nThat distinction seems to have been of some importance to the families in Millhaven.',
      'Scornfang anotó dónde estaba enterrado cada difunto y adónde lo trasladaron sus goblins. Los goblins se instalaron en las bodegas para estar cerca del trabajo. Los esqueletos que trabajaban en la casa los trajo el Lifebinder.\n\nPor lo visto, a los familiares de los difuntos en Millhaven les interesaba mucho que se aclarara ese particular.',
    ],
  };
  function orchardDoorMenu() {
    const es = language === 'es';
    const back = () => action('Back', closeMenu);
    openMenu('Wooden door', es
      ? 'Está cerrada con llave. Ahora tendrás que averiguar quién tiene la llave, dónde vive…\n\nUn momento. La puerta es de madera.'
      : 'It’s locked. Now you’ll have to find out who has the key, where they live…\n\nWait a minute. The door is made of wood.',
      [action('Hit the door', () => {
        if (!game.breakOrchardDoor()) {
          openMenu('Wooden door', es
            ? 'La puerta sigue en su sitio. A lo mejor te conviene entrenar un poco más.'
            : 'The door is still there. A little more training might help.', [back()]);
          return;
        }
        closeMenu();
        save();
      }), back()]);
  }
  function masonConversation(insist = false) {
    const es = language === 'es', flags = game.s.discovered;
    const title = 'Lifebuilder';
    const done = () => { save(); closeMenu(); };
    if (game.zoneId === 'march') {
      const leave = () => { flags['march:mason-farewell'] = true; done(); };
      openMenu(title, es
        ? 'Ya puedes salir. Nadie te vio.\n\n¿Te gustó el tapizado? El terciopelo lo compré aquí. Los espectros de Lantern Shore tienen unas telas exquisitas. Yo en realidad había venido a comprar unas cortinas.\n\nEso sí, te aconsejo que te vayas antes de que anochezca. Se toman muy en serio su negocio y lo último que quieren es que venga un aventurero a entorpecerles el comercio.\n\nTambién te agradecería que no les dijeras quién te trajo.'
        : 'You can come out now. Nobody saw you.\n\nDid you like the upholstery? I bought the velvet here. The Lantern Wraiths have some exquisite fabrics. I originally came for the curtains.\n\nYou should leave before nightfall, though. They take their business very seriously, and the last thing they want around here is an adventurer interfering with their trade.\n\nI’d also appreciate it if you didn’t mention who brought you.',
        [action(es ? 'Gracias por el viaje.' : 'Thanks for the ride.', leave)], leave);
      return;
    }
    if (!game.masonOfferPending()) {
      openMenu(title, flags['vale:mason-coach']
        ? (es ? 'El carruaje está junto a la carreta. Cuando quieras.' : 'The carriage is by the wagon. Whenever you’re ready.')
        : (es ? '¿Tú no te ibas?\n\nAhí tienes la carreta. Aunque vas a tener que esperar a que terminen de vendernos unas cuantas cosas.' : 'I thought you were leaving.\n\nThe wagon’s right there. You’ll have to wait until they finish selling us a few things, though.'),
        [action(es ? 'Volver' : 'Back', closeMenu)]);
      return;
    }
    const accept = () => {
      if (!game.answerMason(true)) return closeMenu();
      save();
      openMenu(title, es
        ? 'A Sela la tiene Mirejaw. A Neri la tienen en el Archivo Sumergido.\n\n¿En esa carreta? Por favor. El mío es el del tapizado de terciopelo. Te llevo a Lantern Shore sin que te vean. Cuando quieras.'
        : 'Mirejaw has Sela. They’re holding Neri in the Sunken Archive.\n\nIn that wagon? Please. Mine’s the one with the velvet upholstery. I’ll get you into Lantern Shore without anyone seeing you. Whenever you’re ready.',
        [action(es ? 'Nos vemos en el carruaje.' : 'I’ll meet you at the carriage.', closeMenu)]);
    };
    const refuse = () => { game.answerMason(false); done(); };
    const offer = es
      ? '¡Ya, por favor! ¡Me rindo!\n\n¿Y no pudieras dejar tranquilos a los muchachos? Acabo de pagarles. Deja que por lo menos se compren algo antes de saquearlos.\n\nSé que andas buscando a los especialistas. Los próximos dos están en Flooded Marches. Perdóname la vida y te digo dónde los tienen. Hasta te llevo.'
      : 'Please, stop! I surrender!\n\nAnd would you mind leaving the boys alone? I just paid them. At least let them buy something before you loot them.\n\nI know you’re looking for the specialists. The next two are in the Flooded Marches. Spare my life and I’ll tell you where they’re being held. I’ll even take you there.';
    const plea = es
      ? 'Vamos, que puedo hacerte el viaje mucho más cómodo. Y si te miento, siempre puedes volver.\n\nMíranos. Somos de nivel dos o tres. Con la fuerza que tienes, cada vez que pases por aquí nos puedes moler a palos para sacar oro y experiencia.'
      : 'Come on. I can make the trip a lot more comfortable. And if I’m lying, you can always come back.\n\nLook at us. Level two, level three. As strong as you are, you could grind us for gold and XP every time you pass through here.';
    openMenu(title, insist ? plea : offer, [
      action(es ? 'Está bien. Trato hecho.' : 'All right. Deal.', accept),
      insist ? action(es ? 'Te dejo vivir. Me voy en la carreta.' : 'You can live. I’ll take the wagon.', refuse)
        : action(es ? 'No me interesa.' : 'No deal.', () => masonConversation(true)),
    ]);
  }
  function promptSideSurrender() {
    const z = game.s.zones[game.zoneId];
    if (!z?.sideSpeaker || !activePlay() || sceneTransition || game.hero.hp <= 0) return;
    const speaker = z.enemies.find(e => e.id === z.sideSpeaker);
    delete z.sideSpeaker;
    if (!speaker) return;
    const es = language === 'es';
    const title = es ? (speaker.form === 'ringleader' ? 'El cabecilla' : 'Un vecino') : speaker.name;
    openMenu(title, es
      ? '¡Ya está bueno! Nos has dejado a cada uno con una hoja de parra para taparnos las vergüenzas. ¿No lo ves?\n\nClaro que no. Para eso es la hoja.\n\nY yo aquí, dándote explicaciones. Hasta ahí llegó el pudor.'
      : 'Enough is enough! All you’ve left us is a fig leaf apiece to cover our privates. Can’t you see?\n\nOf course you can’t. That’s what the fig leaf is for.\n\nSo much for decency.',
      [action(es ? 'De acuerdo' : 'All right', closeMenu)]);
  }
  // Offer once when safe. Interact can recover either conversation after a dismissal.
  let masonPromptOwner = null, masonPromptZone = '', masonRetry = 0;
  function promptMason() {
    const f = game.s.discovered;
    if ((game.zoneId !== 'vale' || !f['vale:mason-spared']) &&
        (game.zoneId !== 'march' || !f['march:mason-arrived'])) return;
    if (masonPromptOwner === game && masonPromptZone === game.zoneId &&
        game.s.time < masonRetry) return;
    if (game.zoneId === 'vale' ? !game.masonOfferPending() : f['march:mason-farewell']) return;
    if (!activePlay() || sceneTransition || game.hero.hp <= 0) return;
    masonPromptOwner = game;
    masonPromptZone = game.zoneId;
    if (game.refugeThreat()) {
      masonRetry = game.s.time + 0.5;
      return;
    }
    masonRetry = Infinity;
    masonConversation();
  }
  function interact(n = nearestNPC()) {
    if (!n) {
      status('Nothing nearby to interact with.');
      return;
    }
    markNpe('interaction');
    if (n.kind === 'mason' || (n.id === 'outbound' && game.masonOfferPending()))
      return masonConversation();
    if (n.lockedOrchard) return orchardDoorMenu();
    if (n.orchardRecord) {
      const text = orchardReadings[n.orchardRecord];
      if (text && game.interact(n)) {
        save();
        openMenu(n.name, text[language === 'es' ? 1 : 0], [action('Back', closeMenu)]);
      }
      return;
    }
    if (game.zoneId === 'march' && (n.kind === 'site-reading' || n.id === 'night-site')) {
      const note = Campaign.rules.marchReadings[n.id], es = language === 'es', i = es ? 1 : 0;
      const lines = [note.body[i]];
      if (n.id === 'night-site') {
        if (!game.interact(n)) return;
        save();
        const state = game.s.quests['quest-10'];
        if (state.active && !state.paid && !state.closedByPeace) {
          if (!game.s.discovered['march:night-site']) lines.push(es ? 'Visita Lantern Shore de noche.' : 'Visit Lantern Shore at night.');
          if (state.count < 2) lines.push((es ? 'Derrota a los Lantern Wraiths' : 'Defeat Lantern Wraiths') + ' · ' + state.count + '/2');
        }
        lines.push(es ? 'De noche, el ferry espera hasta que despejen la salida. De día puedes cruzar.' :
          'At night the ferry waits until the Wraiths blocking departure are cleared. Daylight opens the crossing again.');
      }
      openMenu(note.title[i], lines.join('\n\n'), []);
      return;
    }
    const note = Campaign.rules.regionalNotes[game.zoneId]?.[n.id];
    if (note && game.hasSiteReading(n.id) && (n.kind === 'landmark' || n.kind === 'site-reading')) {
      const es = language === 'es', i = Number(es);
      if (n.kind === 'landmark') {
        if (!game.interact(n)) return;
        save();
      }
      const guards = game.localGuardCount(n);
      const warning = guards && !game.peace ? (es ? 'Guardias en la zona: ' : 'Local guards: ') + guards + '\n\n' : '';
      openMenu(Campaign.rules.questCards[note.quest].title[i], warning + note.body[i], []);
      return;
    }
    const reading = game.zoneId === 'vale' && Campaign.rules.greenwoodReadings[
      n.kind === 'thorn-homestead' ? 'homestead' : n.id
    ];
    if (reading && ['landmark', 'estate-reading', 'thorn-homestead'].includes(n.kind)) {
      const es = language === 'es';
      if (n.kind === 'landmark') {
        if (!game.interact(n)) return;
        save();
      }
      const text = reading.body[es ? 1 : 0];
      const title = n.id === 'bridge-north' ? (es ? 'Piedras a juego' : 'Matched stones') : n.name;
      const guards = game.localGuardCount(n);
      const warning = guards && !game.peace ? (es ? 'Guardias en la zona: ' : 'Local guards: ') + guards + '\n\n' : '';
      const details = n.id === 'bridge-north'
        ? [action(es ? 'Sobre el puente' : 'About the bridge', () => openMenu(n.name, es ? 'Los carros de los goblins y las cuadrillas de esqueletos cruzan por aquí. El encargado del camino acepta coronas acuñadas en Ironroot para pagar la madera y las reparaciones.' : Campaign.rules.crownPeaceLinks.vale['bridge-north'], [], () => interact(n)))] : [];
      openMenu(title, warning + text, details);
      return;
    }
    if (n.thornReport) {
      const lead = game.thornWitnessLead();
      const introduction = cellarStep() === 'thorn-local-report';
      if (introduction) {
        delete game.s.discovered[npePrefix + 'observerIntro'];
        if (questGuide?.closing || questGuide?.id === 'quest-0') questGuide = null;
      }
      if (lead && !game.s.discovered['vale:last-report:' + lead.id]) {
        // Keep the report, never a live position or a reference to the boss.
        for (const key of Object.keys(game.s.discovered))
          if (key.startsWith('vale:last-report:')) delete game.s.discovered[key];
        game.s.discovered['vale:last-report:' + lead.id] = true;
        save();
      } else if (introduction) save();
      const options = lead ? [action('Follow this lead',
        () => storyNavigate(lead, lead.name, null, 'thorn-witness'), lead.name)] : [];
      let report = game.thornReport(true, lead);
      if (introduction) {
        const es = language === 'es';
        const stores = game.s.quests['quest-2'];
        const available = stores?.active && !stores.paid && !stores.closedByPeace;
        report = tr(report.split('\n')[0]) + '\n\n' + (es
          ? '¿Buscas a Mira? Thornfang la lleva consigo cuando sale de patrulla. Él es el jefe. Su discípulo Scornfang es capitán.'
          : 'Looking for Mira? Thornfang takes her along on patrol. He’s the boss. His pupil Scornfang is a captain.');
        if (available) {
          report += es ? ' ¿Quieres saber dónde guardan lo que compran los goblins? En el tesoro de Scornfang.'
            : ' Want to know where the goblins keep what they buy? In Scornfang’s Treasury.';
          options.push(action(Campaign.rules.greenwoodCards['quest-2'].title[0], () => storyNavigate(game.questDestination('quest-2'), Campaign.rules.greenwoodCards['quest-2'].title[0], 'quest-2'),
            es ? 'Seguir la misión secundaria' : 'Track the side quest'));
        }
        options.push(action(es ? 'Seguir explorando' : 'Keep exploring', closeMenu));
      }
      openMenu(n.name, report, options);
      return;
    }
    if (game.s.mode === 'arena' && n.kind === 'arena-guide') {
      arenaDestinations();
      return;
    }
    if (game.s.mode === 'arena' && n.kind === 'arena-level-trainer') {
      if (game.arenaLevelUp()) {
        save();
        updateHUD();
        status(
          language === 'es'
            ? '¡Nivel ' + game.hero.level + '! Has subido un nivel.'
            : 'Level ' + game.hero.level + '! Gained exactly one level.',
        );
      }
      return;
    }
    if (game.s.mode === 'arena' && n.kind === 'arena-recovery') {
      game.arenaRest();
      save();
      updateHUD();
      status('All active fighters recovered for free.');
      return;
    }
    if (
      n.kind === 'rest' &&
      game.zoneId === 'vale' &&
      (n.id === 'minor' || (!game.tutorialSkipped() && !game.s.discovered['vale:refuge-help:' + n.id]))
    ) {
      refugeIntro(n);
      return;
    }
    if (n.kind === 'dungeon') {
      dungeonEntranceMenu(n);
      return;
    }
    if (n.kind === 'exit') {
      if (n.id === 'dispatch-ramp') {
        const es=language==='es';
        openMenu(es?n.es:n.name,es?'¿Por dónde quieres salir?':'Where do you want to emerge?',
          game.ironrootPosts().map(p=>action(es?p.es:p.name,()=>
            sceneTransitionTo('highlands',es?p.es:p.name,()=>game.interact({...n,destination:p.id})))));
        return;
      }
      if (n.passage === 'abyss') {
        game.interact(n);
        return;
      }
      const destination =
        n.passage || game.sideDungeon()?.region || game.supplyRoom()?.region || game.definition().id;
      sceneTransitionTo(destination, n.es && language==='es' ? n.es : n.passage ? tr(n.name) : n.name || destination, () => game.interact(n));
      return;
    }
    if (
      [
        'rest',
        'cage',
        'bundle',
        'landmark',
        'throne',
        'dungeon-master',
        'patrol-report',
        'dungeon',
        'exit',
        'fountain',
        'resource',
        'mini',
        'critical-codex',
      ].includes(n.kind)
    ) {
      const codexLesson =
        n.kind === 'critical-codex' &&
        n.sideCodex === 'side-vale-cellars' &&
        game.s.quests['quest-tutorial-board']?.active &&
        !game.s.criticalCodices?.['side-vale-cellars'];
      const success = game.interact(n);
      if (!success) {
        if (n.kind === 'cage' && !game.s.keys[n.family])
          status('Defeat ' + game.boss(n.family).name + ' before freeing ' + n.name + '.');
        else if (n.kind === 'rest')
          status(
            game.recoveryThreat()
              ? 'Cannot rest during combat.'
              : 'Rest ready in ' + Math.ceil(game.s.restCooldown) + 's.',
          );
        else if (n.treasuryRecovery) status(game.messages.at(-1));
        else if (n.kind === 'bundle' || n.kind === 'fountain')
          status(n.kind === 'bundle' ? 'Clear the guards first.' : 'Fountain unavailable.');
        else if (n.kind === 'resource')
          status(
            (game.s.expeditionRank || 1) < 2
              ? 'Expedition Rank 2 needed.'
              : 'An idle companion is needed.',
          );
      }
      save();
      updateHUD();
      if (success && n.kind === 'throne' && !game.hero.regnalName) nameHeroMenu(true, closeMenu);
      if (success && codexLesson)
        openMenu(
          'Critical executions',
          'A critical execution strengthens a real attack or supported effect; it does not make a missed attack hit. The Art of Misdirection permanently increases your hero critical chance by 2 percentage points, or 3 for the Rogue. The Keeper Archive explains detailed critical rules.',
          [action('Continue', afterCellarLesson)],
          closeMenu,
        );
      return;
    }
    if (n.kind === 'appointment') appointmentMenu(n);
    else if (n.kind === 'barracks') {
      if (n.progress < 4) return barracksMenu(n);
      if (game.firstBarracksVisit()?.id === n.id) {
        delete game.s.discovered[npePrefix + 'visitBase'];
        save();
        updateQuestGuide(true);
      }
      barracksMenu(n);
    }
    else if (n.kind === 'teacher') teacher(n);
    else if (n.kind === 'smith') smith(n);
    else if (n.kind === 'keeper') keeper();
    else if (n.kind === 'archive-record') keeperLedger();
    else if (n.kind === 'scene-detail') {
      // Source-checked interaction is required: merely entering the Citadel
      // cannot reveal Veyra's private quarters.
      if (game.interact(n) && approvedNarrative?.[n.narrativeId]) {
        save();
        openMenu(
          n.name,
          approvedNarrative[n.narrativeId].en,
          [action('Back', closeMenu)],
          closeMenu,
        );
      }
    } else if (n.kind === 'supplier' || n.kind === 'alchemist') {
      supplier(n);
      save();
      updateHUD();
    } else if (n.kind === 'recruiter') {
      const lesson = game.s.quests['quest-barracks'];
      partyMenu();
      if (game.zoneId === 'vale' && lesson && !lesson.paid) save();
    } else if (n.kind === 'quests') {
      if (
        game.zoneId === 'vale' &&
        n.id === 'board' &&
        !game.s.discovered['vale:quest-board-intro']
      ) {
        game.s.discovered['vale:quest-board-intro'] = true;
        save();
      }
      // Visiting a previously discovered Board is still a new tutorial
      // milestone; do not wait for an unrelated save to persist the lesson.
      if (game.recordBoardTutorialStep('boardOpened')) save();
      const introduction = n.id === 'board' && cellarStep() === 'board';
      if (introduction) {
        delete game.s.discovered[npePrefix + 'cellarReturn'];
        if (!game.s.rescued.thorn && !game.s.keys.thorn) markNpe('observerIntro');
        save();
      }
      quests(true, closeMenu, false, false, false, introduction);
    } else if (n.kind === 'transport') {
      if (n.hub) {
        const destinations = game.hubDestinations();
        openMenu(
          n.name,
          'Borrow this Dark Crown route to any previously visited region. Every destination arrives directly in its main town.',
          destinations.map((target) =>
            action(
              'Travel to ' + target.name,
              () => {
                sceneTransitionTo(target.id, target.name, () => game.travelHub(target.id));
              },
              target.town,
            ),
          ),
        );
      } else {
        transport(n);
      }
    }
  }
  $('touch-interact-button').onclick = (e) => {
    audio.unlock();
    if (activePlay()) interact();
  };

  function practiceRecall(complete) {
    if (game.guidedTownTourActive()) markNpe('recallBriefed');
    recallPractice = { owner: game, complete };
    closeMenu();
    updateHUD();
    $('recall-button').focus?.({ preventScroll: true });
  }
  function recallSquad() {
    const activating = !game.s.recallActive;
    // Recall commands companions, not the hero's prepared skills. Retain
    // charged releases and queued actions while the squad withdraws.
    const recalled = game.recallParty();
    if (
      recalled &&
      activating &&
      game.zoneId === 'vale' && recallPractice?.owner === game &&
      game.activeLivingParty().length
    ) {
      const complete = recallPractice.complete;
      recallPractice = null;
      complete();
    }
    updateHUD();
  }

  function volumeLabel(key) {
    return {
      master: 'Master volume',
      music: 'Music volume',
      ambience: 'Ambience volume',
      effects: 'Effects volume',
      interface: 'Interface volume',
    }[key];
  }
  function soundMenu(back = closeMenu) {
    const settings = audio.settings;
    const apply = (value) => {
      audio.setSettings(value);
      profile.audio = { ...audio.settings };
      persistProfile();
    };
    openMenu(
      'Music and sound',
      '',
      [
        ...['master', 'music', 'ambience', 'effects', 'interface'].map((key) =>
          menuControls.slider(
            volumeLabel(key),
            Math.round((settings[key] ?? settings.effects) * 100),
            0,
            100,
            1,
            (percent) => apply({ [key]: percent / 100 }),
            '',
            '%',
            false,
          ),
        ),
        menuControls.checkbox('Mute all sound', settings.muted, (muted) => apply({ muted }), false),
      ],
      back,
      { view: 'sound-settings' },
    );
  }

  function measuredWaypointPath(kind, destination) {
    const at = performance.now();
    try {
      return game.navigationTarget(destination);
    } finally {
      const elapsed = Math.max(0, performance.now() - at);
      const measure = waypointPathDiagnostics[kind];
      measure.calls++;
      measure.totalMs += elapsed;
      if (elapsed > measure.maxMs) {
        measure.maxMs = elapsed;
        measure.maxAtGameTime = Number(game.s.time.toFixed(2));
      }
    }
  }
  function clearWaypoint() {
    navigationGuide = null;
    // Explicit Cancel/Clear dismisses all visible guides. The companion's
    // saved gathering order continues, but we don't automatically re-track it.
    suspendedGatheringGuide = null;
    // Dismissing a gathering waypoint never cancels saved companion work.
    if (questGuide?.kind === 'gathering') gatheringGuideRequest = game.s.gatheringTarget;
    questGuide = null;
    cancelNavigationButton.hidden = true;
  }
  function startNavigation(destination, label, choice, purpose = null) {
    if (purpose === 'map' && destination.family === 'side-vale-cellars')
      game.recordBoardTutorialStep('navigationUsed');
    if (purpose === 'map-report') purpose = 'thorn-witness';
    if (destination.id === 'first-company-bend' && game.zoneId === 'vale') {
      companyTrailReceipt = { id: 'quest-barracks', campaign: game, deaths: game.s.statistics.deaths };
      const turn = game.zone().roads?.[0]?.[2];
      if (turn && game.hero.x < turn.x && game.clearSegment(game.hero, turn) &&
          game.clearSegment(turn, choice.point)) {
        choice = { ...choice, path: [turn, choice.point] };
      }
    }
    // Map navigation temporarily takes visual priority over a gathering guide.
    // Restore the earlier guide only on natural arrival (not explicit Cancel).
    const gathering = game.s.gatheringTarget;
    if (
      questGuide?.kind === 'gathering' &&
      questGuide.campaign === game &&
      questGuide.nodeId === gathering?.id &&
      questGuide.sourceZone === gathering.zone
    )
      suspendedGatheringGuide = gathering;
    else if (!navigationGuide || suspendedGatheringGuide !== gathering)
      suspendedGatheringGuide = null;
    questGuide = null;
    if (gathering) gatheringGuideRequest = gathering;
    navigationGuide = {
      campaign: game,
      hero: game.hero,
      deaths: game.s.statistics.deaths,
      zone: game.zoneId,
      destination,
      label,
      point: choice.point,
      // Only the informant's lead has an encounter-completion condition.
      // Keep a runtime-only boss reference: no per-frame enemy enumeration,
      // new campaign flag or persistence schema change.
      purpose,
      encounterActor:
        purpose === 'thorn-witness'
          ? game
              .zone()
              .enemies.find(
                (enemy) => enemy.family === 'thorn' && enemy.type === 'boss' && !enemy.neutral,
              ) || null
          : null,
      // Keep the visible route independent of subsequent ground orders.
      route: choice.path.map((point) => ({ x: point.x, y: point.y })),
      origin: { x: game.hero.x, y: game.hero.y },
      // The initial path was just computed; do not repeat it on the next frame.
      next: game.s.time + 2,
    };
    cancelNavigationButton.hidden = !visibleNavigationRoute();
  }
  // Only optional visual map reroutes use this dedicated, low-priority
  // incremental planner. Initial map previews, quest guidance,
  // combat AI and companion path budgets keep their existing behavior.
  // The A* solver uses native collision probes but need not reproduce BFS turns.
  const guideSliceLimits = { probes: 256, nodes: 40, milliseconds: 4 };
  function* reattachGuidePath(path, origin) {
    // A route may finish after the hero has moved. Reconnect from the current
    // position, never treating the old search origin as the live hero position.
    const byDistance = path.map((_, i) => i).sort((a, b) =>
      Math.hypot(origin.x - path[a].x, origin.y - path[a].y) -
      Math.hypot(origin.x - path[b].x, origin.y - path[b].y));
    for (const i of byDistance)
      if (yield* game.budgetedRouteSegment(origin, path[i]))
        return path.slice(i);
    return [];
  }
  function advanceOptionalMapGuide(guide) {
    const work = guide.pending;
    if (!work || guide.campaign !== game || guide.zone !== game.zoneId) return;
    // Optional guidance must not compete with combat for frame time.
    if (game.s.squadEngagement || game.manaCombatActive() ||
        game.s.projectiles.some((p) => p.source === 'enemy')) return;
    const started = performance.now();
    let probes = 0, nodes = 0;
    while (probes < guideSliceLimits.probes &&
           nodes < guideSliceLimits.nodes &&
           performance.now() - started < guideSliceLimits.milliseconds) {
      if (!work.request) {
        let next;
        try {
          next = work.iterator.next(work.reply);
        } catch (_) {
          // An optional visual guide must never interrupt combat or the game.
          work.finished = [];
          break;
        }
        work.reply = undefined;
        if (next.done) {
          if (work.phase === 'solve') {
            // The eight-neighbor A* is a preference, not a new reachability
            // restriction: preserve the existing BFS fallback incrementally.
            if (!next.value?.length && !work.fallback) {
              work.fallback = true;
              work.iterator = game.budgetedTacticalRoute(work.origin, work.target);
              continue;
            }
            if (!next.value?.length) {
              work.finished = [];
              break;
            }
            work.path = next.value;
            work.phase = 'attach';
            work.attachAt = { x: game.hero.x, y: game.hero.y };
            work.iterator = reattachGuidePath(work.path, work.attachAt);
            continue;
          }
          // A small drift is reasonable for a passive guide; larger drift
          // gets one more bounded attachment attempt instead of a stale line.
          if (Math.hypot(game.hero.x - work.attachAt.x,
                         game.hero.y - work.attachAt.y) > 120) {
            if (work.reattachAttempts >= 2) {
              work.finished = [];
              break;
            }
            work.reattachAttempts++;
            work.attachAt = { x: game.hero.x, y: game.hero.y };
            work.iterator = reattachGuidePath(work.path, work.attachAt);
            continue;
          }
          work.finished = next.value;
          break;
        }
        work.request = next.value;
      }
      if (work.request.kind === 'blocked') {
        work.reply = game.blocked(...work.request.args);
        probes++;
      } else if (work.request.kind === 'node') {
        work.reply = undefined;
        nodes++;
      } else {
        throw Error('Unexpected optional guide route request');
      }
      work.request = null;
    }
    const elapsed = Math.max(0, performance.now() - started);
    work.totalMs += elapsed;
    const stats = waypointPathDiagnostics.map;
    stats.slices++;
    stats.maxSliceMs = Math.max(stats.maxSliceMs, elapsed);
    if (!Object.hasOwn(work, 'finished')) return;
    // Never alter a movement order or replace a good guide with an
    // unconnected, in-flight path. Failure leaves the previous visual guide.
    if (work.finished?.length) guide.route = work.finished;
    else stats.incomplete++;
    guide.pending = null;
    stats.calls++;
    stats.totalMs += work.totalMs;
    if (work.totalMs > stats.maxMs) {
      stats.maxMs = work.totalMs;
      stats.maxAtGameTime = Number(game.s.time.toFixed(2));
    }
  }
  function updateNavigationGuide(force = false) {
    const guide = navigationGuide;
    if (!guide) return;
    if (
      guide.campaign !== game ||
      guide.hero !== game.hero ||
      guide.deaths !== game.s.statistics.deaths ||
      guide.zone !== game.zoneId ||
      game.hero.hp <= 0
    ) {
      navigationGuide = null;
      suspendedGatheringGuide = null;
      cancelNavigationButton.hidden = true;
      return;
    }
    // A witness lead is satisfied when Thornfang is actually found, not only
    // on reaching the patrol leg he occupied when the informant was consulted.
    if (guide.purpose === 'thorn-witness') {
      const thorn = guide.encounterActor;
      if (
        game.s.keys.thorn ||
        game.s.rescued.thorn ||
        (thorn &&
          (thorn.hp <= 0 ||
            thorn.aggro ||
            Math.hypot(thorn.x - game.hero.x, thorn.y - game.hero.y) <= 220))
      ) {
        navigationGuide = null;
        cancelNavigationButton.hidden = true;
        waypointPathDiagnostics.thornAutoCleared++;
        const gathering = suspendedGatheringGuide;
        suspendedGatheringGuide = null;
        if (gathering && gathering === game.s.gatheringTarget) {
          gatheringGuideRequest = null;
          updateQuestGuide(true);
        }
        status(
          language === 'es'
            ? 'Thornfang encontrado. Ruta del informante terminada.'
            : 'Thornfang found. Informant waypoint cleared.',
        );
        return;
      }
    }
    if (navigationArrived(guide)) {
      navigationGuide = null;
      cancelNavigationButton.hidden = true;
      const gathering = suspendedGatheringGuide;
      suspendedGatheringGuide = null;
      // A still-active task regains its passive waypoint after arrival.
      // This never issues hero movement or changes a companion's work order.
      if (gathering && gathering === game.s.gatheringTarget) {
        gatheringGuideRequest = null;
        updateQuestGuide(true);
      }
      return;
    }
    if (guide.pending) {
      advanceOptionalMapGuide(guide);
      return;
    }
    // The visual reroute is optional: reserve CPU for actual play and combat.
    const displaced = Math.hypot(
      game.hero.x - guide.origin.x, game.hero.y - guide.origin.y,
    );
    if (!force && displaced < 450 &&
        (game.s.time < guide.next || displaced < 75)) return;
    if (game.s.squadEngagement || game.manaCombatActive() ||
        game.s.projectiles.some((p) => p.source === 'enemy')) return;
    guide.next = game.s.time + 2;
    guide.origin = { x: game.hero.x, y: game.hero.y };
    guide.pending = {
      origin: guide.origin, target: { x: guide.point.x, y: guide.point.y },
      iterator: game.budgetedCompanionRoute(guide.origin, guide.point, false),
      request: null, reply: undefined, phase: 'solve', fallback: false,
      reattachAttempts: 0, totalMs: 0,
    };
    advanceOptionalMapGuide(guide);
  }
  function updateQuestGuide(force = false) {
    const gathering = game.s.gatheringTarget;
    if (gathering && gathering !== gatheringGuideRequest) {
      gatheringGuideRequest = gathering;
      questGuide = {
        kind: 'gathering',
        nodeId: gathering.id,
        sourceZone: gathering.zone,
        campaign: game,
        hero: game.hero,
        deaths: game.s.statistics.deaths,
        zone: null,
        route: [],
        next: 0,
      };
      // A gathering guide can remain secondary to a chosen navigation destination.
    } else if (!gathering) {
      gatheringGuideRequest = null;
      if (questGuide?.kind === 'gathering') questGuide = null;
    }
    // Resume a walking guide, never an automatic order. Do not displace a
    // manually chosen route or credit the later map lesson for this journey.
    // A short-lived trail, never a new regional quest or automatic movement.
    const closing = cellarStep();
    if (questGuide?.closing && questGuide.closing !== closing) questGuide = null;
    if (closing && !navigationGuide && !questGuide && !gathering && game.hero.hp > 0 &&
        (companyTrailReceipt?.campaign !== game || companyTrailReceipt.id !== closing ||
          companyTrailReceipt.deaths !== game.s.statistics.deaths)) {
      const destination = game.zone().npcs.find(n => n.id === closing);
      if (destination) {
        companyTrailReceipt = { id: closing, campaign: game, deaths: game.s.statistics.deaths };
        questGuide = { closing, destination, campaign: game, hero: game.hero,
          deaths: game.s.statistics.deaths, zone: null, route: [], next: 0 };
      }
    }
    if (questGuide?.companyTrail && (game.zoneId !== 'vale' || game.tutorialSkipped() ||
        (questGuide.id === 'quest-barracks' ? !game.guidedBarracksSite() :
          game.s.quests['quest-tutorial-board']?.boardOpened))) questGuide = null;
    if (!navigationGuide && !questGuide && game.zoneId === 'vale' && npeDone('guidedSequence') &&
        !game.tutorialSkipped() && game.hero.hp > 0) {
      const next = game.s.quests['quest-tutorial-board'];
      const id = game.guidedBarracksSite() ? 'quest-barracks' :
        next?.active && !next.paid && !next.boardOpened ? 'quest-tutorial-board' : null;
      if (id && !game.s.gatheringTarget && (companyTrailReceipt?.campaign !== game ||
          companyTrailReceipt.id !== id || companyTrailReceipt.deaths !== game.s.statistics.deaths)) {
        companyTrailReceipt = { id, campaign: game, deaths: game.s.statistics.deaths };
        questGuide = { ...companyTrailReceipt, companyTrail: true, hero: game.hero,
          zone: null, route: [], next: 0 };
      }
    }
    if (!questGuide) return;
    if (
      questGuide.campaign !== game ||
      questGuide.hero !== game.hero ||
      questGuide.deaths !== game.s.statistics.deaths ||
      game.s.quests[questGuide.id]?.paid ||
      game.s.quests[questGuide.id]?.done ||
      game.s.quests[questGuide.id]?.closedByPeace
    ) {
      questGuide = null;
      return;
    }
    while (
      questGuide.route.length &&
      Math.hypot(questGuide.route[0].x - game.hero.x, questGuide.route[0].y - game.hero.y) < 38
    )
      questGuide.route.shift();
    if (!force && questGuide.zone === game.zoneId && game.s.time < questGuide.next) return;
    questGuide.next = game.s.time + 2;
    const target =
      questGuide.kind === 'gathering'
        ? questGuide.sourceZone === game.zoneId &&
          game.zone().nodes.find((n) => n.id === questGuide.nodeId && n.amount > 0)
        : questGuide.id
          ? game.questDestination(questGuide.id)
          : questGuide.destination;
    if (!target || target.hp <= 0) {
      questGuide.route = [];
      return;
    }
    if (
      !questGuide.id &&
      questGuide.kind !== 'gathering' &&
      Math.hypot(target.x - game.hero.x, target.y - game.hero.y) < 90
    ) {
      questGuide = null;
      return;
    }
    const moved =
      questGuide.target &&
      Math.hypot(target.x - questGuide.target.x, target.y - questGuide.target.y) > 60;
    const displaced =
      questGuide.origin &&
      Math.hypot(game.hero.x - questGuide.origin.x, game.hero.y - questGuide.origin.y) > 250;
    if (
      !force &&
      !moved &&
      !displaced &&
      (questGuide.route.length ||
        Math.hypot(target.x - game.hero.x, target.y - game.hero.y) < 115) &&
      questGuide.zone === game.zoneId &&
      questGuide.target?.id === target.id
    )
      return;
    const choice = measuredWaypointPath('quest', target);
    if (choice && questGuide.companyTrail && game.zoneId === 'vale') {
      const turn = game.zone().roads?.[0]?.[2];
      const outbound = target.id === 'first-company-bend';
      if (turn && (outbound ? game.hero.x < turn.x : game.hero.x > turn.x + 50) &&
          game.clearSegment(game.hero, turn) && game.clearSegment(turn, choice.point))
        choice.path = [{ x: turn.x, y: turn.y }, choice.point];
    }
    questGuide.zone = game.zoneId;
    questGuide.target = { id: target.id, x: target.x, y: target.y };
    questGuide.origin = { x: game.hero.x, y: game.hero.y };
    questGuide.route =
      choice && Math.hypot(choice.point.x - game.hero.x, choice.point.y - game.hero.y) > 75
        ? choice.path
        : [];
  }
  function storyNavigate(destination, label, questId = null, purpose = null) {
    if (questId) {
      closeMenu();
      clearWaypoint();
      questGuide = {
        id: questId,
        campaign: game,
        hero: game.hero,
        deaths: game.s.statistics.deaths,
        zone: null,
        route: [],
        next: 0,
      };
      updateQuestGuide(true);
      updateHUD();
      return;
    }
    if (!destination || !Number.isFinite(destination.x) || !Number.isFinite(destination.y)) {
      status('Destination unavailable.');
      return;
    }
    const choice = game.navigationTarget(destination);
    if (!choice) {
      status('No walkable path. Move closer and try again.');
      return;
    }
    closeMenu();
    startNavigation(destination, label, choice, purpose);
    if (purpose !== 'first-company') status(language === 'es' ? 'Sigue la ruta.' : 'Follow the route.');
  }

  // Draw the authored geography only when a map opens or changes size.
  // Keep labels, selection and route previews off the terrain layer.
  function atlasTerrain(ctx, width, height, project, outside) {
    const i = game.regionIndex(),
      z = game.zone(),
      size = game.zoneSize();
    const origin = project({ x: 0, y: 0 });
    if (outside) {
      // Keep the touch gutter outside the world. Clip every painter, including
      // oversized terrain washes and upright scenery, to the same projected bounds.
      const x = origin.x, y = origin.y, w = width - 2 * x, h = height - 2 * y;
      ctx.save();
      ctx.fillStyle = '#21162d';
      ctx.fillRect(0, 0, width, height);
      if (w <= 0 || h <= 0) {
        ctx.restore();
        return;
      }
      ctx.strokeStyle = '#826342';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 3.5, y - 3.5, w + 7, h + 7);
      ctx.fillStyle = '#d7b476';
      for (const u of [x - 4, x + w + 4])
        for (const v of [y - 4, y + h + 4]) {
          ctx.save();
          ctx.translate(u, v);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-2, -2, 4, 4);
          ctx.restore();
        }
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.fillStyle = ['#78945d', '#638b79', '#958974', '#937858', '#564854'][i];
      ctx.fillRect(x, y, w, h);
      const routes = PrototypeVisuals.atlasLandscape(ctx, z, project, i, size);
      ctx.restore();
      return routes;
    } else {
      ctx.fillStyle = '#453e49';
      ctx.fillRect(0, 0, width, height);
      const step = size / 60;
      ctx.fillStyle = '#25202e';
      for (let x = 0; x < 60; x++)
        for (let y = 0; y < 60; y++) {
          if (!game.blocked((x + 0.5) * step, (y + 0.5) * step, game.zoneId, 0, true)) continue;
          const a = project({ x: x * step, y: y * step }),
            b = project({ x: (x + 1) * step, y: (y + 1) * step });
          ctx.fillRect(a.x, a.y, b.x - a.x + 1, b.y - a.y + 1);
        }
      for (const road of z.roads || []) {
        ctx.beginPath();
        road.map(project).forEach(({ x, y }, j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.strokeStyle = '#d9bd89';
        ctx.lineWidth = 2.3;
        ctx.stroke();
      }
    }
  }
  function showMap(back = closeMenu, focusQuest = null) {
    startupEvent('map-opened', { zone: game.zoneId });
    if (game.s.mode === 'arena') return arenaDestinations();
    game.recordBoardTutorialStep('mapOpened');
    const region = game.definition(),
      outside = game.zoneId === region.id;
    const local = (en, es) => (language === 'es' ? es : en);
    const label = (n) => {
      if (n.kind === 'boss' && !game.atlasKnown(n)) return local('Boss', 'Jefe');
      if (n.family === 'side-vale-cellars' || n.id === 'side-vale-cellars')
        return local('Old Orchard Cellars', 'Antiguas bodegas del huerto');
      if (n.es && n.passage) return local(n.name,n.es);
      if (n.id === 'mason-coach') return tr(n.name);
      if (n.kind === 'transport' && n.direction && language === 'es') {
        const next = D.regions[game.regionIndex() + n.direction];
        if (next) return (n.direction > 0 ? 'Viaje a ' : 'Regreso a ') + tr(next.name);
      }
      if (n.thornReport) return local(n.name, 'Testigo del camino');
      if (n.id === 'port') return local('Departure point', 'Punto de partida');
      const site = Campaign.rules.siteNamesEs[region.id]?.[n.id];
      if (language === 'es' && site) return site;
      return tr(n.name || n.kind || 'Map');
    };
    const s = game.s,
      places = game.mapDestinations().filter((n) => !n.hidden && !n.thornFootprint);
    const find = (n) =>
      places.find((p) => (n.id != null && p.id === n.id) || (p.x === n.x && p.y === n.y));
    const regional = game.questDefs().filter((q) => q.region === region.id && !q.tutorial);
    if (outside && regional.some((q) => q.sites?.includes('port'))) {
      const [x, y] = D.ports[game.regionIndex()];
      if (!find({ id: 'port', x, y })) places.push({ x, y, id: 'port', kind: 'landmark' });
    }
    if (outside)
      for (const n of game.visibleNPCs()) {
        if (n.kind === 'landmark' && !n.hidden && !n.internalSite && !find(n)) places.push(n);
      }
    const pins = new Map();
    const isMain = (q) => q.kind === 'rescue' || q.requiresRescues;
    const cellarLesson = focusQuest === 'quest-tutorial-board' && npeEnabled() &&
      npeDone('guidedSequence') && game.zoneId === 'vale' && !game.s.quests[focusQuest]?.paid;
    const quests = [...game.activeTutorialQuests(), ...regional].filter(q => !cellarLesson || q.id === focusQuest);
    if (focusQuest && !quests.some((q) => q.id === focusQuest)) {
      const q = game.questDefs().find((q) => q.id === focusQuest && !q.tutorial);
      if (q) quests.push(q);
    }
    for (const q of quests) {
      if (q.secondary && !s.quests[q.id]?.active) continue;
      if ((q.kind === 'patrol' && !((q.species || q.crossing) && outside && (q.id === focusQuest || q.id === questGuide?.id))) || (q.kind === 'night' && !outside)) continue;
      const n =
        q.kind === 'night' &&
        q.region === region.id &&
        !s.quests[q.id]?.paid &&
        !s.quests[q.id]?.closedByPeace
          ? places.find((p) => p.id === 'night-site')
          : game.questDestination(q.id);
      if (
        !n ||
        n.hidden ||
        n.internalSite ||
        (n.type === 'mob' && !q.species && !q.crossing && q.kind !== 'bundles') ||
        n.thornFootprint ||
        !Number.isFinite(n.x) ||
        !Number.isFinite(n.y)
      )
        continue;
      if (q.anchor && outside && q.region === region.id && (q.id === focusQuest || q.id === questGuide?.id) &&
          q.sites.filter(id => id !== q.anchor && s.discovered[q.region + ':' + id]).length < 2) {
        for (const option of places) {
          if (option.id === n.id || !q.sites.includes(option.id) || s.discovered[q.region + ':' + option.id]) continue;
          if (!pins.has(option)) pins.set(option, []);
          pins.get(option).push(q);
        }
      }
      const place = find(n) || { ...n, name: n.name || q.name };
      if (!places.includes(place)) places.push(place);
      if (!pins.has(place)) pins.set(place, []);
      pins.get(place).push(q);
    }
    if (game.zoneId === 'vale' && !s.keys.thorn && !s.rescued.thorn && !game.peace) {
      const patrol = Campaign.rules.thornPatrol;
      const leg = patrol.route.findIndex(
        (_, i) => s.discovered['vale:last-report:thorn-lead-' + i],
      );
      if (leg >= 0) {
        const [x, y] = patrol.route[leg];
        places.push({ x, y, id: 'thorn-lead-' + leg, kind: 'report', name: patrol.names[leg] });
      }
    }
    const explored = (p) =>
      s.discovered[region.id + ':' + p.id] || (p.sideDungeon && s.criticalCodices?.[p.family]);
    const discoverable = (p) => (p.kind === 'landmark' && !p.thornReport) || p.sideDungeon;
    const unknown = (p) =>
      outside &&
      discoverable(p) &&
      !explored(p) &&
      !pins
        .get(p)
        ?.some((q) => isMain(q) || q.tutorial || q.id === focusQuest || q.id === questGuide?.id);

    const area =
      game.supplyRoom() ||
      game.sideDungeon() ||
      (outside ? region : { name: game.boss(game.zoneId)?.place || region.name });
    openMenu(local(label(area) + ' map', 'Mapa de ' + label(area)), '', [], back, {
      view: 'atlas',
    });
    const root = $('modal-description'),
      card = $('modal-actions'),
      close = $('close-button');
    card.setAttribute('aria-live', 'polite');
    close.textContent = tr('Back');
    const add = (host, tag, cls, txt = '') => {
      const el = document.createElement(tag);
      el.className = cls;
      el.textContent = txt;
      host.append(el);
      return el;
    };
    const button = (host, cls, txt, click) => {
      const b = add(host, 'button', cls, txt);
      b.type = 'button';
      b.onclick = (event) => {
        if (!writerGuard.canWrite() || persistence.conflicted(game.s.mode))
          return savedRunConflictMenu();
        click(event);
      };
      b.onfocus = () => {
        menuIndex = buttons.indexOf(b);
        highlight();
      };
      return b;
    };
    const canvas = add(root, 'canvas', 'atlas-ground'),
      overlay = add(root, 'canvas', 'atlas-route');
    const tools = add($('modal'), 'div', 'atlas-tools');
    const markers = new Map();
    let selected = null,
      route = null,
      legend = false,
      project;
    const key = button(tools, 'atlas-key', local('Legend', 'Leyenda'), () => {
      fauna.close();
      if (legend) return dismiss();
      choosing = null;
      card.replaceChildren();
      legend = true;
      card.dataset.legend = 'true';
      // Keep the hero visible while reading the key.
      card.dataset.side = project(game.hero).x > root.clientWidth / 2 ? 'left' : 'right';

      const columns = add(card, 'div', 'atlas-symbols');
      let entries = add(columns, 'div', 'atlas-column');
      function section(title) {
        add(entries, 'strong', 'atlas-heading', title);
      }
      function entry(icon, text) {
        const row = add(entries, 'div', 'atlas-entry');
        PrototypeMenus.atlasIcon(add, row, icon);
        add(row, 'span', '', text);
      }
      section(local('Guidance', 'Orientación'));
      entry('hero', local('You', 'Tú'));
      if (visible.some(p => badge(p) === 'story')) entry('story', local('Main story', 'Historia'));
      if (visible.some(p => badge(p) === 'quest')) entry('quest', local('Quest', 'Misión'));
      if ([...groups.values()].some(g => g.length > 1))
        entry('group', local('Nearby sites', 'Sitios cercanos'));
      const keys = {
        rest: local('Refuge', 'Refugio'), transport: local('Travel', 'Viaje'),
        dungeon: local('Dungeon', 'Mazmorra'), barracks: tr('Barracks'),
        exit: local('Exit', 'Salida'), boss: local('Boss route', 'Ruta al jefe'),
        report: local('Last sighting', 'Avistamiento'), mini: local('Stronghold', 'Fortín'),
        witness: local('Witness', 'Testigo'), landmark: local('Landmark', 'Lugar'),
      };
      const sitesShown = Object.keys(keys).filter(k => visible.some(p => symbol(p) === k));
      if (sitesShown.length) section(local('Destinations', 'Destinos'));
      for (const k of sitesShown) entry(k, keys[k]);
      entries = add(columns, 'div', 'atlas-column');
      if (fauna.buttons.length) {
        section(local('Habitats', 'Hábitats'));
        entry('melee', local('Melee', 'Cuerpo a cuerpo'));
        entry('ranged', local('Ranged', 'A distancia'));
        entry('captain', local('Captain', 'Capitán'));
        entry('crown', local('Boss', 'Jefe'));
        entry('unknown', local('Defeat to identify', 'Sin identificar'));
      }
      const sites = places.filter(discoverable);
      const volumes = sites.filter((p) => p.sideDungeon);
      const rescues = regional.filter((q) => q.kind === 'rescue');
      if (volumes.length || (outside && sites.length) || rescues.length)
        section(local('Progress', 'Progreso'));
      if (volumes.length)
        add(
          entries,
          'p',
          '',
          local('Codices collected', 'Códices obtenidos') +
            ' · ' +
            volumes.filter((p) => s.criticalCodices?.[p.family]).length +
            '/' +
            volumes.length,
        );
      if (outside && sites.length)
        add(
          entries,
          'p',
          '',
          local('Sites visited', 'Lugares visitados') +
            ' · ' +
            sites.filter(explored).length +
            '/' +
            sites.length,
        );
      if (rescues.length)
        add(
          entries,
          'p',
          '',
          local('Specialists rescued', 'Especialistas rescatados') +
            ' · ' +
            rescues.filter((q) => s.rescued[q.target]).length +
            '/' +
            rescues.length,
        );
      key.setAttribute('aria-expanded', 'true');
      finishCard(key);
    });
    key.setAttribute('aria-expanded', 'false');
    if (questGuide || navigationGuide)
      button(tools, '', local('Clear route', 'Quitar ruta'), (e) => {
        clearWaypoint();
        e.currentTarget.remove();
        sync(key);
      });
    const fauna = PrototypeMenus.monsterAtlas({
      game, host: root, add, button, local, phone: platform.mode === 'phone',
      visuals: PrototypeVisuals, sync,
      clearCard() {
        if (legend || choosing || selected) {
          legend = false;
          dismiss();
        }
      },
    });
    function sync(target) {
      buttons = [
        ...[...markers.values()].filter((b) => !b.hidden),
        ...fauna.buttons,
        ...tools.querySelectorAll('button'),
        ...card.querySelectorAll('button'),
        close,
      ];
      menuKeys = buttons.map((b, i) => (b === close ? '__back__' : 'atlas-' + i));
      menuIndex = Math.max(0, buttons.indexOf(target));
      highlight();
    }
    function dismiss() {
      fauna.close();
      if (legend && selected) {
        const previous = selected;
        selected = null;
        return select(previous, route);
      }
      const previous =
        markers.get([...groups.keys()].find((n) => groups.get(n).includes(selected || choosing))) ||
        key;
      choosing = null;
      key.setAttribute('aria-expanded', 'false');
      delete card.dataset.legend;
      selected = route = null;
      legend = false;
      card.replaceChildren();
      card.removeAttribute('data-side');
      for (const b of markers.values()) b.setAttribute('aria-pressed', 'false');
      paint();
      sync(previous);
      previous.focus({ preventScroll: true });
    }
    function finishCard(target) {
      button(card, 'atlas-dismiss', local('Hide', 'Ocultar'), dismiss);
      card.scrollTop = 0;
      const first = card.querySelector('button');
      sync(first || target);
      first?.focus({ preventScroll: true });
    }
    function select(p, preview) {
      fauna.close();
      if (selected === p && !legend) return dismiss();
      legend = false;
      choosing = null;
      key.setAttribute('aria-expanded', 'false');
      delete card.dataset.legend;
      selected = p;
      route = preview === undefined ? game.navigationTarget(p) : preview;
      for (const [n, b] of markers)
        b.setAttribute('aria-pressed', String(groups.get(n)?.includes(p) || false));
      card.replaceChildren();
      add(card, 'h3', '', label(p));
      const notes = {
        rest: local('Rest and recover your company.', 'Descansa y recupera a tu compañía.'),
        transport: local('Walk to the departure point.', 'Ve al punto de partida.'),
        report: local(
          'Thornfang was seen nearby. He moves.',
          'Vieron a Thornfang por aquí. No se queda quieto.',
        ),
        dungeon: local('Dungeon entrance', 'Entrada a la mazmorra'),
        barracks: tr('Barracks'),
        exit: p.passage ? null : local('Return to the region', 'Volver a la región'),
      };
      if (p.sideDungeon && s.criticalCodices?.[p.family])
        add(card, 'p', '', local('Codex collected', 'Códice obtenido'));
      else if (p.thornReport)
        add(
          card,
          'p',
          '',
          local('Ask where Thornfang was last seen.', 'Pregunta dónde vieron a Thornfang.'),
        );
      else if (notes[p.kind]) add(card, 'p', '', notes[p.kind]);
      if (route && !(cellarLesson && pins.get(p)?.some(q => q.id === focusQuest)))
        button(card, 'atlas-go', local('Navigate', 'Ir'), () => {
          const preview = route;
          closeMenu();
          startNavigation(p, label(p), preview, p.kind === 'report' ? 'map-report' : 'map');
          status(local('Follow the route.', 'Sigue la ruta.'));
          save();
        });
      else if (!route) add(card, 'p', '', local('No walkable route.', 'No hay camino disponible.'));
      for (const q of pins.get(p) || []) {
        add(card, 'h4', '', tr(q.name));
        add(card, 'p', '', tr(game.questProgress(q, undefined, language)));
        button(card, '', local('Track quest', 'Seguir misión'), () => {
          storyNavigate(p, q.name, q.id);
          if (route && q.kind === 'tutorial-board' && p.family === 'side-vale-cellars' &&
              game.recordBoardTutorialStep('navigationUsed')) save();
        });
      }
      paint();
      finishCard(markers.get(p));
    }
    // Keep all discoverable sites for the regional totals. An unvisited site
    // needs an actual lead before it becomes a selectable destination.
    const active = (p) => pins.get(p)?.some((q) => q.id === focusQuest || q.id === questGuide?.id);
    const priority = (p) =>
      active(p)
        ? 6
        : p.kind === 'rest'
          ? 5
          : p.thornReport || p.kind === 'report'
            ? 4
            : pins.get(p)?.some(isMain)
              ? 3
              : pins.has(p)
                ? 2
                : discoverable(p)
                  ? 0
                  : 1;
    const visible = places.filter((p) => !unknown(p)).sort((a, b) => priority(b) - priority(a));
    const symbol = (p) => p.thornReport ? 'witness' :
      ['rest','transport','dungeon','mini','barracks','boss','exit','report'].includes(p.kind) ? p.kind : 'landmark';
    const badge = (p) => pins.get(p)?.some(isMain) ? 'story' : pins.has(p) ? 'quest' : '';
    const groups = new Map();
    let choosing = null;
    function choose(p) {
      const group = groups.get(p);
      if (!group || group.length === 1) return select(p);
      legend = false;
      dismiss();
      choosing = p;
      card.dataset.side = project(p).x > root.clientWidth / 2 ? 'left' : 'right';
      for (const n of group) {
        const choice = button(card, 'atlas-choice', label(n), () => select(n));
        PrototypeMenus.atlasIcon(add, choice, symbol(n));
        if (badge(n)) PrototypeMenus.atlasIcon(add, choice, badge(n));
      }
      finishCard(markers.get(p));
    }
    for (const p of visible) {
      const b = button(root, 'atlas-pin', '', () => choose(p));
      b.title = label(p);
      b.dataset.kind = p.kind;
      b.setAttribute('aria-pressed', 'false');
      markers.set(p, b);
    }
    function paint() {
      if (!project) return;
      const c = overlay.getContext('2d');
      c.clearRect(0, 0, root.clientWidth, root.clientHeight);
      const hero = project(game.hero);
      if (route) {
        c.beginPath();
        c.moveTo(hero.x, hero.y);
        for (const p of route.path) {
          const { x, y } = project(p);
          c.lineTo(x, y);
        }
        c.strokeStyle = '#142632';
        c.lineWidth = 5;
        c.stroke();
        c.strokeStyle = '#91ffde';
        c.lineWidth = 3;
        c.setLineDash([7, 4]);
        c.stroke();
        c.setLineDash([]);
      }
      if (selected) {
        const { x, y } = project(selected);
        card.dataset.side = x > root.clientWidth / 2 ? 'left' : 'right';
        c.beginPath();
        c.arc(x, y, 15, 0, Math.PI * 2);
        c.strokeStyle = '#382230';
        c.lineWidth = 5;
        c.stroke();
        c.strokeStyle = '#ffdf75';
        c.lineWidth = 3;
        c.stroke();
      }
      // The pointer tip marks the exact position even when standing on a pin.
      c.beginPath();
      c.moveTo(hero.x, hero.y);
      c.lineTo(hero.x - 10, hero.y - 21);
      c.lineTo(hero.x, hero.y - 17);
      c.lineTo(hero.x + 10, hero.y - 21);
      c.closePath();
      c.lineJoin = 'round';
      c.lineWidth = 6;
      c.strokeStyle = '#14303a';
      c.stroke();
      c.lineWidth = 2;
      c.strokeStyle = '#f2fff7';
      c.stroke();
      c.fillStyle = '#12f7dd';
      c.fill();
    }
    function layout() {
      const w = root.clientWidth,
        h = root.clientHeight,
        scale = Math.min(2, Math.sqrt(6000000 / (w * h)));
      if (!w || !h) return;
      for (const layer of [canvas, overlay]) {
        layer.width = Math.round(w * scale);
        layer.height = Math.round(h * scale);
        layer.getContext('2d').scale(scale, scale);
      }
      const size = game.zoneSize();
      project = (p) => ({ x: 24 + (p.x * (w - 48)) / size, y: 24 + (p.y * (h - 48)) / size });
      const routes = atlasTerrain(canvas.getContext('2d'), w, h, project, outside) || [];
      const routeCost = (x,y,width,height) => {
        let cost = 0;
        for (const point of routes) {
          if (Math.abs(x-point.x)<width/2 && Math.abs(y-point.y)<height/2)
            cost += point.weight;
        }
        return Math.min(cost,12);
      };
      groups.clear();
      for (const [p, b] of markers) {
        const a = project(p);
        b.style.left = a.x + 'px';
        b.style.top = a.y + 'px';
        const host = [...groups.keys()].find((n) => {
          const o = project(n);
          return Math.abs(a.x - o.x) < 44 && Math.abs(a.y - o.y) < 44;
        });
        b.hidden = !!host;
        if (host) groups.get(host).push(p);
        else groups.set(p, [p]);
      }
      const occupied = [...groups.keys()].map(p => ({ ...project(p), w: 44, h: 44 }));
      const pointer = project(game.hero);
      occupied.push({x:pointer.x, y:pointer.y-10, w:28, h:28});
      for (const [p, group] of groups) {
        const b = markers.get(p);
        b.replaceChildren();
        b.setAttribute('aria-pressed', String(group.includes(selected)));
        PrototypeMenus.atlasIcon(add, add(b, 'span', 'atlas-icon'), symbol(p));
        const tag = group.some(n => badge(n) === 'story') ? 'story' : group.some(badge) ? 'quest' : '';
        // Move corner badges away from the pointer without moving the destination.
        const anchor = project(p);
        const corner = (kind, side, text = '') => {
          const el = add(b, 'span', kind, text);
          if (Math.abs(pointer.x - anchor.x - side * 13) < 20 &&
              Math.abs(pointer.y - 11 - (anchor.y - 13)) < 20) {
            el.style.top = '27px';
          }
          return el;
        };
        if (tag) PrototypeMenus.atlasIcon(add, corner(tag === 'story' ? 'primary' : 'quest', 1), tag);
        if (group.length > 1) corner('atlas-count', -1, String(group.length));
        b.setAttribute(
          'aria-label',
          group
            .flatMap((n) => [label(n), ...(pins.get(n) || []).map((q) => tr(q.name))])
            .join(' · '),
        );
        if (p.kind !== 'rest' && !(p.kind === 'dungeon' && !p.sideDungeon) && !active(p)) continue;
        const caption = add(b, 'span', 'atlas-town', label(p));
        if (p.kind !== 'rest') caption.classList.add('atlas-site');
        const a = anchor,
          width = caption.offsetWidth || 100,
          height = caption.offsetHeight || 20;
        const inset = outside ? 27 : 4;
        const half = width / 2;
        let best, score = Infinity;
        for (const [dx, dy] of [
          [0, 32], [0, -32], [half + 22, 0], [-half - 22, 0],
          [half, 32], [-half, 32], [half, -31], [-half, -31],
        ]) {
          const x = Math.min(w-half-inset, Math.max(half+inset, a.x+dx));
          const y = a.y+dy;
          if (y < height/2+inset || y > h-height/2-inset ||
              (Math.abs(x-a.x)<half+18 && Math.abs(dy)<height/2+17) ||
              occupied.some(o => Math.abs(x-o.x)<(width+o.w)/2 &&
                Math.abs(y-o.y)<(height+o.h)/2 && (o.x!==a.x || o.y!==a.y))) continue;
          const cost = Math.hypot(x-a.x,dy)+routeCost(x,y,width,height)*6;
          if (cost < score) {
            best = {x,y,w:width,h:height};
            score = cost;
          }
        }
        if (best) {
          caption.style.left = 22 + best.x - a.x + 'px';
          caption.style.top = 22 + best.y - a.y + 'px';
          occupied.push(best);
        }
        if (!caption.style.left) caption.remove();
      }
      // A free slot across the coast can falsely imply an offshore habitat.
      // Prefer the nearer bank, keeping every real destination anchored.
      const habitatCost = (x,y,width,height) => {
        let cost = routeCost(x,y,width,height);
        if (outside && game.zoneId === 'march') {
          const wx = (x-24)*size/(w-48), wy = (y-24)*size/(h-48);
          if (PrototypeRules.marches.deep(wx,wy)) cost += 12;
        }
        return cost;
      };
      fauna.layout(project, occupied, habitatCost);
      paint();
    }
    canvas.onclick = dismiss;
    // A keyboard user can close the preview before moving to a covered pin.
    menu.back = () => (fauna.active ? fauna.close() : selected || choosing || legend ? dismiss() : back());
    let lastWidth = root.clientWidth,
      lastHeight = root.clientHeight;
    const observer = new ResizeObserver(() => {
      if (lastWidth === root.clientWidth && lastHeight === root.clientHeight) return;
      lastWidth = root.clientWidth;
      lastHeight = root.clientHeight;
      layout();
      if (choosing || legend) dismiss();
      else sync(document.activeElement === document.body ? key : document.activeElement);
    });
    observer.observe(root);
    menu.dispose = () => {
      observer.disconnect();
      tools.remove();
      delete card.dataset.legend;
      card.removeAttribute('data-side');
      card.removeAttribute('aria-live');
    };
    layout();
    const preferred = focusQuest && game.questDestination(focusQuest);
    const initial = focusQuest && (visible.find(p => p.id === preferred?.id && pins.get(p)?.some(q => q.id === focusQuest)) ||
      visible.find((p) => pins.get(p)?.some((q) => q.id === focusQuest)));
    if (initial) select(initial);
    else sync(markers.get(visible[0]) || key);
  }
  $('squad-button').onclick = (e) => {
    audio.unlock();
    if (activePlay() && game.toggleSquadDoctrine()) updateHUD();
  };
  function updateRallyButton(button, recalling) {
    const learned = rallyLearned();
    button.classList.toggle('rally-command', learned);
    if (!learned || recalling) return;
    const es = language === 'es', wait = Math.ceil(game.skillFormWait(4, true));
    const name = (es ? 'Arenga' : 'Rally') + (wait ? ' ' + wait + 's' : '');
    button.firstChild.textContent = name + ' ';
    const hint = es ? 'Mantén para reagrupar' : 'Hold to recall';
    const small = button.querySelector('small');
    if (small) small.textContent = (platform.mode === 'phone' ? '' : small.textContent + ' · ') + hint;
    button.title = name + (es ? ' · Pulsa para dar la orden. ' : ' · Tap to rally. ') + hint + ' (350 ms).';
    button.setAttribute('aria-label', button.title);
  }
  function rallyLearned() {
    return game?.hero.class === 'ranger' && game.skillLevel(4) > 0;
  }
  // A single press owns one command, even if Recall expires before release.
  let rallyPress = null, suppressRallyClickUntil = 0;
  function cancelRallyPress() {
    rallyPress = null;
  }
  function beginRallyPress(source, id) {
    if (!activePlay() || rallyPress) return false;
    rallyPress = { source, id, game, zone: game.zoneId, start: performance.now(),
      recalling: !!game.s.recallActive, cooling: game.skillFormWait(4, true) > 0, fired: false };
    return true;
  }
  function progressRallyPress() {
    const p = rallyPress;
    if (!p || p.fired) return;
    if (!activePlay() || p.game !== game || p.zone !== game.zoneId || !rallyLearned() ||
        !!game.s.recallActive !== p.recalling) return cancelRallyPress();
    if (performance.now() - p.start < 350) return;
    p.fired = true;
    if (!p.recalling) {
      recallSquad();
      save();
    }
  }
  function tapRallyCommand() {
    if (!activePlay()) return;
    if (!rallyLearned() || game.s.recallActive) {
      recallSquad();
      save();
      return;
    }
    // Unlike a skill-bar tap, a recovering Rally must never queue another cast.
    if (game.skillFormWait(4, true) > 0 || (charge?.slot === 4 && charge.charged) ||
        queuedCharges.forSlot(4).some(r => r.charged)) return;
    if (!chargeRallyAvailable()) return chargeFailureStatus(4, true);
    pressSkillBar(4, true);
  }
  function releaseRallyPress(source, id) {
    const p = rallyPress;
    if (!p || p.source !== source || p.id !== id) return;
    progressRallyPress();
    if (rallyPress !== p) return;
    cancelRallyPress();
    if (!p.fired && (p.recalling || !p.cooling)) tapRallyCommand();
  }
  const squadCommand = $('recall-button');
  squadCommand.onpointerdown = e => {
    if (e.button > 0 || !rallyLearned()) return;
    e.preventDefault();
    audio.unlock();
    if (beginRallyPress('pointer', e.pointerId)) squadCommand.setPointerCapture?.(e.pointerId);
  };
  squadCommand.onpointerup = e => {
    if (!rallyLearned()) return;
    suppressRallyClickUntil = performance.now() + 400;
    releaseRallyPress('pointer', e.pointerId);
  };
  squadCommand.onpointercancel = squadCommand.onlostpointercapture = e => {
    if (rallyPress?.source === 'pointer' && rallyPress.id === e.pointerId) cancelRallyPress();
  };
  squadCommand.oncontextmenu = e => { if (rallyLearned()) e.preventDefault(); };
  squadCommand.onclick = e => {
    if (rallyLearned() && (e.detail > 0 || performance.now() < suppressRallyClickUntil)) return;
    audio.unlock();
    tapRallyCommand();
  };
  // Keep an accepted click alive across the grace deadline until pointerup.
  for (const id of ['recall-button', 'squad-button']) {
    $(id).addEventListener('pointerdown', (event) => {
      if (adaptivePhone() && activePlay()) commandContacts.set(event.pointerId, id);
    });
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    document.addEventListener(event, (e) => commandContacts.delete(e.pointerId), true);
  const targetHoldMs = 550;
  let targetPress = null;
  function visibleHostile(enemy) {
    const p = renderer.screen(enemy);
    return p.x > 18 && p.x < viewport.width - 18 && p.y > 76 && p.y < viewport.height - 34;
  }
  function useTarget(locked = false, preferredId = null) {
    if (!activePlay()) return;
    const target = locked
      ? game.holdHeroTarget(visibleHostile, preferredId)
      : game.cycleHeroTarget(visibleHostile);
    if (target && (!locked || game.manualHeroTargetLocked))
      markNpe(locked ? 'targetLock' : 'targetCycle');
    // Explicit selection while charging deliberately switches its aim.
    focusQueuedTargets(target?.id ?? null);
    status(target ? (locked ? 'Locked · ' : 'Target · ') + target.name : 'No target nearby.');
    updateHUD();
  }
  function beginTargetPress(source, pointerId = null) {
    if (!activePlay() || targetPress) return false;
    targetPress = {
      source,
      pointerId,
      started: performance.now(),
      preferredId: game.selectedHeroTarget()?.id || game.s.heroTarget || null,
    };
    $('target-button').classList.add('target-pressing');
    return true;
  }
  function cancelTargetPress() {
    targetPress = null;
    $('target-button').classList.remove('target-pressing');
  }
  function progressTargetPress() {
    if (
      !targetPress ||
      targetPress.activated ||
      !activePlay() ||
      performance.now() - targetPress.started < targetHoldMs
    )
      return;
    targetPress.activated = true;
    useTarget(true, targetPress.preferredId);
  }
  function releaseTargetPress(source, pointerId = null) {
    if (
      !targetPress ||
      targetPress.source !== source ||
      (source === 'pointer' && targetPress.pointerId !== pointerId)
    )
      return;
    progressTargetPress();
    const alreadyLocked = targetPress.activated;
    cancelTargetPress();
    if (!alreadyLocked) useTarget();
  }
  const targetButton = $('target-button');
  let ignorePointerClickUntil = 0;
  targetButton.onclick = (e) => {
    // Touch browsers may synthesize detail=0 clicks after pointerup. Never
    // cycle twice; genuine keyboard/accessibility clicks still work.
    if (Date.now() < ignorePointerClickUntil || e?.detail > 0) return;
    audio.unlock();
    useTarget();
  };
  targetButton.onpointerdown = (e) => {
    if (e.button > 0) return;
    e.preventDefault?.();
    audio.unlock();
    if (beginTargetPress('pointer', e.pointerId)) targetButton.setPointerCapture?.(e.pointerId);
  };
  targetButton.onpointerup = (e) => {
    if (e.button > 0) return;
    if (targetPress?.source === 'pointer' && targetPress.pointerId === e.pointerId)
      ignorePointerClickUntil = Date.now() + 400;
    releaseTargetPress('pointer', e.pointerId);
  };
  targetButton.onpointercancel = targetButton.onlostpointercapture = (e) => {
    if (targetPress?.source === 'pointer' && targetPress.pointerId === e.pointerId)
      cancelTargetPress();
  };
  const skillNames = [
      'Basic attack',
      'Second attack',
      'Self-Heal',
      'Defense or mobility',
      'Area attack',
      'Frequent special',
      'Advanced special',
      'Final special',
    ],
    icons = ['ATK', 'HIT', 'HEAL', 'GUARD', 'AREA', 'CAST', 'BURST', 'FINAL'],
    skillKeys = () => Array.from({ length: 8 }, (_, i) => input.key('skill' + (i + 1))),
    chargeableSlots = new Set([1, 2, 3, 4, 5, 6, 7, 8]);
  const canChargeSlot = (slot) => chargeableSlots.has(slot);
  // Ranger Skill 4 charges a companion rally: no enemy aim/lock required.
  const chargeNeedsTarget = (slot, charged = true) =>
    (slot === 5 && ['mage','ranger'].includes(game.hero.class) && !charged) ||
    game.hero.class === 'rogue' || [1, 2, 6, 7].includes(slot) ||
    (slot === 8 && game.hero.class !== 'paladin' && (charged || !['mage','ranger'].includes(game.hero.class))) ||
    (slot === 4 && game.hero.class !== 'ranger');
  const skillLabel = (slot, heroClass = game.hero.class) => {
    const labels = {
      paladin: {
        1: 'Radiant Strike / Radiant Cross',
        2: 'Sundering Strike',
        3: 'Shield Stance',
        4: 'Judgment',
        5: 'Holy Area',
        6: 'Vanguard Rush',
        7: 'Holy Assault',
        8: 'Sanctuary Oath / Last Bastion',
      },
      mage: {
        1: 'Arcane Beam / Wide Arcane Beam',
        2: 'Frost Bolt',
        3: 'Spell Interrupt',
        4: 'Arcane Fracture',
        5: 'Implosion / Force Wave',
        6: 'Earth Surge',
        7: game.activeWaterball?.() ? 'Razor Current / Abyssal Torrent' : 'Arcane Chain / Chainstorm',
        8: 'Waterball / Arcane Cataclysm',
      },
      ranger: {
        1: 'Silver Thread / Hawk Interception',
        2: 'Shadow Pin',
        3: 'Party Heal',
        4: 'Shadow Step',
        5: '',
        6: 'Repelling Shot / Vaulting Shot',
        7: 'Armorbreaker',
        8: 'The Last Lesson / Countermand',
      },
      rogue: {
        1: 'Ding and Sting / Raise a Racket',
        2: "Lead Feet / Can't Dance",
        3: 'Beat Breaker / Shut the Band Up',
        4: 'Sour Note / Rotten Chorus',
        5: 'Sticky Shuffle / Briar Boogie',
        6: 'Stolen Beat / Time Out',
        7: 'Wrong Foot / Panic Party',
        8: 'Bad Bell Day / Last Laugh',
      },
    };
    return tr(labels[heroClass]?.[slot] || skillNames[slot - 1]);
  };
  function chargeSeconds() {
    const pending = game?.partyChargeState(game.hero);
    return pending && charge && pending.slot === charge.slot
      ? pending.readyAt - pending.started
      : game?.skillPreparationTime(charge?.slot) ?? PrototypeRules.chargedSkills.holdSeconds;
  }
  function chargeTapSeconds() {
    return PrototypeRules.chargedSkills?.tapSeconds || 0.2;
  }
  // Queue lifetime belongs to this session and advances only during simulation.
  function clearHeroQueue() {
    queuedCharges.clear();
    if (charge?.autoRelease) cancelCharge(false);
    queueIdleSince = null;
    nextCombatCheck = 0;
  }
  function appendHeroRequest(request) {
    if (!queuedCharges.size) {
      queueIdleSince = null;
      nextCombatCheck = 0;
    }
    return queuedCharges.append(request);
  }
  function queueExpired() {
    const now = game.s.time;
    if (now < nextCombatCheck && (queueIdleSince === null || now - queueIdleSince < 6)) return false;
    nextCombatCheck = now + 0.1;
    if (game.manaCombatActive()) queueIdleSince = null;
    else queueIdleSince ??= now;
    return queueIdleSince !== null && now - queueIdleSince >= 6 - 1e-9;
  }
  function heroCannotAct(request = null) {
    const h = game.hero;
    return h.deathRollHeld || h.keeperHeld || game.tacticalScatterState(h) ||
      game.mageSilenceActive(h) || (request && game.concussionActive(h) && !game.skillReady(request.slot, request.charged));
  }
  function needsWarning(request) {
    return request.slot === 3 && !request.charged && game.hero.class === 'mage';
  }
  // Keep the same id and queue position. A failed acquisition never stores
  // prepared damage or a boss encounter receipt for a subsequent fight.
  function waitForTarget(request) {
    const notify = !request.waitingForTarget;
    if (request === charge) {
      game.clearPartyCharge(game.hero);
      charge = null;
    }
    if (!request.queued) {
      request.queued = request.autoRelease = true;
      request.travelRevision = travelRevision;
      request.incidentalAim = !game.selectedHeroTarget();
      if (!appendHeroRequest(request)) {
        status(language === 'es' ? 'Cola llena (16). Entrada rechazada.' : 'Queue full (16). Input rejected.');
        return false;
      }
    }
    request.source = 'queued';
    request.input = request.pointerId = request.started = null;
    request.committed = request.avBuildup = request.avRise = request.avReady = false;
    request.waitingForTarget = true;
    request.retryAt = game.s.time + 0.125;
    delete request.encountersAtStart;
    if (notify) chargeFailureStatus(request.slot, request.charged);
    return true;
  }
  function manualTap(request) {
    if (!activePlay()) return false;
    const slot = request.slot;
    if (npeManualCast(slot)) return true;
    request.charged = false;
    request.targetId = game.selectedHeroTarget()?.id ?? null;
    if (!game.inTownProtection() && !heroCannotAct() && game.skillReady(slot, false) &&
        (needsWarning(request) || (chargeNeedsTarget(slot, false) &&
          !chargeTarget(slot, request.targetId, false))))
      return waitForTarget(request);
    chargeFailureStatus(slot, false);
    return false;
  }
  function waitingForRetry(request) {
    return request.retryAt > game.s.time + 1e-9;
  }
  function queueInputRule() {
    return PrototypeRules.chargedSkills.queueInput;
  }
  function syncQueuedInput(request) {
    if (
      request.input &&
      game.partyChargeNow() - request.input.pressedAt + 1e-9 >= queueInputRule().holdSeconds
    )
      request.charged = true;
  }
  function creditQueuedLesson(request) {
    // The queue also routes ready alternative forms. Only credit a real wait.
    if (request.charged ? request.waitedCharged : request.waitedNormal) markNpe('queued');
  }
  function queuedInputReady(request) {
    syncQueuedInput(request);
    return request.charged || !request.input;
  }
  function queuedSkillLabel(request) {
    const form =
      language === 'es'
        ? request.charged
          ? 'CARGADA'
          : 'NORMAL'
        : request.charged
          ? 'CHARGED'
          : 'NORMAL';
    return form + ' ' + (language === 'es' ? 'COLA' : 'QUEUED');
  }
  function beginQueuedInput(request, source, pointerId) {
    if (request.input) return;
    request.input = { source, pointerId, pressedAt: game.partyChargeNow() };
  }
  function finishQueuedInput(slot, source, pointerId = null) {
    const request = queuedCharges.contact(slot, source, pointerId),
      contact = request?.input;
    if (!contact || contact.source !== source || contact.pointerId !== pointerId) return false;
    const held = game.partyChargeNow() - contact.pressedAt;
    syncQueuedInput(request);
    request.input = null;
    // Match manual input's deliberate no-action gap, rather than upgrading
    // an ambiguous release into an accidental normal cast.
    if (!request.charged && held + 1e-9 >= chargeTapSeconds()) {
      if (charge === request) cancelCharge(false);
      else queuedCharges.remove(request);
      status(language === 'es' ? 'Entrada cancelada.' : 'Input cancelled.');
    } else if (
      !request.charged &&
      slot === 3 &&
      game.hero.class === 'paladin' &&
      game.hero.shieldStance > 0
    ) {
      // Lowering an active stance is an immediate exception, not a queue jump
      // for an attack. Leave every older Shield Bash request untouched.
      if (charge === request) cancelCharge(false);
      else queuedCharges.remove(request);
      game.cast(3, undefined, false);
    } else {
      creditQueuedLesson(request);
    }
    updateHUD();
    return true;
  }
  function cancelQueuedInput(slot, source, pointerId) {
    const request = queuedCharges.contact(slot, source, pointerId),
      contact = request?.input;
    if (!contact || contact.source !== source || contact.pointerId !== pointerId) return;
    if (charge === request) cancelCharge();
    else queuedCharges.remove(request);
    updateHUD();
  }
  function chargedManaPercent(slot) {
    return Math.round((PrototypeRules.chargedSkills?.manaFractions?.[slot] || 0) * 100);
  }
  function cooldownText(seconds) {
    return (Math.ceil(Math.max(0, seconds) * 10) / 10).toFixed(1);
  }
  // A fresh selection overrides stored queue aims. Do not restart a
  // running preparation or alter its existing retargeting semantics.
  function focusQueuedTargets(id) {
    if (charge && chargeNeedsTarget(charge.slot, charge.charged)) {
      charge.targetId = id;
      charge.autoAim = false;
    }
    for (const request of queuedCharges.values()) {
      if (request.started === null && chargeNeedsTarget(request.slot, request.charged)) {
        request.targetId = id;
        request.incidentalAim = false;
      }
    }
  }
  function nextTouchAssist() {
    if (!queuedCharges.size || charge?.started != null) return null;
    let next = null, soonest = Infinity;
    // Match selectQueuedCharge: only the first request per slot competes.
    for (const r of queuedCharges.heads()) {
      if (r.input && !r.charged) continue;
      const wait = Math.max(game.skillFormWait(r.slot, r.charged),
        r.charged ? game.partyChargeRecovery(game.hero) : 0);
      if (wait < soonest) { next = r; soonest = wait; }
    }
    if (!next) return null;
    const kind = game.controlAim(next.slot, next.charged);
    return kind ? { kind, range: game.heroSkillRange(next.slot, next.charged) } : null;
  }
  function chargeTarget(slot, targetId = null, charged = true, acquire = false) {
    if (!chargeNeedsTarget(slot, charged)) return null;
    // Cross prioritizes a deliberate selection, otherwise acquires a nearby
    // visible foe. The engine can approach before spending the charged clock.
    if (charged && slot === 1 && game.hero.class === 'paladin')
      return game.radiantCrossAim();
    const range = game.heroSkillRange(slot, charged),
      valid = game.zone().enemies.filter(
        (e) =>
          e.hp > 0 &&
          !e.neutral &&
          !game.attackResetProtected(e) &&
          // Respect the targeting system's own acquisition rules; a
          // charged release must not impose a second arbitrary distance cap.
          game.tacticalDirectTargetable(e, game.canControlDying(slot, charged)),
      ),
      inRange = valid.filter(
        (e) => Math.hypot(e.x - game.hero.x, e.y - game.hero.y) <= range &&
          ((charged ? slot === 2 : slot === 5 || slot === 7) && game.hero.class === 'ranger'
            ? !e.returning && game.rangedLine(game.hero, e)
            : (charged && (slot === 1 || slot === 8) && game.hero.class === 'ranger') || game.line(game.hero, e)),
      );
    // A chosen target remains charged even outside attack range. The hero
    // approaches only after release; charge preparation never moves him.
    // Keep the original charge aim while valid. Resolve a replacement if
    // that enemy dies, disappears, or becomes unreachable before release.
    const original =
      targetId !== null && targetId !== undefined ? valid.find((e) => e.id === targetId) : null;
    if (original) return original;
    const selected = game.selectedHeroTarget();
    const selectedInRange = selected && valid.find((e) => e.id === selected.id);
    if (selectedInRange) return selectedInRange;
    // Respect deliberate boss locks: a live locked boss that is out of
    // reach must not redirect the attack into a nearby summon.
    if (selected && game.manualHeroTargetLocked) return null;
    // HUD readiness checks must never score targets.
    if (acquire) {
      const assisted = game.chooseControlTarget(game.controlAim(slot, charged), inRange);
      if (assisted) return assisted;
    }
    const preferred = inRange.find((e) => e.id === game.s.heroTarget);
    return (
      preferred ||
      inRange.sort(
        (a, b) =>
          Math.hypot(a.x - game.hero.x, a.y - game.hero.y) -
          Math.hypot(b.x - game.hero.x, b.y - game.hero.y),
      )[0] ||
      null
    );
  }
  // Preview nearby visible hostiles even if they are not yet in range or
  // behind cover. Only chargeTarget() can authorize the actual release.
  function chargedPreviewTarget() {
    const selected = game.selectedHeroTarget();
    if (selected) return selected;
    const candidates = game
      .zone()
      .enemies.filter(
        (e) =>
          e.hp > 0 &&
          !e.neutral &&
          !game.attackResetProtected(e) &&
          Math.hypot(e.x - game.hero.x, e.y - game.hero.y) <= 680 &&
          visibleHostile(e),
      );
    return (
      candidates.find((e) => e.id === game.s.heroTarget) ||
      candidates.sort(
        (a, b) =>
          Math.hypot(a.x - game.hero.x, a.y - game.hero.y) -
          Math.hypot(b.x - game.hero.x, b.y - game.hero.y),
      )[0] ||
      null
    );
  }
  function chargeHealNeeded() {
    return game.partyHealTargets().length > 0;
  }
  function chargeRallyAvailable() {
    if (game.hero.class !== 'ranger') return false;
    const rank = game.skillFormRank(4, true) || 1,
      radius = game.companionRallySpec(rank).radius;
    return game
      .activeLivingParty()
      .some(
        (u) =>
          Math.hypot(u.x - game.hero.x, u.y - game.hero.y) <= radius && game.line(game.hero, u),
      );
  }
  // Active wall time is shared with companion casts. It is independent of the
  // movement/AI dt cap, freezes in menus/background/pause, and never enters saves.
  function syncPartyChargeClock() {
    if (!game) return;
    if (chargeClockGame !== game) {
      chargeClockGame?.partyChargeNow();
      chargeClockGame?.clearPartyCharges();
      const owner = game;
      let value = owner.partyChargeNow(),
        stamp = performance.now(),
        running = activePlay();
      owner.setPartyChargeClock(() => {
        const next = performance.now(),
          active = game === owner && activePlay();
        if (running && active) value += Math.max(0, next - stamp) / 1000;
        stamp = next;
        running = active;
        return value;
      });
      chargeClockGame = owner;
    }
    game.partyChargeNow();
  }
  function startChargeClock() {
    if (!charge || charge.started !== null) return false;
    syncPartyChargeClock();
    if (!game.skillReady(charge.slot, true)) return false;
    if (!game.beginPartyCharge(game.hero, charge.slot)) return false;
    charge.started = game.partyChargeState(game.hero).started;
    // Record which protected encounters were active at the instant charging began.
    charge.encountersAtStart = game.chargedEncounterSnapshot();
    if (chargeNeedsTarget(charge.slot)) {
      const lesson = !charge.queued && npeFirstTarget(charge.slot);
      // A short tap also starts this clock. Do not score its charged
      // alternative until a charged release is actually requested.
      charge.autoAim = !!game.controlAim(charge.slot, true) && !lesson &&
        (charge.targetId == null || charge.incidentalAim) && !game.selectedHeroTarget();
      charge.targetId = (charge.queued
        ? chargeTarget(charge.slot, charge.targetId)
        : lesson || chargedPreviewTarget())?.id ?? null;
    }
    return true;
  }
  function syncChargeReady() {
    syncPartyChargeClock();
    if (!charge) return false;
    if (
      charge.unit !== game.hero ||
      charge.zone !== game.zoneId ||
      charge.deaths !== game.s.statistics.deaths ||
      game.hero.hp <= 0 ||
      (charge.started !== null && !game.partyChargeState(game.hero))
    ) {
      cancelCharge();
      return false;
    }
    if (charge.started !== null || !activePlay()) return false;
    if (charge.autoRelease && (heroCannotAct(charge) || waitingForRetry(charge))) return false;
    if (charge.autoRelease && game.hero.order?.type === 'skill-approach') return false;
    if (charge.autoRelease && (!queuedInputReady(charge) || !charge.charged)) return false;
    if (charge.autoRelease && game.skillReady(charge.slot, true) &&
        chargeNeedsTarget(charge.slot, true) && !queuedTargetAllowed(charge, chargeTarget(charge.slot, charge.targetId))) {
      waitForTarget(charge);
      return false;
    }
    if (
      game.skillReady(charge.slot, true) &&
      game.partyChargeRecovery(game.hero) <= 0
    )
      return startChargeClock();
    return false;
  }
  function queuedChargePresentation() {
    return [...queuedCharges.values()].map((request, index) => {
      syncQueuedInput(request);
      return {
        id: request.id,
        order: index + 1,
        slot: request.slot,
        charged: request.charged,
        ready:
          queuedInputReady(request) &&
          queuedCharges.get(request.slot) === request &&
          game.skillReady(request.slot, request.charged),
        charging: charge === request && request.started !== null,
        color: request.charged ? '#f6d77a' : '#9dc6dd',
      };
    });
  }
  // Preparation starts on contact. Only show it once the player selects Charged.
  // Queued holds already met the threshold before their preparation began.
  function visibleChargePresentation() {
    const state = chargePresentation();
    if (!state || state.waiting) return null;
    if (charge.autoRelease || charge.explicitForm) return charge.charged ? state : null;
    return state.elapsed + 1e-9 >= queueInputRule().holdSeconds ? state : null;
  }
  function waitingForCountermandHawk(slot) {
    return slot === 8 && game.hero.class === 'ranger' && game.hawkAway();
  }
  function chargePresentation() {
    if (!charge) return null;
    syncChargeReady();
    if (!charge) return null;
    const rank = game.skillFormRank(charge.slot, true),
      cost = game.skillManaCost(charge.slot, rank, true),
      enoughMana = game.hero.mp >= cost,
      color =
        PrototypeHeroPresentation.profile({
          class: game.hero.class,
          slot: charge.slot,
          charged: true,
        })?.colors[0] || '#f6d77a';
    if (charge.started !== null && game.partyChargeState(game.hero)?.interrupted)
      return {
        slot: charge.slot,
        state: 'interrupted',
        elapsed: Math.max(0, game.partyChargeNow() - charge.started),
        progress: 0,
        ready: false,
        waiting: false,
        cooldown: 0,
        cost,
        enoughMana,
        targetId: charge.targetId ?? null,
        color,
      };
    if (charge.started === null)
      return {
        slot: charge.slot,
        charged: charge.charged,
        state: 'waiting',
        elapsed: 0,
        progress: 0,
        ready: false,
        waiting: true,
        cooldown: Math.max(
          game.skillFormWait(charge.slot, charge.charged),
          game.partyChargeRecovery(game.hero),
        ),
        cost,
        enoughMana,
        targetId: charge.targetId ?? null,
        color,
      };
    const elapsed = Math.max(0, game.partyChargeNow() - charge.started),
      progress = Math.min(1, (elapsed + 1e-9) / chargeSeconds());
    if (progress < 1 || waitingForCountermandHawk(charge.slot))
      return {
        slot: charge.slot,
        state: 'charging',
        elapsed,
        progress,
        ready: false,
        waiting: false,
        cooldown: 0,
        cost,
        enoughMana,
        targetId: charge.targetId ?? null,
        color,
      };
    if (!enoughMana)
      return {
        slot: charge.slot,
        state: 'need-mp',
        elapsed,
        progress,
        ready: false,
        waiting: false,
        cooldown: 0,
        cost,
        enoughMana: false,
        targetId: charge.targetId ?? null,
        color,
      };
    const cross = charge.slot === 1 && game.hero.class === 'paladin',
      readyTarget = chargeNeedsTarget(charge.slot) ? chargeTarget(charge.slot, charge.targetId) : null;
    if (cross) charge.targetId = readyTarget?.id ?? null;
    if (chargeNeedsTarget(charge.slot) && !readyTarget)
      return {
        slot: charge.slot,
        state: 'no-target',
        elapsed,
        progress,
        ready: false,
        waiting: false,
        cooldown: 0,
        cost,
        enoughMana: true,
        targetId: charge.targetId ?? null,
        color,
      };
    if (charge.slot === 4 && game.hero.class === 'ranger' && !chargeRallyAvailable())
      return {
        slot: charge.slot,
        state: 'no-allies',
        elapsed,
        progress,
        ready: false,
        waiting: false,
        cooldown: 0,
        cost,
        enoughMana: true,
        targetId: null,
        color,
      };
    if (charge.slot === 3 && game.hero.class === 'ranger' && !chargeHealNeeded())
      return {
        slot: charge.slot,
        state: 'no-heal',
        elapsed,
        progress,
        ready: false,
        waiting: false,
        cooldown: 0,
        cost,
        enoughMana: true,
        targetId: null,
        color,
      };
    return {
      slot: charge.slot,
      state: 'ready',
      elapsed,
      progress,
      ready: true,
      waiting: false,
      cooldown: 0,
      cost,
      enoughMana: true,
      targetId: charge.targetId ?? null,
      color,
    };
  }
  function beginCharge(slot, source, pointerId = null) {
    syncTownEntry();
    const rank = game.skillFormRank(slot, true);
    if (!canChargeSlot(slot) || !activePlay() || !rank || game.peace) return false;
    syncPartyChargeClock();
    // A new contact always creates a new intent, even for the same form.
    if (
      queuedCharges.contact(slot, source, pointerId) ||
      (charge?.source === source && charge.slot === slot && charge.pointerId === pointerId)
    )
      return false;
    const queued =
      queuedCharges.has(slot) ||
      charge?.slot === slot ||
      charge?.committed ||
      !game.skillReady(slot, false) ||
      !game.skillReady(slot, true) ||
      game.partyChargeRecovery(game.hero) > 0;
    if (queued && queuedCharges.size >= queuedCharges.capacity) {
      status(
        language === 'es'
          ? 'Cola llena (16). Entrada rechazada.'
          : 'Queue full (16). Input rejected.',
      );
      return false;
    }
    if (slot === 1 && npeFirstTarget(slot)) markNpe('manualInput');
    if (!queued && charge) cancelCharge(true, true);
    const request = {
      slot,
      source,
      pointerId,
      queued,
      autoRelease: queued,
      started: null,
      targetId: null,
      campaign: game,
      unit: game.hero,
      zone: game.zoneId,
      deaths: game.s.statistics.deaths,
      pressedAt: game.partyChargeNow(),
      charged: !queued,
      input: null,
    };
    if (queued) {
      const pending = queuedCharges.has(slot) || !!charge?.committed;
      request.waitedNormal = pending || !game.skillReady(slot, false);
      request.waitedCharged = pending || !game.skillReady(slot, true) ||
        game.partyChargeRecovery(game.hero) > 0;
      request.travelRevision = travelRevision;
      const manual = game.selectedHeroTarget();
      request.targetId = chargeTarget(slot, null, false)?.id ?? null;
      request.incidentalAim = !manual;
      request.source = 'queued';
      request.pointerId = null;
      beginQueuedInput(request, source, pointerId);
      appendHeroRequest(request);
      if (!charge) charge = request;
    } else {
      charge = request;
      startChargeClock();
    }
    updateHUD();
    return true;
  }
  // Buttons select the form explicitly. Keyboard input retains beginCharge/releaseCharge.
  // The confirmed tap has no added preparation threshold or parallel combat clock.
  function pressSkillBar(slot, charged) {
    syncTownEntry();
    if (!activePlay() || !game.skillFormRank(slot, charged) || game.peace) return false;
    syncPartyChargeClock();
    if (slot === 1 && npeFirstTarget(slot)) markNpe('manualInput');
    if (!charged && slot === 3 && game.hero.class === 'paladin' && game.hero.shieldStance > 0) {
      const cast = game.cast(slot, undefined, false);
      updateHUD();
      return cast;
    }
    const pending =
      queuedCharges.has(slot) || !!(charge && (!charge.autoRelease || charge.started !== null));
    const waiting =
      !game.skillReady(slot, charged) ||
      (charged && game.partyChargeRecovery(game.hero) > 0) ||
      heroCannotAct({ slot, charged });
    const queued = pending || waiting;
    const request = {
      slot,
      charged,
      source: 'phone',
      pointerId: null,
      input: null,
      explicitForm: true,
      queued,
      autoRelease: queued,
      started: null,
      targetId: null,
      campaign: game,
      unit: game.hero,
      zone: game.zoneId,
      deaths: game.s.statistics.deaths,
      pressedAt: game.partyChargeNow(),
      travelRevision,
      incidentalAim: !game.selectedHeroTarget(),
    };
    if (queued) {
      request.waitedNormal = !charged && (pending || waiting);
      request.waitedCharged = charged && (pending || waiting);
      request.targetId = chargeTarget(slot, null, charged)?.id ?? null;
      request.source = 'queued';
      if (!appendHeroRequest(request)) {
        status(
          language === 'es'
            ? 'Cola llena (16). Entrada rechazada.'
            : 'Queue full (16). Input rejected.',
        );
        return false;
      }
      creditQueuedLesson(request);
      if (!charge) charge = request;
    } else if (charged) {
      // A previously waiting queue head remains in the queue while this ready
      // action prepares, just as on desktop.
      if (charge?.autoRelease) cancelCharge(false, true);
      charge = request;
      charge.committed = true;
      startChargeClock();
    } else {
      const cast = manualTap(request);
      updateHUD();
      return cast;
    }
    updateHUD();
    return true;
  }
  function chargeFailureStatus(slot, charged) {
    const rank = game.skillFormRank(slot, charged),
      cost = game.skillManaCost(slot, rank, charged);
    if (!game.skillReady(slot, charged)) {
      status('Skill ' + slot + ' · ' + cooldownText(game.skillFormWait(slot, charged)) + 's.');
      return;
    }
    if (game.hero.mp < cost) {
      manaStatus('Need ' + cost + ' MP.');
      return;
    }
    if (slot === 5 && charged && game.hero.class === 'ranger') {
      status('No enemies in Arrow Rain range.');
      return;
    }
    if (chargeNeedsTarget(slot, charged)) {
      status('No target in range.');
      return;
    }
    if (slot === 4 && charged && game.hero.class === 'ranger' && !chargeRallyAvailable()) {
      status('No living companions in Rally range.');
      return;
    }
    if (slot === 3 && game.hero.class === 'ranger') status('No healing needed.');
    if (slot === 3 && game.hero.class === 'mage') status('No casting enemy to interrupt.');
  }
  function chargeStateStatus(cast) {
    if (cast.state === 'need-mp') {
      manaStatus('Need ' + cast.cost + ' MP.');
      return;
    }
    if (cast.state === 'no-target') {
      status('Target lost. Move closer.');
      return;
    }
    if (cast.state === 'no-heal') {
      status('No healing needed.');
    }
    if (cast.state === 'no-allies') {
      status('No living companions in Rally range.');
    }
  }
  function chargeFeedback(stage) {
    if (!charge || charge.started === null) return;
    const receipt = {
      type: 'heroCharge',
      actor: 'hero',
      class: game.hero.class,
      slot: charge.slot,
      charged: true,
      stage,
      x: game.hero.x,
      y: game.hero.y,
    };
    renderer.queue([receipt]);
    audio.effect(receipt);
  }
  function observeChargeFeedback() {
    if (!charge || charge.started === null) return;
    const state = visibleChargePresentation();
    if (!state || !charge || state.state === 'interrupted') return;
    // Quiet taps do not trigger charging sounds. The input thresholds stay authoritative.
    if (!charge.avBuildup && (charge.explicitForm || state.elapsed >= chargeTapSeconds())) {
      charge.avBuildup = true;
      chargeFeedback('build');
    }
    if (!charge.avRise && state.progress >= 0.7 && !state.ready) {
      charge.avRise = true;
      chargeFeedback('rise');
    }
    if (!charge.avReady && state.ready) {
      charge.avReady = true;
      chargeFeedback('ready');
    }
  }
  function releaseCharge(slot, source, automatic = false, pointerId = null) {
    syncTownEntry();
    if (!automatic && finishQueuedInput(slot, source, pointerId)) return true;
    if (!charge || charge.slot !== slot || charge.source !== source) return false;
    if (!automatic && source === 'pointer' && charge.pointerId !== pointerId) return false;
    syncChargeReady();
    if (!charge) return false;
    if (charge.autoRelease && !automatic) {
      // A completed input during cooldown is one retained request. Detach it
      // from pointer capture/key-up so natural contact release cannot discard it.
      charge.source = 'queued';
      charge.pointerId = null;
      updateHUD();
      return true;
    }
    if (charge.started === null) {
      const quickTap =
          !charge.queued && game.partyChargeNow() - charge.pressedAt + 1e-9 < chargeTapSeconds(),
        remaining = Math.max(
          game.skillFormWait(slot, true),
          game.partyChargeRecovery(game.hero),
        );
      const request = charge;
      cancelCharge();
      if (quickTap) {
        const cast = manualTap(request);
        updateHUD();
        return cast;
      }
      status('Skill ' + slot + ' · ' + cooldownText(remaining) + 's.');
      updateHUD();
      return false;
    }
    const held = game.partyChargeNow() - charge.started,
      interrupted = !!game.partyChargeState(game.hero)?.interrupted,
      wasQueued = charge.queued,
      targetId = charge.targetId,
      encountersAtStart = charge.encountersAtStart;
    if ((!game.skillReady(slot, true) && game.concussionActive(game.hero) || waitingForCountermandHawk(slot)) && !interrupted && held + 1e-9 >= chargeSeconds()) {
      if (!automatic) { charge.committed = true; charge.source = 'committed'; charge.pointerId = null; updateHUD(); }
      return !automatic;
    }
    if (held + 1e-9 < chargeSeconds()) {
      // A deliberate short hold selects Charged without shortening preparation.
      // Detach from the released contact; keep its original clock, aim,
      // encounter receipt and interruption state until completion.
      if (!automatic && !wasQueued && held + 1e-9 >= queueInputRule().holdSeconds) {
        if (interrupted) {
          cancelCharge();
          status('Charged skill interrupted by damage.');
          updateHUD();
          return false;
        }
        charge.committed = true;
        charge.source = 'committed';
        charge.pointerId = null;
        updateHUD();
        return true;
      }
      const quickTap = !wasQueued && held + 1e-9 < chargeTapSeconds();
      const request = charge;
      cancelCharge();
      if (!quickTap) {
        updateHUD();
        return false;
      }
      const cast = manualTap(request);
      updateHUD();
      return cast;
    }
    const state = chargePresentation();
    if (!interrupted && state?.state === 'no-target' && !game.inTownProtection()) {
      const kept = waitForTarget(charge);
      updateHUD();
      return kept;
    }
    if (interrupted || !state?.ready) {
      cancelCharge();
      if (interrupted) status('Charged skill interrupted by damage.');
      else if (state) chargeStateStatus(state);
      updateHUD();
      return false;
    }
    // Resolve the aim after full preparation for both manual and queued releases.
    const releaseTarget = chargeNeedsTarget(slot)
      ? (charge.autoAim ? chargeTarget(slot, null, true, true) : null) || chargeTarget(slot, targetId)
      : null;
    if (wasQueued) {
      // Check the actual release choice, not the earlier preview. Never
      // authorize an automatic pursuit over a newer movement command.
      if (!queuedTargetAllowed(charge, releaseTarget)) {
        waitForTarget(charge);
        return;
      }
      creditQueuedLesson(charge);
    }
    const failedRelease = {
      type: 'heroCharge',
      actor: 'hero',
      class: game.hero.class,
      slot,
      charged: true,
      stage: 'cancel',
      x: game.hero.x,
      y: game.hero.y,
    };
    cancelCharge(false);
    const cast =
      activePlay() &&
      game.cast(
        slot,
        chargeNeedsTarget(slot) ? releaseTarget?.id : undefined,
        true,
        encountersAtStart,
        false,
        wasQueued || !!npeFirstTarget(slot),
      );
    if (!cast && activePlay()) {
      renderer.queue([failedRelease]);
      audio.effect(failedRelease);
      chargeFailureStatus(slot, true);
    }
    updateHUD();
    return cast;
  }
  function selectQueuedCharge() {
    if (!queuedCharges.size) return;
    let invalidated = false;
    for (const request of queuedCharges.values())
      if (
        request.campaign !== game ||
        request.unit !== game.hero ||
        request.zone !== game.zoneId ||
        request.deaths !== game.s.statistics.deaths ||
        game.hero.hp <= 0 ||
        game.peace ||
        !game.skillFormRank(request.slot, request.charged)
      ) {
        queuedCharges.remove(request);
        invalidated = true;
      }
    if (invalidated)
      status(language === 'es' ? 'Cola de habilidades cancelada.' : 'Skill queue cancelled.');
    if (charge?.autoRelease && !queuedCharges.contains(charge)) cancelCharge(false);
    if (!queuedCharges.size) return;
    if (queueExpired()) {
      clearHeroQueue();
      return;
    }
    if (heroCannotAct()) return;
    // A manual cast or a running charge keeps its normal preparation. Other
    // skills retain independent requests and wait for their own cooldown.
    if (charge && (!charge.autoRelease || charge.started !== null)) return;
    const ready = queuedCharges
      .heads()
      .find(
        (request) =>
          !waitingForRetry(request) && queuedInputReady(request) &&
          game.skillReady(request.slot, request.charged) &&
          (!request.charged || game.partyChargeRecovery(game.hero) <= 0),
      );
    if (ready) charge = ready;
    else if (!charge) charge = queuedCharges.values().next().value || null;
  }
  function queuedTargetAllowed(request, target) {
    if (!chargeNeedsTarget(request.slot, request.charged)) return true;
    if (!target || target.returning) return false;
    const cross = request.charged && request.slot === 1 && game.hero.class === 'paladin';
    const range = game.heroSkillRange(request.slot, request.charged);
    if (cross ? game.radiantCrossCanHit(target) :
        Math.hypot(target.x - game.hero.x, target.y - game.hero.y) <= range &&
        ((request.charged && (request.slot === 1 || request.slot === 8) && game.hero.class === 'ranger') ||
          game.line(game.hero, target))) return true;
    // A later movement command overrides a stored approach, including a
    // retreat that ended while this request was still cooling down.
    return request.travelRevision === travelRevision &&
      !keys.up && !keys.down && !keys.left && !keys.right && !joy.x && !joy.y &&
      game.hero.order?.tapNPC == null &&
      (target.id === request.targetId || target.id === game.selectedHeroTarget()?.id);
  }
  function releaseCommittedCharge() {
    if (!charge?.committed || !activePlay() || heroCannotAct(charge)) return;
    const state = chargePresentation();
    if (!charge || !state || state.state === 'waiting' || state.state === 'charging') return;
    releaseCharge(charge.slot, charge.source, true);
  }
  function releaseQueuedCharge() {
    if (!charge?.autoRelease || !activePlay() || waitingForRetry(charge) ||
        heroCannotAct(charge) || game.hero.order?.type === 'skill-approach') return;
    syncQueuedInput(charge);
    if (!charge.charged) {
      if (!queuedInputReady(charge) || !game.skillReady(charge.slot, false)) return;
      creditQueuedLesson(charge);
      const slot = charge.slot;
      const autoAim = charge.incidentalAim && game.controlAim(slot, false);
      const target = chargeTarget(slot, autoAim ? null : charge.targetId, false, true);
      if (!queuedTargetAllowed(charge, target)) {
        waitForTarget(charge);
        return;
      }
      const cast = game.cast(slot, target?.id, false, null, false, true);
      if (!cast && needsWarning(charge)) {
        waitForTarget(charge);
        return;
      }
      cancelCharge(false);
      if (!cast) chargeFailureStatus(slot, false);
      updateHUD();
      return;
    }
    if (!game.skillReady(charge.slot, true)) return;
    const state = chargePresentation();
    if (!charge || !state || state.state === 'waiting' || state.state === 'charging') return;
    releaseCharge(charge.slot, charge.source, true);
  }
  function cancelCharge(feedback = true, preserveQueued = false) {
    if (!charge) return;
    if (
      feedback &&
      charge.campaign === game &&
      charge.unit === game.hero &&
      charge.started !== null &&
      !charge.campaign.partyChargeState(charge.unit)?.interrupted &&
      charge.campaign.partyChargeNow() - charge.started >= chargeTapSeconds()
    )
      chargeFeedback('cancel');
    charge.campaign.clearPartyCharge(charge.unit);
    if (charge.autoRelease) {
      if (preserveQueued) {
        charge.started = null;
        charge.avBuildup = charge.avRise = charge.avReady = false;
        delete charge.encountersAtStart;
      } else queuedCharges.remove(charge);
    }
    charge = null;
    if (started) updateHUD();
  }
  // A button contact is an uncommitted gesture until release. The wall clock
  // only distinguishes inspection from tap; native preparation and queues
  // still run on the existing active-play clock after a confirmed tap.
  const skillBarInspectMs = 1000;
  function skillBarContactValid(contact) {
    const { button, slot, owner, unit, zone, deaths, visit } = contact;
    return activePlay() &&
      game === owner && game.hero === unit && game.zoneId === zone &&
      game.noticeVisit === visit && game.s.statistics.deaths === deaths &&
      game.hero.hp > 0 && !!game.skillFormRank(slot, contact.charged) &&
      button.isConnected !== false &&
      !button.classList.contains('hud-concealed') &&
      !button.classList.contains('npe-charm-concealed');
  }
  function dismissSkillBarDescription() {
    clearTimeout(hoverTimer);
    clearTimeout(skillBarDismissTimer);
    skillBarDismissTimer = null;
    skillBarInspection?.button.classList.remove('skill-inspected');
    skillBarInspection = null;
    if (skillBarPanel) skillBarPanel.root.hidden = true;
  }
  function cancelSkillBarContact(contact) {
    clearTimeout(contact.timer);
    skillBarContacts.delete(contact.pointerId);
    if (skillBarInspection === contact) dismissSkillBarDescription();
  }
  function clearSkillBarContacts() {
    for (const contact of skillBarContacts.values()) cancelSkillBarContact(contact);
    dismissSkillBarDescription();
  }
  // Short combat reminders keyed by the active form, including Waterball.
  // The Journal owns rank calculations, full effects and upgrade previews.
  const skillBarPractical = {
    "Radiant Strike": ["Fire a holy shot at one enemy. A hit can cause Concussion.", "Dispara a un enemigo. El impacto puede causarle Conmoción."],
    "Radiant Cross": ["Close in and strike twice in a cross. A block stops just one arm of one pulse.", "Acércate y golpea dos veces en cruz. Un bloqueo solo detiene un brazo de un pulso."],
    "Sundering Strike": ["Inflict Weaken on one enemy. It deals less damage and heals for less.", "Causa Debilitamiento a un enemigo. Hará menos daño y curará menos."],
    "Holy Cleave": ["Cut through the enemies in front of you and inflict Weaken.", "Golpea a los enemigos que tienes delante y causa Debilitamiento."],
    "Shield Stance": ["Take less damage and shorten new Slow and Dizzy effects. You deal 40% less damage. Lower your shield to use Skill 1 or Shield Bash.", "Recibes menos daño y los nuevos efectos de Lentitud y Mareo duran menos. Haces un 40 % menos de daño. Baja el escudo para usar la habilidad 1 o el golpe de escudo."],
    "Shield Bash": ["Knock back the enemies in front of you. Lower your shield first if it’s raised.", "Empuja a los enemigos que tienes delante. Si tienes el escudo en alto, bájalo primero."],
    "Judgment": ["Hit one enemy with a holy shot. Taunt draws its attention to you.", "Dispara a un enemigo. Si aciertas, la Provocación atrae su atención hacia ti."],
    "Grand Judgment": ["Damage your target and nearby enemies. Taunt draws their attention to you.", "Daña al objetivo y a los enemigos cercanos. La Provocación atrae su atención hacia ti."],
    "Holy Area": ["Hit the six closest enemies within 350 units.", "Golpea a los seis enemigos más cercanos en un radio de 350."],
    "Consecrated Wave": ["Hit up to eight enemies around you and inflict Weaken.", "Golpea hasta a ocho enemigos a tu alrededor y causa Debilitamiento."],
    "Vanguard Rush": ["Rush up to an enemy and strike.", "Lánzate contra un enemigo y golpéalo."],
    "Vanguard Impact": ["Rush in and knock enemies away from where you land.", "Lánzate contra el objetivo y empuja a los enemigos que haya a tu alrededor al llegar."],
    "Holy Assault": ["Hit up to six enemies within 500 units. Hits harder and reaches farther than Holy Area.", "Golpea hasta a seis enemigos en un radio de 500. Haces más daño y llegas más lejos que con Área sagrada."],
    "Oath Strike": ["Hit up to eight enemies around you and knock them back.", "Golpea hasta a ocho enemigos a tu alrededor y empújalos."],
    "Sanctuary Oath": ["Damage nearby enemies and heal your party over 3 s. Ward helps resist Slow, Dizzy, knockback and Concussion.", "Daña a los enemigos cercanos y cura al grupo durante 3 s. La Barrera ayuda a resistir Lentitud, Mareo, empujones y Conmoción."],
    "Last Bastion": ["Blast nearby enemies, grant a Ward and heal the party over 5 s. Shorten active Slow, Dizzy and Concussion.", "Daña a los enemigos cercanos, otorga una Barrera y cura al grupo durante 5 s. Acorta la Lentitud, el Mareo y la Conmoción en curso."],
    "Arcane Beam": ["Fire a narrow beam in a straight line.", "Dispara un rayo estrecho en línea recta."],
    "Wide Arcane Beam": ["Hit enemies in a wide line. A block stops the beam.", "Golpea a los enemigos en una franja ancha. Un bloqueo detiene el rayo."],
    "Frost Bolt": ["Hit one enemy with Slow. It moves more slowly and deals less damage.", "Causa Lentitud a un enemigo. Se moverá más despacio y hará menos daño."],
    "Frost Burst": ["Hit your target and nearby enemies with Slow. They move more slowly and deal less damage.", "Causa Lentitud al objetivo y a los enemigos cercanos. Se moverán más despacio y harán menos daño."],
    "Spell Interrupt": ["Hit an enemy before it finishes preparing a special skill. A boss or captain also loses access to that skill briefly.", "Golpea al enemigo antes de que termine de preparar su habilidad. Si es jefe o capitán, tardará un poco en poder volver a usarla."],
    "Silence Field": ["Silence enemies inside the field. You and your allies are also silenced for the first 0.75 s. Basic attacks still work.", "Causa Silencio a los enemigos dentro del campo. También te afecta a ti y a tus aliados durante los primeros 0,75 s. Los ataques básicos siguen funcionando."],
    "Arcane Fracture": ["Hit one enemy with Vulnerability so the whole party deals more damage. Stacks with Rupture and Cataclysm.", "Causa Vulnerabilidad a un enemigo para que todo el grupo le haga más daño. Se suma a la de Ruptura y Cataclismo."],
    "Arcane Rupture": ["Inflict Vulnerability on a group so everyone hits harder. Stacks with Fracture and Cataclysm.", "Causa Vulnerabilidad a varios enemigos para que todos les hagan más daño. Se suma a la de Fractura y Cataclismo."],
    "Implosion": ["Damage enemies around your target and pull them together. Can cause Concussion.", "Daña a los enemigos cercanos al objetivo y júntalos. Puede causar Conmoción."],
    "Force Wave": ["Damage nearby enemies and push them away from you. Can cause Concussion.", "Daña a los enemigos cercanos y aléjalos de ti. Puede causar Conmoción."],
    "Earth Surge": ["Rush in, hit your target and the enemies behind it, interrupt their skills and inflict Weaken. The first hit grants Haste.", "Lánzate contra el objetivo y golpea también a los que tiene detrás. Interrumpe sus habilidades y causa Debilitamiento. El primer golpe te da Celeridad."],
    "Arcane Compression": ["Strike at close range. Wither drains a share of the enemy’s maximum HP and reduces the healing it receives.", "Golpea de cerca. El Marchitamiento le quita al enemigo un porcentaje de su vida máxima y reduce la curación que recibe."],
    "Arcane Chain": ["Hit up to three enemies. Each jump seeks the nearest new target. A blocker takes the remaining hits.", "Golpea hasta a tres enemigos. Cada salto busca al más cercano que aún no hayas golpeado. Quien bloquee recibirá los impactos restantes."],
    "Arcane Chainstorm": ["Hit up to five enemies. The chain hits harder and jumps farther. A blocker takes the remaining hits.", "Golpea hasta a cinco enemigos. La cadena hace más daño y salta más lejos. Quien bloquee recibirá los impactos restantes."],
    "Razor Current": ["Hit up to three enemies with water jets that inflict Dizzy. A blocker takes the remaining hits.", "Golpea hasta a tres enemigos con chorros de agua que causan Mareo. Quien bloquee recibirá los impactos restantes."],
    "Abyssal Torrent": ["Hit up to five enemies with stronger water jets that inflict Dizzy. A blocker takes the remaining hits.", "Golpea hasta a cinco enemigos con chorros de agua más potentes que causan Mareo. Quien bloquee recibirá los impactos restantes."],
    "Waterball": ["Take less damage while moving and casting. Damage and Concussion won’t interrupt preparation. Your chains now inflict Dizzy.", "Muévete y usa habilidades mientras recibes menos daño. Ni el daño ni la Conmoción interrumpen la preparación. Tus cadenas ahora causan Mareo."],
    "Arcane Cataclysm": ["Blast a group and briefly inflict Vulnerability. Stacks with Fracture and Rupture.", "Daña a varios enemigos y causa Vulnerabilidad por un instante. Se suma a la de Fractura y Ruptura."],
    "Silver Thread": ["Bind enemies and move away to pull them. They lose leader auras and new heals from allies. The threads hurt when they snap.", "Ata a tus enemigos y aléjate para arrastrarlos. Pierden las auras de liderazgo y no reciben nuevas curas de aliados. El hilo hace daño al romperse."],
    "Hawk Interception": ["Send your hawk over obstacles. A manual hit or a strike against a healer inflicts Dizzy and Wither, halving healing received for as long as Dizzy lasts. It also intercepts retreats without applying either effect.", "Envía al halcón por encima de los obstáculos. Los ataques manuales y contra sanadores causan Mareo y Marchitamiento. El objetivo recibe la mitad de la curación mientras dure el Mareo. Al interceptar retiradas no aplica ninguno de los dos efectos."],
    "Shadow Pin": ["Pin an enemy in place. It can still fight and heal. Silver Thread can’t bind it. Recovery doubles against captains and bosses.", "Inmoviliza a un enemigo. Aún puede luchar y curar. No puedes atarlo con Hilo de plata. La recarga se duplica contra capitanes y jefes."],
    "Party Heal": ["Heal yourself and nearby wounded allies over 5 s, even through walls. Anyone already receiving treatment skips this heal. No lingering healing.", "Cúrate y cura a tus aliados cercanos durante 5 s, incluso a través de paredes. Quien ya esté en tratamiento no recibe esta cura. No deja curación posterior."],
    "Shadow Step": ["Leave a decoy and move 30% faster. A boss or captain you hit with a manual skill will see you. Automatic shots are safe.", "Deja un señuelo y muévete un 30 % más rápido. Si golpeas a un jefe o capitán con una habilidad manual, te verá. Los disparos automáticos no te delatan."],
    "Companion Rally": ["Send nearby allies after your target. They move and attack faster. Change targets to redirect them.", "Envía a tus aliados cercanos tras tu objetivo. Se mueven y atacan más rápido. Cambia de objetivo para dirigirlos a otro enemigo."],
    "Heartseeker": ["The less health the enemy has when the arrow hits, the harder it hits. Maximum damage at 20% health or less.", "Cuanta menos vida le quede al enemigo cuando le llegue la flecha, más daño harás. El máximo se alcanza con un 20 % de vida o menos."],
    "Arrow Rain": ["Rain arrows where you fired from, even over obstacles. Two arrows fall together. Each deals half the damage and can apply one stack of Slow. You can move away.", "Haz llover flechas donde estabas al disparar, incluso tras obstáculos. Las dos flechas caen juntas. Cada una inflige la mitad del daño y puede aplicar un nivel de Lentitud. Puedes alejarte."],
    "Repelling Shot": ["Knock one enemy back and inflict Concussion. You stay where you are.", "Haz retroceder a un enemigo y causa Conmoción. Tú te quedas donde estás."],
    "Vaulting Shot": ["Fire and leap back, pulling enemies on taut threads. All threads snap when you land. You can still take damage.", "Dispara y salta hacia atrás. Arrastras a los enemigos si el hilo está tenso. Al caer se rompen todos los hilos. Aún puedes recibir daño."],
    "Piercing Arrow": ["Shoot through enemies in a line, ignoring armor. Each hit deals 70% of the previous one. A wall or a block stops the arrow.", "Atraviesa a los enemigos en línea e ignora su armadura. Cada impacto después del primero hace el 70 % del daño anterior. Una pared o un bloqueo detiene la flecha."],
    "Armorbreaker": ["Reduce one enemy’s armor for the whole party, pets included. Another hit renews the effect without stacking it.", "Reduce la armadura de un enemigo para todo el grupo, incluidas las mascotas. Otro impacto renueva el efecto sin acumularlo."],
    "The Last Lesson": ["Allies follow up your basic shots and share Field Treatment healing. You and each nearby ally can survive one lethal hit at 1 HP and recover health.", "Tus aliados siguen tus disparos básicos y comparten la Cura de campaña. Tú y cada aliado cercano pueden sobrevivir una vez con 1 PV y recuperar vida."],
    "Countermand": ["Your hawk follows an enemy, reverses nearby leadership bonuses and strikes anyone starting a special skill. It can’t intercept retreats or heals until it returns.", "El halcón sigue a un enemigo, invierte las bonificaciones de liderazgo cercanas y golpea a quien inicie una habilidad. Hasta que vuelva no interceptará huidas ni curas."],
    "Ding and Sting": ["Damage enemies around you. You and nearby allies hit harder with basic attacks.", "Daña a los enemigos a tu alrededor. Tú y tus aliados cercanos hacen más daño con los ataques básicos."],
    "Raise a Racket": ["Hit enemies in a wider area. You and nearby allies get a bigger boost to basic attacks.", "Golpea en un área mayor. Tus ataques básicos y los de tus aliados cercanos hacen todavía más daño."],
    "Lead Feet": ["Inflict Slow on nearby enemies. You and nearby allies move faster and recover skills sooner.", "Causa Lentitud a los enemigos cercanos. Tú y tus aliados se mueven más rápido y recuperan antes sus habilidades."],
    "Can't Dance": ["Inflict Dizzy over a wider area. You and nearby allies move faster and recover skills sooner.", "Causa Mareo en un área mayor. Tú y tus aliados cercanos se mueven más rápido y recuperan antes sus habilidades."],
    "Beat Breaker": ["Interrupt enemies preparing a skill. Protect your own preparations and those of nearby allies.", "Interrumpe a los enemigos que estén preparando una habilidad. Protege tu preparación y la de tus aliados cercanos."],
    "Shut the Band Up": ["Interrupt enemies and inflict Silence on ordinary foes. Your party’s preparations stay protected longer.", "Interrumpe a los enemigos y causa Silencio a los comunes. Tu grupo queda protegido de interrupciones durante más tiempo."],
    "Sour Note": ["Wither drains enemies’ health and cuts the healing they receive. You and nearby allies regain health and receive more healing.", "El Marchitamiento quita vida a los enemigos y reduce la curación que reciben. Tú y tus aliados cercanos recuperan vida y reciben más curación."],
    "Rotten Chorus": ["Inflict a stronger Wither. Enemies lose health and receive less healing. You and nearby allies recover more health.", "Causa un Marchitamiento más fuerte. Los enemigos pierden vida y reciben menos curación. Tú y tus aliados cercanos recuperan más vida."],
    "Sticky Shuffle": ["The golden field follows you. It inflicts Slow on enemies and helps allies inside resist Slow and Dizzy.", "El campo dorado te sigue. Causa Lentitud a los enemigos y ayuda a los aliados que estén dentro a resistir la Lentitud y el Mareo."],
    "Briar Boogie": ["The violet field follows you, damages enemies and inflicts Dizzy. Inside it, your party takes less damage and resists Slow and Dizzy.", "El campo violeta te sigue, daña a los enemigos y causa Mareo. Dentro, tu grupo recibe menos daño y resiste la Lentitud y el Mareo."],
    "Stolen Beat": ["Delay enemy skills still on cooldown. You and nearby allies recover special skills sooner.", "Retrasa las habilidades enemigas que aún se estén recargando. Tú y tus aliados cercanos recuperan antes sus habilidades especiales."],
    "Time Out": ["Delay recovering enemy skills for longer. Ready skills are unaffected. Your party recovers special skills faster.", "Retrasa aún más las habilidades enemigas en recarga. Las que ya estén listas no se afectan. Tu grupo recupera antes sus habilidades especiales."],
    "Wrong Foot": ["Push enemies back and inflict Weaken, even on those you can’t move. You and nearby allies hit harder.", "Empuja a los enemigos y causa Debilitamiento incluso a los que no puedas mover. Tú y tus aliados cercanos hacen más daño."],
    "Panic Party": ["Push enemies back over a wider area and inflict Weaken. You and nearby allies deal even more damage.", "Empuja a los enemigos en un área mayor y causa Debilitamiento. Tú y tus aliados cercanos hacen todavía más daño."],
    "Bad Bell Day": ["Damage nearby enemies. You and nearby allies land more critical hits and deal more damage with special skills.", "Daña a los enemigos cercanos. Tú y tus aliados cercanos consiguen más golpes críticos y hacen más daño con las habilidades especiales."],
    "Last Laugh": ["Damage enemies and inflict Silence on ordinary foes. You and nearby allies gain more critical chance and special skill damage.", "Daña a los enemigos y causa Silencio a los comunes. Tú y tus aliados cercanos tienen más probabilidades de asestar golpes críticos y hacen más daño con las habilidades especiales."],
  };
  function skillBarSummary(card, slot, charged, profile) {
    const pair = skillBarPractical[profile?.name];
    return pair ? pair[language === 'es' ? 1 : 0] : tr(charged ? card.charge : card.tap);
  }
  // Inline icons are the exact combat-overlay motifs, rasterized only while
  // opening a description. No new game assets or per-frame canvas rendering.
  const skillConditionWords = [
    ['retreat-prevented', /\b(?:intercepts retreats|stops fleeing enemies|intercepta retiradas|frena a quienes huyen)\b/giu],
    ['slow', /\b(?:slow(?:s|ed|ing)?(?! (?:recovery|cooldowns))|ralentizaci[oó]n|ralentiza(?:s|n|r|dos?)?|lentitud)\b/giu],
    ['dizzy', /\b(?:dizzy|mareo)\b/giu],
    ['concussion', /\b(?:concussion|conmoci[oó]n(?:es)?)\b/giu],
    ['silence', /\b(?:silenc(?:e[sd]?|ing|io|ia(?:dos?|das?|r|n)?))\b/giu],
    ['wither', /\b(?:wither(?:ed|s|ing)?|marchitamiento)\b/giu],
    ['weaken', /\b(?:weaken(?:s|ed|ing)?|debilitamiento|debilita(?:s|r|n|dos?)?)\b/giu],
    ['fracture', /\b(?:vulnerability|vulnerabilidad|fracture|fractura)\b/giu],
    ['taunt', /\b(?:taunt(?:s|ed|ing)?|provocaci[oó]n)\b/giu],
    ['haste', /\b(?:haste|celeridad)\b/giu],
    ['ward', /\b(?:wards?|barreras?)\b/giu],
    ['root', /\b(?:root(?:s|ed|ing)?|pin(?= (?:one|an) enemy)|inmoviliza(?:ción|dos?|das?|r|n)?)\b/giu],
    ['cover', /\b(?:dust cover|cobertura de polvo)\b/giu],
    ['scatter', /\b(?:forced scatter|dispersión forzada)\b/giu],
    ['rally', /\b(?:rally|arenga|send nearby allies|envía a tus aliados cercanos)\b/giu],
    ['interrupt', /\b(?:interrupt(?:s|ed|ion)?|before it finishes preparing|antes de que termine de preparar|interrumpes?|interrupción)\b/giu],
    ['push', /\b(?:knockback|knock(?= (?:back|one enemy|them back|enemies away))|push|shove|empújalos|aléjalos|empuj(?:a|as|ón|ones)|haz retroceder)\b/giu],
    ['bind', /\b(?:abduction|secuestro|bind enemies|ata a tus enemigos|binding)\b/giu],
    ['armorbreak', /\b(?:armorbreaker|rompearmaduras|reduce one enemy’s armor|reduce la armadura)\b/giu],
    ['immunity', /\b(?:immunity|inmunidad|immune|inmune)\b/giu],
    ['block', /\b(?:skill block|bloqueo de habilidades)\b/giu],
    ['decoy', /\b(?:decoy|señuelo)\b/giu],
    ['tired', /\b(?:tired|cansancio)\b/giu],
  ];
  // Some reminders explain a benefit without naming it. Keep matching
  // scoped to the class so a reference to basic attacks alone is not a buff.
  const benefitWords = {
    rogue: [
      ['basicPower', /\b(?:with basic attacks|boost to basic attacks|boosts basic attacks|stronger basics|boosting rogue|ataques básicos|basic-damage refrain)\b/giu],
      ['haste', /\b(?:move faster|movement(?=\/recovery)|mueven más rápido|velocidad de movimiento|quickstep|paso ligero)\b/giu],
      ['recovery', /\b(?:recover(?:s)? (?:special )?skills|recovery(?= for Rogue)|recuperan? antes|recuperación de habilidades|borrowed time)\b/giu],
      ['protection', /\b(?:protects?|preparations stay protected|preparation protection|proteges?|protegido|protección del grupo)\b/giu],
      ['mending', /\b(?:regain health|recover more health|mending|recuperan (?:más )?vida|recuperan más salud|healing benefits|curación que reciben tú)\b/giu],
      ['wither', /\b(?:lose health over time|pierden vida (?:poco a poco|y reciben menos)|aumenta el daño a los enemigos)\b/giu],
      ['resistance', /\b(?:resists?|resistir|resiste|les afectan menos)\b/giu],
      ['ward', /\b(?:takes? less damage|reciben? menos daño)\b/giu],
      ['power', /\b(?:hit harder(?! with basic)|deal even more damage|bolster|stronger rogue and ally damage|hacen (?:todavía )?más daño(?! con)|aumenta aún más el daño que)\b/giu],
      ['critical', /\b(?:critical hits|critical chance|golpes críticos|probabilidad de crítico|los críticos)\b/giu],
      ['specialPower', /\b(?:special skill damage|damage with special skills|daño (?:con|de) las habilidades especiales)\b/giu],
    ],
    mage: [
      ['protection', /(?:won’t interrupt|cannot interrupt|interrumpen la preparación)/giu],
    ],
  };
  function conditionCanvas(condition) {
    const icon = document.createElement('canvas');
    icon.width = icon.height = 32;
    icon.dataset.condition = condition;
    icon.setAttribute('aria-hidden', 'true');
    PrototypeHeroPresentation.conditionIcon(icon.getContext('2d'), condition);
    return icon;
  }
  function writeSkillDescription(body, description, shown = new Set()) {
    body.replaceChildren();
    const words = skillConditionWords.concat(benefitWords[game.hero.class] || []);
    const matches = words.flatMap(([condition, pattern]) =>
      [...description.matchAll(pattern)].map((m) => ({ condition, index: m.index, text: m[0] })),
    ).sort((a, b) => a.index - b.index);
    let cursor = 0;
    for (const match of matches) {
      if (match.index < cursor || shown.has(match.condition)) continue;
      // A basic-only refrain also says “more damage” in Spanish.
      if (match.condition === 'power' && shown.has('basicPower')) continue;
      shown.add(match.condition);
      body.append(description.slice(cursor, match.index));
      const term = document.createElement('span');
      term.className = 'phone-skill-condition';
      // Only keep the first word beside the icon. Longer phrases wrap on phones.
      const first = match.text.split(' ')[0];
      term.append(conditionCanvas(match.condition), first);
      body.append(term, match.text.slice(first.length));
      cursor = match.index + match.text.length;
    }
    body.append(description.slice(cursor));
  }
  function showSkillBarDescription(contact) {
    if (!skillBarPanel || !skillBarContactValid(contact)) return;
    const { slot, charged, button } = contact;
    const card = PrototypeSkillReference.card(game, game.skillLesson(slot, charged));
    if (!card) return;
    const profile = PrototypeHeroPresentation.profile({
      class: game.hero.class, slot, charged,
      water: game.hero.class === 'mage' && slot === 7 && !!game.activeWaterball?.(),
    });
    dismissSkillBarDescription();
    skillBarInspection = contact;
    skillBarPanel.root.dataset.skillForm = charged ? 'charged' : 'normal';
    skillBarPanel.title.textContent = tr(profile?.name || card.name);
    writeSkillDescription(skillBarPanel.body, skillBarSummary(card, slot, charged, profile));
    skillBarPanel.link.textContent = tr('Skill journal') + ' ›';
    skillBarPanel.root.hidden = false;
    button.classList.add('skill-inspected');
  }
  function inspectSkillBarContact(contact) {
    if (skillBarContacts.get(contact.pointerId) !== contact) return;
    if (!skillBarContactValid(contact)) return cancelSkillBarContact(contact);
    contact.inspected = true;
    showSkillBarDescription(contact);
  }
  function updateSkillBarInspection() {
    for (const contact of skillBarContacts.values()) {
      if (!skillBarContactValid(contact)) cancelSkillBarContact(contact);
    }
    if (skillBarInspection && !skillBarContactValid(skillBarInspection))
      dismissSkillBarDescription();
  }

  function bindSkillBar(button, slot, charged) {
    if (platform.mode === 'desktop') {
      button.onpointerenter = (e) => {
        if (e.pointerType !== 'mouse' || e.buttons) return;
        clearTimeout(hoverTimer);
        const contact = { button, slot, charged, owner: game, unit: game.hero, zone: game.zoneId,
          deaths: game.s.statistics.deaths, visit: game.noticeVisit, hover: true };
        hoverTimer = setTimeout(() => showSkillBarDescription(contact), 450);
      };
      button.onpointerleave = () => {
        clearTimeout(hoverTimer);
        if (skillBarInspection?.button === button && skillBarInspection.hover)
          skillBarDismissTimer = setTimeout(dismissSkillBarDescription, 650);
      };
    }
    let pointerActivation = false;
    button.onpointerdown = (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      pointerActivation = true;
      syncTownEntry();
      audio.unlock();
      const contact = {
        button, slot, charged, pointerId: e.pointerId ?? null,
        owner: game, unit: game.hero, zone: game.zoneId,
        deaths: game.s.statistics.deaths, visit: game.noticeVisit,
        started: performance.now(), x: e.clientX, y: e.clientY,
        inspected: false, timer: null,
      };
      if (!skillBarContactValid(contact) || skillBarContacts.has(contact.pointerId)) return;
      dismissSkillBarDescription();
      skillBarContacts.set(contact.pointerId, contact);
      if (e.pointerId != null) button.setPointerCapture?.(e.pointerId);
      contact.timer = setTimeout(() => inspectSkillBarContact(contact), skillBarInspectMs);
    };
    const matching = (e) => {
      const contact = skillBarContacts.get(e.pointerId ?? null);
      return contact?.button === button ? contact : null;
    };
    button.onpointermove = (e) => {
      const contact = matching(e);
      if (contact && Math.hypot(e.clientX - contact.x, e.clientY - contact.y) > 18)
        cancelSkillBarContact(contact);
    };
    button.onpointerup = (e) => {
      syncTownEntry();
      const contact = matching(e);
      if (!contact) return;
      if (!skillBarContactValid(contact)) return cancelSkillBarContact(contact);
      if (Math.hypot(e.clientX - contact.x, e.clientY - contact.y) > 18)
        return cancelSkillBarContact(contact);
      // A delayed timer must never turn a long press into a cast.
      if (performance.now() - contact.started >= skillBarInspectMs && !contact.inspected)
        inspectSkillBarContact(contact);
      clearTimeout(contact.timer);
      skillBarContacts.delete(contact.pointerId);
      if (contact.inspected) {
        if (skillBarInspection === contact)
          skillBarDismissTimer = setTimeout(dismissSkillBarDescription, 3000);
        return;
      }
      dismissSkillBarDescription();
      pressSkillBar(slot, charged);
    };
    button.onpointercancel = button.onlostpointercapture = (e) => {
      const contact = matching(e);
      if (contact) cancelSkillBarContact(contact);
    };
    button.oncontextmenu = (e) => e.preventDefault();
    button.onkeydown = () => { pointerActivation = false; };
    button.onclick = (e) => {
      const physical = pointerActivation || e.detail > 0 || !!e.pointerType ||
        !!e.sourceCapabilities?.firesTouchEvents;
      pointerActivation = false;
      if (physical) return;
      dismissSkillBarDescription();
      audio.unlock();
      pressSkillBar(slot, charged);
    };
  }
  document.addEventListener('pointerdown', (e) => {
    if (skillBarInspection && !e.target?.closest?.('#skills > button[data-skill-form], #phone-skill-description'))
      dismissSkillBarDescription();
  }, true);
  function buildSkillButtons() {
    const host = $('skills');
    if (!skillBarPanel) {
      const root = document.createElement('section');
      root.id = 'phone-skill-description';
      root.hidden = true;
      root.setAttribute('role', 'button');
      root.tabIndex = 0;
      root.setAttribute('aria-live', 'polite');
      const title = document.createElement('strong'), body = document.createElement('div');
      const link = document.createElement('span');
      link.className = 'skill-journal-link';
      root.append(title, body, link);
      root.onpointerenter = root.onpointerdown = root.onfocus = () => {
        clearTimeout(hoverTimer);
        clearTimeout(skillBarDismissTimer);
      };
      root.onpointerleave = root.onblur = () => {
        if (skillBarInspection && !root.hidden)
          skillBarDismissTimer = setTimeout(dismissSkillBarDescription, skillBarInspection.hover ? 250 : 3000);
      };
      root.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const contact = skillBarInspection;
        if (!contact || root.hidden || !skillBarContactValid(contact)) return;
        clearSkillBarContacts();
        if (npeEnabled()) markNpe('skillJournal');
        skillDetail(game.skillLesson(contact.slot, contact.charged), () => skillBook(), contact.charged ? 'charge' : 'tap');
      };
      root.onkeydown = root.onkeyup = (e) => {
        if (e.code !== 'Enter' && e.code !== 'Space') return;
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'keydown' && !e.repeat) root.click();
      };
      host.append(root);
      skillBarPanel = { root, title, body, link };
    }
    const quick = manaEnabled ? $('quick-items') : null;
    const append = (el) =>
      quick && host.contains?.(quick) ? host.insertBefore(el, quick) : host.append(el);
    for (let i = 0; i < 8; i++) {
      const slot = i + 1,
        b = document.createElement('button');
      b.id = 'skill-' + slot;
      b.setAttribute('aria-label', 'Skill ' + slot + ' ' + skillLabel(slot));
      b.innerHTML = '<span>' + icons[i] + '</span><small>' + skillKeys()[i] + '</small>';
      for (const charged of [true, false]) {
        const button = charged ? document.createElement('button') : b;
        if (charged) {
          button.id = 'charged-skill-' + slot;
          button.innerHTML = '<span>' + icons[i] + '</span><small></small>';
        }
        button.dataset.skillForm = charged ? 'charged' : 'normal';
        button.style.gridColumn = slot;
        button.style.gridRow = charged ? 1 : 2;
        bindSkillBar(button, slot, charged);
        if (charged) append(button);
      }
      append(b);
    }
  }
  buildSkillButtons();
  function useRangerSupport(type) {
    if (!activePlay()) return;
    audio.unlock();
    if (type === 'health' ? game.requestRangerHeal() : game.rangerSupport(type, true)) {
      updateHUD();
      save();
    }
  }
  // No empty support row. The last learned skill row rests on the safe edge.
  if (manaEnabled) {
    const quickItems = document.createElement('div');
    quickItems.id = 'quick-items';
    const b = document.createElement('button');
    b.id = 'mana-potion';
    b.className = 'potion-button';
    b.setAttribute('aria-label', tr('Command Ranger Mana Regen'));
    b.onclick = () => useRangerSupport('mana');
    quickItems.append(b);
    $('skills').append(quickItems);
  }
  addEventListener('keydown', (e) => {
    if (startupUpdatePending) return;
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '') &&
        !(menu && ['Tab', 'Escape'].includes(e.code)))
    )
      return;
    // A loading interlude owns keyboard focus; hidden menus cannot commit a
    // second travel or close the overlay while arrival is being prepared.
    if (sceneTransition) {
      e.preventDefault?.();
      return;
    }
    audio.unlock();
    const code = e.code;
    if (bindingCapture) {
      e.preventDefault();
      if (e.repeat) return;
      if (code === 'Escape') {
        bindingCapture = null;
        menu.back();
        return;
      }
      const error = input.rebind(bindingCapture, code);
      if (error) {
        $('modal-description').textContent = error;
        return;
      }
      bindingCapture = null;
      clearInput();
      updateHUD();
      menu.back();
      return;
    }
    if (
      menu?.view === 'archive-reading' &&
      document.activeElement?.tagName === 'SUMMARY' &&
      ['Enter', 'Space'].includes(code)
    )
      return;
    // Reading text owns its native scrolling keys. Tab/Escape still use the
    // dialog route; Enter must never activate an action behind focused prose.
    if (
      ['archive-reading', 'field-reference'].includes(menu?.view) &&
      document.activeElement === $('modal-description') &&
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'PageUp',
        'PageDown',
        'Home',
        'End',
        'Space',
        'Enter',
      ].includes(code)
    )
      return;
    const actionId = input.actionFor(code);
    if (actionId || code === 'Escape' || (menu && ['Enter', 'Space'].includes(code)))
      e.preventDefault();
    if (code === 'Escape' || actionId === 'menu') {
      if (menu) {
        audio.interfaceSound('back');
        menu.back();
      } else if (!started) showTitleScreen();
      else if (game.s.challenge.pending) successionMenu();
      else if (game.s.challenge.gameOver) gameOver();
      else openMain();
      return;
    }
    if (menu) {
      // Reserve ordinary Tab navigation inside dialogs, but honor a player's
      // explicit Tab remap to a menu direction or confirmation action.
      if (code === 'Tab' && !['up', 'down', 'left', 'right', 'confirm'].includes(actionId)) {
        e.preventDefault();
        if (e.repeat) return;
        // Include temporary name fields and native settings controls. Do not
        // let keyboard focus escape to the game underneath the open dialog.
        const descendants = Array.from(
          $('modal').querySelectorAll?.(
            ['archive-reading', 'field-reference'].includes(menu.view)
              ? 'button, input, select, textarea, summary, [role="document"][tabindex="0"]'
              : 'button, input, select, textarea',
          ) || [],
        ).filter((element) => !element.disabled && !element.hidden);
        const available = descendants.length
          ? descendants
          : buttons.filter((button) => !button.disabled);
        if (!available.length) return;
        const focusedIndex = available.indexOf(document.activeElement);
        const from = focusedIndex < 0 ? (e.shiftKey ? 0 : -1) : focusedIndex;
        const next =
          available[(from + (e.shiftKey ? -1 : 1) + available.length) % available.length];
        const nextIndex = buttons.indexOf(next);
        if (nextIndex >= 0) {
          menuIndex = nextIndex;
          highlight(true);
        } else {
          next.focus?.({ preventScroll: true });
          if (next.tagName === 'SUMMARY') next.scrollIntoView?.({ block: 'nearest' });
        }
        return;
      }
      if (e.repeat) return;
      if (['down', 'right'].includes(actionId)) {
        menuIndex = (menuIndex + 1) % Math.max(1, buttons.length);
        highlight(true);
      } else if (['up', 'left'].includes(actionId)) {
        menuIndex = (menuIndex - 1 + buttons.length) % Math.max(1, buttons.length);
        highlight(true);
      } else if (actionId === 'confirm' || ['Enter', 'Space'].includes(code))
        if (buttons[menuIndex]?.disabled) audio.interfaceSound('denied');
        else buttons[menuIndex]?.click();
      return;
    }
    if (!started) return;
    if ((paused || !focused || document.hidden) && !['pause', 'help'].includes(actionId)) return;
    if (!actionId) return;
    if (['up', 'down', 'left', 'right'].includes(actionId)) cancelTravel();
    keys[actionId] = true;
    if (e.repeat) return;
    if (actionId === 'doctrine') {
      game.toggleSquadDoctrine();
      updateHUD();
    } else if (actionId === 'confirm') interact();
    else if (actionId === 'recall') {
      if (rallyLearned()) beginRallyPress('keyboard', code);
      else tapRallyCommand();
    } else if (actionId === 'target') beginTargetPress('keyboard');
    else if (actionId === 'pause') {
      paused = !paused;
      clearInput();
    } else if (actionId === 'map') showMap();
    else if (actionId === 'heal') useRangerSupport('health');
    else if (manaEnabled && actionId === 'mana') useRangerSupport('mana');
    else if (actionId === 'training') talents();
    else if (actionId === 'skills') skillBook();
    else if (actionId === 'help') help();
    else if (actionId.startsWith('skill')) {
      const slot = Number(actionId.slice(5));
      if (game.hero.class === 'ranger') {
        if (slot === 5) return;
        if (slot === 2 || slot === 4) return pressSkillBar(slot, false);
        if (slot === 3 || slot === 7) return pressSkillBar(slot, true);
        // A single learned form is available immediately on its usual binding.
        if (!game.skillFormRank(slot, false)) return pressSkillBar(slot, true);
        if (!game.skillFormRank(slot, true)) return pressSkillBar(slot, false);
      }
      if (canChargeSlot(slot)) beginCharge(slot, 'keyboard');
      else game.cast(slot);
    }
  });
  addEventListener('keyup', (e) => {
    const actionId = input.actionFor(e.code);
    delete keys[actionId];
    if (actionId === 'recall') releaseRallyPress('keyboard', e.code);
    if (actionId === 'target') releaseTargetPress('keyboard');
    if (game?.hero.class === 'ranger' && ['skill2','skill3','skill4','skill5','skill7'].includes(actionId)) return;
    if (actionId?.startsWith('skill')) releaseCharge(Number(actionId.slice(5)), 'keyboard');
  });
  const joystick = $('joystick');
  syncJoystickPresentation();
  const floatingGameplay = () =>
    platform.mode === 'phone' && input.preferences.joystickMode === 'floating' && !menu;
  function joyUpdate(e) {
    if (floatingGameplay() && joystickStart) {
      const r = joystick.getBoundingClientRect();
      const wasStill = joy.x === 0 && joy.y === 0;
      joy = PrototypeInput.floatingJoystickVector(
        joystickStart,
        { x: e.clientX, y: e.clientY },
        r.width * 0.4,
      );
      // A stationary thumb alone does not cancel a ground order.
      if (wasStill && (joy.x || joy.y)) {
        joystickStart.tap = null;
        cancelTravel(true);
      }
    } else {
      const r = joystick.getBoundingClientRect(),
        dx = (e.clientX - r.left - r.width / 2) / (r.width * 0.4),
        dy = (e.clientY - r.top - r.height / 2) / (r.height * 0.4),
        n = Math.max(1, Math.hypot(dx, dy));
      joy = { x: dx / n, y: dy / n };
    }
    $('stick').style.transform = 'translate(' + joy.x * 24 + 'px,' + joy.y * 24 + 'px)';
  }
  function beginFloatingJoystick(e, start) {
    // Only the canvas can initiate this gesture. A separate rectangle sweep
    // used to veto empty space around controls even after a successful hit.
    e.preventDefault();
    audio.unlock();
    pointer = e.pointerId;
    // A pending tap cannot lock out the movement thumb or later redirect it.
    if (worldPointer?.actor?.kind === 'enemy') worldPointer.selectionOnly = true;
    else worldPointer = null;
    joystickTouchId = null;
    joystickStart = start;
    joy = { x: 0, y: 0 };
    $('stick').style.transform = '';
    const rect = joystick.getBoundingClientRect();
    const left = Math.max(0, Math.min(window.innerWidth - rect.width, start.x - rect.width / 2));
    const top = Math.max(
      0,
      Math.min(window.innerHeight - rect.height, start.y - rect.height / 2),
    );
    joystick.style.setProperty('--floating-joystick-left', Math.round(left) + 'px');
    joystick.style.setProperty('--floating-joystick-top', Math.round(top) + 'px');
    document.body.classList.add('floating-joystick-active');
    if (adaptivePhone()) {
      if (commandTimer !== null) clearTimeout(commandTimer);
      commandZone = game.zone();
      commandHeld = true;
      updateHUD();
    }
    canvas.setPointerCapture?.(pointer);
  }
  joystick.onpointerdown = (e) => {
    if (menu || floatingGameplay()) return;
    if (e.pointerType === 'mouse') return;
    if (pointer !== null) {
      // A new primary contact or missing old capture proves the old touch ended.
      // A second finger must not steal the live joystick during combat.
      if (e.isPrimary !== true && joystick.hasPointerCapture?.(pointer) !== false) return;
      releaseJoystick();
    }
    e.preventDefault();
    audio.unlock();
    cancelTravel(true);
    pointer = e.pointerId;
    joystickStart = { x: e.clientX, y: e.clientY };
    joystick.setPointerCapture(pointer);
    joyUpdate(e);
  };
  joystick.onpointermove = (e) => {
    if (e.pointerId === pointer) joyUpdate(e);
  };
  const touchMoveHoldMs = 350;
  // A thumb resting on the joystick to reveal commands must not send
  // a walk order when a second finger operates the HUD.
  document.addEventListener('pointerdown', (e) => {
    if (joystickStart && e.pointerType === 'touch' && e.pointerId !== pointer)
      joystickStart.tap = null;
  }, true);
  function finishJoystickPointer(e) {
    if (e.pointerId !== pointer) return;
    const tap = joystickStart?.tap;
    releaseJoystick();
    // A drag clears the pending tap permanently, even if the thumb
    // returns to its starting point. Cancellations never issue commands.
    if (e.type === 'pointerup' && tap)
      finishWorldTap(e, tap);
  }
  joystick.onpointerup =
    joystick.onpointercancel =
    joystick.onlostpointercapture =
      finishJoystickPointer;
  // Catch terminal pointer events that land outside the captured element.
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    document.addEventListener(type, finishJoystickPointer, true);
  // iOS/WebKit may omit the pointer ending but still send the touch ending.
  // Match Touch.identifier explicitly: it need not equal PointerEvent.pointerId.
  const rememberJoystickTouch = (e) => {
    const start = joystickStart;
    if (!start || joystickTouchId !== null) return;
    const contact = Array.from(e.changedTouches).find(
      (touch) => Math.hypot(touch.clientX - start.x, touch.clientY - start.y) < 25,
    );
    if (!contact) return;
    joystickTouchId = contact.identifier;
  };
  for (const target of [joystick, canvas])
    target.addEventListener('touchstart', rememberJoystickTouch, { passive: true });
  for (const type of ['touchend', 'touchcancel'])
    document.addEventListener(
      type,
      (e) => {
        if (pointer === null) return;
        if (
          (joystickTouchId !== null &&
            Array.from(e.changedTouches).some((touch) => touch.identifier === joystickTouchId)) ||
          e.touches.length === 0
        )
          releaseJoystick();
      },
      true,
    );
  // A short self-tap is informational. Keep the movement order and target.
  function hideSelfView() {
    if (!selfView) return;
    PrototypeHeroPresentation.inspectHero(selfView.hero, false);
    selfView.root.remove();
    selfView = null;
  }
  function placeSelfView() {
    if (!selfView) return;
    if (!activePlay() || game.hero !== selfView.hero || game.zoneId !== selfView.zone ||
        game.hero.hp <= 0 || game.s.statistics.deaths !== selfView.deaths) return hideSelfView();
    const { x, y, height } = renderer.heroBounds();
    const style = selfView.root.style;
    style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    style.setProperty('--gap', Math.round(Math.max(44, height * .58)) + 'px');
    style.setProperty('--mid', -Math.round(height * .45) + 'px');
  }
  function updateSelfView() {
    placeSelfView();
    if (!selfView) return;
    const effects = PrototypeHeroPresentation.heroStatusRows(game);
    const signature = effects.map(e => e.key).join(',');
    if (signature !== selfView.signature) {
      selfView.signature = signature;
      selfView.left.replaceChildren();
      selfView.right.replaceChildren();
      selfView.labels = effects.map(({ key, buff }) => {
        const row = document.createElement('div'), label = document.createElement('span');
        row.append(conditionCanvas(key), label);
        (buff ? selfView.right : selfView.left).append(row);
        return label;
      });
    }
    effects.forEach(({stacks, remaining}, i) => {
      const seconds = (Math.ceil(remaining * 10) / 10).toFixed(1);
      const text = (stacks ? '×' + stacks + ' ' : '') +
        (remaining > 0 ? (language === 'es' ? seconds.replace('.', ',') : seconds) + 's' : '');
      if (selfView.labels[i].textContent !== text) selfView.labels[i].textContent = text;
    });
  }
  function toggleSelfView() {
    if (selfView) return hideSelfView();
    const root = document.createElement('div'), button = document.createElement('button'),
      left = document.createElement('div'), right = document.createElement('div');
    root.id = 'hero-inspection';
    left.className = 'harmful';
    right.className = 'beneficial';
    button.type = 'button';
    button.setAttribute('aria-label', tr('Character'));
    button.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"
        fill="#ffe1a1" stroke="#51311e" stroke-width="1.5" stroke-linejoin="round">
      <path fill="#ce8d45" d="M5 2h14q3 0 3 5H6Z"/>
      <path d="M3 18V5q0-3 3-3h13q-2 1-2 4v13q0 3-3 3H6q-3 0-3-4Z"/>
      <path fill="#eab867" d="M2 17h13q0 4 3 5H6q-4 0-4-5Z"/>
      <path d="M7 7h7M7 10h5M7 13h3" stroke="#926039" stroke-linecap="round"/>
      <circle cx="16" cy="15" r="3.5" fill="#d54b38"/>
    </svg>`;
    button.onclick = () => {
      if (!selfView || !activePlay()) return;
      hideSelfView();
      characterMenu();
    };
    root.append(left, right, button);
    document.body.append(root);
    selfView = { root, left, right, hero: game.hero, zone: game.zoneId, deaths: game.s.statistics.deaths };
    PrototypeHeroPresentation.inspectHero(game.hero, true);
    updateSelfView();
  }
  canvas.onpointerdown = (e) => {
    if (!activePlay()) return;
    const mouse = e.pointerType === 'mouse';
    const right = mouse && e.button === 2;
    if (right && manaEnabled) {
      e.preventDefault();
      useRangerSupport('mana');
      return;
    }
    if (e.button > 0 && !right) return;
    if (mouse && !input.preferences.mouseMove) {
      e.preventDefault();
      if (!right) useRangerSupport('health');
      return;
    }
    const touch = e.pointerType === 'touch';
    const floating = touch && floatingGameplay();
    if (floating && e.isPrimary) {
      // A new primary touch means no previous finger is still on the glass.
      // Recover if the browser omitted both the release and capture-loss events.
      if (pointer !== null) releaseJoystick();
      if (worldPointer?.touch) worldPointer = null;
    }
    const start = { x: e.clientX, y: e.clientY };
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const canSteer = floating && pointer === null;
    const inZone = canSteer && PrototypeInput.floatingJoystickZone(start, viewport);
    const actor = mouse || (touch && input.preferences.touchMove)
      ? renderer.touchActor(start.x, start.y, nextTouchAssist()) : null;
    if (!right && !actor && pointer === null && (mouse || (touch && input.preferences.touchMove))) {
      const { x, y, height } = renderer.heroBounds();
      start.self = Math.abs(start.x - x) <= Math.max(18, height * .32) &&
        start.y >= y - height && start.y <= y + 5;
    }
    // Secondary click is ground-only. Never send a move through an actor.
    if (right && actor) return;
    if (inZone) {
      // Only a stationary release can commit a world command. A drag wins
      // even when the thumb paused for the entire hold interval first.
      if (!worldPointer && input.preferences.touchMove) {
        start.tap = { ...start, actor, touch, zone: game.zoneId, downAt: e.timeStamp,
          target: world(start.x, start.y) };
      }
      return beginFloatingJoystick(e, start);
    }
    audio.unlock();
    if (e.pointerType !== 'mouse' && !input.preferences.touchMove) return;
    if (worldPointer || e.pointerId === pointer) return;
    // Only intentional enemy selection can coexist with a movement contact.
    if (pointer !== null && actor?.kind !== 'enemy') return;
    if (joystickStart) joystickStart.tap = null;
    e.preventDefault();
    worldPointer = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      self: start.self,
      target: world(e.clientX, e.clientY),
      downAt: e.timeStamp,
      right,
      touch,
      actor,
      selectionOnly: pointer !== null,
      zone: game.zoneId,
      moved: false,
    };
    canvas.setPointerCapture?.(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (floatingGameplay() && e.pointerId === pointer) {
      joyUpdate(e);
      return;
    }
    const tap = worldPointer;
    if (tap?.id !== e.pointerId) return;
    const distance = Math.hypot(e.clientX - tap.x, e.clientY - tap.y);
    if (distance > 12) tap.moved = true;
  };
  canvas.onpointerup = (e) => {
    if (worldPointer?.id !== e.pointerId) return;
    const tap = worldPointer;
    worldPointer = null;
    finishWorldTap(e, tap);
  };
  function finishWorldTap(e, tap) {
    if (
      !activePlay() ||
      tap.zone !== game.zoneId ||
      (tap.touch && !input.preferences.touchMove) ||
      tap.moved ||
      keys.up ||
      keys.down ||
      keys.left ||
      keys.right ||
      Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 12
    )
      return;
    // Classify the original hit once. A missed tap must neither start a
    // route nor interrupt travel. Touch and primary mouse share one threshold.
    const held = e.timeStamp - tap.downAt >= touchMoveHoldMs;
    if (tap.self && !held && pointer === null && game.hero.hp > 0) return toggleSelfView();
    hideSelfView();
    if (!tap.right && !tap.actor && !held) return;
    const selectionOnly = tap.selectionOnly || pointer !== null;
    if (selectionOnly && tap.actor?.kind !== 'enemy') return;
    // A simultaneous selection cannot cancel joystick movement or leave a
    // pursuit order behind when the movement thumb is released.
    if (!selectionOnly) cancelTravel();
    if (tap.actor?.kind === 'npc') {
      const npc = game.tapInteractionTarget(tap.actor.id);
      if (!npc) return;
      if (game.interactionDistance(npc) < 115) return interact(npc);
      const route = game.navigationTarget(npc);
      if (!route) return status('Path blocked.');
      game.hero.path = route.path;
      game.hero.order = { type: 'move', ...route.point, tapNPC: npc.id, zone: game.zoneId, stalled: 0 };
      return;
    }
    if (tap.actor?.kind === 'enemy') {
      const enemy = game.zone().enemies.find(e => e.id === tap.actor.id);
      if (game.lockTappedEnemy(enemy, { approach: held && !selectionOnly })) {
        markNpe('targetLock');
        focusQueuedTargets(enemy.id);
        status('Locked · ' + enemy.name);
        updateHUD();
      } else status('No target nearby.');
      return;
    }
    if (!PrototypeInput.requestMove(game, tap.target)) status('Path blocked.');
  }
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (floatingGameplay() && e.pointerId === pointer) releaseJoystick();
    if (worldPointer?.id === e.pointerId) worldPointer = null;
  };
  addEventListener('contextmenu', (e) => {
    if (e.target.closest?.('input, textarea, [contenteditable="true"]')) return;
    if (e.target === canvas || e.target.closest?.('#hud, #skills, #movement, #modal, #message'))
      e.preventDefault();
  });
  // Keep a briefly hidden live game paused and saved without discarding its
  // scene. A sustained interruption still enters the guarded title/Continue
  // recovery path. Classify on visibility return: iOS suspends background
  // timers, so a setTimeout while hidden cannot reliably enforce the gate.
  const backgroundTitleGraceMs = 2500;
  let pendingBackgroundReturn = null;
  function settleBackgroundVisibility(source) {
    const pending = pendingBackgroundReturn;
    if (!pending || document.hidden) return;
    pendingBackgroundReturn = null;
    if (!started || game !== pending.campaign) return;
    const hiddenDurationMs = Math.max(
      0,
      Date.now() - pending.wallAt,
      performance.now() - pending.monotonicAt,
    );
    // A Home Screen return can report focus without a visibilitychange or
    // pageshow callback. Keep the GPU guard in sync before making this choice.
    graphicsController.visibilityChanged(false);
    const graphics = graphicsController.status();
    const needsGraphicsGate =
      !!sceneTransition ||
      graphics.phase === 'preparing' ||
      graphics.recoveryPending === true ||
      (graphics.mode === 'webgl2' && !['confirmed', 'trial'].includes(graphics.phase));
    const mustUseTitle = hiddenDurationMs >= backgroundTitleGraceMs || needsGraphicsGate;
    const canResume =
      pending.saved && writerGuard.canWrite() && !persistence.conflicted(game.s.mode);
    startupEvent('background-return-classified', {
      hiddenDurationMs,
      decision: !canResume
        ? 'save-or-ownership-pause'
        : mustUseTitle
          ? 'guarded-continue'
          : 'live-resume',
      ...startupGraphics(),
      canWrite: writerGuard.canWrite(),
    });
    notePlaytestLifecycle('background-return-classified', {
      source,
      hiddenDurationMs: Math.round(hiddenDurationMs),
      decision: !canResume
        ? 'save-or-ownership-pause'
        : mustUseTitle
          ? 'guarded-continue'
          : 'live-resume',
      graphicsMode: graphics.mode,
      graphicsPhase: graphics.phase,
      recoveryPending: graphics.recoveryPending === true,
    });
    if (!canResume) {
      paused = true;
      status('Saving failed or another session owns this save. Export your run before closing.');
      return;
    }
    if (mustUseTitle) {
      showTitleScreen(
        needsGraphicsGate ? 'document-hidden-graphics-recovery' : 'document-hidden-sustained',
      );
      return;
    }
    // Short benign visibility glitches do not close a menu, change a campaign
    // or reset the opted-in profiler. Preserve an intentional pre-hide pause.
    startupEvent('scene-revealed', { ...startupGraphics(), reason: 'live-resume' });
    if (!pending.wasPaused && !menu) startupEvent('controls-ready', startupGraphics());
    paused = pending.wasPaused;
    audio.setPaused(paused || !focused);
    if (!paused && focused) restartGuard.arm(game);
  }
  addEventListener('blur', () => {
    notePlaytestLifecycle('window-blur');
    focused = false;
    clearInput();
    if (save() && !crashRecoveryPending && !frameSkip.emergency) restartGuard.clean();
    audio.setPaused(true);
  });
  addEventListener('focus', () => {
    notePlaytestLifecycle('window-focus');
    focused = true;
    last = performance.now();
    checkForegroundUpdate('focus');
    if (sceneTransition?.committed) {
      const token = sceneTransition.token;
      requestAnimationFrame(() => revealSceneTransition(token));
    }
    if (started && !paused && !document.hidden) restartGuard.arm(game);
  });
  addEventListener('offline', () => {
    if (startupUpdatePending && !updateRetry.hidden) updateRetry.click();
  });
  addEventListener('online', () => {
    if (startupUpdateNotice === 'offline') {
      startupUpdateNotice = null;
      refreshStartupUpdateNotice();
    }
  });
  document.addEventListener('visibilitychange', () => {
    clearInput();
    last = performance.now();
    if (document.hidden) {
      foregroundCheckDue = true;
      notePlaytestLifecycle('document-hidden');
      if (sceneTransition && !sceneTransition.committed) cancelSceneTransition();
      renderResolution.suspend();
      // A hidden browser may lose its GPU context and require expensive
      // texture reconstruction. Never resume simulation directly into it.
      const wasPlaying = started;
      const saved = save();
      if (saved && !crashRecoveryPending && !frameSkip.emergency) restartGuard.clean();
      audio.setPaused(true);
      if (wasPlaying) {
        if (!pendingBackgroundReturn) {
          pendingBackgroundReturn = {
            campaign: game,
            wallAt: Date.now(),
            monotonicAt: performance.now(),
            wasPaused: paused,
            saved: saved && writerGuard.canWrite(),
          };
          notePlaytestLifecycle('background-gameplay-suspended', {
            saved: pendingBackgroundReturn.saved,
          });
        } else pendingBackgroundReturn.saved &&= saved && writerGuard.canWrite();
        paused = true;
        if (!saved || !writerGuard.canWrite())
          status('Saving failed. Export your run before closing.');
      } else if (titleLoading) {
        // Invalidate an interrupted Continue. No pending promise or graphics
        // upload may silently activate gameplay when the page is reopened.
        showTitleScreen('interrupted-continue');
      }
    } else {
      notePlaytestLifecycle('document-visible');
      checkForegroundUpdate('visibilitychange');
      if (sceneTransition?.committed) {
        const token = sceneTransition.token;
        requestAnimationFrame(() => revealSceneTransition(token));
      }
      if (started && !paused && focused) restartGuard.arm(game);
    }
  });
  addEventListener('popstate', () => {
    if (!started || !backGuardArmed) {
      backGuardArmed = false;
      return;
    }
    backGuardArmed = false;
    const now = Date.now();
    if (lastBlockedBackAt && now - lastBlockedBackAt <= 3000) {
      window.history?.back?.();
      return;
    }
    lastBlockedBackAt = now;
    notePlaytestLifecycle('browser-back-guarded');
    status(
      language === 'es'
        ? 'El gesto Atrás no interrumpió tu partida. Repite Atrás para salir.'
        : 'Back gesture blocked. Press Back again to leave the game.',
    );
    armBrowserBackGuard();
  });
  addEventListener('pagehide', (event) => {
    notePlaytestLifecycle('pagehide', { persisted: event?.persisted === true });
    clearInput();
    if (sceneTransition && !sceneTransition.committed) cancelSceneTransition();
    if (save() && !crashRecoveryPending && !frameSkip.emergency) restartGuard.clean();
    audio.setPaused(true);
    writerGuard.release();
  });
  addEventListener('pageshow', (event) => {
    // A BFCache restore retains this same live JS session.
    if (event.persisted) {
      notePlaytestLifecycle('back-forward-cache-restore');
      // A page restored from BFCache has already released its writer lock.
      // Reload to acquire ownership again; ordinary app minimize uses no reload.
      startupEvent('update-reload-requested', { reason: 'bfcache-writer-reacquisition' });
      location.reload();
      return;
    }
    // Some iOS Home Screen returns dispatch pageshow without another
    // visibilitychange. Re-arm recovery eligibility from the actual document
    // state instead of leaving the renderer controller marked backgrounded.
    graphicsController.visibilityChanged(document.hidden);
    checkForegroundUpdate('pageshow');
  });
  function updateCriticalNotice() {
    const host = $('message'),
      now = performance.now(),
      state = criticalNotices;
    if (state.game !== game) {
      state.game = game;
      state.lastId = 0;
      state.waiting = [];
      state.active = [];
      state.rendered = '';
      state.layout = '';
      state.quietAfter = 0;
      host.replaceChildren();
    }
    // Consume all new notices in order. A third notice waits instead of replacing
    // either visible one, including when several milestones happen in one frame.
    // Transfer unread notices rather than trimming a history buffer: a bulk
    // completion or restored run must not lose observations before the next frame.
    for (const n of (game.notices || []).splice(0))
      if (n.id > state.lastId) {
        // Repeated routine feedback replaces the previous routine receipt.
        if (n.kind === 'feedback') {
          state.waiting = state.waiting.filter((p) => p.kind !== 'feedback');
          state.active = state.active.filter((p) => p.kind !== 'feedback');
        }
        // Stories remain in storyReadings() and noticeHistory, never in the HUD queue.
        if (n.kind !== 'narration' && !n.silentWhenInspectable)
          state.waiting.push({ ...n, receivedAt: now });
        state.lastId = n.id;
      }
    state.active = state.active.filter((n) => now < n.until);
    const validVisit = (n) =>
      n.scope !== 'visit' || (n.zone === game.zoneId && n.visit === game.noticeVisit);
    const actionable = (n) =>
      !(n.tutorialArrival && game.tutorialSkipped()) && (!n.requiresTalentPoints ||
      (n.heroClass === game.hero.class &&
        game.hero.talentPoints > 0 &&
        game.hero.talents.some((rank, i) => rank < game.talentMaxRank(i))));
    const relevant = (n) =>
      actionable(n) && validVisit(n) && (n.scope !== 'region' || n.region === game.definition().id);
    // Regional lore waits for a return to its own region. Local warnings and
    // command receipts expire on travel, even if the player immediately returns.
    state.waiting = state.waiting.filter(
      (n) => actionable(n) && validVisit(n) && (n.kind !== 'feedback' || now - n.receivedAt < 4000),
    );
    const away = state.active.filter((n) => n.scope === 'region' && !relevant(n));
    state.waiting.unshift(...away.map(({ until, ...n }) => n));
    state.active = state.active.filter(relevant);
    // Nonurgent reading waits for a quiet interval, including incoming shots and
    // nearby lingering hazards after the last attacker falls or disengages.
    const readers = [game.hero, ...game.activeLivingParty()];
    const nearReaders = (e, radius) =>
      readers.some((u) => Math.hypot(e.x - u.x, e.y - u.y) < radius);
    const inCombat =
      game
        .zone()
        .enemies.some(
          (e) =>
            e.hp > 0 &&
            !e.neutral &&
            !game.attackResetProtected(e) &&
            (e.aggro || e.telegraph || e.rangedAim) &&
            nearReaders(e, 900),
        ) ||
      game.s.projectiles.some((p) => p.source === 'enemy' && p.life > 0 && nearReaders(p, 900)) ||
      game.s.hazards.some((a) => a.life > 0 && nearReaders(a, (a.radius || 0) + 220));
    if (inCombat) state.quietAfter = now + 2500;
    const canNarrate =
      !inCombat &&
      now >= state.quietAfter &&
      game.hero.hp > 0 &&
      !menu &&
      !paused &&
      focused &&
      !document.hidden &&
      !game.s.challenge.pending &&
      !game.s.challenge.gameOver;
    // Hide an already-visible nonurgent card as soon as danger resumes; preserve
    // the notice and its full reading time for the next safe opportunity.
    const immediate = (n) => n.kind === 'warning' || n.kind === 'feedback';
    if (!canNarrate && state.active.some((n) => !immediate(n))) {
      const interrupted = state.active
        .filter((n) => !immediate(n))
        .map(({ until, ...notice }) => notice);
      state.active = state.active.filter(immediate);
      state.waiting.unshift(...interrupted);
    }
    const slots = platform.mode === 'phone' ? 1 : 2;
    if (state.active.length > slots) {
      state.waiting.unshift(...state.active.splice(slots).map(({ until, ...n }) => n));
    }
    if (
      state.waiting.some((n) => relevant(n) && n.kind === 'warning') &&
      state.active.some((n) => n.kind !== 'warning')
    ) {
      state.waiting.unshift(
        ...state.active.filter((n) => n.kind !== 'warning').map(({ until, ...n }) => n),
      );
      state.active = state.active.filter((n) => n.kind === 'warning');
    }
    if (
      slots === 1 &&
      state.active.some((n) => n.kind === 'milestone' || !n.kind) &&
      state.waiting.some((n) => relevant(n) && n.kind === 'feedback')
    ) {
      state.waiting.unshift(...state.active.map(({ until, ...n }) => n));
      state.active = [];
    }
    while (state.active.length < slots && state.waiting.length) {
      // Existing milestones retain their full duration. New warnings lead the queue.
      const warningIndex = state.waiting.findIndex((n) => relevant(n) && n.kind === 'warning');
      const feedbackIndex =
        !menu && !paused && focused && !document.hidden
          ? state.waiting.findIndex((n) => relevant(n) && n.kind === 'feedback')
          : -1;
      const milestoneIndex = canNarrate
        ? state.waiting.findIndex(
            (n) => relevant(n) && n.kind !== 'feedback',
          )
        : -1;
      const index =
        warningIndex >= 0 ? warningIndex : feedbackIndex >= 0 ? feedbackIndex : milestoneIndex;
      if (index < 0) break;
      const [notice] = state.waiting.splice(index, 1);
      if (notice.tutorialArrival) markNpe('arrival');
      state.active.push({
        ...notice,
        until: now + (notice.duration || 5.5) * 1000,
      });
    }
    const { innerWidth: width, innerHeight: height } = window;
    const phone = platform.mode === 'phone';
    const landscape = phone && width > height;
    // The opening premise may temporarily cover the vitals on a landscape
    // phone. Every other notice retains the normal HUD-safe layout.
    const wideArrival =
      landscape && state.active.length === 1 &&
      (state.active[0].tutorialArrival === true ||
        (state.active[0].firstTalentLesson === true && game.inTownProtection() && !inCombat));
    const prompt = $('desktop-interaction');
    const promptVisible = !phone && !prompt.hidden;
    const cancelVisible = !phone && !cancelNavigationButton.hidden;
    const updateVisible = !$('update-button').hidden;
    const layout = [
      platform.mode,
      width,
      height,
      language,
      promptVisible ? prompt.textContent : '',
      cancelVisible,
      updateVisible,
      wideArrival,
    ].join(':');
    if (layout !== state.layout) {
      state.layout = layout;
      const style = typeof getComputedStyle === 'undefined' ? null : getComputedStyle(host);
      const edge = (side) =>
        Math.max(12, Number.parseFloat(style?.getPropertyValue('--notice-safe-' + side)) || 0);
      const hud = $('hud').getBoundingClientRect();
      let left = edge('left'),
        right = width - edge('right');
      let top = Math.max(8, hud.top);
      const update = updateVisible ? $('update-button').getBoundingClientRect() : null;
      if (wideArrival) {
        // Respect device insets and a live update action, not the HP dock.
        if (update) {
          if (update.left - 8 - left >= 304) right = Math.min(right, update.left - 8);
          else top = Math.max(top, update.bottom + 8);
        }
      } else if (phone) {
        const rightOfHud = update ? Math.min(right, update.left - 8) : right;
        if (landscape && rightOfHud - hud.right >= 304) {
          left = Math.max(left, hud.right + 8);
          right = rightOfHud;
        } else {
          top = Math.max(hud.bottom, update?.bottom || 0) + 8;
        }
      } else {
        const dock = cancelVisible
          ? Math.min(hud.left, cancelNavigationButton.getBoundingClientRect().left)
          : hud.left;
        right = Math.min(right, dock - 12, update ? update.left - 8 : Infinity);
        if (promptVisible) {
          const promptRect = prompt.getBoundingClientRect();
          if (right - promptRect.right >= 312) left = Math.max(left, promptRect.right + 12);
          else top = Math.max(top, promptRect.bottom + 8);
        }
        if (right - left < 200) {
          right = width - edge('right');
          top = Math.max(top, hud.bottom + 8);
        }
      }
      const available = Math.max(1, right - left);
      host.style.width =
        (wideArrival ? available : Math.min(available, phone ? (landscape ? 680 : 420) : 800)) +
        'px';
      host.style.left = left + available / 2 + 'px';
      host.style.top = top + 'px';
    }
    const rendered = language + ':' + state.active.map((n) => n.id).join(',');
    if (rendered !== state.rendered) {
      state.rendered = rendered;
      host.replaceChildren(
        ...state.active.map((n) => {
          const card = document.createElement(n.requiresTalentPoints ? 'button' : 'div');
          card.className =
            'notice-card notice-' +
            (['warning', 'feedback'].includes(n.kind) ? n.kind : 'milestone');
          if (n.requiresTalentPoints) {
            card.type = 'button';
            card.className += ' notice-action';
            card.setAttribute('aria-label', tr('Open Talents') + ' · ' + tr(n.text));
            card.onkeydown = card.onkeyup = (e) => {
              if (['Enter', 'Space'].includes(e.code)) e.stopPropagation();
            };
            card.onclick = (e) => {
              e.stopPropagation();
              if (
                !started ||
                menu ||
                paused ||
                game.s.challenge.pending ||
                game.s.challenge.gameOver ||
                state.game !== game ||
                !state.active.includes(n) ||
                !actionable(n)
              )
                return;
              audio.unlock();
              talents();
              updateCriticalNotice();
            };
          }
          if (n.kind === 'warning') card.setAttribute('role', 'alert');
          const displayedText = language === 'es' && n.textEs
            ? n.textEs
            : n.kind === 'warning' ? n.text : tr(n.text);
          card.textContent = displayedText;
          if (n.detail) {
            const detail = document.createElement('small');
            detail.className = 'notice-detail';
            detail.textContent = tr(n.detail);
            card.append(detail);
          }
          if (n.requiresTalentPoints) {
            const hint = document.createElement('small');
            hint.className = 'notice-detail';
            hint.textContent = tr('Open Talents');
            card.append(hint);
          }
          return card;
        }),
      );
    }
    host.classList.toggle('visible', state.active.length > 0);
    host.classList.toggle(
      'wide-notice',
      state.active.some(
        (n) => n.text.length + (n.detail?.length || 0) > 90,
      ),
    );
    // Routine receipts never stack beneath an important amber announcement;
    // urgent status remains legible even when both channels are active.
    const shortStatus = $('status');
    if (platform.mode === 'phone') {
      const urgent = ['critical', 'important'].includes(shortStatus.dataset.noticeTier);
      const deferRoutine = state.active.length > 0 && !urgent;
      shortStatus.classList.toggle('notice-deferred', deferRoutine);
      shortStatus.style.top =
        state.active.length && urgent
          ? Math.ceil(host.getBoundingClientRect().bottom + 8) + 'px'
          : '';
    } else {
      shortStatus.classList.remove('notice-deferred');
      shortStatus.style.top = '';
    }
  }
  const developerBasic = document.createElement('button');
  developerBasic.id = 'developer-basic';
  developerBasic.type = 'button';
  developerBasic.hidden = true;
  developerBasic.onclick = () => {
    if (!activePlay() || game.s.mode !== 'developer' || charge || game.hero.basicCd > 0) return;
    if (!game.castDeveloperBasic())
      status(language === 'es' ? 'No puedes atacar ahora. Comprueba la distancia.' : 'Cannot attack now. Check your range.');
    updateHUD();
  };
  document.body.append(developerBasic);
  const developerSummonButton = document.createElement('button');
  developerSummonButton.id = 'developer-summon';
  developerSummonButton.textContent = 'Summon';
  developerSummonButton.setAttribute('aria-label', 'Summon a regional boss or captain');
  developerSummonButton.hidden = true;
  document.body.append(developerSummonButton);
  const developerFinisherButton = document.createElement('button');
  developerFinisherButton.id = 'developer-finisher';
  developerFinisherButton.textContent = 'Finish';
  developerFinisherButton.setAttribute('aria-label', 'Developer finisher and nearby sweep');
  developerFinisherButton.hidden = true;
  document.body.append(developerFinisherButton);
  const developerCombatMonitor = document.createElement('aside');
  developerCombatMonitor.id = 'developer-combat-monitor';
  developerCombatMonitor.setAttribute('aria-label', 'Developer combat monitor');
  developerCombatMonitor.hidden = true;
  document.body.append(developerCombatMonitor);
  const developerCompanionMonitor = document.createElement('aside');
  developerCompanionMonitor.id = 'developer-companion-monitor';
  developerCompanionMonitor.setAttribute('aria-label', 'Developer companion damage monitor');
  developerCompanionMonitor.hidden = true;
  const companionMonitorToggle = document.createElement('button');
  companionMonitorToggle.type = 'button';
  companionMonitorToggle.textContent = 'DEV · COMPANIONS';
  companionMonitorToggle.setAttribute('aria-expanded', String(platform.mode !== 'phone'));
  const companionMonitorContent = document.createElement('div');
  companionMonitorContent.id = 'developer-companion-content';
  companionMonitorContent.hidden = platform.mode === 'phone';
  companionMonitorToggle.onclick = () => {
    const collapsed = !companionMonitorContent.hidden;
    companionMonitorContent.hidden = collapsed;
    companionMonitorToggle.setAttribute('aria-expanded', String(!collapsed));
  };
  developerCompanionMonitor.append(companionMonitorToggle, companionMonitorContent);
  document.body.append(developerCompanionMonitor);
  function openDeveloperSummonMenu() {
    if (!activePlay() || game.s.mode !== 'developer') return;
    openMenu(
      'Developer · Summon',
      'Summon a hostile regional boss (regular or TRUE) or captain. No campaign rewards or victory progress.',
      game.developerSummonOptions().map((entry) =>
        action(entry.label, () => {
          const enemy = game.developerSummon(entry.id);
          closeMenu();
          if (enemy) status('Summoned ' + enemy.name);
        }),
      ),
      closeMenu,
    );
  }
  developerSummonButton.onclick = openDeveloperSummonMenu;
  function runDeveloperFinisher(sweep) {
    closeMenu();
    if (!started || game.s.mode !== 'developer') return;
    const result = game.developerFinisher(null, sweep);
    status(
      result.kills
        ? 'Developer finisher · ' +
            result.kills +
            (result.kills === 1 ? ' enemy defeated.' : ' enemies defeated.')
        : result.hits
          ? (language === 'es' ? 'Impactos del remate: ' : 'Finisher hits: ') + result.hits
          : language === 'es'
            ? 'Sin impacto. Comprueba el objetivo, la distancia y la línea de visión.'
            : 'No eligible enemy hit. Select a target or move into range and line of sight.',
    );
    if (result.kills) save();
    updateHUD();
  }
  developerFinisherButton.onclick = () => {
    if (!activePlay() || game.s.mode !== 'developer') return;
    openMenu(
      'Developer · Finisher',
      'Extreme damage through normal enemy deaths. Real enemies drop real loot and advance progress; developer summons do not.',
      [
        action('Finish selected or nearest enemy', () => runDeveloperFinisher(false)),
        action('Sweep nearby enemies (up to 8)', () => runDeveloperFinisher(true)),
      ],
      closeMenu,
    );
  };

  // Reuse the original portrait-stamped Crown loot painter for the HUD.
  // Rasterize it ONCE at 2x for the tiny UI badge. No separate generic
  // currency drawing, asset manifest, or recurring canvas work per HUD tick.
  function prepareHudCrownCoin() {
    const coin = document.createElement('canvas');
    // The loot painter extends 12.5 units above and 10.5 below its point.
    // A 24-unit stamp cropped the upper crown; the 28-unit stamp gives the
    // full silver coin, portrait, rim and ground shadow breathing room.
    coin.width = coin.height = 56;
    const ink = coin.getContext?.('2d');
    if (!ink?.setTransform || typeof coin.toDataURL !== 'function') return;
    ink.setTransform(2, 0, 0, 2, 0, 0);
    PrototypeRenderer.drawCrownLoot(ink, { x: 14, y: 14 });
    $('hero-stats').style?.setProperty?.(
      '--hud-crown-image',
      'url("' + coin.toDataURL('image/png') + '")',
    );
  }
  prepareHudCrownCoin();
  const hudMarkup = new Map();
  function setMarkup(id, html) {
    if (hudMarkup.get(id) !== html) {
      $(id).innerHTML = html;
      hudMarkup.set(id, html);
    }
  }
  function updateSkillCooldownFill(button, slot, charged, wait, recovery) {
    const remaining = Math.max(wait, recovery), h = game.hero, i = slot - 1;
    let source = charged ? 'hold' : 'tap';
    if (charged && !game.independentSkillForms(slot)) {
      const critical = h.controlRolls?.['hold' + i]?.critical;
      const hold = Math.max(0, (h.chargedCd?.[i] || 0) -
        (critical && !game.concussionActive(h) ? h.dizzyDebt?.['hold' + i] || 0 : 0));
      if (wait > hold) source = 'tap';
    }
    if (recovery > wait) source = 'interruption';
    const base = source === 'interruption'
      ? Campaign.rules.chargedSkills.interrupt.recoverySeconds
      : game.skillCooldown(slot, source === 'hold');
    const previous = button.phoneCooldownFill;
    const continuing = remaining > 0 && previous?.owner === game && previous.unit === h &&
      previous.source === source && remaining <= previous.remaining;
    // Keep any already-observed longer recovery (e.g. Dizzy debt) as the
    // denominator as it drains. No independent countdown or saved state.
    const span = Math.max(remaining, Number.isFinite(base) ? base : 0,
      continuing ? previous.span : 0);
    button.phoneCooldownFill = { owner: game, unit: h, source, span, remaining };
    const fill = remaining > 0 && span > 0 ? Math.max(0, 1 - remaining / span) : 1;
    const value = (fill * 100).toFixed(1) + '%';
    if (button.dataset.cooldownFill !== value) {
      button.dataset.cooldownFill = value;
      button.style.setProperty?.('--skill-refill', value);
    }
  }
  // Normal and charged labels share one column. Full names remain in the
  // localized reference. Keep the same skill keys for both forms.
  const tacticalLabels = {
    paladin: [
      'STRIKE SUNDER SHIELD TAUNT HOLY RUSH ASSAULT WARD',
      'CROSS CLEAVE BASH PROVOKE WAVE IMPACT OATH BASTION',
      'GOLPE MERMA ESCUDO RETA SACRO CARGA ASALTO AMPARO',
      'CRUZ CORTE EMPUJA PROVOCA ONDA IMPACTO VOTO BASTIÓN',
    ],
    mage: [
      'BEAM FROST BREAK CRACK PULL SURGE CHAIN WATER',
      'WIDE BURST SILENCE RUPTURE PUSH WITHER STORM CATA',
      'RAYO HIELO CORTA GRIETA ATRAE CARGA CADENA AGUA',
      'ANCHO RÁFAGA CALLA RUPTURA EMPUJA DRENA RAYOS CATA',
    ],
    ranger: [
      'THREAD PIN HEAL DECOY FINISH REPEL PIERCE LEAD',
      'HAWK VOLLEY MASS RALLY RAIN VAULT SHRED COUNTER',
      'HILO CLAVA CURA SEÑUELO REMATE REPELE PERFORA MANDO',
      'HALCÓN SALVA GRUPO ARENGA LLUVIA SALTO QUIEBRA ANULA',
    ],
    rogue: [
      'DING SLOW BREAK WITHER STICKY STEAL SHOVE FINALE',
      'RACKET DIZZY HUSH CHORUS BRIAR DELAY PANIC LAUGH',
      'TILÍN FRENA CORTA DRENA PEGAJ. ROBA EMPUJA FINAL',
      'JALEO MAREO CALLA CORO ZARZA RETRASA PÁNICO RISA',
    ],
  };
  for (const [cls, rows] of Object.entries(tacticalLabels))
    tacticalLabels[cls] = rows.map(row => row.split(' '));
  function tacticalLabel(slot, charged) {
    const es = language === 'es';
    if (game.hero.class === 'mage' && slot === 7 && game.activeWaterball?.())
      return charged ? (es ? 'RIADA' : 'TORRENT') : (es ? 'CHORRO' : 'JET');
    return tacticalLabels[game.hero.class]?.[(es ? 2 : 0) + Number(charged)]?.[slot - 1] || icons[slot - 1];
  }
  function updateSkillBar(slot, charged) {
    const h = game.hero,
      i = slot - 1,
      rank = game.skillFormRank(slot, charged),
      b = $(charged ? 'charged-skill-' + slot : 'skill-' + slot);
    const gear = PrototypeRules.heroTactics.ranger.gear;
    const column = h.class === 'ranger'
      ? (charged ? gear.chargedSlots : gear.slots).indexOf(slot) + 1 : slot;
    if (!column) {
      b.style.setProperty('display', 'none', 'important');
      b.disabled = true;
      return;
    }
    if (b.disabled) b.style.removeProperty('display');
    b.style.gridColumn = column;
    const forms = queuedCharges.forSlot(slot);
    for (const r of forms) syncQueuedInput(r);
    const backlog = forms.filter((r) => r.charged === charged),
      cast = charged && charge?.slot === slot ? visibleChargePresentation() : null,
      wait = game.skillFormWait(slot, charged),
      recovery = charged ? game.partyChargeRecovery(h) : 0,
      remaining = Math.max(wait, recovery),
      isReady = !!rank && game.skillReady(slot, charged) && recovery <= 0 && !cast && !backlog.length,
      form = language === 'es' ? (charged ? 'Cargada' : 'Normal') : charged ? 'Charged' : 'Normal';
    b.disabled = false;
    updateSkillCooldownFill(b, slot, charged, wait, recovery);
    b.classList.toggle('locked', !rank);
    b.classList.toggle('charging', !!cast);
    b.classList.toggle('skill-ready', isReady);
    b.classList.toggle('skill-queued', backlog.length > 0);
    b.dataset.queuedForm = backlog.length ? (charged ? 'charged' : 'normal') : '';
    b.dataset.queue = backlog.map((r) => (r.charged ? 'charged' : 'normal')).join(',');
    const profile = PrototypeHeroPresentation.profile({
      class: h.class,
      slot,
      charged,
      water: h.class === 'mage' && slot === 7 && !!game.activeWaterball?.(),
    });
    const label = tacticalLabel(slot, charged);
    if (b.firstChild.textContent !== label) {
      b.firstChild.textContent = label;
      b.dataset.letters = label.length;
    }
    const lesson = game.skillLesson(slot, charged);
    const card = rank || game.skillRevealed(lesson) ? PrototypeSkillReference.card(game, lesson) : null;
    const title =
      (language === 'es' ? 'Habilidad ' : 'Skill ') +
      column +
      ' · ' +
      form +
      (card
        ? ' · ' + tr(profile?.name || card.name) + ' · ' + skillBarSummary(card, slot, charged, profile)
        : '') +
      (charged
        ? ' · ' +
          (language === 'es' ? 'Preparación ' : 'Preparation ') +
          game.skillPreparationTime(slot).toFixed(2) +
          's'
        : '') +
      (remaining > 0 ? ' · ' + cooldownText(remaining) + 's' : '') +
      (platform.mode === 'desktop' ? ' · ' + input.key('skill' + slot) : '') +
      (forms.length ? ' · ' + forms.map((request, i) => (i + 1) + '. ' + queuedSkillLabel(request)).join(' → ') : '');
    b.removeAttribute('title');
    b.setAttribute('aria-label', title);
    const short = (en, es) => (language === 'es' ? es : en);
    b.querySelector('small').textContent = cast
      ? cast.state === 'charging'
        ? Math.min(99, Math.round(cast.progress * 100)) + '%'
        : cast.state === 'interrupted'
          ? short('BROKEN', 'INTERR.')
          : cast.state === 'no-target'
            ? short('TARGET', 'OBJ.')
            : cast.state === 'no-allies'
              ? short('ALLIES', 'ALIADOS')
              : cast.state === 'no-heal'
                ? short('NO HEAL', 'SIN CURA')
                : cast.state === 'need-mp'
                  ? short('NEED MP', 'SIN PM')
                  : '100%'
      : backlog.length
        ? 'Q' +
          backlog.length +
          (backlog[0].waitingForTarget
            ? ' ' + short('TARGET', 'OBJ.')
            : remaining > 0
              ? ' ' + cooldownText(remaining) + 's'
              : '')
        : !charged && slot === 3 && h.class === 'paladin' && h.shieldStance > 0
          ? cooldownText(h.shieldStance) + 's'
          : remaining > 0
            ? cooldownText(remaining) + 's'
            : platform.mode === 'desktop'
                ? charged && !(h.class === 'ranger' && (slot === 3 || slot === 7)) ? '' : input.key('skill' + slot)
                : '';
  }
  function updateHUD() {
    if (selfView) updateSelfView();
    if (navigationGuide && navigationGuide.campaign !== game) navigationGuide = null;
    const devActive = started && game.s.mode === 'developer';
    developerSummonButton.hidden = !devActive;
    developerFinisherButton.hidden = !devActive;
    developerCombatMonitor.hidden = !devActive;
    developerCompanionMonitor.hidden = !devActive;
    if (devActive) {
      const telemetry = game.developerCombatSnapshot(),
        recent = (hits) => hits.map((hit) => Math.round(hit)).join(' / ') || '—';
      developerCombatMonitor.textContent =
        'DEV · COMBAT MONITOR\n' +
        'Taken: ' +
        recent(telemetry.incoming.last) +
        '\n' +
        'Incoming DPS: ' +
        telemetry.incoming.dps.toFixed(1) +
        '\n' +
        'Dealt: ' +
        recent(telemetry.outgoing.last) +
        '\n' +
        'Outgoing DPS: ' +
        telemetry.outgoing.dps.toFixed(1);
      const companionRows = game.developerCompanionSnapshot() || [];
      companionMonitorToggle.textContent = 'DEV · COMPANIONS (' + companionRows.length + ')';
      const body = companionRows.length
        ? companionRows
            .map(
              (row) =>
                row.name +
                ' [' +
                row.type +
                ' · ' +
                row.id +
                ']\n' +
                'Moves: ' +
                (row.last.map((m) => m.name + ' ' + Math.round(m.damage)).join(' / ') || '—') +
                '\n5s DPS: ' +
                row.dps.toFixed(1),
            )
            .join('\n\n')
        : 'No active companions.';
      if (companionMonitorContent.textContent !== body) {
        const previousScroll = companionMonitorContent.scrollTop;
        companionMonitorContent.textContent = body;
        companionMonitorContent.scrollTop = previousScroll;
      }
    }
    const h = game.hero,
      hp = Math.max(0, Math.min(100, (h.hp / h.maxHp) * 100)),
      mp = manaEnabled ? Math.max(0, Math.min(100, (h.mp / h.maxMp) * 100)) : 0;
    const town = syncTownEntry();
    const adaptive = adaptivePhone();
    developerBasic.hidden = !devActive || !activePlay() || (adaptive && town);
    if (devActive) {
      const label = language === 'es' ? 'Ataque básico' : 'Basic attack';
      if (developerBasic.textContent !== label) developerBasic.textContent = label;
      developerBasic.disabled = h.basicCd > 0 || !!charge || h.hp <= 0;
      developerBasic.classList.toggle('hud-muted', adaptive && !adaptiveHudState?.pressure && !guidedRogueCharmPending());
    }
    const lowHP =
      adaptive && PrototypeInput.adaptiveHudLowHealth(h.hp, h.maxHp, adaptiveHudState?.lowHP);
    const talentButton = $('talent-button'),
      talentCount = $('talent-count');
    talentCount.textContent = h.talentPoints;
    talentButton.classList.toggle('talent-ready', h.talentPoints > 0);
    talentButton.title =
      h.talentPoints > 0
        ? h.talentPoints +
          ' unspent training point' +
          (h.talentPoints === 1 ? '' : 's') +
          ' · press ' +
          input.key('training')
        : 'Talents · press ' + input.key('training');
    let heroMarkup =
      '<span class="hero-title"><span>' +
      (h.class === 'rogue' ? rogueJingleIconSvg : Campaign.classes[h.class].icon) +
      ' ' +
      game.heroDisplayName() +
      '</span><small>' +
      (language === 'es' ? 'NIVEL ' : 'LEVEL ') +
      h.level +
      '</small></span><span class="resource-line health"><span class="health-readout"><span class="hp-count">HP ' +
      Math.ceil(h.hp) +
      ' / ' +
      h.maxHp +
      '</span><span class="hud-crowns" title="' +
      Math.floor(h.gold) +
      (language === 'es' ? ' coronas' : ' crowns') +
      '" aria-label="' +
      Math.floor(h.gold) +
      (language === 'es' ? ' coronas' : ' crowns') +
      '">' +
      Math.floor(h.gold).toLocaleString(language === 'es' ? 'es-ES' : 'en-US') +
      '</span></span><i style="--fill:' +
      hp + '%;--safe:' + (100 * game.targetHp(h) / h.maxHp) +
      '%;--pending:' + (h.hpTarget === 0 ? '#e45b52' : '#efb447') + '"></i>' +
      (lowHP
        ? '<small class="hud-low-health" aria-label="' +
          (language === 'es' ? 'Salud baja' : 'Low health') +
          '">! ' +
          (language === 'es' ? 'VIDA BAJA' : 'LOW HP') +
          '</small>'
        : '') +
      '</span>' +
      (manaEnabled
        ? '<span class="resource-line mana"><span>MP ' +
          Math.floor(h.mp) +
          ' / ' +
          h.maxMp +
          '</span><i style="--fill:' +
          mp +
          '%"></i></span>'
        : '') +
      '<span class="wallet"><span class="gold">' +
      Math.floor(h.gold) +
      (language === 'es' ? ' coronas</span><span>XP ' : ' crowns</span><span>XP ') +
      Math.floor(h.xp) +
      ' / ' +
      game.xpRequired(h.level) +
      '</span></span>';
    const heroEffects = (h.supportEffects || []).filter((e) => e.seconds > 0 && e.remaining > 0),
      healthEffects = heroEffects.filter((e) => e.type === 'health'),
      activeRecovery = (healthEffects.length ? healthEffects : heroEffects.filter((e) => manaEnabled && e.type === 'mana'))
        .sort((a, b) => b.seconds - a.seconds)[0];
    if (activeRecovery)
      heroMarkup +=
        '<small class="restoring">' + (language === 'es' ? 'Restaurando ' : 'Restoring ') +
        (activeRecovery.type === 'health' ? 'HP' : 'MP') +
        (activeRecovery.type === 'health' && healthEffects.length > 1 ? ' ×' + healthEffects.length : '') +
        ' · ' +
        activeRecovery.seconds.toFixed(1) +
        's</small>';
    setMarkup('hero-stats', heroMarkup);
    if (
      statusUntil &&
      (performance.now() >= statusUntil ||
        (statusContext &&
          (statusContext.game !== game ||
            statusContext.zone !== game.zoneId ||
            statusContext.visit !== game.noticeVisit)))
    ) {
      $('status').textContent = '';
      statusUntil = 0;
    }
    if (manaEnabled) {
      const rangers = game.activeLivingParty().filter((u) => u.type === 'archer' && !u.charmOrigin),
        ready = game.availableRangers('mana').filter((u) => !game.mageSilenceActive(u)).length,
        recovering = game.hasSupportEffect(h, 'mana'),
        b = $('mana-potion');
      $('quick-items').classList.toggle('has-rangers', rangers.length > 0);
      b.hidden = platform.mode === 'phone' && !rangers.length;
      b.disabled = !ready || h.mp >= h.maxMp || recovering;
      b.setAttribute('aria-label', tr('Command Ranger Mana Regen'));
      const availability = recovering ? 'Restoring'
        : ready ? ready + (language === 'es' ? (ready === 1 ? ' listo' : ' listos') : ' ready')
        : rangers.length ? Math.min(...rangers.map(u => u.manaCd || 0)).toFixed(1) + 's'
        : 'Need Ranger';
      setMarkup('mana-potion', tr('Mana Regen') + '<small><span class="key-hint">' +
        input.key('mana') + ' · </span>' + availability + '</small>');
      b.title = 'Ranger Mana Regen · restores ' + game.rangerSupportAmount('mana') +
        ' MP to the hero over five seconds · auto at 35% or less';
    }
    const remaining = Campaign.dungeonIds.filter((id) => !game.s.true[id]),
      liveFieldTrue = game
        .zone()
        .enemies.find(
          (e) =>
            e.hp > 0 &&
            e.type === 'boss' &&
            e.form === 'true' &&
            game.boss(e.family)?.kind === 'field',
        ),
      pendingField = Object.entries(game.s.pending || {}).find(
        ([id, p]) => p.kind === 'field' && p.zone === game.zoneId && !game.s.true[id],
      );
    $('objective').textContent = game.peace
      ? game.s.finalRestCompleted
        ? 'PEACE · Journey complete. Explore the creatures’ new homes.'
        : 'PEACE · Rest at a refuge, preparation fountain or completed Barracks.'
      : game.s.phase === 'awakening' && !game.s.throneClaimed
        ? 'DARK CROWN · Claim the Throne · Fortress courtyard, near (3250, 3090) · Map: Z'
        : liveFieldTrue
          ? 'TRUE BOSS · ' +
            liveFieldTrue.name +
            ' is roaming ' +
            game.definition().name +
            (liveFieldTrue.family === 'thorn'
              ? ' · Scout tracks / Western road observer'
              : ' · Map: Z')
          : pendingField && !pendingField[1].active
            ? 'TRUE BOSS · ' +
              game.boss(pendingField[0]).name +
              ' TRUE emerging in ' +
              Math.max(0, Math.ceil(pendingField[1].delay)) +
              's'
            : game.s.phase === 'awakening'
              ? 'AWAKENING · Final objective · ' +
                (5 - remaining.length) +
                '/5 TRUE guardians defeated · Map: Z'
              : regionalSpecialistObjective();

    // The HUD objective is generated by the engine; keep proper names and
    // quest state untouched, but localize the shared dynamic guidance.
    $('objective').textContent = tr($('objective').textContent);
    $('objective').title = $('objective').textContent;
    const doctrine = game.squadDoctrineLabel(),
      squad = $('squad-button');
    squad.hidden = (game.s.expeditionRank || 1) < 3 || !doctrine.active;
    squad.textContent = tr('Squad') + ' · ' + doctrine.label + ' · ' + input.key('doctrine');
    squad.title = doctrine.boss
      ? doctrine.mode === 'focus'
        ? 'BOSS priority: the squad obeys your order to attack the boss, even with active adds'
        : 'ADDS: ignore the boss while adds or attackers remain; resume the boss once clear, then switch back for new adds'
      : doctrine.mode === 'focus'
        ? 'Squad concentrates on the hero’s current target'
        : 'Squad spreads across nearby threats';
    const columns = Math.max(1, ...h.skills.map((rank, i) => rank ? i + 1 : 0));
    $('skills').style.setProperty?.('--skill-columns', h.class === 'ranger'
      ? Math.max(1, ...PrototypeRules.heroTactics.ranger.gear.slots.map((s,i) =>
          game.skillFormRank(s, false) || game.skillFormRank(PrototypeRules.heroTactics.ranger.gear.chargedSlots[i], true) ? i+1 : 0))
      : columns);
    $('skills').classList.toggle('ranger-gear', h.class === 'ranger');
    for (let slot = 1; slot <= 8; slot++) {
      updateSkillBar(slot, false);
      updateSkillBar(slot, true);
    }
    const n = nearestNPC();
    $('touch-interact-button').hidden = !n || !activePlay();
    setMarkup('touch-interact-button', tr('Interact'));
    $('touch-interact-button').title = n ? tr(n.name) : '';
    const desktopInteraction = $('desktop-interaction');
    desktopInteraction.hidden =
      platform.mode !== 'desktop' || !n || !activePlay() || !!sceneTransition;
    if (!desktopInteraction.hidden) {
      const label = '[' + input.key('confirm') + '] ' + tr('Interact');
      const prompt = n.name ? label + ' · ' + tr(n.name) : label;
      if (desktopInteraction.textContent !== prompt) desktopInteraction.textContent = prompt;
    }
    $('desktop-hints').textContent =
      ['up', 'left', 'down', 'right'].map((id) => input.key(id)).join('') +
      ' · ' +
      tr('Move') +
      '   ' +
      input.key('target') +
      ' · ' +
      tr('Target') +
      '   ' +
      input.key('confirm') +
      ' · ' +
      tr('Interact') +
      '   ' +
      mapKeyHint() +
      ' · ' +
      tr('Map') +
      '   Esc · ' +
      tr('Menu');
    $('talent-button').querySelector('small').textContent = input.key('training');
    if ($('squad-button').querySelector('small'))
      $('squad-button').querySelector('small').textContent = input.key('doctrine');
    if (recallPractice && (recallPractice.owner !== game || game.zoneId !== 'vale' || game.tutorialSkipped()))
      recallPractice = null;
    const practicingRecall = activePlay() && game.zoneId === 'vale' && !game.tutorialSkipped() &&
        (!!recallPractice || (town && game.tutorialStage() === 'recall' && game.activeLivingParty().length > 0)),
      recallButton = $('recall-button'),
      recallActive = !!game.s.recallActive,
      recallRemaining = recallActive ? Math.ceil(game.recallSecondsRemaining()) : 0;
    // On phones the default shortcut <small> is hidden. The main label
    // also says ON while active, so the state remains visible at a glance.
    recallButton.firstChild.textContent = recallActive
      ? language === 'es'
        ? 'Reagrupar ON '
        : 'Recall ON '
      : language === 'es'
        ? 'Reagrupar '
        : 'Recall squad ';
    recallButton.classList.toggle('tutorial-highlight', practicingRecall);
    recallButton.classList.toggle('recall-active', recallActive);
    recallButton.setAttribute('aria-pressed', recallActive ? 'true' : 'false');
    recallButton.setAttribute(
      'aria-label',
      recallActive
        ? language === 'es'
          ? 'Reagrupar activo. Pulsa para cancelar.'
          : 'Recall active. Press to cancel.'
        : tr(practicingRecall ? 'Try Recall now' : 'Recall squad'),
    );
    recallButton.title = recallActive
      ? language === 'es'
        ? 'Reagrupar activo · pulsa otra vez para cancelar'
        : 'Recall active · press again to cancel'
      : language === 'es'
        ? 'Reagrupar durante 5 segundos'
        : 'Recall squad for 5 seconds';
    if (recallButton.querySelector('small'))
      recallButton.querySelector('small').textContent = recallActive
        ? 'ON · ' + recallRemaining + 's'
        : (practicingRecall ? tr('Try it now') + ' · ' : '') +
          input.key('recall') +
          (input.actionFor('KeyQ') === 'recall' ? ' / Q' : '');
    updateRallyButton(recallButton, recallActive);
    const selected = game.selectedHeroTarget(),
      targetButton = $('target-button');
    targetButton.classList.toggle('has-target', !!selected);
    targetButton.classList.toggle('target-locked', !!selected && !!game.manualHeroTargetLocked);
    const targetName = selected
      ? (game.manualHeroTargetLocked
          ? language === 'es' ? 'Objetivo fijado: ' : 'Locked target: '
          : tr('Target') + ': ') + selected.name + '. '
      : '';
    targetButton.setAttribute('aria-label', targetName + (language === 'es'
      ? 'Pulsa para cambiar de enemigo o mantén para fijar el objetivo.'
      : 'Tap to cycle enemies; hold to lock target'));
    const holdSeconds = (targetHoldMs / 1000).toFixed(2);
    targetButton.title = targetName + (language === 'es'
      ? 'Pulsa ' + input.key('target') + ' para cambiar o mantén ' + holdSeconds + ' s para fijar.'
      : 'Tap ' + input.key('target') + ' to cycle, hold for ' + holdSeconds + 's to lock');
    if (targetButton.querySelector('small'))
      targetButton.querySelector('small').textContent = input.key('target');
    const navigating = visibleNavigationRoute();
    cancelNavigationButton.hidden = !navigating;
    const lesson = npeHint(n);
    const concealForCharm = guidedRogueCharmPending();
    for (let slot = 1; slot <= 8; slot++)
      for (const prefix of ['skill-', 'charged-skill-'])
        $(prefix + slot)?.classList.toggle('npe-charm-concealed', concealForCharm);
    if (adaptive) {
      // One bounded snapshot during the existing 150ms HUD update, never per render.
      const nearby = (entity, distance) =>
        entity &&
        Number.isFinite(entity.x) &&
        Number.isFinite(entity.y) &&
        Math.abs(entity.x - h.x) < distance &&
        Math.abs(entity.y - h.y) < distance;
      const zone = game.zone();
      const threat = zone.enemies.some(
        (enemy) =>
          enemy.hp > 0 &&
          !enemy.neutral &&
          (enemy.aggro || enemy.telegraph || enemy.rangedAim) &&
          nearby(enemy, 850),
      );
      const projectile = game.s.projectiles.some((p) => p.source === 'enemy' && nearby(p, 850));
      const hazard = game.s.hazards.some((a) => a.source === 'enemy' && nearby(a, 650));
      adaptiveHudState = PrototypeInput.adaptiveHudPresentation(
        {
          hp: h.hp,
          maxHp: h.maxHp,
          threat: threat || ['skill-1', 'charged-skill-1', 'target-button'].includes(lesson?.control),
          projectile,
          hazard,
          target: !!selected,
          targetLocked: !!selected && !!game.manualHeroTargetLocked,
          charging: !!charge,
          queued: queuedCharges.size > 0,
          targetPress: !!targetPress,
          tutorialRecall: practicingRecall,
          interactable: !!n,
          navigation: navigating,
          moving: !!(joy.x || joy.y || keys.up || keys.down || keys.left || keys.right),
          menu: !!menu || paused || !activePlay(),
        },
        adaptiveHudState,
        performance.now(),
      );
      presentPhoneActions(town, lesson, practicingRecall, recallActive);
      const attrs = {
        hudContext: adaptiveHudState.context,
        hudPressure: adaptiveHudState.pressure ? 'high' : 'quiet',
        hudLowHp: adaptiveHudState.lowHP ? 'true' : 'false',
        hudTarget: adaptiveHudState.target ? 'active' : 'quiet',
        hudRecall: adaptiveHudState.recall ? 'active' : 'quiet',
      };
      for (const [name, value] of Object.entries(attrs))
        if (document.body.dataset[name] !== value) document.body.dataset[name] = value;
    } else adaptiveHudState = null;
    cancelNavigationButton.textContent = tr('Cancel navigation');
    cancelNavigationButton.setAttribute('aria-label', tr('Cancel navigation'));
    updateSkillBarInspection();
    updateCriticalNotice();
    renderNpeHint(lesson, n);
  }
  // Idle probes are rate-limited but successful basic attacks keep native cadence.
  let nextAutoBasicProbeAt = 0;
  let emergencyShown = false;
  // Preserve the abnormal-session marker through a critical freeze, even if
  // a delayed blur/pagehide event eventually fires during the shutdown.
  let crashRecoveryPending = false;
  const rescueEscalation = {
    entries: [],
    phase: 0,
    beganAt: null,
    resetAt: null,
    lastHealthyAt: null,
  };
  function clearEmergencyEscalation() {
    rescueEscalation.entries = [];
    rescueEscalation.phase = 0;
    rescueEscalation.beganAt = null;
    rescueEscalation.resetAt = null;
    rescueEscalation.lastHealthyAt = null;
  }
  function emergencyRecoveryDecision(now, recovering, simulating) {
    const e = rescueEscalation;
    e.entries = e.entries.filter((stamp) => now - stamp < 20000);
    if (recovering && !emergencyShown) {
      e.entries.push(now);
      e.beganAt = now;
    }
    if (recovering) {
      // A persistent near-freeze or repeated failed releases justifies
      // intervention. A single spike never resets a legitimate encounter.
      if (e.phase === 0 && (now - e.beganAt >= 5000 || e.entries.length >= 3)) {
        game.partyDiagnosticsRecoveryAction('encounter-reset-attempt');
        const reset = game.emergencyResetEncounter();
        // A critical freeze can also happen without engaged enemies (terrain,
        // GPU/driver trouble, huge scenery). No enemy reset is possible then,
        // but prolonged failure must still reach the refuge fallback.
        e.phase = 1;
        e.resetAt = now;
        if (reset) status('Critical slowdown: enemies disengaged and companions are withdrawing.');
      } else if (e.phase === 1) {
        game.emergencyAdvanceWithdrawal();
        const repeated = e.entries.filter((stamp) => stamp >= e.resetAt).length >= 2;
        if (now - e.resetAt >= 8000 || repeated) {
          game.partyDiagnosticsRecoveryAction('refuge-return-attempt');
          if (game.emergencyReturnToSafety()) {
            e.phase = 2;
            if (save()) restartGuard.arm(game);
            frameSkip.suspend();
            status('Critical slowdown persists: returned to your recovery point without a defeat.');
          }
        }
      }
      e.lastHealthyAt = null;
    } else if (simulating) {
      e.beganAt = null;
      e.lastHealthyAt ??= now;
      if (now - e.lastHealthyAt >= 20000) clearEmergencyEscalation();
    } else {
      // User-initiated pause, modal, unfocused window and interrupted
      // simulation should not accumulate wall time toward a forced relocation.
      clearEmergencyEscalation();
    }
  }
  // Sample only exceptional callbacks. No GPS, map lookups, canvas readback,
  // saved-run mutation, per-frame world scan or new player interaction.
  function slowdownLocation(events) {
    const h = game.hero,
      z = game.zone(),
      x = Math.round(h.x),
      y = Math.round(h.y),
      r2 = 420 * 420,
      nearby = (units) =>
        (units || []).filter(
          (u) =>
            Number.isFinite(u.x) && Number.isFinite(u.y) && (u.x - x) ** 2 + (u.y - y) ** 2 <= r2,
        );
    const enemies = nearby(z?.enemies).filter((e) => e.hp > 0),
      activeAllies = (game.s.party || []).filter((u) => u.active !== false && u.hp > 0),
      enemyTypes = {};
    for (const e of enemies) {
      const kind = String(e.species || e.type || 'unknown').slice(0, 32);
      if (Object.keys(enemyTypes).length < 8 || Object.hasOwn(enemyTypes, kind))
        enemyTypes[kind] = (enemyTypes[kind] || 0) + 1;
    }
    const eventTypes = {};
    for (const e of events || []) {
      const kind = String(e.type || 'unknown').slice(0, 32);
      if (Object.keys(eventTypes).length < 8 || Object.hasOwn(eventTypes, kind))
        eventTypes[kind] = (eventTypes[kind] || 0) + 1;
    }
    return {
      zone: game.zoneId,
      gameSeconds: Math.round(game.s.time * 10) / 10,
      heroX: x,
      heroY: y,
      gridSize: 256,
      gridX: Math.floor(x / 256),
      gridY: Math.floor(y / 256),
      heroClass: h.class,
      heroMoving: !!(h.order || joy.x || joy.y || keys.left || keys.right || keys.up || keys.down),
      engaged: !!game.s.squadEngagement,
      activeAllies: activeAllies.length,
      charmedAllies: activeAllies.filter((u) => !!u.charmOrigin).length,
      activeEnemyCount: (z?.enemies || []).filter((e) => e.hp > 0).length,
      nearbyRadius: 420,
      nearbyEnemyCount: enemies.length,
      nearbyEngagedEnemies: enemies.filter((e) => !!e.aggro).length,
      nearbyEnemyKinds: enemyTypes,
      nearbyProps: nearby(z?.props).length,
      nearbyBuildings: nearby(z?.buildings).length,
      nearbyNpcs: nearby(z?.npcs).length,
      nearbyHazards: nearby(game.s.hazards).length,
      nearbyProjectiles: nearby(game.s.projectiles).length,
      eventKinds: eventTypes,
    };
  }
  function frame(now) {
    if (startupUpdatePending || !started || sceneTransition) {
      // Idle title runs its music director without simulating a campaign.
      if (!started && !sceneTransition && !startupUpdatePending && !titleLoading)
        audio.update(game, !focused || document.hidden, {
          started: false,
          menu: !!menu,
          backgrounded: !focused || document.hidden,
          paused: false,
        });
      last = now;
      clearEmergencyEscalation();
      frameSkip.suspend();
      requestAnimationFrame(frame);
      return;
    }
    if (persistence.conflicted(game.s.mode) && menu?.view !== 'save-conflict')
      savedRunConflictMenu();
    if (document.hidden) {
      clearEmergencyEscalation();
      frameSkip.suspend();
      autoOptimization.reset();
      renderResolution.suspend();
      runtime.suspend();
      fps.suspend();
      emergencyShown = false;
      last = now;
      requestAnimationFrame(frame);
      return;
    }
    // A failed confirmed renderer remains the preference, but Canvas draws
    // until a safe and bounded recovery succeeds.
    void graphicsController.maybeRecover?.();
    const frameStart = performance.now();
    if (rendererRecording) {
      rendererRecordingFrameId = ++rendererRecording.frameSequence;
      rendererRecordingFrameEvents = [];
    } else {
      rendererRecordingFrameId = null;
      rendererRecordingFrameEvents = null;
    }
    const intervalMs = now - last;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    const preparingGraphics = graphicsController?.status().phase === 'preparing';
    const frozen =
      !writerGuard.canWrite() ||
      persistence.conflicted(game.s.mode) ||
      preparingGraphics ||
      paused ||
      menu ||
      !focused ||
      document.hidden ||
      game.s.challenge.pending ||
      game.s.challenge.gameOver;
    const wasEmergency = frameSkip.emergency;
    const recovering = !frozen && frameSkip.beginFrame(now, intervalMs);
    if (rendererDiagnosticActive && recovering && !wasEmergency)
      recordRendererTransition('emergency-enter-before-draw', {
        intervalMs: +intervalMs.toFixed(2),
      });
    if (!frozen)
      game.partyDiagnosticsObserveEmergency(
        recovering,
        intervalMs,
        frameSkip.status().emergencyEntries,
      );
    if (recovering) {
      crashRecoveryPending = true;
      // Act before further expensive rendering; never require the player to
      // reach Settings while hostile simulation is critically stalled.
      if (!optimizationMode && !pixiFixedQualityPilotActive()) {
        const override = autoOptimization.observe(now, {
          activePlay: true,
          emergency: true,
          preference: optimizationPreference,
          optimized: optimizationMode,
        });
        if (override === true) setOptimizationActive(true, 'emergency');
      }
    }
    const simulating = !frozen && !recovering;
    emergencyRecoveryDecision(now, recovering, simulating);
    const emergencyEntered = recovering && !emergencyShown;
    if (recovering !== emergencyShown) {
      emergencyShown = recovering;
      status(
        recovering
          ? 'Critical slowdown: combat paused while performance recovers. You can lower graphics in Settings.'
          : 'Performance recovered: combat resumed.',
      );
    }
    // Keep the combat charge clock paused together with the simulation.
    syncPartyChargeClock();
    if (typeof PrototypeSprites !== 'undefined') PrototypeSprites.advance(dt * 1000, !simulating);
    if (simulating) {
      progressTargetPress();
      progressRallyPress();
    }
    const stageTimes = !frozen
      ? {
          simulationMs: 0,
          companionAIMs: 0,
          companionGuidanceMs: 0,
          companionSetupMs: 0,
          companionUnitsMs: 0,
          companionBookkeepingMs: 0,
          enemyAIMs: 0,
          hudMs: 0,
          audioUpdateMs: 0,
          eventDispatchMs: 0,
          renderMs: 0,
          pixiMs: 0,
          canvasOverlayMs: 0,
          canvasWorldMs: 0,
          pixiAttempted: false,
          canvasOverlayDrawn: false,
          canvasWorldDrawn: false,
          pixiDraws: rendererDiagnosticActive ? [] : null,
          overlayDraws: rendererDiagnosticActive ? [] : null,
          enemyDetail: rendererDiagnosticActive
            ? { phase: null, phases: Object.create(null) }
            : null,
        }
      : null;
    const audioAt = stageTimes ? performance.now() : 0;
    // An in-game menu or manual pause freezes simulation, not audio playback.
    audio.update(game, !focused || document.hidden || recovering, {
      menu: !!menu,
      backgrounded: !focused || document.hidden,
      paused: paused || recovering,
      started,
    });
    if (stageTimes) stageTimes.audioUpdateMs = performance.now() - audioAt;
    if (simulating) {
      let x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + joy.x,
        y = (keys.down ? 1 : 0) - (keys.up ? 1 : 0) + joy.y;
      if (joy.x || joy.y) {
        const p = world(viewport.width * 0.5 + joy.x * 100, viewport.height * 0.5 + joy.y * 100),
          base = world(viewport.width * 0.5, viewport.height * 0.5);
        x = p.x - base.x;
        y = p.y - base.y;
      }
      const speedFactor = Sprint.tick(dt, !!(x || y || game.hero.order)),
        movingHero = game.hero,
        was = {
          x: movingHero.x,
          y: movingHero.y,
          zone: game.zoneId,
          deaths: game.s.statistics.deaths,
          rescue: !!game.heroRescue,
          order: !!movingHero.order,
        };
      const simulationAt = performance.now(),
        marks = {};
      syncTownEntry();
      game.crowdDiagnosticsBeginFrame();
      try {
        game.tick(dt, {
          x,
          y,
          speedFactor,
          suppressReactiveHawk: charge?.slot === 1 || queuedCharges.has(1),
          performanceMark: (stage) => {
            marks[stage] = performance.now();
          },
          performanceEnemyMark: stageTimes.enemyDetail
            ? (mark) => {
                const trace = stageTimes.enemyDetail;
                const begin = mark.endsWith('Start');
                const phase = mark.slice(0, begin ? -5 : -3);
                const at = performance.now();
                if (begin) {
                  trace.phase = phase;
                  trace.phases[phase] = {
                    startedAtMs: at,
                    elapsedMs: null,
                    completed: false,
                    routeCalls: 0,
                    routeMs: 0,
                    maxRouteMs: 0,
                    budgetedCalls: 0,
                    budgetedMs: 0,
                    maxBudgetedMs: 0,
                  };
                  game.setEnemyRouteTrace(trace);
                } else {
                  game.setEnemyRouteTrace(null);
                  const row = trace.phases[phase];
                  if (row) {
                    row.elapsedMs = Math.max(0, at - row.startedAtMs);
                    row.completed = true;
                  }
                  trace.phase = null;
                }
              }
            : null,
        });
      } finally {
        // Never retain a live observer across an exception, return-to-title
        // transition or another unprofiled simulation tick.
        if (stageTimes.enemyDetail) game.setEnemyRouteTrace(null);
      }
      // Preserve the existing crowd recorder contract: only *completed*
      // native simulation ticks become retained navigation samples.
      game.crowdDiagnosticsEndFrame();
      if (!was.rescue && game.heroRescue) {
        hideSelfView();
        clearInput();
        clearHeroQueue();
        cancelCharge(false);
      }
      if (
        startup?.needsMovement() &&
        game.hero === movingHero &&
        game.zoneId === was.zone &&
        game.s.statistics.deaths === was.deaths &&
        (x || y || was.order) &&
        Math.hypot(movingHero.x - was.x, movingHero.y - was.y) > 0.1
      )
        startupEvent('first-movement-observed', startupGraphics());
      game.partyDiagnosticsObserveTick();
      stageTimes.simulationMs = performance.now() - simulationAt;
      if (marks.partyStart !== undefined && marks.partyEnd !== undefined)
        stageTimes.companionAIMs = Math.max(0, marks.partyEnd - marks.partyStart);
      if (marks.partyStart !== undefined && marks.partyGuidanceEnd !== undefined)
        stageTimes.companionGuidanceMs = Math.max(0, marks.partyGuidanceEnd - marks.partyStart);
      if (marks.partyGuidanceEnd !== undefined && marks.partySetupEnd !== undefined)
        stageTimes.companionSetupMs = Math.max(0, marks.partySetupEnd - marks.partyGuidanceEnd);
      if (marks.partySetupEnd !== undefined && marks.partyUnitsEnd !== undefined)
        stageTimes.companionUnitsMs = Math.max(0, marks.partyUnitsEnd - marks.partySetupEnd);
      if (marks.partyUnitsEnd !== undefined && marks.partyBookkeepingEnd !== undefined)
        stageTimes.companionBookkeepingMs = Math.max(
          0,
          marks.partyBookkeepingEnd - marks.partyUnitsEnd,
        );
      if (marks.partyEnd !== undefined && marks.enemyEnd !== undefined)
        stageTimes.enemyAIMs = Math.max(0, marks.enemyEnd - marks.partyEnd);
      if (marks.enemyExtraStart !== undefined && marks.enemyExtraEnd !== undefined)
        stageTimes.enemyAIMs += Math.max(0, marks.enemyExtraEnd - marks.enemyExtraStart);
      if (!game.heroRescue && !was.rescue) {
        syncTownEntry();
        promptSideSurrender();
        promptMason();
        selectQueuedCharge();
        updateQuestGuide();
        updateNavigationGuide();
        syncChargeReady();
        // Held and committed charged skills cannot resume after a damaging hit.
        // An ordinary tap below the input threshold remains an immediate skill.
        if (
          charge &&
          charge.started !== null &&
          game.partyChargeState(game.hero)?.interrupted &&
          (charge.explicitForm || game.partyChargeNow() - charge.started >= chargeTapSeconds())
        ) {
          cancelCharge();
          status('Charged skill interrupted by damage.');
        }
        observeChargeFeedback();
        releaseCommittedCharge();
        releaseQueuedCharge();
        if (
          game.s.mode !== 'developer' &&
          true &&
          game.hero === movingHero &&
          PrototypeRules.movementBasicClasses[movingHero.class] &&
          game.zoneId === was.zone &&
          game.s.statistics.deaths === was.deaths &&
          game.hero.basicCd <= 0 &&
          now >= nextAutoBasicProbeAt
        )
          nextAutoBasicProbeAt = game.castMovementBasic() ? now : now + 100;
        if (
          game.hero === movingHero &&
          game.zoneId === was.zone &&
          game.s.statistics.deaths === was.deaths
        ) {
          const distance = Math.hypot(movingHero.x - was.x, movingHero.y - was.y);
          audio.footstep(game, distance);
          if ((x || y || was.order) && distance > 0 && !npeDone('movement')) markNpe('movement');
        }
        finishNPCApproach();
      }
      if (Sprint.enabled) Sprint.hud();
      saveTimer += dt;
      if (saveTimer >= 5) {
        saveTimer = 0;
        save();
      }
    }
    const eventAt = stageTimes ? performance.now() : 0;
    const events = game.effects.splice(0);
    observeNpeCombat(events);
    if (effectRecording && game.s.mode !== 'developer') {
      effectRecording = false;
      renderer.setEffectDiagnostics(false);
    }
    renderer.queue(events);
    renderer.update(simulating ? dt : 0);
    audio.effectBatch(events, game);
    for (const e of events) {
      if (e.type === 'chargeInterrupted' && e.target === 'hero')
        status('Charged skill interrupted.');
      if (e.type === 'impactDamage' && e.target === 'hero')
        status(language === 'es' ? 'Daño por impacto: ' + Math.round(e.amount) : 'Impact damage: ' + Math.round(e.amount));
      if (e.type === 'concussion' && e.target === 'hero')
        status(language === 'es' ? 'Conmoción.' : 'Concussion.');
      if (e.type === 'hawkRetreatInterrupted')
        status(language === 'es' ? 'Retirada interrumpida.' : 'Retreat interrupted.');
      if (e.type === 'actionFailed' && e.reason === 'crowns')
        status('Need ' + e.needed + ' crowns.');
    }
    if (stageTimes) stageTimes.eventDispatchMs = performance.now() - eventAt;
    if (
      events.some((e) =>
        [
          'heal',
          'rescue',
          'learning',
          'upgrade',
          'expeditionRank',
          'construction',
          'barracksUpgrade',
          'level',
          'bossDefeat',
          'peace',
          'quest',
          'questComplete',
          'companionRecruitment',
          'companionRecovery',
          'companionQueueChanged',
          'rogueCharmSlotPolicyChanged',
          'supplies',
          'miniClear',
          'archiveKnowledge',
          'travel',
          'death',
          'heroRescued',
          'successor',
          'gameOver',
        ].includes(e.type),
      )
    )
      save();
    if (events.some((e) => e.type === 'peace')) ending();
    if (!menu && events.some(e => e.type === 'wagonQueue')) wagonQueue();
    if (game.s.phase === 'awakening' && !game.s.awakeningAck && !menu) awakeningMenu();
    if (game.s.challenge.pending && !gateDismissed && menu?.title !== 'Choose your successor')
      successionMenu();
    if (game.s.challenge.gameOver && !gateDismissed && !menu) gameOver();
    if (game.peace && game.s.finalRestCompleted && !game.s.endingAck && !menu) ending();
    if (simulating && game.heroRescue) {
      const r = game.heroRescue;
      const left = Math.ceil(PrototypeRules.companionJudgment.rescue.deadline - r.elapsed);
      if (r.shownSeconds !== left) {
        r.shownSeconds = left;
        status(language === 'es' ? `Rescate en curso · ${left} s` : `Companions withdrawing · ${left}s`);
      }
    }
    if (simulating) hudTimer += dt;
    if (hudTimer > 0.15) {
      hudTimer = 0;
      const hudAt = stageTimes ? performance.now() : 0;
      updateHUD();
      if (stageTimes) stageTimes.hudMs = performance.now() - hudAt;
    }
    if (!frozen) {
      // Combat cues keep advancing; drawing eligibility never depends on warnings.
      const eligibleDraw = fps.shouldDraw(now);
      const adaptiveSkipped =
        eligibleDraw && frameSkip.shouldSkip(now, fps.target, canvasQualityBeforePixi !== null);
      const draw = eligibleDraw && !adaptiveSkipped;
      if (effectRecording) renderer.noteEffectDrawDecision(eligibleDraw, adaptiveSkipped);
      if (draw) {
        let drawTiming;
        const sample = runtime.record(now, frameStart, () => {
          drawTiming = drawWorld();
        });
        stageTimes.renderMs += sample.renderMs;
        addRenderStageTimes(stageTimes, drawTiming);
        const priorRatio = rendererDiagnosticActive ? renderResolution.ratio : null;
        if (
          !pixiFixedQualityPilotActive() &&
          renderResolution.observe(now, sample.renderMs, fps.target, sample.preRenderMs)
        ) {
          if (rendererDiagnosticActive)
            recordRendererTransition('adaptive-resolution-change', {
              fromRatio: priorRatio,
              toRatio: renderResolution.ratio,
              firstDrawRenderMs: +sample.renderMs.toFixed(2),
            });
          resize('adaptive-resolution');
          const redrawAt = performance.now();
          const redrawTiming = drawWorld();
          stageTimes.renderMs += performance.now() - redrawAt;
          addRenderStageTimes(stageTimes, redrawTiming);
          runtime.reset();
          frameProfile.reset();
          fps.suspend();
        }
      }
      fps.observe(now, performance.now() - frameStart, draw, adaptiveSkipped);
      const frameWorkMs = performance.now() - frameStart;
      if (effectRecording)
        renderer.noteEffectFrame({
          gameTime: game.s.time,
          intervalMs,
          frameWorkMs,
          simulationMs: stageTimes.simulationMs,
          renderMs: stageTimes.renderMs,
          drawn: draw,
          simulating,
          recovering,
          fpsLimited: !eligibleDraw,
          adaptiveSkipped,
        });
      const wasEmergencyDuringDraw = frameSkip.emergency;
      frameSkip.observe(now, frameWorkMs, stageTimes.renderMs, draw);
      if (rendererDiagnosticActive && wasEmergencyDuringDraw !== frameSkip.emergency)
        recordRendererTransition(
          frameSkip.emergency ? 'emergency-enter-after-draw' : 'emergency-exit-after-draw',
          { frameWorkMs: +frameWorkMs.toFixed(2), renderMs: +stageTimes.renderMs.toFixed(2) },
        );
      const optimizationDecision = pixiFixedQualityPilotActive()
        ? null
        : autoOptimization.observe(now, {
            activePlay: simulating || recovering,
            emergency: recovering || frameSkip.emergency,
            preference: optimizationPreference,
            optimized: optimizationMode,
            intervalMs,
            workMs: frameWorkMs,
            adaptiveSkipped,
            target: fps.target,
          });
      if (game.s.mode === 'arena') {
        if (!optimizationMode) setOptimizationActive(true);
      } else if (optimizationDecision !== null)
        setOptimizationActive(optimizationDecision, 'auto-optimization');
      const otherSimulationMs = Math.max(
          0,
          stageTimes.simulationMs - stageTimes.companionAIMs - stageTimes.enemyAIMs,
        ),
        accounted =
          stageTimes.simulationMs +
          stageTimes.hudMs +
          stageTimes.audioUpdateMs +
          stageTimes.eventDispatchMs +
          stageTimes.renderMs;
      frameProfile.record({
        ...stageTimes,
        emergencyEntered,
        location:
          frameWorkMs >= 50 || intervalMs >= 120 || emergencyEntered
            ? slowdownLocation(events)
            : null,
        // Only event categories, never object payloads or character names.
        // Retain the preceding callback's activity to help explain a later gap.
        recentEventKinds: events.length
          ? events.slice(0, 12).map((e) => String(e.type || 'unknown').slice(0, 32))
          : null,
        otherSimulationMs,
        frameWorkMs,
        intervalMs,
        otherJsMs: Math.max(0, frameWorkMs - accounted),
        drawn: draw,
        adaptiveSkipped,
      });
      if (simulating || recovering)
        noteRendererRecordingFrame(
          stageTimes,
          frameWorkMs,
          intervalMs,
          draw,
          recovering,
          adaptiveSkipped,
        );
    } else {
      frameSkip.suspend();
      autoOptimization.reset();
      emergencyShown = false;
      renderResolution.suspend();
      fps.suspend();
      runtime.suspend();
      // During a renderer retry the world is frozen. Keep the last Canvas
      // frame behind the live DOM prompt while Pixi prepares the same region.
      if (!preparingGraphics && runtime.shouldDrawIdle(now)) drawWorld();
    }
    // Only a successfully completed ordinary simulation frame clears the
    // critical-recovery marker. Stale image probes alone cannot certify it.
    if (simulating) crashRecoveryPending = false;
    rendererRecordingFrameId = null;
    rendererRecordingFrameEvents = null;
    requestAnimationFrame(frame);
  }
  if (Sprint.enabled) {
    Sprint.init();
    $('sprint-button').onpointerdown = (e) => {
      if (e.pointerType !== 'mouse') Sprint.press('touch', true);
    };
    $('sprint-button').onpointerup =
      $('sprint-button').onpointercancel =
      $('sprint-button').onpointerleave =
        () => Sprint.press('touch', false);
  }
  platform.onChange(() => {
    clearInput();
    skillBarPanel?.root.remove();
    skillBarPanel = null;
    for (let slot = 1; slot <= 8; slot++) {
      $('skill-' + slot)?.remove();
      $('charged-skill-' + slot)?.remove();
    }
    buildSkillButtons();
    if (started) updateHUD();
    resize();
    runtime.reset();
    frameProfile.reset();
    fps.suspend();
  });
  titleScreen = $('title-screen');
  languageWelcome = document.createElement('section');
  languageWelcome.id = 'language-welcome';
  languageWelcome.hidden = true;
  languageWelcome.setAttribute('aria-label', 'Choose your language / Elige tu idioma');
  const welcomeCard = document.createElement('div');
  welcomeCard.className = 'language-welcome-card';
  const welcomeText = (tag, className, content) => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = content;
    return element;
  };
  welcomeCard.append(
    welcomeText('p', 'language-welcome-eyebrow', "So I Became the Dark Lord's Problem"),
    welcomeText('h1', '', 'Welcome · Te damos la bienvenida'),
    welcomeText('p', 'language-welcome-intro', 'Choose your language / Elige tu idioma'),
  );
  const welcomeChoices = document.createElement('div');
  welcomeChoices.className = 'language-welcome-choices';
  for (const [code, label, subtitle] of [
    ['en', 'English', 'Continue in English'],
    ['es', 'Español', 'Continuar en español'],
  ]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('data-language', code);
    button.lang = code;
    const heading = document.createElement('strong');
    heading.textContent = label;
    const hint = document.createElement('span');
    hint.textContent = subtitle;
    button.append(heading, hint);
    button.onclick = () => {
      if (startupUpdatePending) return;
      setLanguage(code);
      showTitleScreen();
    };
    welcomeChoices.append(button);
  }
  welcomeCard.append(
    welcomeChoices,
    welcomeText(
      'p',
      'language-welcome-note',
      'You can change this later in Settings. / Podrás cambiarlo después en Ajustes.',
    ),
  );
  languageWelcome.append(welcomeCard);
  document.body.append(languageWelcome);
  $('title-continue').onclick = enterPreparedScene;
  $('title-new').onclick = newGameMenu;
  $('title-developer').onclick = developerMenu;
  $('title-saves').onclick = titleSaveMenu;
  $('title-settings').onclick = systemMenu;
  $('title-help').onclick = titleHelpMenu;
  $('scene-loading-retry').onclick = () => {
    const ticket = sceneTransition;
    if (!ticket) return;
    // Only an actual failed draw exposes this neutral retry. Automatic
    // WebGL-to-Canvas recovery already ran; never re-commit gameplay.
    if (!ticket.drawFailed) return;
    $('scene-loading-retry').hidden = true;
    transitionLoadingText('', 'paint');
    requestAnimationFrame(() => revealSceneTransition(ticket.token));
  };
  updateHUD();
  setLanguage(language, false);
  showTitleScreen();
  requestAnimationFrame(frame);
  startupEvent(writerGuard.pending ? 'ownership-start' : 'ownership-settled', {
    canWrite: writerGuard.canWrite(),
  });
  if (writerGuard.pending)
    writerGuard.ready
      .then((state) => {
        startupEvent('ownership-settled', { canWrite: state === 'owner' });
        if (state !== 'owner') {
          savedRunConflictMenu();
          return;
        }
        // Ownership may arrive after a previous window's final save. Read fresh
        // bytes before allowing input, recovery or any automatic write.
        prepareSaveTransition();
        profile = persistence.loadProfile(profile);
        let refreshed = combatDiagnosticsEnabled
          ? persistence.load('arena')
          : ((preferDeveloper || game.s.mode === 'developer') && persistence.load('developer')) ||
            persistence.load(profile.activeMode);
        if (refreshed) {
          game = activateLiveCritical(refreshed);
          if (game.s.mode === 'arena') {
            graphicsController.revert();
            setOptimizationActive(true);
            resize();
          }
          loaded = true;
          started = false;
          if (
            menu?.view === 'save-conflict' ||
            menu?.view === 'save-recovery' ||
            menu?.title === 'Choose your language'
          )
            closeMenu();
        } else if (
          persistence.loadFailed(combatDiagnosticsEnabled ? 'arena' : profile.activeMode)
        ) {
          loaded = started = false;
          showTitleScreen();
        } else {
          loaded = started = false;
          game = activateLiveCritical(new Campaign());
          showTitleScreen();
        }
        updateHUD();
        refreshTitleScreen();
      })
      .catch(() => {
        writerGuard.release();
        status('Saving failed. Export your run before closing.');
        savedRunConflictMenu();
      });
  else if (!writerGuard.canWrite()) savedRunConflictMenu();
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
  });
  addEventListener('appinstalled', () => {
    installPrompt = null;
    status('Game installed. Open it from your home screen.');
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', ({ data, source }) => {
      if (startupUpdatePending && !appReloadRequested && source && source === appRegistration?.installing &&
          data?.type === 'UPDATE_PROGRESS' && Number.isInteger(data.percent))
        startupUpdateText('Downloading update… ' + data.percent + '%', 'Descargando actualización… ' + data.percent + '%');
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (appControllerReloaded) return;
      if (hadServiceWorkerController) {
        if ((started || titleLoading) && !appReloadRequested) {
          // Another tab may have activated an update. Do not throw this run away.
          appControllerChangedDuringPlay = true;
          notePlaytestLifecycle('service-worker-controller-change-deferred');
          refreshUpdateNotice();
          if (!save()) status('Saving failed. Export your run before closing.');
          return;
        }
        // An explicit user installation, or startup gate, permits one coherent reload.
        appReloadRequested = true;
        appControllerReloaded = true;
        startupEvent('update-reload-requested', { reason: 'service-worker-controller-change' });
        notePlaytestLifecycle('service-worker-controller-change');
        if (started && (!writerGuard.canWrite() || !save())) {
          appControllerChangedDuringPlay = true;
          if (pendingBackgroundReturn) pendingBackgroundReturn.saved = false;
          if (startupUpdatePending) finishStartupUpdate(true);
          appControllerReloaded = false;
          appReloadRequested = false;
          status('Saving failed. Export your run before closing.');
          return;
        }
        markUpdateReload();
        location.reload();
      } else hadServiceWorkerController = true;
    });
  }
  // This is the sole entry to the interactive title. The preflight finishes
  // first; a pending update silently reloads into its own complete new shell.
  void initializeStartupUpdate();
})();
