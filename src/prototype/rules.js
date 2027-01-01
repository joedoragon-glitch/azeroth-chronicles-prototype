/* Explicit authored mechanics. Names and prose never determine gameplay behavior. */
(function (root) {
  'use strict';
  // MELEE BASIC REACH BALANCING — edit ONLY this table (or use the CLI).
  // 'shared' changes all melee basics; null means a role inherits 'shared'.
  // Explicit overrides let you balance a single role without shifting others.
  // Does NOT affect hero basics, Archer/ranged-pet shots or authored skills.
  const meleeReachTuning = Object.freeze({
    shared: 90,
    enemy: null,   // ordinary enemies and melee guardians
    elite: null,   // Ringleaders, captains and bosses
    soldier: null, // Soldier companion sword basics
    pet: null,     // melee pets (all families)
    ringleaderStanceBonus: 30, // hybrid switch stays 30 beyond elite hit reach
  });
  const meleeReach = Object.freeze({
    enemy: meleeReachTuning.enemy ?? meleeReachTuning.shared,
    elite: meleeReachTuning.elite ?? meleeReachTuning.shared,
    soldier: meleeReachTuning.soldier ?? meleeReachTuning.shared,
    pet: meleeReachTuning.pet ?? meleeReachTuning.shared,
    ringleaderHybridStance:
      (meleeReachTuning.elite ?? meleeReachTuning.shared) +
      meleeReachTuning.ringleaderStanceBonus,
  });
  const combatGeometry = {
    canisterHalfWidth: 6,
    chargeHalfWidth: 55,
    lineHalfWidth: 45,
    dualLineHalfWidth: 35,
    ringSpeed: 180,
    ringLife: 1.6,
    ringHalfWidth: 25,
  };
  // Combat hit detection and terrain-safe placement still use these radii.
  // No movement/body-blocking code consumes them.
  const actorContactRadii = { normal: 14, hero: 14, large: 20, boss: 26, mounted: 23 };
  const navigationPlanning = { routeRetrySeconds: 1.3, movementPlansPerTick: 4 };
  // Canonical visible melee loadouts, shared by real strike metadata and expression.
  const enemyMeleeKits = {
    species: {
      goblin: ['blade', 'steel'],
      skeleton: ['sword', 'steel'],
      orc: ['sword', 'steel'],
      crownguard: ['sword', 'steel'],
      archer: ['bow stave', 'wood'],
      ogre: ['club', 'wood'],
      wolf: ['fangs', 'claw'],
      mireling: ['jaws', 'wet'],
      reedbeast: ['claws', 'wet'],
      stalker: ['claws', 'claw'],
      ashbeast: ['claws', 'ash'],
      hatchling: ['talons', 'ash'],
      wraith: ['spectral touch', 'spectral'],
    },
    bosses: {
      thorn: ['fangs', 'claw'],
      crypt: ['bone polearm', 'bone'],
      mire: ['jaws', 'wet'],
      archive: ['steel hook', 'steel'],
      ridge: ['stone hammer', 'stone'],
      mine: ['stone fists', 'stone'],
      warlord: ['axe', 'steel'],
      abyss: ['talons', 'ash'],
      citadel: ['poleaxe', 'steel'],
      cindermaw: ['claws', 'ash'],
      darklord: ['sword', 'steel'],
    },
  };
  function enemyMeleeEquipment(e) {
    if (e.captainProfile === 'vale-mason') return { weapon: 'mason’s hammer', material: 'steel' };
    const kit = (e.type === 'boss' || e.boss ? enemyMeleeKits.bosses[e.family] : null) ||
      (e.mountedCrownRider
        ? ['lance', 'steel']
        : e.ranged && ['skeleton', 'orc', 'archer', 'crownguard'].includes(e.species)
          ? ['bow stave', 'wood']
          : enemyMeleeKits.species[e.species]) || ['body', 'claw'];
    return { weapon: kit[0], material: kit[1] };
  }
  const arenaPlacement = { step: 32, margin: 3, separation: 20, searchRadius: 800 };
  const attack = (kind, warning, recovery, extra = {}) => ({
    kind,
    warning,
    recovery,
    ...extra,
  });
  const attacks = {
    thorn: [
      attack('cone', 0.8, 0.8),
      attack('circle', 1.3, 1.5, { landing: true }),
      attack('line', 1.2, 1, { slow: true, dizzyApplications: 2 }),
      attack('summon', 0.9, 1.5, { species: 'wolf', ranged: false }),
    ],
    crypt: [
      attack('cone', 1, 1, { push: 45 }),
      attack('volley', 1.2, 1.4, { normalShotInterval: 0.55, trueShotInterval: 0.28, volleyReach: 780 }),
      attack('summon', 1.6, 1.4, { species: 'crownguard', ranged: false, attendant: true }),
      attack('circle', 1.6, 1.4, {
        count: 4,
        patchRadius: 86.4,
        paired: true,
        pairWarning: 0.85,
        persistent: true,
        manaDrain: 0.05,
      }),
      attack('ring', 1.1, 1.2, {
        slowOnly: true,
        waveSpeed: 360,
        waveLife: 1.44,
        slowDuration: 2,
      }),
      attack('circle', 0.8, 1.1, {
        selfDefense: true,
        defenseDuration: 4,
        defenseFactor: 0.8,
        defenseCooldown: 8,
      }),
    ],
    mire: [
      attack('cone', 0.9, 1),
      attack('line', 1.4, 1.5, { charge: true }),
      attack('circle', 1.5, 1.4, { count: 3, persistent: true }),
      attack('summon', 1.6, 1.5, { species: 'mireling', ranged: false }),
    ],
    archive: [
      attack('cone', 1.1, 1),
      attack('line', 1.5, 1.5, { count: 2, manaDrain: 0.08 }),
      attack('circle', 1.5, 1.5, { slow: true, persistent: true, manaDrain: 0.04 }),
      attack('summon', 1.7, 1.5, { species: 'wraith', ranged: true }),
      attack('circle', 1.5, 1.5, { sabotage: true }),
    ],
    ridge: [
      attack('cone', 1, 1),
      attack('line', 1.5, 1.5, { cargo: true }),
      attack('line', 1.5, 2, { charge: true }),
      attack('summon', 1.8, 1.5, { species: 'archer', ranged: true }),
    ],
    mine: [
      attack('circle', 1.6, 2.5, { opening: 2.5 }),
      attack('circle', 1.7, 1.5, { count: 3, sequential: true }),
      attack('ring', 1.6, 1.6, { slowDuration: 1.5, doubleWave: true }),
      attack('line', 1.7, 3, { charge: true, opening: 3 }),
      attack('summon', 1.8, 1.5, { species: 'ogre', ranged: false }),
    ],
    warlord: [
      attack('cone', 1.2, 1.5, { combo: true }),
      attack('circle', 1.8, 1.5, { count: 6, patchRadius: 86.4 }),
      attack('summon', 1.8, 1.5, { species: 'orc', ranged: false }),
      attack('line', 1.6, 2.5, { charge: true }),
    ],
    abyss: [
      attack('cone', 1.5, 1.5, { manaDrain: 0.08 }),
      attack('ring', 1.7, 1.6, { manaDrain: 0.1 }),
      attack('circle', 1.8, 2, { count: 2, sequential: true, landing: true }),
      attack('summon', 2, 1.6, { species: 'hatchling', ranged: true }),
    ],
    citadel: [
      attack('canister', 1.6, 3, { radius: 432 }),
      attack('formation', 1.8, 1.6),
      attack('pattern-charge', 1.8, 2.5, { charge: true }),
      attack('checkerboard', 2, 1.5),
      attack('summon', 1.9, 1.5, { species: 'crownguard', ranged: true }),
    ],
    cindermaw: [
      attack('ring', 1.4, 1.2, {
        cinderMechanic: 'cordon',
        initialRadius: 300,
        finalRadius: 186,
        width: 24,
        gapWidth: 1.15,
        cordonLife: 3.2,
        switchAt: 1.6,
        switchWarning: 0.8,
        tickInterval: 0.4,
      }),
      attack('line', 1.15, 1.4, {
        cinderMechanic: 'distraint',
        charge: true,
        speed: 380,
        life: 2,
      }),
      attack('circle', 0.9, 1.1, {
        cinderMechanic: 'protection',
        selfDefense: true,
        radius: 320,
        duration: 3,
        protectionFactor: 0.65,
        protectionCooldown: 7,
        retaliationLimit: 4,
        retaliationCooldown: 0.75,
        retaliationRange: 350,
      }),
      attack('circle', 1.2, 1.3, {
        cinderMechanic: 'seals',
        radius: 64.8,
        sealOrbit: 174,
        count: 7,
        sequential: true,
        stageWarning: 0.7,
      }),
      attack('circle', 1.2, 1.35, {
        cinderMechanic: 'equalisation',
        radius: 81.6,
        allyRange: 360,
      }),
      attack('circle', 1.25, 1.6, {
        cinderMechanic: 'delegation',
        selfDefense: true,
        radius: 360,
        delegateCap: 4,
        approachRadius: 155,
        approachSpeed: 220,
        rushSpeed: 420,
        delegateWarning: 0.7,
        delegateLife: 2,
        delegationLife: 14,
        finisherWarning: 1.1,
        finisherRadius: 66,
      }),
      attack('summon', 1.8, 1.5, { species: 'ashbeast', ranged: false }),
    ],
    darklord: [
      // The veteran's six authored primary moves. Reactions and Second Wind stay separate.
      attack('cone', 1.1, 1.5, { manaDrain: 0.08 }),
      attack('circle', 1.2, 1.6, { landing: true }),
      attack('summon', 2, 1.6, { species: 'crownguard', ranged: true }),
      attack('sector', 1.4, 2, { sequential: true, count: 3, manaDrain: 0.12 }),
      attack('line', 1.5, 8),
      attack('circle', 1.25, 1.6, { royalTaxation: true }),
    ],
  };
  const sites = [
    [
      ['bridge-north', 'Mill bridge', 1200, 750],
      ['bridge-south', 'Southern footbridge', 1200, 1750],
      ['orchard', 'Abandoned orchard', 1050, 740],
      ['den-ruins', 'Old Orchard Cellars', 540, 2220],
      ['mill-pond', 'Mill pond', 780, 1320],
      ['cache', 'Woodland supply cache', 1550, 1150],
      ['goblin-camp', 'Goblin roadside camp', 520, 1050],
    ],
    [
      ['bridge-lake', 'Lake causeway', 1405, 1780],
      ['night-site', 'Lantern Shore', 1880, 2600],
      ['wagon', 'Stranded supply wagon', 1000, 1150],
      ['watch', 'Drowned Watchhouse', 2600, 1720],
      ['mire-nests', 'Mire nesting bank', 1940, 1120],
    ],
    [
      ['bridge-north', 'Northern stone bridge', 1610, 950],
      ['bridge-south', 'Timber haul crossing', 1890, 2300],
      ['lookout', 'Old Signal Keep', 3000, 2030],
      ['ore', 'Stonecross ore vein', 650, 390],
      ['wolf-den', 'Wolf hunting ground', 480, 1010],
      ['ogre-hearth', 'Ogre hearth camp', 940, 3010],
    ],
    [
      ['bridge-north', 'Guarded ravine bridge', 1450, 750],
      ['bridge-south', 'Burned forest crossing', 1450, 2160],
      ['shrine', 'Ruined Shrine', 1050, 1850],
      ['overlook', 'Ravine overlook', 1750, 2050],
      ['checkpoint', 'Occupied checkpoint', 2600, 1650],
      ['convoy', 'Supply convoy', 1050, 600],
      ['orc-bivouac', 'Orc roadside bivouac', 1840, 420],
    ],
    [
      ['bridge-north', 'Lava ridge bridge', 1350, 1000],
      ['bridge-south', 'Southern stone crossing', 1350, 2400],
      ['foundry', 'The Crown Foundry', 1850, 2700],
      ['shelf', 'Crystal Deposit', 1250, 2350],
      ['siege', 'Siege camp', 2700, 2250],
      ['fortress-gate', 'Dark fortress gate', 3060, 3040],
      ['crown-barracks', 'Crown field barracks', 3000, 1180],
    ],
  ];
  // Companion labor recovers finite Dark Lord Tribute from outdoor sites. Exact amounts belong in barracks operations, not the world map.
  const expeditions = [
    { resource: 'cache', supplies: [], name: 'Dark Lord Tribute' },
    { resource: 'wagon', supplies: [], name: 'Dark Lord Tribute' },
    { resource: 'ore', supplies: [], name: 'Dark Lord Tribute' },
    { resource: 'convoy', supplies: [], name: 'Dark Lord Tribute' },
    { resource: 'siege', supplies: [], name: 'Dark Lord Tribute' },
  ];
  // Historical per-source validation ceiling for existing saves. New budgets live in D.regions.
  const tributeTotal = 640;
  const legacyResourceTotals = {
    vale: 180,
    march: 360,
    highlands: 600,
    frontier: 850,
    crown: 1200,
  };
  const tributePlans = {
    vale: [
      {
        id: 'orchard-stores',
        site: 'orchard',
        amount: 90,
        hidden: false,
        offset: [250, 245],
        context: 'confiscated orchard stores',
      },
      {
        // Retain the stable tribute ID and
        // make the guarded Goblin fort the actual recovery objective.
        id: 'woodland-cache',
        site: 'goblin-camp',
        amount: 200,
        hidden: false,
        offset: [50, 5],
        context: 'tribute stockpiled inside the Goblin fort',
      },
      {
        id: 'pond-strongbox',
        site: 'mill-pond',
        amount: 140,
        hidden: true,
        offset: [105, -65],
        context: 'hidden tax strongbox',
      },
      {
        id: 'bridge-toll',
        site: 'bridge-north',
        amount: 110,
        hidden: true,
        offset: [-160, 60],
        context: 'concealed bridge toll chest',
      },
    ],
    march: [
      {
        id: 'wagon-levy',
        site: 'wagon',
        amount: 180,
        hidden: false,
        offset: [100, 70],
        context: 'seized provisions levy',
      },
      {
        id: 'causeway-toll',
        site: 'bridge-lake',
        amount: 100,
        hidden: false,
        offset: [105, -85],
        context: 'causeway toll stores',
      },
      {
        id: 'watchhouse-cache',
        site: 'mire-nests',
        amount: 200,
        hidden: true,
        offset: [-120, 90],
        context: 'marsh collector cache',
      },
      {
        id: 'lantern-cache',
        site: 'night-site',
        amount: 160,
        hidden: true,
        offset: [115, 85],
        context: 'hidden shore strongbox',
      },
    ],
    highlands: [
      {
        id: 'ore-shipment',
        site: 'ore',
        amount: 220,
        hidden: true,
        offset: [160, 130],
        context: 'sealed mint payroll beneath the ore store’s false floor',
      },
      {
        id: 'stone-toll',
        site: 'bridge-north',
        amount: 110,
        hidden: true,
        offset: [-145, 100],
        context: 'collector’s reserve concealed behind the bridge-store inventory',
      },
      {
        id: 'timber-toll',
        site: 'bridge-south',
        amount: 90,
        hidden: true,
        offset: [-155, 120],
        context: 'Crown haulage pay hidden in a repair-supply crate',
      },
      {
        id: 'ogre-cache',
        site: 'lookout',
        amount: 220,
        hidden: true,
        offset: [125, 115],
        context: 'a former Crown signal reserve behind the keep’s disused store fittings',
      },
    ],
    frontier: [
      {
        id: 'convoy-tribute',
        site: 'convoy',
        amount: 140,
        hidden: false,
        offset: [-260, -220],
        context: 'military tribute convoy',
      },
      {
        id: 'ravine-toll',
        site: 'bridge-north',
        amount: 200,
        hidden: false,
        offset: [220, -180],
        context: 'ravine toll stores',
      },
      {
        id: 'forest-levy',
        site: 'bridge-south',
        amount: 130,
        hidden: true,
        offset: [115, 95],
        context: 'abandoned collector cart',
      },
      {
        id: 'overlook-cache',
        site: 'overlook',
        amount: 170,
        hidden: true,
        offset: [115, -80],
        context: 'hidden command strongbox',
      },
    ],
    crown: [
      {
        id: 'siege-war-chest',
        site: 'siege',
        amount: 230,
        hidden: false,
        offset: [110, 80],
        context: 'siege war chest',
      },
      {
        id: 'crystal-shipment',
        site: 'shelf',
        amount: 110,
        hidden: false,
        offset: [115, 90],
        context: 'crystal tribute shipment',
      },
      {
        id: 'barracks-payroll',
        site: 'crown-barracks',
        amount: 200,
        hidden: true,
        offset: [-115, 95],
        context: 'Crown payroll stores',
      },
      {
        id: 'southern-levy',
        site: 'bridge-south',
        amount: 100,
        hidden: true,
        offset: [115, 95],
        context: 'concealed southern levy chest',
      },
    ],
  };
  // Every Highlands source belongs to an existing named site and needs a physical search.
  // Stable IDs retain old saves; the former ogre-cache is now the keep's concealed reserve.
  const highlandsTribute = {
    version: 2,
    searchRadius: 48,
    sites: [
      {
        id: 'ore-shipment',
        site: 'ore',
        x: 810,
        y: 520,
        storageStyle: 'ore-store',
        props: [
          [-80, -65, 'ore-cart'],
          [65, -65, 'supply-stack'],
          [-85, 65, 'tool-rack'],
        ],
      },
      {
        id: 'stone-toll',
        site: 'bridge-north',
        x: 1465,
        y: 1050,
        storageStyle: 'collector-store',
        props: [
          [-75, -60, 'tax-post'],
          [70, -55, 'supply-stack'],
          [85, 65, 'ration'],
        ],
      },
      {
        id: 'timber-toll',
        site: 'bridge-south',
        x: 1735,
        y: 2420,
        storageStyle: 'haul-store',
        props: [
          [-85, -65, 'woodpile'],
          [75, -65, 'tool-rack'],
          [-85, 65, 'supply-stack'],
        ],
      },
      {
        id: 'ogre-cache',
        site: 'lookout',
        x: 3125,
        y: 2145,
        storageStyle: 'signal-store',
        props: [
          [-85, -65, 'stone-marker'],
          [75, -65, 'supply-stack'],
          [-85, 65, 'tool-rack'],
        ],
      },
    ],
    woodlandPatrol: { from: [500, 650], to: [740, 2530] },
  };
  // Field-boss compounds sit away from the main town approach instead of sharing the central traffic band.
  const fieldBossCenters = [
    [760, 1750],
    [2180, 1120],
    [2850, 1170],
    [2600, 1650],
    [2200, 1750],
  ];
  // Remaining ordinary patrol packs are distributed across the wider countryside.
  // Local-site patrols and mini-dungeon guards keep their authored positions.
  const occupationAnchors = [
    [
      [520, 1050],
      [430, 2050],
      [980, 2350],
      [1500, 420],
      [1930, 650],
      [2320, 1050],
      [1820, 2180],
      [2400, 2380],
      [1510, 920],
      [870, 1420],
      [2450, 1500],
      [1320, 2480],
    ],
    [
      [620, 420],
      [620, 2050],
      [980, 2550],
      [1780, 420],
      [2200, 780],
      [2520, 1250],
      [2480, 2450],
      [1510, 700],
      [2040, 1160],
      [880, 1320],
      [2720, 1750],
      [1550, 2700],
    ],
    [
      [480, 620],
      [520, 1250],
      [610, 2500],
      [980, 2920],
      [1720, 360],
      [2500, 520],
      [2860, 1180],
      [1980, 1820],
      [2800, 2500],
      [1700, 2860],
      [3070, 700],
      [3050, 2050],
    ],
    [
      [620, 980],
      [650, 1940],
      [930, 2700],
      [1180, 430],
      [1840, 420],
      [2600, 760],
      [2940, 1580],
      [2500, 2300],
      [1850, 2860],
      [1020, 1460],
      [3060, 640],
      [3060, 2460],
    ],
    [
      [610, 980],
      [690, 2290],
      [1080, 2900],
      [1690, 430],
      [2310, 650],
      [3000, 1180],
      [2020, 1810],
      [3070, 2200],
      [2050, 3140],
      [1040, 1320],
      [3380, 780],
      [3380, 2850],
      [1200, 3300],
    ],
  ];
  // Settlements use a deliberate ring: buildings define streets while the center stays readable for NPCs and labels.
  // Authored Emberwatch plots; final migration runs after generic scenery passes.
  const frontierSceneLayout = {
    props: {
      'settlement-major-0': [210, 205],
      'settlement-major-1': [745, 170],
      'settlement-major-2': [850, 770],
      'settlement-major-3': [1070, 190],
      'settlement-major-4': [165, 1050],
      'settlement-major-5': [620, 1320],
      'settlement-major-6': [975, 1180],
      'settlement-major-8': [160, 1230],
      'aesthetic-town-0': [650, 835],
      'aesthetic-town-1': [1180, 835],
      'aesthetic-town-2': [270, 1000],
      'aesthetic-town-3': [170, 925],
      'aesthetic-town-4': [810, 1140],
      'aesthetic-town-5': [1100, 995],
      'aesthetic-town-6': [1110, 1260],
      'aesthetic-town-7': [785, 580],
      'aesthetic-town-116': [215, 1175],
      'world-life-civilian-0': [900, 980],
      'world-life-civilian-1': [710, 1100],
      'frontier-layout-emberwatch-livelihood-0': [260, 1390],
      'frontier-layout-emberwatch-livelihood-1': [385, 1540],
      'frontier-layout-emberwatch-livelihood-2': [850, 1420],
      'frontier-layout-emberwatch-livelihood-3': [960, 1530],
      'frontier-layout-emberwatch-livelihood-4': [1090, 1510],
      'frontier-layout-emberwatch-livelihood-5': [1220, 1180],
      'frontier-layout-emberwatch-livelihood-7': [1075, 1450],
      'frontier-layout-roadworks-yard-17': [1080, 620],
      'frontier-layout-roadworks-yard-18': [1145, 725],
      'frontier-layout-roadworks-yard-20': [1220, 690],
      'frontier-layout-roadworks-yard-21': [270, 1120],
      'frontier-layout-roadworks-yard-22': [1230, 400],
      'frontier-layout-roadworks-yard-24': [1170, 1050],
      'regime-banner-frontier-0': [355, 835],
      'public-lantern-frontier-0': [475, 570],
      'settlement-minor-1': [1940, 930],
      'settlement-minor-5': [1120, 1420],
      'aesthetic-hamlet-9': [1190, 1330],
      'aesthetic-hamlet-11': [905, 1230],
      'aesthetic-hamlet-12': [1040, 1390],
      'regional-handoff-0': [1010, 1280],
      'regional-handoff-1': [1130, 1510],
      'frontier-layout-route-north-ravine-works-52': [1160, 915],
      'frontier-layout-route-north-ravine-works-54': [1650, 880],
      'settlement-major-7': [215, 1540],
    },
    npcs: {
      rest: [200, 720],
      supplier: [720, 420],
      recruiter: [385, 650],
      board: [550, 420],
      return: [190, 460],
      minor: [1100, 1100],
      'service-warlord': [490, 300],
      'service-abyss': [870, 320],
    },
    streets: [
      [
        [155, 500],
        [1170, 500],
      ],
      [
        [450, 350],
        [450, 1450],
      ],
      [
        [155, 350],
        [1170, 350],
      ],
      [
        [1170, 350],
        [1170, 1450],
      ],
      [
        [155, 1450],
        [1170, 1450],
      ],
    ],
    version: 1,
    poppies: [
      [250, 270, 0],
      [750, 310, 1],
      [130, 770, 2],
      [550, 1450, 3],
      [1050, 1580, 0],
      [830, 1160, 1],
      [330, 1900, 2],
      [920, 2120, 0],
      [1000, 2450, 1],
      [1160, 3200, 3],
      [1760, 2900, 2],
      [1960, 1080, 0],
      [1820, 1650, 1],
      [2260, 1870, 3],
      [2400, 2500, 0],
      [3030, 2180, 2],
      [3020, 1230, 1],
      [3130, 3050, 3],
    ],
  };
  const settlementLayouts = {
    major: [
      [-250, -145, 'house'],
      [-95, -255, 'house'],
      [120, -260, 'workshop'],
      [270, -145, 'house'],
      [-265, 150, 'house'],
      [275, 185, 'house'],
      [-120, 290, 'workshop'],
      [120, 300, 'house'],
      [-300, 245, 'fence'],
    ],
    minor: [
      [-185, -135, 'house'],
      [180, -125, 'house'],
      [-195, 160, 'house'],
      [190, 165, 'workshop'],
      [0, 250, 'house'],
      [250, 220, 'fence'],
    ],
    majorLife: [
      [-165, -15, 'market'],
      [155, -115, 'woodpile'],
      [-175, 185, 'laundry'],
      [110, 205, 'well'],
      [225, 20, 'barrel'],
      [-225, 20, 'cart'],
      [10, 250, 'crate'],
      [-35, -185, 'ration'],
    ],
    minorLife: [
      [-110, -10, 'garden'],
      [115, -20, 'woodpile'],
      [-125, 120, 'barrel'],
      [120, 120, 'well'],
      [0, 195, 'laundry'],
    ],
  };
  // Neri stands in the open square, clear of Reedport Supplies' raised stall.
  const serviceOffsets = { teacher: [-155, -150], smith: [75, -175], alchemist: [0, 35] };
  // Deterministic regional nature dressing. Repeated entries are deliberate weighting.
  const natureThemes = [
    ['grass', 'grass', 'bush', 'bush', 'wildflowers', 'sapling', 'stump', 'fallen-log'],
    ['reeds', 'reeds', 'cattails', 'cattails', 'marsh-bush', 'driftwood', 'wet-grass'],
    ['pine-sapling', 'pine-sapling', 'alpine-scrub', 'heather', 'rock-cluster', 'fallen-log'],
    ['dead-tree', 'charred-stump', 'ash-patch', 'dry-scrub', 'burned-log', 'ember-pit'],
    [
      'black-rock',
      'black-rock',
      'crystal-cluster',
      'ash-patch',
      'dead-shrub',
      'fumarole',
      'obsidian',
    ],
  ];
  const worldLifePlans = [
    {
      civilian: [
        [520, 420, 'garden'],
        [600, 500, 'animal-pen'],
        [790, 670, 'drying-rack'],
        [1020, 710, 'market'],
        [760, 770, 'laundry'],
        [430, 520, 'tax-post'],
      ],
      habitats: [
        {
          id: 'goblin-road-camp',
          center: [520, 1050],
          props: [
            [-70, -30, 'lean-to'],
            [40, -20, 'cookfire'],
            [-15, 55, 'sleep-roll'],
            [90, 45, 'game-table'],
            [-95, 55, 'stolen-goods'],
          ],
        },
        {
          id: 'goblin-orchard-camp',
          center: [1510, 920],
          props: [
            [-75, -15, 'lean-to'],
            [25, -25, 'cookfire'],
            [75, 35, 'stolen-goods'],
            [-35, 65, 'sleep-roll'],
            [115, -20, 'training-dummy'],
          ],
        },
        {
          id: 'crypt-fringe',
          center: [2050, 2050],
          props: [
            [-60, -30, 'bone-pile'],
            [30, -20, 'grave-marker'],
            [70, 45, 'bone-pile'],
            [-25, 65, 'cookfire'],
            [120, 15, 'sleep-roll'],
          ],
        },
      ],
      field: [
        [-125, -80, 'thorn-bed'],
        [-35, -125, 'bone-pile'],
        [65, -120, 'stolen-goods'],
        [145, -65, 'cookfire'],
        [-155, 45, 'sleep-roll'],
        [-70, 120, 'fang-trophy'],
        [55, 125, 'root-table'],
        [150, 55, 'pup-nest'],
      ],
    },
    {
      civilian: [
        [510, 1040, 'drying-rack'],
        [610, 1160, 'fish-rack'],
        [930, 510, 'fishing-net'],
        [1120, 520, 'garden'],
        [900, 620, 'laundry'],
        [500, 1210, 'tax-post'],
      ],
      habitats: [
        {
          id: 'mire-nesting-bank',
          center: [1940, 1120],
          props: [
            [-70, -25, 'mud-nest'],
            [30, -35, 'wallow'],
            [80, 35, 'bone-pile'],
            [-30, 65, 'reed-nest'],
            [115, -10, 'shell-hoard'],
          ],
        },
        {
          id: 'reedbeast-wallow',
          center: [880, 1320],
          props: [
            [-65, -15, 'wallow'],
            [25, -25, 'mud-nest'],
            [80, 35, 'fish-rack'],
            [-25, 65, 'reed-nest'],
            [115, -5, 'bone-pile'],
          ],
        },
        {
          id: 'causeway-scavengers',
          center: [980, 2320],
          props: [
            [-65, -25, 'lean-to'],
            [30, -25, 'cookfire'],
            [85, 30, 'stolen-goods'],
            [-20, 65, 'sleep-roll'],
            [115, -10, 'fishing-net'],
          ],
        },
      ],
      field: [
        [-140, -70, 'mire-pool'],
        [-55, -125, 'reed-nest'],
        [45, -125, 'mud-nest'],
        [140, -70, 'fish-rack'],
        [-150, 45, 'wallow'],
        [-65, 120, 'shell-hoard'],
        [50, 125, 'drift-seat'],
        [145, 50, 'bone-pile'],
      ],
    },
    {
      civilian: [
        [760, 1400, 'market'],
        [930, 1420, 'ore-cart'],
        [1490, 930, 'ore-crane'],
        [1690, 960, 'tool-rack'],
        [1560, 1110, 'laundry'],
        [720, 1580, 'tax-post'],
      ],
      habitats: [
        {
          id: 'wolf-hunting-ground',
          center: [520, 1250],
          props: [
            [-70, -25, 'wolf-den'],
            [25, -30, 'bone-pile'],
            [75, 35, 'sleep-roll'],
            [-25, 65, 'stone-marker'],
            [120, -10, 'bone-pile'],
          ],
        },
        {
          // Keep the inhabited ogre hearth with its named Ironroot camp and road frontage.
          id: 'ogre-hearth',
          center: [940, 3010],
          props: [
            [-75, -20, 'lean-to'],
            [25, -25, 'ridge-hearth'],
            [85, 35, 'stone-seat'],
            [-25, 65, 'bone-pile'],
            [120, -10, 'game-table'],
          ],
        },
        {
          id: 'quarry-squat',
          center: [2860, 1180],
          props: [
            [-70, -25, 'lean-to'],
            [20, -30, 'cookfire'],
            [80, 35, 'ore-cart'],
            [-25, 65, 'tool-rack'],
            [120, -5, 'sleep-roll'],
          ],
        },
      ],
      field: [
        [-150, -80, 'ridge-hearth'],
        [-55, -130, 'weapon-rack'],
        [55, -130, 'stone-seat'],
        [150, -75, 'trophy-rack'],
        [-160, 45, 'sleep-roll'],
        [-70, 125, 'game-table'],
        [55, 125, 'stone-marker'],
        [155, 45, 'supply-stack'],
      ],
    },
    {
      civilian: [
        [350, 650, 'market'],
        [560, 620, 'field-kitchen'],
        [1080, 850, 'garden'],
        [1260, 940, 'woodpile'],
        [1130, 1040, 'laundry'],
        [620, 430, 'tax-post'],
      ],
      habitats: [
        {
          id: 'orc-bivouac',
          center: [1840, 420],
          props: [
            [-75, -25, 'lean-to'],
            [25, -30, 'field-kitchen'],
            [85, 30, 'weapon-rack'],
            [-25, 65, 'sleep-roll'],
            [120, -5, 'game-table'],
          ],
        },
        {
          id: 'raider-rest-stop',
          center: [2500, 2300],
          props: [
            [-70, -25, 'lean-to'],
            [25, -30, 'cookfire'],
            [80, 35, 'supply-stack'],
            [-25, 65, 'sleep-roll'],
            [120, -5, 'training-dummy'],
          ],
        },
        {
          id: 'archer-drill-camp',
          center: [3060, 640],
          props: [
            [-70, -25, 'lean-to'],
            [25, -30, 'field-kitchen'],
            [80, 35, 'weapon-rack'],
            [-25, 65, 'training-dummy'],
            [120, -5, 'supply-stack'],
          ],
        },
      ],
      field: [
        [-160, -85, 'command-tent'],
        [-65, -135, 'field-kitchen'],
        [50, -135, 'weapon-rack'],
        [155, -80, 'war-table'],
        [-165, 45, 'bunk'],
        [-70, 125, 'supply-stack'],
        [55, 125, 'training-dummy'],
        [160, 45, 'banner'],
      ],
    },
    {
      civilian: [
        [300, 760, 'market'],
        [520, 760, 'forge'],
        [900, 1430, 'garden'],
        [1080, 1540, 'field-kitchen'],
        [910, 1630, 'laundry'],
        [620, 570, 'tax-post'],
      ],
      habitats: [
        {
          id: 'ashbeast-roost',
          center: [1800, 3300],
          props: [
            [-70, -25, 'roost'],
            [25, -30, 'bone-pile'],
            [80, 35, 'ember-pit'],
            [-25, 65, 'sleep-roll'],
            [120, -5, 'obsidian'],
          ],
        },
        {
          id: 'crown-barracks',
          center: [3000, 1180],
          props: [
            [-80, -25, 'command-tent'],
            [20, -30, 'field-kitchen'],
            [85, 35, 'weapon-rack'],
            [-25, 70, 'bunk'],
            [125, -5, 'supply-stack'],
          ],
        },
        {
          id: 'fortress-work-camp',
          center: [3070, 2200],
          props: [
            [-75, -25, 'forge'],
            [25, -30, 'field-kitchen'],
            [85, 35, 'supply-stack'],
            [-25, 65, 'bunk'],
            [120, -5, 'training-dummy'],
          ],
        },
        {
          id: 'dark-fortress-court',
          center: [3250, 3200],
          props: [
            [-165, -90, 'dark-throne'],
            [-70, -140, 'dark-brazier'],
            [50, -140, 'war-table'],
            [160, -85, 'weapon-rack'],
            [-170, 45, 'bunk'],
            [-75, 130, 'supply-stack'],
            [55, 130, 'forge'],
            [165, 45, 'crown-banner'],
          ],
        },
      ],
      field: [
        [-160, -80, 'roost'],
        [-70, -135, 'ember-pit'],
        [40, -135, 'bone-pile'],
        [150, -80, 'obsidian'],
        [-165, 45, 'sleep-roll'],
        [-70, 125, 'treasure-hoard'],
        [55, 125, 'roost'],
        [160, 45, 'bone-pile'],
      ],
    },
  ];
  // Coin production remains a small part of an inhabited mountain landscape.
  const ironrootLife = [
    {
      id: 'stonecross',
      props: [
        [530, 2120, 'highland-pay-station'],
        [1170, 2510, 'silver-refining-hearth'],
        [1145, 2310, 'mint-workbench'],
        [1070, 2280, 'silver-die-tray'],
        [1130, 2080, 'caravan-loading-bay'],
        [1180, 2020, 'sealed-crown-consignment'],
        [485, 2440, 'ridge-supper'],
        [355, 2520, 'garden'],
      ],
    },
    {
      id: 'quarry',
      props: [
        [2450, 300, 'ore-sorting-bay'],
        [2570, 275, 'silver-sort-samples'],
        [2680, 280, 'copper-sort-samples'],
        [2770, 240, 'mine-supports'],
        [2670, 545, 'caravan-loading-bay'],
        [2330, 810, 'ridge-supper'],
        [2800, 810, 'tool-rack'],
      ],
    },
    {
      id: 'caravan',
      props: [
        [3000, 620, 'caravan-loading-bay'],
        [3010, 735, 'sealed-crown-consignment'],
        [3210, 620, 'supply-stack'],
        [3180, 390, 'animal-pen'],
      ],
    },
    {
      id: 'roads',
      props: [
        [540, 320, 'silver-ore-face'],
        [820, 350, 'copper-ore-face'],
        [2680, 2780, 'silver-ore-face'],
        [3010, 2760, 'copper-ore-face'],
        [730, 320, 'mine-supports'],
        [1130, 610, 'tool-rack'],
      ],
    },
    {
      id: 'ogre-home',
      props: [
        [1050, 3160, 'ore-sorting-bay'],
        [800, 3130, 'ridge-supper'],
      ],
    },
  ];
  const ironrootLore = {
    ore: 'Ironroot miners work separate silver-bearing and copper-bearing veins. The Crown discovered the wealth hidden beneath Quarry Outpost’s old name. Its workings extract and sort silver-bearing and copper-bearing ore; Stonecross refines both metals and strikes crowns with the Dark Lord’s portrait. Sealed wagons travel under Crown guard. Miners earn wages, but the mountains and their wealth belong to the regime.',
    'bridge-north':
      'Fresh stone repairs and spare hauling timbers keep mineral carts moving. The Master of Coin counts reliable roads as proof of better rule; traders welcome fewer delays without necessarily welcoming their ruler. A locked collector’s store holds more than the public toll ledger records.',
    'bridge-south':
      'The timber crossing carries mine supplies and household goods as well as crown shipments. Maintained roads make payday possible; armed escorts make clear whose roads they are. The repair store keeps hauling inventory under Crown seals; its accounts conceal emergency pay from road raiders.',
    'ogre-hearth':
      'Ore crews trade tools and food here, then put work aside for supper and games. Regular crowns matter to some households; other Ogres prefer their own stonework and territorial life.',
    lookout:
      'The old keep predates the crown-production system. Its Ogre household borrows mining tools, shares a hearth and plays games after hauling; its inhabited rooms remain a home. The Crown once used a separate signal store outside the keep; its disused fittings have escaped the household’s renovations.',
  };
  // The same Crown roads and coinage connect five otherwise distinct cultures.
  // Existing interactable landmarks carry these cues, with no new actors,
  // currency resource, military spawns, travel permission or collision.
  const crownPeaceLinks = {
    vale: {
      'bridge-north':
        'A roadkeeper accepts Ironroot-minted crowns for timber and repairs. Goblin carts and the Crypt’s skeleton work crews can cross the same maintained bridge; inspections and compulsory estate work reveal the price of this calm.',
    },
    march: {
      'night-site':
        'Lantern Shore is the southern mangrove coast and ferry departure. At night the ferryman waits until the Wraiths are cleared; daylight opens the crossing again.',
      'bridge-lake':
        'Reedport fish and paper for the Keeper’s Archive travel along this Crown-maintained causeway.',
    },
    highlands: {
      ore: 'Separate silver and copper loads leave for Stonecross’s portrait-crown mint, then guarded wagons serve the Ashen Frontier and Dark Crown. Quarry Outpost’s name predates the Crown’s discovery: its entire working district now serves the coinage-ore supply chain.',
    },
    frontier: {
      convoy:
        'This guarded convoy uses Ironroot crowns to pay for fuel, food and repairs on its way toward the capital. Orc troops and civilian work crews share the rebuilt road, but Crown inspections are compulsory.',
    },
    crown: {
      siege:
        'Ironroot portrait-crown shipments and Frontier repair wagons feed the final fortress works. Ash-beast, Orc and Crown-guard commands cooperate under one administration, while laborers have little freedom to refuse.',
    },
  };
  // Ashen Frontier gets a dedicated consolidation layer: civilians are rebuilding inside a functioning occupation corridor.
  // These are procedural road/livelihood details only; they do not change combat, rewards, progression or sprite policy.
  const frontierRoutes = [
    {
      id: 'convoy-service',
      role: 'supply',
      point: [900, 600],
      props: [
        [-85, 55, 'cart'],
        [55, 55, 'supply-stack'],
        [0, 0, 'road-ruts'],
        [95, 105, 'watchpost'],
      ],
    },
    {
      id: 'north-ravine-works',
      role: 'road-repair',
      point: [1320, 760],
      props: [
        [-95, 50, 'tool-rack'],
        [45, 45, 'stacked-lumber'],
        [0, 0, 'road-patch'],
        [105, 105, 'barricade'],
      ],
    },
    {
      id: 'inspection-spur',
      role: 'administration',
      point: [1900, 1250],
      props: [
        [-90, 50, 'watchpost'],
        [50, 50, 'war-table'],
        [-10, 105, 'inspection-marker'],
        [115, 100, 'supply-stack'],
      ],
    },
    {
      id: 'checkpoint-logistics',
      role: 'military-staging',
      point: [2250, 1650],
      props: [
        [-95, 50, 'weapon-rack'],
        [45, 50, 'supply-stack'],
        [-15, 105, 'checkpoint-standard'],
        [110, 105, 'banner'],
      ],
    },
    {
      id: 'bastion-cordon',
      role: 'dragon-logistics',
      point: [3000, 2400],
      props: [
        [-90, 50, 'chain'],
        [50, 50, 'warm-brazier'],
        [-15, 105, 'chain-anchor'],
        [110, 105, 'barricade'],
      ],
    },
  ];
  const frontierDistricts = [
    {
      id: 'emberwatch-livelihood',
      role: 'controlled-civilian',
      center: [650, 620],
      props: [
        [-165, -90, 'market', 0],
        [-45, -125, 'field-kitchen', 0],
        [100, -105, 'supply-stack', 0],
        [-150, 70, 'woodpile', 0],
        [-10, 110, 'cart', 0],
        [135, 65, 'watchpost', 0],
        [70, 135, 'patched-fence', 0],
        [15, -55, 'road-patch', 0],
      ],
    },
    {
      id: 'burned-hamlet-recovery',
      role: 'rebuilding-civilian',
      center: [1240, 1080],
      props: [
        [-175, -95, 'charred-foundation', 0],
        [-70, -130, 'ash-patch', 0],
        [95, -110, 'tool-rack', 0],
        [-160, 70, 'stacked-lumber', 0],
        [-35, 120, 'broken-cart', 0],
        [140, 70, 'field-kitchen', 0],
        [55, 15, 'supply-stack', 0],
        [-105, 20, 'repair-brace', 0],
        [125, -20, 'replacement-stakes', 0],
      ],
    },
    {
      id: 'roadworks-yard',
      role: 'transport-repair',
      center: [1080, 700],
      props: [
        [-155, -75, 'cart', 0],
        [-45, -115, 'tool-rack', 0],
        [90, -95, 'stacked-lumber', 0],
        [-145, 70, 'supply-stack', 0],
        [-10, 110, 'barricade', 0],
        [125, 55, 'watchpost', 0],
        [65, 105, 'wagon-wheel', 0],
        [5, -20, 'road-ruts', 0],
      ],
    },
    {
      id: 'inspection-yard',
      role: 'occupation-administration',
      center: [1720, 1360],
      props: [
        [-150, -80, 'watchpost', 0],
        [-35, -120, 'war-table', 0],
        [95, -90, 'weapon-rack', 0],
        [-140, 70, 'supply-stack', 0],
        [-10, 110, 'training-dummy', 0],
        [125, 55, 'barricade', 0],
        [45, 20, 'inspection-marker', 0],
      ],
    },
    {
      id: 'checkpoint-support',
      role: 'military-support',
      center: [2300, 1650],
      props: [
        [-160, -85, 'command-tent', 0],
        [-45, -125, 'field-kitchen', 0],
        [100, -95, 'weapon-rack', 0],
        [-150, 75, 'bunk', 0],
        [-15, 115, 'supply-stack', 0],
        [125, 60, 'war-table', 0],
        [55, 15, 'checkpoint-standard', 0],
      ],
    },
    {
      id: 'bastion-cordon',
      role: 'air-superiority-project',
      center: [3000, 2420],
      props: [
        [-160, -80, 'flight-harness-station', 0],
        [-50, -125, 'warm-brazier', 0],
        [95, -95, 'supply-stack', 0],
        [-150, 75, 'roost', 0],
        [-15, 115, 'bone-pile', 0],
        [125, 60, 'barricade', 0],
        [35, 10, 'watchpost', 0],
        [145, -20, 'royal-flight-standard', 0],
      ],
    },
  ];

  // Dark Crown gets a dedicated political/logistical layout layer instead of relying only on generic regional dressing.
  // These remain procedural structures and road targets; they do not change combat, progression, rewards or sprite policy.
  const crownRoutes = [
    {
      id: 'frontier-return',
      role: 'administrative',
      point: [620, 220],
      travelHub: { name: 'Crown dragon platform', icon: '🐉', visibleVehicle: true },
      props: [
        [-70, 45, 'watchpost'],
        [70, 45, 'crown-banner'],
        [0, 95, 'supply-stack'],
      ],
    },
    {
      id: 'levy-road',
      role: 'labor-supply',
      point: [180, 1600],
      travelHub: { name: 'Crown levy caravan', icon: '🐎', visibleVehicle: false },
      props: [
        [55, -70, 'cart'],
        [65, 65, 'tax-post'],
        [120, 10, 'supply-stack'],
      ],
    },
    {
      id: 'military-gate',
      role: 'military',
      point: [3570, 980],
      travelHub: { name: 'Crown military transit', icon: '🚩', visibleVehicle: false },
      props: [
        [-70, 60, 'crown-banner'],
        [-90, -55, 'weapon-rack'],
        [-25, 105, 'watchpost'],
      ],
    },
    {
      id: 'ash-track',
      role: 'monster-wilds',
      point: [1650, 3580],
      props: [
        [-75, -35, 'black-rock'],
        [35, -70, 'roost'],
        [80, 45, 'ember-pit'],
      ],
    },
    {
      id: 'fortress-service',
      role: 'elite-logistics',
      point: [3570, 2480],
      travelHub: { name: 'Crown fortress convoy', icon: '📦', visibleVehicle: false },
      props: [
        [-75, -45, 'crown-banner'],
        [-20, 90, 'dark-brazier'],
        [-120, 35, 'command-tent'],
      ],
    },
  ];
  // Final authored civic composition runs after generic settlement/road dressing.
  const crownSceneLayout = {
    version: 1,
    props: {
      'settlement-major-0': [180, 230],
      'settlement-major-1': [400, 100],
      'settlement-major-2': [1040, 230],
      'settlement-major-3': [1040, 550],
      'settlement-major-4': [180, 1000],
      'settlement-major-5': [600, 1400],
      'settlement-major-6': [1040, 1400],
      'settlement-major-7': [1040, 1000],
      'settlement-major-8': [120, 360],
      'crown-layout-labor-quarter-0': [180, 550],
      'crown-layout-labor-quarter-1': [180, 1400],
      'crown-layout-labor-quarter-2': [640, 1320],
      'crown-layout-labor-quarter-3': [730, 1320],
      'crown-layout-labor-quarter-4': [690, 1120],
      'aesthetic-town-0': [180, 710],
      'world-life-civilian-0': [290, 700],
      'aesthetic-town-1': [1040, 1260],
      'aesthetic-town-2': [170, 1140],
      'aesthetic-town-3': [460, 920],
      'aesthetic-town-4': [320, 610],
      'aesthetic-town-5': [180, 810],
      'aesthetic-town-6': [320, 840],
      'aesthetic-town-7': [250, 900],
      'aesthetic-town-110': [140, 380],
      'world-life-civilian-1': [1040, 1140],
      'world-life-civilian-2': [180, 1560],
      'world-life-civilian-3': [650, 1570],
      'world-life-civilian-4': [790, 1560],
      'crown-layout-route-frontier-return-16': [820, 150],
      'crown-layout-route-frontier-return-17': [540, 150],
      'crown-layout-route-frontier-return-18': [740, 310],
      'regime-banner-crown-0': [720, 620],
      'settlement-minor-0': [740, 1870],
      'settlement-minor-1': [1020, 2140],
      'settlement-minor-2': [740, 2460],
      'settlement-minor-3': [1020, 2900],
      'settlement-minor-4': [1020, 2460],
      'settlement-minor-5': [680, 2040],
      'aesthetic-hamlet-8': [650, 1820],
      'aesthetic-hamlet-9': [1090, 2950],
      'aesthetic-hamlet-10': [960, 2010],
      'aesthetic-hamlet-11': [760, 2140],
      'aesthetic-hamlet-12': [640, 2250],
      'recovery-heat-crown-6': [2030, 2120],
      'recovery-heat-crown-7': [2290, 2120],
      'recovery-heat-crown-8': [2030, 2640],
      'recovery-heat-crown-9': [2330, 2780],
      'recovery-heat-crown-10': [1990, 2800],
      'recovery-heat-crown-11': [2350, 2920],
      'recovery-heat-crown-12': [2510, 2450],
      'recovery-heat-crown-13': [2700, 2720],
      'recovery-heat-crown-14': [2580, 2720],
      'public-lantern-crown-0': [500, 700],
      'public-lantern-crown-1': [900, 1980],
    },
    npcs: {
      supplier: [600, 950],
      recruiter: [600, 1100],
      board: [600, 750],
      rest: [600, 550],
      'service-citadel': [460, 520],
      'service-cindermaw': [740, 520],
      minor: [1030, 1840],
      shelf: [1080, 2580],
    },
    nodes: {
      'tribute-crown-crystal-shipment': [1130, 2620],
      'tribute-crown-southern-levy': [1600, 2560],
    },
    streets: [
      [
        [180, 380],
        [1040, 380],
      ],
      [
        [180, 780],
        [1130, 780],
      ],
      [
        [180, 1220],
        [1130, 1220],
      ],
      [
        [400, 180],
        [400, 1600],
      ],
      [
        [840, 180],
        [840, 1800],
      ],
      [
        [620, 220],
        [620, 380],
      ],
      [
        [180, 1600],
        [500, 1600],
        [500, 3100],
        [900, 3100],
        [900, 2800],
      ],
      [
        [500, 1800],
        [1100, 1800],
      ],
      [
        [500, 2300],
        [1260, 2300],
      ],
      [
        [900, 1800],
        [900, 2800],
      ],
      [
        [500, 2700],
        [1100, 2700],
      ],
    ],
  };
  // Dark Crown owner contract CV01/CV04: a civic court centered on the
  // existing, interactable Crownwatch rest service. Offsets are relative to
  // that service's ACTUAL collision-safe position, not an assumed map point.
  // Flat paving, seating and planters do not create gameplay water/heat sources.
  const crownCivicForecourt = Object.freeze([
    Object.freeze([0, 115, 'crown-civic-tilecourt', 'public-circulation']),
    Object.freeze([-117, 107, 'crown-sheltered-planter', 'sheltered-greenery']),
    Object.freeze([117, 107, 'crown-sheltered-planter', 'sheltered-greenery']),
    Object.freeze([-133, 165, 'crown-ceramic-bench', 'civic-rest']),
    Object.freeze([133, 165, 'crown-ceramic-bench', 'civic-rest']),
  ]);
  // Municipal water is imported through a buried clean main. Only service
  // buildings and access points are visible. Heat and wastewater stay separate.
  const crownWaterworks = [
    ['west-levy-water-inlet-service', 315, 1710, 45, 'crown-water-inlet'],
    ['crownwatch-water-tower', 1150, 545, 48, 'crown-water-tower'],
    ['ash-refuge-water-tower', 332, 2158, 45, 'crown-water-tower'],
    ['east-service-water-tower', 2890, 2670, 48, 'crown-water-tower'],
    ['public-geothermal-bathhouse', 1039, 672, 72, 'crown-bathhouse'],
    ['cool-west-bank-heat-exchanger', 1060, 895, 25, 'crown-bath-exchanger'],
    ['southwest-covered-wastewater-service', 450, 3257, 53, 'crown-wastewater-house'],
  ];
  const crownDistricts = [
    {
      id: 'labor-quarter',
      role: 'civilian-labor',
      center: [720, 900],
      props: [
        [-180, -120, 'crown-ash-house', 32],
        [-20, -145, 'crown-forgehouse', 32],
        [105, 25, 'crown-levy-yard', 0],
        [165, 105, 'bunk', 0],
        [70, -35, 'tax-post', 0],
      ],
    },
    {
      id: 'citadel-command',
      role: 'military-command',
      center: [2580, 900],
      props: [
        [-170, -85, 'crown-wall', 26],
        [-5, -30, 'crown-command-post', 0],
        [-20, 120, 'war-table', 0],
      ],
    },
    {
      id: 'cindermaw-domain',
      role: 'ash-beast-domain',
      center: [2580, 1900],
      props: [
        [-30, -25, 'ashbeast-roost-scene', 0],
        [15, 115, 'sleep-roll', 0],
        [140, 60, 'warm-brazier', 0],
      ],
    },
    {
      id: 'fortress-logistics',
      role: 'military-logistics',
      center: [3050, 2320],
      props: [
        [-15, -25, 'crown-logistics-bay', 0],
        [-155, 90, 'bunk', 0],
        [-15, 120, 'war-table', 0],
      ],
    },
    {
      id: 'fortress-approach',
      role: 'ultimate-authority',
      center: [3220, 2860],
      props: [
        [-185, -90, 'crown-wall', 26],
        [-10, -20, 'crown-fortress-checkpoint', 0],
      ],
    },
  ];

  // Field-boss supply objectives are actual Treasury raids: every required cache is kept inside the boss's Treasury.
  const supplyRooms = [
    {
      id: 'supply-vale',
      region: 'vale',
      boss: 'thorn',
      count: 2,
      entryOffset: [255, -170],
      name: "Scornfang's Treasury",
      objective: "Recover 2 caches from Scornfang's Treasury",
    },
    {
      id: 'supply-march',
      region: 'march',
      boss: 'mire',
      count: 3,
      entryOffset: [400, -600],
      name: "Mirejaw's Treasury",
      objective: "Recover 3 caches from Mirejaw's Treasury",
    },
    {
      id: 'supply-highlands',
      size: 980,
      region: 'highlands',
      boss: 'ridge',
      count: 3,
      entryOffset: [-930, -840],
      name: "Ridge Tyrant's Treasury",
      objective: "Recover 3 caches from Ridge Tyrant's Treasury",
    },
    {
      id: 'supply-crown',
      size: 1400,
      region: 'crown',
      boss: 'cindermaw',
      count: 3,
      entryOffset: [285, -185],
      name: "Cindermaw's Treasury",
      objective: "Recover 3 caches from Cindermaw's Treasury",
    },
  ];
  const treasuryWalls = {
    'supply-vale': [
      {
        id: 'stores-divider',
        axis: 'y',
        x1: 405,
        x2: 465,
        y1: 175,
        y2: 820,
        gaps: [
          [280, 420],
          [630, 770],
        ],
      },
    ],
    'supply-march': [
      {
        id: 'flood-divider',
        axis: 'x',
        x1: 185,
        x2: 835,
        y1: 435,
        y2: 495,
        gaps: [
          [285, 430],
          [635, 790],
        ],
      },
    ],
    'supply-highlands': [
      {
        axis: 'y',
        x1: 385,
        x2: 455,
        y1: 150,
        y2: 830,
        gaps: [
          [390, 555],
          [675, 790],
        ],
      },
      { axis: 'x', x1: 455, x2: 805, y1: 535, y2: 590, gaps: [[570, 690]] },
    ],
    'supply-crown': [
      {
        axis: 'y',
        x1: 420,
        x2: 480,
        y1: 145,
        y2: 830,
        gaps: [
          [285, 405],
          [635, 755],
        ],
      },
      {
        axis: 'x',
        x1: 220,
        x2: 790,
        y1: 485,
        y2: 540,
        gaps: [
          [315, 425],
          [600, 715],
        ],
      },
    ],
  };
  // Cindermaw's Treasury is a volcanic den rather than the generic supply-room rectangle.
  // Shared Interior/Agriculture administration needs real storage, circulation and a substantial Inner Vault.
  const treasuryEntry = {
    exit: { x: 60, y: 80 },
    spawn: { x: 100, y: 100 },
    party: [
      { x: 70, y: 70 },
      { x: 100, y: 70 },
      { x: 130, y: 70 },
      { x: 70, y: 100 },
      { x: 130, y: 100 },
      { x: 70, y: 130 },
    ],
  };
  const treasuryArchitecture = {
    'supply-crown': {
      version: 2,
      walkable: [
        {
          id: 'entrance-cleft',
          bounds: [40, 360, 40, 320],
        },
        {
          id: 'roost-chamber',
          bounds: [260, 620, 100, 450],
        },
        {
          id: 'hoard-chamber',
          bounds: [540, 1190, 120, 640],
        },
        {
          id: 'ash-den',
          bounds: [110, 430, 330, 820],
        },
        {
          id: 'ember-junction',
          bounds: [350, 1000, 340, 780],
        },
        {
          id: 'inner-vault',
          bounds: [620, 1310, 600, 1310],
        },
        {
          id: 'service-loop',
          bounds: [420, 700, 650, 1120],
        },
        { id: 'agricultural-stores', bounds: [110, 580, 760, 1310] },
        { id: 'distribution-gallery', bounds: [480, 1080, 480, 800] },
      ],
      partitions: [
        {
          id: 'roost-shelf',
          x1: 470,
          x2: 510,
          y1: 110,
          y2: 500,
          axis: 'y',
          gaps: [
            [230, 325],
            [405, 475],
          ],
        },
        {
          id: 'vault-gate',
          x1: 620,
          x2: 1310,
          y1: 580,
          y2: 620,
          axis: 'x',
          gaps: [
            [720, 940],
            [1100, 1280],
          ],
        },
        {
          id: 'ash-ridge',
          x1: 110,
          x2: 600,
          y1: 600,
          y2: 640,
          axis: 'x',
          gaps: [
            [210, 330],
            [455, 550],
          ],
        },
      ],
    },
    'supply-highlands': {
      version: 4,
      walkable: [
        { id: 'receiving-vestibule', bounds: [40, 430, 40, 340] },
        { id: 'guarded-household-hall', bounds: [80, 940, 240, 940] },
        { id: 'accounts-and-vault', bounds: [460, 940, 80, 680] },
      ],
      surfaces: [
        { kind: 'hearth-rug', bounds: [115, 375, 330, 565] },
        { kind: 'counting-slate', bounds: [465, 905, 275, 610] },
        { kind: 'private-rug', bounds: [115, 370, 620, 905] },
        { kind: 'rider-mats', bounds: [475, 905, 680, 910] },
      ],
      partitions: [
        {
          id: 'counting-security',
          axis: 'y',
          x1: 410,
          x2: 450,
          y1: 150,
          y2: 870,
          gaps: [
            [285, 450],
            [610, 745],
          ],
        },
        { id: 'reserve-screen', axis: 'x', x1: 450, x2: 920, y1: 620, y2: 650, gaps: [[530, 690]] },
        { id: 'counting-pier-north', axis: 'x', x1: 515, x2: 555, y1: 325, y2: 365, gaps: [] },
        { id: 'counting-pier-south', axis: 'x', x1: 530, x2: 570, y1: 495, y2: 535, gaps: [] },
      ],
    },
  };
  const treasuryCacheSpots = {
    'supply-highlands': [
      [500, 360],
      [690, 835],
      [195, 780],
    ],
    'supply-crown': [
      [860, 300],
      [270, 700],
      [1055, 1205],
    ],
  };
  // Preserve the four original Treasury slots (including the captain) in every
  // historical save; new non-reward guardians append after slot 3.
  // Crown direwolf riders maintain mixed human-and-wolf posts and tack stores.
  const treasuryGuardFormations = {
    'supply-vale': [
      {
        x: 320,
        y: 340,
        role: 'melee',
        group: 'entry',
      },
      {
        x: 530,
        y: 360,
        role: 'melee',
        group: 'stores',
      },
      {
        x: 590,
        y: 655,
        role: 'melee',
        group: 'reserve',
      },
      {
        x: 745,
        y: 590,
        group: 'command',
        name: 'Thornfang captain',
        captain: true,
      },
      {
        x: 305,
        y: 625,
        role: 'ranged',
        group: 'entry',
        name: 'Greenwood lookout guardian',
      },
      {
        x: 675,
        y: 265,
        role: 'melee',
        group: 'stores',
        name: 'Greenwood treasury guardian',
      },
      // Additional non-reward ranged posts guard Scornfang's command side
      // of the stores divider; never alter the first four legacy identities.
      {
        x: 705,
        y: 385,
        role: 'ranged',
        group: 'command',
        name: 'Greenwood command lookout',
      },
      {
        x: 705,
        y: 735,
        role: 'ranged',
        group: 'command',
        name: 'Greenwood rear lookout',
      },
    ],
    'supply-march': [
      {
        x: 320,
        y: 340,
        role: 'melee',
        group: 'entry',
      },
      {
        x: 530,
        y: 360,
        role: 'melee',
        group: 'stores',
      },
      {
        x: 590,
        y: 655,
        role: 'melee',
        group: 'reserve',
      },
      {
        x: 745,
        y: 590,
        group: 'command',
        name: 'Mirejaw captain',
        captain: true,
      },
      {
        x: 300,
        y: 645,
        role: 'ranged',
        group: 'entry',
        name: 'Marsh watch guardian',
      },
      {
        x: 690,
        y: 270,
        role: 'melee',
        group: 'stores',
        name: 'Marsh treasury guardian',
      },
      // Protect Direjaw on the captain's side of the flood divider.
      {
        x: 700,
        y: 735,
        role: 'ranged',
        group: 'command',
        name: 'Marsh command lookout',
      },
      {
        x: 840,
        y: 650,
        role: 'ranged',
        group: 'command',
        name: 'Marsh rear lookout',
      },
    ],
    'supply-highlands': [
      {
        x: 315,
        y: 370,
        role: 'melee',
        group: 'entry',
        name: 'Crown direwolf lance rider',
        mountedCrownRider: true,
      },
      {
        x: 635,
        y: 300,
        role: 'ranged',
        group: 'study',
        name: 'Crown direwolf archer',
        mountedCrownRider: true,
      },
      {
        x: 610,
        y: 700,
        role: 'melee',
        group: 'reserve',
        name: 'Crown direwolf lance rider',
        mountedCrownRider: true,
      },
      { x: 685, y: 485, group: 'household', name: 'Crag Tyrant', captain: true },
      {
        x: 670,
        y: 520,
        role: 'ranged',
        group: 'study',
        name: 'Crown direwolf archer',
        mountedCrownRider: true,
      },
      {
        x: 310,
        y: 650,
        role: 'melee',
        group: 'reserve',
        name: 'Crown direwolf lance rider',
        mountedCrownRider: true,
      },
      {
        x: 740,
        y: 740,
        role: 'ranged',
        group: 'household',
        name: 'Crown direwolf archer',
        mountedCrownRider: true,
      },
    ],
    'supply-crown': [
      {
        x: 350,
        y: 300,
        role: 'melee',
        group: 'roost',
        name: 'Ash beast treasury guardian',
      },
      {
        x: 865,
        y: 390,
        role: 'ranged',
        group: 'hoard',
        name: 'Ash beast cinder guardian',
      },
      {
        x: 300,
        y: 520,
        role: 'melee',
        group: 'ash-den',
        name: 'Ash beast treasury guardian',
      },
      {
        x: 985,
        y: 980,
        group: 'inner-vault',
        name: 'Dreadmaw',
        captain: true,
      },
      {
        x: 1020,
        y: 265,
        role: 'ranged',
        group: 'hoard',
        name: 'Ash beast hoard sentry',
      },
      {
        x: 500,
        y: 570,
        role: 'melee',
        group: 'junction',
        name: 'Ash beast levy guardian',
      },
      {
        x: 690,
        y: 700,
        role: 'ranged',
        group: 'distribution',
        name: 'Ash beast distribution sentry',
      },
      {
        x: 265,
        y: 975,
        role: 'melee',
        group: 'agriculture',
        name: 'Ash beast livestock guardian',
      },
      {
        x: 515,
        y: 1050,
        role: 'ranged',
        group: 'agriculture',
        name: 'Ash beast granary sentry',
      },
      {
        x: 1135,
        y: 1160,
        role: 'melee',
        group: 'inner-vault',
        name: 'Ash beast vault guardian',
      },
      {
        x: 770,
        y: 870,
        role: 'ranged',
        group: 'inner-vault',
        name: 'Ash beast inner-vault sentry',
      },
    ],
  };
  const treasuryDecor = {
    'supply-vale': [
      [155, 690, 'thorn-bed', 28],
      [265, 205, 'fang-trophy', 0],
      [690, 205, 'treasure-hoard', 22],
      [665, 500, 'root-table', 22],
      [175, 445, 'warm-brazier', 16],
      [785, 760, 'boss-chest', 20],
      [365, 705, 'pup-nest', 0],
      [470, 195, 'stolen-goods', 0],
      [560, 690, 'sleep-roll', 0],
      [745, 405, 'bone-pile', 0],
      [330, 460, 'game-table', 0],
      // Scornfang is a Greenwood reclamation superintendent, not simply a
      // Goblin living in Thornfang's spare den. Keep the existing comfort
      // and salvage items while making his administrative work visible.
      [805, 525, 'scribe-desk', 0, 'scornfang-reclamation-records'],
      [585, 745, 'tool-rack', 0, 'scornfang-salvage-equipment'],
      [480, 305, 'supply-stack', 0, 'scornfang-relocation-inventory'],
    ],
    'supply-march': [
      [275, 205, 'fish-rack', 18],
      [690, 205, 'reed-nest', 26],
      [665, 500, 'shell-hoard', 22],
      [105, 495, 'drift-seat', 18],
      [680, 810, 'boss-chest', 20],
      [315, 785, 'mud-nest', 0],
      [470, 205, 'fishing-net', 0],
      [562, 116, 'bone-pile', 0],
    ],
    'supply-highlands': [
      [160, 350, 'ridge-hearth', 18, 'household-hearth'],
      [240, 390, 'stone-seat', 0, 'hearth-seating'],
      [165, 520, 'ridge-game-corner', 0, 'off-duty-household'],
      [325, 480, 'ridge-supper', 0, 'household-table'],
      [660, 180, 'ridge-study', 0, 'captain-accounts'],
      [600, 460, 'stone-seat', 0, 'counting-hall-seat'],
      [760, 130, 'banner', 0, 'crown-vault-seal'],
      [790, 360, 'crown-coin-vault', 24, 'sealed-coin-inventory'],
      [205, 675, 'ridge-bed', 0, 'captain-sleeping'],
      [780, 765, 'boss-chest', 18, 'guarded-reserve'],
      [650, 790, 'weapon-rack', 0, 'rider-armory'],
      [230, 245, 'trophy-rack', 0, 'receiving-household-history'],
      [310, 775, 'crag-rest', 0, 'captain-private-rest'],
      [600, 800, 'direwolf-kennel', 0, 'mount-bedding'],
      [490, 790, 'rider-bunk', 0, 'paid-rider-lodging'],
      [790, 700, 'rider-tack-rack', 0, 'mount-tack'],
      [565, 185, 'treasury-audit-counter', 22, 'coinage-accounts-and-weights'],
      [790, 230, 'sealed-crown-consignment', 0, 'counted-portrait-crowns'],
    ],
    'supply-crown': [
      [320, 220, 'ashbeast-roost-scene', 0],
      [865, 285, 'cindermaw-hoard-scene', 0],
      [265, 590, 'cindermaw-ash-den', 0],
      [485, 470, 'ember-pit', 18],
      [935, 980, 'dreadmaw-vault-post', 0],
      [1260, 1220, 'boss-chest', 20],
      [455, 740, 'obsidian', 0],
      [265, 980, 'stolen-goods', 0],
      [365, 1140, 'ration', 0],
      [185, 1230, 'fish-rack', 18],
      [740, 440, 'fishing-net', 0],
      [680, 740, 'stolen-goods', 0],
      // Dreadmaw's established regional agriculture and Treasury supply
      // management are visible alongside Cindermaw's roost and inner vault.
      [1090, 840, 'drying-rack', 0, 'dreadmaw-agriculture-processing'],
      [1150, 650, 'feed-crate', 0, 'dreadmaw-animal-husbandry'],
      [1050, 545, 'scribe-desk', 0, 'cindermaw-welfare-inventory'],
    ],
  }; // Creature strongholds are centers of ordinary-monster life and territorial power, not resource wrappers.
  // Named sites reuse existing map destinations; unmarked holds fill quiet territory without adding map clutter.
  const creatureStrongholds = [
    {
      id: 'goblin-road-fort',
      defenseStyle: 'ruin',
      region: 'vale',
      site: 'goblin-camp',
      species: 'goblin',
      wall: 'stockade',
      guardCount: 4,
      props: [
        [-105, -55, 'lean-to'],
        [-45, -105, 'cookfire'],
        [50, -100, 'sleep-roll'],
        [110, -45, 'game-table'],
        [105, 60, 'stolen-goods'],
        [10, 110, 'training-dummy'],
        [-90, 70, 'ration'],
      ],
    },
    {
      id: 'skeleton-watch',
      defenseStyle: 'ruin',
      region: 'vale',
      center: [1820, 2260],
      species: 'skeleton',
      wall: 'stonewall',
      guardCount: 3,
      unmarked: true,
      props: [
        [-90, -55, 'grave-marker'],
        [-35, -105, 'bone-pile'],
        [55, -90, 'grave-lamp'],
        [100, -25, 'caretaker-table'],
        [70, 75, 'sleep-roll'],
        [-55, 95, 'ossuary'],
      ],
    },

    {
      id: 'mire-nest-hold',
      defenseStyle: 'habitat',
      region: 'march',
      site: 'mire-nests',
      species: 'mireling',
      wall: 'palisade',
      guardCount: 4,
      props: [
        [-105, -45, 'mud-nest'],
        [-45, -105, 'reed-nest'],
        [55, -95, 'fish-rack'],
        [110, -35, 'shell-hoard'],
        [90, 70, 'wallow'],
        [-20, 105, 'drift-seat'],
        [-95, 65, 'bone-pile'],
      ],
    },
    {
      id: 'reedbeast-wallow-hold',
      defenseStyle: 'habitat',
      region: 'march',
      center: [880, 1320],
      species: 'reedbeast',
      wall: 'palisade',
      guardCount: 3,
      unmarked: true,
      props: [
        [-100, -45, 'wallow'],
        [-35, -100, 'mud-nest'],
        [55, -90, 'fish-rack'],
        [105, -20, 'reed-nest'],
        [75, 75, 'bone-pile'],
        [-60, 95, 'fishing-net'],
      ],
    },
    {
      id: 'lantern-wraith-hold',
      relocationVersion: 1,
      reanchorSite: true,
      nightSpots: [
        [-130, -25],
        [-50, 70],
        [110, -30],
        [60, -130],
      ],
      defenseStyle: 'ruin',
      region: 'march',
      site: 'night-site',
      nightSpecies: 'wraith',
      wall: 'stonewall',
      night: true,
      props: [
        [-95, -50, 'drift-seat'],
        [-35, -105, 'grave-lamp'],
        [55, -95, 'scroll-stack'],
        [105, -25, 'caretaker-table'],
        [75, 80, 'drift-seat'],
        [-65, 90, 'cattails'],
      ],
    },

    {
      id: 'wolf-packhold',
      defenseStyle: 'ruin',
      region: 'highlands',
      site: 'wolf-den',
      reanchorSite: true,
      species: 'wolf',
      wall: 'stonewall',
      guardCount: 4,
      props: [
        [-105, -50, 'wolf-den'],
        [-45, -105, 'bone-pile'],
        [50, -95, 'sleep-roll'],
        [105, -35, 'stone-marker'],
        [85, 70, 'bone-pile'],
        [-15, 105, 'trophy-rack'],
        [-90, 65, 'heather'],
      ],
    },
    {
      id: 'ogre-hearth-fort',
      defenseStyle: 'ruin',
      region: 'highlands',
      site: 'ogre-hearth',
      species: 'ogre',
      wall: 'stonewall',
      guardCount: 4,
      props: [
        [-105, -50, 'lean-to'],
        [-45, -105, 'ridge-hearth'],
        [50, -100, 'stone-seat'],
        [110, -35, 'tool-rack'],
        [90, 70, 'game-table'],
        [-10, 110, 'ore-cart'],
        [-90, 65, 'sleep-roll'],
      ],
    },

    {
      id: 'orc-road-fort',
      defenseStyle: 'ruin',
      region: 'frontier',
      site: 'orc-bivouac',
      species: 'orc',
      wall: 'stockade',
      guardCount: 4,
      props: [
        [-105, -50, 'command-tent'],
        [-45, -105, 'field-kitchen'],
        [50, -100, 'weapon-rack'],
        [110, -35, 'sleep-roll'],
        [90, 70, 'game-table'],
        [-10, 110, 'training-dummy'],
        [-90, 65, 'supply-stack'],
      ],
    },
    {
      id: 'raider-drill-redoubt',
      defenseStyle: 'fort',
      region: 'frontier',
      center: [3050, 950],
      species: 'archer',
      wall: 'stockade',
      guardCount: 4,
      unmarked: true,
      props: [
        [-105, -50, 'lean-to'],
        [-45, -105, 'field-kitchen'],
        [50, -100, 'weapon-rack'],
        [110, -35, 'training-dummy'],
        [90, 70, 'supply-stack'],
        [-10, 110, 'sleep-roll'],
        [-90, 65, 'barricade'],
      ],
    },
    {
      id: 'stalker-cinder-hold',
      defenseStyle: 'ruin',
      region: 'frontier',
      site: 'overlook',
      nightSpecies: 'stalker',
      wall: 'stonewall',
      night: true,
      props: [
        [-95, -50, 'ash-patch'],
        [-35, -105, 'bone-pile'],
        [55, -95, 'roost'],
        [105, -25, 'ember-pit'],
        [75, 80, 'burned-log'],
        [-65, 90, 'black-rock'],
      ],
    },

    {
      id: 'ashbeast-roost-hold',
      defenseStyle: 'ruin',
      region: 'crown',
      center: [1580, 3260],
      species: 'ashbeast',
      wall: 'stonewall',
      guardCount: 4,
      unmarked: true,
      props: [
        [-105, -50, 'roost'],
        [-45, -105, 'bone-pile'],
        [50, -100, 'ember-pit'],
        [110, -35, 'obsidian'],
        [90, 70, 'sleep-roll'],
        [-10, 110, 'roost'],
        [-90, 65, 'black-rock'],
      ],
    },
    {
      id: 'crown-field-barracks-hold',
      defenseStyle: 'ruin',
      region: 'crown',
      site: 'crown-barracks',
      species: 'crownguard',
      wall: 'stonewall',
      guardCount: 4,
      props: [
        [-105, -50, 'command-tent'],
        [-45, -105, 'field-kitchen'],
        [50, -100, 'weapon-rack'],
        [110, -35, 'bunk'],
        [90, 70, 'supply-stack'],
        [-10, 110, 'training-dummy'],
        [-90, 65, 'war-table'],
        [170, 110, 'forge'],
        [190, -120, 'bunk'],
      ],
    },
    {
      id: 'crown-toll-redoubt',
      defenseStyle: 'ruin',
      region: 'crown',
      center: [3370, 1820],
      species: 'crownguard',
      wall: 'stonewall',
      guardCount: 3,
      unmarked: true,
      props: [
        [-105, -50, 'command-tent'],
        [-45, -105, 'weapon-rack'],
        [55, -95, 'bunk'],
        [110, -30, 'supply-stack'],
        [85, 75, 'war-table'],
        [-55, 100, 'training-dummy'],
      ],
    },
  ];

  // Optional occupied interiors consolidate weak overlapping landmarks. They intentionally have no boss, captive, quest reward or gatherable resource yet.
  // Five optional, one-time collectible combat manuals. No new side bosses,
  // objectives, population edits or resource gathering. Names/copy stay easy
  // to revise without touching critical gameplay ownership.
  const criticalCodices = Object.freeze({
    'side-vale-cellars': Object.freeze({ name: "The Art of Misdirection", nameEs: "El arte del engaño",
      x: 710, y: 630, description: "Goblin notes on distractions and the decisive opening.", descriptionEs: "Apuntes goblin sobre distracciones y el instante decisivo." }),
    'side-march-watchhouse': Object.freeze({ name: "The Waterline Gambit", nameEs: "La táctica de la línea de agua",
      x: 735, y: 635, description: "A damaged watch manual on footing and timing in wet combat.", descriptionEs: "Un manual de guardia deteriorado sobre equilibrio y ritmo en terrenos inundados." }),
    'side-highlands-signal': Object.freeze({ name: "The Measured Blow", nameEs: "El golpe medido",
      x: 665, y: 640, description: "A working ledger on weight, timing and leverage.", descriptionEs: "Un cuaderno práctico sobre peso, ritmo y palanca." }),
    'side-frontier-shrine': Object.freeze({ name: "The Feigned Opening", nameEs: "La apertura fingida",
      x: 680, y: 640, description: "A field-training folio kept among garrison drills.", descriptionEs: "Un folio de adiestramiento guardado entre los ejercicios de la guarnición." }),
    'side-crown-foundry': Object.freeze({ name: "The Final Adjustment", nameEs: "El último ajuste",
      x: 835, y: 1230, description: "An armorer's manual beside the foundry repair benches.", descriptionEs: "Un manual de armería junto a los bancos de reparación de la fundición." }),
  });
  // Provisional tuning, dormant until player-critical sessions are enabled.
  const criticalCodexBalance = Object.freeze({ perBook: 0.02, rogueExtra: 0.01, volumes: 5 });
  const sideDungeons = [
    {
      id: 'side-vale-cellars',
      region: 'vale',
      site: 'den-ruins',
      name: 'Old Orchard Cellars',
      size: 1100,
      enemyCount: 6,
      theme: 'cellar',
      species: 'goblin',
      lore: "These old fruit cellars now shelter Goblin families who came to Greenwood with Scornfang as his paid workforce. As work on the winter estate and changes at the Crypt progressed, the families moved into these old quarters. Here they keep bedrolls, games and nests for their young. Their preserves were bought with wages, not stolen.",
      decor: [
        [190, 210, 'crate'],
        [300, 230, 'ration'],
        [430, 190, 'purchased-preserves'],
        [670, 220, 'root-table'],
        [830, 240, 'thorn-bed'],
        [230, 520, 'sleep-roll'],
        [390, 560, 'pup-nest'],
        [620, 520, 'bone-pile'],
        [815, 565, 'warm-brazier'],
        [360, 835, 'crate'],
        [700, 830, 'game-table'],
        [175, 730, 'sleep-roll'],
        [835, 780, 'sleep-roll'],
      ],
      walls: [
        [470, 180, 28],
        [470, 260, 28],
        [470, 340, 28],
        [470, 720, 28],
        [470, 800, 28],
        [470, 880, 28],
        [760, 440, 28],
        [840, 440, 28],
      ],
      traps: [
        [350, 405, 'spikes'],
        [575, 405, 'spikes'],
        [690, 700, 'seal'],
      ],
    },
    {
      id: 'side-march-watchhouse',
      region: 'march',
      site: 'watch',
      name: 'Drowned Watchhouse',
      size: 1100,
      enemyCount: 8,
      theme: 'flooded',
      species: 'reedbeast',
      lore: 'The watchhouse is partly flooded. Reed Beasts nest above the waterline, among fish racks and piles of shells. They have made shelter of the old military building.',
      decor: [
        [180, 210, 'fish-rack'],
        [300, 220, 'fishing-net'],
        [455, 210, 'reed-nest'],
        [700, 215, 'shell-hoard'],
        [835, 235, 'drift-seat'],
        [210, 540, 'mud-nest'],
        [390, 570, 'wallow'],
        [635, 535, 'water'],
        [820, 560, 'sleep-roll'],
        [330, 835, 'bone-pile'],
        [720, 825, 'reed-nest'],
        [175, 745, 'mud-nest'],
      ],
      walls: [
        [455, 180, 28],
        [455, 260, 28],
        [455, 340, 28],
        [455, 760, 28],
        [455, 840, 28],
        [720, 455, 28],
        [800, 455, 28],
      ],
      traps: [
        [315, 410, 'seal'],
        [600, 410, 'jet'],
        [710, 720, 'seal'],
      ],
    },
    {
      id: 'side-highlands-signal',
      region: 'highlands',
      site: 'lookout',
      name: 'Old Signal Keep',
      size: 1100,
      enemyCount: 10,
      theme: 'keep',
      species: 'ogre',
      lore: 'The Old Signal Keep is old, but its warning station still works. Ogre households gather around the hearth after their shifts. The mining gear is professional equipment, well maintained and supplied through the Crown; the stone seats and game table are theirs to use when work is done.',
      decor: [
        [180, 215, 'ridge-hearth'],
        [305, 210, 'weapon-rack'],
        [455, 225, 'stone-seat'],
        [690, 210, 'trophy-rack'],
        [835, 235, 'tool-rack'],
        [210, 550, 'ridge-bed'],
        [390, 555, 'game-table'],
        [640, 535, 'ore-cart'],
        [825, 565, 'bone-pile'],
        [335, 835, 'stone-marker'],
        [720, 825, 'supply-stack'],
        [170, 755, 'sleep-roll'],
        [835, 735, 'ration'],
        // An active warning beacon and Crown-serviced mining instruments.
        [785, 315, 'active-signal-beacon'],
        [785, 660, 'crown-maintained-tools'],
      ],
      walls: [
        [430, 180, 30],
        [430, 260, 30],
        [430, 340, 30],
        [430, 760, 30],
        [430, 840, 30],
        [730, 455, 30],
        [810, 455, 30],
      ],
      traps: [
        [315, 420, 'spikes'],
        [600, 420, 'jet'],
        [705, 715, 'spikes'],
      ],
    },
    {
      id: 'side-frontier-shrine',
      region: 'frontier',
      site: 'shrine',
      name: 'Ruined Shrine',
      size: 1100,
      enemyCount: 12,
      theme: 'shrine',
      species: 'orc',
      lore: 'The Orcs use the old shrine as a barracks, yet they continue to care for its surviving ritual furniture. They cook, drill and play games around it. Among the papers here are memoranda bearing Scornfang’s name, suggesting someone beyond the Frontier has taken an interest in preserving the site.',
      decor: [
        [180, 215, 'ritual-table'],
        [315, 210, 'field-kitchen'],
        [455, 220, 'weapon-rack'],
        [690, 210, 'scornfang-memoranda'],
        [835, 235, 'training-dummy'],
        [210, 550, 'sleep-roll'],
        [390, 555, 'game-table'],
        [640, 535, 'bone-pile'],
        [825, 565, 'command-tent'],
        [335, 835, 'supply-stack'],
        [720, 825, 'cookfire'],
        [170, 755, 'bunk'],
        [835, 760, 'bunk'],
        // Maintained shrine furniture is deliberately distinct from war stores.
        [240, 305, 'protected-ritual-furnishings'],
      ],
      walls: [
        [445, 180, 30],
        [445, 260, 30],
        [445, 340, 30],
        [445, 760, 30],
        [445, 840, 30],
        [735, 455, 30],
        [815, 455, 30],
      ],
      traps: [
        [315, 420, 'jet'],
        [600, 420, 'seal'],
        [710, 715, 'jet'],
      ],
    },
    {
      id: 'side-crown-foundry',
      region: 'crown',
      site: 'foundry',
      name: 'The Crown Foundry',
      size: 1600,
      // Axial masonry spans, shared by the isometric artist and collision.
      // A broad eastbound freight lane returns via the central inspection bay.
      masonry: [
        [520,40,520,205], [520,395,520,520],
        [980,40,980,205], [980,395,980,520],
        [40,520,190,520], [380,520,700,520], [890,520,1110,520],
        [40,985,205,985], [390,985,710,985], [895,985,1190,985], [1380,985,1560,985],
        [520,520,520,670], [520,850,520,1150], [520,1330,520,1560],
        [1010,520,1010,670], [1010,850,1010,1150], [1010,1330,1010,1560],
        [40,1250,200,1250], [360,1250,520,1250],
      ],
      enemyCount: 14,
      theme: 'foundry',
      species: 'crownguard',
      lore: "Warm air escapes the foundry flues. Inside, Crownguards defend the furnaces and the finished stock.",
      decor: [
        [1100,155,'forge'], [655,130,'supply-stack'], [605,1120,'weapon-rack'],
        [155,655,'war-table'], [130,1350,'bunk'], [1425,425,'ember-pit'],
        [125,1080,'field-kitchen'], [1120,1100,'crown-foundry-cooling-rack'],
        [630,895,'crown-foundry-stock-bay'], [360,890,'training-dummy'],
        [430,620,'crown-banner'], [260,1350,'bunk'], [390,1350,'bunk'],
      ],
      walls: [[440,155,30],[620,435,30],[905,435,30],[1100,425,30],
        [1100,905,30],[915,1380,30],[425,1150,30]],
      traps: [[790,300,'jet'],[1260,590,'seal'],[1280,1235,'jet'],[795,940,'seal']],
      fittings: [
        [860,135,'supply-stack'], [770,440,'supply-stack'], [330,1100,'war-table'],
        [630,1365,'weapon-rack'], [700,1170,'war-table'], [935,605,'crown-foundry-stock-bay'],
        [1130,1420,'crown-foundry-cooling-rack'], [1440,1420,'weapon-rack'],
        [1425,815,'forge'], [1450,600,'crown-foundry-yard-flue'],
      ],
    },
  ];

  // A maintained industrial process inside the existing side dungeon.
  // Generic input/output is intentional: no unapproved product, recipes,
  // crafting economy, renamed site, added enemy or worker dialogue.
  const crownFoundryStations = [
    ['receiving', 325, 145, 'crown-foundry-receiving', 'stock-in'],
    ['furnace', 1320, 175, 'crown-foundry-furnace', 'heat-tending'],
    ['forming', 1180, 685, 'crown-foundry-forming', 'hot-forming'],
    ['finishing', 1430, 1120, 'crown-foundry-finishing', 'cool-and-inspect'],
    ['dispatch', 135, 420, 'crown-foundry-dispatch', 'stock-out'],
  ];
  // Both courts use their REAL placed heatwork props for pedestrian/freight
  // circulation, never nominal static coordinates or new lava crossings.
  // These local links join existing works and roads, not isolated regions.
  const crownIndustrialLinks = [
    ['east-intake-to-glass', 0, 1],
    ['east-glass-to-distribution', 1, 4],
    ['south-intake-to-glass', 6, 7],
    ['south-glass-to-drying', 7, 9],
    ['south-drying-to-foundry', 9, 'foundry'],
    ['south-drying-to-kiln', 9, 10],
    ['south-kiln-to-distribution', 10, 11],
    ['washhouse-service', 13, 14],
  ];
  // Freight dressing follows the placed heatworks or Crystal Deposit landmark.
  // These environmental objects are not resources, recipes or new economy.
  const crownIndustrialFreight = Object.freeze([
    Object.freeze(['east-receiving', 1, -110, 95, 'crown-foundry-yard-loading']),
    Object.freeze(['east-cooling', 3, 115, 100, 'crown-foundry-cooling-rack']),
    Object.freeze(['south-receiving', 7, 110, -95, 'crown-foundry-yard-loading']),
    Object.freeze(['south-shipping', 9, 115, 100, 'crown-foundry-yard-shipping']),
    Object.freeze(['south-protected-stock', 10, 145, -85, 'crown-foundry-stock-bay']),
    Object.freeze(['crystal-sorting', 'shelf', -110, -60, 'crown-crystal-sorting']),
    Object.freeze(['crystal-storage', 'shelf', -110, 190, 'crown-foundry-stock-bay']),
    Object.freeze(['crystal-dispatch', 'shelf', 130, -50, 'crown-foundry-yard-loading']),
  ]);
  // N1a: inspectable evidence belongs to real scene positions, not generic
  // dungeon entrances. IDs do not replace quests, loot or mechanical triggers.
  const narrativeSceneInspections = {
    citadel: [
      {
        id: 'veyra-private-quarters',
        name: 'Veyra’s private quarters',
        x: 2028,
        y: 2580,
        icon: '🪞',
        narrativeId: 'D04',
      },
    ],
    'side-vale-cellars': [
      {
        id: 'goblin-paid-preserves',
        name: 'Purchased preserves',
        x: 350,
        y: 310,
        presentation: 'goblin-resident',
        icon: '🍯',
        narrativeId: 'I01',
      },
    ],
    'side-highlands-signal': [
      {
        id: 'signal-working-beacon',
        name: 'Working signal station',
        x: 770,
        y: 350,
        icon: '🔥',
        narrativeId: 'I03',
      },
    ],
    'side-frontier-shrine': [
      {
        id: 'scornfang-shrine-records',
        name: 'Scornfang memoranda',
        x: 690,
        y: 275,
        icon: '📜',
        narrativeId: 'I04',
      },
    ],
  };

  const miniPlans = [
    { field: 'Orchard den stockade', resource: 'Woodland cache ruins', theme: 'stockade' },
    { field: 'Mirejaw island redoubt', resource: 'Stranded wagon enclosure', theme: 'palisade' },
    { field: 'Mountain watchtower yard', resource: 'Crown ore workings', theme: 'stonewall' },
    { field: 'Warlord checkpoint', resource: 'Ruined shrine courtyard', theme: 'stonewall' },
    {
      field: "Cindermaw's roosting compound",
      resource: 'Crown Foundry works',
      theme: 'stonewall',
    },
  ];
  const quest = (kind, target, sites = []) => ({ kind, target, sites });
  const explore = (sites, minSites = 3) => ({
    ...quest('sites', null, sites),
    minSites,
  });
  // Indexed by persistent quest and location IDs, independent of display language.
  const greenwoodCards = {
    "quest-1": {
      "title": [
        "For the Satisfaction of It",
        "Por darnos el gusto"
      ],
      "story": [
        "Scornfang brought the goblins to move what was in the old Crypt. The Lifebinder brought his skeletons to help turn it into a house. I’ll admit I’ve made a good living since the work started. I’d still pay to see somebody give a few of them a good beating.",
        "Scornfang trajo a los goblins para sacar lo que había en la vieja Cripta. El Lifebinder trajo a sus esqueletos para ayudar a convertirla en una casa. A mí, desde que empezó la obra, me ha ido bastante bien. De todas maneras, yo pago por ver que les den una buena zurra a unos cuantos."
      ],
      "goal": [
        "Defeat 5 outdoor enemies in Greenwood.",
        "Derrota a 5 enemigos en el exterior de Greenwood."
      ]
    },
    "quest-2": {
      "title": [
        "First in Line",
        "Los primeros de la cola"
      ],
      "story": [
        "We tried getting up earlier than the goblins. That was before we found out they were paying the skeletons to do their shopping. What time do you suggest we get up to beat somebody who doesn’t go to bed?",
        "Probamos levantarnos antes que los goblins. Eso fue antes de enterarnos de que les pagaban a los esqueletos para que les hicieran los mandados. ¿A qué hora se supone que uno tiene que levantarse para ganarle a alguien que no se acuesta?"
      ],
      "goal": [
        "Clear Scornfang’s Treasury courtyard and interior guards. Recover both caches for distribution in Millhaven.",
        "Despeja el patio y el interior del Tesoro de Scornfang. Recupera los dos alijos para repartir las provisiones en Millhaven."
      ]
    },
    "quest-4": {
      "title": [
        "A New Pair of Eyes",
        "Un par de ojos nuevos"
      ],
      "story": [
        "When I do my shopping in Millhaven, I’m lucky if I come home with any change. A skeleton does the goblins’ shopping and comes home with a new pair of eyes. I wonder if the goblins need anybody else.",
        "Cuando hago los mandados en Millhaven, con suerte me sobra algún menudo. Un esqueleto les hace los mandados a los goblins y vuelve con un par de ojos nuevos. Voy a ver si los goblins necesitan a alguien más."
      ],
      "goal": [
        "Visit Mill bridge and the merchant wagon to the Flooded Marches.",
        "Visita el puente del molino y la carreta de mercaderes que va a Flooded Marches."
      ]
    },
    "quest-5": {
      "title": [
        "A Winter Residence",
        "Una residencia de invierno"
      ],
      "story": [
        "The people of Greenwood went to Dreadmaw because nobody wanted to eat the fruit from the old orchard anymore. They got a new orchard. How the Dark Lord ended up with a winter residence out of the whole affair takes a little longer to explain.",
        "La gente de Greenwood acudió a Dreadmaw porque ya nadie quería comerse la fruta de los viejos huertos. Consiguieron que les hicieran uno nuevo. Cómo fue que de todo ese asunto salió una residencia de invierno para el Dark Lord ya lleva un poco más de explicación."
      ],
      "goal": [
        "Visit Gardener Hamlet, the southern footbridge, Thornfang’s Homestead, the estate gardens and the Forest Crypt entrance.",
        "Visita Gardener Hamlet, el puente peatonal del sur, la casa de Thornfang, los jardines de la residencia y la entrada de la Cripta del Bosque."
      ]
    }
  };
  const greenwoodReadings = {
    "board": {
      "quest": "quest-1",
      "body": [
        "Take this notice down and we’ll hand out copies all over Greenwood. Imagine what it would cost the Crown to keep a man at every board. And what would they do about the leaflets?",
        "Si quitan el anuncio, repartimos copias por todo Greenwood. Imagínate lo que le costaría a la Corona poner un hombre en cada tablón. ¿Y qué hacen con las hojas sueltas?"
      ]
    },
    "goblin-camp": {
      "quest": "quest-1",
      "body": [
        "The goblins came here for a paying job. Their families settled in the old fruit cellars, right next to the place they were going to work.",
        "Los goblins vinieron a trabajar por un sueldo. Sus familias se instalaron en las antiguas bodegas de los huertos, al lado mismo de donde iban a trabajar."
      ]
    },
    "supplier": {
      "quest": "quest-2",
      "body": [
        "By the time the market opens, the skeletons are already there. The goblins get first pick at the best prices. Those of us who come later pay more for what’s left.",
        "Cuando abre el mercado ya los esqueletos están ahí. Los goblins se llevan lo mejor al mejor precio. Los que llegamos después pagamos más por lo que queda."
      ]
    },
    "supply-entrance": {
      "quest": "quest-2",
      "body": [
        "The Crown sends Scornfang the money to pay his crews. That money comes from outside Greenwood. Our groceries and theirs come from the same market.",
        "La Corona le manda a Scornfang el dinero para pagarles a sus cuadrillas. Ese dinero viene de fuera de Greenwood. La comida de ellos y la nuestra sale del mismo mercado."
      ]
    },
    "bridge-north": {
      "quest": "quest-4",
      "body": [
        "Two red stones, two green ones. I thought they were for earrings. Then I tried to remember the last time I’d seen a skeleton with ears.",
        "Dos piedras rojas y dos verdes. Pensé que eran para hacer aretes. Después me puse a pensar cuándo fue la última vez que vi a un esqueleto con orejas."
      ]
    },
    "outbound": {
      "quest": "quest-4",
      "body": [
        "If you’re going to Reedport, ask how to get to Lantern Shore. The Lantern Wraiths can tell you when the next shipment of imported robes is due. If you want one, I’d get there before they do.",
        "Si vas a Reedport, pregunta cómo llegar a Lantern Shore. Los Lantern Wraiths te saben decir cuándo llega el próximo cargamento de túnicas importadas. Si quieres una, más vale que llegues antes que ellos."
      ]
    },
    "minor": {
      "quest": "quest-5",
      "body": [
        "There used to be a graveyard where you see the gardens now. Scornfang and his goblins took care of the dead, which, as you probably know by now, is what they do for a living. The Lifebuilder and his boys did most of the heavy work.\n\nThornfang was asked to make a survey of the plants native to Greenwood. The Dark Lord himself went through the list and picked the ones he wanted in his garden.\n\nYou’d be surprised how often I have to explain to visitors that I had very little to do with the selection.",
        "Donde ves ahora los jardines había un cementerio. Scornfang y sus goblins se ocuparon de los muertos que, como ya debes saber a estas alturas, es a lo que se dedican. El Lifebuilder y sus muchachos hicieron la mayor parte del trabajo pesado.\n\nA Thornfang le encargaron hacer un inventario de las plantas autóctonas de Greenwood. El propio Dark Lord revisó la lista y escogió las que quería en su jardín.\n\nTe sorprendería la cantidad de veces que he tenido que explicarles a los visitantes que yo tuve muy poco que ver con la selección."
      ]
    },
    "bridge-south": {
      "quest": "quest-5",
      "body": [
        "There was the smell, of course. And the bats. Try convincing somebody the fruit is perfectly good after you’ve told them where you kept them.",
        "Entre el mal olor y los murciélagos, imagínate. Ahora ve y convence a alguien de que se coma la fruta después de explicarle dónde la guardabas."
      ]
    },
    "homestead": {
      "quest": "quest-5",
      "body": [
        "A scout’s badge, a whistle and scratches on the rail just about level with a hound’s teeth. Thornfang was a Crown scout before he took charge of security at the winter residence.",
        "Una insignia de explorador, un silbato y unos arañazos en la baranda, a la altura de los dientes de un perro. Thornfang fue explorador de la Corona antes de ocuparse de la seguridad de la residencia."
      ]
    },
    "gardens": {
      "quest": "quest-5",
      "body": [
        "Dreadmaw arranged relief for the growers and helped establish the new orchard. He also suggested to the Dark Lord that he might like to spend the winter here. The rest of the project was the Dark Lord’s own idea.",
        "Dreadmaw consiguió ayuda para los agricultores y contribuyó a que se hiciera el nuevo huerto. También le sugirió al Dark Lord que quizás le gustaría pasar el invierno aquí. El resto del proyecto se le ocurrió al propio Dark Lord."
      ]
    },
    "crypt-exterior": {
      "quest": "quest-5",
      "body": [
        "The Lifebinder is adapting the underground rooms while construction continues above them. Before the Dark Lord could have guests, somebody had to move the people already buried here. That was part of Scornfang’s job as Superintendent of Reclamation.",
        "El Lifebinder está adaptando las salas subterráneas mientras la obra continúa en la superficie. Antes de que el Dark Lord pudiera recibir visitas había que trasladar a los que ya estaban enterrados aquí. Esa era una de las responsabilidades de Scornfang, el encargado de recuperar y conservar lo que había en la Cripta."
      ]
    }
  };
  const estateLabels = {
    "minor": [
      "Gardener Hamlet",
      "Gardener Hamlet"
    ],
    "bridge-south": [
      "Southern footbridge",
      "Puente peatonal del sur"
    ],
    "homestead": [
      "Thornfang’s Homestead",
      "Casa de Thornfang"
    ],
    "gardens": [
      "Estate gardens",
      "Jardines de la residencia"
    ],
    "crypt-exterior": [
      "Forest Crypt entrance",
      "Entrada de la Cripta del Bosque"
    ]
  };
  const marchCards = {
    "quest-7": {
      "title": [
        "Unsafe Crossings",
        "Cruces peligrosos"
      ],
      "story": [
        "Help make the marshes safer for everyone.",
        "Ayuda a que las marismas sean más seguras para todos."
      ],
      "goal": [
        "Defeat 6 Reed Beasts outdoors in the Flooded Marches.",
        "Derrota a 6 Reed Beasts al aire libre en las Marismas."
      ]
    },
    "quest-10": {
      "title": [
        "Shadows After Sundown",
        "Sombras después del anochecer"
      ],
      "story": [
        "Help keep Lantern Shore safe after dark.",
        "Ayuda a mantener la seguridad en Lantern Shore por la noche."
      ],
      "goal": [
        "Visit Lantern Shore at night and defeat 2 Lantern Wraiths in the Marches.",
        "Visita Lantern Shore de noche y derrota a 2 Lantern Wraiths en las Marismas."
      ]
    }
  };
  const marchReadings = {
    "camp-work": {
      "title": [
        "Two crocodiles",
        "Dos cocodrilos"
      ],
      "body": [
        "Something was eating the Reed Beasts’ eggs and their young. You should have heard what they had to say about Mirejaw and Direjaw. What good were two grown crocodiles if they couldn’t take care of a problem like that?\n\nWell, they did.",
        "Algo se estaba comiendo los huevos y las crías de los Reed Beasts. Había que oírlos hablar de Mirejaw y Direjaw. ¿Para qué servían dos cocodrilos tan grandes si no podían resolver un problema como ese?\n\nBueno, lo resolvieron."
      ]
    },
    "watch": {
      "title": [
        "Above the waterline",
        "Hasta donde sube el agua"
      ],
      "body": [
        "Just above the waterline, between the fish racks and the piles of shells, you can count the nests. If you want to count the eggs, you’ll have to take that up with the parents.",
        "Un poco más arriba de donde llega el agua, entre los secaderos de pescado y los montones de conchas, puedes contar los nidos. Si quieres contar los huevos, eso ya tienes que discutirlo con los padres."
      ]
    },
    "night-site": {
      "title": [
        "Imported robes",
        "Túnicas importadas"
      ],
      "body": [
        "If you’re going to sell a Lantern Wraith an imported robe, you’d better know how much it costs where they make it. He does. What did you think he was studying at the Archive?",
        "Si vas a venderle una túnica importada a un Lantern Wraith, más vale que sepas cuánto cuesta en el país de origen. Él lo sabe. ¿Qué tú creías que estaba estudiando en el Archivo?"
      ]
    },
    "outbound": {
      "title": [
        "The other way",
        "En sentido contrario"
      ],
      "body": [
        "The Lantern Wraiths came the other way, from Ironroot. Between the mines and the mint they couldn’t stand it there anymore. You still want to go?",
        "Los Lantern Wraiths hicieron el viaje al revés. Vinieron de Ironroot. Entre las minas y la casa de la moneda ya no había quien aguantara aquello. ¿Tú todavía quieres ir?"
      ]
    },
    "archive-relief": {
      "title": [
        "A little farther away",
        "Un poquito más lejos"
      ],
      "body": [
        "The Keeper is delighted to have the Lantern Wraiths help him with his records. He’d be even happier if they kept their lanterns a little farther from the paper. It took long enough to get it dry.",
        "Al Guardián le encanta que los Lantern Wraiths lo ayuden con los registros. Eso sí, que aparten un poquito el farol de la hoja. Con el trabajo que ha costado secarla."
      ]
    }
  };
  const regionalCards = {
    "quest-9": {
      "title": [
        "Hidden Provisions",
        "Provisiones ocultas"
      ],
      "story": [
        "Mirejaw has provisions at the landing. The fishermen would like to take some home. They’ll have to get past Direjaw and his guards.",
        "Mirejaw tiene provisiones en el embarcadero. Los pescadores quisieran llevarse unas cuantas para sus casas. Primero hay que pasar por donde están Direjaw y sus guardias."
      ],
      "goal": [
        "Clear the guards and recover 3 caches from Mirejaw’s Treasury.",
        "Elimina a los guardias y recupera 3 alijos del Tesoro de Mirejaw."
      ]
    },
    "quest-11": {
      "title": [
        "Beyond the Main Road",
        "Más allá del camino principal"
      ],
      "story": [
        "How far does Mirejaw’s territory extend? Ask the fishermen of Reedport and Fisher Camp where they fish. They fish outside it.",
        "¿Hasta dónde llegan los dominios de Mirejaw? Pregúntales a los pescadores de Reedport y de Fisher Camp dónde pescan. Pescan fuera de sus dominios."
      ],
      "goal": [
        "Find the nesting bank and two other marked sites in the Marches.",
        "Localiza la orilla donde anidan las criaturas y otros dos lugares señalados de las Marismas."
      ]
    },
    "quest-13": {
      "title": [
        "Ore Workers at Risk",
        "Mineros en peligro"
      ],
      "story": [
        "A wagonload of silver is worth guarding. So are the people who have to travel these roads every day to get the silver out of the mountain.",
        "Vale la pena proteger una carreta cargada de plata. También a la gente que tiene que pasar por estos caminos todos los días para sacarla de la montaña."
      ],
      "goal": [
        "Visit the timber haul crossing and defeat 7 enemies outdoors in Ironroot.",
        "Visita el paso por donde transportan la madera y derrota a 7 enemigos al aire libre en Ironroot."
      ]
    },
    "quest-15": {
      "title": [
        "The Master's Reserve",
        "La reserva del amo"
      ],
      "story": [
        "How much does it cost to keep a mounted guard? I was thinking of the soldiers’ wages until I saw the size of the wolves they have to feed.",
        "¿Cuánto costará mantener una guardia montada? Yo estaba pensando en el sueldo de los soldados hasta que vi el tamaño de los lobos que hay que alimentar."
      ],
      "goal": [
        "Clear the guards and recover 3 caches from Ridge Tyrant’s Treasury.",
        "Elimina a los guardias y recupera 3 alijos del Tesoro de Ridge Tyrant."
      ]
    },
    "quest-16": {
      "title": [
        "Whose Mountain?",
        "¿De quién es esta montaña?"
      ],
      "story": [
        "I imagine Garun could tell you a great deal about the structure of this mountain. If you want to know what it’s like to live here, take a look around the hearth when the Ogres get off work.",
        "Me imagino que Garun podría explicarte en detalle cómo está formada la montaña. Si quieres saber cómo se vive aquí, date una vuelta por el campamento de los ogros cuando terminen de trabajar."
      ],
      "goal": [
        "Find the Ogre hearth and two other marked sites in Ironroot.",
        "Localiza la hoguera de los ogros y otros dos lugares señalados de Ironroot."
      ]
    },
    "quest-17": {
      "title": [
        "Follow the Crowns",
        "Sigue las coronas"
      ],
      "story": [
        "Have you ever stopped to look at a crown before spending it? You’ve probably seen more portraits of the Dark Lord than of anybody else in the kingdom.",
        "¿Alguna vez te has detenido a mirar una corona antes de gastarla? Probablemente has visto más retratos del Dark Lord que de cualquier otra persona en el reino."
      ],
      "goal": [
        "Visit the Stonecross ore vein and the caravan stand.",
        "Visita la veta de Stonecross y la parada de la caravana."
      ]
    },
    "quest-19": {
      "title": [
        "An Army Needs Supplies",
        "Un ejército necesita suministros"
      ],
      "story": [
        "You can follow the army’s supply line without asking a single soldier for directions. Find the wagons in the repair yard. Follow the road across the guarded bridge to the convoy.",
        "Puedes seguir la ruta de los suministros sin pedirle indicaciones a un solo soldado. Busca las carretas en el taller. Sigue el camino que cruza el puente vigilado y llegarás al convoy."
      ],
      "goal": [
        "Visit the convoy, guarded ravine bridge and occupied checkpoint in any order.",
        "Visita el convoy, el puente vigilado del barranco y el puesto de control ocupado en cualquier orden."
      ]
    },
    "quest-21": {
      "title": [
        "Roads Still Contested",
        "Caminos todavía disputados"
      ],
      "story": [
        "Caravans are getting through to Emberwatch again. If that’s all you heard about the road, you might be tempted to make the trip alone.",
        "Las caravanas ya están llegando de nuevo a Emberwatch. Si eso fuera lo único que te contaran del camino, a lo mejor hasta te animabas a ir solo."
      ],
      "goal": [
        "Visit the burned forest crossing and defeat 8 enemies outdoors in the Frontier.",
        "Visita el paso del bosque quemado y derrota a 8 enemigos al aire libre en la Frontera."
      ]
    },
    "quest-22": {
      "title": [
        "Rebuilding Under Guard",
        "Reconstrucción bajo vigilancia"
      ],
      "story": [
        "Somebody has planted a garden beside a burned house. I wonder what they’ll be eating from it in a few months.",
        "Alguien sembró un huerto al lado de una casa quemada. Me gustaría saber qué estarán comiendo de ahí dentro de unos meses."
      ],
      "goal": [
        "Reach Burned Hamlet and two other marked sites in the Frontier.",
        "Llega a la aldea quemada y a otros dos lugares señalados de la Frontera."
      ]
    },
    "quest-23": {
      "title": [
        "A Different Kind of Flight",
        "Otra clase de vuelo"
      ],
      "story": [
        "You can already fly to Dark Crown. I mention it because if you’ve heard how much work is left to do at Abyss Bastion, you might think you have a long wait ahead of you.",
        "Ya puedes ir volando a Dark Crown. Te lo aclaro porque, si te han contado todo lo que falta por hacer en Abyss Bastion, a lo mejor piensas que la espera va para largo."
      ],
      "goal": [
        "Visit the passenger landing across the southern bridge.",
        "Visita el embarcadero de pasajeros al otro lado del puente sur."
      ]
    },
    "quest-25": {
      "title": [
        "Hostile Ground",
        "Terreno hostil"
      ],
      "story": [
        "Try looking at these roads from the point of view of somebody who has to get to work in the morning. You’re busy figuring out how to get past the lava and the Ash beasts. They have to make the trip home too.",
        "Imagínate por un momento que trabajas aquí. Tú estás pensando cómo pasar entre la lava y las bestias de ceniza. Al que sale a trabajar por la mañana todavía le queda el viaje de regreso."
      ],
      "goal": [
        "Visit the lava ridge bridge and defeat 8 enemies outdoors in Dark Crown.",
        "Visita el puente de la cresta de lava y derrota a 8 enemigos al aire libre en Dark Crown."
      ]
    },
    "quest-27": {
      "title": [
        "Dreadmaw's Duty",
        "El deber de Dreadmaw"
      ],
      "story": [
        "When I heard that Dreadmaw guarded the Inner Vault, I imagined he had quite a job. Then I found out who had to see to it that all five provinces were fed.",
        "Cuando me dijeron que Dreadmaw custodiaba la cámara interior, pensé que bastante trabajo tenía ya. Después me enteré de quién se ocupaba de que comieran las cinco provincias."
      ],
      "goal": [
        "Clear the guards and recover 3 caches from Cindermaw’s Treasury.",
        "Elimina a los guardias y recupera 3 alijos del Tesoro de Cindermaw."
      ]
    },
    "quest-28": {
      "title": [
        "The Machinery of Rule",
        "La maquinaria del poder"
      ],
      "story": [
        "Warm air escapes the foundry flues. Inside, Crownguards defend the furnaces and the finished stock.",
        "De los respiraderos de la fundición sale aire caliente. Dentro, los guardias de la Corona defienden los hornos y las mercancías terminadas."
      ],
      "goal": [
        "Find the Crown Foundry and two other marked sites in Dark Crown.",
        "Localiza la Fundición de la Corona y otros dos lugares señalados de Dark Crown."
      ]
    },
    "quest-29": {
      "title": [
        "Ready for the Dark Lord",
        "Rumbo al Dark Lord"
      ],
      "story": [
        "By now you’ve seen the Dark Lord’s face on more coins than you’ve bothered to count. How much of a resemblance do you suppose there is?",
        "A estas alturas has visto la cara del Dark Lord en más monedas de las que te has molestado en contar. ¿Se parecerá al retrato?"
      ],
      "goal": [
        "Free Tovan and Vera and reach the fortress gate.",
        "Libera a Tovan y a Vera y llega a la puerta de la fortaleza."
      ]
    }
  };
  const questCards = { ...greenwoodCards, ...marchCards, ...regionalCards };
  const regionalNotes = {
    "march": {
      "supply-entrance": {
        "quest": "quest-9",
        "body": [
          "Mirejaw knows channels that don’t appear on the Keeper’s maps. You can see why a boat would be of little help if you didn’t know where to take it.",
          "Mirejaw conoce canales que ni siquiera aparecen en los mapas del Guardián del Archivo. De poco te sirve un bote si no sabes por dónde meterlo."
        ]
      },
      "mire-nests": {
        "quest": "quest-11",
        "body": [
          "Follow the tracks back from the water. See the hollows in the mud? This is where they come to eat and rest.",
          "Sigue las huellas desde la orilla. ¿Ves los revolcaderos en el fango? Aquí vienen a comer y a descansar."
        ]
      }
    },
    "highlands": {
      "bridge-south": {
        "quest": "quest-13",
        "body": [
          "Garun designed bridges as well as fortresses. Give him the choice between inspecting a bridge and attending a meeting about it and you can guess where to find him.",
          "Garun diseñó puentes y fortalezas. Si le dan a escoger entre inspeccionar un puente y asistir a una reunión para discutir cómo va la obra, ya sabes dónde buscarlo."
        ]
      },
      "supply-entrance": {
        "quest": "quest-15",
        "body": [
          "Crag Tyrant commands the guard here. Disgorgement gives him +1 damage per 50 crowns you carry when he enters combat. The riders have bunks, their mounts have beds and even the saddles have a place of their own.",
          "Crag Tyrant está al mando de la guardia. Su habilidad «Devolución de ganancias ilícitas» le da +1 de daño por cada 50 coronas que lleves cuando entre en combate. Los jinetes tienen sus literas, los lobos sus camas y hasta las sillas de montar tienen su lugar."
        ]
      },
      "ogre-hearth": {
        "quest": "quest-16",
        "body": [
          "They’ve left the mining tools beside the stone seats. You could sit down to eat without losing sight of tomorrow’s work.",
          "Dejaron las herramientas de la mina al lado de los asientos de piedra. Hasta para sentarte a comer tienes el trabajo de mañana a la vista."
        ]
      },
      "ore": {
        "quest": "quest-17",
        "body": [
          "The silver and copper come from separate workings. Both go to Stonecross, where the mint puts that familiar face on the coins.",
          "La plata y el cobre se extraen por separado. Ambos van a Stonecross, donde se acuñan las monedas con esa cara que ya conoces."
        ]
      }
    },
    "frontier": {
      "convoy": {
        "quest": "quest-19",
        "body": [
          "The Ashen Warlord expects his supplies on time. On his rounds, the Cinder Warlord checks the wagon repairs, inspects both crossings and counts the loads at the gate.",
          "El Ashen Warlord quiere sus suministros a tiempo. En su ronda, el Cinder Warlord revisa las carretas reparadas, inspecciona ambos puentes y cuenta las cargas en la entrada."
        ]
      },
      "bridge-south": {
        "quest": "quest-21",
        "body": [
          "The army repaired the crossings. Its patrols also collect the Crown’s taxes along these roads.",
          "El ejército reparó los pasos. Sus patrullas también se encargan de cobrar los impuestos de la Corona."
        ]
      },
      "minor": {
        "quest": "quest-22",
        "body": [
          "Look at the young trees. I wonder how long it’ll be before somebody can sit in their shade.",
          "Fíjate en los arbolitos. ¿Cuánto faltará para que alguien pueda sentarse a la sombra?"
        ]
      },
      "outbound": {
        "quest": "quest-23",
        "body": [
          "Veyrith used to carry the Dark Lord himself. What he wants now is a royal air force. The dragons carrying passengers from here have another job.",
          "Veyrith llevaba al mismísimo Dark Lord. Ahora quiere organizar una fuerza aérea real. Los dragones que llevan pasajeros desde aquí se dedican a otra cosa."
        ]
      }
    },
    "crown": {
      "bridge-north": {
        "quest": "quest-25",
        "body": [
          "The Dark Lord put Cindermaw in charge of these roads. One of the things that impressed him was how well Cindermaw organized the Ash beasts.",
          "El Dark Lord puso estos caminos a cargo de Cindermaw. Una de las cosas que le llamó la atención fue lo bien que organizaba a las bestias de ceniza."
        ]
      },
      "supply-entrance": {
        "quest": "quest-27",
        "body": [
          "Fish, eggs, milk, meat. Dreadmaw oversees their production and distribution. He and Cindermaw share responsibility for the Treasury.",
          "Pescado, huevos, leche, carne. Dreadmaw se ocupa de la producción y distribución de todo eso. La administración del Tesoro la comparte con Cindermaw."
        ]
      },
      "foundry": {
        "quest": "quest-28",
        "body": [
          "Crown soldiers eat and sleep near the repair benches, with weapons and equipment on racks between duties.",
          "Los soldados de la Corona comen y duermen junto a los bancos de reparación. Entre sus tareas, dejan armas y equipo en los armeros."
        ]
      },
      "fortress-gate": {
        "quest": "quest-29",
        "body": [
          "Tovan helped prepare recruits for Marshal Veyra. Vera worked as Master Smith. Neither could decide to go home.",
          "Tovan ayudaba a preparar a los reclutas de la mariscal Veyra. Vera trabajaba como maestra herrera. Ninguno de los dos podía decidir cuándo regresar a su casa."
        ]
      },
      "accounts": {
        "title": [
          "Accounts",
          "Cuentas"
        ],
        "body": [
          "Vera’s wages as Master Smith are in the accounts. So are the restrictions on where she could go while she was held here in Dark Crown.",
          "En las cuentas figura el sueldo de Vera como maestra herrera. También las restricciones que le impusieron para desplazarse mientras estuvo cautiva en Dark Crown."
        ]
      }
    }
  };
  const questFollowups = {
    "crypt": [
      "The Lifebinder brought the skeletons here to work on the house. Each still has an identity of their own.",
      "El Lifebinder trajo a los esqueletos a trabajar en la casa. Cada uno conserva su identidad."
    ],
    "archive": [
      "Need a preparation tonic while you’re away? You can consult Neri from a completed Barracks. She can also help with Companion Vitality and resetting your discipline.",
      "¿Necesitas un tónico de preparación y estás lejos de casa? Puedes consultar a Neri desde un cuartel terminado. También te ayuda con la vitalidad de tus compañeros y a reiniciar la disciplina."
    ],
    "abyss": [
      "Veyrith believes he can keep the peace from the air. At Abyss Bastion they’re still working on the launch platform.",
      "Veyrith cree que puede mantener la paz desde el aire. En Abyss Bastion todavía están trabajando en la plataforma de despegue."
    ],
    "milestone": [
      "Tovan and Vera are free. You’ve reached the fortress gate.",
      "Tovan y Vera están libres. Has llegado a la puerta de la fortaleza."
    ]
  };
  const siteNamesEs = {
    "march": {
      "mire-nests": "Orilla de los nidos",
      "wagon": "Carreta de suministros varada",
      "bridge-lake": "Calzada del lago",
      "watch": "Puesto de vigilancia inundado",
      "port": "Embarcadero"
    },
    "highlands": {
      "ogre-hearth": "Hoguera de los ogros",
      "bridge-north": "Puente de piedra del norte",
      "wolf-den": "Coto de caza de los lobos",
      "bridge-south": "Paso de la madera",
      "lookout": "Antigua torre de señales",
      "ore": "Veta de Stonecross",
      "port": "Parada de caravanas"
    },
    "frontier": {
      "minor": "Aldea quemada",
      "shrine": "Santuario en ruinas",
      "bridge-south": "Paso del bosque quemado",
      "orc-bivouac": "Vivac orco",
      "overlook": "Mirador del barranco",
      "bridge-north": "Puente vigilado del barranco",
      "checkpoint": "Puesto de control ocupado",
      "convoy": "Convoy de suministros",
      "port": "Embarcadero de pasajeros"
    },
    "crown": {
      "foundry": "Fundición de la Corona",
      "shelf": "Yacimiento de Cristales",
      "crown-barracks": "Cuartel de campaña de la Corona",
      "siege": "Campamento de asedio",
      "bridge-north": "Puente de la cresta de lava",
      "bridge-south": "Paso del sur",
      "fortress-gate": "Puerta de la fortaleza"
    }
  };
  // Existing saves keep the patrol and survey conditions they started with.
  const regionalObjectives = {
    11: { anchor: 'mire-nests' }, 16: { anchor: 'ogre-hearth' },
    22: { anchor: 'minor' }, 28: { anchor: 'foundry' },
    13: { crossing: 'bridge-south' }, 21: { crossing: 'bridge-south' },
    25: { crossing: 'bridge-north' },
  };
  const estateSurvey = quest('sites', null, Object.keys(estateLabels));
  const quests = [
    quest('rescue', 'thorn'),
    quest('patrol', 5),
    quest('bundles', 2),
    quest('rescue', 'crypt'),
    quest('sites', null, ['bridge-north', 'port']),
    explore(['goblin-camp', 'orchard', 'den-ruins', 'bridge-south', 'mill-pond', 'cache']),
    quest('rescue', 'mire'),
    { ...quest('patrol', 6), species: 'reedbeast' },
    quest('rescue', 'archive'),
    quest('bundles', 3),
    quest('night', 2, ['night-site']),
    explore(['wagon', 'bridge-lake', 'watch', 'mire-nests', 'port']),
    quest('rescue', 'ridge'),
    quest('patrol', 7),
    quest('rescue', 'mine'),
    quest('bundles', 3),
    explore(['bridge-north', 'wolf-den', 'ogre-hearth', 'bridge-south', 'lookout']),
    quest('sites', null, ['ore', 'port']),
    quest('rescue', 'warlord'),
    quest('sites', null, ['convoy', 'bridge-north', 'checkpoint']),
    quest('rescue', 'abyss'),
    quest('patrol', 8),
    explore(['shrine', 'minor', 'orc-bivouac', 'overlook', 'bridge-south']),
    quest('sites', null, ['port']),
    quest('rescue', 'citadel'),
    quest('patrol', 8),
    quest('rescue', 'cindermaw'),
    quest('bundles', 3),
    explore(['foundry', 'shelf', 'crown-barracks', 'siege', 'bridge-north']),
    quest('sites', null, ['fortress-gate']),
  ];
  for (const [index, family] of [
    // Mira's rescue is independent of the unrelated Skeleton guardians.
    [6, 'mire'],
    [12, 'ridge'],
    [18, 'warlord'],
    [26, 'cindermaw'],
  ])
    quests[index].clear = 'field-' + family;
  quests[2].clear = 'field-thorn'; // Treasury courtyard, independent of Mira.
  quests[29].requiresRescues = ['cindermaw', 'citadel'];
  // The renderer and collision engine share these exact boundaries and crossing gaps.
  const barriers = [
    {
      kind: 'water',
      bounds: [1160, 1240, 0, 2700],
      gaps: [
        [660, 840],
        [1660, 1840],
      ],
    },
    { kind: 'water', bounds: [1120, 1690, 1450, 2070], gaps: [[1738, 1822]] },
    {
      kind: 'water',
      bounds: [1500, 2230, 0, 3400],
      gaps: [
        [908, 992],
        [2258, 2342],
        [2958, 3042],
      ],
    },
    {
      kind: 'ravine',
      bounds: [1400, 1510, 0, 3400],
      gaps: [
        [708, 792],
        [2118, 2202],
      ],
    },
    {
      kind: 'lava',
      bounds: [1300, 1410, 0, 3800],
      gaps: [
        [958, 1042],
        [2358, 2442],
      ],
    },
  ];
  // Shared bank geometry: collision and painting read this exact function.
  // The flat decks cover the road and a narrow binding along each edge.
  const channelProfiles = [
    { bend: 25, width: 0.12 },
    { bend: 68, width: 0.16, endCap: 150 },
    { bend: 28, width: 0.12 },
    { bend: 23, width: 0.1 },
    { bend: 18, width: 0.09 },
  ];
  function channelBanks(region, y) {
    if (region === 0 && R.greenwoodLayout?.version === 2)
      return (
        typeof PrototypeGreenwoodLandscape !== 'undefined'
          ? PrototypeGreenwoodLandscape
          : require('./greenwood-landscape.js')
      ).riverBanks(y, R.greenwoodLayout.size);
    if (region === 2)
      return (
        typeof PrototypeHighlands !== 'undefined' ? PrototypeHighlands : require('./highlands.js')
      ).riverBanks(y);
    const barrier = barriers[region],
      [x1, x2] = barrier.bounds,
      cfg = channelProfiles[region];
    const nearestGap = Math.min(
        ...barrier.gaps.map(([lo, hi]) => (y < lo ? lo - y : y > hi ? y - hi : 0)),
      ),
      blend = Math.max(0, Math.min(1, (nearestGap - 45) / 135)),
      soft = blend * blend * (3 - 2 * blend),
      offset = (Math.sin(y / 193 + region) + Math.sin(y / 79) * 0.22) * cfg.bend * soft,
      half = ((x2 - x1) / 2) * (1 + Math.sin(y / 137 + region * 0.7) * cfg.width * soft),
      center = (x1 + x2) / 2 + offset,
      edge = Math.max(0, Math.min(y - barrier.bounds[2], barrier.bounds[3] - y)),
      cap =
        cfg.endCap && edge < cfg.endCap
          ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - edge / cfg.endCap, 2)))
          : 1;
    return [center - half * cap, center + half * cap];
  }
  // A shallow, walkable drainage channel feeds the deeper Causeway basin.
  // Muddy margins and reeds describe seasonal wet ground rather than a new strategic wall.
  const wetlandDrainage = [
    [0, 1545, 40],
    [190, 1510, 48],
    [380, 1540, 58],
    [570, 1580, 44],
    [790, 1555, 52],
    [990, 1590, 65],
    [1230, 1585, 75],
  ];
  function drainageBanks(x) {
    let j = wetlandDrainage.findIndex((p) => p[0] >= x);
    if (j < 0) return { y: wetlandDrainage.at(-1)[1], width: wetlandDrainage.at(-1)[2] };
    if (j <= 0) return { y: wetlandDrainage[0][1], width: wetlandDrainage[0][2] };
    const a = wetlandDrainage[j - 1],
      b = wetlandDrainage[j],
      t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))),
      blend = t * t * (3 - 2 * t);
    return { y: a[1] + (b[1] - a[1]) * blend, width: a[2] + (b[2] - a[2]) * blend };
  }
  // Rain-fed basins retain the old dry crossing, with shared irregular shores.
  const frontierRainPools = [
    { x: 2790, y: 2005, rx: 70, ry: 155, phase: 0.7 },
    { x: 2790, y: 2435, rx: 70, ry: 115, phase: 2.4 },
  ].map((p) => ({
    ...p,
    points: Array.from({ length: 32 }, (_, n) => {
      const a = (n * Math.PI) / 16,
        r = 0.87 + 0.065 * Math.sin(3 * a + p.phase) + 0.045 * Math.cos(5 * a - p.phase);
      return { x: p.x + Math.cos(a) * p.rx * r, y: p.y + Math.sin(a) * p.ry * r };
    }),
  }));
  function rainPoolBlocked(pools, x, y, radius = 0) {
    for (const p of pools) {
      if (
        x < p.x - p.rx - radius ||
        x > p.x + p.rx + radius ||
        y < p.y - p.ry - radius ||
        y > p.y + p.ry + radius
      )
        continue;
      let inside = false;
      for (let j = 0, k = p.points.length - 1; j < p.points.length; k = j++) {
        const a = p.points[k],
          b = p.points[j],
          dx = b.x - a.x,
          dy = b.y - a.y,
          t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
        if (Math.hypot(x - a.x - t * dx, y - a.y - t * dy) < radius) return true;
        if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x)
          inside = !inside;
      }
      if (inside) return true;
    }
    return false;
  }
  const terrain = [
    [
      { kind: 'water', x: 630, y: 1320, r: 125 },
      { kind: 'water', x: 2050, y: 1180, r: 150 },
    ],
    [
      {
        kind: 'rain-pools',
        wetland: true,
        pools: [
          {
            x: 1420,
            y: 580,
            rx: 210,
            ry: 155,
            points: Array.from({ length: 32 }, (_, j) => {
              const a = (j * Math.PI) / 16,
                r = 0.94 + 0.045 * Math.sin(a * 3);
              return { x: 1420 + Math.cos(a) * 210 * r, y: 580 + Math.sin(a) * 155 * r };
            }),
          },
        ],
      },
      { kind: 'water', x: 690, y: 1980, r: 175 },
      { kind: 'water', x: 2380, y: 1540, r: 145 },
    ],
    [
      { kind: 'cliff', x1: 460, x2: 550, y1: 180, y2: 390 },
      { kind: 'cliff', x1: 2910, x2: 3015, y1: 2390, y2: 2640 },
    ],
    [
      { kind: 'fountain', x: 2660, y: 300, r: 46 },
      { kind: 'rain-pools', pools: frontierRainPools },
      { kind: 'grain-silo', x: 850, y: 2850, r: 70 },
    ],
    [
      {
        kind: 'lava',
        industrial: true,
        x1: 2110,
        x2: 2190,
        y1: 2000,
        y2: 2940,
        gaps: [[2260, 2520]],
      },
      {
        kind: 'lava',
        industrial: true,
        x1: 2850,
        x2: 2950,
        y1: 450,
        y2: 1500,
        gaps: [[980, 1160]],
      },
      { kind: 'orrery', x: 1900, y: 3080, r: 70 },
    ],
  ];
  const landforms = [
    [
      { kind: 'meadow', shape: 'ellipse', x: 620, y: 520, rx: 430, ry: 300 },
      { kind: 'orchard-slope', shape: 'rect', x1: 720, y1: 520, x2: 1180, y2: 910 },
      {
        kind: 'wooded-rise',
        shape: 'poly',
        points: [
          [160, 1480],
          [620, 1260],
          [980, 1530],
          [730, 2040],
          [250, 2100],
        ],
      },
      { kind: 'river-bank', shape: 'rect', x1: 1030, y1: 120, x2: 1160, y2: 2280 },
    ],
    [
      { kind: 'wet-basin', shape: 'ellipse', x: 1430, y: 1750, rx: 760, ry: 600 },
      {
        kind: 'mudflat',
        shape: 'poly',
        points: [
          [1580, 720],
          [2180, 560],
          [2670, 920],
          [2380, 1380],
          [1800, 1260],
        ],
      },
      { kind: 'reed-islands', shape: 'ellipse', x: 760, y: 2050, rx: 420, ry: 300 },
      { kind: 'shore-shelf', shape: 'rect', x1: 1900, y1: 350, x2: 2860, y2: 920 },
    ],
    [
      {
        kind: 'high-terrace',
        shape: 'poly',
        points: [
          [1450, 180],
          [3280, 180],
          [3280, 1180],
          [2150, 1260],
          [1550, 920],
        ],
      },
      {
        kind: 'middle-terrace',
        shape: 'poly',
        points: [
          [1460, 1250],
          [3300, 1180],
          [3300, 2240],
          [2500, 2300],
          [1900, 1960],
        ],
      },
      { kind: 'ore-workings-shelf', shape: 'ellipse', x: 2520, y: 450, rx: 500, ry: 350 },
      { kind: 'hardwood-hollow', shape: 'ellipse', x: 1150, y: 2700, rx: 550, ry: 480 },
    ],
    [
      {
        kind: 'burn-scar',
        shape: 'poly',
        points: [
          [760, 720],
          [1600, 520],
          [2170, 980],
          [1840, 1440],
          [1030, 1390],
        ],
      },
      {
        kind: 'ravine-shelf',
        shape: 'poly',
        points: [
          [1540, 260],
          [3280, 260],
          [3280, 1120],
          [2400, 1260],
          [1650, 980],
        ],
      },
      { kind: 'ash-lowland', shape: 'ellipse', x: 980, y: 2500, rx: 720, ry: 520 },
      { kind: 'war-road', shape: 'rect', x1: 1750, y1: 1250, x2: 3180, y2: 1900 },
    ],
    [
      {
        kind: 'ash-plateau',
        shape: 'poly',
        points: [
          [1500, 180],
          [3620, 180],
          [3620, 1500],
          [2860, 1650],
          [1850, 1300],
        ],
      },
      {
        kind: 'obsidian-shelf',
        shape: 'poly',
        points: [
          [1540, 1650],
          [3650, 1520],
          [3650, 3550],
          [2650, 3560],
          [2040, 2860],
        ],
      },
      { kind: 'crystal-field', shape: 'ellipse', x: 1180, y: 2200, rx: 560, ry: 440 },
      { kind: 'fortress-apron', shape: 'ellipse', x: 3080, y: 3090, rx: 600, ry: 520 },
    ],
  ];
  // Small authored arrival harbors supplement the region-scale barriers. Their dock rectangles are walkable over the water.
  const tidalFerryPassage =
    'The ferry crosses a sheltered coastal channel from Lantern Shore’s mangrove inlet to Stonecross’s western landing. The Ironroot dock connects directly to the hardwood forest and mint town.';
  const harbors = {
    march: {
      id: 'lantern-shore-ferry',
      water: {
        x1: 0,
        x2: 3000,
        y1: 650,
        y2: 3000,
        x: 1500,
        y: 1825,
        rx: 1500,
        ry: 1175,
        points: [
          [3000, 650],
          [2920, 730],
          [2860, 990],
          [2930, 1220],
          [2820, 1420],
          [2760, 1720],
          [2510, 1900],
          [2230, 2060],
          [2300, 2220],
          [2600, 2300],
          [2800, 2470],
          [2750, 2700],
          [2550, 2820],
          [2290, 2760],
          [2070, 2830],
          [1850, 2780],
          [1680, 2810],
          [1490, 2690],
          [1260, 2760],
          [1090, 2640],
          [870, 2740],
          [650, 2690],
          [410, 2800],
          [220, 2630],
          [280, 2420],
          [155, 2180],
          [240, 1980],
          [110, 1760],
          [170, 1580],
          [70, 1400],
          [120, 1220],
          [20, 1050],
          [0, 950],
          [0, 3000],
          [3000, 3000],
        ].map(([x, y]) => ({ x, y })),
        bankCount: 33,
      },
      dock: { x1: 1728, x2: 1818, y1: 2750, y2: 2878 },
      arrival: { x: 1770, y: 2770 },
      // Keep the vessel in the tidal water beside the dock's outer corner.
      boat: { x: 1888, y: 2928 },
      vessel: { x: 1985, y: 2935 },
      boardwalk: [
        { x: 1830, y: 2410 },
        { x: 1770, y: 2730 },
        { x: 1770, y: 2751 },
      ],
      shore: { x: 1770, y: 2800 },
      name: 'Lantern Shore Ferry',
      vegetation: 'mangrove',
    },
    highlands: {
      id: 'stonecross-ferry',
      water: (typeof PrototypeHighlands !== 'undefined'
        ? PrototypeHighlands
        : require('./highlands.js')
      ).coast,
      dock: { x1: 325, x2: 470, y1: 1845, y2: 1955 },
      arrival: { x: 425, y: 1900 },
      boat: { x: 300, y: 1995 },
      // Boarding is at the near end; the larger hull floats off the dock.
      vessel: { x: 260, y: 2020 },
      shore: { x: 390, y: 1900 },
      name: 'Stonecross Ferry Landing',
      vegetation: 'hardwood',
    },
  };
  // Round tidal banks once; rendering and navigation use the identical outline.
  {
    const w = harbors.march.water,
      bank = w.points.slice(0, w.bankCount),
      rounded = [bank[0]];
    for (let j = 1; j < bank.length; j++) {
      const a = bank[j - 1],
        b = bank[j];
      rounded.push(
        { x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 },
        { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 },
      );
    }
    rounded.push(bank.at(-1));
    w.points = [...rounded, ...w.points.slice(w.bankCount)];
    w.bankCount = rounded.length;
  }
  // The vehicle that actually brought the party to a region determines its landing.
  function harborWaterBlocked(w, x, y, radius = 0) {
    if (w === harbors.march.water && x > 340 + radius && x < 2150 - radius && y < 2550 - radius)
      return false;
    return w.points
      ? rainPoolBlocked([w], x, y, radius)
      : x > w.x1 - radius && x < w.x2 + radius && y > w.y1 - radius && y < w.y2 + radius;
  }
  // Ferries use harbors; inbound overland arrivals use rear town stands, not outbound departures.
  const travelArrivalStands = {
    march: { x: 285, y: 1305 },
    frontier: { x: 155, y: 615 },
  };
  const travelArrivals = {
    'vale>march': { transportId: 'return', dx: 104, dy: -104 },
    'march>vale': { transportId: 'outbound', dx: 95, dy: 25 },
    'march>highlands': { x: 425, y: 1900 },
    'highlands>march': { x: 1770, y: 2770 },
    'highlands>frontier': { transportId: 'return', dx: 95, dy: 25 },
    'frontier>highlands': { transportId: 'outbound', dx: 95, dy: 25 },
    'frontier>crown': { transportId: 'crown-travel-frontier-return', dx: 95, dy: 50 },
    'crown>frontier': { transportId: 'outbound', dx: 95, dy: 25 },
    'crown>highlands': { transportId: 'outbound', dx: 95, dy: 25 },
    'crown>march': { transportId: 'return', dx: 104, dy: -104 },
    'crown>vale': { transportId: 'outbound', dx: 95, dy: 25 },
  };
  const dungeonWorkstations = {
    crypt: {
      x: 1030,
      y: 530,
      presentation: 'workstation',
      workKind: 'smith',
      context:
        "Borin is forced to finish the Dark Lord's winter rooms. Beside his tools lies the Lifebinder's ledger: names of the fallen, under BOUND and RELEASED.",
    },
    archive: {
      x: 1130,
      y: 560,
      presentation: 'workstation',
      workKind: 'alchemist',
      context:
        'Neri is being forced to restore damaged records. The Keeper traded another captive to acquire the alchemist he needed to save his Archive.',
    },
    mine: {
      x: 470,
      y: 1250,
      presentation: 'workstation',
      workKind: 'smith',
      workstation: 'equipment-repair',
      context:
        'Dara is kept here, but Garun pays for repairs and his odd little sculptures; the smith can move about the workshop, not leave the Mine.',
    },
  };
  const regionalHandoffScenes = {
    vale: [
      [2000, 2180, 'woodpile', 'estate-approach'],
      [2120, 2240, 'tool-rack', 'estate-approach'],
      [2240, 2180, 'supply-stack', 'estate-approach', 'construction'],
      // A tiny working grove south of Gardener Hamlet; the named abandoned orchard stays wild.
      [840, 1040, 'fruit-tree', 'hamlet-orchard'],
      [910, 1040, 'fruit-tree', 'hamlet-orchard'],
      [840, 1110, 'fruit-tree', 'hamlet-orchard'],
      [910, 1110, 'fruit-tree', 'hamlet-orchard'],
      [970, 1090, 'crate', 'hamlet-orchard', 'harvest'],
      // Reuse the existing Millhaven workshop; do not create another building.
      [230, 710, 'stacked-lumber', 'millhaven-carpentry'],
      [275, 760, 'tool-rack', 'millhaven-carpentry'],
    ],
    march: [
      [380, 2230, 'drying-rack', 'archive-relief', 'pages'],
      [460, 2170, 'supply-stack', 'archive-relief', 'pump'],
      [600, 2250, 'scroll-stack', 'archive-relief'],
      [650, 1040, 'fishing-net', 'shore-work'],
      [1090, 680, 'fish-rack', 'camp-work'],
      // Small fishing-trade details in existing Reedport and Fisher Camp.
      [740, 980, 'crate', 'reedport-catch', 'sorting'],
      [730, 1170, 'cart', 'reedport-catch', 'delivery'],
      [1150, 640, 'tool-rack', 'camp-work', 'boat-maintenance'],
    ],
    // A modest domestic corner beside Burned Hamlet's existing repairs.
    // The ruins, houses, garrison and road network are unchanged.
    frontier: [
      [1270, 1240, 'garden', 'burned-hamlet-home'],
      [1440, 1200, 'laundry', 'burned-hamlet-home'],
    ],
  };
  // Small inhabited clearings, not another plantation or a second orchard.
  // Scattered household cultivation and animal care make Greenwood feel rural
  // while leaving its forests, native wolf dens and the abandoned orchard alone.
  // An older, recovering battlefield: green regrowth on settled, cooled soil,
  // not inside the hot lava, ravine or fresh scorched rock. Inspired by the
  // ecology of Verdun's WWI Red Zone and primary volcanic succession.
  // Small red poppy clusters recall abandoned battlefields, not a new farm.
  const frontierRecoveryScenes = [
    [420, 970, 'battlefield-poppies', 'old-siege-margin'],
    [525, 1000, 'pioneer-grasses', 'old-siege-margin'],
    [620, 1090, 'regrowth-birch', 'old-siege-margin'],
    [715, 1050, 'pioneer-brush', 'old-siege-margin'],
    [845, 1250, 'battlefield-poppies', 'hamlet-approach'],
    [910, 1280, 'pioneer-grasses', 'hamlet-approach'],
    [1010, 1410, 'regrowth-birch', 'hamlet-approach'],
    [1090, 1350, 'battlefield-poppies', 'hamlet-approach'],
    [1230, 1490, 'pioneer-brush', 'hamlet-approach'],
    [1370, 1210, 'battlefield-poppies', 'burned-hamlet'],
    [1470, 1100, 'regrowth-willow', 'burned-hamlet'],
    [1480, 1230, 'pioneer-grasses', 'burned-hamlet'],
    [1560, 1460, 'battlefield-poppies', 'burned-hamlet'],
    [940, 1740, 'regrowth-birch', 'lower-recovered-slope'],
    [1060, 1775, 'pioneer-brush', 'lower-recovered-slope'],
    [1195, 1870, 'battlefield-poppies', 'lower-recovered-slope'],
    [1320, 1915, 'pioneer-grasses', 'lower-recovered-slope'],
    [1470, 2080, 'regrowth-willow', 'lower-recovered-slope'],
    [1630, 2220, 'pioneer-brush', 'lower-recovered-slope'],
    [550, 2040, 'regrowth-birch', 'western-woodland'],
    [660, 2090, 'pioneer-grasses', 'western-woodland'],
    [770, 2210, 'battlefield-poppies', 'western-woodland'],
    [860, 2320, 'regrowth-willow', 'western-woodland'],
    [610, 2490, 'pioneer-brush', 'western-woodland'],
    [915, 2730, 'regrowth-birch', 'old-char'],
    [1000, 2800, 'mossy-basalt', 'old-char'],
    [1125, 2920, 'battlefield-poppies', 'old-char'],
    [1380, 2750, 'pioneer-brush', 'old-char'],
    [1520, 2940, 'pioneer-grasses', 'old-char'],
    [1670, 3070, 'regrowth-birch', 'old-char'],
    [1980, 2850, 'pioneer-brush', 'repaired-supply-road'],
    [2090, 2730, 'battlefield-poppies', 'repaired-supply-road'],
    [2150, 2950, 'regrowth-willow', 'repaired-supply-road'],
    [2330, 2870, 'pioneer-grasses', 'repaired-supply-road'],
    [2520, 3110, 'mossy-basalt', 'repaired-supply-road'],
    [2950, 3030, 'regrowth-birch', 'bastion-outskirts'],
    [3070, 3130, 'pioneer-grasses', 'bastion-outskirts'],
    [2870, 2920, 'battlefield-poppies', 'bastion-outskirts'],
    [2800, 2980, 'pioneer-brush', 'bastion-outskirts'],
    [2500, 1090, 'regrowth-willow', 'ravine-safe-bank'],
    [2600, 940, 'pioneer-grasses', 'ravine-safe-bank'],
    [2340, 820, 'mossy-basalt', 'ravine-safe-bank'],
    [3010, 1350, 'regrowth-birch', 'east-flank'],
    [3170, 1540, 'pioneer-brush', 'east-flank'],
    [3220, 1690, 'battlefield-poppies', 'east-flank'],
    [3140, 1960, 'regrowth-willow', 'east-flank'],
    [3220, 2100, 'pioneer-grasses', 'east-flank'],
    [2830, 1770, 'battlefield-poppies', 'fortified-road'],
    [2430, 1940, 'pioneer-brush', 'fortified-road'],
    [2600, 2180, 'regrowth-birch', 'fortified-road'],
  ];
  // The Crown works with *indirect* geothermal heat exchangers/insulated
  // flues above cooled stone; no new bridge or walkable lava, no electricity.
  // Civic heating coexists with labor levies, checkpoints and hierarchy.
  const crownThermalWorksScenes = [
    [2770, 710, 'geothermal-heat-intake', 'eastern-lava-intake'],
    [3000, 790, 'crown-glass-kiln', 'eastern-glassworks'],
    [2770, 1225, 'thermal-flue', 'eastern-heat-network'],
    [3040, 1270, 'crown-ceramic-kiln', 'eastern-heat-network'],
    [2690, 1350, 'heat-distribution-post', 'crown-work-heat'],
    [2600, 1460, 'heated-drying-shed', 'crown-work-heat'],
    [2040, 2130, 'geothermal-heat-intake', 'western-lava-intake'],
    [2290, 2130, 'crown-glass-kiln', 'western-workyard'],
    [2055, 2570, 'thermal-flue', 'western-service-heat'],
    [2300, 2650, 'heated-drying-shed', 'western-service-heat'],
    [1990, 2800, 'crown-ceramic-kiln', 'western-workyard'],
    [2420, 2800, 'heat-distribution-post', 'fortress-supply'],
    [2510, 1980, 'heat-distribution-post', 'ash-refuge-supply'],
    [2630, 2135, 'heated-washhouse', 'public-works'],
    [2710, 2220, 'thermal-flue', 'public-works'],
  ];
  const greenwoodRuralScenes = [
    [620, 530, 'hay-rick', 'millhaven-smallhold'],
    [710, 575, 'pasture-sheep', 'millhaven-smallhold'],
    [790, 530, 'feed-trough', 'millhaven-smallhold'],
    [540, 760, 'furrow-plot', 'millhaven-gardens'],
    [650, 790, 'poultry-yard', 'millhaven-gardens'],
    [735, 825, 'farm-tool-rack', 'millhaven-gardens'],
    [820, 870, 'hay-rick', 'orchard-homestead'],
    [1055, 900, 'pasture-sheep', 'orchard-homestead'],
    [1130, 980, 'poultry-yard', 'orchard-homestead'],
    [875, 1185, 'furrow-plot', 'hamlet-kitchen-plots'],
    [1020, 1205, 'feed-trough', 'hamlet-kitchen-plots'],
    [1125, 1155, 'farm-tool-rack', 'hamlet-kitchen-plots'],
    [1350, 815, 'hay-rick', 'eastern-pasture'],
    [1450, 935, 'pasture-sheep', 'eastern-pasture'],
    [115, 470, 'garden', 'western-millhaven-kitchen-plots'],
    [170, 600, 'sapling', 'western-millhaven-home-orchard'],
    [330, 595, 'sapling', 'western-millhaven-home-orchard'],
    [400, 550, 'farm-tool-rack', 'western-millhaven-kitchen-plots'],
  ];
  const dungeonWalls = {
    crypt: [
      710,
      780,
      [
        [480, 680],
        [870, 1060],
      ],
    ],
    archive: [
      650,
      730,
      [
        [400, 620],
        [980, 1200],
      ],
    ],
    mine: [
      800,
      870,
      [
        [480, 730],
        [1020, 1250],
      ],
    ],
    abyss: [
      610,
      690,
      [
        [600, 830],
        [1040, 1260],
      ],
    ],
    citadel: [
      750,
      830,
      [
        [430, 680],
        [900, 1150],
      ],
    ],
  };
  // The Citadel breaks the legacy one-divider rectangle. Walkable wings overlap into a readable fortress,
  // while partitions create gates/chokepoints without removing alternate routes.
  // Approved authored layout; independent of the global scenery/road regeneration versions.
  const frontierEdgeLayout = {
    version: 1,
    finish: {
      version: 1,
      moves: [
        {
          id: 'frontier-layout-route-inspection-spur-55',
          structure: 'watchpost',
          to: [2870, 1250],
        },
        {
          id: 'frontier-layout-route-inspection-spur-56',
          structure: 'war-table',
          to: [3030, 1230],
        },
      ],
      approach: [3000, 1350],
    },
    nature: [
      'dead-tree',
      'burned-log',
      'dry-scrub',
      'ash-patch',
      'black-rock',
      'battlefield-poppies',
      'pioneer-grasses',
      'regrowth-birch',
      'pioneer-brush',
      'regrowth-willow',
      'mossy-basalt',
      'garden',
    ],
    moves: [
      {
        id: 'settlement-minor-0',
        structure: 'frontier-patched-house',
        group: 'settlement-minor',
        before: [1266.4998633947214, 231.76814963150832],
        after: [312.5, 2480.3108891324555],
      },
      {
        id: 'settlement-minor-2',
        structure: 'frontier-patched-house',
        group: 'settlement-minor',
        before: [870.0000000000001, 1567.0319397786861],
        after: [700, 2620],
      },
      {
        id: 'settlement-minor-4',
        structure: 'frontier-patched-house',
        group: 'settlement-minor',
        before: [2149.0847575771295, 1035.5369846106657],
        after: [545, 2940],
      },
      {
        id: 'frontier-layout-emberwatch-livelihood-0',
        structure: 'market',
        group: 'emberwatch-livelihood',
        before: [521.7703529715172, 614.6006673128917],
        after: [211.77035297151724, 964.6006673128918],
      },
      {
        id: 'frontier-layout-emberwatch-livelihood-1',
        structure: 'field-kitchen',
        group: 'emberwatch-livelihood',
        before: [580.0530851933103, 671.6568286601009],
        after: [209.43130692839955, 1056.656828660101],
      },
      {
        id: 'frontier-layout-emberwatch-livelihood-2',
        structure: 'supply-stack',
        group: 'emberwatch-livelihood',
        before: [777.6286813787284, 441.58946486683607],
        after: [467.6286813787283, 791.5894648668361],
      },
      {
        id: 'frontier-layout-emberwatch-livelihood-3',
        structure: 'woodpile',
        group: 'emberwatch-livelihood',
        before: [500, 690],
        after: [165.25126265847084, 1064.7487373415292],
      },
      {
        id: 'frontier-layout-emberwatch-livelihood-4',
        structure: 'cart',
        group: 'emberwatch-livelihood',
        before: [640, 730],
        after: [354.74873734152914, 1104.7487373415292],
      },
      {
        id: 'frontier-layout-emberwatch-livelihood-5',
        structure: 'watchpost',
        group: 'emberwatch-livelihood',
        before: [828.8936664179496, 757.78973862015],
        after: [451.2788585777148, 1089.6724054629735],
      },
      {
        id: 'frontier-layout-emberwatch-livelihood-6',
        structure: 'patched-fence',
        group: 'emberwatch-livelihood',
        before: [720, 755],
        after: [480, 1226.2435565298215],
      },
      {
        id: 'frontier-layout-emberwatch-livelihood-7',
        structure: 'road-patch',
        group: 'emberwatch-livelihood',
        before: [665, 565],
        after: [305.5025253169416, 865.5025253169417],
      },
      {
        id: 'frontier-layout-burned-hamlet-recovery-8',
        structure: 'charred-foundation',
        group: 'burned-hamlet-recovery',
        before: [1006.715162649135, 853.9997778676715],
        after: [246.71516264913498, 1513.9997778676716],
      },
      {
        id: 'frontier-layout-burned-hamlet-recovery-10',
        structure: 'tool-rack',
        group: 'burned-hamlet-recovery',
        before: [1380, 970],
        after: [585, 1630],
      },
      {
        id: 'frontier-layout-burned-hamlet-recovery-11',
        structure: 'stacked-lumber',
        group: 'burned-hamlet-recovery',
        before: [1080, 1150],
        after: [320, 1810],
      },
      {
        id: 'frontier-layout-burned-hamlet-recovery-12',
        structure: 'broken-cart',
        group: 'burned-hamlet-recovery',
        before: [1205, 1200],
        after: [411.1925960798826, 1869.0586665785881],
      },
      {
        id: 'frontier-layout-burned-hamlet-recovery-13',
        structure: 'field-kitchen',
        group: 'burned-hamlet-recovery',
        before: [1380, 1150],
        after: [620, 1810],
      },
      {
        id: 'frontier-layout-burned-hamlet-recovery-14',
        structure: 'supply-stack',
        group: 'burned-hamlet-recovery',
        before: [1295, 1095],
        after: [552.5, 1785.3108891324553],
      },
      {
        id: 'frontier-layout-burned-hamlet-recovery-15',
        structure: 'repair-brace',
        group: 'burned-hamlet-recovery',
        before: [1135, 1100],
        after: [410, 1760],
      },
      {
        id: 'frontier-layout-burned-hamlet-recovery-16',
        structure: 'replacement-stakes',
        group: 'burned-hamlet-recovery',
        before: [1365, 1060],
        after: [679.2462120245875, 1794.2462120245875],
      },
      {
        id: 'frontier-layout-roadworks-yard-17',
        structure: 'cart',
        group: 'roadworks-yard',
        before: [970, 625],
        after: [904.7487373415291, 229.74873734152916],
      },
      {
        id: 'frontier-layout-roadworks-yard-18',
        structure: 'tool-rack',
        group: 'roadworks-yard',
        before: [977.8167639725472, 669.1223439990789],
        after: [912.5655013140762, 273.87108134060804],
      },
      {
        id: 'frontier-layout-roadworks-yard-19',
        structure: 'stacked-lumber',
        group: 'roadworks-yard',
        before: [1170, 605],
        after: [1080, 185],
      },
      {
        id: 'frontier-layout-roadworks-yard-20',
        structure: 'supply-stack',
        group: 'roadworks-yard',
        before: [935, 770],
        after: [880, 350],
      },
      {
        id: 'frontier-layout-roadworks-yard-21',
        structure: 'barricade',
        group: 'roadworks-yard',
        before: [1070, 810],
        after: [1015, 390],
      },
      {
        id: 'frontier-layout-roadworks-yard-22',
        structure: 'watchpost',
        group: 'roadworks-yard',
        before: [1099.7844528191129, 708.5813762437263],
        after: [1009.7844528191126, 288.58137624372625],
      },
      {
        id: 'frontier-layout-roadworks-yard-23',
        structure: 'wagon-wheel',
        group: 'roadworks-yard',
        before: [1145, 805],
        after: [1090, 385],
      },
      {
        id: 'frontier-layout-roadworks-yard-24',
        structure: 'road-ruts',
        group: 'roadworks-yard',
        before: [1085, 680],
        after: [964.6891108675446, 277.5],
      },
      {
        id: 'frontier-layout-inspection-yard-25',
        structure: 'watchpost',
        group: 'inspection-yard',
        before: [1570, 1280],
        after: [2900, 1480],
      },
      {
        id: 'frontier-layout-inspection-yard-26',
        structure: 'war-table',
        group: 'inspection-yard',
        before: [1685, 1240],
        after: [3015, 1440],
      },
      {
        id: 'frontier-layout-inspection-yard-27',
        structure: 'weapon-rack',
        group: 'inspection-yard',
        before: [1815, 1270],
        after: [3180, 1470],
      },
      {
        id: 'frontier-layout-inspection-yard-28',
        structure: 'supply-stack',
        group: 'inspection-yard',
        before: [1580, 1430],
        after: [2910, 1700],
      },
      {
        id: 'frontier-layout-inspection-yard-29',
        structure: 'training-dummy',
        group: 'inspection-yard',
        before: [1710, 1470],
        after: [3110, 1670],
      },
      {
        id: 'frontier-layout-inspection-yard-30',
        structure: 'barricade',
        group: 'inspection-yard',
        before: [1845, 1415],
        after: [3175, 1615],
      },
      {
        id: 'frontier-layout-inspection-yard-31',
        structure: 'inspection-marker',
        group: 'inspection-yard',
        before: [1765, 1380],
        after: [3200, 1580],
      },
      {
        id: 'frontier-layout-checkpoint-support-32',
        structure: 'command-tent',
        group: 'checkpoint-support',
        before: [2177.2989754812825, 1456.2167916080489],
        after: [2237.2989754812825, 2806.216791608049],
      },
      {
        id: 'frontier-layout-checkpoint-support-33',
        structure: 'field-kitchen',
        group: 'checkpoint-support',
        before: [2293.0673736389067, 1485.3027070918447],
        after: [2285.4525657986724, 2853.4200402490214],
      },
      {
        id: 'frontier-layout-checkpoint-support-34',
        structure: 'weapon-rack',
        group: 'checkpoint-support',
        before: [2452.240368025584, 1537.7969785051703],
        after: [2512.240368025584, 2887.79697850517],
      },
      {
        id: 'frontier-layout-checkpoint-support-35',
        structure: 'bunk',
        group: 'checkpoint-support',
        before: [2150, 1725],
        after: [2210, 3075],
      },
      {
        id: 'frontier-layout-checkpoint-support-36',
        structure: 'supply-stack',
        group: 'checkpoint-support',
        before: [2285, 1765],
        after: [2314.6891108675445, 3132.5],
      },
      {
        id: 'frontier-layout-checkpoint-support-37',
        structure: 'war-table',
        group: 'checkpoint-support',
        before: [2425, 1710],
        after: [2485, 3060],
      },
      {
        id: 'frontier-layout-checkpoint-support-38',
        structure: 'checkpoint-standard',
        group: 'checkpoint-support',
        before: [2409.0522609692416, 1735.786671341621],
        after: [2469.0522609692416, 3120.7866713416206],
      },
      {
        id: 'frontier-layout-bastion-cordon-39',
        structure: 'flight-harness-station',
        group: 'bastion-cordon',
        before: [2710.65686544842, 2393.5756805311125],
        after: [2789.715532027008, 3027.3830844512295],
      },
      {
        id: 'frontier-layout-bastion-cordon-40',
        structure: 'warm-brazier',
        group: 'bastion-cordon',
        before: [3063.9997336498463, 2338.2321421137044],
        after: [3133.9997336498463, 2938.232142113704],
      },
      {
        id: 'frontier-layout-bastion-cordon-41',
        structure: 'supply-stack',
        group: 'bastion-cordon',
        before: [3095, 2325],
        after: [3200, 2925],
      },
      {
        id: 'frontier-layout-bastion-cordon-42',
        structure: 'roost',
        group: 'bastion-cordon',
        before: [2811.5888204964854, 2617.120389101957],
        after: [2881.588820496485, 3217.120389101957],
      },
      {
        id: 'frontier-layout-bastion-cordon-43',
        structure: 'bone-pile',
        group: 'bastion-cordon',
        before: [3066.3169358844198, 2609.0780395148868],
        after: [3136.3169358844198, 3209.0780395148868],
      },
      {
        id: 'frontier-layout-bastion-cordon-44',
        structure: 'barricade',
        group: 'bastion-cordon',
        before: [3125, 2480],
        after: [3195, 3080],
      },
      {
        id: 'frontier-layout-bastion-cordon-45',
        structure: 'watchpost',
        group: 'bastion-cordon',
        before: [3164.0045401233597, 2442.9706298483493],
        after: [3234.00454012336, 3042.970629848349],
      },
      {
        id: 'frontier-layout-bastion-cordon-46',
        structure: 'royal-flight-standard',
        group: 'bastion-cordon',
        before: [3145, 2400],
        after: [3215, 3000],
      },
      {
        id: 'frontier-layout-route-convoy-service-47',
        structure: 'cart',
        group: 'route-convoy-service',
        before: [815, 655],
        after: [263.5777882396478, 2722.175999735765],
      },
      {
        id: 'frontier-layout-route-convoy-service-48',
        structure: 'supply-stack',
        group: 'route-convoy-service',
        before: [955, 655],
        after: [505, 2695],
      },
      {
        id: 'frontier-layout-route-convoy-service-49',
        structure: 'road-ruts',
        group: 'route-convoy-service',
        before: [900, 600],
        after: [485, 2640],
      },
      {
        id: 'frontier-layout-route-convoy-service-50',
        structure: 'watchpost',
        group: 'route-convoy-service',
        before: [996.4164699483895, 789.988196903366],
        after: [528.2991367912131, 2762.373389063131],
      },
      {
        id: 'frontier-layout-route-inspection-spur-55',
        structure: 'watchpost',
        group: 'route-inspection-spur',
        before: [1736.0449495199132, 1341.9004833920544],
        after: [2941.0449495199136, 1451.9004833920544],
      },
      {
        id: 'frontier-layout-route-inspection-spur-56',
        structure: 'war-table',
        group: 'route-inspection-spur',
        before: [1999.9377661475248, 1323.048199760396],
        after: [3204.9377661475246, 1433.048199760396],
      },
      {
        id: 'frontier-layout-route-inspection-spur-57',
        structure: 'inspection-marker',
        group: 'route-inspection-spur',
        before: [1890, 1355],
        after: [3029.6891108675445, 1482.5],
      },
      {
        id: 'frontier-layout-route-inspection-spur-58',
        structure: 'supply-stack',
        group: 'route-inspection-spur',
        before: [2015, 1350],
        after: [3252.614807840235, 1478.1173331571765],
      },
      {
        id: 'frontier-layout-route-checkpoint-logistics-59',
        structure: 'weapon-rack',
        group: 'route-checkpoint-logistics',
        before: [2155, 1700],
        after: [2241.1925960798826, 2849.058666578588],
      },
      {
        id: 'frontier-layout-route-checkpoint-logistics-60',
        structure: 'supply-stack',
        group: 'route-checkpoint-logistics',
        before: [2346.641251124668, 1718.925675213291],
        after: [2466.641251124668, 2858.9256752132915],
      },
      {
        id: 'frontier-layout-route-checkpoint-logistics-61',
        structure: 'checkpoint-standard',
        group: 'route-checkpoint-logistics',
        before: [2235, 1755],
        after: [2305.5025253169415, 2944.4974746830585],
      },
      {
        id: 'frontier-layout-route-checkpoint-logistics-62',
        structure: 'banner',
        group: 'route-checkpoint-logistics',
        before: [2360, 1755],
        after: [2489.058666578588, 2928.8074039201174],
      },
      {
        id: 'frontier-layout-route-bastion-cordon-63',
        structure: 'chain',
        group: 'route-bastion-cordon',
        before: [2898.5584083547346, 2503.796746933462],
        after: [2928.5584083547346, 2913.7967469334617],
      },
      {
        id: 'frontier-layout-route-bastion-cordon-64',
        structure: 'warm-brazier',
        group: 'route-bastion-cordon',
        before: [3092.351185849806, 2485.090982561268],
        after: [3157.351185849806, 2895.090982561268],
      },
      {
        id: 'frontier-layout-route-bastion-cordon-65',
        structure: 'chain-anchor',
        group: 'route-bastion-cordon',
        before: [3109.085836411265, 2594.9661487732337],
        after: [3139.0858364112646, 3004.9661487732337],
      },
      {
        id: 'frontier-layout-route-bastion-cordon-66',
        structure: 'barricade',
        group: 'route-bastion-cordon',
        before: [3110, 2505],
        after: [3175, 2975.6217782649105],
      },
    ],
    groups: [
      {
        id: 'roadworks-yard',
        from: [1080, 700],
        to: [990, 280],
        name: 'North repair yard',
        count: 8,
      },
      {
        id: 'emberwatch-livelihood',
        from: [650, 620],
        to: [340, 970],
        name: 'West market / work frontage',
        count: 8,
      },
      {
        id: 'burned-hamlet-recovery',
        from: [1240, 1080],
        to: [480, 1740],
        name: 'West recovery yard',
        count: 8,
      },
      {
        id: 'inspection-yard',
        from: [1720, 1360],
        to: [3050, 1560],
        name: 'East inspection yard',
        count: 7,
      },
      {
        id: 'checkpoint-support',
        from: [2300, 1650],
        to: [2360, 3000],
        name: 'South garrison support',
        count: 7,
      },
      {
        id: 'bastion-cordon',
        from: [3000, 2420],
        to: [3070, 3020],
        name: 'South Bastion support',
        count: 8,
      },
      {
        id: 'route-convoy-service',
        from: [900, 600],
        to: [450, 2640],
        name: 'Southwest supplies',
        count: 4,
      },
      {
        id: 'route-inspection-spur',
        from: [1900, 1250],
        to: [3070, 1360],
        name: 'East inspection spur',
        count: 4,
      },
      {
        id: 'route-checkpoint-logistics',
        from: [2250, 1650],
        to: [2370, 2790],
        name: 'South logistics spur',
        count: 4,
      },
      {
        id: 'route-bastion-cordon',
        from: [3000, 2400],
        to: [3030, 2810],
        name: 'South Bastion spur',
        count: 4,
      },
    ],
    homes: [
      [330, 2560],
      [700, 2730],
      [440, 3050],
    ],
  };
  // One floor definition for the campaign, save migration and review camera.
  const citadelPlan = (() => {
    const scale = 1.2, size = 2400 * scale, walkable = [], partitions = [];
    const rooms = {
      gate:[275,570,275,570], muster:[400,932,400,935],
      west:[190,865,1050,1740], east:[1060,1700,185,855],
      command:[1000,1510,995,1510], prison:[955,1460,1690,2200],
      forge:[1680,2200,940,1470], court:[1570,2070,1570,2070],
      quarters:[1500,1795,2020,2250],
    };
    function room(id,bounds) {walkable.push({id,bounds});}
    for (const [id,bounds] of Object.entries(rooms)) room(id,bounds);
    // Each neck overlaps its two rooms by more than the largest body diameter.
    const corridors = [
      [475,695,825,1150],[830,1160,475,695],
      [775,1130,765,1130],[805,1110,1260,1440],[1250,1430,790,1110],
      [600,790,1640,1945],[670,1050,1760,1945],
      [1640,1940,565,755],[1770,1940,690,1070],
      [1130,1310,1440,1790],[1440,1800,1130,1310],
      [1395,1680,1395,1680],[1400,1660,1800,1970],[1800,1970,1400,1660],
    ];
    corridors.forEach((bounds,i)=>room('passage-'+i,bounds));
    const wall = (id,x1,x2,y1,y2,gaps=[],height=34) =>
      partitions.push({id,x1,x2,y1,y2,axis:x2-x1>y2-y1?'x':'y',gaps,height});
    // Fifteen drafting units give an 18-unit wall in the engine. The
    // fortified gate cheeks are 24. Join returns flush at the new faces.
    wall('watch-west',275,402,470,490,[],45);
    wall('watch-east',470,490,275,402,[],45);
    wall('drill',410,761,808,823,[[500,661]]);
    wall('arms',810,825,410,761,[[515,650]]);
    wall('west-hall',190,852,1350,1365,[[357,525],[663,803]]);
    wall('west-armory',584,599,1365,1730,[[1475,1610]]);
    wall('east-hall',1350,1365,185,844,[[310,470],[635,795]]);
    wall('sanctuary',1365,1690,574,589,[[1460,1590]]);
    wall('headquarters-west',985,1000,1090,1510,[[1270,1420]],40);
    wall('headquarters-east',1090,1510,980,995,[[1270,1420]],40);
    wall('headquarters-south',985,1395,1510,1525,[[1150,1290]]);
    wall('headquarters-north',1510,1525,980,1395,[[1150,1290]]);
    wall('gaol',955,1460,1981,1996,[[1100,1225],[1310,1410]],16);
    wall('cells',1255,1270,1996,2200);
    wall('kiln',1965,1980,940,1470,[[1110,1260]]);
    wall('court-west',1590,1605,1670,2025,[[1815,1950]],40);
    wall('court-east',1670,2060,1590,1605,[[1815,1950]],40);
    wall('private',1500,1795,2025,2040,[[1640,1750]],36);
    wall('private-side',1780,1795,2040,2070);
    // Keep a clear reveal where a partition meets a perimeter window.
    function windowClear(axis,row,m){
      return !partitions.some(w=>{
        const [l,r,t,b]=axis?[w.y1,w.y2,w.x1,w.x2]:[w.x1,w.x2,w.y1,w.y2];
        return row>=l-12 && row<=r+12 && m>=t-22 && m<=b+22;
      });
    }
    // The painter uses the original drafting grid. Expand positions in the
    // engine while keeping the hero, furnishings and their radii at game scale.
    const units = n => Math.round(n*scale);
    const walls = partitions.map(w=>({...w,x1:units(w.x1),x2:units(w.x2),
      y1:units(w.y1),y2:units(w.y2),gaps:w.gaps.map(pair=>pair.map(units))}));
    const fixtures=[];
    const prop=(structure,x,y,r=0,visualScale=1)=>fixtures.push({
      id:'decor-'+fixtures.length,x:units(x),y:units(y),r,structure,decorative:!r,visualScale,
    });
    prop('citadel-muster',490,686,32);
    prop('citadel-muster',686,490,32);
    prop('crown-ash-house',310,1170,61,1.15);
    prop('crown-logistics-bay',735,1160,47);
    prop('citadel-barracks-bay',277,1465,44);
    prop('citadel-barracks-bay',310,1645,44);
    prop('armor',749,1640,35);
    prop('crown-orrery',1190,410,44);
    prop('citadel-ritual-array',1530,365,52,1.34);
    prop('citadel-command',1060,1440,40,1.18);
    prop('crown-foundry-yard-flue',2100,1030,44);
    prop('crown-glass-kiln',2100,1350,48);
    prop('citadel-forge-bay',1810,1040,38);
    prop('crown-foundry-stock-bay',1810,1370,40);
    prop('citadel-boss-approach',1940,1950,40);
    prop('citadel-vanity-quarters',1585,2135,44);
    for(const a of [[440,550],[550,440],
      [1470,1535],[1535,1470],[640,1870],[1870,640],
      [1055,1840]])prop('torch',...a);
    const architecture={walkable:walkable.map(w=>({...w,bounds:w.bounds.map(units)})),
      partitions:walls,version:3};
    return {windowClear,rooms,walkable,partitions,walls,scale,size,architecture,fixtures};
  })();
  // Lookout Mountain. Author in across-ridge / down-valley coordinates.
  // This is a rotated world grid, not screen pixels. Both contours enclose
  // the rock underfoot. Opposite winding cuts out the waterfall basin.
  const lookout = (() => {
    // Keep the approved painting in its original coordinates. Only map
    // distances grow. Actor radii, movement and attack ranges stay in world units.
    const scale = 1.2;
    const world = (u,v) => ({x:(v+u)*scale,y:(v-u)*scale});
    const position = (u,v) => {
      const {x,y} = world(u,v);
      return [x,y];
    };
    const crag = [
      [-1290,1660],[-1220,1440],[-1100,1350],[-1050,1220],[-885,1120],
      [-755,875],[-576,812],[-522,678],[-390,608],[-320,439],[-208,335],
      [-80,302],[80,317],[165,398],[266,462],[320,622],[510,720],
      [592,842],[830,970],[901,1110],[1070,1234],[1120,1350],
      [1280,1435],[1355,1665],[1320,1820],[1220,1915],[1170,2140],
      [1040,2270],[1010,2430],[877,2590],[898,2760],[817,2920],
      [736,2960],[580,3205],[383,3300],[257,3266],[160,3180],
      [37,3150],[-30,3030],[12,2910],[-118,2860],[-118,2630],
      [66,2630],[133,2490],[260,2420],[304,2250],
      [-493,2250],[-547,2400],[-740,2536],[-786,2670],[-950,2704],
      [-1112,2600],[-1190,2420],[-1160,2210],[-1230,2120],
      [-1310,1900]
    ];
    // The wooded descent joins the east shoulder without changing the
    // underlying exposed-rock profile used by the cliff painter.
    const approach = [
      [1240,1990],[1360,1995],[1490,2250],[1480,2500],[1630,2930],[1650,3510],
      [1430,3580],[1250,3330],[1190,2980],[1140,2720],[1115,2430],[1115,2240]
    ];
    const rim=[...crag.slice(0,26),...approach,...crag.slice(27)];
    const gorge = [
      [-493,2050],[304,2050],[400,1890],[564,1786],[571,1575],
      [470,1495],[385,1336],[196,1270],[94,1155],[-92,1155],
      [-204,1290],[-355,1330],[-394,1510],[-620,1625],[-685,1830]
    ];
    const contours = [rim,gorge];
    // Bucket shoreline segments along the valley. Even the route solver
    // checks just the local bank, with exact circular clearance at corners.
    const bands = [];
    for(const loop of contours) loop.forEach(([a,b],i)=>{
      const [x,y]=loop[(i+1)%loop.length], dx=x-a,dy=y-b;
      const edge={a,b,dx,dy,length2:dx*dx+dy*dy};
      for(let k=Math.floor(Math.min(b,y)/100);k<=Math.floor(Math.max(b,y)/100);k++)
        (bands[k] ||= []).push(edge);
    });
    // Recessed rock shelters and timber building backs are impassable.
    // Front thresholds remain open. Aerial silhouettes may extend past them.
    // Continuous lip from the bridge abutment to the eastern cliff.
    const shelf=[215,1110,2275,2330];
    const walls=[
      shelf,[-106,106,301,380], [443,694,2250,2657], [1073,1300,1390,1556],
      [-367,-209,553,658], [220,374,541,644],
      [-1177,-1030,1450,1585],[-1190,-1055,2070,2223]
    ];
    function contains(x,y,r=0){
      const u=(x-y)/(2*scale),v=(x+y)/(2*scale),radius=r*Math.SQRT1_2/scale;
      let inside=false;
      for(const e of bands[Math.floor(v/100)] || []){
        if((v<e.b)!==(v<e.b+e.dy) && u<e.a+(v-e.b)*e.dx/e.dy) inside=!inside;
      }
      if(!inside) return false;
      for(const [l,h,t,b] of walls)
        if(u>l-radius&&u<h+radius&&v>t-radius&&v<b+radius)return false;
      if(!radius)return true;
      for(let k=Math.floor((v-radius)/100);k<=Math.floor((v+radius)/100);k++){
        for(const e of bands[k] || []){
          const a=u-e.a,b=v-e.b;
          const t=Math.max(0,Math.min(1,(a*e.dx+b*e.dy)/e.length2));
          if((a-t*e.dx)**2+(b-t*e.dy)**2<=radius*radius) return false;
        }
      }
      return true;
    }
    const guards = [
      [-462,928],[-560,975],[450,923],[558,1000],
      [-817,1280],[-910,1370],[-917,1720],[-1000,1805],
      [916,1370],[812,1290],[840,1710],[1010,1760],
      [-855,2120],[-930,2050],[-825,2440],[-980,2500],
      [-540,2135],[-650,2170],[470,2120],[610,2020],
      [369,2580],[766,2700],[210,2800],[295,2530],[660,2920],[580,3060]
    ];
    const hazards = [
      [-320,780],[350,1040],[-704,1105],[-616,1380],[694,1030],[1035,1490],
      [735,1560],[1165,1750],[-1100,1650],[-804,1860],[-1060,2300],[-718,2330],
      [530,1900],[854,2040],[860,2350],[355,2450],[588,2915],[300,2990]
    ];
    const fixtures = [
      [-184,598],[184,598],[-446,795],[515,850],[15,780],[356,778],[-604,993],
      [677,1080],[862,1195],[933,1430],[734,1350],[500,1195],[678,1200],[860,1285],
      [1085,1610],[1120,1800],[746,1785],[924,1920],[1220,1613],[1190,1685],[1280,1670],[1020,1890],
      [-1090,1725],[-1110,1920],[-870,1590],[-1050,2320],[-1170,1790],[-1190,1900],
      [-670,2070],[-560,2240],[625,2800],[540,3160],[106,2910],[745,2850],
      [384,3050],[705,3010],[248,2940],[-35,2750]
    ];
    const space = {version:3,scale,size:5400*scale,exit:world(1460,3260),boss:world(411,2840),captive:world(-915,2300)};
    const interception = { landing:world(-845,2310), release:world(555,2740),
      threshold:.35, duration:2.8 };
    const upper=world(1125,1620), lower=world(470,2710);
    const passages=[
      {id:'abyss-descent', ...upper, landing:lower, name:'To the royal aerie'},
      {id:'abyss-ascent', ...lower, landing:upper, name:'To the hatchery'}
    ].map(n=>({...n,kind:'exit',passage:'abyss',interactionOnly:true}));
    const below=p=>{
      const u=(p.x-p.y)/(2*scale);
      return (p.x+p.y)/(2*scale)>shelf[3] && u>-150 && u<1100;
    };
    const trail=[[1500,3520],[1460,3260],[1420,3110],[1350,2990],[1280,2790],
      [1205,2570],[1170,2390],[1150,2210],[1050,2150],[960,2040],[838,1775]];
    return {space,world,position,guards,hazards,fixtures,contours,contains,interception,passages,below,crag,trail,
      version:3,partitions:[],walkable:[{id:'lookout',bounds:[40*scale,5360*scale,40*scale,5360*scale]}]};
  })();
  const ironrootDispatch = {
    radius:1200, delay:4, cooldown:60, maxSquads:2, gate:{x:1730,y:580},
    posts:{
      'dispatch-portal':['Dispatch gate','Portón de la caballería'],
      'appalachian-silver-adit':['Silver mine','Mina de plata'],
      'appalachian-copper-adit':['Copper mine','Mina de cobre'],
      'ironroot-life-quarry-3':['Quarry Outpost','Puesto de la cantera'],
      'ironroot-life-caravan-0':['Caravan post','Puesto de la caravana'],
      entrance:['Colossus Mine · Main entrance','Mina del Coloso · Entrada principal'],
    },
  };
  const dungeonSpace = {
    mine: {
      version:1, size:2520, scale:1,
      exit:{x:120,y:140}, captive:{x:470,y:1250}, boss:{x:1160,y:1110},
    },
    citadel: {
      version:1, size:citadelPlan.size, scale:1.92,
      exit:{x:425,y:520}, captive:{x:1350,y:2510},
      boss:{x:1520,y:1530}, fountain:{x:522,y:775},
    },
    abyss: lookout.space,
  };
  // Positions inside existing architecture: receiving buffer and prepared defenders.
  // No fort, perception, damage or skill-range bonuses are added here.
  const interiorEncounterLayout = {
    crypt: { version: 1, entry: { x: 120, y: 140 }, boss: { x: 1180, y: 1210 } },
    archive: { version: 1, entry: { x: 120, y: 140 }, boss: { x: 1175, y: 1230 } },
    mine: { version: 2, entry: { x: 120, y: 140 }, guards:[0,1,4,5,8,9,12,13,16,17] },
    abyss: { version: 3, entry: lookout.space.exit, boss: lookout.space.boss },
    citadel: { version: 2, entry: dungeonSpace.citadel.exit, boss: dungeonSpace.citadel.boss },
    'supply-highlands': { version: 2, captain: { x: 730, y: 450 }, guards: [0, 1, 2, 4, 5, 6] },
  };
  // Native post indices include dead residents and the Treasury captain slot.
  // 450 passive reach + 150 first steps + up to 58 idle drift. Keep each
  // approach traversable without suppressing perception or combat on return.
  const arrivalPosts = {
    crypt: { 0: [360,810], 1: [1020,590], 2: [260,785], 3: [470,860], 4: [650,840] },
    archive: { 0: [540,650], 1: [610,590], 2: [420,730], 3: [350,790] },
    abyss: Object.fromEntries(lookout.guards.slice(0,5).map(([u,v],i)=>[i,lookout.position(u,v)])),
    // Citadel posts come directly from the formation below.
    'supply-vale': { 0: [400,690], 1: [620,510], 4: [310,730], 5: [730,300] },
    'supply-march': { 0: [480,640], 1: [710,440], 4: [330,720], 5: [730,300] },
    'supply-highlands': { 0: [400,690], 1: [720,330], 5: [310,730] },
    'supply-crown': { 0: [730,300], 2: [330,770], 5: [520,610] },
    'side-vale-cellars': { 0: [425,810], 1: [610,760], 2: [925,370], 3: [870,490], 4: [290,820], 5: [380,870] },
    'side-march-watchhouse': { 0: [470,710], 1: [590,620], 2: [760,320], 4: [290,790], 5: [380,760] },
    'side-highlands-signal': { 0: [500,690], 1: [660,530], 2: [790,260], 4: [290,790], 5: [380,760], 8: [780,160], 9: [740,580] },
    'side-frontier-shrine': { 0: [470,710], 1: [590,620], 2: [760,340], 4: [290,790], 5: [380,760], 8: [780,250], 9: [650,550], 11: [200,810] },
    'side-crown-foundry': [
      [775,335], [880,270], [685,215],    // incoming stock
      [1410,500], [1135,315], [1210,455], // heat and forming
      [675,805], [805,685], [925,835],    // secure return
      [305,765], [165,860], [415,705],    // guard station
      [1080,1260], [1300,1375],           // inspection and armory
    ],
  };
  const dungeonArchitecture = {
    mine: {
      version: 3,
      // Field (3145 - x, 3040 - y). The ramp ends under (1730,580).
      walkable: [
        { id:'forge-throat', bounds:[400,545,1320,1610] },
        { id:'rider-passage', bounds:[355,1195,1480,1780] },
        { id:'treasury-threshold', bounds:[355,545,1690,1850] },
        { id:'muster', bounds:[1085,1815,1470,2210] },
        { id:'dispatch-incline', bounds:[1315,1515,2110,2460] },
        { id: 'receiving-haulage', bounds: [70, 645, 85, 555] },
        { id: 'loading-neck', bounds: [480, 1010, 325, 560] },
        { id: 'standard-workings', bounds: [455, 895, 425, 1000] },
        { id: 'old-workings', bounds: [845, 1395, 145, 810] },
        { id: 'deep-stair', bounds: [1160, 1360, 730, 1000] },
        { id: 'collapsed-shafts', bounds: [145, 375, 465, 980] },
        { id: 'crosscut', bounds: [265, 610, 700, 955] },
        { id: 'repair-forge', bounds: [95, 795, 880, 1395] },
        { id: 'haulage-loop', bounds: [690, 1040, 1000, 1220] },
        { id: 'colossus-chamber', bounds: [880, 1420, 900, 1410] },
      ],
      partitions: [
        { id:'bunk-wall', x1:1232,x2:1268,y1:1760,y2:2210,axis:'y',gaps:[[1890,2020]] },
        { id:'kennel-wall', x1:1562,x2:1598,y1:1760,y2:2210,axis:'y',gaps:[[1890,2020]] },
        { id:'tack-divider', x1:1085,x2:1250,y1:1740,y2:1776,axis:'x',gaps:[[1105,1210]] },
        { id:'store-divider', x1:1575,x2:1815,y1:1740,y2:1776,axis:'x',gaps:[[1630,1750]] },
        { id:'new-support-line', x1:375,x2:465,y1:440,y2:700,axis:'y',gaps:[] },
        { id:'old-cut', x1:977,x2:1060,y1:145,y2:810,axis:'y',gaps:[[335,510]] },
        { id:'production-rib', x1:725,x2:855,y1:555,y2:790,axis:'y',gaps:[] },
        { id:'repair-bulkhead', x1:370,x2:795,y1:880,y2:954,axis:'x',gaps:[[480,665]] },
        { id:'ancient-threshold', x1:880,x2:950,y1:900,y2:1410,axis:'y',gaps:[[1010,1210]] },
      ],
    },
    abyss: lookout,
    citadel: citadelPlan.architecture,
    crypt: {
      version: 4,
      surfaces: [
        {
          kind: 'unfinished',
          bounds: [470, 950, 340, 880],
        },
      ],
      walkable: [
        {
          id: 'receiving',
          bounds: [80, 630, 100, 520],
        },
        {
          id: 'older-crypt',
          bounds: [100, 620, 420, 1020],
        },
        {
          id: 'conversion-spine',
          bounds: [460, 970, 300, 1190],
        },
        {
          id: 'craft-wing',
          bounds: [740, 1370, 200, 760],
        },
        {
          id: 'guest-lodge',
          bounds: [160, 700, 920, 1370],
        },
        {
          id: 'caretaker-study',
          bounds: [690, 1060, 900, 1380],
        },
        {
          id: 'protected-retreat',
          bounds: [970, 1390, 820, 1390],
        },
      ],
      partitions: [
        {
          id: 'old-crypt-screen',
          axis: 'x',
          x1: 150,
          x2: 570,
          y1: 700,
          y2: 745,
          gaps: [[300, 470]],
        },
        {
          id: 'work-screen',
          axis: 'x',
          x1: 520,
          x2: 940,
          y1: 620,
          y2: 665,
          gaps: [[650, 840]],
        },
        {
          id: 'craft-door',
          axis: 'y',
          x1: 900,
          x2: 940,
          y1: 250,
          y2: 870,
          gaps: [
            [440, 650],
            [740, 850],
          ],
        },
        {
          id: 'retreat-threshold',
          axis: 'x',
          x1: 980,
          x2: 1390,
          y1: 1000,
          y2: 1045,
          gaps: [[1070, 1270]],
        },
      ],
    },
    archive: {
      version: 3,
      surfaces: [
        {
          kind: 'flooded',
          bounds: [260, 950, 990, 1370],
        },
      ],
      walkable: [
        {
          id: 'record-intake',
          bounds: [80, 630, 100, 570],
        },
        {
          id: 'dry-stacks',
          bounds: [100, 650, 450, 1030],
        },
        {
          id: 'restoration-wing',
          bounds: [460, 1060, 300, 980],
        },
        {
          id: 'restoration-lab',
          bounds: [840, 1380, 200, 800],
        },
        {
          id: 'flooded-lower',
          bounds: [240, 970, 900, 1380],
        },
        {
          id: 'keeper-study',
          // Overlap the lab floor so actor clearance does not create a seam at y=800.
          // This overlap stays entirely inside the existing Archive footprint.
          bounds: [790, 1240, 740, 1080],
        },
        {
          id: 'preservation-hall',
          bounds: [960, 1390, 1000, 1390],
        },
        {
          // Shared floor, not an exterior expansion: bridge radius clearance
          // between the flooded room and hall without changing their outline.
          id: 'lower-hall-join',
          bounds: [900, 1000, 1000, 1380],
        },
      ],
      partitions: [
        {
          id: 'stack-screen',
          axis: 'x',
          x1: 100,
          x2: 620,
          y1: 700,
          y2: 745,
          gaps: [[350, 520]],
        },
        {
          id: 'drying-screen',
          axis: 'x',
          x1: 650,
          x2: 1020,
          y1: 650,
          y2: 695,
          gaps: [[750, 940]],
        },
        {
          id: 'lab-screen',
          axis: 'y',
          x1: 1000,
          x2: 1040,
          y1: 220,
          y2: 810,
          gaps: [
            [400, 590],
            [660, 780],
          ],
        },
        {
          id: 'records-threshold',
          axis: 'x',
          x1: 970,
          x2: 1390,
          y1: 1030,
          y2: 1075,
          gaps: [[1070, 1270]],
        },
      ],
    },
  };
  const pillars = {
    crypt: [
      [430, 620],
      [1010, 480],
    ],
    archive: [
      [420, 740],
      [1060, 620],
    ],
    mine: [
      [480, 950],
      [1120, 380],
    ],
    abyss: [
      [420, 530],
      [980, 890],
    ],
    citadel: [
      [400, 750],
      [1080, 450],
    ],
  };
  const guardPosts = [
    [350, 430],
    [490, 700],
    [420, 1030],
    [990, 420],
    [1110, 680],
    [1000, 900],
    [1000, 1200],
    [550, 1190],
    [900, 240],
    [1250, 480],
    [380, 850],
    [1190, 950],
    [560, 390],
  ];
  const dungeonGuardFormations = {
    mine: [
      {
        x: 682,
        y: 493,
        group: 'receiving',
        species: 'wolf',
        role: 'melee',
        mountedCrownRider: true,
        name: 'Crown direwolf lance rider',
      },
      {
        x: 760,
        y: 365,
        group: 'receiving',
        species: 'wolf',
        role: 'ranged',
        mountedCrownRider: true,
        name: 'Crown direwolf archer',
      },
      {
        x: 925,
        y: 304,
        group: 'new-workings',
        species: 'ogre',
      },
      {
        x: 899,
        y: 655,
        group: 'new-workings',
        species: 'ogre',
      },
      {
        x: 1510,
        y: 2090,
        group: 'muster',
        species: 'wolf',
        role: 'melee',
        mountedCrownRider: true,
        name: 'Crown direwolf lance rider',
      },
      {
        x: 1300,
        y: 1890,
        group: 'muster',
        species: 'wolf',
        role: 'melee',
        mountedCrownRider: true,
        name: 'Crown direwolf lance rider',
      },
      {
        x: 1320,
        y: 300,
        group: 'old-workings',
        species: 'ogre',
      },
      {
        x: 1130,
        y: 576,
        group: 'old-workings',
        species: 'ogre',
      },
      {
        x: 1510,
        y: 1810,
        group: 'muster',
        species: 'wolf',
        role: 'ranged',
        mountedCrownRider: true,
        name: 'Crown direwolf archer',
      },
      {
        x: 1320,
        y: 2100,
        group: 'muster',
        species: 'wolf',
        role: 'melee',
        mountedCrownRider: true,
        name: 'Crown direwolf lance rider',
      },
      {
        x: 171,
        y: 1174,
        group: 'repair',
        species: 'ogre',
      },
      {
        x: 286,
        y: 1050,
        group: 'repair',
        species: 'ogre',
      },
      {
        x: 1430,
        y: 1560,
        group: 'dispatch',
        species: 'wolf',
        role: 'melee',
        mountedCrownRider: true,
        name: 'Crown direwolf lance rider',
      },
      {
        x: 1175,
        y: 1650,
        group: 'dispatch',
        species: 'wolf',
        role: 'ranged',
        mountedCrownRider: true,
        name: 'Crown direwolf archer',
      },
      {
        x: 1150,
        y: 957,
        group: 'ancient',
        species: 'ogre',
      },
      {
        x: 1355,
        y: 1030,
        group: 'ancient',
        species: 'ogre',
      },
      {
        x: 890,
        y: 1585,
        group: 'passage',
        species: 'wolf',
        role: 'melee',
        mountedCrownRider: true,
        name: 'Crown direwolf lance rider',
      },
      {
        x: 682,
        y: 1660,
        group: 'passage',
        species: 'wolf',
        role: 'melee',
        mountedCrownRider: true,
        name: 'Crown direwolf lance rider',
      },
    ],
    abyss: lookout.guards.map(([u,v],i)=>({
      ...lookout.world(u,v),
      species: i%2 ? 'archer' : 'orc',
      name: i%2 ? 'Raider guardian' : 'Orc guardian',
      role: i%2 ? 'ranged' : 'melee',
      group: ['intake-watch', 'intake-service', 'containment-gate', 'containment-floor', 'hatchery-upper', 'hatchery-lower', 'feeding-entry', 'feeding-deep', 'service-loop', 'service-deep', 'aerie-gate', 'aerie-inner', 'aerie-rear'][Math.floor(i/2)],
    })),
    citadel: [
      {
        x: 1080,
        y: 640,
        role: 'melee',
        group: 'entry-watch',
      },
      {
        x: 646,
        y: 1155,
        role: 'ranged',
        group: 'entry-watch',
      },
      {
        x: 938,
        y: 964,
        role: 'melee',
        group: 'muster',
      },
      {
        x: 1190,
        y: 740,
        role: 'ranged',
        group: 'muster',
      },
      {
        x: 803,
        y: 1110,
        role: 'melee',
        group: 'muster',
      },
      {
        x: 1070,
        y: 1015,
        role: 'ranged',
        group: 'muster',
      },
      {
        x: 1308,
        y: 1332,
        role: 'melee',
        group: 'command',
      },
      {
        x: 1680,
        y: 1308,
        role: 'ranged',
        group: 'command',
      },
      {
        x: 1308,
        y: 1584,
        role: 'melee',
        group: 'command',
      },
      {
        x: 1692,
        y: 1644,
        role: 'ranged',
        group: 'command',
      },
      {
        x: 1566,
        y: 1356,
        role: 'melee',
        group: 'command',
      },
      {
        x: 1500,
        y: 1692,
        role: 'ranged',
        group: 'command',
      },
      {
        x: 1356,
        y: 714,
        role: 'melee',
        group: 'ritual',
      },
      {
        x: 1494,
        y: 348,
        role: 'ranged',
        group: 'ritual',
      },
      {
        x: 1722,
        y: 552,
        role: 'melee',
        group: 'ritual',
      },
      {
        x: 1932,
        y: 324,
        role: 'ranged',
        group: 'ritual',
      },
      {
        x: 1788,
        y: 846,
        role: 'melee',
        group: 'ritual',
      },
      {
        x: 2172,
        y: 786,
        role: 'ranged',
        group: 'ritual',
      },
      {
        x: 660,
        y: 1416,
        role: 'melee',
        group: 'barracks',
      },
      {
        x: 456,
        y: 1344,
        role: 'ranged',
        group: 'barracks',
      },
      {
        x: 552,
        y: 1788,
        role: 'melee',
        group: 'barracks',
      },
      {
        x: 846,
        y: 1836,
        role: 'ranged',
        group: 'barracks',
      },
      {
        x: 870,
        y: 2196,
        role: 'melee',
        group: 'barracks',
      },
      {
        x: 2172,
        y: 1428,
        role: 'melee',
        group: 'forge',
      },
      {
        x: 2508,
        y: 1380,
        role: 'ranged',
        group: 'forge',
      },
      {
        x: 2262,
        y: 1608,
        role: 'melee',
        group: 'forge',
      },
      {
        x: 2484,
        y: 1692,
        role: 'ranged',
        group: 'forge',
      },
      {
        x: 1392,
        y: 2208,
        role: 'melee',
        group: 'inner',
      },
      {
        x: 1584,
        y: 2268,
        role: 'ranged',
        group: 'inner',
      },
      {
        x: 2016,
        y: 2100,
        role: 'ranged',
        group: 'inner',
      },
      {
        x: 2268,
        y: 2028,
        role: 'melee',
        group: 'inner',
      },
      {
        x: 2364,
        y: 2220,
        role: 'ranged',
        group: 'inner',
      },
    ],
    crypt: [
      {
        x: 330,
        y: 350,
        species: 'goblin',
        group: 'station-0',
      },
      {
        x: 378,
        y: 392,
        species: 'goblin',
        group: 'station-0',
      },
      {
        x: 350,
        y: 570,
        species: 'skeleton',
        group: 'station-1',
      },
      {
        x: 398,
        y: 612,
        species: 'skeleton',
        group: 'station-1',
      },
      {
        x: 630,
        y: 800,
        species: 'goblin',
        group: 'station-2',
      },
      {
        x: 678,
        y: 842,
        species: 'goblin',
        group: 'station-2',
      },
      {
        x: 1140,
        y: 700,
        species: 'skeleton',
        group: 'station-3',
      },
      {
        x: 1188,
        y: 742,
        species: 'skeleton',
        group: 'station-3',
      },
      {
        x: 1120,
        y: 940,
        species: 'goblin',
        group: 'station-4',
      },
      {
        x: 1168,
        y: 982,
        species: 'goblin',
        group: 'station-4',
      },
    ],
    archive: [
      {
        x: 330,
        y: 350,
        species: 'mireling',
        group: 'station-0',
      },
      {
        x: 378,
        y: 392,
        species: 'mireling',
        group: 'station-0',
      },
      {
        x: 360,
        y: 600,
        species: 'reedbeast',
        group: 'station-1',
      },
      {
        x: 408,
        y: 642,
        species: 'reedbeast',
        group: 'station-1',
      },
      {
        x: 690,
        y: 500,
        species: 'mireling',
        group: 'station-2',
      },
      {
        x: 738,
        y: 542,
        species: 'mireling',
        group: 'station-2',
      },
      {
        x: 780,
        y: 800,
        species: 'reedbeast',
        group: 'station-3',
      },
      {
        x: 828,
        y: 842,
        species: 'reedbeast',
        group: 'station-3',
      },
      {
        x: 1170,
        y: 700,
        species: 'mireling',
        group: 'station-4',
      },
      {
        x: 1218,
        y: 742,
        species: 'mireling',
        group: 'station-4',
      },
      {
        x: 510,
        y: 1100,
        species: 'reedbeast',
        group: 'station-5',
      },
      {
        x: 558,
        y: 1142,
        species: 'reedbeast',
        group: 'station-5',
      },
      {
        x: 1090,
        y: 950,
        species: 'mireling',
        group: 'station-6',
      },
      {
        x: 1138,
        y: 992,
        species: 'mireling',
        group: 'station-6',
      },
    ],
  };
  arrivalPosts.mine = Object.fromEntries(dungeonGuardFormations.mine.map(({x,y},j)=>[j,[x,y]]));
  arrivalPosts.citadel = Object.fromEntries(dungeonGuardFormations.citadel
    .slice(0,6).map(({x,y},j)=>[j,[x,y]]));
  const dungeonTraps = {
    crypt: [
      [220, 350, 'spikes'],
      [520, 370, 'spikes'],
      [220, 640, 'seal'],
      [530, 850, 'spikes'],
      [570, 500, 'spikes'],
      [870, 740, 'seal'],
      [1250, 300, 'spikes'],
      [1270, 690, 'seal'],
      [260, 1300, 'spikes'],
      [780, 1310, 'seal'],
      [1310, 1120, 'spikes'],
      [1000, 1310, 'seal'],
    ],
    archive: [
      [230, 340, 'seal'],
      [520, 330, 'jet'],
      [230, 650, 'seal'],
      [570, 920, 'jet'],
      [590, 450, 'seal'],
      [640, 810, 'jet'],
      [900, 330, 'seal'],
      [1240, 300, 'jet'],
      [1300, 630, 'seal'],
      [350, 1080, 'jet'],
      [430, 1320, 'seal'],
      [850, 1310, 'jet'],
      [900, 880, 'seal'],
      [950, 1260, 'jet'],
      [1330, 1140, 'seal'],
      [990, 1320, 'jet'],
    ],
    mine: [
      [300, 440, 'spikes'],
      [510, 480, 'spikes'],
      [710, 720, 'spikes'],
      [1210, 310, 'jet'],
      [310, 1190, 'spikes'],
      [1200, 680, 'jet'],
      [1280, 1000, 'spikes'],
      [1260, 1250, 'spikes'],
      [970, 1230, 'seal'],
      [240, 790, 'spikes'],
      [770, 860, 'jet'],
      [1300, 220, 'seal'],
      [700, 1310, 'spikes'],
      [910, 580, 'seal'],
      [1320, 580, 'jet'],
      [1220, 760, 'spikes'],
      [230, 1290, 'jet'],
      [640, 1140, 'seal'],
    ],
    abyss: [
      ['seal'],
      ['jet'],
      ['seal'],
      ['jet'],
      ['seal'],
      ['jet'],
      ['seal'],
      ['jet'],
      ['seal'],
      ['jet'],
      ['seal'],
      ['jet'],
      ['seal'],
      ['jet'],
      ['seal'],
      ['seal'],
      ['seal'],
      ['jet'],
    ].map((details,i)=>{
      const [u,v] = lookout.hazards[i];
      return [...lookout.position(u,v),...details];
    }),
    citadel: [
      [642, 702, 'spikes'],
      [876, 756, 'spikes'],
      [780, 912, 'seal'],
      [1032, 666, 'jet'],
      [1116, 996, 'seal'],
      [1284, 1440, 'spikes'],
      [1680, 1452, 'seal'],
      [1404, 1662, 'spikes'],
      [1440, 792, 'seal'],
      [1812, 318, 'seal'],
      [1956, 582, 'spikes'],
      [1416, 360, 'jet'],
      [1842, 948, 'spikes'],
      [468, 1512, 'spikes'],
      [852, 1500, 'seal'],
      [462, 1812, 'jet'],
      [612, 1992, 'spikes'],
      [846, 1758, 'seal'],
      [2076, 1344, 'seal'],
      [2244, 1680, 'spikes'],
      [2460, 1428, 'jet'],
      [2040, 2040, 'seal'],
      [2364, 2160, 'spikes'],
      [2208, 2388, 'seal'],
      [816, 2184, 'seal'],
      [1632, 2172, 'spikes'],
      [2148, 828, 'seal'],
      [1272, 2256, 'spikes'],
    ],
  }; // Curated occupied spaces: each dungeon has an entrance, work/ritual zone, command markers and a boss approach.
  // D04 private-quarter sentence is withheld until a verified quarters-inspection route exists.
  // The entrance below uses an exact, unaltered two-sentence excerpt of approved D04.
  const dungeonLore = {
    mine: "Garun's geometric mark appears on roads and settlements he helped design. At Colossus Mine, he inspects the Ogre wardens and structural supports; Ridge Tyrant handles the wages. Beyond the forge, small machines and angular ornaments fill Garun's workshop.",
    crypt:
      'The Lifebinder brought his skeleton work crews to this old crypt; they were not raised from its graves. Their tools and pay records lie beside the unfinished guest rooms. A building plan shows six places set at the winter table.',
    abyss:
      "Abyss Bastion is preparing equipment for dragon riders and maintains a hatchery for the planned royal air force. The launch platform is unfinished. Veyrith, the Dark Lord's purple personal mount, has no completed fleet to command yet.",
    citadel:
      'The Citadel of Ashes is Marshal Veyra’s academy and the headquarters of the Crown’s professional army. Its officers train soldiers from different peoples to follow the same drill.',
  };
  const dungeonDecor = {
    crypt: [
      [280, 260, 'supply-stack', 'receiving', 'construction'],
      [460, 280, 'tool-rack', 'receiving'],
      [270, 430, 'torch', 'receiving'],
      [420, 480, 'woodpile', 'receiving'],
      [230, 600, 'coffin', 'older-crypt'],
      [510, 600, 'ossuary', 'older-crypt'],
      [230, 870, 'grave-marker', 'older-crypt'],
      [520, 910, 'grave-lamp', 'older-crypt'],
      [580, 450, 'tool-rack', 'conversion-spine'],
      [630, 550, 'woodpile', 'conversion-spine'],
      [580, 730, 'supply-stack', 'conversion-spine', 'construction'],
      [850, 820, 'torch', 'conversion-spine'],
      [1110, 370, 'forge', 'craft-wing'],
      [1250, 440, 'tool-rack', 'craft-wing'],
      [1040, 640, 'weapon-rack', 'craft-wing', 'construction'],
      [1240, 650, 'supply-stack', 'craft-wing', 'construction'],
      [280, 1120, 'sleep-roll', 'guest-lodge'],
      [365, 1120, 'estate-rug', 'guest-lodge'],
      [650, 1210, 'estate-hearth', 'guest-lodge'],
      [525, 1340, 'estate-lounge', 'guest-lodge'],
      [520, 1300, 'warm-brazier', 'guest-lodge'],
      [340, 1020, 'banner', 'guest-lodge'],
      [400, 1240, 'sleep-roll', 'guest-lodge'],
      [590, 1170, 'warm-brazier', 'guest-lodge'],
      [480, 1060, 'game-table', 'guest-lodge'],
      [800, 1150, 'caretaker-table', 'caretaker-study'],
      [880, 1270, 'sleep-roll', 'caretaker-study'],
      [1000, 1250, 'scroll-stack', 'caretaker-study'],
      [800, 960, 'torch', 'caretaker-study'],
      [1110, 900, 'stone-seat', 'protected-retreat'],
      [1150, 1120, 'estate-rug', 'protected-retreat'],
      [1030, 1300, 'estate-hearth', 'protected-retreat'],
      [1240, 1100, 'estate-lounge', 'protected-retreat'],
      [1170, 1100, 'warm-brazier', 'protected-retreat'],
      [1200, 1290, 'stone-seat', 'protected-retreat'],
      [1290, 920, 'warm-brazier', 'protected-retreat'],
      [1270, 1200, 'game-table', 'protected-retreat'],
      [1090, 1280, 'banner', 'protected-retreat'],
      [1340, 1310, 'supply-stack', 'protected-retreat', 'construction'],
      [990, 1180, 'woodpile', 'protected-retreat'],
    ],
    archive: [
      [280, 290, 'scribe-desk', 'record-intake'],
      [450, 290, 'scroll-stack', 'record-intake'],
      [280, 450, 'supply-stack', 'record-intake', 'preservation'],
      [510, 460, 'torch', 'record-intake'],
      [230, 600, 'shelf', 'dry-stacks'],
      [520, 590, 'shelf', 'dry-stacks'],
      [240, 890, 'shelf', 'dry-stacks'],
      [530, 890, 'scribe-desk', 'dry-stacks'],
      [620, 450, 'drying-rack', 'restoration-wing', 'pages'],
      [790, 430, 'drying-rack', 'restoration-wing', 'pages'],
      [600, 780, 'supply-stack', 'restoration-wing', 'pump'],
      [930, 800, 'warm-brazier', 'restoration-wing'],
      [680, 910, 'scroll-stack', 'restoration-wing'],
      [1170, 360, 'scribe-desk', 'restoration-lab', 'alchemy'],
      [1280, 550, 'supply-stack', 'restoration-lab', 'preservation'],
      [1190, 700, 'drying-rack', 'restoration-lab', 'pages'],
      [900, 570, 'rune', 'restoration-lab'],
      [360, 1080, 'water', 'flooded-lower'],
      [490, 1160, 'shelf', 'flooded-lower', 'submerged'],
      [630, 1250, 'water', 'flooded-lower'],
      [800, 1300, 'driftwood', 'flooded-lower'],
      [350, 1250, 'supply-stack', 'flooded-lower', 'pump'],
      [1130, 890, 'scribe-desk', 'keeper-study', 'fish-study'],
      [1000, 920, 'sleep-roll', 'keeper-study'],
      [1200, 1000, 'fishing-net', 'keeper-study'],
      [850, 880, 'stone-seat', 'keeper-study'],
      [900, 1000, 'scroll-stack', 'keeper-study'],
      [1010, 1150, 'shelf', 'preservation-hall'],
      [1300, 1150, 'shelf', 'preservation-hall'],
      [1100, 1310, 'scroll-stack', 'preservation-hall'],
      [1290, 1310, 'torch', 'preservation-hall'],
    ],
    mine: [
      [300, 155, 'ore-sorting-bay', 'receiving-haulage'],
      [409, 148, 'silver-sort-samples', 'receiving-haulage'],
      [510, 155, 'copper-sort-samples', 'receiving-haulage'],
      [581, 227, 'caravan-loading-bay', 'receiving-haulage'],
      [493, 527, 'mine-supports', 'standard-workings'],
      [498, 595, 'silver-ore-face', 'standard-workings'],
      [678, 744, 'copper-ore-face', 'standard-workings'],
      [600, 306, 'mine-supports', 'standard-workings'],
      [509, 717, 'mine-winch', 'standard-workings'],
      [755, 846, 'mine-supports', 'standard-workings'],
      [1115, 738, 'mine-old-markings', 'old-workings'],
      [1110, 248, 'mine-old-markings', 'old-workings'],
      [1220, 215, 'crystal', 'old-workings'],
      [195, 570, 'mine-collapse', 'collapsed-shafts'],
      [201, 663, 'mine-collapse', 'collapsed-shafts'],
      [361, 1318, 'forge', 'repair-forge'],
      [595, 1325, 'tool-rack', 'repair-forge'],
      [168, 1000, 'sleep-roll', 'repair-forge'],
      [1005, 950, 'mine-old-markings', 'colossus-chamber'],
      [1360, 1130, 'crystal', 'colossus-chamber'],
      [1140, 1350, 'stone-marker', 'colossus-chamber'],
      [127, 378, 'torch', 'receiving-haulage'],
      [397, 390, 'ore-cart', 'receiving-haulage'],
      [580, 882, 'ore-cart', 'standard-workings'],
      [495, 849, 'torch', 'standard-workings'],
      [1183, 420, 'ore-cart', 'standard-workings'],
      [1350, 460, 'crystal', 'old-workings'],
      [903, 200, 'stone-marker', 'old-workings'],
      [743, 1292, 'supply-stack', 'repair-forge'],
      [205, 1265, 'ridge-supper', 'repair-forge'],
      [828, 1030, 'mine-supports', 'haulage-loop'],
      [1348, 1355, 'torch', 'colossus-chamber'],
      [1005, 1150, 'stone-seat', 'colossus-chamber', 'geometric-gallery'],
      [1280, 1340, 'game-table', 'colossus-chamber', 'kinetic-collection'],
      [1022, 1341, 'crystal', 'colossus-chamber', 'art-object'],
      // Garun's work crews share their mine lodgings with the Crown wolf riders.
      [173, 1110, 'direwolf-kennel', 'repair-forge', 'mixed-rider-quarters'],
      [343, 980, 'rider-bunk', 'repair-forge', 'mixed-rider-quarters'],
      [420, 1023, 'rider-tack-rack', 'repair-forge', 'mixed-rider-quarters'],
    ],
    abyss: [
      ['hurricane-lantern', 'rider-preparation'],
      ['hurricane-lantern', 'rider-preparation'],
      ['flight-harness-station', 'rider-preparation'],
      ['chain', 'rider-preparation'],
      ['flight-planning-table', 'rider-preparation'],
      ['feed-crate', 'rider-preparation'],
      ['supply-stack', 'rider-preparation'],
      ['roost', 'flight-training'],
      ['banner', 'flight-training'],
      ['ember', 'flight-training'],
      ['chain', 'flight-training'],
      ['chain-anchor', 'flight-training'],
      ['flight-harness-station', 'flight-training'],
      ['scorched-floor', 'flight-training'],
      ['banner', 'hatchery'],
      ['ember', 'hatchery'],
      ['chain', 'hatchery'],
      ['chain', 'hatchery'],
      ['hatchery', 'hatchery'],
      ['egg-cradle', 'hatchery'],
      ['warm-brazier', 'hatchery'],
      ['ember', 'hatchery'],
      ['bone-pile', 'feeding-service'],
      ['ember', 'feeding-service'],
      ['ember', 'feeding-service'],
      ['sleep-roll', 'feeding-service'],
      ['feeding-trough', 'feeding-service'],
      ['carcass-rack', 'feeding-service'],
      ['banner', 'feeding-service'],
      ['hurricane-lantern', 'feeding-service'],
      ['treasure-hoard', 'royal-aerie'],
      ['royal-flight-standard', 'royal-aerie'],
      ['ember-pit', 'royal-aerie'],
      ['roost', 'royal-aerie'],
      ['hurricane-lantern', 'royal-aerie'],
      ['supply-stack', 'royal-aerie'],
      ['claw-scrape', 'royal-aerie'],
      ['royal-launch-platform', 'royal-aerie'],
    ].map((details,i)=>{
      const [u,v] = lookout.fixtures[i];
      return [...lookout.position(u,v),...details];
    }),
    citadel: citadelPlan.fixtures.map(p=>[p.x,p.y,p.structure]),
  };
  const dungeonTrapTuning = {
    crypt: {
      cycle: 3.4,
      warning: 0.93,
      active: 1,
      damage: 0.055,
      radius: 44,
      sealRadius: 60,
      jetLength: 150,
      jetHalfWidth: 30,
      slow: 2.5,
      offset: 1.1,
    },
    archive: {
      cycle: 3.2,
      warning: 0.9,
      active: 1.05,
      damage: 0.06,
      radius: 45,
      sealRadius: 62,
      jetLength: 165,
      jetHalfWidth: 31,
      slow: 2.75,
      offset: 1.05,
    },
    mine: {
      cycle: 3,
      warning: 0.87,
      active: 1.1,
      damage: 0.0675,
      radius: 47,
      sealRadius: 64,
      jetLength: 175,
      jetHalfWidth: 32,
      slow: 3.0,
      offset: 1.0,
    },
    abyss: {
      cycle: 2.85,
      warning: 0.83,
      active: 1.15,
      damage: 0.075,
      radius: 49,
      sealRadius: 66,
      jetLength: 185,
      jetHalfWidth: 33,
      slow: 3.25,
      offset: 0.95,
    },
    citadel: {
      cycle: 2.7,
      warning: 0.8,
      active: 1.2,
      damage: 0.085,
      radius: 51,
      sealRadius: 68,
      jetLength: 195,
      jetHalfWidth: 34,
      slow: 3.5,
      offset: 0.9,
    },
  };
  const dungeonReinforcement = {
    delay: 18,
    targetFraction: 0.5,
    minGroup: 2,
    maxGroup: 4,
    bossMinGroup: 1,
    bossMaxGroup: 2,
    spawnDistance: 320,
    leaderDistance: 180,
    placementSamples: 12,
    fallbackGrid: 4,
    blockedRetry: 0.25,
  };
  const outdoorMiniTrapTuning = {
    vale: dungeonTrapTuning.crypt,
    march: dungeonTrapTuning.archive,
    highlands: dungeonTrapTuning.mine,
    frontier: dungeonTrapTuning.abyss,
    crown: dungeonTrapTuning.citadel,
  };
  // Side dungeons at every regional tier share the same pressure contract as
  // that region's outdoor mini-sites and main boss dungeon, including geometry.
  const sideDungeonTrapTuning = outdoorMiniTrapTuning;
  const outdoorMiniTrapKinds = {
    vale: ['spikes', 'spikes'],
    march: ['spikes', 'seal'],
    highlands: ['spikes', 'jet'],
    frontier: ['jet', 'seal'],
    crown: ['jet', 'seal'],
  };
  const rangedProfiles = {
    goblin: { variant: 'slinger', shotRange: 240, shotSpeed: 816, projectileStyle: 'stone' },
    skeleton: { variant: 'bow guard', shotRange: 290, shotSpeed: 850, projectileStyle: 'arrow' },
    reedbeast: {
      variant: 'spitter',
      hybrid: true,
      shotRange: 250,
      shotSpeed: 650,
      projectileStyle: 'spit',
      projectileSlow: 1.6,
    },
    mireling: {
      variant: 'spitter',
      hybrid: true,
      shotRange: 230,
      shotSpeed: 660,
      projectileStyle: 'spit',
      projectileSlow: 1.6,
    },
    ogre: {
      variant: 'stone thrower',
      hybrid: true,
      shotRange: 260,
      shotSpeed: 600,
      projectileStyle: 'stone',
    },
    orc: {
      variant: 'axe thrower',
      hybrid: true,
      shotRange: 260,
      shotSpeed: 630,
      projectileStyle: 'axe',
    },
    // Only Scramble Order creates these. No regional spawn or charm entry.
    hatchling: {
      hybrid: true,
      shotRange: 320,
      shotSpeed: 680,
      projectileStyle: 'cinder',
    },
    ashbeast: {
      variant: 'cinder spitter',
      hybrid: true,
      shotRange: 270,
      shotSpeed: 680,
      projectileStyle: 'cinder',
    },
  };
  // Authored launcher velocity (world units/second), independently of attack tempo.
  // No historical 1.7x ordinary or 1.15x boss compensation remains.
  // The original *missed-shot distance* is independent of new velocity.
  // Two neutral controls act only on actual physical missile flight. Fortified
  // position bonuses remain independently conditional.
  const projectileFlight = {
    globalSpeedScale: 1,
    hostileSpeedScale: 1,
    ordinaryDefault: { arrow: 850, spectral: 700 },
    ordinaryDistance: {
      goblin: 600, skeleton: 700, reedbeast: 550, mireling: 575,
      ogre: 550, orc: 625, ashbeast: 600, hatchling: 600,
      archer: 650, crownguard: 650, wraith: 650,
    },
    charmedDistance: {
      goblin: 720, skeleton: 840, reedbeast: 660, mireling: 690,
      ogre: 660, orc: 750, ashbeast: 720,
      archer: 900, crownguard: 900, wraith: 780,
    },
    boss: {
      cryptBoneVolley: 720,
      defaultVolley: 700,
      ridgeCargo: 700,
      citadelCanister: 650,
      valeTrackingVolley: 600,
    },
    hero: {
      rangerBasic: 850,
      silverThread: 900,
      rangerCharged: 920,
      rangerHunt: 920,
    },
    companion: {
      archerBasic: 850,
      archerTriple: 900,
      archerPiercing: 920,
      petBasic: { crypt: 650, archive: 700, abyss: 700, fallback: 600 },
      petSkill: { crypt: 700, archive: 750, abyss: 750, fallback: 650 },
    },
  };
  const forests = [
    [
      [470, 850, 210, 280],
      [1850, 1050, 250, 320],
      [550, 1800, 260, 180],
    ],
    [
      [650, 1650, 240, 200],
      [1950, 1000, 200, 300],
      [2050, 2300, 230, 170],
    ],
    [
      [850, 600, 150, 210],
      [1900, 1500, 240, 350],
      [650, 2100, 230, 200],
      [1200, 2700, 260, 180],
      [2750, 1750, 220, 240],
    ],
    [
      [600, 1300, 250, 250],
      [2100, 1900, 270, 260],
      [1100, 2300, 200, 160],
    ],
    [
      [800, 1100, 230, 250],
      [1850, 1600, 240, 300],
      [2400, 1050, 170, 200],
    ],
  ];
  const resourceDepositCounts = [4, 4, 4, 4, 4];
  const teachers = {
    thorn: { learn: [2], train: [1, 2], maxRank: 2 },
    mire: { learn: [3, 4], train: [1, 2, 3, 4], maxRank: 3 },
    ridge: { learn: [5, 6], train: [1, 2, 3, 4, 5, 6], maxRank: 4 },
    warlord: { learn: [7], train: [1, 2, 3, 4, 5, 6, 7], maxRank: 6 },
    citadel: { learn: [8], train: [1, 2, 3, 4, 5, 6, 7, 8], maxRank: 8 },
  };
  // Lesson IDs are persistent. A cast still uses its original slot, form and timers.
  const rangerTraining = {
    caps: { thorn: 2, mire: 3, ridge: 4, warlord: 5, citadel: 6 },
    smithPartners: { crypt: 'thorn', mine: 'ridge', abyss: 'warlord', cindermaw: 'citadel' },
    lessons: [
      // ID, native slot, charged, first teacher, learning price, total through level 6
      [1, 1, false, 'start', 0, 280], [9, 1, true, 'start', 0, 280],
      [2, 2, false, 'thorn', 20, 510], [10, 2, true, 'thorn', 20, 510],
      [3, 3, false, 'mire', 37, 667], [11, 3, true, 'mire', 38, 668],
      [4, 4, true, 'mire', 80, 920],
      [6, 4, false, 'ridge', 110, 810], [14, 6, true, 'ridge', 110, 810],
      [7, 6, false, 'warlord', 500, 2460], [15, 7, true, 'warlord', 500, 2460],
      [8, 8, false, 'citadel', 800, 3320], [16, 8, true, 'citadel', 800, 3320],
    ].map(([id, slot, charged, teacher, price, total]) => ({ id, slot, charged, teacher, price, total })),
  };
  rangerTraining.byId = Object.fromEntries(rangerTraining.lessons.map(l => [l.id, l]));
  rangerTraining.forms = [[], []];
  for (const l of rangerTraining.lessons) rangerTraining.forms[Number(l.charged)][l.slot] = l.id;
  rangerTraining.catalogs = Object.fromEntries(Object.entries(rangerTraining.caps).map(([family, maxRank]) => [
    family, { maxRank,
      learn: rangerTraining.lessons.filter(l => l.teacher === family).map(l => l.id),
      train: rangerTraining.lessons.filter(l => l.teacher === 'start' ||
        rangerTraining.caps[l.teacher] <= maxRank).map(l => l.id) },
  ]));
  const expeditionSupportSkills = {
    sharedTraining: {
      name: 'Shared Training',
      trainers: { thorn: 1, mire: 2, ridge: 3, warlord: 4, citadel: 5 },
      maxRank: 5,
      costs: [0, 140, 140, 140, 140, 140],
      detail: 'Companions inherit discipline bonuses and innate stat growth from the current and fallen hero classes, scaled by current hero level and Shared Training rank. Only melee companions inherit Paladin basic block, including its base chance.',
    },
    sharedStrength: {
      name: 'Shared Strength',
      trainers: { crypt: 1, mine: 2, abyss: 3, cindermaw: 4 },
      laterTrainerCap: 4,
      maxRank: 4,
      costs: [0, 125, 200, 300, 425],
      detail:
        'Companions inherit other bonus HP and damage plus armor-tier and reforge defense bonuses.',
    },
  };
  const progression = { ordinaryXpMultiplier: 0.5, levelGapRewards: [1, 0.75, 0.4, 0.1, 0] };
  // The previous field melee progression now anchors both combat roles.
  // Field captains keep the original multipliers independently of frontline bonuses.
  const ordinaryRangedScaling = [
    { hp: 1.25, damage: 1.15 },
    { hp: 1.4, damage: 1.25 },
    { hp: 1.65, damage: 1.4 },
    { hp: 1.9, damage: 1.6 },
    { hp: 2.2, damage: 1.8 },
  ];
  const fieldCaptainScaling = ordinaryRangedScaling;
  const frontline = { hp: 1.25, damage: 1.05, armor: 1.25 };
  function roleStats(hp, damage, ranged) {
    return ranged ? { hp, damage } : {
      hp: Math.round(hp * frontline.hp),
      damage: Math.ceil(damage * frontline.damage),
    };
  }
  function ordinaryStats(region, ranged) {
    const scale = ordinaryRangedScaling[region];
    return roleStats(Math.round((65 + region * 105) * scale.hp),
      Math.round((7 + region * 8) * scale.damage), ranged);
  }
  const ordinaryMeleeScaling = ordinaryRangedScaling.map((scale, region) => {
    const stats = ordinaryStats(region, false);
    return { hp: stats.hp / (65 + region * 105), damage: stats.damage / (7 + region * 8) };
  });
  const guardianLegacyScaling = [
    { hp: 1.15, damage: 1.1 },
    { hp: 1.3, damage: 1.2 },
    { hp: 1.5, damage: 1.3 },
    { hp: 1.7, damage: 1.45 },
    { hp: 1.9, damage: 1.6 },
  ];
  // Retained for Treasury captains and the Awakening baseline.
  const guardianScaling = [
    { hp: 1.65, damage: 1.35 },
    { hp: 1.85, damage: 1.5 },
    { hp: 2.15, damage: 1.65 },
    { hp: 2.45, damage: 1.85 },
    { hp: 2.85, damage: 2.1 },
  ];
  const guardianBonus = { hp: 1.30, damage: 1.18, armor: 1.25 };
  function guardianStats(region, ranged, awakenedLevel) {
    if (awakenedLevel) {
      // TRUE waves have their own level-based guardian budget. The former
      // melee value becomes the ranged baseline without a second premium.
      const scale = guardianScaling[region];
      const hp = Math.round((120 + 35 * awakenedLevel) * awakenedGuardianScaling.hp);
      const power = Math.round((12 + awakenedLevel) * awakenedGuardianScaling.damage);
      return roleStats(Math.round(hp * scale.hp), Math.round(power * scale.damage), ranged);
    }
    const regular = ordinaryStats(region, ranged);
    return {
      hp: Math.round(regular.hp * guardianBonus.hp),
      damage: Math.ceil(regular.damage * guardianBonus.damage),
    };
  }
  const awakenedGuardianScaling = { hp: 1.35, damage: 1.25 };
  const summonScaling = [
    { hp: 1.35, damage: 1.15 },
    { hp: 1.5, damage: 1.25 },
    { hp: 1.7, damage: 1.4 },
    { hp: 1.9, damage: 1.55 },
    { hp: 2.2, damage: 1.75 },
  ];
  const bossSummoning = {
    normalCap: 3,
    trueCap: 6,
    normalCooldown: 7,
    trueCooldown: 5.5,
    pressureFloor: 2,
    cinderResponse: {
      radius: 1200,
      travelSeconds: 16,
      stallSeconds: 2.5,
      speed: 175,
      joinRadius: 160,
    },
    overrides: {
      warlord: { normalCap: 4, trueCap: 8, minions: 6, captains: 2 },
      cindermaw: { normalCap: 6, trueCap: 8, minions: 6, captains: 2 },
      crypt: { normalCap: 12, trueCap: 6, minions: 4, captains: 2 },
      // Dark Lord's Royal Muster is larger than the generic field-boss cap.
      // TRUE retains its previously approved six defender slots.
      darklord: { normalCap: 4, trueCap: 6 },
    },
  };
  const greenwoodPassives = {
    structuralConsolidation: { normal: 0.94, true: 0.88 },
    rapidDeployment: { normal: 1.08, true: 1.15 },
    prolongedExposure: { normal: 1.1, phase: 1.2 },
  };
  const marchesPassives = {
    groundwaterRecharge: { normal: 0.02, true: 0.05 },
    strainHardening: { perHit: 0.04, maxStacks: 3, duration: 5 },
    emergencyStabilization: {
      threshold: 0.5,
      normal: { reduction: 0.3, duration: 6 },
      true: { reduction: 0.4, duration: 8 },
    },
  };
  // Community Snapshot passive completion. These are additive to, not replacements
  // for, the director-approved Greenwood/Marches passives and authored attacks.
  const snapshotPassives = Object.freeze({
    ridge: {
      baseline: { normal: 0.08, true: 0.12 },
      perArcher: { normal: 0.05, true: 0.06 },
      maxArchers: 3,
      radius: 400,
    },
    mine: {
      shellReduction: { normal: 0.18, true: 0.28 },
      repairFraction: { normal: 0.04, true: 0.06 },
      repairCooldown: 18,
    },
    warlord: {
      baseline: { normal: 0.1, true: 0.15 },
      perOrc: { normal: 0.04, true: 0.05 },
      maxOrcs: 3,
      radius: 380,
      orcDamage: { normal: 0.15, true: 0.25 },
    },
    abyss: {
      baseline: { normal: 0.12, true: 0.18 },
      reduction: { normal: 0.22, true: 0.32 },
      duration: 4,
    },
    citadel: {
      baseline: { normal: 0.1, true: 0.15 },
      reduction: { normal: 0.2, true: 0.3 },
      radius: 390,
    },
    cindermaw: {
      radius: 340,
      threshold: 0.7,
      soloRegen: { normal: 0.005, true: 0.008 },
      bossRegen: { normal: 0.01, true: 0.016 },
      bossHealCap: { normal: 0.12, true: 0.2 },
      allyRegen: { normal: 0.008, true: 0.012 },
      allyCap: 3,
    },
    darklord: {
      reduction: { normal: 0.25, true: 0.35 },
      window: 4,
      triggerHits: 4,
      duration: 6,
      cooldown: 12,
    },
    captains: {
      'supply-highlands': {
        guardRadius: 320,
        baseline: 0.12,
        selfReduction: 0.13,
        guardDamage: 0.2,
      },
      'frontier-overseer': {
        perHitReduction: 0.05,
        maxStacks: 5,
        duration: 5,
        maxStackDamage: 0.15,
      },
    },
  });
  // Columns follow attacks[family]. Normalize only the eligible moves at selection.
  const bossScores = {
    normal: {
      thorn: {
        paladin: [5, 2, 3, 3],
        mage: [2, 5, 3, 3],
        ranger: [1, 5, 4, 3],
        rogue: [4, 3, 4, 3],
      },
      crypt: {
        paladin: [5, 2, 3, 3, 4, 3],
        mage: [2, 3, 3, 5, 3, 3],
        ranger: [1, 5, 3, 4, 4, 3],
        rogue: [4, 3, 3, 4, 5, 3],
      },
      mire: {
        paladin: [5, 2, 3, 3],
        mage: [1, 3, 5, 3],
        ranger: [1, 5, 4, 3],
        rogue: [4, 2, 5, 3],
      },
      archive: {
        paladin: [5, 2, 3, 3, 3],
        mage: [1, 5, 4, 3, 5],
        ranger: [1, 3, 5, 3, 2],
        rogue: [4, 3, 4, 3, 4],
      },
      ridge: {
        paladin: [5, 3, 2, 3],
        mage: [2, 5, 4, 3],
        ranger: [2, 3, 5, 3],
        rogue: [4, 4, 3, 3],
      },
      mine: {
        paladin: [4, 3, 5, 2, 3],
        mage: [3, 5, 4, 3, 3],
        ranger: [2, 4, 4, 5, 3],
        rogue: [3, 4, 5, 2, 3],
      },
      warlord: {
        paladin: [5, 3, 3, 2],
        mage: [2, 5, 3, 3],
        ranger: [2, 3, 3, 5],
        rogue: [4, 5, 3, 2],
      },
      abyss: {
        paladin: [5, 4, 2, 3],
        mage: [4, 5, 3, 3],
        ranger: [2, 3, 5, 3],
        rogue: [3, 5, 4, 3],
      },
      citadel: {
        paladin: [5, 3, 3, 3, 3],
        mage: [4, 3, 4, 3, 3],
        ranger: [3, 3, 5, 3, 3],
        rogue: [5, 3, 4, 3, 3],
      },
      cindermaw: {
        paladin: [5, 4, 3, 3, 4, 4, 3],
        mage: [3, 4, 3, 5, 5, 4, 3],
        ranger: [2, 5, 3, 4, 3, 4, 3],
        rogue: [4, 3, 3, 5, 4, 4, 3],
      },
      darklord: {
        paladin: [5, 3, 3, 4, 4, 3],
        mage: [3, 4, 3, 5, 5, 3],
        ranger: [2, 5, 3, 3, 4, 3],
        rogue: [4, 4, 3, 5, 3, 3],
      },
    },
    true: {
      thorn: {
        paladin: [5, 2, 3, 4],
        mage: [2, 5, 3, 4],
        ranger: [1, 5, 4, 4],
        rogue: [4, 3, 4, 4],
      },
      crypt: {
        paladin: [5, 3, 3, 3, 4, 3],
        mage: [2, 4, 3, 5, 3, 3],
        ranger: [1, 5, 3, 3, 4, 3],
        rogue: [4, 4, 3, 4, 5, 3],
      },
      mire: {
        paladin: [5, 2, 3, 4],
        mage: [1, 3, 5, 4],
        ranger: [1, 5, 4, 4],
        rogue: [4, 2, 5, 4],
      },
      archive: {
        paladin: [5, 3, 3, 3, 4],
        mage: [1, 5, 4, 3, 5],
        ranger: [1, 4, 5, 3, 2],
        rogue: [4, 4, 4, 3, 4],
      },
      ridge: {
        paladin: [5, 3, 2, 4],
        mage: [2, 5, 4, 4],
        ranger: [2, 3, 5, 4],
        rogue: [4, 4, 3, 4],
      },
      mine: {
        paladin: [4, 3, 5, 2, 4],
        mage: [3, 5, 4, 3, 4],
        ranger: [2, 4, 4, 5, 4],
        rogue: [3, 4, 5, 2, 4],
      },
      warlord: {
        paladin: [5, 3, 4, 2],
        mage: [2, 5, 4, 3],
        ranger: [2, 3, 4, 5],
        rogue: [4, 5, 4, 2],
      },
      abyss: {
        paladin: [5, 4, 2, 4],
        mage: [5, 5, 3, 4],
        ranger: [3, 3, 5, 4],
        rogue: [4, 5, 4, 4],
      },
      citadel: {
        paladin: [5, 3, 2, 3, 4],
        mage: [4, 3, 3, 3, 4],
        ranger: [3, 3, 5, 3, 4],
        rogue: [5, 3, 3, 3, 4],
      },
      cindermaw: {
        paladin: [5, 4, 3, 3, 4, 4, 4],
        mage: [3, 4, 3, 5, 5, 4, 4],
        ranger: [2, 5, 3, 4, 3, 4, 4],
        rogue: [4, 3, 3, 5, 4, 4, 4],
      },
      darklord: {
        paladin: [5, 3, 4, 4, 4, 3],
        mage: [3, 4, 4, 5, 5, 3],
        ranger: [2, 5, 4, 3, 4, 3],
        rogue: [4, 4, 4, 5, 3, 3],
      },
    },
    awakening: {
      crypt: {
        paladin: [5, 3, 2, 3, 4, 3],
        mage: [2, 4, 2, 5, 3, 3],
        ranger: [1, 5, 2, 3, 4, 3],
        rogue: [4, 4, 2, 4, 5, 3],
      },
      archive: {
        paladin: [5, 3, 3, 2, 4],
        mage: [1, 5, 4, 2, 5],
        ranger: [1, 4, 5, 2, 2],
        rogue: [4, 4, 4, 2, 4],
      },
      mine: {
        paladin: [4, 3, 5, 2, 3],
        mage: [3, 5, 4, 3, 3],
        ranger: [2, 4, 4, 5, 3],
        rogue: [3, 4, 5, 2, 3],
      },
      abyss: {
        paladin: [5, 4, 2, 3],
        mage: [5, 5, 3, 3],
        ranger: [3, 3, 5, 3],
        rogue: [4, 5, 4, 3],
      },
      citadel: {
        paladin: [5, 4, 2, 3, 2],
        mage: [4, 4, 3, 3, 2],
        ranger: [3, 4, 5, 3, 2],
        rogue: [5, 4, 3, 3, 2],
      },
    },
  };
  const bossBehavior = {
    thorn: {
      close: [0],
      far: [1, 2],
      heroTarget: [1, 2],
      phasePreferred: [2, 1],
      combos: [{ from: 2, to: 1, phase: 'low', chance: 0.45 }],
    },
    crypt: {
      close: [0],
      far: [1, 3],
      heroTarget: [1, 3],
      phasePreferred: [3, 1],
      combos: [{ from: 3, to: 1, phase: 'low', chance: 0.45 }],
    },
    mire: {
      close: [0],
      far: [1, 2],
      heroTarget: [1, 2],
      phasePreferred: [2, 1],
      combos: [{ from: 2, to: 1, phase: 'low', chance: 0.45 }],
    },
    archive: {
      close: [0],
      far: [1, 2],
      heroTarget: [1, 2],
      phasePreferred: [2, 1],
      combos: [{ from: 2, to: 1, phase: 'low', chance: 0.45 }],
    },
    ridge: {
      close: [0],
      far: [1, 2],
      heroTarget: [1, 2],
      phasePreferred: [1, 2],
      combos: [{ from: 1, to: 2, phase: 'low', chance: 0.45 }],
    },
    mine: {
      close: [0, 2],
      far: [1, 3],
      heroTarget: [1, 3],
      phasePreferred: [2, 1],
      combos: [{ from: 2, to: 1, phase: 'low', chance: 0.45 }],
    },
    warlord: {
      close: [0],
      far: [1, 3],
      heroTarget: [1, 3],
      phasePreferred: [2, 1, 3],
      combos: [
        { from: 2, to: 0, phase: 'low', chance: 0.45 },
        { from: 1, to: 3, phase: 'low', chance: 0.35 },
      ],
    },
    abyss: {
      close: [0, 1],
      far: [2],
      heroTarget: [2],
      phasePreferred: [0, 1, 2],
      combos: [
        { from: 0, to: 1, phase: 'low', chance: 0.4 },
        { from: 2, to: 3, phase: 'low', chance: 0.35 },
      ],
    },
    citadel: {
      close: [0],
      far: [1, 2, 3],
      heroTarget: [1, 2, 3],
      phasePreferred: [1, 2, 4],
      combos: [{ from: 1, to: 2, phase: 'low', chance: 0.45 }],
    },
    cindermaw: {
      close: [0, 1, 2, 5],
      far: [0, 3, 4, 6],
      heroTarget: [1, 3, 4],
      phasePreferred: [2, 4, 5, 6],
      combos: [],
    },
    darklord: {
      close: [0, 3, 4],
      far: [1, 2, 3, 5],
      heroTarget: [0, 1, 3, 4, 5],
      phasePreferred: [3, 4, 1, 2],
      combos: [{ from: 1, to: 0, phase: 'high', chance: 0.4 }],
    },
  };
  const trueBossSummons = {
    cap: 6,
    minions: 4,
    captains: 2,
    minionScaling: { hp: 1.5, damage: 1.25 },
    families: {
      thorn: { species: 'wolf', ranged: false },
      crypt: { species: 'skeleton', ranged: false },
      mire: { species: 'mireling', ranged: false },
      archive: { species: 'wraith', ranged: true },
      ridge: { species: 'archer', ranged: true },
      mine: { species: 'ogre', ranged: false },
      warlord: { species: 'orc', ranged: false },
      abyss: { species: 'hatchling', ranged: true },
      cindermaw: { species: 'ashbeast', ranged: false },
      citadel: { species: 'crownguard', ranged: true },
      darklord: { species: 'crownguard', ranged: true },
    },
  };
  // Superior ranks contribute once each. Attack and armor share a percentage.
  const enemyLeaderAura = Object.freeze([
    Object.freeze({ radius: 400, powerPercent: 8, criticalChancePoints: 10, basicFrequencyPercent: 10 }),
    Object.freeze({ radius: 600, powerPercent: 13, criticalChancePoints: 10, basicFrequencyPercent: 10 }),
    Object.freeze({ radius: 600, powerPercent: 17, criticalChancePoints: 10, basicFrequencyPercent: 15 }),
    Object.freeze({ radius: 800, powerPercent: 20, criticalChancePoints: 10, basicFrequencyPercent: 20 }),
  ]);
  // #951 armor audit. Entries are keyed by combat identity, never localized
  // names, mutable HP, displayed levels, ancestry, or the order of a spawn.
  const enemyArmor = {
    // Melee and ranged pairs, ordinary first and then Ringleader.
    regular: {
      goblin: [7, 5, 12, 11], skeleton: [10, 8, 13, 12],
      mireling: [11, 7, 16, 14], reedbeast: [12, 7, 18, 15],
      wolf: [12, 12, 14, 14], ogre: [21, 15, 33, 31],
      orc: [30, 17, 44, 38], archer: [11, 11, 23, 23],
      ashbeast: [43, 26, 60, 51], crownguard: [37, 32, 62, 62],
      wraith: [15, 15, 31, 31], stalker: [31, 31, 45, 45],
    },
    // Called by an ordinary Ringleader. Third value is a ranged backup
    // from a melee caller when its stats differ from a ranged caller.
    backup: {
      goblin: [8, 6], skeleton: [11, 9], mireling: [12, 8], reedbeast: [13, 8, 9],
      wolf: [13, 14], ogre: [22, 16, 19], orc: [31, 18, 23], archer: [12, 12],
      ashbeast: [44, 27, 36], crownguard: [38, 33, 63], wraith: [16, 16], stalker: [32, 32],
    },
    captain: {
      'vale-mason': 17, 'supply-vale': 16, 'supply-march': 20, 'supply-highlands': 37,
      'frontier-overseer': 58, 'supply-crown': 76,
    },
    // Normal boss, TRUE boss, normal summon, TRUE summon, TRUE summoned Ringleader.
    boss: {
      thorn: [18, 20, 7, 9, 11], crypt: [17, 20, 10, 13, 16],
      mire: [26, 33, 8, 13, 18], archive: [34, 42, 6, 10, 13],
      ridge: [47, 57, 6, 9, 13], mine: [58, 72, 14, 21, 30],
      warlord: [72, 86, 16, 24, 34], abyss: [88, 109, 17, 26, 36],
      citadel: [115, 142, 23, 35, 49], cindermaw: [101, 126, 22, 33, 46],
      darklord: [138, 170, 24, 36, 51],
    },
    // Level 18 benchmark. The armor schedule is independent of rematch HP scaling.
    awakened: {
      crypt:   { boss: 150, guards: [74, 64, 143, 122], summons: [56, 108] },
      archive: { boss: 158, guards: [78, 67, 151, 129], summons: [51, 97] },
      mine:    { boss: 166, guards: [82, 71, 158, 135], summons: [62, 119] },
      abyss:   { boss: 174, guards: [86, 74, 166, 142], summons: [65, 125] },
      citadel: { boss: 182, guards: [89, 77, 173, 148], summons: [62, 111] },
    },
    broodling: [22, 18],
  };
  // Keep each existing species and rank as a floor. Where a 25% bonus
  // would lower existing melee armor, raise the ranged starting point.
  function frontlineArmor(row) {
    for (const slot of [0, 2]) {
      const minimum = Math.ceil((row[slot] - 0.5) / frontline.armor);
      row[slot + 1] = Math.max(row[slot + 1], minimum);
      row[slot] = Math.round(row[slot + 1] * frontline.armor);
    }
  }
  for (const [species, row] of Object.entries(enemyArmor.regular))
    if (!['wraith', 'stalker'].includes(species)) frontlineArmor(row);
  for (const entry of Object.values(enemyArmor.awakened)) frontlineArmor(entry.guards);
  enemyArmor.guardian = Object.fromEntries(
    Object.entries(enemyArmor.regular).map(([species, row]) => [
      species, row.map(value => Math.round(value * guardianBonus.armor)),
    ]),
  );
  const ringleaderScaling = {
    hp: 2.5,
    damage: 1.5,
    pursuit: 1.2,
    frenzyThreshold: 0.5,
    frenzyCooldown: 0.6,
    legacyAimFrenzyMultiplier: 0.75,
  };
  // Explicit final Rogue reach. Attack radius and legal acquisition are different dimensions.
  const enemyRogueGeometry = Object.freeze({
    acquisition: Object.freeze({ boss: 600, captain: 528, other: 408 }),
    fallbackRadius: Object.freeze({ boss: 126, captain: 114, other: 96 }),
    mountedCrownRiderDashRadius: 198,
    slabWarningFromOffset: 72,
    slabWarningToOffset: 120,
  });
  // Stable order for the bilingual combat reference. Values are compiled below.
  const maneuverDamage = Object.fromEntries([
    'Bone Hook',
    'Disengaging Shot',
    'Battle Shove',
    'Rockside Slam',
    'Retreating Bog Spit',
    'Reed Spit Screen',
    'Cinder Spit Screen',
    'Retreating Axe',
    'Covering Stone',
    'Alpha Crossbite',
    'Ossuary Rattle',
    'Nightclaw Reversal',
    'Reedquake Kick',
    'Bow Captain Shoulder Break',
    'Shieldwall Counterturn',
    'Ashmane Backlash',
    'Warband Shoulder Drive',
    'Boulderhand Sweep',
    'Bone Archer Pinning Volley',
    'Broodspit Barrage',
    'Veteran Archer Denial Shot',
    'Crown Volley Screen',
    'Axe Thrower Crossfire',
    'Stone Thrower Denial',
    'Crown Direwolf Archer Dash',
    'Crown Direwolf Lance Dash',
    'Wedge',
    'Disarticulation',
    'Drowned Keeper’s Undertow',
    'Garun’s Lateral Load Transfer',
    'Abyss Dragon’s High Yo-Yo',
    'Ash Sentinel’s Reversal',
    'Cindermaw’s Ember Hook',
    'Rotational Slump',
    'Garun’s Passive Earth Pressure',
    'Abyss Dragon’s Wingover',
    'Dust Entrainment',
    'Sand Boil',
    'Mud Pumping',
    'Bad Deal',
    'Soul Drain',
    'Territorial Shove',
    'Captain Reversal',
    'Battlefield Reversal',
    'TRUE Countermaneuver',
  ].map(name => [name, 0]));
  const nightEnemyCombat = {
    wraith: {
      hp: 2.4,
      damage: 1.8,
      skillCooldown: 4.8, recovery: 0.55,
      warning: 0.85,
      radius: 252,
      slow: 2.5,
      heal: 0.08,
      manaDrain: 0.12,
    },
    stalker: {
      hp: 2.6,
      damage: 2.0,
      skillCooldown: 4.2, recovery: 0.6,
      warning: 0.7,
      radius: 93.6,
      pounceSpeed: 560,
      // Night stalker acquisition is wider than its actual 93.6-unit strike area.
      approachRange: 432,
      slow: 3,
    },
  };
  const enemyLeaderConeRadius = 350;
  const roomCaptains = {
    'vale-mason': {
      mentor: 'crypt', species: 'skeleton', name: 'Lifebuilder',
      office: 'Lifebuilder',
      history: 'The Lifebinder’s pupil asks the merchant to show the crew the new stones after work.',
      enduranceHp: 420, visualScale: 1.16, specialRange: 420,
      overtime: { threshold: .7, warning: 1.5, cooldown: 10, radius: 900, cap: 3,
        speed: 1.3, boost: 3 },
      // In attack order: Setting Out, Double Refraction, Perfect Cleavage.
      targetWeights: {
        paladin: [30, 20, 50],
        mage: [40, 35, 25],
        ranger: [45, 20, 35],
        rogue: [30, 30, 40],
      },
      // Ordinary idle radius around the crew, well clear of the boarding point.
      post: [2730, 680],
      // Cumulative protection: malachite, quartz, corundum, diamond.
      mohs: [
        { hp: 1, reduction: 0.04, color: '#69efaa' },
        { hp: 0.75, reduction: 0.11, color: '#f7fffa' },
        { hp: 0.5, reduction: 0.20, color: '#ff5879' },
        { hp: 0.25, reduction: 0.30, color: '#91ebff' },
      ],
      phase: { threshold: 0.5, name: 'High Polish', kind: 'polish' },
      attacks: [
        { name: 'Setting Out', kind: 'line', warning: 1.55, recovery: 1.2, },
        // Captain control uses Dizzy. The shared 0.25 s bonus brings this to 1.25 s.
        { name: 'Double Refraction', kind: 'line', warning: 1.35, recovery: 1, slowDuration: 1, knockback: 100 },
        { name: 'Perfect Cleavage', kind: 'line', warning: 1.65, recovery: 1.35, rootSeconds: 1.5 },
      ],
    },
    'supply-vale': {
      targetWeights: {
        paladin: [3, 4, 5, 2, 4],
        mage: [4, 4, 3, 3, 5],
        ranger: [5, 4, 1, 5, 2],
        rogue: [2, 3, 4, 4, 5],
      },
      mentor: 'thorn',
      name: 'Scornfang',
      office: 'Superintendent of Reclamation',
      history:
        'Thornfang’s Goblin disciple oversees local decommissioning, remediation, salvage and relocation. His office serves Greenwood’s estate works; it is not a new kingdom-wide ministry.',
      // Scornfang is the early-Treasury survivability exception; later
      // captains receive reach/cadence tuning, not an unmeasured 50% HP boost.
      enduranceHp: 390,
      visualScale: 1.16,
      specialRange: 672,
      phase: { threshold: 0.55, name: 'Corrective Action', kind: 'scramble' },
      attacks: [
        {
          name: 'Selective Deconstruction',
          kind: 'line',
          warning: 0.9,
          recovery: 1.15,
          charge: true,
        },
        {
          name: 'Encapsulation',
          kind: 'circle',
          warning: 1.15,
          recovery: 1.15,
          persistent: true,
          slow: true,
          radius: 144,
          fixedRadius: true,
        },
        {
          name: 'Dust Entrainment',
          kind: 'cone',
          warning: 0.7,
          recovery: 0.95,
          slow: true,
          radius: enemyLeaderConeRadius,
        },
        {
          name: 'Cradle-to-Grave Tracking',
          kind: 'volley',
          tracking: true,
          warning: 1,
          shotWarning: 0.45,
          shots: 4,
          shotSpeed: 600,
          shotLife: 1.68,
          recovery: 1.1,
        },
        {
          name: 'Hot Zone',
          kind: 'circle',
          count: 4,
          captainSpread: true,
          paired: true,
          pairWarning: 0.65,
          warning: 0.95,
          recovery: 1.1,
          persistent: true,
          radius: 88.32,
        },
      ],
    },
    'supply-march': {
      targetWeights: {
        paladin: [2, 5, 3],
        mage: [3, 2, 4],
        ranger: [4, 2, 3],
        rogue: [2, 4, 5],
      },
      mentor: 'mire',
      name: 'Direjaw',
      enduranceHp: 680,
      visualScale: 1.18,
      specialRange: 588,
      phase: { threshold: 0.55, name: 'Elastic Rebound', kind: 'molt' },
      attacks: [
        {
          name: 'Flow Sliding',
          kind: 'line',
          warning: 0,
          recovery: 1.2,
          charge: true,
        },
        {
          name: 'Sand Boil',
          angleDegrees: 196,
          kind: 'cone',
          warning: 1.0,
          recovery: 1.05,
          slow: true,
          radius: enemyLeaderConeRadius,
        },
        {
          name: 'Mud Pumping',
          count: 4,
          captainSpread: true,
          kind: 'circle',
          warning: 1.2,
          recovery: 1.1,
          persistent: true,
          slow: true,
          radius: 121.44,
        },
      ],
    },
    'supply-highlands': {
      targetWeights: {
        paladin: [2, 3, 5],
        mage: [4, 5, 2],
        ranger: [5, 3, 2],
        rogue: [2, 4, 5],
      },
      mentor: 'ridge',
      name: 'Crag Tyrant',
      office: 'Treasury captain and the Master of Coin’s disciple',
      history:
        'Crag Tyrant is a horned humanoid mountain tyrant like Ridge Tyrant, not a Wolf. He holds his mentor’s Treasury household, guarding paid accounts, coin stores and the three separate caches. His household security now comprises paid Crown soldiers on armored direwolves, with shared human bunks, direwolf bedding and saddle racks. Wild Highland wolves keep their own dens. Crag believes steady wages and guarded shipments justify strict control, but he serves the Master of Coin rather than running the mint or governing a second province.',
      species: 'ridge',
      enduranceHp: 1650,
      visualScale: 1.2,
      specialRange: 642,
      phase: {
        threshold: 0.55, name: 'Hostile Liquidation', kind: 'howl',
        overtimeSeconds: 6, wardSeconds: 10,
      },
      wardPerUnit: 0.03, wardCap: 0.15, hasteMovement: 1.25,
      attacks: [
        {
          name: 'Hostile Takeover',
          weakenSeconds: 4, hasteSeconds: 3,
          kind: 'line',
          warning: 0.95,
          recovery: 1.25,
          charge: true,
        },
        {
          name: 'Margin Call',
          count: 5,
          captainSpread: true,
          kind: 'circle',
          warning: 1.15,
          recovery: 1.05,
          witherSeconds: 5, antiHeal: 0.30, wardSeconds: 6,
          radius: 118.68,
        },
        {
          name: 'Bad Deal',
          dizzySeconds: 3, push: 100,
          angleDegrees: 360,
          kind: 'cone',
          warning: 0.8,
          recovery: 1.0,
          radius: enemyLeaderConeRadius,
        },
      ],
    },
    'supply-crown': {
      targetWeights: {
        paladin: [3, 2, 5, 3, 5, 3, 3],
        mage: [4, 4, 2, 3, 2, 3, 5],
        ranger: [3, 5, 2, 3, 3, 3, 4],
        rogue: [3, 2, 4, 3, 5, 3, 5],
      },
      mentor: 'cindermaw',
      visualIdol: 'darklord',
      name: 'Dreadmaw',
      office: 'Minister of Agriculture',
      history:
        'Cindermaw’s devoted disciple administers crops, livestock, meat, dairy, poultry, fisheries and their distribution across all five Crown provinces. He co-manages the whole Treasury with the Interior ministry while retaining the guarded Inner Vault. Ridge Tyrant remains Master of Coin, and the Drowned Keeper remains the archivist.',
      enduranceHp: 5000,
      visualScale: 1.19,
      specialRange: 654,
      phase: { threshold: 0.45, name: 'Ash Carapace', kind: 'carapace' },
      summon: {
        name: 'Brood Call',
        species: 'ashbeast',
        cap: 4,
        cooldown: 12,
        warning: 1.15,
        composition: ['melee', 'melee', 'melee', 'ranged'],
        opening: true,
        guardPerSummon: 0.25,
        guardCap: 1,
      },
      attacks: [
        {
          name: 'Subsoiling',
          kind: 'circle',
          dreadMechanic: 'fracture',
          warning: 1.1,
          nextWarning: 0.8,
          recovery: 1,
          radius: 78,
          count: 2,
          orbit: 84,
          fixedRadius: true,
          minimumSeparation: 90,
        },
        {
          name: 'Transhumance',
          kind: 'line',
          dreadMechanic: 'rush',
          warning: 1,
          nextWarning: 0.9,
          recovery: 1.1,
          radius: 66.24,
          legLength: 204,
          speed: 340,
          charge: true,
          lengthFactors: [1, 0.8, 0.6],
          motionLife: 2,
        },
        {
          name: 'Ensiling',
          kind: 'cone',
          dreadMechanic: 'ensiling',
          floorRadius: enemyLeaderConeRadius, // Separate circular hazard beneath the directional vapor.
          warning: 1,
          recovery: 1,
          slow: true,
          radius: enemyLeaderConeRadius,
          angleDegrees: 105,
          vaporLife: 2.2,
          fixedRadius: true,
          persistent: true,
          vaporTick: 0.55,
          slowDuration: 1,
        },
        {
          name: 'Nucleus Herd',
          kind: 'summon',
          dreadMechanic: 'herd',
          warning: 1.15,
          recovery: 0.9,
          species: 'ashbeast',
          summonCap: 4,
        },
        {
          name: 'Purse-Seine Closure',
          kind: 'ring',
          dreadMechanic: 'closure',
          warning: 1.1,
          recovery: 1.1,
          radius: 204,
          initialRadius: 204,
          finalRadius: 132,
          width: 17,
          gapWidth: 1.15,
          duration: 3.2,
          finalBlastRadius: 102,
          fixedRadius: true,
          centerSearchRadius: 60,
          allowedRadii: [204, 174, 144, 120, 108],
          finalRadiusFactor: 0.6,
          finalBlastFactor: 0.5,
          tickInterval: 0.4,
        },
        {
          name: 'Creep Feeding',
          kind: 'circle',
          dreadMechanic: 'feeding',
          selfDefense: true,
          warning: 0.9,
          recovery: 1,
          radius: 0,
          duration: 5,
          cooldown: 10,
          movementFactor: 1.18,
          readinessFactor: 1.2,
        },
        {
          name: 'Evapotranspiration',
          kind: 'circle',
          dreadMechanic: 'steam',
          warning: 1.1,
          nextWarning: 0.8,
          recovery: 1.1,
          radius: 66,
          count: 3,
          orbit: 120,
          vaporLife: 2,
          fixedRadius: true,
          persistent: true,
          vaporTick: 0.55,
          minimumSeparation: 90,
        },
      ],
    },
    'frontier-overseer': {
      targetWeights: {
        paladin: [5, 3, 2],
        mage: [2, 5, 3],
        ranger: [2, 3, 5],
        rogue: [4, 5, 2],
      },
      mentor: 'warlord',
      name: 'Cinder Warlord',
      office: 'Frontier inspection captain',
      history:
        'Cinder Warlord is the Ashen Warlord’s roaming inspector and regional middle manager, not the military governor. His patrol checks roads, work details and occupied settlements. Mandatory Overtime orders at most seven already-present nearby workers into the fight; it cannot create troops from an empty or cleared road. The province still has working markets and repair crews under a compulsory military bureaucracy.',
      enduranceHp: 3000,
      visualScale: 1.18,
      specialRange: 654,
      patrolSpeed: 82,
      inspectionPause: 2.4,
      patrol: [
        [1200, 950],
        [1030, 750],
        [1260, 750],
        [1550, 750],
        [1260, 750],
        [1150, 1290],
        [1125, 1625],
        [1275, 1780],
        [1275, 2160],
        [1480, 2160],
        [1275, 2160],
        [1275, 1625],
        [1050, 1450],
        [1100, 1080],
      ],
      phase: { threshold: 0.6, name: 'Mandatory Overtime', kind: 'overtime' },
      attacks: [
        {
          name: 'Inspection Cleave',
          kind: 'cone',
          warning: 0.85,
          recovery: 1.0,
          radius: enemyLeaderConeRadius,
        },
        {
          name: 'Violation Marker',
          patchRadius: 207,
          kind: 'circle',
          warning: 1.15,
          recovery: 1.0,
          count: 2,
          sequential: true,
          radius: 209.76,
        },
        {
          name: 'Compliance Charge',
          kind: 'line',
          warning: 1.0,
          recovery: 1.2,
          charge: true,
        },
      ],
    },
  };
  // MP is dormant, not deleted. Set manaEnabled=true to reinstate the original resource logic.
  const resourceMode = Object.freeze({ manaEnabled: false });
  const cooldownBalance = Object.freeze({
    reductionPerTalentRank: 0.04,
    // Hostile Dizzy hits hinder hero/companion casting more than sustained Mage frost
    // hinders enemy skills; both use the same temporary recovery mechanic.
    slowRecoveryMultiplier: 0.65,
    enemySlowRecoveryMultiplier: 0.85,
    // Dizzy only. Keep the historical property name for existing integrations.
    slowDurationBonusSeconds: 0.25,
    // Protect hero, companion and pet skill recovery from continuous Rogue
    // pressure. Enemy Dizzy uses the weaker offensive coefficients.
    partyDizzyMaxStacks: 4,
    enemyDizzyMaxStacks: 6,
    slowDamagePenalty: 0.10,
    // Diminishing returns on each overlapping hit, with a party-only cap.
    slowStackPenalty: 0.35,
    enemySlowStackPenalty: 0.15,
    // Hit-time debt survives Slow expiry, but never starts an already-ready cooldown.
    slowDebtFraction: 0.35,
    enemySlowDebtFraction: 0.15,
    // Charged attacks are repeatable without MP; preserve a meaningful burst/heal interval.
    // Skill 1 is class-specific at chargedSkills.first; these are slots 2–8.
    chargedSeconds: Object.freeze({ 2: 6, 3: 14, 4: 16, 5: 15, 6: 10, 7: 18, 8: 25 }),
  });
  // When MP is dormant, Ash-beast ranged hits feed their ember core using real HP loss.
  const ashFeeding = Object.freeze({ healFraction: 0.15 });
  // Life-steal is tied to damage actually inflicted, not the boss's own max HP.
  // Non-siphoning elemental/mechanical bosses await separate cooldown-heal designs.
  const vitalitySiphon = Object.freeze({
    healFraction: 0.15,
    bossFamilies: Object.freeze(['crypt', 'archive', 'darklord']),
  });
  // Provisional non-siphon self-healing, separate from hero skill cooldowns.
  const bossRecovery = Object.freeze({
    abyss: { name: 'Go-Around', healFraction: 0.08, cooldown: 24, warning: 1.6 },
    citadel: { name: 'Ash Reforge', healFraction: 0.1, cooldown: 28, warning: 1.8 },
    darklord: {
      name: 'Second Wind',
      healFraction: 0.05,
      cooldown: 9999,
      warning: 1.8,
      threshold: 0.35,
      damageMultiplier: 0.65,
    },
    threshold: 0.6,
  });
  const manaBalance = {
    perLevel: 5,
    regen: { combat: 1, outOfCombat: 2.5, talentCombat: 0.25, talentOutOfCombat: 0.5 },
    rankCostGrowth: 0.08,
    rangedDrain: { wraith: 0.06, ashbeast: 0.04 },
  };
  const idleWander = {
    ordinary: { radius: 58, speed: 34, minPause: 2.4, maxPause: 6.5 },
    ranged: { radius: 52, speed: 31, minPause: 2.8, maxPause: 7 },
    guardian: { radius: 38, speed: 28, minPause: 3, maxPause: 7.5 },
    captain: { radius: 34, speed: 30, minPause: 2.4, maxPause: 6 },
    ringleader: { radius: 52, speed: 38, minPause: 2, maxPause: 5 },
    boss: { radius: 32, speed: 24, minPause: 3.2, maxPause: 7.5 },
    night: { radius: 54, speed: 36, minPause: 2.2, maxPause: 5.5 },
    summon: { radius: 28, speed: 30, minPause: 2, maxPause: 5 },
  };
  const autoPotionThresholds = { health: 0.5, mana: 0.35 };
  const rangerSupport = {
    healThreshold: 0.7,
    companionHealThreshold: 0.6,
    criticalHealThreshold: 0.3,
    maxConcurrentHeals: 1,
    manaThreshold: 0.35,
    cooldown: 7,
    // Allied Heal cooldowns recover twice as fast only while the party is safe.
    // This applies to Ranger, lawful Charmed ranged and ally-healing pets.
    idleHealCooldownRecoveryMultiplier: 2,
    duration: 5,
    healAmounts: [60, 150],
    manaAmounts: [40, 100],
    healUpgradeCost: 50,
    manaUpgradeCost: 40,
  };
  // Enemy restorative support parallels the Archer's seven-second Heal without
  // altering existing boss self-recovery, lifesteal or specialist attack slots.
  // Profiles use authored species/family IDs, never presentation labels.
  const enemySupportHealing = Object.freeze({
    fraction: 0.05,
    cooldown: rangerSupport.cooldown,
    duration: rangerSupport.duration,
    // Ordinary ranged support includes ranged Ringleaders. Captain casters
    // retain their separate three-second recovery for ordinary allies.
    ordinary: Object.freeze({ missingFraction: 0.75, cooldown: 7, duration: 5 }),
    captainAllyDuration: 3,
    triage: Object.freeze({
      ordinary: rangerSupport.companionHealThreshold,
      leader: rangerSupport.healThreshold,
    }),
    singleRange: 400,
    area: Object.freeze({ range: 400, fraction: 0.1, duration: 5, cooldown: 8, bossThreshold: 0.9 }),
    // Hybrid ranged/melee combatants retain allied ranged triage while gaining
    // their own separate, non-stacking restoration over three seconds.
    hatchling: Object.freeze({ single: 'Wingman', area: 'Formation Recovery' }),
    hybridSelf: Object.freeze({ fraction: 0.1, duration: 3, cooldown: 7, threshold: 0.9 }),
    // Captains sit between ordinary monsters and bosses as support patients.
    // Captain casters retain their own eligibility and leader timer.
    captain: Object.freeze({ missingFraction: 0.5, duration: 5, threshold: 0.9 }),
    // Legacy leader-caster thresholds. Ordinary casters use triage above.
    threshold: 0.75,
    regroupThreshold: 0.9,
    range: 350,
    species: Object.freeze({
      wolf: 'Packheart Howl',
      goblin: 'Scrap Poultice',
      skeleton: 'Bonebind',
      wraith: 'Echo Mend',
      stalker: 'Shadow Stitch',
      mireling: 'Bog Balm',
      reedbeast: 'Sapburst',
      archer: 'Field Dressing',
      crownguard: 'Crown Triage',
      ashbeast: 'Emberheart',
      orc: 'Warband Rally',
      ogre: 'Stone Salve',
    }),
    // Named eligibility follows the canonical attack repertoire and expertise,
    // not the generic boss/captain rank. Their authored ranged techniques and
    // restorative roles do not require the ordinary mob e.ranged flag.
    captains: Object.freeze({
      'supply-vale': 'Salvage Surge', // Scornfang: tracking volley / zone control
      'supply-march': 'Silt Pulse', // Direjaw: water and mud projection
      'supply-crown': 'Grafting', // Dreadmaw: distributed brood care
    }),
    bosses: Object.freeze({
      crypt: 'Reconstitution', // Lifebinder: bolts and estate warding
      mire: 'Baseflow', // Mirejaw: hydrological ranged effects
      archive: 'Rebinding', // Drowned Keeper: ranged water magic
      ridge: 'Bailout', // Ridge Tyrant: ranged cargo/archer command
      abyss: 'Wingman Rally', // Veyrith: aerial battlefield support
    }),
  });
  // Boss telegraphs stay readable, but idle gaps are short and basic attacks only interrupt sustained special pressure occasionally.
  // Sustained loss of fighting room is distinct from idle attack recovery.
  const companionRecall = { arrivalRadius: 100, formationRadius: 55, retreatDamageMultiplier: 0.5, durationSeconds: 5 };
  // #1012: the midline role is approved. Reassess ALL measurements after
  // Rogue balance and owner playtesting, including the smallest song radius.
  const rogueFormation = {
    preferred: 180, cohesion: 200, pursuit: 250, regroup: 160,
    // Lateral and forward displacement, rotated with the travel heading.
    // Pets share their role's seven lanes with Charmed and inherited troops.
    melee: [[-45,60],[45,60],[-90,80],[90,80],[-125,35],[125,35],[0,80]],
    ranged: [[-55,-45],[55,-45],[-85,-95],[85,-95],[-120,-70],[120,-70],[0,-105]],
    meleeBand: [60,140], rangedBand: [60,150],
  };
  const companionJudgment = {
    recoverySeconds: 5,
    recoveryHpFraction: 0.3,
    assessSeconds: 0.4,
    paladinPackRadius: 80,
    supportRadius: 320,
    threatRadius: 320,
    nearThreatRadius: 320,
    heroWeight: 2.5,
    bossWeight: 3.5,
    captainWeight: 2,
    ringleaderWeight: 1.35,
    minimumAllyWeight: 0.5,
    overwhelmRatio: 1.6,
    safeRatio: 1.15,
    minimumEnemyForce: 2,
    woundedFraction: 0.4,
    criticalFraction: 0.2,
    criticalFollowRadius: 420,
    criticalPreferredRadius: 280,
    criticalEnemyMargin: 80,
    criticalArrivalRadius: 18,
    criticalHeroMotionEpsilon: 0.05,
    criticalHeroFollowStop: 45,
    criticalAreaMargin: 12,
    criticalAvoidLookahead: 0.35,
    criticalInstantSafetyMargin: 25,
    criticalChargeSafetyMargin: 60,
    criticalScreenMargin: 15,
    // Max native blocked() probes for critical-retreat planning, not general
    // movement. Shared across companions each simulation tick.
    criticalTerrainChecksPerTick: 200,
    criticalTerrainChecksPerSearch: 100,
    criticalTerrainRetrySeconds: 0.25,
    criticalDirections: 12,
    criticalLocalRadii: [80, 180],
    criticalStep: 40,
    criticalDangerCost: 4000,
    criticalFormationCost: 0.15,
    criticalTravelCost: 0.1,
    woundedThreatForce: 1.5,
    maxAdvanceFromHero: 320,
    heroCommittedRange: 165,
    regroupSeconds: 1.4,
    arrivalRadius: 45,
    // Local following, tactical withdrawal and visible boss cone avoidance.
    ordinarySpeed: 255,
    rangedReactionSeconds: 0.6,
    anonymousCastDistance: 400,
    anchorDangerCost: 140,
    escapeDelay: 0.65,
    escapeSeconds: 1.5,
  };
  const gatheringTravel = {
    petWorkerFamily: 'ridge',
    capacity: 120,
    capacityPerRegion: 30,
    harvestPerSecond: 12,
    retryDestinationSeconds: 12,
    gridStep: 40,
    enemyMargin: 35,
    replanSeconds: 2,
    noticeSeconds: 10,
    defenseSeconds: 8,
  };
  const fieldBossMobility = {
    sampleSeconds: 0.5,
    directions: 12,
    roomRadius: 140,
    bodyRadius: 26,
    minimumDirections: 4,
    recoveryDirections: 6,
    confinedSeconds: 2.5,
    stallSeconds: 3,
    minimumProgress: 8,
    relocationSeconds: 3,
    relocationRings: [150, 200, 250, 350],
    returnSeconds: 1,
    recoveryRings: [0, 90, 180, 270, 360, 450],
    serviceClearance: 180,
    landingClearance: 75,
  };
  const nonHeroMeleeSeconds = 0.75;
  const bossCadence = {
    specialRecoveryMultiplier: 0.25,
    basicCooldown: nonHeroMeleeSeconds,
    // Effective existing reach (historically 600 × 1.2).
    specialRange: 720,
  };
  // Final world-unit footprints for conventional boss/captain attacks.
  // These are gameplay values, not global bonuses; hit detection, warnings,
  // ring travel and eligibility must all consume the same committed geometry.
  const bossAreaGeometry = Object.freeze({
    coneRadius: enemyLeaderConeRadius,
    sectorRadius: 386.4,
    ringInitialRadius: 144.9,
    firstCircleRadius: 124.2,
    otherCircleRadius: 158.7,
    multiCircleRadius: 103.5,
    doubleCircleRadius: 207,
    ringLife: 2.208,
    delayedBlastRadius: 124.2,
    captainDefaultConeRadius: enemyLeaderConeRadius,
    captainDefaultOtherRadius: 117.3,
  });
  const rangedEnemyCombat = {
    legacyAimSeconds: 0.35, // Fallback only for an existing rangedAim without a total.
    cooldown: 1.15,
    retreatFraction: 0.5,
    retreatSpeed: 165,
    ringleaderRetreatMultiplier: 1.2,
    ringleaderHybridMeleeRange: meleeReach.ringleaderHybridStance,
    // Hybrid defensive spacing only during melee recovery, never a permanent
    // ranged-only kite mode. Both values are seconds.
    hybridBackstepSeconds: 0.42,
    hybridBackstepCooldown: 5.5,
    guardianScreenRange: 220,
  };
  const rangerAttackRange = 400;
  const chargedSkills = {
    // Companion preparation and ordinary hero techniques retain 0.65s.
    holdSeconds: 0.65,
    // Hero preparation by class/slot; input selection is separate and constant.
    heroPreparation: Object.freeze({
      paladin: Object.freeze({ 7: 0.9, 8: 1.1 }),
      mage: Object.freeze({ 7: 0.9, 8: 1.25 }),
      ranger: Object.freeze({ 7: 0.85, 8: 1.1 }),
      rogue: Object.freeze({ 8: 1.0 }),
    }),
    tapSeconds: 0.30,
    // The same deliberate gesture selects Charged while ready or cooling.
    // Actual interruptible preparation is determined by the technique.
    queueInput: { holdSeconds: 0.35 },
    // Accumulate actual post-mitigation HP loss only during the fixed hold.
    // A strong hit or several small hits can interrupt, but grazing damage cannot.
    interrupt: { hpFraction: 0.07, minimumHp: 6, recoverySeconds: 0.5 },
    basicDamageMultiplier: 3,
    // Skill 1's three forms use the same rank but independent basic and
    // asymmetric normal/charged readiness; Skills 2–8 keep original figures.
    first: {
      basicSeconds: 0.85,
      normalSeconds: 3,
      paladinNormalSeconds: 2,
      chargedSeconds: { paladin: 5, mage: 7, ranger: 5 },
      paladin: {
        reach: 190,
        reachStep: 12,
        halfWidth: 35,
        halfWidthStep: 4,
        pulses: 2,
        pulseGap: 0.35,
        damagePerPulse: 1.5,
        maxTargets: 8,
      },
      mage: { reach: 440, reachStep: 20, halfWidth: 48, halfWidthStep: 4, damage: 2.4 },
      ranger: {
        launchRange: 450,
        launchStep: 5,
        speed: 800,
        speedStep: 40,
        dizzySeconds: 2,
        dizzyStep: 0.2,
        pathBudget: 680,
        pathStep: 10,
        lifetime: 1.25,
        hitRadius: 22,
        damage: 2.25,
        retreatLock: 5,
        retreatStep: 0.5, // All Hawk steps apply per paid rank.
      },
    },
    manaFractions: { 1: 0.2, 2: 0.3, 3: 0.35 },
    third: { effect: 'party-heal' },
    second: {
      paladin: { shape: 'cone', range: 185, halfAngle: 0.8, effect: 'holy-cleave' },
      mage: { shape: 'circle', radius: 160, radiusStep: 8, effect: 'frost-burst', slow: 3.2, slowStep: 0.3 },
      ranger: { shape: 'circle', range: rangerAttackRange, effect: 'arrow-volley' },
    },
  };
  // Paladin and Mage secondary effects grow every paid rank; Ranger
  // retains even-rank milestones until its own reviewed balance pass. Damage
  // continues to use the existing +15%-of-base-per-rank multiplier.
  const heroTactics = Object.freeze({
    milestones: [2, 4, 6, 8],
    paladin: {
      weaken: {
        tap: { baseStacks: 1, extraRanks: [3, 8], duration: 3, durationStep: 0.5 },
        charged: { baseStacks: 1, extraRanks: [3], duration: 4, durationStep: 0.5 },
        wave: { baseStacks: 2, extraRanks: [], duration: 5, durationStep: 0.5 },
      },
      shield: {
        duration: 8, recovery: 6, reduction: 0.65, reductionStep: 0.015, outgoing: 0.6,
        slowResistance: 0.35, slowResistanceStep: 0.05,
      },
      bash: {
        reach: 115,
        reachStep: 3,
        halfAngle: 0.7,
        push: 120,
        pushStep: 10,
        damage: 1.6,
        eliteDamage: 0.5,
      },
      judgment: { range: 260, damage: 2.0, taunt: 4, tauntStep: 0.5, bossTaunt: 3, recovery: 6 },
      grandJudgment: {
        range: 310,
        radius: 160,
        radiusStep: 5,
        primaryDamage: 3.2,
        splashDamage: 2.0,
        taunt: 6,
        tauntStep: 1,
        bossTaunt: 4,
        recovery: 10,
      },
    },
    mage: {
      interrupt: {
        range: 460, rangeStep: 20, enemyRecovery: 1.1, suppression: 4.5,
        recoveryStep: 0.2, projectileSpeed: 2000,
      },
      frostBolt: { slow: 2, slowStep: 0.25 },
      earthSurge: {
        damage: 3, flatDamage: 20, recovery: 3, landing: 50, radius: 120, halfAngle: Math.PI / 4,
        haste: 2, hasteStep: 0.2, weaken: 3, weakenStep: 0.5,
      },
      implosion: { range: 480, pullFraction: 0.85, spacing: 24 },
      silence: { radius: 165, radiusStep: 10, duration: 2, durationStep: 0.3, casterDuration: 0.75 },
      fracture: {
        range: 480,
        damage: 2.0,
        fraction: 0.15,
        fractionStep: 0.015,
        duration: 4,
        durationStep: 0.25,
      },
      rupture: {
        range: 480,
        radius: 160,
        radiusStep: 8,
        primaryDamage: 3.2,
        splashDamage: 1.8,
        fraction: 0.2,
        fractionStep: 0.015,
        duration: 5,
        durationStep: 0.25,
      },
    },
    ranger: {
      attackRange: rangerAttackRange,
      thread: {
        cooldown: 8, radius: 180, minimumProgress: 0.5, obstructionSeconds: 1.5,
        tiredEnabled: false, // #1002 Ranger playtest
        tiredSeconds: 10, durationByStacks: [1, 0.75, 0.5],
      },
      pin: { damage: 2.4, seconds: 2, step: .2, recovery: 8, leaderRecovery: 16 },
      piercingArrow: { damage: 6, travel: 750, retained: .7 },
      armorbreaker: { percent: 30, percentStep: 5, duration: 4, durationStep: .2 },
      // Ranger equipment and manual buttons. Indices are purchased tiers, never reforge counts.
      gear: {
        // Align the two rows while preserving native cast and cooldown IDs.
        slots: [1, 2, 4, 6, 8],
        chargedSlots: [1, 3, 6, 7, 8],
        heartBonus: [0, .10, .15, .20, .25],
        pierceRank: [0, 0, 1, 4, 8],
        pierceChance: .20,
        rainRank: [0, 1, 3, 5, 8],
        surroundCount: 3, surroundRadius: 150,
      },
      heartseeker: { base: 2.3, bonus: 6, missingCap: .8 },
      volley: { damage: 2.4, recovery: 8, radius: 180, radiusStep: 10, perTarget: 3 },
      // Companion Rally advances every rank, unlike the older paired milestones.
      rally: {
        radius: 350, radiusStep: 20,
        duration: 4, durationStep: 0.2,
        movementPercent: [15, 17, 19, 21, 23, 25, 26, 27],
        attackPercent: [8, 10, 12, 14, 16, 18, 19, 20],
      },
    },
  });
  // Charged versions of advanced hero skills share the 0.65s input hold.
  // They use the same trained rank and +15%-of-base damage growth as their
  // normal versions; Paladin and Mage utility improve each rank, with Ranger
  // still using the older even-rank milestones.
  // Skill 8 is no longer a shared area/heal/immunity template.
  // These distinct class capstones build on existing mitigation, fracture,
  // projectile, and threat mechanics; no new status types are introduced.
  const classUltimates = Object.freeze({
    paladin: {
      normal: {
        radius: 320,
        maxTargets: 8,
        damage: 3,
        heal: 0.15,
        healSeconds: 3,
        healStep: 0.01,
        wardReduction: 0.2,
        wardReductionStep: 0.015,
        wardDuration: 5,
        wardStep: 0.5,
        recovery: 14,
        allyHeal: 0.08,
        allyHealStep: 0.01,
        statusResistance: 0.20,
        statusResistanceStep: 0.03,
      },
      charged: {
        radius: 420,
        radiusStep: 8,
        maxTargets: 10,
        damage: 5.5,
        heal: 0.2,
        healSeconds: 5,
        healStep: 0.015,
        wardReduction: 0.3,
        wardReductionStep: 0.02,
        wardDuration: 7,
        wardStep: 0.75,
        recovery: 20,
        allyHeal: 0.12,
        allyHealStep: 0.015,
        statusResistance: 0.30,
        statusResistanceStep: 0.04,
        cleanse: true,
      },
    },
    mage: {
      normal: {
        duration: 5, durationStep: 0.5, reduction: 0.4, reductionStep: 0.03,
        dizzy: 1.5, dizzyStep: 0.1,
      },
      charged: {
        radius: 260,
        radiusStep: 10,
        maxTargets: 7,
        primaryDamage: 6,
        splashDamage: 5,
        // Brief 25–39% burst window beats same-rank Skill 4's fracture,
        // but remains shorter; distinct Mage techniques stack additively.
        fracture: 0.25,
        fractureStep: 0.02,
        fractureDuration: 2.5,
        fractureDurationStep: 0.2,
      },
      chain: {
        radius: 300,
        radiusStep: 5,
        targets: 3,
        primaryDamage: 6,
        secondaryDamage: 4.5,
        tertiaryDamage: 3,
      },
      chargedChain: {
        radius: 380,
        radiusStep: 10,
        targets: 5,
        primaryDamage: 6,
        secondaryDamage: 6,
        extraDamage: 4,
      },
    },
    ranger: {
      normal: { radius: 600, recovery: 40, seconds: 6, step: .4,
        rescue: 15, rescueStep: 3, treatment: 3, echoes: [15,17,19,21,23,25,27,30] },
      charged: {
        radius: 300, radiusStep: 20, seconds: 5, step: .4,
        arrival: 5, retaliation: 2.5, recovery: 45,
      },
    },
  });
  // Area hit limits are intentional: no repeatable spell clears an
  // unlimited pack. Ranks improve damage/reach, not target-count caps.
  const heroAreaTargetCaps = Object.freeze({
    5: { normal: 6, charged: 8 },
    7: { paladinNormal: 6, paladinCharged: 8 },
  });
  const advancedCharges = Object.freeze({
    5: {
      paladin: { radius: 365, radiusStep: 8, damage: 3.2, weaken: true },
      mage: { radius: 370, radiusStep: 10, damage: 3.0, push: 130, pushStep: 10 },
      ranger: { radius: 370, radiusStep: 10, damage: 2.9, slow: 2, slowStep: 0.2, flight: .45, targets: 4 },
    },
    6: {
      paladin: { radius: 120, radiusStep: 4, damage: 3.4, push: 100, pushStep: 10 },
      mage: { damage: 5.0, recovery: 7, range: 90, dotFraction: 0.05, dotGrowth: 0.03,
        seconds: 3, secondsStep: 0.5, antiHeal: 0.30, antiHealStep: 0.10 },
      ranger: { damage: 4.2, leap: 150, leapStep: 10, seconds: .35 },
    },
    7: {
      paladin: { radius: 500, radiusStep: 8, damage: 6, push: 150, pushStep: 10 },
      mage: { radius: 380, radiusStep: 10, damage: 6, chain: true },
      ranger: { damage: 6 },
    },
    8: {
      paladin: { ...classUltimates.paladin.charged },
      mage: { ...classUltimates.mage.charged },
      ranger: { ...classUltimates.ranger.charged },
    },
  });
  // Phase 2: authored but dormant Rogue Bard foundation. The playable class
  // registry intentionally stays at three until Charm and its tutorial ship.
  // The weapon is a STAFF WITH AN OVERSIZED SUSPENDED JINGLE BELL; reference
  // clothing and accessories are not canonical. Audio is a future asset task.
  // Identity-only pools. Cycle each language independently; never use combat RNG.
  const rogueCharmNicknames = Object.freeze({
    en: Object.freeze(["Pipsqueak","Stinkums","Mittens","Nibbles","Pickles","Wiggles","Snookums","Crumpet","Dumpling","Sir Flops","Bubbles","Tater Tot","Pudding","Fluffbucket","Squiggles","Cupcake","Wobblekins","Fuzzbutt","Butterbean","Cheesepuff","Noodle","Snickerdoodle","Pebbles","Marshmallow","Biscuit","Tickletoes","Sprinkles","Doodles","Tootsie","Chublet","Puddlefoot","Babyfang","Mr. Wiggles","Lady Nibbles","Soggyboots","Muffinface","Rumpus","Boopnose","Dingleberry","Flapjack","Gumdrop","Cuddlebug","Waffles","Noodlehead","Squishums","Pookums","Jellybean","Squeaky","Nutterbutter","Bumblebum","Tippytoes","Pompom","Wigglebottom","Scampers","Tinseltoes","Fluffy Doom","Stinky Pete","Honeybun","Snuffles","Puddlewhisker","Tootle","Crinkle","Sweetpea","Lumpy","Eggnog","Oopsie","Doodlebug","Cabbage","Pumpernickel","Booples"]),
    es: Object.freeze(["Pulguillas","Mocoso","Pelusín","Ñoñito","Chiquitín","Cabezón","Patitas","Bizcochito","Bomboncito","Cucharita","Babosín","Don Calcetín","Doña Croqueta","Tripita","Pompitas","Soplido","Piojito","Churretín","Naricitas","Barriguitas","Papanatas","Patatín","Quesito","Chicharrón","Burbujitas","Puchero","Chupetín","Calabacín","Morcillita","Fideo","Don Babero","Doña Pestañitas","Mojadito","Ñoñerías","Saltarín","Carraspera","Galletita","Mimosín","Pajarito","Pancito","Tontolín","Rabanito","Albondiguita","Puerquito","Cebollín","Lagartijita","Don Patán","Trastito","Guindilla","Pepinillo","Ñiquiñaque","Chiflito","Chisporrote","Cacahuete","Cachetitos","Doña Babita","Peluchín","Pedorretas","Pastelito","Bigotitos","Trompitas","Corazoncito","Chismocito","Panzón","Chancletita","Lagrimitas","Don Ronquiditos","Tiquismiquis","Chirimbolo","Ñoñorrón"]),
  });
  // B1 Rogue balance candidate: Rank 1 values. Rank growth is resolved in
  // hero-combat.js. Preserve native footprints, target eligibility and stacking.
  const roguePerformances = Object.freeze({
    2: Object.freeze({
      tap: Object.freeze({
        range: 225, radius: 225, cap: 3, slow: 2.75,
        seconds: 8, move: 0.12, recovery: 0.06,
      }),
      charged: Object.freeze({
        range: 280, radius: 280, cap: 4, slow: 4.25,
        seconds: 11, move: 0.18, recovery: 0.10,
      }),
    }),
    5: Object.freeze({
      tap: Object.freeze({
        range: 220, radius: 220, cap: 3, seconds: 8,
        slow: 0.90, slowResistance: 0.35, ward: 0, pulseDamage: 0,
      }),
      charged: Object.freeze({
        range: 275, radius: 275, cap: 4, seconds: 12,
        slow: 1.25, slowResistance: 0.50, ward: 0.12, pulseDamage: 0.28,
      }),
    }),
    8: Object.freeze({
      tap: Object.freeze({
        range: 240, radius: 240, cap: 4, damage: 1.15,
        seconds: 9, criticalChance: 0.08, specialDamage: 0.12,
      }),
      charged: Object.freeze({
        range: 310, radius: 310, cap: 6, damage: 1.65,
        silence: 1.5, seconds: 12, criticalChance: 0.12, specialDamage: 0.20,
      }),
    }),
    4: Object.freeze({
      tap: Object.freeze({
        range: 225, radius: 225, cap: 3, seconds: 8,
        dotFraction: 0.03, antiHeal: 0.30, healFraction: 0.06, incomingHealing: 0.15,
      }),
      charged: Object.freeze({
        range: 280, radius: 280, cap: 4, seconds: 12,
        dotFraction: 0.05, antiHeal: 0.45, healFraction: 0.10, incomingHealing: 0.25,
      }),
    }),
    3: Object.freeze({
      tap: Object.freeze({
        range: 225, radius: 225, cap: 2, debt: 1.2,
        seconds: 6, protection: true,
      }),
      charged: Object.freeze({
        range: 280, radius: 280, cap: 3, debt: 1.8,
        silence: 2, seconds: 9, protection: true,
      }),
    }),
    7: Object.freeze({
      tap: Object.freeze({
        range: 225, radius: 225, cap: 2, push: 90, weaken: 6,
        weakenFraction: 0.20, seconds: 8, outgoing: 0.15,
      }),
      charged: Object.freeze({
        range: 290, radius: 290, cap: 4, push: 120, weaken: 9,
        weakenFraction: 0.30, seconds: 12, outgoing: 0.22,
      }),
    }),
    6: Object.freeze({
      tap: Object.freeze({
        range: 225, radius: 225, cap: 2, debt: 0.9,
        seconds: 8, specialRecovery: 0.12,
      }),
      charged: Object.freeze({
        range: 290, radius: 290, cap: 4, debt: 1.5,
        seconds: 12, specialRecovery: 0.18,
      }),
    }),
  });
  const rogueHeroFoundation = Object.freeze({
    charm: Object.freeze({ chance: 0.12 }),
    classId: 'rogue',
    // Rogue-only release cooldowns, independent of the other three classes.
    normalCooldowns: Object.freeze([0, 3, 3, 6, 10, 7, 4, 10, 18]),
    chargedCooldowns: Object.freeze([0, 7, 5, 12, 16, 12, 9, 16, 24]),
    songMaxSeconds: 20,
    songMaxRecoveryBonus: 1,
    weapon: Object.freeze({ kind: 'staff', instrument: 'suspended-jingle-bell', basicCue: 'bell-jingle' }),
    stats: Object.freeze({ hp: 90, mp: 60, power: 18, armor: 3, speed: 300 }),
    talents: Object.freeze({ power: 7, mana: 2, hp: 27, speed: 38 }),
    basic: Object.freeze({
      range: 220, primaryMultiplier: 0.8, splashMultiplier: 0.25,
      splashRadius: 220, finisherSplashRadius: 250,
      secondaryCap: 2, finisherSecondaryCap: 4,
      // Each landed critical basic adds a separate, rank-scaled Cadence.
      criticalCadence: Object.freeze({ seconds: 2, basicDamage: 0.04 }),
    }),
    endure: Object.freeze({ duration: 2, floorHp: 1 }),
  });
  const basicAttackCombo = {
    steps: 3,
    resetSeconds: 4,
    multipliers: [1, 1.1, 1.2],
    finisher: {
      secondaryMultiplier: 0.55,
      paladin: { range: 150, rangeStep: 5, halfAngle: 0.65, halfAngleStep: (Math.PI / 3 - 0.65) / 7, effect: 'cross-cleave' },
      mage: { range: 400, rangeStep: 10, halfAngle: 0.6, effect: 'arcane-wave' },
      ranger: { range: 120, rangeStep: 10, effect: 'resonant-shot' },
    },
  };
  // Ally-sized interpretations; never call enemy boss AI or summon controllers.
  const petCompanions = {
    thorn: {
      name: 'Thornpup',
      role: 'melee',
      specialty: 'Tripwire slows several nearby enemies.',
      color: '#8c9c65',
      first: { name: 'Dynamic Entry', shape: 'target', range: 90, multiplier: 2.6 },
      second: {
        name: 'Tripwire',
        shape: 'circle',
        range: 120,
        radius: 95,
        multiplier: 1.8,
        cap: 4,
        slow: 2,
      },
    },
    crypt: {
      name: 'Little Lifebinder',
      role: 'ranged',
      specialty: 'Stay Alive heals this pet and one wounded ally on impact.',
      color: '#bbafce',
      first: {
        name: 'Stay Alive',
        shape: 'target',
        range: 280,
        multiplier: 1.6,
        heal: 0.1,
        allyHeal: 0.1,
        healRange: 280,
      },
      second: {
        name: 'Algor Mortis',
        shape: 'circle',
        range: 280,
        radius: 85,
        multiplier: 1.2,
        cap: 3,
        slow: 1.5,
      },
    },
    mire: {
      name: 'Mireling',
      role: 'melee',
      specialty: 'A wide flood hits groups; Hydraulic Hop slows one foe.',
      color: '#85a77a',
      first: { name: 'Hydraulic Hop', shape: 'target', range: 100, multiplier: 2.4, slow: 1.5 },
      second: {
        name: 'Little Inundation',
        shape: 'circle',
        range: 120,
        radius: 125,
        multiplier: 2,
        cap: 4,
      },
    },
    archive: {
      name: 'Pocket Keeper',
      role: 'ranged',
      specialty: 'A wide Undertow damages and slows enemies in a line.',
      color: '#75b3b9',
      first: { name: 'Water Jet', shape: 'target', range: 280, multiplier: 2.4 },
      second: {
        name: 'Undertow',
        shape: 'line',
        range: 320,
        halfWidth: 50,
        multiplier: 2.2,
        cap: 5,
        slow: 2,
      },
    },
    ridge: {
      name: 'Little Treasurer',
      role: 'melee',
      specialty:
        'Heavy opening hit and broad, straight-line cargo attacks. The only pet who gathers tribute and joins resource expeditions.',
      color: '#cfaf65',
      first: { name: 'Coinage Bonk', shape: 'target', range: 90, multiplier: 2.8 },
      second: {
        name: 'Rolling Cargo',
        shape: 'line',
        range: 200,
        halfWidth: 40,
        multiplier: 2,
        cap: 4,
      },
    },
    mine: {
      name: 'Pebble Colossus',
      role: 'melee',
      specialty: 'Frequent protective wards and slowing ground compression.',
      color: '#a2bdb2',
      first: {
        name: 'Punching Shear',
        shape: 'target',
        range: 90,
        multiplier: 2.0,
        ward: 0.25,
        duration: 4,
      },
      second: {
        name: 'Tiny Compaction',
        shape: 'circle',
        range: 100,
        radius: 110,
        multiplier: 1.8,
        cap: 4,
        slow: 1.5,
      },
    },
    warlord: {
      name: 'Ash Cadet',
      role: 'melee',
      specialty: 'Two sweeping melee attacks cleave groups.',
      color: '#cd9473',
      first: {
        name: 'Cleaving Combo',
        shape: 'cone',
        range: 105,
        halfAngle: 0.7,
        multiplier: 2.2,
        cap: 3,
      },
      second: {
        name: 'Pursuit Sweep',
        shape: 'cone',
        range: 170,
        halfAngle: 0.65,
        multiplier: 2.1,
        cap: 4,
      },
    },
    abyss: {
      name: 'Veyrith Whelp',
      role: 'ranged',
      specialty: 'Powerful single-target burst and vortex splash.',
      color: '#b692d0',
      first: { name: 'Compressor Puff', shape: 'target', range: 280, multiplier: 3.6 },
      second: {
        name: 'Wake Vortex',
        shape: 'circle',
        range: 260,
        radius: 110,
        multiplier: 2.4,
        cap: 4,
        slow: 1,
      },
    },
    citadel: {
      name: 'Little Marshal',
      role: 'ranged',
      specialty: 'Precise line and fan attacks have no projectile travel.',
      color: '#a8bacc',
      first: {
        name: 'Precise Contouring',
        shape: 'line',
        range: 280,
        halfWidth: 25,
        multiplier: 1.9,
        cap: 2,
      },
      second: {
        name: 'Fractional Resurfacing',
        shape: 'cone',
        range: 260,
        halfAngle: 0.45,
        multiplier: 1.8,
        cap: 3,
        slow: 1,
      },
    },
    cindermaw: {
      name: 'Cinder Cub',
      role: 'melee',
      specialty: 'A ring attack hits crowds; the charged strike grants a stronger ward.',
      color: '#dc9d6e',
      first: {
        name: 'Little Cordon',
        shape: 'circle',
        range: 100,
        radius: 90,
        multiplier: 1.7,
        cap: 4,
      },
      second: {
        name: 'Parens Patriae',
        shape: 'target',
        range: 110,
        multiplier: 2,
        ward: 0.35,
        duration: 4,
      },
    },
    darklord: {
      name: 'Pocket Sovereign',
      role: 'melee',
      specialty: 'Bonus damage against wounded foes and a narrow line follow-up.',
      color: '#ac99c6',
      first: {
        name: 'Veteran’s Repertoire',
        shape: 'target',
        range: 100,
        multiplier: 2.6,
        woundedThreshold: 0.35,
        woundedBonus: 0.25,
      },
      second: {
        name: 'Pathfinder’s Gambit',
        shape: 'line',
        range: 210,
        halfWidth: 30,
        multiplier: 2,
        cap: 3,
      },
    },
  };
  const companionSkills = {
    guardCooldown: 12,
    provoke: Object.freeze({ range: 260, duration: 4, bossDuration: 3, cooldown: 6 }),
    globalCooldown: 1.5,
    veteran: {
      expeditionRank: 4,
      soldierWard: 0.2,
      soldierWardSeconds: 2,
      coveringRange: 150,
      coveringSlow: 1,
    },
    first: {
      cooldown: 7,
      multiplier: 3,
      soldier: { name: 'Power Strike' },
      archer: { name: 'Triple Shot' },
    },
    second: {
      cooldown: 12,
      unlockHeroSlot: 2,
      soldier: {
        name: 'Holy Cleave',
        shape: 'cone',
        range: 185,
        halfAngle: 0.8,
        multiplier: 2.2,
        effect: 'holy-cleave',
      },
      archer: {
        name: 'Piercing Volley',
        shape: 'line',
        range: 480,
        halfWidth: 55,
        multiplier: 2.4,
        effect: 'piercing-volley',
      },
    },
  };
  // Per-class switches control automatic basics whether moving or stationary.
  const movementBasicClasses = { paladin: true, mage: true, ranger: true };

  // Live balance ownership. Arrays retain their original slot/tier indices and fallbacks.
  // Historical migration mappings and procedural coordinates intentionally remain separate.
  const rangedCompanionBasicRange = 320;
  const balance = {
    dungeonRetrySeconds: 90,
    hpLossPerSecond: 0.20,
    overkillFraction: 0.30,
    mountedMovementMultiplier: 1.3,
    // Historical comparison only. Runtime attack dimensions are final.
    enemySpecialReachMultiplier: 1.2,
    // Approved hostile ranged BASIC reach is an absolute final distance, not
    // another 10% bonus on a legacy species-specific shotRange.
    enemyRangedBasicRange: 320,
    enemyMeleeBasicInterval: nonHeroMeleeSeconds,
    enemyOrdinaryMeleePursuitSpeed: 175,
    // Melee/ordinary enemy awareness keeps its separate historical tuning.
    enemyAcquisitionRangeMultiplier: 1.1,
    // All ordinary and elite basic reach comes from meleeReachTuning.
    meleeBasicRange: meleeReach.enemy,
    eliteMeleeBasicRange: meleeReach.elite,
    enemyAcquisitionRange: 260,
    fortifications: {
      incomingMultiplier: 0.6,
      rangeMultiplier: 1.3,
      projectileSpeedMultiplier: 1.3,
      compoundHalfSize: 190,
      // Global outdoor garrison pursuit leeway, derived from position (no saved timer).
      outdoorLeeway: 200,
      interiorZones: ['abyss', 'citadel', 'side-highlands-signal', ...supplyRooms.map((r) => r.id)],
      outdoorAreas: [
        {
          zone: 'crown',
          id: 'citadel-command',
          bounds: [2350, 2800, 700, 1100],
          districts: ['citadel-command'],
        },
        {
          zone: 'crown',
          id: 'fortress-approach',
          bounds: [2990, 3370, 2660, 3000],
          districts: ['fortress-approach'],
        },
        {
          zone: 'crown',
          id: 'dark-fortress-court',
          bounds: [3000, 3550, 3000, 3500],
          districts: ['fortress-approach'],
        },
      ],
      launchHeight: 18,
      arcHeight: 58,
      lowObstacleStructures: [
        'fence',
        'patched-fence',
        'barricade',
        'crate',
        'crates',
        'supply-stack',
        'cart',
        'broken-cart',
        'ore-cart',
        'fallen-log',
        'burned-log',
        'stump',
        'charred-stump',
      ],
      lowPartitionIds: [
        'old-crypt-screen',
        'work-screen',
        'stack-screen',
        'drying-screen',
        'lab-screen',
        'roost-shelf',
      ],
    },
    friendlyProjectiles: { hitRadius: 22, lifeSeconds: 3, skillSpeed: 550 },
    nightTempo: {
      baseBonus: 0.1,
      perVictoryBonus: 0.0075,
      maxBonus: 0.25,
    },
    economy: {
      startingCrowns: 30,
      deathPenaltyFraction: 0.2,
      basicBarracksDeathPenaltyFraction: 0.15,
      fullBarracksDeathPenaltyFraction: 0.05,
      preparationTonicCost: 70,
      reforgePriceDivisor: 2,
    },
    rewards: {
      trueBossMultiplier: 2,
      awakenedBossCrowns: [500, 600, 700, 800, 1000],
      awakenedBossXp: [1000, 1250, 1500, 1750, 2000],
      dungeonClearCrowns: [100, 220, 400, 650, 900],
      fieldCaptainCrownsMultiplier: 2.5,
      fieldCaptainXpMultiplier: 2,
      ringleaderMultiplier: 1.5,
      roomGuardCrownsFraction: 0.35,
    },
    classes: {
      paladin: { icon: '🛡️', hp: 120, mp: 60, power: 18, armor: 11, speed: 300 },
      mage: { icon: '🧙‍♀️', hp: 90, mp: 100, power: 22, armor: 3, speed: 300 },
      ranger: { icon: '🏹', hp: 105, mp: 70, power: 20, armor: 5, speed: 320 },
    },
    // Innate class identity is automatic from level 1. Existing class bases and talents stay intact.
    classPassives: {
      defaultArmorEffectiveness: 0.35,
      paladin: {
        hpPerLevel: 5, armorEffectivenessPerLevel: 0.01,
        basicBlockBase: 0.20, basicBlockPerLevelGained: 0.01,
      },
      mage: { powerPerLevel: 2 },
      ranger: { speedPerLevel: 3, cooldownReductionPerLevel: 0.01 },
      // Avoid zero/negative recovery from high-level Ranger plus cooldown training.
      maxTotalCooldownReduction: 0.6,
    },
    disciplines: {
      maxRanks: [5, 5, 5, 3],
      profiles: {
        paladin: { power: 7, mana: 2, hp: 33, speed: 38 },
        mage: { power: 9, mana: 3, hp: 27, speed: 41 },
        ranger: { power: 8, mana: 2, hp: 29, speed: 41 },
      },
      resetCost: 250,
    },
    instructors: {
      skillCeilings: Object.fromEntries(
        Object.entries(teachers).map(([id, def]) => [id, def.maxRank]),
      ),
      expeditionCeilings: { thorn: 2, mire: 3, ridge: 4, warlord: 5, citadel: 6 },
    },
    skills: {
      costs: [0, 0, 15, 10, 25, 40, 20, 45, 60],
      cooldowns: [0, 0.85, 3, 8, 12, 9, 4, 12, 18],
    },
    // Geographical town policy: distinct existing mechanic thresholds, with
    // a Millhaven-only expansion for the reconstructed civic settlement.
    townSafety: {
      disengage: 160,
      acquisition: 170,
      healing: 170,
      tacticalRoute: 185,
      eliteSpawn: 220,
      initialSpawn: 260,
      trueSpawn: 320,
      packRelocation: 390,
      millhavenExpansion: 220,
    },
    pursuit: {
      burstSeconds: 1.2,
      burstMultiplier: 1.5,
      mercyStartRadius: 300,
      // Ordinary/guardian/melee Ringleader actors share the one native burst:
      // 1.2s boosted + 2s ordinary speed, all regions; summons of bosses
      // and captains are ineligible. No new ability, attack or Slow.
      meleeRecoverySeconds: 2,
    },
    growth: { xpPerLevel: 120, hpPerLevel: 25 },
    barracks: { buildCost: 20, fullUpgradeCost: 100 },
    equipment: {
      tiers: { crypt: 1, mine: 2, abyss: 3, cindermaw: 4 },
      prices: { weapon: [0, 100, 450, 1000, 2000], armor: [0, 80, 300, 700, 1200] },
      bonuses: { weapon: [0, 15, 35, 55, 70], armor: [0, 5, 12, 20, 28] },
      reforgeBonus: { weapon: 5, armor: 3 },
    },
    companions: {
      ringleaderTrainingCost: 100,
      // Shared individual mastery budget. The same three thresholds apply to
      // Charmed creatures, Soldiers, Rangers and boss pets. All coefficients
      // are small, additive per tier, and never alter ability reach/cooldowns.
      mastery: {
        thresholds: [4, 10, 18],
        nativeDamagePerTier: 0.03,
        directDamagePerTier: 0.04,
        controlDamagePerTier: 0.025,
        slowSecondsPerTier: 0.075,
        pushUnitsPerTier: 10,
        siphonFractionPerTier: 0.005,
        dustWardReductionPerTier: 0.01,
      },
      // One native species maneuver, then one bounded elite signature after
      // companion Skill 2. Shared squad spacing prevents simultaneous spam.
      charmedSkills: {
        basicCooldown: 12,
        signatureCooldown: 22,
        globalCooldown: 1.5,
        basicSquadSpacing: 1.1,
        eliteSquadSpacing: 3.5,
        meleeManeuverReach: 175,
        basicSlowSeconds: 1.3,
        signatureSlowSeconds: 1.6,
        signatureTargetCap: 2,
        pushDistance: 80,
        signaturePushDistance: 100,
        retreatDistance: 85,
        dustWardSeconds: 1.65,
        dustWardReduction: 0.15,
      },
      // Owner-selected third heritage skill for each Charmed species (#589).
      // This is a friendly adaptation, not the hostile boss's attack/AI.
      charmHeritage: Object.freeze({
        goblin: { name: 'Dust Entrainment', shape: 'cone', range: 110, halfAngle: 0.68, multiplier: 0, cooldown: 26, cap: 2, slow: 1.3 },
        skeleton: { name: 'Disarticulation', shape: 'single', range: 105, multiplier: 0, cooldown: 28, cap: 1, push: 100 },
        // Hydraulic Jump shares Mirejaw's damage while retaining the companion leap.
        mireling: { name: 'Hydraulic Jump', shape: 'single', range: 160, multiplier: 0, cooldown: 32, cap: 1, dash: 90 },
        reedbeast: { name: 'Mud Pumping', shape: 'circle', radius: 85, range: 170, multiplier: 0, cooldown: 34, cap: 2, slow: 1.5 },
        wolf: { name: 'Crowd Dispersal', shape: 'circle', radius: 105, range: 105, multiplier: 0, cooldown: 32, cap: 2, push: 100 },
        ogre: { name: 'Lateral Load Transfer', shape: 'line', range: 145, halfWidth: 24, multiplier: 0, cooldown: 30, cap: 2 },
        orc: { name: 'Flank Command', shape: 'single', range: 125, multiplier: 0, cooldown: 28, cap: 1, dash: 65 },
        archer: { name: 'Bad Deal', shape: 'cone', range: 115, halfAngle: 0.65, multiplier: 0, cooldown: 30, cap: 2 },
        ashbeast: { name: 'Broodscreen Roar', shape: 'circle', radius: 110, range: 110, multiplier: 0, cooldown: 36, cap: 2, push: 100 },
        crownguard: { name: 'Reversal', shape: 'single', range: 110, multiplier: 0, cooldown: 28, cap: 1, push: 100 },
        wraith: { name: 'Pressure Grouting', shape: 'circle', radius: 95, range: 205, multiplier: 0, cooldown: 34, cap: 2, slow: 1.7 },
        stalker: { name: 'Flank Command', shape: 'single', range: 140, multiplier: 0, cooldown: 30, cap: 1, dash: 70 },
      }),
      // Night skills keep separate clocks and effects. Soul Drain shares direct potency.
      charmNightNative: Object.freeze({
        wraith: { name: 'Soul Drain', shape: 'circle', radius: 160, range: 200, multiplier: 0, cap: 2, slow: 1.35, siphon: 0.08 },
        stalker: { name: 'Shadow Pounce', shape: 'single', range: 165, multiplier: 0, cap: 1, slow: 1.6, dash: 85 },
      }),
      // Native friendly creature baselines, keyed by actual authored subtype.
      // These values do not inherit hostile region/night/elite scaling.
      // Melee shares enemyMeleeBasicInterval. Ranged profiles own their shot timings.
      charmed: {
        goblin: {
          // The starting Rogue has no inherited company bonuses in Greenwood.
          // Modest native HP/power improves early boss contribution.
          melee: { hp: 112, damage: 12, armor: 4, trainedArmor: 7, speed: 1.14, reach: 65 },
          ranged: { hp: 100, damage: 13, armor: 3, trainedArmor: 7, speed: 1.1, interval: 1.03, reach: 240, retreat: 120, style: 'stone', shotSpeed: 816 },
        },
        skeleton: {
          melee: { hp: 126, damage: 14, armor: 5, trainedArmor: 7, speed: 0.98, reach: 70 },
          ranged: { hp: 114, damage: 14, armor: 4, trainedArmor: 6, speed: 1, interval: 1, reach: 290, retreat: 155, style: 'arrow', shotSpeed: 850 },
        },
        mireling: {
          melee: { hp: 122, damage: 12, armor: 6, trainedArmor: 9, speed: 0.95, reach: 72 },
          ranged: { hp: 110, damage: 12, armor: 4, trainedArmor: 8, speed: 0.97, interval: 1.08, reach: 230, retreat: 105, style: 'spit', shotSpeed: 660 },
        },
        reedbeast: {
          melee: { hp: 138, damage: 13, armor: 7, trainedArmor: 11, speed: 0.93, reach: 74 },
          ranged: { hp: 118, damage: 13, armor: 5, trainedArmor: 11, speed: 0.96, interval: 1.1, reach: 250, retreat: 125, style: 'spit', shotSpeed: 650 },
        },
        wolf: {
          melee: { hp: 112, damage: 15, armor: 4, trainedArmor: 5, speed: 1.2, reach: 68 },
        },
        ogre: {
          melee: { hp: 176, damage: 19, armor: 10, trainedArmor: 16, speed: 0.8, reach: 86 },
          ranged: { hp: 152, damage: 17, armor: 8, trainedArmor: 17, speed: 0.83, interval: 1.23, reach: 260, retreat: 115, style: 'stone', shotSpeed: 600 },
        },
        orc: {
          melee: { hp: 138, damage: 15, armor: 7, trainedArmor: 11, speed: 1.02, reach: 78 },
          ranged: { hp: 122, damage: 15, armor: 5, trainedArmor: 12, speed: 1.04, interval: 1.06, reach: 260, retreat: 125, style: 'axe', shotSpeed: 630 },
        },
        archer: {
          melee: { hp: 110, damage: 12, armor: 4, speed: 1.06, reach: 72 },
          ranged: { hp: 104, damage: 14, armor: 3, trainedArmor: 7, speed: 1.08, interval: 0.94, reach: 280, retreat: 150, style: 'arrow', shotSpeed: 850 },
        },
        ashbeast: {
          melee: { hp: 154, damage: 17, armor: 8, trainedArmor: 12, speed: 1.08, reach: 78 },
          ranged: { hp: 134, damage: 16, armor: 6, trainedArmor: 12, speed: 1.04, interval: 1.16, reach: 270, retreat: 130, style: 'cinder', shotSpeed: 680 },
        },
        crownguard: {
          melee: { hp: 148, damage: 16, armor: 9, trainedArmor: 16, speed: 0.99, reach: 78 },
          ranged: { hp: 130, damage: 15, armor: 7, trainedArmor: 14, speed: 1, interval: 0.98, reach: 280, retreat: 150, style: 'arrow', shotSpeed: 850 },
        },
        // Night species join the friendly roster only through exact Rogue
        // Charm authorization; they are not added to the outdoor spawn pool.
        wraith: {
          ranged: { hp: 108, damage: 13, armor: 4, trainedArmor: 9, speed: 1.05, interval: 1.1, reach: 225, retreat: 120, style: 'spectral', shotSpeed: 700 },
        },
        stalker: {
          melee: { hp: 125, damage: 16, armor: 5, trainedArmor: 8, speed: 1.14, reach: 74 },
        },
      },
      hp: { soldier: 120, archer: 105, pet: 112 },
      armor: { soldier: 10, archer: 5, pet: 6 },
      petDamage: 13,
      petFirstCooldown: 8,
      petSecondCooldown: 12,
      petRangedBasicInterval: 0.85,
      // Basic attacks only; melee pets and Soldier can be overridden separately.
      soldierMeleeBasicRange: meleeReach.soldier,
      petMeleeBasicRange: meleeReach.pet,
      petFormation: {
        side: 130,
        sidePerRow: 35,
        forwardPerRow: 20,
        meleeHero: { melee: -35, ranged: -110 },
        rangedHero: { melee: 90, ranged: -35 },
      },
      archerBasicRange: rangedCompanionBasicRange,
      petBasicRange: rangedCompanionBasicRange,
      petRetreatRange: 150,
      petPreferredRange: rangedCompanionBasicRange - 30,
      petFollowStop: 20,
      hpPerLevel: 12,
      vitalityPerRank: 0.1,
      vitalityCost: 200,
      recruitPrices: { soldier: 70, archer: 100 },
      barracksRecruitPrices: { soldier: 60, archer: 85 },
      recoveryCost: 40,
      treatmentCost: 30,
      activeCaps: [0, 2, 3, 3, 4, 5, 6],
    },
  };

  // Tactical behavior is enabled independently of future burst compression.
  // Names and effects are authored here; all species have a fallback maneuver.
  const rogueMoves = {
    ordinary: { name: 'Desperate Feint', style: 'snare', coefficient: 0.18 },
    guardian: { name: 'Territorial Shove', style: 'shove', coefficient: maneuverDamage['Territorial Shove'] },
    // The old universal Ringleader Ambush is retired: elites have a
    // species-specific signature, with separate melee and ranged versions.
    rangedGuardian: {
      name: 'Guardian Covering Withdrawal',
      style: 'withdraw',
      coefficient: 0.18,
      warning: 1.0,
      retreat: 115,
      slowSeconds: 2,
    },
    rangedFallback: {
      name: 'Covering Withdrawal',
      style: 'withdraw',
      coefficient: 0.15,
      warning: 0.85,
      retreat: 105,
      slowSeconds: 2,
    },
    ranged: {
      wolf: { name: 'Covering Howl', style: 'withdraw', coefficient: 0.16, retreat: 115 },
      goblin: { name: 'Blinding Dust', style: 'snare', coefficient: 0.12, blinds: 1.65 },
      skeleton: { name: 'Bowguard Withdrawal', style: 'withdraw', coefficient: 0.16, retreat: 115 },
      wraith: { name: 'Spectral Backstep', style: 'withdraw', coefficient: 0.14, retreat: 120 },
      stalker: { name: 'Shadow Screen', style: 'withdraw', coefficient: 0.16, retreat: 125 },
      mireling: { name: 'Retreating Bog Spit', style: 'snare', coefficient: maneuverDamage['Retreating Bog Spit'] },
      reedbeast: { name: 'Reed Spit Screen', style: 'snare', coefficient: maneuverDamage['Reed Spit Screen'] },
      archer: { name: 'Disengaging Shot', style: 'withdraw', coefficient: maneuverDamage['Disengaging Shot'], retreat: 120 },
      crownguard: { name: 'Shielded Backstep', style: 'withdraw', coefficient: 0.18, retreat: 105 },
      hatchling: { name: 'Break Turn', style: 'withdraw', coefficient: 0.16, retreat: 110 },
      ashbeast: { name: 'Cinder Spit Screen', style: 'snare', coefficient: maneuverDamage['Cinder Spit Screen'] },
      orc: { name: 'Retreating Axe', style: 'withdraw', coefficient: maneuverDamage['Retreating Axe'], retreat: 110 },
      ogre: { name: 'Covering Stone', style: 'withdraw', coefficient: maneuverDamage['Covering Stone'], retreat: 95 },
    },
    captain: { name: 'Captain Reversal', style: 'shove', coefficient: maneuverDamage['Captain Reversal'] },
    boss: { name: 'Battlefield Reversal', style: 'dash', coefficient: maneuverDamage['Battlefield Reversal'] },
    trueBoss: { name: 'TRUE Countermaneuver', style: 'dash', coefficient: maneuverDamage['TRUE Countermaneuver'] },
    species: {
      wolf: { name: 'Flanking Snap', style: 'dash', coefficient: 0.18 },
      goblin: { name: 'Blinding Dust', style: 'snare', coefficient: 0.12, blinds: 1.65 },
      skeleton: { name: 'Bone Hook', style: 'shove', coefficient: maneuverDamage['Bone Hook'] },
      wraith: { name: 'Fading Grasp', style: 'snare', coefficient: 0.13 },
      stalker: { name: 'Shadow Sidestep', style: 'dash', coefficient: 0.18 },
      mireling: { name: 'Bog Tangle', style: 'snare', coefficient: 0.14 },
      archer: { name: 'Disengaging Shot', style: 'shove', coefficient: maneuverDamage['Disengaging Shot'] },
      crownguard: { name: 'Shield Reposition', style: 'shove', coefficient: 0.2 },
      ashbeast: { name: 'Cinder Feint', style: 'dash', coefficient: 0.18 },
      orc: { name: 'Battle Shove', style: 'shove', coefficient: maneuverDamage['Battle Shove'] },
      ogre: { name: 'Rockside Slam', style: 'shove', coefficient: maneuverDamage['Rockside Slam'] },
    },
    captains: {
      'vale-mason': { name: 'Wedge', style: 'shove', wedge: true, radius: 114, push: 85, warning: 0.95, coefficient: maneuverDamage['Wedge'] },
      'supply-vale': { name: 'Impoundment', style: 'snare', coefficient: 0.2 },
      'supply-march': { name: 'Pullout Resistance', style: 'snare', coefficient: 0.2 },
      'supply-highlands': {
        name: 'Crag Tyrant’s Shoulder Feint',
        style: 'shove',
        coefficient: 0.22,
      },
      'supply-crown': { name: 'Dreadmaw’s Ash Snare', style: 'snare', coefficient: 0.22 },
      'frontier-overseer': {
        name: 'Cinder Warlord’s Flank Order',
        style: 'dash',
        coefficient: 0.22,
      },
    },
    bosses: {
      thorn: { name: 'Break Contact', style: 'dash', coefficient: 0.23 },
      crypt: { name: 'Disarticulation', style: 'shove', coefficient: maneuverDamage['Disarticulation'] },
      mire: { name: 'Matric Suction', style: 'snare', coefficient: 0.23 },
      archive: { name: 'Drowned Keeper’s Undertow', style: 'shove', coefficient: maneuverDamage['Drowned Keeper’s Undertow'] },
      ridge: { name: 'Ridge Tyrant’s Stone Feint', style: 'shove', coefficient: 0.24 },
      mine: {
        name: 'Garun’s Lateral Load Transfer',
        style: 'slab',
        coefficient: maneuverDamage['Garun’s Lateral Load Transfer'],
        warning: 1.3,
      },
      warlord: { name: 'Ashen Warlord’s Flank Command', style: 'dash', coefficient: 0.25 },
      abyss: { name: 'Abyss Dragon’s High Yo-Yo', style: 'dash', coefficient: maneuverDamage['Abyss Dragon’s High Yo-Yo'] },
      citadel: { name: 'Ash Sentinel’s Reversal', style: 'shove', coefficient: maneuverDamage['Ash Sentinel’s Reversal'] },
      cindermaw: { name: 'Cindermaw’s Ember Hook', style: 'snare', coefficient: maneuverDamage['Cindermaw’s Ember Hook'] },
      darklord: { name: 'Writ of Restraint', style: 'snare', coefficient: 0.26 },
    },
  };
  // Species × role ringleader signatures. They are tactical specials, not
  // stronger copies of the species basic; ranger/hybrid roles retain spacing.
  const rogueRingleaderSignatures = {
    melee: {
      wolf: {
        name: 'Alpha Crossbite',
        effect: 'scatter',
        warning: 1.15,
        radius: 144,
        push: 120,
        coefficient: maneuverDamage['Alpha Crossbite'],
      },
      goblin: {
        name: 'Gang Boss Smoke Trick',
        effect: 'pivot',
        warning: 1.1,
        radius: 138,
        slowSeconds: 2.7,
        sidestep: 115,
        coefficient: 0.09,
      },
      skeleton: {
        name: 'Ossuary Rattle',
        effect: 'sweep',
        warning: 1.3,
        radius: 162,
        push: 130,
        coefficient: maneuverDamage['Ossuary Rattle'],
      },
      wraith: {
        name: 'Graveveil Retreat',
        effect: 'pivot',
        warning: 1.25,
        radius: 150,
        slowSeconds: 2.7,
        sidestep: 125,
        coefficient: 0.09,
      },
      stalker: {
        name: 'Nightclaw Reversal',
        effect: 'scatter',
        warning: 1.1,
        radius: 150,
        push: 130,
        coefficient: maneuverDamage['Nightclaw Reversal'],
      },
      mireling: {
        name: 'Broodbank Coil',
        effect: 'bind',
        warning: 1.25,
        radius: 150,
        slowSeconds: 2.7,
        coefficient: 0.09,
      },
      reedbeast: {
        name: 'Reedquake Kick',
        effect: 'sweep',
        warning: 1.3,
        radius: 162,
        push: 140,
        coefficient: maneuverDamage['Reedquake Kick'],
      },
      archer: {
        name: 'Bow Captain Shoulder Break',
        effect: 'scatter',
        warning: 1.1,
        radius: 126,
        push: 120,
        coefficient: maneuverDamage['Bow Captain Shoulder Break'],
      },
      crownguard: {
        name: 'Shieldwall Counterturn',
        effect: 'sweep',
        warning: 1.35,
        radius: 168,
        push: 150,
        coefficient: maneuverDamage['Shieldwall Counterturn'],
      },
      ashbeast: {
        name: 'Ashmane Backlash',
        effect: 'scatter',
        warning: 1.3,
        radius: 174,
        push: 150,
        coefficient: maneuverDamage['Ashmane Backlash'],
      },
      orc: {
        name: 'Warband Shoulder Drive',
        effect: 'sweep',
        warning: 1.25,
        radius: 168,
        push: 150,
        coefficient: maneuverDamage['Warband Shoulder Drive'],
      },
      ogre: {
        name: 'Boulderhand Sweep',
        effect: 'sweep',
        warning: 1.45,
        radius: 198,
        push: 180,
        coefficient: maneuverDamage['Boulderhand Sweep'],
      },
    },
    ranged: {
      wolf: {
        name: 'Alpha Covering Howl',
        effect: 'pivot',
        warning: 1.2,
        radius: 174,
        slowSeconds: 2.7,
        sidestep: 135,
        coefficient: 0.08,
      },
      goblin: {
        name: 'Slingmaster Split Screen',
        effect: 'bind',
        warning: 1.2,
        radius: 168,
        slowSeconds: 2.7,
        coefficient: 0.09,
      },
      skeleton: {
        name: 'Bone Archer Pinning Volley',
        effect: 'bind',
        warning: 1.35,
        radius: 174,
        slowSeconds: 2.7,
        coefficient: maneuverDamage['Bone Archer Pinning Volley'],
      },
      wraith: {
        name: 'Spectral Withdrawal',
        effect: 'pivot',
        warning: 1.35,
        radius: 180,
        slowSeconds: 2.7,
        sidestep: 145,
        coefficient: 0.09,
      },
      stalker: {
        name: 'Dusktrail Screen',
        effect: 'pivot',
        warning: 1.2,
        radius: 180,
        slowSeconds: 2.7,
        sidestep: 145,
        coefficient: 0.08,
      },
      mireling: {
        name: 'Broodspit Barrage',
        effect: 'bind',
        warning: 1.3,
        radius: 174,
        slowSeconds: 2.7,
        coefficient: maneuverDamage['Broodspit Barrage'],
      },
      reedbeast: {
        name: 'Reedbank Mudscreen',
        effect: 'bind',
        warning: 1.3,
        radius: 174,
        slowSeconds: 2.7,
        coefficient: 0.09,
      },
      archer: {
        name: 'Veteran Archer Denial Shot',
        effect: 'pivot',
        warning: 1.25,
        radius: 180,
        slowSeconds: 2.7,
        sidestep: 140,
        coefficient: maneuverDamage['Veteran Archer Denial Shot'],
      },
      crownguard: {
        name: 'Crown Volley Screen',
        effect: 'bind',
        warning: 1.4,
        radius: 186,
        slowSeconds: 2.7,
        coefficient: maneuverDamage['Crown Volley Screen'],
      },
      hatchling: {
        name: 'Crosswind', effect: 'pivot', warning: 1.25, radius: 186,
        slowSeconds: 2.7, sidestep: 125, coefficient: 0.09,
      },
      ashbeast: {
        name: 'Cinder Spitter Smokecloud',
        effect: 'pivot',
        warning: 1.35,
        radius: 186,
        slowSeconds: 2.7,
        sidestep: 125,
        coefficient: 0.09,
      },
      orc: {
        name: 'Axe Thrower Crossfire',
        effect: 'bind',
        warning: 1.25,
        radius: 174,
        slowSeconds: 2.7,
        coefficient: maneuverDamage['Axe Thrower Crossfire'],
      },
      ogre: {
        name: 'Stone Thrower Denial',
        effect: 'bind',
        warning: 1.4,
        radius: 192,
        slowSeconds: 2.7,
        coefficient: maneuverDamage['Stone Thrower Denial'],
      },
    },
  };
  // A signature is a second, situational rogue option, not a boss-rotation attack.
  // Scatter/sweep buy breathing room; bind obstructs pursuit; pivot withdraws
  // behind a warning; rally helps *already engaged* defenders without recruiting.
  const rogueSignatures = {
    captains: {
      'vale-mason': {
        name: 'Repointing', effect: 'bind', warning: 1.35, radius: 138,
        slowSeconds: 2.4, sidestep: 95, coefficient: 0.09,
      },
      'supply-vale': {
        name: 'Emergency Egress',
        effect: 'pivot',
        warning: 1.15,
        radius: 138,
        slowSeconds: 2.45,
        sidestep: 135,
        coefficient: 0.09,
      },
      'supply-march': {
        name: 'Grout Curtain',
        effect: 'bind',
        warning: 1.35,
        radius: 150,
        slowSeconds: 2.7,
        sidestep: 105,
        coefficient: 0.09,
      },
      'supply-highlands': {
        name: 'Crag Tyrant’s Paid Screen',
        effect: 'rally',
        warning: 1.35,
        radius: 144,
        slowSeconds: 2.2,
        rallySeconds: 2.3,
        coefficient: 0.08,
        reinforceBelow: 1,
        reinforceCap: 3,
        reinforceSpecies: 'wolf',
        reinforceRangedSpecies: 'archer',
        reinforceMode: 'guard',
        reinforceName: 'Payroll guard',
      },
      'supply-crown': {
        name: 'Dreadmaw’s Idol Defiance',
        effect: 'scatter',
        warning: 1.5,
        radius: 192,
        push: 160,
        coefficient: 0.08,
      },
      'frontier-overseer': {
        name: 'Cinder Warlord’s Rearguard Order',
        effect: 'rally',
        warning: 1.4,
        radius: 162,
        slowSeconds: 2.2,
        rallySeconds: 2.8,
        coefficient: 0.08,
        reinforceBelow: 1,
        reinforceCap: 3,
        reinforceSpecies: 'orc',
        reinforceMode: 'ordinary',
        reinforceName: 'Cinder rearguard',
      },
    },
    bosses: {
      thorn: {
        name: 'Crowd Dispersal',
        effect: 'scatter',
        warning: 1.25,
        radius: 198,
        push: 70,
        coefficient: 0.08,
      },
      crypt: {
        name: 'Pressure Grouting',
        effect: 'bind',
        warning: 1.4,
        radius: 144,
        slowSeconds: 2.6,
        coefficient: 0.09,
      },
      mire: {
        name: 'Rotational Slump',
        effect: 'bind',
        warning: 1.45,
        radius: 174,
        slowSeconds: 2.7,
        sidestep: 115,
        coefficient: maneuverDamage['Rotational Slump'],
      },
      archive: {
        name: 'Drowned Keeper’s Floodgate Turn',
        effect: 'pivot',
        warning: 1.5,
        radius: 168,
        slowSeconds: 2.6,
        sidestep: 150,
        coefficient: 0.08,
      },
      ridge: {
        name: 'Ridge Tyrant’s Payroll Screen',
        effect: 'rally',
        warning: 1.5,
        radius: 162,
        slowSeconds: 2.2,
        rallySeconds: 3,
        coefficient: 0.07,
        reinforceBelow: 2,
        reinforceCap: 3,
        reinforceSpecies: 'wolf',
        reinforceRangedSpecies: 'archer',
        reinforceMode: 'guard',
        reinforceName: 'Payroll watchguard',
      },
      mine: {
        name: 'Garun’s Passive Earth Pressure',
        effect: 'sweep',
        warning: 1.65,
        radius: 234,
        push: 200,
        coefficient: maneuverDamage['Garun’s Passive Earth Pressure'],
      },
      warlord: {
        name: 'Ashen Warlord’s Shielded Withdrawal',
        effect: 'rally',
        warning: 1.55,
        radius: 186,
        slowSeconds: 2.2,
        rallySeconds: 3,
        coefficient: 0.08,
        reinforceBelow: 2,
        reinforceCap: 3,
        reinforceSpecies: 'orc',
        reinforceMode: 'ordinary',
        reinforceName: 'Warlord rearguard',
      },
      abyss: {
        name: 'Abyss Dragon’s Wingover',
        effect: 'scatter',
        warning: 1.7,
        radius: 246,
        push: 240,
        sidestep: 90,
        coefficient: maneuverDamage['Abyss Dragon’s Wingover'],
      },
      citadel: {
        name: 'Ash Sentinel’s Guard Pivot',
        effect: 'pivot',
        warning: 1.6,
        radius: 180,
        slowSeconds: 2.45,
        sidestep: 115,
        coefficient: 0.09,
      },
      cindermaw: {
        name: 'Cindermaw’s Broodscreen Roar',
        effect: 'scatter',
        warning: 1.5,
        anonymousCast: true,
        radius: 1440,
        push: 180,
        rallySeconds: 1.9,
        coefficient: 0.08,
        reinforceBelow: 2,
        reinforceCap: 6,
        reinforceSpecies: 'ashbeast',
        reinforceName: 'Ash-beast defenders',
        reinforceMode: 'ordinary',
      },
      darklord: {
        name: 'Dark Lord’s Crown Decree',
        effect: 'bind',
        warning: 1.8,
        radius: 210,
        slowSeconds: 2.7,
        rallySeconds: 2.2,
        coefficient: 0.09,
        reinforceBelow: 2,
        reinforceCap: 3,
        reinforceSpecies: 'crownguard',
        reinforceName: 'Crown defenders',
        reinforceMode: 'ordinary',
      },
    },
  };
  // One action identity on both sides. All times in seconds, before resistance.
  const tacticalUtility = {
    'Desperate Feint': { weaken: 1, seconds: 4 },
    'Flanking Snap': { weaken: 1, seconds: 4 },
    'Blinding Dust': { cover: 2 },
    'Fading Grasp': { wither: .2, seconds: 5 },
    'Shadow Sidestep': { haste: .25, seconds: 3 },
    'Bog Tangle': { root: 1.5 },
    'Shield Reposition': { push: 55, impactConcussion: .75, ward: .15, seconds: 3 },
    'Cinder Feint': { haste: .25, seconds: 3 },
    'Covering Howl': { weaken: 1, seconds: 4 },
    'Bowguard Withdrawal': { ward: .15, seconds: 3 },
    'Spectral Backstep': { cover: 1.65 },
    'Shadow Screen': { cover: 2 },
    'Shielded Backstep': { ward: .2, seconds: 3 },
    'Break Turn': { haste: .25, seconds: 3 },
    'Guardian Covering Withdrawal': { ward: .2, seconds: 3 },
    'Covering Withdrawal': { haste: .2, seconds: 2.5 },
    'Gang Boss Smoke Trick': { cover: 2.5 },
    'Graveveil Retreat': { cover: 2, haste: .2, seconds: 3 },
    'Broodbank Coil': { root: 2 },
    'Alpha Covering Howl': { weaken: 2, seconds: 5 },
    'Slingmaster Split Screen': { interrupt: 80 },
    'Spectral Withdrawal': { cover: 2, haste: .2, seconds: 3 },
    'Dusktrail Screen': { cover: 2 },
    'Reedbank Mudscreen': { slow: 3 },
    Crosswind: { push: 90, dizzy: 2 },
    'Cinder Spitter Smokecloud': { cover: 2, weaken: 1, seconds: 4 },
    Repointing: { root: 2 },
    Impoundment: { root: 2 },
    'Emergency Egress': { haste: .3, ward: .2, wardSeconds: 3, seconds: 3 },
    'Pullout Resistance': { slow: 3 },
    'Grout Curtain': { root: 1.5, slow: 3 },
    'Crag Tyrant’s Shoulder Feint': { interrupt: 80 },
    'Crag Tyrant’s Paid Screen': { rally: 3, guard: .2 },
    'Dreadmaw’s Ash Snare': { slow: 3, wither: .2, seconds: 5 },
    'Dreadmaw’s Idol Defiance': { scatter: .8, weaken: 2, seconds: 5 },
    'Cinder Warlord’s Flank Order': { rally: 3 },
    'Cinder Warlord’s Rearguard Order': { rally: 3.5, guard: .2 },
    'Break Contact': { haste: .3, seconds: 3 },
    'Crowd Dispersal': { scatter: .6, weaken: 2, seconds: 5 },
    'Pressure Grouting': { root: 2.5 },
    'Matric Suction': { slow: 3.5 },
    'Drowned Keeper’s Floodgate Turn': { push: 100, lateral: true, impactConcussion: 1.5, dizzy: 2.5 },
    'Ridge Tyrant’s Stone Feint': { interrupt: 80 },
    'Ridge Tyrant’s Payroll Screen': { rally: 3, guard: .25 },
    'Ashen Warlord’s Flank Command': { rally: 3.5 },
    'Ashen Warlord’s Shielded Withdrawal': { rally: 4, guard: .25 },
    'Ash Sentinel’s Guard Pivot': { ward: .25, seconds: 4 },
    'Cindermaw’s Broodscreen Roar': { scatter: .8, rally: 3 },
    'Writ of Restraint': { root: 2, silence: 1.5 },
    'Dark Lord’s Crown Decree': { silence: 2.5, rally: 3 },
  };
  tacticalUtility['Broodscreen Roar'] = tacticalUtility['Cindermaw’s Broodscreen Roar'];
  tacticalUtility['Flank Command'] = tacticalUtility['Ashen Warlord’s Flank Command'];
  // One critical enhancement per release, including composite techniques.
  for (const spec of new Set(Object.values(tacticalUtility))) {
    if (spec.interrupt) spec.retry = chargedSkills.interrupt.recoverySeconds;
    const [field, lever] = [
      ['interrupt','interruptRecovery'], ['silence','silenceDuration'], ['root','rootDuration'],
      ['rally','hasteDuration'], ['cover','coverDuration'], ['wither','witherDuration'],
      ['weaken','weakenDuration'], ['dizzy','slowDuration'], ['slow','slowDuration'],
      ['haste','hasteDuration'], ['ward','wardDuration'],
    ].find(([key]) => spec[key]);
    spec.lever = lever;
    spec.enhanced = field === 'interrupt' ? 'retry' :
      ['wither','weaken','haste','ward'].includes(field) ? 'seconds' : field;
    Object.freeze(spec);
  }
  Object.freeze(tacticalUtility);
  // Keep warning, targeting and movement profiles. Utility never enters HP resolution.
  for (const group of [rogueMoves, rogueMoves.species, rogueMoves.ranged, rogueMoves.captains,
    rogueMoves.bosses, rogueRingleaderSignatures.melee, rogueRingleaderSignatures.ranged,
    rogueSignatures.captains, rogueSignatures.bosses, balance.companions.charmHeritage]) {
    for (const profile of Object.values(group)) {
      const spec = tacticalUtility[profile.name];
      if (!spec) continue;
      if ('multiplier' in profile) profile.multiplier = 0;
      else profile.coefficient = 0;
      if (spec.rally) profile.rallySeconds = spec.rally;
      if (profile.blinds) profile.blinds = spec.cover;
      delete profile.slowSeconds;
      delete profile.slow;
    }
  }
  // One narrow Greenwood pilot: explicit new offensive decisions, not
  // replacements for existing reactive Rogue signatures or ordinary attacks.
  // The same skill/role repertoire applies to Vale and Forest Crypt.
  // Reuse the native enemy special cooldown and cast/sequence lifecycle.
  const skeletonCraftSkills = Object.freeze({
    melee: Object.freeze({
      ordinary: Object.freeze({
        name: 'Mortise Cut',
        cast: 0.82,
        cooldown: 11.5,
        guardianCooldown: 14,
        reach: 132,
      }),
      ringleader: Object.freeze({
        name: 'Double Shear',
        cast: 0.95,
        chargedCast: 1.25,
        secondBeat: 0.46,
        chargedSecondBeat: 0.62,
        cooldown: 12,
        chargedCooldown: 16,
        reach: 162,
      }),
    }),
    ranged: Object.freeze({
      ordinary: Object.freeze({
        name: 'Datum Line',
        cast: 0.95,
        cooldown: 13,
        guardianCooldown: 16,
        reach: 350,
        boltCount: 3,
        interval: 0.27,
      }),
      ringleader: Object.freeze({
        name: 'Resection',
        cast: 0.9,
        chargedCast: 1.25,
        cooldown: 12,
        chargedCooldown: 16,
        reach: 370,
        flankDelay: 0.38,
      }),
    }),
  });

  function skeletonCraftPlan(ranged, elite, charged) {
    const move = skeletonCraftSkills[ranged ? 'ranged' : 'melee'][elite ? 'ringleader' : 'ordinary'];
    const cast = Math.min(warningLimit, elite && charged ? move.chargedCast : move.cast);
    const recovery = elite ? 1.15 : 0.85;
    const follow = ranged || !elite ? 0 : charged ? move.chargedSecondBeat : move.secondBeat;
    const span = !ranged ? 0 : elite ? (charged ? move.flankDelay : 0) : (move.boltCount - 1) * move.interval;
    const hits = elite ? 2 : ranged ? move.boltCount : 1;
    const coefficient = damageBudget(cast, follow, Math.max(span, recovery),
      ranged ? rangedInterval : meleeInterval, hits);
    return { ...move, cast, recovery, follow, hits, coefficient };
  }
  function skeletonBolts(plan, elite, charged, side) {
    // [bearing offset, firing delay, lateral origin] for both factions.
    if (!elite) return Array.from({length: plan.boltCount}, (_, i) => [0, i * plan.interval, 0]);
    return charged ? [[0, 0, 0], [side * 0.32, plan.flankDelay, 0]]
      : [[0.045, 0, -11], [-0.045, 0, 11]];
  }
  const tacticalFoundation = Object.freeze({
    enabled: true,
    // Boss records use their unique family ID as species, even where their
    // established anatomy/history matches an ordinary monster species.
    // Opt in only documented identities; don't call a dragon a wolf or turn
    // the Dark Lord into a random soldier to fill out a move roster.
    bossSpeciesRogue: Object.freeze({
      thorn: 'wolf',
      crypt: 'skeleton',
      mine: 'ogre',
      warlord: 'orc',
      cindermaw: 'ashbeast',
      citadel: 'crownguard',
    }),
    heroLevelDisadvantageMinimum: 1,
    outlevelProtection: 3,
    simultaneousPressureSources: 2,
    woundedThreshold: 0.5,
    summonSupportThreshold: 1,
    awarenessRadius: 750,
    // Escalation searches known occupied monster homes rather than extending
    // universal acquisition/aggro across the region.
    extendedAwarenessRadius: 1800,
    extendedRouteMaxLength: 3000,
    extendedEncounterSeparation: 950,
    emergencyLivingCap: 3,
    emergencyCooldownSeconds: 16,
    threatWindowSeconds: 6,
    cunningEnemies: ['thorn', 'warlord', 'supply-crown', 'darklord'],
    supportRadius: 195,
    presenceRadius: 540,
    // Two-second decision and cast floor: repeatable even for isolated enemies,
    // while actual casts cannot overlap through regroup or retreat transitions.
    moveCooldownSeconds: 2,
    // Rogue disruption must create an escape edge even against baseline sprint.
    // Elite Ringleader slowing basics use the same 2.95s effective duration as
    // their slowing signatures and the strongest Rogue signature (2.7 + 0.25).
    rogueSlowMovementFactor: 0.4,
    eliteRogueSlowSeconds: 2.7,
    thinkingSeconds: 0.3,
    initialAssessmentSeconds: 0.4,
    escapeSeconds: 5.5,
    skeletonCraftSkills,
    rogueMoves,
    rogueRingleaderSignatures,
    rogueSignatures,
    // Tier names are identifiers, not mitigation percentages.
    protectionTiers: ['ordinary', 'guardian', 'ringleader', 'captain', 'boss', 'trueBoss'],
    burstCompression: Object.freeze({
      enabled: true,
      model: 'soft-knee',
      hardCap: false,
      windowSeconds: 2,
      openingMultiplier: 1.6,
      // Ringleaders share captain protection. TRUE bosses retain normal-boss
      // compression; ordinary and guardian curves stay unchanged.
      tiers: Object.freeze({
        ordinary: { knee: 0.675, tail: 0.875 },
        guardian: { knee: 0.475, tail: 0.625 },
        ringleader: { knee: 0.145, tail: 0.24 },
        captain: { knee: 0.145, tail: 0.24 },
        boss: { knee: 0.18, tail: 0.275 },
        trueBoss: { knee: 0.18, tail: 0.275 },
      }),
    }),
  });

  // Specialized boss and Crown captain footprints are final authored world units.
  // No hidden second enemy special reach expansion is applied here.
  // The warning renderer and companion steering use the same world-space
  // primitives. Keep separate lanes separate, including their end caps.
  function warningFootprints(a, patches, includeFloor = true) {
    const G = combatGeometry;
    const lane = (from, to, width) => ({ shape: 'line', from, to, width });
    const disk = (p, radius) => ({ shape: 'circle', x: p.x, y: p.y, radius });
    if (a.kind === 'summon' || a.selfDefense) return [];
    if (a.arenaLines)
      return a.arenaLines.map((line) =>
        lane({ x: line.fromX, y: line.fromY }, line, line.halfWidth),
      );
    if (a.dreadMechanic === 'closure')
      return [{ ...a, shape: 'ring', inner: a.radius, outer: a.radius }];
    if (a.cinderMechanic === 'cordon' && Number.isFinite(a.gapAngle))
      return [{ ...a, shape: 'ring', inner: a.initialRadius, outer: a.initialRadius,
        radius: a.initialRadius, gaps: [a.gapAngle] }];
    if (a.kind === 'pattern-charge') {
      const points = [{ x: a.fromX, y: a.fromY }, ...(a.path || [])];
      return points.slice(1).map((to, i) => lane(points[i], to, G.chargeHalfWidth));
    }
    if (a.kind === 'canister') {
      const from = { x: a.fromX, y: a.fromY };
      return Array.from({ length: skillTiming.canisterShots }, (_, i) => {
        const angle = a.angle + (i - (skillTiming.canisterShots - 1) / 2) * 0.115;
        return lane(
          from,
          { x: from.x + Math.cos(angle) * a.radius, y: from.y + Math.sin(angle) * a.radius },
          G.canisterHalfWidth,
        );
      });
    }
    if (a.kind === 'formation' || a.kind === 'checkerboard') return [];
    if (a.kind === 'line' || a.kind === 'volley')
      return (
        a.kind === 'volley'
          ? a.tracking
            ? [0]
            : [-0.22, 0, 0.22]
          : a.count === 2
            ? [-85, 85]
            : [0]
      ).map((o) => {
        const angle = a.angle + (a.kind === 'volley' ? o : 0),
          offset = a.kind === 'volley' ? 0 : o,
          side = { x: -Math.sin(angle), y: Math.cos(angle) },
          from = { x: a.fromX + side.x * offset, y: a.fromY + side.y * offset },
          to =
            a.kind === 'volley'
              ? {
                  x:
                    from.x +
                    Math.cos(angle) * volleyReach(a),
                  y:
                    from.y +
                    Math.sin(angle) * volleyReach(a),
                }
              : { x: a.x + side.x * offset, y: a.y + side.y * offset },
          width =
            a.kind === 'volley'
              ? 22
              : a.charge
                ? a.dreadMechanic === 'rush'
                  ? a.radius
                  : G.chargeHalfWidth
                : a.count === 2
                  ? G.dualLineHalfWidth
                  : G.lineHalfWidth;
        return lane(from, to, width);
      });
    if (a.kind === 'cone' || a.kind === 'sector') {
      if (a.angleDegrees === 360) return [disk(a, a.radius)];
      const halfAngle = a.angleDegrees
        ? (a.angleDegrees * Math.PI) / 360
        : a.kind === 'sector'
          ? 0.65
          : 1.1;
      const cone = { shape: 'cone', x: a.x, y: a.y, radius: a.radius, angle: a.angle, halfAngle };
      // One shared cast warns the entire floor. Only the strike art uses the cone.
      return includeFloor && a.floorRadius ? [disk(a, a.floorRadius)] : [cone];
    }
    if (a.kind === 'ring')
      return [
        disk(
          { x: a.fromX, y: a.fromY },
          (a.slowOnly
            ? a.waveSpeed * a.waveLife
            : G.ringSpeed * bossAreaGeometry.ringLife) + G.ringHalfWidth,
        ),
      ];
    return patches.map((p) => disk(p, p.radius));
  }
  function volleyReach(plan) {
    // Older active Crypt warnings in v4 saves may lack the explicit reach.
    return plan.tracking ? plan.shotSpeed * plan.shotLife : plan.volleyReach ?? attacks.crypt[1].volleyReach;
  }
  // The longest playable charge sets the ceiling for each individual warning.
  // Keep the authored time for rematches: scale first, then cap, so an already
  // short rematch does not get a second reduction.
  const warningLimit = Math.max(chargedSkills.holdSeconds,
    ...Object.values(chargedSkills.heroPreparation).flatMap(forms => Object.values(forms)));
  const authoredWarnings = new WeakMap();
  function capWarnings(group) {
    for (const plan of Object.values(group)) {
      if (!plan || typeof plan !== 'object' || authoredWarnings.has(plan)) continue;
      if (plan.warning > warningLimit) {
        authoredWarnings.set(plan, plan.warning);
        plan.warning = warningLimit;
      }
      capWarnings(plan);
    }
  }
  capWarnings({ attacks, roomCaptains, bossRecovery, rogueMoves, rogueRingleaderSignatures, rogueSignatures });
  // Compile after the warning ceiling and utility classification, before publishing R.
  // No live actor, rematch, distance, random roll or status enters this calculation.
  const skillTiming = Object.freeze({
    volleyAngles: [-0.22, 0, 0.22],
    travelSpeed: 450, boardWarning: Math.min(1.45, warningLimit), boardRest: 0.45,
    boardBeats: 8, patternSize: 150, patternSpeed: 600, canisterShots: 9,
    floorLife: 4, floorInterval: 1, mineRepeat: 0.7, warlordRepeat: 0.8,
    royalStep: 80, royalSpeed: 280, royalFeint: 0.5, royalThrust: 0.8,
    flankOffset: 110, flankRepeat: 0.85, captainWarningFloor: 0.62, markerRepeat: 0.72, anonymous: 0.9,
    rogueWarning: {boss: 1.05, captain: 0.95, other: 0.75},
    rogueRecovery: 0.8, signatureRecovery: 1.05, dash: 0.3, mountedDash: 0.36,
    flightSpeed: 350, bank: 105, rollHits: 3, rollInterval: 0.5,
  });
  function damageBudget(warning, execution, recovery, interval, hits = 1) {
    return (1 + (warning + execution + recovery) / interval) / hits;
  }
  const timing = skillTiming;
  const meleeInterval = balance.enemyMeleeBasicInterval, rangedInterval = rangedEnemyCombat.cooldown;
  const flightLength = distance => 2 * Math.hypot(distance * 0.33, timing.bank) +
    Math.hypot(distance * 0.34, 2 * timing.bank);
  const ticks = (life, period) => Math.ceil(life / period - 1e-9);
  const floorTicks = ticks(timing.floorLife, timing.floorInterval);

  // Divide only between successive contacts, never between victims or parallel pads.
  function allocate(plan, warning, travel, recovery, interval, hits, lingering = plan.persistent) {
    const share = damageBudget(warning, travel, recovery, interval, hits);
    plan.coefficient = lingering ? share / 2 : share;
    if (lingering) {
      const vaporTicks = plan.vaporLife ? ticks(plan.vaporLife, plan.vaporTick) : 0;
      plan.floorCoefficient = share / 2 / (floorTicks + vaporTicks);
      if (vaporTicks) plan.vaporCoefficient = plan.floorCoefficient;
    }
  }
  function allocateRing(plan, share, life, blast) {
    plan[blast] = share / 2;
    plan.coefficient = share / 2 / ticks(life, plan.tickInterval);
  }
  function bossDamage(family, index, plan, trueForm = false, highHealth = false) {
    let warning = plan.warning, recovery = plan.recovery * bossCadence.specialRecoveryMultiplier;
    const reach = bossCadence.specialRange, key = family + '/' + index;
    let travel = plan.charge || plan.landing ? reach / timing.travelSpeed : 0;
    let hits = 1;
    plan.coefficient = 0;
    if (plan.kind === 'summon' || (plan.selfDefense && !plan.cinderMechanic) || plan.slowOnly || plan.sabotage || plan.royalTaxation ||
        plan.kind === 'formation') return;
    if (key === 'mire/0') {
      // Only a successful grab locks the boss into the roll. The cooldown
      // keeps ticking during the hold. Armor is applied once before splitting.
      plan.rollCoefficient = damageBudget(warning, timing.rollHits * timing.rollInterval,
        Math.max(0, recovery - timing.rollHits * timing.rollInterval), meleeInterval);
    }
    if (plan.kind === 'volley') {
      hits = timing.volleyAngles.length;
      const span = (hits - 1) * (trueForm ? plan.trueShotInterval : plan.normalShotInterval);
      // The volley releases all delayed projectiles up front. Recovery overlaps.
      travel = span;
      recovery = Math.max(0, recovery - span);
    } else if (plan.paired) {
      hits = 2;
      warning += plan.pairWarning;
    } else if (plan.doubleWave) {
      hits = 2;
      warning += timing.mineRepeat;
    } else if (plan.combo) {
      hits = 2;
      warning += timing.warlordRepeat;
    } else if (key === 'darklord/0') {
      hits = 3;
      warning += timing.royalFeint + timing.royalThrust;
      travel = 2 * timing.royalStep / timing.royalSpeed;
    } else if (key === 'darklord/1') {
      hits = 3;
      warning += 2 * timing.flankRepeat;
      travel = (2 * timing.flankOffset + Math.hypot(reach, 2 * timing.flankOffset)) / timing.travelSpeed;
    } else if (plan.kind === 'canister') {
      hits = timing.canisterShots;
    } else if (plan.kind === 'pattern-charge') {
      hits = 5;
      travel = 8 * timing.patternSize / timing.patternSpeed;
    } else if (plan.kind === 'checkerboard') {
      // A repeating cycle has eight independently warned beats, not sixteen victims.
      hits = timing.boardBeats;
      warning = hits * timing.boardWarning;
      recovery = hits * timing.boardRest;
    } else if (plan.cinderMechanic === 'cordon') {
      allocateRing(plan, damageBudget(warning, 0, recovery, meleeInterval), plan.cordonLife, 'blastCoefficient');
      return;
    } else if (plan.cinderMechanic === 'protection') {
      plan.retaliationCoefficient = damageBudget(warning, 0, recovery, meleeInterval, plan.retaliationLimit);
      return;
    } else if (plan.cinderMechanic === 'distraint') {
      travel = Math.min(plan.life, reach / plan.speed);
      recovery = plan.recovery;
    } else if (plan.cinderMechanic === 'delegation') {
      const n = plan.delegateCap;
      warning += n * plan.delegateWarning + plan.finisherWarning;
      travel = n * plan.approachRadius / plan.rushSpeed + reach / attacks.cindermaw[1].speed;
      plan.delegateCoefficient = plan.finisherCoefficient =
        damageBudget(warning, travel, plan.recovery, meleeInterval, n + 1);
      return;
    } else if (plan.sequential && !highHealth) {
      hits = plan.count;
      warning += (hits - 1) * (plan.stageWarning ?? plan.warning);
      if (plan.landing) travel = hits * flightLength(reach) / timing.travelSpeed;
    } else if (trueForm && (key === 'archive/1' || key === 'abyss/0')) {
      hits = 2;
      warning *= 2;
    }
    allocate(plan, warning, travel, recovery, meleeInterval, hits);
    if (trueForm && key === 'abyss/0') {
      // Only the second beat leaves a floor.
      plan.followupCoefficient = plan.coefficient / 2;
      plan.floorCoefficient = plan.followupCoefficient / floorTicks;
    }
  }
  const bossDamageVariants = {};
  for (const [family, plans] of Object.entries(attacks)) {
    plans.forEach((plan, index) => {
      bossDamage(family, index, plan);
      const key = family + '/' + index;
      if (['crypt/1', 'archive/1', 'abyss/0', 'darklord/3'].includes(key)) {
        const variant = { ...plan };
        bossDamage(family, index, variant, true, key === 'darklord/3');
        bossDamageVariants[key] = variant;
      }
    });
  }
  for (const [id, profile] of Object.entries(roomCaptains)) {
    const ranged = ['supply-vale', 'supply-march', 'supply-crown'].includes(id);
    const interval = ranged ? rangedInterval : meleeInterval;
    for (const plan of profile.attacks) {
      if (plan.kind === 'summon' || plan.selfDefense) {
        plan.coefficient = 0;
        continue;
      }
      let warning = plan.warning || timing.anonymous;
      let hits = 1, travel = plan.charge ? profile.specialRange / timing.travelSpeed : 0;
      if (plan.tracking) {
        hits = plan.shots;
        warning += (hits - 1) * plan.shotWarning;
      } else if (plan.paired) {
        hits = 2;
        warning += plan.pairWarning;
      } else if (plan.sequential) {
        hits = plan.count;
        warning += (hits - 1) * Math.max(timing.captainWarningFloor, warning * timing.markerRepeat);
      } else if (plan.nextWarning) {
        hits = plan.legLength ? 2 : plan.count;
        warning += (hits - 1) * plan.nextWarning;
        if (plan.legLength) travel = hits * plan.legLength / plan.speed;
      } else if (plan.dreadMechanic === 'closure') {
        allocateRing(plan, damageBudget(warning, 0, plan.recovery, interval), plan.duration, 'finalCoefficient');
        continue;
      }
      allocate(plan, warning, travel, plan.recovery, interval, hits);
      if (Object.hasOwn(maneuverDamage, plan.name)) maneuverDamage[plan.name] = plan.coefficient;
    }
  }
  for (const p of Object.values(nightEnemyCombat)) {
    allocate(p, p.warning, p.pounceSpeed ? p.approachRange / p.pounceSpeed : 0,
      p.recovery, meleeInterval, 1);
  }
  maneuverDamage['Soul Drain'] = nightEnemyCombat.wraith.coefficient;
  const rogueWarning = (plan, rank) => plan.warning || timing.rogueWarning[rank];
  function rogueBudget(plan, rank, ranged, signature) {
    if (tacticalUtility[plan.name]) return 0;
    const boss = rank === 'boss';
    const warning = rogueWarning(plan, rank);
    const recovery = (signature ? timing.signatureRecovery : timing.rogueRecovery) *
      (boss ? bossCadence.specialRecoveryMultiplier : 1);
    let travel = plan.style === 'dash' ? timing.dash : 0;
    if (plan === rogueMoves.bosses.abyss)
      travel = flightLength(enemyRogueGeometry.acquisition.boss) / timing.flightSpeed;
    if (plan === rogueSignatures.bosses.abyss) travel = 2 * timing.bank / timing.flightSpeed;
    return damageBudget(warning, travel, recovery, ranged ? rangedInterval : meleeInterval);
  }
  function registerMoves(group, rank, ranged, signature = false) {
    for (const p of Object.values(group)) {
      if (!p.name || tacticalUtility[p.name]) continue;
      p.coefficient = rogueBudget(p, rank, ranged, signature);
      maneuverDamage[p.name] = p.coefficient;
    }
  }
  registerMoves({ guardian: rogueMoves.guardian }, 'other', false);
  registerMoves({ captain: rogueMoves.captain }, 'captain', false);
  registerMoves({ boss: rogueMoves.boss, trueBoss: rogueMoves.trueBoss }, 'boss', false);
  registerMoves(rogueMoves.species, 'other', false);
  registerMoves(rogueMoves.ranged, 'other', true);
  registerMoves(rogueMoves.captains, 'captain', false);
  registerMoves(rogueMoves.bosses, 'boss', false);
  registerMoves(rogueSignatures.captains, 'captain', false, true);
  registerMoves(rogueSignatures.bosses, 'boss', false, true);
  registerMoves(rogueRingleaderSignatures.melee, 'other', false, true);
  registerMoves(rogueRingleaderSignatures.ranged, 'other', true, true);
  // Disengaging Shot is also used by the non-ranged archer profile.
  for (const p of Object.values(rogueMoves.species))
    if (!tacticalUtility[p.name]) p.coefficient = maneuverDamage[p.name];
  for (const ranged of [true, false]) {
    const name = ranged ? 'Crown Direwolf Archer Dash' : 'Crown Direwolf Lance Dash';
    maneuverDamage[name] = damageBudget(timing.rogueWarning.other, timing.mountedDash,
      timing.rogueRecovery, ranged ? rangedInterval : meleeInterval);
  }
  Object.freeze(maneuverDamage);
  const charmAliases = { 'Lateral Load Transfer': 'Garun’s Lateral Load Transfer', Reversal: 'Ash Sentinel’s Reversal' };
  for (const p of Object.values(balance.companions.charmHeritage)) {
    if (tacticalUtility[p.name]) continue;
    p.multiplier = p.name === 'Hydraulic Jump' ? attacks.mire[1].coefficient :
      maneuverDamage[charmAliases[p.name] || p.name];
  }
  for (const [species, p] of Object.entries(balance.companions.charmNightNative))
    p.multiplier = nightEnemyCombat[species].coefficient;
  const R = {
    warningLimit,
    boardWarning: skillTiming.boardWarning,
    skeletonCraftPlan, skeletonBolts,
    skillTiming, damageBudget, bossDamageVariants, rogueWarning,
    rematchWarning(plan, seconds, tuning) {
      const base = plan && seconds === plan.warning ? authoredWarnings.get(plan) ?? seconds : seconds;
      return Math.min(warningLimit, Math.max(tuning.warningFloor, base * tuning.warningScale));
    },
    volleyReach,
    warningFootprints,
    meleeReachTuning,
    meleeReach,
    resourceMode,
    cooldownBalance,
    roguePerformances,
    ashFeeding,
    vitalitySiphon,
    bossRecovery,
    terrainUnitsPerBasic: 50,
    tacticalUtilityRally: { move: .15, attack: .08 },
    tacticalUtility,
    tacticalFoundation: Object.freeze({
      ...tacticalFoundation,
      // All values in these profiles are final effective world-unit areas.
      // The prior 1.2 hostile-special expansion is baked into each named attack.
      rogueMoves,
      rogueSignatures,
      rogueRingleaderSignatures,
    }),
    balance,
    combatGeometry,
    navigationPlanning,
    actorContactRadii,
    enemyMeleeKits,
    masonSpanish: {
      Overtime: 'Horas extra', 'Setting Out': 'Replanteo',
      'Double Refraction': 'Doble refracción', 'Perfect Cleavage': 'Exfoliación perfecta',
      'High Polish': 'Pulido a espejo', Wedge: 'Cuña', Repointing: 'Rejuntado',
    },
    enemyMeleeEquipment,
    arenaPlacement,
    fieldBossMobility,
    gatheringTravel,
    resourceExpeditions: { durationCycles: 0.5 },
    dungeonCamp: { nearbyRadius: 300, builtRadius: 650 },
    companionJudgment,
    rogueFormation,
    companionRecall,
    bossCadence,
    bossAreaGeometry,
    enemyRogueGeometry,
    // Rematches change readiness and warning windows, not boss health or damage.
    // Floors keep already brief warnings readable at the game's ~20 FPS target.
    rematchAdaptation: Object.freeze({
      field: Object.freeze({ warningScale: 0.9, recoveryScale: 0.92, warningFloor: 0.62 }),
      captain: Object.freeze([
        Object.freeze({ warningScale: 1, cooldownScale: 1 }),
        Object.freeze({ warningScale: 0.9, cooldownScale: 0.88 }),
        Object.freeze({ warningScale: 0.82, cooldownScale: 0.76 }),
      ]),
      captainWarningFloor: timing.captainWarningFloor,
    }),
    bossSummoning,
    bossScores,
    bossBehavior,
    greenwoodPassives,
    marchesPassives,
    snapshotPassives,
    rangedEnemyCombat,
    projectileFlight,
    chargedSkills,
    millhavenOnboarding: {
      version: 1,
      refugeHouse: 'settlement-major-0',
      orchardHouse: 'settlement-major-6',
      refugeDoorOffset: { x: 35, y: 100 },
      orchardDoor: { x: 240, y: 1420 },
      orchardTrail: [
        { x: 275, y: 725 },
        { x: 200, y: 1020 },
      ],
    },
    heroTactics,
    advancedCharges,
    heroAreaTargetCaps,
    classUltimates,
    basicAttackCombo,
    rogueHeroFoundation,
    rogueCharmNicknames,
    companionSkills,
    petCompanions,
    ordinaryStats,
    fieldCaptainScaling,
    frontline,
    ordinaryMeleeScaling,
    ordinaryRangedScaling,
    guardianBonus,
    guardianStats,
    guardianLegacyScaling,
    guardianScaling,
    awakenedGuardianScaling,
    summonScaling,
    trueBossSummons,
    ringleaderScaling,
    enemyLeaderAura,
    enemyArmor,
    maneuverDamage,
    nightEnemyCombat,
    roomCaptains,
    manaBalance,
    dungeonTrapTuning,
    dungeonReinforcement,
    outdoorMiniTrapTuning,
    outdoorMiniTrapKinds,
    dungeonDecor,
    dungeonLore,
    idleWander,
    autoPotionThresholds,
    rangerSupport,
    enemySupportHealing,
    movementBasicClasses,
    progression,
    supplyRooms,
    treasuryRecovery: {
      respawnSeconds: 120,
      respawnClearance: 500,
      sites: [
        {
          region: 'vale',
          zone: 'supply-vale',
          profile: 'supply-vale',
          name: "Scornfang's Treasury",
          point: [720, 690],
        },
        {
          region: 'march',
          zone: 'supply-march',
          profile: 'supply-march',
          name: "Mirejaw's Treasury",
          point: [720, 690],
        },
        {
          region: 'highlands',
          zone: 'supply-highlands',
          profile: 'supply-highlands',
          name: "Ridge Tyrant's Treasury",
          point: [720, 575],
        },
        {
          region: 'frontier',
          zone: 'frontier',
          profile: 'frontier-overseer',
          name: "the Cinder Warlord's post",
          point: [1280, 1000],
        },
        {
          region: 'crown',
          zone: 'supply-crown',
          profile: 'supply-crown',
          name: "Cindermaw's Treasury",
          point: [1050, 1080],
        },
      ],
    },
    treasuryWalls,
    treasuryArchitecture,
    treasuryEntry,
    treasuryCacheSpots,
    treasuryGuardFormations,
    treasuryDecor,
    creatureStrongholds,
    sideDungeons,
    criticalCodices,
    criticalCodexBalance,
    narrativeSceneInspections,
    sideDungeonTrapTuning,
    tributeTotal,
    physicalScouting: ['vale', 'march', 'highlands', 'frontier', 'crown'],
    legacyResourceTotals,
    tributePlans,
    highlandsTribute,
    highlandsLandscape: (typeof PrototypeHighlands !== 'undefined'
      ? PrototypeHighlands
      : require('./highlands.js')
    ).anchors,
    miniPlans,
    expeditions,
    cinderInspection: {
      speed: 90,
      captiveSpeed: 230,
      guardSpeed: 175,
      separation: 85,
      waitForCaptive: 180,
      pauseMin: 7,
      pauseMax: 14,
      arrival: 22,
      escortPack: 'cindermaw-inspection',
      // Cinder Spitter then melee, preserving Vera’s original formation offsets.
      reservePack: 'crown-pack-2',
      escortSlots: [4, 3],
      stops: [
        { name: 'Roost', x: 2200, y: 1750 },
        { name: 'Crownwatch inspection', x: 740, y: 760 },
        { name: 'Ash Refuge inspection', x: 1540, y: 1840 },
        { name: 'Crown Foundry inspection', x: 1935, y: 2700 },
        { name: 'Crown barracks inspection', x: 2900, y: 1300 },
      ],
      repairs: {
        radius: 220,
        interval: 4,
        equipmentHpFraction: 0.12,
        equipmentMin: 18,
        equipmentMax: 100,
        absorption: 0.15,
        restoreFraction: 0.4,
      },
    },
    fieldOnboarding: { spawnLevel: 2, withdrawClearance: 700 },
    thornPatrol: {
      // Start toward the southern crossing, away from the opening woodland.
      startLeg: 7,
      direction: -1,
      speed: 82,
      captiveSpeed: 240,
      separation: 55,
      waitForCaptive: 100,
      arrival: 20,
      pause: 2,
      trackSpacing: 85,
      trackLife: 180,
      trackLimit: 18,
      route: [
        [760, 1750],
        [520, 1100],
        [1120, 750],
        [1280, 750],
        [1820, 1100],
        [2250, 1900],
        [1280, 1750],
        [1120, 1750],
      ],
      names: [
        'temporary den',
        'Goblin territory',
        'Mill crossing, west bank',
        'Mill crossing, east bank',
        'Skeleton territory',
        'Forest Crypt perimeter',
        'Southern crossing, east bank',
        'Southern crossing, west bank',
      ],
    },
    fieldBossCenters,
    occupationAnchors,
    frontierSceneLayout,
    frontierRainPools,
    rainPoolBlocked,
    settlementLayouts,
    serviceOffsets,
    natureThemes,
    worldLifePlans,
    ironrootLife,
    ironrootLore,
    crownPeaceLinks,
    frontierRoutes,
    frontierDistricts,
    crownRoutes,
    crownSceneLayout,
    crownCivicForecourt,
    crownWaterworks,
    crownDistricts,
    teachers,
    rangerTraining,
    expeditionSupportSkills,
    rangedProfiles,
    guardPosts,
    dungeonGuardFormations,
    dungeonTraps,
    forests,
    resourceDepositCounts,
    attacks,
    sites,
    millBridgeDisplay: { x: 1552, y: 1074 },
    greenwoodCards, greenwoodReadings, questCards, marchReadings, regionalNotes, questFollowups, siteNamesEs, regionalObjectives, estateLabels, estateSurvey,
    quests,
    barriers,
    channelProfiles,
    channelBanks,
    wetlandDrainage,
    drainageBanks,
    terrain,
    landforms,
    harbors,
    tidalFerryPassage,
    harborWaterBlocked,
    travelArrivalStands,
    travelArrivals,
    dungeonWorkstations,
    regionalHandoffScenes,
    // Skill block is balance data, not movement AI or basic-attack accuracy.
    // Percentage points; every area recipient makes its own independent check.
    skillBlock: Object.freeze({
      damageReduction: 0.75,
      enemySingle: 0.20,
      enemyArea: 0.30,
      rangerSingle: 0.15,
      rangerArea: 0.25,
      companionSingle: 0.20,
      companionArea: 0.30,
      nightEnemyBonus: 0.05,
    }),
    dayCycle: { seconds: 600, nightAt: 360, twilightSeconds: 30 },
    // First-pass outdoor movement only. Undefined types keep their existing contract.
    sceneryTraversal: {
      radii: {
        'march-boardwalk': 0,
        'fruit-tree': 12,
        'dead-tree': 10,
        'regrowth-birch': 10,
        'regrowth-willow': 12,
        sapling: 10,
        'pine-sapling': 10,
      },
      serviceClearance: 70,
      resourceClearance: 50,
      campClearance: 180,
      homeClearance: 55,
      roadClearance: 40,
    },
    // Harmless scenery creatures use the paused presentation clock, not combat RNG.
    ambientLife: {
      'pasture-sheep': { radius: 24, walk: 4.5, rest: 5 },
      'poultry-yard': { radius: 25, walk: 3.2, rest: 3.5 },
      'animal-pen': { radius: 5, walk: 3.5, rest: 5 },
      'pup-nest': { radius: 4, walk: 3.8, rest: 6 },
      'mire-nests': { radius: 4, walk: 4, rest: 5 },
    },
    greenwoodRuralScenes,
    frontierRecoveryScenes,
    crownThermalWorksScenes,
    crownIndustrialLinks,
    crownIndustrialFreight,
    crownFoundryStations,
    dungeonWalls,
    dungeonArchitecture,
    frontierEdgeLayout,
    dungeonSpace, ironrootDispatch,
    citadelPlan,
    interiorEncounterLayout,
    arrivalPosts,
    orchardRecords: {
      'side-vale-cellars': {
        'cellar-pier': ['masonry','Repaired masonry'],
        'root-table': ['accounts','Orchard accounts'],
        'game-table': ['relief','A folded letter'],
      },
      crypt: {
        'binding-desk': ['proposal','A note from Dreadmaw'],
        'estate-plan-board': ['plans','Plans for the winter residence'],
      },
      'supply-vale': { 'reclamation-ledger': ['ledger','Scornfang’s ledger'] },
    },
    pillars,
  };
  if (typeof module !== 'undefined') module.exports = R;
  else root.PrototypeRules = R;
})(typeof window !== 'undefined' ? window : globalThis);
