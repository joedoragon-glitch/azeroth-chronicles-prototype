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
    wall('headquarters-west',1005,1020,1090,1496,[[1270,1420]],40);
    wall('headquarters-east',1090,1496,1005,1020,[[1270,1420]],40);
    wall('headquarters-south',1020,1390,1481,1496,[[1150,1290]]);
    wall('headquarters-north',1481,1496,1020,1390,[[1150,1290]]);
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
    R.dungeonSpace.citadel={size};
    R.dungeonArchitecture.citadel={
      walkable:walkable.map(w=>({...w,bounds:w.bounds.map(units)})),partitions:walls,version:2};
    const prop=(structure,x,y,r=0,visualScale=1)=>z.props.push({
      id:'study-'+z.props.length,x:units(x),y:units(y),r,structure,decorative:!r,visualScale,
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
    prop('citadel-command',1245,1245,40,1.18);
    prop('crown-foundry-yard-flue',2100,1030,44);
    prop('crown-glass-kiln',2100,1350,48);
    prop('citadel-forge-bay',1810,1040,38);
    prop('crown-foundry-stock-bay',1810,1370,40);
    prop('citadel-boss-approach',1940,1950,40);
    prop('citadel-vanity-quarters',1585,2135,44);
    for(const a of [[440,550],[550,440],
      [1470,1535],[1535,1470],[640,1870],[1870,640],
      [1055,1840]])prop('torch',...a);
    const points={
      entry:[375,375],muster:[635,635],yard:[515,1190],barracks:[445,1540],armory:[685,1540],orrery:[1190,545],gallery:[1530,705],
      ritual:[1500,480],command:[1130,1280],forge:[1880,1200],prison:[1140,2100],
      court:[1810,1810],quarters:[1690,2150],serviceWest:[720,1850],serviceEast:[1850,710],
    };
    for(const key in points)points[key]=points[key].map(units);
    const point=([x,y])=>({x,y});
    Object.assign(g.hero,point(points.entry));
    return {g,z,windowClear,rooms,walkable,partitions,walls,scale,points,size,point};
  }
  if (typeof module!=='undefined') module.exports=create;
  else root.createCitadelStudy=create;
})(globalThis);
