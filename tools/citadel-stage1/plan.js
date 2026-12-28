// An isolated, fresh campaign only. No persisted zone or changes to production data.
(function(root) {
  function create(C) {
    const g = new C('normal', 'ranger', () => .73);
    g.enter('crown');
    g.enter('citadel');
    const z = g.zone(), R = C.rules;
    g.s.party = [];
    z.enemies = [];
    z.props = [];
    z.npcs = [];
    g.traps = () => [];
    g.zone = () => z;
    const size = 2400, walkable = [], partitions = [];
    const rooms = {
      gate:[275,570,275,570], muster:[400,932,400,935],
      west:[190,865,1050,1740], east:[1060,1700,185,855],
      command:[1000,1510,995,1510], prison:[955,1460,1690,2200],
      forge:[1680,2200,940,1470], court:[1570,2070,1570,2070],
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
    wall('watch-west',275,402,456,505,[],52);
    wall('watch-east',456,505,275,402,[],52);
    wall('drill',410,915,798,833,[[505,660],[775,888]]);
    wall('arms',800,837,410,798,[[515,650]]);
    wall('west-hall',190,852,1340,1374,[[364,522],[678,804]]);
    wall('west-armory',575,608,1374,1730,[[1475,1610]]);
    wall('east-hall',1340,1375,185,844,[[315,463],[650,800]]);
    wall('sanctuary',1380,1690,565,597,[[1460,1590]]);
    wall('headquarters-west',996,1030,1090,1500,[[1270,1420]],45);
    wall('headquarters-east',1090,1500,995,1030,[[1270,1420]],45);
    wall('headquarters-south',1000,1390,1470,1507,[[1150,1290]]);
    wall('headquarters-north',1470,1507,1000,1390,[[1150,1290]]);
    wall('gaol',955,1460,1970,2008,[[1100,1225],[1310,1410]]);
    wall('cells',1245,1280,2000,2200);
    wall('kiln',1950,1995,940,1470,[[1110,1260]]);
    wall('court-west',1580,1614,1670,2060,[[1815,1950]],44);
    wall('court-east',1670,2060,1580,1614,[[1815,1950]],44);
    wall('private',1580,1840,1930,1960,[[1660,1780]],22);
    R.dungeonSpace.citadel={size};
    R.dungeonArchitecture.citadel={walkable,partitions,version:2};
    const prop=(structure,x,y,r=0,visualScale=1)=>z.props.push({
      id:'study-'+z.props.length,x,y,r,structure,decorative:!r,visualScale,
    });
    prop('citadel-muster',472,704,32);
    prop('citadel-muster',704,472,32);
    prop('crown-ash-house',295,1190,61,1.35);
    prop('crown-ash-house',300,1525,61,1.35);
    prop('citadel-barracks-bay',675,1150,37);
    prop('citadel-barracks-bay',433,1635,32);
    prop('crown-logistics-bay',764,1628,43);
    prop('crown-orrery',1225,340,44);
    prop('citadel-ritual-array',1530,365,52,1.34);
    prop('crown-command-post',1110,1110,56,1.28);
    prop('citadel-command',1245,1245,40,1.18);
    prop('crown-foundry-yard-flue',2100,1030,44);
    prop('crown-glass-kiln',2100,1350,48);
    prop('citadel-forge-bay',1810,1040,38);
    prop('crown-foundry-stock-bay',1810,1370,40);
    prop('citadel-boss-approach',1940,1950,40);
    prop('citadel-vanity-quarters',1645,2010,32);
    for(const a of [[440,550],[550,440],[740,840],[840,740],[920,1050],[1050,920],
      [1470,1535],[1535,1470],[1710,1600],[1600,1710],[640,1870],[1870,640],
      [1140,1700],[1700,1140],[990,1910],[1910,990],[1280,525],[525,1280]])prop('torch',...a);
    const points={
      entry:[375,375],muster:[635,635],barracks:[480,1210],armory:[685,1540],
      ritual:[1500,480],command:[1145,1260],forge:[1880,1200],prison:[1140,2100],
      court:[1810,1810],quarters:[1750,1990],serviceWest:[720,1850],serviceEast:[1850,710],
    };
    const point=([x,y])=>({x,y});
    Object.assign(g.hero,point(points.entry));
    return {g,z,rooms,walkable,partitions,points,size,point};
  }
  if (typeof module!=='undefined') module.exports=create;
  else root.createCitadelStudy=create;
})(globalThis);
