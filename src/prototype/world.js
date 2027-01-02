/* Authored regions, settlements and interiors. Content work belongs here. */
(function (root) {
  'use strict';
  // Authored outdoor revisions. Match original prop identities. Actors are
  // identified by pack and native home because IDs depend on discovery order.
  const outdoorWorks = {
    vale: {
      enemies: {
        edit: [
          ["enemy-6",{"x":830,"y":2820,"home":{"x":830,"y":2820}},"skeleton",{"x":670,"y":2780},"field-thorn-guard-pair-0",null],
          ["enemy-7",{"x":755,"y":2760,"home":{"x":755,"y":2760}},"skeleton",{"x":670,"y":2855},"field-thorn-guard-pair-0",null],
          ["enemy-15",{"x":266,"y":2820,"home":{"x":266,"y":2820}},"goblin",{"x":255,"y":2800},"stronghold-goblin-road-fort-0","goblin-road-fort"],
          ["enemy-16",{"y":2710,"home":{"x":325,"y":2710}},"goblin",{"x":325,"y":2725},"stronghold-goblin-road-fort-0","goblin-road-fort"],
          ["enemy-17",{"x":465,"y":2780,"home":{"x":465,"y":2780}},"goblin",{"x":430,"y":2755},"stronghold-goblin-road-fort-0","goblin-road-fort"]
        ],
        add: [],
        remove: []
      },
      props: {
        edit: [
          ["greenwood-den-0",{"x":780,"y":3015,"portArt":"tent"}],
          ["greenwood-den-3",{"x":2900,"y":1310,"portArt":"pups"}],
          ["greenwood-den-4",{"x":680,"y":3040}],
          ["stronghold-goblin-road-fort-prop-0",{"x":173,"y":2670,"bivouac":1}],
          ["stronghold-goblin-road-fort-prop-1",{"x":462,"y":2670,"bivouac":1}],
          ["stronghold-goblin-road-fort-prop-2",{"x":280,"y":2940}],
          ["stronghold-goblin-road-fort-prop-3",{"x":496,"y":3020}],
          ["stronghold-goblin-road-fort-prop-4",{"x":385,"y":3005}],
          ["greenwood-nature-3",{"x":173,"y":2320}],
          ["greenwood-nature-17",{"x":102,"y":2490}],
          ["greenwood-nature-73",{"x":235,"y":2420}],
          ["greenwood-nature-87",{"x":75,"y":2360}],
          ["greenwood-refinement-den-thorn-bed",{"x":2820,"y":1145,"portArt":"nest"}],
          ["stronghold-goblin-road-fort-wall-0",{"x":102.85714285714286,"y":2575,"greenwoodWall":{"a":{"x":65,"y":2575},"b":{"x":140.71428571428572,"y":2575},"material":"stockade"},"works":null,"belt":"stronghold-goblin-road-fort-wall-"}],
          ["stronghold-goblin-road-fort-wall-1",{"x":178.57142857142856,"y":2575,"greenwoodWall":{"a":{"x":140.7142857142857,"y":2575},"b":{"x":216.42857142857142,"y":2575},"material":"stockade"},"works":null,"belt":"stronghold-goblin-road-fort-wall-"}],
          ["stronghold-goblin-road-fort-wall-2",{"x":254.28571428571428,"y":2575,"greenwoodWall":{"a":{"x":216.42857142857142,"y":2575},"b":{"x":292.1428571428571,"y":2575},"material":"stockade"},"works":null,"belt":"stronghold-goblin-road-fort-wall-"}],
          ["stronghold-goblin-road-fort-wall-3",{"x":330,"y":2575,"greenwoodWall":{"a":{"x":292.14285714285717,"y":2575},"b":{"x":367.85714285714283,"y":2575},"material":"stockade"},"works":null,"belt":"stronghold-goblin-road-fort-wall-"}],
          ["stronghold-goblin-road-fort-wall-4",{"x":405.71428571428567,"y":2575,"greenwoodWall":{"a":{"x":367.85714285714283,"y":2575},"b":{"x":443.5714285714285,"y":2575},"material":"stockade"},"works":null,"belt":"stronghold-goblin-road-fort-wall-"}],
          ["stronghold-goblin-road-fort-wall-5",{"x":481.4285714285714,"y":2575,"greenwoodWall":{"a":{"x":443.57142857142856,"y":2575},"b":{"x":519.2857142857142,"y":2575},"material":"stockade"},"works":null,"belt":"stronghold-goblin-road-fort-wall-"}],
          ["stronghold-goblin-road-fort-wall-6",{"x":557.1428571428571,"y":2575,"greenwoodWall":{"a":{"x":519.2857142857142,"y":2575},"b":{"x":595,"y":2575},"material":"stockade"},"works":null,"belt":"stronghold-goblin-road-fort-wall-"}],
          ["stronghold-goblin-road-fort-wall-7",{"x":102.85714285714286,"y":3110,"greenwoodWall":{"a":{"x":65,"y":3110},"b":{"x":140.71428571428572,"y":3110},"material":"stockade"},"works":null,"belt":"stronghold-goblin-road-fort-wall-"}]
        ],
        add: [
          {"id":"stronghold-goblin-road-fort-wall-repair-0","r":24,"structure":"stockade","x":178.57142857142856,"y":3110,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":140.7142857142857,"y":3110},"b":{"x":216.42857142857142,"y":3110},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-1","r":24,"structure":"stockade","x":254.28571428571428,"y":3110,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":216.42857142857142,"y":3110},"b":{"x":292.1428571428571,"y":3110},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-2","r":24,"structure":"stockade","x":330,"y":3110,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":292.14285714285717,"y":3110},"b":{"x":367.85714285714283,"y":3110},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-3","r":24,"structure":"stockade","x":405.71428571428567,"y":3110,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":367.85714285714283,"y":3110},"b":{"x":443.5714285714285,"y":3110},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-4","r":24,"structure":"stockade","x":481.4285714285714,"y":3110,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":443.57142857142856,"y":3110},"b":{"x":519.2857142857142,"y":3110},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-5","r":24,"structure":"stockade","x":557.1428571428571,"y":3110,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":519.2857142857142,"y":3110},"b":{"x":595,"y":3110},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-6","r":24,"structure":"stockade","x":65,"y":2613.214285714286,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":65,"y":2575},"b":{"x":65,"y":2651.4285714285716},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-7","r":24,"structure":"stockade","x":65,"y":2689.6428571428573,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":65,"y":2651.4285714285716},"b":{"x":65,"y":2727.857142857143},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-8","r":24,"structure":"stockade","x":65,"y":2766.0714285714284,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":65,"y":2727.8571428571427},"b":{"x":65,"y":2804.285714285714},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-9","r":24,"structure":"stockade","x":65,"y":2842.5,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":65,"y":2804.285714285714},"b":{"x":65,"y":2880.714285714286},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-10","r":24,"structure":"stockade","x":65,"y":2918.9285714285716,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":65,"y":2880.714285714286},"b":{"x":65,"y":2957.1428571428573},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-11","r":24,"structure":"stockade","x":65,"y":2995.357142857143,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":65,"y":2957.1428571428573},"b":{"x":65,"y":3033.571428571429},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-12","r":24,"structure":"stockade","x":65,"y":3071.785714285714,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":65,"y":3033.5714285714284},"b":{"x":65,"y":3110},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-13","r":24,"structure":"stockade","x":595,"y":2607.0833333333335,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":595,"y":2575},"b":{"x":595,"y":2639.166666666667},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-14","r":24,"structure":"stockade","x":595,"y":2671.25,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":595,"y":2639.1666666666665},"b":{"x":595,"y":2703.3333333333335},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-15","r":24,"structure":"stockade","x":595,"y":2735.4166666666665,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":595,"y":2703.333333333333},"b":{"x":595,"y":2767.5},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-16","r":24,"structure":"stockade","x":595,"y":2945.4166666666665,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":595,"y":2912.5},"b":{"x":595,"y":2978.333333333333},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-17","r":24,"structure":"stockade","x":595,"y":3011.25,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":595,"y":2978.3333333333335},"b":{"x":595,"y":3044.1666666666665},"material":"stockade"}},
          {"id":"stronghold-goblin-road-fort-wall-repair-18","r":24,"structure":"stockade","x":595,"y":3077.0833333333335,"works":null,"belt":"stronghold-goblin-road-fort-wall-","greenwoodWall":{"a":{"x":595,"y":3044.166666666667},"b":{"x":595,"y":3110},"material":"stockade"}}
        ],
        remove: []
      },
      npcs: {
        edit: [
          ["goblin-camp",{"x":151,"y":2840,"bivouac":2}],
          ["mini-field-thorn",{"x":595,"y":2840,"portArt":"gate"}]
        ],
        add: [],
        remove: []
      },
      footpaths: [
        [1,[{"x":750,"y":2850},{"x":595,"y":2840},{"x":365,"y":2840}]]
      ],
      greenwoodRoutes: [
        [5,{"kind":"path","points":[{"x":750,"y":2850},{"x":595,"y":2840},{"x":365,"y":2840}]}]
      ],
      perimeters: [
        {"id":"stronghold-goblin-road-fort-wall-","x":65,"y":2575,"X":595,"Y":3110}
      ]
    },
    march: {
      enemies: {
        edit: [
          ["enemy-54",{"x":2170,"y":1810,"home":{"x":2170,"y":1810}},"mireling",{"x":2515,"y":2450},"march-pack-6",null],
          ["enemy-55",{"x":2250,"y":1830,"home":{"x":2250,"y":1830}},"mireling",{"x":2454.1920892679364,"y":2473.642160299893},"march-pack-6",null],
          ["enemy-56",{"x":2210,"y":1895,"home":{"x":2210,"y":1895}},"mireling",{"x":2485.507820653572,"y":2387.2412244252},"march-pack-6",null]
        ],
        add: [],
        remove: []
      },
      props: {
        edit: [
          ["forest-2-0",{"x":1990,"y":2185}],
          ["forest-2-4",{"x":1970,"y":2020}],
          ["forest-2-6",{"x":2040,"y":2150}],
          ["forest-2-8",{"x":2130,"y":2150}],
          ["forest-2-10",{"x":2110,"y":2110}],
          ["forest-2-20",{"x":1980,"y":2150}],
          ["forest-2-22",{"x":1950,"y":2090}],
          ["forest-2-24",{"x":2100,"y":2040}],
          ["forest-2-25",{"x":2020,"y":2070}],
          ["forest-2-26",{"x":2080,"y":1980}],
          ["forest-2-27",{"x":1950,"y":2150}],
          ["forest-2-29",{"x":2140,"y":2020}],
          ["lantern-coast-30",{"x":2570,"y":2510}],
          ["lantern-coast-31",{"x":2480,"y":2700}],
          ["lantern-coast-49",{"x":2470,"y":2590}],
          ["lantern-coast-142",{"x":2640,"y":2460}],
          ["lantern-coast-143",{"x":2390,"y":2620}],
          ["lantern-coast-144",{"x":2330,"y":2715}],
          ["lantern-coast-145",{"x":2460,"y":2640}],
          ["lantern-coast-146",{"x":2580,"y":2410}],
          ["lantern-coast-147",{"x":2430,"y":2420}],
          ["lantern-coast-148",{"x":2440,"y":2440}],
          ["lantern-coast-149",{"x":2400,"y":2480}],
          ["lantern-coast-150",{"x":2620,"y":2640}],
          ["lantern-coast-155",{"x":2560,"y":2620}],
          ["lantern-coast-171",{"x":2180,"y":2612,"portArt":"quaylight"}],
          ["lantern-coast-173",{"x":1695,"y":2720,"portArt":"quaylight"}],
          ["lantern-coast-176",{"x":1848,"y":2735}],
          ["lantern-coast-177",{"x":1860,"y":2640}],
          ["lantern-coast-178",{"x":1970,"y":2560}],
          ["stronghold-lantern-wraith-hold-prop-2",{"x":2330,"y":2330,"portArt":"quaylight"}]
        ],
        add: [
          {"id":"coquina-0","x":1938.75,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-1","x":1996.25,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-2","x":2053.75,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-3","x":2111.25,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-4","x":2168.75,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-5","x":2226.25,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-6","x":2283.75,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-7","x":2341.25,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-8","x":1938.75,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-9","x":1996.25,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-10","x":2053.75,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-11","x":2111.25,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-12","x":2168.75,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-13","x":2226.25,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-14","x":2283.75,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-15","x":2341.25,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":58.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-16","x":1910,"y":2313.8333333333335,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":48.666666666666664,"h":29,"d":10,"quay":false}},
          {"id":"coquina-17","x":1910,"y":2361.5,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":48.666666666666664,"h":29,"d":10,"quay":false}},
          {"id":"coquina-18","x":1910,"y":2409.1666666666665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":48.666666666666664,"h":29,"d":10,"quay":false}},
          {"id":"coquina-19","x":1910,"y":2572.75,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":52.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-20","x":1910,"y":2624.25,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":52.5,"h":29,"d":10,"quay":false}},
          {"id":"coquina-21","x":1910,"y":2433,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.52}},
          {"id":"coquina-22","x":1910,"y":2547,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.52}},
          {"id":"coquina-23","x":2370,"y":2320,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":61,"h":29,"d":10,"quay":false}},
          {"id":"coquina-24","x":2370,"y":2380,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":61,"h":29,"d":10,"quay":false}},
          {"id":"coquina-25","x":2370,"y":2440,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":61,"h":29,"d":10,"quay":false}},
          {"id":"coquina-26","x":2370,"y":2500,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":61,"h":29,"d":10,"quay":false}},
          {"id":"coquina-27","x":2370,"y":2560,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":61,"h":29,"d":10,"quay":false}},
          {"id":"coquina-28","x":2370,"y":2620,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":61,"h":29,"d":10,"quay":false}},
          {"id":"coquina-29","x":1910,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.62}},
          {"id":"coquina-30","x":1910,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.62}},
          {"id":"coquina-31","x":2370,"y":2290,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.62}},
          {"id":"coquina-32","x":2370,"y":2650,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.62}},
          {"id":"shore-silk-store","portArt":"textile","structure":"lean-to","x":2220,"y":2356,"r":53}
        ],
        remove: [
          "lantern-coast-172",
          "stronghold-lantern-wraith-hold-lived-3",
          "stronghold-lantern-wraith-hold-wall-2",
          "stronghold-lantern-wraith-hold-wall-3",
          "stronghold-lantern-wraith-hold-wall-6",
          "stronghold-lantern-wraith-hold-quay-0",
          "stronghold-lantern-wraith-hold-quay-1"
        ]
      },
      npcs: {
        edit: [
          ["outbound",{"x":1888,"y":2928}],
          ["night-site",{"x":2130,"y":2450,"portArt":"beacon"}]
        ],
        add: [],
        remove: []
      },
      roads: [
        [2,[{"x":560,"y":1250},{"x":710,"y":1475},{"x":910,"y":1655},{"x":1015,"y":1780}]]
      ]
    },
    highlands: {
      enemies: {
        edit: [
          ["enemy-93",{"x":870,"y":2700,"home":{"x":870,"y":2700}},"wolf",{"x":790,"y":2740},"highlands-pack-4",null],
          ["enemy-94",{"x":635,"y":2800,"home":{"x":635,"y":2800}},"wolf",{"x":729.1920892679364,"y":2763.6421602998926},"highlands-pack-4",null],
          ["enemy-95",{"x":688,"y":2725,"home":{"x":688,"y":2725}},"wolf",{"x":760.507820653572,"y":2677.2412244252},"highlands-pack-4",null],
          ["enemy-96",{"x":918,"y":2700,"home":{"x":918,"y":2700}},"wolf",{"x":793.3316482459659,"y":2789.996847328082},"highlands-pack-4",null],
          ["enemy-97",{"x":785,"y":3050,"home":{"x":785,"y":3050}},"ogre",{"x":845,"y":2990},"stronghold-ogre-hearth-fort-0","ogre-hearth-fort"],
          ["enemy-98",{"x":912,"y":2985,"home":{"x":912,"y":2985}},"ogre",{"x":915,"y":2915},"stronghold-ogre-hearth-fort-0","ogre-hearth-fort"],
          ["enemy-99",{"x":987,"y":3070,"home":{"x":987,"y":3070}},"ogre",{"x":1020,"y":2945},"stronghold-ogre-hearth-fort-0","ogre-hearth-fort"],
          ["enemy-100",{"x":947,"y":3130,"home":{"x":947,"y":3130}},"ogre",{"x":1040,"y":3045},"stronghold-ogre-hearth-fort-0","ogre-hearth-fort"],
          ["enemy-117",{"x":2815,"y":2410,"home":{"x":2815,"y":2410}},"wolf",{"x":2850,"y":2580},"highlands-pack-10",null],
          ["enemy-118",{"x":2630,"y":2480,"home":{"x":2630,"y":2480}},"wolf",{"x":2733.8076988438497,"y":2567.1933942673036},"highlands-pack-10",null],
          ["enemy-119",{"x":2750,"y":2540,"home":{"x":2750,"y":2540}},"wolf",{"x":2794.5251836948037,"y":2605.189869886345},"highlands-pack-10",null],
          ["enemy-120",{"x":2875,"y":2640,"home":{"x":2875,"y":2640}},"wolf",{"x":2886.145695090655,"y":2658.424260091748},"highlands-pack-10",null]
        ],
        add: [],
        remove: []
      },
      props: {
        edit: [
          ["settlement-major-0",{"portArt":"house"}],
          ["settlement-major-1",{"x":700,"y":1815,"portArt":"house"}],
          ["settlement-major-2",{"x":1130,"y":2575}],
          ["settlement-major-3",{"x":462,"y":2570,"portArt":"house"}],
          ["settlement-major-4",{"x":310,"y":2480,"portArt":"light"}],
          ["settlement-major-5",{"x":615,"y":2575,"portArt":"house"}],
          ["settlement-major-7",{"x":887,"y":2540,"portArt":"house"}],
          ["settlement-minor-0",{"portArt":"house"}],
          ["settlement-minor-1",{"portArt":"house"}],
          ["settlement-minor-2",{"x":2200,"y":455,"portArt":"house"}],
          ["settlement-minor-4",{"portArt":"house"}],
          ["side-entrance-side-highlands-signal-1",{"x":2930,"y":2110}],
          ["side-entrance-side-highlands-signal-2",{"x":2855,"y":1930}],
          ["treasury-approach-0",{"x":2030,"y":309}],
          ["treasury-approach-2",{"x":1920,"y":355}],
          ["aesthetic-town-0",{"x":842,"y":2320}],
          ["aesthetic-town-1",{"x":1250,"y":2590}],
          ["aesthetic-town-2",{"x":625,"y":2680}],
          ["aesthetic-town-3",{"x":528,"y":2350}],
          ["aesthetic-town-4",{"x":945,"y":2315}],
          ["aesthetic-town-6",{"x":1310,"y":2060}],
          ["aesthetic-town-7",{"x":370,"y":2030}],
          ["aesthetic-hamlet-8",{"x":2080,"y":385}],
          ["aesthetic-hamlet-9",{"x":2750,"y":519}],
          ["aesthetic-hamlet-10",{"x":2360,"y":833}],
          ["aesthetic-hamlet-11",{"x":2635,"y":525}],
          ["aesthetic-hamlet-12",{"x":2500,"y":845}],
          ["aesthetic-town-144",{"x":836,"y":1870}],
          ["world-life-civilian-0",{"x":842,"y":1635}],
          ["world-life-civilian-1",{"x":916,"y":1555}],
          ["world-life-civilian-2",{"x":755,"y":1560}],
          ["world-life-habitat-13",{"x":2675,"y":1440,"portArt":"tent"}],
          ["world-life-habitat-14",{"x":2690,"y":1280}],
          ["world-life-habitat-15",{"x":3040,"y":1005}],
          ["world-life-habitat-17",{"x":2770,"y":1480}],
          ["world-life-field-18",{"x":2760,"y":1025,"portArt":"forge"}],
          ["world-life-field-19",{"x":2840,"y":1010}],
          ["world-life-field-20",{"x":2655,"y":1200,"portArt":"seat"}],
          ["world-life-field-22",{"x":2815,"y":1420}],
          ["world-life-field-23",{"x":2865,"y":1480}],
          ["stronghold-wolf-packhold-prop-5",{"x":620,"y":1100}],
          ["stronghold-ogre-hearth-fort-prop-0",{"x":1045,"y":2975,"portArt":"tent"}],
          ["stronghold-ogre-hearth-fort-prop-2",{"x":715,"y":3115,"portArt":"seat"}],
          ["stronghold-ogre-hearth-fort-prop-3",{"x":1100,"y":3175}],
          ["stronghold-ogre-hearth-fort-prop-4",{"x":805,"y":3160}],
          ["stronghold-ogre-hearth-fort-prop-5",{"x":1215,"y":3010}],
          ["stronghold-ogre-hearth-fort-prop-6",{"x":1090,"y":3060}],
          ["ironroot-life-stonecross-0",{"x":504,"y":2085,"portArt":"pay"}],
          ["ironroot-life-stonecross-1",{"x":1150,"y":2380,"portArt":"forge"}],
          ["ironroot-life-stonecross-2",{"x":1325,"y":2400}],
          ["ironroot-life-stonecross-3",{"x":1320,"y":2535}],
          ["ironroot-life-stonecross-6",{"x":485,"y":2680}],
          ["ironroot-life-stonecross-7",{"x":340,"y":2645}],
          ["ironroot-life-caravan-0",{"x":3270,"y":499}],
          ["ironroot-life-caravan-1",{"x":2960,"y":1015}],
          ["ironroot-life-caravan-2",{"x":3280,"y":635}],
          ["ironroot-life-roads-2",{"x":2900,"y":3025}],
          ["ironroot-life-roads-3",{"x":3045,"y":2710}],
          ["ironroot-life-ogre-home-0",{"x":1250,"y":3120}],
          ["ironroot-life-ogre-home-1",{"x":935,"y":3190}],
          ["regime-banner-highlands-2",{"x":3350,"y":560}],
          ["regime-banner-highlands-3",{"x":371,"y":2120}],
          ["public-lantern-highlands-1",{"x":2355,"y":755}],
          ["highlands-tribute-scene-3-0",{"x":2940,"y":2200}],
          ["highlands-tribute-scene-3-1",{"x":3260,"y":2150}],
          ["world-life-habitat-16",{"x":2920,"y":1450}],
          ["world-life-field-21",{"x":3192,"y":1180}],
          ["world-life-field-24",{"x":3190,"y":1050}],
          ["forest-3-29",{"x":1741.6511672487018,"y":2532.3930747864197}],
          ["aesthetic-nature-19",{"x":1580,"y":2600}],
          ["aesthetic-nature-26",{"x":1525,"y":2545}],
          ["aesthetic-nature-28",{"x":1869.2678491137874,"y":2778.087856624827}],
          ["aesthetic-nature-30",{"x":1762.4868387329195,"y":2758.1927849731997}],
          ["aesthetic-nature-34",{"x":1845.5487305758159,"y":2691.186519615536}],
          ["aesthetic-nature-61",{"x":3300,"y":2770}],
          ["aesthetic-nature-70",{"x":3310,"y":2450}],
          ["appalachian-woodland-185",{"x":1808.7526482171725,"y":2588.897652757833}],
          ["appalachian-woodland-187",{"x":1756.1728874510543,"y":2662.157856487757}],
          ["appalachian-woodland-190",{"x":1800,"y":2551.656637754815}],
          ["appalachian-woodland-192",{"x":1800,"y":2643.9010658378406}],
          ["appalachian-woodland-195",{"x":1670,"y":2695}],
          ["appalachian-woodland-199",{"x":2870,"y":3270}],
          ["appalachian-woodland-200",{"x":3325,"y":3065}],
          ["appalachian-woodland-202",{"x":3320,"y":2940}],
          ["appalachian-shore-load",{"x":610,"y":1810}],
          ["appalachian-shore-lamp",{"x":645,"y":2070}],
          ["owner-occupied-light-ogre-hearth-fort",{"x":873,"y":3060}],
          ["mini-wall-field-ridge-0",{"x":2608,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-1",{"x":2664,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-2",{"x":2720,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-3",{"x":2776,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-4",{"x":2832,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-6",{"x":2888,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-7",{"x":2944,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-8",{"x":3000,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-9",{"x":3056,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-10",{"x":3112,"y":930,"r":30,"span":[56,0]}],
          ["mini-wall-field-ridge-12",{"x":3140,"y":959.5833333333334,"r":30,"span":[0,59.166666666666664]}],
          ["mini-wall-field-ridge-13",{"x":3140,"y":1018.75,"r":30,"span":[0,59.166666666666664]}],
          ["mini-wall-field-ridge-15",{"x":3140,"y":1077.9166666666667,"r":30,"span":[0,59.166666666666664]}],
          ["mini-wall-field-ridge-16",{"x":3140,"y":1137.0833333333333,"r":30,"span":[0,59.166666666666664]}],
          ["mini-wall-field-ridge-17",{"x":3140,"y":1196.25,"r":30,"span":[0,59.166666666666664]}]
        ],
        add: [
          {"id":"ridge-wall-15","x":3140,"y":1255.4166666666665,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,59.166666666666664]},
          {"id":"ridge-wall-16","x":3140,"y":1465.8333333333333,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,41.666666666666664]},
          {"id":"ridge-wall-17","x":3140,"y":1507.5,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,41.666666666666664]},
          {"id":"ridge-wall-18","x":3140,"y":1549.1666666666667,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,41.666666666666664]},
          {"id":"ridge-wall-19","x":3112,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-20","x":3056,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-21","x":3000,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-22","x":2944,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-23","x":2888,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-24","x":2832,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-25","x":2776,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-26","x":2720,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-27","x":2664,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-28","x":2608,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[-56,0]},
          {"id":"ridge-wall-29","x":2580,"y":1540.909090909091,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-30","x":2580,"y":1482.7272727272727,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-31","x":2580,"y":1424.5454545454545,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-32","x":2580,"y":1366.3636363636365,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-33","x":2580,"y":1308.1818181818182,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-34","x":2580,"y":1250,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-35","x":2580,"y":1191.8181818181818,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-36","x":2580,"y":1133.6363636363637,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-37","x":2580,"y":1075.4545454545455,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-38","x":2580,"y":1017.2727272727273,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-wall-39","x":2580,"y":959.090909090909,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","span":[0,-58.18181818181818]},
          {"id":"ridge-bastion-42","x":2580,"y":930,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","tower":true},
          {"id":"ridge-bastion-43","x":3140,"y":930,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","tower":true},
          {"id":"ridge-bastion-44","x":3140,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","tower":true},
          {"id":"ridge-bastion-45","x":2580,"y":1570,"r":30,"structure":"stonewall","mini":"field-ridge","icon":"🪨","tower":true},
          {"id":"ridge-arch","x":3140,"y":1365,"structure":"stonewall","mini":"field-ridge","gate":true,"decorative":true,"r":0},
          {"id":"mint-0","x":1061.7857142857142,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":32,"d":10,"quay":false}},
          {"id":"mint-1","x":1115.357142857143,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":32,"d":10,"quay":false}},
          {"id":"mint-2","x":1168.9285714285713,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":32,"d":10,"quay":false}},
          {"id":"mint-3","x":1222.5,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":32,"d":10,"quay":false}},
          {"id":"mint-4","x":1276.0714285714284,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":32,"d":10,"quay":false}},
          {"id":"mint-5","x":1329.642857142857,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":32,"d":10,"quay":false}},
          {"id":"mint-6","x":1383.2142857142858,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":32,"d":10,"quay":false}},
          {"id":"mint-7","x":1061.7857142857142,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":14,"d":10,"quay":false}},
          {"id":"mint-8","x":1115.357142857143,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":14,"d":10,"quay":false}},
          {"id":"mint-9","x":1168.9285714285713,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":14,"d":10,"quay":false}},
          {"id":"mint-10","x":1222.5,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":14,"d":10,"quay":false}},
          {"id":"mint-11","x":1276.0714285714284,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":14,"d":10,"quay":false}},
          {"id":"mint-12","x":1329.642857142857,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":14,"d":10,"quay":false}},
          {"id":"mint-13","x":1383.2142857142858,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":54.57142857142857,"h":14,"d":10,"quay":false}},
          {"id":"mint-14","x":1035,"y":2328.25,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":37.5,"h":32,"d":10,"quay":false}},
          {"id":"mint-15","x":1035,"y":2364.75,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":37.5,"h":32,"d":10,"quay":false}},
          {"id":"mint-16","x":1035,"y":2525,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":57,"h":32,"d":10,"quay":false}},
          {"id":"mint-17","x":1035,"y":2581,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":57,"h":32,"d":10,"quay":false}},
          {"id":"mint-18","x":1035,"y":2637,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":57,"h":32,"d":10,"quay":false}},
          {"id":"mint-19","x":1035,"y":2383,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.52}},
          {"id":"mint-20","x":1035,"y":2497,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.52}},
          {"id":"mint-21","x":1410,"y":2339.5833333333335,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":60.166666666666664,"h":14,"d":10,"quay":false}},
          {"id":"mint-22","x":1410,"y":2398.75,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":60.166666666666664,"h":14,"d":10,"quay":false}},
          {"id":"mint-23","x":1410,"y":2457.9166666666665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":60.166666666666664,"h":14,"d":10,"quay":false}},
          {"id":"mint-24","x":1410,"y":2517.0833333333335,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":60.166666666666664,"h":14,"d":10,"quay":false}},
          {"id":"mint-25","x":1410,"y":2576.25,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":60.166666666666664,"h":14,"d":10,"quay":false}},
          {"id":"mint-26","x":1410,"y":2635.4166666666665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":60.166666666666664,"h":14,"d":10,"quay":false}},
          {"id":"mint-27","x":1035,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.51}},
          {"id":"mint-28","x":1035,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.51}},
          {"id":"mint-29","x":1410,"y":2310,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.51}},
          {"id":"mint-30","x":1410,"y":2665,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.51}},
          {"id":"hearth-0","x":652.375,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":49.75,"h":31,"d":10,"quay":false}},
          {"id":"hearth-1","x":701.125,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":49.75,"h":31,"d":10,"quay":false}},
          {"id":"hearth-2","x":749.875,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":49.75,"h":31,"d":10,"quay":false}},
          {"id":"hearth-3","x":798.625,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":49.75,"h":31,"d":10,"quay":false}},
          {"id":"hearth-4","x":967.375,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":61.75,"h":31,"d":10,"quay":false}},
          {"id":"hearth-5","x":1028.125,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":61.75,"h":31,"d":10,"quay":false}},
          {"id":"hearth-6","x":1088.875,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":61.75,"h":31,"d":10,"quay":false}},
          {"id":"hearth-7","x":1149.625,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":61.75,"h":31,"d":10,"quay":false}},
          {"id":"hearth-8","x":823,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.52}},
          {"id":"hearth-9","x":937,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.52}},
          {"id":"hearth-10","x":655.6,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-11","x":710.8,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-12","x":766,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-13","x":821.2,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-14","x":876.4,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-15","x":931.6,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-16","x":986.8,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-17","x":1042,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-18","x":1097.2,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-19","x":1152.4,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":false,"length":56.2,"h":15,"d":10,"quay":false}},
          {"id":"hearth-20","x":628,"y":2907.1428571428573,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":31,"d":10,"quay":false}},
          {"id":"hearth-21","x":628,"y":2961.4285714285716,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":31,"d":10,"quay":false}},
          {"id":"hearth-22","x":628,"y":3015.714285714286,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":31,"d":10,"quay":false}},
          {"id":"hearth-23","x":628,"y":3070,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":31,"d":10,"quay":false}},
          {"id":"hearth-24","x":628,"y":3124.285714285714,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":31,"d":10,"quay":false}},
          {"id":"hearth-25","x":628,"y":3178.5714285714284,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":31,"d":10,"quay":false}},
          {"id":"hearth-26","x":628,"y":3232.8571428571427,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":31,"d":10,"quay":false}},
          {"id":"hearth-27","x":1180,"y":2907.1428571428573,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":15,"d":10,"quay":false}},
          {"id":"hearth-28","x":1180,"y":2961.4285714285716,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":15,"d":10,"quay":false}},
          {"id":"hearth-29","x":1180,"y":3015.714285714286,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":15,"d":10,"quay":false}},
          {"id":"hearth-30","x":1180,"y":3070,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":15,"d":10,"quay":false}},
          {"id":"hearth-31","x":1180,"y":3124.285714285714,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":15,"d":10,"quay":false}},
          {"id":"hearth-32","x":1180,"y":3178.5714285714284,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":15,"d":10,"quay":false}},
          {"id":"hearth-33","x":1180,"y":3232.8571428571427,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"flip":true,"length":55.285714285714285,"h":15,"d":10,"quay":false}},
          {"id":"hearth-34","x":628,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.51}},
          {"id":"hearth-35","x":628,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.51}},
          {"id":"hearth-36","x":1180,"y":2880,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.51}},
          {"id":"hearth-37","x":1180,"y":3260,"r":23,"portArt":"wall","structure":"stonewall","geometry":{"tower":true,"roof":true,"scale":0.51}}
        ],
        remove: [
          "settlement-major-8",
          "settlement-minor-5",
          "mini-wall-field-ridge-18",
          "mini-wall-field-ridge-19",
          "stronghold-ogre-hearth-fort-wall-0",
          "stronghold-ogre-hearth-fort-wall-2",
          "stronghold-ogre-hearth-fort-wall-3",
          "stronghold-ogre-hearth-fort-wall-4",
          "stronghold-ogre-hearth-fort-wall-5",
          "stronghold-ogre-hearth-fort-wall-6",
          "stronghold-ogre-hearth-fort-wall-7",
          "stronghold-ogre-hearth-fort-wall-8",
          "stronghold-ogre-hearth-fort-wall-9"
        ]
      },
      npcs: {
        edit: [
          ["recruiter",{"x":662,"y":2062}],
          ["rest",{"x":616,"y":2293}],
          ["minor",{"x":2515,"y":432}],
          ["entrance",{"x":3025,"y":2900,"portArt":"mine"}],
          ["ogre-hearth",{"x":759,"y":2952,"portArt":"fire"}]
        ],
        add: [],
        remove: []
      },
      roads: [
        [2,[{"x":430,"y":2410},{"x":750,"y":2410},{"x":970,"y":2440},{"x":1085,"y":2440}]],
        [5,[{"x":1130,"y":830},{"x":900,"y":1080},{"x":690,"y":1160},{"x":565,"y":1255}]],
        [6,[{"x":2020,"y":800},{"x":2030,"y":560}]],
        [7,[{"x":2820,"y":650},{"x":3030,"y":705},{"x":3210,"y":774},{"x":3290,"y":930},{"x":3290,"y":1365}]],
        [8,[{"x":3290,"y":1365},{"x":3290,"y":1600},{"x":3240,"y":1785},{"x":3145,"y":1945},{"x":3135,"y":2140},{"x":3050,"y":2330},{"x":2875,"y":2375},{"x":2820,"y":2700},{"x":2850,"y":2850}]],
        [9,[{"x":1160,"y":2180},{"x":1400,"y":2180},{"x":1510,"y":2300},{"x":1650,"y":2300},{"x":1680,"y":2300},{"x":2110,"y":2300},{"x":2420,"y":2410},{"x":2660,"y":2610},{"x":2750,"y":2730},{"x":2850,"y":2850}]],
        [10,[{"x":750,"y":2410},{"x":730,"y":2640},{"x":790,"y":2800},{"x":880,"y":2840}]],
        [11,[{"x":790,"y":2800},{"x":1000,"y":2770},{"x":1190,"y":2810},{"x":1310,"y":2940},{"x":1850,"y":3000},{"x":2350,"y":3000},{"x":2670,"y":3040},{"x":2850,"y":2850}]],
        [12,[{"x":3290,"y":1365},{"x":2960,"y":1365}]],
        [13,[{"x":2850,"y":2850},{"x":2940,"y":2880}]]
      ]
    },
    frontier: {
      enemies: {
        edit: [
          ["enemy-36",{"x":1770,"y":414,"home":{"x":1770,"y":414}},"orc",{"x":1745,"y":400},"stronghold-orc-road-fort-0","orc-road-fort"],
          ["enemy-37",{"x":1800,"y":336,"home":{"x":1800,"y":336}},"orc",{"x":1815,"y":325},"stronghold-orc-road-fort-0","orc-road-fort"],
          ["enemy-38",{"x":1930,"y":348,"home":{"x":1930,"y":348}},"orc",{"x":1920,"y":355},"stronghold-orc-road-fort-0","orc-road-fort"],
          ["enemy-39",{"x":1910,"y":463,"home":{"x":1910,"y":463}},"orc",{"x":1940,"y":455},"stronghold-orc-road-fort-0","orc-road-fort"],
          ["enemy-40",{"x":2290,"y":1520,"home":{"x":2290,"y":1520}},"archer",{"x":2350,"y":1550},"field-warlord-guard-pair-0",null],
          ["enemy-41",{"x":2360,"y":1680,"home":{"x":2360,"y":1680}},"archer",{"x":2350,"y":1625},"field-warlord-guard-pair-0",null],
          ["enemy-42",{"x":2575,"y":1510,"home":{"x":2575,"y":1510}},"archer",{"x":2670,"y":1650},"field-warlord-guard-pair-1",null],
          ["enemy-43",{"x":2410,"y":1510,"home":{"x":2410,"y":1510}},"archer",{"x":2575,"y":1400},"field-warlord-guard-pair-1",null],
          ["enemy-48",{"x":2800,"y":1700,"home":{"x":2800,"y":1700}},"archer",{"x":2750,"y":1790},"field-warlord-guard-pair-2",null],
          ["enemy-49",{"x":2725,"y":1510,"home":{"x":2725,"y":1510}},"archer",{"x":2780,"y":1690},"field-warlord-guard-pair-2",null],
          ["enemy-50",{"x":2560,"y":1940,"home":{"x":2560,"y":1940}},"archer",{"x":2630,"y":1860},"field-warlord-guard-pair-3",null],
          ["enemy-51",{"x":2480,"y":1730,"home":{"x":2480,"y":1730}},"archer",{"x":2510,"y":1810},"field-warlord-guard-pair-3",null],
          ["enemy-56",{"x":2510,"y":1665,"home":{"x":2510,"y":1665}},"archer",{"x":2700,"y":1640},"field-warlord-guard-pair-4",null],
          ["enemy-57",{"x":2690,"y":1665,"home":{"x":2690,"y":1665}},"archer",{"x":2670,"y":1720},"field-warlord-guard-pair-4",null],
          ["enemy-88",{"x":2660,"y":1160,"home":{"x":2660,"y":1160}},"archer",{"x":2744,"y":1314},"frontier-pack-13",null],
          ["enemy-89",{"x":2735,"y":1210,"home":{"x":2735,"y":1210}},"archer",{"x":2788,"y":1364},"frontier-pack-13",null],
          ["enemy-90",{"x":2810,"y":1170,"home":{"x":2810,"y":1170}},"archer",{"x":2832,"y":1314},"frontier-pack-13",null],
          ["enemy-91",{"x":2870,"y":1245,"home":{"x":2870,"y":1245}},"archer",{"x":2876,"y":1364},"frontier-pack-13",null]
        ],
        add: [],
        remove: []
      },
      props: {
        edit: [
          ["forest-1-4",{"x":2040,"y":1750}],
          ["forest-1-6",{"x":2280,"y":2100}],
          ["forest-1-19",{"x":2300,"y":2250}],
          ["forest-1-24",{"x":2265,"y":1980}],
          ["forest-1-27",{"x":2270,"y":2360}],
          ["forest-1-39",{"x":2075,"y":1770}],
          ["forest-1-43",{"x":2090,"y":1860}],
          ["aesthetic-hamlet-10",{"x":1251.8136229320294,"y":1097.6467601440859}],
          ["aesthetic-nature-29",{"x":498}],
          ["aesthetic-nature-30",{"x":353.3178189568194,"y":2414.1598752346035}],
          ["aesthetic-nature-40",{"x":765.6715450296913,"y":2689.5032553500446}],
          ["aesthetic-nature-69",{"x":1780,"y":2255}],
          ["aesthetic-nature-86",{"x":2115,"y":1190}],
          ["aesthetic-nature-88",{"x":2330,"y":2310}],
          ["aesthetic-nature-89",{"x":2250,"y":2540}],
          ["aesthetic-bank-109",{"x":1510,"y":1730}],
          ["aesthetic-town-115",{"x":125.03118980717146,"y":569.5578456095409}],
          ["world-life-field-18",{"x":2325,"y":1460}],
          ["world-life-field-19",{"x":2330,"y":1720}],
          ["world-life-field-20",{"x":2440,"y":1740}],
          ["world-life-field-21",{"x":2600,"y":1740}],
          ["world-life-field-22",{"x":2800,"y":1450}],
          ["stronghold-orc-road-fort-prop-0",{"x":1680,"y":245,"bivouac":2}],
          ["stronghold-orc-road-fort-prop-1",{"x":2025,"y":450}],
          ["stronghold-orc-road-fort-prop-2",{"x":1760,"y":540}],
          ["stronghold-orc-road-fort-prop-3",{"x":1660,"y":383}],
          ["stronghold-orc-road-fort-prop-4",{"x":1840,"y":245}],
          ["stronghold-orc-road-fort-prop-5",{"x":2000,"y":535}],
          ["stronghold-orc-road-fort-prop-6",{"x":1650,"y":510}],
          ["stronghold-stalker-cinder-hold-prop-0",{"x":1880,"y":2320}],
          ["stronghold-stalker-cinder-hold-prop-1",{"x":1945,"y":2275}],
          ["stronghold-stalker-cinder-hold-prop-2",{"x":2040,"y":2070}],
          ["stronghold-stalker-cinder-hold-prop-4",{"x":1800,"y":1910}],
          ["stronghold-stalker-cinder-hold-prop-5",{"x":1750,"y":2300}],
          ["frontier-layout-roadworks-yard-23",{"x":1041.931383067184,"y":420.9083286462374}],
          ["frontier-layout-inspection-yard-25",{"x":3150,"y":1440}],
          ["frontier-layout-inspection-yard-26",{"x":3150,"y":1290}],
          ["frontier-layout-inspection-yard-27",{"x":3260,"y":1340}],
          ["frontier-layout-inspection-yard-28",{"x":3090,"y":1800}],
          ["frontier-layout-bastion-cordon-41",{"x":3010,"y":3020}],
          ["frontier-layout-bastion-cordon-44",{"x":3140,"y":3100}],
          ["frontier-layout-bastion-cordon-45",{"x":3270,"y":2540}],
          ["frontier-layout-bastion-cordon-46",{"x":3010,"y":2900}],
          ["frontier-layout-route-north-ravine-works-51",{"x":1250.7882456551067,"y":820.3423815663507}],
          ["frontier-layout-route-inspection-spur-55",{"x":2580,"y":950}],
          ["frontier-layout-route-inspection-spur-57",{"x":2900,"y":1500}],
          ["frontier-layout-route-bastion-cordon-66",{"x":3180,"y":3005}],
          ["recovery-heat-frontier-17",{"x":1145,"y":1995}],
          ["recovery-heat-frontier-42",{"x":3330}],
          ["public-lantern-frontier-1",{"x":1271.9959268325752,"y":1156.6961184151353}],
          ["public-lantern-frontier-3",{"x":2180,"y":1510}],
          ["settlement-minor-1",{"x":1990}],
          ["aesthetic-town-1",{"x":1238.5351095099056,"y":889.5311008018667}],
          ["aesthetic-hamlet-9",{"x":1211.9506660662146,"y":1350.4491628007}],
          ["frontier-layout-emberwatch-livelihood-2",{"x":851.504086115519,"y":1380.0282884409849}],
          ["frontier-layout-emberwatch-livelihood-5",{"x":1249.267554754953,"y":1207.2655504009333}],
          ["frontier-layout-roadworks-yard-18",{"x":1276.1192417161521,"y":674.1720922500741}],
          ["frontier-layout-roadworks-yard-20",{"x":1239.8563529824257,"y":622.8753007735803}],
          ["public-lantern-frontier-0",{"x":525}],
          ["owner-occupied-light-stalker-cinder-hold",{"x":1840,"y":2260}],
          ["stronghold-orc-road-fort-wall-0",{"x":1624.1666666666667,"y":145,"works":null,"belt":"stronghold-orc-road-fort-wall-","picket":true,"axis":1}],
          ["stronghold-orc-road-fort-wall-1",{"x":1712.5,"y":145,"works":null,"belt":"stronghold-orc-road-fort-wall-","picket":true,"axis":1}],
          ["stronghold-orc-road-fort-wall-2",{"x":1800.8333333333333,"y":145,"works":null,"belt":"stronghold-orc-road-fort-wall-","picket":true,"axis":1}],
          ["stronghold-orc-road-fort-wall-3",{"x":1889.1666666666665,"y":145,"works":null,"belt":"stronghold-orc-road-fort-wall-","picket":true,"axis":1}],
          ["stronghold-orc-road-fort-wall-4",{"x":1977.5,"y":145,"works":null,"belt":"stronghold-orc-road-fort-wall-","picket":true,"axis":1}],
          ["stronghold-orc-road-fort-wall-5",{"x":2065.8333333333335,"y":145,"works":null,"belt":"stronghold-orc-road-fort-wall-","picket":true,"axis":1}],
          ["stronghold-orc-road-fort-wall-7",{"x":1616.8333333333333,"y":620,"works":null,"belt":"stronghold-orc-road-fort-wall-","picket":true,"axis":1}],
          ["stronghold-orc-road-fort-wall-9",{"x":1690.5,"y":620,"works":null,"belt":"stronghold-orc-road-fort-wall-","picket":true,"axis":1}],
          ["stronghold-stalker-cinder-hold-wall-0",{"x":1686.4285714285713,"y":1950,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"}],
          ["stronghold-stalker-cinder-hold-wall-1",{"x":1759.2857142857142,"y":1950,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"}],
          ["stronghold-stalker-cinder-hold-wall-4",{"x":1832.142857142857,"y":1950,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"}],
          ["stronghold-stalker-cinder-hold-wall-5",{"x":1905,"y":1950,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"}],
          ["stronghold-stalker-cinder-hold-wall-6",{"x":1977.857142857143,"y":1950,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"}],
          ["stronghold-stalker-cinder-hold-wall-7",{"x":2050.714285714286,"y":1950,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"}],
          ["stronghold-stalker-cinder-hold-wall-8",{"x":2123.5714285714284,"y":1950,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"}],
          ["stronghold-stalker-cinder-hold-wall-9",{"x":1686.4285714285713,"y":2430,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"}],
          ["mini-wall-field-warlord-0",{"x":2278.125,"y":1340,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-1",{"x":2354.375,"y":1340,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-3",{"x":2430.625,"y":1340,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-4",{"x":2506.875,"y":1340,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-6",{"x":2583.125,"y":1340,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-8",{"x":2659.375,"y":1340,"len":56,"linked":false,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-9",{"x":2735.625,"y":1340,"len":56,"linked":true,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-10",{"x":2811.875,"y":1340,"len":56,"linked":true,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-11",{"x":2278.125,"y":1845,"len":56,"linked":true,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-12",{"x":2354.375,"y":1845,"len":56,"linked":true,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-13",{"x":2430.625,"y":1845,"len":56,"linked":false,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-15",{"x":2506.875,"y":1845,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}],
          ["mini-wall-field-warlord-17",{"x":2583.125,"y":1845,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"}]
        ],
        add: [
          {"id":"stronghold-orc-road-fort-wall-repair-0","r":24,"structure":"stockade","x":1764.1666666666667,"y":620,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":1},
          {"id":"stronghold-orc-road-fort-wall-repair-1","r":24,"structure":"stockade","x":1989.25,"y":620,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":1},
          {"id":"stronghold-orc-road-fort-wall-repair-2","r":24,"structure":"stockade","x":2069.75,"y":620,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":1},
          {"id":"stronghold-orc-road-fort-wall-repair-3","r":24,"structure":"stockade","x":1580,"y":184.58333333333334,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-4","r":24,"structure":"stockade","x":1580,"y":263.75,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-5","r":24,"structure":"stockade","x":1580,"y":342.9166666666667,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-6","r":24,"structure":"stockade","x":1580,"y":422.08333333333337,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-7","r":24,"structure":"stockade","x":1580,"y":501.25,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-8","r":24,"structure":"stockade","x":1580,"y":580.4166666666667,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-9","r":24,"structure":"stockade","x":2110,"y":184.58333333333334,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-10","r":24,"structure":"stockade","x":2110,"y":263.75,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-11","r":24,"structure":"stockade","x":2110,"y":342.9166666666667,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-12","r":24,"structure":"stockade","x":2110,"y":422.08333333333337,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-13","r":24,"structure":"stockade","x":2110,"y":501.25,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-orc-road-fort-wall-repair-14","r":24,"structure":"stockade","x":2110,"y":580.4166666666667,"works":null,"belt":"stronghold-orc-road-fort-wall-","stronghold":"orc-road-fort","picket":true,"axis":-1},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-15","r":24,"structure":"stonewall","x":1759.2857142857142,"y":2430,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-16","r":24,"structure":"stonewall","x":1832.142857142857,"y":2430,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-17","r":24,"structure":"stonewall","x":1905,"y":2430,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-18","r":24,"structure":"stonewall","x":1977.857142857143,"y":2430,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-19","r":24,"structure":"stonewall","x":2050.714285714286,"y":2430,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-20","r":24,"structure":"stonewall","x":2123.5714285714284,"y":2430,"works":{"length":73.85714285714286,"h":28,"d":11,"flip":false},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-21","r":24,"structure":"stonewall","x":1650,"y":1987.5,"works":{"length":76,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-22","r":24,"structure":"stonewall","x":1650,"y":2062.5,"works":{"length":76,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-23","r":24,"structure":"stonewall","x":1650,"y":2255,"works":{"length":71,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-24","r":24,"structure":"stonewall","x":1650,"y":2325,"works":{"length":71,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-25","r":24,"structure":"stonewall","x":1650,"y":2395,"works":{"length":71,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-26","r":0,"structure":"stonewall","x":1650,"y":2160,"works":{"gate":true,"flip":false,"piers":true,"half":60},"belt":"stronghold-stalker-cinder-hold-wall-","decorative":true},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-27","r":24,"structure":"stonewall","x":2160,"y":1990,"works":{"length":81,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-28","r":24,"structure":"stonewall","x":2160,"y":2070,"works":{"length":81,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-29","r":24,"structure":"stonewall","x":2160,"y":2150,"works":{"length":81,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-30","r":24,"structure":"stonewall","x":2160,"y":2230,"works":{"length":81,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-31","r":24,"structure":"stonewall","x":2160,"y":2310,"works":{"length":81,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-32","r":24,"structure":"stonewall","x":2160,"y":2390,"works":{"length":81,"h":28,"d":11,"flip":true},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-33","r":24,"structure":"stonewall","x":1650,"y":1950,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-34","r":24,"structure":"stonewall","x":1650,"y":2430,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-35","r":24,"structure":"stonewall","x":2160,"y":1950,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"stronghold-stalker-cinder-hold-wall-repair-36","r":24,"structure":"stonewall","x":2160,"y":2430,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-stalker-cinder-hold-wall-"},
          {"id":"mini-wall-field-warlord-repair-37","r":24,"structure":"stonewall","x":2659.375,"y":1845,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-38","r":24,"structure":"stonewall","x":2735.625,"y":1845,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-39","r":24,"structure":"stonewall","x":2811.875,"y":1845,"works":{"length":77.25,"h":40,"d":11,"flip":false},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-40","r":24,"structure":"stonewall","x":2240,"y":1369.5833333333333,"works":{"length":60.166666666666664,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-41","r":24,"structure":"stonewall","x":2240,"y":1428.75,"works":{"length":60.166666666666664,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-42","r":24,"structure":"stonewall","x":2240,"y":1487.9166666666667,"works":{"length":60.166666666666664,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-43","r":24,"structure":"stonewall","x":2240,"y":1692.9166666666667,"works":{"length":61.833333333333336,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-44","r":24,"structure":"stonewall","x":2240,"y":1753.75,"works":{"length":61.833333333333336,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-45","r":24,"structure":"stonewall","x":2240,"y":1814.5833333333333,"works":{"length":61.833333333333336,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-46","r":24,"structure":"stonewall","x":2850,"y":1369.5833333333333,"works":{"length":60.166666666666664,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-47","r":24,"structure":"stonewall","x":2850,"y":1428.75,"works":{"length":60.166666666666664,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-48","r":24,"structure":"stonewall","x":2850,"y":1487.9166666666667,"works":{"length":60.166666666666664,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-49","r":24,"structure":"stonewall","x":2850,"y":1692.9166666666667,"works":{"length":61.833333333333336,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-50","r":24,"structure":"stonewall","x":2850,"y":1753.75,"works":{"length":61.833333333333336,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-51","r":24,"structure":"stonewall","x":2850,"y":1814.5833333333333,"works":{"length":61.833333333333336,"h":40,"d":11,"flip":true},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-52","r":0,"structure":"stonewall","x":2850,"y":1590,"works":{"gate":true,"flip":false,"piers":true,"half":72.5},"belt":"mini-wall-field-warlord-","decorative":true},
          {"id":"mini-wall-field-warlord-repair-53","r":24,"structure":"stonewall","x":2240,"y":1340,"works":{"tower":true,"roof":true,"scale":0.8453846153846154},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-54","r":24,"structure":"stonewall","x":2240,"y":1845,"works":{"tower":true,"roof":true,"scale":0.8453846153846154},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-55","r":24,"structure":"stonewall","x":2850,"y":1340,"works":{"tower":true,"roof":true,"scale":0.8453846153846154},"belt":"mini-wall-field-warlord-"},
          {"id":"mini-wall-field-warlord-repair-56","r":24,"structure":"stonewall","x":2850,"y":1845,"works":{"tower":true,"roof":true,"scale":0.8453846153846154},"belt":"mini-wall-field-warlord-"},
          {"id":"warlord-pavilion","structure":"command-tent","x":2655,"y":1455,"r":22,"bivouac":2}
        ],
        remove: []
      },
      npcs: {
        edit: [
          ["entrance",{"x":2930,"y":2775}],
          ["cage-warlord",{"x":2470,"y":1440}],
          ["overlook",{"x":1840,"bivouac":1}],
          ["checkpoint",{"x":2270,"y":1590,"bivouac":2}],
          ["orc-bivouac",{"x":2000,"y":245,"bivouac":1}],
          ["mini-field-warlord",{"x":2240,"y":1590,"works":{"gate":true,"flip":false,"piers":true,"half":72.5}}]
        ],
        add: [],
        remove: []
      },
      roads: [
        [0,[{"x":2575,"y":725},{"x":2920,"y":725},{"x":3075,"y":635},{"x":3100,"y":500}]],
        [1,[{"x":2575,"y":1590},{"x":2225,"y":1590}]],
        [2,[{"x":2575,"y":1590},{"x":2975,"y":1590},{"x":2975,"y":2375}]],
        [3,[{"x":2975,"y":2375},{"x":2975,"y":2575}]],
        [4,[{"x":2225,"y":1590},{"x":1800,"y":1625},{"x":1720,"y":1720},{"x":1570,"y":1840},{"x":1595,"y":2075},{"x":1580,"y":2160}]],
        [5,[{"x":2975,"y":2475},{"x":3000,"y":2480}]],
        [6,[{"x":1125,"y":1625},{"x":1075,"y":1725}]],
        [7,[{"x":1075,"y":1725},{"x":475,"y":1725},{"x":475,"y":1925}]],
        [8,[{"x":475,"y":1925},{"x":425,"y":1925},{"x":425,"y":2825}]],
        [9,[{"x":425,"y":2825},{"x":325,"y":2825},{"x":325,"y":2575}]],
        [10,[{"x":425,"y":2825},{"x":675,"y":2825},{"x":675,"y":2725},{"x":700,"y":2730}]],
        [11,[{"x":425,"y":2825},{"x":425,"y":3025}]],
        [16,[{"x":1170,"y":750},{"x":1875,"y":750},{"x":2575,"y":725},{"x":2575,"y":1180},{"x":2450,"y":1250},{"x":2230,"y":1250},{"x":2130,"y":1340},{"x":2130,"y":1590}]],
        [17,[{"x":1875,"y":502},{"x":1875,"y":1250}]],
        [20,[{"x":1125,"y":1625},{"x":1275,"y":1625},{"x":1275,"y":2160},{"x":1770,"y":2160}]],
        [21,[{"x":2975,"y":1590},{"x":2975,"y":1350}]],
        [22,[{"x":2975,"y":1590},{"x":3080,"y":1625}]],
        [25,[{"x":2975,"y":2625},{"x":3050,"y":2660},{"x":3140,"y":2690},{"x":3260,"y":2830},{"x":3290,"y":3090},{"x":3250,"y":3195}]]
      ],
      perimeters: [
        {"id":"stronghold-orc-road-fort-wall-","x":1580,"y":145,"X":2110,"Y":620},
        {"id":"stronghold-stalker-cinder-hold-wall-","x":1650,"y":1950,"X":2160,"Y":2430},
        {"id":"mini-wall-field-warlord-","x":2240,"y":1340,"X":2850,"Y":1845}
      ]
    },
    crown: {
      enemies: {
        edit: [
          ["enemy-56",{"x":3080,"y":385,"home":{"x":3080,"y":385}},"ashbeast",{"x":3085,"y":1180},"crown-pack-4",null],
          ["enemy-57",{"x":3160,"y":290,"home":{"x":3160,"y":290}},"ashbeast",{"x":3060.1040764008567,"y":1240.1040764008565},"crown-pack-4",null],
          ["enemy-58",{"x":3050,"y":510,"home":{"x":3050,"y":510}},"ashbeast",{"x":3000,"y":1300},"crown-pack-4",null],
          ["enemy-59",{"x":3190,"y":410,"home":{"x":3190,"y":410}},"ashbeast",{"x":2896.0769515458674,"y":1120},"crown-pack-4",null],
          ["enemy-60",{"x":3280,"y":335,"home":{"x":3280,"y":335}},"ashbeast",{"x":2865.766062413412,"y":1102.5},"crown-pack-4",null],
          ["enemy-63",{"x":3190,"y":1285,"home":{"x":3190,"y":1285}},"crownguard",{"x":2883.7867965644036,"y":1138.7867965644036},"stronghold-crown-field-barracks-hold-0","crown-field-barracks-hold"],
          ["enemy-64",{"x":3270,"y":1250,"home":{"x":3270,"y":1250}},"crownguard",{"x":2975,"y":1085},"stronghold-crown-field-barracks-hold-0","crown-field-barracks-hold"],
          ["enemy-65",{"x":3380,"y":1235,"home":{"x":3380,"y":1235}},"crownguard",{"x":3080,"y":1115},"stronghold-crown-field-barracks-hold-0","crown-field-barracks-hold"],
          ["enemy-66",{"x":1820,"y":3350,"home":{"x":1820,"y":3350}},"ashbeast",{"x":1485,"y":3240},"stronghold-ashbeast-roost-hold-0","ashbeast-roost-hold"],
          ["enemy-67",{"x":2020,"y":3290,"home":{"x":2020,"y":3290}},"ashbeast",{"x":1555,"y":3165},"stronghold-ashbeast-roost-hold-0","ashbeast-roost-hold"],
          ["enemy-68",{"x":2110,"y":3435,"home":{"x":2110,"y":3435}},"ashbeast",{"x":1660,"y":3195},"stronghold-ashbeast-roost-hold-0","ashbeast-roost-hold"],
          ["enemy-69",{"x":1960,"y":3510,"home":{"x":1960,"y":3510}},"ashbeast",{"x":1680,"y":3295},"stronghold-ashbeast-roost-hold-0","ashbeast-roost-hold"],
          ["enemy-71",{"x":3210,"y":1360,"home":{"x":3210,"y":1360}},"crownguard",{"x":3100,"y":1215},"stronghold-crown-field-barracks-hold-0","crown-field-barracks-hold"],
          ["enemy-72",{"x":3332,"y":1815,"home":{"x":3332,"y":1815}},"crownguard",{"x":3275,"y":1800},"stronghold-crown-toll-redoubt-0","crown-toll-redoubt"],
          ["enemy-73",{"x":3340,"y":1715,"home":{"x":3340,"y":1715}},"crownguard",{"x":3345,"y":1725},"stronghold-crown-toll-redoubt-0","crown-toll-redoubt"],
          ["enemy-74",{"x":3410,"y":1850,"home":{"x":3410,"y":1850}},"crownguard",{"x":3450,"y":1755},"stronghold-crown-toll-redoubt-0","crown-toll-redoubt"],
          ["enemy-91",{"x":2320,"y":3080,"home":{"x":2320,"y":3080}},"crownguard",{"x":2085,"y":3140},"crown-pack-11",null],
          ["enemy-92",{"x":2290,"y":3160,"home":{"x":2290,"y":3160}},"crownguard",{"x":2024.1920892679361,"y":3163.642160299893},"crown-pack-11",null],
          ["enemy-93",{"x":2390,"y":3040,"home":{"x":2390,"y":3040}},"crownguard",{"x":2055.507820653572,"y":3077.2412244252},"crown-pack-11",null],
          ["enemy-94",{"x":2400,"y":3155,"home":{"x":2400,"y":3155}},"crownguard",{"x":2088.331648245966,"y":3189.996847328082},"crown-pack-11",null],
          ["enemy-95",{"x":2320,"y":2975,"home":{"x":2320,"y":2975}},"crownguard",{"x":1960.3910728344792,"y":3124.149442525753},"crown-pack-11",null],
          ["enemy-96",{"x":3600,"y":495,"home":{"x":3600,"y":495}},"ashbeast",{"x":3415,"y":780},"crown-pack-12",null],
          ["enemy-97",{"x":3500,"y":430,"home":{"x":3500,"y":430}},"ashbeast",{"x":3354.1920892679364,"y":803.6421602998928},"crown-pack-12",null],
          ["enemy-98",{"x":3560,"y":340,"home":{"x":3560,"y":340}},"ashbeast",{"x":3385.507820653572,"y":717.2412244252002},"crown-pack-12",null],
          ["enemy-99",{"x":3450,"y":295,"home":{"x":3450,"y":295}},"ashbeast",{"x":3418.331648245966,"y":829.9968473280819},"crown-pack-12",null]
        ],
        add: [],
        remove: []
      },
      props: {
        edit: [
          ["forest-2-41",{"x":2140,"y":540}],
          ["forest-2-44",{"x":2135,"y":609}],
          ["aesthetic-nature-25",{"x":646,"y":2045}],
          ["aesthetic-nature-43",{"x":984,"y":310}],
          ["aesthetic-nature-90",{"x":2305,"y":3300}],
          ["aesthetic-nature-94",{"x":2535,"y":473}],
          ["world-life-habitat-7",{"x":2015,"y":3400}],
          ["world-life-habitat-8",{"x":2060,"y":3580}],
          ["world-life-habitat-20",{"x":2950,"y":3130}],
          ["world-life-habitat-21",{"x":3200,"y":3170}],
          ["stronghold-ashbeast-roost-hold-prop-0",{"x":1840,"y":3250}],
          ["stronghold-ashbeast-roost-hold-prop-1",{"x":2120,"y":3550}],
          ["stronghold-ashbeast-roost-hold-prop-4",{"x":1890,"y":3570}],
          ["stronghold-ashbeast-roost-hold-prop-5",{"x":2140,"y":3250}],
          ["stronghold-crown-field-barracks-hold-prop-0",{"x":3115,"y":1225,"bivouac":2}],
          ["stronghold-crown-field-barracks-hold-prop-1",{"x":3380,"y":1305}],
          ["stronghold-crown-field-barracks-hold-prop-2",{"x":3095,"y":1440}],
          ["stronghold-crown-field-barracks-hold-prop-3",{"x":3100,"y":1340}],
          ["stronghold-crown-field-barracks-hold-prop-4",{"x":3160,"y":1480}],
          ["stronghold-crown-field-barracks-hold-prop-5",{"x":3415,"y":1510}],
          ["stronghold-crown-field-barracks-hold-prop-6",{"x":3265,"y":1460}],
          ["stronghold-crown-field-barracks-hold-prop-7",{"x":3330,"y":890}],
          ["stronghold-crown-toll-redoubt-prop-0",{"x":3260,"y":1720,"bivouac":1}],
          ["stronghold-crown-toll-redoubt-prop-1",{"x":3400,"y":1935}],
          ["stronghold-crown-toll-redoubt-prop-2",{"x":3250,"y":1930}],
          ["stronghold-crown-toll-redoubt-prop-3",{"x":3415,"y":1725}],
          ["stronghold-crown-toll-redoubt-prop-4",{"x":3260,"y":1835}],
          ["stronghold-crown-toll-redoubt-prop-5",{"x":3410,"y":2130}],
          ["crown-layout-citadel-command-6",{"x":2350,"y":655}],
          ["crown-layout-citadel-command-7",{"x":2575,"y":685}],
          ["crown-layout-cindermaw-domain-8",{"x":2845,"y":1760}],
          ["crown-layout-cindermaw-domain-9",{"x":2530,"y":1860}],
          ["crown-layout-cindermaw-domain-10",{"x":2858,"y":1850}],
          ["crown-layout-fortress-logistics-12",{"x":2880,"y":2800}],
          ["crown-layout-fortress-logistics-13",{"x":3000,"y":2660}],
          ["crown-layout-fortress-approach-15",{"x":3130,"y":2780,"works":{"gate":true,"flip":false,"piers":true,"half":67}}],
          ["crown-layout-route-levy-road-19",{"x":239.6779093500949,"y":1517.7293660648124}],
          ["crown-layout-route-military-gate-22",{"x":3510,"y":1140}],
          ["crown-layout-route-military-gate-24",{"x":3480,"y":830}],
          ["crown-layout-route-fortress-service-30",{"x":3500,"y":2710,"bivouac":2}],
          ["regime-banner-crown-1",{"x":2310,"y":796}],
          ["recovery-heat-crown-3",{"x":3050,"y":615}],
          ["public-lantern-crown-2",{"x":2702.641332335869,"y":1081.7368459602924}],
          ["public-lantern-crown-4",{"x":3340,"y":2930}],
          ["settlement-minor-0",{"x":735,"y":1910}],
          ["settlement-minor-3",{"x":1005,"y":3000}],
          ["aesthetic-town-1",{"x":980.4966265108881,"y":1086.4381829059191}],
          ["aesthetic-town-5",{"x":182.8294880667081,"y":849.8997994641621}],
          ["aesthetic-hamlet-8",{"x":640,"y":1930}],
          ["world-life-civilian-2",{"x":181.12806458663928,"y":1530.0212163307388}],
          ["crown-layout-route-frontier-return-16",{"x":793.8542551654555,"y":119.72790018768288}],
          ["public-lantern-crown-0",{"x":728,"y":680}],
          ["public-lantern-crown-1",{"x":825.0834650167363,"y":1951.9373417848303}],
          ["crown-civic-forecourt-1",{"x":728,"y":505}],
          ["crown-industrial-freight-east-receiving",{"x":3140,"y":850}],
          ["crown-industrial-freight-east-cooling",{"x":3220,"y":680}],
          ["crown-industrial-freight-south-receiving",{"x":2430,"y":2220}],
          ["crown-industrial-freight-crystal-dispatch",{"x":1130,"y":2820}],
          ["forest-1-10",{"x":1780,"y":1440}],
          ["forest-1-23",{"x":1780,"y":1350}],
          ["aesthetic-nature-78",{"x":1820,"y":1445}],
          ["east-service-water-tower",{"x":2890,"y":2670}],
          ["cool-west-bank-heat-exchanger",{"x":1060,"y":895}],
          ["owner-occupied-light-ashbeast-roost-hold",{"x":1850,"y":3425}],
          ["owner-occupied-light-crown-toll-redoubt",{"x":3310,"y":1900}],
          ["settlement-major-8",{"x":116.66666666666666,"y":125,"works":{"length":78.33333333333333,"h":17,"d":11,"flip":false},"belt":"settlement-major-8"}],
          ["settlement-minor-5",{"x":609.625,"y":1850,"works":{"length":70.25,"h":17,"d":11,"flip":false},"belt":"settlement-minor-5"}],
          ["crown-layout-citadel-command-5",{"x":2286.6666666666665,"y":545,"works":{"length":74.33333333333333,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"}],
          ["stronghold-crown-field-barracks-hold-wall-4",{"x":3055.25,"y":1125,"axis":-1,"len":62,"works":{"length":61.5,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"}],
          ["stronghold-crown-field-barracks-hold-wall-5",{"x":3115.75,"y":1125,"axis":-1,"len":62,"works":{"length":61.5,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"}],
          ["stronghold-crown-field-barracks-hold-wall-6",{"x":3306.6666666666665,"y":1125,"axis":1,"len":62,"works":{"length":66.33333333333333,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"}],
          ["stronghold-crown-toll-redoubt-wall-0",{"x":3218.75,"y":1650,"axis":-1,"len":62,"works":{"length":78.5,"h":29,"d":11,"flip":false},"belt":"stronghold-crown-toll-redoubt-wall-"}],
          ["stronghold-crown-toll-redoubt-wall-1",{"x":3296.25,"y":1650,"axis":1,"len":62,"works":{"length":78.5,"h":29,"d":11,"flip":false},"belt":"stronghold-crown-toll-redoubt-wall-"}],
          ["stronghold-crown-toll-redoubt-wall-2",{"x":3373.75,"y":1650,"axis":1,"len":62,"works":{"length":78.5,"h":29,"d":11,"flip":false},"belt":"stronghold-crown-toll-redoubt-wall-"}],
          ["stronghold-crown-toll-redoubt-wall-5",{"x":3451.25,"y":1650,"axis":-1,"len":62,"works":{"length":78.5,"h":29,"d":11,"flip":false},"belt":"stronghold-crown-toll-redoubt-wall-"}],
          ["stronghold-crown-toll-redoubt-wall-6",{"x":3218.75,"y":2000,"axis":1,"len":62,"works":{"length":78.5,"h":29,"d":11,"flip":false},"belt":"stronghold-crown-toll-redoubt-wall-"}],
          ["stronghold-crown-toll-redoubt-wall-7",{"x":3296.25,"y":2000,"axis":1,"len":62,"works":{"length":78.5,"h":29,"d":11,"flip":false},"belt":"stronghold-crown-toll-redoubt-wall-"}],
          ["stronghold-crown-toll-redoubt-wall-8",{"x":3373.75,"y":2000,"axis":1,"len":62,"works":{"length":78.5,"h":29,"d":11,"flip":false},"belt":"stronghold-crown-toll-redoubt-wall-"}],
          ["stronghold-crown-toll-redoubt-wall-9",{"x":3451.25,"y":2000,"axis":-1,"len":62,"works":{"length":78.5,"h":29,"d":11,"flip":false},"belt":"stronghold-crown-toll-redoubt-wall-"}],
          ["crown-layout-fortress-approach-14",{"x":2850,"y":2580,"works":{"length":81,"h":34,"d":11,"flip":false},"belt":"crown-layout-fortress-approach-14"}],
          ["stronghold-ashbeast-roost-hold-wall-1",{"x":1737.142857142857,"y":3170,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"}],
          ["stronghold-ashbeast-roost-hold-wall-3",{"x":1811.4285714285716,"y":3170,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"}],
          ["stronghold-ashbeast-roost-hold-wall-4",{"x":1885.7142857142858,"y":3170,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"}],
          ["stronghold-ashbeast-roost-hold-wall-7",{"x":1960,"y":3170,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"}],
          ["stronghold-ashbeast-roost-hold-wall-8",{"x":2034.2857142857142,"y":3170,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"}]
        ],
        add: [
          {"id":"settlement-major-8repair-0","r":24,"structure":"stonewall","x":194,"y":125,"works":{"length":78.33333333333333,"h":17,"d":11,"flip":false},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-1","r":24,"structure":"stonewall","x":271.3333333333333,"y":125,"works":{"length":78.33333333333333,"h":17,"d":11,"flip":false},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-2","r":24,"structure":"stonewall","x":109.25,"y":314,"works":{"length":63.5,"h":17,"d":11,"flip":false},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-3","r":24,"structure":"stonewall","x":277.75,"y":314,"works":{"length":65.5,"h":17,"d":11,"flip":false},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-4","r":24,"structure":"stonewall","x":78,"y":156.5,"works":{"length":64,"h":17,"d":11,"flip":true},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-5","r":24,"structure":"stonewall","x":78,"y":219.5,"works":{"length":64,"h":17,"d":11,"flip":true},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-6","r":24,"structure":"stonewall","x":78,"y":282.5,"works":{"length":64,"h":17,"d":11,"flip":true},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-7","r":24,"structure":"stonewall","x":310,"y":156.5,"works":{"length":64,"h":17,"d":11,"flip":true},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-8","r":24,"structure":"stonewall","x":310,"y":219.5,"works":{"length":64,"h":17,"d":11,"flip":true},"belt":"settlement-major-8"},
          {"id":"settlement-major-8repair-9","r":24,"structure":"stonewall","x":310,"y":282.5,"works":{"length":64,"h":17,"d":11,"flip":true},"belt":"settlement-major-8"},
          {"id":"settlement-minor-5repair-10","r":24,"structure":"stonewall","x":678.875,"y":1850,"works":{"length":70.25,"h":17,"d":11,"flip":false},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-11","r":24,"structure":"stonewall","x":748.125,"y":1850,"works":{"length":70.25,"h":17,"d":11,"flip":false},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-12","r":24,"structure":"stonewall","x":817.375,"y":1850,"works":{"length":70.25,"h":17,"d":11,"flip":false},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-13","r":24,"structure":"stonewall","x":609.625,"y":2200,"works":{"length":70.25,"h":17,"d":11,"flip":false},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-14","r":24,"structure":"stonewall","x":678.875,"y":2200,"works":{"length":70.25,"h":17,"d":11,"flip":false},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-15","r":24,"structure":"stonewall","x":748.125,"y":2200,"works":{"length":70.25,"h":17,"d":11,"flip":false},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-16","r":24,"structure":"stonewall","x":817.375,"y":2200,"works":{"length":70.25,"h":17,"d":11,"flip":false},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-17","r":24,"structure":"stonewall","x":575,"y":1885,"works":{"length":71,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-18","r":24,"structure":"stonewall","x":575,"y":1955,"works":{"length":71,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-19","r":24,"structure":"stonewall","x":575,"y":2025,"works":{"length":71,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-20","r":24,"structure":"stonewall","x":575,"y":2095,"works":{"length":71,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-21","r":24,"structure":"stonewall","x":575,"y":2165,"works":{"length":71,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-22","r":24,"structure":"stonewall","x":852,"y":1880.625,"works":{"length":62.25,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-23","r":24,"structure":"stonewall","x":852,"y":1941.875,"works":{"length":62.25,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-24","r":24,"structure":"stonewall","x":852,"y":2115.625,"works":{"length":57.25,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"settlement-minor-5repair-25","r":24,"structure":"stonewall","x":852,"y":2171.875,"works":{"length":57.25,"h":17,"d":11,"flip":true},"belt":"settlement-minor-5"},
          {"id":"crown-layout-citadel-command-5repair-26","r":24,"structure":"stonewall","x":2360,"y":545,"works":{"length":74.33333333333333,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-27","r":24,"structure":"stonewall","x":2433.3333333333335,"y":545,"works":{"length":74.33333333333333,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-28","r":24,"structure":"stonewall","x":2506.6666666666665,"y":545,"works":{"length":74.33333333333333,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-29","r":24,"structure":"stonewall","x":2580,"y":545,"works":{"length":74.33333333333333,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-30","r":24,"structure":"stonewall","x":2653.3333333333335,"y":545,"works":{"length":74.33333333333333,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-31","r":24,"structure":"stonewall","x":2284.125,"y":890,"works":{"length":69.25,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-32","r":24,"structure":"stonewall","x":2352.375,"y":890,"works":{"length":69.25,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-33","r":24,"structure":"stonewall","x":2542.9166666666665,"y":890,"works":{"length":59.833333333333336,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-34","r":24,"structure":"stonewall","x":2601.75,"y":890,"works":{"length":59.833333333333336,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-35","r":24,"structure":"stonewall","x":2660.5833333333335,"y":890,"works":{"length":59.833333333333336,"h":31,"d":11,"flip":false},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-36","r":0,"structure":"stonewall","x":2450,"y":890,"works":{"gate":true,"flip":true,"piers":true,"half":63.5},"belt":"crown-layout-citadel-command-5","decorative":true},
          {"id":"crown-layout-citadel-command-5repair-37","r":24,"structure":"stonewall","x":2250,"y":579.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-38","r":24,"structure":"stonewall","x":2250,"y":648.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-39","r":24,"structure":"stonewall","x":2250,"y":717.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-40","r":24,"structure":"stonewall","x":2250,"y":786.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-41","r":24,"structure":"stonewall","x":2250,"y":855.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-42","r":24,"structure":"stonewall","x":2690,"y":579.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-43","r":24,"structure":"stonewall","x":2690,"y":648.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-44","r":24,"structure":"stonewall","x":2690,"y":717.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-45","r":24,"structure":"stonewall","x":2690,"y":786.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-46","r":24,"structure":"stonewall","x":2690,"y":855.5,"works":{"length":70,"h":31,"d":11,"flip":true},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-47","r":24,"structure":"stonewall","x":2250,"y":545,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-48","r":24,"structure":"stonewall","x":2250,"y":890,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-49","r":24,"structure":"stonewall","x":2690,"y":545,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"crown-layout-citadel-command-5"},
          {"id":"crown-layout-citadel-command-5repair-50","r":24,"structure":"stonewall","x":2690,"y":890,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"crown-layout-citadel-command-5"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-51","r":24,"structure":"stonewall","x":3372,"y":1125,"works":{"length":66.33333333333333,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-52","r":24,"structure":"stonewall","x":3437.3333333333335,"y":1125,"works":{"length":66.33333333333333,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-53","r":0,"structure":"stonewall","x":3210,"y":1125,"works":{"gate":true,"flip":true,"piers":true,"half":64},"belt":"stronghold-crown-field-barracks-hold-wall-","decorative":true},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-54","r":24,"structure":"stonewall","x":3062.0833333333335,"y":1575,"works":{"length":75.16666666666667,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-55","r":24,"structure":"stonewall","x":3136.25,"y":1575,"works":{"length":75.16666666666667,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-56","r":24,"structure":"stonewall","x":3210.4166666666665,"y":1575,"works":{"length":75.16666666666667,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-57","r":24,"structure":"stonewall","x":3284.5833333333335,"y":1575,"works":{"length":75.16666666666667,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-58","r":24,"structure":"stonewall","x":3358.75,"y":1575,"works":{"length":75.16666666666667,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-59","r":24,"structure":"stonewall","x":3432.9166666666665,"y":1575,"works":{"length":75.16666666666667,"h":33,"d":11,"flip":false},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-60","r":24,"structure":"stonewall","x":3025,"y":1162.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-61","r":24,"structure":"stonewall","x":3025,"y":1237.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-62","r":24,"structure":"stonewall","x":3025,"y":1312.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-63","r":24,"structure":"stonewall","x":3025,"y":1387.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-64","r":24,"structure":"stonewall","x":3025,"y":1462.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-65","r":24,"structure":"stonewall","x":3025,"y":1537.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-66","r":24,"structure":"stonewall","x":3470,"y":1162.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-67","r":24,"structure":"stonewall","x":3470,"y":1237.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-68","r":24,"structure":"stonewall","x":3470,"y":1312.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-69","r":24,"structure":"stonewall","x":3470,"y":1387.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-70","r":24,"structure":"stonewall","x":3470,"y":1462.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-71","r":24,"structure":"stonewall","x":3470,"y":1537.5,"works":{"length":76,"h":33,"d":11,"flip":true},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-72","r":24,"structure":"stonewall","x":3025,"y":1125,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-73","r":24,"structure":"stonewall","x":3025,"y":1575,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-74","r":24,"structure":"stonewall","x":3470,"y":1125,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-field-barracks-hold-wall-repair-75","r":24,"structure":"stonewall","x":3470,"y":1575,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-crown-field-barracks-hold-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-76","r":24,"structure":"stonewall","x":3180,"y":1685,"works":{"length":71,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-77","r":24,"structure":"stonewall","x":3180,"y":1755,"works":{"length":71,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-78","r":24,"structure":"stonewall","x":3180,"y":1825,"works":{"length":71,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-79","r":24,"structure":"stonewall","x":3180,"y":1895,"works":{"length":71,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-80","r":24,"structure":"stonewall","x":3180,"y":1965,"works":{"length":71,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-81","r":24,"structure":"stonewall","x":3490,"y":1677.625,"works":{"length":56.25,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-82","r":24,"structure":"stonewall","x":3490,"y":1732.875,"works":{"length":56.25,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-83","r":24,"structure":"stonewall","x":3490,"y":1917.125,"works":{"length":56.25,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-84","r":24,"structure":"stonewall","x":3490,"y":1972.375,"works":{"length":56.25,"h":29,"d":11,"flip":true},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-85","r":0,"structure":"stonewall","x":3490,"y":1825,"works":{"gate":true,"flip":false,"piers":true,"half":64.5},"belt":"stronghold-crown-toll-redoubt-wall-","decorative":true},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-86","r":24,"structure":"stonewall","x":3180,"y":1650,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-87","r":24,"structure":"stonewall","x":3180,"y":2000,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-88","r":24,"structure":"stonewall","x":3490,"y":1650,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"stronghold-crown-toll-redoubt-wall-repair-89","r":24,"structure":"stonewall","x":3490,"y":2000,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-crown-toll-redoubt-wall-"},
          {"id":"crown-layout-fortress-approach-14repair-90","r":24,"structure":"stonewall","x":2930,"y":2580,"works":{"length":81,"h":34,"d":11,"flip":false},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-91","r":24,"structure":"stonewall","x":3010,"y":2580,"works":{"length":81,"h":34,"d":11,"flip":false},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-92","r":24,"structure":"stonewall","x":3090,"y":2580,"works":{"length":81,"h":34,"d":11,"flip":false},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-93","r":24,"structure":"stonewall","x":2850,"y":2920,"works":{"length":81,"h":34,"d":11,"flip":false},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-94","r":24,"structure":"stonewall","x":2930,"y":2920,"works":{"length":81,"h":34,"d":11,"flip":false},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-95","r":24,"structure":"stonewall","x":3010,"y":2920,"works":{"length":81,"h":34,"d":11,"flip":false},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-96","r":24,"structure":"stonewall","x":3090,"y":2920,"works":{"length":81,"h":34,"d":11,"flip":false},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-97","r":24,"structure":"stonewall","x":2810,"y":2614,"works":{"length":69,"h":34,"d":11,"flip":true},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-98","r":24,"structure":"stonewall","x":2810,"y":2682,"works":{"length":69,"h":34,"d":11,"flip":true},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-99","r":24,"structure":"stonewall","x":2810,"y":2750,"works":{"length":69,"h":34,"d":11,"flip":true},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-100","r":24,"structure":"stonewall","x":2810,"y":2818,"works":{"length":69,"h":34,"d":11,"flip":true},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-101","r":24,"structure":"stonewall","x":2810,"y":2886,"works":{"length":69,"h":34,"d":11,"flip":true},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-102","r":24,"structure":"stonewall","x":3130,"y":2613.25,"works":{"length":67.5,"h":34,"d":11,"flip":true},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-103","r":24,"structure":"stonewall","x":3130,"y":2679.75,"works":{"length":67.5,"h":34,"d":11,"flip":true},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-104","r":24,"structure":"stonewall","x":3130,"y":2883.5,"works":{"length":74,"h":34,"d":11,"flip":true},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-105","r":24,"structure":"stonewall","x":2810,"y":2580,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-106","r":24,"structure":"stonewall","x":2810,"y":2920,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-107","r":24,"structure":"stonewall","x":3130,"y":2580,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"crown-layout-fortress-approach-14"},
          {"id":"crown-layout-fortress-approach-14repair-108","r":24,"structure":"stonewall","x":3130,"y":2920,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"crown-layout-fortress-approach-14"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-109","r":24,"structure":"stonewall","x":2108.5714285714284,"y":3170,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-110","r":24,"structure":"stonewall","x":2182.857142857143,"y":3170,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-111","r":24,"structure":"stonewall","x":1737.142857142857,"y":3640,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-112","r":24,"structure":"stonewall","x":1811.4285714285716,"y":3640,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-113","r":24,"structure":"stonewall","x":1885.7142857142858,"y":3640,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-114","r":24,"structure":"stonewall","x":1960,"y":3640,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-115","r":24,"structure":"stonewall","x":2034.2857142857142,"y":3640,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-116","r":24,"structure":"stonewall","x":2108.5714285714284,"y":3640,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-117","r":24,"structure":"stonewall","x":2182.857142857143,"y":3640,"works":{"length":75.28571428571429,"h":25,"d":11,"flip":false},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-118","r":24,"structure":"stonewall","x":1700,"y":3196.8333333333335,"works":{"length":54.666666666666664,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-119","r":24,"structure":"stonewall","x":1700,"y":3250.5,"works":{"length":54.666666666666664,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-120","r":24,"structure":"stonewall","x":1700,"y":3304.1666666666665,"works":{"length":54.666666666666664,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-121","r":24,"structure":"stonewall","x":1700,"y":3480.8333333333335,"works":{"length":64.66666666666666,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-122","r":24,"structure":"stonewall","x":1700,"y":3544.5,"works":{"length":64.66666666666666,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-123","r":24,"structure":"stonewall","x":1700,"y":3608.1666666666665,"works":{"length":64.66666666666666,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-124","r":0,"structure":"stonewall","x":1700,"y":3390,"works":{"gate":true,"flip":false,"piers":true,"half":59},"belt":"stronghold-ashbeast-roost-hold-wall-","decorative":true},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-125","r":24,"structure":"stonewall","x":2220,"y":3209.1666666666665,"works":{"length":79.33333333333333,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-126","r":24,"structure":"stonewall","x":2220,"y":3287.5,"works":{"length":79.33333333333333,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-127","r":24,"structure":"stonewall","x":2220,"y":3365.8333333333335,"works":{"length":79.33333333333333,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-128","r":24,"structure":"stonewall","x":2220,"y":3444.1666666666665,"works":{"length":79.33333333333333,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-129","r":24,"structure":"stonewall","x":2220,"y":3522.5,"works":{"length":79.33333333333333,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-130","r":24,"structure":"stonewall","x":2220,"y":3600.8333333333335,"works":{"length":79.33333333333333,"h":25,"d":11,"flip":true},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-131","r":24,"structure":"stonewall","x":1700,"y":3170,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-132","r":24,"structure":"stonewall","x":1700,"y":3640,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-133","r":24,"structure":"stonewall","x":2220,"y":3170,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-ashbeast-roost-hold-wall-"},
          {"id":"stronghold-ashbeast-roost-hold-wall-repair-134","r":24,"structure":"stonewall","x":2220,"y":3640,"works":{"tower":true,"roof":true,"scale":0.8},"belt":"stronghold-ashbeast-roost-hold-wall-"}
        ],
        remove: []
      },
      npcs: {
        edit: [
          ["board",{"x":485,"y":669}],
          ["fortress-gate",{"x":3050,"y":3080}],
          ["crown-barracks",{"x":3350,"y":1390}]
        ],
        add: [],
        remove: []
      },
      roads: [
        [0,[{"x":2175,"y":975},{"x":2775,"y":975},{"x":2925,"y":1025},{"x":3090,"y":1025},{"x":3575,"y":1025}]],
        [1,[{"x":3575,"y":1025},{"x":3575,"y":1600},{"x":3575,"y":2475}]],
        [2,[{"x":3575,"y":2475},{"x":3225,"y":2475},{"x":3225,"y":2875}]],
        [3,[{"x":3225,"y":2875},{"x":3225,"y":2990},{"x":3180,"y":3050},{"x":3130,"y":3080}]],
        [4,[{"x":1625,"y":2700},{"x":1705,"y":2700}]],
        [6,[{"x":180,"y":780},{"x":840,"y":780},{"x":1040,"y":801},{"x":1130,"y":780}]],
        [18,[{"x":2775,"y":975},{"x":2775,"y":2075},{"x":2775,"y":2075}]],
        [19,[{"x":2544,"y":2094},{"x":2775,"y":2075},{"x":3175,"y":2075},{"x":3175,"y":2475},{"x":3225,"y":2475}]],
        [20,[{"x":3225,"y":2780},{"x":3015,"y":2780}]],
        [21,[{"x":3210,"y":1025},{"x":3210,"y":1210}]],
        [22,[{"x":3575,"y":1825},{"x":3390,"y":1825}]],
        [23,[{"x":2450,"y":975},{"x":2450,"y":820}]],
        [24,[{"x":1625,"y":3390},{"x":1790,"y":3390}]]
      ],
      perimeters: [
        {"id":"crown-layout-citadel-command-5","x":2250,"y":545,"X":2690,"Y":890},
        {"id":"stronghold-crown-field-barracks-hold-wall-","x":3025,"y":1125,"X":3470,"Y":1575},
        {"id":"stronghold-crown-toll-redoubt-wall-","x":3180,"y":1650,"X":3490,"Y":2000},
        {"id":"crown-layout-fortress-approach-14","x":2810,"y":2580,"X":3130,"Y":2920},
        {"id":"stronghold-ashbeast-roost-hold-wall-","x":1700,"y":3170,"X":2220,"Y":3640}
      ]
    }
  };
  // Apply after seeded scenery, including saves with the previous regional works.
  // Leave the shoreline wildlife and fishing props where they were generated.
  const pondScenery = {
    'aesthetic-nature-43': ['reeds', 1400, 983],
    'settlement-minor-5': ['march-boardwalk', 1290, 920],
    'regional-handoff-7': ['tool-rack', 1335, 880],
    'lantern-coast-109': ['regrowth-willow', 1190, 586],
    'lantern-coast-107': ['wet-grass', 1478, 795],
  };
  // Apply after seeding the residents and their lighting. Stable prop IDs
  // let existing rooms keep kills, trap state, loot and codex progress.
  function finishWatchhouse(z, game) {
    if (z.id !== 'side-march-watchhouse' || z.watchhouseInteriorVersion === 1) return;
    const posts = [[470,185], [470,425], [470,1010], [1000,185],
      [1000,425], [1000,1010], [70,425]];
    const retired = new Set(['wallow', 'water', 'sleep-roll']);
    z.props = z.props.filter(p => !(p.id?.startsWith('side-decor-') && retired.has(p.structure)));
    for (const p of z.props) {
      if (p.structure === 'pillar' && p.id?.startsWith('side-wall-')) {
        const at = posts[Number(p.id.slice('side-wall-'.length))];
        if (at) [p.x, p.y] = at;
      }
      if (p.id === 'side-decor-9' && p.structure === 'bone-pile')
        Object.assign(p, { x: 90, y: 389 });
    }
    const exit = z.npcs.find(n => n.kind === 'exit');
    if (exit) Object.assign(exit, { x: 64, y: 150, watchExit: true });
    z.watchhouseInteriorVersion = 1;
    // Recover only positions covered by relocated collision circles.
    const moved = [...z.enemies, ...z.enemies.map(e => e.home),
      ...(game.s.loot || []).filter(e => e.zone === z.id)];
    if (game.s.zone === z.id) moved.push(game.hero, ...game.s.party);
    for (const unit of moved) {
      if (unit && posts.some(([x,y]) => Math.hypot(unit.x-x, unit.y-y) < 43))
        Object.assign(unit, game.safe(unit.x, unit.y, z.id));
    }
  }
  // Move only the two decorative posts whose feet still straddle paving at 75%.
  // Visited v4 regions skip the original outdoor pass, so finish them here too.
  function finishFrontierPosts(z) {
    if (z.id !== 'frontier' || z.regionalWorks !== 1) return z;
    for (const p of z.props) {
      if (p.structure !== 'watchpost' || !p.decorative || p.r) continue;
      if (p.id === 'frontier-layout-route-inspection-spur-55') p.x = 2700;
      if (p.id === 'frontier-layout-roadworks-yard-22') Object.assign(p, { x: 1310, y: 580 });
    }
    z.regionalWorks = 2;
    return z;
  }
  const tributeTargets = {
    march: { 'causeway-toll': [1900, 1550], 'lantern-cache': [1745, 2580] },
    frontier: { 'convoy-tribute': [1880, 2140], 'ravine-toll': [1770, 500], 'forest-levy': [1280, 2240] },
    crown: { 'barracks-payroll': [3180, 1370], 'southern-levy': [1490, 2440] },
  };
  // These four Crown sites are open. The separate fortress-gate quest
  // landmark, combat districts and all resident identities stay in place.
  function openCrownSites(z, game) {
    if (z.id !== 'crown' || !z.regionalWorks || z.regionalWorks >= 3 || game.sceneryReferenceRevision < 3) return;
    z.props = z.props.filter(p =>
      p.belt !== 'settlement-major-8' &&
      p.belt !== 'settlement-minor-5' &&
      p.belt !== 'stronghold-ashbeast-roost-hold-wall-' &&
      p.belt !== 'crown-layout-fortress-approach-14' &&
      p.id !== 'crown-layout-fortress-approach-15'
    );
    // Only remove the old checkpoint spur. Keep the through road and
    // the final approach to the actual fortress quest landmark.
    z.roads = z.roads.filter(path => !(path.length === 2 &&
      path[0].x === 3225 && path[0].y === 2780 &&
      path[1].x === 3015 && path[1].y === 2780));
    z.regionalWorks = 3;
  }
  // Exterior posts are independent of room clearance. Keep the existing pack
  // ID (including any individual return clocks) and the guardian reward class.
  const exteriorPosts = {
    march: [
      ['field-mire-guard-pair-0', 'entrance', [[359,2491],[302,2548]]],
      ['field-mire-guard-pair-1', 'supply-entrance', [[2589,661],[2471,627]]],
      ['march-pack-9', 'supply-entrance', [[2871,379],[2837,261],[2928,322]]],
    ],
    highlands: [
      ['field-ridge-guard-pair-1', 'entrance', [[3102,3085],[3223,3098]]],
      ['highlands-pack-6', 'supply-entrance', [[1985,407],[1911,437],[1890,330],[1985,253]]],
    ],
    frontier: [
      ['field-warlord-guard-pair-3', null, [[1385,1027],[1341,1091]]],
      ['frontier-pack-13', 'entrance', [[2672,3033],[2593,2915],[2619,3086],[2523,2943]]],
    ],
    crown: [
      ['field-cindermaw-guard-pair-1', 'entrance', [[2400,820],[2507,841]]],
      ['field-cindermaw-guard-pair-2', 'entrance', [[1993,932],[2142,842]]],
      ['field-cindermaw-guard-pair-3', 'entrance', [[2840,1100],[2807,932]]],
    ],
  };
  // Keep old v5 scenery references reproducible. Move complete formations once,
  // preserving active fights and each soldier's independent return clock.
  function arrangeEmberwatch(z, game) {
    const convoy = z.npcs.find(n => n.id === 'convoy');
    const stations = [
      ['frontier-pack-2', [[1680,840],[1740,870],[1810,930],[1750,1000]]],
      ['frontier-pack-4', [[1870,1370],[1940,1390],[1960,1460],[1880,1490]]],
      ['frontier-pack-7', [[1710,1740],[1810,1780]]],
      ['field-warlord-guard-pair-3', [[1590,1060],[1640,1130]]],
    ];
    const free = (x,y) => !game.blocked(x,y,z.id,24) &&
      !z.buildings.some(b => Math.hypot(x-b.x,y-b.y)<(b.r||32)+30);
    const plots = {
      'aesthetic-town-115':[145,810],
      'frontier-layout-roadworks-yard-21':[230,1150],
      'frontier-layout-emberwatch-livelihood-6':[560,1340],
      'frontier-layout-roadworks-yard-23':[969,738],
      'aesthetic-hamlet-8':[150,282],
      'frontier-poppy-2':[112,630],
      'aesthetic-nature-45':[950,290],
      'aesthetic-nature-44':[1110,258],
      'world-life-civilian-2':[287,938],
      'aesthetic-town-1':[990,840],
      'aesthetic-town-5':[923,716],
      'aesthetic-town-6':[933,1110],
      'aesthetic-town-4':[750,940],
      'world-life-civilian-0':[762,700],
      'world-life-civilian-1':[588,810],
    };
    for(const p of z.props){
      const xy=plots[p.id];
      if(xy && !p.r && free(...xy)) [p.x,p.y]=xy;
    }
    for(const [pack,points] of stations){
      const group=z.enemies.filter(e=>e.pack===pack && e.type==='mob' && e.form==='normal' &&
        !e.summon && e.home).sort((a,b)=>game.idOrder(a,b));
      if(group.length!==points.length || !points.every(pt=>free(...pt)))continue;
      if(pack==='frontier-pack-2'){
        if(!convoy || !free(1710,930))continue;
        Object.assign(convoy,{x:1710,y:930});
        const cart=z.props.find(p=>p.id==='frontier-layout-roadworks-yard-17');
        if(cart && !cart.r)Object.assign(cart,{x:1660,y:960});
      }
      group.forEach((e,i)=>{
        const idle=e.hp>0 && !e.neutral && !e.surrendered && !e.aggro && !e.returning &&
          !e.motion && !e.telegraph && Math.hypot(e.x-e.home.x,e.y-e.home.y)<1;
        const [x,y]=points[i];
        e.home={x,y};
        if(idle){
          Object.assign(e,e.home);
          delete e.path;
          delete e.idleWanderTarget;
        }
      });
    }
    const bend=z.roads.find(r=>r[0]?.x===1170 && r[0].y===350 && r.at(-1).y===1625);
    if(bend)bend.splice(1,bend.length-2,{x:1170,y:1270},{x:1050,y:1390},{x:1050,y:1625});
    for(const path of z.footpaths || []){
      const start=path[0];
      if(start?.x===1170 && start.y===350 && path.at(-1).x===1200)start.x=1200;
    }
    const north=z.roads.find(r=>r[0]?.x===155 && r[0].y===350 && r.at(-1).x===1170);
    if(north)north.push({x:1200,y:350});
    z.regionalWorks=6;
  }
  function arrangeFrontierRoost(z,game) {
    const fort='raider-drill-redoubt', prefix='stronghold-'+fort+'-wall-';
    const ring=z.props.filter(p=>p.id.startsWith(prefix));
    const occupied=[...z.buildings,...z.enemies.filter(e=>e.hp>0)];
    if(game.s.zone===z.id)occupied.push(game.hero,...game.s.party);
    // The two gate towers stay on the approach. Move the entire eastern
    // return together or keep the original enclosure if a save occupies it.
    const east=ring.filter(p=>p.x===3200);
    const posts=[[3200,800],[3250,800],[3200,1100],[3250,1100]];
    const targets=[...posts,...east.map(p=>[3300,p.y])];
    if(ring.length===22 && east.length===7 &&
       targets.every(([x,y])=>!occupied.some(u=>Math.hypot(u.x-x,u.y-y)<(u.r||24)+30))){
      for(const p of east)p.x=3300;
      posts.forEach(([x,y],i)=>z.props.push({id:prefix+(22+i),x,y,r:26,
        structure:'stockade',stronghold:fort,strongholdDefenseStyle:'fort',fortCorner:false}));
    }

    // The old forest fringe grew through the two adjacent stone corners.
    // Retire only those stems and the spare detached road barriers.
    const retired=new Set(['frontier-layout-route-north-ravine-works-54',
      'frontier-layout-inspection-yard-30','recovery-heat-frontier-41',
      'world-life-habitat-14','world-life-habitat-15','world-life-habitat-17',
      'aesthetic-nature-87','aesthetic-nature-98','recovery-heat-frontier-48']);
    z.props=z.props.filter(p=>!retired.has(p.id) &&
      !(p.id.startsWith('forest-1-') && p.x>2030 && p.x<2280 && p.y>1720 && p.y<1950));
    const plots={
      'world-life-habitat-13':[2460,390,'roost'],
      'regime-banner-frontier-4':[2980,180,'royal-flight-standard'],
      'frontier-layout-route-inspection-spur-55':[2450,990],
      'frontier-layout-route-inspection-spur-56':[3060,1520],
      'frontier-layout-inspection-yard-31':[3190,1510],
      'frontier-layout-inspection-yard-27':[3270,1650],
      'frontier-layout-inspection-yard-29':[3110,1720],
      'recovery-heat-frontier-39':[2240,1080],
      'recovery-heat-frontier-42':[2350,245],
      'recovery-heat-frontier-43':[3290,1820],
      'stronghold-raider-drill-redoubt-prop-0':[2930,1180,'stacked-lumber'],
      'stronghold-raider-drill-redoubt-prop-1':[3180,1180,'repair-brace'],
      'stronghold-raider-drill-redoubt-prop-2':[3190,870],
      'stronghold-raider-drill-redoubt-prop-3':[2985,1010],
      'stronghold-raider-drill-redoubt-prop-4':[3200,1015],
      'world-life-field-18':[2320,1430],
      'world-life-field-20':[2480,1730],
      'world-life-field-22':[2760,1410],
      'frontier-poppy-16':[2770,1190],
      'aesthetic-nature-93':[2540,120],
      'aesthetic-nature-94':[2360,560],
    };
    for(const p of z.props){
      const plot=plots[p.id];
      if(!plot || p.r)continue;
      [p.x,p.y]=plot;
      if(plot[2])p.structure=plot[2];
    }
    // Use existing flight equipment at the transport stop, with an open
    // landing lane. These are scenery only, never a second transport NPC.
    for(const [structure,x,y] of [
      ['egg-cradle',2630,470],['warm-brazier',2540,535],
      ['flight-harness-station',2850,410],['supply-stack',2790,285],
      ['royal-launch-platform',2840,160],['stacked-lumber',2680,125],
    ]){
      const id='frontier-landing-'+structure;
      if(!z.props.some(p=>p.id===id))z.props.push({id,x,y,r:0,structure,decorative:true});
    }
    // Step the sentry back from the arch without changing the rescue or gate.
    const sentry=z.enemies.find(e=>e.pack==='field-warlord-guard-pair-0' &&
      e.home?.x===2290 && e.home.y===1520);
    if(sentry && !game.blocked(2360,1560,z.id,24) &&
        !z.buildings.some(b=>Math.hypot(b.x-2360,b.y-1560)<(b.r||32)+28)){
      const idle=sentry.hp>0 && !sentry.neutral && !sentry.aggro && !sentry.returning &&
        !sentry.motion && !sentry.telegraph && Math.hypot(sentry.x-2290,sentry.y-1520)<1;
      sentry.home={x:2360,y:1560};
      if(idle){
        Object.assign(sentry,sentry.home);
        delete sentry.path;
        delete sentry.idleWanderTarget;
      }
    }
    z.regionalWorks=7;
  }
  function clearFrontierCrossroads(z) {
    // Move the rebuilding tools to the actual Burned Hamlet. Keep poppies
    // and all interactive sites, including the shrine and the night hold.
    const plots = {
      'frontier-layout-burned-hamlet-recovery-8':[235,2820],
      'frontier-layout-burned-hamlet-recovery-11':[245,2980],
      'frontier-layout-burned-hamlet-recovery-12':[325,2100],
      'frontier-layout-burned-hamlet-recovery-14':[580,2550],
      'frontier-layout-burned-hamlet-recovery-15':[290,2870],
      'frontier-layout-burned-hamlet-recovery-16':[340,3030],
      'frontier-layout-route-convoy-service-47':[565,3070],
      'recovery-heat-frontier-13':[170,2240],
      'recovery-heat-frontier-17':[180,3040],
      'recovery-heat-frontier-24':[285,3170],
      'recovery-heat-frontier-27':[1170,3040],
      'recovery-heat-frontier-28':[1750,3110],
      'frontier-layout-checkpoint-support-32':[2140,2740],
      'frontier-layout-checkpoint-support-33':[2180,3020],
      'frontier-layout-route-checkpoint-logistics-61':[2290,2760],
      'recovery-heat-frontier-32':[1920,3140],
      'recovery-heat-frontier-33':[2120,3180],
      'stronghold-stalker-cinder-hold-prop-3':[2000,2210],
      'stronghold-stalker-cinder-hold-prop-4':[2050,2300],
    };
    const retired = new Set([
      'frontier-layout-route-checkpoint-logistics-59','frontier-layout-burned-hamlet-recovery-13',
      'stronghold-stalker-cinder-hold-prop-1','recovery-heat-frontier-25',
      'aesthetic-nature-40','aesthetic-nature-52','aesthetic-nature-59','aesthetic-nature-91',
      'aesthetic-bank-114','aesthetic-bank-113','aesthetic-nature-55',
      'aesthetic-bank-112','aesthetic-nature-70','aesthetic-nature-78',
      'aesthetic-nature-56','aesthetic-nature-36','recovery-heat-frontier-16',
      'forest-0-40',
    ]);
    z.props=z.props.filter(p=>!retired.has(p.id));
    for(const p of z.props){
      const pos=plots[p.id];
      if(pos && !p.r)[p.x,p.y]=pos;
    }
    z.regionalWorks=8;
  }
  function uniteFrontierGarrison(z,game){
    const belt='mini-occupation-wall-', walls=[];
    const add=(x,y,works,r=26)=>walls.push({id:belt+walls.length,belt,structure:'stonewall',
      x,y,r,works,...(!r?{decorative:true}:{})});
    function course(x,y,X,Y){
      const length=Math.hypot(X-x,Y-y),count=Math.ceil(length/50);
      for(let i=0;i<count;i++){
        const t=(i+.5)/count;
        add(x+t*(X-x),y+t*(Y-y),{length:length/count+1,flip:x===X,h:38,d:11});
      }
    }
    course(1620,80,3310,80);
    course(3310,80,3310,1810);
    course(1620,80,1620,675);
    course(1620,825,1620,1810);
    course(1620,1810,2900,1810);
    course(3050,1810,3310,1810);
    for(const x of [1620,2170,2740,3310])for(const y of [80,1810])
      add(x,y,{tower:true,roof:true,scale:.91});
    for(const x of [1620,3310])for(const y of [510,1180,1540])
      add(x,y,{tower:true,roof:true,scale:.85});
    add(2975,1810,{gate:true,flip:true,piers:true,half:75},0);
    const moves={
      'field-warlord-guard-pair-3':[85,-10],'frontier-pack-7':[0,-75],
      'frontier-pack-9':[225,-220],'frontier-pack-6':[-260,-1370]
    };
    const occupied=[...z.buildings];
    if(game.s.zone===z.id)occupied.push(game.hero,...game.s.party);
    const changes=[];
    for(const e of z.enemies){
      const offset=moves[e.pack],h=e.home;
      if(!offset||!h){if(e.hp>0)occupied.push(e);continue;}
      const idle=!e.aggro&&!e.returning&&!e.motion&&!e.telegraph&&Math.hypot(e.x-h.x,e.y-h.y)<1;
      if(!idle && e.hp>0)occupied.push(e);
      const home=e.pack==='field-warlord-guard-pair-3' && h.x===1640
        ? {x:1680,y:1080} : {x:h.x+offset[0],y:h.y+offset[1]};
      changes.push([e,home,idle]);
    }
    const clear=(x,y,r)=>!occupied.some(u=>u&&Math.hypot(u.x-x,u.y-y)<r+(u.r||24));
    // Never insert masonry over a saved party, active encounter or paid camp.
    // The landing remains reachable on either layout.
    const port=z.npcs.find(p=>p.id==='outbound');
    const [x,y]=game.constructor.data.ports[3];
    Object.assign(port,{x,y});
    const cross=z.roads.find(r=>r[0]?.x===2225&&r[0].y===1590);
    const landing=z.roads.find(r=>r.at(-1)?.x===1815 && r.at(-1).y===2160);
    if(landing)landing.splice(1,1,{x,y:2160},{x,y});
    else z.roads.push([{x:1770,y:2160},{x,y:2160},{x,y}]);
    z.regionalWorks=13;
    if(!landing || !cross || walls.some(p=>p.r&&!clear(p.x,p.y,p.r))){
      z.props=z.props.filter(p=>!p.id.startsWith('stronghold-stalker-cinder-hold-prop-'));
      return;
    }
    z.perimeters=[{id:belt,x:1620,y:80,X:3310,Y:1810}];
    const retired=new Set(['aesthetic-nature-69','aesthetic-nature-77','world-life-habitat-13',
      'owner-occupied-light-stalker-cinder-hold','recovery-heat-frontier-18','aesthetic-bank-110']);
    z.props=z.props.filter(p=>!p.belt && p.structure!=='stockade' &&
      !p.id.startsWith('stronghold-stalker-cinder-hold-')&&!retired.has(p.id));
    z.props.push(...walls);
    const plots={
      'frontier-landing-flight-harness-station':[2070,2450],
      'frontier-landing-supply-stack':[1700,1990],
      'frontier-landing-egg-cradle':[2850,335],
      'frontier-landing-warm-brazier':[2780,455],
      'frontier-landing-royal-launch-platform':[3050,260],
      'regime-banner-frontier-4':[2940,185],
      'settlement-minor-3':[2110,2050],'settlement-minor-1':[1670,2490],
      'stronghold-orc-road-fort-prop-0':[1750,290],
      'stronghold-orc-road-fort-prop-6':[1700,635],
      'recovery-heat-frontier-43':[3180,1750]
    };
    for(const p of z.props){
      const pt=plots[p.id];
      if(pt&&(!p.r||clear(...pt,p.r)))[p.x,p.y]=pt;
    }
    for(const [structure,u,v] of [
      ['royal-flight-standard',2140,1140],['command-tent',2230,560],
      ['command-tent',2250,330],['supply-stack',2080,500],['weapon-rack',2360,420],
      ['training-dummy',2890,1020],['training-dummy',2790,1020],['training-dummy',2690,1020],
      ['frontier-civic-fountain',1780,2330]
    ]){
      const r=structure==='frontier-civic-fountain'?45:0;
      if(!r||clear(u,v,r))z.props.push({id:'frontier-yard-'+u+'-'+v,structure,x:u,y:v,r,decorative:!r});
    }
    const npc=id=>z.npcs.find(p=>p.id===id);
    Object.assign(npc('mini-field-warlord'),{x:1620,y:750,works:{gate:true,flip:false,piers:true,half:75}});
    Object.assign(npc('checkpoint'),{x:1650,y:750});
    Object.assign(npc('overlook'),{x:2470,y:290});
    for(const n of z.nodes){
      if(n.tributeId==='overlook-cache')Object.assign(n,{x:2380,y:250});
      if(n.tributeId==='convoy-tribute')Object.assign(n,{x:2040,y:1070});
    }
    for(const [e,home,idle] of changes){
      if(z.buildings.some(b=>Math.hypot(b.x-home.x,b.y-home.y)<(b.r||32)+25))continue;
      e.home=home;
      if(idle){Object.assign(e,home);delete e.path;delete e.idleWanderTarget;}
    }
    cross.splice(1,cross.length-1,{x:1875,y:1590});
    z.roads.push([{x:1595,y:2160},{x:1595,y:1925},{x:2570,y:1925},{x:2665,y:2020},{x:2665,y:2275}]);
  }
  function connectFrontierRoads(z,game){
    const points=(...pairs)=>pairs.map(([x,y])=>({x,y}));
    // Match the authored approaches by both endpoints. Retain the saved network
    // when a player building occupies its proposed replacement.
    const routes=z.roads.slice();
    let conflict=false;
    const change=(key,...lines)=>{
      const i=routes.findIndex(r=>r.length &&
        [r[0].x,r[0].y,r.at(-1).x,r.at(-1).y].join(',')===key);
      if(i<0){conflict=true;return;}
      if(lines.some(r=>r.some((p,j)=>j && z.buildings.some(b=>
        game.distanceToSegment(b,r[j-1],p)<(b.r||32)+42)))){conflict=true;return;}
      routes.splice(i,1,...lines);
    };
    // The main road alongside Cinder Hold meets the deck at right angles.
    // The short road beyond the junction serves the interior court.
    change('2225,1590,1580,2160',points([2225,1590],[1830,1590],[1595,1825],[1595,2160]));
    change('1125,1625,1770,2160',
      points([1125,1625],[1275,1625],[1275,2160],[1595,2160]),
      points([1595,2160],[1815,2160]));
    // The Bastion approach continues to the entrance. Fork only for a destination.
    change('2975,2475,3000,2480');
    change('2975,2625,3250,3195',
      points([2975,2625],[2975,2710],[2930,2740]),
      points([2975,2625],[3135,2690],[3230,2830],[3230,3040],[3035,3140]));
    change('2975,2575,2375,3175',
      points([2975,2575],[2975,2625]),
      points([2975,2625],[2375,2625],[2375,3095]));
    change('2975,2275,2717,2334',points([2975,2275],[2665,2275]));
    change('2975,1590,2975,1350',points([2975,1590],[2975,1395],[3100,1395]));
    change('2975,1590,3080,1625',points([2975,1590],[3205,1590]));
    // Keep the roost road straight through the junction. Serve the two drill
    // yards from separate lanes and bring the convoy lane back to the checkpoint.
    change('1170,750,2130,1590',
      points([1170,750],[1875,750],[2575,725]),
      points([2575,725],[2575,1180],[2450,1250],[2230,1250],[2130,1340],[2130,1590]),
      points([3075,635],[3075,900]));
    change('1875,502,1875,1250',points([1875,502],[1875,1590]));
    // Eliminate the tiny L-shaped jog on the hamlet road and tie the market
    // lanes to the carriage stop instead of leaving two unconnected stubs.
    change('1075,1725,475,1925',points([1075,1725],[450,1725],[450,1925]));
    change('475,1925,425,2825',points([450,1925],[425,2100],[425,2825]));
    change('450,1450,260,1690',points([450,1450],[450,1725],[260,1725]));
    change('155,350,1200,350',points([155,500],[155,350],[1170,350],[1200,350]));
    z.regionalWorks=12;
    if(conflict)return;
    const shoulders={
      'aesthetic-bank-110':[1670,1860], 'aesthetic-nature-24':[790,1820],
      'aesthetic-nature-28':[555,1995], 'aesthetic-nature-31':[250,2760],
      'recovery-heat-frontier-36':[3140,3210], 'regional-handoff-1':[260,2625]
    };
    for(const p of z.props)if(!p.r && shoulders[p.id])[p.x,p.y]=shoulders[p.id];
    z.roads=routes;
    for(const path of z.footpaths||[]){
      if(path[0]?.y===1690 && path[0].x<400)path[0].y=1725;
    }
  }
  function finishFrontierSouth(z,game) {
    // Keep the refuge and its defeat return stable. Use the empty southern
    // spur for the shrine, retaining the old door on occupied saved plots.
    const shrine=z.npcs.find(n=>n.id==='shrine' && n.family==='side-frontier-shrine');
    const clear=(x,y)=>!game.blocked(x,y,z.id,26) &&
      !z.buildings.some(b=>Math.hypot(b.x-x,b.y-y)<(b.r||32)+65);
    const move=shrine && clear(425,3210) && clear(470,3245);
    if(move){
      Object.assign(shrine,{x:425,y:3210});
      const spur=z.roads.find(r=>r.at(-1)?.x===425 && r.at(-1).y===3025);
      if(spur)spur.push({x:425,y:3170});
    }
    const plots={
      'frontier-layout-checkpoint-support-38':[2240,2680],
      'frontier-layout-checkpoint-support-37':[2140,2875],
      'frontier-layout-bastion-cordon-39':[2980,3140],
      'frontier-layout-bastion-cordon-41':[3110,3030],
      'frontier-layout-bastion-cordon-46':[2810,2800],
      'frontier-layout-route-bastion-cordon-65':[2960,3260],
      'recovery-heat-frontier-35':[2700,3280],
    };
    if(move){
      plots['side-entrance-side-frontier-shrine-0']=[365,3260];
      plots['side-entrance-side-frontier-shrine-2']=[535,3200];
    }
    const retired=new Set([
      'frontier-layout-route-checkpoint-logistics-61','frontier-layout-route-checkpoint-logistics-62',
      'frontier-layout-route-bastion-cordon-63','frontier-layout-route-bastion-cordon-64',
      'frontier-layout-route-bastion-cordon-66','frontier-layout-bastion-cordon-44',
      'regime-banner-frontier-3','recovery-heat-frontier-34',
    ]);
    z.props=z.props.filter(p=>p.structure!=='bone-pile' && !retired.has(p.id));
    for(const p of z.props)if(!p.r && plots[p.id])[p.x,p.y]=plots[p.id];
    z.regionalWorks=9;
  }
  function placeExteriorPosts(z, game) {
    const posts = exteriorPosts[z.id];
    if (!posts || !z.regionalWorks || z.exteriorPostsVersion) return;
    // Resolve the final pre-transfer roster once. New gate distances must
    // never reassign an archer or retrain a neighboring soldier on reload.
    if (z.id === 'crown' || z.id === 'frontier') game.crownMilitaryRoster(z);
    for (const [pack, site, positions] of posts) {
      const anchor = site ? z.npcs.find(n => n.id === site) :
        z.enemies.find(e => e.fieldCaptain)?.home;
      if (!anchor) continue;
      const members = z.enemies.filter(e => e.pack === pack && e.type === 'mob' &&
        e.form === 'normal' && !e.summon && !e.stronghold && !e.nightOnly && e.home)
        .sort((a,b) => game.idOrder(a,b));
      if (members.length !== positions.length) continue;
      // Resolve the entire formation before changing duties. Leave it at its
      // original post if player construction prevents a safe placement.
      const homes = [];
      for (const [x,y] of positions) {
        const point = [[0,0],[70,0],[-70,0],[0,70],[0,-70],[70,70],[-70,-70],[70,-70],[-70,70]]
          .map(([dx,dy]) => ({x:x+dx,y:y+dy}))
          .find(p => Math.hypot(p.x-anchor.x, p.y-anchor.y) <= 500 &&
            !game.blocked(p.x,p.y,z.id,24) &&
            !z.buildings.some(b => Math.hypot(p.x-b.x,p.y-b.y) < (b.r || 32) + 28) &&
            !z.npcs.some(n => Math.hypot(p.x-n.x,p.y-n.y) < 75) &&
            !homes.some(h => Math.hypot(p.x-h.x,p.y-h.y) < 55) &&
            !z.enemies.some(e => e.home && Math.hypot(p.x-e.home.x,p.y-e.home.y) < 55));
        if (!point) break;
        homes.push(point);
      }
      if (homes.length !== members.length) continue;
      members.forEach((e,i) => {
        const idle = e.hp > 0 && !e.neutral && !e.surrendered && !e.aggro && !e.returning &&
          !e.motion && !e.telegraph && Math.hypot(e.x-e.home.x,e.y-e.home.y) < 1;
        e.home = homes[i];
        delete e.mini;
        // Ordinary patrols keep their surrender and reinforcement eligibility.
        if (e.guard) {
          if (site) e.site = site;
          else delete e.site;
        }
        if (idle) {
          Object.assign(e, e.home);
          delete e.path;
          delete e.idleWanderTarget;
        }
      });
    }
    z.exteriorPostsVersion = 1;
  }
  // Apply after the established layouts and formations. Historical v5 reference
  // generation must still produce the original ordered geometry and scenery.
  function exteriorDistrict(z, game) {
    if (game.sceneryReferenceRevision == null && z.regionalWorks && z.exteriorPostsVersion === 1) {
      if (z.id === 'march') {
        z.roads.push([
          { x: 2520, y: 520 },
          { x: 2640, y: 625 },
          { x: 2760, y: 556 },
        ]);
        z.exteriorPostsVersion = 2;
      }
      if (z.id === 'frontier') {
        const flag = z.props.find((p) => p.id === 'frontier-layout-bastion-cordon-46' && !p.r);
        if (flag) Object.assign(flag, { x: 2790, y: 2855 });
        z.exteriorPostsVersion = 2;
      }
    }
    if (
      game.sceneryReferenceRevision != null ||
      z.exteriorPostsVersion >= 2 ||
      !z.regionalWorks ||
      (z.id !== 'crown' && z.id !== 'highlands')
    )
      return;
    const crown = z.id === 'crown';
    const n = z.npcs.find((n) => n.family === (crown ? 'citadel' : 'supply-highlands') && n.kind === 'dungeon');
    if (!n) return;
    // A blocked legacy plot retains its current door permanently. Avoid repeated scans on zone reads.
    z.exteriorPostsVersion = 2;
    const [x, y] = crown ? [1930, 590] : [2210, 290];
    const clear = (x, y, r) =>
      !game.blocked(x, y, z.id, r) && !z.buildings.some((b) => Math.hypot(x - b.x, y - b.y) < (b.r || 32) + r);
    // Keep the previous functional placement on an occupied legacy plot.
    if (!clear(x, y, 28) || !clear(x + 45, y + 35, 19)) return;
    if (!crown) {
      // Keep a marginal existing Treasury camp in range on older saves.
      if (z.buildings.some(b => b.dungeonEntrance === n.family &&
          Math.hypot(b.x-x,b.y-y) > game.constructor.rules.dungeonCamp.builtRadius)) return;
      Object.assign(n, { x, y });
      return;
    }
    // Keep the western flank and military road outside passive detection
    // from the return tile. Only the gate pair should greet a returning party.
    const pair = [];
    const posts = [];
    for (const [index, marks] of [
      [1, [[1500,720], [1560,850]]],
      [2, [[1920,1060], [2110,1020]]],
      [3, [[2050,410], [2095,515]]],
    ]) {
      const members = z.enemies.filter(e => e.pack === 'field-cindermaw-guard-pair-' + index &&
        e.guard && e.site === 'entrance' && e.home && e.form === 'normal' && !e.summon)
        .sort((a,b) => game.idOrder(a,b));
      for (const [i, e] of members.entries()) {
        if (!marks[i]) return;
        const [a,b] = marks[i];
        if (!clear(a,b,25) || z.enemies.some(other => other !== e && other.home &&
            Math.hypot(a-other.home.x,b-other.home.y) < 55)) return;
        pair.push(e);
        posts.push(marks[i]);
      }
    }
    const moves = [];
    for (const b of z.buildings) {
      if (b.kind !== 'barracks' || b.dungeonEntrance !== n.family || Math.hypot(x - b.x, y - b.y) <= game.constructor.rules.dungeonCamp.builtRadius)
        continue;
      const site = [
        [1870, 820],
        [1950, 550],
        [1780, 920],
        [1880, 405],
        [2020, 345],
      ].find(
        ([a, d]) =>
          clear(a, d, 55) &&
          moves.every((m) => Math.hypot(a - m.x, d - m.y) > 115) &&
          posts.every(([u, v]) => Math.hypot(a - u, d - v) > 78),
      );
      if (!site) return;
      moves.push({ b, x: site[0], y: site[1] });
    }
    for (const m of moves) Object.assign(m.b, { x: m.x, y: m.y });
    Object.assign(n, { x, y });
    pair.forEach((e, i) => {
      const idle =
        e.hp > 0 &&
        !e.aggro &&
        !e.returning &&
        !e.motion &&
        !e.telegraph &&
        !e.neutral &&
        !e.surrendered &&
        Math.hypot(e.x - e.home.x, e.y - e.home.y) < 1;
      e.home = { x: posts[i][0], y: posts[i][1] };
      if (idle) {
        Object.assign(e, e.home);
        delete e.path;
        delete e.idleWanderTarget;
      }
    });
    // Military road, west of the existing walled command yard.
    z.roads.push([
      { x: 1970, y: 983 },
      { x: 1970, y: 628 },
    ]);
    for (const p of z.props) {
      if (p.r) continue;
      if (p.id === 'aesthetic-nature-87') Object.assign(p, { x: 2190, y: 465 });
      if (p.id === 'aesthetic-nature-76') Object.assign(p, { x: 1750, y: 345 });
    }
  }

  function finishOutdoor(z, game) {
    finishRegionalWorks(z, game);
    if (z.id === 'march' && z.watchhousePondVersion === 2 && z.regionalWorks) {
      // The pond pass moved the door but left its two residents at the old shore.
      const watch = z.npcs.find(n => n.id === 'watch');
      if (watch && watch.x === 1450 && watch.y === 878) {
        const posts = [[-100,122],[100,122],[-150,72],[150,72],[-100,-78],[-150,-78]]
          .map(([dx,dy]) => ({ x: watch.x + dx, y: watch.y + dy }))
          .filter(p => !game.blocked(p.x, p.y, z.id, 22) &&
            !z.buildings.some(b => Math.hypot(p.x-b.x, p.y-b.y) < (b.r || 32) + 22) &&
            !z.enemies.some(e => e.home && Math.hypot(p.x-e.home.x, p.y-e.home.y) < 45));
        for (const e of z.enemies) {
          if (e.site !== 'watch' || e.pack !== 'march-pack-2' || e.guard || e.mini ||
              e.summon || e.form !== 'normal' || !e.home ||
              Math.hypot(e.home.x-2600, e.home.y-1720) > 180) continue;
          const post = posts.shift();
          if (!post) break;
          const idle = e.hp > 0 && !e.neutral && !e.surrendered && !e.aggro &&
            !e.motion && !e.telegraph && !e.returning && Math.hypot(e.x-e.home.x, e.y-e.home.y) < 1;
          e.home = post;
          if (idle) {
            Object.assign(e, post);
            delete e.path;
            delete e.idleWanderTarget;
          }
        }
        z.watchhousePondVersion = 3;
      }
    }
    openCrownSites(z, game);
    placeExteriorPosts(z, game);
    exteriorDistrict(z,game);
    // The shared bunk artwork is a furnished bed. Leave field bedrolls,
    // shelters, den bedding and every interior furnishing alone.
    if ((z.id === 'frontier' || z.id === 'crown') && z.regionalWorks &&
        z.regionalWorks < 4 && (game.sceneryReferenceRevision ?? 4) >= 4) {
      // One map remains at the inspection post. The Crown logistics
      // table was left by the water tower, far from the supply bay.
      const spareTable = z.id === 'crown'
        ? 'crown-layout-fortress-logistics-13'
        : 'frontier-layout-inspection-yard-26';
      z.props = z.props.filter(p => !p.decorative || p.r ||
        (p.structure !== 'bunk' && !(p.id === spareTable && p.structure === 'war-table')));
      z.regionalWorks = 4;
    }
    if (z.id === 'frontier' && z.regionalWorks === 4 && (game.sceneryReferenceRevision ?? 5) >= 5) {
      const hamlet = z.npcs.find(n => n.id === 'minor' && n.kind === 'rest');
      const rider = z.npcs.find(n => n.id === 'outbound' && n.kind === 'transport');
      const post = z.props.find(p => p.id === 'frontier-layout-emberwatch-livelihood-5');
      if (hamlet && rider && post) {
        Object.assign(hamlet, { x: 528, y: 2762, servicePoint: { x: 425, y: 2760 } });
        // NPC refresh reapplies the saved town plan after load and specialist rescues.
        z.frontierTownPlacements ||= { ...game.constructor.rules.frontierSceneLayout.npcs };
        z.frontierTownPlacements.minor = [hamlet.x, hamlet.y];
        if (game.s.refugeSite?.zone === 'frontier' && game.s.refugeSite.id === 'minor')
          Object.assign(game.s.refugeSite, hamlet.servicePoint);
        Object.assign(post, { x: 1060, y: 1090 });
        z.props = z.props.filter(p => p.id !== 'frontier-layout-route-convoy-service-50');
        // Reuse the two old doorstep paths, preserving other authored approaches.
        for (const path of z.footpaths || []) {
          if (path.length !== 2) continue;
          const [start, end] = path;
          if (start.x === 1170 && start.y === 1140 && end.x === 1140 && end.y === 1140)
            Object.assign(end, { x: 1100, y: 1130 });
          if (start.x === 1300 && start.y === 1000 && end.x === 1145 && end.y === 1145) {
            Object.assign(start, { x: 568, y: 2825 });
            Object.assign(end, { x: 568, y: 2802 });
          }
        }
        const [x, y] = [3100,360]; // Historical revision 5 landing.
        const spur = z.roads.find(path => path.at(-1)?.x === 3100 && path.at(-1).y === 500);
        if (spur) spur.push({ x, y });
        Object.assign(rider, { x, y });
        z.regionalWorks = 5;
      }
    }
    if(z.id==='frontier' && z.regionalWorks===5 && (game.sceneryReferenceRevision ?? 6)>=6){
      arrangeEmberwatch(z,game);
      const tribute=z.nodes.find(n=>n.tributeId==='convoy-tribute');
      if(tribute && z.lateTributeVersion===1){
        Object.assign(tribute,game.safe(...tributeTargets.frontier[tribute.tributeId],z.id));
        for(const u of game.s.party)if(u.order?.id===tribute.id){
          delete u.order.journey;
          game.clearGatheringIntent(u);
        }
      }
    }
    if(z.id==='frontier' && z.regionalWorks===6 && (game.sceneryReferenceRevision ?? 7)>=7)
      arrangeFrontierRoost(z,game);
    if(z.id==='frontier' && z.regionalWorks===7 && (game.sceneryReferenceRevision ?? 8)>=8)
      clearFrontierCrossroads(z);
    if(z.id==='frontier' && z.regionalWorks===8 && (game.sceneryReferenceRevision ?? 9)>=9)
      finishFrontierSouth(z,game);
    if(z.id==='frontier' && z.regionalWorks===9 && (game.sceneryReferenceRevision ?? 10)>=10){
      // Move only loose, nonblocking equipment. Keep identities for old save deltas.
      const plots={
        'frontier-layout-burned-hamlet-recovery-10':[319,1130],
        'frontier-layout-emberwatch-livelihood-2':[605,995],
        'frontier-layout-emberwatch-livelihood-4':[520,1000],
        'frontier-layout-roadworks-yard-17':[560,180],
        'frontier-layout-route-north-ravine-works-51':[325,290],
        'frontier-layout-roadworks-yard-18':[993,250],
        'frontier-layout-roadworks-yard-20':[1055,265],
        'aesthetic-hamlet-12':[967,1360],
        'regional-handoff-1':[695,1560],
        'aesthetic-nature-15':[350,1520],
        'aesthetic-nature-24':[800,1705],
        'aesthetic-nature-35':[870,1660],
        'aesthetic-nature-43':[955,60],
        'aesthetic-nature-45':[1265,470],
        'aesthetic-nature-25':[345,1125],
        'aesthetic-bank-109':[1595,1730],
        'aesthetic-bank-104':[1600,387],
        'aesthetic-bank-108':[1610,1514],
        'aesthetic-bank-107':[1270,1473],
        'aesthetic-bank-106':[1290,1259]
      };
      for(const p of z.props)if(!p.r && plots[p.id])[p.x,p.y]=plots[p.id];
      z.regionalWorks=10;
    }
    if(z.id==='frontier' && z.regionalWorks===10 && (game.sceneryReferenceRevision ?? 11)>=11){
      // Clear the new beds and keep household washing beside the cottages.
      const yards={
        'regional-handoff-1':[277,2625],
        'aesthetic-hamlet-12':[866,1293],
        'aesthetic-nature-39':[1100,2870],
        'frontier-layout-burned-hamlet-recovery-14':[804,2570],
        'frontier-layout-burned-hamlet-recovery-11':[655,2930],
        'recovery-heat-frontier-23':[533,2515]
      };
      for(const p of z.props)if(!p.r && yards[p.id])[p.x,p.y]=yards[p.id];
      z.regionalWorks=11;
    }
    if(z.id==='frontier' && z.regionalWorks===11 && (game.sceneryReferenceRevision ?? 12)>=12)
      connectFrontierRoads(z,game);
    if(z.id==='frontier' && z.regionalWorks===12 && (game.sceneryReferenceRevision ?? 13)>=13)
      uniteFrontierGarrison(z,game);
    const targets = tributeTargets[z.id];
    const revision = z.id === 'march' ? 'marchTributeVersion' : 'lateTributeVersion';
    if (!targets || z[revision] === 1) return z;
    // The coastal and crossing passes can move the same sources. Place them last.
    // A deferred scenery upgrade must still allow searches in the meantime.
    for (const n of z.nodes) {
      if (!n.tribute) continue;
      if (n.hidden) n.concealedTribute = true;
      if (!z.regionalWorks || !Object.hasOwn(targets, n.tributeId)) continue;
      const [x, y] = z.id==='frontier' && z.perimeters?.[0]?.id==='mini-occupation-wall-' && n.tributeId==='convoy-tribute'
        ? [2040,1070] : z.id==='frontier' && z.regionalWorks<6 && n.tributeId==='convoy-tribute'
        ? [1010,650] : targets[n.tributeId];
      Object.assign(n, game.safe(x, y, z.id));
      for (const u of game.s.party) {
        if (u.order?.id !== n.id) continue;
        delete u.order.journey;
        game.clearGatheringIntent(u);
      }
    }
    if (z.regionalWorks && z.nodes.length === 4) z[revision] = 1;
    return z;
  }
  function finishRegionalWorks(z, game) {
    finishWatchhouse(z, game);
    if (z.id === 'march' && (z.watchhousePondVersion ?? 0) < 2) {
      const watch = z.npcs.find(n => n.id === 'watch');
      if (watch) {
        Object.assign(watch, { x: 1450, y: 878 });
        for (const p of z.props) {
          const target = pondScenery[p.id];
          if (target && target[0] === p.structure) [p.x, p.y] = [target[1], target[2]];
        }
        z.watchhousePondVersion = 2;
      }
    }
    const plan = outdoorWorks[z.id];
    if (z.id === 'vale' && game.constructor.rules.greenwoodLayout?.version !== 2) return z;
    if (!plan || !Array.isArray(z.props)) return z;
    if (z.regionalWorks) return finishFrontierPosts(z);
    const copy = value => JSON.parse(JSON.stringify(value));
    const removed = new Set(plan.props.remove);
    const edits = new Map(plan.props.edit);
    const props = z.props.filter(p => !removed.has(p.id)).map(p => {
      const change = edits.get(p.id);
      return change ? {...p, ...copy(change)} : p;
    });
    const existing = new Set(props.map(p => p.id));
    for (const p of plan.props.add) if (!existing.has(p.id)) props.push(copy(p));
    const assignments = [];
    const actors = new Set(z.enemies);
    for (const [, change, species, home, pack, hold] of plan.enemies.edit) {
      // Frontier posts originally authored for bowmen can now hold infantry.
      const actor = [...actors].find(e => (e.species === species ||
        (z.id === 'frontier' && species === 'archer' && e.forcedRole === 'melee' &&
          ['orc', 'ogre'].includes(e.species))) &&
        (e.pack || null) === pack && (e.stronghold || null) === hold &&
        e.home && home && Math.hypot(e.home.x-home.x,e.home.y-home.y)<1);
      if (!actor) continue;
      actors.delete(actor);
      const idle = !actor.aggro && actor.hp > 0 && !actor.telegraph && !actor.motion &&
        Math.hypot(actor.x-home.x,actor.y-home.y)<1;
      assignments.push([actor, idle ? change : {home: change.home}]);
    }
    // Do not build a new obstacle over an existing player building or a
    // returning party. Retry on a later visit when the space is clear.
    const occupied = [...(z.buildings || [])];
    if (game.hero && game.zoneId === z.id) occupied.push(game.hero);
    const prior = new Map(z.props.map(p => [p.id,p]));
    for (const p of props) {
      if (p.decorative || !p.r || p === prior.get(p.id)) continue;
      if (occupied.some(a => Math.hypot(p.x-a.x,p.y-a.y)<p.r+(a.r || 15))) return z;
    }
    z.props = props;
    for (const [e, change] of assignments) Object.assign(e,copy(change));
    for (const [id, change] of plan.npcs.edit) {
      const n = z.npcs.find(n => n.id === id);
      if (!n) continue;
      Object.assign(n,copy(change));
      if (z.id === 'highlands' && ['rest','minor'].includes(id)) n.servicePoint = {x:n.x,y:n.y};
    }
    if (plan.perimeters) z.perimeters = copy(plan.perimeters);
    for (const key of ['roads','footpaths','greenwoodRoutes']) {
      for (const [index, route] of plan[key] || []) {
        if (z[key] && index <= z[key].length) z[key][index] = copy(route);
      }
    }
    if (z.id === 'crown') {
      z.crownTownPlacements = {...(z.crownTownPlacements || game.constructor.rules.crownSceneLayout.npcs), board:[485,669]};
    }
    for (const node of z.nodes || []) {
      if (node.id === 'tribute-highlands-ogre-cache') Object.assign(node,{x:3020,y:2135});
      if (node.id === 'tribute-frontier-overlook-cache') Object.assign(node,{x:1886.2132034355964,y:1991.2132034355964});
    }
    if (z.id === 'crown' && game.crownHabitat) {
      // Replant the habitat against the final roads and walls, including
      // the new lane through the southern fold. Preserve player-owned props.
      z.props = z.props.filter(p => !p.id?.startsWith('crown-habitat-'));
      delete z.crownHabitatVersion;
      game.crownHabitat(z);
    }
    z.regionalWorks = 1;
    return finishFrontierPosts(z);
  }
  // Keep the original generation anchor so a transport move cannot
  // reroll houses, forest obstacles and coastal sites on fresh campaigns.
  const priorMarchStand = { x: 145, y: 1380 };
  // Match both identity and structure on v4 restore.
  const marchScenery = {
    'side-entrance-side-march-watchhouse-0': ['reeds', 2695, 1705],
    'side-entrance-side-march-watchhouse-1': ['driftwood', 2720, 1590],
    'side-entrance-side-march-watchhouse-2': ['fishing-net', 2337.5, 1812.5],
    'treasury-approach-0': ['reed-nest', 2637.5, 412.5],
    'treasury-approach-1': ['fish-rack', 2460, 570],
    'treasury-approach-2': ['shell-hoard', 2492.5, 387.5],
    'aesthetic-town-0': ['market', 495, 875],
    'aesthetic-town-2': ['laundry', 165, 780],
    'aesthetic-town-3': ['well', 305, 885],
    'aesthetic-town-5': ['cart', 525, 1365],
    'aesthetic-town-6': ['crate', 320, 1000],
    'aesthetic-town-7': ['ration', 610, 900],
    'aesthetic-hamlet-8': ['garden', 1020, 380],
    'aesthetic-hamlet-9': ['woodpile', 1195, 483],
    'aesthetic-hamlet-10': ['barrel', 815, 545],
    'aesthetic-hamlet-11': ['well', 910, 520],
    'aesthetic-hamlet-12': ['laundry', 972.5, 887.5],
    'aesthetic-nature-14': ['cattails', 415, 1565],
    'aesthetic-nature-19': ['driftwood', 322, 1820],
    'aesthetic-nature-38': ['reeds', 1243, 1441],
    'aesthetic-nature-52': ['reeds', 1650, 874],
    'aesthetic-nature-74': ['marsh-bush', 2398.844251797411, 306.86381277234887],
    'aesthetic-nature-80': ['driftwood', 2775, 385],
    'world-life-civilian-2': ['tax-post', 530, 1150],
    'world-life-civilian-0': ['garden', 1100, 292],
    'world-life-civilian-1': ['laundry', 807.5, 602.5],
    'world-life-habitat-13': ['lean-to', 935, 2340],
    'world-life-habitat-14': ['cookfire', 1002.5, 2302.5],
    'world-life-habitat-15': ['stolen-goods', 1025, 2245],
    'world-life-habitat-16': ['sleep-roll', 922.5, 2322.5],
    'world-life-habitat-17': ['fishing-net', 1150, 2330],
    'world-life-field-18': ['mire-pool', 2125, 925],
    'world-life-field-19': ['reed-nest', 1720, 1290],
    'world-life-field-20': ['mud-nest', 1738.5, 961.5],
    'world-life-field-21': ['fish-rack', 2325, 1055],
    'world-life-field-22': ['shell-hoard', 2367, 1373],
    'world-life-field-23': ['drift-seat', 2415, 1135],
    'stronghold-mire-nest-hold-prop-0': ['mud-nest', 1753, 1192],
    'stronghold-mire-nest-hold-prop-1': ['reed-nest', 1640, 1030],
    'stronghold-mire-nest-hold-prop-2': ['fish-rack', 1665, 975],
    'stronghold-mire-nest-hold-prop-4': ['wallow', 1820, 1310],
    'stronghold-mire-nest-hold-prop-5': ['drift-seat', 2140, 770],
    'stronghold-mire-nest-hold-prop-6': ['bone-pile', 1825, 1415],
    'stronghold-reedbeast-wallow-hold-prop-1': ['mud-nest', 837, 1343],
    'stronghold-reedbeast-wallow-hold-prop-2': ['fish-rack', 1147.5, 1402.5],
    'stronghold-reedbeast-wallow-hold-prop-3': ['reed-nest', 1032.5, 1652.5],
    'stronghold-reedbeast-wallow-hold-prop-4': ['bone-pile', 1091, 1429],
    'stronghold-reedbeast-wallow-hold-prop-5': ['fishing-net', 932.5, 1157.5],
    'regional-handoff-0': ['drying-rack', 340, 2360],
    'regional-handoff-1': ['supply-stack', 270, 2190],
    'regional-handoff-2': ['scroll-stack', 490, 2210],
    'regional-handoff-4': ['fish-rack', 1159, 771],
    'regional-handoff-6': ['cart', 720, 1170],
    'regional-handoff-7': ['tool-rack', 1337.5, 842.5],
    'public-lantern-march-1': ['roadside-lantern', 1110, 555],
    'lantern-coast-18': ['driftwood', 2687.5, 1637.5],
    'lantern-coast-19': ['driftwood', 2415, 1810],
    'lantern-coast-81': ['cattails', 408.37174528442245, 2425.821906806898],
    'lantern-coast-85': ['driftwood', 215, 2105],
    'lantern-coast-91': ['driftwood', 257.9876033147916, 1843.832105861571],
    'lantern-coast-93': ['cattails', 319.3975203105183, 1737.604142180795],
    'lantern-coast-107': ['wet-grass', 1500, 822.30825],
    'lantern-coast-109': ['regrowth-willow', 1411.5, 738.5],
    'lantern-coast-111': ['wet-grass', 1224.042, 535],
    'lantern-coast-112': ['regrowth-willow', 1355, 420],
    'lantern-coast-119': ['fishing-net', 1212, 728],
    'lantern-coast-120': ['fish-rack', 1265, 885],
    'lantern-coast-121': ['mangrove', 465, 2075],
    'lantern-coast-124': ['mangrove', 1070, 2170],
    'lantern-coast-126': ['wet-grass', 795, 2355],
    'lantern-coast-127': ['marsh-bush', 1255, 2415],
    'lantern-coast-128': ['mangrove', 780, 2445],
    'lantern-coast-129': ['reeds', 1190, 2240],
    'lantern-coast-130': ['marsh-bush', 845, 2505],
    'lantern-coast-131': ['reeds', 840, 2340],
    'lantern-coast-169': ['fishing-net', 1495, 2435],
    'lantern-coast-170': ['fish-rack', 1355, 2575],
    'lantern-coast-171': ['lean-to', 2068.5, 2581.5],
    'lantern-coast-172': ['shelf', 2087.5, 2572.5],
    'lantern-coast-173': ['scroll-stack', 2048.5, 2586.5],
    'lantern-coast-174': ['drift-seat', 1450, 2530],
    'lantern-coast-177': ['grave-lamp', 1985, 2735],
    'lantern-coast-178': ['grave-lamp', 1896, 2494],
    'stronghold-lantern-wraith-hold-prop-2': ['scroll-stack', 2058.5, 2576.5],
    'stronghold-lantern-wraith-hold-prop-3': ['caretaker-table', 1621.5, 2528.5],
    'stronghold-lantern-wraith-hold-prop-4': ['drift-seat', 1555, 2545],
    'stronghold-lantern-wraith-hold-lived-3': ['drift-seat', 1865, 2625],
    'stronghold-lantern-wraith-hold-lived-4': ['grave-lamp', 1744, 2456],
    'owner-occupied-light-mire-nest-hold': ['cookfire', 1686.5, 843.5],
    'owner-occupied-light-reedbeast-wallow-hold': ['cookfire', 792.5, 1157.5],
  };
  const roadPlans = new Map();
  const checkedMarch = new WeakSet();
  const checkedRoost = new WeakSet();
  const DarkCrownLandscape = root.PrototypeDarkCrownLandscape ||
    (typeof require === 'function' ? require('./dark-crown-landscape.js') : null);
  // Evidence-confirmed reverse of the *rejected* dev.233 global final-pass moves.
  // Every row requires an exact matching AFTER coordinate; unrelated saves
  // and player-built objects are deliberately never repositioned.
  const dev233StreetInverse = {
    frontier: [
      ['props', 'settlement-minor-0#1', 312.5, 2480.31, 216.81, 2371.37],
      ['props', 'settlement-minor-2#1', 700, 2620, 680.67, 2506.64],
      ['props', 'settlement-minor-4#1', 545, 2940, 657.63, 3080.41],
      ['props', 'mini-wall-field-warlord-17#1', 3104.72, 1472.13, 3203.97, 1414.04],
      ['props', 'aesthetic-hamlet-10#1', 1175, 1120, 1092.46, 1140.32],
      ['props', 'aesthetic-nature-15#1', 312.28, 1282.28, 258.11, 1272.74],
      ['props', 'aesthetic-nature-21#1', 190, 2732, 149.35, 2769.05],
      ['props', 'aesthetic-nature-24#1', 571.71, 1130.71, 617.26, 1161.52],
      ['props', 'aesthetic-nature-26#1', 379, 1366, 294.28, 1359.05],
      ['props', 'aesthetic-nature-27#1', 282.54, 1814.46, 249.96, 1858.77],
      ['props', 'aesthetic-nature-28#1', 450, 1931, 512.77, 1988.31],
      ['props', 'aesthetic-nature-29#1', 468, 2207, 610.61, 2180.77],
      ['props', 'aesthetic-nature-30#1', 386, 2452, 345.65, 2489.38],
      ['props', 'aesthetic-nature-31#1', 405, 2708, 517.21, 2733.19],
      ['props', 'aesthetic-nature-32#1', 468, 2929, 500.85, 2973.12],
      ['props', 'aesthetic-nature-37#1', 626, 1657, 612.44, 1603.7],
      ['props', 'aesthetic-nature-40#1', 714, 2720, 893.6, 2731.97],
      ['props', 'aesthetic-nature-43#1', 937, 189, 983.35, 159.4],
      ['props', 'aesthetic-nature-62#1', 1270, 2232, 1268.66, 2286.98],
      ['props', 'aesthetic-nature-69#1', 1692.37, 1867.83, 1598.95, 1800.77],
      ['props', 'aesthetic-bank-103#1', 1248.32, 429.84, 1341.18, 318.47],
      ['props', 'aesthetic-bank-105#1', 1304.16, 1273, 1343.64, 1311.29],
      ['props', 'aesthetic-bank-108#1', 1339.94, 1828.82, 1356.72, 1881.2],
      ['props', 'aesthetic-bank-109#1', 1644.98, 1834, 1590.46, 1826.79],
      ['props', 'frontier-layout-emberwatch-livelihood-6#1', 480, 1226.24, 528.73, 1251.75],
      ['props', 'frontier-layout-burned-hamlet-recovery-8#1', 246.72, 1514, 96.9, 1613.78],
      ['props', 'frontier-layout-burned-hamlet-recovery-12#1', 411.19, 1869.06, 357.91, 1882.7],
      ['props', 'frontier-layout-burned-hamlet-recovery-13#1', 620, 1810, 610.44, 1864.16],
      ['props', 'frontier-layout-burned-hamlet-recovery-14#1', 552.5, 1785.31, 553.86, 1840.29],
      ['props', 'frontier-layout-burned-hamlet-recovery-15#1', 410, 1760, 368.17, 1795.72],
      ['props', 'frontier-layout-burned-hamlet-recovery-16#1', 679.25, 1794.25, 645.38, 1837.58],
      ['props', 'frontier-layout-roadworks-yard-23#1', 1090, 385, 1053.81, 426.42],
      ['props', 'frontier-layout-inspection-yard-25#1', 2900, 1480, 2802.16, 1419.57],
      ['props', 'frontier-layout-inspection-yard-26#1', 3015, 1440, 3070, 1439.41],
      ['props', 'frontier-layout-inspection-yard-28#1', 2910, 1700, 2875.76, 1743.04],
      ['props', 'frontier-layout-inspection-yard-29#1', 3110, 1670, 3161.58, 1689.09],
      ['props', 'frontier-layout-checkpoint-support-32#1', 2237.3, 2806.22, 2207.69, 2852.57],
      ['props', 'frontier-layout-checkpoint-support-33#1', 2285.45, 2853.42, 2236.89, 2879.24],
      ['props', 'frontier-layout-checkpoint-support-36#1', 2314.69, 3132.5, 2283.49, 3177.8],
      ['props', 'frontier-layout-bastion-cordon-40#1', 3134, 2938.23, 3174.45, 3012.99],
      ['props', 'frontier-layout-bastion-cordon-42#1', 2881.59, 3217.12, 2886.86, 3271.87],
      ['props', 'frontier-layout-bastion-cordon-43#1', 3136.32, 3209.08, 3171.48, 3251.37],
      ['props', 'frontier-layout-bastion-cordon-45#1', 3234, 3042.97, 3271.82, 3082.91],
      ['props', 'frontier-layout-route-convoy-service-47#1', 263.58, 2722.18, 235.22, 2769.3],
      ['props', 'frontier-layout-route-convoy-service-50#1', 528.3, 2762.37, 616.54, 2560.85],
      ['props', 'frontier-layout-route-north-ravine-works-51#1', 1192.25, 765.81, 1049.33, 790.26],
      ['props', 'frontier-layout-route-inspection-spur-55#1', 2870, 1250, 2864.3, 1195.3],
      ['props', 'frontier-layout-route-inspection-spur-57#1', 3029.69, 1482.5, 3112.01, 1461.34],
      [
        'props',
        'frontier-layout-route-checkpoint-logistics-61#1',
        2305.5,
        2944.5,
        2302.95,
        2999.44,
      ],
      ['props', 'frontier-layout-route-bastion-cordon-65#1', 3139.09, 3004.97, 3176.26, 3045.5],
      ['props', 'regime-banner-frontier-3#1', 3073.42, 2575.72, 3128.32, 2572.48],
      ['props', 'recovery-heat-frontier-1#1', 517.93, 1070.71, 524.43, 1125.33],
      ['props', 'recovery-heat-frontier-17#1', 1218.43, 2058.95, 1200.15, 2110.83],
      ['props', 'recovery-heat-frontier-33#1', 2330, 2870, 2301.55, 2917.07],
      ['props', 'recovery-heat-frontier-36#1', 3070, 3130, 3149.73, 3159.45],
      ['props', 'recovery-heat-frontier-42#1', 3010, 1350, 3093.27, 1367.04],
      ['props', 'public-lantern-frontier-1#1', 1201.79, 1118.34, 1244.11, 1153.47],
      ['props', 'settlement-major-0#1', 210, 205, 156.36, 139.06],
      ['props', 'settlement-major-1#1', 745, 170, 781.66, 129],
      ['props', 'settlement-major-3#1', 1160, 190, 1180.08, 138.8],
      ['props', 'settlement-major-5#1', 620, 1320, 685.63, 1225.57],
      ['props', 'settlement-major-6#1', 975, 1180, 834.29, 1215.03],
      ['props', 'settlement-major-7#1', 232.22, 1581.57, 137.47, 2052.13],
      ['props', 'settlement-minor-1#1', 1940, 930, 2104.75, 1002.52],
      ['props', 'settlement-minor-5#1', 1165, 1420, 950.13, 1182.87],
      ['props', 'aesthetic-town-1#1', 1180, 835, 1090.59, 762.67],
      ['props', 'aesthetic-town-5#1', 1100, 995, 1045.02, 993.63],
      ['props', 'aesthetic-town-6#1', 1110, 1260, 1077.55, 1304.41],
      ['props', 'aesthetic-hamlet-9#1', 1190, 1330, 1242.18, 1347.39],
      ['props', 'frontier-layout-emberwatch-livelihood-0#1', 260, 1390, 233.81, 1309.14],
      ['props', 'frontier-layout-emberwatch-livelihood-1#1', 385, 1540, 120.35, 1593.48],
      ['props', 'frontier-layout-emberwatch-livelihood-2#1', 850, 1420, 837.6, 1366.42],
      ['props', 'frontier-layout-emberwatch-livelihood-4#1', 1180, 1510, 1228.45, 1536.02],
      ['props', 'frontier-layout-emberwatch-livelihood-5#1', 1220, 1180, 1352.5, 1238.89],
      ['props', 'frontier-layout-roadworks-yard-18#1', 1190, 725, 1075.81, 738.62],
      ['props', 'frontier-layout-roadworks-yard-20#1', 1220, 690, 1045.71, 734.98],
      ['props', 'frontier-layout-roadworks-yard-22#1', 1100.82, 434.44, 1011.13, 179.77],
      ['props', 'frontier-layout-route-north-ravine-works-52#1', 1115, 915, 1083.2, 870.13],
      ['props', 'regional-handoff-1#1', 1161.82, 1541.82, 1209.12, 1513.75],
      ['props', 'public-lantern-frontier-0#1', 475, 570, 524.71, 593.54],
      ['props', 'frontier-poppy-1#1', 708.43, 292.78, 664.09, 260.24],
      ['props', 'frontier-poppy-3#1', 550, 1405, 523.87, 1356.61],
      ['props', 'frontier-poppy-4#1', 1032.78, 1621.57, 981.69, 1641.94],
      ['props', 'frontier-poppy-6#1', 381.66, 2024.72, 344.96, 2065.68],
      ['props', 'frontier-poppy-15#1', 3030, 2180, 3075.44, 2210.99],
      ['props', 'frontier-poppy-17#1', 3130, 3095, 3166.18, 3136.42],
      ['npcs', 'supplier#1', 720, 420, 762.01, 244.97],
      ['npcs', 'recruiter#1', 385, 650, 350.82, 693.09],
      ['npcs', 'board#1', 550, 420, 569.88, 241.1],
      ['npcs', 'minor#1', 1100, 1100, 985.21, 1093.11],
    ],
    crown: [
      ['props', 'aesthetic-nature-49#1', 895, 2437, 822.04, 2480.61],
      ['props', 'aesthetic-nature-65#1', 1554.07, 3041, 1500.65, 3054.09],
      ['props', 'crown-layout-route-levy-road-19#1', 278.9, 1563.14, 242.97, 1521.49],
      ['props', 'crown-layout-route-levy-road-20#1', 245, 1665, 201.28, 1698.37],
      ['props', 'regime-banner-crown-5#1', 300, 1530, 263.25, 1489.08],
      ['props', 'settlement-major-0#1', 180, 230, 144.51, 152.76],
      ['props', 'settlement-major-1#1', 400, 100, 1040, 100],
      ['props', 'settlement-major-2#1', 1040, 230, 1101.96, 171.81],
      ['props', 'settlement-major-3#1', 1040, 550, 1511.41, 640.4],
      ['props', 'settlement-major-5#1', 600, 1400, 120, 1800],
      ['props', 'settlement-major-6#1', 1040, 1490, 1446.29, 1349.19],
      ['props', 'settlement-major-7#1', 1040, 1000, 1455.27, 1240.73],
      ['props', 'settlement-major-8#1', 120, 360, 1200, 240],
      ['props', 'settlement-minor-0#1', 740, 1870, 620, 1430],
      ['props', 'settlement-minor-1#1', 1020, 2140, 1491.3, 2049.05],
      ['props', 'settlement-minor-2#1', 740, 2460, 260, 2380],
      ['props', 'settlement-minor-3#1', 968.34, 3024.72, 896.62, 3336.58],
      ['props', 'settlement-minor-4#1', 1020, 2460, 1260, 3060],
      ['props', 'settlement-minor-5#1', 680, 2040, 253.36, 1986.36],
      ['props', 'crown-layout-labor-quarter-0#1', 180, 550, 125.02, 548.67],
      ['props', 'aesthetic-town-0#1', 180, 710, 116.93, 653.02],
      ['props', 'aesthetic-town-1#1', 976.36, 1196.36, 953.65, 1146.27],
      ['props', 'aesthetic-town-3#1', 460, 920, 512.01, 902.12],
      ['props', 'aesthetic-town-4#1', 320, 610, 267.82, 627.39],
      ['props', 'aesthetic-town-5#1', 180, 810, 145.39, 852.75],
      ['props', 'aesthetic-town-6#1', 320, 840, 313.18, 894.58],
      ['props', 'aesthetic-hamlet-8#1', 650, 1820, 637.54, 1873.57],
      ['props', 'aesthetic-hamlet-10#1', 960, 2010, 982.45, 1959.79],
      ['props', 'aesthetic-hamlet-12#1', 640, 2250, 589.59, 2228],
      ['props', 'world-life-civilian-0#1', 290, 700, 191.39, 640.83],
      ['props', 'world-life-civilian-1#1', 1040, 1140, 1005.13, 1030.41],
      ['props', 'world-life-civilian-2#1', 180, 1560, 96.3, 1545.18],
      ['props', 'world-life-civilian-4#1', 790, 1560, 741.24, 1534.56],
      ['props', 'crown-layout-route-frontier-return-16#1', 820, 150, 977.8, 63.41],
      ['props', 'crown-layout-route-frontier-return-18#1', 740, 310, 761.81, 259.51],
      ['props', 'public-lantern-crown-1#1', 900, 1980, 797.73, 2032.6],
      ['npcs', 'recruiter#1', 600, 1100, 523.7, 1013.96],
      ['npcs', 'board#1', 600, 750, 520.06, 667.33],
      ['npcs', 'rest#1', 600, 550, 645.76, 580.51],
      ['npcs', 'minor#1', 1030, 1840, 1251.99, 1993.69],
    ],
  };
  const dev233CrownLinks = [
    [350, 600, 400, 600, 5, 120.71],
    [875, 1825, 875, 1800, 3, 25],
    [1130, 1220, 1225, 1220, 5, 112.07],
    [1040, 380, 840, 380, 5, 231.62],
  ];
  function install(Campaign, { D, R, dungeonIds, classes }) {
    // Keep the population generator on its original authored anchors. The
    // final wetland pass relocates those same actors, including rare roles.
    // Greenwood configures its layout and replaces its coordinate pairs after
    // World.install. Only shadow the Marches slots, keeping later updates live.
    R = Object.assign(Object.create(R),{sites:R.legacySites,harbors:{...R.harbors,march:R.legacyHarbor}});
    const baseline = (a,p)=>{
      const values=a.slice();
      values[1]=p;
      Object.defineProperty(values,0,{get:()=>a[0],enumerable:true});
      return values;
    };
    D = {...D, regions:baseline(D.regions,{...D.regions[1],size:3000}),
      minors:baseline(D.minors,[1050,500]),ports:baseline(D.ports,[1770,2860]),
      entrances:baseline(D.entrances,[500,2350]),fields:baseline(D.fields,[2180,1120])};
    // Preserve historical scenery, road and enemy generation before the final move.
    const generationPorts = D.ports.map((p, i) => D.regions[i].id === 'frontier' ? [3100, 500] : p);
    // Roster lookups are frequent during AI/render observation. Homes are
    // normally fixed; reuse their geometric distance, never the mutable roster
    // eligibility/order/roles. Reassignment of a home invalidates immediately.
    const crownPostDistances = new WeakMap();
    // Native enemy order is saved, including dead slots. Never regroup the
    // survivors or use absolute enemy IDs (which depend on discovery order).
    const mixedFields = new WeakSet();
    const fieldRanks = new Map();
    const nativeTypes = new Map(D.species.flat().map(row => [row[0], row]));
    for (const [family, pairs] of Object.entries({
      thorn: [1], mire: [0, 1, 2], ridge: [1, 3], warlord: [0, 1, 2, 3, 4],
    })) {
      for (const pair of pairs) fieldRanks.set('field-' + family + '-guard-pair-' + pair,
        [family === 'warlord' ? 'orc' : 'melee', null]);
    }
    // null preserves the original local marksman, including hybrid profiles.
    fieldRanks.set('stronghold-raider-drill-redoubt-0', ['orc', null, null, null]);
    fieldRanks.set('frontier-pack-7', ['orc', null]);
    fieldRanks.set('frontier-pack-9', ['orc', 'orc', 'orc', null]);
    const shield = { ancestry: 'crownguard' }, orc = { ancestry: 'orc' },
      ogre = { ancestry: 'ogre' }, archer = { ancestry: 'archer', ranged: true };
    const mounted = { ancestry: 'wolf', ranged: true };
    const orcMarksman = { ancestry: 'orc', ranged: true };
    const goblinMarksman = { ancestry: 'goblin', ranged: true };
    fieldRanks.set('frontier-pack-11', [orc, orc, mounted, mounted]);
    fieldRanks.set('frontier-pack-13', [orc, orc, ogre, archer]);
    for (const pair of [3, 5]) fieldRanks.set('field-cindermaw-guard-pair-' + pair, [shield, orcMarksman]);
    const shieldMarksman = { ancestry: 'crownguard', ranged: true };
    fieldRanks.set('stronghold-crown-field-barracks-hold-0', [shield, shield, shieldMarksman, shieldMarksman]);
    fieldRanks.set('stronghold-crown-toll-redoubt-0', [shield, shield, goblinMarksman]);
    fieldRanks.set('crown-pack-9', [shield, shield, ogre, { ancestry: 'ogre', ranged: true }, archer]);
    fieldRanks.set('crown-pack-11', [orc, orc, { ancestry: 'goblin' }, goblinMarksman, archer]);

    // Foundry posts use the same Crown ranks as the capital. Keep native
    // pack IDs and saved slot order, including fallen soldiers. The first
    // four slots also seed a mixed relief wave.
    fieldRanks.set('side-crown-foundry-pack-0', [shield, orc, archer]);
    fieldRanks.set('side-crown-foundry-pack-1', [shieldMarksman, orc, ogre]);
    fieldRanks.set('side-crown-foundry-pack-2', [shield, goblinMarksman, orcMarksman]);
    fieldRanks.set('side-crown-foundry-pack-3', [ogre, shieldMarksman, archer]);
    fieldRanks.set('side-crown-foundry-pack-4', [{ ancestry: 'goblin' }, orcMarksman]);

    function militaryLabel(e) {
      if (e.mountedCrownRider && e.ranged) return 'Crown direwolf mounted archer';
      return 'Crown ' + (e.crownAncestry === 'crownguard' ? 'shield' : e.crownAncestry) +
        (e.ranged ? ' marksman' : ' guard');
    }
    function fieldFormations(game, z) {
      if (mixedFields.has(z) || game.peace) return;
      mixedFields.add(z);
      const slots = new Map();
      for (const e of z.enemies) {
        const ranks = fieldRanks.get(e.pack);
        if (!ranks) {
          // Restored riders keep their posts even when roster selection is
          // skipped after the Ironroot relocation.
          if (e.crownTroop && e.forcedRole) reconcileFieldScaling(game, z, e);
          continue;
        }
        if (e.form !== 'normal' || e.summon || e.type !== 'mob') continue;
        const i = slots.get(e.pack) || 0;
        slots.set(e.pack, i + 1);
        const rank = ranks[i];
        if (!rank || (e.neutral && !e.surrendered)) continue;
        if (typeof rank === 'string') {
          const species = rank === 'melee' ? e.species : rank;
          [e.species, e.name, e.icon] = nativeTypes.get(species);
          if (e.guard) e.name += ' guardian';
        } else {
          // Frontier troops use their real species. Capital troops retain
          // the regional Crown soldier type with its established ancestry.
          if (z.id === 'frontier') [e.species, , e.icon] = nativeTypes.get(rank.ancestry);
          e.crownTroop = true;
          e.crownAncestry = rank.ancestry;
          if (rank === mounted) e.mountedCrownRider = true;
        }
        e.forcedRole = rank.ranged ? 'ranged' : 'melee';
        // A surrendered slot stays neutral until its own return timer expires.
        const neutral = e.neutral;
        try {
          e.neutral = false;
          reconcileMilitaryRole(game, z, e, i);
        } finally {
          e.neutral = neutral;
        }
        if (e.crownTroop) e.name = militaryLabel(e);
        if (!e.ranged) {
          e.rangedAim = null;
          delete e.projectileSlow;
          delete e.hybridSelfHeal;
          delete e.hybridSelfHealCd;
        }
        reconcileFieldScaling(game, z, e);
      }
    }
    // Rebuild from the final role, including saves that had both old multipliers.
    function reconcileFieldScaling(game, z, e) {
      if (e.ranged ? e.meleeBalanceVersion : e.rangedBalanceVersion)
        game.ordinaryPopulation(z, e);
    }
    const crownLineages = ['crownguard', 'goblin', 'orc', 'archer', 'ogre'];
    const crownAnchors = {
      highlands: [
        [1050, 1360],
        [1850, 1160],
        [2950, 720],
      ],
      frontier: [
        [155, 615],
        [2600, 1650],
        [3000, 2700],
        [1700, 1250],
      ],
      crown: [
        [720, 900],
        [2580, 900],
        [3050, 2320],
        [3200, 2860],
      ],
    };
    function reconcileMilitaryRole(game, z, e, index) {
      // Reapply only when configureEnemy's exact forced-role outputs differ.
      if (e.type !== 'mob' || e.summon || e.neutral) return;
      if (
        e.forcedRole === 'ranged' &&
        e.ranged === true &&
        e.shotRange === 280 &&
        e.shotSpeed === (e.species === 'wraith'
          ? R.projectileFlight.ordinaryDefault.spectral
          : R.projectileFlight.ordinaryDefault.arrow) &&
        e.projectileStyle === (e.species === 'wraith' ? 'spectral' : 'arrow')
      )
        return;
      if (
        e.forcedRole === 'melee' &&
        e.ranged === false &&
        !Object.hasOwn(e, 'hybrid') &&
        !Object.hasOwn(e, 'shotRange') &&
        !Object.hasOwn(e, 'shotSpeed') &&
        !Object.hasOwn(e, 'projectileStyle')
      )
        return;
      const wasRanged = !!e.ranged;
      game.configureEnemy(e, index);
      if (e.guard && e.guardianBalanceVersion === 4 && wasRanged !== !!e.ranged)
        game.guardianPopulation(z, e);
      // Later layout changes can also switch a distance-selected post.
      reconcileFieldScaling(game, z, e);
    }
    const clone = (x) => JSON.parse(JSON.stringify(x)),
      clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
      dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
      originalDepartureRegion = (id) => ['vale', 'highlands', 'frontier'].includes(id);
    class World {
      ensureCriticalCodex(z) {
        // Historical v4 rooms may already exist before this mechanic.
        // Reconcile only the missing authored book; never rebuild the room.
        const def = R.criticalCodices?.[z?.id],
          id = 'critical-codex-' + z?.id;
        if (!def || z.npcs.some((n) => n.id === id)) return false;
        const point = this.safe(def.x, def.y, z.id);
        z.npcs.push({
          id,
          kind: 'critical-codex',
          sideCodex: z.id,
          name: def.name,
          nameEs: def.nameEs,
          x: point.x,
          y: point.y,
          icon: '📖',
          presentation: 'critical-codex',
        });
        return true;
      }
      citadelFixtures(z) {
        z.props = z.props.filter(p=>!/^decor-\d+$|^owner-occupied-light-citadel-/.test(p.id));
        for(const p of R.citadelPlan.fixtures) z.props.push({...p});
      }
      migrateCitadel(z,space) {
        // Move existing records once, before restore validates their positions.
        // Never rebuild the roster here. A cleared floor stays cleared.
        this.citadelFixtures(z);
        delete z.ownerOccupiedEnvironmentVersion;
        const move = (p,target) => {
          if(!p)return;
          if(!target){
            try { target=this.safe(p.x*space.scale,p.y*space.scale,z.id); }
            catch { target=space.exit; }
          }
          p.x=target.x;p.y=target.y;
          delete p.path;delete p.pathTarget;delete p.idleWanderTarget;
        };
        const native=z.enemies.filter(e=>e.guard&&e.form==='normal'&&!e.summon&&
          !e.reinforcement&&!e.awakenedGuard).sort((a,b)=>this.idOrder(a,b));
        for(const e of z.enemies){
          const boss=e.family==='citadel'&&e.type==='boss';
          const post=boss?space.boss:R.dungeonGuardFormations.citadel[native.indexOf(e)];
          move(e,post);
          e.home={x:e.x,y:e.y};
          if(boss&&e.board){
            // Preserve the saved beat on the largest legal court at command.
            for(const size of [112,96,80,64]){
              const board={...e.board,...space.boss,size};
              if(this.sentinelValidBoard(e,board,z.id)){e.board=board;break}
            }
          }
        }
        for(const n of z.npcs)move(n,n.kind==='cage'?space.captive:
          n.id==='veyra-private-quarters'?{x:2028,y:2580}:space[n.kind]);
        for(const p of [...z.nodes,...z.buildings])move(p);
        for(const p of this.s.loot||[])if(p.zone===z.id)move(p);
        for(const [id,w] of Object.entries(this.s.pending||{})){
          if((id===z.id||w.zone===z.id)&&w.base){
            move(w.base,w.base.type==='boss'?space.boss:null);
            w.base.home={x:w.base.x,y:w.base.y};
          }
        }
        if(this.s.zone===z.id){
          const entry=Math.hypot(this.hero.x-120,this.hero.y-140)<140;
          move(this.hero,entry?space.exit:null);
          for(const [i,u] of this.activeParty().entries())
            move(u,this.safe(this.hero.x+35*(i%3-1),this.hero.y+40+35*Math.floor(i/3),z.id));
        }
        z.dungeonSpaceVersion=space.version;
      }
      migrateLookout(z,space) {
        const plan=R.dungeonArchitecture.abyss;
        // Draft floor v2 has the same landmarks. Preserve the interception
        // stage, carried worker, living defenders and their distinct homes.
        if (z.dungeonSpaceVersion === 2) {
          const moved = new Set();
          const resize = p => {
            if (!p || moved.has(p)) return;
            moved.add(p);
            p.x *= space.scale;
            p.y *= space.scale;
            delete p.path;
            delete p.pathTarget;
            delete p.idleWanderTarget;
            if (p.home) resize(p.home);
          };
          for (const list of [z.enemies,z.npcs,z.props,z.nodes,z.buildings])
            for (const p of list) resize(p);
          for (const p of this.s.loot || []) if (p.zone === z.id) resize(p);
          for (const [id,w] of Object.entries(this.s.pending || {}))
            if (id === z.id || w.zone === z.id) resize(w.base);
          if (this.s.zone === z.id) {
            resize(this.hero);
            for (const u of this.activeParty()) resize(u);
          }
          z.dungeonSpaceVersion = space.version;
          return;
        }
        // Transfer progress by destination, never by a uniform scale across
        // the new gorge. Keep nearby party members on the same rim.
        const oldScale=z.dungeonSpaceVersion===1 ? 1 : 1.1;
        const landmarks=[
          [120,140,1460,3260],[400,430,-90,800],[740,570,690,1180],
          [1122,676,983,1550],[748,1188,-944,1750],[949,1095,-710,2150],
          [1320,1397,-915,2300],[1276,1221,411,2840],[1440,925,0,2750],
        ];
        const relocate=p=>{
          const x=p.x*oldScale,y=p.y*oldScale;
          const distance=([a,b])=>(a-x)**2+(b-y)**2;
          const [a,b,u,v]=landmarks.reduce((best,l)=>distance(l)<distance(best)?l:best);
          const origin=plan.world(u,v);
          const offset={x:origin.x+x-a,y:origin.y+y-b};
          return plan.contains(offset.x,offset.y,42)?offset:origin;
        };
        const move=(p,target)=>{
          if(!p)return;
          const {x,y}=target||relocate(p);
          p.x=x;p.y=y;
          delete p.path;delete p.pathTarget;delete p.idleWanderTarget;
        };
        const native=z.enemies.filter(e=>e.guard&&e.form==='normal'&&!e.summon&&
          !e.reinforcement&&!e.awakenedGuard).sort((a,b)=>this.idOrder(a,b));
        for(const e of z.enemies){
          const post=e.family==='abyss'&&e.type==='boss'?space.boss:
            R.dungeonGuardFormations.abyss[native.indexOf(e)];
          move(e,post);
          e.home={x:e.x,y:e.y};
        }
        for(const n of z.npcs)move(n,n.kind==='cage'?space.captive:space[n.kind]);
        z.props=z.props.filter(p=>!p.id?.startsWith('owner-occupied-light-abyss-'));
        delete z.ownerOccupiedEnvironmentVersion;
        for(const p of z.props){
          const row=R.dungeonDecor.abyss[/^decor-(\d+)$/.exec(p.id)?.[1]];
          move(p,row?{x:row[0],y:row[1]}:null);
        }
        for(const p of [...z.nodes,...z.buildings])move(p);
        for(const p of this.s.loot||[])if(p.zone===z.id)move(p);
        for(const [id,w] of Object.entries(this.s.pending||{})){
          if((id===z.id||w.zone===z.id)&&w.base){
            move(w.base,w.base.type==='boss'?space.boss:null);
            w.base.home={x:w.base.x,y:w.base.y};
          }
        }
        if(this.s.zone===z.id){
          move(this.hero);
          for(const [i,u] of this.activeParty().entries()){
            const x=this.hero.x+35*(i%3-1),y=this.hero.y+40+35*Math.floor(i/3);
            move(u,plan.contains(x,y,24)?{x,y}:this.hero);
          }
        }
        z.dungeonSpaceVersion=space.version;
      }
      dungeonSpaceLayout(z) {
        const space = R.dungeonSpace?.[z.id];
        if (!space || z.dungeonSpaceVersion === space.version) return;
        if (z.id === 'mine') {
          // Preserve identities, progression and any legal in-flight positions.
          z.props = z.props.filter(p=>!p.ownerPracticalLight);
          delete z.ownerOccupiedEnvironmentVersion;
          for(const [j,[x,y,structure]] of R.dungeonDecor.mine.entries()){
            const p=z.props.find(p=>p.id==='decor-'+j);
            if(p)Object.assign(p,{x,y,structure});
          }
          const relocate = (p,r=15) => {
            if (!p) return;
            delete p.path;
            delete p.pathTarget;
            delete p.idleWanderTarget;
            if(!this.blocked(p.x,p.y,z.id,r))return;
            for(let d=20;d<=360;d+=20)for(let i=0;i<16;i++){
              const x=p.x+d*Math.cos(i*Math.PI/8),y=p.y+d*Math.sin(i*Math.PI/8);
              if(!this.blocked(x,y,z.id,r)){Object.assign(p,{x,y});return}
            }
            Object.assign(p,space.exit);
          };
          // A complete old roster has stable ID order. Partial rosters retain
          // their own legal positions until the normal entry staging pass.
          const native=z.enemies.filter(e=>e.guard && e.form==='normal' &&
            !e.summon && !e.reinforcement && !e.awakenedGuard).sort((a,b)=>this.idOrder(a,b));
          const posts=R.dungeonGuardFormations.mine;
          if(native.length===posts.length)for(const [i,e] of native.entries()){
            const {x,y}=posts[i];
            e.home={x,y};
            if(e.hp>0 && !e.surrendered && !e.aggro && !e.returning &&
              !e.telegraph && !e.motion && e.hpTarget==null &&
              (this.s.zone!==z.id || Math.hypot(this.hero.x-x,this.hero.y-y)>100))
              Object.assign(e,{x,y});
          }
          for(const e of z.enemies){
            relocate(e,this.actorRadius(e));
            relocate(e.home,this.actorRadius(e));
          }
          for(const p of [...z.nodes,...z.buildings])relocate(p);
          for(const p of this.s.loot||[])if(p.zone===z.id)relocate(p);
          for(const [id,w] of Object.entries(this.s.pending||{})){
            if((id===z.id||w.zone===z.id)&&w.base){
              relocate(w.base);
              relocate(w.base.home);
            }
          }
          if(this.s.zone===z.id){
            for(const u of [this.hero,...this.activeParty()])relocate(u,this.actorRadius(u));
          }
          z.dungeonSpaceVersion=space.version;
          return;
        }
        if(z.id==='citadel')return this.migrateCitadel(z,space);
        if(z.id==='abyss')return this.migrateLookout(z,space);
      }
      dungeonBossHome(id = this.s.zone) {
        return (
          R.interiorEncounterLayout?.[id]?.boss ||
          R.dungeonSpace?.[id]?.boss || { x: 1160, y: 1110 }
        );
      }
      defenderEncounterLayout(z) {
        const cfg = R.interiorEncounterLayout?.[z.id];
        if (!cfg || z.defenderLayoutVersion === cfg.version) return;
        const exit = z.npcs.find((n) => n.kind === 'exit');
        if (exit && cfg.entry) Object.assign(exit, cfg.entry);
        let deferred = false;
        const place = (e, point) => {
          if (!e || e.defenderHomeVersion === cfg.version) return;
          // Let an ongoing cast, movement or return finish at its current anchor.
          // Dead records keep their state; the new home is used by later returns.
          if (
            e.hp > 0 &&
            (e.aggro || e.returning || e.telegraph || e.motion || e.sequence?.length)
          ) {
            deferred = true;
            return;
          }
          if (this.blocked(point.x, point.y, z.id, this.actorRadius(e))) {
            deferred = true;
            return;
          }
          if (
            e.hp > 0 &&
            this.s.zone === z.id &&
            [this.hero, ...this.activeLivingParty()].some(
              (u) => dist(u, point) < this.actorRadius(e) + this.actorRadius(u) + 8,
            )
          ) {
            deferred = true;
            return;
          }
          e.home = { ...point };
          if (e.hp > 0) Object.assign(e, point);
          delete e.path;
          delete e.pathTarget;
          delete e.idleWanderTarget;
          e.defenderHomeVersion = cfg.version;
        };
        if (cfg.boss)
          for (const e of z.enemies.filter((e) => e.type === 'boss' && e.family === z.id))
            place(e, cfg.boss);
        if (cfg.captain)
          for (const e of z.enemies.filter((e) => e.roomCaptain && !e.summon && !e.reinforcement))
            place(e, cfg.captain);
        if (cfg.guards) {
          const guards = z.enemies
            .filter(
              (e) =>
                e.guard &&
                e.form === 'normal' &&
                e.type !== 'boss' &&
                !e.summon &&
                !e.reinforcement &&
                !e.awakenedGuard,
            )
            .sort((a, b) => this.idOrder(a, b));
          for (const index of cfg.guards) {
            const post = (R.dungeonGuardFormations[z.id] || R.treasuryGuardFormations[z.id])[index];
            if(z.id==='mine'){
              if(guards.length!==R.dungeonGuardFormations.mine.length)continue;
              guards[index].pack='mine-'+post.group;
            }
            place(guards[index], { x: post.x, y: post.y });
          }
        }
        if (!deferred) z.defenderLayoutVersion = cfg.version;
      }
      frontierEdgeRedistribution(z) {
        const cfg = R.frontierEdgeLayout;
        if (z.id !== 'frontier') return;
        if (z.frontierEdgeVersion === cfg.version) {
          this.frontierEdgeFinish(z);
          return;
        }
        const oldZone = this.s.zone,
          originalProps = z.props,
          nature = new Set(cfg.nature),
          isNature = (p) =>
            nature.has(p.structure) || (!p.structure && ['🌲', '🌳', '🪨'].includes(p.icon)),
          group = (p) =>
            p.frontierDistrict ||
            p.stronghold ||
            p.regionalDistrict ||
            String(p.id || '').replace(/-\d+$/, ''),
          groups = new Map(cfg.groups.map((g) => [g.id, g])),
          moving = originalProps.filter(
            (p) =>
              !isNature(p) &&
              (groups.has(group(p)) ||
                cfg.moves.some((m) => m.id === p.id && m.structure === p.structure)),
          ),
          blocked = this.blocked;
        this.s.zone = z.id;
        try {
          // Work on the same records; never regenerate forests, quest sites or
          // player constructions. Occupied plots in older saves get local alternatives.
          z.props = originalProps.filter((p) => !moving.includes(p));
          const roadDistance = (p) =>
            Math.min(
              Infinity,
              ...z.roads.flatMap((road) =>
                road.slice(1).map((q, i) => this.distanceToSegment(p, road[i], q)),
              ),
            );
          for (const p of moving) {
            const exact = cfg.moves.find((m) => m.id === p.id && m.structure === p.structure),
              g = groups.get(group(p)),
              raw = exact
                ? { x: exact.after[0], y: exact.after[1] }
                : { x: p.x + g.to[0] - g.from[0], y: p.y + g.to[1] - g.from[1] },
              margin = p.r ? p.r + 34 : 45,
              clear = (q) =>
                q.x > 100 + margin &&
                q.y > 100 + margin &&
                q.x < 3300 - margin &&
                q.y < 3300 - margin &&
                !blocked.call(this, q.x, q.y, z.id, Math.max(18, p.r || 0)) &&
                roadDistance(q) > margin + 12 &&
                !z.npcs.some((n) => dist(n, q) < 85 + margin * 0.3) &&
                !z.nodes.some((n) => dist(n, q) < 65 + margin * 0.3) &&
                !z.buildings.some((n) => dist(n, q) < 85 + margin * 0.3) &&
                !z.enemies.some((e) => e.hp > 0 && dist(e, q) < (p.r || 0) + 40) &&
                !z.props.some(
                  (n) => dist(n, q) < (isNature(n) ? 44 : 42) + (p.r || 0) + (n.r || 0),
                );
            let chosen;
            for (const radius of [0, 35, 70, 105, 140, 180, 225, 270]) {
              for (let j = 0; j < (radius ? 24 : 1); j++) {
                const q = {
                  x: raw.x + Math.cos((j * Math.PI) / 12) * radius,
                  y: raw.y + Math.sin((j * Math.PI) / 12) * radius,
                };
                if (clear(q)) {
                  chosen = q;
                  break;
                }
              }
              if (chosen) break;
            }
            if (chosen) Object.assign(p, chosen);
            z.props.push(p);
          }
          z.props = originalProps;
          // Route through the final structures, with shoulders wide enough for
          // normal traffic. Existing road and scenery versions remain untouched.
          const goals = [
            ...cfg.groups.map((g) => ({ x: g.to[0], y: Math.min(3220, g.to[1] + 175) })),
            ...cfg.homes.map(([x, y]) => ({ x, y })),
          ];
          this.blocked = function (x, y, zone, radius = 15, terrainOnly = false) {
            return blocked.call(this, x, y, zone, Math.max(radius, 30), terrainOnly);
          };
          for (const goal of goals) {
            const starts = z.roads
                .flat()
                .filter((p) => !this.blocked(p.x, p.y, z.id, 30))
                .sort((p, q) => dist(p, goal) - dist(q, goal))
                .slice(0, 8),
              candidates = [goal];
            for (const radius of [60, 120])
              for (let j = 0; j < 12; j++)
                candidates.push({
                  x: goal.x + Math.cos((j * Math.PI) / 6) * radius,
                  y: goal.y + Math.sin((j * Math.PI) / 6) * radius,
                });
            let road = [];
            for (const target of candidates) {
              if (this.blocked(target.x, target.y, z.id, 30)) continue;
              for (const start of starts) {
                road = this.route(start, target, { road: true });
                if (road.length) break;
              }
              if (road.length) break;
            }
            if (road.length) z.roads.push(road);
          }
          z.frontierEdgeVersion = cfg.version;
        } finally {
          z.props = originalProps;
          this.blocked = blocked;
          this.s.zone = oldZone;
        }
        this.frontierEdgeFinish(z);
      }
      frontierEdgeFinish(z) {
        const cfg = R.frontierEdgeLayout.finish;
        if (z.frontierVisualVersion === cfg.version) return;
        const oldZone = this.s.zone,
          blocked = this.blocked;
        this.s.zone = z.id;
        try {
          for (const row of cfg.moves) {
            const p = z.props.find((p) => p.id === row.id && p.structure === row.structure);
            if (!p) continue;
            let chosen;
            for (const radius of [0, 35, 70, 105, 140, 180]) {
              for (let j = 0; j < (radius ? 24 : 1); j++) {
                const q = {
                  x: row.to[0] + Math.cos((j * Math.PI) / 12) * radius,
                  y: row.to[1] + Math.sin((j * Math.PI) / 12) * radius,
                };
                if (
                  this.blocked(q.x, q.y, z.id, 26) ||
                  z.props.some((n) => n !== p && dist(n, q) < 65 + (n.r || 0)) ||
                  z.buildings.some((n) => dist(n, q) < 120) ||
                  z.nodes.some((n) => dist(n, q) < 85) ||
                  z.npcs.some((n) => dist(n, q) < 100) ||
                  z.enemies.some((n) => n.hp > 0 && dist(n, q) < 70)
                )
                  continue;
                if (
                  z.roads.some((road) =>
                    road.slice(1).some((b, i) => this.distanceToSegment(q, road[i], b) < 75),
                  )
                )
                  continue;
                chosen = q;
                break;
              }
              if (chosen) break;
            }
            if (chosen) Object.assign(p, chosen);
          }
          this.blocked = function (x, y, zone, radius = 15, terrainOnly = false) {
            return blocked.call(this, x, y, zone, Math.max(30, radius), terrainOnly);
          };
          const goal = { x: cfg.approach[0], y: cfg.approach[1] },
            starts = z.roads
              .flat()
              .filter((p) => !this.blocked(p.x, p.y, z.id, 30))
              .sort((a, b) => dist(a, goal) - dist(b, goal));
          for (const start of starts.slice(0, 8)) {
            const road = this.route(start, goal, { road: true });
            if (road.length) {
              z.roads.push(road);
              break;
            }
          }
          z.frontierVisualVersion = cfg.version;
        } finally {
          this.blocked = blocked;
          this.s.zone = oldZone;
        }
      }
      frontierTownServices(z) {
        const cfg = R.frontierSceneLayout;
        if (z.id !== 'frontier' || z.frontierSceneVersion !== cfg.version) return;
        for (const [id, xy] of Object.entries(z.frontierTownPlacements || cfg.npcs)) {
          const n = z.npcs.find((n) => n.id === id);
          if (n) Object.assign(n, { x: xy[0], y: xy[1] });
        }
      }
      frontierSceneComposition(z) {
        const cfg = R.frontierSceneLayout;
        if (z.id !== 'frontier' || z.frontierSceneVersion === cfg.version) return;
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const at = (xy) => ({ x: xy[0], y: xy[1] }),
            nature = new Set(R.frontierEdgeLayout.nature),
            natural = (p) => nature.has(p.structure) || /^forest-/.test(p.id || ''),
            planned = new Set(Object.keys(cfg.props)),
            moving = z.props.filter((p) => planned.has(p.id)),
            clearPlot = (q, p, margin = 35) =>
              !this.blocked(q.x, q.y, z.id, Math.max(15, p.r || 0), true) &&
              !z.buildings.some((b) => dist(q, b) < 160 + (p.r || 0)) &&
              (!(p.r > 0) ||
                oldZone !== z.id ||
                ![this.hero, ...this.activeLivingParty()].some((u) => dist(q, u) < p.r + 45)) &&
              !z.nodes.some((n) => dist(q, n) < 65 + (p.r || 0)) &&
              !z.enemies.some(
                (e) =>
                  e.hp > 0 &&
                  (dist(q, e.home || e) < 85 + (p.r || 0) || dist(q, e) < 65 + (p.r || 0)),
              ) &&
              !z.props.some(
                (n) => n !== p && !natural(n) && dist(q, n) < (p.r || 0) + (n.r || 0) + margin,
              ),
            choose = (raw, p, extra = () => true) => {
              for (const radius of [0, 45, 90, 135, 180, 240, 300])
                for (let j = 0; j < (radius ? 16 : 1); j++) {
                  const q = {
                    x: raw.x + Math.cos((j * Math.PI) / 8) * radius,
                    y: raw.y + Math.sin((j * Math.PI) / 8) * radius,
                  };
                  if (clearPlot(q, p) && extra(q)) return q;
                }
              return null;
            };
          // Preserve stable records and player constructions; fixed plots replace
          // independent radial searches that broke the original scene groups.
          z.props = z.props.filter((p) => !planned.has(p.id));
          for (const p of moving.sort((a, b) => (b.r || 0) - (a.r || 0))) {
            const q = choose(at(cfg.props[p.id]), p);
            if (q) Object.assign(p, q);
            z.props.push(p);
          }
          // Trim only the old northwest street fragments. Keep all regional
          // roads beyond the town boundary and reconnect each exact exit.
          const outside = [],
            gates = [];
          for (const road of z.roads) {
            let part = [];
            const flush = () => {
              if (part.length > 1) outside.push(part);
              part = [];
            };
            for (let j = 1; j < road.length; j++) {
              const a = road[j - 1],
                b = road[j],
                cuts = [0, 1];
              if (b.x !== a.x) cuts.push((1170 - a.x) / (b.x - a.x));
              if (b.y !== a.y) cuts.push((1500 - a.y) / (b.y - a.y));
              const ts = [...new Set(cuts.filter((t) => t >= 0 && t <= 1))].sort((a, b) => a - b);
              const point = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
              for (let k = 1; k < ts.length; k++) {
                const mid = point((ts[k - 1] + ts[k]) / 2),
                  p = point(ts[k - 1]),
                  q = point(ts[k]);
                if (mid.x <= 1170 && mid.y <= 1500) {
                  flush();
                  continue;
                }
                if (!part.length) part.push(p);
                part.push(q);
                for (const p of [point(ts[k - 1]), q])
                  if (
                    (Math.abs(p.x - 1170) < 0.001 && p.y <= 1500) ||
                    (Math.abs(p.y - 1500) < 0.001 && p.x <= 1170)
                  )
                    gates.push(p);
              }
            }
            flush();
          }
          z.roads = [
            ...outside,
            ...cfg.streets.map((r) => r.map(at)),
            [
              { x: 450, y: 1450 },
              { x: 450, y: 1690 },
              { x: 260, y: 1690 },
            ],
          ];
          for (const gate of gates) {
            const near = this.nearestRoadPoint({ roads: cfg.streets.map((r) => r.map(at)) }, gate);
            if (near && dist(near, gate) > 0.1) z.roads.push([near, gate]);
          }
          const shoreMargin = (p) =>
            /house|workshop|watchpost|well/.test(p.structure || '')
              ? 160
              : /tree|willow|birch/.test(p.structure || '') || /^forest-/.test(p.id || '')
                ? 105
                : /grass|scrub|poppies|ash-patch|garden/.test(p.structure || '')
                  ? 45
                  : 95;
          // Preserve the ravine as open space. Fort walls have an intentional
          // defensive relationship with it; loose domestic/work props do not.
          for (const p of z.props) {
            if (p.stronghold && /wall|gate/.test(p.structure || '')) continue;
            const [lo, hi] = R.channelBanks(3, p.y),
              margin = shoreMargin(p);
            if (p.x <= lo - margin || p.x >= hi + margin) continue;
            const side = p.x < (lo + hi) / 2 ? -1 : 1,
              raw = { x: (side < 0 ? lo : hi) + side * (margin + 35), y: p.y };
            const q = choose(raw, p, (q) => {
              const [l, r] = R.channelBanks(3, q.y);
              return (
                (q.x < l - margin || q.x > r + margin) &&
                this.distanceToRoad(z, q) > Math.max(45, (p.r || 0) + 55)
              );
            });
            if (q) Object.assign(p, q);
          }
          const shoreClear = (q, p) => {
              const [l, r] = R.channelBanks(3, q.y),
                m = shoreMargin(p);
              return q.x < l - m || q.x > r + m;
            },
            projectedClash = (q, b) =>
              Math.abs((q.x - q.y - b.x + b.y) * 0.76) < 80 &&
              Math.abs((q.x + q.y - b.x - b.y) * 0.27) < 85;
          // Replant only nature conflicting with the new town streets/plots.
          // Outside this local clearing and river margins the old forest stays.
          for (const p of z.props.filter(natural)) {
            if (p.x > 1300 || p.y > 1740) continue;
            const roadClear = /tree|willow|birch/.test(p.structure || '') || p.r > 0 ? 100 : 50,
              needs =
                this.distanceToRoad(z, p) < roadClear ||
                moving.some((b) => !natural(b) && dist(p, b) < (b.r || 0) + 90) ||
                Object.values(cfg.npcs).some((xy) => dist(p, at(xy)) < 90);
            if (!needs) continue;
            const raw = { x: p.x, y: p.y },
              q = choose(
                raw,
                p,
                (q) =>
                  this.distanceToRoad(z, q) > roadClear &&
                  !moving.some((b) => dist(q, b) < (b.r || 0) + 100) &&
                  !Object.values(cfg.npcs).some((xy) => dist(q, at(xy)) < 100),
              );
            if (q) Object.assign(p, q);
          }
          z.frontierTownPlacements = {};
          // The original burned-forest cluster now falls inside the expanded
          // residential streets. Keep its trees as a woodland beyond town,
          // rather than scattering nineteen trunks among doors and front paths.
          let treeIndex = 0;
          for (const p of z.props.filter(
            (p) => /^forest-0-/.test(p.id || '') && p.x < 1300 && p.y < 1740,
          )) {
            const j = treeIndex++,
              raw = {
                x: 170 + (j % 5) * 210 + (j % 3) * 17,
                y: 1850 + Math.floor(j / 5) * 200 + (j % 4) * 19,
              },
              q = choose(
                raw,
                p,
                (q) =>
                  this.distanceToRoad(z, q) > 105 &&
                  shoreClear(q, p) &&
                  !z.props.some((n) => n !== p && natural(n) && dist(n, q) < 115),
              );
            if (q) Object.assign(p, q);
          }
          for (const [id, xy] of Object.entries(cfg.npcs)) {
            const raw = at(xy),
              q = choose(
                raw,
                { r: 0 },
                (q) => !z.props.some((p) => !p.decorative && dist(p, q) < (p.r || 0) + 45),
              );
            const target = q || this.safe(raw.x, raw.y, z.id);
            z.frontierTownPlacements[id] = [target.x, target.y];
          }
          z.frontierSceneVersion = cfg.version;
          this.frontierTownServices(z);
          z.footpaths ||= [];
          const doors = [
            ...moving.filter((p) => /house|workshop|well|market/.test(p.structure || '')),
            ...z.npcs.filter((n) => Object.hasOwn(cfg.npcs, n.id) && !n.id.startsWith('service-')),
          ];
          // All fronts face the camera: +x,+y puts their paths beyond the door,
          // rather than drawing an approach under the roof at the back.
          for (const p of doors) {
            const door = this.safe(p.x + 40, p.y + 40, z.id),
              near = this.nearestRoadPoint(z, door);
            if (!near || dist(near, door) < 15) continue;
            const route = this.route(near, door);
            if (route.length) z.footpaths.push([near, ...route]);
          }
          const hamlet = z.npcs.find((n) => n.id === 'minor');
          if (hamlet) {
            const near = this.nearestRoadPoint(z, hamlet.servicePoint || hamlet),
              door = this.safe(hamlet.x + 45, hamlet.y + 45, z.id);
            const route = near && this.route(near, door);
            if (route?.length) z.footpaths.push([near, ...route]);
          }
          // Thin only conflicts with the final footpaths, too: a newly added
          // doorstep path must not disappear beneath a retained tree or log.
          const walking = { roads: [...z.roads, ...z.footpaths] };
          for (const p of z.props.filter(natural)) {
            const nearby = doors.filter(
              (n) => /house|workshop|well/.test(n.structure || '') || n.kind === 'rest',
            );
            if (
              (p.x > 1300 || p.y > 1740 || this.distanceToRoad(walking, p) > 65) &&
              !nearby.some((n) => projectedClash(p, n))
            )
              continue;
            const q = choose(
              p,
              p,
              (q) =>
                this.distanceToRoad(walking, q) > 75 &&
                shoreClear(q, p) &&
                !nearby.some((n) => projectedClash(q, n)) &&
                !doors.some((n) => dist(n, q) < 110) &&
                !z.props.some((n) => n !== p && natural(n) && dist(n, q) < 85),
            );
            if (q) Object.assign(p, q);
          }
          // The handoff plot predates these streets. Apply its original road
          // clearance to the finished layout, once during scene composition.
          for (const p of moving) {
            if (p.regionalDistrict !== 'burned-hamlet-home' ||
                this.distanceToRoad(walking, p) >= 60) continue;
            const q = choose(p, p, (point) =>
              this.distanceToRoad(walking, point) >= 60 && shoreClear(point, p) &&
              !this.blocked(point.x, point.y, z.id, 24) &&
              !z.props.some((other) => other !== p && dist(point, other) < 45));
            if (q) Object.assign(p, q);
          }
          for (const [j, row] of cfg.poppies.entries()) {
            const [x, y, form] = row,
              p = {
                id: 'frontier-poppy-' + j,
                r: 0,
                decorative: true,
                structure: 'battlefield-poppies',
                poppyForm: form,
                poppyScale: 0.68 + form * 0.1,
              },
              q = choose(
                { x, y },
                p,
                (q) =>
                  this.distanceToRoad(z, q) > 42 &&
                  !z.npcs.some((n) => dist(n, q) < 95) &&
                  !z.props.some((n) => dist(n, q) < (n.r || 0) + 65) &&
                  !this.blocked(q.x, q.y, z.id, 15),
              );
            if (q) z.props.push({ ...p, ...q });
          }
        } finally {
          this.s.zone = oldZone;
        }
      }
      crownTownServices(z) {
        if (z.id !== 'crown' || z.crownSceneVersion !== R.crownSceneLayout.version) return;
        for (const [id, xy] of Object.entries(z.crownTownPlacements || R.crownSceneLayout.npcs)) {
          const n = z.npcs.find((n) => n.id === id);
          if (n) Object.assign(n, { x: xy[0], y: xy[1] });
        }
      }
      // Independent one-time civic scene. Never bump the established
      // crownSceneLayout version or displace roads, services or old scenery.
      // Local industrial footpaths join the REAL heatwork placements,
      // not nominal coordinates. No original roads or lava gaps change.
      // Restore the working floor once, before pruning legacy scenery.
      // New sites have their own versioned IDs; old side-decor, loot, traps,
      // guards and entry/exit keep their exact historical identities.
      foundryFloor(z) {
        if (z.id !== 'side-crown-foundry' || z.sideDungeonVersion === 2) return;
        const plan=this.sideDungeon(z.id);
        const exit=z.npcs.find(n=>n.sideExit);
        if(exit) exit.name='Leave the Crown Foundry';
        const book=z.npcs.find(n=>n.sideCodex===z.id);
        if(book) {
          const {x,y}=R.criticalCodices[z.id];
          Object.assign(book,{x,y});
        }
        // Preserve saved loot and encounter state. Replace only authored fixtures.
        z.props=z.props.filter(p=>!(/^(side-decor-|side-wall-|crown-foundry-work-|owner-occupied-light-side-crown-foundry-)/.test(p.id)));
        for(const [i,[x,y,r]] of plan.walls.entries())
          z.props.push({id:'side-wall-'+i,x,y,r,structure:'pillar',sideDungeon:z.id,householdPartition:'foundry'});
        for(const [i,[x,y,structure]] of [...plan.decor,...plan.fittings].entries()){
          const r=structure==='crown-banner'?0:structure==='bunk'?30:35;
          z.props.push({id:'side-decor-'+i,x,y,structure,r,decorative:!r});
        }
        for(const [role,x,y,structure,action] of R.crownFoundryStations){
          const r=role==='furnace'?76:role==='forming'?56:42;
          z.props.push({id:'crown-foundry-work-'+role,x,y,r,structure,
            crownFoundryEquipment:true,crownFoundryRole:action});
        }
        for(const [i,[x,y]] of [[455,450],[900,1090],[1470,910],[105,1210]].entries())
          z.props.push({id:'owner-occupied-light-side-crown-foundry-'+i,x,y,r:0,decorative:true,structure:'torch',ownerPracticalLight:true});
        z.crownFoundryProductionVersion=2;
        // Authored sconces replace older generated cell lamps, on both save paths.
        z.ownerOccupiedEnvironmentVersion=2;
        z.ownerOccupiedLightingAudit=z.props.filter(p=>p.ownerPracticalLight).map(p=>({id:p.id,status:"placed"}));
        z.sideDungeonVersion=2;
        // Only the first migration stages incumbents. Later reloads retain
        // their encounter state and use the normal arrival path on re-entry.
        this.stageArrivalPosts(z);
      }
      // Keep the single entrance, its identity and the adjacent service road.
      crownFoundryExterior(z) {
        if (z.id !== 'crown' || z.crownFoundryExteriorVersion === 2) return;
        const gate=z.npcs.find(n=>n.id==='foundry');
        if(gate) Object.assign(gate,{name:this.sideDungeon('side-crown-foundry').name,icon:'⚒️'});
        const themes = [
          'crown-foundry-yard-loading',
          'crown-foundry-yard-flue',
          'crown-foundry-yard-shipping',
        ];
        for (const [i, structure] of themes.entries()) {
          const p = z.props.find((q) => q.id === 'side-entrance-side-crown-foundry-' + i);
          if (!p) continue;
          p.structure = structure;
          p.crownFoundryExterior = true;
          [p.x,p.y] = [[2050,2745],[1630,2835],[1740,2780]][i];
          p.decorative = true;
        }
        z.crownFoundryExteriorVersion = 2;
      }
      crownIndustrialCirculation(z) {
        if (z.id !== 'crown' || z.crownIndustrialVersion === 1) return;
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const find = (index) =>
            index === 'foundry'
              ? z.npcs.find((n) => n.id === 'foundry' && n.kind === 'dungeon')
              : z.props.find((p) => p.id === 'recovery-heat-crown-' + index);
          const routes = [];
          for (const [id, first, last] of R.crownIndustrialLinks || []) {
            const from = find(first),
              to = find(last);
            if (!from || !to || dist(from, to) > 700) continue;
            const approach = (p) => {
              const q = this.safe(p.x + 64, p.y + 66, z.id);
              return dist(q, p) <= 125 ? q : null;
            };
            const start = approach(from),
              end = approach(to);
            if (!start || !end) continue;
            // Avoid unbounded breadth-first pathfinding while generating
            // scenery. Try a direct unobstructed aisle, then four local
            // two-segment bends, using the game's actual collision geometry.
            let walk = this.clearSegment(start, end, 15) ? [start, end] : null;
            if (!walk) {
              const dx = end.x - start.x,
                dy = end.y - start.y,
                span = Math.max(1, Math.hypot(dx, dy)),
                mx = (start.x + end.x) / 2,
                my = (start.y + end.y) / 2;
              for (const offset of [80, -80, 145, -145]) {
                const bend = { x: mx - (dy / span) * offset, y: my + (dx / span) * offset };
                if (
                  this.blocked(bend.x, bend.y, z.id, 15, true) ||
                  !this.clearSegment(start, bend, 15) ||
                  !this.clearSegment(bend, end, 15)
                )
                  continue;
                walk = [start, bend, end];
                break;
              }
            }
            if (!walk) continue;
            let length = 0;
            for (let i = 1; i < walk.length; i++) length += dist(walk[i - 1], walk[i]);
            if (length > dist(start, end) * 2.6 + 180) continue;
            z.footpaths = z.footpaths || [];
            z.footpaths.push(walk);
            // Extend only a short lawful apron to the existing carriageway;
            // old west/east bridge routes remain the sole region crossings.
            const road = this.nearestRoadPoint(z, start);
            let roadConnected = this.distanceToRoad(z, start) <= 52;
            if (!roadConnected && road && dist(road, start) <= 410) {
              if (this.clearSegment(road, start, 15)) {
                z.footpaths.push([road, start]);
                roadConnected = true;
              }
            }
            routes.push({ id, from: from.id, to: to.id, roadConnected });
          }
          z.crownIndustrialRoutes = routes;
          z.crownIndustrialVersion = 1;
        } finally {
          this.s.zone = oldZone;
        }
      }
      // Nonblocking staging at genuine placed industrial facilities, not
      // arbitrary map coordinates or a new freight/crafting economy.
      crownIndustrialFreight(z) {
        if (z.id !== 'crown' || z.crownIndustrialFreightVersion === 2) return;
        const previous = this.s.zone;
        this.s.zone = z.id;
        try {
          for (const [role, anchor, dx, dy, structure] of R.crownIndustrialFreight || []) {
            const id = 'crown-industrial-freight-' + role;
            if (z.props.some((p) => p.id === id)) continue;
            const source = typeof anchor === 'number'
              ? z.props.find((p) => p.id === 'recovery-heat-crown-' + anchor)
              : z.npcs.find((n) => n.id === anchor);
            if (!source) continue;
            let chosen = null;
            for (const radius of [0, 36, 72, 110, 148]) {
              for (let j = 0; j < (radius ? 12 : 1); j++) {
                const theta = (j * Math.PI) / 6,
                  p = {
                    x: source.x + dx + Math.cos(theta) * radius,
                    y: source.y + dy + Math.sin(theta) * radius,
                  };
                if (
                  p.x < 85 ||
                  p.y < 85 ||
                  p.x > 3715 ||
                  p.y > 3715 ||
                  dist(p, source) > 320 ||
                  this.blocked(p.x, p.y, z.id, 15, true) ||
                  this.distanceToRoad(z, p) < 52 ||
                  z.npcs.some((n) => dist(n, p) < 105) ||
                  z.nodes.some((n) => dist(n, p) < 95) ||
                  z.buildings.some((n) => dist(n, p) < 130) ||
                  z.enemies.some((e) => e.hp > 0 && dist(e.home || e, p) < 115) ||
                  z.props.some((q) => dist(q, p) < (q.r || 0) + 82)
                )
                  continue;
                chosen = p;
                break;
              }
              if (chosen) break;
            }
            if (!chosen) continue;
            z.props.push({
              id,
              ...chosen,
              r: 0,
              decorative: true,
              structure,
              crownIndustrialFreight: true,
              industrialRole: role,
              // Only the three original gate props carry
              // crownFoundryExterior; workyard stock is a separate family.
            });
          }
          z.crownIndustrialFreightVersion = 2;
        } finally {
          this.s.zone = previous;
        }
      }
      crownHabitat(z) {
        if (z.id !== 'crown' || !DarkCrownLandscape ||
            z.crownHabitatVersion === DarkCrownLandscape.VERSION) return;
        const access = { roads: [...z.roads, ...(z.footpaths || [])] };
        const protectedSites = z.props.filter((p) =>
          p.id.startsWith('recovery-heat-crown-') ||
          /roost|cindermaw/.test(p.structure || ''),
        );
        for (const island of DarkCrownLandscape.islands) {
          for (let index = 0; index < 64; index++) {
            const dx = DarkCrownLandscape.hash2(index, island.seed, 45) * 2 - 1;
            const dy = DarkCrownLandscape.hash2(index, island.seed, 81) * 2 - 1;
            const x = Math.round(island.x + dx * island.rx);
            const y = Math.round(island.y + dy * island.ry);
            const site = { x, y };
            const id = 'crown-habitat-' + island.id + '-' + index;
            const mask = DarkCrownLandscape.islandMask(x, y, [island]);
            const tree = index < 9 && island.id !== 'ash-refuge' && mask > 0.88;
            const margin = tree ? 60 : 29;
            if (mask < 0.28 || this.blocked(x, y, z.id, margin, true) ||
                this.distanceToRoad(access, site) < margin + 16 ||
                protectedSites.some((p) => dist(p, site) < 160) ||
                z.npcs.some((n) => dist(n, site) < margin + 45) ||
                z.nodes.some((n) => dist(n, site) < margin + 38) ||
                z.buildings.some((b) => dist(b, site) < margin + 45) ||
                z.enemies.some((e) => e.type === 'boss' && dist(e.home || e, site) < 185) ||
                z.props.some((p) => p.id === id || dist(p, site) < margin + (p.r || 0)))
              continue;
            const structure = tree ? 'pine-sapling' : index % 9 === 0
              ? 'wildflowers' : 'crown-bunchgrass';
            z.props.push({ id, x, y, r: 0, decorative: true, structure });
          }
        }
        z.crownHabitatVersion = DarkCrownLandscape.VERSION;
      }
      crownWaterworks(z) {
        if (z.id !== 'crown') return;
        const access = { roads: [...z.roads, ...(z.footpaths || [])] };
        for (const [id, x, y, r, structure] of R.crownWaterworks) {
          if (z.props.some((prop) => prop.id === id)) continue;
          const site = { x, y };
          if (
            this.blocked(x, y, z.id, r + 4, true) ||
            this.distanceToRoad(access, site) <= r + 15 ||
            z.props.some((prop) => dist(prop, site) <= r + Math.max(prop.r || 0, 30)) ||
            z.npcs.some((npc) => dist(npc, site) <= r + 55) ||
            z.nodes.some((node) => dist(node, site) <= r + 50) ||
            z.buildings.some((building) => dist(building, site) <= r + 55) ||
            z.enemies.some((enemy) => dist(enemy.home || enemy, site) <= r + 60)
          ) continue;
          z.props.push({ id, x, y, r, structure, crownUtility: true });
        }
        // Hatches on opposite banks mark the protected clean-main chase in
        // the existing southern bridge. The bridge deck stays free of pipes.
        const south = z.bridgeApproaches?.reduce(
          (lower, crossing) => !lower || crossing.west.y > lower.west.y ? crossing : lower,
          null,
        );
        if (!south) return;
        for (const [bank, direction] of [['west', -1], ['east', 1]]) {
          const id = 'crown-south-bridge-main-' + bank;
          const { x, y } = south[bank];
          const site = { x: x + 40 * direction, y: y + 39 };
          if (z.props.some((prop) => prop.id === id) ||
              this.blocked(site.x, site.y, z.id, 12, true)) continue;
          z.props.push({ id, ...site, r: 0, decorative: true, structure: 'crown-water-hatch' });
        }
      }
      crownCivicForecourt(z) {
        if (z.id !== 'crown' || z.crownCivicForecourtVersion === 2) return;
        const rest = z.npcs.find((n) => n.id === 'rest' && n.kind === 'rest');
        if (!rest) return;
        const before = this.s.zone;
        this.s.zone = z.id;
        try {
          const approach = { roads: [...(z.roads || []), ...(z.footpaths || [])] };
          const valid = (p, structure) => {
            const paving = structure === 'crown-civic-tilecourt';
            const margin = paving ? 30 : 74;
            return (
              p.x > 70 &&
              p.y > 70 &&
              p.x < 3730 &&
              p.y < 3730 &&
              dist(p, rest) < 240 &&
              !this.blocked(p.x, p.y, z.id, 18, true) &&
              this.distanceToRoad(approach, p) >= margin &&
              !z.npcs.some((n) => dist(n, p) < (paving ? 80 : 94)) &&
              !z.nodes.some((n) => dist(n, p) < 82) &&
              !z.buildings.some((b) => dist(b, p) < 130) &&
              !z.enemies.some((e) => e.hp > 0 && (dist(e.home || e, p) < 128 || dist(e, p) < 90)) &&
              !z.props.some((other) => dist(other, p) < (other.r || 0) + (paving ? 60 : 76))
            );
          };
          for (const [j, [dx, dy, structure, sceneRole]] of (
            R.crownCivicForecourt || []
          ).entries()) {
            const id = 'crown-civic-forecourt-' + j;
            if (z.props.some((p) => p.id === id)) continue;
            let chosen = null;
            // Small authored adjustments only; do not scatter into another
            // district just to satisfy an object-count assertion.
            for (const radius of [0, 32, 64]) {
              for (let k = 0; k < (radius ? 12 : 1); k++) {
                const theta = (k * Math.PI) / 6;
                const p = {
                  x: rest.x + dx + Math.cos(theta) * radius,
                  y: rest.y + dy + Math.sin(theta) * radius,
                };
                if (valid(p, structure)) {
                  chosen = p;
                  break;
                }
              }
              if (chosen) break;
            }
            if (!chosen) continue;
            z.props.push({
              id,
              ...chosen,
              r: 0,
              decorative: true,
              structure,
              crownCivicForecourt: true,
              civicSceneRole: sceneRole,
            });
          }
          // The actual Crownwatch ministry occupies an existing, already
          // collision-checked building. Preserve its ID, saved coordinates
          // and original footprint rather than forcing another structure
          // into a crowded plaza or displacing the surrounding streets.
          const office = z.props.find((p) => p.id === 'settlement-major-2');
          if (office) {
            office.structure = 'crown-ministry-frontage';
            office.crownPublicMinistry = true;
          }
          z.crownCivicForecourtVersion = 2;
        } finally {
          this.s.zone = before;
        }
      }
      crownAshCourtyard(z) {
        // zone() also runs during enemy updates. Existing props need no placement
        // checks. Read live IDs so incomplete saves still take the repair path.
        if (
          z.props.some((p) => p.id === 'crown-ash-courtyard-paving') &&
          z.props.some((p) => p.id === 'crown-ash-courtyard-garden')
        ) return;
        const homes = ['settlement-minor-0', 'settlement-minor-1'];
        if (!homes.every((id) => z.props.some((prop) => prop.id === id))) return;
        const lanes = { roads: [...z.roads, ...(z.footpaths || [])] };
        for (const [id, x, y, structure] of [
          ['crown-ash-courtyard-paving', 805, 2010, 'crown-civic-tilecourt'],
          ['crown-ash-courtyard-garden', 840, 2115, 'crown-sheltered-planter'],
        ]) {
          const point = { x, y };
          if (
            this.blocked(x, y, z.id, 15, true) ||
            this.distanceToRoad(lanes, point) < 45 ||
            z.props.some((p) => p.id === id || dist(point, p) < (p.r || 0) + 55) ||
            z.buildings.some((p) => dist(point, p) < 130) ||
            z.nodes.some((p) => dist(point, p) < 70) ||
            z.npcs.some((p) => dist(point, p) < 100)
          ) continue;
          z.props.push({ id, ...point, r: 0, decorative: true, structure });
        }
      }
      crownCitadelMuster(z) {
        // Reuse the existing exterior command station, including its saved
        // position. The drill and equipment presentation is nonblocking.
        const station = z.props.find((p) => p.id === 'crown-layout-citadel-command-7');
        if (station?.r === 0 && station.decorative && station.structure === 'war-table') {
          station.structure = 'citadel-muster';
          station.crownExteriorMuster = true;
        }
      }
      crownSceneComposition(z) {
        const cfg = R.crownSceneLayout;
        if (z.id !== 'crown') return;
        if (z.crownSceneVersion === cfg.version) {
          this.ashRefugeDomesticLife(z);
          this.crownCivicForecourt(z);
          this.crownCitadelMuster(z);
          this.crownAshCourtyard(z);
          return;
        }
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          // An old player construction at the newly extended channel gets a
          // retained masonry deck. New construction still obeys lava collision.
          z.crownInheritedDecks = (z.buildings || [])
            .filter((b) => {
              const [lo, hi] = R.channelBanks(4, b.y);
              return (b.y < 300 || b.y > 2810) && b.x > lo - 90 && b.x < hi + 90;
            })
            .map((b) => ({
              x1: Math.min(1200, b.x - 115),
              x2: Math.max(1510, b.x + 115),
              y1: b.y - 120,
              y2: b.y + 120,
            }));
          const at = (xy) => ({ x: xy[0], y: xy[1] }),
            natural = (p) => /^forest-|^aesthetic-nature-|^aesthetic-bank-/.test(p.id || ''),
            planned = new Set(Object.keys(cfg.props)),
            moving = z.props.filter((p) => planned.has(p.id)),
            clear = (q, p) =>
              q.x > 60 &&
              q.y > 60 &&
              q.x < 3740 &&
              q.y < 3740 &&
              !this.blocked(q.x, q.y, z.id, Math.max(15, p.r || 0), true) &&
              !z.buildings.some((b) => dist(q, b) < 160 + (p.r || 0)) &&
              !z.nodes.some((n) => dist(q, n) < 65 + (p.r || 0)) &&
              (!(p.r > 0) ||
                oldZone !== z.id ||
                ![this.hero, ...this.activeLivingParty()].some((u) => dist(q, u) < p.r + 45)) &&
              !z.enemies.some(
                (e) =>
                  e.hp > 0 &&
                  (dist(q, e.home || e) < 85 + (p.r || 0) || dist(q, e) < 65 + (p.r || 0)),
              ) &&
              !z.props.some(
                (n) => n !== p && !natural(n) && dist(q, n) < (p.r || 0) + (n.r || 0) + 40,
              ),
            choose = (raw, p, extra = () => true) => {
              for (const radius of [0, 45, 90, 135, 180, 240, 300])
                for (let j = 0; j < (radius ? 16 : 1); j++) {
                  const q = {
                    x: raw.x + Math.cos((j * Math.PI) / 8) * radius,
                    y: raw.y + Math.sin((j * Math.PI) / 8) * radius,
                  };
                  if (clear(q, p) && extra(q)) return q;
                }
              return null;
            };
          z.props = z.props.filter((p) => !planned.has(p.id));
          for (const p of moving.sort((a, b) => (b.r || 0) - (a.r || 0))) {
            const q = choose(at(cfg.props[p.id]), p);
            if (q) Object.assign(p, q);
            z.props.push(p);
          }
          const outside = [],
            gates = [];
          for (const road of z.roads) {
            let part = [];
            const flush = () => {
              if (part.length > 1) outside.push(part);
              part = [];
            };
            for (let j = 1; j < road.length; j++) {
              const a = road[j - 1],
                b = road[j],
                cuts = [0, 1];
              if (b.x !== a.x) cuts.push((1150 - a.x) / (b.x - a.x));
              if (b.y !== a.y) cuts.push((1600 - a.y) / (b.y - a.y));
              const ts = [...new Set(cuts.filter((t) => t >= 0 && t <= 1))].sort((a, b) => a - b);
              const point = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
              for (let k = 1; k < ts.length; k++) {
                const mid = point((ts[k - 1] + ts[k]) / 2),
                  p = point(ts[k - 1]),
                  q = point(ts[k]);
                if (mid.x <= 1150 && mid.y <= 1600) {
                  flush();
                  continue;
                }
                if (!part.length) part.push(p);
                part.push(q);
                for (const p of [point(ts[k - 1]), q])
                  if (
                    (Math.abs(p.x - 1150) < 0.001 && p.y <= 1600) ||
                    (Math.abs(p.y - 1600) < 0.001 && p.x <= 1150)
                  )
                    gates.push(p);
              }
            }
            flush();
          }
          z.roads = [...outside, ...cfg.streets.map((r) => r.map(at))];
          for (const gate of gates) {
            const near = this.nearestRoadPoint({ roads: cfg.streets.map((r) => r.map(at)) }, gate);
            if (near && dist(near, gate) > 0.1) z.roads.push([near, gate]);
          }
          const shoreMargin = (p) =>
              /house|watchpost|well|laundry|woodpile|market/.test(p.structure || '')
                ? 170
                : natural(p)
                  ? 80
                  : 105,
            shoreClear = (q, p) => {
              const [lo, hi] = R.channelBanks(4, q.y),
                m = shoreMargin(p);
              return q.x < lo - m || q.x > hi + m;
            };
          for (const p of z.props) {
            if (p.stronghold || /mini-wall-/.test(p.id || '')) continue;
            if (shoreClear(p, p)) continue;
            const [lo, hi] = R.channelBanks(4, p.y),
              side = p.x < (lo + hi) / 2 ? -1 : 1,
              q = choose(
                { x: (side < 0 ? lo : hi) + side * (shoreMargin(p) + 40), y: p.y },
                p,
                (q) =>
                  shoreClear(q, p) && this.distanceToRoad(z, q) > Math.max(55, (p.r || 0) + 45),
              );
            if (q) Object.assign(p, q);
          }
          let woodland = 0;
          for (const p of z.props.filter((p) => /^forest-0-/.test(p.id || ''))) {
            const j = woodland++,
              raw = { x: 160 + (j % 3) * 130, y: 1880 + Math.floor(j / 3) * 290 };
            const q = choose(
              raw,
              p,
              (q) =>
                q.x < 440 &&
                this.distanceToRoad(z, q) > 85 &&
                !moving.some((n) => dist(q, n) < (n.r || 0) + 110) &&
                !z.props.some((n) => n !== p && natural(n) && dist(n, q) < 85),
            );
            if (q) Object.assign(p, q);
          }
          // Repair only scenery newly submerged by the channel extension,
          // before restore's generic invalid-prop filter can discard its ID.
          for (const p of z.props) {
            if (!this.blocked(p.x, p.y, z.id, p.r || 0, true)) continue;
            const q = choose(p, p);
            if (q) Object.assign(p, q);
          }
          z.crownTownPlacements = {};
          for (const [id, xy] of Object.entries(cfg.npcs)) {
            const raw = at(xy),
              q = choose(raw, { r: 0 }, (q) => shoreClear(q, { structure: 'house' }));
            const target = q || this.safe(raw.x, raw.y, z.id);
            z.crownTownPlacements[id] = [target.x, target.y];
          }
          for (const [id, xy] of Object.entries(cfg.nodes)) {
            const n = z.nodes.find((n) => n.id === id);
            if (!n) continue;
            const q = choose(at(xy), { r: 0 }, (q) => shoreClear(q, { structure: 'crate' }));
            if (q) Object.assign(n, q);
          }
          z.crownSceneVersion = cfg.version;
          this.crownTownServices(z);
          // Keep service use points and all original identities; connect the
          // visible front (+x,+y), not the back wall, to a public street.
          z.footpaths = [];
          const doors = [
            ...moving.filter((p) =>
              /house|well|market|yard|kiln|shed|washhouse/.test(p.structure || ''),
            ),
            ...z.npcs.filter(
              (n) =>
                Object.hasOwn(cfg.npcs, n.id) || /entrance|foundry|siege|fortress-gate/.test(n.id),
            ),
            ...z.nodes,
          ];
          const walking = () => ({ roads: [...z.roads, ...z.footpaths] });
          // Only conflicting natural dressing moves. Retain the surrounding
          // volcanic landscape; no new trees, houses or generic edge filler.
          for (const p of z.props.filter(natural)) {
            if (p.x > 1180 || p.y > 3250) continue;
            if (this.distanceToRoad(walking(), p) > 75 && !doors.some((n) => dist(p, n) < 115))
              continue;
            const q = choose(
              p,
              p,
              (q) =>
                shoreClear(q, p) &&
                this.distanceToRoad(walking(), q) > 85 &&
                !doors.some((n) => dist(q, n) < 125) &&
                !z.props.some((n) => n !== p && natural(n) && dist(n, q) < 85),
            );
            if (q) Object.assign(p, q);
          }
          for (const p of doors) {
            const door = this.safe(p.x + 45, p.y + 45, z.id),
              near = this.nearestRoadPoint(z, door);
            if (!near || dist(near, door) < 15) continue;
            const route = this.route(near, door);
            if (route.length) z.footpaths.push([near, ...route]);
          }
          // Connect both heat-work courts to the existing regional roads.
          for (const q of [
            { x: 2290, y: 2350 },
            { x: 2710, y: 1100 },
            { x: 1850, y: 3320 },
          ]) {
            const near = this.nearestRoadPoint(z, q),
              route = near && this.route(near, q);
            if (route?.length) z.footpaths.push([near, ...route]);
          }
        } finally {
          this.s.zone = oldZone;
        }
        // Only the FINAL authored Crown positions have real home frontages.
        // Applying household work before this composition pass finds the old
        // placeholders, then incorrectly marks them finished with no objects.
        this.ashRefugeDomesticLife(z);
        this.crownCivicForecourt(z);
        this.crownCitadelMuster(z);
        this.crownAshCourtyard(z);
      }
      settlementLayout(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.settlementLayoutVersion === 4
        )
          return;
        const i = this.regionIndex(z.id),
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const major = { x: D.towns[i][0], y: D.towns[i][1] },
            minor = { x: D.minors[i][0], y: D.minors[i][1] },
            keep = (p) =>
              !String(p.id || '').startsWith('structure-') &&
              !String(p.id || '').startsWith('settlement-') &&
              !(
                String(p.id || '').startsWith('forest-') &&
                (dist(p, major) < 390 || dist(p, minor) < 330)
              );
          z.props = z.props.filter(keep);
          const terrainSafe = (x, y, r) => {
            if (!this.blocked(x, y, z.id, r, true)) return { x, y };
            for (let d = 30; d <= 180; d += 30)
              for (let n = 0; n < 16; n++) {
                const a = (n * Math.PI) / 8,
                  p = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
                if (!this.blocked(p.x, p.y, z.id, r, true)) return p;
              }
            return null;
          };
          const regionalStructures = [
            { house: 'vale-cottage', workshop: 'vale-workshop', fence: 'vale-fence' },
            { house: 'march-stilt-house', workshop: 'march-boathouse', fence: 'march-boardwalk' },
            { house: 'highland-stone-house', workshop: 'highland-smithy', fence: 'highland-wall' },
            {
              house: 'frontier-patched-house',
              workshop: 'frontier-workshop',
              fence: 'frontier-palisade',
            },
            { house: 'crown-ash-house', workshop: 'crown-forgehouse', fence: 'crown-wall' },
          ][i];
          const add = (center, layout, prefix) => {
            layout.forEach(([dx, dy, structure], j) => {
              const p = terrainSafe(center.x + dx, center.y + dy, 34);
              if (!p) return;
              z.props.push({
                id: 'settlement-' + prefix + '-' + j,
                ...p,
                r: 32,
                structure: regionalStructures[structure] || structure,
                roadBlocker: true,
              });
            });
          };
          add(major, R.settlementLayouts.major, 'major');
          add(minor, R.settlementLayouts.minor, 'minor');
          const by = (id) => z.npcs.find((n) => n.id === id),
            place = (id, dx, dy) => {
              const n = by(id);
              if (n)
                Object.assign(
                  n,
                  terrainSafe(major.x + dx, major.y + dy, 8) || {
                    x: major.x + dx,
                    y: major.y + dy,
                  },
                );
            };
          place('supplier', 115, -85);
          place('recruiter', -125, 90);
          place('board', 210, 55);
          place('rest', 0, 0);
          const crownTravelHub = (R.crownRoutes || []).some((r) => z.id === 'crown' && r.travelHub);
          const rearStand = z.id === 'march' ? priorMarchStand : R.travelArrivalStands?.[z.id];
          if (rearStand) {
            const homeward = by('return');
            if (homeward)
              Object.assign(homeward, terrainSafe(rearStand.x, rearStand.y, 8) || rearStand);
          } else if (!R.harbors?.[z.id] && !crownTravelHub) place('return', 150, 175);
          const minorRest = by('minor');
          if (minorRest) Object.assign(minorRest, terrainSafe(minor.x, minor.y, 8) || minor);
          z.boardPositionVersion = 2;
          if (z.id === 'vale') z.supplierPositionVersion = 2;
          z.settlementLayoutVersion = 4;
        } finally {
          this.s.zone = oldZone;
        }
      }
      roadNetwork(z) {
        if (dungeonIds.includes(z.id) || this.supplyRoom(z.id) || this.sideDungeon(z.id)) return;
        this.settlementLayout(z);
        this.greenwoodReserve?.(z);
        const i = this.regionIndex(z.id),
          roadVersion = 17;
        if (z.roadVersion === roadVersion) return;
        const origin = { x: D.towns[i][0], y: D.towns[i][1] },
          field = this.fieldCenter(i),
          oldZone = this.s.zone,
          key = z.id + ':v' + roadVersion;
        this.s.zone = z.id;
        const harbor = R.harbors?.[z.id],
          frontierRoutes = z.id === 'frontier' ? (R.frontierRoutes || []).map((r) => r.point) : [],
          crownRoutes = z.id === 'crown' ? (R.crownRoutes || []).map((r) => r.point) : [],
          destinations = [
            D.minors[i],
            [field.x, field.y],
            generationPorts[i],
            ...(R.travelArrivalStands?.[z.id]
              ? z.id === 'march' ? [[priorMarchStand.x, priorMarchStand.y]] : [[R.travelArrivalStands[z.id].x, R.travelArrivalStands[z.id].y]]
              : []),
            // Roads finish at an approach to a major entrance or stronghold,
            // never underneath its artwork or defensive walls.
            ...(harbor ? [[harbor.arrival.x, harbor.arrival.y]] : []),
            ...frontierRoutes,
            ...crownRoutes,
          ],
          // Road approaches serve authored destinations without paving
          // straight through a monster compound, house, shrine, or fort.
          // All of these coordinates already exist in the game world.
          inhabitedSites = [
            {
              id: 'main-dungeon-entrance',
              name: 'Main dungeon entrance',
              x: D.entrances[i][0],
              y: D.entrances[i][1],
            },
            ...R.sites[i]
              .filter(([id]) => !/^(?:bridge-|crossing-)/.test(id))
              .map(([id, name, x, y]) => ({ id, name, x, y })),
            ...(R.creatureStrongholds || [])
              .filter((hold) => hold.region === z.id && hold.center)
              .map((hold) => ({
                id: hold.id,
                name: hold.id,
                x: hold.center[0],
                y: hold.center[1],
              })),
            ...(R.worldLifePlans?.[i]?.habitats || []).map((habitat) => ({
              id: habitat.id,
              name: habitat.id,
              x: habitat.center[0],
              y: habitat.center[1],
            })),
            ...(z.id === 'frontier' ? R.frontierDistricts || [] : []).map((district) => ({
              id: district.id,
              name: district.id,
              x: district.center[0],
              y: district.center[1],
            })),
            ...(z.id === 'crown' ? R.crownDistricts || [] : []).map((district) => ({
              id: district.id,
              name: district.id,
              x: district.center[0],
              y: district.center[1],
            })),
            ...(z.id === 'highlands' ? R.ironrootLife || [] : []).map((district) => {
              // Newly added ore and mint decorations cannot move old road
              // destinations. Preserve the original district centroid.
              const routed = district.props.filter(
                ([, , kind]) =>
                  !/^(silver|copper)-(ore-face|sort-samples|refining-hearth|die-tray)$/.test(
                    kind,
                  ) && kind !== 'sealed-crown-consignment',
              );
              return {
                id: district.id,
                name: district.id,
                x: routed.reduce((total, p) => total + p[0], 0) / routed.length,
                y: routed.reduce((total, p) => total + p[1], 0) / routed.length,
              };
            }),
          ],
          props = z.props,
          blockers = z.props
            .filter((p) => p.roadBlocker)
            .map((p) => ({
              ...p,
              r: (p.r || 0) + (p.greenwoodReserved ? 190 : i === 2 ? 65 : 85),
            }));
        z.props = blockers;
        try {
          if (roadPlans.has(key)) z.roads = clone(roadPlans.get(key));
          else {
            // Build a connected road tree: the hamlet is the first arterial,
            // and later destinations branch from existing junctions instead of
            // each receiving an independent random-looking spoke from the square.
            z.roads = [];
            const visited = new Set();
            for (const [x, y] of destinations) {
              const destination = { x, y },
                id = x + ':' + y;
              if (visited.has(id) || dist(origin, destination) <= 1) continue;
              visited.add(id);
              let start = origin;
              // Main town-to-hamlet and town-to-field arterials retain
              // their original direct course; spurs join existing streets.
              if (z.roads.length && !(x === field.x && y === field.y)) {
                const junctions = z.roads.flatMap((path) => path);
                const closest = junctions.reduce(
                  (best, p) => (!best || dist(p, destination) < dist(best, destination) ? p : best),
                  null,
                );
                if (
                  closest &&
                  dist(closest, origin) >= 100 &&
                  dist(closest, destination) < dist(origin, destination) * 0.8
                )
                  start = closest;
              }
              let path = this.route(start, destination, { road: true });
              if (path.length < 2 && start !== origin)
                path = this.route(origin, destination, { road: true });
              if (path.length > 1) z.roads.push(path);
            }
            // A coherent settlement road network also serves local economic,
            // military, hostile, and named places. Add only missing branches:
            // wilderness does not become a grid of needless paved spokes.
            for (const place of inhabitedSites) {
              const center = { x: place.x, y: place.y };
              if (this.distanceToRoad(z, center) <= 230) continue;
              const junctions = z.roads.flatMap((path) => path);
              const nearest = junctions.reduce(
                (best, point) => (!best || dist(point, center) < dist(best, center) ? point : best),
                origin,
              );
              const angle = Math.atan2(nearest.y - center.y, nearest.x - center.x);
              const candidates = [];
              for (const radius of [160, 195, 220]) {
                for (const offset of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) {
                  const candidate = {
                    x: center.x + Math.cos(angle + offset) * radius,
                    y: center.y + Math.sin(angle + offset) * radius,
                  };
                  if (!this.blocked(candidate.x, candidate.y, z.id, 34)) candidates.push(candidate);
                }
              }
              candidates.sort((a, b) => dist(a, nearest) - dist(b, nearest));
              for (const candidate of candidates) {
                if (this.distanceToRoad(z, candidate) < 25) break;
                const path = this.route(nearest, candidate, { road: true });
                if (path.length < 2) continue;
                z.roads.push(path);
                break;
              }
            }
            roadPlans.set(key, clone(z.roads));
          }
        } finally {
          z.props = props;
          this.s.zone = oldZone;
        }
        // As before, thin anonymous forest obstacles beside roads rather
        // than displacing collision trees into hostile camps. Distinct authored
        // structures and district props survive for the frontage audit below.
        z.props = z.props.filter(
          (p) =>
            p.greenwoodLegacyScenery ||
            p.roadBlocker ||
            p.structure ||
            this.distanceToRoad(z, p) >= (p.r || 0) + 60,
        );
        // Relocate only long-lived settlement houses before livelihood and
        // occupation scenery is authored, so those scenes remain repeatable.
        this.clearRoadBlockers(z);
        z.roadVersion = roadVersion;
        // Rebuild road-sensitive life and occupied districts for old saves.
        // IDs and captured progress remain intact; authored scenery follows
        // the newly routed network instead of retaining stale locations.
        delete z.worldLifeVersion;
        delete z.ironrootLifeVersion;
        delete z.frontierLayoutVersion;
        delete z.crownLayoutVersion;
        delete z.streetClearanceVersion;
        delete z.townVisualClearanceVersion;
        delete z.strongholdCourtyardSpacingVersion;
        delete z.landmarkRoadShoulderVersion;
        delete z.roadLampVersion;
        delete z.environmentCoherenceVersion;
      }
      // N1a migrates visual evidence and the inspection points independently
      // of interiorCoherenceVersion 3: replaying that migration would shift walls
      // and guards in established v4 saves.
      narrativeSceneReconciliation(z) {
        const inspection = R.narrativeSceneInspections?.[z.id];
        const version = z.id === 'side-vale-cellars' ? 2 : 1;
        if (!inspection || z.narrativeSceneVersion === version) return;
        const side = this.sideDungeon(z.id);
        if (side && !z.narrativeSceneVersion) {
          // Keep historical 'side-decor-N' IDs and all blocking geometry stable.
          for (const [j, [x, y, structure]] of side.decor.entries()) {
            const id = 'side-decor-' + j;
            const previous = z.props.find((p) => p.id === id);
            if (previous) previous.structure = structure;
            else
              z.props.push({
                id,
                ...this.safe(x, y, z.id),
                r: 0,
                decorative: true,
                structure,
                sceneRole: side.species + '-household-life',
              });
          }
        }
        for (const item of inspection) {
          const existing = z.npcs.find((n) => n.id === item.id);
          if (existing && !item.presentation) continue;
          const point = this.safe(item.x, item.y, z.id);
          if (existing) {
            Object.assign(existing, point, { presentation: item.presentation });
            continue;
          }
          z.npcs.push({
            id: item.id,
            name: item.name,
            kind: 'scene-detail',
            narrativeId: item.narrativeId,
            ...point,
            icon: item.icon,
            ...(item.presentation ? { presentation: item.presentation } : {}),
          });
        }
        z.narrativeSceneVersion = version;
      }
      interiorCoherence(z) {
        this.narrativeSceneReconciliation(z);
        const side = this.sideDungeon(z.id),
          room = this.supplyRoom(z.id);
        if ((!side && !room && !dungeonIds.includes(z.id)) || z.interiorCoherenceVersion === 3) {
          this.greenwoodInteriorScene?.(z);
          return;
        }
        const previous = this.s.zone;
        this.s.zone = z.id;
        try {
          // No blanket enlargement or immunity: receiving posts, a Citadel entry
          // watch and the few posts inside immediate perception need staging.
          if (z.id === 'mine' || z.id === 'citadel') {
            const count = z.id === 'mine' ? 3 : 2,
              native = z.enemies
                .filter(
                  (e) =>
                    e.guard &&
                    !e.reinforcement &&
                    !e.summon &&
                    e.type !== 'boss' &&
                    e.form === 'normal',
                )
                .sort((a, b) => this.idOrder(a, b));
            for (const [j, e] of native.slice(0, count).entries()) {
              const post = R.dungeonGuardFormations[z.id][j],
                p = this.safe(post.x, post.y, z.id);
              e.home = { ...p };
              e.pack = z.id + '-' + post.group;
              if (e.hp > 0 && !e.aggro && !e.returning) Object.assign(e, p);
            }
          }
          // The Crypt/Archive receiving sentry, repeated side-room first post
          // and two Treasury entry posts were
          // inside 260-unit immediate perception. Shift only those posts; keep
          // guard-to-captain alerts and the full guarded chambers beyond them.
          if (side || ['crypt', 'archive', 'supply-highlands', 'supply-crown'].includes(z.id)) {
            const native = z.enemies
                .filter(
                  (e) =>
                    e.type !== 'boss' &&
                    !e.roomCaptain &&
                    !e.summon &&
                    !e.reinforcement &&
                    e.form === 'normal',
                )
                .sort((a, b) => this.idOrder(a, b)),
              e = native[0],
              post = side
                ? { x: 260, y: 390 }
                : ['crypt', 'archive'].includes(z.id)
                  ? { x: 350, y: 450 }
                  : R.treasuryGuardFormations[z.id][0];
            if (e) {
              const point = this.safe(post.x, post.y, z.id);
              e.home = { ...point };
              if (e.hp > 0 && !e.aggro && !e.returning) Object.assign(e, point);
            }
          }
          if (side) {
            for (const [j, [x, y, structure]] of side.decor.entries()) {
              const id = 'side-decor-' + j,
                old = z.props.find((p) => p.id === id);
              if (old) {
                old.structure = structure;
                continue;
              }
              const p = this.safe(x, y, z.id);
              z.props.push({
                id,
                ...p,
                r: 0,
                decorative: true,
                structure,
                sceneRole: side.species + '-household-life',
              });
            }
            // Modest offset alcoves make former column rows read as inhabited rooms.
            // Collision remains the original stable pillar radius and all exits stay open.
            for (const p of z.props.filter((p) => p.id.startsWith('side-wall-'))) {
              const j = Number(p.id.slice('side-wall-'.length));
              p.householdPartition = side.theme;
              p.sceneRole = 'occupied-wall-alcove';
              if (j === 0 || j === 3) {
                const target = { x: p.x + (j === 0 ? -35 : 35), y: p.y };
                if (
                  !z.enemies.some((e) => dist(e.home || e, target) < p.r + 45) &&
                  !this.blocked(target.x, target.y, z.id, 0, true)
                )
                  Object.assign(p, target);
              }
            }
          }
          z.interiorCoherenceVersion = 3;
        } finally {
          this.s.zone = previous;
        }
        this.greenwoodInteriorScene?.(z);
      }
      nearestRoadPoint(z, point, predicate = () => true) {
        let best = null,
          distance = Infinity;
        for (const path of z.roads || [])
          for (let j = 1; j < path.length; j++) {
            const a = path[j - 1],
              b = path[j],
              dx = b.x - a.x,
              dy = b.y - a.y,
              t = Math.max(
                0,
                Math.min(
                  1,
                  ((point.x - a.x) * dx + (point.y - a.y) * dy) / Math.max(1, dx * dx + dy * dy),
                ),
              ),
              p = { x: a.x + t * dx, y: a.y + t * dy };
            if (!predicate(p) || dist(p, point) >= distance) continue;
            best = p;
            distance = dist(p, point);
          }
        return best;
      }
      ownerOccupiedEnvironment(z) {
        const version = z.id === 'abyss' ? 3 : 2;
        if (z.ownerOccupiedEnvironmentVersion === version) return;
        // Offset across the isometric view so the guard doesn't hide the post.
        const placeLantern = (p) => {
          if (p.ownerPracticalLight && !this.blocked(p.x - 34, p.y + 34, z.id, 12, true)) {
            p.x -= 34;
            p.y += 34;
          }
        };
        if (z.id === 'abyss') {
          // Preserve ordered prop identities and guard post locations on old saves.
          for (const p of z.props)
            if (p.structure === 'torch') {
              p.structure = 'hurricane-lantern';
              placeLantern(p);
            }
          if (z.ownerOccupiedEnvironmentVersion === 2) {
            z.ownerOccupiedEnvironmentVersion = version;
            return;
          }
        }
        const interior =
          dungeonIds.includes(z.id) || this.supplyRoom(z.id) || this.sideDungeon(z.id);
        const fire =
          /torch|lantern|grave-lamp|brazier|cookfire|hearth|fireplace|forge|ember|field-kitchen|furnace|beacon/;
        const audit = [];
        const putLight = (id, center, structure) => {
          if (
            z.props.some(
              (p) => p.id === id || (fire.test(p.structure || '') && dist(p, center) < 220),
            )
          ) {
            audit.push({ id, status: 'existing' });
            return;
          }
          for (const [dx, dy] of [
            [-70, -55],
            [70, -55],
            [-100, 55],
            [100, 55],
            [0, -110],
          ]) {
            const at = { x: center.x + dx, y: center.y + dy };
            if (
              at.x < 40 ||
              at.y < 40 ||
              at.x > this.zoneSize(z.id) - 40 ||
              at.y > this.zoneSize(z.id) - 40 ||
              this.blocked(at.x, at.y, z.id, 12, true) ||
              (!interior && this.distanceToRoad(z, at) < 100) ||
              z.buildings.some((p) => dist(p, at) < 100) ||
              z.npcs.some((p) => dist(p, at) < 45)
            )
              continue;
            z.props.push({
              id,
              ...at,
              r: 0,
              decorative: true,
              structure,
              ownerPracticalLight: true,
            });
            if (structure === 'hurricane-lantern') placeLantern(z.props[z.props.length - 1]);
            audit.push({ id, status: 'placed' });
            return;
          }
          audit.push({ id, status: 'unresolved' });
        };
        if (z.id === 'mine') {
          // Keep the dev.399 ordered save reference independent of patrols.
          for (const [key,x,y] of [
            ['1:1',612,438],['2:0',825,359],['2:2',959,715],['3:0',1250,245],
            ['3:1',1200,521],['3:2',1254,656],['0:3',241,1119],['2:3',691,1063],['3:3',1042,1203],
          ]) {
            const id='owner-occupied-light-mine-'+key;
            if (!z.props.some(p=>p.id===id))
              z.props.push({id,x,y,r:0,decorative:true,structure:'torch',ownerPracticalLight:true});
            audit.push({id,status:'placed'});
          }
        } else if (interior) {
          const cells = new Map();
          for (const e of z.enemies.filter((e) => !e.summon)) {
            const home = e.home || e,
              key = Math.floor(home.x / 350) + ':' + Math.floor(home.y / 350);
            if (!cells.has(key)) cells.set(key, home);
          }
          for (const [key, home] of cells)
            putLight(
              'owner-occupied-light-' + z.id + '-' + key,
              home,
              z.id === 'abyss' ? 'hurricane-lantern' : /crypt|cellar/.test(z.id) ? 'warm-brazier' : 'torch',
            );
        } else {
          for (const plan of R.creatureStrongholds.filter((p) => p.region === z.id)) {
            const walls = z.props.filter((p) => p.stronghold === plan.id && !p.decorative);
            if (!walls.length) continue;
            const center = {
              x: walls.reduce((sum, p) => sum + p.x, 0) / walls.length,
              y: walls.reduce((sum, p) => sum + p.y, 0) / walls.length,
            };
            putLight(
              'owner-occupied-light-' + plan.id,
              center,
              /skeleton|crypt|grave/.test(plan.id) ? 'grave-lamp' : 'cookfire',
            );
          }
        }
        if (!interior) {
          const regionIndex = D.regions.findIndex((r) => r.id === z.id);
          for (const habitat of R.worldLifePlans[regionIndex]?.habitats || []) {
            const center = { x: habitat.center[0], y: habitat.center[1] };
            if (/wolf-hunting-ground/.test(habitat.id)) {
              audit.push({ id: habitat.id, status: 'natural-animal-refuge-no-artificial-fixture' });
              continue;
            }
            putLight(
              'owner-habitat-light-' + habitat.id,
              center,
              /crypt/.test(habitat.id)
                ? 'grave-lamp'
                : /wallow|nesting/.test(habitat.id)
                  ? 'warm-brazier'
                  : 'cookfire',
            );
          }
        }
        if (!interior) {
          z.ownerDefensiveTraps ||= [];
          for (const plan of R.creatureStrongholds.filter((p) => p.region === z.id)) {
            if (z.ownerDefensiveTraps.some((t) => t.owner === plan.id)) continue;
            const walls = z.props.filter((p) => p.stronghold === plan.id && !p.decorative);
            if (!walls.length) continue;
            const cx = walls.reduce((n, p) => n + p.x, 0) / walls.length;
            const cy = walls.reduce((n, p) => n + p.y, 0) / walls.length;
            const right = Math.max(
              ...walls.flatMap((p) =>
                p.greenwoodWall ? [p.greenwoodWall.a.x, p.greenwoodWall.b.x] : [p.x],
              ),
            );
            for (const [j, dy] of [-110, 110].entries()) {
              const at = { x: right + 65, y: cy + dy };
              if (
                at.x > this.zoneSize(z.id) - 60 ||
                at.y < 60 ||
                at.y > this.zoneSize(z.id) - 60 ||
                this.blocked(at.x, at.y, z.id, 50, true) ||
                this.distanceToRoad(z, at) < 100 ||
                z.nodes.some((p) => dist(p, at) < 100) ||
                z.npcs.some((p) => dist(p, at) < 100) ||
                dist(this.hero, at) < 160
              )
                continue;
              z.ownerDefensiveTraps.push({
                ...at,
                kind: (R.outdoorMiniTrapKinds[z.id] || ['spikes'])[0],
                index: 3200 + R.creatureStrongholds.indexOf(plan) * 2 + j,
                owner: plan.id,
              });
            }
          }
        }
        z.ownerOccupiedLightingAudit = audit;
        z.ownerOccupiedEnvironmentVersion = version;
      }
      environmentCoherence(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.environmentCoherenceVersion === 2
        )
          return;
        const previous = this.s.zone,
          i = this.regionIndex(z.id),
          barrier = R.barriers[i],
          [x1, x2] = barrier.bounds;
        this.s.zone = z.id;
        try {
          // Repair only positions invalidated by changed bank geometry, retaining identity,
          // wounds, deaths, ownership, collected resources and all quest state.
          for (const prop of z.props) {
            if (
              /water|pool|wallow|reeds|cattails/.test(prop.structure || '') ||
              !this.blocked(prop.x, prop.y, z.id, Math.max(8, prop.r || 0), true)
            )
              continue;
            const radius = Math.max(15, prop.r || 0),
              candidates = [];
            for (let r = 25; r <= 250; r += 25)
              for (let j = 0; j < 24; j++)
                candidates.push({
                  x: prop.x + Math.cos((j * Math.PI) / 12) * r,
                  y: prop.y + Math.sin((j * Math.PI) / 12) * r,
                });
            const p = candidates.find(
              (p) =>
                !this.blocked(p.x, p.y, z.id, radius, true) &&
                !z.props.some(
                  (q) => q !== prop && !q.decorative && dist(q, p) < (q.r || 0) + radius,
                ) &&
                !z.npcs.some((n) => dist(n, p) < radius + 50) &&
                !z.enemies.some((e) => e.hp > 0 && dist(e.home || e, p) < radius + 45),
            );
            if (p) Object.assign(prop, p);
          }
          for (const item of [...z.npcs, ...z.nodes, ...z.buildings]) {
            if (this.blocked(item.x, item.y, z.id, 15, true))
              Object.assign(item, this.safe(item.x, item.y, z.id));
          }
          for (const e of z.enemies) {
            if (e.home && this.blocked(e.home.x, e.home.y, z.id, 15, true))
              e.home = this.safe(e.home.x, e.home.y, z.id);
            if (e.hp > 0 && this.blocked(e.x, e.y, z.id, 15, true))
              Object.assign(e, this.safe(e.x, e.y, z.id));
          }
          // One common throat at each named crossing removes parallel mismatched banks.
          z.bridgeApproaches = [];
          for (const [lo, hi] of barrier.gaps) {
            const site = R.sites[i].find(
                ([id, , , y]) => /bridge-|crossing-/.test(id) && y > lo && y < hi,
              ),
              y = site ? site[3] : (lo + hi) / 2,
              west = { x: x1 - 105, y },
              east = { x: x2 + 105, y };
            // Keep previously validated route vertices intact. Join the named throat
            // with new collision-routed spurs instead of bending an old diagonal into a bank.
            for (const [bank, sign] of [
              [west, -1],
              [east, 1],
            ]) {
              const junction = this.nearestRoadPoint(z, bank, (p) =>
                sign < 0 ? p.x < x1 - 60 : p.x > x2 + 60,
              );
              if (junction && dist(junction, bank) > 15) {
                const path = this.route(junction, bank, { road: true });
                if (path.length > 1) z.roads.push(path);
              }
            }
            // Reserve the real terrain crossing before final street clearance.
            // A misplaced house must be relocated, not suppress its own road.
            if (this.clearSegment(west, east, 25, true)) z.roads.push([west, east]);
            z.bridgeApproaches.push({ id: site?.[0] || 'crossing-' + y, west, east });
          }
          const entrances = z.npcs.filter((n) => n.kind === 'dungeon' || n.sideDungeon),
            connect = (point) => {
              const start = this.nearestRoadPoint(z, point);
              if (!start || dist(start, point) < 25) return;
              const path = this.route(start, point, { road: true });
              if (path.length > 1) z.roads.push(path);
            };
          for (const n of entrances) {
            if (n.treasury && this.distanceToRoad(z, n) < 195) {
              const base = { x: n.x, y: n.y },
                candidates = [];
              for (const radius of [65, 105, 150, 205, 265, 325, 405, 505, 605])
                for (let k = 0; k < 24; k++)
                  candidates.push({
                    x: base.x + Math.cos((k * Math.PI) / 12) * radius,
                    y: base.y + Math.sin((k * Math.PI) / 12) * radius,
                  });
              const p = candidates.find(
                (p) =>
                  !this.blocked(p.x, p.y, z.id, 30) &&
                  this.distanceToRoad(z, p) >= 195 &&
                  !z.npcs.some((other) => other !== n && dist(other, p) < 145) &&
                  !z.nodes.some((other) => dist(other, p) < 95) &&
                  !z.props.some((other) => other.roadBlocker && dist(other, p) < 195),
              );
              if (p) Object.assign(n, p);
            }
            // Terminate the freight road at the frontage, not under the painted roof.
            const near = this.nearestRoadPoint(z, n);
            if (!near) continue;
            const angle = Math.atan2(near.y - n.y, near.x - n.x),
              setback = n.treasury ? 195 : 145;
            const frontage = {
              x: n.x + Math.cos(angle) * setback,
              y: n.y + Math.sin(angle) * setback,
            };
            if (!this.blocked(frontage.x, frontage.y, z.id, 25)) connect(frontage);
          }
          // Actual placed logistics yards get service access; wilderness dens remain informal.
          if (z.id === 'highlands') {
            const yards = z.props.filter((p) =>
              [
                'ore-sorting-bay',
                'caravan-loading-bay',
                'mint-workbench',
                'silver-ore-face',
                'copper-ore-face',
                'mine-supports',
              ].includes(p.structure),
            );
            for (const yard of yards) {
              const near = this.nearestRoadPoint(z, yard);
              if (!near || dist(near, yard) < 150) continue;
              const angle = Math.atan2(near.y - yard.y, near.x - yard.x),
                frontage = { x: yard.x + Math.cos(angle) * 130, y: yard.y + Math.sin(angle) * 130 };
              if (!this.blocked(frontage.x, frontage.y, z.id, 25)) connect(frontage);
            }
          }
          // Final clearance runs AFTER new routes, using painted-roof setbacks.
          delete z.streetClearanceVersion;
          this.clearStreetCorridors(z);
          if (z.id === 'march') this.marchBankEcology(z);
          // Stable metadata is a migration receipt, not a successful rendered-world review.
          z.environmentCoherenceVersion = 2;
        } finally {
          this.s.zone = previous;
        }
      }
      marchBankEcology(z) {
        const i = 1,
          barrier = R.barriers[i],
          wetDistance = (p) => {
            const [lo, hi] = R.channelBanks(i, p.y);
            let distance =
              p.y >= barrier.bounds[2] && p.y <= barrier.bounds[3]
                ? Math.min(Math.abs(p.x - lo), Math.abs(p.x - hi))
                : Infinity;
            for (const pool of R.terrain[i].filter((t) => t.kind === 'water' && t.r))
              distance = Math.min(distance, Math.abs(dist(p, pool) - pool.r));
            for (let j = 1; j < R.wetlandDrainage.length; j++) {
              const a = R.wetlandDrainage[j - 1],
                b = R.wetlandDrainage[j];
              distance = Math.min(
                distance,
                this.distanceToSegment(p, { x: a[0], y: a[1] }, { x: b[0], y: b[1] }) -
                  Math.max(a[2], b[2]),
              );
            }
            return distance;
          },
          candidates = [];
        for (let y = barrier.bounds[2] + 35; y < barrier.bounds[3] - 25; y += 55) {
          if (barrier.gaps.some(([lo, hi]) => y > lo - 80 && y < hi + 80)) continue;
          const [lo, hi] = R.channelBanks(i, y);
          candidates.push({ x: lo - 32, y }, { x: hi + 32, y });
        }
        for (const pool of R.terrain[i].filter((t) => t.kind === 'water' && t.r))
          for (let k = 0; k < 16; k++)
            candidates.push({
              x: pool.x + Math.cos((k * Math.PI) / 8) * (pool.r + 30),
              y: pool.y + Math.sin((k * Math.PI) / 8) * (pool.r + 30),
            });
        for (const [x, y, width] of R.wetlandDrainage)
          for (const sign of [-1, 1])
            candidates.push({ x: Math.max(65, x), y: y + sign * (width + 25) });
        const valid = (p, item) =>
          !this.blocked(p.x, p.y, z.id, 8, true) &&
          this.distanceToRoad(z, p) > 65 &&
          !z.npcs.some((n) => dist(n, p) < 85) &&
          !z.props.some(
            (q) => q !== item && (q.roadBlocker || q.structure === 'cattails') && dist(q, p) < 48,
          );
        const cattails = z.props
          .filter((p) => p.structure === 'cattails')
          .sort((a, b) => a.id.localeCompare(b.id));
        for (const [j, plant] of cattails.entries()) {
          // A minority remains on the authored saturated basin, rather than arbitrary dry upland.
          const saturated = Math.hypot((plant.x - 1430) / 760, (plant.y - 1750) / 600) < 1;
          if (
            !this.blocked(plant.x, plant.y, z.id, 8, true) &&
            (wetDistance(plant) < 85 || (j % 5 === 0 && saturated))
          )
            continue;
          const p = candidates
            .filter((p) => valid(p, plant))
            .sort((a, b) => dist(a, plant) - dist(b, plant))[0];
          if (p) Object.assign(plant, p);
        }
        for (const [j, p] of candidates.entries()) {
          // Leave room below v4's existing 400-prop ceiling for later authored state.
          if (z.props.length >= 380) break;
          if (j % 2 || !valid(p)) continue;
          z.props.push({
            id: 'pt312-bank-' + j,
            ...p,
            r: 0,
            decorative: true,
            structure: j % 4 ? 'reeds' : 'cattails',
            sceneRole: 'seasonal-wetland-bank',
          });
        }
      }
      clearRoadBlockers(z) {
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          for (const house of z.props.filter((p) => p.roadBlocker)) {
            const setback = (house.r || 0) + 175;
            if (this.distanceToRoad(z, house) >= setback) continue;
            const origin = { x: house.x, y: house.y };
            let placed = false;
            for (const radius of [80, 120, 165, 210, 265, 325, 390, 470, 560]) {
              for (let j = 0; j < 24; j++) {
                const angle = (j * Math.PI) / 12,
                  point = {
                    x: origin.x + Math.cos(angle) * radius,
                    y: origin.y + Math.sin(angle) * radius,
                  };
                if (this.distanceToRoad(z, point) < setback) continue;
                if (this.blocked(point.x, point.y, z.id, (house.r || 0) + 9, true)) continue;
                if (z.npcs.some((n) => dist(n, point) < (house.r || 0) + 80)) continue;
                if (z.nodes.some((n) => dist(n, point) < (house.r || 0) + 60)) continue;
                if (z.buildings.some((b) => dist(b, point) < (house.r || 0) + 150)) continue;
                if (
                  z.enemies.some(
                    (enemy) =>
                      enemy.hp > 0 && dist(enemy.home || enemy, point) < (house.r || 0) + 145,
                  )
                )
                  continue;
                house.x = point.x;
                house.y = point.y;
                placed = true;
                break;
              }
              if (placed) break;
            }
          }
        } finally {
          this.s.zone = oldZone;
        }
      }
      strongholdCourtyardClearance(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.strongholdCourtyardSpacingVersion === 3
        )
          return;
        const before = this.s.zone;
        this.s.zone = z.id;
        try {
          for (const cfg of (R.creatureStrongholds || []).filter((c) => c.region === z.id)) {
            const center = this.creatureStrongholdCenter(z, cfg);
            if (!center) continue;
            const locals = z.props
              .filter((p) => p.stronghold === cfg.id && p.decorative)
              .sort((a, b) => String(a.id).localeCompare(String(b.id)));
            const fixed = [];
            const walls = z.props.filter((p) => p.stronghold === cfg.id && p.r > 0);
            const radiusMax = cfg.defenseStyle === 'fort' ? 135 : 330;
            let currentItem;
            const open = (p) =>
              dist(p, center) <= radiusMax &&
              !this.blocked(p.x, p.y, z.id, 8, true) &&
              this.distanceToRoad(z, p) >= this.roadSetback(currentItem) &&
              !z.npcs.some((n) => dist(n, p) < 78) &&
              !z.nodes.some((n) => n.amount > 0 && dist(n, p) < 60) &&
              !z.buildings.some((b) => dist(b, p) < 140) &&
              !walls.some((w) => dist(w, p) < (w.r || 0) + 40) &&
              !fixed.some((q) => dist(q, p) < 93);
            for (const item of locals) {
              currentItem = item;
              if (cfg.defenseStyle === 'fort' && fixed.length < 5) {
                const [dx, dy] = [
                  [0, 0],
                  [-70, 70],
                  [70, -70],
                  [-70, -70],
                  [70, 70],
                ][fixed.length];
                const plot = { x: center.x + dx, y: center.y + dy };
                if (open(plot)) Object.assign(item, plot);
              }
              if (!open(item)) {
                let candidate = null;
                for (const radius of cfg.defenseStyle === 'fort'
                  ? [65, 100, 127]
                  : [90, 130, 165, 205, 250, 290, 320]) {
                  for (let j = 0; j < 36; j++) {
                    const angle = (j * Math.PI) / 18;
                    const p = {
                      x: center.x + radius * Math.cos(angle),
                      y: center.y + radius * Math.sin(angle),
                    };
                    if (open(p)) {
                      candidate = p;
                      break;
                    }
                  }
                  if (candidate) break;
                }
                if (candidate) Object.assign(item, candidate);
                else if (fixed.length >= 5) {
                  // Preserve the five readable lived-in objects and omit
                  // redundant clutter rather than produce intersecting art.
                  z.props.splice(z.props.indexOf(item), 1);
                  continue;
                }
              }
              fixed.push(item);
            }
          }
          for (const cfg of (R.creatureStrongholds || []).filter((c) => c.region === z.id)) {
            const center = this.creatureStrongholdCenter(z, cfg);
            if (!center) continue;
            const placed = [];
            for (const enemy of z.enemies.filter((e) => e.stronghold === cfg.id)) {
              const valid = (p) =>
                dist(p, center) <= 150 &&
                !this.blocked(p.x, p.y, z.id, 15) &&
                !placed.some((q) => dist(p, q) < 38);
              if (!valid(enemy.home)) {
                const points = [];
                for (const radius of [60, 100, 135, 30])
                  for (let j = 0; j < 24; j++)
                    points.push({
                      x: center.x + radius * Math.cos((j * Math.PI) / 12),
                      y: center.y + radius * Math.sin((j * Math.PI) / 12),
                    });
                const home = points.find(valid);
                if (home) {
                  enemy.home = { ...home };
                  if (enemy.hp > 0 && !enemy.aggro) Object.assign(enemy, home);
                }
              }
              placed.push(enemy.home);
            }
          }
          z.strongholdCourtyardSpacingVersion = 3;
        } finally {
          this.s.zone = before;
        }
      }
      clearNamedRoadMarkers(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.landmarkRoadShoulderVersion === 4
        )
          return;
        const previousZone = this.s.zone;
        this.s.zone = z.id;
        try {
          for (const marker of z.npcs.filter(
            (n) =>
              n.kind === 'landmark' &&
              !n.internalSite &&
              !n.id.startsWith('bridge-') &&
              !n.id.startsWith('crossing-') &&
              !n.id.startsWith('thorn-trailhead-'),
          )) {
            const water =
              marker.id === 'mill-pond'
                ? R.terrain[this.regionIndex(z.id)].find((t) => t.r && t.kind === 'water')
                : null;
            const onShore = (p) =>
              !water || (dist(p, water) > water.r && dist(p, water) < water.r + 70);
            if (this.distanceToRoad(z, marker) >= 92 && onShore(marker)) continue;
            const original = { x: marker.x, y: marker.y };
            const candidates = [];
            if (water) {
              // Search the actual bank, not an expanding circle that can
              // leave a pond marker hundreds of units from its water.
              for (const radius of [water.r + 18, water.r + 32, water.r + 48, water.r + 64])
                for (let j = 0; j < 72; j++)
                  candidates.push({
                    x: water.x + Math.cos((j * Math.PI) / 36) * radius,
                    y: water.y + Math.sin((j * Math.PI) / 36) * radius,
                  });
              candidates.sort((a, b) => dist(a, original) - dist(b, original));
            } else {
              for (const radius of [75, 100, 125, 155, 185])
                for (let j = 0; j < 24; j++)
                  candidates.push({
                    x: original.x + Math.cos((j * Math.PI) / 12) * radius,
                    y: original.y + Math.sin((j * Math.PI) / 12) * radius,
                  });
            }
            const selected = candidates.find(
              (p) =>
                !this.blocked(p.x, p.y, z.id, 12, true) &&
                this.distanceToRoad(z, p) >= 95 &&
                onShore(p) &&
                !z.npcs.some((n) => n !== marker && dist(n, p) < 85) &&
                !z.nodes.some((n) => dist(n, p) < 60) &&
                !z.props.some((q) => q.roadBlocker && dist(q, p) < (q.r || 0) + 80),
            );
            if (selected) Object.assign(marker, selected);
          }
          z.landmarkRoadShoulderVersion = 4;
        } finally {
          this.s.zone = previousZone;
        }
      }
      townVisualClearance(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.townVisualClearanceVersion === 3
        )
          return;
        const previousZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const i = this.regionIndex(z.id);
          const centers = [D.towns[i], D.minors[i]].map(([x, y]) => ({ x, y }));
          const houses = z.props
            .filter(
              (p) =>
                p.roadBlocker &&
                /house|cottage|workshop|boathouse|smithy|forgehouse/.test(p.structure || ''),
            )
            .sort((a, b) => String(a.id).localeCompare(String(b.id)));
          const fixed = [];
          const houseSet = new Set(houses);
          const services = Object.values(R.serviceOffsets).map(([x, y]) => ({
            x: D.towns[i][0] + x,
            y: D.towns[i][1] + y,
          }));
          // Existing rescued specialists may be absent from the current zone.
          // Keep their eventual staffed plots free on every save, not only
          // after an instructor/blacksmith is rescued.
          const clearance = (point, house) => {
            if (this.blocked(point.x, point.y, z.id, 46, true)) return false;
            if (this.distanceToRoad(z, point) < this.roadSetback(house)) return false;
            if (services.some((n) => dist(point, n) < 165)) return false;
            if (z.npcs.some((n) => dist(n, point) < (n.kind === 'landmark' ? 165 : 135)))
              return false;
            if (z.nodes.some((n) => dist(n, point) < 110)) return false;
            if (z.buildings.some((b) => dist(b, point) < 235)) return false;
            if (z.enemies.some((e) => e.hp > 0 && dist(e.home || e, point) < 195)) return false;
            const touching = (other) => {
              if (other === house || other.roadTrace || other.structure === 'road-ruts')
                return false;
              const solid =
                other.roadBlocker ||
                /house|cottage|workshop|forge|boathouse|smithy|barracks|hall|tower|tent|palisade|shelter|watchpost|large-tree/.test(
                  other.structure || '',
                );
              if (solid) {
                // Compare actual projected centers. Two roofs can overlap on
                // screen even when their world-space circles do not collide.
                const projectedX = (point.x - point.y - other.x + other.y) * 0.76;
                const projectedY = (point.x + point.y - other.x - other.y) * 0.27;
                return Math.abs(projectedX) < 145 && Math.abs(projectedY) < 104;
              }
              return dist(point, other) < (other.r || 0) + 65;
            };
            return !fixed.some(touching) && !z.props.some((p) => !houseSet.has(p) && touching(p));
          };
          // Prefer the town rear and lateral plots; do not squeeze another
          // building onto the main street simply because the anchor is legal.
          for (const house of houses) {
            const base = { x: house.x, y: house.y };
            if (clearance(base, house)) {
              fixed.push(house);
              continue;
            }
            const center = centers.slice().sort((a, b) => dist(a, base) - dist(b, base))[0];
            const outward =
              dist(base, center) > 5
                ? Math.atan2(base.y - center.y, base.x - center.x)
                : -Math.PI / 2;
            let found = null;
            for (const radius of [
              110, 180, 260, 350, 450, 570, 700, 840, 980, 1150, 1350, 1550, 1800,
            ]) {
              for (let j = 0; j < (radius ? 32 : 1); j++) {
                const fan = j === 0 ? 0 : Math.ceil(j / 2) * (j % 2 ? 1 : -1);
                const angle = outward + (fan * Math.PI) / 16;
                const point = {
                  x: base.x + Math.cos(angle) * radius,
                  y: base.y + Math.sin(angle) * radius,
                };
                if (!clearance(point, house)) continue;
                found = point;
                break;
              }
              if (found) break;
            }
            if (found) Object.assign(house, found);
            fixed.push(house);
          }
          // Paths terminate at the final door frontage, after roof reflow.
          z.footpaths = [];
          if (z.id === 'vale') {
            const houses = z.props.filter(
              (p) =>
                /vale-cottage/.test(p.structure || '') &&
                dist(p, { x: D.towns[0][0], y: D.towns[0][1] }) < 650,
            );
            for (const house of houses) {
              const near = this.nearestRoadPoint(z, house);
              if (!near || dist(near, house) < 155) continue;
              const angle = Math.atan2(near.y - house.y, near.x - house.x),
                door = { x: house.x + Math.cos(angle) * 100, y: house.y + Math.sin(angle) * 100 },
                path = this.route(near, door);
              if (path.length) z.footpaths.push([near, ...path]);
            }
          }
          z.townVisualClearanceVersion = 3;
        } finally {
          this.s.zone = previousZone;
        }
      }
      rollbackDev233GlobalStreets(z) {
        // A dev.233 save may already contain the rejected *second* automatic pass.
        // Reverse only coordinates and Crown connector shapes with demonstrated
        // exact AFTER-state matches. Preserve every ID, reward and player camp.
        if (
          !['frontier', 'crown'].includes(z.id) ||
          z.finalStreetClearanceVersion !== 1 ||
          z.regionalStreetRollbackVersion === 1
        )
          return;
        const near = (a, b) => Math.abs(a - b) <= 0.06;
        for (const [type, key, oldX, oldY, newX, newY] of dev233StreetInverse[z.id]) {
          const mark = key.lastIndexOf('#'),
            id = key.slice(0, mark),
            number = Number(key.slice(mark + 1)),
            candidates = (z[type] || []).filter(
              (p) => String(p.id || p.structure || p.kind || 'unknown') === id,
            ),
            p = candidates[number - 1];
          if (!p || !near(p.x, newX) || !near(p.y, newY)) continue;
          p.x = oldX;
          p.y = oldY;
          if (type === 'npcs') {
            const placements = z[z.id + 'TownPlacements'];
            const cached = placements?.[id];
            if (cached && near(cached[0], newX) && near(cached[1], newY))
              placements[id] = [oldX, oldY];
            if (
              this.s.refugeSite?.zone === z.id &&
              this.s.refugeSite.id === id &&
              near(this.s.refugeSite.x, newX) &&
              near(this.s.refugeSite.y, newY)
            )
              Object.assign(this.s.refugeSite, { x: oldX, y: oldY });
          }
        }
        if (z.id === 'crown' && Array.isArray(z.roads)) {
          // Never remove an authored or player road on a vague endpoint guess:
          // length AND polyline vertex count must match a witnessed new link.
          z.roads = z.roads.filter(
            (road) =>
              !dev233CrownLinks.some(
                ([x, y, tx, ty, count, length]) =>
                  road.length === count &&
                  near(road[0].x, x) &&
                  near(road[0].y, y) &&
                  near(road.at(-1).x, tx) &&
                  near(road.at(-1).y, ty) &&
                  near(
                    road.reduce((sum, p, i) => sum + (i ? dist(p, road[i - 1]) : 0), 0),
                    length,
                  ),
              ),
          );
        }
        z.regionalStreetRollbackVersion = 1;
      }
      distanceToRoad(z, point) {
        let nearest = Infinity;
        for (const path of z.roads || [])
          for (let j = 1; j < path.length; j++)
            nearest = Math.min(nearest, this.distanceToSegment(point, path[j - 1], path[j]));
        return nearest;
      }
      roadSetback(p) {
        if (p.marchSpan || p.marchRail) return 85; // 26 post + 31 road + 28 clearance.
        if (p.greenwoodWall) return 60; // Low line-built perimeter: cart half-width 31 + wall 5 + party 20, not a house roof.
        if (p.structure === 'fruit-cellar') return 110; // Low earth-bank entrance, not a two-storey roof.
        if (p.stronghold && p.r > 0) return 85;
        if (p.roadTrace) return 0; // Only deliberately flat road ruts/repairs.
        // Building anchors sit below much of their painted roof; reserve more
        // than the collision circle so rooftops do not cover carriageways.
        if (p.roadBlocker) return (p.r || 0) + 175;
        if (
          /house|cottage|workshop|forge|watchpost|tower|tent|stockade|wall|barracks|gate|roost|lean-to|palisade|foundation|shelter|stable|mangrove|dead-tree/i.test(
            p.structure || '',
          )
        )
          return Math.max((p.r || 0) + 125, 165);
        if (/market|stall|field-kitchen/i.test(p.structure || '')) return 135;
        if (p.r > 0) return p.r + 64;
        return 72;
      }
      clearStreetCorridors(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.streetClearanceVersion === 3
        )
          return;
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const i = this.regionIndex(z.id),
            major = { x: D.towns[i][0], y: D.towns[i][1] },
            minor = { x: D.minors[i][0], y: D.minors[i][1] };
          // Reposition the two refuge buildings: the canonical settlement
          // coordinates are STREET SQUARES, not house footprints.
          const frontages = [
            ['rest', 190],
            ['minor', 180],
            ['board', 95],
            ['supplier', 92],
            ['recruiter', 92],
          ];
          const nearEnemyHome = (p, radius) =>
            z.enemies.some((enemy) => enemy.hp > 0 && dist(enemy.home || enemy, p) < radius);
          const canPlace = (p, item, setback) => {
            // The world coordinate is the building anchor, not its outer wall.
            // Refuge artwork must fit inside map edges at its actual scale.
            if (['rest', 'minor'].includes(item.id)) {
              const size = D.regions[i].size;
              if (Math.min(p.x, p.y, size - p.x, size - p.y) < 115) return false;
            }
            if (this.blocked(p.x, p.y, z.id, Math.max(12, (item.r || 0) + 9), true)) return false;
            if (this.distanceToRoad(z, p) < setback) return false;
            if (
              z.props.some(
                (other) =>
                  other !== item &&
                  dist(other, p) <
                    Math.max(
                      other.ironrootDistrict ? 85 : other.regionalDistrict ? 65 : 0,
                      (other.r || 0) + (item.r || 0) + (other.decorative ? 26 : 29),
                    ),
              )
            )
              return false;
            if (
              z.npcs.some(
                (other) =>
                  other !== item &&
                  dist(other, p) <
                    Math.max(
                      96,
                      (['rest', 'minor'].includes(other.id) ? 82 : 42) +
                        (['rest', 'minor'].includes(item.id) ? 36 : 0),
                    ),
              )
            )
              return false;
            // A shifted solid must not block existing patrol homes, ranged
            // engagement lanes, or the mandatory clear approach to a boss.
            if ((item.r || 0) > 0 && nearEnemyHome(p, (item.r || 0) + 145)) return false;
            return (
              !z.nodes.some((node) => dist(node, p) < (item.r || 0) + 55) &&
              !z.buildings.some((building) => building !== item && dist(building, p) < 165)
            );
          };
          const moveOffRoad = (item, setback) => {
            if (this.distanceToRoad(z, item) >= setback) return true;
            const base = { x: item.x, y: item.y },
              center = dist(base, major) <= dist(base, minor) ? major : minor;
            // Prefer moving outward into a frontage plot, retaining the
            // object's original street/district and deterministic identity.
            const outward =
              dist(base, center) > 10
                ? Math.atan2(base.y - center.y, base.x - center.x)
                : -Math.PI * 0.75;
            for (const radius of [55, 85, 115, 145, 180, 220, 270, 320, 380, 430, 480]) {
              for (let j = 0; j < 24; j++) {
                const fan = j === 0 ? 0 : Math.ceil(j / 2) * (j % 2 ? 1 : -1);
                const angle = outward + (fan * Math.PI) / 12,
                  p = {
                    x: base.x + Math.cos(angle) * radius,
                    y: base.y + Math.sin(angle) * radius,
                  };
                if (!canPlace(p, item, setback)) continue;
                item.x = p.x;
                item.y = p.y;
                return true;
              }
            }
            return false;
          };
          // Saved/player-built barracks are large buildings too. Relocate
          // a historical barracks before placing town services so neither
          // building encroaches on the newly planned right-of-way.
          for (const building of z.buildings) moveOffRoad(building, 175);
          for (const [id, setback] of frontages) {
            const npc = z.npcs.find((n) => n.id === id);
            if (!npc) continue;
            // Services retain their original playable squares even though
            // their buildings/stands occupy neighboring frontage parcels.
            if (id === 'rest') npc.servicePoint = { ...major };
            if (id === 'minor') npc.servicePoint = { ...minor };
            moveOffRoad(npc, setback);
          }
          // Generated forest obstacles must not invade the immediate living
          // and firing space of established ranged monster homes. Named habitat
          // architecture is untouched; only anonymous random trees are thinned.
          const rangedHomes = z.enemies
            .filter((enemy) => enemy.hp > 0 && (enemy.ranged || enemy.hybrid))
            .map((enemy) => enemy.home || enemy);
          z.props = z.props.filter(
            (p) =>
              !String(p.id || '').startsWith('forest-') ||
              !rangedHomes.some((home) => dist(p, home) < (p.r || 0) + 70),
          );
          // Full corridor audit, not only collision-bearing props: market
          // stalls, carts, heaps, decorative houses and trees are visual
          // obstacles too. Keep every ID/scene role; move, do not erase.
          const affected = z.props
            .filter((p) => !p.roadTrace)
            .filter((p) => this.distanceToRoad(z, p) < this.roadSetback(p))
            .sort((a, b) => (b.r || 0) - (a.r || 0) || a.id.localeCompare(b.id));
          for (const prop of affected) moveOffRoad(prop, this.roadSetback(prop));
          z.streetClearanceVersion = 3;
        } finally {
          this.s.zone = oldZone;
        }
      }
      millhavenOnboardingLayout(z) {
        const cfg = R.millhavenOnboarding;
        if (z.id !== 'vale' || z.millhavenOnboardingVersion === cfg.version) return;
        const by = (id) => z.npcs.find((n) => n.id === id),
          captain = by('recruiter'),
          supplier = by('supplier'),
          refuge = by('rest'),
          orchard = by('minor'),
          house = z.props.find((p) => p.id === cfg.refugeHouse),
          workshop = z.props.find((p) => p.id === cfg.orchardHouse);
        if (![captain, supplier, refuge, orchard, house, workshop].every(Boolean)) return;
        const point = (p) => ({ x: p.x, y: p.y }),
          swap = (a, b) => {
            const old = point(a);
            Object.assign(a, point(b));
            Object.assign(b, old);
          };
        swap(captain, supplier);
        swap(refuge, house);
        // Reuse an existing western orchard home plot rather than placing a
        // recovery house among the eastern Goblins or across a hostile fort.
        swap(orchard, workshop);
        refuge.servicePoint = {
          x: refuge.x + cfg.refugeDoorOffset.x,
          y: refuge.y + cfg.refugeDoorOffset.y,
        };
        orchard.servicePoint = { ...cfg.orchardDoor };
        z.millhavenOnboardingVersion = cfg.version;
        if (this.s.refugeSite?.zone === z.id) {
          const site = by(this.s.refugeSite.id);
          if (site?.kind === 'rest')
            Object.assign(this.s.refugeSite, site.servicePoint || point(site));
        }
        // Replace only paths to moved homes. Keep IDs, towns, roads, enemies,
        // all other scenery and player-built camps intact on old and new runs.
        const moved = [house, workshop, refuge, orchard];
        z.footpaths = (z.footpaths || []).filter(
          (path) => !path.some((p) => moved.some((home) => dist(p, home) < 160)),
        );
        for (const site of [refuge, house, workshop]) {
          const near = this.nearestRoadPoint(z, site),
            door = site.servicePoint || point(site);
          if (near) z.footpaths.push([near, ...this.route(near, door)]);
        }
        const trail = [...cfg.orchardTrail, orchard.servicePoint];
        const footpath = [trail[0]];
        for (let i = 1; i < trail.length; i++) footpath.push(...this.route(trail[i - 1], trail[i]));
        z.footpaths.push(footpath);
      }
      greenwoodOnboardingClearance(z) {
        if (
          z.id !== 'vale' ||
          (z.greenwoodFrontageVersion === 1 && z.greenwoodFrontageRoadVersion === z.roadVersion)
        )
          return;
        const previous = this.s.zone;
        this.s.zone = z.id;
        try {
          let complete = true;
          const refuge = z.npcs.find((n) => n.id === 'rest');
          if (refuge && refuge.y < 115) {
            const old = { ...refuge.servicePoint },
              target = { x: refuge.x, y: 130 },
              door = { x: old.x, y: old.y + target.y - refuge.y };
            if (
              !this.blocked(target.x, target.y, z.id, 20, true) &&
              !this.blocked(door.x, door.y, z.id, 15) &&
              this.distanceToRoad(z, target) >= 190
            ) {
              Object.assign(refuge, target);
              refuge.servicePoint = door;
              if (this.s.refugeSite?.zone === z.id && this.s.refugeSite.id === 'rest')
                Object.assign(this.s.refugeSite, door);
              for (const path of z.footpaths || []) {
                if (dist(path.at(-1), old) > 1) continue;
                const route = this.route(path[0], door);
                if (route.length) path.splice(1, path.length - 1, ...route);
                else complete = false;
              }
            } else complete = false;
          }
          for (const id of ['settlement-major-0', 'settlement-major-6']) {
            const house = z.props.find((p) => p.id === id);
            if (!house) {
              complete = false;
              continue;
            }
            const setback = this.roadSetback(house);
            if (this.distanceToRoad(z, house) >= setback) continue;
            const center = house,
              near = this.nearestRoadPoint(z, center),
              away = near ? Math.atan2(center.y - near.y, center.x - near.x) : 0;
            const hostileCenters = (R.creatureStrongholds || [])
              .filter((hold) => hold.region === z.id)
              .map((hold) => this.creatureStrongholdCenter(z, hold))
              .filter(Boolean);
            const fits = (p) => {
              const size = D.regions[0].size;
              if (
                Math.min(p.x, p.y, size - p.x, size - p.y) < 115 ||
                this.blocked(p.x, p.y, z.id, Math.max(house.r || 32, 60), true) ||
                this.distanceToRoad(z, p) < setback ||
                this.distanceToRoad(z, p) > 360 ||
                z.minis.some((m) => dist(m, p) < 280) ||
                hostileCenters.some((c) => dist(c, p) < 260)
              )
                return false;
              if (
                z.props.some(
                  (q) =>
                    q !== house &&
                    /house|cottage|workshop/.test(q.structure || '') &&
                    Math.abs((p.x - p.y - q.x + q.y) * 0.76) < 110 &&
                    Math.abs((p.x + p.y - q.x - q.y) * 0.27) < 110,
                )
              )
                return false;
              if (
                z.nodes.some((n) => dist(n, p) < 100) ||
                z.enemies.some((e) => e.hp > 0 && dist(e.home || e, p) < 120) ||
                z.buildings.some((b) => dist(b, p) < 165) ||
                z.props.some((q) => q !== house && dist(q, p) < (house.r || 32) + (q.r || 0) + 35)
              )
                return false;
              return !z.npcs.some((n) => {
                const point = n.servicePoint || n,
                  dx = (p.x - p.y - point.x + point.y) * 0.76,
                  dy = (p.x + p.y - point.x - point.y) * 0.27;
                // The roof extends upward from its base. Reserve the real
                // service door/actor, not just a circular collision anchor.
                return dist(point, p) < 100 || (Math.abs(dx) < 75 && dy > -12 && dy < 110);
              });
            };
            let selected = null;
            for (const radius of [
              0, 20, 35, 55, 80, 115, 150, 190, 225, 270, 320, 380, 450, 520, 600, 690, 790,
            ]) {
              for (let j = 0; j < (radius ? 32 : 1); j++) {
                const fan = j === 0 ? 0 : Math.ceil(j / 2) * (j % 2 ? 1 : -1),
                  angle = away + (fan * Math.PI) / 16,
                  p = {
                    x: center.x + Math.cos(angle) * radius,
                    y: center.y + Math.sin(angle) * radius,
                  };
                if (fits(p)) {
                  selected = p;
                  break;
                }
              }
              if (selected) break;
            }
            if (!selected) {
              // Existing player camps can occupy the nearest free parcel.
              // Search a finite regional grid, nearest first, rather than
              // delete scenery, move the camp or lower the roof setback.
              const candidates = [],
                size = D.regions[0].size;
              for (let x = 125; x <= size - 125; x += 50)
                for (let y = 125; y <= size - 125; y += 50) candidates.push({ x, y });
              candidates.sort((a, b) => dist(a, center) - dist(b, center));
              selected = candidates.find(fits) || null;
            }
            if (selected) {
              Object.assign(house, selected);
              const door = this.safe(house.x + 35, house.y + 100, z.id),
                road = this.nearestRoadPoint(z, door),
                path = road && this.route(road, door);
              if (path?.length && dist(path.at(-1), door) < 35)
                (z.footpaths ||= []).push([road, ...path]);
              else complete = false;
            } else complete = false; // Never mark a rejected essential repair as complete.
          }
          if (complete) {
            z.greenwoodFrontageVersion = 1;
            z.greenwoodFrontageRoadVersion = z.roadVersion;
          }
        } finally {
          this.s.zone = previous;
        }
      }
      marchRedoubtLayout(z) {
        if (z.id !== 'march' || z.marchFortVersion === 1 || checkedMarch.has(z)) return;
        checkedMarch.add(z);
        const nest = z.npcs.find(n => n.id === 'mire-nests');
        if (!nest) return;
        // A single opening facing the original approach. At most 50 units
        // between centers so the existing circular movement blockers touch.
        const gate = z.npcs.find(n => n.id === 'mini-field-mire');
        const approach = z.roads.find(r => r.at(-1)?.x === 2020 && r.at(-1).y === 1120);
        const east = z.roads.find(r => r[0]?.x === 2020 && r[0].y === 1120);
        const old = z.props.filter(p => p.mini === 'field-mire' && p.structure === 'palisade');
        if (!gate || !approach || !east || !old.length) return;
        const corners = [[1980, 1035], [1980, 886], [2110, 770], [2410, 770], [2530, 890], [2530, 1210], [2410, 1330], [2080, 1330], [1980, 1230], [1980, 1190]];
        const wall = [];
        for (let j = 1; j < corners.length; j++) {
          const [x, y] = corners[j - 1],
            [u, v] = corners[j],
            d = Math.hypot(u - x, v - y);
          const count = Math.ceil(d / 50);
          for (let k = 0; k < count; k++) {
            const a = k / count,
              b = (k + 1) / count;
            const start = {
                x: x + a * (u - x),
                y: y + a * (v - y)
              },
              end = {
                x: x + b * (u - x),
                y: y + b * (v - y)
              };
            const w = old[wall.length] || {
              id: 'mini-wall-field-mire-bank-' + wall.length,
              structure: 'palisade',
              mini: 'field-mire',
              icon: '🪨'
            };
            wall.push({
              ...w,
              x: (start.x + end.x) / 2,
              y: (start.y + end.y) / 2,
              r: 25,
              marchSpan: {
                a: start,
                b: end
              }
            });
          }
        }
        const fence = z.props.filter(p => p.stronghold === 'mire-nest-hold' && p.structure === 'palisade');
        const rails = [[1700, 1285], [1700, 1335], [1700, 1385], [1750, 1385], [1800, 1385], [1850, 1385], [1900, 1385]];
        if (fence.length !== rails.length || old.length > wall.length || z.props.length - old.length + wall.length + 7 > 512) return;
        if ([...fence, ...old].some(p => p.owned || p.custom || p.playerOwned)) return;
        const bank = fence.map((p, i) => ({
          ...p,
          x: rails[i][0],
          y: rails[i][1],
          marchRail: i < 2 ? 2 : 1
        }));
        // Older saves can have people or a Barracks on the new perimeter.
        // Defer the complete site until a later load, never move an occupant.
        const occupied = [...z.buildings, ...z.enemies.filter(e => e.hp > 0), ...z.props.filter(p => !p.decorative && p.r && !old.includes(p) && !fence.includes(p))];
        if (this.s.zone === z.id) occupied.push(this.hero, ...this.s.party);
        if ([...wall, ...bank].some(w => occupied.some(e => Math.hypot(w.x - e.x, w.y - e.y) < w.r + (e.r || 15)))) return;
        z.props = z.props.filter(p => !old.includes(p) && !fence.includes(p)).concat(wall, bank);
        Object.assign(gate, {
          x: 1980,
          y: 1113
        });
        Object.assign(nest, {
          x: 1810,
          y: 1260
        });
        for (const t of z.ownerDefensiveTraps || []) if (t.owner === "mire-nest-hold") Object.assign(t, {
          x: 1995,
          y: 1113
        });
        z.roads = z.roads.map(path => path === approach ? [...path.slice(0, -1), {
          x: 1980,
          y: 1113
        }, {
          x: 2160,
          y: 1113
        }] : path === east ? [{
          x: 2520,
          y: 520
        }, {
          x: 2620,
          y: 760
        }, {
          x: 2680,
          y: 1070
        }, ...path.slice(2)] : path);
        const yard = {
          "lantern-coast-160": [2840, 1150],
          "lantern-coast-164": [2840, 960],
          "lantern-coast-161": [2770, 1290],
          "lantern-coast-162": [2790, 1050],
          "lantern-coast-166": [2770, 1190],
          "lantern-coast-167": [2770, 1110],
          "aesthetic-nature-83": [2750, 1340],
          'world-life-field-18': [2150, 905],
          'world-life-field-19': [1770, 1205],
          'world-life-field-20': [1670, 1280],
          'world-life-field-21': [2410, 975],
          'world-life-field-22': [2400, 1110],
          'world-life-field-23': [2260, 855],
          'stronghold-mire-nest-hold-prop-2': [1780, 1440],
          'stronghold-mire-nest-hold-prop-4': [1730, 1445],
          'stronghold-mire-nest-hold-prop-5': [1850, 1460],
          'stronghold-mire-nest-hold-lived-3': [1920, 1450],
          'owner-occupied-light-mire-nest-hold': [1710, 1380]
        };
        for (const p of z.props) if (p.decorative && !p.custom && !p.owned && !p.playerOwned && Object.hasOwn(yard, p.id)) [p.x, p.y] = yard[p.id];
        for (const [id, structure, x, y] of [['command', 'lean-to', 2300, 815], ['stores', 'supply-stack', 2410, 870], ['arms', 'weapon-rack', 2100, 1235], ['mess', 'cookfire', 2230, 960], ['seat', 'drift-seat', 2310, 965], ['shelter', 'lean-to', 2160, 1290], ['barrel', 'barrel', 2410, 1210]]) {
          z.props.push({
            id: 'mire-yard-' + id,
            structure,
            x,
            y,
            r: 0,
            decorative: true
          });
        }
        z.marchFortVersion = 1;
      }
      marchArrivalLayout(z) {
        if (z.id !== 'march' || z.reedportStandVersion === 1) return;
        const wagon = z.npcs.find((n) => n.id === 'return');
        if (!wagon) return;
        const stand = R.travelArrivalStands.march;
        Object.assign(wagon, stand);
        z.roads = z.roads.map((road) =>
          road[0]?.x === priorMarchStand.x && road[0].y === priorMarchStand.y ? [{ ...stand }, ...road.slice(1)] : road,
        );
        z.reedportStandVersion = 1;
      }
      marchSceneryLayout(z) {
        if (z.id !== 'march' || z.marchSceneryVersion === 2) return;
        const board = z.npcs.find((n) => n.id === 'board');
        if (board) Object.assign(board, { x: 245, y: 1150 });
        // Two town services formerly landed in tidal water and were pruned on reload.
        for (const id of ['aesthetic-town-0', 'aesthetic-town-7']) {
          if (z.props.some((p) => p.id === id)) continue;
          const [structure, x, y] = marchScenery[id];
          z.props.push({ id, x, y, structure, r: 0, decorative: true });
        }
        for (const p of z.props) {
          if (!p.decorative || p.r !== 0 || p.playerOwned || p.owned || p.custom) continue;
          // The second review moves only town assets. Do not reapply the
          // earlier scenery pass over a completed redoubt or eastern road.
          if (z.marchSceneryVersion === 1 && !String(p.id).startsWith('aesthetic-town-') &&
              p.id !== 'world-life-civilian-2' && p.id !== 'aesthetic-nature-19') continue;
          const entry = marchScenery[p.id];
          if (entry && entry[0] === p.structure) [p.x, p.y] = [entry[1], entry[2]];
        }
        z.marchSceneryVersion = 2;
      }
      reedportRefugeSpacing(z) {
        if (z.id !== 'march' || z.reedportRefugeSpacingVersion === 1) return;
        // Keep the refuge frontage open. These are decorative town services,
        // not deleted objects or changes to player buildings/enemy territory.
        const layout = z.marchSceneryVersion ? {} : {
          'aesthetic-town-0': [150, 1600],
          'aesthetic-town-5': [600, 1550],
          'aesthetic-town-7': [80, 1680],
          'aesthetic-town-99': [300, 1750],
        };
        for (const [id, [x, y]] of Object.entries(layout)) {
          const p = z.props.find((p) => p.id === id);
          if (p) Object.assign(p, { x, y });
        }
        const recruiter = z.npcs.find((n) => n.id === 'recruiter');
        if (recruiter) Object.assign(recruiter, { x: 650, y: 800 });
        z.reedportRefugeSpacingVersion = 1;
      }
      // Combat-only low-spec world. The campaign terrain generator never runs here.
      arenaStages() {
        const stages = [{ id: 'hub', label: 'Safe hub · specialists', region: 0, kind: 'hub' }];
        for (const [region, r] of D.regions.entries()) {
          stages.push({
            id: r.id + '-ordinary',
            label: r.name + ' · ordinary enemies',
            region,
            kind: 'ordinary',
          });
          stages.push({
            id: r.id + '-guardians',
            label: r.name + ' · guardians and captain',
            region,
            kind: 'guardians',
          });
          if (r.id === 'march' || r.id === 'frontier')
            stages.push({
              id: r.id + '-night',
              label: r.name + ' · night enemies',
              region,
              kind: 'night',
            });
          for (const boss of D.bosses.filter((b) => b.region === r.id)) {
            stages.push({
              id: 'boss-' + boss.id,
              label: r.name + ' · ' + boss.name + ' · Regular',
              region,
              kind: 'boss',
              boss: boss.id,
              form: 'normal',
            });
            stages.push({
              id: 'boss-' + boss.id + '-true',
              label: r.name + ' · ' + boss.name + ' · TRUE',
              region,
              kind: 'boss',
              boss: boss.id,
              form: 'true',
            });
          }
        }
        return stages;
      }
      arenaZone() {
        const old = this.s.zones.arena;
        // Extremely hot: zone() is used by every combat and draw step. Do not
        // rebuild the catalog of stage objects when the actor roster is unchanged.
        if (old?.arenaStage === this.s.arenaStage) return old;
        const stage =
          this.arenaStages().find((s) => s.id === this.s.arenaStage) || this.arenaStages()[0];
        const z = {
          id: 'arena',
          arenaStage: stage.id,
          enemies: [],
          props: [],
          npcs: [],
          buildings: [],
          nodes: [],
          packTimers: {},
          clock: 0,
        };
        this.s.zones.arena = z;
        z.npcs.push({
          id: 'arena-guide',
          kind: 'arena-guide',
          name: 'Arena Guide',
          x: stage.kind === 'hub' ? 900 : 520,
          y: stage.kind === 'hub' ? 1080 : 870,
          icon: '🧭',
        });
        const spawn = (def, x, y, options = {}) => {
          const enemy = this.makeEnemy(def, { x, y });
          // Native AI/combat, but no campaign rewards, victories or unlocks.
          // Temporary encounter fixture, not a "summon": that flag changes
          // real enemy AI, ranged roles, leashes and tactical support.
          enemy.arenaFixture = true;
          enemy.pack = options.pack || 'arena-' + stage.id;
          Object.assign(enemy, options);
          z.enemies.push(enemy);
          return enemy;
        };
        const region = D.regions[stage.region],
          species = D.species[stage.region];
        if (stage.kind === 'hub') {
          for (const [i, boss] of D.bosses
            .filter((b) => b.captive && b.id !== 'darklord')
            .entries()) {
            // Wide service rows keep names readable and leave a direct walking
            // corridor from the entry to the Guide, Trainer and recovery.
            z.npcs.push({
              id: 'arena-specialist-' + boss.id,
              kind: R.teachers[boss.id] ? 'teacher' : boss.id === 'archive' ? 'alchemist' : 'smith',
              family: boss.id,
              name: boss.captive,
              x: 1120 + (i % 4) * 245,
              y: 640 + Math.floor(i / 4) * 320,
              icon: '👤',
            });
          }
          z.npcs.push({
            id: 'arena-level-trainer',
            kind: 'arena-level-trainer',
            name: 'Level Trainer',
            x: 730,
            y: 995,
            icon: '⭐',
          });
          z.npcs.push({
            id: 'arena-recovery',
            kind: 'arena-recovery',
            name: 'Free recovery',
            x: 810,
            y: 1320,
            icon: '💚',
          });
        } else if (stage.kind === 'ordinary' || stage.kind === 'guardians') {
          const guardian = stage.kind === 'guardians';
          // Native campaign HP/damage values, not new arena balance math.
          const hp = 65 + stage.region * 105,
            damage = 7 + stage.region * 8;
          for (let i = 0; i < (guardian ? 3 : 4); i++) {
            const sp = species[i % species.length];
            const e = spawn(
              {
                species: sp[0],
                name: sp[1] + (guardian ? ' guardian' : ''),
                icon: sp[2],
                level: stage.region * 3 + 1 + (guardian ? 1 : 0),
                hp,
                damage,
                gold: 0,
                xp: 0,
              },
              1400 + (i % 2) * 250,
              830 + Math.floor(i / 2) * 350,
              {
                pack: 'arena-' + stage.id + '-' + Math.floor(i / 2),
                ...(guardian ? { guard: true, guardianBalanceVersion: 2 } : {}),
              },
            );
            this.configureEnemy(e, i);
          }
          if (guardian) {
            const id = stage.region === 3 ? 'frontier-overseer' : 'supply-' + region.id;
            const profile = R.roomCaptains?.[id];
            if (profile) {
              const sp = species[0];
              const e = spawn(
                {
                  species: profile.species || sp[0],
                  name: profile.name,
                  icon: sp[2],
                  level: stage.region * 3 + 2,
                  hp: hp * 2,
                  damage: damage * 1.25,
                  gold: 0,
                  xp: 0,
                },
                1900,
                1050,
                {
                  captain: true,
                  captainProfile: id,
                  captainMentor: profile.mentor,
                  captainVisualIdol: profile.visualIdol || profile.mentor,
                  visualScale: profile.visualScale || 1.16,
                  specialCd: 0,
                  ...(id === 'frontier-overseer'
                    ? { fieldCaptain: true, fieldCaptainVersion: 1 }
                    : { roomCaptain: true, roomGuard: true, guard: true, roomCaptainVersion: 1 }),
                },
              );
              this.configureEnemy(e, 3);
            }
          }
        } else if (stage.kind === 'night') {
          // Native night-enemy variants, on demand instead of timed world spawns.
          const id = region.id === 'march' ? 'wraith' : 'stalker';
          const cfg = R.nightEnemyCombat[id];
          for (let i = 0; i < 2; i++) {
            const e = spawn(
              {
                species: id,
                name: region.id === 'march' ? 'Lantern wraith' : 'Ash stalker',
                icon: '👻',
                level: stage.region * 3 + 2,
                hp: Math.round((120 + stage.region * 100) * cfg.hp),
                damage: Math.round((12 + stage.region * 7) * cfg.damage),
                gold: 0,
                xp: 0,
              },
              1450 + i * 260,
              900 + i * 300,
              {
                nightOnly: true,
                nightBalanceVersion: 1,
                specialCd: 1 + i * 0.35,
              },
            );
            this.configureEnemy(e, i);
          }
        } else if (stage.kind === 'boss') {
          const boss = this.boss(stage.boss);
          if (boss) {
            const enemy = this.bossEnemy(boss, stage.form || 'normal', { x: 1770, y: 1080 });
            enemy.arenaFixture = true;
            enemy.pack = 'arena-' + stage.id;
            z.enemies.push(enemy);
            if (boss.id !== 'darklord')
              for (let i = 0; i < 2; i++) {
                const sp = species[i % species.length];
                const e = spawn(
                  {
                    species: sp[0],
                    name: sp[1] + ' guardian',
                    icon: sp[2],
                    level: Math.max(1, boss.level - 1),
                    hp: 65 + stage.region * 105,
                    damage: 7 + stage.region * 8,
                    gold: 0,
                    xp: 0,
                  },
                  1510,
                  770 + 600 * i,
                  { guard: true, guardianBalanceVersion: 2 },
                );
                this.configureEnemy(e, i);
              }
          }
        }
        return z;
      }
      arenaContainActors() {
        if (this.s.mode !== 'arena') return;
        const size = this.zoneSize(),
          actors = [this.hero, ...this.s.party, ...this.zone().enemies];
        for (const actor of actors) {
          if (!Number.isFinite(actor.x) || !Number.isFinite(actor.y)) continue;
          // Navigation.move() samples with a minimum 15px segment radius.
          // Clamping a 14px hero only by actorRadius would leave its center
          // one pixel outside that segment and trap *both* movement directions.
          const radius = Math.max(15, this.actorRadius(actor)),
            low = 40 + radius,
            high = size - 40 - radius;
          actor.x = Math.max(low, Math.min(high, actor.x));
          actor.y = Math.max(low, Math.min(high, actor.y));
        }
      }
      arenaSelectStage(id) {
        if (this.s.mode !== 'arena' || !this.arenaStages().some((s) => s.id === id)) return false;
        this.clearEncounterUnits();
        this.clearPartyCharges();
        this.s.arenaStage = id;
        this.s.arenaRegion = this.arenaStages().find((s) => s.id === id).region;
        this.s.pending = {};
        this.s.projectiles = [];
        this.s.hazards = [];
        this.s.heroTarget = null;
        this.hero.order = null;
        this.hero.x = id === 'hub' ? 650 : 700;
        this.hero.y = id === 'hub' ? 1070 : 1060;
        for (const [i, member] of this.s.party.entries()) {
          member.x = 600 + i * 110;
          member.y = 1170;
          member.order = null;
        }
        delete this.s.zones.arena;
        this.zone();
        // Stay within the v4 save contract (mercyTime: 0–10 seconds).
        this.s.mercyTime = 10;
        this.say('Arena destination: ' + this.arenaStages().find((s) => s.id === id).label);
        return true;
      }
      arenaLevelUp() {
        if (this.s.mode !== 'arena' || this.hero.level >= 10000 || this.hero.hp <= 0) return false;
        // One interaction = one real XP threshold and exactly one level-up.
        // The existing progression system awards HP, talent points, and notices.
        const oldLevel = this.hero.level;
        this.xp(this.xpRequired() - this.hero.xp);
        return this.hero.level === oldLevel + 1;
      }
      arenaRest() {
        if (this.s.mode !== 'arena') return false;
        this.clearTonic({ renew: true });
        this.restoreFullHp(this.hero);
        this.hero.mp = this.hero.maxMp;
        this.clearControl(this.hero);
        this.hero.supportEffects = [];
        this.s.party.forEach((u) => {
          this.restoreFullHp(u);
          u.supportEffects = [];
          u.order = null;
        });
        return true;
      }
      arenaBuildBarracks() {
        if (this.s.mode !== 'arena') return null;
        const z = this.zone();
        if (z.buildings.length >= 4) return z.buildings[z.buildings.length - 1];
        const b = {
          id: 'arena-barracks-' + this.s.nextId++,
          kind: 'barracks',
          name: 'Arena Barracks',
          icon: '🏗️',
          theme: 'vale',
          x: Math.min(1850, this.hero.x + 110),
          y: this.hero.y,
          progress: 4,
          full: true,
          queue: 0,
          queueType: null,
          upgradeProgress: 0,
          upgradePaid: true,
          interactionOnly: true,
        };
        z.buildings.push(b);
        return b;
      }
      zone() {
        if (this.s.mode === 'arena') return this.arenaZone();
        if (this.s.zones[this.s.zone]) {
          const z = this.s.zones[this.s.zone];
          if(z.id==="march" && z.marchWetlands===1)return R.marches.apply(this,z);
          if (
            z.id === 'vale' &&
            R.greenwoodLayout?.version === 2 &&
            z.greenwoodRedesignScene === R.greenwoodLayout.sceneVersion
          ) {
            this.syncThornArrival(z);
            this.setSceneryTraversal(z);
            // Restore the final road footprint before either countryside overlay
            // positions scenery; no scene-5 regeneration or unrelated map changes.
            this.greenwoodRoadBridgeFinish?.(z);
            this.greenwoodWatermillScene?.(z);
            this.greenwoodRefinementScene?.(z);
            this.greenwoodCompositionFinish?.(z);
            this.greenwoodTrailLabels?.(z);
            this.greenwoodTributePlacement(z);
            this.greenwoodFreightDepot(z);
            this.ownerOccupiedEnvironment(z);
            return this.greenwoodCompoundFinish?.(finishOutdoor(z, this)) || z;
          }
          this.rollbackDev233GlobalStreets(z);
          this.greenwoodMigrate?.(z);
          // Keep authored generation/migrations on their established geometry.
          // Enable the scoped traversal correction only on the finished scene.
          this.setSceneryTraversal(z, false);
          this.dungeonSpaceLayout(z);
          if (!this.isDungeon()) {
            this.regionalDestinations(z);
            this.roadNetwork(z);
          }
          this.authoredPlaces(z);
          this.clearStreetCorridors(z);
          this.regionalTravelSafety(z);
          this.environmentCoherence(z);
          this.highlandsTreasuryFrontage(z);
          this.clearNamedRoadMarkers(z);
          this.townVisualClearance(z);
          // Environment coherence adds bridge approaches and clears their roads.
          // Space the lived-in courtyard after those final scenic relocations.
          this.strongholdCourtyardClearance(z);
          this.reedportRefugeSpacing(z);
          this.millhavenOnboardingLayout(z);
          this.greenwoodOnboardingClearance(z);
          this.interiorCoherence(z);
          this.foundryFloor(z);
          this.defenderEncounterLayout(z);
          this.frontierEdgeRedistribution(z);
          this.frontierSceneComposition(z);
          this.crownSceneComposition(z);
          this.crownIndustrialCirculation(z);
          this.crownFoundryExterior(z);
          this.crownIndustrialFreight(z);
          this.crownWaterworks(z);
          this.crownHabitat(z);
          this.highlandsLandscape(z);
          this.syncThornArrival(z);
          this.greenwoodFinish?.(z);
          this.greenwoodTrailLabels?.(z);
          this.greenwoodTributePlacement(z);
          this.greenwoodFreightDepot(z);
          // Keep only region-specific late street repairs; do not auto-join all roads.
          this.marchCoastalFinalClearance(z);
          this.clearCrossingsAndRedoubt(z);
          this.setSceneryTraversal(z);
          this.ownerOccupiedEnvironment(z);
          this.marchSceneryLayout(z);
          this.marchRedoubtLayout(z);
          this.marchArrivalLayout(z);
          return this.greenwoodCompoundFinish?.(finishOutdoor(z, this)) || z;
        }
        const i = this.regionIndex(),
          r = D.regions[i],
          dungeon = this.isDungeon(),
          id = this.s.zone;
        const z = {
          id,
          ...(id === 'vale' && R.greenwoodLayout
            ? { greenwoodSourceVersion: R.greenwoodLayout.version }
            : {}),
          ...(id === 'highlands' ? { appalachianSourceVersion: 1 } : {}),
          enemies: [],
          props: [],
          npcs: [],
          buildings: [],
          nodes: [],
          packTimers: {},
          clock: 0,
        };
        this.s.zones[id] = z;
        if (R.dungeonSpace?.[id]) z.dungeonSpaceVersion = R.dungeonSpace[id].version;
        const room = this.supplyRoom();
        if (room) {
          z.room = true;
          z.treasury = room.boss;
          z.npcs.push({
            id: 'exit',
            name: 'Leave ' + room.name,
            kind: 'exit',
            ...R.treasuryEntry.exit,
            icon: '🚪',
          });
          const cacheSpots = R.treasuryCacheSpots?.[id] || [
            [650, 365],
            [720, 690],
            [545, 760],
          ];
          for (let j = 0; j < room.count; j++) {
            const [x, y] = cacheSpots[j];
            const p = this.safe(x, y, id);
            z.npcs.push({
              id: 'bundle-' + j,
              name: room.name + ' cache ' + (j + 1),
              kind: 'bundle',
              index: j,
              ...p,
              icon: '📦',
            });
          }
          if (!this.peace) {
            const i = this.regionIndex(),
              r = D.regions[i],
              sp = D.species[i][0],
              gold = this.regionalEnemyRewards(i, 'roomGuard').gold,
              captainProfile = R.roomCaptains?.[id],
              authored = R.treasuryGuardFormations?.[id],
              posts =
                authored ||
                [
                  [320, 340],
                  [530, 360],
                  [590, 655],
                  [745, 590],
                ].map(([x, y], j) => ({ x, y, captain: j === 3 }));
            for (const [j, slot] of posts.entries()) {
              const captain = !!slot.captain && !!captainProfile,
                p = this.safe(slot.x, slot.y, id),
                e = this.makeEnemy(
                  {
                    species: sp[0],
                    name: captain ? captainProfile.name : slot.name || sp[1] + ' treasury guard',
                    icon: sp[2],
                    level: i * 3 + 2,
                    hp: (65 + i * 105) * (captain ? 2 : 1),
                    damage: (7 + i * 8) * (captain ? 1.25 : 1),
                    gold,
                    xp: this.regionalEnemyRewards(i, 'roomGuard').xp,
                  },
                  p,
                );
              e.guard = true;
              e.roomGuard = true;
              e.mountedCrownRider = !!slot.mountedCrownRider;
              if (e.mountedCrownRider) {
                e.crownTroop = true;
                e.crownAncestry = 'wolf';
              }
              e.pack = id + '-' + (slot.group || 'guard-' + j);
              if (slot.role) e.forcedRole = slot.role;
              if (captain) {
                e.captain = true;
                e.roomCaptain = true;
                e.captainProfile = id;
                e.captainMentor = captainProfile.mentor;
                e.captainVisualIdol = captainProfile.visualIdol || captainProfile.mentor;
                e.visualScale = captainProfile.visualScale || 1.16;
                e.roomCaptainVersion = 1;
              }
              this.configureEnemy(e, j);
              z.enemies.push(e);
            }
          }
          this.treasuryInterior(z);
          this.treasuryGuardPopulation(z);
          this.guardianPopulation(z);
          this.roomCaptainPopulation(z);
          this.interiorCoherence(z);
          this.defenderEncounterLayout(z);
          this.ownerOccupiedEnvironment(z);
          return z;
        }
        const side = this.sideDungeon();
        if (side) {
          z.sideDungeon = side.id;
          z.npcs.push({
            id: 'exit',
            name: 'Leave ' + side.name,
            kind: 'exit',
            sideExit: true,
            x: 120,
            y: 150,
            icon: '🚪',
          });
          this.ensureCriticalCodex(z);
          for (const [j, [x, y, structure]] of (side.decor || []).entries())
            z.props.push({ id: 'side-decor-' + j, x, y, r: 0, decorative: true, structure });
          for (const [j, [x, y, radius]] of (side.walls || []).entries())
            z.props.push({
              id: 'side-wall-' + j,
              x,
              y,
              r: radius || 28,
              structure: 'pillar',
              sideDungeon: side.id,
            });
          if (!this.peace) {
            const species = D.species[i],
              preferred = species.find((s) => s[0] === side.species) || species[0],
              positions = [
                [245, 325],
                [355, 390],
                [735, 320],
                [845, 390],
                [250, 690],
                [365, 755],
                [700, 690],
                [830, 760],
                [515, 285],
                [560, 520],
                [520, 800],
                [290, 520],
                [780, 525],
                [565, 900],
                [890, 615],
                [190, 820],
              ];
            for (let j = 0; j < side.enemyCount; j++) {
              const sp = preferred,
                raw = positions[j % positions.length],
                p = this.safe(raw[0], raw[1], side.id),
                pack = Math.floor(j / 3),
                e = this.makeEnemy(
                  {
                    species: sp[0],
                    name: sp[1] + ' resident',
                    icon: sp[2],
                    level: Math.max(1, i * 3 + (pack % 2) + 1),
                    hp: 65 + i * 105,
                    damage: 7 + i * 8,
                  },
                  p,
                );
              e.pack = side.id + '-pack-' + pack;
              e.sideDungeon = true;
              this.configureEnemy(e, j);
              Object.assign(e, this.sideResidentRewards(z.id, e));
              z.enemies.push(e);
            }
            if (z.id === 'side-crown-foundry') fieldFormations(this, z);
            this.ordinaryPopulation(z);
          }
          z.sideDungeonVersion = 1;
          this.interiorCoherence(z);
          this.foundryFloor(z);
          this.defenderEncounterLayout(z);
          this.ownerOccupiedEnvironment(z);
          finishWatchhouse(z, this);
          return z;
        }
        const region = r.id,
          bosses = D.bosses.filter((b) => b.region === region),
          field = bosses.find((b) => b.kind === 'field'),
          boss = dungeon ? this.boss(id) : field;
        if (dungeon) {
          z.npcs.push(
            {
              id: 'exit',
              name: 'Return to ' + r.name,
              kind: 'exit',
              ...(R.interiorEncounterLayout?.[id]?.entry ||
                R.dungeonSpace?.[id]?.exit || { x: 160, y: 240 }),
              icon: '🚪',
            },
            {
              id: 'cage-' + boss.id,
              name: boss.captive,
              kind: 'cage',
              family: boss.id,
              ...(R.dungeonSpace?.[id]?.captive || { x: 1200, y: 1270 }),
              icon: '🔒',
            },
          );
          if (id === 'citadel')
            z.npcs.push({
              id: 'fountain',
              name: 'Preparation fountain',
              kind: 'fountain',
              ...R.dungeonSpace.citadel.fountain,
              icon: '⛲',
            });
        } else {
          const [x, y] = D.towns[i],
            minor = D.minors[i];
          z.npcs.push(
            {
              id: 'supplier',
              name: r.town + ' Supplies',
              kind: 'supplier',
              x: x + 85,
              y: y - 40,
              icon: '🛒',
            },
            {
              id: 'recruiter',
              name: r.town + ' Captain',
              kind: 'recruiter',
              x: x - 80,
              y: y + 60,
              icon: '👥',
            },
            {
              id: 'board',
              name: r.town + ' Quest board',
              kind: 'quests',
              x: x + 70,
              y: y + 95,
              icon: '📜',
            },
            { id: 'rest', name: r.town + ' Refuge', kind: 'rest', x, y, icon: '🏠' },
            { id: 'minor', name: r.minor, kind: 'rest', x: minor[0], y: minor[1], icon: '🏡' },
          );
          const [px, py] = generationPorts[i],
            outboundIcon = ['🐎', '⛵', '🐫', '🐉'][i] || '🛣️',
            returnIcon = ['', '🐎', '⛵', '🐫', '🐉'][i] || '🛣️';
          if (i < D.regions.length - 1)
            z.npcs.push({
              id: 'outbound',
              name: r.transport + ' to ' + D.regions[i + 1].name,
              kind: 'transport',
              direction: 1,
              x: px,
              y: py,
              icon: outboundIcon,
            });
          if (i > 0)
            z.npcs.push({
              id: 'return',
              name: 'Return to ' + D.regions[i - 1].name,
              kind: 'transport',
              direction: -1,
              x: x + 120,
              y: y + 150,
              icon: returnIcon,
            });
          const db = bosses.find((b) => b.kind === 'dungeon'),
            [ex, ey] = D.entrances[i];
          z.npcs.push({
            id: 'entrance',
            name: db.place,
            kind: 'dungeon',
            family: db.id,
            x: ex,
            y: ey,
            icon: '🏛️',
          });
          const { x: fx, y: fy } = this.fieldCenter(i);
          z.npcs.push({
            id: 'cage-' + field.id,
            name: field.captive,
            kind: 'cage',
            family: field.id,
            x: fx + 90,
            y: fy + 80,
            icon: '🔒',
          });
          for (let j = 0; j < 3; j++) {
            const p = this.safe(minor[0] + 150 + j * 70, minor[1] + 160 + j * 90);
            z.npcs.push({
              id: 'bundle-' + j,
              name: 'Quest supplies ' + (j + 1),
              kind: 'bundle',
              index: j,
              ...p,
              icon: '📦',
            });
          }
          const landmarks = [...D.entrances[i], ...generationPorts[i]];
          for (let j = 0; j < 3; j++) {
            const p = this.safe(
              j === 0 ? minor[0] + 150 : j === 1 ? fx - 150 : ex - 180,
              j === 0 ? minor[1] + 40 : j === 1 ? fy + 180 : ey + 100,
            );
            z.npcs.push({
              id: 'landmark-' + j,
              name: ['Regional monument', 'Wildland lookout', 'Ancient ruins'][j],
              kind: 'landmark',
              ...p,
              icon: ['🗿', '🏕️', '🏚️'][j],
            });
          }
          // Regional companion labor is authored later as distributed Dark Lord Tribute; no generic bootstrap node.
          for (const [patch, [cx, cy, rx, ry]] of R.forests[i].entries())
            for (let k = 0; k < 45; k++) {
              const angle = k * 2.3999632297,
                radius = Math.sqrt((k + 0.5) / 45),
                x = cx + Math.cos(angle) * rx * radius,
                y = cy + Math.sin(angle) * ry * radius;
              if (
                z.npcs.some((n) => dist(n, { x, y }) < 150) ||
                dist({ x, y }, { x: fx, y: fy }) < 200 ||
                this.blocked(x, y, id, 50)
              )
                continue;
              z.props.push({
                id: 'forest-' + patch + '-' + k,
                x,
                y,
                r: 24,
                icon: i === 4 ? '🪨' : i === 3 ? '🌳' : k % 5 === 0 ? '🪨' : '🌲',
              });
            }
        }
        const count = dungeon ? this.dungeonGuardCount(id) : r.enemy_count,
          species = D.species[i],
          group = dungeon ? 2 : i < 2 ? 3 : i < 4 ? 4 : 5;
        for (let j = 0; j < count; j++) {
          const pack = Math.floor(j / group),
            g = dungeon ? this.dungeonGuardBlueprint(id, j) : null,
            s = g?.sp || species[pack % species.length],
            size = dungeon ? this.zoneSize(id) : r.size;
          const base = dungeon
            ? { x: g.x, y: g.y }
            : {
                x: 650 + ((pack * 337 + 71 * i) % (size - 900)),
                y: 500 + ((pack * 431 + 137 * i) % (size - 800)),
              };
          let p = this.safe(
            base.x + (dungeon ? 0 : (j % group) * 44),
            base.y + (dungeon ? 0 : ((j % group) % 2) * 50),
          );
          if (
            !dungeon &&
            D.towns.some(([tx, ty], ti) =>
              ti === i && dist(p, { x: tx, y: ty }) < this.townSafetyRadius('initialSpawn', i))
          )
            p = this.safe(base.x + 350, base.y + 250);
          const e = this.makeEnemy(
            {
              species: s[0],
              name: dungeon ? g.name : s[1],
              icon: s[2],
              level: Math.max(1, i * 3 + (pack % 2) + 1),
              hp: 65 + i * 105,
              damage: 7 + i * 8,
              gold: this.regionalEnemyRewards(i).gold,
              xp: this.regionalEnemyRewards(i, dungeon ? 'guard' : 'ordinary').xp,
            },
            p,
          );
          e.pack = dungeon ? g.pack : id + '-pack-' + pack;
          e.guard = dungeon;
          if (g?.mountedCrownRider) e.mountedCrownRider = true;
          if (g?.role) e.forcedRole = g.role;
          if (dungeon) this.configureEnemy(e, j);
          z.enemies.push(e);
        }
        const point = dungeon ? this.dungeonBossHome(id) : this.fieldCenter(i);
        if (dungeon && this.s.normal[boss.id]) z.enemies = z.enemies.filter((e) => !e.guard);
        if (!this.s.normal[boss.id] || (boss.kind === 'field' && !this.s.pending[boss.id]))
          z.enemies.push(this.bossEnemy(boss, 'normal', point));
        if (!dungeon) {
          const finalBoss = bosses.find((b) => b.kind === 'final'),
            finalReady = !!this.s.rescued.cindermaw && !!this.s.rescued.citadel;
          if (
            finalBoss &&
            finalReady &&
            !this.s.normal[finalBoss.id] &&
            !this.s.pending[finalBoss.id] &&
            !this.s.true[finalBoss.id]
          )
            z.enemies.push(
              this.bossEnemy(finalBoss, 'normal', { x: D.fields[i][0], y: D.fields[i][1] }),
            );
        }
        this.regionalDestinations(z);
        this.roadNetwork(z);
        this.authoredPlaces(z);
        this.migrateThornPatrol(z);
        this.migrateCinderInspection(z);
        // Assemble the two assigned escorts beside the minister on first
        // generation. A new curtain wall separates their former spawn pack.
        if (z.id === 'crown') {
          const guards = z.enemies.filter(e => e.veraEscort);
          guards.forEach((guard, index) => {
            const point = this.safe(2200 + (index ? 105 : -105), 1690, z.id);
            Object.assign(guard, { x: point.x, y: point.y });
          });
        }
        this.clearStreetCorridors(z);
        this.regionalTravelSafety(z);
        this.environmentCoherence(z);
        this.highlandsTreasuryFrontage(z);
        this.clearNamedRoadMarkers(z);
        this.townVisualClearance(z);
        this.strongholdCourtyardClearance(z);
        this.reedportRefugeSpacing(z);
        this.millhavenOnboardingLayout(z);
        this.greenwoodOnboardingClearance(z);
        this.interiorCoherence(z);
        this.defenderEncounterLayout(z);
        this.refreshNPCs();
        if (this.peace) this.makeHabitat(z);
        this.syncDungeonMasterStation(z);
        this.frontierEdgeRedistribution(z);
        this.frontierSceneComposition(z);
        this.crownSceneComposition(z);
        this.crownIndustrialCirculation(z);
        this.crownFoundryExterior(z);
        this.crownIndustrialFreight(z);
        this.crownWaterworks(z);
        this.crownHabitat(z);
        this.highlandsLandscape(z);
        this.syncThornArrival(z);
        this.greenwoodFinish?.(z);
        this.greenwoodTrailLabels?.(z);
        this.greenwoodTributePlacement(z);
        this.greenwoodFreightDepot(z);
        // Keep only region-specific late street repairs; do not auto-join all roads.
        this.marchCoastalFinalClearance(z);
        this.clearCrossingsAndRedoubt(z);
        this.setSceneryTraversal(z);
        this.ownerOccupiedEnvironment(z);
        this.marchSceneryLayout(z);
        this.marchRedoubtLayout(z);
        this.marchArrivalLayout(z);
        this.positionTownSpecialists(z);
        if (id==="march") return R.marches.apply(this,finishOutdoor(z,this));
        return this.greenwoodCompoundFinish?.(finishOutdoor(z, this)) || z;
      }
      regionalDestinations(z) {
        const destinationVersion = z.id === 'crown' ? 5 : originalDepartureRegion(z.id) ? 4 : 3;
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          z.destinationLayoutVersion === destinationVersion
        )
          return;
        const i = this.regionIndex(z.id),
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const move = (id, raw) => {
            const n = z.npcs.find((n) => n.id === id);
            if (!n || !raw) return;
            Object.assign(n, this.safe(raw[0], raw[1], z.id));
          };
          move('entrance', D.entrances[i]);
          // Highlands retains its inbound ferry and original distant outbound caravan.
          if (z.id !== 'march') move('outbound', z.regionalWorks >= 5 ? D.ports[i] : generationPorts[i]);
          const rearStand = z.id === 'march' ? priorMarchStand : R.travelArrivalStands?.[z.id];
          if (rearStand) move('return', [rearStand.x, rearStand.y]);
          if (z.id === 'crown') {
            z.npcs = z.npcs.filter((n) => n.id !== 'return' && !n.crownTravelHub);
            for (const route of (R.crownRoutes || []).filter((r) => r.travelHub)) {
              const p = this.safe(route.point[0], route.point[1], z.id),
                hub = route.travelHub;
              z.npcs.push({
                id: 'crown-travel-' + route.id,
                name: hub.name,
                kind: 'transport',
                hub: true,
                crownTravelHub: true,
                routeId: route.id,
                ...p,
                icon: hub.icon || '🛣️',
                interactionOnly: hub.visibleVehicle === false,
              });
            }
          }
          const minor = z.npcs.find((n) => n.id === 'minor');
          if (minor) Object.assign(minor, this.safe(D.minors[i][0], D.minors[i][1], z.id));
          z.destinationLayoutVersion = destinationVersion;
        } finally {
          this.s.zone = oldZone;
        }
      }
      regionalTravelSafety(z) {
        const safetyVersion = originalDepartureRegion(z.id) ? 2 : 1;
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.travelSafetyVersion === safetyVersion
        )
          return;
        const landingIds =
          {
            vale: ['outbound'],
            march: ['return'],
            highlands: ['return', 'outbound'],
            frontier: ['return', 'outbound'],
            crown: ['crown-travel-frontier-return'],
          }[z.id] || [];
        const landings = landingIds.map((id) => z.npcs.find((n) => n.id === id)).filter(Boolean);
        // Preserve monster numbers and difficulty; just keep their spawn homes away
        // from the actual arrival and its immediately surrounding companion space.
        const previousZone = this.s.zone;
        this.s.zone = z.id;
        try {
          for (const e of z.enemies) {
            if (e.hp <= 0 || e.neutral || e.type === 'boss' || !e.home) continue;
            if (!landings.some((p) => dist(p, e.home) < 295)) continue;
            const nearby = landings.reduce(
              (best, p) => (!best || dist(p, e.home) < dist(best, e.home) ? p : best),
              null,
            );
            const dx = e.home.x - nearby.x;
            const dy = e.home.y - nearby.y;
            const length = Math.hypot(dx, dy) || 1;
            const directions = [
              [dx / length, dy / length],
              [0.8, 0.6],
              [0.6, -0.8],
              [-0.6, 0.8],
            ];
            for (const [ux, uy] of directions) {
              const candidate = this.safe(nearby.x + ux * 435, nearby.y + uy * 435, z.id);
              if (landings.some((p) => dist(p, candidate) < 320)) continue;
              e.home = { ...candidate };
              if (!e.aggro) Object.assign(e, candidate);
              break;
            }
          }
          z.travelSafetyVersion = safetyVersion;
        } finally {
          this.s.zone = previousZone;
        }
      }
      alignLandmarks(z) {
        if (dungeonIds.includes(z.id) || this.supplyRoom(z.id) || z.landmarkLayoutVersion === 3)
          return;
        const i = this.regionIndex(z.id),
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          for (const [id, , x, y] of R.sites[i]) {
            const n = z.npcs.find((n) => n.kind === 'landmark' && n.id === id);
            if (!n) continue;
            const target = this.safe(x, y, z.id),
              dx = target.x - n.x,
              dy = target.y - n.y;
            if (Math.hypot(dx, dy) < 1) continue;
            Object.assign(n, target);
            for (const e of z.enemies.filter((e) => e.site === id && !e.mini)) {
              const q = this.safe(e.home.x + dx, e.home.y + dy, z.id);
              e.home = { ...q };
              if (e.hp > 0 && !e.aggro) Object.assign(e, q);
            }
            for (const b of z.npcs.filter((b) => b.kind === 'bundle' && b.site === id)) {
              const q = this.safe(b.x + dx, b.y + dy, z.id);
              Object.assign(b, q);
            }
          }
          z.landmarkLayoutVersion = 3;
        } finally {
          this.s.zone = oldZone;
        }
      }
      regionalAesthetics(z) {
        const version = originalDepartureRegion(z.id) ? 5 : 4;
        if (dungeonIds.includes(z.id) || this.supplyRoom(z.id) || z.aestheticVersion === version)
          return;
        const i = this.regionIndex(z.id),
          size = D.regions[i].size,
          major = { x: D.towns[i][0], y: D.towns[i][1] },
          minor = { x: D.minors[i][0], y: D.minors[i][1] },
          field = this.fieldCenter(i),
          theme = R.natureThemes[i],
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('aesthetic-'));
          let serial = 0,
            natureCount = 0;
          const nearRoad = (p, margin = 70) =>
            z.roads?.some((path) =>
              path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < margin),
            );
          const clear = (p, margin = 55) =>
            !this.blocked(p.x, p.y, z.id, 8, true) &&
            !nearRoad(p, margin) &&
            !z.npcs.some((n) => dist(n, p) < 75) &&
            !z.nodes.some((n) => dist(n, p) < 70) &&
            !z.buildings.some((n) => dist(n, p) < 70) &&
            !z.props.some((q) => q.roadBlocker && dist(q, p) < q.r + 45);
          const add = (p, structure, prefix = 'nature') => {
            if (!clear(p, prefix === 'town' ? 48 : 65)) return false;
            z.props.push({
              id: 'aesthetic-' + prefix + '-' + serial++,
              ...p,
              r: 0,
              decorative: true,
              structure,
            });
            return true;
          };
          const townLife = (center, layout, prefix) => {
            for (const [dx, dy, structure] of layout) {
              const original = { x: center.x + dx, y: center.y + dy };
              if (add(original, structure, prefix)) continue;
              // Preserve authored daily-life details when clearer road and roof
              // frontages displace their original coordinates. Search nearby
              // off-road parcels deterministically rather than discarding them.
              let placed = false;
              for (const radius of [45, 80, 115, 150, 185, 225, 270]) {
                for (let j = 0; j < 24; j++) {
                  const angle = (j * Math.PI) / 12;
                  const candidate = {
                    x: original.x + Math.cos(angle) * radius,
                    y: original.y + Math.sin(angle) * radius,
                  };
                  if (
                    z.props.some(
                      (p) =>
                        String(p.id || '').startsWith('aesthetic-' + prefix + '-') &&
                        dist(p, candidate) < 36,
                    )
                  )
                    continue;
                  if (add(candidate, structure, prefix)) {
                    placed = true;
                    break;
                  }
                }
                if (placed) break;
              }
            }
          };
          townLife(major, R.settlementLayouts.majorLife, 'town');
          townLife(minor, R.settlementLayouts.minorLife, 'hamlet');
          const natureTargets = [72, 88, 120, 88, 90],
            natureSteps = [270, 250, 215, 250, 250],
            natureTarget = natureTargets[i],
            natureStep = natureSteps[i];
          for (let gx = 170; gx < size - 140 && natureCount < natureTarget; gx += natureStep)
            for (let gy = 190; gy < size - 140 && natureCount < natureTarget; gy += natureStep) {
              const seed =
                  (Math.imul(gx + i * 97, 73856093) ^ Math.imul(gy + i * 131, 19349663)) >>> 0,
                x = gx + (seed % 101) - 50,
                y = gy + ((seed >>> 8) % 91) - 45,
                p = { x, y };
              if (
                dist(p, major) < 390 ||
                dist(p, minor) < 330 ||
                dist(p, field) < 320 ||
                z.enemies.some((e) => e.hp > 0 && dist(e.home, p) < 55)
              )
                continue;
              if (add(p, theme[seed % theme.length])) natureCount++;
            }
          const {
              bounds: [x1, x2, y1, y2],
              gaps,
            } = R.barriers[i],
            edgeKinds =
              i === 0
                ? ['bush', 'reeds']
                : i === 1
                  ? ['reeds', 'cattails']
                  : i === 2
                    ? ['rock-cluster', 'alpine-scrub']
                    : i === 3
                      ? ['dead-tree', 'dry-scrub']
                      : ['black-rock', 'crystal-cluster'];
          let edgeIndex = 0;
          for (
            let y = y1 + 120;
            y < y2 - 100 && edgeIndex < 14;
            y += Math.max(130, Math.floor((y2 - y1) / 12))
          ) {
            if (gaps.some(([lo, hi]) => y > lo - 110 && y < hi + 110)) continue;
            for (const x of [x1 - 38, x2 + 38]) {
              const p = { x, y: y + ((edgeIndex * 37) % 51) - 25 };
              if (add(p, edgeKinds[edgeIndex % edgeKinds.length], 'bank')) edgeIndex++;
            }
          }
          const scenery = {
            orchard: ['sapling', 'wildflowers'],
            'den-ruins': ['stump', 'fallen-log'],
            'mill-pond': ['reeds', 'bush'],
            cache: ['bush', 'fallen-log'],
            'night-site': ['reeds', 'cattails'],
            wagon: ['driftwood', 'reeds'],
            watch: ['watchpost', 'reeds'],
            dock: ['cattails', 'driftwood'],
            lookout: ['alpine-scrub', 'rock-cluster'],
            ore: ['rock-cluster', 'heather'],
            tower: ['rock-cluster', 'pine-sapling'],
            shrine: ['dead-tree', 'ash-patch'],
            overlook: ['dry-scrub', 'rock-cluster'],
            checkpoint: ['barricade', 'banner'],
            convoy: ['cart', 'crate'],
            foundry: ['ember-pit', 'black-rock'],
            shelf: ['crystal-cluster', 'black-rock'],
            siege: ['barricade', 'banner'],
            'fortress-gate': ['black-rock', 'banner'],
          };
          for (const n of z.npcs.filter(
            (n) => n.kind === 'landmark' && !n.internalSite && scenery[n.id],
          ))
            for (const [j, structure] of scenery[n.id].entries()) {
              const a = (j ? 2.4 : -0.6) + i * 0.23,
                p = { x: n.x + Math.cos(a) * 70, y: n.y + Math.sin(a) * 70 };
              add(p, structure, 'site');
            }
          const oppression =
            i < 2 ? 'ration' : i === 2 ? 'watchpost' : i === 3 ? 'barricade' : 'banner';
          add({ x: major.x - 300, y: major.y + 15 }, oppression, 'town');
          add({ x: major.x + 300, y: major.y + 15 }, oppression, 'town');
          z.aestheticVersion = version;
        } finally {
          this.s.zone = oldZone;
        }
      }
      worldLife(z) {
        const version = originalDepartureRegion(z.id) ? 2 : 1;
        if (dungeonIds.includes(z.id) || this.supplyRoom(z.id) || z.worldLifeVersion === version)
          return;
        const i = this.regionIndex(z.id),
          plan = R.worldLifePlans?.[i],
          oldZone = this.s.zone;
        if (!plan) return;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('world-life-'));
          let serial = 0;
          const nearRoad = (p, margin = 36) =>
            z.roads?.some((path) =>
              path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < margin),
            );
          const add = (x, y, structure, scope = 'wild', allowRoad = false) => {
            let p = { x, y };
            if (this.blocked(x, y, z.id, 8, true)) {
              try {
                p = this.safe(x, y, z.id);
              } catch (_) {
                return false;
              }
            }
            // Habitual camps keep their households when an access road passes
            // through an old furniture coordinate. Move within the habitat,
            // never into the carriageway or a neighboring resource site.
            const usable = (point) =>
              !this.blocked(point.x, point.y, z.id, 8, true) &&
              (allowRoad || !nearRoad(point, 65)) &&
              !z.npcs.some((n) => dist(n, point) < 45) &&
              !z.nodes.some((n) => dist(n, point) < 45);
            if (!usable(p)) {
              if (scope !== 'habitat') return false;
              let relocated = null;
              for (const radius of [55, 90, 125, 165, 210]) {
                for (let j = 0; j < 16; j++) {
                  const angle = (j * Math.PI) / 8;
                  const q = {
                    x: x + Math.cos(angle) * radius,
                    y: y + Math.sin(angle) * radius,
                  };
                  if (usable(q) && !z.props.some((other) => dist(other, q) < (other.r || 0) + 30)) {
                    relocated = q;
                    break;
                  }
                }
                if (relocated) break;
              }
              if (!relocated) return false;
              p = relocated;
            }
            z.props.push({
              id: 'world-life-' + scope + '-' + serial++,
              ...p,
              r: 0,
              decorative: true,
              structure,
            });
            return true;
          };
          for (const [x, y, structure] of plan.civilian || []) add(x, y, structure, 'civilian');
          for (const habitat of plan.habitats || []) {
            const [cx, cy] = habitat.center;
            for (const [dx, dy, structure] of habitat.props || [])
              add(cx + dx, cy + dy, structure, 'habitat');
          }
          const field = this.fieldCenter(i);
          for (const [dx, dy, structure] of plan.field || [])
            add(field.x + dx, field.y + dy, structure, 'field');
          z.worldLifeVersion = version;
        } finally {
          this.s.zone = oldZone;
        }
      }
      // Appearance-only rural smallhold scenes. Stable props and versioned
      // migration keep older saved towns, roads, rescues and actors unchanged.
      greenwoodCountryLife(z) {
        if (z.id !== 'vale' || z.greenwoodCountryVersion === 2) return;
        const previous = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('greenwood-country-'));
          const sites = R.greenwoodRuralScenes || [];
          const [townX, townY] = D.towns[0],
            futureServices = Object.values(R.serviceOffsets || {}).map(([dx, dy]) => ({
              x: townX + dx,
              y: townY + dy,
            }));
          const fits = (p) =>
            !this.blocked(p.x, p.y, z.id, 16) &&
            this.distanceToRoad(z, p) >= 100 &&
            !z.npcs.some((n) => dist(n, p) < 125) &&
            !futureServices.some((n) => dist(n, p) < 125) &&
            !z.nodes.some((n) => dist(n, p) < 90) &&
            !z.enemies.some((e) => e.hp > 0 && dist(e.home || e, p) < 135) &&
            !z.buildings.some((b) => dist(b, p) < 130) &&
            !z.props.some((q) => dist(q, p) < (q.r || 0) + (q.roadBlocker ? 125 : 63));
          for (const [j, [x, y, structure, district]] of sites.entries()) {
            if (j >= 14 && z.props.length >= 380) break;
            // Search a bounded neighborhood without moving established objects.
            let point = null;
            for (const radius of [0, 45, 85, 135, 190, 245]) {
              for (let k = 0; k < (radius ? 16 : 1); k++) {
                const theta = (k * Math.PI) / 8,
                  p = { x: x + Math.cos(theta) * radius, y: y + Math.sin(theta) * radius };
                if (fits(p)) {
                  point = p;
                  break;
                }
              }
              if (point) break;
            }
            if (!point) continue; // Better fewer real clearings than blocked roads.
            z.props.push({
              id: 'greenwood-country-' + j,
              ...point,
              r: 0,
              structure,
              decorative: true,
              greenwoodCountry: district,
            });
          }
          z.greenwoodCountryVersion = 2;
        } finally {
          this.s.zone = previous;
        }
      }
      ironrootLivelihood(z) {
        if (z.id !== 'highlands' || z.ironrootLifeVersion === 3) return;
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const prior = new Map(z.props.filter((p) => p.ironrootDistrict).map((p) => [p.id, p]));
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('ironroot-life-'));
          const [townX, townY] = D.towns[this.regionIndex(z.id)];
          const futureServices = Object.values(R.serviceOffsets).map(([x, y]) =>
            this.safe(townX + x, townY + y, z.id),
          );
          for (const district of R.ironrootLife || []) {
            for (const [j, [x, y, structure]] of district.props.entries()) {
              const old = prior.get('ironroot-life-' + district.id + '-' + j);
              const candidates = [...(old ? [{ x: old.x, y: old.y }] : []), { x, y }];
              for (let d = 35; d <= 175; d += 35)
                for (let k = 0; k < 12; k++) {
                  const angle = (k * Math.PI) / 6;
                  candidates.push({ x: x + Math.cos(angle) * d, y: y + Math.sin(angle) * d });
                }
              const p = candidates.find(
                (p) =>
                  !this.blocked(p.x, p.y, z.id, 24, true) &&
                  !z.npcs.some((n) => dist(n, p) < 85) &&
                  !futureServices.some((n) => dist(n, p) < 85) &&
                  !z.nodes.some((n) => dist(n, p) < 65) &&
                  !z.roads?.some((path) =>
                    path.some((b, k) => k && this.distanceToSegment(p, path[k - 1], b) < 72),
                  ) &&
                  !z.props.some(
                    (q) =>
                      !q.regimeHeraldry &&
                      !String(q.id || '').startsWith('public-lantern-') &&
                      dist(q, p) < (q.r || 0) + 45,
                  ),
              );
              if (!p) continue;
              z.props.push({
                id: 'ironroot-life-' + district.id + '-' + j,
                ...p,
                r: 0,
                decorative: true,
                structure,
                ironrootDistrict: district.id,
              });
            }
          }
          z.ironrootLifeVersion = 3;
        } finally {
          this.s.zone = oldZone;
        }
      }
      // Worldbuilding-only successor growth on Verdun-like old battle scars
      // and practical heatworks around the two Crown lava channels. The heat
      // collectors sit on safe rock; no one moves through active lava.
      recoveryAndThermalLife(z) {
        const plan =
          z.id === 'frontier'
            ? R.frontierRecoveryScenes
            : z.id === 'crown'
              ? R.crownThermalWorksScenes
              : null;
        if (!plan || z.recoveryAndHeatVersion === 1) return;
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('recovery-heat-'));
          const nearRoad = (p) => this.distanceToRoad(z, p) < 56;
          const valid = (p) =>
            !this.blocked(p.x, p.y, z.id, 17, true) &&
            !nearRoad(p) &&
            !z.npcs.some((n) => dist(n, p) < 120) &&
            !z.nodes.some((n) => dist(n, p) < 95) &&
            !z.buildings.some((b) => dist(b, p) < 120) &&
            !z.enemies.some((e) => e.hp > 0 && dist(e.home || e, p) < 82) &&
            !z.props.some(
              (other) => dist(other, p) < (other.r || 0) + (other.roadBlocker ? 130 : 62),
            );
          for (const [j, [x, y, structure, district]] of plan.entries()) {
            let point = null;
            for (const radius of [0, 55, 100, 145, 195, 250]) {
              const steps = radius ? 16 : 1;
              for (let k = 0; k < steps; k++) {
                const theta = (k * Math.PI) / 8,
                  p = {
                    x: x + Math.cos(theta) * radius,
                    y: y + Math.sin(theta) * radius,
                  };
                if (valid(p)) {
                  point = p;
                  break;
                }
              }
              if (point) break;
            }
            // A skipped prop is safer than forcing a tree into lava, a road
            // or a rescuer/boss interaction zone.
            if (!point) continue;
            z.props.push({
              id: 'recovery-heat-' + z.id + '-' + j,
              ...point,
              r: 0,
              decorative: true,
              structure,
              regionalRecovery: z.id === 'frontier' ? district : undefined,
              thermalPurpose: z.id === 'crown' ? district : undefined,
            });
          }
          z.recoveryAndHeatVersion = 1;
        } finally {
          this.s.zone = oldZone;
        }
      }
      // Sparse civil road lighting—working roads and settlement approaches,
      // not a continuous line of torches through untouched wilderness.
      roadsideLanternLife(z) {
        // Reconcile older unpublished dev.51 saves to the existing 21
        // public lanterns; the redundant fifteen-lamp pass is retired.
        if (z.props?.some((p) => p.roadLamp || String(p.id || '').startsWith('night-road-lamp-'))) {
          z.props = z.props.filter(
            (p) => !p.roadLamp && !String(p.id || '').startsWith('night-road-lamp-'),
          );
          delete z.roadLampVersion;
        }
        if (
          z.roadsideLanternVersion === 1 ||
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id)
        )
          return;
        const i = this.regionIndex(z.id),
          town = D.towns[i],
          minor = D.minors[i],
          special =
            {
              vale: [[1190, 760]],
              march: [
                [2120, 695],
                [1020, 530],
              ],
              highlands: [
                [1670, 1120],
                [2800, 700],
              ],
              frontier: [
                [1720, 1380],
                [2590, 1600],
                [2980, 2650],
              ],
              crown: [
                [2550, 900],
                [3030, 2310],
                [3210, 2830],
                [2600, 1370],
              ],
            }[z.id] || [],
          anchors = [town, minor, ...special],
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('public-lantern-'));
          let index = 0;
          const roads = z.roads?.flat() || [];
          for (const [x, y] of anchors) {
            if (index >= ({ vale: 3, march: 4, highlands: 4, frontier: 4, crown: 6 }[z.id] || 0))
              break;
            if (!roads.length) break;
            const center = roads.reduce(
              (best, p) => (!best || dist(p, { x, y }) < dist(best, { x, y }) ? p : best),
              null,
            );
            if (!center || dist(center, { x, y }) > 600) continue;
            let found = null;
            for (const radius of [65, 83, 100]) {
              for (let k = 0; k < 16; k++) {
                const a = (k * Math.PI) / 8,
                  p = { x: center.x + Math.cos(a) * radius, y: center.y + Math.sin(a) * radius },
                  shoulder = this.distanceToRoad(z, p);
                if (
                  shoulder < 38 ||
                  shoulder > 105 ||
                  this.blocked(p.x, p.y, z.id, 10, true) ||
                  z.npcs.some((n) => dist(n, p) < 83) ||
                  z.nodes.some((n) => dist(n, p) < 72) ||
                  z.buildings.some((b) => dist(b, p) < 105) ||
                  z.props.some((q) => dist(q, p) < (q.r || 0) + 62) ||
                  z.enemies.some((e) => e.hp > 0 && dist(e.home || e, p) < 90)
                )
                  continue;
                found = p;
                break;
              }
              if (found) break;
            }
            if (!found) continue;
            z.props.push({
              id: 'public-lantern-' + z.id + '-' + index++,
              ...found,
              structure: 'roadside-lantern',
              r: 0,
              decorative: true,
              publicWorks: 'maintained-road-light',
            });
          }
          z.roadsideLanternVersion = 1;
        } finally {
          this.s.zone = oldZone;
        }
      }
      frontierOccupationLayout(z) {
        if (z.id !== 'frontier' || z.frontierLayoutVersion === 4) return;
        const districts = R.frontierDistricts || [],
          routes = R.frontierRoutes || [],
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('frontier-layout-'));
          let serial = 0;
          const roadNear = (p, margin = 40) =>
            z.roads?.some((path) =>
              path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < margin),
            );
          const roadTraceStructures = new Set(['road-ruts', 'road-patch']);
          const clearPoint = (x, y) => {
            if (!this.blocked(x, y, z.id, 8, true)) return { x, y };
            for (let radius = 30; radius <= 180; radius += 30)
              for (let n = 0; n < 16; n++) {
                const a = (n * Math.PI) / 8,
                  p = { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius };
                if (!this.blocked(p.x, p.y, z.id, 8, true)) return p;
              }
            return null;
          };
          const place = (base, spec, prefix) => {
            const [dx, dy, structure] = spec,
              roadTrace = roadTraceStructures.has(structure),
              raw = { x: base.x + dx, y: base.y + dy };
            const usable = (point) =>
              !!point &&
              (roadTrace ||
                (!roadNear(point, 48) &&
                  !z.npcs.some((n) => dist(n, point) < 45) &&
                  !z.nodes.some((n) => n.amount > 0 && dist(n, point) < 48) &&
                  !z.buildings.some((n) => dist(n, point) < 55)));
            let p = clearPoint(raw.x, raw.y);
            if (!usable(p) && !roadTrace) {
              // Work yards and checkpoint standards remain in their district
              // on roadside plots rather than silently disappearing.
              for (const radius of [45, 80, 115, 150, 190, 240]) {
                for (let j = 0; j < 16; j++) {
                  const angle = (j * Math.PI) / 8;
                  const q = clearPoint(
                    raw.x + Math.cos(angle) * radius,
                    raw.y + Math.sin(angle) * radius,
                  );
                  if (!usable(q)) continue;
                  if (z.props.some((other) => dist(other, q) < (other.r || 0) + 35)) continue;
                  p = q;
                  break;
                }
                if (usable(p)) break;
              }
            }
            if (!usable(p)) return false;
            z.props.push({
              id: 'frontier-layout-' + prefix + '-' + serial++,
              ...p,
              r: 0,
              decorative: true,
              structure,
              frontierDistrict: prefix,
              roadTrace,
            });
            return true;
          };
          for (const d of districts) {
            const center = { x: d.center[0], y: d.center[1] };
            for (const spec of d.props || []) place(center, spec, d.id);
          }
          for (const route of routes) {
            const center = { x: route.point[0], y: route.point[1] };
            for (const spec of route.props || []) place(center, spec, 'route-' + route.id);
          }
          z.frontierLayoutVersion = 4;
        } finally {
          this.s.zone = oldZone;
        }
      }
      darkCrownLayout(z) {
        if (z.id !== 'crown' || z.crownLayoutVersion === 1) return;
        const districts = R.crownDistricts || [],
          routes = R.crownRoutes || [],
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('crown-layout-'));
          // Replace the old generic fortress work-camp cluster with authored regime districts while keeping boss/stronghold life intact.
          for (const d of districts.filter((d) => d.id === 'fortress-logistics'))
            z.props = z.props.filter(
              (p) =>
                !(
                  String(p.id || '').startsWith('world-life-habitat-') &&
                  dist(p, { x: d.center[0], y: d.center[1] }) < 220
                ),
            );
          let serial = 0;
          const roadNear = (p, margin = 40) =>
            z.roads?.some((path) =>
              path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < margin),
            );
          const solidNear = (p, r) =>
            z.props.some((q) => !q.decorative && dist(q, p) < (q.r || 0) + r + 12);
          const clearPoint = (x, y, r = 8) => {
            const raw = { x, y };
            if (!this.blocked(x, y, z.id, r, true) && !solidNear(raw, r)) return raw;
            for (let radius = 35; radius <= 210; radius += 35)
              for (let n = 0; n < 16; n++) {
                const a = (n * Math.PI) / 8,
                  p = { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius };
                if (!this.blocked(p.x, p.y, z.id, r, true) && !solidNear(p, r)) return p;
              }
            return null;
          };
          const place = (base, spec, prefix) => {
            const [dx, dy, structure, r = 0] = spec,
              raw = { x: base.x + dx, y: base.y + dy };
            const usable = (point) =>
              !!point &&
              !roadNear(point, r > 0 ? r + 62 : 50) &&
              !z.npcs.some((n) => dist(n, point) < 48) &&
              !z.nodes.some((n) => dist(n, point) < 50) &&
              !z.buildings.some((n) => dist(n, point) < 60);
            let p = clearPoint(raw.x, raw.y, Math.max(8, r));
            if (!usable(p)) {
              for (const radius of [45, 85, 125, 170, 210, 255]) {
                for (let j = 0; j < 16; j++) {
                  const angle = (j * Math.PI) / 8;
                  const q = clearPoint(
                    raw.x + Math.cos(angle) * radius,
                    raw.y + Math.sin(angle) * radius,
                    Math.max(8, r),
                  );
                  if (!usable(q)) continue;
                  if (z.props.some((other) => dist(other, q) < (other.r || 0) + r + 27)) continue;
                  p = q;
                  break;
                }
                if (usable(p)) break;
              }
            }
            if (!usable(p)) return false;
            z.props.push({
              id: 'crown-layout-' + prefix + '-' + serial++,
              ...p,
              r,
              decorative: r <= 0,
              structure,
              crownDistrict: prefix,
            });
            return true;
          };
          for (const d of districts) {
            const center = { x: d.center[0], y: d.center[1] };
            for (const spec of d.props || []) place(center, spec, d.id);
          }
          for (const route of routes) {
            const center = { x: route.point[0], y: route.point[1] };
            for (const spec of route.props || [])
              place(center, [spec[0], spec[1], spec[2], 0], 'route-' + route.id);
          }
          // Retain the visually distinctive compound scenes and at least one
          // prop in each district/route; suppress only redundant loose dressing.
          const districtProps = z.props.filter((p) =>
            String(p.id || '').startsWith('crown-layout-'),
          );
          if (districtProps.length > 27) {
            const composed = new Set([
              'crown-levy-yard',
              'crown-command-post',
              'ashbeast-roost-scene',
              'crown-logistics-bay',
              'crown-fortress-checkpoint',
            ]);
            const kept = new Set(districtProps);
            const redundant =
              /^(?:bunk|sleep-roll|war-table|weapon-rack|supply-stack|black-rock|roost|ember-pit)$/;
            for (const p of [...districtProps].reverse()) {
              if (kept.size <= 27) break;
              if (composed.has(p.structure) || !redundant.test(p.structure)) continue;
              if ([...kept].filter((q) => q.crownDistrict === p.crownDistrict).length <= 1)
                continue;
              kept.delete(p);
            }
            z.props = z.props.filter(
              (p) => !String(p.id || '').startsWith('crown-layout-') || kept.has(p),
            );
          }
          z.crownLayoutVersion = 1;
        } finally {
          this.s.zone = oldZone;
        }
      }
      // Phase 2: Ash Refuge has actual Crown households on cooled stone, but
      // generic roadside-life filtering can leave their working domestic corner
      // empty. Reuse TWO already-established household facilities by the homes;
      // never move homes, roads, enemy territory or gameplay interactions.
      ashRefugeDomesticLife(z) {
        if (z.id !== 'crown' || z.ashRefugeDomesticVersion === 1) return;
        const before = this.s.zone;
        this.s.zone = z.id;
        try {
          const [mx, my] = D.minors[this.regionIndex(z.id)];
          const minor = { x: mx, y: my },
            homes = z.props
              .filter(
                (p) =>
                  ['crown-ash-house', 'crown-forgehouse'].includes(p.structure) &&
                  dist(p, minor) < 490,
              )
              .sort((a, b) => dist(a, minor) - dist(b, minor));
          const clear = (p) =>
            dist(p, minor) < 435 &&
            !this.blocked(p.x, p.y, z.id, 19, true) &&
            this.distanceToRoad(z, p) >= 78 &&
            !z.npcs.some((n) => dist(n, p) < 100) &&
            !z.nodes.some((n) => dist(n, p) < 75) &&
            !z.buildings.some((b) => dist(b, p) < 105) &&
            !z.enemies.some((e) => e.hp > 0 && dist(e.home || e, p) < 110) &&
            !z.props.some((q) => dist(q, p) < (q.r || 0) + 76);
          for (const [key, structure, role] of [
            ['kitchen', 'field-kitchen', 'household-cooking'],
            ['washing', 'laundry', 'household-washing'],
          ]) {
            const id = 'crown-ash-refuge-life-' + key;
            if (
              z.props.some(
                (p) => p.id === id || (p.structure === structure && dist(p, minor) < 350),
              )
            )
              continue;
            let found = null;
            for (const home of homes) {
              // Prefer open ground to one side of existing roofs, not their
              // door fronts or roads. Deterministic ring offsets survive saves.
              for (const radius of [95, 135, 180, 225]) {
                for (const angle of [
                  Math.PI,
                  -Math.PI / 2,
                  Math.PI / 2,
                  Math.PI * 0.75,
                  -Math.PI * 0.75,
                  0,
                  Math.PI * 0.25,
                ]) {
                  const p = {
                    x: home.x + Math.cos(angle) * radius,
                    y: home.y + Math.sin(angle) * radius,
                  };
                  if (clear(p)) {
                    found = p;
                    break;
                  }
                }
                if (found) break;
              }
              if (found) break;
            }
            if (!found) continue; // Do not force a cookfire into lava or a door.
            z.props.push({
              id,
              ...found,
              r: 0,
              decorative: true,
              structure,
              ashRefugeDomestic: true,
              sceneRole: role,
            });
          }
          z.ashRefugeDomesticVersion = 1;
        } finally {
          this.s.zone = before;
        }
      }
      harborLayout(z) {
        const h = R.harbors?.[z.id];
        if (!h) return;
        const transport =
          z.id === 'march'
            ? z.npcs.find((n) => n.id === 'outbound')
            : z.id === 'highlands'
              ? z.npcs.find((n) => n.id === 'return')
              : null;
        if (transport) {
          Object.assign(transport, h.boat);
          transport.name =
            z.id === 'march' ? 'Ferry to Ironroot Highlands' : 'Ferry back to Flooded Marches';
          transport.harbor = true;
        }
        const version = z.id === 'march' ? 3 : 2;
        if (z.harborVersion === version) return;
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const w = h.water,
            d = h.dock,
            insideHarbor = (p) => R.harborWaterBlocked(w, p.x, p.y, 12);
          z.props = z.props.filter(
            (p) =>
              !String(p.id || '').startsWith('harbor-') && (z.id === 'march' || !insideHarbor(p)),
          );
          for (const e of z.enemies.filter(
            (e) => e.hp > 0 && e.type === 'mob' && !e.nightOnly && dist(e, h.arrival) < 280,
          )) {
            const fallback = this.safe(
              z.id === 'march' ? 940 : 650,
              z.id === 'march' ? 2250 : 2180,
              z.id,
            );
            e.home = { ...fallback };
            if (!e.aggro) Object.assign(e, fallback);
          }
          const roadDistance = (p) => {
            let nearest = Infinity;
            for (const path of z.roads || [])
              for (let j = 1; j < path.length; j++)
                nearest = Math.min(nearest, this.distanceToSegment(p, path[j - 1], path[j]));
            return nearest;
          };
          const add = (id, x, y, structure, r = 0) => {
            let p = { x, y };
            if (roadDistance(p) <= 70 || this.blocked(p.x, p.y, z.id, 8, true)) {
              let found = null;
              for (const radius of [90, 130, 170, 220]) {
                for (let n = 0; n < 24; n++) {
                  const a = (n * Math.PI) / 12,
                    q = { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius };
                  if (this.blocked(q.x, q.y, z.id, 8, true) || roadDistance(q) <= 70) continue;
                  found = q;
                  break;
                }
                if (found) break;
              }
              if (found) p = found;
              else return;
            }
            z.props.push({ id: 'harbor-' + id, ...p, r, decorative: true, structure });
          };
          if (z.id === 'march') {
            for (const [id, x, y, structure] of [
              ['mangrove-a', 2320, 500, 'mangrove'],
              ['mangrove-b', 2470, 560, 'mangrove'],
              ['mangrove-c', 2490, 820, 'mangrove'],
              ['reeds-a', 2460, 700, 'reeds'],
              ['reeds-b', 2370, 860, 'cattails'],
              ['drift', 2500, 870, 'driftwood'],
            ])
              add(id, x, y, structure);
          } else if (z.id === 'highlands') {
            for (const [id, x, y, structure] of [
              ['pine-a', 470, 1765, 'pine-sapling'],
              ['pine-b', 510, 2140, 'pine-sapling'],
              ['rock-a', 455, 1840, 'rock-cluster'],
              ['rock-b', 480, 2070, 'rock-cluster'],
              ['heather', 560, 2170, 'heather'],
            ])
              add(id, x, y, structure);
          }
          z.harborVersion = version;
        } finally {
          this.s.zone = oldZone;
        }
      }
      regionalHandoffLife(z) {
        const scenes = R.regionalHandoffScenes?.[z.id];
        const version = ['vale', 'march'].includes(z.id) ? 2 : 1;
        if (!scenes || z.regionalHandoffVersion === version) return;
        const previous = this.s.zone;
        // Version 1 props may have been placed before later road/settlement migrations.
        // Preserve their saved positions/order; append only the newly approved details.
        const appendOnly = version === 2 && z.regionalHandoffVersion === 1;
        const previousCount = z.id === 'vale' ? 3 : z.id === 'march' ? 5 : 0;
        this.s.zone = z.id;
        try {
          if (!appendOnly)
            z.props = z.props.filter((p) => !String(p.id || '').startsWith('regional-handoff-'));
          const [townX, townY] = D.towns[this.regionIndex(z.id)];
          const futureServices = Object.values(R.serviceOffsets).map(([x, y]) =>
            this.safe(townX + x, townY + y, z.id),
          );
          const clear = (p) =>
            !this.blocked(p.x, p.y, z.id, 24) &&
            !z.npcs.some((n) => dist(n, p) < 65) &&
            !futureServices.some((n) => dist(n, p) < 65) &&
            !z.nodes.some((n) => n.amount > 0 && dist(n, p) < 55) &&
            !z.props.some((n) => dist(n, p) < 45) &&
            !z.roads.some((path) =>
              path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < 60),
            );
          for (const [j, [x, y, structure, district, sceneRole]] of scenes.entries()) {
            if (
              appendOnly &&
              (j < previousCount || z.props.some((p) => p.id === 'regional-handoff-' + j))
            )
              continue;
            let point = null;
            for (const radius of [0, 50, 100, 150, 200]) {
              for (let n = 0; n < 16; n++) {
                const a = (n * Math.PI) / 8,
                  p = { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius };
                if (clear(p)) {
                  point = p;
                  break;
                }
              }
              if (point) break;
            }
            if (point)
              z.props.push({
                id: 'regional-handoff-' + j,
                ...point,
                r: 0,
                decorative: true,
                structure,
                regionalDistrict: district,
                ...(sceneRole ? { sceneRole } : {}),
              });
          }
          z.regionalHandoffVersion = version;
        } finally {
          this.s.zone = previous;
        }
      }
      dungeonWorkstation(z) {
        // Rebuild these study objects for old saves as well as new Archive visits.
        // Boss/captive visibility follows the saved normal/TRUE encounter state.
        if (z.id === 'archive') {
          for (const n of [
            {
              id: 'keeper-captive',
              name: 'The Drowned Keeper',
              kind: 'keeper',
              ...this.safe(1030, 945, z.id),
              icon: '🧙',
            },
            {
              id: 'archive-restorer',
              name: 'Neri the Alchemist',
              kind: 'alchemist',
              family: 'archive',
              presentation: 'archive-restorer',
              ...this.safe(1130, 560, z.id),
              icon: '⚗️',
            },
            {
              id: 'archive-ledger',
              name: 'The Keeper’s ledger',
              kind: 'archive-record',
              ...this.safe(480, 565, z.id),
              icon: '📜',
            },
          ])
            if (!z.npcs.some((other) => other.id === n.id)) z.npcs.push(n);
        }
        const spec = R.dungeonWorkstations?.[z.id];
        if (!spec) return;
        const captive = z.npcs.find((n) => n.kind === 'cage' && n.family === z.id);
        if (captive) Object.assign(captive, spec, { x: spec.x, y: spec.y });
      }
      abyssAviationProject(z) {
        if (z.id !== 'abyss' || z.flightProjectVersion === 1) return;
        // Update only presentation on existing saves: occupants, progress and geometry stay put.
        for (const [j, [, , structure, district]] of R.dungeonDecor.abyss.entries()) {
          const p = z.props.find((p) => p.id === 'decor-' + j && p.decorative);
          if (p) Object.assign(p, { structure, dungeonDistrict: district });
        }
        z.flightProjectVersion = 1;
      }
      // The Dark Lord's paid state soldiery is multiracial, while wild wolves,
      // local civilian life and independent monster households remain native.
      // Only visual/doctrine metadata and readable names change: never HP,
      // damage, level, rewards, spawn count, home or saved enemy identity.
      crownMilitaryRoster(z) {
        if (this.peace || z.exteriorPostsVersion) return;
        // Ironroot's relocation preserves the already assigned soldiery. New
        // distances must not recruit another native Wolf into a mounted slot.
        if (z.id === 'highlands' && z.appalachianVersion) return;
        const lineages = crownLineages;
        if (z.id === 'citadel') {
          const native = z.enemies
            .filter((e) => e.guard && e.form === 'normal' && !e.reinforcement)
            .sort((a, b) => this.idOrder(a, b));
          for (const [j, e] of native.entries()) {
            if (e.species !== 'crownguard') continue;
            e.crownTroop = true;
            e.crownAncestry = lineages[j % lineages.length];
            e.name = militaryLabel(e);
          }
          return;
        }
        const anchors = crownAnchors[z.id];
        if (!anchors) return;
        const distance = (e) => {
          const x = e.home?.x,
            y = e.home?.y,
            previous = crownPostDistances.get(e);
          if (previous?.zone === z.id && previous.x === x && previous.y === y)
            return previous.distance;
          const value = Math.min(...anchors.map(([px, py]) => Math.hypot(x - px, y - py)));
          crownPostDistances.set(e, { zone: z.id, x, y, distance: value });
          return value;
        };
        // Existing Wolves nearest the Crown mint/convoy roads can be trained
        // mounts. Independent Wolf dens/strongholds and ordinary mountain
        // society are deliberately excluded; this creates no new population.
        if (z.id === 'highlands') {
          const riders = z.enemies
            .filter(
              (e) =>
                e.species === 'wolf' &&
                e.type === 'mob' &&
                e.form === 'normal' &&
                !e.guard &&
                !e.summon &&
                !e.mini &&
                !e.nightOnly &&
                !e.strongholdResident &&
                !e.site &&
                !e.neutral &&
                distance(e) < 1100,
            )
            .sort((a, b) => distance(a) - distance(b) || this.idOrder(a, b))
            .slice(0, 4);
          for (const [j, e] of riders.entries()) {
            e.mountedCrownRider = true;
            e.crownTroop = true;
            e.crownAncestry = 'wolf';
            e.name = j % 2 ? 'Crown direwolf mounted archer' : 'Crown direwolf lance patrol';
            e.forcedRole = j % 2 ? 'ranged' : 'melee';
            reconcileMilitaryRole(this, z, e, j);
            // Military posts use the no-farm contract while retaining the
            // original Wolf HP, damage, level and patrol/quest identity.
            e.gold = 0;
            e.xp = 0;
          }
        }
        const quota = { highlands: 5, frontier: 10, crown: 12 }[z.id];
        const soldiers = z.enemies
          .filter(
            (e) =>
              e.type === 'mob' &&
              e.form === 'normal' &&
              !e.summon &&
              !e.captain &&
              !e.roomCaptain &&
              !e.fieldCaptain &&
              !e.nightOnly &&
              !e.neutral &&
              // Crown soldier posts remain Crown even when assigned to a named
              // redoubt. Do not turn local monster habitats into generic soldiery.
              (z.id === 'crown'
                ? e.species === 'crownguard'
                : !e.guard &&
                  !e.mini &&
                  !e.strongholdResident &&
                  // A mounted Frontier post still consumes its existing roster slot.
                  ((z.id === 'frontier' && e.mountedCrownRider) ||
                    ['crownguard', 'goblin', 'orc', 'archer', 'ogre'].includes(e.species))) &&
              distance(e) < (z.id === 'crown' ? 1550 : 880),
          )
          .sort((a, b) => distance(a) - distance(b) || this.idOrder(a, b))
          .slice(0, quota);
        for (const [j, e] of soldiers.entries()) {
          // Keep the same distance slots for neighboring posts.
          if (fieldRanks.has(e.pack)) continue;
          e.crownTroop = true;
          e.crownAncestry = e.species === 'crownguard' ? lineages[j % lineages.length] : e.species;
          if (z.id === 'crown') {
            // Existing open-capital troops had all defaulted to archery;
            // half now screen the rest with shields without stat inflation.
            e.forcedRole = j % 2 === 0 ? 'melee' : 'ranged';
            reconcileMilitaryRole(this, z, e, j);
          }
          e.name = militaryLabel(e);
        }
      }
      // Sparse state heraldry is decorative and avoids road obstructions.
      regimeHeraldry(z) {
        const anchors = {
          highlands: [
            [1100, 1370],
            [1850, 1080],
            [3090, 590],
            [770, 1680],
          ],
          frontier: [
            [260, 650],
            [1720, 1200],
            [2570, 1600],
            [2940, 2570],
            [3130, 570],
          ],
          crown: [
            [735, 850],
            [2550, 850],
            [3030, 2290],
            [3250, 2850],
            [3300, 3110],
            [300, 1530],
          ],
        }[z.id];
        if (!anchors || z.regimeHeraldryVersion === 1) return;
        const before = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('regime-banner-'));
          const nearRoad = (p) => this.distanceToRoad(z, p) < 72;
          for (const [index, [x, y]] of anchors.entries()) {
            let chosen = null;
            for (const radius of [0, 60, 105, 160, 215]) {
              for (let k = 0; k < (radius ? 12 : 1); k++) {
                const angle = (k * Math.PI) / 6,
                  p = { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
                if (
                  this.blocked(p.x, p.y, z.id, 12, true) ||
                  nearRoad(p) ||
                  z.npcs.some((n) => Math.hypot(n.x - p.x, n.y - p.y) < 78) ||
                  z.nodes.some((n) => Math.hypot(n.x - p.x, n.y - p.y) < 65) ||
                  z.buildings.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < 85) ||
                  z.props.some(
                    (other) => Math.hypot(other.x - p.x, other.y - p.y) < (other.r || 0) + 60,
                  )
                )
                  continue;
                chosen = p;
                break;
              }
              if (chosen) break;
            }
            if (chosen)
              z.props.push({
                id: 'regime-banner-' + z.id + '-' + index,
                ...chosen,
                r: 0,
                decorative: true,
                structure: 'crown-banner',
                regimeHeraldry: true,
              });
          }
          z.regimeHeraldryVersion = 1;
        } finally {
          this.s.zone = before;
        }
      }
      // Presentation-only reconciliation also runs for already-current v4
      // room/entrance layouts. Do not bump geometry versions or rebuild actors,
      // furnishings, caches or recovered crowns to correct an owner's name.
      greenwoodTreasuryNames(z) {
        if (z.id !== 'vale' && z.id !== 'supply-vale') return;
        const room = R.supplyRooms.find((r) => r.id === 'supply-vale');
        for (const n of z.npcs) {
          if (z.id === 'vale' && n.id === 'supply-entrance') n.name = room.name;
          if (z.id === room.id && n.kind === 'exit') n.name = 'Leave ' + room.name;
          if (
            z.id === room.id &&
            n.kind === 'bundle' &&
            !n.treasuryRecovery &&
            Number.isInteger(n.index)
          )
            n.name = room.name + ' cache ' + (n.index + 1);
        }
      }
      authoredPlaces(z) {
        this.greenwoodTreasuryNames(z);
        if (this.supplyRoom(z.id)) {
          this.treasuryInterior(z);
          this.treasuryGuardPopulation(z);
          this.combatPopulation(z);
          this.guardianPopulation(z);
          this.roomCaptainPopulation(z);
          return;
        }
        if (this.sideDungeon(z.id)) {
          if (z.id === 'side-crown-foundry' && !z.sideCleared) fieldFormations(this, z);
          this.combatPopulation(z);
          this.ordinaryPopulation(z);
          return;
        }
        this.harborLayout(z);
        this.repairMiniGuardianReachability(z);
        this.spaceQuestBoard(z);
        this.spaceMillhavenSupplier(z);
        this.combatPopulation(z);
        this.nightEnemyPopulation(z);
        if (dungeonIds.includes(z.id)) {
          this.dungeonWorkstation(z);
          this.decorateDungeon(z);
          this.abyssAviationProject(z);
          // Existing Ironroot v4 saves may already have the current dungeon
          // geometry version. Refurbish ONLY surviving/recorded native Wolf
          // slots as mounted guards, never summon or revive replacement Wolves.
          if (z.id === 'mine' && !this.peace) {
            const native = z.enemies
              .filter((e) => e.guard && e.form === 'normal' && !e.reinforcement)
              .sort((a, b) => this.idOrder(a, b));
            for (const [j, e] of native.entries()) {
              const post = R.dungeonGuardFormations.mine[j];
              if (!post?.mountedCrownRider || e.species !== 'wolf') continue;
              e.mountedCrownRider = true;
              e.crownTroop = true;
              e.crownAncestry = 'wolf';
              e.forcedRole = post.role;
              e.name = post.name;
              this.configureEnemy(e, j);
            }
          }
          for (const e of z.enemies)
            if (e.form === 'ringleader' && e.ringleaderHealthVersion !== 3)
              this.upgradeRingleader(e);
          this.guardianPopulation(z);
          this.guardianRewards(z);
          this.crownMilitaryRoster(z);
          return;
        }
        if (z.placesVersion !== 2) {
          z.npcs = z.npcs.filter((n) => !n.id.startsWith('landmark-'));
          const i = this.regionIndex(z.id);
          for (const [id, name, x, y] of R.sites[i]) {
            let n = z.npcs.find((n) => n.id === id);
            const data = {
              id,
              name,
              kind: 'landmark',
              ...this.safe(x, y, z.id),
              icon: /bridge|crossing/i.test(name)
                ? '🪵'
                : /camp|convoy|wagon/i.test(name)
                  ? '🏕️'
                  : '🏚️',
              ...(z.id === 'frontier' && id === 'checkpoint' ? { internalSite: true } : {}),
            };
            if (n) Object.assign(n, data);
            else z.npcs.push(data);
          }
          z.placesVersion = 2;
        }
        this.localSites(z);
        this.retireResourceMini(z);
        this.resourceDeposits(z);
        this.miniDungeons(z);
        this.repairMiniGuardianReachability(z);
        this.spreadOutdoorForces(z);
        this.alignLandmarks(z);
        this.sideInteriors(z);
        this.supplyInteriors(z);
        this.regionalAesthetics(z);
        this.worldLife(z);
        this.creatureStrongholds(z);
        this.frontierOccupationLayout(z);
        this.darkCrownLayout(z);
        // Determine both distance-selected and authored posts before scaling.
        this.crownMilitaryRoster(z);
        fieldFormations(this, z);
        this.ordinaryPopulation(z);
        this.guardianPopulation(z);
        this.summonPopulation(z);
        for (const e of z.enemies)
          if (e.form === 'ringleader' && e.ringleaderHealthVersion !== 3) this.upgradeRingleader(e);
        this.fieldCaptainPopulation(z);
        this.finalBossPopulation(z);
        this.regionalHandoffLife(z);
        this.greenwoodCountryLife(z);
        this.ironrootLivelihood(z);
        this.regimeHeraldry(z);
        this.recoveryAndThermalLife(z);
        this.roadsideLanternLife(z);
        this.marchCoastalLayout(z);
        this.marchTownRoadLink(z);
        this.lanternShoreLayout(z);
        this.highlandsTributeLayout(z);
      }
      // Consolidate only known junctions. Match both ends so old saves with
      // different regional layouts keep their own routes and player buildings.
      repairRegionalJunctions(z) {
        if (z.roadJunctionVersion === 1 || !['frontier', 'crown'].includes(z.id)) return;
        const points = (pairs) => pairs.map(([x, y]) => ({ x, y }));
        const key = (p) => Math.round(p.x) + ',' + Math.round(p.y);
        const replace = (ends, lines) => {
          const routes = z.roads.filter((r) => r.length && ends.includes(key(r[0]) + '>' + key(r.at(-1))));
          if (!ends.every((k) => routes.some((r) => key(r[0]) + '>' + key(r.at(-1)) === k))) return;
          const fresh = lines.map(points);
          if (
            z.buildings.some((b) =>
              fresh.some((r) => r.some((p, i) => i && this.distanceToSegment(b, r[i - 1], p) < (b.r || 32) + 35)),
            )
          )
            return;
          z.roads = z.roads.filter((r) => !routes.includes(r)).concat(fresh);
        };
        if (z.id === 'frontier') {
          // One north crossing, with the checkpoint and bivouac branching off it.
          replace(
            [
              '1875,725>1865,639',
              '1170,525>1300,1000',
              '1170,525>2600,1650',
              '1375,725>1320,760',
              '1300,1000>1900,1250',
              '1300,1000>1170,1025',
              '1275,750>1295,750',
              '1615,725>1615,750',
              '1295,750>1615,750',
            ],
            [
              [
                [1170, 750],
                [1875, 750],
                [2575, 725],
                [2575, 1625],
                [2600, 1650],
              ],
              [
                [1875, 625],
                [1875, 1250],
              ],
            ],
          );
          // Pass around the hamlet cottage at the southeast corner of the grid.
          replace(
            ['1125,1500>1112,1639', '1170,350>1170,1450', '155,1450>1170,1450', '1125,1450>1125,1500'],
            [
              [
                [1170, 350],
                [1170, 1290],
                [1050, 1410],
                [1050, 1450],
                [1125, 1570],
                [1125, 1625],
              ],
              [
                [155, 1450],
                [1050, 1450],
              ],
            ],
          );
          // Keep the south approach clear of the forest and the ravine.
          replace(
            ['1925,1925>1594,2181', '1295,2160>1615,2160', '1112,1639>1295,2160'],
            [
              [
                [1125, 1625],
                [1275, 1625],
                [1275, 2160],
                [1615, 2160],
                [1725, 1925],
                [1925, 1925],
              ],
            ],
          );
          replace(
            ['2975,1625>3050,1735', '3025,1625>3070,1535', '3075,1525>3000,1350'],
            [
              [
                [2975, 1625],
                [2975, 1350],
              ],
              [
                [2975, 1625],
                [3080, 1625],
              ],
            ],
          );
          replace(
            ['2975,2375>2717,2334'],
            [
              [
                [2975, 2275],
                [2720, 2275],
                [2717, 2334],
              ],
            ],
          );
          replace(
            ['3075,3175>3030,2985', '2825,2625>3070,3195', '2975,2575>2360,3175', '2375,3175>2370,2965'],
            [
              [
                [2975, 2575],
                [2975, 2625],
                [2375, 2625],
                [2375, 3175],
              ],
              [
                [2975, 2625],
                [3075, 2725],
                [3075, 3195],
              ],
            ],
          );
        } else {
          // Combine the duplicate connectors beside Crownwatch and keep the gate road.
          replace(
            [
              '1130,780>1150,625',
              '1150,625>1250,1800',
              '1150,625>2200,1750',
              '1225,1000>1195,1000',
              '1515,975>1515,1000',
              '1195,1000>1515,1000',
            ],
            [
              [
                [1130, 780],
                [1190, 730],
                [1225, 730],
                [1225, 1800],
                [1100, 1800],
              ],
              [
                [1225, 1000],
                [1515, 1000],
                [2175, 975],
                [2175, 1725],
                [2200, 1750],
              ],
            ],
          );
          // A single foundry road replaces the staircase and two parallel bridge ramps.
          replace(
            [
              '1250,1800>1650,3580',
              '1195,2225>1195,2400',
              '1515,2375>1515,2400',
              '1195,2400>1515,2400',
              '500,2300>1260,2300',
            ],
            [
              [
                [500, 2300],
                [900, 2300],
                [1150, 2400],
                [1625, 2400],
                [1625, 3575],
                [1650, 3580],
              ],
            ],
          );
          if (z.roostCourtVersion === 1)
            replace(
              ['2175,1140>2544,2094', '3225,2475>3178,2392'],
              [
                [
                  [2775, 975],
                  [2775, 2075],
                  [2544, 2094],
                ],
                [
                  [2775, 2075],
                  [3175, 2075],
                  [3175, 2475],
                  [3225, 2475],
                ],
              ],
            );
        }
        z.roadJunctionVersion = 1;
      }
      alignDeckRoads(z) {
        if (z.deckRoadsVersion === 1 || !['frontier', 'crown'].includes(z.id)) return;
        const b = R.barriers[z.id === 'crown' ? 4 : 3];
        const [left, right] = b.bounds;
        // Existing saves may contain a parallel path through the former wide
        // opening. Meet the named crossing before either road reaches the bank.
        for (const [lo, hi] of b.gaps) {
          const y = (lo + hi) / 2;
          for (const route of z.roads) {
            for (let i = 1; i < route.length; i++) {
              let a = route[i - 1],
                c = route[i];
              if (
                Math.min(a.x, c.x) >= right ||
                Math.max(a.x, c.x) <= left ||
                Math.abs(a.y - y) > 130 ||
                Math.abs(c.y - y) > 130
              )
                continue;
              if (a.x === c.x && (a.x <= left || a.x >= right)) continue;
              if (Math.abs(a.x - c.x) < 1 && a.x > left && a.x < right) {
                a.y = c.y = y;
                continue;
              }
              const lead = a.x < c.x ? 1 : -1;
              const entry = lead > 0 ? left : right,
                exit = lead > 0 ? right : left;
              const join = [];
              if (Math.abs(a.x - entry) > 150 && a.y !== y) join.push({ x: entry - lead * 100, y });
              else a.y = y;
              if (Math.abs(c.x - exit) > 150 && c.y !== y) join.push({ x: exit + lead * 100, y });
              else c.y = y;
              route.splice(i, 0, ...join);
              i += join.length;
            }
            for (let i = route.length - 1; i > 0; i--) if (dist(route[i], route[i - 1]) < 0.1) route.splice(i, 1);
          }
        }
        z.deckRoadsVersion = 1;
      }
      // Only try a physical rebuild once per loaded map.
      arrangeRoost(z) {
        if (z.id !== 'crown' || z.roostCourtVersion === 1 || checkedRoost.has(z)) return;
        checkedRoost.add(z);
        const mini = 'field-cindermaw';
        if (!z.minis?.some((m) => m.id === mini)) return;
        const walls = [];
        for (let x = 2000; x <= 2650; x += 50)
          for (let y = 1350; y <= 2000; y += 50) {
            if (y > 1950 && x < 2450) continue;
            if (
              x !== 2000 &&
              x !== 2650 &&
              y !== 1350 &&
              !(y === 1950 && x <= 2450) &&
              !(x === 2450 && y >= 1950) &&
              y !== 2000
            )
              continue;
            if (y === 1350 && (x === 2150 || x === 2200)) continue;
            walls.push({
              id: 'mini-wall-' + mini + '-' + walls.length,
              mini,
              x,
              y,
              r: 26,
              structure: 'stonewall',
              roostWall: true,
              icon: '🪨',
            });
          }
        for (const wall of walls) {
          wall.roostEdges = walls
            .filter((other) => dist(wall, other) === 50)
            .map((other) => (other.x - wall.x) / 50 + (2 * (other.y - wall.y)) / 50);
        }
        // An occupied future wall must never strand an existing party or building.
        // Keep that save's old enclosure until it is clear on a later load.
        const stationary = (e) =>
          e.mini === mini && e.guard && !e.aggro && !e.returning && e.home && dist(e, e.home) < 2;
        const occupants = [...z.buildings, ...z.enemies.filter((e) => e.hp > 0 && !stationary(e))];
        if (this.s.zone === z.id) occupants.push(this.hero, ...this.s.party);
        if (walls.some((w) => occupants.some((u) => dist(w, u) < (u.r || 22) + 29))) return;
        const spur = z.roads.find(
          (r) => r[0]?.x === 2200 && r[0]?.y === 1750 && r.some((p) => p.x === 2525 && p.y === 1725),
        );
        if (!spur) return;
        // Join the existing northern road before the gate. The east service
        // road skirts the wall and retains its original southern destination.
        const destination = spur.at(-1);
        z.roads = z.roads.map((r) =>
          r !== spur ? r : [{ x: 2175, y: 1140 }, { x: 2775, y: 1140 }, { x: 2775, y: 2075 }, destination],
        );
        z.props = z.props.filter((p) => !(p.mini === mini && p.id.startsWith('mini-wall-'))).concat(walls);
        const stations = [
          [2090, 1600],
          [2210, 1470],
          [2350, 1445],
          [2530, 1490],
          [2370, 1740],
          [2340, 1570],
          [2470, 1690],
          [2180, 1870],
          [2090, 1450],
          [2070, 1770],
          [2220, 1590],
          [2530, 1860],
        ];
        for (const [i, e] of z.enemies.filter((e) => e.mini === mini && e.guard).entries()) {
          if (!stations[i]) break;
          const [x, y] = stations[i],
            idle = stationary(e);
          e.home = { x, y };
          if (idle && e.hp > 0) Object.assign(e, e.home);
        }
        const furnishings = [
          [2100, 1480],
          [2320, 1395],
          [2060, 1880],
          [2310, 1410],
          [2070, 1420],
          [2550, 1790],
        ];
        for (const p of z.props) {
          if (!p.decorative) continue;
          const slot = /^world-life-field-(28|29|30|31|32|33)$/.exec(p.id);
          if (slot) [p.x, p.y] = furnishings[Number(slot[1]) - 28];
        }
        z.roostCourtVersion = 1;
      }
      clearCrossingsAndRedoubt(z) {
        this.alignDeckRoads(z);
        if (z.id === 'crown') this.arrangeRoost(z);
        this.repairRegionalJunctions(z);
        if (z.id === 'frontier') {
          if(z.regionalWorks>=7)return;
          // The generic 85-unit road buffer can omit the three NW posts.
          // The road at y=725 leaves room for its half-width and the posts.
          const stronghold = 'raider-drill-redoubt';
          const ring = z.props.filter(p => p.stronghold === stronghold && p.structure === 'stockade');
          if (ring.length === 19 && ring.every(p => Number(p.id.split('-').at(-1)) >= 3)) {
            const occupied = [...z.buildings, ...z.enemies.filter(e => e.hp > 0)];
            if (this.s.zone === z.id) occupied.push(this.hero, ...this.s.party);
            const missing = [0, 1, 2].map(i => ({
              id: 'stronghold-' + stronghold + '-wall-' + i,
              x: 2900 + 50 * i, y: 800, r: 26, stronghold, structure: 'stockade',
              strongholdDefenseStyle: 'fort', fortCorner: i === 0,
            }));
            if (!missing.some(w => occupied.some(e => dist(w, e) < (e.r || 22) + 29)))
              z.props.push(...missing);
          }
          const yard = {
            'lean-to': [2960, 1170],
            'field-kitchen': [3080, 1170],
            'weapon-rack': [3150, 850],
            'training-dummy': [2940, 975],
            'supply-stack': [3050, 1055],
          };
          for (const p of z.props) {
            if (!p.decorative) continue;
            if (p.stronghold === 'raider-drill-redoubt' && Object.hasOwn(yard, p.structure))
              [p.x, p.y] = yard[p.structure];
            if (p.id === 'world-life-habitat-16' && p.structure === 'training-dummy')
              [p.x, p.y] = [3270, 850];
          }
        } else if (z.id === 'highlands') {
          const verge = {
            'world-life-civilian-3': [1780, 840],
            'highlands-tribute-scene-1-1': [1410, 1120],
            'highlands-tribute-scene-2-1': [1710, 2390],
          };
          for (const p of z.props) {
            if (!p.decorative || !Object.hasOwn(verge, p.id)) continue;
            [p.x, p.y] = verge[p.id];
          }
        } else if (z.id === 'march') {
          const toll = z.nodes.find(n => n.id === 'tribute-march-causeway-toll');
          if (toll && toll.x >= 1120 && toll.x <= 1690) {
            Object.assign(toll, this.safe(1790, 1680, z.id));
            for (const u of this.s.party)
              if (u.order?.id === toll.id) delete u.order.journey;
          }
        }
      }
      highlandsTributeLayout(z, finalLayout = false) {
        const cfg = R.highlandsTribute;
        if (
          z.id !== 'highlands' ||
          z.highlandsTributeVersion === cfg.version ||
          (!finalLayout && z.appalachianVersion !== 1)
        )
          return;
        const before = this.s.zone;
        this.s.zone = z.id;
        try {
          const moved = new Set();
          // Named places own these sources; discard only obsolete invisible WIP markers.
          z.npcs = z.npcs.filter((n) => !n.id.startsWith('highlands-tribute-site-'));
          for (const [index, site] of cfg.sites.entries()) {
            const node = z.nodes.find((n) => n.tributeId === site.id && n.tribute);
            if (!node) continue;
            const landmark = z.npcs.find((n) => n.id === site.site),
              plan = R.tributePlans.highlands.find((p) => p.id === site.id),
              point = this.safe(site.x, site.y, z.id);
            if (node.amount < (node.legacyCapacity ?? plan.amount) || this.s.party.some((u) => u.order?.id === node.id))
              this.s.discovered['highlands:tribute:' + node.tributeId] = true;
            Object.assign(node, point, {
              site: site.site,
              siteName: landmark?.name || site.site,
              hidden: true,
              concealedTribute: true,
              storageStyle: site.storageStyle,
              context: plan.context,
            });
            moved.add(node.id);
            for (const [j, [dx, dy, structure]] of site.props.entries()) {
              const id = 'highlands-tribute-scene-' + index + '-' + j,
                p = z.props.find((p) => p.id === id),
                position = this.safe(point.x + dx, point.y + dy, z.id);
              const dressing = {
                id,
                ...position,
                structure,
                r: 0,
                decorative: true,
                tributeScene: site.id,
              };
              if (p) Object.assign(p, dressing);
              else z.props.push(dressing);
            }
          }
          if (before === z.id)
            for (const u of this.s.party.filter((u) => moved.has(u.order?.id))) {
              delete u.order.journey;
              this.clearGatheringIntent(u);
            }
          z.highlandsTributeVersion = cfg.version;
        } finally {
          this.s.zone = before;
        }
      }
      spaceQuestBoard(z) {
        if (dungeonIds.includes(z.id) || z.boardPositionVersion === 2) return;
        const board = z.npcs.find((n) => n.kind === 'quests');
        if (!board) return;
        const i = this.regionIndex(z.id),
          [x, y] = D.towns[i],
          p = this.safe(x + 210, y + 55, z.id);
        Object.assign(board, p);
        z.boardPositionVersion = 2;
      }
      spaceMillhavenSupplier(z) {
        if (z.id !== 'vale' || z.supplierPositionVersion === 2) return;
        const supplier = z.npcs.find((n) => n.id === 'supplier');
        if (!supplier) return;
        const [x, y] = D.towns[0];
        Object.assign(supplier, this.safe(x + 115, y - 85, z.id));
        z.supplierPositionVersion = 2;
      }
      // The 2026 coastal layout begins at the harbor road (350,1370), not
      // Reedport's actual refuge (350,1100). Attach that missing town leg on
      // fresh and existing v4 worlds without rebuilding the coastal district.
      // The Highlands Treasury roof historically sat directly over a public
      // road. Preserve its interior/save identity and relocate only its stable
      // exterior entrance to a real adjacent frontage, once per v4 campaign.
      highlandsTreasuryFrontage(z) {
        if (z.id !== 'highlands' || z.highlandsTreasuryFrontageVersion === 1) return;
        const entrance = z.npcs.find((n) => n.id === 'supply-entrance');
        if (!entrance) return;
        if (this.distanceToRoad(z, entrance) < 190) {
          const field = this.fieldCenter(this.regionIndex('highlands')),
            room = R.supplyRooms.find((r) => r.id === 'supply-highlands'),
            proposals = [
              { x: 2170, y: 330 },
              { x: 2166, y: 373 },
              { x: 1795, y: 547 },
              { x: 1759, y: 522 },
            ],
            valid = (p) =>
              this.distanceToRoad(z, p) >= 190 &&
              !this.blocked(p.x, p.y, z.id, 30, true) &&
              dist(p, field) < Math.hypot(...room.entryOffset) + 195 &&
              !z.npcs.some((n) => n !== entrance && dist(n, p) < 145) &&
              !z.nodes.some((n) => dist(n, p) < 95) &&
              !z.props.some((q) => q.roadBlocker && dist(q, p) < 195);
          const frontage = proposals.find(valid);
          if (!frontage) return; // Fail closed; never mark an obstructed door repaired.
          Object.assign(entrance, frontage);
        }
        z.highlandsTreasuryFrontageVersion = 1;
      }
      marchTownRoadLink(z) {
        if (z.id !== 'march' || z.coastalSwampVersion !== 1) return;
        const town = { x: D.towns[1][0], y: D.towns[1][1] },
          junction = { x: 350, y: 1370 },
          onExistingRoad = (point) =>
            z.roads.some((road) =>
              road.some((p, j) => j && this.distanceToSegment(point, road[j - 1], p) < 1),
            );
        if (z.marchTownRoadVersion !== 1) {
          if (!onExistingRoad(junction)) return; // Do not certify an absent road.
          if (!onExistingRoad(town)) z.roads.unshift([town, junction]);
          z.marchTownRoadVersion = 1;
        }
      }
      marchCoastalFinalClearance(z) {
        if (z.id !== 'march' || z.marchTownRoadVersion !== 1) return;
        // Coastal decor was generated AFTER the original street-clearance pass
        // using a 58-unit buffer even where artwork needs >=72. Move ONLY the
        // authored shore details, preserving their ID, style and old-save state.
        if (z.marchCoastalRoadClearanceVersion === 1) return;
        const coastal = z.props.filter((p) => String(p.id || '').startsWith('lantern-coast-'));
        for (const item of coastal) {
          const setback = this.roadSetback(item);
          if (this.distanceToRoad(z, item) + 0.01 >= setback) continue;
          const nearest = this.nearestRoadPoint(z, item),
            base = { x: item.x, y: item.y },
            outward = nearest ? Math.atan2(base.y - nearest.y, base.x - nearest.x) : 0;
          let relocated = null;
          for (const radius of [12, 22, 35, 50, 75, 105, 145, 195, 260, 340]) {
            for (let j = 0; j < 32; j++) {
              const fan = j === 0 ? 0 : Math.ceil(j / 2) * (j % 2 ? 1 : -1),
                angle = outward + (fan * Math.PI) / 16,
                point = {
                  x: base.x + Math.cos(angle) * radius,
                  y: base.y + Math.sin(angle) * radius,
                };
              if (
                Math.min(point.x, point.y, 3000 - point.x, 3000 - point.y) < 35 ||
                this.distanceToRoad(z, point) + 0.01 < setback ||
                this.blocked(point.x, point.y, z.id, 8, true) ||
                z.npcs.some((n) => dist(n, point) < 65) ||
                z.nodes.some((n) => dist(n, point) < 60) ||
                z.buildings.some((b) => dist(b, point) < 95) ||
                z.props.some(
                  (p) =>
                    p !== item && !p.decorative && dist(p, point) < Math.max(25, p.r || 0) + 25,
                )
              )
                continue;
              relocated = point;
              break;
            }
            if (relocated) break;
          }
          if (!relocated) return; // Fail closed: original strict road test remains red.
          Object.assign(item, relocated);
        }
        z.marchCoastalRoadClearanceVersion = 1;
      }
      marchCoastalLayout(z) {
        if (z.id !== 'march' || z.coastalSwampVersion === 1) return;
        const before = this.s.zone;
        this.s.zone = z.id;
        try {
          const h = R.harbors.march,
            nature = new Set([
              'sapling',
              'willow',
              'regrowth-willow',
              'bush',
              'marsh-bush',
              'reeds',
              'cattails',
              'wet-grass',
              'grass',
              'mangrove',
              'dead-tree',
              'driftwood',
            ]);
          // Retire the old harbor's isolated decor and replace only coastal nature.
          z.props = z.props.filter(
            (p) =>
              !String(p.id || '').startsWith('harbor-') &&
              !(nature.has(p.structure) && (p.y > 2390 || p.x > 2740)),
          );
          const roads = [
            [
              [priorMarchStand.x, priorMarchStand.y],
              [350, 1370],
              [560, 1250],
              [650, 1110],
            ],
            [
              [560, 1250],
              [700, 1490],
              [920, 1640],
              [1015, 1780],
            ],
            [
              [650, 1110],
              [800, 1030],
              [870, 810],
              [1000, 670],
              [1050, 500],
            ],
            [
              [650, 1110],
              [950, 1050],
              [1200, 1160],
              [1500, 1080],
              [1730, 1120],
              [2020, 1120],
            ],
            [
              [1050, 500],
              [1200, 360],
              [1550, 330],
              [1850, 430],
              [2220, 350],
              [2520, 520],
            ],
            [
              [1015, 1780],
              [1795, 1780],
            ],
            [
              [1015, 1780],
              [940, 2050],
              [830, 2210],
              [650, 2290],
              [560, 2350],
            ],
            [
              [1795, 1780],
              [1890, 1650],
              [2130, 1660],
              [2370, 1740],
              [2510, 1720],
            ],
            [
              [2020, 1120],
              [2270, 1280],
              [2630, 1350],
              [2650, 1570],
              [2510, 1720],
            ],
          ].map((r) => r.map(([x, y]) => ({ x, y })));
          const trail = [
            [1795, 1780],
            [1810, 2050],
            [1790, 2240],
            [1830, 2410],
            [1770, 2730],
            [1770, 2860],
          ].map(([x, y]) => ({ x, y }));
          z.roads = [...roads, trail];
          const oldEntrances = {
              archive: [2600, 2350],
              'supply-march': [2440, 955],
              'side-march-watchhouse': [2550, 1480],
            },
            destinations = {
              archive: [500, 2350],
              'supply-march': [2580, 520],
              'side-march-watchhouse': [2600, 1720],
            };
          for (const b of z.buildings) {
            const from = oldEntrances[b.dungeonEntrance],
              to = destinations[b.dungeonEntrance];
            if (from && to && Math.hypot(b.x - to[0], b.y - to[1]) > 650)
              Object.assign(b, this.safe(b.x + to[0] - from[0], b.y + to[1] - from[1], z.id));
          }
          if (this.s.zone === 'march' && Math.hypot(this.hero.x - 2600, this.hero.y - 2350) < 340)
            for (const u of [this.hero, ...this.s.party])
              Object.assign(u, this.safe(500 + (u.x - 2600), 2350 + (u.y - 2350), z.id));
          const relocate = (id, to, predicate) => {
            const n = z.npcs.find((n) => n.id === id);
            if (!n) return;
            const delta = { x: to.x - n.x, y: to.y - n.y };
            if (Math.hypot(delta.x, delta.y) > 1)
              for (const p of z.props.filter(predicate))
                Object.assign(p, this.safe(p.x + delta.x, p.y + delta.y, z.id));
            Object.assign(n, to);
          };
          relocate('entrance', { x: 500, y: 2350 }, (p) => p.regionalDistrict === 'archive-relief');
          relocate('watch', { x: 2600, y: 1720 }, (p) =>
            String(p.id || '').startsWith('side-entrance-side-march-watchhouse-'),
          );
          relocate('supply-entrance', { x: 2580, y: 520 }, (p) =>
            String(p.id || '').startsWith('treasury-approach-'),
          );
          for (const p of z.props.filter(
            (p) => p.regionalDistrict === 'archive-relief' && p.x > 1500,
          ))
            Object.assign(p, this.safe(p.x - 2100, p.y, z.id));
          for (const p of z.props.filter(
            (p) => String(p.id || '').startsWith('world-life-habitat-') && p.x > 2100 && p.y > 2200,
          ))
            Object.assign(p, this.safe(p.x - 1500, p.y - 130, z.id));
          // Keep old saved/player assets out of the newly authored water, with their IDs/state intact.
          for (const p of [...z.props, ...z.nodes, ...z.buildings, ...z.npcs])
            if (this.blocked(p.x, p.y, z.id, Math.min(p.r || 0, 20), true))
              Object.assign(p, this.safe(p.x, p.y, z.id));
          for (const drop of this.s.loot || [])
            if (drop.zone === z.id && this.blocked(drop.x, drop.y, z.id, 8, true))
              Object.assign(drop, this.safe(drop.x, drop.y, z.id));
          for (const e of z.enemies) {
            if (R.harborWaterBlocked(h.water, e.home.x, e.home.y, 15))
              e.home = this.safe(e.home.x, e.home.y, z.id);
            if (R.harborWaterBlocked(h.water, e.x, e.y, 15))
              Object.assign(e, this.safe(e.x, e.y, z.id));
          }
          if (this.s.refugeSite?.zone === 'march') {
            const refuge = [...z.npcs, ...z.buildings].find((n) => n.id === this.s.refugeSite.id);
            if (refuge) Object.assign(this.s.refugeSite, { x: refuge.x, y: refuge.y });
          }
          z.streetClearanceVersion = 0;
          this.clearStreetCorridors(z);
          const board = z.npcs.find((n) => n.id === 'board');
          if (board) Object.assign(board, this.safe(680, 1300, z.id));

          z.props = z.props.filter(
            (p) =>
              !nature.has(p.structure) ||
              !trail.some((q, j) => j && this.distanceToSegment(p, trail[j - 1], q) < 65),
          );
          let serial = 0;
          const add = (x, y, structure, water = false) => {
            const q = { x, y };
            if (
              this.distanceToRoad(z, q) < 58 ||
              z.npcs.some((n) => dist(n, q) < 70) ||
              z.nodes.some((n) => dist(n, q) < 65) ||
              z.buildings.some((b) => dist(b, q) < 100)
            )
              return;
            if (!water && this.blocked(x, y, z.id, 10, true)) return;
            z.props.push({
              id: 'lantern-coast-' + serial++,
              x,
              y,
              r: 0,
              decorative: true,
              structure,
              coastalSwamp: true,
            });
          };
          const bank = h.water.points.slice(0, h.water.bankCount);
          for (let j = 1; j < bank.length; j++) {
            const a = bank[j - 1],
              b = bank[j],
              len = dist(a, b),
              nx = -(b.y - a.y) / len,
              ny = (b.x - a.x) / len;
            for (let d = 35 + ((j * 17) % 60); d < len; d += 85 + (j % 4) * 19) {
              const x = a.x + ((b.x - a.x) * d) / len,
                y = a.y + ((b.y - a.y) * d) / len;
              // Bank runs clockwise around the water: inland roots, reed margins and tide litter.
              for (const off of [24 + (j % 3) * 13, 85 + (j % 4) * 17]) {
                const px = x + nx * off,
                  py = y + ny * off;
                if (
                  px < 35 ||
                  py < 35 ||
                  px > 2965 ||
                  py > 2965 ||
                  Math.hypot(px - 1880, py - 2600) < 290
                )
                  continue;
                add(
                  px,
                  py,
                  off === 32
                    ? 'mangrove'
                    : j % 3 === 0
                      ? 'driftwood'
                      : j % 2
                        ? 'cattails'
                        : 'wet-grass',
                );
              }
            }
          }
          const lagoon = R.terrain[1].find((t) => t.kind === 'rain-pools').pools[0];
          for (let j = 0; j < lagoon.points.length; j += 2) {
            const p = lagoon.points[j],
              dx = p.x - lagoon.x,
              dy = p.y - lagoon.y;
            add(
              lagoon.x + dx * 1.17,
              lagoon.y + dy * 1.17,
              j % 6 === 0 ? 'regrowth-willow' : j % 4 ? 'cattails' : 'wet-grass',
            );
          }
          add(1140, 650, 'fishing-net');
          add(1100, 720, 'fish-rack');
          // Raised freshwater hummocks grade into the coastal salt marsh.
          for (const [cx, cy] of [
            [620, 2250],
            [970, 2420],
            [1360, 2300],
            [2330, 2450],
            [2610, 2550],
            [2700, 1160],
            [2670, 1920],
          ])
            for (let j = 0; j < 9; j++) {
              const a = j * 2.4,
                r = 60 + (j % 3) * 42;
              add(
                cx + Math.cos(a) * r,
                cy + Math.sin(a) * r,
                j % 4 === 0
                  ? 'mangrove'
                  : j % 3 === 0
                    ? 'marsh-bush'
                    : j % 2
                      ? 'reeds'
                      : 'wet-grass',
              );
            }
          // A working landing with sheltered records, lamps, seats and fishing gear.
          for (const [x, y, kind] of [
            [1640, 2700, 'fishing-net'],
            [1590, 2640, 'fish-rack'],
            [2030, 2630, 'lean-to'],
            [2050, 2590, 'shelf'],
            [2060, 2700, 'scroll-stack'],
            [1590, 2740, 'drift-seat'],
            [1650, 2810, 'driftwood'],
            [1710, 2670, 'roadside-lantern'],
            [1855, 2740, 'roadside-lantern'],
            [1970, 2770, 'grave-lamp'],
            [2020, 2480, 'grave-lamp'],
            [1710, 2510, 'roadside-lantern'],
          ])
            add(x, y, kind);
          z.coastalSwampVersion = 1;
        } finally {
          this.s.zone = before;
        }
      }
      lanternFerryReason(direction = 1) {
        if (this.zoneId !== 'march' || direction !== 1 || !this.night() || this.peace) return '';
        const z = this.zone(),
          living = z.enemies.filter(
            (e) => e.species === 'wraith' && e.nightOnly && e.hp > 0,
          ).length,
          pending = Object.values(this.s.pending).some(
            (p) =>
              p.zone === 'march' &&
              p.kind === 'mob' &&
              p.base?.nightOnly &&
              p.base.species === 'wraith' &&
              !p.active,
          );
        return living || pending || !z.nightSpawned
          ? 'Lantern Shore is held by the night Wraiths. Clear them before departure, or wait for daylight.'
          : '';
      }
      lanternShoreLayout(z) {
        if (z.id !== 'march') return;
        const cfg = R.creatureStrongholds.find((h) => h.id === 'lantern-wraith-hold');
        if (z.lanternShoreVersion === cfg.relocationVersion) return;
        const before = this.s.zone;
        this.s.zone = z.id;
        try {
          const center = this.creatureStrongholdCenter(z, cfg),
            site = z.npcs.find((n) => n.id === cfg.site);
          if (site) Object.assign(site, center);
          // Retain the hidden source's identity, remaining amount and discovery.
          for (const node of z.nodes.filter((n) => n.site === cfg.site)) {
            const plan = R.tributePlans.march.find((p) => p.id === node.tributeId),
              [dx, dy] = plan?.offset || [80, 60];
            Object.assign(node, this.safe(center.x + dx, center.y + dy, z.id));
          }
          // Only this ruin is rebuilt; the Mire/Reed-beast homes stay untouched.
          this.creatureStrongholds(z, cfg.id);
          for (const [j, [x, y]] of [
            [2080, 2480],
            [2110, 2710],
          ].entries())
            if (!this.blocked(x, y, z.id, 26, true) && this.distanceToRoad(z, { x, y }) > 85)
              z.props.push({
                id: 'stronghold-' + cfg.id + '-quay-' + j,
                x,
                y,
                r: 26,
                structure: 'stonewall',
                stronghold: cfg.id,
                strongholdDefenseStyle: 'ruin',
              });

          const placed = [],
            spots = [
              ...cfg.nightSpots,
              ...Array.from({ length: 24 }, (_, j) => [
                Math.cos((j * Math.PI) / 12) * 155,
                Math.sin((j * Math.PI) / 12) * 155,
              ]),
            ],
            move = (e) => {
              const point = spots
                .map(([dx, dy]) => ({ x: center.x + dx, y: center.y + dy }))
                .find(
                  (p) => !this.blocked(p.x, p.y, z.id, 15) && placed.every((q) => dist(p, q) >= 40),
                );
              if (!point) return;
              e.home = { ...point };
              Object.assign(e, point);
              e.stronghold = cfg.id;
              this.clearEncounterState(e);
              e.aggro = false;
              e.returning = false;
              delete e.path;
              delete e.pathTarget;
              delete e.idleWanderTarget;
              placed.push(point);
            };
          for (const e of z.enemies.filter((e) => e.species === cfg.nightSpecies && e.nightOnly))
            move(e);
          for (const p of Object.values(this.s.pending))
            if (
              p.zone === z.id &&
              p.kind === 'mob' &&
              p.base?.nightOnly &&
              p.base.species === cfg.nightSpecies
            ) {
              p.base.home = { ...center };
              Object.assign(p.base, center);
              p.base.stronghold = cfg.id;
            }
          z.lanternShoreVersion = cfg.relocationVersion;
        } finally {
          this.s.zone = before;
        }
      }
      creatureStrongholdCenter(z, cfg) {
        if(z.marchWetlands===1){
          if(cfg.id==="reedbeast-wallow-hold")return {x:1297,y:1290};
          const site=z.npcs.find(n=>n.id===cfg.site);
          if(site)return {x:site.x,y:site.y};
        }
        if(z.id==='frontier' && z.regionalWorks>=13 && cfg.id==='stalker-cinder-hold'){
          const site=z.npcs.find(n=>n.id==='overlook');
          if(site)return {x:site.x,y:site.y};
        }
        if (z.id === "vale" && z.greenwoodCompoundRevision === 1) {
          if(cfg.id === "goblin-road-fort") return {x:2150,y:1335};
          if(cfg.id === "skeleton-watch") return {x:2715,y:2620};
        }
        if (cfg.site) {
          const site = R.sites[this.regionIndex(z.id)].find(([id]) => id === cfg.site);
          if (site) return { x: site[2], y: site[3] };
        }
        return cfg.center ? { x: cfg.center[0], y: cfg.center[1] } : null;
      }
      creatureStrongholds(z, onlyId = null) {
        const strongholdVersion = { crown: 10, highlands: 9, frontier: 9 }[z.id] || 8;
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          (!onlyId && z.creatureStrongholdsVersion === strongholdVersion)
        )
          return;
        const plans = (R.creatureStrongholds || []).filter(
            (s) => s.region === z.id && (!onlyId || s.id === onlyId),
          ),
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) =>
            onlyId
              ? p.stronghold !== onlyId &&
                !String(p.id || '').startsWith('stronghold-' + onlyId + '-')
              : !String(p.id || '').startsWith('stronghold-'),
          );
          const roadNear = (p, margin = 55) =>
            z.roads?.some((path) =>
              path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < margin),
            );
          const occupied = new Set();
          for (const cfg of plans) {
            // Saved landmarks must follow an authored fort relocation before garrison placement.
            if (cfg.reanchorSite && cfg.site) {
              const canonical = R.sites[this.regionIndex(z.id)].find(([id]) => id === cfg.site),
                landmark = z.npcs.find((n) => n.id === cfg.site);
              if (canonical && landmark)
                Object.assign(landmark, this.safe(canonical[2], canonical[3], z.id));
            }
            const center = this.creatureStrongholdCenter(z, cfg);
            if (!center) continue;
            // Replace light habitat dressing around the hold with a more deliberate territorial layout.
            z.props = z.props.filter(
              (p) =>
                !(String(p.id || '').startsWith('world-life-habitat-') && dist(p, center) < 175),
            );
            let livedInCount = 0;
            const placedStructures = new Set();
            for (const [j, [dx, dy, structure]] of (cfg.props || []).entries()) {
              let p = { x: center.x + dx, y: center.y + dy };
              try {
                p = this.safe(p.x, p.y, z.id);
              } catch (_) {
                continue;
              }
              if (roadNear(p, 42)) continue;
              z.props.push({
                id: 'stronghold-' + cfg.id + '-prop-' + j,
                ...p,
                r: 0,
                decorative: true,
                structure,
                stronghold: cfg.id,
                strongholdDefenseStyle: cfg.defenseStyle || 'ruin',
              });
              placedStructures.add(structure);
              livedInCount++;
            }
            // A road can clip the original domestic layout, but a stronghold must still read as a place somebody lives in.
            if (livedInCount < 5 && cfg.props?.length) {
              const fallback = [];
              for (const radius of [105, 145, 190, 235])
                for (let n = 0; n < 16; n++) {
                  const a = (n * Math.PI) / 8 + 0.3;
                  fallback.push({
                    x: center.x + Math.cos(a) * radius,
                    y: center.y + Math.sin(a) * radius,
                  });
                }
              let cursor = 0;
              for (const q of fallback) {
                if (livedInCount >= 5) break;
                if (
                  roadNear(q, 48) ||
                  this.blocked(q.x, q.y, z.id, 8, true) ||
                  z.nodes.some((n) => n.amount > 0 && dist(n, q) < 55) ||
                  z.npcs.some((n) => dist(n, q) < 55) ||
                  z.props.some((p) => p.stronghold === cfg.id && dist(p, q) < 34)
                )
                  continue;
                let p;
                try {
                  p = this.safe(q.x, q.y, z.id);
                } catch (_) {
                  continue;
                }
                if (roadNear(p, 48)) continue;
                const source = cfg.props[cursor++ % cfg.props.length],
                  structure = source[2];
                z.props.push({
                  id: 'stronghold-' + cfg.id + '-lived-' + livedInCount,
                  ...p,
                  r: 0,
                  decorative: true,
                  structure,
                  stronghold: cfg.id,
                  strongholdDefenseStyle: cfg.defenseStyle || 'ruin',
                });
                placedStructures.add(structure);
                livedInCount++;
              }
            }
            const ring =
              cfg.defenseStyle === 'fort'
                ? [
                    // Raider redoubt: a real collision-bearing perimeter with
                    // a single north gate wide enough for the existing squad.
                    ...Array.from({ length: 7 }, (_, k) => [-150 + k * 50, -150]).filter(
                      ([x]) => x !== 0 && x !== 50,
                    ),
                    ...Array.from({ length: 7 }, (_, k) => [-150 + k * 50, 150]),
                    ...Array.from({ length: 5 }, (_, k) => [-150, -100 + k * 50]),
                    ...Array.from({ length: 5 }, (_, k) => [150, -100 + k * 50]),
                  ]
                : [
                    [-145, -105],
                    [-70, -145],
                    [70, -145],
                    [145, -105],
                    [155, 20],
                    [115, 120],
                    [40, 155],
                    [-40, 155],
                    [-115, 120],
                    [-155, 20],
                  ];
            let wallCount = 0;
            for (const [j, [dx, dy]] of ring.entries()) {
              let p = { x: center.x + dx, y: center.y + dy };
              if (
                roadNear(p, 85) ||
                this.blocked(p.x, p.y, z.id, 28, true) ||
                z.nodes.some((n) => n.amount > 0 && dist(n, p) < 85)
              )
                continue;
              z.props.push({
                id: 'stronghold-' + cfg.id + '-wall-' + j,
                ...p,
                r: 26,
                structure: cfg.wall || 'stockade',
                stronghold: cfg.id,
                strongholdDefenseStyle: cfg.defenseStyle || 'ruin',
                fortCorner:
                  cfg.defenseStyle === 'fort' && Math.abs(dx) === 150 && Math.abs(dy) === 150,
              });
              wallCount++;
            }
            // Road-adjacent holds still get a partial defensive backstop on whichever side has room.
            if (!wallCount) {
              const fallback = [
                [-240, -185],
                [0, -250],
                [240, -185],
                [255, 40],
                [190, 215],
                [0, 260],
                [-190, 215],
                [-255, 40],
              ];
              for (const [j, [dx, dy]] of fallback.entries()) {
                const p = { x: center.x + dx, y: center.y + dy };
                if (
                  roadNear(p, 90) ||
                  this.blocked(p.x, p.y, z.id, 28, true) ||
                  z.nodes.some((n) => n.amount > 0 && dist(n, p) < 90) ||
                  z.npcs.some((n) => dist(n, p) < 85)
                )
                  continue;
                z.props.push({
                  id: 'stronghold-' + cfg.id + '-backstop-' + j,
                  ...p,
                  r: 26,
                  structure: cfg.wall || 'stockade',
                  stronghold: cfg.id,
                  strongholdDefenseStyle: cfg.defenseStyle || 'ruin',
                  fortCorner: cfg.defenseStyle === 'fort' && j % 2 === 0,
                });
                if (++wallCount >= 3) break;
              }
            }
            // Existing camps sometimes squeeze six furnishings into a tiny
            // cluster. Redistribute only their nonblocking domestic scenery.
            // Existing site, enemy homes, boss patrols and encounter geometry
            // stay where they are; tight/unsafe parcels are left untouched.
            const living = z.props
              .filter((p) => p.stronghold === cfg.id && p.decorative && !p.roadTrace)
              .sort((a, b) => String(a.id).localeCompare(String(b.id)));
            const resolved = [];
            for (const item of living) {
              const maxLivingRadius = cfg.defenseStyle === 'fort' ? 135 : 255;
              const clear = (p) =>
                dist(p, center) <= maxLivingRadius &&
                !this.blocked(p.x, p.y, z.id, 10, true) &&
                !roadNear(p, 70) &&
                !z.npcs.some((n) => dist(n, p) < 72) &&
                !z.nodes.some((n) => n.amount > 0 && dist(n, p) < 65) &&
                !z.props.some(
                  (wall) => wall.stronghold === cfg.id && wall.r > 0 && dist(wall, p) < wall.r + 31,
                ) &&
                !resolved.some((other) => dist(other, p) < 88);
              if (!clear(item)) {
                const old = { x: item.x, y: item.y };
                let destination = null;
                for (const radius of cfg.defenseStyle === 'fort'
                  ? [90, 110, 125, 65, 35]
                  : [120, 150, 180, 215, 245, 95, 65, 35]) {
                  for (let j = 0; j < 24; j++) {
                    const angle = (j * Math.PI) / 12;
                    const p = {
                      x: center.x + Math.cos(angle) * radius,
                      y: center.y + Math.sin(angle) * radius,
                    };
                    if (clear(p)) {
                      destination = p;
                      break;
                    }
                  }
                  if (destination) break;
                }
                if (destination) Object.assign(item, destination);
                else if (resolved.length >= 5) {
                  // Avoid cramming a sixth/seventh nonfunctional prop on top
                  // of established domestic scenes in an unsuitable corner.
                  z.props.splice(z.props.indexOf(item), 1);
                  continue;
                } else Object.assign(item, old);
              }
              resolved.push(item);
            }
            if (cfg.night) continue;
            const candidates = z.enemies
              .filter(
                (e) =>
                  e.type === 'mob' &&
                  e.form === 'normal' &&
                  !e.guard &&
                  !e.mini &&
                  !e.summon &&
                  !e.nightOnly &&
                  !e.captain &&
                  !e.roomCaptain &&
                  !e.sideDungeon &&
                  // Rebuilding the Redoubt must keep its infantry slot and
                  // must not enlist an extra archer from another patrol.
                  (e.stronghold === 'raider-drill-redoubt'
                    ? cfg.id === e.stronghold
                    : e.species === cfg.species) &&
                  !occupied.has(e.id),
              )
              .sort(
                (a, b) =>
                  (a.site === cfg.site ? -1 : 0) - (b.site === cfg.site ? -1 : 0) ||
                  this.idOrder(a, b),
              )
              .slice(0, cfg.guardCount || 3);
            const spots = [
              [-95, -20],
              [-25, -95],
              [80, -65],
              [100, 35],
              [20, 105],
              [-85, 75],
            ];
            for (const [j, e] of candidates.entries()) {
              const [dx, dy] = spots[j % spots.length],
                p = this.safe(center.x + dx, center.y + dy, z.id);
              e.home = { ...p };
              if (e.hp > 0 && !e.aggro) Object.assign(e, p);
              e.stronghold = cfg.id;
              e.strongholdResident = true;
              e.pack = 'stronghold-' + cfg.id + '-0';
              if (cfg.site) e.site = cfg.site;
              occupied.add(e.id);
            }
          }
          if (!onlyId) z.creatureStrongholdsVersion = strongholdVersion;
        } finally {
          this.s.zone = oldZone;
        }
      }
      sideInteriors(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.sideEntranceVersion === 2
        )
          return;
        const configs = (R.sideDungeons || []).filter((d) => d.region === z.id),
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('side-entrance-'));
          const roadNear = (p, margin = 50) =>
              z.roads?.some((path) =>
                path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < margin),
              ),
            approach = {
              cellar: ['stump', 'crate', 'fallen-log'],
              flooded: ['reeds', 'driftwood', 'fishing-net'],
              keep: ['rock-cluster', 'stone-marker', 'weapon-rack'],
              shrine: ['ash-patch', 'bone-pile', 'stolen-goods'],
              foundry: ['black-rock', 'ember-pit', 'supply-stack'],
            };
          for (const cfg of configs) {
            let n = z.npcs.find((n) => n.id === cfg.site);
            const source = R.sites[this.regionIndex(z.id)].find((s) => s[0] === cfg.site);
            if (!source) continue;
            const p = this.safe(source[2], source[3], z.id),
              data = {
                id: cfg.site,
                name: cfg.name,
                kind: 'dungeon',
                family: cfg.id,
                sideDungeon: true,
                ...p,
                icon: cfg.site==='foundry'?'⚒️':'🏚️',
              };
            if (n) Object.assign(n, data);
            else {
              n = data;
              z.npcs.push(n);
            }
            for (const [j, structure] of (approach[cfg.theme] || []).entries()) {
              const a = -0.6 + j * 2.15,
                q = this.safe(p.x + Math.cos(a) * 78, p.y + Math.sin(a) * 68, z.id);
              if (roadNear(q)) continue;
              z.props.push({
                id: 'side-entrance-' + cfg.id + '-' + j,
                ...q,
                r: 0,
                decorative: true,
                structure,
              });
            }
          }
          z.sideEntranceVersion = 2;
        } finally {
          this.s.zone = oldZone;
        }
      }
      supplyInteriors(z) {
        const room = R.supplyRooms.find((r) => r.region === z.id);
        if (!room) return;
        if (z.supplyRoomVersion === 6) return;
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          z.npcs = z.npcs.filter((n) => n.kind !== 'bundle');
          const center = this.fieldCenter(this.regionIndex(z.id)),
            off = room.entryOffset || [240, -160],
            target = z.marchWetlands===1
              ? {x:R.marches.sites['supply-entrance'][0],y:R.marches.sites['supply-entrance'][1]}
              : this.safe(center.x + off[0], center.y + off[1], z.id),
            existing = z.npcs.find((n) => n.id === 'supply-entrance'),
            data = {
              ...target,
              id: 'supply-entrance',
              name: room.name,
              kind: 'dungeon',
              family: room.id,
              treasury: true,
              treasuryBoss: room.boss,
              icon: '🗝️',
            };
          if (existing) Object.assign(existing, data);
          else z.npcs.push(data);
          z.props = z.props.filter((p) => !String(p.id || '').startsWith('treasury-approach-'));
          const roadNear = (p, margin = 50) =>
              z.roads?.some((path) =>
                path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < margin),
              ),
            dressing =
              {
                thorn: ['fang-trophy', 'stolen-goods', 'thorn-bed'],
                mire: ['reed-nest', 'fish-rack', 'shell-hoard'],
                ridge: ['trophy-rack', 'stone-seat', 'weapon-rack'],
                cindermaw: ['roost', 'ember-pit', 'bone-pile'],
              }[room.boss] || [];
          for (const [j, structure] of (z.marchWetlands===1 ? [] : dressing).entries()) {
            const a = -0.55 + j * 2.1,
              q = this.safe(target.x + Math.cos(a) * 88, target.y + Math.sin(a) * 72, z.id);
            if (roadNear(q)) continue;
            z.props.push({ id: 'treasury-approach-' + j, ...q, r: 0, decorative: true, structure });
          }
          z.supplyRoomVersion = 6;
        } finally {
          this.s.zone = oldZone;
        }
      }
      localSites(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.localSitesVersion === 3
        )
          return;
        const i = this.regionIndex(z.id),
          refuges = [D.towns[i], D.minors[i]],
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          for (const n of z.npcs.filter((n) => n.kind === 'landmark')) {
            const source = R.sites[i].find((a) => a[0] === n.id);
            if (source) Object.assign(n, this.safe(source[2], source[3], z.id));
          }
          z.npcs = z.npcs.filter((n) => n.kind !== 'bundle');
          const targets = z.npcs.filter(
              (n) => n.kind === 'landmark' && !n.internalSite && !n.id.startsWith('bridge-'),
            ),
            packs = [
              ...new Set(
                z.enemies
                  .filter(
                    (e) =>
                      e.type === 'mob' && e.pack && !e.guard && !e.summon && e.form === 'normal',
                  )
                  .map((e) => e.pack),
              ),
            ];
          targets.forEach((site, j) => {
            const pack = packs[j];
            if (!pack) return;
            z.enemies
              .filter((e) => e.pack === pack)
              .forEach((e, k) => {
                let p = null;
                for (let t = 0; t < 24; t++) {
                  const a = ((t + k * 3) * Math.PI) / 12,
                    candidate = {
                      x: site.x + Math.cos(a) * (85 + Math.floor(k / 2) * 35),
                      y: site.y + Math.sin(a) * (85 + Math.floor(k / 2) * 35),
                    };
                  if (
                    this.blocked(candidate.x, candidate.y, z.id) ||
                    refuges.some(([x, y], index) => dist(candidate, { x, y }) <
                      (index === 0 ? this.townSafetyRadius('initialSpawn', i) : 260)) ||
                    !this.line(candidate, site)
                  )
                    continue;
                  p = candidate;
                  break;
                }
                if (!p) p = this.safe(site.x + 70, site.y + 45, z.id);
                e.home = { ...p };
                e.site = site.id;
                if (e.hp > 0 && !e.aggro) Object.assign(e, p);
              });
          });
          z.localSitesVersion = 3;
        } finally {
          this.s.zone = oldZone;
        }
      }
      greenwoodFreightDepot(z) {
        // A one-time, identity-preserving parcel correction for active 3200 Vale
        // and already-saved redesigned zones. No new tribute or quest rewards.
        const cfg = R.greenwoodLayout;
        if (
          z.id !== 'vale' ||
          cfg?.version !== 2 ||
          z.greenwoodRedesignScene !== cfg.sceneVersion ||
          z.greenwoodFreightDepotVersion === 1
        )
          return;
        const marker = z.npcs.find((n) => n.id === 'cache' && n.kind === 'landmark');
        if (!marker) return;
        const before = { x: marker.x, y: marker.y },
          anchor = z.greenwoodCompoundRevision === 1 ? {x:2520,y:2605} : cfg.anchors.cache;
        let target;
        try {
          target = this.safe(anchor.x, anchor.y, z.id);
        } catch (error) {
          const checks = [
            [0, 0],
            [150, 0],
            [-150, 0],
            [0, 150],
            [0, -150],
            [300, 0],
            [-300, 0],
            [0, 300],
            [0, -300],
          ];
          const nearby = z.props
            .filter((p) => Math.hypot(p.x - anchor.x, p.y - anchor.y) < 650)
            .map((p) => ({
              id: p.id,
              kind: p.structure,
              r: p.r,
              decorative: p.decorative,
              x: p.x,
              y: p.y,
            }))
            .slice(0, 24);
          throw Error(
            'Scornfang freight depot safe-placement audit: ' +
              JSON.stringify({
                anchor,
                before,
                activeZone: this.s.zone,
                completeScene: z.greenwoodRedesignScene,
                sample: checks.map(([dx, dy]) => [
                  dx,
                  dy,
                  this.blocked(anchor.x + dx, anchor.y + dy, z.id),
                  this.blocked(anchor.x + dx, anchor.y + dy, z.id, 15, true),
                ]),
                nearby,
                originalError: error.message,
              }),
          );
        }
        const dx = target.x - before.x,
          dy = target.y - before.y;
        Object.assign(marker, target, { name: "Scornfang's Supply Depot" });
        // Keep existing local guards tied to their site, not guarding a now
        // empty road; do not resurrect defeated enemies or break live combat.
        if (Math.hypot(dx, dy) > 1)
          for (const e of z.enemies.filter((e) => e.site === marker.id && !e.mini)) {
            if (e.home) {
              // Some older saves project patrol homes across blocked Crypt
              // parcels. A guard relocation must not abort the v4 save restore.
              try {
                e.home = this.safe(e.home.x + dx, e.home.y + dy, z.id);
              } catch {
                // Retain the former guard home when the target is impassable.
              }
            }
            if (e.hp > 0 && !e.aggro && e.home && !this.blocked(e.home.x, e.home.y, z.id))
              Object.assign(e, e.home);
            for (const key of ['path', 'pathTarget', 'idleWanderTarget']) delete e[key];
          }
        const sc = cfg.scale,
          props = z.greenwoodCompoundRevision === 1 ? [[2500,2650,'cart'],[2560,2635,'supply-stack'],[2475,2570,'scribe-desk'],[2585,2670,'stacked-lumber']] : [
            [2515, 2570, 'cart'],
            [2670, 2570, 'supply-stack'],
            [2600, 2500, 'scribe-desk'],
            [2690, 2660, 'stacked-lumber'],
          ];
        for (const [j, [x, y, kind]] of props.entries()) {
          const id = 'greenwood-cache-' + j;
          let p = z.props.find((p) => p.id === id);
          if (!p) {
            p = {
              id,
              r: 0,
              decorative: true,
              greenwoodAuthored: true,
              greenwoodDistrict: 'cache',
              structure: kind,
            };
            z.props.push(p);
          }
          Object.assign(p, { x: x * sc, y: y * sc, structure: kind });
        }
        // The main Crypt cartway already exists: extend only its short
        // off-road depot apron for previously saved complete scenes.
        const routes = z.greenwoodRoutes || [];
        if (
          !routes.some(
            (r) =>
              r.kind === 'path' &&
              r.points?.at(-1)?.x === cfg.anchors.cache.x &&
              r.points?.at(-1)?.y === cfg.anchors.cache.y,
          )
        ) {
          const spur = [
            { x: 2500 * sc, y: 2660 * sc },
            { x: cfg.anchors.cache.x, y: cfg.anchors.cache.y },
          ];
          z.greenwoodRoutes ||= [];
          z.greenwoodRoutes.push({ kind: 'path', points: spur });
          z.footpaths ||= [];
          z.footpaths.push(spur);
        }
        z.greenwoodFreightDepotVersion = 1;
      }
      greenwoodTributePlacement(z) {
        // Re-anchor every surviving finite Greenwood deposit to its rebuilt
        // authored landmark after scenery is final. Historical 2700/expanded
        // saves keep IDs, depletion, discovery, orders and cargo unchanged.
        if (
          z.id !== 'vale' ||
          z.tributeFortPlacementVersion === 2 ||
          R.greenwoodLayout?.version !== 2 ||
          z.greenwoodRedesignScene !== R.greenwoodLayout.sceneVersion
        )
          return;
        const moved = new Set();
        for (const source of R.tributePlans.vale) {
          const marker = z.npcs.find((n) => n.id === source.site),
            node = z.nodes.find((n) => n.id === 'tribute-vale-' + source.id);
          if (!marker || !node) return; // No partial migration marker.
          if (source.hidden) node.concealedTribute = true;
          // Existing camps and mill platforms have already been placed.
          if (z.tributeFortPlacementVersion === 1 &&
              source.id !== 'orchard-stores' && source.id !== 'bridge-toll') continue;
          const [dx, dy] = source.offset,
            target = z.greenwoodCompoundRevision === 1 && source.id==='woodland-cache' ? {x:2110,y:1455} : this.safe(marker.x + dx, marker.y + dy, z.id);
          if (Math.hypot(target.x - node.x, target.y - node.y) > 1) moved.add(node.id);
          Object.assign(node, target, {
            site: source.site,
            siteName: marker.name,
            context: source.context,
          });
        }
        if (this.s.zone === z.id)
          for (const u of this.s.party.filter((u) => moved.has(u.order?.id))) {
            delete u.order.journey;
            this.clearGatheringIntent(u);
          }
        z.tributeFortPlacementVersion = 2;
      }
      resourceDeposits(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.resourceDepositsVersion === 2
        )
          return;
        const plan = R.tributePlans?.[z.id] || [],
          total = D.regions[this.regionIndex(z.id)].resource,
          legacyNodes = (z.nodes || []).filter((n) => !n.tribute),
          legacyRemaining = legacyNodes.reduce((sum, n) => sum + (Number(n.amount) || 0), 0),
          legacyCap = R.legacyResourceTotals?.[z.id] || 0,
          recorded = Math.max(0, Math.floor(this.s.gathered?.[z.id] || 0)),
          inferred =
            recorded > 0
              ? recorded
              : legacyNodes.length && legacyCap
                ? Math.max(0, legacyCap - legacyRemaining)
                : 0,
          already = Math.min(total, inferred),
          remaining = Math.max(0, total - already),
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          if (already > recorded) this.s.gathered[z.id] = already;
          const raw = plan.map((s) => Math.floor((remaining * s.amount) / total)),
            left = remaining - raw.reduce((a, b) => a + b, 0);
          for (let j = 0; j < left; j++) raw[j % raw.length]++;
          z.nodes = [];
          for (const [j, source] of plan.entries()) {
            const site = z.npcs.find((n) => n.id === source.site);
            if (!site) continue;
            const off = source.offset || [80, 60],
              p = this.safe(site.x + off[0], site.y + off[1], z.id),
              id = 'tribute-' + z.id + '-' + source.id;
            z.nodes.push({
              id,
              ...p,
              amount: raw[j] || 0,
              icon: '🪙',
              site: source.site,
              siteName: site.name,
              name: 'Dark Lord Tribute',
              kind: 'resource',
              tribute: true,
              tributeId: source.id,
              hidden: !!source.hidden,
              context: source.context || 'tribute stores',
              resourceGroup: 'tribute-' + z.id,
            });
            if (!source.hidden && this.s.discovered[z.id + ':' + source.site])
              this.s.discovered[z.id + ':tribute:' + source.id] = true;
          }
          z.resourceDepositsVersion = 2;
        } finally {
          this.s.zone = oldZone;
        }
      }
      retireResourceMini(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          this.sideDungeon(z.id) ||
          z.resourceMiniRetiredVersion === 1
        )
          return;
        const id = 'resource-' + z.id,
          i = this.regionIndex(z.id),
          r = D.regions[i],
          hadLegacyMini =
            (z.minis || []).some((m) => m.id === id) ||
            z.npcs.some((n) => n.mini === id) ||
            z.props.some(
              (p) => p.mini === id || String(p.id || '').startsWith('mini-wall-' + id + '-'),
            ) ||
            z.enemies.some((e) => e.mini === id);
        z.minis = (z.minis || []).filter((m) => m.id !== id);
        z.npcs = z.npcs.filter((n) => !(n.kind === 'mini' && n.mini === id));
        z.props = z.props.filter(
          (p) => p.mini !== id && !String(p.id || '').startsWith('mini-wall-' + id + '-'),
        );
        for (const e of z.enemies.filter((e) => e.mini === id)) {
          delete e.mini;
          e.guard = false;
          e.name = e.name.replace(/ guardian$/, '');
          e.gold = this.regionalEnemyRewards(i).gold;
          e.xp = this.regionalEnemyRewards(i).xp;
          delete e.miniRewardVersion;
          e.pack =
            'retired-resource-patrol-' + Math.floor((Number(e.id?.split('-').at(-1)) || 0) / 3);
        }
        for (const n of z.nodes || []) delete n.mini;
        if (hadLegacyMini) delete z.resourceDepositsVersion;
        z.resourceMiniRetiredVersion = 1;
      }
      openResourceMini(z) {
        this.retireResourceMini(z);
      }
      spreadOutdoorForces(z) {
        if (dungeonIds.includes(z.id) || this.supplyRoom(z.id) || z.outdoorOccupationVersion === 2)
          return;
        const i = this.regionIndex(z.id),
          fieldBoss = D.bosses.find((b) => b.region === z.id && b.kind === 'field'),
          center = this.fieldCenter(i),
          fieldId = 'field-' + fieldBoss.id,
          town = { x: D.towns[i][0], y: D.towns[i][1] },
          minor = { x: D.minors[i][0], y: D.minors[i][1] },
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const mini = z.minis?.find((m) => m.id === fieldId),
            normalBoss = z.enemies.find(
              (e) => e.type === 'boss' && e.family === fieldBoss.id && e.form === 'normal',
            ),
            oldCenter = mini
              ? { x: mini.x, y: mini.y }
              : normalBoss?.home || { x: D.fields[i][0], y: D.fields[i][1] },
            dx = center.x - oldCenter.x,
            dy = center.y - oldCenter.y;
          if (Math.hypot(dx, dy) > 5) {
            const nearRoad = (p) =>
              z.roads?.some((path) =>
                path.some(
                  (b, j) => j && this.distanceToSegment(p, path[j - 1], b) < (p.r || 20) + 55,
                ),
              );
            const shifted = (p) => this.safe(p.x + dx, p.y + dy, z.id);
            if (mini) {
              mini.x = center.x;
              mini.y = center.y;
              mini.trapPosts = (mini.trapPosts || [])
                .map((p) => ({ ...p, ...shifted(p) }))
                .filter((p) => !nearRoad({ ...p, r: 20 }));
            }
            z.props = z.props.filter((p) => {
              if (p.mini !== fieldId) return true;
              const q = shifted(p);
              if (nearRoad({ ...q, r: p.r || 20 })) return false;
              Object.assign(p, q);
              return true;
            });
            const cage = z.npcs.find((n) => n.kind === 'cage' && n.family === fieldBoss.id);
            if (cage) Object.assign(cage, this.safe(center.x + 90, center.y + 80, z.id));
            const marker = z.npcs.find((n) => n.kind === 'mini' && n.mini === fieldId);
            if (marker) Object.assign(marker, this.safe(center.x - 130, center.y - 10, z.id));
            for (const e of z.enemies.filter((e) => e.mini === fieldId)) {
              const q = shifted(e.home);
              e.home = { ...q };
              if (e.hp > 0 && !e.aggro) Object.assign(e, q);
            }
            if (normalBoss) {
              normalBoss.home = { ...center };
              if (normalBoss.hp > 0 && !normalBoss.aggro) Object.assign(normalBoss, center);
            }
            const pending = this.s.pending[fieldBoss.id];
            if (pending?.kind === 'field' && pending.zone === z.id) {
              pending.base.home = { ...center };
              pending.base.x = center.x;
              pending.base.y = center.y;
            }
          }
          const allPacks = [
              ...new Set(
                z.enemies
                  .filter(
                    (e) =>
                      e.type === 'mob' &&
                      e.pack &&
                      !e.summon &&
                      !e.nightOnly &&
                      e.form === 'normal',
                  )
                  .map((e) => e.pack),
              ),
            ],
            packs = allPacks.filter((pack) =>
              z.enemies
                .filter((e) => e.pack === pack)
                .every(
                  (e) =>
                    !e.guard &&
                    !e.mini &&
                    !e.site &&
                    !e.summon &&
                    !e.nightOnly &&
                    e.form === 'normal',
                ),
            ),
            anchors = R.occupationAnchors?.[i] || [],
            used = [];
          for (let pi = 0; pi < packs.length; pi++) {
            let anchor = null;
            for (let step = 0; step < anchors.length; step++) {
              const [ax, ay] = anchors[(pi * 3 + step) % anchors.length];
              let p;
              try {
                p = this.safe(ax, ay, z.id);
              } catch (_) {
                continue;
              }
              if (
                dist(p, town) < this.townSafetyRadius('packRelocation', i) ||
                dist(p, minor) < 320 ||
                dist(p, center) < 380 ||
                z.npcs.some((n) => dist(p, n) < 150) ||
                used.some((q) => dist(p, q) < 220)
              )
                continue;
              anchor = p;
              break;
            }
            if (!anchor) continue;
            used.push(anchor);
            const members = z.enemies
              .filter((e) => e.pack === packs[pi])
              .sort((a, b) => this.idOrder(a, b));
            for (let k = 0; k < members.length; k++) {
              const a = k * 2.3999632297,
                r = 35 + Math.floor(k / 2) * 28,
                q = this.safe(anchor.x + Math.cos(a) * r, anchor.y + Math.sin(a) * r, z.id),
                e = members[k];
              e.home = { ...q };
              if (e.hp > 0 && !e.aggro) Object.assign(e, q);
            }
          }
          z.outdoorOccupationVersion = 2;
        } finally {
          this.s.zone = oldZone;
        }
      }
      repairMiniGuardianReachability(z) {
        if (
          dungeonIds.includes(z.id) ||
          this.supplyRoom(z.id) ||
          !z.minis?.length ||
          z.miniReachabilityVersion === 1
        )
          return;
        const oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const occupied = [];
          for (const e of z.enemies.filter((e) => e.guard && e.mini)) {
            const mini = z.minis.find((m) => m.id === e.mini);
            if (!mini) continue;
            let marker = z.npcs.find((n) => n.kind === 'mini' && n.mini === mini.id);
            if (!marker) marker = this.safe(mini.x - 130, mini.y - 10, z.id);
            if (
              !this.blocked(e.home.x, e.home.y, z.id, 15) &&
              this.clearSegment(marker, e.home, 15)
            ) {
              occupied.push(e.home);
              continue;
            }
            let replacement = null;
            for (const radius of [70, 100, 130, 160, 190, 220]) {
              for (let n = 0; n < 24; n++) {
                const a = (n * Math.PI) / 12,
                  p = { x: mini.x + Math.cos(a) * radius, y: mini.y + Math.sin(a) * radius };
                if (
                  this.blocked(p.x, p.y, z.id, 15) ||
                  occupied.some((q) => dist(q, p) < 42) ||
                  !this.clearSegment(marker, p, 15)
                )
                  continue;
                replacement = p;
                break;
              }
              if (replacement) break;
            }
            if (replacement) {
              e.home = { ...replacement };
              if (e.hp > 0 && !e.aggro) Object.assign(e, replacement);
              occupied.push(replacement);
            }
          }
          z.miniReachabilityVersion = 1;
        } finally {
          this.s.zone = oldZone;
        }
      }
      miniDungeons(z) {
        if (dungeonIds.includes(z.id) || this.supplyRoom(z.id) || this.sideDungeon(z.id)) return;
        this.retireResourceMini(z);
        if (z.minisVersion === 2) return;
        const i = this.regionIndex(z.id),
          r = D.regions[i],
          plan = R.miniPlans[i],
          oldZone = this.s.zone;
        this.s.zone = z.id;
        try {
          const family = D.bosses.find((b) => b.region === z.id && b.kind === 'field').id,
            field = this.fieldCenter(i),
            id = 'field-' + family,
            existing = (z.minis || []).find((m) => m.id === id);
          if (existing) {
            if (z.minisVersion !== 2 && (this.s.normal[family] || this.s.rescued[family])) {
              existing.cleared = true;
              for (const e of z.enemies.filter((e) => e.mini === id)) {
                e.hp = 0;
                e.deathPaid = true;
              }
            }
            z.minis = [existing];
            z.minisVersion = 2;
            return;
          }
          z.minis = [];
          const inherited = !!this.s.normal[family] || !!this.s.rescued[family],
            mini = {
              id,
              type: 'field',
              family,
              site: null,
              name: plan.field,
              x: field.x,
              y: field.y,
              cleared: inherited,
              trapPosts: [],
            };
          z.minis.push(mini);
          const roads = (p) =>
              z.roads.some((path) =>
                path.some((b, j) => j && this.distanceToSegment(p, path[j - 1], b) < p.r + 60),
              ),
            posts = [
              [-190, -190],
              [-120, -190],
              [-50, -190],
              [70, -190],
              [140, -190],
              [190, -190],
              [-190, -120],
              [-190, 0],
              [-190, 120],
              [-190, 190],
              [-120, 190],
              [-50, 190],
              [70, 190],
              [140, 190],
              [190, 190],
              [190, 120],
              [190, 0],
              [190, -120],
              [-95, -65],
              [90, -75],
              [0, 140],
            ];
          for (const [j, [dx, dy]] of posts.entries()) {
            const p = { x: field.x + dx, y: field.y + dy, r: j < 18 ? 27 : 30 };
            if (
              this.blocked(p.x, p.y, z.id, p.r + 15) ||
              roads(p) ||
              z.npcs.some((n) => dist(n, p) < p.r + 65) ||
              z.nodes.some((n) => dist(n, p) < p.r + 65) ||
              z.enemies.some((e) => e.type === 'boss' && dist(e.home, p) < 90) ||
              (z.id === oldZone && dist(this.hero, p) < 80)
            )
              continue;
            z.props.push({
              id: 'mini-wall-' + id + '-' + j,
              ...p,
              structure: j < 18 ? plan.theme : 'pillar',
              mini: id,
              icon: '🪨',
            });
          }
          const count = 4 + i * 2,
            pool = z.enemies.filter(
              (e) =>
                e.type === 'mob' &&
                !e.guard &&
                !e.summon &&
                !e.mini &&
                !e.nightOnly &&
                e.form === 'normal',
            ),
            preferredSpecies = D.species[i][1][0],
            preferred = pool
              .filter((e) => e.species === preferredSpecies)
              .sort((a, b) => this.idOrder(a, b)),
            candidates = (
              preferred.length >= count ? preferred : pool.sort((a, b) => this.idOrder(a, b))
            ).slice(0, count),
            offsets = [
              [-250, -100],
              [-250, -25],
              [-110, -250],
              [-25, -250],
              [150, 110],
              [180, 40],
              [30, 180],
              [-60, 160],
              [100, -10],
              [70, 70],
              [-120, 60],
              [-100, -90],
            ];
          candidates.forEach((e, j) => {
            const [dx, dy] = offsets[j % offsets.length],
              p = this.safe(field.x + dx, field.y + dy, z.id);
            Object.assign(e, p);
            e.home = { ...p };
            e.guard = true;
            e.mini = id;
            e.pack = id + '-guard-pair-' + Math.floor(j / 2);
            e.name = e.name.replace(/ guardian$/, '') + ' guardian';
            e.gold = this.regionalEnemyRewards(i, 'roomGuard').gold;
            e.xp = this.regionalEnemyRewards(i, 'roomGuard').xp;
            e.miniRewardVersion = 1;
            if (inherited) {
              e.hp = 0;
              e.deathPaid = true;
            }
            this.configureEnemy(e, j);
          });
          const p = { x: field.x + 50, y: field.y + 65 },
            kinds = R.outdoorMiniTrapKinds[z.id] || ['spikes'];
          if (
            !this.blocked(p.x, p.y) &&
            !roads({ ...p, r: 20 }) &&
            !z.npcs.some((n) => dist(n, p) < 65)
          )
            mini.trapPosts.push({ ...p, kind: kinds[0], index: 110 });
          const marker = this.safe(field.x - 130, field.y - 10, z.id);
          z.npcs.push({
            id: 'mini-' + id,
            name: mini.name,
            kind: 'mini',
            mini: id,
            ...marker,
            icon: '🏚️',
          });
          z.minisVersion = 2;
          for (const n of [...z.npcs, ...z.nodes, ...z.enemies.filter((e) => e.hp > 0)])
            if (this.blocked(n.x, n.y, z.id)) Object.assign(n, this.safe(n.x, n.y, z.id));
          for (const e of z.enemies)
            if (this.blocked(e.home.x, e.home.y, z.id))
              e.home = this.safe(e.home.x, e.home.y, z.id);
        } finally {
          this.s.zone = oldZone;
        }
      }
    }
    const methods = Object.getOwnPropertyDescriptors(World.prototype);
    delete methods.constructor;
    Object.defineProperties(Campaign.prototype, methods);
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeWorld = api;
})(typeof window !== 'undefined' ? window : globalThis);
