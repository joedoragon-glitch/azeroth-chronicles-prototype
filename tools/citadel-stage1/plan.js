// Review camera over a fresh campaign. Use the actual roster and fixtures.
(function(root) {
  function create(C) {
    const g = new C('normal', 'ranger', () => .73);
    g.enter('crown');
    g.enter('citadel');
    const z=g.zone(), {scale}=C.rules.citadelPlan, units=n=>Math.round(n*scale);
    const points={
      entry:[375,375],muster:[635,635],yard:[515,1190],barracks:[445,1540],armory:[685,1540],orrery:[1190,545],gallery:[1530,705],
      ritual:[1500,480],command:[1130,1280],forge:[1880,1200],prison:[1140,2100],
      court:[1810,1810],quarters:[1690,2150],serviceWest:[720,1850],serviceEast:[1850,710],
    };
    for(const key in points)points[key]=points[key].map(units);
    const point=([x,y])=>({x,y});
    points.entry=[g.hero.x,g.hero.y];
    return {g,z,...C.rules.citadelPlan,points,point};
  }
  if (typeof module!=='undefined') module.exports=create;
  else root.createCitadelStudy=create;
})(globalThis);
