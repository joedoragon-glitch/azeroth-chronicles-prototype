// Static Canvas architecture pass. Every path is world-anchored, using the
// live projection and the union of the movement rectangles in plan.js.
function citadelArchitecture(study) {
  const {walkable,partitions,rooms,size,scale}=study;
  const hash=PrototypeDarkCrownLandscape.hash2;
  const ink='#292633', brass='#c49b61';
  function paint(c,screen) {
    const p=(x,y,h=0)=>{const q=screen({x:x*scale,y:y*scale});return [q.x,q.y-h]};
    function shape(a,fill,stroke,w=1) {
      c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
    }
    const poly=(a,...args)=>shape(a.map(q=>p(...q)),...args);
    const edge=(a,color,w)=>poly(a,null,color,w);
    function slab([l,r,t,b],fill,stroke,w=1,h=0){
      poly([[l,t,h],[r,t,h],[r,b,h],[l,b,h]],fill,stroke,w)
    }
    function ring(x,y,r,n=8,h=0,phase=Math.PI/8){
      return Array.from({length:n},(_,i)=>[x+r*Math.cos(phase+i*2*Math.PI/n),y+r*Math.sin(phase+i*2*Math.PI/n),h])
    }
    function prism(top,h,left,right,cap,border=ink){
      const a=top.map(q=>p(...q)),bottom=a.map(([x,y])=>[x,y+h]);
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        if(a[i][0]>a[j][0])shape([a[i],a[j],bottom[j],bottom[i]],a[j][1]>a[i][1]?right:left,border,.85);
      }
      shape(a,cap,border,1);
    }
    function rock(x,y,r,h,i){
      const top=ring(x,y,r,6,h,hash(i,53)*.65).map(([a,b,z],j)=>
        [a+(hash(i,j)-.5)*r*.48,b,z+(hash(i,j,2)-.5)*r*.32]);
      const v=hash(i,7);
      prism(top,h+13,v<.45?'#39343f':'#443c48',v<.55?'#242330':'#302c39',
        ['#534957','#68565a','#514956','#423f50','#706060'][Math.floor(5*v)],'#25242e');
      edge(top.slice(0,3),'#b3978959',1.5);
      if(r>28)edge([top[4],[x,y,h+1],top[1]],'#26263388',1.1);
    }
    // The rim is open toward the entry. Lower cutaway lip on the camera side.
    const rocks=[];
    for(let i=0;i<540;i++){
      const a=i*2.39996323,cos=Math.cos(a),sin=Math.sin(a);
      const k=1270+hash(i,5)*165+40*Math.sin(a*8);
      const x=1200+k*cos,y=1200+k*sin;
      const back=(cos+sin)<-.05;
      if(x<550&&y<550&&Math.abs(x-y)<190)continue;
      rocks.push({x,y,r:34+hash(i,13)*65,h:back?48+hash(i,1)*137:5+hash(i,1)*29,i});
    }
    const bed=ring(1200,1200,1390,112).map(([x,y],i)=>[x+hash(i,10)*50,y+hash(i,19)*50]);
    poly(bed,'#25222d','#181922',5);
    c.save();c.clip();
    for(let x=-240;x<2680;x+=64)for(let y=-240;y<2680;y+=64){
      const [u,v]=p(x,y);PrototypeDarkCrownLandscape.paintTile(c,{x:u,y:v},x+800,y+480);
    }
    poly(bed,'#201b2b90');
    // A contained fissure under the forge and two service crossings.
    for(const [n,path] of [
      [[1650,40],[1790,245],[1760,430],[1755,810],[1940,870],[2250,870],[2320,1210],[2250,1510],[2050,1520],[1530,1520],[1510,1970],[1540,2330]],
      [[80,1480],[130,1830],[430,1850],[667,1970],[910,2020],[900,2330]]
    ].entries()){
      const seam=[];
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,v]=path[i];
        for(let j=0;j<16;j++)seam.push([x+(u-x)*j/16+hash(i,j,43)*31,y+(v-y)*j/16+hash(i,j,23)*30]);
      }
      c.lineJoin='round';
      for(const [s,w] of [['#2b1f29',39],['#872e29',22],['#d34b26',13],['#fe932e',7],['#ffe389',2]])edge(seam,s,w*(n?.50:1));
      for(let i=0;i<seam.length;i+=2){
        const [x,y]=seam[i];rock(x+(i%4?19:-20),y,6+hash(i,9)*14,5,i);
      }
    }
    c.restore();
    for(const {x,y,r,h,i} of rocks.sort((a,b)=>a.x+a.y-b.x-b.y))rock(x,y,r,h,i);
    // Extruded stone foundations and masonry apron.
    for(const {bounds:[l,r,t,b]} of walkable)
      slab([l-8,r+8,t-8,b+8],'#3a3340','#211e2a',3, -24);
    for(const {bounds:[l,r,t,b]} of walkable)
      slab([l-6,r+6,t-6,b+6],'#827375','#302936',2);
    c.save();
    PrototypeVisuals.dungeonFloorPath(c,screen,'citadel',size);c.clip();
    // Continuous courses through all corridor intersections. No overlapping
    // bands of separate hatch marks where two passages meet.
    function paving([l,r,t,b],material){
      const [width,height,base,alternate,joint]={
        stone:[88,44,'#484452','#4d4956','#35313e'],
        court:[88,44,'#756d6d','#71696a','#564e58'],
        wood:[132,22,'#584749','#5e4b49','#44373d'],
      }[material];
      for(let j=Math.floor(t/height);j*height<b;j++){
        const offset=(j%2)*width/2;
        for(let i=Math.floor((l-offset)/width);i*width+offset<r;i++){
          const x=i*width+offset,y=j*height;
          slab([Math.max(l,x),Math.min(r,x+width),Math.max(t,y),Math.min(b,y+height)],
            (i+j)%2 ? alternate : base,joint,1);
        }
      }
      if(material!=='stone')for(const m of [8,15])
        slab([l+m,r-m,t+m,b-m],null,material==='wood'?'#ac855d':'#b4a18a',1.6);
    }
    paving([180,2210,180,2260],'stone');
    for(const [name,col] of Object.entries({east:'#61437a55',forge:'#b76a3a50',
      prison:'#18263877',command:'#73688566',court:'#75445866',muster:'#87766544'})){
      slab(rooms[name],col);
    }
    paving([190,865,1050,1355],'court');
    paving([1060,1355,185,855],'court');
    paving([190,590,1355,1740],'wood');
    paving([1355,1700,582,855],'wood');
    paving(rooms.quarters,'wood');
    function carpet(x,y,X,Y,w){
      const a=[[x,y],[X,Y]];
      edge(a,'#352338',w+6);edge(a,'#c69a5f',w+2);edge(a,'#6e3449',w);
      edge(a,'#893e54',w*.7);
      for(let t=.08;t<1;t+=.115)poly(ring(x+(X-x)*t,y+(Y-y)*t,9,4,0,0),'#d39e64');
    }
    carpet(322,322,515,515,45);
    carpet(867,867,1150,1150,45);
    carpet(1350,1350,1810,1810,48);
    // Parade markings, central command dais, inlaid ritual court.
    for (let x=505;x<=735;x+=56)for(let y=505;y<=735;y+=56)
      if(Math.abs(x-y)>70) slab([x-12,x+12,y-12,y+12],null,'#e7cba38a',1.7);
    function dais(x,y,r,color){
      for(let j=0;j<3;j++)prism(ring(x,y,r-j*12,8,4*j+4),4,'#656071','#3b3544',j===2?color:'#8a8392','#403745');
      for(let j=0;j<2;j++)poly(ring(x,y,r-32-j*7,8,12),null,'#cfaa75',1.5);
      for(let j=0;j<8;j++){
        const [a,b]=ring(x,y,r-49,8,12)[j];
        edge([[x,y,12],[a,b,12]],'#caa8727a',1.7);
        poly(ring(a,b,8,4,12,0),'#e4be77');
      }
    }
    dais(1245,1245,169,'#534060');dais(1530,365,135,'#523562');
    dais(1810,1810,178,'#683248');dais(624,624,70,'#55465d');
    c.restore();
    function wall(x1,x2,y1,y2,h,barred){
      // One dressed stone face with bevelled ends and a projecting coping.
      // Only the shallow trim overhangs the collision rectangle.
      function course(z,depth,out,cap,left,right){
        const l=x1-out,r=x2+out,t=y1-out,b=y2+out;
        const bevel=Math.min(5,(r-l)/3,(b-t)/3);
        prism([[l+bevel,t,z],[r-bevel,t,z],[r,t+bevel,z],[r,b-bevel,z],
          [r-bevel,b,z],[l+bevel,b,z],[l,b-bevel,z],[l,t+bevel,z]],
          depth,left,right,cap);
      }
      course(h-4,h-4,0,'#716678','#685d70','#494053');
      course(5,5,1,'#807586','#5d5265','#3b3548');
      course(h,5,1.5,'#a498a2','#887b8c','#63596e');
      if(barred){
        const y=(y1+y2)/2, n=Math.ceil((x2-x1-10)/15);
        for(let i=0;i<=n;i++){
          const x=x1+5+(x2-x1-10)*i/n;
          edge([[x,y,h],[x,y,52]],'#242333',3);
        }
        edge([[x1+3,y,52],[x2-3,y,52]],'#302c3b',6);
        edge([[x1+3,y,54],[x2-3,y,54]],'#ac9981',2);
      }
    }
    function pier(x,y,h,r){
      for(const [dh,dr,col] of [[0,0,'#857689'],[4,4,'#ad975e'],[11,0,'#978b9c']]){
        prism(ring(x,y,r+dr,8,h+dh),dh?6:h,'#6c6171','#42394c',col);
      }
    }
    // Retaining walls follow the exposed edges of the same walkable union.
    // Foreground faces are cut low so the nearest lane stays legible.
    const slices = [];
    for (const axis of [0,2]) {
      const cross=2-axis;
      const limits=[...new Set(walkable.flatMap(w=>w.bounds.slice(axis,axis+2)))].sort((a,b)=>a-b);
      const inside=(x,y)=>walkable.some(({bounds:b})=>x>b[axis]&&x<b[axis+1]&&y>b[cross]&&y<b[cross+1]);
      for(const side of [-1,1]){
        const rows=[...new Set(walkable.map(w=>w.bounds[cross+(side===1?1:0)]))];
        for(const row of rows)for(let i=1;i<limits.length;i++){
          const a=limits[i-1],b=limits[i],t=(a+b)/2;
          if(!inside(t,row-side)||inside(t,row+side))continue;
          const prev=slices.at(-1);
          if(prev&&prev.axis===axis&&prev.row===row&&prev.b===a&&prev.side===side)prev.b=b;
          else slices.push({axis,side,a,b,row});
        }
      }
    }
    // A shared outside corner gives both coping strips the same diagonal
    // cut. All low walls share a datum, including the sides of light wells.
    const corners=new Map();
    for(const run of slices){
      const {axis,row,side,a,b}=run;
      for(const t of [a,b]){
        const key=axis?[row,t]:[t,row];
        if(!corners.has(key.join()))corners.set(key.join(),[0,0]);
        corners.get(key.join())[axis?0:1]=side;
      }
    }
    const front=[],caps=[];

    for(const {a,b,row,axis,side} of slices.sort((a,b)=>a.row+a.a-b.row-b.a)){
      if(row===275)continue;
      const pos=(t,d=0,h=0)=>axis?[row+d*side,t,h]:[t,row+d*side,h];
      const corner=t=>corners.get(pos(t).slice(0,2).join())[axis?1:0];
      const back=side<0, h=back&&row<=400?(row===400?42:66):10;
      const len=b-a, parts=Math.max(1,Math.round(len/44));
      const outer=(t,z)=>pos(t+((t===a||t===b)?corner(t)*19:0),19,z);
      // The lip of a light well has floor beyond it. Only the outer
      // silhouette needs the full exposed foundation face.
      const exterior=!back&&!walkable.some(({bounds:q})=>
        q[axis]<b && q[axis+1]>a && q[3-axis]>row);
      const bottom=back?0:exterior?-16:-3;
      function masonry(){
        // Show the outside face on the near side, the inside face on the far
        // side. Conceal partition ends behind the foreground coping.
        const face=(t,z)=>back?pos(t,0,z):outer(t,z);
        poly([face(a,bottom),face(b,bottom),face(b,h),face(a,h)],axis?'#494457':'#5e5565',ink,1.3);
        for(let j=0;j<parts;j++){
          const lo=a+j*len/parts,hi=a+(j+1)*len/parts,m=(lo+hi)/2;
          edge([face(lo,bottom),face(lo,h)],'#383243',1);
          if(h>10&&len>95){
            if(j%2===0 && study.windowClear(axis,row,m) && study.windowClear(axis,row,m+32)){
              poly([pos(m-10,0,8),pos(m-10,0,h-17),pos(m,0,h-10),pos(m+10,0,h-17),pos(m+10,0,8)],'#292633','#a3938b',1.4);
              edge([pos(m,0,13),pos(m,0,h-19)],'#dc935b',3);
            }else edge([pos(m,0,1),pos(m,0,h)],'#827587',5);
          }
        }
      }
      function coping(){
        if(!back)for(const t of [a,b]){
          // Close the visible end of a cutaway against the adjacent run.
          if(corner(t)<0)poly([pos(t,0,h),outer(t,h),outer(t,bottom),pos(t,0,bottom)],'#51495b',ink);
        }
        // Close the exposed vertical returns down to the low foundation.
        if(h>10)for(const t of [a,b]){
          poly([pos(t,0,10),outer(t,10),outer(t,h),pos(t,0,h)],'#534b61',ink);
        }
        poly([pos(a,0,h),pos(b,0,h),outer(b,h),outer(a,h)],'#918595',ink,1.25);
        for(let j=1;j<parts;j++){
          const t=a+j*len/parts;
          edge([pos(t,0,h),outer(t,h)],'#5e5463',.85);
        }
        if(h>10){
          // A regular cadence from end to end, with a full block at each end.
          const start=a+Math.max(0,corner(a)*19),end=b+Math.min(0,corner(b)*19);
          const count=Math.max(2,Math.round((end-start)/38));
          const unit=(end-start)/(count-.34);
          for(let j=0;j<count;j++){
            const l=start+j*unit,r=l+.66*unit;
            prism([pos(l,0,h+10),pos(r,0,h+10),pos(r,18,h+10),pos(l,18,h+10)],
              10,'#73677c','#5d5169','#a4989e');
          }
          if(row<250)for(const v of [a+9,b-9]){
            const [x,y]=pos(v,12);pier(x,y,h+12,23);
          }
        }
      }
      if(exterior)front.push(()=>{masonry();coping()});
      else {masonry();caps.push(coping)}
    }
    for(const cap of caps)cap();
    for(const w of [...partitions].sort((a,b)=>a.x1+a.y1-b.x1-b.y1)){
      const along=w.axis==='x';let last=along?w.x1:w.y1;
      for(const [end,next] of [...w.gaps,[along?w.x2:w.y2]]){
        // Stop the cutaway drawing at the inner lip of a transverse
        // foundation. Keep the physical wall intact right up to the join.
        const mid=along?(w.y1+w.y2)/2:(w.x1+w.x2)/2;
        let lo=last,hi=end;
        for(const s of slices){
          if(s.axis!==(along?2:0)||mid<s.a||mid>s.b||s.row<=400)continue;
          if(s.side===1&&Math.abs(s.row-end)<12)hi=Math.min(hi,s.row-4);
          if(s.side===-1&&Math.abs(s.row-last)<12)lo=Math.max(lo,s.row+4);
        }
        if(hi>lo)wall(along?lo:w.x1,along?hi:w.x2,along?w.y1:lo,along?w.y2:hi,w.height,w.id==='gaol');
        last=next;
      }
    }
    // Distinct roof supports embedded in the solid wall segments.
    for(const [x,y] of [[1650,582],
      [1013,1140],[1140,1013],[1360,1488],[1488,1360],
      [1597,1705],[1705,1597],[2000,1597],
      [555,1357],[591,1680]]){
      pier(x,y,72,10);
    }
    for(const paintFront of front)paintFront();
    // A high, open arch embedded in the caldera breach.
    const [cx,cy]=p(303,303);
    c.save();c.translate(cx,cy);
    c.fillStyle="#191720";c.beginPath();c.arc(0,-43,57,Math.PI,2*Math.PI);c.lineTo(57,1);c.lineTo(-57,1);c.fill();
    for(let i=0;i<5;i++){c.fillStyle=["#282430","#36313e","#45404c","#564d58","#6c606b"][i];c.fillRect(-36-i*5,-25+5*i,72+i*10,4)}
    for(let i=0;i<15;i++){
      const seg=(a,r)=>[Math.cos(a)*r,-43-Math.sin(a)*r];
      const a=i*Math.PI/15,b=(i+1)*Math.PI/15;
      shape([seg(a,56),seg(a,80),seg(b,80),seg(b,56)],i===7?brass:i%2?'#807286':'#948594',ink,2);
    }
    for(let s of [-1,1]){
      c.fillStyle='#72687a';c.fillRect(s*68-12,-43,24,49);
      c.fillStyle=brass;c.fillRect(s*68-15,-46,30,6);
    }
    c.restore();

    for(const [x,y] of [[265,354],[354,265]])pier(x,y,93,25);
  }
  // One static field for the study camera. Actors and props remain in the
  // game's depth-sorted live pass, including when the hero walks.
  let surface;
  return (ctx,screen)=>{
    const S=1.6,W=3600*scale,H=1660*scale,ox=W/2,oy=225*scale;
    if(!surface){
      surface=document.createElement('canvas');
      surface.width=W*S;surface.height=H*S;
      const c=surface.getContext('2d');c.scale(S,S);
      const o=screen({x:0,y:0});
      paint(c,({x,y})=>{const q=screen({x,y});return {x:q.x-o.x+ox,y:q.y-o.y+oy}});
    }
    const o=screen({x:0,y:0});ctx.drawImage(surface,o.x-ox,o.y-oy,W,H);
  };
}

