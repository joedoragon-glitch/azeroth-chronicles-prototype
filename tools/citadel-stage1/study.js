(() => {
  const study=createCitadelStudy(Campaign), {g,points,point}=study;
  const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
  const platform={cameraZoom:1.25,cameraAnchor:()=>({x:canvas.width/2,y:canvas.height*.55})};
  const visuals={...PrototypeVisuals,draw:drawYardRoof,furnishProp(e,id){PrototypeVisuals.furnishProp(e,id);e.decorative=e.structure!=='crown-ash-house'},dungeonArchitecture:citadelArchitecture(study)};
  const render=PrototypeRenderer.create({canvas,ctx,getGame:()=>g,platform,Campaign,
    chargePresentation:()=>null,isPaused:()=>false,PrototypeVisuals:visuals,
    PrototypeCombatVisuals,PrototypeSprites,PrototypeMaterials});
  let path=[],overview=false;
  function draw(){
    const zoom=overview?Math.min(canvas.width/3510,canvas.height/1530)/study.scale:1.25;
    platform.cameraZoom=zoom;
    platform.cameraAnchor=()=>{
      const dx=g.hero.x-g.hero.y,dy=g.hero.x+g.hero.y-study.size;
      return overview?{x:canvas.width/2+dx*.76*zoom,y:canvas.height*.54+dy*.27*zoom}:
        {x:canvas.width/2,y:canvas.height*.54};
    };
    render.draw();
  }
  function resize(){canvas.width=innerWidth;canvas.height=innerHeight;draw()}
  function go(name){
    path=[];overview=name==='overview';
    Object.assign(g.hero, point(overview?points.entry:points[name]));draw();
  }
  window.citadelStudy={study,render,go,draw};
  canvas.onpointerdown=e=>{
    const p=render.world(e.clientX,e.clientY);
    if(!g.blocked(p.x,p.y))path=g.route(g.hero,p);
  };
  window.onkeydown=e=>{
    if(e.key===' '){overview=!overview;draw()}
    if(e.key==='Home')go('entry');
  };
  window.onresize=resize;
  resize();
  let last=performance.now();
  function tick(t){
    const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;
    if(path.length){
      if(!g.move(g.hero,path[0],340,dt))path=[];
      else if(Math.hypot(g.hero.x-path[0].x,g.hero.y-path[0].y)<.5)path.shift();
      draw();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
