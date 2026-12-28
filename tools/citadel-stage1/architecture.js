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
    for(let x=80;x<size;x+=80)for(let y=80;y<size;y+=80){
      const {x:u,y:v}=screen({x,y});
      PrototypeVisuals.floor(c,{x:u,y:v},x,y,4,false,'citadel',false,null);
    }
    for (const [name,bounds] of Object.entries(rooms)){
      const [x,X,y,Y]=bounds;
      const shade={east:'#61437a55',forge:'#b76a3a4a',west:'#86775c42',prison:'#18263855',
        command:'#73688566',court:'#75445866'}[name]||'#87766544';
      slab(bounds,shade);
      for(const d of [14,21])slab([x+d,X-d,y+d,Y-d],null,'#ceb38991',1.4);
      for(let k=x+40;k<X-25;k+=48)for(const j of [y+17,Y-17])
        poly(ring(k,j,5,4,0,0),'#ceb389');
    }
    // Sunlit stone courts. Enclosed rooms have darker timber, with the
    // threshold following the wall rather than the whole wing.
    function paving([l,r,t,b],wood){
      slab([l,r,t,b],wood?'#504047':'#736970');
      const step=wood?19:47;
      for(let y=t,j=0;y<b;y+=step,j++)for(let x=l-(j%2)*step;x<r;x+=wood?108:94){
        const a=Math.max(l,x),z=Math.min(r,x+(wood?108:94));
        if(z>a)slab([a,z,y,Math.min(b,y+step)],(wood?['#584749','#614b48','#56454a']:['#70676a','#7a7071','#766d6c'])[Math.floor(hash(x,y)*3)],wood?'#43383d':'#564e58',1);
      }
      for(const m of [8,15])slab([l+m,r-m,t+m,b-m],null,wood?'#ac855d':'#b4a18a',1.7);
    }
    paving([190,865,1050,1355],false);
    paving([1060,1355,185,855],false);
    paving([190,590,1355,1740],true);
    paving([1355,1700,582,855],true);
    paving(rooms.quarters,true);
    for(const {bounds:[x,X,y,Y]} of walkable.slice(Object.keys(rooms).length)){
      const horiz=X-x>Y-y;
      const steps=Math.max(X-x,Y-y);
      for(let i=0;i<steps;i+=27){
        const a=i/steps;
        if(horiz)edge([[x+a*(X-x),y+7],[x+a*(X-x),Y-7]],'#c5af9150',2);
        else edge([[x+7,y+a*(Y-y)],[X-7,y+a*(Y-y)]],'#c5af9150',2);
      }
    }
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
    function wall(x1,x2,y1,y2,h){
      const hor=x2-x1>y2-y1, length=hor?x2-x1:y2-y1;
      const block=(a,b,H,cap,over=0)=>{
        const l=(hor?x1+a:x1)-over,r=(hor?x1+b:x2)+over;
        const t=(hor?y1:y1+a)-over,v=(hor?y2:y1+b)+over;
        prism([[l,t,H],[r,t,H],[r,v,H],[l,v,H]],H,'#62586b','#423b50',cap);
      };
      block(0,length,h,'#82778a');
      for(let i=0;i<length;i+=36)block(i,Math.min(length,i+36),h+2,'#948897',.1);
      if(h>=50)for(let i=0;i<length;i+=72)block(i,Math.min(length,i+32),h+10,'#aa9ba0',1);
      // No paired towers on short returns or abutting corners.
      if(h>=50) pier((x1+x2)/2,(y1+y2)/2,h+20,21);
    }
    function pier(x,y,h,r){
      for(const [dh,dr,col] of [[0,0,'#857689'],[4,4,'#ad975e'],[11,0,'#978b9c']]){
        prism(ring(x,y,r+dr,8,h+dh),dh?6:h,'#6c6171','#42394c',col);
      }
    }
    for(const w of [...partitions].sort((a,b)=>a.x1+a.y1-b.x1-b.y1)){
      const along=w.axis==='x';let last=along?w.x1:w.y1;
      for(const [end,next] of [...w.gaps,[along?w.x2:w.y2]]){
        if(end>last)wall(along?last:w.x1,along?end:w.x2,along?w.y1:last,along?w.y2:end,w.height);
        last=next;
      }
    }
    // Distinct roof supports embedded in the solid wall segments.
    for(const [x,y] of [[1357,582],[1650,582],
      [1013,1140],[1140,1013],[1360,1488],[1488,1360],
      [1597,1705],[1705,1597],[1597,2000],[2000,1597],
      [555,1357],[230,1357],[591,1680]]){
      pier(x,y,78,16);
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
    for(const {a,b,row,axis,side} of slices.sort((a,b)=>a.row+a.a-b.row-b.a)){
      if(row===275)continue;
      // Interior returns already have partition masonry along these edges.
      if(partitions.some(w=>w.axis===(axis?'y':'x') &&
          Math.min(Math.abs(row-(axis?w.x1:w.y1)),Math.abs(row-(axis?w.x2:w.y2)))<12 &&
          a>=(axis?w.y1:w.x1)-60 && b<=(axis?w.y2:w.x2)+60))continue;
      const pos=(t,d=0,h=0)=>axis?[row+d*side,t,h]:[t,row+d*side,h];
      const back=side<0, h=back?(row<430?66:row<900?42:18):10;
      const len=b-a, parts=Math.ceil(len/50);
      poly([pos(a),pos(b),pos(b,0,h),pos(a,0,h)],axis?'#494457':'#5e5565',ink,1.6);
      for(let j=0;j<parts;j++){
        const lo=a+j*len/parts,hi=a+(j+1)*len/parts,m=(lo+hi)/2;
        edge([pos(lo,0,0),pos(lo,0,h)],'#383243',1);
        if(back&&h>=42&&len>95){
          if(j%2===0){
            poly([pos(m-10,0,8),pos(m-10,0,h-17),pos(m,0,h-10),pos(m+10,0,h-17),pos(m+10,0,8)],'#292633','#a3938b',1.4);
            edge([pos(m,0,13),pos(m,0,h-19)],'#dc935b',3);
          }else{
            edge([pos(m,0,1),pos(m,0,h)],'#827587',5);
          }
        }
        poly([pos(lo,0,h),pos(hi,0,h),pos(hi,19,h),pos(lo,19,h)],'#918595',ink,1);
        if(back&&len>120&&h>30){
          const c1=pos(lo+3,0,h+10),c2=pos(m,0,h+10);
          poly([c1,c2,pos(m,0,h),pos(lo+3,0,h)],'#716579',ink);
          poly([c1,c2,pos(m,18,h+10),pos(lo+3,18,h+10)],'#a4989e',ink);
        }
      }
      if(back&&len>320&&h>40)for (const v of [a+9,b-9]){
        const [x,y]=pos(v,12);pier(x,y,h+12,23);
      }
    }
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
    for(const [x,y] of [[265,354],[354,265]])pier(x,y,96,30);
    // Keep the two cell doors distinct from the stone dividers.
    for(let x=975;x<=1085;x+=16)edge([[x,1988,34],[x,1988,66]],'#242333',4);
    edge([[970,1988,66],[1090,1988,66]],'#a29383',4);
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