// The two roofed yard structures share slate courses, ridge and eaves.
// Keep the original door, window and supplies below the eaves.
function drawYardRoof(c,e,p,...args){
  const guard=e.structure==='crown-ash-house';
  if(!guard&&e.structure!=='crown-logistics-bay')return PrototypeVisuals.draw(c,e,p,...args);
  const width=guard?52:47, eave=guard?-30:-27;
  c.save();
  c.beginPath();
  c.rect(p.x-90,p.y+eave,180,140);
  c.clip();
  PrototypeVisuals.draw(c,e,p,...args);
  c.restore();
  c.save();
  c.translate(p.x,p.y);
  const top=eave-34;
  function line(points,color,fill){
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    c.strokeStyle=color;c.lineWidth=1.3;c.stroke();
  }
  const ridge=width-32;
  line([[-width,eave],[-ridge,top],[ridge,top],[width,eave]],'#292633','#52566a');
  for(let j=0;j<5;j++){
    const y=top+34*j/5, w=ridge+32*j/5;
    line([[-w,y],[w,y]],'#878598');
    for(let x=-48+j%2*6;x<w;x+=12)if(x>-w)line([[x,y+1],[x,y+6]],'#363748');
  }
  line([[-width,eave],[width,eave],[width,eave+4],[-width,eave+4]],'#302c39','#aa9879');
  line([[-ridge,top],[ridge,top]],'#d2b47d');
  if(guard){
    line([[-9,eave-6],[9,eave-6],[8,eave+5],[0,eave+11],[-8,eave+5]],'#dbbe7a','#543459');
    c.translate(0,eave+1); c.scale(.65,.65); PrototypeVisuals.drawDarkLordProfile(c);
  }
  c.restore();
}
