/* Outdoor Marches only. Interiors have separate maps and coordinate systems. */
(function(root){
  'use strict';
  const layout=root.MarchesLayout || require('./marches-layout.js');
  const {rows,spans,paths}=root.MarchesDepth || require('./marches-depth.js');
  const copy=v=>JSON.parse(JSON.stringify(v));
  const point=([x,y])=>({x,y});
  const decks=spans.map(([x,y,X,Y,w])=>({x,y,dx:X-x,dy:Y-y,len:(X-x)**2+(Y-y)**2,r:w/2}));
  // Each pair marks a deep-water run in a six-unit band. Shallow grass and
  // wet mud remain walkable. Ignore the channel below a raised timber deck.
  function deep(x,y,r=0){
    const last=Math.min(rows.length-1,Math.floor((y+r)/6));
    for(let j=Math.max(0,Math.floor((y-r)/6));j<=last;j++){
      const row=rows[j];
      for(let i=0;i<row.length;i+=2){
        if(x+r<row[i])break;
        if(x-r<row[i+1])return true;
      }
    }
    return false;
  }
  function blocked(x,y,r){
    if(!deep(x,y,r))return false;
    for(const d of decks){
      const u=x-d.x,v=y-d.y;
      if(d.r<r||Math.abs(u)>Math.abs(d.dx)+d.r||Math.abs(v)>Math.abs(d.dy)+d.r)continue;
      const k=Math.max(0,Math.min(1,(u*d.dx+v*d.dy)/d.len));
      if((u-d.dx*k)**2+(v-d.dy*k)**2<=(d.r-r)**2)return false;
    }
    return true;
  }
  const harbor={
    id:'lantern-shore-ferry', name:'Lantern Shore Ferry', vegetation:'mangrove',
    dock:{x1:1914,x2:2006,y1:3200,y2:3370},arrival:{x:1960,y:3260},
    boat:{x:2030,y:3430},vessel:{x:2030,y:3450},shore:{x:1960,y:3200},
    boardwalk:[[1960,2969],[1960,3200],[1960,3370]].map(point),
    water:{marchDepth:true,x1:0,y1:0,x2:3600,y2:3600},
  };
  let ground = typeof document!=='undefined' && typeof Image==='function' ? new Image() : null;
  if(ground)ground.src=new URL('../../assets/ui/flooded-marches.webp',document.currentScript?.src||document.baseURI).href;
  async function ready(){
    if(!ground && typeof module!=='undefined' && module.exports){
      ground=await require('@napi-rs/canvas').loadImage(require.resolve('../../assets/ui/flooded-marches.webp'));
    }else await ground?.decode?.();
  }
  function paint(ctx,screen){
    const o=screen({x:0,y:0});
    if(ground?.naturalWidth)return ctx.drawImage(ground,o.x-2752,o.y-48);
    // Keep crossings readable during a slow or failed Canvas image load.
    ctx.save();
    ctx.transform(.76,.27,-.76,.27,o.x,o.y);
    ctx.fillStyle='#62674a';
    ctx.fillRect(0,0,3600,3600);
    ctx.fillStyle='#285762';
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i+=2)ctx.fillRect(row[i],6*j,row[i+1]-row[i],7);
    });
    function stroke(path,width,color){
      ctx.beginPath();
      for(const [x,y] of path)ctx.lineTo(x,y);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    for(const path of paths)stroke(path,64,'#ac946a');
    for(const [x,y,X,Y,width] of spans)stroke([[x,y],[X,Y]],width,'#886f50');
    ctx.restore();
  }
  function move(p,xy){if(p&&xy)Object.assign(p,point(xy));}
  // Silk shop, ferry cargo, caretaker's table and the courtyard lamp.
  const night=[[2410,2920],[1940,3215],[1790,2960],[2180,3050]];
  const oldNight=[[2190,2905],[2270,3000],[2430,2994],[2210,3045]];
  function moveOldNightPost(game,e){
    if(!e?.nightOnly || e.species!=='wraith' || e.form==='ringleader' || !e.home)return;
    const slot=oldNight.findIndex(([x,y])=>x===e.home.x && y===e.home.y);
    if(slot<0)return;
    const post=game.safe(...night[slot],'march');
    if(!e.aggro && !e.returning && Math.hypot(e.x-e.home.x,e.y-e.home.y)<=54){
      Object.assign(e,post);
      delete e.path;
      delete e.idleWanderTarget;
    }
    e.home={...post};
  }
  // Only change placement and labels. Some surviving deposits are partially
  // exhausted or under active search. Their IDs and balances are save data.
  function placeTribute(game,z,relocated){
    for(const n of z.nodes){
      if(!n.tribute||!Object.hasOwn(layout.tributeOffsets,n.tributeId))continue;
      const plan=game.constructor.rules.tributePlans.march.find(p=>p.id===n.tributeId);
      const marker=z.npcs.find(p=>p.id===plan.site);
      if(!marker)continue;
      const [dx,dy]=layout.tributeOffsets[n.tributeId];
      const x=marker.x+dx,y=marker.y+dy;
      if(game.s.zone===z.id&&(relocated||n.x!==x||n.y!==y)){
        for(const u of game.s.party)if(u.order?.id===n.id){
          delete u.order.journey;
          game.clearGatheringIntent(u);
        }
      }
      Object.assign(n,{x,y,site:marker.id,siteName:marker.name,context:plan.context});
      if(n.hidden)n.concealedTribute=true;
    }
    z.marchTributeVersion=2;
  }
  function apply(game,z,restoring=false){
    if(z.id!=='march')return z;
    if(restoring){
      // Older outdoor quest crates and the former single regional deposit
      // must migrate before final placement, even when reopening an interior.
      if(z.marchWetlands!==1)game.localSites(z);
      game.retireResourceMini(z);
      if(z.resourceDepositsVersion!==2){
        if(z.nodes.some(n=>n.tribute))z.resourceDepositsVersion=2;
        else game.resourceDeposits(z);
        delete z.marchTributeVersion;
      }
      game.supplyInteriors(z);
      for(const id of ['board','rest'])move(z.npcs.find(n=>n.id===id),layout.sites[id]);
    }
    if(z.marchWetlands===1){
      // Update former night posts and authored foliage. Leave player props untouched.
      if(restoring){
        for(const e of z.enemies)moveOldNightPost(game,e);
        for(const wave of Object.values(game.s.pending))
          if(wave.zone==='march')moveOldNightPost(game,wave.base);
        const plants=new Map(layout.props.filter(p=>p.decorative && !p.r &&
          ['marsh-bush','mangrove','wet-grass','reeds','cattails'].includes(p.structure)).map(p=>[p.id,p]));
        for(const p of z.props){
          const plant=plants.get(p.id);
          if(plant && p.structure===plant.structure && !p.r && !p.owned && !p.custom && !p.playerOwned)
            Object.assign(p,{x:plant.x,y:plant.y});
        }
      }
      if(z.marchTributeVersion!==2)placeTribute(game,z,false);
      if(z.watchhousePondVersion===2){
        const posts=[...layout.homes['march-pack-2'],[2090,415],[2150,450]].map(point)
          .filter(p=>!game.blocked(p.x,p.y,z.id,22)&&!z.buildings.some(b=>Math.hypot(p.x-b.x,p.y-b.y)<(b.r||32)+22));
        for(const e of z.enemies){
          if(e.pack!=='march-pack-2'||!e.home||Math.hypot(e.home.x-2600,e.home.y-1720)>180)continue;
          const post=posts.shift();
          if(!post)break;
          if(e.hp>0&&!e.aggro&&!e.motion&&!e.telegraph&&!e.returning&&!e.neutral&&!e.surrendered&&Math.hypot(e.x-e.home.x,e.y-e.home.y)<1){
            Object.assign(e,post);delete e.path;delete e.idleWanderTarget;
          }
          e.home=post;
        }
        z.watchhousePondVersion=3;
      }
      if(z.regionalHandoffVersion===1){
        for(const item of layout.props.filter(p=>p.regionalDistrict)){
          if(!z.props.some(p=>p.id===item.id))z.props.push(copy(item));
        }
        z.regionalHandoffVersion=2;
      }
      return z;
    }
    const oldSites=z.npcs.map(n=>({...n})).filter(n=>Object.hasOwn(layout.sites,n.id));
    const oldProps=z.props.filter(p=>p.owned||p.custom||p.playerOwned);
    const owned=new Set(oldProps.map(p=>p.id));
    z.props=copy(layout.props).filter(p=>!owned.has(p.id)).concat(oldProps);
    z.roads=paths.map(path=>path.map(point));
    z.bridgeApproaches=spans.slice(0,10).map(([x,y,X,Y,width],i)=>({id:'raised-'+i,west:{x,y},east:{x:X,y:Y},width}));
    z.marchWetlands=1;
    z.watchhousePondVersion=3;
    z.regionalHandoffVersion=2;
    z.marchFortVersion=1;
    game.setSceneryTraversal(z);
    for(const n of z.npcs)if(Object.hasOwn(layout.sites,n.id))move(n,layout.sites[n.id]);
    for(const n of z.npcs)if(n.id==="minor")n.servicePoint={x:1300,y:383};
    placeTribute(game,z,restoring);
    const outbound=z.npcs.find(n=>n.id==='outbound');
    if(outbound)Object.assign(outbound,harbor.boat);
    for(const m of z.minis||[])if(m.id==='field-mire')move(m,layout.homes.mire[0]);
    const traps={3204:[2405,1663],3206:[1470,1290],3207:[1480,1490],3208:[2365,2949],3209:[2260,3060]};
    for(const t of z.ownerDefensiveTraps||[])move(t,traps[t.index]);
    const counts=new Map();
    for(const e of z.enemies){
      if(e.summon)continue;
      const key=e.nightOnly?'night':e.pack||e.family,slots=key==='night'?night:layout.homes[key];
      if(!Array.isArray(slots))continue;
      if(key==='field-mire-guard-pair-0'||key==='field-mire-guard-pair-1'){
        e.site=key.endsWith('-0')?'entrance':'supply-entrance';
        delete e.mini;
      }
      const k=counts.get(key)||0;
      counts.set(key,k+1);
      const p=point(slots[k%slots.length]);
      Object.assign(e,p);e.home={...p};delete e.path;delete e.idleWanderTarget;
    }
    if(!restoring)return z;
    // Keep old campaigns in the same neighbourhood, including players on the
    // far side of an entrance. Never respawn an absent or recruited resident.
    function relocate(p,r=15){
      const site=oldSites.reduce((a,b)=>!a||Math.hypot(p.x-b.x,p.y-b.y)<Math.hypot(p.x-a.x,p.y-a.y)?b:a,null);
      const target=site&&point(layout.sites[site.id]);
      const x=site?target.x+p.x-site.x:p.x*1.2,y=site?target.y+p.y-site.y:p.y*1.2;
      for(let ring=0;ring<48;ring++){
        for(let j=0;j<=ring*6;j++){
          const angle=j*6.283185/(ring*6+1),X=x+ring*22*Math.cos(angle),Y=y+ring*22*Math.sin(angle);
          if(!game.blocked(X,Y,'march',r)&&!z.buildings.some(b=>b!==p&&Math.hypot(b.x-X,b.y-Y)<r+38)){
            Object.assign(p,{x:X,y:Y});return;
          }
        }
      }
      Object.assign(p,game.safe(400,1100,'march'));
    }
    for(const b of z.buildings)relocate(b,35);
    if(game.s.zone==='march')for(const u of [game.hero,...game.s.party])relocate(u);
    for(const key of ['refugeSite','lastSafeSite']){
      const p=game.s[key];if(p?.zone==='march')move(p,layout.sites[p.id]);
    }
    for(const wave of Object.values(game.s.pending))if(wave.zone==='march'&&wave.base){
      const e=z.enemies.find(a=>a.id===wave.base.id);
      if(e?.home)Object.assign(wave.base,{...e.home,home:{...e.home}});
    }
    return z;
  }
  const api={atlas:{rows,spans},sites:layout.sites,night,apply,blocked,deep,paint,harbor,legacyIds:layout.legacyIds,ready};
  if(typeof module!=='undefined')module.exports=api;else root.PrototypeMarches=api;
})(globalThis);
